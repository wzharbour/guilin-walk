"""徐汇 · 学思西路、单车、灯杆与运动场。可复用的室外构件由 Blender 共享网格。"""
def roadPlate(x,z,txt='学思西路',roman='XUESIXI  Rd.',angle=pi,includeOpposite=True):
    # Scale from the 70 mm galvanized post. The reverse face swaps compass
    # labels. Green/cream enamel, rolled rim, red arrowheads and fluted cap.
    group(txt+' · 搪瓷路牌',curbZone,'metal')
    f=Front(x,z,angle)
    upright('#8c918d',x,.034,z,.045,2.059,12)
    for y,r,h,c in [(.057,.098,.113,'#737d7d'),(.17,.068,.468,'#858884'),(1.818,.079,.143,'#c0bcb0'),(1.961,.086,.028,'#858883'),(1.992,.09,.017,'#b5aea0')]:
        upright(c,x,y,z,r,h,14)
    for i in range(14):
        t=i*pi/7
        upright('#8a887f',x+.079*cos(t),1.836,z+.079*sin(t),.006,.109,4)
    for s in (-1,1):
        f.tube('#9b9a8e',(0,2.004,0),(s*.47,2.189,0),.035,n=6)
        f.b('#9e9d91',s*.474,2.187,0,.191,.053,.073)
    f.round('#777c73',0,2.557,0,2.244,.791,.11,.091)
    f.round('#b0ae9e',0,2.564,0,2.201,.751,.127,.072)
    for flag in ([0,1] if includeOpposite else [0]):
        g=Front(x,z,angle+pi*flag)
        g.round('#e0ddcd',0,2.565,.069,2.129,.681,.017,.053)
        g.round('#194e46',0,2.662,.083,2.127,.481,.015,.047)
        g.b('#184f47',0,2.474,.091,2.127,.121,.011)
        step=1.78/len(txt)
        for i,ch in enumerate(txt):
            g.txt(ch,(i-(len(txt)-1)*.5)*step,2.668,.104,.284,.296,'#f5f0df',stretch=True,depth=.006)
        g.txt(roman,.012,2.324,.093,1.043,.124,'#2a302f',stretch=True)
        for s in (-1,1):
            name,abbrev=(('北','N.') if sin(g.a)*s>0 else ('南','S.')) if abs(sin(g.a))>.7 else (('西','W.') if cos(g.a)*s<0 else ('东','E.'))
            g.txt(name,s*.962,2.528,.104,.088,.101,'#eee9da',stretch=True)
            g.txt(abbrev,s*.81,2.323,.098,.117,.105,'#262a29',stretch=True)
            g.f('#9d2530',[(s*1.009,2.32,.091),(s*.907,2.378,.091),(s*.907,2.266,.091)])
        r=Random(426)
        for j in range(34):
            u=r.uniform(-1.024,1.023)
            g.f(r.choice(['#958069','#736959','#8b7563']),[(u,2.192,.068),(u+.033,2.196,.068),(u+.016,2.214+r.random()*.007,.066)])
    hit(x,z,.138,.138,2.956)
def squareLamp(x,z,a=0,h=4.36,black=False):
    f=Front(x,z,a)
    col='#343c3c' if black else '#858983'
    if black:
        upright(col,x,.057,z,.066,h,10)
        upright('#414742',x,.078,z,.109,.439,10)
        ball(col,x,h+.029,z,.102,.101,.102,1)
        f.b(col,-.266,h-.341,0,.555,.055,.076)
        f.b('#1f2525',-.55,h-.246,0,.237,.187,.219)
        f.b('#dbd9bc',-.55,h-.353,0,.181,.027,.161)
    else:
        f.b(col,0,h*.5,0,.11,h,.108)
        f.b('#363b40',.024,h*.501,.056,.023,h,.01)
        f.tube(col,(0,h-.014,0),(-.969,h+.871,0),.081,n=4)
        f.tube('#343c3f',(-.035,h-.077,.038),(-1.017,h+.813,.039),.033,n=4)
        f.tube('#d9ddc9',(-.191,h+.01,.022),(-.984,h+.716,.026),.029,n=4)
        f.b('#a39e8c',0,.142,0,.139,.132,.137)
    data['lamps'].append([x,z]);hit(x,z,.155,.155,h+.63)
