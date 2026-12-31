// A visit-scoped inbox. Nothing is written to disk, URLs or game saves.
export function campusChat({net,state,p,panel,close,body,node,button,toast}){
 const trigger=document.getElementById('openChat'),badge=document.getElementById('unread');
 let visit='',unread=0,muted=false,draft='',pending='',notice='',unlock=0,timer=0;
 let ui=null,history=[];
 const silenced=new Set();
 const live=()=>state.active&&net.ready&&(net.online||net.lan);
 const focus=()=>ui?.input.focus({preventScroll:true});
 function indicator(){
   trigger.hidden=!net.online&&!net.lan;
   badge.hidden=unread===0;badge.textContent=unread>9?'9+':String(unread);
   trigger.setAttribute('aria-label','同场聊天，按回车打开'+(unread?'，'+unread+' 条未读':''))
 }
 function clean(){
   clearTimeout(timer);unlock=0;history=[];silenced.clear();
   draft=pending=notice='';unread=0;visit='';
   if(ui){ui.input.value='';render()}
 }
 function refresh(){
   if(!ui)return;
   const {details,info,input,send,count}=ui;
   const size=Array.from(input.value.trim()).length,online=live(),wait=unlock-performance.now();
   const title=online?(net.online?'公共校园':'局域网')+' · '+(net.peers.size+1)+' 人　/　'+(net.name||p.name):net.issue||'正在连接…';
   if(details.textContent!==title)details.textContent=title;
   const hint=!online?'连接恢复前无法发言。可以关闭聊天继续漫游。':notice||(pending?'发送中…':size>80?'消息超过 80 字，请缩短。':muted?'已静音，隐藏其他同学的发言。':'同场所有人可见，请勿发送个人信息。');
   if(info.textContent!==hint)info.textContent=hint;
   send.disabled=!online||!!pending||wait>0||size<1||size>80;
   count.textContent=size+' / 80';count.classList.toggle('overLimit',size>80);
   input.readOnly=!!pending;
   if(wait>0){clearTimeout(timer);timer=setTimeout(refresh,wait+20)}
 }
 function render(){
   if(!ui)return;
   const {log}=ui,atEnd=log.scrollHeight-log.clientHeight-log.scrollTop<36,offset=log.scrollTop;
   log.replaceChildren();
   let last='';
   for(const line of history){
     const own=line.id===net.id;
     if(!own&&(muted||silenced.has(line.id)))continue;
     const row=node('div',own?'speech own':'speech',log);
     if(last!==line.id){
       const sender=node('div','sender',row);
       node('b','',sender,own?'我 · '+line.name:line.name);
       node('time','',sender,new Date(line.sent).toTimeString().slice(0,5));
       if(!own){
         const mute=node('button','hideSender',sender,'屏蔽');
         mute.title='本次同游不再接收这位同学的消息';
         mute.onclick=()=>{silenced.add(line.id);history=history.filter(r=>r.id!==line.id);render();refresh()}
       }
     }
     last=line.id;
     node('div','bubble',row,line.text)
   }
   if(!log.childElementCount){
     const empty=node('div','quiet',log);
     node('b','',empty,muted?'已开启静音':net.peers.size?'和同学打个招呼吧':'等同学一起出发');
     node('small','',empty,muted?'取消静音后可接收新消息':'新加入的同学看不到此前的对话')
   }
   ui.restore.hidden=!silenced.size;
   log.scrollTop=atEnd?log.scrollHeight:offset
 }
 net.onStatus=()=>{
   if(visit&&(!net.online&&!net.lan||net.ready&&visit!==net.id))clean();
   if(net.ready)visit=net.id;
   indicator();refresh()
 };
 net.onReceipt=result=>{
   if(!pending)return;
   if(result==='ok'){
     draft='';if(ui)ui.input.value='';notice=''
   }else notice=result==='wait'?'发得有点快，稍后再试。':result==='invalid'?'请输入 1 到 80 字的有效文字。':'未确认送达，请检查连接。';
   pending='';refresh()
 };
 net.onChat=line=>{
   if(!live()||typeof line?.text!=='string'||typeof line.name!=='string'||!Number.isFinite(line.sent))return;
   const other=line.id!==net.id;
   if(other&&(muted||silenced.has(line.id)))return;
   history.push(line);if(history.length>60)history.shift();
   if(ui)render();
   else if(other){
     unread++;indicator();
     if(unread===1&&!state.panel&&!state.photoFov&&!state.mode&&!state.clean)
       toast('收到同场消息　·　'+(matchMedia('(pointer:coarse)').matches?'点「聊天」查看':'按回车查看'),1800)
   }
 };
 function submit(){
   if(!ui||ui.send.disabled||!live())return;
   const text=ui.input.value.trim();
   if(!net.say(text)){notice='暂时无法发送，稍后再试。';refresh();return}
   pending=text;notice='';unlock=performance.now()+1500;refresh();focus()
 }
 function fit(){
   if(!ui)return;
   const device=window.visualViewport;
   const modal=document.getElementById('overlay');
   modal.style.setProperty('--keyboard-h',Math.floor(device?.height||innerHeight)+'px');
   modal.style.setProperty('--keyboard-y',(device?.offsetTop||0)+'px');
 }
 function open(){
   if(!state.active||(!net.online&&!net.lan)||state.panel==='chat')return;
   panel('chat','','同场聊天');
   const details=node('div','chatDetails'),controls=node('div','chatTools');
   const mute=node('button','',controls,muted?'取消静音':'静音');
   const restore=node('button','',controls,'解除屏蔽');
   const clear=node('button','',controls,'清空本机');
   const log=node('div','chatLog');log.setAttribute('role','log');log.ariaLabel='本次同游的最近消息';
   const quick=node('div','phrases');
   for(const text of ['你好呀！','一教门口见','一起去逛公园？']){
     const chip=node('button','',quick,text);
     chip.onclick=()=>{if(!pending){draft=input.value=text;notice='';refresh();focus()}}
   }
   const footer=node('div','composer'),input=node('input','',footer);
   input.id='chatText';input.enterKeyHint='send';input.placeholder=matchMedia('(pointer:coarse)').matches?'和同学说点什么…':'回车发送　·　Esc 关闭';
   input.value=draft;input.autocomplete='off';input.ariaLabel='聊天内容，最多 80 字';
   const send=button(footer,'发送',submit,true);send.id='chatSend';
   const foot=node('div','chatFoot'),info=node('span','',foot),count=node('span','',foot);
   info.setAttribute('role','status');
   ui={details,log,input,send,info,count,restore};
   unread=0;indicator();render();refresh();log.scrollTop=log.scrollHeight;
   let composing=false;
   input.addEventListener('compositionstart',()=>{composing=true});
   input.addEventListener('compositionend',()=>{composing=false;draft=input.value;refresh()});
   input.oninput=()=>{draft=input.value;notice='';refresh()};
   input.onkeydown=e=>{
     if(e.key==='Enter'&&(e.isComposing||composing||e.keyCode===229)){e.stopPropagation();return}
     if(e.key==='Enter'){
       e.preventDefault();e.stopPropagation();if(!e.repeat)submit()
     }
   };
   mute.onclick=()=>{
     muted=!muted;mute.textContent=muted?'取消静音':'静音';
     if(muted)history=history.filter(line=>line.id===net.id);
     notice='';render();refresh()
   };
   restore.onclick=()=>{silenced.clear();render();refresh()};
   clear.onclick=()=>{history=[];notice='已清空本机显示的消息。';render();refresh()};
   window.visualViewport?.addEventListener('resize',fit);
   window.visualViewport?.addEventListener('scroll',fit);
   fit();if(!matchMedia('(pointer:coarse)').matches)focus()
 }
 function leave(){
   window.visualViewport?.removeEventListener('resize',fit);window.visualViewport?.removeEventListener('scroll',fit);
   ui?.input.blur();ui=null;clearTimeout(timer)
 }
 trigger.onclick=open;net.onStatus();
 return {open,leave}
}
