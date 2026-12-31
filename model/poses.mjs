// Node.js 22.13+. Bake joint poses with the exact geometry and animation
// functions used by the browser. No model importer, service or npm required.
import * as T from '../game/vendor/three.module.min.js';
import {makeAvatar} from '../game/avatar.js';

const fps=30,end=360,colors=[0x14675f,0xb74636,0x3266a3,0x745590];
const titles=['利落短发','低马尾','圆框眼镜','齐耳短发'];
const curves=[], people=[], env={fps,end,curves,people,meshes:[]}, ids=new Map();
const short=n=>+n.toFixed(6), vec=a=>a.toArray().map(short);
const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
function mesh(g){
  if(!g)return -1;
  if(ids.has(g))return ids.get(g);
  const vertices=attr=>Array.from(attr.array,short);
  ids.set(g,env.meshes.length);
  env.meshes.push({
    name:g.name,points:vertices(g.attributes.position),rgb:vertices(g.attributes.color),
    normals:vertices(g.attributes.normal),index:Array.from(g.index.array),
    blink:g.morphAttributes.position?vertices(g.morphAttributes.position[0]):null
  });
  return ids.get(g)
}
function figure(look,action){
  const a=makeAvatar(T,colors[look],look),objects=[],parts=[];
  const title=action?'攀岩与滑翔':titles[look];
  people.push({title,parts,look,action});
  // The racket is only used during matches.
  a.root.traverse(obj=>{
    if(obj===a.joints.racket||obj.parent===a.joints.racket)return;
    const parent=objects.indexOf(obj.parent);
    objects.push(obj);parts.push({name:obj.name,parent,mesh:mesh(obj.geometry),poses:[]})
  });
  function sample(){
    for(let j=0;j<objects.length;j++){
      const o=objects[j],part=parts[j];
      const pose=[...vec(o.position),...vec(o.quaternion),...vec(o.scale),+(o.visible),short(o.morphTargetInfluences?.[0]||0)];
      if(!pose.every(Number.isFinite))throw Error(title+' / '+o.name);
      part.poses.push(pose)
    }
  }
  if(!action){
    // The four profiles live side by side in a neutral turntable setup.
    for(let i=0;i<72+look*7;i++){
      const pose={glance:.063*Math.sin(i/24+look*1.7)};
      a.animate(1/fps,0,false,i>23&&i<57&&look===1,pose);
      a.root.position.x=(1.5-look)*.874;
      a.root.rotation.y=(look-1.5)*.122;
      if(i>=look*7)sample()
    }
    return
  }
  const x=11.5;
  let distance=0;
  for(let f=73;f<=end;f++){
    let speed=0,y=0,z=0,air=false;
    const pose={};
    if(f<=140){
      const t=(f-73)/fps;
      speed=t<.81?1.58:t<1.15?1.58+5.53*smooth((t-.81)/.34):7.11;
      pose.dash=t>.817&&t<1.32?Math.sin(Math.PI*(t-.817)/.503):0;
      distance+=speed/fps;
      z=distance;
    }else if(f<=237){
      const t=f-140;
      pose.climbing=true;pose.gripPhase=6.98*t/fps;
      pose.pulling=Math.max(0,(t-82)/15);
      y=.08+5.12*Math.min(1,t/82)+1.02*smooth(pose.pulling*1.28);
      z=distance+1.06*smooth((pose.pulling-.22)/.78);
    }else{
      const t=(f-237)/fps,jump=16/fps;
      const edge=3.54,land=3.78;
      const flight=smooth((t-jump)/.31)*(1-smooth((t-edge)/.23));
      const after=Math.max(0,t-jump),fall=Math.max(0,t-edge);
      speed=Math.max(0,4.51+4.24*smooth(t/.92)-7.93*smooth((t-edge+.6)/1.19));
      z=distance+1.06+4.51*t+4.24*(t<.92?t*t*t/.92/.92*(1-.5*t/.92):t-.46);
      const brake=Math.max(0,t-edge+.6);
      z-=7.93*(brake<1.19?brake**3/1.19**2*(1-.5*brake/1.19):brake-.595);
      const launch=Math.min(t,jump);
      y=Math.max(0,6.22+6.66*launch-9.19*launch**2-2.044*after-9.9*fall**2);
      air=t>0&&t<jump+.18;
      pose.flying=flight>0;pose.wings=flight;pose.spread=flight;
      pose.glideSpeed=speed;pose.gliding=flight>.15;
      pose.bank=.134*Math.sin(3.54*t)*flight;
      pose.flare=smooth((t-3.03)/.493)*flight;
      pose.settle=t>land?Math.max(0,.31-(t-land)):0
    }
    if(f===140)env.wall=short(distance+.39);
    a.root.position.set(x,y,-z);a.animate(1/fps,speed,air,false,pose);sample();
    curves.push([f,x,short(z),short(y)])
  }
}
titles.forEach((_,i)=>figure(i,false));figure(0,true);
process.stdout.write(JSON.stringify(env));
