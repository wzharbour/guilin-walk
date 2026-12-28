"""徐汇园林。实例以树干根部为原点，山石及景名碑以景观中心为原点。
所有坐标按游戏米制单位给出，y 为垂直方向。使用 build.py 的几何函数。
"""

def _tree_model(x, z, seed, scale, plane):
    from random import Random
    from math import cos, sin, pi, tau, sqrt
    r = Random(seed)
    phase = r.uniform(0, tau)
    sy = scale*r.uniform(.955, 1.045)*(1 if plane else .67)
    sw = scale*r.uniform(.91, 1.065)*(1 if plane else .68)
    bend = r.uniform(-.45,.45)

    # Foliage tones are selected by elevation and branch depth. Dark interiors
    # are visible between the smaller leaf sprays around each outer bud.
    colors = r.choice((
        ('#4f3826','#60472b','#80562a','#9d6928','#b47e29','#cc9033','#e1ab49','#eebe67','#fed47b'),
        ('#443625','#5f4429','#755329','#99602b','#b56a28','#d07e2e','#de943c','#e9a756','#f7c774'),
        ('#3e3a25','#4f4626','#695529','#82702c','#9a812d','#b8a038','#d0ad4b','#e5c267','#ebcf85'),
        ('#473925','#6b4b2a','#856233','#aa7d36','#bd943b','#ceac4e','#e4c65b','#efd978','#f4e3a2')
    ) if plane else (
        ('#163a2c','#1e4934','#275839','#346844','#42794a','#528b4d','#649d51','#83b357','#a7c969'),
        ('#1f3e30','#294f30','#3a6032','#437039','#538140','#638d43','#79a050','#92af58','#adc866'),
        ('#173d35','#214c37','#2d603e','#3c6b44','#4f8049','#62924e','#7c9f54','#91ab5e','#b0c46a')
    ))
    fleck = ('#736b58','#827761','#95896e','#aeaa8c','#cbc1a5','#e0d9b9','#9b997d','#938a6f')
    bark = fleck if plane else ('#594736','#634e3e','#645240','#695440','#76604d','#78634c','#6d5947','#6c5541')
    twig = ('#665744','#74644f','#85745b') if plane else ('#554131','#67503e','#6f5941')
    def pos(p):
        return (x+p[0]*sw,p[1]*sy,z+p[2]*sw)
    def radial(a,d,h):
        return (cos(a)*d+bend*min(h*.24,1),h,sin(a)*d)
    def find(P,Q,t):
        return tuple(u+(v-u)*t for u,v in zip(P,Q))
    def tube(path,rad,n,body=False):
        # Gradually rotate cross sections along each limb so the bark travels
        # up each fork. Sections at each knuckle are shared by adjacent spans.
        old = None
        spin = phase+r.uniform(-.2,.2)
        shades = [r.randrange(0,6) for _ in range(n)]
        for j,p in enumerate(path):
            a,b = path[max(0,j-1)],path[min(j+1,len(path)-1)]
            dx,dy,dz = (b[k]-a[k] for k in range(3))
            # Project the horizontal axis into the plane of each cross section.
            L = max(.0001,sqrt(dx*dx+dy*dy+dz*dz))
            dx/=L;dy/=L;dz/=L
            ll = max(.0001,sqrt(dy*dy+dx*dx))
            tx,ty=dy/ll,-dx/ll
            ux,uy,uz=ty*dz,-tx*dz,tx*dy-ty*dx
            ring=[]
            for i in range(n):
                step=tau/n
                ang=spin+step*(i+r.uniform(-.2,.2))
                rp=rad[j]*r.uniform(.915,1.085)
                u,v=rp*cos(ang),rp*sin(ang)
                shift = r.uniform(-.115,.115) if body and 1<j<len(path)-1 else 0.
                ring.append(pos((p[0]+tx*u+ux*v,p[1]+ty*u+uy*v+shift,p[2]+uz*v)))
            if old:
                for k in range(n):
                    if r.random()<.55:
                        shades[k]=r.randrange(0,8)
                    c=shades[k]
                    shade=(r.choice(('#dbd6c3','#dcd7c5','#d4d0bf')) if body and j<=4 and plane
                           else bark[c] if body or (plane and n>=5) else r.choice(twig))
                    alt=shade if r.random()<.62 or not plane or (body and j<=4) else bark[(c+r.randint(-2,2))%8]
                    verts=[old[k-1], ring[k-1], ring[k], old[k]]
                    if (k+j)%2:
                        verts=verts[1:]+verts[:1]
                    poly(shade,verts[:3]);poly(alt,[verts[0],verts[2],verts[3]])
            old=ring
        if body:
            for i in range(2,n):poly(bark[2],[old[0],old[i],old[i-1]])

    fork=r.uniform(3.11,4.03)
    levels=([-0.085,.14,.44,.91,1.16,1.42,1.66,1.91,2.22,2.47,2.75,3.07,fork-.21,fork+.10]
            if plane else [-.08,.35,1.5,2.9,fork+.11])
    radii=([.52,.428,.362,.34,.339,.332,.322,.322,.319,.318,.311,.307,.33,.282]
           if plane else [.46,.351,.318,.307,.32])
    if plane:radii=[h*1.18 for h in radii]
    trunk=[(bend*y/fork,y,.044*sin(y*1.47)) for y in levels]
    tube(trunk,radii,14 if plane else 8,True)
    for k in range(6 if plane else 4):
        a=phase+tau*k/(6 if plane else 4)+r.uniform(-.3,.3)
        # Surface roots break up the regular outline at the ground.
        root=radial(a,r.uniform(.76,1.09),-.02)
        p=radial(a,.25,.35)
        for s in (-1,1):
            q=radial(a+s*.38,.45,.025)
            tip=radial(a,.54,.155)
            poly(bark[2],[pos(p),pos(q),pos(tip)][::s])
            poly(bark[0],[pos(tip),pos(q),pos(root)][::s])
    def frond(center,rad,light):
        # A fan of several tapered leaves with open wedges between them.
        a=r.uniform(0,tau)
        u,v=cos(a),sin(a)
        x0,y0,z0=center
        pitch=r.uniform(-.92,.72)
        stem=pos((x0-u*.19*rad,y0,z0-v*.19*rad))
        count=5 if plane else 2
        for i in range(count):
            a1=a+(i-(count-1)*.5)*.73
            dx,dz=cos(a1)*rad,sin(a1)*rad
            lift=(pitch+r.uniform(-.22,.32))*rad
            tip=pos((x0+dx,y0+lift,z0+dz))
            w=r.uniform(.20,.36)
            near=pos((x0+.44*dx-w*dz,y0+lift*.38+.13*rad,z0+.44*dz+w*dx))
            far=pos((x0+.44*dx+w*dz,y0+lift*.47+.22*rad,z0+.44*dz-w*dx))
            t=min(8,max(0,light+r.randint(-1,1)))
            poly(colors[t],[stem,near,tip])
            poly(colors[min(8,t+1)],[tip,far,stem])
    def foliage(p,diameter):
        # A canopy is assembled from asymmetric, irregular bud masses, with
        # sprays at silhouette points and smaller sub-clusters between branches.
        light=max(2,min(5,round(2.6+.32*(p[1]-6))))+r.randint(0,1)
        vtx,tri=ico[0]
        angle=r.uniform(0,tau)
        for j in range(4 if plane else 3):
            a=angle+j*2.094
            dx,dy,dz=(0,0,0) if j==0 else (cos(a)*.77,r.uniform(-.68,.7),sin(a)*.77)
            size=diameter*(1.12 if j==0 else r.uniform(.50,.74))
            s=(p[0]+dx*diameter,p[1]+dy*diameter,p[2]+dz*diameter)
            twist=r.uniform(0,tau)
            ct,st=cos(twist),sin(twist)
            local=[]
            for vx,vy,vz in vtx:
                q=size*r.uniform(.74,1.29)
                local.append((s[0]+(vx*ct-vz*st)*q,s[1]+vy*q*.827,s[2]+(vz*ct+vx*st)*q))
            points=[pos(pt) for pt in local]
            for face in tri:
                lit=round((sum(local[m][1] for m in face)/3-p[1])/diameter*1.87)
                t=light+lit+r.randint(-1,1)-int(j==0)
                poly(colors[max(0,min(8,t))],[points[k] for k in face])
            choice=3 if j==0 else 6
            ids=r.sample(range(len(local)),choice)
            for idx in ids:
                loc=local[idx]
                t=light+round((loc[1]-p[1])/diameter*1.7)
                frond(loc,r.uniform(.18,.386)*diameter,t)
    canopy=[]
    limbs=4 if plane else 3
    for j in range(limbs):
        a=phase+tau*j/limbs+r.uniform(-.21,.21)
        h=fork+r.uniform(-.21,.15)
        z0=radial(a,.04,h-.08)
        z1=radial(a,.76,h+.84)
        z2=radial(a+.09,1.35,h+1.53)
        z3=radial(a+.15,2.07,h+2.28)
        z4=radial(a+.21,2.36,h+3.73)
        tube([z0,z1,z2,z3,z4],[.225,.191,.16,.119,.084],7 if plane else 5)
        # The pruning knots are visible through the gaps under the crown.
        if plane:ball(bark[2],*pos(z2),.222*sw,.236*sy,.215*sw)
        low=radial(a-.18,r.uniform(3.65,4.45),r.uniform(6.98,8.1))
        tube([z2,radial(a-.16,2.66,low[1]-.91),low],[.124,.091,.026],5 if plane else 4)
        canopy.append((low,r.uniform(1.48,1.8)))
        middle=radial(a+.47,r.uniform(3.38,4.17),r.uniform(8.7,9.47))
        tube([z3,radial(a+.42,3.15,middle[1]-1.55),middle],[.11,.069,.028],4)
        canopy.append((middle,r.uniform(1.72,1.99)))
        high=radial(a+.13,r.uniform(1.82,2.35),r.uniform(10.92,11.58))
        tube([z4,radial(a+.2,2.01,9.66),high],[.094,.067,.035],4)
        canopy.append((high,r.uniform(1.72,2.01)))
        if plane:
            outrider=radial(a-.49,r.uniform(3.7,4.11),r.uniform(9.55,10.65))
            tube([z4,radial(a-.19,3.09,8.82),outrider],[.077,.058,.023],4)
            canopy.append((outrider,r.uniform(1.43,1.92)))
            # Small, lower twigs silhouetted against the far-side foliage.
            for side in (-1,1):
                branch=radial(a+side*.54,2.95,low[1]-.45)
                tube([find(z2,low,.35),branch],[.054,.018],3)
                frond(branch,.68,3)
    center=radial(phase,.34,r.uniform(11.98,12.55))
    tube([radial(phase,.05,fork-.12),radial(phase+.21,.74,6.98),
          radial(phase-.4,.68,9.78),center],[.161,.12,.084,.034],6)
    canopy.append((center,r.uniform(1.98,2.24)))
    canopy.append(((.22,8.6,.42),2.09))
    for p,d in canopy:
        foliage(p,d)

