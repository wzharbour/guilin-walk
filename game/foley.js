// Locally synthesized sound effects and individual player-triggered piano keys.
export function foley(){
 let audio,master,source,on=true,remaining=.55,lastAir=false;
 const random=(lo,hi)=>lo+Math.random()*(hi-lo);
 function unlock(){
   if(!window.AudioContext)return;
   if(!audio){
     try{
       audio=new AudioContext();master=audio.createGain();
       master.gain.value=.6;master.connect(audio.destination);
       source=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
       const channel=source.getChannelData(0);
       for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1;
     }catch{audio=null;return}
   }
   if(audio.state==='suspended')audio.resume().catch(()=>{});
 }
 function noise(at,freq,duration,volume,resonance=.68){
   if(!audio||!on||document.hidden||audio.state!=='running')return;
   const start=audio.currentTime+at;
   const n=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();
   n.buffer=source;f.type='lowpass';f.frequency.value=freq;f.Q.value=resonance;
   g.gain.setValueAtTime(.00001,start);g.gain.exponentialRampToValueAtTime(volume,start+.006);
   g.gain.exponentialRampToValueAtTime(.00001,start+duration);
   n.connect(f);f.connect(g);g.connect(master);n.start(start,random(0,.3));n.stop(start+duration+.01);
 }
 function step(ground,impact){
   const hard=ground==='wood'||ground==='inside';
   noise(0,random(225,305),.18,.28*impact,hard?3:.9);
   noise(.021,random(1080,1480),.13,.049*impact);
   noise(.062,hard?520:1850,hard?.108:.17,(hard?.108:.042)*impact,hard?3:.3);
 }
 function frame(dt,p,s){
   if(!on||!audio||s.panel||!s.active)return;
   const air=p.air>.04||p.flying||p.climbing;
   const wood=false;
   if(!air&&!p.flying&&!p.seated){
     remaining-=p.speed*dt;
     if(remaining<=0||lastAir){
       step(wood?'wood':s.inside?'inside':'out',lastAir?1.55:p.speed>6?1.2:.84);
       remaining=p.speed>6?2.46:1.67;
     }
   }
   lastAir=air;
 }
 function stamp(){
   noise(0,270,.24,.64,2);noise(.008,1650,.11,.16);
   noise(.1,430,.09,.21,1.3);noise(.127,2700,.18,.038);
 }
 function door(){
   noise(0,680,.12,.23,2);
   noise(.05,750,.62,.134,.75);
   noise(.43,230,.2,.52,1.4);noise(.435,960,.14,.13);
 }
 const voices=new Map(),waves=new Map();
 function release(id){
   const voice=voices.get(id);if(!voice)return;
   const t=audio.currentTime,g=voice.gain.gain;
   if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);
   else{const current=g.value;g.cancelScheduledValues(t);g.setValueAtTime(current,t)}
   g.setTargetAtTime(.00001,t+.012,.093);
   for(const o of voice.sources)try{o.stop(t+.53)}catch{}
   voices.delete(id)
 }
 function key(id,n,strength=1){
   if(!on||!Number.isInteger(n)||n<21||n>108||document.hidden)return;
   unlock();if(!audio)return;
   release(id);
   if(voices.size>=36)release(voices.keys().next().value);
   const hz=440*2**((n-69)/12),t=audio.currentTime,hi=Math.min(1,Math.max(0,(n-38)/63));
   const gain=audio.createGain(),life=7.9-4.9*hi;
   const amplitude=Math.max(.001,Math.min(1,strength))*(.184-.061*hi);
   gain.connect(master);
   const g=gain.gain;
   g.setValueAtTime(.00001,t);g.exponentialRampToValueAtTime(amplitude,t+.006);
   g.exponentialRampToValueAtTime(amplitude*.651,t+.101);
   g.exponentialRampToValueAtTime(amplitude*.19,t+life*.28);
   g.exponentialRampToValueAtTime(.00002,t+life);
   // The hammer tone decays faster than the paired strings.
   const voice={sources:[],gain};voices.set(id,voice);
   for(let i=0;i<3;i++){
      const hammer=i===2;
      const o=audio.createOscillator(),v=audio.createGain();
      const signature=hammer?2:hz<156?0:1;
      if(!waves.has(signature)){
        const h=hammer?[0,.16,.82,.36,.57,.28,.47,.128,.12,.163,.24,.107,.18,.094,.066,.038,.055]:
          [0,signature?.98:.67,.55,.316,.239,.119,.068,.091,.031,.019,.041,.014,.004];
        waves.set(signature,audio.createPeriodicWave(new Float32Array(h.length),Float32Array.from(h)))
      }
      o.setPeriodicWave(waves.get(signature));o.frequency.value=hz;
      o.detune.value=i===0?-1.26:i===1?1.31:4.21;
      v.gain.value=i===0?.83:i===1?.59:.38;
      if(hammer)v.gain.setTargetAtTime(.001,t+.008,.081);
      o.connect(v);v.connect(gain);o.start(t);o.stop(t+(hammer?.53:life+.06));
      voice.sources.push(o);
      if(!i)o.onended=()=>{if(voices.get(id)===voice)voices.delete(id);gain.disconnect()}
   }
   noise(0,930+hz*.52,.045,.044*strength,1.13)
 }
 function hit(shuttle=false){
   if(shuttle){noise(0,1390,.101,.169,3.45);noise(.008,3900,.136,.117,2);noise(.026,560,.09,.165,2.7)}
   else{noise(0,261,.187,.455,3.7);noise(.014,1144,.074,.123,1.35);noise(.037,153,.257,.465,3.5)}
 }
 function damp(){for(const id of voices.keys())release(id)}
 return {unlock,frame,stamp,door,hit,key,release,damp,set(enabled){on=enabled;if(on)unlock();else if(audio)damp()}};
}
