window.cloudCampus=true;
window.githubCampus=true;
window.campusEndpoint="https://guilin-walk-1955-xuhui.morrallkarly-1017.chatgpt.site/api/campus";
window.publicCampus=true;
const text=document.getElementById('loadText'),bar=document.getElementById('loaded');
try{
 text.textContent='正在打开徐汇校园…';
 const index=fetch('./world.json').then(r=>r.ok?r.json():null).catch(()=>null);
 const res=await fetch('./xuhui.glb.gz');
 if(!res.ok)throw Error('模型暂时不可用');
 // Some hosts transparently decompress the model. Do not display a byte
 // total for the compressed file against the decoded transfer.
 const encoded=res.headers.get('content-encoding');
 const total=encoded?0:Number(res.headers.get('content-length'))||24722860;
 let read=0,previous=-1;
 const progress=new TransformStream({transform(chunk,sink){
   read+=chunk.byteLength;
   const mb=read/1e6;
   const pct=Math.min(1,read/(total||24722860));
   if(Math.floor(pct*100)!==previous){
     previous=Math.floor(pct*100);
     bar.style.width=(4+pct*52)+'%';
     const count=total&&read<=total?' / '+(total/1e6).toFixed(1):'';
     text.textContent='载入校园模型　'+mb.toFixed(1)+count+' MB'
   }
   sink.enqueue(chunk)
 }});
 const bits=await new Response(res.body.pipeThrough(progress)).blob();
 bar.style.width='58%';
 text.textContent='正在展开校园模型…';
 const magic=new Uint8Array(await bits.slice(0,4).arrayBuffer());
 let model=bits.stream();
 if(magic[0]===31&&magic[1]===139)model=model.pipeThrough(new DecompressionStream('gzip'));
 else if(magic[0]!==103||magic[1]!==108||magic[2]!==84||magic[3]!==70)throw Error('模型格式不正确');
 window.campusData=await index;
 window.campusStream=model;
 bar.style.width='62%';
 text.textContent='正在搭建校园…';
 await import('./game.js');
}catch(e){
 text.textContent=typeof DecompressionStream==='undefined'?'浏览器无法解压模型，请使用支持 gzip 流解压的新版浏览器。':'校园载入中断，请检查网络后重试。';
 console.error(e);
 const reload=document.createElement('button');
 reload.className='btn primary';reload.textContent='重新加载';
 reload.onclick=()=>location.reload();text.parentNode.append(reload);
 if(window.publicCampus&&!window.githubCampus){
   const poster=document.createElement('a');poster.className='btn';poster.textContent='先看校园海报';
   poster.href='./poster.png';text.parentNode.append(poster)
 }
}
