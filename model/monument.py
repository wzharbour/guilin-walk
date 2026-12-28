"""教师塑像草坪。三人白石群像以截面、分片衣褶与石刻轮廓建模。"""
def figurative(f):
    white='#dbdcd7';lit='#edece7';dark='#b6b8b0';edge='#cccec8';light='#e3e4df'
    # Stacked oval sections follow a weight-bearing axis through each posture.
    # Alternating ridges on jacket and skirt terminate in a swept hem.
    def loft(col,sections,n=13,pleats=0):
        rings=[]
        for k,section in enumerate(sections):
            x,y,z,a,b=section[:5]
            roll=section[5] if len(section)>5 else 0
            twist=section[6] if len(section)>6 else 0
            ring=[]
            for i in range(n):
                t=i*tau/n
                q=1+pleats*cos(t*6+.311*k)*(1-.42*k/len(sections))
                u=cos(t)*a*q;v=sin(t)*b*q
                ring.append(f.pt(x+cos(twist)*u+sin(twist)*v,y+u*roll,z+v*cos(twist)-u*sin(twist)))
            if rings:
                prior=rings[-1]
                for i in range(n):
                    c=col if i%4 or pleats==0 else edge
                    poly(c,[prior[i],prior[i-1],ring[i-1],ring[i]])
            else:poly(col,ring)
            rings.append(ring)
        poly(col,list(reversed(rings[-1])))
    def limb(points,radii,n=9,c=white):supportTube([f.pt(*p) for p in points],radii,c,n,True)
    def hand(p,q,thumb,sz=.082):
        limb([p,tuple((a+b)*.5 for a,b in zip(p,q)),q],[sz*.82,sz,sz*.42],7,light)
        limb([p,thumb],[sz*.47,sz*.28],6,white)
    def head(x,y,z,R,turn,child=False):
        def local(a,b,c):
            return (x+R*(a*cos(turn)+c*sin(turn)),y+b*R,z+R*(c*cos(turn)-a*sin(turn)))
        loft(white,[(*local(0,v,d),R*w,R*h,0,turn) for v,w,h,d in [(-1.118,.222,.294,.422),(-.751,.649,.735,.253),(-.303,.893,.872,.077),(.034,.928,.977,.043),(.641,.863,.918,-.039),(.993,.519,.691,-.125),(1.067,.312,.504,-.124)]],14)
        loft(edge,[(*local(0,v,d),R*w,R*h,rz,turn) for v,w,h,d,rz in [(.409,.925,1.032,-.155,.173),(.913,.901,.992,-.074,.22),(1.21,.561,.719,-.101,.123),(1.32,.227,.426,-.078,.139)]],14,.043)
        for s in [-1,1]:
            f.e(white,*local(s*.935,-.056,.044),R*.133,R*.26,R*.156,1)
            # Brow, cheek and jaw planes, intentionally monochrome.
            limb([local(.198*s,.244,.951),local(.52*s,.253,.892),local(.737*s,.179,.618)],[R*.094,R*.088,R*.026],6,lit)
            limb([local(.195*s,.115,.982),local(.52*s,.12,.876)],[R*.033,R*.017],5,dark)
        f.f(lit,[local(0,.227,1.011),local(-.166,-.244,.97),local(0,-.16,1.257)])
        f.f(edge,[local(0,.227,1.011),local(.166,-.244,.97),local(0,-.16,1.257)])
        limb([local(-.197,-.518,.986),local(.032,-.489,1.009),local(.218,-.482,.956)],[R*.031,R*.062,R*.023],6,dark)
        if child:
            f.e(edge,*local(0,.661,-.899),.169,.17,.162,1)
            limb([local(0,.67,-.785),local(.561,.918,-1.262),local(1.48,.754,-1.319),local(2.043,1.113,-1.242)],[R*.389,R*.485,R*.324,R*.081],8,light)
    # Lower slab cut into an irregular stepped plinth.
    f.b('#c7c8c3',0,1.216,.03,3.187,.148,1.26)
    f.b('#d4d4ce',-.371,1.323,-.004,2.423,.141,.942)
    # Teacher stands a half stride behind the children with open palm.
    for s in [-1,1]:
        U=-.792+s*.191
        f.e(white,U,1.484,-.147,.168,.106,.33,1)
        loft(white,[(U,1.541,-.21,.154,.197), (U,1.974,-.255,.149,.17), (U,2.249,-.188,.151,.198),(U-s*.034,2.813,-.212,.177,.197),(U-s*.089,3.158,-.23,.201,.222)],12,.053)
    loft(light,[(-.82,2.706,-.226,.432,.293,-.137),(-.818,3.054,-.227,.396,.298,.024),(-.796,3.371,-.235,.342,.271,.147),(-.831,3.797,-.209,.466,.289,.103),(-.843,4.033,-.193,.474,.272,-.064),(-.817,4.157,-.189,.224,.206,-.051)],16,.041)
    limb([(-.821,4.034,-.169),(-.824,4.281,-.166)],[.146,.129],10)
    head(-.814,4.437,-.125,.214,.542)
    for s in (-1,1):
        f.f(lit,[(-.807+s*.17,4.119,.047),(-.806+s*.304,3.88,.083),(-.786,3.477,.107)])
        f.f(dark,[(-.82+s*.15,4.059,.092),(-.813+s*.114,3.864,.103),(-.809,3.591,.112)])
    limb([(-.812,3.99,.103),(-.807,3.618,.111)],[.061,.049],6,edge)
    for y in [3.427,3.245,3.063]:f.disc(edge,-.797,y,.087,.029,.027,8)
    limb([(-1.158,3.977,-.178),(-1.282,3.788,-.187),(-1.478,3.317,-.103),(-1.842,2.976,.024)],[.174,.192,.141,.107])
    limb([(-1.743,3.062,-.041),(-1.897,2.956,.045)],[.119,.102],8,lit)
    hand((-1.86,2.964,.037),(-2.125,2.897,.162),(-2.015,3.022,.181),.089)
    limb([(-.449,3.975,-.176),(-.223,3.777,-.156),(.033,3.688,-.217),(.437,3.676,-.179)],[.179,.154,.131,.085],10)
    hand((.439,3.68,-.186),(.642,3.594,-.044),(.571,3.549,-.087),.072)
    # Student at centre, stepping out with books.
    for a,b,c in [(-.577,-.223,.146),(.191,.171,.044)]:
        f.e(white,a,1.504,c+.082,.159,.101,.315,1)
        limb([(a,1.513,c),(b,2.104,c-.042),(.076,2.622,.048)],[.107,.128,.159],10)
    loft(white,[(.087,2.294,.047,.319,.241,.238),(.071,2.709,.045,.273,.223,.248),(.091,3.186,.092,.296,.247,.043),(.154,3.403,.094,.339,.197,-.158),(.174,3.506,.078,.145,.144)],13,.058)
    limb([(.147,3.337,.093),(.176,3.694,.123)],[.132,.107])
    head(.173,3.719,.144,.177,.195)
    limb([(-.104,3.29,.106),(-.366,3.097,.236),(-.671,3.131,.503)],[.144,.107,.078])
    hand((-.661,3.134,.488),(-.863,3.227,.458),(-.746,3.252,.471),.068)
    for k in range(2):
        f.b(edge,-.078,3.191+k*.091,.438,.621,.066,.36,-.176)
        f.b(lit,-.078,3.197+k*.091,.464,.581,.032,.363,-.176)
    limb([(.37,3.369,.115),(.526,3.012,.102),(.139,3.053,.419)],[.125,.104,.082])
    # The forward student's ponytail, scarf and skirt lead out to the right.
    limb([(.649,1.327,.577),(.748,1.898,.501),(.877,2.641,.495)],[.11,.103,.156],10)
    limb([(1.761,1.794,-.041),(1.214,2.04,.306),(.943,2.594,.479)],[.084,.12,.168],10)
    f.e(light,.608,1.351,.627,.252,.09,.134,1)
    f.e(white,1.862,1.771,-.097,.19,.107,.135,1)
    loft(white,[(1.106,2.003,.396,.799,.396,.42,.187),(1.058,2.26,.441,.591,.321,.437,.159),(.928,2.704,.452,.317,.252,.213),(.895,2.813,.433,.247,.207,.035)],22,.104)
    loft(light,[(.89,2.712,.459,.254,.201,.219),(.914,3.045,.474,.251,.193,.014),(.884,3.364,.496,.318,.222,-.122),(.855,3.448,.505,.143,.16)],14,.043)
    limb([(.871,3.366,.513),(.87,3.615,.516)],[.111,.09])
    head(.873,3.705,.511,.172,-.531,True)
    limb([(.646,3.286,.478),(.308,3.246,.651),(-.103,3.309,.739)],[.114,.107,.086])
    hand((-.064,3.309,.743),(-.337,3.386,.758),(-.213,3.401,.796),.061)
    limb([(1.093,3.303,.512),(1.384,3.233,.496),(1.839,3.251,.358)],[.132,.11,.077],8)
    hand((1.831,3.245,.361),(2.046,3.333,.261),(1.952,3.323,.389),.063)
    limb([(.863,3.412,.641),(1.077,3.493,.62),(1.425,3.613,.37),(1.679,3.569,.273)],[.064,.08,.058,.013],6,edge)
