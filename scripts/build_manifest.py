#!/usr/bin/env python3
"""Build manifest.json from the lessons/ folder tree, and check every lesson.

lessons/<year>/<course>/<NN-topic>/<code>-<slug>.html
Each folder may hold a _meta.json with {"name": "..."} for its display name.
Course folders may also set "short" (e.g. "12 ADV"), "colour" (hex) and "order".
Each lesson file starts with front matter:
    ---
    code: 1.01
    title: The Derivative of Exponential Functions
    ---
then its cards. A lesson can have versions (e.g. for A, B and C classes) as
<code>-<slug>.A.html, <code>-<slug>.B.html …; they share the code and title and
show as one lesson with A / B / C buttons. Optional: a line <!-- solutions --> followed by separate
solution cards; otherwise worked solutions sit inside cards as <div class="ws">.

A topic folder may also hold the topic's Dorey's Resource Book as drb.pdf.
Extra editions sit beside it as drb-<label>.pdf (e.g. drb-student.pdf) and
show as extra downloads.

A topic's _meta.json may list interactive tools: "tools": [{"file": "tools/x.html", "name": "…", "desc": "…"}]
(files relative to the topic folder, self-contained pages). They show as a Tools tab beside Lessons and DRB.

Run from the repo root:  python3 scripts/build_manifest.py
Exits non-zero (failing the deploy) if a lesson has a problem.
"""
import hashlib, json, os, re, sys, zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LESSONS = os.path.join(ROOT, 'lessons')
problems = []
SC = {}   # lesson id -> its cards' search text (see search_cards)

def read_meta(path):
    f = os.path.join(path, '_meta.json')
    if os.path.exists(f):
        try:
            with open(f, encoding='utf-8') as fh:
                return json.load(fh)
        except json.JSONDecodeError as e:
            problems.append(f'{os.path.relpath(f, ROOT)}: not valid JSON ({e})')
    return {}

def meta_name(path, fallback):
    return read_meta(path).get('name', fallback)

def nice(slug):
    slug = re.sub(r'^\d+-', '', slug)
    return slug.replace('-', ' ').capitalize()

def subdirs(path):
    return sorted(d for d in os.listdir(path)
                  if os.path.isdir(os.path.join(path, d)) and not d.startswith(('.', '_')))

def code_key(code):
    return [int(p) if p.isdigit() else p for p in re.split(r'[.\-]', code)]

import html as _html

def strip_ws(h):
    """Remove every <div class="ws">…</div> (worked solutions), counting nested divs."""
    out, i = [], 0
    while True:
        j = h.find('<div class="ws">', i)
        if j < 0:
            out.append(h[i:]); break
        out.append(h[i:j])
        depth, k = 0, j
        for m in re.finditer(r'<(/?)div\b', h[j:]):
            depth += -1 if m.group(1) else 1
            if depth == 0:
                k = j + m.end(); break
        k = h.find('>', k) + 1 if depth == 0 else len(h)
        i = k
    return ''.join(out)

def plain(h):
    h = re.sub(r'<svg.*?</svg>', ' ', h, flags=re.S)
    h = re.sub(r'<(br|/div|/p|/li|/tr)\s*/?>', ' ', h)
    h = re.sub(r'<[^>]+>', ' ', h)
    h = _html.unescape(h)
    h = re.sub(r'\\(left|right|displaystyle|,|;|!|quad)', ' ', h).replace('$', '')
    return re.sub(r'\s+', ' ', h).strip()

def search_cards(main):
    """[(index, label, text)] for each top-level card of a lesson (worked solutions left out)."""
    out = []
    for n, part in enumerate(main.split('<div class="c">')[1:]):
        m = re.match(r'<div class="h">(.*?)(?:<span>.*?</span>)?</div>', part, re.S)
        label = plain(m.group(1)) if m else ''
        text = plain(strip_ws(part[m.end():] if m else part))[:1200]
        out.append((n, label, text))
    return out

def read_lesson(path, rel):
    with open(path, encoding='utf-8') as fh:
        text = fh.read()
    m = re.match(r'﻿?---\s*\n(.*?)\n---\s*\n', text, re.S)
    if not m:
        problems.append(f'{rel}: missing front matter (--- code / title ---)')
        return None
    fm = dict(re.findall(r'^(\w+):\s*(.+?)\s*$', m.group(1), re.M))
    for k in ('code', 'title'):
        if k not in fm:
            problems.append(f'{rel}: front matter has no "{k}:"')
            return None
    body = text[m.end():]
    main = re.split(r'<!--\s*solutions\s*-->', body, flags=re.I)[0]
    cards = len(re.findall(r'<div class="c">', main))
    if cards == 0:
        problems.append(f'{rel}: no cards found')
    if body.count('<div') != body.count('</div>'):
        problems.append(f'{rel}: unbalanced <div> tags ({body.count("<div")} open, {body.count("</div>")} close)')
    if re.sub(r'\\\$', '', body).count('$') % 2:
        problems.append(f'{rel}: odd number of $ signs (an unclosed maths expression)')
    for tex in re.sub(r'\\\$', '', body).split('$')[1::2]:
        if re.search(r'<[A-Za-z/!?]', tex):   # the browser reads <x as the start of a tag
            problems.append(f'{rel}: bare < in maths (write \\lt): ${tex[:60]}$')
        if '\t' in tex:   # usually \tan or \times written in a non-raw Python string
            problems.append(f'{rel}: tab inside maths (a lost \\t?): ${tex[:60]!r}$')
    sc = search_cards(main)
    return {'code': fm['code'], 'title': fm['title'], 'cards': cards,
            'sheet': any(l.lower().startswith('questions') for _, l, _ in sc), 'sc': sc}

