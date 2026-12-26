// Checks how soldiers climb into and out of a vehicle (core/ways.js, core/climb.js): for every seat, both ways.
// Feet that stand don't slide, hands and feet reach, the head stays under the roof, and he ends up on his seat.
import * as THREE from 'three';import {WAYS,SQUAD} from '../core/ways.js';import {climb} from '../core/climb.js';import {setMoving} from '../core/jet.js';import {UNITS} from '../assets/index.js';
import {boardingLadder} from '../core/boarding-ladder.js';
const v=()=>new THREE.Vector3(),cm=x=>(x*100).toFixed(1)+' cm',HELMET=.20;
export async function climbs(id,faction,seats){const way=WAYS[id];if(!way)return[];if(way.routes)return written(id,faction,way);const er=[],man=(await UNITS[SQUAD[faction]]()).build(),bone=n=>man.root.getObjectByName(n);
  if(seats&&way.seats.length<seats)er.push(`core/ways.js has ${way.seats.length} seats, the game says ${seats}`);
  for(const out of[false,true])way.seats.forEach((seat,n)=>{const c=climb(man,way,n,{out}),S=c.userData.steps,mx=new THREE.AnimationMixer(man.root),bad=m=>er.push(`seat ${n+1}, getting ${out?'out':'in'}: ${m}`);mx.clipAction(c).play();let was=null,slide=0,top=0,hips;
    for(let t=0;t<c.duration-.01;t+=1/30){mx.setTime(t);const p=c.userData.place(t);man.root.position.set(p.x,p.y,p.z);man.root.rotation.y=p.yaw;man.root.updateMatrixWorld(true);hips=bone('Hips').getWorldPosition(v());if(t===0&&out||!out)man.at=hips.clone();
      if(way.kind==='door'&&Math.abs(hips.z)<way.edge-.25)top=Math.max(top,bone('Head').getWorldPosition(v()).y+HELMET-way.floor);
      let k=0;while(k<S.length-2&&t>S[k+1].t)k++;const feet=['Left','Right'].map(s=>bone(s+'Foot').getWorldPosition(v()));
      if(was&&t-1/30>S[k].t)feet.forEach((f,i)=>{const a=S[k].feet[i],b=S[k+1].feet[i];if(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.01&&Math.abs(a.yaw-b.yaw)<.05)slide=Math.max(slide,f.distanceTo(was[i]))});was=feet}
    if(slide>.045)bad(`a standing foot jumps ${cm(slide)}`);if(top>way.room+.03)bad(`his head goes ${cm(top-way.room)} through the roof`);if(c.userData.miss>.035)bad(`a hand is ${cm(c.userData.miss)} short`);if(c.userData.legMiss>.06)bad(`a foot is ${cm(c.userData.legMiss)} short`);
    const off=Math.hypot(man.at.x-seat[0],man.at.z-seat[1]);if(off>.12)bad(`he sits ${cm(off)} beside the seat`);mx.stopAllAction()});
  // a whole squad: nobody walks into the man before him, outside or in the door
  const {Boarding}=await import('../core/climb.js'),build=(await UNITS[SQUAD[faction]]()).build,squad=new Boarding(new THREE.Group(),way,Array.from({length:5},()=>build()));
  for(const out of[false,true]){squad.start(out);let least=9;for(let t=0;t<squad.end;t+=.05){squad.update(.05);const P=squad.men.map(m=>m.u.root.position),edge=way.edge||0;P.forEach((a,i)=>P.forEach((b,j)=>{if(j>i&&Math.abs(a.z)>edge&&Math.abs(b.z)>edge)least=Math.min(least,a.distanceTo(b))}))}if(least<.55)er.push(`getting ${out?'out':'in'}: two men come within ${cm(least)} of each other outside`)}
  return er}

// ---------- a way that is written out, move by move: over the side of a buggy, up into a cab, down a hatch, up a ladder.
// Standing feet stay put and where they are written, hands are on what they hold, he ends up in his seat, and no part of
// him goes through the vehicle
// the parts of him that are looked at, from bone to bone. The ends that touch things on purpose are left off
const LIMBS=[['shin','LowerLeg','Foot',.06,.80],['thigh','UpperLeg','LowerLeg',.15,.95],['upper arm','UpperArm','LowerArm',.15,1],['forearm','LowerArm','Hand',0,.70]];
// the lines along his body that are looked at, at this moment. at: where a bone is
export function limbs(at){const lines=[['body',at('Hips'),at('Chest')],['chest',at('Chest'),at('Neck')],['head',at('Neck'),at('Head').add(new THREE.Vector3(0,.13,0))]];
  for(const s of['Left','Right'])for(const[name,a,b,from,to]of LIMBS){const A=at(s+a),B=at(s+b);lines.push([s.toLowerCase()+' '+name,A.clone().lerp(B,from),A.clone().lerp(B,to)])}return lines}
