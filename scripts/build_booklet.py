#!/usr/bin/env python3
"""Compile a topic's lesson sheets into one booklet PDF: cover, contents, every lesson's practice sheet,
then the worked solutions at the back (the compact -sheet-solutions.pdf, else the answers sheet).

    python3 scripts/build_booklet.py SITE [--topic year-12/maths-advanced/02-integral-calculus] [--out FILE]
    python3 scripts/build_booklet.py SITE --all [--out-dir DIR]

SITE is a site folder that already holds the lesson PDFs (build_pdfs.py writes SITE/pdf/<lesson id>-sheet.pdf and
-sheet-answers.pdf). The booklet is just those PDFs joined (vector, nothing re-rendered) with a cover page, a
contents page, a Solutions divider, page numbers and PDF bookmarks. Lessons without a sheet are left out.
Needs: pip install pypdf playwright, and a Chromium (python -m playwright install chromium, or CHROME_PATH).
"""
import argparse, html, io, json, os, sys
from pypdf import PdfReader, PdfWriter
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('site')
ap.add_argument('--topic', help='<year id>/<course id>/<topic folder>, e.g. year-12/maths-advanced/02-integral-calculus')
ap.add_argument('--all', action='store_true', help='one booklet for every topic that has sheets')
ap.add_argument('--out')
ap.add_argument('--out-dir')
args = ap.parse_args()
SITE = os.path.abspath(args.site)
with open(os.path.join(SITE, 'manifest.json'), encoding='utf-8') as fh:
    M = json.load(fh)

FONT = '"Palatino Linotype",Palatino,"Book Antiqua","URW Palladio L",P052,Georgia,serif'
SANS = '"Segoe UI",Arial,Helvetica,sans-serif'

def topics():
    for y in M['years']:
        for c in y['courses']:
            for t in c['topics']:
                yield y, c, t

def pdf_of(lid, suffix):
    p = os.path.join(SITE, 'pdf', lid + suffix + '.pdf')
    return p if os.path.exists(p) else None

def page_count(path):
    return len(PdfReader(path).pages)

def math_free(s):
    return html.escape(s)          # keep the $...$ so KaTeX can typeset it on the contents page

def build_html(course, topic, lessons, q_start, s_start, solutions_page):
    """Cover, contents and the Solutions divider as three kinds of A4 pages (CSS page breaks)."""
    colour = course.get('colour') or '#1F3A68'
    label = f"{course['short']}  ·  Topic {topic['num']}"
    rows = ''
    for l in lessons:
        rows += (f'<tr><td class="c">{html.escape(l["code"])}</td><td class="t">{math_free(l["title"])}</td>'
                 f'<td class="p">{l["q_page"]}</td><td class="p">{l["s_page"]}</td></tr>')
    return f"""<!doctype html><meta charset="utf-8"><style>
@page{{size:A4;margin:0}}
*{{box-sizing:border-box}} body{{margin:0;font-family:{FONT};color:#1a1a1a}}
.pg{{width:210mm;height:297mm;position:relative;page-break-after:always;overflow:hidden}}
.cover{{background:{colour};color:#fff;display:flex;flex-direction:column;justify-content:center;padding:0 22mm}}
.cover .lab{{font:600 15pt {SANS};letter-spacing:.14em;text-transform:uppercase;opacity:.85}}
.cover h1{{font-size:46pt;line-height:1.1;margin:10mm 0 6mm;font-weight:700}}
.cover .sub{{font-size:20pt;opacity:.9}}
.cover .rule{{width:38mm;height:2mm;background:#fff;opacity:.8;margin:14mm 0}}
.cover .foot{{position:absolute;left:22mm;bottom:22mm;font:12pt {SANS};opacity:.8}}
.toc{{padding:24mm 22mm}}
.toc h2{{font-size:26pt;color:{colour};margin:0 0 3mm}}
.toc .bar{{height:1.2mm;background:{colour};margin-bottom:8mm}}
.toc table{{width:100%;border-collapse:collapse;font-size:12.5pt}}
.toc th{{font:600 9.5pt {SANS};text-align:left;color:#666;padding:0 0 3mm;text-transform:uppercase;letter-spacing:.06em}}
.toc th.p,.toc td.p{{text-align:right;width:24mm}}
.toc td{{padding:2.4mm 0;border-bottom:.3mm dotted #bbb}}
.toc td.c{{width:18mm;font-weight:700;color:{colour}}}
.toc .note{{margin-top:8mm;font:10pt {SANS};color:#666}}
.divider{{background:{colour};color:#fff;display:flex;flex-direction:column;justify-content:center;padding:0 22mm}}
.divider h2{{font-size:40pt;margin:0 0 4mm}} .divider p{{font:15pt {SANS};opacity:.9;margin:0}}
</style>
<div class="pg cover"><div class="lab">{html.escape(label)}</div>
<h1>{html.escape(topic['name'])}</h1><div class="sub">{html.escape(course['name'])} · Practice booklet</div>
<div class="rule"></div><div class="sub" style="font-size:14pt">A practice sheet for every lesson, with worked solutions at the back</div>
<div class="foot">Dorey Desk</div></div>
<div class="pg toc"><h2>Contents</h2><div class="bar"></div>
<table><tr><th>Lesson</th><th>Title</th><th class="p">Questions</th><th class="p">Solutions</th></tr>{rows}</table>
<div class="note">Solutions begin on page {solutions_page}.</div></div>
<div class="pg divider"><h2>Solutions</h2><p>Worked solutions for every lesson sheet, in lesson order.</p></div>
"""

