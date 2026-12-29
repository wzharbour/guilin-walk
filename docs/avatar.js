// A small articulated student. Distances in the profile tables are centimetres.
// Parts are batched once per joint. Subsequent players share the meshes' buffers.
const libraries = new WeakMap();
const TAU = Math.PI * 2;
const clamp = x => Math.min(1, Math.max(0, x));
const mix = (a,b,t) => a + (b-a)*t;
const smooth = t => (t=clamp(t), t*t*(3-2*t));

function makeLibrary(T) {
  const geometries = new Map();
  const cloth = new T.MeshStandardMaterial({vertexColors:true, roughness:.87});
  const unit = new T.Vector3(0,1,0);
  const point = new T.Vector3();
  const colors = new Map();
  return function part(parent, id, x, y, z, build) {
    let geometry = geometries.get(id);
    if (!geometry) {
      const xyz=[], rgb=[], indices=[];
      // A lathed profile with a variable superellipse cross-section.
      function shape(col, rows, exponent=.83, n=12, origin=null, rotation=null, warp=null) {
        let color=colors.get(col);
        if (!color) colors.set(col, color=new T.Color(col));
        const off=xyz.length/3;
        const signed=t => Math.sign(t)*Math.pow(Math.abs(t),exponent);
        for (let j=0; j<rows.length; j++) {
          const [h,rx,rz,cx=0,cz=0]=rows[j];
          for (let i=0; i<n; i++) {
            const a=TAU*i/n;
            point.set(cx+rx*signed(Math.sin(a)), h, cz+rz*signed(Math.cos(a)));
            if (warp) warp(point,a,j);
            if (rotation) point.applyQuaternion(rotation);
            if (origin) point.add(origin);
            xyz.push(point.x*.01, point.y*.01, point.z*.01);
            rgb.push(color.r,color.g,color.b);
            if (j>0) {
              const p=off+n*(j-1), k=p+i,l=p+(i+1)%n;
              indices.push(k,l,k+n, l,l+n,k+n);
            }
          }
        }
        // Separate end caps keep hems and flat soles crisp.
        for (const top of [false,true]) {
          const cap=xyz.length/3, start=off+(top ? (rows.length-1)*n : 0);
          for (let i=0;i<n;i++) {
            const j=(start+i)*3;
            xyz.push(xyz[j],xyz[j+1],xyz[j+2]);
            rgb.push(color.r,color.g,color.b);
          }
          for (let i=1;i<n-1;i++) {
            if (top) indices.push(cap,cap+i,cap+i+1);
            else indices.push(cap,cap+i+1,cap+i);
          }
        }
      }
      function trim(c, a,b,rx,rz,ex=.8,n=12) {
        shape(c,[[a,rx,rz],[b,rx,rz]],ex,n);
      }
      function panel(c, x,y,z, w,h,d, bevel=.25, tilt=0, ex=.39,n=12) {
        const r=Math.min(w/2,h/2,d/2,bevel);
        const quat=tilt ? new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),tilt) : null;
        shape(c,[[-h/2,w/2-.65*r,d/2-.65*r],[-h/2+r,w/2,d/2],
                 [h/2-r,w/2,d/2],[h/2,w/2-.65*r,d/2-.65*r]],
              ex,n,new T.Vector3(x,y,z),quat);
      }
      function oval(c, x,y,z, rx,ry,rz,tilt=0,n=10) {
        const q=tilt ? new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),tilt) : null;
        shape(c,[-1.49,-1.02,-.5,0,.5,1.02,1.49].map(a=>[ry*Math.sin(a),rx*Math.cos(a),rz*Math.cos(a)]),
              1,n,new T.Vector3(x,y,z),q);
      }
      function line(c, a,b,r,d=r,n=7) {
        const start=new T.Vector3(...a),end=new T.Vector3(...b);
        const v=end.sub(start),len=v.length();
        shape(c,[[0,r,d],[len,r,d]],.8,n,start,new T.Quaternion().setFromUnitVectors(unit,v.normalize()));
      }
      build({shape,trim,panel,oval,line});
      geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      geometry.name=id;
      geometries.set(id,geometry);
    }
    const mesh=new T.Mesh(geometry,cloth);
    mesh.name=id;
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    mesh.position.set(x*.01,y*.01,z*.01);
    parent.add(mesh);
    return mesh;
  };
}

