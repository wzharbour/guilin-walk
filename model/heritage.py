"""一教为五层中部、四层翼楼，两端各有两组阶梯教室。保留独立楼层和通行宽度。"""
def porch1955(x,z):
    f=Front(x,z)
    shell='#e0dccc';limestone='#dbd7ca';dark='#723027';brass='#b39461'
    group('第一教学大楼 · 三开间与四道浅石竖框',west,'wall')
    for s in [-1,1]:
        _hallWindow(x+s*9.615,2.23,z+.268,1.522,1.825,1,1,5)
        rainPipe(x+s*11.567,z+.414,20.626)
        for j in range(4):
            q=z-2.01-j*3.99
            box('#465968',x+s*12.04,18.84,q,.13,2.19,1.93)
            box(limestone,x+s*12.107,17.69,q,.254,.147,2.21)
        for u in (2.4,7.2):
            f.b('#bcb8ad',s*u,12.422,.62,.943,16.966,.68)
            f.b(shell,s*u,12.378,.819,.781,16.886,.65)
            f.b('#e4dfd4',s*u,20.331,.838,.979,.215,.855)
            f.b('#c7bfb2',s*u,4.443,.839,.947,.344,.891)
        f.b('#bb6245',s*11.898,10.33,.226,.241,20.54,.308)
        f.b('#78332e',s*11.97,10.062,.511,.04,20.12,.042)
    for j in (-1,0,1):
        f.b('#c9c3b2',j*4.8,20.019,.588,4.292,.573,.431)
        f.b('#ded9cb',j*4.8,20.196,.721,4.141,.123,.547)
    # Five-storey central hip-and-gable and the raised, curved corners.
    _hallRoof(x,z-8,24,16,21.175,4.14,True)
    group('红楼 · 深红滴水和正脊山花',west,'canopy')
    for side in (-1,1):
        for s in (-1,1):
            def edge(t):return f.pt(s*(10.48+3.06*t),21.175+.58*t*t,-8+side*(9.21+.37*t))
            for j in range(8):
                p=edge(j/8);q=edge((j+1)/8)
                beam('#713027',p,q,.141,.146,7)
                poly('#dbd6bd',[p,q,f.pt(s*10.722,21.21,-8+side*7.505)])
                poly('#80372a',[p,q,(q[0],q[1]-.18,q[2]),(p[0],p[1]-.18,p[2])])
        far=-8+side*5.57
        f.f('#843931',[(-4.571,22.048,far),(4.571,22.048,far),(0,23.876,far)])
        f.f('#522d2a',[(-3.342,22.234,far+side*.058),(3.342,22.234,far+side*.058),(0,23.391,far+side*.058)])
        f.b('#a74934',0,22.208,far+side*.111,8.342,.184,.256)
        for s in [-1,1]:
            f.tube('#51291d',(0,23.936,far+side*.118),(s*4.631,22.134,far+side*.118),.116,n=6)
            f.tube('#a3533b',(0,23.775,far+side*.244),(s*4.631,21.979,far+side*.244),.083,n=6)
        for j in range(-4,5):
            q=(1.012-abs(j)*.214)
            f.b('#904536',j*.648,22.286+q*.5,far+side*.172,.088,q,.099)
        f.tube('#a7a698',(0,23.956,far),(0,24.54,far),.046,n=6)
    group('一教 · 门厅深檐与暗红木门',west,'wall')
    f.b('#bdb6a6',0,3.507,.356,16.737,.923,.377)
    # Keep the actual 3.6 m moving central opening clear.
    for s in (-1,1):
        f.b('#bcb7a8',s*5.183,1.668,.462,6.368,3.336,.365)
        for u in (2.469,6.9):
            f.b('#cbc7ba',s*u,1.899,.691,1.068,3.794,.685)
            f.b('#928979',s*u,.216,.705,1.103,.432,.732)
        xx=s*4.689
        f.b('#5a211e',xx,1.55,.756,3.382,3.121,.184)
        for k in [-1,1]:
            u=xx+k*.816
            f.b('#7e3328',u,1.569,.85,1.553,2.954,.123)
            for j in range(2):
                f.b('#682b24',u,.349+j*.357,.931,1.309,.281,.046)
            f.b('#303c3c',u,1.951,.947,1.326,1.982,.048)
            for i in [-1,0,1]:
                f.b(dark,u+.327*i,1.96,.977,.051,2.005,.077)
            f.b(dark,u,2.466,.995,1.47,.065,.046)
            f.b(brass,u-k*.623,1.364,1.026,.043,.561,.047)
        pier=7.353*s
        f.b('#d3d1c8',pier,1.974,3.11,1.046,3.948,.98)
        f.b('#c5c5bb',pier,.371,3.114,1.098,.664,1.028)
        f.b('#dbdbd0',pier,3.511,3.109,1.18,.214,1.111)
        f.block(pier,3.11,1.053,.998,3.818)
        for j in range(3):
            f.b('#bbb3a2',pier+j*.115-.1,.99+j*.124,3.608,.066,.095,.018)
    # Three light stone slabs and a water-stained parapet with inset panels.
    for yy,ww,hh,d,c in [(3.847,17.247,.202,3.583,'#bcb9b1'),(4.097,17.736,.361,3.755,shell),(4.275,17.875,.171,3.938,'#dedad0')]:
        f.b(c,0,yy,d/2,ww,hh,d)
    group('一教 · 水刷石阳台压花和挂落',west,'stone')
    for side in (-1,1):
        f.b('#c7c5bb',side*8.505,4.91,2,.27,1.121,3.37)
        f.b('#989783',side*8.505,5.578,2,.411,.184,3.454)
    f.b('#c2c1b7',0,4.909,3.612,17.77,1.308,.335)
    f.b('#888777',0,5.673,3.644,18.064,.267,.497)
    f.b('#dcd9ca',0,5.842,3.659,18.127,.087,.528)
    f.b('#9f9e92',0,3.966,3.826,17.89,.121,.141)
    poles=[-8.77,-6.86,-2.33,2.33,6.86,8.77]
    for l,r in zip(poles,poles[1:]):
        w=r-l;u=(r+l)/2
        for width,h,v,col in [(w-.423,.932,3.794,'#e6e2d6'),(w-.512,.832,3.843,'#aaa99c'),(w-.603,.758,3.873,'#d4d3c8')]:
            f.round(col,u,4.853,v,width,h,.054,.117,2)
    for u in poles:
        for y,W,D,H in [(4.705,.294,.503,1.533),(3.866,.369,.619,.165),(3.665,.204,.481,.237),(3.514,.252,.516,.106)]:
            f.b('#e0dfd4',u,y,3.685,W,H,D)
    # Entrance tablet and the vertically set metal department sign, fixed to
    # the actual porch column rather than a floating UI marker.
    f.b('#dad4c6',0,3.387,.631,3.29,.507,.126)
    f.txt('第一教学大楼',0,3.402,.714,2.879,.323,'#3d3229',script=True,stretch=True,depth=.025)
    f.b('#706d65',-7.353,1.703,3.63,.519,2.587,.052)
    f.b('#bac1bc',-7.353,1.708,3.663,.491,2.531,.032)
    for i,ch in enumerate('生命科学学院'):
        f.txt(ch,-7.353,2.718-i*.4018,3.691,.253,.242,'#212628',stretch=True,depth=.013)
    for yy in (.537,2.886):
        for du in (-.186,.186):f.disc('#dadbd3',-7.353+du,yy,3.694,.022,.014,8)
    for u in (-2.423,):
        f.b('#873429',u,1.916,1.058,.825,1.022,.044)
        f.txt('第一教学大楼',u,2.245,1.089,.705,.106,'#ffedce')
        for j in range(6):f.b('#e9c190',u,2.088-.096*j,1.089,.473 if j%3 else .588,.017,.013)
    f.disc('#523e32',8.626,6.213,.408,.447,.065)
    f.disc('#f0e9d7',8.626,6.213,.452,.401,.038)
    f.txt('6',8.626,6.201,.493,.308,.466,'#9e3930',stretch=True)
    for u in (-5.6,0,5.6):
        f.tube('#9b9989',(u,3.76,2.114),(u,3.602,2.114),.059,n=6)
        f.e('#efead7',u,3.581,2.114,.229,.131,.226,1)
    group('一教 · 雨篷滴痕和檐下机电',photoZone,'close')
    r=Random(6143)
    for j in range(118):
        u=r.uniform(-8.92,8.92);w=r.uniform(.01,.107);h=r.uniform(.037,.223)
        f.f(r.choice(['#6b6d62','#757568','#8a897b','#74756a']),[(u,5.792,3.898),(u+w,5.782,3.898),(u+w*.36,5.78-h,3.898)])
    for s in (-1,1):
        for j in [0,1,3,4,6]:
            u=s*(12+(j+.5)*23/7)
            for k in range(4):
                if r.random()>.511:continue
                y=k*4.12+1.082
                aircon(x+u,y,z-.449,0,1.053)
                f.line('#c2bdab',[(u+.486,y-.035,-.363),(u+.717,y-.137,-.494),(u+.846,y+.369,-.665),(u+.832,y+1.013,-.711)],.026)
        rainPipe(x+s*24.984,z-.541,16.8,'#904434')
        rainPipe(x+s*33.804,z-.541,16.8,'#984633')
        for i in range(2):
            u=s*(7.84+.091*i)
            f.line('#403735',[(u,16.9,.532),(u+.107,13.121,.582),(u-.268,10.472,.467),(u-.142,7.311,.541),(u-.319,5.98,.669)],.02)
        for j in (3.47,6.111):aircon(x+j*s,5.941,z+1.986,0,1.18)
    # contact surfaces below the frame are split to leave free passage
