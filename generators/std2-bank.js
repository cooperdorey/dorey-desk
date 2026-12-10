// Question bank for the Year 12 Mathematics Standard 2 homework generator (homework-std2.html).
// Loads after engine.js and borrows only its makeRng and gcd. Everything else lives inside S2,
// so none of the Advanced names (TOPICS, LESSONS, CODE_ORDER …) are touched.
// Each lesson's gen(R) returns {q, sol:[…], ans, marks} (and sometimes chk(), a check the test script runs, and fig, an inline SVG).
// Money is always inside maths (\$) because a bare $ starts maths.
// Table factors (annuities, loan repayments) are worked out here and printed in the question, as the HSC paper does.
const S2=(()=>{
const COURSE='Year 12 Standard 2';

// ================= HELPERS =================
const thou=s=>s.replace(/\B(?=(\d{3})+(?!\d))/g,'\\,');
const N=x=>{let s=String(Number(Number(x).toFixed(6)));const neg=s[0]==='-';if(neg)s=s.slice(1);let [i,f]=s.split('.');if(i.length>=5)i=thou(i);return(neg?'-':'')+i+(f?'.'+f:'')};
const D=(x,d)=>{const [i0,f]=Number(x).toFixed(d).split('.');const i=i0.length>=5?thou(i0):i0;return i+(f?'.'+f:'')};
const money=(x,force)=>{const c=Math.round(x*100),dol=Math.floor(c/100),ce=c%100;let i=String(dol);if(i.length>=5)i=thou(i);return'\\$'+i+((force||ce)?'.'+String(ce).padStart(2,'0'):'')};
const r2=x=>Math.round(x*100)/100;
const dpOK=(x,d)=>Math.abs(x*10**d-Math.round(x*10**d))<1e-7;
const tie=(x,d)=>{const y=x*10**d;return Math.abs(y-Math.floor(y)-0.5)<1e-3};
const G=g=>R=>{for(let i=0;i<400;i++){const q=g(R);if(q)return q}throw Error('no question made')};
const pc=x=>`${N(x)}\\%`;
const ang=d=>`${N(d)}^{\\circ}`;
const rad=Math.PI/180,sin=d=>Math.sin(d*rad),cos=d=>Math.cos(d*rad),tan=d=>Math.tan(d*rad);
const asin=x=>Math.asin(x)/rad,acos=x=>Math.acos(x)/rad;
const ucase=s=>s.charAt(0).toUpperCase()+s.slice(1);
const NAMES=['Anna','Ben','Cara','Mia','Jack','Zoe','Sam','Ella','Noah','Liam','Ava','Eli','Ruby','Tom','Ivy','Max','Lily','Dan'];
const PR=[1000,1500,2000,2500,3000,4000,5000,6000,8000,10000,12000,15000,20000,25000,30000,40000,50000];
// y = mx + c written out
const lin=(m,c)=>{let s='y = ';if(m===1)s+='x';else if(m===-1)s+='-x';else s+=m+'x';if(c>0)s+=' + '+c;else if(c<0)s+=' - '+(-c);return s};
const cx=k=>k===1?'x':k===-1?'-x':k+'x';
const quad=(b,c)=>`x^{2} ${b<0?'-':'+'} ${Math.abs(b)===1?'':Math.abs(b)}x ${c<0?'-':'+'} ${Math.abs(c)}`;
const lim=(a,b)=>{let s='';if(a===1)s+='x';else if(a===-1)s+='-x';else s+=a+'x';if(b>0)s+=' + '+(b===1?'':b)+'y';else s+=' - '+(b===-1?'':-b)+'y';return s};

// ================= DIAGRAMS: inline SVG, marked "Not to scale" =================
const fx=n=>Math.round(n*10)/10;
const FTXT=(x,y,s,o={})=>`<text x="${fx(x)}" y="${fx(y)}" text-anchor="${o.a||'middle'}"${o.i?' font-style="italic"':''}${o.halo?' stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"':''}>${s}</text>`;
const FLN=(a,b,o='')=>`<line x1="${fx(a[0])}" y1="${fx(a[1])}" x2="${fx(b[0])}" y2="${fx(b[1])}" stroke="#000" stroke-width="1.4"${o}/>`;
const FSVG=(W,H,body,note='Not to scale')=>(W=Math.ceil(W),H=Math.ceil(H),`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(W*0.88)}" height="${Math.round(H*0.88)}" viewBox="0 0 ${W} ${H}" font-family="'Times New Roman',Times,serif" font-size="12" fill="#000" stroke-linecap="round">${body}${note?`<text x="${W-2}" y="${H-3}" text-anchor="end" font-size="8.5" fill="#777" font-family="Arial,sans-serif">${note}</text>`:''}</svg>`);
const fUnit=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/d,(b[1]-a[1])/d]};
const fAnchor=o=>o[0]>0.45?'start':o[0]<-0.45?'end':'middle';
const sideLab=(P,Q,T,s,halo)=>{if(s===''||s==null)return'';const m=[(P[0]+Q[0])/2,(P[1]+Q[1])/2],e=fUnit(P,Q);let o=[-e[1],e[0]];if(o[0]*(m[0]-T[0])+o[1]*(m[1]-T[1])<0)o=[-o[0],-o[1]];
 return FTXT(m[0]+o[0]*11,m[1]+o[1]*11+4+o[1]*6,s,{a:fAnchor(o),halo})};
const arcLab=(V,P1,P2,r,s,out)=>{const a1=Math.atan2(P1[1]-V[1],P1[0]-V[0]);let d=Math.atan2(P2[1]-V[1],P2[0]-V[0])-a1;
 while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
 const pt=a=>[V[0]+r*Math.cos(a),V[1]+r*Math.sin(a)],p=pt(a1),q=pt(a1+d),mid=a1+d/2,o=[Math.cos(mid),Math.sin(mid)];
 return `<path d="M${fx(p[0])} ${fx(p[1])} A${r} ${r} 0 0 ${d>0?1:0} ${fx(q[0])} ${fx(q[1])}" fill="none" stroke="#000" stroke-width="1.1"/>`+
  (()=>{if(!s)return'';const q=out&&Math.abs(d)<(out===true?0.5:out)?-1:1,k=q>0?r+5:r+6,oo=[o[0]*q,o[1]*q];return FTXT(V[0]+k*oo[0],V[1]+k*oo[1]+4+oo[1]*6,s,{a:fAnchor(oo),halo:true})})()};
// a triangle ABC drawn from its real sides (a = BC, b = CA, c = AB). L: {a,b,c} side labels, {A,B,C} angle labels (blank = none)
function triFig(a,b,c,L,flip){const cosA=(b*b+c*c-a*a)/(2*b*c),sinA=Math.sqrt(Math.max(0,1-cosA*cosA));
 const pts=[[0,0],[c,0],[b*cosA,b*sinA]],xs=pts.map(p=>p[0]),mn=Math.min(...xs),mxx=Math.max(...xs),h=b*sinA,s=Math.min(170/(mxx-mn),104/h),PX=40,PY=32,W=170+PX*2;
 const T=pts.map(p=>{let x=PX+(p[0]-mn)*s;if(flip)x=W-x;return[x,PY+104-p[1]*s]}),[A,B,C]=T,Gc=[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3];
 let t=`<polygon points="${A} ${B} ${C}" fill="none" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/>`;
 [[A,'A'],[B,'B'],[C,'C']].forEach(([P,n])=>{const u=fUnit(Gc,P);t+=FTXT(P[0]+u[0]*11,P[1]+u[1]*11+5,n,{i:true})});
 t+=sideLab(B,C,A,L.a)+sideLab(C,A,B,L.b)+sideLab(A,B,C,L.c);
 if(L.A)t+=arcLab(A,B,C,20,L.A,true);if(L.B)t+=arcLab(B,C,A,20,L.B,true);if(L.C)t+=arcLab(C,A,B,20,L.C,true);
 return FSVG(W,PY+104+36,t)}
// a weighted network on six fixed vertices (no crossing edges)
const NP={A:[34,86],B:[96,28],C:[96,144],D:[172,28],E:[172,144],F:[234,86]};
const NE=['AB','AC','BC','BD','CE','DE','DF','EF','BE'];
function netFig(es){let t='';es.forEach(([u,v])=>{t+=FLN(NP[u],NP[v])});
 es.forEach(([u,v,w])=>{const m=[(NP[u][0]+NP[v][0])/2,(NP[u][1]+NP[v][1])/2];t+=FTXT(m[0],m[1]+4,w,{halo:true})});
 Object.entries(NP).forEach(([n,p])=>{t+=`<circle cx="${p[0]}" cy="${p[1]}" r="10" fill="#fff" stroke="#000" stroke-width="1.4"/>`+FTXT(p[0],p[1]+4.5,n,{i:true})});
 return FSVG(268,176,t,'')}

// ================= TOPIC 1: ALGEBRA (TYPES OF RELATIONSHIPS) =================
const gSim=G(R=>{const v=R.int(0,3);
 if(v===0){const x0=R.int(-4,8),y0=R.int(-6,12),m1=R.nz(-4,5),m2=R.nz(-4,5);if(m1===m2)return null;const c1=y0-m1*x0,c2=y0-m2*x0;
  return{q:`Solve the simultaneous equations $${lin(m1,c1)}$ and $${lin(m2,c2)}$.`,marks:2,
   sol:[`Both equal $y$, so equate them: $${m1===1?'':m1===-1?'-':m1}x ${c1<0?'-':'+'} ${Math.abs(c1)} = ${m2===1?'':m2===-1?'-':m2}x ${c2<0?'-':'+'} ${Math.abs(c2)}$`,`$$${cx(m1-m2)} = ${N(c2-c1)}$$`,`$x = ${x0}$. Substitute: $y = ${m1}(${x0}) ${c1<0?'-':'+'} ${Math.abs(c1)} = ${y0}$`],ans:`$x = ${x0},\\ y = ${y0}$`,
   chk:()=>m1*x0+c1===y0&&m2*x0+c2===y0}}
 if(v===1){const h0=R.int(3,12),r1=R.pick([2,3,4,5,6,8]),r2_=R.pick([1,2,3,4,5,7]);if(r1===r2_)return null;const lo=Math.min(r1,r2_),hi=Math.max(r1,r2_),fHi=R.int(0,6)*5+5,fLo=fHi+(hi-lo)*h0,
   fA=r1<r2_?fLo:fHi,fB=r1<r2_?fHi:fLo,cost=fA+r1*h0,[p,q]=R.sample(['Tidy Hire','Quick Hire','Alpha Hire','Bay Hire','City Hire'],2);
  return{q:`${p} charges a fixed fee of ${'$'+money(fA)+'$'} plus ${'$'+money(r1)+'$'} per hour. ${q} charges a fixed fee of ${'$'+money(fB)+'$'} plus ${'$'+money(r2_)+'$'} per hour.<br>(a) Write an equation for the cost, $C$ dollars, of hiring from each company for $h$ hours.<br>(b) For how many hours is the cost the same, and what is that cost?`,marks:3,
   sol:[`(a) ${p}: $C = ${fA} + ${r1}h$ ${q}: $C = ${fB} + ${r2_}h$`,`(b) Equate: $${fA} + ${r1}h = ${fB} + ${r2_}h$`,`$$${N(Math.abs(fA-fB))} = ${N(Math.abs(r1-r2_))}h \\implies h = ${h0}$$`,`Cost: $C = ${fA} + ${r1} \\times ${h0} = ${money(cost)}$`],ans:`(a) $C = ${fA} + ${r1}h$ and $C = ${fB} + ${r2_}h$ (b) $${h0}$ hours, ${'$'+money(cost)+'$'}`,
   chk:()=>fA+r1*h0===fB+r2_*h0}}
 if(v===2){const x0=R.int(1,8),y0=R.int(-4,8),a=R.pick([1,2,3,4]),b=R.pick([1,2,3]),d=1,e=-R.pick([1,2,3,4]);if(a*e-b*d===0)return null;
  const c=a*x0+b*y0,f=d*x0+e*y0;
  return{q:`Solve the simultaneous equations $${lim(a,b)} = ${c}$ and $${lim(d,e)} = ${f}$.`,marks:2,
   sol:[`From the second equation, $x = ${f===0?'':f+' + '}${-e===1?'':-e}y$.`,`Substitute into the first equation and simplify: $${N(a*(-e)+b)}y = ${N(c-a*f)}$`,`So $y = ${y0}$. Then $x = ${f} + ${-e} \\times ${y0 < 0 ? '(' + y0 + ')' : y0} = ${x0}$.`],ans:`$x = ${x0},\\ y = ${y0}$`,
   chk:()=>a*x0+b*y0===c&&d*x0+e*y0===f}}
 const x0=R.int(20,150),p=R.pick([8,10,12,15,20,25]),vv=R.int(2,p-2),F=(p-vv)*x0,rev=p*x0;
 return{q:`A company makes mugs. The cost, $C$ dollars, of making $x$ mugs is $C = ${F} + ${vv}x$. Each mug is sold for ${'$'+money(p)+'$'}, so the revenue is $R = ${p}x$.<br>(a) How many mugs must be sold to break even?<br>(b) What is the revenue at the break-even point?`,marks:3,
  sol:[`(a) Break even when $R = C$: $${p}x = ${F} + ${vv}x$`,`$$${p-vv}x = ${F} \\implies x = ${x0}$$`,`(b) $R = ${p} \\times ${x0} = ${money(rev)}$`],ans:`(a) $${x0}$ mugs (b) ${'$'+money(rev)+'$'}`,chk:()=>p*x0===F+vv*x0}});

const gQuad=G(R=>{const v=R.int(0,3);
 if(v===0){const b=R.int(-8,8),c=R.int(-10,12),x=R.int(-4,6),y=x*x+b*x+c,e=`y = ${quad(b,c)}`;if(b===0)return null;
  return{q:`The graph of a parabola has equation $${e}$. Find the value of $y$ when $x = ${x}$.`,marks:1,sol:[`$y = (${x})^{2} ${b<0?'-':'+'} ${Math.abs(b)}(${x}) ${c<0?'-':'+'} ${Math.abs(c)} = ${y}$`],ans:`$y = ${y}$`}}
 if(v===1){let p=R.int(-6,6),q=R.int(-6,6);if(p===q||p===0||q===0)return null;if(p>q)[p,q]=[q,p];const b=-(p+q),c=p*q,e=`y = ${quad(b,c)}`;
  return{q:`Find the $x$-intercepts of the parabola $${e}$.`,marks:2,sol:[`Let $y = 0$: $${quad(b,c)} = 0$`,`Factorise: $(x ${-p<0?'-':'+'} ${Math.abs(p)})(x ${-q<0?'-':'+'} ${Math.abs(q)}) = 0$`],ans:`$x = ${p}$ and $x = ${q}$`,chk:()=>p*p+b*p+c===0&&q*q+b*q+c===0}}
 if(v===2){const h=R.int(-5,6),k=R.int(-9,9),b=-2*h,c=h*h+k;if(h===0)return null;const e=`y = ${quad(b,c)}`;
  return{q:`The parabola $${e}$ has a minimum turning point.<br>(a) Find the equation of its axis of symmetry.<br>(b) Find the coordinates of the turning point.`,marks:3,
   sol:[`(a) $x = -\\dfrac{b}{2a} = -\\dfrac{${b}}{2 \\times 1} = ${h}$`,`(b) At $x = ${h}$: $y = (${h})^{2} ${b<0?'-':'+'} ${Math.abs(b)}(${h}) ${c<0?'-':'+'} ${Math.abs(c)} = ${k}$`],ans:`(a) $x = ${h}$ (b) $(${h}, ${k})$`,chk:()=>h*h+b*h+c===k}}
 const t0=R.int(2,6),h0=R.pick([0,1,2,3]),vel=10*t0,H=h0+5*t0*t0;
 return{q:`A ball is thrown upwards. Its height above the ground, $h$ metres, after $t$ seconds is $h = ${h0===0?'':h0+' + '}${vel}t - 5t^{2}$.<br>(a) After how many seconds does the ball reach its greatest height?<br>(b) What is the greatest height?`,marks:3,
  sol:[`(a) The axis of symmetry gives the time: $t = -\\dfrac{${vel}}{2 \\times (-5)} = ${t0}$ seconds`,`(b) $h = ${h0===0?'':h0+' + '}${vel}(${t0}) - 5(${t0})^{2} = ${H}$ m`],ans:`(a) $${t0}$ seconds (b) $${H}$ m`,chk:()=>h0+vel*t0-5*t0*t0===H}});

