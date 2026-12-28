"""桂林路两岸。桥东望西，校名、邮政网点、闸机、红楼和沿街配楼均按现场照片重绘。"""
bankZone='27 · 桂林路、河桥与两岸'
def stoneGateway(f):
    group('西部校门 · 通高花岗岩门框',portalZone,'stone')
    cream='#d7c3a4';edge='#e4cfad';under='#9a8b78'
    def slab(u,y,w,h,v,dep,n,m):
        f.b(under,u,y,v,w,h,dep)
        for i in range(n):
            for j in range(m):
                f.b(['#d8c4a7','#d9c6a9','#ddcaac','#d7c4a8','#dbc9ab'][(i*5+j*3+(i+1)*(j+7))%5],
                  u+w*((i+.5)/n-.5),y+h*((j+.5)/m-.5),v+dep/2+.008,w/n-.014,h/m-.013,.022)
    slab(0,9.213,30.22,1.587,0,3.487,23,3)
    f.b('#e7d8be',0,10.037,.007,30.283,.094,3.577)
    f.b('#aa9579',0,8.415,.276,30.179,.074,3.074)
    f.b('#b9aa92',0,7.295,-.494,13.914,2.252,2.178)
    f.b('#675d50',0,8.294,.751,14.121,.216,.673)
    f.b('#dfd0b6',0,6.271,.692,13.42,.179,.648)
    f.b('#aba08b',0,6.174,.674,13.45,.054,.682)
    for j,ch in enumerate('上海师范大学'):
        u=(j-2.5)*1.342
        f.b('#a89b84',u,7.299,.645,1.258,1.279,.084)
        f.b('#181f20',u,7.302,.714,1.155,1.177,.085)
        f.txt(ch,u,7.30,.812,.84,.899,'#ddc598',depth=.077,script=True)
    for s in (-1,1):
        # Recessed diamond points set against dark openings. A half-step at
        # the top and bottom makes the silhouette read against the lintel.
        u=10.82*s
        slab(14.646*s,4.202,.932,8.405,0,3.397,1,11)
        slab(7.145*s,4.197,.672,8.394,-.025,2.988,1,11)
        f.b('#463f37',u,4.365,-.706,6.74,8.198,1.795)
        f.b('#ded8c9',u,4.333,-1.646,6.63,8.183,.15)
        f.block(s*10.952,0,8.155,3.197,10.1)
        f.b('#c2b296',u,.423,.26,6.768,.856,2.843)
        group('西门 · 折面白花格 '+str(s),portalZone,'main')
        for j in range(10):
            for i in range(10):
                cx=u+(i-4.5)*.672;cy=1.163+j*.761
                a=.331;b=.374
                def point(du,dy,v):return f.pt(cx+du,cy+dy,v)
                corners=[point(-a,b,1.017),point(a,b,1.017),point(a,-b,.978),point(-a,-b,.978)]
                tip=point(0,-.047,1.385)
                for k,tone in enumerate(['#e9e8da','#cbcbbe','#7c807b','#fffdef']):
                    poly(tone,[corners[k],corners[(k+1)%4],tip])
                # Deep notch visible at the base of each tile.
                poly('#474645',[corners[2],corners[3],point(0,-.287,1.184)])
        group('西门 · 石材门柱与拉门',portalZone,'stone')
        slab(s*4.649,4.14,.862,8.271,-.135,2.253,1,9)
        f.block(s*4.649,-.135,.9,2.291,8.382)
        f.b('#8d8070',s*4.649,.369,-.113,.918,.723,2.26)
        f.b('#e4d4b9',s*5.921,6.189,0,1.856,.153,2.395)
        # Folded stainless steel fence, leaving all three routes open.
        for k in range(5):
            t=s*(4.144-k*.158)
            for v in (-.313,.313):
                f.b('#acb5af',t,.755,v,.049,1.285,.051)
                f.b('#cad0c9',t,1.407,v,.079,.079,.084)
                if k:
                    for j in (-1,1):f.tube('#7a817d',(t,.719+j*.536,v),(t+s*.157,.719-j*.536,v),.021,n=4)
            f.b('#939c98',t,1.39,0,.052,.065,.651)
        f.block(s*3.821,0,.819,.714,1.443)
        for k in range(4):
            u1=s*(8.67+k*1.9)
            f.tube('#7a7770',(u1,.03,2.139),(u1,.841,2.139),.074,n=8)
            f.tube('#dad7c6',(u1,.647,2.139),(u1,.716,2.139),.08,n=8)
            f.block(u1,2.139,.158,.158,.86)
        f.b('#8a6d59',u,.336,1.537,6.248,.539,1.021)
        f.b('#b59c86',u,.624,1.537,6.293,.092,1.104)
        f.block(u,1.537,6.3,1.046,1.32)
        for k in range(14):shrub(*pos2(f,u+(k-6.5)*.419,1.562),.536,k,.519,1.096)
        f.b('#514e43',s*2.739,6.16,-.31,.624,.083,.596)
        f.b('#f3e7c6',s*2.739,6.109,-.31,.53,.031,.529)
    f.b('#1c583c',4.65,3.154,1.037,.523,.292,.059)
    f.txt('100',4.65,3.158,1.075,.398,.163,'#f6f0cd',stretch=True)
    f.b('#ece5d4',4.646,2.164,1.032,.584,.771,.059)
    f.txt('桂林路',4.646,2.289,1.082,.469,.13,'#25423c')
    f.txt('100号',4.646,2.063,1.082,.42,.132,'#365349')
    f.tube('#67645b',(4.063,.025,1.542),(4.063,2.936,1.542),.046,n=7)
    for j in range(2):
        y=2.169+.766*j
        f.disc('#ab352c',4.063,y,1.609,.354,.052,28)
        f.disc('#f8f2e1',4.063,y,1.646,.291,.036,28)
        if j:f.txt('5',4.063,y,1.678,.28,.427,'#26201e')
        else:
            f.b('#383833',4.063,y,1.678,.363,.115,.018)
            f.b('#383833',4.063,y+.09,1.678,.242,.108,.018)
            for u in [3.946,4.18]:f.disc('#282c2a',u,y-.063,1.697,.046,.021,9)
            f.tube('#af3528',(3.83,y+.239,1.713),(4.292,y-.239,1.713),.038,n=5)
    f.block(4.063,1.542,.132,.132,3.31)
    for j in range(4):
        u=-1.465+j*.504
        f.b('#555b58',u,.069,1.821,.069,.128,2.106)
    f.b('#ece9d9',0,.071,2.677,14.696,.021,2.116)
    for j in range(17):f.b('#565756',(j-8)*.881,.092,2.677,.451,.019,2.12)

