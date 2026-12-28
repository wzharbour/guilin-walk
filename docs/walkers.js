// Survey coordinates, vertical offset, pace in m/s and starting fraction.
const lanes = [
  // Leave the First Teaching Building portal and racing line clear.
  [-232.7,-85.4,-232.7,-72.2,.024,1.29,.26],
  [-221.1,-73.1,-221.1,-85.1,.024,1.13,.32],
  [-285,-74.5,-236,-74.5,.024,1.47,.78],
  [-178,-72.9,-217,-72.9,.024,1.52,.63],
  // Xuesi West Road, sports hall, library and dorms.
  [-162,-72.2,-109,-80.7,.024,1.38,.50],
  [-103,-79,-44,-82.4,.024,1.45,.36],
  [-43,-85.4,-99,-82.1,.024,1.58,.34],
  [-578,-76,-524,-75.8,.024,1.21,.61],
  [-478,-74.9,-452,-74.73,.024,1.37,.43],
  [-370.24,-90.81,-370.24,-43.44,.086,1.52,.37],
  [-313,-73.8,-286,-73,.024,1.32,.41],
  [-330,-115.81,-307,-115.81,.079,1.39,.73],
  [-340.42,-66,-340.42,6,.079,1.27,.42],
  [-437,13.8,-400,13.8,.024,1.28,.30],
  [-385,12.7,-406,12.7,.024,1.45,.78],
  [-452,45,-452,-16,.024,1.62,.36],
  [-390,43,-390,29,.024,1.31,.47],
  [-109.3,-61,-109.15,-10,.024,1.42,.54],
  [-203,100,-154,99.1,.024,1.66,.58],
  [-286,79,-286,44,.024,1.38,.68],
  [-327,-215,-283,-213.16,.024,1.43,.58],
  [-277,-272,-218,-272,.024,1.64,.32],
  [-75,-368.3,-24,-374.77,.024,1.32,.51],
  // Crossing the zebra stripes, west gate openings, east gate bridge.
  [-42,-83.8,13,-83.8,.024,1.34,.28],
  [16,-86.6,-35,-86.6,.024,1.62,.52],
  [21,-80.2,57,-84,.024,1.37,.39],
  [66,-88,22,-87.2,.024,1.51,.54],
  // Sidewalks by bus bays, bicycle corrals and roadside plantings.
  [-15,-172,-15,-139,.032,1.39,.67],
  [-15,-126,-15,-92,.032,1.57,.44],
  [-15,-77,-15,-39,.032,1.27,.20],
  [14.85,-82,14.85,-32,.032,1.61,.41],
  [15.18,2,15.18,-27,.032,1.28,.57],
  [15.09,69,15.09,102,.032,1.35,.21],
  [-15,179,-15,145,.032,1.32,.37],
  // Xuesi East Road and the academic quarter.
  [74,-85,123,-82.8,.024,1.34,.22],
  [184,-82.9,136,-85,.024,1.28,.70],
  [197,-80,251,-80,.024,1.53,.55],
  [49,-132,76,-132,.024,1.58,.44],
  [36,-124.9,57,-124.9,.024,1.41,.26],
  [162.3,-140.6,175.9,-140.6,.024,1.16,.14],
  [157.9,-136.9,157.9,-142.8,.024,1.08,.55],
  [143,-135.4,181,-135.4,.024,1.30,.63],
  [158,-121,179,-94.5,.024,1.36,.55],
  [156.8,-120.5,133,-92,.024,1.41,.22],
  [192,-100,193,-146,.024,1.34,.46],
  [242,-188,273,-188,.024,1.45,.35],
  // Lakeside paths stay on land. Keep the bridge free for players.
  [188.3,-65,179.49,-24,.024,1.29,.49],
  [170,30,176.87,-17,.024,1.34,.62],
  [175,45.2,203,45.2,.024,1.38,.72],
  [233,44.5,211,41.9,.024,1.21,.30],
  [249,44.8,282,48.5,.024,1.38,.58],
  [113,42.7,165,46.6,.024,1.23,.74],
  [82,108,140,112,.024,1.18,.27],
  [164.6,75,162,105,.024,1.43,.38],
  [318,18,292,18,.024,1.62,.51],
  [284.7,167,291.39,112,.024,1.55,.47],
  [237,184,277,188,.024,1.34,.67]
];

const clamp = v => Math.min(1,Math.max(0,v));
const smooth = v => (v=clamp(v),v*v*(3-2*v));
const ramp = .65;