def planeTree(x,z,seed,scale=1):
    """悬铃木。白刷树基、斑驳鳞片与修剪分叉，建议株距 8 至 11 米。"""
    _tree_model(x,z,seed,scale,True)

def groveTree(x,z,seed,scale=1):
    """常绿乔木。建议株距 6 至 8 米。"""
    _tree_model(x,z,seed,scale,False)


def _limestone(r,x,y,z,a,b,c,twist=0,detail=0):
    """不规则层状湖石。半轴 a / b / c 沿 X / Y / Z 方向。"""
    from math import sin,cos,tau
    tones=r.choice((
        ('#4e514a','#60625b','#746f61','#837f74','#948e7e','#a6a08f','#bfb8a5','#d4cebb'),
        ('#434a46','#575b56','#696d66','#797d77','#8a8d86','#9f9d90','#bcb9a9','#d4d1c3'),
        ('#474640','#54534d','#66615a','#766d61','#887f71','#998e7f','#b1a995','#c9bdab')))
    ct,st=cos(twist),sin(twist)
    profile=([
        (-.94,.54),(-.70,.88),(-.22,1.01),(.30,.96),(.78,.89),(.94,.51)
    ] if detail else [(-.90,.65),(-.18,1.0),(.62,.89),(.94,.47)])
    n=11 if detail else 7
    flutes=[r.uniform(.77,1.14) for _ in range(n)]
    bend = r.uniform(-.3,.32)
    prev=None
    for j,(height,wide) in enumerate(profile):
        ring=[]
        size=wide*r.uniform(.86,1.08)
        for i in range(n):
            t=tau*(i+r.uniform(-.29,.29))/n
            radius=size*flutes[i]*r.uniform(.8,1.15)
            u=a*(cos(t)*radius+bend*height)
            w=c*sin(t)*radius
            v=b*(height+.12*cos(2*t+height)+r.uniform(-.11,.11))
            ring.append((x+u*ct+w*st,y+v,z-u*st+w*ct))
        if prev:
            for i in range(n):
                k=min(6,max(0,int(j*4/len(profile)+r.uniform(.5,2))))
                if i%2:k=max(0,k-1)
                poly(tones[k],[prev[i-1],ring[i-1],ring[i]])
                poly(tones[min(7,k+r.randrange(2))],[prev[i-1],ring[i],prev[i]])
        else:
            for i in range(n):
                poly(tones[0],[(x,y-.97*b,z),ring[i-1],ring[i]])
        prev=ring
    for i in range(n):
        color=tones[6+(i%2)]
        if c>.25 and r.random()<.14:color=r.choice(('#69734b','#747b52','#858757'))
        poly(color,[(x,y+b*1.04,z),ring[i],ring[i-1]])

