// The paint for the LA ground: photographed surfaces, baked masks of what lies where, and street lines worked out exactly from land.js so they stay sharp up close.
import * as THREE from 'three';
import {U} from '../../world.js';
import {AVENUES,STREETS,BRIDGES,LOTS,PLACES,WAITING,FOOT,height,hillRoads,inRiver,seeded,place} from './land.js';
// photographed surfaces, and how many metres one picture covers. g: from ground/, already packed. The others keep nx, ny, roughness in one tall picture
const LAYERS=[['ground/soil',2.3,1],['la/asphalt',4,0],['buildings/concrete',4.6,0],['ground/gravel',1.9,1],['ground/track',2.4,1],['ground/rock',3.2,1],['ground/burnt',1.7,1]];
export const EDGE=4096; // half width of all the ground there is
const wait=()=>new Promise(r=>setTimeout(r,0)),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// the hills go on past their real data by folding back on themselves, so nothing ends in a cliff
const fold=(x,a,b)=>{const w=b-a,m=(((x-a)%(2*w))+2*w)%(2*w);return a+(m<w?m:2*w-m)};
export const land=(x,z)=>z<-430?height(Math.abs(x)>1390?fold(x,-1390,1390):x,z<-1590?-1590+(-1590-z)%1100:z):height(x,z);