def pdf_info(path, rel):
    with open(path, 'rb') as fh:
        data = fh.read()
    if not data.startswith(b'%PDF'):
        problems.append(f'{rel}: not a PDF file')
        return None
    # page count: the largest /Count (the root page tree), which pdflatex often
    # keeps inside compressed object streams
    counts = [int(n) for n in re.findall(rb'/Count\s+(\d+)', data)]
    for s in re.findall(rb'stream\r?\n(.*?)endstream', data, re.S):
        try:
            counts += [int(n) for n in re.findall(rb'/Count\s+(\d+)', zlib.decompress(s))]
        except zlib.error:
            pass
    pages = max(counts, default=0)
    return {'path': rel, 'bytes': len(data), 'pages': pages,
            'v': hashlib.sha1(data).hexdigest()[:8]}

def read_drb(tp):
    """drb.pdf (the main edition) plus any drb-<label>.pdf editions."""
    files = sorted(f for f in os.listdir(tp) if re.fullmatch(r'drb(-[\w-]+)?\.pdf', f, re.I))
    main, extras = None, []
    for f in files:
        rel = os.path.relpath(os.path.join(tp, f), ROOT).replace(os.sep, '/')
        info = pdf_info(os.path.join(tp, f), rel)
        if not info:
            continue
        if f.lower() == 'drb.pdf':
            main = info
        else:
            info['label'] = f[4:-4].replace('-', ' ').capitalize()
            extras.append(info)
    if not main and extras:
        main = extras.pop(0)
    if main:
        main['extras'] = extras
    return main

def read_tools(tp, trel):
    """Interactive tool pages listed in the topic's _meta.json."""
    out = []
    for item in (read_meta(tp).get('tools') or []):
        f, name = item.get('file', ''), item.get('name', '')
        fp = os.path.join(tp, f)
        if not f or not name or not os.path.isfile(fp):
            problems.append(f'{trel}/_meta.json: tool "{name or f}" needs a name and an existing file')
            continue
        with open(fp, 'rb') as fh:
            data = fh.read()
        out.append({'id': re.sub(r'\.html?$', '', os.path.basename(f)), 'name': name, 'desc': item.get('desc', ''),
                    'path': os.path.relpath(fp, ROOT).replace(os.sep, '/'), 'v': hashlib.sha1(data).hexdigest()[:8]})
    return out

years = []
for y in subdirs(LESSONS):
    yp = os.path.join(LESSONS, y)
    courses = []
    for c in subdirs(yp):
        cp = os.path.join(yp, c)
        topics = []
        for t in subdirs(cp):
            tp = os.path.join(cp, t)
            num = re.match(r'(\d+)-', t)
            lessons = []
            versioned = {}   # <code>-<slug>.A.html, .B.html … are versions of one lesson
            for f in sorted(os.listdir(tp)):
                if not f.endswith('.html'):
                    continue
                rel = os.path.relpath(os.path.join(tp, f), ROOT).replace(os.sep, '/')
                info = read_lesson(os.path.join(tp, f), rel)
                if info:
                    lid = rel[len('lessons/'):-len('.html')]
                    vm = re.match(r'(.+)\.([A-Z])$', lid)
                    if vm:
                        versioned.setdefault(vm.group(1), []).append(dict(info, v=vm.group(2), id=lid, path=rel))
                        SC[lid] = info['sc']
                        continue
                    lessons.append({'id': lid, 'code': info['code'], 'title': info['title'],
                                    'path': rel, 'cards': info['cards'], 'sheet': info['sheet']})
                    SC[lid] = info['sc']
            for base, vs in versioned.items():
                vs.sort(key=lambda v: v['v'])
                if len({v['code'] for v in vs}) > 1:
                    problems.append(f'lessons/{base}: its versions have different codes ({", ".join(v["code"] for v in vs)})')
                if any(l['code'] == vs[0]['code'] for l in lessons):
                    problems.append(f'lessons/{base}: lesson {vs[0]["code"]} exists both with and without versions')
                lessons.append({'id': base, 'code': vs[0]['code'], 'title': vs[0]['title'],
                                'path': vs[0]['path'], 'cards': vs[0]['cards'],
                                'sheet': any(v['sheet'] for v in vs),
                                'versions': [{'v': v['v'], 'id': v['id'], 'path': v['path'], 'cards': v['cards'], 'sheet': v['sheet']}
                                             for v in vs]})
            lessons.sort(key=lambda l: code_key(l['code']))
            drb = read_drb(tp)
            tools = read_tools(tp, os.path.relpath(tp, ROOT).replace(os.sep, '/'))
            # a topic with no lessons, DRB or tools yet is kept with soon=True, so the site lists it as "Coming soon"
            topic = {'id': t, 'name': meta_name(tp, nice(t)),
                     'num': str(int(num.group(1))) if num else '', 'lessons': lessons,
                     'drb': drb, 'tools': tools}
            if not (lessons or drb or tools):
                topic['soon'] = True
            topics.append(topic)
        m = read_meta(cp)
        # courses with no lessons yet are kept, so the home page can show them as "coming soon"
        courses.append({'id': c, 'name': m.get('name', nice(c)), 'short': m.get('short', ''),
                        'versions': m.get('versions', {}),
                        'colour': m.get('colour', ''), 'order': m.get('order', 99), 'topics': topics})
    courses.sort(key=lambda k: (k['order'], k['name']))
    if courses:
        m = read_meta(yp)
        years.append({'id': y, 'name': m.get('name', nice(y)), 'colour': m.get('colour', ''), 'courses': courses})

