// The ground of the map: one mesh, finest in the town and the craters, coarser out to sea, painted with six photographed surfaces.
import * as THREE from 'three';
import {U,HEAD,SEA,roadS,roadD,initNoise} from '../world.js';
import {SIZE,CRATERS,height,cover} from './land.js';
// photographed surfaces, and how many metres one picture covers
const LAYERS=[['soil',2.3],['track',2.4],['gravel',1.9],['rubble',2.7],['burnt',1.7],['rock',3.2]];
const HALF=2048,wait=()=>new Promise(r=>setTimeout(r,0));

// ---------- mesh: start with two triangles and keep halving the worst one, always together with its neighbour so there are no cracks
// in short pieces, so that the menu still answers while the map is made
export async function shape(most,fine,own={}){
  // longest side allowed at a place
  const lie=own.height||height,ease=own.ease??.012,want=own.want||((x,z,h)=>{if(h<SEA-4)return 40+Math.hypot(x,z)*.12;for(const k of CRATERS)if((x-k.x)**2+(z-k.z)**2<(k.r*1.9)**2)return .55*fine;
    const s=roadS(x,z),d=Math.abs(roadD(x,z));if(s>22&&s<146&&d<54)return 1.05*fine;
    const o=Math.max(Math.abs(x),Math.abs(z))-SIZE/2;return o<8?2.1*fine:4+o*.1});
  const N=most*2+16,V=most,VA=new Int32Array(N),VL=new Int32Array(N),VR=new Int32Array(N),NL=new Int32Array(N).fill(-1),NR=new Int32Array(N).fill(-1),NB=new Int32Array(N).fill(-1),CH=new Int32Array(N).fill(-1),MH=new Float32Array(N),key=new Float32Array(N);
  const X=new Float64Array(V),Y=new Float64Array(V),Z=new Float64Array(V);let nv=0,nt=0,live=0;const vert=(x,y,z)=>{X[nv]=x;Y[nv]=y;Z[nv]=z;return nv++};
  const heap=[];const push=t=>{let i=heap.length;heap.push(t);while(i){const p=i-1>>1;if(key[heap[p]]>=key[t])break;heap[i]=heap[p];i=p}heap[i]=t};
  const pop=()=>{const top=heap[0],t=heap.pop(),n=heap.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&key[heap[c+1]]>key[heap[c]])c++;if(key[heap[c]]<=key[t])break;heap[i]=heap[c];i=c}heap[i]=t}return top};
  const tri=(a,l,r)=>{VA[nt]=a;VL[nt]=l;VR[nt]=r;live++;return nt++};
  const rate=t=>{const l=VL[t],r=VR[t],x=(X[l]+X[r])/2,z=(Z[l]+Z[r])/2,b=NB[t];const h=MH[t]=b>=0&&NB[b]===t&&key[b]>0?MH[b]:lie(x,z);
    const len=Math.hypot(X[l]-X[r],Z[l]-Z[r]),k=len/want(x,z,h);let e=Math.abs(h-(Y[l]+Y[r])/2)/(1+Math.max(0,Math.hypot(x,z)-60)*ease);if(h<SEA-4)e*=.02;
    key[t]=1e-6+(k>1?1e3*k:len<.7*fine?0:e);push(t)};
  const swap=(t,a,b)=>{if(t<0)return;if(NB[t]===a)NB[t]=b;else if(NL[t]===a)NL[t]=b;else if(NR[t]===a)NR[t]=b};
  const cut=(t,m)=>{const c=tri(m,VA[t],VL[t]),d=tri(m,VR[t],VA[t]);CH[t]=c;live--;NB[c]=NL[t];NL[c]=d;NB[d]=NR[t];NR[d]=c;swap(NL[t],t,c);swap(NR[t],t,d);return c};
  const split=t=>{if(CH[t]>=0)return;if(NB[t]>=0&&NB[NB[t]]!==t)split(NB[t]);const b=NB[t],l=VL[t],r=VR[t],m=vert((X[l]+X[r])/2,MH[t],(Z[l]+Z[r])/2),c=cut(t,m);
    if(b>=0){const e=cut(b,m);NR[c]=e+1;NL[c+1]=e;NR[e]=c+1;NL[e+1]=c;rate(e);rate(e+1)}rate(c);rate(c+1)};
  const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>vert(x*HALF,lie(x*HALF,z*HALF),z*HALF));
  const a=tri(q[0],q[3],q[1]),b=tri(q[2],q[1],q[3]);NB[a]=b;NB[b]=a;rate(a);rate(b);
  let clock=performance.now();while(live<most-64&&heap.length){if(!(live&63)&&performance.now()-clock>24){await wait();clock=performance.now()}const t=pop();if(CH[t]<0)split(t)}
  // write the triangles out in walking order, so neighbours lie together in memory
  const id=new Int32Array(nv).fill(-1),P=new Float32Array(nv*3),I=new Uint32Array(live*3),todo=[b,a];let p=0,i=0;
  const at=v=>{if(id[v]<0){P[p*3]=X[v];P[p*3+1]=Y[v];P[p*3+2]=Z[v];id[v]=p++}return id[v]};
  while(todo.length){const t=todo.pop();if(CH[t]>=0){todo.push(CH[t]+1,CH[t]);continue}I[i++]=at(VA[t]);I[i++]=at(VL[t]);I[i++]=at(VR[t])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(I,1));g.computeVertexNormals();return g}

