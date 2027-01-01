// Dorey Desk
// Reads manifest.json (built from the lessons/ folder tree).
// Addresses:  #                      → start: Lessons or Generators
//             #generators            → list of generators (generators/generators.json)
//             #lessons               → choose a year
//             #year-12               → choose a course
//             #year-12/maths-advanced → choose a topic
//             #year-12/maths-advanced/01-differential-calculus → Lessons or DRB
//             #year-12/…/01-differential-calculus/lessons → last lesson used in that topic
//             #year-12/…/01-differential-calculus/drb     → the topic's DRB (PDF)
//             #year-12/…/03-applications-of-calculus/tools[/<tool id>] → the topic's interactive tools
//             #year-12/…/1.01-…      → that lesson
'use strict';
const $ = id => document.getElementById(id);
let M = null, LIST = [], BASE = {}, current = null, showSol = false, showRe = false, showSheet = false, toastT = null;
const cache = new Map();

// ---------- helpers ----------
function toast(msg){const t=$('toast');t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2200)}
function isRe(label){return /^re-teach/i.test(label)}
// Questions cards (label starts "Questions") are Present-only: one DRB tier each, shown by the Questions button on the We Do slides named in their `for:` comment
function isQ(label){return /^questions/i.test(label)}
function isHsc(label){return /^hsc\b/i.test(label)}
function isRight(label){return /\b(we do|your turn)\b/i.test(label)}
// TeX output (PDFs) stretches every \left( \right) to the tallest thing inside; keep that only for pairs that hold a fraction, as the MathML path does
function plainPairs(seg){
  const re = /\\(left|right)\s*([(\[|])?([)\]|])?/g, st = [], cut = [];
  let m;
  while ((m = re.exec(seg))){
    if (m[1] === 'left') st.push({a: m.index, b: m.index + m[0].length});
    else { const o = st.pop(); if (!o) continue;
      if (!/\\[dt]?frac/.test(seg.slice(o.b, m.index))) cut.push([o, {a: m.index, b: m.index + m[0].length}]); }
  }
  let out = seg;
  cut.flatMap(([o, c]) => [[o.a, o.b, '(' ], [c.a, c.b, ')']]).sort((x, y) => y[0] - x[0]).forEach(([a, b]) => { out = out.slice(0, a) + out.slice(a, b).replace(/\\(left|right)\s*/, '') + out.slice(b) });
  return out;
}
function plainBrackets(el){
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()){
    if (!n.data.includes('\\left')) continue;
    n.data = n.data.split('$').map((seg, i) => i % 2 ? plainPairs(seg) : seg).join('$');
  }
}
function math(el){
  if (typeof renderMathInElement !== 'function') return;
  if (window.MATH_OUT === 'html') plainBrackets(el);
  renderMathInElement(el,{delimiters:[{left:'$',right:'$',display:false}],output:window.MATH_OUT||'mathml',throwOnError:false});
  evenBrackets(el);
  thinSpaces(el);
  unclip(el);
}
// KaTeX writes \, (the thousands separator) as a bare space character, which MathML ignores.
const SPACES = {'\u200A':'.0556em', '\u2009':'.1667em', '\u205F':'.2222em', '\u2005':'.2778em'};
function thinSpaces(el){
  el.querySelectorAll('math mrow, math mstyle').forEach(row=>[...row.childNodes].forEach(n=>{
    if (n.nodeType !== 3 || !SPACES[n.data]) return;
    const sp = document.createElementNS('http://www.w3.org/1998/Math/MathML','mspace');
    sp.setAttribute('width', SPACES[n.data]); n.replaceWith(sp);
  }));
}
// Grow a diagram's viewBox to take in any label drawn past its edge. Transformed labels are left alone.
function unclip(el){
  el.querySelectorAll('.b svg[viewBox]').forEach(s=>{
    if (s.closest('.katex')) return;
    const [x,y,w,h] = s.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);
    let l=x, t=y, r=x+w, b=y+h;
    s.querySelectorAll('text').forEach(n=>{
      const box = !n.closest('[transform]') && n.getBBox();
      if (box && box.width){ l=Math.min(l,box.x); t=Math.min(t,box.y); r=Math.max(r,box.x+box.width); b=Math.max(b,box.y+box.height) }
    });
    if (l<x || t<y || r>x+w || b>y+h) s.setAttribute('viewBox', [l,t,r-l,b-t].join(' '));
  });
}
// \left( … \right) brackets stretch to the tallest thing inside, so a power inside makes
// them oversized and lopsided next to ordinary brackets. Only let them stretch when they
// hold something genuinely tall (a fraction or a matrix); otherwise draw them normal size.
function evenBrackets(el){
  el.querySelectorAll('mrow').forEach(row=>{
    const kids=[...row.children], first=kids[0], last=kids[kids.length-1];
    if (!first || first===last || first.tagName.toLowerCase()!=='mo' || last.tagName.toLowerCase()!=='mo') return;
    if (first.getAttribute('fence')!=='true' || last.getAttribute('fence')!=='true') return;
    if (row.querySelector('mfrac, mtable')) return;
    [first,last].forEach(mo=>{ mo.setAttribute('stretchy','false'); mo.setAttribute('lspace','0'); mo.setAttribute('rspace','0') });
  });
}
function store(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function recall(k){try{return localStorage.getItem(k)}catch(e){return null}}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
const plural = (n,w) => `${n} ${w}${n===1?'':'s'}`;

// ---------- colour ----------
function rgb(hex){const h=(hex||'').replace('#','');if(!/^[0-9a-f]{6}$/i.test(h))return null;return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
function inkFor(hex){const c=rgb(hex);if(!c)return '#FFFFFF';
  const L=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});
  return (.2126*L[0]+.7152*L[1]+.0722*L[2]) > .36 ? '#13202B' : '#FFFFFF'}
function tint(hex,amt){const c=rgb(hex);if(!c)return '';
  const dark=document.documentElement.dataset.theme!=='light' && matchMedia('(prefers-color-scheme: dark)').matches, base=dark?[32,36,43]:[255,255,255];
  return '#'+c.map((v,i)=>Math.round(base[i]+(v-base[i])*amt).toString(16).padStart(2,'0')).join('')}
