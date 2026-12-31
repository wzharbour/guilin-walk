// North stays up on both maps. The painted ground layer is shared by the
// pocket map and full spread, so moving the camera only blits a small crop.
const INK = '#124844', GOLD = '#ffad47', PAPER = '#fffae9';
const TAU = Math.PI * 2;
const WEST = -1002, EAST = 615, NORTH = -694, SOUTH = 396;
const atlasLeft = WEST - 334, atlasTop = NORTH - 135, density = 1.7;
const SKY = '#286787';
const ROTATION = .143; // the streets in the local projection are rotated 8.2° from true north
const font = (size, weight = 600) =>
  `${weight} ${size}px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif`;

function ellipse(c, x, y, rx, ry, fill, line = null, sw = 1) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = line; c.lineWidth = sw; c.stroke(); }
}
function rect(c, x, y, w, h, r, fill, line = null, sw = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = line; c.lineWidth = sw; c.stroke(); }
}
function path(c, points, color, sw = 0) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  if (sw) {
    c.strokeStyle = color;
    c.lineWidth = sw;
    c.stroke();
  } else {
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
}
function text(c, value, x, y, size, fill, halo = null, weight = 600) {
  c.font = font(size, weight);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (halo) { c.strokeStyle = halo; c.lineWidth = size * .25; c.strokeText(value, x, y); }
  c.fillStyle = fill;
  c.fillText(value, x, y);
}

function stadium(c, x, z, length, depth, vertical) {
  c.save();
  c.translate(x, z);
  if (vertical) c.rotate(Math.PI / 2);
  const track = (inset, fill, stroke, width) =>
    rect(c, -length / 2 + inset, -depth / 2 + inset,
      length - inset * 2, depth - inset * 2, depth / 2, fill, stroke, width);
  track(-1, '#fff1d4');
  track(0, '#d78465');
  for (let i = 1; i < 8; i++) track(i*1.12, null, '#ffe4c6', .32);
  track(9.055, '#91bf7b', '#fff2dd', .6);
  const pw = length - depth + 20, ph = depth - 20;
  for (let k = 0; k < 10; k += 2) {
    c.fillStyle = '#9dc983';
    c.fillRect(-pw / 2 + pw * k / 10, -ph / 2, pw / 10, ph);
  }
  rect(c, -pw / 2, -ph / 2, pw, ph, .2, null, '#f9f0cd', .5);
  ellipse(c, 0, 0, ph * .18, ph * .18, null, '#f9f0cd', .5);
  path(c, [[0, -ph / 2], [0, ph / 2]], '#f9f0cd', .5);
  for (const s of [-1, 1]) {
    const goal = s * pw / 2, edge = s * pw * .36;
    path(c, [[goal, -ph / 4], [edge, -ph / 4], [edge, ph / 4], [goal, ph / 4]], '#f9f0cd', .5);
  }
  c.restore();
}

function ring(c, pts, fill, stroke, width = .9) {
  if (!pts?.length) return;
  c.beginPath();
  for(const [x,z] of pts) c.lineTo(x,z);
  c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}

