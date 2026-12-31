"""Generate facades along geographic parcel outlines, using metres in a Guilin Rd aligned plane."""
survey=json.loads((base/'survey.json').read_text(encoding='utf8'))
data.update(footprints=[],ways=[],lake=survey['lake'][:-1],stops=[],pois=[],attribution=survey['attribution'],boundaries=[-1002,615,-694,396])
district='06 · 周边街区'
streetZone='07 · 桂林路与公共交通'
treesZone='08 · 梧桐与乔木'
terrain='04 · 道路与地形'
def ringArea(r):
    return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))/2
def within(x,z,polyline):
    inside=False
    for (x1,z1),(x2,z2) in zip(polyline,polyline[1:]+polyline[:1]):
        if (z1>z)!=(z2>z) and x<(x2-x1)*(z-z1)/(z2-z1)+x1:inside=not inside
    return inside
def ext(c,r,h,y=0,top=None):
    if ringArea(r)<0:r=r[::-1]
    for (u,v),(w,d) in zip(r,r[1:]+r[:1]):
        poly(c,[(u,y,v),(u,y+h,v),(w,y+h,d),(w,y,d)])
    poly(top or c,[(u,y+h,v) for u,v in reversed(r)])
    poly(c,[(u,y,v) for u,v in r])
def lineHit(x,z,u,v,w,h):
    n=max(1,int(math.hypot(x-u,z-v)/2.5)) if abs(x-u)>.45 and abs(z-v)>.45 else 1
    for i in range(n):
        hit(x+(u-x)*(i+.5)/n,z+(v-z)*(i+.5)/n,w+abs(x-u)/n,w+abs(z-v)/n,h)
def poi(key,title,x,z,yaw,pitch):
    data['pois'].append(dict(id=key,name=title,x=x,z=z,yaw=yaw,pitch=pitch))
def precinct(x,z):
    if -610<x<-20 and -350<z<105 and (x>-449 or z>-200):return west
    if -610<x<-335 and 105<=z<190:return west
    if 20<x<385 and -193<z<257-.184*x and not (x>313 and z<-62):return east
    return district
