"""Plant linked meshes in the Blender scene. Locations and variants are deterministic."""
trees=list(stagedPlants)
treeCollider=[]
# Keep a direct handle to each trunk collider so a shifted tree cannot leave an invisible post.
for x,z,kind,s,angle in trees:
    treeCollider.append(len(data['colliders']))
    data['trees'].append([x,z]);hit(x,z,.654*s,.654*s,9)

obstructions=[(x,z,w/2+.9,d/2+.9) for x,z,w,d,n in data['buildings']+data['colliders'] if w>.36 or d>.36]
def closestSq(px,pz,a,b):
    x,z=a;dx=b[0]-x;dz=b[1]-z
    t=max(0,min(1,((px-x)*dx+(pz-z)*dz)/(dx*dx+dz*dz+.0001)))
    return (px-x-t*dx)**2+(pz-z-t*dz)**2
def canPlant(x,z,force=False):
    if any(x1<x<x2 and z1<z<z2 for x1,z1,x2,z2 in reservedGardens):return False
    if any((x-u)**2+(z-v)**2<34 for u,v,*_ in trees[-250:]):return False
    if any(abs(x-u)<w and abs(z-v)<d for u,v,w,d in obstructions):return False
    if -585<x<-502 and -122<z<-86:return False
    if -413<x<-397 and 5<z<18:return False
    if -166<x<-131 and -99<z<-75:return False
    if -267<x<-186 and -112<z<-85:return False
    if abs(x+227)<12 and -97<z<-55:return False
    if abs(x+239)<46 and -73<z<100:return False
    if abs(x-339)<42 and 43<z<175:return False
    if x>172 and x<285 and z>-75 and z<44 and within(x,z,data['lake']):return False
    if any(hypot(x-v['x'],z-v['z'])<3.35 for v in data['pois']):return False
    if any(abs(x-v['x'])<4.3 and v['z']-1<z<v['z']+15 for v in data['sites']):return False
    if abs(x-208)<4 and 0<z<56:return False
    if any(abs((x-f.x)*f.c-(z-f.z)*f.s)<3.92 and -2.64<(x-f.x)*f.s+(z-f.z)*f.c<9.35 for nm,f in dormFronts):return False
    if force:return True
    if abs(x)<=34 or -622>x>-641:return False
    if 132<x<186 and -138<z<-88:return False
    if any(closestSq(x,z,a,b)<(w*.5+1.4)**2 for w,ps in data['ways'] for a,b in zip(ps,ps[1:])):return False
    if any(closestSq(x,z,a,b)<72 for a,b in zip(data['river'],data['river'][1:])):return False
    if any(abs(x-u)<w*.5+1.1 and abs(z-v)<d*.5+1.1 for u,v,w,d in data['roads']):return False
    return True
def plant(x,z,kind='常绿',s=1,force=False):
    if not canPlant(x,z,force):return
    x,z=round(x,2),round(z,2)
    data['trees'].append([x,z]);trees.append((x,z,kind,s,rng.random()*tau))
    treeCollider.append(len(data['colliders']))
    hit(x,z,.63*s,.63*s,8)
for side in (-1,1):
    for j in range(3):
        plant(-227+side*(12.5+10.72*j),-79.23,'樱花' if j==0 else '梧桐',1.13,True)
    for x in list(range(-329,-255,10))+list(range(-193,-32,10)):
        y=-73 if x<-149 else -73-(x+149)*.092
        if x>-107:y=-80-(x+107)*.05682
        plant(x,y+side*5.66,'梧桐',rng.uniform(.9,1.09),True)
    for z in range(-324,347,10):
        if min(abs(z-b) for b in (-219,-85,284,88,-154,-14,166))>14:
            zz=z+2.91 if side<0 and any(abs(z-shop['front'][1])<1.9 for shop in data['shopfronts']) else z
            plant(16.22*side,zz,'梧桐',rng.uniform(.85,1.02),True)
    for x in range(47,194,11):
        plant(x,-87+.044*(x-65)+side*6.89,'梧桐',.86,True)
    for x in [-340,-187,-110,-449]:
        for z in range(-245,112,11):plant(x+side*5.88,z,'梧桐',rng.uniform(.86,1.08))
    for x in range(-580,-80,10):plant(x,95+side*6.34,'梧桐',.97)
    for x in range(-435,-51,11):plant(x,-151+side*7.1,'梧桐',.93)
    for z in range(-57,94,12):plant(-239+side*48.8,z,'常绿',1.19)
