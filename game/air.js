// A single background pass, a flock mesh and one instanced petal mesh.
const TAU = Math.PI*2;
const clamp = v => Math.min(1,Math.max(0,v));
function seededRandom() {
  let x = 184907;
  return () => ((x = Math.imul(x,1664525)+1013904223|0) >>> 0) / 4294967296;
}

// The azimuth/elevation atlas stores cloud opacity and illumination, independent
// of time of day. Layered rounded billows share a light and a fairly flat base.
function cloudBank(T,rand) {
  const W=3072,H=768;
  const atlas=new Uint8Array(W*H*2);
  function billow(cx,cy,rx,ry,shade,opacity) {
    const x0=Math.floor(cx-rx),x1=Math.ceil(cx+rx);
    const y0=Math.max(0,Math.floor(cy-ry)),y1=Math.min(H-1,Math.ceil(cy+ry));
    for(let y=y0; y<=y1; ++y) {
      const f=(y-cy)/ry, g=1-f*f;
      for(let x=x0; x<=x1; ++x) {
        const u=(x-cx)/rx, q=g-u*u;
        if(q<=0)continue;
        const i=2*(y*W+(x+W)%W);
        const alpha=opacity*clamp(q*5.5);
        const light=clamp(shade+.25*f-.08*u+.14*q);
        const a=atlas[i]/255;
        const lit=atlas[i+1]/255;
        atlas[i]=Math.round(255*Math.max(alpha,a));
        atlas[i+1]=Math.round(255*Math.max(lit*a,light*alpha)/Math.max(a,alpha));
      }
    }
  }
  function bank(u,alt,span,height,opacity=1) {
    const x=u*W, base=alt*H, w=span*W, h=height*H;
    // Thin shelf under the rising towers.
    billow(x,base,w*.48,h*.13,.13,opacity*.82);
    const count=6+Math.floor(rand()*4),peak=.35+rand()*.3;
    for(let i=0;i<count;++i) {
      const t=(i+rand()*.65)/count;
      const profile=Math.pow(Math.max(0,1-Math.abs(t-peak)*1.65),.82);
      const rise=h*(.07+profile*(.56+rand()*.5));
      const radius=Math.max(w*(.08+rand()*.072),rise*.38);
      const cx=x+w*(t-.5);
      billow(cx,base+rise*.41,radius,rise*.59,.26+.31*profile,opacity);
      for(let k=0;k<6;k++) {
        const a=.2+rand()*2.8;
        const cy=base+rise*(.39+.43*Math.sin(a));
        const r=rise*(.13+.18*rand());
        billow(cx+radius*.86*Math.cos(a),cy,.32*radius+r*.64,r,
               .26+.46*(cy-base)/h,opacity*.98);
      }
    }
    for(let j=0;j<9;j++) {
      billow(x+(rand()-.5)*w,base+(.11-rand()*.18)*h,w*(.07+rand()*.15),
             h*(.043+rand()*.104),.27,opacity*.82);
    }
  }
  for(let i=0;i<15;i++) bank((i+rand()*.35)/15,.044+rand()*.05,.03+rand()*.044,
                               .038+rand()*.06,.62);
  for(const row of [
    [.957,.142,.085,.165],[.056,.12,.069,.104],[.182,.17,.106,.235],
    [.318,.121,.054,.105],[.416,.176,.079,.152],[.553,.146,.096,.223],
    [.69,.225,.052,.09],[.792,.117,.11,.17],[.886,.184,.048,.089]
  ]) bank(...row);
  for(let i=0;i<15;i++) bank(rand(),.195+rand()*.285,.02+rand()*.064,.009+rand()*.025,.38);
  const clouds=new T.DataTexture(atlas,W,H,T.RGFormat);
  clouds.wrapS=T.RepeatWrapping;
  clouds.minFilter=clouds.magFilter=T.LinearFilter;
  clouds.needsUpdate=true;
  const grain=Uint8Array.from({length:64*64*2},()=>Math.floor(rand()*256));
  const noise=new T.DataTexture(grain,64,64,T.RGFormat);
  noise.wrapS=noise.wrapT=T.RepeatWrapping;
  noise.minFilter=noise.magFilter=T.LinearFilter;
  noise.needsUpdate=true;
  return {clouds,noise};
}

