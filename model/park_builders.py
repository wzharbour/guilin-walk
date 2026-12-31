"""Original details for the two northern gardens. Model space is in metres, north = -Z.
Repeated lanterns, flowers and woodwork share geometry in Blender and in the GLB.
"""
parkZone='27 · 桂林公园与康健园'
def parkRoof(f,width,depth,eave,rise,hip=.22,curve=.54,blue=False):
    """Closed hipped roof with upturned corners, a soffit, tile runs and raised ridges."""
    w=width/2;d=depth/2;k=w-min(d*.88,width*hip)
    ridge='#35424a' if blue else '#343937'
    tiles=('#47525a','#515e64') if blue else ('#454c4e','#515859')
    def corner(i,t):
        a,b=((-1,1),(1,1),(1,-1),(-1,-1))[i%4]
        return (a*(k+t*(w-k)),b*t*d)
    def pt(i,u,t):
        x,z=corner(i,t);a,b=corner(i+1,t)
        return (x+(a-x)*u,eave+rise*(1-t)**1.66+curve*(2*u-1)**4*t**3,z+(b-z)*u)
    for side in range(4):
        n=min(46,max(12,int((depth if side%2 else width)/.245)))
        for i in range(n):
            a=i/n;b=(i+1)/n
            for j in range(4):
                lo=j*.25;hi=lo+.25
                panel=[pt(side,a,lo),pt(side,a,hi),pt(side,b,hi)]
                if not side%2 or j:panel.append(pt(side,b,lo))
                f.f(tiles[i%2],panel)
                if i==0 or i%3==0 and (not side%2 or j):
                    f.tube(ridge,pt(side,a,lo),pt(side,a,hi),.084 if i==0 else .029,n=5)
            p=pt(side,a,1);q=pt(side,b,1)
            x,y,z=p;u,v,t=q
            f.f('#563e32',[p,q,(u,v-.164,t),(x,y-.164,z)])
            f.f('#624333',[(x,y-.16,z),(u,v-.16,t),(0,eave-.19,0)])
            f.tube(ridge,p,q,.073,n=6)
        x,y,z=pt(side,0,1)
        f.tube(ridge,(x,y,z),(x*1.032,y+curve*.43,z*1.04),.09,.045,6)
    f.b(ridge,0,eave+rise+.071,0,k*2+.35,.201,.25)
    for s in (-1,1):
        f.tube(ridge,(s*k,eave+rise,0),(s*(k+.217),eave+rise+.37,0),.144,.084,7)
        f.e('#59605c',s*(k+.217),eave+rise+.37,0,.096,.113,.096)

def parkLamp():
    # Pleated silk, dark collars, gold braid and a pendant.
    for i in range(12):
        a=tau*i/12
        beam('#d57d39',(.165*cos(a),.175,.165*sin(a)),(.232*cos(a),0,.232*sin(a)),.012,n=4)
        beam('#d57d39',(.165*cos(a),-.175,.165*sin(a)),(.232*cos(a),0,.232*sin(a)),.012,n=4)
    ball('#c43d27',0,0,0,.26,.322,.26,1)
    for s in (-1,1):upright('#614330',0,s*.281-.046,0,.15,.092,12)
    upright('#edb35e',0,-.392,0,.046,.083)
    beam('#c83a20',(0,-.392,0),(0,-.627,0),.019,.056,7)
    upright('#443a32',0,.326,0,.017,.243)
def parkHang(f,u,h,v,size=1):
    linkStreet('灯笼 · 金线朱纱',*f.pt(u,h,v),parkLamp,'street',f.a,size)

def parkLattice():
    f=Front(0,0)
    for s in (-1,1):
        f.b('#613425',1.11*s,0,0,.116,2.47,.138)
        f.b('#673427',0,1.17*s,0,2.21,.127,.137)
    for j in range(-4,5):
        f.b('#83422e',j*.224,0,.016,.036,2.26,.065)
    for j in range(-3,4):
        f.b('#693628',0,j*.313,.027,2.13,.038,.066)
    for j in (-1,1):
        for k in (-1,1):
            f.tube('#daa85d',(j*.86,k*.09,.091),(j*.21,k*.96,.091),.032,n=4)

