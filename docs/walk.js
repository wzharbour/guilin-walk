/* 活动街具。结构、碰撞和朝向来自同一个 Blender 导出文件。
   整个校区只有两张小画布，走近时按秒或换页绘制，无逐帧贴图上传。 */
import * as T from 'three';
const tau=2*Math.PI;
const ink=(color,options={})=>new T.MeshBasicMaterial({color,toneMapped:false,...options});
function face(scene,name,x,y,z,yaw){
  const node=new T.Group();node.name=name;
  node.position.set(x,y,z);node.rotation.y=yaw;scene.add(node);return node
}
function panel(w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
  const mat=ink(0xffffff,{map:tex});
  return {ctx:el.getContext('2d'),mat,change(){tex.needsUpdate=true}}
}
function clock(scene,[x,y,z,a]){
  const faces=[a,a+Math.PI].map(yaw=>face(scene,'草坪钟面',x,y,z,yaw));
  const hands=[];
  for(const [span,width,base,col] of [[.281,.036,.054,0x283432],[.391,.023,.061,0x213033],[.451,.011,.09,0xb33929]]){
    const geo=new T.ShapeGeometry(new T.Shape([
      [-width*.44,-base],[width*.44,-base],[width*.5,span*.69],[0,span],[-width*.5,span*.69]
    ].map(p=>new T.Vector2(...p))));
    const mat=ink(col);
    hands.push(faces.map(root=>{
      const arm=new T.Mesh(geo,mat);arm.position.z=.211+hands.length*.004;
      arm.name='指针';root.add(arm);return arm
    }))
  }
  let last=-1;
  return eye=>{
    const seen=faces[0].position.distanceToSquared(eye)<96**2;
    for(const f of faces)f.visible=seen;
    if(!seen)return;
    const sec=Math.floor(Date.now()*.001);
    if(sec===last)return;
    last=sec;
    const date=new Date(sec*1000),s=date.getSeconds()/60,m=(date.getMinutes()+s)/60;
    const phase=[(date.getHours()%12+m)/12,m,s];
    hands.forEach((pair,i)=>{for(const hand of pair)hand.rotation.z=-tau*phase[i]})
  }
}