function paint(data,focus=null) {
  const atlas = document.createElement('canvas');
  atlas.width = focus?1600:(EAST - atlasLeft + 334) * density;
  atlas.height = focus?900:(SOUTH - atlasTop + 230) * density;
  const c = atlas.getContext('2d', {alpha:false});
  c.fillStyle = '#f7f1dc'; c.fillRect(0,0,atlas.width,atlas.height);
  if(focus){
    c.translate(800,450);c.scale(focus.s,focus.s);
    c.translate(-focus.mx,-focus.mz)
  }else{
    c.scale(density,density);c.translate(-atlasLeft,-atlasTop)
  }
  c.lineCap=c.lineJoin='round';
  for(let x=-1350;x<970;x+=25)path(c,[[x,-850],[x,650]],'#e8e5ce',.48);
  for(let z=-850;z<655;z+=25)path(c,[[-1350,z],[960,z]],'#e8e5ce',.48);
  const w=EAST-WEST, d=SOUTH-NORTH;
  let seed=1954;
  function random(){
    seed = (Math.imul(1664525,seed)+1013904223)>>>0;
    return seed / 4294967296;
  }
  const land = (points,col)=>ring(c,points,col,null);
  const rects=data.buildings||[], rings=(data.footprints||[]).filter(q=>Array.isArray(q?.[0])&&q.length>2);
  const bounds=rings.map(q=>{
    const xs=q.map(([x])=>x),zs=q.map(([,z])=>z);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
    return [(l+r)/2,(t+b)/2,r-l,b-t];
  });
  // The original landmarks are hand-drawn rectangles. Where the site data has
  // a surveyed outline, prefer it to the axis-aligned box enclosing it.
  const manual = rects.filter(([x,z,bw,bd])=>!bounds.some(([X,Z,W,D])=>
    Math.abs(X-x)<Math.min(8,bw*.17+1.8) && Math.abs(Z-z)<Math.min(8,bd*.17+1.8)
    && Math.abs(W-bw)<8 && Math.abs(D-bd)<8));
  rect(c,WEST+3,NORTH+5,w,d,5,'#bcb99377');
  rect(c,WEST,NORTH,w,d,5,'#e5e2ca','#afbc9f',1.5);
  c.save();
  c.beginPath();c.roundRect(WEST,NORTH,w,d,5);c.clip();
  // Muted land-use tint with no fictitious boundaries or paths.
  land([[-626,-339],[-8,-379],[-8,285],[-75,289],[-76,109],[-319,110],[-322,149],[-433,158],[-436,178],[-605,203],[-625,-190],[-449,-217],[-441,-342]],'#c3d6ab');
  land([[14,-212],[315,-194],[302,-67],[393,-50],[388,188],[14,273]],'#c5d9ad');
  (data.precincts||[]).forEach((p,i)=>ring(c,p,['#a2c887','#a5c98c','#cad2ad','#c2cfa3','#cec6a8'][i]||'#b6cca9','#96ae83',1));
  for(const p of data.ponds||[])ring(c,p,'#68aca5','#e0e7c8',2);
  for(const [x,z,w,d,a] of data.bridges||[]){
    c.save();c.translate(x,z);c.rotate(-a);
    rect(c,-w/2,-d/2,w,d,.4,'#faf1d1','#ad8657',.6);c.restore()
  }
  for(let k=0;k<650;k++){
    const x=WEST+w*random(),z=NORTH+d*random();
    ellipse(c,x,z,5+21*random(),4+10*random(),k%2?'#8fb77f21':'#f4f2bc2c');
  }
  if(data.river?.length){
    path(c,data.river,'#e6e2be',15.1);path(c,data.river,'#68aaa4',12.1);
    path(c,data.river,'#82b9ae',5);
  }
  for(const [x,z,bw,bd] of manual)rect(c,x-bw/2-1.7,z-bd/2-1.7,bw+3.4,bd+3.4,1.5,'#e4e0c6');
  for(const pts of rings)ring(c,pts,'#e4e0c6','#e4e0c6',3.2);
  // Draw connecting streets as continuous ribbons, including the oblique
  // sections of Qinzhou South Road and Guanshengyuan Road.
  const links=(data.ways||[]).filter(([r,pts])=>Number.isFinite(r)&&pts?.length>1);
  for(const edge of [true,false]){
    for(const [x,z,rw,rd] of data.roads||[]){
      const d=edge?.72:0;
      rect(c,x-rw*.5-d,z-rd*.5-d,rw+2*d,rd+2*d,.45,edge?'#a3b190':'#fff6e1');
    }
    for(const [size,pts] of links){
      path(c,pts,edge?'#a8b995':size>=10?'#f4e0b7':'#fdf4da',Math.max(2.2,size)+(edge?1.6:0));
    }
  }
  for(const [size,pts] of links)if(size>=10){
    c.setLineDash([4.6,3.8]);path(c,pts,'#fff9ef',1.2);c.setLineDash([]);
  }
  for(const [x,from,to] of data.boundaryWalls||[])path(c,[[x,from],[x,to]],'#a98469',1.17);
  for(const shop of data.shopfronts||[]){
    const [x,z]=shop.front;
    rect(c,x-shop.depth,z-shop.width/2,shop.depth,shop.width-.25,.17,'#c58458','#faf4e0',.7);
    path(c,[[x,z-shop.width*.44],[x,z+shop.width*.44]],'#964127',1.8)
  }
  for(const x of [-427,-392])for(const z of [62,91]){
    rect(c,x-16.5,z-11.5,33,23,.3,'#8da798');
    rect(c,x-14,z-7.5,28,15,.4,'#719f8c','#fbf1d4',.66);
    path(c,[[x,z-7.5],[x,z+7.5]],'#fbf1d4',.61);
    ellipse(c,x,z,2.2,2.2,null,'#fbf1d4',.57);
    for(const k of [-1,1])rect(c,x+11*k-3,z-2.5,6,5,.1,'#c87a61','#f6dac4',.55);
  }
  for(const offset of [-6.37,6.37])for(let k=-11;k<=11;k++)rect(c,k*.91-.26,-87.3+offset,.52,4.6,0,'#fffef1');
  for(const zz of [-96,-74])rect(c,-20.5,zz-4,3.3,8,.35,'#aa795d','#fff1d6',.8);
  for(const [a,b] of data.canal?.spans||[]){
    path(c,[[26,a],[26,b]],'#d8c4ac',14.2);
    path(c,[[26,a],[26,b]],'#539391',11.9)
  }
  for(const z of [-85,87.5])rect(c,19,z-7.9,14,15.8,.28,'#dfd4b8','#9a846f',.64);
  stadium(c,-239,13,168,84,true);
  stadium(c,339,109,130,80,true);
  rect(c,-195.6,-9,6.9,44,1,'#58918d','#f5ead5',1);
  rect(c,-197,2,9,22,.5,'#e2dcc6','#496e74',.6);
  if(data.greatLawn)ring(c,data.greatLawn,'#ccb689','#dfd8af',.74);
  for(const [x,z,a,w] of Object.values(data.lawn||{})){
    const dx=Math.cos(a)*w*.5,dz=-Math.sin(a)*w*.5;
    path(c,[[x-dx,z-dz],[x+dx,z+dz]],'#fbf1d5',2)
  }
  const lake=data.lake||[];
  if(lake.length){
    ring(c,lake,'#63aea6','#f6eed2',2.7);
    c.save();c.clip();
    ring(c,lake,'#57a7a2','#80c4b2',5.4);
    for(let i=0;i<105;i++){
      const x=172+random()*112,z=-70+random()*111;
      path(c,[[x,z],[x+2+random()*3,z]],'#b5dfc8',.74);
    }
    c.restore();
  }
  rect(c,206,8,4,26,.19,'#f6d3a3','#99603d',.75);
  for(let y=9;y<34;y+=1.5)path(c,[[206,y],[210,y]],'#ba8f65',.36);
  ellipse(c,208,0,9.5,9.5,'#bed687','#f1e2b5',1.12);
  // Each tree is read from the same placement list as the model.
  const greens=['#70a173','#76a971','#93b865','#73a383','#81ae72','#7da764'];
  for(const [x,z] of data.trees||[]){
    const r=2.4+1.12*random();
    ellipse(c,x+r*.26,z+r*.41,r,r*.9,'#487a5145');
    ellipse(c,x,z,r,r,greens[Math.floor(random()*greens.length)]);
    ellipse(c,x-.26*r,z-.30*r,r*.62,r*.57,'#dfef9e5c');
  }
  for(const pts of rings){
    c.save();c.translate(1.72,2.26);ring(c,pts,'#71573e65');c.restore();
    ring(c,pts,random()<.5?'#cb8768':'#c78366','#ffeed2',1.05);
    c.save();c.clip();c.translate(-1.39,-1.83);
    ring(c,pts,'#e8aa7b','#f5c599',.74);c.restore();
  }
  for(const [x,z,bw,bd] of manual){
    const l=x-bw/2,r=x+bw/2,t=z-bd/2,b=z+bd/2;
    rect(c,l+1.3,t+2.1,bw,bd,.45,'#74554155');
    rect(c,l,t,bw,bd,.32,'#bc7157');
    const e=Math.min(bw,bd)*.34;
    const ridge=bw>bd?[[l+e,z],[r-e,z]]:[[x,t+e],[x,b-e]];
    const [a,v]=ridge;
    path(c,bw>bd?[[l,t],[r,t],v,a]:[[l,t],[l,b],v,a],random()>.48?'#e7986e':'#e6a379');
    path(c,bw>bd?[[l,b],[l,t],a]:[[l,t],[r,t],a],'#f1b185');
    path(c,bw>bd?[[r,b],[r,t],v]:[[l,b],[r,b],v],'#ae634e');
    path(c,ridge,'#f9c195',.65);
    rect(c,l,t,bw,bd,.32,null,'#fff1d4',.89);
  }
  // Walkable deck outlines and the same ledges used by the physics step.
  for(const [x,z,w,d,h,a=0] of data.decks||[]){
    c.save();c.translate(x,z);c.rotate(-a);rect(c,-w/2,-d/2,w,d,.35,'#c89864','#f3d6a5',.78);c.restore()
  }
  for(const {x,z,w,d} of data.scrambles||[]){
    rect(c,x-w/2,z-d/2,w,d,1.43,'#99694a','#fcdfb1',1);
    path(c,[[x-w*.39,z+1],[x-w*.12,z-1.7],[x+w*.3,z+1]],'#f8db9a',1.32)
  }
  for(const x of [-82.9,-77.1])path(c,[[x,-420],[x,-502]],'#655e4f',1.38);
  for(const [x,z] of [[-59,-520],[-146,-542],[-107,-548],[135,-305],[284,-329],[451,-302]]){
    ring(c,Array.from({length:6},(_,i)=>[x+4.56*Math.cos(i*TAU/6),z+4.56*Math.sin(i*TAU/6)]),'#816051','#ead2ac',1.08)
  }
  c.restore();
  return atlas;
}