// ---------- pictures: unpacked once into two stacks. Colour with height, and normal x, normal y, roughness, shade
const canvas=(w,h)=>{if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c}; // older Safari has no OffscreenCanvas
// names: the six to use, in the same order as LAYERS, for a map that has other ground
export async function pictures(base,names=LAYERS.map(l=>l[0])){
  const S=2048,A=S*S*4,col=new Uint8Array(A*LAYERS.length),dat=new Uint8Array(A*LAYERS.length);
  const read=async(name,w,h,W=w,Hh=h)=>{const r=await fetch(`${base}ground/${name}.webp`);if(!r.ok)throw new Error(`${name}: ${r.status}`);
    const b=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=canvas(W,Hh),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
    if(W===w)x.drawImage(b,0,0);else for(let i=0;i<3;i++)x.drawImage(b,i*w/3,0,w/3,h,i*W/3,0,W/3,Hh);b.close();return new Uint32Array(x.getImageData(0,0,W,Hh).data.buffer)};
  await Promise.all(names.map(async(n,k)=>{const[c,m,d]=await Promise.all([read(n+'-color',S,S),read(n+'-normal',S*2,S),read(n+'-data',S*1.5,S/2,S*3,S)]);
    const C=new Uint32Array(col.buffer,k*A,S*S),D=new Uint32Array(dat.buffer,k*A,S*S);
    for(let y=0,i=0;y<S;y++){const a=y*S*2,b=y*S*3;for(let x=0;x<S;x++,i++){C[i]=c[i]&0xffffff|(d[b+x]&255)<<24;D[i]=m[a+x]&255|(m[a+S+x]&255)<<8|(d[b+S+x]&255)<<16|(d[b+S*2+x]&255)<<24}}}));
  const make=(d,srgb)=>{const t=new THREE.DataArrayTexture(d,S,S,LAYERS.length);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
  return{col:make(col,true),dat:make(dat),bytes:A*LAYERS.length*2*4/3}}

// ---------- what lies where, from cover(): town, rubble, burnt, indoors
function mask(n){const d=new Uint8Array(n*n*4);for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const c=cover(((i+.5)/n-.5)*SIZE,((j+.5)/n-.5)*SIZE),k=(j*n+i)*4;d[k]=c.town*255;d[k+1]=c.rubble*255;d[k+2]=c.burnt*255;d[k+3]=c.inside*255}
  const t=new THREE.DataTexture(d,n,n);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}

