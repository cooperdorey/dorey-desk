import math
def _f(v): return ('%.1f'%v)
def plot(fn,a,b,xr=None,yr=None,shade=True,strips=None,w=170,h=108,label=None,marks=None):
    """Graph of y=fn(x) with the region between it and the x-axis on [a,b] shaded (blue above, red below)."""
    N=240; xs=[a+(b-a)*i/N for i in range(N+1)]
    ys=[fn(x) for x in xs]
    xlo,xhi=xr if xr else (min(a,0)-(b-a)*.12-.3, max(b,0)+(b-a)*.12+.3)
    ylo,yhi=yr if yr else (min(0,min(ys))-.12*(max(ys)-min(ys)+1)-.2, max(0,max(ys))+.18*(max(ys)-min(ys)+1)+.2)
    L,R,T,B=26,w-8,8,h-20
    X=lambda x:L+(x-xlo)/(xhi-xlo)*(R-L); Y=lambda y:B-(y-ylo)/(yhi-ylo)*(B-T)
    # axes cross at (0,0) if inside the view
    ax=X(0) if xlo<=0<=xhi else L; ay=Y(0) if ylo<=0<=yhi else B
    o=[f'<svg viewBox="0 0 {w} {h}" width="{w}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Arial,sans-serif" font-size="10">']
    if shade:
        # split the shaded region at sign changes
        seg=[];cur=[(xs[0],ys[0])]
        for i in range(1,N+1):
            if (ys[i-1]<0)!=(ys[i]<0) and ys[i-1]!=0 and ys[i]!=0:
                t=ys[i-1]/(ys[i-1]-ys[i]); xz=xs[i-1]+t*(xs[i]-xs[i-1])
                cur.append((xz,0)); seg.append(cur); cur=[(xz,0)]
            cur.append((xs[i],ys[i]))
        seg.append(cur)
        for sg in seg:
            mid=sum(p[1] for p in sg)/len(sg)
            pts=[(sg[0][0],0)]+sg+[(sg[-1][0],0)]
            o.append('<polygon points="'+' '.join(f'{_f(X(x))},{_f(Y(y))}' for x,y in pts)+f'" fill="{"#BDD7EE" if mid>=0 else "#F4B6B6"}" stroke="none"/>')
    if strips:
        for s in strips: o.append(f'<line x1="{_f(X(s))}" y1="{_f(Y(0))}" x2="{_f(X(s))}" y2="{_f(Y(fn(s)))}" stroke="#7a8fa6" stroke-width="1" stroke-dasharray="3,2"/>')
    o.append(f'<line x1="{L}" y1="{_f(ay)}" x2="{R}" y2="{_f(ay)}" stroke="#333" stroke-width="1.2"/><line x1="{_f(ax)}" y1="{T}" x2="{_f(ax)}" y2="{B}" stroke="#333" stroke-width="1.2"/>')
    o.append(f'<text x="{R-6}" y="{_f(ay-4)}" font-style="italic">x</text><text x="{_f(ax+4)}" y="{T+8}" font-style="italic">y</text>')
    # curve over the visible window
    M=300; cs=[xlo+(xhi-xlo)*i/M for i in range(M+1)]
    pts=[(x,fn(x)) for x in cs if a-1e-9<=x<=b+1e-9 and ylo<=fn(x)<=yhi]
    o.append('<polyline fill="none" stroke="#1F4E79" stroke-width="2" points="'+' '.join(f'{_f(X(x))},{_f(Y(y))}' for x,y in pts)+'"/>')
    for v in (marks if marks is not None else [a,b]):
        if abs(v)>1e-9: o.append(f'<line x1="{_f(X(v))}" y1="{_f(ay-3)}" x2="{_f(X(v))}" y2="{_f(ay+3)}" stroke="#333"/><text x="{_f(X(v))}" y="{_f(min(ay+14,h-3) if ay+14<h else h-3)}" text-anchor="middle">{("%g"%v).replace("-","−")}</text>')
    if label: o.append(f'<text x="{_f(X(b)-4)}" y="{_f(Y(fn(b))-6)}" text-anchor="end" fill="#1F4E79" font-style="italic">{label}</text>')
    o.append('</svg>'); return '<div class="fig">'+''.join(o)+'</div>'

