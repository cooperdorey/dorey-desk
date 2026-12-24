#!/usr/bin/env python3
"""Audience sites: cut-down copies of Dorey Desk for a cover teacher or for students.

Each audience has a file publish/<name>.json:
    {
      "path": "cover",              folder the site is served from (…/dorey-desk/<path>/); use an unguessable name
      "title": "Cover lessons",
      "label": "Cover",              badge shown beside the Dorey Desk name (default: the file name, capitalised)
      "theme": "light",              always light, even on a device set to dark mode (omit to follow the device)
      "colour": "#E8590C",           accent colour of the whole site, so it is never mistaken for another version
      "answers": true,              false removes every worked solution from the files and drops the answers PDFs
      "drb": true,                  include the Dorey's Resource Book of a topic that has a published lesson
      "tools": true,                include the interactive tools of such a topic
      "host": "github",              "cloudflare" builds the site into an external folder instead (password protected, see cloudflare/)
      "lessons": ["year-11/maths-standard/01-formulas-and-equations/1.01", …],
      "days": [{"date": "2026-12-03", "periods": {"1": "<lesson entry>", "3": "<lesson entry>"}}]   (optional)
    }
`days` turns the site's first page into the days the teacher is away: click a day, then see periods 1 to 6, each linking
to its lesson (greyed out when a period has none). A lesson used in a day is published without also listing it in `lessons`.
A period entry must match exactly one lesson (add a version, e.g. `….B`, to pin one).
A lessons entry is a year, course, topic, lesson (`…/1.01` or its full id) or one version
(`…/1.01-substituting-into-formulas.B`). Only what is listed is copied into the site.

    python3 scripts/audience.py list [name]              what each audience can see
    python3 scripts/audience.py add NAME ENTRY…           publish lessons to an audience
    python3 scripts/audience.py remove NAME ENTRY…        take them off again
    python3 scripts/audience.py day NAME DATE P=ENTRY…    set a day's periods (e.g. day cover 2026-12-03 1=<entry> 4=<entry>); no P= removes the day
    python3 scripts/audience.py build SITE_DIR [--external DIR]   (run by pages.yml after the PDFs) writes SITE_DIR/<path>/,
                                                           or DIR/<name>/ for a site with "host": "cloudflare"
add / remove / list read manifest.json: run scripts/build_manifest.py first.
"""
import json, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'publish')

def load_manifest(path):
    if not os.path.exists(path):
        sys.exit(f'{path} not found: run scripts/build_manifest.py first')
    with open(path, encoding='utf-8') as fh:
        return json.load(fh)

def configs():
    out = {}
    if os.path.isdir(PUB):
        for f in sorted(os.listdir(PUB)):
            if f.endswith('.json'):
                with open(os.path.join(PUB, f), encoding='utf-8') as fh:
                    out[f[:-5]] = json.load(fh)
    return out

def matches(entry, lid):
    e = entry.strip('/')
    return lid == e or lid.startswith(e + '/') or lid.startswith(e + '-') or lid.startswith(e + '.')

def all_ids(M):
    for y in M['years']:
        for c in y['courses']:
            for t in c['topics']:
                for l in t['lessons']:
                    for v in (l.get('versions') or [l]):
                        yield v['id']

def day_entries(cfg):
    return [e for d in cfg.get('days', []) for e in d.get('periods', {}).values()]

def lesson_ids_for(M, entry):
    """Ids a period entry points at: one lesson (its base id, or a version id when the entry names one)."""
    found = []
    for y in M['years']:
        for c in y['courses']:
            for t in c['topics']:
                for l in t['lessons']:
                    vs = l.get('versions')
                    ids = [v['id'] for v in vs] if vs else [l['id']]
                    hit = [i for i in ids if matches(entry, i)]
                    if hit:
                        found.append(hit[0] if len(hit) == 1 and entry.strip('/') == hit[0] and vs else l['id'])
    return found

def build_days(M, cfg, name):
    out = []
    for d in cfg.get('days', []):
        date = d.get('date', '')
        if not re.fullmatch(r'\d{4}-\d\d-\d\d', date):
            sys.exit(f'publish/{name}.json: day "{date}" must be YYYY-MM-DD')
        periods = []
        for n in range(1, 7):
            e = d.get('periods', {}).get(str(n))
            if not e:
                periods.append(None)
                continue
            f = lesson_ids_for(M, e)
            if len(f) != 1:
                sys.exit(f'publish/{name}.json: {date} period {n}: "{e}" matches {len(f)} lessons (needs exactly one)')
            periods.append(f[0])
        bad = [k for k in d.get('periods', {}) if k not in '123456' or len(k) != 1]
        if bad:
            sys.exit(f'publish/{name}.json: {date}: periods are 1 to 6, not {", ".join(bad)}')
        out.append({'date': date, 'periods': periods})
    out.sort(key=lambda d: d['date'])
    return out

