"""用于实景复原的米制小构件。点采用 (东, 高, 南)，面朝 +z，旋转绕竖轴。"""
photoZone='12 · 学思西路与庭院'
squareZone='13 · 教师塑像草坪'
campusZone='14 · 博文楼与林荫路'
curbZone='15 · 导向与停放'
specimenZone='16 · 冬日树形与花境'
reliefStyle={}
lensMarks=[]
stagedPlants=[]
streetCopies=[]
reservedGardens=[]
def caption(text,x,y,z,w,h,col,a=0,depth=0,script=False,stretch=False,roll=0,edge=0):
    if depth or script or stretch or roll or edge:
        reliefStyle[len(data['signs'])]=(depth,script,stretch,roll,edge)
    label(text,x,y,z,w,h,col,a)
def lens(key,title,at,to,info,lens=22):
    # The real photographs remain outside the release. Positions are composed
    # in the model from the apparent scale of doors, kerbs and cycle wheels.
    x,y,z=at;dx=at[0]-to[0];dz=at[2]-to[2]
    poi(key,title,x,z,round(atan2(dx,dz),6),round(atan2(to[1]-y,math.hypot(dx,dz)),6))
    data['pois'][-1].update(photo=True,description=info)
    lensMarks.append((title,at,to,lens))
def linkStreet(name,x,y,z,build,mode='street',a=0,scale=1):
    streetCopies.append((name,x,y,z,build,mode,a,scale))
def installCopies():
    group()
    for name,x,y,z,build,mode,a,scale in streetCopies:
        if name not in fixtureCache:
            group(name,curbZone if mode!='flora' else specimenZone,mode);build();group()
            ob=last_ob
            fixtureCache[name]=ob.data
        else:
            ob=bpy.data.objects.new(name,fixtureCache[name])
            coll(curbZone if mode!='flora' else specimenZone).objects.link(ob);ob['surface']=mode
        ob['fixture']=name
        ob.location=xyz((x,y,z));ob.rotation_euler=(0,0,a)
        ob.scale=scale if isinstance(scale,tuple) else (scale,)*3
def plant4(x,z,kind,s=1,a=None):
    if a is None:a=(0.171*x+.881*z)%tau
    stagedPlants.append((x,z,kind,s,a))
def reserve(x1,z1,x2,z2):
    reservedGardens.append((x1,z1,x2,z2))
