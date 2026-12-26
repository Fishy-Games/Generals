// Tests the mechanics of the repair bays without drawing: they come out, reach the vehicle, keep out of its way and are gone before it drives
// off, and the match runs the same without them. npm run check runs it. Alone: node tools/mechanics.mjs
import * as THREE from 'three';
import {fakeCanvas} from './fingerprint.mjs';import {UNITS} from '../assets/index.js';import {Crew,outfit,lighten,feel} from '../core/mechanics.js';import {riverMatch} from '../core/game/river.js';import {step,order,spawn} from '../core/game/match.js';import {at} from '../core/game/base.js';import {SPECS,spec,MEND} from '../core/game/rules.js';import {ready,soon} from '../core/game/repair.js';import {pathToFileURL} from 'node:url';
export async function test(say=()=>{}){fakeCanvas();const er=[],ok=(c,m)=>c||er.push(m);
  for(const side of[0,1]){const name=['usa','russia'][side],o=outfit(name),u=o.man();let n=0;u.root.traverse(m=>{if(m.isMesh)n+=(m.geometry.index||m.geometry.attributes.position).count/3});ok(n<40000,`a mechanic (${name}) has ${n} triangles, limit 40000`);
    for(const c of u.clips){ok(c.userData.miss<.035,`${name} mechanic, ${c.name}: a hand is ${(c.userData.miss*100).toFixed(1)} cm short`);ok(c.userData.legMiss<.03,`${name} mechanic, ${c.name}: a foot is ${(c.userData.legMiss*100).toFixed(1)} cm short`)}
    lighten(o,[4200,700]);ok(o.light[0].body.index.count/3<=5000&&o.light[1].body.index.count/3<=800,'the lighter mechanics are heavier than AGENTS.md says');
    const bay=(await UNITS[SPECS[side].repair.ids[side]]()).build(),plan=bay.crew;
    for(const type of Object.keys(SPECS[side]).filter(t=>SPECS[side][t].move==='vehicle')){const id=SPECS[side][type].ids[side],v=await UNITS[id](),car=v.build();
      for(const part of type==='tank'?[.02,.3,.38,.5,.85,.93,.98]:[.02,.5,.85,.93,.98]){
        // the same repair twice: with mechanics and without. ready() only looks
        const run=watch=>{const m=riverMatch({seed:'mechanics',money:50000}),c=m.units.find(q=>q.side===side),h=spawn(m,{side,type:'repair',x:c.x+(side?-60:60),z:c.z+(side?70:-70),turn:0});m.nav.block(h.x,h.z,...SPECS[side].repair.house,0,h.id);const[x,z]=at(h,34,0),q=spawn(m,{side,type,x,z,turn:Math.PI});q.health*=part;order(m,side,{kind:'mend',ids:[q.id],target:h.id});
          let stood=0,left=0;const all=()=>m.units.map(e=>[e.x,e.z,e.health,e.turn].join()).join()+m.sides.map(s=>s.money);const log=[];while(m.t<110){step(m);if(h.guest===q.id&&h.open>0&&!q.legs?.length&&!q.leaving)stood||=m.t;else if(stood&&!left)left=m.t;watch?.(m,h,q,stood,left);if(m.t%5<.05)log.push(all())}return{log:log.join('|'),took:left-stood}};
        const c=new Crew(plan,name);let begun=false,furthest=0,inWay=0,close=9,worked=[0,0,0],late=0,skin=null;
        const a=run((m,h,q,stood,left)=>{const near=ready(m,h),due=near||soon(m,h),short=!near&&due>0&&due<24;if((near||short)&&!begun){begun=true;if(short){car.root.position.set(plan.lane[0],0,plan.lane[1]);car.root.rotation.y=Math.PI}else{car.root.position.set(q.x-h.x,0,q.z-h.z);car.root.rotation.y=q.turn-h.turn}car.root.updateMatrixWorld(true);skin=feel([car.root],new THREE.Matrix4(),plan.lane[1]+3.2);c.begin(skin,v.meta.size.hull,type==='tank'?1:-1,due,short,v.meta.size.width/2)}
          for(let i=0;i<4;i++)c.update(.025,{on:near>0||c.quick&&due>0,left:due,here:near>0,doors:1});if(!begun)return;
          c.men.forEach((w,i)=>{const p=w.u.root.position;if(w.works)worked[i]+=.1;if(p.z-plan.lane[1]<v.meta.size.width/2+.3&&w.s>0)inWay++;for(const e of c.men)if(e!==w)close=Math.min(close,p.distanceTo(e.u.root.position));furthest=Math.max(furthest,w.s);if(left&&m.t-left<.15&&w.go)late++;
            // out of the lane when the vehicle begins to move
            if(left&&m.t-left<.15&&!c.quick){const k=plan.out[plan.clear];if(w.s>w.S[clearAt(w,k)]+.4)late++}})});
        const b=run();ok(a.log===b.log,`${id}: the match changes when somebody watches the mechanics`);ok(!inWay,`${id}: a mechanic stands in the vehicle's way ${inWay} times`);ok(close>.55,`${id}: two mechanics are ${close.toFixed(2)} m apart`);ok(furthest>3,`${id} at ${part*100}%: nobody came out`);if(a.took>4)ok(worked.every(w=>w>1),`${id} at ${part*100}%: not all three worked: ${worked.map(w=>w.toFixed(0))} seconds`);ok(!late,`${id} at ${part*100}%: a mechanic is still beside it when it drives off`);
        if(part<.1)ok(worked.every(w=>w>4),`${id}: the mechanics worked only ${worked.map(w=>w.toFixed(0))} seconds`);ok(!c.out,`${id}: the mechanics did not go home`);if(part<1&&part>.02)ok(Math.abs(a.took-(1-part)*MEND.full)<2,`${id}: a repair from ${part*100}% took ${a.took.toFixed(0)} seconds`);
        say(id,part,'took',a.took.toFixed(1),'worked',worked.map(w=>w.toFixed(0)).join(),'closest',close.toFixed(2))}}}
  return er}
const clearAt=(w,k)=>{let q=0,d=1e9;w.P.forEach((p,i)=>{const e=Math.hypot(p[0]-k[0],p[1]-k[1]);if(e<d-1e-6){d=e;q=i}});return q};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const er=await test((...a)=>console.log(...a));er.forEach(e=>console.log('- '+e));console.log(er.length?'FAIL':'ok');process.exit(er.length?1:0)}
