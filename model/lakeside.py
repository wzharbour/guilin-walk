"""Modelling studies from the two small garden and orange tabby references."""
def lilyRail():
    group('学思桥 · 石柱莲瓣与花窗',atlasZone,'main')
    for s in (-1,1):
        x=208+1.98*s
        for i in (0,4,7,10,14):
            z=8+i*26/14;h=_stoneDeck(z)
            # The shallow relief is oriented towards a pedestrian on the bridge.
            f=Front(x,z,-pi/2*s)
            v=.174
            for y in (.412,.853):f.b('#e5e1d1',0,h+y,v,.202,.027,.028)
            f.disc('#8e8a79',0,h+.657,v,.078,.009,12)
            for j in range(6):
                a=tau*j/6
                f.e('#e7decc',.053*cos(a),h+.658+.055*sin(a),v+.013,.019,.03,.011)
            f.disc('#d0b785',0,h+.656,v+.016,.021,.016,8)
            for j in range(3):
                f.line('#ebe5cf',[(-.074,h+.5+j*.04,v+.009),(0,h+.455+j*.04,v+.009),(.074,h+.5+j*.04,v+.009)],.009,4)

def curvedBank():
    # Keep the landing at z=8 free. The dark masonry follows the radius
    # of the island, with overhanging grass and an irregular shallow toe.
    group('学思湖 · 弧形驳岸和石阶',atlasZone,'main')
    for i in range(80):
        a=tau*i/80
        if abs(a-pi/2)<.285:continue
        for h,r,c in [(.047,9.698,'#474d42'),(.154,9.605,'#666658')]:
            x=208+r*cos(a);z=r*sin(a)
            box(c,x,h,z,.756,.103,.329,pi/2-a)
        if i%6==0:
            ball('#647941',208+9.35*cos(a),.242,9.35*sin(a),.46,.136,.42)
    group('学思湖 · 入岛铺石',atlasZone,'paving')
    for x in [206.055,209.945]:
        box('#aa9e8c',x,.175,4.101,.134,.041,7.524)
    for x in [204.337,211.637]:
        for j in range(3):
            disc('#aca596',x+(.543*j if x<208 else -.543*j),.178,4.46+.118*sin(j*3.94),.286,.226,9)

def cannaPatch():
    # Reuse a few planted crowns. Bent, two-tone leaves and individual
    # flowers retain their silhouette at walking height without alpha cards.
    def canna(seed):
        r=random.Random(406+seed*271)
        for j in range(5):
            a=j*2.47;u=.318*cos(a);v=.33*sin(a);height=r.uniform(.621,1.126)
            tip=(u+.121*cos(a),height,v+.091*sin(a))
            beam('#587235',(u,.018,v),tip,.018,.012,5)
            for k in range(4):
                theta=a+k*2.31;dx=cos(theta);dz=sin(theta)
                y=.066+k*.144;length=.45-.043*k
                origin=(u+.026*dx,y,v+.026*dz)
                apex=(u+dx*length,y+.18+length*.415,v+dz*length)
                middle=(u+.38*dx*length,y+.289,v+.38*dz*length)
                for side in (-1,1):
                    w=.115*side
                    edge=(middle[0]+dx*.069-dz*w,middle[1]-.034,middle[2]+dz*.069+dx*w)
                    poly(('#4f7b37' if j%2 else '#5c8939') if side<0 else '#829f44',[origin,middle,apex,edge])
            for k in range(3):
                bloom=a+k*2.08
                x=tip[0]+.047*cos(bloom);z=tip[2]+.043*sin(bloom)
                y=height+.079*k
                c=('#e86e32','#f1a432','#e85430','#e78f34','#e6412d')[(seed+j)%5]
                for off in (0,1,2):
                    t=off*tau/3+bloom
                    poly(c,[(x,y-.04,z),(x+.081*cos(t),y+.045,z+.081*sin(t)),
                            (x+.062*cos(t+.96),y+.116,z+.062*sin(t+.96)),(x,y+.078,z)])
                ball('#f5c245',x,y+.053,z,.04,.06,.038)
    group()
    for k,(left,right,radius,n) in enumerate([(16,67,8.783,15),(111,146,8.757,11),(165,177,8.791,5),(320,348,8.961,6)]):
        for j in range(n):
            t=math.radians(left+(right-left)*j/(n-1))
            r=radius+.285*sin(j*4.72+.7*k);seed=(j+2*k)%3
            linkStreet('学思湖 · 美人蕉 '+str(seed+1),208+r*cos(t),.16,r*sin(t),
                       lambda seed=seed:canna(seed),'flora',t+2.731*j,.795+.217*sin(j*1.72+.287))
    # Low group beside, not across, the southern approach.
    for s in [-1,1]:
        for j in range(6):
            seed=j%3
            linkStreet('学思湖 · 美人蕉 '+str(seed+1),208+s*(2.99+.735*j),.046,
                       35.812+.366*sin(j),lambda seed=seed:canna(seed),'flora',s*1.17*j,.671+.034*j)

