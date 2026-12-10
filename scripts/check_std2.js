#!/usr/bin/env node
// Checks the Standard 2 homework question bank without a browser:  node scripts/check_std1.js [--seeds N] [--show lessonId]
//  - every lesson's generator, on many seeds: maths parses in KaTeX, no NaN / undefined / "+ -" / "1x", marks are 1-3,
//    and the question's own chk() (an independent recomputation) passes where it supplies one
//  - every lesson gives a reasonable variety of different questions
//  - sheet codes round-trip and cannot be mistaken for an Advanced LSQ code
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),gen=path.join(root,'generators');
const katex=require(path.join(root,'assets/vendor/katex.min.js'));
const SEEDS=+(process.argv.includes('--seeds')?process.argv[process.argv.indexOf('--seeds')+1]:300);
const SHOW=process.argv.includes('--show')?process.argv[process.argv.indexOf('--show')+1]:null;

// engine.js and std2-bank.js share the global scope on the page, so run them as one script
const src=['engine.js','std2-bank.js','std2-hsc.js'].map(f=>fs.readFileSync(path.join(gen,f),'utf8')).join('\n');
const api=vm.runInNewContext(src+'\n({S2,makeRng})',{});
const {S2,makeRng}=api;

let bad=0;const fail=(where,msg)=>{bad++;if(bad<=40)console.log('FAIL',where,'-',msg)};
const BAD=/NaN|undefined|Infinity|\+ -|- -|\+ \+|(^|[^\d.\w])1x|\(\)|\\left\(\\right\)|,\s*,|\.\./;
// split a string the way KaTeX auto-render does ($$…$$ and $…$, a backslash skips the next character, so \$ inside maths is a dollar sign)
function scan(s){const maths=[];let text='',i=0;
 while(i<s.length){
  if(s[i]==='$'){const disp=s[i+1]==='$',open=disp?2:1;let j=i+open,found=-1;
   while(j<s.length){if(s[j]==='\\'){j+=2;continue}
    if(disp?(s[j]==='$'&&s[j+1]==='$'):s[j]==='$'){found=j;break}j++}
   if(found<0){text+=s.slice(i);break}
   maths.push(s.slice(i+open,found));i=found+open;text+=' ';continue}
  text+=s[i];i++}
 return{maths,text}}
function checkText(where,Q){const parts=[Q.q,...(Q.sol||[]),Q.ans];
 parts.forEach((s,i)=>{if(typeof s!=='string'||!s.trim())return fail(where,'empty text '+i);
  if(BAD.test(s))fail(where,'pattern in: '+s.slice(0,200));
  const {maths,text}=scan(s);
  // a $ left over outside maths would start a stray maths block
  if(/\$/.test(text))fail(where,'stray $ outside maths: '+s.slice(0,160));
  if(maths.some(m=>!m.trim()))fail(where,'empty maths in: '+s.slice(0,160));
  maths.forEach(m=>{try{katex.renderToString(m,{throwOnError:true,output:'mathml'})}catch(e){fail(where,'KaTeX: '+e.message.slice(0,100)+' in '+m.slice(0,100))}})})}

let total=0;
const figs={};
// a diagram is an inline SVG with finite numbers, no stray $ (it sits inside the question), and every coordinate inside its own box
function checkFig(w,f){
 if(typeof f!=='string'||!/^<svg [^>]*viewBox="0 0 (\d+) (\d+)"/.test(f)||!/<\/svg>$/.test(f))return fail(w,'figure is not a complete svg');
 if(BAD.test(f.replace(/\.\./g,'')))fail(w,'bad pattern in figure: '+(f.match(BAD)||[''])[0]);
 if(/\$/.test(f))fail(w,'figure contains a $');
 const m=f.match(/viewBox="0 0 (\d+) (\d+)"/),W=+m[1],H=+m[2];
 for(const mm of f.matchAll(/\b(x1|x2|cx|x)="(-?[\d.]+)"/g))if(+mm[2]<0||+mm[2]>W)fail(w,`figure x=${mm[2]} outside 0..${W}`);
 for(const mm of f.matchAll(/\b(y1|y2|cy|y)="(-?[\d.]+)"/g))if(+mm[2]<0||+mm[2]>H)fail(w,`figure y=${mm[2]} outside 0..${H}`);
 for(const mm of f.matchAll(/points="([^"]+)"/g))for(const pr of mm[1].trim().split(/\s+/)){const [x,y]=pr.split(',').map(Number);if(!(x>=0&&x<=W&&y>=0&&y<=H))fail(w,'figure point '+pr+' outside the box')}
}
for(const L of [...Object.values(S2.LESSONS),...Object.values(S2.HELD_LESSONS)]){
 const seen=new Set();
 for(let s=0;s<SEEDS;s++){
  let Q;try{Q=L.gen(makeRng(L.id+s))}catch(e){fail('lesson '+L.id,'seed '+s+' threw '+e.message);break}
  const w=`${L.id} seed ${s}`;total++;
  if(!(Q.marks>=1&&Q.marks<=3))fail(w,'marks '+Q.marks);
  if(!Array.isArray(Q.sol)||!Q.sol.length)fail(w,'no solution lines');
  checkText(w,Q);
  if(Q.chk&&!Q.chk())fail(w,'its own check failed: '+Q.q.slice(0,160));
  if(Q.fig!=null){figs[L.id]=(figs[L.id]||0)+1;checkFig(w,Q.fig)}
  seen.add(Q.q+(Q.fig||''));
  if(SHOW===L.id&&s<(+process.env.N||8))console.log('\n'+Q.q+'\n  '+Q.sol.join('\n  ')+'\n  => '+Q.ans+'   ['+Q.marks+']')}
 const variety=seen.size/SEEDS;
 if(seen.size<Math.min(SEEDS,40)*0.5)fail('lesson '+L.id,`only ${seen.size} different questions in ${SEEDS} seeds`);
 if(!SHOW)console.log(`${L.id.padEnd(14)} ${String(seen.size).padStart(4)} different in ${SEEDS}`)}
