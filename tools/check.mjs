// Checks every unit against AGENTS.md, and the lists, the maps and the battle. Run: npm run check
//   npm run check                   everything, side by side
//   npm run check -- t-90m battle   only these units and tests
//   npm run check -- 2/3            the second of three shares. GitHub runs all the shares at the same time
// A new test is one more TESTS.name=async()=>{...} below, above TESTS.shares and with a name of its own. It needs no other change: the full check and the shares find it there.
// A new test of the battle's rules can also be one more line beside orders.mjs and ammo.mjs
import fs from 'fs';import {execFile} from 'node:child_process';import * as THREE from 'three';import {BONES,CLIPS,clipNames} from '../core/soldier.js';import {UNITS} from '../assets/index.js';import {DETAIL,fileOf,headOf} from '../core/game/looks.js';import {fingerprint,same,fakeCanvas,members} from './fingerprint.mjs';import {crane} from '../core/crane.js';import {climbs} from './climb.mjs';import {movesOf,setMoving} from '../core/jet.js';import {pumpPose,runPump} from '../core/pump.js';import {showState} from '../core/states.js';import {PROPS} from '../assets/props/index.js';import {MAX,inspect,texFor,bytesFor} from './propfile.mjs';import {LANDMARKS as SPOTS,READY} from '../core/map/land.js';const LANDMARKS=SPOTS.filter(l=>READY.includes(l.id));import {collect,page} from './sources.mjs';import {share,sideBySide} from './side.mjs';
const BUDGET={tank:200000,vehicle:160000,aircraft:180000,ship:260000,infantry:40000,building:220000},VIEWS=['hero','side','rear','command','first-person'],HOUSE=VIEWS.slice(0,4);
// size as it stands. three.js guesses a larger box for meshes that can change shape, so those are measured point by point
const measure=(o,box=new THREE.Box3())=>{const v=new THREE.Vector3();o.traverse(m=>{if(!m.isMesh)return;if(m.isSkinnedMesh){m.computeBoundingBox();box.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld));return}const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)box.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld))});return box};
let bad=0;process.on('exit',()=>{if(bad)process.exitCode=1}); // asked at the very end, so that a fault found late still counts
const V=THREE.Vector3,canvases=fakeCanvas();
// Math.random is refused while a unit builds, wherever the call comes from. three.js may still use it for its own internal ids
const noRandom=f=>{const r=Math.random,lines=Error.stackTraceLimit;Error.stackTraceLimit=3;Math.random=()=>{const w=new Error().stack.split('\n').slice(2,4);if(w[0].includes('generateUUID'))return r();throw new Error('Math.random was used while building the unit, in: '+w.map(s=>s.trim()).join(' < '))};try{return f()}finally{Math.random=r;Error.stackTraceLimit=lines}};
const TESTS={};
TESTS.lists=async()=>{bad+=await(await import('./lists.mjs')).check()}; // assets/index.js and the tables in UNITS.md fit the units
async function checkUnit(id){
  const er=[],ok=(c,m)=>c||er.push(m),unit=await UNITS[id](),{meta,build}=unit,dir=`assets/${meta.faction}/${id}`,tank=meta.kind==='tank',man=meta.kind==='infantry',air=meta.kind==='aircraft',house=meta.kind==='building';
  // files and record
  ok(meta.id===id,'meta.id must match the id in assets/index.js');ok(['usa','russia'].includes(meta.faction)||house&&meta.faction==='neutral','meta.faction must be usa or russia. Only places on the map can be neutral');
  ok(fs.existsSync(dir+'/unit.js'),`the unit must live in ${dir}`);ok(BUDGET[meta.kind],'meta.kind must be one of '+Object.keys(BUDGET).join(', '));
  const rb=fs.existsSync(dir+'/RULES.md')?fs.readFileSync(dir+'/RULES.md','utf8'):'';ok(rb,'missing RULES.md');ok(!rb||/Decided|Proposed/.test(rb),'mark the values in RULES.md as Decided or Proposed');
  ok(new Set(meta.sources||[]).size>1,'list at least two different sources in meta.sources');for(const s of meta.sources||[])ok(/^https:\/\/[^\s/]+\.[^\s/]+\/\S+/.test(s),`not a full source address: ${s}`);
  ok(Array.isArray(meta.known),'meta.known must list known gaps (it may be empty)');
  const src=fs.readFileSync(dir+'/unit.js','utf8');ok(!/new THREE\.Color|mat\('#/.test(src),'take colours from core/parts.js');ok(!/(Texture|GLTF|OBJ|FBX|Image|File)Loader/.test(src),'no imported models or textures');ok(!/ShaderMaterial|onBeforeCompile/.test(src),'no shader of its own; use the shared materials');
  let u;canvases.length=0;try{u=noRandom(build)}catch(e){er.push(e.message)}
  if(u){const armed=tank||meta.kind==='vehicle'&&u.turret; // a fighting vehicle's turret, gun and tracks meet the same rules as a tank's
    ok(u.root&&(house||u.eye&&u.muzzle),'build() must return root, eye and muzzle');if(house)ok(u.spawn?.isObject3D&&!u.eye,'a building must return spawn (where new units step out) and no eye: nobody climbs into it');if(armed)ok(u.turret&&u.gun&&u.running,'a tank or fighting vehicle must also return turret, gun and running');if(meta.carries)ok(u.exit?.isObject3D&&u.moving?.some(m=>m.moves.doors),'a unit that carries troops must return exit (where they step out) and moving, with doors that open');if(air)ok(u.body&&(u.rotors?.length||u.rotors&&u.moving?.length)&&u.glazing,'an aircraft must also return body (the fuselage the published length and width describe), glazing and rotors. A jet returns an empty rotors list and moving, the parts that turn on hinges');
    u.root.updateMatrixWorld(true);const made=[...canvases],drawn=made.map(c=>JSON.stringify(c.drawn)).join();
    // the same code must give the same unit every time
    const print=fingerprint(u);canvases.length=0;const again=noRandom(build);ok(fingerprint(again)===print&&canvases.map(c=>JSON.stringify(c.drawn)).join()===(man?'':drawn),'two builds came out different');
    // size and budget. Meshes that share one shape count once: the game draws them together
    let tris=0,parts=0,nan=0;const shapes=new Set(),maps=new Set(),solid=[];
    u.root.traverse(o=>{if(!o.isMesh)return;parts++;shapes.add(o.geometry.uuid);const p=o.geometry.attributes.position;tris+=(o.geometry.index?o.geometry.index.count:p.count)/3*(o.count||1);for(const v of p.array)if(!Number.isFinite(v))nan++;if(o.material.map)maps.add(o.material.map.image);else solid.push(o)});
    ok(!nan,`${nan} broken vertex values`);ok(tris<=BUDGET[meta.kind],`${tris} triangles, budget ${BUDGET[meta.kind]}`);ok(shapes.size<=24,`${shapes.size} different meshes, limit 24`);
    const box=measure(u.root),s=box.getSize(new V()),near=(a,w,n)=>ok(Math.abs(a/w-1)<=.03,`${n} is ${a.toFixed(2)} m, published ${w} m (3% allowed)`);
    // published width and hull length are the hull's own, so turret fittings don't count
    const hb=new THREE.Box3();if(air)measure(u.rotors?.length?u.body:u.root,hb);else for(const c of u.root.children)if(c!==u.turret)measure(c,hb);const hs=hb.getSize(new V());
    if(meta.size.width)near(hs.z,meta.size.width,'width');if(meta.size.hull)near(hs.x,meta.size.hull,'hull length');if(meta.size.overall&&!air)near(s.x,meta.size.overall,'overall length');
    if(air){ // overall length and height are published with the rotors turning, so they are measured over the rotor discs
      let lo=hb.min.x,hi=hb.max.x,top=box.max.y;const w=new V();for(const r of u.rotors||[]){const R=r.diameter/2,ax=new V(+(r.axis==='x'),+(r.axis==='y'),+(r.axis==='z')).transformDirection(r.node.matrixWorld),c=r.node.getWorldPosition(new V());lo=Math.min(lo,c.x-R*Math.sqrt(1-ax.x*ax.x));hi=Math.max(hi,c.x+R*Math.sqrt(1-ax.x*ax.x));top=Math.max(top,c.y+R*Math.sqrt(1-ax.y*ax.y));
        let far=0;r.node.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){w.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).sub(c);far=Math.max(far,w.addScaledVector(ax,-w.dot(ax)).length())}});near(far*2,r.diameter,`${r.name} diameter`)}
      if(meta.size.overall)near(hi-lo,meta.size.overall,'overall length, rotors turning');if(meta.size.height)near(top,meta.size.height,'height');if(meta.size.span){const g=new THREE.Box3();u.root.traverse(o=>{if(o.isMesh&&!(u.rotors||[]).some(r=>{let q=o;while(q){if(q===r.node)return true;q=q.parent}return false}))measure(o,g)});near(g.getSize(new V()).z,meta.size.span,'wing span')}
      ok(meta.size.hull&&meta.size.height&&meta.size.overall,'an aircraft needs hull, height and overall in meta.size')}
    if(u.moving){ // every hinged part: named, a proper axis, within its limits, and nothing touches the ground in any movement
      // a building's foundations are meant to go into the ground, so only its moving parts are measured
      const low=()=>house?Math.min(...u.moving.map(m=>measure(m.node).min.y)):measure(u.root).min.y;
      const set={};for(const m of u.moving){const n=m.name;ok(n&&m.node.name===n&&u.root.getObjectByName(n)===m.node,`${n}: node and name must match`);ok(Math.abs(Math.hypot(...m.axis)-1)<.001,`${n}: axis must be one unit long`);ok(m.limits?.[0]<=0&&m.limits[1]>=0&&m.limits[0]<m.limits[1],`${n}: limits must be [lowest, highest] degrees with 0 between`);ok(Object.keys(m.moves||{}).length,`${n}: nothing moves it`);for(const c in m.moves)set[c]=1}
      for(const k of['pitch','roll','yaw'])for(const v of[-1,1]){if(set[k])setMoving(u.moving,{[k]:v});u.root.updateMatrixWorld(true);ok(low()>-.05,`${k} ${v}: a part goes into the ground`)}
      const M=movesOf(u);for(const n in M)for(const t of[.25,.5,.75,1]){setMoving(u.moving,Object.fromEntries(Object.entries(M[n].to||{}).map(([k,v])=>[k,v*t])));u.root.updateMatrixWorld(true);ok(low()>-.05,`${n}: a part goes into the ground`)}
      setMoving(u.moving,{});u.root.updateMatrixWorld(true)}
    if(u.job){ // a crane: it only travels with its hook at the right height, comes to every stop, and parks again
      const s={},seen=new Set();for(const k of['along','across','hook'])ok(u.moving?.some(m=>m.slide&&k in m.moves),`the crane has no part for ${k}`);let far=0;const go=busy=>{const a=s.along||0,b=s.across||0,more=crane(s,.1,u.job,busy);if((s.along!==a||s.across!==b)&&Math.abs(s.hook-u.job.carry)>1e-3)far++;return more};
      for(let i=0;i<900;i++){go(true);seen.add(s.stop%u.job.stops.length)}ok(seen.size===u.job.stops.length,'the crane misses a stop');for(let k=0;k<40;k++){for(let i=0;i<k*7;i++)go(true);let n=0;while(go(false)&&n<200)n++;ok(n<90&&!s.along&&!s.across&&!s.hook,'the crane must be parked within 9 seconds')}ok(!far,'the crane travels with its hook at the wrong height')}
    if(u.states){const S=Object.entries(u.states);ok(S.length>1,'states needs at least two entries');for(const[n,hide]of S)for(const h of hide)ok(u.root.getObjectByName(h),`state ${n} hides ${h}, which is not on the unit`);for(const h of new Set(S.flatMap(s=>s[1])))ok(u.root.getObjectByName(h)?.visible===!S[0][1].includes(h),`${h} must start as the first state shows it`)}
    if(unit.framing){const F=unit.framing,N=Object.keys(u.states||{});ok(N.length&&N.every(n=>F[n]?.plots?.length&&F[n].spot&&F[n].close&&F[n].look)&&Object.keys(F).every(n=>N.includes(n)),'framing needs close, look, spot and plots for every state, and no others');
      // what a state shows has to stand on the ground it says it covers
      for(const n of N.filter(n=>F[n])){showState(u,n);const P=F[n].plots,b=new THREE.Box3();u.root.updateMatrixWorld(true);u.root.traverseVisible(o=>{if(!o.isMesh)return;b.setFromObject(o,true);ok(b.min.x>Math.min(...P.map(p=>p[0]))-.6&&b.max.x<Math.max(...P.map(p=>p[1]))+.6&&b.min.z>Math.min(...P.map(p=>p[2]))-.6&&b.max.z<Math.max(...P.map(p=>p[3]))+.6,`${n}: ${o.name||o.parent.name} reaches outside the ground in framing`)})}
      showState(u,N[0]);u.root.updateMatrixWorld(true)}
    if(u.pump){const p=u.pump,g=p.saddle[0]+p.front;let lo=9,hi=-9,low=9,gap=0;for(let i=0;i<72;i++){const s=runPump(p,i*Math.PI/36);lo=Math.min(lo,s.tilt);hi=Math.max(hi,s.tilt);gap=Math.max(gap,Math.abs(Math.hypot(s.pin[0]-s.tail[0],s.pin[1]-s.tail[1])-p.reach),Math.abs(Math.hypot(s.tail[0]-p.saddle[0],s.tail[1]-p.saddle[1])-p.back));u.root.updateMatrixWorld(true);low=Math.min(low,measure(p.crank).min.y,measure(p.pitman).min.y,measure(p.beam).min.y);ok(Number.isFinite(s.tilt),'the pump locks up')}
      ok(gap<.005,`the pump's joints come ${(gap*100).toFixed(1)} cm apart`);ok(low>.1,'a moving part of the pump hits the ground');ok(hi-lo>.3&&hi-lo<1.2,'the pump beam nods too little or too much');for(const k of['crank','pitman','beam','rod','bridle'])ok(p[k]?.name&&u.root.getObjectByName(p[k].name)===p[k],`pump.${k} must be a named node`);runPump(p,p.start);u.root.updateMatrixWorld(true)}
    if(['tank','vehicle','infantry','aircraft'].includes(meta.kind))ok(Math.abs(box.min.y)<.05,`lowest point is ${box.min.y.toFixed(3)} m, should sit on y=0`);
    // straight ahead is +x for the camera and the muzzle. Soldiers are modelled a few degrees off, so they get more room
    const ahead=house?()=>1:o=>new V(1,0,0).transformDirection(o.matrixWorld).x;if(!house)ok(ahead(u.eye)>.99,'eye must look along +x');if(!house)ok(ahead(u.muzzle)>(man?.99:.999),'muzzle must point along +x');
    const ray=new THREE.Raycaster(),hit=(o,d,far)=>{ray.set(o,d);ray.near=0;ray.far=far;return ray.intersectObjects(solid,false)[0]},at=o=>o.getWorldPosition(new V());solid.forEach(o=>o.material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
    if(house){const p=at(u.spawn),f=new V(1,0,0).transformDirection(u.spawn.matrixWorld);ok(Math.abs(p.y)<.05,'spawn must be on the ground');ok(!hit(p.clone().setY(1),f,8),'something blocks the way out from spawn')}else if(!man){ok(!hit(at(u.muzzle),new V(1,0,0),30),'something is in front of the muzzle');if(u.glazing)u.glazing.traverse(o=>{const i=solid.indexOf(o);if(i>=0)solid.splice(i,1)});ok(!hit(at(u.eye),new V(1,0,0),1),'the first-person camera is inside or behind something')}
    if(armed){
      // roof: the most common height of upward-facing turret plate
      const h={},t=u.turret.children.find(c=>c.isMesh),p=t.geometry.attributes.position,a=new V,b=new V,c=new V;for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);b.cross(c);if(b.y/(b.length()||1)>.98){const k=a.y.toFixed(1);h[k]=(h[k]||0)+b.length()/2}}
      const roof=+Object.entries(h).sort((x,y)=>y[1]-x[1])[0][0];if(meta.size.roof)ok(Math.abs(roof-meta.size.roof)<=.1,`turret roof is about ${roof} m, published ${meta.size.roof} m`);
      // the turret turns on its ring and the gun tips on its trunnion
      const tp=at(u.turret),gp=at(u.gun);ok(Math.abs(tp.z)<.05&&Math.abs(gp.z)<.05,'turret and gun pivots must be on the centre line');ok(Math.abs(gp.y-at(u.muzzle).y)<.1,'the gun must tip about a point level with the barrel');
      const[lo,hi]=meta.gunLimits;ok((lo<0||meta.antiAir&&lo<=0)&&hi>0&&lo>=-20&&hi<=(meta.antiAir?90:70),'meta.gunLimits must be [lowest, highest] in degrees');
      if(!u.running?.tracks.length)ok(u.running?.wheels.some(w=>w.steerNode?.isObject3D&&w.steer>0),'a vehicle without tracks needs at least one axle that steers');for(const r of u.radars||[])ok(r.node?.name===r.name&&u.root.getObjectByName(r.name)===r.node&&['x','y','z'].includes(r.axis)&&r.speed,`radar ${r.name}: needs a named node, an axis and a speed`);
      for(const w of u.running?.wheels||[])ok(Math.abs(at(w.node).y)>w.radius*.9,`${w.node.name} is not on its axle`);for(const k of u.running?.tracks||[])ok(k.node.geometry.morphAttributes.position?.length===1,`${k.node.name} can't roll`)}
    if(!armed&&meta.kind==='vehicle'){ok(u.running?.wheels.some(w=>w.steerNode?.isObject3D&&w.steer>0),'a vehicle needs running, with at least one axle that steers');for(const w of u.running?.wheels||[])ok(Math.abs(at(w.node).y)>w.radius*.9,`${w.node.name} is not on its axle`)}
    // markings: every one that is drawn must be on the unit, and not buried in it
    const stray=made.filter(c=>!maps.has(c)).length;ok(!stray,`${stray} marking(s) are drawn but never added to the unit`);
    u.root.traverse(o=>{if(!o.isMesh||!o.material.map)return;const g=o.geometry.attributes,p=g.position,i=p.count>>1,c=new THREE.Box3().setFromBufferAttribute(p).getCenter(new V());let best=0,bd=9;for(let k=0;k<p.count;k++){const d=c.distanceTo(new V().fromBufferAttribute(p,k));if(d<bd){bd=d;best=k}}
      const n=new V().fromBufferAttribute(g.normal,best).transformDirection(o.matrixWorld),q=(p.count===4?c:new V().fromBufferAttribute(p,best)).applyMatrix4(o.matrixWorld);
      ok(!hit(q.clone().addScaledVector(n,.001),n,.6),`a marking at ${q.toArray().map(v=>v.toFixed(2)).join(', ')} is hidden behind something`);if(!man)ok(hit(q.clone().addScaledVector(n,.02),n.clone().negate(),.06),`a marking at ${q.toArray().map(v=>v.toFixed(2)).join(', ')} is floating off the surface`)});
    if(man){
      ok(u.head&&meta.view,'infantry must return head and set meta.view');ok(meta.squad>=1&&meta.squad<=8,'infantry must set meta.squad (1 to 8)');
      const names=(u.clips||[]).map(c=>c.name),gone=clipNames(u).filter(n=>!names.includes(n)),bones=BONES.filter(([n])=>!u.root.getObjectByName(n)?.isBone);
      ok(!gone.length,'missing movements: '+gone.join(', '));ok(!bones.length,'missing bones: '+bones.map(b=>b[0]).join(', '));ok(u.sight&&u.magazine,'infantry must return sight and magazine');
      if(u.launcher){ok(u.rocketMuzzle&&u.rocketSight,'a soldier with a launcher must return rocketMuzzle and rocketSight');ok(['always','upgrade'].includes(meta.launcher),"set meta.launcher to 'always' or 'upgrade'");ok(u.launcher.visible===(meta.launcher==='always'),'an upgrade launcher must start hidden, and a missile team must show theirs')}if(u.tool)ok(!u.tool.visible,'the tool must start hidden; the work movement shows it');
      if(u.launcher&&names.includes('rocket_aim')){const mx=new THREE.AnimationMixer(u.root);mx.clipAction(u.clips.find(c=>c.name==='rocket_aim')).play();mx.update(0);u.root.updateMatrixWorld(true);ok(ahead(u.rocketMuzzle)>.99,'the launcher must point along +x in rocket_aim');mx.stopAllAction();u.root.updateMatrixWorld(true)}
      for(const c of u.clips||[]){ok(c.userData.miss<.035,`${c.name}: a hand is ${(c.userData.miss*100).toFixed(1)} cm short of where it should be`);ok(c.userData.legMiss<.03,`${c.name}: a foot is ${(c.userData.legMiss*100).toFixed(1)} cm short`)}}
    // a rifle with moving parts: the magazine and bolt are back in place when the reload ends, and the steps come in order
    for(const m of man?(meta.roles?noRandom(()=>members(unit)):[u]):[]){if(!m.works)continue;const c=m.clips.find(c=>c.name==='reload'),last=n=>{const t=c.tracks.find(t=>t.name===n);return t&&[...t.values.slice(-t.getValueSize())]},k=c.userData.marks||{};
      ok(m.bolt&&k.magOut<k.magIn&&k.magIn<k.bolt&&k.bolt<1,'reload must have marks for magazine out, magazine in and bolt, in that order');
      ok(last('magazine.position')?.every(v=>Math.abs(v)<.001)&&Math.abs(last('magazine.quaternion')?.[3])>.9999&&last('magazine.scale')?.[0]===1,'the magazine must be back in the rifle when the reload ends');
      const rest=m.clips.find(c=>c.name==='fire').tracks.find(t=>t.name==='bolt.position').values;ok(last('bolt.position')?.every((v,i)=>Math.abs(v-rest[i])<.001)&&last('bolt.scale')?.[0]>.999,'the bolt must be closed when the reload ends')}
    // a mixed team: every kind of soldier has to meet the same limits, and together they share one set of meshes
    const team=man&&meta.roles?noRandom(()=>members(unit)):[u];if(meta.roles){ok(meta.roles.length===meta.squad,'meta.roles must name every member of the squad');ok(fingerprint(noRandom(()=>members(unit)))===fingerprint(team),'two builds of the team came out different');const all=new Set();
      team.forEach((m,i)=>{let n=0;m.root.updateMatrixWorld(true);m.root.traverse(o=>{if(o.isMesh){all.add(o.geometry.uuid);n+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3}});ok(n<=BUDGET.infantry,`team member kind ${i+1} has ${n} triangles, budget ${BUDGET.infantry}`);
        ok(m.head&&m.sight&&m.magazine&&m.eye&&m.muzzle,`team member kind ${i+1} must return head, sight, magazine, eye and muzzle`);const gone=clipNames(m).filter(n=>!m.clips.some(c=>c.name===n));ok(!gone.length,`team member kind ${i+1} is missing: ${gone.join(', ')}`);for(const c of m.clips)ok(c.userData.miss<.035&&c.userData.legMiss<.03,`team member kind ${i+1}, ${c.name}: a hand or foot falls short`)});
      ok(all.size<=24,`${all.size} different meshes across the team, limit 24`)}
    // soldiers can climb into it: every seat, in and out
    for(const e of await climbs(id,meta.faction))er.push(e);
    // renders: all there, and taken of the unit as it is now
    const views=[...(house?HOUSE:VIEWS),...(meta.squad>1?['squad']:[]),...(man||u.moving||u.states?['movements']:[])],rec=fs.existsSync(dir+'/renders.json')?JSON.parse(fs.readFileSync(dir+'/renders.json')):{};
    const still=fingerprint(team,true),moving=fingerprint(team),missing=views.filter(v=>!fs.existsSync(`${dir}/${v}.jpg`)),old=views.filter(v=>!missing.includes(v)&&!same(rec[v],v==='movements'?moving:still));ok(!missing.length,`missing renders: ${missing.join(', ')} (npm run shot -- ${id})`);ok(!old.length,`out of date renders: ${old.join(', ')} (npm run shot -- ${id})`);
    // damaged, destroyed and half-built: the same limits, the same result every time, standing on the ground and no wider than its plot
    if(meta.versions||unit.versions){const V=await unit.versions?.();ok(V&&Array.isArray(meta.versions)&&Object.keys(V).join()===meta.versions.join(),'meta.versions must list the names in wreck.js, in the same order');
      for(const n of Object.keys(V||{})){let v;try{v=noRandom(V[n])}catch(e){er.push(`${n}: ${e.message}`);continue}let k=0,bad=0;const S=new Set();v.root.updateMatrixWorld(true);v.root.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;S.add(o.geometry.uuid);k+=(o.geometry.index?.count||a.count)/3;for(const q of a.array)if(!Number.isFinite(q))bad++});
        ok(!bad,`${n}: ${bad} broken vertex values`);ok(k<=BUDGET[meta.kind],`${n}: ${k} triangles, budget ${BUDGET[meta.kind]}`);ok(S.size<=24,`${n}: ${S.size} different meshes, limit 24`);ok(fingerprint(noRandom(V[n]))===fingerprint(v),`${n}: two builds came out different`);
        // an aircraft's ground shade is only its body, so it is measured from its nose, tail, wings and rotors as new
        const air=meta.kind==='aircraft',b=measure(v.root),L=air?[Math.max(-box.min.x,box.max.x)+3,Math.max(-box.min.z,box.max.z)+3]:meta.contact.map(q=>q+(house?1:3));ok(b.min.y>(house?-1:-.3)&&b.max.y<box.max.y+.5,`${n}: goes from ${b.min.y.toFixed(2)} to ${b.max.y.toFixed(2)} m high`);ok(max4(b)<=0,`${n}: reaches too far from the middle`);function max4(b){return Math.max(-b.min.x-L[0],-b.min.z-L[1],b.max.z-L[1],air?b.max.x-L[0]:-1)}
        if(house)ok(v.spawn?.isObject3D,`${n} must return spawn`)}
      const now=fingerprint(Object.values(V||{}).map(f=>noRandom(f)));ok(fs.existsSync(dir+'/versions.jpg')&&same(rec.versions,now),`versions.jpg is missing or out of date (npm run shot -- ${id} versions)`);
      // the lighter copies of them for the battle
      for(const n of Object.keys(V||{})){const f=dir+'/'+fileOf(n);if(!fs.existsSync(f)){er.push(`missing ${f} (npm run looks -- ${id})`);continue}const h=await headOf(fs.readFileSync(f));ok(same(h.look,now),`${f} is out of date (npm run looks -- ${id})`);ok(fs.statSync(f).size<1.5e6,`${f} is larger than 1.5 MB`);
        for(const l of DETAIL.keys())ok(h.shapes.some(s=>s.level===l&&s.index),`${f}: copy ${l+1} of ${DETAIL.length} is empty`)}}
    console.log(`${er.length?'FAIL':'ok  '} ${id}: ${tris} triangles, ${shapes.size} different meshes in ${parts} parts, ${s.x.toFixed(2)} m long, ${hs.z.toFixed(2)} m wide`)}
  else console.log(`FAIL ${id}`);
  er.forEach(e=>console.log('     - '+e));bad+=er.length}
