"""学思路冬季修剪的悬铃木、香樟、落羽杉和花境。建模单位为米。"""
def pollard(seed):
    # Keep the branch paths in local metres for the web model's lighter mesh.
    # Near and far stems therefore split at exactly the same heights.
    outline=[]
    def path(points,widths):
        outline.append([[round(d,3) for d in (*p,w)] for p,w in zip(points,widths)])
    r=Random(7021+seed)
    def plus(p,q):return tuple(a+b for a,b in zip(p,q))
    def growth(p,a,k,t):return plus(p,(cos(a)*k,t,sin(a)*k))
    def lerp(a,b,t):return tuple(x+(y-x)*t for x,y in zip(a,b))
    bark=['#817c6e','#958c7d','#8a8876','#988e7d','#aba390','#bdb598','#837d70','#a9a48c']
    def limb(pts,widths,n,base=False):
        if n>=7:path(pts,widths)
        salt=r.randrange(130)
        def texture(i,k):
            q=int(salt+.4*k+1.59*i+r.random()*.67)%len(bark)
            return bark[q]
        supportTube(pts,widths,bark[2],n,True,texture,.152,r)
    bend=r.uniform(-.314,.218);hip=r.uniform(2.51,3.161);a0=r.uniform(0,tau)
    root=(bend,hip,r.uniform(-.267,.252))
    limb([(0,-.086,0),(.009,.129,0),(.014,.38,0),(-.036,1.13,.047),(bend*.561,hip*.677,root[2]*.73),(bend*.779,hip-.232,root[2]*.903),root],
         [.529,.429,.379,.313,.33,.369,.343],13,True)
    for i in range(6):
        a=a0+i*tau/6+r.uniform(-.12,.16)
        limb([(.02,.65,.01),growth((0,.09,0),a,.32,.046),growth((0,0,0),a,r.uniform(.53,.969),.02)],[.148,.139,.025],5)
    def shoot(p,dir,k):
        a=r.uniform(.12,.299)
        stem=r.choice(['#50483d','#4c443c','#514339','#4f463e','#5f4936','#433b33'])
        w=r.uniform(.008,.021)
        turn=r.uniform(-.94,.91)
        L=r.triangular(1.32,4.113,2.867)
        D=r.uniform(.38,1.95)
        chain=[p]
        for t in (.241,.556,.783,1.):
            c=growth(p,dir+turn*t,D*t**.881,L*(.581*t+.419*t*t))
            chain.append(plus(c,(r.uniform(-.094,.094),0,r.uniform(-.103,.103))))
        if k in (1,4,7):path([chain[0],chain[2],chain[-1]],[.029,.016,.003])
        supportTube(chain,[w*1.54,w,w*.77,w*.647,.0031],stem,3,False)
        if k%2:
            start=chain[2]
            end=growth(start,dir+r.choice([-1,1])*1.325,r.uniform(.343,.98),r.uniform(.531,1.386))
            supportTube([start,plus(lerp(start,end,.514),(.077,-.133,.01)),end],[.0115,.009,.0016],stem,3,False)
        if r.random()<.227:
            tip=chain[r.choice([2,3,4])]
            a=dir+r.random()*.87
            t=growth(tip,a,.075,-.093)
            beam(stem,tip,t,.005,n=3)
            cc=r.choice(['#b68836','#977244','#caa242','#a36431','#beb351'])
            shape=[(0,0),(-.114,-.016),(-.071,-.059),(-.115,-.121),(-.038,-.109),(.017,-.192),(.054,-.1),(.137,-.093),(.093,-.049),(.103,.008)]
            poly(cc,[growth(t,a+1.44,u,v) for u,v in shape])
        elif k==3:
            q=growth(chain[1],dir,.014,-.192)
            beam(stem,chain[1],q,.005,n=3)
            ball('#6d5936',*q,.036,.035,.035)
    for i in range(4):
        a=a0+i*pi*.5+r.uniform(-.241,.242)
        height=r.uniform(.946,1.649);reach=r.uniform(1.181,1.893)
        m=growth(root,a,reach,height)
        knee=growth(root,a-.18,reach*.612,height*.302)
        limb([plus(root,(0,-.24,0)),growth(root,a+.132,.487,.107),knee,growth(m,a+pi,.384,-.441),m],
             [.226,.234,.194,.174,.194],9)
        ball(r.choice(bark),*m,.212,.221,.199,1)
        for j in range(2+(i==0)):
            sign=1 if j==0 else -1
            b=a+sign*r.uniform(.326,1.071) if j!=2 else a
            long=r.uniform(1.016,2.467) if j!=2 else .662
            up=r.uniform(.945,2.237) if j!=2 else 2.52
            w=growth(m,b,long,up)
            k1=growth(m,b-.103,long*.41,up*.563)
            k2=growth(m,b+.07,long*.861,up*.594)
            limb([m,k1,k2,w],[.147,.119,.093,.117],7)
            ball(r.choice(bark),*w,.184,.147,.161,1)
            off=growth(k1,b+sign*1.24,.431,.449)
            limb([k1,off],[.085,.063],5)
            ball(r.choice(bark),*off,.089,.097,.079)
            for k in range(10):
                p=growth(w,2.411*k,.096,r.uniform(-.061,.089))
                shoot(p,2.411*k+b+r.uniform(-.39,.31),k)
            shoot(off,b+1,.0);shoot(off,b-1,2)
        # One weathered cut surface on each branch.
        c=growth(knee,a+.91,.103,.239)
        supportTube([knee,c],[.113,.103],'#796e58',7,True)
        beam('#a69b82',c,growth(c,a+.91,.015,.021),.082,n=8)
    return outline

