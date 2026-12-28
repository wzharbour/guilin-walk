# 公共校园服务　／　本机联调

玩游戏可以直接[进入公共校园](https://guilin-walk-1955-xuhui.morrallkarly-1017.chatgpt.site/)。局域网联机按上级目录的[游玩说明](../游玩说明.md)操作。以下步骤只用于在开发机上测试与公共版相同的逻辑。

## 本地建一座独立的测试校园

测试使用 Python 3.11、Node.js 22、Wrangler 4.92.0 和浏览器。下列命令从解压后的工程根目录运行，需要命令行可以找到 wrangler。首次准备会用 game 和 model 中的资源重新生成公共版前端、局域网压缩包和「本机联调」目录，不改动 Blender 文件。

~~~powershell
python online/prepare_local.py
Set-Location -LiteralPath '本机联调'
wrangler d1 execute DB --local --file ./schema.sql --config ./wrangler.json
wrangler dev --local --config ./wrangler.json --ip 127.0.0.1 --port 8845
~~~

使用两个浏览器窗口打开 [本机入口](http://127.0.0.1:8845/)，各自点击进入。进场后左下角应显示两人。另可用[本机咖啡店入口](http://127.0.0.1:8845/#scene=shop-coffee)确认两名角色在同一家店的门口。按 Ctrl+C 结束服务。

生成的配置只包含本机测试占位数据库标识。它不会读取线上玩家状态，不含站点管理权限或线上部署凭据。修改源文件请改 online 及 game 里的文件，然后重新运行准备步骤。

## 联机原理

- game/public-campus.js 向同源 /api/campus 同步角色状态。每次进入都自动使用临时身份。地点链接只带机位或地点标识。
- online/worker.ts 返回首页和静态资源，online/campus.mjs 处理人数、动作和共享门状态。online/drizzle/0000_campus.sql 定义两张表。准备脚本将站点构建时的 HTML 导入改成本地可直接运行的内联值。
- 大厅上限 48 个活跃角色。客户端离开时请求移除，超过 16.5 秒未更新的座位可由新玩家复用。数据库中的过期条目会在后续入场时清理。在线位置用于显示同伴，个人集章、店铺和口味保存在浏览器本机。
- 球局由参与客户端协调，适合同学休闲游玩。多人时的同步间隔和体感速度会受设备、后台标签页和网络往返时间影响。测试房间、公开站点和本地的 16 人局域网服务各自独立。