const gExp=G(R=>{const v=R.int(0,3);
 if(v===0){const a=R.pick([2,3,4,5]),b=R.pick([2,3,4]),x=R.int(2,5),y=a*b**x;
  return{q:`The equation of an exponential graph is $y = ${a} \\times ${b}^{x}$. Find $y$ when $x = ${x}$.`,marks:1,sol:[`$y = ${a} \\times ${b}^{${x}} = ${a} \\times ${b**x} = ${y}$`],ans:`$y = ${y}$`}}
 if(v===1){const P=R.pick([2000,5000,8000,12000,20000,50000,80000]),r=R.pick([2,3,4,5,6,8]),t=R.int(2,8),V=P*(1+r/100)**t;if(tie(V,0))return null;const Vr=Math.round(V);
  return{q:`The population of a town is $${N(P)}$ and grows by $${pc(r)}$ each year. Using $P = P_0(1 + r)^{t}$, find the population after $${t}$ years, to the nearest whole number.`,marks:2,
   sol:[`$P_0 = ${N(P)}$, $r = ${N(r/100)}$, $t = ${t}$`,`$$P = ${N(P)} \\times (1 + ${N(r/100)})^{${t}} \\approx ${N(Vr)}$$`],ans:`$${N(Vr)}$`,chk:()=>Math.round(P*Math.pow(1+r/100,t))===Vr}}
 if(v===2){const M=R.pick([80,120,200,320,480,640,800]),hl=R.pick([2,3,4,5,6,8,10]),n=R.int(2,5),t=hl*n,A=M/2**n;if(!dpOK(A,3))return null;
  return{q:`The mass of a radioactive substance halves every $${hl}$ hours. The initial mass is $${M}$ g. Find the mass remaining after $${t}$ hours.`,marks:2,
   sol:[`Number of half-lives: $${t} \\div ${hl} = ${n}$`,`$$\\text{mass} = ${M} \\times \\left(\\dfrac{1}{2}\\right)^{${n}} = ${N(A)}\\text{ g}$$`],ans:`$${N(A)}$ g`,chk:()=>M/2**n===A}}
 const a=R.pick([2,3,4,5,10]),growth=R.next()<0.5,b=growth?R.pick([1.1,1.2,1.5,2,3]):R.pick([0.5,0.8,0.9,0.7,0.25]);
 return{q:`Consider the exponential equation $y = ${a}(${N(b)})^{x}$.<br>(a) State the $y$-intercept.<br>(b) Does the graph show exponential growth or decay?`,marks:2,
  sol:[`(a) When $x = 0$: $y = ${a} \\times ${N(b)}^{0} = ${a}$`,`(b) The base is $${N(b)}$, which is ${growth?'greater than 1':'between 0 and 1'}.`],ans:`(a) $${a}$ (b) ${growth?'Growth':'Decay'}`}});

const gRecip=G(R=>{const v=R.int(0,2);
 if(v===0){const k=R.pick([12,18,24,30,36,40,60]),dv=[1,2,3,4,5,6,8,10,12].filter(d=>k%d===0),x=R.pick(dv),y=k/x;
  return{q:`The graph of a hyperbola has equation $y = \\dfrac{${k}}{x}$. Find $y$ when $x = ${x}$.`,marks:1,sol:[`$y = \\dfrac{${k}}{${x}} = ${N(y)}$`],ans:`$y = ${N(y)}$`}}
 if(v===1){const x0=R.int(2,9),y0=R.int(2,10),k=x0*y0,dv=[1,2,3,4,5,6,8,10,12,15,20].filter(d=>k%d===0&&d!==x0),x1=R.pick(dv),y1=k/x1;
  return{q:`A hyperbola has equation $y = \\dfrac{k}{x}$ and passes through the point $(${x0}, ${y0})$.<br>(a) Find the value of $k$.<br>(b) Find $y$ when $x = ${x1}$.`,marks:2,
   sol:[`(a) $${y0} = \\dfrac{k}{${x0}}$, so $k = ${x0} \\times ${y0} = ${k}$`,`(b) $y = \\dfrac{${k}}{${x1}} = ${N(y1)}$`],ans:`(a) $k = ${k}$ (b) $y = ${N(y1)}$`,chk:()=>x0*y0===k&&x1*y1===k}}
 const n=R.pick([2,3,4,5,6]),d=R.pick([6,8,10,12,15,18]),m=R.pick([2,3,4,5,6,9,10,12]),k=n*d;if(m===n||k%m!==0)return null;const [p]=R.sample(NAMES,1);
 return{q:`${n} workers take $${d}$ days to paint a house. The number of days, $d$, is inversely proportional to the number of workers, $n$, so $d = \\dfrac{k}{n}$. How many days would $${m}$ workers take?`,marks:2,
  sol:[`$${d} = \\dfrac{k}{${n}}$, so $k = ${n} \\times ${d} = ${k}$`,`$d = \\dfrac{${k}}{${m}} = ${N(k/m)}$ days`],ans:`$${N(k/m)}$ days`,chk:()=>n*d===m*(k/m)}});

// ================= TOPIC 2: NON-RIGHT-ANGLED TRIGONOMETRY =================
const UN=['cm','m','km','mm'];
const triSides=(R)=>{for(let i=0;i<400;i++){const A=R.int(30,100),B=R.int(30,100),C=180-A-B;if(C<25||C>110)continue;return{A,B,C}}return{A:50,B:60,C:70}};
const gSine=G(R=>{const {A,B,C}=triSides(R),a=R.int(6,60),u=R.pick(UN),b=a*sin(B)/sin(A);if(tie(b,1)||b<1)return null;
 const c=a*sin(C)/sin(A),flip=R.next()<0.5;
 return{q:`In triangle $ABC$, $\\angle A = ${ang(A)}$, $\\angle B = ${ang(B)}$ and $BC = ${a}$ ${u}. Find the length of $CA$, correct to 1 decimal place.`,marks:2,
  fig:triFig(a,b,c,{a:`${a} ${u}`,b:'x',A:`${A}°`,B:`${B}°`},flip),
  sol:[`$CA$ is opposite $\\angle B$ and $BC$ is opposite $\\angle A$. Use the sine rule.`,`$$\\dfrac{x}{\\sin\\,${ang(B)}} = \\dfrac{${a}}{\\sin\\,${ang(A)}}$$`,`$$x = \\dfrac{${a} \\times \\sin\\,${ang(B)}}{\\sin\\,${ang(A)}} \\approx ${D(b,1)}\\text{ ${u}}$$`],ans:`$${D(b,1)}$ ${u}`,
  chk:()=>Math.abs(b/sin(B)-a/sin(A))<1e-9}});

const gSineAng=G(R=>{const A=R.int(35,110),a=R.int(10,60),b=R.int(5,a-1),s=b*sin(A)/a;if(s>=1)return null;const B=asin(s),C=180-A-B;if(C<12||tie(B,1)||B<10)return null;
 const c=Math.sqrt(a*a+b*b-2*a*b*cos(C)),u=R.pick(['cm','m','km']),flip=R.next()<0.5;
 return{q:`In triangle $ABC$, $\\angle A = ${ang(A)}$, $BC = ${a}$ ${u} and $CA = ${b}$ ${u}. Find $\\angle B$, correct to 1 decimal place.`,marks:2,
  fig:triFig(a,b,c,{a:`${a} ${u}`,b:`${b} ${u}`,A:`${A}°`,B:'θ'},flip),
  sol:[`Use the sine rule with the unknown angle on top.`,`$$\\dfrac{\\sin\\,\\theta}{${b}} = \\dfrac{\\sin\\,${ang(A)}}{${a}}$$`,`$$\\sin\\,\\theta = \\dfrac{${b} \\times \\sin\\,${ang(A)}}{${a}} \\approx ${D(s,4)}$$`,`$\\theta = \\sin^{-1}(${D(s,4)}) \\approx ${D(B,1)}^{\\circ}$`],ans:`$${D(B,1)}^{\\circ}$`,
  chk:()=>Math.abs(Math.sin(B*rad)-s)<1e-9&&B<A}});

const gCos=G(R=>{const A=R.int(30,130),b=R.int(5,40),c=R.int(5,40),a=Math.sqrt(b*b+c*c-2*b*c*cos(A));if(tie(a,1)||a<2||Math.abs(b-c)<0.5&&A<35)return null;const u=R.pick(UN),flip=R.next()<0.5;
 return{q:`In triangle $ABC$, $AB = ${c}$ ${u}, $AC = ${b}$ ${u} and $\\angle A = ${ang(A)}$. Find the length of $BC$, correct to 1 decimal place.`,marks:2,
  fig:triFig(a,b,c,{a:'a',b:`${b} ${u}`,c:`${c} ${u}`,A:`${A}°`},flip),
  sol:[`Use the cosine rule.`,`$$a^{2} = ${b}^{2} + ${c}^{2} - 2 \\times ${b} \\times ${c} \\times \\cos\\,${ang(A)}$$`,`$$a^{2} \\approx ${D(a*a,2)}$$`,`$a = \\sqrt{${D(a*a,2)}} \\approx ${D(a,1)}$ ${u}`],ans:`$${D(a,1)}$ ${u}`,
  chk:()=>Math.abs(a*a-(b*b+c*c-2*b*c*cos(A)))<1e-9}});

const gCosAng=G(R=>{const a=R.int(5,30),b=R.int(5,30),c=R.int(5,30);if(a+b<=c+1||a+c<=b+1||b+c<=a+1)return null;if(new Set([a,b,c]).size<3)return null;
 const cosA=(b*b+c*c-a*a)/(2*b*c),A=acos(cosA);if(tie(A,1)||A<15||A>150)return null;const u=R.pick(UN),flip=R.next()<0.5;
 return{q:`In triangle $ABC$, $AB = ${c}$ ${u}, $BC = ${a}$ ${u} and $CA = ${b}$ ${u}. Find the size of $\\angle A$, correct to 1 decimal place.`,marks:3,
  fig:triFig(a,b,c,{a:`${a} ${u}`,b:`${b} ${u}`,c:`${c} ${u}`,A:'θ'},flip),
  sol:[`Use the cosine rule with the unknown angle $\\theta$ opposite $BC$.`,`$$\\cos\\,\\theta = \\dfrac{${b}^{2} + ${c}^{2} - ${a}^{2}}{2 \\times ${b} \\times ${c}} = \\dfrac{${b*b+c*c-a*a}}{${2*b*c}} \\approx ${D(cosA,4)}$$`,`$\\theta = \\cos^{-1}(${D(cosA,4)}) \\approx ${D(A,1)}^{\\circ}$`],ans:`$${D(A,1)}^{\\circ}$`,
  chk:()=>Math.abs(cos(A)-cosA)<1e-9}});

const gArea=G(R=>{const v=R.int(0,2),u=R.pick(['cm','m','km']);
 if(v<2){const a=R.int(5,40),b=R.int(5,40),C=R.int(25,150),c=Math.sqrt(a*a+b*b-2*a*b*cos(C)),Ar=0.5*a*b*sin(C);if(tie(Ar,1)||c<1)return null;const flip=R.next()<0.5;
  return{q:`In triangle $ABC$, $BC = ${a}$ ${u}, $CA = ${b}$ ${u} and $\\angle C = ${ang(C)}$. Find the area of the triangle, correct to 1 decimal place.`,marks:2,
   fig:triFig(a,b,c,{a:`${a} ${u}`,b:`${b} ${u}`,C:`${C}°`},flip),
   sol:[`$$\\text{Area} = \\dfrac{1}{2}ab\\sin\\,C$$`,`$$\\text{Area} = \\dfrac{1}{2} \\times ${a} \\times ${b} \\times \\sin\\,${ang(C)} \\approx ${D(Ar,1)}\\text{ ${u}}^{2}$$`],ans:`$${D(Ar,1)}\\text{ ${u}}^{2}$`,chk:()=>Math.abs(Ar-0.5*a*b*sin(C))<1e-9}}
 const a=R.int(6,30),b=R.int(6,30),c=R.int(6,30);if(a+b<=c+2||a+c<=b+2||b+c<=a+2||new Set([a,b,c]).size<3)return null;
 const cosC=(a*a+b*b-c*c)/(2*a*b),C=acos(cosC),Ar=0.5*a*b*sin(C);if(tie(Ar,1)||C<20||C>150||tie(C,1))return null;const flip=R.next()<0.5;
 return{q:`A triangular block of land has sides of $${a}$ ${u}, $${b}$ ${u} and $${c}$ ${u}. Find its area, correct to 1 decimal place.`,marks:3,
  fig:triFig(c,a,b,{a:`${c} ${u}`,b:`${a} ${u}`,c:`${b} ${u}`},flip),
  sol:[`Find the angle $\\theta$ between the sides of ${a} ${u} and ${b} ${u} using the cosine rule.`,`$$\\cos\\,\\theta = \\dfrac{${a}^{2} + ${b}^{2} - ${c}^{2}}{2 \\times ${a} \\times ${b}} \\approx ${D(cosC,4)}, \\quad \\theta \\approx ${D(C,1)}^{\\circ}$$`,`$$\\text{Area} = \\dfrac{1}{2} \\times ${a} \\times ${b} \\times \\sin\\,\\theta \\approx ${D(Ar,1)}\\text{ ${u}}^{2}$$`],ans:`$${D(Ar,1)}\\text{ ${u}}^{2}$`,chk:()=>Math.abs(Ar-0.5*a*b*Math.sqrt(1-cosC*cosC))<1e-9}});

const gTrApp=G(R=>{const v=R.int(0,2);
 if(v===0){const b1=R.int(0,35)*10,diff=R.int(30,150),b2=(b1+diff)%360,d1=R.int(8,60),d2=R.int(8,60),dd=Math.sqrt(d1*d1+d2*d2-2*d1*d2*cos(diff));if(tie(dd,1))return null;
  const bt=x=>String(x).padStart(3,'0')+'^{\\circ}',[s1,s2]=R.sample(['Ship A','Ship B','Boat C','Plane D'],2).sort();
  return{q:`${s1} and ${s2} leave port $P$ at the same time. ${s1} travels $${d1}$ km on a bearing of $${bt(b1)}$ and ${s2} travels $${d2}$ km on a bearing of $${bt(b2)}$. How far apart are they, correct to 1 decimal place?`,marks:3,
   sol:[`The angle between the two paths at $P$ is $${diff}^{\\circ}$ (the difference between the bearings).`,`$$d^{2} = ${d1}^{2} + ${d2}^{2} - 2 \\times ${d1} \\times ${d2} \\times \\cos\\,${ang(diff)} \\approx ${D(dd*dd,2)}$$`,`$d \\approx ${D(dd,1)}$ km`],ans:`$${D(dd,1)}$ km`,chk:()=>((b2-b1)%360+360)%360===diff||((b1-b2)%360+360)%360===diff}}
 if(v===1){const a=R.int(8,40),b=R.int(8,40),C=R.int(30,140),Ar=0.5*a*b*sin(C),pr=R.pick([2,3,4,5,6,8,12]),cost=Ar*pr;if(tie(Ar,1)||tie(cost,2))return null;
  return{q:`A triangular garden bed has two sides of $${a}$ m and $${b}$ m with an angle of $${ang(C)}$ between them.<br>(a) Find the area of the garden bed, correct to 1 decimal place.<br>(b) Mulch costs ${'$'+money(pr)+'$'} per square metre. Find the cost of covering the bed, to the nearest dollar.`,marks:3,
   sol:[`(a) $\\text{Area} = \\dfrac{1}{2} \\times ${a} \\times ${b} \\times \\sin\\,${ang(C)} \\approx ${D(Ar,1)}\\text{ m}^{2}$`,`(b) Cost $= ${D(Ar,1)} \\times ${pr} \\approx ${money(Math.round(+D(Ar,1)*pr))}$`],ans:`(a) $${D(Ar,1)}\\text{ m}^{2}$ (b) $${money(Math.round(+D(Ar,1)*pr))}$`}}
 const A=R.int(35,80),B=R.int(40,80),dd=R.pick([50,60,80,100,120,150,200]),C=180-A-B;if(C<25)return null;const x=dd*sin(B)/sin(C);if(tie(x,1))return null;
 return{q:`A tower $T$ is seen from two points $P$ and $Q$ on level ground, $${dd}$ m apart. $\\angle TPQ = ${ang(A)}$ and $\\angle TQP = ${ang(B)}$. Find the distance from $P$ to the tower, correct to 1 decimal place.`,marks:3,
  sol:[`$\\angle PTQ = 180^{\\circ} - ${A}^{\\circ} - ${B}^{\\circ} = ${C}^{\\circ}$`,`$PT$ is opposite $\\angle Q$ and $PQ$ is opposite $\\angle T$.`,`$$\\dfrac{PT}{\\sin\\,${ang(B)}} = \\dfrac{${dd}}{\\sin\\,${ang(C)}} \\implies PT \\approx ${D(x,1)}\\text{ m}$$`],ans:`$${D(x,1)}$ m`,chk:()=>Math.abs(x/sin(B)-dd/sin(C))<1e-9}});

