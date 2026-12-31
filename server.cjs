'use strict';
// 只提供 game 目录下的静态资源。每次启动都是一个独立的房间。
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { spawn } = require('node:child_process');

const root = fs.realpathSync(path.join(__dirname, 'game'));
const lan = process.argv.includes('--lan');
const portArg = process.argv.find(a => a.startsWith('--port='));
const requested = Number(portArg ? portArg.slice(7) : 8765);
if (!Number.isInteger(requested) || requested < 0 || requested > 65535) {
  throw new Error('端口号需为 0 至 65535 之间的整数。');
}
const token = lan ? crypto.randomBytes(18).toString('base64url') : '';
const suffix = lan ? '?join=' + token : '';
const players = new Map();
const doors = Object.create(null);
let invites, hosts, cookie, addresses;
function isLocal(req) {
  const ip = req.socket.remoteAddress;
  if (ip === '127.0.0.1') return true;
  if (!ip || !/^\d+(\.\d+){3}$/.test(ip)) return false;
  const bytes = ip.split('.').map(Number);
  return addresses.some(({network, mask, ip: own}) => ip === own ||
    mask.some(Boolean) && bytes.every((v,i) => (v & mask[i]) === network[i]));
}
// Room clients request the same model. Compress it once in memory to reduce Wi-Fi traffic.
let campus;
async function sharedCampus() {
  const model = path.join(root, 'campus.glb');
  const real = await fs.promises.realpath(model);
  if (!inside(real)) throw Error();
  const raw = await fs.promises.readFile(real);
  return new Promise((resolve, reject) => zlib.gzip(raw,{level:4},(err,data)=>err?reject(err):resolve(data)));
}

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.wasm': 'application/wasm',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8', '.ktx2': 'image/ktx2'
};

function check(req) {
  if (lan && !isLocal(req)) return;
  if (!hosts.has(req.headers.host) || !req.url.startsWith('/') || req.url.startsWith('//')) return;
  if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) return;
  try { return new URL(req.url, 'http://' + req.headers.host); } catch {}
}
function inside(file) {
  const rel = path.relative(root, file);
  return rel && !rel.startsWith('..') && !path.isAbsolute(rel);
}
const server = http.createServer(async (req, res) => {
  function reject(status, message) {
    res.writeHead(status, {'Content-Type':'text/plain; charset=utf-8', 'Cache-Control':'no-store'});
    res.end(message);
  }
  const url = check(req);
  if (!url) return reject(403, '无效的访问地址。');
  if (!['GET', 'HEAD'].includes(req.method)) return reject(405, '只支持读取文件。');
  if (lan) {
    // 模块、模型等子资源的 URL 无需附加邀请口令。
    if (url.searchParams.get('join') === token) {
      res.setHeader('Set-Cookie', cookie + '; HttpOnly; SameSite=Lax; Path=/');
    } else if (url.searchParams.has('join') || !(req.headers.cookie || '').split(/;\s*/).includes(cookie)) {
      return reject(403, '请用房主本次启动后提供的完整邀请链接进入。');
    }
  }
  try {
    const name = decodeURIComponent(url.pathname);
    if (/[\\:\x00-\x1f]/.test(name)) throw Error();
    const file = path.resolve(root, name === '/' ? 'index.html' : name.slice(1));
    if (!inside(file)) throw Error();
    const real = await fs.promises.realpath(file);
    if (!inside(real)) throw Error();
    const stat = await fs.promises.stat(real);
    if (lan && stat.isFile() && name === '/campus.glb' && /\bgzip\b/.test(req.headers['accept-encoding']||'')) {
      const body = await (campus ??= sharedCampus().catch(e=>{campus=null;throw e}));
      res.writeHead(200,{'Content-Type':'model/gltf-binary','Content-Encoding':'gzip','Content-Length':body.length,
        'Vary':'Accept-Encoding','Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff',
        'Cross-Origin-Resource-Policy':'same-origin','Referrer-Policy':'no-referrer'});
      return res.end(req.method==='HEAD'?undefined:body);
    }
    if (!stat.isFile()) throw Error();
    res.writeHead(200, {
      'Content-Type': types[path.extname(real).toLowerCase()] || 'application/octet-stream',
      'Content-Length': stat.size, 'Cache-Control':'private, no-cache',
      'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer',
      'Cross-Origin-Resource-Policy':'same-origin', 'X-Frame-Options':'DENY'
    });
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(real);
    res.once('close', () => stream.destroy());
    stream.on('error', () => res.destroy()).pipe(res);
  } catch { reject(404, '未找到游戏资源。'); }
});

