import {qrMatrix} from './vendor/qr.js';
import { makeWorld } from './world.js';
import { streetscapes } from './winter-covers.js';
import { covers } from './garden-covers.js';
import { makeMap } from './map.js';
import { steps, distance } from './motion.js';
import { campusChat } from './chat.js';
import { joinRoom } from './room.js';
import { visits, postcard, course } from './visits.js';
import { walkers } from './walkers.js';
import { makePlayground,games } from './playground.js';
import { touchControls } from './touch.js';
import { studyHall } from './desks.js';
import {campusLife} from './life.js';
import { foley } from './foley.js';

const $=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const colors=[0x14675f,0xb74636,0x3266a3,0xce812a,0x745590];
const store={get(k,f){try{return JSON.parse(localStorage.getItem('xuhui2.'+k))??f}catch{return f}},
 set(k,v){try{localStorage.setItem('xuhui2.'+k,JSON.stringify(v))}catch{}}};
const state={mode:'',stick:null,active:false,panel:'',fp:false,redraw:true,boost:0,dusk:false,cloudy:false,show:false,low:false,clean:false};
const p={name:store.get('name',''),look:(store.get('look',0)|0)&3,color:store.get('color',colors[0])};
if(!colors.includes(p.color))p.color=colors[0];
const held=new Set();
const sounds=foley();
state.sound=store.get('sound',true);
state.sensitivity=clamp(+store.get('sensitivity',1)||1,.35,2.25);
state.smooth=store.get('smooth',true);
state.eyeFov=clamp(+store.get('eyeFov',69)||69,54,84);
state.steady=store.get('steady',true);
const setText=(el,s)=>{if(el.textContent!==s)el.textContent=s};
state.saveAudio=()=>store.set('sound',state.sound);
const coarse=()=>matchMedia('(pointer:coarse)').matches;
const detailFor=id=>sites?.[id]?.description||visits[id]?.task||({
 ball:'短按传球，长按蓄力射门',shuttle:'在 05 号场发球、接球，先到 5 分获胜',piano:'落座弹琴，可用键盘或鼠标演奏',
 salon:'沿拱廊找校史角和东楼梯',class216:'二楼的声学课，按 E 查看板书',tiered:'在阶梯教室读一读红楼年记'
})[id]||'街景观景点 · 可按 P 拍照';
const view=$('view'),hint=$('hint'),tag=$('target'),modal=$('overlay'),body=$('body');
let route=[],routeId='',entryId='',routeOrigin,movieMode=false,filmEntry=false,streetMode=false;
// Public waypoints only. Multiple compositions can refer to a single POI.
// Frame numbers are permanent link identifiers. Append new views at the end.
const westFrames=[
 ['schoolDeck','商学院木栈道',[-56.71,-87.763,-54.456,5.172,-103.57,77]],
 ['safetyCourt','保卫处前院',[-40.75,-88.57,-38.72,3.57,-99.43,85]],
 ['bannerWalk','学思西路牌',[-44.2,-87.84,-66.8,3.22,-88.22,82]],
 ['garden','为人师表花坛',[-315.19,-70.724,-325.2,1.82,-83.45,92]],
 ['planeClock','方钟草坪',[-297.5,-72.2,-298.2,6.1,-56.4,79]],
 ['fieldClock','梧桐与绿砖',[-293.52,-74.12,-310.34,5.635,-54.23,85]],
 ['basketWalk','球场斑马线',[-342.863,-38.853,-328.243,3.353,-25.515,89]],
 ['firstPath','红楼小径',[-238.13,-113.81,-257.67,2.11,-111.32,80]],
 ['archiveDoor','档案馆正门',[-304,-107.811,-304,6.98,-124,81]],
 ['archiveBend','档案馆弯道',[-328.543,-115.477,-298.89,3.155,-115.884,79]],
 ['cedarIsland','雪松环岛',[-339.18,-99.56,-339,10.72,-116,78]],
 ['camphorCourt','香樟步道',[-348.717,-38.981,-389.563,4.192,-31.21,82]],
 ['sarah','萨拉门前',[-447.73,25.25,-459.45,2.444,17.849,76]],
 ['serviceLane','餐厅拱窗',[-457.68,4.1,-450.11,4.1,-0.3,89]],
 ['serviceLane','侧门车棚',[-455.68,-5.84,-443.49,5.11,2.55,87]],
 ['serviceLane','巷尾公寓',[-454.82,-0.83,-456.8,4.38,-41,78]],
 ['plumDining','桃李居街角',[-449.98,0.61,-464,4.2,-13.58,88]],
 ['plumDining','桃李居长窗',[-451.65,-8.98,-465.1,3.64,-15.25,78]],
 ['dormBalcony','西八阳台',[-456.935,-11.238,-461.74,16.722,-46.63,81]],
 ['yellowBox','黄格路口',[-452.52,-24.69,-466.7,4.2,-36.5,83]],
 ['yellowBox','围栏与窄巷',[-453.17,-34,-445.923,3.93,-45.91,88]],
 ['chefWall','小厨师弧墙',[-453.28,-40.6,-446.64,4.3,-39.7,82]],
 ['chefWall','转角消防栓',[-452.89,-36.7,-444.5,3.39,-42.59,84]],
 ['netLane','绿网通道',[-445.026,-41.95,-445.25,3.74,-50,82]]
].map(([id,name,lens],index)=>({id,name,lens,index,number:String(index+1).padStart(2,"0")}));
let activeFrame=null,entryFrame=null;
const streetRoute=['gateBridge','canal','guilinStreet','streetBus','financeFront','newGate','postgate','turnstile','safetyCourt','finance','schoolDeck','bannerWalk','international','whiteHouse','campusScreen','lawnWalk','redWalk','meet','statue','motto','adminTower','westOffice','westFork','rostrum','westCorner','fieldClock','planeClock','garden','archiveBend','archiveDoor','firstPath','cedarIsland','basketWalk','xuesiGate','dormLane','camphorCourt','xiangPorch','sarah','serviceLane','plumDining','dormBalcony','yellowBox','chefWall','netLane'];
const movieRoute=['eastArrival','eastPath','auditorium','musicCourt','redPorch','bridgeLight','shoreTree','thirdGlass','newGate','xuesi','runningLane','archiveDoor'];
let parkMode=false,winterMode=false,gardenSeen=new Set();
const chosenRoute=()=>winterMode?data.winterStops:parkMode?data.parkStops:streetMode?streetRoute:movieMode?movieRoute:route;
const currentWalk=()=>streetMode?'street':movieMode;
// Invitations contain only a stable, named place in the game. Never encode
// an individual, a live position, credentials or a private session key.
const gathering=['gate','eastgate','shops','coffee64','streetwalk','cycles','xiangWest','taoli','ziwei','unesco','westgate','dormW7','ball','shuttle','piano','class216'];
const canInvite=k=>!!k&&Object.hasOwn(sites,k)&&(route.includes(k)||gathering.includes(k)||streetRoute.includes(k)||!!sites[k].park||!!sites[k].winter||sites[k].category==='商铺');
let life,desks,playground,touch,data,world,control,net,actor,paintMap,walk,selected,sites;
let stamps,target,action,drag=false,timeout,nextMap=0,time=0,race=null,marks=[],near,locationName='一教南侧';
const toast=(s,ms=2800)=>{clearTimeout(timeout);$('toast').textContent=s;$('toast').hidden=false;timeout=setTimeout(()=>$('toast').hidden=true,ms)};
function beginLoad(){
 if($('name'))$('name').value=p.name;
 colors.forEach((color,i)=>{
   const btn=document.createElement('button');
   btn.type='button';btn.title=['松绿','朱红','湖蓝','桂黄','藤紫'][i]+'外套';btn.ariaLabel=btn.title;
   btn.className='swatch'+(p.color===color?' chosen':'');btn.style.background='#'+color.toString(16).padStart(6,'0');
   btn.onclick=()=>{p.color=color;for(const a of $('swatches').children)a.classList.toggle('chosen',a===btn)};
   $('swatches').append(btn);
 });
}
async function init(){
 beginLoad();
 data=window.campusData||await fetch('world.json').then(r=>r.json());
 // A permanent address is based on store type. Offset from the doorway
 // onto the footpath, facing the open counter instead of the carriageway.
 const trades={ART:'美术用品 画具',TEA:'茶馆',FLOWERS:'花店 鲜花',POST:'邮局 邮亭',PRINT:'文印 打印 复印',BOOKS:'书店 书屋',BAKERY:'面包店 烘焙',STATIONERY:'文具 文具店',
   STUDIO:'照相馆 摄影',PASTRY:'糕点 点心铺',COFFEE:'咖啡 咖啡店 coffee',GROCERY:'便利 超市',DESSERT:'甜品',NOODLES:'面店 面馆',MARKET:'杂货店',KITCHEN:'小吃 生煎铺'};
 for(const f of data.shopfronts||[]){
   const [x,z]=f.front;
   f.spot='shop-'+f.kind.toLowerCase();
   data.pois.push({id:f.spot,x:x+2.835,z,yaw:Math.PI/2,pitch:.106,name:f.name,category:'商铺',storefront:true,
     search:(trades[f.kind]||'')+' '+f.item+' '+f.kind,description:'桂林路西侧，走到店内柜台或在门前按 E，收集「'+f.item+'」。'})
 }
 sites=Object.fromEntries([...data.sites,...data.pois].map(s=>[s.id,s]));
 data.parkStops??=[];data.winterStops??=[];
 for(const id of data.winterStops){
   const site=sites[id];site.search=[site.winter,site.search,'冬日 冬景 冬日街拍 街拍'].join(' ')
 }
 for(const id of data.parkStops){
   const site=sites[id];site.cliff=data.scrambles?.some(r=>r.id===site.name);
   site.search=[sites[site.park].name,'北面 双园 公园',site.cliff?'攀岩 攀爬 滑翔':''].join(' ')
 }
 gardenSeen=new Set(store.get('gardens',[]).filter(id=>sites[id]?.park));
 stamps=new Set(store.get('stamps',[]).filter(id=>Object.hasOwn(sites,id)));
 target=nextTarget();selected=target||'first';
 const order=['meet','statue','motto','shade','eastWing','bulletin','enamel','life','lifePlate','xuesi','westClass','garden','archiveBend','archiveDoor','firstPath','cedarIsland','basketWalk','planeClock','camphorCourt','xiangPorch','sarah','serviceLane','plumDining','dormBalcony','yellowBox','chefWall','netLane','xuesiGate','dormLane','bowenGate','westFork','westOffice','adminTower','streetBus','safetyCourt','schoolDeck','bannerWalk'];
 route=order.filter(id=>sites[id]?.photo);
 route.push(...data.pois.filter(s=>s.photo&&!route.includes(s.id)).map(s=>s.id));
 // A shared view is a local fragment. Resolve it in the public, LAN and
 // offline clients alike, after verifying that it names a known destination.
 if(location.hash){
   const params=new URLSearchParams(location.hash.slice(1)),scene=params.get('scene');
   filmEntry=params.get('walk')==='street'&&streetRoute.includes(scene)?'street':params.get('walk')==='film'&&movieRoute.includes(scene);
   entryId=canInvite(scene)?scene:'';
   entryFrame=westFrames.find(f=>f.id===entryId&&f.number===params.get('frame'))||null;
   if(entryFrame)filmEntry=false;
   if(entryId)$('begin').textContent='前往'+(entryFrame?.name||sites[entryId].name.split(' · ')[0]);
 }
 if(window.cloudCampus){
   $('shareCampus').hidden=$('shareSpot').hidden=!window.publicCampus;
 }
 $('loadText').textContent='正在搭建红楼与林荫道…';
 world=await makeWorld(view,data,f=>{$('loaded').style.width=(window.cloudCampus?63+30*clamp(f,0,1):7+81*clamp(f,0,1))+'%'});
 net=joinRoom(p,state,world,toast);
 if(net.publicAvailable||net.lan){
   net.talk=campusChat({net,state,p,panel,close,body,node,button,toast});
   if(net.publicAvailable){
     $('soloStart').hidden=false;
     $('soloStart').onclick=e=>{net.toggle(false);launch(e)}
   }
 }
 state.localPlayer=p;state.peers=net.peers;
 control=steps(data,world,p,state);
 playground=makePlayground(data,world,control,p,state,net,sounds,toast,refreshHud);
 touch=touchControls(view,control,state,p,rotate);
 desks=studyHall(data,p,state,control,net,refreshHud,toast);
 life=campusLife({world,data,control,net,state,p,toast,sounds,panel,close,node,button,body,earn,refreshHud,store,travel,endRoute});
 if(store.get('low',coarse())){state.low=true;world.quality(false)}
 paintMap=makeMap(data);walk=walkers(world,data);
 $('loaded').style.width='100%';$('loadText').textContent='正在点亮校园…';
 // Give the final progress state a paint before compiling materials.
 if(!document.hidden)await new Promise(resolve=>{
   const timeout=setTimeout(resolve,80);
   requestAnimationFrame(()=>{clearTimeout(timeout);setTimeout(resolve,0)})
 });
 setup();
 control.camera();
 await world.prepare();
 if(graphicsOut||leavingPage)return;
 world.draw(0,.016,p,state,null);
 if(graphicsOut)return;
 $('loading').hidden=true;$('title').hidden=false;
 requestAnimationFrame(loop);
}
function nextTarget(){return ['first','archives','canteen','track','theatre','wenyuan','lake'].find(k=>!stamps.has(k))||null}
 // Keep the cues in the same place during a jump, a sail and a climb.
 const gauge=$('effort'),label=gauge.querySelector('b'),dial=gauge.querySelector('.fill');
 let oldMotion='';
 function actionHud(){
   const kind=p.landing?'land':p.rising?'rise':p.gliding?'glide':p.falling?'fall':p.flying?'air':p.climbing?'wall':state.ride?'bike':p.air>.08?'jump':'foot';
   if(oldMotion!==kind||$('dashTouch').hidden!==!!(p.landing||p.rising||state.ride||state.desk||state.seatMeal||p.tray)){
     oldMotion=kind;
     setText($('jumpTouch'),kind==='bike'?'刹车':kind==='wall'?'跃':kind==='jump'?'展翼':'跳');
     setText($('dashTouch'),p.climbing?'松手':p.flying?(p.gliding?'收翼':'展翼'):'冲');
     $('dashTouch').setAttribute('aria-label',p.climbing?'松手下落':p.gliding?'收翼下落':p.flying?'展翼滑翔':'冲刺');
     $('jumpTouch').setAttribute('aria-label',kind==='bike'?'刹车':kind==='wall'?'蹬跃':kind==='jump'?'展翼滑翔':'跳跃');
     $('dashTouch').hidden=!!(p.landing||p.rising||state.ride||state.desk||state.seatMeal||p.tray);
     setText($('upTouch'),p.gliding||p.falling?'复飞':'升');
     setText($('downTouch'),p.gliding?'俯冲':'降');
     setText($('altitude').lastElementChild,coarse()?(p.landing?'移动取消降落':p.gliding?'左右转向 · 点收翼下落':p.falling?'点展翼减速':'点展翼滑翔') : p.landing?'F 取消降落　移动或上升可复飞':
       p.gliding?'空格 收翼　Q 俯冲　E 复飞　F 降落':p.falling?'空格 展翼　E 复飞　F 降落':'空格 滑翔　Q 降低　E 升高　F 降落');
     $('altitude').classList.toggle('landing',!!p.landing);
     $('altitude').hidden=!p.flying;
     setText($('flyLabel'),p.landing?'取消降落':p.flying?'降落':'飞行');
     document.body.dataset.motion=state.drone?'drone':p.flying?'air':'walk';
   }
   const cliff=kind==='foot'&&!routeId&&control.cliff();
   const show=!state.mode&&!state.desk&&!state.ride&&!state.seatMeal&&!state.panel&&!state.clean&&
     (p.energy<99.91||p.climbing||p.gliding||p.falling||cliff||kind==='jump'&&!state.inside);
   gauge.hidden=!show;
   if(!show)return;
   const fuel=Math.round(p.energy);
   if(gauge.dataset.level!==String(fuel)){
     gauge.dataset.level=String(fuel);gauge.classList.toggle('low',fuel<21);
     dial.style.strokeDashoffset=100-fuel;
     gauge.setAttribute('aria-valuenow',String(fuel))
   }
   const tip=cliff?(coarse()?'靠近岩壁向前推':'向岩壁按住 W'):
     p.climbing?(coarse()?'上推攀爬':'空格 蹬跃 · C 松手'):
     p.gliding?'滑翔':p.falling?'下落':kind==='jump'&&!state.inside?(coarse()?'点展翼':'空格 展翼'):
     fuel<14?'恢复中':p.dash>.3?'冲刺':p.speed>6?'疾跑':'';
   setText(label,tip)
 }
