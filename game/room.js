import {publicCampus} from './public-campus.js';
import {distance} from './motion.js';
import {qrMatrix} from './vendor/qr.js';
const $=id=>document.getElementById(id);
export function joinRoom(p,state,world,toast){
 const net={online:!!window.publicCampus,publicAvailable:!!window.publicCampus,lan:!window.cloudCampus&&location.protocol!=='file:'&&new URLSearchParams(location.search).has('join'),invites:[],peers:new Map(),ready:false,seat:0,id:'local',match:null};
 let cloud,ws,id,delay=1000,retry;
 const transmit=m=>{if(net.online){cloud?.queue(m);return}if(ws?.readyState===1&&ws.bufferedAmount<4096)ws.send(JSON.stringify(m))};
 net.say=body=>{
   if(!state.active||!net.ready||document.hidden)return false;
   if(net.online)return cloud.queue({type:'chat',body});
   if(!net.lan||ws?.readyState!==1||ws.bufferedAmount>4096)return false;
   ws.send(JSON.stringify({type:'chat',body}));return true
 };
 const listPeople=()=>{
   const row=$('rosterLine');if(!row)return;
   const people=[...net.peers.values()].map(q=>q.next?.name).filter(Boolean);
   const key=people.join('|');
   if(row.rosterKey===key)return;
   const expanded=!!row.querySelector('details[open]'),scroll=row.querySelector('.peers')?.scrollTop||0;
   row.rosterKey=key;row.hidden=!key;
   row.replaceChildren();
   if(!key)return;
   let host=row;
   if(people.length>4){
     host=document.createElement('details');host.open=expanded;
     const heading=document.createElement('summary');
     heading.textContent='查看同伴名单（'+people.length+'）';
     host.append(heading);row.append(host)
   }
   const list=document.createElement('div');list.className='peers';
   for(const name of people){
     const el=document.createElement('span');el.textContent=name;list.append(el)
   }
   host.append(list);if(scroll)list.scrollTop=scroll
 };
 net.listPeople=listPeople;
 const status=()=>{
   listPeople();
   const message=net.online?(net.ready?'公共校园 · '+(net.peers.size+1)+' 人':net.issue||(!state.active?'公共校园 · 免注册':'正在进入公共校园')):net.lan?(net.ready?'局域网 · '+(net.peers.size+1)+' 人':'联机重连中'):'单人漫游';
   for(const item of [$('net'),$('roomStatus')]){
     if(item.textContent!==message)item.textContent=message;item.classList.toggle('off',net.lan&&!net.ready||!!net.issue);
   }
   net.onStatus?.();
   const title=net.publicAvailable?(net.online?'联机设置':'公共校园'):net.lan?'邀请好友':'局域网联机';
   if($('lobby').textContent!==title)$('lobby').textContent=title;
   if(!state.active&&$('identityTag'))$('identityTag').textContent=net.online?'临时称呼 · 选外套':'单人漫游 · 选外套';
   if($('liveCount'))$('liveCount').textContent=message;
   if($('myName'))$('myName').textContent=net.name||'进入后自动分配';
   if($('party'))$('party').textContent=net.lan?'邀请好友':'局域网';
 };
 function setDoor(key,open){
   if(Object.hasOwn(world.doors,key))world.doors[key].open=open;
   if(key==='stage')state.show=open;
 }
 function sendDoor(key,open){
   setDoor(key,open);
   if(net.lan||net.online)transmit({type:'door',id:key,open});
 }
 const leave=key=>{
   const peer=net.peers.get(key);if(!peer)return;
   peer.avatar.remove();peer.tag.remove();net.peers.delete(key);status();
 };
 function updatePeer(r){
   if(r.id===net.id)return;
   if(!net.peers.has(r.id)){
     const tag=document.createElement('span');tag.className='peerTag';$('labels').append(tag);
     const color=Number.isInteger(r.color)?r.color:0xa84136;
     const look=(r.look|0)&3,avatar=world.actor(color,look);
     net.peers.set(r.id,{avatar,tag,color,look,x:r.x,y:r.y,z:r.z,dir:r.yaw});
     if(state.active&&!state.panel&&!state.photoFov&&!net.online)toast(r.name+' 加入了校园');
     status();
   }
   const visit=net.peers.get(r.id),prev=visit.next;
   const style=(r.look|0)&3,tint=Number.isInteger(r.color)?r.color:visit.color;
   if(style!==visit.look||tint!==visit.color){
     visit.avatar.remove();visit.look=style;visit.color=tint;visit.avatar=world.actor(tint,style)
   }
   if(net.online&&prev?.stamp!==r.stamp){
     const sec=prev?(r.stamp-prev.stamp)*.001:0;
     visit.dx=visit.dz=0;visit.changed=performance.now();
     if(sec>.052&&sec<1.36&&r.speed>.1&&distance(prev,r)<Math.min(30,r.speed*sec*1.75+1)){
       visit.dx=(r.x-prev.x)/sec;visit.dz=(r.z-prev.z)/sec
     }
   }
   visit.next=r;
 }
 function transmitPosition(){
   if(net.online){cloud?.send();return}
   if(!state.active||!net.ready)return;
   transmit({type:'state',x:p.x,y:p.y,z:p.z,yaw:p.dir,speed:p.speed,name:p.name,color:p.color,look:p.look,action:p.climbing?'climb':p.gliding?'glide':p.falling?'fall':p.dash>.24?'dash':p.wave>0?'wave':p.air>.05?'jump':'',
     ...(p.climbing?{grip:p.gripPhase,pull:p.pulling}:{}),
     mode:p.mode||'',bike:p.bike,tray:p.tray,flying:!!p.flying,
     ...(p.flying?{wings:p.wings,flare:p.flare,bank:p.bank,glideSpeed:p.glideSpeed}:{}),kick:p.kick,swing:p.swing,tap:p.tap,hand:p.hand,match:net.match});
 }
 function emit(kind,...args){
   if(!state.active||!net.ready)return;
   transmitPosition();transmit({type:'event',kind,args});
 }
 function connect(){
   ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws'+location.search);
   ws.onmessage=e=>{
     const msg=JSON.parse(e.data);
     if(msg.type==='welcome'){
       net.id=id=msg.id;net.seat=msg.seat||0;net.lan=msg.lan;net.invites=msg.invites;net.ready=true;delay=1000;
       net.codes=net.invites.map(qrMatrix);if(Number.isFinite(msg.now))state.epoch=msg.now-performance.now();
       for(const key of [...Object.keys(world.doors),'stage'])setDoor(key,!!msg.doors[key]);
       status();transmitPosition();
     }
     if(msg.type==='snapshot'){
       if(Number.isFinite(msg.now)&&state.epoch!=null)state.epoch+=(msg.now-performance.now()-state.epoch)*.03;
       for(const [key,open] of Object.entries(msg.doors))setDoor(key,open);
       for(const r of msg.players)updatePeer(r);
       for(const key of net.peers.keys())if(!msg.players.some(r=>r.id===key))leave(key);
     }
     if(msg.type==='chat'){
       if(state.active)net.onChat?.(msg);
       if(msg.id===net.id)net.onReceipt?.('ok')
     }
     if(msg.type==='receipt')net.onReceipt?.(msg.status);
     if(msg.type==='door')setDoor(msg.id,msg.open);
     if(msg.type==='event'&&msg.player&&msg.player.id!==id){
       updatePeer(msg.player);net.onEvent?.(msg.player,msg.kind,msg.args)
     }
   };
   ws.onclose=()=>{
     net.onReceipt?.('lost');net.ready=false;for(const key of net.peers.keys())leave(key);
     status();clearTimeout(retry);retry=setTimeout(connect,delay);delay=Math.min(delay*1.5,7000);
   };
 }
 if(net.publicAvailable){
   cloud=publicCampus({net,state,p,updatePeer,leave,status,setDoor,toast});
   net.toggle=cloud.toggle;
 }
 status();
 if(net.lan){connect();setInterval(transmitPosition,67)}
 const tags=[],shown=[],mark=$('target');
 let measure,markWidth=190,markHeight=36;
 // Only read HUD sizes when layout changes. The navigation marker moves
 // every frame, but its position already lives in the projection cache.
 const blockers=Array.from(document.querySelectorAll('#hud .passport,#miniBox,#hud .keys,#hud .state')).map(el=>({el,rect:null}));
 const fitHud=()=>{
   for(const b of blockers){
     const rect=b.el.getBoundingClientRect();b.rect=rect.width&&rect.height?rect:null
   }
   if(!mark.hidden&&mark.offsetWidth){markWidth=mark.offsetWidth;markHeight=mark.offsetHeight}
 };
 if(typeof ResizeObserver==='function'){
   const sizeWatcher=new ResizeObserver(fitHud);sizeWatcher.observe(mark);
   for(const b of blockers)sizeWatcher.observe(b.el)
 }
 addEventListener('resize',fitHud);
 function intersectsHud(x,y,radius){
   for(const item of blockers){
     const b=item.rect;
     if(b&&x+radius>b.left-4&&x-radius<b.right+4&&y>b.top-4&&y-28<b.bottom+4)return true
   }
   return false
 }
 function placeNames(){
   if(!tags.length)return;
   shown.length=0;
   // Prefer waving players and nearer names. A small bonus for a label
   // already visible avoids flickering when two people walk abreast.
   tags.sort((a,b)=>a.rank-b.rank);
   const max=innerWidth<570?6:12;
   for(const q of tags){
     const tag=q.tag;
     if(shown.length>=max){if(!tag.hidden)tag.hidden=true;continue}
     if(q.caption!==q.prevCaption){
       if(!measure){
         measure=document.createElement('canvas').getContext('2d');
         if(measure)measure.font='600 13px '+getComputedStyle(document.documentElement).fontFamily
       }
       q.prevCaption=q.caption;
       q.half=Math.min(114,Math.ceil((measure?measure.measureText(q.caption).width:q.caption.length*14)*.5)+15);
       tag.textContent=q.caption;tag.classList.toggle('greeting',!!q.wave)
     }
     const edge=q.half+8;
     const x=Math.round(Math.min(innerWidth-edge,Math.max(edge,q.sx)));
     let y=Math.round(q.sy);
     if(!mark.hidden&&Math.abs(x-mark._px)<markWidth*.5+q.half+5&&y>mark._py-markHeight-5&&y-28<mark._py+6){
       const above=Math.floor(mark._py-markHeight-7),below=Math.ceil(mark._py+35);
       y=above>=36&&!intersectsHud(x,above,q.half)?above:below;
     }
     if(y>innerHeight-9||intersectsHud(x,y,q.half)){if(!tag.hidden)tag.hidden=true;continue}
     let blocked=false;
     for(const other of shown)if(Math.abs(y-other.ty)<34&&Math.abs(x-other.tx)<q.half+other.half+4){blocked=true;break}
     if(blocked){if(!tag.hidden)tag.hidden=true;continue}
     if(x!==q.tx){q.tx=x;tag.style.left=x+'px'}
     if(y!==q.ty){q.ty=y;tag.style.top=y+'px'}
     if(tag.hidden)tag.hidden=false;
     shown.push(q)
   }
 }
 function draw(dt){
   tags.length=0;
   for(const q of net.peers.values()){
     const r=q.next;
     const t=distance(q,r)>(net.online?13:5)?1:1-Math.exp(-dt*(net.online?10:17));
     const ahead=net.online?Math.min(.219,(performance.now()-(q.changed||0))*.001):0;
     q.x+=(r.x+(q.dx||0)*ahead-q.x)*t;q.z+=(r.z+(q.dz||0)*ahead-q.z)*t;q.y+=(r.y-q.y)*t;
     q.dir+=Math.atan2(Math.sin(r.yaw-q.dir),Math.cos(r.yaw-q.dir))*t;
     q.air=r.action==='jump'?Math.max(.08,q.y-.04):0;q.wave=+(r.action==='wave');q.speed=r.speed;
     q.gliding=r.flying&&r.action==='glide';q.falling=r.flying&&r.action==='fall';
     q.climbing=!r.mode&&!r.flying&&r.action==='climb';
     q.gripPhase=(q.gripPhase||0)+((r.grip||0)-(q.gripPhase||0))*t;
     q.pulling=q.climbing?r.pull||0:0;
     q.spread=(q.spread||0)*(1-t)+Number(!!q.gliding)*t;
     q.dash=(q.dash||0)*(1-t)+Number(r.action==='dash')*t;
     const wings=r.flying?(r.wings??1):0;
     const landed=q.flying&&!r.flying&&Math.abs(r.y-q.y)<2.1;
     q.settle=landed?.31:Math.max(0,(q.settle||0)-dt);
     q.wings=landed?0:(q.wings??wings)*(1-t)+wings*t;
     q.flare=(q.flare||0)*(1-t)+(r.flare||0)*t;
     q.bank=(q.bank||0)*(1-t)+(r.bank||0)*t;
     q.glideSpeed=r.flying?(r.glideSpeed??r.speed):undefined;
     Object.assign(q,{mode:r.mode,bike:r.bike,tray:r.tray,seated:['piano','desk','meal','bike'].includes(r.mode),kick:r.kick,swing:r.swing,flying:r.flying,tap:r.tap,hand:r.hand});
     const atKeys=r.mode==='piano'&&state.mode==='piano';
     const d=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z),visible=state.active&&d>.44&&d<(net.peers.size>14?84:144)&&!(atKeys&&state.pianoCam);
     q.avatar.pose(q,dt,visible);
     if(visible&&d<49&&!atKeys&&!state.clean&&!state.panel&&world.projectPeer(q,q.x,q.y+(q.seated?1.82:2.15),q.z)){
       q.caption=(q.climbing?'攀爬 · ':q.gliding?'滑翔 · ':q.falling?'下落 · ':q.wave?'挥手 · ':r.mode==='bike'?'骑行 · ':r.mode==='meal'?'用餐 · ':r.mode==='desk'?'自习 · ':q.seated?'琴声 · ':q.flying?'飞行 · ':'')+r.name;
       q.rank=d-(q.wave?80:0)-(q.tag.hidden?0:.8);
       tags.push(q)
     }else if(!q.tag.hidden)q.tag.hidden=true;
   }
   placeNames()
 }
 return Object.assign(net,{draw,sendDoor,transmitPosition,emit});
}
