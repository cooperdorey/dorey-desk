/* Dorey Desk: one school folder for the whole site.
   Choose it once (start page, Day book or Class Tracker); its handle (a permission token, no files, no student data) is kept in this
   browser's IndexedDB, so every page that works on the folder opens it with one click (or automatically, where the browser still allows it). */
(function(){
  const DB='dd-home',ST='kv';
  const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  const kv=async(mode,fn)=>{const db=await idb();return new Promise((res,rej)=>{const t=db.transaction(ST,mode),s=t.objectStore(ST),q=fn(s);t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
  const o={mode:'readwrite'};
  const F={
    supported:typeof window.showDirectoryPicker==='function',
    get:()=>kv('readonly',s=>s.get('dir')).catch(()=>null),
    set:h=>kv('readwrite',s=>s.put(h,'dir')).catch(()=>{}),
    forget:()=>kv('readwrite',s=>s.delete('dir')).catch(()=>{}),
    async granted(h){try{return !!h&&(await h.queryPermission(o))==='granted'}catch(e){return false}},
    /* the folder to work in. quiet: only if it can be opened without asking (page load). force: choose a different folder. */
    async pick(opt){
      opt=opt||{};let h=opt.force?null:await F.get();
      if(h){
        if(await F.granted(h))return h;
        if(!opt.quiet){try{if((await h.requestPermission(o))==='granted')return h}catch(e){}}
        else return null;
      }
      if(opt.quiet)return null;
      h=await window.showDirectoryPicker(o);await F.set(h);return h;
    },
    /* on page load: open the remembered folder if the browser lets us without a click */
    async auto(fn){try{const h=await F.get();if(h&&await F.granted(h))fn()}catch(e){}},
    /* a small "Change folder" button beside the page's Open folder button */
    addChange(btn,fn){if(!btn||!F.supported)return;const b=document.createElement('button');b.type='button';b.className=btn.className.replace(/\bsolid\b/,'').trim();b.textContent='Change folder';b.title='Choose a different school folder for the whole site';b.onclick=()=>fn(true);btn.after(b)}
  };
  window.DDFolder=F;
})();