// generated props: the record, the limits, and where they stand on the map
TESTS.props=()=>{const home='assets/props/',found=fs.readdirSync(home,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name),used=[...new Set([...PROPS,...LANDMARKS].map(p=>p.id))],tris={},houses=new Set();
  for(const id of new Set([...found,...used])){const er=[],ok=(c,m)=>c||er.push(m),dir=home+id;let line='';try{
    ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id),'prop ids are lower case with hyphens');for(const f of['prop.json','prop.glb'])if(!fs.existsSync(dir+'/'+f))throw Error('missing '+f);
    const m=JSON.parse(fs.readFileSync(dir+'/prop.json','utf8')),b=fs.readFileSync(dir+'/prop.glb'),g=inspect(b),s=g.size;tris[id]=g.tris;if(m.building)houses.add(id);ok(m.building===undefined||m.building===true,'prop.json: building is true or left out');
    ok(m.id===id,'id in prop.json must match the folder');ok(m.name,'prop.json needs a name');ok(m.madeByAI===true,'say it was made by AI: madeByAI must be true');for(const k of['picture','model'])ok(m[k]?.generator&&m[k]?.date,`prop.json: ${k} needs a generator and a date`);ok(m.picture?.prompt||m.model?.prompt,'prop.json must keep the prompt');
    ok(m.licence?.checked&&m.licence.commercialUse&&m.licence.terms?.length&&m.licence.terms.every(t=>/^https:\/\/\S+\.\S+/.test(t)),'prop.json: licence needs checked, commercialUse and the terms addresses');ok(Array.isArray(m.known),'prop.json: known must list known gaps (it may be empty)');const pic=['webp','png'].map(e=>dir+'/source.'+e).find(f=>fs.existsSync(f));ok(pic,'missing the source picture, source.webp');if(pic){const d=fs.readFileSync(pic);ok(/c2pa/i.test(d.toString('latin1')),'the source picture has lost its AI-origin record');ok(d.length<2.5e6,'the source picture is over 2.5 MB: run python3 tools/shrink-sources.py')}
    ok(g.tris<=MAX.tris,`${g.tris} triangles, limit ${MAX.tris}`);ok(b.length<=bytesFor(m.longest),`${(b.length/1e6).toFixed(2)} MB, limit ${bytesFor(m.longest)/1e6} MB`);ok(g.meshes===1&&g.nodes===1&&g.materials===1,'a prop is one mesh with one material');ok(!g.moving,'a prop never moves');ok(!g.needs.length,`needs glTF extensions: ${g.needs.join(', ')}`);ok(!g.broken,`${g.broken} broken vertex values`);
    g.textures.forEach((t,i)=>{const most=texFor(m.longest,i===g.colour);ok(t&&Math.max(...t)<=most,t?`a texture is ${t.join(' x ')}, limit ${most}`:'textures must be inside the file')});
    ok(Math.abs(Math.max(s.x,s.y,s.z)/m.longest-1)<=.03,`longest side is ${Math.max(s.x,s.y,s.z).toFixed(2)} m, prop.json says ${m.longest} m`);ok(Math.abs(g.box.min.y)<.02,`lowest point is ${g.box.min.y.toFixed(3)} m, should sit on y=0`);ok(Math.abs(g.box.min.x+g.box.max.x)<.1&&Math.abs(g.box.min.z+g.box.max.z)<.1,'must be centred on the origin');
    for(const p of PROPS.filter(p=>p.id===id)){ok([p.along,p.across,p.turn].every(Number.isFinite),'assets/props/index.js: along, across and turn must be numbers');ok(Math.abs(p.across)-Math.hypot(s.x,s.z)/2>3.2,'stands on the track');ok(Math.hypot(p.along,p.across)>12,'stands where the units are shown, keep 12 m clear')}
    line=`${g.tris} triangles, ${(b.length/1e6).toFixed(2)} MB, ${s.x.toFixed(2)} x ${s.z.toFixed(2)} x ${s.y.toFixed(2)} m, ${[...PROPS,...LANDMARKS].filter(p=>p.id===id).length} placed`;for(const l of LANDMARKS.filter(l=>l.id===id))ok(l.id==='burnt-bus'||Math.hypot(s.x,s.z)/2<l.r+1,`needs ${(Math.hypot(s.x,s.z)/2).toFixed(1)} m of clear ground, core/map/land.js keeps ${l.r} m`)}catch(e){er.push(e.message)}
    console.log(`${er.length?'FAIL':'ok  '} prop ${id}: ${line}`);er.forEach(e=>console.log('     - '+e));bad+=er.length}
  const all=PROPS.reduce((n,p)=>n+(tris[p.id]||0),0);const kinds=used.filter(id=>!houses.has(id)).length;if(kinds>MAX.different){bad++;console.log(`FAIL ${kinds} different props on the map, limit ${MAX.different}, not counting buildings`)}const m=LANDMARKS.reduce((n,p)=>n+(tris[p.id]||0),0);if(m>MAX.map){bad++;console.log(`FAIL landmarks on the map page come to ${m} triangles, limit ${MAX.map}`)}if(all>MAX.total){bad++;console.log(`FAIL props on the map come to ${all} triangles, limit ${MAX.total}`)}};
