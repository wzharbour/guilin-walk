"""桂林路漫游 • Blender 4.3+. 在空的 Blender 进程中执行本脚本。"""
import bpy,sys,random,math,struct,json,bmesh,os,gc
import numpy as np
from pathlib import Path
from math import pi,sin,cos,sqrt,atan2,tau
from mathutils import Vector
base=Path(__file__).resolve().parent
out=base.parent/'game'
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='徐汇旧影 · 冬日斜阳'
scene['Map attribution']='© OpenStreetMap contributors | https://www.openstreetmap.org/copyright | ODbL 1.0'
scene['模型说明']='参照公开地图轮廓与照片重建。非实测。米制。以桂林路为纵轴。'
scene.unit_settings.system='METRIC'
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new('晴空')
scene.world.color=(.46,.65,.85)
bpy.context.preferences.filepaths.save_version=0
rng=random.Random(1954)
data={k:[] for k in ('buildings','roads','sites','colliders','lamps','trees','signs')}
palette={}
def material(h):
    if h not in palette:
        m=bpy.data.materials.new('色板 '+h)
        rgb=[int(h[i:i+2],16)/255 for i in (1,3,5)]
        c=tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in rgb)+(1,)
        m.diffuse_color=(c[:3]+(.22,)) if h=='#91b5b9' else c
        m.use_nodes=True
        shader=m.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=c
        shader.inputs['Roughness'].default_value=.85
        if h=='#91b5b9':
            shader.inputs['Alpha'].default_value=.19
            shader.inputs['Roughness'].default_value=.12
        palette[h]=m
    return palette[h]
def coll(n):
    if n not in bpy.data.collections:
        scene.collection.children.link(bpy.data.collections.new(n))
    return bpy.data.collections[n]
def xyz(p):return p[0],-p[2],p[1]
V=[]; F=[]; C=[]; current=None
def group(name=None,zone='03 · 园林与街具',mode='main'):
    global current,last_ob
    if V:
        label,collection,mtype=current
        me=bpy.data.meshes.new(label)
        me.from_pydata(V,[],F)
        slot={c:i for i,c in enumerate(dict.fromkeys(C))}
        for col in slot:me.materials.append(material(col))
        me.polygons.foreach_set('material_index',np.array([slot[c] for c in C],dtype=np.int32))
        me.update()
        ob=bpy.data.objects.new(label,me)
        coll(collection).objects.link(ob)
        ob['surface']=mtype;last_ob=ob
        V.clear();F.clear();C.clear()
    current=name,zone,mode
def faces(col,pts,ff):
    offset=len(V)
    V.extend(map(xyz,pts)); F.extend(tuple(i+offset for i in f) for f in ff)
    C.extend([col]*len(ff))
def poly(col,pts):faces(col,pts,[range(len(pts))])
quadbox=[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]
def box(col,x,y,z,w,h,d,angle=0):
    a,b=cos(angle),sin(angle)
    faces(col,[(x+u*a+v*b,y+yy,z-u*b+v*a) for yy in (-h/2,h/2) for u,v in ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))],quadbox)
def beam(col,p,q,r1,r2=None,n=6):
    if r2 is None:r2=r1
    v=(Vector(q)-Vector(p)).normalized()
    u=v.orthogonal().normalized();w=v.cross(u)
    ring=[u*cos(tau*i/n)+w*sin(tau*i/n) for i in range(n)]
    pts=[Vector(center)+r*delta for center,r in ((p,r1),(q,r2)) for delta in ring]
    faces(col,pts,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(n,n*2))])
def upright(c,x,y,z,r,h,n=10):beam(c,(x,y,z),(x,y+h,z),r,r,n)
ico=[]
for level in [1,2]:
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=level,radius=1)
    bm.verts.index_update()
    ico.append(([tuple(v.co) for v in bm.verts],[tuple(v.index for v in f.verts) for f in bm.faces]))
    bm.free()
def ball(col,x,y,z,rx,ry,rz,detail=0):
    pts,ff=ico[detail]
    faces(col,[(x+a*rx,y+b*ry,z+c*rz) for a,b,c in pts],ff)
def disc(c,x,y,z,rx,rz,n=48):
    pts=[(x+cos(i*tau/n)*rx,y,z-sin(i*tau/n)*rz) for i in range(n)]
    faces(c,pts+[(x,y,z)],[(i,(i+1)%n,n) for i in range(n)])
def hit(x,z,w,d,height=20):data['colliders'].append([x,z,w,d,height])
def flat(c,x,z,w,d,y=.018):
    poly(c,[(x-w/2,y,z-d/2),(x-w/2,y,z+d/2),(x+w/2,y,z+d/2),(x+w/2,y,z-d/2)])