function refreshHud(){
 oldMotion='';
 $('jumpTouch').textContent=state.ride?'刹车':'跳';
 $('flyLabel').textContent=p.landing?'取消降落':p.flying?'降落':'飞行';
 $('altitude').lastElementChild.textContent=p.landing?'F 取消降落　移动或上升可复飞':'Q 降低 · 悬停长按落地　E 升高　F 降落';
 $('altitude').classList.toggle('landing',!!p.landing);
 $('altitude').hidden=!p.flying;
 $('touch').hidden=!state.active||state.mode==='piano'||state.clean;
 document.body.dataset.motion=state.drone?'drone':p.flying?'air':'walk';
 document.body.classList.toggle('studying',!!state.desk);
 document.body.dataset.game=state.mode||'';
 document.body.classList.toggle('cycling',!!state.ride);
 $('dots').innerHTML=data.sites.map(s=>stamps.has(s.id)?'<i class="done"></i>':'<i></i>').join('');
 $('count').textContent=stamps.size+' / 7';
 $('mission').textContent=stamps.size===7?'纪念明信片':'校园集章';
 $('mode').textContent=state.fp?'第一人称':'第三人称';
 $('aim').hidden=!!routeId||!state.fp||state.mode==='piano'||!!state.desk;
 $('hud').hidden=state.clean||!state.active||!!state.drone;
 $('flight').hidden=!state.drone||state.clean;
}
function pointer(){
 // A framed stop uses drag-to-look. Keep the cursor available for the
 // itinerary when returning from chat, sharing or another overlay.
 if(routeId||coarse()||state.panel||!state.active||state.mode==='piano'||document.pointerLockElement||!view.requestPointerLock)return;
 try{view.requestPointerLock()?.catch(()=>{})}catch{}
}
let travelSerial=0,pendingArrival=null;
function launch(e,quick=false){
 const thisVisit=travelSerial;
 e.preventDefault();if(state.active)return;
 p.name=net.publicAvailable?'漫游者':$('name').value.trim().replace(/[<>&"']/g,'').slice(0,10)||'同学'+String(Math.floor(10+Math.random()*90));
 if(!net.publicAvailable)store.set('name',p.name);store.set('color',p.color);
 $('title').hidden=true;state.active=true;
 sounds.set(state.sound);
 actor=world.actor(p.color,p.look);
 if(net.online){
   control.reset(-227,-62,0,.065);
   // Once a seat is reserved, move idle arrivals a short way apart. A player
   // who has already moved, flown or opened a destination always keeps it.
   net.onArrival=n=>{
     const waiting=pendingArrival;pendingArrival=null;
     if(p.flying||p.speed>.1||p.air>.1||state.mode||state.ride||state.drone||state.desk||state.seatMeal||p.tray||control.keys.size)return;
     if(waiting&&waiting.serial===travelSerial&&Math.hypot(p.x-waiting.x,p.z-waiting.z)<.025){
       if(n){
         const [x,z]=arrivalPoint(waiting.site,n);
         if(routeId===waiting.site.id)routeOrigin={...waiting.site,x,z};
         control.reset(x,z,p.yaw,p.pitch,waiting.site.level||0);net.transmitPosition()
       }
       return
     }
     if(thisVisit!==travelSerial||Math.abs(p.x+227)+Math.abs(p.z+62)>.1)return;
     const x=-227+[0,1,-1,2,-2,3,-3,4][n%8]*1.17,z=-62+Math.floor(n/8)*1.237;
     if(!control.blocked(x,z,.082)){control.reset(x,z,p.yaw,p.pitch);net.transmitPosition()}
   }
 }else if(net.lan&&net.seat){
   const n=net.seat;
   control.reset(-227+[0,1,-1,2,-2,3,-3,4][n%8]*1.25,-62+(n>7?3.6:0),0,.065);
 }
 refreshHud();net.transmitPosition();
 if(quick==='tour'||entryId&&!quick){
   const named=entryId&&(route.includes(entryId)||sites[entryId].winter||sites[entryId].park||sites[entryId].walk||filmEntry==='street');
   travel(quick==='tour'&&!named?route[0]:entryId||route[0],filmEntry,entryFrame);return
 }
 if(quick){activityMenu();return}pointer();
 toast(coarse()?'左手移动，右手滑动转向。'+(net.online||net.lan?'点「聊天」和同伴说话。':'点「活动」进入北面双园。'):'Shift 冲刺　·　空格 跳跃 / 滑翔　·　N 双园　·　H 操作'+(net.online||net.lan?'　·　回车 聊天':''),3600);
}
function stopInput(){
 control?.cancelLook();control?.keys.clear();held.clear();drag=false;touch?.clear();playground?.cancel();
}
function close(resume=true){
 if(state.panel==='chat')net.talk.leave();
 state.panel='';state.preview=null;modal.hidden=true;body.replaceChildren();stopInput();
 if(resume&&state.active)pointer();
}
function panel(kind,kicker,title,text){
 clearTimeout(timeout);$('toast').hidden=true;
 const old=state.panel;
 if(old==='chat')net.talk.leave();
 state.panel=kind;state.preview=null;stopInput();if(document.pointerLockElement)document.exitPointerLock();
 modal.hidden=false;modal.className=kind;body.replaceChildren();
 if(kicker){const a=document.createElement('div');a.className='over';a.textContent=kicker;body.append(a)}
 const h=document.createElement('h2');h.textContent=title;body.append(h);
 if(text){const a=document.createElement('p');a.textContent=text;body.append(a)}
 if(old!==kind)modal.firstElementChild.scrollTop=0;
}
function node(tag,cl,parent=body,content){
 const a=document.createElement(tag);a.className=cl;if(content!=null)a.textContent=content;parent.append(a);return a;
}
function button(group,text,cb,primary=false){
 const b=node('button','btn'+(primary?' primary':''),group,text);b.onclick=cb;return b;
}
function saveCanvas(c,name){
 const a=document.createElement('a');a.download=name+'.png';a.href=c.toDataURL('image/png');a.click();
}
function photo(){
 world.draw(time,0,state.drone||p,state,null);
 saveCanvas(view,'桂林路漫游 · '+(state.drone?'航拍':locationName));toast('已生成无界面照片');
}
function shareCampus(id=''){
 if(!window.publicCampus)return;
 // Share only public, fixed camera waypoints. No name, query string,
 // invitation, network address, room code or exact player location is used.
 const origin=location.origin+location.pathname;
 const stop=canInvite(id)?id:entryId&&!state.active?entryId:null;
 const film=movieRoute.includes(stop)&&(state.active?movieMode:filmEntry===true);
 const street=streetRoute.includes(stop)&&(sites[stop].walk||(state.active?streetMode:filmEntry==='street'));
 const frame=state.active?activeFrame:entryFrame;
 const shot=frame&&stop===frame.id?frame:null;
 const suffix=shot?'&frame='+shot.number:film?'&walk=film':street&&!sites[stop].walk?'&walk=street':'';
 const href=origin+(stop?'#scene='+encodeURIComponent(stop)+suffix:'');
 const label=shot?shot.name:stop?sites[stop].name:'桂林路漫游';
 panel('share','XUHUI    /    分享校园',label,'这是同一座公共校园。打开链接，点进入即可相遇。'+(stop?'这个链接会带同学到此处集合。':'无需注册、下载或输入房间码。'));
 const wrap=node('div','invite');
 const canvas=node('canvas','qr',wrap),rows=qrMatrix(href),factor=8;
 canvas.ariaLabel='公开游玩二维码';
 canvas.width=canvas.height=(rows.length+8)*factor;
 const g=canvas.getContext('2d');g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height);g.fillStyle='#153e38';
 rows.forEach((line,y)=>{for(let x=0;x<line.length;x++)if(+line[x])g.fillRect((x+4)*factor,(y+4)*factor,factor,factor)});
 const card=node('div','details',wrap);
 node('strong','',card,shot?'西部寻景直达链接':film?'光影路线直达链接':street?'桂林路街景直达链接':stop?'地点直达链接':'公开游玩链接');
 const input=node('input','',card);input.readOnly=true;input.value=href;input.ariaLabel='公开游玩链接';input.onclick=()=>input.select();
 const row=node('div','btns',card);
 const copy=button(row,'复制链接',async()=>{
   try{await navigator.clipboard.writeText(href);copy.textContent='已复制'}
   catch{input.focus();input.select();copy.textContent=document.execCommand('copy')?'已复制':'长按或按 Ctrl+C 复制'}
 },true);
 button(row,'保存二维码',()=>saveCanvas(canvas,'桂林路漫游 · '+label+' · 二维码'));
 if(!stop&&!window.githubCampus){
   const poster=node('a','btn downloadLan',row,'下载分享海报');
   poster.href='./poster.png';poster.download='桂林路漫游·分享海报.png';
 }
 node('p','credits',body,'独立制作的校园漫游游戏，非校方作品。建筑与景观依据地图和照片作了近似重建。');
}
// For tall phones, step back from wide signs and open the lens enough to
// include the gate or inscription. Walking and dragging still use normal inputs.
const streetFov={newGate:43};
const portraitViews={
 schoolDeck:[-56.71,-87.763,-54.456,5.172,-103.57,77],
 safetyCourt:[-40.75,-88.57,-38.72,3.57,-99.43,95],
 bannerWalk:[-44.2,-87.84,-66.8,3.22,-88.22,86],
 planeClock:[-297.5,-72.2,-298.2,6.1,-56.4,79],
 sarah:[-447.73,25.25,-459.45,2.444,17.849,76],
 serviceLane:[-453.52,10.06,-455.86,6.848,-15.436,78],
 plumDining:[-451.782,-11.71,-464.46,3.648,-12.792,82],
 dormBalcony:[-456.935,-11.238,-461.74,16.722,-46.63,81],
 yellowBox:[-451.211,-22.91,-462.832,5.151,-36.328,81],
 chefWall:[-451.288,-42.688,-447.157,2.56,-39.265,76],
 netLane:[-445.026,-41.95,-445.25,3.74,-50,82],
 islandCat:[202.553,5.292,203.126,.867,3.641,47],
 lakeFlowers:[211.848,5.149,222.5,2.42,13.1,67],
 streetBus:[12.415,-24.91,9.77,1.834,-12.8,76],
 adminTower:[-54.06,11.28,-51.58,18.704,40.9,76],
 westOffice:[-133.853,7.1,-129.53,4.419,18.3,72],
 canal:[26.465,-77.751,22.861,2.658,-45.664,72],
 gateBridge:[26.47,-78.859,-19.21,4.57,-85.16,77],
 newGate:[15.446,-82.427,-19,4.665,-85.121,93],
 guilinStreet:[10.323,-70.921,-1.654,5.697,-26.37,74],
 financeFront:[15.167,-100.782,-24.8,7.84,-112.52,72],
 international:[-68.827,-65.253,-75.831,5.623,-41.693,91],
 turnstile:[-46.462,-77.359,-32.96,2.703,-78.476,78],
 whiteHouse:[-32.949,18.866,-34.827,5.071,7.07,86],
 redWalk:[-118.182,-71.537,-144.625,4.624,-55.983,99],
 lawnWalk:[-91.717,-72.727,-122.829,6.77,-61.412,88],
 xuesiGate:[-370.63,-42.938,-370.331,4.431,-56.18,85],
 dormLane:[-369.483,-65.248,-371.245,4.119,-87.792,88],
 camphorCourt:[-348.717,-38.981,-389.563,4.192,-31.21,82],
 xiangPorch:[-415.078,17.419,-414.983,3.065,5.784,78],
 archiveDoor:[-304,-104.99,-304,6.22,-124,81],
 fieldClock:[-289.6,-71.85,-298.24,3.208,-56.8,54],
 rostrum:[-227.624,-5.619,-194.732,4.988,13.226,83],
 meet:[-141.13,-70.27,-138.56,1.772,-61.72,79],
 statue:[-134.96,-59.82,-134.94,2.443,-48.51,78],
 motto:[-153.52,-56.782,-151.56,1.457,-50.51,81],
 garden:[-315.19,-70.724,-325.2,1.82,-83.45,92],
 archiveBend:[-325.699,-115.544,-296.6,3.885,-116.263,84],
 firstPath:[-237.94,-113.903,-253.863,2.855,-111.139,84],
 cedarIsland:[-339.18,-99.56,-339,10.72,-116,78],
 basketWalk:[-342.863,-38.853,-328.243,3.353,-25.515,89],
 enamel:[-209.149,-72.137,-207.64,2.205,-68.751,78],
 bowenGate:[-373.59,-96.36,-379.11,6.1,-102.94,91],
 life:[-225.055,-69.667,-227,9.052,-89.972,87]
};
function framing(site,screenRatio=world.camera.aspect){
 if(activeFrame?.id===site.id){
   const [x,z,u,y,v,fov]=activeFrame.lens;
   // Match the print's vertical field at 3:4 and leave room for signs on tall phones.
   const wide=Math.min(98,fov+Math.max(0,.75-screenRatio)*34);
   return {...site,x,z,yaw:Math.atan2(x-u,z-v),pitch:Math.atan2(y-1.696,Math.hypot(x-u,z-v)),wide}
 }
 if(site.winter){
   const portrait=Math.max(0,Math.min(1,(1.45-screenRatio)/.67));
   return {...site,wide:Math.min(95,site.wide*(1+portrait*.35)+portrait*11+Math.max(0,.75-screenRatio)*17)}
 }
 if(site.park)return {...site,wide:screenRatio<.91?80:site.wide||70};
 if(!site.photo&&!site.walk&&!streetMode)return site;
 if(screenRatio>=.9){
   const wide=site.wide||streetFov[site.id];
   if(!wide)return site;
   const aspect=Math.min(1.77778,screenRatio);
   return {...site,wide:Math.min(93,360/Math.PI*Math.atan(Math.tan(wide*Math.PI/360)*1.77778/aspect))}
 }
 const variant=portraitViews[site.id];
 if(!variant)return {...site,wide:site.id==='lifePlate'?67:site.id==='xuesi'?84:79};
 const [x,z,u,y,v,wide]=variant;
 return {...site,x,z,yaw:Math.atan2(x-u,z-v),pitch:Math.atan2(y-1.641,Math.hypot(x-u,z-v)),wide}
}
// Preserve a player's position, head angle and network seat on rotation.
// Only the camera lens changes, including when the phone's toolbars move.
addEventListener('resize',()=>{
 if(routeId&&world&&innerHeight>0)state.photoFov=framing(sites[routeId],innerWidth/innerHeight).wide||61
});
function setRoute(id){
 if(!id){parkMode=false;winterMode=false;movieMode=false;streetMode=false;activeFrame=null}
 const list=activeFrame?westFrames:chosenRoute();
 routeId=id;routeOrigin=id?framing(sites[id]):null;state.photoFov=id?routeOrigin.wide||61:0;const index=activeFrame?activeFrame.index:list.indexOf(id);
 $('itinerary').hidden=index<0;
 document.body.classList.toggle('takingPhoto',index>=0);
 if(index>=0){
   setText($('routeIndex'),(winterMode?'冬景  ':parkMode?'双园  ':activeFrame?'寻景  ':streetMode?'街景  ':movieMode?'光影  ':'实景  ')+String(index+1).padStart(2,'0')+' / '+list.length);
   setText($('routeName'),activeFrame?.name||sites[id].name);
 } 
}
function stepRoute(delta){
 if(state.ride||p.tray||state.mode||state.desk||state.drone||p.flying)return;
 if(activeFrame){visitFrame(westFrames[(activeFrame.index+delta+westFrames.length)%westFrames.length]);return}
 const list=chosenRoute(),index=list.indexOf(routeId);
 travel(list[index<0?(delta>0?0:list.length-1):(index+delta+list.length)%list.length],currentWalk())
}
function endRoute(){
 if(!routeId)return;
 setRoute('');target=nextTarget();refreshHud()
}
function album(){
 panel('album','XUHUI    /    '+stamps.size+' OF 7',stamps.size===7?'七枚印章，集齐了！':'我的校园明信片',stamps.size===7?'一教的窗、操场的风和学思湖的波纹，都留在这里。':'在金色标记附近按 E 互动。进度自动保存在本机浏览器。');
 const card=postcard(data,stamps,p.name);body.append(card);
 const row=node('div','btns');
 button(row,'保存明信片',()=>saveCanvas(card,'桂林路漫游 · 我的校园明信片'),true);
 button(row,'打开地图',openMap);button(row,'继续漫游',()=>close());
}
function room(){
 if(net.publicAvailable){
   panel('room','GUILIN ROAD    /    ONLINE','公共校园',state.active&&net.online?'约好集合点，把地点链接发给同学。按 G 挥手，按 M 查看同伴位置。':'点进入后和其他访客在同一座校园相遇。无需注册、房主或房间码。');
   const card=node('div','publicCard');
   const tag=node('b','',card,net.online?(net.ready?'公共校园 · '+(net.peers.size+1)+' 人':net.issue||'公共校园 · 免注册'):'单人漫游');tag.id='liveCount';
   const who=node('span','',card,net.name||'进入后自动分配');who.id='myName';
   const names=node('div','liveRoster',body);names.id='rosterLine';net.listPeople();
   if(state.active&&net.online){
     const meeting=node('div','meetup');
     const label=node('label','',meeting,'选个集合点');label.htmlFor='destination';
     const select=node('select','',meeting);select.id='destination';select.ariaLabel='集合点';
     const places=(title,ids)=>{
       const group=node('optgroup','',select);group.label=title;
       for(const id of ids){
         if(!canInvite(id))continue;
         const opt=node('option','',group,sites[id].name);opt.value=id;
         if(id===(routeId||target))opt.selected=true
       }
     };
     places('校门与校园生活',gathering.filter(id=>!games.includes(id)&&id!=='class216'));
     places('桥头、操场与西部生活区',streetRoute.filter(k=>!route.includes(k)));
     if(data.winterStops.length)places('冬日街拍',data.winterStops);
     if(data.parkStops.length)places('北面双园',data.parkStops);
     places('桂林路商铺',data.shopfronts.map(shop=>shop.spot));
     places('课余活动与自习',gathering.filter(id=>games.includes(id)||id==='class216'));
     places('实景取景点',route);
     select.title=sites[select.value].name;
     select.onchange=()=>{select.title=sites[select.value].name};
     button(meeting,'前往',()=>travel(select.value,currentWalk()),true);
     button(meeting,'分享地点',()=>shareCampus(select.value));
   }
   node('p','credits',body,'大厅可容纳 48 人。点「聊天」或按回车发言。同场玩家可见你的临时称呼、外套、位置、动作和发言。'+(net.issue?'当前大厅暂时连不上，可先单人漫游，稍后在这里重新加入。':'离开后角色会消失，进度保留在本机。'));
   if(window.githubCampus){
     const repo=node('a','repoLink',body,'项目与下载 ↗');
     repo.href='https://github.com/wzharbour/guilin-walk#readme';repo.target='_blank';repo.rel='noopener noreferrer'
   }
   const row=node('div','btns');
   button(row,net.online?'切换单人漫游':'加入公共校园',()=>{
     net.toggle(!net.online);$('soloStart').hidden=!net.online;if(!state.active&&!entryId)$('begin').textContent=net.online?'进入公共校园':'开始单人漫游';close();if(state.active)toast(net.online?'正在连接公共校园':'已切换到单人漫游',1300)
   });
   button(row,state.active?'分享首页':'邀请同学',()=>shareCampus());button(row,state.active?'继续游玩':'返回首页',()=>close(),true);return
 }

 panel('room','MULTIPLAYER    /    LAN',net.lan?'邀请同伴':'局域网联机',
 net.lan?'同一局域网的同学可用手机相机扫码，或在浏览器打开完整邀请链接。房主请保持启动窗口打开，最多 16 人。':'双击「局域网联机.cmd」创建房间，在新打开的页面选择“邀请好友”。同一网络的朋友可直接用浏览器加入。公开网页版可直接加入公共校园。');
 if(net.lan){
   const urls=net.invites;
   if(urls.length){
     const share=node('div','invite');
     const code=node('canvas','qr',share);code.ariaLabel='扫码加入本次局域网房间';
     const card=node('div','details',share);
     node('strong','',card,urls.length>1?'选择同一网络的地址':'本次房间地址');
     const select=node('select','',card);select.ariaLabel='选择局域网地址';
     for(const u of urls){const op=node('option','',select,new URL(u).host);op.value=u}
     const input=node('input','',card);input.readOnly=true;input.ariaLabel='邀请链接';input.onclick=()=>input.select();
     function paint(){
       input.value=select.value;
       const rows=net.codes?.[select.selectedIndex];
       code.hidden=!rows;if(!rows)return;
       const scale=8;
       code.width=code.height=(rows.length+8)*scale;
       const c=code.getContext('2d');
       c.fillStyle='white';c.fillRect(0,0,code.width,code.height);
       c.fillStyle='#102a27';
       rows.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]==='1')c.fillRect(scale*(4+x),scale*(4+y),scale,scale)});
     }
     paint();select.onchange=paint;
     button(node('div','btns',card),'复制邀请链接',async()=>{
       try{await navigator.clipboard.writeText(input.value);toast('已复制邀请链接')}
       catch{input.select();toast(document.execCommand('copy')?'已复制邀请链接':'请按 Ctrl + C 复制')}
     },true);
   }else node('p','row',body,net.ready?'未检测到局域网地址，请连接网络后重新启动房间。':'正在连接房间，若长时间无响应，请检查邀请链接或房间人数。');
   node('p','row',body,'同伴　'+([...net.peers.values()].map(q=>q.next.name).join('、')||'暂无其他玩家'));
 }
 node('p','row',body,'请仅在可信的局域网中分享。按 G 挥手，按 M 查看同伴的位置。');
 button(node('div','btns'),'返回',()=>close());
}
function filmWalk(){
 panel('film','XUHUI    /    校园光影','从琴房走到学思桥','沿《何以笙箫默》校园取景报道提到的地点散步，也逛逛三教和礼堂。12 个机位均在模型内取景。');
 const top=node('div','btns');
 button(top,'从东部校门开始',()=>travel(movieRoute[0],true),true);
 button(top,'直达红房子外廊',()=>travel('redPorch',true));
 const stops=node('div','reelList');
 for(const [i,id] of movieRoute.entries()){
   const b=button(stops,'',()=>travel(id,true));b.dataset.stop=id;
   node('b','',b,String(i+1).padStart(2,'0'));
   node('span','',b,sites[id].name)
 }
 const r=node('div','btns');button(r,'校园活动',activityMenu);button(r,'退出',()=>close());
}
function streetWalk(){
 panel('street','GUILIN ROAD    /    徐汇街景','从桂林路桥到桃李居','过桥进校，绕过商学院和西操场，再去桃李居、宿舍和绿棚小巷。用左右按钮换站，按 X 或走出取景点恢复自由漫游。');
 const top=node('div','btns');
 button(top,'从桥头出发',()=>travel(streetRoute[0],'street'),true);
 button(top,'直达雕塑草坪',()=>travel('redWalk','street'));
 const stops=node('div','reelList');
 for(const [i,id] of streetRoute.entries()){
   const b=button(stops,'',()=>travel(id,'street'));b.dataset.stop=id;
   if(routeId===id)b.setAttribute('aria-current','step');
   node('b','',b,String(i+1).padStart(2,'0'));
   node('span','',b,sites[id].name)
 }
 const r=node('div','btns');button(r,'校园活动',activityMenu);button(r,'返回漫游',()=>close());
}
function visitFrame(frame){travel(frame.id,false,frame)}
function frameWalk(){
 panel('street','XUHUI    /    西部寻景','从木栈道到绿网通道','跟着 24 个实拍角度看徐汇西部。用左右按钮换站，点站名返回目录。拖动画面能自由环顾，走出取景点或按 X 结束。');
 const top=node('div','btns');
 if(activeFrame)button(top,'恢复当前构图',()=>visitFrame(activeFrame),true);
 button(top,'从商学院出发',()=>visitFrame(westFrames[0]),!activeFrame);
 button(top,'前往桃李居',()=>visitFrame(westFrames[16]));
 const stops=node('div','reelList');
 for(const frame of westFrames){
   const b=button(stops,'',()=>visitFrame(frame));b.dataset.frame=frame.number;
   if(activeFrame===frame)b.setAttribute('aria-current','step');
   node('b','',b,frame.number);node('span','',b,frame.name)
 }
 const r=node('div','btns');button(r,'校园活动',activityMenu);button(r,'返回漫游',()=>close());
}
function enterClimb(id){
 travel(id);endRoute();
 const rock=data.scrambles.find(r=>r.id===sites[id].name);
 if(!rock)return;
 const s={id,x:rock.x,z:rock.z+rock.d/2+3.91,yaw:0};
 const [x,z]=arrivalPoint(s,net.seat||0);
 control.reset(x,z,0,.17);state.fp=false;
 refreshHud();pointer();net.transmitPosition();
 toast(coarse()?'左手向前推，贴墙上攀。点「跃」加速。':'按住 W 攀爬　·　空格蹬跃　·　C 松手',3100)
}
function winterBook(){
 if(!data.winterStops.length)return streetWalk();
 panel('winter','XUHUI    /    冬日街拍','从园门走到梧桐深处');
 const tabs=node('div','laneTabs'),page=node('section','lanePage');
 const chapters=[...new Set(data.winterStops.map(id=>sites[id].winter))];
 const render=chapter=>{
   for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.chapter===chapter));
   const ids=data.winterStops.filter(id=>sites[id].winter===chapter);
   page.replaceChildren();
   const id=ids.includes(routeId)?routeId:ids[0];
   const cover=button(page,'',()=>travel(id));cover.classList.add('laneCover');
   if(streetscapes[chapter])cover.style.setProperty('--frame','url("'+streetscapes[chapter]+'")');
   const start=String(data.winterStops.indexOf(ids[0])+1).padStart(2,'0');
   node('small','',cover,'冬日街拍　/　'+start+' — '+String(Number(start)+ids.length-1).padStart(2,'0'));
   node('strong','',cover,chapter);
   node('span','',cover,id===routeId?'回到取景点　→':'从这里出发　→');
   const list=node('div','laneFrames',page);
   for(const key of ids){
     const b=button(list,'',()=>travel(key));b.dataset.winterStop=key;
     if(key===routeId)b.setAttribute('aria-current','step');
     node('small','',b,String(data.winterStops.indexOf(key)+1).padStart(2,'0'));
     node('span','',b,sites[key].name);node('i','',b,'›')
   }
 };
 for(const name of chapters)button(tabs,name,()=>render(name)).dataset.chapter=name;
 render(sites[routeId]?.winter||chapters[0]);
 node('p','winterTip',body,'进入路线时切换为阴天。'+(coarse()?'点左右箭头换站，点站名回到目录。':'用 [ ] 换站，T 切换光线，X 退出取景。'));
 const r=node('div','btns');button(r,'校园活动',activityMenu);button(r,'返回漫游',()=>close());
}
function parkBook(){
 panel('parks','XUHUI    /    北面双园','桂林公园与康健园');
 const columns=node('div','parkSpread');
 for(const [index,key] of ['guilin','kangjian'].entries()){
   const page=node('section','gardenPage',columns);
   const stops=data.parkStops.filter(id=>sites[id].park===key);
   const start=button(page,'',()=>travel(key));start.dataset.garden=key;
   start.style.setProperty('--garden-image','url("'+covers[index]+'")');
   const title=node('strong','',start);node('b','',title,sites[key].name);
   node('small','',title,stops.filter(k=>gardenSeen.has(k)).length+' / '+stops.length+'　已到访');
   node('span','',start,'去南门　→');
   const list=node('div','gardenList',page);
   for(const id of stops){
     const item=button(list,'',()=>travel(id));item.dataset.gardenStop=id;
     if(routeId===id)item.setAttribute('aria-current','step');
     if(gardenSeen.has(id))item.classList.add('visited');
     node('small','',item,String(data.parkStops.indexOf(id)+1).padStart(2,'0'));
     node('span','',item,id===key?'南门':sites[id].name);
     if(sites[id].cliff)node('i','',item,'攀岩')
   }
 }
 const foot=node('div','gardenPractice');
 const note=node('div','',foot);node('strong','',note,'从岩壁到湖面');
 node('p','',note,coarse()?'向前推摇杆上攀，点「跃」蹬起。登顶后跳起，点「展翼」。':'按住 W 上攀，空格蹬跃，C 松手。登顶后跳起，再按空格滑翔。');
 button(foot,'去练攀爬',()=>enterClimb(sites[routeId]?.cliff?routeId:'lakeCliff'),true).id='tryClimb';
 const r=node('div','btns');
 button(r,'双园地图',()=>{selected=sites[routeId]?.park?routeId:'guilin';openMap(selected)});
 button(r,'校园活动',activityMenu);button(r,'返回漫游',()=>close());
}
function parkName(){
 if(p.z> -189)return '';
 const index=p.x<0?0:1,ring=data.precincts?.[index];
 if(!ring)return '';
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [x,z]=ring[i],[u,v]=ring[j];
   if((z>p.z)!==(v>p.z)&&p.x<x+(p.z-z)*(u-x)/(v-z))inside=!inside
 }
 return inside?index?'康健园':'桂林公园':''
}
function markPark(id){
 if(!sites[id]?.park||gardenSeen.has(id))return;
 gardenSeen.add(id);store.set('gardens',[...gardenSeen])
}
function activityMenu(){
 panel('activities','XUHUI    /    课余时光','校园活动');
 const fav=node('div','favTrips');
 if(data.parkStops.length){
   const gardens=button(fav,'北面双园',parkBook);gardens.id='gardenTour';
   node('small','',gardens,'桂林公园 · 康健园 · 攀岩滑翔　'+(coarse()?'':'N'))
 }
 if(data.winterStops.length){
   const winter=button(fav,'冬日街拍',winterBook);winter.id='winterTour';
   node('small','',winter,'园门 · 梧桐街 · 红砖楼　'+data.winterStops.length+' 站'+(coarse()?'':'　I'))
 }
 const road=button(fav,'桂林路街景',streetWalk);
 road.id='streetTour';node('small','',road,'商学院 · 一教 · 西操场 · 桃李居　'+streetRoute.length+' 站');
 const frames=button(fav,'西部寻景',frameWalk);frames.id='westFrames';
 frames.style.gridColumn='1 / -1';frames.style.minHeight='64px';
 node('small','',frames,'按实拍角度走访西部 · 24 个机位');
 const daily=button(fav,'校园生活',life.menu,true);
 node('small','',daily,'骑车 · 逛街 · 食堂点餐 · 取外卖');
 const visit=button(fav,'光影打卡',filmWalk);
 node('small','',visit,'琴房 · 学思桥 · 12 个机位');
 const row=node('div','games');
 for(const [id,title,tag,desc] of [
    ['ball','操场足球','西操场','单人练射门，好友加入后分队踢球。'],
    ['shuttle','羽毛球单打','西部 · 05 号场','与陪练或同伴对打，先到 5 分获胜。'],
    ['piano','树下钢琴','香樟苑前','点击琴键或用键盘演奏，附近同伴也能听见。'],
    ['class216','红楼自习','一教 · 二楼','按 J 入座，按 E 读板书或起身。']
 ]){
   const b=button(row,'',()=>travel(id));b.dataset.id=id;
   const cover=node('i','tile',b);cover.setAttribute('aria-hidden','true');cover.innerHTML='<svg><use href="#tile-'+id+'"/></svg>';
   const text=node('div','',b);node('small','',text,tag);node('strong','',text,title);node('span','',text,desc);
 }
 const r=node('div','btns');
 button(r,p.landing?'取消降落':p.flying?'降落':'自由飞行',()=>{close();if(state.ride||state.seatMeal||p.tray){freeFly();return}desks.stand();if(state.inside||state.drone){land();control.reset(-227,-62,0,.065)}freeFly()});
 button(r,'打开地图',openMap);button(r,net.publicAvailable?'公共校园':net.lan?'邀请同伴':'局域网联机',room);
}
function outfit(){
 panel('outfit','XUHUI    /    漫游手记','人物外观');
 const panelBox=node('div','fittingRoom');
 const frame=node('div','figure',panelBox),canvas=node('canvas','',frame);
 const style=state.preview={look:p.look,color:p.color,angle:.27,mode:0,canvas};
 const choose=node('div','fittingOptions',panelBox);
 const spin=(dir)=>{style.angle+=dir*Math.PI/5};
 const rotate=node('div','rotateFigure',frame);
 button(rotate,'‹',()=>spin(-1)).ariaLabel='向左转';
 node('small','',rotate,'拖动旋转');
 button(rotate,'›',()=>spin(1)).ariaLabel='向右转';
 let start=null;
 canvas.setAttribute('aria-label','角色三维预览，按左右方向键旋转');canvas.tabIndex=0;
 canvas.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();spin(e.key==='ArrowRight'?1:-1)}};
 canvas.onpointerdown=e=>{if(start!==null)return;start=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{
   if(start===null||!canvas.hasPointerCapture(e.pointerId))return;
   style.angle+=(e.clientX-start)/canvas.clientWidth*Math.PI*1.65;start=e.clientX
 };
 canvas.onlostpointercapture=()=>{start=null};
 function group(name,key,labels,values=labels.map((_,i)=>i)){
   node('div','fitLabel',choose,name);
   const list=node('div','fitRow '+key,choose);
   const paint=()=>Array.from(list.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(style[key]===values[i])));
   labels.forEach((label,i)=>{
     const b=button(list,label,()=>{
       style[key]=values[i];paint();
       if(key==='mode')style.angle=i===2?Math.PI+.224:.27
     });
     b.setAttribute('data-'+key,i);
     if(key==='color'){
       b.title=label;b.ariaLabel=label+'外套';b.textContent='';
       b.style.setProperty('--coat','#'+values[i].toString(16).padStart(6,'0'))
     }
   });
   paint();
 }
 group('造型','look',['利落短发','低马尾','圆框眼镜','齐耳短发']);
 group('外套','color',['松绿','朱红','湖蓝','桂黄','藤紫'],colors);
 group('预览','mode',['近景','全身','滑翔']);
 const r=node('div','btns');
 button(r,'取消',()=>close());
 button(r,'保存外观',()=>{
   if(p.look!==style.look||p.color!==style.color){
     p.look=style.look;p.color=style.color;
     store.set('look',p.look);store.set('color',p.color);
     actor.remove();actor=world.actor(p.color,p.look);net.transmitPosition()
   }
   close();toast(state.fp?'外观已保存，切换到第三人称查看':'外观已保存',1400)
 },true).id='wear';
}
function menu(){
 panel('menu','FIELD GUIDE    /    操作指南','校园漫游','点击画面锁定鼠标，按 Esc 释放。也可以按住鼠标左键拖动或使用方向键环顾。');
 const style=button(body,'人物外观',outfit);style.id='choosePerson';
 node('small','',style,(coarse()?'':'Y　·　')+'试穿与预览　→');
 const look=node('div','lookPrefs');
 const line=node('label','',look,'转向灵敏度');
 const slider=node('input','',line);slider.type='range';slider.min=35;slider.max=225;slider.step=5;
 slider.value=String(Math.round(100*state.sensitivity));
 const amount=node('output','',line,slider.value+'%');
 slider.oninput=()=>{amount.value=slider.value+'%';state.sensitivity=Number(slider.value)/100;store.set('sensitivity',state.sensitivity)};
 const toggle=button(look,state.smooth?'平滑转向':'直接转向',()=>{
   state.smooth=!state.smooth;store.set('smooth',state.smooth);
   toggle.textContent=state.smooth?'平滑转向':'直接转向';toggle.setAttribute('aria-pressed',String(state.smooth))
 });
 toggle.setAttribute('aria-pressed',String(state.smooth));toggle.title='切换镜头平滑与原始鼠标增量';
 const eye=node('div','lookPrefs');
 const angle=node('label','',eye,'第一视角视野');
 const fov=node('input','',angle);fov.type='range';fov.min=54;fov.max=84;fov.step=1;fov.value=state.eyeFov;fov.id='eyeFov';
 const value=node('output','',angle,fov.value+'°');
 fov.oninput=()=>{value.value=fov.value+'°';state.eyeFov=+fov.value;store.set('eyeFov',state.eyeFov)};
 const steady=button(eye,state.steady?'稳定视角':'步行起伏',()=>{
   state.steady=!state.steady;store.set('steady',state.steady);steady.textContent=state.steady?'稳定视角':'步行起伏';steady.setAttribute('aria-pressed',String(state.steady))
 });
 steady.setAttribute('aria-pressed',String(state.steady));steady.title='切换第一人称行走时的轻微起伏';
 const items=node('div','');items.id='controls';
 for(const [key,val] of [['WASD','移动'],['Shift / 右键','点按冲刺，按住疾跑'],['空格','跳跃，空中展翼或收翼'],['W','贴近攀岩点向上爬'],['空格 / C','攀爬时蹬跃 / 松手'],['E','互动 / 开关门'],['V','切换视角'],['F','飞行 / 降落'],['Q E','下降 / 升高或复飞'],['Enter','同场聊天'],['B','全校航拍 / 返回'],['K','校园生活与活动'],['J','入座 / 起身'],['滚轮','第三人称远近'],['M','地图与传送'],['N','双园与攀岩'],['I','冬日街拍'],['Y','人物外观'],['L','实景路线 / 下一站'],['[ ]','上 / 下一站'],['X','退出实景路线'],['G','挥手'],['T','晴日 / 日暮 / 阴天'],['P','保存照片'],['U','隐藏界面'],['H','开关菜单']]){
   if(key==='Enter'&&!net.online&&!net.lan)continue;
   const item=node('span','',items);node('b','',item,key);item.append(val)
 }
 const r=node('div','btns');
 button(r,'校园活动',activityMenu);button(r,'校园地图',openMap);button(r,'实景路线',()=>travel(routeId||route[0],currentWalk()));button(r,'桂林路街景',streetWalk);if(window.publicCampus)button(r,'分享链接',()=>shareCampus(routeId));button(r,state.drone?'落地':'校园航拍',()=>{close();fly()});button(r,'明信片',album);button(r,window.staticCampus?'项目与下载':net.publicAvailable?'公共校园':net.lan?'邀请好友':'联机指南',room);
 button(r,state.dusk?'切换阴天':state.cloudy?'切换晴日':'切换日暮',()=>{toggleTime();close()});
 button(r,state.low?'开启高画质':'切换流畅画质',()=>{state.low=!state.low;store.set('low',state.low);world.quality(!state.low);close()});
 button(r,state.sound?'关闭音效':'打开音效',()=>{state.sound=!state.sound;store.set('sound',state.sound);sounds.set(state.sound);close()});
 button(r,'回到一教南侧',()=>{life.clear();endRoute();race=null;land();control.reset(-227,-62,0,.065);target='first';refreshHud();close()});
 button(r,'继续漫游',()=>close(),true);
}
let mapWide=false,mapGroup=null,allChapters=false;
const alias={
  shops:'沿街 商店 商铺 店铺 桂林路商铺',coffee64:'咖啡馆 奶茶 64号 商铺',northShop:'桂林路北 商铺',laneShop:'新村 商铺',
  dormW7:'信息办 图文信息大楼 西7 西七 博文楼',finance:'金融 商学楼',science:'数学 物理学院 数理大楼',liberal:'文科实训楼 文科实验 实训',third:'第三教学大楼 东三教',
  thirdGlass:'第三教学楼 水杉林 玻璃走廊',teaching:'教育学院 教院 教苑楼',music:'音乐学院 琴房楼',redPorch:'琴房 红房子 何以笙箫默 何以笙萧默',bridgeLight:'学思湖 拱桥 何以笙箫默',
  canteen:'香樟园食堂 香樟苑食堂 南门',xiangWest:'香樟园 餐厅 食堂',taoli:'桃李园 桃李苑 食堂 桃李园食堂 桃李苑食堂 桃李居食堂',ziwei:'东部 紫薇园 食堂 紫薇苑食堂 紫薇园食堂',
  unesco:'联合国教师发展中心 教科文 UNESCO',party:'党校 虹漕南路',westgate:'西门 虹漕南路西门 学校西门',eastArrival:'东门 东校门',ball:'足球 踢球 足球场',shuttle:'羽毛球 球馆',piano:'钢琴 弹琴 立式钢琴',bath:'浴室 洗澡',parcel:'快递 驿站 取件 取包裹 菜鸟' ,locker:'送餐 取餐 外卖柜',cycles:'自行车 扫码骑行',gate:'西部 正门',eastgate:'东部 正门'
};
function openMap(place){
 const local=parkName();
 selected=(typeof place==='string'&&sites[place]?place:'')||routeId||(local&&data.parkStops.find(id=>sites[id].name===local))||target||(sites[state.inside?.id]?state.inside.id:selected)||'first';
 panel('map','','校园地图　·　'+stamps.size+' / 7');
 const jump=node('span','mapJump',body.querySelector('h2'));
 const category=s=>s.photo?'实景':s.yaw==null?'集章':games.includes(s.id)?'活动':['salon','tiered','class216'].includes(s.id)?'教室':s.id==='teaching'?'校园':s.category||'街景';
 const groups=['集章','公园','冬景','街景','商铺','校园','生活','宿舍','周边','活动','教室','实景'];
 const all=[...data.sites,...data.pois.filter(s=>!s.photo),...route.map(id=>sites[id])];
 const sorted=groups.flatMap(g=>all.filter(s=>category(s)===g));
 const outer=s=>s.x< -646||s.z< -334||s.x>424||s.z>286;
 const overview=s=>outer(s)||category(s)==='周边'||outer(p);
 mapWide=overview(sites[selected]);allChapters=false;
 const row=node('div','mapLayout'),chart=node('div','chart',row),canvas=node('canvas','',chart);
 canvas.id='mapCanvas';canvas.width=1600;canvas.height=900;
 const zoom=button(chart,'',()=>{
   if(sites[selected]?.winter){allChapters=!allChapters;render();return}
   if(sites[selected]?.park){input.value='';select(sites[selected].park==='guilin'?'kangjian':'guilin');return}
   mapWide=!mapWide;render()
 });zoom.className='atlasZoom';
 const shelf=node('div','mapShelf',row);
 const input=node('input','mapQuery',shelf);
 input.type='search';input.placeholder='搜公园、楼名、宿舍、店铺…';input.ariaLabel='搜索地点';input.autocomplete='off';input.maxLength=45;
 const list=node('div','',shelf);list.id='choices';
 const foot=node('div','route'),detail=node('p','',foot),controls=node('div','btns',foot);
 function select(id){
   selected=id;allChapters=false;
   if(sites[id].park||outer(sites[id])||category(sites[id])==='周边')mapWide=true;
   else if(!outer(p))mapWide=false;
   render()
 }
 const clean=t=>t.normalize('NFKC').replace(/[ ·、，.。_-]/g,'').toLowerCase();
 const searchRows=sorted.map(site=>({
   site,name:clean(site.name),group:category(site),
   terms:((site.search||'')+' '+(alias[site.id]||'')+(site.name.includes('公寓')?' 宿舍楼':'')).split(/\s+/).filter(Boolean).map(clean),
   detail:clean(site.description||'')
 }));
 function results(){
   const q=clean(input.value);
   if(!q)return sorted;
   const direct=[],other=[];
   for(const {site,name,terms,group,detail} of searchRows){
     const rank=name===q?0:terms.includes(q)?1:name.startsWith(q)?2:name.includes(q)?3:group===q?4:terms.some(t=>t.includes(q))?5:6;
     if(rank<6)direct.push({site,rank:rank-(site.storefront ? .25 : 0)});
     else if(detail.includes(q))other.push(site);
   }
   // An incidental reference in a walking description must not outrank
   // the landmark itself (e.g. 博文楼 in the old library description).
   return direct.length?direct.sort((a,b)=>a.rank-b.rank).map(q=>q.site):other
 }
 function render(){
   const scroll=list.scrollTop;list.replaceChildren();
   const valid=!input.value&&sites[selected]?.winter?data.winterStops.map(id=>sites[id]):results();
   if(!valid.length){
     node('p','noResults',list,'没有找到地点，试试“博文”或“食堂”。');
     go.disabled=aim.disabled=true;if(invite)invite.hidden=true;mapGroup=new Set();redrawMap();detail.textContent='';return
   }
   if(!valid.some(s=>s.id===selected))selected=valid[0].id;
   const site=sites[selected],group=category(site);
   if(outer(site)&&!mapWide)mapWide=true;
   mapGroup=new Set(valid.filter(s=>s.yaw!=null&&(input.value||category(s)===group)).map(s=>s.id));
   zoom.textContent=site.winter?(allChapters?'放大路段':'全部六段'):site.park?(site.park==='guilin'?'切到康健园 →':'← 切到桂林公园'):mapWide?'放大校区':'查看周边';
   zoom.hidden=!site.park&&!site.winter&&!!outer(site);
   for(const s of valid){
     const btn=button(list,'',()=>select(s.id));btn.dataset.id=s.id;btn.setAttribute('aria-pressed',String(selected===s.id));
     if(selected===s.id)btn.classList.add('current');
     node('b','',btn,stamps.has(s.id)?'✓':s.winter?String(data.winterStops.indexOf(s.id)+1).padStart(2,'0'):String(sorted.indexOf(s)+1));btn.append(s.name);node('small','',btn,Math.round(distance(p,s))+' m')
   }
   list.scrollTop=scroll;
   for(const el of jump.children)el.classList.toggle('on',el.textContent===group);
   go.disabled=aim.disabled=false;
   go.textContent=site.park?'去这里':site.photo||site.walk||site.winter?'前往取景':games.includes(site.id)?'开始活动':'传送到附近';detail.textContent=site.name+'　·　'+detailFor(site.id);
   if(invite)invite.hidden=!canInvite(site.id)||go.disabled;
   const picked=list.querySelector('.current');
   if(picked){
     const dy=picked.offsetTop-list.firstElementChild.offsetTop;
     if(dy<list.scrollTop||dy+picked.offsetHeight>list.scrollTop+list.clientHeight||input.value)list.scrollTop=Math.max(0,dy-list.clientHeight*.26)
   }
   redrawMap()
 }
 for(const g of groups)button(jump,g,()=>{
   input.value='';const head=sorted.find(s=>category(s)===g);
   if(head){select(head.id);const btn=list.querySelector('.current');list.scrollTop=btn.offsetTop-list.firstElementChild.offsetTop}
 });
 jump.children[1].dataset.parks='';jump.children[1].title='桂林公园 · 康健园 · 攀岩';
 input.oninput=()=>{list.scrollTop=0;const head=results()[0];if(head)select(head.id);else render()};
 input.onkeydown=e=>{
   if(e.key==='Escape'&&!e.isComposing)return;
   e.stopPropagation();
   if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&!go.disabled){e.preventDefault();go.click()}
 };
 canvas.onclick=e=>{
   const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;
   const hits=marks.filter(a=>x>=a.left&&x<=a.right&&y>=a.top&&y<=a.bottom);
   const h=hits.sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0];
   if(h){input.value='';select(h.id)}
 };
 const aim=button(controls,'设为目标',()=>{endRoute();race=null;target=selected;close();toast(detailFor(target))});
 const go=button(controls,'传送到附近',()=>travel(selected),true);
 const invite=net.publicAvailable?button(controls,'分享地点',()=>shareCampus(selected)):null;
 render()
}
function redrawMap(){
 const canvas=$('mapCanvas');
 if(canvas)marks=paintMap(canvas,p,[...net.peers.values()],stamps,selected,false,mapWide,mapGroup,allChapters)
}
// A long frontage may have very little depth between the kerb and a wall.
// Prefer nearby places behind the camera, then spread along the pavement.
// No individual coordinates are stored in a shared link.
const arrivalGrid=Array.from({length:23*12},(_,n)=>{
 const col=n%23,dx=((col+1)>>1)*(col%2?1:-1)*.824,dz=Math.floor(n/23)*.89;
 return [dx,dz,dx*dx+dz*dz]
}).sort((a,b)=>a[2]-b[2]);
// Map and invitation spawns at the gates face straight down the marked approaches.
// Stand abreast on the open paths, then form another row back from the roadway.
function approachGrid(s){
 const lanes=s.entryLanes;
 if(!lanes)return arrivalGrid;
 const side=Math.sign(s.x),points=[];
 // Once a post or fence cuts off a lane, don't use the space behind it.
 let clear=lanes;
 for(let row=0;row<12&&clear.length;row++){
   const depth=row*.89,x=s.x+depth*side;
   clear=clear.filter(z=>!control.blocked(x,z,.082,.36)&&(!row||!control.blocked(x-.445*side,z,.082,.36)));
   for(const z of clear)points.push([(s.z-z)*side,depth])
 }
 return points
}
function arrivalPoint(s,seat){
 const height=.082+(s.level||0)*4.12;
 // A solo visit must reject the same trunks, walls and parked vehicles as a group arrival.
 if(!seat&&!net.peers.size&&!control.blocked(s.x,s.z,height))return [s.x,s.z];
 let available=0;
 const t=Math.cos(s.yaw),u=Math.sin(s.yaw);
 let choice;
 const peers=Array.from(net.peers.values(),o=>o.next||o);
 for(const [dx,dz] of approachGrid(s)){
   const x=s.x+t*dx+u*dz,z=s.z-u*dx+t*dz;
   if((Math.abs(x)<9.4&&Math.abs(s.x)>9.4)||control.blocked(x,z,height))continue;
   if((s.photo||s.walk||s.park||s.winter)&&control.blocked(x-u*.53,z-t*.53,height+1.58,.11,true))continue;
   if(!peers.some(q=>Math.abs(q.y-(s.level||0)*4.12)<2&&Math.hypot(x-q.x,z-q.z)<.68)){
     choice=choice||[x,z];if(available>=seat)return [x,z]
   }
   available++
 }
 return choice||[s.x,s.z]
}
function travel(id,film=false,frame=null){
 activeFrame=frame?.id===id?frame:null;
 pendingArrival=null;
 travelSerial++;
 movieMode=film===true&&movieRoute.includes(id);
 streetMode=streetRoute.includes(id)&&(film==='street'||sites[id]?.walk===true);
 life.clear();desks.stand();
 const s=framing(sites[id]);target=id;selected=id;race=null;
 if(s.winter&&!winterMode){state.dusk=false;state.cloudy=true}
 winterMode=!!s.winter;
 parkMode=!!s.park;markPark(id);
 const framed=s.photo||winterMode||streetMode||parkMode||!!activeFrame;
 setRoute(framed?id:'');
 if(games.includes(id)){
   land();close(false);action=null;target=null;playground.start(id);
   if(id==='ball')pointer();
   return;
 }
 const k=net.seat||0,dx=[0,1.1,-1.1,2.2,-2.2,3.3,-3.3,4.4][k%8],dz=1.13*Math.floor(k/8);
 land();
 if(s.yaw!=null){
    const [x,z]=arrivalPoint(s,k);
    if(framed)routeOrigin={...s,x,z};
    if(net.online&&!net.ready&&net.onArrival)pendingArrival={site:s,x,z,serial:travelSerial};
   state.fp=true;control.reset(x,z,s.yaw,s.pitch,s.level||0);
 }else if(id==='lake')control.reset(208+dx,38+dz,0,-.04);
 else if(id==='track')control.reset(-239+dx,-58.65+dz,0,-.05);
 else control.reset(s.x+dx,s.z+9+dz,0,.025);
 refreshHud();close(!framed);
 if(framed){
   if(document.pointerLockElement)document.exitPointerLock();
   net.transmitPosition();toast(activeFrame?activeFrame.name+'　·　点站名可恢复构图':detailFor(id),1590)
 }else {net.transmitPosition();toast(s.name+'　·　'+detailFor(id))}
}
function earn(id,extra=''){
 sounds.stamp();
 const newly=!stamps.has(id);stamps.add(id);store.set('stamps',[...stamps]);refreshHud();
 target=nextTarget();
 const v=visits[id];
 panel('reward','XUHUI    /    '+stamps.size+' OF 7',(newly?'获得':'重温')+'「'+v.stamp+'」印章',v.win+(extra?' '+extra:''));
 const r=node('div','btns');
 if(!target){button(r,'查看完整明信片',album,true)}
 else button(r,'下一站地图',openMap);
 button(r,'继续漫游',()=>close(),true);
}
function activity(s){
 const id=s.id,v=visits[id];
 panel('visit',s.name+'    /    '+(s.x<0?'西部':'东部'),v.title,v.text);
 if(id==='track'&&store.get('record',0))node('p','row',body,'个人最快　'+store.get('record',0).toFixed(2)+' 秒');
 const row=node('div','btns column');
 if(id==='track'){
   button(row,'出发　·　顺时针一圈',()=>{
      control.reset(-239,-60.76,-Math.PI/2,-.08);race={n:0,start:performance.now()};target='track';close();
   },true);return;
 }
 if(id==='theatre'){
   button(row,state.show?'关闭灯光':'点亮舞台',()=>{
     net.sendDoor('stage',!state.show);
     if(state.show){earn(id);p.wave=2.5}else {close();toast('舞台灯已关闭')}
   },true);return;
 }
 const error=node('div','error');
 v.options.forEach((value,i)=>button(row,value,()=>{
   if(v.answer!=null&&v.answer!==i){error.textContent='再想想，线索就在刚才的文字里。';return}
   if(id==='canteen')state.boost=90;
   if(id==='lake'){state.dusk=i===1;state.cloudy=false}
   earn(id);
 }));
}
function readRoom(){
 const a=state.zone,corner=a?.kind==='nook';
 const art=corner?data.artwork.find(r=>r[0]==='history'):
   data.artwork.find(r=>!['study','history','directory'].includes(r[0])&&Math.abs(a.x-r[1])<.05&&Math.abs(p.base+2.1-r[2])<1.09);
 if(!art)return;
 const [kind,x,y,z,,,,title]=art;
 panel('reading',a.name+'    /    红楼札记',title);
 const image=world.page(art);
 if(image){const canvas=node('canvas','boardRead');canvas.width=image.width;canvas.height=image.height;canvas.getContext('2d').drawImage(image,0,0)}
 const items={
  history:['教室里的一座钟，走过了红楼的许多个秋天。','1955 年，第一教学大楼建成。次年，楼的东西两端增建了四间阶梯教室。'],
  historyLesson:['红楼两端的阶梯教室是哪一年增建的？','1956 年，四间阶梯教室让更多学生能同上一堂课。'],
  geometry:['两条直角边分别长 3 厘米和 4 厘米，斜边多长？','5 厘米。把两条直角边的平方相加，结果是 25。'],
  waves:['让波峰挤得更密，音调会怎样变化？','在相同的时间内，振动次数越多，频率越高，音调也越高。'],
  language:['试着换一个动词，写一写窗外的秋天。','“几片梧桐叶打着旋儿，贴上了教室的玻璃。” 你还可以留意叶子落下时的声音。'],
  planet:['为什么会有四季？','地轴相对公转轨道平面倾斜。地球绕太阳公转时，各地的日照时长和太阳高度随季节变化。']
 };
 const entry=items[kind]||items.history;
 node('p','',body,entry[0]);
 const extra=node('p','',body,entry[1]);extra.hidden=true;
 const r=node('div','btns');
 const show=button(r,corner?'翻开校史':'看看讲义',()=>{extra.hidden=false;show.hidden=true});
 if(!corner)button(r,'坐到课桌前',()=>{close();desks.toggle()});
 button(r,'继续漫游',()=>close(),true);
}
function identify(){
 const s=state.inside;
 near=data.sites.reduce((a,b)=>distance(p,a)<distance(p,b)?a:b);
 const onTrack=Math.hypot(Math.max(0,Math.abs(p.z-13)-42),p.x+239)<42;
 const onLake=Math.hypot(p.x-208,p.z)<40;
 const plaza=Math.abs(p.x+227)<78&&p.z>=-90&&p.z< -59;
 if(routeId&&distance(p,routeOrigin)>5.5)endRoute();
 const closest=sites[routeId]||((sites[target]&&distance(p,sites[target])<6)?sites[target]:data.pois.find(a=>distance(p,a)<6));
 if(!p.flying&&closest?.park&&distance(p,closest)<4)markPark(closest.id);
 const garden=parkName();
 locationName=(s?.id==='first'&&state.zone?((state.level+1)+'F · '+state.zone.name):s?.name)||closest?.name||garden||(plaza?'一教南侧':onTrack?'西操场':onLake?'学思湖':Math.abs(p.x)<15?'桂林路':distance(p,near)<35&&near.id!=='track'?near.name:p.x<0?'徐汇西部':'徐汇东部');
 setText($('place'),(closest?.park||garden?(closest?.park&&closest.id!==closest.park?sites[closest.park].name+' · ':''):Math.abs(p.x)<15||locationName.length>8||Math.abs(p.x)>612||p.z>245||p.z< -312||locationName.startsWith('徐汇')?'':p.x<0?'西部 · ':'东部 · ')+locationName);
 let actionLabel='';action=null;
 const door=world.doors[near.id];
 if(p.flying){
   hint.hidden=true;
   const a=state.landing;
   const phase=p.gliding?'滑翔':p.falling?'下落':a?(a.time<a.start?'移向落点':p.y<a.goal.y+2.6?'准备着陆':'降落中'):p.rising?'起飞':'飞行';
   setText($('altitude').firstElementChild,phase+'　'+(a?Math.max(0,p.y-a.goal.y).toFixed(1):Math.round(p.y))+' m');
   if(a)$('altitude').style.setProperty('--descend',(a.progress*100).toFixed(1)+'%');
   return
 }
 if(p.climbing||p.air>.3){hint.hidden=true;return}
 const nearby=!race&&!routeId&&life.current();
 if(nearby){[actionLabel,action]=nearby}
 else if(state.desk){
   actionLabel='起身回到过道';action=desks.stand
 }else if(race){
   actionLabel='退出环跑';action=()=>{race=null;toast('已结束本次环跑')};
 }else if(s?.id==='gym'||distance(p,sites.shuttle)<5.6){
   actionLabel='上场打羽毛球';action=()=>travel('shuttle')
 }else if(distance(p,sites.piano)<3.4&&p.z>11.24){
   actionLabel='在香樟苑前弹琴';action=()=>travel('piano')
 }else if(Math.abs(p.x+239)<32.7&&Math.abs(p.z-13)<52.71){
   actionLabel='加入足球场';action=()=>travel('ball')
 }else if(door&&p.base<1.5&&distance(p,near)<4.35){
   const atGate=Math.abs(p.z-near.z)<.7;
   if(door.open&&atGate){actionLabel='继续前进，穿过门廊'}
   else{
     actionLabel=(door.open?'关门':'开门')+' · '+near.name;
     action=()=>{net.sendDoor(near.id,!door.open);sounds.door();if(door.open)toast('沿中间的过道前进，在金色标记处按 E')};
   }
 }else if(s&&!s.dining&&visits[s.id]&&state.level===0&&distance(p,interiorGoal(s))<3.38){

   actionLabel=visits[s.id].title;action=()=>activity(s);
 }else if(s&&state.zone&&['classroom','lecture','nook'].includes(state.zone.kind)&&state.zone.key!=='r101'){
   actionLabel=state.zone.kind==='nook'?'阅读红楼校史':'细看课堂板书';action=readRoom
 }else if(!near.depth&&distance(p,near)<4.3){
   actionLabel=visits[near.id].title;action=()=>activity(near);
 }
 hint.hidden=!actionLabel||!!state.panel;
 if(actionLabel){
   setText(hint.querySelector('strong'),actionLabel);
   setText(hint.querySelector('kbd'),action?'E':'W');
 }
}
function interiorGoal(s){
 return {x:s.x,z:s.z-({first:9.6,canteen:9.9,theatre:10.3,wenyuan:7.7,archives:7.7}[s.id]),y:.155};
}
function objective(){
 if(routeId||p.flying||state.desk)return null;
 const local=life.goal();if(local!==undefined)return local;
 let s=state.inside||sites[target],name;
 if(race){
   const next=course[race.n];
   const elapsed=(performance.now()-race.start)*.001;
   if(distance(p,next)<5.2){
     race.n++;
     if(race.n===course.length){
       race=null;
       const record=store.get('record',0);if(!record||elapsed<record)store.set('record',elapsed);
       earn('track','用时 '+elapsed.toFixed(2)+' 秒。');return null;
     }
   }
   $('race').hidden=false;$('race').textContent='西操场　'+race.n+' / 12　·　'+elapsed.toFixed(1)+' 秒';
   return {...course[race.n],name:'检查点 '+(race.n+1)};
 }
 $('race').hidden=true;
 if(!s)return null;
 if(state.inside){
   if(!visits[s.id]||state.level!==0||s.id==='first'&&state.zone?.key!=='r101'&&distance(p,interiorGoal(s))>12)return null;
   return {...interiorGoal(s),name:visits[s.id].title}
 }
 if(s.id==='lake'&&distance(p,s)>9&&(p.z<0||Math.abs(p.x-208)>2||p.z>39))return {x:208,z:34,y:.22,name:'学思桥南岸'};
 if(s.yaw!=null&&distance(p,s)<3.5)return null;
 if(s.depth)return {x:s.x,z:s.z+1.5,y:.155,name:s.name};
 return {...s,name:s.name,y:.2};
}
function land(){
 state.drone=null;stopInput();state.redraw=true;refreshHud();
}
function freeFly(){
 if(state.ride||state.seatMeal||p.tray){toast(state.ride?'在路边按 E 还车后再起飞':'享用完餐盘里的食物后再飞吧');return}
 endRoute();
 if(state.drone){land();return}
 if(race){toast('按 E 结束环跑后可起飞');return}
 const ok=control.fly();
 if(!ok){toast(p.flying?'这里不方便降落，往开阔处飞一点。':'走到室外空地就能起飞。');return}
 if(p.landing&&!state.landing.goal.forward&&state.landing.goal.radius>2.5)toast('附近有遮挡，移向 '+Math.round(state.landing.goal.radius)+' 米外的空地',1650);
 stopInput();refreshHud();net.transmitPosition()
}
function fly(){
 if(state.ride){toast('在路边按 E 还车后再航拍');return}
 endRoute();
 if(race){toast('请先按 E 退出环跑');return}
 if(state.drone){land();return}
 stopInput();clearTimeout(timeout);$('toast').hidden=true;
 state.drone={x:-110,y:620,z:372,yaw:0,pitch:-1.0};
 state.redraw=true;refreshHud();
}
function rotate(x,y){
 if(state.mode==='piano'||state.mode==='shuttle'&&!state.fp)return;
 control.move(x,y)
}
function flyFrame(dt,wheel=0){
 const d=state.drone,c=world.camera;
 const k=key=>control.keys.has(key)&&!state.panel?1:0;
 const rate=dt*(k('ShiftLeft')||k('ShiftRight')?2.2:1);
 const v=Math.max(43,d.y*.52),forward=rate*v*(k('KeyW')-k('KeyS')+(state.stick?.f||0))+wheel*Math.cos(d.pitch),right=rate*v*(k('KeyD')-k('KeyA')+(state.stick?.r||0));
 const x=Math.sin(d.yaw),z=Math.cos(d.yaw);
 d.x=clamp(d.x+right*z-forward*x,data.boundaries[0]-50,data.boundaries[1]+50);
 d.z=clamp(d.z-forward*z-right*x,data.boundaries[2]-50,data.boundaries[3]+75);
 d.y=clamp(d.y+rate*v*(k('KeyE')-k('KeyQ'))+wheel*Math.sin(d.pitch),55,860);
 c.position.set(d.x,d.y,d.z);c.rotation.set(d.pitch,d.yaw,0,'YXZ');c.updateMatrixWorld();
 return true;
}
function switchView(){endRoute();control.cancelLook();if(state.drone)land();state.fp=!state.fp;
 if(state.mode==='ball')p.pitch=state.fp?-.514:-.22;
 if(state.mode==='shuttle'){p.yaw=state.side===1?0:Math.PI;p.pitch=state.fp?.072:-.128}
 refreshHud();if(!p.flying&&!state.mode)toast(state.fp?'第一人称':'第三人称',1050)}