def camphor(seed):
    r=Random(seed+2825);a0=r.random()*tau
    def radial(p,a,d,h):return (p[0]+cos(a)*d,p[1]+h,p[2]+sin(a)*d)
    def branch(chain,widths,n):
        c=['#564638','#504035','#635240','#62513d','#584736','#69563f','#514032']
        supportTube(chain,widths,c[1],n,True,lambda i,j:c[(i*9+j//3)%7],.151,r)
    fork=(r.uniform(-.375,.352),r.uniform(2.623,3.498),r.uniform(-.255,.275))
    branch([(0,-.093,0),(0,.177,0),(-.037,.428,.031),(-.066,1.334,-.073),(fork[0]*.66,2.059,fork[2]*.65),fork],[.583,.504,.38,.359,.329,.367],13)
    for j in range(6):
        a=a0+j*pi/3+r.uniform(-.313,.295)
        branch([(.017,.612,0),radial((0,0,0),a,.424,.117),radial((0,0,0),a,r.uniform(.779,1.38),-.078)],[.133,.163,.054],6)
    for i in range(7):
        a=a0+i*2.3919
        end=r.uniform(2.34,4.13);h=r.uniform(1.851,3.921)
        if i==6:h=5.441;end=.877
        elbow=radial(fork,a,end*.518,h*.783);joint=radial(fork,a+.062,end,h)
        branch([fork,radial(fork,a+.24,end*.213,h*.552),elbow,radial(elbow,a-.131,end*.314,h*.111),joint],[.238,.195,.166,.116,.111],9)
        for j in range(3):
            b=a+(j-1)*r.uniform(.88,1.48)
            reach=r.uniform(1.488,2.727);up=r.uniform(1.288,3.144)
            limb=radial(joint,b,reach,up);m=radial(joint,b-.17,reach*.499,up*.583)
            branch([joint,m,limb],[.12,.067,.027],6)
            for k in (-1,1):
                start=m if k<0 else limb
                tip=radial(start,b+k*r.uniform(.586,1.216),r.uniform(.636,1.671),r.uniform(.517,1.564))
                branch([start,radial(start,b+k*.782,.522,.651),tip],[.043,.029,.012],4)
                tone=('#25442a','#354c23','#374d2b','#3f5929','#465f31','#536c2e','#627635','#778d37')[max(0,min(7,int((tip[1]-6)*.979)+r.randrange(-1,3)))]
                # Distinct clusters leave sky gaps, the leaf sprays are instanced
                # from these points on the web and detailed in the Blender file.
                w=r.uniform(1.23,2.064);h1=r.uniform(.85,1.724)
                ball(tone,*tip,w,h1,w*.91)
                for t in range(3):
                    q=radial(tip,b+2.244*t,1.234,r.uniform(-.496,.693))
                    ball(r.choice([tone,'#426132','#394e24','#5f7734']),*q,.816,r.uniform(.43,.92),.934)
def dawnRedwood(seed):
    r=Random(seed+6572)
    h=r.uniform(15.97,19.32)
    supportTube([(0,-.127,0),(0,.24,0),(.047,h*.37,.028),(-.118,h*.75,0),(0,h,.031)],[.601,.397,.238,.132,.047],'#594235',11)
    for j in range(74):
        t=j/74;a=r.uniform(-.22,.22)+j*2.3999
        y=3.08+t*(h-3.47);l=(1-t)**.631*r.uniform(2.041,3.514)
        p=(0,y,0);m=(cos(a-.094)*l*.635,y+.144,sin(a-.094)*l*.635)
        q=(cos(a)*l,y+.875+r.uniform(-.21,.482),sin(a)*l)
        supportTube([p,m,q],[.085*(1-t)+.016,.037,.006],'#614333',4,False)
        for i in range(5):
            t1=.27+i*.14
            x=q[0]*t1;z=q[2]*t1;u=y+.216*t1
            b=a+(-1 if i%2 else 1)*1.163
            w=r.uniform(.319,.916)
            tip=x+cos(b)*w,u+r.uniform(.379,1.093),z+sin(b)*w
            beam('#6b4733',(x,u,z),tip,.025,.006,3)
            if r.random()<.436:
                col=r.choice(['#885032','#8b5c3a','#64412f','#744434','#a36135'])
                # Sparse vertical branchlets on the outer spurs of a winter dawn redwood.
                ball(col,*tip,.176,.337,.159)
                for side in (-1,1):
                    pr=(tip[0]+cos(b+side)*.328,tip[1]+r.uniform(.291,.814),tip[2]+sin(b+side)*.324)
                    supportTube([tip,pr],[.018,.0014],'#604131',3,False)
                    for n in (1,2,3):
                        p1=tuple(p+(q-p)*n*.212 for p,q in zip(tip,pr))
                        f1=(p1[0]+cos(b-n)*.23,p1[1]+.255,p1[2]+sin(b-n)*.21)
                        poly(col,[p1,f1,(f1[0]+.023,f1[1]-.13,f1[2]+.034)])
def palm(x,z,h,seed):
    r=Random(seed)
    chain=[(x+.276*sin(t*.198),t,z+.073*cos(t)) for t in [0,.23,h*.28,h*.68,h*.85,h]]
    supportTube(chain,[.307,.256,.183,.217,.269,.322],'#624a32',8)
    for j in range(21):
        y=h*(.27+j*.033)
        upright('#503e2b',x+.269*sin(y*.195),y,z+.072*cos(y),.226 if j<14 else .265,.056,8)
    for j in range(19):
        a=j*2.3999;el=-.43+j*.097+ r.uniform(-.12,.12)
        l=r.uniform(.793,1.337)
        p=chain[-1];q=p[0]+cos(a)*l*cos(el),p[1]+sin(el)*l,p[2]+sin(a)*l*cos(el)
        beam('#766b37',p,q,.046,.022,5)
        def tip(t,r):
            b=a+1.31*t
            return q[0]+r*cos(b)*cos(el),q[1]+r*sin(el)-r*r*.478,q[2]+r*sin(b)*cos(el)
        for k in range(-8,8):
            col=r.choice(['#37522a','#466526','#2d4927','#647639'])
            poly(col,[q,tip(k/8,.573),tip((k+.438)/8,r.uniform(.821,1.172)),tip((k+.953)/8,.625)])
    hit(x,z,.435,.435,h)
def bushSource(seed):
    r=Random(1729+seed)
    upright('#47392c',0,0,0,.095,.824,6)
    colours=['#263f25','#36552a','#45612f','#5e7128','#779333']
    for j in range(4):
        t=j*2.399
        beam('#534432',(0,.286,0),(.53*cos(t),.726,.53*sin(t)),.04,.023,5)
    ball('#324822',0,.886,0,.823,.759,.782,1)
    for j in range(57):
        t=j/56;a=j*2.399+seed*.926;scale=sin(t*pi)**.52
        x=.729*scale*cos(a);z=.724*scale*sin(a)
        c=colours[max(0,min(4,int(3.36*t)+r.choice([-1,0,0,1])))]
        ball(c,x,.259+1.253*t,z,.243,.227,.236)
def shrub(x,z,s=1,n=0,y=.063,h=1):
    n=n%3
    linkStreet('常绿 · 修剪黄杨球 '+str(n),x,y,z,lambda:bushSource(n),'flora',x+z,(s,s,h*s))
def border(x,z,w,d,top=.6,seed=0,y=.026):
    r=Random(seed+57)
    # Clipped core, crenellated top and foliage fringes on the sunny side.
    box('#304424',x,y+top*.488,z,w,.94*top,d)
    N=int(max(w,d)/.372)
    for i in range(N):
        t=((i+.5)/N-.5)
        a,b=(w*t,d*.223) if w>d else (w*.184,d*t)
        c=r.choice(['#496126','#455d2d','#5d7233','#405328','#536d2f'])
        for side in (-1,1):
            ball(c,x+(a if w>d else a*side),y+top*.804,z+(b*side if w>d else b),
                 .328 if w>d else w*.398,r.uniform(.217,.289),d*.37 if w>d else .327)
def pansies(seed):
    r=Random(1363+seed)
    for i in range(24):
        x=r.uniform(-.447,.447);z=r.uniform(-.353,.353);h=r.uniform(.092,.343)
        beam('#576e32',(x,-.06,z),(x,h,z),.009,.004,3)
        t=i*2.39
        for k in [-1,1]:
            a=t+k*.633;u=x+k*.172*cos(a);v=z+k*.172*sin(a)
            poly(r.choice(['#517438','#658232','#7d963d','#475d27']),[(x,.009,z),(u+.038,h*.69,v),(u,h*.94,v+.076),(u-.037,h*.51,v)])
        c=r.choice((['#f2d291','#d49939','#ecc44d','#e49d4d'],['#b54f4c','#dc775f','#ed9384','#ac444c'],['#ecd9c4','#fff2d3','#e3c4ad'])[seed%3])
        for k in range(4):
            a=t+k*pi/2
            poly(c,[(x,h,z),(x+.054*cos(a-.666),h+.023,z+.054*sin(a-.666)),(x+.065*cos(a),h+.018,z+.065*sin(a)),(x+.056*cos(a+.653),h+.034,z+.056*sin(a+.653))])
        ball('#e0a342',x,h+.022,z,.017,.017,.017)
def blooms(x,z,w,seed,y=.253):
    for i in range(round(w)):
        k=(i//3+seed)%3
        linkStreet('花境 · 角堇 '+str(k),x+(i+.5)-w*.5,y,z,lambda k=k:pansies(k),'flora',pi*(i%2))
