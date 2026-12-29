"""徐汇东部学思湖、湖心岛和学思桥。轮廓储存在 world.json 的 lake 数组中。"""

def _stoneDeck(z):
    from math import pi,sin
    u=min(1.,max(0.,(z-8.)/26.))
    return .16-.10*u+1.40*sin(pi*u)**1.32

def _whiteBridge(lrand):
    from math import sin,cos,pi,tau,sqrt
    granite='#ccc8b7'
    whiteStone='#e6e1d1'
    whiteLight='#f2eee3'
    stoneShade='#b0ad9d'
    # Continuous deck, equal sections and curved haunches. The arch soffits
    # emerge through the middle three spans along the stone cladding.
    def lower(z):
        for center,width,height in [(14.,2.72,.55),(21.,4.01,1.075),(28.,2.72,.55)]:
            u=(z-center)/width
            if abs(u)<1.:
                return min(_stoneDeck(z)-.28,-.15+(height+.15)*sqrt(1-u*u))
        return -.19
    def band(color,x1,x2,z1,z2,d1,d2,t1,t2):
        # Bottom and top elevations are given separately at each end.
        vertices=[(x1,d1,z1),(x2,d1,z1),(x2,d2,z2),(x1,d2,z2),
                  (x1,t1,z1),(x2,t1,z1),(x2,t2,z2),(x1,t2,z2)]
        faces(color,vertices,[(0,1,2,3),(7,6,5,4),(0,4,5,1),
                              (1,5,6,2),(2,6,7,3),(3,7,4,0)])
    def trim(color,x,w,z1,z2,upper,lowerY):
        y1=_stoneDeck(z1);y2=_stoneDeck(z2)
        band(color,x-w/2,x+w/2,z1,z2,y1+lowerY,y2+lowerY,y1+upper,y2+upper)
    group('学思桥 · 石拱与桥面',east)
    for i in range(104):
        z1=8+i*.25;z2=z1+.25
        y1=_stoneDeck(z1);y2=_stoneDeck(z2)
        b1,b2=lower(z1),lower(z2)
        band('#8c8c7e',205.955,210.045,z1,z2,b1,b2,y1-.16,y2-.16)
        for side in (-1,1):
            x1=208+2.04*side;x2=x1+.055*side
            band(lrand.choice((granite,'#c3c0ae','#c9c4b4')),min(x1,x2),max(x1,x2),
                 z1+.006,z2-.006,b1,b2,min(y1-.165,b1+.22),min(y2-.165,b2+.22))
    for i in range(52):
        z1=8+i*.50;z2=z1+.50
        trim('#807f75',208,4.34,z1,z2,-.021,-.19)
        for k in range(4):
            xx=208+(k-1.5)*.94
            c=lrand.choice(('#b5b4ab','#bab8ac','#c7c3b7','#b8b6ac','#c4c1b5'))
            trim(c,xx,.93,z1+.006,z2-.006,0,-.038)
        for side in (-1,1):
            x=208+1.98*side
            trim(whiteStone,x,.44,z1,z2,.105,-.127)
            trim(stoneShade,x,.385,z1,z2,.136,.105)
    for side in (-1,1):
        x=208+1.98*side
        hit(x,21,.325,26.32,2.95)
        for i in range(15):
            zz=8+i*26/14
            h=_stoneDeck(zz)
            principal=i in (0,4,7,10,14)
            cap=1.17 if principal else 1.105
            w=.305 if principal else .24
            box(whiteStone,x,h+.606,zz,w,1.045,w)
            box(granite,x,h+.19,zz,w+.084,.163,w+.092)
            box(whiteLight,x,h+.294,zz,w+.036,.067,w+.052)
            box(granite,x,h+cap-.095,zz,w+.032,.14,w+.032)
            box(whiteLight,x,h+cap-.008,zz,w+.072,.087,w+.072)
            if principal:
                upright(stoneShade,x,h+cap+.025,zz,.114,.06,10)
                ball(whiteLight,x,h+cap+.197,zz,.159,.158,.159,1)
                for k in range(7):
                    a=k*tau/7
                    ball(whiteStone,x+.128*cos(a),h+cap+.156,zz+.128*sin(a),.039,.112,.04)
                upright(granite,x,h+cap+.341,zz,.042,.043,8)
            # Recessed outer and inner faces under a slightly proud stone cap.
            for wall in (-1,1):
                box(granite,x+wall*(w/2+.003),h+.64,zz,.009,.575,w-.10)
                box('#dad7c8',x+wall*(w/2+.011),h+.64,zz,.009,.547,w-.126)
            if i==14:continue
            start=zz;end=zz+26/14
            for a,b in [(start,(start+end)/2),((start+end)/2,end)]:
                trim(whiteLight,x,.192,a,b,.994,.871)
                trim(granite,x,.112,a,b,.872,.819)
                trim(whiteStone,x,.16,a,b,.406,.258)
                trim(stoneShade,x,.131,a,b,.267,.222)
            # Pierced stone panels with two intermediate balusters and an oculus.
            mid=(start+end)/2
            for s in (-1,1):
                zc=mid+.455*s;hc=_stoneDeck(zc)
                box(granite,x,hc+.594,zc,.115,.49,.119)
                for y in (.431,.781):
                    box(whiteStone,x,hc+y,zc,.159,.071,.185)
            for k in range(14):
                ring=[]
                for idx,rad in [(k,.134),(k+1,.134),(k+1,.224),(k,.224)]:
                    a=idx*tau/14
                    dz=rad*cos(a)
                    ring.append((mid+dz,_stoneDeck(mid+dz)+.609+rad*sin(a)))
                # Front, rear and inner rim of a carved circular window.
                vertices=[(x+j*.058,h0,z0) for j in (-1,1) for z0,h0 in ring]
                faces(whiteStone,vertices,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(2,3,7,6)])
        for z in (16.91,25.08):
            xx=208+2.06*side
            box(stoneShade,xx,.31,z,.37,.73,.55)
            beam(granite,(xx-.14*side,.33,z),(xx+.38*side,.33,z),.398,.224,6)
    # Stone landing strips, letting the ramp meet the paths at grade.
    for i in range(3):
        flat(('#c8c4b6','#c7c1b4','#ccc7b9')[i],208,34.255+.51*i,4.40,.50,.058-.003*i)

