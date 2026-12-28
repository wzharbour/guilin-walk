import {sprays,dapple} from './sprays.js';
import * as T from 'three';
import {autumn} from './leaves.js';

// A small crown mesh for the middle distance and a textured stand-in for the
// skyline. Only near trees use the branching, linked Blender geometry.
function cutout(needle){
  const c=document.createElement('canvas');c.width=256;c.height=352;
  const g=c.getContext('2d');
  let seed=156;
  function rand(){return ((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296}
  const line=(x,y,a,b,w,col)=>{
    g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
  }
  function cluster(x,y,s,f){
    for(let j=0;j<46;j++){
      const a=rand()*6.28,r=Math.sqrt(rand())*s;
      const k=Math.floor(105+34*f+77*rand()+(165-y)*.19);
      g.fillStyle='rgb('+k+','+k+','+k+')';
      g.beginPath();g.ellipse(x+r*Math.cos(a),y+r*Math.sin(a)*.78,rand()*7+3,rand()*5+3,a,0,6.28);g.fill()
    }
  }
  g.lineCap='round';
  line(128,350,124,133,10,'#857868');line(128,352,126,251,14,'#968872');
  for(let i=0;i<(needle?21:17);i++){
    const s=i%2===0?1:-1,y=230-9*i,x=129+s*((needle?96-4*i:88-i*2.1)*(.4+.7*rand()));
    const u=132+(x-132)*.56,v=y-23;
    line(125,y+51,u,v,7-i*.212,'#a29783');line(u,v,x,y-41,5-i*.17,'#aa9c8b');
    if(needle)for(let j=0;j<4;j++)cluster(128+(x-128)*j*.36,y-17+j*10,30-i*.74,.5);
    else for(let j=0;j<4;j++)cluster(x+(rand()-.5)*33,y+rand()*41-42,28+rand()*18,j*.35)
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  return tex
}
function dynamic(scene,geo,mat,n,shadow=true){
  const m=new T.InstancedMesh(geo,mat,n);
  m.frustumCulled=false;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.castShadow=m.receiveShadow=shadow;scene.add(m);return m
}
// A branch carries many small, partly overlapping leaf clusters, with holes
// at the edge. Three groups of branches form a crown. All trees of the same
// species still share one draw call at this distance.
function bough(){
  const c=document.createElement('canvas');c.width=c.height=192;
  const g=c.getContext('2d');
  let seed=87145;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  for(let j=0;j<93;j++){
    const a=j*2.39996,r=Math.sqrt(rand())*75;
    const x=96+Math.cos(a)*r,y=94+Math.sin(a)*r*.921;
    const tone=132+rand()*93+(108-y)*.29;
    for(let l=0;l<47;l++){
      const v=l*2.4,d=Math.sqrt(rand())*(10+rand()*14);
      const grey=Math.round(Math.min(255,tone+rand()*48));
      g.fillStyle='rgb('+grey+','+grey+','+grey+')';
      g.beginPath();g.ellipse(x+Math.cos(v)*d,y+Math.sin(v)*d,2+rand()*3,1+rand()*2,v,0,6.29);g.fill()
    }
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const pos=[],uv=[],normals=[],index=[],tones=[];
  function sheet(x,y,z,w,h,angle,tilt,light){
    const n=pos.length/3,U=[Math.cos(angle),0,-Math.sin(angle)],V=[Math.sin(tilt)*Math.sin(angle),Math.cos(tilt),Math.sin(tilt)*Math.cos(angle)];
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      pos.push(x+U[0]*w*i+V[0]*h*j,y+V[1]*h*j,z+U[2]*w*i+V[2]*h*j);
      const v=new T.Vector3(x+.14*i*U[0],y+.76+j*.35,z+.14*i*U[2]).normalize();
      normals.push(...v.toArray());uv.push(.5+.5*i,.5+.5*j);
      const k=(1.11+j*.25)*light;tones.push(k,k,k*.94)
    }
    index.push(n,n+1,n+2,n,n+2,n+3)
  }
  for(let i=0;i<8;i++){
    const a=2.4*i,r=.42+rand()*.242,scale=.47+.32*rand();
    sheet(r*Math.sin(a),(rand()-.48)*.758,r*Math.cos(a),scale,scale*.91,a,(rand()-.5)*1.8,.83+rand()*.48)
  }
  sheet(0,.35,0,.87,.82,.61,1.46,1.12);
  sheet(0,-.31,0,.82,.85,-.96,-1.35,.72);
  sheet(0,0,0,.98,1.04,0,.24,1.02);sheet(0,0,0,1,1,1.57,-.15,1.12);
  const geo=new T.BufferGeometry();
  for(const [key,list,size] of [['position',pos,3],['normal',normals,3],['color',tones,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(list,size));
  geo.setIndex(index);
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.38,emissive:0x101406});
  return {geo,mat}
}
function branches(){
  const parts=[],faces=[];
  const a=new T.Vector3(),b=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),d=new T.Vector3();
  function branch(start,end,ra,rb){
    a.fromArray(start);b.fromArray(end);d.subVectors(b,a).normalize();u.crossVectors(d,new T.Vector3(1,0,0)).normalize();v.crossVectors(u,d).normalize();
    const off=parts.length/3;
    for(const [p,w] of [[a,ra],[b,rb]])for(let i=0;i<5;i++)parts.push(...p.clone().addScaledVector(u,Math.cos(i*1.257)*w).addScaledVector(v,Math.sin(i*1.257)*w).toArray());
    for(let i=0;i<5;i++){const j=off+i,k=off+(i+1)%5;faces.push(j,k,k+5,j,k+5,j+5)}
  }
  branch([0,-3.2,0],[.027,.06,.049],.317,.213);
  branch([.027,.06,.049],[.093,3.92,-.057],.232,.087);
  for(let i=0;i<5;i++){
    const x=Math.cos(i*2.4),z=Math.sin(i*2.4),p=[.96*x,1.1+i*.235,.96*z];
    branch([.014,i*.219,.019],p,.151,.112);
    branch(p,[2.37*x,3.614+.422*i,z*2.37],.119,.043)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(parts,3));g.setIndex(faces);g.computeVertexNormals();return g
}
// A cut-back plane tree has no leaf canopy to hide a turning impostor.
// Keep its silhouette all the way to the vanishing point, using the same
// centres as its high-resolution Blender trunk and a subset of the twigs.
function pollardAtDistance(paths){
  const xyz=[],index=[],colors=[];
  const center=p=>new T.Vector3(p[0],p[1],p[2]);
  const bark=new T.Color();
  const Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0);
  for(const path of paths){
    const small=path[0][3]<.055;
    const sides=small?3:path[0][3]>.3?7:4;
    let tangent=null;
    for(let i=0;i<path.length;i++){
      const axis=center(path[Math.min(i+1,path.length-1)]).sub(center(path[Math.max(i-1,0)])).normalize();
      if(!tangent)tangent=Math.abs(axis.y)>.91?X.clone():Y.clone();
      tangent.addScaledVector(axis,-tangent.dot(axis)).normalize();
      const other=new T.Vector3().crossVectors(axis,tangent);
      const start=xyz.length/3,p=path[i],tip=i+1===path.length;
      const radius=p[3]*(small?1.1:tip?1.23:1);
      for(let j=0;j<sides;j++){
        const angle=2*Math.PI*j/sides;
        const v=center(p).addScaledVector(tangent,radius*Math.cos(angle)).addScaledVector(other,radius*Math.sin(angle));
        xyz.push(v.x,v.y,v.z);
        bark.setHex(small?0x564c41:[0x857f70,0x978d7d,0xafa68d,0x837e6d][(j+3*i)%4]);
        colors.push(bark.r,bark.g,bark.b);
        if(i){
          const a=start+j,b=start+(j+1)%sides;
          index.push(a-sides,b-sides,a,a,b-sides,b)
        }
        if(!small&&tip&&j>1)index.push(start,start+j-1,start+j)
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(index);geo.computeVertexNormals();return geo
}

export function park(scene,trees,seeing,texture,slope){
  const depth=dapple(texture,slope);
  const {geo:crownGeometry,mat:leaf}=bough();
  const trunkGeometry=branches();
  const bark=new T.MeshLambertMaterial({color:0x695948,side:T.DoubleSide});
  const bareBark=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  // The two crossed silhouettes have a slight lean, keeping foliage visible
  // even during a high overhead flight.
  const farGeom=new T.PlaneGeometry(1,1);
  const upper=farGeom.attributes.position;
  upper.setZ(0,.058);upper.setZ(1,.058);upper.setZ(2,-.058);upper.setZ(3,-.058);
  const map=[cutout(false),cutout(true)];
  const farMats=map.map(map=>new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.365,emissive:0x171710}));
  const lod=trees.map((m,i)=>{
    const type=m.userData.species, count=m.count;
    const bare=type==='截干梧桐',plane=type==='梧桐',cherry=type==='樱花',pine=type==='雪松'||type==='水杉',camphor=type==='香樟';
    const h=type==='水杉'?18.1:bare?11.1:plane?14.5:pine?11.1:cherry?6.6:camphor?13.7:10.2;
    const w=bare?9.5:plane?13.8:pine?6.4:cherry?6.2:camphor?13.6:9.6;
    const paths=bare&&m.userData.branchPaths;
    const leafy=bare?null:dynamic(scene,crownGeometry,leaf,count*3);
    const stem=paths?dynamic(scene,pollardAtDistance(paths),bareBark,count):bare?null:dynamic(scene,trunkGeometry,bark,count);
    const far=bare?null:dynamic(scene,farGeom,farMats[pine?1:0],count*2,false);
    if(!bare){far.name='林缘 · '+type;leafy.name='树冠 · '+type}
    if(stem)stem.name='树干 · '+type;
    const all=[],matrix=new T.Matrix4(),pos=new T.Vector3();
    const ht=type==='水杉'?8.7:plane?9.1:cherry?4.2:pine?5.7:camphor?8.65:6.2,r=plane?4.91:pine?2.25:cherry?2.3:camphor?5.5:3.47;
    const palette=type==='水杉'?[0x784838,0x905f3f,0x986246]:cherry?[0x9e4929,0xce703f,0xeba762]:pine?[0x234733,0x325f45,0x396143]:plane?[0x996428,0xca8e34,0xe4b04b]:[0x324e36,0x496632,0x678445];
    const shapes=[[0,ht,0,r,plane?3.8:2.94,r],[1.45,ht-.42,.96,r*.85,2.15,r*.75],[-1.14,ht+1.45,-.55,r*.88,r*.8,r*.83]];
    if(type==='水杉')shapes.splice(0,3,[0,7.24,0,3.44,4.7,3.45],[0,11.7,0,2.63,4.,2.68],[0,15.5,0,1.37,3.44,1.37]);
    const local=shapes.map(([x,y,z,w,h,d])=>new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
    const cards=[new T.Matrix4().makeScale(w,h,w).setPosition(0,h*.5,0),new T.Matrix4().makeRotationY(1.571).multiply(new T.Matrix4().makeScale(w,h,w)).setPosition(0,h*.5,0)];
    const heightRatio=cherry?.61:type==='水杉'?1.16:pine?.78:camphor||plane?1:.83;
    const base=new T.Matrix4().makeScale(pine?.78:1,heightRatio,pine?.78:1).setPosition(0,3.2*heightRatio,0);
    const tint=new T.Color(palette[1]).multiplyScalar(1.6);
    for(let k=0;k<count;k++){
      m.getMatrixAt(k,matrix);pos.setFromMatrixPosition(matrix);
      const size=matrix.getMaxScaleOnAxis();
      if(bare){all.push([matrix.clone(),pos.x,pos.z,size*h*.49,Math.max(w*.52,h*.55)*size]);continue}
      all.push([matrix.clone(),pos.x,pos.z,size*h*.49,Math.max(w*.52,h*.55)*size,
        new T.Matrix4().multiplyMatrices(matrix,base),local.map(a=>new T.Matrix4().multiplyMatrices(matrix,a)),
        cards.map(a=>new T.Matrix4().multiplyMatrices(matrix,a))]);
      far.setColorAt(k*2,tint);far.setColorAt(k*2+1,tint)
    }
    if(!bare&&!cherry)m.customDepthMaterial=depth;
    m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=m.receiveShadow=true;
    if(leafy)for(let k=0;k<count*3;k++)leafy.setColorAt(k,new T.Color(palette[k%3]).multiplyScalar(1.04+(i%5)*.061+(k%7)*.046));
    return {all,m,stem,leafy,plane,bare,far,camphor,redwood:type==='水杉',active:[]};
  });
  const detail=autumn(scene,lod),twigs=sprays(scene,lod);
  let px=1e5,pz=1e5,py=1e5,last=false,inside=false;
  function flush(m,n){
    const changed=m.count!==n||m.moved;
    m.count=n;m.visible=n>0;
    if(n&&changed){
      m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,n*16);
      m.instanceMatrix.needsUpdate=true
    }
    m.moved=false
  }
  function put(m,i,a){
    const current=m.instanceMatrix.array;
    if(current[16*i+12]===Math.fround(a.elements[12])&&current[16*i+14]===Math.fround(a.elements[14])&&current[16*i+13]===Math.fround(a.elements[13])&&current[16*i]===Math.fround(a.elements[0]))return;
    m.setMatrixAt(i,a);m.moved=true
  }
  return function update(cam,high,room){
    const {x,y,z}=cam.position;
    if((x-px)**2+(y-py)**2+(z-pz)**2>3.15**2||last!==high||inside!==room){
      px=x;py=y;pz=z;last=high;inside=room;
      detail(cam.position,high);twigs(cam.position,high,room);
      for(const {all,active,plane,bare,camphor,redwood,stem} of lod){
        active.length=0;
        const near=(high?(redwood?57:camphor?43:bare?44:plane?37:38):(redwood?42:bare?29:camphor?29:26))*(room?.76:1);
        const far=(y>65?2240:bare?(high?186:131):high?352:245)**2;
        for(let i=0;i<all.length;i++){
          const u=all[i],d=(x-u[1])**2+(z-u[2])**2+(y-u[3])**2;
          if(d>far)continue;
          u[8]=d<near*near||!stem?0:bare?1:d>(y<43?(high?101:69):(high?164:98))**2?2:1;
          active.push(u)
        }
      }
    }
    for(let i=0;i<lod.length;i++){
      const {active,m,stem,leafy,far,bare}=lod[i];
      let a=0,b=0,c=0;
      for(let k=0;k<active.length;k++){
        const v=active[k];
        if(!seeing.sphere(v[1],v[3],v[2],v[4]))continue;
        if(v[8]===0)put(m,a++,v[0]);
        else if(v[8]===1){
          put(stem,b,bare?v[0]:v[5]);
          if(!bare)for(let j=0;j<3;j++)put(leafy,3*b+j,v[6][j]);
          b++
        }else{
          put(far,c++,v[7][0]);put(far,c++,v[7][1])
        }
      }
      flush(m,a);if(stem)flush(stem,b);
      if(!bare){flush(leafy,b*3);flush(far,c)}
    }
  }
}