def streetDrain(x,z,rot=0,y=.052):
    f=Front(x,z,rot,y)
    f.b('#6a6e6a',0,.004,0,.824,.022,.432)
    f.b('#252b2c',0,.019,0,.767,.014,.369)
    for i in range(-6,7):f.b('#444845',i*.057,.029,0,.025,.012,.354)
    for v in [-.178,0,.178]:f.b('#565853',0,.034,v,.757,.012,.02)
def manhole(x,z,y=.055):
    for c,R in [('#272b2a',.392),('#565751',.364),('#343933',.319),('#494c47',.305)]:
        disc(c,x,y,z,R,R,28);y+=.0033
    for i in range(-3,4):
        L=sqrt(.27**2-(i*.069)**2)
        flat('#606059',x+i*.069,z,.013,L*2,y);flat('#61645c',x,z+i*.069,L*2,.012,y+.002)
    disc('#343734',x,y+.004,z,.112,.112,14)
def utilityCycle(i):
    base=['#272b28','#adb3aa','#5c9b90','#333943','#ded2bd','#565856'][i]
    frame=['#474b42','#545452','#2d6e68','#2e3439','#a5917b','#404344'][i]
    tire='#232325';rubber='#222426';silver='#acb6b0'
    f=Front(0,0)
    electric=i in [0,3,4]
    R=.244 if electric else .327
    for s in (-1,1):
        x=s*.557
        def ring(r,t):return [(x+r*cos(j*tau/24),R+r*sin(j*tau/24),t) for j in range(24)]
        for t in (-1,1):
            a,b=ring(R-.013,t*.037),ring(R-.044,t*.037)
            for k in range(24):
                poly(tire,[a[k-1],a[k],b[k],b[k-1]])
            a,b=ring(R-.045,t*.038),ring(R-.057,t*.038)
            for k in range(24):poly(silver,[a[k-1],a[k],b[k],b[k-1]])
            f.tube(frame,(x,R,t*.062),(-.357 if s<0 else .22,.748 if s<0 else .617,t*.035),.022,n=4)
        for r,c in [(R-.011,tire),(R-.057,'#787e7c')]:
            a,b=ring(r,-.038),ring(r,.038)
            for k in range(24):poly(c,[a[k-1],a[k],b[k],b[k-1]])
        for j in range(16):
            t=j*pi/8
            f.f('#acaca0',[(x-.009,R,.022),(x+.009,R,.022),(x+(R-.055)*cos(t),R+(R-.055)*sin(t),0)])
        f.disc('#534f47',x,R,0,.093 if electric else .042,.168,9)
        for j in range(10):
            def p(t,k):return (x+s*(R+.019)*cos(t*.236+.222),R+(R+.019)*sin(t*.236+.222),k)
            f.f(base,[p(j,-.064),p(j+1,-.064),p(j+1,.064),p(j,.064)])
    f.line(base,[(-.41,.792,0),(-.226,.312,0),(.147,.32,0),(.206,.701,0)],.038 if not electric else .064)
    f.line(frame,[(.566,R,0),(.16,.284,0),(.136,.445,0),(-.31,.568,0)],.019)
    f.tube(silver,(.199,.538,0),(.224,.849,0),.026,n=5)
    f.tube(silver,(-.425,.628,0),(-.342,1.064,0),.023,n=5)
    f.b(rubber,.212,.84,0,.263,.074,.204)
    f.b('#443d32',.259,.806,0,.129,.041,.137)
    f.b('#2c3335',.481,.694,0,.401,.042,.227)
    f.b('#af2920',.677,.674,0,.059,.065,.101)
    if electric:
        f.round(base,.297,.51,0,.412,.53,.286,.076)
        for y in [.367,.413,.46]:f.b(frame,.337,y,.149,.194,.016,.015)
        f.b('#232728',.497,.754,0,.381,.148,.243)
        f.b('#235480',.737,.555,0,.026,.13,.221)
        f.b('#4d514d',-.002,.233,0,.515,.074,.287)
        f.b(base,-.333,.564,0,.14,.355,.103)
        f.b('#ede7d5',-.44,.905,0,.063,.111,.146)
    else:
        f.disc('#444a49',.152,.329,0,.096,.133,9)
        for s in (-1,1):
            f.tube('#787d79',(.152,.329,s*.095),(.212,.329+s*.139,s*.111),.017,n=4)
            f.b('#33332e',.212,.329+s*.139,s*.155,.121,.025,.121)
    for s in (-1,1):
        f.tube(silver,(-.34,1.053,0),(-.275,1.102,s*.247),.016,n=5)
        f.tube(rubber,(-.275,1.102,s*.229),(-.217,1.082,s*.338),.026,n=6)
        f.line('#353837',[(-.285,1.092,s*.174),(-.493,.911,s*.182),(-.444,.686,s*.015)],.006,3)
        f.tube(frame,(.54,R,s*.048),(.627,.679,s*.061),.012,n=4)
    f.tube('#27282a',(.223,.269,.054),(.29,.013,.194),.01,n=4)
    basket='#b36632' if i==1 else '#363d39'
    for h,k in [(.749,.764),(.896,.909),(1,1)]:
        path=[(-.644+.167*k*s,h,.202*k*t) for s,t in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]]
        f.line(basket,path,.008,4)
    for s in (-1,1):
        for i in range(-3,4):
            f.tube(basket,(-.644+.044*i,.748,s*.151),(-.644+.055*i,1,s*.196),.005,n=3)
            f.tube(basket,(-.644+s*.126,.748,.049*i),(-.644+s*.172,1,.064*i),.005,n=3)