def _lilyPatch(r,x,z):
    from math import sin,cos,tau,sqrt
    colors=('#326c48','#407b4f','#547f46','#629548','#74a353','#8aa14d')
    for i in range(23):
        t=i*2.4
        distance=sqrt(i)*r.uniform(.40,.54)
        px=x+distance*cos(t)
        pz=z+distance*sin(t)
        radius=r.uniform(.19,.42)
        h=r.uniform(.086,.124)
        if i%6==0:
            h+=r.uniform(.065,.25)
            beam('#65814b',(px,.055,pz),(px,h,pz),.012,.008,4)
        yVariation=r.uniform(.012,.044)
        center=(px,h-.009,pz)
        ang=t+r.uniform(-.15,.15)
        color=r.randrange(0,5)
        for k in range(9):
            a=ang+k*.65
            b=a+.65
            p1=(px+radius*cos(a),h+.015+yVariation*sin(2*a),pz+radius*sin(a))
            p2=(px+radius*cos(b),h+.015+yVariation*sin(2*b),pz+radius*sin(b))
            poly(colors[color+int(k%3==0)],[center,p2,p1])
        if i not in (3,9,15,20):continue
        y=h+r.uniform(.22,.53)
        beam('#6c854e',(px,.058,pz),(px+.043,y,pz),.012,.01,4)
        px+=.043
        for k in range(11):
            a=k*2.399
            scale=.78 if k>=6 else 1.
            dx,dz=cos(a)*scale,sin(a)*scale
            c=(px,y,pz)
            left=(px+.081*dx-.073*dz,y+.065,pz+.081*dz+.073*dx)
            right=(px+.081*dx+.073*dz,y+.065,pz+.081*dz-.073*dx)
            top=(px+.147*dx,y+(.192 if k>=6 else .135),pz+.147*dz)
            poly('#fff1dd' if k%2 else '#efafac',[c,left,right])
            poly('#e47a83' if k%2 else '#ffa5a5',[top,right,left])
        ball('#f5c45e',px,y+.114,pz,.064,.063,.063)

def _reed(r,x,z):
    from math import cos,sin,tau
    for j in range(18):
        a=r.uniform(0,tau)
        px,pz=x+.22*cos(a),z+.22*sin(a)
        w=r.uniform(.018,.044)
        dx,dz=cos(a),sin(a)
        h=r.uniform(.36,.88)
        s=r.uniform(.18,.38)
        left=(px-dz*w,.055,pz+dx*w)
        right=(px+dz*w,.055,pz-dx*w)
        midL=(px-dz*w+dx*s*.24,h*.79,pz+dx*w+dz*s*.24)
        midR=(px+dz*w+dx*s*.24,h*.74,pz-dx*w+dz*s*.24)
        poly(r.choice(('#4b6e37','#72833f','#5c8335')),[left,right,midR,midL])
        poly(r.choice(('#7b9840','#8ba94d','#9ca954')),[midL,midR,(px+dx*s,h+.09,pz+dz*s)])
        if j==0:
            head=(x+dx*.12,1.07,z+dz*.12)
            beam('#748c45',(x,.06,z),head,.016,.013,4)
            beam('#795336',head,(x+dx*.16,1.27,z+dz*.16),.032,.025,5)

