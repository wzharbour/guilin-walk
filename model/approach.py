"""桂林路 100 号至操场。使用本轮冬季街景的相对视线，地面坐标为近似米制。"""
walkZone='26 · 学政路口、时钟与校园服务'
def viewOnWalk(key,title,at,to,note,search=''):
    x,h,z=at
    u,y,v=to
    guide(key,title,x,z,u,v,round(atan2(y-h,hypot(x-u,z-v)),5),note,'街景')
    data['pois'][-1].update(search=search,walk=True)
    # Blender camera gates for a 36 mm wide sensor and the 16:9 game frame.
    angle={'gateBridge':37,'canal':53,'financeFront':49,'turnstile':49,'guilinStreet':51,'international':55,'whiteHouse':63,'lawnWalk':49,'redWalk':65,'fieldClock':37,'rostrum':57,'campusScreen':53,'postgate':57}.get(key,61)
    data['pois'][-1]['wide']=angle
    lensMarks.append((title,at,to,10.125/math.tan(math.radians(angle)/2)))

def winterLawn(f):
    # Flush along the paving, with only the southern and western edges planted.
    group('冬草坪 · 学思西路南侧',squareZone,'meadow')
    pts=[(-182.65,-65.1),(-149,-65.15),(-116.52,-70.56),(-115.18,-44.58),(-145.4,-43.61),(-182.65,-42.484)]
    data['greatLawn']=pts
    poly('#b8a06e',[(x,.055,z) for x,z in pts])
    group('冬草坪 · 断续霜草',squareZone,'ground')
    r=Random(1933)
    for j in range(4680):
        x=r.uniform(-181,-117);z=r.uniform(-65-max(0,(x+149)/6),-44.8)
        a=r.uniform(0,tau);l=r.uniform(.018,.055)
        poly(r.choice(['#998354','#a98c54','#d0b785','#b99b62','#cbac72']),
          [(x+.016*cos(a),.055,z+.016*sin(a)),(x-.016*cos(a),.055,z-.016*sin(a)),(x+.022*sin(a),.055+l,z-.022*cos(a))])
    group('草坪 · 水杉下的绿篱',squareZone,'scrub')
    border(-146.8,-44.29,31.3,1.24,.637,2026)
    border(-173.78,-42.956,17.96,1.22,.716,57)
    border(-181.54,-52.91,1.12,16.29,.825,120)
    for j in range(26):
        x=-161.73+j*1.77
        shrub(x,-45.36+r.uniform(-.26,.23),r.uniform(.71,1.48),j,.048,r.uniform(.841,1.203))
    for x,z,kind,s in [(-130.01,-45.59,'水杉',1.137),(-135.78,-44.58,'水杉',1.214),
        (-154.41,-44.64,'水杉',1.019),(-159.85,-44.72,'香樟',1.169),
        (-143.19,-46.162,'常绿',1.307),(-148.96,-44.996,'常绿',1.174),
        (-123.26,-45.508,'常绿',1.179),(-181.61,-54.56,'常绿',1.394),
        (-177.17,-44.07,'水杉',1.339),(-172.88,-44.011,'水杉',1.252),
        (-166.49,-44.127,'常绿',1.316),(-182.02,-47.181,'香樟',.936)]:
        plant4(x,z,kind,s)
    for j in range(7):shrub(-116.14,-46.51-j*3.297,.99,j,.053,.852)
    for k in range(3):shrub(-117.66,-61.68-k*3.89,.899,k,.051,.89)

