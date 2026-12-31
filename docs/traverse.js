// Ground bursts, grip and an unpowered sail. All rates use seconds and metres.
// No timers run while a panel is open. A teleport clears all transient actions.
const {sin,cos,hypot,min,max,abs,exp,PI}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(b,x));
const ease=x=>x*x*(3-2*x);
const turn=(a,b)=>Math.atan2(sin(b-a),cos(b-a));

export function traversal(data,p,state){
 const ledges=data.scrambles||[];
 let burst=0,lock=0,rest=0,dx=0,dz=0,winded=false;
 let grip=null,bound=0,topOut=0,release=0,contact=0,sailYaw=0;
 const inputOK=()=>!state.mode&&!state.panel&&!state.ride&&!state.desk&&!state.drone&&!state.seatMeal&&!p.tray;
 function reset(full=true){
   burst=lock=rest=release=bound=topOut=contact=0;grip=null;
   if(full){p.energy=100;winded=false}
   p.dash=p.pulling=p.gripPhase=p.spread=0;
   p.climbing=p.gliding=p.falling=false;
 }
 function drain(cost){
   p.energy=max(0,p.energy-cost);rest=.78;
   if(p.energy<.01)winded=true;
 }
 function clock(dt){
   lock=max(0,lock-dt);release=max(0,release-dt);
   rest=max(0,rest-dt);
   if(!rest&&!p.climbing&&!p.gliding&&!p.falling&&!p.air){
     p.energy=min(100,p.energy+dt*27);
     if(p.energy>24)winded=false;
   }
   if(!inputOK()||p.flying||p.climbing||state.inside)burst=0;
   p.dash+=(min(1,burst*11)-p.dash)*(1-exp(-dt*(burst?27:15)));
   if(p.dash<.001)p.dash=0;
   p.spread+=(+p.gliding-p.spread)*(1-exp(-dt*(p.gliding?13:19)));
   if(p.spread<.001)p.spread=0;
 }
 function dash(fb,lr){
   if(!inputOK()||p.flying||state.inside||p.climbing||p.air>.08||lock||winded||p.energy<14)return false;
   const len=hypot(fb,lr),angle=p.yaw+(len>.09?Math.atan2(-lr,fb):0);
   dx=-sin(angle);dz=-cos(angle);
   drain(14);burst=.285;lock=.57;p.wave=0;
   return true
 }
 function run(dt,moving,held){
   if(!held||!inputOK()||p.climbing||p.flying||winded||state.inside)return false;
   if(moving&&!p.air&&!burst)drain(dt*(state.boost>0?3:8.7));
   return !winded;
 }
 function surge(dt,x,z){
   // Start in the input direction, restore steering progressively.
   const drive=ease(clamp(burst/.226));
   burst=max(0,burst-dt);
   if(!drive)return null;
   const speed=state.boost>0?19:15.9;
   return [x+(dx*speed-x)*drive,z+(dz*speed-z)*drive,drive]
 }
 function shelf(x,z){
   if(z> -202)return null;
   for(const a of ledges)if(abs(x-a.x)<=a.w/2&&abs(z-a.z)<=a.d/2)return a;
   return null
 }
 function nearby(){
   if(!ledges.length||p.z> -202||p.flying||!inputOK())return;
   return ledges.find(a=>abs(p.x-a.x)<a.w/2-.18&&abs(p.z-a.z-a.d/2-1.9)<2&&p.y<a.h-.25)
 }
 function grab(dt,x,z){
   // Only the south faces marked with warm stone holds are climbable.
   const a=nearby();
   if(!a||release||winded||p.energy<6||z>-.44||abs(x)>-z*1.8||p.z>a.z+a.d/2+.59){
     contact=0;return false
   }
   contact+=dt;
   if(contact<.085&&!p.air)return false;
   contact=burst=bound=topOut=0;
   p.wave=p.dash=p.gripPhase=p.air=p.speed=0;
   grip=a;p.climbing=true;p.dir=0;
   p.z=a.z+a.d/2+.39;
   p.y=max(p.y,.12);p.base=p.y;
   return true
 }
 function boost(){
   if(!grip||topOut||bound||p.energy<12||winded)return;
   drain(12);bound=.315
 }
 function drop(){
   if(!grip||topOut)return false;
   p.climbing=false;grip=null;p.pulling=0;release=.45;p.z+=.16;
   return true
 }
 function climb(dt,fb,lr){
   const a=grip;
   p.dir=0;p.wave=0;
   if(!topOut){
     const oldX=p.x,oldY=p.y,len=max(1,hypot(fb,lr));
     const dy=bound?5.75*(.52+.65*sin(PI*bound/.315)):fb*(fb>0?1.91:2.61)/len;
     bound=max(0,bound-dt);
     p.x=clamp(p.x+1.42*dt*lr/len,a.x-a.w/2+.42,a.x+a.w/2-.42);
     p.y=clamp(p.y+dy*dt,.046,a.h-1.02);
     p.speed=hypot(p.x-oldX,p.y-oldY)/max(dt,.001);
     p.gripPhase+=dt*min(10.1,p.speed*3.4)*Math.sign(dy||lr);
     drain(dt*(1.1+(bound?0:3.72*p.speed)));
     if(p.y>=a.h-1.021){topOut=.001;bound=0}
     else if(p.y<=.047||winded){drop();return false}
   }
   if(topOut){
     topOut=min(1,topOut+dt/.51);
     p.pulling=topOut;
     p.y=a.h-1.02+1.02*ease(min(1,topOut*1.28));
     p.z=a.z+a.d/2+.39-1.06*ease(clamp((topOut-.22)/.78));
     if(topOut>=1){
       grip=null;p.pulling=p.speed=topOut=0;p.climbing=false;p.settle=.21;release=.35
     }
   }
   p.base=p.y;return true
 }
 function open(){
   if(!inputOK()||p.climbing||p.landing||p.rising||state.inside||winded||p.energy<3)return false;
   burst=p.dash=p.wave=0;p.gliding=true;p.flying=true;p.falling=false;
   sailYaw=p.yaw;p.air=0;drain(1.2);return true
 }
 function fold(){p.falling=true;p.gliding=false;p.wave=0}
 function sail(dt,fb,lr,dive){
   if(p.gliding){
     drain(dt*4.75);
     if(winded)fold()
   }
   const course=p.yaw-.79*lr;
   const error=turn(sailYaw,course);
   sailYaw+=clamp(error*(1-exp(-dt*5.6)),-dt*3.3,dt*3.3);
   const sink=dive?6.48:1.65+.45*max(0,-fb)+.36*abs(lr);
   const speed=p.gliding?(dive?13:8.45)+(fb>0?fb*2.37:fb*5.16):max(.1,4.6+fb*4.6);
   p.bank+=(clamp(error*.43,-.33,.33)-p.bank)*(1-exp(-dt*6));
   p.dir=sailYaw;p.wings=p.gliding?max(.27,p.spread):p.spread;
   return {x:-sin(sailYaw)*speed,z:-cos(sailYaw)*speed,sink}
 }
 return {reset,clock,dash,run,surge,shelf,nearby,grab,boost,drop,climb,open,fold,sail}
}
