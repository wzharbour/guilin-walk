// Positions use campus coordinates, in metres. One player advances the simulation per court.
// Only numeric samples travel over the network. The other players interpolate samples.
export const field={x:-239,z:13,ground:.128,half:52,width:32,goal:3.66};
export const court={x:-543.5,z:-104,ground:.153,half:6.7,width:3.05};
const {sin,cos,hypot,abs,exp,min,max}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
export const sampleKeys=['serial','x','y','z','vx','vy','vz','a','b','hits','rally','point','pause','last','cpuX','cpuZ','cpuHit','turn','tx','tz','phase','flight','ended','best','locked','saves'];
export function unpack(list){
 if(!Array.isArray(list)||list.length!==sampleKeys.length||!list.every(v=>Number.isFinite(v)&&abs(v)<=100000))return null;
 const s=Object.fromEntries(sampleKeys.map((k,i)=>[k,list[i]]));
 if(abs(s.x)>750||abs(s.y)>160||abs(s.z)>500||abs(s.cpuX)>750||abs(s.cpuZ)>500)return null;
 return s
}
export function pack(s){return sampleKeys.map(k=>Math.round((s[k]||0)*1000)/1000)}
function common(){return Object.fromEntries(sampleKeys.map(k=>[k,0]))}
export function sideOf(index){return index%2?-1:1}
export function kickoff(index,n){
 const side=sideOf(index),j=Math.floor(index/2);
 return n<2?[field.x-.307,-26.3,0,-.22]:
  [field.x+(j?((j%2?1:-1)*Math.ceil(j/2)*4.4):-.81*side),13+side*(j?2.7+Math.ceil(j/2)*2.5:1.17),side===1?0:Math.PI,-.22]
}
export function football(n=1){
 const s=common(),solo=n<2;
 const {x:cx,z:cz,ground,half,width,goal}=field;
 const r=.122, floor=ground+r;
 let tick=0,elapsed=0,cooldown=0,shot=0,still=0,kicker=-1,deflect=0;
 function reset(){
   s.serial++;Object.assign(s,{x:cx,y:floor,z:solo?-27.38:cz,vx:0,vy:0,vz:0,pause:0,point:0,cpuHit:0,last:0,
     cpuX:cx+2.28,cpuZ:cz-half+.81,locked:0});
   elapsed=cooldown=shot=still=deflect=0;kicker=-1
 }
 reset();
 function action(q,i,kind,power=0){
   if(kind==='reset'){
     if(!solo&&i>0)return false;
     reset();return true
   }
   if(kind!=='hit'||s.pause>0||cooldown>0||s.y>2||hypot(q.x-s.x,q.z-s.z)>(solo?1.85:2.65))return false;
   const a=q.yaw??q.dir;
   if(!Number.isFinite(a))return false;
   const pass=power<0,k=clamp(power,0,1),v=pass?9.03:14+16*k;
   s.vx=-sin(a)*v;s.vz=-cos(a)*v;s.vy=pass?1.31:3.25+3.66*k;
   s.y=max(s.y,floor+.048);s.last=sideOf(i);s.hits++;
   s.serial++;shot=1;kicker=i;cooldown=.245;elapsed=still=0;s.locked=pass?.31:.73;return true
 }
 function pause(point,duration=2.12){
   s.pause=duration;s.point=point;s.vx=s.vy=s.vz=0;s.y=max(floor,s.y);s.serial++;
 }
 function step(dt,players){
   tick+=dt;cooldown=max(0,cooldown-dt);s.cpuHit=max(0,s.cpuHit-dt);s.locked=max(0,s.locked-dt);
   if(s.pause>0){s.pause=max(0,s.pause-dt);if(!s.pause)reset();return}
   elapsed+=dt;
   if(solo){
     let tx=cx+2.41*cos(tick*1.54);
     if(shot&&elapsed>.48)tx=clamp(s.x+s.vx*.17,cx-2.91,cx+2.91);
     s.cpuX+=clamp(tx-s.cpuX,-dt*2.38,dt*2.38);
     if(!s.locked||elapsed>.3){
       if(abs(s.x-s.cpuX)<.84&&abs(s.z-s.cpuZ)<.48&&s.y<2.09&&s.vz<0){
         s.cpuHit=.47;s.saves++;s.vz=abs(s.vz)*.39;s.vy=1.7;s.vx+=2.34*(s.x-s.cpuX);
         s.serial++;shot=2;elapsed=0
       }
     }
   }
   if(s.y<floor+.31&&!s.locked){
     let best=.765,who=null;
     for(const q of players){
       const dist=hypot(s.x-q.x,s.z-q.z);
       if(q.speed>.36&&dist<best){best=dist;who=q}
     }
     if(who){
       const a=who.yaw??who.dir,r=.94;
       const vx=(who.x-sin(a)*r-s.x)*9.7,vz=(who.z-cos(a)*r-s.z)*9.7;
       s.vx+=clamp(vx-s.vx,-dt*55,dt*55);s.vz+=clamp(vz-s.vz,-dt*55,dt*55);
       still=0;
     }
   }
   s.x+=s.vx*dt;s.z+=s.vz*dt;s.y+=s.vy*dt-4.905*dt*dt;s.vy-=9.81*dt;
   if(s.y<=floor){
     s.y=floor;
     s.vy=s.vy<-.97?-s.vy*.505:0;
     if(s.vy){s.vx*=.864;s.vz*=.864}
   }
   // Deflection off a player standing in the path of a low shot. At a slow roll a
   // nearby player can collect the ball instead of repeatedly bouncing it back.
   deflect=max(0,deflect-dt);
   if(!solo&&!deflect&&s.y<1.87&&hypot(s.vx,s.vz)>5.3){
     for(let j=0;j<players.length;j++){
       if(j===kicker&&elapsed<.32)continue;
       const q=players[j],dx=s.x-q.x,dz=s.z-q.z,d=hypot(dx,dz);
       if(d>.485||d<.0001)continue;
       const nx=dx/d,nz=dz/d,dot=s.vx*nx+s.vz*nz;
       if(dot>=0)continue;
       s.vx=(s.vx-1.54*nx*dot)*.69;s.vz=(s.vz-1.54*nz*dot)*.69;
       s.vy=max(.82,abs(s.vy)*.51);s.serial++;s.locked=.12;deflect=.185;break
     }
   }
   const pace=hypot(s.vx,s.vz);
   const roll=s.y===floor&&!s.vy?max(0,pace-2.46*dt)/max(.0001,pace):exp(-.195*dt);
   s.vx*=roll;s.vz*=roll;
   if(shot&&pace<.25)still+=dt;
   const dx=abs(s.x-cx),dz=abs(s.z-cz);
   if(abs(dz-half)<.176&&((abs(dx-goal)<.174&&s.y<ground+2.58)||(dx<goal+.14&&abs(s.y-ground-2.44)<.164))&&s.vz*(s.z-cz)>0){
     s.vz*=-.592;s.vy*=.54;s.serial++
   }
   if(dz>half+r){
     if(dx<goal-r*.32&&s.y<ground+2.44-r*.4){
       const winner=s.z<cz?1:-1;
       if(winner===1)s.a++;else s.b++;
       s.z=cz-winner*(half+.66);pause(winner)
     }else pause(2,1.6)
   }else if(dx>width+r||s.y>15)pause(2,1.6);
   else if(solo&&shot&&(still>.69||shot===2&&elapsed>1.24||elapsed>12))pause(shot===2?3:4,1.52);
 }
 return {s,action,step,solo,reset}
}

