import {distance} from './motion.js';

// All meal tickets and rental codes are fictional. Neither feature connects to
// a payment service, asks for location or opens the device camera.
const recipes={
 canteen:['脆底鲜肉馅，配一小碟香醋','青葱慢熬，拌上细面','糯米蒸糕，点上糖桂花'],
 taoli:['雪菜、黄鱼与热汤','浓油赤酱，配青菜和白饭','薄皮小笼，蘸姜丝醋'],
 ziwei:['一碗小馄饨，配蛋皮和葱花','菌菇、时蔬与细米线','酱汁拌饭，配笋片和小青菜']
};
const palette=['#cc7042','#347361','#966048'];
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const $=id=>document.getElementById(id);
export function campusLife(args){
 const {world,data,control,net,state:s,p,toast,sounds,panel,close,node,button,body,earn,refreshHud,store,travel,endRoute}=args;
 const touch=matchMedia('(pointer:coarse)').matches;
 const {traffic}=world,served=new Set(store.get('flavours',[]));
 const hud=$('daily'),line=$('streetlight');
 function hudText(t){
   hud.hidden=!t;if(t&&hud.textContent!==t)hud.textContent=t
 }
 const rank=b=>String(1001+b.id);
 const serviceName={bath:'学生浴室',locker:'取餐柜',parcel:'菜鸟驿站',guard:'门卫服务岗'};
 let item=null,order=0,mail=+store.get('parcel',0)||0;
 const nearestSeat=hall=>{
   let best=Infinity,chair;
   const peers=net.lan||net.online?[...net.peers.values()]:null;
   for(const a of hall.seats){
     const d=Math.hypot(p.x-a[0],p.z-a[1]);
     if(d>=best)continue;
     if(peers?.some(q=>Math.hypot(q.x-a[2],q.z-a[3])<.59))continue;
     if(control.blocked(a[0],a[1],.061,.288))continue;
     best=d;chair=a
   }
   return chair&&{chair,d:best}
 };
 function stand(){
   const seat=s.seatMeal;if(!seat)return;
   control.reset(seat.x,seat.z,seat.yaw,seat.pitch);s.fp=seat.fp;
   p.seated=false;p.mode='';s.seatMeal=null;
   refreshHud();net.transmitPosition()
 }
 function taste(){
   if(!item)return;
   const meal=item;served.add(meal.h.id+meal.i);store.set('flavours',[...served]);
   item=null;s.dish=null;p.tray=0;s.boost=90;
   if(s.seatMeal)stand();
   earn('canteen',meal.h.name+' · '+meal.name+'　已尝过 '+served.size+' / 9 道校园餐点。跑步加速 90 秒。')
 }
 function sit(hall){
   const near=nearestSeat(hall);if(!near){toast('附近没有空位，可以在窗口选择打包');return}
   const a=near.chair;
   s.seatMeal={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,angle:a[4],fp:s.fp};
   Object.assign(p,{x:a[2],z:a[3],yaw:a[4],dir:a[4],seated:true,speed:0,air:0,mode:'meal',pitch:-.586});
   s.fp=true;control.keys.clear();control.cancelLook();control.locate();
   refreshHud();net.transmitPosition();toast('已入座，按 E 享用'+item.name,1850);
 }
 function dining(h){
   panel('meal','DINING    /    今日校园餐单',h.name,'选一个窗口取餐，再到餐桌边坐下。游戏内点餐免费。');
   const opts=node('div','mealList');
   h.menu.forEach((name,i)=>{
     const el=button(opts,'',()=>{
       item={h,i,name};p.tray=i+1+3*['canteen','taoli','ziwei'].indexOf(h.id);s.dish=name;
       sounds.stamp();close();toast('已取到'+name+'，走到标记的空位旁按 E 入座。',2900)
     });
     el.dataset.dish=i;
     const img=node('i','dishMark',el);
     img.style.setProperty('--dish',palette[i]);img.textContent='0'+(i+1);
     const t=node('div','',el);
     node('strong','',t,name);node('small','',t,recipes[h.id][i]);
     node('b','',el,served.has(h.id+i)?'已尝':'取餐')
   });
   node('small','mealCount',body,'口味手记　'+served.size+' / 9　 ·　香樟苑　桃李居　紫薇苑')
 }
 function mealChoice(){
   panel('meal','DINING    /    餐盘',item.name,'可在餐厅入座享用，也可以在这里吃完继续漫游。');
   const row=node('div','btns');
   button(row,'继续找座位',()=>close());button(row,'现在享用',taste,true);
 }
 function setupBike(b){
   if(b.busy||p.flying||s.ride||s.seatMeal||s.inside)return;
   if(item){mealChoice();return}
   endRoute();
   panel('rent','GUILIN ROAD    /    自行车','扫码骑行','对准车把上的游戏码。仅在校园游戏内解锁，免费骑行。');
   const wrap=node('div','scanPanel');
   const slot=node('div','scanner',wrap),cv=traffic.scan(b);
   cv.ariaLabel='校园单车 '+rank(b);slot.append(cv);
   node('div','sweep',slot);
   const detail=node('div','',wrap);
   node('small','',detail,'校园单车　/　'+rank(b));
   const title=node('strong','',detail,'正在识别车码…');
   node('p','',detail,touch?'左摇杆前进和转向，右下角按住刹车，停靠后点还车。':'W 前进，A / D 转弯，空格刹车。靠边后按 E 还车。');
   const btns=node('div','btns'),unlock=button(btns,'识别中',()=>{
     if(btns.dataset.ready!=='1'||s.panel!=='rent')return;
     if(b.busy){toast('这辆车已被同伴骑走');close();return}
     const start=clearStand(b);
     if(!start){toast('车旁空间不够，换一辆试试');close();return}
     const [x,z,yaw]=start;
     control.reset(x,z,yaw,-.129);
     s.ride=b;s.rideDistance=0;p.crank=0;
     Object.assign(p,{mode:'bike',bike:b.id,dir:yaw,wave:0,seated:true});
     s.fp=false;
     close();sounds.door();refreshHud();net.transmitPosition();
     toast('已解锁 '+rank(b)+' 号车　·　'+(touch?'左右滑动转向':'方向键或鼠标转向　·　空格刹车'),2550)
   },true);
   unlock.disabled=true;
   button(btns,'暂不骑行',()=>close());
   setTimeout(()=>{
     if(!slot.isConnected||s.panel!=='rent')return;
     if(!traffic.verify(b,cv)){title.textContent='车码未读清，靠近后重试';return}
     slot.classList.add('read');btns.dataset.ready='1';title.textContent='识别成功';unlock.textContent='解锁骑行';unlock.disabled=false
   },880)
 }
 function clearStand(b){
   const side=Math.sign(b.x)||1;
   const test=(x,z,yaw)=>{
     if(control.blocked(x,z,.066,.37)||control.blocked(x-.87*Math.sin(yaw),z-.87*Math.cos(yaw),.07,.24))return;
     return [x,z,yaw]
   };
   for(const delta of [0,.44,-.57,1.38,-1.31]){
     const a=test(b.x+side*2.17,b.z+delta,side>0?0:Math.PI);
     if(a)return a
   }
   return test(p.x,p.z,p.yaw)||test(p.x,p.z,p.yaw+Math.PI)
 }
 function release(force=false){
   if(!s.ride)return true;
   const b=s.ride;
   if(!force&&(Math.abs(p.x)<10.66||s.inside||p.y>.46||inLane(p))){
     toast('先把车骑到路边空地再还车',1600);return false
   }
   // All clients use the same home stand when a rental ends. Each new user
   // can find it again at the marked place, even after the former rider left.
   const meters=Math.round(s.rideDistance||0),fp=s.fp;
   Object.assign(b,b.home);
   const x=p.x,z=p.z,yaw=p.yaw;
   control.reset(x,z,yaw,-.096);p.bike=null;p.seated=false;p.mode='';s.ride=null;s.fp=fp;
   refreshHud();net.transmitPosition();
   if(!force)toast('已锁车，单车已归还原车架'+'　·　本次骑行 '+meters+' 米',2200);
   return true
 }
 function inLane(q){
   return Math.abs(q.x-(-622+.024*q.z))<8.38||Math.abs(q.z-(q.x<0?283-q.x*.133:282-q.x*.211))<8.9
 }
 function clear(){
   if(s.ride)release(true);
   if(s.seatMeal)stand();
   item=null;p.tray=0;s.dish=null;hudText('');line.hidden=true
 }
 // Souvenirs live only in the same local browser as the stamp book.
 const frontages=(data.shopfronts||[]).slice().sort((a,b)=>a.front[1]-b.front[1]);
 const keepsakes=new Set((store.get('streets',[])||[]).filter(s=>frontages.some(a=>a.name===s)));
 const districtFor=z=>z< -100?'northShop':z<50?'shops':z<165?'coffee64':'laneShop';
 const zoneNames={northShop:'画材与花店',shops:'书屋和面包房',coffee64:'桂林路 64 号',laneShop:'新村小吃'};
 function lookAround(){
   panel('promenade','GUILIN ROAD    /    逛店手记','沿街十六间','点店名直达门前，按 E 收下店里的小物。已找到 '+keepsakes.size+' / '+frontages.length+' 款。');
   const groups=node('div','shopZones');
   for(const [key,label] of Object.entries(zoneNames)){
     const box=node('div','shopGroup',groups),row=node('div','shopChoice',box);
     node('strong','',row,label);button(row,'前往',()=>travel(key));
     const list=node('ul','',box);
     for(const f of frontages.filter(a=>districtFor(a.front[1])===key)){
       const got=keepsakes.has(f.name);
       const entry=node('li',got?'kept':'',list);
       node('b','',entry,got?'✓':'○');const door=button(entry,f.name,()=>travel(f.spot));door.className='shopLink';door.title='前往'+f.name;node('small','',entry,got?f.item:'待收集')
     }
   }
   const links=node('div','btns');
   button(links,'校园生活',menu);button(links,'返回街头',()=>close(),true)
 }
 function browse(a){
   const [,x,z,name,thing,kind]=a;
   const index=frontages.findIndex(s=>s.name===name),already=keepsakes.has(name);
   const food=['TEA','COFFEE','BAKERY','NOODLES','KITCHEN','GROCERY','PASTRY','DESSERT'].includes(kind);
   panel('shop','桂林路西侧    /    '+zoneNames[districtFor(z)],name);
   const ticket=node('div','shopTicket');
   node('small','',ticket,'NO. '+String(index+1).padStart(2,'0')+'    ／    '+kind);
   node('strong','',ticket,thing);node('span','',ticket,already?'已收入逛店手记':food?'尝一口，获得 45 秒加速':'来自桂林路的纪念物');
   node('b','',ticket,already?'留念':'徐汇');
   const row=node('div','btns');
   button(row,food?'尝一尝':already?'继续逛街':'收下纪念物',()=>{
     const fresh=!keepsakes.has(name);
     keepsakes.add(name);store.set('streets',[...keepsakes]);
     if(food)s.boost=Math.max(s.boost,45);
     if(fresh)sounds.stamp();
     close();toast(fresh&&keepsakes.size===frontages.length?'沿街十六间，全部逛过了！':thing+'　·　'+(food?'加速 45 秒　':'')+keepsakes.size+' / '+frontages.length,2100)
   },true);
   button(row,'逛店手记',lookAround);button(row,'离开',()=>close())
 }
 function service(a){
   const [k,,,id]=a;
    if(k==='shop'){browse(a);return}
   if(k==='guard'||k==='bath'){
     panel('life','XUHUI    /    校园指引',serviceName[k],k==='guard'?'欢迎来徐汇。选一处目的地，我带你到附近。':'浴室只开放外部参观。附近有宿舍、食堂和快递驿站。');
     const row=node('div','btns column');
     for(const [name,to] of (k==='guard'?[['去取外卖','locker'],['找共享单车','cycles'],['去博文楼信息办','dormW7'],['看琴房长廊','redPorch']]:[['西区公寓','dormW1'],['桃李居东门','taoli'],['菜鸟驿站','parcel']]))button(row,name,()=>travel(to));
     return
   }
   if(k==='parcel'){
     const things=['学思湖书签','梧桐叶明信片','红砖楼徽章','桂花便签'];
     panel('life','XUHUI    /    校园驿站','包裹已到站','凭游戏取件码打开寄存格，收集校园纪念品。');
     node('div','parcelCode',body,'A － '+(122+mail%12)+' － '+(67+mail%25));
     button(node('div','btns'),'取件',()=>{
       const gift=things[mail%things.length];mail++;store.set('parcel',mail);
       sounds.stamp();panel('life','XUHUI    /    已取件',gift,'已收集 '+Math.min(4,mail)+' / 4 款纪念品。');
       button(node('div','btns'),'收好',()=>close(),true)
     },true);
     return
   }
   panel('life','DELIVERY    /    '+id+' 号柜','取一份校园外卖','这是游戏里的模拟取餐柜。点击闪亮的格口，取走今天的点心。');
   const cells=node('div','lockerCells'),winner=(Number(id.at(-1))*3+order*5)%12;
   for(let i=0;i<12;i++){
     const b=button(cells,String(i+1).padStart(2,'0'),()=>{
       if(i!==winner){toast('看一下亮灯的格口');return}
       const snack=['葱油饼','豆浆和包子','桂花条头糕'][order++%3];
       sounds.door();s.boost=Math.max(s.boost,45);close();toast('已取出'+snack+'　·　获得 45 秒加速',2000)
     },i===winner);b.ariaLabel=(i===winner?'打开已亮灯的':'检查')+(i+1)+' 号格口'
   }
 }
 function nearService(){
   let near,d=3.339;
   for(const a of data.services||[]){const n=Math.hypot(p.x-a[1],p.z-a[2]);if(n<d){near=a;d=n}}
   return near
 }
 function current(){
   if(s.ride)return ['还车 · '+Math.round(s.rideDistance||0)+' m',()=>release()];
   if(s.seatMeal&&item)return ['享用'+item.name,taste];
   if(s.desk||p.flying||s.mode||s.drone)return;
   const h=s.inside;
   if(h?.dining){
     const d=Math.hypot(p.x-h.counter[0],p.z-h.counter[1]);
     if(item){
       if((nearestSeat(h)?.d??100)<2.19)return ['坐下享用'+item.name,()=>sit(h)];
       return ['查看餐盘 · '+item.name,mealChoice]
     }
     if(d<5.99)return ['窗口点餐 · '+h.name,()=>dining(h)]
   }
   if(s.inside&&!s.inside.shop)return;
   const a=nearService();
   if(a)return [a[0]==='shop'?'逛一逛 · '+a[3]:a[0]==='guard'?'向保安问路':a[0]==='locker'?'取外卖 · '+a[3]:a[0]==='parcel'?'领取校园包裹':'查看生活区指引',()=>service(a)];
   const bike=traffic.nearby(p);
   if(bike&&p.air<.15)return ['扫码骑行 · '+rank(bike)+' 号车',()=>setupBike(bike)];
   if(item)return ['享用'+item.name,taste]
 }
 function goal(){
   if(s.ride||s.seatMeal)return null;
   const h=s.inside;
   if(!h?.dining)return;
   if(item){
     const q=nearestSeat(h);
     return q?{x:q.chair[0],z:q.chair[1],y:.12,name:'餐桌空位'}:null
   }
   return {x:h.counter[0],z:h.counter[1],y:.21,name:'点餐窗口'}
 }
 function update(){
   const near=Math.abs(p.x)<18.2&&Math.abs(p.z+85)<14.8&&!s.drone&&!p.flying&&!s.panel&&!s.mode;
   line.hidden=!near;
   if(near){
     const stage=traffic.signal(-85),msg=(stage.walk?'行人绿灯':'行人红灯')+'　'+Math.ceil(stage.left)+' s';
     if(line.textContent!==msg){line.textContent=msg;line.classList.toggle('walk',stage.walk)}
   }
   if(s.ride){
     if(s.peers.size&&[...s.peers.values()].some(o=>o.mode==='bike'&&o.bike===p.bike&&o.next.seat<net.seat)){
       release(true);toast('同伴已先解锁，试试下一排车');return
     }
     hudText('骑行　'+Math.round(p.speed*3.6)+' km/h　·　'+(touch?'长按刹车，停稳还车':'空格刹车　E 还车'))
   }else if(item)hudText('餐盘　'+item.name+'　·　'+(s.seatMeal?'按 E 享用':'找一张空桌'));
   else hudText('')
 }
 function menu(){
   panel('life','CAMPUS LIFE    /    徐汇日常','校园生活','选一处出发。走到柜台、单车或门岗前，按 E 或点击互动提示。');
   const row=node('div','lifeList');
   for(const [id,title,desc] of [['cycles','扫码骑行','桂林路上的共享单车'],['shops','沿街商铺','桂林路 · 走进书屋和面包房'],['coffee64','咖啡与点心','桂林路 64 号 · 咖啡店与甜品铺'],['xiangWest','香樟苑','西门 · 鲜肉生煎、葱油拌面'],['taoli','桃李居','东门 · 黄鱼面和大排饭'],['ziwei','紫薇苑','西门 · 小馄饨与砂锅米线'],['locker','取一份外卖','校门口的取餐柜'],['parcel','拆校园包裹','菜鸟驿站 · 纪念品 '+Math.min(mail,4)+'/4']]){
     const b=button(row,'',()=>travel(id));b.dataset.id=id;
     node('strong','',b,title);node('small','',b,desc)
   }
    const links=node('div','btns');button(links,'逛店手记　'+keepsakes.size+'/'+frontages.length,lookAround);button(links,'回到游戏',()=>close())
 }
 return {goal,current,menu,clear,release,stand,update,service,lookAround}
}