def footprint(oid,name,storeys,use,ring):
    ring=[a for a,b in zip(ring,ring[1:]+ring[:1]) if a!=b]
    if len(ring)<3 or abs(ringArea(ring))<10:return
    if ringArea(ring)<0:ring=ring[::-1]
    lo=np.min(ring,0);hi=np.max(ring,0); x,z=map(float,(lo+hi)*.5)
    w,d=map(float,hi-lo)
    zone=precinct(x,z);key=oid-863132000
    if key==757:return xuesiHouses()
    if key==764:
        # Leave a service road between the deep balconies and the curved kitchen.
        # A measured georeference isn't available. Set back the south wall by
        # 6.7 m and taper the offset to 2.6 m behind the north courtyard.
        ring=[[u,v-2.6-min(1,max(0,(v+57)/15))*4.1] for u,v in ring]
        lo=np.min(ring,0);hi=np.max(ring,0);x,z=map(float,(lo+hi)*.5)
        w,d=map(float,hi-lo)
    campus=zone!=district
    name=name.replace('上海师范大学','') if name else ''
    name=buildingNames.get(key,name)
    heights={715:9,735:5,761:6,718:3,727:3,765:2,640:5,652:4,653:6,719:4,720:3,726:3,698:10,644:3,706:5,734:8,752:6,754:4,738:4,692:4,697:4,757:3,755:4,659:5,646:3}
    if key in [709,710]:storeys=16
    if key in residences:heights[key]=9 if key in (763,764) else 6
    if key in range(780,788):heights[key]=6
    if not storeys:storeys=heights.get(key,rng.choice([3,4,5,5,6]) if campus else (rng.choice([6,6,6,6,7,11,14,17]) if (x<-620 or x>383 or z>287 or z<-352) else 6))
    try:n=min(25,int(float(storeys)))
    except:n=5
    n={764:12,758:4}.get(key,max(1,n))
    if max(d,w)<12:n=min(2,n)
    if key in [715,765]:n=2
    level=3.16 if key in residences or key in range(780,788) else 3.74 if campus else 3.06
    if key in [715,765]:level=6.4
    H=level*n+.35
    data['buildings'].append([round(x,2),round(z,2),round(w,2),round(d,2),name])
    data['footprints'].append(ring)
    if key==761:return bowen(ring)
    if key in customBuildings:return customBuildings[key](ring)
    if key in residences:
        data['dorms'].append([round(x,2),round(z,2),name])
    if key in (716,717):return gardenHouses(718-key,ring)
    general=rng.choice(['#d6bfa4','#d7c3a6','#decbb2','#c4aca0','#dfd2bf','#c9b59f'])
    col=general if not campus else rng.choice(['#b06750','#bd7758','#c88b70','#c3ac92','#dcc7ae','#c59b79','#a7614a'])
    col={640:'#b67158',715:'#cdb89d',652:'#d7ac7e',653:'#dbcdb6',719:'#a9634b',726:'#a45c42',765:'#c3b4a0',735:'#c8aa83',644:'#b56450'}.get(key,col)
    col=paint.get(key,col)
    if key in residences:col=('#cd9977','#d5ad8b','#b86a55','#b9644c','#d8ad83')[key%5]
    if 780<=key<=787 or 862888776<=oid<=862888793:col=('#e5d7b7','#dacda8','#e1d4bd')[key%3]
    if key in (764,758):col='#a95236' if key==764 else '#ccbaa0'
    group((name or ('教学与生活组团' if campus else '周边建筑'))+' · '+str(oid),zone,'wall')
    ext(col,ring,H,top='#8e8a80')
    if len(ring)>3:
        roofRing=[(x+(a-x)*1.01,z+(b-z)*1.01) for a,b in ring]
        ext('#e1d1b7',roofRing,.32,H-.16,top='#9b968a')
        ext('#938372',ring,.78,0)
    style=key in [640,715,653,719,726,652,727,735,764,644,765]
    # Roof ridges follow the longest edge on standard masonry blocks.
    if len(ring)<=6 and min(w,d)>8 and max(w,d)>16 and (key in (726,719,735,640) or (n<8 and rng.random()<.54)):
        r=ring
        a,b=max(zip(r,r[1:]+r[:1]),key=lambda ab:math.dist(*ab))
        L=math.dist(a,b);dx=(b[0]-a[0])/L;dz=(b[1]-a[1])/L
        D=min(w,d,abs(ringArea(r))/L)
        def pp(uu,vv,y):return x+dx*uu-dz*vv,H+y,z+dz*uu+dx*vv
        tile=rng.choice(['#65564c','#8d5744','#485154','#5d6367','#97563f']) if key not in (726,719,735,640) else '#4d565b'
        q1,q2,q3,q4=[pp(a*(L/2+.32),b*(D/2+.46),.28) for a,b in [(-1,-1),(-1,1),(1,1),(1,-1)]]
        ridge=(min(3.6,D*.2))
        a,b=[pp(s*(L/2-D*.24),0,ridge) for s in [-1,1]]
        for quad in [[q1,q2,a],[q2,q3,b,a],[q3,q4,b],[q4,q1,a,b]]:poly(tile,quad)
        beam('#55504a',a,b,.12,n=5)
        if campus:pitchTrim([q1,q2,q3,q4],[a,b])
    elif min(w,d)>13:
        rooftop=[]
        for i in range(min(4,int(w/11))):
            u=x+(i-1)*5;v=z+rng.uniform(-.16,.16)*d
            if all(within(u+du,v+dv,ring) for du in (-1.92,1.92) for dv in (-1.92,1.92)):
                rooftop.append((u,v))
                box('#b9b2a4',u,H+.97,v,3.26,1.72,3.32)
                box('#7c7e77',u,H+1.91,v,3.46,.23,3.5)
                if i==1:upright('#a4a193',u,H+1.97,v,.083,3.9,5)
        if campus:surveyParapet(ring,H+.16,rooftop,key)
    elif campus and min(w,d)>6:
        surveyParapet(ring,H+.16,[],key)
    spans=list(zip(ring,ring[1:]+ring[:1]))
    south=max(spans,key=lambda ab:(ab[0][0]-ab[1][0])*.86+abs(ab[0][0]-ab[1][0])*.14)
    for a,b in spans:
        L=math.dist(a,b)
        if L<.01:continue
        ux=(b[0]-a[0])/L;uz=(b[1]-a[1])/L
        lineHit(a[0],a[1],b[0],b[1],.18,H)
        if key==764 and (a,b)==south:
            westEight(Front((a[0]+b[0])/2,(a[1]+b[1])/2,atan2(uz,-ux)),L,H)
            group('西八 · 北面与侧墙',lifeZone,'wall')
            continue
        if L<3.18:continue
        def facade(color,u,y,ww,hh,depth):
            def v(ds,dh):return a[0]+ux*(u+ds)+uz*depth,y+dh,a[1]+uz*(u+ds)-ux*depth
            poly(color,[v(-ww/2,-hh/2),v(-ww/2,hh/2),v(ww/2,hh/2),v(ww/2,-hh/2)])
        bays=max(1,round((L-1)/(3.52 if campus else 4.08)))
        span=(L-1)/bays
        win=min(2.5,span*.63)
        if style:
            for k in range(bays+1):facade('#ebdebf',.5+k*span,H*.5,.25,H-.6,.045)
        for j in range(n):
            height=.23+level*(j+.54)
            if campus or j%3==0:facade('#d7c2a5',L/2,level*(j+1),L,.155,.07)
            for i in range(bays):
                u=.5+(i+.5)*span
                if j==0 and (a,b)==south and abs(u-L/2)<(3 if L>18 else 1.5):continue
                h=level*.56
                glassCol=rng.choice(['#465d68','#4c636e','#354e5b','#687981','#344e59','#536469'])
                facade('#e0d6c3',u,height,win+.21,h+.22,.079)
                facade(glassCol,u,height,win,h,.098)
                if key in residences and L>9:
                    cloth=(13*j+i*7+key)%11
                    if cloth<=8:
                        shade=('#d4c4a7','#88a29e','#b8af9e','#c8b9b2','#b89c85')[cloth%5]
                        drape=win*(.126+.047*(cloth%6))
                        for side in [-1,1]:facade(shade,u+side*(win-drape)*.494,height,drape,h-.088,.103)
                    facade('#ede1cf',u,height-h*.5-.082,win+.295,.132,.19)
                    for off in [.19,.344]:facade('#707a74',u,height-h*.5+off,win+.087,.037,.223)
                    for side in [-1,1]:facade('#858883',u+side*win*.445,height-h*.5+.137,.04,.475,.222)
                if campus or style:
                    facade('#c7c1b2',u,height,.067,h,.119)
                    facade('#c7c1b2',u,height+.24*h,win,.058,.122)
                    if style:
                        facade('#718489',u,height+.38*h,win,.215*h,.129)
                        facade('#e9ddc0',u,height-h*.5-.09,win+.3,.16,.179)
                if (i+2*j+oid)%4==1 and (campus or key<800):
                    facade('#b3aa97',u+win*.29,height-h*.5-.4,.8,.48,.135)
                    facade('#888378',u+win*.29,height-h*.5-.4,.56,.32,.148)
                    if key in residences and j and L>9:
                        center=u+win*.29
                        ac=Front(a[0]+ux*center,a[1]+uz*center,atan2(uz,-ux))
                        yy=height-h*.5-.424
                        ac.b('#dbd4c2',0,yy,.255,.82,.484,.45)
                        ac.b('#787c74',.09,yy,.487,.523,.351,.019)
                        for off in [-1,0,1]:ac.b('#c1bdac',.09,yy+.084*off,.506,.554,.03,.026)
        if (a,b)==south and L>6:
            angle=atan2(-uz,ux)
            facade('#52443b',L*.5,1.66,4.35,3.32,.11)
            for ss in [-1,1]:facade('#46666b',L*.5+ss*.99,1.63,1.87,3.09,.154)
            tx,tz=(a[0]+b[0])/2,(a[1]+b[1])/2
            box('#e1d4bd',tx+uz*.81,3.29,tz-ux*.81,5.96,.31,1.95,angle)
            if key in residences:
                buildingPorch(Front(tx,tz,atan2(uz,-ux)),key,n,name)
            elif name and campus:
                box('#374b4c',tx+uz*1.8,3.28,tz-ux*1.8,5.91,.68,.12,angle)
                label(name,tx+uz*1.88,3.28,tz-ux*1.88,5.51,.485,'#ffecb1',atan2(uz,-ux))
