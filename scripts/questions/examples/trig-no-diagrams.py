EP='Episode 7 · Trigonometric functions'
def pt(l,t,m=None): return f'<div class="pt">({l}) {t}'+(f' <em class="mk">({m} mark{"s" if m>1 else ""})</em>' if m else '')+'</div>'
D=lambda f: r'$\displaystyle\int %s\,dx$'%f
E_=lambda a,b,f: r'$\displaystyle\int_{%s}^{%s}%s\,dx$'%(a,b,f)
TIERS=[
('1',[
 ('Find each integral.'+pt('a',D(r'\cos x'))+pt('b',D(r'\sin x'))+pt('c',D(r'\sec^{2}x')),r'a) $\sin x+c$<br>b) $-\cos x+c$<br>c) $\tan x+c$'),
 (D(r'(3\cos x-2\sin x)'),r'$3\sin x+2\cos x+c$'),
 (r'Show by differentiation that $-\cos x$ is a primitive of $\sin x$.',r'$\dfrac{d}{dx}(-\cos x)=-(-\sin x)=\sin x$'),
 ('Find each integral.'+pt('a',D(r'5\cos x'))+pt('b',D(r'4\sin x'))+pt('c',D(r'3\sec^{2}x')),r'a) $5\sin x+c$<br>b) $-4\cos x+c$<br>c) $3\tan x+c$'),
 (D(r'(\sin x+6\cos x)'),r'$-\cos x+6\sin x+c$'),
]),
('1',[
 ('Find each integral.'+pt('a',D(r'\cos4x'))+pt('b',D(r'\sin2x'))+pt('c',D(r'\sec^{2}3x')),r'a) $\dfrac{\sin4x}{4}+c$<br>b) $-\dfrac{\cos2x}{2}+c$<br>c) $\dfrac{\tan3x}{3}+c$'),
 ('Find each integral.'+pt('a',D(r'6\sin(3x+1)'))+pt('b',D(r'\sin\dfrac{x}{2}'))+pt('c',D(r'\cos\left(2x-\dfrac{\pi}{3}\right)')),r'a) $-2\cos(3x+1)+c$<br>b) $-2\cos\dfrac{x}{2}+c$<br>c) $\dfrac{1}{2}\sin\left(2x-\dfrac{\pi}{3}\right)+c$'),
 (D(r'\left(8\cos2x-3\sin4x+\sec^{2}x\right)'),r'$4\sin2x+\dfrac{3}{4}\cos4x+\tan x+c$'),
 ('Find each integral.'+pt('a',D(r'\cos5x'))+pt('b',D(r'\sin3x'))+pt('c',D(r'\sec^{2}2x')),r'a) $\dfrac{\sin5x}{5}+c$<br>b) $-\dfrac{\cos3x}{3}+c$<br>c) $\dfrac{\tan2x}{2}+c$'),
 (D(r'\left(12\sin3x-\cos2x+\sec^{2}4x\right)'),r'$-4\cos3x-\dfrac{1}{2}\sin2x+\dfrac{1}{4}\tan4x+c$'),
]),
('2',[
 ('Evaluate each.'+pt('a',E_(0,r'\frac{\pi}{2}',r'\cos x'))+pt('b',E_(0,r'\pi',r'\sin x'))+pt('c',E_(0,r'\frac{\pi}{4}',r'\sec^{2}x')),r'a) $[\sin x]_{0}^{\frac{\pi}{2}}=1$<br>b) $[-\cos x]_{0}^{\pi}=1+1=2$<br>c) $[\tan x]_{0}^{\frac{\pi}{4}}=1$'),
 (r'Evaluate $\displaystyle\int_{0}^{\frac{\pi}{4}}\cos2x\,dx$ and $\displaystyle\int_{0}^{\frac{\pi}{2}}\sin2x\,dx$.',r'$\left[\dfrac{\sin2x}{2}\right]_{0}^{\frac{\pi}{4}}=\dfrac{1}{2}$<br>$\left[-\dfrac{\cos2x}{2}\right]_{0}^{\frac{\pi}{2}}=\dfrac{1}{2}+\dfrac{1}{2}=1$'),
 ('Evaluate '+E_(0,r'\frac{\pi}{3}',r'\sec^{2}x')+'.',r'$[\tan x]_{0}^{\frac{\pi}{3}}=\sqrt{3}$'),
 ('Evaluate each.'+pt('a',E_(0,r'\frac{\pi}{3}',r'\cos x'))+pt('b',E_(0,r'\frac{\pi}{2}',r'\sin x'))+pt('c',E_(0,r'\frac{\pi}{3}',r'\sec^{2}x')),r'a) $\sin\dfrac{\pi}{3}=\dfrac{\sqrt{3}}{2}$<br>b) $[-\cos x]_{0}^{\frac{\pi}{2}}=1$<br>c) $\tan\dfrac{\pi}{3}=\sqrt{3}$'),
 (r'Evaluate $\displaystyle\int_{0}^{\frac{\pi}{6}}\cos3x\,dx$ and $\displaystyle\int_{0}^{\frac{\pi}{4}}\sin2x\,dx$.',r'$\left[\dfrac{\sin3x}{3}\right]_{0}^{\frac{\pi}{6}}=\dfrac{1}{3}$<br>$\left[-\dfrac{\cos2x}{2}\right]_{0}^{\frac{\pi}{4}}=\dfrac{1}{2}$'),
]),
('2',[
 ('Evaluate '+E_(0,r'\frac{\pi}{4}',r'\left(\cos2x+\sec^{2}x\right)')+'.',r'$\left[\dfrac{\sin2x}{2}+\tan x\right]_{0}^{\frac{\pi}{4}}=\dfrac{1}{2}+1=\dfrac{3}{2}$'),
 ('Evaluate '+E_(0,r'\frac{\pi}{6}',r'\left(3\cos3x+\sec^{2}2x\right)')+' in exact form.',r'$\left[\sin3x+\dfrac{\tan2x}{2}\right]_{0}^{\frac{\pi}{6}}=1+\dfrac{\sqrt{3}}{2}$'),
 ('Find the exact value of '+E_(r'\frac{\pi}{6}',r'\frac{\pi}{2}',r'\sin\left(x-\dfrac{\pi}{6}\right)')+'.',r'$\left[-\cos\left(x-\dfrac{\pi}{6}\right)\right]_{\frac{\pi}{6}}^{\frac{\pi}{2}}=-\cos\dfrac{\pi}{3}+\cos0=1-\dfrac{1}{2}=\dfrac{1}{2}$'),
 ('Evaluate '+E_(0,r'\frac{\pi}{2}',r'(\sin x+\cos2x)')+'.',r'$\left[-\cos x+\dfrac{\sin2x}{2}\right]_{0}^{\frac{\pi}{2}}=(0+0)-(-1+0)=1$'),
 ('Evaluate '+E_(0,r'\frac{\pi}{6}',r'\left(2\sin2x+\sec^{2}x\right)')+' in exact form.',r'$\left[-\cos2x+\tan x\right]_{0}^{\frac{\pi}{6}}=\left(-\dfrac{1}{2}+\dfrac{\sqrt{3}}{3}\right)-(-1)=\dfrac{1}{2}+\dfrac{\sqrt{3}}{3}$'),
]),
('3',[
 ('Find each integral.'+pt('a',D(r'x\cos\left(x^{2}\right)'))+pt('b',D(r'3x^{2}\sin\left(x^{3}\right)'))+pt('c',D(r'\sec^{2}x\,e^{\tan x}')),r'a) $\dfrac{1}{2}\sin\left(x^{2}\right)+c$<br>b) $-\cos\left(x^{3}\right)+c$<br>c) $e^{\tan x}+c$'),
 ('Find each integral.'+pt('a',D(r'\cos x\sin^{4}x'))+pt('b',D(r'\sec^{2}x\tan^{3}x'))+pt('c',D(r'\sin x\cos^{2}x')),r'a) $\dfrac{\sin^{5}x}{5}+c$<br>b) $\dfrac{\tan^{4}x}{4}+c$<br>c) $-\dfrac{\cos^{3}x}{3}+c$'),
 ('Evaluate '+E_(0,r'\frac{\pi}{2}',r'\sin x\cos^{2}x')+'.',r'$\left[-\dfrac{\cos^{3}x}{3}\right]_{0}^{\frac{\pi}{2}}=0+\dfrac{1}{3}=\dfrac{1}{3}$'),
 ('Find each integral.'+pt('a',D(r'2x\sin\left(x^{2}\right)'))+pt('b',D(r'\cos x\,e^{\sin x}'))+pt('c',D(r'x^{2}\cos\left(x^{3}\right)')),r'a) $-\cos\left(x^{2}\right)+c$<br>b) $e^{\sin x}+c$<br>c) $\dfrac{1}{3}\sin\left(x^{3}\right)+c$'),
 ('Find each integral.'+pt('a',D(r'\sin x\cos^{4}x'))+pt('b',D(r'\sec^{2}x\tan^{2}x'))+pt('c',D(r'\cos x\sin^{2}x')),r'a) $-\dfrac{\cos^{5}x}{5}+c$<br>b) $\dfrac{\tan^{3}x}{3}+c$<br>c) $\dfrac{\sin^{3}x}{3}+c$'),
]),
('4',[
 (r'Find $\displaystyle\int\dfrac{\cos x}{\sin x}\,dx$ and $\displaystyle\int\tan x\,dx$.',r'$\ln|\sin x|+c$<br>$\tan x=\dfrac{\sin x}{\cos x}=-\dfrac{-\sin x}{\cos x}$, so $\int\tan x\,dx=-\ln|\cos x|+c$'),
 ('Evaluate '+E_(r'\frac{\pi}{6}',r'\frac{\pi}{2}',r'\dfrac{\cos x}{\sin x}')+'.',r'$[\ln\sin x]_{\frac{\pi}{6}}^{\frac{\pi}{2}}=\ln1-\ln\dfrac{1}{2}=\ln2$'),
 ('Show that '+E_(0,r'\frac{\pi}{3}',r'\tan x')+'$=\\ln2$.',r'$[-\ln\cos x]_{0}^{\frac{\pi}{3}}=-\ln\dfrac{1}{2}+\ln1=\ln2$'),
 (r'Find $\displaystyle\int\dfrac{\sin x}{\cos x}\,dx$ and $\displaystyle\int\dfrac{\cos2x}{\sin2x}\,dx$.',r'$-\ln|\cos x|+c$<br>$\dfrac{1}{2}\ln|\sin2x|+c$'),
 ('Show that '+E_(0,r'\frac{\pi}{4}',r'\tan x')+r'$=\dfrac{1}{2}\ln2$.',r'$[-\ln\cos x]_{0}^{\frac{\pi}{4}}=-\ln\dfrac{\sqrt{2}}{2}=\ln\sqrt{2}=\dfrac{1}{2}\ln2$'),
]),
('5',[
 (r'A particle moves along a line with velocity $v=3\cos\dfrac{\pi t}{2}$ metres per second. When $t=0$ its position is $x=2$ metres. Find its position at time $t$, and its position when $t=1$.',r'$x=\dfrac{6}{\pi}\sin\dfrac{\pi t}{2}+c$<br>$2=0+c$, so $x=2+\dfrac{6}{\pi}\sin\dfrac{\pi t}{2}$<br>At $t=1$: $x=2+\dfrac{6}{\pi}$ metres'),
 ('Evaluate '+E_(0,r'\frac{\pi}{4}',r'(\sin x+\cos x)^{2}')+'.',r'$(\sin x+\cos x)^{2}=1+\sin2x$<br>$\left[x-\dfrac{\cos2x}{2}\right]_{0}^{\frac{\pi}{4}}=\dfrac{\pi}{4}+\dfrac{1}{2}$'),
 ('Show that '+E_(0,r'\frac{\pi}{6}',r'\sec^{2}2x')+r'$=\dfrac{\sqrt{3}}{2}$.',r'$\left[\dfrac{\tan2x}{2}\right]_{0}^{\frac{\pi}{6}}=\dfrac{\tan\frac{\pi}{3}}{2}=\dfrac{\sqrt{3}}{2}$'),
 (r'A particle moves along a line with velocity $v=4\sin2t$ metres per second. When $t=0$ its position is $x=1$ metre. Find its position at time $t$, and its position when $t=\dfrac{\pi}{2}$.',r'$x=-2\cos2t+c$<br>$1=-2+c$, so $x=3-2\cos2t$<br>At $t=\dfrac{\pi}{2}$: $x=3+2=5$ metres'),
 ('Evaluate '+E_(0,r'\frac{\pi}{2}',r'(\sin x-\cos x)^{2}')+'.',r'$(\sin x-\cos x)^{2}=1-\sin2x$<br>$\left[x+\dfrac{\cos2x}{2}\right]_{0}^{\frac{\pi}{2}}=\left(\dfrac{\pi}{2}-\dfrac{1}{2}\right)-\dfrac{1}{2}=\dfrac{\pi}{2}-1$'),
]),
]
CONC=[
 (r'Prove that $\displaystyle\int\sin(ax+b)\,dx=-\dfrac{1}{a}\cos(ax+b)+C$ for $a\ne0$.',r'$\dfrac{d}{dx}\left(-\dfrac{1}{a}\cos(ax+b)\right)=-\dfrac{1}{a}\times\left(-a\sin(ax+b)\right)=\sin(ax+b)$'),
 (r'Explain why $\displaystyle\int_{0}^{2\pi}\sin x\,dx=0$ even though the graph is not on the axis.',r'The area above the axis from $0$ to $\pi$ equals the area below it from $\pi$ to $2\pi$.<br>The integral counts the lower area as negative, so they cancel.'),
 (r'A student writes $\displaystyle\int\cos3x\,dx=3\sin3x+C$. Explain the error.',r'$\dfrac{d}{dx}(3\sin3x)=9\cos3x$, not $\cos3x$.<br>The chain rule gives a factor of $3$, so divide by $3$: $\dfrac{\sin3x}{3}+C$.'),
 (r'Given $\dfrac{dy}{dx}=-6\sin2x$ and $y(0)=5$.'+pt('a','Find $y$.',2)+pt('b','Find the greatest value of $y$ and the smallest positive $x$ where it occurs.',2),
  r'a) $y=3\cos2x+c$<br>$5=3+c$, so $c=2$<br>$y=3\cos2x+2$<br>b) The greatest value is when $\cos2x=1$: $y=5$.<br>$2x=2\pi$, so the smallest positive $x$ is $x=\pi$.'),
 (r'What is $\displaystyle\int\sin\left(2x+\dfrac{\pi}{3}\right)dx$?<div class="pt">A. $-2\cos\left(2x+\dfrac{\pi}{3}\right)+C$</div><div class="pt">B. $-\dfrac{1}{2}\cos\left(2x+\dfrac{\pi}{3}\right)+C$</div><div class="pt">C. $\dfrac{1}{2}\cos\left(2x+\dfrac{\pi}{3}\right)+C$</div><div class="pt">D. $2\cos\left(2x+\dfrac{\pi}{3}\right)+C$</div>',
  r'The integral of $\sin$ is $-\cos$, and divide by the coefficient $2$.<br>$-\dfrac{1}{2}\cos\left(2x+\dfrac{\pi}{3}\right)+C$, so the answer is B.'),
]
REV=[
 ('Let $y=x\\sin x$.'+pt('a',r'Find $\dfrac{dy}{dx}$.',2)+pt('b',r'Find the equation of the tangent at $x=\dfrac{\pi}{2}$.',2)+pt('c',r'Find the gradient of the curve at $x=\pi$.',1),
  r'a) $\dfrac{dy}{dx}=\sin x+x\cos x$<br>b) At $x=\dfrac{\pi}{2}$: $y=\dfrac{\pi}{2}$ and gradient $=1+0=1$<br>$y-\dfrac{\pi}{2}=x-\dfrac{\pi}{2}$, so $y=x$<br>c) $\sin\pi+\pi\cos\pi=-\pi$'),
 (r'Consider $\dfrac{1}{\cos\theta}-\cos\theta=\sin\theta\tan\theta$.'+pt('a','Prove the identity.',2)+pt('b',r'Hence solve $\dfrac{1}{\cos\theta}-\cos\theta=\sin\theta$ for $0\le\theta\le2\pi$.',3),
  r'a) $\dfrac{1}{\cos\theta}-\cos\theta=\dfrac{1-\cos^{2}\theta}{\cos\theta}=\dfrac{\sin^{2}\theta}{\cos\theta}=\sin\theta\tan\theta$<br>b) $\sin\theta\tan\theta=\sin\theta$, so $\sin\theta(\tan\theta-1)=0$<br>$\sin\theta=0$: $\theta=0,\ \pi,\ 2\pi$<br>$\tan\theta=1$: $\theta=\dfrac{\pi}{4},\ \dfrac{5\pi}{4}$'),
 ('Let $f(x)=e^{x}\\cos x$.'+pt('a',"Show that $f'(x)=e^{x}(\\cos x-\\sin x)$.",2)+pt('b','Find the equation of the tangent at $x=0$.',2)+pt('c','Find the gradient of the curve at $x=\\pi$.',1),
  r"a) $f'(x)=e^{x}\cos x-e^{x}\sin x=e^{x}(\cos x-\sin x)$<br>b) $f(0)=1$ and $f'(0)=1$, so $y=x+1$<br>c) $f'(\pi)=e^{\pi}(-1-0)=-e^{\pi}$"),
]