def postOffice():
    group('桂林路 100 号 · 门侧邮局',bankZone,'brick')
    f=Front(-19.43,-62.36,pi/2)
    w,d=15.258,8.47
    regBox(frame(f,0,-d/2),w,d,'中国邮政')
    solidWalls(frame(f,0,-d/2),w,d,4.736,'#904835')
    f.b('#86533c',0,7.137,-3.042,w,5.37,.581)
    f.b('#824739',0,7.012,-5.856,w,5.476,5.201)
    f.b('#665953',0,9.817,-5.731,w+.271,.179,5.637)
    for j in range(35):f.b('#a35a41',0,4.951+j*.142,-2.734,w-.148,.012,.021)
    f.b('#af6449',0,9.876,-3.032,w+.08,.216,.676)
    f.b('#71685f',0,4.157,.198,w,2.784,.73)
    f.b('#dad7c4',-2.343,4.289,.597,10.532,2.599,.221)
    for j in range(62):
        for i in range(14):
            if 24<=j<=32:continue
            x=-7.48+j*.164+(i%2)*.082
            f.disc('#423f38',x,3.16+.166*i,.723,.066,.027,6)
    f.b('#e0ceaa',-2.84,4.236,.737,1.716,2.6,.062)
    f.disc('#36584c',-2.84,4.461,.795,.534,.05,30)
    f.disc('#eae5d7',-2.84,4.461,.835,.457,.039,30)
    f.txt('师',-2.84,4.453,.884,.502,.549,'#335448',script=True)
    f.txt('上海师范大学',-2.84,3.73,.803,1.472,.218,'#332914',script=True)
    f.b('#03523a',5.111,4.271,.641,5.019,2.484,.244)
    f.b('#b4cd46',5.111,3.097,.754,5.018,.158,.068)
    for j in range(4):
        f.b('#bfcc4f',3.603+.09*j,3.98+.135*j,.791,.742-.074*j,.081,.045)
    f.txt('中国邮政',5.763,4.563,.811,3.123,.522,'#fffbea',depth=.042,stretch=True)
    f.txt('CHINA POST',5.776,4.024,.811,2.99,.233,'#f4efe1',stretch=True)
    for j in range(7):
        u=(j-3)*2.164
        f.b('#423e39',u,1.563,.098,2.121,2.934,.39)
        if j<4:
            for k in range(17):f.b('#847d72',u,.187+k*.167,.321,2.056,.144,.084)
        else:
            f.b('#46615e',u,1.475,.323,1.883,2.543,.065)
            for i in [-1,1]:f.b('#d5cbaa',u+i*.893,1.46,.388,.076,2.558,.067)
            f.b('#cacfc4',u,2.202,.38,1.85,.063,.085)
    f.b('#c29527',4.312,2.714,.407,4.046,.509,.146)
    f.txt('24 小时自助服务',4.298,2.716,.494,2.762,.253,'#754113',stretch=True)
    for u in [2.041,6.496]:
        f.b('#16614a',u,1.084,.631,.866,2.069,.528)
        f.b('#aaa991',u,1.189,.912,.693,1.527,.059)
        f.b('#24474a',u,1.496,.949,.523,.366,.03)
        f.b('#272e31',u,1.044,.954,.431,.055,.025)
    f.block(4.291,.589,6.012,.851,2.331)
    group('门前 · 黄蓝单车与车架',bankZone,'street')
    for i in range(2):
        bikes(-15.91,-66.631+6.746*i,7,1)
    for j in range(3):plant4(-15.82,-54.413+6.655*j,'截干梧桐',.829)
    viewOnWalk('postgate','校门南 · 邮政网点',(-11.839,1.72,-70.546),(-20.002,3.124,-64.44),'从白色孔板和绿招牌旁，转入桂林路 100 号门。','邮政 邮局 绿色招牌')

