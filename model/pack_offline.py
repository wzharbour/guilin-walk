"""用 Python 标准库将局域网版的网页与模型打包为一个离线 HTML 文件。"""
from pathlib import Path
import base64,gzip,json,re
out=Path(__file__).resolve().parent.parent
root=out/'game'
read=lambda file:(root/file).read_text(encoding='utf8')
encode=lambda bs:base64.b64encode(bs).decode('ascii')
html=read('index.html')
html=html.replace('<link rel="stylesheet" href="./style.css">','<style>'+read('style.css')+'</style>')
html=html.replace('<title>','<!--\n'+read('vendor/THREE-LICENSE.txt')+'\n-->\n<title>')
mods={}
for src in sorted(root.rglob('*.js')):
    js=src.read_text(encoding='utf8')
    def rewrite(m):
        target=(src.parent/m[2]).resolve().relative_to(root).as_posix()
        return m[1]+'"campus/'+target+'"'
    js=re.sub(r"""(\bfrom\s*)['"](\.{1,2}/[^'"]*\.js)['"]""",rewrite,js)
    mods['campus/'+src.relative_to(root).as_posix()]='data:text/javascript;base64,'+encode(js.encode('utf8'))
mods['three']=mods.pop('campus/vendor/three.module.min.js')
html=re.sub(r'<script type="importmap">.*?</script>','<script type="importmap">'+json.dumps(dict(imports=mods),ensure_ascii=False)+'</script>',html)
model=encode(gzip.compress((root/'campus.glb').read_bytes(),compresslevel=5,mtime=0))
html=html[:html.index('<script>\nif(location.protocol')]+'''<script type="module">
try{
  window.campusData='''+read('world.json')+''';
  document.getElementById('loadText').textContent='正在展开离线校园…';
  let encoded="'''+model+'''";
  let compressed;
  if(typeof Uint8Array.fromBase64==='function')compressed=Uint8Array.fromBase64(encoded);
  else{
    const binary=atob(encoded);
    compressed=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)compressed[i]=binary.charCodeAt(i)
  }
  encoded='';
  window.campusStream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
  compressed=null;
  await import('campus/game.js');
}catch(e){
  document.getElementById('loadText').textContent='请在支持 WebGL 2 的新版 Chrome 或 Edge 中打开。'+String(e.message).slice(0,100);
  console.error(e);
}
</script></body></html>'''
target=out/'桂林路漫游·离线版.html'
target.write_text(html,encoding='utf8')
print('Offline build',target.stat().st_size,'bytes.')
