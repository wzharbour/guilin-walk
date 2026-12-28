"""一教西端的钟草坪、花坛、球场与档案馆后街。以校门往西走为观察方向。"""
def parkedWest(x,z,variant=0,a=0,y=.074):
    j=[14,5,8,13,3][variant%5]
    linkStreet('路边停车 · 轿车 '+str(j),x,y,z,lambda:car(0,0,1,j,0,False),'parked',a)
    Front(x,z,a).block(0,0,1.867,4.62,1.476)

def weirenBed():
    f=Front(-325.2,-83.45,.829)
    group('为人师表 · 斜花池与白石压边',westCourt,'stone')
    f.b('#b3aa8c',0,.215,.049,11.69,.423,2.798)
    f.b('#e1d7c3',0,.428,.048,11.893,.113,2.971)
    # A short row of boxes follows the rotation without blocking the corners.
    for k in range(-5,6):f.block(k*1.052,0,1.07,2.621,1.963)
    for s in [-1,1]:
        u=s*5.813
        f.tube('#e5dfc8',(u,.529,1.472),(u,1.921,-1.315),.139,n=4)
        f.f('#aea48e',[(u,.461,1.508),(u,1.94,-1.408),(u,.46,-1.408)])
    group('为人师表 · 黄杨字与花境',westCourt,'scrub')
    f.f('#b1ae54',[(-5.809,.51,1.384),(5.809,.51,1.384),(5.809,1.848,-1.389),(-5.809,1.848,-1.389)])
    f.b('#414c28',0,1.131,-1.393,11.63,1.417,.219)
    f.txt('为人师表',0,1.335,.237,10.998,1.464,'#244d26',stretch=True,depth=.486)
    f.b('#546734',0,.226,1.881,11.75,.351,.688)
    def annuals():
        r=Random(88)
        for j in range(32):
            u=r.uniform(-.41,.41);v=r.uniform(-.311,.311)
            h=r.uniform(-.076,.078)
            ball(r.choice(('#8f2343','#c9313e','#e44e59','#ff9278','#e9a1b6','#fdc68b')),u,h,v,.125,.108,.137)
    for i in range(15):
        linkStreet('花坛 · 春色',*f.pt((i-7)*.774,.398,1.84),annuals,'flora',f.a+(i%2)*pi)
    for i in range(17):
        x,z=pos2(f,(i-8)*.768,-2.089)
        shrub(x,z,.811,i,.097,1.481)
    for u in (-7.38,7.532):
        plant4(*pos2(f,u,-2.625),'水杉',1.047)
        for j in range(3):shrub(*pos2(f,u,-.811+j*.938),.926,j,.022)
    for x,z in [(-332.12,-94.4),(-317.8,-99.72),(-328.74,-102.78)]:plant4(x,z,'香樟',.916)
    westView('garden','为人师表 · 花雕',(-317.57,1.667,-72.261),(-325.2,1.81,-83.45),'从一教沿学思西路向西，阶梯教室尽头是斜坡花坛。转身便是方钟草坪。','为人师表 花坛 黄杨 一教西',42)

def hoopModel():
    q=Front(0,0)
    q.b('#154966',0,.142,-.239,1.203,.283,1.51)
    q.b('#30698c',0,1.104,0,.558,2.051,.514)
    q.b('#488eb5',0,1.104,.268,.471,1.938,.039)
    q.b('#246631',0,2.831,0,.315,1.523,.315)
    for s in (-1,1):
        q.tube('#379354',(s*.13,2.064,.081),(s*.107,3.311,2.002),.102,n=4)
        q.tube('#3f884c',(s*.118,3.497,0),(s*.642,3.539,2.171),.059,n=4)
        q.b('#297348',s*.902,3.478,2.21,.059,1.098,.086)
    q.b('#3c8848',0,3.392,1.11,.311,.198,2.17)
    facing(q,0,3.479,2.221,1.801,1.049,'#a0beb4')
    facing(q,0,3.479,2.214,1.799,1.049,'#7a9e89')
    for s in (-1,1):
        for w,h,y in [(1.775,1.039,3.476),(.599,.45,3.308)]:
            q.b('#faf5dc',s*(w-.035)/2,y,2.242,.045,h,.034)
            q.b('#faf5dc',0,y+s*(h-.035)/2,2.242,w,.045,.034)
    q.b('#a54727',0,3.05,2.367,.199,.079,.257)
    def rim(t,r=.23,y=3.05):return (cos(t)*r,y,2.647+sin(t)*r)
    for i in range(16):
        t=i*pi/8
        q.tube('#ca512a',rim(t),rim(t+pi/8),.022,n=5)
        if i%2:continue
        for s in (-1,1):q.tube('#f2edde',rim(t),rim(t+s*pi*.25,.132,2.658),.008,n=3)