const f=(x,n=4)=>x.toFixed(n),kx=Math.cos(HEAD),kz=Math.sin(HEAD);
const PARS=`
varying vec3 vW;varying vec3 vGN;uniform sampler2D uN,uMask;uniform highp sampler2DArray uCol,uDat;uniform vec2 uFoot;uniform float uSoft;
float gRuf,gAO;vec3 gN;
const vec2 kH=vec2(${f(kx,5)},${f(kz,5)});
const float kS[6]=float[6](${LAYERS.map(l=>f(1/l[1])).join()});
vec4 T(vec2 p,float s){return texture2D(uN,p*s);}
vec2 rd(vec2 p){float S=dot(p,kH);return vec2(S,-p.x*kH.y+p.y*kH.x-9.*(1.-cos(S/46.)));}
float rut(float y){float a=abs(abs(y)-1.43);return 1.-smoothstep(.16,.42,a)-.45*(smoothstep(.30,.46,a)-smoothstep(.46,.75,a));}
// one surface. The picture jumps to a new place every metre or two, following noise, so it never repeats in rows
mat2 spin(float a,int i){if(i==5)return mat2(1.);float t=fract(sin(a*12.99+4.1)*437.5)*6.2832,c=cos(t),s=sin(t);return mat2(c,s,-s,c);} // every jump also turns the picture, except on cliffs
void pick(float a,float L,int i,vec2 uv,vec2 dx,vec2 dy,out vec4 c,out vec4 d){mat2 M=spin(a,i);vec2 q=M*uv+fract(sin(vec2(3.1,7.3)*(a+1.7))*43.7),x=M*dx,y=M*dy;
  c=textureGrad(uCol,vec3(q,L),x,y);d=textureGrad(uDat,vec3(q,L),x,y);vec2 n=(d.xy-.5)*vec2(1.,-1.)*M;d.xy=n*vec2(1.,-1.)+.5;}
void lay(int i,vec2 uv,vec2 dx,vec2 dy,float k,out vec4 c,out vec4 d){
  float l=k*9.,a=floor(l),f=l-a,L=float(i);
  f=smoothstep(.30,.70,f);
  if(f<.004)pick(a,L,i,uv,dx,dy,c,d);
  else if(f>.996)pick(a+1.,L,i,uv,dx,dy,c,d);
  else{vec4 c1,c2,d1,d2;pick(a,L,i,uv,dx,dy,c1,d1);pick(a+1.,L,i,uv,dx,dy,c2,d2);
    f=smoothstep(0.,1.,clamp(f+(c2.a-c1.a)*2.2*f*(1.-f),0.,1.));c=mix(c1,c2,f);d=mix(d1,d2,f);}}
`;
const BODY=`
{vec2 P=vW.xz,Pdx=dFdx(P),Pdy=dFdy(P);vec3 Wdx=dFdx(vW),Wdy=dFdy(vW);float D=length(vViewPosition);vec3 gn=normalize(vGN+vec3(0.,1e-5,0.));
float a1=T(P,.0037).r,a2=T(P,.019).g,a3=T(P,.33).g,b1=T(P.yx,.031).r,b2=T(P,.13).g,key=T(P,.021).r*.75+T(P.yx,.083).r*.25;
vec2 wp=P+(vec2(b2,T(P.yx,.17).g)-.5)*2.6+(vec2(T(P,.047).r,T(P.yx,.043).r)-.5)*7.;vec4 m=texture2D(uMask,wp/${f(SIZE,1)}+.5);
vec2 r=rd(P);float ry=r.y+(b1-.5)*.35,ar=abs(ry);
m.b=texture2D(uMask,(P+(vec2(b2,T(P.yx,.17).g)-.5)*2.)/${f(SIZE,1)}+.5).b; // a scorch stays on its own crater
float st=smoothstep(.87,.66,gn.y+(b2-.5)*.10);
float road=1.-smoothstep(2.5,3.9,ar+(b2-.5)*2.2+(b1-.5)*1.4);
float town=smoothstep(.12,.62,m.r+(b2-.5)*.45);
float hump=(1.-smoothstep(.15,.8,ar+(b2-.5)*.9))*(1.-town)*smoothstep(6.,14.,length(P));
float bare=smoothstep(.56,.80,key*.7+b2*.35+.02);
float stones=smoothstep(.44,.60,b1*.55+b2*.45);
float w[6];
w[0]=1.;w[1]=0.;w[2]=0.;w[3]=0.;w[4]=0.;w[5]=0.;
w[2]=bare*.8;w[0]=1.-w[2];
{float k=town;w[0]*=1.-k*.96;w[2]=mix(w[2],mix(.25,.95,stones),k);w[1]=mix(w[1],mix(.85,.15,stones),k);}
{float k=road*(1.-hump*.7);w[0]*=1.-k;w[1]=mix(w[1],.9,k);w[2]=mix(w[2],.18+.45*stones*(1.-rut(ry)*.6),k);}
{float k=smoothstep(.22,.95,m.g*(.42+1.05*b1)+(b2-.5)*.75+(a3-.5)*.35);k*=.92-.70*road;w[0]*=1.-k;w[1]*=1.-k*.75;w[2]*=1.-k*.7;w[3]=k;}
{float k=smoothstep(.20,1.,m.b+(b2-.5)*.55+(a3-.5)*.35)*(.93-.35*smoothstep(.5,.75,a3*.6+b1*.4));for(int i=0;i<4;i++)w[i]*=1.-k*(i==3?.35:.92);w[4]=k;}
float sea=smoothstep(${f(SEA+7,1)},${f(SEA+3.5,1)},vW.y+(b2-.5)*3.);
{float k=sea*(1.-st);for(int i=0;i<5;i++)w[i]*=1.-k;w[2]=max(w[2],k);}
for(int i=0;i<5;i++)w[i]*=1.-st;w[5]=st;
// tints that keep the warm dry colours of the headland, with broad patches so no two fields match
vec3 tint[6];
tint[0]=mix(mix(vec3(.80,.78,.74),vec3(1.24,1.23,1.20),clamp(a2*1.1+a3*.5-.35,0.,1.)),vec3(.60,.74,.56),smoothstep(.50,.74,a1*.7+a2*.35)*.75);
tint[1]=vec3(.86+.30*a2);tint[2]=mix(vec3(.84+.30*a2),vec3(.95,.93,.90),sea);tint[3]=vec3(.88+.24*b1);tint[4]=vec3(1.);
tint[5]=mix(vec3(.62,.62,.64),vec3(1.22,1.18,1.12),clamp(texture2D(uN,vec2(P.x*.0015+P.y*.001,vW.y*.045+a2*.25)).g*1.5-.25,0.,1.));
float singe=smoothstep(0.,.75,m.b+(b1-.5)*.4),far=smoothstep(16.,65.,D),top=0.;vec4 C[6],N[6];vec3 rockN=vec3(0.);
const mat2 R=mat2(.83,.557,-.557,.83);
for(int i=0;i<6;i++){C[i]=vec4(0.);N[i]=vec4(.5,.5,.9,1.);if(w[i]<.015)continue;
  float s=kS[i];
  if(i<5){lay(i,P*s,Pdx*s,Pdy*s,key,C[i],N[i]);
    #ifdef FARMIX
    if(far>.01){vec4 c,d;float q=s*.37;lay(i,R*P*q,R*Pdx*q,R*Pdy*q,b1,c,d);float z=far*(i==3?.3:.6);C[i]=mix(C[i],c,z);d.xy=((d.xy-.5)*vec2(1.,-1.)*R)*vec2(1.,-1.)+.5;N[i]=mix(N[i],d,z);}
    #endif
  }else{ // cliffs: seen from the side, never from above, so nothing stretches
    vec3 an=pow(abs(gn)+vec3(.001),vec3(5.));an.y*=.8;an/=an.x+an.y+an.z;an=max(an-.12,vec3(0.));an/=an.x+an.y+an.z;vec4 c1=vec4(0.),d1=vec4(.5,.5,.9,1.),c2=c1,d2=d1,c3=c1,d3=d1;
    // near and far sizes are mixed, never slid from one to the other: that would smear the rock
    for(int z=0;z<2;z++){float s=kS[5]*(z==0?1.:.41),g=z==0?1.-far:far;if(g<.01)continue;vec4 c,d;
    if(an.x>.01){vec2 u=vec2(vW.z,-vW.y)*s;lay(5,u,vec2(Wdx.z,-Wdx.y)*s,vec2(Wdy.z,-Wdy.y)*s,T(vW.zy,.03).r,c,d);c1+=c*g;d1+=(d-vec4(.5,.5,.9,1.))*g;}
    if(an.y>.01){lay(5,P*s,Pdx*s,Pdy*s,key,c,d);c3+=c*g;d3+=(d-vec4(.5,.5,.9,1.))*g;}
    if(an.z>.01){vec2 u=vec2(vW.x,-vW.y)*s;lay(5,u,vec2(Wdx.x,-Wdx.y)*s,vec2(Wdy.x,-Wdy.y)*s,T(vW.xy,.03).r,c,d);c2+=c*g;d2+=(d-vec4(.5,.5,.9,1.))*g;}}
    C[5]=c1*an.x+c2*an.z+c3*an.y;N[5]=d1*an.x+d2*an.z+d3*an.y;rockN=vec3((d2.x-.5)*an.z+(d3.x-.5)*an.y,(d1.y-.5)*an.x+(d2.y-.5)*an.z,(d1.x-.5)*an.x+(.5-d3.y)*an.y)*2.;}
  top=max(top,w[i]+C[i].a*.55*min(1.,w[i]*6.));}
// the higher surface wins: stones stand out of the dirt round them
vec3 col=vec3(0.),off=vec3(0.);float sum=0.,ruf=0.,ao=0.,depth=mix(.18,.62,far)+.3*smoothstep(80.,400.,D);
for(int i=0;i<6;i++){if(w[i]<.015)continue;float k=max(w[i]+C[i].a*.55*min(1.,w[i]*6.)-top+depth,0.);sum+=k;col+=C[i].rgb*tint[i]*k;ruf+=N[i].b*k;ao+=N[i].a*k;off+=(i<5?vec3(N[i].x-.5,0.,.5-N[i].y)*2.:rockN)*k;}
sum=max(sum,1e-4);col/=sum;ruf/=sum;ao/=sum;off/=sum;
// wheel ruts pressed into the track
float on=road*(1.-hump)*(.45+.55*smoothstep(.3,.6,b1)),e=.03+D*.0008,ru=rut(ry);vec2 across=vec2(-kH.y,kH.x)-9./46.*sin(r.x/46.)*kH;
float sl=(rut(ry+e)-rut(ry-e))/(2.*e)*.030*on*(1.-smoothstep(60.,260.,D));off.xz+=across*sl;col*=1.-.17*max(ru,0.)*on;
col*=mix(vec3(1.),vec3(.50,.46,.43),singe*(1.-w[4]*.8));
float wet=smoothstep(${f(SEA+4)},${f(SEA+.8)},vW.y+(b2-.5)*1.5);col*=1.-.58*wet;
gN=normalize(gn+off*1.05);
// dry earth is dull; only wet shingle shines
gRuf=mix(clamp(.80+(ruf-.55)*.45,.62,1.),.36,wet);
vec2 q=vec2(dot(P,kH),-P.x*kH.y+P.y*kH.x),bx=max(abs(q)-uFoot,0.);float foot=mix(1.,smoothstep(-.0667*uSoft,uSoft,length(bx)),.82);
gAO=ao*foot;diffuseColor.rgb=max(col,vec3(.002))*mix(1.,ao,.35);}
`;
export function paint(tex,own=x=>x,name=''){const m=new THREE.MeshStandardMaterial({roughness:.95,envMapIntensity:.75});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,tex);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vGN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vGN=normal;');
    s.fragmentShader='#define FARMIX\n'+s.fragmentShader.replace('#include <common>','#include <common>\n'+own(PARS)).replace('#include <color_fragment>',own(BODY))
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRuf;').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')
      .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=gAO;reflectedLight.indirectSpecular*=gAO*.6;')};
  m.customProgramCacheKey=()=>'map-ground'+name;return m}

