// Coast at last light: sky, sea, terrain, grass, scrub, rocks and the shared surface shaders.
import * as THREE from 'three';
import {CAMO,CAMO_PIXEL} from './parts.js';
export const SUN=new THREE.Vector3(-.93,.27,.16).normalize();
export const SEA=-26;
const rnd=(s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(77);

// ---------- tiling noise, R broad  G medium  B pebbles  A fine
function noiseTex(S){
  const d=new Uint8Array(S*S*4);
  const mk=(per,oct,seed)=>{const h=(x,y,p)=>{let n=Math.imul(((x%p)+p)%p,374761393)+Math.imul(((y%p)+p)%p,668265263)+seed*1274126177|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
    return(x,y)=>{let v=0,a=.5,p=per;for(let o=0;o<oct;o++){const X=x/S*p,Y=y/S*p,i=X|0,j=Y|0;let u=X-i,w=Y-j;u=u*u*(3-2*u);w=w*w*(3-2*w);
      const A=h(i,j,p),B=h(i+1,j,p),C=h(i,j+1,p),D=h(i+1,j+1,p);v+=a*(A+(B-A)*u+(C-A)*w+(A-B-C+D)*u*w);a*=.5;p*=2}return v}};
  const r=mk(4,6,1),g=mk(16,5,2),a=mk(64,3,3),N=22,pt=[];for(let i=0;i<N*N;i++)pt.push([rnd(),rnd(),.35+rnd()*.65]);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=(y*S+x)*4,X=x/S*N,Y=y/S*N,cx=X|0,cy=Y|0;let m=0;
    for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const c=pt[((cy+q+N)%N)*N+(cx+p+N)%N],dx=cx+p+c[0]-X,dy=cy+q+c[1]-Y;m=Math.max(m,1-(dx*dx+dy*dy)/(c[2]*c[2]*.42))}
    const st=v=>Math.max(0,Math.min(255,((v-.5)*1.7+.5)*255));d[i]=st(r(x,y));d[i+1]=st(g(x,y));d[i+2]=Math.sqrt(Math.max(0,m))*255;d[i+3]=st(a(x,y))}
  const t=new THREE.DataTexture(d,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export const U={uN:{value:null},uT:{value:0},uSun:{value:SUN},uFoot:{value:new THREE.Vector2(3.5,1.5)},uSoft:{value:1.5}};

// ---------- haze: warm toward the sun, blue away from it, shared by every material
const v3=v=>`vec3(${v.x.toFixed(5)},${v.y.toFixed(5)},${v.z.toFixed(5)})`;
export const AIR=`
const vec3 kSun=${v3(SUN)};
vec3 airCol(vec3 d){float s=max(dot(d,kSun),0.);float up=max(d.y,0.);
  vec3 c=mix(vec3(.40,.47,.56),vec3(.085,.19,.42),1.-exp(-up*3.6));
  c=mix(c,vec3(1.05,.66,.36),pow(s,3.)*.55*exp(-up*1.6));c+=vec3(1.5,.82,.34)*pow(s,16.)*.40;return c;}
`;
THREE.ShaderChunk.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor;varying float vFogDepth;uniform float fogDensity;${AIR}
#endif`;
THREE.ShaderChunk.fog_fragment=`#ifdef USE_FOG
{vec3 wd=transpose(mat3(viewMatrix))*normalize(-vViewPosition);float f=1.-exp(-pow(vFogDepth*fogDensity,1.25));
gl_FragColor.rgb=mix(gl_FragColor.rgb,airCol(normalize(vec3(wd.x,abs(wd.y)*.4,wd.z)))*.92,clamp(f,0.,1.));}
#endif`;

const NOI=`
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}`;
const SKY=AIR+NOI+`
vec3 sky(vec3 d,float disc){
  vec3 c=airCol(d);float s=max(dot(d,kSun),0.);
  if(d.y>.005){vec2 p=d.xz/(d.y+.10);
    float a=fb(p*.55+vec2(3.1,7.7)),b=fb(p*vec2(1.4,.9)+a*1.6+4.),e=fb((p+kSun.xz*.22)*vec2(1.4,.9)+a*1.6+4.);
    float cov=smoothstep(.46,.80,b*.72+a*.42);cov*=smoothstep(.01,.14,d.y);
    float lit=clamp((b-e)*2.6+.55,0.,1.);
    vec3 cl=mix(vec3(.26,.30,.40),vec3(1.0,.78,.57),lit);cl+=vec3(1.9,1.15,.6)*pow(s,5.)*.8*(1.-cov*.5);
    c=mix(c,cl,cov*.86);
    float ci=fb(p*vec2(.35,2.2)+19.);c+=vec3(.40,.32,.27)*smoothstep(.5,.85,ci)*.35*smoothstep(.05,.3,d.y);}
  c+=vec3(1.5,1.0,.55)*pow(s,90.)*1.6+disc*vec3(60.,44.,26.)*smoothstep(.99965,.99985,s);return c;}`;
export function makeSky(disc=1){
  const m=new THREE.Mesh(new THREE.SphereGeometry(4200,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:SKY+`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=sky(d,${disc.toFixed(1)});
      ${disc?'':'c=mix(c,vec3(.30,.235,.15),smoothstep(.02,-.10,d.y));'}
      gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=-10;return m}
export function makeEnv(r){const p=new THREE.PMREMGenerator(r),s=new THREE.Scene();s.add(makeSky(0));const t=p.fromScene(s,0,1,9000).texture;p.dispose();return t}

export function makeSea(){
  const g=new THREE.PlaneGeometry(9000,9000);g.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,
    vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:SKY+`uniform sampler2D uN;uniform float uT;varying vec3 vW;
    float H(vec2 p){return texture2D(uN,p*.011+uT*vec2(.004,.002)).r*1.6+texture2D(uN,p*.041-uT*vec2(.006,.011)).g*.55+texture2D(uN,p.yx*.13+uT*.017).g*.16;}
    void main(){vec3 V=cameraPosition-vW;float D=length(V);V/=D;vec2 p=vW.xz;float e=.6+D*.0022,h=H(p);
      vec3 n=normalize(vec3((h-H(p+vec2(e,0)))/e,.62+D*.00035,(h-H(p+vec2(0,e)))/e));
      float F=.02+.98*pow(1.-max(dot(n,V),0.),5.);vec3 R=reflect(-V,n);R.y=abs(R.y)+.01;
      vec3 c=mix(vec3(.010,.040,.062),vec3(.018,.075,.088),smoothstep(.5,1.6,h));
      c=mix(c,airCol(R)*.82,min(F,.75));
      float s=max(dot(R,kSun),0.);c+=vec3(9.,5.9,3.2)*pow(s,420.)*1.4+vec3(1.6,.95,.5)*pow(s,28.)*.45;
      float shore=smoothstep(26.,0.,-(vW.z+66.)+ (texture2D(uN,p*.006).r-.5)*70.)*step(-140.,vW.z);
      float foam=smoothstep(.60,.80,texture2D(uN,p*.035+vec2(0,uT*.012)).g*.6+texture2D(uN,p*.12).a*.35+shore*.35)*shore;
      c=mix(c,vec3(.95,.88,.80),foam*.8);
      float f=1.-exp(-pow(D*.00048,1.25));c=mix(c,airCol(normalize(vec3(-V.x,.03,-V.z)))*.92,f);
      gl_FragColor=vec4(c,1.);}`}));
  m.position.y=SEA;return m}

// ---------- terrain
const hs=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,w=y-j;u=u*u*(3-2*u);w=w*w*(3-2*w);const A=hs(i,j),B=hs(i+1,j),C=hs(i,j+1),D=hs(i+1,j+1);return A+(B-A)*u+(C-A)*w+(A-B-C+D)*u*w};
const fb=(x,y,o=5)=>{let v=0,a=.5;for(let i=0;i<o;i++){v+=a*vn(x,y);const t=1.6*x+1.2*y;y=-1.2*x+1.6*y;x=t;a*=.5}return v};
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export const HEAD=.62; // tank heading in the ground plane
const cH=Math.cos(HEAD),sH=Math.sin(HEAD);
export const roadS=(x,z)=>x*cH+z*sH, roadD=(x,z)=>-x*sH+z*cH-9*(1-Math.cos(roadS(x,z)/46));
export function H(x,z){
  const r=Math.hypot(x,z),flat=ss(9,60,r),D=Math.abs(roadD(x,z));
  let h=(fb(x*.018+9,z*.018+4)-.5)*9*flat+(fb(x*.16,z*.16,3)-.5)*.55*ss(3,9,D)*ss(4,14,r);
  h+=ss(60,420,z)*70*fb(x*.004+3,z*.004,5)+ss(120,700,Math.abs(x))*ss(-60,90,z)*46*fb(x*.005,z*.005+8,5);
  const edge=-46+(fb(x*.013+20,3.3,4)-.5)*62+ss(130,420,x)*-230*ss(900,500,x)+ss(-150,-460,x)*-150*ss(-1000,-560,x);
  const c=ss(edge+7,edge-34-22*fb(x*.05,z*.05,3),z);
  h+=ss(150,380,x)*ss(960,520,x)*48*fb(x*.007+5,z*.007,5)+ss(-180,-480,x)*ss(-1000,-600,x)*40*fb(x*.007+1,z*.007,5);
  const crag=(1-Math.abs(fb(x*.045,z*.045,5)*2-1))*14*c*(1-c)*4;
  return h*(1-c)+c*-48+crag*.8-ss(3.2,.4,D)*.05}
export function makeGround(n){
  const g=new THREE.BufferGeometry(),N=n+1,p=new Float32Array(N*N*3),w=u=>Math.sign(u)*(Math.abs(u)*70+Math.abs(u)**4.2*1500),ix=new Uint32Array(n*n*6);let k=0;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=w(i/n*2-1),z=w(j/n*2-1);p[k++]=x;p[k++]=H(x,z);p[k++]=z}
  k=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*N+i;ix[k++]=a;ix[k++]=a+N;ix[k++]=a+1;ix[k++]=a+1;ix[k++]=a+N;ix[k++]=a+N+1}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeVertexNormals();
  const m=new THREE.MeshStandardMaterial({roughness:.95,envMapIntensity:.75});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vGN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vGN=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vW;varying vec3 vGN;uniform sampler2D uN;uniform vec2 uFoot;uniform float uSoft;float gRuf,gAO;
      const vec2 kH=vec2(${cH.toFixed(5)},${sH.toFixed(5)});
      vec2 rd(vec2 p){float S=dot(p,kH);return vec2(S,-p.x*kH.y+p.y*kH.x-9.*(1.-cos(S/46.)));}
      vec4 T(vec2 p,float f){return texture2D(uN,p*f);}
      float dirt(vec2 p){vec2 r=rd(p);float n=T(p,.021).r,m=T(p,.13).g;float a=abs(r.y);
        float road=1.-smoothstep(2.5,3.9,a+(m-.5)*2.4+(n-.5)*1.6);float hump=(1.-smoothstep(.15,.75,a+(m-.5)*.9))*smoothstep(6.,14.,length(p));
        return max(road*(1.-hump*.75),smoothstep(.60,.74,n*.7+m*.35+.02));}
      float rut(vec2 p){vec2 r=rd(p);float a=abs(abs(r.y)-1.43);return 1.-smoothstep(.24,.36,a);}
      float cleat(vec2 p){vec2 r=rd(p);float k=rut(p)*step(r.x,3.0);float o=abs(abs(r.y)-1.43);float c=smoothstep(.25,.42,abs(fract(r.x/.182)-.5))*smoothstep(.015,.04,o);return k*(1.-c);}
      float hgt(vec2 p,float d,float D){float peb=T(p,.42).b*.5+T(p.yx+3.,1.05).b*.28;float f=T(p,.9).g*.5+T(p,2.9).a*.22;float near=1.-smoothstep(12.,60.,D);
        float a=peb*smoothstep(.35,.8,T(p,.07).g)*.030+f*.030;a-=cleat(p)*.012*near+rut(p)*.008;float g=T(p,.6).g*.11+T(p*vec2(1.,2.3),2.1).a*.06;return mix(g,a,d);}`)
    .replace('#include <color_fragment>',`
      vec2 P=vW.xz;float gD=length(vViewPosition);float d=dirt(P);vec3 gn=normalize(vGN);float st=smoothstep(.86,.62,gn.y);
      float a1=T(P,.0037).r,a2=T(P,.019).g,a3=T(P,.33).g,a4=T(P,1.7).a,pb=T(P,.42).b;
      vec3 grs=mix(vec3(.205,.155,.070),vec3(.35,.268,.128),clamp(a2*1.1+a3*.5-.35,0.,1.));grs=mix(grs,vec3(.115,.118,.045),smoothstep(.52,.74,a1*.7+a2*.35)*.75);grs*=.62+.62*a4;
      vec3 dr=mix(vec3(.255,.195,.138),vec3(.43,.345,.255),clamp(a3*.9+a2*.4-.15,0.,1.));dr*=.78+.4*a4;dr=mix(dr,vec3(.36,.32,.27)*(.7+.6*a3),smoothstep(.45,.8,pb)*smoothstep(.35,.8,T(P,.07).g)*.75);
      dr*=1.-.14*rut(P)-.13*cleat(P)*(1.-smoothstep(20.,70.,gD));
      vec3 c=mix(grs,dr,d);
      float sy=vW.y*.9+a2*5.;vec3 rk=mix(vec3(.16,.13,.10),vec3(.40,.32,.235),clamp(texture2D(uN,vec2(P.x*.03+P.y*.02,sy*.05)).g*1.3-.2+.3*a3,0.,1.));c=mix(c,rk,st);
      float wet=smoothstep(${(SEA+4).toFixed(1)},${(SEA+.5).toFixed(1)},vW.y);c*=1.-.6*wet;
      // vehicle contact shade
      vec2 q=vec2(dot(P,kH),-P.x*kH.y+P.y*kH.x);vec2 bx=max(abs(q)-uFoot,0.);gAO=mix(1.,smoothstep(-.0667*uSoft,uSoft,length(bx)),.82);
      gAO*=mix(.72+.28*a4,1.,d);
      gRuf=mix(.96,.86,d)-.5*wet;diffuseColor.rgb=c;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRuf;')
    .replace('#include <normal_fragment_maps>',`{float e=.012+gD*.0011,k=1.-smoothstep(60.,420.,gD);float h0=hgt(P,d,gD);vec2 g=vec2(hgt(P+vec2(e,0.),d,gD)-h0,hgt(P+vec2(0.,e),d,gD)-h0)/e;
      vec3 wn=normalize(gn-vec3(g.x,0.,g.y)*k*1.15);
      if(st>.01){float r0=texture2D(uN,vec2(P.x+P.y,sy)*.06).g,r1=texture2D(uN,vec2(P.x+P.y+.4,sy)*.06).g,r2=texture2D(uN,vec2(P.x+P.y,sy+.4)*.06).g;wn=normalize(wn+st*vec3(r0-r1,(r0-r2),r0-r1)*2.8);}
      normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`)
    .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=gAO;reflectedLight.indirectSpecular*=gAO*.6;')};
  const o=new THREE.Mesh(g,m);o.receiveShadow=true;return o}

// dirt mask in JS (cheap stand-in) for placing plants
const patch=(x,z)=>fb(x*.09+40,z*.09,3);
const inst=(g,m,list,cast)=>{const o=new THREE.InstancedMesh(g,m,list.length),d=new THREE.Object3D(),c=new THREE.Color();list.forEach((t,i)=>{d.position.set(t.x,t.y,t.z);d.rotation.set(t.rx||0,t.r,t.rz||0);d.scale.set(t.s*(t.w||1),t.s*(t.h||1),t.s*(t.w||1));d.updateMatrix();o.setMatrixAt(i,d.matrix);if(t.c)o.setColorAt(i,c.setRGB(...t.c))});
  o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;return o};

// foliage: light passes through blades and leaves facing the sun
function leafy(m,sway,k){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;varying float vH;').replace('#include <begin_vertex>',`#include <begin_vertex>
    vH=uv.y;{vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float w=sin(uT*1.6+ip.x*.35+ip.z*.22)*.6+sin(uT*3.7+ip.x*1.3)*.25;transformed.xz+=vec2(.8,.35)*w*uv.y*uv.y*${sway};}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;')
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>\nnormal=normalize(vNormal);`)
   .replace('#include <aomap_fragment>',`{vec3 L=normalize((viewMatrix*vec4(${v3(SUN)},0.)).xyz);float t=pow(max(dot(-normalize(vViewPosition),L),0.),3.);float ao=mix(.22,1.,smoothstep(0.,.75,vH));
     reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(.35,1.,vH);
     float sh=1.;
     #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
       sh=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
     #endif
     reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(3.6,2.5,1.4)*(t*1.3+.05)*${k}*vH*sh;}`)};return m}

export function makeGrass(count,R){
  const P=[],N=[],T=[],B=14;
  for(let b=0;b<B;b++){const a=rnd()*6.283,r=rnd()**.6*.17,bx=Math.cos(a)*r,bz=Math.sin(a)*r,f=rnd()*6.283,h=.30+rnd()*.42,le=(.10+rnd()*.30)*h,w=.005+rnd()*.0045,dx=Math.cos(f),dz=Math.sin(f),S=2;
    const at=t=>[bx+dx*le*t*t*1.4,h*t*(1-.12*t),bz+dz*le*t*t*1.4],ws=t=>w*(1-t*t*.92);
    const v=(t,s)=>{const q=at(t);P.push(q[0]-dz*ws(t)*s,q[1],q[2]+dx*ws(t)*s);const nx=dx*.35+(-dz)*s*.3,nz=dz*.35+dx*s*.3;N.push(nx,.85,nz);T.push(.5+s*.5,t)};
    for(let i=0;i<S;i++){const a=i/S,c=(i+1)/S;v(a,-1);v(a,1);v(c,1);v(a,-1);v(c,1);v(c,-1)}
    if(rnd()<.3){ // seed head
      for(const s of[0,1]){const q=at(1),e=.0045,X=s?dx:-dz,Z=s?dz:dx;for(const[u,k]of[[-1,0],[1,0],[0,1],[-1,0],[0,1],[0,1]]){P.push(q[0]+X*e*u*(k?0:1),q[1]-.02+k*.07,q[2]+Z*e*u*(k?0:1));N.push(dx*.3,.8,dz*.3);T.push(.5,1)}}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));
  const L=[];let tries=0;
  while(L.length<count&&tries++<count*8){const r=Math.sqrt(rnd())*R,a=rnd()*6.283,x=Math.cos(a)*r,z=Math.sin(a)*r,D=Math.abs(roadD(x,z));const e=patch(x,z);
    if(D<3.1+(e-.5)*3){if(!(D<.42&&r>9&&rnd()<.25))continue}
    if(rnd()>ss(.30,.52,e)*.93+.07)continue;
    const y=H(x,z);if(y<SEA+7||Math.abs(H(x+.7,z)-y)>.6)continue;
    if(rnd()<ss(R*.55,R,r))continue;const k=rnd(),gr=ss(.5,.62,fb(x*.03,z*.03+90,3))*.6,c=[.44+.20*k-gr*.24,.31+.16*k-gr*.07,.125+.09*k-gr*.06];
    L.push({x,y:y-.03,z,r:rnd()*6.283,s:.62+rnd()*.62+(D<4?-.2:0)+r/R*.25,w:1+r/R*1.6,h:.85+rnd()*.4,c})}
  return inst(g,leafy(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.75,envMapIntensity:.8}),'.07','.34'),L,true)}

const lump=(det,amp,sd)=>{const g=new THREE.IcosahedronGeometry(1,det),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=v=>Math.round(v*2.2)/2.2;
  const f=1+(fb(x*1.6+sd+9,y*1.6+z*1.9+sd+20,4)-.5)*amp*2;p.setXYZ(i,(x*.72+q(x)*.28)*f,(y*.7+q(y)*.3)*f*.68,(z*.72+q(z)*.28)*f)}
  g.computeVertexNormals();return g};
export function makeRocks(mat){
  const o=new THREE.Group();
  for(let k=0;k<3;k++){const L=[];for(let i=0;i<(k==2?26:16);i++){const a=rnd()*6.283,r=16+rnd()**.7*95,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(roadD(x,z))<6)continue;const s=.25+rnd()**4*2.4;L.push({x,y:H(x,z)-s*.18,z,r:rnd()*6,rx:rnd()*.5,rz:rnd()*.5,s})}
    if(k==0)L.push({x:7.5,y:H(7.5,-7)-.12,z:-7,r:1,s:.72},{x:8.7,y:H(8.7,-7.6)-.05,z:-7.6,r:3,s:.36});if(k==1)L.push({x:-6.5,y:H(-6.5,3.4)-.05,z:3.4,r:2,s:.38});
    o.add(inst(lump(5,.42,k*7),mat,L,true))}
  const L=[];while(L.length<1500){const S=(rnd()-.5)*70,d=(rnd()+rnd()-1)*5.2,z0=d+9*(1-Math.cos(S/46)),x=S*cH-z0*sH,z=S*sH+z0*cH;const s=.012+rnd()**3*.055;L.push({x,y:H(x,z)+s*.1,z,r:rnd()*6,rx:rnd()*3,s})}
  o.add(inst(lump(1,.35,3),mat,L,true));return o}
export const rockMat=()=>{const m=new THREE.MeshStandardMaterial({color:'#8f7a62',roughness:.93});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;varying vec3 vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=(instanceMatrix*vec4(position,1.)).xyz;vNo=normalize(mat3(instanceMatrix)*normal);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;varying vec3 vNo;uniform sampler2D uN;vec4 tp(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;return texture2D(uN,p.zy)*w.x+texture2D(uN,p.xz)*w.y+texture2D(uN,p.xy)*w.z;}')
  .replace('#include <color_fragment>','vec4 r1=tp(vO*.35,vNo),r2=tp(vO*1.9,vNo);float hh=r1.g*.6+r2.g*.3+r2.a*.15;diffuseColor.rgb*=.45+hh*1.0;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.30,.13),smoothstep(.56,.68,r1.r*.6+r2.g*.4)*.5);')
  .replace('#include <normal_fragment_maps>','{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float a=dFdx(hh)*.05,b=dFdy(hh)*.05;vec3 r1_=cross(dy,normal),r2_=cross(normal,dx);float dt=dot(dx,r1_);normal=normalize(abs(dt)*normal-sign(dt)*(a*r1_+b*r2_));}')};return m};

export function makeScrub(low){
  const card=(n,sz,flat)=>{const P=[],N=[],T=[];for(let i=0;i<n;i++){const a=rnd()*6.283,u=rnd()*2-1,q=Math.sqrt(1-u*u),R=.62+rnd()*.38,d=[Math.cos(a)*q,u,Math.sin(a)*q],lp=1+.28*Math.sin(d[0]*5+d[1]*4)*Math.cos(d[2]*6);const c=[d[0]*R*lp,d[1]*R*flat*lp,d[2]*R*lp];
      const e=new THREE.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),f=new THREE.Vector3(...d).cross(e).normalize(),s=sz*(.6+rnd()*.8);
      for(const[x,y]of[[-1,0],[0,-.42],[1,0],[-1,0],[1,0],[0,.42]]){P.push(c[0]+(e.x*x+f.x*y)*s,c[1]+(e.y*x+f.y*y)*s,c[2]+(e.z*x+f.z*y)*s);N.push(d[0],d[1]+.35,d[2]);T.push(.5,Math.max(.12,Math.min(1,.55+d[1]*.4+(R-.8))))}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));return g};
  const o=new THREE.Group(),mat=leafy(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.7,envMapIntensity:.7}),'.02','.42'),bush=[],crown=[],trunk=[];
  for(let i=0;i<150;i++){const a=rnd()*6.283,r=31+rnd()**.75*155,x=Math.cos(a)*r,z=Math.sin(a)*r,y=H(x,z);if(Math.abs(roadD(x,z))<6||y<SEA+9||Math.abs(H(x+2,z)-y)>1.4)continue;const s=.45+rnd()*.9,k=rnd();bush.push({x,y:y+s*.35,z,r:rnd()*6,s,h:.8,c:[.13+.10*k,.145+.06*k,.05+.03*k]})}
  const spots=[[-19,13],[24,-17],[31,-13],[-30,-9],[19,30]];for(let i=0;i<46;i++){const a=rnd()*6.283,r=42+rnd()*190;spots.push([Math.cos(a)*r,Math.sin(a)*r])}
  for(const[x,z]of spots){const y=H(x,z);if(Math.abs(roadD(x,z))<7||y<SEA+9||Math.abs(H(x+2,z)-y)>1.5)continue;const s=.8+rnd()*.55,ln=.5;trunk.push({x,y:y-.2,z,r:rnd()*6,s});
    for(let j=0;j<7;j++){const a=j/7*6.283+rnd(),q=j?1.5+rnd()*.9:0,k=rnd();crown.push({x:x+(Math.cos(a)*q+ln)*s,y:y+(3.3+(j?rnd()*.9:1.3))*s,z:z+Math.sin(a)*q*s,r:rnd()*6,s:s*(1.15+rnd()*.5),h:.72,c:[.085+.07*k,.10+.05*k,.035+.02*k]})}}
  o.add(inst(card(low?500:900,.085,1),mat,bush,true),inst(card(low?700:1500,.075,1),mat,crown,true));
  const tg=[];const add=(a,b,r0,r1)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),g=new THREE.CylinderGeometry(r1,r0,A.distanceTo(B),9,3);g.translate(0,A.distanceTo(B)/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize()));g.translate(...a);tg.push(g.toNonIndexed())};
  add([0,0,0],[.18,1.7,.05],.24,.17);for(const q of[[1.5,3.6,.7],[-.9,3.7,1.1],[-.8,3.9,-1],[1.3,4.1,-.9],[.4,4.6,0]])add([.18,1.6,.05],q,.13,.04);
  const T=new THREE.BufferGeometry();for(const k of['position','normal']){const A=[];for(const g of tg)A.push(...g.attributes[k].array);T.setAttribute(k,new THREE.Float32BufferAttribute(A,3))}
  o.add(inst(T,new THREE.MeshStandardMaterial({color:'#3a2c20',roughness:.95}),trunk,true));return o}

// ---------- weathered vehicle paint, driven by object-space position so no unwrap is needed
export function vehicleMat(meta){
  // meta.dust: how much road dust the unit carries. 1 (the default) suits a vehicle that drives, aircraft stay far cleaner
  const [sw,sh]=meta.shelter.map(v=>v.toFixed(3)),dust=(meta.dust??1).toFixed(3);
  const m=new THREE.MeshStandardMaterial({vertexColors:true,envMapIntensity:1});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aP;varying vec4 vA;varying vec3 vO;varying vec3 vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvA=aP;vO=position;vNo=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec4 vA;varying vec3 vO;varying vec3 vNo;uniform sampler2D uN;float tR,tM,tH,tAO;
      vec4 tp(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(6.));w/=w.x+w.y+w.z;return texture2D(uN,p.zy)*w.x+texture2D(uN,p.xz)*w.y+texture2D(uN,p.xy)*w.z;}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      {vec3 n=normalize(vNo);vec4 a=tp(vO*.23,n),b=tp(vO*.9+.3,n),c=tp(vO*3.1,n);
      float pt=vA.w,side=1.-abs(n.y);
      // rain streaks run down vertical plates
      float hu=abs(n.x)>abs(n.z)?vO.z:vO.x;float str=texture2D(uN,vec2(hu*1.15,vO.y*.055)).g*.65+texture2D(uN,vec2(hu*3.7,vO.y*.12)).a*.35;
      vec3 k=diffuseColor.rgb;tR=vA.y;tM=vA.z;
      k*=mix(1.,.80+.40*a.r,pt);k=mix(k,k*vec3(1.10,1.05,.95)*1.10,pt*smoothstep(.5,.8,b.r)*.5);
      k*=1.-pt*side*smoothstep(.52,.80,str)*.42;
      k=mix(k,vec3(.52,.42,.29),pt*side*smoothstep(.60,.36,str)*.16*${dust});
      // oil and soot blotches
      float oil=smoothstep(.66,.80,b.g*.6+a.g*.45)*pt;k*=1.-.35*oil;tR-=.16*oil;
      // worn edges: dusted paint first, bare steel where the noise bites
      float wr=vA.x*smoothstep(.40,.62,c.g*.5+b.r*.55);k=mix(k,k*1.30+.018,pt*vA.x*.45);k=mix(k,vec3(.17,.145,.12),pt*wr*.62);tM=mix(tM,.75,pt*wr*.6);tR=mix(tR,.42,pt*wr*.5);
      // chips across flat plates
      float ch=smoothstep(.73,.77,c.a*.55+b.g*.5)*pt;k=mix(k,vec3(.13,.105,.085),ch*.7);
      // dust settles on top faces and climbs from the ground
      float lowr=smoothstep(1.55,.25,vO.y+(a.g-.5)*.9),up=smoothstep(.55,.95,n.y);
      float du=clamp(up*(.25+.5*smoothstep(.35,.7,b.r))+lowr*(.38+.6*smoothstep(.3,.7,b.g)),0.,.92)*${dust};
      du*=1.-smoothstep(.0,.1,.12-vA.y)*.8;du*=1.-.55*smoothstep(.90,.915,vA.y)*step(vA.y,.93);
      vec3 dc=mix(vec3(.35,.275,.19),vec3(.47,.375,.265),c.g);k=mix(k,dc*(.78+.35*c.a),du*mix(.70,.78,pt));tR=mix(tR,.95,du);tM*=1.-du*.85;
      tH=c.a*.0011*pt+c.g*.0010+du*b.a*.0020-ch*.0012+b.g*.0016*pt;
      // sheltered running gear and undersides
      float in_=smoothstep(${sw},${sw}-.51,abs(vO.z))*smoothstep(${sh},${sh}-.6,vO.y);tAO=mix(1.,.26,in_);tAO*=mix(1.,.55,smoothstep(.2,.9,-n.y));
      k*=mix(1.,.72,in_);diffuseColor.rgb=k;}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(tR,.04,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=tM;')
    .replace('#include <normal_fragment_maps>','{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float a=dFdx(tH),b=dFdy(tH);vec3 q=cross(dy,normal),r=cross(normal,dx);float dt=dot(dx,q);float fd=1.-smoothstep(9.,26.,length(vViewPosition));normal=normalize(abs(dt)*normal-sign(dt)*(a*q+b*r)*fd);}')
    .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=tAO;reflectedLight.indirectSpecular*=tAO;')};
  return m}
// ---------- people: camouflage, cloth, webbing, skin and hard kit in one material
export function infantryMat(meta){
  const pal=CAMO[meta.faction];if(!pal)throw new Error('Add camouflage colours for '+meta.faction+' to core/parts.js');
  const px=CAMO_PIXEL[meta.faction]; // square size for a pixelled pattern, or undefined for a printed one
  const col=pal.map(h=>{const c=new THREE.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`});
  const m=new THREE.MeshStandardMaterial({vertexColors:true,envMapIntensity:1});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aP;varying vec4 vA;varying vec3 vO;varying vec3 vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvA=aP;vO=position;vNo=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec4 vA;varying vec3 vO;varying vec3 vNo;uniform sampler2D uN;float tR,tM,tH,tAO;
      vec4 tp(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;return texture2D(uN,p.zy)*w.x+texture2D(uN,p.xz)*w.y+texture2D(uN,p.xy)*w.z;}
      ${px?`
      // squares: snap the position to a grid and use one flat projection, so the edges stay sharp. They melt together with distance
      vec4 tq(vec3 p,vec3 n){vec3 a=abs(n);return textureLod(uN,a.x>=a.y&&a.x>=a.z?p.zy:a.y>=a.z?p.xz:p.xy,0.);}
      vec3 camo(vec3 p,vec3 n){vec3 g=(floor(p/${px})+.5)*${px},q=g*vec3(1.35,1.9,1.35);vec4 a=tq(q*.9,n),b=tq(q*1.6+.37,n),c=tq(q*3.1+.71,n);
        vec3 k=mix(${col[0]},${col[1]},step(.50,a.r*.6+c.g*.4));
        k=mix(k,${col[2]},step(.535,b.r*.62+c.a*.38));
        k=mix(k,${col[3]},step(.585,a.g*.55+c.r*.45));
        k=mix(k,${col[4]},step(.610,b.a*.45+c.b*.55));
        k=mix(k,${col[5]},step(.625,b.g*.5+(1.-c.r)*.5));
        return mix(k,mix(${col[1]},${col[2]},.45),smoothstep(5.,16.,length(vViewPosition))*.55);}`:`
      vec3 camo(vec3 p,vec3 n){vec3 q=p*vec3(1.,1.75,1.);vec4 a=tp(q*.62,n),b=tp(q*1.15+.37,n),c=tp(q*2.0+.71,n);
        vec3 k=mix(${col[0]},${col[1]},smoothstep(.40,.60,a.r));
        k=mix(k,${col[2]},smoothstep(.535,.600,b.r*.72+a.g*.28)*.88);
        k=mix(k,${col[3]},smoothstep(.585,.615,c.r*.70+b.g*.30)*.85);
        k=mix(k,${col[4]},smoothstep(.690,.708,a.g*.55+c.r*.45)*.85);
        k=mix(k,${col[5]},smoothstep(.690,.708,b.g*.60+(1.-c.r)*.40)*.7);return k;}`}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      {vec3 n=normalize(vNo);float w=vA.w,isC=step(.9,w),cl=step(.4,w),sk=step(.2,w)*(1.-cl),hd=1.-cl-sk;
      vec4 a=tp(vO*1.3,n),b=tp(vO*4.3+.3,n),c=tp(vO*13.,n);float far=length(vViewPosition),fine=1.-smoothstep(2.2,6.,far);
      vec3 k=diffuseColor.rgb;tR=vA.y;tM=vA.z;
      if(isC>.5)k=camo(vO+(w-1.)*vec3(3.1,5.3,7.7),n);
      k*=mix(1.,.80+.40*b.g,cl);k*=mix(1.,.86+.28*c.a,cl*fine);                 // sun-faded, uneven cloth
      k=mix(k,k*1.35+.012,cl*vA.x*.30);                                          // frayed seams and strap edges
      k=mix(k,k*vec3(1.05,.90,.85),sk*smoothstep(.45,.8,b.g)*.5);tR-=sk*.10*b.a;
      float wr=vA.x*hd*smoothstep(.42,.66,b.g*.5+a.r*.5);k=mix(k,k*1.8+.02,wr*.55);tR=mix(tR,.40,wr*.4);
      float low=smoothstep(.62,.02,vO.y+(a.g-.5)*.35),up=smoothstep(.6,1.,n.y);
      float du=clamp(low*.66+up*.16+smoothstep(.60,.85,a.g)*.15,0.,.8)*(1.-sk)*(1.-step(vA.y,.12)*.85)*(1.-step(.98,vA.y)*.6);
      k=mix(k,mix(vec3(.36,.285,.195),vec3(.46,.37,.265),b.g),du*mix(.55,.72,cl));tR=mix(tR,.96,du);
      tH=cl*(a.g*.0040+b.g*.0016+c.a*.00035*fine)+hd*(c.a*.00012*fine)+sk*c.a*.00020*fine;
      tAO=mix(1.,.62,smoothstep(.1,.9,-n.y));tAO*=mix(1.,.80,cl*smoothstep(.55,.25,b.g));
      diffuseColor.rgb=k;}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(tR,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=tM;')
    .replace('#include <normal_fragment_maps>','{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float a=dFdx(tH),b=dFdy(tH);vec3 q=cross(dy,normal),r=cross(normal,dx);float dt=dot(dx,q);float fd=1.-smoothstep(6.,18.,length(vViewPosition));normal=normalize(abs(dt)*normal-sign(dt)*(a*q+b*r)*fd);}')
    .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=tAO;reflectedLight.indirectSpecular*=tAO;')};
  return m}
export function initNoise(S){U.uN.value=noiseTex(S)}
export {rnd};