function wave(){if(state.ride||p.tray)return;p.wave=2.45;net.transmitPosition();toast('向同伴挥手',1200)}
function toggleTime(){
 const twilight=!state.dusk&&!state.cloudy;
 state.cloudy=state.dusk;state.dusk=twilight;
 toast(state.dusk?'日暮 · 灯火初上':state.cloudy?'阴天 · 梧桐冬色':'晴日 · 林间漫步',1500)
}
function interact(){if(state.active&&!state.panel&&!state.mode&&!state.drone&&!p.climbing){identify();action?.()}}
function setup(){
 $('startTour').onclick=e=>launch(e,'tour');
 $('shareCampus').onclick=()=>shareCampus();
 $('prevScene').onclick=()=>stepRoute(-1);$('nextScene').onclick=()=>stepRoute(1);
 $('routeStop').onclick=()=>winterMode?winterBook():parkMode?parkBook():activeFrame?frameWalk():streetMode?streetWalk():movieMode?filmWalk():openMap();$('exitTour').onclick=endRoute;
 // A pointer click on a HUD control should not steal the next Enter from chat.
 // Keep focus for Tab users and native keyboard activation.
 $('hud').addEventListener('click',e=>{
   const action=e.target.closest('button');
   if(e.detail>0&&action&&action===document.activeElement)action.blur()
 });
 $('shareSpot').onclick=()=>shareCampus(routeId);$('shotSave').onclick=photo;
 $('fly').onclick=freeFly;$('backFly').onclick=land;
 $('play').onsubmit=e=>launch(e);$('quickStart').onclick=e=>launch(e,true);$('lobby').onclick=room;
 $('miniBox').onclick=openMap;$('close').onclick=()=>close();$('options').onclick=menu;$('activities').onclick=activityMenu;
 $('quest').onclick=album;$('hint').onclick=interact;$('swap').onclick=$('sportView').onclick=switchView;$('wave').onclick=wave;
 $('pianoView').onclick=()=>{state.pianoCam=!state.pianoCam;$('pianoView').textContent=state.pianoCam?'看全景':'看琴键'};
 modal.onclick=e=>{if(e.target===modal)close()};
 addEventListener('blur',stopInput);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopInput()});
 view.addEventListener('contextmenu',e=>{if(state.active&&!state.panel&&!state.mode)e.preventDefault()});
 view.addEventListener('mousedown',e=>{
   if(e.button===2&&state.active&&!state.panel&&!state.mode&&!state.drone&&!e.sourceCapabilities?.firesTouchEvents){
     e.preventDefault();control.keys.add('Sprint');control.dash();return
   }
   if(!state.active||state.panel||e.button!==0||state.mode==='piano'||e.sourceCapabilities?.firesTouchEvents)return;
   drag=true;
   if(state.mode){playground.press();return}
   pointer()
 });
 addEventListener('mouseup',e=>{if(e.button===2)control.keys.delete('Sprint');if(e.button===0){drag=false;if(!state.panel)playground.release()}});
 let lockedAt=-Infinity;
 document.addEventListener('pointerlockchange',()=>{
   if(document.pointerLockElement===view)lockedAt=performance.now();
   else{control.cancelLook();drag=false}
 });
 addEventListener('mousemove',e=>{
   if(!state.active||state.panel||(!drag&&document.pointerLockElement!==view))return;
   // Ignore synthetic cursor recentring on the first locked event only.
   const justLocked=performance.now()-lockedAt<70;lockedAt=-Infinity;
   if(justLocked&&(Math.abs(e.movementX)>innerWidth*.28||Math.abs(e.movementY)>innerHeight*.32))return;
   rotate(e.movementX,e.movementY)
 },{passive:true});
 view.addEventListener('wheel',e=>{if(state.active&&!state.panel)state.drone?flyFrame(0,-clamp(e.deltaY,-170,170)*state.drone.y*.0014):control.scroll(e.deltaY)});
 addEventListener('keydown',e=>{
   const k=e.code;
   if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.keyCode===229)return;
   if(state.panel){
     if(!e.repeat&&(k==='Escape'||(state.panel==='map'&&k==='KeyM')||(state.panel==='menu'&&k==='KeyH')||(state.panel==='activities'&&k==='KeyK')||(state.panel==='winter'&&k==='KeyI')||(state.panel==='parks'&&k==='KeyN')||(state.panel==='outfit'&&k==='KeyY'))){e.preventDefault();close(k!=='Escape')}
     return;
   }
   if(!state.active)return;
   if((k==='Enter'||k==='NumpadEnter')&&!(e.target instanceof HTMLButtonElement)){
     e.preventDefault();
     if(!e.repeat){
       if(net.online||net.lan)net.talk.open();
       else if(!state.mode)toast(net.publicAvailable?'按 H 进入公共校园，联机后按回车聊天':'聊天需要联机，按 H 查看联机方式',2600)
     }
     return
   }
   if(k==='Escape'){stopInput();if(state.mode)playground.stop();else if(state.ride)life.release();else if(state.seatMeal)life.stand();else desks.stand();return}
   if(k==='Space'||k.startsWith('Arrow'))e.preventDefault();
   if(state.mode==='piano'){
      e.preventDefault();if(!e.repeat)playground.piano.key(k,true);return
   }
   if(e.repeat&&!held.has(k))return;
   control.keys.add(k);
   if(e.repeat||held.has(k))return;
   held.add(k);
   if(state.mode){
     if(k==='KeyE'||k==='KeyM'||k==='KeyK'){
       stopInput();playground.stop();
       if(k==='KeyM')openMap();if(k==='KeyK')activityMenu();return
     }
     if(k==='Space'){playground.press();return}
     if(k==='KeyR'){playground.act('reset');return}
     if(state.mode==='ball'&&k==='KeyQ'){playground.findBall();return}
     if(state.mode==='ball'&&k==='KeyC'){playground.act('hit',-1);return}
     if(!['KeyU','KeyV','KeyP','KeyT'].includes(k))return
   }
   if(k==='KeyJ'){if(state.seatMeal)life.stand();else if(!state.ride&&!p.tray)desks.toggle();return}
   if(k==='KeyL'||k==='BracketRight'||k==='BracketLeft'){e.preventDefault();stepRoute(k==='BracketLeft'?-1:1);return}
   if(k==='KeyX'&&routeId){endRoute();return}
   if((k==='ShiftLeft'||k==='ShiftRight')&&!state.drone){control.dash();return}
   if(k==='KeyC'&&p.climbing){control.drop();return}
   if((state.drone||p.flying)&&['KeyE','KeyQ'].includes(k))return;
   if(state.drone&&k==='Space')return;
   const cb={KeyF:freeFly,KeyB:fly,KeyV:switchView,KeyE:interact,KeyM:openMap,KeyN:parkBook,KeyI:winterBook,KeyY:outfit,KeyG:wave,KeyH:menu,KeyK:activityMenu,KeyT:toggleTime,KeyP:photo,Space:control.jump,KeyU:()=>{state.clean=!state.clean;refreshHud()}};
   cb[k]?.();
 });
 addEventListener('keyup',e=>{
   control.keys.delete(e.code);held.delete(e.code);
   if(state.panel==='chat')return;
   if(state.mode==='piano')playground.piano.key(e.code,false);
   else if(e.code==='Space')playground.release()
 });
}
let last=0,graphicsOut=false,leavingPage=false;
addEventListener('pagehide',e=>{leavingPage=!e.persisted});
addEventListener('pageshow',()=>{leavingPage=false});
function loadingProblem(message,low=false){
  $('loading').hidden=false;$('loadText').textContent=message;
  if($('reloadGame'))return;
  const btn=node('button','btn primary',$('loading'),low?'用流畅画质重新进入':'重新加载');
  btn.id='reloadGame';
  btn.onclick=()=>{if(low)store.set('low',true);location.reload()};
  if(window.publicCampus){
    const poster=node('a','btn',$('loading'),'先看校园海报');
    poster.href='./poster.png'
  }
}
// Static geometry has been handed to WebGL. A new context must rebuild
// those buffers. Keep user progress and offer a reduced-load restart.
view.addEventListener('webglcontextlost',e=>{
  if(leavingPage)return;
  e.preventDefault();graphicsOut=true;state.active=false;stopInput();
  if(document.pointerLockElement)document.exitPointerLock();
  if(net?.publicAvailable&&net.online)net.toggle(false);
  loadingProblem('图形连接中断。可关闭多余的游戏页面，再用流畅画质进入。',true)
});
function loop(now){
 if(graphicsOut||leavingPage)return;
 if(!state.active&&now-last<85||state.panel&&now-last<56&&!net.lan){requestAnimationFrame(loop);return}
 const dt=clamp((now-last)*.001,.001,.085);last=now;time+=dt;
 const auto=p.landing;
 control.tick(dt);
 if(state.active)actionHud();
 if(!auto&&p.landing){refreshHud();net.transmitPosition()}
 if(auto&&!p.landing){
   refreshHud();net.transmitPosition();
   if(!state.clean)toast(p.flying?'继续飞行':'已平稳落地',980)
 }
 sounds.frame(dt,p,state);
 const visible=state.drone?flyFrame(dt):control.camera();
 playground.tick(dt);
 let mark=null;
 if(state.active){
   actor.pose(p,dt,visible);
   desks.update();life.update();
   if(!state.drone&&!state.mode){identify();mark=objective()}else{hint.hidden=true;$('race').hidden=true;action=null}
   if(mark&&distance(p,mark)>4.25&&!state.panel&&(!action||race||state.dish)&&![...net.peers.values()].some(q=>distance(q,mark)<5&&distance(q,p)<42)){
     setText(tag,mark.name+'　'+Math.round(distance(p,mark))+' m');
     world.positionHud(tag,mark.x,mark.y+(mark.y<.19?2.22:2.6),mark.z,true);
   }else tag.hidden=true;
   if(now>=nextMap){
     nextMap=now+100;
     if(state.panel==='map')redrawMap();
     else if(!state.mode&&!state.drone&&!state.panel&&!state.clean)paintMap($('mini'),p,[...net.peers.values()],stamps,target,true);
     $('boost').hidden=state.boost<=0;if(state.boost>0)setText($('boost'),'加速 '+Math.ceil(state.boost)+'s');
   }
 }
 walk(dt,p,state);net.draw(dt);
 if(state.preview)world.preview(state.preview);
 world.draw(time,dt,state.drone||p,state,!state.clean&&mark&&distance(p,mark)<64&&distance(p,mark)>3.5?mark:null);
 requestAnimationFrame(loop);
}
init().catch(e=>{
 console.error(e);
 if(!graphicsOut)loadingProblem('无法载入校园，请确认浏览器支持 WebGL 2 并启用了硬件加速。');
});