def wetBench(x,z):
    group('学思湖 · 深木长椅和雨水',atlasZone,'main')
    f=Front(x,z);frameInk='#253e37';rosewood=('#865031','#73452d','#814f32','#633b2a','#905737')
    for s in (-1,1):
        for j in (-1,1):
            f.tube(frameInk,(.814*s,.166,j*.245),(.77*s,.564,.202*j),.045,.032,n=6)
            f.b('#303c37',.814*s,.177,.245*j,.142,.041,.129)
        f.b(frameInk,.77*s,.565,0,.067,.086,.713)
        f.tube(frameInk,(.77*s,.544,-.267),(.77*s,1.143,-.418),.031,n=6)
    for j in range(6):
        v=-.261+j*.106
        f.b(rosewood[(j+2)%5],0,.623,v,2.106,.063,.098)
        f.b('#aa7553',0,.651,v+.046,2.106,.012,.006)
        for s in (-1,1):upright('#7d8883',x+.77*s,.652,z+v,.013,.006,8)
    for j in range(4):
        v=-.286-j*.025
        f.b(rosewood[j],0,.762+j*.113,v,2.108,.101,.051)
        f.b('#af7958',0,.796+j*.113,v+.023,2.108,.018,.008)
    # Thin rain traces on individual slats, not a shiny plane over the cat.
    r=random.Random(124)
    for i in range(31):
        u=r.uniform(-.955,.914);v=r.randrange(6)*.106-.261
        disc(r.choice(('#51362b','#a58367','#575457','#817265')),x+u,.6556+i*.00012,z+v,r.uniform(.013,.093),.009+.02*r.random(),8)
    disc('#564030',x+.062,.6598,z+.027,.316,.131,16)
    for j in range(3):
        disc(('#895438','#7a6453','#98a298')[j],x-.392,.6601+j*.0009,z+.16,.159-j*.035,.041-j*.009,13)
    hit(x,z,2.127,.823,1.192)

