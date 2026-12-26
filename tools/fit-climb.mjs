// Fits the numbers of a written way (core/ways.js, routes) by trial and error: it nudges one or two at a time and keeps
// what gives fewer faults: a limb through the vehicle, a joint past its limit, a hand or foot short, a foot standing on
// nothing. Prints the route it ends with, to paste into core/ways.js. tools/climb.mjs is what decides if it is good.
//   node tools/fit-climb.mjs <vehicle> <which man> [seconds] [file to keep the route in]
// REACH: how far a place may move from where it began. ONLY: which moves. SEED. HIGH: the highest the pelvis may go
import fs from 'fs';import * as THREE from 'three';
import {fakeCanvas} from './fingerprint.mjs';fakeCanvas();
const {WAYS,SQUAD}=await import('../core/ways.js'),{climb}=await import('../core/climb.js'),{UNITS}=await import('../assets/index.js'),{LIMITS,SLACK}=await import('../core/joints.js'),J=await import('./joints.mjs'),{solid,vehicle,limbs,stands,overRoof}=await import('./climb.mjs');
const [id,n,secs='300',file]=process.argv.slice(2),way=WAYS[id],N=+n,f=(await UNITS[id]()).meta.faction,man=(await UNITS[SQUAD[f]]()).build(),through=solid((await vehicle(id,way)).root),K=await J.rig();
const route=file&&fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):JSON.parse(JSON.stringify(way.routes[N])),start=JSON.parse(JSON.stringify(route)),mx=new THREE.AnimationMixer(man.root),v=()=>new THREE.Vector3(),BONES=['Hips','Spine','Chest','Neck','Head',...['Left','Right'].flatMap(s=>['UpperArm','LowerArm','Hand','UpperLeg','LowerLeg','Foot'].map(x=>s+x))];
const bone=x=>man.root.getObjectByName(x),at=x=>bone(x).getWorldPosition(v());
// getting in, and then getting out if getting in alone is not already worse than the best so far
export function cost(r,say,most=Infinity){const w={...way,routes:way.routes.map((q,i)=>i===N?r:q)};let total=0;const why={},add=(k,x)=>{total+=x;why[k]=(why[k]||0)+x};
  for(const out of[false,true]){const c=climb(man,w,N,{out}),S=c.userData.steps;mx.stopAllAction();mx.uncacheRoot(man.root);mx.clipAction(c).play();
  const set=t=>{mx.setTime(Math.min(t,c.duration-1e-4));const p=c.userData.place(t);man.root.position.set(p.x,p.y,p.z);man.root.rotation.y=p.yaw;man.root.updateMatrixWorld(true)};
  add('short hand',Math.max(0,c.userData.miss-.03)*300);add('short foot',Math.max(0,c.userData.legMiss-.05)*900);
  S.forEach((s,k)=>{if(!k||s.t-S[k-1].t<.05)return;set(s.t);['Left','Right'].forEach((side,i)=>{const q=s.feet[i],p=S[k-1].feet[i];add('foot off its place',Math.max(0,at(side+'Foot').distanceTo(new THREE.Vector3(q.x,q.y+.10,q.z))-.08)*300);
    if(s.g[i])add('hand off its hold',Math.max(0,at(side+'Hand').distanceTo(new THREE.Vector3(...s.hands[i]))-.13)*300);
    // a foot that stays has to stand on something
    if(q.y>.06&&Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<.01&&!stands(through,q))add('foot on nothing',25)})});
  let k=0,was=null,q0={};const crossed={};for(let t=0;t<c.duration;t+=1/30){set(t);while(k<S.length-2&&t>S[k+1].t)k++;
    const feet=['Left','Right'].map(x=>at(x+'Foot'));if(was&&t-1/30>S[k].t)feet.forEach((p,i)=>{const a=S[k].feet[i],b=S[k+1].feet[i];if(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.01&&Math.abs(a.yaw-b.yaw)<.05&&Math.abs(a.tip-b.tip)<.05)add('sliding',Math.max(0,p.distanceTo(was[i])-.04)*200)});was=feet;
    // a brush of a frame or two passes the test, so more than that costs much more
    for(const[name,a,b]of limbs(at)){const h=through(a,b);if(h){const e=name+h[0];add('through',(crossed[e]=(crossed[e]||0)+1)>2?6:1)}}
    if(w.under&&overRoof(w.under,at))add('over the roof',2);
    const m=J.measure(man,K);for(const key in m){const base=key.replace(/^(left|right) /,''),[lo,hi]=base==='knee against toes'?[0,75]:LIMITS[base],top=base==='knee bent'?155:hi,over=Math.max(lo-SLACK+2-m[key],m[key]-top-SLACK+2,0);if(over)add('joint',Math.min(2,.3+over/30)*4)}
    for(const b of BONES){const q=bone(b).quaternion.clone();if(q0[b]&&q0[b].angleTo(q)*57.3*30>950)add('spin',4);q0[b]=q}}
    if(total>most)break}
  if(say)console.log(Object.entries(why).filter(e=>e[1]>0).map(e=>e[0]+' '+e[1].toFixed(0)).join(', '));return total}
