"""OSM park boundaries, ponds and housing block outlines, local survey plane (+z south).
Walks, gardens and period buildings are designed for this game."""
outskirts='20 · 徐汇街区与公园'
boundaryData=json.loads((base/'landuse.json').read_text(encoding='utf8'))
data['precincts']=[boundaryData[str(i)] for i in (202758815,256182986,543913615,1431164022,1535109338)]
def lakeFront(points):
    r=points[:-1] if points[0]==points[-1] else points
    data['ponds'].append(r)
    if ringArea(r)>0:r=r[::-1]
    poly('#507c74',[(x,.024,z) for x,z in r])
    for j,(a,b) in enumerate(zip(r,r[1:]+r[:1])):
        strip('#b9af96',a,b,.558,.047,0,.094)
        if j%2==1:
            for i in (-1,0,1):
                ball(('#948f78','#b7a792','#777f78')[i],a[0]+i*.61,.082,a[1]+i*.45,.619,.264+.137*abs(i),.631,0)
def gardenBridge(x,z,w,d,angle,arch=.5):
    f=Front(x,z,angle)
    data['bridges'].append([x,z,w,d,angle,arch])
    def y(t):return .079+arch*max(0,1-(2*t/d)**2)
    for j in range(24):
        a=(j/24-.5)*d;b=a+d/24
        f.f('#bcb29d' if j%2==0 else '#c9bca1',[(-w/2,y(a),a),(-w/2,y(b),b),(w/2,y(b),b),(w/2,y(a),a)])
        for s in (-1,1):
            u=s*w/2
            f.f('#65554a',[(u,y(a),a),(u,y(b),b),(u,y(b)-.41,b),(u,y(a)-.41,a)])
            for h in (.36,.895):f.tube('#79432b',(u,y(a)+h,a),(u,y(b)+h,b),.059,n=6)
            if j%2==0:
                f.b('#8c4935',u,y(a)+.46,a,.153,1.18,.153)
                f.e('#e6d6b3',u,y(a)+1.15,a,.11,.157,.11)
    for s in (-1,1):lineHit(*pos2(f,s*w/2,-d/2),*pos2(f,s*w/2,d/2),.108,1.36+arch)
