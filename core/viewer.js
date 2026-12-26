import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import * as W from './world.js';
import {UNITS,LABELS} from '../assets/index.js';
import {CLIPS,clipNames} from './soldier.js';
import {roll} from './running.js';
import {spin} from './airframe.js';
import {movesOf,propPlane,runMoves,setMoving} from './jet.js';
import {runPump} from './pump.js';
import {showState} from './states.js';
import {addProps} from './props.js';
import './fog.js';
import {calm} from './calm.js';
import {FirstPerson} from './first-person.js';
import {WAYS,SQUAD} from './ways.js';
import {Boarding} from './climb.js';
import {HALL,hangarZ} from './base-airfield.js';

const $=i=>document.getElementById(i),step=t=>{$('load').firstElementChild.textContent=t;return new Promise(r=>setTimeout(r,20))};
const touch=matchMedia('(pointer:coarse)').matches,q=new URLSearchParams(location.search),still=q.has('still');
// no graphics card: the browser draws on the processor, so use the lightest settings and only redraw when something moves
const SOFT=!still&&(q.has('soft')||(()=>{try{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');return/swiftshader|basic render|llvmpipe|software/i.test(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch{return false}})()),LOW=touch&&!still||SOFT||q.has('low');
const wide=()=>innerWidth/innerHeight;
// plays a weapon's own sounds: the best recording of each step, chosen on the soundboard
const listen=set=>{if(!set)return()=>{};const NAME={shot:'shot',magOut:'reload-mag-out',magIn:'reload-mag-in',bolt:'bolt'};let ctx,bufs={};
  const load=async()=>{ctx=new AudioContext();const src=await(await fetch('assets/sound/sources.json')).json().catch(()=>({})),list=(Array.isArray(src)?src:[]).flatMap(o=>(o.files||[]).map(file=>({...o,file})));for(const k in NAME){const base=`${set}-${NAME[k]}`,all=list.filter(o=>new RegExp(`^${base}(-\\d+)?\\.ogg$`).test(o.file)).sort((a,b)=>(a.rank||1)-(b.rank||1));
    if(all[0])fetch('assets/sound/'+all[0].file).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>bufs[k]=b).catch(()=>{})}};
  addEventListener('pointerdown',()=>{if(!ctx)load();else if(ctx.state==='suspended')ctx.resume()});
  return k=>{if(!bufs[k])return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=bufs[k];g.gain.value=k==='shot'?.5:.8;s.connect(g).connect(ctx.destination);s.start()}};
async function boot(){
  // choose a unit with #its-id; the first one in assets/index.js is the default
  const id=q.get('unit')||location.hash.slice(1),unit=await UNITS[UNITS[id]?id:Object.keys(UNITS)[0]](),meta=unit.meta;
  document.title=`Generals: ${meta.name}`;$('unit').textContent=meta.name;W.U.uFoot.value.set(meta.contact[0],meta.contact[1]);
  // framing: how near the close view gets, and the height it looks at. meta.view overrides the vehicle values
  let {close=6.6,look:lookY=1.42,soft=1.5}=meta.view||{};const mid=new THREE.Vector3();W.U.uSoft.value=soft; // mid: the ground the camera looks at
  // two lists, units and buildings, with a button for each. Names and kinds come from assets/index.js, so no other unit has to load
  const pick=$('pick'),SIDES={usa:'USA',russia:'Russia',neutral:'On the map'},sideOf=u=>Object.keys(SIDES).find(s=>String(UNITS[u]).includes(`/${s}/`)),built=u=>LABELS[u][1]==='building',here=meta.kind==='building',
    SORTS=here?[['',()=>true]]:[[': soldiers',k=>k==='infantry'],[': vehicles',k=>k==='tank'||k==='vehicle'],[': aircraft',k=>k==='aircraft'],[': ships',k=>k==='ship']];
  for(const side in SIDES)for(const[name,fits]of SORTS){const g=document.createElement('optgroup');g.label=SIDES[side]+name;for(const u in UNITS)if(built(u)===here&&sideOf(u)===side&&fits(LABELS[u][1]))g.append(new Option(LABELS[u][0],u,false,u===meta.id));if(g.children.length)pick.add(g)}
  pick.hidden=pick.options.length<2;pick.onchange=()=>{location.hash=pick.value};pick.setAttribute('aria-label',here?'Choose a building':'Choose a unit');
  // the other list opens with the first one of the same army
  for(const[b,house]of[['tab-units',false],['tab-buildings',true]]){$(b).setAttribute('aria-pressed',String(here===house));$(b).onclick=()=>{if(here===house)return;const of=side=>Object.keys(UNITS).find(u=>built(u)===house&&sideOf(u)===side);location.hash=of(meta.faction)||of('usa')}}
  addEventListener('hashchange',()=>{if(!location.search)return location.reload();location.href=location.pathname+location.hash});const cv=$('c'),r=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:still});
  r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.95;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
  await step('Mixing the paint');W.initNoise(512);
  const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(38,1,.12,9000);S.fog=new THREE.FogExp2(0xffffff,.00062);
  S.environment=W.makeEnv(r);S.environmentIntensity=1.05;const sky=W.makeSky();S.add(sky);
  const sun=new THREE.DirectionalLight('#ffcf9a',5.1);sun.position.copy(W.SUN).multiplyScalar(90);sun.castShadow=true;
  const sc=sun.shadow.camera;sc.left=-17;sc.right=17;sc.top=17;sc.bottom=-17;sc.near=10;sc.far=190;sun.shadow.mapSize.setScalar(SOFT?1024:LOW?2048:4096);sun.shadow.bias=-.00025;sun.shadow.normalBias=.018;sun.shadow.radius=1.6;S.add(sun,sun.target);
  await step('Laying the coast');S.add(W.makeGround(SOFT?180:LOW?300:460),W.makeSea());
  await step('Growing the grass');const green=calm(W.makeGrass(SOFT?3500:LOW?11000:32000,SOFT?26:LOW?42:72),W.makeScrub(LOW));S.add(...green,W.makeRocks(W.rockMat()));
  // a very big aircraft is seen from further back, so trees and bushes nearer than meta.view.clear.plants would stand in front of it or in its rotors
  const room=meta.view?.clear;if(room){const m=new THREE.Matrix4(),none=new THREE.Matrix4().makeScale(0,0,0);green[1].traverse(o=>{if(!o.isInstancedMesh)return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);if(Math.hypot(m.elements[12],m.elements[14])<room.plants)o.setMatrixAt(i,none)}o.instanceMatrix.needsUpdate=true})}
  // a building stands on cleared ground: take away the grass, bushes and stones inside its walls
  const house=meta.kind==='building',cleared=new Map();
  // plots: [x from, x to, z from, z to] in the building's own directions. Clearing again puts back what an earlier size had taken away
  const clearGround=plots=>{const m=new THREE.Matrix4(),c=Math.cos(W.HEAD),s=Math.sin(W.HEAD),none=new THREE.Matrix4().makeScale(0,0,0);S.updateMatrixWorld(true);S.traverse(o=>{if(!o.isInstancedMesh)return;if(cleared.has(o))o.instanceMatrix.array.set(cleared.get(o));else if(unit.framing)cleared.set(o,o.instanceMatrix.array.slice());
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);const X=m.elements[12],Z=m.elements[14],x=X*c+Z*s,z=-X*s+Z*c;if(plots.some(([a,b,d,e])=>x>a-.4&&x<b+.4&&z>d-.4&&z<e+.4))o.setMatrixAt(i,none)}o.instanceMatrix.needsUpdate=true})};
  if(house&&!unit.framing)clearGround([[-meta.contact[0],meta.contact[0],-meta.contact[1],meta.contact[1]]]);
  await step('Assembling the '+meta.name+'');const tk=unit.build();tk.root.rotation.y=-W.HEAD;tk.root.position.y=W.H(0,0)-.012;S.add(tk.root);await tk.sheets;
  // a building that grows: each size stands on its own flat spot, and the camera, light and cleared ground go with it.
  // unit.framing: {'Name in states': {close, look, mid: [x,z] what the camera turns round, spot: [x,z] where the building's middle point goes, plots: [[x0,x1,z0,z1], ...] the ground it covers}}
  const settle=name=>{const f=unit.framing?.[name];if(!f)return;const c=Math.cos(W.HEAD),s=Math.sin(W.HEAD),at=(x,z)=>[x*c-z*s,x*s+z*c],P=f.plots,lo=i=>Math.min(...P.map(p=>p[i])),hi=i=>Math.max(...P.map(p=>p[i])),[X,Z]=f.spot;let y=-99;
    for(const[a,b,d,e]of P)for(let x=a;x<=b;x+=2)for(let z=d;z<=e;z+=2)y=Math.max(y,W.H(...at(x+X,z+Z)));
    const[rx,rz]=at(X,Z),[mx,mz]=at(X+(f.mid?.[0]??(lo(0)+hi(1))/2),Z+(f.mid?.[1]??(lo(2)+hi(3))/2));tk.root.position.set(rx,y-.012,rz);mid.set(mx,y,mz);close=f.close;lookY=f.look;clearGround(P.map(([a,b,d,e])=>[a+X,b+X,d+Z,e+Z]));
    const near=Math.hypot(mx,mz)<1.5;W.U.uFoot.value.set(near?(hi(1)-lo(0))/2:.01,near?(hi(3)-lo(2))/2:.01);sun.position.copy(W.SUN).multiplyScalar(90).add(mid);sun.target.position.copy(mid);sun.target.updateMatrixWorld();sc.far=190+close;sc.updateProjectionMatrix()};
  if(unit.framing)settle(Object.keys(unit.framing)[0]);
  // soldiers appear as a squad: the leader is the unit you zoom into, the rest share his meshes in a loose wedge
  const mates=[],squad=new THREE.Group(),WEDGE=[[-1.9,-2.2,.10],[-2.3,2.0,-.14],[-4.4,-3.9,.22],[-4.9,.5,-.05],[-4.1,4.3,-.24],[-6.6,-1.9,.08],[-6.9,2.6,-.10]],count=meta.squad||1;
  for(const[x,z,a]of WEDGE.slice(0,count-1)){const u2=tk.clips?unit.build(mates.length+2):null,m=u2?u2.root:tk.root.clone(),c=Math.cos(W.HEAD),s=Math.sin(W.HEAD),X=x*c-z*s,Z=x*s+z*c;m.position.set(X,W.H(X,Z)-.012,Z);m.rotation.y=-W.HEAD+a;squad.add(m);if(u2)mates.push(u2)}S.add(squad);
  // baked movements: each man runs slightly out of step with the others
  const actors=(tk.clips?[tk,...mates]:[]).map((u,i)=>({u,i,rocket:meta.launcher==='always'?!!u.launcher:i<2,mx:new THREE.AnimationMixer(u.root),y:u.root.position.y,off:(i*.381966)%1,rate:[1,.96,1.05,.93,1.02,.98,1.04,.95][i]})),STAND={rocket_ready:'crouch',rocket_aim:'crouch',rocket_fire:'crouch',rocket_stow:'crouch',suppress:'prone'},AUTO=['aim','idle','crouch','idle','aim','idle','crouch','idle'];
  let choice='',shown='',changed=0,sT=9,step_=0,T=0;
  const act=(a,name,fade=.28)=>{if(a.name===name)return;const c=a.u.clips.find(c=>c.name===name),n=a.mx.clipAction(c);n.reset();n.time=CLIPS[name].loop?a.off*c.duration:0;n.setLoop(CLIPS[name].loop?THREE.LoopRepeat:THREE.LoopOnce);n.clampWhenFinished=true;n.timeScale=a.rate;n.play();if(a.cur&&fade)a.cur.crossFadeTo(n,fade);else a.cur?.stop();a.cur=n;a.name=name;a.wait=0;changed=T};
  // the leader's hands in first person: shooting, reloading, aiming down sights
  const ear=window.AudioContext&&!still?listen(tk.works?.sounds):()=>{},hands=tk.works?new FirstPerson(tk,S,{ground:W.H,hear:ear}):null;let inside=false;
  // the leader raises his rifle when the player is in first person; a movement picked from the menu plays on everyone
  const move=(dt,fp)=>{const own=hands&&fp&&!choice;if(hands){hands.before();if(own)hands.update(dt);else if(inside)hands.stop();inside=own}for(const a of actors){if(own&&!a.i){if(hands.again)a.name='';act(a,hands.clip,hands.clip==='fire'?.02:hands.again?.10:.16);if(hands.clip==='fire')a.cur.timeScale=1;else if(hands.clip==='reload')a.cur.timeScale=1;a.mx.update(dt);a.u.root.position.y=a.y;if(a.u.tool)a.u.tool.visible=false;hands.after(.8*(gp-.03));continue}
      // a man without the team's special weapon covers the one who has it
      const mine=choice&&(a.rocket||!/^rocket/.test(choice))&&a.u.clips.some(c=>c.name===choice),want=mine?choice:choice&&a.i&&meta.roles&&STAND[choice]||(a.i?AUTO[a.i]:fp?'aim':'idle');act(a,want);a.mx.update(dt);const c=CLIPS[a.name],D=a.cur.getClip().duration;
      if(a.u.tool)a.u.tool.visible=a.name==='work';
      if(a.u.rocket)a.u.rocket.visible=!(a.name==='rocket_fire'&&a.cur.time>.04);
      if(!c.loop&&a.cur.time>=D){a.wait+=dt;if(a.wait>(a.name==='fire'?.05:a.name==='death'?1.4:.5)+a.off*.4)a.cur.reset().play(),a.wait=0}
      const h=c.air?Math.max(0,1-((a.cur.time-(c.air[0]+c.air[1])/2)/((c.air[1]-c.air[0])/2))**2)*c.height:0;a.u.root.position.y=a.y+(a.cur.time>c.air?.[0]&&a.cur.time<c.air?.[1]?h:0)}};
  // anti-tank upgrade: the leader and one other carry a launcher
  const kit=$('kit'),arm=on=>{actors.forEach(a=>{if(a.u.launcher)a.u.launcher.visible=meta.launcher==='always'||on&&a.rocket});changed=T;sT=0};
  if(tk.launcher&&meta.launcher!=='always'){for(const n of['Standard kit','Anti-tank upgrade'])kit.add(new Option(n));kit.hidden=false;kit.onchange=()=>{arm(kit.selectedIndex===1);if(!kit.selectedIndex&&/^rocket/.test(choice))choice=clipBox.value='';kit.blur()}}
  const clipBox=$('clip');if(actors.length){clipBox.add(new Option('Standing by',''));for(const n of clipNames(tk))clipBox.add(new Option({pinned:'Pinned down',board:'Climbing in',sit:'Riding',suppress:'Suppressing fire'}[n]||n[0].toUpperCase()+n.slice(1).replace('_',' '),n));clipBox.hidden=false;clipBox.onchange=()=>{choice=clipBox.value;if(/^rocket/.test(choice)&&!kit.selectedIndex&&kit.options.length){kit.selectedIndex=1;arm(true)}clipBox.blur()}}
  // vehicles: run the wheels and tracks on the spot, each side at its own speed in metres a second
  const gaze=new THREE.Object3D(),looks=tk.rotors||tk.running&&!tk.turret;if(looks)tk.root.add(gaze);const levers={},hinged=tk.moving?.length,jet=hinged&&!tk.running&&!tk.rotors?.length;let turned=0,speed=0,nod=tk.pump?.start||0;
  const steers=tk.running?.wheels.some(w=>w.steerNode),DRIVE={'':[0,0],'Drive forward':[3,3],'Reverse':[-2,-2],...steers?{'Turn left':[1.5,2,1],'Turn right':[2,1.5,-1]}:{'Turn left':[-1.2,1.2],'Turn right':[1.2,-1.2]}},went=[0,0];let lock=0;
  if(tk.running){for(const n of[...Object.keys(DRIVE),...hinged?Object.keys(movesOf(tk)):[]])clipBox.add(new Option(n||'Parked',n));clipBox.hidden=false;clipBox.onchange=()=>{choice=clipBox.value;if(/^Doors/.test(choice)&&tk.exit&&zt<=.9){yt=3.75;pt=.12;zt=Math.max(zt,.72)}clipBox.blur()}} // troop doors are at the back, so swing round to see them
  // nobody climbs into a building, so the zoom stops outside it
  const most=house?.82:1;if(house)$('b2').hidden=true;
  // a command centre can show its gun battery firing (core/viewer-battery.js)
  const STRIKE='Artillery strike';let guns=null;
  const shift=tk.crew?.play||'Repairing'; // what the choice that brings the people of this building is called
  if(jet){for(const n in movesOf(tk))clipBox.add(new Option(n));if(tk.crew?.play)clipBox.add(new Option(shift));if(/-command-centre$/.test(meta.id))clipBox.add(new Option(STRIKE));clipBox.hidden=false;clipBox.onchange=()=>clipBox.blur()}
  if(tk.states){const box=tk.running||tk.rotors||hinged?kit:clipBox;box.setAttribute('aria-label','Choose how it looks');for(const n in tk.states)box.add(new Option(n));box.hidden=false;box.onchange=()=>{showState(tk,box.value);settle(box.value);r.shadowMap.needsUpdate=true;shown=T;box.blur()}} // a truck has its movements in the other menu
  if(/-command-centre$/.test(meta.id)&&!still)clipBox.addEventListener('change',async()=>{const on=clipBox.value===STRIKE;
    if(on&&!guns){const{showBattery}=await import('./viewer-battery.js');guns??=showBattery(S,tk.root,meta,W.H)}
    if(clipBox.value!==STRIKE){if(!on&&guns){guns.step(0,false);goal=far;sun.position.copy(W.SUN).multiplyScalar(90).add(mid.copy(far.mid));sun.target.position.copy(far.mid);sun.target.updateMatrixWorld();r.shadowMap.needsUpdate=true;shown=T}return}
    const[x,z]=guns.middle,to=new THREE.Vector3(x,far.mid.y,z),a=meta.contact;clearGround([[-a[0],a[0],-a[1],a[1]],[-26,26,32,52]]);
    goal={close:wide()<1?52:34,look:2,mid:to};yt=.28; // all three guns in the picture, also on a phone
    sun.position.copy(W.SUN).multiplyScalar(90).add(to);sun.target.position.copy(to);sun.target.updateMatrixWorld();zt=.6});
  // damaged, destroyed and half-built versions: made when first chosen, and shown in place of the unit
  let instead=null;const made={},version=async name=>{const V=await unit.versions();if(name&&!made[name]){const v=made[name]=V[name]();await v.sheets;S.add(v.root)}for(const n in made)made[n].root.visible=n===name;tk.root.visible=!name;instead=name?made[name]:null;r.shadowMap.needsUpdate=true;shown=T;sT=0};
  if(unit.versions){const box=$('version');box.add(new Option('As new',''));for(const n of meta.versions)box.add(new Option(n));box.hidden=false;box.onchange=()=>{version(box.value);box.blur()};const n=q.get('version');if(meta.versions.includes(n)){box.value=n;await version(n)}}
  if(tk.rotors?.length){for(const n of[...propPlane(tk)?['Engines off','Propellers turning']:['Rotors stopped','Rotors turning'],...hinged?Object.keys(movesOf(tk)):[]])clipBox.add(new Option(n));clipBox.selectedIndex=1;clipBox.hidden=false;clipBox.onchange=()=>clipBox.blur()}
  // soldiers climb in and out: the squad comes when it is first asked for
  // a crew with a written way (way.routes) takes the place of the figures the vehicle draws, and opens what it has to
  const way=WAYS[meta.id],NAMES=way?.names||(way?.routes?['Crew get in','Crew get out']:['Soldiers get in','Soldiers get out']),CLIMBS={[NAMES[0]]:false,[NAMES[1]]:true};let crew=null,calling=null;
  const there=on=>{for(const n of way?.hide||[]){const o=tk.root.getObjectByName(n);if(o)o.visible=!on}if(tk.head&&way?.hide?.includes(tk.head.name))tk.head.visible=!on};
  // the camera goes to the door while they climb, and back again
  const far={close,look:lookY,mid:mid.clone()};let goal=null;const door=()=>{const see=way.view,x=see?.at[0]??way.x??1.27,z=see?.at[1]??(way.side||1)*(way.edge||1);return{close:see?.close??(way.kind==='door'?6.2:5.4),look:see?.look??1.15,mid:tk.root.localToWorld(new THREE.Vector3(x,0,z)).setY(0)}};
  const call=async()=>crew||(calling||=(async()=>{const m=await UNITS[SQUAD[meta.faction]]();return crew=new Boarding(tk.root,way,Array.from({length:way.routes?way.routes.length:m.meta.squad},(_,i)=>m.build(i+1)))})());
  const board=async name=>{if(!(name in CLIMBS)){crew?.show(false);if(crew){goal=far;there(false)}r.shadowMap.needsUpdate=true;shown=T;return}if(zt<=.9){const right=way.side!==-1;yt=way.view?.yaw??(right?-.75:2.25);pt=way.view?.pitch??.06;zt=Math.max(zt,.80)}await call();if(clipBox.value===name)goal=door();if(clipBox.value===name||still){there(true);crew.start(CLIMBS[name])}shown=T};
  if(way){for(const n in CLIMBS)clipBox.add(new Option(n));clipBox.addEventListener('change',()=>board(clipBox.value))}
  let bay=null;
  // the same at a repair bay, where the mechanics are small beside the building
  if(tk.crew&&house)clipBox.addEventListener('change',()=>{if(clipBox.value!==shift){if(goal||close<far.close)goal=far;return}const see=tk.crew.view;if(see){goal={close:see.close,look:see.look,mid:tk.root.localToWorld(new THREE.Vector3(see.mid[0],0,see.mid[1])).setY(far.mid.y)};yt=see.yaw;pt=see.pitch;zt=Math.max(zt,.80);return}const[x,,z]=tk.crew.lane;goal={close:9,look:1.3,mid:tk.root.localToWorld(new THREE.Vector3(x+2.2,0,z-.4)).setY(far.mid.y)};yt=1.14;pt=.19;zt=Math.max(zt,.80)});
  // the same at an airfield, for a jet and for the giant of its side (core/crew-airfield.js). The giant needs the big hall
  const field=/-airfield$/.test(meta.id)&&!still&&await import('./crew-airfield.js'),VISITS=field?field.VISITS[meta.faction]:{};
  if(field){for(const n in VISITS)clipBox.add(new Option(n));clipBox.addEventListener('change',()=>{const v=VISITS[clipBox.value];if(!v){if(goal||bay)settle(kit.value);goal=null;return}const big=v[1]===5;if(big&&kit.value!=='Big hangar'){kit.value='Big hangar';showState(tk,kit.value)}settle(kit.value);
      const s=v[2],to=tk.root.localToWorld(new THREE.Vector3(s.at[0],0,s.at[1]+(big?HALL.z:hangarZ(v[1])))).setY(mid.y);goal={close:s.close,look:s.look,mid:to};sun.position.copy(W.SUN).multiplyScalar(90).add(to);sun.target.position.copy(to);sun.target.updateMatrixWorld();yt=s.yaw;pt=s.pitch;zt=Math.max(zt,.80);r.shadowMap.needsUpdate=true});
    kit.addEventListener('change',()=>{if(clipBox.value in VISITS){clipBox.value='Standing by';goal=null}if(bay?.free){bay.free();bay=null}})}
  const pose=(a,name,t)=>{if(!a.u.clips.some(c=>c.name===name))name=STAND[name]||'crouch';a.mx.stopAllAction();a.name=name;a.cur=a.mx.clipAction(a.u.clips.find(c=>c.name===name)).reset().play();a.cur.time=t*a.cur.getClip().duration;if(a.u.tool)a.u.tool.visible=name==='work';if(a.u.rocket)a.u.rocket.visible=!(name==='rocket_fire'&&a.cur.time>.04);a.mx.update(0)};

  const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:SOFT?0:4}));comp.addPass(new RenderPass(S,C));
  // edge smoothing on a real graphics card now and then leaves one invalid pixel, and bloom spreads it until the whole frame goes black. Fill it from its neighbours first
  if(!SOFT)comp.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D tDiffuse;bool good(vec4 c){return all(notEqual(floatBitsToUint(c)&0x7f800000u,uvec4(0x7f800000u)));}
    void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(tDiffuse,0)-1;vec4 c=texelFetch(tDiffuse,p,0);
      if(!good(c)){vec4 s=vec4(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 k=texelFetch(tDiffuse,clamp(p+ivec2(x,y),ivec2(0),m),0);if(good(k))s+=vec4(k.rgb,1.);}c=vec4(s.rgb/max(s.a,1.),1.);}
      gl_FragColor=c;}`}));
  let ao;if(!LOW){ao=new GTAOPass(S,C,4,4);ao.updateGtaoMaterial({radius:Math.min(.55,close*.11),distanceExponent:1.4,thickness:1.2,scale:1.25,samples:16});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:12});comp.addPass(ao)}
  const bl=new UnrealBloomPass(new THREE.Vector2(4,4),.12,.6,1.4);if(!SOFT)comp.addPass(bl);comp.addPass(new OutputPass());
  const gr=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},a:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D tDiffuse;uniform float t,a;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec2 d=v-.5;float r2=dot(d*vec2(min(a,1.6),1.)/1.2,d*vec2(min(a,1.6),1.)/1.2);vec2 o=d*r2*.0035;vec3 c=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);
    float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*c*(3.-2.*c),.26);c+=mix(vec3(-.004,.006,.020),vec3(.022,.008,-.018),smoothstep(.05,.75,l));c=mix(vec3(l),c,1.06);c*=1.-.45*r2;c+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.020;gl_FragColor=vec4(c,1.);}`});comp.addPass(gr);
  let dpr=1;const size=()=>{const w=innerWidth,h=innerHeight;dpr=still?+q.get('still')||1:SOFT?Math.min(.6,620/w):Math.min(devicePixelRatio||1,LOW?1.35:1.5);r.setPixelRatio(dpr);r.setSize(w,h,false);comp.setPixelRatio(dpr);comp.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix();gr.uniforms.a.value=w/h;dirty=1};

  // ---- one continuous zoom: 0 command view, .72 beside the tank, 1 in the commander's seat
  // on an upright phone vehicles, aircraft and buildings are seen from further back, where a tree or bush stands in the usual line of sight, so start from a clear angle
  const from=still||wide()>=1||tk.clips?.52:house?.82:.28;/* tilt: a large site is seen from higher up, or the hills hide it */const tilt=unit.framing?.34:0;let dirty=1,z=.60,zt=.60,yaw=from,yt=from,pit=tilt,pt=tilt,ty=-.13,tt=-.13,gp=.03,gt=.03;
  const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,A=new THREE.Vector3(),B=new THREE.Vector3(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),M4=new THREE.Matrix4(),up=new THREE.Vector3(0,1,0);
  function view(){
    // aircraft: the pilot looks round without turning the aircraft, and a gun that follows his head turns as far as it can
    const lim=meta.turnLimit?meta.turnLimit*.01745:9;if(looks){gaze.rotation.y=ty;if(tk.turret){tk.turret.rotation.y=Math.max(-lim,Math.min(lim,ty));tk.gun.rotation.z=gp}}else if(tk.turret){tk.turret.rotation.y=ty;tk.gun.rotation.z=gp}else if(!house)tk.root.rotation.y=ty-W.HEAD;tk.root.updateMatrixWorld(true);
    if(instead){instead.root.position.copy(tk.root.position);instead.root.rotation.copy(tk.root.rotation);if(instead.turret&&!instead.still){instead.turret.rotation.y=ty;instead.gun.rotation.z=gp}}
    const o=Math.min(1,z/.84),port=Math.max(1,1.35/wide());
    const dist=Math.exp(mix(Math.log(Math.max(105,close*1.6)),Math.log(close),Math.pow(o,.92)))*port,ph=mix(.98,.055,ss(.0,.86,o))+pit,look=mix(.5,lookY,ss(.3,.9,o));
    A.set(Math.sin(yaw)*Math.cos(ph)*dist,look+Math.sin(ph)*dist,Math.cos(yaw)*Math.cos(ph)*dist).add(mid);A.y=Math.max(A.y,W.H(A.x,A.z)+.45);
    M4.lookAt(A,B.set(0,look,0).add(mid),up);Q.setFromRotationMatrix(M4);
    const f=ss(.85,.98,z);let near=0,fov=mix(34,31,ss(.2,.8,o));
    if(f>0){const eye=tk.eye.getWorldPosition(new THREE.Vector3()),d=new THREE.Vector3(Math.cos(gp*.8),Math.sin(gp*.8)-.055,0).transformDirection((looks?gaze:tk.turret||tk.root).matrixWorld);
      if(hands&&inside)near=hands.camera(eye,d,step_);d.add(eye);
      M4.lookAt(eye,d,up);Q2.setFromRotationMatrix(M4);A.lerp(eye,f);A.y+=Math.sin(f*Math.PI)*1.6;Q.slerp(Q2,f);fov=mix(fov,mix(wide()<1?72:52,wide()<1?46:30,near),f)}
    document.body.classList.toggle('sights',near>.4||!!(inside&&hands?.busy==='reload'));
    C.position.copy(A);C.quaternion.copy(Q);C.fov=fov;C.near=mix(.6,hands?.03:.06,ss(.3,.9,z));C.updateProjectionMatrix();sky.position.copy(A);if(tk.head)tk.head.visible=f<.6;if(tk.glazing)tk.glazing.visible=f<.6;const hs=Math.max(unit.framing?close*1.05:house?meta.contact[0]*2.2:Math.min(15,squad.visible&&count>1?9:close*2.8),Math.min(80,dist*.72*(1-f)));if(Math.abs(hs/sc.right-1)>.06){sc.left=sc.bottom=-hs;sc.right=sc.top=hs;sc.updateProjectionMatrix();sun.shadow.normalBias=.0011*hs;r.shadowMap.needsUpdate=true}
    if(ao)ao.enabled=z>.28;
    document.body.classList.toggle('fp',f>.9);if(hands&&!still){if(f<=.9&&document.pointerLockElement===cv)document.exitPointerLock();$('sights').setAttribute('aria-pressed',String(hands.aiming));$('rounds').textContent=hands.busy==='reload'?'Reloading':hands.left+' / 30'}for(const[b,v]of[['b0',0],['b1',.6],['b2',1]])$(b).setAttribute('aria-pressed',String(Math.abs(zt-v)<.13))}
  // a link can open with an animation already playing: ?unit=ka-226t&play=soldiers get in, or play=first person
  const wish=q.get('play')?.toLowerCase();if(wish==='first person'&&!house)zt=1;else if(wish)for(const box of[clipBox,kit]){const i=[...box.options].findIndex(o=>o.text.toLowerCase()===wish);if(i>=0){box.selectedIndex=i;box.dispatchEvent(new Event('change'));break}}
  r.shadowMap.autoUpdate=false;let seen='';
  function frame(dt){step_=dt;T+=dt;if(goal){const k=1-Math.exp(-dt*3);close+=(goal.close-close)*k;lookY+=(goal.look-lookY)*k;mid.lerp(goal.mid,k);shown=T;if(Math.abs(goal.close-close)<.002)goal=null}W.U.uT.value=T;gr.uniforms.t.value=still?0:T;const k=1-Math.exp(-dt*5.5);z+=(zt-z)*k;yaw+=(yt-yaw)*k;pit+=(pt-pit)*k;const m=Math.abs(tt-ty)+Math.abs(gt-gp);ty+=(tt-ty)*Math.min(1,k*.7);gp+=(gt-gp)*k;
    const live=actors.length&&!still&&!(SOFT&&!choice&&T-changed>.7&&actors[0].name===(z>.9?'aim':'idle')&&!hands?.active);if(live){move(dt,z>.9);shown=T}
    const drive=tk.running&&DRIVE[choice],aim=drive?.[2]||0,driving=drive&&(choice||Math.abs(lock)>.002);if(steers)lock+=(aim-lock)*(1-Math.exp(-dt*3));if(driving){went[0]+=drive[0]*dt;went[1]+=drive[1]*dt;roll(tk.running,...went,lock);shown=T}
    // search radars turn all the time, unless folded for the road
    if(tk.radars?.length&&!still&&!(levers.travel>.01)&&choice!=='Packed for travel'){for(const a of tk.radars)a.node.rotation[a.axis]+=a.speed*dt;r.shadowMap.needsUpdate=true;shown=T}else if(tk.radars)for(const a of tk.radars)a.node.rotation[a.axis]=0;
    if(tk.pump&&!still){runPump(tk.pump,nod+=tk.pump.speed*dt);r.shadowMap.needsUpdate=true;shown=T}
    // rotors run up to a watchable speed and down again; real speed would flicker on a screen
    if(guns&&clipBox.value===STRIKE){guns.step(dt,true);r.shadowMap.needsUpdate=true;shown=T}
    // a repair bay: its mechanics and a tank come when they are first asked for (core/mechanics.js)
    if(tk.crew&&!still){if(clipBox.value===shift)bay??=import(tk.crew.from||'./mechanics.js').then(m=>m.visit(tk,meta)).then(v=>bay=v);if(bay?.step?.(dt,clipBox.value===shift,levers.doors||0)){r.shadowMap.needsUpdate=true;shown=T}}
    if(field){const n=clipBox.value;if(n in VISITS&&(!bay||bay.name&&bay.name!==n&&!bay.out))(bay?.free?.(),bay=field.visit(tk,meta,n).then(v=>bay=v));if(bay?.step?.(dt,bay.name===n,levers.doors||0)){r.shadowMap.needsUpdate=true;shown=T}}
    if(hinged&&!still&&runMoves(tk.moving,levers,bay?.out?bay.doors||(tk.crew?.play?'Doors open':'Repairing'):way?.open&&clipBox.value in CLIMBS?{to:way.open}:clipBox.value,dt,tk.job)){r.shadowMap.needsUpdate=true;shown=T}
    if(crew&&!still&&clipBox.value in CLIMBS){const busy=crew.update(dt);if(busy||!SOFT){r.shadowMap.needsUpdate=true;shown=T}}
    if(tk.rotors?.length&&!still){speed+=((clipBox.selectedIndex===1||clipBox.value==='Gear up'||clipBox.value in CLIMBS?14:0)-speed)*(1-Math.exp(-dt*.8));if(speed>.02){turned+=speed*dt;spin(tk.rotors,turned);shown=T}}
    if(sT<3||m>1e-4||live||driving||speed>.02){r.shadowMap.needsUpdate=true}sT++;view();
    const key=[z,yaw,pit,ty,gp].map(v=>v.toFixed(3))+dpr+innerWidth+shown;if(SOFT&&sT>4&&key===seen)return;seen=key;comp.render()}
  addEventListener('resize',size);size();sT=0;
  if(still){window.shot=(a,b,c,d=-.13,e=.03,g=1)=>{squad.visible=!!g;z=zt=a;yaw=yt=b;pit=pt=c;ty=tt=d;gp=gt=e;r.shadowMap.needsUpdate=true;T=4;frame(0);frame(0)};window.anim=(n,t,all)=>actors.forEach(a=>pose(a,a.i&&!all?AUTO[a.i]:n,a.i&&!all?a.off:t));if(actors.length)anim('aim',0);window.C=C;window.hands=hands;window.board=async(out,t)=>{await call();there(true);{const g=door();close=g.close;lookY=g.look;mid.copy(g.mid)}if(way.open)setMoving(tk.moving,way.open);crew.start(out);for(let i=0;i<t*30;i++)crew.update(1/30);return crew.end};window.inside=v=>{inside=v};window.fpose=(n,t,p=0)=>{hands.before();pose(actors[0],n,t);hands.after(.8*(p-.03))};window.arm=arm;window.tk=tk;window.levers=s=>setMoving(tk.moving,s);window.show=s=>{showState(tk,s);settle(s)};window.version=version;window.pump=a=>runPump(tk.pump,a);window.roll=(l,r,t)=>roll(tk.running,l,r,t);window.ready=1;$('load').remove();return}

  // props join once the map is up. The standard renders above stay without them: those show the unit alone
  addProps(S,unit.framing?[60,60]:house?meta.contact:room?.props||[0,0],()=>{sT=0;seen='';r.shadowMap.needsUpdate=true});

  // ---- input
  const P=new Map();let pd=0;const drag=(dx,dy)=>{if(z>.9){tt-=dx*.0028;gt=Math.max((meta.gunLimits||[-20,20])[0]*.01745,Math.min((meta.gunLimits||[-20,20])[1]*.01745,gt-dy*.0018))}else{yt-=dx*.006;pt=Math.max(-.6,Math.min(.75,pt+dy*.004))}};
  const zoom=d=>{zt=Math.max(0,Math.min(most,zt+d));if(house)return;if(zt>.84&&zt<.99)zt=d>0?1:.82};
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom(-Math.sign(e.deltaY)*Math.min(.07,Math.abs(e.deltaY)*.0009))},{passive:false});
  // a soldier in first person. With a mouse the first click takes hold of it, then left shoots and right aims. Escape lets go
  const armed=()=>hands&&z>.9&&!choice,free=()=>document.pointerLockElement!==cv;let locks=!!cv.requestPointerLock,fell=0;
  if(hands){document.body.classList.add('armed');document.querySelector('.shoots').textContent=touch?'Drag to look':'Click to take control. Left click shoots, right click aims, R reloads, Escape lets go';cv.addEventListener('contextmenu',e=>armed()&&e.preventDefault());
    addEventListener('mousemove',e=>{if(!free()&&armed())drag(-e.movementX*.62*(hands.aiming?.6:1),-e.movementY*.62*(hands.aiming?.6:1))});
    addEventListener('mouseup',e=>{if(e.button===0)hands.trigger=false;if(e.button===2)hands.aiming=false});
    addEventListener('blur',()=>{hands.trigger=hands.aiming=false});document.addEventListener('pointerlockchange',()=>{document.body.classList.toggle('held',!free());if(free())hands.trigger=hands.aiming=false});
    addEventListener('keydown',e=>{if(armed()&&!e.repeat&&e.key.toLowerCase()==='r')hands.asked=true});
    const hold=(id,on,off)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(armed())on(b)});for(const n of['pointerup','pointercancel'])b.addEventListener(n,()=>off?.(b));
      b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat&&armed()){e.preventDefault();on(b)}});b.addEventListener('keyup',()=>off?.(b));b.addEventListener('contextmenu',e=>e.preventDefault())};
    hold('shoot',()=>hands.trigger=true,()=>hands.trigger=false);hold('sights',b=>{hands.aiming=!hands.aiming;b.setAttribute('aria-pressed',String(hands.aiming))});hold('reload',()=>hands.asked=true)}
  // plain mouse events, because pointer events say nothing about a second button pressed while the first is held
  cv.addEventListener('mousedown',e=>{if(!armed()||touch)return;if(e.button===2)hands.aiming=true;if(locks&&free()){cv.requestPointerLock()?.catch?.(()=>{locks=false})}else if(e.button===0)hands.trigger=true});
  cv.addEventListener('pointerdown',e=>{if(!free())return;cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);pd=0});
  cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
    if(P.size==1)drag(dx,dy);else{const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom((d-pd)*.0028);pd=d}});
  for(const e of['pointerup','pointercancel'])cv.addEventListener(e,x=>{P.delete(x.pointerId);pd=0});
  addEventListener('keydown',e=>{const k={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,30],ArrowDown:[0,-30]}[e.key];if(k)drag(...k);else if(e.key=='+'||e.key=='=')zoom(.06);else if(e.key=='-')zoom(-.06)});
  $('b0').onclick=()=>{zt=0;pt=0};$('b1').onclick=()=>{zt=.6;pt=tilt};$('b2').onclick=()=>{zt=1};
  // drop resolution if the device can't hold a smooth rate
  let last=performance.now(),acc=0,n=0,sc_=1;
  r.setAnimationLoop(t=>{const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;frame(dt);acc+=dt;if(++n==45){const f=acc/n;if(!SOFT&&f>.030&&sc_>.55){sc_*=.82;if(ao&&f>.045){comp.removePass(ao);ao=null}comp.setPixelRatio(dpr*sc_);r.setPixelRatio(dpr*sc_);r.setSize(innerWidth,innerHeight,false)}acc=n=0}});
  if(SOFT){$('soft').hidden=false}
  $('load').classList.add('gone');setTimeout(()=>$('load').remove(),900)}
boot().catch(e=>{console.error(e);$('load').firstElementChild.textContent='This browser could not start the 3D view. Try a current version of Chrome, Edge or Safari.'});
