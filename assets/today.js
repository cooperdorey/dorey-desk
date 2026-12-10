/* Dorey Desk start page: today's periods and tasks, read from the Day book files in the user's folder.
   Read-only. The folder is chosen with the File System Access API; only the folder *handle* (a permission token, no data) is kept in this
   browser's IndexedDB so one click reconnects it next visit. Nothing from the files is stored. Student data is never read here. */
(function(){
  const F=window.DDFolder;
  const getH=()=>F.get(), setH=h=>F.set(h), clearH=()=>F.forget();
  const pad=n=>String(n).padStart(2,'0');
  const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
  const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
  const mondayOf=s=>{const d=parse(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return ymd(d)};
  const yes=v=>/^(y|yes|1|true)/i.test(v||'');
  function parseCSV(t){
    t=String(t||'').replace(/^﻿/,'');const out=[];let row=[],f='',q=false;
    for(let i=0;i<t.length;i++){const c=t[i];
      if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
      else if(c==='"')q=true;else if(c===','){row.push(f);f=''}
      else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);f='';out.push(row);row=[]}else f+=c}
    if(f!==''||row.length){row.push(f);out.push(row)}
    const rows=out.filter(r=>r.length>1||(r.length===1&&r[0].trim()!==''));if(!rows.length)return[];
    const head=rows[0].map(h=>h.trim().toLowerCase());
    return rows.slice(1).map(r=>{const o={};head.forEach((h,i)=>o[h]=(r[i]==null?'':r[i]).trim());return o});
  }
  async function read(dir,name){try{return await (await (await dir.getFileHandle(name)).getFile()).text()}catch(e){return ''}}
  async function perm(h,ask){
    if(!h)return false;const o={mode:'readwrite'};
    if((await h.queryPermission(o))==='granted')return true;
    return ask?(await h.requestPermission(o))==='granted':false;
  }
  function settingsOf(rows){
    const s={cycle:1,weekA:'',tt:{},terms:[{},{},{},{}],off:[],bells:{mon:[],other:[]}};
    rows.forEach(r=>{let m;
      if(r.key==='cycle')s.cycle=+r.value===2?2:1;if(r.key==='weekA')s.weekA=r.value;
      if((m=/^tt-([AB])-([1-5])-([1-5])$/.exec(r.key))&&r.value){const [c,l]=r.value.split('|');s.tt[m[1]+'-'+m[2]+'-'+m[3]]={course:c||'',label:l||''}}
      if((m=/^term-([1-4])-(start|end)$/.exec(r.key)))s.terms[+m[1]-1][m[2]]=r.value;
      if(r.key==='off'&&r.value){const [a,b]=r.value.split('|');if(a)s.off.push({start:a,end:b||''})}
      if((m=/^bell-(mon|other)-([1-5])$/.exec(r.key))){const t=r.value.split('-');s.bells[m[1]][+m[2]-1]=[t[0]||'',t[1]||'']}});
    return s;
  }
  async function load(dir,forDate){
    const [dayT,setT,taskT,planT,evT,clsT,absT,bwT]=await Promise.all([read(dir,'daybook.csv'),read(dir,'daybook-settings.csv'),read(dir,'daybook-tasks.csv'),read(dir,'daybook-plan.csv'),read(dir,'daybook-events.csv'),read(dir,'classes.csv'),read(dir,'absences.csv'),read(dir,'bookwork.csv')]);
    const S=settingsOf(parseCSV(setT));
    if(!S.terms.some(t=>t.start&&t.end)){ // same fallback as the Day book: the official NSW dates
      try{const N=await (await fetch('classroom/nsw-terms.json')).json(),now=ymd(new Date()),ys=Object.keys(N.years).sort(),y=ys.find(k=>N.years[k].terms[3][1]>=now)||ys[ys.length-1];
        if(y){S.terms=N.years[y].terms.map(t=>({start:t[0],end:t[1]}));S.off=S.off.concat(N.years[y].off.map(o=>({start:o.start,end:o.end})))}}catch(e){}}
    const inTerm=d=>S.terms.some(t=>t.start&&t.end&&t.start<=d&&d<=t.end), off=d=>S.off.some(o=>o.start<=d&&d<=(o.end||o.start));
    const today=ymd(new Date());let date=forDate||today,g=parse(date).getDay();if(!forDate){if(g===6)date=addDays(date,2);if(g===0)date=addDays(date,1)}
    const wl=d=>{if(S.cycle!==2||!S.weekA)return 'A';const w=Math.round((parse(mondayOf(d))-parse(mondayOf(S.weekA)))/604800000);return ((w%2)+2)%2===0?'A':'B'};
    const dayRows=parseCSV(dayT);
    const periodsFor=date=>{
      const dow=(parse(date).getDay()+6)%7+1,bells=S.bells[parse(date).getDay()===1?'mon':'other'];
    const rows=dayRows.filter(r=>r.date===date&&/^[1-5]$/.test(r.period));
    const periods=[];
    for(let i=0;i<5;i++){
      const r=rows.find(x=>+x.period===i+1),b=bells[i]||['',''];
      let p={i:i+1,start:b[0]||'',end:b[1]||'',course:'',label:'',lessons:[],notes:'',skip:false};
      const tt=S.tt[wl(date)+'-'+dow+'-'+(i+1)];
      if(r&&(r.course||r.lesson||r.notes||yes(r.skip))){
        p.course=r.course;p.label=r.label;p.notes=r.notes;p.skip=yes(r.skip);
        if(r.code||r.lesson)p.lessons.push({code:r.code,title:r.lesson});
        try{JSON.parse(r.more||'[]').forEach(m=>p.lessons.push({code:m.code||'',title:m.title||''}))}catch(e){}
      }else if(tt&&tt.course&&inTerm(date)&&!off(date)){p.course=tt.course;p.label=tt.label}
      periods.push(p);
    }
      return periods;
    };
    const periods=periodsFor(date);
    // tasks the teacher has dropped into periods and breaks for this day (daybook-plan.csv: id, date, slot, start, span, task)
    const byId={};parseCSV(taskT).forEach((r,n)=>{if(r.title)byId[r.id||('t'+n)]={title:r.title,done:yes(r.done)}});
    const planned={};
    parseCSV(planT).filter(r=>r.date===date&&r.slot&&byId[r.task]).sort((x,y)=>(+x.start||0)-(+y.start||0)).forEach(r=>{(planned[r.slot]||(planned[r.slot]=[])).push({title:byId[r.task].title,done:byId[r.task].done,span:Math.max(1,+r.span||1)})});
    const open=parseCSV(taskT).filter(r=>r.title&&!yes(r.done)).map(r=>({title:r.title,due:/^\d{4}/.test(r.due)?r.due:'',start:/^\d{4}/.test(r.start)?r.start:'',pri:r.priority==='high'||yes(r.important)?'high':r.priority==='low'?'low':'normal',myday:/^\d{4}-/.test(r.myday)?r.myday:'',cat:r.category||'',remind:r.remind||''}));
    const tasks=open.filter(t=>(t.myday&&t.myday===date)||(t.due&&t.due<=date)||(t.start&&t.start<=date&&(!t.due||t.due>=date))).map(t=>Object.assign(t,{over:!!(t.due&&t.due<date)}));
    const rank={high:0,normal:1,low:2};
    tasks.sort((a,b)=>(b.over-a.over)||(rank[a.pri]-rank[b.pri])||String(a.due||'9').localeCompare(String(b.due||'9')));
    // the school week this day is in (Monday to Friday), a course per period, for the week strip
    const mon=mondayOf(date),week=[0,1,2,3,4].map(i=>{const d=addDays(mon,i);return {date:d,school:inTerm(d)&&!off(d),periods:periodsFor(d).map(p=>({course:p.skip?'':p.course,skip:p.skip}))}});
    // key dates (daybook-events.csv: id, date, end, title, category) from today to two weeks ahead
    const events=parseCSV(evT).filter(r=>r.title&&/^\d{4}-/.test(r.date)&&(r.end||r.date)>=today&&r.date<=addDays(today,14)).map(r=>({date:r.date,end:r.end||'',title:r.title,cat:r.category||''})).sort((x,y)=>x.date.localeCompare(y.date));
    const nowT=new Date(),nowS=ymd(nowT)+'T'+pad(nowT.getHours())+':'+pad(nowT.getMinutes());
    const reminders=open.filter(t=>t.remind&&t.remind<=nowS).length;
    const dueTomorrow=open.filter(t=>t.due===addDays(today,1)).length,overdue=open.filter(t=>t.due&&t.due<today).length,dueToday=open.filter(t=>t.due===today).length;
    // students of concern, read from the Class Tracker's files (in memory only): 8+ lessons of book work missing, or the fortnight's attendance under 80%
    let concern=null;
    if(clsT){
      const MISS=8,ATT=80,N=8,from=addDays(today,-13);
      const cl=parseCSV(clsT).filter(r=>r.id&&r.class&&!(r.left||'').trim()),bw=parseCSV(bwT),ab=parseCSV(absT);
      const ticked=new Set(bw.filter(r=>r.id&&r.lesson&&(r.done||'').trim()).map(r=>r.id+'|'+r.lesson));
      concern=[];
      [...new Set(cl.map(r=>r.class))].forEach(c=>{
        const sts=cl.filter(r=>r.class===c),ids=new Set(sts.map(r=>r.id)),active=new Set();
        ticked.forEach(k=>{const i=k.indexOf('|');if(ids.has(k.slice(0,i)))active.add(k.slice(i+1))});
        sts.forEach(st=>{
          const owed=[...active].filter(l=>!ticked.has(st.id+'|'+l)).length;
          const away=new Set(ab.filter(r=>r.id===st.id&&r.class===c&&r.date>=from&&r.date<=today).map(r=>r.date+'|'+r.period)).size;
          const pct=Math.max(0,Math.round((1-away/N)*100)),why=[];
          if(owed>=MISS)why.push(owed+' lessons missing');
          if(pct<ATT)why.push('Attendance '+pct+'%');
          if(why.length)concern.push({name:(st.last&&st.first)?st.last+', '+st.first:(st.name||st.id),cls:c,why,n:why.length,owed,pct});
        });
      });
      concern.sort((a,b)=>b.n-a.n||b.owed-a.owed||a.pct-b.pct);
    }
    return {date,today,isToday:date===today,school:inTerm(date)&&!off(date),periods,tasks,planned,openCount:open.length,week,events,reminders,dueTomorrow,overdue,dueToday,concern};
  }
  window.DDToday={getH,setH,clearH,perm,load,
    async connect(force){return F.pick({force})},
    supported:F.supported};
})();