def pagoda(x,z,r,n=6,angle=0):
    # The upturned eave is a continuous fan of curved tiled strips per bay.
    f=Front(x,z,angle);warm='#5c3429';scale=r/3.56
    def pt(i,R,h):
        a=tau*i/n
        return R*cos(a),h,R*sin(a)
    ring=[pos2(f,r*cos(i*tau/n),r*sin(i*tau/n)) for i in range(n)]
    ext('#b4a58f',ring,.208,-.022,top='#c7baa3')
    for j in range(n):
        u,h,v=pt(j,r*.893,.19);a,b,c=pt(j+1,r*.893,.19)
        f.tube(warm,(u,h,v),(u,3.418,v),.143,n=9)
        f.block(u,v,.303,.303,3.422)
        f.tube('#b3a48d',(u,.165,v),(u,.482,v),.227,n=8)
        for t in (2.699,2.994,3.308):f.tube(warm,(u,t,v),(a,t,c),.112,n=6)
        if j not in [0,n//2,n-1]:
            f.tube('#663522',(u,.61,v),(a,.61,c),.229,n=6)
            f.tube(warm,(u,1.103,v),(a,1.103,c),.071,n=6)
            lineHit(*pos2(f,u,v),*pos2(f,a,c),.329,1.142)
        for k in range(9):
            t=k/8;s=(k+1)/8
            def roofPoint(t,d):
                height=3.416+scale*(2.54*(1-d)**2.2+.87*(2*t-1)**4*d**3)
                return ((1-t)*u+t*a)*1.421*d,height,((1-t)*v+t*c)*1.421*d
            for l in range(6):
                e=l/6;g=(l+1)/6
                if k<8:
                    # At the cap every bay converges to the same point.
                    strip=[roofPoint(t,e),roofPoint(s,g),roofPoint(t,g)] if l==0 else [roofPoint(t,e),roofPoint(s,e),roofPoint(s,g),roofPoint(t,g)]
                    f.f('#4c5355' if k%2 else '#565a5a',strip)
                f.tube('#393e40',roofPoint(t,e),roofPoint(t,g),.101 if k==0 else .037,n=5)
            if k<8:f.tube('#594134',roofPoint(t,1),roofPoint(s,1),.119,n=5)
        f.tube(warm,(u,3.022,v),(1.386*u,3.862,1.386*v),.084,n=6)
    f.e('#414641',0,3.582+2.54*scale,0,.259,.408,.259,1)
    f.tube('#3e4144',(0,3.53+2.54*scale,0),(0,4.312+2.54*scale,0),.154,.027,8)
def flowerWall(x,z,s):
    f=Front(x,z,-s*pi/2)
    # 23 openwork windows per side of the 83 m passage.
    for k in range(23):
        step=83/23;u=(k-11)*step
        tone=('#e3dcce','#f1ead9','#e7dbce')[k%3]
        h=2.807+.245*cos(.68*k)
        f.b(tone,u,.553,0,step+.014,1.107,.317)
        f.b(tone,u,(2.173+h)/2,0,step+.014,h-2.173,.317)
        for j in [-1,1]:f.b(tone,u+j*(step+1.223)*.25,1.64,0,(step-1.223)*.5,1.081,.317)
        f.b('#4b5054',u,h,0,step+.045,.127,.648)
        f.b('#5f605b',u,h+.107,0,step+.025,.157,.354)
        f.b('#645e57',u,1.094,.012,1.442,.128,.469)
        for j in range(-2,3):
            if k%3==0:f.b('#6c6459',u+j*.211,1.633,0,.056,1.097,.114)
            elif k%3==1:
                f.b('#71756f',u,1.628+j*.197,0,1.28,.056,.092)
                f.b('#71756f',u+j*.21,1.62,0,.055,1.126,.111)
            else:
                for l in range(4):
                    a=l*pi/2;b=a+pi/2;r=(j+3)*.114
                    f.tube('#666764',(u+r*cos(a),1.636+r*sin(a),0),(u+r*cos(b),1.636+r*sin(b),0),.03,n=4)
        if k%3==2:f.b('#676967',u,1.634,0,1.252,.076,.074)
    f.block(0,0,83,.354,3.3)
def traditionalGate(f,name,angle=0):
    for j in (-1,1):
        f.b('#e0d7c2',j*3.818,1.944,0,2.13,3.896,.917)
        f.b('#47372f',j*2.68,1.851,0,.268,3.77,.825)
        f.block(j*3.818,0,2.421,.926,4.02)
        f.b('#555450',j*3.807,.23,0,2.506,.452,1.114)
    f.b('#ede6da',0,3.617,0,9.83,1.079,.885)
    f.b('#49372c',0,3.718,.541,4.572,.839,.229)
    f.txt(name,0,3.762,.673,3.988,.61,'#ecd19a',script=True,depth=.046)
    simpleRoof(f,10.2,1.597,4.196,1.073,'#3b464e')
    for j in [-1,1]:f.e('#b84729',j*2.316,2.772,.902,.216,.334,.216,1)
def boulevard(start,end,width):
    pave([start,end],width,'#787974',.012)
    for s in (-1,1):
        strip('#d1bea5',start,end,3.68,.029,s*(width/2+1.872))
        strip('#f4cc67',start,end,.12,.033,.146*s)
        l=math.dist(start,end)
        for i in range(1,int(l-4),10):
            a,b=[tuple(start[j]+(end[j]-start[j])*u/l for j in (0,1)) for u in (i,i+4.97)]
            strip('#f4ecd2',a,b,.163,.034,width*.26*s)
def gardenDistrict():
    r=random.Random(1261)
    group('漕宝路与康健路',outskirts,'road')
    boulevard((-500,-476),(-12,-669),17.4);boulevard((-12,-669),(690,-682),17.4)
    boulevard((26,-432),(241,-439),10.2);boulevard((241,-439),(573,-371),10.2)
    # Only the paths that run out to the road interrupt the planted edges.
    group('桂林公园 · 桂花林、康健园 · 林间草地',outskirts,'grass')
    reserve(-232,-712,-12,-392);reserve(34,-429,598,-203)
    for boundary in data['precincts'][:2]:
        pp=boundary[:-1]
        if ringArea(pp)>0:pp=pp[::-1]
        poly('#82985b',[(x,-.044,z) for x,z in pp])
    group('两园 · 水岸与池塘',outskirts,'main')
    for ident in (406937047,406937048,1219916166,407109913):lakeFront(boundaryData[str(ident)])
    gardenBridge(-38.1,-509,3.45,31.254,0,.58)
    gardenBridge(222.45,-310.31,4.72,42.82,pi/2,.85)
    gardenBridge(323.26,-316.53,3.28,36.38,pi/2,.49)
    gardenBridge(433.82,-264.74,3.87,64.214,0,.82)
    group('桂林公园 · 龙墙与四教厅',outskirts,'main')
    traditionalGate(Front(-80,-417),'桂林公园')
    traditionalGate(Front(-80,-505),'二 道 门')
    for s in (-1,1):flowerWall(-80+s*2.895,-460.931,s)
    q=Front(-89,-594,.185)
    solidWalls(q,31.67,13.9,4.83,'#e3d7bf');regBox(q,31.67,13.9,'四教厅')
    simpleRoof(q,32.31,16.48,4.906,4.139,'#3b494c',1.721)
    for j in range(-5,6):
        u=j*2.917
        q.b('#603727',u,2.29,7.063,2.691,4.06,.176)
        for k in range(-2,3):q.b('#b3ab8e',u+k*.459,2.81,7.172,.383,2.244,.041)
        q.tube('#58342b',(u,.123,8.37),(u,4.922,8.37),.129,n=8);q.block(u,8.37,.329,.329,4.88)
    q.b('#5a3c2c',0,4.39,8.69,4.611,.884,.211)
    q.txt('四 教 厅',0,4.414,8.842,3.791,.538,'#ffd786',script=True)
    for args in [(-59,-520,3.443,6,.23),(-146,-542,3.17,4,.15),(-107,-548,3.97,6,.11),(135,-305,4.291,6,0),(284,-329,3.93,6,.04),(451,-302,4.24,4,.34)]:pagoda(*args)
    for x,z in [(-66,-510),(-53,-527),(-116,-542),(-140,-547),(-148,-534),(-123,-493),(195,-303),(251,-346),(296,-259)]:
        for i in range(6):
            a,b=x+r.uniform(-2.51,2.51),z+r.uniform(-2.2,2.2);h=r.uniform(.661,2.13)
            ball(r.choice(['#918578','#6f736e','#a39f8f']),a,h*.624,b,r.uniform(.51,1.27),h,r.uniform(.728,1.24),1)
            hit(a,b,1.26,1.34,h*1.56)
    group('康健园 · 湖心茶室与游船',outskirts,'main')
    q=Front(185.461,-359.245,1.276)
    for i in (-1,1):
        for j in range(5):q.b('#d6ccb8',(j-2)*4.441,1.85,i*3.92,.454,3.79,.458);q.block((j-2)*4.441,i*3.92,.46,.46,3.971)
    q.b('#cfc1a4',0,.068,0,21.15,.163,9.736)
    simpleRoof(q,20.88,9.778,3.851,1.476,'#786656')
    for j in range(-2,3):
        q=Front(210.15+j*2.375,-367.692+j*1.924,(j-1)*.98)
        q.e('#514a44',0,.207,0,.693,.291,1.418,1)
        q.e(('#c59a36','#e2e2ca','#588e9e')[j%3],0,.36,0,.664,.299,1.4,1)
        q.b('#63402b',0,.638,.21,1.142,.124,.214)
        for k in (-1,1):q.b('#beccb0',k*.587,.845,.137,.066,.944,.068)
        q.b('#e6ce97',0,1.319,.139,1.428,.109,1.177)
    q=Front(92.08,-218.28,-.033)
    for k in (-1,1):
        q.b('#9a8973',k*6.92,1.896,0,3.227,3.794,2.02);q.block(k*6.92,0,3.25,2.1,3.873)
        q.b('#d6ba8b',k*6.92,3.903,0,3.642,.343,2.356)
    q.b('#d4c5af',0,3.872,0,12.513,.518,1.025)
    q.b('#474136',0,3.851,.529,5.61,1.119,.08)
    q.txt('康 健 园',0,3.934,.598,4.374,.716,'#f3d48d',script=True,depth=.087)
    group('公园 · 弯道与铺装',outskirts,'road')
    pathsG=[[(-11,-414),(-80,-413),(-80,-514),(-89,-539),(-109,-566),(-91,-582)], [(-32,-423),(-38,-489),(-38,-531),(-54,-555),(-78,-572),(-98,-573),(-138,-532),(-136,-486),(-124,-446),(-80,-426)], [(-81,-514),(-61,-520),(-38,-531)], [(-80,-516),(-108,-533),(-129,-521),(-144,-510)],[(92,-195),(92,-225),(101,-256),(135,-305),(168,-309),(203,-310),(245,-310),(283,-329),(303,-316),(344,-316),(361,-316)],[(23,-287),(62,-278),(133,-292),(192,-289),(245,-254),(278,-246),(300,-233),(404,-219),(435,-228),(465,-221),(507,-214)],[(133,-304),(162,-368),(196,-392),(295,-383),(373,-362),(440,-330),(506,-284),(547,-277),(571,-259)],[(242,-306),(225,-273),(248,-254)],[(276,-248),(306,-270),(316,-286),(378,-269),(395,-248)],[(435,-231),(434,-298),(465,-331)],[(90,-227),(123,-239),(169,-238),(242,-247)],[(377,-362),(407,-328),(388,-307)]]
    for j,pts in enumerate(pathsG):pave(pts,5.11 if not j else 3.56,'#c4b59c',.032)
    def nearTrail(x,z):
        for pts in pathsG:
            for (a,b),(c,d) in zip(pts,pts[1:]):
                t=min(1,max(0,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)))
                if (x-a-t*(c-a))**2+(z-b-t*(d-b))**2<13:return True
        return False
    for k,(x1,x2,z1,z2,count) in enumerate([(-184,-25,-647,-416,560),(45,554,-399,-218,1400)]):
        chosen=[]
        for j in range(count):
            x,z=round(r.uniform(x1,x2),3),round(r.uniform(z1,z2),3)
            if not within(x,z,data['precincts'][k]) or any(within(x,z,b) for b in data['ponds']):continue
            if any((x-u)**2+(z-v)**2<75 for u,v in chosen):continue
            if not k and ((-91<x<-69 and z>-514) or (-112<x<-66 and -609<z<-571)):continue
            if k and ((-377<z<-337 and 172<x<197) or (75<x<110 and z>-236)):continue
            if nearTrail(x,z) or any(abs(x-u)<5 and abs(z-v)<5 for u,v in [(-59,-520),(-146,-542),(-107,-548),(135,-305),(284,-329),(451,-302)]):continue
            if len(chosen)>=[128,264][k]:break
            chosen.append((x,z));plant4(x,z,r.choice(['香樟','梧桐','常绿','垂柳' if k else '常绿','樱花' if not k else '水杉']),r.uniform(.612,1.185))
    for a in [('kangjian','康健园',92,-210,92,-220,.095,'从冠生园路沿树荫走向湖边'),('waterWalk','康健园 · 游船与小桥',197.43,-310.41,237,-328,.025,'过水桥到对岸的草地和木亭'),('guilin','桂林公园',-79.89,-409.78,-80,-417,.183,'走过龙墙花窗，沿小径寻找山石和亭子'),('gardenTea','桂林公园 · 六角亭',-63.98,-514.93,-58.74,-519.61,.155,'六角攒尖顶，台基由太湖石围合')]:guide(*a,'周边')
    group()
    cityBlocks()