def parkMoon(f):
    # Radial reveals and a continuous lip give a real opening from either side.
    r=1.62;h=1.5;outer=1.88
    for i in range(40):
        a,b=tau*i/40,tau*(i+1)/40
        def xy(q,far=False):
            d=outer/max(abs(cos(q)),abs(sin(q))) if far else r
            return d*cos(q),h+d*sin(q)
        x,y=xy(a);u,v=xy(b);c,d=xy(a,True);g,k=xy(b,True)
        for s in (-1,1):
            t=s*.235
            f.f('#f6edda',[(x,y,t),(u,v,t),(g,k,t),(c,d,t)])
            f.tube('#656761',(x,y,s*.275),(u,v,s*.275),.105,n=6)
        f.f('#827f75',[(x,y,-.243),(x,y,.243),(u,v,.243),(u,v,-.243)])
        if abs(x)>1.31:f.block(x,0,.121,.592,3.33)
    for s in (-1,1):
        f.b('#ece5d6',s*4.28,1.62,0,4.8,3.5,.45)
        f.b('#646766',s*4.28,.25,0,4.8,.5,.56)
        f.block(s*4.28,0,4.79,.5,3.42)
        f.b('#c1b7a6',s*4.4,1.803,.239,2.03,1.644,.07)
        f.b('#464e48',s*4.4,1.803,.285,1.86,1.407,.042)
        for j in range(-3,4):
            f.b('#e0d2bd',s*4.4+j*.24,1.8,.321,.058,1.396,.059)
        for j in range(-2,3):f.b('#e0d2bd',s*4.4,1.8+j*.26,.314,1.87,.047,.05)
    f.b('#68675d',0,3.35,0,13.6,.178,.71)
    parkRoof(f,13.82,1.044,3.55,.475,.032,.37)
    f.b('#666761',0,3.216,.379,1.542,.441,.15)
    f.txt('桂 影',0,3.216,.467,1.085,.306,'#f3dfb2',script=True)

def parkBough(white=False):
    rng=random.Random(293 if white else 117)
    bark='#674737' if white else '#67533c'
    beam(bark,(0,0,0),(-.133,.934,.07),.159,.106,7)
    for i in range(7):
        a=tau*i/7;h=rng.uniform(1.91,3.408)
        p=(-.133,.92,.07);q=(.572*cos(a),h*.727,.545*sin(a))
        beam(bark,p,q,.088,.052,n=6)
        for k in (-1,1):
            b=a+k*.407;tip=(1.17*cos(b),h+.16*k,1.27*sin(b))
            beam(bark,q,tip,.053,.018,5)
            x,y,z=tip
            if not white:
                ball(rng.choice(['#486739','#6d863d','#4f7039']),x,y-.12,z,.82,.653,.791,1)
            for l in range(13):
                t=tau*l/13;d=rng.uniform(.41,.81)
                u=x+d*cos(t);v=z+d*sin(t);e=y+rng.uniform(-.425,.421)
                if white:
                    beam(bark,tip,(u,e,v),.019,.0065,4)
                    if l%3==0:ball('#9d7350',u-.04,e-.04,v,.091,.069,.092)
                else:e=y+.027+.413*sin(t*3)
                tone=rng.choice(['#fff6e9','#eddad1','#fffdf2']) if white else rng.choice(['#efad2a','#ffd167','#ec9132'])
                ball(tone,u,e,v,.143 if white else .081,.095 if white else .053,.145 if white else .082)
def parkPlant(x,z,white=False,scale=1):
    linkStreet('康健园 · 白梅' if white else '桂林公园 · 丹桂',x,0,z,lambda:parkBough(white),'flora',.517*x+.43*z,scale)
    hit(x,z,.278*scale,.268*scale,2.3*scale)

def parkLotus():
    r=random.Random(1927)
    for i in range(18):
        a=i*2.3999;d=sqrt(i)*.427;x=d*cos(a);z=d*sin(a)
        disc(r.choice(['#63873f','#819549','#527645']),x,.047+i*.002,z,.361,.308,9)
        if i%4==0:
            beam('#6d8e3d',(x,.069,z),(x,.304,z),.019,n=5)
            for k in range(7):
                b=k*tau/7
                beam('#ffe2da' if k%3 else '#ecaaac',(x,.234,z),(x+.139*cos(b),.342+.064*(k%2),z+.144*sin(b)),.067,.019,5)
            ball('#f4c56b',x,.342,z,.062,.041,.062)
