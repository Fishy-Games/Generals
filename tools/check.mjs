// Checks every unit against AGENTS.md. Run: npm run check
import fs from 'fs';import * as THREE from 'three';import {BONES,CLIPS,clipNames} from '../core/soldier.js';import {UNITS} from '../assets/index.js';import {fingerprint,fakeCanvas,members} from './fingerprint.mjs';import {movesOf,setMoving} from '../core/jet.js';import {PROPS} from '../assets/props/index.js';import {MAX,inspect} from './propfile.mjs';
const BUDGET={tank:200000,vehicle:160000,aircraft:180000,ship:260000,infantry:40000,building:220000},VIEWS=['hero','side','rear','command','first-person'],HOUSE=VIEWS.slice(0,4);
// size as it stands. three.js guesses a larger box for meshes that can change shape, so those are measured point by point
const measure=(o,box=new THREE.Box3())=>{const v=new THREE.Vector3();o.traverse(m=>{if(!m.isMesh)return;if(m.isSkinnedMesh){m.computeBoundingBox();box.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld));return}const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)box.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld))});return box};
let bad=0;const V=THREE.Vector3,canvases=fakeCanvas();
// Math.random is refused while a unit builds, wherever the call comes from. three.js may still use it for its own internal ids
const noRandom=f=>{const r=Math.random;Math.random=()=>{const w=new Error().stack.split('\n').slice(2,4);if(w[0].includes('generateUUID'))return r();throw new Error('Math.random was used while building the unit, in: '+w.map(s=>s.trim()).join(' < '))};try{return f()}finally{Math.random=r}};
const index=fs.readFileSync('assets/index.js','utf8'),ids=[...index.matchAll(/^\s*'([^']+)'\s*:/gm)].map(m=>m[1]);for(const id of new Set(ids))if(ids.filter(x=>x===id).length>1){bad++;console.log(`FAIL ${id} is listed twice in assets/index.js`)}
for(const[id,load]of Object.entries(UNITS)){
  const er=[],ok=(c,m)=>c||er.push(m),unit=await load(),{meta,build}=unit,dir=`assets/${meta.faction}/${id}`,tank=meta.kind==='tank',man=meta.kind==='infantry',air=meta.kind==='aircraft',house=meta.kind==='building';
  // files and record
  ok(meta.id===id,'meta.id must match the id in assets/index.js');ok(['usa','russia'].includes(meta.faction),'meta.faction must be usa or russia');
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
    // a mixed team: every kind of soldier has to meet the same limits, and together they share one set of meshes
    const team=man&&meta.roles?noRandom(()=>members(unit)):[u];if(meta.roles){ok(meta.roles.length===meta.squad,'meta.roles must name every member of the squad');ok(fingerprint(noRandom(()=>members(unit)))===fingerprint(team),'two builds of the team came out different');const all=new Set();
      team.forEach((m,i)=>{let n=0;m.root.updateMatrixWorld(true);m.root.traverse(o=>{if(o.isMesh){all.add(o.geometry.uuid);n+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3}});ok(n<=BUDGET.infantry,`team member kind ${i+1} has ${n} triangles, budget ${BUDGET.infantry}`);
        ok(m.head&&m.sight&&m.magazine&&m.eye&&m.muzzle,`team member kind ${i+1} must return head, sight, magazine, eye and muzzle`);const gone=clipNames(m).filter(n=>!m.clips.some(c=>c.name===n));ok(!gone.length,`team member kind ${i+1} is missing: ${gone.join(', ')}`);for(const c of m.clips)ok(c.userData.miss<.035&&c.userData.legMiss<.03,`team member kind ${i+1}, ${c.name}: a hand or foot falls short`)});
      ok(all.size<=24,`${all.size} different meshes across the team, limit 24`)}
    // renders: all there, and taken of the unit as it is now
    const views=[...(house?HOUSE:VIEWS),...(meta.squad>1?['squad']:[]),...(man||u.moving?['movements']:[])],rec=fs.existsSync(dir+'/renders.json')?JSON.parse(fs.readFileSync(dir+'/renders.json')):{};
    const still=fingerprint(team,true),moving=fingerprint(team),missing=views.filter(v=>!fs.existsSync(`${dir}/${v}.jpg`)),old=views.filter(v=>!missing.includes(v)&&rec[v]!==(v==='movements'?moving:still));ok(!missing.length,`missing renders: ${missing.join(', ')} (npm run shot -- ${id})`);ok(!old.length,`out of date renders: ${old.join(', ')} (npm run shot -- ${id})`);
    console.log(`${er.length?'FAIL':'ok  '} ${id}: ${tris} triangles, ${shapes.size} different meshes in ${parts} parts, ${s.x.toFixed(2)} m long, ${hs.z.toFixed(2)} m wide`)}
  else console.log(`FAIL ${id}`);
  er.forEach(e=>console.log('     - '+e));bad+=er.length}
