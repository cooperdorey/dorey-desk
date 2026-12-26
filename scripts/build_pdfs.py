#!/usr/bin/env python3
"""Build a PDF of every lesson (and every version), with and without worked solutions.

    python3 scripts/build_pdfs.py _site [--cache DIR] [--only TEXT] [--jobs N] [--count]

Runs after build_manifest.py, on the collected site folder. Opens each lesson in headless
Chromium exactly as the site shows it and prints it as a vector PDF (text, maths and diagrams
stay sharp at any zoom): A4 landscape in shape, the two columns kept at full size, rows
packed onto pages and never split, unless a row is taller than a page, when it breaks
between cards (never through one):

    _site/pdf/<lesson id>.pdf           the lesson (solutions hidden), for writing on
    _site/pdf/<lesson id>-answers.pdf   the same cards with worked solutions shown
    _site/pdf/<lesson id>-sheet.pdf     (lessons with Questions cards) the A4 practice sheet, and -sheet-answers.pdf

--cache keeps finished PDFs between runs; a lesson is only rebuilt when its file, its
course colour, the site's styles/scripts/maths fonts or this script change. --only builds
just the lessons whose id contains TEXT (for testing). --jobs sets how many browsers
render at once (default: one per CPU, at most 8). --count only prints how many lessons
need building (the publish workflow skips installing a browser when it is 0). Needs: pip install playwright, a Chromium
(python -m playwright install chromium, or set CHROME_PATH) and a Palatino-style font
(apt install fonts-urw-base35) so the cards match the site.
"""
import argparse, concurrent.futures, functools, hashlib, http.server, json, os, re, shutil, socketserver, sys, threading

ap = argparse.ArgumentParser()
ap.add_argument('site')
ap.add_argument('--cache')
ap.add_argument('--only', default='')
ap.add_argument('--jobs', type=int, default=min(os.cpu_count() or 1, 8))
ap.add_argument('--count', action='store_true')
args = ap.parse_args()
SITE = os.path.abspath(args.site)
OUT = os.path.join(SITE, 'pdf')
HERE = os.path.dirname(os.path.abspath(__file__))

def sha(*paths):
    h = hashlib.sha256()
    for p in paths:
        with open(p, 'rb') as fh:
            h.update(fh.read())
    return h.hexdigest()[:16]

# Everything besides the lesson itself that changes how a page prints. The publish workflow stamps the commit id into
# index.html (?v=abc1234); that is taken back out, or every commit would rebuild every PDF.
def shared_key():
    assets = os.path.join(SITE, 'assets')
    files = [os.path.join(assets, f) for f in ('app.css', 'theme.css', 'app.js')]
    for d, dirs, names in os.walk(os.path.join(assets, 'vendor')):
        dirs.sort()
        files += [os.path.join(d, n) for n in sorted(names)
                  if n in ('katex.min.js', 'katex.min.css', 'auto-render.min.js') or n.endswith('.woff2')]
    with open(os.path.join(SITE, 'index.html'), 'rb') as fh:
        shell = re.sub(rb'\?v=[0-9A-Za-z]+', b'?v=', fh.read())
    return sha(*files, os.path.abspath(__file__)) + hashlib.sha256(shell).hexdigest()[:16]
SHARED = shared_key()

# Every lesson, and every version of a lesson with versions
with open(os.path.join(SITE, 'manifest.json'), encoding='utf-8') as fh:
    M = json.load(fh)
todo = []
for y in M['years']:
    for c in y['courses']:
        for t in c['topics']:
            for l in t['lessons']:
                for v in (l.get('versions') or [l]):
                    if args.only in v['id']:
                        todo.append((v['id'], v['path'], c.get('colour', '')))

cache_dir = os.path.abspath(args.cache) if args.cache else None
index = {}
if cache_dir:
    os.makedirs(cache_dir, exist_ok=True)
    try:
        with open(os.path.join(cache_dir, 'index.json')) as fh:
            index = json.load(fh)
    except (OSError, ValueError):
        index = {}

