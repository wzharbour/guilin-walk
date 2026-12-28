// Road coordinates run north (-z) to south (+z). Every car, lamp and bike
// uses a linked mesh; an entire lane never incurs one draw call per driver.
import {qrMatrix} from './vendor/qr.js';
export function streets(T,scene,data){
  const scratch=new T.Object3D(),transform=new T.Matrix4(),pos=new T.Vector3();
  const {sin,cos,abs,max,min,hypot,sqrt}=Math;
  const cars=[],batches=[],bikes=[],lights=[];
  const cycle=26,controllers=[-219,-85,284];
  let localTime=0,simTime=0,phase=-1,motorEnabled=true,previous=null,period=-1;
  const mats=[0xf43f36,0xffad31,0x32ed9f];
  const signals=new T.InstancedMesh(new T.CircleGeometry(.146,13),new T.MeshBasicMaterial({side:T.DoubleSide}),64);
  const lamps=new T.InstancedMesh(new T.PlaneGeometry(.348,.09),new T.MeshBasicMaterial({color:0xff3329}),128);
  const shadow=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x161d23,transparent:true,depthWrite:false,opacity:.46}),110);
  for(const obj of [signals,lamps,shadow]){
    obj.count=0;obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(obj)
  }
  function put(mesh,x,y,z,angle,dimX=1,dimY=1,rx=0){
    scratch.position.set(x,y,z);scratch.rotation.set(rx,angle,0,'YXZ');
    scratch.scale.set(dimX,dimY,1);scratch.updateMatrix();
    mesh.setMatrixAt(mesh.count++,scratch.matrix)
  }
  function register(m,mode){
    m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if(mode==='motor'){
      batches.push(m);
      for(let i=0;i<m.count;i++){
        m.getMatrixAt(i,transform);pos.setFromMatrixPosition(transform);
        cars.push({mesh:m,x:pos.x,z:pos.z,side:Math.sign(pos.x),rate:abs(pos.x)>3?8.3:10.66,
          v:0,brake:false,theta:pos.x<0?Math.PI:0,delay:0})
      }
    }else if(mode==='rental'){
      for(let i=0;i<m.count;i++){
        m.getMatrixAt(i,transform);pos.setFromMatrixPosition(transform);
        const bike={id:i,x:pos.x,z:pos.z,mesh:m,t:pos.x<0?Math.PI:0,y:.068};
        bike.home={x:bike.x,z:bike.z,t:bike.t,y:bike.y};
        bike.code='SHNU-WALK / BIKE / '+String(1001+i);
        bikes.push(bike)
      }
    }
  }
  function plate(bike){
    const cv=document.createElement('canvas'),a=qrMatrix(bike.code),g=cv.getContext('2d');
    cv.width=cv.height=(a.length+8)*8;
    g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#102e2d';
    a.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(+row[i])g.fillRect((i+4)*8,(j+4)*8,8,8)});
    return cv
  }
  // Read a close-up of the actual handlebar card. Check its modules against
  // the assigned game identifier before offering to unlock.
  function verify(bike,cv){
    const a=qrMatrix(bike.code),w=cv.width;
    if(w!==cv.height||w!==(a.length+8)*8)return false;
    const px=cv.getContext('2d').getImageData(0,0,w,w).data;
    for(let j=0;j<a.length;j++)for(let i=0;i<a.length;i++){
      const k=((j*8+36)*w+i*8+36)*4;
      if((px[k+1]<124)!==!!+a[j][i])return false
    }
    return true
  }
  function scan(b){
    const cv=document.createElement('canvas'),src=b.tag.material.map.image;
    cv.width=src.width;cv.height=src.height;cv.getContext('2d',{willReadFrequently:true}).drawImage(src,0,0);return cv
  }
  const physicalCodes=new T.Group();scene.add(physicalCodes);
  const remote=new Map();
  function finish(){
    for(const bike of bikes){
      const im=new T.CanvasTexture(plate(bike));im.colorSpace=T.SRGBColorSpace;
      const mesh=new T.Mesh(new T.PlaneGeometry(.136,.136),new T.MeshBasicMaterial({map:im,side:T.DoubleSide}));
      physicalCodes.add(mesh);bike.tag=mesh
    }
    for(const [x,z,side] of (data.signals||[])){
      const center=controllers.find(c=>abs(z-c)<20);
      if(center==null)continue;
      lights.push({x,z,side,center})
    }
    // There is no overtaking. Keep the same car ahead when the lane wraps.
    for(const c of cars){
      c.origin=c.z;c.v=c.rate;
      let near=Infinity;
      for(const other of cars){
        if(c===other||abs(other.x-c.x)>.07)continue;
        const gap=((c.z-other.z)*c.side+1240)%1240;
        if(gap<near){near=gap;c.ahead=other}
      }
    }
    updateSignals()
  }
  function signal(center){
    const t=(simTime+(center===-85?0:center<0?9:17))%cycle;
    const walk=t>=16&&t<24;
    return {walk,t,car:t<12?2:t<14.6?1:0,left:walk?24-t:t<16?16-t:cycle+16-t}
  }
  function updateSignals(){
    signals.count=0;
    for(const {x,z,side,center} of lights){
      const {walk,car,t}=signal(center);
      for(const k of [-2.929,-6.265]){
        put(signals,x+k*side,[5.678,5.315,4.946][car],z+side*.276,side<0?Math.PI:0);
        signals.setColorAt(signals.count-1,new T.Color(mats[car]))
      }
      if(!walk||t<22.2||Math.floor(t*3.3)%2===0){
        put(signals,x-.344*side,(walk?2.389:2.737)+.045,z+.027*side,-Math.PI/2*side);
        signals.setColorAt(signals.count-1,new T.Color(mats[walk?2:0]))
      }
    }
    signals.instanceMatrix.needsUpdate=true;
    if(signals.instanceColor)signals.instanceColor.needsUpdate=true
  }
  // A speed envelope to the leader, stop line and any crossing pedestrians.
  // It remains conservative at low frame rates and does not teleport queues.
  function trafficStep(dt,p,peers){
    simTime+=dt;
    const stages=controllers.map(signal);
    for(const c of cars){
      let free=c.ahead?((c.z-c.ahead.z)*c.side+1240)%1240-6.91:Infinity;
      for(let i=0;i<controllers.length;i++){
        const ctr=controllers[i],q=stages[i],stop=ctr===-85?12.72:17.9;
        const g=(c.z-ctr)*c.side-stop;
        if(g<-.001||g>54||q.car===2)continue;
        if(q.car===1&&g<c.v*c.v/8.42+.25)continue;
        free=min(free,max(0,g))
      }
      function yieldTo(o){
        if(!o||o.y>2.15||o.flying&&o.y>1.97||abs(c.x-o.x)>(o.mode==='bike'?2.64:2.188))return;
        const g=(c.z-o.z)*c.side;if(g>0&&g<43)free=min(free,max(0,g-(o.mode==='bike'?4.583:3.941)))
      }
      yieldTo(p);if(peers?.size)for(const o of peers.values())yieldTo(o);
      const target=min(c.rate,sqrt(2*3.78*max(0,free)),max(0,free)*2.91);
      c.brake=target<c.v-.28||target<.35;
      c.v+=max(-5.15*dt,min(2.56*dt,target-c.v));
      const step=min(c.v*dt,max(0,free));
      c.v=dt>0?step/dt:c.v;c.z-=c.side*step;
      if(c.z< -770)c.z+=1240;if(c.z>470)c.z-=1240
    }
  }
  function renderBike(b,x,y,z,a,idx){
    scratch.position.set(x,y,z);scratch.rotation.set(0,a,0);scratch.scale.set(1,1,1);scratch.updateMatrix();
    b.mesh.setMatrixAt(idx,scratch.matrix);
    b.tag.position.set(x-.334*cos(a),y+1.173,z+.334*sin(a));b.tag.rotation.set(-Math.PI/2,a,0,'YXZ')
  }
  function riding(x,y,z,yaw){return [x-.227*sin(yaw),y,z-.227*cos(yaw),yaw-Math.PI/2]}
  function update(dt,eye,p,s,peers,seeing,high=true){
    localTime+=dt;
    const synced=Number.isFinite(s.epoch),stamp=synced?(s.epoch+performance.now())*.001:0;
    let left=min(.15,dt);
    if(synced){
      // Reproduce the server's current traffic phase including waiting queues.
      // Do not move a visible car back to its origin at a period boundary.
      const duration=cycle*8,series=Math.floor(stamp/duration);
      if(previous==null||stamp-previous>1.45||stamp-previous<-.8||
        (period!==series&&abs(eye.x)>320&&eye.y<35)){
        for(const c of cars){c.z=c.origin;c.v=c.rate;c.brake=false}
        simTime=0;period=series;left=stamp%duration;
        while(left>.1){trafficStep(.1,null,null);left-=.1}
        previous=stamp
      }else{
        left=max(0,stamp-previous);previous=max(previous,stamp)
      }
    }else previous=null;
    while(left>.000001){const step=min(.035,left);trafficStep(step,p,peers);left-=step}
    const ph=Math.floor(simTime*5);
    if(ph!==phase){phase=ph;updateSignals()}
    // Physics and network phase are independent of a car's draw distance.
    // A reflection pass supplies the union of camera and mirror views.
    const vehicleRange=eye.y>36?640:high?192:132;
    const range2=vehicleRange*vehicleRange;
    motorEnabled=abs(eye.x)<vehicleRange+9;
    lamps.count=shadow.count=0;
    for(const m of batches)m.count=0;
    if(motorEnabled)for(const c of cars){
      if((c.x-eye.x)**2+(c.z-eye.z)**2>range2||seeing&&!seeing.sphere(c.x,1,c.z,3.1))continue;
      put(c.mesh,c.x,.067,c.z,c.theta);
      put(shadow,c.x,.085,c.z,0,2.056,4.38,-Math.PI/2);
      if(c.brake)for(const k of [-1,1])put(lamps,c.x+k*.513,.749,c.z+2.303*c.side,c.theta)
    }
    for(const m of batches){
      m.visible=m.count>0;
      if(m.count)m.instanceMatrix.needsUpdate=true
    }
    if(bikes.length){
      const rental=bikes[0].mesh;
      rental.count=0;
      const bikeRange=eye.y>35?235:high?83:57;
      for(const b of bikes){
        const local=s.ride===b;
        let obs=null;
        if(!local&&peers?.size)for(const o of peers.values())if(o.mode==='bike'&&o.bike===b.id){obs=o;break}
        let x=b.x,y=b.y,z=b.z,a=b.t;
        if(local||obs){
          const rider=local?p:obs;
          [x,y,z,a]=riding(rider.x,rider.y,rider.z,rider.dir)
        }
        b.busy=!!obs;
        const d2=(x-eye.x)**2+(z-eye.z)**2;
        b.tag.visible=d2<144;
        if(d2>bikeRange*bikeRange||seeing&&!seeing.sphere(x,y+.64,z,1.74))continue;
        renderBike(b,x,y,z,a,rental.count++);
        if(d2<7056)put(shadow,x,y+.03,z,a,1.514,.213,-Math.PI/2)
      }
      rental.visible=rental.count>0;
      if(rental.count)rental.instanceMatrix.needsUpdate=true
    }
    shadow.instanceMatrix.needsUpdate=lamps.instanceMatrix.needsUpdate=true;
  }
  function nearby(p){
    let best=null,d=4.89;
    for(const b of bikes){const z=hypot(b.x-p.x,b.z-p.z);if(z<d&&!b.busy){d=z;best=b}}
    return best
  }
  function blocked(x,z,y,r){
    if(abs(x)>8.66||y>1.71)return false;
    return cars.some(c=>abs(x-c.x)<1.015+r&&abs(z-c.z)<2.355+r)
  }
  return {register,finish,update,bikes,cars,plate,scan,verify,nearby,blocked,signal}
}
