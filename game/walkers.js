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
  [-42,-83.8,-23.8,-83.8,.024,1.34,.28],
  [-21.8,-86.6,-35,-86.6,.024,1.62,.52],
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
  [237,184,277,188,.024,1.34,.67],
  // Near the restaurants, dormitory entrance and net-covered bicycle lane.
  [-454.37,22.17,-454.37,-38.4,.079,1.295,.361,'case'],
  [-455.78,-32,-455.78,9,.079,1.158,.544,'phone'],
  [-453.22,-36.3,-453.22,-3.9,.079,1.446,.68],
  [-444.976,-43.61,-444.976,-65,.079,1.307,.389],
  [-474,-40,-450,-40,.079,1.223,.43,'phone'],
  // The deck, sports lawn and pollarded avenue.
  [-54.539,-90.4,-54.539,-101.44,.086,1.172,.384,'phone'],
  [-308.524,-49.8,-308.524,-63,.079,1.273,.18],
  [-280,-72.5,-319,-72.5,.079,1.269,.52,'case']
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
  const d2=dx*dx+dz*dz+(r.y-p.y)**2;
  if(d2>30) r.greeted=false;
  if(d2<10 && !r.greeted) {
    r.greeting=1.87+(r.index%3)*.22;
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
  const close=hold&&d2<21, idle=Math.max(0,t-r.travel);
  const activity=r.prop?'wave':['talk','salute','wave','point'][r.index%4];
  const strength=close?smooth(Math.min(r.greeting/.42,(1.85+r.index%3*.22-r.greeting)/.41)):
    smooth(Math.min(idle/.45,(r.period-t)/.48));
  r.wave=close&&activity==='wave'&&strength>.25?1:0;
  r.gesture=close?activity:['watch','stretch','point','talk','salute'][r.index%5];
  r.emphasis=strength;
  if(!close&&r.prop==='case')r.gesture='watch';
  if(!close&&r.prop==='phone'){
    // Glance at a phone every few strides, then look up before turning.
    const u=(r.t+1.93*r.index)%11.4;
    r.gesture='phone';
    r.emphasis=smooth(Math.min((u-1)/.71,(6.3-u)/.86,left/.83,(t-.5)/.9));
  }
  r.glance=close?0:Math.sin(r.t*.81+r.index)*(.16+.42*strength);
  r.nod=(r.gesture==='watch'?-.43:r.gesture==='stretch'?.27:.095*Math.sin(r.t*4.5))*strength;
  if(r.gesture==='phone'){r.nod=-.39*r.emphasis;r.glance=-.17*r.emphasis}
  if(close)r.nod-=Math.sin(r.greeting*7.8)*.087*strength;
  const yaw=hold && d2>.01 ? Math.atan2(-dx,-dz)
    : r.heading+Math.PI*((back?1:0)+smooth((t-r.travel-.2)/1.08));
  const diff=yaw-r.dir;
  r.dir+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-8.5*dt));
}

