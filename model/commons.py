"""Sports courts, piano and seasonal details. All coordinates use the common campus plane."""
activities='11 · 体育与音乐'
def gymnasium(ring):
    # 校园总图 26 号，虹漕南路东侧。用测绘轮廓的轴向包络近似馆体。
    X,Z=-543.5,-104.
    w,d=80.27,29.43
    data['footprints'].append(ring)
    data['buildings'].append([X,Z,w,d,'西部羽毛球馆'])
    data['gym']=[X,Z,w,d]
    room('gym','西部羽毛球馆',X,Z,w,d,0,'gym')
    edge=Z+d/2
    group('26 · 羽毛球馆外立面',activities,'wall')
    for s in [-1,1]:
        xx=X+s*w*.5
        box('#a7553e',xx,5.571,Z,.376,11.152,d)
        box('#e4d9c2',xx-s*.231,5.446,Z,.145,10.879,d)
        box('#477866',xx-s*.342,1.866,Z,.135,3.731,d)
        hit(xx,Z,.715,d,11.71)
        box('#9d5039',X+s*(w*.25+1.509),2.83,edge,w/2-3.018,5.66,.39)
        hit(X+s*(w*.25+1.509),edge,w/2-3.018,.394,6)
        box('#8c4938',X+s*3.096,2.67,edge,.324,5.417,.66)
        box('#d2bd91',X+s*3.096,1.947,edge+1.982,.41,3.894,.43)
        hit(X+s*3.096,edge+1.982,.435,.44,4)
        box('#6d4935',X+s*2.65,1.87,edge,.623,3.74,.354)
        box('#466267',X+s*2.65,2.21,edge+.192,.54,2.38,.088)
        hit(X+s*2.65,edge,.62,.383,3.84)
        box('#6f8277',X+s*2.24,1.83,edge-.7,.136,3.61,1.47)
        hit(X+s*2.24,edge-.7,.148,1.474,3.78)
    box('#ac5a40',X,4.745,edge,6.13,1.838,.474)
    box('#dfcba2',X,3.92,edge+.931,8.72,.276,2.839)
    box('#214943',X,4.448,edge+2.185,7.04,.983,.225)
    label('羽 毛 球 馆',X,4.462,edge+2.315,5.572,.612,'#f5e8c0')
    box('#ac533d',X,2.83,Z-d/2,w,5.66,.42)
    hit(X,Z-d/2,w,.47,11.42)
    for s in [-1,1]:
        z=Z+s*d/2
        box('#a95540',X,10.37,z,w,1.604,.38)
        box('#ecd3a9',X,10.988,z,w+.63,.426,.972)
        if s<0:
            box('#407969',X,1.671,z+.26,w,3.321,.146)
            box('#d7cebc',X,4.535,z+.26,w,2.456,.143)
        else:
            for k in [-1,1]:
                box('#407969',X+k*(w/4+1.485),1.668,z-.26,w/2-2.97,3.336,.132)
                box('#dfd5bb',X+k*(w/4+1.485),4.41,z-.26,w/2-2.97,2.22,.124)
        for j in range(20):
            u=X+(j-9.5)*4
            box('#c8d6cd',u,7.604,z,3.945,4.04,.074)
            for dx in [-1.948,-.967,0,.967,1.948]:
                box('#40544e',u+dx,7.604,z,.056,4.075,.126)
            for y in [5.662,6.94,8.315,9.622]:box('#567066',u,y,z,4.01,.061,.169)
            # A glazed band on the outer face with off-white sun shades and warm red buttresses.
            box('#59737a',u,7.604,z+s*.071,3.814,3.84,.048)
            for dx in [-1.84,-.918,0,.918,1.84]:box('#bdba9e',u+dx,7.604,z+s*.156,.051,3.973,.114)
            for y in [6.94,8.315]:box('#cdbfa1',u,y,z+s*.156,3.719,.077,.116)
            if s<0 or abs(u-X)>3:
                box('#724333',u,2.71,z+s*.216,2.816,2.67,.098)
                box('#49626c',u,2.71,z+s*.282,2.625,2.495,.078)
                for k in [-.89,0,.89]:box('#e7d6b0',u+k,2.71,z+s*.35,.072,2.5,.112)
                box('#e7d6b0',u,3.287,z+s*.35,2.657,.074,.132)
                box('#ddd1b8',u,1.421,z+s*.34,2.986,.161,.617)
        for j in range(21):
            xx=X+(j-10)*4
            if s==1 and j==10:continue
            box('#a4614d',xx,5.615,z,.386,11.25,.765)
            box('#e9d9b8',xx,6.395,z+s*.391,.313,9.41,.081)
            box('#9ca895',xx,5.43,z-s*.39,.283,10.79,.114)
    # Continuous double-skin roof. Keep the opaque envelope independent
    # of the indoor-only sports layer, including during low-detail flight.
    group('羽毛球馆 · 双坡立边金属屋面与端墙',activities,'wall')
    ridge=13.37
    half=15.49
    slope=.133
    for s in (-1,1):
        def roof_strip(x,h,width,r0,r1,thick,top,side,under):
            v0,v1=sorted((s*r0,s*r1))
            corners=[(x+u,ridge+h-slope*abs(v)+a,Z+v)
                     for a in (-thick,0)
                     for u,v in ((-width/2,v0),(width/2,v0),(width/2,v1),(-width/2,v1))]
            # Use the same winding order as a solid box.
            faces(side,corners,quadbox[2:])
            poly(top,[corners[k] for k in quadbox[1]])
            poly(under,[corners[k] for k in quadbox[0]])
        roof_strip(X,0,82.04,0,half,.235,'#65747b','#414f55','#ded6c3')
        for j in range(-32,33):
            roof_strip(X+j*1.255,.079,.078,.12,half-.018,.092,'#85959c','#44525b','#505962')
        roof_strip(X,.105,82.21,0,.39,.124,'#8a9598','#4c585b','#606c72')
        for u in [-1,1]:
            roof_strip(X+40.98*u,.066,.129,0,half,.335,'#afb4ac','#5e6e72','#d5d0c5')
        # End gables span the opening above the narrow walls.
        gable=[(X+u,yy,Z+v) for u in (s*w*.5-.17,s*w*.5+.17)
               for v,yy in [(-14.95,10.993),(14.95,10.993),(0,13.2)]]
        faces('#a7553e',gable,[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)])
        box('#dfd9c3',X+s*40.31,11.056,Z,.216,.264,30.124)
        for k in range(-7,8):
            h=1.85-.13*abs(k*1.71)
            if h>.14:box('#cb8768',X+s*40.348,11.14+h*.5,Z+k*1.71,.117,h,.129)
        box('#505d62',X,11.116,Z+s*15.445,82.28,.262,.213)
        box('#bac1b9',X,11.238,Z+s*15.55,82.36,.067,.076)
        for u in (-38,-22,-10,10,22,38):
            beam('#868d86',(X+u,11.15,Z+s*15.465),(X+u,10.72,Z+s*15.257),.078,n=7)
            upright('#928f81',X+u,.11,Z+s*15.257,.078,10.63,7)
    box('#d1cdbb',X,12.937,Z,81.68,.28,.653)
    # Raised ridge ventilators, end returns, louvers and rain caps. Their
    # lower edge is seated in the roof, not floating over the two pitches.
    for j in range(-2,3):
        u=X+j*14.73
        box('#54646c',u,ridge+.21,Z,8.018,.646,1.672)
        for side in (-1,1):
            for k in range(3):box('#8e9c9f',u,ridge+.098+k*.149,Z+side*.877,8.166,.058,.119)
            box('#c1c3b9',u+side*4.038,ridge+.254,Z,.109,.67,1.766)
        box('#9faaac',u,ridge+.612,Z,8.433,.188,2.113)
        box('#c3cdcb',u,ridge+.721,Z,8.519,.064,.19)
    group('羽毛球馆 · 大跨桁架与吊灯',activities,'sports')
    for s in [-1,1]:
        for j in range(5):
            box('#89867a',X,12.788-abs(j*3.03)*.126,Z+s*(.249+3.03*j),81,.18,.1)
    for i in range(-5,6):
        x=X+i*7.82
        box('#33564c',x,10.071,Z,.211,.195,29.48)
        for s in [-1,1]:
            beam('#346251',(x,12.62,Z),(x,10.831,Z+s*14.72),.127,n=5)
            for j in range(6):
                a=Z+s*(j*2.441)
                b=Z+s*((j+1)*2.441)
                v=Z+s*(j+.5)*2.441
                for k in [a,b]:
                    beam('#61806f',(x,10.063,k),(x,12.602-.126*abs(v-Z),v),.073,n=5)
            if i%2==0:
                beam('#896e43',(x,9.67,Z+s*9.23),(x,9.93,Z+s*9.23),.37,.14,n=12)
                upright('#fff4c7',x,9.626,Z+s*9.23,.336,.067,14)
    for j in [-9,-5,0,5,9]:box('#637e72',X,9.947,Z+j,80,.133,.115)
    for j in [-5,5]:
        for k in range(-9,10):
            item('日光灯',X+k*4.075,9.46,Z+j,lampBar,'lighting')
    group('羽毛球馆 · 分场与记分牌',activities,'court')
    box('#b47d44',X,.043,Z,w-.27,.176,d-.271)
    def court(x,z,k):
        color='#3b896f' if k else '#298375'
        flat(color,x,z,7.92,16.781,.14)
        for s in [-1,1]:
            for off in [3.05,2.59]:flat('#fffde7',x+s*off,z,.048,13.432,.149)
            for off in [6.7,5.94,1.98]:flat('#fffde7',x,z+s*off,6.13,.046,.149)
            flat('#fffde7',x,z+s*4.34,.046,4.77,.15)
            xx=x+s*3.12
            box('#264c56',xx+s*.171,.239,z,.543,.177,.429)
            upright('#32494c',xx,.223,z,.041,1.483,10)
            upright('#eecc7e',xx,1.585,z,.048,.121,10)
            hit(xx,z,.312,.33,1.71)
        hit(x,z,6.21,.082,1.71)
        for j in range(89):
            dx=(j-44)*.07
            y=1.679+.032*(dx/3.08)**2
            box('#233f43',x+dx,y-.375,z,.007,.753,.007)
        for j in range(11):box('#293c3c',x,1.663-j*.071,z,6.18,.006,.006)
        for j in range(12):
            def p(t):return x+t,1.664+.035*(t/3.09)**2,z
            a,c=[p(-3.09+t*.515) for t in (j,j+1)]
            beam('#ffffe9',a,c,.025,n=6)
        for side in [-1,1]:
            for i in [-1,1]:
                u=x+i*1.833;v=z+side*11.37
                if not k and side==1:continue
                for t in [-.88,.88]:
                    box('#405558',u+t,.363,v,.067,.451,.487)
                for t in [-.186,0,.186]:box('#ca934c',u,.621,v+t,2.48,.082,.147)
                hit(u,v,2.53,.59,.689)
            if side<0:
                box('#25584f',x,4.218,z-14.256,3.064,1.378,.278)
                label('0'+str(5+k),x,4.229,z-14.087,1.239,.675,'#f3cc71')
    for k in range(-4,5):court(X+k*8.555,Z,k)
    box('#863d30',X,8.128,Z-14.08,18.61,1.14,.143)
    label('厚德　博学　求是　笃行',X,8.124,Z-13.995,16.467,.779,'#e9d197')
    for k in range(-5,6):
        u=X+4.29+k*8.555
        if abs(u-X)>36:continue
        for z in [Z-9,Z+9]:
            box('#224e51',u,.702,z,.467,1.124,.721)
            box('#e3bc70',u,1.258,z,.533,.072,.799)
            hit(u,z,.559,.803,1.315)
    assemble()
