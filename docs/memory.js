import * as T from 'three';
// Letterpress corridor plaques and freshly written chalk diagrams are generated locally.
// Their proportions come from the framed surfaces exported with the model.
function drawBoard(kind,title,w,h){
 const board=!['study','directory','history'].includes(kind),c=document.createElement('canvas');
 c.width=1536;c.height=Math.round(c.width*h/w);
 const g=c.getContext('2d'),height=c.height;
 let seed=45;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 let cream=board?'#fff6dc':'#4f3b29',ochre=board?'#f1d180':'#874c2e',blue=board?'#99d4db':'#32594f';
 const paint=(txt,x,y,size,ink=cream,center=false,formal=false)=>{
   g.font=(formal?'bold ':'')+size+'px '+(formal?'"STZhongsong","Songti SC",SimSun,serif':'KaiTi,STKaiti,"Kaiti SC",SimSun,serif');
   g.textAlign=center?'center':'left';g.textBaseline='middle';g.fillStyle=ink;g.fillText(txt,x,y);
 };
 const line=(a,b,u,v,c=cream,s=3)=>{g.strokeStyle=c;g.lineWidth=s;g.beginPath();g.moveTo(a,b);g.lineTo(u,v);g.stroke()};
 const circle=(u,v,r,c=cream,s=3)=>{g.strokeStyle=c;g.lineWidth=s;g.beginPath();g.arc(u,v,r,0,Math.PI*2);g.stroke()};
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const paper=board?'#214b40':'#f1e1bc';
 box(0,0,1536,height,paper);
 const grad=g.createLinearGradient(0,0,0,height);
 grad.addColorStop(0,board?'#f4ebcd16':'#72563118');grad.addColorStop(.63,'#f1eac108');grad.addColorStop(1,'#1618182a');g.fillStyle=grad;g.fillRect(0,0,1536,height);
 for(let j=0;j<44000;j++){
   const a=rnd()*1536,b=rnd()*height;
   box(a,b,rnd()*6+1,rnd()*1.8+1,rnd()>.5?'#e7e1bf10':'#1d181216');
 }
 if(board){
   for(let j=0;j<167;j++){
     const a=rnd()*1470,b=rnd()*height;
     line(a,b,a+57*rnd()+20,b+rnd()*34-12,'#d8dfbc09',rnd()*24+2)
   }
   if(kind==='motto'){
     paint('红 楼 第 一 课　 /　 校 训',72,45,31,ochre);
     paint('第 一 教 学 大 楼',1190,45,31,blue);
     line(72,height*.478,1464,height*.478,'#ecdc9590',2);
     paint('窗前灯火，案上书声。',768,height*.712,47,blue,true);
   }else{
     paint(title,60,64,54,ochre);
     line(60,112,515,112,ochre,2);
     paint('上 海 师 范 大 学',1198,49,32,blue);
     if(kind==='waves'){
       paint('振幅、频率与音色',64,178,48);
       paint('y  =  A sin (ωt ＋ φ)',64,258,47,ochre);
       paint('观察波形随时间的变化',64,334,35,blue);
       line(732,238,1470,238);line(765,356,765,89);paint('t',1473,269,33);
       for(let i=0;i<682;i++)line(777+i,238-98*Math.sin(i*.023),778+i,238-98*Math.sin((i+1)*.023),blue,4);
     }else if(kind==='planet'){
       paint('黄赤交角与四季',64,166,49);paint('自转与公转',67,243,42,blue);paint('春分　夏至　秋分　冬至',67,321,34,ochre);
       circle(1088,246,57,ochre,8);g.strokeStyle=cream;g.lineWidth=2;g.beginPath();g.ellipse(1088,246,316,106,-.08,0,Math.PI*2);g.stroke();
       for(let i=0;i<4;i++){
         const a=i*Math.PI/2,u=1088+Math.cos(a)*316,v=246+Math.sin(a)*106-24*Math.cos(a);
         circle(u,v,24,blue,4);line(u-15,v+36,u+15,v-36)
       }
     }else if(kind==='language'){
       paint('窗外的梧桐又落了几片叶子。',68,181,52);
       paint('主语',150,284,39,blue);paint('谓语',433,284,39,blue);paint('宾语',642,284,39,blue);
       line(70,229,362,229);line(400,229,543,229);line(568,229,735,229);
       line(877,120,877,357,ochre,2);paint('课堂札记',951,165,40,ochre);paint('用一句话写下窗外的秋天。',951,247,36);paint('留意动词的选择。',950,317,33,blue);
     }else if(kind==='historyLesson'){
       paint('1955　第一教学大楼建成',69,179,47);paint('1956　东西两端增建阶梯教室',69,268,44,blue);
       paint('一座红楼，几代师大学生的课堂。',69,355,35,ochre);
       campusDrawing(g,925,125,526,233,cream);
     }else{
       paint('直角三角形',62,185,48);paint('a² ＋ b² ＝ c²',62,279,53,blue);
       paint('试用面积证明',62,357,34,ochre);
       line(884,113,884,337);line(884,337,1330,337);line(884,113,1330,337,blue);
       line(884,317,904,317);line(904,317,904,337);
       paint('a',837,228,41);paint('b',1083,367,39);paint('c',1131,192,39,blue);
     }
   }
 }else if(kind==='history'){
   paint('红 楼 记 事',71,83,65,ochre,false,true);line(71,145,1458,145,ochre,4);
   campusDrawing(g,745,178,703,height-222,cream);
   const m=(height-186)/3;
   for(const [j,[year,txt]] of [['1954','上海师范专科学校成立'],['1955','第一教学大楼建成'],['1956','增建四间阶梯教室']].entries()){
     paint(year,73,193+m*(j+.29),43,ochre,false,true);paint(txt,236,192+m*(j+.29),37);
   }
 }else if(kind==='directory'){
   paint('一 教 导 览',75,84,61,blue,false,true);
   line(72,145,1456,145,blue,4);
   for(let i=0;i<3;i++){
     const lineY=221+i*124;
     paint(['中央门厅','东侧楼梯','东西两翼'][i],78,lineY,48,ochre,false,true);
     paint(['正前方是 101 教室　进门后沿中间过道前行','沿右侧楼梯上楼　二楼南侧是观景阳台','沿拱廊步行　两侧教室开放参观'][i],367,lineY,43);
   }
 }else{
   paint(title,768,height*.206,84,blue,true,true);
   line(166,height*.325,1370,height*.325,ochre,5);
   campusDrawing(g,180,height*.359,1176,height*.417,cream);
   paint('上海师范大学　·　徐汇',768,height*.902,47,ochre,true)
 }
 if(board)for(let j=0;j<36000;j++)box(rnd()*1536,rnd()*height,rnd()*3+.81,rnd()*2+.42,'#15392f28');
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return tex;
}
function campusDrawing(g,x,y,w,h,ink){
 g.save();g.translate(x,y);g.scale(w/600,h/260);g.lineWidth=2.15;g.strokeStyle=ink;g.fillStyle=ink;
 function path(a){g.beginPath();for(const [x,y] of a)g.lineTo(x,y);g.stroke()}
 for(const [xx,y0,w,stories] of [[48,96,196,4],[356,96,196,4],[238,52,124,5]]){
   g.strokeRect(xx,y0,w,176*(stories/5));
   path([[xx-13,y0],[xx+14,y0-24],[xx+w-14,y0-24],[xx+w+13,y0],[xx-13,y0]]);
   for(let j=0;j<stories;j++)for(let i=0;i<(stories===4?7:4);i++){
     const x0=xx+13+i*27,y1=y0+11+j*35;
     g.strokeRect(x0,y1,16,19);path([[x0+8,y1],[x0+8,y1+19]])
   }
 }
 path([[18,236],[580,236]]);g.restore()
}
// All of the classroom clocks share one dial. Keep the hands in Shanghai time,
// including for visitors playing from a different time zone.
function analogClocks(scene,points){
 const face=document.createElement('canvas');
 face.width=face.height=256;
 const ctx=face.getContext('2d'),texture=new T.CanvasTexture(face);
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const dial=new T.CircleGeometry(.232,48),mat=new T.MeshBasicMaterial({map:texture});
 const items=points.map(xyz=>{
   const m=new T.Mesh(dial,mat);m.position.set(...xyz);scene.add(m);return m
 });
 ctx.translate(128,128);
 function hand(value,len,width,ink,base=8){
   ctx.save();ctx.rotate(value*Math.PI*2);
   ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();
   ctx.moveTo(0,base);ctx.lineTo(0,-len);ctx.stroke();ctx.restore()
 }
 let last=-1;
 return (near,eye,night)=>{
   let visible=false;
   for(const m of items){
     m.visible=near&&m.position.distanceToSquared(eye)<18*18&&Math.abs(m.position.y-eye.y)<4;
     visible||=m.visible
   }
   if(!visible)return;
   mat.color.setRGB(.94-night*.17,.921-night*.208,.866-night*.27);
   const now=Math.floor(Date.now()/1000)+8*3600;
   if(last===now)return;
   last=now;ctx.fillStyle='#fff7dc';ctx.fillRect(-128,-128,256,256);
   for(let j=0;j<60;j++)hand(j/60,118,j%5===0?5:1.95,'#40332b',j%5===0?-101:-113);
   ctx.font='bold 23px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#38241e';
   for(let i=1;i<=12;i++)ctx.fillText(i,84*Math.sin(Math.PI*i/6),-84*Math.cos(Math.PI*i/6)+1.5);
   hand(now%43200/43200,59,10,'#271c19');hand(now%3600/3600,93,6,'#271c19');
   hand(now%60/60,108,2.5,'#af311f',24);
   ctx.fillStyle='#a3321e';ctx.beginPath();ctx.arc(0,0,6,0,Math.PI*2);ctx.fill();texture.needsUpdate=true;
 }
}
export function decorate(scene,data,seeing){
 const clocks=analogClocks(scene,data.clocks);
 const tex=new Map(),cards=[],empty=new T.Vector3(),rot=new T.Matrix4(),tmp=new T.Matrix4();
 const shared=new T.PlaneGeometry(1,1);
 for(const [kind,x,y,z,w,h,ang,title] of data.artwork){
   const k=kind+title+Math.round(10*w/h);
   if(!tex.has(k))tex.set(k,new T.MeshBasicMaterial({map:drawBoard(kind,title,w,h),polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1}));
   const m=new T.Mesh(shared,tex.get(k));m.scale.set(w,h,1);m.position.set(x,y,z);m.rotation.y=ang;
   scene.add(m);cards.push(m)
 }
 const fittings=[];
 function register(m,mode){
   const matrices=Array.from({length:m.count},(_,i)=>{m.getMatrixAt(i,tmp);return tmp.clone()});
   m.frustumCulled=false;
   m.geometry.computeBoundingSphere();
   const sphere=m.geometry.boundingSphere;
   const blocks=matrices.map(a=>{
     const origin=sphere.center.clone().applyMatrix4(a);
     return {a,origin,radius:sphere.radius*a.getMaxScaleOnAxis()+.17}
   });
   const box=new T.Box3();
   for(const {origin,radius} of blocks)box.expandByPoint(origin);
   box.expandByScalar(sphere.radius+1);
   fittings.push({m,blocks,mode,box});m.instanceMatrix.setUsage(T.DynamicDrawUsage);
 }
 const update=(t,camera,s,night,high)=>{
   const eye=camera.position,stage=eye.y<28&&Math.abs(eye.x+222)<155&&Math.abs(eye.z+96)<88;
   clocks(stage,eye,night);
   for(const m of cards)m.visible=stage&&m.position.distanceToSquared(eye)<27**2;
   for(const mat of tex.values())mat.color.setRGB(.935-night*.17,.913-night*.247,.859-night*.31);
   for(const {m,blocks,mode,box} of fittings){
     const street=mode==='street'||mode==='parked'||mode==='motorPaint'||mode==='flora';
     // Repeated exterior window bays must remain visible across the street
     // and above the viewer. Furniture uses a shorter, floor-aware range.
     const facade=mode==='glass'||mode==='wall'||mode==='facade';
     const maxR=facade?(high?215:172):mode==='litter'?(high?39:28):mode==='flora'?(high?45:30):street?(high?59:40):s.inside?.dining?(high?58:39):s.inside?(high?33:25):(high?17:12);
     if(box.distanceToPoint(eye)>maxR){m.visible=false;continue}
     let n=0,changed=false;
     for(let j=0;j<blocks.length;j++){
       const {a,origin:o,radius}=blocks[j];
       if(o.distanceToSquared(eye)>(maxR+radius)**2)continue;
       if(!facade&&!street&&Math.abs(eye.y-o.y)>(s.inside?.id==='first'?3.7:7.8))continue;
       if(!seeing.sphere(o.x,o.y,o.z,radius))continue;
       if(mode==='fan'){
          rot.makeRotationY(t*1.91+a.elements[12]*.62);
          m.setMatrixAt(n,tmp.multiplyMatrices(a,rot));changed=true
       }else{
          const old=m.instanceMatrix.array;
          if(old[n*16+12]!==a.elements[12]||old[n*16+13]!==a.elements[13]||old[n*16+14]!==a.elements[14]){
            m.setMatrixAt(n,a);changed=true
          }
       }
       n++
     }
     m.count=n;m.visible=n>0;
     if(n&&changed){
        m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,n*16);m.instanceMatrix.needsUpdate=true
     }
   }
 };
 return {register,update,page(art){
   const i=data.artwork.indexOf(art);return cards[i]?.material.map.image
 }}
}
