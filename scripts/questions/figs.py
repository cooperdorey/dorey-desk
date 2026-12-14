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

# ---- Standard 1 diagrams: right-angled triangles, rectangles, elevation / depression, bearings ----
_SV='<svg viewBox="0 0 %d %d" width="%d" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Arial,sans-serif" font-size="12">'
_ST='fill="#BDD7EE" stroke="#1F4E79" stroke-width="1.6"'
def _t(x,y,s,anchor='middle',it=False): return f'<text x="{_f(x)}" y="{_f(y)}" text-anchor="{anchor}"{" font-style=\"italic\"" if it else ""}>{s}</text>'
def tri(v=None,hz=None,hyp=None,angle=None,at='base',names=None,flip=False,w=190,h=120):
    """Right-angled triangle, right angle at the bottom corner. v / hz / hyp: side labels (strings, '?' for unknown, None for none).
    angle: label for the marked angle (e.g. 'θ', '35°'); at='base' puts it at the far end of the base, 'top' at the top vertex.
    names: three vertex letters (bottom-right-angle, other base end, top). flip=True mirrors it."""
    pw,ph=w-80,h-44; bx=46 if not flip else 46+pw; by=ph+14; ex=bx+(pw if not flip else -pw); ty=14
    o=[_SV%(w,h,w)+f'<polygon points="{bx},{by} {ex},{by} {bx},{ty}" {_ST}/>']
    s=10*(1 if not flip else -1); o.append(f'<polyline points="{bx+s},{by} {bx+s},{by-10} {bx},{by-10}" fill="none" stroke="#1F4E79"/>')
    if hz: o.append(_t((bx+ex)/2,by+16,hz))
    if v: o.append(_t(bx-(8 if not flip else -8),(by+ty)/2+4,v,'end' if not flip else 'start'))
    if hyp: o.append(_t((ex+bx)/2+(14 if not flip else -14),(by+ty)/2-6,hyp,'start' if not flip else 'end'))
    if angle:
        if at=='base': o.append(_t(ex+(-30 if not flip else 30),by-5,angle))
        else: o.append(_t(bx+(12 if not flip else -12),ty+32,angle,'start' if not flip else 'end'))
    if names:
        a,b,c=names; o.append(_t(bx-(10 if not flip else -10),by+4,a,'end' if not flip else 'start',True)+_t(ex+(10 if not flip else -10),by+4,b,'start' if not flip else 'end',True)+_t(bx,ty-3,c,'middle',True))
    o.append('</svg>'); return '<div class="fig">'+''.join(o)+'</div>'
