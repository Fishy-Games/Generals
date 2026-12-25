// Tests the bunker, the machine gun nest and the watch tower: building them, getting in and out, fighting from inside and losing them.
// npm run check runs it. Alone: node tools/works.mjs
import {riverMatch} from '../core/game/river.js';import {step,order,alive,spawn,wreck,visible} from '../core/game/match.js';import {spec} from '../core/game/rules.js';import {fits,done} from '../core/game/base.js';import {makeEnemy} from '../core/game/enemy.js';import {pathToFileURL} from 'node:url';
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

  // ---------- bunker
  // engineers build it, and a side has four at most
  {const[m,c]=fresh(),e=add(m,0,'engineer',c.x+30,c.z);let spot;for(let r=60;r<200&&!spot;r+=10)for(let a=0;a<24&&!spot;a++){const x=c.x+Math.cos(a*Math.PI/12)*r,z=c.z+Math.sin(a*Math.PI/12)*r;if(!fits(m,0,'bunker',x,z,c.turn))spot=[x,z]}
    order(m,0,{kind:'build',type:'bunker',x:spot[0],z:spot[1],turn:c.turn,ids:[e.id]});run(m,()=>m.units.some(u=>u.type==='bunker'&&done(u)),90);const b=m.units.find(u=>u.type==='bunker');ok(b&&done(b),'engineers did not build a bunker');
    for(let i=0;i<3;i++)put(m,0,'bunker');m.seen=[];order(m,0,{kind:'build',type:'bunker',x:spot[0]+40,z:spot[1],turn:0,ids:[e.id]});run(m,()=>0,1);ok(m.units.filter(u=>u.type==='bunker').length===4&&m.seen.some(e=>e.kind==='no'&&/four/.test(e.why)),'a fifth bunker may be built')}
  // one squad goes in through the door, and one only. Then out again
  {const[m]=fresh(),b=put(m,0,'bunker'),s=man(m,b),t=add(m,0,'rocket',b.x+Math.cos(b.turn)*14,b.z-Math.sin(b.turn)*14);ok(s.in===b.id,'a squad did not get into a bunker');ok(m.seen.some(e=>e.kind==='aboard'&&e.id===s.id),'nothing tells that it is in');
    order(m,0,{kind:'load',ids:[t.id],target:b.id});run(m,()=>0,1);ok(!t.in&&m.seen.some(e=>e.kind==='no'),'a manned bunker takes a second squad');
    order(m,0,{kind:'unload',ids:[b.id]});const took=run(m,()=>!s.in&&!s.boarding,30);say('out of a bunker',took.toFixed(1),'s');ok(!s.in&&took>3&&took<8,`leaving a bunker took ${took.toFixed(1)} s`);const d=far(s,b);ok(d>4&&d<14&&(s.x-b.x)*Math.cos(b.turn)-(s.z-b.z)*Math.sin(b.turn)>3,'the squad does not come out at the door')}
  // the squad inside shoots out of the slits: behind and to the sides, never past the door
  {const[m]=fresh(),b=put(m,0,'bunker');flat(m);const s=man(m,b);
    for(const[a,can]of[[Math.PI,true],[Math.PI/2,true],[-Math.PI/2,true],[0,false],[.6,false],[-.6,false]]){const e=foe(m,b,'squad',100,a),t=m.t;let off=0;run(m,()=>0,6,()=>{for(const f of m.flying)if(f.from===s.id&&f.born===m.t)off=Math.max(off,Math.abs(Math.hypot(f.by.x-b.x,f.by.z-b.z)-4.2))});ok(!!shots(m,s,t)===can,`a squad in a bunker ${can?'does not shoot':'shoots'} at ${Math.round(a*180/Math.PI)} degrees from the door`);if(can)ok(off<1.5,'shots do not start at a slit');e.health=0;e.died=m.t-99;run(m,()=>0,1)}}
  // it sees as far as the squad in it, and an empty one is blind and harmless
  {const[m]=fresh(),b=put(m,0,'bunker');flat(m);const e=foe(m,b,'squad',200,Math.PI);run(m,()=>0,3);ok(!visible(m,e,0),'an empty bunker sees 200 m');const t=m.t;run(m,()=>0,5);ok(!m.seen.some(x=>x.kind==='shot'&&x.from===b.id&&x.t>t),'an empty bunker shoots');man(m,b);run(m,()=>0,2);ok(visible(m,e,0),'a manned bunker sees less than its squad')}
  // no missiles from inside
  {const[m]=fresh(),b=put(m,0,'bunker');flat(m);const s=man(m,b,'rocket'),t=m.t;foe(m,b,'tank',150,Math.PI);run(m,()=>0,12);ok(!m.seen.some(e=>e.kind==='shot'&&e.from===s.id&&e.shot==='missile'&&e.t>t),'a missile is fired from inside a bunker')}
  // the men inside take a tenth of what rifles do
  {const[m]=fresh(),b=put(m,0,'bunker');flat(m);const s=man(m,b);s.left.fill(0);s.clip.fill(0);const e=foe(m,b,'squad',90,Math.PI,false),was=s.health,had=b.health;order(m,1,{kind:'attack',ids:[e.id],target:b.id});run(m,()=>0,30);const hits=m.seen.filter(x=>x.kind==='land'&&x.hit===b.id),lost=was-s.health,open=hits.length*spec(e).weapons[0].damage.foot;say('rifles on a manned bunker',hits.length,'hits, squad lost',lost.toFixed(0),'building lost',(had-b.health).toFixed(0));ok(hits.length>5&&lost>open*.05&&lost<open*.11,`a squad in a bunker lost ${lost.toFixed(0)} to ${hits.length} hits`)}
  // lost with a squad inside: each man has an even chance, and who gets out has half his health
  {const[m]=fresh('rubble'),all=[0,1,2,3,4,5,6,7].map(i=>{const b=put(m,0,'bunker');return[b,man(m,b)]});for(const[b]of all)wreck(m,b,1e6);run(m,()=>0,1);const left=all.map(([,s])=>s.health/spec(s).health);say('out of wrecked bunkers',left.map(v=>v.toFixed(2)).join(' '));ok(all.every(([b,s])=>!alive(b)&&!s.in&&s.health<=spec(s).health*.5+1e-6),'men come out of a wrecked bunker with more than half');const sum=left.reduce((a,v)=>a+v,0)/8;ok(sum>.1&&sum<.4,`squads kept ${(sum*100).toFixed(0)}% of their health`)}
  // selling a manned building lets the squad out, unhurt
  {const[m]=fresh(),b=put(m,0,'bunker'),s=man(m,b),was=s.health;order(m,0,{kind:'sell',from:b.id});run(m,()=>0,2);ok(!alive(b)&&!s.in&&s.health===was&&far(s,b)<10,'a squad is stuck in a sold bunker')}
  // the computer player keeps its squad in when the enemy comes, which is what the bunker is for
  {const[m]=fresh(),b=put(m,1,'bunker');flat(m);const s=man(m,b),think=makeEnemy(m,1,'hard');let left=0;foe(m,b,'squad',60,Math.PI);run(m,()=>0,12,()=>{think();if(s.in!==b.id)left++;});ok(!left,'the computer empties its bunker when the enemy is near')}
  // a side with only a bunker left has lost
  {const[m,c]=fresh();put(m,0,'bunker');wreck(m,c,1e9);run(m,()=>m.over,2);ok(m.over?.winner===1,'a bunker keeps a beaten side alive')}
  // ---------- machine gun nest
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
  // a sniper up a tower that falls is gone
  {const[m]=fresh(),w=put(m,0,'tower'),s=man(m,w,'engineer');s.health=spec(s).health/spec(s).men;wreck(m,w,1e6);run(m,()=>0,1);ok(!alive(s),'one man survives a falling tower')}
  return er}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const er=test((...a)=>console.log(...a));er.forEach(e=>console.log('- '+e));console.log(er.length?'FAIL':'ok');process.exit(er.length?1:0)}