// ================= TOPIC 3: FINANCIAL MATHEMATICS =================
const RATES=[2,2.5,3,3.5,4,4.5,5,5.5,6,6.5,7,7.5,8];
const FQ=[['half-yearly',2,'half-year'],['quarterly',4,'quarter'],['monthly',12,'month']];
const gSimple=G(R=>{const v=R.int(0,3),P=R.pick(PR),r=R.pick(RATES),n=R.int(2,8);
 if(v===0){const I=P*r/100*n;if(!dpOK(I,2))return null;
  return{q:`Find the simple interest earned when ${'$'+money(P)+'$'} is invested at $${pc(r)}$ per annum for $${n}$ years.`,marks:2,
   sol:[`$$I = Prn$$`,`$$I = ${money(P)} \\times ${N(r/100)} \\times ${n} = ${money(I)}$$`],ans:`$${money(I)}$`,chk:()=>Math.abs(I-P*r*n/100)<1e-6}}
 if(v===1){const I=P*r/100*n;if(!dpOK(I,2))return null;
  return{q:`${R.pick(NAMES)} invests ${'$'+money(P)+'$'} at $${pc(r)}$ per annum simple interest for $${n}$ years. Find the total value of the investment at the end of this time.`,marks:2,
   sol:[`$$I = ${money(P)} \\times ${N(r/100)} \\times ${n} = ${money(I)}$$`,`Total value $= ${money(P)} + ${money(I)} = ${money(P+I)}$`],ans:`$${money(P+I)}$`,chk:()=>Math.abs(P+I-P*(1+r*n/100))<1e-6}}
 if(v===2){const I=P*r/100*n;if(!dpOK(I,2))return null;
  return{q:`An investment of ${'$'+money(P)+'$'} earns ${'$'+money(I)+'$'} in simple interest over $${n}$ years. Find the annual interest rate.`,marks:2,
   sol:[`$$I = Prn \\implies r = \\dfrac{I}{Pn}$$`,`$$r = \\dfrac{${money(I)}}{${money(P)} \\times ${n}} = ${N(r/100)} = ${pc(r)}$$`],ans:`$${pc(r)}$ per annum`,chk:()=>Math.abs(I/(P*n)*100-r)<1e-9}}
 const m=R.pick([3,6,9,15,18,30]),I=P*r/100*m/12;if(!dpOK(I,2))return null;
 return{q:`Find the simple interest on ${'$'+money(P)+'$'} invested at $${pc(r)}$ per annum for $${m}$ months.`,marks:2,
  sol:[`Time in years: $${m} \\div 12 = ${N(m/12)}$`,`$$I = ${money(P)} \\times ${N(r/100)} \\times ${N(m/12)} = ${money(I)}$$`],ans:`$${money(I)}$`,chk:()=>Math.abs(I-P*r*m/1200)<1e-6}});

const gCompound=G(R=>{const v=R.int(0,3),P=R.pick(PR),r=R.pick(RATES);
 if(v===0){const n=R.int(2,10),A=r2(P*(1+r/100)**n);if(tie(P*(1+r/100)**n,2))return null;
  return{q:`${'$'+money(P)+'$'} is invested at $${pc(r)}$ per annum, compounded annually, for $${n}$ years. Find the value of the investment at the end of this time.`,marks:2,
   sol:[`$$A = P(1 + r)^{n}$$`,`$$A = ${money(P)} \\times (1 + ${N(r/100)})^{${n}} = ${money(A,true)}$$`],ans:`$${money(A,true)}$`,chk:()=>Math.abs(A-P*Math.pow(1+r/100,n))<0.006}}
 if(v===1||v===2){const [w,k,per]=R.pick(FQ),R0=R.pick([3,4.8,6,7.2,8,9,3.6,4.2]),rp=R0/k,y=R.int(1,5),n=k*y,x=P*(1+rp/100)**n,A=r2(x);if(!dpOK(rp,4)||tie(x,2))return null;
  const base=`${'$'+money(P)+'$'} is invested at $${pc(R0)}$ per annum, compounded ${w}, for $${y}$ ${y===1?'year':'years'}.`;
  const work=[`Interest rate per ${per}: $${N(R0)}\\% \\div ${k} = ${pc(rp)}$ and the number of ${per}s: $${y} \\times ${k} = ${n}$`,`$$A = ${money(P)} \\times (1 + ${N(rp/100)})^{${n}} = ${money(A,true)}$$`];
  return v===1?{q:`${base} Find the value of the investment at the end of this time.`,marks:2,sol:work,ans:`$${money(A,true)}$`,chk:()=>Math.abs(A-P*Math.pow(1+R0/100/k,n))<0.006}
   :{q:`${base} Find the interest earned.`,marks:3,sol:[...work,`Interest $= ${money(A,true)} - ${money(P)} = ${money(r2(A-P),true)}$`],ans:`$${money(r2(A-P),true)}$`,chk:()=>Math.abs(A-P-(P*Math.pow(1+R0/100/k,n)-P))<0.006}}
 const n=R.int(3,8),S=P*r/100*n,Cf=P*(1+r/100)**n,[p,q]=R.sample(NAMES,2);if(tie(Cf,2))return null;const C2=r2(Cf);
 return{q:`${p} invests ${'$'+money(P)+'$'} at $${pc(r)}$ per annum simple interest for $${n}$ years. ${q} invests ${'$'+money(P)+'$'} at $${pc(r)}$ per annum compounded annually for $${n}$ years. Who has more money at the end of the $${n}$ years, and by how much?`,marks:3,
  sol:[`${p}: $A = ${money(P)} + ${money(P)} \\times ${N(r/100)} \\times ${n} = ${money(P+S,true)}$`,`${q}: $A = ${money(P)} \\times (1 + ${N(r/100)})^{${n}} = ${money(C2,true)}$`,`${q} has more, by $${money(C2,true)} - ${money(P+S,true)} = ${money(r2(C2-(P+S)),true)}$.`],ans:`${q} has more, by $${money(r2(C2-(P+S)),true)}$`,chk:()=>C2>P+S}});

const gPV=G(R=>{const v=R.int(0,2),F=R.pick([2000,5000,8000,10000,15000,20000,25000,30000,50000,100000]),r=R.pick(RATES);
 if(v===0){const n=R.int(2,10),x=F/(1+r/100)**n;if(tie(x,2))return null;const PV=r2(x);
  return{q:`How much must be invested today at $${pc(r)}$ per annum, compounded annually, to have ${'$'+money(F)+'$'} in $${n}$ years? Give your answer to the nearest cent.`,marks:2,
   sol:[`$$PV = \\dfrac{FV}{(1 + r)^{n}}$$`,`$$PV = \\dfrac{${money(F)}}{(1 + ${N(r/100)})^{${n}}} = ${money(PV,true)}$$`],ans:`$${money(PV,true)}$`,chk:()=>Math.abs(PV*Math.pow(1+r/100,n)-F)<0.006*(1+r/100)**n}}
 if(v===1){const [w,k,per]=R.pick(FQ),R0=R.pick([3,4.8,6,7.2,8,9,3.6,4.2]),rp=R0/k,y=R.int(1,5),n=k*y,x=F/(1+rp/100)**n;if(!dpOK(rp,4)||tie(x,2))return null;const PV=r2(x);
  return{q:`${R.pick(NAMES)} wants ${'$'+money(F)+'$'} in $${y}$ ${y===1?'year':'years'}. How much must be invested now at $${pc(R0)}$ per annum, compounded ${w}? Give your answer to the nearest cent.`,marks:3,
   sol:[`Rate per ${per}: $${N(R0)}\\% \\div ${k} = ${pc(rp)}$, and $n = ${y} \\times ${k} = ${n}$`,`$$PV = \\dfrac{${money(F)}}{(1 + ${N(rp/100)})^{${n}}} = ${money(PV,true)}$$`],ans:`$${money(PV,true)}$`,chk:()=>Math.abs(PV*Math.pow(1+R0/100/k,n)-F)<0.01*Math.pow(1+rp/100,n)}}
 const n=R.int(3,8),PVx=F/(1+r/100)**n,now=Math.round(F*R.pick([0.55,0.6,0.7,0.75,0.8,0.85])/100)*100;if(Math.abs(PVx-now)<200)return null;const better=PVx>now?'the later offer':'the offer today';
 return{q:`${R.pick(NAMES)} is offered ${'$'+money(now)+'$'} today or ${'$'+money(F)+'$'} in $${n}$ years. Money can be invested at $${pc(r)}$ per annum, compounded annually. Which offer is worth more in today's dollars? Support your answer with calculations.`,marks:3,
  sol:[`Find the present value of the later amount.`,`$$PV = \\dfrac{${money(F)}}{(1 + ${N(r/100)})^{${n}}} \\approx ${money(r2(PVx),true)}$$`,`${PVx>now?`$${money(r2(PVx),true)} > ${money(now)}$`:`$${money(r2(PVx),true)} < ${money(now)}$`}, so ${better} is worth more.`],ans:ucase(better)+' is worth more',chk:()=>true}});

const gDepr=G(R=>{const v=R.int(0,3),V=R.pick([5000,8000,10000,12000,15000,20000,25000,30000,35000,40000,60000]),r=R.pick([5,8,10,12,15,18,20,25]),n=R.int(2,6),it=R.pick(['car','machine','truck','laptop fleet','tractor','printer']);
 if(v===0){const S=V*(1-r/100)**n;if(tie(S,2))return null;const Sr=r2(S);
  return{q:`A ${it} is bought for ${'$'+money(V)+'$'}. It depreciates at $${pc(r)}$ per annum using the declining-balance method. Find its value after $${n}$ years.`,marks:2,
   sol:[`$$S = V_0(1 - r)^{n}$$`,`$$S = ${money(V)} \\times (1 - ${N(r/100)})^{${n}} = ${money(Sr,true)}$$`],ans:`$${money(Sr,true)}$`,chk:()=>Math.abs(Sr-V*Math.pow(1-r/100,n))<0.006}}
 if(v===1){const S=V*(1-r/100)**n;if(tie(S,2))return null;const Sr=r2(S);
  return{q:`A ${it} is bought for ${'$'+money(V)+'$'} and depreciates at $${pc(r)}$ per annum (declining balance). Find the total amount it has depreciated after $${n}$ years.`,marks:3,
   sol:[`$$S = ${money(V)} \\times (1 - ${N(r/100)})^{${n}} = ${money(Sr,true)}$$`,`Depreciation $= ${money(V)} - ${money(Sr,true)} = ${money(r2(V-Sr),true)}$`],ans:`$${money(r2(V-Sr),true)}$`,chk:()=>Math.abs(V-Sr-(V-V*Math.pow(1-r/100,n)))<0.006}}
 if(v===2){const d=R.pick([5,8,10,12,15]),m=R.int(2,Math.floor(80/d)),S=V*(1-d*m/100),Dp=V*d/100;if(!dpOK(Dp,2))return null;
  return{q:`A ${it} is bought for ${'$'+money(V)+'$'}. It depreciates by $${pc(d)}$ of its purchase price each year (straight-line method). Find its value after $${m}$ years.`,marks:2,
   sol:[`Depreciation each year: $${N(d/100)} \\times ${money(V)} = ${money(Dp)}$`,`Value $= ${money(V)} - ${m} \\times ${money(Dp)} = ${money(S)}$`],ans:`$${money(S)}$`,chk:()=>Math.abs(S-(V-m*Dp))<1e-6}}
 const Dp=R.pick([500,800,1000,1200,1500,2000]),m=R.int(2,5),Sl=V-Dp*m,Sd=V*(1-r/100)**m;if(tie(Sd,2)||Sl<=0||Math.abs(Sl-Sd)<100)return null;const Sdr=r2(Sd);
 return{q:`A ${it} is bought for ${'$'+money(V)+'$'}. Method 1 depreciates it by ${'$'+money(Dp)+'$'} each year (straight line). Method 2 depreciates it at $${pc(r)}$ per annum (declining balance). Which method gives the greater value after $${m}$ years, and by how much?`,marks:3,
  sol:[`Method 1: $${money(V)} - ${m} \\times ${money(Dp)} = ${money(Sl)}$`,`Method 2: $${money(V)} \\times (1 - ${N(r/100)})^{${m}} = ${money(Sdr,true)}$`,`${Sl>Sdr?'Method 1':'Method 2'} is greater by $${money(r2(Math.abs(Sl-Sdr)),true)}$.`],ans:`${Sl>Sdr?'Method 1':'Method 2'} is greater, by $${money(r2(Math.abs(Sl-Sdr)),true)}$`,chk:()=>true}});

// table factors, as the HSC paper gives them
const fvFactor=(r,n)=>Math.round(((1+r)**n-1)/r*1e4)/1e4;
const pvFactor=(r,n)=>Math.round((1-(1+r)**-n)/r*1e4)/1e4;
const repFactor=(i,n)=>Math.round(1000*i/(1-(1+i)**-n)*100)/100;
const gLoan=G(R=>{const v=R.int(0,2),L=R.pick([10000,15000,20000,25000,30000,40000,50000,80000,120000,250000,400000]),y=R.pick([2,3,4,5,7,10,15,20,25,30]),n=12*y,rate=R.pick([4.8,6,7.2,5.4,8.4,9.6]),i=rate/1200,f=repFactor(i,n),pay=r2(f*L/1000);
 const info=`The monthly repayment on a loan is found using a factor of $${D(f,2)}$ for every ${'$'+money(1000)+'$'} borrowed (a rate of $${pc(rate)}$ per annum for $${y}$ years).`,tot=r2(pay*n),intr=r2(tot-L);
 if(v===0)return{q:`${info} ${R.pick(NAMES)} borrows ${'$'+money(L)+'$'}.<br>(a) Find the monthly repayment.<br>(b) Find the total amount repaid.<br>(c) Find the total interest paid.`,marks:3,
  sol:[`(a) $${money(L)} \\div ${money(1000)} = ${N(L/1000)}$, so repayment $= ${N(L/1000)} \\times ${D(f,2)} = ${money(pay,true)}$`,`(b) $${n}$ repayments: $${n} \\times ${money(pay,true)} = ${money(tot,true)}$`,`(c) $${money(tot,true)} - ${money(L)} = ${money(intr,true)}$`],ans:`(a) $${money(pay,true)}$ (b) $${money(tot,true)}$ (c) $${money(intr,true)}$`,chk:()=>Math.abs(pay-f*L/1000)<0.006}
 if(v===1)return{q:`${info} ${R.pick(NAMES)} borrows ${'$'+money(L)+'$'}. Find the monthly repayment and the total amount repaid.`,marks:2,
  sol:[`Repayment $= ${N(L/1000)} \\times ${D(f,2)} = ${money(pay,true)}$`,`Total repaid $= ${n} \\times ${money(pay,true)} = ${money(tot,true)}$`],ans:`${'$'+money(pay,true)+'$'} per month, ${'$'+money(tot,true)+'$'} in total`,chk:()=>Math.abs(tot-n*pay)<0.006}
 return{q:`A loan of ${'$'+money(L)+'$'} is repaid over $${y}$ years with monthly repayments of ${'$'+money(pay,true)+'$'}. Find the total interest paid over the life of the loan.`,marks:2,
  sol:[`Number of repayments: $${y} \\times 12 = ${n}$`,`Total repaid $= ${n} \\times ${money(pay,true)} = ${money(tot,true)}$`,`Interest $= ${money(tot,true)} - ${money(L)} = ${money(intr,true)}$`],ans:`$${money(intr,true)}$`,chk:()=>Math.abs(intr-(n*pay-L))<0.006}});

