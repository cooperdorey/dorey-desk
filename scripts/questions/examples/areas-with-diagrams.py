import math
from figs import plot,plotY,figs
Y=lambda g,a,b,**k: plotY(g,a,b,**k)
P=lambda f,a,b,**k: plot(f,a,b,**k)
sq=math.sqrt; cb=lambda v: math.copysign(abs(v)**(1/3),v); e=math.e; ln=math.log
EP='Episode 11 · Areas to the y-axis'
def pt(l,t,m=None): return f'<div class="pt">({l}) {t}'+(f' <em class="mk">({m} mark{"s" if m>1 else ""})</em>' if m else '')+'</div>'
I=lambda a,b,f: r'$\displaystyle\int_{%s}^{%s}%s\,dy$'%(a,b,f)
AY='Find the area between the curve, the $y$-axis and the given lines.'
TIERS=[
('1',[
 ('Write $x$ in terms of $y$.'+pt('a','$y=x^{2}$')+pt('b','$y=x^{3}$')+pt('c',r'$y=\dfrac{1}{x}$')+pt('d','$y=x^{2}+1$'),r'a) $x=\sqrt{y}$ (for $x\ge0$)<br>b) $x=\sqrt[3]{y}$<br>c) $x=\dfrac{1}{y}$<br>d) $x=\sqrt{y-1}$ (for $x\ge0$)'),
 ('Write $x$ in terms of $y$.'+pt('a','$y=x^{2}+4$')+pt('b','$y=3x$')+pt('c',r'$y=\ln x$')+pt('d','$y=e^{x}$')+pt('e',r'$y=\sqrt{x}$'),r'a) $x=\sqrt{y-4}$<br>b) $x=\dfrac{y}{3}$<br>c) $x=e^{y}$<br>d) $x=\ln y$<br>e) $x=y^{2}$'),
 (r'For $y=2x+1$, write the integral $\displaystyle\int x\,dy$ for the area between the line, the $y$-axis, $y=1$ and $y=5$, then evaluate it.'+Y(lambda y:(y-1)/2,1,5),r'$x=\dfrac{y-1}{2}$<br>$\int_{1}^{5}\dfrac{y-1}{2}\,dy=\left[\dfrac{(y-1)^{2}}{4}\right]_{1}^{5}=4$'),
 ('Write $x$ in terms of $y$.'+pt('a','$y=x^{2}-3$')+pt('b','$y=5x$')+pt('c',r'$y=\dfrac{2}{x}$')+pt('d','$y=x^{3}+1$'),r'a) $x=\sqrt{y+3}$ (for $x\ge0$)<br>b) $x=\dfrac{y}{5}$<br>c) $x=\dfrac{2}{y}$<br>d) $x=\sqrt[3]{y-1}$'),
 (r'For $y=3x-2$, write the integral $\displaystyle\int x\,dy$ for the area between the line, the $y$-axis, $y=1$ and $y=7$, then evaluate it.'+Y(lambda y:(y+2)/3,1,7),r'$x=\dfrac{y+2}{3}$<br>$\int_{1}^{7}\dfrac{y+2}{3}\,dy=\left[\dfrac{(y+2)^{2}}{6}\right]_{1}^{7}=\dfrac{81-9}{6}=12$'),
]),
('2',[
 (AY+pt('a','$y=x^{2}$ ($x\\ge0$), $y=1$, $y=4$')+pt('b','$y=x^{3}$ ($x\\ge0$), $y=1$, $y=8$')+pt('c',r'$y=\sqrt{x}$, $y=1$, $y=3$')+figs(Y(sq,1,4),Y(lambda y:y**(1/3),1,8),Y(lambda y:y*y,1,3),labels=True),
  r'a) $\int_{1}^{4}\sqrt{y}\,dy=\left[\dfrac{2}{3}y^{\frac{3}{2}}\right]_{1}^{4}=\dfrac{14}{3}$<br>b) $\int_{1}^{8}y^{\frac{1}{3}}\,dy=\left[\dfrac{3}{4}y^{\frac{4}{3}}\right]_{1}^{8}=\dfrac{45}{4}$<br>c) $\int_{1}^{3}y^{2}\,dy=\left[\dfrac{y^{3}}{3}\right]_{1}^{3}=\dfrac{26}{3}$'),
 (r'Find the area bounded by $y=x^{3}$ (for $x\ge0$), the $y$-axis and the line $y=8$.'+Y(lambda y:y**(1/3),0,8),r'$\int_{0}^{8}y^{\frac{1}{3}}\,dy=\left[\dfrac{3}{4}y^{\frac{4}{3}}\right]_{0}^{8}=12$'),
 (r'Find the area between $y=2x$, the $y$-axis and the lines $y=0$ and $y=6$.'+Y(lambda y:y/2,0,6),r'$\int_{0}^{6}\dfrac{y}{2}\,dy=\left[\dfrac{y^{2}}{4}\right]_{0}^{6}=9$'),
 (AY+pt('a','$y=x^{2}$ ($x\\ge0$), $y=0$, $y=9$')+pt('b','$y=x^{3}$ ($x\\ge0$), $y=0$, $y=27$')+pt('c',r'$y=\sqrt{x}$, $y=0$, $y=4$')+figs(Y(sq,0,9),Y(lambda y:y**(1/3),0,27),Y(lambda y:y*y,0,4),labels=True),
  r'a) $\left[\dfrac{2}{3}y^{\frac{3}{2}}\right]_{0}^{9}=18$<br>b) $\left[\dfrac{3}{4}y^{\frac{4}{3}}\right]_{0}^{27}=\dfrac{243}{4}$<br>c) $\left[\dfrac{y^{3}}{3}\right]_{0}^{4}=\dfrac{64}{3}$'),
 (r'Find the area between $y=3x$, the $y$-axis and the lines $y=0$ and $y=6$.'+Y(lambda y:y/3,0,6),r'$\int_{0}^{6}\dfrac{y}{3}\,dy=\left[\dfrac{y^{2}}{6}\right]_{0}^{6}=6$'),
]),
('3',[
 (r'Find the exact area between $y=x^{2}+1$ ($x\ge0$), the $y$-axis and the lines $y=2$ and $y=5$.'+Y(lambda y:sq(y-1),2,5),r'$x=\sqrt{y-1}$<br>$\int_{2}^{5}\sqrt{y-1}\,dy=\left[\dfrac{2}{3}(y-1)^{\frac{3}{2}}\right]_{2}^{5}=\dfrac{2}{3}(8-1)=\dfrac{14}{3}$'),
 (r'Find the exact area between $y=x^{2}+3$ ($x\ge0$), the $y$-axis and the lines $y=4$ and $y=7$.'+Y(lambda y:sq(y-3),4,7),r'$x=\sqrt{y-3}$<br>$\int_{4}^{7}\sqrt{y-3}\,dy=\left[\dfrac{2}{3}(y-3)^{\frac{3}{2}}\right]_{4}^{7}=\dfrac{2}{3}(8-1)=\dfrac{14}{3}$'),
 (r'Find the exact area between $y=\dfrac{2}{x}$, the $y$-axis and the lines $y=1$ and $y=4$.'+Y(lambda y:2/y,1,4),r'$x=\dfrac{2}{y}$<br>$\int_{1}^{4}\dfrac{2}{y}\,dy=[2\ln y]_{1}^{4}=2\ln4$'),
 (r'Find the exact area between $y=x^{2}+2$ ($x\ge0$), the $y$-axis and the lines $y=3$ and $y=11$.'+Y(lambda y:sq(y-2),3,11),r'$x=\sqrt{y-2}$<br>$\int_{3}^{11}\sqrt{y-2}\,dy=\left[\dfrac{2}{3}(y-2)^{\frac{3}{2}}\right]_{3}^{11}=\dfrac{2}{3}(27-1)=\dfrac{52}{3}$'),
 (r'Find the exact area between $y=\dfrac{3}{x}$, the $y$-axis and the lines $y=1$ and $y=e$.'+Y(lambda y:3/y,1,e,marks=[1]),r'$x=\dfrac{3}{y}$<br>$\int_{1}^{e}\dfrac{3}{y}\,dy=[3\ln y]_{1}^{e}=3$'),
]),
('4',[
 (r'The curve $y=2^{x}$ meets $y=1$ at $x=0$ and $y=8$ at $x=3$. Find the exact area between the curve, the $y$-axis and the lines $y=1$ and $y=8$.'+Y(lambda y:ln(y)/ln(2),1,8),r'$x=\log_{2}y=\dfrac{\ln y}{\ln2}$<br>$\int_{1}^{8}\dfrac{\ln y}{\ln2}\,dy=\dfrac{1}{\ln2}[y\ln y-y]_{1}^{8}=\dfrac{8\ln8-8+1}{\ln2}=\dfrac{24\ln2-7}{\ln2}=24-\dfrac{7}{\ln2}$'),
 (r'Use the reflection in $y=x$ to show that the area between $y=\log_{2}x$, the $x$-axis and $x=8$ is $24-\dfrac{7}{\ln2}$.'+P(lambda x:ln(x)/ln(2),1,8,marks=[1,8]),r'Reflecting in $y=x$ turns $y=\log_{2}x$ into $y=2^{x}$ and the region into the one in the previous question.<br>Reflection keeps areas, so the area is $24-\dfrac{7}{\ln2}$.'),
 (r'Find the area between $y=\log_{3}x$, the $x$-axis and $x=9$ in exact form.'+P(lambda x:ln(x)/ln(3),1,9,marks=[1,9]),r'$\int_{1}^{9}\dfrac{\ln x}{\ln3}\,dx=\dfrac{1}{\ln3}[x\ln x-x]_{1}^{9}=\dfrac{9\ln9-9+1}{\ln3}=\dfrac{18\ln3-8}{\ln3}=18-\dfrac{8}{\ln3}$'),
 (r'The curve $y=4^{x}$ meets $y=1$ at $x=0$ and $y=16$ at $x=2$. Find the exact area between the curve, the $y$-axis and the lines $y=1$ and $y=16$.'+Y(lambda y:ln(y)/ln(4),1,16),r'$x=\dfrac{\ln y}{\ln4}$<br>$\int_{1}^{16}\dfrac{\ln y}{\ln4}\,dy=\dfrac{1}{\ln4}[y\ln y-y]_{1}^{16}=\dfrac{16\ln16-15}{\ln4}=\dfrac{64\ln2-15}{2\ln2}=32-\dfrac{15}{2\ln2}$'),
 (r'Find the area between $y=\log_{2}x$, the $x$-axis and $x=4$ in exact form.'+P(lambda x:ln(x)/ln(2),1,4,marks=[1,4]),r'$\int_{1}^{4}\dfrac{\ln x}{\ln2}\,dx=\dfrac{1}{\ln2}[x\ln x-x]_{1}^{4}=\dfrac{4\ln4-3}{\ln2}=8-\dfrac{3}{\ln2}$'),
]),
('5',[
 (r'Find the exact area between $y=\ln x$, the $y$-axis and the lines $y=0$ and $y=3$.'+Y(lambda y:math.exp(y),0,3),r'$x=e^{y}$<br>$\int_{0}^{3}e^{y}\,dy=\left[e^{y}\right]_{0}^{3}=e^{3}-1$'),
 (r'The region is bounded by $y=e^{x}$, the $y$-axis and the line $y=e^{2}$. Find its exact area by integrating with respect to $x$.'+P(lambda x:math.exp(x),0,2,shade=False,marks=[2])+'',r'The region lies between $y=e^{x}$ and $y=e^{2}$ for $0\le x\le2$.<br>$\int_{0}^{2}\left(e^{2}-e^{x}\right)dx=\left[e^{2}x-e^{x}\right]_{0}^{2}=\left(2e^{2}-e^{2}\right)-(0-1)=e^{2}+1$'),
 (r'Show that the area between $y=\ln x$, the $x$-axis and $x=e$ is $1$ square unit, using the $y$-axis. (The rectangle $0\le x\le e$, $0\le y\le1$ has area $e$.)'+Y(lambda y:math.exp(y),0,1),r'The area between the curve and the $y$-axis from $y=0$ to $y=1$ is $\int_{0}^{1}e^{y}\,dy=e-1$.<br>The required area is the rectangle minus this: $e-(e-1)=1$.'),
 (r'Find the exact area between $y=\ln x$, the $y$-axis and the lines $y=0$ and $y=2$.'+Y(lambda y:math.exp(y),0,2),r'$\int_{0}^{2}e^{y}\,dy=e^{2}-1$'),
 (r'The region is bounded by $y=e^{2x}$, the $y$-axis and the line $y=e^{4}$. Find its exact area by integrating with respect to $x$.',r'$e^{2x}=e^{4}$ at $x=2$.<br>$\int_{0}^{2}\left(e^{4}-e^{2x}\right)dx=\left[e^{4}x-\dfrac{e^{2x}}{2}\right]_{0}^{2}=\left(2e^{4}-\dfrac{e^{4}}{2}\right)+\dfrac{1}{2}=\dfrac{3e^{4}+1}{2}$'),
]),
('5',[
 (r'The curve $y=x^{3}$ is drawn for $-2\le x\le2$. Find the total area between the curve and the $y$-axis from $y=-8$ to $y=8$.'+Y(cb,-8,8),r'The two halves are equal.<br>$2\int_{0}^{8}y^{\frac{1}{3}}\,dy=2\times12=24$'),
 (r'Find the area between the curve $y=x^{2}$ ($x\le0$), the $y$-axis and the lines $y=1$ and $y=9$.'+Y(lambda y:-sq(y),1,9),r'$x=-\sqrt{y}$, and the area is positive.<br>$\int_{1}^{9}\sqrt{y}\,dy=\dfrac{2}{3}(27-1)=\dfrac{52}{3}$'),
 (r'Find the area between $y=x^{3}$, the $y$-axis and the lines $y=-1$ and $y=27$.'+Y(cb,-1,27),r'$x=\sqrt[3]{y}$, which is negative for $y<0$.<br>$\int_{-1}^{0}|y|^{\frac{1}{3}}\,dy=\dfrac{3}{4}$ and $\int_{0}^{27}y^{\frac{1}{3}}\,dy=\dfrac{243}{4}$<br>Area $=\dfrac{3}{4}+\dfrac{243}{4}=\dfrac{123}{2}$'),
 (r'Find the area between $y=x^{3}$, the $y$-axis and the lines $y=-8$ and $y=1$.'+Y(cb,-8,1),r'$\int_{-8}^{0}|y|^{\frac{1}{3}}\,dy=12$ and $\int_{0}^{1}y^{\frac{1}{3}}\,dy=\dfrac{3}{4}$<br>Area $=12+\dfrac{3}{4}=\dfrac{51}{4}$'),
 (r'Find the area between $y=x^{2}+1$ ($x\le0$), the $y$-axis and the lines $y=1$ and $y=10$.'+Y(lambda y:-sq(y-1),1,10),r'$x=-\sqrt{y-1}$<br>$\int_{1}^{10}\sqrt{y-1}\,dy=\dfrac{2}{3}\times27=18$'),
]),
('5',[
 (r'Find the area bounded by $y=x^{2}$, $x=2$ and the $x$-axis in two ways: by $dx$, and as a rectangle minus the area to the left found with $dy$.'+P(lambda x:x*x,0,2,marks=[2]),r'By $dx$: $\int_{0}^{2}x^{2}\,dx=\dfrac{8}{3}$<br>By $dy$: the rectangle $0\le x\le2$, $0\le y\le4$ has area $8$.<br>Left of the curve: $\int_{0}^{4}\sqrt{y}\,dy=\dfrac{16}{3}$<br>Area $=8-\dfrac{16}{3}=\dfrac{8}{3}$'),
 (r'The region is bounded by $y=2^{x}$, the $y$-axis and the line $y=4$. Find its exact area.'+P(lambda x:2**x,0,2,shade=False,marks=[2]),r'$2^{x}=4$ at $x=2$.<br>$\int_{0}^{2}\left(4-2^{x}\right)dx=\left[4x-\dfrac{2^{x}}{\ln2}\right]_{0}^{2}=8-\dfrac{3}{\ln2}$'),
 (r'The region is bounded by $y=e^{x}$, the $y$-axis and the line $y=e^{3}$. Find its exact area.',r'$\int_{0}^{3}\left(e^{3}-e^{x}\right)dx=\left[e^{3}x-e^{x}\right]_{0}^{3}=\left(3e^{3}-e^{3}\right)+1=2e^{3}+1$'),
 (r'Find the area bounded by $y=x^{3}$, $x=2$ and the $x$-axis in two ways: by $dx$, and as a rectangle minus the area to the left found with $dy$.'+P(lambda x:x**3,0,2,marks=[2]),r'By $dx$: $\int_{0}^{2}x^{3}\,dx=4$<br>By $dy$: the rectangle $0\le x\le2$, $0\le y\le8$ has area $16$.<br>Left of the curve: $\int_{0}^{8}y^{\frac{1}{3}}\,dy=12$<br>Area $=16-12=4$'),
 (r'The region is bounded by $y=e^{x/2}$, the $y$-axis and the line $y=e^{2}$. Find its exact area.',r'$e^{x/2}=e^{2}$ at $x=4$.<br>$\int_{0}^{4}\left(e^{2}-e^{x/2}\right)dx=\left[e^{2}x-2e^{x/2}\right]_{0}^{4}=\left(4e^{2}-2e^{2}\right)+2=2e^{2}+2$'),
]),
]
CONC=[
 (r'Explain why the limits are $y$-values when integrating $\displaystyle\int x\,dy$.',r'The variable of integration is $y$, so the limits must be values of $y$: they say where the strips start and stop along the $y$-axis.'),
 (r'A student finds the area between $y=x^{2}$ ($x\ge0$), the $y$-axis and $y=4$ as $\displaystyle\int_{0}^{4}x^{2}\,dx$. Explain the error and give the correct area.'+Y(sq,0,4),r'$\int_{0}^{4}x^{2}\,dx$ uses $x$-limits and finds the area under the curve, not the area to its left.<br>Correct: $x=\sqrt{y}$, so $\int_{0}^{4}\sqrt{y}\,dy=\dfrac{2}{3}\times8=\dfrac{16}{3}$'),
 (r'Explain, using a sketch, why the area between $y=\ln x$ and the $y$-axis from $y=0$ to $y=2$ is $e^{2}-1$, while the area between $y=\ln x$ and the $x$-axis from $x=1$ to $x=e^{2}$ is $e^{2}+1$.'+P(lambda x:ln(x),1,e*e,marks=[1]),r'Left of the curve: $\int_{0}^{2}e^{y}\,dy=e^{2}-1$.<br>Below the curve: $\int_{1}^{e^{2}}\ln x\,dx=[x\ln x-x]_{1}^{e^{2}}=e^{2}+1$.<br>Together they fill the rectangle $0\le x\le e^{2}$, $0\le y\le2$, of area $2e^{2}$, and $(e^{2}-1)+(e^{2}+1)=2e^{2}$.'),
 (r'Let $R$ be the region bounded by $y=\sqrt{x}$, the $y$-axis and the line $y=2$.'+pt('a','Show that $x=y^{2}$.',1)+pt('b','Find the area of $R$.',2)+pt('c',r'Find the area between $y=\sqrt{x}$, the $x$-axis and $x=4$, and check it with your answer to (b).',2)+Y(lambda y:y*y,0,2),
  r'a) $y=\sqrt{x}$ gives $x=y^{2}$ (for $y\ge0$).<br>b) $\int_{0}^{2}y^{2}\,dy=\dfrac{8}{3}$<br>c) $\int_{0}^{4}\sqrt{x}\,dx=\dfrac{2}{3}\times8=\dfrac{16}{3}$<br>Check: the rectangle $0\le x\le4$, $0\le y\le2$ has area $8$, and $8-\dfrac{16}{3}=\dfrac{8}{3}$.'),
 (r'The area between $y=\sqrt{x}$, the $y$-axis and $y=k$ is $9$ square units. Find $k>0$.',r'$\int_{0}^{k}y^{2}\,dy=\dfrac{k^{3}}{3}=9$, so $k^{3}=27$ and $k=3$.'),
]
REV=[
 ('Let $f(x)=x^{2}-2x-3$.'+pt('a','Find the $x$-intercepts.',1)+pt('b','Find the coordinates of the vertex.',1)+pt('c','Find the equation of the tangent at the $y$-intercept.',2),
  r"a) $(x-3)(x+1)=0$, so $x=3$ or $x=-1$<br>b) The axis is $x=1$ and $f(1)=-4$, so the vertex is $(1,-4)$.<br>c) $f(0)=-3$ and $f'(0)=-2$, so $y=-2x-3$"),
 ('Solve $\\log_{2}(x+1)+\\log_{2}(x-1)=3$.'+pt('a','Show that $x^{2}-1=8$.',2)+pt('b','Hence solve the equation.',2),
  r'a) $\log_{2}(x+1)(x-1)=3$, so $(x+1)(x-1)=2^{3}=8$<br>b) $x^{2}=9$, so $x=3$ (since $x>1$)'),
 (r'Let $y=\dfrac{e^{x}}{x}$ for $x>0$.'+pt('a',r'Show that $\dfrac{dy}{dx}=\dfrac{e^{x}(x-1)}{x^{2}}$.',2)+pt('b','Find the equation of the tangent at $x=2$.',2)+pt('c','Find the gradient of the normal at $x=2$.',1),
  r'a) $\dfrac{dy}{dx}=\dfrac{e^{x}\times x-e^{x}\times1}{x^{2}}=\dfrac{e^{x}(x-1)}{x^{2}}$<br>b) At $x=2$: $y=\dfrac{e^{2}}{2}$ and gradient $=\dfrac{e^{2}}{4}$<br>$y-\dfrac{e^{2}}{2}=\dfrac{e^{2}}{4}(x-2)$, so $y=\dfrac{e^{2}}{4}x$<br>c) $-\dfrac{4}{e^{2}}$'),
]
