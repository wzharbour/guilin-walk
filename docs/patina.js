import * as T from 'three';

// Four seamless noise bands, built once. Linear filtering makes the rough
// mortar, asphalt grains and aged render stable under camera motion.
export function patina(){
 const W=512;
 let seed=124436;
 const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
 const bytes=new Uint8Array(W*W*4);
 const smooth=x=>x*x*(3-2*x);
 const grids=[512,128,32,8].map(dim=>{
   const vals=Float32Array.from({length:dim*dim},random),mask=dim-1;
   return (u,v)=>{
     const x=u*dim/W,y=v*dim/W,i=x|0,j=y|0,a=smooth(x-i),b=smooth(y-j);
     return (1-b)*(vals[j*dim+i]*(1-a)+a*vals[j*dim+((i+1)&mask)])+
            b*(vals[((j+1)&mask)*dim+i]*(1-a)+a*vals[((j+1)&mask)*dim+((i+1)&mask)]);
   }
 });
 for(let i=0;i<W*W;i++){
   const u=i%W,v=Math.floor(i/W);
   for(let k=0;k<4;k++)bytes[i*4+k]=Math.round(grids[k](u,v)*255)
 }
 const texture=new T.DataTexture(bytes,W,W);
 texture.wrapS=texture.wrapT=T.RepeatWrapping;
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipMapLinearFilter;
 texture.generateMipmaps=true;texture.needsUpdate=true;
 return texture
}

