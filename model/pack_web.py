"""构建可离线预览的静态版和服务于 Sites 的网页资源，同时单独生成局域网包。
默认生成本地单人网页。传入 --online 后，配合 online/ 的 Worker 与 D1 运行公共校园。
"""
from pathlib import Path
import shutil, gzip, zipfile, json, hashlib, os, sys, re, subprocess
public='--online' in sys.argv
pages='--pages' in sys.argv
if public and pages:raise SystemExit('选择 --online 或 --pages 其中一个')
src=Path(__file__).resolve().parent.parent
game=src/'game'
site=src/('公共版资源' if public else '本地网页')
dist=src/'docs' if pages else site/'dist'
site.mkdir(exist_ok=True)
dist.mkdir(exist_ok=True,parents=True)
(site/'README.md').write_text("""# 桂林路漫游 · 徐汇旧影

本项目是独立制作的徐汇校园探索游戏。校园造型、店铺和菜品有艺术加工，与学校和实际商家没有运营关系。

- game.js 负责游戏主循环，room.js 管理同伴，chat.js 显示同场消息，public-campus.js 与在线服务通信。
- 按 I 进入冬日街拍，按 N 走访桂林公园和康健园，按 Y 选外观。公共和局域网房间按回车聊天。
- game.js 内的桂林路街景串起 44 站。walk.js 负责双面钟、屏幕、门禁和行人倒计时。
- xuhui.glb.gz 是 Blender 导出的 GLB。world.json 包含校园布局和碰撞体。
- 公共版由同源 Worker 和 D1 提供单一公共大厅。无需注册，点击进入后系统分配角色称呼。只展示游戏内状态，进度保留在浏览器。
- 局域网服务器独立运行，保存在本地交付包中。公共站点不提供安装程序或房主脚本。
- 数据 © OpenStreetMap contributors，见 https://www.openstreetmap.org/copyright 。衍生地理数据使用 ODbL 1.0。引擎许可见 vendor/THREE-LICENSE.txt。
""",'utf8')
for f in game.rglob('*'):
 if not f.is_file() or f.name in ['index.html','campus.glb']:continue
 path=dist/f.relative_to(game);path.parent.mkdir(exist_ok=True,parents=True);shutil.copyfile(f,path)
raw=(game/'campus.glb').read_bytes() if (game/'campus.glb').exists() else gzip.decompress((src/'docs/xuhui.glb.gz').read_bytes())
# Reuse the verified archive on a second build (e.g. Pages after Sites).
# XUHUI_GZIP may name an installed libdeflate-gzip binary. The result is
# ordinary gzip and the browser still uses native streaming decompression.
def pack_model():
 for file in (src/'公共版资源/dist/xuhui.glb.gz',src/'docs/xuhui.glb.gz',dist/'xuhui.glb.gz'):
  if not file.exists():continue
  try:
   block=file.read_bytes()
   if len(block)<=24*1024**2 and gzip.decompress(block)==raw:return block
  except (OSError,EOFError):pass
 encoder=os.environ.get('XUHUI_GZIP')
 if encoder:
  return subprocess.run([encoder,'-12','-c'],input=raw,stdout=subprocess.PIPE,check=True).stdout
 return gzip.compress(raw,9,mtime=0)
