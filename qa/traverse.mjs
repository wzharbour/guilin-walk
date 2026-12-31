// Run from anywhere with Node 22.13+ and the project's bundled Three.js.
// Uses the same controller and world coordinates as the web and offline editions.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from '../game/vendor/three.module.min.js';
register('./imports.mjs',import.meta.url);
const {steps}=await import('../game/motion.js');
const data=JSON.parse(fs.readFileSync(new URL('../game/world.json',import.meta.url),'utf8'));
assert.equal(data.scrambles.length,3);
assert.equal(data.parkStops.length,18);
assert.equal(data.winterStops.length,36);
const camera=new T.PerspectiveCamera(61,1.7,.065,2350);
const p={},s={active:true,fp:true,sensitivity:1,smooth:true,boost:0,steady:true,mode:''};
const c=steps(data,{doors:{},camera},p,s);
const {tick,keys,reset,land,blocked,clearance,fly,move}=c;
const ok=(n,detail='')=>assert.ok(n,detail);
function frame(dt){
 tick(dt);c.camera();
 const a=camera.position;
 ok(Number.isFinite(a.x+a.y+a.z+camera.fov+p.x+p.z+p.y+p.speed+p.yaw+p.pitch+p.wings+p.bank+p.flare));
 ok(p.wings>=-.001&&p.wings<=1.001&&p.flare>=-.001&&p.flare<=1.001&&Math.abs(p.bank)<.341);
 ok(Math.abs(camera.quaternion.length()-1)<1e-6)
}
function run(t,dt=1/60){for(let i=0;i<t-1e-6;i+=dt)frame(Math.min(dt,t-i))}
function spawn(x=-239,z=13,h=0){reset(x,z);frame(.016);ok(fly());run(3);ok(p.flying&&!p.rising&&!p.landing);if(h>0)p.base=p.y=h}

let tests=0;const coords=[],issues=[];
const all=data.scrambles;
for(const hz of [12,24,30,60,120]){
  const dt=1/hz; const frames=t=>run(t,dt);
  for(const fp of [true,false]){
    s.fp=fp;
    reset(-239,13);ok(c.dash());ok(!c.dash());frames(.84);
    ok(p.z<10.4&&p.z>8.5,'burst '+p.z);const burst=13-p.z;
    ok(p.energy<95);frames(1);ok(p.energy===100);
    reset(-239,13);keys.add('KeyW');keys.add('ShiftLeft');ok(c.dash());frames(.38);ok(p.speed>8);
    keys.add('Space');c.jump();frames(.244);ok(p.y>.93 && !p.flying,'jump '+p.y);keys.delete('Space');
    c.jump();ok(p.gliding);frames(.15);ok(p.gliding&&p.spread>.73);keys.clear();frames(2.3);ok(!p.flying&&!p.air&&Math.abs(p.y-land(p.x,p.z))<.03);
    const dist=13-p.z;
    spawn(-239,13,25);c.jump();frames(1.2);ok(p.y>20&&p.y<24&&p.gliding);
    c.jump();frames(.64);ok(p.falling&&p.y<20);c.jump();frames(.33);ok(p.gliding);keys.add('KeyE');frames(1);ok(!p.gliding&&p.flying);keys.clear();ok(fly());frames(8);ok(!p.flying);
    for(const [x,z,y] of [[-239,13,7],[208,5,13],[-227,-94,34],[220,-365,22],[2,-93,18],[-100,-573,32]]){
      spawn(-239,13);Object.assign(p,{x,z,y,base:y});c.jump();ok(p.gliding);frames(33);
      if(p.flying||blocked(p.x,p.z,p.y,.27)||!Number.isFinite(p.y))issues.push({x,z,y,end:[p.x,p.z,p.y],air:p.flying});
      tests++;
    }
    for(const w of all){
      reset(w.x,w.z+w.d/2+2.54);keys.add('KeyW');frames(.85);
      ok(p.climbing,'no grip '+p.z+' hz'+hz);keys.delete('KeyW');const before=p.y;c.jump();frames(.4);ok(p.y>before+1.14);
      c.drop();frames(1.1);ok(!p.climbing&&!p.air&&p.y<.25);
      reset(w.x,w.z+w.d/2+2.54);keys.add('KeyW');
      for(let i=0;i<10*hz&&p.y<w.h-.001;i++)frame(dt);
      keys.clear();frames(.5);ok(!p.climbing&&Math.abs(p.y-w.h)<.04&&p.base===p.y,'top out '+JSON.stringify([p.y,p.z,p.base,p.climbing]));
      keys.add('KeyS');frames(.53);ok(!p.climbing&&p.air>2,'step off '+JSON.stringify([p.y,p.z,p.air]));keys.clear();p.yaw=Math.PI;c.jump();ok(p.gliding,JSON.stringify([p.air,p.gliding,hz,p.energy]));frames(14);
      ok(!p.flying&&p.y<w.h-.04&&!blocked(p.x,p.z,p.y,.28),'edge landing '+JSON.stringify([p.y,p.z,p.flying,p.landing]));
      tests+=2;
    }
    if(fp)coords.push({hz,burst:+burst.toFixed(2),dist:+dist.toFixed(2)});
  }
}
console.log({tests,coords,issues:issues.slice(0,3)});assert.equal(issues.length,0);assert.equal(tests,120);

// Sample each actual centerline segment including both endpoints. Wet ground
// without a deck and standing obstacles both fail the character collision test.
let samples=0;
function walkLine(name,pts,spacing=.12){
 for(let i=1;i<pts.length;i++){
  const [x,z]=pts[i-1],[u,v]=pts[i];const n=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)/spacing));
  for(let j=0;j<=n;j++){
   const X=x+(u-x)*j/n,Z=z+(v-z)*j/n;
   assert(!blocked(X,Z,land(X,Z)),name+' has a blockage near '+X.toFixed(2)+', '+Z.toFixed(2));samples++;
  }
 }
}
for(const [i,pts] of data.parkTrails.entries())walkLine('Garden path '+i,pts);
const checks=[
  ["桥西步道",[[-12.09,-356],[-12.09,-434]]],["桥东步道",[[12.15,-351],[12.15,-426]]],
  ["桂林路",[[1.03,-302],[1.03,-553]]],
  ["过街入园",[[39.25,-489.5],[-37.91,-489.5]]],["学思园", [[-370.97,-29.69],[-370.97,-96.21]]],
  ["门洞进校", [[-13.9,-84.151],[-27.339,-84.477],[-41,-83.8],[-87.12,-81.04],[-109.7,-79.79]]],
  ["五号楼", [[-111.283,-134.199],[-131.31,-134.2]]],
  ["化学楼", [[-151.92,-149.93],[-151.92,-179.186]]],["学政路", [[-109.7,-82.3],[-109.7,-180.5]]]
];
for(const [w,pts] of data.ways)if(pts.length>8&&Math.abs(pts[0][0]+259)<.1||pts[0][0]===-339&&pts[0][1]===-116)checks.push(['一教'+pts[0][0],pts[0][0]===-339?pts.filter(([x])=>x> -331.11):pts]);

for(const [id,pts] of checks)walkLine(id,pts);
for(const id of [...data.winterStops,...data.parkStops]){
 const {x,z}=data.pois.find(p=>p.id===id);assert(!blocked(x,z,land(x,z)),id+' is obstructed')
}
console.log({parkPaths:data.parkTrails.length,campusAndStreet:checks.length,samples,spawnPoints:data.winterStops.length+data.parkStops.length});
