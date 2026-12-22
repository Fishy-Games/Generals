// Checks every unit against AGENTS.md. Run: npm run check
import fs from 'fs';import * as THREE from 'three';import {BONES,CLIPS} from '../core/soldier.js';import {UNITS} from '../assets/index.js';
const g=new Proxy({},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,1)});globalThis.document={createElement:()=>({getContext:()=>g})};
const BUDGET={tank:200000,vehicle:160000,aircraft:180000,ship:260000,infantry:40000,building:220000},VIEWS=['hero','side','rear','command','first-person'];
let bad=0;
for(const[id,load]of Object.entries(UNITS)){
  const er=[],ok=(c,m)=>c||er.push(m),{meta,build}=await load(),dir=`assets/${meta.faction}/${id}`;
  ok(meta.id===id,'meta.id must match the id in assets/index.js');ok(['usa','russia'].includes(meta.faction),'meta.faction must be usa or russia');
  ok(fs.existsSync(dir+'/unit.js'),`the unit must live in ${dir}`);ok(BUDGET[meta.kind],'meta.kind must be one of '+Object.keys(BUDGET).join(', '));
  const rb=fs.existsSync(dir+'/RULES.md')?fs.readFileSync(dir+'/RULES.md','utf8'):'';ok(rb,'missing RULES.md');ok(!rb||/Decided|Proposed/.test(rb),'mark the values in RULES.md as Decided or Proposed');
  ok(meta.sources?.length>1,'list at least two sources in meta.sources');ok(Array.isArray(meta.known),'meta.known must list known gaps (it may be empty)');
  const src=fs.readFileSync(dir+'/unit.js','utf8');ok(!/new THREE\.Color|mat\('#/.test(src),'take colours from core/parts.js');ok(!/TextureLoader|GLTFLoader|OBJLoader|FBXLoader/.test(src),'no imported models or textures');ok(!/Math\.random/.test(src),'no Math.random in a unit');
  for(const v of meta.squad>1?[...VIEWS,'squad']:VIEWS)ok(fs.existsSync(`${dir}/${v}.jpg`),`missing ${v}.jpg (npm run shot -- ${id})`);
  const u=build();ok(u.root&&u.eye&&u.muzzle,'build() must return root, eye and muzzle');if(meta.kind==='infantry')ok(u.head&&meta.view,'infantry must return head and set meta.view');if(meta.kind==='infantry')ok(meta.squad>=1&&meta.squad<=8,'infantry must set meta.squad (1 to 8)');
  if(meta.kind==='infantry'){const names=(u.clips||[]).map(c=>c.name),lost=Object.keys(CLIPS).filter(n=>!names.includes(n)),bones=BONES.filter(([n])=>!u.root.getObjectByName(n)?.isBone);
    ok(!lost.length,'missing movements: '+lost.join(', '));ok(!bones.length,'missing bones: '+bones.map(b=>b[0]).join(', '));ok(u.sight&&u.magazine,'infantry must return sight and magazine');
    for(const c of u.clips||[]){ok(c.userData.miss<.035,`${c.name}: a hand is ${(c.userData.miss*100).toFixed(1)} cm short of where it should be`);ok(c.userData.legMiss<.03,`${c.name}: a foot is ${(c.userData.legMiss*100).toFixed(1)} cm short`)}}if(meta.kind==='tank')ok(u.turret&&u.gun,'a tank must also return turret and gun');
  u.root.updateMatrixWorld(true);let tris=0,meshes=0,nan=0;
  u.root.traverse(o=>{if(!o.isMesh)return;meshes++;const p=o.geometry.attributes.position;tris+=(o.geometry.index?o.geometry.index.count:p.count)/3*(o.count||1);for(const v of p.array)if(!Number.isFinite(v))nan++});
  ok(!nan,`${nan} broken vertex values`);ok(tris<=BUDGET[meta.kind],`${tris} triangles, budget ${BUDGET[meta.kind]}`);ok(meshes<=24,`${meshes} meshes, limit 24`);
  const b=new THREE.Box3().setFromObject(u.root),s=b.getSize(new THREE.Vector3()),near=(a,w,n)=>ok(Math.abs(a/w-1)<=.03,`${n} is ${a.toFixed(2)} m, published ${w} m (3% allowed)`);
  // published width is the hull over its skirts, so turret fittings don't count
  const hb=new THREE.Box3();for(const c of u.root.children)if(c!==u.turret)hb.expandByObject(c);const w=hb.max.z-hb.min.z;if(meta.size.width)near(w,meta.size.width,'width');if(meta.size.overall)near(s.x,meta.size.overall,'overall length');if(['tank','vehicle','infantry'].includes(meta.kind))ok(Math.abs(b.min.y)<.05,`lowest point is ${b.min.y.toFixed(3)} m, should sit on y=0`);
  console.log(`${er.length?'FAIL':'ok  '} ${id}: ${tris} triangles, ${meshes} meshes, ${s.x.toFixed(2)} m long, ${w.toFixed(2)} m wide`);er.forEach(e=>console.log('     - '+e));bad+=er.length}
process.exit(bad?1:0);
