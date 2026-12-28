"""一教以西的街角。长度为按照片比例估计的游戏米数。"""
westLane='27 · 一教后街与档案馆'
westCourt='28 · 时钟草地与篮球场'
westGarden='29 · 学思园与香樟苑'
def westView(key,name,eye,target,description,search='',fov=57):
    lens(key,name,eye,target,description,10.125/math.tan(math.radians(fov)/2))
    data['pois'][-1].update(wide=fov,category='西部街景',search=search)

def ridgeRoof(f,w,d,y,h,tile='#5a5751',edge='#7b4436',flare=.17,hip=1.16):
    # Five shallow pitches form the upturned eaves. The gable ends stop
    # against the hip, while the lower, broader ridge projects past them.
    for side in [-1,1]:
        q=frame(f,0,0,0 if side==1 else pi)
        last=None
        for t in [0,.18,.43,.68,.87,1]:
            row=[]
            for i in range(13):
                u=i/6-1
                row.append((u*(w/2-hip*t),y+h*(.78*t+.22*t*t)+flare*abs(u)**6*(1-t)**2,d*(1-t)/2))
            if last:
                for i in range(len(row)-1):
                    q.f(tile,[last[i],last[i+1],row[i+1],row[i]])
                for k in [0,-1]:
                    q.f(tile if t<.9 else '#615854',[last[k],row[k],(last[k][0],last[k][1],-last[k][2])])
                    if t<1:q.f(tile,[row[k],(row[k][0],row[k][1],-row[k][2]),(last[k][0],last[k][1],-last[k][2])])
                    q.tube(edge,last[k],row[k],.085,n=6)
            else:
                q.line(edge,row,.112,7)
                for u,v in zip(row,row[1:]):
                    a,b,c=u;x,h1,z=v
                    q.f('#ded2b9',[u,v,(x,h1-.18,z),(a,b-.18,c)])
                    q.f('#e8dec8',[(a,b-.18,c),(x,h1-.18,z),(x*.94,y-.18,z-1.15),(a*.94,y-.18,c-1.15)])
            last=row
    f.b('#c5b7a1',0,y-.178,0,w-.42,.13,d-.51)
    f.tube('#644d43',(-w/2+hip-.18,y+h+.04,0),(w/2-hip+.18,y+h+.04,0),.133,n=8)

def gableScreen(q,w,y,h):
    a=w/2
    q.f('#563b35',[(-a,y,0),(0,y+h,0),(a,y,0)])
    for i in range(1,12):
        t=i/13
        q.b('#976153' if i%3==0 else '#874c3e',0,y+h*t,.045,w*(1-t),.063,.107)
    q.b('#794536',0,y-.043,.041,w+.35,.195,.26)
    for s in [-1,1]:
        q.tube('#834637',(s*(a+.23),y-.06,.05),(0,y+h+.12,.05),.137,n=4)
        q.tube('#c0a382',(s*(a+.25),y+.025,.07),(0,y+h+.19,.07),.051,n=5)
        q.f('#655349',[(s*a,y+.03,0),(0,y+h+.08,0),(0,y+h+.12,-2.94),(s*a,y+.03,-2.97)])
    q.tube('#836248',(0,y+h+.069,.037),(0,y+h+.476,.037),.091,.043,8)
    q.e('#ac8a60',0,y+h+.338,.037,.112,.105,.11)

def oldCasement(q,u,y,w,h,seed=0,frameColor='#453f39',edge='#eadfc8'):
    # Recess, lintel, sill and transom. All panels are opaque so they also
    # occlude the solid floors behind the window.
    facing(q,u,y,.034,w+.148,h+.134,'#514d47')
    col=['#415059','#32454d','#61747a','#48525c','#4c6067'][seed%5]
    facing(q,u,y,.049,w,h,col)
    if seed%5 in [1,3]:
        facing(q,u+w*.25,y-h*.126,.052,w*.385,h*.69,'#9f9488')
        for i in range(3):facing(q,u+w*(.19+i*.088),y-h*.126,.059,.018,h*.69,'#b8a898')
    for x in [-w/2,0,w/2]:q.b(frameColor,u+x,y,.077,.062,h+.08,.084)
    for t in [-.5,.249,.5]:q.b(frameColor,u,y+h*t,.079,w+.06,.067,.087)
    q.b(edge,u,y-h*.5-.111,.134,w+.37,.123,.365)
    for s in [-1,1]:
        q.b(edge,u+s*(w*.5+.091),y+.005,.07,.081,h+.183,.221)
    q.b(edge,u,y+h*.5+.112,.083,w+.28,.092,.226)

def drainpipe(q,u,h,col='#e4ddd0',reach=.8):
    q.tube(col,(u,.31,.149),(u,h-.85,.149),.082,n=8)
    q.tube(col,(u,h-.85,.149),(u,h-.22,reach),.082,n=8)
    q.tube(col,(u,.31,.149),(u,.207,.339),.081,n=8)
    for y in [.59,3.5,7.07,h-.89]:
        q.tube('#b3aa96',(u,y,.149),(u,y+.091,.149),.103,n=8)

