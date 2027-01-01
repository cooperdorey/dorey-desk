#!/usr/bin/env python3
"""Add two HSC "Do Now" cards before each lesson's title and a Syllabus card after it.

Safe to rerun: the cards it added last time sit between markers and are replaced.
Run it again after a lesson is republished (that overwrites the file) or a new lesson is added
(map the new code in intro/mapping.py first), then run build_manifest.py.

  python3 scripts/add_intro_cards.py            # write the cards
  python3 scripts/add_intro_cards.py --report   # show what each lesson gets, change nothing
"""
import glob, html, json, os, re, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'scripts', 'intro'))
from mapping import COURSES, MAP
from bank import EXISTING, NEW, A11, A12, S11, S12

POINTS = json.load(open(os.path.join(ROOT, 'scripts', 'intro', 'points.json'), encoding='utf-8'))
OLD = re.compile(r'<!-- (intro|syllabus):start -->[\s\S]*?<!-- \1:end -->\n')
# Questions may come from earlier lessons of these courses (the last one is the course itself)
FEEDS = {A11: [A11], A12: [A11, A12], S11: [S11], S12: [S11, S12]}
SKIP_SYLLABUS = {(S12, f'4.{n}') for n in ('01', '02', '03', '04', '05', '20')}  # Algebra skills: a filler topic, not in the syllabus
NO_PAPER_YET = {'year-07/maths'}


def num(code):
    return tuple(int(x) for x in code.split('.'))


def lessons(course):
    """{code: [files]} in teaching order"""
    out = {}
    for f in glob.glob(os.path.join(ROOT, 'lessons', course, '*', '*.html')):
        out.setdefault(os.path.basename(f).split('-')[0], []).append(f)
    return {c: sorted(out[c]) for c in sorted(out, key=num)}


def top_cards(text):
    """(start, end) of every top-level card"""
    spans, pos = [], 0
    while True:
        start = text.find('<div class="c">', pos)
        if start < 0:
            return spans
        depth = 0
        for m in re.finditer(r'<div\b|</div>', text[start:]):
            depth += 1 if m.group(0) != '</div>' else -1
            if not depth:
                break
        if depth:
            raise ValueError('unbalanced card')
        pos = start + m.end()
        spans.append((start, pos))


def read(f):
    return open(f, encoding='utf-8').read()


def build_bank():
    bank = {}
    for (course, code), needs in EXISTING.items():
        files = lessons(course)[code]
        text = re.split(r'<!--\s*solutions\s*-->', OLD.sub('', read(files[0])))[0]
        for a, b in top_cards(text):
            card = text[a:b]
            m = re.search(r'<div class="h">HSC (\d+)<span>HSC ([^<]*?) · (\d) marks?</span></div>', card)
            if not m or int(m.group(1)) not in needs:
                continue
            marks = int(m.group(3))
            if marks > 5:
                continue
            paper = 'A' if course in (A11, A12) else 'S'
            key = (paper, m.group(2))
            mc = marks == 1 and not (course == S12 and code == '2.09' and m.group(1) == '2')
            if marks == 1 and not mc:
                continue
            bank.setdefault(key, {'ref': m.group(2), 'marks': marks, 'mc': mc, 'after': needs[int(m.group(1))],
                                  'card': card, 'source': (course, code)})
    for q in NEW:
        key = ('S', q['ref'])
        card = (f'<div class="c"><div class="h">HSC<span>HSC {q["ref"]} · {q["marks"]} mark{"s" if q["marks"] > 1 else ""}</span></div>'
                f'<div class="b">{q["body"]}</div></div>')
        bank.setdefault(key, {'ref': q['ref'], 'marks': q['marks'], 'mc': q['marks'] == 1, 'after': q['after'],
                              'card': card, 'source': None})
    return list(bank.values())


