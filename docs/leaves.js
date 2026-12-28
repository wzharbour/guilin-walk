import * as T from 'three';
// A few small, branching plane-tree sprays at the tips of the actual Blender
// branches. They are alpha-tested so they can occlude one another in any order.
function sprig(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
 const ctx=canvas.getContext('2d');
 let seed=9601;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 ctx.lineJoin='round';ctx.lineCap='round';
 function line(x,z,u,v,weight,col){
   ctx.strokeStyle=col;ctx.lineWidth=weight;ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(u,v);ctx.stroke()
 }
 const leaf=[[-.26,.39],[-.48,.52],[-.54,.26],[-.82,.21],[-.63,-.08],[-.66,-.21],[-.29,-.16],[-.53,-.59],[-.24,-.45],[0,-1.08],[.24,-.55],[.51,-.71],[.33,-.27],[.78,-.43],[.61,-.04],[.92,.13],[.61,.28],[.51,.54],[.21,.42]];
 function leafAt(x,y,size,heading){
   ctx.save();ctx.translate(x,y);ctx.rotate(heading);ctx.scale(size*(.63+rand()*.43),size);
   ctx.beginPath();ctx.moveTo(0,.42);
   for(const [u,v] of leaf)ctx.lineTo(u,v);ctx.closePath();
   const g=ctx.createLinearGradient(-.58,.59,.44,-.7);
   const c=Math.floor(193+62*rand());
   g.addColorStop(0,'rgb('+c*.61+','+c*.56+','+c*.43+')');g.addColorStop(1,'rgb('+c+','+c+','+c+')');
   ctx.fillStyle=g;ctx.fill();
   line(0,.568,0,-.77,.018,'#fff4cfb3');
   line(0,.405,-.541,-.051,.013,'#fff4cf81');line(0,.405,.51,-.19,.013,'#fff4cf81');
   ctx.restore()
 }
 const list=[];
 for(let i=0;i<7;i++){
    const a=(i/7)*Math.PI*2+rand()*.389;
    let x=185+rand()*10,y=186+rand()*9;
    for(let j=0;j<3;j++){
      const u=x+Math.cos(a)*46+rand()*19-9.5,v=y+Math.sin(a)*46+rand()*19-9.5;
      line(x,y,u,v,3-j*.69,'#8e7554');
      list.push([u,v,23+rand()*12,a+1.57+(rand()-.5)*2.24]);
      if(j===1)list.push([u+Math.cos(a+1.57)*39,v+Math.sin(a+1.57)*39,23+rand()*11,a+2.143]);
      x=u;y=v
    }
 }
 for(const record of list)leafAt(...record);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
 return tex
}
export function autumn(scene,items){
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:sprig(),side:T.DoubleSide,alphaTest:.49,emissive:0x251308}),12600);
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;
 mesh.name='梧桐梢 · 金叶';mesh.receiveShadow=true;scene.add(mesh);
 const set=[],obj=new T.Object3D(),tmp=new T.Matrix4();
 const ochre=[0xd69333,0xf4b243,0xffca53,0xe59c33,0xb97c31,0xe8ab47,0xf4cd59,0xdd9f40].map(h=>new T.Color(h));
 let seed=3206;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 for(const {m,all} of items){
   if(m.userData.species!=='梧桐')continue;
   const attr=m.geometry.getAttribute('position'),col=m.geometry.getAttribute('color');
   const list=[];
   for(let i=0;i<970&&list.length<361;i++){
     const j=Math.floor(rand()*attr.count);
     const x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j),d=Math.hypot(x,z);
     if(d<2.48||y<4.3||col.getZ(j)*2>col.getX(j))continue;
     const t=(d>3.67?1:.81)*(.84+rand()*.55);
     obj.position.set(x*1.024,y+(y<9?-.146:.137),z*1.024);
     obj.rotation.set(Math.PI*(rand()-.5),rand()*6.28,rand()*6.28);
     obj.scale.setScalar(t);obj.updateMatrix();list.push(obj.matrix.clone())
   }
   set.push({list,all})
 }
 for(let i=0;i<mesh.instanceMatrix.count;i++)mesh.setColorAt(i,ochre[Math.floor(rand()*ochre.length)]);
 return (pos,high)=>{
   let count=0;
   if(pos.y<42)for(const {list,all} of set)for(const [m,u,v] of all){
     const d=(pos.x-u)**2+(pos.z-v)**2;
     if(d>(high?62:37)**2)continue;
     const n=d<27**2?(high?list.length:123):(high?143:65);
     for(let j=0;j<n&&j<list.length&&count<mesh.instanceMatrix.count;j++)mesh.setMatrixAt(count++,tmp.multiplyMatrices(m,list[j]))
   }
   mesh.count=count;mesh.visible=count!==0;
   mesh.instanceMatrix.needsUpdate=true
 }
}