if(!SHOW)console.log('\nfigures per lesson: '+Object.entries(figs).map(([k,v])=>k+' '+v).join(', '));
console.log(`\n${Object.keys(S2.LESSONS).length} lessons, ${total} questions checked`);

// ---- sheet codes ----
const all=S2.DESK_ORDER;
if(all.some(id=>!S2.CODE_ORDER.includes(id)))fail('codes','a lesson is missing from CODE_ORDER');
if(new Set(S2.CODE_ORDER).size!==S2.CODE_ORDER.length)fail('codes','CODE_ORDER lists a lesson twice');
if(S2.CODE_ORDER.some(id=>!S2.LESSONS[id]&&!S2.HELD_LESSONS[id]))fail('codes','CODE_ORDER names a lesson that does not exist');
for(const pick of [all,[all[0]],[all[5],all[12],all[20]],all.filter((_,k)=>k%3===0)]){
 const code=S2.hwCode('abc12',20,['mix','as','new','off'][pick.length%4],pick,pick.slice(0,3)),back=S2.readHwCode(code);
 if(!back||back.seed!=='abc12'||back.marks!==20||back.mode!==['mix','as','new','off'][pick.length%4]||back.ids.join()!==S2.DESK_ORDER.filter(x=>pick.includes(x)).join())fail('codes','round trip '+code)}
if(S2.readHwCode('abc.20.s1.3.1'))fail('codes','a Standard 1 style code was accepted');

// ---- HSC bank ----
{const E=[];for(const L of Object.values(S2.LESSONS))(L.hsc||[]).forEach(e=>E.push(e));
 const ids=new Set();let ngen=0;
 for(const e of E){if(ids.has(e.id))fail('hsc '+e.id,'duplicate id');ids.add(e.id);
  checkText('hsc '+e.id+' as set',{q:e.q,sol:e.sol,ans:e.ans});
  if(e.gen){const seen=new Set();for(let s=0;s<SEEDS;s++){let Q;try{Q=e.gen(makeRng('h'+e.id+s))}catch(x){fail('hsc '+e.id,'gen threw '+x.message);break}
   checkText('hsc '+e.id+' new',Q);if(Q.chk&&!Q.chk())fail('hsc '+e.id,'chk failed: '+Q.q);if(Q.q===e.q)fail('hsc '+e.id,'new numbers equal the original');seen.add(Q.q);ngen++}
   if(seen.size<3)fail('hsc '+e.id,'only '+seen.size+' variants')}}
 console.log(`\n${E.length} HSC entries, ${ngen} new-number questions checked`)}

// ---- whole sheets: marks fit the target, no repeats, at most two 1-mark parts, easier first ----
for(let s=0;s<200;s++){const ids=all.filter((_,k)=>(k+s)%2===0||k%5===0),tg=12+s%14,mode=['mix','as','new','off'][s%4],set=S2.buildHomeworkSet(ids,tg,'t'+s,mode),tot=set.reduce((a,Q)=>a+Q.marks,0);
 if(tot>tg)fail('sheet '+s,`${tot} marks for a target of ${tg}`);
 if(tot<tg-3)fail('sheet '+s,`only ${tot} of ${tg} marks`);
 if(new Set(set.map(Q=>Q.q+(Q.fig||''))).size!==set.length)fail('sheet '+s,'a repeated part');
 if(set.filter(Q=>Q.marks===1).length>2&&ids.some(id=>S2.LESSONS[id].marks>1))fail('sheet '+s,'more than two 1-mark parts');
 for(let k=1;k<set.length;k++)if(set[k].marks<set[k-1].marks)fail('sheet '+s,'not ordered by marks')}

console.log(bad?`\n${bad} problem${bad>1?'s':''}`:'\nAll checks passed');process.exit(bad?1:0);
