import * as T from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';

// The project exporter bakes transformed, non-indexed triangles into one GLB
// bin chunk. Read that layout directly, without duplicating the entire buffer
// per parse pass. For a general-purpose glTF, keep the Three.js loader.
async function readModel(stream,onProgress){
  const reader=stream.getReader();
  let out=new Uint8Array(12),count=0,total=0;
  try{
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      let at=0;
      if(!total){
        at=Math.min(12-count,value.length);
        out.set(value.subarray(0,at),count);count+=at;
        if(count<12)continue;
        const header=new DataView(out.buffer);
        total=header.getUint32(8,true);
        if(header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2||total<28||total>512*1024*1024)throw Error('模型头不完整');
        const first=out;out=new Uint8Array(total);out.set(first);
      }
      out.set(value.subarray(at),count);count+=value.length-at;
      onProgress(count/total)
    }
    if(!total||count!==total)throw Error('模型传输未完成');
    return out.buffer
  }catch(e){await reader.cancel().catch(()=>{});throw e}
  finally{reader.releaseLock()}
}

export function buildCampus(buffer){
  const header=new DataView(buffer),size=header.getUint32(12,true),start=28+size;
  const generic=()=>new GLTFLoader().parseAsync(buffer,'');
  if(start>buffer.byteLength||header.getUint32(16,true)!==0x4e4f534a||header.getUint32(start-4,true)!==0x004e4942)return generic();
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size)));
  if(!doc.asset.generator?.endsWith(' / Xuhui faceted mesh export'))return generic();
  const scene=new T.Group(),placeholder=new T.MeshBasicMaterial();
  const translation=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3(),matrix=new T.Matrix4();
  function array(index){
    const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],n=a.type==='VEC3'?3:4;
    const Kind=a.componentType===5126?Float32Array:Uint8Array;
    if(v.byteStride||a.byteOffset||v.buffer!==0||v.byteLength!==a.count*n*Kind.BYTES_PER_ELEMENT)throw Error('校园模型数据布局不匹配');
    return new Kind(buffer,start+(v.byteOffset||0),n*a.count);
  }
  for(const index of doc.scenes[doc.scene].nodes){
    const obj=doc.nodes[index],primitive=doc.meshes[obj.mesh].primitives[0];
    const inst=obj.extensions?.EXT_mesh_gpu_instancing?.attributes;
    const mode=obj.extras?.surface;
    if(mode==='clockHands'||mode==='bulletinFace'||mode==='gateBlade')continue;
    // Static chunks are regrouped in localBlocks and released immediately.
    // Keep only small independent arrays for assets that outlive that step.
    const keep=inst||['cityBus','motor','coach','rental','keys'].includes(mode)||mode==='water'||mode==='tabbyHead'||mode==='tabbyTail';
    const g=new T.BufferGeometry();
    const position=array(primitive.attributes.POSITION),color=array(primitive.attributes.COLOR_0);
    g.setAttribute('position',new T.BufferAttribute(keep?position.slice():position,3));
    g.setAttribute('color',new T.BufferAttribute(keep?color.slice():color,4,true));
    let m;
    if(inst){
      const tr=array(inst.TRANSLATION),rot=array(inst.ROTATION),sc=array(inst.SCALE);
      m=new T.InstancedMesh(g,placeholder,tr.length/3);
      for(let i=0;i<m.count;i++){
        translation.fromArray(tr,3*i);rotation.fromArray(rot,4*i);scale.fromArray(sc,3*i);
        matrix.compose(translation,rotation,scale);m.setMatrixAt(i,matrix);
      }
    }else m=new T.Mesh(g,placeholder);
    m.name=T.PropertyBinding.sanitizeNodeName(obj.name);m.userData={name:obj.name,...obj.extras};
    scene.add(m);
  }
  // The three editor-only displays below are hidden in the game. A view of
  // their tiny buffer would otherwise keep the entire 150 MB file resident.
  // Reclaim it explicitly after the static cells have taken their geometry.
  return {scene,release(){
    let shared=false;
    scene.traverse(m=>{
      if(!m.isMesh)return;
      for(const a of Object.values(m.geometry.attributes)){
        if(a.array?.buffer===buffer){shared=true;break}
      }
    });
    if(!shared&&typeof buffer?.transfer==='function')buffer.transfer(0);
    buffer=null
  }}
}

export async function loadCampus(onProgress){
  let stream=window.campusStream;
  delete window.campusStream;
  if(!stream){
    const res=await fetch(window.campusURL||'campus.glb');
    if(!res.ok)throw Error('没有收到校园模型');
    stream=res.body
  }
  return buildCampus(await readModel(stream,onProgress))
}