def parkReeds():
    r=random.Random(211)
    for j in range(36):
        x=r.uniform(-.85,.85);z=r.uniform(-.23,.23);h=r.uniform(.36,1.086);u=x+r.uniform(-.179,.18)
        poly(r.choice(['#a9a560','#6a823d','#7d9042']),[(x-.034,.04,z),(x+.035,.04,z),(u,h,z+.143)])
        if not j%5:beam('#93582e',(u,h-.123,z+.143),(u,h+.112,z+.167),.03,.019,5)
def parkBed():
    r=random.Random(3221)
    for j in range(11):
        x=(j%4)*.41-.6;z=(j//4)*.327-.319;h=.327+r.random()*.223
        ball(r.choice(['#607b42','#496539','#7b914f']),x,.198,z,.433,h*.69,.372)
        for i in range(6):
            u=x+r.uniform(-.252,.252);v=z+r.uniform(-.28,.28)
            ball(r.choice(['#f3cc73','#efab52','#ffebcb','#f0a28a']),u,h+.038,v,.078,.073,.079)
def parkEdging(a,b,count,amount=1):
    for i in range(count):
        t=(i+.5)/count
        linkStreet('公园 · 迎春花境',a[0]+(b[0]-a[0])*t,.045,a[1]+(b[1]-a[1])*t,parkBed,'flora',atan2(a[1]-b[1],b[0]-a[0]),amount*(1+.088*sin(i*2.91)))
def parkPlacard(f,title,captionText):
    f.b('#344e45',0,1.24,0,2.317,.934,.159)
    for s in (-1,1):
        f.b('#605044',s*.937,.87,0,.142,1.728,.137)
        f.block(s*.937,0,.156,.155,1.72)
    f.b('#dabe83',0,1.705,0,2.474,.064,.223)
    f.txt(title,0,1.384,.1,1.926,.247,'#fff2cc')
    f.txt(captionText,0,1.006,.101,1.935,.147,'#c2d9bc')
def parkDeck(f,w,d,y=.212):
    data['decks'].append([f.x,f.z,w,d,y,f.a])
    f.b('#674431',0,y-.129,0,w,.241,d)
    n=int(d/.291)
    for i in range(n):
        f.b(['#ac7955','#aa7451','#ae7f59','#a57153'][i%4],0,y-.027,(i+.5)*d/n-d/2,w,.054,d/n-.012)
def parkPierRails(f,u,v,l,along=False):
    def coord(x,h):return (u,h,v+x) if along else (u+x,h,v)
    n=max(1,round(l/1.73))
    for j in range(n+1):
        x=l*(j/n-.5);a,y,b=coord(x,.62)
        f.b('#77442c',a,y,b,.143,1.19,.143);f.block(a,b,.173,.173,1.22)
        f.b('#d6c197',a,1.21,b,.193,.103,.193)
        if j<n:lineHit(*pos2(f,a,b),*pos2(f,*((a,b+l/n) if along else (a+l/n,b))),.087,1.19)
    for h in (.52,.797,1.102):f.tube('#774832',coord(-l/2,h),coord(l/2,h),.068 if h>1 else .029,n=6)
def parkScramble(key,x,z,w,d,h):
    """The three playable outcrops are additions for this walk, not surveyed facilities."""
    data['scrambles'].append(dict(id=key,x=x,z=z,w=w,d=d,h=h))
    group('攀岩 · '+key,parkZone,'main')
    r=random.Random(key);f=Front(x,z)
    f.b('#817b68',0,h*.481,0,w-.23,h*.957,d-.23)
    # Horizontal seams shift from stratum to stratum; keep the handhold plane flush.
    for side in range(4):
        q=Front(x,z,pi*side/2);width,depth=(d,w) if side%2 else (w,d)
        height=0;row=0
        while height<h-.3:
            step=min(r.uniform(.544,1.21),h-.29-height)
            x0=-width/2
            while x0<width/2-.001:
                reach=min(width/2-x0,r.uniform(1.011,2.662))
                if width/2-x0-reach<.741:reach=width/2-x0
                t0=depth/2-r.uniform(.014,.097);t1=depth/2+r.uniform(.011,.083)
                col=r.choice(['#726e62','#9b937c','#a29b87','#948975','#807e75'])
                p=(x0,height,t0);b=(x0+reach,height,t0);c=(x0+reach-.127,height+step,t1);e=(x0+.065,height+step,t1)
                q.f(col,[p,b,c,e]);q.f('#b5ab97',[e,c,(c[0],c[1],depth*.5-.16),(e[0],e[1],depth*.5-.16)])
                q.f('#696456',[p,e,(e[0],e[1],depth*.5-.16),(p[0],height,depth*.5-.16)])
                x0+=reach
            height+=step;row+=1
    for i in range(int(h/.4)-1):
        for j in range(-2,3):
            a=j*w*.184+sin(i*1.43+j)*.285
            f.e(('#e8a64a','#c57634','#d59541')[(i+j)%3],a,.401+i*.411,d*.5+.073,.177,.084,.124)
    f.b('#aea289',0,h-.17,0,w,.322,d)
    f.b('#84915e',0,h-.047,0,w-.31,.093,d-.31)
    for j in range(9):
        a=tau*j/9
        f.e('#d6c8a4',1.49*cos(a),h+.008,1.49*sin(a),.235,.052,.235)
    # Thin fan-shaped slabs merge the climbing face into a small rock garden.
    # Each shell stays behind the grab plane and outside the clear summit.
    for j in (-1,1):
        for i in range(5):
            u=j*(w/2+.24+r.uniform(0,.85));v=d*(.336-i*.168)
            rx=r.uniform(1.75,2.41);rz=d*.173
            high=h*([.49,.75,.94,.79,.61][i]+r.uniform(-.122,.06))
            if key=='松风台':high*=1.05 if j>0 else .72
            elif key=='临水台':high*=1 if j<0 else .73
            tiers=[]
            for level,rad in [(-.02,1.13),(.26,1),(.72,.763),(.938,.595),(1,.433)]:
                points=[]
                for k in range(8):
                    t=tau*(k+.062*sin(j*i+k))/8
                    scale=rad*r.uniform(.838,1.072)
                    offset=rx*(scale*cos(t)-level*.39)
                    points.append((u+j*offset,min(h-.17,high*(level+r.uniform(-.022,.028))),
                                   min(d/2-.039,v+rz*scale*sin(t))))
                if tiers:
                    prev=tiers[-1]
                    for k,b in enumerate(points):
                        c=r.choice(['#918675','#827c70','#706e62','#9c9581','#837863'] if level<.93 else ['#9a936f','#8f8a76','#a9a089'])
                        f.f(c,[prev[k-1],prev[k],b,points[k-1]])
                tiers.append(points)
            f.f('#768058',tiers[-1])
            f.block(u+j*.818,v,2.21,rz*1.8,high)
            for k in range(4):
                f.e(r.choice(['#617445','#365438','#486a44']),u+j*rx*.89,.64+.12*k,v+sin(k)*.651,.77,.61,.83)
            if i%2==0:
                for k in (0,1,2):
                    x0=u+j*(.27+k*.245)
                    f.e('#4d6733',x0,high*.966,v+.2*cos(k),.639,.226,.644)
        # Clumps of trailing foliage create a broken edge along either flank.
        for k in range(8):
            t=r.uniform(.15,.92)
            for a in range(r.randrange(2,8)):
                uu=j*(w/2-.115+.053*sin(a+5*k))
                f.e(['#4c703d','#598051','#71924b'][a%3],uu,h*t-.135*a,d*.5+.043,.142,.164,.093)
    # Overhanging stems are cosmetic; the top remains completely navigable.
    for j in (-1,1):
        for k in range(7):
            f.e('#526c41' if k%2 else '#829348',j*(w*.5+.16),h-.017,(-.4+.117*k)*d,.272,.294,.55)
    for k in range(4):
        f.b('#694532',-.6+.4*k,h+.007,-d/2+.563, .32,.026,.089)
    for j in (-1,1):
        f.tube('#faf1cf',(0,h+.035,-d/2+.21),(j*.381,h+.035,-d/2+.618),.052,n=6)
    parkPlacard(Front(x+w/2+1,z+d/2+1.93,-.33),'攀 岩 点','沿金色岩点攀爬')
    parkEdging((x-w*.5-1.43,z+d*.5+.9),(x-w*.5+1.13,z+d*.5+.9),2,.88)

def bankScrub():
    rng=random.Random(73)
    for j in range(15):
        x=rng.uniform(-1.987,1.83);z=rng.uniform(-.78,.78)
        y=.811-.138*abs(x)+rng.uniform(-.12,.21);r=rng.uniform(.38,.762)
        ball(rng.choice(['#435a39','#627a43','#466536','#6e8a4e','#395738']),x,y*.673,z,r*1.51,y,r,0)
        for i in range(6):
            t=tau*i/6
            ball(rng.choice(['#738f52','#647f43','#859c50']),x+.6*r*cos(t),1.45*y+.052*sin(t*4),z+.49*r*sin(t),.233,.16,.216)
    for s in (-1,1):
        ball('#837e68',s*1.471,.226,.834,.978,.464,.665,1)

def parkCopses(clearTrail,existing):
    """Tapered understory, paired trees and water's-edge groups."""
    r=random.Random(17404);points=[]
    group('双园 · 林下灌丛',parkZone,'flora')
    def forbidden(x,z,k):
        return (not within(x,z,data['precincts'][k]) or any(within(x,z,p) for p in data['ponds'])
                or (x<0 and x>-31.84 and -558<z<-421)
                or clearTrail(x,z) or abs(x-205)<7.04 and -325<z<-251
                or abs(x+111)<6.39 and -526<z<-469 or abs(x-359)<6.72 and -421<z<-381
                or any(abs(x-u)<w/2+1.84 and abs(z-v)<d/2+1.84 for u,v,w,d,n in data['buildings'] if v< -205)
                or any((x-s['x'])**2+(z-s['z'])**2<16 for s in data['pois'] if s.get('park')))
    def plant(x,z,k,kind=None,weight=1):
        if forbidden(x,z,k):return
        if any((x-u)**2+(z-v)**2<19.38 for u,v in existing):return
        existing.append((x,z))
        plant4(x,z,kind or r.choice(['常绿','香樟','常绿','梧桐','雪松','樱花' if not k else '垂柳']),weight*r.uniform(.657,1.164))
    for x,z,kind,size in [
        (-108,-522,'香樟',1.224),(-98,-540,'垂柳',1.24),(-106,-539,'常绿',1.207),
        (-101,-523,'常绿',1.163),(-114,-536,'香樟',1.074),(-97,-519,'香樟',1.14),
        (-71,-527,'常绿',1.27),(-61,-533,'垂柳',1.194),(-117,-563,'香樟',1.046),
        (-147,-575,'常绿',1.413),(-129,-562,'香樟',1.117),(-131,-551,'常绿',1.079),
        (-104,-605,'水杉',1.226),(-111,-590,'香樟',1.043),(-90,-610,'常绿',1.19),
        (-64,-581,'常绿',1.205),(-65,-588,'香樟',1.22),(-85,-610,'水杉',1.17),
        (211,-393,'垂柳',1.31),(226,-392,'香樟',1.147),(252,-389,'水杉',1.069),
        (241,-358,'垂柳',1.178),(247,-345,'垂柳',1.131),(235,-339,'香樟',1.21),
        (180,-377,'常绿',1.14),(197,-381,'常绿',1.12),(176,-344,'香樟',1.21),
        (201,-339,'垂柳',1.2),(208,-329,'垂柳',1.22),(258,-329,'常绿',1.134),
        (226,-279,'常绿',1.063),(254,-280,'垂柳',1.34),(452,-245,'垂柳',1.144),
        (446,-292,'常绿',1.173),(434,-214,'香樟',1.18),(473,-275,'垂柳',1.17),
        (94,-264,'常绿',1.2),(115,-249,'常绿',1.34),(153,-295,'常绿',1.224),
        (53,-268,'香樟',1.24),(58,-291,'雪松',1.12),(62,-288,'常绿',1.136)]:
        plant(x,z,int(x>0),kind,size)
    for x,z,w,d,n in [(-95,-531,31,27,76),(-87,-600,39,29,66),(-135,-565,25,27,29),
                      (-80,-448,48,38,45),(245,-367,49,46,102),(440,-260,91,62,103),
                      (103,-261,53,49,67),(124,-331,62,65,57),(334,-379,87,37,59)]:
        for i in range(n):
            a=round(x+r.uniform(-w,w),3);b=round(z+r.uniform(-d,d),3)
            if abs(a+80)<8 and b>-511 or abs(a-92)<7.6 and b>-243:continue
            plant(a,b,int(x>0))
    # Shrubs are deliberately short at a turn and below rails at bridge ends.
    def bush(x,z,a,size):
        if forbidden(x,z,int(x>0)) or any((x-u)**2+(z-v)**2<11.27 for u,v in points):return
        points.append((x,z))
        linkStreet('双园 · 水岸灌丛',x,0,z,bankScrub,'flora',a,size)
    for pond in data['ponds']:
        for j,(u,v) in enumerate(pond):
            a,b=pond[(j+1)%len(pond)];t=atan2(b-v,a-u)
            n=max(1,int(math.dist((u,v),(a,b))/6.173))
            for m in range(n):
                q=(m+.41)/n
                for s in (1,-1):
                    x=u+(a-u)*q+s*1.82*sin(t);z=v+(b-v)*q-s*1.82*cos(t)
                    if within(x,z,pond):continue
                    bush(x,z,-t,r.uniform(.66,1.06))
    for j,(x,z) in enumerate(existing):
        if j%3==1:bush(x+.12,z+.59,j*1.734,r.uniform(.812,1.25))
    # Plant both sides of the moon gate, the hall and the approaches.
    for x,z in [(-103.8,-530.65),(-80,-417),(-80,-505),(-89,-584),(92,-218.28),(47,-281),(185,-359.2)]:
        for i in range(12):
            a=i*tau/12
            bush(x+10.24*cos(a),z+9.25*sin(a),-a-pi/2,r.uniform(.691,1.04))
    group()

def parkPaving(routes):
    # Keep the pale edging out of junctions. Bridges have wooden or stone
    # surfaces of their own, with approaches extending slightly under them.
    pieces=[]
    for j,points in enumerate(routes):
        w=5.11 if not j else 3.56
        pave(points,w,'#c4b59c',.032,False)
        for a,b in zip(points,points[1:]):
            L=hypot(b[0]-a[0],b[1]-a[1])
            pieces.append((a,b,(b[0]-a[0])/L,(b[1]-a[1])/L,L,w*.5))
        for x,z in points[1:-1]:disc('#c4b59c',x,.031,z,w*.5,w*.5,18)
    for i,(a,b,dx,dz,L,r) in enumerate(pieces):
        ox,oz=a
        candidates=[q for j,q in enumerate(pieces) if j!=i and
                    min(q[0][0],q[1][0])<max(ox,b[0])+6 and max(q[0][0],q[1][0])>min(ox,b[0])-6 and
                    min(q[0][1],q[1][1])<max(oz,b[1])+6 and max(q[0][1],q[1][1])>min(oz,b[1])-6]
        def free(x,z):
            for (u,v),_,tx,tz,long,rad in candidates:
                t=max(0,min(long,(x-u)*tx+(z-v)*tz))
                if (x-u-t*tx)**2+(z-v-t*tz)**2<(rad+.027)**2:return False
            return True
        for s in (-1,1):
            x0=ox+s*dz*r;z0=oz-s*dx*r;begin=None;n=max(1,round(L/.21))
            for j in range(n+1):
                mid=L*(j+.5)/n
                if j<n and free(x0+dx*mid,z0+dz*mid):
                    if begin is None:begin=L*j/n
                elif begin is not None:
                    end=L*j/n
                    if end-begin>.4:strip('#ded4c0',(x0+dx*begin,z0+dz*begin),(x0+dx*end,z0+dz*end),.162,.037)
                    begin=None
