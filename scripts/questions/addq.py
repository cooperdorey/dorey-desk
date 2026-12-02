"""addq.py LESSON.html SPEC.py : append Questions cards (tiers, Conceptual, Revision) to a lesson file, numbered 1..N.
SPEC defines EP (episode text), TIERS=[(for_we_dos, [(prompt, solution),...]), ...], CONC=[...], REV=[...]; prompts may use pt()/M()."""
import sys,os,re,runpy
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))   # specs can `from figs import plot, figs, plotY, sector`
F,SP=sys.argv[1],sys.argv[2]
g=runpy.run_path(SP)
EP=g['EP']
def card(name,items):
    o=[f'<div class="c"><div class="h">Questions {name}<span>{EP}</span></div><div class="b"><div class="qs">']
    for p,s in items: o.append(f'<div class="q"><div class="qt"><span class="qn">0.</span> {p}</div><div class="ws">{s}</div></div>')
    o.append('</div></div></div>'); return '\n'.join(o)
out=['','<!-- Questions cards: Present only, plus the A4 sheet. "for:" lists the We Do slides that show the Questions button; Conceptual and Revision are sheet only. -->']
for i,(wd,items) in enumerate(g['TIERS'],1):
    out.append(f'<!-- for: {wd} -->'); out.append(card(f'Tier {i}',items)); out.append('')
out.append(card('Conceptual',g['CONC'])); out.append(''); out.append(card('Revision',g['REV'])); out.append('')
s=open(F).read()
assert 'Questions Tier' not in s, 'already has Questions cards'
s=s.rstrip('\n')+'\n'+'\n'.join(out)
c=[0]
def num(m): c[0]+=1; return f'<span class="qn">{c[0]}.</span>'
s=re.sub(r'<span class="qn">\d+\.</span>',num,s)
open(F,'w').write(s); print(F.split('/')[-1],c[0],'questions')
