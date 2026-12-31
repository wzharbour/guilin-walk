"""Winter street furniture, road markings and camera positions, in local metres.
Photographs inform proportions only. No image files, plates or faces are embedded."""
frostZone='32 · 梧桐街景与交通细部'
winterLanes='33 · 三号楼、五号楼与化学楼'
winterNorth='34 · 桂林路园门与桥堍'

def coldView(key,title,start,end,info,tags,angle=56,section='梧桐街'):
    x,h,z=start
    u,y,v=end
    pitch=atan2(y-h,hypot(x-u,z-v))
    guide(key,title,x,z,u,v,pitch,info,'冬景')
    data['pois'][-1].update(wide=angle,search=tags,winter=section)
    data.setdefault('winterStops',[]).append(key)
    lensMarks.append((title,start,end,10.125/math.tan(math.radians(angle)/2)))

def streetFleet(k):
    """A quilt is draped across a handlebar, not a flat plate facing the camera."""
    utilityCycle([4,0,3,4,3,1,2,5][k])
    f=Front(0,0)
    if k>4:
        col=['#ce8296','#8daba2','#758ead'][k-5]
        f.line(col,[(-.394,.792,0),(-.285,.419,0),(-.121,.317,0),(.157,.318,0),(.216,.738,0)],.039,6)
        f.line(col,[(.194,.684,0),(.381,.533,.044),(.57,.322,.044)],.023,4)
        f.line(col,[(-.413,.767,0),(-.553,.327,.037)],.024,5)
        f.round('#955946',.214,.878,0,.237,.072,.184,.031)
        return
    shell=['#e4dcd0','#20232c','#293d51','#b1bbb3','#815561'][k]
    fabric=['#e5cfc3','#554663','#2e5281','#d7d7cf','#9eabb6'][k]
    seam=['#fbf0d4','#827492','#6691b6','#faf8eb','#dde4ec'][k]
    for side in (-1,1):
        f.line('#afbab9',[(-.303,1.071,side*.223),(-.39,1.178,side*.336),(-.373,1.301,side*.376)],.012,5)
        f.e('#343639',-.368,1.312,side*.377,.035,.07,.09,1)
        f.e('#c5d3d6',-.353,1.312,side*.377,.028,.062,.082,1)
        f.line('#525257',[(.399,.72,side*.086),(.631,.764,side*.141),(.61,.916,side*.132)],.016,4)
        f.e(shell,.336,.579,side*.138,.273,.193,.059,1)
    f.round('#282930',.579,.929,0,.437,.209,.399,.068,3)
    f.round(shell,.579,1.043,0,.447,.118,.401,.055,3)
    f.b('#b12925',.804,1.007,0,.021,.049,.36)
    f.b('#e8e2c7',.817,1.008,0,.014,.027,.088)
    f.round(shell,-.39,.705,0,.185,.572,.322,.072)
    f.e('#ebedda',-.472,.981,0,.062,.061,.114,1)
    f.e('#363234',.205,.842,0,.244,.058,.179,1)
    if k==4:return
    # Padded windscreen with a loose central neck opening and rolled edges.
    last=None
    for i in range(13):
        r=i/6-1
        span=.425*r
        fold=.023*cos(7*pi*r+.5)
        chain=[(-.074-.099*abs(r),1.168-.176*math.exp(-22*r*r)+fold,span*.935),
               (-.306,1.136+fold+.041*abs(r),span),(-.462+fold,.913-.044*abs(r),span*.93),
               (-.417,.608+.169*(1-r*r)+fold,span*.892),(-.273+fold,.237+.338*(1-r*r)+fold,span*.853)]
        if last:
            for j in range(4):
                f.f(fabric if i%3 else seam,[last[j],last[j+1],chain[j+1],chain[j]])
                if j==0 or j==3:f.tube(seam,chain[j+(j==3)],last[j+(j==3)],.008,n=3)
        if i in (0,12):f.line(seam,chain,.012,4)
        if i in [1,3,5,7,9,11]:f.line(seam,chain,.005,3)
        last=chain

def rack(x,z,k,a,y=.143,scale=1):
    k=k%8
    linkStreet('冬停 · '+['杏白','紫灰','藏蓝','霜白','银灰','蔷薇','青瓷','蓝灰'][k],x,y,z,lambda k=k:streetFleet(k),'parked',a,scale)
    Front(x,z,a).block(0,0,1.531*scale,(.575 if k<5 else .383)*scale,1.21*scale)

def redBarrier(x,z,a=0):
    def piece():
        f=Front(0,0)
        f.b('#98202b',0,.068,0,.871,.078,.388)
        for q in (-1,1):
            f.b('#b41425',q*.344,.062,0,.208,.115,.437)
        edges=[(.01,.209),(.188,.217),(.439,.147),(.594,.128),(.655,.087)]
        for (y,t),(yy,tt) in zip(edges,edges[1:]):
            for s in (-1,1):
                f.f('#dd192a',[(-.469,y,t*s),(.469,y,t*s),(.469,yy,tt*s),(-.469,yy,tt*s)])
                f.f('#b01d26',[(.469*s,y,t),(.469*s,y,-t),(.469*s,yy,-tt),(.469*s,yy,tt)])
        f.b('#ee3b39',0,.654,0,.932,.027,.178)
        for h,d in ((.526,.143),(.295,.195)):f.b('#f4e3db',0,h,0,.804,.068,d*2+.038)
    linkStreet('车行口 · 红色水马',x,.073,z,piece,'metal',a)
    Front(x,z,a).block(0,0,.918,.357,.742)

