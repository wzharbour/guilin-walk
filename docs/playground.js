import {football,badminton,kickoff,field,court,unpack,pack,sideOf} from './sports.js';
import {sportsKit} from './kit.js';
import {instrument} from './piano.js';
const $=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const two=n=>String(Math.max(0,Math.floor(n))).padStart(2,'0');
export const games=['ball','shuttle','piano'];
export function makePlayground(data,world,control,p,state,net,sounds,toast,refresh){
 const piano=instrument(data,world,p,state,net,sounds,toast);
 const kit={ball:sportsKit(world,'ball'),shuttle:sportsKit(world,'shuttle')};
 const samples={ball:null,shuttle:null};
 const idleBall=football().s;
 let game=null,match='',slot=0,n=0,players=[],oldView=false,charge=null,lastHit=0,lastPoint='',lastHud='';
 let pending=0,lastSnap=0,ignoreHit=false;
 const local=()=>({id:net.id,seat:net.seat,x:p.x,y:p.y,z:p.z,yaw:p.yaw,speed:p.speed,name:p.name,mode:p.mode,match:net.match});
 const joiners=mode=>{
    const all=Array.from(net.peers.values(),q=>q.next).filter(q=>q.mode===mode);
    if(state.mode===mode)all.push(local());return all.sort((a,b)=>a.seat-b.seat)
 };
 const isSport=()=>state.mode==='shuttle'||state.mode==='ball';
 function listenFromPlaza(){
   const side=net.seat%2===0?-1:1;
   control.reset(data.piano[0]+side*(1.37+.53*(net.seat%3)),14.65+.8*Math.floor(net.seat/6),side*.49,-.195);
   refresh();net.transmitPosition();toast('琴凳上已有两位同学，可以在树下听琴。')
 }
 function bench(){
   const pianists=joiners('piano');
   const pos=pianists.findIndex(q=>q.id===net.id);
   if(pos>1){stop();listenFromPlaza();return}
   const offset=pianists.length===2?(pos===0?-.335:.335):0;
   if(state.bench===offset)return;
   state.bench=offset;
   p.x=data.piano[0]+offset;
   $('pianoHead').querySelector('small').textContent=offset?'香樟苑　 /　 双人合奏':'香樟苑　 /　 立式钢琴';
   net.transmitPosition()
 }
 function sync(){
   if(!game||!net.ready||slot!==0)return;
   net.match=pack(game.s);
   if(lastSnap!==game.s.serial){lastSnap=game.s.serial;net.transmitPosition()}
 }
 function place(mode){
   const side=state.side=sideOf(slot);
   if(mode==='ball'){
     state.fence=[field.x-33,field.x+33,-39.28,65.28];
     control.reset(...kickoff(slot,n))
   }else{
     const {x,z}=court;
     state.fence=[x-3.45,x+3.45,z+(side===1?.84:-7.14),z+(side===1?7.14:-.84)];
     control.reset(x,z+side*4.61,side===1?0:Math.PI,-.128)
   }
   if(slot>0)p.dir=p.yaw;
   charge=null;ignoreHit=false;lastPoint='';pending=0;$('goalCard').hidden=true;
 }
 function roster(mode,list){
   const id=mode+'|'+list.map(q=>q.id).join('|');
   players=list;
   if(match===id)return true;
   slot=list.findIndex(q=>q.id===net.id);n=list.length;
   if(slot<0||mode==='shuttle'&&slot>1){
     stop();toast('中心场正在双人对打，站在场边也能观赛。');return false
   }
   const first=!match;
   net.match=null;match=id;lastSnap=-1;
   game=slot===0?(mode==='ball'?football(n):badminton(n)):null;
   samples[mode]=null;
   place(mode);players[slot]=local();
   if(!first){
     toast(n===1?'同伴离开了场地，切回单人练习':mode==='shuttle'?'同伴到场，开始双人对打':'同伴到场，中圈开球',2000)
   }
   sync();net.transmitPosition();return true
 }
 function start(mode){
   if(!games.includes(mode))return;
   if(state.mode)stop();
   if(mode==='shuttle'&&joiners(mode).length>=2){
     control.reset(court.x,-95.16,0,-.166);refresh();net.transmitPosition();toast('场上已有两人，可以在场边观赛。');return
   }
   if(mode==='piano'&&joiners(mode).length>=2){listenFromPlaza();return}
   oldView=state.fp;state.fp=false;state.clean=false;
   state.mode=p.mode=mode;p.wave=0;match='';net.match=null;lastHud='';lastHit=0;
   if(mode==='piano'){
     control.reset(data.piano[0],data.piano[1]+.683,0,-.24);p.air=0;
     piano.show();bench();
   }else{
     if(!roster(mode,joiners(mode)))return;
     $('score').hidden=false;$('goalCard').hidden=true;
     $('pitchHelp').textContent=mode==='ball'?'WASD 带球　·　空格 / 左键射门　·　C 短传　·　Q 找球':'WASD 走位　·　空格 / 左键挥拍　·　A / D 打向两侧';
     $('sportHit').textContent=mode==='ball'?'射门':'挥拍';
   }
   document.body.dataset.game=mode;
   refresh();net.transmitPosition()
 }
 function stop(){
    if(!state.mode)return;
    const mode=state.mode;
    if(mode==='piano'){piano.hide();state.bench=null}
    state.mode=p.mode='';p.seated=false;state.fence=null;state.fp=oldView;state.side=0;
    state.clean=false;charge=null;match='';net.match=null;game=null;players=[];slot=0;n=0;lastPoint='';
    if(mode==='piano')control.reset(data.piano[0],14.3,0,-.19);
    else if(mode==='shuttle')control.reset(court.x,-95.3,0,-.05);
    else control.reset(p.x,p.z,p.yaw,-.072);
    for(const e of ['score','goalCard','ballIndicator','powerMeter'])$(e).hidden=true;
    document.body.dataset.game='';refresh();net.transmitPosition()
 }
 function perform(q,i,kind,args){
   if(!game||i<0)return;
   const accepted=game.action(q,i,kind,...args);
    if(accepted)sync();
   if(!accepted&&!i&&state.mode==='ball'&&kind==='hit'&&!game.s.pause)toast('靠近足球再起脚',1100)
 }
 net.onEvent=(q,kind,args)=>{
    if(kind==='key'){piano.listen(q.id,args[0],args[1],q);return}
    if(q.mode!==state.mode||!game||!isSport())return;
    const i=players.findIndex(a=>a.id===q.id);
    if(i>0)perform(q,i,kind,args)
 };
 function act(kind,power=0){
   if(!isSport())return;
   const ball=state.mode==='ball',s=samples[state.mode];
   if(kind==='reset'){
     if(slot!==0&&!s?.ended){toast('由先入场的同学重新开球');return}
     if(n===1)place(state.mode);
   }else{
     if(!s||s.pause||s.ended)return;
     if(ball)p.kick=.52;
     else{
       p.swing=.54;
       if(s.turn!==state.side)return
     }
   }
   const k=code=>control.keys.has('Key'+code)?1:0;
   const lr=clamp(k('D')-k('A')+(state.stick?.r||0),-1,1);
   const f=clamp(k('W')-k('S')+(state.stick?.f||0),-1,1);
   const args=ball?[power]:[lr,f,s?.serial||1];
   if(slot===0)perform(local(),0,kind,args);
   else{
     if(ball&&kind!=='reset'&&Math.hypot(s.x-p.x,s.z-p.z)>2.31)toast('跑到球边再射门',1100);
     else net.emit(kind,...args)
   }
 }
 function press(){
   if(state.panel||!isSport())return;
   if(samples[state.mode]?.ended){ignoreHit=true;act('reset');return}
   if(state.mode==='shuttle')act('hit');
   else if(charge===null)charge=performance.now()
 }
 function release(){
   if(!state.panel&&state.mode==='ball'&&charge!==null&&!ignoreHit)act('hit',clamp((performance.now()-charge)/895,.044,1));
   charge=null;ignoreHit=false
 }
 function cancel(){
   charge=null;ignoreHit=false;if(state.mode==='piano')piano.cut()
 }
 function interpolate(type,next,dt){
    const s=samples[type];
    if(!next)return null;
    if(!s||s.serial!==next.serial||Math.hypot(s.x-next.x,s.z-next.z)>6)return samples[type]={...next};
    const t=1-Math.exp(-dt*25);
    for(const k in next){
       if(['x','y','z','cpuX','cpuZ'].includes(k))s[k]+=(next[k]-s[k])*t;
       else s[k]=next[k]
    }
    return s
 }
 function scoreboard(mode,s,dt){
    const ball=mode==='ball',solo=n===1;
    const distance=Math.hypot(s.x-p.x,s.z-p.z);
    const reach=s.turn===state.side&&(!s.flight||s.turn*(s.z-court.z)>.42&&s.y<3.28&&distance<2.23);
    const meter=$('powerMeter');
    meter.hidden=!ball||charge===null||!!s.pause;
    if(!meter.hidden)meter.firstElementChild.style.width=clamp((performance.now()-charge)*100/895,0,100)+'%';
    const text=ball?(solo?'西操场　/　射门练习':'西操场　/　'+(state.side===1?'攻北门':'攻南门')):
     '05 号场　/　'+(solo?'单人练习':'双人对打');
    let left=state.side===1?s.a:s.b,right=state.side===1?s.b:s.a;
    let score=ball&&solo?'进球 '+two(s.a)+'　 射门 '+two(s.hits):(ball?'我方  ':'我  ')+two(left)+'  ∶  '+two(right)+(ball?'  对方':'  对手');
    const cue=ball?(solo?'扑救 '+two(s.saves):n+' 人同场'):two(s.rally)+' 拍　先得 5 分';
    const touch=matchMedia('(pointer:coarse)').matches;
    let note=ball?(distance<1.9?'按住蓄力　松开射门':'距球 '+Math.round(distance)+' m'):
     !s.flight?(reach?(touch?'点挥拍发球':'按空格发球'):'等待对方发球'):s.turn===state.side?(reach?'现在挥拍':'向金色落点移动'):'准备接球';
    if(s.ended)note=touch?'点挥拍再来一局':'按空格再来一局';
    else if(s.pause)note=ball?'准备开球':'下一球';
    const phrase=[text,score,cue,note].join('.');
    if(lastHud!==phrase){
       lastHud=phrase;$('matchName').textContent=text;$('tally').textContent=score;$('record').textContent=cue;
       $('cue').textContent=note;$('cue').classList.toggle('hot',!s.pause&&(ball?distance<1.9:reach))
    }
    const banner=$('goalCard');
    if(s.point){
       const tag=String(s.serial)+'|'+s.point;
       if(lastPoint!==tag){
         const win=s.point===state.side;
         banner.textContent=ball?(s.point===2?'出界':s.point===3?'被扑出':s.point===4?'再试一次':win?'好球，进了！':'对方进球'):
          s.ended?(win?'本局获胜':'本局结束'):win?'得分！':'对方得分';
         banner.hidden=false;lastPoint=tag;charge=null;
         if(win)sounds.stamp()
       }
    }else if(lastPoint){
       banner.hidden=true;lastPoint='';
       if(ball)place(mode)
    }
    const indicator=$('ballIndicator');
    indicator.hidden=true;
    if(distance>(ball?3.2:3.7)&&!s.pause){
       world.positionHud(indicator,s.x,s.y+.49,s.z,true);
       if(indicator.dataset.edge)indicator.textContent=(ball?'足球 ':'羽球 ')+Math.round(distance)+' m';
       else indicator.hidden=true
    }
    if(lastHit!==s.hits){
       if(s.hits>lastHit)sounds.hit(!ball);
       lastHit=s.hits
    }
 }
 function tick(dt){
   if(!state.active)return;
   if(state.mode==='piano')bench();
   piano.tick(dt);
   for(const mode of ['ball','shuttle']){
     const ball=mode==='ball',center=ball?field:court,playing=state.mode===mode,eye=state.drone||p;
     const watch=playing||Math.hypot(eye.x-center.x,eye.z-center.z,eye.y)<(ball?101:32);
     if(!watch){kit[mode].update(null,dt,false);continue}
     let list=joiners(mode);
     if(playing&&!roster(mode,list))continue;
     if(!ball&&list.length>2)list=list.slice(0,2);
     let s;
     if(playing&&game){
       const ticks=Math.max(1,Math.ceil(dt*120));
       for(let j=0;j<ticks;j++)game.step(dt/ticks,list);
       s=samples[mode]=game.s;sync()
     }else if(!list.length){
       s=ball?idleBall:null;samples[mode]=null;
     }else{
       s=interpolate(mode,unpack(list[0]?.match),dt);
       if(!s&&playing){pending+=dt;if(pending>2){pending=0;toast('正在同步场地…')}}
     }
     if(playing&&s)scoreboard(mode,s,dt);
     kit[mode].update(s,dt,watch,list.length===1,playing,p,state.clean)
   }
 }
 for(const e of ['leavePitch','leaveKeys'])$(e).onclick=stop;
 $('restart').onclick=()=>act('reset');
 const action=$('sportHit');
 action.onpointerdown=e=>{e.preventDefault();action.setPointerCapture(e.pointerId);press()};
 action.onpointerup=release;action.onpointercancel=cancel;
 function findBall(){
   const s=samples.ball;if(!s||state.mode!=='ball')return;
   const close=Math.hypot(p.x-s.x,p.z-s.z)<1.86;
   p.yaw=close?Math.atan2(p.x-field.x,p.z-(field.z-state.side*field.half)):Math.atan2(p.x-s.x,p.z-s.z);
   p.pitch=state.fp?(close?-.51:-.178):-.211
 }
 return {start,stop,tick,press,release,cancel,piano,kit,samples,act,findBall}
}
