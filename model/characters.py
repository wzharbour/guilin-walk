"""Build the optional character study. Run in a fresh Blender 4.3+ process.
Needs Node.js 22.13+ on PATH to sample the game's own procedural meshes.
"""
from pathlib import Path
import bpy, json, math, subprocess
from mathutils import Vector, Quaternion
import numpy as np

base=Path(__file__).resolve().parent
spec=json.loads(subprocess.check_output(['node',str(base/'poses.mjs')],cwd=base))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='桂林路 · 人物与动作'
scene.frame_start=1
scene.frame_end=spec['end']
scene.render.fps=spec['fps']
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.cycles.samples=24
scene.render.resolution_x=1600
scene.render.resolution_y=900
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//renders/Walk-'
scene.world=bpy.data.worlds.new('北窗')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.77,.89,1,1)
bg.inputs[1].default_value=.52
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene['操作提示']='空格播放。1–72 看四款外观，73–360 是冲刺、攀岩、展翼与落地。按小键盘 0 进出相机。'
scene['动作来源']='game/avatar.js 分件父子关节与眨眼形态键。帧号和根节点路径由 model/poses.mjs 给出。'
scene['比例']='米。四款人物原型与运动样例使用同一套网格。'
def collection(name):
    c=bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c

def obj(data,name,c):
    ob=bpy.data.objects.new(name,data)
    c.objects.link(ob)
    return ob

stage=collection('00 · 摄影棚与机位')
track=collection('06 · 攀爬台与跑道')
def mat(name,col=None):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    nodes=m.node_tree.nodes
    bs=nodes.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=.795
    if col:
        m.diffuse_color=(*col,1.)
        bs.inputs['Base Color'].default_value=(*col,1.)
    else:
        attr=nodes.new('ShaderNodeVertexColor')
        attr.layer_name='Fabric'
        attr.location=(-280,240)
        m.node_tree.links.new(attr.outputs[0],bs.inputs['Base Color'])
    return m
human=mat('人物 · 面料与肤色')
def vector(arr):
    z=np.array(arr,dtype='f').reshape(-1,3)
    return z[:,[0,2,1]]*np.array([1,-1,1],dtype='f')
def mesh(desc):
    data=bpy.data.meshes.new(desc['name'])
    xyz=vector(desc['points'])
    data.from_pydata(xyz.tolist(),[],np.array(desc['index']).reshape(-1,3).tolist())
    data.update()
    data.materials.append(human)
    col=data.color_attributes.new(name='Fabric',type='FLOAT_COLOR',domain='POINT')
    rgba=np.ones((len(xyz),4),dtype='f')
    rgba[:,:3]=np.array(desc['rgb']).reshape(-1,3)
    col.data.foreach_set('color',rgba.ravel())
    data.color_attributes.active_color=col
    data.polygons.foreach_set('use_smooth',np.ones(len(data.polygons),dtype=bool))
    data.normals_split_custom_set_from_vertices(vector(desc['normals']).tolist())
    return data
geom=[mesh(d) for d in spec['meshes']]
def key(prop,name,f):
    prop.keyframe_insert(data_path=name,frame=f)
def animate(o,rows,start,blink):
    # Omit constant tracks. Quaternions are sign-corrected across each pair
    # of frames so a hand or a folded wing cannot flip between the samples.
    sam=np.asarray(rows)
    changes=np.ptp(sam,axis=0)>1.e-6
    lk,rk,sk,visible=any(changes[:3]),any(changes[3:7]),any(changes[7:10]),changes[10]
    o.rotation_mode='QUATERNION'
    last=None
    for f,v in enumerate(rows,start):
        x,y,z,a,b,c,d,sx,sy,sz,show,close=v
        if f==start or lk:
            o.location=(x,-z,y)
            if lk:key(o,'location',f)
        if f==start or rk:
            q=Quaternion((d,a,-c,b))
            if last is not None and q.dot(last)<0:q.negate()
            last=q
            o.rotation_quaternion=q
            if rk:key(o,'rotation_quaternion',f)
        if f==start or sk:
            o.scale=(sx,sz,sy)
            if sk:key(o,'scale',f)
        if f==start or visible and (f==start+len(rows)-1 or rows[f-start-1][10]!=show or rows[f-start+1][10]!=show):
            o.hide_render=o.hide_viewport=not show
            if visible:
                key(o,'hide_render',f)
                key(o,'hide_viewport',f)
        if blink is not None:
            blink.value=close
            if changes[-1]:key(blink,'value',f)