def figs(*items,labels=False):
    if labels: items=['<div class="fl">(%s)</div>%s'%(chr(97+i),it) for i,it in enumerate(items)]
    return '<div class="figs">'+''.join(items)+'</div>'

def sector(r_label='6 cm',angle='π/3',w=170,h=130):
    cx,cy,r=30,h-20,100; th=math.pi/3
    ax,ay=cx+r,cy; bx,by=cx+r*math.cos(th),cy-r*math.sin(th)
    return ('<div class="fig"><svg viewBox="0 0 %d %d" width="%d" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Arial,sans-serif" font-size="11">'%(w+40,h,w+40)
      +f'<path d="M{cx},{cy} L{ax},{ay} A{r},{r} 0 0 0 {_f(bx)},{_f(by)} Z" fill="#BDD7EE" stroke="#1F4E79" stroke-width="1.6"/>'
      +f'<text x="{cx-14}" y="{cy+4}" font-style="italic">O</text><text x="{ax+4}" y="{ay+4}" font-style="italic">A</text><text x="{_f(bx+3)}" y="{_f(by-3)}" font-style="italic">B</text>'
      +f'<text x="{cx+22}" y="{cy-6}">{angle}</text><text x="{_f(cx+r/2-14)}" y="{cy+14}">{r_label}</text></svg></div>')

def plotY(g,y1,y2,w=170,h=108,color='#BDD7EE',marks=None,xr=None,yr=None):
    """Region between the curve x=g(y) and the y-axis for y1<=y<=y2 (curve drawn as y=f(x))."""
    N=240; ys=[y1+(y2-y1)*i/N for i in range(N+1)]; xs=[g(y) for y in ys]
    xlo,xhi=xr if xr else (min(0,min(xs))-.25*(max(xs)-min(xs)+1)*.5-.2, max(0,max(xs))+.2*(max(xs)-min(xs)+1)+.2)
    ylo,yhi=yr if yr else (min(0,y1)-.12*(y2-y1)-.2, max(0,y2)+.15*(y2-y1)+.2)
    L,R,T,B=26,w-8,8,h-20
    X=lambda x:L+(x-xlo)/(xhi-xlo)*(R-L); Y=lambda y:B-(y-ylo)/(yhi-ylo)*(B-T)
    ax=X(0) if xlo<=0<=xhi else L; ay=Y(0) if ylo<=0<=yhi else B
    o=[f'<svg viewBox="0 0 {w} {h}" width="{w}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Arial,sans-serif" font-size="10">']
    pts=[(0,y1)]+list(zip(xs,ys))+[(0,y2)]
    o.append('<polygon points="'+' '.join(f'{_f(X(x))},{_f(Y(y))}' for x,y in pts)+f'" fill="{color}" stroke="none"/>')
    for v in (marks if marks is not None else [y1,y2]):
        o.append(f'<line x1="{_f(ax)}" y1="{_f(Y(v))}" x2="{_f(X(g(v)) if y1<=v<=y2 else ax)}" y2="{_f(Y(v))}" stroke="#7a8fa6" stroke-width="1" stroke-dasharray="3,2"/>')
        o.append(f'<text x="{_f(ax-4)}" y="{_f(Y(v)+3)}" text-anchor="end">{("%g"%v).replace("-","−")}</text>')
    o.append(f'<line x1="{L}" y1="{_f(ay)}" x2="{R}" y2="{_f(ay)}" stroke="#333" stroke-width="1.2"/><line x1="{_f(ax)}" y1="{T}" x2="{_f(ax)}" y2="{B}" stroke="#333" stroke-width="1.2"/>')
    o.append(f'<text x="{R-6}" y="{_f(ay+11)}" font-style="italic">x</text><text x="{_f(ax+4)}" y="{T+8}" font-style="italic">y</text>')
    o.append('<polyline fill="none" stroke="#1F4E79" stroke-width="2" points="'+' '.join(f'{_f(X(x))},{_f(Y(y))}' for x,y in zip(xs,ys))+'"/>')
    o.append('</svg>'); return '<div class="fig">'+''.join(o)+'</div>'