def _fern(r,x,y,z,size,detail=1):
    from math import sin,cos,tau
    phase=r.uniform(0,tau)
    colors=('#38563d','#47633f','#587843','#6f8b45','#829f50','#96af5d')
    for n in range(7 if detail else 5):
        angle=phase+2.4*n
        ux,uz=cos(angle),sin(angle)
        length=size*r.uniform(.49,.85)
        height=size*r.uniform(.41,.77)
        def leaf(t,offset=0,sag=0):
            along=t*t*.55+t*.45
            return x+ux*length*along-uz*offset,y+height*(1.94*t-1.47*t*t)-sag,z+uz*length*along+ux*offset
        for k in range(4 if detail else 2):
            u,v=(k/(4 if detail else 2),(k+1)/(4 if detail else 2))
            span=length*(.15 if k<2 else .11)
            for side in (-1,1):
                tip=leaf(.4*u+.6*v,span*side,.035*length)
                poly(colors[min(5,r.randrange(2)+k+1)], [leaf(u),tip,leaf(v)][::side])
                if detail:
                    poly(colors[min(5,r.randrange(2)+k)], [leaf(u),leaf(.3*u+.7*v,span*side*1.45,.066*length),tip][::side])

def rockGarden(x,z,seed=0):
    """湖畔假山，叠石平台、透洞、峰石及蕨草。外缘约 11 × 6.5 米。"""
    from random import Random
    from math import cos,sin,tau
    r=Random(seed)
    # Earthen shore in staggered terraces, stones sinking into the bank.
    n=40
    def rim(rad,h):
        pts=[]
        for i in range(n):
            t=i*tau/n
            pts.append((x+5.27*cos(t)*rad*r.uniform(.93,1.02),h+r.uniform(-.08,.08),z+2.99*sin(t)*rad*r.uniform(.94,1.02)))
        return pts
    prev=rim(1.06,-.07)
    for h,rad in [(.16,.94),(.48,.65),(.66,.25)]:
        ring=rim(rad,h)
        for i in range(n):
            color=r.choice(('#596537','#607442','#737c48','#536d3f','#778c4b'))
            poly(color,[prev[i-1],ring[i-1],ring[i],prev[i]])
        prev=ring
    for i in range(n):poly('#687748',[(x,.67,z),ring[i],ring[i-1]])
    # Narrow principal spire, deliberate eye under a lintel, sloping flanks.
    stack=(
        (-3.95,.47,-.47,1.07,.56,1.00,-.21),(-3.02,1.03,.10,1.01,.82,.91,.56),
        (-2.59,1.9,.14,.79,.66,.72,.35),(-1.37,1.25,.23,.84,1.06,.93,-.32),
        (-1.64,2.28,-.07,.76,.97,.88,.24),(-1.19,3.13,.04,.69,.69,.55,.17),
        (-.76,2.31,.09,.64,.75,.65,-.3),(-.58,1.20,.00,.57,.81,.77,-.47),
        (.53,2.30,.16,1.22,.42,.73,.21),(.97,2.68,-.05,.63,.47,.59,.47),
        (1.54,1.05,.28,.61,.94,.95,-.44),(1.87,1.93,-.23,.85,.54,.71,.20),
        (2.39,1.02,-.36,.77,.93,.83,.23),(2.94,.72,.65,.88,.6,.85,.17),
        (3.95,.38,.58,1.11,.50,.71,.29),(-2.69,.63,1.28,1.13,.50,.65,.48),
        (-1.34,.71,1.56,.72,.55,.78,.13),(.95,.42,1.69,1.14,.39,.36,.36),
        (1.52,.48,-1.39,1.28,.38,.88,.21),(-2.39,.56,-1.28,1.18,.51,.91,-.29),
        (-3.48,.29,-1.52,.91,.47,.51,.23),(3.29,.46,-1.08,1.64,.69,.56,-.28))
    for u,v,w,a,b,c,t in stack:
        _limestone(r,x+u,v,z+w,a,b,c,t,1)
    for i in range(43):
        angle=tau*i/43
        radius=r.uniform(.77,.95)
        a,b,c=r.uniform(.26,.69),r.uniform(.23,.55),r.uniform(.27,.57)
        xx=x+4.94*radius*cos(angle)
        zz=z+2.84*radius*sin(angle)
        _limestone(r,xx,.23,zz,a,b,c,angle)
        if i%2==0:_fern(r,xx+.19*cos(angle),.37,zz+.25*sin(angle),r.uniform(.51,1.25),i%4==0)
    for i in range(60):
        angle=tau*i/60
        xx=x+5.15*cos(angle);zz=z+3.05*sin(angle)
        _limestone(r,xx,.08,zz,r.uniform(.1,.32),r.uniform(.06,.19),r.uniform(.11,.29),angle)
        if i%3==0:_fern(r,xx,.05,zz,.48,0)
    for u,v,w in [(-2.52,2.25,.59),(.76,2.83,.25),(-1.89,1.20,1.05),(2.74,1.05,1.23),(-.04,.54,1.59)]:
        _fern(r,x+u,v,z+w,.86)
    hit(x,z,6.33,5.78,3.96)
    for side in (-1,1):hit(x+4.08*side,z,2.31,3.72,1.81)