const gFVann=G(R=>{const v=R.int(0,3),C=R.pick([100,200,250,300,400,500,1000,1200,2000,2500,5000]),rate=R.pick([3,4,5,6,7,8,9,10]);
 if(v===0){const n=R.int(3,10),f=fvFactor(rate/100,n),FV=r2(f*C);
  return{q:`The future value of an annuity of ${'$'+money(1)+'$'} per year for $${n}$ years at $${pc(rate)}$ per annum is ${'$'+D(f,4)+'$'} (from the table). Find the future value of an annuity of ${'$'+money(C)+'$'} per year for $${n}$ years at this rate.`,marks:2,
   sol:[`$$FV = \\text{contribution} \\times \\text{factor}$$`,`$$FV = ${money(C)} \\times ${D(f,4)} = ${money(FV,true)}$$`],ans:`$${money(FV,true)}$`,chk:()=>Math.abs(FV-C*((1+rate/100)**n-1)/(rate/100))<C*1e-4+0.01}}
 if(v===1){const n=R.int(3,10),f=fvFactor(rate/100,n),FV=r2(f*C),paid=C*n;
  return{q:`${R.pick(NAMES)} contributes ${'$'+money(C)+'$'} at the end of each year for $${n}$ years into an annuity earning $${pc(rate)}$ per annum. The table gives a factor of $${D(f,4)}$.<br>(a) Find the future value of the annuity.<br>(b) How much of this is interest?`,marks:3,
   sol:[`(a) $FV = ${money(C)} \\times ${D(f,4)} = ${money(FV,true)}$`,`(b) Total contributed: $${n} \\times ${money(C)} = ${money(paid)}$`,`Interest $= ${money(FV,true)} - ${money(paid)} = ${money(r2(FV-paid),true)}$`],ans:`(a) $${money(FV,true)}$ (b) $${money(r2(FV-paid),true)}$`,chk:()=>Math.abs(FV-paid-(C*((1+rate/100)**n-1)/(rate/100)-paid))<C*1e-4+0.01}}
 if(v===2){const [w,k,per]=R.pick(FQ),R0=R.pick([4.8,6,7.2,8.4,9.6,3.6]),rp=R0/k,y=R.int(1,5),n=k*y,Cc=R.pick([50,100,150,200,250,500]),f=fvFactor(rp/100,n),FV=r2(f*Cc);
  return{q:`${R.pick(NAMES)} contributes ${'$'+money(Cc)+'$'} at the end of each ${per} into an annuity earning $${pc(R0)}$ per annum, compounded ${w}, for $${y}$ ${y===1?'year':'years'}. The table factor for $${n}$ ${per}s at $${pc(rp)}$ per ${per} is $${D(f,4)}$. Find the future value of the annuity.`,marks:2,
   sol:[`$$FV = ${money(Cc)} \\times ${D(f,4)} = ${money(FV,true)}$$`],ans:`$${money(FV,true)}$`,chk:()=>Math.abs(FV-Cc*((1+rp/100)**n-1)/(rp/100))<Cc*1e-4+0.01}}
 const n=R.int(4,10),f=fvFactor(rate/100,n),T=r2(f*C);
 return{q:`${R.pick(NAMES)} wants an annuity to be worth ${'$'+money(T,true)+'$'} after $${n}$ years. The table factor for $${n}$ years at $${pc(rate)}$ per annum is $${D(f,4)}$. How much must be contributed each year, to the nearest dollar?`,marks:2,
  sol:[`$$\\text{contribution} = \\dfrac{FV}{\\text{factor}}$$`,`$$\\text{contribution} = \\dfrac{${money(T,true)}}{${D(f,4)}} \\approx ${money(C)}$$`],ans:`$${money(C)}$`,chk:()=>Math.round(T/f)===C}});

const gPVann=G(R=>{const v=R.int(0,2),C=R.pick([500,1000,1500,2000,2500,3000,5000,8000,10000]),rate=R.pick([3,4,5,6,7,8,9,10]),n=R.int(3,12),f=pvFactor(rate/100,n),PV=r2(f*C);
 if(v===0)return{q:`The present value of an annuity of ${'$'+money(1)+'$'} per year for $${n}$ years at $${pc(rate)}$ per annum is ${'$'+D(f,4)+'$'} (from the table). Find the present value of an annuity of ${'$'+money(C)+'$'} per year for $${n}$ years at this rate.`,marks:2,
  sol:[`$$PV = \\text{contribution} \\times \\text{factor}$$`,`$$PV = ${money(C)} \\times ${D(f,4)} = ${money(PV,true)}$$`],ans:`$${money(PV,true)}$`,chk:()=>Math.abs(PV-C*(1-(1+rate/100)**-n)/(rate/100))<C*1e-4+0.01}
 if(v===1){const tot=C*n;return{q:`A lottery prize pays ${'$'+money(C)+'$'} at the end of each year for $${n}$ years. Money can earn $${pc(rate)}$ per annum, and the table factor for $${n}$ years at this rate is $${D(f,4)}$.<br>(a) Find the present value of the prize.<br>(b) How much more is the total of the payments than the present value?`,marks:3,
  sol:[`(a) $PV = ${money(C)} \\times ${D(f,4)} = ${money(PV,true)}$`,`(b) Total payments: $${n} \\times ${money(C)} = ${money(tot)}$`,`Difference $= ${money(tot)} - ${money(PV,true)} = ${money(r2(tot-PV),true)}$`],ans:`(a) $${money(PV,true)}$ (b) $${money(r2(tot-PV),true)}$`,chk:()=>tot>PV}}
 const lump=Math.round(PV*R.pick([0.9,0.95,1.05,1.1])/100)*100;if(Math.abs(lump-PV)<150)return null;const [p]=R.sample(NAMES,1);
 return{q:`${p} can take ${'$'+money(lump)+'$'} now or ${'$'+money(C)+'$'} at the end of each year for $${n}$ years. The table factor for $${n}$ years at $${pc(rate)}$ per annum is $${D(f,4)}$. Which option is worth more today? Show your working.`,marks:3,
  sol:[`Present value of the payments: $${money(C)} \\times ${D(f,4)} = ${money(PV,true)}$`,`${PV>lump?`$${money(PV,true)} > ${money(lump)}$`:`$${money(PV,true)} < ${money(lump)}$`}, so ${PV>lump?'the yearly payments':'the lump sum'} ${PV>lump?'are':'is'} worth more.`],ans:`${ucase(PV>lump?'the yearly payments are':'the lump sum is')} worth more`,chk:()=>true}});

// ================= TOPIC 4: STATISTICAL ANALYSIS =================
const CTXB=[{x:'the number of hours studied',y:'the exam mark',xu:'hours',yu:'marks',xl:1,xh:9,m:[2,3,4,5],c:[15,20,25,30]},
 {x:'the temperature (°C)',y:'the number of ice-creams sold',xu:'°C',yu:'ice-creams',xl:16,xh:36,m:[8,10,12,15],c:[-100,-80,-60,-40]},
 {x:'the age of a car (years)',y:'the value of the car (thousands of dollars)',xu:'years',yu:'thousand dollars',xl:1,xh:9,m:[-1.5,-2,-2.5,-3],c:[30,34,36,40]},
 {x:'the number of training sessions per week',y:'the time for a 5 km run (minutes)',xu:'sessions',yu:'minutes',xl:1,xh:6,m:[-1.5,-2,-2.5,-3],c:[35,38,40,42]},
 {x:'the distance from the city (km)',y:'the weekly rent (dollars)',xu:'km',yu:'dollars',xl:2,xh:30,m:[-6,-8,-10,-12],c:[600,700,800,900]}];
const corrWord=r=>{const a=Math.abs(r);return a<0.25?'no (or very weak) correlation':(a>=0.75?'strong':a>=0.5?'moderate':'weak')+(r>0?' positive':' negative')+' correlation'};
const gCorr=G(R=>{const v=R.int(0,2);
 if(v===0){const r=R.pick([0.95,0.88,0.8,0.78,0.65,0.55,0.42,0.3,0.12,0.05,-0.12,-0.3,-0.45,-0.6,-0.7,-0.82,-0.9,-0.97]);
  return{q:`The correlation coefficient between two variables is $r = ${r}$. Describe the correlation, naming its direction and its strength.`,marks:1,
   sol:[`$|r| = ${Math.abs(r)}$ and $r$ is ${r>0?'positive':'negative'}.`,`Strong: $0.75 \\le |r| \\le 1$. Moderate: $0.5 \\le |r| < 0.75$. Weak: $0.25 \\le |r| < 0.5$. Little or none: $|r| < 0.25$.`],ans:ucase(corrWord(r)),chk:()=>true}}
 if(v===1){const [a,b]=R.sample([0.95,0.88,0.8,0.65,0.55,0.42,0.3,-0.3,-0.45,-0.6,-0.7,-0.82,-0.9,-0.97],2);if(Math.abs(Math.abs(a)-Math.abs(b))<0.05)return null;const st=Math.abs(a)>Math.abs(b)?a:b;
  return{q:`Two sets of data have correlation coefficients $r = ${a}$ and $r = ${b}$. Which set shows the stronger linear relationship?`,marks:1,
   sol:[`Strength depends on $|r|$, not on the sign.`,`$|${a}| = ${Math.abs(a)}$ and $|${b}| = ${Math.abs(b)}$.`],ans:`The set with $r = ${st}$`,chk:()=>true}}
 const S=[['the number of hours spent exercising','the resting heart rate','negative'],['the height of a child','the length of their foot','positive'],['the age of a used car','its selling price','negative'],['the hours of sunshine in a day','the number of people at the beach','positive'],['the number of hours spent gaming','the exam mark','negative'],['the temperature outside','the sales of hot soup','negative']],[x,y,dir]=R.pick(S);
 return{q:`A scatterplot is drawn of ${y} (vertical axis) against ${x} (horizontal axis). Is the correlation expected to be positive or negative?`,marks:1,
  sol:[`As ${x} increases, ${y} would be expected to ${dir==='positive'?'increase':'decrease'}.`],ans:ucase(dir)+' correlation',chk:()=>true}});

const gLine=G(R=>{const v=R.int(0,3),C=R.pick(CTXB),m=R.pick(C.m),c=R.pick(C.c),eq=`y = ${c} ${m<0?'-':'+'} ${Math.abs(m)}x`,rng=`${C.xl} and ${C.xh}`,
 desc=`The equation of the least-squares regression line for ${C.y} ($y$) against ${C.x} ($x$) is $${eq}$.`,pr=x=>c+m*x;
 if(v===0){const x=R.int(C.xl+1,C.xh-1),y=pr(x);if(!dpOK(y,2))return null;
  return{q:`${desc} The data were collected for values of $x$ between $${C.xl}$ and $${C.xh}$. Use the equation to predict ${C.y} when $x = ${x}$.`,marks:2,
   sol:[`$y = ${c} ${m<0?'-':'+'} ${Math.abs(m)}(${x}) = ${N(y)}$`,`The prediction is within the range of the data, so it is an interpolation and is reliable.`],ans:`$${N(y)}$ ${C.yu}`,chk:()=>Math.abs(y-(c+m*x))<1e-9}}
 if(v===1){return{q:`${desc} Explain what the gradient of the line tells us.`,marks:1,
   sol:[`The gradient is $${m}$.`],ans:`For each increase of $1$ ${C.xu==='°C'?'°C':C.xu.replace(/s$/,'')} in $x$, ${C.y} is predicted to ${m>0?'increase':'decrease'} by $${Math.abs(m)}$ ${C.yu} on average`,chk:()=>true}}
 if(v===2){const out=R.next()<0.5,x=out?C.xh+R.int(2,6):R.int(C.xl+1,C.xh-1),y=pr(x);if(!dpOK(y,2))return null;
  return{q:`${desc} The data were collected for values of $x$ between $${C.xl}$ and $${C.xh}$. Use the equation to predict ${C.y} when $x = ${x}$, and say whether the prediction is an interpolation or an extrapolation. Is it likely to be reliable?`,marks:2,
   sol:[`$y = ${c} ${m<0?'-':'+'} ${Math.abs(m)}(${x}) = ${N(y)}$`,`$x = ${x}$ is ${out?`outside the range ${rng}, so this is an extrapolation and is less reliable.`:`inside the range ${rng}, so this is an interpolation and is reliable.`}`],ans:`$${N(y)}$ ${C.yu}; ${out?'extrapolation, less reliable':'interpolation, reliable'}`,chk:()=>Math.abs(y-(c+m*x))<1e-9}}
 const x=R.int(C.xl+1,C.xh-1),y=pr(x);if(!dpOK(y,2)||!Number.isInteger(y))return null;
 return{q:`${desc} Use the equation to find the value of $x$ for which ${C.y} is predicted to be $${N(y)}$.`,marks:2,
  sol:[`$${N(y)} = ${c} ${m<0?'-':'+'} ${Math.abs(m)}x$`,`$$x = \\dfrac{${N(y)} ${c<0?'+':'-'} ${Math.abs(c)}}{${m}} = ${x}$$`],ans:`$x = ${x}$`,chk:()=>c+m*x===y}});

const gTwoPt=G(R=>{const v=R.int(0,1),m=R.pick([-3,-2,-1,2,3,4,5]),x1=R.int(0,4),x2=x1+R.int(2,6),y1=R.int(-5,20),y2=y1+m*(x2-x1),c=y1-m*x1;
 if(v===0){const x3=x2+R.int(2,6),y3=m*x3+c;
  return{q:`A line of best fit passes through the points $(${x1}, ${y1})$ and $(${x2}, ${y2})$.<br>(a) Find the gradient of the line.<br>(b) Find the equation of the line in the form $y = mx + c$.<br>(c) Use the equation to predict $y$ when $x = ${x3}$.`,marks:3,
   sol:[`(a) $m = \\dfrac{${y2} - ${y1 < 0 ? '(' + y1 + ')' : y1}}{${x2} - ${x1}} = ${m}$`,`(b) $y = ${cx(m)} + c$. Using $(${x1}, ${y1})$: $${y1} = ${m} \\times ${x1} + c$, so $c = ${c}$.`,`$${lin(m,c)}$`,`(c) $y = ${m}(${x3}) ${c<0?'-':'+'} ${Math.abs(c)} = ${y3}$`],ans:`(a) $${m}$ (b) $${lin(m,c)}$ (c) $${y3}$`,chk:()=>m*x1+c===y1&&m*x2+c===y2}}
 const C=R.pick(CTXB.slice(0,2)),x3=x2+R.int(1,4);
 return{q:`A line of best fit for a scatterplot passes through $(${x1}, ${y1})$ and $(${x2}, ${y2})$. Find its gradient and $y$-intercept, and hence its equation.`,marks:3,
  sol:[`$m = \\dfrac{${y2} - ${y1 < 0 ? '(' + y1 + ')' : y1}}{${x2} - ${x1}} = ${m}$`,`Using $(${x1}, ${y1})$: $${y1} = ${m} \\times ${x1} + c$, so $c = ${c}$.`],ans:`$m = ${m}$, $c = ${c}$, so $${lin(m,c)}$`,chk:()=>m*x1+c===y1&&m*x2+c===y2}});

