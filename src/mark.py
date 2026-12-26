# Builds the alliv wordmark as SVG shapes: outlines for a, i, v; two bars and one curve for the face.
import math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
f=TTFont('C:/Windows/Fonts/GOTHICB.TTF');gs=f.getGlyphSet();cm=f.getBestCmap();k=1000/f['head'].unitsPerEm
def b(c):
    p=BoundsPen(gs);gs[cm[ord(c)]].draw(p);return [v*k for v in p.bounds]
L,X=b('l'),b('x');st=L[2]-L[0];top=L[3];xh=X[3];G=88;H=max(top,b('i')[3])+4;base=H
def path(c,x):
    bb=b(c);p=SVGPathPen(gs,ntos=lambda v:str(round(v,1)));gs[cm[ord(c)]].draw(TransformPen(p,(k,0,0,-k,x-bb[0],base)));return p.getCommands(),x+bb[2]-bb[0]
a,x=path('a',0);x+=G+10;fx=x;gap=st*1.05;W=2*st+gap;r=W*.6;t=st*.86;cy=base-t/2-r;cx=x+W/2
ey,eh=base-top,(base-.6*xh)-(base-top);x+=W+G*1.5;i,x=path('i',x);v,x=path('v',x+G*.45)
dx=r*math.cos(math.radians(40));my=cy+r*math.sin(math.radians(40));n=lambda q:round(q,1)
face=f'<rect class="eye" x="{n(fx)}" y="{n(ey)}" width="{n(st)}" height="{n(eh)}"/><rect class="eye" x="{n(fx+st+gap)}" y="{n(ey)}" width="{n(st)}" height="{n(eh)}"/>'
mouth=f'<path class="mouth" d="M{n(cx-dx)} {n(my)}A{n(r)} {n(r)} 0 0 0 {n(cx+dx)} {n(my)}" fill="none" stroke="#ff5a36" stroke-width="{n(t)}" stroke-linecap="round"/>'
box=f'0 0 {n(x)} {n(base+14)}'
inner=f'<path d="{a}"/>{face}<path d="{i}"/><path d="{v}"/>{mouth}'
open('mark-inner.txt','w').write(inner);open('mark-box.txt','w').write(box)
print(box,'face',n(fx),n(ey),n(st),n(eh),n(gap),'mouth',n(cx),n(my),n(r),n(dx),n(t))
