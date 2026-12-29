# 桂林路漫游 · 上海师范大学徐汇校区

**[进入校园 · 多人 / 单人](https://wzharbour.github.io/guilin-walk/)**　·　[校门口的桥](https://wzharbour.github.io/guilin-walk/#scene=gateBridge)　·　[一教门前](https://wzharbour.github.io/guilin-walk/#scene=redWalk)　·　[香樟苑钢琴](https://wzharbour.github.io/guilin-walk/#scene=piano)　·　[档案馆](https://wzharbour.github.io/guilin-walk/#scene=archiveDoor)

[![桂林路漫游的校园实景](docs/preview.jpg)](https://wzharbour.github.io/guilin-walk/)

从桂林路过桥，沿梧桐道走到一教。可以进教室看黑板、骑车去学思湖、在香樟苑点餐弹琴，或在操场踢一场球。校园、建筑和人物均由程序建模。这是一款独立创作的校园探索游戏，非学校官方项目。位置与外观经过近似重建，请勿据此导航。

## 一教西侧的散步路线

从桂林路校门沿学思西路往西，走过一教，前方是「为人师表」花雕。左手是方钟、草坪和成排的香樟，树后能看见篮球架。转到一教后面，沿黄线弯道找档案馆的金字山墙。经过学思园连廊，沿绿砖路去香樟苑吃生煎。

[为人师表](https://wzharbour.github.io/guilin-walk/#scene=garden)　·　[方钟草坪](https://wzharbour.github.io/guilin-walk/#scene=fieldClock)　·　[篮球场](https://wzharbour.github.io/guilin-walk/#scene=basketWalk)　·　[一教后街](https://wzharbour.github.io/guilin-walk/#scene=firstPath)　·　[档案馆](https://wzharbour.github.io/guilin-walk/#scene=archiveDoor)　·　[学思园](https://wzharbour.github.io/guilin-walk/#scene=xuesiGate)　·　[香樟苑](https://wzharbour.github.io/guilin-walk/#scene=xiangPorch)

点开链接后选择「前往」，可直接在取景点开始。按 **K → 桂林路街景** 选一站，按 **[** 或 **]** 前后切换。手机可以点左右箭头。街景路线有 29 站，和实景路线共用部分机位。

[分享手机海报](./桂林路漫游·单人海报.png)　·　[单人试玩二维码](./GitHub单人试玩二维码.png)

## 选择玩法

| 入口 | 怎么玩 |
| --- | --- |
| [GitHub Pages 主入口](https://wzharbour.github.io/guilin-walk/) | 电脑或手机使用支持 WebGL 2 和 gzip 解压流的浏览器。压缩模型约 23 MB，首次加载还需地图和程序。默认进入公共校园，也可点「单人漫游」独自游玩。地点链接只分享取景点。 |
| [公共校园](https://guilin-walk-1955-xuhui.morrallkarly-1017.chatgpt.site/) | 原入口和 GitHub 使用同一个 48 人大厅。联机状态和文字聊天由公共校园服务同步。网络受限时可在 GitHub 首页点单人漫游。 |
| 本机与局域网 | 下方步骤可从源码启动。房主和同伴使用同一个允许设备互访的可信网络，手机可以扫描房主页面的邀请二维码。 |

点「聊天」或按 **Enter**，用系统分配的临时称呼向同场玩家发言。每条最多 80 字。支持静音、屏蔽和清空本机消息。新同学进场看不到此前的内容。公共服务短暂缓冲消息以便同步，详情见 [联机实现](online/README.md)。不要发送个人信息。

手机左手移动，右手拖动视角。电脑用 **WASD** 移动、**V** 切换视角、**E** 互动、**M** 搜地点、**K** 选活动或街景、**F** 飞行、**B** 航拍。按 **H** 可调整画质和转向。不同站点的进度各自保存。

<a id="download"></a>

## 下载与开发

[下载项目源码和压缩模型](https://github.com/wzharbour/guilin-walk/archive/refs/heads/main.zip)。下载后由下方命令生成单人文件、局域网游戏包和 Blender 场景。图册和海报属于另行整理的分享资料。

克隆仓库或下载并完整解压源文件。只预览网页可在根目录运行 `python -m http.server 8080 --bind 127.0.0.1 --directory docs`，再打开 [本机预览](http://127.0.0.1:8080/)。无需下载其他脚本或依赖包。

### 单人或局域网

安装 Python 3.11 和 Node.js 18 或以上版本。首次运行在项目根目录还原模型。压缩文件与网页使用同一份数据。

```sh
python model/restore.py
node server.cjs
```

按终端显示的地址进入。局域网房主改用 `node server.cjs --lan`，也可以在还原模型后双击对应的 Windows 启动文件。只向同一网络的同伴分享游戏生成的本次邀请链接，关闭服务后邀请失效。

### 改场景

- `game/` 是原始前端。地图数据为 `world.json`，模型为 `campus.glb`。后者解压后大于 100 MiB，仓库只保存无损压缩副本 `docs/xuhui.glb.gz`。
- `model/` 是 Blender 生成脚本与布局数据。用安装了中文字体的 Blender 4.3 在后台运行 `blender --background --factory-startup --python-exit-code 1 --python model/build.py`。脚本会生成或覆盖 `model/Xuhui.blend` 和游戏模型、布局，修改过的工程请先另存。生成时的中文字体会影响字形。
- `python model/pack_web.py --pages` 从游戏目录生成 `docs/`。Pages 以 main 分支的 docs 为发布源。跨站联机只允许指定的 GitHub 来源。自行部署时，请设置自己的 `CAMPUS_API` 并调整后端允许来源。更换站点时可用环境变量 `CAMPUS_URL` 指定分享图的绝对网址前缀。
- `python model/pack_offline.py` 可生成单文件离线版。联机服务的本地调试方法见 [online](online/README.md)。
- [建模依据与范围](建模依据与范围.md)　·　[详细操作说明](游玩说明.md)

## 署名与许可

地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。`model/survey.json`、`model/landuse.json` 及布局中的衍生地理数据按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。所用第三方代码见 [Three.js 许可](game/vendor/THREE-LICENSE.txt) 和 [二维码生成库许可](game/vendor/QRCode-THIRD-PARTY.txt)。仓库不附带操作系统字体或参考照片。
