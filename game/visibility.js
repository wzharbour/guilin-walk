import * as T from 'three';

// Build one set of view planes after the camera has been placed. Padding covers
// wide lenses and instanced foliage. A new sun atlas must see off-camera casters.
export function visibility(){
  const clip=new T.Matrix4(), frustum=new T.Frustum();
  let full=false,shadow=null;
  const caster=new T.Sphere(),point=caster.center;
  return {
    begin(camera,all,sunClip=null){
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(clip);full=all;shadow=sunClip;
    },
    sphere(x,y,z,r){
      if(full)return true;
      if(shadow){
        point.set(x,y,z);caster.radius=r;
        if(shadow.intersectsSphere(caster))return true
      }
      const planes=frustum.planes;
      for(let i=0;i<6;i++){
        const pl=planes[i],n=pl.normal;
        if(n.x*x+n.y*y+n.z*z+pl.constant< -r)return false
      }
      return true
    },
    box(b){return full||frustum.intersectsBox(b)||!!shadow&&shadow.intersectsBox(b)}
  }
}

// The Blender source stays organized by building or street. Long rows of
// furniture, disconnected parcels and single lettering meshes are regrouped
// into local static batches once on load. No worker, extra downloads or copies
// during a turn. Every triangle is retained at full detail near the player.
const limits={
  shade:45,litter:42,type:62,hedge:131,inside:39,study:36,terrazzo:42,polish:54,
  court:52,sports:51,close:52,ivy:49,sign:97,scrub:67,stem:66,bronze:95,
  plank:89,ground:74,steps:116,curb:117,metal:115,stone:140
};
const indoor=new Set(['inside','study','terrazzo','court','sports','polish']);
const solids=new Set(['wall','main','city','road','paving','grass','brick','path','canopy','dorm','open']);
const MAX=1e5;
const dxGym=(x,z)=>Math.abs(x+543.5)<46&&Math.abs(z+104)<22;

// Faces from export_glb.py are independent triangles, so all three vertices
// use one flat normal. Signed, normalized 16-bit components keep the normal
// within 0.002 degrees of its original direction and halve this buffer.
function flatNormals(p){
  const result=new Int16Array(p.length);
  for(let i=0;i<p.length;i+=9){
    const x=p[i+3],y=p[i+4],z=p[i+5];
    const ax=p[i+6]-x,ay=p[i+7]-y,az=p[i+8]-z;
    const bx=p[i]-x,by=p[i+1]-y,bz=p[i+2]-z;
    const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
    const scale=32767/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
    result[i]=result[i+3]=result[i+6]=Math.round(nx*scale);
    result[i+1]=result[i+4]=result[i+7]=Math.round(ny*scale);
    result[i+2]=result[i+5]=result[i+8]=Math.round(nz*scale);
  }
  return new T.BufferAttribute(result,3,true)
}
// Static geometry only: bounds are calculated before the upload. Terrain and
// wall collisions use the independent world index, never the GPU triangles.
// Keep CPU data for moving vehicles, foliage, characters and playable keys.
function releaseStatic(){this.array=null}
function freeAfterUpload(geometry){
  for(const a of Object.values(geometry.attributes))a.onUpload(releaseStatic)
}

