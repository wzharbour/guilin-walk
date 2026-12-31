// Quiet movements for the northern gardens. Each loop and its wakes stay
// inside one pond. Distant groups don't need animation or a draw call.
import {makeAvatar,makeLibrary} from './avatar.js';

export function pondLife(T,scene){
  const part=makeLibrary(T),tau=2*Math.PI;
  const groups=[];
  const make=(name,x,z,r)=>{
    const g=new T.Group();g.name=name;g.position.set(x,.024,z);g.visible=false;
    scene.add(g);const item={g,x,z,r,anim:[]};groups.push(item);return item
  };
  const boat=make('康健园 · 泛舟',219,-369,92);
  const launch=part(boat.g,'木艇 · 桂香号',0,0,0,({shape,oval,panel,line})=>{
    shape(0x215855,[[-16,54,137],[9,68,172],[25,79,188],[36,84,196]],.74,20);
    shape(0xf6eed5,[[21,77,185],[29,82,193]],.74,20);
    shape(0x915638,[[36,84,196],[41,85,197]],.74,20);
    shape(0xad8159,[[41,78,186],[42,78,186]],.74,20);
    for(const s of [-1,1]){
      panel(0x86573a,0,52,s*64,133,12,43,4);
      panel(0xc08a56,0,77,s*85,137,38,7,2);
      for(const k of [-1,1])line(0x706045,[s*66,39,k*97],[s*66,181,k*97],2.73);
      line(0x634b38,[s*67,169,-109],[s*67,169,109],3);
      oval(0xe7dfcd,s*82,26,25,6,7,23,-.21);
      line(0xdbb979,[s*82,22,9],[s*79,44,9],1.12);
      for(let j=0;j<3;j++){
        const q=97+j*34;
        line(0xbcdad0,[s*q,-.18,57+j*86],[s*(q+18),.24,107+j*86],1.36);
        line(0xe6f2d3,[s*(q+7),-.3,58+j*86],[s*(q+15),.24,77+j*86],1.13)
      }
    }
    for(let i=-4;i<=4;i++){
      const y=184-12*(i/4)**2,c=i%2===0?0x286b68:0xf3deb1;
      panel(c,i*19.2,y,0,19.84,8.18,248,2.22,-i*.079);
      for(const s of [-1,1])oval(c,i*19.2,y-4,s*122,9.91,12,3.4)
    }
    panel(0x213c44,0,33,194,24,41,16,5)
  });
  for(const s of [-1,1]){
    const a=makeAvatar(T,s>0?0x88542e:0x435675,s>0?0:3);
    a.root.position.set(s*.32,-.024,.632);a.root.scale.setScalar(.945);launch.add(a.root);
    a.root.rotation.y=s*.195;
    const pose={seated:true,glance:0,nod:0};
    boat.anim.push((t,dt)=>{
      pose.glance=s*(.31+.242*Math.sin(t*.719+s));
      pose.nod=Math.sin(1.947*t+s)*.085;
      a.animate(dt,0,false,false,pose);
    });
  }
  boat.anim.push(t=>{
    const a=.129*t+2.21;
    launch.position.set(10.32*Math.cos(a),.018+.024*Math.sin(t*2),8.12*Math.sin(a));
    launch.rotation.set(.009*Math.cos(t*1.853),Math.atan2(10.32*Math.sin(a),-8.12*Math.cos(a)),.018*Math.sin(t*1.21),'YXZ')
  });
  function flock(x,z,rx,rz,speed,start,n){
    const pond=make('水岸 · 野鸭',x,z,Math.max(rx,rz)+41);
    for(let i=0;i<n;i++){
      const hen=i!==0,young=i>=2;
      const bird=part(pond.g,'水鸟 '+(young?'雏':hen?'麻':'绿'),0,0,0,({oval,shape,line})=>{
        oval(young?0xb28447:hen?0x836042:0xbaa991,0,7,0,13.1,11.6,24.86);
        oval(young?0x956839:hen?0x684928:0x784331,0,9,-11,12.5,11.72,14.32);
        oval(0x422c25,0,11,19,7.51,5.7,11.8);
        for(const s of [-1,1]){
          oval(hen?0x745235:0x898579,s*8.55,10,5.14,5.72,7.32,16.89);
          oval(hen?0x76512f:0x1d415d,s*12.7,11,10.11,1.56,3.05,6.77);
          for(let j=0;j<2;j++)line(j?0x94beb2:0xc8dbcf,[s*13.7,.37,9+j*20],[s*(21+j*9),.53,24+j*27],.71)
        }
        shape(hen?0x8f6038:0x1c493a,[[10,6,6.32,0,-14],[17,5,5.5,0,-14],[25,4.67,5,0,-15]]);
        if(!hen)oval(0xe6dfcc,0,17,-14,5.43,1.36,5.84);
        oval(young?0xdcac4f:hen?0x845738:0x23493a,0,26,-16.44,7.54,8.19,8.31);
        oval(hen?0xb57432:0xd79126,0,23.8,-26.95,4.19,2.12,7.82);
        for(const s of [-1,1])oval(0x1b1a19,s*5.62,27.32,-20.4,1.11,1.1,1.21)
      });
      bird.scale.setScalar(young?.58:1.12);
      pond.anim.push(t=>{
        const radius=1+.048*Math.sin(i*2.5+.85*t),a=speed*t+start-i*.31;
        bird.position.set(rx*radius*Math.cos(a),.002+.004*Math.sin(3*t+i),rz*radius*Math.sin(a));
        bird.rotation.set(.012*Math.sin(4*t+i),Math.atan2(rx*Math.sin(a),-rz*Math.cos(a))+.036*Math.sin(4*t+i),.04*Math.sin(3*t+i),'YXZ')
      })
    }
  }
  flock(211,-352.5,4.45,2.54,.123,2.471,4);
  flock(225,-301.7,7.72,4.11,.091,3.175,3);
  flock(445,-263,7.35,5.44,.092,.33,4);
  flock(-32,-510,2.7,4.2,.163,1.3,3);
  flock(-153,-561,5.36,6.58,.113,1.15,3);
  for(const {g} of groups)g.traverse(m=>{m.castShadow=false});
  return function updateWater(time,dt,eye,low){
    for(const {g,x,z,r,anim} of groups){
      g.visible=(eye.x-x)**2+(eye.z-z)**2+eye.y**2<r*r*(low?.58:1);
      if(g.visible)for(const play of anim)play(time,dt)
    }
  }
}