// the Dry River map: the same for both sides, every place can be reached, and nothing stands in anything else
TESTS.river=async()=>{const er=[],ok=(c,m)=>c||er.push(m),L=await import('../core/map/river/land.js'),D=await import('../core/map/river/dress.js'),W=await import('../core/map/river/paths.js');
  let uneven=0;for(let x=-990;x<1000;x+=13.7)for(let z=-990;z<1000;z+=17.3)uneven=Math.max(uneven,Math.abs(L.stand(x,z)-L.stand(-x,-z)));ok(uneven<.001,`the two halves differ by ${uneven.toFixed(3)} m`);
  const[A,B]=L.BASES,from=W.reach([A.x,A.z],'vehicle');ok(Number.isFinite(from(B.x,B.z)),'vehicles cannot get from one base to the other');
  for(const v of L.VILLAGES)for(const g of[1,-1])ok(Number.isFinite(from(v.x*g,v.z*g)),`vehicles cannot reach ${v.name}`);
  ok(!Number.isFinite(W.reach([A.x,A.z],'vehicle',(x,z)=>{const s=L.along(x,z);return Math.abs(L.ahead(x,z)-L.riverAt(s))<40&&(Math.abs(s)<40||L.FORDS.some(f=>Math.abs(s-f.s)<130))})(B.x,B.z)),'vehicles can cross the river away from the bridge and the fords');
  for(const r of L.ROADS){const n=L.length(r.id);for(let d=2;d<n-2;d+=3){const a=L.down(r.id,d-2),b=L.down(r.id,d+2),k=Math.abs(L.stand(a.x,a.z)-L.stand(b.x,b.z))/4;if(k>.45){er.push(`${r.id} is too steep to drive, ${Math.round(d)} m along`);break}}}
  const grid=(p,l,w,f)=>{const c=Math.cos(p.turn),s=Math.sin(p.turn);for(let a=-1;a<=1;a+=.25)for(let b=-1;b<=1;b+=.25)f(p.x+a*l/2*c+b*w/2*s,p.z-a*l/2*s+b*w/2*c)};
  for(const p of L.PLOTS){let road=99,prop=99;grid(p,p.long,p.wide,(x,z)=>{road=Math.min(road,L.roadGap(x,z));prop=Math.min(prop,L.propGap(x,z))});ok(road>1,`${p.name} stands on a road`);ok(prop>0,`${p.name} stands in a prop`);ok(!L.PLOTS.some(q=>q!==p&&Math.hypot(q.x-p.x,q.z-p.z)<(Math.min(q.long,q.wide)+Math.min(p.long,p.wide))/2),`${p.name} stands in another building`)}
  // every road keeps a clear lane past the vehicles on it, and nothing big is parked in a house or a base
  const cars=D.WRECKS,spots=cars.flatMap(t=>{const[l,w]=D.SIZES[t.id],o=[];let inside=false;grid(t,l,w,(x,z)=>{o.push([x,z]);if(L.plotGap(x,z)<=0||L.baseGap(x,z)<0)inside=true});ok(!inside,`${t.name} stands in a building or a base`);return o});
  for(const r of L.ROADS){const n=L.length(r.id);for(let d=5;d<n-5;d+=4){const q=L.down(r.id,d),edge=[];for(const[x,z]of spots){const a=x-q.x,b=z-q.z;if(Math.abs(a*q.u+b*q.v)<4){const o=b*q.u-a*q.v;if(Math.abs(o)<9)edge.push(o)}}edge.push(-r.w/2-3,r.w/2+3);edge.sort((a,b)=>a-b);let best=0;for(let i=1;i<edge.length;i++)best=Math.max(best,Math.min(edge[i],r.w/2+3)-Math.max(edge[i-1],-r.w/2-3));if(best<4.2){er.push(`${r.id} is blocked by vehicles ${Math.round(d)} m along: ${best.toFixed(1)} m left`);break}}}
  // walls and fences: every piece stops a unit going through it, none stands on a road or under a unit, no road is cut, and a soldier can get into every yard
  const foot=W.reach([A.x,A.z],'soldier');for(const[x0,z0,x1,z1]of D.BARRIERS){const n=Math.hypot(x1-x0,z1-z0),x=(x0+x1)/2,z=(z0+z1)/2,u=(z1-z0)/n*3,v=(x0-x1)/n*3;if(!D.barred(x-u,z-v,x+u,z+v,.1)){er.push(`a unit can go through the wall at ${Math.round(x)}, ${Math.round(z)}`);break}if(L.roadGap(x,z)<1){er.push(`a wall stands on a road at ${Math.round(x)}, ${Math.round(z)}`);break}}
  for(const r of L.ROADS){const n=L.length(r.id);for(let d=5;d<n-5;d+=5){const p=L.down(r.id,d);if(!Number.isFinite(from(p.x,p.z))&&!Number.isFinite(from(p.x-p.v*1.5,p.z+p.u*1.5))&&!Number.isFinite(from(p.x+p.v*1.5,p.z-p.u*1.5))){er.push(`vehicles cannot follow ${r.id} past ${Math.round(d)} m`);break}}}
  for(const p of L.PLOTS){let n=0;for(let a=0;a<24;a++){const e=a/24*Math.PI*2,k=Math.hypot(p.long,p.wide)/2+1.5;if(Number.isFinite(foot(p.x+Math.cos(e)*k,p.z+Math.sin(e)*k)))n++}ok(n>5,`soldiers cannot get to ${p.name}`)}
  let lone=0;const all2=[...D.THINGS,...D.WRECKS.map(t=>({...t,k:t.id}))],at=new Set(all2.map(t=>t.k+Math.round(t.x*10)+','+Math.round(t.z*10)));for(const t of all2)if(!at.has(t.k+Math.round(-t.x*10)+','+Math.round(-t.z*10)))lone++;ok(!lone,`${lone} things have no twin on the other side`);
  const props=[...L.PROPS,...D.WRECKS],kinds=new Set(props.map(p=>p.id).filter(id=>!JSON.parse(fs.readFileSync(`assets/props/${id}/prop.json`,'utf8')).building)),size=id=>{const f=fs.readFileSync(`assets/props/${id}/mid.glb`),j=JSON.parse(f.subarray(20,20+f.readUInt32LE(12)));return j.meshes.reduce((n,m)=>n+m.primitives.reduce((n,p)=>n+j.accessors[p.indices].count/3,0),0)},all=props.reduce((n,p)=>n+size(p.id),0);ok(kinds.size<=10,`${kinds.size} different props, limit 10, not counting buildings`);ok(all<=250000,`props have ${all} triangles, limit 250000`);
  console.log(`${er.length?'FAIL':'ok  '} Dry River map: ${L.VILLAGES.length*2} villages, ${L.PLOTS.length} buildings, ${cars.length} vehicles, ${D.BARRIERS.length} pieces of wall and fence, ${L.SITES.length/2} supply caches and oil wells a side, props ${all} triangles`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// the LA map: its layout has to make sense before anything is drawn on it
TESTS.la=async()=>{const er=[],ok=(c,m)=>c||er.push(m),L=await import('../core/map/la/land.js');await L.loadLand();
  const corners=(o,m=0)=>[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5],[0,0]].map(([a,b])=>[o.x+a*(o.wide+m),o.z+b*(o.deep+m)]);
  const bad1=L.LOTS.filter(l=>corners(l).some(([x,z])=>L.onRoad(x,z)||L.inRiver(x,z)));ok(!bad1.length,`${bad1.length} buildings stand on a street or in the river: ${bad1.slice(0,3).map(l=>l.id)}`);
  const hit=(a,b)=>Math.abs(a.x-b.x)<(a.wide+b.wide)/2-.01&&Math.abs(a.z-b.z)<(a.deep+b.deep)/2-.01;let over=0;L.LOTS.forEach((a,i)=>{for(let j=i+1;j<L.LOTS.length;j++)if(hit(a,L.LOTS[j]))over++;for(const p of[...L.PLACES,...L.BASES])if(hit(a,p))over++});ok(!over,`${over} buildings overlap`);
  ok(new Set(L.LOTS.map(l=>l.id)).size===L.LOTS.length,'two buildings have the same id');for(let x=-990;x<1000;x+=45)for(let z=-990;z<1000;z+=45)if(!Number.isFinite(L.height(x,z))){er.push(`no height at ${x}, ${z}`);z=x=1e4}
  for(const b of L.BASES)for(const[x,z]of corners(b,-20))ok(Math.abs(L.height(x,z)-L.height(b.x,b.z))<.05,`the ${b.id} base is not level`);
  let sum=0;for(const p of L.PLACES.filter(p=>p.kind==='model')){const f=`assets/props/${p.id}/prop.glb`;if(L.WAITING.includes(p.id)){ok(!fs.existsSync(f),`${p.id} has a model now: take it off WAITING in core/map/la/land.js`);continue}if(!fs.existsSync(f)){er.push('missing '+f);continue}const g=inspect(fs.readFileSync(f)),s=g.size,t=p.turn%180?[s.z,s.x]:[s.x,s.z];sum+=g.tris;ok(t[0]<=p.wide+.5&&t[1]<=p.deep+.5&&s.y<=p.height+.5,`${p.id} is ${s.x.toFixed(1)} x ${s.z.toFixed(1)} x ${s.y.toFixed(1)} m, its place is ${p.wide} x ${p.deep} x ${p.height} m`)}ok(sum<=MAX.map,`landmarks on the LA map come to ${sum} triangles, limit ${MAX.map}`);
  console.log(`${er.length?'FAIL':'ok  '} LA map: ${L.LOTS.length} buildings, ${L.PLACES.length} places${L.WAITING.length?'. Not made yet: '+L.WAITING.join(', '):''}`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// every unit once more, one after another in one process, with all units loaded first, as in the game. A unit that changes something shared shows up here, in the other units.
// This test and the three after it are the slow ones. They stand together, so each goes to another job on GitHub
TESTS.together=async()=>{console.log('     together: every unit once more, in one process');await Promise.all(Object.values(UNITS).map(load=>load()));for(const id in UNITS)await checkUnit(id)};
// the battle: money can be earned, a base can be built, and every village and every supply place can be reached
TESTS.battle=async()=>{const er=[],ok=(c,m)=>c||er.push(m),{riverMatch,forces}=await import('../core/game/river.js'),M=await import('../core/game/match.js'),B=await import('../core/game/base.js'),{TYPES,SPECS,UPGRADES,BUILDINGS,MONEY,original}=await import('../core/game/rules.js'),{LINES,lineOf}=await import('../core/game/research.js'),L=await import('../core/map/river/land.js'),grid=(await import('./paths.mjs')).text();
  ok(fs.readFileSync('core/map/river/grid.js','utf8').replace(/\r/g,'')===grid,'core/map/river/grid.js is out of date (npm run paths)');for(const f of['data','numbers','rules','nav','match','base','ammo','zones','duty','cabin','planes','enemy','river','repair','heal','drone','barrage','post','steer','pin','veterans','crews','airsite','hangars','sniper','ballistics','works','research','aid','kit','buggy','scouting','lift','walls','stance','stealth','arcs'])ok(!/from\s*['"]three/.test(fs.readFileSync(`core/game/${f}.js`,'utf8')),`core/game/${f}.js may not use three.js`);
  for(const[k,T]of Object.entries(TYPES))for(const id of T.ids){ok(UNITS[id],`${k}: there is no unit called ${id}`);ok(fs.existsSync(`assets/ui/${id}.webp`),`${id} has no picture in assets/ui`)}
  // every number in data.js is there and within its limits
  {const D=original(),N=await import('../core/game/numbers.js'),walk=(o,p)=>{for(const[k,v]of Object.entries(o)){const q=p?p+'/'+k:k;if(v&&typeof v==='object')walk(v,q);else if(N.limits(D,q)){const w=N.wrong(D,q,v);if(w)er.push('data.js: '+w)}else if(typeof v==='number')er.push(`data.js: ${q} has no limits in numbers.js`)}};walk(D.units,'');
    for(const k in N.GAME){const w=N.wrong(D,'game/'+k,N.get(D.game,k));if(w)er.push('data.js: '+w)}for(const k in D.keys)if(k!=='units')for(const a in D.keys[k]){const w=N.wrong(D,`keys/${k}/${a}`,D.keys[k][a]);if(w)er.push('data.js: '+w)}
    for(const id in UNITS)ok(D.units[id]||/^(supply-point|oil-derrick)$/.test(id),`data.js has no numbers for ${id}`);for(const id in D.units)ok(UNITS[id],`data.js has numbers for ${id}, which doesn't exist`);
    for(const[k,T]of Object.entries(TYPES))for(const id of T.ids)ok(D.units[id]?.battle,`data.js: ${id} is in the battle, so it needs battle:true`);
    ok(N.read(D,'keys/units/ka-52/fire')==='MouseLeft'&&N.apply(D,{'ka-52/weapons/0/reload':3,'keys/units/ka-52/fire':'g'}).length===0&&D.units['ka-52'].weapons[0].reload===3&&N.read(D,'keys/units/ka-52/fire')==='g'&&N.read(D,'keys/helicopter/fire')==='MouseLeft','changes from the tuning panel are not applied');
    ok(N.apply(D,{'ka-52/health':-5,'__proto__/x':1,'ka-52/constructor':1,'ka-52/name':'x','game/levels/easy/name':'x','ka-52/speed':'9'}).length===6,'a wrong change from the tuning panel gets through')}
  for(const t of Object.keys(TYPES))ok(t==='centre'||BUILDINGS.includes(t)||BUILDINGS.some(b=>TYPES[b].makes.includes(t)||TYPES[b].sends===t),`${t} cannot be made anywhere`);
  {const{KINDS,ELSEWHERE}=await import('../core/game/army.js');for(const t in TYPES)ok(KINDS.includes(t)||ELSEWHERE.has(t),`${t} is never drawn: add it to KINDS in core/game/army.js`)}
  // nobody has any units to start with: just a command centre a side
  {const m=riverMatch({});ok(m.units.length===2&&[0,1].every(s=>m.units.some(u=>u.side===s&&u.type==='centre')),'a battle does not start with just a command centre each')}
  // supply caches and oil wells: the same for both sides, on level ground, and trucks and soldiers can get to each one
  {const m=riverMatch({army:forces({engineer:[[10,-838]]},[0])});for(const s of m.sites){ok(m.sites.some(o=>o.kind===s.kind&&Math.hypot(o.x+s.x,o.z+s.z)<.1),`${s.name} has no twin on the other side`);const from=m.units.find(u=>u.type==='engineer');for(const kind of['vehicle','soldier']){const p=m.nav.find(kind,from.x,from.z,s.x,s.z);ok(p?.length&&Math.hypot(p[p.length-1][0]-s.x,p[p.length-1][1]-s.z)<25,`${kind}s cannot get to ${s.name}`)}}
    for(const kind of['cache','well'])ok(m.sites.filter(s=>s.kind===kind&&s.home>=0).length===2,`each home base needs one ${kind}`);ok(m.sites.every(s=>s.side<0)&&m.sides.every(s=>s.oil===0),'somebody holds an oil well or has oil before the battle starts')}
  // the first base: put up the buildings, earn money, make each kind of unit, take a well, sell
  {const m=riverMatch({money:60000}),mine=t=>m.units.filter(u=>u.side===0&&u.type===t&&M.alive(u)),until=(f,s,what)=>{const end=m.t+s;while(!f()&&m.t<end){M.step(m);for(const e of m.events)if(e.kind==='no'&&e.side===0)er.push(`the first base: ${e.why}`);m.events.length=0}ok(f(),`the first base: ${what}`)};
    const home=mine('centre')[0],spotFor=t=>{for(let r=50;r<200;r+=10)for(let a=0;a<24;a++){const x=home.x+Math.cos(a*Math.PI/12)*r,z=home.z+Math.sin(a*Math.PI/12)*r;if(!B.fits(m,0,t,x,z,home.turn))return[x,z]}return null};
    {const hub=m.units.find(u=>u.side===0&&u.type==='centre'),on=L.ROADS.flatMap(r=>Array.from({length:Math.floor(L.length(r.id)/10)},(_,i)=>L.down(r.id,i*10))).filter(p=>Math.hypot(p.x-hub.x,p.z-hub.z)<200),why=on.map(p=>B.fits(m,0,'barracks',p.x,p.z,Math.atan2(-p.v,p.u)));ok(why.includes(''),`no building can be put on a road: ${[...new Set(why)]}`)}ok(B.fits(m,0,'barracks',home.x,home.z,0),'a building can be put on another building');
    ok(B.lacks(m,0,'factory'),'a war factory can be built without power');
    M.order(m,0,{kind:'train',from:home.id,type:'engineer'});until(()=>mine('engineer').length>0,60,'the command centre made no engineers');
    for(const t of['supply','power','barracks','factory','heliport','repair','radar','hospital','lab']){if(t==='barracks')ok(/barracks/.test(B.lacks(m,0,'factory')),'a war factory can be built without a barracks');const p=spotFor(t);if(!p){er.push(`there is no room at home for a ${t}`);continue}M.order(m,0,{kind:'build',type:t,x:p[0],z:p[1],turn:home.turn,ids:mine('engineer').map(u=>u.id)});until(()=>mine(t).some(B.done),SPECS[0][t].time*2+90,`the ${t} was not finished`)}
    ok(/oil/.test(B.lacks(m,0,'tank')),'a tank can be made without oil');
    // both prices are paid, and both come back
    const S=m.sides[0],take=well=>{M.order(m,0,{kind:'capture',ids:mine('squad').map(u=>u.id),site:well.i});until(()=>well.side===0,400,`rifle squads could not take the ${well.name}`)};
    for(const b of BUILDINGS)for(const t of mine(b).length?TYPES[b].makes:[]){const n=mine(t).length,T=SPECS[0][t]||UPGRADES[t];if(T.oil){if(!S.pumped)take(m.sites.find(s=>s.kind==='well'&&s.home===0));until(()=>S.oil>=T.oil,200,`the oil well at home did not pay enough for a ${t}`);const had=[S.money,S.oil],f=mine(b)[0].id;M.order(m,0,{kind:'train',from:f,type:t});M.order(m,0,{kind:'drop',from:f,index:0});ok(S.money===had[0]&&S.oil===had[1],`cancelling a ${t} does not give back what it cost`)}M.order(m,0,{kind:'train',from:mine(b)[0].id,type:t});until(()=>UPGRADES[t]?m.sides[0].has.has(t):mine(t).length>n,T.time*2+30,`no ${t} came out of the ${b}`)}
    const e=m.sides[0].earned;until(()=>m.sides[0].earned>=e+MONEY.truck*3,240,'the supply trucks earn nothing');
    const well=m.sites.find(s=>s.kind==='well'&&s.home<0&&Math.hypot(s.x-home.x,s.z-home.z)<700);take(well);
    const cash=m.sides[0].money;M.order(m,0,{kind:'sell',from:mine('heliport')[0].id});for(let i=0;i<MONEY.selling*10+2;i++)M.step(m);ok(m.sides[0].money>=cash+SPECS[0].heliport.cost*MONEY.sell-1&&!mine('heliport').length,'selling a building does not pay')}
  let trips=0;for(const v of L.VILLAGES)for(const half of[1,-1]){const X=v.x*half,Z=v.z*half,m=riverMatch({army:forces({tank:[[0,-690],[14,-690],[-14,-690]],carrier:[[28,-690],[-28,-690]],air:[[0,-710]],heli:[[30,-720]],squad:[[8,-668],[-8,-668],[20,-668]],rocket:[[-20,-668]],truck:[[14,-712]]},[0])}),us=m.units.filter(u=>!u.side&&TYPES[u.type].move);m.over={};M.order(m,0,{kind:'move',ids:us.map(u=>u.id),x:X,z:Z});
    let inside=0;while(m.t<900&&(m.t<1||us.some(u=>u.order.kind==='move'))){M.step(m);m.events.length=0;for(const u of us)if(TYPES[u.type].move!=='air'&&L.plotGap(u.x,u.z)===0)inside++}
    trips++;const late=us.filter(u=>!(Math.hypot(u.x-X,u.z-Z)<130));ok(!late.length,`${late.length} units sent to ${v.name} (${half>0?'west':'east'}) did not get there, such as a ${late[0]?.type} ${late[0]&&Math.round(Math.hypot(late[0].x-X,late[0].z-Z))} m away`);ok(!inside,`units on the way to ${v.name} stood inside a building ${inside} times`)}
  er.push(...(await import('./orders.mjs')).test()); // standing orders, passengers and planes
  er.push(...(await import('./ammo.mjs')).test()); // ammunition, rearming and weak zones
  er.push(...(await import('./medics.mjs')).test()); // medics and the field hospital
  er.push(...(await import('./trucks.mjs')).test()); // supply trucks that help the army
  er.push(...(await import('./shots.mjs')).test()); // shots in the air
  er.push(...(await (await import('./heat.mjs')).test())); // flame, hot air, vapour and flares
  er.push(...(await import('./snipers.mjs')).test()); // snipers, who hide
  er.push(...(await import('./field.mjs')).test()); // engineers repairing vehicles
  er.push(...(await import('./tracks.mjs')).test()); // a hit on the tracks stops a tank
  er.push(...(await import('./trees.mjs')).test()); // trees: tanks push them over, the others go round
  er.push(...(await import('./houses.mjs')).test()); // houses: held, stormed and left again
  er.push(...(await import('./bases.mjs')).test()); // the build range, the mobile command post, the radar's drone
  er.push(...(await import('./barrage.mjs')).test()); // the artillery strike
  er.push(...(await import('./stealth.mjs')).test()); // lights off and engine off
  er.push(...(await import('./research.mjs')).test()); // the research centre and its upgrades
  er.push(...(await import('./pin.mjs')).test()); // machine gun teams pinning squads, and retreating
  er.push(...(await import('./rockets.mjs')).test()); // the rockets of the rifle squads
  er.push(...(await import('./airsite.mjs')).test()); // the air defence site
  er.push(...(await import('./works.mjs')).test()); // bunkers, machine gun nests and watch towers
  er.push(...(await import('./hangars.mjs')).test()); // hangars lost and rebuilt, and the runway that is shut
  er.push(...(await import('./attacks.mjs')).test()); // when the computer player attacks
  er.push(...(await import('./buggy.mjs')).test()); // the two scout buggies
  er.push(...(await import('./lift.mjs')).test()); // the transport helicopters
  er.push(...(await import('./light.mjs')).test()); // the fast insertion helicopters, and their radar delay
  er.push(...(await import('./stances.mjs')).test()); // what units do without an order
  er.push(...(await import('./walls.mjs')).test()); // walls, gates, sandbags and tank traps
  console.log(`${er.length?'FAIL':'ok  '} battle: a base built and paid for, an army sent to ${trips} villages`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// whole battles between two computer players, one for each seed. The harder one has to be better, and the same seed twice has to give the same battle
async function fights(a,b,seeds){const er=[],ok=(c,m)=>c||er.push(m),one=seed=>new Promise((yes,no)=>execFile(process.execPath,['tools/battle.mjs',a.toLowerCase(),b.toLowerCase(),seed],{maxBuffer:1e8},(e,t)=>e?no(e):yes(JSON.parse(t)))),out=await Promise.all(seeds.map(one)),last=out.slice(-3);
  out.forEach((f,i)=>ok(f.mark===out[seeds.indexOf(seeds[i])].mark,'the same battle came out differently the second time'));for(const f of out){ok(!f.broken,`${f.broken} has a broken position`);ok(!f.inside,`units stood inside a building ${f.inside} times`);ok(f.earned.every(n=>n>20000),`a computer player earned only $${Math.min(...f.earned)}`)}
  ok(last.filter(f=>f.winner===0).length>1,`${a} does not beat ${b} most of the time`);console.log(`${er.length?'FAIL':'ok  '} ${a} against ${b}: battles of ${last.map(f=>f.minutes).join(', ')} minutes`);er.forEach(e=>console.log('     - '+e));bad+=er.length}
// Only when asked for by name: npm run check -- normal-easy hard-normal. The owner took them out of the checks on 2026-12-26, because they are slow
const BY_HAND=['normal-easy','hard-normal'];
TESTS['normal-easy']=()=>fights('Normal','Easy',['a','a','b','c']);
TESTS['hard-normal']=()=>fights('Hard','Normal',['a','b','c']);
// every asset from outside has a record of where it came from and its licence
TESTS.sources=async()=>{const{list,bad:er}=collect();if(!fs.existsSync('ASSETS.md')||fs.readFileSync('ASSETS.md','utf8').replace(/\r/g,'')!==page(list))er.push('ASSETS.md is out of date (npm run sources)');const c=await(await import('./catalogue.mjs')).catalogue();er.push(...c.bad);if(!fs.existsSync('CATALOGUE.md')||fs.readFileSync('CATALOGUE.md','utf8').replace(/\r/g,'')!==c.page)er.push('CATALOGUE.md is out of date (npm run sources)');if(!fs.existsSync('wiki/units.json')||fs.readFileSync('wiki/units.json','utf8').replace(/\r/g,'')!==await(await import('./wiki.mjs')).units())er.push('wiki/units.json is out of date (npm run sources)');console.log(`${er.length?'FAIL':'ok  '} asset sources: ${list.length} listed`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
TESTS.news=async()=>{bad+=(await import('./news.mjs')).news()}; // the posts of the news page
// the live website: GitHub allows 1,000 MB. _config.yml says what stays out of it
TESTS.website=async()=>{const er=[],out=fs.readFileSync('_config.yml','utf8').split('\n').filter(l=>l.startsWith('  - ')).map(l=>l.slice(4).trim().replace(/"/g,'')).map(p=>new RegExp('^'+p.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*')+'(/.*)?$'));const left=f=>!out.some(r=>r.test(f)),size={};let all=0;
  const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=d==='.'?e.name:d+'/'+e.name;if(e.name.startsWith('.')||!left(f)||e.isSymbolicLink())continue;if(e.isDirectory())walk(f);else{const n=fs.statSync(f).size;all+=n;size[f.split('/').slice(0,2).join('/')]=(size[f.split('/').slice(0,2).join('/')]||0)+n}}};walk('.');const mb=Math.round(all/1e6);
  if(mb>=800)er.push(`the website is ${mb} MB. GitHub stops at 1,000. Biggest: ${Object.entries(size).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([f,n])=>`${f} ${Math.round(n/1e6)} MB`).join(', ')}`);
  for(const id in UNITS){const f=(await UNITS[id]()).meta.faction;for(const v of['hero','thumb'])if(!left(`assets/${f}/${id}/${v}.jpg`)||!fs.existsSync(`assets/${f}/${id}/${v}.jpg`))er.push(`the wiki needs assets/${f}/${id}/${v}.jpg on the website`)}
  console.log(`${er.length?'FAIL':'ok  '} website: ${mb} MB of at most 800`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// the layout of the code several people work on
TESTS.layout=async()=>{const list=await(await import('./tidy.mjs')).untidy();console.log(`${list.length?'FAIL':'ok  '} code layout`);list.forEach(f=>console.log(`     - ${f} is not tidy (npm run tidy)`));bad+=list.length};
// a saved battle plays back exactly the same
TESTS.replay=async()=>{const er=await(await import('./replay.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} replay: a saved battle plays back the same`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// a battle that is kept, opened again and played on ends up as one that was never interrupted
TESTS.save=async()=>{const er=await(await import('./save.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} save: a battle goes on exactly where it was left`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// the nightly balance report: its sums, its words and its posting. No whole battle is played here
TESTS.balance=async()=>{const er=await(await import('./balance.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} balance report: the limit, the battles, the warnings and the posting`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// the test fights of the tuning panel: everything that fights and moves, against a tank of each side
TESTS.fights=async()=>{const er=[],{duel}=await import('../core/game/duel.js'),{original}=await import('../core/game/rules.js'),U=original().units,all=Object.keys(U).filter(i=>U[i].keys&&U[i].weapons?.some(w=>w.on!==false));
  for(const id of all)for(const foe of['m1a2-abrams','t-90m'])try{const r=duel({id,unit:U[id],count:2},{id:foe,unit:U[foe],count:2});if(!r.left.every(Number.isFinite))er.push(`${id} against ${foe}: the result is not a number`)}catch(e){er.push(`${id} against ${foe}: ${e.message}`)}
  // the heavy planes use their bombs and guns, from either side
  for(const[id,foe,n]of[['tu-95','m1a2-abrams',1],['ac-130','t-90m',10]])for(const swap of[0,1]){const f=[{id,unit:U[id],count:1},{id:foe,unit:U[foe],count:n}];if(duel(...swap?f.reverse():f).winner!==swap)er.push(`${id} does not win against ${n} ${foe}`)}
  console.log(`${er.length?'FAIL':'ok  '} test fights: ${all.length} units, each against two tanks`);er.slice(0,8).forEach(e=>console.log('     - '+e));bad+=er.length};
// the BMM-80 ambulance: eight wheels, the front four steer, doors that open into a real inside, and a white cross on green, never red
TESTS['ambulance-bmm']=async()=>{const er=[],ok=(c,m)=>c||er.push(m),load=UNITS['bmm-80'];
  if(!load)er.push('there is no bmm-80');else{canvases.length=0;const u=(await load()).build(),paints=canvases.flatMap(c=>c.drawn).filter(d=>d[0]==='fillStyle').map(d=>d[1]),crosses=[],W=u.running.wheels;u.root.updateMatrixWorld(true);
    ok(W.length===8&&W.filter(w=>w.steer>0&&w.node.parent.position.x>0).length===4&&!W.some(w=>w.steer&&w.node.position.x<0),'eight wheels, and the front four steer');
    // red in any spelling: #c11, #cc1111, rgb(), or a name
    const red=c=>{if(/red|crimson|scarlet|firebrick|maroon|tomato/i.test(c))return true;const h=/^#([0-9a-f]+)$/i.exec(c)?.[1],[r,g,b]=h?[0,1,2].map(i=>parseInt(h.length<6?h[i]+h[i]:h.slice(i*2,i*2+2),16)):(String(c).match(/[\d.]+/g)||[]).map(Number);return r>80&&g<r*.6&&b<r*.6};
    ok(!paints.some(red),'a red mark: the red cross is protected by law');u.root.traverse(o=>{if(o.name==='white_cross')crosses.push(o)});
    const faces=o=>new V(0,0,1).transformDirection(o.matrixWorld);ok(crosses.some(o=>faces(o).y>.99)&&crosses.some(o=>faces(o).z>.8)&&crosses.some(o=>faces(o).z<-.8),'a cross on the roof for the command view, and one on each side');
    const top=measure(u.root.getObjectByName('hull')).max.y;ok(Math.abs(top/2.63-1)<=.03,`height without aerials is ${top.toFixed(2)} m, published 2.63 m`);
    const ray=new THREE.Raycaster(),into=(from,dir)=>{const solid=[];u.root.traverse(o=>{if(o.isMesh&&!o.material.map){o.material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});solid.push(o)}});ray.set(new V(...from),new V(...dir));return ray.intersectObjects(solid,false)[0]?.distance??99},
      WAYS={'the right side door':[[.07,1.55,4],[0,0,-1],2.9],'the left side door':[[.07,1.55,-4],[0,0,1],2.9],'the right step leaf':[[.07,1.05,4],[0,0,-1],2.9],'the left step leaf':[[.07,1.05,-4],[0,0,1],2.9],'the right rear door':[[-4.5,2.30,.3],[1,0,0],3.4],'the left rear door':[[-4.5,2.30,-.3],[1,0,0],3.4]},shut=Object.values(WAYS).map(([a,d])=>into(a,d));
    ok(u.moving.filter(m=>m.moves.doors).length===6,'two leaves on each side door and two rear doors');setMoving(u.moving,{doors:1});u.root.updateMatrixWorld(true);
    Object.entries(WAYS).forEach(([n,[a,d,deep]],i)=>{const open=into(a,d);ok(shut[i]<deep&&open>deep,`${n} must be a real opening: ${shut[i].toFixed(2)} m shut, ${open.toFixed(2)} m open`)});
    // nothing inside stands across a side doorway, from the sill to the top: people and stretchers get in
    for(const[n,s]of[['right',1],['left',-1]]){const hit=[];for(let y=.90;y<1.80;y+=.05)for(const x of[-.18,.05,.27])if(into([x,y,s*4],[0,0,-s])<3.3)hit.push(y.toFixed(2));ok(!hit.length,`something stands across the ${n} doorway, at height ${[...new Set(hit)].join(', ')} m`)}}
  console.log(`${er.length?'FAIL':'ok  '} BMM-80 ambulance`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// the M997 ambulance: cab doors on front hinges that open a real way into the cab, and their glass is hidden with the windscreen
TESTS['ambulance-m997']=async()=>{const er=[],ok=(c,m)=>c||er.push(m),load=UNITS['m997-humvee'];
  if(!load)er.push('there is no m997-humvee');else{const u=(await load()).build(),solid=[],ray=new THREE.Raycaster();u.root.traverse(o=>{if(o.isMesh&&!o.material.map){o.material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});solid.push(o)}});
    const into=s=>{u.root.updateMatrixWorld(true);ray.set(new V(.2,1.2,s*4),new V(0,0,-s));return ray.intersectObjects(solid,false)[0]?.distance??99},doors=[['right',1],['left',-1]],shut=doors.map(([,s])=>into(s));
    for(const[n]of doors){const m=u.moving.find(m=>m.name===`door_cab_${n}`);ok(m?.moves.doors,`the ${n} cab door must open with the other doors`);if(m)ok(m.node.position.x>=new THREE.Box3().setFromObject(m.node).max.x,`the ${n} cab door must hang on its front edge`)}
    setMoving(u.moving,{doors:1});doors.forEach(([n,s],i)=>{const open=into(s);ok(shut[i]<3.1&&open>3.5,`the ${n} cab door must be a real opening: ${shut[i].toFixed(2)} m shut, ${open.toFixed(2)} m open`)});
    u.glazing.visible=false;const glass=solid.filter(o=>o.name.startsWith('glazing'));ok(glass.length===3&&glass.every(o=>!o.visible),'the door windows must be hidden with the windscreen')}
  console.log(`${er.length?'FAIL':'ok  '} M997 ambulance`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// veterans: who is credited with a kill, and what a rank does
TESTS.veterans=async()=>{const er=(await import('./veterans.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} veterans`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// ranked crews that get out of a lost vehicle and take over another one
TESTS.crews=async()=>{const er=(await import('./crews.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} crews that get out`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// "Report a bug" in the pause menu: the address it opens, and the errors it keeps
TESTS.report=async()=>{const er=(await import('./report.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} report a bug`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// Quick battle: its own numbers, the normal ones come back, and no battle ends because of the time
TESTS.quick=async()=>{const er=(await import('./quick.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} quick battle`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// who can be fired at, how units get a clear line, and that selling takes time
TESTS.queue=async()=>{const er=(await import('./queue.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} orders that wait, patrol routes and formations`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// the first battle: a pupil who does only what it points at gets to the end, for both armies
TESTS.lesson=async()=>{const er=await(await import('./lesson.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} first battle`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// the challenges of the menu: what wins and loses each one, the attack groups, and that a saved one plays back the same
TESTS.challenges=async()=>{const er=await(await import('./challenges.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} challenges`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
TESTS.watching=async()=>{const er=(await import('./watching.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} watching two computer players changes nothing`);er.slice(0,8).forEach(e=>console.log('     - '+e));bad+=er.length};
TESTS.sight=async()=>{const er=(await import('./sight.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} sight, a clear line of fire and selling`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// GitHub's shares together hold every unit and test, whatever is added
TESTS.joints=async()=>{const er=await(await import('./joints.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} bodies: every joint of every person stays within what people can do`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
TESTS.airfieldCrew=async()=>{const er=await(await import('./crew-airfield.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} ground crews of the airfields: clear of every plane that rolls, work done, home in time, and the match does not notice`);er.slice(0,20).forEach(e=>console.log('     - '+e));bad+=er.length};
TESTS.mechanics=async()=>{const er=await(await import('./mechanics.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} mechanics of the repair bays: out in time, home in time, and the match does not notice`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
TESTS.paint=async()=>{const er=await(await import('./paint.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} paint: units that share a shader are painted by the same text, each with its own dust and shade`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
TESTS.history=async()=>{const er=(await import('./history.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} history`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// every gun and engine has a recording, an enemy who isn't seen isn't heard, and the rules know nothing of it
TESTS.noises=async()=>{const er=await(await import('./noises.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} noises: the sound of the battle`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// the battle's rules give the same sums in every browser: none of the open functions, and our own have not changed
TESTS.sums=async()=>{const er=await(await import('./sums.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} sums: the same in every browser`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// online play between people: the server's rooms, the page's line and the real server. It needs: npm ci --prefix server
TESTS.online=async()=>{const er=await(await import('./online.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} online play`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
TESTS['crew-heliport']=async()=>{const er=await(await import('./crew-heliport.mjs')).test();console.log(`${er.length?'FAIL':'ok  '} ground crew of the heliports: they touch nothing, load and fuel, are gone in time, and the match does not notice`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
TESTS.shares=()=>{const er=[],ok=(c,m)=>c||er.push(m),flow=fs.readFileSync('.github/workflows/check.yml','utf8').replace(/\r/g,'');
  for(const id in TESTS)ok(!UNITS[id],`${id} is the name of a unit and of a test`);
  ok(fs.readFileSync('tools/check.mjs','utf8').match(/^TESTS[.[]/gm).length===Object.keys(TESTS).length,'tools/check.mjs: a test has the name of another one, or stands below the list');
  for(let n=1;n<9;n++){const all=Array.from({length:n},(_,i)=>share(LIST,`${i+1}/${n}`)).flat();ok(all.length===LIST.length&&LIST.every(x=>all.includes(x)),`${n} shares are not the whole list`)}
  for(const l of['INDEX: ${{ strategy.job-index }}','TOTAL: ${{ strategy.job-total }}','run: npm run check -- $((INDEX + 1))/$TOTAL','run: npm run export -- all $((INDEX + 1))/$TOTAL','run: npm run same'])ok(flow.includes((l.startsWith('run')?'\n      - ':'\n      ')+l+'\n'),`check.yml no longer has: ${l}`);
  console.log(`${er.length?'FAIL':'ok  '} shares: ${Object.keys(UNITS).length} units and ${Object.keys(TESTS).length} tests`);er.forEach(e=>console.log('     - '+e));bad+=er.length};
// one name or more: these, here. Otherwise the whole list or a share of it, each in a process of its own
const LIST=[...Object.keys(TESTS).filter(n=>!BY_HAND.includes(n)),...Object.keys(UNITS)],asked=process.argv.slice(2);
if(!asked.length)bad+=(await sideBySide('tools/check.mjs',LIST)).length;
else if(asked[0].includes('/'))bad+=(await sideBySide('tools/check.mjs',share(LIST,asked.join(' ')))).length;
else{const wrong=asked.filter(n=>!TESTS[n]&&!LIST.includes(n));if(wrong.length)throw new Error(`no unit or test is called ${wrong}. The tests are ${Object.keys(TESTS)}`);for(const n of asked)await(TESTS[n]?TESTS[n]():checkUnit(n))}

