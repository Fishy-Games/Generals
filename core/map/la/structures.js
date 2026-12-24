// The large one-off structures of the LA map: freeway and interchange, bridges, the river's ends, pier and wheel, hillside boards, oil pumps, container yard, drive-in, and the walls of the bases.
// Each stands as a part of its own with a close version and a light one. userData.update(camera) swaps them and says if anything changed. Where things are, without drawing: structures-plan.js
import * as THREE from 'three';
import {BRIDGES,BASES,FREEWAY} from './land.js';
import {Pile,textures,material,wireMaterial,geometry} from './structures-geo.js';
import * as Road from './structures-roads.js';
import * as Spot from './structures-places.js';
import {PIER,branch} from './structures-plan.js';
const wait=()=>new Promise(r=>setTimeout(r));
// name, how to build it, and how near (metres from its box) the close version takes over
const PARTS=[...Array.from({length:Road.CELLS},(_,i)=>['freeway-'+i,(P,W,f)=>Road.freewayCell(P,i,f),70]),
  ['ramps-near',(P,W,f)=>Road.ramps(P,['near-west','near-east'],f),80],['ramps-far',(P,W,f)=>Road.ramps(P,['far-west','far-east'],f),80],['ramp-east',(P,W,f)=>Road.ramps(P,['ramp-east'],f),70],['ramp-west',(P,W,f)=>Road.ramps(P,['ramp-west'],f),70],
  ['branch-south',(P,W,f)=>{Road.branchPart(P,0,175,f);Road.collapse(P,f)},80],['branch-north',(P,W,f)=>Road.branchPart(P,175,branch.len,f),80],
  ...BRIDGES.map(b=>['bridge'+b.z,(P,W,f)=>Road.bridge(P,b,f),110]),['river-portal',(P,W,f)=>Road.portal(P,f),90],['river-outfall',(P,W,f)=>Road.outfall(P,f),70],
  ['pier-0',(P,W,f)=>Spot.pier(P,0,f),75],['pier-1',(P,W,f)=>Spot.pier(P,1,f),75],['hill-sign',(P,W,f)=>Spot.sign(P,f),110],['oil-field',Spot.oilField,80],['container-yard',Spot.yard,70],['stadium-lot',Spot.driveIn,80],...BASES.map(b=>['base-'+b.id,(P,W,f)=>Spot.base(P,W,b,f),45])];

export async function add(ctx){const{low=false,base='assets/map/'}=ctx,tex=await textures(base,low),solid=material(tex),wire=wireMaterial(),group=new THREE.Group(),all=[],stats={triangles:0,trianglesFar:0,drawCalls:0,textureMB:Math.round(tex.mb),each:{}};group.name='structures';
  const mesh=(P,m)=>{const o=new THREE.Mesh(geometry(P),m);o.castShadow=m===solid;o.receiveShadow=true;if(m===wire)o.renderOrder=2;o.userData.triangles=P.i.length/3;return o};
  const versions=(home,name,build,near)=>{const make=f=>{const P=new Pile(),W=new Pile(),v=new THREE.Group();build(P,W,f);v.add(mesh(P,solid));if(W.count)v.add(mesh(W,wire));v.name=f?'close':'light';home.add(v);return v},light=make(false),close=make(true),n=v=>v.children.reduce((a,o)=>a+o.userData.triangles,0);close.visible=false;home.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(close);all.push({box,light,close,near:low?near*.22:near,site:!/freeway|ramp|branch|sign/.test(name),gone:false});stats.each[name]=[n(close),n(light)];stats.triangles+=n(close);stats.trianglesFar+=n(light);stats.drawCalls+=light.children.length;return box};
  for(const[name,build,near]of PARTS){const g=new THREE.Group();g.name='structure:'+name;group.add(g);versions(g,name,(P,W,f)=>build(P,W,f),near);await wait()}
  // the big wheel turns about its hub. Its cabins are one shape drawn many times
  const w=PIER.wheel,wheel=new THREE.Group();wheel.name='structure:big-wheel';wheel.position.set(w.x,w.y,w.z);group.add(wheel);versions(wheel,'big-wheel',(P,W,f)=>{P.ground=-99;Spot.wheel(P,f)},90);
  {const P=new Pile();P.ground=-99;Spot.cabins(P);const at=[...Array(Spot.SPOKES).keys()].filter(k=>!Spot.LOST.includes(k)),c=new THREE.InstancedMesh(geometry(P),solid,at.length),m=new THREE.Matrix4();at.forEach((k,i)=>{const a=k/Spot.SPOKES*Math.PI*2;c.setMatrixAt(i,m.makeRotationZ(((k*7)%5-2)*.05).setPosition(Math.cos(a)*w.r,Math.sin(a)*w.r,0))});c.name='cabins';c.castShadow=c.receiveShadow=true;c.computeBoundingSphere();wheel.add(c);stats.drawCalls++;stats.trianglesFar+=at.length*P.triangles}
  // the four pump beams share one shape and rock about their own pivots
  {const g=f=>{const P=new Pile();Spot.beam(P,f);return geometry(P)},far=g(false),near=g(true);Spot.PUMP_AT.forEach((q,i)=>{const o=new THREE.Group(),b=new THREE.Group();o.name='structure:oil-pump-'+(i+1);b.name='beam';o.position.set(q.x,Spot.pumpY(i),q.z);o.rotation.y=q.yaw;b.position.y=Spot.PIVOT;b.rotation.z=Spot.BEAM_TILT[i];const[l,c]=[far,near].map(g=>{const m=new THREE.Mesh(g,solid);m.castShadow=m.receiveShadow=true;b.add(m);return m});c.visible=false;o.add(b);group.add(o);o.updateMatrixWorld(true);all.push({box:new THREE.Box3().setFromObject(b),light:l,close:c,near:low?15:70,site:true,gone:false});stats.drawCalls++;stats.trianglesFar+=far.index.count/3})}
  // past SITE metres everything but the freeway and the hillside boards is behind the town and haze, so it is left out
  const eye=new THREE.Vector3(),SITE=low?600:900;group.userData.stats=stats;
  group.userData.update=camera=>{eye.setFromMatrixPosition(camera.matrixWorld);let changed=false;for(const b of all){const d=b.box.distanceToPoint(eye);if(b.site){const gone=d>(b.gone?SITE*.95:SITE);if(gone!==b.gone){b.gone=gone;b.light.parent.visible=!gone}if(gone)continue}const near=d<(b.close.visible?b.near*1.12:b.near);if(near!==b.close.visible){b.close.visible=near;b.light.visible=!near;changed=true}}return changed};
  return group}
