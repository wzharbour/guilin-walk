// One public campus. A short-lived random browser key is private. A separate
// random label identifies the avatar and changes when that visit ends.
// No names, usernames, messages, files or real-world coordinates are accepted.
const slots=48, lease=16500;
const allowed=['','ball','shuttle','piano','desk','bike','meal'];
const gates={first:[-227,-90],archives:[-304,-124],canteen:[-415,5.81],wenyuan:[160,-144],theatre:[86,148],stage:[86,137.7]};
const clothes=[0x14675f,0xb74636,0x3266a3,0xce812a,0x745590];
const byNumber=['梧桐','银杏','冬青','香樟','桂花','玉兰','紫薇','水杉'];
const meta={'Cache-Control':'private, no-store','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cross-Origin-Resource-Policy':'same-origin'};
const reply=(what,status=200)=>new Response(JSON.stringify(what),{status,headers:meta});
const num=(v,a,b)=>Number.isFinite(v)?Math.round(1000*Math.max(a,Math.min(b,v)))/1000:0;
const n01=v=>num(v,0,1);
function readPose(p){
  if(!p||![p.x,p.y,p.z,p.yaw].every(Number.isFinite))return null;
  const mode=allowed.includes(p.mode)?p.mode:'';
  const sport=mode==='ball'||mode==='shuttle';
  const player={x:num(p.x,-1004,618),z:num(p.z,-696,400),y:num(p.y,-.5,250),yaw:num(p.yaw%(Math.PI*2),-7,7),mode,
    speed:num(p.speed,0,70),color:clothes.includes(p.color)?p.color:clothes[0],
    action:['jump','wave'].includes(p.action)?p.action:'',flying:!mode&&p.flying===true,
    bike:mode==='bike'&&Number.isInteger(p.bike)&&p.bike>=0&&p.bike<10?p.bike:null,
    tray:(!mode||mode==='meal')&&Number.isInteger(p.tray)&&p.tray>0&&p.tray<=9?p.tray:0,
    kick:n01(p.kick),swing:n01(p.swing),tap:n01(p.tap),hand:num(p.hand,-1,1),
    match:sport&&Array.isArray(p.match)&&p.match.length===26&&p.match.every(v=>Number.isFinite(v)&&Math.abs(v)<100001)?p.match:null};
  // Remote events use monotonic sequence numbers per visit. Allow short,
  // bounded numeric gestures only and copy the allowed fields explicitly.
  player.events=[];
  for(const ev of Array.isArray(p.events)?p.events.slice(-18):[]){
    if(!Array.isArray(ev)||!Number.isSafeInteger(ev[0])||ev[0]<1)continue;
    const [seq,kind,a,b,c]=ev;
    if(kind==='key'&&mode==='piano'&&Number.isInteger(a)&&a>=21&&a<=108)player.events.push([seq,kind,a,n01(b)]);
    if(!sport)continue;
    if(kind==='hit'||kind==='reset')player.events.push([seq,kind,num(a,-1,1),num(b,-1,1),num(c,0,100000)]);
  }
  return player
}
async function readLimited(request) {
  if(!request.body)return;
  if(Number(request.headers.get('content-length'))>6072){await request.body.cancel().catch(()=>{});return}
  const reader=request.body.getReader(),decoder=new TextDecoder();let data='',n=0;
  try{
    while(true){
      const {value,done}=await reader.read();if(done)break;
      n+=value.length;if(n>6072){await reader.cancel();return}
      data+=decoder.decode(value,{stream:true})
    }
    return JSON.parse(data+decoder.decode())
  }catch{return}
}
const identity=seat=>byNumber[seat%8]+'同学 '+String(seat+1).padStart(2,'0');
export async function campus(request,DB,now=Date.now()){
  const url=new URL(request.url);
  if(request.method==='GET')return reply({campus:'xuhui',version:5,capacity:slots});
  if(request.method!=='POST')return reply({error:'method'},405);
  // Consume the bounded request before returning an early response. This
  // lets HTTP keep-alive reuse the connection even after a rejected origin.
  const body=await readLimited(request);
  const origin=request.headers.get('Origin');
  if((origin&&origin!==url.origin)||request.headers.get('sec-fetch-site')==='cross-site'||request.headers.get('X-Xuhui')!=='5'||!/^application\/json(\s*;|$)/i.test(request.headers.get('Content-Type')||''))return reply({error:'origin'},403);
  if(!body||typeof body.key!=='string'||!/^[a-f0-9]{32}$/.test(body.key))return reply({error:'request'},400);
  const key=body.key,serial=body.serial;
  try{
    const sql=(code,...args)=>DB.prepare(code).bind(...args);
    if(body.leave===true){
      await sql('DELETE FROM campus_player WHERE session=?',key).run();
      return reply({left:true})
    }
    const p=readPose(body.pose);
    if(!p||!Number.isSafeInteger(serial)||serial<1)return reply({error:'pose'},400);
    const limit=now-lease,pose=JSON.stringify(p);
    const tasks=[];
    if(body.hello){
      // Allocation and snapshots share a transaction. A slot cannot be
      // claimed by two simultaneous arrivals, including after inactivity.
      tasks.push(sql('DELETE FROM campus_player WHERE seen<?',limit));
      tasks.push(sql('WITH RECURSIVE seats(n) AS (SELECT 0 UNION ALL SELECT n+1 FROM seats WHERE n<47) INSERT OR IGNORE INTO campus_player(seat,session,uid,seen,serial,pose) SELECT n,?,?,?,?,? FROM seats WHERE NOT EXISTS (SELECT 1 FROM campus_player WHERE seat=n) ORDER BY n LIMIT 1',key,crypto.randomUUID().slice(0,18),now,serial,pose));
    }
    tasks.push(sql('UPDATE campus_player SET seen=?,serial=?,pose=? WHERE session=? AND serial<? AND seen>=? AND seen<=?',now,serial,pose,key,serial,limit,now-65));
    const action=body.door;
    if(action&&typeof action.id==='string'&&Object.hasOwn(gates,action.id)&&typeof action.open==='boolean'){
      const [x,z]=gates[action.id];
      if(p.y<3.4&&Math.hypot(p.x-x,p.z-z)<6.8)
        tasks.push(sql('INSERT INTO campus_door(code,opened,changed) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM campus_player WHERE session=? AND serial=? AND seen=?) ON CONFLICT(code) DO UPDATE SET opened=excluded.opened, changed=excluded.changed',action.id,action.open?1:0,now,key,serial,now))
    }
    tasks.push(sql('SELECT code,opened FROM campus_door WHERE changed>=?',now-90000));
    tasks.push(sql('SELECT seat,uid,pose,serial,seen,(session=?) AS local FROM campus_player WHERE seen>=? ORDER BY seat',key,limit));
    const out=await DB.batch(tasks),rows=out.at(-1).results,local=rows.find(r=>r.local);
    if(!local)return body.hello?reply({error:'busy',capacity:slots},409):reply({error:'expired'},410);
    if(local.serial!==serial)return reply({error:'slow'},429);
    const doors=Object.fromEntries(Object.keys(gates).map(k=>[k,false]));
    for(const {code,opened} of out.at(-2).results)doors[code]=!!opened;
    const players=rows.filter(row=>!row.local).map(row=>({...JSON.parse(row.pose),id:row.uid,seat:row.seat,name:identity(row.seat),stamp:row.seen}));
    return reply({id:local.uid,seat:local.seat,name:identity(local.seat),players,doors,now,capacity:slots})
  }catch{return reply({error:'unavailable'},503)}
}
