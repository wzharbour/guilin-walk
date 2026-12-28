import * as T from 'three';
import {field,court} from './sports.js';
const {sin,cos,PI,hypot,min,max}=Math;
function panelBall(){
 // Geodesic panels around a truncated icosahedron. Rounded seams meet a darker bladder.
 const ico=new T.IcosahedronGeometry(1),va=ico.getAttribute('position');
 const points=[],colors=[],pents=new Map();
 const dark=new T.Color(0x19272c),light=new T.Color(0xfff9e9);
 function tile(center,ring,color){
   const p=center.clone().normalize(),edge=ring.map(v=>v.clone().lerp(p,.029).normalize());
   const triangle=(a,b,c,n)=>{
     if(n>0){
       const half=(a,b)=>a.clone().add(b).normalize();
       const u=half(a,b),v=half(b,c),w=half(c,a);
       triangle(a,u,w,n-1);triangle(u,b,v,n-1);triangle(w,v,c,n-1);triangle(u,v,w,n-1);return
     }
     for(const s of [a,b,c]){points.push(...s.toArray());colors.push(color.r,color.g,color.b)}
   };
   for(let j=0;j<edge.length;j++)triangle(p,edge[j],edge[(j+1)%edge.length],2)
 }
 for(let i=0;i<va.count;i+=3){
   const corners=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(va,i+j)),ring=[];
   for(let j=0;j<3;j++){
      const a=corners[j],b=corners[(j+1)%3];
      const u=a.clone().lerp(b,1/3).normalize(),v=a.clone().lerp(b,2/3).normalize();
      ring.push(u,v);
      const name=a.toArray().join('/');
      if(!pents.has(name))pents.set(name,{c:a,list:[]});
      pents.get(name).list.push(u)
   }
   tile(corners[0].clone().add(corners[1]).add(corners[2]),ring,light)
 }
 for(const {c,list} of pents.values()){
   const x=c.clone().cross(list[0]).normalize(),y=c.clone().cross(x).normalize();
   const angle=q=>Math.atan2(q.dot(x),q.dot(y));
   tile(c,list.sort((a,b)=>angle(a)-angle(b)),dark)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('normal',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const ball=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.594}));
 ball.add(new T.Mesh(new T.SphereGeometry(.991,32,24),new T.MeshStandardMaterial({color:0x665744})));
 ico.dispose();ball.scale.setScalar(.138);return ball
}
function feather(){
 const m=new T.Group();
 function make(geometry,color,y){
   const a=new T.Mesh(geometry,new T.MeshStandardMaterial({color,side:T.DoubleSide,emissive:new T.Color(color).multiplyScalar(.43)}));
   a.position.y=y;m.add(a);return a
 }
 make(new T.SphereGeometry(.028,12,9),0xffefc8,-.047);
 make(new T.CylinderGeometry(.028,.028,.018,15),0xd45226,-.032);
 const stem=new T.CylinderGeometry(.0017,.0017,.097,4);
 const vane=new T.SphereGeometry(1,6,4);
 for(let j=0;j<16;j++){
   const a=j*PI/8;
   for(const [type,y,d] of [[1,.013,.044],[0,.045,.059]]){
     const part=make(type?stem:vane,type?0xf8e0b2:0xfffcec,y);
     part.position.x=d*cos(a);part.position.z=d*sin(a);
     part.rotation.set(0,-a,-.391,'YXZ');
     if(!type)part.scale.set(.0036,.043,.0139)
   }
 }
 for(const [y,d] of [[.011,.042],[.028,.049]]){
    const belt=make(new T.TorusGeometry(d,.0029,4,24),0xffd64c,y);belt.rotation.x=PI/2
 }
 m.scale.setScalar(1.23);return m
}
function flat(parent,geo,color,alpha=1){
 const a=new T.Mesh(geo,new T.MeshBasicMaterial({color,opacity:alpha,transparent:true,depthWrite:false,side:T.DoubleSide}));
 a.rotation.x=-PI/2;parent.add(a);return a
}
export function sportsKit(world,kind){
 const isBall=kind==='ball',g=isBall?field:court;
 const parent=new T.Group();world.scene.add(parent);
 const bot=world.actor(isBall?0xde7d2a:0xb94d31);
 const ball=isBall?panelBall():feather();parent.add(ball);
 const shadow=flat(parent,new T.CircleGeometry(.165,28),0x152929,.59);
 const halo=flat(parent,new T.RingGeometry(.274,.304,46),0xffea9a,.88);
 const drop=flat(parent,new T.RingGeometry(.441,.491,46),0xfde9a0,.93);
 const tail=[],tint=isBall?0xffdf9b:0xfff8bb;
 const dot=new T.SphereGeometry(1,7,4);
 for(let i=0;i<11;i++){
   const pt=new T.Mesh(dot,new T.MeshBasicMaterial({color:tint,transparent:true,opacity:.689-i*.055,depthWrite:false}));
   pt.scale.setScalar((isBall?.077:.063)*(1-i*.063));parent.add(pt);tail.push(pt)
 }
 const dash=new T.Group();parent.add(dash);
 if(isBall)for(let j=0;j<8;j++){
   const mark=flat(dash,new T.PlaneGeometry(.049,.232),0xffea8e,1-.082*j);mark.position.z=-.62-j*.431
 }
 let last=0,oldX=0,oldZ=0,x0=0,z0=0;
 const vec=new T.Vector3(),up=new T.Vector3(0,1,0);
 function update(sample,dt,watch,solo,playing=false,me=null,clean=false){
   const s=sample;
   parent.visible=!!(watch&&s);
   if(!parent.visible){bot.pose({},0,false);last=0;return}
   const {x,y,z,vx,vy,vz,serial}=s;
   if(!isBall&&s.flight){
     if(hypot(vx,vy,vz)>.02)ball.quaternion.setFromUnitVectors(up,vec.set(-vx,-vy,-vz).normalize());
   }else if(isBall){
     ball.rotation.x+=vz*dt/.138;ball.rotation.z-=vx*dt/.138
   }else ball.quaternion.identity();
   const shift=last!==serial||hypot(x-x0,z-z0)>3;
   ball.position.set(x,y,z);
   shadow.position.set(x,g.ground+.022,z);shadow.material.opacity=.59/(1+y*.32);shadow.scale.setScalar(1+min(y*.25,.69));
   halo.position.set(x,g.ground+.032,z);halo.visible=playing&&!clean;
   drop.visible=playing&&!clean&&!isBall&&!!s.flight&&!s.pause;
   drop.position.set(s.tx,g.ground+.024,s.tz);
   drop.material.color.setHex(s.turn*(me?.z-court.z)>0?0xffcd64:0xa0e5d1);
   dash.visible=playing&&!clean&&isBall&&!s.pause&&hypot(me.x-x,me.z-z)<1.89&&hypot(vx,vz)<9;
   if(dash.visible){dash.position.set(x,g.ground+.032,z);dash.rotation.y=me.yaw}
   const speed=hypot(vx,vy,vz);
   for(let i=0;i<tail.length;i++){
     const a=tail[i];a.visible=(speed>(isBall?7:1.4))&&!s.pause;
     if(shift||!a.visible)a.position.copy(ball.position);
     else a.position.lerp(i?tail[i-1].position:ball.position,1-Math.exp(-dt*36));
   }
   const botSpeed=shift?0:min(4.6,hypot(s.cpuX-oldX,s.cpuZ-oldZ)/max(dt,.001));
   bot.pose({x:s.cpuX,y:g.ground,z:s.cpuZ,air:0,speed:botSpeed,swing:s.cpuHit,dir:PI,keeper:isBall,mode:kind},dt,solo);
   oldX=s.cpuX;oldZ=s.cpuZ;x0=x;z0=z;last=serial
 }
 return {update,parent,ball,bot}
}
