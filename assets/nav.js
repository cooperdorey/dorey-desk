/* Dorey Desk: the logo beside the name on every page, and a small site nav on the sub-pages (classroom, generators, admin).
   Plain script, no dependencies. Paths are worked out from this file's own address, so it works from any folder. */
(function(){
  const me=document.currentScript;if(!me)return;
  const base=new URL('../',me.src).href;

  /* One site nav for every page. Modes: 'full' (labelled side bar), 'rail' (slim icons, beside a lesson's own side panel), '' (none).
     Index calls DDNav.set(mode) as the view changes; the sub-pages (classroom, generators, admin) get 'full' below. */
  const ICONS=[['Home','home','<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>'],
    ['Lessons','lessons','<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13"/>'],
    ['Day book','daybook','<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'],
    ['Class Tracker','tracker','<path d="M5 20V10M12 20V4M19 20v-7"/>'],
    ['Classroom','classroom','<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>'],
    ['Generators','generators','<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="12" cy="12" r="1"/>'],
    ['Admin','admin','<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>']];
  const HREF={home:'#',lessons:'#lessons',daybook:'classroom/daybook.html',tracker:'classroom/tracker.html',classroom:'#classroom',generators:'#generators',admin:'#admin'};
  const here=()=>{const p=location.pathname,h=location.hash;
    if(/\/classroom\/daybook/.test(p))return'daybook';if(/\/classroom\/tracker/.test(p))return'tracker';
    if(/\/classroom\//.test(p))return'classroom';if(/\/generators\//.test(p))return'generators';if(/\/admin\//.test(p))return'admin';
    const m=h.match(/^#(generators|classroom|admin|lessons)/);if(m)return m[1];return h.length>1?'lessons':'home'};
  let nav=null,cssDone=false;
  const css=()=>{if(cssDone)return;cssDone=true;const st=document.createElement('style');
    st.textContent='#ddnav{position:fixed;inset:0 auto 0 0;z-index:25;background:var(--paper,var(--bg,#F2F3F5));border-right:1px solid var(--line,#D9DDE3);display:flex;flex-direction:column;box-sizing:border-box;overflow-y:auto;font-family:var(--ui,system-ui,sans-serif)}'
    +'#ddnav[hidden]{display:none}#ddnav nav{display:flex;flex-direction:column;gap:4px}'
    +'#ddnav a{display:flex;align-items:center;gap:12px;border-radius:10px;color:var(--muted,#5E6672);text-decoration:none;font-size:14px;transition:background .15s,color .15s}'
    +'#ddnav nav a:hover{background:var(--course-tint,var(--tint,rgba(127,127,127,.15)));color:var(--ink,#1D232B)}'
    +'#ddnav nav a[aria-current]{background:var(--sheet,var(--panel,#fff));color:var(--ink,#1D232B);font-weight:600;border:1px solid var(--line,#D9DDE3)}'
    +'#ddnav svg{width:20px;height:20px;flex:none}'
    +'#ddnav .dd-logo{color:var(--ink,#1D232B);font-family:var(--display,var(--card,Georgia,serif));font-size:20px;font-weight:600}'
    +'#ddnav{width:56px;padding:14px 8px;overflow:hidden;white-space:nowrap;transition:width .18s ease,box-shadow .18s ease}'
    +'#ddnav:hover,#ddnav:focus-within{width:200px;box-shadow:6px 0 28px rgba(0,0,0,.14)}'
    +'#ddnav a{padding:0 10px;height:40px}#ddnav .dd-logo{height:auto;padding:0 6px 14px;gap:12px}'
    +'#ddnav a span{opacity:0;transition:opacity .12s}#ddnav:hover a span,#ddnav:focus-within a span{opacity:1;transition-delay:.06s}'
    +'#ddnav:not(:hover):not(:focus-within) .dfolder{display:none}#ddnav .dfolder{margin-top:auto;white-space:normal}'
    +'body.dd-full,body.dd-rail{padding-left:56px}'
    +'@media (max-width:900px){body.dd-rail{padding-left:0}#ddnav.rail{display:none}}'
    +'@media (max-width:820px){#ddnav.full{position:static;width:auto;border-right:0;border-bottom:1px solid var(--line,#D9DDE3);padding:12px;box-shadow:none!important;overflow:visible;white-space:normal}#ddnav.full nav{flex-direction:row;flex-wrap:wrap}#ddnav.full a{padding:0 12px}#ddnav.full a span,#ddnav.full .dd-logo span{opacity:1}#ddnav.full svg{display:none}#ddnav.full .dfolder{display:none!important}body.dd-full{padding-left:0}}'
    +'@media print{#ddnav{display:none!important}body.dd-full,body.dd-rail{padding-left:0!important}}';
    document.head.append(st)};
  window.DDNav={set(mode){
    const b=document.body;
    if(!mode){if(nav)nav.hidden=true;b.classList.remove('dd-full','dd-rail');return}
    css();
    if(!nav){nav=document.createElement('aside');nav.id='ddnav';nav.setAttribute('aria-label','Site');
      nav.innerHTML='<a class="dd-logo" href="'+base+'#" title="Dorey Desk"><img src="'+base+'assets/icons/icon.svg" alt="" width="28" height="28"><span>Dorey Desk</span></a><nav>'
        +ICONS.map(([t,k,ic])=>'<a href="'+base+HREF[k]+'" data-k="'+k+'" title="'+t+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ic+'</svg><span>'+t+'</span></a>').join('')
        +'</nav><div class="dfolder" id="dFolder"></div>';
      b.prepend(nav)}
    nav.hidden=false;nav.className=mode;b.classList.toggle('dd-full',mode==='full');b.classList.toggle('dd-rail',mode==='rail');
    const k=here();nav.querySelectorAll('nav a').forEach(a=>a.dataset.k===k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}};
  /* theme: follows the system; the button overrides it. Saved only where no student data is held (Class Tracker and Day book just read it) */
  (function(){
    const keep=!/\/classroom\/(tracker|daybook)/.test(location.pathname),root=document.documentElement;
    let t=null;try{t=localStorage.getItem('dd-theme')}catch(e){}
    if(t==='light'||t==='dark')root.dataset.theme=t;
    const dark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
    const b=document.createElement('button');b.type='button';b.className='ddtheme';
    const ic=()=>{b.innerHTML=dark()?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>';b.setAttribute('aria-label',dark()?'Switch to light mode':'Switch to dark mode');b.title=b.getAttribute('aria-label')};
    b.onclick=()=>{const n=dark()?'light':'dark';root.dataset.theme=n;if(keep){try{localStorage.setItem('dd-theme',n)}catch(e){}}ic()};
    ic();document.body.append(b);
  })();
  const all=[...document.querySelectorAll('a.brand,a.home:not(#home),a.side-home,a.wordmark')];
  const brand=all[0];if(!brand||brand.dataset.logo)return;
  all.forEach(a=>{a.dataset.logo='1';const img=document.createElement('img');img.src=base+'assets/icons/icon.svg';img.alt='';img.width=img.height=22;
    img.style.cssText='vertical-align:-5px;margin-right:8px;border-radius:5px';a.prepend(img)});
  const path=location.pathname;
  if(!/\/(classroom|generators|admin)\//.test(path))return;
  if(!/[?&]embed=1/.test(location.search))window.DDNav.set('full');
})();