def bluePassage():
    # Camera looking out of the campus, following the south sidewalk towards the street.
    group('校门南侧 · 弧形雨棚与三条人行通道',portalZone,'metal')
    f=Front(-33.14,-78.315,-pi/2)
    dark='#2e565a'
    f.b('#b9b4a7',0,.043,0,6.465,.174,16.012)
    for j in range(23):f.b('#88786d',0,.137,-7.73+j*.686,6.42,.015,.022)
    for j in range(5):f.b('#956350',0,.14,-6.74+3.187*j,2.467,.017,.194)
    for j in range(7):
        v=(j-3)*1.427
        for s in [-1,1]:
            if j%3==0:
                f.b(dark,2.464*s,1.644,v,.114,3.112,.139)
                f.block(2.464*s,v,.139,.152,3.317)
            f.tube('#27626b',(s*2.46,2.783,v),(s*1.968,3.543,v),.038,n=5)
        f.b('#35636a',0,3.122,v,5.186,.084,.1)
        f.line('#285e64',[(k*.441,3.665-.015*k*k,v) for k in range(-6,7)],.049,6)
    for k in (-6,-3,0,3,6):
        f.b(dark,k*.443,3.676-.015*k*k,0,.094,.084,8.79)
    group('入口 · 青蓝色阳光板',portalZone,'blueRoof')
    for k in range(-6,6):
        f.f('#197b8e',[(i*.445,3.686-i*i*.015,v) for i,v in [(k,-4.375),(k+1,-4.375),(k+1,4.375),(k,4.375)]])
    group('门禁 · 不锈钢箱与识读器',portalZone,'metal')
    data['turnstiles']=[]
    for j in range(4):
        u=(j-1.5)*1.382
        f.b('#626c70',u,.229,0,.389,.183,1.639)
        f.round('#a8ada5',u,.698,0,.343,1.027,1.615,.097,4)
        f.b('#33454a',u,1.165,0,.358,.134,1.628)
        f.b('#739996',u,1.236,0,.337,.064,1.547)
        f.b('#323c3b',u,1.259,.471,.263,.056,.324)
        f.b('#7ddcc9',u,1.293,.471,.161,.013,.113)
        for s in [-1,1]:
            g=frame(f,u,.806*s,0 if s==1 else pi)
            g.b('#31434a',0,1.147,.016,.333,.121,.043)
            g.b('#57e9b8',0,1.174,.047,.268,.037,.028)
            g.b('#575852',0,.96,.02,.337,.018,.033)
            if (j==2 and s==1) or (j==1 and s==-1):
                g.b('#a53b34',0,.669,.04,.28,.857,.031)
                for k,ch in enumerate('禁止通行'):g.txt(ch,0,.907-.167*k,.069,.136,.144,'#f8edd3',stretch=True)
            else:g.txt('↑',0,.773,.039,.186,.293,'#007465')
        if j in (0,1,3):
            f.b('#36454a',u,1.409,-.265,.062,.409,.067)
            f.round('#1e2c2e',u,1.646,-.259,.217,.351,.103,.026)
            f.b('#448987',u,1.64,-.195,.188,.246,.038)
        f.block(u,0,.371,1.618,1.761)
        if j>0:data['turnstiles'].append([*pos2(f,u-.691,0),f.a])
    group('门禁 · 透明闸翼',portalZone,'gateBlade')
    for x,z,a in data['turnstiles']:
        g=Front(x,z,a)
        for s in [-1,1]:g.round('#91b5b9',s*.253,.731,0,.479,.702,.039,.074)
    group('入口 · 分流间隔与绿化',portalZone,'metal')
    for j in range(4):
        v=-5.31+j*2.443
        f.line('#919997',[(-2.88,.139,v),(-2.88,1.191,v),(-2.88,1.252,v+.119),(-2.88,1.252,v+2.28),(-2.88,1.172,v+2.377),(-2.88,.12,v+2.377)],.029)
        for k in range(13):f.b('#838a84',-2.88,.752,v+.114+k*.18,.025,.954,.027)
        f.b('#878a83',-2.88,.236,v+1.177,.051,.052,2.419)
        f.block(-2.88,v+1.18,.067,2.372,1.25)
    border(-34.331,-75.364,8.726,.854,.854,77)
    noParking(-40.854,-76.45,pi/2)
    # Sunken planting bed at the approach. Leave all three reader lanes open.
    group('入口 · 道旁树和修剪绿篱',portalZone,'metal')
    plant4(-39.777,-81.588,'截干梧桐',.833)
    # Two low side returns keep the back of the white grille off the footpath.
    for z in (-74.138,-95.84):
        a=Front(-20.773,z,-pi/2)
        a.b('#c6b59b',0,4.637,.014,6.678,7.433,.122)
        a.b('#a6957e',0,.697,.058,6.584,1.264,.252)
        for j in range(5):
            a.b('#e4d5b8',-2.677+j*1.338,4.56,.099,.041,7.251,.071)
        for j in range(7):
            a.b('#a29072',0,1.45+j*.942,.079,6.608,.022,.022)
    checkPoint(Front(-30.11,-74.141,-pi/2),'桂林路 100 号')
    security(Front(-30.987,-80.627,-pi/2))
    security(Front(-17.431,-81.847,pi/2+.179),-1)
    security(Front(-16.452,-92.694,pi/2-.266))
    viewOnWalk('turnstile','桂林路 · 入口门禁',(-44.735,1.764,-77.044),(-33,2.22,-78.61),'蓝色雨棚下有三条通道，走近时玻璃闸翼会打开。','闸机 门卫 保安 门口')