function compass(c,x,y,size) {
  c.save();c.translate(x,y);c.scale(size,size);
  ellipse(c,0,0,27,27,'#fffbe9ec','#3b685a8c',1.3);
  c.rotate(ROTATION);
  path(c,[[0,-21],[9,4],[0,0],[-9,4]],INK);
  path(c,[[0,19],[9,-3],[0,1],[-9,-3]],'#d68754');
  c.translate(0,-40);c.rotate(-ROTATION);text(c,'N',0,0,22,INK,PAPER,800);
  c.restore();
}

function stopIcon(c,x,y,size){
  c.save();c.translate(x,y);c.scale(size,size);
  rect(c,-14,-14,28,28,6,'#336482',PAPER,2);
  rect(c,-8,-10,16,18,3,'#faf5df');
  rect(c,-6,-6,12,7,1,'#336482');
  for(const dx of [-4.8,4.8]){
    ellipse(c,dx,4,1.42,1.42,'#336482');
    rect(c,dx-1.6,6,3.2,4,1,PAPER);
  }
  c.restore();
}

function pointIcon(c,x,y,active=false,r=9){
  ellipse(c,x,y,r+3,r+3,'#f8f3de',SKY,1.75);
  ellipse(c,x,y,r,r,active?GOLD:SKY);
  if(active)ellipse(c,x,y,r+7,r+7,null,SKY,2);
}
function mapKey(c,scale,section){
  compass(c,1497,111,1.25);
  c.save();
  // Frame and key stay outside the projected area so no streets are hidden.
  if(section){
    const w=188+section.length*26;
    rect(c,34,36,w,62,20,'#fffbeafa','#b4bea2',1.4);
    text(c,'冬日街拍　/　'+section,34+w/2,67,25,INK,null,700)
  }else{
  const legend=[[211,'集章点'],[264,'地标'],[317,'公交站']];
  rect(c,29,177,161,176,23,'#fffbeaef','#b4bea2',1.6);
  badge(c,67,211,1,false,false,true);
  pointIcon(c,67,264,false,11);
  stopIcon(c,67,317,1.2);
  for(const [y,s]of legend)text(c,s,134,y,23,INK);
  }
  const length=scale>7?10:scale>3?25:scale>1.8?50:100;
  const left=48,end=left+length*scale;
  path(c,[[left,806],[left,817],[end,817],[end,806]],INK,3);
  path(c,[[(left+end)/2,811],[(left+end)/2,817]],INK,3);
  text(c,length+' 米',(left+end)/2,787,22,INK,PAPER);
  rect(c,1245,859,336,34,9,'#fffbe8f3');
  c.font='500 21px Arial,sans-serif';c.fillStyle='#274e49';
  c.textAlign='right';c.textBaseline='middle';c.fillText('© OpenStreetMap contributors',1562,876);
  c.restore();
}
function heading(c, x, y, yaw, mini) {
  c.save();
  c.translate(x, y);
  c.rotate(-yaw);
  if (mini) {
    const cone = c.createRadialGradient(0, 0, 4, 0, 0, 89);
    cone.addColorStop(0, '#ff9e1c9c');
    cone.addColorStop(1, '#ffbf3200');
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 89, -2.16, -.98);
    c.fillStyle = cone;
    c.fill();
  }
  const shape = [[0, -21], [14, 15], [0, 9], [-14, 15], [0, -21]];
  path(c, shape, PAPER, 10);
  path(c, shape, INK, 5);
  path(c, shape, GOLD);
  c.restore();
}

