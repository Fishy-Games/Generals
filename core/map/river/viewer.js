// Looks round the Dry River map: from high enough to see all of it, down to the street. Same light and effects as core/map/viewer.js
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import * as W from '../../world.js';
import {addMap,COUNT} from './index.js';
import '../../fog.js';
import {stand as height,SIZE,BASES,HIGH,FORDS,spot} from './land.js';
import {marks} from './marks.js';
const FAR=3600,HOME=.37; // metres from the ground when zoomed right out to plan the match, and the zoom of the command view (about 190 m up)
const DEEP=Math.log(415/FAR)/Math.log(1.2/FAR); // the zoom where the LA map's scale starts, which the unit markers go by
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),LOW=q.has('low')||matchMedia('(pointer:coarse)').matches&&!q.has('high');
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
// places to jump to, from the menu or with a link such as la.html#pier: name, x, z, zoom, direction, tilt
const USA=BASES[0],RUS=BASES[1],hill=HIGH[0],TO=-Math.PI/4;
const PLACES={plan:['The whole map',0,0,0,0,.5],town:['The town and its bridge',0,0,.4,TO],usa:['American base',USA.x,USA.z,.38,TO],russia:['Russian base',RUS.x,RUS.z,.38,TO+Math.PI],bridge:['On the bridge',...spot(0,-46),.97,TO],
  south:['South ford',...spot(FORDS[1].s,FORDS[1].t),.44,TO],north:['North ford',...spot(FORDS[0].s,FORDS[0].t),.44,TO],hill:['Long Hill',hill.x,hill.z,.43,TO+.5],street:['The main street',...spot(1,-128),.93,TO]};