def key_for(path, colour):
    return sha(os.path.join(SITE, path)) + colour + SHARED

def place(lid, suffix, data=None, src=None):
    dest = os.path.join(OUT, lid + suffix + '.pdf')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if src:
        shutil.copyfile(src, dest)
    else:
        with open(dest, 'wb') as fh:
            fh.write(data)
        if cache_dir:
            c = os.path.join(cache_dir, lid + suffix + '.pdf')
            os.makedirs(os.path.dirname(c), exist_ok=True)
            with open(c, 'wb') as fh:
                fh.write(data)

# Reuse cached PDFs where nothing changed
build = []
for lid, path, colour in todo:
    k = key_for(path, colour)
    sfxs = index.get(lid + '#sfx', ['', '-answers'])
    cached = [os.path.join(cache_dir, lid + x + '.pdf') for x in sfxs] if cache_dir else []
    if cache_dir and index.get(lid) == k and all(os.path.exists(c) for c in cached):
        if not args.count:
            for x, c in zip(sfxs, cached):
                place(lid, x, src=c)
    else:
        build.append((lid, path, k))
if args.count:
    print(len(build))
    sys.exit(0)
print(f'PDFs: {len(todo) - len(build)} reused, {len(build)} to build', flush=True)

# Serve the site locally
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class Server(socketserver.ThreadingTCPServer):
    daemon_threads = True
    request_queue_size = 128
srv = Server(('127.0.0.1', 0), functools.partial(Quiet, directory=SITE))
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()