def festivalPair(x,z,a=-pi/2):
    group('校道 · 折臂灯与双幅旗',walkZone,'metal')
    squareLamp(x,z,a,4.324)
    f=Front(x,z,a)
    for y in [1.982,4.001]:f.tube('#394342',(-1.012,y,0),(1.012,y,0),.026,n=6)
    for side in [-1,1]:
        u=.566*side;warm=side<0
        for j in range(9):
            # Recessed, lightly rippled fabric. Colour bands run across the hem.
            h=j*.224
            shade=(['#c9471c','#df5818','#e55d1f','#db4922','#d53b1f','#d53920','#c92922','#bb221b','#bc3c24'] if warm else
                   ['#96bf24','#9dbb35','#8cbb34','#73a52b','#6ea535','#67a32c','#53933e','#4d903d','#518e47'])[j]
            f.b(shade,u,2.104+h,.009*sin(2*j),.724,.226,.043)
        for y in (2.153,3.842):
            f.b('#e78f33' if warm else '#84c16f',u,y,0,.724,.034,.061)
        for face in [0,1]:
            g=frame(f,u,0,face*pi)
            g.disc('#f0e8ca',0,3.846,.042,.085,.008,16)
            g.disc('#d65632' if warm else '#719050',0,3.846,.049,.066,.01,16)
            g.txt('师',0,3.845,.059,.092,.096,'#fff6dd',script=True)
            if warm:
                texts=['上海师范大学','欢迎你'] if face==0 else ['知行合一','追求卓越']
            else:texts=['厚德博学','求是笃行'] if face==0 else ['自信自强','昂扬向上']
            for col,line in enumerate(texts):
                for j,txt in enumerate(line):
                    g.txt(txt,.118-col*.236,2.974+(len(line)/2-.5-j)*.211,.047,.172,.177,'#fff8d9',script=True,stretch=True)
            g.b('#f5d8ae' if warm else '#d0e3ac',0,2.29,.042,.392,.009,.012)
            g.txt('SHANGHAI   NORMAL   UNIVERSITY',0,2.24,.051,.598,.028,'#fff5ce',stretch=True)

