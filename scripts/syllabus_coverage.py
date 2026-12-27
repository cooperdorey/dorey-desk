#!/usr/bin/env python3
"""Checklist of every syllabus dot point in the focus areas that have lessons, with the lessons that
address each one (from intro/mapping.py).   python3 scripts/syllabus_coverage.py OUT.html"""
import os, sys, html
from add_intro_cards import ROOT, POINTS, lessons
from mapping import COURSES, MAP

NAMES = {'year-07/maths': 'Year 7 Mathematics', 'year-11/maths-advanced': 'Year 11 Advanced',
         'year-11/maths-standard': 'Year 11 Standard', 'year-12/maths-advanced': 'Year 12 Advanced',
         'year-12/maths-standard-1': 'Year 12 Standard 1'}
# Points a lesson touches but does not finish: (course, area, number) -> what is missing
PARTLY = {
    ('year-11/maths-advanced', 'Exponential and logarithmic functions', 3): 'covered only in part',
    ('year-12/maths-advanced', 'Integral calculus', 14): 'no graphing-application work',
    ('year-11/maths-standard', 'Data analysis', 12): 'only one spreadsheet question (3.07)',
}

# Points Coop has said are taught although no lesson card shows them
DONE = {('year-12/maths-advanced', 'Integral calculus', n) for n in (2, 4, 12)}

def main(out):
    base = os.path.join(ROOT, 'assets', 'vendor')
    rows, summary = [], []
    for course, key in COURSES.items():
        built = lessons(course)
        hsc = {c for c, fs in built.items() if '-hsc-' in os.path.basename(fs[0])}
        areas = [a for a in POINTS[key] if any(a['title'] == x for v in MAP[course].values() for x, _ in v)]
        rows.append(f'<h1>{NAMES[course]}</h1>')
        for a in areas:
            n, body, count = 0, [], {'yes': 0, 'part': 0, 'hsc': 0, 'no': 0}
            for g in a['groups']:
                if g['title'] and g['title'] != a['title']:
                    body.append(f'<tr class="g"><td colspan="4">{html.escape(g["title"], quote=False)}</td></tr>')
                for item in g['items']:
                    n += 1
                    codes = [c for c in built if any(x == a['title'] and n in nums for x, nums in MAP[course].get(c, []))]
                    note = PARTLY.get((course, a['title'], n), '')
                    done = (course, a['title'], n) in DONE
                    state = ('yes' if done else 'no' if not codes else 'hsc' if all(c in hsc for c in codes) else 'part' if note else 'yes')
                    count[state] += 1
                    mark = {'yes': '☑', 'part': '◐', 'hsc': '◇', 'no': '☐'}[state]
                    where = ', '.join(codes) if codes else 'Done' if done else 'Not covered'
                    if state == 'hsc':
                        where += '<small>HSC questions only, not taught</small>'
                    elif note:
                        where += f'<small>{note}</small>'
                    body.append(f'<tr class="{state}"><td class="k">{mark}</td><td class="n">{n}</td><td>{item}</td><td class="l">{where}</td></tr>')
            line = f'{count["yes"]} taught, {count["part"]} partly, {count["hsc"]} HSC practice only, {count["no"]} not covered (of {n})'
            summary.append(f'<tr><td>{NAMES[course]}</td><td>{a["title"]}</td><td>{count["yes"]}</td><td>{count["part"]}</td><td>{count["hsc"]}</td><td>{count["no"]}</td></tr>')
            rows.append(f'<h2>{a["title"]} <span>{", ".join(a["codes"])}</span></h2><p>{line}</p><table>{"".join(body)}</table>')
    doc = f'''<!doctype html><meta charset="utf-8"><title>Syllabus coverage</title>
<link rel="stylesheet" href="file://{base}/katex.min.css">
<style>
body{{font:10.5px/1.45 sans-serif;margin:0;color:#111}} h1{{font-size:19px;margin:22px 0 4px;break-before:page}} h1.first{{break-before:auto;margin-top:0}}
h2{{font-size:13.5px;margin:16px 0 2px;break-after:avoid}} h2 span{{font-weight:400;color:#666;font-size:10px}} p{{margin:2px 0 6px;color:#444;break-after:avoid}}
table{{border-collapse:collapse;width:100%}} td{{border:1px solid #bbb;padding:3px 6px;vertical-align:top}} tr{{break-inside:avoid}}
.g td{{background:#eee;font-weight:700}} .k{{width:14px;font-size:13px;text-align:center}} .n{{width:18px;color:#666;text-align:right}} .l{{width:130px}}
.no td{{background:#fde4e1}} .hsc td,.part td{{background:#fff3cd}} .g td{{background:#eee}} small{{display:block;color:#555}} ul{{margin:2px 0;padding-left:16px}}
</style>
<h1 class="first">Syllabus coverage</h1>
<p>Every NESA dot point, word for word, in the focus areas that have lessons on Dorey Desk.
☑ taught &nbsp; ◐ partly &nbsp; ◇ only in HSC question lessons &nbsp; ☐ not covered</p>
<table><tr class="g"><td>Course</td><td>Focus area</td><td>Taught</td><td>Partly</td><td>HSC only</td><td>Not covered</td></tr>{"".join(summary)}</table>
<p>12 Standard 1 topic 4 (Algebra skills) is a filler topic and is not mapped. Year 11 Advanced, Year 7 and other courses list only the focus areas that have lessons so far.</p>
{"".join(rows)}
<script src="file://{base}/katex.min.js"></script><script src="file://{base}/auto-render.min.js"></script>
<script>renderMathInElement(document.body,{{delimiters:[{{left:'$',right:'$',display:false}}]}})</script>'''
    open(out, 'w', encoding='utf-8').write(doc)

if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    main(sys.argv[1])
