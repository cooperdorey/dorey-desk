"""addq.py LESSON.html SPEC.py : append Questions cards (tiers, Conceptual, Revision) to a lesson file, numbered 1..N.
SPEC defines EP (episode text), TIERS=[(for_we_dos, [(prompt, solution),...]), ...], CONC=[...], REV=[...]; prompts may use pt()/M()."""
import sys,os,re,runpy
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))   # specs can `from figs import plot, figs, plotY, sector`
args=[a for a in sys.argv[1:] if not a.startswith('--')]
opt={a.split('=')[0]:int(a.split('=')[1]) for a in sys.argv[1:] if a.startswith('--') and '=' in a and a.split('=')[1].isdigit()}
F,SP=args[0],args[1]
g=runpy.run_path(SP)
def trim(items,n):
    """--tier=N / --conc=N / --rev=N: keep N questions spread easiest to hardest; skip ones that lean on another question ('the same', 'above')."""
    if not n or len(items)<=n: return items
    ok=[i for i,(p,s) in enumerate(items) if not re.search(r'\b(same|above|previous|earlier|again)\b',p,re.I)]
    pool=ok if len(ok)>=n else list(range(len(items)))
    idx=sorted({pool[round(k*(len(pool)-1)/(n-1))] for k in range(n)}) if n>1 else [pool[0]]
    return [items[i] for i in idx]
drop=[]
for a in sys.argv[1:]:
    if a.startswith('--drop='): drop=[int(x) for x in a[7:].split(',')]
if drop:   # --drop=1,3,5 leaves those tiers off the sheet; their We Do slides join the nearest kept tier
    T=[list(t) for t in g['TIERS']]; keep=[i for i in range(len(T)) if i+1 not in drop]
    for i in range(len(T)):
        if i not in keep:
            j=max([k for k in keep if k<i] or [min(k for k in keep if k>i)]); T[j][0]=','.join(sorted(set((T[j][0]+','+T[i][0]).split(',')),key=int))
    g['TIERS']=[tuple(T[i]) for i in keep]
g['TIERS']=[(w,trim(it,opt.get('--tier'))) for w,it in g['TIERS']]
g['CONC']=trim(g['CONC'],opt.get('--conc')); g['REV']=trim(g['REV'],opt.get('--rev'))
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