def schoolClock(x,z):
    # Brown service cabinet, brushed steel shaft, square double-sided clock.
    group('西操场外 · 双面报时时钟',walkZone,'metal')
    f=Front(x,z,2.57)
    f.b('#a29a89',0,.062,0,1.85,.142,1.778)
    for h,w,d,c in [(1.013,1.407,1.219,'#574a41'),(1.049,1.283,1.278,'#66554a')]:
        f.b(c,0,.566,0,w,h,d)
    f.b('#847667',0,1.099,0,1.472,.078,1.327)
    for s in [-1,1]:
        for k in range(12):f.b('#564a3c',s*.704,.592,(k-5.5)*.097,.016,.863,.014)
        f.b('#332f2b',s*.594,.586,.643,.016,.891,.02)
    upright('#787670',x,.991,z,.107,2.617,16)
    for h,r in [(1.146,.212),(1.192,.148),(3.46,.151)]:upright('#b0ada6',x,h,z,r,.065,16)
    f.b('#706960',0,4.02,0,1.202,1.211,.294)
    f.b('#a39f8f',0,4.02,0,1.183,1.193,.315)
    data['yardClock']=[x,4.02,z,f.a]
    for s in (0,pi):
        g=frame(f,0,0,s)
        g.b('#524d45',0,4.02,.163,1.104,1.102,.023)
        g.b('#edeedf',0,4.02,.181,1.064,1.066,.023)
        for i in range(60):
            a=i*tau/60
            if i%5:
                g.tube('#494b48',(.489*sin(a),4.02+.489*cos(a),.198),(.477*sin(a),4.02+.477*cos(a),.198),.004,n=4)
            else:
                g.txt(('XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI')[i//5],.416*sin(a),4.02+.416*cos(a),.203,.112,.098,'#343739',stretch=True)
        g.txt('SHNU',0,4.226,.201,.144,.042,'#646961')
        g.disc('#52402d',0,4.02,.229,.034,.03,12)
    f.block(0,0,1.472,1.3,1.14)
    # The analogue hands are static in Blender; in the web game they follow local time.
    group('方钟 · 表针',walkZone,'clockHands')
    for s in (0,pi):
        g=frame(f,0,0,s)
        for a,r,d in [(-1.41,.287,.016),(.99,.417,.011)]:
            g.tube('#1f2828',(0,4.02,.213),(r*sin(a),4.02+r*cos(a),.213),d,.007,5)
    viewOnWalk('fieldClock','操场旁 · 草坪时钟',(-289.6,1.706,-71.85),(x,3.208,z),'沿一教走到西侧，左手边是方钟和草坪。指针跟随设备时间，树后是篮球场。','钟表 方钟 计时 学思西路')

def lightBoard(x,z):
    group('学政路口 · 宣传屏与拉撑',walkZone,'metal')
    f=Front(x,z,2.344)
    for s in [-1,1]:
        u=s*1.384
        f.b('#817867',u,.757,0,.388,1.513,.427)
        f.b('#ada58f',u,.121,0,.651,.16,.649)
        f.tube('#56534b',(s*2.123,3.24,-.17),(s*2.123,.042,-1.878),.045,n=8)
        f.block(u,0,.4,.44,1.6);f.block(2.123*s,-1.12,.147,1.618,2.624)
    f.b('#675f53',0,3.165,0,5.417,3.656,.264)
    f.b('#aba394',0,3.165,.132,5.407,3.669,.074)
    f.b('#151e23',0,3.165,.178,5.256,3.507,.047)
    for k in range(-5,6):f.b('#494740',k*.468,3.161,-.155,.056,3.306,.066)
    for j in range(12):f.b('#302f2b',0,1.831+j*.064,-.166,1.278,.037,.058)
    f.block(0,0,5.4,.34,4.98)
    group('校园讯息 · 静态屏芯',walkZone,'bulletinFace')
    f.b('#9b2731',0,3.165,.214,5.203,3.452,.018)
    # Small original design remains available in the standalone Blender file.
    f.b('#df903c',0,1.857,.231,5.2,.369,.017)
    f.b('#ffcf89',0,4.372,.23,3.936,.043,.02)
    f.txt('上海师范大学',0,3.643,.251,4.233,.571,'#fff0cc',script=True,stretch=True)
    f.txt('厚德博学　求是笃行',0,2.753,.254,3.686,.296,'#ffdda5',stretch=True)
    data['campusScreen']=[*f.pt(0,3.164,.293),f.a,5.207,3.461]
    viewOnWalk('campusScreen','学政路口 · 宣传屏',f.pt(1.96,1.648,7.497),f.pt(-.026,3,0),'双柱屏轮播校园风景和活动，过斑马线是教师塑像草坪。','大屏 LED 电子屏 显示屏 宣传栏')

def finishStand(f):
    # East bleachers parallel to the two straight lanes. No seating on the curve.
    group('东直道 · 主席台与两翼蓝色看台',west,'main')
    f.b('#e7d5b7',0,.789,-4.74,43.92,1.58,.71)
    f.b('#b66650',0,.274,.427,43.89,.233,.116)
    f.b('#ddd0b4',0,.515,.411,43.89,.28,.14)
    f.block(0,-2.15,43.93,5.22,2.781)
    f.block(0,-5.336,21.517,2.242,5.571)
    for s in (-1,1):
        for i in range(2):
            u=s*(11.951+7.99*i)
            for j in range(12):f.b('#d6ccac',u,.278+j*.205,-j*.411,.93,.221,.418)
            for d in (-.435,.435):
                f.tube('#b8c4bd',(u+d,1.178,.1),(u+d,3.425,-4.512),.043,n=6)
                for j in range(4):
                    f.tube('#96aaa4',(u+d,.246+j*.717,-1.46*j),(u+d,1.237+j*.717,-1.46*j),.033,n=5)
        for u in (9.4,21.58):
            f.b('#ded7bb',s*u,1.264,-4.36,.309,2.465,1.501)
    f.b('#e3d4b6',0,1.316,-1.982,10.67,2.63,4.236)
    f.b('#daceb4',0,2.653,-2.044,10.938,.173,4.436)
    f.b('#9f563f',0,1.758,.169,10.047,.921,.082)
    f.txt('上海师范大学',0,1.779,.233,6.532,.599,'#f6e9d2',script=True,depth=.018,stretch=True)
    for h in (2.98,3.237,3.553):f.tube('#a6b6b3',(-5.167,h,.168),(5.167,h,.168),.021,n=6)
    for j in range(9):
        f.b('#97a8a8',(j-4)*1.286,3.1,.162,.038,.926,.044)
    for lo,hi,y,v in [(-21.7,21.7,2.803,-4.887),(-21.7,-5.49,.615,.426),(5.49,21.7,.615,.426)]:
        for hh in [.257,.579,.912]:f.tube('#abb8b4',(lo,y+hh,v),(hi,y+hh,v),.026,n=5)
        for k in range(round((hi-lo)/1.1)+1):
            t=lo+(hi-lo)*k/round((hi-lo)/1.1)
            f.b('#969e99',t,y+.436,v,.041,.98,.057)
    f.b('#477680',0,8.83,2.865,22.13,.282,.14)
    for i in range(33):
        u=(i-16)*.654
        f.tube('#f9eed1',(u,8.245,2.418),(u+.326,8.824,2.688),.028,n=4)
        f.tube('#f9eed1',(u+.326,8.824,2.688),(u+.654,8.245,2.418),.028,n=4)
    data['grandstand']=[f.x,f.z,43.92,6.82,f.a]
    viewOnWalk('rostrum','西操场 · 主席台',(-211.61,1.68,1.7),(-194.71,3.913,13),'看台沿东侧直道排列，中央是带桁架顶棚的主席台。','球场 看台 司令台 跑道 运动场 体育场')


def walkCentre(x):
    if x<-149:return -73,0.
    if x<-107:return -73-(x+149)/6,1/6
    return -80-(x+107)*5/88,5/88

def lawnPath(f):
    group('学思西路 · 校门到操场',walkZone,'paving')
    def roadZ(x):return walkCentre(x)[0]
    pieces=[(-188,-149),(-149,-107),(-107,-33)]
    for a,b in pieces:
        p=(a,roadZ(a));q=(b,roadZ(b))
        strip('#484b50',p,q,7.537,.064,0,.125)
        strip('#c2bcb1',p,q,4.463,.141,-5.972,.166)
        strip('#bdb8ae',p,q,2.19,.138,4.854,.163)
        for j in range(a,b):
            x=j+.47;z=roadZ(x)
            if abs(x+109.74)<4.68 or abs(x+185.5)<3.18:continue
            g=Front(x,z,atan2(roadZ(a)-roadZ(b),b-a))
            for s in (1,-1):
                g.b('#c6c3b9',0,.088,3.772*s,.998,.164,.247)
            if j%4==1:g.b('#936752',0,.143,6.438,.193,.017,1.861)
    # The crossing at Xuezheng Road separates the lawn from the video board.
    group('学政路 · 斑马线与路缘',walkZone,'paving')
    flat('#44494e',-109.7,-61.592,8.26,44.682,.162)
    flat('#44494e',-109.7,-79.8,10.36,8.17,.166)
    for j in range(12):
        x=-113.67+j*.71
        strip('#eceadd',(x,-75.20),(x+.374,-71.845),.372,.175)
    for j in range(6):flat('#edc15f',-109.7,-67.277+4.699*j,.129,1.947,.173)
    for s in (-1,1):
        x=-109.7+s*5.197
        flat('#81aba2',x,-55.922,2.223,29.6,.167)
        for j in range(23):
            box('#cbc9bb',x-s*1.08,.144,-70.338+1.29*j,.216,.23,1.272)
    for i,z in enumerate([-65.943,-59.871,-53.921,-47.967]):
        car(-112.406,z,-1,[3,0,7,10][i],.175)
    roadPlate(-102.697,-68.596,'学政路','XUEZHENG  Rd.',pi/2)
    group('导视 · 深绿步行索引',walkZone,'metal')
    q=Front(-117.02,-69.971,pi/2)
    q.b('#224648',0,1.231,0,.974,2.403,.175)
    q.b('#186059',0,1.325,.105,.894,1.94,.068)
    q.b('#eee9db',0,2.424,.015,.956,.321,.213)
    q.disc('#175348',0,2.594,.014,.241,.218,20)
    q.disc('#ece7d9',0,2.594,.133,.202,.016,20)
    q.txt('师',0,2.594,.145,.294,.299,'#1f574b',script=True)
    for i,t in enumerate(['第一教学大楼','西操场','博文楼','香樟苑','徐汇图书馆','商学院']):
        q.txt(t,-.075,2.061-i*.238,.16,.607,.121,'#f5efda')
        q.txt('↑↑↑↑→↘'[i],.314,2.061-i*.238,.16,.117,.142,'#f6e6ac')
        q.b('#519385',0,1.933-i*.238,.145,.779,.012,.013)
    q.block(0,0,.977,.198,2.56)
    for x in [-144.87,-137.53,-130.642,-123.341,-100.028,-92.438,-84.996,-77.663,-69.528,-61.952,-54.614,-46.782,-39.72,-31.94]:
        for s in (-1,1):
            if s==-1 and x<-115:continue
            if s==1 and x>-41:continue
            plant4(x,roadZ(x)+s*4.594,'截干梧桐',.967+.072*sin(x))
    for x in [-157.02,-132.451,-102.965,-73.973,-49.606]:
        festivalPair(x,roadZ(x)+8.961,pi/2)
    squareLamp(-179.61,-63.50,pi/2,3.885)
    squareLamp(-170.571,-64.453,.157,3.635)
    schoolClock(-298.24,-56.8)
    group('学政路 · 屏幕前的霜草',walkZone,'meadow')
    poly('#b0a46f',[(x,.048,z) for x,z in [(-103.481,-71.947),(-82.496,-73.181),(-82.496,-45.961),(-103.481,-45.961)]])
    lightBoard(-93.542,-65.534)
    viewOnWalk('lawnWalk','学政路 · 草坪路口',(-93.33,1.762,-72.034),(-134.926,5.841,-60.234),'过斑马线，左手是草坪和群雕，右手是梧桐和红楼。','学政路 学思西路 雕塑 校训')
    viewOnWalk('redWalk','红楼与冬日草坪',(-119.319,1.771,-71.654),(-146,3.652,-63.025),'左侧是面向人行道的群雕与校训，右侧是梧桐和红砖楼。','遇见师大 学思西路 草坪 雕像 标语')
    viewOnWalk('whiteHouse','花坛边 · 白墙旧舍',(-32.708,1.718,18.539),(-35.137,5.489,7.085),'模纹花坛旁，棕榈掩映着深色木格门。抬头可以看到两端上翘的檐角。','门牌 老楼 旧舍 1号 旧房子')
    viewOnWalk('westCorner','一教 · 西阶梯教室',(-289.061,1.706,-74.214),(-294.832,3.94,-80.621),'从花径看红砖窗沿，往里走能看到老藤和西一、西二教室。','山墙 西一教室 梧桐')

def scrolledPorch(g,span=3.4):
    for s in (-1,1):
        g.tube('#554839',(s*1.28,2.081,.02),(s*1.28,3.177,1.136),.074,n=5)
        g.tube('#3e382f',(s*1.28,3.138,.02),(s*1.28,3.138,1.552),.088,n=5)
    for j in range(20):
        u=(j-9.5)*span/20
        g.tube('#574e43',(u,3.718,.013),(u,3.204,1.585),.115,.111,n=7)
    g.b('#514539',0,3.122,1.585,span+.172,.183,.135)

def iscHouse():
    reserve(-104.41,-81.632,-26.717,-21.29)
    group('国际学生中心 · 红砖楼',walkZone,'wall')
    a=Front(-67.463,-31.61,pi-.025)
    w,d,h=26.66,12.66,8.107
    regBox(a,w,d,'国际学生中心')
    solidWalls(a,w,d,h,'#994d3d')
    simpleRoof(a,w,d,h,1.277,'#454849',.612)
    for idx,(f,L) in enumerate(fourFronts(a,w,d)):
        f.b('#e6d7bd',0,h-.047,.133,L+.41,.19,.49)
        f.b('#9e5742',0,4.144,.076,L,.23,.157)
        count=6 if idx%2==0 else 3
        step=(L-.872)/count
        for i in range(count):
            u=(i-(count-1)*.5)*step
            for k in range(2):
                if idx==0 and k==0 and i==3:continue
                col=['#3a555d','#364f54','#648189','#3a5356','#708282','#425958'][(k*5+i*7+idx)%6]
                slimPane(f,u,2.432+k*3.826,2.625,1.976,9,.107,'#303835',col)
                f.b('#824d40',u,1.223+k*3.826,.188,2.773,.143,.407)
                for j in range(9):f.b('#5d4c44',u,.366+3.804*k+.089*j,.147,2.803,.053,.156)
            f.b('#b1654c',u+step*.5-.144,h*.473,.059,.303,h*.938,.178)
        for s in [-1,1]:
            u=s*(L*.5-.284)
            f.tube('#d6c4ad',(u,.131,.256),(u,h,.256),.056,n=7)
            for k in range(4):f.b('#d8cbb3',u,.794+1.891*k,.277,.167,.05,.147)
    f=frame(a,0,d/2)
    entryGlazing(frame(f,2.146,0),3.07,3.241)
    f.b('#503e34',1.315,4.249,.251,6.981,1.244,.277)
    f.b('#352f2c',1.315,4.249,.403,6.856,1.152,.066)
    f.txt('国 际 学 生 中 心',1.315,4.433,.478,5.812,.472,'#eee6d4',depth=.052,stretch=True)
    f.txt('International Student Center',1.315,4.025,.455,5.46,.208,'#c9c9b6',stretch=True)
    f.b('#473d34',2.142,3.46,.993,4.46,.174,2.029)
    f.b('#e3dbc8',2.142,3.381,.994,4.28,.082,1.923)
    group('国际学生中心 · 木展亭与香樟',walkZone,'metal')
    g=frame(f,-6.782,.927)
    g.b('#513f34',0,1.572,0,5.38,2.625,.197)
    for s in (-1,1):
        g.b('#503e31',s*2.565,1.61,0,.172,3.182,.171)
        g.f('#48382b',[(-2.913,2.94,s*.722),(2.913,2.94,s*.722),(2.913,3.422,0),(-2.913,3.422,0)])
    for i in range(3):
        u=(i-1)*1.592
        g.b('#e4ddc5',u,1.654,.124,1.31,1.885,.038)
        g.b(['#11605a','#426973','#9a5540'][i],u,2.322,.149,1.266,.413,.024)
        g.txt(['国际学生中心','校园地图','校园生活'][i],u,2.322,.169,1.096,.185,'#ffeecc')
        for j in range(7):g.b('#8e9587',u,1.931-.113*j,.151,1.006,.024,.007)
        g.b(['#246456','#588474','#aa7f65'][i],u,.927,.157,1.151,.275,.018)
    g.block(0,0,5.423,.262,3.47)
    group('国际学生中心 · 门前小径',walkZone,'path')
    flat('#504e4d',-69.68,-42.341,4.586,9.679,.071)
    flat('#4a4c4c',-67.433,-40.99,30.421,5.042,.067)
    strip('#595858',(-71.053,-69.443),(-69.663,-42.034),3.67,.082)
    for i in [-1,1]:strip('#c6bfae',(-71.053,-69.443),(-69.663,-42.034),.161,.105,1.879*i)
    group('国际学生中心 · 香樟树下的指路牌',walkZone,'scrub')
    for x,z,w,d in [(-79.53,-45.8,10.56,1.35),(-60.813,-45.8,10.58,1.29),(-54.418,-52.832,1.213,14.67),(-82.476,-56.832,1.215,17.892),(-75.81,-39.277,6.123,.95),(-54.614,-38.733,4.28,1.251)]:
        border(x,z,w,d,.858,round(-x*33))
    for i in range(8):shrub(-61.338+i*1.899,-39.11,.91,i,.065,1.273)
    palm(-64.906,-42.03,7.431,317)
    palm(-80.17,-39.918,6.626,318)
    # Low spreading fork framed in front of the red brick.
    for x,z,s in [(-77.619,-53.96,1.387),(-55.323,-56.253,1.106),(-91.597,-51.7,1.079),(-45.233,-62.426,1.176),(-87.863,-66.226,.981),(-61.247,-66.11,.84),(-49.512,-34.294,.717)]:
        plant4(x,z,'香樟',s)
    group('国际学生中心 · 冬日林下草地',walkZone,'meadow')
    poly('#b9ab77',[(x,.046,z)for x,z in [(-82.47,-65.836),(-72.79,-65.836),(-71.76,-45.41),(-82.47,-45.41)]])
    poly('#b9ab77',[(x,.046,z)for x,z in [(-69.115,-65.836),(-54.83,-65.836),(-54.83,-45.41),(-68.09,-45.41)]])
    # A lower spreading bough frames the student centre without crossing the door.
    group('国际学生中心 · 古樟横枝',walkZone,'botany')
    bough=[(-77.67,2.849,-53.91),(-77.28,3.662,-53.69),(-76.837,4.765,-53.24),
           (-75.656,5.263,-53.41),(-74.53,5.746,-53.13),(-73.941,5.783,-53.24),
           (-72.977,5.719,-53.51),(-71.777,6.377,-53.714),(-70.526,6.651,-53.51),(-69.327,7.492,-53.121)]
    supportTube(bough,[.32,.336,.268,.212,.189,.166,.121,.105,.078,.041],'#594734',11,True,None,.064,Random(715))
    r=Random(619)
    for k in range(4,10):
        x,y,z=bough[k];u=x+r.uniform(-1.1,1.2);v=z+r.uniform(-1.1,1.2);h=y+r.uniform(1.36,2.307)
        supportTube([(x,y,z),((u+x)/2,y+.764,(v+z)/2+.34),(u,h,v)],[.073,.049,.019],'#554437',6)
        for j in range(5):
            ball(r.choice(['#324928','#47632b','#32511f','#3d5c2c','#54732f']),u+.766*cos(j*2.4),h-.096*j,v+.71*sin(j*2.4),.991,.591,.92)
    for x,z,rise in [(-77.62,-53.96,.69),(-55.32,-56.253,.47)]:
        for j in range(8):
            a=j*tau/8
            supportTube([(x,.906*rise,z),(x+cos(a)*rise,.191,z+sin(a)*rise),(x+cos(a)*rise*1.88,-.036,z+sin(a)*rise*1.88)],[.207,.166,.029],'#524232',6)
    group('国际学生中心 · 绿白导向牌',walkZone,'metal')
    g=Front(-67.071,-54.706,pi+.325)
    g.b('#e4e8df',0,.479,0,1.515,.849,.167)
    g.b('#005456',.335,.481,.095,.846,.846,.066)
    g.b('#005054',-.418,.486,.131,.433,.054,.03)
    for d in [-1,1]:g.tube('#005054',(-.195,.486,.132),(-.351,.486+d*.137,.132),.031,n=5)
    g.txt('国际学生中心',.329,.503,.157,.736,.119,'#f8f4da',stretch=True)
    g.txt('International Student Center',.329,.384,.157,.758,.049,'#f8f4da',stretch=True)
    g.txt('上海师范大学',-.437,.158,.113,.523,.074,'#264c4b',script=True)
    g.block(0,0,1.528,.176,.95)
    viewOnWalk('international','国际学生中心',(-69.211,1.714,-63.12),(-73.856,5.16,-43.504),'顺着绿白指路牌走过老香樟，前面是两层红砖楼。','留学生中心 国际学生 ISC International Student Center')