def archiveFront():
    x,z,w,d=-304,-124,16.6,20.4
    f=Front(x,z)
    site('archives','档案馆',x,z,d)
    data['sites'][-1]['width']=w
    regBox(frame(f,0,-d/2),w,d,'档案馆')
    reserve(-319,-148,-288,-113)
    group('档案馆 · 三层红砖山墙',westLane,'wall')
    f.b('#ad5944',0,8.01,-d/2,w,7.82,d)
    # The ground floor still opens onto the original reading room.
    for s in [-1,1]:
        f.b('#a95540',s*(w*.25+.968),2.102,.167,w*.5-1.941,4.167,.151)
        f.b('#9f9886',s*(w*.25+1.16),.43,.236,w*.5-2.32,.882,.141)
        f.b('#c6bda7',s*(w*.25+1.17),.91,.254,w*.5-2.34,.084,.166)
        q=frame(f,s*w/2,-d/2,s*pi/2)
        q.b('#a75743',0,2.08,.038,d,4.164,.129)
        q.b('#89877d',0,.395,.06,d,.784,.173)
        q.b('#d9c7ae',0,.834,.083,d,.107,.253)
        for floor in range(3):
            for k in range(5):
                u=(k-2)*3.735
                oldCasement(frame(q,0,.104),u,2.236+floor*3.761,2.14,2.188,k+floor,'#444744','#b4876e')
        for j in [-1,1]:drainpipe(q,j*9.538,11.94,'#bfbaa9')
    back=frame(f,0,-d,pi)
    back.b('#a75642',0,2.036,.243,w,4.084,.112)
    for k in [-2,-1,0,1,2]:
        for j in range(3):oldCasement(frame(back,0,.31),k*3.166,2.143+j*3.777,1.837,2.086,k+j)
    group('档案馆 · 斜屋脊与木百叶',westLane,'main')
    ridgeRoof(frame(f,0,-d/2,pi/2),d+1.942,w+1.865,12.11,3.057,'#555551','#74483e',.263,3.648)
    for q in [frame(f,0,1.104),frame(f,0,-d-1.095,pi)]:gableScreen(q,9.656,12.015,2.854)
    for s in [-1,1]:
        f.b('#a6a39c',s*3.158,7.823,.192,.808,8.468,.486)
        f.b('#807f7c',s*2.765,7.975,.401,.087,8.143,.076)
        f.b('#553d36',s*5.683,11.631,.125,3.925,.235,.244)
        drainpipe(f,s*7.737,12.1,'#beb5a7')
    f.b('#aca99f',0,11.72,.18,5.946,.618,.526)
    for i in range(2):
        y=4.503+3.899*i
        f.b('#e1ac3b' if i==0 else '#d7a340',0,y,.214,5.482,1.407,.282)
        for j in [-1,0,1]:
            q=frame(f,j*1.844,.242)
            for side in [-1,1]:
                q.b('#504f49',side*.776,y+1.916,0,.083,2.435,.245)
                facing(q,side*.379,y+1.911,.13,.698,2.287,['#8eaaad','#75959c','#668489'][(j+i)%3])
                facing(q,side*.379,y+2.776,.14,.686,.557,'#607d84')
            q.b('#454b4a',0,y+1.941,.158,.087,2.438,.081)
            for dy in [.75,2.482,3.125]:q.b('#454b4a',0,y+dy,.158,1.649,.079,.085)
            for side in [-1,1]:q.b('#a5a19a',side*.881,y+1.941,.044,.19,2.464,.348)
        f.b('#726450',0,y+.703,.37,5.608,.061,.11)
    # Offset dark backing gives the raised calligraphic title a small shadow at noon.
    f.txt('档案馆',.035,4.448,.395,3.794,.985,'#936127',script=True,stretch=True)
    f.txt('档案馆',0,4.49,.481,3.794,.985,'#fff3bc',script=True,stretch=True,depth=.153)
    group('档案馆 · 石檐与红木门套',westLane,'main')
    for s in [-1,1]:
        f.b('#6b2c20',s*2.245,1.645,.342,1.047,3.197,.386)
        f.b('#482622',s*1.862,1.626,.544,.086,3.175,.074)
        f.b('#522622',s*2.676,1.626,.544,.109,3.18,.084)
        f.b('#343831',s*2.232,1.722,.549,.391,2.229,.058)
        f.b('#51554c',s*2.232,2.132,.591,.305,1.348,.018)
        f.b('#513332',s*3.055,1.932,.33,.43,.822,.137)
        f.b('#b69964',s*3.055,2.039,.403,.272,.055,.015)
    f.b('#654130',0,3.335,.357,5.833,.566,.369)
    for y,b,h,dep,col in [(3.18,7.288,.163,1.61,'#484442'),(3.423,7.386,.413,1.826,'#88847d'),(3.718,7.898,.178,2.066,'#554f4b')]:
        f.b(col,0,y,dep/2+.122,b,h,dep)
    for j in (-3,-1,1,3):
        f.b('#a19888',j*1.041,3.25,1.883,.153,.526,.33)
        f.b('#fff2ca',j*1.041,2.961,1.854,.135,.114,.167)
    f.b('#855645',0,.038,1.12,6.369,.122,2.101)
    group('档案馆 · 馆内书架与阅览长桌',westLane,'inside')
    lobby('archives','档案馆',x,z,w,d)
    group('档案馆 · 庭前树池与停车柱',westLane,'path')
    flat('#46484a',x,z+4.565,7.93,9.163,.048)
    for s in (-1,1):
        f.b('#e0d9be',s*3.985,.073,4.543,.151,.178,8.89)
        for i in range(8):f.b('#999a8c',s*3.985,.158,i+1,.154,.008,.018)
        noParking(x+1.61*s,z+5.527,s*.084)
        for i in range(4):shrub(x+s*(4.833+i*.99),z+1.864+.253*(i%2),.749+.107*i,i+8)
    manhole(-305.62,-116.41,.075)
    linkStreet('停放 · 电动自行车 3',-301.02,.071,-120.304,lambda:utilityCycle(3),'parked',1.402,1.076)
    hit(-301.02,-120.304,.827,1.728,1.176)
    plant4(-299.071,-119.153,'截干梧桐',1.079,1.665)
    plant4(-312.705,-119.068,'常绿',.957)
    plant4(-313.958,-133.52,'水杉',1.07)
    plant4(-292.345,-130.18,'水杉',1.13)
    group()