// RFC 6455，文本消息。只同步公开的游戏状态和门的位置。
function frame(data, opcode = 1) {
  const payload = Buffer.isBuffer(data) ? data : Buffer.from(JSON.stringify(data));
  const header = Buffer.alloc(payload.length < 126 ? 2 : 4);
  header[0] = 128 | opcode;
  header[1] = header.length === 2 ? payload.length : 126;
  if (header.length === 4) header.writeUInt16BE(payload.length, 2);
  return Buffer.concat([header, payload]);
}
function broadcast(message) {
  const bytes = frame(message);
  for (const {socket} of players.values()) {
    if (socket.writableLength > 256 * 1024) socket.destroy();
    else if (socket.writable) socket.write(bytes);
  }
}
function clean(value, limit) {
  return typeof value === 'string'
    ? Array.from(value.replace(/[<>&"'\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '').trim()).slice(0, limit).join('')
    : '';
}
function receive(client, text) {
  const msg = JSON.parse(text);
  if (!msg || typeof msg !== 'object') return;
  if (msg.type === 'state') {
    const {x,y,z,yaw,speed,name,color,action} = msg;
    if (![x,y,z,yaw,speed].every(n => Number.isFinite(n) && Math.abs(n) <= 1000000)) return;
    const tint = (Number.isInteger(color) && color >= 0 && color <= 0xffffff) ||
                 (typeof color === 'string' && /^#?[a-z0-9]{1,16}$/i.test(color)) ? color : '#246985';
    const mode=['ball','shuttle','piano','desk','meal','bike'].includes(msg.mode)?msg.mode:'';
    const match=(mode==='ball'||mode==='shuttle')&&Array.isArray(msg.match)&&msg.match.length===26&&
      msg.match.every(v=>Number.isFinite(v)&&Math.abs(v)<=100000)?msg.match:null;
    const unit=k=>Number.isFinite(msg[k])?Math.max(0,Math.min(msg[k],1)):0;
    client.state = {id:client.id,seat:client.seat,x,y,z,yaw,speed:Math.max(0,Math.min(speed,70)),
      tray:(!mode||mode==='meal')&&Number.isInteger(msg.tray)&&msg.tray>0&&msg.tray<=9?msg.tray:0,
      bike:mode==='bike'&&Number.isInteger(msg.bike)&&msg.bike>=0&&msg.bike<10?msg.bike:null,name:clean(name,16)||'同学',color:tint,look:Number.isInteger(msg.look)&&msg.look>=0&&msg.look<4?msg.look:0,action:clean(action,24),mode,match,
      flying:!mode&&!!msg.flying,
      ...(!mode&&!msg.flying&&action==='climb'?{grip:Number.isFinite(msg.grip)?Math.max(-512,Math.min(512,msg.grip)):0,pull:unit('pull')}:{}),
      ...(!mode&&msg.flying?{wings:msg.wings==null?1:unit('wings'),flare:unit('flare'),
        bank:Number.isFinite(msg.bank)?Math.max(-.34,Math.min(msg.bank,.34)):0,
        glideSpeed:Number.isFinite(msg.glideSpeed)?Math.max(0,Math.min(msg.glideSpeed,54)):speed}:{}),
      kick:unit('kick'),swing:unit('swing'),tap:unit('tap'),
      hand:Number.isFinite(msg.hand)?Math.max(-1,Math.min(msg.hand,1)):0};
  } else if (msg.type==='chat'&&client.state) {
    const now=Date.now();
    const line=typeof msg.body==='string'&&msg.body.length<=240?msg.body.normalize('NFC')
      .replace(/[\p{Cc}\p{Cs}\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu,'').replace(/\s+/gu,' ').trim():'';
    const invalid=!/[^\s\p{Cf}\p{M}]/u.test(line)||Array.from(line).length>80;
    if(invalid||now-client.spoke<1400){
      if(client.socket.writable)client.socket.write(frame({type:'receipt',status:invalid?'invalid':'wait'}));
      return
    }
    client.spoke=now;
    broadcast({type:'chat',id:client.id,name:client.state.name,text:line,sent:now});
  } else if (msg.type==='event'&&client.state) {
    const {kind,args}=msg;
    if(!['key','hit','reset'].includes(kind)||!Array.isArray(args)||args.length>6||
       !args.every(v=>Number.isFinite(v)&&Math.abs(v)<=100000))return;
    if(kind==='key'&&(client.state.mode!=='piano'||!Number.isInteger(args[0])||args[0]<21||args[0]>108))return;
    if(kind!=='key'&&!['ball','shuttle'].includes(client.state.mode))return;
    broadcast({type:'event',kind,args,player:client.state});
  } else if (msg.type === 'door' && typeof msg.open === 'boolean') {
    const id = typeof msg.id === 'string' || Number.isInteger(msg.id) ? String(msg.id) : '';
    if (!/^[\p{L}\p{N}_.:-]{1,48}$/u.test(id) || id in Object.prototype) return;
    if (!(id in doors) && Object.keys(doors).length >= 128) return;
    if (doors[id] === msg.open) return;
    doors[id] = msg.open;
    broadcast({type:'door', id, open:msg.open});
  }
}

function handleFrames(client, head) {
  const {socket} = client;
  const decoder = new TextDecoder('utf-8', {fatal:true});
  let buf = Buffer.alloc(0), fragment = null, start = Date.now(), count = 0;
  function read(chunk) {
    if (!socket.writable) return;
    const now = Date.now();
    if (now - start >= 1000) { start = now; count = 0; }
    buf = buf.length ? Buffer.concat([buf, chunk]) : chunk;
    while (buf.length >= 2) {
      const fin = buf[0] & 128, op = buf[0] & 15;
      let len = buf[1] & 127, i = 2;
      if ((buf[0] & 112) || !(buf[1] & 128) || len === 127 || (op >= 8 && (!fin || len > 125))) return socket.destroy();
      if (len === 126) {
        if (buf.length < 4) return;
        len = buf.readUInt16BE(2); i = 4;
      }
      if (len > 4096) return socket.destroy();
      if (buf.length < i + 4 + len) return;
      if (++count > 120) return socket.destroy();
      client.alive = true;
      const payload = buf.subarray(i + 4, i + 4 + len);
      for (let k = 0; k < len; ++k) payload[k] ^= buf[i + (k & 3)];
      buf = buf.subarray(i + 4 + len);
      if (op === 8) return socket.end(frame(Buffer.alloc(0), 8));
      if (op === 9) { socket.write(frame(payload, 10)); continue; }
      if (op === 10) continue;
      if (op !== (fragment ? 0 : 1)) return socket.destroy();
      fragment = fragment ? Buffer.concat([fragment,payload]) : payload;
      if (fragment.length > 4096) return socket.destroy();
      if (!fin) continue;
      try { receive(client, decoder.decode(fragment)); } catch { return socket.destroy(); }
      fragment = null;
    }
  }
  socket.on('data', read);
  if (head.length) read(head);
}
server.on('upgrade', (req, socket, head) => {
  socket.on('error', () => socket.destroy());
  const url = check(req), key = req.headers['sec-websocket-key'];
  if (!url || url.pathname !== '/ws' || (lan && url.searchParams.get('join') !== token) ||
      req.method !== 'GET' || req.headers.upgrade?.toLowerCase() !== 'websocket' ||
      req.headers['sec-websocket-version'] !== '13' || !/^[a-zA-Z0-9+/]{22}==$/.test(key || '')) {
    return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
  }
  if (players.size >= 16) return socket.end('HTTP/1.1 503 Room full\r\nConnection: close\r\n\r\n');
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.setNoDelay(true);
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  const id = crypto.randomBytes(6).toString('hex');
  const occupied = new Set([...players.values()].map(player => player.seat));
  let seat = 0;
  while (occupied.has(seat)) seat++;
  const client = {id, seat, socket, alive:true, state:null};
  players.set(id, client);
  socket.on('end', () => socket.end());
  socket.once('close', () => players.delete(id));
  const local = req.socket.remoteAddress === '127.0.0.1';
  const shared = invites.filter(u => local || new URL(u).host === req.headers.host);
  socket.write(frame({type:'welcome', id, seat, lan, invites:shared, doors,now:Date.now()}));
  handleFrames(client, head);
});
setInterval(() => {
  if (!players.size) return;
  broadcast({type:'snapshot', now:Date.now(),players:[...players.values()].map(c => c.state).filter(Boolean), doors});
}, 67).unref();
setInterval(() => {
  for (const c of players.values()) {
    if (!c.alive) c.socket.destroy();
    else if (c.socket.writable) { c.alive = false; c.socket.write(frame(Buffer.alloc(0), 9)); }
  }
}, 12000).unref();

function openBrowser(url) {
  const [cmd,args] = process.platform === 'win32'
    ? ['rundll32.exe', ['url.dll,FileProtocolHandler', url]]
    : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]];
  const cp = spawn(cmd, args, {detached:true, stdio:'ignore', windowsHide:true});
  cp.on('error', () => console.log('请手动在浏览器中打开上面的本机地址。'));
  cp.unref();
}

const bind = lan ? '0.0.0.0' : '127.0.0.1';
server.once('error', err => {
  if (requested && ['EADDRINUSE','EACCES'].includes(err.code)) server.listen(0, bind);
  else throw err;
});
server.on('listening', () => {
  const {port} = server.address();
  const local = 'http://127.0.0.1:' + port + '/' + suffix;
  const adapters = lan ? Object.entries(os.networkInterfaces()).flatMap(([name,items]) =>
    items.filter(a => !a.internal && a.family === 'IPv4').map(a => ({
      name, ip:a.address, mask:a.netmask, priority:/virtual|vmware|vpn|wsl|docker|vEthernet|hyper-v|tun/i.test(name) ? 2 :
        /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address) ? 0 : 1
    }))).sort((a,b) => a.priority - b.priority) : [];
  addresses = adapters.map(a => {
    const mask = a.mask.split('.').map(Number);
    return {ip:a.ip, mask, network:a.ip.split('.').map((v,i)=>Number(v) & mask[i])};
  });
  invites = [...new Set(adapters.map(a => 'http://' + a.ip + ':' + port + '/' + suffix))].slice(0,20);
  hosts = new Set(['localhost:' + port, '127.0.0.1:' + port, ...adapters.map(a => a.ip + ':' + port)]);
  cookie = 'xuhui_' + port + '=' + token;
  console.log('\n  上海师范大学 · 徐汇校区    ' + (lan ? '局域网联机' : '单人游玩'));
  console.log('\n  本机打开   ' + local);
  if (lan) {
    console.log('\n  请只在信任的局域网内使用。将同一网络对应的完整链接发给好友。');
    invites.forEach((u,i) => console.log('  ' + adapters[i].name + '   ' + u));
    if (!invites.length) console.log('  未检测到局域网 IPv4 地址。请连接网络后重启。');
  }
  console.log('\n  游玩时请保留此窗口。关闭窗口或按 Ctrl+C 可结束房间。\n');
  if (process.argv.includes('--open')) openBrowser(local);
});
// Windows 允许 0.0.0.0 和 127.0.0.1 同时绑定同一端口。先确认本机链接没有被占用。
if (!requested) server.listen(0, bind);
else {
  const probe = require('node:net').connect(requested, '127.0.0.1');
  probe.once('connect', () => { probe.destroy(); server.listen(0, bind); });
  probe.once('error', () => server.listen(requested, bind));
}