const pctBelow={'-3':0.15,'-2':2.5,'-1':16,'0':50,'1':84,'2':97.5,'3':99.85};
const gZ=G(R=>{const v=R.int(0,3),mu=R.int(40,120),sg=R.pick([2,4,5,6,8,10,12,15]),zz=R.pick([-3,-2.5,-2,-1.5,-1,-0.5,0.5,1,1.5,2,2.5,3]),x=mu+zz*sg;if(!Number.isInteger(x))return null;
 const dist=R.pick([['marks in a test','students'],['heights of plants (cm)','plants'],['the masses of packets of flour (g)','packets'],['the daily numbers of visitors to a park','days']])[0],ctx=`The ${dist.startsWith('the')?dist.slice(4):dist} are normally distributed with a mean of $${mu}$ and a standard deviation of $${sg}$.`.replace(/^The marks in a test/,'The marks in a test');
 if(v===0)return{q:`${ctx} Find the $z$-score of $${x}$.`,marks:1,sol:[`$$z = \\dfrac{x - \\mu}{\\sigma} = \\dfrac{${x} - ${mu}}{${sg}} = ${N(zz)}$$`],ans:`$z = ${N(zz)}$`,chk:()=>(x-mu)/sg===zz}
 if(v===1)return{q:`${ctx} A value has a $z$-score of $${N(zz)}$. Find the value.`,marks:1,sol:[`$$x = \\mu + z\\sigma = ${mu} + ${zz<0?'(':''}${N(zz)}${zz<0?')':''} \\times ${sg} = ${x}$$`],ans:`$${x}$`,chk:()=>mu+zz*sg===x}
 if(v===2){const k=Math.abs(zz)===0?1:Math.abs(zz);return{q:`A value of $${x}$ in a normal distribution has a $z$-score of $${N(zz)}$. The standard deviation is $${sg}$. Find the mean.`,marks:2,
   sol:[`$$z = \\dfrac{x - \\mu}{\\sigma} \\implies ${N(zz)} = \\dfrac{${x} - \\mu}{${sg}}$$`,`$${x} - \\mu = ${N(zz)} \\times ${sg} = ${N(zz*sg)}$, so $\\mu = ${mu}$`],ans:`$${mu}$`,chk:()=>x-zz*sg===mu}}
 const zk=R.pick([1,1.5,2,2.5]),s=R.pick([-1,1]),xx=mu+s*zk*sg;if(!Number.isInteger(xx))return null;
 return{q:`${ctx} A value is $${N(zk)}$ standard deviations ${s>0?'above':'below'} the mean. Find the value and its $z$-score.`,marks:2,
  sol:[`$z = ${s>0?'':'-'}${N(zk)}$`,`$x = ${mu} ${s>0?'+':'-'} ${N(zk)} \\times ${sg} = ${xx}$`],ans:`$z = ${s>0?'':'-'}${N(zk)}$, value $${xx}$`,chk:()=>mu+s*zk*sg===xx}});

const gCompZ=G(R=>{const subs=[['Mathematics','English'],['Physics','Chemistry'],['History','Geography'],['Biology','Business Studies']],[s1,s2]=R.pick(subs),[p]=R.sample(NAMES,1);
 const m1=R.int(55,80),sd1=R.pick([4,5,6,8,10,12]),m2=R.int(55,80),sd2=R.pick([4,5,6,8,10,12]),z1=R.pick([-1.5,-1,-0.5,0.5,1,1.5,2]),z2=R.pick([-1.5,-1,-0.5,0.5,1,1.5,2]),x1=m1+z1*sd1,x2=m2+z2*sd2;
 if(!Number.isInteger(x1)||!Number.isInteger(x2)||z1===z2||x1>100||x2>100)return null;const better=z1>z2?s1:s2;
 return{q:`${p} scored $${x1}$ in ${s1}, where the mean was $${m1}$ and the standard deviation was $${sd1}$. ${p} scored $${x2}$ in ${s2}, where the mean was $${m2}$ and the standard deviation was $${sd2}$. In which subject did ${p} perform better compared with the rest of the class? Justify your answer using $z$-scores.`,marks:3,
  sol:[`${s1}: $z = \\dfrac{${x1} - ${m1}}{${sd1}} = ${N(z1)}$`,`${s2}: $z = \\dfrac{${x2} - ${m2}}{${sd2}} = ${N(z2)}$`,`$${N(Math.max(z1,z2))} > ${N(Math.min(z1,z2))}$, so ${p} performed better in ${better}.`],ans:`${better}`,chk:()=>(x1-m1)/sd1===z1&&(x2-m2)/sd2===z2}});

const EMP={1:68,2:95,3:99.7};
const gEmp=G(R=>{const v=R.int(0,3),mu=R.int(40,120),sg=R.pick([2,3,4,5,6,8,10]),[a,b]=[R.int(1,3),R.int(1,3)],name=R.pick(['The heights of a group of plants (cm)','The scores in a fitness test','The lifetimes of a type of battery (hours)','The masses of packets of rice (g)']);
 const dist=`${name} are normally distributed with a mean of $${mu}$ and a standard deviation of $${sg}$.`;
 if(v===0){return{q:`${dist} What percentage of values lie between $${mu-a*sg}$ and $${mu+a*sg}$?`,marks:2,
   sol:[`$${mu-a*sg} = ${mu} - ${a} \\times ${sg}$ and $${mu+a*sg} = ${mu} + ${a} \\times ${sg}$, so the values are within ${a} standard deviation${a>1?'s':''} of the mean.`,`By the empirical rule, about $${N(EMP[a])}\\%$ of values lie within ${a} standard deviation${a>1?'s':''}.`],ans:`$${N(EMP[a])}\\%$`,chk:()=>true}}
 if(v===1){const nn={1:[200,300,400,500,1000],2:[200,300,400,500,1000],3:[1000,2000,5000]}[a],n=R.pick(nn),cnt=n*EMP[a]/100;if(!Number.isInteger(cnt))return null;
  return{q:`${dist} In a sample of $${N(n)}$ values, approximately how many lie between $${mu-a*sg}$ and $${mu+a*sg}$?`,marks:2,
   sol:[`These values are within ${a} standard deviation${a>1?'s':''} of the mean, which is about $${N(EMP[a])}\\%$.`,`$${N(EMP[a]/100)} \\times ${N(n)} = ${N(cnt)}$`],ans:`$${N(cnt)}$`,chk:()=>n*EMP[a]/100===cnt}}
 if(v===2){const pa=(100-EMP[a])/2;return{q:`${dist} What percentage of values are greater than $${mu+a*sg}$?`,marks:2,
   sol:[`$${mu+a*sg}$ is ${a} standard deviation${a>1?'s':''} above the mean. About $${N(EMP[a])}\\%$ of values lie within ${a} standard deviation${a>1?'s':''} of the mean.`,`The remaining $${N(100-EMP[a])}\\%$ is split equally between the two tails: $${N(100-EMP[a])}\\% \\div 2 = ${N(pa)}\\%$`],ans:`$${N(pa)}\\%$`,chk:()=>Math.abs(pa-(100-EMP[a])/2)<1e-9}}
 const p=EMP[a]/2+EMP[b]/2;
 return{q:`${dist} What percentage of values lie between $${mu-a*sg}$ and $${mu+b*sg}$?`,marks:3,
  sol:[`$${mu-a*sg}$ is ${a} standard deviation${a>1?'s':''} below the mean, and $${mu+b*sg}$ is ${b} standard deviation${b>1?'s':''} above it.`,`Below the mean: $${N(EMP[a])}\\% \\div 2 = ${N(EMP[a]/2)}\\%$. Above the mean: $${N(EMP[b])}\\% \\div 2 = ${N(EMP[b]/2)}\\%$.`,`Total: $${N(EMP[a]/2)}\\% + ${N(EMP[b]/2)}\\% = ${N(p)}\\%$`],ans:`$${N(p)}\\%$`,chk:()=>true}});

const gPctZ=G(R=>{const v=R.int(0,2),mu=R.int(40,120),sg=R.pick([2,4,5,6,8,10,15]),z=R.pick([-3,-2,-1,1,2,3]),x=mu+z*sg,below=pctBelow[z],above=r2(100-below),ctx=R.pick([['The scores in a test','a score'],['The lifetimes of light globes (hours)','a lifetime'],['The heights of students (cm)','a height']]);
 const base=`${ctx[0]} are normally distributed with a mean of $${mu}$ and a standard deviation of $${sg}$.`;
 const zl=`$z = \\dfrac{${x} - ${mu}}{${sg}} = ${z}$`;
 if(v===0)return{q:`${base} Find the $z$-score of ${ctx[1]} of $${x}$ and use it to find the percentage of values below $${x}$.`,marks:2,
  sol:[zl,`$${z<0?'-':''}${Math.abs(z)}$ standard deviation${Math.abs(z)>1?'s':''} ${z<0?'below':'above'} the mean: ${z<0?`$${N(below)}\\%$ of values are below it.`:`$${N(below)}\\%$ of values are below it ($50\\% + ${N(below-50)}\\%$).`}`],ans:`$${N(below)}\\%$`,chk:()=>Math.abs(below-(z<0?(100-EMP[-z])/2:50+EMP[z]/2))<1e-9}
 if(v===1)return{q:`${base} Find the percentage of values above $${x}$.`,marks:2,
  sol:[zl,`The percentage below $${x}$ is $${N(below)}\\%$, so the percentage above is $100\\% - ${N(below)}\\% = ${N(above)}\\%$.`],ans:`$${N(above)}\\%$`,chk:()=>Math.abs(above+below-100)<1e-9}
 const n=2000,cnt=above*n/100;if(!Number.isInteger(cnt))return null;
 return{q:`${base} In a sample of $${N(n)}$ values, how many would be expected to be above $${x}$?`,marks:3,
  sol:[zl,`Percentage above: $100\\% - ${N(below)}\\% = ${N(above)}\\%$`,`$${N(above/100)} \\times ${N(n)} = ${N(cnt)}$`],ans:`$${N(cnt)}$`,chk:()=>Math.abs(cnt-above*20)<1e-9}});

// ================= TOPIC 5: NETWORKS =================
const gradeOK=d=>{const n=d.length,s=[...d].sort((a,b)=>b-a);if(s.reduce((x,y)=>x+y,0)%2)return false;for(let k=1;k<=n;k++){let l=0,r=k*(k-1);for(let i=0;i<k;i++)l+=s[i];for(let i=k;i<n;i++)r+=Math.min(s[i],k);if(l>r)return false}return true};
const gDegree=G(R=>{const v=R.int(0,2),n=R.int(5,7);
 let d;for(let t=0;t<200;t++){d=[...Array(n)].map(()=>R.int(1,5));if(gradeOK(d)&&d.reduce((a,b)=>a+b,0)>=2*(n-1))break;d=null}if(!d)return null;
 const sum=d.reduce((a,b)=>a+b,0),odd=d.filter(x=>x%2).length;
 if(v===0)return{q:`A network has $${n}$ vertices with degrees $${d.join(', ')}$. How many edges does it have?`,marks:1,sol:[`The sum of the degrees is twice the number of edges.`,`Sum $= ${d.join(' + ')} = ${sum}$, so edges $= ${sum} \\div 2 = ${sum/2}$`],ans:`$${sum/2}$`,chk:()=>sum%2===0}
 if(v===1)return{q:`A connected graph has $${n}$ vertices with degrees $${d.join(', ')}$. Does it have an Euler path, an Euler circuit or neither? Give a reason.`,marks:2,
  sol:[`The number of vertices with odd degree is $${odd}$.`,odd===0?`All degrees are even, so there is an Euler circuit (and an Euler path).`:odd===2?`Exactly two degrees are odd, so there is an Euler path but no Euler circuit.`:`More than two degrees are odd, so there is neither an Euler path nor an Euler circuit.`],
  ans:odd===0?`Euler circuit (all degrees even)`:odd===2?`Euler path only (exactly two odd degrees)`:`Neither (${odd} odd degrees)`,chk:()=>odd%2===0}
 const e=R.int(n+1,n+6);
 return{q:`A connected graph has $${n}$ vertices and $${e}$ edges.<br>(a) How many edges does a spanning tree of this graph have?<br>(b) How many edges must be removed from the graph to form a spanning tree?`,marks:2,
  sol:[`(a) A spanning tree on $${n}$ vertices has $${n} - 1 = ${n-1}$ edges.`,`(b) $${e} - ${n-1} = ${e-n+1}$ edges must be removed.`],ans:`(a) $${n-1}$ (b) $${e-n+1}$`,chk:()=>e-(n-1)>0}});

function netGraph(R){const drop=R.next()<0.5?R.int(0,8):-1,es=NE.filter((_,i)=>i!==drop),ws=R.sample([...Array(19).keys()].map(i=>i+2),es.length);return es.map((e,i)=>[e[0],e[1],ws[i]])}
function kruskal(es){const s=[...es].sort((a,b)=>a[2]-b[2]),p={};'ABCDEF'.split('').forEach(v=>p[v]=v);const f=v=>p[v]===v?v:(p[v]=f(p[v])),take=[],log=[];
 for(const [u,v,w] of s){if(take.length===5)break;if(f(u)!==f(v)){p[f(u)]=f(v);take.push([u,v,w]);log.push(`${u}${v} (${w}): add`)}else log.push(`${u}${v} (${w}): reject (forms a cycle)`)}return{take,log}}
function allPaths(es,a,b){const adj={};'ABCDEF'.split('').forEach(v=>adj[v]=[]);es.forEach(([u,v,w])=>{adj[u].push([v,w]);adj[v].push([u,w])});const out=[];
 (function dfs(v,seen,len){if(v===b){out.push({path:seen.slice(),len});return}adj[v].forEach(([x,w])=>{if(!seen.includes(x)){seen.push(x);dfs(x,seen,len+w);seen.pop()}})})(a,[a],0);return out.sort((x,y)=>x.len-y.len)}
const gMST=G(R=>{const es=netGraph(R),{take,log}=kruskal(es);if(take.length<5)return null;const tot=take.reduce((s,e)=>s+e[2],0);
 return{q:`The network shows the distances, in metres, of possible cable routes between six buildings.<br>(a) Use Kruskal's algorithm to find the minimum spanning tree. List the edges in the order they are added.<br>(b) Find the total length of cable in the minimum spanning tree.`,marks:3,fig:netFig(es),
  sol:[`(a) List the edges from shortest to longest and add each unless it forms a cycle:`,log.join('; ')+'.',`The tree uses $${take.map(e=>e[0]+e[1]).join(', ')}$.`,`(b) Total $= ${take.map(e=>e[2]).join(' + ')} = ${tot}$ m`],ans:`(a) ${take.map(e=>e[0]+e[1]).join(', ')} (b) $${tot}$ m`,chk:()=>take.length===5}});

const gShort=G(R=>{const es=netGraph(R),[a,b]=R.sample('ABCDEF'.split(''),2).sort(),ps=allPaths(es,a,b);if(ps.length<3||ps[0].len===ps[1].len)return null;
 const shown=ps.slice(0,Math.min(4,ps.length));
 return{q:`The network shows the distances, in kilometres, along roads between six towns. Find the shortest path from $${a}$ to $${b}$ and state its length.`,marks:2,fig:netFig(es),
  sol:[`Compare the routes:`,shown.map(p=>`${p.path.join('-')}: $${p.len}$`).join('; ')+'.',`The shortest path is ${ps[0].path.join('-')}, of length $${ps[0].len}$ km.`],ans:`${ps[0].path.join('-')}, $${ps[0].len}$ km`,chk:()=>ps[0].len<ps[1].len}});

const TPL=[[['A',[]],['B',[]],['C',['A']],['D',['A']],['E',['B','C']],['F',['D']],['G',['E','F']]],
 [['A',[]],['B',[]],['C',[]],['D',['A','B']],['E',['B','C']],['F',['D']],['G',['D','E']],['H',['F','G']]],
 [['A',[]],['B',['A']],['C',['A']],['D',['B']],['E',['B','C']],['F',['D','E']],['G',['C']],['H',['F','G']]]];
function cpm(t,d){const est={},eft={},lst={},lft={},succ={};t.forEach(([n])=>succ[n]=[]);t.forEach(([n,p])=>p.forEach(x=>succ[x].push(n)));
 t.forEach(([n,p])=>{est[n]=p.length?Math.max(...p.map(x=>eft[x])):0;eft[n]=est[n]+d[n]});const end=Math.max(...t.map(([n])=>eft[n]));
 [...t].reverse().forEach(([n])=>{lft[n]=succ[n].length?Math.min(...succ[n].map(s=>lst[s])):end;lst[n]=lft[n]-d[n]});
 const fl={},crit=[];t.forEach(([n])=>{fl[n]=lst[n]-est[n];if(fl[n]===0)crit.push(n)});
 // all chains of critical activities from a start to a finish
 const chains=[];const go=(n,ch)=>{const nx=succ[n].filter(s=>fl[s]===0&&est[s]===eft[n]);if(!nx.length)chains.push(ch);else nx.forEach(s=>go(s,[...ch,s]))};
 t.filter(([n,p])=>fl[n]===0&&est[n]===0).forEach(([n])=>go(n,[n]));
 return{est,eft,lst,lft,fl,crit,end,chains,succ}}