function badge(c, x, y, n, active, done, mini) {
  const r = mini ? 18 : 23;
  ellipse(c, x, y + 2, r + 2, r + 2, '#153e3440');
  if (active) ellipse(c, x, y, r + 6, r + 6, null, INK, 2.6);
  ellipse(c, x, y, r, r, active ? GOLD : INK, PAPER, mini ? 3.2 : 4);
  text(c, String(n), x, y + 1, mini ? 22 : 26, active ? INK : PAPER, null, 800);
  if (done) {
    const sx = x + r * .70, sy = y - r * .77;
    ellipse(c, sx, sy, 10, 10, '#fdd477', INK, 2.2);
    path(c, [[sx - 4.8, sy], [sx - 1.2, sy + 3], [sx + 4.4, sy - 3.5]], INK, 2.7);
  }
}

// Keep all seven task labels clickable. Shift nearby labels using leader
// lines instead of moving the actual map points or hiding a location.
function arrange(c,anchors,blocked,softPoints){
  const boxes=[{l:22,t:160,r:193,b:366},{l:1430,t:26,r:1562,b:176},{l:1238,t:856,r:1594,b:897}];
  const collides=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;
  const around=(p,r)=>({l:p.x-r,r:p.x+r,t:p.y-r,b:p.y+r});
  const avoid=blocked.map(p=>around(p,28));
  const centers=anchors.map(p=>around(p,24));
  const extras=softPoints.map(p=>around(p,13));
  const pins=anchors.map((p,index)=>{
    c.font=font(26,700);
    const tw=c.measureText(p.name).width+27;
    const pref=['canteen','track','archives','theatre'].includes(p.id)?-1:1;
    let best={cost:Infinity};
    for(const dy of [0,-67,67,-84,84,-126,126,-185,185])for(const dx of [0,-67,67,-125,125,-198,198]){
      const d=Math.hypot(dx,dy);
      if(d>best.cost)continue;
      for(const side of [pref,-pref]){
        const x=p.x+dx,y=p.y+dy;
        const l=side===1?x-30:x-26-tw;
        const r=side===1?x+26+tw:x+30;
        const b={l,r,t:y-34,b:y+31};
        if(l<22||r>1578||b.t<22||b.b>878)continue;
        let cost=d+Number(side!==pref)*9;
        if(p.id==='theatre'&&dx<0)cost+=110;
        if(p.id==='gate'&&dx>0)cost+=95;
        if(p.id==='eastgate'&&dx<0)cost+=95;
        cost+=1800*boxes.filter(q=>collides(b,q)).length;
        cost+=900*centers.filter((q,i)=>i!==index&&collides(b,q)).length;
        cost+=480*avoid.filter(q=>collides(b,q)).length;
        cost+=52*extras.filter(q=>collides(b,q)).length;
        if(cost<best.cost)best={x,y,b,side,tw,cost};
      }
    }
    boxes.push(best.b);
    return {...p,...best,atX:p.x,atY:p.y};
  });
  const clear=b=>![...boxes,...avoid,...extras].some(q=>collides(b,q));
  return {pins,clear,reserve:b=>boxes.push(b)};
}