def numbers_html(first, total, skip):
    """One A4 page per booklet page, with the page number at the foot (cover and divider pages left blank)."""
    pages = ''
    for n in range(1, total + 1):
        label = '' if n in skip else str(n)
        pages += f'<div class="pg"><span>{label}</span></div>'
    return f"""<!doctype html><meta charset="utf-8"><style>@page{{size:A4;margin:0}}body{{margin:0}}
.pg{{width:210mm;height:297mm;position:relative;page-break-after:always;overflow:hidden}}
.pg span{{position:absolute;bottom:8mm;left:0;right:0;text-align:center;font:10pt {SANS};color:#777}}</style>{pages}"""

def make_booklet(course, topic, out, browser):
    lessons = []
    for l in topic['lessons']:
        for v in (l.get('versions') or [l]):
            q, s = pdf_of(v['id'], '-sheet'), (pdf_of(v['id'], '-sheet-solutions') or pdf_of(v['id'], '-sheet-answers'))
            if q and s:
                lessons.append({'code': l['code'], 'title': l['title'], 'q': q, 's': s, 'nq': page_count(q), 'ns': page_count(s)})
                break
    if not lessons:
        return False
    front = 2                                    # cover + contents
    page = front + 1
    for l in lessons:
        l['q_page'] = page; page += l['nq']
    solutions_page = page + 1                    # the divider page sits before the first solutions
    divider = page
    page += 1
    for l in lessons:
        l['s_page'] = page; page += l['ns']
    total = page - 1
    page_obj = browser.new_page()
    page_obj.set_content(build_html(course, topic, lessons, front + 1, solutions_page, solutions_page))
    vend = os.path.join(SITE, 'assets', 'vendor')
    page_obj.add_style_tag(path=os.path.join(vend, 'katex.min.css'))
    page_obj.add_script_tag(path=os.path.join(vend, 'katex.min.js'))
    page_obj.add_script_tag(path=os.path.join(vend, 'auto-render.min.js'))
    page_obj.evaluate("() => renderMathInElement(document.body, {delimiters:[{left:'$',right:'$',display:false}], output:'html', throwOnError:false})")
    page_obj.evaluate("() => document.fonts.ready")
    page_obj.wait_for_timeout(300)
    fm = PdfReader(io.BytesIO(page_obj.pdf(format='A4', print_background=True, prefer_css_page_size=True)))
    # fm has cover, contents, divider (three pages)
    w = PdfWriter()
    w.add_page(fm.pages[0]); w.add_page(fm.pages[1])
    marks = [('Contents', 1)]
    for l in lessons:
        start = len(w.pages)
        for p in PdfReader(l['q']).pages: w.add_page(p)
        marks.append((f"{l['code']}  {l['title'].replace('$', '')}", start))
    sol_start = len(w.pages)
    w.add_page(fm.pages[2])
    for l in lessons:
        start = len(w.pages)
        for p in PdfReader(l['s']).pages: w.add_page(p)
        marks.append((f"Solutions {l['code']}", start))
    assert len(w.pages) == total, (len(w.pages), total)
    # page numbers
    page_obj.set_content(numbers_html(1, total, {1, divider}))
    page_obj.wait_for_timeout(200)
    nums = PdfReader(io.BytesIO(page_obj.pdf(format='A4', print_background=True, prefer_css_page_size=True)))
    for i, p in enumerate(w.pages):
        p.merge_page(nums.pages[i])
    w.add_outline_item('Cover', 0); w.add_outline_item('Contents', 1)
    qroot = w.add_outline_item('Practice sheets', 2)
    sroot = None
    for name, start in marks[1:]:
        if name.startswith('Solutions '):
            if sroot is None: sroot = w.add_outline_item('Solutions', sol_start)
            w.add_outline_item(name, start, parent=sroot)
        else:
            w.add_outline_item(name, start, parent=qroot)
    w.add_metadata({'/Title': f"{course['short']} {topic['name']} practice booklet", '/Author': 'Dorey Desk'})
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(out, 'wb') as fh:
        w.write(fh)
    page_obj.close()
    print(f'{os.path.basename(out)}: {len(lessons)} lessons, {total} pages (solutions from page {solutions_page})')
    return True

sel = []
for y, c, t in topics():
    key = f"{y['id']}/{c['id']}/{t['id']}"
    if args.all or (args.topic and args.topic.strip('/') == key):
        sel.append((c, t, key))
if not sel:
    sys.exit('Nothing selected: give --topic <year>/<course>/<topic folder> or --all.\n' +
             '\n'.join(f"  {y['id']}/{c['id']}/{t['id']}" for y, c, t in topics()))
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None)
    for c, t, key in sel:
        out = args.out if (args.out and not args.all) else os.path.join(args.out_dir or os.path.join(SITE, 'booklet'), key.replace('/', '-') + '.pdf')
        if not make_booklet(c, t, out, browser):
            print(f'{key}: no sheets found, skipped')
    browser.close()
