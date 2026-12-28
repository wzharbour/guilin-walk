const $=id=>document.getElementById(id);
export function studyHall(data,p,state,control,net,refresh,toast){
 const catalog=new Map();
 for(const s of data.seats){
   if(!catalog.has(s[0]))catalog.set(s[0],[]);
   catalog.get(s[0]).push(s)
 }
 const prompt=$('desk');
 function update(){
   const near=catalog.has(state.zone?.key);
   prompt.hidden=!near||!!(p.flying||state.drone||state.mode||state.desk||state.panel);
   if(!state.desk||!net.ready)return;
   for(const {next:q} of net.peers.values()){
     if(q.mode==='desk'&&q.seat<net.seat&&Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<.44){
       // If two requests crossed in flight, only the later room slot moves.
       const fp=state.fp;
       stand();toggle();state.fp=fp;refresh();break
     }
   }
 }
 function stand(){
   if(!state.desk)return;
   const a=state.desk;
   control.reset(a.x,a.z,a.yaw,a.pitch,a.level);
   net.transmitPosition();refresh();update()
 }
 function toggle(){
   if(state.desk){stand();return}
   const zone=state.zone;
   if(!zone||!catalog.has(zone.key)||p.flying||state.drone||state.mode)return;
   const tiered=zone.kind==='lecture',players=[...net.peers.values()].map(v=>v.next);
   const options=catalog.get(zone.key).filter(([,x,y,z])=>!players.some(q=>q.mode==='desk'&&Math.hypot(x-q.x,y-q.y,z-q.z)<.44));
   if(!options.length){toast('这间教室暂时没有空位');return}
   // Prefer an aisle and vary the choice for simultaneous arrivals.
   function rank([,x,,z,row]){
     return Math.hypot(p.x-x,p.z-z)+Math.abs(x-zone.x)*.35+Math.abs(row-(tiered?5:3))*.72;
   }
   options.sort((a,b)=>rank(a)-rank(b));
   const [,x,y,z,row]=options[(net.seat||0)%Math.min(options.length,16)];
   state.desk={x:p.x,z:p.z,pitch:p.pitch,yaw:p.yaw,level:state.level,fp:state.fp,limit:tiered?-79.79:-97.021,row};
   state.fp=true;
   Object.assign(p,{x,z,base:y,y,air:0,wave:0,dir:0,speed:0,mode:'desk',seated:true,
     yaw:Math.atan2(x-zone.x,Math.abs(z-(tiered?-92.3:-104.8))),pitch:tiered?.056:.076});
   control.keys.clear();net.transmitPosition();refresh();update();
   toast(zone.name+'　·　第 '+row+' 排',1600)
 }
 prompt.onclick=toggle;
 return {stand,toggle,update}
}