function lum(c){const L=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*L[0]+.7152*L[1]+.0722*L[2]}
// the course colour, darkened just enough to read as text on a white card
function deep(hex){let c=rgb(hex);if(!c)return '#8B1A1A';
  for(let i=0;i<20 && 1.05/(lum(c)+.05)<4.5;i++) c=c.map(v=>Math.round(v*.9));
  return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')}
function paint(el, course){
  const col = course && course.colour || '#5E6672';
  el.style.setProperty('--course', col);
  el.style.setProperty('--course-ink', inkFor(col));
  el.style.setProperty('--course-tint', tint(col,.12));
  // lesson cards take the course colour (they stay white, for OneNote)
  const ink = inkFor(col);
  el.style.setProperty('--card-head', col);
  el.style.setProperty('--card-ink', ink);
  el.style.setProperty('--card-sub', ink==='#FFFFFF' ? 'rgba(255,255,255,.78)' : 'rgba(19,32,43,.72)');
  el.style.setProperty('--card-title', deep(col));
}

// ---------- manifest ----------
async function loadManifest(){
  const r = await fetch('manifest.json',{cache:'no-store'});
  if (!r.ok) throw new Error('manifest');
  M = await r.json(); LIST = []; BASE = {};
  if (M.site){   // cover / student copy: a badge beside the name, an accent colour and a stripe, so it is never mistaken for the teacher's site
    const root = document.documentElement, label = M.site.label || M.site.name;
    root.dataset.site = M.site.name; if (M.site.theme === 'light') root.dataset.theme = 'light'; root.style.setProperty('--site-label', JSON.stringify(label));
    if (M.site.colour){ root.style.setProperty('--brand', M.site.colour); root.style.setProperty('--brand-ink', inkFor(M.site.colour)) }
    const t = document.querySelector('title');
    new MutationObserver(()=>{ if (!document.title.endsWith(' · ' + label)) document.title += ' · ' + label }).observe(t, {childList:true});
    document.title += ' · ' + label;
  }
  M.years.forEach(y=>y.courses.forEach(c=>c.topics.forEach(t=>{
    t.key = `${y.id}/${c.id}/${t.id}`;
    t.lessons.forEach(l=>{
      if (!l.versions) return LIST.push(Object.assign({}, l, {y, c, t}));
      // A lesson with versions (e.g. A, B, C): one entry per version, plus its base id
      BASE[l.id] = Object.assign({}, l, {y, c, t});
      l.versions.forEach(v=>LIST.push(Object.assign({}, l, {id:v.id, path:v.path, cards:v.cards,
        version:v.v, baseId:l.id, y, c, t})));
    });
  })));
}
// Which version (A/B/C) this course last used; the first version if none yet
const verKey = c => 'lc-version-' + c.id;
// A course can name its versions in _meta.json, e.g. {"versions": {"B": "ATAR", "C": "HSC"}}
const verLabel = (c, v) => (c.versions && c.versions[v]) || v;
function pickVersion(l, c){
  const want = recall(verKey(c));
  return (l.versions.find(v=>v.v===want) || l.versions[0]);
}
const byId = id => LIST.find(l=>l.id===id) || (BASE[id] && LIST.find(l=>l.id===pickVersion(BASE[id], BASE[id].c).id));
const lessonCount = c => c.topics.reduce((n,t)=>n+t.lessons.length,0);
function lastIn(topic){
  let m={}; try{m=JSON.parse(recall('lc-topic-last')||'{}')}catch(e){}
  const last = m[topic.key];
  return topic.lessons.find(l=>l.id===last || (l.versions && l.versions.some(v=>v.id===last))) || topic.lessons[0];
}
function remember(L){
  let m={}; try{m=JSON.parse(recall('lc-topic-last')||'{}')}catch(e){}
  m[L.t.key]=L.id; store('lc-topic-last',JSON.stringify(m)); store('lc-lesson',L.id);
  if (L.version) store(verKey(L.c), L.version);
}

// ---------- router ----------
function route(){
  const parts = decodeURIComponent(location.hash.slice(1)).split('/').filter(Boolean);
  const y = parts[0] && M.years.find(x=>x.id===parts[0]);
  const c = y && parts[1] && y.courses.find(x=>x.id===parts[1]);
  const t = c && parts[2] && c.topics.find(x=>x.id===parts[2]);
  if (parts.length >= 4 && byId(parts.join('/'))){
    const L = byId(parts.join('/'));
    if (L.id !== parts.join('/')) return location.replace('#' + L.id);   // a base id goes to a version
    return openLesson(L);
  }
  if (t && parts[3]==='lessons' && t.lessons.length) return location.replace('#' + lastIn(t).id);
  if (t && parts[3]==='drb' && t.drb) return showDrb(y, c, t);
  if (t && parts[3]==='tools' && t.tools && t.tools.length) return showTools(y, c, t, parts[4]);
  if (t) return showTopicChoice(y, c, t);
  if (c) return showTopics(y, c);
  if (y) return showCourses(y);
  if (parts[0]==='lessons') return showYears();
  if (M.site && M.site.days && parts[0]==='day') return showDay(parts[1]);
  if (!M.site && parts[0]==='generators') return showGenerators();
  if (!M.site && parts[0]==='classroom') return showClassroom();
  if (!M.site && parts[0]==='admin') return showAdmin();
  showStart();
}
function showHome(){ const dd = $('dash'); if (dd) dd.remove(); $('home').classList.remove('dashmode'); $('tiles').hidden = false; $('lesson').hidden = true; $('drb').hidden = true; $('tools').hidden = true; $('home').hidden = false; $('status').hidden = true; window.scrollTo(0,0) }
function crumbs(items, el){
  $(el||'homeCrumbs').innerHTML = items.map(i => i.href ? `<a href="${i.href}">${esc(i.label)}</a>` : `<span>${esc(i.label)}</span>`).join('');
}
const topicLabel = t => (t.num ? t.num + ' · ' : '') + t.name;
function fileSize(b){ return b >= 1048576 ? (b/1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b/1024)) + ' KB' }
const drbUrl = d => d.path + '?v=' + d.v;
const drbFileName = (c, t, d) => `DRB ${c.short||c.name} ${topicLabel(t).replace(' · ',' ')}${d.label ? ' (' + d.label + ')' : ''}.pdf`.replace(/[\\/:*?"<>|]/g,'');

// ---------- home: start ----------
let GENS = null;
async function loadGenerators(){
  if (GENS) return GENS;
  try { const r = await fetch('generators/generators.json',{cache:'no-store'}); GENS = r.ok ? await r.json() : [] }
  catch(e){ GENS = [] }
  return GENS;
}
async function showStart(){
  if (M.site) return M.site.days && M.site.days.length ? showDays() : showYears();   // cover / student sites have lessons only
  showHome(); crumbs([]); paint($('home'), null);
  $('prompt').textContent = '';
  $('promptSub').textContent = '';
  const tiles = $('tiles'); tiles.className = 'tiles start';
  const courses = M.years.flatMap(y=>y.courses), n = LIST.length;
  const lessons = document.createElement('a'); lessons.className = 'choice has-spines'; lessons.href = '#lessons';
  lessons.style.setProperty('--n', courses.length);
  lessons.innerHTML = `<span class="spines">${courses.map(c=>`<i style="--c:${esc(c.colour||'#9AA1AB')}" title="${esc(c.short||c.name)}"></i>`).join('')}</span>
    <span class="big">Lessons</span><span class="small">Teaching cards for OneNote · ${plural(n,'lesson')}</span>`;
  const gens = document.createElement('a'); gens.className = 'choice gen'; gens.href = '#generators';
  gens.innerHTML = `<span class="dice" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    <span class="big">Generators</span><span class="small" id="genCount">Random questions with worked solutions</span>`;
  const room = document.createElement('a'); room.className = 'choice room'; room.href = '#classroom';
  room.innerHTML = `<span class="desk-icon" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
    <span class="big">Classroom</span><span class="small" id="roomCount">The classroom plan and seating chart</span>`;
  const adm = document.createElement('a'); adm.className = 'choice admin'; adm.href = '#admin';
  adm.innerHTML = `<span class="admin-icon" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="big">Admin</span><span class="small" id="adminCount">Whole-school tools</span>`;
  const day = document.createElement('a'); day.className = 'choice day'; day.href = 'classroom/daybook.html';
  day.innerHTML = `<span class="cal-icon" aria-hidden="true"><i></i></span>
    <span class="big">Day book</span><span class="small">Weekly planner: class, lesson and notes for each period</span>`;
  tiles.replaceChildren(lessons, day, gens, room, adm);
  document.title = 'Dorey Desk';
  $('home').classList.add('dashmode'); tiles.hidden = true;   // the dashboard layout from the first frame, so the old tile page never flashes
  buildDash(tiles, courses);
  const g = await loadGenerators();
  const c = $('genCount'); if (c && g.length) c.textContent = `Random questions with worked solutions · ${plural(g.length,'generator')}`;
  const k = await loadClassroom();
  const r = $('roomCount'); if (r && k.length) r.textContent = `The classroom plan and seating chart · ${plural(k.length,'tool')}`;
  const ad = await loadAdmin();
  const q = $('adminCount'); if (q && ad.length) q.textContent = `Whole-school tools · ${plural(ad.length,'tool')}`;
}

// ---------- home: dashboard (greeting, continue, counts, course shortcuts) ----------
let TERMS = null;
async function termLine(){
  const d = new Date(), iso = d.toISOString().slice(0,10), day = d.toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'});
  try {
    if (!TERMS){ const r = await fetch('classroom/nsw-terms.json',{cache:'no-store'}); TERMS = r.ok ? await r.json() : {} }
    const y = (TERMS.years||{})[String(d.getFullYear())];
    if (y){
      const ix = y.terms.findIndex(t => iso >= t[0] && iso <= t[1]);
      if (ix > -1){
        const st = new Date(y.terms[ix][0] + 'T00:00:00'); st.setDate(st.getDate() - ((st.getDay() + 6) % 7));
        return `${day} · Term ${ix+1}, Week ${Math.floor((new Date(iso + 'T00:00:00') - st) / 6048e5) + 1}`;
      }
      return day + ' · Holidays';
    }
  } catch(e){}
  return day;
}
const courseColour = short => { for (const y of M.years) for (const c of y.courses) if ((c.short||c.name)===short) return c.colour || '#9AA1AB'; return '#9AA1AB' };
const lessonFor = (short, code) => code ? LIST.find(l => (l.c.short||l.c.name)===short && l.code===code) : null;
const plainT = t => String(t||'').replace(/\$/g,'');
const DASH = { hd: null, date: null };
const isoOf = d => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
/* step the Today and Tasks cards to another school day (weekends are skipped) */
async function dashGo(step, toToday){
  if (!DASH.hd) return;
  const cur = new Date((DASH.date || isoOf(new Date())) + 'T00:00:00');
  if (toToday) { DASH.date = null }
  else { do { cur.setDate(cur.getDate() + step) } while (cur.getDay() === 0 || cur.getDay() === 6); DASH.date = isoOf(cur) }
  try { fillDash(await window.DDToday.load(DASH.hd, DASH.date)) } catch(e){}
}
async function dashDate(iso){
  if (!DASH.hd) return;
  DASH.date = iso === isoOf(new Date()) ? null : iso;
  try { fillDash(await window.DDToday.load(DASH.hd, DASH.date)) } catch(e){}
}
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-present]'); if (a) try { sessionStorage.setItem('dd-present', a.dataset.present) } catch(_){} }, true);
async function buildDash(tiles, courses){
  const h = new Date().getHours();
  $('prompt').textContent = h < 12 ? 'Good morning.' : h < 17 ? 'Good afternoon.' : 'Good evening.';
  $('promptSub').textContent = await termLine();
  const home = $('home'); if (home.hidden || !$('prompt').textContent) return;
  home.classList.add('dashmode'); tiles.hidden = true;
  const g = await loadGenerators(), nDrb = M.years.reduce((n,y)=>n+y.courses.reduce((m,c)=>m+c.topics.filter(t=>t.drb).length,0),0);
  const stat = (n,l) => `<div class="dstat"><b>${n}</b><span>${l}</span></div>`;
  const chips = M.years.flatMap(y => y.courses.map(c => ({y, c}))).map(({y, c}) => `<a class="dchip" href="#${esc(y.id)}/${esc(c.id)}"><i style="background:${esc(c.colour||'#9AA1AB')}"></i>${esc(c.short||c.name)}</a>`).join('');
  const last = byId(recall('lc-lesson') || '');
  const el = document.createElement('section'); el.id = 'dash'; el.className = 'dash'; el.setAttribute('aria-label','Dashboard');
  el.innerHTML = `<div class="dnav" id="dNav" hidden></div>
    <div class="dcols">
      <div class="dstack"><div class="dcard" id="dUp"></div><div class="dcard" id="dToday"></div></div>
      <div class="dstack"><div class="dcard" id="dAttn" hidden></div><div class="dcard" id="dWeek" hidden></div><div class="dcard" id="dTasks"></div>
      ${last ? `<a class="dcont" href="#${esc(last.id)}"><span>Continue where you left off</span><b>${esc(last.code)} · ${esc(plainT(last.title))}</b><i>${esc(last.c.short||last.c.name)}</i></a>` : ''}</div>
    </div>
    <div class="dstats">${stat(LIST.length,'lessons')}${stat(courses.length,'courses')}${stat(g.length||'–','generators')}${stat(nDrb,'resource books')}</div>
    <div class="dchips"><span>Courses</span>${chips}</div>`;
  const old = $('dash'); if (old) old.remove();
  tiles.before(el);
  const T = window.DDToday;
  const connectCards = (msg) => {
    const btn = T && T.supported ? `<button class="dgo" id="dConn" type="button">${msg||'Show today'}</button>` : `<span class="ds">This browser can’t open folders. Use Chrome or Edge.</span>`;
    $('dUp').innerHTML = `<span class="dk">Up next</span><span class="dt">Connect your Day book folder</span><span class="ds">Dorey Desk reads only the Day book files (lessons and tasks). Nothing is uploaded or stored.</span>${btn}`;
    $('dToday').innerHTML = `<span class="dk">Today</span><span class="ds">Your periods appear here.</span>`;
    $('dTasks').innerHTML = `<span class="dk">Tasks</span><span class="ds">Today’s and overdue tasks appear here.</span>`;
    ['dAttn','dWeek'].forEach(id => $(id).hidden = true);
    const b = $('dConn'); if (b) b.onclick = async () => {
      try { let hd = await T.getH(); if (!hd || !(await T.perm(hd, true))) hd = await T.connect(); run(hd) }
      catch(e){ if (!e || e.name !== 'AbortError') $('dUp').querySelector('.ds').textContent = 'Couldn’t open that folder. ' + (e && e.message || '') }
    };
  };
  const run = async hd => {
    const f = $('dFolder');
    if (f){ f.innerHTML = `<span>School folder</span><b>${esc(hd.name)}</b><button type="button" id="dChange">Change folder</button>`;
      $('dChange').onclick = async () => { try { run(await T.connect(true)) } catch(e){} } }
    DASH.hd = hd; DASH.date = null;
    try { fillDash(await T.load(hd)) }
    catch(e){ connectCards('Try again') }
  };
  connectCards();
  if (T && T.supported){ const hd = await T.getH(); if (hd){ if (await T.perm(hd, false)) run(hd); else connectCards('Reconnect your folder') } }
}
function fillDash(D){
  const nv = $('dNav'); nv.hidden = false;
  const long = new Date(D.date + 'T00:00:00').toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'});
  nv.innerHTML = `<button type="button" class="dnb" id="dPrev" aria-label="Previous school day">\u2039</button><span class="dnd">${esc(long)}</span><button type="button" class="dnb" id="dNext" aria-label="Next school day">\u203A</button>${D.isToday ? '' : '<button type="button" class="dnt" id="dToday2">Back to today</button>'}`;
  $('dPrev').onclick = () => dashGo(-1); $('dNext').onclick = () => dashGo(1);
  const bt = $('dToday2'); if (bt) bt.onclick = () => dashGo(0, true);
  const st = t => (t||'').slice(0,5), dn = D.isToday ? 'Today' : new Date(D.date + 'T00:00:00').toLocaleDateString('en-AU',{weekday:'long'});
  const act = D.periods.filter(p => p.course && !p.skip);
  const now = new Date(), hhmm = now.getHours()*100 + now.getMinutes();
  const num = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t||''); return m ? +m[1]*100 + +m[2] : null };
  const next = act.find(p => !D.isToday || p.end === '' || num(p.end) === null || num(p.end) >= hhmm) || null;
  const rowTxt = p => p.lessons.length ? p.lessons.map(l => (l.code ? l.code + ' ' : '') + plainT(l.title)).join(' + ') : (p.course === 'Extra' ? (p.notes||'Extra') : 'Choose a lesson');
  let upL = null;
  if (next){
    const L = next.lessons.length ? lessonFor(next.course, next.lessons[0].code) : null; upL = L;
    const sheetOk = L && (L.sheet || (L.versions && L.versions.some(v => v.sheet)));
    const base = L && (L.baseId ? BASE[L.baseId] : L), sv = base && base.versions ? (base.versions.find(v => v.v === L.version) || {}) : base;
    $('dUp').innerHTML = `<div class="dupl"><div><span class="dk">${D.isToday ? 'Up next' : dn} · Period ${next.i}${next.start ? ' · ' + esc(st(next.start)) : ''}</span>
      <span class="dt">${esc(rowTxt(next))}</span>
      <span class="ds"><span class="dcc" style="background:${esc(courseColour(next.course))}">${esc(next.course)}${next.label ? ' ' + esc(next.label) : ''}</span>${L ? plural(L.cards,'card') : (next.lessons.length ? 'Not on the site yet' : 'Pick the lesson in the Day book')}</span></div>
      <div class="dbtns">${L ? `<a class="dgo" href="#${esc(L.id)}" data-present="${esc(L.id)}">Present</a><a class="dgo q" href="#${esc(L.id)}">Open cards</a>${sheetOk ? `<a class="dgo q" href="pdf/${esc(L.id)}-sheet.pdf" target="_blank" rel="noopener">Sheet PDF</a>` : ''}` : `<a class="dgo" href="classroom/daybook.html">Open Day book</a>`}</div></div>`;
  } else if (D.school) $('dUp').innerHTML = `<span class="dk">${esc(dn)}</span><span class="dt">No more classes today</span><span class="ds">Enjoy the afternoon.</span>`;
  else $('dUp').innerHTML = `<span class="dk">${esc(dn)}</span><span class="dt">No school</span><span class="ds">A day off or the holidays.</span>`;
  const pl = D.planned || {};
  const chips = k => (pl[k]||[]).map(t => `<span class="dplan${t.done ? ' done' : ''}" title="Task planned for this slot">${t.done ? '\u2713' : '\u25A1'} ${esc(t.title)}</span>`).join('');
  const brk = (k, name) => (pl[k]||[]).length ? `<div class="dprow dbrk"><span class="dpn"></span><i style="background:var(--line)"></i><span class="dpm">${name}</span></div><div class="dplans">${chips(k)}</div>` : '';
  const perRow = p => {
    const c = p.skip ? '' : p.course, L = c && p.lessons.length ? lessonFor(c, p.lessons[0].code) : null;
    const body = p.skip ? '<span class="dpm">No class</span>' : c ? `<span class="dpt">${esc(c)}${p.label ? ' ' + esc(p.label) : ''} · ${esc(rowTxt(p))}</span>` : '<span class="dpm">Free</span>';
    const inner = `<span class="dpn">P${p.i}</span><i style="background:${c ? esc(courseColour(c)) : 'var(--line)'}"></i>${body}<span class="dtm">${esc(st(p.start))}</span>`;
    const ch = chips('p' + p.i);
    const nowc = next && next.i === p.i ? ' now' : '';
    return (L ? `<a class="dprow${nowc}" href="#${esc(L.id)}">${inner}</a>` : `<div class="dprow${nowc}">${inner}</div>`) + (ch ? `<div class="dplans">${ch}</div>` : '');
  };
  const P = D.periods, seq = [brk('bs','Before school'), perRow(P[0]), perRow(P[1]), brk('re','Recess'), perRow(P[2]), perRow(P[3]), brk('lu','Lunch'), perRow(P[4])];
  $('dToday').innerHTML = `<span class="dk">${esc(dn)}</span>` + (D.school || Object.keys(pl).length ? seq.join('') : '<span class="ds">No periods to show.</span>') + '<a class="dmore" href="classroom/daybook.html">Open Day book</a>';
  $('dTasks').innerHTML = `<span class="dk">Tasks</span>` + (D.tasks.length ? D.tasks.slice(0,8).map(t => `<div class="dtask${t.over ? ' over' : ''}">${t.pri === 'high' ? '<b title="High priority">!</b>' : '<i></i>'}<span>${esc(t.title)}</span><em>${t.over ? 'Overdue' : t.due === D.date ? (D.isToday ? 'Today' : 'Due') : ''}</em></div>`).join('') + (D.tasks.length > 8 ? `<span class="ds">+ ${D.tasks.length - 8} more</span>` : '') : '<span class="ds">Nothing starts or is due today.</span>') + '<a class="dmore" href="classroom/daybook.html">Open tasks</a>';
  // Needs attention
  const at = $('dAttn'), rowsA = [], pill = (n, c) => `<span class="dpill ${c}">${n}</span>`;
  if (D.overdue) rowsA.push(`<div class="dalert"><span>Overdue tasks</span>${pill(D.overdue,'red')}</div>`);
  if (D.dueToday) rowsA.push(`<div class="dalert"><span>Tasks due today</span>${pill(D.dueToday,'amb')}</div>`);
  if (D.dueTomorrow) rowsA.push(`<div class="dalert"><span>Tasks due tomorrow</span>${pill(D.dueTomorrow,'amb')}</div>`);
  if (D.reminders) rowsA.push(`<div class="dalert"><span>Reminders waiting</span>${pill(D.reminders,'amb')}</div>`);
  const noLesson = D.periods.filter(p => p.course && !p.skip && p.course !== 'Extra' && !p.lessons.length).length;
  if (D.school && noLesson) rowsA.push(`<a class="dalert" href="classroom/daybook.html"><span>${noLesson === 1 ? 'A class has' : noLesson + ' classes have'} no lesson chosen ${D.isToday ? 'today' : 'that day'}</span>${pill(noLesson,'amb')}</a>`);
  (D.events || []).filter(e => e.date <= isoOf(new Date(Date.now() + 7*864e5))).slice(0,4).forEach(e => rowsA.push(`<div class="dalert"><span>${e.cat ? `<i class="dcat" style="background:${esc(courseColour(e.cat))}">${esc(e.cat)}</i> ` : ''}${esc(e.title)}</span><span class="dpill amb">${e.date === D.today ? 'Today' : esc(new Date(e.date + 'T00:00:00').toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'}))}</span></div>`));
  at.hidden = false; at.innerHTML = `<span class="dk">Needs attention</span>` + (rowsA.length ? rowsA.join('') : '<span class="ds">Nothing needs attention.</span>');
  // This week
  const wk = $('dWeek');
  wk.hidden = false;
  wk.innerHTML = `<span class="dk">This week</span><div class="dweek">${D.week.map(d => {
    const dd = new Date(d.date + 'T00:00:00'), bars = d.school ? d.periods.map(p => `<i style="background:${p.course ? esc(courseColour(p.course)) : 'var(--line)'};opacity:${p.course ? 1 : .55}" title="${esc(p.course || (p.skip ? 'No class' : 'Free'))}"></i>`).join('') : '<em>Off</em>';
    return `<button type="button" class="dday${d.date === D.date ? ' t' : ''}" data-d="${d.date}"><b>${dd.toLocaleDateString('en-AU',{weekday:'short'})} ${dd.getDate()}</b>${bars}</button>`;
  }).join('')}</div>`;
  wk.querySelectorAll('.dday').forEach(b => b.onclick = () => dashDate(b.dataset.d));
}


