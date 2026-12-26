// Surface sheets for a building: real pitting, weave, grain and chips on top of the shared vehicle paint, which stays the original.
// Eight grey sheets serve both armies. The game's own colours tint them, so desert tan stays desert tan and olive green stays olive green.
// The sheets are laid on from three sides in metres, so nothing needs unwrapping. tools/surfaces.py makes them, assets/surfaces/surfaces.json says where they came from.
import * as THREE from 'three';
import {Builder} from './builder.js';
import {vehicleMat} from './world.js';

// one repeat of each sheet in metres. The order is the number stored in the paint
export const SHEETS=[['paint',1],['steel',1.6],['concrete',3],['canvas',.3],['clay',1],['felt',1.2],['armour',.8],['soil',1.5]];
export const FILES=SHEETS.flatMap(([n])=>['color','data','color-low','data-low'].map(k=>`${n}-${k}.webp`));
export const [PAINTED,STEEL,CONCRETE,CANVAS,CLAY,FELT,ARMOUR,SOIL]=[1,2,3,4,5,6,7,8];
// marks a colour with its sheet. 0 means none. Colours mixed or shaded from it keep the mark
export const on=(m,sheet)=>({...m,sheet});
// a colour without a mark gets its sheet from what it is made of. Rubber, glass, lamps, timber and cables stay plain. Cloth has to be marked, because boxes share its colours
const lean=c=>{const t=Math.max(...c)||1;return c.map(v=>v/t)},near=(m,r)=>lean(m.c).every((v,i)=>Math.abs(v-r[i])<.02);
const PALE=lean(new THREE.Color('#cfcabb').toArray());
export const sheetOf=m=>m.sheet??(m.m>=.6?STEEL:m.r<.4?0:near(m,PALE)&&m.r>=.95&&m.p>0?CONCRETE:m.p>=.2||m.m>=.2?PAINTED:0);
// a Builder that writes the sheet into the paint number: paint is 0 to 1, and each sheet adds 2
export class Surfaced extends Builder{tri(P,N,m,edge){super.tri(P,N,{...m,p:Math.min(1,m.p)+2*sheetOf(m)},edge)}}

// ---------- the pictures, loaded once and shared by every building
const stack=(d,s,n)=>{const t=new THREE.DataArrayTexture(d,s,s,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=s>1?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.generateMipmaps=s>1;t.anisotropy=s>512?8:4;t.needsUpdate=true;return t};
const N=SHEETS.length,plain=v=>stack(new Uint8Array(4*N).map((_,i)=>v[i%4]),1,N),U={sC:{value:plain([128,128,128,255])},sD:{value:plain([128,128,128,255])}};
let loading;
// until the pictures are in, and wherever they can't load, the building shows its ordinary paint
export const surfacesReady=()=>loading||=(async()=>{if(typeof createImageBitmap==='undefined'||typeof window==='undefined')return;
  // phones get the half-size ones
  const q=new URLSearchParams(location.search),low=q.has('low')||matchMedia('(pointer:coarse)').matches&&!q.has('high'),S=low?512:1024,A=S*S*4,col=new Uint8Array(A*N),dat=new Uint8Array(A*N),base=new URL('../assets/surfaces/',import.meta.url);
  const read=async(f,w,h)=>{const r=await fetch(new URL(f,base));if(!r.ok)throw Error(f+': '+r.status);const b=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0,w,h);b.close();return g.getImageData(0,0,w,h).data};
  await Promise.all(SHEETS.map(async([n],k)=>{const tag=low?'-low':'',[c,d]=await Promise.all([read(`${n}-color${tag}.webp`,S,S),read(`${n}-data${tag}.webp`,S,S*5)]),o=k*A;
    // colour with bare metal, then slope, roughness and hollows
    for(let i=0;i<A;i+=4){col[o+i]=c[i];col[o+i+1]=c[i+1];col[o+i+2]=c[i+2];col[o+i+3]=d[A*4+i];dat[o+i]=d[i];dat[o+i+1]=d[A+i];dat[o+i+2]=d[A*2+i];dat[o+i+3]=d[A*3+i]}}));
  for(const[k,d]of[['sC',col],['sD',dat]]){U[k].value.dispose();U[k].value=stack(d,S,N)}
})().catch(e=>console.warn('Surface sheets did not load',e));