export const finishes={
 ceramic: /* glsl */ `
    vec2 uv=vec2(worldPos.x+worldPos.z,worldPos.y)*vec2(9.,13.);
    vec2 grout=abs(fract(uv)-.5);
    vec2 aa=max(vec2(.012),fwidth(uv)*.72);
    vec2 band=smoothstep(vec2(.461)-aa,vec2(.474)+aa,grout)*(1.-smoothstep(vec2(.13),vec2(.68),aa));
    diffuseColor.rgb*=.96-.27*max(band.x,band.y)+.041*(hash(floor(uv))-.5);
    diffuseColor.rgb*=.893+.107*smoothstep(.18,2.3,worldPos.y);
 `,
 path: /* glsl */ `
    vec2 p=worldPos.xz;
    vec4 sand=texture2D(patinaMap,p*.261);
    vec4 grit=texture2D(patinaMap,p*vec2(.466,.427)+.3);
    float d=length(worldPos-cameraPosition);
    float grain=(sand.r-.5)*.45+(sand.g-.5)*.25+(sand.b-.5)*.106+(grit.r-.5)*.23;
    vec3 m=diffuseColor.rgb;
    if(m.r<.153 && m.b>m.r*.74) {
      float bed=.58*texture2D(patinaMap,p*vec2(.02,.15)).a+.42*texture2D(patinaMap,p*.044).b;
      float wear=pow(abs(sin(p.y*1.64+.13*sand.a)),9.)*.036;
      diffuseColor.rgb*=.95+grain*1.26+.17*(bed-.5)+wear;
      float gloss=pow(1.-abs(normalize(cameraPosition-worldPos).y),5.);
      diffuseColor.rgb+=vec3(.003,.004,.008)*gloss;
    }else if(m.g>1.43*m.r&&m.b>.274&&m.b<m.g){
      // Pressed mint paving. The central boss sits in a trio of rounded
      // channels that continue into the adjoining mould at both edges.
      vec2 uv=p*2.;
      vec2 edge=abs(fract(uv)-.5);
      float width=max(.003,max(fwidth(uv.x),fwidth(uv.y))*.61);
      vec2 rel=abs(fract(uv*2.)-.5);
      vec2 curve=abs(rel-.5)-vec2(.018,.178);
      float corner=length(max(vec2(0.),curve))+min(max(curve.x,curve.y),0.);
      float channel=min(abs(corner-.235),min(abs(corner-.313),abs(corner-.391)));
      float ring=abs(length(rel)-.137);
      float groove=1.-smoothstep(.009,.022+width*1.92,min(channel,ring));
      float visibility=1.-smoothstep(.012,.086,width);
      float joint=smoothstep(.48-width,.506+width,max(edge.x,edge.y));
      float damp=smoothstep(.456,.58,sand.a*.6+grit.b*.4);
      diffuseColor.rgb*=.968+grain*.672+.166*(hash(floor(uv))-.5)-damp*.108;
      diffuseColor.rgb*=1.-.395*joint*(1.-smoothstep(.039,.311,width));
      diffuseColor.rgb+=vec3(.141,.132,.117)*visibility*groove;
    }else if(m.r>.24||m.g>m.r*1.28){
      vec2 cells=p*vec2(1.19,1.84);
      float cell=smoothstep(.469,.498,max(abs(fract(cells.x)-.5),abs(fract(cells.y)-.5)));
      float seam=cell*(1.-smoothstep(.18,.75,max(fwidth(cells.x),fwidth(cells.y))));
      diffuseColor.rgb*=.969+grain*.482+.081*(hash(floor(cells))-.5)+.12*(sand.a-.5)-seam*.267;
    }else{diffuseColor.rgb*=.953+grain*.54;}
    diffuseColor.rgb*=texture2D(groundShade,(worldPos.xz+vec2(760.,640.))/1280.).rgb;
 `,
 stone: `
    vec2 uv=vec2(worldPos.x+worldPos.z,worldPos.y);
    vec4 grit=texture2D(patinaMap,uv*.324);
    float rain=texture2D(patinaMap,uv*vec2(.61,.054)).b;
    diffuseColor.rgb*=.938+.195*(grit.r-.5)+.14*(grit.a-.5)+.104*(grit.b-.5)+.115*rain;
    diffuseColor.rgb*=.748+.252*smoothstep(0.,.88,worldPos.y);
 `,
 // Sky and reflected horizon on the clear coat. Vary with view direction
 // and the actual panel normal, without a cubemap per animated vehicle.
 motor: /* glsl */ `
    vec3 N=normalize(cross(dFdx(worldPos),dFdy(worldPos)));
    vec3 V=normalize(cameraPosition-worldPos);
    vec3 R=reflect(-V,N);
    float fres=pow(1.-clamp(abs(dot(N,V)),0.,1.),3.);
    vec3 paint=diffuseColor.rgb;
    float glass=step(paint.r*1.57,paint.b)*step(.84,worldPos.y)*step(paint.g,.18);
    vec3 light=mix(vec3(.56,.749,.96),vec3(.71,.76,.819),overcast);
    light=mix(light,vec3(.836,.532,.396),sundown);
    float top=smoothstep(.12,.37,R.y);
    float skyline=texture2D(patinaMap,R.xz*.207+worldPos.xz*.0028).b;
    float band=smoothstep(.09,.155,R.y+.08*skyline);
    float clearcoat=(.025+.139*fres)*smoothstep(.267,.79,worldPos.y);
    diffuseColor.rgb=paint*mix(.827,1.021,band)+light*clearcoat*(.1+.59*band+.63*top);
    float trees=texture2D(patinaMap,R.xz*.47+worldPos.xz*.012).a;
    float strip=smoothstep(-.09,.04,R.y+.13*trees+.08*skyline);
    diffuseColor.rgb+=light*glass*(.059*top+.039*band+.025*skyline+.094*fres+.05*strip);
    diffuseColor.rgb*=1.-.34*glass*(1.-strip);
    diffuseColor.rgb+=vec3(.009,.014,.018)*pow(max(.0,1.-abs(R.y-.028)),28.);
 `,
 metal: `
    vec4 grit=texture2D(patinaMap,worldPos.xy*.471+worldPos.zy*.381);
    diffuseColor.rgb*=.906+.132*grit.r+.067*grit.a;
 `,
 bronze: `
    vec4 fine=texture2D(patinaMap,vec2(worldPos.x+worldPos.z,worldPos.y)*.78);
    vec3 n=normalize(cross(dFdx(worldPos),dFdy(worldPos)));
    diffuseColor.rgb*=(.91+.094*fine.g+.097*fine.b)*mix(1.,1.59,smoothstep(.58,.92,diffuseColor.b));
    diffuseColor.rgb+=vec3(.045,.053,.061)*(1.-abs(dot(n,normalize(cameraPosition-worldPos))));
 `,
 meadow: `
    vec2 p=worldPos.xz;
    vec4 n=texture2D(patinaMap,p*.1946);
    vec4 seed=texture2D(patinaMap,p*vec2(.786,.284)+.021);
    vec4 low=texture2D(patinaMap,p*.0274);
    // Broken blades and large sun-bleached patches without a repeating tile grid.
    vec2 q=vec2(.83*p.x-.558*p.y,.558*p.x+.83*p.y);
    float seam=.078*(texture2D(patinaMap,q*vec2(.284,.91)+n.rg*.023).b-.5);
    float strip=smoothstep(.439,1.01,low.a+low.b*.225+seed.g*.164);
    vec3 straw=mix(vec3(.472,.324,.181),vec3(.352,.301,.141),strip);
    if(p.x>-108.)straw=mix(straw,vec3(.187,.233,.072),.29+.323*strip);
    diffuseColor.rgb=straw*(.923+.23*low.b+.121*(low.g-.5)+.186*(n.a-.5)+.237*(n.b-.5)+.19*(n.g-.5)+.436*(seed.r-.5)+.38*(seed.g-.5)-seam);
    diffuseColor.rgb*=texture2D(groundShade,(worldPos.xz+vec2(760.,640.))/1280.).rgb;
 `,
 flora: `
    vec2 p=vec2(worldPos.x+worldPos.z,worldPos.y+worldPos.x*.392);
    vec4 n=texture2D(patinaMap,p*.353);
    float grain=n.g*.72+n.b*.31+n.r*.37;
    diffuseColor.rgb*=.301+1.068*grain;
    if(diffuseColor.r<.193&&diffuseColor.g>diffuseColor.r){
       diffuseColor.rgb*=.55+.57*smoothstep(.1,.968,worldPos.y);
       if(grain<.472)discard;
       diffuseColor.rgb+=vec3(.068,.075,.023)*smoothstep(.87,1.176,grain);
    }
 `,
 glass: `
    vec2 p=vec2(worldPos.x+worldPos.z,worldPos.y);
    vec3 ray=normalize(worldPos-cameraPosition);
    vec3 reflected=reflect(ray,normalize(cross(dFdx(worldPos),dFdy(worldPos))));
    vec4 haze=texture2D(patinaMap,p*vec2(.429,.082));
    vec4 grove=texture2D(patinaMap,reflected.xy*vec2(1.,.62)+p*.014);
    float d=reflected.y+(grove.b-.5)*.23+(grove.a-.5)*.32;
    float sky=smoothstep(.158,.334,d);
    float flecks=grove.a*.26+grove.b*.44+grove.g*.24;
    float pane=hash(floor(p*vec2(1.15,.305)));
    vec3 col=mix(vec3(.013,.029,.025)+vec3(.071,.102,.061)*flecks,vec3(.168,.291,.417),sky);
    diffuseColor.rgb=mix(col,vec3(.045,.077,.095),.291)*(.744+pane*.456+.178*haze.b);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.948,.599,.18),sundown*.851*step(.65,pane));
 `
};