def label(s,x,y,z,w,h,color='#ffedb8',a=0):
    data['signs'].append([s,x,y,z,w,h,color,a])
def site(id,name,x,z,depth=0):
    data['sites'].append(dict(id=id,name=name,x=x,z=z,depth=depth))
def source(filename):
    path=base/filename
    exec(compile(path.read_text(encoding='utf-8'),str(path),'exec'),globals())
source("gardens.py")
source("architecture.py")
source("redhall.py")
source("commons.py")
source("detailkit.py")
source("winter.py")
source("heritage.py")
source("campuslife.py")
source("monument.py")
source("courts.py")
source("shade.py")
source('approach.py')
source('crossing.py')
source('roofs.py')
source('west_archives.py')
source('west_gardens.py')
source('west_houses.py')
source('west_lane.py')
source('painted_corner.py')
source('student_walk.py')
source('finance_yard.py')
source('xuesi_yard.py')
source('winter_street.py')
source('guilin_front.py')
source('college_lane.py')
source('inside_corner.py')
source('food_street.py')
for file in ('landmarks.py','street.py','nature.py','lake.py','district.py','avenues.py','dining.py','quarter.py','park_builders.py','northern_parks.py','gardencity.py','thresholds.py','shopfronts.py','landscape.py'):
    source(file)
group()
source('photowalk.py')
source('courtyards.py')
source('atlas.py')
source('lakeside.py')
studentStreet()
securityDesk()
clockGarden()
guilinApproach()
cornerViews()
insideCorner()
winterFaculty()
dormAndDiningViews()
installCopies()
group()
# Lettering converted to meshes so the model is portable, without embedding a font.
fontpath=next((Path(s) for s in ['C:/Windows/Fonts/msyhbd.ttc','C:/Windows/Fonts/simhei.ttf','/System/Library/Fonts/PingFang.ttc','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'] if Path(s).exists()),None)
if fontpath:
    font=bpy.data.fonts.load(str(fontpath))
    sfont=bpy.data.fonts.load('C:/Windows/Fonts/STXINGKA.TTF') if Path('C:/Windows/Fonts/STXINGKA.TTF').exists() else font
    # Evaluate all source curves together. Rebuilding the whole dependency
    # graph once per letter stalls the editor on campuses with many signs.
    letterSources=[]
    for num,(s,x,y,z,w,h,c,a) in enumerate(data['signs']):
        depth,script,stretch,roll,edge=reliefStyle.get(num,(0,False,False,0,0))
        cu=bpy.data.curves.new('字牌 '+s,'FONT')
        cu.body=s;cu.align_x='CENTER';cu.align_y='CENTER';cu.font=sfont if script or s=='上海师范大学' else font
        if depth:cu.extrude=.05
        if edge:cu.offset=edge
        cu.resolution_u=3 if h>.2 else 1;cu.space_character=1.31 if s=='上海师范大学' else 1.11;cu.fill_mode='BOTH' if depth else 'FRONT'
        ob=bpy.data.objects.new(s,cu);coll('05 · 题字与导视').objects.link(ob)
        ob.location=xyz((x,y,z));ob.rotation_euler=(pi/2,0,a)
        letterSources.append((ob,cu))
    graph=bpy.context.evaluated_depsgraph_get()
    outlines=[bpy.data.meshes.new_from_object(obj.evaluated_get(graph)) for obj,cu in letterSources]
    for num,((s,x,y,z,w,h,c,a),(ob,cu),me) in enumerate(zip(data['signs'],letterSources,outlines)):
        depth,script,stretch,roll,edge=reliefStyle.get(num,(0,False,False,0,0))
        if len(me.vertices):
            v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape((-1,3))
            scale=min(w/max(.01,float(np.ptp(v[:,0]))),h/max(.01,float(np.ptp(v[:,1]))))
            v[:,:2]-=(v[:,:2].min(axis=0)+v[:,:2].max(axis=0))/2
            if stretch:
                v[:,0]*=w/max(.001,float(np.ptp(v[:,0])))
                v[:,1]*=h/max(.001,float(np.ptp(v[:,1])))
            else:v[:,:2]*=scale
            if depth:
                v[:,2]*=depth/max(.001,float(np.ptp(v[:,2])))
            if s=='为人师表' and depth>.41:v[:,2]-=v[:,1]*1.372
            if roll:
                a0,a1=v[:,0].copy(),v[:,1].copy()
                v[:,0]=a0*cos(roll)-a1*sin(roll);v[:,1]=a1*cos(roll)+a0*sin(roll)
            # Fonts can contain coincident contours. Retain only triangles with finite area.
            me.calc_loop_triangles()
            tri=np.empty(3*len(me.loop_triangles),np.int32)
            me.loop_triangles.foreach_get('vertices',tri);tri=tri.reshape(-1,3)
            coords=v[tri]
            keep=np.linalg.norm(np.cross(coords[:,1]-coords[:,0],coords[:,2]-coords[:,0]),axis=1)>1e-10
            verts,idx=np.unique(tri[keep].ravel(),return_inverse=True)
            me.clear_geometry()
            me.from_pydata(v[verts].tolist(),[],idx.reshape(-1,3).tolist())
            me.update()
            me.materials.append(material(c))
            obj=bpy.data.objects.new('匾额 · '+s,me);coll('05 · 题字与导视').objects.link(obj)
            obj.matrix_world=ob.matrix_world.copy();obj['surface']='scrub' if s=='为人师表' and depth>.41 else ('type' if not depth else 'sign')
    bpy.data.batch_remove(ids=[part for pair in letterSources for part in pair])
    print('Lettering ready',len(letterSources))
    del letterSources,graph,outlines,v,coords,keep,tri,verts,idx
    gc.collect()
    if sfont!=font:bpy.data.fonts.remove(sfont)
    bpy.data.fonts.remove(font)
