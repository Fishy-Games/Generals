// Tests the bunker, the machine gun nest and the watch tower: building them, getting in and out, fighting from inside and losing them.
// npm run check runs it. Alone: node tools/works.mjs
import {riverMatch} from '../core/game/river.js';import {step,order,alive,spawn,wreck,visible} from '../core/game/match.js';import {spec,SPECS,MOST,MONEY} from '../core/game/rules.js';import {fits,done,count} from '../core/game/base.js';import {fit} from '../core/game/ammo.js';import {boarders} from '../core/game/cabin.js';import {drawn,spill} from '../core/game/works.js';import {LINES,through} from '../core/game/research.js';import {arcs} from '../core/game/arcs.js';import {pathToFileURL} from 'node:url';
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function test(say=()=>{}){const er=[],ok=(c,m)=>c||er.push(m),
  fresh=(seed='works')=>{const m=riverMatch({seed,money:50000});return[m,m.units[0]]},
  add=(m,side,type,x,z,turn=0)=>spawn(m,{side,type,x,z,turn}),
  // a building put down ready, on a clear spot d metres from the command centre, its front towards the centre
  put=(m,side,type,d=90)=>{const c=m.units[side];for(let r=d;r<d+120;r+=10)for(let a=0;a<24;a++){const x=c.x+Math.cos(a*Math.PI/12)*r,z=c.z+Math.sin(a*Math.PI/12)*r,turn=Math.atan2(z-c.z,c.x-x);if(!fits(m,side,type,x,z,turn)){const h=add(m,side,type,x,z,turn);m.nav.block(x,z,spec(h).house[0]+3,spec(h).house[1]+3,turn,h.id);return h}}throw new Error('no room for a '+type)},
  run=(m,until,most,each=()=>0)=>{const t=m.t;m.seen||=[];while(m.t-t<most&&!until()){step(m);each();m.seen.push(...m.events.splice(0).map(e=>({...e,t:m.t})))}return m.t-t},
  // a unit d metres from building h, on the bearing a (0: the way it faces). It holds still and doesn't shoot
  foe=(m,h,type,d,a,quiet=true)=>{const u=add(m,1-h.side,type,h.x+Math.cos(h.turn+a)*d,h.z-Math.sin(h.turn+a)*d);u.order={kind:'hold'};if(quiet){u.left.fill(0);u.clip.fill(0)}return u},
  man=(m,h,type='squad')=>{const s=add(m,h.side,type,h.x+Math.cos(h.turn)*16,h.z-Math.sin(h.turn)*16);order(m,h.side,{kind:'load',ids:[s.id],target:h.id});run(m,()=>s.in===h.id,40);return s},
  shots=(m,u,since)=>m.seen.filter(e=>e.kind==='shot'&&e.from===u.id&&e.t>since).length;
  // flat open ground with no houses, so sight and shots depend on the rules alone
  const flat=m=>{m.height=()=>0;m.tall=()=>0};

  // ---------- the area a player sees is the area it shoots at: just inside its edges it fires, just outside it doesn't
  for(const[type,inside,enemy]of[['nest','mg','squad'],['antitank','rocket','tank'],['bunker','squad','squad'],['tower','sniper','squad']]){const[m]=fresh(),h=put(m,0,type);flat(m);const plan=arcs(m,0,new Set,{type,x:h.x,z:h.z,turn:h.turn})[0];ok(plan,`no area is shown while a ${type} is placed`);const s=man(m,h,inside);ok(s.in===h.id,`a team did not get into a ${type}`);
    const A=arcs(m,0,new Set([h.id]))[0],B=arcs(m,0,new Set([s.id]))[0],gun=spec(h).gun?h:s;ok(A&&A.r===B?.r&&A.turn===h.turn,`no area is shown for a ${type}`);if(!A)continue;if(spec(h).crew)ok(plan.r===A.r&&plan.half===A.half,`the area of a ${type} changes when it is finished`);
    const tries=[[A.r-4,0,true],[A.r+6,0,false]];if(A.half<Math.PI)for(const k of[-1,1])tries.push([100,k*(A.half-.06),true],[100,k*(A.half+.06),false]);else tries.push([90,Math.PI,true],[90,1.6,true]);
    for(const[d,a,can]of tries){const e=foe(m,h,enemy,d,a),t=m.t;add(m,0,'scout',e.x+12,e.z+12).left.fill(0);e.health=1e5;run(m,()=>shots(m,gun,t)>0,14);ok(!!shots(m,gun,t)===can,`a ${type} ${can?'does not shoot':'shoots'} at ${d.toFixed(0)} m and ${Math.round(a*180/Math.PI)} degrees, but its area says ${can?'it does':'it does not'}`);for(const u of m.units)if(u.type==='scout'||u===e){u.health=0;u.died=m.t-99}run(m,()=>0,1)}}
  // ---------- bunker
  // engineers build it, and a side has four at most
  {const[m,c]=fresh(),e=add(m,0,'engineer',c.x+30,c.z);let spot;for(let r=60;r<200&&!spot;r+=10)for(let a=0;a<24&&!spot;a++){const x=c.x+Math.cos(a*Math.PI/12)*r,z=c.z+Math.sin(a*Math.PI/12)*r;if(!fits(m,0,'bunker',x,z,c.turn))spot=[x,z]}
    order(m,0,{kind:'build',type:'bunker',x:spot[0],z:spot[1],turn:c.turn,ids:[e.id]});run(m,()=>m.units.some(u=>u.type==='bunker'&&done(u)),90);const b=m.units.find(u=>u.type==='bunker');ok(b&&done(b),'engineers did not build a bunker');
    for(let i=0;i<3;i++)put(m,0,'bunker');m.seen=[];order(m,0,{kind:'build',type:'bunker',x:spot[0]+40,z:spot[1],turn:0,ids:[e.id]});run(m,()=>0,1);ok(m.units.filter(u=>u.type==='bunker').length===4&&m.seen.some(e=>e.kind==='no'&&/4 at most/.test(e.why)),'a fifth bunker may be built')}
  // one squad goes in through the door, and one only. Then out again
  {const[m]=fresh(),b=put(m,0,'bunker'),s=man(m,b),t=add(m,0,'rocket',b.x+Math.cos(b.turn)*14,b.z-Math.sin(b.turn)*14);ok(s.in===b.id,'a squad did not get into a bunker');ok(m.seen.some(e=>e.kind==='aboard'&&e.id===s.id),'nothing tells that it is in');
    order(m,0,{kind:'load',ids:[t.id],target:b.id});run(m,()=>0,1);ok(!t.in&&m.seen.some(e=>e.kind==='no'),'a manned bunker takes a second squad');
    order(m,0,{kind:'unload',ids:[b.id]});const took=run(m,()=>!s.in&&!s.boarding,30);say('out of a bunker',took.toFixed(1),'s');ok(!s.in&&took>3&&took<8,`leaving a bunker took ${took.toFixed(1)} s`);const d=far(s,b);ok(d>4&&d<14&&(s.x-b.x)*Math.cos(b.turn)-(s.z-b.z)*Math.sin(b.turn)>3,'the squad does not come out at the door')}
  // the squad inside shoots on every side: out of the slits, and out of the door
  {const[m]=fresh(),b=put(m,0,'bunker');flat(m);const s=man(m,b);
    for(const[a,can]of[[Math.PI,true],[Math.PI/2,true],[-Math.PI/2,true],[0,true],[.6,true],[-.6,true]]){const e=foe(m,b,'squad',100,a),t=m.t;let off=0;run(m,()=>0,6,()=>{for(const f of m.flying)if(f.from===s.id&&f.born===m.t)off=Math.max(off,Math.abs(Math.hypot(f.by.x-b.x,f.by.z-b.z)-4.2))});ok(!!shots(m,s,t)===can,`a squad in a bunker ${can?'does not shoot':'shoots'} at ${Math.round(a*180/Math.PI)} degrees from the door`);if(can)ok(off<1.5,'shots do not start at a slit');e.health=0;e.died=m.t-99;run(m,()=>0,1)}}
  // it sees as far as the squad in it, and an empty one is blind and harmless
  {const[m]=fresh(),b=put(m,0,'bunker');flat(m);const e=foe(m,b,'squad',200,Math.PI);run(m,()=>0,3);ok(!visible(m,e,0),'an empty bunker sees 200 m');const t=m.t;run(m,()=>0,5);ok(!m.seen.some(x=>x.kind==='shot'&&x.from===b.id&&x.t>t),'an empty bunker shoots');man(m,b);run(m,()=>0,2);ok(visible(m,e,0),'a manned bunker sees less than its squad')}
  // no missiles from inside
  {const[m]=fresh(),b=put(m,0,'bunker');flat(m);const s=man(m,b,'rocket'),t=m.t;foe(m,b,'tank',150,Math.PI);run(m,()=>0,12);ok(!m.seen.some(e=>e.kind==='shot'&&e.from===s.id&&e.shot==='missile'&&e.t>t),'a missile is fired from inside a bunker')}
  // the men inside take a tenth of what rifles do
  {const[m]=fresh(),b=put(m,0,'bunker');flat(m);const s=man(m,b);s.left.fill(0);s.clip.fill(0);const e=foe(m,b,'squad',90,Math.PI,false),was=s.health,had=b.health;order(m,1,{kind:'attack',ids:[e.id],target:b.id});run(m,()=>0,30);const hits=m.seen.filter(x=>x.kind==='land'&&x.hit===b.id),lost=was-s.health,open=hits.length*spec(e).weapons[0].damage.foot;say('rifles on a manned bunker',hits.length,'hits, squad lost',lost.toFixed(0),'building lost',(had-b.health).toFixed(0));ok(hits.length>5&&lost>open*.05&&lost<open*.11,`a squad in a bunker lost ${lost.toFixed(0)} to ${hits.length} hits`)}
  // lost with a squad inside: each man has an even chance, and who gets out has half his health
  {const[m]=fresh('rubble'),all=[0,1,2,3,4,5,6,7].map(i=>{const b=put(m,0,'bunker');return[b,man(m,b)]});for(const[b]of all)wreck(m,b,1e6);run(m,()=>0,1);const left=all.map(([,s])=>s.health/spec(s).health);say('out of wrecked bunkers',left.map(v=>v.toFixed(2)).join(' '));ok(all.every(([b,s])=>!alive(b)&&!s.in&&s.health<=spec(s).health*.5+1e-6),'men come out of a wrecked bunker with more than half');const sum=left.reduce((a,v)=>a+v,0)/8;ok(sum>.1&&sum<.4,`squads kept ${(sum*100).toFixed(0)}% of their health`)}
  // selling a manned building lets the squad out, unhurt
  {const[m]=fresh(),b=put(m,0,'bunker'),s=man(m,b),was=s.health;order(m,0,{kind:'sell',from:b.id});run(m,()=>0,12);ok(!alive(b)&&!s.in&&s.health===was&&far(s,b)<10,'a squad is stuck in a sold bunker')}
  // researched armour helps the squad inside too
  for(const type of['bunker','tower']){const[m]=fresh(),b=put(m,0,type),s=man(m,b),shell={w:{kind:'burst',damage:{foot:40}},load:1,by:{x:b.x+50,z:b.z},from:0},hit=()=>{const was=s.health;spill(m,b,shell);return was-s.health},bare=hit();
    const line=Object.keys(LINES).find(l=>LINES[l].armour.includes(spec(s).armour));for(const n of[1,2,3])m.sides[0].has.add(line+n);const less=hit();ok(bare>0&&Math.abs(less/bare-through(m,s))<.01&&less<bare,`researched armour does not help a squad in a ${type}: ${bare} and ${less}`)}
  // a side with only a bunker left has lost
  {const[m,c]=fresh();put(m,0,'bunker');wreck(m,c,1e9);run(m,()=>m.over,2);ok(m.over?.winner===1,'a bunker keeps a beaten side alive')}
  // ---------- machine gun nest
  // engineers build it with a machine gun team inside, ready to fire. The team can leave. A side with 100 units gets it empty
  for(const side of[0,1])for(const full of[false,true]){const[m]=fresh('crew'),c=m.units[side],e=add(m,side,'engineer',c.x+30,c.z);let spot;for(let r=60;r<200&&!spot;r+=10)for(let a=0;a<24&&!spot;a++){const x=c.x+Math.cos(a*Math.PI/12)*r,z=c.z+Math.sin(a*Math.PI/12)*r;if(!fits(m,side,'nest',x,z,c.turn))spot=[x,z]}
    order(m,side,{kind:'build',type:'nest',x:spot[0],z:spot[1],turn:c.turn,ids:[e.id]});if(full)while(count(m,side)<MOST)add(m,side,'squad',c.x-60,c.z).order={kind:'hold'};run(m,()=>m.units.some(u=>u.type==='nest'&&done(u)),90);const n=m.units.find(u=>u.type==='nest'),t=m.units.find(u=>u.type==='mg');ok(n&&done(n),'engineers did not build a nest');
    if(full){ok(!t&&m.seen.concat(m.events).some(x=>x.kind==='no'&&/without its team/.test(x.why)),'a nest brings a team past 100 units');continue}
    ok(t&&t.side===side&&t.in===n.id&&n.riders[0]===t.id,'a nest does not come with a machine gun team');flat(m);const f=foe(m,n,'squad',150,0),t0=m.t;run(m,()=>0,6);ok(shots(m,n,t0)>0,'the team of a new nest does not fire');f.health=0;f.died=m.t-99;
    order(m,side,{kind:'unload',ids:[n.id]});run(m,()=>!t.in&&!t.boarding,15);ok(!t.in&&alive(t),'the team of a nest can not leave');const s=man(m,n);ok(s.in===n.id,'another squad can not take over a nest')}
  // built and sold again, a nest is no cheap way to get its team: what is lost is near the price of a team
  for(const side of[0,1]){const lost=spec({type:'nest',side}).cost*(1-MONEY.sell),team=spec({type:'mg',side}).cost;ok(lost>=team*.8,`a team costs ${lost} through a nest and ${team} at a barracks`)}
  // a gunner from a squad fires it, forwards only. An empty one does nothing
  {const[m]=fresh('nest'),n=put(m,0,'nest');flat(m);const e=foe(m,n,'squad',150,0),t0=m.t;run(m,()=>0,5);ok(!shots(m,n,t0),'an empty nest fires');const s=man(m,n);ok(s.in===n.id,'a squad did not get into a nest');let t=m.t;run(m,()=>0,6);ok(shots(m,n,t)>2,'a manned nest does not fire at soldiers');ok(!shots(m,s,t),'the squad in a nest fires its own weapons too');
    e.health=0;e.died=m.t-99;run(m,()=>0,2);for(const[a,type,can,why]of[[.8,'squad',true,'does not turn to 46 degrees'],[1.5,'squad',false,'turns to 86 degrees'],[Math.PI,'squad',false,'fires backwards'],[0,'tank',false,'fires at a tank']]){const f=foe(m,n,type,150,a);t=m.t;run(m,()=>0,6);ok(!!shots(m,n,t)===can,'a nest '+why);f.health=0;f.died=m.t-99;run(m,()=>0,2)}
    order(m,0,{kind:'unload',ids:[n.id]});run(m,()=>!s.in&&!s.boarding,15);ok(!s.in,'a squad did not leave a nest')}
  // the wall stops three quarters from the front, and nothing from behind
  for(const[a,least,most]of[[0,.18,.32],[Math.PI,.8,1.05]]){const[m]=fresh('wall'),n=put(m,0,'nest');flat(m);const s=man(m,n);s.left.fill(0);s.clip.fill(0);n.left.fill(0);n.clip.fill(0);const e=foe(m,n,'squad',50,a,false),was=s.health;order(m,1,{kind:'attack',ids:[e.id],target:n.id});run(m,()=>0,a?6:20);const hits=m.seen.filter(x=>x.kind==='land'&&x.hit===n.id).length,part=(was-s.health)/(hits*spec(e).weapons[0].damage.foot);say('nest from',a?'behind':'the front',hits,'hits, share',part.toFixed(2));ok(hits>2&&part>least&&part<most,`from ${a?'behind':'the front'} a gunner takes ${part.toFixed(2)} of the fire`)}
  // lost: the gunner is gone, the rest stood clear, and the ground is open at once
  {const[m]=fresh(),n=put(m,0,'nest'),s=man(m,n),was=s.health;wreck(m,n,1e6);run(m,()=>0,1);ok(alive(s)&&!s.in&&Math.abs(was-s.health-spec(s).health/spec(s).men)<1e-6,`a squad lost ${was-s.health} with its nest`);ok(m.nav.free('soldier',n.x,n.z),'a wrecked nest still blocks the way')}
  // ---------- watch tower
  // it sees 220 m all round, further than the command centre
  {const[m,c]=fresh('tower'),w=put(m,0,'tower');put(m,0,'power',120);flat(m);c.built=.5;const near=foe(m,w,'squad',210,Math.PI),past=foe(m,w,'squad',240,Math.PI-.5);run(m,()=>0,2);ok(visible(m,near,0)&&!visible(m,past,0),'an empty tower does not see 220 m');ok(m.seen.filter(e=>e.kind==='warn'&&e.side===0).length===1,'a tower does not warn once');const t=m.t;run(m,()=>0,5);ok(!shots(m,w,t),'an empty tower shoots');
    // one more warning for the next group, but not before 20 seconds are up
    foe(m,w,'squad',150,0);run(m,()=>0,3);ok(m.seen.filter(e=>e.kind==='warn').length===1,'a tower nags');run(m,()=>0,15);foe(m,w,'squad',150,1.5);run(m,()=>0,3);ok(m.seen.filter(e=>e.kind==='warn').length===2,'a tower does not warn of the next group')}
  // without power it sees half as far
  {const[m,c]=fresh('dark'),w=put(m,0,'tower');for(let i=0;i<3;i++)put(m,0,'barracks',120);flat(m);const e=foe(m,w,'squad',150,Math.PI);run(m,()=>0,2);ok(m.sides[0].low&&!visible(m,e,0),'a tower without power sees as far as ever')}
  // two of the squad shoot from the top, all round, and further than on the ground
  {const[m]=fresh('top'),w=put(m,0,'tower');flat(m);const s=man(m,w);ok(s.in===w.id,'a squad did not get up a tower');const range=spec(s).weapons[0].range;for(const a of[0,Math.PI]){const e=foe(m,w,'squad',range*1.2,a),t=m.t;let load=0;run(m,()=>0,6,()=>{for(const f of m.flying)if(f.from===s.id){load=Math.max(load,f.load);ok(!f.short,'shots from a tower fall short')}});ok(shots(m,s,t)>0,'the men up a tower do not shoot, or no further than on the ground');ok(Math.abs(load-.4)<1e-6,`${(load*5).toFixed(0)} men shoot from a tower`);e.health=0;e.died=m.t-99;run(m,()=>0,2)}
    const was=s.health;wreck(m,w,1e6);run(m,()=>0,1);ok(alive(s)&&!s.in&&Math.abs(was-s.health-2*spec(s).health/spec(s).men)<1e-6,`a squad lost ${was-s.health} with its tower`)}
  // back on the ground, a squad sees and shoots no further than any other
  {const[m]=fresh('down'),w=put(m,0,'tower');flat(m);const s=man(m,w);run(m,()=>0,2);ok(s.up===spec(w).up&&s.reach>1,'test: a squad up a tower has no more height or reach');order(m,0,{kind:'unload',ids:[w.id]});run(m,()=>!s.in&&!s.boarding,30);ok(!s.in&&!s.post&&!s.up&&!s.reach,'a squad that came down from a tower keeps its height or reach')}
  // what a nest destroys counts for the rank of its gunner, not for the building
  {const[m]=fresh('nest'),n=put(m,0,'nest');flat(m);const s=man(m,n),e=foe(m,n,'rocket',120,0);wreck(m,e,1e6,n.id);ok(s.vet?.xp>0&&!n.vet,'the gunner of a nest gets nothing for what he destroys')}
  // a sniper up a tower that falls is gone
  {const[m]=fresh(),w=put(m,0,'tower'),s=man(m,w,'engineer');s.health=spec(s).health/spec(s).men;wreck(m,w,1e6);run(m,()=>0,1);ok(!alive(s),'one man survives a falling tower')}
  // ---------- whoever can shoot the soldiers inside can be shot back at
  {const[m]=fresh(),b=put(m,0,'bunker');flat(m);const s=man(m,b),e=foe(m,b,'squad',154,Math.PI,false),t=m.t;order(m,1,{kind:'attack',ids:[e.id],target:b.id});run(m,()=>0,20);ok(shots(m,e,t)>0,'a squad 154 m off does not shoot at a bunker');ok(shots(m,s,t)>0,'a squad in a bunker does not answer fire from 154 m')}
  // the same behind a rise that hides the slits and the gun but not the roof
  for(const[type,a]of[['bunker',Math.PI],['nest',0]]){const[m]=fresh('rise'),b=put(m,0,type);flat(m);const s=man(m,b),who=type==='nest'?b:s;m.tall=(x,z)=>Math.abs(Math.hypot(x-b.x,z-b.z)-50)<8?3:0;const e=foe(m,b,'squad',100,a,false),t=m.t;order(m,1,{kind:'attack',ids:[e.id],target:b.id});run(m,()=>0,20);ok(!shots(m,e,t)||shots(m,who,t),`a squad behind a rise shoots a ${type} that can't shoot back`)}
  // ---------- engineers repair or finish a building, and repair a carrier (#91), before they go in
  {const[m,c]=fresh(),b=put(m,0,'bunker'),e=add(m,0,'engineer',c.x+30,c.z),s=add(m,0,'squad',c.x+34,c.z),car=add(m,0,'carrier',c.x+40,c.z+8),go=v=>boarders([e,s],v).map(u=>u.type).join();
    ok(go(b)==='engineer,squad','engineers do not go into a sound bunker');b.health-=100;ok(go(b)==='squad','a click sends engineers into a damaged bunker');b.health=spec(b).health;b.built=.5;ok(go(b)==='squad','a click sends engineers into an unfinished bunker');ok(go(car)==='engineer,squad','engineers do not go into a sound carrier');car.health-=100;ok(go(car)==='squad','a click sends engineers into a damaged carrier, and they should repair it');
    m.seen=[];order(m,0,{kind:'load',ids:[s.id],target:b.id});run(m,()=>0,1);ok(m.seen.some(x=>x.kind==='no'&&/finished/.test(x.why)),'an unfinished bunker says it has no room')}
  // ---------- engineers inside, or on the way in, are not given work
  for(const[type,wait]of[['bunker',40],['carrier',40],['bunker',0]]){const[m,c]=fresh(),v=type==='bunker'?put(m,0,type):add(m,0,type,c.x+40,c.z+40),e=add(m,0,'engineer',v.x+Math.cos(v.turn)*16,v.z-Math.sin(v.turn)*16);if(type==='carrier'){e.x=v.x-7*Math.cos(v.turn);e.z=v.z+7*Math.sin(v.turn)}
    order(m,0,{kind:'load',ids:[e.id],target:v.id});run(m,()=>wait?e.in===v.id:!!e.boarding,40);ok(wait?e.in===v.id:!!e.boarding,'test: engineers did not get to the '+type);
    let spot;for(let r=60;r<200&&!spot;r+=10)for(let a=0;a<24&&!spot;a++){const x=c.x+Math.cos(a*Math.PI/12)*r,z=c.z+Math.sin(a*Math.PI/12)*r;if(!fits(m,0,'power',x,z,0))spot=[x,z]}
    const had=m.sides[0].money;m.seen=[];order(m,0,{kind:'build',type:'power',x:spot[0],z:spot[1],turn:0});run(m,()=>0,.3);ok(m.sides[0].money===had&&m.seen.some(x=>x.kind==='no'),`engineers ${wait?'inside':'at the door of'} a ${type} are paid for and build nothing`)}
  // ---------- the last man of a squad that is lost with its building is counted
  for(const type of['nest','tower']){const[m]=fresh(),b=put(m,0,type),s=man(m,b,'engineer');s.health=spec(s).health/spec(s).men;const had=m.lost[0];m.seen=[];wreck(m,b,1e6);run(m,()=>0,1);ok(!alive(s)&&m.lost[0]===had+2&&m.seen.some(x=>x.kind==='death'&&x.id===s.id),`the last man lost with a ${type} is not counted`)}
  // ---------- the two nests fire about the same
  {const out=[0,1].map(side=>{const m=riverMatch({seed:'belt',money:50000}),n=put(m,side,'nest');flat(m);man(m,n);const e=foe(m,n,'squad',150,0),t=m.t;run(m,()=>0,120,()=>{e.health=spec(e).health});return shots(m,n,t)*spec(n).weapons[0].damage.foot/2});say('nest damage a minute',out.join(' and '));ok(Math.abs(out[1]/out[0]-1)<.08,`the Russian nest does ${out[1]} a minute, the other ${out[0]}`)}
  // ---------- an enemy sees the men in a nest and up a tower
  for(const type of['nest','tower']){const[m,c]=fresh(),b=put(m,1,type),s=man(m,b);run(m,()=>0,1);b.seen[0]=-99;ok(!drawn(m,s,0),`men in an unseen enemy ${type} are drawn`);b.seen[0]=m.t;ok(drawn(m,s,0),`an enemy ${type} that is seen looks empty`)}
  // ---------- one squad, even when a building would have seats for two
  {const[m]=fresh(),b=put(m,0,'bunker'),T=spec(b),seats=T.seats;man(m,b);try{T.seats=20;const t=add(m,0,'rocket',b.x+Math.cos(b.turn)*14,b.z-Math.sin(b.turn)*14);order(m,0,{kind:'load',ids:[t.id],target:b.id});run(m,()=>0,1);ok(t.order.kind!=='board','two squads get into one building')}finally{T.seats=seats}}
  // ---------- a wrecked nest leaves no square blocked, for soldiers or vehicles
  {const[m]=fresh(),n=put(m,0,'nest');ok(!m.nav.free('vehicle',n.x,n.z),'test: a nest blocks no ground');wreck(m,n,1e6);run(m,()=>0,1);ok(m.nav.free('vehicle',n.x,n.z)&&m.nav.free('soldier',n.x,n.z),'the wreck of a nest blocks the way')}
  // ---------- a squad in a bunker beside a barracks gets ammunition
  {const[m]=fresh(),b=put(m,0,'bunker'),s=man(m,b),x=add(m,0,'barracks',b.x-Math.cos(b.turn)*18,b.z+Math.sin(b.turn)*18);s.left.fill(0);s.clip.fill(0);run(m,()=>0,40);ok(s.in===b.id&&s.left[0]>0,'a squad in a bunker beside a barracks gets no ammunition')}
  // ---------- the refusal for a nest with no way in speaks of soldiers
  {const[m,c]=fresh(),why=new Set();for(let r=30;r<200;r+=4)for(let a=0;a<48;a++){const x=c.x+Math.cos(a*Math.PI/24)*r,z=c.z+Math.sin(a*Math.PI/24)*r;for(const turn of[0,Math.PI/2,Math.PI,-Math.PI/2]){const w=fits(m,0,'nest',x,z,turn);if(/room to/.test(w))why.add(w)}}ok(why.size&&[...why].every(w=>/^Soldiers/.test(w)),'a nest is refused for '+[...why].join())}
  // ---------- the anti-tank post: it comes with a missile team, stops tanks in front of it, and does nothing to soldiers or behind itself. Both sides hit as hard
  {const hits=[0,1].map(side=>{const m=riverMatch({seed:'post',money:50000}),c=m.units[side],e=add(m,side,'engineer',c.x+30,c.z);let spot;for(let r=60;r<200&&!spot;r+=10)for(let a=0;a<24&&!spot;a++){const x=c.x+Math.cos(a*Math.PI/12)*r,z=c.z+Math.sin(a*Math.PI/12)*r;if(!fits(m,side,'antitank',x,z,c.turn))spot=[x,z]}
    order(m,side,{kind:'build',type:'antitank',x:spot[0],z:spot[1],turn:c.turn,ids:[e.id]});run(m,()=>m.units.some(u=>u.type==='antitank'&&done(u)),90);const n=m.units.find(u=>u.type==='antitank'),t=m.units.find(u=>u.type==='rocket');ok(n&&done(n)&&t?.in===n.id,'an anti-tank post does not come with its team');if(!t)return 0;
    flat(m);const s=foe(m,n,'squad',150,0),b=foe(m,n,'tank',150,Math.PI);let t0=m.t;run(m,()=>0,12);ok(!shots(m,n,t0),'an anti-tank post fires at soldiers, or behind itself');s.health=b.health=0;s.died=b.died=m.t-99;
    const v=foe(m,n,'tank',300,.5);t0=m.t;const took=run(m,()=>!alive(v),60);say('a tank in front of an anti-tank post lasts',took.toFixed(0),'s, for',shots(m,n,t0),'missiles');ok(!alive(v)&&took>4&&took<40,`an anti-tank post needs ${took.toFixed(0)} s for a tank`);
    order(m,side,{kind:'unload',ids:[n.id]});run(m,()=>!t.in&&!t.boarding,15);const w=foe(m,n,'tank',200,0);t0=m.t;run(m,()=>0,12);ok(!t.in&&!shots(m,n,t0),'an empty anti-tank post fires');
    return spec(n).weapons[0].damage.heavy/spec(n).weapons[0].reload});ok(hits[0]===hits[1],'the two anti-tank posts are not as strong')}
  {const[m]=fresh('sale'),T=SPECS[0].antitank;ok(T.cost*(1-MONEY.sell)>=SPECS[0].rocket.cost*.9,'an anti-tank post that is sold again is a cheap way to get its team')}
  // ---------- a watch tower buys a machine gun, then rockets. Each tower pays for its own, and the weapons fire only with a squad inside
  for(const side of[0,1]){const[m]=fresh('arms'),v=put(m,side,'tower'),other=put(m,side,'tower',130),S=m.sides[side],U=SPECS[side].tower.upgrades,buy=()=>order(m,side,{kind:'train',from:v.id,type:'arm'}),target=(type,d,a)=>{const e=foe(m,v,type,d,a),t=m.t,h=e.health;run(m,()=>!alive(e),16,()=>{e.left.fill(0);e.clip.fill(0)});const hurt=e.health<h,n=shots(m,v,t);e.health=0;e.died=m.t-99;run(m,()=>0,.5);return[hurt,n]};
    flat(m);const c=m.units.find(u=>u.type==='centre'&&u.side!==side);c.x+=9e3;S.money=9e3;
    ok(!spec(v).weapons.length&&!target('squad',120,1)[1],'a tower without weapons fires');ok(arcs(m,side,new Set([v.id]))[0].r>0,'test: no area');
    for(const[i,secs]of U.map(u=>u.time).entries()){const had=S.money-S.earned;buy();buy();run(m,()=>v.tier===i+1,secs*2+5);ok(v.tier===i+1&&Math.abs(had-(S.money-S.earned)-U[i].price)<1,`step ${i+1} of a tower took ${had-(S.money-S.earned)}, and it has ${v.tier}`);ok(!other.tier&&!spec(other).weapons.length,'one tower pays and another gets the weapon');
      ok(!target('squad',150,1)[1]&&!target('tank',150,1)[1],`an empty tower with ${i+1} weapons fires`);const r=man(m,v);ok(r.in===v.id,'nobody gets into an armed tower');
      for(const a of[0,2,-2]){const[hurt,n]=target('squad',150,a);ok(hurt&&n,`the machine gun of a tower does nothing at bearing ${a}`)}
      const[hurt]=target('tank',200,1);ok(hurt===(i===1),`a tower with ${i+1} weapons ${hurt?'hurts':'does not hurt'} a tank`);order(m,side,{kind:'unload',ids:[v.id]});run(m,()=>!r.in,20);ok(!r.in,'nobody gets out of an armed tower');r.health=0;r.died=m.t-99;run(m,()=>0,.5)}
    m.seen=[];buy();run(m,()=>0,.3);ok(v.queue.length===0&&m.seen.some(e=>e.kind==='no'),'a third weapon can be bought for a tower');
    // the area on the ground is what its longest weapon reaches
    const r=arcs(m,side,new Set([v.id]))[0].r;ok(Math.abs(r-Math.max(SPECS[side].tower.weapons[1].range,SPECS[side].squad.weapons[0].range*spec(v).further)-spec(v).radius)<1,`a tower with rockets shows ${r} m`)}
  // without power the weapons of a tower fire half as fast
  {const n=[true,false].map(on=>{const[m]=fresh('dark'),v=put(m,0,'tower');for(const t of on?['power']:['factory','heliport','lab'])put(m,0,t,60);flat(m);v.tier=1;fit(v);man(m,v);const e=foe(m,v,'squad',150,0),t=m.t;run(m,()=>0,20,()=>{e.health=spec(e).health});return shots(m,v,t)});ok(n[0]>n[1]*1.3&&n[1]>3,`a tower fires ${n} times with and without power`)}
  return er}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const er=test((...a)=>console.log(...a));er.forEach(e=>console.log('- '+e));console.log(er.length?'FAIL':'ok');process.exit(er.length?1:0)}