def westernRoom(x,z,w,d):
    f=Front(x,z);height=8.24
    group('西一与西二教室 · 红砖门厅',west,'wall')
    f.b('#af5339',0,height/2,-d/2,w,height,d)
    f.block(0,-d/2,w+.08,d+.16,height)
    f.b('#836b58',0,.197,-d/2,w+.14,.417,d+.176)
    for i in [-2,-1,1,2]:
        for j in [0,1]:
            steelWindow(x+i*3.75,2.195+j*4.12,z,1.97,2.403,0,i+2*j)
    for i in range(5):
        for j in range(2):steelWindow(x+(i-2)*3.474,2.21+j*4.12,z-d,2.119,2.416,pi,i+j)
    for s in [-1,1]:
        for j in range(2):
            for i in range(3):
                steelWindow(x+s*w/2,2.19+j*4.12,z-1.858-i*3.51,1.573,2.367,s*pi/2,i+j)
        rainPipe(x+8.684*s,z+.302,8.343,'#90372c')
        f.b('#b6583a',2.084*s,4.143,.51,.634,8.286,1.254)
        f.b('#8e422f',1.501*s,4.137,.431,.137,8.263,1.009)
    f.b('#b75a3e',0,5.799,.42,3.878,4.851,1.067)
    f.b('#674033',0,1.777,.233,3.057,3.496,.136)
    f.b('#431d1b',0,1.664,.311,2.358,3.211,.135)
    f.b('#374240',0,2.872,.415,2.103,.437,.083)
    for s in (-1,1):
        u=s*.556
        f.b('#80261c',u,1.418,.418,1.079,2.618,.137)
        f.b('#252e2f',u,1.447,.497,.892,2.122,.048)
        for k in (-1,1):
            f.tube('#845042',(u+.382*k,.454,.545),(u-.225*k,1.481,.546),.011,n=4)
            f.tube('#845042',(u-.225*k,1.481,.546),(u+.382*k,2.489,.545),.011,n=4)
        f.b('#b1aa8f',s*.184,1.358,.585,.029,.552,.047)
        f.b('#bbb096',s*.237,1.147,.568,.049,.107,.042)
    f.b('#8f3323',0,2.625,.459,2.284,.125,.13)
    f.b('#8b8173',0,3.396,1.195,3.885,.148,1.946)
    f.b('#beb8a3',0,3.493,1.211,3.912,.093,1.966)
    for j in range(3):f.b('#b4a79a',0,.091-.025*j,.848+.247*j,2.911+j*.29,.116,.312)
    steelWindow(x,6.248,z+.967,2.202,2.447,0,70,4)
    f.b('#646054',0,4.136,.986,.792,.977,.067)
    f.b('#eaddbf',0,4.145,1.035,.756,.928,.04)
    for i,ch in enumerate(['西二教室','（二楼）','西一教室','（一楼）']):
        f.txt(ch,0,4.443-.192*i,1.067,.56 if i%2==0 else .479,.132 if i%2==0 else .103,'#514733',stretch=True)
    for side in [-1,1]:
        f.f('#ac4934',[(0,10.59,1.292),(side*3.048,8.183,1.296),(0,8.18,1.297)])
        f.f('#505253',[(0,10.73,1.506),(side*3.436,8.239,1.506),(side*3.436,8.239,-3.87),(0,10.73,-3.87)])
        f.tube('#803128',(0,10.724,1.531),(side*3.496,8.144,1.537),.138,n=6)
    aircon(x+3.741,1.04,z+.423)
    _hallRoof(x,z-d*.5,w,d,8.613,2.587)
