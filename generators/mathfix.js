// Shared by the generator pages: tidy the MathML that KaTeX writes so brackets, signs and function names sit as in print.
// Load after engine.js; each page's render() calls these on the element it has just rendered.

// \left…\right only stretches around fractions and matrices; other brackets stay text size
function evenBrackets(el){el.querySelectorAll('mrow').forEach(row=>{const k=[...row.children],f=k[0],l=k[k.length-1];
 if(!f||f===l||f.tagName.toLowerCase()!=='mo'||l.tagName.toLowerCase()!=='mo')return;
 if(f.getAttribute('fence')!=='true'||l.getAttribute('fence')!=='true')return;
 if(row.querySelector('mfrac, mtable'))return;
 [f,l].forEach(mo=>{mo.setAttribute('stretchy','false');mo.setAttribute('lspace','0');mo.setAttribute('rspace','0')})})}

// a minus at the start (or straight after an operator or opening bracket) is a sign, not subtraction: no gap after it
function unaryMinus(el){el.querySelectorAll('mo').forEach(mo=>{const t=mo.textContent;if(t!=='−'&&t!=='-')return;
 const prev=mo.previousElementSibling;if(prev&&!(prev.tagName.toLowerCase()==='mo'&&!/^[)\]|}]$/.test(prev.textContent)))return;
 mo.setAttribute('lspace','0');mo.setAttribute('rspace','0')})}

// a thin space either side of sin, cos, ln, log … (browsers draw the function-application mark with no gap)
function fnSpace(el){el.querySelectorAll('mo').forEach(mo=>{if(mo.textContent!=='\u2061')return;
 let nx=mo.nextElementSibling;while(nx&&nx.tagName.toLowerCase()==='mrow')nx=nx.firstElementChild;
 if(!(nx&&nx.tagName.toLowerCase()==='mo'&&/^[(\[]$/.test(nx.textContent)))mo.setAttribute('rspace','0.17em');
 const fn=mo.previousElementSibling,before=fn&&fn.previousElementSibling;
 if(before&&before.tagName.toLowerCase()!=='mo'){const sp=document.createElementNS('http://www.w3.org/1998/Math/MathML','mspace');sp.setAttribute('width','0.17em');fn.before(sp)}})}
