"""Export current Blender meshes to unlit-color-friendly glTF 2.0 using the original flat facets.
 Run from build.py or Blender's Scripting workspace with the saved Xuhui.blend open.
"""
import bpy, struct, json
import numpy as np
from pathlib import Path
import tempfile
def write_scene(output=None):
    dst=(Path(output) if output else Path(bpy.data.filepath).parent.parent/'game'/'campus.glb')
    with tempfile.TemporaryFile(dir=dst.parent) as blob:
        stream_scene(blob,dst)
def stream_scene(blob,dst):
    doc={'asset':{'version':'2.0','generator':'Blender '+bpy.app.version_string+' / Xuhui faceted mesh export'},'buffers':[], 'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'accessors':[],'bufferViews':[],'materials':[{'doubleSided':True,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':1}}]}
    # Keep the 150+ MB triangle stream on disk, alongside the destination.
    def add(arr,typ,kind,**extra):
        view=len(doc['bufferViews']); b=memoryview(np.ascontiguousarray(arr)).cast('B')
        doc['bufferViews'].append(dict(buffer=0,byteOffset=blob.tell(),byteLength=len(b),target=34962))
        blob.write(b)
        doc['accessors'].append(dict(bufferView=view,componentType=typ,count=len(arr),type=kind,**extra))
        return len(doc['accessors'])-1
    scratch=memoryview(bytearray(128*1024))
    count=0
    # Linked botanical meshes use EXT_mesh_gpu_instancing to retain full tree geometry.
    batches={}
    for ob in bpy.context.scene.objects:
        if ob.type=='MESH' and not ob.hide_render and (ob.get('botanical') or ob.get('fixture')):
            batches.setdefault(ob.data.name,[]).append(ob)
    if batches:doc['extensionsUsed']=['EXT_mesh_gpu_instancing']
    doc['asset']['copyright']='Map geometry © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright'
    for ob in bpy.context.scene.objects:
        if ob.type!='MESH' or ob.hide_render:continue
        me=ob.data
        batch=batches.get(me.name)
        if batch and batch[0]!=ob:continue
        me.calc_loop_triangles()
        n=len(me.loop_triangles)
        if not n:continue
        count+=n
        v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v)
        idx=np.empty(n*3,np.int32);me.loop_triangles.foreach_get('vertices',idx)
        mat=np.empty(n,np.int32);me.loop_triangles.foreach_get('material_index',mat)
        m=np.asarray(ob.matrix_world,dtype=np.float32)
        if batch:m=np.eye(4,dtype=np.float32)
        pos=v.reshape(-1,3)@m[:3,:3].T + m[:3,3]
        pos=pos[:,[0,2,1]];pos[:,2]*=-1
        # Quantize only the GLB. Keep raised type and thin window details
        # finer than the 1.95 mm grid used for architecture and foliage.
        mode=ob.get('surface')
        grid=2048 if mode in ('type','glass','lighting') else 1024 if mode=='sign' else 512
        np.rint(pos*grid,out=pos);pos*=1/grid
        cols=np.asarray([tuple(a.diffuse_color) if a else (1,1,1,1) for a in me.materials] or [(1,1,1,1)])
        color=np.repeat(np.round(cols[mat]*255).clip(0,255).astype('uint8'),3,axis=0)
        a=add(pos[idx],5126,'VEC3',min=pos.min(0).tolist(),max=pos.max(0).tolist())
        b=add(color,5121,'VEC4',normalized=True)
        node=len(doc['nodes']);doc['nodes'].append(dict(mesh=node,name=ob.name,extras={'surface':ob.get('surface','main')}))
        if batch:
            co=[];rot=[];size=[]
            for item in batch:
                tr,q,sc=item.matrix_world.decompose()
                co.append([tr.x,tr.z,-tr.y]);rot.append([q.x,q.z,-q.y,q.w]);size.append([sc.x,sc.z,sc.y])
            at={key:add(np.array(vals,np.float32),5126,kind) for key,vals,kind in [('TRANSLATION',co,'VEC3'),('ROTATION',rot,'VEC4'),('SCALE',size,'VEC3')]}
            doc['nodes'][node]['extensions']={'EXT_mesh_gpu_instancing':{'attributes':at}}
            if 'botanical' in ob:doc['nodes'][node]['extras']['species']=ob['botanical']
            if 'branchPaths' in me:doc['nodes'][node]['extras']['branchPaths']=json.loads(me['branchPaths'])
            if 'fixture' in ob:doc['nodes'][node]['extras']['fixture']=ob['fixture']
        doc['scenes'][0]['nodes'].append(node)
        doc['meshes'].append(dict(primitives=[dict(attributes={'POSITION':a,'COLOR_0':b},material=0)]))
        del pos,idx,mat,v,color,cols
    size=blob.tell();blob.seek(0)
    doc['buffers'].append({'byteLength':size})
    meta=json.dumps(doc,ensure_ascii=False,separators=(',',':')).encode()
    meta+=b' '*(-len(meta)%4)
    temp=dst.with_suffix('.glb.part')
    try:
        with temp.open('wb') as f:
            f.write(struct.pack('<4sIIII',b'glTF',2,28+len(meta)+size,len(meta),0x4e4f534a))
            f.write(meta);f.write(struct.pack('<II',size,0x004e4942))
            while (nread:=blob.readinto(scratch)):
                f.write(scratch[:nread])
        temp.replace(dst)
    finally:
        temp.unlink(missing_ok=True)
    print(f'Exported {len(doc["nodes"])} mesh objects, {count} triangles, {dst.stat().st_size/1e6:.1f} MB.')
write_scene(globals().get('game_mesh_path'))