const HEAD=`uniform highp sampler2DArray sC,sD;varying vec3 vSx,vSy,vSz;vec3 sSlope;
  void sheet(vec3 p,vec3 n,float at,float size,out vec4 c,out vec4 d,out vec3 wide){vec3 w=pow(abs(n),vec3(6.));w/=w.x+w.y+w.z;p/=size;
    vec4 dx=texture(sD,vec3(p.zy,at)),dy=texture(sD,vec3(p.xz,at)),dz=texture(sD,vec3(p.xy,at));
    c=texture(sC,vec3(p.zy,at))*w.x+texture(sC,vec3(p.xz,at))*w.y+texture(sC,vec3(p.xy,at))*w.z;d=dx*w.x+dy*w.y+dz*w.z;
    // large soft stains, without the grain, for patches that still show from the command view and hide the repeats. Steel uses its own rust, the rest the stains of the concrete
    vec3 q=p*size/11.+.37;float st=abs(at-1.)<.5?1.:2.,soft=max(0.,log2(float(textureSize(sC,0).x)/40.));
    wide=(textureLod(sC,vec3(q.zy,st),soft)*w.x+textureLod(sC,vec3(q.xz,st),soft)*w.y+textureLod(sC,vec3(q.xy,st),soft)*w.z).rgb;
    wide=clamp(.5+(wide-.5)*(st<1.5?1.5:3.),.25,.75);
    vec2 a=dx.xy*2.-1.,b=dy.xy*2.-1.,e=dz.xy*2.-1.;sSlope=vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(e,0.)*w.z;}
`;
const need=(s,a,b)=>{if(!s.includes(a))throw Error('core/world.js changed, so core/surface.js needs a look: '+a);return s.replace(a,b)};
export function surfaceMat(meta){const m=vehicleMat(meta),first=m.onBeforeCompile;m.userData.sheets=true;surfacesReady();
  m.onBeforeCompile=(s,r)=>{first.call(m,s,r);Object.assign(s.uniforms,U);
    s.vertexShader=need(need(s.vertexShader,'varying vec4 vA;','varying vec4 vA;varying vec3 vSx,vSy,vSz;'),'vA=aP;',`vA=aP;{mat3 t=normalMatrix;
      #ifdef USE_INSTANCING
      t=t*mat3(instanceMatrix);
      #endif
      vSx=t[0];vSy=t[1];vSz=t[2];}`);
    let f=need(s.fragmentShader,'varying vec4 vA;',HEAD+'varying vec4 vA;');
    // the sheet brings its own chips and small relief, so the ordinary ones step back
    f=need(f,'float pt=vA.w,','float sh=floor((vA.w+.25)*.5),has=step(.5,sh),pt=clamp(vA.w-sh*2.,0.,1.),');
    f=need(f,'+b.g*.5)*pt;k=mix(k,vec3(.13','+b.g*.5)*pt*(1.-has);k=mix(k,vec3(.13');
    f=need(f,'// dust settles',`// the sheet
      float at=max(sh-1.,0.);vec4 sc,sd;vec3 wide;sheet(vO,n,at,${SHEETS.slice(0,-1).map(([,v],i)=>`at<${i}.5?${v.toFixed(2)}:`).join('')}${SHEETS.at(-1)[1].toFixed(2)},sc,sd,wide);
      sSlope*=has;float painted=has*(1.-step(.5,at)),raw=has*step(.5,at)*(1.-step(1.5,at)),bare=painted*sc.a*smoothstep(.38,.62,a.b*.6+b.a*.4+vA.x*.35);
      k*=mix(vec3(1.),sc.rgb*2.,has*(1.-bare))*mix(vec3(1.),wide*2.,has*.8)*mix(1.,sd.a,has*.6);
      k=mix(k,vec3(.13,.12,.11),bare);tM=mix(tM,.8,bare);tR=mix(tR,.45,bare);tM*=mix(1.,.15+.85*sc.a,raw);
      tR=clamp(tR+(sd.b-.5)*has*(1.-bare),.05,1.);
      // dust settles`);
    // dust lies in broad patches here. The ordinary small ones repeat every metre, which shows on a large flat roof
    f=need(f,'smoothstep(.35,.7,b.r))+lowr','smoothstep(.35,.7,mix(b.r,a.r*.4+wide.r*.6,has)))+lowr');
    // dust thins the sheet but doesn't hide it: grit takes on the shape of what it lies on
    f=need(f,'tM*=1.-du*.85;','tM*=1.-du*.85;k*=mix(vec3(1.),sc.rgb*2.*wide*2.*sd.a,has*du*.6);');
    f=need(f,'+b.g*.0016*pt;','+b.g*.0016*pt;tH*=1.-.7*has;sSlope*=1.-.45*du;');
    f=need(f,'normal=normalize(abs(dt)*normal-sign(dt)*(a*q+b*r)*fd);','normal=normalize(abs(dt)*normal-sign(dt)*(a*q+b*r)*fd);normal=normalize(normal+mat3(vSx,vSy,vSz)*sSlope);');
    s.fragmentShader=f};
  m.customProgramCacheKey=()=>'sheets'+meta.shelter+(meta.dust??1);return m}