def lakeMarker(x,z):
    """学思泉渊景名石，正面朝南，在石面以红色竖排题名。"""
    from random import Random
    from math import sin,cos,tau
    r=Random(1212)
    tones=['#57483b','#67594a','#71614b','#806a55','#93775e','#998069']
    shape=[(-.04,-.90,.88,.43),(.43,-.87,.92,.47),(.89,-.62,.73,.45),
           (1.53,-.48,.64,.36),(2.08,-.52,.47,.39),(2.3,-.34,.42,.31),(2.48,-.26,.13,.17)]
    old=None
    for j,(h,left,right,d) in enumerate(shape):
        ring=[(x+left,h,z+.03),(x+left*.83,h,z+.28),(x+left*.64,h,z+.37),
              (x+right*.64,h,z+.37),(x+right*.82,h,z+.29),(x+right,h,z+.02),
              (x+right*.72,h,z-d),(x+left*.42,h,z-d*.92)]
        if old:
            for i in range(8):
                k=r.randrange(1,4)
                if i==3:k=2
                poly(tones[k],[old[i-1],old[i],ring[i]])
                poly(tones[k if i==3 else k+1],[old[i-1],ring[i],ring[i-1]])
        old=ring
    for i in range(2,8):poly(tones[4],[old[0],old[i-1],old[i]])
    for i,ch in enumerate('学思泉渊'):
        label(ch,x+.06,1.92-i*.40,z+.391,.35,.35,'#f04124')
    for i,ch in enumerate('徐汇校园八景'):
        label(ch,x-.23,1.41-i*.126,z+.392,.104,.105,'#f87b45')
    for i in range(24):
        t=tau*i/24
        _limestone(r,x+1.16*cos(t),.069,z+.66*sin(t),.16,.105,.17,t)
        if i%6==0:_fern(r,x+1.08*cos(t),.12,z+.61*sin(t),.59,0)
    hit(x,z,1.86,1.05,2.47)