// Nine small props. The bowl, garnishes, chopsticks and tray for a given
// dish share one indexed buffer across all players, generated on first use.
function mealProp(part,root,id){
  return part(root,'餐盘 • '+id,0,0,0,({shape,trim,oval,line,panel})=>{
    const ivory=0xfff0cb,celadon=0xaccccc,leaf=0x61934a,green=0x376235;
    const dough=0xf4d195,sauce=0xb85425,pork=0x8e351a;
    panel(0x734129,0,0,0,41.5,1.6,29,1.2,0,.29,24);
    panel(0xc78848,0,.8,0,40.3,.59,27.9,.45,0,.3,24);
    for(const s of [-1,1]){
      panel(0x9f542a,0,1.26,s*13.47,38.1,1.5,1.03);
      panel(0x9f542a,s*19.76,1.26,0,1.01,1.5,25.65);
      line(0x623323,[-11,2.1,10.2+s*.51],[13,2.1,10.2+s*.51],.301,.32);
      line(0xe5b354,[9,2.1,10.2+s*.51],[10,2.1,10.2+s*.51],.317,.34)
    }
    const soup=[2,4,7,8].includes(id),rice=[5,9].includes(id),steam=[1,6].includes(id);
    const h=soup?8:rice?4.35:3.05;
    const dishes=(x,z,r,h,col,food)=>{
      oval(col,x,h*.55+.78,z,r,h*.57,r,0,20);
      oval(0x3f8986,x,h+.56,z,.985*r,.56,.985*r,0,20);
      oval(ivory,x,h+.74,z,.966*r,.487,.966*r,0,20);
      oval(food,x,h+1,z,.887*r,.51,.887*r,0,20)
    };
    dishes(-5,-2.21,10.6,h,celadon,soup?(id===4?0xe6af58:0xc38435):ivory);
    dishes(11.9,-6.36,5.24,3.09,celadon,steam?0x592919:0x859846);
    dishes(11.9,4.1,4.15,2.69,celadon,id===3?0x9f5027:0xdbc650);
    for(let j=0;j<4;j++){
      const u=10.88+(j%2)*2.15,v=3.15+Math.floor(j/2)*1.59;
      oval(j===2?0xf5ab52:ivory,u,4.04,v,1.35,.69,1.16,0,8);
      if(!steam)oval(j%2?leaf:green,u,4.52,v-10.41,1.5,.79,1.96,j*.95,8);
      else line(dough,[u-1,4.64,v-11],[u+1.64,4.64,v-9.82],.158)
    }
    const y=h+1.49;
    if(steam){
      for(const [x,z] of [[-8.39,-5.68],[-1.54,-5.68],[-8.42,1.22],[-1.47,1.2]]){
        oval(id===1?0xae5d26:dough,x,y+.29,z,3.59,.953,3.57);
        oval(ivory,x,y+1.97,z,3.41,2.621,3.39,0,14);
        for(let i=0;i<7;i++){
          const a=i*Math.PI*2/7;
          if(id===6)line(dough,[x+2.76*Math.cos(a),y+3.37,z+2.76*Math.sin(a)],[x,y+4.66,z],.117);
          else oval(i%3?green:0xdda754,x+1.67*Math.cos(a),y+4.249,z+1.13*Math.sin(a),.36,.244,.47,a,6)
        }
        if(id===6)oval(ivory,x,y+4.89,z,.98,.569,.98);
      }
    }else if(rice){
      oval(ivory,-6,y,-2.2,7.1,2.951,7.84);
      for(let i=0;i<6;i++){
        const a=i*.48;
        oval(i%2?leaf:green,-5+7.59*Math.cos(a),y+.83,-2.4+7.25*Math.sin(a),1.41,1.09,2.05,-.48)
      }
      if(id===5){
        oval(sauce,-5,y+2.76,-3.31,6.67,1.76,4.66,.08,16);
        for(let i=-2;i<3;i++)line(pork,[i*1.96-4,y+4.35,-5.73],[i*1.96-6,y+4.42,-1.14],.217)
      }else for(let i=0;i<6;i++){
        const x=-9+3.76*(i%3),z=i<3?-4.69:-.52;
        panel(i%2?pork:sauce,x,y+3,z,3.54,3.69,3.63,.61,i*.061);
        panel(0xd38047,x,y+3,z,3.561,.73,3.644,.24,i*.061)
      }
    }else if(id===3){
      for(let i=0;i<4;i++){
        const x=i%2?-8.37:-1.71,z=i<2?-5.55:1.28;
        panel(ivory,x,y+1.9,z,6.24,4.53,6.11,.48);
        panel(0xf3c149,x,y+1.87,z,6.29,.67,6.15);
        for(let j=-1;j<2;j++)oval(0xe7992f,x+j,y+4.21,z+j%2,.44,.18,.42,0,6)
      }
    }else{
      if(id===7)for(let j=0;j<7;j++){
        const a=j*1.038,x=-5+5.51*Math.cos(a),z=-2.21+5.51*Math.sin(a);
        oval(ivory,x,y+.1,z,2.68,1.23,2.74);
        oval(dough,x+1,y+1,z,1.46,1.05,1.66,-.35)
      }else{
        for(let j=0;j<7;j++){
          let prev;
          for(let k=0;k<13;k++){
            const a=k*.52+j*.2;
            const q=[-5+(7.63-j*.68)*Math.cos(a),y+.33+j*.22+Math.sin(a*3)*.16,-2.21+(7.15-j*.82)*Math.sin(a+j*.074)];
            if(prev)line(id===2?0xd79548:id===8?ivory:dough,prev,q,.25,.24,5);
            prev=q
          }
        }
        if(id===4)oval(0xc78c42,-5,y+2,-1.9,6.3,1.28,2.65);
        if(id===8)for(let j=0;j<3;j++)oval(0x875131,-3-j*3.27,y+1.74,-3.26+j,2.15,.91,1.7,.6);
      }
      for(let j=0;j<22;j++){
        const a=j*2.4,r=1+6.13*(j%8)/7,x=-5+r*Math.cos(a),z=-2.21+r*Math.sin(a);
        oval(j%2?green:leaf,x,y+(id===7?1.06:2.24)-r*.125,z,.482,.3,.712,a,7);
      }
    }
  })
}