// ---------- home: admin ----------
let ADMIN = null;
async function loadAdmin(){
  if (ADMIN) return ADMIN;
  try { const r = await fetch('admin/admin.json',{cache:'no-store'}); ADMIN = r.ok ? await r.json() : [] }
  catch(e){ ADMIN = [] }
  return ADMIN;
}
async function showAdmin(){
  showHome(); crumbs([{label:'Home',href:'#'},{label:'Admin'}]); paint($('home'), null);
  $('prompt').textContent = 'Choose an admin tool';
  $('promptSub').textContent = 'Each opens in its own page.';
  const tiles = $('tiles'); tiles.className = 'tiles gens'; tiles.replaceChildren();
  document.title = 'Admin – Dorey Desk';
  const k = await loadAdmin();
  if (!k.length){ tiles.innerHTML = '<p class="empty-note">No admin tools yet.</p>'; return }
  tiles.replaceChildren(...k.map(x=>{
    const a = document.createElement('a'); a.className = 'generator'; a.href = 'admin/' + encodeURI(x.file);
    a.innerHTML = `<span class="t">${esc(x.name)}</span><span class="d">${esc(x.desc||'')}</span>`;
    return a;
  }));
}

// ---------- home: classroom ----------
let ROOM = null;
async function loadClassroom(){
  if (ROOM) return ROOM;
  try { const r = await fetch('classroom/classroom.json',{cache:'no-store'}); ROOM = r.ok ? await r.json() : [] }
  catch(e){ ROOM = [] }
  return ROOM;
}
async function showClassroom(){
  showHome(); crumbs([{label:'Home',href:'#'},{label:'Classroom'}]); paint($('home'), null);
  $('prompt').textContent = 'Choose a classroom tool';
  $('promptSub').textContent = 'Each opens in its own page.';
  const tiles = $('tiles'); tiles.className = 'tiles gens'; tiles.replaceChildren();
  document.title = 'Classroom – Dorey Desk';
  const k = await loadClassroom();
  if (!k.length){ tiles.innerHTML = '<p class="empty-note">No classroom tools yet.</p>'; return }
  tiles.replaceChildren(...k.map(x=>{
    const a = document.createElement('a'); a.className = 'generator'; a.href = 'classroom/' + encodeURI(x.file);
    a.innerHTML = `<span class="t">${esc(x.name)}</span><span class="d">${esc(x.desc||'')}</span>`;
    return a;
  }));
}