def cycleRow(x,z,count,spacing=1,angle=-1.36,y=.142,seed=0,offset=.21):
    r=Random(seed+332)
    for i in range(count):
        n=r.randrange(6)
        u=x+(i-(count-1)*.5)*spacing+r.uniform(-.082,.082)
        v=z+r.uniform(-offset,offset)
        a=angle+r.uniform(-.21,.21);size=r.uniform(.916,1.074)
        linkStreet('停放 · '+('电动自行车 ' if n in (0,3,4) else '城市单车 ')+str(n),u,y,v,lambda n=n:utilityCycle(n),'parked',a,size)
        hit(u,v,.55,1.475,1.115)
def noParking(x,z,a=0):
    f=Front(x,z,a)
    f.b('#b5a078',0,.103,0,.315,.091,.324)
    for i in (-1,1):
        f.f('#d9b964',[(i*.142,.138,-.117),(i*.142,.138,.117),(i*.057,1.014,.051),(i*.057,1.014,-.051)])
        f.f('#e5c97c',[(-.142,.138,i*.117),(.142,.138,i*.117),(.057,1.014,i*.051),(-.057,1.014,i*.051)])
    f.b('#c5ae74',0,1.011,0,.123,.066,.107)
    f.disc('#443c2f',0,.728,.083,.079,.013,14)
    f.disc('#e9cf89',0,.728,.091,.064,.012,14)
    f.txt('P',0,.727,.103,.056,.076,'#392d27')
    f.tube('#562f23',(-.049,.786,.104),(.053,.677,.104),.009,n=4)
    f.txt('请勿停车',0,.334,.126,.212,.064,'#3d372d',stretch=True)
    hit(x,z,.273,.263,1.055)
def terraceGarden():
    # The last set of classroom doors fronts the narrow garden path just
    # inside the return wing, independent of the active theatre on the east.
    x=-290.25
    group('西教室 · 花径、花台与掌叶',photoZone,'path')
    flat('#515355',x,-85.237,3.147,16.003,.064)
    for s in (-1,1):
        for j in range(15):
            box('#cdcdbe',x+s*1.624,.119,-92.66+j*1.043,.177,.198,1.028)
        border(x+s*1.996,-84.819,.627,11.932,.437,78+s)
        for i in range(4):shrub(x+s*(2.498+.17*(i%2)),-91.929+i*3.571,.903 if i==0 else .624,i+int(s))
        flat('#78804b',x+s*2.654,-85.837,1.846,15.343,.047)
        for i in range(14):
            ball('#44572e',x+s*2.17,.288,-91.029+i*.908,.348,.376,.447)
    palm(-285.913,-92.34,6.833,234)
    squareLamp(-288.242,-87.393,0,3.71,True)
    for xx,zz,sc in [(-325.223,-94.273,.889),(-284.12,-84.133,.575),(-305.612,-60.804,.812),(-284.01,-121.77,.616)]:
        plant4(xx,zz,'香樟',sc)
    for j in range(4):shrub(-284.362,-91.9+2.939*j,1.137,j)
    for xx in [-285.713,-287.924,-292.771]:
        blooms(xx,-91.425,1,2,.207)
