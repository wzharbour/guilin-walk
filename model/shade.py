"""白墙旧舍前的侧柏、模纹花坛与林荫路街景。"""
def gardenHouses(number,ring):
    # Two narrow three-storey garden buildings, with a small gate canopy and a
    # stone plinth. Door and windows remain aligned with their individual plots.
    group('花坛 · '+str(number)+' 号浅色旧舍',campusZone,'wall')
    p,q=sorted(ring,key=lambda p:p[1])[-2:]
    width=math.dist(p,q)
    depth=abs(ringArea(ring))/width
    a=atan2(p[1]-q[1],q[0]-p[0]) if p[0]<q[0] else atan2(q[1]-p[1],p[0]-q[0])
    f=Front((q[0]+p[0])*.5,(q[1]+p[1])*.5,a)
    def loc(x,z):
        u,_,v=f.pt(x,0,z);return u,v
    ext('#eadcc2',ring,10.917,top='#73736a')
    ext('#968878',ring,.634)
    for p,q in zip(ring,ring[1:]+ring[:1]):
        lineHit(*p,*q,.18,11.027)
    w=width/2+.55;d=depth+.926;h=11.016
    A=(-w,h,.463);B=(w,h,.463);C=(w,h,.463-d);D=(-w,h,.463-d)
    E=(0,h+1.361,.463-w);G=(0,h+1.361,.463-d+w)
    for quad in [[A,B,E],[B,C,G,E],[C,D,G],[D,A,E,G]]:f.f('#444846',quad)
    f.line('#3a413f',[A,B,C,D,A],.099,6)
    f.line('#5c5c55',[A,E,B],.081,6)
    f.line('#5c5c55',[D,G,C],.081,6)
    f.tube('#525750',E,G,.083,n=7)
    f.b('#e0dcca',0,10.97,-depth*.5,2*w,.177,d)
    f.b('#c9bfa8',0,10.771,-depth*.5,2*w-.774,.16,d-.697)
    for s in [-1,1]:
        u=s*(width/2-.16)
        f.tube('#d0c3ae',(u,.114,.11),(u,10.974,.11),.078,n=7)
        for j in range(3):f.tube('#978f80',(u,1.044+j*2.699,.11),(u,1.127+j*2.699,.11),.096,n=8)
    def window(g,x,y):
        g.b('#493c30',x,y,.041,1.29,2.067,.137)
        g.b('#405356',x,y,.113,1.173,1.902,.035)
        g.b('#533f33',x,y,.143,.066,2.032,.052)
        g.b('#553e34',x,y+.397,.162,1.207,.076,.049)
        g.b('#a99884',x,y-1.059,.134,1.443,.083,.316)
        g.b('#cebea6',x,y+1.086,.077,1.387,.145,.196)
    for j in (-1,1):
        for k in range(8):
            for y in (2.143,5.846,9.378):window(Front(*loc(j*width/2,-depth*.5),a+j*pi/2),(k-3.5)*3.85,y)
    door=1.5 if number==1 else -1.453
    for k in ((-1,0,1) if number==1 else (-1,1)):
        x=k*width*(.309 if number==1 else .239)
        window(f,x,5.852);window(f,x,9.375)
        if abs(x-door)>2.175:window(f,x,2.146)
    f.b('#453830',door,1.651,.092,2.313,3.14,.253)
    for j in [-1,1]:
        f.b('#55534a',door+j*.517,1.592,.239,.998,2.883,.122)
        f.b('#343936',door+j*.517,1.974,.308,.811,1.805,.051)
        f.b('#d6c5a1',door+j*.154,1.248,.377,.034,.398,.077)
        f.b('#e4d7c3',door+j*1.224,1.752,.219,.21,3.38,.487)
    f.b('#d1ba9e',door,.135,.672,2.748,.162,1.34)
    for s in (-1,1):
        u=door+s*.519
        for k in range(3):f.b('#60584a',u+(k-1)*.218,1.921,.351,.038,1.78,.056)
        for y in [1.256,1.604,1.948,2.285,2.631]:f.b('#60584a',u,y,.356,.856,.046,.057)
        for i in range(3):
            u=s*(w-1.49+i*.742)
            f.tube('#90392f',(u,11.14+i*i*.052,.51),(u+.746*s,11.14+(i+1)**2*.052,.51),.084,n=6)
            f.f('#e8dfc8',[(u,11.02,.454),(u,11.14+i*i*.052,.51),(u+.746*s,11.14+(i+1)**2*.052,.51),(u+.746*s,11.012,.456)])
    f.f('#693626',[(-w*.43,11.09,.082),(w*.43,11.09,.082),(0,12.476,.082)])
    for s in [-1,1]:f.tube('#ab5940',(0,12.48,.085),(s*w*.43,11.087,.085),.077,n=6)
    for k in range(5):f.b('#3d342e',0,11.147+.136*k,.102,w*(.659-.107*k),.068,.055)
    f.b('#933e33',0,11.138,.508,w*2,.168,.074)
    scrolledPorch(frame(f,door,0))
    if number==2:
        f.disc('#264e45',door,3.045,.451,.289,.029,28)
        f.disc('#ebead9',door,3.045,.475,.247,.038,28)
        f.txt(str(number),door,3.053,.516,.158,.287,'#803530',stretch=True,depth=.009)
    else:
        u=-width*.158
        f.disc('#274d40',u,6.488,.124,.337,.028,28)
        f.disc('#ede7d1',u,6.488,.148,.29,.038,28)
        f.txt('1',u,6.489,.187,.127,.36,'#893c34',stretch=True,depth=.016)
        # Garden-side downpipes, clips and branches under the gently rising eaves.
        for s in (-1,1):
            u=s*(width*.5-.16)
            f.tube('#d8ceb8',(u,10.31,.108),(u+s*.214,10.885,.432),.074,n=7)
            for i in (3.425,7.177,9.993):
                f.tube('#938571',(u,i,.117),(u,i+.064,.117),.094,n=8)
        f.tube('#625348',(-width*.5,3.592,.111),(-.25,3.621,.118),.022,n=4)
        f.b('#817968',-.245,3.643,.103,.218,.131,.167)
        palm(*loc(3.632,2.344),5.84,741)
        squareLamp(*loc(-2.93,3.84),.142,4.16)
    group()