def check_entries(M, cfg, name):
    ids = list(all_ids(M))
    bad = [e for e in cfg.get('lessons', []) + day_entries(cfg) if not any(matches(e, i) for i in ids)]
    if bad:
        sys.exit(f'publish/{name}.json: nothing matches ' + ', '.join(bad))

def strip_answers(text):
    """Remove every <div class="ws">…</div> (nested divs counted) and any separate solutions section."""
    text = re.split(r'<!--\s*solutions\s*-->', text, flags=re.I)[0]
    # answer labels drawn on a question diagram (class="wsfig")
    text = re.sub(r'<(\w+) class="wsfig"[^>]*?(?:/>|>.*?</\1>)', '', text, flags=re.S)
    out, pos = [], 0
    for m in re.finditer(r'<div\s+class="ws"[^>]*>', text):
        if m.start() < pos:
            continue
        depth, i = 1, m.end()
        for t in re.finditer(r'<div\b|</div>', text[i:]):
            depth += 1 if t.group() != '</div>' else -1
            if depth == 0:
                i += t.end()
                break
        else:
            sys.exit('unbalanced <div class="ws">')
        out.append(text[pos:m.start()])
        pos = i
    out.append(text[pos:])
    return ''.join(out)

def build_site(M, cfg, name, site, external=None):
    check_entries(M, cfg, name)
    entries = cfg.get('lessons', []) + day_entries(cfg)
    allow = lambda lid: any(matches(e, lid) for e in entries)
    days = build_days(M, cfg, name)
    answers = cfg.get('answers', True)
    ext = cfg.get('host') == 'cloudflare'
    if ext and not external:
        sys.exit(f'publish/{name}.json: host "cloudflare" needs build SITE --external DIR')
    dest = os.path.join(external, name) if ext else os.path.join(site, cfg['path'])
    if os.path.exists(dest):
        shutil.rmtree(dest)
    years, files, pdfs = [], [], []
    for y in M['years']:
        courses = []
        for c in y['courses']:
            topics = []
            for t in c['topics']:
                lessons = []
                for l in t['lessons']:
                    vs = l.get('versions')
                    keep = [v for v in vs if allow(v['id'])] if vs else ([l] if allow(l['id']) else [])
                    if not keep:
                        continue
                    nl = dict(l)
                    if vs:
                        nl['versions'] = keep
                        nl['path'], nl['cards'] = keep[0]['path'], keep[0]['cards']
                    lessons.append(nl)
                    for v in keep:
                        files.append(v['path'])
                        pdfs += [v['id'], v['id'] + '-reteach'] + ([v['id'] + '-answers', v['id'] + '-reteach-answers'] if answers else [])
                if not lessons:
                    continue
                nt = dict(t, lessons=lessons)
                tdir = os.path.dirname(lessons[0]['path'])
                if cfg.get('drb', True) and t.get('drb'):
                    d = t['drb']
                    files += [d['path']] + [x['path'] for x in d.get('extras', [])]
                else:
                    nt['drb'] = None
                if cfg.get('tools', True) and t.get('tools'):
                    files += [x['path'] for x in t['tools']]
                else:
                    nt['tools'] = []
                topics.append(nt)
            if topics:
                courses.append(dict(c, topics=topics))
        if courses:
            years.append(dict(y, courses=courses))
    if not files:
        print(f'{name}: no lessons listed, site not built')
        return 0
    os.makedirs(dest)
    for rel in ('index.html', 'favicon.ico'):
        shutil.copyfile(os.path.join(site, rel), os.path.join(dest, rel))
    shutil.copytree(os.path.join(site, 'assets'), os.path.join(dest, 'assets'))
    for rel in sorted(set(files)):
        src = os.path.join(site, rel)
        out = os.path.join(dest, rel)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        if rel.endswith('.html') and not answers and rel.startswith('lessons/') and '/tools/' not in rel:
            with open(src, encoding='utf-8') as fh:
                text = strip_answers(fh.read())
            with open(out, 'w', encoding='utf-8') as fh:
                fh.write(text)
        else:
            shutil.copyfile(src, out)
    for p in sorted(set(pdfs)):
        src = os.path.join(site, 'pdf', p + '.pdf')
        if os.path.exists(src):
            out = os.path.join(dest, 'pdf', p + '.pdf')
            os.makedirs(os.path.dirname(out), exist_ok=True)
            shutil.copyfile(src, out)
    site_info = {'name': name, 'title': cfg.get('title', ''), 'answers': answers,
                 'label': cfg.get('label', name.capitalize()), 'colour': cfg.get('colour', ''), 'theme': cfg.get('theme', '')}
    if days:
        site_info['days'] = days
    with open(os.path.join(dest, 'manifest.json'), 'w', encoding='utf-8') as fh:
        json.dump({'site': site_info, 'years': years}, fh, ensure_ascii=False, indent=1)
    n = sum(len(t['lessons']) for y in years for c in y['courses'] for t in c['topics'])
    if ext:
        with open(os.path.join(dest, 'robots.txt'), 'w') as fh:
            fh.write('User-agent: *\nDisallow: /\n')
    print(f'{name}: ' + (f'{dest} (Cloudflare)' if ext else f'/{cfg["path"]}/') + f' with {n} lessons' + ('' if answers else ', answers removed'))
    return n