def tabby(x,z):
    # A compact arched body. Orange guard hairs, cream socks, a bright
    # muzzle, tapered tail and the ring markings are all modeled geometry.
    ochre='#c96a2d';light='#de863b';belly='#efc48a';tiger='#98471e'
    white='#f6e4c6';dark='#59392a'
    base=.655
    group('湖心岛 · 橘猫和白爪',atlasZone,'main')
    f=Front(x,z)
    def ellipse(u,v,h,r,t,b,c,detail=1):
        f.e(c,u,base+h,v,r,t,b,detail)
    # Loft transverse sections along the spine. Stripes follow its curvature.
    sections=[(-.225,.071,.067,.217),(-.193,.103,.094,.211),(-.145,.118,.11,.207),
              (-.082,.118,.116,.221),(-.024,.113,.115,.227),(.054,.117,.123,.236),
              (.124,.131,.124,.243),(.18,.124,.11,.257),(.224,.095,.087,.257),(.248,.05,.05,.255)]
    def point(i,t,s=1):
        u,w,h,c=sections[i]
        return f.pt(u,base+c+h*cos(t)*s,.038+w*sin(t)*s)
    for i in range(len(sections)-1):
        for j in range(16):
            a=j*tau/16;b=(j+1)*tau/16
            c=belly if cos((a+b)/2)<-.43 else (light if j in (1,2,3,12,13,14) else ochre)
            poly(c,[point(i,a),point(i+1,a),point(i+1,b),point(i,b)])
    for i in [2,3,4,5,6,7]:
        for side in [-1,1]:
            points=[]
            for j in range(6):
                p=point(i,side*j*(.284+.073*sin(i)),1.007)
                points.append((p[0]+.016*sin(j*.87+i),p[1],p[2]))
            for j in range(5):beam(tiger,points[j],points[j+1],.008-j*.001,.007-j*.0012,n=5)
    for s in [-1,1]:
        # Bent hocks and the lower shoulder extend as the forepaw reaches down.
        h=.038+s*.076
        ellipse(.145,h,.169,.087,.118,.059,light)
        f.tube(ochre,(.116,.796,h),(.222,.744,h+.012*s),.044,.029)
        f.tube(white,(.222,.747,h+.012*s),(.169,.679,h+.012*s),.032,.025)
        ellipse(.15,h+.012*s,.025,.063,.027,.036,white)
        u=-.182-.041*s;v=.056+.077*s
        f.tube(light,(-.138,.888,v),(u,.734,v+.016*s),.054,.029)
        f.tube(white,(u,.743,v+.016*s),(u-.021,.68,v+.016*s),.031,.028)
        ellipse(u-.038,v+.016*s,.024,.056,.026,.035,white)
    ellipse(-.171,.055,.238,.112,.102,.092,light)
    ellipse(-.216,.076,.194,.085,.098,.072,white)
    # Head and tail pivots are exported next to the geometry so alternate
    # views can use the same object, not a flat decal facing the camera.
    hx=x-.249;hz=z+.091;hy=.914
    f=Front(hx,hz,-.817,hy)
    group('湖心岛 · 猫咪转头',atlasZone,'tabbyHead')
    f.e(light,0,0,0,.126,.116,.114,1)
    f.e(belly,0,-.034,.023,.123,.084,.104,1)
    for s in [-1,1]:
        a,b,c,d=[f.pt(s*u,y,v) for u,y,v in [(.037,.074,.052),(.108,.034,.005),(.101,.168,-.024),(.046,.065,-.038)]]
        faces(ochre,[a,b,c,d],[(0,1,2),(0,2,3),(1,3,2),(0,3,1)])
        f.f('#d89c87',[(s*.055,.075,.043),(s*.097,.057,.021),(s*.097,.142,-.005)])
        f.e(white,s*.032,-.048,.108,.046,.037,.032,1)
        f.e('#753d25',s*.056,.006,.102,.027,.023,.014,1)
        f.e('#99a855',s*.056,.007,.111,.021,.017,.011,1)
        f.e('#231f18',s*.056,.008,.12,.008,.016,.005,1)
        f.e('#fff8df',s*.05,.014,.124,.005,.005,.004)
        f.line(tiger,[(s*.025,.093,.061),(s*.032,.069,.094),(s*.037,.043,.102)],.008)
        f.line(tiger,[(s*.078,-.022,.094),(s*.106,-.017,.065),(s*.125,-.01,.022)],.006)
        f.line(dark,[(0,-.052,.136),(s*.015,-.064,.137),(s*.031,-.057,.136)],.0023)
        for j in [-1,0,1]:
            f.tube('#f4dfb8',(s*.042,-.046+.009*j,.137),(s*(.129-.014*j),-.058+.027*j,.131),.0016,.0005,4)
    f.line(tiger,[(0,.114,.018),(0,.087,.075),(0,.052,.103)],.009)
    f.e('#9e5647',0,-.03,.141,.017,.011,.011)
    f.e('#e78e8b',0,-.076,.133,.012,.025,.007)
    tx,ty,tz=x+.195,.908,z+.03
    group('湖心岛 · 橘猫环尾',atlasZone,'tabbyTail')
    f=Front(tx,tz,0,ty)
    knots=[(0,0,0),(.085,.043,0),(.143,.112,-.019),(.179,.195,-.016),(.191,.274,-.005),
           (.184,.343,.013),(.151,.394,.023),(.109,.416,.028),(.068,.401,.037)]
    for i,(p,q) in enumerate(zip(knots,knots[1:])):
        c=light if i%2==0 else tiger;r=.033-.00121*i
        f.tube(c,p,q,r,r-.001,n=9);f.e(c,*q,r*.95,r*.96,r*.96)
    data['tabby']={'head':[hx,hy,hz],'tail':[tx,ty,tz]}
    group()

lilyRail()
curvedBank()
cannaPatch()
wetBench(203.16,3.61)
tabby(203.16,3.61)
atlasView('islandCat','学思湖 · 长椅上的橘猫',(202.477,1.774,5.089),(203.122,.953,3.663),
          '长椅上还留着雨水。站远一点等一会儿，橘猫会抬起头，听听脚步声。','小猫 猫咪 橘猫 校猫 长椅 学思桥 湖心岛',36)
atlasView('lakeFlowers','学思湖 · 花与倒影',(212.035,1.774,5.369),(223.918,2.231,13.29),
          '从湖心岛看出去，岸边的美人蕉和水面上的树影连在一起。','花境 湖心岛 美人蕉 红花 倒影 湖畔',54)
