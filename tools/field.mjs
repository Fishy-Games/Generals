// Tests engineers repairing vehicles in the field, with the battle's own rules and without drawing. npm run check runs it. Alone: node tools/field.mjs
import {riverMatch} from '../core/game/river.js';import {makeEnemy} from '../core/game/enemy.js';import {step,order,alive,spawn,wreck} from '../core/game/match.js';import {spec,MEND} from '../core/game/rules.js';import {at} from '../core/game/base.js';import {pathToFileURL} from 'node:url';
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function test(say=()=>{}){const er=[],ok=(c,m)=>c||er.push(m),run=(m,until,most)=>{const t=m.t;while(m.t-t<most&&!until()){step(m);m.seen.push(...m.events.splice(0))}return m.t-t},
  fresh=(money=1e5)=>{const m=riverMatch({seed:'field',money});m.seen=[];return[m,m.units[0]]},add=(m,side,type,a,b)=>{const c=m.units[side],[x,z]=at(c,a,b),[p,q]=m.nav.near(type==='engineer'?'soldier':'vehicle',x,z);return spawn(m,{side,type,x:p,z:q,turn:c.turn})},
  house=(m,type,a,b,side=0)=>{const c=m.units[side],[x,z]=at(c,a,b),h=spawn(m,{side,type,x,z,turn:c.turn});m.nav.block(x,z,...spec(h).house.map(v=>v+3),h.turn,h.id);return h},
  mend=(m,side,es,v)=>order(m,side,{kind:'work',ids:es.map(e=>e.id),target:v.id});
  // both sides: they walk to it, mend it, it costs the same as in a bay and takes longer
  for(const side of[0,1]){const[m]=fresh(),S=m.sides[side],v=add(m,side,'tank',60,0),e=add(m,side,'engineer',60,50),T=spec(v);v.health=1;mend(m,side,[e],v);
    run(m,()=>v.health>2,40);ok(v.health>2&&far(e,v)<12,`side ${side}: engineers did not get to the tank and start: ${v.health}, ${far(e,v).toFixed(1)} m`);const had=S.money-S.earned,oil=S.oil-S.pumped,took=run(m,()=>v.health===T.health,200);
    say('one team',took.toFixed(1));ok(v.health===T.health,`side ${side}: the tank is not repaired: ${v.health}`);ok(Math.abs(took-MEND.field)<3,`side ${side}: repairing took ${took.toFixed(0)} s, not ${MEND.field}`);ok(MEND.field>=2*MEND.full,'field repair is not clearly slower than the repair bay');
    ok(Math.abs(had-(S.money-S.earned)-T.cost*MEND.share)<3,`side ${side}: it cost ${(had-S.money+S.earned).toFixed(0)}`);ok(S.oil-S.pumped===oil,'it cost oil');ok(m.seen.some(q=>q.kind==='mended'&&q.id===v.id),'nobody is told that it is repaired');run(m,()=>0,1);ok(e.order.kind==='idle',`engineers are not free afterwards: ${e.order.kind}`)}
  // a second team helps half as much again, a third has no room. The bay keeps its use
  {const time=n=>{const[m]=fresh(),v=add(m,0,'tank',60,0),es=[...Array(n)].map((_,i)=>add(m,0,'engineer',52+i*8,14));v.health=1;mend(m,0,es,v);run(m,()=>v.health>2,40);return run(m,()=>v.health===spec(v).health,200)},two=time(2),three=time(3);say('two teams',two.toFixed(1),'three',three.toFixed(1));
    ok(Math.abs(two-MEND.field/1.5)<3&&Math.abs(three-two)<2,`two teams ${two.toFixed(0)} s, three ${three.toFixed(0)} s`);ok(three>MEND.full*1.3,'engineers are nearly as fast as the bay')}
  // it drives off: it keeps what was repaired, and they don't run after it over the map
  {const[m]=fresh(),v=add(m,0,'tank',60,0),e=add(m,0,'engineer',60,12);v.health=300;mend(m,0,[e],v);run(m,()=>v.health>320,40);const[x,z]=m.nav.near('vehicle',...at(m.units[0],200,60));order(m,0,{kind:'move',ids:[v.id],x,z});run(m,()=>v.speed>1,10);const hp=v.health;run(m,()=>0,25);
    ok(v.health===hp,`it was repaired on the move or lost it: ${hp} to ${v.health}`);ok(e.order.kind==='idle'&&far(e,v)>30,`engineers run after a tank that drove off: ${e.order.kind}, ${far(e,v).toFixed(0)} m`)}
  // sent to one that is still driving, they go after it until they have reached it
  {const[m]=fresh(),v=add(m,0,'tank',60,0),e=add(m,0,'engineer',60,50);v.health=300;const[x,z]=m.nav.near('vehicle',...at(m.units[0],60,-60));order(m,0,{kind:'move',ids:[v.id],x,z});step(m);mend(m,0,[e],v);run(m,()=>v.health===spec(v).health,200);ok(v.health===spec(v).health,`engineers lost a tank they were sent to while it drove: ${v.health}, ${far(e,v).toFixed(0)} m`)}
  // shot at, they carry on and the hits count. A wreck ends it
  {const[m]=fresh(),v=add(m,0,'tank',60,0),e=add(m,0,'engineer',60,12);v.health=300;mend(m,0,[e],v);run(m,()=>v.health>320,40);const hp=v.health;wreck(m,v,100);run(m,()=>0,5);ok(v.health>hp-100&&v.health<hp,`repairs under fire: ${hp} to ${v.health}`);wreck(m,v,1e5);run(m,()=>0,1);ok(!alive(v)&&e.order.kind==='idle','engineers work on a wreck')}
  // without money they stop and say so
  {const[m]=fresh(0),v=add(m,0,'tank',60,0),e=add(m,0,'engineer',60,12);v.health=300;mend(m,0,[e],v);run(m,()=>0,20);ok(v.health===300&&e.order.kind==='idle'&&m.seen.filter(q=>q.kind==='no').length===1,`without money: ${v.health}, ${e.order.kind}`)}
  // not a whole one, not the enemy's, not an aircraft. One in a repair bay is left to the bay
  {const[m]=fresh(),whole=add(m,0,'tank',60,0),foe=add(m,1,'tank',-60,0),heli=add(m,0,'heli',60,-40),e=add(m,0,'engineer',60,12);foe.health=heli.health=100;for(const v of[whole,foe,heli]){mend(m,0,[e],v);step(m);ok(e.order.kind==='idle',`engineers took a job on ${v.type} of side ${v.side}, health ${v.health}`)}
    const h=house(m,'repair',0,90);house(m,'power',-40,60);const v=add(m,0,'tank',60,90);v.health=300;order(m,0,{kind:'mend',ids:[v.id],target:h.id});mend(m,0,[e],v);run(m,()=>v.bay,60);run(m,()=>0,1);ok(v.bay&&e.order.kind==='idle',`engineers work on a tank in the bay: ${e.order.kind}`)}
  // buildings are still repaired, and a build order takes a team off a vehicle
  {const[m,c]=fresh(),v=add(m,0,'tank',60,0),e=add(m,0,'engineer',60,12);v.health=300;mend(m,0,[e],v);step(m);const[x,z]=at(c,-70,0);order(m,0,{kind:'build',type:'power',x,z,turn:c.turn,ids:[e.id]});step(m);ok(e.order.kind==='work'&&e.order.target!==v.id,'a build order does not take engineers off a vehicle')}
  // ---------- the computer player: engineers at home mend a damaged vehicle when there is no repair bay, and the bay does it when there is one
  for(const bay of[false,true]){const[m]=fresh(2000),think=makeEnemy(m,0,'normal');if(bay){house(m,'repair',0,90);house(m,'power',-40,60)}const v=add(m,0,'tank',60,0),e=add(m,0,'engineer',60,12);v.health=300;run(m,()=>(think(),v.health===spec(v).health),200);
    ok(v.health===spec(v).health,`the computer does not repair its tank, ${bay?'with':'without'} a bay: ${v.health}`);if(bay)ok(!m.seen.some(q=>q.kind==='mended'&&q.id===v.id&&e.order.kind==='work'),'engineers and bay at once')}
  return er}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const er=test((...a)=>console.log(...a));er.forEach(e=>console.log('- '+e));console.log(er.length?'FAIL':'ok');process.exit(er.length?1:0)}
