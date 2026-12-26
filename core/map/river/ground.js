// The ground of the Dry River map: the mesh and the photographed surfaces of the town map (core/map/ground.js), with this map's own shape, roads and river bed
import * as THREE from 'three';
import {U,initNoise} from '../../world.js';
import {shape,pictures,plain,paint,paintLow} from '../ground.js';
import {SIZE,RIVER,POOLS,height,cover,country,field,pool,along,ahead,riverAt,roadGap,baseGap,steep} from './land.js';
const wait=()=>new Promise(r=>setTimeout(r,0));
// where the mesh has to be fine: along the river's edges, then the town, then the rest
const want=fine=>(x,z)=>{const o=Math.max(Math.abs(x),Math.abs(z))-SIZE/2;if(o>0)return(24+o*.12)*fine;const s=along(x,z),t=ahead(x,z),e=Math.abs(t-riverAt(s));if(e>RIVER.floor-6&&e<RIVER.top+6)return 4.2*fine;return Math.abs(s)<90&&Math.abs(t)<200?6*fine:22*fine};
// what lies where: town, rubble, river, road. The second half of the picture is the first turned round, because the map is
async function mask(n){const d=new Uint8Array(n*n*4),half=n*n/2;let clock=performance.now();
  for(let k=0;k<half;k++){const i=k%n,j=k/n|0;if(!i&&performance.now()-clock>24){await wait();clock=performance.now()}if(!i||!j||i===n-1)continue;const c=cover(((i+.5)/n-.5)*SIZE,((j+.5)/n-.5)*SIZE),a=k*4,b=(n*n-1-k)*4;d[a]=d[b]=c.town*255;d[a+1]=d[b+1]=c.rubble*255;d[a+2]=d[b+2]=c.river*255;d[a+3]=d[b+3]=c.road*255}
  const t=new THREE.DataTexture(d,n,n);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
// what country it is: forest, badlands, and in the farmland how golden or how dark each field is
async function zones(n){const d=new Uint8Array(n*n*4),half=n*n/2;let clock=performance.now();
  for(let k=0;k<half;k++){const i=k%n,j=k/n|0;if(!i&&performance.now()-clock>24){await wait();clock=performance.now()}const x=((i+.5)/n-.5)*SIZE,z=((j+.5)/n-.5)*SIZE,c=country(x,z),a=k*4,b=(n*n-1-k)*4;d[a]=d[b]=c.forest*255;d[a+1]=d[b+1]=c.rock*255;if(c.farm<.4||baseGap(x,z)<12||steep(x,z,4)>.38)continue;const f=field(x,z),e=Math.min(1,Math.max(0,(f.edge-2)/1.5));d[a+2]=d[b+2]=e*[255,0,95][f.crop];d[a+3]=d[b+3]=e*[0,255,0][f.crop]}
  for(let k=0;k<n*n;k++)d[k*4+3]=255-d[k*4+3]; // stored the other way up, so nothing is fully see-through
  const t=new THREE.DataTexture(d,n,n);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
// the town map's six surfaces, with dry grass in place of its scorched earth
const GROUND=['soil','track','gravel','rubble','grass','rock'];
// colours of the country: dark needles under the pines, red earth and rock, golden stubble, turned soil with furrows
const LAND=(noise)=>`{vec4 zo=texture2D(uZone,(P+(${noise}-.5)*9.)/${SIZE}.+.5);float plain_=1.-road;
  // the open land isn't one colour: greener hollows, straw-coloured rises and bare red-brown earth, in patches a few hundred metres wide
  float w1_=texture2D(uN,P*.00131+.17).r,w2_=texture2D(uN,P.yx*.0031+.61).g,wide_=w1_*.7+w2_*.3,open_=(1.-m.r)*(1.-m.b)*(.35+.65*plain_)*smoothstep(.90,.975,normalize(vGN).y);
  col=mix(col,vec3(.88,.94,.52)*dot(col,vec3(.35,.45,.2)),smoothstep(.54,.76,wide_)*.62*open_);col=mix(col,vec3(1.52,1.20,.74)*dot(col,vec3(.35,.45,.2)),smoothstep(.46,.24,wide_)*.55*open_);col*=mix(1.,.80+.42*w2_,open_);
  // photographs from the air, 20 metres wide: what the eye reads from the command view. Vehicle scrapes in bases and towns, stones and bare spots elsewhere.
  // Each is laid twice, turned and at two sizes, and noise picks between them, so no rows show. From very high up they fade, or the repeats would show as dots
  {const mat2 r_=mat2(.31,.951,-.951,.31);float p1_=smoothstep(.42,.58,texture2D(uN,P*.0123+.3).r),t_=smoothstep(.25,.75,max(m.r,road))*smoothstep(.40,.62,texture2D(uN,P.yx*.0087+.71).g)*.8,hi_=1.-smoothstep(260.,900.,length(vViewPosition));vec2 q1_=P*.047,q2_=r_*P*.031+.37;vec3 s_=mix(texture2D(uStony,q1_).rgb,texture2D(uStony,q2_).rgb,p1_),d_=mix(texture2D(uWorn,q2_*.83).rgb,texture2D(uWorn,q1_*.79+.5).rgb,p1_);
    vec3 a_=mix(s_,d_,t_)*2.;col*=mix(vec3(1.),mix(a_,a_*a_,.35),(1.-m.b*.7)*smoothstep(.80,.95,normalize(vGN).y)*(.12+.80*hi_));}
  float grey=dot(col,vec3(.35,.45,.2));
  col=mix(col,vec3(.62,.72,.42)*(grey*.75+.012),zo.r*.62*plain_);col=mix(col,vec3(1.62,.93,.60)*grey*1.12,zo.g*.68);
  vec4 fi=texture2D(uZone,P/${SIZE}.+.5);float D_=length(vViewPosition);vec2 q_=vec2(dot(P,vec2(.7071)),dot(P,vec2(.7071,-.7071)));q_*=q_.y>0.?-1.:1.;float v_=q_.x*.2377+q_.y*.9713,fw_=1.-smoothstep(60.,320.,D_),fur=sin(v_*5.2)*fw_;
  float gold=smoothstep(.6,.95,fi.b),green=smoothstep(.15,.33,fi.b)*(1.-gold),dark=1.-fi.a;col=mix(col,vec3(1.75,1.36,.70)*grey*(1.+.10*fur),gold*.72*plain_);col=mix(col,vec3(.74,1.02,.42)*grey*(1.+.16*fur),green*.75*plain_);col=mix(col,vec3(.92,.66,.47)*grey*(.80+.22*fur),dark*.85*plain_);}
`;
// the water in the pools: still, dark and mirror-like
function water(){const G=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#2d3a36',roughness:.07,metalness:0,transparent:true,opacity:.86,envMapIntensity:1.25});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uN:U.uN,uT:U.uT});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uN;uniform float uT;varying vec3 vW;').replace('#include <normal_fragment_maps>','{vec2 a=vW.xz*.11+uT*vec2(.006,.004),b=vW.zx*.29-uT*.009;vec2 n=vec2(texture2D(uN,a).r-texture2D(uN,a+.012).r,texture2D(uN,b).g-texture2D(uN,b+.012).g);normal=normalize((viewMatrix*vec4(normalize(vec3(n.x*.35,1.,n.y*.35)),0.)).xyz);}')};
  for(const p of POOLS){const g=new THREE.PlaneGeometry(p.r*2.3,46);g.rotateX(-Math.PI/2);const s=along(p.x,p.z),slope=70/230*Math.cos(s/230),o=new THREE.Mesh(g,m);o.rotation.y=-Math.PI/4+Math.atan(slope);o.position.set(p.x,p.y,p.z);o.receiveShadow=true;o.renderOrder=1;o.name='pool';G.add(o)}return G}
// the town map's paint with three things changed: roads come from the mask, the scorch slot is the river's gravel, and there is no tank standing in the middle
const swap=(s,pairs)=>pairs.reduce((s,[a,b])=>{if(!s.includes(a))throw new Error('core/map/ground.js has changed, look at: '+a.slice(0,60));return s.replaceAll(a,b)},s);
const size=s=>s.replaceAll('/420.0+.5',`/${SIZE}.0+.5`);
const near=s=>s.includes('kS[6]')?'uniform sampler2D uZone,uWorn,uStony;'+swap(s,[['0.5882','0.4000']]):size(swap(s,[
  ['float road=1.-smoothstep(2.5,3.9,ar+(b2-.5)*2.2+(b1-.5)*1.4);','float road=smoothstep(.25,.75,m.a+(b2-.5)*.5);'],
  ['vec2 wp=P+','float hz=smoothstep(350.,1100.,D);key=mix(key,.52,hz);b1=mix(b1,.5,hz);b2=mix(b2,.5,hz);a2=mix(a2,.5,hz);a3=mix(a3,.5,hz);a1=mix(a1,T(P.yx,.00093).r,hz);vec2 wp=P+'],
  ['col*=mix(vec3(1.),vec3(.50',LAND('vec2(b2,b1)')+'col=mix(col,col*.55+vec3(.215,.180,.135),road*.62*(1.-.35*b1));col*=mix(vec3(1.),vec3(.50'],
  ['*smoothstep(6.,14.,length(P));','*0.;'],
  ['*(1.-w[4]*.8));','*0.);'],
  ['w[4]=k;}','{float g=smoothstep(.62,.46,key*.7+b2*.35)*(1.-m.r)*(1.-road)*(1.-w[3])*(1.-k);w[0]*=1.-g*.97;w[2]*=1.-g*.9;w[4]=g;}w[2]=max(w[2],k*(.35+.65*stones));w[1]=max(w[1],k*.55*(1.-stones));}'],
  ['on=road*(1.-hump)*','on=0.*'],
  ['off*1.05','off*1.7'],
  ['float foot=mix(1.,','float foot=mix(1.,1.+0.*']]));
const far=s=>s.includes('uSoil,uTrack')?'uniform sampler2D uZone,uWorn,uStony;'+s:size(swap(s,[
  // from high up the small patterns would show as rows of tiles
  ['vec4 m=texture2D(uMask','float hz=smoothstep(350.,1100.,D);key=mix(key,.52,hz);b1=mix(b1,.5,hz);b2=mix(b2,.5,hz);a2=mix(a2,.5,hz);vec4 m=texture2D(uMask'],
  ['road=1.-smoothstep(2.5,3.9,ar+(b2-.5)*2.2+(b1-.5)*1.4)','road=smoothstep(.25,.75,m.a+(b2-.5)*.5)'],
  ['col*=mix(vec3(1.),vec3(.50,.46,.43),smoothstep(0.,.75,m.b));',LAND('vec2(b2,b1)')+'col=mix(col,col*.55+vec3(.215,.180,.135),road*.55);'],
  ['lay(uBurnt,','lay(uGravel,'],
  ['vec3 col=mix(soil,gravel,bare);','vec3 col=mix(mix(soil,gravel,bare),lay(uBurnt,P*.4,far)*(.86+.30*a2),smoothstep(.62,.46,key*.7+b2*.35)*(1.-m.b));'],
  ['float rut=(1.-smoothstep(.16,.42,abs(ar-1.43)))*road;','float rut=0.;'],
  ['gAO=mix(1.,','gAO=mix(1.,1.+0.*']]));
// kept as plain numbers, not colours: half grey changes nothing
const aerial=async(base,low)=>{const L=new THREE.TextureLoader(),get=async n=>{const t=await L.loadAsync(`${base}ground/${n}-${low?'low-':''}aerial.webp`);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=low?4:8;return{value:t}};const[uWorn,uStony]=await Promise.all(['worn','stony'].map(get));return{uWorn,uStony}};
export async function add(ctx){const low=!!ctx.low;if(!U.uN.value)initNoise(512);
  const above=aerial(ctx.base,low),loading=low?plain(ctx.base,GROUND):pictures(ctx.base,GROUND);loading.catch(()=>{});above.catch(()=>{});await wait();const k=low?1.8:1,g=await shape(low?110000:250000,k,{height,want:want(k),ease:0});await wait();const n=low?1024:2048,cov=await mask(n),zone=await zones(1024),pic=await loading,air=await above;
  const o=new THREE.Mesh(g,low?paintLow({...pic,uMask:{value:cov},uZone:{value:zone},...air},far,'-river'):paint({uCol:{value:pic.col},uDat:{value:pic.dat},uMask:{value:cov},uZone:{value:zone},...air},near,'-river'));o.receiveShadow=true;o.name='ground';
  if(!low&&ctx.renderer)for(const t of[pic.col,pic.dat]){ctx.renderer.initTexture(t);t.source.data.data=null}
  const G=new THREE.Group();G.add(o,water());G.userData.stats={triangles:g.index.count/3,drawCalls:1};return G}