def courtPaint(cx,cz):
    group('篮球场 · 面层与标线',westCourt,'paving')
    whiteLine='#eeeadb'
    flat('#578d7f',cx,cz,15,28,.066)
    def arc(rad,ox,oz,start,end,y=.083):
        n=round(10*(end-start))
        for i in range(n):
            p,q=[(ox+rad*cos(t),oz+rad*sin(t)) for t in (start+(end-start)*i/n,start+(end-start)*(i+1)/n)]
            strip(whiteLine,p,q,.067,y,0,.006)
    arc(1.805,cx,cz,0,tau)
    flat(whiteLine,cx,cz,15,.078,.084)
    for s in (-1,1):
        flat('#b96e57',cx,cz+s*11.095,4.907,5.81,.074)
        flat(whiteLine,cx,cz+14*s,15.073,.083,.082)
        flat(whiteLine,cx+7.5*s,cz,.082,28.081,.082)
        flat(whiteLine,cx,cz+s*8.19,4.965,.071,.083)
        arc(1.8,cx,cz+s*8.19,0,tau)
        # FIBA arc joins the two corner segments tangentially.
        b=math.acos(6.6/6.75)
        theta=pi if s==1 else 0
        arc(6.75,cx,cz+s*12.425,theta+b,theta+pi-b)
        arc(1.262,cx,cz+s*12.425,theta,theta+pi)
        for sign in (-1,1):
            flat(whiteLine,cx+sign*2.456,cz+s*11.085,.071,5.852,.083)
            flat(whiteLine,cx+sign*6.602,cz+s*12.5,.07,3.01,.083)
            for j in range(4):flat(whiteLine,cx+sign*2.548,cz+s*(9.308+j*.852),.203,.064,.083)
        z=cz+s*15.069
        linkStreet('篮球场 · 篮架',cx,.059,z,hoopModel,'street',pi if s==1 else 0)
        hit(cx,z,1.093,1.406,3.67)

def courtFence():
    # A single repeated panel, with shallow planar wire instead of thousands
    # of individual tubes. The gate opening is left out of the collider too.
    g='#2f6c66'
    box(g,-1.487,1.703,0,.062,3.406,.069)
    box('#1f5b56',0,3.341,0,3,.072,.064)
    box('#215c54',0,.137,0,3,.063,.056)
    f=Front(0,0)
    for i in range(15):facing(f,-1.4+i*.2,1.72,0,.012,3.178,g)
    for i in range(17):facing(f,0,.217+i*.191,.001,3,.014,g)

def basketballPark():
    reserve(-335,-70,-286,29)
    group('一教对面 · 草坪',westCourt,'grass')
    flat('#a99d62',-311,-56.6,45.315,23.866,.025)
    flat('#869752',-312.524,-11.523,45.05,67.125,.018)
    group('篮球场 · 砖红色缓冲带',westCourt,'paving')
    flat('#b36c5e',-311.5,-11,39.021,66.012,.058)
    for x in (-321,-302):
        for z in (-27.5,5.5):courtPaint(x,z)
    for x,z,a,n,gates in [(-331,-44,0,13,(7,)),(-331,22,0,13,(6,)),(-331,-44,-pi/2,22,(3,10,16)),(-292,-44,-pi/2,22,(4,11,17))]:
        f=Front(x,z,a)
        for j in range(n):
            if j in gates:continue
            linkStreet('篮球场 · 深绿网片',*f.pt(j*3+1.5,.058,0),courtFence,'street',a)
            f.block(j*3+1.5,0,3,.081,3.497)
    group('时钟草坪 · 篱下小径',westCourt,'path')
    flat('#444a4c',-308.5,-55.3,2.256,21.79,.056)
    flat('#494b4a',-318.99,-46.51,24.33,2.214,.055)
    flat('#c9c4ae',-309.67,-55.57,.11,20.421,.062)
    flat('#c9c4ae',-307.32,-55.57,.11,20.421,.062)
    flat('#888a7c',-308.5,-44.88,3.935,2.511,.057)
    for u,v in [(-320.35,19.243),(-299.77,14.019)]:
        border(u,-48.762,v,.638,.611,24)
    for j,(x,z,h) in enumerate([(-291.698,-51.573,1.003),(-304.481,-49.807,.964),(-313.555,-50.823,1.136),(-327.157,-51.85,1.017),(-315.261,-62.59,.914),(-327.61,-63.432,1.184),(-290,-30.4,.933),(-290,8.68,.907)]):
        plant4(x,z,'香樟',h)
    for x,z in [(-311.96,-48.111),(-317.1,-56.44),(-320.81,-50.645),(-290.074,-41.131)]:plant4(x,z,'水杉',.913)
    for x,z in [(-298.958,-61.526),(-322.3,-50.349),(-313.51,-54.23)]:
        squareLamp(x,z,.404,3.984)
    for j in range(20):
        if j not in (3,9,10,15):shrub(-332.11, -42.564+3.211*j,.889,5+j,.032,.672)
    group()