export function localBlocks(scene,source,materials,skip,seeing,multiDraw){
  const cells=[], binned=new Map(),batches=[];
  function hideOrShow(c,flag){
    if(c.id<0)c.m.visible=flag;
    else {
      if(c.last!==flag){c.m.setVisibleAt(c.id,flag);c.last=flag}
      if(flag)c.m.visible=true
    }
  }
  // Coplanar letter pairs are kept as a unit to avoid popping individual strokes.
  for(const m of source){
    const mode=m.userData.surface||'main';
    let all=binned.get(mode);
    if(!all)binned.set(mode,all=[]);
    all.push(m)
  }
  for(const [mode,all] of binned){
    const detail=mode==='type'||mode==='sign';
    const shell=mode==='wall'||mode==='main'||mode==='brick'||mode==='dorm';
    const street=mode==='path'||mode==='curb'||mode==='metal'||mode==='stone';
    // On platforms without multi-draw, retain larger cells to limit draw calls.
    const sz=mode==='city'?310:detail?(multiDraw?19:39):indoor.has(mode)?16:
      shell?(multiDraw?32:52):street?(multiDraw?27:52):mode==='shade'?29:solids.has(mode)?80:29;
    const groups=new Map(),layers=indoor.has(mode),reduce=shell||street;
    const allChunks=[];
    for(const obj of all){
      const g=obj.geometry,pos=g.attributes.position.array,col=g.attributes.color.array,n=pos.length;
      const id=new Uint32Array(n/9);allChunks.push({pos,col,id});
      let last=NaN,b;
      for(let i=0,j=0;i<n;i+=9,j++){
        const x=pos[i],y=pos[i+1],z=pos[i+2];
        const a=pos[i+3],c=pos[i+4],d=pos[i+5],e=pos[i+6],f=pos[i+7],h=pos[i+8];
        // Tiny ornaments and slender window bars have separate cutoffs.
        // Continuous walls and glazing remain in the long-range layer.
        let tier=0;
        if(reduce){
          const dx=Math.max(x,a,e)-Math.min(x,a,e),dy=Math.max(y,c,f)-Math.min(y,c,f),dz=Math.max(z,d,h)-Math.min(z,d,h);
          const long=Math.max(dx,dy,dz),middle=dx+dy+dz-long-Math.min(dx,dy,dz);
          if(long<.32||middle<.085&&long<1.43)tier=1;
          else if(long<.91||middle<.174&&long<4.12)tier=2;
        }
        const key=(Math.floor((x+a+e)/(3*sz))+160)+512*(Math.floor((z+d+h)/(3*sz))+160)+262144*(layers?Math.floor(((y+c+f)/3-.055)/4.12)+4:tier);
        if(key!==last){
          b=groups.get(key);
          if(!b){
            const side=detail?148:layers?158:210;
            const region=Math.floor((x+a+e)/(3*side))+128*Math.floor((z+d+h)/(3*side))+(tier===1?32768:0);
            b={id:groups.size,tier,region,count:0,cursor:0};groups.set(key,b)
          }
          last=key
        }
        b.count+=3;id[j]=b.id;
      }
    }
    const buckets=Array.from(groups.values());
    for(const g of buckets){
      g.positions=new Float32Array(g.count*3);
      g.colors=new Uint8Array(g.count*4)
    }
    for(const {pos,col,id} of allChunks){
      for(let j=0,i=0,k=0;j<id.length;j++){
        const g=buckets[id[j]],u=g.cursor;
        const p=g.positions,c=g.colors;
        for(let t=0,a=u*3;t<9;t++)p[a++]=pos[i++];
        for(let t=0,a=u*4;t<12;t++)c[a++]=col[k++];
        g.cursor+=3
      }
    }
    // School walls, ironwork and paths contain many separate spatial cells.
    // Submit their visible ranges together when hardware multi-draw is available.
    // A campus-wide batch used to push every dorm and sign to the GPU on
    // the first draw. Partition only the largest datasets into neighbourhoods.
    // A walk through one quarter will not allocate buffers for all the others.
    allChunks.length=0;groups.clear();
    const batch=multiDraw&&buckets.length>=5&&!materials[mode].transparent;
    const regions=new Map();
    if(batch){
      const mat=materials[mode],compile=mat.onBeforeCompile;
      mat.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer);
        shader.vertexShader=shader.vertexShader.replace('#include <batching_vertex>', 'mat4 batchingMatrix=mat4(1.0);');
      };
      const split=buckets.reduce((v,b)=>v+b.count,0)>238000;
      for(const b of buckets){
        const key=split?b.region:0;
        let region=regions.get(key);
        if(!region)regions.set(key,region={n:0,vertices:0,mesh:null});
        region.n++;region.vertices+=b.count;b.batch=region
      }
    }
    for(const b of buckets){
      let combined=b.batch?.mesh;
      if(b.batch&&!combined){
        combined=new T.BatchedMesh(b.batch.n,b.batch.vertices,0,materials[mode]);
        combined.name=mode+' · 分区';combined.sortObjects=false;
        combined.frustumCulled=false;combined.perObjectFrustumCulled=false;
        batches.push(combined);b.batch.mesh=combined
      }
      const part=new T.BufferGeometry();
      part.setAttribute('position',new T.BufferAttribute(b.positions,3));
      part.setAttribute('color',new T.BufferAttribute(b.colors,4,true));
      part.setAttribute('normal',flatNormals(b.positions));
      part.computeBoundingBox();part.computeBoundingSphere();
      const draw=combined||new T.Mesh(part,materials[mode]);
      const id=combined?combined.addInstance(combined.addGeometry(part)):-1;
      if(!combined||id===0){
        if(!combined)draw.name=mode+' · cell '+b.id;
        draw.userData.surface=mode;
        draw.castShadow=all[0].castShadow;draw.receiveShadow=all[0].receiveShadow;
        draw.matrixAutoUpdate=false;draw.matrixWorldAutoUpdate=false;
        scene.add(draw);
        if(['grass','shade','road','paving','inside','type','city','litter','close','ground','ivy'].includes(mode))skip.push(draw);
      }
      if(!combined)freeAfterUpload(part);
      b.positions=b.colors=null;
      const min=part.boundingBox.min,max=part.boundingBox.max;
      const radius=b.tier===1?39:b.tier===2?73:limits[mode]||MAX;
      const outer=mode==='wall'||mode==='main'||mode==='brick'||mode==='dorm'||mode==='open'||mode==='canopy';
      cells.push({m:draw,id,last:true,min,max,box:part.boundingBox,radius,mode,outer,layers})
    }
    for(const r of regions.values())freeAfterUpload(r.mesh.geometry);
    for(const obj of all){obj.removeFromParent();obj.geometry.dispose()}
    all.length=0;
  }
  return function update(camera,state,high){
    const {x,y,z}=camera.position;
    const inRoom=state.inside&&!state.drone;
    const stop=high?1:.73, alt=Math.max(0,y-9);
    const range=(high?308:235)+alt*6.8;
    for(let i=0;i<batches.length;i++)batches[i].visible=false;
    for(let i=0;i<cells.length;i++){
      const cell=cells[i],{min,max,box,radius,mode,outer,layers}=cell;
      let limit=radius;
      if(limit===MAX){
        if(outer)limit=range;
        if(mode==='city'&&y<24)limit=538;
      }else if(layers){
        // The playing floor is over nine metres below the trusses.
        const hall=mode==='sports'&&(inRoom&&state.inside.id==='gym'||y<13&&dxGym(x,z));
        if(!hall&&(y>47||Math.max(y-max.y,min.y-y)>(inRoom?4.3:7.6))){hideOrShow(cell,false);continue}
        limit=hall?86:inRoom?radius:Math.min(18,radius);
      }else{
        limit*=stop;
        if(inRoom&&mode!=='type')limit*=.74;
      }
      const dx=Math.max(min.x-x,x-max.x,0),dy=Math.max(min.y-y,y-max.y,0),dz=Math.max(min.z-z,z-max.z,0);
      hideOrShow(cell,dx*dx+dy*dy+dz*dz<limit*limit&&seeing.box(box))
    }
  }
}