def campusPiano():
    X,Z=-404.3,12.17
    data['piano']=[X,Z]
    group('香樟苑前 · 胡桃木立式钢琴',activities,'polish')
    def B(c,x,y,z,w,h,d):box(c,X+x,y,Z+z,w,h,d)
    def R(c,x,y,z,w,h,d,r):endcap(c,X+x,y,Z+z,w,h,d,r)
    dark='#261c1c';side='#4c2e25';frame='#714334';accent='#aa7944';gold='#d6ae65'
    # Old upright. 88 keys, two brass hinges, three damper pedals and a curved music rack.
    R(dark,0,.108,.185,1.962,.205,1.933,.19)
    R('#996646',0,.198,.185,1.969,.079,1.927,.196)
    R('#664530',0,.236,.185,1.89,.01,1.858,.16)
    B(side,0,.835,-.217,1.613,1.173,.352)
    B(dark,0,.364,-.077,1.573,.161,.318)
    B(frame,0,.649,-.021,1.393,.469,.072)
    for dx in [-.674,.674]:B(accent,dx,.665,.023,.023,.412,.014)
    for h in [.468,.86]:B(accent,0,h,.022,1.335,.019,.014)
    for s in [-1,1]:
        u=s*.761
        B(dark,u,.899,-.181,.137,1.282,.432)
        B(side,u,.959,.116,.133,.168,.421)
        B(frame,u,.929,.249,.151,.084,.199)
        for y,h,r1,r2 in [(.262,.074,.072,.059),(.337,.042,.046,.048),(.379,.334,.041,.068),(.712,.062,.074,.058),(.774,.107,.049,.073)]:
            beam(side,(X+u,y,Z+.229),(X+u,y+h,Z+.229),r1,r2,n=14)
        for y in [.354,.709,.744,.821]:upright(gold,X+u,y,Z+.229,.068,.018,14)
        B(gold,s*.447,1.56,-.313,.193,.023,.058)
    R(dark,0,.876,.097,1.666,.106,.547,.033)
    R('#211b1a',0,.937,.169,1.402,.038,.338,.017)
    B(accent,0,.882,.378,1.604,.016,.01)
    R(dark,0,1.532,-.175,1.724,.065,.489,.033)
    R(side,0,1.491,-.171,1.683,.048,.453,.028)
    B(frame,0,1.293,.038,1.413,.357,.049)
    B(dark,0,1.279,.07,1.324,.301,.051)
    for dx in [-.662,.662]:B(gold,dx,1.277,.101,.011,.313,.011)
    for yy in [1.119,1.437]:B(gold,0,yy,.102,1.336,.011,.011)
    B('#271e1c',0,1.064,.052,1.401,.129,.086)
    B('#993c2c',0,1.003,.084,1.392,.018,.036)
    label('香　樟　苑',X,1.266,Z+.111,.47,.076,'#efcf90')
    label('XU HUI',X,1.193,Z+.111,.29,.029,'#dbb86d')
    B('#a57a44',0,1.118,.133,.832,.027,.097)
    for i in [-1,0,1]:
        beam(gold,(X+i*.094,.314,Z+.028),(X+i*.094,.281,Z+.197),.016,.023,n=9)
        ball(gold,X+i*.094,.278,Z+.205,.036,.016,.06,1)
    # Bench, leather buttons, treble-side brass lamp and a small bilingual plaque.
    R(dark,0,.684,.685,1.294,.105,.365,.042)
    R('#6a372a',0,.749,.685,1.309,.084,.379,.044)
    for i in range(-4,5):
        for j in [-1,1]:ball(dark,X+i*.127,.793,Z+.076*j+.684,.012,.008,.012)
    for i in [-1,1]:
        for j in [-1,1]:
            B(side,.561*i,.454,.677+j*.111,.062,.431,.069)
            B(gold,.561*i,.308,.676+j*.111,.067,.06,.076)
    upright(gold,X+.541,1.568,Z-.089,.096,.028,18)
    upright(accent,X+.541,1.581,Z-.089,.014,.263,10)
    beam('#20503d',(X+.4,1.826,Z-.048),(X+.682,1.826,Z-.048),.081,n=14)
    B('#ffdb8c',.541,1.775,-.048,.261,.05,.15)
    hit(X,Z-.016,1.667,.741,1.594);hit(X,Z+.697,1.319,.402,.805)
    group('香樟苑前 · 88 键',activities,'keys')
    j=0
    data['keybed']=[]
    for note in range(21,109):
        black=note%12 in (1,3,6,8,10)
        u=(j-26+(0 if black else .5))*.02628
        h=.998 if black else .969;dep=.149 if black else .205
        B('#1e1b19' if black else '#ffefd0',u,h,dep,.0157 if black else .02523,.032 if black else .028,.142 if black else .249)
        data['keybed'].append([note,round(u,5),h,dep])
        if not black:j+=1
    group()