source('forest.py')
# Scene lighting, architectural views and both photographic walks.
def look(o,pos,target):
    o.location=xyz(pos)
    o.rotation_euler=(Vector(xyz(target))-o.location).to_track_quat('-Z','Y').to_euler()
sun=bpy.data.lights.new('冬晨','SUN');sun.energy=3.2;sun.angle=.035;sun.color=(1,.937,.81)
sunob=bpy.data.objects.new('阳光',sun);coll('00 · 光照与机位').objects.link(sunob);look(sunob,(47,48,69),(0,0,0))
for key,pos,tar,lens in [('全景',(-110,876,650),(-110,0,-1),31),('一教',(-221,5,-53),(-227,9,-90),27)]:
    cam=bpy.data.cameras.new(key);cam.lens=lens;cam.clip_end=2000
    ob=bpy.data.objects.new(key,cam);coll('00 · 光照与机位').objects.link(ob);look(ob,pos,tar);scene.camera=ob
for key,pos,tar,lens in [('校门',(4,3,-86),(-19,4.7,-85),24),('湖心岛',(203,3.5,39),(208,3,-9),27),('桂林路',(7,70,86),(-14,14,-111),31),
                       ('拱廊',(-241,1.64,-94.5),(-262,1.86,-94.5),20),('课室',(-227,1.73,-97.28),(-227,1.48,-105),19),('羽毛球馆',(-540.6,2.6,-93.8),(-545,2,-105),22),
                       ('香樟琴声',(-401.8,1.6,15.48),(-404.3,1,12.35),29),('阶梯教室',(-148.75,3.41,-80.9),(-148.75,2,-92),23)]:
    cam=bpy.data.cameras.new(key);cam.lens=lens;cam.clip_end=2500
    ob=bpy.data.objects.new(key,cam);coll('00 · 光照与机位').objects.link(ob);look(ob,pos,tar)
for i,(key,pos,tar,lens) in enumerate(lensMarks):
    name='街景 %02d · '%(i+1)+key
    cam=bpy.data.cameras.new(name);cam.lens=lens;cam.clip_end=2100;cam.clip_start=.058
    ob=bpy.data.objects.new(name,cam);coll('00 · 光照与机位').objects.link(ob);look(ob,pos,tar)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.clip_end=3000;sp.overlay.show_overlays=False
            sp.shading.type='SOLID';sp.shading.color_type='MATERIAL';sp.shading.light='STUDIO'
            sp.shading.show_cavity=True;sp.shading.cavity_type='WORLD'
            sp.region_3d.view_location=xyz((-227,6,-90));sp.region_3d.view_distance=60
            sp.region_3d.view_rotation=(Vector((0,70,-23))).to_track_quat('-Z','Y')
bpy.context.view_layer.update()
source('overhead.py')
# Preview iterations should not replace a known-good artist file. Full builds
# use a new file and only switch it in once both Blender and glTF have saved.
game_mesh_path=out/'campus.glb'
preview=os.environ.get('XUHUI_WEB_ONLY')=='1'
gc.collect()
if not preview:
    pending=base/'Xuhui.pending.blend'
    result=bpy.ops.wm.save_as_mainfile(filepath=str(pending),compress=True)
    if 'FINISHED' not in result:raise RuntimeError('Blender save failed')
source('export_glb.py')
(out/'world.json.part').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
(out/'world.json.part').replace(out/'world.json')
if not preview:pending.replace(base/'Xuhui.blend')
