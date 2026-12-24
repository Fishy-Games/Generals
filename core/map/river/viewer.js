// Looks round the Dry River map: from high enough to see all of it, down to the street
import * as THREE from 'three';
import {makeStage,reach,HOME,DEEP} from './stage.js';
import {COUNT} from './index.js';
import {BASES,HIGH,FORDS,VILLAGES,spot} from './land.js';
import {marks} from './marks.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),LOW=q.has('low')||matchMedia('(pointer:coarse)').matches&&!q.has('high');
// places to jump to, from the menu or with a link such as la.html#pier: name, x, z, zoom, direction, tilt
const USA=BASES[0],RUS=BASES[1],hill=HIGH[0],TO=-Math.PI/4;
const PLACES={plan:['The whole map',0,0,0,0,.5],town:['The town and its bridge',0,0,.4,TO],usa:['American base',USA.x,USA.z,.38,TO],russia:['Russian base',RUS.x,RUS.z,.38,TO+Math.PI],bridge:['On the bridge',...spot(0,-46),.97,TO],
  south:['South ford',...spot(FORDS[1].s,FORDS[1].t),.44,TO],north:['North ford',...spot(FORDS[0].s,FORDS[0].t),.44,TO],hill:['Long Hill',hill.x,hill.z,.43,TO+.5],street:['The main street',...spot(1,-128),.93,TO],
  ...Object.fromEntries(VILLAGES.map(v=>[v.id,[v.name,v.x,v.z,.5,TO]])),column:['Burnt column',...spot(3,-290),.66,TO]};
async function boot(){
  const cv=$('c');let n=0;const stage=await makeStage({cv,LOW,only:q.get('only')?.split(','),say:s=>$('note').textContent=s,step:()=>$('load').firstElementChild.textContent=`Loading the map, ${++n} of ${COUNT}`}),{map,v,t,camera:C,pan,zoom,turn}=stage,keys=new Set();
  const show=marks(cv),point=new THREE.Vector3(),pressed=id=>$(id).getAttribute('aria-pressed')==='true';
  function frame(dt){const sp=Math.max(5,reach(t.zoom)*.6)*dt,f=(keys.has('w')||keys.has('ArrowUp')?1:0)-(keys.has('s')||keys.has('ArrowDown')?1:0),g=(keys.has('d')||keys.has('ArrowRight')?1:0)-(keys.has('a')||keys.has('ArrowLeft')?1:0);if(f||g)pan(-g*sp,f*sp);
    stage.frame(dt,()=>{for(const[b,z]of[['b0',0],['bn',HOME],['b1',.7],['b2',1]])$(b).setAttribute('aria-pressed',String(Math.abs(t.zoom-z)<.08));map.parts.units?.userData.markers?.(C,Math.max(0,(v.zoom-DEEP)/(1-DEEP)),cv);show(C,v,point,{routes:pressed('routes'),plan:v.zoom<.2});if($('markers'))$('markers').style.display=v.zoom<.12?'none':''})}
  const P=new Map();let pd=0,mode=0;cv.oncontextmenu=e=>e.preventDefault();cv.addEventListener('wheel',e=>{e.preventDefault();zoom(-Math.sign(e.deltaY)*Math.min(.06,Math.abs(e.deltaY)*.0007))},{passive:false});
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);pd=0;mode=e.button===2||e.shiftKey});
  cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(P.size===1){if(mode||t.zoom>.8)turn(dx,dy);else{const m=reach(t.zoom)*.0011;pan(dx*m,dy*m*1.3)}}else{const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom((d-pd)*.0025);pd=d}});
  for(const e of['pointerup','pointercancel'])cv.addEventListener(e,x=>{P.delete(x.pointerId);pd=0});
  addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(k==='q')turn(-60,0);else if(k==='e')turn(60,0);else if(k==='+'||k==='=')zoom(.06);else if(k==='-')zoom(-.06);else keys.add(k)});addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));addEventListener('blur',()=>keys.clear());
  $('b0').onclick=()=>{t.x=t.z=t.yaw=0;t.zoom=0;t.pit=.5};$('bn').onclick=()=>{t.zoom=HOME;t.pit=0};$('b1').onclick=()=>{t.zoom=.7;t.pit=0};$('b2').onclick=()=>{t.zoom=1;t.pit=0};
  $('routes').onclick=()=>$('routes').setAttribute('aria-pressed',String(!pressed('routes')));
  // for tests: go somewhere at once, and read what is being drawn
  window.go=(x,z,zoom,yaw,pit=0)=>{Object.assign(v,{x,z,zoom,yaw,pit});Object.assign(t,v);if(q.has('still'))for(let i=0;i<2;i++)frame(.02)};window.map=map;window.info=stage.info;
  const menu=$('spot');menu.add(new Option('Go to...',''));for(const k in PLACES)menu.add(new Option(PLACES[k][0],k));const visit=()=>{const k=location.hash.slice(1);if(PLACES[k]){window.go(...PLACES[k].slice(1));menu.value=k}};menu.onchange=()=>{if(!menu.value)return;if(location.hash.slice(1)===menu.value)visit();else location.hash=menu.value;menu.blur()};addEventListener('hashchange',visit);visit();
  if(map.failed.length)$('note').textContent='Some of the map did not load: '+map.failed.map(n=>`${n} (${map.why[n]})`).join(', ');
  window.ms=[];if(!q.has('still'))stage.run(dt=>{frame(dt);window.ms.push(dt*1000);if(window.ms.length>600)window.ms.shift()});
  $('load').classList.add('gone');setTimeout(()=>$('load').remove(),900);window.ready=1}
boot().catch(e=>{console.error(e);$('load').firstElementChild.textContent='This browser could not start the 3D view. Try a current version of Chrome, Edge or Safari.'});