export function makeMap(data) {
  const atlas=paint(data);
  // One high-resolution crop at a time. On small screens the captions are
  // offset by the same decluttering pass as the main landmark pins.
  const photoIds=data.winterStops||[];
  const districts=new Map();
  for(const p of data.pois||[])if(p.winter){
    if(!districts.has(p.winter))districts.set(p.winter,[]);
    districts.get(p.winter).push(p)
  }
  const sections=[...districts.keys()];
  let crop=null;
  function detail(name){
    if(crop?.name===name)return crop;
    const items=districts.get(name);
    const xs=items.map(p=>p.x),zs=items.map(p=>p.z);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
    const s=Math.min(11.2,871/(r-l||1),532/(b-t||1));
    crop={name,mx:(l+r)/2,mz:(b+t)/2,s};
    crop.layer=paint(data,crop);
    return crop
  }
  return function draw(canvas,player,peers,collected,target,mini=false,wide=false,group=null,allChapters=false){
    const c=canvas.getContext('2d');
    const width=mini?380:1600,height=mini?380:900;
    const sx=canvas.width/width,sy=canvas.height/height;
    const choice=!mini&&data.pois.find(p=>p.id===target);
    const garden=choice?.park,chapter=choice?.winter;
    const focus=chapter&&!allChapters?detail(chapter):null;
    const eastPark=garden==='kangjian';
    const mx=mini?player.x:focus?focus.mx:chapter?-171:garden?(eastPark?293:-103):wide?(WEST+EAST)/2:-130;
    const mz=mini?player.z:focus?focus.mz:chapter?-249:garden?(eastPark?-318:-516):wide?(NORTH+SOUTH)/2:-72;
    const s=mini?1.87:focus?focus.s:chapter?1.247:garden?(eastPark?2.287:2.93):wide?.755:.978;
    const X=x=>(x-mx)*s+width/2;
    const Y=z=>(z-mz)*s+height/2;
    const hits=[];
    const add=(p,b)=>hits.push({id:p.id,x:p.x*sx,y:p.y*sy,r:(p.poi?18:34)*Math.min(sx,sy),
      left:b.l*sx,right:b.r*sx,top:b.t*sy,bottom:b.b*sy});
    c.save();
    c.setTransform(sx,0,0,sy,0,0);
    c.lineCap=c.lineJoin='round';c.imageSmoothingEnabled=true;
    if(focus)c.drawImage(focus.layer,0,0);
    else c.drawImage(atlas,(mx-width/(2*s)-atlasLeft)*density,(mz-height/(2*s)-atlasTop)*density,
      width*density/s,height*density/s,0,0,width,height);
    const others=peers.map(p=>({x:X(p.x),y:Y(p.z),color:p.color}));
    const me={x:X(player.x),y:Y(player.z)};
    const mapPoint=(p,i)=>({id:p.id,name:p.name,x:X(p.x),y:Y(p.z),n:i+1,active:p.id===target,done:collected.has(p.id)});
    const anchors=garden||chapter?[]:data.sites.map(mapPoint);
    const extras=(data.pois||[]).filter(p=>{
      if(garden)return p.park===garden;
      if(chapter)return !!p.winter&&(focus?p.winter===chapter:
        p.winter===chapter?p.id===target:districts.get(p.winter)[0].id===p.id);
      if(p.winter)return p.id===target;
      return mini||!p.park||p.id===p.park
    }).filter(p=>!p.storefront||p.id===target||!mini&&group?.has(p.id)).map((p,i)=>{
      const pt={...mapPoint(p,i),poi:true,photo:p.photo,category:p.category};
      if(chapter){
        pt.name=focus?String(photoIds.indexOf(p.id)+1).padStart(2,'0')+'　'+p.name.split(' · ').at(-1)
          :String(sections.indexOf(p.winter)+1).padStart(2,'0')+'　'+p.winter;
      }
      // The two arrival views face the gate from across the avenue. On the
      // overview mark the physical entrance instead of the viewpoint.
      if(!mini&&p.id==='gate')pt.x=X(-19);
      if(!mini&&p.id==='eastgate')pt.x=X(19);
      return pt;
    }).filter(p=>p.active||mini&&!p.photo||!mini&&p.x>12&&p.x<1588&&p.y>12&&p.y<888&&(!p.photo||group?.has(p.id)));

    const stops=[];
    for(const [x,z]of data.stops||[]){
      const px=X(x),py=Y(z);
      if(stops.some(q=>Math.hypot(q.x-px,q.y-py)<28))continue;
      stops.push({x:px,y:py});
    }
    if(mini){
      let occupiedNorth=false;
      for(const p of stops)if(Math.hypot(p.x-190,p.y-190)<164)stopIcon(c,p.x,p.y,1.12);
      for(const p of [...extras,...anchors].sort((a,b)=>Number(a.active)-Number(b.active))){
        const u=p.x-190,v=p.y-190,d=Math.hypot(u,v);
        if(d>159){
          if(!p.active)continue;
          c.save();c.translate(190,190);c.rotate(Math.atan2(v,u)+Math.PI/2);
          const arrow=[[0,-181],[15,-151],[0,-157],[-15,-151],[0,-181]];
          path(c,arrow,PAPER,8);path(c,arrow,INK,4);path(c,arrow,GOLD);
          c.restore();
          if(v/d<-.90)occupiedNorth=true;
        }else if(d>39){
          if(p.y<78&&Math.abs(u)<63)occupiedNorth=true;
          if(p.poi){
            if(!p.active&&p.id==='bus')continue;
            pointIcon(c,p.x,p.y,p.active,10);
          }
          else badge(c,p.x,p.y,p.n,p.active,p.done,true);
        }else if(p.active)ellipse(c,190,190,28,28,null,GOLD,4);
      }
      text(c,'N',213,occupiedNorth?83:29,28,INK,PAPER,800);
    }else{
      mapKey(c,s,chapter&&(focus?chapter:'六段总览'));
      const primary=extras.filter(p=>p.active);
      const passive=extras.filter(p=>!p.active);
      const groupPins=passive.filter(p=>group?.has(p.id)&&!p.photo);
      const anchorPins=group?.size&&!anchors.some(p=>p.active)?[]:anchors;
      const othersTiny=anchorPins.length?[]:anchors;
      const feature=garden||chapter?passive:[...(groupPins.length<=8?groupPins:[]),...passive.filter(p=>(p.id==='guilin'||p.id==='kangjian')&&!groupPins.includes(p))];
      const dots=passive.filter(p=>!feature.includes(p));
      const {pins,clear,reserve}=arrange(c,[...primary,...anchorPins,...feature],
        chapter?[me,...others,{x:1350,y:795},{x:1435,y:795},{x:1528,y:795}]:[me,...others],[...dots,...stops]);
      for(const p of othersTiny){
        badge(c,p.x,p.y,p.n,false,p.done,true);
        add(p,{l:p.x-16,r:p.x+16,t:p.y-16,b:p.y+16})
      }
      for(const p of stops)stopIcon(c,p.x,p.y,.96);
      function print(label,x,z,size,ink,angle=0,panel=false){
        const px=X(x),py=Y(z),a=(size*label.length+12)/2,b=size*.73;
        const w=Math.abs(a*Math.cos(angle))+Math.abs(b*Math.sin(angle));
        const h=Math.abs(a*Math.sin(angle))+Math.abs(b*Math.cos(angle));
        const region={l:px-w,r:px+w,t:py-h,b:py+h};
        if(!clear(region))return;
        reserve(region);c.save();c.translate(px,py);c.rotate(angle);
        if(panel)rect(c,-a-9,-b-2,a*2+18,b*2+4,b,'#edf4d9ed','#8aab8a',1.46);
        text(c,label,0,1,size,ink,panel?null:PAPER,700);c.restore();
      }
      print('西 部',-367,-232,27,INK,0,true);
      print('东 部',212,112,27,INK,0,true);
      print('冠生园路',315,-198,22,'#735d43',.014);
      print('钦州南路',-357,319,22,'#735d43',-.119);
      print('虹漕南路',-624,-41,22,'#735d43',1.54);
      if(garden){
        print(eastPark?'康 健 园':'桂 林 公 园',eastPark?292:-80,eastPark?-458:-643,33,'#275948',0,true);
        print(eastPark?'康 健 路':'漕 宝 路',eastPark?143:-188,eastPark?-443:-600,21,'#735d43',eastPark?-.032:-.374)
      }
      if(wide&&!chapter){
        if(!garden)print('桂花林',-87,-583,21,'#416747');
        print('市委党校',-833,-46,23,'#71513e',0,true);
        print('上师大新村',-148,184,22,'#71513e',0,true);
        print('创业园',-510,265,21,'#71513e',0,true)
      }
      for(const z of [23,244,-287]){
        const px=X(0),py=Y(z),region={l:px-16,r:px+16,t:py-47,b:py+47};
        if(!clear(region))continue;
        for(let k=0;k<3;k++)text(c,'桂林路'[k],px,py+(k-1)*27,23,'#735d43',PAPER);
        reserve(region);break;
      }
      for(const [x,z,,,name] of data.buildings||[]){
        if(!['图书馆','第三教学楼','音乐厅','教苑楼','南大楼','第六教学楼'].includes(name))continue;
        print(name,x,z,21,'#78513f');
      }
      for(const p of dots){
        if(p.id==='bus'){
          const stop=stops.find(stop=>Math.hypot(stop.x-p.x,stop.y-p.y)<18);
          if(stop){p.x=stop.x;p.y=stop.y;continue}
        }
        if(!group?.size||group.has(p.id))pointIcon(c,p.x,p.y,false,8);
        else ellipse(c,p.x,p.y,4.5,4.5,'#38637ad4',PAPER,1.3);
      }
      for(const p of pins){
        if(p.atX!==p.x||p.atY!==p.y){
          path(c,[[p.atX,p.atY],[p.x,p.y]],PAPER,8);
          path(c,[[p.atX,p.atY],[p.x,p.y]],p.poi?SKY:INK,3);
          ellipse(c,p.atX,p.atY,6,6,p.poi?SKY:INK,PAPER,2);
        }
        const left=p.side===1?p.x-5:p.x-p.tw-24;
        rect(c,left,p.y-18,p.tw+29,43,19,'#725a3b42');
        rect(c,left,p.y-22,p.tw+29,43,19,p.active?'#ffdfa1':PAPER,p.poi?SKY:INK,2);
        text(c,p.name,p.x+p.side*(25+p.tw/2),p.y+1,26,INK,null,700);
        if(p.poi)pointIcon(c,p.x,p.y,p.active,14);
        else badge(c,p.x,p.y,p.n,p.active,p.done,false);
        add(p,p.b);
      }
      for(const p of dots)add(p,{l:p.x-18,r:p.x+18,t:p.y-18,b:p.y+18});
    }
    for(const p of others){
      const color='#'+((Number(p.color)>>>0)&0xffffff).toString(16).padStart(6,'0');
      ellipse(c,p.x,p.y,11.5,11.5,color,PAPER,4);
      ellipse(c,p.x,p.y,14,14,null,INK,2);
    }
    heading(c,me.x,me.y,player.yaw,mini);
    c.restore();
    return hits;
  };
}
