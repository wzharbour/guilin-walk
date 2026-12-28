"""博文楼、为人师表模纹花坛和林荫路。道路中心和主体轮廓沿用底图。
门廊、树木和景观细节按步行高度照片估计，不指代室内房间或官方地址。"""
def bowen(ring):
    # Survey 863132761. The dormitory over the IT office is squeezed
    # between the old library and the north wall of Xuesiyuan.
    f=Front(-386.535,-107.135,.04302)
    level=3.74;top=level*6+.664
    red='#ab5744';limestone='#cfcdbe';steel='#6a6861';lip='#e1ddcb'
    reserve(-414,-108,-355,-94)
    group('博文楼 · 西七公寓与信息办',campusZone,'wall')
    ext(red,ring,top,top='#99978c')
    ext('#837970',ring,.54)
    ext('#c6b6a4',ring,.275,top-.16,top='#94928e')
    for (p,q) in zip(ring,ring[1:]+ring[:1]):
        lineHit(*p,*q,.195,top+.11)
    for offset,width,v in [(-20.16,7.78,0),(0,32.54,0),(20.16,7.78,0)]:
        f.b('#b8ae9f',offset,top+.399,v-9.69,width*.81,.762,16.195)
        for sign in [-1,1]:
            f.b('#c7bdab',offset+sign*(.5*width-.14),top+.202,v-9.69,.29,.451,19.26)
            f.b('#d8cabb',offset,top+.275,v-9.69+9.64*sign,width,.462,.287)
        for j in range(round(width/17)):
            x=offset+(j-(round(width/17)-1)*.5)*15
            f.b('#afa99d',x,top+1.08,v-9.3,4.25,1.278,3.83)
            f.b('#d7cfb9',x,top+1.78,v-9.3,4.46,.188,3.985)
            for dz in [-1.,0,1.]:
                f.b('#6e7470',x-2.149,top+1.07,v-9.3+dz,.065,.76,.722)
        # North windows have a darker central pane and cream-coloured spandrels.
        count=round(width/4.58);pitch=(width-2.3)/count
        for k in range(count):
            u=offset+(k-(count-1)/2)*pitch
            for j in range(6):
                y=j*level+2.384
                f.b('#433939',u,y,v-19.508,pitch*.759,2.29,.192)
                f.b('#516979',u,y,v-19.617,pitch*.72,2.172,.061)
                f.b('#aa9685',u,y-1.194,v-19.62,pitch*.806,.096,.22)
                f.b('#6b594d',u,y,v-19.68,.061,2.18,.05)
        if not offset:continue
        count=1;pitch=3.55
        for k in range(count):
            u=offset
            for j in range(6):
                y=j*level+2.33
                f.b('#684b45',u,y,v+.052,3.04,2.314,.142)
                f.b('#44606f',u,y,v+.156,2.854,2.129,.068)
                f.b('#bdb1a0',u,y-1.189,v+.157,3.201,.142,.309)
                f.b('#ded5c7',u,y+.429,v+.204,2.922,.062,.073)
                for du in [-.501,.501]:f.b('#b1a998',u+du,y-.334,v+.19,.066,1.483,.08)
        for s in [-1,1]:
            u=offset+s*(width/2-.674)
            f.b('#caad95',u,top/2,v+.145,.243,top,.305)
            f.b('#793f36',u+s*.219,top/2,v+.087,.076,top,.188)
            f.b('#c9bba9',u,top-.921,v+.099,2.52,.21,.122)
            for j in range(5):
                y=level*j+5.728
                f.b('#453e3b',u,y,v+.276,.853,2.548,.086)
                for k in range(8):
                    f.b('#b1b6ad',u,y+(k-3.5)*.293,v+.357,.835,.082,.097)
    # Wide recessed walkways. The beam bands, rails and doors are all separate
    # bands of geometry so that the openings read from low and oblique views.
    for j in range(6):
        y=level*j+.609
        f.b('#994e3e',0,y+.103,.794,32.53,.364,1.81)
        f.b('#ddd2bf',0,y-.085,.83,32.53,.136,1.824)
        f.b('#784837',0,y+.286,1.626,32.53,.066,.244)
        for k in range(-3,4):
            u=k*4.582
            if j==0 and abs(k)<2:continue
            f.b('#5a4540',u,y+1.696,.074,3.767,2.745,.235)
            f.b('#516b73',u,y+1.674,.222,3.635,2.594,.072)
            f.b('#69574b',u,y+2.352,.263,3.69,.075,.086)
            f.b('#5f5246',u-.756,y+1.693,.271,.091,2.727,.074)
            f.b('#5f5246',u+.511,y+1.693,.271,.078,2.727,.078)
        if j>0:
            for hh in [.392,1.113,1.26]:f.b('#c3c4b5',0,y+hh,1.571,32.53,.062,.062)
            for k in range(-78,79):
                f.b('#aaa99e',k*.207,y+.746,1.582,.027 if k%4 else .045,.728,.047)
        if j<5:f.b('#dbcab7',0,y+3.444,.611,32.53,.17,1.206)
    for k in range(-3,5):
        u=(k-.5)*4.582
        f.b('#d6d2c9',u,15.456,1.862,.433,15.886,.614)
        f.b('#adada8',u-.236,15.373,1.698,.077,15.832,.379)
        if abs(u)>14:f.b('#d7c8ae',u,4.182,1.722,.449,8.37,.56)
    f.b('#e5dbca',0,23.33,1.119,32.53,.43,2.384)
    f.b('#977461',0,22.719,1.263,32.53,.832,1.9)
    for k in [-1,1]:
        f.b('#a55040',k*15.39,4.209,1.197,3.953,8.34,2.549)
        f.b('#c38664',k*16,4.472,2.483,3.348,.137,.21)
    # Recessed glass porch behind the steps, metal head and wood doors.
    f.b('#403b34',0,2.748,.444,12.35,4.109,.974)
    for j in range(-4,5):
        x=j*1.279
        f.b('#668692',x,2.369,.968,1.217,3.132,.145)
        f.b('#626961',x,4.278,.977,1.188,.576,.126)
        f.b('#b9d6d0',x,2.056,1.062,1.22,.129,.047)
        f.b('#d7d7ce',x+.636,2.73,1.038,.073,3.83,.091)
        if abs(j)<3:f.b('#ede7cf',x+.476,1.955,1.178,.048,.715,.061)
    for k in range(5):f.b('#493e35',0,4.81+k*.109,1.007,12.269,.053,.126)
    group('博文楼 · 石灰色门廊、梁格与踏步',campusZone,'stone')
    # Orient steps and walls to the measured long axis. A matching stair
    # profile is passed to motion.js so that footsteps follow the treads.
    data['portico']=[f.x,f.z,f.a,7.89,4.799,.367,.151,5]
    for k in range(5):
        front=4.799+(5-k)*.367
        f.b(['#a99586','#b5aa9b'][k%2],0,.121+k*.151,front*.5,15.88,.158,front)
        f.b('#dfd0b7',0,.185+k*.151,front,15.887,.037,.061)
    f.b('#d2c9b3',0,8.469,4.723,31.46,1.113,1.005)
    f.b('#eee5d2',0,9.044,4.721,31.605,.164,1.069)
    f.b('#aeaa99',0,7.953,2.372,26.583,.254,4.853)
    for k in range(-8,9):
        f.b('#d9cdb5',k*1.869,8.261,2.287,.249,.421,4.527)
    for x,width in [(-14.617,.901),(-7.227,2.981),(5.964,.835),(12.495,6.557)]:
        f.b('#c9c3ad',x,4.211,4.745,width,8.368,1.032)
        f.b('#b1ae9b',x+.03,4.201,4.113,width*.952,8.283,.592)
        f.b('#bfb8a5',x,.362,4.711,width+.146,.646,1.167)
        f.block(x,4.683,width,1.173,8.69)
    f.b('#cbc4ad',14.284,4.126,2.209,2.976,8.196,4.314)
    f.block(14.284,2.209,2.976,4.314,8.29)
    for side in [-1,1]:
        f.b('#bdb398',side*9.136,4.151,1.409,.49,8.232,2.91)
        f.block(side*9.136,1.409,.55,2.91,8.191)
    for k in range(-2,3):
        x=k*4.888
        f.tube('#514840',(x,7.981,3.446),(x,7.193,3.446),.04,n=5)
        f.e('#554b42',x,7.186,3.446,.324,.121,.324,1)
        f.e('#e6d9b1',x,7.145,3.446,.248,.128,.248,1)
        if abs(k)<2:
            for i in range(3):f.b('#6c5d4a',x,7.387,3.456,1.65,.042,.124,i*2.094)
    # Relief and a slim, painted return in the shade of each raised character.
    for k,c in enumerate('博文楼'):
        u=10.827+1.486*k
        f.txt(c,u-.031,5.289,5.305,.988,1.014,'#353a38',depth=.119,script=True,stretch=True)
        f.txt(c,u,5.336,5.413,.972,1.003,'#e3e5df',depth=.103,script=True,stretch=True)
    f.txt('信息化办公室',-7.222,4.913,5.31,2.606,.438,'#1c3248',depth=.121,stretch=True)
    f.txt('校园网络服务',-7.222,4.429,5.314,2.152,.226,'#2a3e51',depth=.094,stretch=True)
    f.txt('博 文 楼',0,4.898,1.137,1.79,.282,'#dac498',script=True,depth=.053)
    group('博文楼 · 树池与车棚前场',campusZone,'path')
    f.b('#c2bfb1',0,.023,6.138,48.19,.13,12.222)
    for k in range(-7,8):f.b('#a4a092',k*3.123,.096,6.259,.081,.022,11.986)
    for k in range(2):f.b('#aaa798',0,.093,7.133+k*4.312,48,.02,.111)
    group('博文楼 · 砖砌花池、黄杨和车位栏杆',campusZone,'wall')
    for s in [-1,1]:
        f.b('#a75a44',s*15.23,.458,6.059,15.71,.778,2.266)
        f.b('#dac7aa',s*15.23,.879,6.059,15.95,.096,2.39)
        f.b('#775239',s*15.23,.928,6.059,15.69,.045,2.193)
        f.block(s*15.23,6.059,15.71,2.266,.901)
        f.b('#a95e47',s*7.262,.392,4.56,.459,.677,5.68)
        f.b('#dbccb3',s*7.262,.786,4.56,.545,.147,5.699)
        f.block(s*7.262,4.56,.417,5.68,1.295)
        for j in range(15):
            x,_,z=f.pt(s*(7.991+j*1.003),0,6.)
            shrub(x,z,.774+(j%3)*.115,j,.753,.64+.083*(j%4))
        for j in range(17):
            u=s*(8.2+j*.87)
            f.tube('#cfd2ca',(u,.11,9.662),(u,.92,9.662),.029,n=5)
        for h in (.42,.898):
            f.tube('#c8ccc1',(s*8.2,h,9.662),(s*22.16,h,9.662),.035,n=5)
        f.block(s*15.18,9.662,13.96,.084,.92)
        a,_,b=f.pt(s*15.27,0,8.347)
        cycleRow(a,b,16,.871,1.51,.098,36+int(s*7))
        a,_,b=f.pt(s*23.82,0,7.224)
        squareLamp(a,b,s*.691,4.682)
        for v in (-2,-13):
            a,_,b=f.pt(s*25.76,0,v)
            plant4(a,b,'香樟',.89)
        for j in range(5):
            for n in range(6):
                a,_,b=f.pt(s*24.13,2.12+n*3.74,-2.02-j*3.75)
                steelWindow(a,2.12+n*3.74,b,1.98,1.83,f.a+s*pi/2,33+n)
    group()