// a roof that is an open frame stops nothing by itself. under: [height of its top, from x, to x, half width]
export const overRoof=([y,x0,x1,z],at)=>{const h=at('Head');return h.y+HELMET-.05>y&&h.x>x0&&h.x<x1&&Math.abs(h.z)<z};
// every triangle of the vehicle as drawn, in boxes of 20 cm, to find quickly what a line could cross
export function solid(root){const cells=new Map(),C=.2,key=(a,b,c)=>a+','+b+','+c;root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh)return;for(let q=o;q;q=q.parent)if(!q.visible)return;const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count;
    for(let i=0;i<n;i+=3){const t=[0,1,2].map(k=>v().fromBufferAttribute(P,I?I.getX(i+k):i+k).applyMatrix4(o.matrixWorld)),lo=['x','y','z'].map(k=>Math.floor(Math.min(...t.map(p=>p[k]))/C)),hi=['x','y','z'].map(k=>Math.floor(Math.max(...t.map(p=>p[k]))/C)),tri=[...t,o.name];
      for(let a=lo[0];a<=hi[0];a++)for(let b=lo[1];b<=hi[1];b++)for(let c=lo[2];c<=hi[2];c++){const k=key(a,b,c);(cells.get(k)||cells.set(k,[]).get(k)).push(tri)}}});
  const ray=new THREE.Ray(),hit=v(),dir=v(),tri=new THREE.Triangle(),to=v();
  // the first thing the line from a to b passes through: [the mesh, where], or null
  const through=(a,b)=>{const lo=['x','y','z'].map(k=>Math.floor(Math.min(a[k],b[k])/C)),hi=['x','y','z'].map(k=>Math.floor(Math.max(a[k],b[k])/C)),L=a.distanceTo(b);ray.origin.copy(a);ray.direction.copy(dir.copy(b).sub(a).normalize());
    for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++)for(const t of cells.get(key(x,y,z))||[])if(ray.intersectTriangle(t[0],t[1],t[2],false,hit)&&hit.distanceTo(a)<=L)return[t[3],hit];return null};
  // is any of the vehicle within r of the point p
  through.within=(p,r)=>{const lo=['x','y','z'].map(k=>Math.floor((p[k]-r)/C)),hi=['x','y','z'].map(k=>Math.floor((p[k]+r)/C));
    for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++)for(const t of cells.get(key(x,y,z))||[])if(tri.set(t[0],t[1],t[2]).closestPointToPoint(p,to).distanceTo(p)<=r)return true;return false};
  return through}
// is there something under this sole to stand on: a floor, a step, a rail. q: [x, height of the sole, z, the way the toes point]
export const stands=(through,q)=>[-.08,-.04,0,.04,.08].some(a=>[-.05,-.025,0,.025,.05].some(b=>{const x=q.x+Math.cos(q.yaw)*a+Math.sin(q.yaw)*b,z=q.z-Math.sin(q.yaw)*a+Math.cos(q.yaw)*b;return through(new THREE.Vector3(x,q.y+.09,z),new THREE.Vector3(x,q.y-.09,z))}));
// the vehicle as it is while somebody climbs: whoever is drawn in it already is gone, and what has to be open is open
export async function vehicle(id,way){const tk=(await UNITS[id]()).build();for(const n of way.hide||[]){const o=tk.root.getObjectByName(n);if(o)o.visible=false}if(way.open)setMoving(tk.moving,way.open);
  // a ladder is part of what he climbs: hands and feet go on it, and nothing goes through it
  if(way.ladder){let paint;tk.root.traverse(o=>{if(o.isMesh)paint||=o.material});tk.root.add(boardingLadder(way.ladder,paint))}return tk}
