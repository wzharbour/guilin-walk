import {patina,finishes,brickwork} from './patina.js';
import {localBlocks,visibility} from './visibility.js';
import {decorate} from './memory.js';
import { park } from './foliage.js';
import * as T from 'three';
import {loadCampus} from './campus-reader.js';
import { ambience } from './air.js';
import {streets} from './traffic.js';
import {installStreet} from './walk.js';
import {pondLife} from './ponds.js';
import { makeAvatar,makeFirstPerson } from './avatar.js';

const C=h=>new T.Color(h);
const up=new T.Vector3(0,1,0), point=new T.Vector3(), forward=new T.Vector3();
const time={value:0}, sundown={value:0},overcast={value:0};
const patinaMap={value:null};
const groundShade={value:null},lakeImage={value:null},lakeProjection={value:new T.Matrix4()},lakeBlend={value:0};
function contactShadows(data){
  const c=document.createElement('canvas');c.width=c.height=2048;
  const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,2048,2048);
  g.setTransform(1.6,0,0,1.6,1216,1024);
  g.fillStyle='#696969';g.beginPath();
  for(const ring of data.footprints){
    g.moveTo(...ring[0]);for(let i=1;i<ring.length;i++)g.lineTo(...ring[i]);g.closePath();
  }
  g.fill();g.resetTransform();
  const copy=document.createElement('canvas');copy.width=copy.height=2048;
  const ctx=copy.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,2048,2048);
  ctx.filter='blur(6px)';ctx.drawImage(c,0,0);ctx.filter='none';
  ctx.globalAlpha=.52;ctx.drawImage(c,0,0);ctx.globalAlpha=1;
  const shadow=ctx.createRadialGradient(0,0,0,0,0,9);
  shadow.addColorStop(0,'#111a16a8');shadow.addColorStop(.32,'#111a165d');shadow.addColorStop(1,'#111a1600');
  ctx.fillStyle=shadow;
  for(const [x,z] of data.trees){
    ctx.setTransform(1,0,0,1,1216+1.6*x,1024+1.6*z);ctx.fillRect(-9,-9,18,18);
  }
  const texture=new T.CanvasTexture(copy);texture.flipY=false;
  return texture;
}
const shaderHeader = /* glsl */ `
varying vec3 worldPos;
uniform float phase, sundown, overcast;
uniform sampler2D groundShade,lakeImage,patinaMap;
uniform mat4 lakeProjection;
uniform float lakeBlend;
float hash(vec2 p){
 vec3 p3 = fract(vec3(p.xyx) * .1031);
 p3 += dot(p3, p3.yzx + 33.33);
 return fract((p3.x + p3.y) * p3.z);
}
float noiseAt(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
`.replaceAll('\r','');
function surface(mode){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  if(mode==='inside'||mode==='type')mat.emissive=C(mode==='type'?0x665039:0x473727);
  if(mode==='glass'||mode==='gallery'){
    mat.transparent=true;mat.opacity=.245;mat.depthWrite=false;mat.side=T.DoubleSide;
    mat.emissive=C(0x18313f);if(mode==='gallery'){mat.opacity=.189;mat.forceSinglePass=true}
  }
  if(mode==='meshNet'){
    mat.transparent=true;mat.opacity=.59;mat.depthWrite=false;mat.forceSinglePass=true;
  }
  if(mode==='blueRoof'){
    mat.transparent=true;mat.opacity=.691;mat.depthWrite=false;mat.forceSinglePass=true;mat.emissive=C(0x054051)
  }
  if(mode==='bronze')mat.emissive=C(0x15100c);
  if(mode==='lighting')mat.emissive=C(0xc7bb9d);
  if(['fixture','study','fan','terrazzo','sports','court'].includes(mode))mat.emissive=C(mode==='fixture'?0x211913:0x271f16);
  const snippets={
    ...finishes,
    wall:brickwork,brick:brickwork,dorm:brickwork,canopy:finishes.stone,
    sign:finishes.bronze,scrub:finishes.flora,street:finishes.metal,parked:finishes.metal,motorPaint:finishes.motor,
    meshNet:`
      vec2 p=vec2(worldPos.x-worldPos.z,worldPos.x+worldPos.z+2.*worldPos.y)*10.;
      vec2 edge=abs(fract(p)-.5), aa=clamp(.65*fwidth(p),.03,.21);
      vec2 wire=smoothstep(.32-aa,.32+aa,edge);
      float net=mix(max(wire.x,wire.y),.53,smoothstep(.19,.85,length(fwidth(p))));
      diffuseColor.a*=.34+1.16*net;
      diffuseColor.rgb*=1.05-.21*net;
    `,
    revetment:`
      if(worldPos.y<.14){
        bool incline=worldPos.y<-.433;
        vec2 p=vec2(worldPos.z,worldPos.y);
        if(incline)p.y*=1.763;
        p*=incline?vec2(2.32,3.84):vec2(2.45,4.84);
        p+=.05*(texture2D(patinaMap,p*.041).rg-.5);
        p.x+=.49*mod(floor(p.y),2.);
        vec2 f=abs(fract(p)-.5);
        float edge=1.-smoothstep(.394,.49,max(f.x,f.y));
        float coarse=texture2D(patinaMap,p*.07).r;
        float pattern=.64+.3*edge+.21*(hash(floor(p))-.5)+.24*(coarse-.4);
        diffuseColor.rgb*=mix(pattern,.92,smoothstep(.3,1.09,length(fwidth(p))));
        diffuseColor.rgb*=mix(vec3(.376,.432,.37),vec3(1.),smoothstep(-1.31,-.989,worldPos.y));
      }
    `,
    plank:`
      if(worldPos.y<.205&&worldPos.x>18.8&&worldPos.x<33.4){
        vec2 p=worldPos.xz*vec2(4.71,.39);
        vec4 n=texture2D(patinaMap,p*.133);
        float grain=.069*sin(94.*p.x+8.*n.r+3.*n.b);
        diffuseColor.rgb*=.805+.31*n.g+.19*n.b+grain;
      }
    `,
    study:`
      vec3 indoor=diffuseColor.rgb;
      vec2 st=vec2(worldPos.x+worldPos.z,worldPos.y);
      float dust=noiseAt(st*3.02)*.08+.093*noiseAt(st*.443);
      float fh=mod(worldPos.y-.081,4.12);
      float edge=min(fh,4.12-fh);
      diffuseColor.rgb*=.937+dust+.04*(hash(floor(st*88.))-.5);
      diffuseColor.rgb*=.747+.253*smoothstep(.0,.46,edge);
      if(indoor.r>indoor.g*1.66&&indoor.b<.24){
        diffuseColor.rgb*=.89+.24*noiseAt(st*vec2(42.,4.2));
      }
    `,
    terrazzo:`
      vec2 p=worldPos.xz;
      vec2 tile=abs(fract(p*1.28)-.5);
      float side=1.-smoothstep(.475,.5,max(tile.x,tile.y));
      float grain=hash(floor(p*vec2(100.,111.)));
      diffuseColor.rgb*=.887+.247*grain;
      diffuseColor.rgb*=.856+.141*side;
      if(mod(worldPos.y-.061,4.12)>1.)diffuseColor.rgb=vec3(.775,.729,.625)*(.961+.045*grain);
      float v=-90.-p.y,u=abs(p.x+227.);
      if(v<6.62&&v>1.2&&u>12.&&u<35.&&mod(worldPos.y-.061,4.12)<.2){
        float cell=(u-12.+.487*v)/(23./8.);
        float lit=1.-smoothstep(.25,.349,abs(fract(cell)-.5));
        float frame=smoothstep(.007,.047,abs(fract(3.*cell)-.5));
        float cross=smoothstep(.045,.151,abs(fract(v*.76)-.5));
        float sun=lit*frame*cross*smoothstep(1.44,2.41,v)*(1.-smoothstep(5.,6.4,v));
        diffuseColor.rgb+=vec3(.42,.29,.139)*sun*(1.-sundown*.73)*(1.-overcast*.94);
      }
    `,
    fixture:`
      vec2 grain=worldPos.xz*vec2(3.2,41.)+worldPos.y*vec2(38.,.73);
      float f=noiseAt(grain+noiseAt(grain*.27)*1.34);
      diffuseColor.rgb*=.878+.233*f;
      diffuseColor.rgb*=.615+.385*smoothstep(.0,.378,mod(worldPos.y-.08,4.12));
    `,
    polish:`
      float n=noiseAt(worldPos.xy*vec2(83.,4.)+worldPos.z);
      diffuseColor.rgb*=.788+.42*n;
    `,
    court:`
      vec2 t=worldPos.xz;
      if(diffuseColor.r>.306&&diffuseColor.g<.31){
        vec2 board=t*vec2(.669,7.2);
        board.x+=mod(floor(board.y),3.)*.31;
        diffuseColor.rgb*=.827+.21*hash(floor(board))+.108*noiseAt(t*vec2(5.,36.));
      }
      diffuseColor.rgb*=.96+.096*hash(floor(t*44.));
    `,
    grass:`
      vec2 p=worldPos.xz;
      float n=.22*(noiseAt(p*.12)-.5)+.17*(noiseAt(p*.66)-.5);
      float f=1.-smoothstep(8.,42.,length(worldPos-cameraPosition));
      diffuseColor.rgb *= 1.+n+f*(noiseAt(p*4.5)*.21-.105+(hash(floor(p*vec2(16.,25.)))-.5)*.28);
    `,
    road:`
      vec2 p=worldPos.xz;
      float f=1.-smoothstep(10.,60.,length(worldPos-cameraPosition));
      diffuseColor.rgb*=1.+.095*(hash(floor(p*24.))-.5)*f;
      if(diffuseColor.r>.55){
        vec2 t=fract(p/vec2(1.15,.88)); vec2 a=min(t,1.-t);
        diffuseColor.rgb*=1.-f*.16*(1.-smoothstep(.004,.018,min(a.x,a.y)));
      }
    `,
    paving:`
      vec2 uv=worldPos.xz;
      float f=1.-smoothstep(15.,100.,length(worldPos-cameraPosition));
      float n=hash(floor(uv*64.))+.54*hash(floor(uv*15.));
      if(diffuseColor.r<.27){
        diffuseColor.rgb*=.98+.23*f*(n-.76)+.048*sin(uv.x*6.+sin(uv.y*.36));
        if(abs(uv.x)<10.5)diffuseColor.rgb*=1.-.119*pow(abs(sin((uv.x-.58)*1.85)),7.);
      }else if(diffuseColor.r<.72){
        vec2 p=uv*vec2(2.,2.7);p.x+=mod(floor(p.y),2.)*.5;
        vec2 edge=abs(fract(p)-.5);
        diffuseColor.rgb*=1.+f*(.09*(n-.7)-.245*smoothstep(.455,.487,max(edge.x,edge.y)));
      }
    `,
    botany:`
      vec3 color=diffuseColor.rgb;
      vec2 uv=vec2(worldPos.x+worldPos.z,worldPos.y);
      if(color.g>color.r*1.009&&color.g>color.b*1.11||color.g>color.b*1.89&&color.r>color.b*2.16&&color.r>.084){
        vec2 p=worldPos.xz+worldPos.y*vec2(.51,.73);
        vec4 leaf=texture2D(patinaMap,p*.144);
        float mask=leaf.b+.72*leaf.g+.34*leaf.r;
        float f=1.-.26*smoothstep(32.,77.,length(cameraPosition-worldPos));
        float fleck=texture2D(patinaMap,p*.067).b;
        if(mask<(.682+leaf.a*.487+(fleck-.48)*.456)*f)discard;
        diffuseColor.rgb*=mix(.754,1.239,smoothstep(2.,13.,worldPos.y))*(1.+.49*(leaf.a-.5)+f*.94*(mask-1.067));
        diffuseColor.g*=.985;
        diffuseColor.rgb+=f*vec3(.007,.014,.003);
      }else if(color.r>.178&&color.r<.811&&color.g>color.r*.689&&color.b>color.r*.495){
        vec2 p=vec2(worldPos.x+.94*worldPos.z,worldPos.y);
        vec4 n=texture2D(patinaMap,p*vec2(.415,.189));
        vec4 flakes=texture2D(patinaMap,p*vec2(.192,.122));
        float t=.622*flakes.b+.242*flakes.g+.368*flakes.a+.137*n.g;
        t+=.056*(n.a-.5)+.087*(n.b-.5);
        vec3 bark=mix(vec3(.133,.121,.094),vec3(.259,.257,.215),smoothstep(.519,.544,t));
        bark=mix(bark,vec3(.407,.414,.351),smoothstep(.744,.769,t));
        bark=mix(bark,vec3(.642,.645,.55),smoothstep(.886,.919,t));
        diffuseColor.rgb=mix(color,bark,.81)*(.88+.209*n.r+.073*n.g);
        diffuseColor.rgb*=.617+.379*smoothstep(.05,.67,worldPos.y);
      }else{
        vec4 ret=texture2D(patinaMap,uv*vec2(.945,.123));
        // Fissured, grey-brown evergreen bark. Keep the plane-tree flakes separate.
        float ridges=sin(uv.x*83.+ret.b*12.+ret.r*4.+worldPos.y*1.67);
        float split=1.-smoothstep(-.91,-.48,ridges);
        float sharpen=1.-smoothstep(8.,27.,length(cameraPosition-worldPos));
        diffuseColor.rgb*=.585+.411*ret.g+.384*ret.b+.178*ret.r+sharpen*(.084*ridges-.27*split);
        diffuseColor.rgb+=vec3(.019,.022,.016)*ret.b;
        diffuseColor.rgb*=mix(.66,1.,smoothstep(.01,.67,worldPos.y));
      }
    `,
    water:`
      vec2 p=worldPos.xz;
      float w=.39*sin(p.x*3.6+p.y*2.1+phase*.5)+sin(p.y*6.5+phase*1.15)+.51*cos(p.x*1.75+p.y*5.3-phase*.8);
      float c=sin(p.y*20.+p.x*1.3+phase*1.95+w*4.);
      float g=sin(p.x*8.8+.5*w+p.y*7.29)+sin(p.x*14.51+p.y*11.4+phase*2.);
      float view=1.-abs(normalize(cameraPosition-worldPos).y);
      bool canal=worldPos.y<-.5&&abs(worldPos.x-26.)<7.1;
      vec3 deep=canal?vec3(.017,.043,.04):vec3(.036,.171,.153);
      vec3 pale=canal?vec3(.149,.241,.253):vec3(.245,.438,.467);
      diffuseColor.rgb=mix(deep,pale,pow(view,3.))*(.91+.04*w+.036*g);
      if(lakeBlend>0.&&((canal&&cameraPosition.x<85.)||(!canal&&(cameraPosition.x>=85.||cameraPosition.z< -410.)))){
        vec4 q=lakeProjection*vec4(worldPos,1.);
        vec2 ripple=canal?vec2(w*.00042,g*.00109+.00052*c):vec2(w*.0027,g*.0035);
        vec2 uv=q.xy/q.w*.5+.5+ripple;
        vec2 margin=min(uv,1.-uv);
        float f=lakeBlend*smoothstep(0.,.04,min(margin.x,margin.y));
        vec3 reflected=texture2D(lakeImage,uv).rgb;
        if(canal){
          vec3 tint=reflected*vec3(.522,.653,.652);
          diffuseColor.rgb=mix(diffuseColor.rgb,tint,f*(.272+.688*pow(view,2.63)));
        }else diffuseColor.rgb=mix(diffuseColor.rgb,reflected*vec3(.74,.99,1.04),f*(.13+.69*pow(view,2.)));
      }
      diffuseColor.rgb+=(canal?.081:1.)*vec3(.41,.47,.49)*smoothstep(.82,1.,c)*smoothstep(1.37,2.78,w+g*.63);
    `
  };
  if(['grass','road','paving','shade'].includes(mode)){
    snippets[mode]=(snippets[mode]||'')+'\ndiffuseColor.rgb*=texture2D(groundShade,(worldPos.xz+vec2(760.,640.))/1280.).rgb;';
  }
  if(snippets[mode]){
    mat.customProgramCacheKey=()=>mode;
    mat.onBeforeCompile=sh=>{
      sh.uniforms.phase=time;sh.uniforms.sundown=sundown;sh.uniforms.overcast=overcast;
      if(mode==='water')Object.assign(sh.uniforms,{lakeImage,lakeProjection,lakeBlend});
      sh.uniforms.groundShade=groundShade;sh.uniforms.patinaMap=patinaMap;
      sh.vertexShader='varying vec3 worldPos;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n\n#ifdef USE_INSTANCING\nworldPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;\n#else\nworldPos=(modelMatrix*vec4(position,1.)).xyz;\n#endif\n');
      sh.fragmentShader=shaderHeader+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+snippets[mode]);
    }
  }
  return mat;
}
// A pair of sliding doors shares two geometries and one vertex-colour
// material. Handles, muntins and the two face panels move as one leaf.
const porchGlass=new T.MeshLambertMaterial({color:0x93b5b8,transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false});
porchGlass.forceSinglePass=true;
const porchPane=new T.PlaneGeometry(1.69,2.659);
const doorCache=new Map(),doorFinish=new T.MeshLambertMaterial({vertexColors:true});
function doorLeaf(hall,k){
  const key=(hall?'hall':'regular')+k;
  if(doorCache.has(key))return new T.Mesh(doorCache.get(key),doorFinish);
  const vertex=[],normal=[],color=[],indices=[];
  const unit=new T.BoxGeometry(1,1,1),v=unit.getAttribute('position'),n=unit.getAttribute('normal');
  const bronze=C(hall?0x345452:0x833e2b),handle=C(hall?0xc0b69a:0xf8c173),pane=C(hall?0x578387:0x497779);
  function rect(x,y,z,w,h,d,c){
    const base=vertex.length/3;
    for(let i=0;i<v.count;i++){
      vertex.push(x+w*v.getX(i),y+h*v.getY(i),z+d*v.getZ(i));
      normal.push(n.getX(i),n.getY(i),n.getZ(i));color.push(c.r,c.g,c.b)
    }
    for(const id of unit.index.array)indices.push(base+id);
  }
  if(hall==='canteen'){
    const rim=C(0x384245), band=C(0xb03c32), silver=C(0xcdd2cb);
    for(const s of [-1,1]){
      rect(.874*s,1.754,0,.053,2.824,.066,rim);
      rect(0,1.751+s*1.366,0,1.78,.101,.071,rim);
      rect(-.696*k,1.577,.106*s,.048,.621,.042,silver);
      for(const t of [-1,1])rect(-.696*k,1.577+t*.281,.06*s,.045,.043,.114,silver);
    }
    rect(0,1.842,0,1.721,.081,.016,band);
    rect(0,1.914,0,1.721,.017,.016,silver);
  }else{
  rect(0,1.54,0,1.8,3.08,.145,bronze);
  for(const f of [-1,1]){
    rect(0,1.89,f*.085,1.48,1.99,.06,pane);
    rect(0,.53,f*.085,1.48,.48,.075,handle);
    rect(0,.53,f*.109,1.39,.386,.07,bronze);
    for(const j of [-1,0,1])rect(j*.37,1.89,f*.14,.052,1.99,.049,bronze);
    rect(0,2.42,f*.142,1.49,.06,.06,bronze);
    rect(-.68*k,1.35,f*.22,.073,.8,.081,handle);
  }
  }
  unit.dispose();
  const g=new T.BufferGeometry();
  for(const [a,b] of [['position',vertex],['normal',normal],['color',color]])g.setAttribute(a,new T.Float32BufferAttribute(b,3));
  g.setIndex(indices);g.computeBoundingSphere();doorCache.set(key,g);
  return new T.Mesh(g,doorFinish)
}
function makeDoor(scene,s){
  const root=new T.Group();root.position.set(s.x,0,s.z);root.rotation.y=s.angle||0;scene.add(root);
  const leaves=[-1,1].map(k=>{
    const canteen=s.id==='canteen'||s.hall==='canteen';
    const panel=doorLeaf(canteen?'canteen':s.hall,k);
    if(canteen){
      const pane=new T.Mesh(porchPane,porchGlass);pane.position.y=1.76;
      panel.add(pane);panel.position.z=.185;
    }
    panel.receiveShadow=true;root.add(panel);
    panel.position.x=.9*k;
    return panel;
  });
  return {s,root,open:false,t:0,move(dt){
    this.t=T.MathUtils.clamp(this.t+(this.open?1:-1)*2.1*dt,0,1);
    leaves[1].position.x=.9+this.t*this.t*(3-2*this.t)*1.77;
    leaves[0].position.x=-leaves[1].position.x;
  }};
}
function blobShadow(scene){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=80;
  const cx=canvas.getContext('2d'), g=cx.createRadialGradient(40,40,6,40,40,39);
  g.addColorStop(0,'#21281db0');g.addColorStop(1,'#21281d00');
  cx.fillStyle=g;cx.fillRect(0,0,80,80);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  const shadow=new T.Mesh(new T.PlaneGeometry(1.51,1.14),mat);
  shadow.rotation.x=-Math.PI/2;scene.add(shadow);return shadow;
}
function beacon(scene){
  const group=new T.Group();scene.add(group);
  const yellow=new T.MeshBasicMaterial({color:0xffb543}), cream=new T.MeshBasicMaterial({color:0xfffee1});
  const ring=new T.Mesh(new T.TorusGeometry(.95,.037,6,48),yellow);ring.rotation.x=Math.PI/2;
  const gem=new T.Mesh(new T.OctahedronGeometry(.216),yellow);gem.scale.y=1.45;
  const frame=new T.Mesh(new T.TorusGeometry(.332,.024,6,36),cream);
  group.add(ring,gem,frame);
  return (pt,t)=>{
    group.visible=!!pt;
    if(!pt)return;
    group.position.set(pt.x,pt.y??.19,pt.z);
    ring.scale.setScalar(.92+.05*Math.cos(t*3));
    frame.position.y=gem.position.y=1.34+.12*Math.sin(t*3);
    frame.rotation.y=gem.rotation.y=t*1.55;
  };
}
// Render the selected player with the game's own renderer. Only redraw when
// the user changes clothes, view or rotation. A separate scene leaves the
// campus lighting and the live multiplayer pose untouched.
function characterStage(renderer){
  const room=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,24);
  const sun=new T.DirectionalLight(0xffebce,2.22);sun.position.set(-4,5,4);
  const fill=new T.DirectionalLight(0xeaf1ff,.65);fill.position.set(4,2,3);
  const rim=new T.DirectionalLight(0xffebce,1.64);rim.position.set(2,5,-6);
  room.add(sun,fill,rim,new T.HemisphereLight(0xe2efff,0xc7bec2,1.51));
  room.background=C(0xc5d4c9);
  const viewport=new T.Vector4();
  let person=null,previous='',last='';
  return function preview(target){
    if(!target)return;
    const {canvas,look,color,angle,mode}=target;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const k=look+'-'+color+'-'+mode,tag=[k,w,h,angle].join('/');
    if(last===tag&&target.drawn)return;
    last=tag;target.drawn=true;
    const sail=mode===2;
    if(previous!==k){
      if(person)room.remove(person.root);
      person=makeAvatar(T,color,look);room.add(person.root);
      const pose=sail?{gliding:true,wings:1,spread:1,glideSpeed:6,flying:true}:{};
      for(let i=0;i<24;i++)person.animate(.016,0,false,false,pose);
      previous=k
    }
    person.root.rotation.y=Math.PI+angle;
    const yc=mode===0?1.474:sail?1.148:.87;
    const zoom=mode===0?Math.max(.637,.48*h/w):sail?Math.max(2.25,3.84*h/w):1.96;
    camera.left=-zoom*.5*w/h;camera.right=-camera.left;camera.top=zoom*.5;camera.bottom=-camera.top;
    camera.position.set(0,yc+(sail?3.67:mode===0?.62:1.26),9);camera.lookAt(0,yc,0);camera.updateProjectionMatrix();
    const screen=renderer.domElement;
    const d=Math.min(2,screen.width/w,screen.height/h),ratio=renderer.getPixelRatio();
    canvas.width=Math.floor(w*d);canvas.height=Math.floor(h*d);
    renderer.getViewport(viewport);
    const pending=renderer.shadowMap.needsUpdate;
    try{
      renderer.shadowMap.needsUpdate=false;
      renderer.setViewport(0,0,canvas.width/ratio,canvas.height/ratio);
      renderer.render(room,camera);
      canvas.getContext('2d',{alpha:false}).drawImage(screen,0,screen.height-canvas.height,canvas.width,canvas.height,0,0,canvas.width,canvas.height)
    }finally{
      renderer.setViewport(viewport);renderer.shadowMap.needsUpdate=pending
    }
  }
}
export async function makeWorld(view,data,progress){
  const renderer=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
  addEventListener('pagehide',e=>{
    if(e.persisted)return;
    renderer.dispose();
    if(renderer.getContext().getExtension('WEBGL_lose_context'))renderer.forceContextLoss()
  });
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.12,2600);
  scene.background=C(0xbfe1ed);scene.fog=new T.FogExp2(0xf6ecd9,.00425);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const sun=new T.DirectionalLight(0xffdfa8,2.45);
  const hemi=new T.HemisphereLight(0xdbedff,0xbcc1ce,1.48);
  const fill=new T.DirectionalLight(0xb9d7ff,.326);fill.position.set(5,5,-4);
  scene.add(hemi,sun,sun.target,fill);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-56,right:56,top:56,bottom:-56,near:.5,far:260});
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.042;sun.shadow.bias=-.000184;sun.shadow.radius=.927;
  sun.shadow.camera.updateProjectionMatrix();
  const air=ambience(T,scene,camera);
  const gltf=await loadCampus(progress);
  if(window.campusURL)URL.revokeObjectURL(window.campusURL);
  const mats={},trees=[],blocks=[],mirrorSkip=[],seeing=visibility();
  const archive=decorate(scene,data,seeing);
  let keyboard;
  const interiorModes=new Set(['study','terrazzo','fixture','lighting','fan','sports','court']);
  groundShade.value=contactShadows(data);patinaMap.value=patina();
  const mirror=new T.PerspectiveCamera(),reflection=new T.WebGLRenderTarget(576,324);
  lakeImage.value=reflection.texture;
  const focus=new T.Vector3(),oldEye=new T.Vector3(),oldLook=new T.Quaternion();
  let mirrorTime=-10,mirrorY=Infinity,mirrorLight=-1;
  // A ground-bound landing guide stays behind intervening roofs and trees.
  const landingGuide=new T.Group();
  const ringInk=new T.MeshBasicMaterial({color:0xe6fff0,transparent:true,
    depthWrite:false,opacity:.82,side:T.DoubleSide});
  for(let i=-1;i<4;i++){
    const g=i<0?new T.RingGeometry(.544,.587,48):
      new T.RingGeometry(.704,.796,10,1,i*Math.PI/2-.36,.72);
    const r=new T.Mesh(g,ringInk);r.rotation.x=-Math.PI/2;landingGuide.add(r)
  }
  landingGuide.visible=false;scene.add(landingGuide);
  const traffic=streets(T,scene,data);
  let catHead=null,catTail=null,attention=0;
  gltf.scene.traverse(m=>{
    if(!m.isMesh)return;
    const mode=m.userData.surface==='parked'&&m.name.includes('路边停车')?'motorPaint':m.userData.surface||'main';
    if(data.tabby&&(mode==='tabbyHead'||mode==='tabbyTail')){
      const head=mode==='tabbyHead', pivot=data.tabby[head?'head':'tail'];
      m.geometry.translate(-pivot[0],-pivot[1],-pivot[2]);
      m.position.fromArray(pivot);
      if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals();
      m.receiveShadow=true;m.castShadow=false;
      m.material=mats.tabby??=surface('tabby');
      m.visible=false;
      if(head)catHead=m;else catTail=m;
      return
    }
    if(mode==='rental'||mode==='motor'||mode==='coach'||mode==='cityBus'){
      if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals();
      m.material=mats[mode]??=surface(mode);
      traffic.register(m,mode);return
    }
    // The saved Blender scene has static hands, a poster and closed gates.
    if(mode==='clockHands'||mode==='bulletinFace'||mode==='gateBlade'){m.visible=false;return}
    if(mode==='keys')keyboard=m;
    if(mode==='water')mirrorSkip.push(m);
    if(m.isInstancedMesh&&m.userData.species)trees.push(m);
    else if(m.isInstancedMesh)archive.register(m,mode);
    else if(mode!=='keys'&&mode!=='water')blocks.push(m);
    if((m.isInstancedMesh||mode==='keys'||mode==='water')&&!m.geometry.attributes.normal)m.geometry.computeVertexNormals();
    m.material=mats[mode]??=surface(mode);
    m.castShadow=!['meshNet','shade','road','grass','meadow','plank','paving','path','type','water','inside','glass','gallery','lighting','litter','fan'].includes(mode);
    m.receiveShadow=mode!=='type'&&mode!=='water';m.updateMatrix();m.matrixAutoUpdate=false;
  });
  scene.add(gltf.scene);traffic.finish();
  const street=installStreet(scene,data,traffic);
  const updateBlocks=localBlocks(scene,blocks,mats,mirrorSkip,seeing,renderer.extensions.has('WEBGL_multi_draw'));blocks.length=0;
  const lightSlope={value:new T.Vector2(47/48,69/48)};
  gltf.release?.();
  const ponds=(data.ponds||[]).map(r=>{const x=r.map(p=>p[0]),z=r.map(p=>p[1]);return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]});
  const updateTrees=park(scene,trees,seeing,patinaMap,lightSlope);
  const lampGeo=new T.SphereGeometry(.28,7,5),lampMat=new T.MeshBasicMaterial({color:0xfff7bb});
  const lamps=new T.InstancedMesh(lampGeo,lampMat,data.lamps.length);
  data.lamps.forEach(([x,z],i)=>lamps.setMatrixAt(i,new T.Matrix4().makeTranslation(x,3.22,z)));
  scene.add(lamps);
  const doors=Object.fromEntries(data.sites.filter(s=>s.depth).concat(data.entrances||[]).map(s=>[s.id,makeDoor(scene,s)]));
  const stage=new T.PointLight(0xff9922,0,14,1.6);stage.position.set(86,2.89,136.5);scene.add(stage);
  const insideLight=new T.PointLight(0xffefcf,0,15,1.6);scene.add(insideLight);
  const updateBeacon=beacon(scene);
  const skyGrey=C(0xc8d2da),sunGrey=C(0xe5eaf1),hemiGrey=C(0xf0f3ff);
  const skyDay=C(0xc5dcf0),skyDusk=C(0xf6b897),sunDay=C(0xfff1d4),sunDusk=C(0xff995f),hemiDay=C(0xddefff),hemiDusk=C(0xffcab6);
  const target=new T.Vector3(4000,0,4000);
  const doorObjects=Object.values(doors);
  const paintList=Object.entries(mats).filter(([key])=>interiorModes.has(key)||key==='glass');
  let lastLight=-4,high=true,range=0;
  function resize(){
    // Cap the drawn area on HiDPI screens. The drawing buffer stays fixed
    // through a turn, including after a transition between interior and sky.
    const area=Math.max(1,innerWidth*innerHeight);
    renderer.setPixelRatio(Math.min(high?1.56:1,devicePixelRatio,Math.sqrt((high?3150000:1390000)/area)));
    renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  }
  addEventListener('resize',resize);resize();
  function actor(color,look=0){
    const a=makeAvatar(T,color,look);scene.add(a.root);
    a.root.traverse(m=>{m.castShadow=false});
    const shadow=blobShadow(scene);
    return {root:a.root,joints:a.joints,remove(){scene.remove(a.root,shadow);shadow.geometry.dispose();shadow.material.map.dispose();shadow.material.dispose()},
      pose(p,dt,show=true){
        a.root.visible=shadow.visible=show;
        if(!show)return;
        a.root.position.set(p.x,p.y,p.z);a.root.rotation.y=p.dir;
        a.detail(a.root.position.distanceTo(camera.position));
        a.animate(dt,p.flying?(p.glideSpeed??p.speed):p.speed,p.air>.06,p.wave>0,p);shadow.visible=!p.flying&&!p.seated&&!p.climbing&&p.air<2.52;
        shadow.position.set(p.x,p.y-(p.air||0)+.034,p.z);
        shadow.material.opacity=Math.max(0,1-(p.air||0)*.38);
      }};
  }
  // Return screen coordinates only. Resolve nearby players together before
  // touching the DOM so a crowded plaza does not trigger layout per player.
  function projectPeer(q,x,y,z){
    point.set(x,y,z).project(camera);
    if(!(point.z>-1&&point.z<1&&Math.abs(point.x)<1&&Math.abs(point.y)<.96))return false;
    q.sx=(.5+.5*point.x)*innerWidth;q.sy=Math.max(74,(.5-.5*point.y)*innerHeight);
    return true
  }
  function positionHud(el,x,y,z,offscreen=false){
    point.set(x,y,z);camera.getWorldDirection(forward);
    const ahead=forward.dot(point)-forward.dot(camera.position)>.03;point.project(camera);
    const vis=ahead&&Math.abs(point.x)<.96&&Math.abs(point.y)<.92;
    if(!vis&&!offscreen){if(!el.hidden)el.hidden=true;return}
    if(el.hidden)el.hidden=false;
    const dir=(ahead?1:-1)*Math.sign(point.x||1);
    const left=vis?(.5+.5*point.x)*innerWidth:dir>0?innerWidth-81:81;
    const top=vis?Math.max(78,(.5-.5*point.y)*innerHeight):innerHeight*.49;
    const edge=vis?'':dir>0?'r':'l';
    if(el._px!==left){el.style.left=left+'px';el._px=left}
    if(el._py!==top){el.style.top=top+'px';el._py=top}
    if(el.dataset.edge!==edge)el.dataset.edge=edge;
  }
  let animatePond=null;
  let first=null;
  landingGuide.name='降落位置';
  return {scene,renderer,camera,actor,preview:characterStage(renderer),doors,traffic,projectPeer,positionHud,keyboard,page:archive.page,
    async prepare(){
      // The compact preset only needs the current view. Avoid compiling the
      // full campus and allocating reflection targets on a small handset.
      if(!high)return;
      // Compile interior materials while the progress card is still on screen.
      // The linear reflection target uses a second shader variant. Compiling
      // only the display variant would block the first approach to the water.
      const gl=renderer.getContext();
      try{
        renderer.setRenderTarget(reflection);
        await renderer.compileAsync(scene,camera)
      }finally{renderer.setRenderTarget(null)}
      if(gl.isContextLost())return;
      await renderer.compileAsync(scene,camera);
      if(gl.isContextLost())return;
      // Shader linking alone leaves first-use vertex uploads and driver
      // pipelines to the next camera turn. Submit one clipped pass containing
      // a single example of each material, including the split static batches.
      const restore=[],seen=new Set(),ranges=new Map();
      const pending=renderer.shadowMap.needsUpdate;
      try{
        scene.traverse(m=>{
          if(!m.isMesh||!m.visible||!m.geometry?.attributes.position)return;
          const g=m.geometry,material=m.material;
          const kind=m.isBatchedMesh?'batch':m.isInstancedMesh?'copies':'mesh';
          const key=kind+':'+material.id+':'+(g.attributes.color?.itemSize||0);
          restore.push([m,m.frustumCulled]);
          if(seen.has(key)){m.visible=false;return}
          seen.add(key);
          m.frustumCulled=false;
          if(!m.isBatchedMesh&&!ranges.has(g)){
            ranges.set(g,{...g.drawRange});g.setDrawRange(0,3)
          }
        });
        renderer.shadowMap.needsUpdate=false;
        renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
        const skipped=mirrorSkip.filter(o=>o.visible);
        for(const m of skipped)m.visible=false;
        reflection.scissorTest=true;reflection.scissor.set(0,0,1,1);
        try{
          renderer.setRenderTarget(reflection);renderer.render(scene,camera)
        }finally{
          renderer.setRenderTarget(null);reflection.scissorTest=false;
          for(const m of skipped)m.visible=true
        }
        renderer.render(scene,camera);
      }finally{
        renderer.setScissorTest(false);
        renderer.shadowMap.needsUpdate=pending;
        for(const [m,culled] of restore){m.frustumCulled=culled;m.visible=true}
        for(const [g,r] of ranges)g.setDrawRange(r.start,r.count)
      }
    },
    quality(hi){high=hi; renderer.shadowMap.enabled=hi;renderer.shadowMap.needsUpdate=true;resize()},
    draw(t,dt,p,s,goal){
      time.value=t;
      sundown.value+=((s.dusk?1:0)-sundown.value)*Math.min(1,dt*2.2);
      overcast.value+=((s.cloudy&&!s.dusk?1:0)-overcast.value)*Math.min(1,dt*2.2);
      const night=sundown.value,cloud=overcast.value;
      lamps.visible=night>.38;
      scene.fog.color.lerpColors(skyDay,skyDusk,night).lerp(skyGrey,cloud);
      sun.color.lerpColors(sunDay,sunDusk,night).lerp(sunGrey,cloud);hemi.color.lerpColors(hemiDay,hemiDusk,night).lerp(hemiGrey,cloud);
      const inStudy=!!s.inside&&!s.drone;
      hemi.intensity=(inStudy?2.09:1.31)-(inStudy?.41:.528)*night+(inStudy?.24:1.08)*cloud;sun.intensity=3.49-.87*night-2.79*cloud;
      fill.intensity=.326-.165*cloud;
      hemi.groundColor.setRGB(inStudy?.865:.482,inStudy?.791:.523,inStudy?.653:.64);
      for(const [key,m] of paintList){
        if(key==='lighting')m.emissive.setScalar(.66+night*.28);
        if(interiorModes.has(key)&&key!=='lighting')m.emissive.setRGB(.037+night*.052,.026+night*.039,.014+night*.024);
        if(key==='glass')m.opacity=inStudy?.161:.846;
      }
      const eye=camera.position;
      if(!animatePond&&eye.z<-156)animatePond=pondLife(T,scene);
      if(animatePond)animatePond(t,dt,eye,!high);

      for(const d of doorObjects)d.root.visible=d.root.position.distanceToSquared(eye)<(high?136:95)**2;
      landingGuide.visible=false;
      const survey=eye.y>70;
      const body=!!(s.active&&s.fp&&!s.drone&&!s.clean&&!s.photoFov&&s.mode!=='piano'&&dt>0);
      if(body&&(!first||first.look!==p.look||first.color!==p.color)){
        if(first)scene.remove(first.rig,first.base);
        first=makeFirstPerson(T,scene,camera,p.color,p.look);first.look=p.look;first.color=p.color
      }
      if(first)first.show(false,p,dt,s);
      const clip=body?.065:survey?2:.09;
      scene.fog.density=survey?Math.min(.00112,.31/eye.y):Math.min(.0035+.0011*cloud,.129/Math.max(1,eye.y));
      const dim=eye.y>140?815:eye.y>45?274:eye.y>15?134:38;
      if(dim!==range||camera.near!==clip){
        range=dim;
        Object.assign(sun.shadow.camera,{left:-dim,right:dim,top:dim,bottom:-dim,near:1,far:dim*5});
        sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=dim*.000673;
        camera.near=clip;camera.updateProjectionMatrix();
        s.redraw=true;
      }
      if(keyboard)keyboard.visible=!s.keyboard;
      if((eye.y<=140&&Math.hypot(target.x-p.x,target.z-p.z)>10)||Math.abs(lastLight-night)>.09||s.redraw){
        target.set(...(survey&&eye.y>140?[-110,0,0]:[Math.round(p.x),0,Math.round(p.z)]));sun.target.position.copy(target);
        const slant=47-94*night;
        lightSlope.value.set(slant/(48-night*28),69/(48-night*28));
        sun.position.copy(target).add(new T.Vector3(slant,48-night*28,69).multiplyScalar(dim/58));
        renderer.shadowMap.needsUpdate=true;lastLight=night;s.redraw=false;
      }
      insideLight.intensity=inStudy?(s.inside.id==='gym'?4.2:2.69):.26;
      insideLight.position.set(p.x,(p.y||0)+2.71,p.z-.78);
      stage.intensity=s.show?28+15*Math.sin(t*3.5):0;
      stage.color.setHSL((t*.14)%1,.88,.61);
      updateBeacon(goal,t);air(t,dt,night,cloud);
      const lakeDistance=Math.hypot(eye.x-219,eye.z+12,eye.y);
      camera.getWorldDirection(forward);
      const inView=lakeDistance<63||(219-eye.x)*forward.x+(-12-eye.z)*forward.z-eye.y*forward.y> -20;
      // Reuse a single planar pass. The lake and the canal have different
      // levels and disjoint view ranges. Skip it on the gate-facing approach.
      const river=data.canal,dx=river?river.x-eye.x:Infinity;
      const byCanal=!!river&&Math.abs(dx)<39&&eye.z>river.spans[0][0]-13&&eye.z<river.spans.at(-1)[1]+13;
      const shore=eye.z< -204?ponds.reduce((d,[l,r,n,b])=>Math.min(d,Math.hypot(Math.max(0,l-eye.x,eye.x-r),Math.max(0,n-eye.z,eye.z-b),eye.y)),Infinity):Infinity;
      const waterY=byCanal?river.level:shore<69?.024:.065;
      const looksAtRiver=byCanal&&(Math.abs(dx)<river.half||dx*forward.x>-.57*Math.abs(dx)||forward.y<-.6);
      const blend=byCanal?(looksAtRiver?(39-Math.hypot(dx,eye.y-waterY))/18:0):shore<69?(69-shore)/32:inView?(115-lakeDistance)/35:0;
      // On a phone keep the reflection on the bridge. Refresh it at a lower
      // frequency while moving and reuse it for slow head movement.
      const lightCanal=!high&&byCanal&&Math.abs(dx)<12.2&&eye.y<8;
      lakeBlend.value=high||lightCanal?T.MathUtils.clamp(blend,0,1):0;
      // A planar reflection can be projected into a later camera frame. Keep
      // its previous matrix until translation or angular error is noticeable.
      const shift=eye.distanceToSquared(oldEye),rotation=oldLook.angleTo(camera.quaternion);
      const jump=mirrorY!==waterY||dt===0||shift>12||rotation>.64||
        camera.aspect!==mirror.aspect||Math.abs(mirror.fov-camera.fov)>7;
      const stale=t-mirrorTime>(high?.78:1.45)||shift>1.14||rotation>.213||
        Math.abs(night-cloud-mirrorLight)>.14||Math.abs(mirror.fov-camera.fov)>1.2;
      const reflective=lakeBlend.value>0 && (jump||stale&&(high||t-mirrorTime>.115));
      if(!renderer.shadowMap.enabled)renderer.shadowMap.needsUpdate=false;
      // On a moving shadow update draw the union of camera and light
      // frusta instead of submitting the entire surrounding campus.
      let sunClip=null;
      if(renderer.shadowMap.needsUpdate&&!reflective){
        sun.updateMatrixWorld();sun.target.updateMatrixWorld();
        sun.shadow.updateMatrices(sun);sunClip=sun.shadow.getFrustum()
      }
      seeing.begin(camera,reflective,sunClip);
      traffic.update(dt,eye,s.localPlayer||p,s,s.peers,seeing,high);
      street(t,dt,eye,s.localPlayer||p,s.peers);
      if(catHead&&catTail){
        const x=eye.x-catHead.position.x,z=eye.z-catHead.position.z;
        const d2=x*x+z*z+(eye.y-.91)**2;
        catHead.visible=catTail.visible=d2<16900;
        if(d2<1600){
          const interest=d2<17&&(t%8.4>4.42||s.localPlayer?.speed>1.31);
          attention+=((interest?1:0)-attention)*(-Math.expm1(-dt*4.28));
          const turn=Math.max(-.57,Math.min(.83,Math.atan2(x,z)+.817));
          const lap=.606+.088*Math.sin(t*8.71);
          catHead.position.y=data.tabby.head[1]-(.06+.007*Math.sin(t*8.71))*(1-attention);
          catHead.rotation.set(lap-.73*attention+.029*Math.sin(t*3.82),
            attention*turn+.077*Math.sin(t*1.81),.047*Math.sin(t*1.567),'YXZ');
          catTail.rotation.set(.277*Math.sin(t*1.697)+.067*Math.sin(t*5.14),
            .205*Math.sin(t*2.182),.119*Math.sin(t*2.38)+.133*attention,'ZXY')
        }
      }
      updateBlocks(camera,s,high);updateTrees(camera,high,!!inStudy);archive.update(t,camera,s,night,high);
      if(reflective){
        mirrorTime=t;mirrorLight=night-cloud;oldEye.copy(eye);oldLook.copy(camera.quaternion);
        mirror.copy(camera,false);camera.getWorldDirection(focus);focus.add(eye);
        mirrorY=waterY;mirror.position.y=2*waterY-eye.y;focus.y=2*waterY-focus.y;mirror.up.set(0,-1,0);
        mirror.lookAt(focus);mirror.updateMatrixWorld();
        lakeProjection.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
        const visible=mirrorSkip.filter(m=>m.visible);
        for(const m of visible)m.visible=false;
        const pending=renderer.shadowMap.needsUpdate;
        renderer.shadowMap.needsUpdate=false;
        renderer.setRenderTarget(reflection);renderer.render(scene,mirror);renderer.setRenderTarget(null);
        renderer.shadowMap.needsUpdate=pending;
        for(const m of visible)m.visible=true;
        if(!pending){
          seeing.begin(camera,false);updateBlocks(camera,s,high);updateTrees(camera,high,!!inStudy)
        }
      }
      if(body)first.show(true,p,dt,s);
      if(s.landing&&!s.drone&&!s.clean&&!s.panel&&dt>0){
        const g=s.landing.goal,h=Math.max(0,p.y-g.y);
        landingGuide.visible=h>.07;
        landingGuide.position.set(g.x,g.y+.072,g.z);
        landingGuide.scale.setScalar(1+Math.min(2.75,.14*Math.sqrt(h)));
        ringInk.opacity=.78*Math.min(1,h*1.46)
      }
      const sunRefresh=renderer.shadowMap.enabled&&renderer.shadowMap.needsUpdate;
      renderer.render(scene,camera);
      // Bundled Three renderer stamps an instanced VBO once while projecting, then
      // again under the *next* frame id in WebGLShadowMap. Reusing that stamp
      // after shrinking a batch displays stale transforms for one frame. Give
      // its completed depth pass a separate stamp, even after a teleport.
      if(sunRefresh)renderer.info.render.frame++;

    }
  };
}