def whiteHouseWalk():
    reserve(-69,-5,-26,28)
    group('浅色旧舍 · 斑马线与步道',campusZone,'path')
    flat('#454850',-65,17.686,84,6.718,.057)
    for j in range(-4,5):flat('#e5e6d9',-51.466,17.626+j*.728,3.849,.366,.077)
    flat('#d3af53',-65,14.502,83.39,.104,.088)
    for k in range(13):flat('#a57543' if k%2 else '#323636',-53.761,14.664+k*.496,.282,.488,.082)
    for q in (-1,1):
        z=17.684+q*4.251
        for u,w in ([(-80,53),(-37.25,26.47)] if q>0 else [(-65,82)]):
            box('#96b9ae',u,.067,z,w,.182,1.801)
            for j in range(round(w/1.48)):
                width=w/round(w/1.48)
                box('#d2cfc1',u-w*.5+(j+.5)*width,.123,z-q*.911,width-.012,.146,.176)
    flat('#98948b',-51.251,11.471,3.541,4.176,.071)
    flat('#98948b',-33.098,10.429,3.284,6.657,.071)
    streetDrain(-49.166,14.679,0,.073)
    manhole(-36.571,18.771,.073)
    for i,(u,v,scale) in enumerate([(-58.77,10.313,1.09),(-62.597,5.895,1.143),(-30.417,9.876,1.063),(-43.226,4.719,1.35),(-46.461,24.725,1.07),(-35.257,24.64,1.197),(-64.515,24.14,1.07),(-81.4,10.82,1.04),(-89.641,10.58,1.09)]):
        plant4(u,v,'香樟',scale)
    group()

def bikeMark(x,z,s,y=.082):
    f=Front(x,z,0 if s>0 else pi,y)
    paint='#d6b556'
    for k in [-1,1]:
        pt=[(.285*cos(i*pi/10)+k*.533,0,.386*sin(i*pi/10)+.202) for i in range(21)]
        f.line(paint,pt,.028,4)
    f.line(paint,[(-.527,0,.212),(-.297,0,-.26),(.32,0,-.26),(.068,0,.221),(-.527,0,.212)],.032,4)
    f.line(paint,[(.544,0,.206),(.21,0,-.516),(.42,0,-.522)],.033,4)
    f.line(paint,[(.072,0,.204),(-.392,0,-.478),(-.206,0,-.478)],.035,4)
