"""Assembly of the 2nd edition. All coordinates are meters in the local plane of survey.json."""
famous()
print('First five buildings complete')
addBlocks()
paths()
source('context.py')
routes2()
quarterDetails()
gardenDistrict()
skyline()
express()
highStreet()
group('西操场 · 田径场',west)
field(-239,13,42,42,True)
group('东操场 · 田径场',east)
field(339,109,25,40,False)
site('track','西操场',-239,-60.76)
buildLake()
site('lake','学思湖',208,0)
# Clear walking lines through the two traffic islands. The first one is the solo spawn.
# The remaining lines let a class arrive together without spawning behind a sign.
def gateQueue(key,title,x,yaw,pitch,lanes):
    poi(key,title,x,lanes[0],yaw,pitch)
    data['pois'][-1]['entryLanes']=lanes
gateQueue('gate','桂林路 100 号校门',13.88,pi/2,.102,[-87.08,-87.90,-82.77,-91.39,-90.57,-79.43,-78.61])
gateQueue('eastgate','桂林路 81 号校门',-13.76,-pi/2,.075,[-82.92,-82.10,-87.08,-87.90,-91.17,-91.99,-78.85,-78.03])
poi('bus','上海师大公交站',15.89,-4,.51,-.04)
poi('cycles','共享单车停放区',16.04,-46.87,pi/2,-.208)
poi('trees','学思西路梧桐道',-79,-81,pi/2,.036)
poi('river','漕河泾港',-14,-375,1.23,.01)
poi('clock','上序书声',179,-108,-.75,.109)
poi('teaching','教育学院 · 教苑楼',130.77,112.16,0,.319)
poi('eastTrack','东操场',337,173,0,.012)
poi('sport','球类馆',-85,22,0,.158)
poi('ball','西操场足球',-239,-26.3,0,-.09)
poi('shuttle','西部羽毛球馆',-543.5,-95,0,-.07)
poi('piano','香樟苑钢琴',-404.3,14.3,0,-.18)
poi('salon','一教 · 拱廊',-241,-94.55,pi/2,.017)
poi('tiered','一教 · 阶梯教室',-148.75,-81.2,0,-.095)
poi('class216','一教 · 216',-209.25,-97.65,0,-.035)
data['pois'][-1]['level']=1
campusPiano()
planeDetails()
canal()
guilinBoulevard()
iscHouse()
for side in [-1,1]:
    for zz in (-119,-153,-57,-29,8,52):
        if (side<0 and zz in (-29,8,-57,-119)) or (side>0 and zz in (-153,-29)):continue
        xx=side*17.31
        planter(xx,zz,2.62,28+zz);hit(xx,zz,2.6,1.42,.87)
    for j in range(2):
        bench(-227+side*(16+4*j),-81.19);hit(-227+side*(16+4*j),-81.19,2,.74,1.2)
for s in data['sites'][1:5]:
    if s['id'] in ('archives','canteen'):continue
    x,z=s['x'],s['z']
    for i in (-1,1):
        planter(x+i*7.59,z+4.8,5,298);hit(x+i*7.59,z+4.8,5,1.32,.72)
        lamp(x+i*4.96,z+6.17);data['lamps'].append([x+i*4.96,z+6.17]);hit(x+i*4.96,z+6.17,.32,.32,3.7)
        bench(x+i*6.78,z+6.37);hit(x+i*6.78,z+6.37,2,.7,.92)
for x,z in [(-125,-85),(44,-93),(98,-92),(131,-89),(157,-85),(182,-81),(-121,96),(-179,97),(-321,95),(208,39),(169,49)]:
    if x!=208:lamp(x,z);data['lamps'].append([x,z]);hit(x,z,.31,.31,4.1)
# Northern riverside path and a second historic gate opening on the west.
group('漕河泾港 · 滨河步道',terrain,'road')
pave([(-418,-335),(-351,-346),(-211,-347),(-102,-364),(-14,-375)],4.65,'#bba984')
group('虹漕南路 · 沿街界面',streetZone)
for a,b in [(-186,-84),(-68,156)]:
    box('#ae8c72',-610,.43,(a+b)*.5,.45,.86,b-a);hit(-610,(a+b)*.5,.48,b-a)
    box('#46514b',-610,1.9,(a+b)*.5,.12,.09,b-a)
    for j in range(a,b):box('#464d49',-610,1.34,j,.072,1.14,.062)
gateDetails()
# Foliage positions are filtered against hardscape. The two ceremonial approaches stay open.
print('Street and campus geometry ready')