# Join the two verges with continuous offset sections. Smooth corners also
# keep the inset kerb and the yellow road paint parallel through the bend.
def westCurve(points,n=2):
    p=points
    for _ in range(n):
        p=[p[0]]+[(x+(u-x)*t,z+(v-z)*t) for (x,z),(u,v) in zip(p,p[1:]) for t in (.25,.75)]+[p[-1]]
    return p
def westRibbon(pts,w,c,y,offset=0):
    last=None
    for j,(x,z) in enumerate(pts):
        ax,az=pts[max(0,j-1)]
        bx,bz=pts[min(len(pts)-1,j+1)]
        length=hypot(bx-ax,bz-az)
        row=[(x+(bz-az)*q/length,y,z-(bx-ax)*q/length) for q in [offset-w/2,offset+w/2]]
        if last:poly(c,[last[0],row[0],row[1],last[1]])
        last=row
def westTrail(p,w=1.855,y=.058,c='#505151',junctions=()):
    p=westCurve(p)
    data['ways'].append([w,p])
    westRibbon(p,w,c,y)
    for s in [-1,1]:
        for (x,z),(u,v) in zip(p,p[1:]):
            if any(hypot(a-(x+u)/2,b-(z+v)/2)<r for a,b,r in junctions):continue
            a=atan2(z-v,u-x)
            g=Front((x+u)/2,(z+v)/2,a)
            g.b('#c2c1ac',0,y-.025,-s*w/2,hypot(u-x,v-z)+.057,.153,.141)

def westArrow(x,z,a,y=.083):
    f=Front(x,z,a)
    f.f('#eee9d7',[(-.159,y,-1.626),(.159,y,-1.626),(.159,y,.513),(-.159,y,.513)])
    f.f('#eee9d7',[(-.551,y,.506),(.551,y,.506),(0,y,1.788)])
def whiteDiamond(x,z):
    p=[(x-.535,z),(x,z-1.568),(x+.535,z),(x,z+1.568),(x-.535,z)]
    for a,b in zip(p,p[1:]):strip('#ebe8db',a,b,.139,.089,0,.061)
