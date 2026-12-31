"""School paths, sport fields, carriageways and sidewalks. Coordinates in m, lengthwise along Guilin Rd."""
from math import hypot
def strip(c,p,q,w,y,shift=0,over=0):
    x,z=p;u,v=q;L=hypot(u-x,v-z);dx=(u-x)/L;dz=(v-z)/L
    poly(c,[(x+dx*j+dz*(shift+k),y,z+dz*j-dx*(shift+k)) for j,k in [(-over,-w/2),(L+over,-w/2),(L+over,w/2),(-over,w/2)]])
def pave(points,w=6,c='#b8b5a8',y=.022,edges=True):
    data['ways'].append([w,points])
    for a,b in zip(points,points[1:]):
        strip(c,a,b,w,y,0,.16)
        if edges:
            for s in [-1,1]:strip('#ded4c0',a,b,.165,y+.004,s*w*.494,.075)
def paths():
    group('底图 · 植被与土壤',terrain,'grass')
    # Excavate the channel. No terrain panel passes across the water.
    for l,r,top,bottom in [(-1900,19,-1900,1900),(33,1900,-1900,1900),(19,33,-1900,-207),(19,33,248,1900)]:
        flat('#7e9758',(l+r)/2,(top+bottom)/2,r-l,bottom-top,-.08)
    group('校内道路与广场',terrain,'road')
    for x,z,w,d,title in data['buildings']:
        if w>3 and not (x>19 and x-w*.5<34.99 and -210<z<250):flat('#b9b3a2',x,z,w+2.8,d+3.6,.002)
    def path(*pts,w=6.4,col='#a7a59b'):
        pave(list(pts),w,col)
    path((-613,-76),(-451,-76),w=7.28,col='#898e89')
    path((-452,-98),(-401,-98),(-340,-98),w=4.86,col='#525359')
    path((-339,-73.4),(-301,-73),(-149,-73),(-107,-80),(-19,-85),(19,-85),(65,-87),(200,-81),(301,-81),w=7.28,col='#898e89')
    path((-584,-37),(-495,-38),(-453,-39))
    path((-603,80),(-546,79),(-439,82),(-342,82))
    path((-608,181),(-464,186),(-444,151),(-329,151),w=5.2)
    for x,z,a,b in [(-598,-128,-598,180),(-534,2,-534,-50),(-498,11,-498,-74),(-452,-124,-452,-68),(-452,-38,-452,147),(-493,54,-492,185),(-436,8,-436,151),(-400,15,-400,114),(-339,110,-339,-153),(-359,-151,-357,-247),(-326,-148,-328,-284),(-276,-155,-272,-231),(-191.65,-140,-193,-233),(-109,91,-110,-310),(-30,-148,-30,-125),(-185.5,-71,-185.5,100),(-286,-69,-286,100),(-480,-172,-480,-124),(-349,83,-328,82)]:
        path((x,z),(a,b),w=5.5)
    path((-431,-149),(-278,-155),(-274.4,-145),(-274.1,-131.55))
    path((-437,-174),(-279,-175),(-106,-173),(-28,-175),w=4.5)
    path((-442,-218),(-256,-214),(-111,-218))
    path((-378,-269),(-246,-272),(-103,-272))
    path((-361,-306),(-330,-306),(-316,-311),(-210,-307),(-196,-311),(-194,-345))
    path((-602,7),(-484,9),(-440,12),(-339,12),w=6)
    path((-486,93),(-353,97),(-282,101),(-104,98),(-20,104))
    path((-106,-42),(-36,-42),(-35,-71))
    path((-104,18),(-23,17),(-20,16))
    path((-100,57),(-50,56),(-50,22),w=4.8)
    path((-185.5,-39),(-110,-41))
    path((-104,-90),(-105,-73),w=3)
    for x,z,w,d in [(-227,-82,57,18),(-145,-73,27,8),(-306,-73,26,7),(-415,11,53,11),(86,156,48,12),(160,-139,50,11),(-32,-85,26,27),(40,-85,14,23),(-223,-130,78,5)]:
        flat('#d5cbbb',x,z,w,d,.019)
        data['roads'].append([x,z,w,d])
    path((39,-129),(86,-135),(86,-191),(101,-190),(211,-190),(288,-189))
    path((82,-189),(78,-152),(69,-90))
    path((194,-188),(191,-92),(191,-77),w=5)
    path((205,-132),(74,-142),w=4.5)
    path((300,-92),(304,-63),(339,-56),(355,-48))
    path((38,-57),(66,-85),(170,-73),(191,-76),w=4)
    path((38,-65),(35.52,6),(35.42,45),(37,111),(60,220),(80,242),w=3.26)
    path((38,-41),(170,-32),w=4)
    path((188,-67),(178,-20),(170,34),(219,42),(286,49),w=4.7)
    path((39,39),(96,40),(170,46),(206,46),(209,32),w=5.4)
    path((39,105),(167,114),(296,118),w=4)
    path((169,45),(162,103),(162,170),w=6)
    path((37,164),(187,178),(293,190),w=5)
    path((228,42),(211,173),w=4)
    path((298,46),(292,107),(281,197),w=4)
    path((246,-83),(244,-36),(328,-23),w=4.5)
    path((330,-34),(329,15),(286,18))
    path((160,-136),(158,-122),(131,-90),w=3.1,col='#dbccb4')
    path((158,-122),(181,-92),w=3.1,col='#dbccb4')
    for i in range(1):
        for k in range(2):
            x=-419+108*i;z=48+26*k
            flat('#7e8476',x,z,33,23,.023)
            flat('#598374',x,z,28,15,.028)
            for s in [-1,1]:
                flat('#a55844',x+11*s,z,6,5,.031)
                flat(white,x+14*s,z,.1,15,.035);flat(white,x,z+s*7.5,28,.10,.035)
                upright(steel,x+15*s,.02,z,.095,3.5)
                box('#e2e5d9',x+s*13.5,3.43,z,.112,.83,1.7)
                beam(steel,(x+15*s,2.6,z),(x+13.5*s,3.4,z),.08)
                for j in range(12):
                    def pt(k):return x+13*s+.245*cos(k*pi/6),3.05,z+.245*sin(k*pi/6)
                    beam('#b34b29',pt(j),pt(j+1),.021,n=4)
            flat(white,x,z,.11,15,.036)