// Project the line against each obstacle's padded rectangle on the two
// cardinal axes and on the line's normal. This covers diagonal paths too.
function clear([x,z,u,v],data) {
  const minX=Math.min(x,u), maxX=Math.max(x,u);
  const minZ=Math.min(z,v), maxZ=Math.max(z,v);
  const dx=u-x,dz=v-z;
  for(const [cx,cz,w,d] of data.colliders){
    const halfW=w*.5+.62, halfD=d*.5+.62;
    if(cx+halfW<minX||cx-halfW>maxX||cz+halfD<minZ||cz-halfD>maxZ)continue;
    if(Math.abs(dx*(cz-z)-dz*(cx-x))<=Math.abs(dx)*halfD+Math.abs(dz)*halfW)return false;
  }
  return true;
}

function advance(r,dt,p) {
  const dx=p.x-r.x, dz=p.z-r.z;
  const d2=dx*dx+dz*dz;
  if(d2>30) r.greeted=false;
  if(d2<10 && !r.greeted) {
    r.greeting=2.5;
    r.greeted=true;
  }
  r.greeting=Math.max(0,r.greeting-dt);
  const hold=r.greeting>0 || d2<1.6;
  if(!hold)r.t=(r.t+dt)%(2*r.period);
  const t=r.t%r.period;
  const back=r.t>=r.period;
  const left=Math.max(0,r.travel-t);
  const dist=t<ramp ? t*t/(2*ramp)
    : left<ramp ? r.travel-ramp-left*left/(2*ramp) : t-ramp*.5;
  const s=dist*r.pace;
  r.x=r.x0+r.ux*(back?r.length-s:s);
  r.z=r.z0+r.uz*(back?r.length-s:s);
  if(r.z>-89&&r.z<-79&&r.x>-19&&r.x<35) {
    r.y=r.x>=19&&r.x<=34 ? .104 : Math.abs(r.x)<=10.5 ? .079 : .032;
  }else r.y=r.surface;
  r.speed=hold?0:r.pace*clamp(Math.min(t,left)/ramp);
  r.wave=r.greeting>.3 && r.greeting<2.12 && d2<21 ? 1 : 0;
  const yaw=hold && d2>.01 ? Math.atan2(-dx,-dz)
    : r.heading+Math.PI*((back?1:0)+smooth((t-r.travel-.2)/1.08));
  const diff=yaw-r.dir;
  r.dir+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-8.5*dt));
}

export function walkers(world,data) {
  const routes=lanes.filter(l=>clear(l,data)).map(([x,z,u,v,y,pace,start],i)=>{
    const length=Math.hypot(u-x,v-z);
    const heading=Math.atan2(x-u,z-v);
    const travel=length/pace+ramp;
    return {x0:x,z0:z,x:x+(u-x)*start,z:z+(v-z)*start,y,surface:y,
      length,pace,heading,dir:heading,travel,period:travel+1.9+i%4*.37,
      ux:(u-x)/length,uz:(v-z)/length,t:travel*start,air:0,greeting:0,
      greeted:false,preferred:i%4,actor:null};
  });
  const pool=[0xb53d39,0x345891,0x84618c,0x496456].map((color,i)=>{
    const a=world.actor(color);
    a.root.scale.setScalar([.953,1.025,.985,1.034][i]);
    // World shadows are cached. Use only the moving contact shadow for walkers.
    a.root.traverse(mesh=>{mesh.castShadow=false});
    a.pose(null,0,false);
    return {a,route:null};
  });
  const camera=world.camera;
  const local=camera.position.clone(),inverse=camera.quaternion.clone();
  const visible=[];
  return function update(dt,player) {
    visible.length=0;
    inverse.copy(camera.quaternion).invert();
    const slope=Math.tan(camera.fov*Math.PI/360);
    for(const r of routes) {
      advance(r,dt,player);
      r.range=(camera.position.x-r.x)**2+(camera.position.z-r.z)**2;
      if(r.range>54*54)continue;
      if(player.seated&&r.range<3.1*3.1)continue;
      local.set(r.x,r.y+.9,r.z).sub(camera.position).applyQuaternion(inverse);
      if(local.z>1 || Math.abs(local.y)>1.4-local.z*slope ||
         Math.abs(local.x)>1.3-local.z*slope*camera.aspect)continue;
      visible.push(r);
    }
    if(visible.length>pool.length) {
      // A small priority margin avoids flicker when distances are nearly tied.
      visible.sort((a,b)=>a.range-(a.actor?120:0)-b.range+(b.actor?120:0));
      visible.length=pool.length;
    }
    for(const slot of pool) {
      if(slot.route && !visible.includes(slot.route)) {
        slot.a.pose(null,0,false);
        slot.route.actor=null;
        slot.route=null;
      }
    }
    for(const r of visible) {
      if(!r.actor) {
        const slot=pool[r.preferred].route?pool.find(s=>!s.route):pool[r.preferred];
        slot.route=r;
        r.actor=slot.a;
      }
      r.actor.pose(r,dt,true);
    }
  };
}