// ---------- home: generators ----------
async function showGenerators(){
  showHome(); crumbs([{label:'Home',href:'#'},{label:'Generators'}]); paint($('home'), null);
  $('prompt').textContent = 'Choose a generator';
  $('promptSub').textContent = 'Each opens in its own page. Questions come with worked solutions.';
  const tiles = $('tiles'); tiles.className = 'tiles gens'; tiles.replaceChildren();
  document.title = 'Generators – Dorey Desk';
  const g = await loadGenerators();
  if (!g.length){ tiles.innerHTML = '<p class="empty-note">No generators yet.</p>'; return }
  const colourOf = s => { for (const y of M.years) for (const c of y.courses) if (c.short===s) return c.colour; return '' };
  const tile = x=>{
    const a = document.createElement('a'); a.className = 'generator'; a.href = 'generators/' + encodeURI(x.file);
    a.innerHTML = `<span class="t">${esc(x.name)}</span><span class="d">${esc(x.desc||'')}</span>
      <span class="chips">${(x.courses||[]).map(s=>{const col=colourOf(s)||'#5E6672';return `<span class="course-chip" style="--course:${esc(col)};--course-ink:${inkFor(col)}">${esc(s)}</span>`}).join('')}</span>`;
    return a;
  };
  // a grid: one column per generator type (first-seen order in generators.json), one row per course family, hardest first;
  // a generator sits in the row of the hardest course it lists. Type is `type` if set, else the name less " generator (…)".
  const typeOf = x=>x.type || x.name.replace(/\s*\(.*\)\s*$/,'').replace(/\s+generator$/i,'');
  const types = [...new Set(g.map(typeOf))];
  const rank = x=>Math.min(...(x.courses||[]).map(genFamily), GEN_FAMILIES.length-1);
  const rows = GEN_FAMILIES.map((f,i)=>({f, i, items:g.filter(x=>rank(x)===i)})).filter(r=>r.items.length);
  tiles.style.setProperty('--cols', types.length);
  const out = types.map(t=>{const h=document.createElement('h2');h.className='gen-colhead';h.textContent=t;return h});
  rows.forEach(r=>{
    const shade = r.items.flatMap(x=>x.courses||[]).filter(s=>genFamily(s)===r.i).map(colourOf).find(Boolean)||'#5E6672';
    const h = document.createElement('h3'); h.className = 'gen-rowhead'; h.textContent = r.f; h.style.setProperty('--course', shade);
    out.push(h);
    types.forEach(t=>{const cell=document.createElement('div');cell.className='gen-cell';
      const its=r.items.filter(x=>typeOf(x)===t);if(!its.length)cell.classList.add('empty');
      cell.append(...its.map(tile));out.push(cell)});
  });
  tiles.replaceChildren(...out);
}
const GEN_FAMILIES = ['Extension 2','Extension 1','Advanced','Standard 2','Standard','Standard 1','Other'];
function genFamily(short){const s=String(short).toUpperCase().replace(/\s+/g,' ');
  if (/EXT(ENSION)? ?2|X2/.test(s)) return 0;
  if (/EXT|X1/.test(s)) return 1;
  if (/ADV/.test(s)) return 2;
  if (/STD ?2|STANDARD ?2/.test(s)) return 3;
  if (/STD ?1|STANDARD ?1/.test(s)) return 5;
  if (/STD|STANDARD/.test(s)) return 4;
  return 6}

// ---------- home: days away (cover site) ----------
const dayDate = d => new Date(d + 'T12:00:00');
const dayWord = d => dayDate(d).toLocaleDateString('en-AU',{weekday:'long'});
const dayLong = d => dayDate(d).toLocaleDateString('en-AU',{day:'numeric',month:'long'});
function upcomingDays(){
  const n = new Date(), today = `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;
  return M.site.days.filter(d => d.date >= today);
}
function showDays(){
  showHome(); crumbs([{label:'Home'}]); paint($('home'), null);
  $('prompt').textContent = 'Which day?';
  $('promptSub').textContent = '';
  const tiles = $('tiles'); tiles.className = 'tiles';
  const items = upcomingDays().map(d=>{
    const a = document.createElement('a'); a.className = 'year day'; a.href = '#day/' + d.date;
    const n = d.periods.filter(Boolean).length;
    a.innerHTML = `<span class="word">${esc(dayWord(d.date))}</span><span class="big">${esc(dayLong(d.date))}</span>
      <span class="small">${plural(n,'lesson')}</span>`;
    return a;
  });
  const all = document.createElement('a'); all.className = 'year day alt'; all.href = '#lessons';
  all.innerHTML = `<span class="word">Or browse</span><span class="big">All lessons</span><span class="small">Every lesson on this site</span>`;
  tiles.replaceChildren(...items, all);
  document.title = 'Dorey Desk';
}
function showDay(date){
  const d = M.site.days.find(x=>x.date===date);
  if (!d) return showDays();
  store('lc-day', date);
  showHome(); crumbs([{label:'Home',href:'#'},{label:dayWord(date) + ' ' + dayLong(date)}]); paint($('home'), null);
  $('prompt').textContent = dayWord(date);
  $('promptSub').textContent = dayLong(date);
  const tiles = $('tiles'); tiles.className = 'periods';
  tiles.replaceChildren(...d.periods.map((id,i)=>{
    const L = id && byId(id);
    const a = document.createElement(L ? 'a' : 'div'); a.className = 'period' + (L ? '' : ' empty');
    if (L){ a.href = '#' + id; paint(a, L.c) } else a.setAttribute('aria-disabled','true');
    a.innerHTML = `<b>${i+1}</b>` + (L
      ? `<span class="pc">${esc(L.c.short||L.c.name)}</span><span class="pt"><i>${esc(L.code)}</i> <span class="pm"></span></span><span class="pn">${esc(L.t.name)}</span>`
      : `<span class="pe">No lesson</span>`);
    if (L){ a.querySelector('.pm').textContent = L.title; math(a) }
    return a;
  }));
  document.title = `${dayWord(date)} ${dayLong(date)} – Dorey Desk`;
}

// ---------- home: year ----------
function showYears(){
  showHome(); crumbs([{label:'Home',href:'#'},{label:'Lessons'}]); paint($('home'), null);
  $('prompt').textContent = 'Which year?';
  $('promptSub').textContent = '';
  const tiles = $('tiles'); tiles.className = 'tiles';
  const num = y => +(y.id.match(/\d+/)||[0])[0], senior = y => num(y) >= 11;   // Years 11 and 12 on a row of their own, each as wide as two junior tiles
  tiles.className = 'tiles years';
  tiles.replaceChildren(...[...M.years.filter(senior).sort((a,b)=>num(a)-num(b)), ...M.years.filter(y=>!senior(y)).sort((a,b)=>num(a)-num(b))].map(y=>{
    const a = document.createElement('a'); a.className='year has-spines' + (senior(y) ? ' wide' : ''); a.href = '#'+y.id;
    a.style.setProperty('--n', y.courses.length);
    const n = y.courses.reduce((s,c)=>s+lessonCount(c),0);
    a.innerHTML = `<span class="spines">${y.courses.map(c=>`<i style="--c:${esc(c.colour||'#9AA1AB')}" title="${esc(c.short||c.name)}"></i>`).join('')}</span>
      <span class="word">Year</span><span class="big">${esc(y.name.replace(/^Year\s*/,''))}</span>
      <span class="small">${plural(y.courses.length,'course')}, ${plural(n,'lesson')}</span>`;
    return a;
  }));
  document.title = 'Lessons – Dorey Desk';
}

// ---------- home: course ----------
function showCourses(y){
  showHome(); crumbs([{label:'Home',href:'#'},{label:'Lessons',href:'#lessons'},{label:y.name}]); paint($('home'), null);
  $('prompt').textContent = 'Choose a course';
  $('promptSub').textContent = y.name;
  const tiles = $('tiles'); tiles.className = 'tiles';
  tiles.replaceChildren(...y.courses.map(c=>{
    const n = lessonCount(c), empty = n===0;
    const a = document.createElement(empty?'div':'a'); a.className = 'course' + (empty?' empty':'');
    if (!empty) a.href = `#${y.id}/${c.id}`; else a.setAttribute('aria-disabled','true');
    paint(a, c);
    a.innerHTML = `<span class="short">${esc(c.short||c.name)}</span><span class="name">${esc(c.name)}</span>
      <span class="count">${empty ? 'Coming soon' : plural(c.topics.filter(t=>!t.soon).length,'topic') + ', ' + plural(n,'lesson')}</span>`;
    return a;
  }));
  document.title = `${y.name} – Dorey Desk`;
}