# Generators: every lesson must have a slot in CODE_ORDER, or printed sheet codes can't record it.
eng_path = os.path.join(ROOT, 'generators', 'engine.js')
if os.path.exists(eng_path):
    with open(eng_path, encoding='utf-8') as fh:
        eng = fh.read()
    lesson_ids = re.findall(r"\{id:'([\w-]+)'[^{}]*?\bgen:", eng)
    m = re.search(r'const CODE_ORDER=\[(.*?)\];', eng, re.S)
    order = re.findall(r'"([\w-]+)"', m.group(1)) if m else []
    if not m:
        problems.append('generators/engine.js: CODE_ORDER list not found')
    for lid in lesson_ids:
        if lid not in order:
            problems.append(f'generators/engine.js: lesson "{lid}" is missing from CODE_ORDER (add it at the END of the list)')
    dups = sorted({x for x in order if order.count(x) > 1})
    if dups:
        problems.append(f'generators/engine.js: CODE_ORDER lists {", ".join(dups)} more than once')

# Standard 1 bank: same rule for its own CODE_ORDER.
s1_path = os.path.join(ROOT, 'generators', 'std1-bank.js')
if os.path.exists(s1_path):
    with open(s1_path, encoding='utf-8') as fh:
        s1 = fh.read()
    s1_ids = re.findall(r"\{id:'([\w-]+)',group:[^{}]*?\bgen:", s1)
    m = re.search(r'const CODE_ORDER=\[(.*?)\];', s1, re.S)
    if not m:
        problems.append('generators/std1-bank.js: CODE_ORDER list not found')
    else:
        s1_order = re.findall(r"['\"]([\w-]+)['\"]", m.group(1))
        for lid in s1_ids:
            if lid not in s1_order:
                problems.append(f'generators/std1-bank.js: lesson "{lid}" is missing from CODE_ORDER (add it at the END of the list)')
        dups = sorted({x for x in s1_order if s1_order.count(x) > 1})
        if dups:
            problems.append(f'generators/std1-bank.js: CODE_ORDER lists {", ".join(dups)} more than once')

with open(os.path.join(ROOT, 'manifest.json'), 'w', encoding='utf-8') as fh:
    json.dump({'years': years}, fh, ensure_ascii=False, indent=1)

# search.json: one lookup table of lessons plus every card's text, for the site's search box (assets/nav.js)
S_L, S_C = [], []
for y in years:
    for c in y['courses']:
        for t in c['topics']:
            for l in t['lessons']:
                seen = set()
                for v in (l.get('versions') or [{'id': l['id'], 'v': ''}]):
                    S_L.append([v['id'], l['code'], l['title'], c.get('short') or c['name'], t['name'], v['v'], y['id']])
                    for i, lab, txt in SC.get(v['id'], []):
                        if (lab, txt) in seen:
                            continue
                        seen.add((lab, txt))
                        if txt:
                            S_C.append([len(S_L) - 1, i, lab, txt])
with open(os.path.join(ROOT, 'search.json'), 'w', encoding='utf-8') as fh:
    json.dump({'l': S_L, 'c': S_C}, fh, ensure_ascii=False, separators=(',', ':'))

n = sum(len(t['lessons']) for y in years for c in y['courses'] for t in c['topics'])
d = sum(1 for y in years for c in y['courses'] for t in c['topics'] if t['drb'])
tl = sum(len(t['tools']) for y in years for c in y['courses'] for t in c['topics'])
print(f'manifest.json: {len(years)} years, {n} lessons, {d} DRB' + (f', {tl} tools' if tl else ''))
if problems:
    print('\nProblems:\n  ' + '\n  '.join(problems))
    sys.exit(1)