export function makeAvatar(THREE, color=0x176362) {
  let part=libraries.get(THREE);
  if (!part) libraries.set(THREE,part=makeLibrary(THREE));
  const root=new THREE.Group();
  root.name='Campus explorer';
  const coat=color, knit=new THREE.Color(coat).multiplyScalar(.53).getHex();
  const cream=0xffedcc, gold=0xffb249, skin=0xefaa79, hair=0x302735;
  const denim=0x34405a, dark=0x252d45, leather=0x633b32, canvas=0xc36d33;
  const sides=[-1,1];
  const hips=part(root,'Denim • waist',0,83.3,0,({shape})=>{
    shape(denim,[[-6,14,9.7],[-4,17.5,11],[2,18,11.5],[9,16,10]],.66);
  });
  const torso=part(hips,'Varsity • '+coat,0,0,0,({shape,trim,panel,oval,line})=>{
    shape(skin,[[45,7,7],[60,6.5,6.6]]);
    shape(coat,[[3,17,11.5],[7,20,13.3],[14,20,13],[21,18.5,12.7],
      [35,21.5,13.5],[43,21.5,12.8],[47,18,11.8],[51,9,9]],.76,16);
    trim(knit,1,6,18.5,12,.77,16);
    trim(cream,2.3,3.5,18.7,12.2,.77,16);
    trim(gold,4.1,4.6,18.7,12.2,.77,16);
    shape(knit,[[48,11,9.5],[50,11.5,10],[54,9,8.5]]);
    trim(cream,51,52,11,9.8);
    for(const s of sides)line(cream,[s*10,10,-12.1],[s*15,17,-9.6],.85);
    for (let y=8; y<46; y+=7) oval(cream,0,y,-(y>16&&y<29 ? 12.8 : 13.33),.66,.66,.42,0,7);
    panel(cream,7.4,35,-12.8,6,6.5,1.3,.55,.04);
    panel(gold,7.4,35.3,-13.6,4.8,4.5,.5,.12,.04);
    line(knit,[5.6,35,-14],[9,36,-14],.62);
  });
  const straps=part(torso,'Canvas • straps',0,0,0,({panel,line})=>{
    for(const s of sides) {
      line(leather,[s*11,18,-11.3],[s*14,39,-12.1],1.95,1.25);
      line(leather,[s*13.78,37.5,-12.13],[s*14.6,46,-9.8],2.25,1.3);
      line(leather,[s*14.6,45,-10.44],[s*14,49.2,-5.5],2.25,1.25);
      line(leather,[s*14,49,-6],[s*13.85,49.25,4],2.25,1.25);
      line(leather,[s*13.85,49.25,3.4],[s*13,42,14],2.2,1.3);
      panel(gold,s*12.3,27,-13,4.5,2,1.1,.3,s*-.17);
      line(leather,[s*11,19,-11.8],[s*20.2,13,-5],1.8,1.2);
      line(leather,[s*20,13,-5],[s*20,11,6],1.8,1.2);
      line(leather,[s*20,11,5.5],[s*15,10,16],1.8,1.2);
    }
  });
  const pack=part(torso,'Satchel',0,42,13,({panel,line,oval})=>{
    panel(leather,0,-15,1.3,31,38,6,2.2);
    panel(canvas,0,-16.5,7,32.5,40,14.8,2.9,0,.45,16);
    panel(leather,0,-33.7,7,32.9,6.6,15.3,1.45,0,.5,16);
    panel(0x98502b,0,-6,13,32,13.7,6.6,2);
    panel(0xe6994a,0,-4.3,12.5,33.5,13.5,8.6,2.5);
    panel(0xa94c28,0,-24.1,14,26,13,6.3,1.75);
    panel(0xd67a3a,0,-23.8,14.6,25.3,12.6,6.1,1.75);
    panel(leather,0,-20.9,17.7,22.25,.92,.56,.15);
    panel(gold,8.7,-22.35,18.2,1.23,3.6,.7,.2,-.25);
    panel(cream,-1,-25.5,17.75,8.5,4.55,.48,.14);
    panel(0x386760,-1,-25.5,18.06,6.65,2.93,.32,.1);
    line(cream,[-3.35,-26.04,18.29],[-1.55,-24.8,18.29],.33);
    line(cream,[-1.75,-24.8,18.29],[.04,-26.04,18.29],.33);
    oval(gold,1.15,-25,18.31,.58,.58,.25,0,6);
    for (const s of sides) {
      line(leather,[s*5,2,4],[s*4.5,7.7,4],1.22);
      panel(leather,s*9,-6,16.9,3.5,14.8,1.5,.6);
      panel(gold,s*9,-9,17.5,4.5,3.1,1.7,.4);
      panel(leather,s*9,-9,18.4,2.6,1.3,.33,.15);
      oval(leather,s*9,-13,17,1.73,2,.79,0,8);
      oval(gold,s*9,-13,17.9,.63,.63,.41,0,7);
    }
    line(leather,[-5.6,7.7,4],[5.6,7.7,4],1.22);
    // Steel flask and side pocket.
    line(0xa7d1cc,[17,-24,7.2],[17,-9,7.2],3.6,3.6,10);
    line(0x294752,[17,-9.2,7.2],[17,-6.1,7.2],3,3,10);
    panel(0xa95227,16,-25,7.2,10.4,14.8,11.4,1.5);
    panel(leather,16,-18.4,7.2,10.6,1.8,11.6,.48);
    panel(0x99502e,-16,-23,7.2,8,16.2,11,1);
    panel(0xe2984e,-16,-17.2,7.2,8.65,6,11.3,1.12);
  });
  const head=part(torso,'Sunlit • face',0,56.74,0,({shape,oval,line})=>{
    shape(skin,[[0,6,6,0,-3],[2.3,10.3,10.5,0,-2],[7.9,14.3,13.4,0,-1],
      [13,15.4,14,0,-.4],[21,15.7,14.1],[27,14,13],[31,9,9]],.76,20);
    for (const s of sides) {
      oval(skin,s*15.1,10.5,0,2.45,3.85,2.8);
      oval(0xcc765d,s*16,10.35,-1.34,1.24,2.24,1.43,0,8);
      oval(0x352736,s*6.46,12.55,-13.95,1.48,2.3,.89,0,10);
      oval(0xfff5d8,s*6.46+.42,13.4,-14.73,.47,.48,.25,0,7);
      oval(0x492c30,s*6.55,17.15,-13.75,2.76,.54,.67,s*-.12);
      oval(0xe8896d,s*9.1,8.7,-12.58,1.77,.72,.59,s*.13);
      line(0x874437,[0,5.25,-14],[s*2,5.72,-13.98],.23,.24);
    }
    oval(0xe69a67,0,9.1,-14.33,.98,1.18,.76);
    // Shaped hairline, softly layered fringe and a small cowlick.
    shape(hair,[[0,15.5,15.3,0,.7],[0,17,16.4,0,.8],[0,17.35,16.9,0,1],
      [28.5,16.65,16.1,0,.55],[33.1,12.6,13.5,-.45,.25],
      [35.6,7.5,9,-1.4,-.65],[36.4,2.1,3,-1.9,-1]],.85,20,null,null,
      (p,a,k)=>{
        if(k<3){
          const h=3.65+16.8*smooth((.55-Math.cos(a))/.98)+.77*Math.sin(7*a);
          p.y=k===0?h:k===1?h+2.3:mix(h+2.3,28.5,.58);
        }
      });
    for(const s of sides) {
      oval(hair,s*14.6,17,-6.5,2.7,7,3.35,s*-.07);
      oval(0x393041,s*12.2,24.4,-9.35,4,6.65,4.7,s*.32);
    }
    oval(0x382c39,-6.7,24.8,-13.6,4.3,9.1,4.38,-.98);
    oval(hair,-.85,25.7,-13.8,4,8.7,4.1,-.93);
    oval(0x423342,7.8,24.5,-12.85,4.4,7.1,3.65,.59);
    oval(hair,-4.5,35.2,1.4,1.87,5.6,2.5,-1.16);
    oval(0x382d3a,-7.8,25.1,14.25,4.7,7.86,2.16,-.56);
    oval(0x372b38,-2,26.15,16.22,3.54,7.27,1.7,-.56);
    oval(0x372b38,7.7,26.34,13.73,5.03,7.34,2.22,.65);
  });
  const limbs=sides.map(s=>{
    const arm=part(torso,'Sleeve',s*21,43,0,({shape,trim})=>{
      shape(cream,[[-29,6,6.35],[-25,8.1,7.9],[-21,7.57,7.7],[-12,8.5,8.83],
        [-2,8.57,9],[3.5,7.2,7.4],[6,3.8,4]]);
      trim(0xdf9651,-13.25,-11.4,8.69,9.02);
      trim(0xdf9651,-10.1,-8.97,8.73,9.15);
    });
    const elbow=part(arm,'Cuff • '+s+' • '+coat,0,-25,0,({shape,trim,oval})=>{
      shape(cream,[[-22,5.5,5.5],[-18.5,7.05,7],[-14.3,6.6,7.4],[-8,7.93,8.1],
        [-4,7.58,7.8],[.1,7.8,7.8],[4.3,5,5]]);
      trim(knit,-24.5,-20,5.72,5.77);
      trim(cream,-23.5,-22.4,5.86,5.9);
      oval(skin,0,-28.25,-.45,4.12,6.42,4.93);
      oval(skin,-s*2.56,-27,-3.78,2.38,3.69,2.26,s*.32);
    });
    const thigh=part(hips,'Denim • leg',s*9.43,0,0,({shape})=>{
      shape(denim,[[-42,6.4,7],[-38,8.6,8.8],[-35,8.3,9],[-31,8.2,8.6],
        [-12,9.35,10.6],[-3,9.3,10.8],[3,8.7,10]],.8);
    });
    const shin=part(thigh,'Denim • cuff',0,-38.8,0,({shape,trim})=>{
      shape(denim,[[-31.5,6.4,6.9],[-27.75,7.96,7.8],[-23,7.1,7.9],
        [-12,8.57,8.57],[-5,8.2,8.1],[0,8.56,8.62],[4.65,6,6.2]],.84);
      trim(0x495574,-33,-29.32,7.78,7.95);
      trim(dark,-35.5,-32.9,5.8,5.9);
    });
    const foot=part(shin,'Trainers',0,-36.1,0,({shape,panel,line})=>{
      shape(0xab6942,[[-10,7.42,13,0,-4],[-8.9,7.87,14.1,0,-4.75]],.63,16);
      shape(cream,[[-9,7.9,14.1,0,-4.75],[-6.1,8,14.45,0,-5],[-5.5,7.9,14.35,0,-5]],.63,16);
      shape(0xe1cfb5,[[-5.7,7.72,14.25,0,-5],[-3.4,7.64,14.22,0,-5],
        [-1.9,7.4,12.9,0,-4.14],[2.1,6.93,9,0,-1.1],[4.8,6.4,7.1]],.68,16);
      shape(cream,[[-5.68,7.39,5.3,0,-14.4],[-3.66,7.35,5.51,0,-14.46],
        [-1.85,6.9,4.58,0,-14],[-1,4.8,3.23,0,-13.62]],.7,12);
      panel(dark,0,-2,8.65,10.7,6.4,1.57,.54);
      for(const t of sides) {
        line(dark,[t*7.59,-4.63,-6],[t*6.7,1.7,-1.9],1.02,1.05);
        line(dark,[t*7.42,-4.63,-1.6],[t*6.65,1.42,2.5],1.06,1.05);
      }
      for(let j=0;j<3;j++) line(cream,[-3.6,.5+j*1.3,-12.82+j*2.3],[3.6,.5+j*1.3,-12.82+j*2.3],.55);
    });
    return {s,arm,elbow,thigh,shin,foot};
  });

  const racket=part(limbs.find(j=>j.s===1).elbow,'Racket • white strings',0,-28,-1,({line})=>{
    line(0x302b30,[0,6,0],[0,-9,0],1.65);
    for(let i=0;i<6;i++)line(0xad6b48,[0,5-i*2.3,0],[0,4.7-i*2.3,0],1.72);
    line(0x315968,[0,-8,0],[0,-34.4,0],.58);
    const point=t=>[Math.sin(t)*11.4,-47.9+Math.cos(t)*14.62,0];
    for(let i=0;i<32;i++)line(i%16<4?0xf3cd61:0x128b88,point(i*TAU/32),point((i+1)*TAU/32),.84);
    for(let i=-7;i<=7;i++){
      const a=i/8,b=Math.sqrt(1-a*a);
      line(0xfff3df,[a*11.4,-47.9-14.62*b,0],[a*11.4,-47.9+14.62*b,0],.134,.134,4);
      line(0xfff3df,[-b*11.4,-47.9-14.62*a,0],[b*11.4,-47.9-14.62*a,0],.134,.134,4);
    }
  });
  // The pool is shared by runners, passengers and pedestrians. Keep the
  // accessories on their own joints and reuse their geometry across actors.
  const luggageGrip=new THREE.Vector3(),right=limbs[1];
  let luggage,phone,visor,watch;
  function prop(parent,key,x,y,z,design){
    const mesh=part(parent,key,x,y,z,design);mesh.castShadow=false;return mesh
  }
  function outfit(pose){
    const jog=pose.kind==='runner',travel=pose.prop==='case',read=pose.prop==='phone';
    if(jog&&!visor)visor=prop(head,'Running cap '+coat,0,0,0,({shape,oval,panel})=>{
      shape(coat,[[22.2,18.7,18.8],[26.5,18.84,19.5],[33,16,17],[37,11,12],[38.8,3,4]],.87,20);
      shape(cream,[[22.9,18.97,19.13],[23.86,19.02,19.24]],.85,20);
      oval(dark,0,22.5,-16.9,15.9,1.48,10.34);
      oval(coat,0,23,-17.1,15.89,1.44,10.23);
      oval(knit,0,38.8,0,2.3,1.4,2.3);
      panel(cream,0,27.4,-19.16,5.1,4.3,1.1,.38,.11)
    });
    if(visor)visor.visible=jog;
    if((jog||pose.gesture==='watch')&&!watch)watch=prop(limbs[0].elbow,'Watch',0,-22.65,0,({trim,panel})=>{
      trim(dark,-1.52,1.5,6.15,6.14);
      panel(0x596071,-5.9,0,0,1.55,4.47,4.64,.72);
      panel(0x88e4df,-6.66,0,0,.3,2.85,3.24)
    });
    if(watch)watch.visible=jog||pose.gesture==='watch';
    if(read&&!phone)phone=prop(right.elbow,'Phone',-3.55,-31,-2.7,({panel,oval})=>{
      panel(0x202437,0,0,0,8.1,15.8,1.48,.63);
      panel(0x88ced8,0,0,-.79,7.3,14.32,.28,.1);
      for(let j=0;j<3;j++)panel(cream,0,-4.5+3.4*j,-.96,5.62,1.72,.14);
      oval(dark,2.38,-5.4,.82,1.05,1.05,.35)
    });
    if(phone)phone.visible=read;
    if(travel&&!luggage)luggage=prop(root,'Cabin suitcase',0,0,0,({panel,oval,line})=>{
      const shell=0xaabfcd,trim=0x597089;
      panel(shell,0,28.8,8.4,34.6,50.2,21.2,3.7,0,.32,16);
      panel(trim,0,28.8,8.4,35.3,51.1,2.14,1);
      for(let j=-2;j<=2;j++)panel(0x839fb7,j*6.1,28.8,18.95,2.44,40,1.19,.48);
      for(const s of sides){
        line(0x95a8ad,[s*7.2,53,0],[s*7.2,79,0],.99);
        for(const z of [0,16])oval(dark,s*13.6,0,z,2.63,3.52,3.52,0,8);
        panel(trim,s*13.6,4.05,8.2,5.65,4.18,20.16,.78)
      }
      line(dark,[-8.7,79,0],[8.7,79,0],1.68);
      panel(gold,-9,42,19.88,8.6,5.4,.68,.3,.18);
      panel(0x136456,8,17,19.97,7.6,6.38,.61,.27,-.21)
    });
    if(luggage)luggage.visible=travel
  }
  const strokeFrame=new THREE.Euler(),strokeQ=new THREE.Quaternion();
  const meals=new Map();
  let tray=null,crank=0;
  function carry(code){
    if(tray)tray.visible=false;
    if(!code){tray=null;return}
    if(!meals.has(code))meals.set(code,mealProp(part,root,code));
    tray=meals.get(code);tray.visible=true;tray.castShadow=false;tray.receiveShadow=false
  }
  let time=0, phase=0, pace=0, air=0, wave=0, flight=0;
  function animate(dt,speed=0,airborne=false,waving=false,pose={}) {
    dt=Math.min(.1,Math.max(0,dt));
    time+=dt;
    flight=Number.isFinite(pose.wings)?pose.wings:mix(flight,pose.flying?1:0,1-Math.exp(-6*dt));
    if(pose.flying)speed=pose.glideSpeed??speed;
    pace=mix(pace,Math.max(0,speed),1-Math.exp(-16*dt));
    air=mix(air,airborne?1:0,1-Math.exp(-15*dt));
    wave=mix(wave,waving?1:0,1-Math.exp(-10*dt));
    const go=smooth(pace/1.25), run=smooth((pace-1.8)/4.7);
    const walk=go*(1-air)*(1-flight);
    const hz=.72+.52*go+.58*run+.17*clamp(pace/9);
    phase=(phase+dt*go*hz*(1-air*.86))%1;
    const stance=.55-.245*run, stride=Math.min(.29+.115*run, pace*stance/(2*hz));
    const beat=TAU*(phase-stance*.5);
    const bob=Math.cos(2*beat);
    const breathe=Math.sin(time*2.63);
    // Brake with the shoulders, extend both feet before contact and
    // compress the knees against planted ankles on the first ground frames.
    const flare=pose.flare||0,bank=pose.bank||0;
    const compression=Math.sin(Math.PI*(pose.settle||0)/.31);
    const hipY=.833-.092*compression+walk*mix(-.023+.014*bob,-.047-.042*bob,run);
    hips.position.y=hipY;
    hips.position.x=.016*Math.cos(beat)*walk;
    torso.position.y=.0035*breathe;
    torso.rotation.set(-.035-.22*run*walk-.115*air,Math.sin(beat)*walk*(.106+.09*run),
      -.025*Math.cos(beat)*walk+.014*Math.sin(time*1.5)+.04*wave);
    head.rotation.set(-.015-torso.rotation.x*.75+.015*walk*bob,.073*Math.sin(time*1.18)-torso.rotation.y*.5,
      -.45*torso.rotation.z+.016*breathe-.084*wave);
    pack.rotation.x=.028*(walk*bob-1)-.07*run*walk-.07*air;
    const fly=flight>.002,sit=!!pose.seated||pose.mode==='bike',bad=pose.mode==='shuttle';
    const ride=pose.mode==='bike',eat=pose.mode==='meal';
    carry(pose.tray);
    if(tray){
      tray.position.set(0,eat?.784:hipY+.194,eat?-.56:-.353);
      tray.rotation.set(0,0,0)
    }
    const kick=pose.kick?clamp(1-pose.kick/.52):0;
    const power=Math.sin(Math.PI*kick),stroke=pose.swing?clamp(1-pose.swing/.54):0;
    const hit=Math.sin(Math.PI*stroke);
    racket.visible=bad;
    outfit(pose);
    pack.visible=straps.visible=!sit&&!bad&&pose.mode!=='ball'&&pose.kind!=='runner'&&pose.prop!=='case';
    if(ride){
      crank=pose.crank??(crank+dt*speed*1.09)%TAU;
      hips.position.set(0,.989,.007);
      torso.rotation.set(-.277,0,.012*Math.sin(crank));
      head.rotation.set(.265+.009*breathe,.027*Math.cos(crank),0)
    }else if(sit){
      hips.position.set(0,pose.mode==='desk'?.546:eat?.561:.624,.023);
      torso.rotation.set(-.102-.018*breathe,.08*(pose.hand||0),0);
      head.rotation.set(-.2+.026*breathe,-.16*(pose.hand||0),.026*breathe);
    }else if(fly){
      hips.position.y=mix(hipY,.91+.042*breathe-.048*flare,flight);
      torso.rotation.x=mix(torso.rotation.x,mix(-.095-.54*go,.106,flare),flight);
      torso.rotation.z-=bank*flight;
      head.rotation.x=mix(head.rotation.x,mix(.143+.33*go,-.22,flare),flight);
      head.rotation.z+=.55*bank*flight;
    }else if(bad){
      torso.rotation.x=-.112+.176*hit;
      torso.rotation.y+=.222-.52*hit;
      head.rotation.x=.184;
    }else if(pose.keeper){
      hips.position.y-=.07;
      torso.rotation.z=.39*hit;
      torso.rotation.x=-.196;
    }else if(kick){
      torso.rotation.z=.156*power;
      torso.rotation.y=.2*power;
    }
    const expression=pose.gesture||'',strength=pose.emphasis||0;
    torso.rotation.x-=.166*compression;
    head.rotation.x+=.106*compression+(pose.nod||0);
    head.rotation.y+=pose.glance||0;
    for(const {s,arm,elbow,thigh,shin,foot} of limbs) {
      const t=(phase+(s<0 ? .5 : 0))%1;
      // Leg IK aims the ankle at a sliding contact point, then lifts it on recovery.
      const swing=clamp((t-stance)/(1-stance));
      const lift=Math.sin(Math.PI*swing);
      const forward=go*stride*(1-2*clamp(t/stance)+2*smooth(swing));
      const pitch=go*(.105*Math.cos(TAU*(t+.035))-(.26+.62*run)*lift*(1-swing));
      const ankle=.1+(.105+.174*run)*lift*lift*go + Math.max(.09*pitch,-.183*pitch);
      const down=hipY-ankle;
      const a=.388,b=.361, reach=Math.min(a+b-.00001,Math.hypot(forward,down));
      const upper=Math.atan2(forward,down)+Math.acos((a*a+reach*reach-b*b)/(2*a*reach));
      const lower=-Math.acos((reach*reach-a*a-b*b)/(2*a*b));
      thigh.rotation.x=mix(upper,s>0 ? .97 : .19,air);
      shin.rotation.x=mix(lower,s>0 ? -1.18 : -.85,air);
      foot.rotation.x=mix(pitch-upper-lower,s>0 ? -.1 : .14,air);
      foot.rotation.y=-.065*s;
      const waveArm=s<0?wave:0;
      const swingArm=s*Math.sin(beat)*walk*(.5+.42*run);
      arm.rotation.order='ZXY';
      arm.rotation.x=mix(swingArm-.11-.25*run+.035*breathe,s<0 ? .74 : -.28,air);
      arm.rotation.x=mix(arm.rotation.x,.34,waveArm);
      arm.rotation.z=s*mix(.158+.035*go+.51*air+.012*breathe,1.22,waveArm);
      elbow.rotation.x=mix(.22+.18*go+.66*run+.37*air,.31,waveArm);
      elbow.rotation.z=s*mix(.01,1.73+.36*Math.sin(12*time),waveArm);
      thigh.rotation.z=ride?s*.074:0;
      if(ride){
        const t=crank+(s<0?Math.PI:0),dz=.13+.144*Math.cos(t),dy=.989-(.428+.143*Math.sin(t));
        const r=Math.min(.7487,Math.hypot(dy,dz));
        const ux=Math.atan2(dz,dy)+Math.acos((a*a+r*r-b*b)/(2*a*r));
        const lx=-Math.acos((r*r-a*a-b*b)/(2*a*b));
        thigh.rotation.x=ux;shin.rotation.x=lx;foot.rotation.x=-lx-ux+.064*Math.cos(t);
        arm.rotation.x=.784;elbow.rotation.x=.802;arm.rotation.z=s*.123;elbow.rotation.z=s*.033;
      }else if(sit){
        const tap=pose.tap||0;
        const reach=(pose.hand||0)*.64;
        thigh.rotation.x=1.317;shin.rotation.x=-1.07;foot.rotation.x=-.247;
        arm.rotation.z=.025*s+reach;arm.rotation.x=(pose.mode==='desk'?.521:.273)+.051*tap;
        elbow.rotation.x=(pose.mode==='desk'?1.37:1.246)-.126*tap;elbow.rotation.z=-.05*s+reach*.42;
      }else if(fly){
        arm.rotation.x=mix(arm.rotation.x,.32+.165*go+.37*flare,flight);
        arm.rotation.z=mix(arm.rotation.z,s*(1.21+.21*go+.05*breathe-.26*flare)+bank*.39,flight);
        elbow.rotation.x=mix(elbow.rotation.x,.21+.26*flare,flight);
        elbow.rotation.z=mix(elbow.rotation.z,s*(.061+.062*breathe),flight);
        thigh.rotation.x=mix(upper,mix(-.22-.53*go+s*.118,.27+s*.135,flare),flight);
        shin.rotation.x=mix(lower,mix(-.52+s*.169,-.41-.085*s,flare),flight);
        foot.rotation.x=mix(foot.rotation.x,mix(-.19,.14-.05*s,flare),flight);
      }else if(pose.keeper){
        arm.rotation.z=s*(.774+.85*hit);elbow.rotation.x=.57;
        thigh.rotation.x=.425;shin.rotation.x=-.77;foot.rotation.x=.33;
      }else if(bad){
        if(s>0){
          arm.rotation.z=.484+hit*.373;arm.rotation.x=.283+hit*(1.69-stroke*1.14);
          elbow.rotation.x=1.094+hit*.155;elbow.rotation.z=.306-.54*hit;
          strokeFrame.set(2.68-hit*1.62,-.079+.576*hit,-.582+hit*.892,'ZXY');
          racket.quaternion.copy(torso.quaternion).multiply(arm.quaternion).multiply(elbow.quaternion).invert().multiply(strokeQ.setFromEuler(strokeFrame));
        }else{arm.rotation.z=-.392-.35*hit;elbow.rotation.x=.82-.42*hit}
      }else if(kick){
        if(s>0){
          thigh.rotation.x+=power*(kick<.26?-.512:1.423*Math.sin(Math.PI*(kick-.26)/.74));
          shin.rotation.x-=power*(kick<.35?.94:.085);
          foot.rotation.x-=.49*power;
        }
        arm.rotation.z+=s*.664*power;elbow.rotation.x+=.35*power;
      }
      if(compression){
        arm.rotation.z+=s*.41*compression;
        arm.rotation.x+=.28*compression;
        elbow.rotation.x+=.19*compression;
      }
      // A gesture only blends the involved joints. Feet continue following
      // the walking solver when a passerby talks or checks their watch.
      if(strength&&expression){
        const left=s<0;
        let reach,spread,bend,cross=0;
        if(expression==='stretch'){
          reach=.21;spread=2.84+.065*breathe;bend=.28;cross=.23;
        }else if(expression==='watch'&&left){
          reach=.81;spread=.17;bend=1.71;cross=-.84;
        }else if(expression==='point'&&!left){
          reach=1.54;spread=.32;bend=.15;cross=.13;
        }else if(expression==='talk'){
          reach=.44+.15*Math.sin(4.7*time+s);spread=.34;
          bend=1.16+.27*Math.sin(5.1*time+s);cross=-.26;
        }else if(expression==='salute'&&!left){
          reach=1.18;spread=.56;bend=1.98;cross=-.61;
        }else if(expression==='phone'&&!left){
          reach=.58;spread=.05;bend=1.83;cross=-.41;
        }
        if(reach!==undefined){
          arm.rotation.x=mix(arm.rotation.x,reach,strength);
          arm.rotation.z=mix(arm.rotation.z,s*spread,strength);
          elbow.rotation.x=mix(elbow.rotation.x,bend,strength);
          elbow.rotation.z=mix(elbow.rotation.z,s*cross,strength)
        }
      }
      if(pose.prop==='case'&&s>0){
        arm.rotation.x=-.36-.21*go;arm.rotation.z=.235;
        elbow.rotation.x=.115;elbow.rotation.z=0
      }
      if(tray){
        arm.rotation.z=s*.104;elbow.rotation.z=-s*.127;
        arm.rotation.x=eat?.675:.172;elbow.rotation.x=eat?.94:1.447;
      }
    }
    if(luggage?.visible){
      // Derive the handle endpoint from the palm after all gesture and gait
      // transforms. The front rollers keep contact even during a full turn.
      const grip=luggageGrip.set(0,-.286,-.005);
      for(const joint of [right.elbow,right.arm,torso,hips])grip.applyQuaternion(joint.quaternion).add(joint.position);
      const tilt=.131+.224*go,height=grip.y-.035;
      luggage.position.set(grip.x,.035,grip.z+height*Math.tan(tilt));
      luggage.rotation.x=-tilt;
      luggage.scale.y=height/(.79*Math.cos(tilt))
    }
  }
  animate(0);
  return {root,animate,get tray(){return tray},joints:{hips,torso,head,limbs,racket}};
}