def displayCase(start,z,n):
    # Natural red granite, inset glazed frames and a projecting cornice. The
    # illustrated silhouettes are authored here, with no copies of real posters.
    group('学思西路 · 人物长廊',photoZone,'stone')
    width=n*3.944
    f=Front(start,z)
    f.b('#9a5448',width*.5,.251,0,width+.442,.294,.618)
    f.b('#854438',width*.5,2.981,0,width+.731,.333,1.062)
    f.b('#bc9180',width*.5,2.785,0,width+.529,.092,1.038)
    f.b('#74473c',width*.5,3.146,0,width+.792,.074,1.096)
    f.block(width*.5,0,width+.418,.572,3.078)
    for i in range(n+1):
        f.b('#975344',i*3.944,1.573,0,.342,2.871,.572)
        f.b('#874d40',i*3.944,.396,0,.444,.286,.663)
    for i in range(n):
        u=(i+.5)*3.944
        f.b('#352f29',u,1.69,0,3.666,1.331,.311)
        f.b('#ad9884',u,1.689,.171,3.592,1.257,.069)
        f.b('#9c1f2b',u,1.694,.221,3.502,1.167,.031)
        f.b('#c02e32',u,1.699,.249,3.42,1.105,.02)
        for k in (-1,1):
            v=u+k*.864
            f.b('#832432',v,1.689,.275,1.633,1.021,.026)
            f.b('#a93334',v,1.531,.298,1.54,.624,.021)
            for j in range(11):
                f.b('#d58c78',v-.081 if j%5==4 else v,1.811-j*.05,.32,1.119 if j%5==4 else 1.364,.011,.009)
            for m in range(3):
                a=v+(m-1)*.498
                f.disc('#dec19a',a,2.04,.309,.102,.02,10)
                f.disc('#5f4432',a,2.086,.324,.042,.016,9)
                f.e('#644334',a,1.997,.329,.065,.044,.026)
            f.b('#ddac6e',v,1.878,.333,1.117,.03,.014)
        f.b('#bfa480',u,1.615,.251,.034,1.193,.044)
        f.b('#78614f',u,1.041,.222,3.635,.035,.077)
    f.b('#95292c',width*.5,2.542,.018,5.321,.322,.095)
    f.txt('红楼记忆　·　师大人物',width*.5,2.558,.083,3.739,.197,'#f6d7a3',script=True,stretch=True)
def firstCourt():
    group('一教 · 门前沥青与花坛',photoZone,'path')
    flat('#484b50',-227,-82.054,18.432,10.833,.061)
    for side in [-1,1]:
        x=-227+side*21.013
        flat('#b3b0a8',x,-80.41,23.31,7.449,.151)
        flat('#6d7545',x,-87.434,23.073,5.929,.026)
        for j in range(2):
            u=-227+side*(14.238+j*11.592)
            box('#8e4e36',u,.197,-84.973,9.416,.382,1.879)
            box('#c3b4a2',u,.419,-84.973,9.549,.094,1.972)
            box('#4b4330',u,.492,-84.973,9.128,.054,1.66)
            border(u,-85.28,8.988,.682,.461,j+5,.489)
            blooms(u,-84.506,8,1+j,.51)
            for k in (-1,1):shrub(u+k*3.748,-85.198,.592,k+2,.425)
            hit(u,-84.973,9.45,1.853,.984)
        shrub(-227+side*11.253,-87.927,1.253,1)
        shrub(-227+side*13.127,-87.745,.954,2)
        palm(-227+side*15.334,-87.742,6.342 if side<0 else 7,side+293)
        cycleRow(-227+side*6.007,-85.974,5,.934,-1.34,.077,side)
        cycleRow(-227+side*24.013,-82.416,7,1.016,-1.29,.168,side+17)
        noParking(-227+side*4.419,-81.51,side*.123)
        noParking(-227+side*6.441,-82.81,side*.042)
        squareLamp(-227+side*19.745,-84.018,-side*.53,4.188)
        bench(-227+side*19.153,-82.401);hit(-227+side*19.153,-82.401,2.043,.734,1.12)
    for k in range(3):flat('#a4a39c',-227,-88.8+k*.343,13.481+k*.32,.356,.085+k*.001)
    manhole(-225.467,-82.395,.068)
    streetDrain(-231.926,-84.26,0,.069)
    for s in (-1,1):
        vines(-227+s*47.91,-90.025,15.94,2.96,214+s,start=1.923)
        vines(-227+s*42.164,-90.144,16.882,3.234,442+s,start=7.12)