function actTable(t,d,u){return `<table class="act"><tr><th>Activity</th><th>Duration (${u})</th><th>Immediate predecessors</th></tr>${t.map(([n,p])=>`<tr><td>${n}</td><td>${d[n]}</td><td>${p.length?p.join(', '):'–'}</td></tr>`).join('')}</table>`}
const gCrit=G(R=>{const t=R.pick(TPL),u=R.pick(['days','hours','weeks']),d={};t.forEach(([n])=>d[n]=R.int(1,9));const c=cpm(t,d);if(c.chains.length!==1||c.chains[0].length<4)return null;
 const v=R.int(0,2),ch=c.chains[0],tab=actTable(t,d,u),scan=t.map(([n])=>`${n}: earliest start ${c.est[n]}, latest start ${c.lst[n]}`).join('; ');
 if(v===0)return{q:`A project has the activities in the table.<br>${tab}(a) Find the critical path.<br>(b) What is the minimum time needed to complete the project?`,marks:3,
  sol:[`Forward scan (earliest start times) and backward scan (latest start times): ${scan}.`,`(a) The critical activities have equal earliest and latest start times: ${ch.join(' - ')}.`,`(b) Minimum completion time $= ${ch.map(n=>d[n]).join(' + ')} = ${c.end}$ ${u}`],ans:`(a) ${ch.join(' - ')} (b) $${c.end}$ ${u}`,chk:()=>c.chains.length===1&&ch.reduce((s,n)=>s+d[n],0)===c.end}
 const nc=t.map(([n])=>n).filter(n=>c.fl[n]>0);if(!nc.length)return null;const a=R.pick(nc);
 if(v===1)return{q:`A project has the activities in the table.<br>${tab}Find the earliest start time and the float time of activity ${a}.`,marks:3,
  sol:[`Earliest start of ${a}: ${t.find(x=>x[0]===a)[1].length?`${t.find(x=>x[0]===a)[1].length>1?'the latest earliest finish time of':'the earliest finish time of'} ${t.find(x=>x[0]===a)[1].join(' and ')}, which is $${c.est[a]}$`:'0'}.`,`Latest start of ${a} (from the backward scan): $${c.lst[a]}$.`,`Float $= ${c.lst[a]} - ${c.est[a]} = ${c.fl[a]}$ ${u}`],ans:`Earliest start time $${c.est[a]}$; float $${c.fl[a]}$ ${u}`,chk:()=>c.lst[a]-c.est[a]===c.fl[a]}
 return{q:`A project has the activities in the table.<br>${tab}(a) What is the minimum completion time?<br>(b) Activity ${a} is not on the critical path. How long can it be delayed without delaying the project?`,marks:3,
  sol:[`(a) The critical path is ${ch.join(' - ')}, so the minimum time is $${c.end}$ ${u}.`,`(b) Float of ${a} $=$ latest start $-$ earliest start $= ${c.lst[a]} - ${c.est[a]} = ${c.fl[a]}$ ${u}.`],ans:`(a) $${c.end}$ ${u} (b) $${c.fl[a]}$ ${u}`,chk:()=>c.fl[a]>0}});

// ================= RATES AND RATIOS =================
const fu=(n,d)=>`\\dfrac{${n}}{${d}}`;
const fr=(n,d)=>{const g=gcd(n,d),a=n/g,b=d/g;return b===1?String(a):fu(a,b)};
const ratio=(...v)=>v.map(N).join(' : ');
const cop=(R,lo,hi,n=2)=>{for(let i=0;i<300;i++){const v=[...Array(n)].map(()=>R.int(lo,hi));if(new Set(v).size===n&&v.reduce((x,y)=>gcd(x,y))===1)return v}return[2,3,5].slice(0,n)};
const hm=m=>{const h=Math.floor(m/60),mm=Math.round(m%60);return(h?`${h} ${h===1?'hour':'hours'}`:'')+(h&&mm?' ':'')+(mm?`${mm} minutes`:'')};
const gRatio=G(R=>{const v=R.int(0,3),[p,q,r]=R.sample(NAMES,3);
 if(v===0){const [a,b,c]=cop(R,1,9,3),k=R.int(2,12);
  return{q:`Write the ratio $${ratio(a*k,b*k,c*k)}$ in simplest form.`,marks:1,sol:[`Divide each number by the highest common factor, $${k}$.`,`$${ratio(a*k,b*k,c*k)} = ${ratio(a,b,c)}$`],ans:`$${ratio(a,b,c)}$`}}
 if(v===1){const [a,b]=cop(R,1,9),k=R.pick([5,8,10,12,15,20,25,30,40,50]),T=(a+b)*k;
  return{q:`${p} and ${q} share ${'$'+money(T)+'$'} in the ratio $${ratio(a,b)}$. How much does each person receive?`,marks:2,
   sol:[`Total number of parts: $${a} + ${b} = ${a+b}$`,`Value of one part: $${money(T)} \\div ${a+b} = ${money(k)}$`,`${p}: $${a} \\times ${money(k)} = ${money(a*k)}$ and ${q}: $${b} \\times ${money(k)} = ${money(b*k)}$`],ans:`${p} $${money(a*k)}$, ${q} $${money(b*k)}$`,chk:()=>a*k+b*k===T}}
 if(v===2){const [a,b]=cop(R,1,9),k=R.pick([4,5,6,8,10,12,15,20]);if(a===b)return null;
  return{q:`${p} and ${q} share some money in the ratio $${ratio(a,b)}$. ${p} receives ${'$'+money(a*k)+'$'}.<br>(a) How much does ${q} receive?<br>(b) What was the total amount shared?`,marks:3,
   sol:[`(a) $${a}$ parts $= ${money(a*k)}$, so one part $= ${money(a*k)} \\div ${a} = ${money(k)}$`,`${q}: $${b} \\times ${money(k)} = ${money(b*k)}$`,`(b) Total $= ${money(a*k)} + ${money(b*k)} = ${money((a+b)*k)}$`],ans:`(a) $${money(b*k)}$ (b) $${money((a+b)*k)}$`,chk:()=>(a+b)*k>0}}
 const [a,b]=cop(R,1,6),k=R.int(2,9),[X,Y,u]=R.pick([['concentrate','water','mL'],['red paint','white paint','mL'],['cement','sand','kg'],['flour','sugar','g']]),amt=a*k*R.pick([10,20,50,100]);
 return{q:`A mixture uses ${X} and ${Y} in the ratio $${ratio(a,b)}$. How much ${Y} is needed to mix with $${N(amt)}$ ${u} of ${X}? What is the total amount of the mixture?`,marks:3,
  sol:[`$${a}$ parts of ${X} $= ${N(amt)}$ ${u}, so one part $= ${N(amt)} \\div ${a} = ${N(amt/a)}$ ${u}`,`${ucase(Y)}: $${b} \\times ${N(amt/a)} = ${N(b*amt/a)}$ ${u}`,`Total: $${N(amt)} + ${N(b*amt/a)} = ${N(amt+b*amt/a)}$ ${u}`],ans:`$${N(b*amt/a)}$ ${u} of ${Y}; $${N(amt+b*amt/a)}$ ${u} in total`,chk:()=>Number.isInteger(amt/a)}});

const SC=[1000,2000,5000,10000,20000,25000,50000,100000,250000];
const realLen=cm=>cm>=100000?[cm/100000,'km']:[cm/100,'m'];
const gScale=G(R=>{const v=R.int(0,3),n=R.pick(SC);
 if(v===0){const d=R.int(20,120)/10,cm=d*n,[x,u]=realLen(cm);if(!dpOK(x,2))return null;
  return{q:`A map has a scale of $1 : ${N(n)}$. Two towns are $${N(d)}$ cm apart on the map. Find the actual distance between them in ${u==='km'?'kilometres':'metres'}.`,marks:2,
   sol:[`Actual distance: $${N(d)} \\times ${N(n)} = ${N(cm)}$ cm`,`In ${u==='km'?'kilometres':'metres'}: $${N(cm)} \\div ${u==='km'?'100\\,000':'100'} = ${N(x)}$ ${u}`],ans:`$${N(x)}$ ${u}`,chk:()=>Math.abs(d*n/(u==='km'?1e5:100)-x)<1e-9}}
 if(v===1){const d=R.int(20,120)/10,cm=d*n,[x,u]=realLen(cm);if(!dpOK(x,2))return null;
  return{q:`A map has a scale of $1 : ${N(n)}$. A road is $${N(x)}$ ${u} long. How long is the road on the map, in centimetres?`,marks:2,
   sol:[`Actual length in cm: $${N(x)} \\times ${u==='km'?'100\\,000':'100'} = ${N(cm)}$ cm`,`On the map: $${N(cm)} \\div ${N(n)} = ${N(d)}$ cm`],ans:`$${N(d)}$ cm`,chk:()=>Math.abs(x*(u==='km'?1e5:100)/n-d)<1e-9}}
 if(v===2){const m=R.pick([2,4,5,8,10]),cm=m*n,[x,u]=realLen(cm);if(!dpOK(x,2))return null;
  return{q:`On a map, $${m}$ cm represents $${N(x)}$ ${u} in real life. Write the scale in the form $1 : n$.`,marks:2,
   sol:[`$${N(x)}$ ${u} $= ${N(cm)}$ cm, so the ratio is $${m} : ${N(cm)}$`,`Divide both by $${m}$: $1 : ${N(n)}$`],ans:`$1 : ${N(n)}$`}}
 const n2=R.pick([50,100,200,250,500]),a=R.int(4,16)/2,b=R.int(3,12)/2,A=a*n2/100*(b*n2/100),Pm=2*(a+b)*n2/100;if(!dpOK(A,2)||!dpOK(Pm,2))return null;
 return{q:`A plan has a scale of $1 : ${n2}$. A rectangular courtyard measures $${N(a)}$ cm by $${N(b)}$ cm on the plan.<br>(a) Find the actual length and width, in metres.<br>(b) Find the actual area of the courtyard.`,marks:3,
  sol:[`(a) Length: $${N(a)} \\times ${n2} = ${N(a*n2)}$ cm $= ${N(a*n2/100)}$ m. Width: $${N(b)} \\times ${n2} = ${N(b*n2)}$ cm $= ${N(b*n2/100)}$ m.`,`(b) Area $= ${N(a*n2/100)} \\times ${N(b*n2/100)} = ${N(A)}$ m$^{2}$`],ans:`(a) $${N(a*n2/100)}$ m by $${N(b*n2/100)}$ m (b) $${N(A)}\\text{ m}^{2}$`,chk:()=>Math.abs(A-a*b*n2*n2/1e4)<1e-9}});

const gRates=G(R=>{const v=R.int(0,3);
 if(v===0){const k=R.int(3,12),pr=R.pick([1.25,1.5,2.4,2.8,3.5,4.2,0.95,1.8]),T=k*pr,it=R.pick(['bottles of juice','pies','notebooks','tickets','bags of apples']);if(!dpOK(T,2))return null;const m=R.int(2,8)*k;
  return{q:`$${k}$ ${it} cost ${'$'+money(T,true)+'$'}. Find the cost of one, and hence the cost of $${m}$.`,marks:2,
   sol:[`Cost of one: $${money(T,true)} \\div ${k} = ${money(pr,true)}$`,`Cost of $${m}$: $${m} \\times ${money(pr,true)} = ${money(m*pr,true)}$`],ans:`${'$'+money(pr,true)+'$'} each; $${money(m*pr,true)}$ for $${m}$`,chk:()=>Math.abs(T/k-pr)<1e-9}}
 if(v===1){const s=R.pick([18,36,54,72,90,108,126]);const toMs=R.next()<0.5;
  return toMs?{q:`Convert $${s}$ km/h to metres per second.`,marks:2,sol:[`$1$ km/h $= \\dfrac{1000}{3600}$ m/s, so divide by $3.6$.`,`$${s} \\div 3.6 = ${N(s/3.6)}$ m/s`],ans:`$${N(s/3.6)}$ m/s`,chk:()=>Math.abs(s/3.6*3.6-s)<1e-9}
   :{q:`Convert $${N(s/3.6)}$ metres per second to kilometres per hour.`,marks:2,sol:[`Multiply by $3.6$ (that is, $3600 \\div 1000$).`,`$${N(s/3.6)} \\times 3.6 = ${s}$ km/h`],ans:`$${s}$ km/h`}}
 if(v===2){const w=R.pick([18.5,22,24.5,27,31.2,35]),h=R.int(3,9),h2=R.int(10,40);const pay=w*h2;if(!dpOK(pay,2))return null;
  return{q:`${R.pick(NAMES)} earns ${'$'+money(w*h,true)+'$'} for working $${h}$ hours. At this rate, how much is earned in $${h2}$ hours?`,marks:2,
   sol:[`Hourly rate: $${money(w*h,true)} \\div ${h} = ${money(w,true)}$ per hour`,`$${h2} \\times ${money(w,true)} = ${money(pay,true)}$`],ans:`$${money(pay,true)}$`,chk:()=>Math.abs(w*h/h*h2-pay)<1e-6}}
 const lm=R.pick([2,3,4,5,6,8,10,12,15]),hr=R.int(2,12);
 return{q:`Water flows from a tap at $${lm}$ litres per minute.<br>(a) Convert this rate to litres per hour.<br>(b) How many litres flow in $${hr}$ hours?`,marks:2,
  sol:[`(a) $${lm} \\times 60 = ${lm*60}$ litres per hour`,`(b) $${lm*60} \\times ${hr} = ${lm*60*hr}$ litres`],ans:`(a) $${lm*60}$ L/h (b) $${N(lm*60*hr)}$ L`,chk:()=>lm*60*hr===lm*hr*60}});

const gSpeed=G(R=>{const v=R.int(0,3);
 if(v===0){const s=R.pick([40,45,48,60,72,80,90,100]),t=R.pick([30,45,60,75,90,105,120,150,180]),d=s*t/60;if(!dpOK(d,2))return null;
  return{q:`A car travels at an average speed of $${s}$ km/h for ${hmTexts(t)}. How far does it travel?`,marks:2,
   sol:[`Time in hours: $${t} \\div 60 = ${N(t/60)}$`,`$$\\text{distance} = \\text{speed} \\times \\text{time} = ${s} \\times ${N(t/60)} = ${N(d)}\\text{ km}$$`],ans:`$${N(d)}$ km`,chk:()=>Math.abs(d-s*t/60)<1e-9}}
 if(v===1){const s=R.pick([40,45,48,60,72,80,90,100]),t=R.pick([30,45,60,75,90,105,120,150,180]),d=s*t/60;if(!dpOK(d,2))return null;
  return{q:`A cyclist rides $${N(d)}$ km in ${hmTexts(t)}. Find the average speed in kilometres per hour.`,marks:2,
   sol:[`Time in hours: $${t} \\div 60 = ${N(t/60)}$`,`$$\\text{speed} = \\dfrac{\\text{distance}}{\\text{time}} = \\dfrac{${N(d)}}{${N(t/60)}} = ${s}\\text{ km/h}$$`],ans:`$${s}$ km/h`,chk:()=>Math.abs(d/(t/60)-s)<1e-9}}
 if(v===2){const s=R.pick([40,48,60,72,80,90]),t=R.pick([30,45,60,75,90,105,120,150,180,210]),d=s*t/60;if(!dpOK(d,2))return null;
  return{q:`A bus travels $${N(d)}$ km at an average speed of $${s}$ km/h. How long does the journey take? Give your answer in hours and minutes.`,marks:2,
   sol:[`$$\\text{time} = \\dfrac{\\text{distance}}{\\text{speed}} = \\dfrac{${N(d)}}{${s}} = ${N(t/60)}\\text{ ${t===60?'hour':'hours'}}$$`,`$${N(t/60)} \\times 60 = ${t}$ minutes, which is ${hmTexts(t)}`],ans:hmTexts(t,true),chk:()=>Math.abs(d/s*60-t)<1e-9}}
 const s1=R.pick([40,50,60,80,90]),t1=R.pick([1,1.5,2,2.5,3]),s2=R.pick([70,80,100,110]),t2=R.pick([1,1.5,2,2.5]),d=s1*t1+s2*t2,T=t1+t2,avg=d/T;if(!dpOK(avg,2))return null;
 return{q:`A driver travels for $${N(t1)}$ hours at $${s1}$ km/h, then for $${N(t2)}$ hours at $${s2}$ km/h. Find the average speed for the whole trip.`,marks:3,
  sol:[`Distance 1: $${s1} \\times ${N(t1)} = ${N(s1*t1)}$ km. Distance 2: $${s2} \\times ${N(t2)} = ${N(s2*t2)}$ km.`,`Total distance $= ${N(d)}$ km and total time $= ${N(T)}$ hours.`,`$$\\text{average speed} = \\dfrac{${N(d)}}{${N(T)}} = ${N(avg)}\\text{ km/h}$$`],ans:`$${N(avg)}$ km/h`,chk:()=>Math.abs(avg*T-d)<1e-9}});