async function boot(){
  const cv=$('c'),r=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.95;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;
  // a phone that can't run one part's paint would leave a hole there: say so, and draw the ground in a plain colour
  let plainGround=false;const broken=new Set();r.debug.onShaderError=(gl,p,v,fs)=>{const why=(gl.getShaderInfoLog(fs)||gl.getShaderInfoLog(v)||gl.getProgramInfoLog(p)||'no reason given').trim().slice(0,160);console.error('shader failed:',why);broken.add(why);const cur=$('note');cur.textContent='This device could not draw part of the map: '+[...broken][0];if(/uSoil|uCol/.test(gl.getShaderSource(fs)))plainGround=true};
  W.initNoise(512);const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(38,1,.12,9000);S.fog=new THREE.FogExp2(0xffffff,.0004);S.environment=W.makeEnv(r);S.environmentIntensity=1.05;const sky=W.makeSky();S.add(sky);
  const sun=new THREE.DirectionalLight('#ffcf9a',5.1),sc=sun.shadow.camera;sun.castShadow=true;sc.near=10;sc.far=5200;sun.shadow.mapSize.setScalar(LOW?2048:4096);sun.shadow.bias=-.00025;sun.shadow.radius=1.6;S.add(sun,sun.target);
  let n=0;const map=await addMap(S,{low:LOW,renderer:r,uT:W.U.uT,match:+q.get('match')||1,only:q.get('only')?.split(',')},name=>{$('load').firstElementChild.textContent=`Loading the map, ${++n} of ${COUNT}`});
  const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,C));
  // the same repair as core/viewer.js: one invalid pixel would turn the whole frame black in the bloom
  comp.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;bool good(vec4 c){return all(notEqual(floatBitsToUint(c)&0x7f800000u,uvec4(0x7f800000u)));}
    void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(tDiffuse,0)-1;vec4 c=texelFetch(tDiffuse,p,0);if(!good(c)){vec4 s=vec4(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 k=texelFetch(tDiffuse,clamp(p+ivec2(x,y),ivec2(0),m),0);if(good(k))s+=vec4(k.rgb,1.);}c=vec4(s.rgb/max(s.a,1.),1.);}gl_FragColor=c;}`}));
  let ao;if(!LOW){ao=new GTAOPass(S,C,4,4);ao.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1.2,scale:1.25,samples:16});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:12});
    // far away the contact shading has too little to go on and speckles the ridges and the horizon with black dots: leave it out there
    ao.gtaoMaterial.fragmentShader=ao.gtaoMaterial.fragmentShader.replace('gl_FragColor = FRAGMENT_OUTPUT;','gl_FragColor = FRAGMENT_OUTPUT;if(viewPos.z<-600.)gl_FragColor=vec4(1.);');comp.addPass(ao)}
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(4,4),.12,.6,1.4));comp.addPass(new OutputPass());
  let dpr=1;const size=()=>{const w=innerWidth,h=innerHeight;dpr=Math.min(devicePixelRatio||1,LOW?1.35:1.5);r.setPixelRatio(dpr);r.setSize(w,h,false);comp.setPixelRatio(dpr);comp.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()};addEventListener('resize',size);size();
  // the point looked at, which way, and the zoom: 0 is the command view, 1 stands in the street
  const v={x:0,z:0,yaw:0,pit:.5,zoom:0},t={...v},keys=new Set();let gx=1e9,gz=1e9,gs=0;
  function view(){const o=ss(0,1,v.zoom),d=Math.exp(mix(Math.log(FAR),Math.log(1.2),v.zoom))*(1+ss(.2,0,v.zoom)*Math.max(0,1.05/C.aspect-1)*.42),ph=Math.min(1.5,mix(.98,-.02,o)+v.pit),up=ss(500,2200,d),y=height(v.x,v.z)+mix(.5,1.7,o),a=C.position;
    a.set(v.x+Math.sin(v.yaw)*Math.cos(ph)*d,y+Math.sin(ph)*d,v.z+Math.cos(v.yaw)*Math.cos(ph)*d);a.y=Math.max(a.y,height(a.x,a.z)+1.2);C.lookAt(v.x,y,v.z);C.fov=mix(34,55,o)*(C.aspect<1?1.25:1);C.near=Math.max(.1,Math.min(6,d*.012));C.updateProjectionMatrix();sky.position.copy(a);S.fog.density=mix(.0004,.00005,up); // from this high the haze would hide the map
    
    // shadows follow the view in steps, so they don't crawl
    const hs=Math.max(26,Math.min(1450,d*1.05)),fx=v.x-Math.sin(v.yaw)*(hs-26)*.3-(o>.7?Math.sin(v.yaw)*18:0),fz=v.z-Math.cos(v.yaw)*(hs-26)*.3-(o>.7?Math.cos(v.yaw)*18:0);
    if(Math.hypot(fx-gx,fz-gz)>hs*.12||Math.abs(hs/gs-1)>.08){gx=fx;gz=fz;gs=hs;sc.left=sc.bottom=-hs;sc.right=sc.top=hs;sc.updateProjectionMatrix();sun.target.position.set(gx,height(gx,gz),gz);sun.position.copy(W.SUN).multiplyScalar(2400).add(sun.target.position);sun.shadow.normalBias=.0011*hs;r.shadowMap.needsUpdate=true}
    if(ao)ao.enabled=v.zoom>.3;for(const[b,z]of[['b0',0],['bn',HOME],['b1',.7],['b2',1]])$(b).setAttribute('aria-pressed',String(Math.abs(t.zoom-z)<.08))}
  const show=marks(cv),point=new THREE.Vector3(),pressed=id=>$(id).getAttribute('aria-pressed')==='true';let T=0;function frame(dt){if(plainGround){plainGround=false;map.parts.ground?.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshStandardMaterial({color:'#8d7658',roughness:.95})})}T+=dt;W.U.uT.value=T;const sp=Math.max(5,Math.exp(mix(Math.log(FAR),Math.log(1.2),t.zoom))*.6)*dt,f=(keys.has('w')||keys.has('ArrowUp')?1:0)-(keys.has('s')||keys.has('ArrowDown')?1:0),g=(keys.has('d')||keys.has('ArrowRight')?1:0)-(keys.has('a')||keys.has('ArrowLeft')?1:0);
    if(f||g)pan(-g*sp,f*sp);const k=1-Math.exp(-dt*7);for(const i in v)v[i]+=(t[i]-v[i])*k;view();map.parts.units?.userData.markers?.(C,Math.max(0,(v.zoom-DEEP)/(1-DEEP)),cv);show(C,v,point,{money:pressed('money'),routes:pressed('routes'),sites:map.parts.sites?.userData.sites,plan:v.zoom<.2});if($('markers'))$('markers').style.display=v.zoom<.12?'none':'';if(map.update(C))r.shadowMap.needsUpdate=true;comp.render()}
  const pan=(a,b)=>{const c=Math.cos(t.yaw),s=Math.sin(t.yaw),m=SIZE/2-12;t.x=Math.max(-m,Math.min(m,t.x-a*c-b*s));t.z=Math.max(-m,Math.min(m,t.z+a*s-b*c))},zoom=d=>t.zoom=Math.max(0,Math.min(1,t.zoom+d)),turn=(a,b)=>{t.yaw-=a*.005;t.pit=Math.max(-.5,Math.min(.5,t.pit+b*.003))};
  const P=new Map();let pd=0,mode=0;cv.oncontextmenu=e=>e.preventDefault();cv.addEventListener('wheel',e=>{e.preventDefault();zoom(-Math.sign(e.deltaY)*Math.min(.06,Math.abs(e.deltaY)*.0007))},{passive:false});
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);pd=0;mode=e.button===2||e.shiftKey});
  cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(P.size===1){if(mode||t.zoom>.8)turn(dx,dy);else{const m=Math.exp(mix(Math.log(FAR),Math.log(1.2),t.zoom))*.0011;pan(dx*m,dy*m*1.3)}}else{const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom((d-pd)*.0025);pd=d}});
  for(const e of['pointerup','pointercancel'])cv.addEventListener(e,x=>{P.delete(x.pointerId);pd=0});
  addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(k==='q')turn(-60,0);else if(k==='e')turn(60,0);else if(k==='+'||k==='=')zoom(.06);else if(k==='-')zoom(-.06);else keys.add(k)});addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));addEventListener('blur',()=>keys.clear());
  $('b0').onclick=()=>{t.x=t.z=t.yaw=0;t.zoom=0;t.pit=.5};$('bn').onclick=()=>{t.zoom=HOME;t.pit=0};$('b1').onclick=()=>{t.zoom=.7;t.pit=0};$('b2').onclick=()=>{t.zoom=1;t.pit=0};
  for(const b of['money','routes'])$(b).onclick=()=>$(b).setAttribute('aria-pressed',String(!pressed(b)));
  // another match number draws other supply points and derricks. It goes in the address, so a link shows the same match
  let match=+q.get('match')||1;const label=()=>$('match').textContent=`New match (${match})`;label();$('match').onclick=()=>{match=match%999+1;label();map.parts.sites?.userData.deal(match);r.shadowMap.needsUpdate=true;q.set('match',match);history.replaceState(null,'','?'+q+location.hash)};
  // for tests: go somewhere at once, and read what is being drawn
  window.go=(x,z,zoom,yaw,pit=0)=>{Object.assign(v,{x,z,zoom,yaw,pit});Object.assign(t,v);if(q.has('still'))for(let i=0;i<2;i++)frame(.02)};window.map=map;window.info=()=>{r.info.autoReset=false;r.info.reset();comp.render();const i={calls:r.info.render.calls,triangles:r.info.render.triangles,textures:r.info.memory.textures};r.info.autoReset=true;return i};
  const menu=$('spot');menu.add(new Option('Go to...',''));for(const k in PLACES)menu.add(new Option(PLACES[k][0],k));const visit=()=>{const k=location.hash.slice(1);if(PLACES[k]){window.go(...PLACES[k].slice(1));menu.value=k}};menu.onchange=()=>{if(!menu.value)return;if(location.hash.slice(1)===menu.value)visit();else location.hash=menu.value;menu.blur()};addEventListener('hashchange',visit);visit();
  if(map.failed.length)$('note').textContent='Some of the map did not load: '+map.failed.map(n=>`${n} (${map.why[n]})`).join(', ');
  let last=performance.now(),acc=0,c=0,k=1;window.ms=[];if(!q.has('still'))r.setAnimationLoop(now=>{const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;frame(dt);window.ms.push(dt*1000);if(window.ms.length>600)window.ms.shift();acc+=dt;if(++c===45){if(!document.hidden&&acc/c>.030&&k>.55){k*=.82;comp.setPixelRatio(dpr*k);r.setPixelRatio(dpr*k);r.setSize(innerWidth,innerHeight,false)}acc=c=0}});
  $('load').classList.add('gone');setTimeout(()=>$('load').remove(),900);window.ready=1}
boot().catch(e=>{console.error(e);$('load').firstElementChild.textContent='This browser could not start the 3D view. Try a current version of Chrome, Edge or Safari.'});