function makeSky(T,rand) {
  const {clouds,noise}=cloudBank(T,rand);
  const sky=new T.Mesh(new T.SphereGeometry(1,30,18),new T.ShaderMaterial({
    uniforms:{
      clouds:{value:clouds}, noiseMap:{value:noise},
      seconds:{value:0}, evening:{value:0}, overcast:{value:0}
    },
    vertexShader:`
      varying vec3 direction;
      void main() {
        direction=position;
        vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position=clip.xyww;
      }`,
    fragmentShader:`
      varying vec3 direction;
      uniform sampler2D clouds,noiseMap;
      uniform float seconds,evening,overcast;
      vec2 gust(vec2 uv) {return texture2D(noiseMap,uv).rg-.5;}
      void main() {
        vec3 d=normalize(direction);
        float h=clamp(d.y,0.,1.);
        vec3 rim=mix(vec3(.884,.936,.981),vec3(1.,.753,.584),evening);
        vec3 low=mix(vec3(.598,.754,.946),vec3(.948,.568,.535),evening);
        vec3 high=mix(vec3(.117,.342,.621),vec3(.222,.258,.536),evening);
        vec3 sky=mix(rim,low,smoothstep(0.,.176,h));
        sky=mix(sky,high,pow(smoothstep(.036,1.026,h),.372));
        vec3 sun=normalize(vec3(.47-.94*evening,.48-evening*.28,.69));
        float r=distance(d,sun);
        vec3 shine=mix(vec3(1.,.988,.889),vec3(1.,.809,.568),evening);
        sky=mix(sky,shine,.162*exp(-r*r*2.55)+.396*exp(-r*r*43.)+.272*exp(-r*r*243.));
        if(h>.008 && h<.8) {
          vec2 uv=vec2(.5+atan(d.x,-d.z)*.159154943+seconds*.00021,asin(h)*.63661977);
          vec2 p=uv*vec2(1.,.25);
          vec2 wind=gust(p)*23.+gust(p*4.+seconds*.00056)*9.5
                   +gust(p*12.)*3.2+gust(p*32.)*1.65;
          vec2 cloud=texture2D(clouds,uv+wind/vec2(3072.,768.)).rg;
          vec3 shade=mix(vec3(.686,.806,.917),vec3(.512,.393,.602),evening);
          vec3 lit=mix(vec3(1.,.995,.953),vec3(1.,.773,.65),evening);
          vec3 puff=mix(shade,lit,smoothstep(.06,.83,cloud.g));
          puff=mix(puff,shine,.34*exp(-r*r*3.5));
          sky=mix(sky,puff,cloud.r*mix(.115,.821,evening)*smoothstep(.02,.21,h));
        }
        sky=mix(sky,shine,.56*exp(-r*r*268.));
        sky=mix(sky,vec3(1.,1.,.972),1.-smoothstep(.019,.023,r));
        if(overcast>.001){
          // A continuous stratus ceiling. Project into the sky plane so the
          // cloud texture stays seamless when looking straight up or around.
          vec2 q=d.xz/max(.14,d.y+.12)*.017+seconds*vec2(.00089,-.00034);
          vec2 wind=gust(q*.61)*.019;
          float value=.077*gust(q+wind).x+.041*gust(q*3.37+wind).y+.013*gust(q*12.).x;
          vec3 cloud=mix(vec3(.784,.823,.852),vec3(.868,.88,.906),smoothstep(.01,.6,h));
          cloud+=value*smoothstep(.039,.34,h)+.081*exp(-r*r*2.86);
          sky=mix(sky,cloud,overcast);
        }
        // Palette constants above are sRGB. Convert before Three's output transform.
        gl_FragColor=vec4(pow(max((sky+.055)/1.055,vec3(0.)),vec3(2.4)),1.);
        #include <colorspace_fragment>
      }`,
    side:T.BackSide,depthWrite:false,fog:false,toneMapped:false
  }));
  sky.name='Sky • cloud banks';
  sky.frustumCulled=false;
  sky.renderOrder=9999;
  return sky;
}