def circularCedar(x,z):
    f=Front(x,z)
    group('雪松环岛 · 瓷砖矮池',westLane,'path')
    disc('#454849',x,.073,z,9.028,9.028,80)
    upright('#aaa998',x,.015,z,4.289,.369,72)
    upright('#e7debf',x,.349,z,4.39,.087,72)
    upright('#777b61',x,.066,z,4.309,.064,72)
    for i in range(72):
        a=tau*i/72
        f.b('#dcd1b7',sin(a)*4.288,.239,cos(a)*4.288,.355,.23,.031,a)
    group('雪松环岛 · 老树与支撑',westLane,'grass')
    disc('#a39f65',x,.45,z,4.213,4.213,72)
    hit(x,z,.98,1.14,16)
    group('雪松环岛 · 枝干',westLane,'botany')
    r=Random(1972)
    def trunk(h):return f.pt(sin(h*.73)*.166,h,sin(h*.86)*.088)
    supportTube([trunk(h) for h in (.44,.69,2.193,4.454,7.4,10.836,13.31,16.775)],[.824,.63,.482,.403,.34,.244,.173,.028],'#604736',10)
    for j in range(4):
        t=.733+pi*j/2
        a=sin(t)*3.22;b=cos(t)*3.22
        f.tube('#406353',(a,.41,b),(a*.914,5.062,b*.914),.126,.103,8)
        f.tube('#494842',(a*.914,4.924,b*.914),(.054,6.815,.016),.033,n=5)
        f.tube('#5b5145',(a*.914,4.533,b*.914),(a*1.22,.414,b*1.22),.018,n=4)
        f.block(a,b,.213,.218,5.034)
    for j in range(41):
        h=3.452+j*.302+r.uniform(-.132,.236)
        a=2.39996*j+r.uniform(-.157,.186)
        d=min(8.138,1.535+(16.22-h)*1.194)*r.uniform(.648,1.001)
        def branch(t,k=0,h1=0):return f.pt(d*(t*cos(a)-k*sin(a)),h+.805*sin(t*2.236)+h1,d*(t*sin(a)+k*cos(a)))
        supportTube([trunk(h),branch(.277,.032),branch(.637,-.028,-.106),branch(.851,.021),branch(1,0,.205)],[.162,.121,.08,.047,.012],'#46392d',5)
        for k in range(5):
            q=.368+k*.145;side=(-1)**k
            pt=branch(q+.033,side*r.uniform(.075,.202),r.uniform(-.18,.286))
            beam('#483e33',branch(q-.125),pt,.034,.01,4)
            linkStreet('雪松 · 层枝 '+str((k+j)%3),*pt,lambda v=(k+j)%3:cedarFrond(v),'flora',-a+side*.519,(max(.526,d*.192),1,max(.456,d*.177)))
def cedarFrond(i):
    r=Random(561+i)
    for j in range(9):
        c=r.choice(['#31482f','#354a39','#536139','#485e3a','#455c45','#304938'])
        x=r.uniform(-.38,.42);z=r.uniform(-.45,.45);h=r.uniform(-.08,.18)
        ball(c,x,h,z,.723,.218,.397)
        for k in range(6):
            t=k*1.0472
            poly(c,[(x-.127,h+.117,z-.167),(x+.486,h+.045,z+.062),(x+cos(t)*.897,h-r.uniform(.137,.448),z+sin(t)*.571)])
    # This mesh is instanced in the editor and in the browser.
def acGrill():
    f=Front(0,0)
    f.b('#c5c3b8',0,0,0,.882,.603,.31)
    f.disc('#505755',-.093,0,.158,.229,.035,14)
    f.disc('#a7a89d',-.093,0,.19,.064,.021,10)
    for a in range(6):
        p=.205*cos(a*pi/6);q=.205*sin(a*pi/6)
        f.tube('#9d9e93',(-.093+p,q,.191),(-.093-p,-q,.191),.009,n=3)
    f.b('#8e5444',.284,.139,.162,.179,.046,.033)
    for j in [-1,1]:f.b('#8b877d',j*.328,-.337,0,.041,.054,.387)