// ---------- home: topic ----------
function showTopics(y, c){
  showHome(); crumbs([{label:'Home',href:'#'},{label:'Lessons',href:'#lessons'},{label:y.name,href:'#'+y.id},{label:c.short||c.name}]); paint($('home'), c);
  $('prompt').textContent = 'Choose a topic';
  $('promptSub').textContent = `${y.name} ${c.name}`;
  const tiles = $('tiles'); tiles.className = 'tiles topics';
  if (!c.topics.length){ tiles.innerHTML = '<p class="empty-note">No lessons in this course yet.</p>'; return }
  tiles.replaceChildren(...c.topics.map(t=>{
    const a = document.createElement(t.soon ? 'div' : 'a'); a.className = 'topic' + (t.soon ? ' empty' : '');
    if (t.soon) a.setAttribute('aria-disabled','true'); else a.href = `#${y.id}/${c.id}/${t.id}`;
    const parts = t.soon ? ['Coming soon'] : []; if (t.lessons.length) parts.push(plural(t.lessons.length,'lesson')); if (t.drb) parts.push('DRB'); if (t.tools && t.tools.length) parts.push(plural(t.tools.length,'tool'));
    a.innerHTML = `<span class="num">${esc(t.num||'')}</span><span class="t">${esc(t.name)}<span class="count">${esc(parts.join(' · '))}</span></span>`;
    return a;
  }));
  document.title = `${c.short||c.name} – Dorey Desk`;
}

// ---------- home: Lessons or DRB, once a topic is chosen ----------
function showTopicChoice(y, c, t){
  showHome(); paint($('home'), c);
  crumbs([{label:'Home',href:'#'},{label:'Lessons',href:'#lessons'},{label:y.name,href:'#'+y.id},
          {label:c.short||c.name,href:`#${y.id}/${c.id}`},{label:topicLabel(t)}]);
  $('prompt').textContent = t.name;
  $('promptSub').textContent = `${c.short||c.name} · Topic ${t.num||''}`.replace(/ Topic $/,'');
  const tiles = $('tiles'); tiles.className = 'tiles start';
  const base = `#${y.id}/${c.id}/${t.id}`;
  const tile = (on, href, cls, icon, big, small) => {
    const a = document.createElement(on ? 'a' : 'div');
    a.className = 'pick ' + cls + (on ? '' : ' empty');
    if (on) a.href = href; else a.setAttribute('aria-disabled','true');
    a.innerHTML = `<span class="pick-icon" aria-hidden="true">${icon}</span><span class="big">${big}</span><span class="small">${esc(small)}</span>`;
    return a;
  };
  const n = t.lessons.length, d = t.drb;
  tiles.replaceChildren(
    tile(n>0, base+'/lessons', 'pick-lessons', '<i></i><i></i><i></i>', 'Lessons',
         n ? `Teaching cards for OneNote · ${plural(n,'lesson')}` : 'Coming soon'),
    tile(!!d, base+'/drb', 'pick-drb', '<i></i>', 'DRB',
         d ? `Dorey's Resource Book · ${d.pages ? plural(d.pages,'page') + ' · ' : ''}PDF` : 'Coming soon'),
    ...(t.tools && t.tools.length ? [tile(true, base+'/tools', 'pick-tools',
         '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><path d="M4 52 C 18 52 22 12 34 14 S 50 44 60 22" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="34" cy="14" r="6" fill="currentColor"/></svg>',
         'Tools', t.tools.map(x=>x.name).join(' · '))] : [])
  );
  document.title = `${t.name} – ${c.short||c.name} – Dorey Desk`;
}

// ---------- Tools: a topic's interactive pages ----------
function showTools(y, c, t, which){
  const list = t.tools, k = Math.max(0, list.findIndex(x=>x.id===which)), tool = list[k], base = `#${y.id}/${c.id}/${t.id}`;
  $('home').hidden = true; $('lesson').hidden = true; $('drb').hidden = true; $('status').hidden = true; $('tools').hidden = false; window.scrollTo(0,0);
  paint($('tools'), c);
  crumbs([{label:'Home',href:'#'},{label:'Lessons',href:'#lessons'},{label:y.name,href:'#'+y.id},
          {label:c.short||c.name,href:`#${y.id}/${c.id}`},{label:topicLabel(t),href:base},{label:'Tools'}], 'toolsCrumbs');
  $('toolsKicker').textContent = `${c.short||c.name} · ${t.name}`;
  $('toolsName').textContent = tool.name;
  $('toolsMeta').textContent = tool.desc || '';
  const url = tool.path + '?v=' + tool.v;
  $('toolsBtns').innerHTML =
    (list.length > 1 ? list.map((x,i)=>`<a class="btn${i===k?' solid':''}" href="${base}/tools/${esc(x.id)}">${esc(x.name)}</a>`).join('') : '') +
    `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Open full screen</a>` +
    (t.lessons.length ? `<a class="btn quiet" href="${base}/lessons">Go to lessons</a>` : '');
  const view = $('toolsView');
  if (view.dataset.src !== tool.path + tool.v){
    view.innerHTML = `<iframe src="${esc(url)}&embed=1" title="${esc(tool.name)}"></iframe>`;
    view.dataset.src = tool.path + tool.v;
  }
  document.title = `${tool.name} – ${t.name} – Dorey Desk`;
}

// ---------- DRB: view and download the PDF ----------
function showDrb(y, c, t){
  const d = t.drb;
  $('home').hidden = true; $('lesson').hidden = true; $('tools').hidden = true; $('status').hidden = true; $('drb').hidden = false; window.scrollTo(0,0);
  paint($('drb'), c);
  crumbs([{label:'Home',href:'#'},{label:'Lessons',href:'#lessons'},{label:y.name,href:'#'+y.id},
          {label:c.short||c.name,href:`#${y.id}/${c.id}`},{label:topicLabel(t),href:`#${y.id}/${c.id}/${t.id}`},{label:'DRB'}], 'drbCrumbs');
  $('drbName').textContent = t.name;
  $('drbMeta').textContent = [c.short||c.name, d.pages ? plural(d.pages,'page') : '', fileSize(d.bytes)].filter(Boolean).join(' · ');
  const link = (dd, label, solid) => `<a class="btn${solid?' solid':''}" href="${esc(drbUrl(dd))}" download="${esc(drbFileName(c,t,dd))}">${esc(label)}</a>`;
  $('drbTools').innerHTML =
    link(d, 'Download PDF', true) +
    d.extras.map(x => link(x, 'Download ' + x.label.toLowerCase())).join('') +
    `<a class="btn" href="${esc(drbUrl(d))}" target="_blank" rel="noopener">Open in new tab</a>` +
    (t.lessons.length ? `<a class="btn quiet" href="#${y.id}/${c.id}/${t.id}/lessons">Go to lessons</a>` : '');
  // phones and browsers without a built-in PDF viewer get buttons instead of an embedded viewer
  const embed = !matchMedia('(max-width:700px)').matches && navigator.pdfViewerEnabled !== false;
  const view = $('drbView');
  if (embed){
    if (view.dataset.src !== d.path + d.v){
      view.innerHTML = `<iframe src="${esc(drbUrl(d))}#view=FitH" title="${esc(t.name)} – Dorey's Resource Book"></iframe>`;
      view.dataset.src = d.path + d.v;
    }
  } else {
    view.dataset.src = '';
    view.innerHTML = `<div class="drb-cover"><span class="pick-icon" aria-hidden="true"><i></i></span>
      <p>${navigator.pdfViewerEnabled === false ? "This browser can't show PDFs inside the page." : 'The booklet is easier to read in your PDF viewer.'}
      Use Download PDF or Open in new tab above.</p></div>`;
  }
  document.title = `DRB ${t.name} – Dorey Desk`;
}