def archSign(f,name,span=6.05):
    for j in (-1,1):
        u=j*(span+.521)
        f.b('#cab292',u,2.38,0,1.189,4.762,1.41);f.block(u,0,1.22,1.45,4.871)
        f.b('#725442',u,4.629,0,1.552,.236,1.74)
        f.b('#e4cfaa',u,4.902,0,1.781,.308,1.961)
        f.b('#ae8b61',u,.471,0,1.322,.883,1.546)
        f.b('#e7d4b3',u,2.484,.726,.661,2.833,.138)
    def y(i):return 4.912+2.431*(1-(i/16)**2)
    for i in range(-16,16):
        a=i*span/16;b=(i+1)*span/16
        f.b('#d5bc94',(a+b)/2,(y(i)+y(i+1))/2,0,(b-a)*1.037,.885,1.199)
        f.tube('#8a6a48',(a,y(i)+.497,.473),(b,y(i+1)+.497,.473),.102,n=5)
    f.disc('#9c6f3b',0,7.344,.713,.431,.111)
    f.b('#cbaa7e',-span-5.613,1.179,0,8.729,2.374,.624)
    f.block(-span-5.613,0,8.729,.674,2.396)
    f.b('#f0ddbb',-span-5.613,1.257,.334,8.569,1.68,.072)
    f.txt(name,-span-5.613,1.413,.406,7.69,.694,'#7f4f2e',script=True,depth=.063)