// ---------- phones: the same surfaces in the same places, with plain pictures and short code that any phone can run
const PARSLOW=`
varying vec3 vW;varying vec3 vGN;uniform sampler2D uN,uMask,uSoil,uTrack,uGravel,uRubble,uBurnt,uRock;uniform vec2 uFoot;uniform float uSoft;float gRuf,gAO;vec3 gN;
const vec2 kH=vec2(${f(kx,5)},${f(kz,5)});
// two sizes at once, one of them turned, so the picture doesn't show as rows of tiles
vec3 lay(sampler2D t,vec2 p,float far){return mix(texture2D(t,p).rgb,texture2D(t,vec2(p.x*.83-p.y*.557,p.x*.557+p.y*.83)*.37+.31).rgb,.20+.42*far);}
`;
const BODYLOW=`
{vec2 P=vW.xz;float D=length(vViewPosition),far=smoothstep(16.,65.,D);vec3 gn=normalize(vGN+vec3(0.,1e-5,0.));
float a2=texture2D(uN,P*.019).g,b1=texture2D(uN,P.yx*.031).r,b2=texture2D(uN,P*.13).g,key=texture2D(uN,P*.021).r;
vec4 m=texture2D(uMask,(P+(vec2(b2,b1)-.5)*4.)/${f(SIZE,1)}+.5);
float S=dot(P,kH),ry=-P.x*kH.y+P.y*kH.x-9.*(1.-cos(S/46.))+(b1-.5)*.35,ar=abs(ry);
float st=smoothstep(.87,.66,gn.y+(b2-.5)*.10),road=1.-smoothstep(2.5,3.9,ar+(b2-.5)*2.2+(b1-.5)*1.4),town=smoothstep(.12,.62,m.r+(b2-.5)*.45);
float bare=smoothstep(.56,.80,key*.7+b2*.35+.02)*.8,stones=smoothstep(.44,.60,b1*.55+b2*.45);
float rubble=smoothstep(.22,.95,m.g*(.42+1.05*b1)+(b2-.5)*.75)*(.92-.70*road),burnt=smoothstep(.20,1.,m.b+(b2-.5)*.55)*.93,sea=smoothstep(${f(SEA+7,1)},${f(SEA+3.5,1)},vW.y+(b2-.5)*3.)*(1.-st);
vec3 soil=lay(uSoil,P*${f(1/LAYERS[0][1])},far)*mix(vec3(.84,.82,.78),vec3(1.2,1.19,1.16),a2),track=lay(uTrack,P*${f(1/LAYERS[1][1])},far)*(.86+.30*a2),gravel=lay(uGravel,P*${f(1/LAYERS[2][1])},far)*(.84+.30*a2);
vec3 col=mix(soil,gravel,bare);col=mix(col,mix(track,gravel,.25+.5*stones),town);col=mix(col,mix(track,gravel,.2*stones),road);
col=mix(col,lay(uRubble,P*${f(1/LAYERS[3][1])},far)*(.88+.24*b1),rubble);col*=mix(vec3(1.),vec3(.50,.46,.43),smoothstep(0.,.75,m.b));col=mix(col,lay(uBurnt,P*${f(1/LAYERS[4][1])},far),burnt);col=mix(col,gravel,sea);
vec2 side=abs(gn.x)>abs(gn.z)?vW.zy:vW.xy;col=mix(col,lay(uRock,side*${f(1/LAYERS[5][1])},far),st);
float rut=(1.-smoothstep(.16,.42,abs(ar-1.43)))*road;col*=1.-.20*rut;float wet=smoothstep(${f(SEA+4)},${f(SEA+.8)},vW.y+(b2-.5)*1.5);col*=1.-.58*wet;
// relief from the picture itself: light parts stand up a little. Only close to, where it can be seen
float rise_=(1.-smoothstep(25.,90.,D))*.13;gN=gn;if(rise_>.0005){vec3 px=dFdx(vW),py=dFdy(vW),r1=cross(py,gn),r2=cross(gn,px);float h_=dot(col,vec3(.35,.45,.2)),det=dot(px,r1);gN=normalize(abs(det)*gn-sign(det)*clamp(rise_*(dFdx(h_)*r1+dFdy(h_)*r2),-abs(det)*.8,abs(det)*.8));}
gRuf=mix(.92,.40,wet);vec2 q=vec2(S,-P.x*kH.y+P.y*kH.x),bx=max(abs(q)-uFoot,vec2(0.));gAO=mix(1.,smoothstep(-.0667*uSoft,uSoft,length(bx)),.82);diffuseColor.rgb=max(col,vec3(.002));}
`;
export async function plain(base,names=LAYERS.map(l=>l[0])){const L=new THREE.TextureLoader(),out={};await Promise.all(LAYERS.map(async([n],i)=>{const u=`${base}ground/${names[i]}-low-color.webp`;
  // a picture that won't load is tried again, then replaced by its average colour: never a hole in the ground
  const t=await L.loadAsync(u).catch(()=>L.loadAsync(u+'?again')).catch(()=>{console.warn('no picture for',n);const c=[[141,118,88],[150,126,98],[139,128,114],[134,120,104],[52,46,42],[128,118,104]][i],d=new THREE.DataTexture(new Uint8Array([...c,255]),1,1);d.needsUpdate=true;return d});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;out['u'+n[0].toUpperCase()+n.slice(1)]={value:t}}));return out}