// ---------- pictures: two stacks. Colour with height in the fourth channel, and normal x, normal y, roughness, shade
const canvas=(w,h)=>{if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export async function pictures(base,low){const S=low?768:1024,A=S*S*4,n=LAYERS.length,col=new Uint8Array(A*n),dat=low?null:new Uint8Array(A*n);
  // the part (sx, sy) of a picture cut into kx by ky equal parts, at S x S
  const load=async u=>{for(let t=0;;t++)try{const r=await fetch(base+u+(t?'?again':''));if(!r.ok)throw Error(u+': '+r.status);return await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'})}catch(e){if(t)throw e}};
  const cut=(b,kx=1,ky=1,sx=0,sy=0)=>{const c=canvas(S,S),x=c.getContext('2d',{willReadFrequently:true}),w=b.width/kx,h=b.height/ky;x.imageSmoothingQuality='high';x.drawImage(b,sx*w,sy*h,w,h,0,0,S,S);return x.getImageData(0,0,S,S).data};
  await Promise.all(LAYERS.map(async([f,,g],k)=>{const names=[f+(g?'-low-color.webp':'_c.webp')];if(!low)names.push(...(g?[f+'-normal.webp',f+'-data.webp']:[f+'_n.webp']));const[c,m,d]=await Promise.all(names.map(load));
    const C=cut(c),o=k*A;c.close();for(let i=0;i<A;i+=4){col[o+i]=C[i];col[o+i+1]=C[i+1];col[o+i+2]=C[i+2];col[o+i+3]=Math.min(255,(C[i]+C[i+1]+C[i+2])*.5)}
    if(low)return;await wait();const P=g?[cut(m,2,1),cut(m,2,1,1),cut(d,3,1,1),cut(d,3,1,2)]:[cut(m,1,3),cut(m,1,3,0,1),cut(m,1,3,0,2)];m.close();d?.close();
    for(let i=0;i<A;i+=4){dat[o+i]=P[0][i];dat[o+i+1]=P[1][i];dat[o+i+2]=P[2][i];dat[o+i+3]=P[3]?P[3][i]:255}}));
  const make=(d,srgb)=>{const t=new THREE.DataArrayTexture(d,S,S,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=low?4:8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
  return{col:make(col,true),dat:low?null:make(dat),bytes:A*n*(low?1:2)*4/3}}
const tex=(d,w,h)=>{const t=new THREE.DataTexture(d,w,h);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t};

// ---------- damage: where shells landed and things burned, thickest in the middle. The same every time
export const CRATERS=(()=>{const R=seeded('la-craters'),o=[];for(let i=0;i<900&&o.length<96;i++){const a=R()*6.283,d=60+Math.sqrt(R())*R()*760,x=Math.cos(a)*d*1.15,z=60+Math.sin(a)*d*.72,r=1.3+R()*R()*3;if(z<-320||z>640||inRiver(x,z,r+3)||Math.abs(Math.abs(x)-800)<128&&Math.abs(z)<158||LOTS.some(l=>Math.abs(l.x-x)<l.wide/2+r&&Math.abs(l.z-z)<l.deep/2+r)||PLACES.some(p=>Math.abs(p.x-x)<p.wide/2+r&&Math.abs(p.z-z)<p.deep/2+r)||o.some(c=>Math.hypot(c.x-x,c.z-z)<(c.r+r)*2.4))continue;o.push({x,z,r})}return o})();
const SCORCH=(()=>{const R=seeded('la-scorch'),o=CRATERS.map(c=>({x:c.x,z:c.z,r:c.r*2.1,k:.6}));for(const l of LOTS)if(l.state!=='normal')o.push({x:l.x+(R()-.5)*l.wide,z:l.z+(l.front==='n'?-1:1)*l.deep*(.3+R()*.4),r:4+R()*7,k:l.state==='ruined'?.95:.6});for(let i=0;i<70;i++){const a=R()*6.283,d=Math.sqrt(R())*620;o.push({x:Math.cos(a)*d*1.3,z:60+Math.sin(a)*d*.7,r:2.5+R()*6,k:.5+R()*.4})}return o.filter(s=>s.z>-330&&s.z<600&&!(Math.abs(Math.abs(s.x)-800)<125&&Math.abs(s.z)<155))})();

// ---------- the whole played square: R metres to a hill road / 12, G craters, B burns, A dust and grit thrown out of broken buildings
export async function worldMask(n){const d=new Uint8Array(n*n*4),W=2048,k=n/W;for(let i=0;i<d.length;i+=4)d[i]=255;
  const each=(x,z,r,f)=>{const a=Math.max(0,Math.floor((x-r+W/2)*k)),b=Math.min(n-1,Math.ceil((x+r+W/2)*k)),c=Math.max(0,Math.floor((z-r+W/2)*k)),e=Math.min(n-1,Math.ceil((z+r+W/2)*k));for(let j=c;j<=e;j++)for(let i=a;i<=b;i++)f((j*n+i)*4,(i+.5)/k-W/2-x,(j+.5)/k-W/2-z)};
  for(const s of hillRoads)for(let i=1;i<s.points.length;i++)splat(d,n,n,W,W,-W/2,-W/2,s.points[i-1],s.points[i],4);await wait();
  for(const c of CRATERS)each(c.x,c.z,c.r*2.8,(i,x,z)=>{const v=1-Math.hypot(x,z)/(c.r*2.8);if(v>0)d[i+1]=Math.max(d[i+1],v*255)});
  for(const c of SCORCH)each(c.x,c.z,c.r,(i,x,z)=>{const v=(1-Math.hypot(x,z)/c.r)*c.k;if(v>0)d[i+2]=Math.max(d[i+2],v*255)});await wait();
  for(const l of LOTS)if(l.state!=='normal'){const r=l.state==='ruined'?17:10;each(l.x,l.z,Math.max(l.wide,l.deep)/2+r,(i,x,z)=>{const v=1-Math.hypot(Math.max(0,Math.abs(x)-l.wide/2),Math.max(0,Math.abs(z)-l.deep/2))/r;if(v>0)d[i+3]=Math.max(d[i+3],v*(l.state==='ruined'?255:150))})}
  return tex(d,n,n)}
// distance to a piece of road, written round it, out to 12 m
function splat(d,w,h,W,H,x0,z0,[a,b],[c,e],step,ch=0){const kx=w/W,kz=h/H,L=(c-a)**2+(e-b)**2||1;for(let j=Math.max(0,Math.floor((Math.min(b,e)-12-z0)*kz));j<=Math.min(h-1,(Math.max(b,e)+12-z0)*kz);j++)for(let i=Math.max(0,Math.floor((Math.min(a,c)-12-x0)*kx));i<=Math.min(w-1,(Math.max(a,c)+12-x0)*kx);i++){
  const x=(i+.5)/kx+x0,z=(j+.5)/kz+z0,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(e-b))/L)),v=Math.hypot(x-a-t*(c-a),z-b-t*(e-b))/12*255,q=(j*w+i)*step+ch;if(v<d[q])d[q]=v}}

// ---------- the city blocks, x -1024 to 1024, z -384 to 640. R lawn (over .85 with concrete: a pool), G tarmac yard (over .9: marked for parking), B concrete, A nearness to a wall
export async function cityMask(w){const h=w/2,k=w/2048,d=new Uint8Array(w*h*4),R=seeded('la-yards');
  const rect=(x0,z0,x1,z1,r,g,b)=>{const a=Math.max(0,Math.round((x0+1024)*k)),e=Math.min(w,Math.round((x1+1024)*k)),c=Math.max(0,Math.round((z0+384)*k)),f=Math.min(h,Math.round((z1+384)*k));for(let j=c;j<f;j++)for(let i=(j*w+a)*4,q=(j*w+e)*4;i<q;i+=4){d[i]=r;d[i+1]=g;d[i+2]=b}};
  const D=[0,0,0],YARD=[0,150,0],PARK=[0,255,0],CON=[0,0,255];
  const W=[-1080,...AVENUES.map(a=>a.x),1080];
  for(let i=0;i<W.length-1;i++)for(let j=0;j<STREETS.length-1;j++){const s=STREETS[j],t=STREETS[j+1],a=AVENUES[i-1],b=AVENUES[i],x0=W[i]+(a?a.w/2+3:9),x1=W[i+1]-(b?b.w/2+3:9),z0=s.z+s.w/2+3,z1=t.z-t.w/2-3,cx=(x0+x1)/2,cz=(z0+z1)/2,near=LOTS.filter(l=>l.x>x0&&l.x<x1&&l.z>z0&&l.z<z1),zone=near[0]?.zone||'homes';
    const deep=f=>near.filter(l=>l.front===f).reduce((m,l)=>Math.max(m,f==='n'?l.z+l.deep/2-z0:z1-l.z+l.deep/2),14),n0=z0+deep('n')+1.5,n1=z1-deep('s')-1.5;
    if(zone==='homes'){rect(x0,z0,x1,z1,70,0,0);
      for(const l of near){if(l.own)continue;const n=l.front==='n',v=40+R()*150,e=l.wide/2+2.6,far=n?cz:z1+z0-cz,za=n?z0:cz,zb=n?cz:z1;rect(l.x-e,za,l.x+e,zb,v,0,0);
        const side=R()<.5?-1:1,p=l.x+side*(l.wide/2+1.3),f=n?z0:z1,back=l.z+(n?1:-1)*l.deep*(.1+R()*.6);rect(p-1.4,Math.min(f,back),p+1.4,Math.max(f,back),...CON);rect(l.x-.6,Math.min(f,l.z),l.x+.6,Math.max(f,l.z),...CON);
        const y=l.z+(n?1:-1)*(l.deep/2+4.5);if(R()<.62)rect(l.x-l.wide*.4,Math.min(y,y-(n?4:-4)),l.x+l.wide*.3,Math.max(y,y-(n?4:-4)),...CON);
        if(R()<.4&&Math.abs(far-y)>9){const u=l.x+(R()-.5)*(l.wide-9),q=y+(n?4:-4);rect(u-4.6,q-3.1,u+4.6,q+3.1,...CON);rect(u-3.5,q-1.9,u+3.5,q+1.9,255,0,255)}}
    }else if(zone==='works'){rect(x0,z0,x1,z1,...D);for(let q=0;q<9;q++){const u=x0+R()*(x1-x0-20),v=z0+R()*(z1-z0-20);rect(u,v,u+14+R()*26,v+10+R()*22,...(R()<.45?CON:YARD))}}
    else{rect(x0,z0,x1,z1,...(zone==='coast'?[60,0,0]:R()<.35?CON:YARD));
      // car parks between the two rows of buildings, on the grid the painted bays are drawn to
      if(n1-n0>16){const c=Math.ceil(n0/17)*17,e=c+Math.floor((n1-c)/17)*17;rect(x0+2,n0,x1-2,n1,...YARD);let u=Math.ceil((x0+4)/2.7)*2.7;while(u<x1-20){const v=Math.min(u+2.7*(8+Math.floor(R()*18)),x1-4);if(e>c&&R()<.72)rect(u,c,v,e,...PARK);else if(R()<.4)rect(u,n0+2,v,n1-2,...D);u=v+5.4}}}
    if(zone!=='works')rect(x0-3,cz-2.6,x1+3,cz+2.6,...YARD); // the back alley
    for(const l of near){const f=l.front==='n'?z0:z1;rect(l.x-l.wide/2-.9,l.z-l.deep/2-.9,l.x+l.wide/2+.9,l.z+l.deep/2+.9,...CON);
      if(l.own){const g=l.front==='w'?x0:x1;if(zone==='homes')rect(Math.min(g,l.x),l.z-.7,Math.max(g,l.x),l.z+.7,...CON);else rect(Math.min(g,l.x),l.z-l.deep/2,Math.max(g,l.x),l.z+l.deep/2,...CON);continue}
      if(zone!=='homes'){const e=l.z+(l.front==='n'?-1:1)*l.deep/2,g=l.kind==='gas'||l.kind==='strip'||l.kind==='warehouse'?YARD:CON;rect(l.x-l.wide/2,Math.min(f,e),l.x+l.wide/2,Math.max(f,e),...g)}}
    if(j%2)await wait()}
  // one-off places: a paved forecourt, or the bare working ground they stand on
  const pad=(id,m,...c)=>{const p=place(id);rect(p.x-p.wide/2-m,p.z-p.deep/2-m,p.x+p.wide/2+m,p.z+p.deep/2+m,...c)};
  {const p=place('city-hall');rect(p.x-46,p.z-38,p.x+46,p.z+38,95,0,0);pad('city-hall',7,...CON);rect(p.x-9,p.z-46,p.x+9,p.z+46,...CON);rect(p.x-46,p.z-3,p.x+46,p.z+3,...CON)}
  pad('union-station',9,...CON);pad('movie-palace',5,...CON);pad('diner',10,...YARD);pad('container-yard',6,...CON);pad('oil-field',5,...D);pad('stadium-lot',5,...YARD);
  for(const l of[...LOTS,...PLACES.filter(p=>FOOT[p.id]&&!WAITING.includes(p.id)).map(p=>({...p,wide:FOOT[p.id][0],deep:FOOT[p.id][1]}))]){const r=3.6,a=Math.max(0,Math.floor((l.x-l.wide/2-r+1024)*k)),e=Math.min(w-1,(l.x+l.wide/2+r+1024)*k),c=Math.max(0,Math.floor((l.z-l.deep/2-r+384)*k)),f=Math.min(h-1,(l.z+l.deep/2+r+384)*k);
    for(let j=c;j<=f;j++)for(let i=a;i<=e;i++){const v=1-Math.hypot(Math.max(0,Math.abs((i+.5)/k-1024-l.x)-l.wide/2),Math.max(0,Math.abs((j+.5)/k-384-l.z)-l.deep/2))/r,q=(j*w+i)*4+3;if(v*255>d[q])d[q]=v*255}}
  return tex(d,w,h)}

// ---------- the hills, x -2048 to 2048, z -2340 to -292: R sunlight, G ridge or gully, B hill roads out past the mask
export const SUNUP=.2903; // how fast a shadow falls: sun height over distance along the ground
export async function hillMask(w,yieldEach=40){const h=w/2,s=4096/w,H=new Float32Array(w*h),d=new Uint8Array(w*h*4);for(let j=0;j<h;j++){for(let i=0;i<w;i++)H[j*w+i]=land((i+.5)*s-2048,(j+.5)*s-2340);if(j%yieldEach===0)await wait()}
  // walk away from the sun, column by column, carrying the height of the shadow along
  const S=new Float32Array(w*h),slope=.16/.93,fall=s*Math.hypot(1,slope)*SUNUP;for(let i=0;i<w;i++)for(let j=0;j<h;j++){const q=j*w+i;let up=-99;if(i){const v=Math.max(0,Math.min(h-1.001,j+slope)),a=v|0,f=v-a;up=S[a*w+i-1]*(1-f)+S[(a+1)*w+i-1]*f-fall}S[q]=Math.max(H[q],up);d[q*4]=255*(1-ss(.15,2.6,S[q]-H[q]))}await wait();
  const r=Math.round(28/s);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const at=(a,b)=>H[Math.max(0,Math.min(h-1,j+b))*w+Math.max(0,Math.min(w-1,i+a))],m=(at(r,0)+at(-r,0)+at(0,r)+at(0,-r)+at(r*2,0)+at(-r*2,0)+at(0,r*2)+at(0,-r*2))/8;d[(j*w+i)*4+1]=Math.max(0,Math.min(255,128+(H[j*w+i]-m)*22));d[(j*w+i)*4+2]=255;d[(j*w+i)*4+3]=255}
  for(const o of hillRoads)for(let i=1;i<o.points.length;i++)splat(d,w,h,4096,2048,-2048,-2340,o.points[i-1],o.points[i],4,2);
  return tex(d,w,h)}

// ---------- for every 2 m: the middle and half width of the nearest avenue (row 0, by x) and street (row 1, by z), a number of its own, and whether it crosses the river
export function axes(){const n=EDGE,d=new Float32Array(n*8),av=AVENUES.map(a=>[a.x,a.w/2]);for(let x=1080;x<EDGE;x+=140)av.push([x,6.5],[-x,6.5]);
  const st=STREETS.map(s=>[s.z,s.w/2,BRIDGES.some(b=>b.z===s.z)?1:0]);[av,st].forEach((L,r)=>{for(let i=0;i<n;i++){const x=(i+.5)*2-EDGE;let b=0,m=1e9;L.forEach((l,k)=>{const v=Math.abs(x-l[0])-l[1];if(v<m){m=v;b=k}});d.set([L[b][0],L[b][1],b+1,L[b][2]||0],(r*n+i)*4)}});
  const t=new THREE.DataTexture(d,n,2,THREE.RGBAFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.NearestFilter;t.needsUpdate=true;return t}

// ---------- the shader. HI is the PC version: relief, no visible repeats, fine cracks
const f=(x,n=4)=>x.toFixed(n);
const PARS=`
varying vec3 vW;varying vec3 vGN;uniform sampler2D uN,uWorld,uCity,uHill;uniform highp sampler2D uAx;uniform highp sampler2DArray uCol;
#ifdef HI
uniform highp sampler2DArray uDat;
#endif
float gRuf,gAO,gSun;vec3 gN;float w[7];vec3 tint[7];
const float kS[7]=float[7](${LAYERS.map(l=>f(1/l[1])).join()});
float hs(vec2 p){p=fract(p*vec2(.1031,.1130)+.071);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec4 T(vec2 p,float s){return texture2D(uN,p*s);}
void put(int i,float k,vec3 t){k=clamp(k,0.,1.);for(int j=0;j<7;j++)w[j]*=1.-k;tint[i]=mix(tint[i],t,k/max(w[i]+k,1e-4));w[i]+=k;}
// how much of a pixel px wide a line w wide covers, d from its middle. Exact, so lines thin out with distance and never sparkle
float ln(float d,float w,float px){return clamp((min(d+px*.5,w*.5)-max(d-px*.5,-w*.5))/px,0.,1.);}
float per(float x,float t,float w,float px){return mix(ln(mod(x+t*.5,t)-t*.5,w,px),w/t,smoothstep(.4,.9,px/t));} // the same line again every t metres
float ed(float d,float px){return clamp(.5-d/px,0.,1.);} // 1 where d is below 0
float box(vec2 d,vec2 h,vec2 px){return ln(d.x,h.x*2.,px.x)*ln(d.y,h.y*2.,px.y);}
#ifdef HI
mat2 spin(float a){float t=fract(sin(a*12.99+4.1)*437.5)*6.2832,c=cos(t),s=sin(t);return mat2(c,s,-s,c);}
void pick(float a,float L,vec2 uv,vec2 dx,vec2 dy,out vec4 c,out vec4 d){mat2 M=spin(a);vec2 q=M*uv+fract(sin(vec2(3.1,7.3)*(a+1.7))*43.7),x=M*dx,y=M*dy;
  c=textureGrad(uCol,vec3(q,L),x,y);d=textureGrad(uDat,vec3(q,L),x,y);vec2 n=(d.xy-.5)*vec2(1.,-1.)*M;d.xy=n*vec2(1.,-1.)+.5;}
// the picture jumps to a new place and turn every few metres, following noise, so it never repeats in rows
void lay(int i,vec2 uv,vec2 dx,vec2 dy,float k,out vec4 c,out vec4 d){float l=k*8.,a=floor(l),f=smoothstep(.30,.70,l-a),L=float(i);
  if(f<.004)pick(a,L,uv,dx,dy,c,d);else if(f>.996)pick(a+1.,L,uv,dx,dy,c,d);
  else{vec4 c1,c2,d1,d2;pick(a,L,uv,dx,dy,c1,d1);pick(a+1.,L,uv,dx,dy,c2,d2);f=smoothstep(0.,1.,clamp(f+(c2.a-c1.a)*2.*f*(1.-f),0.,1.));c=mix(c1,c2,f);d=mix(d1,d2,f);}}
#endif
// street paint on one road: u across from the middle, h half width, j metres to the crossing kerb, v along it, right: 1 on the side that drives towards the crossing
vec2 marks(float u,float h,float j,float v,float right,float pu,float pv){float U=abs(u),w=0.,y=0.,open=smoothstep(5.2,5.6,j),dash=per(v,11.,3.4,pv);
  if(h>12.){y=ln(U-1.75,.17,pu)+per(v,5.5,1.8,pv)*ln(U-1.42,.15,pu);w=dash*ln(U-5.1,.17,pu)+dash*ln(U-8.2,.15,pu);}
  else if(h>9.5){y=ln(U-.17,.15,pu);w=dash*ln(U-3.7,.17,pu)+ln(U-7.4,.13,pu);}
  else if(h>8.){y=ln(U-.17,.15,pu);w=dash*ln(U-3.5,.16,pu)+ln(U-6.6,.13,pu);}
  else{y=ln(U-.16,.13,pu);w=ln(U-4.2,.11,pu)*per(v+2.,6.4,1.1,pv);}
  float lane=h>12.?6.6:h>9.5?1.9:h>8.?1.9:2.1;w+=per(v,6.4,.12,pv)*smoothstep(12.,12.1,j)*ed(abs(U-h+1.3)-1.05,pu)*step(h,12.);
  w*=open;y*=open;
  // a ladder crossing, a stop line on the side that drives up to it, and an arrow in the lane
  w+=ed(abs(j-2.7)-1.45,pv)*per(u,1.2,.56,pu)*ed(U-h+.7,pu);w+=ed(abs(j-5.1)-.24,pv)*right*ed(U-h+.5,pu)*step(.25,U);
  float a=U-lane,q=j-9.5;w+=right*(ln(a,.16,pu)*ed(abs(q)-1.1,pv)+ed(abs(a)-(q+1.9)*.36,pu)*ed(abs(q+1.35)-.55,pv))*step(8.,h);
  return clamp(vec2(w,y),0.,1.);}
`;
const BODY=`
{vec2 P=vW.xz,Pdx=dFdx(P),Pdy=dFdy(P),px=max(abs(Pdx)+abs(Pdy),vec2(.003));float pm=max(px.x,px.y),D=length(vViewPosition),far=smoothstep(16.,70.,D);vec3 gn=normalize(vGN+vec3(0.,1e-4,0.));
float a1=T(P,.0037).r,a2=T(P,.019).g,a3=T(P,.33).g,b1=T(P.yx,.031).r,b2=T(P,.13).g,key=T(P,.021).r*.75+T(P.yx,.083).r*.25;
for(int i=0;i<7;i++){w[i]=0.;tint[i]=vec3(1.);}
vec4 ax=texelFetch(uAx,ivec2(clamp(int(floor((P.x+${f(EDGE,1)})*.5)),0,${EDGE-1}),0),0),az=texelFetch(uAx,ivec2(clamp(int(floor((P.y+${f(EDGE,1)})*.5)),0,${EDGE-1}),1),0);
float dx=P.x-ax.x,dz=P.y-az.x,aA=abs(dx)-ax.y,aS=abs(dz)-az.y,ra=P.x-26.*sin(P.y/210.),a=abs(ra),bd=max(abs(abs(P.x)-800.)-120.,abs(P.y)-150.);
if(P.y<-330.||P.y>560.)aA=1e3;
float span=az.a>.5&&aS<3.?1.:0.,riv=P.y>-425.&&P.y<650.?1.:0.,rim=a-32.;
// metres outside the nearest kerb, with rounded corners
float rd=min(aA,aS);if(aA<2.4&&aS<2.4&&min(aA,aS)>0.)rd=2.4-length(vec2(2.4)-vec2(aA,aS));if(bd<0.)rd=50.;if(riv>.5&&rim<3.2&&span<.5)rd=max(rd,3.2-rim);
float town=P.y>-343.5&&P.y<572.5?1.:0.;
vec4 W=abs(P.x)<1020.&&abs(P.y)<1020.?texture2D(uWorld,(P+(vec2(b2,a3)-.5)*vec2(1.6))/2048.+.5):vec4(1.,0.,0.,0.),hl=vec4(1.,.5,1.,1.);
gSun=1.;float joint=0.,paint=0.,yel=0.,dark=1.,wet=0.,bush=0.,relief=1.,edgeAO=1.,pool=0.;vec3 stain=vec3(1.),paintC=vec3(.80,.78,.72);
vec3 face=gn;if(riv>.5&&rim<1.5){vec3 q=cross(dFdx(vW),dFdy(vW));float l=dot(q,q);if(l>1e-14){q/=sqrt(l);face=dot(q,cameraPosition-vW)<0.?-q:q;}}
float wall=riv*step(rim,.6)*step(face.y,.6),sloped=step(face.y,.96)*(1.-wall);
vec2 Q=P,Qx=Pdx,Qy=Pdy;if(wall>.5){Q=vec2(P.x+P.y,-vW.y);Qx=vec2(Pdx.x+Pdx.y,-dFdx(vW.y));Qy=vec2(Pdy.x+Pdy.y,-dFdy(vW.y));}
float grain=.86+.28*a2;
if(P.y<-300.){hl=texture2D(uHill,(P+vec2(2048.,2340.))/vec2(4096.,2048.));gSun=hl.r;}
// ---------- bare ground: dust, grit and dry weeds
vec3 straw=mix(vec3(.86,.85,.76),vec3(1.16,1.12,.98),clamp(a2*1.2-.1,0.,1.)),dust=mix(vec3(.92,.91,.88),vec3(1.08,1.06,1.02),b1);
w[3]=1.;tint[3]=dust;put(4,smoothstep(.34,.70,b1*.55+b2*.45),dust*.98);put(0,smoothstep(.50,.86,key*.5+a1*.35+b2*.2)*.7,straw*.94);
if(P.y<-335.){ // ---------- hills: tawny grass, dark scrub that likes the gullies, worn ridges, rock where it is steep
  float up=smoothstep(-335.,-450.,P.y+(b1-.5)*60.),rdg=(hl.g-.5)*2.,dry=clamp(rdg*1.3+.3+(a1-.5)*1.2,0.,1.),north=clamp(-gn.z*2.2+.45-gn.x*.7,0.,1.);
  put(0,up*(1.-.55*dry*smoothstep(.42,.62,b1)),mix(vec3(.98,.92,.72),vec3(1.40,1.27,.94),clamp(dry*.75+a2*.5-.12,0.,1.)));tint[3]=mix(tint[3],vec3(1.24,1.08,.88),up);tint[4]=mix(tint[4],vec3(1.24,1.06,.84),up);
  float steep=smoothstep(.885,.79,gn.y+(b2-.5)*.10);put(5,steep*up,mix(vec3(.92,.84,.74),vec3(1.32,1.2,1.02),b1));
  float dens=clamp(.80-rdg*.9+(north-.5)*.75+(a1-.5)*2.1+(b1-.5)*.7,0.,1.)*up*(1.-steep*.8);
  // three sizes of bush. The light side is found by looking again a step towards the sun
  vec2 l=vec2(-.9,.16);float th=mix(.93,.34,dens),s1=T(P,.0205).b,s2=T(P.yx+7.3,.047).b,sd=max(s1,s2*.93),se=max(T(P+l*1.1,.0205).b,T(P.yx+7.3+l.yx*.6,.047).b*.93);
  bush=smoothstep(th,th+.10+min(.2,pm*.05),sd+(a3-.5)*.16)*smoothstep(.03,.22,dens);float lit=clamp(.5+(sd-se)*1.6,0.,1.);
  stain=mix(stain,mix(vec3(.20,.245,.17),vec3(.58,.62,.42),clamp(lit*.8+a2*.35-.12,0.,1.)),bush*mix(.55,.95,smoothstep(12.,70.,D)));
  // grass between the bushes in their shadow
  stain*=1.-.35*(1.-bush)*smoothstep(th-.02,th+.15,T(P+l*2.4,.0205).b)*smoothstep(.03,.22,dens);
  // the roads up: narrow, sun-bleached, with soft dusty edges
  float hr=(abs(P.x)<1015.&&P.y>-1015.?texture2D(uWorld,P/2048.+.5).r:hl.b)*12.,he=hr+(b2-.5)*.7-3.5;if(hr<11.){float k=1.-smoothstep(1.2,3.6,he+(b1-.5)*2.);put(4,k,vec3(1.3,1.18,1.));stain=mix(stain,vec3(1.),k);bush*=1.-k;k=ed(he,max(pm,.12));put(1,k,vec3(.80,.80,.69)*grain);
    stain=mix(stain,vec3(1.),k);yel=ln(abs(hr)-.14,.12,pm)*k*.8;stain*=1.-.12*k*ln(hr-1.8,.8,pm);}
}else if(abs(P.x)<1020.&&P.y<586.){ // ---------- yards behind and between the buildings
  vec4 c=texture2D(uCity,(P+vec2(1024.,384.))/vec2(2048.,1024.));float e=.05+pm*.12;
  put(0,smoothstep(.10,.34,c.r+(b1-.5)*.26+(b2-.5)*.2)*(1.-c.b)*.95,mix(vec3(1.08,1.05,.90),vec3(.66,.80,.52),smoothstep(.36,.72,c.r+(a2-.5)*.3)));
  float y=smoothstep(.29-e,.29+e,c.g);put(1,y,vec3(.80,.79,.71)*(.84+.32*b1));
  float q=mod(P.y,17.),bay=smoothstep(.80,.88,c.g)*(1.-smoothstep(.1,.25,c.a));paint+=bay*max(per(P.x,2.7,.12,px.x)*(ed(abs(q-3.)-2.5,px.y)+ed(abs(q-14.)-2.5,px.y)),0.)*.8;
  stain*=1.-.22*bay*smoothstep(.35,.8,T(P,.21).b)*(1.-smoothstep(1.6,2.4,min(abs(q-3.),abs(q-14.))));
  float k=smoothstep(.5-e*1.6,.5+e*1.6,c.b);put(2,k,vec3(1.18,1.13,1.03)*(.90+.2*hs(floor(P/3.))));joint=max(joint,k*max(per(P.x,3.,.035,px.x),per(P.y,3.,.035,px.y)));
  pool=smoothstep(.76,.86,min(c.r,c.b));edgeAO*=1.-.50*c.a*c.a;
  if(P.x>550.&&P.x<650.&&P.y>330.&&P.y<430.)stain*=mix(vec3(1.),vec3(.33,.29,.26),smoothstep(.55,.72,T(P,.043).r*.6+b2*.4)*.85); // oil soaked into the field
}else if(P.y<575.){ // ---------- past the edge of the map: roofs and yards painted flat, only ever seen from far off
  vec2 cell=vec2(20.,17.),id=floor(P/cell),q=abs(P-(id+.5)*cell)-cell*(.24+.16*vec2(hs(id),hs(id+7.)));float h=hs(id+3.),r=ed(max(q.x,q.y),pm)*step(.22,h)*step(6.,rd);put(1,.75,vec3(1.05,.98,.88));put(2,r,mix(vec3(1.35,1.27,1.12),h>.8?vec3(1.08,.80,.66):vec3(.86,.84,.82),step(.5,h)));vec2 e=P-vec2(5.,0.)-(id+.5)*cell;dark*=1.-.45*(1.-r)*step(.22,h)*step(4.,rd)*ed(max(abs(e.x)-cell.x*.32,q.y),pm);}
// ---------- the beach
if(P.y>570.){float s=smoothstep(573.,583.,P.y+(b1-.5)*9.);put(4,s,mix(vec3(1.60,1.50,1.30),vec3(1.86,1.76,1.54),a2));stain=mix(stain,vec3(1.),s);
  float y=vW.y+(b1-.5)*.55+(b2-.5)*.18;wet=smoothstep(.95,.12,y)*s;stain*=mix(vec3(1.),vec3(.45,.46,.47),wet);
  stain*=1.-.35*s*smoothstep(.13,.0,abs(y-1.25))*smoothstep(.45,.7,b2+.1); // the line of weed the last tide left
  float t=abs(fract((P.y-612.-7.*sin(P.x/71.)-3.*sin(P.x/23.))/11.)-.5)*11.;stain*=1.-.16*s*(1.-wet)*ln(abs(t-1.)-.0,.45,pm)*smoothstep(.45,.6,a1)*step(P.y,665.);
  if(rim>1.){float bp=abs(P.y-592.-3.*sin(P.x/38.))-2.1,k=ed(bp+(b2-.5)*.35,max(pm,.1));put(2,k,vec3(1.26,1.18,1.05));joint=max(joint,k*per(P.x,3.,.04,px.x));yel=max(yel,.7*k*ln(bp+2.1,.12,px.y)*per(P.x,4.,1.6,px.x));}}
// ---------- streets and pavements
float grime=1.;
if(town>.5&&rd<3.2){float k=ed(rd-3.,pm);vec2 s=floor(P/1.5);put(2,k,vec3(1.30,1.24,1.13)*(.88+.17*hs(s)+.10*(a2-.5)));stain=mix(stain,vec3(1.),k);joint=mix(joint,max(per(P.x,1.5,.03,px.x),per(P.y,1.5,.03,px.y)),k);edgeAO=mix(edgeAO,1.-.3*(1.-edgeAO),k*.0);
  // the kerb: a pale edge, a dark face, and a gutter. Some lengths are painted red
  float red=step(.80,hs(vec2(floor(P.x/14.)+ax.b,floor(P.y/14.)+az.b)))*smoothstep(.35,.55,b2+.12);
  float kerb=ln(rd-.10,.20,pm);stain*=mix(vec3(1.),mix(vec3(1.16),vec3(1.05,.42,.34),red),kerb);joint*=1.-kerb;stain*=1.-.55*ln(rd+.05,.10,pm);
  float road=ed(rd,pm);bool av=aA<=aS;bool cross_=aA<0.&&aS<0.;float u=av?dx:dz,h=av?ax.y:az.y,j=av?max(aS,0.):max(aA,0.),v=av?P.y:P.x,pu=av?px.x:px.y,pv=av?px.y:px.x,right=step(0.,av?dx*dz:-dx*dz);
  if(road>0.){float U=abs(u);put(1,road,vec3(.67,.67,.60)*(.90+.20*a2)*(h>9.5?.93:1.));joint*=1.-road;
    // old patches, each laid on its own day
    vec2 q=vec2(v/8.3,u/3.1+.5),id=floor(q),fr=abs(fract(q)-.5);float n=hs(id+vec2(ax.b*7.,az.b*13.)),in_=ed((max((fr.x-.5+.32*fract(n*17.))*8.3,(fr.y-.5+.2*fract(n*31.))*3.1)),pm)*step(.80,n);stain*=mix(1.,n>.92?1.20:.74,in_*road);stain*=1.-.35*road*step(.80,n)*ln(max((fr.x-.5+.32*fract(n*17.))*8.3,(fr.y-.5+.2*fract(n*31.))*3.1),.07,pm);
    // tyres polish two tracks in each lane, and oil drips between them
    float lw=h>12.?3.3:h>9.5?3.6:3.4,lc=mod(U-(h>12.?1.75:.2),lw)-lw*.5;grime=1.+.04*(1.-smoothstep(.2,.7,abs(abs(lc)-.8)))-.08*(1.-smoothstep(.0,.8,abs(lc)))*smoothstep(.3,.7,b1);stain*=mix(1.,cross_?.93:grime,road*step(U,h-1.));
    if(!cross_&&!(riv>.5&&!av&&rim<9.)&&bd>9.){vec2 m=marks(u,h,j,v,right,pu,pv);paint=max(paint*(1.-road),m.x);yel=max(yel,m.y);}
    // gutter dirt, drains, manholes
    stain*=1.-.30*road*smoothstep(-.9,-.05,rd)*(.5+b2);
    vec2 g=vec2(v,u-h*.42)-vec2((floor(v/46.)+.5)*46.+14.*(hs(vec2(floor(v/46.),ax.b+az.b*5.))-.5),0.);float mh=length(g);stain*=1.-.45*ed(mh-.42,pm)*road+.25*ln(mh-.5,.08,pm)*road;
  }else road=0.;}
// ---------- cracks run with tar, over anything hard
float hard=clamp(w[1]+w[2]*.6,0.,1.);
#ifdef HI
if(hard>.05&&pm<.5){float n=textureLod(uN,P*.031,2.6).r+.03*(a3-.5),fw=max(fwidth(n),1e-4),d=abs(n-.5)*pm/fw,m=textureLod(uN,P.yx*.047+.3,2.4).r+.03*(a3-.5),fm=max(fwidth(m),1e-4),e=abs(m-.47)*pm/fm;float cr=ln(d,.05+.05*b2,pm)*smoothstep(.35,.6,b1)+ln(e,.03,pm)*.7*smoothstep(.5,.3,b1);stain*=1.-.62*min(cr,1.)*hard*(1.-smoothstep(.2,.5,pm));}
#endif
// ---------- the storm drain: long concrete slabs, streaked banks, silt and a thread of water
if(riv>.5&&rim<3.4){float mouth=1.-smoothstep(590.,612.,P.y+(b1-.5)*18.+a*.2),k=ed(rim-3.,pm)*mouth*(1.-span*step(0.,rim));put(2,k,vec3(1.08,1.07,1.02));stain=mix(stain,vec3(1.),k);paint*=1.-k;yel*=1.-k;edgeAO=mix(edgeAO,1.,k);
  joint=mix(joint,max(per(P.y,7.5,.06,px.y),max(ln(a-18.,.12,px.x),ln(a-32.,.10,px.x))),k);vec2 s=vec2(floor(P.y/7.5),a<18.?floor(ra/6.):sign(ra)*20.);stain*=mix(1.,.90+.20*hs(s),k);
  float bank=k*step(18.,a)*step(rim,0.)*sloped,fl=k*step(a,18.);
  // years of run-off down the banks, thin at the top and wide at the foot
  float st=T(vec2(P.y+a*.05,a*.16),.047).g*.55+T(vec2(P.y*2.7,a*.22),.05).g*.25+b1*.35;stain*=mix(vec3(1.),vec3(.76,.73,.68),bank*smoothstep(.50,.80,st+(25.-a)*.010));stain*=mix(1.,.80+.4*a2,k*(1.-.5*fl));stain*=1.-.35*k*wall*smoothstep(.4,.9,T(vec2(P.y+P.x,vW.y*.4),.03).g);
  // square patches of paint rolled over whatever was sprayed there
  vec2 pq=vec2(P.y/9.,(a-24.)/6.+.5),pi=vec2(floor(pq.x),sign(ra));float h=hs(pi+11.);vec2 pf=vec2((fract(pq.x)-.5)*9.,a-23.5);float pt=box(pf,vec2(1.4+2.6*fract(h*13.),1.1+1.*fract(h*29.)),px.yx)*step(.70,h)*bank;stain*=mix(vec3(1.),h>.9?vec3(.80,.86,.92):h>.8?vec3(1.24,1.18,1.08):vec3(.78,.76,.74),pt*.8);
  // the wet mark either side of the low channel, and silt drying on the floor
  float ch=ed(a-2.4,pm),damp=smoothstep(6.5,2.6,a+(T(vec2(P.y*.3,ra),.06).r-.5)*7.);stain*=mix(vec3(1.),vec3(.52,.50,.43),fl*damp);put(4,fl*(1.-ch)*smoothstep(.56,.74,b1*.6+T(vec2(P.y*.25,ra),.05).r*.5)*.7,vec3(.80,.82,.80));
  stain*=1.-.16*fl*ln(abs(ra-9.)-.9,.35,px.x)*smoothstep(.4,.6,a1+.1);
  wet=max(wet,k*ch*.999);if(ch>0.)stain=mix(stain,vec3(.30,.31,.24),ch*k);wet=max(wet,fl*damp*.45);
  // sunlight: the west rim shades the drain
  float drop=14.2-vW.y;drop=mix(15.5,8.,smoothstep(-385.,560.,P.y))-vW.y;float sh=smoothstep(-.35,.35,ra+32.-drop/${f(SUNUP)});if(rim<0.)gSun*=mix(sh,1.,smoothstep(600.,640.,P.y));
  if(P.y<-424.4&&gn.y<.9){vec2 o=vec2(abs(a-9.)-6.4,vW.y-(drop+vW.y)+2.2);dark*=1.-.92*ed(max(o.x,o.y),pm);}}
// ---------- the two bases: old hardstanding, patched, dusty, kept clear
if(bd<.6){float k=ed(bd+(b2-.5)*.8,max(pm,.1)),east=step(0.,P.x);vec2 s=floor(P/vec2(7.5,6.));float n=hs(s);
  put(2,k,vec3(1.20,1.14,1.03)*(.86+.22*n));stain=mix(stain,vec3(1.),k);edgeAO=mix(edgeAO,1.,k);paint*=1.-k;yel*=1.-k;joint=mix(joint,max(per(P.x,7.5,.07,px.x),per(P.y,6.,.07,px.y)),k);
  float slab=step(mix(.84,.78,east),n);put(1,k*slab*.8,vec3(1.02,1.02,.90)*(.9+.2*b1));
  float dt=smoothstep(.56,.72,T(P,.0061).r*.55+b1*.30+b2*.15+.03*east);put(4,k*dt*.8,vec3(1.0,1.02,1.0));put(3,k*smoothstep(.62,.80,T(P.yx,.0083).r*.6+b2*.4)*.7,vec3(1.0,.98,.93));joint*=1.-k*dt*.9;
  stain*=mix(vec3(1.),vec3(.58,.55,.52),k*smoothstep(.62,.80,T(P,.014).g*.6+b2*.35)*.7); // oil and old tyre marks
  // parking bays round the west lot, rails let into the ground along the far side of the east yard
  float worn=k*smoothstep(.30,.60,b2*.5+b1*.45+.10)*(1.-dt*.8);vec2 L=vec2(abs(P.x)-800.,P.y);
  paint=max(paint,worn*(1.-east)*.72*(per(L.x,2.8,.13,px.x)*max(ed(abs(abs(L.y)-140.)-2.7,px.y),ed(abs(abs(L.y)-72.)-5.2,px.y))*ed(abs(L.x)-101.,px.x)+ln(abs(L.y)-72.,.13,px.y)*ed(abs(L.x)-101.,px.x)));
  paint=max(paint,worn*.6*ln(max(abs(L.x)-108.,abs(L.y)-127.),.2,pm));
  float tr=min(abs(L.x-112.),min(abs(L.x-106.),abs(L.x+110.)))*1.,rl=k*east*ln(abs(tr-.72),.09,px.x);stain*=1.-.35*k*east*ed(tr-1.3,px.x);stain=mix(stain,vec3(1.5,1.35,1.2),rl*.9);
  stain*=1.-.4*ln(bd+.3,.5,pm);}
// ---------- the war: thrown dust, burns and shell holes
float spill=W.a*(P.y>-335.?1.:0.);if(spill>.02){float k=smoothstep(.30,.95,spill+(b1-.5)*.7+(b2-.5)*.35);put(3,k*.72,vec3(1.18,1.13,1.06));put(4,k*.25,vec3(1.2,1.14,1.05));paint*=1.-k*.6;yel*=1.-k*.6;joint*=1.-k*.6;stain=mix(stain,vec3(1.),k*.3);}
vec2 dent=vec2(0.);
if(W.b>.01||W.g>.01){float s=smoothstep(.08,.75,W.b+(b2-.5)*.34+(b1-.5)*.22);stain*=mix(vec3(1.),vec3(.30,.275,.26),s*.85);paint*=1.-s*.8;yel*=1.-s*.8;put(6,smoothstep(.55,.95,s+(a3-.5)*.4)*.55,vec3(1.25));
  float c=W.g+(b2-.5)*.05;if(W.g>.01){float hole=smoothstep(.55,.63,c),lip=smoothstep(.44,.54,c)*(1.-hole),spr=smoothstep(.05,.45,c+(T(P,.23).b-.5)*.3)*(1.-hole);
    put(3,spr*.6,vec3(.86,.84,.80));put(4,hole*.95,vec3(.56,.52,.47));put(3,lip*.85,vec3(1.0,.97,.92));paint*=1.-max(hole,spr);yel*=1.-max(hole,spr);joint*=1.-max(hole,lip);stain=mix(stain,vec3(1.),max(hole,lip)*.8);stain*=1.-.45*smoothstep(.62,.95,c);
    vec2 u=P/2048.+.5;float g=texture2D(uWorld,u).g;vec2 gr=vec2(texture2D(uWorld,u+vec2(6e-4,0.)).g-g,texture2D(uWorld,u+vec2(0.,6e-4)).g-g);dent=gr*1.25*(hole+smoothstep(.62,.55,c)*smoothstep(.35,.54,c)*-1.3);}}
// ---------- add the surfaces up
float top=0.;vec4 C[7],N[7];const mat2 R=mat2(.83,.557,-.557,.83);
for(int i=0;i<7;i++){C[i]=vec4(0.);N[i]=vec4(.5,.5,.9,1.);if(w[i]<.02)continue;float s=kS[i];
  #ifdef HI
  lay(i,Q*s,Qx*s,Qy*s,key,C[i],N[i]);
  if(far>.01){vec4 c,d;float q=s*.31;lay(i,R*Q*q,R*Qx*q,R*Qy*q,b1,c,d);C[i]=mix(C[i],c,far*.6);d.xy=((d.xy-.5)*vec2(1.,-1.)*R)*vec2(1.,-1.)+.5;N[i]=mix(N[i],d,far*.6);}
  #else
  C[i]=mix(texture(uCol,vec3(Q*s,float(i))),texture(uCol,vec3(R*Q*s*.31+.37,float(i))),.35+.3*far);
  #endif
  if(i!=1&&i!=2)C[i].rgb=mix(vec3(dot(C[i].rgb,vec3(.3,.6,.1)))*vec3(1.04,1.,.88),C[i].rgb,.45); // the low sun warms everything again
  if(i==2)C[i].rgb=mix(vec3(.200,.203,.190),C[i].rgb,.62);
  top=max(top,w[i]+C[i].a*.4*min(1.,w[i]*6.));}
vec3 col=vec3(0.),off=vec3(0.);float sum=0.,ruf=0.,ao=0.,depth=mix(.16,.55,far)+.3*smoothstep(80.,400.,D);
for(int i=0;i<7;i++){if(w[i]<.02)continue;float k=max(w[i]+C[i].a*.4*min(1.,w[i]*6.)-top+depth,0.);sum+=k;col+=C[i].rgb*tint[i]*k;ruf+=N[i].b*k;ao+=N[i].a*k;off+=vec3(N[i].x-.5,0.,.5-N[i].y)*2.*k;}
sum=max(sum,1e-4);col/=sum;ruf/=sum;ao/=sum;off/=sum;
col*=stain*(1.-.42*joint)*dark;
// worn paint: rubbed through where the ground is roughest
float rub=smoothstep(.26,.60,b2*.40+a3*.30+b1*.28+(T(P,1.7).a-.5)*.45*(1.-far));col=mix(col,vec3(.60,.585,.54),clamp(paint,0.,1.)*(.24+.54*rub));col=mix(col,vec3(.50,.36,.14),clamp(yel,0.,1.)*(.26+.54*rub));
// what is left in the pools
if(pool>0.){col=mix(col,mix(vec3(.10,.30,.33),vec3(.17,.20,.10),smoothstep(.45,.6,hs(floor(P/11.)))),pool*.9);wet=max(wet,pool);}
// broad warm and cool patches, so no two blocks match
col*=mix(vec3(.93,.95,.98),vec3(1.09,1.03,.95),smoothstep(.3,.7,a1));
#ifdef HI
float rough3d=1.-smoothstep(60.,300.,D)*.6;gN=gn;
#else
gN=gn;
#endif
// hard corners in the drain: the true face of each triangle, not the smoothed one
if(riv>.5&&rim<1.5)gN=face;
#ifdef HI
off.xz+=vec2(b2-.5,T(P,.17).g-.5)*.10;gN=normalize(gN+off*rough3d*(1.-wet*.85)+vec3(dent.x,0.,dent.y)+vec3(0.,1e-4,0.));
#else
gN=normalize(gN+vec3(dent.x,1e-4,dent.y));ruf=.85;ao=1.;
#endif
if(wet>.3){float t=U_T;vec2 r=vec2(T(P+vec2(0.,t*.35),.31).g-.5,T(P.yx-vec2(t*.22,0.),.27).g-.5);gN=normalize(gN+vec3(r.x,0.,r.y)*.10*wet);}
gRuf=mix(clamp(.84+(ruf-.55)*.35-.08*w[1],.66,1.),.13,wet*wet);
gAO=ao*edgeAO;diffuseColor.rgb=max(col,vec3(.002))*mix(1.,ao,.3)*mix(1.,edgeAO,.6);}
`;
export function paint(tex,low){const m=new THREE.MeshStandardMaterial({roughness:.95,envMapIntensity:.75});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,tex);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vGN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vGN=normal;');
    s.fragmentShader=(low?'':'#define HI\n')+s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uT;\n#define U_T uT\n'+PARS).replace('#include <color_fragment>',BODY)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRuf;').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')
      // the hills and the drain are too big for the shadow picture, so their own shade is worked out here and there is one sun to dim
      .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\nreflectedLight.directDiffuse*=gSun;reflectedLight.directSpecular*=gSun;')
      .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=gAO;reflectedLight.indirectSpecular*=gAO*.6;')};
  m.customProgramCacheKey=()=>'la-ground'+(low?'-low':'');return m}