// Walk only during the pedestrian phase. Both directions have their own
// stripe, so two people can pass without sharing a footprint. The pose
// is evaluated from the signal, never paused to greet a nearby camera.
function cross(r,q){
  const sign=r.side*(q.turn%2?-1:1);
  const u=clamp((q.t-16.82-r.lag)/12.86),a=.045;
  const fraction=(u<a?.5*u*u/a:u>1-a?1-a-.5*(1-u)**2/a:u-a*.5)/(1-a);
  r.x=sign*11.38*(1-2*fraction);r.y=Math.abs(r.x)>10.52?.046:.08;
  r.speed=22.76/12.86/(1-a)*clamp(Math.min(u,1-u)/a);
  const waiting=u===0||u===1;
  const turn=smooth((q.t-29.69)/2);
  r.dir=sign*Math.PI/2+Math.PI*turn;
  r.wave=0;r.gesture=r.index%2?'watch':'salute';
  r.emphasis=waiting?smooth(Math.min((q.t-5)*.9,(9.6-q.t)*.8)):0;
  r.glance=waiting?Math.sin(q.t*1.44+r.index)*.76:Math.sin(q.t*1.35)*.119;
  r.nod=r.emphasis*(r.index%2?-.42:.164)
}
// Board through the front opening and appear at the back opening only
// once the leaves have parted. The pickup point remains behind the curb.
function passenger(r,traffic){
  const coach=traffic.buses.find(c=>c.wait>0&&c.side===r.side&&Math.abs(c.z-r.z0)<4);
  const elapsed=coach?traffic.dwell-coach.wait:0;
  // Swap roles only on departure. The arriving rider walks back towards
  // the front of the queue and waits there for the next bus.
  if(!coach&&r.atStop)r.exit=!r.exit;
  r.atStop=!!coach;
  r.hidden=r.exit?(!coach||elapsed<1.03):!!coach&&elapsed>3.88;
  if(r.hidden)return;
  const side=r.side;
  let x,z,heading;
  if(r.exit){
    // Offset the parallel and transverse strokes so the corner is rounded
    // and the passenger is already clear of the curb when the door closes.
    const a=clamp((elapsed-1.03)/1.91), b=clamp((elapsed-2.26)/4.29);
    x=9.71+2.122*smooth(a);
    z=2.637-4.547*smooth(b);
    const dx=6*a*(1-a)*2.122/1.91, dz=-6*b*(1-b)*4.547/4.29;
    heading=b>.972?Math.PI/2*smooth((elapsed-6.43)/.73)
      :a<.1?-Math.PI/2:Math.atan2(-dx,-dz);
    r.speed=Math.hypot(dx,dz)
  }else{
    const t=clamp((elapsed-1.09)/2.79),v=smooth(t);
    x=11.832-v*2.206;z=-1.91-.728*v;
    heading=Math.PI/2-.318*smooth((elapsed-.67)/.53);
    r.speed=6*t*(1-t)*.833
  }
  r.x=side*x;r.z=r.z0+side*z;
  r.y=.054+.246*smooth((10.376-x)/.770);
  r.dir=heading+(side<0?Math.PI:0);
  r.wave=0;r.gesture='watch';
  r.emphasis=!coach?.85*smooth(Math.sin(traffic.signal(-85).t*.9+r.z0)*1.75):0;
  r.nod=-.46*r.emphasis;
  r.glance=!coach?.27*Math.sin(r.z0+r.clock):0
}
// A lap consists of two straights and two half ellipses. Reproduce the
// shorter northern arc painted on the west field instead of cutting it off.
function runner(r,dt){
  const R=r.radius,l=r.straight,h=r.northFactor;
  const top=Math.PI*R*(h+1)/2,base=Math.PI*R,L=4*l+top+base;
  r.distance=(r.distance+r.pace*dt)%L;
  let u=r.distance,x,z,dx,dz;
  if(u<2*l){x=R;z=l-u;dx=0;dz=-1}
  else if((u-=2*l)<top){
    const t=u*Math.PI/top;
    x=R*Math.cos(t);z=-l-R*h*Math.sin(t);dx=-Math.sin(t);dz=-h*Math.cos(t)
  }else if((u-=top)<2*l){x=-R;z=u-l;dx=0;dz=1}
  else{
    const t=(u-2*l)/R;
    x=-R*Math.cos(t);z=l+R*Math.sin(t);dx=Math.sin(t);dz=Math.cos(t)
  }
  r.x=r.x0+x;r.z=r.z0+z;r.dir=Math.atan2(-dx,-dz);
  r.speed=r.pace;r.nod=.019*Math.sin(r.distance*3)
}
export function walkers(world,data) {
  const routes=lanes.filter(l=>clear(l,data)).map(([x,z,u,v,y,pace,start,prop],i)=>{
    const length=Math.hypot(u-x,v-z);
    const heading=Math.atan2(x-u,z-v);
    const travel=length/pace+ramp;
    return {x0:x,z0:z,x:x+(u-x)*start,z:z+(v-z)*start,y,surface:y,
      length,pace,heading,dir:heading,travel,period:travel+1.9+i%4*.37,
      ux:(u-x)/length,uz:(v-z)/length,t:travel*start,air:0,greeting:0,
      clock:0,prop,greeted:false,preferred:i%4,index:i,actor:null};
  });
  const traffic=world.traffic;
  function add(kind,values){
    const i=routes.length;
    const r={air:0,speed:0,clock:0,wave:0,actor:null,preferred:i%4,index:i,kind,...values};
    routes.push(r);return r
  }
  for(const s of [-1,1])for(const row of [-1,1]){
    traffic.crossings.push(add('cross',{side:s,z:-85+row*6.37+.642*s,lag:s===row?.118:0}))
  }
  for(const [x,z] of data.stops||[])for(const exit of [false,true]){
    add('passenger',{side:Math.sign(x),z0:z,exit})
  }
  for(const [x0,z0,straight,radius,northFactor] of [[-239,13,42,42,.857],[339,109,25,40,1]]){
    for(let i=0;i<5;i++){
      add('runner',{x0,z0,straight,radius:radius-1.12*(i+1.5),northFactor,
        y:.09,pace:[3.44,4.33,3.97,3.24,4.71][i],distance:[25,39,135,224,312][i]})
    }
  }
  const pool=[0xb53d39,0x345891,0x84618c,0x496456,0xc47a38,0x347d7d].map((color,i)=>{
    const a=world.actor(color);
    a.root.scale.setScalar([.953,1.025,.985,1.034,.967,1.006][i]);
    // World shadows are cached. Use only the moving contact shadow for walkers.
    a.root.traverse(mesh=>{mesh.castShadow=false});
    a.pose(null,0,false);
    return {a,route:null};
  });
  const camera=world.camera;
  const local=camera.position.clone(),inverse=camera.quaternion.clone();
  const visible=[];
  const crossingClock={};
  function update(dt,player,state={}) {
    const budget=state.low?4:pool.length;
    const q=traffic.signal(-85,crossingClock);
    visible.length=0;
    inverse.copy(camera.quaternion).invert();
    const slope=Math.tan(camera.fov*Math.PI/360);
    for(const r of routes) {
      r.clock+=dt;
      if(r.kind==='cross')cross(r,q);
      else if(r.kind==='runner')runner(r,dt);
      else if(r.kind==='passenger'){
        passenger(r,traffic);if(r.hidden)continue
      }else advance(r,dt,player);
      r.range=(camera.position.x-r.x)**2+(camera.position.z-r.z)**2;
      if(r.range>54*54)continue;
      // Keep the close foreground free on an authored photo stop. Walking
      // away restores the ordinary passersby without changing their clocks.
      if(state.photoFov&&r.range<3.4*3.4)continue;
      if(player.seated&&r.range<3.1*3.1)continue;
      local.set(r.x,r.y+.9,r.z).sub(camera.position).applyQuaternion(inverse);
      if(local.z>1 || Math.abs(local.y)>1.4-local.z*slope ||
         Math.abs(local.x)>1.3-local.z*slope*camera.aspect)continue;
      visible.push(r);
    }
    if(visible.length>budget) {
      // A small priority margin avoids flicker when distances are nearly tied.
      visible.sort((a,b)=>a.range-(a.actor?120:0)-b.range+(b.actor?120:0));
      visible.length=budget;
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
  }
  update.routes=routes;return update
}
