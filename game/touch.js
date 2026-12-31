// Native pointer events allow movement and looking or hitting at the same time.
export function touchControls(view,control,state,p,rotate){
 const $=id=>document.getElementById(id),stick=$('stick'),thumb=stick.firstElementChild;
 let playerId=null,look=null;
 function clear(){
   state.stick=null;thumb.style.transform='';control.keys.delete('ShiftRight');playerId=look=null
 }
 function joystick(e){
   if(e.pointerId!==playerId)return;
   const rect=stick.getBoundingClientRect();
   const x=(e.clientX-rect.left)/rect.width*2-1,y=(e.clientY-rect.top)/rect.height*2-1;
   const len=Math.hypot(x,y),factor=Math.min(1,1/Math.max(.0001,len));
   if(len>.9)control.keys.add('ShiftRight');else control.keys.delete('ShiftRight');
   thumb.style.transform='translate('+x*factor*103+'%,'+y*factor*103+'%)';
   state.stick=len<.109?null:{r:x*factor,f:-y*factor}
 }
 stick.onpointerdown=e=>{
   if(playerId!=null)return;
   e.preventDefault();playerId=e.pointerId;stick.setPointerCapture(e.pointerId);joystick(e)
 };
 stick.onpointermove=joystick;
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===playerId)clear()};
 for(const [id,key] of [['upTouch','KeyE'],['downTouch','KeyQ']]){
    const btn=$(id);btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);control.keys.add(key)};
    btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=()=>control.keys.delete(key)
 }
 const sprint=$('dashTouch');
 sprint.onpointerdown=e=>{
   e.preventDefault();sprint.setPointerCapture(e.pointerId);
   if(p.climbing)control.drop();
   else if(p.flying)control.jump();
   else{control.keys.add('Sprint');control.dash()}
 };
 sprint.onpointerup=sprint.onpointercancel=sprint.onlostpointercapture=()=>control.keys.delete('Sprint');
 const brake=$('jumpTouch');
 brake.onpointerdown=e=>{
   e.preventDefault();
   brake.setPointerCapture(e.pointerId);control.keys.add('Space');
   if(!state.ride&&!state.mode&&!p.flying)control.jump()
 };
 brake.onpointerup=brake.onpointercancel=brake.onlostpointercapture=()=>control.keys.delete('Space');
 view.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'||state.panel||!state.active||state.mode==='piano')return;
    view.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY};e.preventDefault()
 });
 view.addEventListener('pointermove',e=>{
    if(look?.id!==e.pointerId||state.panel)return;
    const f=state.mode==='ball'?1.45:2.47;
    rotate((e.clientX-look.x)*f,(e.clientY-look.y)*f);look.x=e.clientX;look.y=e.clientY
 });
 for(const ev of ['pointercancel','pointerup','lostpointercapture'])view.addEventListener(ev,e=>{if(look?.id===e.pointerId)look=null});
 return {clear}
}