def planeDetails():
    # Late-autumn leaves on the walks, not a baked photograph.
    group('梧桐落叶 · 学思西路与一教',terrain,'litter')
    r=Random(122)
    for k in range(1420):
        u=r.uniform(-341,-26)
        if u<-157:z=-73
        else:z=-73-(u+157)*.093
        if -247<u<-207 and k%3==0:z=r.uniform(-82,-73)
        z+=r.choice([-1,1])*r.triangular(0,6.5,4.8)
        y=.055+r.uniform(.001,.013)
        if -321<u<-139:y=.059+r.uniform(0,.01) if abs(z+73)<3.4 else .168+r.uniform(0,.009)
        a=r.random()*tau
        s=r.uniform(.061,.114)
        if k%4==0:
            u=r.choice([-1,1])*r.uniform(10.8,19.49);z=r.uniform(-197,139);y=.089
        p=[(u+s*(cos(a)*x+sin(a)*v),y+r.uniform(0,.022),z+s*(cos(a)*v-sin(a)*x)) for x,v in [(-.199,-.48),(-.91,-.28),(-.55,-.04),(-.83,.61),(-.269,.328),(.047,1),(.277,.396),(.944,.644),(.553,-.111),(.796,-.217),(.221,-.45)]]
        c=r.choice(('#a25b28','#c18632','#dca442','#e3b156','#b38241','#be6b2d','#dbbe76','#a48637'))
        faces(c,p+[(u,y+.014,z)],[(11,i,(i+1)%11) for i in range(11)])
    group()