const hmTexts=(m,plain)=>{const h=Math.floor(m/60),mm=m%60,a=h?`${h} ${h===1?'hour':'hours'}`:'',b=mm?`${mm} minutes`:'';const t=a+(a&&b?' ':'')+b;return plain?t:t.replace(/(\d+)/g,'$$$1$$')};

const gBest=G(R=>{const [item,u,sizes]=R.pick([['cereal','g',[375,500,750,1000]],['laundry liquid','mL',[500,750,1000,1500,2000]],['rice','g',[500,1000,2000,5000]],['juice','mL',[1000,1500,2000,3000]]]),[s1,s2]=R.sample(sizes,2).sort((a,b)=>a-b),base=R.pick([0.35,0.4,0.5,0.6])*s1/100*R.pick([1,1.2,1.5]),p1=Math.round(base*100)/100,p2=Math.round(p1*s2/s1*R.pick([0.8,0.85,0.9,1.0,1.1,1.15])*20)/20;
 if(!dpOK(p1,2)||p2<=p1||p1<=0)return null;const r1=p1/s1*100,r2_=p2/s2*100;if(Math.abs(r1-r2_)<0.02||tie(r1,2)||tie(r2_,2))return null;
 const f=x=>D(x,2),best=r1<r2_?s1:s2;
 return{q:`${ucase(item)} is sold in a $${N(s1)}$ ${u} pack for ${'$'+money(p1,true)+'$'} and a $${N(s2)}$ ${u} pack for ${'$'+money(p2,true)+'$'}. Which pack is the better buy? Show your working.`,marks:2,
  sol:[`Cost per $100$ ${u}: $${N(s1)}$ ${u} pack: $${money(p1,true)} \\div ${N(s1)} \\times 100 \\approx ${f(r1)}$ dollars`,`$${N(s2)}$ ${u} pack: $${money(p2,true)} \\div ${N(s2)} \\times 100 \\approx ${f(r2_)}$ dollars`,`The $${N(best)}$ ${u} pack costs less per $100$ ${u}, so it is the better buy.`],ans:`The $${N(best)}$ ${u} pack`,chk:()=>(r1<r2_)===(best===s1)}});

const gFuel=G(R=>{const v=R.int(0,2),c=R.pick([6,6.5,7,7.5,8,8.5,9,9.5,10,11,12]),d=R.pick([100,150,200,250,300,400,450,500,600,750]),L=c*d/100,pr=R.pick([1.85,1.9,2.05,2.15,2.2]);if(!dpOK(L,2))return null;
 if(v===0)return{q:`A car uses fuel at the rate of $${N(c)}$ litres per $100$ km. How much fuel does it use on a $${d}$ km trip?`,marks:2,sol:[`$${d} \\div 100 = ${N(d/100)}$`,`$${N(d/100)} \\times ${N(c)} = ${N(L)}$ litres`],ans:`$${N(L)}$ L`,chk:()=>Math.abs(L-c*d/100)<1e-9}
 if(v===1){const cost=L*pr;return{q:`A car uses $${N(c)}$ litres of fuel per $100$ km. Fuel costs ${'$'+money(pr,true)+'$'} per litre. Find the cost of the fuel for a $${d}$ km trip, to the nearest cent.`,marks:3,sol:[`Fuel used: $${N(d/100)} \\times ${N(c)} = ${N(L)}$ L`,`Cost: $${N(L)} \\times ${money(pr,true)} = ${money(r2(cost),true)}$`],ans:`$${money(r2(cost),true)}$`,chk:()=>Math.abs(r2(cost)-L*pr)<0.006}}
 return{q:`A truck uses $${N(L)}$ litres of fuel to travel $${d}$ km. Find its fuel consumption in litres per $100$ km.`,marks:2,sol:[`$$\\dfrac{${N(L)}}{${d}} \\times 100 = ${N(c)}$$`],ans:`$${N(c)}$ L/100 km`,chk:()=>Math.abs(L/d*100-c)<1e-9}});

const gFlow=G(R=>{const v=R.int(0,2);
 if(v===0){const cap=R.pick([500,800,1200,2000,3000,5000]),r=R.pick([10,20,25,40,50,80]),t=cap/r;if(!Number.isInteger(t))return null;
  return{q:`A tank holds $${N(cap)}$ litres. It is filled at a rate of $${r}$ litres per minute. How long does it take to fill the empty tank? Give your answer in hours and minutes.`,marks:2,
   sol:[`$${N(cap)} \\div ${r} = ${N(t)}$ minutes`,`$${N(t)}$ minutes is ${hmTexts(t)}`],ans:hmTexts(t,true),chk:()=>t*r===cap}}
 if(v===1){const kg=R.pick([40,48,55,62,70,85,92]),mg=R.pick([5,8,10,12,15,20]),d=mg*kg,n=R.pick([2,3,4]);if(!dpOK(d/n,2))return null;
  return{q:`A medicine is prescribed at $${mg}$ mg per kilogram of body mass per day, shared equally across $${n}$ doses. Find the size of each dose for a person of mass $${kg}$ kg.`,marks:2,
   sol:[`Daily amount: $${mg} \\times ${kg} = ${N(d)}$ mg`,`Each dose: $${N(d)} \\div ${n} = ${N(d/n)}$ mg`],ans:`$${N(d/n)}$ mg`,chk:()=>dpOK(d/n,2)&&mg*kg===d}}
 const vol=R.pick([500,750,1000,1500]),hrs=R.pick([2,4,5,6,8,10]),rate=vol/hrs;if(!dpOK(rate,2))return null;
 return{q:`A drip delivers $${N(vol)}$ mL of fluid over $${hrs}$ hours.<br>(a) Find the rate in millilitres per hour.<br>(b) Find the rate in millilitres per minute, correct to 1 decimal place.`,marks:3,
  sol:[`(a) $${N(vol)} \\div ${hrs} = ${N(rate)}$ mL/h`,`(b) $${N(rate)} \\div 60 \\approx ${D(rate/60,1)}$ mL/min`],ans:`(a) $${N(rate)}$ mL/h (b) $${D(rate/60,1)}$ mL/min`,chk:()=>Math.abs(rate*hrs-vol)<1e-9}});

// ================= PROBABILITY =================
const COLS=['red','blue','green','yellow','white','black'];
const bag=R=>{const k=R.int(2,3),cs=R.sample(COLS,k),cnt=cs.map(()=>R.int(2,9)),n=cnt.reduce((a,b)=>a+b,0);return{cs,cnt,n,txt:cs.map((c,i)=>`${cnt[i]} ${c}`).join(', ').replace(/, ([^,]*)$/,' and $1')}};
const gPbBasic=G(R=>{const v=R.int(0,3);
 if(v<3){const b=bag(R),i=R.int(0,b.cs.length-1),j=(i+1)%b.cs.length;if(v===2&&b.cs.length<3)return null;
  if(v===0)return{q:`A bag contains ${b.txt} marbles. One marble is chosen at random. Find the probability that it is ${b.cs[i]}.`,marks:1,sol:[`$$P(\\text{${b.cs[i]}}) = ${fu(b.cnt[i],b.n)}${fr(b.cnt[i],b.n)!==fu(b.cnt[i],b.n)?' = '+fr(b.cnt[i],b.n):''}$$`],ans:`$${fr(b.cnt[i],b.n)}$`}
  if(v===1)return{q:`A bag contains ${b.txt} marbles. One marble is chosen at random. Find the probability that it is not ${b.cs[i]}.`,marks:2,sol:[`$$P(\\text{not ${b.cs[i]}}) = 1 - P(\\text{${b.cs[i]}}) = 1 - ${fu(b.cnt[i],b.n)} = ${fu(b.n-b.cnt[i],b.n)}${fr(b.n-b.cnt[i],b.n)!==fu(b.n-b.cnt[i],b.n)?' = '+fr(b.n-b.cnt[i],b.n):''}$$`],ans:`$${fr(b.n-b.cnt[i],b.n)}$`,chk:()=>b.n-b.cnt[i]>0}
  return{q:`A bag contains ${b.txt} marbles. One marble is chosen at random. Find the probability that it is ${b.cs[i]} or ${b.cs[j]}.`,marks:2,sol:[`The events cannot both happen, so add the probabilities.`,`$$P = ${fu(b.cnt[i],b.n)} + ${fu(b.cnt[j],b.n)} = ${fu(b.cnt[i]+b.cnt[j],b.n)}${fr(b.cnt[i]+b.cnt[j],b.n)!==fu(b.cnt[i]+b.cnt[j],b.n)?' = '+fr(b.cnt[i]+b.cnt[j],b.n):''}$$`],ans:`$${fr(b.cnt[i]+b.cnt[j],b.n)}$`}}
 const [txt,f,cnt,n,who]=R.pick([['a multiple of 3',x=>x%3===0,2,6,'A fair six-sided die is rolled.'],['an even number',x=>x%2===0,3,6,'A fair six-sided die is rolled.'],['a number greater than 4',x=>x>4,2,6,'A fair six-sided die is rolled.'],['a prime number',x=>[2,3,5,7].includes(x),4,10,'A card is drawn at random from cards numbered 1 to 10.']]);
 return{q:`${who} Find the probability of ${txt}.`,marks:1,sol:[`$$P = \\dfrac{\\text{favourable outcomes}}{\\text{total outcomes}} = ${fu(cnt,n)}${fr(cnt,n)!==fu(cnt,n)?' = '+fr(cnt,n):''}$$`],ans:`$${fr(cnt,n)}$`,chk:()=>[1,2,3,4,5,6,7,8,9,10].slice(0,n).filter(f).length===cnt}});

const gPbTwo=G(R=>{const v=R.int(0,3),r=R.int(2,7),o=R.int(2,7),n=r+o;
 if(v===0)return{q:`A bag has $${r}$ red and $${o}$ blue counters. A counter is chosen at random, its colour is noted and it is replaced. A second counter is then chosen. Find the probability that both counters are red.`,marks:2,
  sol:[`The draws are independent, so multiply.`,`$$P(RR) = ${fu(r,n)} \\times ${fu(r,n)} = ${fu(r*r,n*n)}${fr(r*r,n*n)!==fu(r*r,n*n)?' = '+fr(r*r,n*n):''}$$`],ans:`$${fr(r*r,n*n)}$`}
 if(v===1){if(r<2)return null;return{q:`A bag has $${r}$ red and $${o}$ blue counters. Two counters are chosen at random, one after the other, without replacement. Find the probability that both are red.`,marks:2,
  sol:[`After one red counter is removed, there are $${r-1}$ red counters among $${n-1}$.`,`$$P(RR) = ${fu(r,n)} \\times ${fu(r-1,n-1)} = ${fu(r*(r-1),n*(n-1))}${fr(r*(r-1),n*(n-1))!==fu(r*(r-1),n*(n-1))?' = '+fr(r*(r-1),n*(n-1)):''}$$`],ans:`$${fr(r*(r-1),n*(n-1))}$`,chk:()=>r*(r-1)>0}}
 if(v===2)return{q:`A bag has $${r}$ red and $${o}$ blue counters. Two counters are chosen at random without replacement. Find the probability that they are different colours.`,marks:3,
  sol:[`Red then blue: $${fu(r,n)} \\times ${fu(o,n-1)} = ${fu(r*o,n*(n-1))}$`,`Blue then red: $${fu(o,n)} \\times ${fu(r,n-1)} = ${fu(r*o,n*(n-1))}$`,`$$P = ${fu(2*r*o,n*(n-1))}${fr(2*r*o,n*(n-1))!==fu(2*r*o,n*(n-1))?' = '+fr(2*r*o,n*(n-1)):''}$$`],ans:`$${fr(2*r*o,n*(n-1))}$`,chk:()=>2*r*o<=n*(n-1)}
 const k=R.int(3,6),m=R.int(2,5);return{q:`A spinner has $${k}$ equal sectors numbered $1$ to $${k}$. It is spun once and a fair coin is tossed. Find the probability of getting a $${m>k?k:m}$ on the spinner and a head on the coin.`,marks:2,
  sol:[`The events are independent, so multiply.`,`$$P = ${fu(1,k)} \\times ${fu(1,2)} = ${fu(1,2*k)}$$`],ans:`$${fu(1,2*k)}$`}});

const gPbAtLeast=G(R=>{const v=R.int(0,2);
 if(v===0){const n=R.int(2,5);return{q:`A fair coin is tossed $${n}$ times. Find the probability of getting at least one head.`,marks:3,
  sol:[`$P(\\text{at least one head}) = 1 - P(\\text{no heads})$`,`$P(\\text{all tails}) = \\left(\\dfrac{1}{2}\\right)^{${n}} = ${fu(1,2**n)}$`,`$$P = 1 - ${fu(1,2**n)} = ${fu(2**n-1,2**n)}$$`],ans:`$${fu(2**n-1,2**n)}$`}}
 if(v===1){const p=R.pick([[1,4],[1,5],[2,5],[1,3],[3,10]]),n=R.int(2,3),a=p[1]-p[0],num=a**n,den=p[1]**n;
  return{q:`The probability that a player scores a goal with a penalty kick is $${fu(p[0],p[1])}$. The player takes $${n}$ kicks. Find the probability that the player scores at least once.`,marks:3,
   sol:[`$P(\\text{miss}) = 1 - ${fu(p[0],p[1])} = ${fu(a,p[1])}$`,`$P(\\text{all misses}) = \\left(${fu(a,p[1])}\\right)^{${n}} = ${fu(num,den)}$`,`$$P(\\text{at least one goal}) = 1 - ${fu(num,den)} = ${fu(den-num,den)}${fr(den-num,den)!==fu(den-num,den)?' = '+fr(den-num,den):''}$$`],ans:`$${fr(den-num,den)}$`,chk:()=>num<den}}
 const r=R.int(2,6),o=R.int(3,7),n=r+o;
 return{q:`A bag has $${r}$ red and $${o}$ blue counters. Two counters are chosen at random without replacement. Find the probability that at least one is red.`,marks:3,
  sol:[`$P(\\text{at least one red}) = 1 - P(\\text{both blue})$`,`$P(BB) = ${fu(o,n)} \\times ${fu(o-1,n-1)} = ${fu(o*(o-1),n*(n-1))}$`,`$$P = 1 - ${fu(o*(o-1),n*(n-1))} = ${fu(n*(n-1)-o*(o-1),n*(n-1))}${fr(n*(n-1)-o*(o-1),n*(n-1))!==fu(n*(n-1)-o*(o-1),n*(n-1))?' = '+fr(n*(n-1)-o*(o-1),n*(n-1)):''}$$`],ans:`$${fr(n*(n-1)-o*(o-1),n*(n-1))}$`,chk:()=>o>=2}});

const gPbRel=G(R=>{const v=R.int(0,2);
 if(v===0){const n=R.pick([50,80,100,120,200,250,400]),k=Math.round(n*R.pick([0.12,0.2,0.25,0.3,0.35,0.4,0.45])),N2=R.pick([500,600,800,1000,1200,2000]),ex=k/n*N2;if(!Number.isInteger(ex))return null;
  return{q:`A spinner is spun $${n}$ times and lands on blue $${k}$ times.<br>(a) Find the relative frequency of blue.<br>(b) Based on this, how many times would blue be expected in $${N(N2)}$ spins?`,marks:2,
   sol:[`(a) $\\text{relative frequency} = \\dfrac{${k}}{${n}} = ${fr(k,n)}$`,`(b) $${fr(k,n)} \\times ${N(N2)} = ${N(ex)}$`],ans:`(a) $${fr(k,n)}$ (b) $${N(ex)}$`,chk:()=>Math.abs(ex-k/n*N2)<1e-9}}
 if(v===1){const pr=R.pick([[1,6],[1,4],[1,5],[3,10],[2,5],[1,8],[3,8],[1,3]]),n=R.pick([120,240,300,480,600,800,1200,2400]),ex=pr[0]*n/pr[1];if(!Number.isInteger(ex))return null;
  return{q:`The probability that a bus is late is $${fu(pr[0],pr[1])}$. In a term of $${n}$ bus trips, how many trips are expected to be late?`,marks:1,sol:[`$${fu(pr[0],pr[1])} \\times ${n} = ${N(ex)}$`],ans:`$${N(ex)}$`}}
 const [a,b,c]=R.sample([5,8,10,12,15,20,25,30],3),tot=a+b+c;
 return{q:`A die is rolled $${tot}$ times. It shows a six $${a}$ times, a one $${b}$ times and neither $${c}$ times.<br>(a) Find the relative frequency of a six.<br>(b) Compare it with the theoretical probability of a six, $${fu(1,6)}$, as a decimal to 2 decimal places.`,marks:2,
  sol:[`(a) $${fu(a,tot)}${fr(a,tot)!==fu(a,tot)?' = '+fr(a,tot):''}$`,`(b) $${fu(a,tot)} \\approx ${D(a/tot,2)}$ and $${fu(1,6)} \\approx 0.17$`],ans:`(a) $${fr(a,tot)}$ (b) $${D(a/tot,2)}$ compared with $0.17$`,chk:()=>tot>0}});