def cityBlocks():
    r=random.Random(8035)
    group('上师大新村 · 里弄与拱门',outskirts,'wall')
    reserve(-454,104,-57,331);reserve(-601,191,-457,334)
    f=Front(-67.96,163.46,pi/2)
    archSign(f,'上师大新村',5.32)
    f.b('#184f49',5.871,2.212,.819,.791,.522,.055);f.txt('70 弄',5.871,2.228,.858,.7,.225,'#f8edd8')
    for x,z,w in [(-139,277,48),(-272,292,57),(-367,277,62),(-366,306,63)]:
        f=Front(x,z,.035 if z<240 else .117)
        regBox(f,w,12.59,'')
        solidWalls(f,w,12.59,18.58,r.choice(['#e1cdae','#ddd4ba','#dacda9']))
        simpleRoof(f,w,12.591,18.585,1.512,'#555450',.413)
        for side in [-1,1]:
            q=frame(f,0,side*6.306,0 if side>0 else pi)
            count=round(w/5.036)
            for i in range(count):
                u=(i-(count-1)*.5)*w/count
                for j in range(6):
                    y=j*3.066+1.765
                    if i%3==0 and not j:entryGlazing(frame(q,u,0),2.2,2.651);continue
                    slimPane(q,u,y,2.798,1.614,i+j,.097,edge='#e9e3d2')
                    if side==1 and i%2:
                        q.b('#a09a8e',u,y-.704,.563,3.487,.167,1.18)
                        q.b('#c3c7ba',u,y+.24,1.066,3.425,1.88,.156)
                        for k in range(-1,2):facing(q,u+k*1.1,y+.568,1.165,.99,.998,'#717f81')
    group('新村 · 树池与便道',outskirts,'road')
    pave([(-16,163.46),(-68,163.46),(-110,163.46),(-111,213.17),(-178,209),(-187,198),(-265,201),(-324,195)],5.37,'#9e978c',.036)
    pave([(-180,109),(-181,252),(-183,311)],5.381,'#9e978c',.037)
    for z in (106,135,154,186,236):
        for j in range(10):
            u,v=-323.4+19.3*j,z-.81*j
            if not any(abs(u-x)<w*.5+1.17 and abs(v-y)<d*.5+1.17 for x,y,w,d,_ in data['buildings']):
                plant4(u,v,'梧桐' if j%3==1 else '常绿',.792+.077*(j%3))
    for u in [-56,-50,-43,-36,-30]:
        for s in [-1,1]:plant4(u,163.46+5.651*s,'香樟',.881)
    for j in range(7):
        plant4(-409+j*14.26,257-j*1.6,'香樟',.95)
    guide('village','上师大新村',-42.02,163.32,-68,165,.138,'从桂林路 70 弄的拱门走进老式住宅街区','周边')
    group('上师大科技园 · 创新创业片区',outskirts,'wall')
    for i,(x,z,w,d,n) in enumerate([(-572,224,48,17.5,5),(-493,214,46,16,5),(-570,250,46,14,3),(-493,246,58,18,4),(-497,279,54,16,4),(-497,315,57,19,5)]):
        f=Front(x,z,.119)
        regBox(f,w,d,'创业园' if i==1 else '')
        floorBlock(f,w,d,n,3.418,'#9a6451' if i%2 else '#d2c9b7','创新创业园' if i==1 else '',flatTop=True,spacing=4.661)
        if i in (0,1):
            for j in range(-3,4):f.b('#747b76',j*1.541,n*1.705,-d*.5-.19,1.225,n*3.45,.531)
    f=Front(-536.7,197.11,pi+.116)
    f.b('#80756b',14.36,1.234,0,13.831,2.351,.847);f.block(14.36,0,13.91,.918,2.424)
    f.txt('上海师范大学科技园',14.36,1.414,.459,12.16,.686,'#f8e7c1',script=True,depth=.064)
    f.txt('创新创业园',14.36,.706,.458,5.417,.337,'#e1cc9f')
    for j in range(7):f.b('#ae5735',6.6-j*.38,1.61+.152*j,0,.25,3.217+.303*j,.885)
    pave([(-536.7,179),(-536.7,211),(-534,256),(-528,288),(-526,328)],6.36,'#898b83',.021)
    guide('startup','上师大创业园',-545,187.8,-551,198,.11,'西南片区的园区入口，沿支路看改造后的旧厂房','周边')
    group('虹漕南路西 · 党校校园',outskirts,'wall')
    reserve(-1003,-173,-637,267)
    for j,(x,z,w,d,n) in enumerate([(-699,-89,82,23,6),(-803,-112,75,19,5),(-899,-106,69,28,5),(-892,-43,99,23,5),(-770,-31,78,32,7),(-683,8,65,21,5),(-891,52,81,21,6),(-802,70,67,24,7),(-723,84,68,27,5),(-890,129,95,23,6),(-792,141,74,18,6),(-695,155,77,27,6),(-847,212,85,21,6),(-719,216,81,20,4)]):
        f=Front(x,z,.042)
        regBox(f,w,d,'市委党校' if j==8 else '')
        floorBlock(f,w,d,n,3.73,('#a8654c','#ba805b','#d7c193')[j%3], '教学楼' if j==8 else '',flatTop=j%2==1,spacing=5.21)
    group('虹漕南路 200 号 · 门前广场',outskirts,'main')
    f=Front(-636.52,92.86,pi/2)
    for s in [-1,1]:
        f.b('#a66044',s*8.194,2.032,0,1.528,4.064,2.11);f.block(s*8.194,0,1.56,2.17,4.316)
        f.b('#ebdbb8',s*8.194,4.15,0,1.875,.245,2.411)
    f.b('#ae957d',18.913,1.482,0,20.34,2.884,.631)
    f.block(18.913,0,20.34,.664,2.97)
    f.txt('中共上海市委党校',18.96,1.917,.36,17.12,.87,'#87392b',script=True,depth=.066)
    f.txt('上海行政学院',18.96,.941,.359,11,.667,'#77382a',script=True,depth=.06)
    f.b('#d5c6aa',0,.008,0,63,.074,15.41)
    for a,b in [(-164,63),(103,243)]:
        for k in range(a,b,4):
            box('#a86e55',-637,.99,k,.482,1.978,.465)
            box('#e2d4b9',-637,2.035,k,.563,.143,.554)
        for y in (.36,1.579):box('#575c54',-637,y,(b+a)*.5,.086,.11,b-a)
        hit(-637,(a+b)*.5,.344,b-a,1.954)
    for pts in [[(-618,93),(-668,93),(-668,114),(-957,114)],[(-956,-141),(-956,182),(-652,182),(-652,-142),(-956,-141)],[(-951,-68),(-642,-64)],[(-955,31),(-648,38)],[(-850,-134),(-850,214)],[(-753,184),(-764,36)]]:pave(pts,6.98,'#95968a',.027)
    for k in range(22):
        z=-137+k*17.21
        for x in (-969,-838,-645):
            if abs(z-93)<8 or abs(z+76)<8:continue
            if any(abs(x-u)<w/2+3 and abs(z-v)<d/2+3 for u,v,w,d,_ in data['buildings']):continue
            plant4(x,z,'香樟' if k%2 else '梧桐',1.046)
    for x in (-655,-673,-687,-709,-737,-762):
        for z in (-54,60,119,-151):
            if any(abs(x-a)<w*.5+1.51 and abs(z-b)<d*.5+1.52 for a,b,w,d,_ in data['buildings']):continue
            plant4(x,z,'香樟',1.021)
    for zz in (67,106):
        for j in range(6):shrub(-639-j*1.09,zz,1.134,93+j,.122,.919)
    for j in range(7):
        for sign in (-1,1):plant4(-536+sign*6.37,210+j*14.34,'梧桐',.986)
    guide('party','中共上海市委党校',-612.764,88.26,-637,79,.054,'虹漕南路 200 号一带，门前广场与教学区为近似重建','周边')
    group()