def vines(x,z,height,spread,seed,angle=0,start=.067):
    # Winding, leafless Virginia creeper on old brick. Twigs branch at unequal
    # intervals rather than painting a repeated decal over each wall.
    r=Random(seed);f=Front(x,z,angle)
    colours=['#685139','#776045','#654831','#674d36','#846c4e','#573e31','#977554']
    path=[];u=0
    for i in range(20):
        t=i/19
        v=.122+r.uniform(-.045,.061)
        u+=r.uniform(-spread*.071,spread*.083)
        path.append((u+.137*sin(t*9.66),start+(height-start)*t,v))
    for index,(p,q) in enumerate(zip(path,path[1:])):
        a=index/19
        f.tube('#62452e',p,q,.068*(1-a*.88),.063*(1-a*.88),5)
        if index<2 or r.random()<.14:continue
        for s in (-1,1):
            if r.random()<.34:continue
            b=p
            dx=s*spread*r.uniform(.25,1.14)/6;dy=r.uniform(.026,.58)
            for j in range(6):
                u=b[0]+dx+r.uniform(-.103,.126);v=b[1]+dy+r.uniform(-.31,.332)
                if v>height+.157:v=height+.125-r.random()*.37
                c=(u,v,r.uniform(.078,.183))
                f.tube(r.choice(colours),b,c,.021-j*.00281,.018-j*.00281,4)
                for k in range(r.randrange(1,4)):
                    du=r.uniform(-.306,.29)+dx*.377;dv=r.uniform(-.45,.52)
                    spot=(u+du,v+dv,c[2]-.051)
                    width=r.uniform(.006,.014)
                    f.f(r.choice(colours),[(u-width,v,c[2]),(u+width,v+.006,c[2]),spot])
                    if r.random()<.128:
                        f.f(r.choice(['#804d2d','#a36a3d','#707239','#5c6534']),[spot,(u+du-.067,v+dv-.07,c[2]+.021),(u+du+.021,v+dv-.129,c[2]+.064),(u+du+.066,v+dv-.052,c[2]+.022)])
                b=c
