// Past HSC Mathematics Standard 2 questions (2019 to 2025) for the Standard 2 homework generator. Loads after std2-bank.js.
// Each entry is one part of an HSC question, tagged to the lesson it practises:
//   id      paper year + question number, unique
//   lesson  a lesson id from std2-bank.js
//   src     the citation printed on the answer key, e.g. 'HSC 2022 Q38'
//   marks   the marks the question carried in the paper
//   q, sol, ans   the question as set (HTML with $…$ maths), worked solution lines, final answer
//   gen(R)  the same question with new numbers, returns {q, sol, ans, chk}
// Only questions that read without a diagram are used; where a diagram was left out, or a multiple-choice question is set as a
// short answer, src says so. The question text is the NESA wording; the worked solutions are ours.
(()=>{
const {N,D,money,r2,fu,fr,ratio,cop,dpOK,tie,NAMES}=S2.H;
const E=[];
const hsc=(id,lesson,src,marks,q,sol,ans,gen)=>E.push({id,lesson,src,marks,q,sol,ans,gen:R=>{for(let i=0;i<50;i++){const x=gen(R);if(x.q!==q)return x}throw Error('only the original numbers came up')}});
const G=g=>R=>{for(let i=0;i<400;i++){const q=g(R);if(q)return q}throw Error('no question made')};
const simp=(...v)=>{const g=v.reduce((a,b)=>gcd(a,b));return v.map(x=>x/g)};
const m$=(x,f)=>'$'+money(x,f)+'$';
const frac=(n,d)=>{const s=fr(n,d);return s===`\\dfrac{${n}}{${d}}`||!s.includes('dfrac')?fu(n,d):`${fu(n,d)} = ${s}`};

// ---------- Rates and ratios: ratios ----------
hsc('2019-q18a','rr-ratio','HSC 2019 Q18(a)',2,
 `Andrew, Brandon and Cosmo are the first three batters in the school cricket team. In a recent match, Andrew scored $30$ runs, Brandon scored $25$ runs and Cosmo scored $40$ runs. What is the ratio of Andrew's to Brandon's to Cosmo's runs scored, in simplest form?`,
 [`Divide each number by the highest common factor, $5$.`,`$$30 : 25 : 40 = 6 : 5 : 8$$`],`$6 : 5 : 8$`,
 G(R=>{const [a,b,c]=cop(R,2,9,3),k=R.int(2,9),[p,q,r]=R.sample(NAMES,3);
  return{q:`${p}, ${q} and ${r} are the first three batters in the school cricket team. In a recent match, ${p} scored $${a*k}$ runs, ${q} scored $${b*k}$ runs and ${r} scored $${c*k}$ runs. What is the ratio of ${p}'s to ${q}'s to ${r}'s runs scored, in simplest form?`,
   sol:[`Divide each number by the highest common factor, $${k}$.`,`$$${ratio(a*k,b*k,c*k)} = ${ratio(a,b,c)}$$`],ans:`$${ratio(a,b,c)}$`,chk:()=>gcd(gcd(a,b),c)===1}}));

hsc('2019-q18b','rr-ratio','HSC 2019 Q18(b)',2,
 `Andrew, Brandon and Cosmo scored $30$, $25$ and $40$ runs in a match. The ratio of the total number of runs scored by these three batters to the total number of runs scored by the whole team is $19 : 36$. How many runs were scored by the whole team?`,
 [`The three batters scored $30 + 25 + 40 = 95$ runs, which is $19$ parts.`,`One part $= 95 \\div 19 = 5$ runs`,`Whole team: $36 \\times 5 = 180$ runs`],`$180$ runs`,
 G(R=>{const [p,q]=R.pick([[19,36],[11,20],[7,12],[13,25],[9,16],[17,30],[5,8],[7,10]]),k=R.pick([3,4,5,6,8,10]),tot=p*k,a=R.int(Math.floor(tot*0.2),Math.floor(tot*0.4)),b=R.int(Math.floor(tot*0.2),Math.floor(tot*0.35)),c=tot-a-b;if(c<=0||a===b||b===c||a===c)return null;
  const [x,y,z]=R.sample(NAMES,3);
  return{q:`${x}, ${y} and ${z} scored $${a}$, $${b}$ and $${c}$ runs in a match. The ratio of the total number of runs scored by these three batters to the total number of runs scored by the whole team is $${p} : ${q}$. How many runs were scored by the whole team?`,
   sol:[`The three batters scored $${a} + ${b} + ${c} = ${tot}$ runs, which is $${p}$ parts.`,`One part $= ${tot} \\div ${p} = ${k}$ runs`,`Whole team: $${q} \\times ${k} = ${q*k}$ runs`],ans:`$${q*k}$ runs`,chk:()=>a+b+c===p*k}}));

hsc('2020-q23a','rr-ratio','HSC 2020 Q23(a)',2,
 `In a tropical drink, the ratio of pineapple juice to mango juice to orange juice is $15 : 9 : 4$. How much orange juice is needed if the tropical drink is to contain $3$ litres of pineapple juice?`,
 [`$15$ parts of pineapple juice $= 3$ litres, so one part $= 3 \\div 15 = 0.2$ litres`,`Orange juice: $4 \\times 0.2 = 0.8$ litres`],`$0.8$ litres`,
 G(R=>{const [a,b,c]=cop(R,2,16,3),u=R.pick([0.1,0.2,0.25,0.5]),L1=a*u,[X,Y,Z]=R.pick([['pineapple','mango','orange'],['apple','pear','cranberry'],['lemon','lime','orange']]);if(a===c)return null;
  return{q:`In a fruit drink, the ratio of ${X} juice to ${Y} juice to ${Z} juice is $${ratio(a,b,c)}$. How much ${Z} juice is needed if the drink is to contain $${N(L1)}$ litres of ${X} juice?`,
   sol:[`$${a}$ parts of ${X} juice $= ${N(L1)}$ litres, so one part $= ${N(L1)} \\div ${a} = ${N(u)}$ litres`,`${ucase(Z)} juice: $${c} \\times ${N(u)} = ${N(c*u)}$ litres`],ans:`$${N(c*u)}$ litres`,chk:()=>Math.abs(c*L1/a-c*u)<1e-9}}));
function ucase(s){return s.charAt(0).toUpperCase()+s.slice(1)}

hsc('2020-q23b','rr-ratio','HSC 2020 Q23(b) (dimensions from the diagram)',3,
 `In a tropical drink, the ratio of pineapple juice to mango juice to orange juice is $15 : 9 : 4$. A drink container is a rectangular prism with internal dimensions $35$ cm, $20$ cm and $40$ cm. To completely fill the container with the tropical drink, how many litres of mango juice are required?`,
 [`Volume of the container: $35 \\times 20 \\times 40 = 28\\,000$ cm$^{3}$ $= 28$ litres`,`Total number of parts: $15 + 9 + 4 = 28$`,`Mango juice: $\\dfrac{9}{28} \\times 28 = 9$ litres`],`$9$ litres`,
 G(R=>{const [a,b,c]=cop(R,2,16,3),S=a+b+c,l=R.pick([20,25,30,40,50]),w=R.pick([20,25,30,40]),h=R.int(20,60),V=l*w*h/1000,mango=V*b/S;if(!dpOK(V,3)||!dpOK(mango,2)||mango<0.5)return null;
  return{q:`In a tropical drink, the ratio of pineapple juice to mango juice to orange juice is $${ratio(a,b,c)}$. A drink container is a rectangular prism with internal dimensions $${l}$ cm, $${w}$ cm and $${h}$ cm. To completely fill the container with the tropical drink, how many litres of mango juice are required?`,
   sol:[`Volume of the container: $${l} \\times ${w} \\times ${h} = ${N(l*w*h)}$ cm$^{3}$ $= ${N(V)}$ litres`,`Total number of parts: $${a} + ${b} + ${c} = ${S}$`,`Mango juice: $\\dfrac{${b}}{${S}} \\times ${N(V)} = ${N(mango)}$ litres`],ans:`$${N(mango)}$ litres`,chk:()=>Math.abs(mango*S-V*b)<1e-9}}));

hsc('2022-q6','rr-ratio','HSC 2022 Q6 (multiple choice, set as a short answer)',1,
 `What is $20$ minutes to one-third of a day, expressed as a ratio in simplest form?`,
 [`One-third of a day $= 24 \\div 3 = 8$ hours $= 480$ minutes`,`$$20 : 480 = 1 : 24$$`],`$1 : 24$`,
 G(R=>{const [w,hrs]=R.pick([['one-third',8],['one-quarter',6],['one-sixth',4],['one-eighth',3]]),m=R.pick([10,15,20,30,40,45,60]),[a,b]=simp(m,hrs*60);if(a===b||b/a<3)return null;
  return{q:`What is $${m}$ minutes to ${w} of a day, expressed as a ratio in simplest form?`,sol:[`${ucase(w)} of a day $= 24 \\div ${24/hrs} = ${hrs}$ hours $= ${hrs*60}$ minutes`,`$$${m} : ${hrs*60} = ${a} : ${b}$$`],ans:`$${a} : ${b}$`,chk:()=>a*hrs*60===b*m}}));

hsc('2022-q38','rr-ratio','HSC 2022 Q38',3,
 `A full container has $4.8$ L of a mixture of cordial and water in the ratio $1 : 3$. After removing $1.2$ L of the mixture, more water is added to refill the container. What is the ratio of cordial to water in the final mixture?`,
 [`Cordial: $4.8 \\div 4 = 1.2$ L. Water: $3 \\times 1.2 = 3.6$ L.`,`Removing $1.2$ L of the mixture removes $\\dfrac{1.2}{4.8} = \\dfrac{1}{4}$ of each, leaving cordial $0.9$ L and water $2.7$ L.`,`Adding $1.2$ L of water gives water $= 2.7 + 1.2 = 3.9$ L.`,`$$\\text{cordial} : \\text{water} = 0.9 : 3.9 = 3 : 13$$`],`$3 : 13$`,
 G(R=>{const V=R.pick([2.4,3.6,4.8,6,7.2]),n=R.pick([2,3,4]),x=R.pick([0.6,1.2,1.8,2.4]),V10=Math.round(V*10),x10=Math.round(x*10);if(x>=V||(V10-x10)%(1+n)!==0)return null;
  const cl10=(V10-x10)/(1+n),w10=V10-cl10,[a,b]=simp(cl10,w10),c0=V/(1+n),w0=V-c0,f=(V-x)/V,c1=c0*f,w1=w0*f;if(a===b)return null;
  return{q:`A full container has $${N(V)}$ L of a mixture of cordial and water in the ratio $1 : ${n}$. After removing $${N(x)}$ L of the mixture, more water is added to refill the container. What is the ratio of cordial to water in the final mixture?`,
   sol:[`Cordial: $${N(V)} \\div ${1+n} = ${N(c0)}$ L. Water: $${n} \\times ${N(c0)} = ${N(w0)}$ L.`,`Removing $${N(x)}$ L of the mixture removes $\\dfrac{${N(x)}}{${N(V)}}$ of each, leaving cordial $${N(c1)}$ L and water $${N(w1)}$ L.`,`Adding $${N(x)}$ L of water gives water $= ${N(w1)} + ${N(x)} = ${N(w1+x)}$ L.`,`$$\\text{cordial} : \\text{water} = ${N(c1)} : ${N(w1+x)} = ${a} : ${b}$$`],ans:`$${a} : ${b}$`,chk:()=>Math.abs(c1*b-(w1+x)*a)<1e-9}}));

hsc('2021-q15','rr-ratio','HSC 2021 Q15 (multiple choice, set as a short answer)',1,
 `A total of $11\\,400$ people entered a running race. The ratio of professional runners to amateurs was $3 : 16$. All the professional runners completed the race while $600$ of the amateurs did not complete the race. For those who completed the race, what is the ratio, in simplest form, of professional runners to amateurs?`,
 [`One part $= 11\\,400 \\div 19 = 600$, so there were $1800$ professionals and $9600$ amateurs.`,`Amateurs who completed the race: $9600 - 600 = 9000$`,`$$1800 : 9000 = 1 : 5$$`],`$1 : 5$`,
 G(R=>{const [a,b]=cop(R,2,12),k=R.pick([100,200,300,400,500,600]),d=R.pick([k,2*k,k/2,3*k]),T=(a+b)*k;if(d>=b*k||!Number.isInteger(d))return null;const [x,y]=simp(a*k,b*k-d);if(x===y)return null;
  return{q:`A total of $${N(T)}$ people entered a running race. The ratio of professional runners to amateurs was $${a} : ${b}$. All the professional runners completed the race while $${d}$ of the amateurs did not complete the race. For those who completed the race, what is the ratio, in simplest form, of professional runners to amateurs?`,
   sol:[`One part $= ${N(T)} \\div ${a+b} = ${k}$, so there were $${N(a*k)}$ professionals and $${N(b*k)}$ amateurs.`,`Amateurs who completed the race: $${N(b*k)} - ${d} = ${N(b*k-d)}$`,`$$${N(a*k)} : ${N(b*k-d)} = ${x} : ${y}$$`],ans:`$${x} : ${y}$`,chk:()=>x*(b*k-d)===y*a*k}}));

hsc('2023-q11','rr-ratio','HSC 2023 Q11 (multiple choice, set as a short answer)',1,
 `A bag contains $150$ jelly beans. Some of them are red and the rest are blue. The ratio of red to blue jelly beans is $2 : 3$. Sophie eats $10$ of each colour. What is the new ratio of red to blue jelly beans?`,
 [`One part $= 150 \\div 5 = 30$, so there are $60$ red and $90$ blue.`,`After eating: $50$ red and $80$ blue.`,`$$50 : 80 = 5 : 8$$`],`$5 : 8$`,
 G(R=>{const [a,b]=cop(R,1,9),k=R.int(10,40),T=(a+b)*k,e=R.pick([5,10,15,20]);if(e>=a*k||e>=b*k||T<80||T>400)return null;const [x,y]=simp(a*k-e,b*k-e);if(x===y)return null;const [p]=R.sample(NAMES,1);
  return{q:`A bag contains $${T}$ jelly beans. Some of them are red and the rest are blue. The ratio of red to blue jelly beans is $${a} : ${b}$. ${p} eats $${e}$ of each colour. What is the new ratio of red to blue jelly beans?`,
   sol:[`One part $= ${T} \\div ${a+b} = ${k}$, so there are $${a*k}$ red and $${b*k}$ blue.`,`After eating: $${a*k-e}$ red and $${b*k-e}$ blue.`,`$$${a*k-e} : ${b*k-e} = ${x} : ${y}$$`],ans:`$${x} : ${y}$`,chk:()=>x*(b*k-e)===y*(a*k-e)}}));

hsc('2023-q26b','rr-ratio','HSC 2023 Q26(b)',3,
 `Kim is mixing some concrete for a path. The concrete mix is made up of crushed rock, sand and cement in the ratio of $4 : 2 : 1$ by weight. Kim needs $2.1$ tonnes of concrete mix in the correct ratio. Calculate how many $15$ kg bags of cement Kim needs to buy.`,
 [`$2.1$ tonnes $= 2100$ kg`,`Total number of parts: $4 + 2 + 1 = 7$, so one part $= 2100 \\div 7 = 300$ kg`,`Cement is $1$ part $= 300$ kg, and $300 \\div 15 = 20$.`],`$20$ bags`,
 G(R=>{const [a,b,c]=R.pick([[4,2,1],[5,3,2],[6,3,1],[3,2,1],[5,2,1],[4,3,1]]),S=a+b+c,T=R.pick([1.4,2.1,2.8,3.5,4.2,1.05,2.4,3.0]),bag=R.pick([10,15,20,25]),kg=T*1000,cem=kg*c/S;if(!Number.isInteger(cem/bag))return null;
  return{q:`${R.pick(NAMES)} is mixing some concrete for a path. The concrete mix is made up of crushed rock, sand and cement in the ratio of $${ratio(a,b,c)}$ by weight. ${R.pick(['The mix needed is','The path needs'])} $${N(T)}$ tonnes of concrete mix in the correct ratio. Calculate how many $${bag}$ kg bags of cement need to be bought.`.replace(/^(\S+) (is mixing)/,'$1 $2'),
   sol:[`$${N(T)}$ tonnes $= ${N(kg)}$ kg`,`Total number of parts: $${a} + ${b} + ${c} = ${S}$, so one part $= ${N(kg)} \\div ${S} = ${N(kg/S)}$ kg`,`Cement is $${c}$ ${c===1?'part':'parts'} $= ${N(cem)}$ kg, and $${N(cem)} \\div ${bag} = ${N(cem/bag)}$.`],ans:`$${N(cem/bag)}$ bags`,chk:()=>cem/bag*bag===cem}}));

hsc('2024-q38','rr-ratio','HSC 2024 Q38',3,
 `A cake is constructed using a cylinder and a cone-shaped top. The cylinder has diameter $30$ cm and height $6$ cm. The ratio of the volume of the cylinder to the volume of the cone-shaped top is $5 : 1$. The cake is to be cut into equal slices with volume $212$ cm$^{3}$. How many equal slices can be cut from the cake?`,
 [`$$V_{\\text{cylinder}} = \\pi r^{2}h = \\pi \\times 15^{2} \\times 6 \\approx 4241.2\\text{ cm}^{3}$$`,`$V_{\\text{cone}} = 4241.2 \\div 5 \\approx 848.2$ cm$^{3}$`,`Total volume $\\approx 4241.2 + 848.2 = 5089.4$ cm$^{3}$`,`$5089.4 \\div 212 \\approx 24.0$, so $24$ slices can be cut.`],`$24$ slices`,
 G(R=>{const d=R.pick([20,24,30,36]),h=R.pick([4,5,6,8]),n=R.pick([3,4,5,6]),m=R.pick([12,16,18,20,24,30]),cyl=Math.PI*(d/2)**2*h,tot=cyl*(1+1/n),s=Math.floor(tot/m);if(s<60||Math.floor(tot/s)!==m)return null;
  return{q:`A cake is constructed using a cylinder and a cone-shaped top. The cylinder has diameter $${d}$ cm and height $${h}$ cm. The ratio of the volume of the cylinder to the volume of the cone-shaped top is $${n} : 1$. The cake is to be cut into equal slices with volume $${s}$ cm$^{3}$. How many equal slices can be cut from the cake?`,
   sol:[`$$V_{\\text{cylinder}} = \\pi r^{2}h = \\pi \\times ${d/2}^{2} \\times ${h} \\approx ${D(cyl,1)}\\text{ cm}^{3}$$`,`$V_{\\text{cone}} = ${D(cyl,1)} \\div ${n} \\approx ${D(cyl/n,1)}$ cm$^{3}$`,`Total volume $\\approx ${D(tot,1)}$ cm$^{3}$`,`$${D(tot,1)} \\div ${s} \\approx ${D(tot/s,1)}$, so $${m}$ slices can be cut.`],ans:`$${m}$ slices`,chk:()=>Math.floor(tot/s)===m}}));

// ---------- Rates and ratios: scale, speed, rates, fuel, best buys, flow ----------
hsc('2025-q9','rr-scale','HSC 2025 Q9 (multiple choice, set as a short answer)',1,
 `The ratio of the dimensions of a model car to the dimensions of an actual car is $1 : 64$. The actual car has a length of $4.9$ m. What is the length of the model car in cm, correct to 1 decimal place?`,
 [`Actual length: $4.9$ m $= 490$ cm`,`$$490 \\div 64 \\approx 7.7\\text{ cm}$$`],`$7.7$ cm`,
 G(R=>{const n=R.pick([20,24,32,40,48,50,64,72]),L=R.pick([3.6,4.2,4.5,4.7,4.9,5.2]),cm=L*100/n;if(tie(cm,1))return null;
  return{q:`The ratio of the dimensions of a model car to the dimensions of an actual car is $1 : ${n}$. The actual car has a length of $${N(L)}$ m. What is the length of the model car in cm, correct to 1 decimal place?`,
   sol:[`Actual length: $${N(L)}$ m $= ${N(L*100)}$ cm`,`$$${N(L*100)} \\div ${n} \\approx ${D(cm,1)}\\text{ cm}$$`],ans:`$${D(cm,1)}$ cm`,chk:()=>Math.abs(cm*n-L*100)<1e-9}}));

hsc('2019-q33a','rr-speed','HSC 2019 Q33(a)',1,
 `The time taken for a car to travel between two towns at a constant speed varies inversely with its speed. It takes $1.5$ hours for the car to travel between the two towns at a constant speed of $80$ km/h. Calculate the distance between the two towns.`,
 [`$\\text{distance} = \\text{speed} \\times \\text{time} = 80 \\times 1.5 = 120$ km`],`$120$ km`,
 G(R=>{const t=R.pick([0.5,0.75,1.2,1.5,2,2.5,3]),s=R.pick([40,50,60,70,80,90,100]),d=s*t;if(!dpOK(d,2))return null;
  return{q:`The time taken for a car to travel between two towns at a constant speed varies inversely with its speed. It takes $${N(t)}$ ${t===1?'hour':'hours'} for the car to travel between the two towns at a constant speed of $${s}$ km/h. Calculate the distance between the two towns.`,
   sol:[`$\\text{distance} = \\text{speed} \\times \\text{time} = ${s} \\times ${N(t)} = ${N(d)}$ km`],ans:`$${N(d)}$ km`,chk:()=>Math.abs(d/s-t)<1e-9}}));

hsc('2020-q3','rr-speed','HSC 2020 Q3 (multiple choice, set as a short answer)',1,
 `The distance between Bricktown and Koala Creek is $75$ km. A person travels from Bricktown to Koala Creek at an average speed of $50$ km/h. How long does it take the person to complete the journey, in minutes?`,
 [`$\\text{time} = \\dfrac{\\text{distance}}{\\text{speed}} = \\dfrac{75}{50} = 1.5$ hours`,`$1.5 \\times 60 = 90$ minutes`],`$90$ minutes`,
 G(R=>{const s=R.pick([40,45,50,60,80,90]),t=R.pick([40,45,50,75,80,90,100,105,110,135]),d=s*t/60;if(!dpOK(d,2))return null;
  return{q:`The distance between two towns is $${N(d)}$ km. A person travels between them at an average speed of $${s}$ km/h. How long does it take the person to complete the journey, in minutes?`,
   sol:[`$\\text{time} = \\dfrac{\\text{distance}}{\\text{speed}} = \\dfrac{${N(d)}}{${s}} = ${N(t/60)}$ hours`,`$${N(t/60)} \\times 60 = ${t}$ minutes`],ans:`$${t}$ minutes`,chk:()=>Math.abs(d/s*60-t)<1e-9}}));

hsc('2024-q33','rr-speed','HSC 2024 Q33',3,
 `Wombats can run at a speed of $40$ km/h over short distances. At this speed, how many seconds would it take a wombat to run $150$ metres?`,
 [`$40$ km/h $= 40\\,000 \\div 3600 \\approx 11.11$ m/s`,`$$\\text{time} = \\dfrac{150}{11.11} = 13.5\\text{ seconds}$$`],`$13.5$ seconds`,
 G(R=>{const s=R.pick([20,30,36,40,45,50,54,60,72]),d=R.pick([100,120,150,180,200,250,300]),t=d*3.6/s,[an]=R.sample(['wombats','kangaroos','emus','cheetahs'],1);if(!dpOK(t,1))return null;
  return{q:`${ucase(an)} can run at a speed of $${s}$ km/h over short distances. At this speed, how many seconds would it take one to run $${d}$ metres?`,
   sol:[`$${s}$ km/h $= ${N(s*1000)} \\div 3600 = ${D(s/3.6,2)}$ m/s`,`$$\\text{time} = \\dfrac{${d}}{${D(s/3.6,2)}} \\approx ${N(t)}\\text{ seconds}$$`],ans:`$${N(t)}$ seconds`,chk:()=>Math.abs(t*s/3.6-d)<1e-9}}));

hsc('2019-q24','rr-rates','HSC 2019 Q24',2,
 `Amanda uses $80$ kilocalories of energy per kilometre while she is running. She eats a burger that contains $2180$ kilojoules of energy. How many kilometres will she need to run to use up all the energy from the burger? Give your answer correct to one decimal place. ($1$ kilocalorie $= 4.184$ kilojoules)`,
 [`Energy in the burger: $2180 \\div 4.184 \\approx 521.0$ kilocalories`,`Distance: $521.0 \\div 80 \\approx 6.5$ km`],`$6.5$ km`,
 G(R=>{const c=R.pick([60,65,70,75,80,90,100,110,120]),E=R.pick([1500,1800,2000,2180,2400,2500,2800,3000,3200]),kc=E/4.184,km=kc/c;if(tie(km,1))return null;const [p]=R.sample(NAMES,1);
  return{q:`${p} uses $${c}$ kilocalories of energy per kilometre while running. ${p} eats a snack that contains $${N(E)}$ kilojoules of energy. How many kilometres will be needed to use up all the energy from the snack? Give your answer correct to one decimal place. ($1$ kilocalorie $= 4.184$ kilojoules)`,
   sol:[`Energy in the snack: $${N(E)} \\div 4.184 \\approx ${D(kc,1)}$ kilocalories`,`Distance: $${D(kc,1)} \\div ${c} \\approx ${D(km,1)}$ km`],ans:`$${D(km,1)}$ km`,chk:()=>Math.abs(km*c*4.184-E)<1e-6}}));

hsc('2019-q7','rr-rates','HSC 2019 Q7 (multiple choice, set as a short answer)',1,
 `Julia earns $\\$28$ per hour. Her hourly pay rate increases by $2\\%$. How much will she earn for a $4$-hour shift with this increase?`,
 [`New hourly rate: $28 \\times 1.02 = \\$28.56$`,`Shift: $4 \\times \\$28.56 = \\$114.24$`],`$\\$114.24$`,
 G(R=>{const w=R.pick([22,24,25,26,28,30,32,35]),p=R.pick([2,3,4,5]),h=R.pick([3,4,5,6]),nw=w*(1+p/100),tot=nw*h;if(!dpOK(nw,2))return null;const [x]=R.sample(NAMES,1);
  return{q:`${x} earns ${m$(w)} per hour. Their hourly pay rate increases by $${p}\\%$. How much will they earn for a $${h}$-hour shift with this increase?`,
   sol:[`New hourly rate: $${w} \\times ${N(1+p/100)} = ${money(nw,true)}$`,`Shift: $${h} \\times ${money(nw,true)} = ${money(tot,true)}$`],ans:`$${money(tot,true)}$`,chk:()=>Math.abs(tot-h*w*(1+p/100))<1e-9}}));

hsc('2022-q7','rr-rates','HSC 2022 Q7 (multiple choice, set as a short answer)',1,
 `Tian is paid $\\$20.45$ per hour, as well as a meal allowance of $\\$16.20$ per day. What are Tian's total earnings if she works $9$ hours per day for $5$ days?`,
 [`Each day: $9 \\times \\$20.45 + \\$16.20 = \\$184.05 + \\$16.20 = \\$200.25$`,`$5$ days: $5 \\times \\$200.25 = \\$1001.25$`],`$\\$1001.25$`,
 G(R=>{const w=R.pick([18.5,19.2,20.45,21.8,22.6,24.15]),h=R.pick([6,7,8,9]),a=R.pick([12.5,15,16.2,18.4]),dy=R.pick([3,4,5]),day=h*w+a,tot=day*dy;if(!dpOK(day,2))return null;const [x]=R.sample(NAMES,1);
  return{q:`${x} is paid ${m$(w,true)} per hour, as well as a meal allowance of ${m$(a,true)} per day. What are ${x}'s total earnings if ${x} works $${h}$ hours per day for $${dy}$ days?`,
   sol:[`Each day: $${h} \\times ${money(w,true)} + ${money(a,true)} = ${money(h*w,true)} + ${money(a,true)} = ${money(day,true)}$`,`$${dy}$ days: $${dy} \\times ${money(day,true)} = ${money(tot,true)}$`],ans:`$${money(tot,true)}$`,chk:()=>Math.abs(tot-dy*(h*w+a))<1e-9}}));

hsc('2021-q18','rr-fuel','HSC 2021 Q18',2,
 `The fuel consumption for a car is $6.7$ litres/$100$ km. On a road trip, the car travels a distance of $1560$ km and the fuel cost is $\\$1.45$ per litre. What is the total fuel cost for this trip?`,
 [`Fuel used: $1560 \\div 100 \\times 6.7 = 104.52$ litres`,`Cost: $104.52 \\times \\$1.45 = \\$151.554 \\approx \\$151.55$`],`$\\$151.55$`,
 G(R=>{const c=R.pick([5.8,6.2,6.7,7.4,8.1,9.5]),d=R.pick([800,1200,1560,1800,2400,3000]),pr=R.pick([1.45,1.65,1.89,2.05,2.19]),L=c*d/100,cost=L*pr;if(tie(cost,2))return null;
  return{q:`The fuel consumption for a car is $${N(c)}$ litres/$100$ km. On a road trip, the car travels a distance of $${N(d)}$ km and the fuel cost is ${m$(pr,true)} per litre. What is the total fuel cost for this trip, to the nearest cent?`,
   sol:[`Fuel used: $${N(d)} \\div 100 \\times ${N(c)} = ${N(L)}$ litres`,`Cost: $${N(L)} \\times ${money(pr,true)} \\approx ${money(r2(cost),true)}$`],ans:`$${money(r2(cost),true)}$`,chk:()=>Math.abs(r2(cost)-c*d/100*pr)<0.006}}));

hsc('2025-q38','rr-fuel','HSC 2025 Q38',3,
 `A car's fuel efficiency is $30$ miles per US gallon. ($1$ US gallon $= 3.8$ litres and $1$ mile $= 1.6$ km, each correct to 2 significant figures.) Calculate the car's fuel efficiency in litres per $100$ km, correct to 1 decimal place.`,
 [`In $1$ US gallon the car travels $30 \\times 1.6 = 48$ km.`,`So $3.8$ litres are used for $48$ km, and for $100$ km: $\\dfrac{3.8}{48} \\times 100 \\approx 7.9$ litres.`],`$7.9$ litres per $100$ km`,
 G(R=>{const mpg=R.pick([22,25,28,30,32,35,40]),g=R.pick([3.8,4.5]),km=R.pick([1.6,1.6,1.61]),per=g/(mpg*km)*100;if(tie(per,1)||km===1.61)return null;
  return{q:`A car's fuel efficiency is $${mpg}$ miles per ${g===3.8?'US':'imperial'} gallon. ($1$ ${g===3.8?'US':'imperial'} gallon $= ${N(g)}$ litres and $1$ mile $= ${N(km)}$ km.) Calculate the car's fuel efficiency in litres per $100$ km, correct to 1 decimal place.`,
   sol:[`In $1$ gallon the car travels $${mpg} \\times ${N(km)} = ${N(mpg*km)}$ km.`,`So $${N(g)}$ litres are used for $${N(mpg*km)}$ km, and for $100$ km: $\\dfrac{${N(g)}}{${N(mpg*km)}} \\times 100 \\approx ${D(per,1)}$ litres.`],ans:`$${D(per,1)}$ litres per $100$ km`,chk:()=>Math.abs(per*mpg*km-g*100)<1e-9}}));

hsc('2025-q16','rr-best','HSC 2025 Q16',2,
 `Paint is sold in two sizes at a local shop.<br>• Four-litre cans at $\\$90$ per can<br>• Ten-litre cans at $\\$205$ per can<br>Mina needs to purchase $80$ litres of paint. Calculate the amount of money Mina will save by purchasing only ten-litre cans of paint rather than only four-litre cans of paint.`,
 [`Four-litre cans: $80 \\div 4 = 20$ cans, costing $20 \\times \\$90 = \\$1800$`,`Ten-litre cans: $80 \\div 10 = 8$ cans, costing $8 \\times \\$205 = \\$1640$`,`Saving: $\\$1800 - \\$1640 = \\$160$`],`$\\$160$`,
 G(R=>{const s1=R.pick([4,5]),s2=10,T=R.pick([40,60,80,100,120]),p1=R.pick([45,60,85,90,100]),p2=R.pick([150,180,205,220,240]);if(T%s1||T%s2)return null;const A=T/s1*p1,B=T/s2*p2;if(B>=A)return null;const [x]=R.sample(NAMES,1);
  return{q:`Paint is sold in two sizes at a local shop.<br>• ${ucase(s1===4?'four':'five')}-litre cans at ${m$(p1)} per can<br>• Ten-litre cans at ${m$(p2)} per can<br>${x} needs to purchase $${T}$ litres of paint. Calculate the amount of money ${x} will save by purchasing only ten-litre cans of paint rather than only ${s1===4?'four':'five'}-litre cans of paint.`,
   sol:[`${ucase(s1===4?'four':'five')}-litre cans: $${T} \\div ${s1} = ${T/s1}$ cans, costing $${T/s1} \\times ${money(p1)} = ${money(A)}$`,`Ten-litre cans: $${T} \\div 10 = ${T/10}$ cans, costing $${T/10} \\times ${money(p2)} = ${money(B)}$`,`Saving: $${money(A)} - ${money(B)} = ${money(A-B)}$`],ans:`$${money(A-B)}$`,chk:()=>A>B}}));

hsc('2020-q24b','rr-flow','HSC 2020 Q24(b)',2,
 `Tank A holds $1000$ litres of water and loses water at a constant rate of $20$ litres per minute, so after $t$ minutes it holds $V = 1000 - 20t$ litres. Tank B is empty until $t = 15$, when water is added to it at a constant rate of $30$ litres per minute. Find the value of $t$ when the two tanks contain the same volume of water.`,
 [`Tank B holds $V = 30(t - 15)$ litres for $t \\ge 15$.`,`Equate: $1000 - 20t = 30(t - 15)$, so $1000 - 20t = 30t - 450$.`,`$1450 = 50t$, so $t = 29$ minutes.`],`$t = 29$ minutes`,
 G(R=>{const V0=R.pick([800,1000,1200,1500,2000]),a=R.pick([10,20,25,30]),t0=R.pick([10,15,20,25]),b=R.pick([30,40,50,60]),t=(V0+b*t0)/(a+b);if(!Number.isInteger(t)||t<=t0||V0-a*t<=0)return null;
  return{q:`Tank A holds $${N(V0)}$ litres of water and loses water at a constant rate of $${a}$ litres per minute, so after $t$ minutes it holds $V = ${N(V0)} - ${a}t$ litres. Tank B is empty until $t = ${t0}$, when water is added to it at a constant rate of $${b}$ litres per minute. Find the value of $t$ when the two tanks contain the same volume of water.`,
   sol:[`Tank B holds $V = ${b}(t - ${t0})$ litres for $t \\ge ${t0}$.`,`Equate: $${N(V0)} - ${a}t = ${b}(t - ${t0})$, so $${N(V0)} - ${a}t = ${b}t - ${N(b*t0)}$.`,`$${N(V0+b*t0)} = ${a+b}t$, so $t = ${t}$ minutes.`],ans:`$t = ${t}$ minutes`,chk:()=>V0-a*t===b*(t-t0)}}));

// ---------- Probability ----------
hsc('2024-q31a','pb-basic','HSC 2024 Q31(a)',1,
 `A coin is biased so that it is twice as likely to show a head than a tail. What is the probability of obtaining a head with one throw of this coin?`,
 [`Heads and tails are in the ratio $2 : 1$, so there are $3$ parts altogether.`,`$$P(\\text{head}) = \\dfrac{2}{3}$$`],`$\\dfrac{2}{3}$`,
 G(R=>{const k=R.pick([2,3,4,5]),w={2:'twice',3:'three times',4:'four times',5:'five times'}[k];
  return{q:`A coin is biased so that it is ${w} as likely to show a head than a tail. What is the probability of obtaining a head with one throw of this coin?`,
   sol:[`Heads and tails are in the ratio $${k} : 1$, so there are $${k+1}$ parts altogether.`,`$$P(\\text{head}) = ${fu(k,k+1)}$$`],ans:`$${fu(k,k+1)}$`,chk:()=>true}}));

hsc('2024-q31b','pb-atleast','HSC 2024 Q31(b)',2,
 `A coin is biased so that it is twice as likely to show a head than a tail. In two throws of this coin, what is the probability of obtaining at least one head?`,
 [`$P(\\text{tail}) = \\dfrac{1}{3}$, and $P(\\text{at least one head}) = 1 - P(\\text{two tails})$.`,`$$P(\\text{two tails}) = \\dfrac{1}{3} \\times \\dfrac{1}{3} = \\dfrac{1}{9}$$`,`$$P = 1 - \\dfrac{1}{9} = \\dfrac{8}{9}$$`],`$\\dfrac{8}{9}$`,
 G(R=>{const k=R.pick([2,3,4,5]),w={2:'twice',3:'three times',4:'four times',5:'five times'}[k],d=(k+1)**2;
  return{q:`A coin is biased so that it is ${w} as likely to show a head than a tail. In two throws of this coin, what is the probability of obtaining at least one head?`,
   sol:[`$P(\\text{tail}) = ${fu(1,k+1)}$, and $P(\\text{at least one head}) = 1 - P(\\text{two tails})$.`,`$$P(\\text{two tails}) = ${fu(1,k+1)} \\times ${fu(1,k+1)} = ${fu(1,d)}$$`,`$$P = 1 - ${fu(1,d)} = ${fu(d-1,d)}${fr(d-1,d)!==fu(d-1,d)?' = '+fr(d-1,d):''}$$`],ans:`$${fr(d-1,d)}$`,chk:()=>d>1}}));

hsc('2023-q23','pb-twostage','HSC 2023 Q23',2,
 `One hundred tickets are sold in a raffle which offers two prizes. Hazel buys five of the tickets. A ticket is drawn at random for the first prize. A second ticket is drawn from the remaining tickets for the other prize. What is the probability that Hazel wins both prizes?`,
 [`$$P = \\dfrac{5}{100} \\times \\dfrac{4}{99} = \\dfrac{20}{9900} = \\dfrac{1}{495}$$`],`$\\dfrac{1}{495}$`,
 G(R=>{const n=R.pick([50,80,100,120,150,200]),k=R.pick([3,4,5,6,8,10]),[p]=R.sample(NAMES,1),num=k*(k-1),den=n*(n-1);
  return{q:`${n} tickets are sold in a raffle which offers two prizes. ${p} buys ${k} of the tickets. A ticket is drawn at random for the first prize. A second ticket is drawn from the remaining tickets for the other prize. What is the probability that ${p} wins both prizes?`.replace(/^(\d+)/,(m)=>`${m}`),
   sol:[`$$P = ${fu(k,n)} \\times ${fu(k-1,n-1)} = ${fu(num,den)}${fr(num,den)!==fu(num,den)?' = '+fr(num,den):''}$$`],ans:`$${fr(num,den)}$`,chk:()=>num<den}}));

hsc('2019-q25','pb-twostage','HSC 2019 Q25',3,
 `A bowl of fruit contains $17$ apples of which $9$ are red and $8$ are green. Dennis takes one apple at random and eats it. Margaret also takes an apple at random and eats it. By drawing a probability tree diagram, or otherwise, find the probability that Dennis and Margaret eat apples of the same colour.`,
 [`Both red: $\\dfrac{9}{17} \\times \\dfrac{8}{16} = \\dfrac{72}{272}$`,`Both green: $\\dfrac{8}{17} \\times \\dfrac{7}{16} = \\dfrac{56}{272}$`,`$$P(\\text{same colour}) = \\dfrac{72}{272} + \\dfrac{56}{272} = \\dfrac{128}{272} = \\dfrac{8}{17}$$`],`$\\dfrac{8}{17}$`,
 G(R=>{const r=R.int(5,12),g=R.int(5,12),n=r+g;if(r===g)return null;const num=r*(r-1)+g*(g-1),den=n*(n-1),[a,b]=R.sample(NAMES,2);
  return{q:`A bowl of fruit contains $${n}$ apples of which $${r}$ are red and $${g}$ are green. ${a} takes one apple at random and eats it. ${b} also takes an apple at random and eats it. By drawing a probability tree diagram, or otherwise, find the probability that ${a} and ${b} eat apples of the same colour.`,
   sol:[`Both red: $${fu(r,n)} \\times ${fu(r-1,n-1)} = ${fu(r*(r-1),den)}$`,`Both green: $${fu(g,n)} \\times ${fu(g-1,n-1)} = ${fu(g*(g-1),den)}$`,`$$P(\\text{same colour}) = ${fu(r*(r-1),den)} + ${fu(g*(g-1),den)} = ${fu(num,den)}${fr(num,den)!==fu(num,den)?' = '+fr(num,den):''}$$`],ans:`$${fr(num,den)}$`,chk:()=>num<den}}));

hsc('2021-q11','pb-twostage','HSC 2021 Q11 (multiple choice, set as a short answer)',1,
 `There are $8$ chocolates in a box. Three have peppermint centres (P) and five have caramel centres (C). Kim randomly chooses a chocolate from the box and eats it. Sam then randomly chooses and eats one of the remaining chocolates. What is the probability that Kim and Sam choose chocolates with different centres?`,
 [`$P(PC) = \\dfrac{3}{8} \\times \\dfrac{5}{7} = \\dfrac{15}{56}$ and $P(CP) = \\dfrac{5}{8} \\times \\dfrac{3}{7} = \\dfrac{15}{56}$`,`$$P = \\dfrac{15}{56} + \\dfrac{15}{56} = \\dfrac{30}{56} = \\dfrac{15}{28}$$`],`$\\dfrac{15}{28}$`,
 G(R=>{const p=R.int(2,7),c=R.int(3,8),n=p+c;if(p===c)return null;const num=2*p*c,den=n*(n-1),[a,b]=R.sample(NAMES,2);
  return{q:`There are $${n}$ chocolates in a box. ${p===1?'One has':`${p} have`} peppermint centres (P) and ${c} have caramel centres (C). ${a} randomly chooses a chocolate from the box and eats it. ${b} then randomly chooses and eats one of the remaining chocolates. What is the probability that ${a} and ${b} choose chocolates with different centres?`,
   sol:[`$P(PC) = ${fu(p,n)} \\times ${fu(c,n-1)} = ${fu(p*c,den)}$ and $P(CP) = ${fu(c,n)} \\times ${fu(p,n-1)} = ${fu(p*c,den)}$`,`$$P = ${fu(p*c,den)} + ${fu(p*c,den)} = ${fu(num,den)}${fr(num,den)!==fu(num,den)?' = '+fr(num,den):''}$$`],ans:`$${fr(num,den)}$`,chk:()=>num<den}}));

hsc('2025-q29','pb-twostage','HSC 2025 Q29',2,
 `A bag contains $7$ blue lollies and $9$ yellow lollies. One lolly is selected at random and eaten. A second lolly is then selected from the remaining lollies in the bag. Find the probability that the two lollies selected are the same colour.`,
 [`$P(BB) = \\dfrac{7}{16} \\times \\dfrac{6}{15} = \\dfrac{42}{240}$ and $P(YY) = \\dfrac{9}{16} \\times \\dfrac{8}{15} = \\dfrac{72}{240}$`,`$$P = \\dfrac{42}{240} + \\dfrac{72}{240} = \\dfrac{114}{240} = \\dfrac{19}{40}$$`],`$\\dfrac{19}{40}$`,
 G(R=>{const b=R.int(4,10),y=R.int(4,10),n=b+y;if(b===y)return null;const num=b*(b-1)+y*(y-1),den=n*(n-1);
  return{q:`A bag contains $${b}$ blue lollies and $${y}$ yellow lollies. One lolly is selected at random and eaten. A second lolly is then selected from the remaining lollies in the bag. Find the probability that the two lollies selected are the same colour.`,
   sol:[`$P(BB) = ${fu(b,n)} \\times ${fu(b-1,n-1)} = ${fu(b*(b-1),den)}$ and $P(YY) = ${fu(y,n)} \\times ${fu(y-1,n-1)} = ${fu(y*(y-1),den)}$`,`$$P = ${fu(b*(b-1),den)} + ${fu(y*(y-1),den)} = ${fu(num,den)}${fr(num,den)!==fu(num,den)?' = '+fr(num,den):''}$$`],ans:`$${fr(num,den)}$`,chk:()=>num<den}}));

hsc('2019-q20','pb-relfreq','HSC 2019 Q20 (wheel diagram left out)',2,
 `A roulette wheel has the numbers $0, 1, 2, \\ldots, 36$ where each of the $37$ numbers is equally likely to be spun. If the wheel is spun $18\\,500$ times, calculate the expected frequency of spinning the number $8$.`,
 [`$P(8) = \\dfrac{1}{37}$`,`$$\\text{expected frequency} = \\dfrac{1}{37} \\times 18\\,500 = 500$$`],`$500$`,
 G(R=>{const n=R.pick([20,25,30,37,40,50]),k=R.pick([50,100,200,300,400,500,600]),S=n*k,t=R.int(1,n-1);
  return{q:`A roulette wheel has the numbers $0, 1, 2, \\ldots, ${n-1}$ where each of the $${n}$ numbers is equally likely to be spun. If the wheel is spun $${N(S)}$ times, calculate the expected frequency of spinning the number $${t}$.`,
   sol:[`$P(${t}) = ${fu(1,n)}$`,`$$\\text{expected frequency} = ${fu(1,n)} \\times ${N(S)} = ${N(k)}$$`],ans:`$${N(k)}$`,chk:()=>S/n===k}}));

hsc('2025-q13','pb-relfreq','HSC 2025 Q13 (multiple choice, set as a short answer)',1,
 `A ten-sided die has faces numbered $1$ to $10$. The die is constructed so that the probability of obtaining the number $1$ is greater than the probability of obtaining any of the other numbers. The numbers $2$ to $10$ are equally likely to occur. When the die is rolled $153$ times, a $1$ is obtained $72$ times. By using the relative frequency of rolling a $1$, estimate the probability of rolling a $10$.`,
 [`Relative frequency of a $1$: $\\dfrac{72}{153}$`,`The other nine numbers share the remaining probability equally: $1 - \\dfrac{72}{153} = \\dfrac{81}{153}$`,`$$P(10) = \\dfrac{81}{153} \\div 9 = \\dfrac{9}{153} = \\dfrac{1}{17}$$`],`$\\dfrac{1}{17}$`,
 G(R=>{const n=R.pick([6,8,10,12]),S=R.pick([60,100,120,150,153,200]),k=R.int(Math.ceil(S/n)+5,Math.floor(S/2));const rest=S-k,den=(n-1)*S;if(rest<=0)return null;
  return{q:`A ${n}-sided die has faces numbered $1$ to $${n}$. The die is constructed so that the probability of obtaining the number $1$ is greater than the probability of obtaining any of the other numbers. The numbers $2$ to $${n}$ are equally likely to occur. When the die is rolled $${S}$ times, a $1$ is obtained $${k}$ times. By using the relative frequency of rolling a $1$, estimate the probability of rolling a $${n}$.`,
   sol:[`Relative frequency of a $1$: $${fu(k,S)}$`,`The other ${n-1} numbers share the remaining probability equally: $1 - ${fu(k,S)} = ${fu(rest,S)}$`,`$$P(${n}) = ${fu(rest,S)} \\div ${n-1} = ${fu(rest,den)}${fr(rest,den)!==fu(rest,den)?' = '+fr(rest,den):''}$$`],ans:`$${fr(rest,den)}$`,chk:()=>rest>0}}));

S2.addHsc(E);
})();