def underTrees():
    x=-109.7
    reserve(-120.067,-273,-99.341,-83.787)
    r=Random(2657)
    group('香樟林荫路 · 柏油与薄荷绿步道',campusZone,'path')
    flat('#494b51',x,-177.661,8.257,187.992,.058)
    cross=[-272,-217.68,-173.4,-150.08,-80.105]
    for j in range(43):
        z=-267+j*4.317
        if min(abs(z-t) for t in cross)<4.727:continue
        flat('#deb456',x,z,.116,1.698,.079)
    for j in [-222.983,-161.141,-155.47,-86.669]:
        for i in range(-5,6):
            flat('#e1e0ce',x+i*.728,j,.38,2.824,.087)
    for s in (-1,1):
        for start,end in zip(cross,cross[1:]):
            a=start+4.247;b=end-4.247
            length=b-a
            box('#92bab0',x+s*5.144,.038,(a+b)*.5,2.012,.218,length)
            # Rounded corners at junctions and short yellow edge stripes.
            for t,kk in [(a,-1),(b,1)]:
                cx=x+s*5.296;cz=t-kk*.986
                for i in range(8):
                    def corner(j,r):return (cx-s*r*cos(j*pi/16),.151,cz+kk*r*sin(j*pi/16))
                    p,q=corner(i,1.149),corner(i+1,1.149)
                    beam('#c9c7bc',p,q,.096,.093,n=5)
                    beam('#d1aa51',corner(i,1.424),corner(i+1,1.424),.043,.043,n=4)
            n=round((length-2)/1.39);piece=(length-2)/n
            for j in range(n):
                zz=a+1+(j+.5)*piece
                box('#c9c8bb',x+s*4.144,.119,zz,.172,.184,piece-.013)
                if j%9==4:streetDrain(x+s*3.893,zz,pi/2,.067)
            flat('#cfaa55',x+s*3.863,(a+b)*.5,.081,length-2,.081)
            if length>12:
                manhole(x+2.697*s,(a+b)*.5+1.139*s,.073)
                bikeMark(x+2.242*s,(a+b)*.5-3.779*s,s)
    for z,w in [(-217.55,6.14),(-173.7,4.485),(-150.08,6.66)]:
        flat('#484b4f',x-8.611,z,9.111,w,.051)
        if z>-180:flat('#47494d',x+8.457,z,8.955,w,.053)
    group('香樟林荫路 · 枝桠与灯杆',campusZone,'metal')
    for s in (-1,1):
        for j,z in enumerate([-262,-252,-243,-234,-225,-211,-201,-192,-182,-164,-147,-138,-129,-120,-111,-102,-93,-86.67]):
            xx=x+s*(6.814+r.uniform(-.18,.178))
            if s<0 and -205.1<z<-179.85:continue
            if -154<z<-117:
                if j%3==2:squareLamp(x+s*4.615,z+2.131,pi if s<0 else 0,4.247)
                continue
            plant4(xx,z+(r.uniform(.6,1.291) if s<0 else -.314),'香樟',r.uniform(1.059,1.209))
            if j%3==2:squareLamp(x+s*4.615,z+2.131,pi if s<0 else 0,4.247)
    group('香樟林荫路 · 道路停车带与车位线',campusZone,'metal')
    for j,z in enumerate([-250.743,-241.323,-136.59,-130.581,-109.36,-103.314]):
        xx=x+2.836
        for s in [-1,1]:
            flat('#dbdace',xx,z+s*2.768,2.042,.093,.083)
            flat('#d6d6ca',xx-1.009,z+s*2.391,.086,.784,.083)
        if j!=3:car(xx,z,1,[1,6,0,7,5,0][j],.069)
    # Independent wayfinding supports with a cream top and a jade lower face.
    for z in [-145.026,-89.366,-222.956]:
        xx=x-5.47
        f=Front(xx,z,-.29)
        f.b('#76766c',0,.957,0,.942,1.909,.243)
        f.b('#e3dec8',0,1.446,.164,.917,.923,.123)
        f.b('#13524a',0,.597,.164,.916,.766,.116)
        f.txt('上海师范大学',0,1.685,.24,.853,.153,'#26463c',script=True,stretch=True)
        for j,t in enumerate(['博文楼','第一教学大楼','桂林路校门']):
            f.txt(t,.074,.831-j*.219,.248,.559,.132,'#e3e8dc',stretch=True)
        for k,t in enumerate(['↑','←','→']):f.txt(t,-.339,.832-k*.219,.248,.105,.107,'#f8e7b7',stretch=True)
        f.block(0,0,.92,.292,1.946)
    group()
    roadPlate(-114.448,-85.437,angle=0)
    lens('shade','冬阳 · 香樟林荫路',(-110.454,1.657,-98.76),(-109.837,5.214,-126.546),'树冠在路面上方交叠，透过细叶的阳光落在黄色虚线上')