def canal():
    spans=[(-207,-92.99),(-77.01,79.5),(95.5,248)]
    data['canal']=dict(x=26,half=7,level=-1.305,spans=spans)
    # Single water plane below street level, including under both decks.
    group('桂林路河道 · 低水位',bankZone,'water')
    flat('#3c615a',26,20.5,13.88,455,-1.305)
    for a,b in spans:
        l=b-a;z=(a+b)/2
        hit(26,z,13.746,l,1.275)
        group('两岸 · 石砌驳岸',bankZone,'revetment')
        for side in (-1,1):
            x=26+side*7
            for (p,h,q,k,c) in [(0,.143,0,-.432,'#b3a794'),(0,-.432,1.13,-1.226,'#938570'),
                                (1.13,-1.226,1.166,-1.528,'#665f48'),(1.166,-1.528,1.26,-1.619,'#53564b')]:
                poly(c,[(x-side*r,y,u) for r,y,u in [(p,h,a),(q,k,a),(q,k,b),(p,h,b)]])
            box('#bebbae',x+side*.19,.048,z,.461,.228,l)
            box('#918e80',x+side*.275,-.327,z,.606,.82,l)
            hit(x+side*.152,z,.281,l,1.265)
            box('#4d6136',x+side*.134,.238,z,.484,.233,l)
            n=round(l/2.22)
            for j in range(n+1):
                zz=a+l*j/n
                beam('#989c93',(x+.401*side,.11,zz),(x+.112*side,.674,zz),.036,n=5)
                beam('#b6b8ae',(x+.112*side,.662,zz),(x+.102*side,1.232,zz),.036,n=5)
                box('#818a86',x+side*.394,.15,zz,.18,.141,.144)
                if j%2==0:box('#6c6f69',x-side*.011,-.173,zz,.058,.482,.017)
            for j in range(7):
                h=.413+j*.14
                box('#afb6b2' if j==6 else '#9b9f98',x+side*max(.106,.319-j*.087),h,z,.078 if j==6 else .033,.072 if j==6 else .031,l)
            # The east bank behind the rail has a dark fence with brick piers.
            if side>0:
                box('#ae9783',x+2.912,.345,z,.329,.779,l)
                for j in range(int(l/.318)):box('#344a43',x+2.941,1.471,a+.318*j,.071,1.797,.048)
                for j in range(0,int(l),4):
                    box('#9c5941',x+2.897,1.164,a+j,.454,2.332,.456)
                    box('#dcc6b0',x+2.897,2.367,a+j,.531,.135,.518)
                for h in [.781,2.138,2.273]:box('#405854',x+2.911,h,z,.079,.053,l)
                hit(x+2.913,z,.3,l,2.32)
    for z in [-207,248]:
        box('#908978',26,-.653,z,14.09,1.62,.312)
        box('#c9bfab',26,.152,z,14.21,.279,.477)
    for z in [-85,87.5]:
        group('桂林路 · 横跨河道的桥面',bankZone,'paving')
        box('#777467',26,-.234,z,14.342,.617,15.981)
        box('#525356',26,.087,z,14.41,.062,9.766)
        hit(26,z-7.86,14.08,.178,1.29);hit(26,z+7.86,14.08,.178,1.29)
        for side in (-1,1):
            zz=z+side*6.319
            box('#bbb4a1',26,.119,z+side*4.832,14.373,.153,.181)
            group('河桥 · 防腐木人行板',bankZone,'plank')
            for k in range(77):
                box(['#887360','#97806c','#897865','#8d7a65','#947c65'][(k*7+k//3)%5],18.981+k*.185,.118,zz,.181,.105,2.777)
            box('#696a65',26,.163,z+side*7.825,14.34,.267,.264)
            for j in range(11):
                x=19+j*1.4
                box('#78827f',x,.773,z+side*7.83,.072,1.147,.102)
                box('#b0b3a8',x,.306,z+side*7.83,.191,.071,.231)
                for y in [.411,1.152]:box('#646865',x,y,z+side*7.783,.141,.088,.095)
            for y in [1.261,1.357]:
                box('#bfc3ba' if y<1.3 else '#694b39',26,y,z+side*7.829,14.225,.093,.18)
            group('河桥 · 透光夹胶栏板',bankZone,'gallery')
            for j in range(10):box('#91b5b9',19.7+1.4*j,.747,z+side*7.814,1.352,.931,.027)
    group('桥口 · 止步墩与警示牌',bankZone,'metal')
    for x in [12.237,-14.846]:
        g=Front(x,-85,pi/2 if x<0 else -pi/2)
        for i in (-1,1):
            g.tube('#686257',(.397*i,.184,0),(.397*i,1.156,0),.024,n=6)
            g.b('#807e72',i*.395,.136,0,.051,.047,.511)
            g.disc('#2e3837',i*.395,.094,.181,.071,.042,8)
        g.b('#8d8050',0,.717,0,.849,1.013,.055)
        for a in (0,pi):
            w=frame(g,0,0,a)
            w.b('#f7cc17',0,.722,.038,.793,.962,.021)
            for j,t in enumerate(['非本校教职工','及未报备车辆','谢 绝 入 内']):
                w.txt(t,0,.951-j*.225,.061,.67,.102,'#a03122',stretch=True)
        g.block(0,0,.874,.37,1.206)
        for i in [-1,1]:
            u=i*1.42
            g.tube('#383937',(u,.054,.029),(u,.843,.029),.154,.057,8)
            g.tube('#d7d52a',(u,.348,.029),(u,.79,.029),.127,.074,8)
            g.b('#2b302e',u,.074,.026,.364,.061,.34)
            g.block(u,.026,.321,.346,.919)
    group('河桥 · 夹道水杉与沿岸树列',bankZone,'main')
    reserve(14.87,-128.3,42.05,-46)
    for z in [-182,-166,-149,-133,-117,-105,-97,-70,-58,-44,-33,-21,-9,5,53,67,75,111,125,148,161,176,188,209,222,235]:
        if -187<z<-142 or -10<z<8:continue
        plant4(37.673,z,'香樟' if z>-81 else '常绿',.941+.091*cos(z))
    for z in [-55.416,-51.332,-47.284,9.155]:
        palm(17.285,z,9.724+1.216*cos(z),int(z)+150)
    viewOnWalk('canal','桂林路桥 · 河岸倒影',(25.927,1.795,-77.773),(17.03,2.051,-45.648),'在桥南侧看两岸树影、石坡和桂林路上的车流。','校门口的河 河道 桥 水面 滨河')
    viewOnWalk('gateBridge','桂林路桥 · 西部校门',(26.2,1.795,-78.84),(-19.1,4.697,-85.01),'沿木板道隔街看六方校名，邮局在左，商学院在右。','100号 校门 门口')

def guilinBoulevard():
    group('桂林路 · 中央隔离栏',bankZone,'metal')
    for a,b in [(-198,-97.3),(-72.7,69),(107,253)]:
        n=round((b-a)/3.115)
        for j in range(n+1):
            z=a+(b-a)*j/n
            box('#444d50',0,.185,z,.463,.262,.275)
            box('#34403f',0,.723,z,.062,1.218,.072)
            box('#434d4f',0,1.329,z,.119,.08,.131)
            box('#c7ad66',0,1.21,z,.07,.113,.079)
        for y in (.287,1.063,1.229):
            box('#293b3e',0,y,(a+b)*.5,.064,.053,b-a)
        for j in range(n*14):box('#394640',0,.775,a+(b-a)*(j+.5)/(n*14),.028,.964,.028)
        hit(0,(a+b)/2,.28,b-a,1.347)
    group('桂林路 · 导向箭头与非机动车道',bankZone,'paving')
    for s in [-1,1]:
        for a,b in [(-201,-98),(-72,67),(109,251)]:
            flat('#e6ebdf',s*6.921,(a+b)/2,.135,b-a,.075)
        for z in (-174,-118,-53,-15,36,121,198):
            for u in (1.781,5.042):
                f=Front(s*u,z,0 if s>0 else pi)
                f.b('#efedda',0,.081,.462,.237,.011,3.161)
                f.f('#efedda',[(-.568,.088,-.622),(0,.088,-2.282),(.568,.088,-.622)])
                if u>4:
                    f.b('#efedda',.364,.082,.773,.862,.012,.204)
                    f.f('#efedda',[(.687,.088,.472),(1.261,.088,.773),(.687,.088,1.065)])
            if z not in [-15,-118]:bikeMark(s*8.501,z,s,.088)
        # Keep asphalt continuous through the two carriage entrances.
        flat('#535659',s*14.751,-85,8.591,9.71,.069)
        for j in range(10):
            x=s*(11.109+j*.801)
            flat('#e8e7d9',x,-85,.412,10.581,.084)
        for z in (-191,-164,-132,-95.431,-74.472,-39.79,5,46,115):
            u=s*10.891
            upright('#263538',u,.071,z,.117,8.691,10)
            upright('#394341',u,.069,z,.151,1.168,9)
            for k in range(9):
                def arc(t):return (u-2.393*s*t,7.038+1.287*sin(pi*t/2),z)
                beam('#334347',arc(k/9),arc((k+1)/9),.077,n=6)
            box('#5e6867',u-2.436*s,8.332,z,.74,.133,.492)
            box('#edeacb',u-2.436*s,8.256,z,.61,.032,.364)
            hit(u,z,.251,.248,8.812)
    group('路口 · 过街信号和红绿倒计时',bankZone,'metal')
    data['pedestrianHeads']=[]
    for s in [-1,1]:
        for side in [-1,1]:
            # Oriented across the junction so the indicators are visible from both banks.
            q=Front(11.619*s,-85+8.874*side,-s*pi/2)
            q.b('#233234',0,1.899,0,.126,3.655,.135)
            q.round('#203031',0,2.869,0,.484,1.527,.261,.062)
            q.b('#15191d',0,2.86,.148,.431,1.337,.07)
            q.block(0,0,.166,.167,3.667)
            data['pedestrianHeads'].append([*q.pt(0,2.864,.212),q.a])
    # Isolated plane-tree pits on the east sidewalk and in front of China Post.
    group('桂林路 · 沿街树池与车架',bankZone,'metal')
    for x,z,scale in [(15.625,-58.39,.978),(15.645,-52.77,.97),(15.646,-40.76,.97),
                      (15.566,-27.37,1),(15.654,-21.226,1.041),(15.632,-7.241,.97),
                      (15.658,-121.62,.918),(15.658,-109.43,.913),
                      (-13.616,-64.11,.919),(-13.816,-70.961,.877),(-15.743,-126.174,.866)]:
        plant4(x,z,'截干梧桐',scale)
        box('#5f5646',x,.055,z,1.126,.034,1.127)
        for j in [-1,1]:
            box('#b5aea3',x+j*.584,.078,z,.058,.103,1.221)
            box('#b5aea3',x,.078,z+j*.584,1.221,.103,.058)
    for j in range(7):plant4(-15.934,-135.7+5.163*j,'截干梧桐',.811+.025*j)
    for x,z in [(-15.216,21.57),(-15.161,30.07),(-15.378,54.131),(-15.723,62.871)]:
        plant4(x,z,'截干梧桐',.97)
    # Make planting continuous along the bank. Keep the bicycle bays clear.
    group('护岸 · 河岸女贞绿篱',bankZone,'scrub')
    for xx in [18.77,33.237]:
        for a,b in [(-200,-106),(-73,-40.9),(-35.68,-20),(-7,76),(99,243)]:
            for j in range(int((b-a)/1.97)):
                z=a+.984+j*1.97
                box('#596536' if j%2==0 else '#536434',xx,.282,z,.532,.471,1.963)
                if -68<z<6:
                    for t in range(5):ball('#69783f' if t%2 else '#617030',xx,.438+.035*sin(3*j+t),z+t*.407-.823,.335,.194,.327)
    # The east sidewalk looks south along the dashed lanes towards the tower.
    viewOnWalk('guilinStreet','桂林路 · 南望街道',(10.122,1.688,-70.912),(-4.077,6.677,1.38),'沿着隔离栏望向红墙、梧桐和高楼。信号灯变绿后可过街。','校门口马路 红绿灯 斑马线')


def gateAcademy(q):
    # Gate-side return. The red brick end faces the street, the glazed link
    # is set back, and the School of Business entrance still faces the avenue.
    reserve(-39,-137.9,-18.91,-90)
    group('商学院 · 临街东翼与北向连廊',facultyZone,'wall')
    wing=Front(-27.486,-113.522,pi/2)
    regBox(wing,21.782,14.666,'商学院 · 临街翼')
    solidWalls(wing,21.782,14.666,14.923,'#ac533e')
    simpleRoof(wing,21.782,14.666,14.93,1.016,'#50514f',.532)
    for idx,(g,w) in enumerate(fourFronts(wing,21.782,14.666)):
        if idx==2:continue
        g.b('#e7d3b8',0,14.724,.139,w+.18,.212,.369)
        g.b('#7c493b',0,11.779,.099,w+.073,.122,.192)
        count=8 if idx==0 else 5
        for i in range(count):
            u=(i-(count-1)/2)*(w-.618)/count
            for k in range(4):
                y=2.052+3.771*k
                if idx==1 and k>=1 and i!=2:continue
                if idx==0 and k==1 and 1<=i<=6:
                    g.b('#884938',u,y+.371,.086,2.601,.187,.113)
                    continue
                if k==3:wid,h=1.154,1.721
                elif k==0:wid,h=2.075,1.832
                else:wid,h=1.973,2.132
                slimPane(g,u,y,wid,h,i+k*7,.049,'#d8cdb3' if k!=3 else '#614137')
                if k<2 or k==3:continue
                if i in (2,5,7):aircon(*g.pt(u+.43,y-1.49,.211),g.a)
            if i%2==0:
                g.b('#bd634a',u-1.249,7.34,.189,.252,14.68,.376)
        for t in [-1,1]:
            u=(w/2-.366)*t
            g.tube('#88553e',(u,.031,.152),(u,14.91,.152),.088,n=7)
            for h in range(1,15,3):g.b('#a29278',u,h,.172,.238,.141,.263)
    f=frame(wing,0,7.334)
    f.b('#713d32',0,6.206,.162,18.11,1.561,.217)
    f.txt('商 学 院',0,6.422,.422,4.231,.726,'#f6e3b4',script=True,depth=.057,stretch=True)
    f.txt('SCHOOL OF FINANCE AND BUSINESS',0,5.839,.308,5.866,.185,'#dfc69d',stretch=True)
    # A lower set-back walkway connects the street-side block to the portal.
    g=Front(-26.776,-101.302,pi/2)
    for j in range(5):
        g.b('#9e513e',-1.127+j*.561,3.413,0,.278,6.726,6.726)
    for y in (3.266,6.672):
        g.b('#76574a',0,y,1.837,2.82,.202,5.964)
        for z in (3.389,4.729):g.b('#a3543a',0,y*.5,z,.291,y,.303)
    g.b('#422e26',0,5.554,4.788,2.891,.176,.275)
    for i in range(16):g.b('#483b34',(i-7.5)*.159,4.011,4.792,.044,1.249,.052)
    g.block(0,0,2.78,6.97,6.69)
    group('商学院 · 林下红砖墙和小窗',facultyZone,'brick')
    back=Front(-23.628,-143.472,pi/2)
    regBox(back,24.092,7.987,'')
    floorBlock(back,24.092,7.987,2,3.468,'#a45641',period=True,spacing=2.96)
    for k in range(4):
        frame(back,0,4).b('#a15b43',-9+k*6,3.433,.166,.36,6.84,.33)
    for j in (-1,1):
        g=frame(q,11.03*j,0)
        g.b('#ad5b3e',0,7.246,.158,.177,14.59,.177)
        for k in (0,1):
            aircon(*g.pt(-2.537*j,4.147+k*3.84,.126),g.a)
    for x,z,s in [(-31.424,-96.312,1.091),(-38.891,-99.904,1.113),(-66.813,-99.529,.957),(-93.717,-100.363,1.087)]:
        plant4(x,z,'水杉',s)
    for i,x in enumerate((-46.467,-56.34,-75.84,-85.142)):
        plant4(x,-90.84-(x+37)*.052,'截干梧桐',.981+.047*(i%2))
    group('商学院 · 双牌与门前展架',facultyZone,'metal')
    g=frame(q,4.227,1.621)
    g.b('#b6ad93',0,1.501,0,.354,2.899,.359)
    g.b('#635449',0,1.77,.203,.391,2.286,.078)
    for j,t in enumerate('上海师范大学商学院'):g.txt(t,0,2.718-j*.234,.261,.203,.204,'#f6dda8',depth=.015,script=True)
    g.block(0,0,.43,.451,2.975)
    group('商学院 · 斜坡与自行车',facultyZone,'path')
    strip('#b9b2a4',(-54.711,-106.53),(-54.62,-88.274),5.987,.069)
    cycleRow(-65.31,-101.189,10,.851,-1.287,.061,187)
    cycleRow(-43.119,-100.812,9,.927,-1.432,.061,221)
    viewOnWalk('financeFront','商学院 · 沿街红楼',(15.17,1.683,-100.789),(-22.4,5.63,-109.53),'从桂林路口看校门北边的红砖侧楼和水杉。','商学院 街角 六教')

def skylineTower(ring):
    # Keep the long annex on the survey plot. A separate stepped high section
    # is estimated from the bridge silhouette, not a measured storey survey.
    group('综合办公楼 · 滨街配楼',facultyZone,'wall')
    q=Front(-29.346,58.93,pi/2+.011)
    floorBlock(q,67.17,13.186,3,3.84,'#b08c73',flatTop=True)
    group('行政楼方向 · 高层轮廓与屋顶方亭',facultyZone,'stone')
    f=Front(-51.483,49.36,pi-.054)
    regBox(f,29.73,16.75,'')
    solidWalls(f,29.73,16.75,39.349,'#ad8168')
    for idx,(g,L) in enumerate(fourFronts(f,29.73,16.75)):
        n=9 if idx%2==0 else 4
        for j in range(n):
            if idx==0 and j in (6,7):continue
            u=(j-(n-1)*.5)*(L-1.48)/n
            g.b('#9c7b65',u,19.724,.069,2.747,38.294,.171)
            for i in range(11):
                y=1.882+i*3.507
                if idx%2 and j not in (0,3):
                    g.b('#755244',u,y,.162,.47,1.741,.074)
                else:
                    g.b('#594e49',u,y,.176,2.214,2.205,.056)
                    g.b(['#56727b','#4a5a62','#736969'][(i*2+j)%3],u,y,.218,2.058,2.034,.062)
                    for k in (-1,1):g.b('#453834',u+k*.442,y,.257,.068,2.084,.036)
                    g.b('#564341',u,y+.561,.266,2.166,.076,.053)
                    g.b('#c6ac8f',u,y-1.114,.153,2.461,.139,.416)
    g=frame(f,8.211,7.927)
    g.b('#b48d77',0,21.7,1.52,6.42,43.388,4.66)
    g.b('#293e4a',0,21.061,3.899,2.571,40.434,.162)
    for k in range(23):g.b('#45616f',0,1.32+k*1.731,4.012,2.42,1.607,.171)
    for k in [-1,1]:
        g.b('#726857',k*.589,20.818,4.114,.061,39.576,.052)
        for j in [-1,1]:g.b('#bca488',k*2.941,45.034,j*3.41+.615,.443,4.01,.421)
    g.b('#61554f',0,43.706,1.017,4.251,1.593,4.54)
    g.b('#424947',0,47.029,.67,9.983,.43,10.381)
    g.b('#d7cebb',0,47.264,.67,10.11,.181,10.52)
    g.b('#dfd7bf',0,46.761,.654,9.74,.18,10.213)
    f.b('#c4b097',0,39.545,0,30.529,.39,17.729)
    f.b('#645d52',-5.316,41.296,5.694,21.087,.37,6.294)
    for j in range(13):f.b('#cdc6b2',-14.61+j*1.55,40.331,6.39,.237,1.653,.259)
    g.block(0,2.42,6.512,2.974,44.5)
    # The pale high-rise housing behind the tower is based on the survey blocks.