class Front:
    def __init__(self,x,z,a=0,y=0):
        self.x=x;self.z=z;self.y=y;self.a=a;self.s=sin(a);self.c=cos(a)
    def pt(self,u,y,v):return (self.x+self.c*u+self.s*v,self.y+y,self.z-self.s*u+self.c*v)
    def b(self,c,x,y,z,w,h,d,a=0):box(c,*self.pt(x,y,z),w,h,d,a+self.a)
    def f(self,c,path):poly(c,[self.pt(*p) for p in path])
    def e(self,c,x,y,z,u,v,t,n=0):
        p=self.pt(x,y,z)
        points,fac=ico[n]
        faces(c,[self.pt(x+sx*u,y+sy*v,z+sz*t) for sx,sy,sz in points],fac)
    def tube(self,c,p,q,r,t=None,n=6):beam(c,self.pt(*p),self.pt(*q),r,t,n)
    def line(self,c,pts,r,n=5):
        for p,q in zip(pts,pts[1:]):
            if math.dist(p,q)>1.e-4:self.tube(c,p,q,r,r,n)
    def txt(self,s,x,y,z,w,h,col,**kwargs):caption(s,*self.pt(x,y,z),w,h,col,self.a,**kwargs)
    def round(self,c,x,y,z,w,h,d,r=.058,n=4,angle=0):
        poly2=[]
        for i in range(4):
            for j in range(n+1):
                t=(i+j/n)*pi/2
                u=(w*.5-r)*(1 if i in (0,3) else -1)+cos(t)*r
                v=(h*.5-r)*(1 if i<2 else -1)+sin(t)*r
                poly2.append((x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle)))
        self.extrude(c,poly2,z,d)
    def extrude(self,c,poly2,z,d):
        n=len(poly2)
        pts=[self.pt(x,y,z+dz) for dz in [-d*.5,d*.5] for x,y in poly2]
        faces(c,pts,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
    def block(self,x,z,w,d,h):
        a,b,c=map(float,self.pt(x,0,z))
        hit(a,c,w*abs(self.c)+d*abs(self.s),d*abs(self.c)+w*abs(self.s),h)
    def disc(self,c,x,y,z,r,d,n=24):
        self.tube(c,(x,y,z-d*.5),(x,y,z+d*.5),r,r,n)

def supportTube(path,radii,c,n=8,closed=True,faceset=None,rough=0,randomSource=None):
    """Parallel transport the section along bent trunks and sculpted drapery."""
    old=None;u=None
    for j,p in enumerate(path):
        a,b=Vector(path[max(0,j-1)]),Vector(path[min(j+1,len(path)-1)])
        t=(b-a).normalized()
        if u is None:u=t.orthogonal().normalized()
        else:
            u=u-t*u.dot(t)
            if u.length<1.e-4:u=t.orthogonal()
            u.normalize()
        v=t.cross(u)
        ring=[]
        for i in range(n):
            theta=tau*i/n
            rad=radii[j]*(1+rough*(randomSource.random()-.5) if rough else 1)
            ring.append(tuple(Vector(p)+(u*cos(theta)+v*sin(theta))*rad))
        if old:
            for i in range(n):
                col=c if not faceset else faceset(i,j)
                poly(col,[old[i-1],old[i],ring[i],ring[i-1]])
        elif closed:poly(c,list(reversed(ring)))
        old=ring
    if closed:poly(c,ring)

def boxPlaque(c,x,y,z,w,h):
    f=Front(x,z)
    f.round(c,0,y,0,w,h,.035,min(.045,w*.18,h*.18))
def ventUnit():
    f=Front(0,0)
    f.b('#958f83',0,.006,0,.946,.629,.398)
    f.round('#dedbcc',0,0,.193,.928,.604,.045,.044)
    f.disc('#928c7e',-.116,0,.221,.253,.025,20)
    f.disc('#4d5351',-.116,0,.239,.231,.013,20)
    for k in range(10):
        t=k*pi/5
        f.tube('#cbc9bd',(-.116,0,.254),(-.116+.234*cos(t),.234*sin(t),.254),.008,n=4)
    for k in range(-5,6):
        t=k*.039;d=sqrt(.234**2-t*t)
        f.b('#a9a99d',-.116,t,.261,d*2,.01,.009)
    f.disc('#c8c6ba',-.116,0,.266,.065,.028,12)
    f.b('#958d81',.285,0,.226,.012,.562,.011)
    f.b('#646967',.373,.156,.236,.118,.071,.015)
    for k in [-1,1]:
        f.b('#575652',k*.321,-.342,.003,.042,.051,.509)
        f.b('#575652',k*.321,-.462,-.235,.043,.295,.053)
        f.tube('#676762',(k*.321,-.667,-.232),(k*.321,-.355,.142),.018,n=4)
def aircon(x,y,z,a=0,s=1):
    linkStreet('旧楼 · 壁挂空调',x,y,z,ventUnit,'street',a,s)
def rainPipe(x,z,h,c='#ded8c6'):
    upright(c,x,.412,z,.087,h-.412,9)
    for t in range(1,round(h),3):
        upright('#a2927c',x,t,z,.111,.074,8)
        box('#888476',x,t,z-.11,.048,.065,.241)
    beam(c,(x,.412,z),(x,.202,z+.147),.086,n=9)
    upright('#62594e',x,.17,z+.144,.084,.034,9)
def steelWindow(x,y,z,w,h,angle,seed,bars=3,sill=True):
    f=Front(x,z,angle)
    # Brick reveal, cast-steel rails and three layers of glass.
    f.b('#5e352e',0,y,.024,w+.21,h+.26,.032)
    f.b(('#384950','#374c53','#495754','#38505d','#38474c')[seed%5],0,y,.056,w,h,.07)
    if seed%3==0:
        f.b('#948b79',-.33*w,y,.099,w*.243,h-.07,.012)
        f.b('#827b6a',.421*w,y,.103,w*.155,h-.07,.012)
    f.b('#4c6169',0,y+.381*h,.115,w,.225*h,.021)
    wood=('#7f3229','#8d3325','#6a2f25','#973b30')[seed%4]
    for i in range(bars+1):
        f.b(wood,w*(i/bars-.5),y,.127,.084 if i in (0,bars) else .061,h+.098,.092)
    for k in [-.5,.249,.413,.5]:
        f.b(wood,0,y+h*k,.154,w+.115,.069 if k!=.413 else .034,.081)
    if sill:f.b('#977c68',0,y-h*.5-.097,.12,w+.31,.143,.36)
    f.b('#866250',0,y+h*.5+.09,.062,w+.224,.093,.122)