// the numbers that may move, each no further than this from where it began
const vars=[];const only=process.env.ONLY?.split(',').map(Number);route.route.forEach((m,i)=>{if(only&&!only.includes(i))return;const last=i>=route.route.length-2,s=start.route[i];const num=(o,k,reach,step,base,most=Infinity)=>vars.push({o,k,lo:base-reach,hi:Math.min(most,base+reach),step});
  if(!last){for(const key of['at','L','R'])if(m[key])for(const j of[0,1,2])if(m[key][j]!==null&&!(key!=='at'&&j===1&&m[key][1]<.05))num(m[key],j,+(process.env.REACH||.3),.05,s[key][j],key==='at'&&j===1&&process.env.HIGH?+process.env.HIGH:Infinity);
    for(const key of['knee','elbow']){m[key]??=[0,0];for(const j of[0,1])num(m[key],j,.8,.2,0)}if(m.over!==undefined)num(m,'over',.3,.06,s.over);for(const key of['tilt','turn']){m[key]??=0;num(m,key,.4,.1,0)}if(m.yaw!==undefined)num(m,'yaw',.8,.15,s.yaw);if(m.bend!==undefined)num(m,'bend',.5,.12,s.bend)}
  else if(m.bend!==undefined)num(m,'bend',.3,.08,s.bend);
  // a hand on a ladder rail may slide up or down it
  const L=way.ladder;if(L)for(const key of['l','r']){const h=m[key];if(h&&Math.abs(Math.abs(h[0]-L.x)-L.half)<.01){num(h,1,.35,.06,s[key][1],L.top[0]);vars[vars.length-1].then=()=>h[2]=Math.round((L.foot+(L.top[1]-L.foot)*h[1]/L.top[0])*1000)/1000}}});
let seed=+(process.env.SEED||1);const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
let best=cost(route,true);const t0=Date.now();let tries=0,kept=0;
while(Date.now()-t0<+secs*1000&&best>0){const undo=[];for(let c=rnd()<.6?1:rnd()<.7?2:3;c>0;c--){const q=vars[Math.floor(rnd()*vars.length)],old=q.o[q.k],to=Math.max(q.lo,Math.min(q.hi,old+(rnd()*2-1)*q.step*(rnd()<.2?3:1)));undo.push([q,old]);q.o[q.k]=Math.round(to*100)/100;q.then?.()}
  const x=cost(route,false,best);tries++;if(x<=best){if(x<best){kept++;if(file)fs.writeFileSync(file,JSON.stringify(route))}best=x}else for(const[q,old]of undo.reverse()){q.o[q.k]=old;q.then?.()}}
if(file)fs.writeFileSync(file,JSON.stringify(route));console.log(`${tries} tries, ${kept} better, ${best.toFixed(1)} left`);cost(route,true);console.log(JSON.stringify(route));