def pose_name(name):
    for prefix,word in [('Shell','冲锋衣'),('Satchel','帆布包'),('Canvas','背带'),('Portrait','头部'),('Denim • waist','腰胯'),('Denim • leg','大腿'),('Denim • cuff','小腿'),('Trainers','鞋'),('Sleeve','上臂'),('Cuff','前臂与手'),('Leaf sail','滑翔翼')]:
        if name.startswith(prefix):return word
    return name
for i,p in enumerate(spec['people'],1):
    label=f"{i:02} · {p['title']}"
    col=collection(label)
    nodes=[]
    for j,t in enumerate(p['parts']):
        gi=t['mesh']
        g=geom[gi] if gi>=0 else None
        if g and spec['meshes'][gi]['blink'] and g.shape_keys:
            # Keep the demo blink animation independent of the lineup.
            g=g.copy()
        o=obj(g,label+(' · 整体' if not j else f" · {j:02} "+pose_name(t['name'])),col)
        nodes.append(o)
        if t['parent']>=0:o.parent=nodes[t['parent']]
        if not g:o.empty_display_size=.17
        o['游戏部件']=t['name']
        blink=None
        if g and spec['meshes'][gi]['blink']:
            if not g.shape_keys:
                o.shape_key_add(name='Basis')
                blink=o.shape_key_add(name='Blink',from_mix=False)
                blink.data.foreach_set('co',vector(spec['meshes'][gi]['blink']).ravel())
            else:
                g.shape_keys.animation_data_clear()
                blink=g.shape_keys.key_blocks['Blink']
        animate(o,t['poses'],73 if p['action'] else 1,blink)

def placed(data,pos,look,c=stage):
    o=obj(data,data.name,c)
    o.location=pos
    o.rotation_euler=(Vector(look)-o.location).to_track_quat('-Z','Y').to_euler()
    return o
def camera(name,pos,look,scale):
    cam=bpy.data.cameras.new(name)
    cam.type='ORTHO'
    cam.ortho_scale=scale
    cam.clip_end=156.
    return placed(cam,pos,look)
def marker(name,f,camera=None):
    mark=scene.timeline_markers.new(name,frame=f)
    if camera:mark.camera=camera
    return mark
lineup=camera('四款人物',(0,6.6,1.69),(0,0,.864),3.934)
action=camera('运动跟拍',(17,0,1.45),(11.5,0,1),4.12)
marker('外观 · 挥手',1,lineup)
marker('步行',73,action)
for name,t in [('冲刺',98),('上攀',141),('翻上岩台',223),('起跳',238),('展开滑翔翼',254),('收翼',343),('落地',351)]:
    marker(name,t)
def smooth(u):
    t=min(1,max(0,u))
    return t*t*(3-2*t)
for f,x,y,z in spec['curves']:
    rise=smooth((f-100)/42)
    back=smooth((f-198)/66)
    angle=.49-.93*rise-1.87*back
    fly=smooth((f-237)/26)*(1-smooth((f-332)/28))
    arc=.342*fly
    pos=Vector((x+math.cos(angle)*5,y+math.sin(angle)*5,z+1.47+arc))
    aim=Vector((x,y,z+.923+.132*rise+.11*arc))
    action.location=pos
    action.rotation_euler=(aim-pos).to_track_quat('-Z','Y').to_euler('XYZ',action.rotation_euler)
    action.data.ortho_scale=4.12+.83*rise+1.25*fly
    key(action,'location',f);key(action,'rotation_euler',f);key(action.data,'ortho_scale',f)