// generated props: the record, the limits, and where they stand on the map
{const home='assets/props/',found=fs.readdirSync(home,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name),used=[...new Set(PROPS.map(p=>p.id))],tris={};
  for(const id of new Set([...found,...used])){const er=[],ok=(c,m)=>c||er.push(m),dir=home+id;let line='';try{
    ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id),'prop ids are lower case with hyphens');for(const f of['prop.json','prop.glb'])if(!fs.existsSync(dir+'/'+f))throw Error('missing '+f);
    const m=JSON.parse(fs.readFileSync(dir+'/prop.json','utf8')),b=fs.readFileSync(dir+'/prop.glb'),g=inspect(b),s=g.size;tris[id]=g.tris;
    ok(m.id===id,'id in prop.json must match the folder');ok(m.name,'prop.json needs a name');ok(m.madeByAI===true,'say it was made by AI: madeByAI must be true');for(const k of['picture','model'])ok(m[k]?.generator&&m[k]?.date,`prop.json: ${k} needs a generator and a date`);ok(m.picture?.prompt||m.model?.prompt,'prop.json must keep the prompt');
    ok(m.licence?.checked&&m.licence.commercialUse&&m.licence.terms?.length&&m.licence.terms.every(t=>/^https:\/\/\S+\.\S+/.test(t)),'prop.json: licence needs checked, commercialUse and the terms addresses');ok(Array.isArray(m.known),'prop.json: known must list known gaps (it may be empty)');ok(fs.existsSync(dir+'/source.png'),'missing the source picture, source.png');
    ok(g.tris<=MAX.tris,`${g.tris} triangles, limit ${MAX.tris}`);ok(b.length<=MAX.bytes,`${(b.length/1e6).toFixed(2)} MB, limit ${MAX.bytes/1e6} MB`);ok(g.meshes===1&&g.nodes===1&&g.materials===1,'a prop is one mesh with one material');ok(!g.moving,'a prop never moves');ok(!g.needs.length,`needs glTF extensions: ${g.needs.join(', ')}`);ok(!g.broken,`${g.broken} broken vertex values`);
    for(const t of g.textures)ok(t&&Math.max(...t)<=MAX.tex,t?`a texture is ${t.join(' x ')}, limit ${MAX.tex}`:'textures must be inside the file');
    ok(Math.abs(Math.max(s.x,s.y,s.z)/m.longest-1)<=.03,`longest side is ${Math.max(s.x,s.y,s.z).toFixed(2)} m, prop.json says ${m.longest} m`);ok(Math.abs(g.box.min.y)<.02,`lowest point is ${g.box.min.y.toFixed(3)} m, should sit on y=0`);ok(Math.abs(g.box.min.x+g.box.max.x)<.1&&Math.abs(g.box.min.z+g.box.max.z)<.1,'must be centred on the origin');
    for(const p of PROPS.filter(p=>p.id===id)){ok([p.along,p.across,p.turn].every(Number.isFinite),'assets/props/index.js: along, across and turn must be numbers');ok(Math.abs(p.across)-Math.hypot(s.x,s.z)/2>3.2,'stands on the track');ok(Math.hypot(p.along,p.across)>12,'stands where the units are shown, keep 12 m clear')}
    line=`${g.tris} triangles, ${(b.length/1e6).toFixed(2)} MB, ${s.x.toFixed(2)} x ${s.z.toFixed(2)} x ${s.y.toFixed(2)} m, ${PROPS.filter(p=>p.id===id).length} on the map`}catch(e){er.push(e.message)}
    console.log(`${er.length?'FAIL':'ok  '} prop ${id}: ${line}`);er.forEach(e=>console.log('     - '+e));bad+=er.length}
  const all=PROPS.reduce((n,p)=>n+(tris[p.id]||0),0);if(used.length>MAX.different){bad++;console.log(`FAIL ${used.length} different props on the map, limit ${MAX.different}`)}if(all>MAX.total){bad++;console.log(`FAIL props on the map come to ${all} triangles, limit ${MAX.total}`)}}
process.exit(bad?1:0);