packed=pack_model()
if gzip.decompress(packed)!=raw:raise ValueError('Model compression verification failed')
(dist/'xuhui.glb.gz').write_bytes(packed)
if len(packed)>24*1024**2:print('NOTICE: split the model before upload',len(packed))
html=(game/'index.html').read_text('utf8')
html=html[:html.index('<script>\nif(location.protocol')]+'''<script type="module" src="./start.js"></script></body></html>'''
# Prepare the renderer and controls in parallel with the larger model download.
# Keep the import map first so dependency resolution and its CSP hash stay intact.
html=html.replace('</head>', ''.join('<link rel="modulepreload" href="./'+file+'">' for file in ('game.js','world.js','campus-reader.js','vendor/three.module.min.js','vendor/GLTFLoader.js'))+'</head>')
if public or pages:
 html=re.sub(r'<input id="name"[^>]*>','<span id="identityTag">临时称呼 · 选外套</span>',html)
 html=html.replace('徐汇旧影','徐汇校园').replace('进入校园</button>', '进入公共校园</button>').replace('局域网联机</button>','联机设置</button>')
 html=html.replace('XUHUI &nbsp; / &nbsp; 冬日晴光','XUHUI &nbsp; / &nbsp; 独立制作 · 非校方游戏')
 html=html.replace('沿着梧桐道骑一程，在红楼的长廊留张影。<br>去香樟苑吃份生煎，或在树下弹一会儿琴。','从梧桐大道骑到学思湖，和同学在琴房外廊相遇。<br>免注册。同场可见位置、动作和你发送的消息。')
 html=html.replace('本地漫游</span>','公共校园 · 在线</span>')
if pages:
 (dist/'.nojekyll').write_bytes(b'')
api=os.environ.get('CAMPUS_API','https://guilin-walk-1955-xuhui.morrallkarly-1017.chatgpt.site/api/campus') if pages else './api/campus'
loader='''window.cloudCampus=true;
window.githubCampus=%%%PAGES%%%;\nwindow.campusEndpoint=%%%API%%%;
window.publicCampus=%%%ONLINE%%%;
const text=document.getElementById('loadText'),bar=document.getElementById('loaded');
try{
 text.textContent='正在打开徐汇校园…';
 const index=fetch('./world.json').then(r=>r.ok?r.json():null).catch(()=>null);
 const res=await fetch('./xuhui.glb.gz');
 if(!res.ok)throw Error('模型暂时不可用');
 // Some hosts transparently decompress the model. Do not display a byte
 // total for the compressed file against the decoded transfer.
 const encoded=res.headers.get('content-encoding');
 const total=encoded?0:Number(res.headers.get('content-length'))||%%%BYTES%%%;
 let read=0,previous=-1;
 const progress=new TransformStream({transform(chunk,sink){
   read+=chunk.byteLength;
   const mb=read/1e6;
   const pct=Math.min(1,read/(total||%%%BYTES%%%));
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
'''.replace('%%%BYTES%%%',str(len(packed))).replace('%%%ONLINE%%%',json.dumps(public or pages)).replace('%%%API%%%',json.dumps(api)).replace('%%%PAGES%%%',json.dumps(pages))
(dist/'start.js').write_text(loader,'utf8')
html=html.replace('<title>', '<meta name="description" content="在上海师范大学徐汇校区的冬阳下漫步或飞行。与同学相约红楼、骑行桂林路、对打羽毛球，或在香樟苑前弹琴。独立校园游戏，非校方作品。"><title>')
for source,target in [(src/'model/preview.jpg','preview.jpg'),(src/'桂林路漫游·分享海报.png','poster.png')]:
 if pages and target=='poster.png':continue
 if source.is_file():shutil.copyfile(source,dist/target)
 elif target=='poster.png':shutil.copyfile(src/'model/preview.jpg',dist/'preview.jpg')
 else:raise FileNotFoundError(str(source))
origin=os.environ.get('CAMPUS_URL','').rstrip('/')
if origin:
 import html as markup
 hero=markup.escape(origin,quote=True)+'/preview.jpg'
 html=html.replace('<title>',f'<meta property="og:title" content="桂林路漫游 · 上海师大徐汇校区"><meta property="og:type" content="website"><meta property="og:image" content="{hero}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:description" content="在校门、梧桐道和红楼中自由漫游，与同伴同游徐汇，寻找琴房、学思桥和西操场。独立制作，非校方作品。"><title>')
(dist/'index.html').write_text(html,'utf8')
if pages:
 print('GitHub Pages',len(packed),'bytes')
 raise SystemExit(0)
