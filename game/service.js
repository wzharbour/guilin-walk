// 20 Hz car following, traffic lights and bus service. No rendering or I/O.
// The public game and model/schedule.mjs both integrate this exact timetable.
export function roadway(data, timetable=null){
  const {min,max,sqrt,abs}=Math;
  const cars=[];
  const cycle=32,controllers=[-489.5,-219,-85,284];
  const crossings=[],buses=[];
  const dwell=7.2;
  const smooth=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
  const stage=controllers.map(()=>({}));
  // Only the off-campus approach is a dispatch point. Movement in view,
  // service stops and actual delays are continuous across schedule boundaries.
  const hz=20,limitTicks=8*cycle*hz;
  let simTime=0,tick=null,blend=1;
  let key;
  function vehicle(mesh,x,z,mode){
    const bus=mode==='cityBus',coach=mode==='coach',large=bus||coach;
    const side=Math.sign(x);
    const car={mesh,x,z,side,bus,coach,large,spin:0,
      half:large?6.09:2.355,rate:bus?8.74:coach?9.72:abs(x)>3?8.3:10.66,
      v:0,brake:false,theta:x<0?Math.PI:0,wait:0,open:0,leaving:0,served:null,
      stops:bus?data.stops.filter(([u])=>side*u>0).map(([,v])=>v+2.315*side):null};
    cars.push(car);if(bus)buses.push(car)
  }
  function ready(){
    // A GLB reader is free to return meshes in any order.
    cars.sort((a,b)=>a.x-b.x||a.z-b.z);
    key=JSON.stringify([controllers,data.stops,cars.map(c=>[c.x,c.z,c.rate])]);
    // There is no overtaking. Keep the same car ahead when the lane wraps.
    for(const c of cars){
      c.v=c.rate;c.prevZ=c.z;
      c.from=c.side>0?470:-770;
      c.interval=hz*cycle*(c.large?8:abs(c.x)>3?7:6);
      c.slot=(c.interval-Math.round((c.from-c.z)*c.side/1240*c.interval))%c.interval;
      c.live=true;
      let near=Infinity;
      for(const other of cars){
        if(c===other||abs(other.x-c.x)>.07)continue;
        const gap=((c.z-other.z)*c.side+1240)%1240;
        if(gap<near){near=gap;c.ahead=other}
      }
    }
  }
  function signal(center,out={}){
    const phase=simTime+(center===-85?0:center<0?9:17),t=phase%cycle;
    out.turn=Math.floor(phase/cycle);out.t=t;out.walk=t>=16&&t<30;out.car=t<12?2:t<14.6?1:0;
    out.left=out.walk?30-t:t<16?16-t:cycle+16-t;return out
  }
  // A speed envelope to the leader, stop line and any crossing pedestrians.
  // It remains conservative at low frame rates and does not teleport queues.
  function allowedBy(c,o,free){
    if(!o||o.y>(c.large?3.76:2.15)||o.flying&&o.y>(c.large?3.73:1.97)||
       abs(c.x-o.x)>(o.mode==='bike'?2.64:2.188)+(c.large?.32:0))return free;
    const g=(c.z-o.z)*c.side;
    return g>0&&g<54?min(free,max(0,g-c.half-(o.mode==='bike'?2.228:1.586))):free
  }
  function dispatch(c){
    // Check the actual queue, even when players temporarily block a lane.
    let leader=null,distance=Infinity;
    for(const other of cars){
      if(!other.live||other===c||abs(other.x-c.x)>.07)continue;
      const gap=(c.from-other.z)*c.side;
      if(gap<distance){distance=gap;leader=other}
    }
    if(leader&&distance<c.half+leader.half+5)return;
    c.ahead=leader;c.live=true;c.z=c.prevZ=c.from;
    c.v=c.rate;c.brake=false;c.wait=c.open=c.leaving=c.spin=0;c.served=null
  }
  function trafficStep(dt,p,peers){
    const scheduled=tick!==null;
    simTime=scheduled?tick/hz:simTime+dt;
    for(let i=0;i<controllers.length;i++)signal(controllers[i],stage[i]);
    for(const c of cars){
      if(!c.live){
        if((tick-c.slot)%c.interval!==0)continue;
        dispatch(c);if(!c.live)continue
      }
      c.prevZ=c.z;
      let free=Infinity;
      if(c.ahead?.live){
        const gap=(c.z-c.ahead.z)*c.side;
        if(!scheduled||gap>=0)free=(scheduled?gap:(gap+1240)%1240)-c.half-c.ahead.half-2.2
      }
      const brake=c.large?2.35:3.78;
      for(let i=0;i<controllers.length;i++){
        const ctr=controllers[i],q=stage[i],stop=ctr===-85?10.36:15.545;
        const g=(c.z-ctr)*c.side-stop-c.half;
        if(g<-.001||g>54||q.car===2)continue;
        if(q.car===1&&g<c.v*c.v/(2*brake)+.28)continue;
        free=min(free,max(0,g))
      }
      if(c.bus){
        c.leaving=max(0,c.leaving-dt);
        if(c.served!==null&&abs(c.z-c.served)>14)c.served=null;
        if(c.wait>0){
          c.wait=max(0,c.wait-dt);free=0;
          c.open=min(smooth((dwell-c.wait-.28)/.72),smooth((c.wait-.48)/.78));
          if(!c.wait)c.leaving=2.2
        }else for(const station of c.stops){
          if(station===c.served)continue;
          const gap=(c.z-station)*c.side;
          if(gap<-.001||gap>62)continue;
          free=min(free,max(0,gap));
          if(gap<.025&&c.v<.24){
            c.z=station;c.served=station;c.wait=dwell;free=0;break
          }
        }
      }
      free=allowedBy(c,p,free);
      if(peers?.size)for(const q of peers.values())free=allowedBy(c,q,free);
      if(p&&abs(c.z+85)<58)for(const r of crossings)if(abs(r.x)<10.4)free=allowedBy(c,r,free);
      const target=min(c.rate,sqrt(2*brake*max(0,free)),max(0,free)*2.91);
      c.brake=target<c.v-.28||target<.35;
      c.v+=max(-(c.large?3.92:5.15)*dt,min((c.large?1.63:2.56)*dt,target-c.v));
      const step=free<.00001?0:min(c.v*dt,max(0,free));
      c.v=dt>0?step/dt:c.v;c.z-=c.side*step;
      c.spin=(c.spin+step/(c.large?.464:.327))%(Math.PI*2);
      if(c.z< -770||c.z>470){
        if(scheduled)c.live=false;
        else {c.z+=1240*c.side;c.prevZ=c.z}
      }
    }
  }
  function restore(goal){
    if(!timetable||timetable.key!==key)return false;
    const {stride,rows}=timetable;
    // Replay at least one tick to rebuild the previous pose, brake lights
    // and door opening without storing those transient render attributes.
    tick=Math.floor((goal-1)/stride)*stride;
    for(let i=0;i<cars.length;i++){
      const c=cars[i],sample=rows[i][(tick%c.interval)/stride];
      c.live=!!sample;c.wait=c.open=c.leaving=0;c.served=null;c.ahead=null;
      if(!sample)continue;
      [c.z,c.v,c.wait=0,c.leaving=0,c.served=null]=sample;
      c.prevZ=c.z;
      c.spin=(abs(c.z-c.from)/(c.large?.464:.327))%(Math.PI*2)
    }
    for(const c of cars)if(c.live){
      let nearest=Infinity;
      for(const other of cars)if(other.live&&other.x===c.x){
        const gap=(c.z-other.z)*c.side;
        if(gap>0&&gap<nearest){nearest=gap;c.ahead=other}
      }
    }
    return true
  }
  function advanceTime(dt,p,s,peers,now=performance.now()){
    if(!Number.isFinite(s.epoch)&&tick===null){
      for(let left=min(.15,dt);left>.000001;){
        const step=min(.035,left);trafficStep(step,p,peers);left-=step
      }
      return
    }
    const exact=Number.isFinite(s.epoch)?(s.epoch+now)*hz*.001:tick+blend+dt*hz;
    const goal=Math.floor(exact);
    if(tick===null||goal-tick>hz*2||tick-goal>hz){
      // Recreate the same arrivals on late join or resume without exchanging
      // per-frame traffic packets. Every dispatched run starts out of view.
      if(!restore(goal)){
        tick=goal-limitTicks;
        for(const c of cars){c.live=false;c.wait=c.open=c.leaving=0}
      }
      while(tick<goal){tick++;trafficStep(1/hz,null,null)}
    }
    while(tick<goal){tick++;trafficStep(1/hz,p,peers)}
    blend=max(0,min(1,exact-tick))
  }
  return {vehicle,ready,advanceTime,signal,cars,buses,crossings,dwell,controllers,hz,
    get key(){return key},get time(){return simTime},get blend(){return blend}}
}