for act in bpy.data.actions:
    for fc in getattr(act,'fcurves',[]):
        if not fc.data_path.startswith('hide_'):
            for k in fc.keyframe_points:k.interpolation='LINEAR'

def block(name,c,loc,dims,m,bevel=0):
    w,d,h=[x*.5 for x in dims]
    v=[(-w,-d,-h),(w,-d,-h),(w,d,-h),(-w,d,-h),(-w,-d,h),(w,-d,h),(w,d,h),(-w,d,h)]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(v,[],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    o=obj(mesh,name,c)
    o.location=loc
    mesh.materials.append(m)
    if bevel:
        mod=o.modifiers.new('倒角','BEVEL')
        mod.width=bevel
        mod.segments=2
    return o
floor=mat('暖灰地台',(.355,.394,.379))
sage=mat('浅灰绿背景',(.563,.646,.584))
stone=mat('岩壁',(.273,.266,.223))
gold=mat('金色支点',(.845,.438,.112))
stripe=mat('跑道标线',(.867,.771,.55))
block('展台',stage,(0,0,-.071),(12,12,.14),floor,.033)
block('柔光背景',stage,(0,-1.87,3.96),(12,.13,8.4),sage)
block('运动地面',track,(11.5,20,-.071),(16.8,79,.14),floor,.035)
block('运动背景',track,(5.74,20,6.95),(.16,76,14.),sage)
block('跑道尽头',track,(11.5,59,6.95),(18.,.16,14.),sage)
for s in [-1,1]:
    block('侧线',track,(11.5+s*1.1,20,.004),(.037,60,.007),stripe)
wall=spec['wall']
block('岩台',track,(11.5,wall+1.03,3.105),(2.99,2.06,6.21),stone,.043)
for i in range(14):
    for k in (-1,1):
        x=11.5+.331*k+.083*math.sin(i*1.3)
        ob=block('岩点',track,(x,wall-.043,.43+i*.404+.032*k),(.208,.117,.103),gold,.03)
        ob.rotation_euler.y=.21*math.cos(i*3.59+k)
for j,i in enumerate(range(-4,45,2)):
    block('刻度',track,(12.54,i,.004),(.13,.045,.008),stripe)
for label,pos,target,power,size,rgb in [
    ('主光',(-3,3.1,4.6),(0,0,.88),365.,4.8,(1,.894,.766)),
    ('轮廓',(1.9,-1.38,3.44),(0,0,1.36),292.,3.,(1,.858,.72)),
    ('漫射',(4.26,2.64,2.64),(0,0,1.17),151.,4.,(.693,.812,1)),
]:
    light=bpy.data.lights.new(label,'AREA')
    light.energy=power
    light.shape='DISK'
    light.size=size
    light.color=rgb
    placed(light,pos,target)
sun=bpy.data.lights.new('斜阳','SUN')
sun.energy=1.467
sun.angle=.21
sun.color=(1,.921,.817)
placed(sun,(24,-2,15),(10,11,.62))
scene.frame_set(1)
scene.camera=lineup
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.overlay.show_overlays=False
            sp.shading.type='SOLID'
            sp.shading.light='STUDIO'
            sp.shading.color_type='VERTEX'
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=5.6
            sp.region_3d.view_location=(0,0,.84)
            sp.region_3d.view_distance=4.93
            sp.region_3d.view_rotation=lineup.rotation_euler.to_quaternion()
bpy.context.view_layer.update()
bpy.context.preferences.filepaths.save_version=0
tmp=base/'Characters.pending.blend'
assert bpy.ops.wm.save_as_mainfile(filepath=str(tmp),compress=True)=={'FINISHED'}
tmp.replace(base/'Characters.blend')
print('Saved Characters.blend',len(geom),'meshes,',len(scene.objects),'objects,',len(bpy.data.actions),'tracks')