def tactileRamp(x,z,a=0):
    def ramp():
        q=Front(0,0)
        q.f('#353438',[(-.66,.09,-.108),(.66,.09,-.108),(.66,0,.131),(-.66,0,.131)])
        q.b('#343436',0,.046,-.113,1.32,.092,.031)
        for i in range(5):
            u=(i-2)*.256
            q.f('#ebbc3b',[(u-.058,.083,-.072),(u+.058,.083,-.072),(u+.058,.025,.085),(u-.058,.025,.085)])
    linkStreet('泊位 · 路缘小斜坡',x,.079,z,ramp,'paving',a)

def streetRibbons(points,*,width=6.6,edge=1.75,gaps=(),road=.067,solid=False):
    """Draw both offsets from the same arc length sample to keep a continuous kerb."""
    pts=westCurve(points,3)
    data['ways'].append([width,pts])
    half=width*.5
    top=road+.081
    westRibbon(pts,width+.06,'#424449',road)
    cumulative=[0.]
    for a,b in zip(pts,pts[1:]):cumulative.append(cumulative[-1]+math.dist(a,b))
    length=cumulative[-1]
    def station(t,offset=0):
        t=max(0,min(length,t))
        i=next((i for i,L in enumerate(cumulative[1:]) if L>=t),len(pts)-2)
        (x,z),(X,Z)=pts[i:i+2]
        a,b=cumulative[i:i+2]
        k=(t-a)/(b-a)
        dx=(X-x)/(b-a);dz=(Z-z)/(b-a)
        return x+k*(X-x)+dz*offset,z+k*(Z-z)-dx*offset
    # A crossing can cut through just the north or south pavement.
    for side in [-1,1]:
        def band(r1,r2,t1,t2,h,col):
            p=[station(t,r*side) for t,r in [(t1,r1),(t1,r2),(t2,r2),(t2,r1)]]
            poly(col,[(x,h,z) for x,z in p])
        m=math.ceil(length/1.04)
        for i in range(m):
            t1=length*i/m;t2=length*(i+1)/m
            x,z=station((t1+t2)/2,side*(half+.45))
            if any(abs(x-a)<w/2 and abs(z-b)<d/2 for a,b,w,d in gaps):continue
            band(half-.249,half-.131,t1,t2,road+.014,'#f1b935')
            band(half+.037,half+edge,t1,t2,top,'#73aa9c')
            a,b=station(t1+.006,side*half),station(t2-.006,side*half)
            dx,dz=b[0]-a[0],b[1]-a[1]
            box(['#c6c6ba','#cccdc2','#bdbeb3','#d1cdbd'][i%4],(a[0]+b[0])/2,road+.019,(a[1]+b[1])/2,math.dist(a,b),.141,.173,atan2(-dz,dx))
            if i%16==11:streetDrain(*station((t1+t2)/2,side*(half-.112)),atan2(-dz,dx),top+.009)
    if solid:westRibbon(pts,.114,'#e3b95e',road+.014)
    else:
        for j in range(0,int(length-2),4):
            strip('#deb45a',station(j+.56),station(j+2.44),.123,road+.014)
    return station,length

def lightPost(x,z,rot):
    def mast():
        f=Front(0,0)
        dark='#394046'
        f.b('#383c39',0,.157,0,.26,.314,.277)
        f.b(dark,0,1.891,0,.144,3.637,.149)
        f.line(dark,[(0,3.65,0),(.069,3.77,0),(1.11,4.58,0)],.094,4)
        f.line('#e4e4cd',[(.43,3.962,0),(1.054,4.453,0)],.044,4)
    linkStreet('灯具 · 灰黑折臂灯',x,.074,z,mast,'metal',rot)
    hit(x,z,.157,.157,4.716)
    data['lamps'].append([x,z])

def coldLeaves(x,z,L,D,seed):
    """A few local linked patches of curled, lobed plane leaves on bare earth."""
    def leaves(which):
        r=Random(21879+which)
        for j in range(66):
            f=Front(r.uniform(-.98,.98),r.uniform(-.98,.98),r.uniform(0,tau),r.uniform(.003,.011))
            t=r.uniform(.061,.152)
            P=[(-.91,-.13),(-.423,-.247),(-.88,-.68),(-.192,-.574),(0,-1.18),(.238,-.642),(.843,-.765),(.403,-.17),(.942,.034),(.294,.235),(-.276,.192)]
            col=r.choice(['#aa7e45','#cf9a59','#e0b86f','#986839','#a8895c','#d9bb8f','#cbc294'])
            for h in range(len(P)):
                a,b=P[h-1],P[h]
                f.f(col,[(0,.002,0),(a[0]*t,abs(a[0])*.022,a[1]*t),(b[0]*t,abs(b[0])*.022,b[1]*t)])
    r=Random(712+seed)
    for i in range(int(L/2)):
        for j in range(int(D/2)):
            if r.random()<.32:continue
            xx=x-L/2+1+i*2;zz=z-D/2+1+j*2
            k=(i+j)%3
            linkStreet('冬林 · 翻卷落叶 '+str(k),xx,.038,zz,lambda k=k:leaves(k),'litter',r.randrange(4)*pi/2,r.uniform(.82,1.132))