def famous():
    firstHall(-227,-90)
    archiveFront()
    diningWest()
    public('wenyuan','文苑楼',160,-144,46,16,10,'tower',False,'#a45642')
    group('文苑楼 · 竖向石材与连拱',east,'wall')
    for k in [-1,1]:
        xx=160+k*20
        box('#934938',xx,20.48,-155.7,6.23,41.0,21.12)
        for j in range(10):
            for za in [-147,-151,-155,-159,-163]:
                box('#dfd2b5',160+k*23.18,2.2+4.12*j,za,.15,2.46,2.45)
                box('#4e6572',160+k*23.27,2.2+4.12*j,za,.07,2.3,2.23)
                box('#dbd3c2',160+k*23.31,2.2+4.12*j,za,.06,2.34,.078)
        for j in range(10):
            yy=2.18+j*4.1
            window(xx,yy,-144.52,3.12,2.53,1,True)
        for j in range(1,10):
            for i in range(1,5):
                xx=160+k*(i*3.577-1.553)
                box('#dfd7c7',xx,j*4.12+.58,-143.61,.96,.54,.48)
                box('#a19c92',xx,j*4.12+.58,-143.35,.62,.33,.05)
        for xx in [160+k*17.15,160+k*22.77]:
            box('#d1b797',xx,20.3,-143.78,.42,40.66,.47)
        box('#e1c19b',160+k*4.39,2.19,-142.91,.72,4.38,.99)
    for x0 in [140,180]:
        for j in range(2):
            for f in (-1,1):box('#dcd4c6',x0+f*1.71,41.98,-151+j*6,1.52,1.34,1.52)
    # The east plaza's two paths and pen-and-clock sculpture.
    group('上序书声 · 笔架钟',east)
    xx,zz=186,-116
    upright('#958574',xx,.09,zz,1.54,.28,24);hit(xx,zz,2.72,2.72)
    for k in [-1,0,1]:
        beam('#707b7a',(xx+k*.5,.3,zz),(xx+k*1.59,5.54-abs(k),zz),.145,.1,10)
        beam('#b48951',(xx+k*1.59,5.54-abs(k),zz),(xx+k*1.77,6.48-abs(k),zz),.18,.012,10)
    beam('#6b6558',(xx,4.56,zz-.12),(xx,4.56,zz+.17),1,1,32)
    beam('#fff5d4',(xx,4.56,zz+.17),(xx,4.56,zz+.205),.91,.91,32)
    for k in range(12):
        box('#253a3e',xx+.78*sin(k*pi/6),4.56+.78*cos(k*pi/6),zz+.224,.05,.1,.034)
    for k,len1 in [(2,.66),(10,.52)]:beam('#33332c',(xx,4.56,zz+.25),(xx+len1*sin(k*pi/6),4.56+len1*cos(k*pi/6),zz+.25),.044)
    public('theatre','霞棐剧院',86,148,32,16,3,'modern',False,'#a14837')
    group('艺术教育中心 · 舞台塔',east,'wall')
    box('#993d31',86,9.26,120.28,35.78,18.52,23.34)
    data['buildings'].append([86,120.28,36,23,'艺术教育中心'])
    hit(86,120.28,35.8,23.34)
    for j in range(16):
        box('#bb654b',69.5+2.2*j,9.3,108.68,.36,18.7,.4)
        box('#c88766',69.5+2.2*j,16.2,131.96,.37,4.58,.46)
    box('#7a7060',86,18.72,120.28,36.25,.44,23)
    for s in [-1,1]:
        box('#9c4237',86+s*14,6.15,148.28,4.12,12.3,1.52)
        for j in range(5):box('#c78160',86+s*(12.49+j*.76),6.15,148.22,.31,12.33,.89)
    for a in range(7):box('#d8c8ac',86,4.78+a*.31,148.6,10.25,.076,1.04)