# Pages are A4 landscape in shape (297:210) but sized to the cards' natural width, so nothing
# is scaled (Chromium's print scaling and CSS zoom both upset page breaks). Printing on A4
# just fits the page to the paper. MARGIN is in CSS px.
SHEET_W, MARGIN = 1560, 24
PAGE_W = SHEET_W + 2 * MARGIN
PAGE_H = round(PAGE_W * 210 / 297)
# Re-teach PDFs: one 760px card per row, on A4 portrait-shaped pages, for importing into OneNote
RE_W = 760 + 2 * MARGIN
RE_H = round(RE_W * 297 / 210)
PRINT_CSS = """
  :root{--card:"Palatino Linotype",Palatino,"Book Antiqua","URW Palladio L",P052,Georgia,serif}
  @page{size:%dpx %dpx;margin:%dpx}
  @page re{size:%dpx %dpx;margin:%dpx}
  .katex{font-size:1.05em}
  @page a4{size:210mm 297mm;margin:12mm 0}
  #printwrap.re{page:re}
  #printwrap.a4{page:a4}
  #printwrap.a4 .a4s{width:210mm;min-height:0;border:0;margin:0;zoom:1;padding:0 10mm;box-sizing:border-box}
  @media print{
    body>*:not(#printwrap){display:none!important}
    html,body{background:#fff!important;margin:0}
    #printwrap .copy{display:none!important}
    #printwrap:not(.sol) .ws{display:none}
    #printwrap:not(.sol) .wsfig{visibility:hidden}
    #printwrap .row{break-inside:avoid}
    #printwrap .row.tall{break-inside:auto}
    #printwrap .c{break-inside:avoid}
  }
""" % (PAGE_W, PAGE_H, MARGIN, RE_W, RE_H, MARGIN)
# Copy the rendered cards into a clean wrapper (with the course colours), scale it to the
# page width, and mark rows too tall for one page so they may break between cards.
BUILD_PRINT = """([pw, ph, answers, re]) => {
  document.getElementById('printwrap')?.remove();
  const L = document.getElementById('lesson'), cs = getComputedStyle(L);
  const w = document.createElement('div'); w.id = 'printwrap'; w.className = (answers ? 'sol ' : '') + (re ? 're' : '');
  ['--card-head','--card-ink','--card-sub','--card-title'].forEach(v => w.style.setProperty(v, cs.getPropertyValue(v)));
  const s = document.getElementById('sheet').cloneNode(true);
  s.removeAttribute('id'); s.style.zoom = ''; if (!re) s.classList.remove('one');
  w.append(s); document.body.append(w);
  s.querySelectorAll('.row').forEach(r => { if (r.getBoundingClientRect().height > ph) r.classList.add('tall') });
}"""
# The A4 practice sheet (Sheet button): title, Fact atoms and Questions tiers on A4 portrait
BUILD_SHEET = """(answers) => {
  document.getElementById('printwrap')?.remove();
  const L = document.getElementById('lesson'), cs = getComputedStyle(L);
  const w = document.createElement('div'); w.id = 'printwrap'; w.className = 'a4' + (answers ? ' sol' : '');
  ['--card-head','--card-ink','--card-sub','--card-title'].forEach(v => w.style.setProperty(v, cs.getPropertyValue(v)));
  const s = document.getElementById('sheet').cloneNode(true); s.removeAttribute('id'); s.style.zoom = '';
  w.append(s); document.body.append(w);
}"""
# The compact solutions-only version of the sheet (for the back of a booklet): numbered worked solutions in two columns,
# without the questions
BUILD_SOLS = """() => {
  document.getElementById('printwrap')?.remove();
  const L = document.getElementById('lesson'), cs = getComputedStyle(L);
  const w = document.createElement('div'); w.id = 'printwrap'; w.className = 'a4 sol';
  ['--card-head','--card-ink','--card-sub','--card-title'].forEach(v => w.style.setProperty(v, cs.getPropertyValue(v)));
  const s = document.getElementById('sheet').cloneNode(true); s.removeAttribute('id'); s.style.zoom = ''; s.classList.add('solonly');
  s.querySelectorAll('.a4-facts').forEach(e => e.remove());
  const sm = s.querySelector('.a4-head small'); if (sm) sm.textContent = sm.textContent + ' · Solutions';
  s.querySelectorAll('.q').forEach(q => {
    const n = q.querySelector('.qn'), ws = q.querySelector('.ws');
    q.replaceChildren(); if (n) { const b = document.createElement('b'); b.textContent = n.textContent + ' '; q.append(b) }
    if (ws) { const d = document.createElement('div'); d.className = 'sw'; d.innerHTML = ws.innerHTML; q.append(d) }
  });
  w.append(s); document.body.append(w);
}"""
MATH_FIX = """()=>document.querySelectorAll('#sheet msup').forEach(s=>{
                        const k=s.children;
                        if (k.length===2 && /^[\\u2032\\u2033\\u2034']+$/.test(k[1].textContent.trim())){
                          const r=document.createElementNS('http://www.w3.org/1998/Math/MathML','mrow');
                          r.append(k[0],k[1]); s.replaceWith(r);
                        }})"""
def count_pages(pdf_bytes):
    return len(re.findall(rb'/Type\s*/Page[^s]', pdf_bytes))