def willowTree(x,z,seed,scale=1):
    """学思湖岸垂柳，分叉树干、伞形冠及垂至水面的细枝叶帘。"""
    from math import sin,cos,tau
    from random import Random
    r=Random(seed)
    a=r.uniform(0,tau)
    rad=scale*r.uniform(.92,1.04)
    h=scale*r.uniform(.94,1.02)
    tones=r.choice((
        ('#36583b','#486b3d','#577d3f','#699343','#81a748','#92b655','#b1c765','#c2d67a'),
        ('#355d38','#467346','#628746','#73984c','#86ab53','#9db057','#b2cb68','#bdd479')))
    bark=('#5a4937','#6d5c44','#756347','#554638')
    u=.67*cos(a);v=.67*sin(a)
    def pt(ang,d,y):
        return (x+rad*(d*cos(ang)+u),y*h,z+rad*(d*sin(ang)+v))
    def segment(p,q,b0,b1,n=5):
        beam(r.choice(bark),p,q,b0*rad,b1*rad,n)
    base=(x,-.09*h,z)
    elbow=pt(a,-.48,1.18)
    fork=pt(a,.0,2.83)
    segment(base,elbow,.415,.299,9)
    segment(elbow,fork,.316,.23,8)
    for j in range(6):
        t=a+j*tau/6
        segment((x,.38*h,z),(x+.73*rad*cos(t),-.05*h,z+.73*rad*sin(t)),.134,.026,4)
    def mass(center,w,d,shade):
        # Irregular leaves form the dense interior; the hanging branchlets
        # provide the fine silhouette and remain open to light from above.
        verts,ff=ico[0]
        p=[]
        for vx,vy,vz in verts:
            k=rad*w*r.uniform(.78,1.19)
            p.append((center[0]+k*vx,center[1]+h*d*vy*r.uniform(.91,1.16),center[2]+k*vz))
        for f in ff:
            brightness=round((sum(p[i][1] for i in f)/3-center[1])*1.65)
            poly(tones[max(0,min(7,shade+brightness+r.choice([-1,0,0,1])))],[p[i] for i in f])
    # Groups of hanging tapering ribbons, of unequal lengths and depths.
    def droop(t,radius,high,low,shade):
        w=r.uniform(.061,.139)*rad
        wind=r.uniform(-.09,.09)
        bend=r.uniform(-.13,.15)
        ux,uz=cos(t),sin(t)
        prev=None
        for j in range(6):
            b=j/5
            y=high-(high-low)*b
            d=radius-.46*(1-b)**3+.19*sin(4.84*b)+bend*b
            q=pt(t+wind*b+.014*sin(t*13+6*b),d,y)
            width=w*(1-.86*b*b)
            dir=t+b*1.35
            nx,nz=sin(dir)*width,cos(dir)*width
            left=(q[0]-nx,q[1],q[2]+nz)
            right=(q[0]+nx,q[1],q[2]-nz)
            if prev:
                col=tones[min(7,max(0,shade+r.randrange(2)-int(b*1.42)))]
                poly(col,[prev[0],prev[1],right,left])
                if j!=5:
                    side=r.choice([-1,1])
                    point=(q[0]+side*nx*2.23+ux*width*.91,q[1]-r.uniform(.2,.39)*h,q[2]-side*nz*2.23+uz*width*.91)
                    poly(tones[min(7,shade+1)],[prev[0] if side<0 else prev[1],left if side<0 else right,point])
            prev=(left,right)
    for j in range(6):
        t=a+j*tau/6+r.uniform(-.18,.18)
        shelf=r.uniform(5.74,6.93)
        span=r.uniform(2.68,3.34)
        mid=pt(t,.94,shelf-2.04)
        root=pt(t,.04,2.66)
        knuckle=pt(t+.09,1.85,shelf-.38)
        segment(root,mid,.168,.147)
        segment(mid,knuckle,.146,.084)
        tip=pt(t,span,shelf-.68)
        segment(knuckle,tip,.089,.029)
        mass(pt(t,span-.76,shelf),1.65,1.06,3)
        mass(pt(t+.21,span-.07,shelf-.39),1.05,.86,4)
        top=pt(t+.24,1.46,shelf+.91)
        segment(mid,top,.1,.04)
        mass(top,1.51,1.18,4)
        for k in range(14):
            u1=t+r.uniform(-.47,.47)
            start=shelf+r.uniform(-.45,.36)
            reach=span+r.uniform(-.23,.71)
            bottom=r.uniform(.61,3.55) if k%4 else r.uniform(3.34,4.62)
            droop(u1,reach,start,bottom,r.randrange(2,6))
    segment(fork,pt(a,.24,7.53),.13,.044)
    mass(pt(a,.51,7.88),1.89,1.18,5)