for x,z in [(186,-61),(186,-48),(184,-34),(180,-22),(178,-8),(175,5),(173,21),(183,30),(193,32),(220,36),(234,39),(247,42),(260,43),(277,37),(281,20),(259,4),(240,4),(234,-32),(235,-47),(239,-59),(230,-74),(214,-75),(197,-74)]:
    plant(x,z,'垂柳',rng.uniform(1,1.28),True)
for j in range(15):
    plant(200+8*j,-117.5,'常绿',1.13)
for j in range(10):plant(-273+j*11,-140,'雪松',1.5,True)
for xx in [-361,-500,-488,-407,-282,-184,-175,-135,-32,46,61,178,305]:
    for zz in range(-192,188,9):plant(xx+rng.uniform(-.65,.65),zz,'常绿',rng.uniform(.94,1.38))
for xx in [-8,8]:
    for zz in range(-175,-99,10):
        plant(xx+123,zz,'常绿',1.1)
        plant(xx+48,zz,'梧桐',1,True)
for xx,zz in [(132,-116),(132,-127),(194,-115),(201,-117),(123,-119),(133,-106),(69,-117),(88,-106),(245,-44),(242,-57),(233,1),(280,4),(79,-44),(92,-54),(122,-34),(175,-18),(211,52),(289,42),(33,-111),(36,-42),(43,-69),(44,-98)]:
    plant(xx,zz,'梧桐',1.17,True)
for i in range(5470):
    x=rng.uniform(-650,437);z=rng.uniform(-385,365)
    if any((x-u)**2+(z-v)**2<27 for u,v,*_ in trees):continue
    plant(x,z,rng.choice(['常绿','常绿','常绿','梧桐','常绿','雪松','常绿','樱花']),rng.uniform(.87,1.38))
for z in []:
    for x in range(53,421,11):
        plant(x+rng.uniform(-3,3),z+rng.uniform(-3,3),'常绿',rng.uniform(.87,1.59))
# Validate hand-planted trees too. Maintain root / shadow / mini-map parity.
def reconcileAvenue():
    toDrop=set()
    kept=[];root=[];extents=[]
    # The detailed outline of 706 replaces an oversized early survey proxy.
    obstacles=[(x,z,w*.5,d*.5) for x,z,w,d,n in data['buildings'] if n!='综合办公楼']
    obstacles.extend([(-29.346,58.93,6.89,33.64),(-59.8,38.1,3.51,2.45),(-19,-95.97,1.8,4.38),(-19,-74,1.8,4.362),(-30.11,-74.141,1.882,1.96),(-33.14,-78.315,4.4,2.67),(-19,-85,1.7,7.7),(-191.975,13,3.6,22.01),(-191.975,13,5.55,11.21)])
    for i,(x,z,kind,s,a) in enumerate(trees):
        ix=treeCollider[i]
        test=(-460<x<-6 and -154<z<34) or (-109<x<55 and -215<z<147) or (18<x<40 and -207<z<248) or (-205<x<-180 and -53<z<53)
        if test:
            radius={'截干梧桐':6.12,'香樟':11.95,'水杉':4.58,'常绿':6.43,'梧桐':8.39,'樱花':4.87,'雪松':4.572,'垂柳':5.63}[kind]
            distance=min(hypot(max(0,abs(x-u)-w),max(0,abs(z-v)-d)) for u,v,w,d in obstacles)
            cutoff=(distance-.37)/radius
            # Redirect roots from the newly excavated bed; never squeeze a crown into a facade.
            invalid=(18.31<x<36.27 and -207.3<z<248) or (abs(x+33.14)<6.2 and abs(z+78.315)<3.2)
            invalid|=(-199.8<x<-188.84 and -11.4<z<37)
            invalid|=any((x-xx)**2+(z-zz)**2<(2.75 if kind=='截干梧桐' else 2.42)**2 for xx,zz in root)
            invalid|=any(abs(x-u)<w/2+.28 and abs(z-v)<d/2+.28 for u,v,w,d,h in fieldObstacles)
            if cutoff<.27 or invalid:
                toDrop.add(ix);continue
            if cutoff<s*.85:s=min(s,max(.56,cutoff*1.322))
            sx=min(s,cutoff)
        else:sx=s
        data['colliders'][ix]=[x,z,.647*sx,.647*sx,9]
        kept.append((x,z,kind,s,a))
        root.append([x,z]);extents.append(sx)
    data['trees']=root
    data['colliders']=[c for i,c in enumerate(data['colliders']) if i not in toDrop]
    print('Cleared invalid planting sites:',len(toDrop))
    return kept,extents
