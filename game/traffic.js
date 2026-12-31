// Road coordinates run north (-z) to south (+z). Every car, lamp and bike
// uses a linked mesh; an entire lane never incurs one draw call per driver.
import {qrMatrix} from './vendor/qr.js';
import {roadway} from './service.js';
import timetable from './timetable.js';
export function streets(T,scene,data){
  const scratch=new T.Object3D(),transform=new T.Matrix4(),pos=new T.Vector3();
  const {sin,cos,abs,min,hypot}=Math;
  const batches=[],bikes=[],lights=[];
  const service=roadway(data,timetable);
  const {cars,buses,crossings,dwell,signal,controllers}=service;
  let phase=-1;
  const mats=[0xf43f36,0xffad31,0x32ed9f];
  const signals=new T.InstancedMesh(new T.CircleGeometry(.146,13),new T.MeshBasicMaterial({side:T.DoubleSide}),64);
  const lamps=new T.InstancedMesh(new T.PlaneGeometry(.348,.09),new T.MeshBasicMaterial({color:0xff3329}),160);
  // Feathered tyre and chassis contact shadow, shared by the whole fleet.
  const pad=document.createElement('canvas');pad.width=96;pad.height=192;
  const pen=pad.getContext('2d');pen.filter='blur(6px)';pen.fillStyle='#fff';
  pen.fillRect(13,13,70,166);pen.filter='blur(2px)';pen.fillStyle='#ffffff9c';pen.fillRect(17,16,62,160);
  const shadow=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),color:0x0d1115,transparent:true,depthWrite:false,opacity:.64}),110);
  for(const obj of [signals,lamps,shadow]){
    obj.count=0;obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(obj)
  }
  function put(mesh,x,y,z,angle,dimX=1,dimY=1,rx=0){
    scratch.position.set(x,y,z);scratch.rotation.set(rx,angle,0,'YXZ');
    scratch.scale.set(dimX,dimY,1);scratch.updateMatrix();
    mesh.setMatrixAt(mesh.count++,scratch.matrix)
  }
  // All vehicle details share batches across the two directions. Canvas
  // textures are made only once. No redraws or new materials during a stop.
  const trim=[];
  function badge(w,h,count,draw){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const ctx=cv.getContext('2d');draw(ctx,w,h);
    const ink=new T.CanvasTexture(cv);ink.colorSpace=T.SRGBColorSpace;
    const m=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
      map:ink,alphaTest:.42,side:T.DoubleSide,toneMapped:false}),count);
    m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    trim.push(m);scene.add(m);return m
  }
  const door=badge(64,192,48,(g,w,h)=>{
    g.fillStyle='#101b23';g.fillRect(0,0,w,h);
    g.fillStyle='#345563';g.fillRect(4,4,56,167);
    g.fillStyle='#537c88';g.fillRect(4,4,56,41);
    g.fillStyle='#14272f';g.fillRect(3,48,58,3);
    g.fillStyle='#ffcc56';for(const y of [118,145])g.fillRect(4,y,56,4);
    g.fillStyle='#a9babc';g.fillRect(4,177,56,5)
  });
  const hub=badge(192,192,272,g=>{
    g.translate(96,96);
    const disc=(r,c)=>{g.beginPath();g.fillStyle=c;g.arc(0,0,r,0,Math.PI*2);g.fill()};
    const chrome=g.createLinearGradient(-68,-86,94,86);
    for(const [at,c] of [[0,'#6e767e'],[.17,'#e0e3df'],[.39,'#899598'],[.65,'#e2e4e2'],[1,'#65737c']])chrome.addColorStop(at,c);
    disc(95,'#4c5257');disc(92,chrome);disc(86,'#23272b');disc(69,'#474e50');
    for(let i=0;i<7;i++){
      g.rotate(2*Math.PI/7);
      g.beginPath();g.moveTo(18,-8);g.lineTo(72,-13);g.lineTo(90,0);
      g.lineTo(89,6);g.lineTo(70,0);g.lineTo(36,4);
      g.lineTo(82,21);g.lineTo(81,27);g.lineTo(19,9);
      g.closePath();g.fillStyle=chrome;g.fill();
    }
    disc(28,'#4d5559');disc(25,chrome);disc(14,'#394146');
    for(let i=0;i<5;i++){
      g.rotate(2*Math.PI/5);g.save();g.translate(19,0);disc(3.4,'#25292b');g.restore()
    }
  });
  const slate=(label,school=false)=>badge(512,80,24,(g,w,h)=>{
    g.fillStyle=school?'#194460':'#101818';g.fillRect(0,0,w,h);
    g.fillStyle=school?'#fff7d7':'#ffbf48';
    g.font='bold 62px "Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText(label,w/2,h*.54,w-18)
  });
  const north=slate('43  南浦大桥'),south=slate('43  虹漕南路江安路'),school=slate('校园专线',true);
  const blink=badge(4,4,64,g=>{g.fillStyle='#ffba2b';g.fillRect(0,0,4,4)});
  function trimVehicle(c,z,d2,high){
    const {x,theta,side,bus,coach,large}=c;
    if(bus){
      const display=side>0?north:south;
      put(display,x,2.609,z-5.99*side,theta+Math.PI,1.938,.295);
      put(display,x+1.329*side,2.335,z-1.915*side,theta+Math.PI/2,2.106,.306);
      put(display,x,2.64,z+5.982*side,theta,1.16,.207);
      // Sliding plug doors first lift away from the rubber seals. The
      // pavement-side yellow indicator flashes again just before departure.
      const u=c.open;
      for(const k of [-1,1]){
        for(const at of [-4.953,.322]){
          put(door,x+side*(1.354+.068*min(1,u*5)),1.478,
            z+side*(at+k*(.311+.465*u)),theta+Math.PI/2,.611,2.191)
        }
      }
      if((c.wait>0||c.leaving>0)&&Math.floor(service.time*2.8)%2){
        const sign=c.leaving>0||c.wait>5.91?-1:1;
        put(blink,x+side*sign,1.54,z+side*6.02,theta,.144,.16);
        put(blink,x+side*sign*1.06,.731,z-side*6.025,theta+Math.PI,.087,.18)
      }
    }else if(coach){
      put(school,x,1.65,z-side*6.018,theta+Math.PI,1.685,.283);
      put(school,x,2.656,z+side*5.943,theta,1.52,.249);
      for(const i of [-1,1])put(school,x+side*i*1.344,1.15,z,theta+i*Math.PI/2,2.64,.405)
    }
    if(d2>(high?68:39)**2)return;
    const radius=large?.464:.327,diameter=radius*1.393;
    const a=large?(coach?-3.41:-3.54):-1.447,b=large?(coach?2.965:2.736):1.413;
    for(let s=-1;s<=1;s+=2){
      scratch.rotation.set(0,theta+s*Math.PI/2,s*(c.spin+side*(z-c.z)/radius),'YXZ');
      scratch.scale.set(diameter,diameter,1);
      for(let j=0;j<2;j++){
        scratch.position.set(x+s*side*(large?1.404:1.013),.067+radius,z+side*(j?b:a));
        scratch.updateMatrix();hub.setMatrixAt(hub.count++,scratch.matrix)
      }
    }
  }
  function register(m,mode){
    m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if(mode==='motor'||mode==='cityBus'||mode==='coach'){
      batches.push(m);
      for(let i=0;i<m.count;i++){
        m.getMatrixAt(i,transform);pos.setFromMatrixPosition(transform);
        service.vehicle(m,pos.x,pos.z,mode)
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
    service.ready();updateSignals()
  }
  // Two signal pairs face the square. Share the textures and the same
  // crossing phase used by traffic and walkers, including the clearance time.
  const panels=[];
  if(data.winterStops?.includes('winterGate')){
    const plate=new T.PlaneGeometry(.486,1.274);
    for(let j=0;j<2;j++){
      const cv=document.createElement('canvas');cv.width=96;cv.height=256;
      const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;
      const material=new T.MeshBasicMaterial({map:texture,toneMapped:false});
      for(const side of [-1,1]){
        const mesh=new T.Mesh(plate,material);
        mesh.position.set(-11.094,5.342,-489.5+side*5.57+.304-j*.608);
        mesh.rotation.y=Math.PI/2;
        scene.add(mesh);
      }
      panels.push({texture,ctx:cv.getContext('2d')});
    }
  }
  let lastStreet='';
  function updateSquare(){
    if(!panels.length)return;
    const {t,walk}=signal(-489.5);
    const ticks=Math.ceil((walk?30:t>=30?48:16)-t);
    const stamp=String(walk)+ticks;
    if(stamp===lastStreet)return;
    lastStreet=stamp;
    for(const [i,{texture,ctx:c}] of panels.entries()){
      c.fillStyle='#191c20';c.fillRect(0,0,96,256);c.save();
      c.fillStyle='#302123';c.beginPath();c.arc(48,59,40,0,Math.PI*2);c.fill();
      const col=walk?'#12ffa2':'#ff203a';
      c.shadowColor=col;c.shadowBlur=11;c.strokeStyle=col;c.lineWidth=11;c.lineJoin='round';c.lineCap='round';
      c.fillStyle=col;
      if(i===0){
        c.beginPath();c.moveTo(47,33);c.lineTo(20,59);c.lineTo(47,85);c.moveTo(20,59);c.lineTo(76,59);c.stroke()
      }else{
        c.beginPath();c.arc(48,59,32,0,Math.PI*2);c.fill();
        c.font='bold 72px Consolas,monospace';c.textAlign='center';c.fillText(String(ticks).padStart(2,'0'),48,207,91)
      }
      c.restore();texture.needsUpdate=true
    }
  }
  function updateSignals(){
    updateSquare();
    signals.count=0;
    for(const {x,z,side,center} of lights){
      const {walk,car,t}=signal(center);
      for(const k of [-2.929,-6.265]){
        put(signals,x+k*side,[5.678,5.315,4.946][car],z+side*.276,side<0?Math.PI:0);
        signals.setColorAt(signals.count-1,new T.Color(mats[car]))
      }
      if(!walk||t<28.2||Math.floor(t*3.3)%2===0){
        put(signals,x-.344*side,(walk?2.389:2.737)+.045,z+.027*side,-Math.PI/2*side);
        signals.setColorAt(signals.count-1,new T.Color(mats[walk?2:0]))
      }
    }
    signals.instanceMatrix.needsUpdate=true;
    if(signals.instanceColor)signals.instanceColor.needsUpdate=true
  }
  function renderBike(b,x,y,z,a,idx){
    scratch.position.set(x,y,z);scratch.rotation.set(0,a,0);scratch.scale.set(1,1,1);scratch.updateMatrix();
    b.mesh.setMatrixAt(idx,scratch.matrix);
    b.tag.position.set(x-.334*cos(a),y+1.173,z+.334*sin(a));b.tag.rotation.set(-Math.PI/2,a,0,'YXZ')
  }
  function riding(x,y,z,yaw){return [x-.227*sin(yaw),y,z-.227*cos(yaw),yaw-Math.PI/2]}
  function update(dt,eye,p,s,peers,seeing,high=true){
    service.advanceTime(dt,p,s,peers);
    const {time,blend}=service;
    const ph=Math.floor(time*5);
    if(ph!==phase){phase=ph;updateSignals()}
    // Physics and network phase are independent of a car's draw distance.
    // A reflection pass supplies the union of camera and mirror views.
    const vehicleRange=eye.y>36?640:high?192:132;
    const range2=vehicleRange*vehicleRange;
    const motorEnabled=abs(eye.x)<vehicleRange+9;
    lamps.count=shadow.count=0;
    for(const m of trim)m.count=0;
    for(const m of batches)m.count=0;
    if(motorEnabled)for(const c of cars){
      if(!c.live)continue;
      const z=c.prevZ+(c.z-c.prevZ)*blend;
      const d2=(c.x-eye.x)**2+(z-eye.z)**2;
      if(d2>range2||seeing&&!seeing.sphere(c.x,c.large?1.83:1,c.z,c.large?6.68:3.1))continue;
      put(c.mesh,c.x,.067,z,c.theta);
      put(shadow,c.x,.085,z,0,c.large?3.65:2.716,c.large?13.64:5.284,-Math.PI/2);
      if(c.brake)for(const k of [-1,1]){
        if(c.large)put(lamps,c.x+k*1.036,1.026,z+(c.bus?6.02:5.972)*c.side,c.theta,.126,.387);
        else put(lamps,c.x+k*.513,.749,z+2.317*c.side,c.theta)
      }
      trimVehicle(c,z,d2,high)
    }
    for(const m of trim){
      m.visible=m.count>0;
      if(m.visible)m.instanceMatrix.needsUpdate=true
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
    if(abs(x)>9.78+r||y>3.78)return false;
    return cars.some(c=>c.live&&y<(c.large?3.78:1.71)&&abs(x-c.x)<(c.large?1.42:1.015)+r&&abs(z-c.z)<c.half+r)
  }
  return {register,finish,update,bikes,cars,buses,crossings,dwell,plate,scan,verify,nearby,blocked,signal}
}