def rect(wl,hl,dl=None,w=190,h=110):
    """Rectangle with width label, height label and optional diagonal label."""
    x0,y0,x1,y1=40,10,w-20,h-30
    o=[_SV%(w,h,w)+f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" {_ST}/>']
    o.append(_t((x0+x1)/2,y1+16,wl)); o.append(_t(x0-6,(y0+y1)/2+4,hl,'end'))
    if dl: o.append(f'<line x1="{x0}" y1="{y1}" x2="{x1}" y2="{y0}" stroke="#C65911" stroke-width="1.4" stroke-dasharray="4,3"/>'+_t((x0+x1)/2+8,(y0+y1)/2-4,dl,'start'))
    o.append('</svg>'); return '<div class="fig">'+''.join(o)+'</div>'
def elev(angle,hlabel=None,dlabel=None,depression=False,w=230,h=130):
    """Observer on the left looking at a point: elevation (point above) or depression (point below). Labels: height, horizontal distance."""
    gy=h-26; ex,ey=(34,gy-6) if not depression else (58,24)
    tx,ty=w-34,(26 if not depression else gy)
    o=[_SV%(w,h,w)+f'<line x1="10" y1="{gy}" x2="{w-10}" y2="{gy}" stroke="#333" stroke-width="1.2"/>']
    o.append(f'<line x1="{ex}" y1="{ey}" x2="{ex}" y2="{gy}" stroke="#555" stroke-width="2"/>' if depression else '')
    o.append(f'<line x1="{tx}" y1="{ty if not depression else 24}" x2="{tx}" y2="{gy}" stroke="#1F4E79" stroke-width="2"/>' if not depression else '')
    o.append(f'<line x1="{ex}" y1="{ey}" x2="{tx}" y2="{ty}" stroke="#C65911" stroke-width="1.6"/>')
    o.append(f'<line x1="{ex}" y1="{ey}" x2="{tx}" y2="{ey}" stroke="#777" stroke-dasharray="4,3"/>')
    o.append(_t(ex+44,ey+(-6 if not depression else 16),angle))
    if hlabel: o.append(_t(tx+8 if not depression else ex-8,(gy+(ty if not depression else ey))/2+4,hlabel,'start' if not depression else 'end'))
    if dlabel: o.append(_t((ex+tx)/2,gy+16,dlabel))
    o.append('</svg>'); return '<div class="fig">'+''.join(o)+'</div>'
def bearing(legs,w=None,h=None,names=None):
    """Compass diagram: legs = list of (bearing_degrees, label) walked from a start point, drawn at their true bearings with a north
    line at the start. A leg is drawn to scale when its label starts with a number ('8 km', '700 m'); otherwise it gets a standard length.
    names: letters for the points (e.g. 'ABC')."""
    import re
    pts=[(0.0,0.0)]; L=[]
    for b,lab in legs:
        m=re.match(r'\s*([0-9]+(?:\.[0-9]+)?)',lab); L.append(float(m.group(1)) if m else None)
    known=[v for v in L if v]; ref=(sum(known)/len(known)) if known else 1.0
    L=[v if v else ref for v in L]
    x=y=0.0
    for (b,lab),d in zip(legs,L):
        r=math.radians(b); x+=d*math.sin(r); y+=d*math.cos(r); pts.append((x,y))     # y up = north
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]+[0.0]
    span=max(max(xs)-min(xs),max(ys)-min(ys),1e-9); sc=76.0/span
    ytop=max(ys)+20/sc
    PAD=36
    minx,maxx=min(xs),max(xs); miny=min(ys)
    W=(maxx-minx)*sc+2*PAD; H=(ytop-miny)*sc+2*PAD-10
    X=lambda v:PAD+(v-minx)*sc; Y=lambda v:PAD-10+(ytop-v)*sc
    ext=[(X(minx),X(maxx),Y(ytop)-18,Y(miny))]      # pixel extents (x0,x1,y0,y1) of everything drawn
    o=['@@SVG@@' if False else f'<svg viewBox="@VB@" width="@W@" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Arial,sans-serif" font-size="11.5">']
    halo='stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round"'
    o.append(f'<line x1="{_f(X(0))}" y1="{_f(Y(0))}" x2="{_f(X(0))}" y2="{_f(Y(ytop))}" stroke="#777" stroke-width="1.2" stroke-dasharray="4,3"/>')
    o.append(f'<path d="M{_f(X(0)-4)},{_f(Y(ytop)+9)} L{_f(X(0))},{_f(Y(ytop))} L{_f(X(0)+4)},{_f(Y(ytop)+9)}" fill="none" stroke="#777" stroke-width="1.2"/>')
    o.append(f'<text x="{_f(X(0))}" y="{_f(Y(ytop)-5)}" text-anchor="middle" font-weight="bold" fill="#444">N</text>')
    cx=sum(X(p[0]) for p in pts)/len(pts); cy=sum(Y(p[1]) for p in pts)/len(pts)
    for i,((b,lab),(p,q)) in enumerate(zip(legs,zip(pts,pts[1:]))):
        x1,y1,x2,y2=X(p[0]),Y(p[1]),X(q[0]),Y(q[1])
        o.append(f'<line x1="{_f(x1)}" y1="{_f(y1)}" x2="{_f(x2)}" y2="{_f(y2)}" stroke="#1F4E79" stroke-width="2.2"/>')
        mx,my=(x1+x2)/2,(y1+y2)/2; dx,dy=x2-x1,y2-y1; n=math.hypot(dx,dy) or 1
        nx,ny=-dy/n,dx/n                                    # unit normal; choose the side away from the path's centre
        if (mx+nx-cx)*nx+(my+ny-cy)*ny<0: nx,ny=-nx,-ny
        lx,ly=mx+nx*11,my+ny*11+4
        anchor='middle' if abs(nx)<0.5 else ('start' if nx>0 else 'end')
        tw=6.4*len(lab); ext.append((lx-(tw/2 if anchor=='middle' else (0 if anchor=='start' else tw)),lx+(tw/2 if anchor=='middle' else (tw if anchor=='start' else 0)),ly-12,ly+4))
        tw=6.4*len(lab); ext.append((lx-(tw/2 if anchor=='middle' else (0 if anchor=='start' else tw)),lx+(tw/2 if anchor=='middle' else (tw if anchor=='start' else 0)),ly-12,ly+4))
        o.append(f'<text x="{_f(lx)}" y="{_f(ly)}" text-anchor="{anchor}" fill="#C65911" {halo}>{lab}</text>')
    for i,(px,py) in enumerate(pts):
        o.append(f'<circle cx="{_f(X(px))}" cy="{_f(Y(py))}" r="3" fill="#1F4E79"/>')
        if names and i<len(names):
            ox,oy=X(px)-cx,Y(py)-cy; n=math.hypot(ox,oy) or 1
            if i==0 and len(pts)>1: ox,oy=-0.7,0.7; n=1
            ext.append((X(px)+ox/n*11-8,X(px)+ox/n*11+8,Y(py)+oy/n*11-10,Y(py)+oy/n*11+6))
            o.append(f'<text x="{_f(X(px)+ox/n*11)}" y="{_f(Y(py)+oy/n*11+4)}" text-anchor="middle" font-style="italic" font-weight="bold" {halo}>{names[i]}</text>')
    x0=min(e[0] for e in ext)-10; x1=max(e[1] for e in ext)+10; y0=min(e[2] for e in ext)-2; y1=max(e[3] for e in ext)+14
    o[0]=o[0].replace('@VB@',f'{_f(x0)} {_f(y0)} {_f(x1-x0)} {_f(y1-y0)}').replace('@W@',_f(x1-x0))
    o.append('</svg>'); return '<div class="fig">'+''.join(o)+'</div>'