const gPbTable=G(R=>{const rows=R.pick([['Year 11','Year 12'],['Boys','Girls'],['Primary','Secondary']]),cols=R.pick([['walk','bus','car'],['tea','coffee','neither'],['soccer','netball','swimming']]),w=rows.map(()=>cols.map(()=>R.int(5,30))),rt=w.map(r=>r.reduce((a,b)=>a+b,0)),ct=cols.map((_,j)=>w[0][j]+w[1][j]),T=rt[0]+rt[1],v=R.int(0,3),i=R.int(0,1),j=R.int(0,2);
 const tab=`<table class="act"><tr><th></th>${cols.map(c=>`<th>${ucase(c)}</th>`).join('')}<th>Total</th></tr>${rows.map((r,k)=>`<tr><td>${r}</td>${w[k].map(x=>`<td>${x}</td>`).join('')}<td>${rt[k]}</td></tr>`).join('')}<tr><td>Total</td>${ct.map(x=>`<td>${x}</td>`).join('')}<td>${T}</td></tr></table>`;
 const intro=`A group of $${T}$ people was surveyed. The table shows the results.<br>${tab}`,pf=(n,d)=>`${fu(n,d)}${fr(n,d)!==fu(n,d)?' = '+fr(n,d):''}`;
 if(v===0)return{q:`${intro}One person is chosen at random. Find the probability that the person is in the group “${rows[i]}”.`,marks:1,sol:[`$$P = ${pf(rt[i],T)}$$`],ans:`$${fr(rt[i],T)}$`}
 if(v===1)return{q:`${intro}One person is chosen at random. Find the probability that the person is in the group “${rows[i]}” and chose “${cols[j]}”.`,marks:2,sol:[`Look at the cell for ${rows[i]} and ${cols[j]}: $${w[i][j]}$ people.`,`$$P = ${pf(w[i][j],T)}$$`],ans:`$${fr(w[i][j],T)}$`}
 if(v===2){const j2=(j+1)%3;return{q:`${intro}One person is chosen at random. Find the probability that the person chose “${cols[j]}” or “${cols[j2]}”.`,marks:2,sol:[`Add the column totals: $${ct[j]} + ${ct[j2]} = ${ct[j]+ct[j2]}$`,`$$P = ${pf(ct[j]+ct[j2],T)}$$`],ans:`$${fr(ct[j]+ct[j2],T)}$`}}
 return{q:`${intro}A person who chose “${cols[j]}” is selected at random. Find the probability that this person is in the group “${rows[i]}”.`,marks:3,sol:[`Only the $${ct[j]}$ people who chose “${cols[j]}” are possible.`,`Of these, $${w[i][j]}$ are in “${rows[i]}”.`,`$$P = ${pf(w[i][j],ct[j])}$$`],ans:`$${fr(w[i][j],ct[j])}$`,chk:()=>ct[j]===w[0][j]+w[1][j]}});


// ================= TOPICS AND LESSONS =================
const HELD=[
 {id:'s2-algebra',name:'Types of relationships',course:COURSE,lessons:[
  {id:'al-sim',group:'Simultaneous equations',name:'Simultaneous equations and break-even',gen:gSim,marks:2},
  {id:'al-quad',group:'Non-linear relationships',name:'Quadratic relationships',gen:gQuad,marks:2},
  {id:'al-exp',group:'Non-linear relationships',name:'Exponential growth and decay',gen:gExp,marks:2},
  {id:'al-recip',group:'Non-linear relationships',name:'Reciprocal relationships',gen:gRecip,marks:2}]},
 {id:'s2-trig',name:'Non-right-angled trigonometry',course:COURSE,lessons:[
  {id:'tr-sine',group:'Sine and cosine rules',name:'The sine rule: finding a side',gen:gSine,marks:2},
  {id:'tr-sineang',group:'Sine and cosine rules',name:'The sine rule: finding an angle',gen:gSineAng,marks:2},
  {id:'tr-cos',group:'Sine and cosine rules',name:'The cosine rule: finding a side',gen:gCos,marks:2},
  {id:'tr-cosang',group:'Sine and cosine rules',name:'The cosine rule: finding an angle',gen:gCosAng,marks:3},
  {id:'tr-area',group:'Area and applications',name:'Area of a triangle',gen:gArea,marks:2},
  {id:'tr-app',group:'Area and applications',name:'Applications of the sine and cosine rules',gen:gTrApp,marks:3}]},
 {id:'s2-finance',name:'Investments, loans and annuities',course:COURSE,lessons:[
  {id:'fi-simple',group:'Investments',name:'Simple interest',gen:gSimple,marks:2},
  {id:'fi-compound',group:'Investments',name:'Compound interest',gen:gCompound,marks:2},
  {id:'fi-pv',group:'Investments',name:'Present value',gen:gPV,marks:2},
  {id:'fi-depr',group:'Investments',name:'Depreciation',gen:gDepr,marks:2},
  {id:'fi-loan',group:'Loans and annuities',name:'Loan repayments using a table factor',gen:gLoan,marks:2},
  {id:'fi-fvann',group:'Loans and annuities',name:'Future value of an annuity',gen:gFVann,marks:2},
  {id:'fi-pvann',group:'Loans and annuities',name:'Present value of an annuity',gen:gPVann,marks:2}]},
 {id:'s2-stats',name:'Statistical analysis',course:COURSE,lessons:[
  {id:'bv-corr',group:'Bivariate data',name:'Correlation',gen:gCorr,marks:1},
  {id:'bv-line',group:'Bivariate data',name:'Using a regression line',gen:gLine,marks:2},
  {id:'bv-twopt',group:'Bivariate data',name:'Equation of a line of best fit',gen:gTwoPt,marks:3},
  {id:'nd-z',group:'The normal distribution',name:'z-scores',gen:gZ,marks:1},
  {id:'nd-compare',group:'The normal distribution',name:'Comparing with z-scores',gen:gCompZ,marks:3},
  {id:'nd-emp',group:'The normal distribution',name:'The 68%, 95%, 99.7% rule',gen:gEmp,marks:2},
  {id:'nd-pct',group:'The normal distribution',name:'Percentages from z-scores',gen:gPctZ,marks:2}]},
 {id:'s2-networks',name:'Networks',course:COURSE,lessons:[
  {id:'nw-degree',group:'Network concepts',name:'Degrees, Euler paths and trees',gen:gDegree,marks:2},
  {id:'nw-mst',group:'Network concepts',name:'Minimum spanning trees',gen:gMST,marks:3},
  {id:'nw-short',group:'Network concepts',name:'Shortest paths',gen:gShort,marks:2},
  {id:'nw-crit',group:'Critical path analysis',name:'Critical paths and float',gen:gCrit,marks:3}]}
];
// Listed on the page for now: Rates and ratios, and Probability.
const TOPICS=[
 {id:'s2-ratios-rates',name:'Rates and ratios',course:COURSE,lessons:[
  {id:'rr-ratio',group:'Ratios',name:'Ratios and sharing',gen:gRatio,marks:2},
  {id:'rr-scale',group:'Ratios',name:'Scale drawings and maps',gen:gScale,marks:2},
  {id:'rr-rates',group:'Rates',name:'Rates and converting rates',gen:gRates,marks:2},
  {id:'rr-speed',group:'Rates',name:'Speed, distance and time',gen:gSpeed,marks:2},
  {id:'rr-best',group:'Rates',name:'Best buys',gen:gBest,marks:2},
  {id:'rr-fuel',group:'Rates',name:'Fuel consumption',gen:gFuel,marks:2},
  {id:'rr-flow',group:'Rates',name:'Flow rates and dosage',gen:gFlow,marks:2}]},
 {id:'s2-probability',name:'Probability',course:COURSE,lessons:[
  {id:'pb-basic',group:'Probability',name:'Probability and complementary events',gen:gPbBasic,marks:1},
  {id:'pb-twostage',group:'Multistage events',name:'Two-stage events, with and without replacement',gen:gPbTwo,marks:2},
  {id:'pb-atleast',group:'Multistage events',name:'At least one: using the complement',gen:gPbAtLeast,marks:3},
  {id:'pb-relfreq',group:'Experiments',name:'Relative and expected frequency',gen:gPbRel,marks:2},
  {id:'pb-table',group:'Two-way tables',name:'Probability from a two-way table',gen:gPbTable,marks:2}]}
];
// topics written but not yet listed (algebra, trigonometry, finance, statistics, networks); the check script still tests them
const LESSONS={};TOPICS.forEach(t=>t.lessons.forEach(l=>{l.topic=t;LESSONS[l.id]=l}));
const HELD_LESSONS={};HELD.forEach(t=>t.lessons.forEach(l=>{l.topic=t;HELD_LESSONS[l.id]=l}));

// ================= SHEET CODES =================
// Printed on each sheet so a copy of the code opens the same sheet again: seed.marks.s2.lessons.used
// APPEND new lesson ids to the END only; never reorder or remove, or old printed codes will point at the wrong lessons.
const CODE_ORDER=[
 "al-sim","al-quad","al-exp","al-recip",
 "tr-sine","tr-sineang","tr-cos","tr-cosang","tr-area","tr-app",
 "fi-simple","fi-compound","fi-pv","fi-depr","fi-loan","fi-fvann","fi-pvann",
 "bv-corr","bv-line","bv-twopt","nd-z","nd-compare","nd-emp","nd-pct",
 "nw-degree","nw-mst","nw-short","nw-crit",
 "rr-ratio","rr-scale","rr-rates","rr-speed","rr-best","rr-fuel","rr-flow",
 "pb-basic","pb-twostage","pb-atleast","pb-relfreq","pb-table",
];
const DESK_ORDER=TOPICS.flatMap(t=>t.lessons.map(l=>l.id));   // the order lessons are listed on screen
const encodeLessons=ids=>{const on=new Set(ids);let n=0n;CODE_ORDER.forEach((id,i)=>{if(on.has(id))n|=1n<<BigInt(i)});return n.toString(36)};
const decodeLessons=s=>{let n=0n;for(const ch of String(s).toLowerCase()){const d=parseInt(ch,36);if(isNaN(d))return[];n=n*36n+BigInt(d)}return CODE_ORDER.filter((id,i)=>(n>>BigInt(i))&1n).filter(id=>LESSONS[id])};
const cleanSeed=s=>String(s).replace(/[^\w-]/g,'').slice(0,16);
const inDeskOrder=ids=>ids.slice().sort((a,b)=>DESK_ORDER.indexOf(a)-DESK_ORDER.indexOf(b));
// ---- HSC questions (std2-hsc.js adds them): as written, with new numbers, both, or none ----
const HSC_MODES=[['mix','HSC questions: as written and new numbers'],['as','HSC questions as written'],['new','HSC questions with new numbers'],['off','Generated questions only']];
const HSC_CODE={off:0,as:1,new:2,mix:3},HSC_FROM=['off','as','new','mix'];
function addHsc(list){list.forEach(e=>{const L=LESSONS[e.lesson];if(!L)throw new Error('HSC bank: unknown lesson '+e.lesson);(L.hsc=L.hsc||[]).push(e)})}
const hscLabel=Q=>Q.hsc?(Q.hsc.style==='as'?Q.hsc.src+' (as set)':'Adapted from '+Q.hsc.src+' (new numbers)'):'';
// the code is seed.marks.s2<mode>.ticked.used (the mode digit is left off for generated-only sheets)
const hwCode=(seed,marks,mode,ticked,used)=>[seed,marks,'s2'+HSC_CODE[mode],encodeLessons(ticked),encodeLessons(used)].join('.');
const readHwCode=code=>{const p=String(code).trim().split('.');if(p.length!==5||!/^s2[0-3]?$/.test(p[2]))return null;
 const marks=+p[1],mode=p[2].length>2?HSC_FROM[+p[2][2]]:'off',ids=inDeskOrder(decodeLessons(p[3])),used=inDeskOrder(decodeLessons(p[4]));
 return!ids.length||isNaN(marks)||!p[0]?null:{seed:p[0],marks,mode,ids,used:used.length?used:ids}};

// ================= HOMEWORK SHEET =================
// Lessons are dealt round-robin across topics so the sheet spreads over everything ticked, each part is kept only if it
// fits the marks still to fill, at most two 1-mark parts, then parts are ordered easier to harder (by marks).
const key=Q=>Q.q+(Q.fig||''),HW_MAX_ONE_MARK=2,PART=i=>'('+String.fromCharCode(97+i)+')';
// One question for lesson L: an HSC question (as written, or the same question with new numbers) when the lesson has one and
// mode is not 'off', otherwise the lesson's own generator. `seen` holds the sheet's question texts.
function drawQuestion(L,R,mode,seen){const pool=mode==='off'?[]:(L.hsc||[]);
 if(pool.length){const style=mode==='mix'?(R.next()<0.5?'as':'new'):mode,free=pool.filter(e=>!seen.has(e.q));
  if(style==='as'&&free.length){const e=R.pick(free);return{q:e.q,sol:e.sol,ans:e.ans,marks:e.marks,fig:e.fig,hsc:{id:e.id,src:e.src,style:'as'}}}
  const withGen=pool.filter(e=>e.gen);
  if(withGen.length){const e=R.pick(withGen);let Q,t=0;do{Q=e.gen(R);t++}while((seen.has(Q.q)||Q.q===e.q)&&t<20);
   if(!seen.has(Q.q)&&Q.q!==e.q)return{...Q,marks:e.marks,hsc:{id:e.id,src:e.src,style:'new'}}}}
 return L.gen(R)}
function buildHomeworkSet(ids,target,seed,mode='off'){const R=makeRng('hw2|'+seed+'|'+ids.join(','));
 const byTopic=new Map();R.sample(ids,ids.length).forEach(id=>{const t=LESSONS[id].topic.id;if(!byTopic.has(t))byTopic.set(t,[]);byTopic.get(t).push(id)});
 byTopic.forEach(L=>L.sort((a,b)=>(LESSONS[b].marks>1)-(LESSONS[a].marks>1)));
 const deck=[],lists=R.sample([...byTopic.values()],byTopic.size);let more=true;
 for(let i=0;more;i++){more=false;lists.forEach(L=>{if(i<L.length){deck.push(L[i]);more=true}})}
 const out=[],seen=new Set();let total=0,ones=0,misses=0,pos=0;const onlyOnes=deck.every(id=>(LESSONS[id].marks||2)===1);
 while(total<target&&misses<deck.length*4){const id=deck[pos%deck.length];pos++;const L=LESSONS[id];
  let Q,tries=0;do{Q=drawQuestion(L,R,mode,seen);tries++}while(seen.has(key(Q))&&tries<30);
  const mk=Q.marks||L.marks||2;
  if(seen.has(key(Q))||total+mk>target||(mk===1&&!onlyOnes&&ones>=HW_MAX_ONE_MARK)){misses++;continue}
  seen.add(key(Q));seen.add(Q.q);out.push({...Q,marks:mk,lesson:L,order:out.length});total+=mk;if(mk===1)ones++;misses=0}
 return out.sort((a,b)=>a.marks-b.marks||a.order-b.order)}

return{COURSE,TOPICS,LESSONS,HELD,HELD_LESSONS,CODE_ORDER,DESK_ORDER,encodeLessons,decodeLessons,cleanSeed,hwCode,readHwCode,buildHomeworkSet,drawQuestion,addHsc,hscLabel,HSC_MODES,HSC_CODE,HSC_FROM,PART,
 H:{N,D,money,r2,fu,fr,ratio,cop,dpOK,tie,NAMES,ucase,hmTexts}};
})();
