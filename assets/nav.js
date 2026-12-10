/* Dorey Desk: the logo beside the name on every page, and a small site nav on the sub-pages (classroom, generators, admin).
   Plain script, no dependencies. Paths are worked out from this file's own address, so it works from any folder. */
(function(){
  const me=document.currentScript;if(!me)return;
  const base=new URL('../',me.src).href;

  /* One site nav for every page. Modes: 'full' (labelled side bar), 'rail' (slim icons, beside a lesson's own side panel), '' (none).
     Index calls DDNav.set(mode) as the view changes; the sub-pages (classroom, generators, admin) get 'full' below. */
  const ICONS=[['Search','search','<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>'],
    ['Home','home','<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>'],
    ['Lessons','lessons','<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13"/>'],
    ['Sheets','sheets','<rect x="6" y="3" width="12" height="15" rx="1.5"/><path d="M9 8h6M9 11h6M9 14h3M4 7v13h11"/>'],
    ['Day book','daybook','<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'],
    ['Class Tracker','tracker','<path d="M5 20V10M12 20V4M19 20v-7"/>'],
    ['Classroom','classroom','<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>'],
    ['Generators','generators','<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="12" cy="12" r="1"/>'],
    ['Shortcuts','keys','<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'],
    ['Admin','admin','<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>']];
  const HREF={keys:'#',search:'#',sheets:'classroom/sheets.html',home:'#',lessons:'#lessons',daybook:'classroom/daybook.html',tracker:'classroom/tracker.html',classroom:'#classroom',generators:'#generators',admin:'#admin'};
  const here=()=>{const p=location.pathname,h=location.hash;
    if(/\/classroom\/sheets/.test(p))return'sheets';if(/\/classroom\/daybook/.test(p))return'daybook';if(/\/classroom\/tracker/.test(p))return'tracker';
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
    +'body.dd-full a.brand,body.dd-rail a.brand,body.dd-full a.home:not(#home),body.dd-rail a.home:not(#home),body.dd-full .wordmark,body.dd-rail .wordmark,body.dd-full .side-home,body.dd-rail .side-home{display:none}'
    +'@media (prefers-reduced-motion:reduce){#ddnav,#ddnav a,#ddnav a span{transition:none!important}}'
    +'@media print{#ddnav{display:none!important}body.dd-full,body.dd-rail{padding-left:0!important}}';
    document.head.append(st)};

  /* Search (Ctrl/Cmd+K or /): lessons by code or title, and the text of every card, from search.json (built by build_manifest.py) */
  let SX=null,SXp=null;
  const sxLoad=()=>SXp||(SXp=fetch(base+'search.json').then(r=>r.json()).then(d=>{SX=d;return d}).catch(()=>{SXp=null;return null}));
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let box=null,inp,list,hits=[],sel=0;
  const snip=(t,toks)=>{const lo=t.toLowerCase();let at=-1;for(const k of toks){const i=lo.indexOf(k);if(i>=0&&(at<0||i<at))at=i}
    const a=Math.max(0,(at<0?0:at)-40),seg=t.slice(a,a+150);let h=esc(seg);
    toks.forEach(k=>{h=h.replace(new RegExp('('+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')});
    return(a>0?'… ':'')+h+(a+150<t.length?' …':'')};
  const run=()=>{
    const q=inp.value.trim().toLowerCase(),toks=q.split(/\s+/).filter(Boolean);hits=[];
    if(!SX||!toks.length){list.innerHTML='<p class="dds-n">'+(SX?'Type a lesson code, a title, or any words from a card.':'Loading…')+'</p>';return}
    SX.l.forEach((l,i)=>{const hay=(l[1]+' '+l[2]+' '+l[3]+' '+l[4]).toLowerCase();
      if(toks.every(k=>hay.includes(k)))hits.push({k:'l',i,s:(l[1].toLowerCase()===q?0:1)})});
    hits.sort((a,b)=>a.s-b.s);hits=hits.slice(0,8);
    const cards=[];
    SX.c.forEach((c,n)=>{const hay=(c[2]+' '+c[3]).toLowerCase();
      if(toks.every(k=>hay.includes(k))){const lab=c[2].toLowerCase();let sc=0;toks.forEach(k=>{sc+=(hay.split(k).length-1)+(lab.includes(k)?3:0)});if(hay.includes(q))sc+=12;cards.push({k:'c',n,s:-sc})}});
    cards.sort((a,b)=>a.s-b.s);const total=cards.length;hits=hits.concat(cards.slice(0,40));sel=0;
    let h='',sec='';
    hits.forEach((x,j)=>{const grp=x.k==='l'?'Lessons':'Cards';if(grp!==sec){sec=grp;h+='<div class="dds-h">'+grp+(grp==='Cards'?' · '+total+' match'+(total===1?'':'es')+(total>40?', showing 40':''):'')+'</div>'}
      if(x.k==='l'){const l=SX.l[x.i];h+='<a href="#" data-j="'+j+'"><b>'+esc(l[1])+'</b> '+esc(l[2].replace(/\$/g,''))+'<small>'+esc(l[3]+' · '+l[4]+(l[5]?' · Version '+l[5]:''))+'</small></a>'}
      else{const c=SX.c[x.n],l=SX.l[c[0]];h+='<a href="#" data-j="'+j+'"><b>'+esc(l[1])+'</b> <em>'+esc(c[2])+'</em><span>'+snip(c[3],toks)+'</span><small>'+esc(l[3]+' · '+l[2].replace(/\$/g,''))+'</small></a>'}});
    list.innerHTML=h||'<p class="dds-n">No matches.</p>';mark()};
  const mark=()=>{list.querySelectorAll('a').forEach(a=>{const on=+a.dataset.j===sel;a.classList.toggle('on',on);if(on)a.scrollIntoView({block:'nearest'})})};
  const go=j=>{const x=hits[j];if(!x)return;let id,i=null,lab='';
    if(x.k==='l')id=SX.l[x.i][0];else{const c=SX.c[x.n];id=SX.l[c[0]][0];i=c[1];lab=c[2]}
    try{if(i!=null)sessionStorage.setItem('dd-goto',JSON.stringify({id,i,lab}));else sessionStorage.removeItem('dd-goto')}catch(e){}
    close();const to=base+'#'+id;if(new URL(to,location.href).pathname===location.pathname&&location.hash==='#'+id)location.reload();else location.href=to;};
  const close=()=>{if(box)box.hidden=true};
  const open=()=>{
    if(!box){const st=document.createElement('style');
      st.textContent='#dds{position:fixed;inset:0;z-index:90;background:rgba(15,20,25,.45);display:flex;justify-content:center;align-items:flex-start;padding:10vh 16px 0;font-family:var(--ui,system-ui,sans-serif)}#dds[hidden]{display:none}'
      +'#dds .dds-b{width:min(680px,100%);max-height:76vh;display:flex;flex-direction:column;background:var(--sheet,var(--panel,#fff));color:var(--ink,#1D232B);border:1px solid var(--line,#D9DDE3);border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.35);overflow:hidden}'
      +'#dds input{border:0;border-bottom:1px solid var(--line,#D9DDE3);background:transparent;padding:18px 20px;font-size:18px;outline:none;color:inherit;font-family:inherit}'
      +'#dds .dds-l{overflow-y:auto;padding:6px 8px 10px}#dds .dds-h{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted,#5E6672);font-weight:700;padding:10px 12px 4px}'
      +'#dds a{display:block;padding:9px 12px;border-radius:10px;color:inherit;text-decoration:none;font-size:14px;line-height:1.35}#dds a.on{background:var(--course-tint,var(--tint,rgba(127,127,127,.16)))}'
      +'#dds a b{color:var(--brand,#0F766E)}#dds a em{font-style:normal;font-weight:600}#dds a span{display:block;color:var(--muted,#5E6672);font-size:13px;overflow-wrap:anywhere}#dds a small{display:block;color:var(--muted,#5E6672);font-size:12px}'
      +'#dds mark{background:color-mix(in srgb,var(--brand,#0F766E) 26%,transparent);color:inherit;border-radius:3px}#dds .dds-n{padding:18px 14px;margin:0;color:var(--muted,#5E6672);font-size:14px}#dds .dds-k{padding:8px 14px;font-size:12px;color:var(--muted,#5E6672);border-top:1px solid var(--line,#D9DDE3)}';
      document.head.append(st);
      box=document.createElement('div');box.id='dds';box.hidden=true;box.innerHTML='<div class="dds-b" role="dialog" aria-label="Search"><input type="search" placeholder="Search lessons and cards…" aria-label="Search" autocomplete="off"><div class="dds-l"></div><div class="dds-k">↑ ↓ to move · Enter to open · Esc to close</div></div>';
      document.body.append(box);inp=box.querySelector('input');list=box.querySelector('.dds-l');
      box.addEventListener('mousedown',e=>{if(e.target===box)close()});
      list.addEventListener('click',e=>{const a=e.target.closest('a');if(a){e.preventDefault();go(+a.dataset.j)}});
      inp.addEventListener('input',run);
      inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(hits.length-1,sel+1);mark()}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);mark()}else if(e.key==='Enter'){e.preventDefault();go(sel)}else if(e.key==='Escape'){close()}});
    }
    box.hidden=false;inp.value='';run();inp.focus();sxLoad().then(()=>{if(!box.hidden)run()})};
  window.DDSearch={open,close};
  let keysOn=false;
  let gOn=false;const gkeys2=()=>{if(gOn)return;gOn=true;gkeys()};
  const keys=()=>{if(keysOn)return;keysOn=true;document.addEventListener('keydown',e=>{
    const t=e.target,typing=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)){e.preventDefault();open()}
    else if(e.key==='/'&&!e.shiftKey&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();open()}
    else if(e.key==='Escape'&&box&&!box.hidden)close()})};

  /* Keyboard shortcuts: ? shows the list; g then a letter goes to a page (capture phase, so a page's own keys never see the chord) */
  const GO={h:['home','Home'],l:['lessons','Lessons'],s:['sheets','Sheets'],d:['daybook','Day book'],t:['tracker','Class Tracker'],c:['classroom','Classroom'],g:['generators','Generators'],a:['admin','Admin']};
  const KEYS=[['Everywhere',[[['Ctrl / Cmd + K','/'],'or','Search lessons and cards'],[['?'],'','Show this list'],[['g','h l s d t c g a'],'then','Go to Home, Lessons, Sheets, Day book, Class Tracker, Classroom, Generators, Admin'],[['Esc'],'','Close a window']]],
    ['In a lesson',[[['p'],'','Present'],[['a'],'','Show or hide answers'],[['s'],'','Practice sheet'],[['r'],'','Re-teach cards'],[['['],'','Previous lesson in the topic'],[[']'],'','Next lesson in the topic']]],
    ['In Present',[[['\u2192','\u2193','Space'],'or','Next'],[['\u2190','\u2191','Backspace'],'or','Back'],[['a'],'','Show or hide answers'],[['r'],'','Re-teach cards'],[['q'],'','Questions'],[['Esc'],'','Exit']]],
    ['In the Day book',[[['t'],'','Add a task']]]];
  let kbox=null;
  const kclose=()=>{if(kbox)kbox.hidden=true};
  const kopen=()=>{
    if(!kbox){const st=document.createElement('style');
      st.textContent='#ddk{position:fixed;inset:0;z-index:90;background:rgba(15,20,25,.45);display:flex;justify-content:center;align-items:flex-start;padding:8vh 16px 0;font-family:var(--ui,system-ui,sans-serif)}#ddk[hidden]{display:none}'
      +'#ddk .k-b{width:min(640px,100%);max-height:80vh;overflow-y:auto;background:var(--sheet,var(--panel,#fff));color:var(--ink,#1D232B);border:1px solid var(--line,#D9DDE3);border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.35);padding:20px 24px 16px}'
      +'#ddk h2{margin:0 0 4px;font:600 22px var(--display,var(--card,Georgia,serif))}#ddk h3{margin:18px 0 6px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted,#5E6672)}'
      +'#ddk .k-r{display:flex;gap:16px;align-items:baseline;padding:7px 0;border-top:1px solid var(--line,#D9DDE3);font-size:14px}#ddk .k-r span{color:var(--muted,#5E6672);flex:1}'
      +'#ddk kbd{font:600 12px ui-monospace,Menlo,Consolas,monospace;padding:2px 7px;border-radius:6px;border:1px solid var(--line,#D9DDE3);border-bottom-width:2px;background:var(--paper,#F2F3F5);white-space:nowrap}#ddk .k-k{min-width:190px;display:flex;gap:4px;flex-wrap:wrap}#ddk .k-x{font-size:12px;color:var(--muted,#5E6672);margin:14px 0 0}';
      document.head.append(st);
      kbox=document.createElement('div');kbox.id='ddk';kbox.hidden=true;
      kbox.innerHTML='<div class="k-b" role="dialog" aria-label="Keyboard shortcuts"><h2>Keyboard shortcuts</h2>'+KEYS.map(([g,rows])=>'<h3>'+g+'</h3>'+rows.map(([ks,sep,d])=>'<div class="k-r"><div class="k-k">'+ks.map((x,i)=>(i?'<em style="font-style:normal;color:var(--muted,#5E6672);align-self:center">'+sep+'</em>':'')+'<kbd>'+esc(x)+'</kbd>').join('')+'</div><span>'+esc(d)+'</span></div>').join('')).join('')+'<p class="k-x">Shortcuts are off while you are typing in a box.</p></div>';
      document.body.append(kbox);kbox.addEventListener('mousedown',e=>{if(e.target===kbox)kclose()})}
    kbox.hidden=false};
  window.DDKeys={open:kopen,close:kclose};
  let chord=0;
  const gkeys=()=>{window.addEventListener('keydown',e=>{
    const t=e.target,typing=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if(e.key==='Escape'&&kbox&&!kbox.hidden){kclose();return}
    if(typing||e.ctrlKey||e.metaKey||e.altKey)return;
    const pres=document.getElementById('pres');if(pres&&!pres.hidden)return;
    if(chord&&Date.now()-chord<1500){chord=0;const g=GO[e.key.toLowerCase()];if(g){e.preventDefault();e.stopPropagation();location.href=base+(HREF[g[0]]||'#');return}}
    chord=0;
    if(e.key==='?'||(e.key==='/'&&e.shiftKey)){e.preventDefault();kbox&&!kbox.hidden?kclose():kopen()}
    else if(e.key==='g'&&!e.repeat){chord=Date.now();e.stopPropagation()}
  },true)};
  window.DDNav={set(mode){
    const b=document.body;
    if(!mode){if(nav)nav.hidden=true;b.classList.remove('dd-full','dd-rail');return}
    css();keys();gkeys2();
    if(!nav){nav=document.createElement('aside');nav.id='ddnav';nav.setAttribute('aria-label','Site');
      nav.innerHTML='<a class="dd-logo" href="'+base+'#" title="Dorey Desk"><img src="'+base+'assets/icons/icon.svg" alt="" width="28" height="28"><span>Dorey Desk</span></a><nav>'
        +ICONS.map(([t,k,ic])=>'<a href="'+(k==='search'||k==='keys'?'#':base+HREF[k])+'" data-k="'+k+'" title="'+t+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ic+'</svg><span>'+t+'</span></a>').join('')
        +'</nav><div class="dfolder" id="dFolder"></div>';
      b.prepend(nav)}
    nav.hidden=false;nav.className=mode;b.classList.toggle('dd-full',mode==='full');b.classList.toggle('dd-rail',mode==='rail');
    nav.querySelector('[data-k=search]').onclick=e=>{e.preventDefault();window.DDSearch.open()};
    nav.querySelector('[data-k=keys]').onclick=e=>{e.preventDefault();window.DDKeys.open()};
    const k=here();nav.querySelectorAll('nav a').forEach(a=>a.dataset.k===k&&k!=='search'&&k!=='keys'?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}};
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