export function badminton(n=1,cloud=false){
 const s=common(),solo=n<2;
 const {x:cx,z:cz,ground,half,width}=court;
 let ox,oy,oz,height,miss=0,ready=0,buffer=0,request=null;
 const grace=solo?.085:cloud?.59:.19;
 const side=q=>q.z>=cz?1:-1;
 function reset(server=1){
   s.serial++;
   Object.assign(s,{x:cx+.31*server,y:1.34,z:cz+server*3.53,vx:0,vy:0,vz:0,pause:0,point:0,turn:server,
    cpuHit:0,cpuX:cx,cpuZ:cz-4.41,phase:0,flight:0,tx:cx,tz:cz-server*4,rally:0,locked:0});
   ready=miss=buffer=0;request=null;
 }
 reset();
 function launch(server,lr,fb){
   ox=s.x;oy=s.y;oz=s.z;
   const npc=solo&&server===-1;
   const clear=clamp(fb,-1,1),target=clamp(lr,-1,1);
   s.tx=cx+target*server*(npc?1.98:2.68);
   s.tz=cz-server*(4.47+clear*1.73);
   s.flight=npc?1.63+clear*.08:1.387+clear*.146;
   if(!s.rally)s.flight+=.2;
   height=(npc?3.18:2.84)+clear*.39;
   s.phase=0;s.hits++;s.serial++;s.rally++;s.best=max(s.best,s.rally);
   s.turn=-server;s.last=server;s.locked=.165;
   if(npc)s.cpuHit=.54;
   buffer=miss=0;request=null;
 }
 function reach(q,extra=0){
   if(!s.flight)return true;
   return s.turn*(s.z-cz)>.42&&s.y<=3.19+extra*.22&&hypot(s.x-q.x,s.z-q.z)<=2.06+extra
 }
 function action(q,i,kind,lr=0,fb=0,serial=s.serial){
   if(i>1)return false;
   if(kind==='reset'){
     if(i>0&&!s.ended)return false;
     if(s.ended){s.a=s.b=s.ended=s.hits=s.best=0}
     reset();return true
   }
   const k=sideOf(i);
   if(kind!=='hit'||s.ended||s.pause||s.locked>0||s.turn!==k||serial!==s.serial)return false;
   if(!s.flight){
     s.x=q.x+k*.315;s.z=q.z-k*.51;s.y=1.345;
     launch(k,lr,fb);return true
   }
   if(!reach(q,i===1?.7:0)){
     if(s.phase>.178){buffer=.41;request={i,k,lr,fb}}
     return false
   }
   s.y=max(s.y,1.19);
   launch(k,lr,fb);return true
 }
 function finish(winner){
    s.serial++;s.point=winner;
    if(winner===1)s.a++;else s.b++;
    if(max(s.a,s.b)>=5)s.ended=winner;
    s.turn=winner;s.pause=1.92;s.locked=0;
    s.vx=s.vy=s.vz=0;buffer=0;request=null
 }
 function step(dt,players){
   s.cpuHit=max(0,s.cpuHit-dt);s.locked=max(0,s.locked-dt);
   if(s.ended)return;
   if(s.pause>0){s.pause=max(0,s.pause-dt);if(!s.pause)reset(s.turn);return}
   if(!s.flight){
     ready+=dt;
     const q=players[s.turn===1?0:1];
     s.x=(q?.x??s.cpuX)+s.turn*.315;s.z=(q?.z??s.cpuZ)-s.turn*.51;s.y=1.325+sin(ready*3)*.064;
     if(solo&&s.turn===-1&&ready>1.43)launch(-1,.25*Math.sin(s.hits),.27);
     return
   }
   const t=s.phase=min(1,s.phase+dt/s.flight),drag=1.32;
   const f=(1-exp(-drag*t))/(1-exp(-drag));
   const x=ox+f*(s.tx-ox),z=oz+f*(s.tz-oz);
   const y=oy+(ground+.061-oy)*t+height*4*t*(1-t);
   s.vx=(x-s.x)/dt;s.vy=(y-s.y)/dt;s.vz=(z-s.z)/dt;
   const net=(s.z-cz)*(z-cz)<=0&&y<ground+1.548;
   s.x=x;s.y=y;s.z=z;
   if(net){finish(s.turn);return}
   if(solo){
     const receive=s.turn===-1;
     const targetX=receive?s.tx:cx,targetZ=receive?s.tz:cz-4.01;
     const cpuSpeed=receive?2.79:1.49;
     if(!receive||t>.246){
       const a=targetX-s.cpuX,b=targetZ-s.cpuZ,m=min(1,cpuSpeed*dt/max(.001,hypot(a,b)));
       s.cpuX+=a*m;s.cpuZ+=b*m
     }
     if(receive&&t>.722&&t<.956&&hypot(s.x-s.cpuX,s.z-s.cpuZ)<1.36&&s.y<2.43&&
        !(s.rally>3&&abs(s.tx-cx)>2.2&&(s.rally>5||s.tz>cz-3.2))){
       launch(-1,Math.sin(s.hits*2.156+3.28)*min(.94,.16+s.rally*.118),cos(s.hits*2.15)*.61);return
     }
   }
   if(buffer>0&&request){
      buffer-=dt;
      const q=players[request.i];
      if(q&&reach(q,request.i?.66:0)){
        s.y=max(1.05,s.y);launch(request.k,request.lr,request.fb);return
      }
   }
   if(t===1){
     miss+=dt;
     if(miss>=grace)finish(abs(s.x-cx)>width||abs(s.z-cz)>half?s.turn:-s.turn)
   }
 }
 return {s,solo,step,action,reset,reach}
}
