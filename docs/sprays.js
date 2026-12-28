import * as T from 'three';

// Close-up fronds grow from the same points as the crowns in the Blender
// source. Their poses are in world space and stay fixed as the player turns.
function random(seed){
  return ()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
}
function brush(conifer){
  const rand=random(conifer?8717:7589);
  const c=document.createElement('canvas');c.width=c.height=448;
  const g=c.getContext('2d');
  function twig(x,y,u,v,r,color){
    g.strokeStyle=color;g.lineWidth=r;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  }
  g.lineCap='round';
  function leaf(x,y,l,a){
    const n=Math.floor(169+86*rand()),w=l*(.156+.116*rand());
    g.save();g.translate(x,y);g.rotate(a);
    const fill=g.createLinearGradient(0,-w,l*.45,w);
    fill.addColorStop(0,'rgb('+n*.51+','+n*.61+','+n*.48+')');
    fill.addColorStop(.5,'rgb('+n*.81+','+n*.85+','+n*.82+')');
    fill.addColorStop(.57,'rgb('+n*.91+','+n*.93+','+n*.87+')');
    fill.addColorStop(1,'rgb('+n+','+n+','+n+')');
    g.fillStyle=fill;g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(l*.13,-w,l*.55,-1.32*w,l,-w*.16);
    g.bezierCurveTo(l*.56,w,l*.22,w,0,0);g.fill();
    twig(0,0,l*.89,-w*.06,.95,'#fff7c092');
    for(let j=1;j<5;j++){
      const t=j*.153*l;twig(t,0,t+l*.15,(j%2?-.63:.52)*w,.61,'#fffce282')
    }
    g.restore()
  }
  function needles(x,y,l,a){
    const dx=Math.cos(a),dy=Math.sin(a);
    twig(x,y,x+dx*l,y+dy*l,1.67,'#bea58c');
    for(let j=0;j<23;j++){
      const k=j/23,q=a+(j%2?1:-1)*(.79+rand()*.67),d=(.19+rand()*.135)*l*(1-k*k);
      const u=x+l*dx*k,v=y+l*dy*k;
      twig(u,v,u+Math.cos(q)*d,v+Math.sin(q)*d,1.29+rand()*1.21,rand()<.51?'#cab29b':'#fff2dc')
    }
  }
  const tips=[];
  for(let j=0;j<9;j++){
    const a=j*.69813+(rand()-.5)*.379;
    let x=222,y=222;
    for(let k=0;k<4;k++){
      const q=a+(rand()-.5)*.73,l=31+rand()*12;
      let u=x+l*Math.cos(q),v=y+l*Math.sin(q);
      twig(x,y,u,v,3.07-.477*k,'#987c64');
      for(let s=-1;s<=1;s+=2){
        const b=q+s*(.543+rand()*.85),m=rand()*29+6;
        twig(u,v,u+Math.cos(b)*m,v+Math.sin(b)*m,1.43,'#a79874');
        tips.push([u+Math.cos(b)*m,v+Math.sin(b)*m,(31+rand()*27)*(conifer?1.41:1),b+(rand()-.5)*.645])
      }
      if(k===3)tips.push([u,v,46,a]);
      x=u;y=v
    }
  }
  for(const args of tips)(conifer?needles:leaf)(...args);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  return map
}
export function sprays(scene,lod){
  const rand=random(31241),tmp=new T.Matrix4(),obj=new T.Object3D(),geo=new T.PlaneGeometry(1,1);
  const kinds=[false,true].map(conifer=>{
    const data=[],max=conifer?1550:6100;
    const mat=new T.MeshLambertMaterial({map:brush(conifer),side:T.DoubleSide,alphaTest:conifer?.295:.381,emissive:conifer?0x23160d:0x182509});
    const mesh=new T.InstancedMesh(geo,mat,max);
    mesh.name=conifer?'水杉 · 褐羽':'樟叶 · 林隙';
    mesh.count=0;mesh.frustumCulled=false;mesh.receiveShadow=true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const color=(conifer?[0xb0643a,0xb87754,0x9d5633,0x915030,0xc0824c]:[0x859e3d,0x749039,0xa2b950,0x68853a,0x506f32,0x859e4e,0xbbc963,0x587c2f]).map(h=>new T.Color(h));
    for(let k=0;k<max;k++)mesh.setColorAt(k,color[Math.floor(rand()*color.length)]);
    scene.add(mesh);
    for(const {m,all} of lod){
      const type=m.userData.species;
      if(conifer?type!=='水杉':type!=='常绿'&&type!=='香樟')continue;
      const attr=m.geometry.attributes.position,col=m.geometry.attributes.color;
      const list=[],used=new Set(),size=conifer?339:type==='香樟'?393:175;
      for(let i=0;i<3759&&list.length<size;i++){
        const j=Math.floor(rand()*attr.count),x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j);
        if(y<(conifer?3.57:3.18)||Math.hypot(x,z)<(conifer?.36:1.23))continue;
        if(!conifer&&col.getY(j)<col.getX(j)*1.03)continue;
        const key=(Math.round(x*3)+60)*200000+Math.round(y*3)*1000+Math.round(z*3);
        if(used.has(key))continue;
        used.add(key);
        const t=conifer?.719+rand()*.797:.964+rand()*.927;
        obj.position.set(1.017*x,y+(y<8?-.094:.045),1.017*z);
        obj.rotation.set((rand()-.5)*2.94,rand()*6.28,rand()*6.28,'YXZ');
        obj.scale.set(t,t*(.79+rand()*.39),t);obj.updateMatrix();list.push(obj.matrix.clone())
      }
      for(const v of all)data.push({v,list,d:0});
    }
    return {mesh,data,max,seen:[]}
  });
  return function fill(p,high,room){
    for(const {mesh,data,max,seen} of kinds){
      let k=0;seen.length=0;
      if(p.y<41)for(let j=0;j<data.length;j++){
        const item=data[j],v=item.v;
        item.d=(v[1]-p.x)**2+(v[2]-p.z)**2;
        if(item.d<(high?(room?22:42):23)**2)seen.push(item)
      }
      seen.sort((a,b)=>a.d-b.d);
      for(let i=0;i<seen.length&&k<max;i++){
        const {v,list,d}=seen[i],n=Math.min(list.length,Math.round((high?1:.44)*(d<17**2?391:d<26**2?202:87)));
        for(let j=0;j<n&&k<max;j++)mesh.setMatrixAt(k++,tmp.multiplyMatrices(v[0],list[j]))
      }
      mesh.count=k;mesh.visible=k>0;
      if(k){mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,k*16);mesh.instanceMatrix.needsUpdate=true}
    }
  }
}

// Projected leaves share one light-space coordinate through overlapping crown
// layers. A gap in the canopy can therefore cast a small pool of sun all the
// way down to the asphalt. Only evaluated when the cached sun atlas is rebuilt.
export function dapple(texture,slope){
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  depth.customProgramCacheKey=()=>'dapple-v1';
  depth.onBeforeCompile=sh=>{
    sh.uniforms.leafNoise=texture;sh.uniforms.leafSlope=slope;
    sh.vertexShader='varying vec3 woodPos;\n'+sh.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nwoodPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;\n');
    sh.fragmentShader='varying vec3 woodPos;\nuniform sampler2D leafNoise;\nuniform vec2 leafSlope;\n'+sh.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\n'+
      'if(woodPos.y>3.98){vec2 st=woodPos.xz-woodPos.y*leafSlope;vec4 a=texture2D(leafNoise,st*.0348);vec4 b=texture2D(leafNoise,st*.0881);'+
      'if(a.b*.38+a.g*.24+b.b*.24+a.a*.14<.392)discard;}\n'
    )
  };
  return depth
}