def rearStreet():
    reserve(-344,-147,-280,-70)
    reserve(-282,-139,-209,-107)
    group('档案馆前 · 弯道',westLane,'path')
    s=westCurve([(-339,-116),(-315,-116),(-306,-116),(-299,-115.923),(-292,-114.89),(-284,-114.222),(-280,-119.73),(-279,-126),(-272,-131.8),(-259,-131.8)])
    data['ways'].append([6.952,s])
    westRibbon(s,7.113,'#484b4e',.064)
    westRibbon(s,2.17,'#88b2a4',.103,-4.607)
    for sign in [-1,1]:
        if sign>0:
            edge=westCurve([(-331,-116),(-320,-116),(-313,-116),(-309,-116)])
            tail=westCurve([(-299,-115.89),(-292,-114.483),(-284,-114.222),(-280,-119.73),(-279,-126),(-272,-131.8),(-259,-131.8)])
            paths=[edge,tail]
        else:paths=[s[3:]]
        for p in paths:
            westRibbon(p,.107,'#f2c45d',.081,3.29*sign)
            westRibbon(p,.211,'#d5d2c4',.137,3.541*sign)
    for x,z,a in [(-329,-116,0),(-323,-116,0),(-317,-116,0),(-311,-116,0),(-305,-116,0),(-299,-115.613,-.104),(-293,-114.946,-.124),(-287,-114.771,.136),(-282,-117.596,.985),(-279.88,-122.434,1.293),(-277.68,-127.389,.755),(-273.411,-130.415,.377),(-267.79,-131.64,0)]:
        box('#ddb85b',x,.08,z,2.771,.006,.132,a)
    westArrow(-313.94,-114.353,pi/2)
    westArrow(-293.221,-116.577,-pi/2-.098)
    manhole(-317.61,-116.5,.087)
    for i,(x,z) in enumerate([(-326,-120.155),(-321.673,-111.406),(-316.023,-120.352),(-312.02,-110.99),(-308.149,-110.935),(-298.751,-110.086),(-292.41,-109.992),(-287.081,-119.876),(-274.114,-125.395)]):
        plant4(x,z,'截干梧桐',1.025+(i%3)*.064)
        flat('#665e45',x,z,1.124,1.233,.115)
        if i in (0,2,6,8):squareLamp(x+2.164,z+.31,-pi/2,3.927)
    group('一教背后 · 低灯与弯曲小路',westLane,'path')
    westTrail([(-318.676,-112.402),(-318.15,-107.063),(-316.272,-102.41),(-306.12,-100.983),(-298.259,-109.357),(-283.18,-108.819),(-281,-112.58)],1.887,.089)
    westTrail([(-264.815,-131.18),(-257.533,-129.573),(-254.32,-123.227),(-255.34,-115.829),(-251.78,-111.61),(-242.58,-112.181),(-235.41,-115.931),(-225.124,-111.85),(-215.43,-114.75),(-200.19,-111.469),(-195.536,-112.76),(-195.428,-126.29),(-190.45,-130.13)],1.859,.064,junctions=[(-240,-113.45,1.68)])
    westTrail([(-239.935,-114.694),(-240.143,-118.602),(-236.418,-126.761),(-232.55,-130.34)],1.69,.067)
    for j,(x,z) in enumerate([(-313,-104.94),(-300.59,-103.923),(-261.51,-125.872),(-259.316,-116.639),(-252.23,-120.307),(-245.19,-120.58),(-236.039,-122.154),(-228.19,-118.172),(-215.983,-121.298),(-204.48,-118.899),(-218.883,-135.712)]):
        plant4(x,z,'香樟' if j%4!=1 else '常绿',.898+j%4*.072)
    for x,z in [(-315,-106.38),(-307.4,-99.11),(-281.88,-107.721),(-257.17,-118.923),(-250.115,-110.338),(-245.055,-113.911),(-238.328,-119.267),(-232.148,-113.663),(-222.459,-113.963),(-215.59,-116.074)]:
        squareLamp(x,z,-1.459,3.622)
    for j in range(21):
        x=-257.811+j*2.65
        shrub(x,-108.17-.41*(j%3),.537+(j%4)*.199,j,.038,.939)
        if j%3!=2:shrub(x-.188,-117.18-1.237*(j%3),.911,j+2,.018,1.273)
    for j in range(9):
        linkStreet('墙外 · 空调机组',-256.971+1.168*j,.875,-106.792,acGrill,'parked',pi)
    for j in range(7):linkStreet('墙外 · 空调机组',-291.727+1.164*j,.851,-105.396,acGrill,'parked',pi)
    for j,(x,z) in enumerate([(-244.11,-117.9),(-250.38,-115.45),(-233.11,-122.84),(-230.32,-118.74),(-229.18,-125.213),(-249.28,-124.99),(-219.2,-118.6),(-257.28,-112.2)]):
        plant4(x,z,'常绿' if j%2==0 else '香樟',.84+.082*(j%5))
    circularCedar(-339,-116)
    westView('archiveBend','一教后街 · 档案馆弯道',(-325.699,1.686,-115.544),(-296.6,3.885,-116.263),'向东看，左手是档案馆。黄线沿着树池转弯，右边的小径通往一教后墙。','学勤路 黄线 绿砖 档案馆',55)
    westView('firstPath','一教后街 · 林间小径',(-237.94,1.644,-113.903),(-253.863,2.855,-111.139),'沿白石路缘穿过树下的岔道，红砖外墙下有一排空调外机。','一教后面 绿化 路灯',61)
    westView('cedarIsland','环岛 · 老雪松',(-338.81,1.653,-92.751),(-339,7.216,-116),'看四根支柱托起的老雪松，沿环岛东侧可去档案馆。','环岛 松树 花池',55)