def buildLake():
    from math import cos,sin,tau,hypot
    from random import Random
    from mathutils.geometry import tessellate_polygon
    from mathutils import Vector
    r=Random(1958)
    bank=[tuple(p[:2]) for p in data['lake']]
    if bank[0]==bank[-1]:bank.pop()
    group('学思湖',east,'water')
    # Triangulate in the XZ plane, preserving the open water's concave outline.
    surface=[Vector((px,pz,0)) for px,pz in bank]
    for f in tessellate_polygon([surface]):
        p,q,u=[surface[v] if isinstance(v,int) else v for v in f]
        if (q.x-p.x)*(u.y-p.y)-(q.y-p.y)*(u.x-p.x)>0:
            q,u=u,q
        poly('#468c82',[(k.x,.065,k.y) for k in (p,q,u)])

    group('学思湖 · 石岸与水草',east)
    # On clockwise XZ outlines the vector (-dz,dx) points into the lake.
    winding=1 if sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(bank,bank[1:]+bank[:1]))>0 else -1
    colors=('#87897a','#8d8c7f','#9e9885','#aaa18d','#8d877b')
    for p,q in zip(bank,bank[1:]+bank[:1]):
        dx,dz=q[0]-p[0],q[1]-p[1]
        length=hypot(dx,dz)
        if length<.01:continue
        nx,nz=-dz/length*winding,dx/length*winding
        steps=max(1,round(length/1.24))
        for k in range(steps):
            t=(k+.5)/steps
            x=p[0]+dx*t;z=p[1]+dz*t
            if abs(x-208)<3.25 and z>5:continue
            a=r.uniform(-.19,.22)
            ball(r.choice(colors),x+nx*a,.12,z+nz*a,.63+abs(dx/length)*.33,r.uniform(.13,.44),.66+abs(dz/length)*.28)
            if r.random()<.38:
                ball(r.choice(colors),x+nx*.58,.094,z+nz*.58,.42,r.uniform(.17,.28),.41)
            if r.random()<.126:_reed(r,x+nx*.76,z+nz*.76)
    for x,z in [(187,11),(191,22),(200,19),(191,-20),(199,-55),(221,-49),(226,-13),
                (224,5),(225,22),(237,16),(259,28),(271,18),(214,12),(200,10)]:
        _lilyPatch(r,x,z)

    group('学思湖 · 岛与园路',east)
    disc('#8c8369',208,.135,0,9.66,9.66,96)
    disc('#799451',208,.16,0,9.50,9.50,96)
    disc('#b5aa8b',208,.166,.81,3.91,2.46,52)
    for i in range(18):
        z=-.92+.49*i
        for j in range(4):
            x=208+(j-1.5)*.95
            flat(r.choice(('#c3bdac','#c7c1ae','#c8c5b3','#c5c0aa')),x,z,.942,.481,.171)
    for i in range(48):
        a=tau*i/48
        if abs(cos(a))<.31 and sin(a)>0:continue
        x=208+9.35*cos(a);z=9.35*sin(a)
        ball(r.choice(colors),x,.154,z,.82,r.uniform(.19,.44),.89)
        if i%4==0:_reed(r,x+.65*cos(a),z+.65*sin(a))
    group('学思湖 · 假山洞石',east)
    rockGarden(208,-4.16,411)
    group('学思湖 · 景名石',east)
    lakeMarker(211.28,1.77)
    group('学思湖 · 岛上垂柳',east)
    for x,z,seed,size in [(201.2,.16,21,.86),(215,-1.66,66,.84)]:
        willowTree(x,z,seed,size)
        hit(x,z,.64,.64,7.7)
    for side in (-1,1):
        xx=208+side*4.84
        if side>0:
            # Both benches sit on the raised island. Use the same local
            # supports under the conventional slatted bench on its east side.
            bench(xx,3.61,0,.16)
            hit(xx,3.61,2,.74,1.13)
        for j in range(9):
            t=j*tau/9
            _fern(r,xx+1.32*cos(t),.15,3.11+.41*sin(t),r.uniform(.41,.79),0)
    _whiteBridge(r)