def addBlocks():
    for oid,title,n,t,r in survey['buildings']:
        if 862888794<=oid<=862888822 or 861234760<=oid<=861234762:continue
        if 862888776<=oid<=862888793:n=6
        if oid==863132765:
            gymnasium(r)
            continue
        if oid in [863132000+k for k in [721,722,723,724,725,728,771,772,776,698,654,655,774,775,777,778,656,657,658,660]]+[929693665]:continue
        footprint(oid,title,n,t,r)
    # Additional approximate massing for parts of the surrounding neighborhood absent from the survey.
    for k,(x,z,w,d,h) in enumerate([(-412,-119,42,24,9),(-474,-104,30,38,2),(-375,-281,44,17,6),(-143,-237,28,21,5),(-168,-285,39,14,5),(-549,227,45,19,6),(-540,267,51,19,5),(-470,220,45,15,5),(-565,310,59,15,3),(-543,-55,54,14,5),(-118,1,25,17,4),(-25,208,7,16,2),(48,26,21,33,3),(48,132,45,16,5),(38,190,27,33,5),(79,233,44,14,5),(135,298,62,13,6),(145,342,68,16,7),(96,378,70,16,6),(-531,420,69,19,12),(-570,454,66,16,8)]):
        if x< -420 or (x>0 and 70<z<256):continue
        if any(abs(X-x)<(W+w)/2+1 and abs(Z-z)<(D+d)/2+1 for X,Z,W,D,_ in data['buildings']):continue
        footprint(900000+k,'',h,'yes',[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]])