// Three original backlit campus posters. School entrance, athletics and a keyboard.
function poster(c,i){
  const swatches=[
    ['#640e27','#b62132','#f76338','#ffd59b','上海师范大学','厚德博学　求是笃行','SHANGHAI  NORMAL  UNIVERSITY'],
    ['#062b41','#007476','#2fbb8d','#ddf99c','西操场见','沿学思西路，去踢一场球','XUHUI    /    SPORTS'],
    ['#231647','#4c397f','#d37864','#ffdfab','树下的钢琴','香樟苑前，等你来弹','XUHUI    /    PIANO']
  ];
  const [black,middle,light,gold,title,subtitle,kicker]=swatches[i];
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const arc=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()};
  const line=(col,w,...points)=>{
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
  };
  function type(str,col,x,y,size,weight=600){
    c.font=weight+' '+size+'px "STKaiti","KaiTi","Microsoft YaHei","PingFang SC",sans-serif';
    c.fillStyle=col;c.fillText(str,x,y)
  }
  const g=c.createLinearGradient(0,25,775,741);
  g.addColorStop(0,black);g.addColorStop(.56,middle);g.addColorStop(1,light);
  rect(g,0,0,960,640);
  arc(765,129,241,'rgba(255,203,141,.058)');
  arc(765,129,162,'rgba(255,222,167,.085)');
  arc(765,129,69,gold);
  for(let k=0;k<3;k++){
    const y=420+k*41;
    c.beginPath();c.moveTo(0,y);
    c.bezierCurveTo(401,y+183,638,y-174,960,y-85);
    c.lineTo(960,640);c.lineTo(0,640);c.closePath();
    c.fillStyle=[light,middle,black][k];c.fill()
  }
  c.font='600 21px Arial,sans-serif';c.fillStyle=gold;c.fillText(kicker,61,73);
  rect(gold,62,99,61,5);
  type(title,'#fff5d8',56,233,i===0?94:99,700);
  type(subtitle,gold,63,315,44);
  if(i===0){
    const stone='#f7cc8e';
    rect(stone,298,419,604,23);
    rect(stone,304,435,144,136);rect(stone,754,435,142,136);
    for(const x of [313,762])for(let col=0;col<8;col++)for(let row=0;row<8;row++){
      const u=x+col*16,v=444+row*15;
      c.beginPath();c.moveTo(u,v);c.lineTo(u+7,v+14);c.lineTo(u+14,v);
      c.fillStyle=middle;c.fill()
    }
    for(const x of [448,483,702,737])rect(stone,x,435,17,136);
    rect(stone,457,440,286,18);rect(stone,486,491,226,6);
    rect('#f1b770',290,572,620,6);
    for(let k=0;k<6;k++){
      const x=507+k*31.32;
      rect(black,x,460,29,28);
      type('上海师范大学'[k],gold,x+3,483,23)
    }
  }else if(i===1){
    c.save();c.translate(709,494);c.rotate(-.36);
    for(let k=0;k<6;k++){
      c.strokeStyle=gold;c.lineWidth=3;c.beginPath();c.roundRect(-328-k*18,-75-k*18,648+k*36,148+k*36,74+k*18);c.stroke()
    }
    c.restore();
    arc(680,469,97,'#fff7da');arc(679,468,35,middle);
    for(let k=0;k<5;k++){
      const a=k*tau/5,b=Math.sin(a),d=Math.cos(a);
      line(middle,5,[679,469],[679+78*b,469+78*d]);arc(679+78*b,469+78*d,17,middle)
    }
  }else{
    c.save();c.translate(368,470);c.rotate(-.12);
    for(let n=0;n<14;n++)rect('#fff5d8',n*39,0,36,137);
    for(let n=0;n<13;n++)if(![2,6].includes(n%7))rect(black,n*39+28,-1,19,80);
    c.restore();
    for(let j=0;j<4;j++)arc(535+89*j,356-42*j,9-j,gold)
  }
  for(let j=0;j<3;j++)rect(i===j?gold:'#875d54',62+j*49,570,37,5);
  for(let j=0;j<640;j+=4)rect('rgba(3,7,9,.30)',0,j,960,1);
  for(let j=0;j<960;j+=4)rect('rgba(3,8,9,.15)',j,0,1,640)
}
function board(scene,[x,y,z,a,w,h]){
  const display=panel(960,640);
  const root=face(scene,'校园讯息',x,y,z,a);
  root.add(new T.Mesh(new T.PlaneGeometry(w,h),display.mat));
  let previous=-1;
  return (eye,t)=>{
    root.visible=root.position.distanceToSquared(eye)<157**2;
    if(!root.visible)return;
    const frame=Math.floor(Math.max(t,0)/9)%3;
    if(frame!==previous){previous=frame;poster(display.ctx,frame);display.change()}
  }
}
function crossings(scene,locations,traffic){
  const display=panel(128,416),c=display.ctx;
  const geom=new T.PlaneGeometry(.409,1.329);
  const roots=locations.map(a=>{
    const root=face(scene,'过街倒计时',...a);root.add(new T.Mesh(geom,display.mat));return root
  });
  let previous=0;
  function person(y,walk,on){
    c.lineWidth=12;c.lineCap='round';c.strokeStyle=c.fillStyle=on?(walk?'#48ffb0':'#ff2939'):'#213036';
    c.beginPath();c.arc(64,y+23,12,0,tau);c.fill();
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(64,y+46);c.lineTo(64+s*17,y+(walk?49+s*10:53));
      c.lineTo(64+s*(walk?31:19),y+(walk?64+s*15:79));c.stroke();
      c.beginPath();c.moveTo(64,y+77);c.lineTo(64+s*(walk?26:9),y+117);c.stroke()
    }
    c.fillRect(53,y+37,22,44)
  }
  return eye=>{
    if(!roots.length)return;
    const near=roots[0].position.distanceToSquared(eye)<128**2;
    for(const r of roots)r.visible=near;
    if(!near)return;
    const {left,walk}=traffic.signal(-85),value=Math.ceil(left)*(walk?1:-1);
    if(value===previous)return;
    previous=value;c.fillStyle='#101416';c.fillRect(0,0,128,416);
    person(5,false,!walk);person(278,true,walk);
    c.fillStyle=walk?'#65ffbe':'#ff4149';
    c.font='bold 92px monospace';c.textAlign='center';c.fillText(String(Math.abs(value)).padStart(2,'0'),64,239);
    display.change()
  }
}
function lanes(scene,locations){
  const panel=new T.BoxGeometry(.475,.702,.032),trim=new T.BoxGeometry(.477,.036,.037);
  const glass=ink(0x53bcba,{transparent:true,opacity:.51,depthWrite:false}),edge=ink(0x237d7e);
  const gates=locations.map(([x,z,a])=>{
    const root=face(scene,'蓝棚门禁',x,0,z,a);
    const pairs=[-1,1].map(s=>{
      const blade=new T.Group();blade.position.set(s*.496,.73,0);root.add(blade);
      const pane=new T.Mesh(panel,glass);pane.position.x=-s*.238;blade.add(pane);
      const band=new T.Mesh(trim,edge);band.position.set(-s*.238,.089,0);blade.add(band);
      return blade
    });
    const cos=Math.cos(a),sin=Math.sin(a);
    function closeTo(p){
      if(!p||p.y>2.3)return false;
      const u=p.x-x,v=p.z-z;
      return Math.abs(u*cos-v*sin)<.674&&Math.abs(u*sin+v*cos)<3.015
    }
    return {root,pairs,closeTo,opened:0,wait:0}
  });
  return (eye,dt,p,peers)=>{
    for(const g of gates){
      g.root.visible=g.root.position.distanceToSquared(eye)<97**2;
      if(!g.root.visible)continue;
      let open=g.closeTo(p);
      if(!open&&peers?.size)for(const o of peers.values())if(g.closeTo(o)){open=true;break}
      g.wait=open?.48:Math.max(0,g.wait-dt);
      const target=g.wait>0?1:0;
      if(g.opened===target)continue;
      // Retract into the stainless-steel pedestal, clear of both travel directions.
      g.opened=dt>0?T.MathUtils.damp(g.opened,target,open?20:8,dt):target;
      if(Math.abs(g.opened-target)<.001)g.opened=target;
      for(const blade of g.pairs)blade.scale.x=1-.997*g.opened
    }
  }
}
export function installStreet(scene,data,traffic){
  const dial=data.yardClock&&clock(scene,data.yardClock);
  const display=data.campusScreen&&board(scene,data.campusScreen);
  const signal=crossings(scene,data.pedestrianHeads||[],traffic);
  const open=lanes(scene,data.turnstiles||[]);
  return (t,dt,eye,p,peers)=>{dial?.(eye);display?.(eye,t);signal(eye);open(eye,dt,p,peers)}
}
