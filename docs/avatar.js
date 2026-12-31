// A small articulated student. Distances in the profile tables are centimetres.
// Parts are batched once per joint. Subsequent players share the meshes' buffers.
const libraries = new WeakMap();
const TAU = Math.PI * 2;
const clamp = x => Math.min(1, Math.max(0, x));
const mix = (a,b,t) => a + (b-a)*t;
const smooth = t => (t=clamp(t), t*t*(3-2*t));

export function makeLibrary(T) {
  const geometries = new Map();
  const cloth = new T.MeshStandardMaterial({vertexColors:true, roughness:.87});
  const unit = new T.Vector3(0,1,0);
  const point = new T.Vector3();
  const colors = new Map();
  return function part(parent, id, x, y, z, build) {
    let geometry = geometries.get(id);
    if (!geometry) {
      const xyz=[], rgb=[], indices=[], lids=[];
      // The eye openings share one position target per head. Its influence
      // can be different for each pedestrian while geometry stays shared.
      function lidRange(begin,close){
        for(let i=begin;i<xyz.length;i+=3)lids.push([i,close(xyz[i]*100,xyz[i+1]*100,xyz[i+2]*100)]);
      }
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
            const tint=warp?.(point,a,j);
            if (rotation) point.applyQuaternion(rotation);
            if (origin) point.add(origin);
            xyz.push(point.x*.01, point.y*.01, point.z*.01);
            if(Array.isArray(tint))rgb.push(color.r*tint[0],color.g*tint[1],color.b*tint[2]);
            else rgb.push(color.r,color.g,color.b);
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
            rgb.push(rgb[j],rgb[j+1],rgb[j+2]);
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
      // Open parametric patches for eyelids, seams, hair and sail panels.
      // u increases left to right, v bottom to top, front points down -Z.
      function patch(col,nu,nv,pointAt,reverse=false) {
        let color=colors.get(col);
        if(!color)colors.set(col,color=new T.Color(col));
        const off=xyz.length/3;
        for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
          const [x,y,z,k=1,g=k,b=k]=pointAt(i/nu,j/nv);
          xyz.push(x*.01,y*.01,z*.01);rgb.push(color.r*k,color.g*g,color.b*b);
          if(i&&j){
            const q=off+j*(nu+1)+i, a=q-nu-2;
            if(reverse)indices.push(a,a+1,q,a,q,q-1);
            else indices.push(a,q,a+1,a,q-1,q);
          }
        }
      }
      build({shape,trim,panel,oval,line,patch,mark:()=>xyz.length,lidRange});
      geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      if(lids.length){
        const shut=geometry.attributes.position.clone();
        for(const [i,[x,y,z]] of lids)shut.setXYZ(i/3,x*.01,y*.01,z*.01);
        shut.name='Blink';geometry.morphAttributes.position=[shut];
      }
      geometry.computeBoundingSphere();
      geometry.name=id;
      geometries.set(id,geometry);
    }
    const mesh=new T.Mesh(geometry,cloth);
    mesh.name=id;
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    mesh.position.set(x*.01,y*.01,z*.01);
    parent?.add(mesh);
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

const PORTRAITS=[
  {skin:0xd7a07d,hair:0x282427,glint:0x433936,lip:0xad6860,brow:0x493530},
  {skin:0xe2ae8b,hair:0x382827,glint:0x604739,lip:0xb55b58,brow:0x573936},
  {skin:0xc08967,hair:0x211f20,glint:0x403536,lip:0x934c42,brow:0x372526},
  {skin:0xe6b899,hair:0x422e27,glint:0x69483c,lip:0xb45956,brow:0x5c3e36}
];

// Centimetres measured up from the chin. The nose, lids and lips share
// the same face surface so the profile holds up from oblique angles.
function portrait(look,{shape,patch,oval,line,mark,lidRange},distant=false){
  const {skin,hair,glint,lip,brow}=PORTRAITS[look];
  const fine=look%2, jaw=[1.046,.914,1.081,.935][look],width=[1,.96,.988,.943][look];
  const skull=[
    [-.1,1.37,1.88,-6.44],[.34,2.61,3.76,-5.09],[1.17,3.76,5.28,-3.63],
    [2.22,5.11,6.34,-2.36],[3.56,5.86,7.08,-1.62],[4.93,6.23,7.8,-.77],
    [6.61,6.81,8.53,.35],[8.31,7.35,9.26,1.13],[10.26,7.4,9.63,1.63],
    [11.9,7.27,9.84,1.56],[13.24,7.34,9.88,1.42],[15.4,7.43,9.53,1.45],
    [17.1,7.09,8.98,1.69],[19,6.12,7.53,1.7],[20.78,4.73,5.51,1.81],
    [21.97,2.37,3.1,1.77],[22.27,.38,.47,1.74]
  ].map(([y,x,z,c])=>[y,x*mix(jaw,width,smooth((y-2)/6)),z,c]);
  function profile(y){
    let j=1;
    while(j<skull.length-1&&skull[j][0]<y)j++;
    const a=skull[j-1],b=skull[j],f=clamp((y-a[0])/(b[0]-a[0]));
    return [mix(a[1],b[1],f),mix(a[2],b[2],f),mix(a[3],b[3],f)]
  }
  const bump=(x,y,a,b)=>Math.exp(-((x/a)**2+(y/b)**2));
  const eyeX=3.135*width,eyeY=10.25+fine*.21;
  function face(x,y){
    const [rx,rz,c]=profile(y),a=Math.abs(x),side=clamp(1-(a/rx)**2.35);
    const browRidge=bump(a-eyeX,y-eyeY-1.6,2.28,.84);
    const socket=bump(a-eyeX,y-eyeY,1.95,1.11);
    const cheek=bump(a-4.15,y-8.24,2.11,1.5);
    const bridge=bump(x,y-9.08,1.16,2.47);
    const chin=bump(x,y-1.17,2,.95),lips=bump(x,y-4.02,2.57,1.43);
    const tip=bump(x,y-7.13,1.044,.773),ala=bump(a-1,y-6.78,.57,.63);
    const philtrum=bump(x,y-5.36,.28,1.04)-.54*bump(a-.36,y-5.34,.25,.96);
    const dimple=bump(a-2.29,y-4.05,.78,.45);
    const fold=bump(a-1.79-.45*(5.81-y),y-5.03,.396,1.5);
    return c-rz*side**.45+Math.sqrt(side)*(.47*socket-.33*browRidge-.379*cheek-
      (1.44-.221*fine)*bridge-(1.67-.196*fine)*tip-.78*ala-.309*chin-.504*lips+
      .089*philtrum+.13*dimple+.062*fold+.142*bump(x,y-2.962,1.54,.526));
  }
  const levels=[-.1,.34,1.15,1.8,2.27,3,3.4,3.95,4.46,4.97,5.53,5.98,6.24,6.54,6.8,7.12,7.42,7.81,8.33,8.92,9.42,9.91,10.43,10.96,11.45,11.9,12.57,13.3,14.27,15.46,17.1,19,20.8,21.97,22.27];
  const rows=(distant?levels.filter((_,i)=>i%3===0||i===levels.length-1):levels).map(y=>{const [x,z,c]=profile(y);return [y,x,z,0,c]});
  shape(skin,rows,1,distant?20:88,null,null,(pt,t)=>{
    const a=Math.abs(pt.x),y=pt.y,front=Math.cos(t)<0;
    if(front)pt.z=face(pt.x,y);
    // Lift the underside of the mandible into the angle below the ears.
    const rear=clamp((pt.z+8.14)/13.6);
    pt.y+=rear**1.44*3.21*(1-smooth((y-1.1)/5.25));
    const red=front?bump(a-4.17,y-7.7,2.19,1.46)+.45*bump(a,y-7.01,1.32,.95):0;
    const under=front?bump(a-eyeX,y-eyeY+.46,2.16,1.04):0;
    const cheek=front?bump(a-4.75,y-8,1.963,1.44):0;
    const socket=front?bump(a-eyeX,y-eyeY-.672,1.874,.546):0;
    const wing=front?bump(a-1.038,y-6.53,.592,.42):0;
    const soul=front?bump(a,y-3.112,1.88,.47):0;
    const temples=front?bump(a-6,y-13.22,1.71,4.65):0;
    const whisker=(look===2?.235:look===0?.092:.025)*(1-smooth((y-2.335)/4.6));
    const shade=1-.202*under-.212*socket-.19*wing-.124*soul-.125*temples-whisker+
      (front?.035*Math.sin(43*pt.x+11*y)*Math.sin(pt.x*31-21*y):0);
    return [shade+.037*red-.063*whisker,shade-.121*red-.07*wing,shade-.078*red+.034*under+.052*whisker+.025*cheek];
  });
  for(const s of [-1,1]){
    if(distant){
      oval(skin,s*7.13*width,8.75,1.31,1.03,3.11,1.53,-s*.178,7);
      oval(brow,s*eyeX,eyeY,face(eyeX,eyeY)-.25,1.15,.376,.43,-s*.075,6);
      line(brow,[s*1.67,11.46,face(1.67,11.46)-.18],[s*4.43,11.953,face(4.43,11.953)-.178],.251,.17,5);
      if(look===2)line(brow,[s*1.14,10.63,-9.67],[s*5.68,10.7,-9.12],.129,.13,5);
      continue
    }
    oval(skin,s*7.2*width,8.75,1.31,1.1,3.2,1.67,-s*.178,13);
    oval(0xad6552,s*7.956*width,8.93,.72,.439,2.15,1.07,-s*.164,10);
    oval(skin,s*7.85*width,8.53,.17,.465,1.42,.83,-s*.18,10);
    if(fine)oval(0xc6aa69,s*7.35*width,6.23,.33,.33,.43,.38,0,9);
    const nostrilX=s*.79;
    oval(0x7b4334,nostrilX,6.512,face(nostrilX,6.512)-.012,.41,.136,.17,-s*.21,10);
    function lid(u){
      const d=u*2-1,x=s*(eyeX+d*1.493),t=Math.max(0,Math.sin(u*Math.PI))**.767;
      const cy=eyeY+.106*d-.034*d*d,bottom=cy-t*(.384+fine*.057+.067*d),top=cy+t*(.483+.065*fine-.079*d);
      return {x,cy,t,bottom,top}
    }
    const eyeZ=(x,y)=>face(x,y)-.108-.265*bump(Math.abs(x)-eyeX,y-eyeY,1.27,.71);
    const first=mark();
    patch(0xd8ccc2,18,5,(u,v)=>{
      const {x,bottom,top}=lid(u),y=mix(bottom,top,v);
      return [x,y,eyeZ(x,y),.89-.377*v**3-.21*Math.abs(2*u-1)**3];
    },s<0);
    const iris=.568+.024*fine;
    for(const [r,c,k] of [[iris,0x241b1b,.055],[iris*.82,0x563b2b,.075],[iris*.518,0x151313,.094]]){
      patch(c,13,6,(u,v)=>{
        const dx=(2*u-1)*r,dy=Math.sqrt(Math.max(0,r*r-dx*dx)),x=s*eyeX+dx;
        const {bottom,top}=lid(.5+s*dx/2.986),cy=eyeY+.047;
        const y=mix(Math.max(bottom,cy-dy),Math.min(top,cy+dy),v);
        return [x,y,eyeZ(x,y)-k,.78+.51*(1-v)+.061*Math.sin(62*u+4*v)]
      });
    }
    const hx=s*eyeX+.132,hy=eyeY+.233;
    oval(0xfff2cd,hx,hy,eyeZ(hx,hy)-.11,.084,.076,.038,0,7);
    for(const j of [-1,1]){
      patch(j===1?brow:0xb77c66,19,2,(u,v)=>{
        const {x,t,bottom,top}=lid(u),h=j===1?.109+fine*.033:.073;
        const y=(j<0?bottom:top)+h*t*v*Math.sign(j);
        return [x,y,eyeZ(x,y)-.092-(1-v)*.035];
      },s*j<0);
    }
    lidRange(first,(x,y,z)=>{
      const {bottom}=lid(clamp(.5+(s*x-eyeX)/2.986));
      return [x,bottom+(y-bottom)*.084,face(x,bottom)-.131-.088*(eyeZ(x,y)-z)];
    });
    // A thin curved fold and short, tapered hairs soften the eyebrow margin.
    patch(0xb17c65,22,2,(u,v)=>{
      const {x,t,top}=lid(u),y=top+t*(.287+.043*v+.046*fine);
      return [x,y,face(x,y)-.065,.97-.146*t]
    },s<0);
    const browY=u=>eyeY+1.134+.215*fine+.403*Math.sin(2.86*u)-.28*u**4;
    const browW=u=>(.22+Math.sin(u*Math.PI)*.35)*(1-u**3)*(.96-.165*fine);
    patch(brow,24,4,(u,v)=>{
      const x=s*(1.116+4.735*u),y=browY(u)+browW(u)*v;
      return [x,y,face(x,y)-.086,1.06+.47*Math.cos(6.28*v)+.55*u**3]
    },s<0);
    for(let i=0;i<37;i++){
      const a=i/39+.011*Math.sin(i*2.336),len=.014+.083*a;
      patch(i%3===2?glint:brow,1,3,(u,v)=>{
        const k=a+v*len,x=s*(1.108+k*4.684+(.06*u-.03)*(1-v*.81));
        const y=browY(k)+browW(k)*(.141+v*.9+.17*Math.cos(i*7.6))+.107*v-.094;
        return [x,y,face(x,y)-.115,1+.21*v]
      },s<0);
    }
  }
  if(distant){
    oval(lip,0,3.99,face(0,4)-.164,2.331,.39,.36,0,7);
    hairStyle(look,{shape,oval,patch,line},profile,face,true);return
  }
  const mouthWidth=2.416-.127*fine;
  for(const j of [-1,0,1]){
    patch(j===0?0x703c35:lip,22,4,(u,v)=>{
      const d=2*u-1,x=d*mouthWidth,k=1-d*d;
      const y0=3.963+.148*d*d-.044*Math.sin(2*Math.PI*Math.abs(d))+.034*d;
      const y=y0+k*(j===0?(v-.5)*.093:j<0?-(.456+.091*fine)*(1-v):(.334+.134*Math.sin(4*Math.abs(d)))*v);
      return [x,y,face(x,y)-.057-k*(j===0?.236:.178+.146*Math.sin(Math.PI*v)),j===1?.831+.335*v:j===-1?1.09+.18*Math.sin(v*Math.PI):1.17];
    })
  }
  hairStyle(look,{shape,oval,patch,line},profile,face);
  if(look===2)for(const s of [-1,1]){
    const P=a=>[s*(3.31+2.56*Math.cos(a)),10.21+1.924*Math.sin(a),-9.76+.483*Math.cos(a)];
    for(let i=0;i<26;i++)line(0x3a3935,P(i*TAU/26),P((i+1)*TAU/26),.094,.094,5);
    line(0x625848,P(0),[s*7.18,10.79,.91],.118);
    line(0x6f6653,P(2.86),[0,11,-9.99],.105)
  }
}

function hairStyle(look,{shape,oval,patch,line},profile,face,distant=false){
  const {hair,glint}=PORTRAITS[look];
  const tie=look===1,bob=look===3,short=look===2;
  // A single closed scalp plus overlapping swept sections. The hairline
  // follows the temples and dips behind the ears.
  function scalp(t,v){
    const f=-Math.cos(t),a=Math.sin(t),fringe=smooth((f-.41)/.5);
    const base=mix(5.74,11.68,smooth((f+.5)/.78));
    const cut=base+fringe*(5.09+.52*Math.sin(t*4)-.26*Math.cos(t*6))+
       (tie?1.21:short?.38:0)*fringe+(bob?-8.3*(1-fringe):0);
    const h=mix(cut,22.29,v),[x,z,c]=profile(Math.max(bob?12:7.9,h));
    const height=short?.98:tie?1.035:bob?1.16:1.65;
    const volume=(short?.55:tie?.76:bob?1.74:1.22)*(.36+.64*smooth(v*6));
    const rim=(bob?1:smooth(1-v)*.69+.31);
    const rx=(x+volume*(1-.62*v**7))*a;
    const front=f>0?face(a*x,Math.max(h,bob?12:7.9)):c-z*f;
    return [rx+v*v*(tie?0:.83),h+height*(v**1.6)-.27*(1-v)*Math.sin(t*5),
      front-f*volume*1.24*rim-(tie?0:.77)*fringe*Math.sin(v*Math.PI)]
  }
  const n=distant?20:68,count=distant?8:19;
  shape(hair,Array.from({length:count},(_,i)=>[i,1,1]),1,n,null,null,(pt,t,i)=>{
    pt.set(...scalp(t,i/(count-1)));
    const k=.84+.166*Math.sin(14*t+i*.142)+.053*Math.cos(4*t);
    return [k,k,k]
  });
  if(!distant){
    // Overlapping tapered locks follow a side part. Pigment changes with
    // the arc rather than the section number, so the silhouette stays soft.
    const part=[3.635,3.224,3.657,3.061][look];
    for(let i=0;i<53;i++){
      const a=(i+.33+.12*Math.sin(i*31))/53*TAU,s=a<part?-1:1;
      const distance=Math.min(1,Math.abs(a-part)*2.3),front=Math.max(0,-Math.cos(a));
      const sweep=short?.23:tie?.255:bob?.179:.346;
      const len=.66+.32*Math.cos(i*5.73)+.17*Math.sin(i*12.21);
      const tip=(short?.253:tie?.222:bob?1.046:1.525)*(.33+.67*front)*len;
      const gap=.14+.044*Math.sin(9.26*i);
      function strand(u,v,fly){
        const curl=(u-.5)*gap*(.38+.635*Math.sin(Math.PI*v));
        const t=a+curl+s*sweep*front*(1-v)**1.3*distance+
          (bob?.064:.042)*Math.sin(4.7*v+i*2.212)*(1-v);
        const [x,y,z]=scalp(t,v*.991),k=Math.sin(u*Math.PI);
        const height=(.134+.228*k)*(.147+.84*Math.max(0,Math.sin(Math.PI*v))**.65)+fly;
        const end=tip*(.382+.63*k+.231*(u-.4)),cut=1-v;
        const lit=.57+.411*k+.106*v+.145*Math.cos(19*u+i*5.72)+.193*Math.sin(i*4.31)+
          .329*Math.exp(-(((v-.385-.165*Math.sin(i/5))/.165)**2));
        return [x+Math.sin(t)*height+s*.276*front*end*cut**3,
          y+.65*height-end*cut**5,z+Math.cos(t)*(height+.027),lit]
      }
      patch(hair,5,9,(u,v)=>strand(u,v,0),true);
      if(front>.1||i%3===0){
        patch(i%4===2?hair:glint,1,9,(u,v)=>{
          const [x,y,z,k]=strand(.352+.076*u+.156*Math.cos(i*33),v*.765,.038);
          return [x,y-.336*(1-v)**5,z,k*(.565+.185*Math.sin(v*5.13))]
        },true)
      }
    }
    // Short hairs taper in front of the ears.
    if(!bob)for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const q=i*.082;
        line(hair,[s*(6.926+q),13.243,-3.91+q],[s*(6.71+q),9.51+.28*Math.sin(5*i),-3.273+q],.137,.038,5)
      }
    }
  }
  if(tie){
    oval(hair,0,16.43,11.31,3.61,3.21,3.11,.03,15);
    oval(0x77664c,0,15.96,13.09,2.01,2.22,1.87);
    shape(hair,[[-4.4,.57,.69,1.94,16.87],[-1.21,2.09,1.83,1.32,16.61],[1.41,2.91,2.5,.82,15.66],
      [7.25,3.13,3.25,-.41,15.91],[11,3.15,3.06,-.78,16.19],
      [14.3,2.83,2.42,0,15.88],[16.18,1.83,1.65,0,14.36],[17.36,.95,.97,0,13.88]],.88,16);
    for(const s of [-1,1])line(hair,[s*6.49,13.8,-3.38],[s*6.32,7.85,-3.22],.163,.16)
  }
}

