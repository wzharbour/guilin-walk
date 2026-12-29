"""Plant-free approaches, staffed gates and linked shared bikes / street traffic."""
portalZone='21 · 校门与街道生活'
def fleet():
    # Populate Blender and export the same linked car and rental meshes the
    # browser will animate. The static collision hash excludes moving bodies.
    for side in [-1,1]:
        for lane in range(2):
            for j in range(13):
                ix=(j+3*side+2*lane)%6
                def trafficShape(seed=(2,7,1,5,13,21)[ix]):
                    car(0,0,1,seed,0)
                    data['colliders'].pop()
                linkStreet('桂林路 · 行车 '+str(ix),side*(1.784+lane*3.325),.06,-716+j*91+lane*34+side*11,trafficShape,'motor',0 if side>0 else pi)
        # Separate curb lane. Northbound and southbound lines have
        # different stop locations, but the same two shared vehicle meshes.
        for z in ((-628,-317,12,114,386) if side>0 else (-608,-183,139,367,-377)):
            linkStreet('桂林路 · 低地板公交',side*8.34,.067,z,lambda:bus(0,0,1,0,True),'cityBus',0 if side>0 else pi)
        for z in ((-491,-119,265) if side>0 else (-496,-53,246)):
            linkStreet('桂林路 · 校园大巴',side*8.34,.067,z,touringCoach,'coach',0 if side>0 else pi)
    def rentalShape():
        _bicycle(0,0,1,0,_StreetRng(22))
        box('#163531',-.334,1.117,0,.143,.065,.165)
        box('#f6f2dc',-.334,1.158,0,.128,.022,.13)
    for i,(x,z,side) in enumerate(data['bikeRacks']):
        linkStreet('桂林路 · 可骑车辆',x,.068,z+2.415,rentalShape,'rental',pi if side<0 else 0)
def security(f,side=1):
    group('门岗 · 值守',portalZone,'main')
    # A peaked cap, reflective split vest, radio and separate sleeves.
    navy='#23313f';fabric='#30465b';hi='#bec954';skin='#c28c67';white='#eae9da'
    for s in [-1,1]:
        u=s*.109
        f.round('#182226',u,.116,.051,.164,.154,.291,.048)
        f.tube(navy,(u,.168,-.017),(u*.93,.532,.011),.08,.094,8)
        f.tube(fabric,(u,.461,.013),(u*.773,.953,0),.097,.124,8)
        f.tube('#637787',(u,.239,0),(u,.26,0),.087,n=8)
        f.e(fabric,u*1.91,1.428,0,.106,.129,.115,1)
        elbow=(s*.28,1.158,.072)
        wrist=(s*(.114 if s*side>0 else .232),1.041,.208)
        f.tube(navy,(s*.22,1.46,0),elbow,.099,.081,8)
        f.tube(fabric,elbow,wrist,.082,.062,8)
        f.e(skin,*wrist,.062,.068,.083,1)
        f.b(hi,s*.126,1.272,.138,.201,.468,.056)
        f.b(white,s*.126,1.164,.171,.201,.044,.012)
        f.b(white,s*.125,1.336,.17,.194,.048,.011)
        f.b(navy,s*.127,1.41,.17,.118,.052,.021)
    f.tube(fabric,(0,.857,0),(0,1.483,0),.213,.235,9)
    f.b(fabric,0,1.246,0,.429,.587,.288)
    f.b('#19242f',0,.959,0,.445,.094,.343)
    f.b('#b0924c',0,.961,.176,.104,.062,.011)
    f.b('#1a2532',-.2,1.276,.224,.094,.176,.066)
    f.b('#263139',-.227,1.441,.227,.014,.161,.017)
    f.tube(skin,(0,1.47,0),(0,1.609,0),.073,n=9)
    f.e(skin,0,1.669,.012,.116,.151,.126,1)
    f.e('#2c2725',0,1.722,-.03,.126,.12,.106,1)
    f.e(skin,0,1.656,.127,.021,.027,.021)
    for k in [-1,1]:
        f.e('#332722',k*.045,1.688,.127,.011,.008,.007)
        f.e(skin,k*.116,1.661,.004,.017,.039,.027)
    f.tube(navy,(0,1.767,0),(0,1.861,0),.128,.172,14)
    f.e('#202e3d',0,1.78,.097,.14,.021,.149,1)
    f.e('#ccab66',0,1.82,.151,.027,.029,.009)
    f.block(0,0,.491,.374,1.86)
    data['services'].append(['guard',f.x,f.z])
