"""Additional west-campus routes, read against the supplied north-up map.
Photos, tiles and user names are deliberately not part of the playable assets.
"""
atlasZone='29 · 西操场东侧与学思湖新景'

def atlasView(key,title,position,focus,note,tags,fov):
    # Match the Blender camera's sensor to the browser's 16:9 frame.
    lens(key,title,position,focus,note,18*9/16/math.tan(math.radians(fov*.5)))
    data['pois'][-1].update(search=tags,wide=fov)

def lawnLamp(x,z,side=1):
    c='#475659'
    box('#817e71',x,.078,z,.318,.157,.345)
    box(c,x,1.874,z,.133,3.628,.151)
    beam(c,(x,3.662,z),(x+.967*side,4.35,z),.084,n=4)
    beam('#e7e0c8',(x+.13*side,3.687,z),(x+.912*side,4.264,z),.058,n=4)
    hit(x,z,.165,.182,4.21)
    data['lamps'].append([x+.59*side,z])

def pathBench(x,z,a):
    bench(x,z,a)
    hit(x,z,abs(cos(a))*2.08+abs(sin(a))*.717,abs(cos(a))*.717+abs(sin(a))*2.08,1.035)
    # A short strip of grey stone just below the legs.
    box('#a29f90',x,.019,z,2.617,.074,1.118,a)

def clippedShrub(x,z,s,k,formal=False):
    q=Front(x,z,k*.72)
    q.tube('#634837',(0,0,0),(.13*s,1.46*s,.04*s),.087*s,.051*s)
    for j,(u,v,y) in enumerate([(-.177,.2,.54),(.19,-.17,.987),(-.084,.095,1.423)]):
        if j<2:q.tube('#675244',(.033,.176*s,0),(u*s,y*s,v*s),.038*s,.013*s)
        r=(.88-j*.125)*s
        q.e(('#45613a','#587539','#597e43')[j],u*s,y*s,v*s,r,.299*s,r*.811,1)
        q.e(('#597842','#73954c','#80a15b')[j],u*s,(y+.133)*s,v*s,r*.89,.245*s,r*.711,0)
    if formal:
        upright('#98856f',x,.024,z,.836*s,.186,14)
        upright('#bdae8d',x,.20,z,.875*s,.075,14)
        upright('#61503a',x,.269,z,.768*s,.018,14)
    hit(x,z,s*.92,s*.985,s*1.764)

def westDiagonal():
    # The two main survey anchors are the east gate and the oval. The
    # paths use local offsets so the stadium and playable lanes stay aligned.
    reserve(-182,-38,-113,30)
    center=(-151.83,-22.77)
    walks=[
      [(-179.02,-39.29),(-171.44,-32.41),(-160.82,-24.98),center,(-141.71,-8.67),(-135.13,6.52),(-135.11,10.5),(-129.82,12.61),(-129.82,16.36)],
      [(-110,-39.98),(-131.05,-30.46),center,(-162.21,-9.15),(-167.54,7.31),(-167.16,24.61),(-166.59,31.71)],
      [(-181.97,-39.53),(-180.57,-10.08),(-180.03,9.18),(-166.17,8.25),(-145.86,7.61),(-135.13,6.52)],
      [(-129.82,12.61),(-118.4,12.45),(-109.13,14.975)],
      [(-184.39,19),(-167.31,19.04)]]
    group('西操场东侧 · 交叉园路与浅石压边',atlasZone,'paving')
    for i,points in enumerate(walks):
        w=[2.614,2.319,1.933,2.469,1.956][i]
        h=.031+i*.0046
        pave(points,w,'#bfb9a6' if i%2 else '#c7c0ad',h)
        for a,b in zip(points,points[1:]):
            n=max(1,round(math.dist(a,b)/2.8))
            for j in range(1,n):
                u=(j-.017)/n;v=(j+.017)/n
                pair=[(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])) for t in (u,v)]
                strip('#a19c8d',*pair,w-.31,h+.005)
        for x,z in points[1:-1]:disc('#c7beab',x,h+.011,z,w*.549,w*.549,14)
    for j,(r,c) in enumerate([(3.267,'#88877e'),(3.18,'#cbbeaa'),(2.386,'#a49c87'),(2.22,'#d4c8ae'),(.991,'#a6846a'),(.872,'#cdb695')]):
        disc(c,center[0],.055+.004*j,center[1],r,r,36)
    # Keep a clear central view of the four diverging arms.
    group('西操场东侧 · 青色指路牌与林下长凳',atlasZone,'main')
    f=Front(-155.292,-21.873,-2.144)
    f.b('#515d52',0,1.265,0,.087,2.52,.097)
    f.b('#b8b5a7',0,.085,0,.27,.17,.27)
    for j,(name,side) in enumerate([('西操场',1),('事务办公室',1),('学思西路',-1)]):
        y=2.326-j*.367
        f.round('#185453',.237*side,y,0,1.479,.305,.127,.034,3)
        f.txt(name,.098*side,y,.071,1.046 if j==1 else .667,.161,'#f3f1dc')
        f.b('#f0e9c8',.717*side,y,.072,.238,.03,.012)
        for k in [-1,1]:f.tube('#f1eeda',(.832*side,y,.081),(.754*side,y+.061*k,.081),.018,n=4)
    f.block(0,0,.226,.233,2.554)
    for x,z,a in [(-173.73,-30.74,1.728),(-167.24,-13.89,1.701),(-145.06,5.11,0),(-134.023,-21.899,-1.43),(-157.5,10.17,pi)]:
        pathBench(x,z,a)
    for x,z,s in [(-175.91,-33,1),(-154.61,-26.25,1),(-140.18,-9.66,-1),(-169.12,4.98,1),(-126.21,10.49,-1),(-125.63,-35.64,-1)]:
        lawnLamp(x,z,s)
    for i,(x,z,h) in enumerate([(-146.16,-21,.84),(-145.2,-22,.68),(-141.02,4.8,.98),(-148.21,4.79,.85),(-160.48,-27.6,1.1),(-173.8,5.83,.98),(-136.28,-22.1,1.11)]):
        clippedShrub(x,z,h,2*i)
    for x,z,tree,s in [(-177.33,-29.11,'香樟',.878),(-174.4,-8.11,'香樟',.983),(-173.3,1.1,'常绿',.97),
                       (-165.31,-32.56,'樱花',1.09),(-161.88,-18.69,'常绿',.932),(-142.29,-32.07,'水杉',1.117),
                       (-135.16,-23.78,'香樟',.96),(-118.74,-24.78,'香樟',1.02),(-121.41,-14.61,'常绿',1.25),
                       (-156.44,3.51,'香樟',.947),(-146.36,1.87,'樱花',1.211),(-143.66,15.27,'常绿',1.14),
                       (-174.8,14.28,'水杉',1.208),(-157.19,25.3,'香樟',.991),(-175.86,26.83,'常绿',1.07)]:
        plant4(x,z,tree,s)
    atlasView('westFork','西操场 · 林间岔路',(-161.286,1.68,-25.984),(-149.37,2.227,-21.91),
      '浅色小径在草地上交会。沿左边的小路回学思西路，往右通向事务办公室。','林中小径 交叉小路 草地 操场东侧 西部',59)