// Twin fan-shaped wings sewn in six gores, hinged on the pack.
// The leading spar and both fabric faces use exactly the same panel curves.
function foldWing(side,{patch,line,oval}){
  const shade=[0x143c44,0x276b68,0x378579,0x377872,0x245e61,0x163f4c];
  function fabric(u,v){
    const edge=Math.sin(Math.PI*u),rib=Math.sin(u*6*Math.PI)**2;
    const chord=10+60*(1-u**2)+32*edge;
    const lift=13+49*u**1.48+13*edge;
    const billow=Math.sin(Math.PI*v)*(6*edge+2.8*rib);
    return [side*(3+u*174-9*v-7*Math.sin(v*Math.PI)*u),
      lift+billow-(11+12*edge)*v,
      -32+u*u*62+9*edge+v*(chord-8*rib)]
  }
  function strip(c,a,b,v0,v1,nv){
    for(const under of [false,true]){
      patch(c,4,nv,(i,j)=>{
        const u=mix(a,b,i),v=mix(v0,v1,j),[x,y,z]=fabric(u,v);
        return [x,y,z,(under?.82:1)*(.935+.12*Math.sin(i*Math.PI))];
      },under!==(side<0))
    }
  }
  for(let i=0;i<6;i++){
    const a=i/6,b=(i+1)/6;
    for(const [c,v0,v1,div] of [[0x17363c,0,.043,1],[0xe6bc72,.043,.062,1],[shade[i],.062,.78,5],
      [0xf1dcab,.78,.86,2],[0xc38b4d,.86,.9,1],[0x16404a,.9,1,1]]){
      strip(c,a,b,v0,v1,div)
    }
    const hem=(a+b)/2;
    for(let j=0;j<4;j++)line(0xb1945a,fabric(a+j/24,0),fabric(a+(j+1)/24,0),1.21,1.12,6);
    for(let j=0;j<6;j++)line(0xcfaa6b,fabric(a,j/6),fabric(a,(j+1)/6),.572,.612,5);
    if(i>0&&i<5)patch(0xf4d48e,4,5,(x,y)=>{
      const [a,b,c]=fabric(hem+(x-.5)*.066*Math.sin(Math.PI*y),.38+.347*y);
      return [a,b+.53,c+.22]
    },side<0)
  }
  line(0x67492a,[0,-3,0],fabric(.008,0),1.72);
  line(0xdbc493,[side*3,-8,.9],fabric(.5,0),.35);
  line(0xdbc493,[side*3,-8,.9],fabric(.8333,.82),.324);
  oval(0xb1945a,side*3,-4,0,2.28,4.04,2.13)
}