def cabinet(f,title,id,c):
    group(title+' · 校门取餐柜',portalZone,'main')
    f.b('#284244',0,1.261,0,5.474,2.411,.871);f.block(0,0,5.51,.965,2.811)
    f.b(c,0,2.671,0,5.57,.453,.965)
    f.b('#f0eee3',0,2.943,.204,5.764,.124,1.648)
    f.b('#667271',0,3.04,.212,5.911,.089,1.692)
    f.txt('校 园   ·   外 卖 取 餐 柜',0,2.658,.511,4.47,.283,'#fff6da',depth=.025)
    for s in (-1,1):
        for k in range(4):
            for j in range(5):
                u=s*(.721+k*.561);y=.364+j*.454
                f.b('#f3eedc' if (j+k)%4 else '#dfdfcd',u,y,.468,.541,.434,.083)
                f.b('#43555d',u+.184,y+.057,.521,.039,.135,.027)
                f.b(c,u-.161,y+.109,.518,.114,.078,.012)
                f.b('#688c7d',u-.159,y+.113,.532,.055,.019,.017)
    f.b(c,0,1.263,.473,.831,2.273,.094)
    f.b('#192836',0,1.522,.567,.62,.888,.14)
    f.b('#a4cec0',0,1.571,.645,.54,.705,.031)
    f.b('#192836',0,1.77,.679,.476,.091,.033)
    f.txt('取餐',0,1.534,.678,.372,.139,'#21524b')
    f.b('#28383b',0,.837,.603,.271,.223,.063)
    f.b('#3ed589',0,.862,.638,.193,.042,.016)
    f.txt(id,0,2.197,.54,.59,.19,'#fff4ce')
    data['services'].append(['locker',*pos2(f,0,1.17),id])
def checkPoint(f,title):
    group(title+' · 门卫站',portalZone,'main')
    f.b('#e1d6bd',0,1.513,0,3.263,3.013,2.91);f.block(0,0,3.295,3,3.318)
    for q,L in fourFronts(f,3.263,2.91):
        q.b('#37444a',0,1.814,.011,L*.85,1.619,.098)
        for j in (-1,0,1):
            q.b('#506d74',L*.274*j,1.812,.075,.26*L,1.52,.036)
            q.b('#849995',L*.274*j,2.299,.097,.26*L,.396,.012)
        q.b('#a69c8e',0,.958,.084,L+.095,.124,.211)
        q.b('#1c454e',0,2.884,.074,L+.229,.461,.197)
    f.txt('校园服务岗',0,2.884,1.662,2.687,.246,'#fffae8')
    f.b('#c7c3b9',0,3.188,0,3.947,.194,3.91)
    f.b('#64675f',0,3.339,0,4.114,.101,4.07)
def gateDetails():
    reserve(-33,-110,-9,-58);reserve(9,-115,38,-59)
    bluePassage()
    postOffice()
    q=Front(19,-85,-pi/2)
    security(frame(q,-3.741,-12.54,-.109));security(frame(q,3.712,-13.531,.069),-1)
    for s in [-1,1]:
        t=frame(q,s*3.614,-5.242)
        t.b('#575f65',0,.562,0,.401,1.017,.462)
        t.b('#e7c983',0,.997,.01,.419,.132,.473)
        t.block(0,0,.44,.485,1.174)
        for j in range(8):
            t.b('#bc5037' if j%2 else '#eee5d8',0,1.307+j*.316,0,.091,.319,.122)
    cabinet(Front(-18.49,-49.83,pi/2),'桂林路西','西 01','#bd652d')
    cabinet(Front(-18.51,-136.49,pi/2),'桂林路西','西 02','#236681')
    cabinet(Front(18.49,-101.788,-pi/2),'桂林路东','东 01','#306762')
    cabinet(Front(18.49,-38.29,-pi/2),'桂林路东','东 02','#c06429')
    group('虹漕南路 · 西门与推拉门廊',portalZone,'wall')
    f=Front(-610.607,-75.09,-pi/2)
    for j in (-1,1):
        u=j*7.391
        f.b('#a7573c',u,2.215,0,1.538,4.422,2.019);f.block(u,0,1.561,2.128,4.648)
        f.b('#d6c1a0',u,.397,0,1.684,.77,2.166)
        f.b('#b99673',u,4.403,0,1.847,.322,2.401)
        f.b('#dfd4bd',u,4.605,0,1.963,.152,2.486)
        f.b('#743e2e',u,2.568,1.047,.823,2.32,.163)
        for k in range(12):
            v=j*(5.254+k*.149)
            f.b('#777d74',v,.81,0,.054,1.602,.086)
            if k>0:
                for s in (-1,1):f.tube('#a1a39a',(v,.87+s*.621,.043),(v-j*.15,.87-s*.622,.043),.027,n=4)
        f.block(j*6.116,0,1.903,.25,1.66)
    f.b('#83402c',0,4.47,0,14.518,.995,1.145)
    f.b('#e5d3ac',0,5.108,0,16.653,.366,1.741)
    f.txt('上海师范大学',0,4.486,.625,8.19,.766,'#edd897',depth=.076,script=True)
    f.b('#275466',7.391,2.294,1.155,.711,.563,.058)
    f.txt('虹漕南路',7.39,2.404,1.201,.637,.139,'#f6f4e8');f.txt('157',7.39,2.151,1.202,.511,.215,'#fffced')
    for j in range(-8,9):flat('#eee9da',-624+j*.951,-75.15,.501,4.848,.079)
    checkPoint(frame(f,6.168,-3.783),'虹漕南路')
    security(frame(f,3.44,.875,-.13))
    cabinet(Front(-604.41,-69,pi),'虹漕南路','西 03','#396c74')
    guide('westgate','虹漕南路西门',-628.564,-75.516,-610.673,-75.043,.093,'穿过门岗，沿学思西路往羽毛球馆和学生生活区走','周边')
    guide('locker','桂林路 · 外卖柜',-15.233,-49.834,-18.43,-49.83,.008,'在取餐屏靠近按 E，领取游戏里的外卖','生活')
    group()