def ironRun(a,b,z):
    if b-a<.77:return
    n=max(1,round((b-a)/.153))
    width=(b-a)/n;col='#36463e'
    for i in range(n+1):
        x=a+i*width
        post=i%17==0 or i==n
        box('#42554b' if post else col,x,1.399,z,.079 if post else .028,2.619 if post else 2.439,.081 if post else .029)
        if post:box('#4f6055',x,2.727,z,.122,.065,.111)
    for h in [.246,.514,2.554,2.67]:
        box(col,(a+b)*.5,h,z,b-a,.048 if h<2.6 else .074,.051 if h<2.6 else .07)
    hit((a+b)*.5,z,b-a,.101,2.683)
def fieldFurniture():
    group('西操场 · 钢栏和花带',photoZone,'metal')
    for a,b in [(-283.152,-268.42),(-264.28,-244.06),(-235.65,-232.228),(-221.915,-206.373),(-201.771,-192.89)]:
        ironRun(a,b,-67.104)
        box('#b3b2a6',(a+b)/2,.154,-67.227,b-a,.269,.316)
        group('西操场 · 栏下绿篱',photoZone,'scrub')
        border((a+b)/2,-67.985,b-a,.924,.576,int(-a))
        for x in range(int(a+2),int(b-1),4):
            shrub(x,-67.881,.376,int(-x))
        group('西操场 · 钢栏和花带',photoZone,'metal')
    for x in (-279,-270,-252,-247,-233.888,-220.617,-216,-208,-198):
        vines(x,-67.218,2.524,1.436,int(-x),pi,.397)
    group('西操场 · 看台桁架与蓝色座席',west,'main')
    f=Front(-195.02,13,-pi/2)
    for j in range(6):
        y=.279+j*.417
        f.b('#b5ab91',0,y*.5,-j*.811,43.921,y,.818)
        for k in range(-5,6):
            f.b('#4b8abb' if k!=0 else '#dd9545',3.984*k,y+.116,-j*.811,3.582,.173,.552)
            f.b('#5896bb' if k!=0 else '#e7c045',3.984*k,y+.377,-j*.811-.286,3.58,.438,.121)
    f.b('#dbceac',0,2.718,-5.263,17.744,5.415,2.366)
    f.b('#6c5041',0,5.435,-5.179,17.89,.183,2.8)
    for j in [-1,0,1]:f.b('#586d70',j*.876,4.041,-4.038,.705,.978,.13)
    f.b('#e9e5d6',0,8.844,-2.24,22.101,.246,10.151)
    for i in [-1,1]:
        for u in (5.718,9.538):
            f.b('#dcc8ae',i*u,4.183,-5.121,.664,8.359,.791)
            for k in range(17):f.b('#915244',i*u,1.064+k*.411,-4.695,.72,.149,.099)
        f.b('#b2aca2',0,8.238,-2.23+i*4.659,22.023,.064,.089)
    for j in range(-7,8):
        f.b('#737f80',j*1.481,8.241,-2.224,.067,.085,9.731)
        for k in range(8):
            z=-6.86+k*1.182
            f.tube('#8f9790',(j*1.481,8.241,z),(j*1.481,8.784,z+.562),.035,n=4)
            f.tube('#8f9790',(j*1.481,8.789,z+.562),(j*1.481,8.233,z+1.177),.035,n=4)
    finishStand(f)
