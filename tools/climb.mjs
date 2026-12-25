// Checks how soldiers climb into and out of a vehicle (core/ways.js, core/climb.js): for every seat, both ways.
// Feet that stand don't slide, hands and feet reach, the head stays under the roof, and he ends up on his seat.
import * as THREE from 'three';import {WAYS,SQUAD} from '../core/ways.js';import {climb} from '../core/climb.js';import {UNITS} from '../assets/index.js';
const v=()=>new THREE.Vector3(),cm=x=>(x*100).toFixed(1)+' cm',HELMET=.20;
export async function climbs(id,faction,seats){const way=WAYS[id];if(!way)return[];const er=[],man=(await UNITS[SQUAD[faction]]()).build(),bone=n=>man.root.getObjectByName(n);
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
