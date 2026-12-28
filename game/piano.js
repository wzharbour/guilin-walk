import * as T from 'three';
const $=id=>document.getElementById(id);
const notes=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const black=n=>[1,3,6,8,10].includes(n%12);
const label=n=>notes[n%12]+String(Math.floor(n/12)-1);
const hotkeys=['KeyA','KeyW','KeyS','KeyE','KeyD','KeyF','KeyT','KeyG','KeyY','KeyH','KeyU','KeyJ','KeyK','KeyO','KeyL','KeyP','Semicolon','Quote'];
const ranges=[21,24,36,48,60,72,84];
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
export function instrument(data,world,p,state,net,sounds,toast){
 const bed=$('bed'),panel=$('pianist'),keycap=$('note'),pedal=$('pedal');
 const [cx,cz]=data.piano;
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.38,metalness:.077}),88);
 const obj=new T.Object3D(),gold=new T.Color(0xe4a340),ivory=new T.Color(0xffefd1),ebony=new T.Color(0x221c1a);
 const ray=new T.Raycaster(),cursor=new T.Vector2();
 mesh.name='香樟苑 · 可动琴键';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
 world.scene.add(mesh);mesh.visible=false;
 const inputs=new Map(),held=new Set(),remote=new Map(),ui=new Map(),timestamps=new Map();
 let octave=4,full=false,pedalDown=false,latch=false,dirty=true;
 function layout(){
   bed.replaceChildren();ui.clear();
   const base=ranges[octave],lo=full?21:base,hi=full?108:base+24;
   let count=0,w=0;
   for(let n=lo;n<=hi;n++)if(!black(n))count++;
   for(let n=lo;n<=hi;n++){
     const sharp=black(n);
     const b=document.createElement('button');b.type='button';b.tabIndex=-1;
     b.className=sharp?'ebony':'ivory';
     b.dataset.pitch=n;b.title=label(n);b.setAttribute('aria-label',label(n));
     b.style.left=(w-(sharp?.308:0))*100/count+'%';b.style.width=(sharp?.616:1)*100/count+'%';
     const code=hotkeys[n-base];
     if(code){const tag=document.createElement('b');tag.textContent=code.replace('Key','').replace('Semicolon',';').replace('Quote',"'");b.append(tag)}
     if(n%12===0||n===lo||n===hi){const info=document.createElement('i');info.textContent=label(n);b.append(info)}
     bed.append(b);ui.set(n,b);if(!sharp)w++;
   }
   bed.classList.toggle('full',full);$('range').textContent=label(base)+' – '+label(base+24);
   $('octDown').disabled=octave===0;$('octUp').disabled=octave===ranges.length-1;
   $('spanKeys').textContent=full?'局部':'88 键';dirty=true
 }
 function release(n){
   if(!held.has(n))return;
   sounds.release('self:'+n);net.emit('key',n,0);held.delete(n);dirty=true;
 }
 function up(id){
   const n=inputs.get(id);if(!n)return;
   inputs.delete(id);if(!pedalDown&&!latch&&![...inputs.values()].includes(n))release(n)
 }
 function down(id,n,force=.93){
   if(state.mode!=='piano'||!Number.isInteger(n)||n<21||n>108||inputs.get(id)===n)return;
   up(id);inputs.set(id,n);
   held.add(n);dirty=true;
   sounds.key('self:'+n,n,force);net.emit('key',n,1);
   p.hand=clamp((n-64)/35,-1,1);p.tap=1;
   if(!state.sound)toast('音效已关闭，点琴键上方的声音按钮开启',2100);
 }
 function sustain(){
   pedal.setAttribute('aria-pressed',String(pedalDown||latch));
   if(!pedalDown&&!latch){
      const live=new Set(inputs.values());
      for(const n of held)if(!live.has(n))release(n)
   }
 }
 function cut(){
   inputs.clear();pedalDown=latch=false;sustain();p.hand=0;p.tap=0
 }
 function shift(dir){
   cut();octave=clamp(octave+dir,0,ranges.length-1);layout()
 }
 function key(code,pressed){
   if(code==='Space'){pedalDown=pressed;sustain();return}
   if(!pressed){up(code);return}
   if(code==='KeyZ'||code==='KeyX'){shift(code==='KeyZ'?-1:1);return}
   const n=hotkeys.indexOf(code);
   if(n!==-1)down(code,n+ranges[octave])
 }
 function pointer(e,onBed){
   const id='pt'+e.pointerId;
   if(state.mode!=='piano'||state.panel)return;
   let n;
   if(onBed){
      n=Number(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pitch]')?.dataset.pitch)
   }else{
      const rect=$('view').getBoundingClientRect();
      cursor.set((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height);
      ray.setFromCamera(cursor,world.camera);
      const sel=ray.intersectObject(mesh,false)[0];if(sel)n=sel.instanceId+21
   }
   if(n)down(id,n,e.pressure&&e.pressure!==.5?.51+e.pressure*.52:.91);else up(id)
 }
 for(const el of [bed,$('view')]){
   el.addEventListener('pointerdown',e=>{
      if(state.mode!=='piano'||state.panel||e.button!==0)return;
      e.preventDefault();el.setPointerCapture(e.pointerId);pointer(e,el===bed)
   });
   el.addEventListener('pointermove',e=>{if(el.hasPointerCapture(e.pointerId)&&e.buttons)pointer(e,el===bed)});
   for(const action of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(action,e=>up('pt'+e.pointerId))
 }
 $('octDown').onclick=()=>shift(-1);$('octUp').onclick=()=>shift(1);
 pedal.onclick=()=>{latch=!latch;sustain()};
 $('spanKeys').onclick=()=>{full=!full;layout()};
 $('keyAudio').onclick=()=>{state.sound=!state.sound;sounds.set(state.sound);$('keyAudio').textContent=state.sound?'静音':'开声音';state.saveAudio?.()};
 function show(){
   panel.hidden=false;layout();keycap.textContent='自由演奏';$('keyAudio').textContent=state.sound?'静音':'开声音';
   p.seated=true;state.keyboard=true;
   if(document.pointerLockElement)document.exitPointerLock()
 }
 function hide(){
   cut();panel.hidden=true;p.seated=false
 }
 function listen(id,n,on,q){
   if(!Number.isInteger(n)||n<21||n>108)return;
   const k=id+':'+n;
   if(!on){
      if(remote.has(k)){
        // Preserve the attack even if a complete short keystroke arrived in a single packet.
        remote.get(k).until=Math.min(remote.get(k).until,Math.max(performance.now(),(timestamps.get(k)||0)+118));
      }
      return
   }
   if(q.mode!=='piano'||Math.hypot(q.x-cx,q.z-cz)>3)return;
   const d=Math.hypot(p.x-cx,p.z-cz,p.y-.24);
   if(d>34||!state.active)return;
   remote.set(k,{n,id,until:performance.now()+8800});timestamps.set(k,performance.now());
   sounds.key(k,n,.81*(1-d/35));dirty=true
 }
 function tick(dt){
   const now=performance.now();
   p.tap=Math.max(0,(p.tap||0)-dt*4.8);
   for(const [k,v] of remote){
      if(v.until<=now||!net.peers.has(v.id)||Math.hypot(p.x-cx,p.z-cz)>40){
        sounds.release(k);remote.delete(k);timestamps.delete(k);dirty=true
      }
   }
   const visible=state.mode==='piano'||remote.size>0;
   state.keyboard=mesh.visible=visible;
   if(!visible||!dirty)return;
   dirty=false;
   const played=new Set([...held,...[...remote.values()].map(q=>q.n)]);
   if(state.mode==='piano'){
     for(const [n,b] of ui)b.classList.toggle('pressed',played.has(n));
     keycap.textContent=played.size?[...played].sort((a,b)=>a-b).slice(-6).map(label).join(' · '):'自由演奏'
   }
   for(const [n,u,h,d] of data.keybed){
     const sharp=black(n),hit=played.has(n);
     obj.position.set(cx+u,h-(hit?.012:0),cz+d);
     obj.rotation.set(hit?.067:0,0,0);
     obj.scale.set(sharp?.0157:.02523,sharp?.032:.028,sharp?.142:.249);
     obj.updateMatrix();mesh.setMatrixAt(n-21,obj.matrix);mesh.setColorAt(n-21,hit?gold:sharp?ebony:ivory);
   }
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
 return {show,hide,cut,listen,key,tick,mesh,held}
}