export function paintLow(tex,own=x=>x,name=''){const m=new THREE.MeshStandardMaterial({roughness:.95,envMapIntensity:.75});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,tex);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vGN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vGN=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+own(PARSLOW)).replace('#include <color_fragment>',own(BODYLOW)).replace('#include <roughnessmap_fragment>','float roughnessFactor=gRuf;').replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=gAO;reflectedLight.indirectSpecular*=gAO*.6;')};
  m.customProgramCacheKey=()=>'map-ground-low'+name;return m}

export async function add(ctx){const low=!!ctx.low;if(!U.uN.value)initNoise(512);
  const loading=low?plain(ctx.base):pictures(ctx.base);loading.catch(()=>{});await wait();const g=await shape(low?148000:345000,low?1.9:1);await wait();const n=low?512:1024,cov=mask(n),pic=await loading;
  const o=new THREE.Mesh(g,low?paintLow({...pic,uMask:{value:cov}}):paint({uCol:{value:pic.col},uDat:{value:pic.dat},uMask:{value:cov}}));o.receiveShadow=true;o.name='ground';
  // the card has its own copy after the first upload, so let the big arrays go
  if(!low)for(const t of[pic.col,pic.dat]){ctx.renderer?.initTexture(t);if(ctx.renderer){t.source.data.data=null}}
  const G=new THREE.Group();G.add(o);G.userData.stats={triangles:g.index.count/3,drawCalls:1,textureMB:Math.round(((low?LAYERS.length*1024*1024*4*4/3:pic.bytes)+n*n*4)/1048576)};return G}