def mintKerb(x,z,w,d,axis=0,y=.139):
    box('#8eb5a9',x,y-.092,z,w,.184,d)
    n=max(1,round(max(w,d)/1.643))
    for k in range(n):
        if axis:
            box('#ddd8c6',x-w/2+w*(k+.5)/n,y-.037,z+axis*(d*.5-.052),w/n-.012,.142,.164)
        else:box('#ddd8c6',x+w*.5-.052,y-.037,z-d/2+d*(k+.5)/n,.164,.142,d/n-.012)
def camphorRoad():
    reserve(-345,-69,-330,36)
    group('篮球场外 · 林荫道',westCourt,'path')
    flat('#45484b',-339,-59.411,7.358,181.59,.061)
    flat('#45494e',-330.62,-73.35,16.947,7.541,.063)
    flat('#4c5052',-334.11,-12.443,2.603,78.145,.063)
    flat('#8db5a8',-332.05,-9.946,1.721,77.284,.119)
    for a,b in [(-104.76,-101.1),(-94.4,-77.468),(-69.92,-46.42),(-39.46,7.63),(16.166,29.23)]:
        mintKerb(-343.774,(a+b)/2,2.243,b-a)
        flat('#deb85a',-342.448,(a+b)/2,.103,b-a,.082)
    mintKerb(-311.408,-68.211,46.184,2.006,-1,.125)
    for s in [-1,1]:
        z=-66.435
        x=-335.408
        p=[(x+cos(pi+i*pi/24)*3.39,z+sin(pi+i*pi/24)*3.39) for i in range(13)]
        if s==1:
            westRibbon(p,.15,'#e7dcc7',.154,-.12)
            westRibbon(p,.124,'#f1c55b',.084,-.45)
        else:westRibbon(p,1.699,'#8eb3a8',.124,.788)
    for z in range(-145,31,7):
        if min(abs(z-k) for k in (-116,-98,-74,-43,-32,12))>4.18:
            flat('#dfbb62',-339,z,.134,3.086,.08)
    for z in (-32.9,-65.387,7.86):
        for k in range(10):flat('#ebe9db',-342.237+k*.734,z,.426,3.525,.085)
        for k in [-1,1]:
            flat('#dddcc8',-339-k*1.836,z+k*2.54,3.531,.193,.088)
    whiteDiamond(-340.86,-27.222)
    whiteDiamond(-337.13,-39.032)
    westArrow(-337.244,-54.215,0,.091)
    westArrow(-340.717,-19.433,pi,.091)
    for j,z in enumerate([-46.921,-41.02,-26.88,-21.32,-15.91,-10.19,-4.8,.835,13.29,18.79,24.33]):
        parkedWest(-334.157,z,j+1,0 if j%4 else pi)
        flat('#e1e2d8',-334.119,z-2.621,2.159,.077,.076)
    for j,z in enumerate([-63,-55.687,-43.56,-35.23,-27.8,-19.44,-11.68,-3.66,5.86,14.61,23.64,31.22]):
        plant4(-332.351,z,'香樟',1.104-(j%4)*.057)
        flat('#685640',-332.351,z,1.291,1.267,.133)
        if j%2==0:squareLamp(-332.351,z+1.725,pi,4.264)
    for j,z in enumerate([-88.05,-80.32,-65.81,-57.64,-49.6,-36.914,-27.737,-19.751,-11.521,-3.571,4.687,18.015,27.234]):
        plant4(-344.046,z,'截干梧桐' if z< -47 else '香樟',1.169-.063*(j%4))
        flat('#665645',-344.046,z,1.199,1.247,.15)
    for z in [-26.116,-8.253,16.184]:manhole(-340.52,z,.079)
    # A low white safety rail leaves the crossing open all the way to the courts.
    for z in (-35.955,-30.21):
        for k in [-1,1]:
            upright('#f6f0e3',-332.887,.124,z+k*.816,.061,.686)
            box('#deddd4',-332.887,.132,z+k*.816,.387,.122,.218)
        for k in range(-4,5):upright('#eee8dc',-332.887,.261,z+k*.169,.019,.453,5)
        for y in [.257,.719]:box('#f2eedb',-332.887,y,z,.062,.049,1.628)
    westView('basketWalk','篮球场 · 香樟树下',(-342.863,1.72,-38.853),(-328.243,3.353,-25.515),'学思西路转向球场，靠绿色地砖走。斑马线对面留有球场入口。','篮球架 护网 香樟树 林荫道',59)
    group()
def westLandscape():
    weirenBed()
    basketballPark()
    rearStreet()
    camphorRoad()
    westCampusLife()
    group()
