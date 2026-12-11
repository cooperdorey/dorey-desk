/* Dorey Desk: one school folder for the whole site.
   Choose it once (start page, Day book or Class Tracker); its handle (a permission token, no files, no student data) is kept in this
   browser's IndexedDB, so every page that works on the folder opens it with one click (or automatically, where the browser still allows it). */
(function(){
  const DB='dd-home',ST='kv';
  const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  const kv=async(mode,fn)=>{const db=await idb();return new Promise((res,rej)=>{const t=db.transaction(ST,mode),s=t.objectStore(ST),q=fn(s);t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
  const o={mode:'readwrite'};

  /* ---------- Google Drive: the same folder, kept in Drive, for browsers that can't open a local folder (phones) ----------
     Looks like a File System Access directory (getFileHandle / getFile / createWritable), so every page works unchanged.
     Only the folder's id and the (public) OAuth client id are kept in this browser; the access token stays in memory; file text is never stored.
     A save only uploads a file whose text changed, and refuses if the file was changed on another device since it was read. */
  const LS={get:k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}},set:(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}}};
  const CLIENT_ID='';   // optional: put the OAuth client id here to skip the first-time prompt
  const SCOPE='https://www.googleapis.com/auth/drive';
  let tok='',tokExp=0,gisP=null,tc=null;
  const loadGIS=()=>gisP||(gisP=new Promise((res,rej)=>{
    if(window.google&&google.accounts&&google.accounts.oauth2)return res();
    const t=document.createElement('script');t.src='https://accounts.google.com/gsi/client';t.onload=()=>res();t.onerror=()=>{gisP=null;rej(new Error('Could not reach Google sign-in.'))};document.head.appendChild(t)}));
  const clientId=ask=>{let c=CLIENT_ID||LS.get('dd-gid');if(!c&&ask){c=(prompt('Paste your Google OAuth client ID (ends .apps.googleusercontent.com):')||'').trim();if(c)LS.set('dd-gid',c)}return c};
  const haveTok=()=>!!tok&&Date.now()<tokExp-60000;
  async function getToken(interactive){
    if(haveTok())return tok;
    if(!interactive)throw new Error('Not signed in to Google.');
    const c=clientId(interactive);if(!c)throw Object.assign(new Error('No Google client ID set.'),{name:'AbortError'});
    await loadGIS();
    return new Promise((res,rej)=>{
      tc=google.accounts.oauth2.initTokenClient({client_id:c,scope:SCOPE,callback:r=>{
        if(r.error){rej(Object.assign(new Error(r.error_description||r.error),{name:r.error==='access_denied'?'AbortError':'Error'}));return}
        tok=r.access_token;tokExp=Date.now()+(+r.expires_in||3600)*1000;res(tok)},
        error_callback:e=>rej(Object.assign(new Error(e&&e.message||'Sign-in was cancelled.'),{name:'AbortError'}))});
      tc.requestAccessToken({prompt:''});
    });
  }
  async function api(url,opt,retry){
    const t=await getToken(false).catch(()=>getToken(true));
    const r=await fetch(url,Object.assign({},opt,{headers:Object.assign({Authorization:'Bearer '+t},opt&&opt.headers)}));
    if(r.status===401&&!retry){tok='';return api(url,opt,true)}
    if(!r.ok){const m=await r.text().catch(()=>'');throw new Error('Google Drive said '+r.status+(m?': '+m.slice(0,160):''))}
    return r;
  }
  const API='https://www.googleapis.com/drive/v3/files';
  const qs=s=>String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  const notFound=n=>Object.assign(new DOMException(n+' not found','NotFoundError'));
  function makeDir(id,name){
    const cache={};
    const dir={kind:'directory',name:name||'Google Drive',drive:true,
      async queryPermission(){return haveTok()?'granted':'prompt'},
      async requestPermission(){try{await getToken(true);return 'granted'}catch(e){return 'denied'}},
      async getFileHandle(fname,o){
        if(cache[fname])return cache[fname];
        const r=await (await api(API+'?q='+encodeURIComponent("name='"+qs(fname)+"' and '"+id+"' in parents and trashed=false")+'&fields=files(id,name,modifiedTime)&pageSize=5&orderBy=modifiedTime desc')).json();
        let f=r.files&&r.files[0];
        if(!f&&!(o&&o.create))throw notFound(fname);
        const st={id:f?f.id:null,mod:f?f.modifiedTime:'',text:null};
        const h={kind:'file',name:fname,
          async getFile(){
            if(!st.id)return new File([''],fname);
            const m=await (await api(API+'/'+st.id+'?fields=modifiedTime')).json();st.mod=m.modifiedTime;
            const blob=await (await api(API+'/'+st.id+'?alt=media')).blob();
            const file=new File([blob],fname,{type:blob.type});
            if(/\.(csv|txt|json)$/i.test(fname))st.text=await blob.text();
            return file;
          },
          async createWritable(){
            let data='';
            return {async write(d){data=d},
              async close(){
                const isText=typeof data==='string';
                if(isText&&st.text!==null&&data===st.text)return;      // unchanged: leave the file (and other devices' edits) alone
                if(st.id){const m=await (await api(API+'/'+st.id+'?fields=modifiedTime')).json();
                  if(st.mod&&m.modifiedTime!==st.mod)throw new Error(fname+' was changed on another device. Reload the folder, then make your change again.')}
                else{const c=await (await api(API+'?fields=id,modifiedTime',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:fname,parents:[id]})})).json();st.id=c.id}
                const type=isText?'text/csv':(data&&data.type)||'application/octet-stream';
                const u=await (await api('https://www.googleapis.com/upload/drive/v3/files/'+st.id+'?uploadType=media&fields=modifiedTime',{method:'PATCH',headers:{'Content-Type':type},body:data})).json();
                st.mod=u.modifiedTime;if(isText)st.text=data;
              }};
          }};
        cache[fname]=h;return h;
      }};
    return dir;
  }
  const folderId=v=>{v=(v||'').trim();const m=/\/folders\/([\w-]{10,})/.exec(v)||/[?&]id=([\w-]{10,})/.exec(v);return m?m[1]:(/^[\w-]{10,}$/.test(v)?v:'')};
  async function driveDir(opt){
    opt=opt||{};let id=opt.force?'':LS.get('dd-gdir');
    if(!id){
      if(opt.quiet)return null;
      id=folderId(prompt('Paste the link to your school folder in Google Drive (open the folder, then copy its address):'));
      if(!id)throw Object.assign(new Error('That doesn’t look like a Drive folder link.'),{name:'AbortError'});
      LS.set('dd-gdir',id);
    }
    if(!haveTok()){if(opt.quiet)return null;await getToken(true)}
    let name='Google Drive';
    try{name=(await (await api(API+'/'+id+'?fields=name')).json()).name||name}catch(e){LS.set('dd-gdir','');throw e}
    return makeDir(id,name);
  }
  const F={
    local:typeof window.showDirectoryPicker==='function',
    supported:true,
    src:()=>F.local?(LS.get('dd-src')==='drive'?'drive':'local'):'drive',
    setSrc:v=>LS.set('dd-src',v==='drive'?'drive':''),
    get:()=>F.src()==='drive'?F.driveGet():kv('readonly',s=>s.get('dir')).catch(()=>null),
    driveGet:async()=>{const id=LS.get('dd-gdir');return id?makeDir(id,'Google Drive'):null},
    set:h=>kv('readwrite',s=>s.put(h,'dir')).catch(()=>{}),
    forget:()=>kv('readwrite',s=>s.delete('dir')).catch(()=>{}),
    async granted(h){try{return !!h&&(await h.queryPermission(o))==='granted'}catch(e){return false}},
    /* the folder to work in. quiet: only if it can be opened without asking (page load). force: choose a different folder. */
    async pick(opt){
      opt=opt||{};
      if(F.src()==='drive')return driveDir(opt);
      let h=opt.force?null:await F.get();
      if(h){
        if(await F.granted(h))return h;
        if(!opt.quiet){try{if((await h.requestPermission(o))==='granted')return h}catch(e){}}
        else return null;
      }
      if(opt.quiet)return null;
      h=await window.showDirectoryPicker(o);await F.set(h);return h;
    },
    /* on page load: open the remembered folder if the browser lets us without a click */
    async auto(fn){if(F.src()==='drive'){if(haveTok()&&LS.get('dd-gdir'))fn();return}try{const h=await F.get();if(h&&await F.granted(h))fn()}catch(e){}},
    /* a small "Change folder" button beside the page's Open folder button */
    addChange(btn,fn){
      if(!btn)return;
      const mk=(label,title,on)=>{const b=document.createElement('button');b.type='button';b.className=btn.className.replace(/\bsolid\b/,'').trim();b.textContent=label;b.title=title;b.onclick=on;return b};
      const drive=F.src()==='drive';
      const bs=[];
      if(F.local||drive)bs.push(mk('Change folder','Choose a different school folder for the whole site',()=>fn(true)));
      if(F.local)bs.push(mk(drive?'Use this computer’s folder':'Use Google Drive',drive?'Switch back to a folder on this computer':'Open the same folder from Google Drive',()=>{F.setSrc(drive?'local':'drive');fn(true)}));
      let at=btn;bs.forEach(b=>{at.after(b);at=b});
    }
  };
  window.DDFolder=F;
})();
