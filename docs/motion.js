import {traversal} from './traverse.js';
import {MathUtils as math} from 'three';
const {sin,cos,hypot,abs,min,max}=Math;
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export function steps(data,world,p,state){
 const moves=traversal(data,p,state);
 let elapsed=0,jumpQueue=0,grace=0,sailBuffer=0;
 const doors=Object.values(world.doors);
 const keys=new Set();
 const widths={first:24,archives:16.6,canteen:39,wenyuan:46,theatre:32};
 const halls=(data.halls||[]).map(h=>({...h,c:cos(h.angle),s:sin(h.angle),dining:true}));
 const hallAt=(x,z)=>halls.find(h=>{
    const a=x-h.x,b=z-h.z;
    return abs(a)<55&&abs(b)<55&&abs(a*h.c-b*h.s)<h.w*.5&&abs(b*h.c+a*h.s)<h.d*.5
 });
 const ordinary=data.sites.filter(s=>s.depth&&s.id!=='first'&&(!halls.length||s.id!=='canteen')),first=data.sites.find(s=>s.id==='first');
 const stair=data.stairs[0],rise=stair[4],base=.082;
 const [ax,az,aw,ad]=data.lecture,[gx,gz,gw,gd]=data.gym;
 const inGym=(x,z)=>abs(x-gx)<gw/2&&abs(z-gz)<gd/2;
 const inLecture=(x,z)=>abs(x-ax)<aw/2&&z<az&&z>az-ad;
 const inHall=(x,z)=>{const dx=abs(x+227),v=-90-z;return dx<12&&v>=0&&v<=16.18||dx>=12&&dx<35&&v>=1.12&&v<=16.5};
 const inStair=(x,z)=>abs(x-stair[0])<2.405&&z<=stair[1]&&z>=-105.27;
 const levelOf=y=>math.clamp(Math.round((y-base)/rise),0,4);
 const balcony=(x,z,h)=>abs(x+227)<8.8&&z> -90&&z< -86.33&&levelOf(h)===1;
 const shops=(data.shopfronts||[]).map((q,i)=>({...q,shop:true,id:'localShop'+i}));
 const shopAt=(x,z)=>x> -29&&x< -19.53&&shops.find(q=>x>q.front[0]-q.depth&&abs(z-q.front[1])<q.width/2);
 const indoor=(x,z,h=.05)=>inHall(x,z)||balcony(x,z,h)?first:inLecture(x,z)?{id:'auditorium',name:'109 阶梯教室'}:inGym(x,z)?{id:'gym',name:'西部羽毛球馆'}:shopAt(x,z)||hallAt(x,z)||ordinary.find(s=>z<s.z&&z>s.z-s.depth&&abs(x-s.x)<(s.width||widths[s.id])/2);
 const floorInfo=(x,z,y)=>{
   let level=levelOf(y);
   const zone=data.zones.find(k=>k.level===level&&abs(x-k.x)<k.w/2&&abs(z-k.z)<k.d/2);
   if(zone)return zone;
   if(inHall(x,z))return {key:inStair(x,z)?'stair':'passage',level,name:inStair(x,z)?'东楼梯':'拱廊',kind:'hall'};
 };
 const pitchMax=1.3;
 const [west,east,north,south]=data.boundaries||[-650,437,-392,395];
 const bridge=(x,z)=>{
    if(z>-203)return 0;
    for(const [cx,cz,w,d,a,h] of (data.bridges||[])){
      const dx=x-cx,dz=z-cz,u=dx*cos(a)-dz*sin(a),v=dz*cos(a)+dx*sin(a);
      if(abs(u)<w/2&&abs(v)<d/2)return .079+h*(1-4*v*v/d/d)
    }
    return 0
 };
 const deck=(x,z)=>{
     for(const [cx,cz,w,d,h,angle=0] of data.decks||[]){
       const a=x-cx,b=z-cz;
       if(abs(a*cos(angle)-b*sin(angle))<=w/2&&abs(a*sin(angle)+b*cos(angle))<=d/2)return h
     }
     return 0
 };
 const wet=(x,z)=>{
   if(x>19&&x<33&&data.canal?.spans.some(([a,b])=>z>a&&z<b))return true;
   if(z<-205){
     if(bridge(x,z)||deck(x,z))return false;
     for(const r of (data.ponds||[])){
       let inLake=false;
       for(let i=0,j=r.length-1;i<r.length;j=i++){
         const [a,b]=r[i],[c,d]=r[j];
         if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inLake=!inLake
       }
       if(inLake)return true
     }
   }
   if(x<140||x>310||z< -100||z>90||hypot(x-208,z)<9.28||(abs(x-208)<2.15&&z>=7.5&&z<=34.3))return false;
   let inside=false;
   for(let i=0,j=data.lake.length-1;i<data.lake.length;j=i++){
     const [a,b]=data.lake[i],[c,d]=data.lake[j];
     if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
   }
   return inside;
 };
 const portico=data.portico;
 const ua=portico&&cos(portico[2]),va=portico&&sin(portico[2]);
 const land=(x,z,prior=.046)=>{
   if(z< -205){
     const cliff=moves.shelf(x,z);if(cliff)return cliff.h;
     const bh=bridge(x,z);if(bh)return bh;
     const terrace=deck(x,z);if(terrace)return terrace;
   }
   if(portico&&abs(x-portico[0])<24.6&&abs(z-portico[1])<13.5){
     const [cx,cz,,half,front,step,rise,count]=portico;
     const u=(x-cx)*ua-(z-cz)*va, v=(z-cz)*ua+(x-cx)*va;
     if(abs(u)<half&&v>0&&v<=front+step*count)
       return .052+rise*math.clamp(count-Math.floor((v-front)/step),1,count);
     if(v>=0&&v<12.26)return .091;
   }
   if(z< -84.1&&z> -271.25&&abs(x+109.7)<6.16){
     const d=abs(x+109.7);
     if(d>4.105&&abs(z+155.638)>4.227&&abs(z+173.4)>4.227&&abs(z+217.68)>4.227&&z< -84.34&&z>-267.76)return .15;
     return .062;
   }
   if(shopAt(x,z))return .112;
   if(inGym(x,z))return .153;
   if(inLecture(x,z))return z<az-ad+3.1?.301:.087;
   if(inHall(x,z)||balcony(x,z,prior)){
     let h=levelOf(prior)*rise;
     if(inStair(x,z)){
       const t=math.clamp((stair[1]-z)/stair[2],0,1);
       const pitch=(x<stair[0]?t:2-t)*rise/2;
       h=math.clamp(pitch+Math.round((prior-base-pitch)/rise)*rise,0,rise*4);
     }
     if(balcony(x,z,prior))return 4.36;
     if(abs(x+227)<34.98&&abs(x+227)>12)h=min(h,rise*3);
     if(z< -102.38&&z> -104.96&&[-29.25,-17.75,0,17.75,29.25].some(u=>abs(x+227-u)<3.99))h+=.122;
     return base+h;
   }
   if(x>=-318&&x<=-151.09&&z>=-79.222&&z<=-76.695&&(x< -236.4||x> -217.52))return .154;
   if(abs(x+227)<33&&z>=-84.114&&z< -79.222&&abs(x+227)>9.317)return .165;
   if(x>=-320&&x<=-149&&z>=-76.75&&z< -69.198)return .061;
   if(x< -286&&x> -454){
     if(x< -395&&z> -40&&z<15){
       for(const [cx,cz,a] of data.mealPorches||[]){
         const u=abs((x-cx)*Math.cos(a)-(z-cz)*Math.sin(a)),v=(z-cz)*Math.cos(a)+(x-cx)*Math.sin(a);
         if(u>6.25||v>6.43||v< -1.413)continue;
         if(v<0&&u<1.87)return .071+.34*(1+v/1.413);
         if(v>=0&&v<2.177)return .416;
         if(v>=2.177&&u>=3.704)return .083+.329*(6.433-v)/4.256;
         if(v>=2.177&&v<3.49)return .152+.088*math.clamp(2-Math.floor((v-2.27)/.402),0,2)
       }
     }
     if(x< -344.68&&x> -394.68&&abs(z+38.375)<1.268)return .145;
     if(x> -376.18&&x< -364.52&&z> -98.1&&z< -42.83)return .088;
     if(x>-347&&x<-331&&z>-125&&z<-107&&hypot(x+339,z+116)<4.351)return .457;
     if(x>=-331&&x<=-292&&z>=-44&&z<=22)return .084;
     if(x>=-344.9&&x<=-331&&z>=-150&&z<30){
       if(x< -342.667&&z<29.23&&z> -94.4&&abs(z+73.69)>3.78&&abs(z+42.91)>3.53&&abs(z-11.89)>4.283)return .146;
       return x>=-332.91&&z>-48&&z<28?.126:.078
     }
     if(x> -335&&x< -288&&abs(z+68.2)<1.09)return .129;
     if(abs(x+304)<3.193&&z< -121.84&&z> -124.1)return .102;
   }
   if(abs(x+404.3)<.965&&abs(z-12.355)<.963)return .243;
   if(abs(x-208)<2.24&&z>=8&&z<=34){const u=(z-8)/26;return .16-.10*u+1.4*Math.sin(Math.PI*u)**1.32}
   if(hypot(x-208,z)<9.5)return .16;
   if(x>=19&&x<=34){
     const gap=min(abs(z+85),abs(z-87.5));
     if(gap<8)return gap>4.71?.175:.125
   }
   if(x>=-42&&x<=-25&&abs(z+78.315)<3.178)return .15;
   if(x>=-116&&x<=-103.4&&z>-84.1&&z<-40)return .174;
   if(x>=-188&&x<=-31&&z>-87&&z< -60){
     const gap=z+(x<-149?73:x< -107?73+(x+149)/6:80+(x+107)*5/88);
     if(gap>3.71&&gap<8.22||gap< -3.68&&gap> -5.87)return .151;
     if(abs(gap)<3.78)return .07;
     if(gap>=8.22)return .057
   }
   if(abs(x)<11&&abs(z+85)<4)return .08;
   const west=hypot(max(0,abs(z-13)-42)/(z< -29?.857:1),x+239),east=hypot(max(0,abs(z-109)-25),x-339);
   if(west<=42||east<=40)return west<33||east<31?.128:.092;
   if(indoor(x,z))return .061;
   return .046;
 };
 const grid=new Map();
 const lookup=(x,z)=>Math.floor(x/10)+Math.floor(z/10)*256;
 for(const r of [...data.colliders,...data.hits3d]){
   const [x,z,w,d,h,low=-2]=r;
   for(let i=Math.floor((x-w/2-1)/10);i<=Math.floor((x+w/2+1)/10);i++)
    for(let j=Math.floor((z-d/2-1)/10);j<=Math.floor((z+d/2+1)/10);j++){
      const id=i+j*256;if(!grid.has(id))grid.set(id,[]);
      grid.get(id).push([x-w/2,z-d/2,x+w/2,z+d/2,h,low]);
    }
 }
 function blocked(x,z,y,r=.32,cam=false){
   if(x<west||x>east||z<north||z>south)return true;
   if(z< -205&&y<(moves.shelf(x,z)?.h||0)-.15)return true;
   if(!cam&&(wet(x,z)||world.traffic?.blocked(x,z,y,r)))return true;
   for(const door of doors){
     const u=x-door.s.x,v=z-door.s.z,a=door.s.angle||0;
     const dx=abs(u*cos(a)-v*sin(a)),dz=abs(v*cos(a)+u*sin(a));
     if(y<3.39&&dx<1.8+r&&dz<.17+r&&(door.t<.86||y>3.07))return true;
     if(cam&&dx<6&&dz<3.3&&y>3.31&&y<4.34)return true;
   }
   for(const [x1,z1,x2,z2,h,low] of grid.get(lookup(x,z))||[]){
     if(y>h+.02||y+(cam?0:1.58)<low-.02)continue;
     if(x+r>x1&&x-r<x2&&z+r>z1&&z-r<z2)return true;
   }
   return false;
 }
 const grid3D=data.overhead,roofGrid=grid3D?atob(grid3D.halfMetres):'';
 function surface(x,z){
   if(!grid3D)return 0;
   const x0=Math.floor((x-grid3D.origin[0])/grid3D.step),z0=Math.floor((z-grid3D.origin[1])/grid3D.step);
   if(x0<0||x0>=grid3D.cols||z0<0||z0>=grid3D.rows)return 0;
   return (roofGrid.charCodeAt(x0+z0*grid3D.cols)||0)*.5
 }
 function clearance(x,z){
   let ht=surface(x,z);
   for(const [l,a,r,b,h] of grid.get(lookup(x,z))||[])if(x>l-.7&&x<r+.7&&z>a-.7&&z<b+.7)ht=max(ht,min(80,h));
   if(abs(z+85)<16&&abs(x+19)<4)ht=max(ht,10);
   if(abs(x)<11){
     // The buses are mobile and excluded from the static roof map.
     ht=max(ht,3.84);
     if(abs(z+85)<4)ht=max(ht,7)
   }
   return ht+1.6;
 }
 let vx=0,vz=0,vy=0,pace=0,zoom=5.8;
 let approach=null,lift=null,pressDown=0,launchLift=0;
 let groundEye=NaN,eyeSpeed=0,priorFp=false;
 const atRest=()=>{groundEye=NaN;eyeSpeed=0};
 function followStep(floor){
   if(!Number.isFinite(groundEye)||abs(floor-groundEye)>.64||state.photoFov){
     groundEye=floor;eyeSpeed=0;return floor
   }
   // Critical damping on stairs. Jump arcs and looking around stay direct.
   const rate=21,offset=groundEye-floor,tail=eyeSpeed+rate*offset,k=Math.exp(-rate*lastStep);
   groundEye=floor+(offset+tail*lastStep)*k;eyeSpeed=(eyeSpeed-rate*tail*lastStep)*k;
   return groundEye
 }
 const unit=n=>math.clamp(n,0,1);
 const ramp=n=>{const t=unit(n);return t*t*(3-2*t)};
 const glide=n=>{const t=unit(n);return t*t*t*(10+t*(-15+6*t))};
 const mix=(a,b,t)=>a+(b-a)*t;
 function clearFlight(){
   lift=approach=null;state.landing=null;pressDown=launchLift=sailBuffer=0;atRest();
   p.flare=0;p.handReach=1;p.bank=0;
   p.wings=0;p.settle=0;p.landing=false;p.rising=false;p.glideSpeed=0
 }
 // Integrate deltas exactly once per frame. The residual is in radians,
 // not a target absolute orientation, so game poses and warps cannot fight it.
 let yawLeft=0,pitchLeft=0,extension=-1,armMode='',showBody=true;
 let lastMode='',lastStep=1/60,frameWall=0;
 function cancelLook(){yawLeft=0;pitchLeft=0}
 function arm(allowed,kind){
   if(armMode!==kind||extension<0)extension=allowed;
   else if(allowed<extension)extension=allowed; // a wall always wins
   else extension+=(allowed-extension)*(-Math.expm1(-lastStep*9.8));
   armMode=kind;
   // Separate thresholds keep the head out of frame at a tight corner.
   showBody=extension>(showBody?.86:1.08);
   return extension
 }
 function locate(){
   state.inside=p.flying?null:indoor(p.x,p.z,p.base);
   state.zone=state.inside?floorInfo(p.x,p.z,p.base):null;
   state.level=levelOf(p.base);
 }
 function reset(x,z,yaw=0,pitch=.018,level=0){
   if(state.seatMeal){state.seatMeal=null;p.mode='';p.seated=false}
   if(state.ride){state.ride=null;p.mode='';p.bike=null;p.seated=false}
   if(state.desk){state.fp=state.desk.fp;p.mode='';p.seated=false;state.desk=null}
   keys.clear();cancelLook();extension=-1;vx=vz=vy=pace=elapsed=jumpQueue=grace=frameWall=0;clearFlight();moves.reset();
   const h=land(x,z,base+level*rise);
   Object.assign(p,{x,z,y:h,base:h,yaw,dir:yaw,pitch,air:0,speed:0,wave:0,flying:false,kick:0,swing:0});
   locate();state.redraw=true;
 }
 reset(-227,-62,0,.073);
 // Find a patch with foot, head and overhead clearance. Run the expensive
 // search only at the pilot's request. The path itself is continuous.
 function landingTarget(){
   const a=p.yaw+Math.PI;
   // When braking above open ground use a short glide along the velocity
   // vector, but never trade a clear vertical descent for a roof crossing.
   const speed=hypot(vx,vz),coast=min(5.2,speed*.167,max(0,p.y-1)*.71);
   const ring=(radius,forward=false)=>{
     let best=null;
     for(let i=0;i<(radius===0||forward?1:32);i++){
       const angle=forward?Math.atan2(vx,vz):a+(i&1?1:-1)*Math.ceil(i/2)*Math.PI/16;
       const x=p.x+radius*sin(angle),z=p.z+radius*cos(angle);
       if(abs(x)<10.68||x<west+1||x>east-1||z<north+1||z>south-1||indoor(x,z)||wet(x,z))continue;
       const y=land(x,z);
       if(blocked(x,z,y,.51)||clearance(x,z)>3.75||y>2)continue;
       if(sides.some(([dx,dz])=>wet(x+dx,z+dz)||abs(land(x+dx,z+dz)-y)>.25))continue;
       // Traverse above every obstacle on the approach, including irregular eaves.
       let deck=0;
       const n=Math.ceil(radius/.52);
       for(let j=0;j<=n&&n;j++){
         deck=max(deck,clearance(mix(p.x,x,j/n),mix(p.z,z,j/n))+.23);
       }
       if(forward&&deck>p.y+.025)continue;
       const cost=radius+.21*max(0,deck-p.y)+.014*i;
       if(!best||best.cost>cost)best={x,y,z,deck,cost,radius,forward};
       if(deck<=p.y+.25)break
     }
     return best
   };
   if(coast>.35){
     const line=ring(coast,true)||ring(coast*.45,true);
     if(line)return line
   }
   let best=null;
   for(let radius=0;radius<93;radius+=radius<25?.8:1.45){
     if(best&&radius>best.cost+.6)break;
     const target=ring(radius);
     if(target&&(!best||target.cost<best.cost))best=target;
     if(best?.radius===0)break
   }
   return best
 }
 const sides=[[.39,0],[-.39,0],[0,.39],[0,-.39]];
 function riseTo(y,duration){
   atRest();pressDown=0;
   lift={time:0,from:p.y,to:y,duration,blend:p.wings||0,flare:p.flare||0};
   p.rising=true;p.flying=true;p.air=p.speed=0;vx=vz=vy=0;state.redraw=true;locate()
 }
 function abortLanding(){
   if(!approach)return;
   state.landing=approach=null;p.landing=false;
   const top=max(p.y,clearance(p.x,p.z)+.1,land(p.x,p.z)+2.8);
   riseTo(top,.39+.04*Math.sqrt(max(0,top-p.y)))
 }
 function fly(){
   if(p.flying){
     if(approach){abortLanding();return true}
     const goal=landingTarget();
     if(!goal)return false;
     lift=null;p.rising=false;p.landing=true;p.falling=p.gliding=false;
     const top=max(p.y,goal.deck);
     const up=top-p.y>.01?.39+Math.sqrt(top-p.y)*.186:0;
     const across=goal.forward?max(.38,goal.radius*3/max(.1,hypot(vx,vz))):goal.radius?.42+goal.radius*.083:0;
     const drop=max(0,top-goal.y);
     const down=.55+min(1.42,Math.sqrt(drop)*.255)+drop*.021;
     // Overlap traverse and descent only where the sampled flight corridor allows it.
     const margin=unit((top-goal.deck)/(drop+.01));
      const overlap=goal.radius?min(across,down*.47*margin):0;
     const start=up+across-overlap;
     state.landing=approach={goal,x:p.x,y:p.y,z:p.z,top,up,across,start,down,
       blend:p.wings||0,entryFlare:p.flare||0,duration:start+down,progress:0,time:0};
     p.speed=vx=vz=vy=0;state.redraw=true;return true
   }
   if(state.inside||state.mode||state.desk||state.ride||state.seatMeal)return false;
   elapsed=grace=jumpQueue=sailBuffer=0;moves.reset(false);
   p.wings=p.settle=0;
   const y=max(p.y+3.6,clearance(p.x,p.z)+.22);
   riseTo(y,.58+.19*Math.sqrt(y-p.y));return true;
 }
 function transfer(dt){
   const a=approach||lift,old=p.y,ox=p.x,oz=p.z;
   a.time=min(a.duration,a.time+dt);
   if(approach){
     const t=a.time,traverse=a.across?unit((t-a.up)/a.across):1;
      const side=a.goal.forward?1-(1-traverse)**3:glide(traverse);
     const down=glide((t-a.start)/a.down);
     a.progress=t/a.duration;
     p.x=mix(a.x,a.goal.x,side);p.z=mix(a.z,a.goal.z,side);
     p.y=t<a.up?mix(a.y,a.top,glide(t/a.up)):mix(a.top,a.goal.y,down);
     const h=p.y-a.goal.y;
      const flare=ramp((t-a.start)/.32)*ramp((6.7-h)/5.1);
      p.flare=max(a.entryFlare*(1-ramp(t/.36)),flare*ramp((a.duration-t)/.23));
      p.wings=a.blend*ramp((a.duration-t)/min(.57,a.down*.68));
      p.bank=(p.bank||0)*Math.exp(-dt*8);
     if(t>=a.duration){
       p.x=a.goal.x;p.z=a.goal.z;p.y=a.goal.y;p.air=0;
       p.flying=false;clearFlight();p.settle=.31;pace=0;state.redraw=true
     }
   }else{
     const u=glide(a.time/a.duration);
     p.y=mix(a.from,a.to,u);p.wings=mix(a.blend,1,u);p.flare=a.flare*(1-u);p.bank=0;
     if(a.time>=a.duration){lift=null;p.rising=false;p.wings=1}
   }
   p.base=p.y;p.dir=p.yaw;p.speed=p.flying?hypot(p.x-ox,p.z-oz,p.y-old)/max(.001,dt):0;
   p.glideSpeed=p.flying?hypot(p.x-ox,p.z-oz)/max(.001,dt):0;p.wave=max(0,p.wave-dt);locate()
 }
 function move(x,y){
   if(!Number.isFinite(x+y))return;
   const speed=state.sensitivity||1;
   yawLeft-=x*.0023*speed;
   pitchLeft-=y*.0021*speed;
 }
 const pressed=k=>keys.has(k)?1:0;
 // Input outside the physics step is consumed on the next update. Keep a
 // short landing buffer and a grace interval when running off an overlook.
 const input=()=>[pressed('KeyW')-pressed('KeyS')+(state.stick?.f||0),pressed('KeyD')-pressed('KeyA')+(state.stick?.r||0)];
 function dash(){return moves.dash(...input())}
 function startJump(){
   vy=state.inside?.id==='first'?3.62:state.inside?5.44:6.66;
   jumpQueue=grace=sailBuffer=p.settle=0;elapsed=.0001;
 }
 function leaveRock(){
   vx=0;vz=1.87;vy=0;p.base=land(p.x,p.z);p.air=max(0,p.y-p.base);elapsed=.25
 }
 function drop(){
   if(p.climbing&&moves.drop())leaveRock();
   else if(p.gliding)moves.fold()
 }
 function jump(){
   if(state.drone||state.mode||state.panel||state.desk||state.ride||state.seatMeal)return;
   if(p.climbing){moves.boost();return}
   if(p.gliding){moves.fold();return}
   if(p.rising||p.landing)return;
   if(!p.flying&&(!p.air&&!elapsed||grace>0)){startJump();return}
   // Preserve a second tap that arrived before the jump visibly cleared the ground.
   // A held key still counts only once. Clear the intent on a grab or a teleport.
   if(!p.flying&&!state.inside&&vy>0&&elapsed<=.045){
     sailBuffer=.14;return
   }
   if(p.flying||!state.inside&&p.air>.22&&elapsed>.045){
     const airborne=p.flying;
     if(moves.open()){
       // A wing slows the descent. Opening it never gives a second impulse.
       vy=min(airborne?0:2.86,max(-4.8,vy));p.base=p.y;
       launchLift=!airborne&&moves.shelf(p.x,p.z) ? .795 : 0;
       elapsed=grace=jumpQueue=sailBuffer=0;state.redraw=true;locate();return
     }
   }
   if(!p.flying&&vy<0&&p.air<.46)jumpQueue=.135;
 }
 function groundAt(x,z){
   const y=land(x,z);
   return !indoor(x,z)&&!blocked(x,z,y,.34)&&abs(x)>10.68?y:null
 }
 function touchDown(y){
   const s=min(1,hypot(vx,vz)/6.8);
   vx*=.62;vz*=.62;vy=p.air=elapsed=grace=jumpQueue=0;
   p.base=p.y=y;p.flying=false;p.speed=6.8*s;
   moves.reset(false);clearFlight();p.settle=.31;state.redraw=true;locate()
 }
 function descend(dt,fb,lr){
   // Integrate in short steps so fast dives cannot tunnel through a tree,
   // a parapet or the elevated rock platforms, even at a low frame rate.
   const target=moves.sail(dt,fb,lr,pressed('KeyQ'));
   // Keep the first fraction of a second shallow when leaving the lip.
   // Lift never raises the avatar or applies a second jump impulse.
   if(launchLift>0){
     launchLift=max(0,launchLift-dt);
     if(p.gliding&&!pressed('KeyQ')&&moves.shelf(p.x,p.z))target.sink*=1-.93*ramp(launchLift/.274)
   }
   const k=-Math.expm1(-dt*(p.gliding?5.5:2.15));
   vx+=(target.x-vx)*k;vz+=(target.z-vz)*k;
   if(p.gliding)vy+=(-target.sink-vy)*(-Math.expm1(-dt*(vy>0?5:7)));
   else vy=max(-24,vy-dt*19.6);
   const n=max(1,Math.ceil(hypot(vx,vz,vy)*dt/.18));
   for(let j=0;j<n;j++){
     const x=p.x+vx*dt/n,z=p.z+vz*dt/n,y=min(245,p.y+vy*dt/n);
     const deck=land(x,z);
     // The conservative overhead map also covers tree crowns. Below a
     // canopy, use the detailed foot and head colliders to reach the path.
     const solid=blocked(x,z,y,.34,true)||blocked(x,z,y+1.47,.28,true);
     // The half-metre overhead raster rounds up and extends beyond a cliff.
     // There the exact deck and side colliders above are authoritative.
     const roof=surface(x,z);
     const buffer=(grid3D?.step||0)*1.19+.35;
     const shelf=z< -205&&(data.scrambles||[]).some(a=>abs(x-a.x)<=a.w/2+buffer&&
       abs(z-a.z)<=a.d/2+buffer&&roof<=a.h+.64);
     const high=!shelf&&roof>2.3&&p.y>=surface(p.x,p.z)-.1&&y<roof+.08&&y>deck+.56;
     const edge=x<west+1||x>east-1||z<north+1||z>south-1;
     if(!solid&&!high&&!edge&&!indoor(x,z)&&(!(abs(x)<10.68)||y>4.3)&&(!wet(x,z)||y>1.1)){
       p.x=x;p.z=z;
     }else{
       vx=vz=0;
       if(high||abs(p.x)<10.68||wet(p.x,p.z)||groundAt(p.x,p.z)==null){
         recover();return
       }
     }
     const floor=land(p.x,p.z);
     if(y<=floor+.04&&vy<=0){
       const clear=groundAt(p.x,p.z);
       if(clear==null){recover();return}
       touchDown(clear);return
     }
     if(blocked(p.x,p.z,y,.3,true)||y<1.13&&wet(p.x,p.z)||abs(p.x)<10.68&&y<4.36){
       recover();return
     }
     p.y=max(y,floor)
   }
   p.flare=mix(p.flare||0,p.gliding?.83*ramp((2.9-p.y+land(p.x,p.z))/2.62):0,-Math.expm1(-dt*7));
   p.glideSpeed=hypot(vx,vz);p.speed=hypot(p.glideSpeed,vy);p.base=p.y;p.wave=0;locate()
 }
 function recover(){
   // Keep position continuous on obstruction. The existing landing planner
   // searches both banks and, if needed, flies around overhanging roofs.
   p.gliding=p.falling=false;state.redraw=true;
   if(fly())approach.recovery=true;
   else riseTo(max(p.y+.4,clearance(p.x,p.z)+.2),.71);
 }
 function aim(dt){
   const d=state.drone,a=d||p;
   const mode=d?'drone':state.mode||'walk';
   if(!state.active||state.panel||mode==='piano'||mode==='shuttle'&&!state.fp){cancelLook();return}
   const minPitch=d?-1.565:state.mode==='ball'?-1.39:state.fp?-1.515:-1.24;
   const maxPitch=d?-.055:state.mode==='ball'?.53:pitchMax;
   const tau=state.smooth===false?0:(state.mode?.013:state.fp?.016:.023);
   const t=tau? -Math.expm1(-dt/tau):1;
   // Keyboard rotation is already time based. Only filter changes of rate.
   yawLeft+=dt*(d?1.48:2.12)*(pressed('ArrowLeft')-pressed('ArrowRight'));
   pitchLeft+=dt*(d?1.3:1.54)*(pressed('ArrowUp')-pressed('ArrowDown'));
   pitchLeft=math.clamp(pitchLeft,minPitch-a.pitch,maxPitch-a.pitch);
   a.yaw+=yawLeft*t;a.pitch=math.clamp(a.pitch+pitchLeft*t,minPitch,maxPitch);
   yawLeft*=1-t;pitchLeft*=1-t;
   if(abs(yawLeft)<1e-6){a.yaw+=yawLeft;yawLeft=0}
   if(abs(pitchLeft)<1e-6){a.pitch=math.clamp(a.pitch+pitchLeft,minPitch,maxPitch);pitchLeft=0}
 }
 function tick(dt){
   lastStep=dt;
   const mode=state.drone?'drone':state.mode;
   if(lastMode!==mode){cancelLook();lastMode=mode;extension=-1}
   aim(dt);
   for(const door of doors){
     if(door.s.hall){
       let open=!p.flying&&distance(p,door.s)<4.32;
       if(!open&&state.peers?.size)for(const q of state.peers.values())if(!q.flying&&distance(q,door.s)<4.3){open=true;break}
       door.open=open
     }
     if(!door.open&&abs(p.z-door.s.z)<.58&&abs(p.x-door.s.x)<1.95&&door.t>.85)continue;
     door.move(dt);
   }
   if(!state.active||state.panel||state.drone||state.mode==='piano'){vx=vz=p.speed=0;return}
   // Keep the duration of a burst, climbing boost or sail independent of
   // the display rate. Camera input and doors still run once per frame.
   const n=state.mode||state.ride||state.desk||state.seatMeal?1:max(1,Math.ceil(dt*120-1e-8));
   for(let i=0;i<n;i++)advance(dt/n)
 }
 function advance(dt){
   if(state.mode==='shuttle'&&!state.fp)p.yaw=state.side===-1?Math.PI:0;
   if(state.seatMeal){
      const d=state.seatMeal;
      vx=vz=vy=p.speed=0;p.dir=d.angle;
      p.pitch=math.clamp(p.pitch,-1.185,.716);
      const a=p.yaw-d.angle;p.yaw=d.angle+math.clamp(Math.atan2(sin(a),cos(a)),-1.45,1.45);
      p.wave=max(0,p.wave-dt);return
   }
   if(state.desk){
      vx=vz=vy=p.speed=0;p.dir=0;p.pitch=math.clamp(p.pitch,-1.11,.97);p.yaw=math.clamp(p.yaw,-1.32,1.32);
     p.wave=max(0,p.wave-dt);return
   }
   const [fb,lr]=input();
   moves.clock(dt);
   if(p.climbing){
     vx=vz=vy=0;
     if(!moves.climb(dt,fb,lr))leaveRock();
     locate();return
   }
   if(p.gliding||p.falling){
     if(pressed('KeyE')){
       p.gliding=p.falling=false;
       riseTo(max(p.y+1.38,clearance(p.x,p.z)+.15),.67)
     }else descend(dt,fb,lr);
     return
   }
   const sprint=pressed('ShiftLeft')||pressed('ShiftRight')||pressed('Sprint');
   p.settle=max(0,(p.settle||0)-dt);
   if(p.flying&&(approach||lift)){
     if(approach&&(!approach.recovery&&(abs(fb)+abs(lr)>.12||pressed('Space'))||pressed('KeyE')))abortLanding();
     transfer(dt);return
   }
   if(state.ride){
      // Mouse and touch look steer, with a limited handlebar turn rate.
      p.yaw-=lr*dt*1.956;
      const turn=p.yaw-p.dir;
      p.dir+=math.clamp(Math.atan2(sin(turn),cos(turn)),-2.944*dt,2.944*dt);
      const want=pressed('Space')?0:fb<0?fb*2.58:fb*(sprint?12.28:8.42);
      const stopping=pressed('Space')||abs(want)<abs(vx);
      vx+=math.clamp(want-vx,-dt*(stopping?12.6:5.25),dt*(stopping?9.8:4.677));
      if(abs(vx)<.006)vx=0;
      const ox=p.x,oz=p.z,dx=-sin(p.dir),dz=-cos(p.dir),n=max(1,Math.ceil(abs(vx*dt)/.112));
      for(let i=0;i<n;i++){
        const x=p.x+dx*vx*dt/n,z=p.z+dz*vx*dt/n,y=land(x,z,p.base);
        const front=vx<0?-.51:.862;
        if(indoor(x,z)||abs(y-p.base)>.253||blocked(x,z,y,.35)||blocked(x+dx*front,z+dz*front,y,.217)){vx=0;break}
        p.x=x;p.z=z;p.y=p.base=y
      }
      p.speed=hypot(p.x-ox,p.z-oz)/max(.00001,dt);
      state.rideDistance=(state.rideDistance||0)+hypot(p.x-ox,p.z-oz);
      p.crank=(p.crank+p.speed*dt*(vx<0?-1:1)*1.09)%(2*Math.PI);
      p.wave=max(0,p.wave-dt);state.boost=max(0,state.boost-dt);locate();return
   }
   const moving=hypot(fb,lr)>.06;
   const run=state.mode||state.inside||p.flying?sprint:moves.run(dt,moving,sprint);
   const top=p.flying?(run?52:20):state.mode==='shuttle'?(run?6.9:4.9):
     state.mode==='ball'?(run?10.8:6.7):state.inside?.id==='first'?(run?5:2.92):
     run?(state.boost>0?13:9.6):4.9;
   const mag=top/max(1,hypot(fb,lr));
   const tangent=sin(p.yaw),normal=cos(p.yaw);
   const wx=(lr*normal-fb*tangent)*mag,wz=(-fb*normal-lr*tangent)*mag;
   if(!p.flying&&!state.mode&&moves.grab(dt,wx,wz)){
     vx=vz=vy=elapsed=grace=jumpQueue=sailBuffer=0;locate();return
   }
   const burst=moves.surge(dt,wx,wz);
   const response=p.flying?6.1:burst?37:state.mode?18:p.air?(moving?5.4:2.8):moving?15:21;
   const f=-Math.expm1(-dt*response);
   vx+=((burst?burst[0]:wx)-vx)*f;
   vz+=((burst?burst[1]:wz)-vz)*f;
   const ox=p.x,oz=p.z;
   if(p.flying){
     const ascent=pressed('KeyE')-pressed('KeyQ');
     const px=math.clamp(p.x+vx*dt,west+2,east-2),pz=math.clamp(p.z+vz*dt,north+2,south-2);
     const ground=clearance(px,pz),floor=clearance(p.x,p.z);
     // Start braking before reaching a roof, the ground or the altitude limit.
     const rate=sprint?36:14;
     const input=ascent?ascent*rate:fb*max(0,sin(p.pitch)*10);
     // Hold descend to settle over clear ground. At a roof edge keep
     // hovering, never pull a pilot who is still steering off the roof.
     if(ascent<0&&hypot(vx,vz)<1.1&&floor<3.7&&p.y-floor<.42&&abs(fb)+abs(lr)<.09&&abs(p.x)>10.68){
       pressDown+=dt;
       if(pressDown>=.44){
         pressDown=0;
         if(!indoor(p.x,p.z)&&!wet(p.x,p.z)&&!blocked(p.x,p.z,land(p.x,p.z),.51)&&fly())return
       }
     }else pressDown=0;
     p.flare=mix(p.flare||0,ascent<0?ramp((7-p.y+floor)/6)*.76:0,1-Math.exp(-dt*7));
     const sideSpeed=vx*normal-vz*tangent;
     p.bank=mix(p.bank||0,math.clamp(sideSpeed*.028,-.32,.32),1-Math.exp(-dt*5.5));
     const topRate=max(0,(245-p.y)*4.2),bottomRate=max(0,(p.y-max(ground,floor))*3.85);
     const target=math.clamp(input,-bottomRate,topRate);
     vy+=(target-vy)*(-Math.expm1(-dt*(abs(target)<abs(vy)?10.8:7.4)));
     let ahead=ground;
     for(let j=1;j<=12;j++){
       const seconds=j*.075;
       const roof=clearance(px+vx*seconds,pz+vz*seconds);
       ahead=max(ahead,roof-max(0,seconds-.14)*21);
     }
     const want=p.y+math.clamp(vy,-bottomRate,topRate)*dt;
     const y=min(245,want+max(0,ahead-want)*(-Math.expm1(-dt*8.8)));
     // If the pilot suddenly changes direction near a wall, brake horizontally
     // and climb at a bounded rate instead of jumping onto the rooftop.
     if(ground>y+dt*4){
       p.y=min(245,max(p.y,y)+min(dt*18,ground-max(p.y,y)));
       if(vy<0)vy=0
     }else{
       p.x=px;p.z=pz;p.y=min(245,max(ground,y));
     }
     if(245-p.y<.004)p.y=245;
     if(p.y-floor<.004&&p.y>=floor&&vy<0&&ahead<=floor+.01)p.y=floor;
     if(p.y<=ground+.001&&vy<0||p.y>=245&&vy>0)vy=0;
     p.wings=1;p.glideSpeed=hypot(vx,vz);p.base=p.y;p.dir=p.yaw;p.speed=hypot(vx,vz,vy);p.wave=max(0,p.wave-dt);
     locate();return;
   }
   grace=max(0,grace-dt);jumpQueue=max(0,jumpQueue-dt);
   if(p.air>0||vy>0){
     elapsed+=dt;
     const gravity=vy>0?(pressed('Space')?17.25:elapsed>.09?24.5:18):20.45;
     const fall=max(-24,vy-gravity*dt);
     p.air=max(0,p.air+(vy+fall)*.5*dt);vy=fall;
     if(!p.air){
       if(vy< -2)p.settle=.31;
       vy=elapsed=grace=0;
       if(jumpQueue>0)startJump()
     }
   }
   const steps=max(1,Math.ceil(dt*hypot(vx,vz)/.13));
   function attempt(x,z){
     if(state.fence&&(x<state.fence[0]||x>state.fence[1]||z<state.fence[2]||z>state.fence[3]))return;
     const next=land(x,z,p.base);
     const ledge=moves.shelf(p.x,p.z);
     const leaving=ledge&&next<p.base-.34;
     if(!leaving&&abs(next-p.base)>.34||blocked(x,z,next,.286))return;
     if(leaving){
       if(!p.air){grace=.128;elapsed=.0001}
       p.air+=p.base-next
     }
     p.x=x;p.z=z;p.base=next;
   }
   for(let i=0;i<steps;i++){
     attempt(p.x+vx*dt/steps,p.z);attempt(p.x,p.z+vz*dt/steps);
   }
   p.speed=hypot(p.x-ox,p.z-oz)/max(.001,dt);
   if(p.speed>.12){
     const dir=Math.atan2(ox-p.x,oz-p.z);
     p.dir+=Math.atan2(sin(dir-p.dir),cos(dir-p.dir))*(1-Math.exp(-dt*16));
     pace+=dt*min(16,2.15*p.speed);
   }
   if(state.fp||state.mode==='shuttle'||state.mode==='ball')p.dir=p.yaw;
   p.kick=max(0,p.kick-dt);p.swing=max(0,p.swing-dt);
   if(state.inside?.id==='first'&&p.air>.45)p.air=.45;
   p.wave=max(0,p.wave-dt);state.boost=max(0,state.boost-dt);
   p.y=p.base+p.air;
   locate();
   if(sailBuffer){
     sailBuffer=max(0,sailBuffer-dt);
     if(!p.air||vy<0||state.inside)sailBuffer=0;
     else if(p.air>.22&&elapsed>.045){sailBuffer=0;jump()}
   }
 }
 function camera(){
   const c=world.camera;
   const actionLens=state.fp||state.mode||state.photoFov||state.reduceMotion?0:4.1*p.dash+2.4*p.spread+1.6*unit((p.speed-5)/5);
   const requestedFov=state.mode==='ball'&&state.fp?79:state.mode==='shuttle'&&state.fp?80:
     state.mode==='shuttle'&&c.aspect<.92?76:
       (state.photoFov&&state.fp?Math.min(103,state.photoFov+Math.max(0,.462-c.aspect)*75):
          state.fp&&!p.seated&&!state.mode?math.clamp((state.eyeFov||69)+max(0,1-c.aspect)*12,54,92):61)+actionLens;
   if(priorFp!==state.fp){priorFp=state.fp;atRest();p.handReach=1}
   // Ease away from wide and long photo lenses when walking out of a frame.
   const ease=!state.mode&&!state.photoFov&&Math.abs(c.fov-requestedFov)>.08;
   const fov=ease?requestedFov+(c.fov-requestedFov)*Math.exp(-lastStep*11):requestedFov;
   if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix()}
   if(!state.active){
     c.position.set(-218,5.8,-55);
     c.lookAt(-241,9,-90);c.updateMatrixWorld();return false;
   }
   const pitch=p.pitch,dx=sin(p.yaw),dz=cos(p.yaw);
   // Reframe for vertical movement. Keep both feet above the touch bar.
   frameWall+=(Number(!!p.climbing)-frameWall)*(-Math.expm1(-lastStep*8));
   if(p.flying){
     let len=0;const f=cos(pitch),blend=p.wings??1;
     const reach=mix(zoom,8.39+Math.max(0,.59-c.aspect)*12*p.spread,blend),dy=mix(-sin(pitch)*.89+.174,-sin(pitch)+.131,blend);
     const eye=p.y+mix(1.614,1.58,blend);
     if(!state.fp)for(let j=.14;j<=reach+.141;j+=.14){
        const d=min(j,reach),cx=p.x+dx*d*f,cz=p.z+dz*d*f,y=eye+d*dy;
        if(y<.238||blocked(cx,cz,y,.17,true)||y>2&&blend>.32&&y<surface(cx,cz)+.37)break;
        len=d
     }
     len=arm(len,state.fp?'eye':'walk');
     c.position.set(p.x+dx*len*f,eye+len*dy,p.z+dz*len*f);
     c.rotation.set(pitch-.01*min(1,len/2)*(1-blend),p.yaw,0,'YXZ');c.updateMatrixWorld();return showBody&&!state.fp;
   }
   if(state.seatMeal){
      const a=state.seatMeal.angle;
      if(state.fp){
        c.position.set(p.x-.09*sin(a),p.y+1.256,p.z-.09*cos(a));c.rotation.set(pitch,p.yaw,0,'YXZ')
      }else{
        c.position.set(p.x+1.467*cos(a)+sin(a),p.y+1.83,p.z+cos(a)-1.467*sin(a));
        c.lookAt(p.x-.16*sin(a),p.y+.994,p.z-.16*cos(a))
      }
      c.updateMatrixWorld();return !state.fp
   }
   if(state.desk){
      if(state.fp){
         c.position.set(p.x,p.y+1.294,p.z-.096);c.rotation.set(pitch,p.yaw,0,'YXZ')
      }else{
         const side=Math.sign(p.x-state.zone.x)||1;
         c.position.set(p.x-side*1.153,p.y+1.74,p.z+Math.min(1.55,state.desk.limit-p.z));
         c.lookAt(p.x+side*.307,p.y+1.075,p.z-.38)
      }
      c.updateMatrixWorld();return !state.fp
   }
   if(state.mode==='piano'){
     if(state.pianoCam){
        c.position.set(-404.3,1.838,12.981);
        c.lookAt(-404.3,.951,12.418);c.updateMatrixWorld();return false
     }
     const adj=Math.max(0,1/c.aspect-1);
     if(state.bench){
        c.position.set(-403.37,2.31,14.62+adj*.99);
        c.lookAt(-404.3,1.006,12.635);c.updateMatrixWorld();return true
     }
     c.position.set(-402.96+adj*.17,1.924,14.11+adj*.58);c.lookAt(-404.36,.878,12.52);c.updateMatrixWorld();return true;
   }
   if(state.mode==='shuttle'&&!state.fp){
     const s=state.side||1;
     c.position.set(-543.5+(p.x+543.5)*.42,4.57,-104+s*10.88);
     c.lookAt(-543.5,1.24,-104-s*1.27);c.updateMatrixWorld();return true;
   }
   if(state.mode==='ball'&&!state.fp){
     const d=Math.min(5.21,zoom*.79),f=cos(pitch),side=Math.min(2.355,c.aspect*2.45);
     c.position.set(p.x+dx*d*f+dz*side,p.y+1.59+d*(.25-sin(pitch)*.81),p.z+dz*d*f-dx*side);
     c.lookAt(p.x-dx*6,p.y+1.39+Math.sin(pitch)*4.9,p.z-dz*6);c.updateMatrixWorld();return true
   }
   let visible=!state.fp;
   const impact=Math.sin(Math.PI*(p.settle||0)/.31);
   let y0=p.y+(state.ride?1.621:1.614)-.045*impact;
   if(visible){
     const reach=state.inside?min(zoom,4.4):zoom+.35*p.dash;
     const dy=-sin(pitch)*.89+(state.inside?.092:.174),f=cos(pitch);
     // Find clearance with a short march and refine the last interval.
     // Only the outbound boom is damped so that no frame crosses a wall.
     const ceiling=state.inside?.id==='gym'?9:state.inside?.id==='auditorium'?7.2:3.63;
     const test=j=>{
       const yy=y0+j*dy,cx=p.x+j*dx*f,cz=p.z+j*dz*f;
       return yy>=p.base+.19&&!(yy>p.base+ceiling&&(state.inside||indoor(cx,cz,p.base)))&&!blocked(cx,cz,yy,.17,true)&&(p.climbing||moves.shelf(p.x,p.z)||p.air>.1||abs(land(cx,cz,p.base)-p.base)<=1.24)
     };
     let t=0;
     for(let j=.14;j<reach+.142;j+=.142){
       let end=min(reach,j);
       if(!test(end)){
         for(let n=0;n<4;n++){const m=(t+end)*.5;if(test(m))t=m;else end=m}
         break
       }
       t=end;if(end>=reach)break;
     }
     t=arm(t,'walk');
     visible=showBody;
     c.position.set(p.x+t*dx*f,y0+t*dy,p.z+t*dz*f);
     c.rotation.set(pitch-(.01+.117*frameWall+(c.aspect>1.97?.041:0))*min(1,t/2),p.yaw,0,'YXZ');
   }else{
     arm(0,'eye');
     const walk=!state.mode&&!state.ride&&!state.photoFov;
     const headY=walk?(p.air||p.climbing?p.y:followStep(p.base))+1.614-(state.steady?0:.022)*impact:y0;
     const sway=(walk&&!state.steady&&!p.air)?.009*sin(pace*1.16)*min(1,p.speed/3):0;
     c.position.set(p.x,headY+sway,p.z);
     let room=1;
     if(walk){
       for(let i=1;i<=4;i++){
         const reach=i*.158;
         if(blocked(p.x-dx*reach,p.z-dz*reach,headY-.29,.15,true)){
           room=.45+.135*(i-1);break
         }
       }
     }
     p.handReach=min(room,(p.handReach??1)+lastStep*3.4);
     c.rotation.set(pitch,p.yaw,0,'YXZ');
   }
   c.updateMatrixWorld();
   return visible;
 }
 return {keys,move,cancelLook,reset,tick,camera,blocked,land,fly,locate,clearance,landingTarget,jump,dash,drop,cliff:moves.nearby,scroll(y){zoom=math.clamp(zoom+y*.004,2.1,8.9)}};
}