def pick_do_nows():
    """{(course, code): [mc, long]} - only questions whose lesson comes earlier; the least used first"""
    bank, used, last, out, turn = build_bank(), Counter(), {}, {}, 0
    for course in (A11, S11, A12, S12):
        codes = list(lessons(course))
        order = {(c, code): (i, num(code)) for i, c in enumerate(FEEDS[course]) for code in lessons(c)}
        hsc = {code for code, fs in lessons(course).items() if 'hsc' in os.path.basename(fs[0])}
        for code in codes:
            here = order[(course, code)]
            chosen = []
            turn += 1
            for want_mc in (True, False):
                pool = [q for q in bank if q['mc'] == want_mc and q['after'] in order
                        and order[q['after']] < here and q['source'] != (course, code)]
                if not pool:
                    chosen.append(None)
                    continue

                def score(q):
                    src = q['source']
                    # don't give away a question this topic's own HSC lesson will use later
                    spoils = bool(src and src[0] == course and src[1] in hsc
                                  and num(src[1]) > num(code) and num(src[1])[0] == num(code)[0])
                    at = order[q['after']]
                    ago = turn - last.get((q['ref'], want_mc), -99)
                    return (ago < 4, used[q['ref'], want_mc] + 2 * spoils, -ago, -at[0], -at[1][0], -at[1][1], q['ref'])

                q = min(pool, key=score)
                used[q['ref'], want_mc] += 1
                last[q['ref'], want_mc] = turn
                chosen.append(q)
            out[course, code] = chosen
    return out


def do_now_block(chosen):
    cards = []
    for n, q in enumerate(chosen, 1):
        if q:
            cards.append(re.sub(r'<div class="h">HSC[^<]*<span>', f'<div class="h">HSC Do Now {n}<span>', q['card'], count=1))
    return '<!-- intro:start -->\n' + '\n'.join(cards) + '\n<!-- intro:end -->\n' if cards else ''


def syllabus_block(course, code):
    if (course, code) in SKIP_SYLLABUS:
        return ''
    areas = {a['title']: a for a in POINTS[COURSES[course]]}
    body, codes = [], []
    for area, nums in MAP[course][code]:
        a = areas[area]
        n = 0
        for g in a['groups']:
            picked = []
            for item in g['items']:
                n += 1
                if n in nums:
                    picked.append(item)
            if picked:
                head = f'{area}: {g["title"]}' if g['title'] and g['title'] != area else area
                body.append(f'<p><b>{html.escape(head, quote=False)}</b></p>\n<ul>' + ''.join(f'<li>{i}</li>' for i in picked) + '</ul>')
        if max(nums) > n:
            raise ValueError(f'{course} {code}: {area} has only {n} dot points')
        codes += [c for c in a['codes'] if c not in codes]
    return ('<!-- syllabus:start -->\n'
            f'<div class="c"><div class="h">Syllabus<span>{", ".join(codes)}</span></div><div class="b">\n'
            + '\n'.join(body) + '\n</div></div>\n<!-- syllabus:end -->\n')


def insert(text, intro, syll):
    """into each half of a file (lesson, and worked solutions if it has them)"""
    parts = re.split(r'(<!--\s*solutions\s*-->\n?)', text)
    for i in range(0, len(parts), 2):
        part = OLD.sub('', parts[i])
        spans = top_cards(part)
        title = next((s for s in spans if 'class="title"' in part[s[0]:s[1]]), None)
        if not title:
            raise ValueError('no title card')
        a, b = title
        if part[b:b + 1] == '\n':
            b += 1
        parts[i] = part[:a] + intro + part[a:b] + syll + part[b:]
    return ''.join(parts)


def main():
    report = '--report' in sys.argv
    do_nows = pick_do_nows()
    changed = 0
    for course in COURSES:
        for code, files in lessons(course).items():
            chosen = do_nows.get((course, code), [None, None])
            refs = ' + '.join(q['ref'] if q else '-' for q in chosen)
            if report:
                print(f'{course} {code}: {refs}')
                continue
            if code not in MAP[course] and (course, code) not in SKIP_SYLLABUS:
                print(f'NOT MAPPED: {course} {code} (add it to scripts/intro/mapping.py)')
                continue
            intro, syll = do_now_block(chosen), syllabus_block(course, code)
            for f in files:
                old = read(f)
                new = insert(old, intro, syll)
                if new != old:
                    open(f, 'w', encoding='utf-8').write(new)
                    changed += 1
    if not report:
        print(f'{changed} files changed')


if __name__ == '__main__':
    main()
