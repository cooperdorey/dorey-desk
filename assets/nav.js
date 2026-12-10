/* Dorey Desk: the logo beside the name on every page, and a small site nav on the sub-pages (classroom, generators, admin).
   Plain script, no dependencies. Paths are worked out from this file's own address, so it works from any folder. */
(function(){
  const me=document.currentScript;if(!me)return;
  const base=new URL('../',me.src).href;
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
  /* Day book and Class Tracker: the start page's left side bar instead of the inline nav */
  if(/\/classroom\/(tracker|daybook)/.test(path)&&!/[?&]embed=1/.test(location.search)){
    const st=document.createElement('style');
    st.textContent='.ddsb{position:fixed;inset:0 auto 0 0;width:200px;z-index:30;border-right:1px solid var(--line);background:var(--paper);padding:22px 14px;display:flex;flex-direction:column;gap:6px;box-sizing:border-box;overflow-y:auto;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}'
    +'.ddsb .ddlogo{display:flex;align-items:center;gap:10px;padding:0 8px 18px;text-decoration:none;color:var(--ink);font:700 18px/1.1 "Palatino Linotype",Palatino,Georgia,serif}'
    +'.ddsb nav{display:flex;flex-direction:column;gap:4px}'
    +'.ddsb nav a{padding:9px 12px;border-radius:10px;font-size:14px;color:var(--muted);text-decoration:none}'
    +'.ddsb nav a:hover{background:var(--tint);color:var(--ink)}'
    +'.ddsb nav a[aria-current]{background:var(--tint);color:var(--ink);font-weight:600;border:1px solid var(--line)}'
    +'body.hasddsb{padding-left:200px}'
    +'@media (max-width:820px){.ddsb{position:static;width:auto;border-right:0;border-bottom:1px solid var(--line);padding:12px}.ddsb nav{flex-direction:row;flex-wrap:wrap}.ddsb .ddlogo{padding-bottom:8px}body.hasddsb{padding-left:0}}'
    +'@media print{.ddsb{display:none!important}body.hasddsb{padding-left:0!important}}';
    document.head.append(st);
    const sb=document.createElement('aside');sb.className='ddsb';
    const cur=/daybook/.test(path)?'Day book':'Class Tracker';
    const rows=[['Home',base+'#'],['Lessons',base+'#lessons'],['Day book',base+'classroom/daybook.html'],['Class Tracker',base+'classroom/tracker.html'],['Classroom',base+'#classroom'],['Generators',base+'#generators'],['Admin',base+'#admin']];
    sb.innerHTML='<a class="ddlogo" href="'+base+'#"><img src="'+base+'assets/icons/icon.svg" alt="" width="28" height="28"><span>Dorey Desk</span></a><nav aria-label="Site">'+rows.map(r=>'<a href="'+r[1]+'"'+(r[0]===cur?' aria-current="page"':'')+'>'+r[0]+'</a>').join('')+'</nav>';
    document.body.prepend(sb);document.body.classList.add('hasddsb');
    return;
  }
  const items=[['Lessons',base+'#lessons',''],['Day book',base+'classroom/daybook.html','/classroom/daybook'],['Class Tracker',base+'classroom/tracker.html','/classroom/tracker'],['Classroom',base+'#classroom','/classroom/'],['Generators',base+'#generators','/generators/'],['Admin',base+'#admin','/admin/']];
  const nav=document.createElement('nav');nav.setAttribute('aria-label','Site');
  nav.style.cssText='display:inline-flex;gap:4px;margin-left:18px;vertical-align:middle;font:600 13px/1 system-ui,sans-serif;flex-wrap:wrap';
  items.forEach(([t,h,m])=>{
    const a=document.createElement('a');a.href=h;a.textContent=t;
    const on=m&&path.indexOf(m)>-1&&!(m==='/classroom/'&&/\/classroom\/(daybook|tracker)/.test(path));
    a.style.cssText='padding:6px 10px;border-radius:8px;text-decoration:none;color:inherit;opacity:'+(on?'1':'.7')+';'+(on?'background:rgba(127,127,127,.18)':'');
    if(on)a.setAttribute('aria-current','page');
    nav.append(a);
  });
  brand.after(nav);
})();