def heart(f,x,y,z,w,h,ink,depth):
    pts=[]
    for i in range(64):
        a=-tau*i/64
        u=sin(a)**3
        v=(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2.56)/28.924
        pts.append((x+u*w*.5,y+v*h))
    f.extrude(ink,pts,z,depth)
def universityLawn():
    # 北向的长边平行学思西路。局部 u 指向西，v 从道路中心向北。
    reserve(-188,-91,-31,-39.02)
    reserve(-198,-67,-185,53)
    f=Front(-140.6,-74.4,pi+atan2(7,42))
    winterLawn(f)
    group('教师塑像 · 分层石台',squareZone,'stone')
    st=frame(f,-1.32,-26.48)
    for y,w,h,d,c in [(.105,6.751,.181,2.938,'#80796a'),(.247,6.23,.122,2.472,'#8f8b7e'),(.339,5.828,.096,2.318,'#ccc9bb'),(.784,5.702,.817,2.164,'#d2d1c7'),(1.176,5.84,.12,2.277,'#dcdad0')]:
        st.b(c,0,y,0,w,h,d)
    st.block(0,0,6.007,2.422,4.611)
    st.txt('厚德　博学　求是　笃行',0,.778,1.099,5.239,.391,'#c69c48',script=True,depth=.026,stretch=True)
    for x in (-1.273,-.568,.571,1.381):st.b('#c2c1b7',x,.781,1.088,.011,.751,.013)
    group('教师塑像 · 师生三人白石群像',squareZone,'bronze')
    figurative(st)
    group('草坪 · 遇见师大装置',squareZone,'bronze')
    front=frame(f,.08,-12.872)
    front.b('#124f47',0,.281,0,5.148,.471,.49)
    front.b('#187367',0,.524,0,5.161,.037,.503)
    front.b('#123d38',0,.083,0,5.181,.06,.504)
    front.block(0,0,5.135,.721,1.465)
    front.b('#f5f3ed',-2.297,.973,0,.229,.894,.221)
    heart(front,-1.537,.978,.017,1.04,.944,'#b60919',.253)
    for j,ch in enumerate('SHNU'):
        front.txt(ch,-.528+j*.874,.979,.008,.751,.868,'#f8f5f0',depth=.212,stretch=True)
    # A local seal with a double circle and open book.
    for r,c in [(.19,'#cfddd2'),(.177,'#154b44'),(.14,'#cfddd2'),(.13,'#154b44')]:
        front.disc(c,-2.236,.282,.314-r*.31,r,.007,30)
    for s in (-1,1):
        front.line('#d9e1d7',[(-2.236+s*.082,.354,.307),(-2.236+s*.073,.245,.308),(-2.236,.216,.309),(-2.236+s*.006,.327,.306)],.009,4)
        front.line('#c4d1be',[(-2.236+s*.097,.358,.308),(-2.236+s*.091,.237,.308),(-2.236,.211,.309)],.006,4)
    front.txt('上海师范大学',-1.557,.347,.259,.933,.149,'#c8d8c9',script=True,stretch=True)
    front.txt('Shanghai Normal University',-1.557,.178,.263,.944,.079,'#cfdbd6',stretch=True)
    for j,ch in enumerate('遇见师大'):
        x=-.463+j*.713
        front.txt(ch,x,.451,.394,.708,.788,'#f2f3ec',stretch=True,depth=.144,edge=.019)
        front.txt(ch,x,.453,.485,.647,.711,'#134f47',stretch=True,depth=.043)
    group('草坪 · 因为你们，我们存在',squareZone,'bronze')
    blocks=frame(f,14.73,-21.758)
    red='#ad222b'
    blocks.b('#9b2a27',0,.164,0,4.154,.194,.864)
    blocks.block(0,0,4.05,.726,2.176)
    for j,line in enumerate(['我们存在','因为你们']):
        for k,c in enumerate(line):
            x=(k-1.5)*.944
            tilt=-.373 if j==1 and k==1 else -.078 if j==1 and k==3 else .019
            y=.701+j*.898+(.215 if tilt<-.2 else 0)
            blocks.round(red,x,y,0,.921,.899,.572,.038,3,tilt)
            blocks.round('#f0e9dd',x,y,.297,.827,.809,.044,.033,3,tilt)
            blocks.txt(c,x,y,.327,.542,.554,'#3e2623',script=True,stretch=True,depth=.012,roll=tilt)
    heart(blocks,-.777,1.725,-.375,2.477,1.455,red,.167)
    group('草地 · 提示牌、折线灯与井盖',squareZone,'metal')
    g=frame(f,6.91,-18.731)
    g.b('#797971',0,.986,0,.073,1.899,.069)
    g.b('#253f5c',0,1.933,0,1.722,.326,.066)
    g.b('#cfd4cb',0,1.815,.049,1.709,.068,.022)
    g.txt('爱护草坪　文明游园',0,1.971,.055,1.481,.15,'#fcfff8',stretch=True)
    g.block(0,0,.11,.11,2.096)
    data['lawn']={}
    for name,siteFrame,w in [('statue',st,6.75),('meet',front,5.16),('motto',blocks,4.16)]:
        data['lawn'][name]=[round(siteFrame.x,4),round(siteFrame.z,4),siteFrame.a,w]
    lens('meet','遇见师大 · 草坪',front.pt(1.62,1.70,5.46),front.pt(.13,1.732,-.65),'站在学思西路南侧，从立体字望向白石群像和水杉')
    lens('statue','教师塑像',st.pt(-2.21,1.648,8.57),st.pt(0,2.25,0),'面朝学思西路的师生群像，石座上刻着八字校训')
    lens('motto','因为你们，我们存在',blocks.pt(1.96,1.639,5.375),blocks.pt(0,1.278,0),'草坪西侧的红白方块装置，与雕塑一起朝北')
    lawnPath(f)
    group()