// ---------- lesson view ----------
function buildSide(L){
  const lesson = $('lesson'); paint(lesson, L.c);
  const day = M.site && M.site.days && recall('lc-day'), back = day && M.site.days.some(x=>x.date===day)
    ? `<a href="#day/${esc(day)}">‹ ${esc(dayWord(day))}</a>` : '';
  $('sideCrumbs').innerHTML = back + `<a href="#${L.y.id}">${esc(L.y.name)}</a><a href="#${L.y.id}/${L.c.id}">${esc(L.c.short||L.c.name)}</a>`;
  const topic = $('sideTopic'); topic.href = `#${L.y.id}/${L.c.id}`;
  topic.innerHTML = `${L.t.num ? esc(L.t.num)+' · ' : ''}${esc(L.t.name)}<small>Change topic</small>`;
  const drb = $('sideDrb'); drb.hidden = !L.t.drb; drb.href = `#${L.y.id}/${L.c.id}/${L.t.id}/drb`;
  const tls = $('sideTools'); tls.hidden = !(L.t.tools && L.t.tools.length); tls.href = `#${L.y.id}/${L.c.id}/${L.t.id}/tools`;
  const list = $('sideList'); list.replaceChildren();
  L.t.lessons.forEach(l=>{
    const a = document.createElement('a'); a.className='page';
    const v = l.versions && (l.versions.find(x=>x.v===L.version) || pickVersion(l, L.c));
    a.href = '#' + (v ? v.id : l.id);
    if (l.id===(L.baseId||L.id)) a.setAttribute('aria-current','page');
    a.innerHTML = `<b>${esc(l.code)}</b><span></span>`; a.lastChild.textContent = l.title;
    a.addEventListener('click',()=>$('lesson').classList.remove('open'));
    list.append(a);
  });
  math(list);
}
async function fetchLesson(L){
  if (cache.has(L.id)) return cache.get(L.id);
  const r = await fetch(L.path,{cache:'no-store'});
  if (!r.ok) throw new Error('This lesson could not be loaded (' + L.path + ').');
  let text = await r.text();
  text = text.replace(/^﻿?---[\s\S]*?\n---\s*\n/, '');
  const [main, sols] = text.split(/<!--\s*solutions\s*-->/i);
  const parse = h => { const t=document.createElement('template'); t.innerHTML=h||''; const out=[]; let atom='', forWd='';
    t.content.childNodes.forEach(n=>{
      if (n.nodeType===8){ const m=/atom:\s*([^|\s]+)/.exec(n.data); atom=m?m[1]:''; const f=/for:\s*([\d,\s]+)/.exec(n.data); forWd=f?f[1].replace(/\s/g,''):''; }
      else if (n.nodeType===1 && n.classList.contains('c')){ if (atom) n.dataset.atom=atom; if (forWd) n.dataset.forwd=forWd; if (L.version){ const h=n.querySelector('.h'); if (h){ const b=document.createElement('i'); b.className='vbadge v-'+L.version; b.textContent=L.version; b.title='Version '+L.version; h.append(b) } } out.push(n); atom=''; forWd=''; }
    }); return out; };
  const out = {cards: parse(main), solutions: sols ? parse(sols) : null};
  cache.set(L.id, out); return out;
}
function labelOf(card){
  const h=card.querySelector('.h'); if(!h) return '';
  const k=h.cloneNode(true); k.querySelectorAll('span').forEach(s=>s.remove()); return k.textContent;
}
function withCopy(card){
  const c = card.cloneNode(true);
  const b = document.createElement('button'); b.className='copy'; b.type='button'; b.textContent='Copy';
  b.addEventListener('click',()=>copyNode(c,'Card copied')); c.append(b); return c;
}
async function openLesson(L){
  if (M.site && M.site.answers===false){ showSol = false; $('ansBtn').hidden = true; $('pAns').hidden = true }
  if (!current || current.id !== L.id) showRe = showSheet = false;
  current = L;
  let goto = null;   // set by the search box (assets/nav.js): open the lesson on the card that matched
  try { const g = JSON.parse(sessionStorage.getItem('dd-goto') || 'null'); sessionStorage.removeItem('dd-goto'); if (g && g.id === L.id) goto = g } catch(e){}
  if (goto){ showSheet = /^questions/i.test(goto.lab); showRe = !showSheet && /^re-teach/i.test(goto.lab); showSol = false }
  $('home').hidden = true; $('drb').hidden = true; $('tools').hidden = true; $('status').hidden = true; $('lesson').hidden = false;
  buildSide(L); remember(L);
  $('lname').textContent = `${L.code} – ${L.title}`; math($('lname'));
  const ver = $('verBtns'), base = L.baseId && BASE[L.baseId];
  ver.hidden = !base; ver.replaceChildren();
  if (base) base.versions.forEach(v=>{
    const a = document.createElement('a'); a.className = 'btn' + (v.v===L.version ? ' solid' : ''); a.href = '#' + v.id;
    a.textContent = verLabel(L.c, v.v); a.title = 'Version ' + verLabel(L.c, v.v);
    if (v.v===L.version) a.setAttribute('aria-current','true');
    ver.append(a);
  });
  document.title = `${L.code}${L.version ? ' ('+verLabel(L.c, L.version)+')' : ''} ${L.title.replace(/\$/g,'')} – Dorey Desk`;
  // Every lesson has PDFs built on publish (scripts/build_pdfs.py): pdf/<id>.pdf and pdf/<id>-answers.pdf
  const pdf = $('pdfBtn'), vname = L.version ? ' (' + verLabel(L.c, L.version) + ')' : '';
  const sfx = (showSheet ? '-sheet' : showRe ? '-reteach' : '') + (showSol ? '-answers' : '');
  pdf.href = 'pdf/' + L.id + sfx + '.pdf';
  pdf.download = `${L.code}${vname} ${L.title.replace(/\$/g,'')}${showSheet ? ' - sheet' : showRe ? ' - re-teach' : ''}${showSol ? ' - answers' : ''}.pdf`;
  pdf.textContent = (showSheet ? 'Download sheet ' : showRe ? 'Download re-teach ' : 'Download ') + (showSol ? 'answers PDF' : 'PDF');
  const plan = $('planBtn'); plan.hidden = !!M.site; plan.href = 'classroom/daybook.html#plan/' + encodeURI(L.version ? L.id.replace(/\.[A-Za-z0-9]+$/,'') : L.id);
  const deck = $('deck');
  deck.replaceChildren(Object.assign(document.createElement('p'),{className:'status',textContent:'Loading…'}));
  let data;
  try { data = await fetchLesson(L) } catch(e){ deck.firstChild.textContent = e.message; return }
  if (current !== L) return;
  // Re-teach cards (label starts "Re-teach") stay out of the lesson; the Re-teach button shows only them, one per row.
  const hasRe = data.cards.some(c => isRe(labelOf(c)));
  if (!hasRe) showRe = false;
  const reBtn = $('reBtn'); reBtn.hidden = !hasRe;
  reBtn.setAttribute('aria-pressed', showRe); reBtn.classList.toggle('solid', showRe);
  reBtn.textContent = showRe ? 'Show lesson' : 'Re-teach cards';
  // Sheet: an A4 page of the title, the Fact atoms and the Questions tiers (the lesson's practice sheet)
  const hasQ = data.cards.some(c => isQ(labelOf(c)));
  if (!hasQ) showSheet = false;
  const shBtn = $('sheetBtn'); shBtn.hidden = !hasQ;
  shBtn.setAttribute('aria-pressed', showSheet); shBtn.classList.toggle('solid', showSheet);
  shBtn.textContent = showSheet ? 'Show lesson' : 'Sheet';
  if (showSheet){ renderSheet(data); return }
  const pick = a => a.filter(c => !isQ(labelOf(c)) && isRe(labelOf(c)) === showRe);
  const list = pick(showSol && data.solutions ? data.solutions : data.cards);
  deck.classList.toggle('sol-mode', showSol);
  $('lmeta').textContent = showSol ? `Worked solutions · ${plural(list.length,'card')}` : showRe ? `Re-teach · ${plural(list.length,'card')}` : `${plural(pick(data.cards).length,'card')} · practice cards sit in the right column`;
  const sheet = document.createElement('div'); sheet.className = 'sheet'; sheet.id = 'sheet';
  deck.replaceChildren(sheet); let r = null;
  list.forEach(card=>{
    // HSC question cards fill both columns, reading left to right
    if (!showRe && isHsc(labelOf(card)) && r && r.dataset.hsc === 'left'){ r.dataset.hsc = 'full'; r.append(withCopy(card)); return }
    const el = withCopy(card), right = !showRe && isRight(labelOf(card));
    if (!right || !r){
      const row=document.createElement('div');row.className='row';
      const l=document.createElement('div'); r=document.createElement('div'); row.append(l,r); sheet.append(row);
      if (!right){ l.append(el); if (!showRe && isHsc(labelOf(card))) r.dataset.hsc = 'left'; return }
    }
    r.append(el);
  });
  math(deck);
  fit();
  if (goto){
    const k = list.indexOf(data.cards[goto.i]), el = k >= 0 && deck.querySelectorAll('.c')[k];
    if (el) setTimeout(() => { el.scrollIntoView({block:'center'}); el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 2200) }, 150);
  }
  try { if (sessionStorage.getItem('dd-present') === L.id){ sessionStorage.removeItem('dd-present'); startPresent() } } catch(e){}
}