export function makeAvatar(THREE, color=0x176362, look=0) {
  look=(look|0)&3;
  let part=libraries.get(THREE);
  if (!part) libraries.set(THREE,part=makeLibrary(THREE));
  const root=new THREE.Group();
  root.name='Campus explorer';
  const coat=new THREE.Color(color).lerp(new THREE.Color(0x434540),.22).getHex();
  const knit=new THREE.Color(coat).multiplyScalar(.59).getHex();
  const cream=0xe9e4d8,gold=0xba9e65,{skin}=PORTRAITS[look];
  const denim=0x38404a,dark=0x292f36,leather=0x423b34,canvas=0x776955;
  const sides=[-1,1];
  const hips=part(root,'Denim • waist',0,83.3,0,({shape})=>{
    shape(denim,[[-6,14.38,9.76],[-4,16.96,10.98],[2,17.2,11.62],[9,15.83,10.23]],.74,16);
  });
  const torso=part(hips,'Shell • '+coat+' • '+look,0,0,0,({shape,trim,panel,line})=>{
    const nk=look%2?.887:1;
    shape(skin,[[51,7.3,6.6,0,.49],[57.1,5.78*nk,5.71],[60,5.14*nk,5.34,0,-.305],[63.78,4.841*nk,5.13,0,-.739],[68.23,5.043*nk,5.43,0,-1.1],[71.42,5.79*nk,6.37,0,-1.44]],.971,29,null,null,(p,t)=>{
      const ridge=Math.exp(-((Math.abs(p.x)-1.45-(p.y-57)*.252)**2)/.495);
      const k=.93-.252*smooth((p.y-60)/5)-.13*(1-smooth((p.y-56)/6))-.043*Math.cos(3*t);
      if(p.z<0)p.z-=.216*ridge;
      return [k,k-.031,k-.013]
    });
    const chest=[[-1.87,17.94,11.86],[-.8,18.01,11.92],[3,18.63,12.22],[4.23,18.88,12.24],
      [5.4,18.13,12.13],[9,18.36,11.93],[15.68,17.85,11.36],[17.56,17.49,11.52],[18.81,17.86,11.67],
      [22.38,17.34,11.13],[27.16,17.86,11.76],[31.83,18.66,12.36],[36.98,19.31,12.74],
      [42.1,19.93,12.77],[45,20.13,12.72],[50.5,21.493,11.43],[54.42,18.63,10.31],
      [56.27,15.89,9.8],[58.44,9.13,7.78]];
    shape(coat,chest,.79,28,null,null,(p,t,j)=>{
      const k=Math.sin(t*7+j*.37)+.66*Math.cos(t*13+j*.5),depth=j<10?.494:.212;
      const side=Math.abs(Math.sin(t)),under=.66+.26*Math.sin(t);
      const crease=Math.cos(p.y*.81+3.944*Math.cos(t+.29)+.13*p.x)*(.33+.67*side);
      const pull=Math.max(0,1-Math.abs(19-p.y)/19);
      p.z+=crease*.642*pull*Math.cos(t);p.x+=.357*crease*pull*Math.sin(t);
      if(look%2)p.x*=1-.046*pull;
      p.z+=depth*k*Math.abs(Math.sin(t))-.6*smooth((p.y-31)/21);
      p.x+=depth*k*.59;
      if(j<16)p.y+=Math.sin(3*t+.68*j)*.54;
      const shade=1+.045*k-.12*(j===4||j===7)-.018*Math.sin(j)+.173*pull*crease-.09*under*side;
      return [shade,shade,shade]
    });
    trim(knit,-2.47,1.26,18.72,12.55,.76,24);
    shape(cream,[[52,8.21,8.03,0,-.37],[57.6,7.94,7.86,0,-.42],[59.23,6.42,6.56,0,-.67]],.94,20);
    shape(knit,[[54.84,10.98,9.31],[57.14,10.65,9.1],[61.54,9.64,8.71]],.82,28,null,null,(p,t,j)=>{
      if(Math.cos(t)<0)p.y-=Math.exp(-((p.x/4)**2))*[1.86,3,7.64][j];
    });
    const zip=chest.map(([y,x,z])=>[0,y,-z-.105-.6*smooth((y-31)/21)]);
    for(let j=1;j<zip.length-1;j++){
      const a=zip[j-1],b=zip[j];
      line(knit,a,b,.354,.354,6);line(0x9b9989,[0,a[1],a[2]-.325],[0,b[1],b[2]-.325],.071,.071,5)
    }
    panel(0xb0aca1,0,54,-11.33,.91,2.86,.48,.165,.054);
    for(const s of sides){
      line(knit,[s*8.47,7,-11.61],[s*13.36,18.76,-8.98],.546);
      line(0xb3b3a6,[s*8.5,7.1,-12.04],[s*13.35,18.67,-9.42],.101);
      panel(0xb6b19d,s*13.32,17.65,-9.77,.68,1.71,.33,.1,-s*.35);
      line(knit,[s*.22,54,-11.18],[s*6.72,60.37,-7.73],.37)
    }
    // Embroidered two-leaf school pin.
    line(cream,[5.31,41.14,-13],[7.02,43.27,-12.65],.195);
    line(gold,[7.02,43.24,-12.65],[8.51,41.27,-12.31],.2);
    line(cream,[5.8,40.59,-13.06],[8.17,40.59,-12.67],.125);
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
  const pack=part(torso,'Satchel',0,45.91,12.1,({panel,line,oval})=>{
    panel(leather,0,-15,1.3,31,38,6,2.2);
    panel(canvas,0,-16.5,7,32.5,40,14.8,2.9,0,.45,16);
    panel(leather,0,-33.7,7,32.9,6.6,15.3,1.45,0,.5,16);
    panel(0x52483a,0,-6,13,32,13.7,6.6,2);
    panel(0x827760,0,-4.3,12.5,33.5,13.5,8.6,2.5);
    panel(0x554d41,0,-24.1,14,26,13,6.3,1.75);
    panel(0x756956,0,-23.8,14.6,25.3,12.6,6.1,1.75);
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
    line(0x9da9a6,[17,-24,7.2],[17,-9,7.2],3.6,3.6,10);
    line(0x294752,[17,-9.2,7.2],[17,-6.1,7.2],3,3,10);
    panel(0x655642,16,-25,7.2,10.4,14.8,11.4,1.5);
    panel(leather,16,-18.4,7.2,10.6,1.8,11.6,.48);
    panel(0x564938,-16,-23,7.2,8,16.2,11,1);
    panel(0x80735d,-16,-17.2,7.2,8.65,6,11.3,1.12);
  });
  pack.scale.set(.904,.929,.815);
  straps.scale.set(1,1.147,.941);
  const head=part(torso,'Portrait • '+look,0,64.05,-2.84,tools=>portrait(look,tools));
  const closeHead=head.geometry;
  let farHead=null;
  function detail(distance){
    if(distance>14&&head.geometry===closeHead){
      if(!farHead)farHead=part(null,'Portrait · distant • '+look,0,0,0,tools=>portrait(look,tools,true)).geometry;
      head.geometry=farHead;
    }else if(distance<11.5)head.geometry=closeHead
  }
  const blinkRate=3.1+.19*(root.id%9),blinkStart=.1*(root.id%18);
  const sails=sides.map(s=>{
    const wing=part(hips,'Leaf sail • '+s,0,0,0,parts=>foldWing(s,parts));
    wing.visible=false;return {wing,s}
  });
  const limbs=sides.map(s=>{
    const fold=(p,t,j)=>{
      const k=.375*Math.sin(5*t+j)+.217*Math.cos(9*t+s*j*.49);
      p.x+=k*Math.sin(t);p.z+=k*Math.cos(t);p.y+=.82*Math.sin(2*t+.31*j);
      return [1+k*.311,1+k*.311,1+k*.311]
    };
    const arm=part(torso,'Sleeve • '+s+' • '+coat,s*19.26,49.87,0,({shape,line})=>{
      shape(coat,[[-32,4.45,4.47],[-29.21,5.26,5.74],[-27.61,6.01,6.15],
        [-26,5.46,5.84],[-23.86,5.91,6.04],[-22.58,5.65,6.17],[-18.92,5.94,6.29],
        [-10.32,6.76,7.27],[-3.54,7.01,7.46],[1.46,6.68,7.11],[4.25,5.08,5.21],[5.3,2.68,3.37]],.96,16,null,null,fold);
      line(knit,[s*6.1,-4,-2.76],[s*5.63,-21.4,-2.19],.132)
    });
    const elbow=part(arm,'Cuff • '+s+' • '+coat+' • '+look,0,-29.19,0,({shape,trim,oval,line,panel})=>{
      shape(coat,[[-23.75,4.47,4.1],[-21.57,5.07,4.92],[-20.27,4.72,4.67],
        [-18.69,5.1,5.29],[-14.02,5.07,5.32],[-10.43,5.64,5.88],[-6.38,5.71,5.97],
        [-4.67,5.45,5.74],[-2.82,5.86,6.06],[.12,5.59,5.86],[3.8,4.42,4.38]],.91,15,null,null,fold);
      shape(knit,[[-25.92,3.62,3.82],[-25.27,3.74,3.84],[-22.72,4.43,4.54]],.91,14);
      trim(0x777569,-23.96,-23.58,4.39,4.42,.95,14);
      if(s<0){
        trim(0x343635,-27.72,-25.7,3.17,3.74,.95,14);
        panel(0xa8a78f,-3.19,-26.72,0,.97,3.43,3.01,.25);
        panel(0x222f34,-3.67,-26.72,0,.27,2.94,2.66,.098)
      }
      shape(skin,[[-36.27,1.57,3.28,-s*.78],[-34.37,1.72,3.89,-s*.48],
        [-31,2.12,3.96,-s*.24],[-28.82,2.39,3.16],[-24.88,2.44,3.23]],.79,12);
      for(let i=0;i<4;i++){
        const z=-2.91+1.83*i,L=[6.71,7.53,7.02,5.45][i],r=[.942,.97,.9,.812][i];
        const path=[[-.8,1,-.09],[1.2,1,0],[L*.43,.91,.392],[L*.48,.94,.54],[L*.74,.82,1.21],[L*.96,.752,2.12],[L,.42,2.51]];
        shape(skin,path.reverse().map(([d,k,u])=>[-35.21-d,k*r,k*r,-s*(.638+u),z+.017*d*(i-2)]),.91,8)
      }
      oval(skin,-s*1.85,-31,-2.41,1.38,3.43,1.79,-s*.31);
      line(skin,[-s*2.44,-31.8,-2.72],[-s*3.3,-34.52,-4.76],1.22,1.19,9);
      oval(skin,-s*3.36,-35.81,-4.86,1.04,2.27,1.07,-s*.12)
    });
    const thigh=part(hips,'Denim • leg '+s,s*8.79,0,0,({shape})=>{
      shape(denim,[[-42,5.06,5.53],[-38.2,6.53,6.69],[-35,6.47,6.97],[-32.42,6.53,7.07],
        [-30.54,6.52,6.93],[-22.46,7.34,8.12],[-12,8.61,9.88],[-4.2,8.82,10.44],[3,8.58,10.18]],.88,15,null,null,fold);
    });
    const shin=part(thigh,'Denim • cuff '+s,0,-38.8,0,({shape,trim})=>{
      shape(denim,[[-32,5.47,5.32],[-30.42,5.64,5.61],[-28.67,5.33,5.27],[-27.34,5.61,5.52],
        [-23,5.57,5.68],[-12,6.84,7.14,0,.55],[-7,6.69,7.02],[-5.45,6.41,6.7],[-3.46,6.86,6.84],
        [0,6.47,6.7],[4.22,5.27,5.42]],.91,15,null,null,fold);
      trim(0x4d5660,-33.14,-30.92,5.86,5.91);
      trim(dark,-35.6,-32.9,4.38,4.31);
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
    foot.scale.x=.766;
    return {s,arm,elbow,thigh,shin,foot};
  });

  const racket=part(limbs.find(j=>j.s===1).elbow,'Racket • white strings',-2.7,-35.5,-1,({line})=>{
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
    if(visor){visor.visible=jog;visor.scale.set(.506,.618,.614);visor.position.set(.006,.009,.012)}
    if((jog||pose.gesture==='watch')&&!watch)watch=prop(limbs[0].elbow,'Watch',0,-22.65,0,({trim,panel})=>{
      trim(dark,-1.52,1.5,6.15,6.14);
      panel(0x596071,-5.9,0,0,1.55,4.47,4.64,.72);
      panel(0x88e4df,-6.66,0,0,.3,2.85,3.24)
    });
    if(watch){watch.visible=jog||pose.gesture==='watch';watch.scale.set(.623,.821,.684);watch.position.y=-.267}
    if(read&&!phone)phone=prop(right.elbow,'Phone',-3.55,-35.2,-2.7,({panel,oval})=>{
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
    const blink=(time+blinkStart)%blinkRate;
    head.morphTargetInfluences[0]=pose.blink??smooth((blink-.012)/.068)*(1-smooth((blink-.092)/.124));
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
    hips.position.y=hipY;hips.position.z=0;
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
    const spread=clamp(pose.spread||0);
    if(pose.climbing){
      const cycle=pose.gripPhase||0,pull=pose.pulling||0,crest=Math.sin(pull*Math.PI);
      hips.position.set(.044*Math.sin(cycle),.804-.084*crest,.022*Math.cos(cycle*2));
      torso.rotation.set(-.121-.442*crest,.094*Math.sin(cycle),.08*Math.cos(cycle));
      head.rotation.set(.416-.395*crest,.12*Math.cos(cycle),-.035*Math.sin(cycle))
    }else if(pose.falling){
      torso.rotation.x=mix(-.24+.048*breathe,torso.rotation.x,flight);head.rotation.x=.065+.043*breathe
    }else if(pose.dash&&!sit&&!fly){
      torso.rotation.x-=.211*pose.dash;
      head.rotation.x+=.181*pose.dash
    }
    for(const {wing,s} of sails){
      wing.visible=spread>.028;
      if(!wing.visible)continue;
      const tension=smooth(spread);
      wing.position.set(0,.438,.272).applyQuaternion(torso.quaternion);
      wing.scale.set(.3+.7*tension,.37+.63*tension,tension);
      wing.rotation.set(.046+.024*breathe-.06*go,-s*(1-tension)*1.16,
        -bank*.81+s*((1-tension)*1.123+.018*Math.sin(3.87*time+s*.36)),'ZXY')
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
      if(pose.climbing){
        // Solve both arms to staggered grips. The free hand clears the
        // face of the rock on its way up, the loaded hand stays planted.
        const wave=(pose.gripPhase||0)+(s<0?Math.PI:0);
        const high=.5+.5*Math.sin(wave),reach=clamp(Math.cos(wave));
        const pull=smooth(pose.pulling||0),push=smooth(pull/.46),stand=smooth((pull-.51)/.49);
        const fwd=.295-.113*reach+.077*push;
        const hand=mix(.013+.505*high,-.392,push);
        const a=.292,b=.358,r=Math.min(a+b-.0001,Math.hypot(fwd,hand));
        const bend=Math.acos((r*r-a*a-b*b)/(2*a*b));
        arm.rotation.x=mix(Math.atan2(fwd,-hand)-Math.acos((r*r+a*a-b*b)/(2*r*a))+.105,-.23,stand);
        elbow.rotation.x=mix(bend,.53,stand);
        arm.rotation.z=s*(.216-.222*high);elbow.rotation.z=-s*.132;
        const legHigh=mix(1-high,s>0?.96:.2,push);
        const dz=.213-.088*clamp(-Math.cos(wave)),dy=.638-.315*legHigh;
        const legReach=Math.hypot(dz,dy);
        thigh.rotation.x=mix(Math.atan2(dz,dy)+Math.acos((.388**2+legReach**2-.361**2)/(.776*legReach)),.24,stand);
        shin.rotation.x=mix(-Math.acos((legReach**2-.388**2-.361**2)/(.776*.361)),-.44,stand);
        thigh.rotation.z=s*(.14+.32*legHigh)*(1-stand);
        foot.rotation.x=.082-thigh.rotation.x-shin.rotation.x;
      }else if(pose.falling){
        const t=1-flight;
        arm.rotation.z=mix(arm.rotation.z,s*(1.52+.13*Math.cos(4*time+s)),t);
        elbow.rotation.x=mix(elbow.rotation.x,.45+.08*breathe,t);
        arm.rotation.x=mix(arm.rotation.x,-.16,t);
        thigh.rotation.x=mix(thigh.rotation.x,s>.1?.29:-.28,t);
        shin.rotation.x=mix(shin.rotation.x,s>.1?-.84:-.48,t);
        foot.rotation.x=mix(foot.rotation.x,-.28,t)
      }else if(pose.gliding){
        arm.rotation.x=mix(arm.rotation.x,.14,flight);
        arm.rotation.z=mix(arm.rotation.z,s*(1.47+.026*breathe),flight);
        elbow.rotation.x=mix(elbow.rotation.x,.61,flight);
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
      const grip=luggageGrip.set(-.022,-.353,-.005);
      for(const joint of [right.elbow,right.arm,torso,hips])grip.applyQuaternion(joint.quaternion).add(joint.position);
      const tilt=.131+.224*go,height=grip.y-.035;
      luggage.position.set(grip.x,.035,grip.z+height*Math.tan(tilt));
      luggage.rotation.x=-tilt;
      luggage.scale.y=height/(.79*Math.cos(tilt))
    }
  }
  animate(0);
  return {root,animate,detail,get tray(){return tray},joints:{hips,torso,head,limbs,racket,sails}};
}

// Legs occupy the player's real footprint. Only the forearms rotate with the
// view, with their own walking phase, a palm pose and independent fingers.
export function makeFirstPerson(T,scene,camera,coat,look=0) {
  const lower=makeAvatar(T,coat,look),part=libraries.get(T);
  const rig=new T.Group(),base=lower.root,{torso,limbs}=lower.joints;
  rig.name='近景 • 双手';base.name='近景 • 脚步';torso.visible=false;
  scene.add(base,rig);
  const skin=PORTRAITS[look].skin,cream=0xe6e2d7,accent=0x9a9c8b,knit=new T.Color(coat).multiplyScalar(.51).getHex();
  const arms=limbs.map(({s})=>{
    const arm=part(rig,'Shell wrist • '+look+' • '+coat+' / '+s,0,0,0,({shape,trim,line,panel,oval})=>{
      // Positive Y follows the forearm towards the fingertips.
      shape(new T.Color(coat).lerp(new T.Color(0x434540),.22).getHex(),[[-39,8.6,8.6],[-23,8.1,8.4],[-16.3,7.57,7.36],[-15.1,7,7.21],[-14,7.22,7.31],[-10,6.41,6.23],[-8.9,6.58,6.38],[-8,6.25,6.1],[-6.3,5.4,5.1]],.93,18);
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
    const palm=part(arm,'Knuckles • '+look+' • '+s,0,8.15,.13,({shape,oval})=>{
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
    const reach=p.climbing||fly||sit||ride||bad||p.tray?1:(p.handReach??1);
    const damp=state.steady?.44:1;
    walk=mix(walk,smooth(speed/1.8),1-Math.exp(-15*dt));
    greet=mix(greet,p.wave>0&&!bad&&!ride?1:0,1-Math.exp(-12*dt));
    phase+=dt*(.98+.12*Math.min(8,speed))*TAU;
    // The eye leads the feet as the player bends to look down.
    const lead=(ride||p.tray?0:p.seated?.226:.35)*smooth((-p.pitch-.3)/1.08);
    base.position.set(p.x+lead*Math.sin(p.yaw),p.y,p.z+lead*Math.cos(p.yaw));base.rotation.y=(ride||p.tray)?p.dir:p.yaw;
    lower.animate(dt,ride?p.speed:speed,p.air>.06,false,p);
    // The first-person leg rig shares the hip hierarchy. Its folded or
    // extended backpack sails would clip through the player's eye line.
    for(const {wing} of lower.joints.sails)wing.visible=false;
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
      if(p.climbing){
        const phase=(p.gripPhase||0)+(s<0?Math.PI:0),k=.5+.5*Math.sin(phase);
        const back=clamp(Math.cos(phase)),over=Math.sin(Math.PI*(p.pulling||0));
        const size=Math.min(1,1.55*width)*Math.min(1.02,f/.6);
        arm.position.set(s*width*f*.174,(-.131+.174*k-.092*over)*size,-.298+.055*back);
        arm.rotation.set(-.254-back*.33-.24*over,s*.14,-s*.224,'YXZ');
        palm.rotation.x=-.175-.8*back;arm.scale.setScalar(.736*size)
      }else if(ride){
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