def cmd_build(site, external=None):
    M = load_manifest(os.path.join(site, 'manifest.json'))
    paths = {}
    if external and os.path.exists(external):
        shutil.rmtree(external)
    for name, cfg in configs().items():
        p = cfg.get('path', '')
        if cfg.get('host') == 'cloudflare':
            build_site(M, cfg, name, site, external)
            continue
        if not re.fullmatch(r'[\w-]{3,}', p) or p in ('lessons', 'assets', 'pdf', 'generators', 'classroom', 'admin'):
            sys.exit(f'publish/{name}.json: "path" must be a new folder name (letters, digits, - _)')
        if p in paths:
            sys.exit(f'publish/{name}.json: path "{p}" is also used by {paths[p]}')
        paths[p] = name
        build_site(M, cfg, name, site, external)

def cmd_list(name=None):
    M = load_manifest(os.path.join(ROOT, 'manifest.json'))
    for n, cfg in configs().items():
        if name and n != name:
            continue
        check_entries(M, cfg, n)
        print(f'{n}  (/{cfg["path"]}/, answers {"on" if cfg.get("answers", True) else "off"})')
        for i in all_ids(M):
            if any(matches(e, i) for e in cfg.get('lessons', [])):
                print('   ', i)

def cmd_day(name, date, pairs):
    M = load_manifest(os.path.join(ROOT, 'manifest.json'))
    f = os.path.join(PUB, name + '.json')
    if not os.path.exists(f):
        sys.exit(f'no publish/{name}.json')
    with open(f, encoding='utf-8') as fh:
        cfg = json.load(fh)
    periods = {}
    for pr in pairs:
        k, _, e = pr.partition('=')
        if not e:
            sys.exit(f'"{pr}" should look like 2=<lesson entry>')
        periods[k] = e.strip('/')
    days = [d for d in cfg.get('days', []) if d['date'] != date]
    if periods:
        days.append({'date': date, 'periods': dict(sorted(periods.items()))})
    cfg['days'] = sorted(days, key=lambda d: d['date'])
    build_days(M, cfg, name)   # validates dates, periods and entries
    check_entries(M, cfg, name)
    with open(f, 'w', encoding='utf-8') as fh:
        json.dump(cfg, fh, indent=2, ensure_ascii=False)
        fh.write('\n')
    print(f'{name}: {date} ' + (f'{len(periods)} periods' if periods else 'removed'))

def cmd_edit(add, name, entries):
    M = load_manifest(os.path.join(ROOT, 'manifest.json'))
    f = os.path.join(PUB, name + '.json')
    if not os.path.exists(f):
        sys.exit(f'no publish/{name}.json')
    with open(f, encoding='utf-8') as fh:
        cfg = json.load(fh)
    ids = list(all_ids(M))
    cur = cfg.setdefault('lessons', [])
    for e in entries:
        e = e.strip('/')
        if add and not any(matches(e, i) for i in ids):
            sys.exit(f'nothing matches {e}')
        if add and e not in cur:
            cur.append(e)
        if not add:
            if e not in cur:
                sys.exit(f'{e} is not listed in {name}: remove only takes the entries as listed (see list)')
            cur.remove(e)
    cur.sort()
    with open(f, 'w', encoding='utf-8') as fh:
        json.dump(cfg, fh, indent=2, ensure_ascii=False)
        fh.write('\n')
    print(f'{name}: {len(cur)} entries')

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['build'] and len(a) in (2, 4) and (len(a) == 2 or a[2] == '--external'):
        cmd_build(a[1], a[3] if len(a) == 4 else None)
    elif a[:1] == ['list']:
        cmd_list(a[1] if len(a) > 1 else None)
    elif a[:1] == ['day'] and len(a) >= 3:
        cmd_day(a[1], a[2], a[3:])
    elif a[:1] in (['add'], ['remove']) and len(a) >= 3:
        cmd_edit(a[0] == 'add', a[1], a[2:])
    else:
        sys.exit(__doc__)