failed = []
def render(build):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None)
        page = browser.new_page(viewport={'width': 2200, 'height': 1400})
        page.goto(f'http://127.0.0.1:{port}/index.html#lessons')
        page.wait_for_selector('#home:not([hidden]), #home', timeout=15000)
        # Every PDF is typeset with KaTeX's own TeX output (Computer Modern, vendored) instead of the browser's MathML
        page.evaluate("() => { window.MATH_OUT = 'html' }")
        page.add_style_tag(content=PRINT_CSS)
        page.add_style_tag(url=f'http://127.0.0.1:{port}/assets/vendor/katex.min.css')
        for answers in (False, True):
            if answers:
                page.evaluate("()=>{ if(!showSol) document.getElementById('ansBtn').click() }")
            for lid, path, k in build:
                try:
                    page.evaluate(f"()=>{{ location.hash = {json.dumps(lid)} }}")
                    page.wait_for_function(
                        "id => current && current.id===id && document.querySelector('#sheet .c')", arg=lid, timeout=20000)
                    page.evaluate("()=>document.fonts.ready")
                    # Chromium draws a prime set as a superscript (f') tiny and too high; the prime
                    # glyph is already raised, so set it inline instead (Safari, on the iPad, is fine).
                    page.evaluate(MATH_FIX)
                    sa = '-answers' if answers else ''
                    page.evaluate(BUILD_PRINT, [SHEET_W, PAGE_H - 2 * MARGIN, answers, False])
                    place(lid, sa, data=page.pdf(prefer_css_page_size=True, print_background=True))
                    sfx = ['', '-answers'] if answers else []
                    # A lesson with Re-teach cards also gets re-teach PDFs: the cards alone, one per row
                    if page.evaluate("()=>!document.getElementById('reBtn').hidden"):
                        page.evaluate("()=>document.getElementById('reBtn').click()")
                        page.wait_for_function("()=>document.getElementById('reBtn').getAttribute('aria-pressed')==='true' && document.querySelector('#sheet .c')", timeout=20000)
                        page.evaluate("()=>document.fonts.ready")
                        page.evaluate(MATH_FIX)
                        page.evaluate(BUILD_PRINT, [760, RE_H - 2 * MARGIN, answers, True])
                        place(lid, '-reteach' + sa, data=page.pdf(prefer_css_page_size=True, print_background=True))
                        if answers: sfx = ['', '-answers', '-reteach', '-reteach-answers']
                        page.evaluate("()=>document.getElementById('reBtn').click()")
                    # A lesson with Questions cards also gets the A4 practice sheet (title, Fact atoms, questions)
                    if page.evaluate("()=>!document.getElementById('sheetBtn').hidden"):
                        page.evaluate("()=>document.getElementById('sheetBtn').click()")
                        page.wait_for_function("()=>document.querySelector('#sheet.a4s')", timeout=20000)
                        page.evaluate("()=>document.fonts.ready")
                        page.evaluate(MATH_FIX)
                        page.evaluate(BUILD_SHEET, answers)
                        data = page.pdf(prefer_css_page_size=True, print_background=True)
                        # A sheet that runs to two or more pages uses the whole of them: grow the type and the spacing
                        # (questions get room to breathe) as far as the page count allows
                        n = count_pages(data)
                        if n > 1:
                            lo, hi, best = 1.0, 1.6, data
                            for _ in range(7):
                                mid = (lo + hi) / 2
                                page.evaluate("m => { const w = document.getElementById('printwrap'); w.style.setProperty('--sc', 1 + (m - 1) * 0.45); w.style.setProperty('--sp', m * m) }", mid)
                                d = page.pdf(prefer_css_page_size=True, print_background=True)
                                if count_pages(d) == n: lo, best = mid, d
                                else: hi = mid
                            data = best
                        place(lid, '-sheet' + sa, data=data)
                        if answers:
                            sfx = sfx + ['-sheet', '-sheet-answers']
                            page.evaluate(BUILD_SOLS)
                            place(lid, '-sheet-solutions', data=page.pdf(prefer_css_page_size=True, print_background=True))
                            sfx = sfx + ['-sheet-solutions']
                        page.evaluate("()=>document.getElementById('sheetBtn').click()")
                    if answers:
                        index[lid] = k; index[lid + '#sfx'] = sfx
                except Exception as e:
                    failed.append(f'{lid} ({"answers" if answers else "lesson"}): {e}')
        browser.close()

# One browser per thread (each with its own Playwright), lessons dealt out in turn
if build:
    jobs = max(1, min(args.jobs, len(build)))
    with concurrent.futures.ThreadPoolExecutor(jobs) as pool:
        list(pool.map(render, [build[i::jobs] for i in range(jobs)]))
srv.shutdown()

if cache_dir:
    with open(os.path.join(cache_dir, 'index.json'), 'w') as fh:
        json.dump(index, fh)
if failed:
    print('Could not build:\n  ' + '\n  '.join(failed))
    sys.exit(1)
print(f'PDFs: all {len(todo)} lessons done ({len(todo) * 2} files) in {os.path.relpath(OUT, SITE)}/')
