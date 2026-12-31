// Public Xuhui. Synchronize the latest snapshot only. One request at a
// time per player prevents an older response undoing a newer position.
export function publicCampus({net,state,p,updatePeer,leave,status,setDoor,toast}){
 let key='',serial=0,seq=0,timer=0,events=[],gates=[],generation=0,waiting=false;
 let needHello=true,again=false,backoff=850,next=0,transport=null;
 const heard=new Map();
 const endpoint=window.campusEndpoint||'./api/campus';
 let pending=null,after=0;
 function settle(result){
   if(!pending)return;
   pending=null;net.onReceipt?.(result)
 }
 const headers={'X-Xuhui':'5','Content-Type':'application/json'};
 function makeKey(){
   const bytes=new Uint8Array(16);crypto.getRandomValues(bytes);
   return Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('')
 }
 function runnable(){return !!(net.online&&state.active&&!document.hidden)}
 function later(ms){
   clearTimeout(timer);
   if(runnable())timer=setTimeout(exchange,Math.max(ms,next-performance.now(),1))
 }
 function send(){
   if(!runnable())return;
   if(waiting){again=true;return}
   later(0)
 }
 function queue(value){
   if(!runnable()||!net.ready)return;
   if(value.type==='chat'){
     if(pending||needHello)return false;
     pending={nonce:makeKey().slice(0,16),body:value.body};send();return true
   }
   if(value.type==='event'){
     events.push({when:performance.now(),payload:[++seq,value.kind,...value.args]});
     if(events.length>18)events.shift()
   }else if(value.type==='door'){
     gates.push({id:value.id,open:value.open});if(gates.length>7)gates.shift()
   }
   send()
 }
 function snapshot(){
   const time=performance.now();
   events=events.filter(a=>a.when>time-1580);
   return {x:p.x,y:p.y,z:p.z,yaw:p.dir,speed:p.speed,color:p.color,look:p.look,action:p.climbing?'climb':p.gliding?'glide':p.falling?'fall':p.dash>.24?'dash':p.wave>0?'wave':p.air>.05?'jump':'',
     ...(p.climbing?{grip:p.gripPhase,pull:p.pulling}:{}),
     mode:p.mode||'',bike:p.bike,tray:p.tray,flying:!!p.flying,
     ...(p.flying?{wings:p.wings,flare:p.flare,bank:p.bank,glideSpeed:p.glideSpeed}:{}),kick:p.kick,swing:p.swing,tap:p.tap,hand:p.hand,match:net.match,
     events:events.map(a=>a.payload)}
 }
 function respond(msg){
   const join=needHello,wasReady=net.ready;
   needHello=false;net.ready=true;net.issue='';net.name=msg.name;net.capacity=msg.capacity;
   p.name=msg.name;net.id=msg.id;net.seat=msg.seat;
   if(net.onArrival){const cb=net.onArrival;net.onArrival=null;cb(msg.seat)}
   for(const [id,open] of Object.entries(msg.doors))if(!gates.some(a=>a.id===id))setDoor(id,open);
   for(const player of msg.players){
     const known=heard.has(player.id);
     updatePeer(player);
     let last=heard.get(player.id)||0;
     for(const [index,kind,...args] of player.events||[]){
       if(index>last&&known&&!join&&msg.now-player.stamp<1900)net.onEvent?.(player,kind,args);
       last=Math.max(last,index)
     }
     heard.set(player.id,last)
   }
   for(const id of net.peers.keys())if(!msg.players.some(r=>r.id===id)){heard.delete(id);leave(id)}
   if(Number.isSafeInteger(msg.after)){
     if(!join)for(const line of msg.messages||[])if(line.seq>after)net.onChat?.(line);
     after=msg.after
   }
   if(!wasReady&&!state.panel&&!state.photoFov)toast('进入公共校园　·　你是'+msg.name,2100);
   status()
 }
 function detach(){
   if(!key)return;
   const body=JSON.stringify({leave:true,key});key='';
   fetch(endpoint,{method:'POST',headers,body,keepalive:true,credentials:'omit',cache:'no-store',redirect:'error'}).catch(()=>{})
 }
 function stop(){
   generation++;clearTimeout(timer);transport?.abort();detach();settle('lost');after=0;
   waiting=again=net.ready=false;needHello=true;events=[];gates=[];heard.clear();
   net.issue='';net.onArrival=null;net.seat=0;net.id='local';net.name='';p.name='漫游者';
   for(const id of net.peers.keys())leave(id);
   status()
 }
 function toggle(on){
   net.online=!!on;stop();backoff=850;next=0;send()
 }
 async function exchange(){
   if(!runnable()||waiting)return;
   const run=generation,started=performance.now(),door=gates[0],say=pending||undefined;
   if(!key)key=makeKey();
   waiting=true;again=false;
   const ctrl=transport=new AbortController(),abort=setTimeout(()=>ctrl.abort(),5300);
   let wait=430,success=false;
   try{
     const result=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',headers,signal:ctrl.signal,
       body:JSON.stringify({hello:needHello,key,serial:++serial,pose:snapshot(),door,chat:true,after,say})});
     if(run!==generation)return;
     if(result.status===429){wait=176;return}
     if(result.status===410){settle('lost');after=0;needHello=true;events=[];gates=[];heard.clear();net.ready=false;for(const id of net.peers.keys())leave(id);status();wait=187;return}
     if(result.status===409){net.issue='满员 · 自动重试';throw Error('full')}
     if(!result.ok||!result.headers.get('content-type')?.includes('application/json'))throw Error('campus');
     const msg=await result.json();
     if(run!==generation)return;
     if(door)gates.shift();
     const delta=msg.now-(started+performance.now())*.5;
     if(Number.isFinite(delta))state.epoch=state.epoch==null?delta:state.epoch+(delta-state.epoch)*.088;
     respond(msg);if(say)settle(msg.receipt||'lost');backoff=850;success=true;
     const game=!!state.mode,moving=game||p.speed>.09||p.wave>0||p.flying;
     const nearby=[...net.peers.values()].some(q=>q.next?.speed>.08||q.mode||q.wave);
     wait=game&&net.peers.size?112:net.peers.size?(moving||nearby?190:620):moving?750:1370;
     if(state.panel==='chat')wait=net.peers.size?360:920;
     else if(state.panel&&!state.mode)wait=Math.max(520,wait)
   }catch(e){
     if(generation!==run)return;
     settle('lost');after=0;
     if(!net.issue)net.issue='正在重连 · 可单人游玩';
     if(net.ready||!needHello){net.ready=false;needHello=true;events=[];gates=[];heard.clear();for(const id of net.peers.keys())leave(id)}
     status();again=false;
     wait=e.message==='full'?5300:backoff;backoff=Math.min(12500,backoff*1.62);
   }finally{
     clearTimeout(abort);
     if(run===generation){
       waiting=false;next=started+104;
       later(success&&(again||gates.length)?0:Math.max(21,wait-(performance.now()-started)))
     }
   }
 }
 addEventListener('pagehide',stop);
 addEventListener('pageshow',e=>{if(e.persisted)send()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else send()});
 addEventListener('online',send);
 return {send,queue,toggle}
}