function renderSheet(data){
  const deck = $('deck'), cardsOf = k => data.cards.filter(c => labelOf(c).trim().toLowerCase() === k);
  deck.classList.toggle('sol-mode', showSol);
  const page = document.createElement('div'); page.className = 'sheet a4s'; page.id = 'sheet';
  const t = data.cards.find(c => /^title|^year /i.test(labelOf(c)));
  if (t){
    const h = document.createElement('div'); h.className = 'a4-head';
    const course = document.createElement('small'); course.textContent = labelOf(t);
    const ti = t.querySelector('.title'), name = document.createElement('h2'); name.textContent = ti ? ti.textContent : current.title;
    h.append(course, name); page.append(h);
  }
  const facts = cardsOf('fact');
  if (facts.length){
    const f = document.createElement('div'); f.className = 'a4-facts';
    facts.forEach(c => { const r = c.querySelector('.rule'); f.append((r || c.querySelector('.b')).cloneNode(true)) });
    page.append(f);
  }
  data.cards.filter(c => isQ(labelOf(c))).forEach(c => {
    const sec = document.createElement('section'); sec.className = 'a4-tier' + (/^questions\s*(conceptual|revision)/i.test(labelOf(c)) ? ' wide' : '');
    const h = document.createElement('h3'); h.textContent = labelOf(c).replace(/^questions\s*/i, '') || 'Questions';
    sec.append(h); const q = c.querySelector('.qs'); if (q) sec.append(q.cloneNode(true)); page.append(sec);
  });
  deck.replaceChildren(page); $('lmeta').textContent = showSol ? 'Sheet with worked solutions' : 'Sheet · A4';
  math(deck); fit();
}

// Keep the two-column layout at the cards' real size and scale the whole sheet to the space
// available. Only very narrow screens (phones) drop to one column.
function fit(){
  const deck = $('deck'), sheet = $('sheet'); if (!sheet) return;
  const cs = getComputedStyle(deck);
  const avail = deck.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const one = avail < 700 || showRe;
  sheet.classList.toggle('one', one);
  const a4 = sheet.classList.contains('a4s');
  const z = Math.min(1, avail / (a4 ? 794 : one ? 760 : 1560));
  sheet.style.zoom = z < 1 ? z.toFixed(4) : '';
}
new ResizeObserver(()=>fit()).observe($('deck'));

// ---------- copy to clipboard as an image ----------
const opts = {pixelRatio:2, backgroundColor:'#f4f4f4', filter:n=>!(n.classList&&n.classList.contains('copy'))};
async function showShot(node){
  try{const url=await htmlToImage.toPng(node,opts);$('shotImg').src=url;$('shot').hidden=false}
  catch(e){toast('Could not make the image. Try again.')}
}
function copyNode(node,msg,done){
  done = done || (()=>{});
  if (typeof htmlToImage==='undefined'){toast('Image tools are still loading. Try again in a moment.');done();return}
  if (!navigator.clipboard || typeof ClipboardItem==='undefined'){showShot(node).finally(done);return}
  const blob = htmlToImage.toBlob(node,opts);
  blob.finally(done);
  navigator.clipboard.write([new ClipboardItem({'image/png':blob})]).then(()=>toast(msg+'. Paste it into OneNote.')).catch(()=>showShot(node));
}

// ---------- wiring ----------
$('allBtn').addEventListener('click',()=>{
  const sheet=$('sheet'); if(!sheet) return;
  const z=sheet.style.zoom; sheet.style.zoom='';           // copy at full size
  copyNode(sheet,'All cards copied', ()=>{ sheet.style.zoom=z });
});
$('sheetBtn').addEventListener('click',()=>{ showSheet=!showSheet; if (current) openLesson(current) });
$('reBtn').addEventListener('click',()=>{ showRe=!showRe; if (current) openLesson(current) });
$('ansBtn').addEventListener('click',e=>{
  showSol=!showSol; const b=e.currentTarget;
  b.setAttribute('aria-pressed',showSol); b.textContent=showSol?'Show lesson':'Show answers'; b.classList.toggle('solid',showSol);
  if (current) openLesson(current);
});
$('sideToggle').addEventListener('click',e=>{
  const lesson=$('lesson'), narrow=matchMedia('(max-width:900px)').matches;
  const cls = narrow ? 'open' : 'collapsed';
  lesson.classList.toggle(cls);
  const shown = narrow ? lesson.classList.contains('open') : !lesson.classList.contains('collapsed');
  e.currentTarget.setAttribute('aria-expanded', shown);
  e.currentTarget.textContent = narrow ? 'Lessons' : (shown ? 'Hide lessons' : 'Show lessons');
});
$('shotClose').addEventListener('click',()=>$('shot').hidden=true);
window.addEventListener('hashchange',route);

// ---------- site nav (assets/nav.js DDNav): full side bar on every page; a slim icon rail beside a lesson's own side panel ----------
function gnavSync(){
  if (!window.DDNav) return;
  const vis = id => $(id) && !$(id).hidden;
  DDNav.set(!M || M.site || vis('pres') ? '' : vis('lesson') ? 'rail' : vis('home') || vis('drb') || vis('tools') ? 'full' : '');
}
['home','drb','tools','lesson','pres'].forEach(id => { const e = $(id); if (e) new MutationObserver(gnavSync).observe(e,{attributes:true,attributeFilter:['hidden','class']}) });
window.addEventListener('hashchange',gnavSync);

// ---------- polish: fade each view in, and put the page back where you were when you go Back ----------
const SCR = (() => { try { return JSON.parse(sessionStorage.getItem('dd-scroll') || '{}') } catch(e){ return {} } })();
let scrY = 0, freshNav = false;
addEventListener('scroll', () => { scrY = scrollY }, {passive:true});
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (a) freshNav = true }, true);
function viewIn(restore){
  const el = ['lesson','drb','tools','home'].map($).find(e => e && !e.hidden); if (!el) return;
  el.classList.remove('vt'); void el.offsetWidth; el.classList.add('vt');
  const y = restore ? SCR[location.hash || '#'] : 0;
  if (y > 0) [0, 120, 400, 900].forEach(t => setTimeout(() => { if (Math.abs(scrollY - scrY) < 2 || t === 0) scrollTo(0, y) }, t));
  else if (restore === false) scrollTo(0, 0);
}
window.addEventListener('hashchange', e => {
  try { SCR[new URL(e.oldURL).hash || '#'] = scrY; sessionStorage.setItem('dd-scroll', JSON.stringify(SCR)) } catch(_){}
  const back = !freshNav; freshNav = false;
  requestAnimationFrame(() => viewIn(back));
});
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

(async()=>{
  try { await loadManifest() }
  catch(e){
    $('status').textContent = location.protocol==='file:'
      ? 'Open this site through its web address (or a local server). Browsers block loading lessons from a file.'
      : 'The lesson list (manifest.json) could not be loaded. Refresh to try again.';
    return;
  }
  // keep the button label right for wide screens
  if (!matchMedia('(max-width:900px)').matches){ $('sideToggle').textContent='Hide lessons'; $('sideToggle').setAttribute('aria-expanded','true') }
  route(); gnavSync(); viewIn(true);
})();


