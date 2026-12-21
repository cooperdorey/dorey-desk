/* Dorey Desk: CSV reading and writing shared by the Class Tracker, Day book and Historic data pages.
   parseCSV(text) -> {head, rows}: head is the lower-cased column names, each row an object keyed by them (cells trimmed).
   toCSV(cols, rows) -> text with CRLF line ends, quoting only the cells that need it. */
function parseCSV(t){
  t=String(t||'').replace(/^\ufeff/,'');
  const out=[];let row=[],f='',q=false;
  for(let i=0;i<t.length;i++){
    const c=t[i];
    if(q){ if(c==='"'){ if(t[i+1]==='"'){f+='"';i++} else q=false } else f+=c }
    else if(c==='"') q=true;
    else if(c===','){row.push(f);f=''}
    else if(c==='\n'||c==='\r'){ if(c==='\r'&&t[i+1]==='\n')i++; row.push(f);f='';out.push(row);row=[] }
    else f+=c;
  }
  if(f!==''||row.length){row.push(f);out.push(row)}
  const rows=out.filter(r=>r.length>1||(r.length===1&&r[0].trim()!==''));
  if(!rows.length) return {head:[],rows:[]};
  const head=rows[0].map(h=>h.trim().toLowerCase());
  return {head,rows:rows.slice(1).map(r=>{const o={};head.forEach((h,i)=>o[h]=(r[i]==null?'':r[i]).trim());return o})};
}
function toCSV(cols,rows){
  const cell=v=>{v=String(v==null?'':v);return /[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  return [cols.join(',')].concat(rows.map(r=>cols.map(c=>cell(r[c])).join(','))).join('\r\n')+'\r\n';
}