def offices():
    group('西部事务办公室 · 朝向草坪的入口',atlasZone,'wall')
    front=Front(-129.806,18.684,pi+.0251)
    entryGlazing(front,6.426,3.216,.181)
    front.b('#403b38',0,1.574,.117,7.46,3.256,.13)
    front.b('#a58368',0,3.42,1.507,9.54,.377,3.563)
    front.b('#dad3c0',0,3.619,1.526,9.689,.151,3.767)
    front.b('#254c49',0,3.258,3.316,6.929,.711,.126)
    front.txt('西部事务办公室',0,3.258,3.408,3.974,.381,'#f4e4b8',depth=.031)
    front.b('#b0a998',0,.024,1.793,10.052,.167,3.744)
    for i in (-1,1):
        front.b('#e1d0b5',i*3.871,1.639,2.743,.353,3.322,.38)
        front.b('#817366',i*3.871,.283,2.743,.507,.566,.586)
        front.block(i*3.871,2.743,.498,.582,3.38)
        for y in [2.496,2.592]:front.b('#cab285',i*3.871,y,2.743,.388,.037,.411)
        for j in range(3):front.b('#f9e5bf',i*(j+.5)*1.218,3.226,1.916,.196,.059,.196)
        clippedShrub(-129.806+i*5.651,16.268,1.073,2+i,True)
    # The high pavilion and its street-facing service wing get separate
    # entrance signs. Leave the upper canopy and the glass lift unobscured.
    f=Front(-51.483,49.36,pi-.054)
    q=frame(f,-1.37,8.499)
    entryGlazing(q,6.11,3.3,.368)
    q.b('#716356',0,3.531,1.738,10.521,.301,3.724)
    q.b('#cfbfa7',0,3.727,1.749,10.745,.157,3.925)
    q.txt('行 政 楼',0,3.526,3.674,2.49,.337,'#eed8a4',depth=.049)
    for i in (-1,1):
        q.b('#bb9c7c',4.497*i,1.682,2.864,.44,3.393,.53)
        q.block(4.497*i,2.864,.49,.604,3.42)
    q.b('#b9ada2',0,.031,2.385,10.782,.122,4.756)
    group('西部行政楼 · 入口引道与路缘',atlasZone,'paving')
    pave([(-52.04,34.7),(-52.73,26.49),(-59.42,17.714)],5.613,'#aba599',.043)
    for s in (-1,1):
        lawnLamp(-52.388+4.06*s,32.427,-s)
        plant4(-51.39+10.57*s,31.86,'香樟',.768)
    atlasView('westOffice','西部事务办公室',(-133.853,1.669,7.1),(-129.53,4.419,18.3),
      '沿着操场东侧的岔路走到草坪南边，抬头能看到入口雨棚。','事务办 事务中心 西部操场 草坪南',64)
    atlasView('adminTower','西部行政楼 · 屋顶方亭',(-54.06,1.681,11.28),(-51.58,18.704,40.9),
      '沿球类馆南侧的路望向靠桂林路的高楼，挑出的方亭在楼顶。','西部行政楼 综合办公楼 高层 校务',73)
    atlasView('streetBus','桂林路 · 候车亭',(12.59,1.679,-24.245),(9.657,1.84,-12.089),
      '在路缘内等一班公交。低地板公交会在站台开门，蓝白相间的校园大巴沿街驶过。','公交车 交通 43路 上海师大站 公共汽车 校园大巴',55)

westDiagonal()
offices()