export const brickwork=`
      vec3 col=diffuseColor.rgb;
      vec2 st=vec2(worldPos.x+worldPos.z,worldPos.y);
      vec4 speck=texture2D(patinaMap,st*vec2(.513,.368));
      vec4 crack=texture2D(patinaMap,st*vec2(.12,.27));
      vec4 stain=texture2D(patinaMap,st*vec2(.192,.0195));
      float d=length(worldPos-cameraPosition);
      float nearWall=1.-smoothstep(29.,95.,d);
      float soot=(1.-smoothstep(.0,1.428,worldPos.y))*(.149+crack.a*.27);
      diffuseColor.rgb*=1.+nearWall*(.138*(speck.a-.5)+.103*(stain.b-.5)+.116*(stain.a-.5))-.48*soot;
      if(col.r>col.g*1.81&&col.r>.25&&col.g>.051&&col.b<.172){
        vec2 p=st*vec2(3.93,12.836);
        // Integrate narrow mortar joints over the pixel before the alternating
        // row shift, whose discontinuity would otherwise give false derivatives.
        vec2 px=clamp(fwidth(p),vec2(.015),vec2(1.));
        float fade=1.-smoothstep(.316,.998,max(px.x,px.y));
        p.x+=.5*mod(floor(p.y),2.);
        p+=vec2(speck.g-.5,crack.g-.5)*vec2(.022,.049);
        float seed=hash(floor(p));
        vec2 a=abs(fract(p)-.5);
        float edge=max((a.x-.485)*3.29,a.y-.463);
        vec2 gap=vec2(.014,.038), dist=.5-a;
        vec2 coverage=clamp((gap-dist)/px+.5,0.,1.)-clamp((-gap-dist)/px+.5,0.,1.);
        float mortar=(1.-(1.-coverage.x)*(1.-coverage.y))*fade;
        float lip=(1.-smoothstep(.0,.031,abs(edge+.039)))*fade*(1.-smoothstep(.045,.187,px.y));
        float granular=.297*(speck.r-.5)+.154*(speck.g-.5)+.142*(speck.b-.5);
        vec3 shade=mix(vec3(.83,.71,.66),vec3(1.186,1.26,1.35),seed);
        diffuseColor.rgb*=mix(vec3(1.),shade,fade*.82+nearWall*.155);
        diffuseColor.rgb*=1.+granular*nearWall+lip*(fract(p.y)>.5?.113:-.162);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.565,.422,.321)*(.77+.331*speck.b),.381*mortar);
      }else if(col.b>col.r*1.278&&col.g>.059&&col.g<.35){
        vec3 eyeRay=normalize(worldPos-cameraPosition);
        vec3 reflected=reflect(eyeRay,normalize(cross(dFdx(worldPos),dFdy(worldPos))));
        vec4 haze=texture2D(patinaMap,reflected.xy*vec2(.66,.74)+st*.018);
        float lit=hash(floor(st*vec2(.27,.24)));
        float h=reflected.y+(haze.b-.5)*.27+(haze.a-.5)*.45;
        vec3 sky=mix(vec3(.286,.432,.566),vec3(.091,.205,.303),smoothstep(.03,.8,h));
        vec3 canopy=mix(vec3(.016,.033,.029),vec3(.061,.119,.097),haze.b);
        vec3 pane=mix(canopy,sky,smoothstep(.123,.211,h));
        diffuseColor.rgb=mix(col*(.581+lit*.258),pane,.492-sundown*.225);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.15,.58,.18),sundown*.8*step(.55,lit));
      }else{
        diffuseColor.rgb*=1.+nearWall*(.13*(speck.r-.5)+.092*(speck.g-.5)+.11*(crack.a-.5));
      }
      diffuseColor.rgb*=mix(.703,1.,smoothstep(.0,1.86,worldPos.y));
`;
