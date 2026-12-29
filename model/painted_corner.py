"""餐厅西北角。墙上的跑步小厨师和蒸笼是按实拍主题另绘的图案。
在圆柱的展开面上绘制，再映射到圆弧。无需外部贴图或照片。
"""
def curvedWall():
    x,z,R=-444.371,-36.548,3.783
    center=1.25*pi
    def project(u,y,r=0):
        a=center+u/R
        return (x+(R+r)*sin(a),y,z+(R+r)*cos(a))
    def band(c,a,b,lo,hi,r,step=.282):
        n=max(1,math.ceil((b-a)/step))
        for i in range(n):
            u=a+(b-a)*i/n;v=a+(b-a)*(i+1)/n
            poly(c,[project(u,lo,r),project(v,lo,r),project(v,hi,r),project(u,hi,r)])
    def paint(c,pts,r):
        poly(c,[project(a,b,r) for a,b in pts])
    def oval(c,a,b,w,h,r,n=16):
        paint(c,[(a+w*cos(i*tau/n),b+h*sin(i*tau/n)) for i in range(n)],r)
    def stroke(c,pts,w,r):
        for (a,b),(u,v) in zip(pts,pts[1:]):
            t=w/(2*math.hypot(a-u,b-v));p=(v-b)*t;q=(a-u)*t
            paint(c,[(a+p,b+q),(a-p,b-q),(u-p,v-q),(u+p,v+q)],r)
    group('香樟苑 · 转角弧墙和弧顶',laneZone,'main')
    upright('#e5d8c0',x,.028,z,R,15.817,72)
    upright('#c8b79f',x,15.828,z,R+.047,.201,72)
    upright('#978d83',x,16.021,z,R-.12,.039,72)
    for j in range(16):
        a,b,c=project((j-7.5)*.615,0,-.257)
        hit(a,c,.694,.694,15.8)
    group('香樟苑 · 童画跑道与厨房',laneZone,'metal')
    ink='#4a3428';sugar='#fff3d4';red='#bd452b';sun='#f5b719'
    band('#6b9345',-4.48,4.55,.067,.421,.021)
    band('#7e4b35',-4.48,4.55,.394,.612,.022)
    for j in range(-10,10):
        band('#b4704b',.44*j,.44*j+.411,.416,.578,.032)
    for j in [-4.024,-1.542,1.557,3.814]:
        for a,b,r in [(j,.448,.393),(j+.369,.473,.291),(j-.282,.48,.204)]:
            oval('#549657',a,b,r,.146,.045,10)
    # The kitchen skyline and some drifting, two-tone steam.
    for j in range(6):
        for i in range(4):
            a=-3.101+i*.272+(j%2)*.109
            if j==5 and i%2:continue
            band('#be5f36',a,a+.253,.627+j*.148,.756+j*.148,.051)
    oval(ink,-2.494,.821,.139,.187,.076)
    band(ink,-2.63,-2.362,.613,.835,.082)
    for j,(a,b) in enumerate([(-3.29,2.13),(-2.23,4.566),(.446,3.207),(2.866,4.899),(3.8,1.912)]):
        for d,dy,w,h in [(-.289,0,.224,.133),(.281,.013,.232,.123),(0,.065,.323,.203)]:
            oval('#938574',a+d,b+dy,w+.024,h+.022,.038)
            oval(sugar,a+d,b+dy,w,h,.052+j*.002)
        band(sugar,a-.348,a+.379,b-.103,b+.042,.067)
    for j in range(11):
        if j in [3,4,8]:continue
        a=-3.77+j*.754;b=3.048+.433*sin(j*1.644)
        oval('#955321',a,b,.118,.173,.06,10)
        oval('#f9cd3c',a,b,.097,.151,.074,10)
        band('#c17626',a-.025,a+.025,b-.078,b+.088,.085)
    # Original campus chef in mid stride, wok, steam, striped scarf and tall toque.
    u=-.779
    for path in [[(u-.003,1.494),(u-.298,1.11),(u-.719,1.09)],[(u+.036,1.374),(u+.25,1.211),(u+.463,.697)]]:
        stroke(ink,path,.214,.082)
        for a,b in path:oval(ink,a,b,.118,.107,.089)
    for a,b in [(u-.74,1.126),(u+.497,.719)]:
        oval(ink,a,b,.182,.107,.099,12)
        band('#fff1cc',a-.158,a+.157,b-.072,b-.042,.117)
    for s in [-1,1]:
        path=[(u+.217*s,1.862),(u+.429*s,1.69),(u+.66*s,1.897+.162*s)]
        stroke(ink,path,.226,.094);stroke(sugar,path,.155,.104)
        a,b=path[-1]
        oval(ink,a,b,.135,.124,.119)
        oval('#efa773',a,b,.103,.092,.13)
    oval(ink,u,1.6,.367,.424,.128)
    oval('#fbedd3',u,1.619,.341,.397,.137)
    band('#474341',u-.321,u+.331,1.362,1.421,.147)
    for j in range(2):oval('#846d5a',u+.027,1.53+.151*j,.035,.035,.154,7)
    oval(ink,u+.049,2.191,.468,.414,.15,24)
    oval('#f8bc88',u+.075,2.14,.391,.33,.164,20)
    for s in [-1,1]:
        oval(ink,u+.125+.171*s,2.171,.034,.059,.181,9)
        oval('#dd8060',u+.125+.237*s,2.062,.061,.034,.179,9)
    stroke(ink,[(u+.075,2.06),(u+.153,2.011),(u+.225,2.055)],.026,.197)
    for i in range(3):
        a=u-.298+.312*i;b=2.657+.117*(1-abs(i-1))
        oval(ink,a,b,.278,.241,.207)
        oval('#fff8e8',a,b,.251,.219,.225+i*.004)
    band('#fffcf0',u-.387,u+.394,2.388,2.66,.25)
    band(ink,u-.393,u+.393,2.378,2.414,.269)
    stroke(red,[(u-.621,1.92),(u-.356,1.821),(u-.195,1.872),(u+.281,1.8)],.106,.191)
    stroke(ink,[(u+.637,1.975),(u+.872,2.381)],.046,.165)
    oval(ink,u+.935,2.478,.147,.184,.18,10)
    for i in [-1,0,1]:band(sugar,u+.92+.066*i,u+.945+.066*i,2.448,2.565,.198)
    # Yellow exposed pipes follow the curve, casting their own shadows.
    group('香樟苑 · 黄管、抱箍与阀箱',laneZone,'street')
    def conduit(points,r=.063):
        for (a,b),(c,d) in zip(points,points[1:]):
            n=max(1,math.ceil(abs(a-c)/.48))
            line=[project(a+(c-a)*j/n,b+(d-b)*j/n,.174) for j in range(n+1)]
            for p,q in zip(line,line[1:]):beam('#dc8e1e',p,q,r,n=8)
            p=project(a,b,.177);q=project(a,b,.009)
            beam('#826445',p,q,r*1.067,n=6)
    conduit([(-4.598,3.799),(-3.477,3.799),(-3.477,2.691),(-1.957,2.691),(-1.957,4.08),(.814,4.08),(.814,1.032),(3.87,1.032),(3.87,5.83),(4.463,5.83)])
    conduit([(.839,2.604),(1.279,2.604),(1.279,1.952),(2.22,1.952),(2.22,3.641),(3.842,3.641)],.041)
    for j,(a,b) in enumerate([(1.289,2.608),(2.27,1.973),(3.3,3.621)]):
        q=Front(x,z,center+a/R)
        q.b('#9f691b',0,b,R+.159,.681,.684,.351)
        q.b('#f3bf30',0,b,R+.362,.628,.637,.073)
        q.txt('?' if j!=1 else '!',0,b,R+.413,.442,.482,'#fff8d8',depth=.033)
        for s in [-1,1]:
            for k in [-1,1]:q.disc('#956325',.253*s,b+.255*k,R+.412,.02,.021,6)
    # Grass wraps the drum and rounds off the junction.
    group('香樟苑 · 转弯草坪',laneZone,'grass')
    for i in range(23):
        a=-4.76+i*.441;b=a+.441
        poly('#a1a15d',[project(a,.097,.015),project(b,.097,.015),project(b,.097,1.983),project(a,.097,1.983)])
    group('香樟苑 · 白石侧缘',laneZone,'stone')
    for i in range(23):
        a=-4.76+i*.441;b=a+.441
        p=project(a,.102,1.948);t=project(b,.102,1.948)
        box('#d7cbbb',(p[0]+t[0])/2,.116,(p[2]+t[2])/2,math.dist(p,t)-.014,.184,.165,center+(a+b)/2/R)
    lawnHydrant(-448.563,-39.641,.107)
    box('#b8ac97',-447.609,.115,-40.62,1.18,.052,.736,.643)
    box('#77746a',-447.609,.148,-40.62,.996,.028,.565,.643)