// Legs occupy the player's real footprint. Only the forearms rotate with the
// view, with their own walking phase, a palm pose and independent fingers.
export function makeFirstPerson(T,scene,camera,coat) {
  const lower=makeAvatar(T,coat),part=libraries.get(T);
  const rig=new T.Group(),base=lower.root,{torso,limbs}=lower.joints;
  rig.name='近景 • 双手';base.name='近景 • 脚步';torso.visible=false;
  scene.add(base,rig);
  const skin=0xefaa79,cream=0xffedcc,accent=0xe7a64d,knit=new T.Color(coat).multiplyScalar(.51).getHex();
  const arms=limbs.map(({s})=>{
    const arm=part(rig,'Varsity wrist • '+coat+' / '+s,0,0,0,({shape,trim,line,panel,oval})=>{
      // Positive Y follows the forearm towards the fingertips.
      shape(cream,[[-39,8.6,8.6],[-23,8.1,8.4],[-16.3,7.57,7.36],[-15.1,7,7.21],[-14,7.22,7.31],[-10,6.41,6.23],[-8.9,6.58,6.38],[-8,6.25,6.1],[-6.3,5.4,5.1]],.93,18);
      shape(knit,[[-8,5.43,5.36],[-7,5.53,5.53],[-3,4.43,4.42],[-2.6,4.15,4.23]],.98,20);
      shape(cream,[[-6.1,5.41,5.41],[-5,5.09,5.09]],1,20);
      shape(accent,[[-4.5,4.96,4.96],[-4.08,4.83,4.83]],1,20);
      shape(skin,[[-4,3.59,3.02],[.2,3.33,2.52],[3.3,4.02,2.55],[6.2,4.38,2.37],[8.3,4.16,1.74],[9.3,3.76,1.27]],.75,18);
      oval(skin,-s*2.93,4.05,-.65,1.87,3.28,1.95,s*.49);
      line(skin,[-s*3.67,5.27,-1],[-s*5.53,8.1,-1.71],1.32,1.28,12);
      oval(skin,-s*5.5,8.48,-1.77,1.14,1.96,1.18,-s*.19);
      if(s<0){
        trim(0x3c4741,-2.66,-.22,3.77,3.22,1,18);
        panel(0xbd9b68,0,-1.36,3.45,3.34,3.49,1.12,.41);
        panel(0x1a3435,0,-1.36,4,3.02,3.16,.33,.2);
        for(let j=0;j<12;j++){
          const a=j*TAU/12;line(cream,[Math.sin(a)*1.22,Math.cos(a)*1.22-1.36,4.2],[Math.sin(a)*1.03,Math.cos(a)*1.03-1.36,4.2],.052)
        }
        line(cream,[0,-1.36,4.23],[-.61,-1.02,4.23],.105);line(accent,[0,-1.36,4.23],[.44,-.53,4.23],.076)
      }
    });
    const palm=part(arm,'Knuckles • '+s,0,8.15,.13,({shape,oval})=>{
      for(let i=0;i<4;i++){
        const L=[7.14,7.81,7.2,5.84][i],r=[1,1.04,.97,.84][i],x=s*(-3+i*2.01),q=i*.07-.1;
        const path=[[-.79,1,0],[.26,1,0],[.45*L,.94,-.15],[L*.55,.99,-.29],[L*.71,.91,-.65],[L*.91,.83,-1.35],[L,.57,-1.89],[L+.16,.21,-2]];
        shape(skin,path.map(([y,k,z])=>[y,k*r,k*r*1.07,x+q*y,z]),.84,10);
        oval(0xf4b88e,x+.83*q*L,.83*L,-.16,.61*r,.69,.14,-q);
      }
    });
    const racket=s===1?lower.joints.racket.clone():null;
    if(racket){rig.add(racket);racket.visible=false}
    return {s,arm,palm,racket}
  });
  for(const g of [rig,base])g.traverse(o=>{o.castShadow=false});
  let clock=0,phase=0,walk=0,greet=0;
  return {rig,base,show(on,p,dt,state){
    base.visible=rig.visible=on;if(!on)return;
    clock+=dt;
    const fly=p.wings||0,ride=p.mode==='bike',bad=p.mode==='shuttle',sit=!!state.desk;
    const speed=p.flying||sit||ride?0:p.speed||0;
    const contact=Math.sin(Math.PI*(p.settle||0)/.31),flare=p.flare||0;
    const reach=fly||sit||ride||bad||p.tray?1:(p.handReach??1);
    const damp=state.steady?.44:1;
    walk=mix(walk,smooth(speed/1.8),1-Math.exp(-15*dt));
    greet=mix(greet,p.wave>0&&!bad&&!ride?1:0,1-Math.exp(-12*dt));
    phase+=dt*(.98+.12*Math.min(8,speed))*TAU;
    // The eye leads the feet as the player bends to look down.
    const lead=(ride||p.tray?0:p.seated?.226:.35)*smooth((-p.pitch-.3)/1.08);
    base.position.set(p.x+lead*Math.sin(p.yaw),p.y,p.z+lead*Math.cos(p.yaw));base.rotation.y=(ride||p.tray)?p.dir:p.yaw;
    lower.animate(dt,ride?p.speed:speed,p.air>.06,false,p);
    if(fly)for(const {s,thigh,shin,foot} of limbs){
      thigh.rotation.x+=(.73+.35*s+.043*Math.sin(clock*2+s))*fly*(1-flare);
      shin.rotation.x+=.29*fly*(1-flare);foot.rotation.x+=.31*fly*(1-flare)
    }
    const f=Math.tan(camera.fov*Math.PI/360),aspect=camera.aspect;
    const look=smooth((-p.pitch-.47)/.94),width=Math.min(1.68,aspect);
    const breath=.0033*damp*Math.sin(2.1*clock);
    const carry=!!lower.tray,sitting=p.mode==='meal';
    rig.position.copy(camera.position);rig.quaternion.copy(camera.quaternion);
    if(ride||sitting){
      rig.position.set(p.x,p.y,p.z);rig.rotation.set(0,p.dir,0)
    }else if(carry){
      const fed=lower.tray,range=.588;
      const half=Math.min(1,Math.max(.57,width*f*range*3.34));
      fed.position.set(0,-f*range*.821,-range);
      fed.position.applyQuaternion(camera.quaternion).add(camera.position).sub(base.position).applyAxisAngle(T.Object3D.DEFAULT_UP,-base.rotation.y);
      fed.quaternion.copy(base.quaternion).invert().multiply(camera.quaternion);fed.rotateX(.30);
      fed.scale.setScalar(half)
    }
    if(sitting&&carry)lower.tray.scale.setScalar(1);
    for(const {s,arm,palm,racket} of arms){
      const wave=s<0?greet:0,step=walk*Math.sin(phase)*s*damp;
      const hit=bad&&s>0&&p.swing?Math.sin(Math.PI*clamp(1-p.swing/.54)):0;
      // Let the hands settle below the gaze, with the leading arm rising
      // a little more than the other. Reach and flight have their own pose.
      const rest=(1-fly)*(1-wave)*(bad||ride||sit||carry?0:1);
      const lift=rest*(.205-.097*walk-.042*step+s*.027);
      const depth=(.445+.019*step+.042*fly+.029*wave+(sit?.039:0))*reach;
      const spread=.754+.176*look+.072*fly-.108*wave-.038*step+.04*(1-reach);
      const inset=width<.85?.018:0;
      const x=s*(width*f*depth*spread+inset)-.09*hit;
      const cushion=.072*flare+.026*contact+s*.22*(p.bank||0);
      const y=-depth*f*(.893+lift+.125*look-.089*fly-.605*wave-.042*step-.12*hit-cushion)-.12*(1-reach)+breath+.004*step;
      arm.position.set(x,y,-depth);
      arm.rotation.set(-1.30-.21*rest+.18*step+.32*fly+.83*wave+.364*hit-.26*flare,
        s*(.306+.045*step-.295*fly+.082*rest)+.32*wave*Math.sin(12*clock),-s*(.89-.213*rest-.54*fly-.64*wave+.22*flare),'YXZ');
      palm.rotation.x=-.67+.53*fly+.64*wave-.14*step-.23*flare-(bad&&s>0?.8:0);
      arm.scale.setScalar(Math.max(.57,Math.min(1,width*1.46))*reach*Math.min(1,f/.60));
      if(ride){
        arm.position.set(s*.255,1.121,-.419);arm.rotation.set(-1.99,-s*.062,-s*.118,'YXZ');
        arm.scale.setScalar(.93);palm.rotation.x=-.98
      }else if(sitting){
        arm.position.set(s*.246,.821,-.31);arm.rotation.set(-1.52,s*.184,-s*.24,'YXZ');
        arm.scale.setScalar(.95);palm.rotation.x=-.43
      }else if(carry){
        const k=lower.tray.scale.x;
        arm.position.set(.215*k*s,-f*.482-.041*k,-.489);
        arm.rotation.set(-1.62,s*.144,-s*1.02,'YXZ');arm.scale.setScalar(k*.9);palm.rotation.x=.13
      }
      if(racket){
        racket.visible=bad;
        racket.position.set(x-.019,y+.014,-depth-.083);
        racket.rotation.set(2.24-.64*hit,-.26,-.22-.81*hit,'YXZ')
      }
    }
  }};
}