ids=set(treeCollider)
fieldObstacles=[c for j,c in enumerate(data['colliders']) if j not in ids and .4<c[4]<5.89 and c[0]>-460 and c[0]<55 and -220<c[1]<150 and (c[2]>.16 or c[3]>.16)]
trees,horizontal=reconcileAvenue()
# Set the opening in the pavement only once a tree has survived all setbacks.
group('学思西路 · 梧桐树池',walkZone,'paving')
for x,z,kind,_,_ in trees:
    if not (-188<x<-33 and kind=='截干梧桐'):continue
    roadZ,slope=walkCentre(x)
    if abs(z-roadZ-4.594)>.425:continue
    g=Front(x,z,atan2(slope,1))
    g.b('#736252',0,.146,0,1.16,.022,1.133)
    for side in (-1,1):
        g.b('#988e7e',.615*side,.154,0,.072,.026,1.271)
        g.b('#998f7e',0,.154,.598*side,1.163,.026,.065)
    for i in range(5):
        for s in (-1,1):
            g.b('#706553',s*.483,.164,-.442+.221*i,.161,.011,.026)
group()
print('Planting',len(trees),'trees')
catalog={}
for i,(x,z,kind,s,angle) in enumerate(trees):
    n=i%{'截干梧桐':5,'香樟':4,'水杉':2,'梧桐':6,'常绿':7,'樱花':3,'垂柳':4,'雪松':2}[kind]
    if (kind,n) not in catalog:
        group(kind+' · '+str(n+1),treesZone,'botany')
        seed=228+n*27
        if kind=='梧桐':planeTree(0,0,seed)
        elif kind=='截干梧桐':skeleton=pollard(seed)
        elif kind=='香樟':camphor(seed)
        elif kind=='水杉':dawnRedwood(seed)
        elif kind=='常绿':groveTree(0,0,seed)
        elif kind=='垂柳':willowTree(0,0,seed)
        else:tree(0,0,seed,'cherry' if kind=='樱花' else 'pine')
        group()
        ob=last_ob
        if kind=='截干梧桐':
            ob.data['branchPaths']=json.dumps(skeleton,separators=(',',':'))
        catalog[(kind,n)]=ob.data
    else:
        ob=bpy.data.objects.new(kind,catalog[(kind,n)]);coll(treesZone).objects.link(ob)
    ob['botanical']=kind;ob['surface']='botany'
    ob.location=xyz((x,0,z));ob.scale=(horizontal[i],horizontal[i],s);ob.rotation_euler.z=angle
group('林下与墙根 · 环境遮蔽',terrain,'shade')
for x,z,kind,s,angle in trees:
    if kind in ['截干梧桐','香樟','水杉']:continue
    disc('#6c874e',x,-.026,z,s*3.14,s*2.83,11)
    disc('#607e46',x,-.022,z,s*1.95,s*1.64,12)
    disc('#4b653c',x,-.019,z,s*1.1,s*.88,10)
    disc('#796951',x,.06,z,.55*s,.55*s,9)
group()