def serviceSteps():
    q=Front(-434.64,-37.968,pi+.01055)
    group('香樟苑 · 北面玻璃门和红挑檐',laneZone,'main')
    q.b('#e7dccc',0,2.249,.201,12.294,4.386,.434)
    for j in range(6):
        x=(j-2.5)*1.446
        q.b('#27383d',x,1.936,.522,1.426,2.934,.233)
        q.b('#4c6162' if j%2 else '#667776',x,1.93,.662,1.315,2.854,.048)
        q.b('#292c2d',x,2.815,.721,1.363,.061,.074)
        q.b('#242722',x+.645,1.873,.725,.062,2.72,.074)
        if j in [2,3]:q.b('#cfc9ba',(j-2.5)*.314,1.648,.798,.043,.754,.05)
    q.b('#c14327',0,4.217,1.941,12.26,.316,3.467)
    q.b('#81392c',0,4.08,1.953,12.112,.18,3.462)
    q.b('#e6dece',0,4.37,3.616,12.335,.11,.16)
    for i in range(4):q.b('#c7bcaa',0,.097+.137*i,1.773-.17*i,9.93-.298*i,.147,3.053-.34*i)
    q.block(0,1.922,9.726,2.717,.576)
def stairGlass():
    # The corner looking down the service lane is capped at the top, unlike
    # the round-bottomed windows on the lawn side of the building.
    q=Front(-445.297,2.334,-pi/2+.01055)
    group('香樟苑 · 西南转角拱形楼梯窗',laneZone,'main')
    q.b('#e8dfca',0,8.189,.111,5.581,15.698,.547)
    for w,v,c in [(1.462,.451,'#ae9c85'),(1.374,.502,'#fff1d9'),(1.267,.566,'#343431')]:
        q.disc(c,0,13.732,v,w,.129,24)
        q.b(c,0,8.077,v,w*2,11.315,.135)
    for k in range(7):
        for j in [-1,1]:
            q.b(['#607477','#51676d','#7a8987','#677976'][(j+2*k)%4],.601*j,3.28+k*1.564,.65,1.145,1.438,.046)
    for i in range(6):q.b('#6a5e4c',0,13.861+i*.141,.658,2.315-.091*i,.035,.055)
    for j in [-1,1]:q.b('#373b39',j*1.19,8.015,.664,.07,11.209,.102)
    q.block(0,.289,5.512,.764,15.65)
    for u,length in [(-27.39,7.18),(-10.416,8.304)]:
        q.b('#b3422c',u,4.066,1.367,length,.221,2.786)
        q.b('#d8c5ac',u,4.226,1.376,length+.099,.115,2.856)
        q.b('#a63624',u,3.937,2.743,length,.22,.143)