def avenueWest():
    reserve(-321,-94,-138,-63.62)
    reserve(-292.519,-72.112,-182.34,-40.89)
    group('学思西路 · 沥青层与排水',terrain,'path')
    flat('#484c52',-230,-73,159.995,7.594,.052)
    flat('#44494f',-321.908,-73.361,23.953,7.582,.048)
    flat('#adb0ac',-239.617,-78.039,165.46,2.376,.142)
    flat('#647140',-239.59,-68.107,90.506,2.036,.058)
    for x in range(-318,-149):
        y=-76.766
        if not -236.452<x<-217.496:
            box('#bfbcb3',x,.107,y,.989,.167,.281)
            if x%4==1:
                flat('#995d4a',x,-77.863,.187,1.342,.15)
        if -285<x<-191:
            if not (-268.5<x<-264 or -244<x<-235.824 or -232.619<x<-221.835 or -206<x<-201.824):
                box('#aaa9a1',x,.139,-69.273,.993,.251,.222)
    # Open the gate opposite the main portal, including the plant strip.
    # The spawn line and the running circuit must remain clear at all times.
    flat('#a8a79d',-227.074,-67.112,10.263,4.297,.071)
    for u in (-232.404,-221.911):
        box('#a19989',u,.668,-67.067,.398,1.252,.413)
        box('#dad6ca',u,1.34,-67.067,.472,.139,.485)
        box('#5f6d65',u,1.982,-67.067,.16,1.231,.167)
        box('#8b9288',u,2.612,-67.067,.222,.085,.224)
        hit(u,-67.067,.412,.424,2.681)
    for x in range(-309,-164,13):
        streetDrain(x,-76.381)
        if x%3==0:manhole(x+.737,-72.17,.056)
    for x in [-275,-256,-240,-210,-180]:streetDrain(x,-69.621)
    for x in [-310.77,-272.934,-248.42,-205.434,-171.439]:
        squareLamp(x,-79.731,pi*.5,4.773)
    # Pollards on both sides of the sports fence, with clear crossings at the
    # entrances and uninterrupted access between the spawn and the hall.
    r=Random(202612)
    for i in range(23):
        x=-313.616+i*6.967
        if -235.725<x<-218 or -293<x<-288 or -152.8<x<-145.7:continue
        if x< -293 or x> -164:continue  # 阶梯教室伸至路边，树池置于路对面
        z=-78.524
        plant4(x,z,'截干梧桐',r.uniform(.86,1.073),r.random()*tau)
        box('#685d45',x,.15,z,1.102,.033,1.013)
    for x in [-282.261,-275.931,-269.924,-262.776,-255.945,-249.44,-243.331,-234.483,-220.971,-215.887,-210.248,-200.008,-193.805]:
        plant4(x,-68.314,'截干梧桐',r.uniform(.912,1.141),r.random()*tau)
    for x in (-184.381,-175.22,-167.414,-158.522,-151.239):
        plant4(x,-68.113,'截干梧桐',r.uniform(.919,1.102))
    for x in (-323.823,-315.823,-309.864,-301.833,-287.95):
        plant4(x,-69.054,'截干梧桐',r.uniform(.927,1.023))
    roadPlate(-261.32,-68.894)
    roadPlate(-207.73,-68.751,'学思西路')
    displayCase(-188.96,-82.217,7)
    group('红楼 · 公告栏前人行道',photoZone,'path')
    flat('#b7b5aa',-174.27,-80.041,28.814,5.853,.148)
    for j in range(9):flat('#955745',-186.667+j*3,-79.663,.22,1.014,.155)
    for x in [-160.334,-188.543]:shrub(x,-81.602,.666)
    cycleRow(-168.314,-81.032,3,.844,-1.224,.167,28)
    group('东阶教室 · 檐口老藤',photoZone,'ivy')
    vines(-160.19,-79.299,8.761,2.617,201)
    vines(-160.652,-85.102,8.412,3.674,516,-pi/2)
    vines(-158.348,-79.226,8.515,2.711,119,start=2.953)
    for j in range(3):
        for lv in range(2):steelWindow(-160.516,2.214+4.109*lv,-81.483-4.16*j,1.702,2.318,-pi/2,j+lv)
    fieldFurniture()
    firstCourt()
    terraceGarden()