def express():
    group('市政道路 · 车道与标线',terrain,'paving')
    def arterial(name,pts,w,side,lines):
        data['ways'].append([w+side*2,pts])
        for a,b in zip(pts,pts[1:]):
            L=math.dist(a,b)
            strip('#b8b2a5',a,b,w+side*2,.028,0,.56)
            strip('#636964',a,b,w,.036,0,.47)
            for sign in (-1,1):
                strip('#dbceac',a,b,.31,.044,sign*w*.5)
                strip('#eeeece',a,b,.156,.047,sign*(w*.5-.59))
                strip('#e2ac46',a,b,.126,.051,sign*.161)
                for frac in lines:
                    for j in range(0,int(L-2),8):
                        p,q=[tuple(a[i]+(b[i]-a[i])*t/L for i in (0,1)) for t in [j,j+3]]
                        strip('#f4f0db',p,q,.152,.051,sign*w*frac)
    arterial('虹漕南路',[(-635,-375),(-627,-218),(-621,83),(-614,362),(-610,479)],16,3.5,[.245])
    arterial('钦州南路',[(-805,384),(-614,361),(-225,313),(-8,284),(22,277),(114,257),(437,188),(598,155)],18,4,[.245])
    arterial('冠生园路',[(0,-219),(139,-202),(236,-200),(525,-196)],13,3.3,[.245])
    arterial('桂林路',[(0,-788),(0,472)],21,8.52,[.166,.323])
    for zz in [-219,-85,284]:
        flat('#656863',0,zz,21,27,.057)
        for s in (-1,1):
            z=zz+11*s if zz!=-85 else zz+6.37*s
            for j in range(-11,12):flat('#eceada',j*.907,z,.482,4.547 if zz==-85 else 5.82,.076)
            flat('#eeeeea',s*5.04,z+s*3.5,9.94,.39,.077)
            signal(s*11.74,z+s*5.71,s)
            data["signals"].append([s*11.74,z+s*5.71,s])
    # Pedestrian markings across the curbs and four-direction road names.
    for x,z,text,ang in [(12.1,-69,'桂林路',pi),(-12.1,-102,'桂林路',0),(12.2,-230,'冠生园路',-pi/2),(-11.6,272,'钦州南路',0),(-605,350,'虹漕南路',0)]:
        upright('#59645d',x,.01,z,.083,3.179)
        box('#f1eedf',x,3.53,z,3.52,.72,.12,ang)
        box('#166353',x,3.53,z,3.46,.66,.124,ang)
        for a in [ang,ang+pi]:
            label(text,x+.081*sin(a),3.55,z+.081*cos(a),3,.43,'#fcfaf2',a)
        # The pole ends below the lettering on the double-sided street blade.
        box('#6b7774',x,3.148,z,1.107,.052,.171,ang)
        hit(x,z,.19,.19,4.1)
    group('河道 · 漕河泾港',terrain)
    river=[(-811,-338),(-658,-342),(-571,-344),(-479,-352),(-411,-346),(-312,-352),(-208,-357),(-66,-382),(-15,-388),(15,-397),(94,-419),(244,-421),(598,-369)]
    data['river']=river
    for i,(a,b) in enumerate(zip(river,river[1:])):
        strip('#557e76',a,b,12,.01,0,.5)
        for side in (-1,1):strip('#aca692',a,b,1.25,.012,side*6.49,.17)
        # Leave both bridge footways and the carriageway open. Stop the
        # collision volume at the stone parapet rather than at the bank.
        if i==7:lineHit(*a,-18.983,-387.53,9,1)
        elif i==9:lineHit(18.983,-398.113,*b,9,1)
        elif i!=8:lineHit(*a,*b,9,1)
    for side in [-1,1]:
        frontGate(side*19,-85,side)
        group('桂林路 · 校园围墙',streetZone)
        portions=[(-207,-199),(-172,-131.5),(-54.731,-38),(11,76)] if side<0 else []
        for a,b in portions:
            data['boundaryWalls'].append([side*19.46,a,b])
            x=side*19.46
            if a==11:
                box('#c56c59',x,1.303,(a+b)/2,.412,2.46,b-a)
                box('#e8c5a9',x,2.564,(a+b)/2,.494,.124,b-a)
                hit(x,(a+b)/2,.421,b-a,2.585)
                for j in range(11,76,4):box('#ba5c47',x,1.328,j,.557,2.565,.427)
                continue
            box('#82695b',x,.38,(a+b)/2,.58,.76,b-a)
            box('#ded4c4',x,.79,(a+b)/2,.72,.14,b-a)
            hit(x,(a+b)/2,.54,b-a,2.41)
            for yy in [.95,2,2.21]:box('#273c3b',x,yy,(a+b)/2,.068,.068,b-a)
            for j in range(round((b-a)/.213)):
                box('#2c3b37',x,1.56,a+j*.213,.041,1.48,.043)
            for zz in range(math.ceil(a),math.ceil(b),4):
                box('#936955',x,1.23,zz,.62,2.46,.65)
                box('#cfc7ae',x,2.44,zz,.77,.14,.77)
        group('桂林路 · 共享单车',streetZone)
        for z in ([-112,-58,-45,43,126] if side<0 else [-136,-115,-47,15,139]):
            bikes(side*13.24,z-.349,6,side)
            data["bikeRacks"].append([side*13.24,z,side])
            for i in [-1,1]:
                flat('#efebcd',side*13.24+i*1.19,z,.073,5.91,.068)
                flat('#efebcd',side*13.24,z+i*2.955,2.45,.072,.068)
        group('桂林路 · 行道灯',streetZone)
        for z in range(-229,359,28):
            if -200<z<62:continue  # detailed curved lamps at the main crossing
            if min(abs(z-s) for s in [-219,-85,284,-154,-14,88,166])<10:continue
            x=side*11.3
            beam('#5b6766',(x,.02,z),(x,8.4,z),.143,.072,8)
            beam('#758280',(x,7.56,z),(x-side*2.61,8.61,z),.078,.043,7)
            box('#e0e0cf',x-side*2.59,8.59,z,1.06,.138,.43)
            hit(x,z,.26,.26,8.43)
    for s,z in [(-1,-154),(-1,166),(1,-14),(1,88)]:
        group('公交 · 上海师大站',streetZone)
        shelter(s*12.81,z,s)
        data['stops'].append([s*12.81,z])
    # The individual car bodies also serve as instanced traffic meshes.
    fleet()