lan=src/'桂林路漫游·局域网版.zip'
with zipfile.ZipFile(lan,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for f in sorted(game.rglob('*'))+[src/'局域网联机.cmd',src/'单人游玩.cmd',src/'server.cjs',src/'model/survey.json',src/'model/landuse.json']:
  if f.is_file():z.write(f,str(f.relative_to(src)).replace('\\','/'))
 z.writestr('先读我.txt',('''桂林路漫游 · 徐汇旧影

在 Windows 上完整解压。房主电脑需要 Node.js 18 或以上版本。
双击「局域网联机.cmd」。第一次访问需要加载模型。
启动窗口保持打开，在游戏首页点“邀请好友”，或进游戏按 H 再选择邀请好友。在列表中选择所用网络的地址，给同学扫二维码或复制完整邀请链接。
同伴使用同一局域网的设备访问该链接即可，不需要安装游戏或 Node.js。
最多 16 人。点击「聊天」或按回车即可发言，同场玩家都能看到。只在可信的网络内分享，收好本次邀请链接。退出时关闭房主启动窗口。重开房间会生成新邀请。
如校园无线网开启设备隔离，局域网设备可能互相无法访问。可在允许设备互访的家庭网络或个人热点下使用。
房主可使用单人游玩.cmd 独自漫游。单人和联机房间分开。

WASD 移动，鼠标转向或按住左键拖动，轻按 Shift 或右键冲刺，按住 Shift 疾跑，V 换视角，M 地图，H 帮助，E 互动。
L 实景路线，方括号左右键切换机位，X 退出路线。H 可以调整转向灵敏度、平滑和画质。
按 K 选「桂林路街景」，可从桥头走到校门和西操场。点左右箭头或按 L 换站。路上靠近闸机即可通行。
Y 选择人物造型和外套，I 进入冬日街拍，N 打开北面双园。按回车打开同场聊天，再按回车发送，Esc 退出。
空格跳跃，空中再按一次展开滑翔翼，再按收翼。攀岩点贴墙按 W 上攀，A / D 横移，S 下移，空格蹬跃，C 松手。
F 自由飞行或降落，E 上升或复飞，Q 下降，B 全校航拍，T 在晴日、日暮、阴天间切换，P 照片，U 隐藏界面。
K 选择校园活动或校园生活，使用游戏扫码骑行、在食堂点餐、看取景路线。W 前进，A / D 转向，空格刹车，E 在路边锁车。球类中按 E 离开，按 V 可换视角。
一教内按 E 查看黑板，J 入座，V 切换视角，E 或 J 起身。可沿东楼梯逐层走到五楼。
足球用空格或左键蓄力，松开射门。C 短传，Q 找球。多人按入场情况分队。
羽毛球按空格发球、回球，WASD 移动和控制落点。先得 5 分取胜。05 号场最多两人，其余同伴可在场边观赛。
钢琴按屏幕上的字母键，也可鼠标点击或触屏弹奏。Z / X 换音区，空格延音，Esc 离座。
琴凳可供两人合奏，旁边的玩家也能听到。电脑合成单键声音，无预录乐曲。

非校方官方游戏。面向游玩的冬日艺术重建，室内、活动与道路细节均有设计加工。
地图数据 © OpenStreetMap contributors https://www.openstreetmap.org/copyright
model/survey.json、model/landuse.json 及 game/world.json 中的衍生地图数据采用 ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/
游戏使用 Three.js，许可见 game/vendor/THREE-LICENSE.txt。
邀请二维码由本机生成，使用 Kazuhiko Arase 的 QRCode for JavaScript，许可见 game/vendor/qr.js 和 QRCode-THIRD-PARTY.txt。
'''.replace('\n','\r\n')).encode('utf-8-sig'))
with zipfile.ZipFile(lan) as z:
 assert z.testzip() is None and z.read('game/campus.glb')==raw
assert not (dist/'Xuhui-LAN.zip').exists()
print('New files',len(list(dist.rglob('*'))),'raw',len(raw),'packed',len(packed),'LAN',lan.stat().st_size)
print('shasum',hashlib.sha256(raw).hexdigest()[:12])