function birds(T,scene,rand) {
  const flock=[], indices=[];
  const paths=[
    [-157,-58,42,84,46,.079,3.78,5],
    [-47,58,48,115,62,-.067,1.1,6],
    [131,-29,39,82,74,.088,1.8,4]
  ];
  for(const path of paths) {
    for(let j=0;j<path[7];j++) {
      const o=flock.length*13;
      flock.push({path,phase:rand()*TAU,size:.8+rand()*.28,
        spacing:(j%2?-1:1)*Math.ceil(j/2)*(3.1+rand()),
        lag:Math.ceil(j/2)*(2.55+rand()*1.75),rise:rand()*3});
      for(const [a,b,c] of [[0,1,2],[0,2,3],[1,4,2],[2,4,3],
           [1,5,6],[1,6,2],[5,7,6],[2,6,8],
           [3,9,10],[3,10,2],[9,11,10],[2,10,12]]) indices.push(o+a,o+b,o+c);
    }
  }
  const geometry=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(flock.length*13*3),3);
  pos.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',pos);
  geometry.setIndex(indices);
  const group=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x475669,side:T.DoubleSide}));
  group.name='Swifts';
  group.frustumCulled=false;
  scene.add(group);
  return t=>{
    let i=0;
    for(const bird of flock) {
      const {path,phase,size,spacing,lag,rise}=bird;
      const [cx,cz,height,rx,rz,rate,start]=path;
      const a=start+t*rate, b=Math.sin(a), c=Math.cos(a);
      const norm=Math.hypot(rx*b,rz*c);
      const dx=-Math.sign(rate)*rx*b/norm,dz=Math.sign(rate)*rz*c/norm;
      const x=cx+rx*c+spacing*dz-lag*dx;
      const z=cz+rz*b-spacing*dx-lag*dz;
      const y=height+rise+Math.sin(.63*t+phase)+Math.cos(1.12*t+phase)*.41;
      const beat=Math.sin(13.8*t+phase)*clamp(1.65*Math.sin(1.54*t+phase));
      const tip=.11+.4*beat, wrist=.17+.21*beat;
      function point(u,v,h) {
        pos.setXYZ(i++,x+size*(u*dx+v*dz),y+size*(h+.16*v),z+size*(u*dz-v*dx));
      }
      point(.43,0,.03); point(.06,-.105,0); point(-.21,0,0);
      point(.06,.105,0); point(-.41,0,.04);
      for(const s of [-1,1]) {
        point(.16,.46*s,wrist); point(-.09,.45*s,wrist*.88);
        point(-.19,.83*s,tip); point(-.51,.18*s,.04);
      }
    }
    pos.needsUpdate=true;
  };
}

function petals(T,scene,camera,rand) {
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([
    0,-.52,0, -.29,-.13,.075, -.33,.27,.075, -.16,.47,.11, 0,.39,.09,
    .16,.47,.11, .33,.27,.075, .29,-.13,.075, 0,0,-.07
  ],3));
  const idx=[];
  for(let i=0;i<8;i++)idx.push(i,(i+1)%8,8);
  geometry.setIndex(idx);
  const hues=[0xe0b351,0xffc56e,0xc36f37,0xedac46];
  const n=43, petals=[];
  const group=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}),n);
  group.name='Autumn • falling leaves';
  group.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.boundingSphere=new T.Sphere(new T.Vector3(-167,4.5,-79),129);
  const temp=new T.Object3D();
  for(let i=0;i<n;i++) {
    const x=-269+212*rand();
    petals.push({x,z:x>-165&&x< -132?-77+9*rand():-85+16*rand(),phase:rand()*TAU,
      age:rand(),speed:.049+rand()*.048,size:.115+.116*rand()});
    group.setColorAt(i,new T.Color(hues[i%hues.length]));
  }
  scene.add(group);
  return t=>{
    group.visible=camera.position.distanceToSquared(group.boundingSphere.center)<184*184;
    if(!group.visible)return;
    for(let i=0;i<n;i++) {
      const {x,z,phase,age,speed,size}=petals[i];
      const f=(age+t*speed)%1;
      const a=phase+t*.88, b=phase+t*1.72;
      temp.position.set(x+1.14*Math.sin(a)+.48*Math.cos(b),
        .1+8.8*(1-f)+.065*Math.sin(b),z+.73*Math.cos(a)+.47*Math.sin(b));
      temp.rotation.set(b,phase+2.43*t,.97*Math.sin(a));
      temp.scale.setScalar(size*clamp(15*Math.min(f,1-f)));
      temp.updateMatrix();
      group.setMatrixAt(i,temp.matrix);
    }
    group.instanceMatrix.needsUpdate=true;
  };
}

export function ambience(THREE,scene,camera) {
  const rand=seededRandom();
  const sky=makeSky(THREE,rand);
  const fly=birds(THREE,scene,rand), fall=petals(THREE,scene,camera,rand);
  scene.add(sky);
  function update(time,dt,evening=0,overcast=0) {
    sky.position.copy(camera.position);
    sky.material.uniforms.seconds.value=time;
    sky.material.uniforms.evening.value=clamp(evening);
    sky.material.uniforms.overcast.value=clamp(overcast);
    fly(time);
    fall(time);
  }
  update(0,0,0);
  return update;
}
