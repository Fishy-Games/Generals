// The Dry River map on the screen: light, effects, camera and shadows. The map page and the game both use it. Same light and effects as core/map/viewer.js
import * as THREE from 'three';
import {daylight,fineShadows} from '../light.js'; // before anything that reads where the sun is
import {makeNight} from './night.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import * as W from '../../world.js';
import {addMap,COUNT} from './index.js';
import '../../fog.js';
import {stand as height,SIZE} from './land.js';
export const FAR=3600,HOME=.37; // metres from the ground when zoomed right out to plan the match, and the zoom of the command view (about 190 m up)
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export const mix=(a,b,t)=>a+(b-a)*t,reach=zoom=>Math.exp(mix(Math.log(FAR),Math.log(1.2),zoom)); // metres from the camera to the point it looks at
// LOW: the lighter version, for phones. say(text): a problem worth showing. step(name): one more part of the map is up
export async function makeStage({cv,LOW,only,say=()=>{},step=()=>{}}){
  const r=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.06;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;
  // a phone that can't run one part's paint would leave a hole there: say so, and draw the ground in a plain colour
  let plainGround=false;const broken=new Set();r.debug.onShaderError=(gl,p,v,fs)=>{const why=(gl.getShaderInfoLog(fs)||gl.getShaderInfoLog(v)||gl.getProgramInfoLog(p)||'no reason given').trim().slice(0,160);console.error('shader failed:',why);broken.add(why);say('This device could not draw part of the map: '+[...broken][0]);if(/uSoil|uCol/.test(gl.getShaderSource(fs)))plainGround=true};
  W.initNoise(512);const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(38,1,.12,9000);S.fog=new THREE.FogExp2(0xffffff,.0004);if(!LOW)fineShadows();const day=await daylight(S,r,{low:LOW,base:new URL('../../../assets/map/',import.meta.url).href,floor:9}),{sky,sun}=day,sc=sun.shadow.camera;sc.near=10;sc.far=5200;
  const night=makeNight(S,r,day,LOW);
  const map=await addMap(S,{low:LOW,renderer:r,uT:W.U.uT,only},step);
  const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)})),first=new RenderPass(S,C),draw=first.render.bind(first);let deep=null;first.render=(r,w,read,...a)=>{deep=read.depthTexture;draw(r,w,read,...a)};comp.addPass(first);
  // the same repair as core/viewer.js: one invalid pixel would turn the whole frame black in the bloom
  comp.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;bool good(vec4 c){return all(notEqual(floatBitsToUint(c)&0x7f800000u,uvec4(0x7f800000u)));}
    void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(tDiffuse,0)-1;vec4 c=texelFetch(tDiffuse,p,0);if(!good(c)){vec4 s=vec4(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 k=texelFetch(tDiffuse,clamp(p+ivec2(x,y),ivec2(0),m),0);if(good(k))s+=vec4(k.rgb,1.);}c=vec4(s.rgb/max(s.a,1.),1.);}gl_FragColor=c;}`}));
  let ao;if(!LOW){ao=new GTAOPass(S,C,4,4);ao.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1.2,scale:1.25,samples:16});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:12});
    // far away the contact shading has too little to go on and speckles the ridges and the horizon with black dots: leave it out there
    ao.gtaoMaterial.fragmentShader=ao.gtaoMaterial.fragmentShader.replace('gl_FragColor = FRAGMENT_OUTPUT;','gl_FragColor = FRAGMENT_OUTPUT;if(viewPos.z<-600.)gl_FragColor=vec4(1.);');comp.addPass(ao)}
  // smoke and fire go on after the contact shading, which would otherwise draw the outline of whatever they hide. Half size, because soft things don't need more
  const over=LOW?null:new Pass(),soft=over&&new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false});let puffs=null,bent=null;if(over){const lay=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{a:{value:null},b:{value:soft.texture},w:{value:null},hot:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D a,b,w;uniform float hot;varying vec2 u;void main(){vec2 p=u,o=vec2(0.);if(hot>0.)o=texture2D(w,u).xy;p+=o;vec4 s=texture2D(b,u+o*.25);gl_FragColor=vec4(texture2D(a,p).rgb*(1.-s.a)+s.rgb,1.);}',depthTest:false,depthWrite:false}));
    over.enabled=false;over.setSize=(w,h)=>{soft.setSize(Math.ceil(w/2),Math.ceil(h/2));bent?.setSize(soft.width,soft.height)};over.render=(r,write,read)=>{const c=r.getClearAlpha();const air=puffs.userData.bend,L=lay.material.uniforms,see=o=>{if(o.material?.uniforms?.tDeep){const U=o.material.uniforms;U.tDeep.value=deep;U.uPx.value.set(1/soft.width,1/soft.height);U.uNear.value.set(C.near,C.far)}};puffs.traverse(see);r.setRenderTarget(soft);r.setClearAlpha(0);r.clear();r.render(puffs,C);
    // hot air: how far each point of the picture is shifted. Only when there is any
    L.hot.value=air.visible?1:0;if(air.visible){air.traverse(see);if(!bent){bent=new THREE.WebGLRenderTarget(soft.width,soft.height,{type:THREE.HalfFloatType,depthBuffer:false});L.w.value=bent.texture}const k=r.getClearColor(new THREE.Color());r.setRenderTarget(bent);r.setClearColor(0,0);r.clear();r.render(air,C);r.setClearColor(k,c)}
    r.setClearAlpha(c);lay.material.uniforms.a.value=read.texture;r.setRenderTarget(write);lay.render(r)};comp.addPass(over)}
  // the scene these belong in, or null when they go in the main one. Its userData.bend is the scene of the hot air
  const overlay=()=>{if(!over)return null;over.enabled=true;puffs=new THREE.Scene();puffs.userData.bend=new THREE.Scene();puffs.userData.bend.visible=false;return puffs};
  // night vision and thermal sights (vision.js). Fetched when first used, so that the menu doesn't carry them
  let eyes=null,coming=null,want='';const slot=comp.passes.length,vision={get mode(){return want},get ready(){return coming},spots:list=>eyes?.spots(list),marks:list=>eyes?.marks(list),
    set(name){want=name;if(eyes)return eyes.set(name);if(name)coming||=import('./vision.js').then(m=>{eyes=m.makeVision(S,C,()=>deep);comp.insertPass(eyes.pass,slot);eyes.set(want)})}};
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(4,4),.12,.6,1.4));comp.addPass(new OutputPass());
  let dpr=1;const size=()=>{const w=innerWidth,h=innerHeight;dpr=Math.min(devicePixelRatio||1,LOW?1.35:1.5);r.setPixelRatio(dpr);r.setSize(w,h,false);comp.setPixelRatio(dpr);comp.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()};addEventListener('resize',size);size();
  // the point looked at, which way, and the zoom: 0 is the whole map, 1 stands in the street. v is now, t is where it is heading
  const v={x:0,z:0,yaw:0,pit:.5,zoom:0},t={...v};let gx=1e9,gz=1e9,gs=0,gt=0,T=0;
  function view(){const o=ss(0,1,v.zoom),d=Math.exp(mix(Math.log(FAR),Math.log(1.2),v.zoom))*(1+ss(.2,0,v.zoom)*Math.max(0,1.05/C.aspect-1)*.42),ph=Math.min(1.5,mix(.98,-.02,o)+v.pit),up=ss(500,2200,d),y=height(v.x,v.z)+mix(.5,1.7,o),a=C.position;
    a.set(v.x+Math.sin(v.yaw)*Math.cos(ph)*d,y+Math.sin(ph)*d,v.z+Math.cos(v.yaw)*Math.cos(ph)*d);a.y=Math.max(a.y,height(a.x,a.z)+1.2);C.lookAt(v.x,y,v.z);C.fov=mix(34,55,o)*(C.aspect<1?1.25:1);C.near=Math.max(.1,Math.min(6,d*.012));C.updateProjectionMatrix();sky.position.copy(a);S.fog.density=mix(.0004,.00005,up); // from this high the haze would hide the map
    
    // shadows follow the view in steps, so they don't crawl
    const hs=Math.max(26,Math.min(1450,d*1.05)),fx=v.x-Math.sin(v.yaw)*(hs-26)*.3-(o>.7?Math.sin(v.yaw)*18:0),fz=v.z-Math.cos(v.yaw)*(hs-26)*.3-(o>.7?Math.cos(v.yaw)*18:0);
    if(Math.hypot(fx-gx,fz-gz)>hs*.12||Math.abs(hs/gs-1)>.08||Math.abs(day.turned(T)-gt)>.004){gt=day.turned(T);gx=fx;gz=fz;gs=hs;sc.left=sc.bottom=-hs;sc.right=sc.top=hs;sc.updateProjectionMatrix();sun.target.position.set(gx,height(gx,gz),gz);sun.position.copy(day.toSun(T)).multiplyScalar(2400).add(sun.target.position);sun.shadow.normalBias=.0011*hs;day.blur(hs);r.shadowMap.needsUpdate=true}
    if(ao)ao.enabled=v.zoom>.3}
  const pan=(a,b)=>{const c=Math.cos(t.yaw),s=Math.sin(t.yaw),m=SIZE/2-12;t.x=Math.max(-m,Math.min(m,t.x-a*c-b*s));t.z=Math.max(-m,Math.min(m,t.z+a*s-b*c))},zoom=d=>t.zoom=Math.max(0,Math.min(1,t.zoom+d)),turn=(a,b)=>{t.yaw-=a*.005;t.pit=Math.max(-.5,Math.min(.5,t.pit+b*.003))};
  // moving things need their shadows drawn again
  const redraw=()=>r.shadowMap.needsUpdate=true;
  let lamps=null; // what shines at night: a function that gives the list
  function frame(dt,before){if(plainGround){plainGround=false;map.parts.ground?.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshStandardMaterial({color:'#8d7658',roughness:.95})})}T+=dt;W.U.uT.value=T;day.tick(T);
    const k=1-Math.exp(-dt*7);for(const i in v)v[i]+=(t[i]-v[i])*k;view();before?.();if(night.on)night.draw(lamps?.()||[],v.x,v.z,Math.max(190,Math.min(1100,reach(v.zoom)*2.4)),r.domElement.height);if(map.update(C))redraw();comp.render()}
  // has the graphics card get ready to draw the map, in the background where the browser can: otherwise the first picture stops the page for seconds
  const prepare=async()=>{try{r.setRenderTarget(comp.readBuffer);const done=r.compileAsync(S,C);r.setRenderTarget(null);await done}catch(e){r.setRenderTarget(null);console.warn('not made ready:',e)}};
  const info=()=>{r.info.autoReset=false;r.info.reset();comp.render();const i={calls:r.info.render.calls,triangles:r.info.render.triangles,textures:r.info.memory.textures};r.info.autoReset=true;return i};
  // draws with fewer pixels when the device can't keep up
  let last=0,acc=0,c=0,q=1;const run=each=>{last=performance.now();r.setAnimationLoop(now=>{const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;each(dt);acc+=dt;if(++c===45){if(!document.hidden&&acc/c>.030&&q>.55){q*=.82;comp.setPixelRatio(dpr*q);r.setPixelRatio(dpr*q);r.setSize(innerWidth,innerHeight,false)}acc=c=0}})};
  return{vision,night:{set:yes=>{night.set(yes);if(!yes)vision.set('')},get on(){return night.on},from:f=>lamps=f},r,scene:S,camera:C,map,v,t,frame,view,overlay,run,pan,zoom,turn,redraw,prepare,info,LOW}}