async function written(id,faction,way){const er=[],build=(await UNITS[SQUAD[faction]]()).build,through=solid((await vehicle(id,way)).root);
  for(let n=0;n<way.routes.length;n++)for(const out of[false,true]){const man=build(),bone=x=>man.root.getObjectByName(x),c=climb(man,way,n,{out}),S=c.userData.steps,mx=new THREE.AnimationMixer(man.root),bad=m=>er.push(`${way.routes[n].name}, getting ${out?'out':'in'}: ${m}`);mx.clipAction(c).play();
    const set=t=>{mx.setTime(Math.min(t,c.duration-1e-4));const p=c.userData.place(t);man.root.position.set(p.x,p.y,p.z);man.root.rotation.y=p.yaw;man.root.updateMatrixWorld(true)},at=x=>bone(x).getWorldPosition(v());
    // what a hand takes hold of is part of the vehicle
    if(!out)for(const m of way.routes[n].route)for(const h of[m.l,m.r])if(h&&!through.within(new THREE.Vector3(...h),.10))bad(`a hand holds on to nothing at (${h})`);
    if(c.userData.miss>.035)bad(`a hand is ${cm(c.userData.miss)} short`);if(c.userData.legMiss>.06)bad(`a foot is ${cm(c.userData.legMiss)} short`);
    // at the end of every move: feet where they are written, hands on what they hold
    let hand=[0,''],foot=[0,''];S.forEach((s,k)=>{if(!k||!S[k-1]||s.t-S[k-1].t<.05)return;set(s.t);['Left','Right'].forEach((side,i)=>{const f=s.feet[i],d=at(side+'Foot').distanceTo(new THREE.Vector3(f.x,f.y+.10,f.z));if(d>foot[0])foot=[d,`${side.toLowerCase()} foot at ${s.t.toFixed(1)} s`];
      if(s.g[i]){const h=at(side+'Hand').distanceTo(new THREE.Vector3(...s.hands[i]));if(h>hand[0])hand=[h,`${side.toLowerCase()} hand at ${s.t.toFixed(1)} s`]}})});
    S.forEach((s,k)=>{if(k&&s.t-S[k-1].t>.05)s.feet.forEach((f,i)=>{const p=S[k-1].feet[i];if(f.y>.06&&Math.hypot(f.x-p.x,f.y-p.y,f.z-p.z)<.01&&!stands(through,f))bad(`the ${i?'right':'left'} foot stands on nothing at ${s.t.toFixed(1)} s (${[f.x,f.y,f.z].map(x=>x.toFixed(2))})`)})});
    if(foot[0]>.09)bad(`the ${foot[1]} is ${cm(foot[0])} from its place`);if(hand[0]>.15)bad(`the ${hand[1]} is ${cm(hand[0])} from what it holds`);
    // thirty times a second: a standing foot doesn't slide, and nothing goes through the vehicle
    let was=null,slide=0,k=0,outTop=0;const crossed=new Map();
    for(let t=0;t<c.duration;t+=1/30){set(t);while(k<S.length-2&&t>S[k+1].t)k++;const feet=['Left','Right'].map(x=>at(x+'Foot'));
      if(was&&t-1/30>S[k].t)feet.forEach((f,i)=>{const a=S[k].feet[i],b=S[k+1].feet[i];if(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.01&&Math.abs(a.yaw-b.yaw)<.05&&Math.abs(a.tip-b.tip)<.05)slide=Math.max(slide,f.distanceTo(was[i]))});was=feet;
      if(way.under&&overRoof(way.under,at))outTop++;
      for(const[name,a,b]of limbs(at)){const h=through(a,b);if(h){const key=name+' through '+h[0];const e=crossed.get(key)||crossed.set(key,[0,t,h[1].clone()]).get(key);e[0]++}}}
    if(outTop>2)bad(`his head goes out through the roof for ${outTop} frames`);
    if(slide>.045)bad(`a standing foot jumps ${cm(slide)}`);
    // a frame or two is a brush, more is going through
    for(const[key,[f,t,p]]of crossed)if(f>2)bad(`his ${key} for ${f} frames, first at ${t.toFixed(1)} s (${p.toArray().map(x=>x.toFixed(2))})`);
    set(out?0:c.duration);const hips=at('Hips'),seat=way.seats[n],off=Math.hypot(hips.x-seat[0],hips.z-seat[1]);if(off>.12)bad(`he sits ${cm(off)} beside his seat`);
    // his pelvis rests about 10 cm over what he sits on
    const high=hips.y-seat[2]-.10;if(Math.abs(high)>.10)bad(`he sits ${cm(Math.abs(high))} ${high>0?'above':'below'} his seat`);
    mx.stopAllAction()}
  return er}