// ---------- presentation mode ----------
// One row of cards at a time, scaled to fill the screen. Next / Back step through the lesson;
// Show answers reveals the worked solutions; Re-teach (on a Warm-up or We Do) shows that atom's Re-teach
// cards, and Next then carries on from the Warm-up. Arrow keys, space, Escape and a clicker work.
let P = null;
// one card per slide, so an I Do has the whole screen and its We Dos stay hidden until their turn
function presRows(cards){ return cards.map(c=>({cards:[c]})) }
function presKind(label){
  if (/^warm-up/i.test(label)) return 'warm';
  if (/^fact/i.test(label)) return 'fact';
  if (/^i do/i.test(label)) return 'ido';
  if (/^(we do|hsc)\b/i.test(label)) return 'wedo';
  if (/^title|^year /i.test(label)) return 'title';
  return 'atom';
}
function presMap(){
  const m = $('presMap'); m.replaceChildren();
  P.rows.forEach((r,i)=>{
    const l = labelOf(r.cards[0]), d = document.createElement('button'); d.type = 'button';
    d.className = 'dot ' + presKind(l) + (i === P.i ? ' cur' : '') + (i < P.i ? ' done' : '');
    d.title = (i + 1) + '. ' + l; d.addEventListener('click', ()=>{ P.i = i; P.sub = null; presDraw() }); m.append(d);
  });
}
async function startPresent(){
  if (!current) return;
  const data = await fetchLesson(current);
  const main = data.cards.filter(c=>!isRe(labelOf(c)) && !isQ(labelOf(c))), re = data.cards.filter(c=>isRe(labelOf(c))), qs = data.cards.filter(c=>isQ(labelOf(c)));
  P = {rows: presRows(main), re, qs, i:0, sub:null, ans:false, w:0, wn:0};
  // the overlay sits outside the lesson view, so give it the course's card colours too
  const cs = getComputedStyle($('lesson'));
  ['--card-head','--card-ink','--card-sub','--card-title'].forEach(v => $('pres').style.setProperty(v, cs.getPropertyValue(v)));
  $('pres').hidden = false; $('pres').classList.remove('ans'); $('pAns').textContent = 'Show answers';
  const el = document.documentElement; if (el.requestFullscreen) el.requestFullscreen().catch(()=>{});
  presDraw();
}
// I Do / We Do worked solutions: each line of every `.ws` becomes a step, the lines laid out in a grid so the first '=' of each line
// sits in one column (a line that starts with \phantom{…}= or '=' has an empty left side). Lines with text, figures or no '=' span the width.
function presEqSplit(h){
  const m = /^\$([^$]+)\$\s*([^$<]*)$/.exec(h); if (!m) return null;
  let t = m[1].trim(); const note = m[2].trim(), ds = /^\\displaystyle\b\s*/.exec(t);
  if (ds) t = t.slice(ds[0].length);
  let i = 0, left = '';
  if (t.startsWith('\\phantom{')){
    let d = 0; for (i = t.indexOf('{'); i < t.length; i++){ if (t[i] === '{') d++; else if (t[i] === '}' && --d === 0){ i++; break } }
    t = t.slice(i).trim(); if (t[0] !== '=') return null;
  } else {
    let d = 0, at = -1;
    for (i = 0; i < t.length; i++){
      const rest = t.slice(i);
      if (/^\\(left|begin)(?![a-zA-Z])/.test(rest)) d++;
      else if (/^\\(right|end)(?![a-zA-Z])/.test(rest)) d--;
      else if (t[i] === '{') d++;
      else if (t[i] === '}') d--;
      else if (t[i] === '\\') i++;
      else if (t[i] === '=' && d === 0){ at = i; break }
    }
    if (at < 0) return null;
    left = t.slice(0, at).trim(); t = t.slice(at);
  }
  const pre = ds ? '\\displaystyle ' : '';
  return {l: left ? '$' + pre + left + '$' : '', r: '$' + pre + '{}' + t + '$' + (note ? ' ' + note : '')};
}
function presSteps(sheet){
  let n = 0;
  sheet.querySelectorAll('.ws').forEach(ws=>{
    const lines = []; let cur = [];
    const flush = ()=>{ if (cur.length) lines.push(cur); cur = [] };
    [...ws.childNodes].forEach(nd=>{
      if (nd.nodeName === 'BR') flush();
      else if (nd.nodeType === 1 && /^(DIV|TABLE|UL|OL|P)$/i.test(nd.nodeName)){ flush(); lines.push([nd]) }
      else cur.push(nd);
    });
    flush();
    const html = lines.map(ns=>{ const t = document.createElement('div'); ns.forEach(x=>t.append(x.cloneNode(true))); return t.innerHTML.trim() }).filter(Boolean);
    if (!html.length) return;
    ws.classList.add('wsx'); ws.replaceChildren();
    html.forEach(h=>{
      const li = document.createElement('div'), sp = presEqSplit(h); li.className = 'wl';
      if (sp) li.innerHTML = '<span class="wlh">' + sp.l + '</span><span class="wlr">' + sp.r + '</span>';
      else { li.classList.add('full'); li.innerHTML = h }
      ws.append(li); n++;
    });
  });
  return n;
}
function presApply(){
  const st = $('presStage').querySelectorAll('.step');
  st.forEach((e,i)=>e.classList.toggle('hid', i >= P.k));
  $('presStage').querySelectorAll('.wl').forEach((e,i)=>e.classList.toggle('hid', i >= P.w));
  // diagram answers appear with the last line of working
  $('presStage').querySelectorAll('.wsfig').forEach(e=>e.style.visibility = P.wn && P.w === P.wn ? 'visible' : '');
  $('pAns').textContent = P.wn ? (P.w === 0 ? 'Show answers' : P.w < P.wn ? 'Show all' : 'Hide answers') : ($('pres').classList.contains('ans') ? 'Hide answers' : 'Show answers');
  const base = P.sub ? P.reList.length : P.rows.length;
  $('pPos').textContent = (P.sub ? `${P.subName} ${P.si + 1} of ${P.reList.length}` : `${P.i + 1} / ${P.rows.length}`) + (P.n ? ` · step ${P.k}/${P.n}` : '') + (P.wn && P.w ? ` · working ${P.w}/${P.wn}` : '');
}
// A Questions slide with many lines (parts, diagrams) tries 1, 2 or 3 columns and keeps the one that scales largest
function presQLayout(sheet){
  const qs = sheet.querySelector('.qs'), stage = $('presStage'); if (!qs) return;
  let best = '', bz = 0;
  ['', 'c2', 'c3'].forEach(c => {
    qs.className = 'qs ' + c; sheet.style.zoom = 1;
    const z = Math.min(stage.clientWidth / sheet.offsetWidth, stage.clientHeight / sheet.offsetHeight, 2.4);
    if (z > bz * 1.04) { bz = z; best = c; }
  });
  qs.className = 'qs ' + best;
}
// scale the slide to fill the stage in its current state (answers hidden or shown)
function presFit(){
  const stage = $('presStage'), sheet = stage.querySelector('.sheet'); if (!sheet) return;
  const zoomNow = () => { sheet.style.zoom = 1; return Math.min(stage.clientWidth / sheet.offsetWidth, stage.clientHeight / sheet.offsetHeight, 2.4) * 0.97 };
  sheet.classList.remove('two');
  let z = zoomNow();
  // a long worked solution goes into two columns when that makes it clearly larger
  if (!sheet.classList.contains('wideq') && sheet.querySelector('.ws')){
    sheet.classList.add('two');
    const z2 = zoomNow();
    if (z2 > z * 1.15) z = z2; else sheet.classList.remove('two');
  }
  sheet.style.zoom = z.toFixed(4);
}
function presDraw(full){
  const stage = $('presStage');
  const cards = P.sub || P.rows[P.i].cards;
  const sheet = document.createElement('div'); sheet.className = 'sheet one' + (P.sub && P.subName === 'Questions' ? ' wideq' : '');
  const row = document.createElement('div'); row.className = 'row'; const l = document.createElement('div'); row.append(l); sheet.append(row);
  cards.forEach(c=>l.append(c.cloneNode(true)));
  // an I Do / We Do slide steps its worked solution line by line (A, then arrows); other slides keep Show answers
  P.wn = !P.sub && cards.some(c=>/^(i do|we do|hsc)\b/i.test(labelOf(c))) ? presSteps(sheet) : 0;
  P.w = P.wn && full ? P.wn : 0;
  stage.replaceChildren(sheet); math(sheet); presMap();
  // size for what is showing now (answers hidden = bigger); Show answers / Hide answers refit it
  if (P.sub && P.subName === 'Questions') presQLayout(sheet);
  presFit();
  // examples marked class="step" appear one at a time (e.g. the N P P P N of a Category model); going Back onto a card shows them all
  P.n = sheet.querySelectorAll('.step').length; P.k = P.n ? (full ? P.n : 1) : 0;
  presApply();
  const warm = !P.sub && cards.some(c=>/^(warm-up|we do)/i.test(labelOf(c)));
  $('pRe').hidden = !(warm && P.re.length) && !P.sub;
  $('pRe').textContent = P.sub ? 'Back to lesson' : 'Re-teach';
  $('pQs').hidden = !presQList().length;
  $('pNext').textContent = P.sub && P.si < P.reList.length - 1 ? 'Next ' + P.subName.toLowerCase() : (P.i >= P.rows.length - 1 && !P.sub ? 'Finish' : 'Next');
}
function presNext(){
  if (!P) return;
  if (P.k < P.n){ P.k++; return presApply(); }
  if (P.wn && P.w > 0 && P.w < P.wn){ P.w++; return presApply(); }
  if (P.sub){
    if (P.si < P.reList.length - 1){ P.si++; P.sub = [P.reList[P.si]]; } else { P.sub = null; if (P.i < P.rows.length - 1) P.i++; }
  } else if (P.i < P.rows.length - 1) P.i++;
  else return presExit();
  presDraw();
}
function presBack(){
  if (!P) return;
  if (P.wn && P.w > 0){ P.w--; return presApply(); }
  if (P.k > 1){ P.k--; return presApply(); }
  if (P.sub){ if (P.si > 0){ P.si--; P.sub = [P.reList[P.si]]; } else P.sub = null; }
  else if (P.i > 0) P.i--;
  presDraw(true);
}
// the Questions cards for the We Do on this slide (a card lists the We Dos it serves in its `for:` comment)
function presQList(){
  if (!P || P.sub) return [];
  const m = /^we do\s*(\d+)/i.exec(labelOf(P.rows[P.i].cards[0]));
  return m ? P.qs.filter(c=>(c.dataset.forwd||'').split(',').includes(m[1])) : [];
}
function presQs(){
  if (P && P.sub && P.subName === 'Questions'){ P.sub = null; return presDraw(); }   // pressed again: back to the lesson
  const list = presQList(); if (!list.length) return;
  P.reList = list; P.subName = 'Questions'; P.si = 0; P.sub = [list[0]]; presDraw();
}
function presRe(){
  if (!P) return;
  if (P.sub){ P.sub = null; return presDraw(); }
  // this Warm-up's or We Do's atoms, if the cards say which; otherwise every Re-teach card in order
  const atoms = P.rows[P.i].cards.map(c=>c.dataset.atom).filter(Boolean);
  let list = atoms.length ? P.re.filter(c=>atoms.includes(c.dataset.atom)) : [];
  if (!list.length) list = P.re;
  P.reList = list; P.subName = 'Re-teach'; P.si = 0; P.sub = [list[0]]; presDraw();
}
function presExit(){
  $('pres').hidden = true; P = null;
  if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
}
$('presBtn').addEventListener('click', startPresent);
$('pNext').addEventListener('click', presNext);
$('pBack').addEventListener('click', presBack);
$('pRe').addEventListener('click', presRe);
$('pQs').addEventListener('click', presQs);
$('pExit').addEventListener('click', presExit);
// Answers: on an I Do / We Do, A shows line 1, arrows reveal the rest, A again shows all, A again hides all.
// Elsewhere it shows or hides every solution at once.
$('pAns').addEventListener('click', ()=>{
  if (P && P.wn){ P.w = P.w === 0 ? 1 : P.w < P.wn ? P.wn : 0; return presApply(); }
  $('pres').classList.toggle('ans'); presApply(); presFit();
});
window.addEventListener('keydown', e=>{
  if ($('pres').hidden) return;
  if (['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(e.key)){ e.preventDefault(); presNext(); }
  else if (['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(e.key)){ e.preventDefault(); presBack(); }
  else if (e.key==='Escape') presExit();
  else if ((e.key==='a' || e.key==='A') && !$('pAns').hidden) $('pAns').click();
  else if ((e.key==='r' || e.key==='R') && !$('pRe').hidden) presRe();
  else if ((e.key==='q' || e.key==='Q') && (!$('pQs').hidden || (P && P.sub && P.subName === 'Questions'))) presQs();
});
window.addEventListener('resize', ()=>{ if (P && !$('pres').hidden){ const k = P.k, w = P.w; presDraw(); P.k = Math.min(k, P.n); P.w = Math.min(w, P.wn); presApply() } });