def field(x,z,l,r,westfield):
    def rim(R):
        return [(x+sin(a)*R,z+(l if side else -l)-cos(a)*R*(.857 if westfield and not side else 1)) for side in (0,1) for a in [pi*(j/72-.5+side) for j in range(73)]]
    def rail(R,r,c):
        A,B=rim(R),rim(r)
        for j in range(len(A)):poly(c,[(u,.087,v) for u,v in (A[j-1],B[j-1],B[j],A[j])])
    rail(r+1.3,r,'#c3b9a6')
    for i in range(9):
        rail(r-i*1.12,r-i*1.12-.095,'#fff1d6')
        if i<8:rail(r-i*1.12-.095,r-(i+1)*1.12,'#b95c44' if westfield else '#ae5d4f')
    A=rim(r-9.055)
    for j in range(len(A)):poly('#55946c',[(u,.087,v) for u,v in ((x,z),A[j],A[j-1])])
    L=l+10;W=r-10
    group(('西' if westfield else '东')+'操场 · 草皮与割草纹',west if westfield else east,'grass')
    for j in range(16):flat('#508955' if j%2 else '#61935e',x,z-L+(j+.5)*2*L/16,W*2,2*L/16,.105)
    group(('西' if westfield else '东')+'操场 · 罚球区与门网',west if westfield else east)
    disc(white,x,.132,z,.2,.2,16)
    for s in [-1,1]:
        flat(white,x+s*W,z,.14,2*L,.128);flat(white,x,z+s*L,2*W,.14,.128)
        flat(white,x,z+s*(L-16.5),40.32,.13,.129)
        flat(white,x,z+s*(L-5.5),18.32,.13,.129)
        az=z+s*(L-11)
        disc(white,x,.131,az,.17,.17,18)
        for i in range(48):
            a,b=[(j/48-.5)*1.85 for j in (i,i+1)]
            poly(white,[(x+sin(t)*R,.132,az-s*cos(t)*R) for t,R in [(a,9.084),(a,9.208),(b,9.208),(b,9.084)]])
        for k in (-1,1):
            flat(white,x+k*20.16,z+s*(L-8.25),.13,16.5,.129)
            flat(white,x+k*9.16,z+s*(L-2.75),.13,5.5,.129)
            upright(white,x+k*3.66,.105,z+s*L,.076,2.44)
            hit(x+k*3.66,z+s*L,.16,.16,2.44)
            u=x+k*3.66
            beam(white,(u,2.55,z+s*L),(u,2.55,z+s*(L+.81)),.046)
            beam(white,(u,2.55,z+s*(L+.81)),(u,.143,z+s*(L+2.08)),.044)
            beam(white,(u,.143,z+s*L),(u,.143,z+s*(L+2.08)),.038)
            for j in range(1,16):
                f=j/16;v=z+s*(L+2.08-1.27*f);h=.143+2.4*f
                beam('#eeeacf',(u,h,z+s*L),(u,h,v),.009,n=4)
            for j in range(1,13):
                d=j*.163;h=2.538-min(1,max(0,(d-.81)/1.27))*2.398
                beam('#eeeacf',(u,.147,z+s*(L+d)),(u,h,z+s*(L+d)),.009,n=4)
            xx=x+k*W;zz=z+s*L
            upright('#eee8c7',xx,.119,zz,.024,1.515,8)
            for j in range(3):
                u=xx+k*j*.147;v=zz+s*.058*sin(j*2)
                poly('#d5542f' if j!=1 else '#e68f46',[(u,1.626,v),(u+k*.147,1.628,zz+s*.058*sin((j+1)*2)),
                    (u+k*.147,1.322+.056*(j+1),zz+s*.058*sin((j+1)*2)),(u,1.322+.056*j,v)])
            for i in range(11):
                a,b=[(j/11)*pi/2 for j in (i,i+1)]
                poly(white,[(xx-k*sin(t)*R,.132,zz-s*cos(t)*R) for t,R in [(a,.956),(a,1.066),(b,1.066),(b,.956)]])
        beam(white,(x-3.66,2.55,z+s*L),(x+3.66,2.55,z+s*L),.081)
        beam(white,(x-3.66,.14,z+s*(L+2.08)),(x+3.66,.14,z+s*(L+2.08)),.046)
        for j in range(43):
            u=x+(j-21)*.1663
            beam('#eeeacf',(u,2.522,z+s*L),(u,2.522,z+s*(L+.81)),.009,n=4)
            beam('#eeeacf',(u,2.522,z+s*(L+.81)),(u,.14,z+s*(L+2.08)),.009,n=4)
        for j in range(1,17):
            f=j/16;v=z+s*(L+2.08-1.27*f);h=.143+2.38*f
            beam('#eeeacf',(x-3.65,h,v),(x+3.65,h,v),.01,n=4)
        for j in range(1,5):
            v=z+s*(L+.162*j)
            beam('#eeeacf',(x-3.65,2.52,v),(x+3.65,2.52,v),.009,n=4)
    flat(white,x,z,W*2,.148,.133)
    for j in range(56):
        poly(white,[(x+cos(a)*b,.134,z-sin(a)*b) for t,b in [(j,9.16),(j+1,9.16),(j+1,9.02),(j,9.02)] for a in [tau*t/56]])
    for s in (-1,1):
        for k in [-1,1]:
            xx=x+s*(r+1.69);zz=z+k*l
            upright(steel,xx,.1,zz,.18,15);hit(xx,zz,.46,.46,15)
            for j in range(-2,3):
                for i in (0,1):
                    box(steel,xx,14.96+i*.71,zz+j*.77,.37,.68,.74)
                    box('#eeeedb',xx-s*.211,14.96+i*.71,zz+j*.77,.06,.61,.68)
    if westfield:
        flat(white,x,z-l-(r-4.47)*.857,.27,7.663,.115)
        # 西操场仅保留东直道的主席台，详见 fieldFurniture。
