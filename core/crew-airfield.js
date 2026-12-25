// The people who work on an airfield, beside each hangar that has a plane: somebody with two wands waves it in and out, one refuels it, and
// two bring its weapons on a trolley. Only for show: the match knows nothing about them. The viewer and the battle both use this file.
// They are the people of the repair bay (core/mechanics.js) with other work. What each plane carries decides how it is loaded.
// Places are on the plan of core/base-airfield.js: x forward, and z from the middle line of the hangar. Heights are from its floor.
import * as THREE from 'three';
import {Builder} from './builder.js';
import {MAT,PAINT} from './parts.js';
import {R,JOINTS} from './body.js';
import {Poser,soldierClips,CLIPS,FIELD,GUIDE,CRANK} from './soldier.js';
import {jetMissile} from './base.js';
import {FIGHTER,HALL,TOP,hangarZ} from './base-airfield.js';
import {outfit,lighten,TOOLS,Hose,place,round,measure,wrap} from './mechanics.js';
import {steady} from './map/la/lighter.js';
const {steel:STEEL,gunmetal:GUN,rubber:RUB,fitting:DARK,brass:BRASS,olive:OLV,hole:HOLE,tailLight:RED,headLight:WHT}=MAT,{sin,cos,PI,abs,max,min,hypot,sqrt,exp,atan2,floor}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const shade=(m,k,o)=>({...m,c:m.c.map(v=>min(1,v*k)),p:0,...o}),BIG=5;

// ---------- the two kinds of place. out: from the hangar to the spot beside it. A trolley follows these lines with its middle
const SITES={
  // a fighter's shelter is as wide as the plane, so everybody comes out before it rolls in. They wait between two hangars, where no wing passes
  jet:{mid:FIGHTER.mid,wands:[17,8.75],home:[19,8.75],hydrant:[-3.3,-6.75],
    cart:[[-6.5,2.6],[2.5,2.8],[7.4,4.6],[9.6,8.5],[12,8.75]],
    fuel:{start:[-3.6,-3.4],wait:[14.7,8.8],way:[[1.5,-3.2],[7.3,1.5],[10.6,7.5]]},
    toPump:[[10.6,7.5],[7.3,1.5],[1.4,-2.6],[-1.2,-4.4]]},
  // the hall is far wider than its plane at the height of a man, so they stay inside, along the right wall
  hall:{mid:HALL.mid,wands:[21.9,28.2],home:[21.9,28.9],hydrant:[-7.4,17.5],
    cart:[[8,24.4]],
    fuel:{start:[1.2,25.5],wait:[1.2,25.5],way:[]},
    toPump:[[-4,24.4],[-7,21]]}};
// ---------- the four planes. at: where the trolley stands, from the middle of the plane. fuel: [x,y,z] of the filler
const PLANES={
  'f-22-raptor':{site:'jet',cart:'missiles',guide:1,at:[.9,2.72],fuel:[2.9,1.08,-1.325],
    // short-range missiles: up beside the open side bay, then on to its rail
    lifts:[[0,.17],[0,-.17],[1,.17],[1,-.17]].map(([layer,z])=>({x:.6,z,layer,up:1.42,to:1.52,stop:2.25,lane:.17,crew:[.6,3.5,PI/2]}))},
  'su-57':{site:'jet',cart:'missiles',at:[-.1,2.7],fuel:[1.65,1.08,-1.12],
    // the bay opens downward, between the engine and its own door, so the man who guides stands at the tip
    lifts:[[0,.17],[0,-.17],[1,.17],[1,-.17]].map(([layer,z])=>({x:-.62,z,layer,up:1.72,to:2.55,crew:[1.42,2.55,PI]}))},
  'ac-130':{site:'hall',cart:'shells',at:[13.4,-4.9],fuel:[3.1,1.08,2.68],door:[10.03,1.62,-1.75],
    way:[[5.9,24.2],[5.9,21],[8.6,12],[9.4,2],[8.9,-3.6],[7,-4.9]]},
  'tu-95':{site:'hall',cart:'bombs',at:[1.19,0],fuel:[2.75,1.08,6.49],
    way:[[5.6,24.2],[5.2,20.5],[6.2,13],[6.4,6],[5.6,1.4],[2.5,0]],
    lifts:[[2.44,-.42],[2.44,.42],[-.06,.42],[-.06,-.42]].map(([x,z])=>({x,z,layer:0,up:3.42,to:z,winch:3.95,crew:[x,z*2.84,z>0?PI/2:-PI/2]}))}};
export const planes=Object.keys(PLANES);

// ---------- trolleys. Each is drawn round its own middle, long side on x. bar: where the hands push, at both ends
const CARTS={missiles:{L:2.2,W:.72,bar:1.0},shells:{L:1.6,W:.84,bar:1.0},bombs:{L:5.0,W:1.4,bar:1.1}};
const wheel=(b,x,y,z,r,w)=>b.at(x,y,z,0,PI/2,0).lathe([[-w,0],[-w,r*.55],[-w*1.1,r*.62],[-w*1.1,r*.9],[-w*.7,r],[w*.7,r],[w*1.1,r*.9],[w*1.1,r*.62],[w,r*.55],[w,0]],14,RUB,[DARK,DARK,RUB,RUB,RUB,RUB,RUB,DARK,DARK]).pop();
function cart(b,kind,side){const{L,W}=CARTS[kind],mat=shade(PAINT[side].main,1.05),dk=shade(PAINT[side].dark||PAINT[side].main,.8),heavy=kind==='bombs',h=kind==='shells'?.60:heavy?.42:.46,r=heavy?.19:.15;
  for(const x of heavy?[-L/2+.35,-L/6,L/6,L/2-.35]:[-L/2+.26,L/2-.26])for(const s of[-1,1]){wheel(b,x,r,s*(W/2-.07),r,.045);b.box(x,r*2+.03,s*(W/2-.07),.16,.05,.12,.008,DARK);b.box(x,(r*2+h)/2,s*(W/2-.12),.05,h-r*2+.06,.05,.006,dk)}
  for(const s of[-1,1])b.box(0,h,s*(W/2-.05),L,.09,.07,.012,mat);const n=heavy?7:4;for(let i=0;i<n;i++)b.box(-L/2+.05+i*(L-.1)/(n-1),h,0,.07,.07,W-.1,.010,mat);
  // a push bar at each end, on two bent posts
  for(const e of[-1,1]){for(const s of[-1,1])b.tube([[e*(L/2-.03),h,s*(W/2-.12)],[e*(L/2+.10),h+.18,s*(W/2-.12)],[e*(L/2+.13),1.0,s*(W/2-.12)]],.018,mat,7,8);b.bar([e*(L/2+.13),1.0,-.52],[e*(L/2+.13),1.0,.52],.017,DARK,9)}
  if(kind==='shells'){b.box(0,h+.05,0,L-.1,.025,W-.08,.006,DARK);for(const s of[-1,1]){b.bar([-L/2+.06,h+.30,s*(W/2-.03)],[L/2-.06,h+.30,s*(W/2-.03)],.014,mat,7);for(const x of[-L/2+.06,L/2-.06])b.bar([x,h,s*(W/2-.03)],[x,h+.30,s*(W/2-.03)],.014,mat,7)}return}
  // cradles, and the post with the crank at the front end
  if(!heavy)for(const x of[-.75,.75]){for(const y of[.52,.80]){b.box(x,y,0,.07,.045,.56,.008,mat);for(const z of[-.26,-.08,.08,.26])b.box(x,y+.035,z,.05,.05,.03,.005,DARK)}for(const z of[-.27,.27])b.box(x,(h+.80)/2,z,.05,.82-h,.04,.006,mat)}
  if(heavy)for(const x of[-1.25-.55,-1.25+.55,1.25-.55,1.25+.55])for(const z of[-.42,.42])b.prism([[-.24,h+.03],[.24,h+.03],[.24,h+.20],[.12,h+.085],[-.12,h+.085],[-.24,h+.20]].map(([a,y])=>[a,y]),-.03,.03,.006,dk);
  const px=L/2+.02,pz=.42;b.box(px-.05,h,pz-.08,.16,.10,.18,.010,mat);b.box(px,(h+1.10)/2,pz,.09,1.10-h,.09,.012,dk);b.at(px,1.04,pz,0,-PI/2,0).cyl(-.16,.06,.075,DARK,14,.010).pop();b.box(px+.055,.88,pz,.012,.12,.07,.003,shade(BRASS,1.6))}
// the crank itself, round its axle. The hand holds the end that is CRANK_R away
const CRANK_R=.11,crank=b=>{b.bar([0,0,-.02],[CRANK_R,0,-.02],.011,STEEL,7);b.bar([CRANK_R,0,-.03],[CRANK_R,0,.09],.014,shade(RED,1.6),8);b.at(0,0,-.02,0,PI/2,0).cyl(-.03,.02,.022,STEEL,10,.003).pop()};
const LOADS={
  missiles:{n:4,rest:(i,p)=>[p.x,p.layer?.62:.90,p.z],draw(b){const c=shade(WHT,.55,{r:.5});b.at(-1.48,0,0);jetMissile(b,2.96,.064,c,shade(GUN,1.6));b.pop()}},
  bombs:{n:4,draw(b){const c=shade(OLV,1.15);b.lathe([[-1.18,0],[-1.18,.05],[-.55,.19],[-.35,.235],[.55,.235],[.80,.20],[1.0,.12],[1.08,.06],[1.14,.045],[1.16,0]],18,c,[GUN,,,,,,,GUN,GUN]);b.lathe([[.30,.238],[.37,.238]],18,shade(BRASS,1.7));for(let i=0;i<4;i++)b.at(0,0,0,i*PI/2+PI/4,0,0).prism([[-.62,.15],[-.86,.24],[-1.16,.24],[-1.16,.05]],-.007,.007,.003,c).pop();b.lathe([[-1.17,.225],[-1.17,.24],[-.98,.24],[-.98,.225],[-1.17,.225]],18,c);for(const x of[-.18,.18])b.box(x,.245,0,.05,.05,.03,.008,STEEL)}},
  // a howitzer round 0.94 m long: brass case, steel band, olive shell with a fuze. 105 mm across
  shells:{n:12,draw(b){b.at(-.47,0,0).lathe([[0,0],[0,.066],[.018,.066],[.018,.060],[.37,.057],[.375,.0525],[.40,.0535],[.42,.0525],[.70,.0525],[.84,.036],[.90,.022],[.94,.012],[.94,0]],14,BRASS,[BRASS,BRASS,BRASS,BRASS,GUN,shade(BRASS,1.4),OLV,OLV,OLV,GUN,GUN,GUN]).pop()}},
  // steel can with 30 mm rounds, on edge, with a handle on its lid
  cans:{n:6,draw(b){b.box(0,-.165,0,.34,.24,.16,.012,OLV);b.box(0,-.050,0,.35,.03,.17,.008,shade(OLV,.8));for(const x of[-.06,.06])b.bar([x,-.03,0],[x*.9,.0,0],.006,STEEL,6);b.bar([-.06,0,0],[.06,0,0],.009,STEEL,7);b.box(.172,-.10,0,.012,.10,.05,.004,STEEL);b.box(0,-.17,.081,.20,.05,.003,.001,shade(BRASS,1.5))}}};
// where every shell and can lies on its trolley
const SHELLS=[...Array(12).keys()].map(i=>[-.22+(i%2?0:.02),.70+.125*floor(i/4),.05+.135*(i%4===0?0:i%4===1?1:i%4===2?2:3)-.10]),CANS=[...Array(6).keys()].map(i=>[-.55+i*.22,.965,-.27]);
// wands: a black grip in the fist, a long plastic cone that shines a little
const wand=(b,at,to)=>{const p=V(...at),d=V(...to).normalize(),q=k=>p.clone().addScaledVector(d,k).toArray();b.bar(q(-.055),q(.075),.017,DARK,10);b.bar(q(.07),q(.10),.024,DARK,10);b.bar(q(.10),q(.40),.021,shade(RED,3.4,{r:.45}),10);b.bar(q(.40),q(.415),.017,shade(RED,3.8,{r:.45}),10)};
const GR=[-.023,-.10,0],GL=[.286,-.002,0],PALM={Right:V(...GR).applyMatrix4(R).sub(V(...JOINTS.RightHand)),Left:V(...GL).applyMatrix4(R).sub(V(...JOINTS.LeftHand))};
const hydrant=b=>{b.box(0,.02,0,.34,.04,.34,.010,DARK);b.bar([0,.03,0],[0,.92,0],.045,shade(RED,1.5),12);b.bar([0,.86,0],[.0,.86,.16],.036,shade(RED,1.5),10);b.at(0,.86,.17,0,-PI/2,0).cyl(-.02,.05,.055,STEEL,14,.006).pop();b.at(0,.98,0,0,0,PI/2).cyl(-.01,.02,.10,DARK,14,.006).pop();b.bar([0,.90,0],[0,.98,0],.012,STEEL,7)};
const GAS=[0,.86,.24];

// ---------- made once for each side
const shape=f=>{const b=new Builder();f(b);return b.geometry()},gear=new Map();
function kit(side){let k=gear.get(side);if(k)return k;const o=outfit(side),u=o.man(),P=new Poser({...u.poser.J,only:FIELD});
  const clips=[...u.clips,...soldierClips(P)];for(const c of clips)c.tracks=c.tracks.filter(t=>!/^magazine/.test(t.name));
  k={o,clips:Object.fromEntries(clips.map(c=>[c.name,c])),carts:Object.fromEntries(Object.keys(CARTS).map(n=>[n,shape(b=>cart(b,n,side))])),loads:Object.fromEntries(Object.entries(LOADS).map(([n,l])=>[n,shape(l.draw)])),crank:shape(crank),hydrant:shape(hydrant),
    // each lies in the fist a little aslant, as a torch does
    wands:{Right:shape(b=>{b.push(R);wand(b,GR,[.62,.78,0]);b.pop()}),Left:shape(b=>{b.push(R);wand(b,GL,[1,.0,-.25]);b.pop()})}};
  gear.set(side,k);return k}
// one of them and the movements only they have, for tools/joints.mjs and the test
export const crewOf=side=>[outfit(side).man(),FIELD.map(n=>kit(side).clips[n])];

// ---------- how somebody moves: [speed, movement]
const PACE={walk:[1.6,'walk_free'],run:[3.4,'run_free'],tool:[1.5,'stroll'],hug:[1.1,'hug'],cans:[1.05,'cans']};
class Man{constructor(name,x,z,turn=0){Object.assign(this,{name,x,z,turn,v:0,clip:'rest',rate:1,time:null,tool:false,hold:null,shown:true})}
  // one small step of a task. Each task is {type, ...} and says when it is done
  face(to,dt){const d=wrap(to-this.turn);this.turn=abs(d)<.004?to:this.turn+d*(1-exp(-dt*(this.v>.3?7:5)));return abs(d)<.06}
  stand(clip){this.clip=clip;this.rate=1;this.time=null}}
// tasks: walk along points, turn to an angle, do a movement for a while, wait until something is true
const go=(m,pts,how='walk',rest)=>({m,start(){this.P=round([[m.x,m.z],...pts]);this.S=measure(this.P);this.s=0;m.v=0},
  step(dt){const all=this.S.at(-1),left=all-this.s,[pace,clip]=PACE[how];if(left<.012){[m.x,m.z]=this.P.at(-1);m.v=0;m.stand(rest||(how==='tool'?'idle':how==='hug'||how==='cans'?how+'_still':'rest'));return true}
    const b=along(this.P,this.S,min(all,this.s+.22)),way=hypot(b[0]-m.x,b[1]-m.z)<1e-4?m.turn:atan2(-(b[1]-m.z),b[0]-m.x),off=abs(wrap(way-m.turn)),want=min(pace,sqrt(3.2*left)+.12)*(off>1.1?.12:1);
    m.v+=max(-6*dt,min((how==='run'?4:2.6)*dt,want-m.v));this.s=min(all,this.s+m.v*dt);[m.x,m.z]=along(this.P,this.S,this.s);m.face(way,dt);m.clip=clip;m.time=null;m.rate=max(.35,m.v/(CLIPS[clip]?.speed||CLIPS.stroll.speed));return false}});
const along=(P,S,s)=>{let i=1;while(i<S.length-1&&S[i]<s)i++;const t=max(0,min(1,(s-S[i-1])/(S[i]-S[i-1]||1)));return[P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t]};
const turnTo=(m,a,clip)=>({m,start(){m.stand(clip||(m.tool?'idle':'rest'))},step:dt=>m.face(a,dt)});
// clip played once from its start, or a loop for so many seconds. f(k) is called with how far it is, 0 to 1
const play=(m,clip,secs,f)=>({m,start(){m.stand(clip);this.t=0;this.T=secs??CLIPS_T[clip];m.time=CLIPS[clip]?.loop?null:0},step(dt){this.t+=dt;const k=min(1,this.t/this.T);if(m.time!==null)m.time=k;f?.(k);return k>=1}});
const CLIPS_T={pick:2.8,give:2.6,stoop:2.6,heave:2.8};
const until=(m,f,clip)=>({m,start(){if(clip)m.stand(clip)},step:dt=>!!f(dt)});
// runs one script: a generator that gives a task, a list of tasks to do together, or [scripts] in {all}
class Script{constructor(gen){this.g=gen;this.now=null;this.over=false;this.next()}
  next(){const r=this.g.next();if(r.done){this.over=true;this.now=null;return}const v=r.value;this.now=(Array.isArray(v)?v:[v]).filter(Boolean).map(q=>q.next?new Script(q):q);for(const t of this.now)t.start?.()}
  step(dt){if(this.over)return true;this.now=this.now.filter(t=>!t.step(dt));let n=0;while(!this.now?.length&&!this.over&&n++<6)this.next();return this.over}}

// ---------- the people of one hangar
const sq=(k)=>k*k*(3-2*k);
export class Gang{
  constructor(type,slot,tip){const p=this.p=PLANES[type];this.tip=tip;this.type=type;this.slot=slot;this.site=SITES[p.site];this.jet=p.site==='jet';const S=this.site;this.z=slot===BIG?HALL.z:hangarZ(slot);this.t=0;
    this.now={phase:'ready',door:0,left:0,x:S.mid,parked:false,alarm:false};
    this.wands=new Man('wands',...S.home,PI);this.fuel=new Man('fuel',...S.fuel.start);this.a=new Man('a',0,0);this.b=new Man('b',0,0);this.men=[this.wands,this.fuel,this.a,this.b];this.team=[this.fuel,this.a,this.b];
    const C=CARTS[p.cart],[ax,az]=p.at,x=S.mid+ax;this.C=C;this.cart={x:0,z:0,turn:0,s:0};this.spot=[x,az];
    // from the place where it waits to the plane, and the same line back
    this.wait=this.jet?S.cart.at(-1):S.cart[0];this.inWay=this.jet?[...S.cart.slice(0,-1).reverse().slice(0,3),[-3,az+(2.8-az)*.4],[x+2.2,az],[x,az]]:[...p.way.map(q=>q),[x,az]];
    this.lines=null;this.nozzle=null;this.absent=this.jet;this.reset();this.begin()}
  begin(team){this.scripts=[...team?[this.scripts[0]]:[new Script(this.waver())],new Script(this.fueller()),new Script(this.loaders())]}
  // everybody at the start: behind shut doors nobody sees it. out: they stand beside the hangar already
  reset(out=!this.jet){const S=this.site,w=out?this.wait:S.cart[0],c=Object.assign(this.cart,{x:w[0],z:w[1],turn:0}),e=this.jet?-1:1;this.swap=false;
    [this.a,this.b].forEach((m,i)=>{[m.x,m.z]=this.grip(e,i);m.turn=e<0?c.turn:c.turn+PI});for(const m of this.team){m.stand('rest');m.hold=null;m.tool=false;m.v=0}
    const f=out?S.fuel.wait:S.fuel.start;Object.assign(this.fuel,{x:f[0],z:f[1],turn:out||!this.jet?PI/2:0});this.nozzle=null;this.outside=out;this.fill()}
  // where man i stands to push. end: 1 at the front of the trolley, -1 at its back
  // They change sides each time they walk round: who gets there first takes the far corner
  grip(end,i,k=1){const c=this.cart,L=(this.C.L/2+.13+BAR)*end*k,s=(this.swap?!i:i)?SIDE:-SIDE;return[c.x+cos(c.turn)*L+sin(c.turn)*s,c.z-sin(c.turn)*L+cos(c.turn)*s]}
  fill(){const p=this.p;this.loads=p.cart==='shells'?[...SHELLS.map((r,i)=>({kind:'shells',at:'cart',r})),...CANS.map(r=>({kind:'cans',at:'cart',r}))]:p.lifts.map((l,i)=>({kind:p.cart,at:'cart',r:[S0(this,l.x),p.cart==='bombs'?.74:l.layer?.61:.86,p.cart==='bombs'?l.z:l.z],l}))}
  // the plane is on its way in, stands still with some seconds to go, or leaves
  get landing(){return['brake','back','rearm'].includes(this.now.phase)}
  // stand about for a while. When the building is hit, everybody with empty hands runs to the side until it is quiet
  *rest(m,secs,f=()=>false,clip='rest'){let t=0;const here=[m.x,m.z,m.turn];while(t<secs&&!f()){if(this.now.alarm&&!m.hold){const i=m===this.fuel?0:m.x>(m===this.a?this.b:this.a).x?2:1,to=this.jet?[[10.6,8.2,6.9][i],8.75]:[2.6-i*1.2,25.5];
        const way=this.flight(m,to);if(i===1)yield*this.timed(m,.7,'rest');yield go(m,way,'run');yield until(m,()=>!this.now.alarm,'rest');if(i===2)yield*this.timed(m,1.4,'rest');yield go(m,[...way.slice(0,-1).reverse(),here.slice(0,2)]);yield turnTo(m,here[2]);continue}
      yield until(m,dt=>{t+=dt;return t>=secs||f()||this.now.alarm&&!m.hold},clip)}}
  // the way to the side from wherever he works, round the nose of the plane
  flight(m,to){const f=m===this.fuel;if(this.jet)return f?[[-6,-4.2],[1.4,-2.6],[7.3,1.5],[9.8,6.4],to]:[[min(-7,m.x+2.5),3.9],[2,3.9],[7.4,4.9],[8.1,7.6],to];return f?[[-7,20],to]:this.type==='ac-130'?[...m.z<this.cart.z?[[6.2,-6.1]]:[],[9.2,-3.4],[9.6,6],[6,20],to]:[[4.6,1.2],[6.3,6],[5.4,19],to]}

  // waits beside the hangar until f is true. A helicopter that comes down on the spot next to hangar 1 has the place to itself: then they run
  // back beside the shelter, away from its rotor and from every plane, and come again when it has gone
  *standby(m,f,turn){while(!f()){if(this.now.visitor&&m.x>5){const here=[m.x,m.z],i=m===this.by(1)?0:m===this.by(-1)?1:m===this.fuel?2:3;yield*this.timed(m,.1+i*.6,'rest');yield go(m,[[here[0]-.6,10.4],[2,10.4],[-4,14.6],[-9.4+i*1.4,16.6]],'run');yield turnTo(m,PI/4);yield until(m,()=>!this.now.visitor,'rest');yield*this.timed(m,.1+(3-i)*.7,'rest');yield go(m,[[-4,14.6],[2,10.4],[here[0]-.6,10.4],here],'run');yield turnTo(m,turn)}
      yield until(m,()=>f()||this.now.visitor&&m.x>5,'rest')}}

  // ---------- the one with the wands. He faces the plane the whole time
  *waver(){const m=this.wands,S=this.site,n=()=>this.now,at=()=>atan2(-((n().z??0)-m.z),n().x-m.x),see=(f,clip)=>until(m,dt=>{m.face(at(),dt);const c=typeof clip==='function'?clip():clip;if(m.clip!==c)m.stand(c);return f()});
    while(true){
      if(['brake','back'].includes(n().phase)){yield go(m,[S.wands]);yield see(()=>n().phase!=='back'&&n().phase!=='brake',()=>n().phase==='brake'?'rest':n().x-S.mid<2.4?'halt':'beckon');yield*this.timed(m,2.6,'halt');yield go(m,[S.home]);yield turnTo(m,PI)}
      else if(n().phase==='out'||n().phase==='open'&&!n().visitor){yield go(m,[S.wands]);yield see(()=>!['open','out'].includes(n().phase)||n().x>S.wands[0]-4,()=>n().phase==='out'?'beckon':'rest');yield see(()=>!['open','out'].includes(n().phase)||(n().gone=n().x>MIDWAY),'send');yield go(m,[S.home]);yield turnTo(m,PI);yield until(m,()=>!['open','out'].includes(n().phase),'rest')}
      else yield*this.standby(m,()=>['brake','back','out'].includes(n().phase)||n().phase==='open'&&!n().visitor,PI)}}
  *timed(m,secs,clip){let t=0;yield until(m,dt=>(t+=dt)>=secs,clip)}

  // ---------- the one with the fuel. The nozzle locks on to the plane, so he can let go of it
  *fueller(){const m=this.fuel,S=this.site,n=()=>this.now,h=S.hydrant,pump=this.jet?[h[0]+.1,h[1]+.80]:[h[0],h[1]-1.0],at=this.jet?PI/2:-PI/2;
    while(true){yield*this.standby(m,()=>this.landing&&!this.absent,PI/2);
      if(this.jet&&!this.outside){yield until(m,()=>n().door>.62||n().parked);yield go(m,[...S.fuel.way,S.fuel.wait],'run');yield turnTo(m,PI/2)}
      yield until(m,()=>n().parked||!this.landing);if(!n().parked)continue;
      const[stand,face]=this.filler(),to=this.jet?[-7.5,-4.2]:[stand[0]-.3,stand[1]+5],step=this.jet?[stand[0]+.6,stand[1]-1.4]:[stand[0]-.6,stand[1]+1.6];
      yield*this.timed(m,1.6,'rest');yield go(m,[...S.toPump,pump],this.jet?'run':'walk');yield turnTo(m,at);yield*this.timed(m,.9,'rest');m.tool=true;yield*this.timed(m,.6,'idle');yield go(m,[to,stand],'tool');yield turnTo(m,face,'idle');yield*this.timed(m,2,'refuel');
      const last=LEAVE+(this.jet?0:14);while(n().parked&&n().left>last){yield*this.timed(m,14,'refuel');if(n().left<last+6)break;this.nozzle={x:m.x,z:m.z,turn:m.turn};m.tool=false;yield go(m,[step]);yield turnTo(m,face);yield*this.rest(m,16,()=>n().left<last);yield go(m,[stand]);yield turnTo(m,face);m.tool=true;this.nozzle=null;m.stand('refuel')}
      yield*this.timed(m,1.2,'refuel');yield go(m,[to,pump],'tool');yield turnTo(m,at,'idle');yield*this.timed(m,.5,'idle');m.tool=false;yield go(m,[...[...S.toPump].reverse(),S.fuel.wait],this.jet?'run':'walk');yield turnTo(m,PI/2);yield until(m,()=>!this.landing)}}
  // where he stands so that the nozzle meets the filler
  filler(){const[fx,,fz]=this.p.fuel,s=Math.sign(fz),[r,,tz]=this.tip,x=this.site.mid+fx;return[[x+(s<0?tz:-tz),fz+s*r],s<0?-PI/2:PI/2]}

  // ---------- the two with the trolley
  *shove(pts,speed,pull=false){const g=this,c=this.cart,C=this.C,ms=[this.a,this.b],P=round([[c.x,c.z],...pts]),S=measure(P),f=along(P,S,.4),way=atan2(-(f[1]-c.z),f[0]-c.x),e=(abs(wrap(way-c.turn))<PI/2)!==pull?-1:1,look=()=>e<0?c.turn:c.turn+PI,A=c.turn,q=(x,z)=>[c.x+cos(A)*x+sin(A)*z,c.z-sin(A)*x+cos(A)*z];
    // first they walk round to the end they push from. Whoever stands beside the trolley goes along his own side and the other along the other side.
    // When both are at the far end, or there is room on one side only, they go one behind the other, and the first one takes the far corner
    const is=ms.map(m=>[(m.x-c.x)*cos(A)-(m.z-c.z)*sin(A),(m.x-c.x)*sin(A)+(m.z-c.z)*cos(A)]),there=is.every(p=>p[0]*e>C.L/2),beside=is.map(p=>abs(p[0])<=C.L/2+.3&&abs(p[1])>C.W/2?Math.sign(p[1]):0),own=!this.jet&&beside.some(Boolean)?beside.map((s,i)=>s||-beside[1-i]):null,side=this.roomy(),led=ms.find((_,i)=>is[i][0]*e>C.L/2)||ms.find((_,i)=>beside[i]===side)||this.by(side);
    if(own)this.swap=own[0]>0;else if(!there)this.swap=(led===this.b)===side>0;
    yield ms.map((m,i)=>(function*(){if(!there){if(!own&&m!==led)yield*g.timed(m,1.4,'rest');const w=(own?own[i]:side)*(C.W/2+.62);yield go(m,is[i][0]*e>C.L/2?[g.grip(e,i)]:[...beside[i]?[]:[q(-e*(C.L/2+.75),w)],q(e*(C.L/2+.75),w),g.grip(e,i)])}else yield go(m,[g.grip(e,i)]);yield turnTo(m,look())})());
    let s=0,v=0;const all=S.at(-1),hurry=speed>2;yield{step(dt){const left=all-s;v+=max(-1.8*dt,min((hurry?1.8:.8)*dt,min(speed,sqrt(1.8*left)+.06)-v));s=min(all,s+v*dt);const p=along(P,S,s),q0=along(P,S,max(0,s-.55)),q1=along(P,S,min(all,s+.55)),h=atan2(-(q1[1]-q0[1]),q1[0]-q0[0]),done=all-s<.01;
        c.x=p[0];c.z=p[1];c.turn+=wrap(h+(e<0!==pull?0:PI)-c.turn)*(1-exp(-dt*5));c.v=done?0:-v*e;ms.forEach((m,i)=>{[m.x,m.z]=g.grip(e,i);m.turn=look();m.v=done?0:v;m.clip=done?'rest':pull?'pull':'push';m.time=null;m.rate=max(.3,v/CLIPS[pull?'pull':'push'].speed)});return done}}}
  // which side of the trolley has room to walk past it, from its own middle
  // the one of the two on the right side of the plane's trolley (+1) or on its left
  by(s){return(s>0)!==!!this.swap?this.b:this.a}
  roomy(){const c=this.cart,away=this.jet?(c.z>7?-1:1):c.z>15?-1:this.type==='ac-130'?-1:1;return away*(cos(c.turn)>=0?1:-1)}
  *loaders(){const n=()=>this.now,{a,b}=this,S=this.site,P=this.p,heavy=P.cart==='bombs',late=()=>n().left<LEAVE+this.far()||!n().parked;
    while(true){yield[a,b].map(m=>this.standby(m,()=>this.landing&&!this.absent,this.cart.turn));
      if(this.jet&&!this.outside){yield until(a,()=>n().door>.25||n().parked);yield*this.shove(S.cart.slice(1),2.7);this.outside=true}
      yield until(a,()=>n().parked||!this.landing);if(!n().parked)continue;
      yield*this.timed(a,2.4,'rest');yield*this.shove(this.inWay,heavy?1.15:1.5);
      if(P.lifts)yield*this.lift();else yield[this.carry(this.by(-1),'cans'),this.carry(this.by(1),'shells')];
      yield[this.rest(a,999,late),this.rest(b,999,late)];// beside a jet there is no room behind the trolley, so they draw it clear of the wing first
      if(this.jet)yield*this.shove([[-6.6,this.cart.z]],.9,true);yield*this.shove([...this.inWay.slice(0,-1).reverse(),this.wait].filter(q=>!this.jet||q[0]>-4),heavy?1.3:1.7);yield until(a,()=>!this.landing)}}
  far(){return this.jet?12:34}
  // one turns the crank, the other keeps a hand on the load while it rises
  *lift(){const n=()=>this.now,{p,cart:c,C}=this,b=this.by(p.guide||-1),a=b===this.a?this.b:this.a,X=this.site.mid,heavy=p.cart==='bombs',end=c.x+C.L/2,list=this.loads.filter(l=>l.at==='cart').sort((q,r)=>r.r[1]-q.r[1]);
    // he faces the trolley, so his right hand is on the side of the smaller z
    yield[(function*(g){yield*g.timed(a,p.guide?2.2:.2,'rest');yield go(a,[[end+.02+CRANK[0],c.z+.42+CRANK[2]]]);yield turnTo(a,PI)})(this),(function*(){const L=list[0]?.l;if(L)yield go(b,p.guide?[[end+.7,c.z+1.15],[X+L.crew[0],L.crew[1]]]:[[end+1.0,b.z]])})()];
    for(let i=0;i<list.length;i++){const l=list[i],L=l.l,to=[X+L.crew[0],L.crew[1]],T=(L.up-l.r[1])/(heavy?.14:.065),slide=L.stop!==undefined;if(n().left<LEAVE+this.far()+T+6||!n().parked)break;
      const way=heavy&&abs(b.z-to[1])>.5&&abs(b.x-to[0])>1||heavy&&abs(b.z-to[1])>1.6?[[end+2.1,b.z*1.25],[end+2.1,to[1]*1.25]]:[];yield[go(b,[...way,to]),turnTo(a,PI)];yield turnTo(b,L.crew[2]);const y0=l.r[1],z0=c.z+l.r[2];Object.assign(l,{at:'lift',x:X+L.x,y:y0,z:z0});
      if(L.winch){this.lines={x:l.x,z:z0,top:L.winch,k:0};yield[until(b,dt=>(this.lines.k=min(1,this.lines.k+dt/2.2))>=1,'rest'),this.timed(a,2.2,'rest')]}
      let t=-.8;yield until(a,dt=>{t+=dt;const k=max(0,min(1,t/T));l.y=y0+(L.up-y0)*k;const z1=slide?c.z+L.lane:L.to;l.z=z0+(z1-z0)*sq(min(1,k*1.4));if(slide)l.z+=(L.to-z1)*sq(max(0,min(1,(t-T)/2.6)));const turns=k<1&&t>0?'crank':'rest',held=l.y<GUIDE[1]+.05&&(!slide||l.z>L.stop-.05)&&t<T+(slide?1.6:0)?'guide':'rest';
        if(a.clip!==turns)a.stand(turns);if(b.clip!==held)b.stand(held);if(held==='guide')b.time=max(0,min(1,(l.y-GUIDE[0])/(GUIDE[1]-GUIDE[0])));return t>=T+(slide?2.7:.2)});
      l.at='gone';this.lines=null;a.stand('rest');b.stand('rest');const more=list.length-1-i,gap=more?max(6,min(70,(n().left-LEAVE-this.far())/more-T-15)):3;yield[this.rest(a,gap,()=>!n().parked),this.rest(b,gap,()=>!n().parked)]}}
  // shells one at a time in both arms, cans two at a time, from the trolley to the door
  *carry(m,kind){const n=()=>this.now,X=this.site.mid,c=this.cart,right=kind==='shells',[dx,,dz]=this.p.door,s=right?1:-1,pick=[c.x+(right?-.20:0),c.z+(right?.05:-.27)+s*(right?.60:.40)],face=right?PI/2:-PI/2,spot=right?[X+dx+.98,-2.72]:[X+dx-.98,-2.72],look=atan2(-(dz-spot[1]),X+dx-spot[0]);
    const to=right?[[c.x-1.25,c.z+1.05],spot]:[[c.x-1.3,c.z-1.0],[X+dx-.6,c.z+.2],spot],home=[...to.slice(0,-1).reverse(),pick];let trips=0;
    yield go(m,right?[[c.x+1.5,c.z+1.0],pick]:[[c.x+1.5,c.z-1.0],pick]);
    while(n().parked&&n().left>LEAVE+this.far()+24){const what=this.loads.filter(l=>l.kind==='cans'&&l.at==='cart').length&&!right?'cans':'shells',top=this.loads.filter(l=>l.kind===what&&l.at==='cart').sort((q,r)=>r.r[1]-q.r[1]||s*(r.r[2]-q.r[2])),take=what==='cans'?top.slice(0,2):top.slice(0,1);if(!take.length)break;
      // the second man takes shells too when the cans are gone, from his own side
      yield turnTo(m,face);const cans=what==='cans',y=take[0].r[1];
      yield play(m,cans?'stoop':'pick',null,k=>{if(k>=.44&&take[0].at==='cart'){take.forEach((l,i)=>{l.at='hand';l.m=m;l.i=i;l.k=0});m.hold=take}if(m.hold)for(const l of take)l.k=min(1,(k-.44)/.16)});m.stand(cans?'cans_still':'hug_still');
      yield go(m,to,cans?'cans':'hug');yield turnTo(m,look,cans?'cans_still':'hug_still');
      yield play(m,cans?'heave':'give',null,k=>{if(k>.56&&m.hold){for(const l of take){l.at='in';l.t=0}m.hold=null}});
      m.stand('rest');yield go(m,home);trips++;yield*this.rest(m,trips%3?4:20,()=>!n().parked)}}

  // dt seconds of it all, without drawing. now: what the plane does
  step(dt,now){const n=Object.assign(this.now,now);this.t+=dt;
    // a fighter's crew comes with the plane: when the doors open for one that has landed, they are in there with a full trolley
    if(this.jet&&this.absent&&this.landing){this.absent=false;this.reset(false);this.begin(true)}
    // while the plane is away, or behind shut doors, the trolley is loaded again
    if(this.loads.some(l=>l.at!=='cart')&&(this.jet?this.outside&&n.phase==='air':n.door<=.02&&!this.landing))this.fill();
    for(const s of this.scripts)s.step(dt);for(const l of this.loads)if(l.at==='in'&&(l.t+=dt/1.1)>=1)l.at='gone'}
  // the camera comes to a hangar where something is going on already: everybody is where he would be by now. since: seconds the plane has stood there
  arrive(now,since=0){Object.assign(this.now,now);if(!this.landing||now.phase==='brake'&&now.door<.3)return;this.absent=false;this.reset(true);this.begin();const total=now.left+since;for(let t=0;t<since;t+=.1)this.step(.1,{...now,left:total-t,alarm:false})}
  // is anybody of the team there to be seen
  get seen(){return!this.absent&&(this.jet||this.now.door>.02)}
}
const BAR=.47,SIDE=.36,LEAVE=30,MIDWAY=37,S0=(g,x)=>x-g.p.at[0];

// ---------- drawing them
const STILL={hug_still:['pick',1],cans_still:['stoop',1]},Mx=new THREE.Matrix4(),Px=V(),Qx=new THREE.Quaternion(),Sx=V(1,1,1),Yx=V(0,1,0),NONE=new THREE.Matrix4().makeScale(0,0,0),FEET=.012;
class Look{
  constructor(k,g,light){this.k=k;this.g=g;this.light=light;this.level=-1;const o=k.o,G=this.group=new THREE.Group();G.name='ground_crew';G.position.set(0,TOP,g.z);const mesh=(q,n,to=G)=>{const m=new THREE.Mesh(q,o.mat);m.name=n;m.castShadow=m.receiveShadow=true;to.add(m);return m};
    this.men=g.men.map((m,i)=>{const u=o.man(),bone=n=>u.root.getObjectByName(n),full=[];u.weapon.children.slice().forEach(c=>u.weapon.remove(c));u.root.traverse(q=>{if(q.isMesh)full.push(q)});let thin=null;
      if(light){for(const q of full)q.removeFromParent();const s=full.find(q=>q.isSkinnedMesh);thin=new THREE.SkinnedMesh(o.light[0].body,o.mat);thin.castShadow=thin.receiveShadow=true;thin.frustumCulled=false;thin.bind(s.skeleton,new THREE.Matrix4());u.root.add(thin)}
      const hang=(q,n,at)=>{const w=mesh(q,'tool',bone(n));w.position.set(...JOINTS[at||n]).negate();return w},tools=m===g.wands?[hang(k.wands.Right,'RightHand'),hang(k.wands.Left,'LeftHand')]:m===g.fuel?[hang(o.tools.refuel,'Weapon','RightHand')]:[];
      G.add(u.root);return{m,u,thin,tools,mx:new THREE.AnimationMixer(u.root),hands:[bone('RightHand'),bone('LeftHand')],name:'',off:[.1,.45,.7,.25][i]}});
    this.cart=mesh(k.carts[g.p.cart],'trolley');this.crank=g.p.lifts?mesh(k.crank,'crank'):null;this.post=mesh(k.hydrant,'hydrant');const h=g.site.hydrant,s=g.jet?1:-1;this.post.position.set(h[0],0,h[1]);if(s<0)this.post.rotation.y=PI;
    this.gas=V(h[0]+GAS[0]*s,GAS[1],h[1]+GAS[2]*s);this.hose=new Hose(o,.019,()=>.012);G.add(this.hose.m);this.nozzle=mesh(o.tools.refuel,'nozzle');this.nozzle.matrixAutoUpdate=false;
    this.loads=[...new Set(g.loads.map(l=>l.kind))].map(kind=>{const n=LOADS[kind].n,m=new THREE.InstancedMesh(k.loads[kind],o.mat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;G.add(m);return{kind,m}});
    this.hatch=null;this.ropes=g.p.lifts?.[0].winch?new THREE.InstancedMesh(o.hose,o.mat,2):null;if(this.ropes){this.ropes.frustumCulled=false;this.ropes.castShadow=true;G.add(this.ropes)}if(light)steady(o.mat)}
  // the way into an AC-130, when the plane itself is drawn with its door shut: a dark opening over it, and the door hanging down with its steps
  way(h,on,dt){if(!h)return;if(!this.hatch){const D=new THREE.Mesh(h.dark,this.k.o.mat),d=new THREE.Group(),m=new THREE.Mesh(h.door,h.mat);d.position.copy(h.at);m.position.copy(h.at).negate();m.castShadow=m.receiveShadow=true;d.add(m);const G=this.hatch=new THREE.Group();G.add(D,d);G.position.set(this.g.site.mid,.02,0);G.userData={d,k:0};this.group.add(G)}
    const q=this.hatch.userData;q.k=max(0,min(1,q.k+(this.g.now.parked&&this.g.now.left>HATCH?dt:-dt)/3));this.hatch.visible=on&&q.k>0;q.d.rotation.x=-112*PI/180*q.k}
  detail(level){if(!this.light||level===this.level)return;this.level=level;const L=this.k.o.light[level];for(const q of this.men){q.thin.geometry=L.body;if(q.m===this.g.fuel)q.tools[0].geometry=L.tools.refuel}this.nozzle.geometry=L.tools.refuel}
  clip(q,dt){const m=q.m;let name=m.clip,time=m.time;if(STILL[name])[name,time]=STILL[name];
    if(q.name!==name){const n=q.mx.clipAction(this.k.clips[name]).reset(),walks=/^(stroll|walk_free|run_free)$/;n.time=walks.test(name)&&walks.test(q.name)?q.cur.time/q.cur.getClip().duration*this.k.clips[name].duration:time===null?q.off*this.k.clips[name].duration:0;n.play();if(q.cur)q.cur.crossFadeTo(n,.28);q.cur=n;q.name=name}
    q.cur.timeScale=time===null?m.rate:0;if(time!==null)q.cur.time=min(.9999,time)*q.cur.getClip().duration;q.mx.update(dt)}
  // the middle of a palm, on the plan of the hangar
  palm(q,i,out){return this.group.worldToLocal(out.copy(i?PALM.Left:PALM.Right).applyMatrix4(q.hands[i].matrixWorld))}
  put(m,i,x,y,z,yaw,on=true){m.setMatrixAt(i,on?Mx.compose(Px.set(x,y,z),Qx.setFromAxisAngle(Yx,yaw),Sx.set(1,1,1)):NONE)}
  update(dt){const g=this.g,seen=g.seen,c=g.cart;
    for(const q of this.men){const m=q.m,r=q.u.root,on=m===g.wands||seen;r.visible=on;if(!on)continue;r.position.set(m.x,FEET,m.z);r.rotation.y=m.turn;if(m===g.fuel)q.tools[0].visible=m.tool;this.clip(q,dt);r.updateMatrixWorld(true)}
    for(const o of[this.cart,this.crank,this.post,...this.loads.map(l=>l.m)])if(o)o.visible=seen;this.hose.m.visible=this.nozzle.visible=false;if(this.ropes)this.ropes.visible=!!g.lines&&seen;if(!seen)return;
    this.cart.position.set(c.x,0,c.z);this.cart.rotation.y=c.turn;
    if(this.crank){const q=this.men.find(q=>q.name==='crank'),a=q?PI+q.cur.time/q.cur.getClip().duration*2*PI:this.angle??2.2;this.angle=a;const l=g.C.L/2+.02,s=.42;this.crank.position.set(c.x+cos(c.turn)*l+sin(c.turn)*s,CRANK[1],c.z-sin(c.turn)*l+cos(c.turn)*s);this.crank.rotation.set(0,c.turn,a)}
    // what they carry goes where their hands are
    const A=V(),B=V();for(const{kind,m}of this.loads){let i=0;for(const l of g.loads){if(l.kind!==kind)continue;const j=i++,r=l.r,cx=c.x+cos(c.turn)*r[0]+sin(c.turn)*r[2],cz=c.z-sin(c.turn)*r[0]+cos(c.turn)*r[2];
        if(l.at==='cart')this.put(m,j,cx,r[1],cz,c.turn);else if(l.at==='lift')this.put(m,j,l.x,l.y,l.z,0);else if(l.at==='hand'){const q=this.men.find(q=>q.m===l.m),can=kind==='cans',t=l.m.turn;this.palm(q,can?l.i:0,A);if(!can){this.palm(q,1,B);A.lerp(B,.5);A.y+=.078}const k=sq(l.k);A.set(cx+(A.x-cx)*k,r[1]+(A.y-r[1])*k,cz+(A.z-cz)*k);const yaw=can?t:t-PI/2;this.put(m,j,A.x,A.y,A.z,c.turn+wrap(yaw-c.turn)*k);l.from=[A.x,A.y,A.z,yaw]}
        else if(l.at==='in'&&l.from){const k=sq(l.t),d=g.p.door,X=g.site.mid+d[0],f=l.from,y=d[1]+(kind==='cans'?.02+.0:0),w=min(1,k*2),e=max(0,k*2-1);this.put(m,j,f[0]+(X-f[0])*w,f[1]+(y-f[1])*w,f[2]+(d[2]-f[2])*w+e*.9,f[3]+wrap(-PI/2-f[3])*w)}
        else this.put(m,j,0,0,0,0,false)}m.instanceMatrix.needsUpdate=true}
    if(g.lines){const L=g.lines,l=g.loads.find(l=>l.at==='lift'),y=l?l.y+.25:L.top,to=l?y:0;for(const i of[0,1]){const x=L.x+(i?.18:-.18),lo=L.top-(L.top-y)*L.k,h=max(.02,L.top-lo);this.ropes.setMatrixAt(i,Mx.compose(Px.set(x,lo+h/2,L.z),Qx.setFromAxisAngle(V(0,0,1),PI/2),V(h,.009,.009)))}this.ropes.instanceMatrix.needsUpdate=true}
    // the hose follows the nozzle, in the man's hands or locked on to the plane
    const q=this.men[1],m=g.fuel;if(m.tool||g.nozzle){const w=q.u.root.getObjectByName('Weapon');if(m.tool){this.held=Mx.copy(this.group.matrixWorld).invert().multiply(w.matrixWorld).clone().multiply(new THREE.Matrix4().makeTranslation(...JOINTS.RightHand.map(v=>-v)))}
      else if(!this.held)this.held=this.guess(g.nozzle);this.nozzle.visible=!m.tool;this.nozzle.matrix.copy(this.held);const t=m.tool?m:g.nozzle,b=V(...TOOLS.refuel.tail).applyMatrix4(R).applyMatrix4(this.held),a=this.gas,s=g.jet?1:-1,side=(r,y,k)=>V(b.x+sin(t.turn)*r-cos(t.turn)*k,y,b.z+cos(t.turn)*r+sin(t.turn)*k),n=V(a.x,.02,a.z+s*.42),d=side(.34,.02,.14),mid=n.clone().lerp(d,.5),l=n.distanceTo(d),bow=max(.25,min(.9,l*.12));mid.x+=bow;
      this.hose.lay([a,V(a.x,a.y-.10,a.z+s*.14),V(n.x,.30,n.z-s*.05),n,mid,d,side(.25,b.y/2,.10),side(.07,b.y-.10,.05),b]);this.hose.m.visible=true}}
  // the nozzle where it would be, when nobody has seen him put it there
  guess(at){const u=this.men[1].u,mx=new THREE.AnimationMixer(u.root),keep=[u.root.position.clone(),u.root.rotation.y];this.men[1].mx.stopAllAction();mx.clipAction(this.k.clips.refuel).play();mx.setTime(1);u.root.position.set(at.x,FEET,at.z);u.root.rotation.y=at.turn;u.root.updateMatrixWorld(true);const m=this.group.matrixWorld.clone().invert().multiply(u.root.getObjectByName('Weapon').matrixWorld).multiply(new THREE.Matrix4().makeTranslation(...JOINTS.RightHand.map(v=>-v)));mx.stopAllAction();u.root.position.copy(keep[0]);u.root.rotation.y=keep[1];this.men[1].name='';this.men[1].cur=null;return m}
  free(){this.hose.m.dispose();this.ropes?.dispose();for(const l of this.loads)l.m.dispose();for(const q of this.men){q.mx.stopAllAction();q.u.root.traverse(o=>o.skeleton?.dispose())}}}

// the crews of one airfield. plan: its own directions, as the group it is put in. light: thin bodies for the battle
export class FieldCrew{
  constructor(side,{light=false}={}){this.k=kit(side);if(light&&!this.k.o.light.length)lighten(this.k.o,LIGHT);this.light=light;this.group=new THREE.Group();this.group.name='ground_crews';this.at=new Map()}
  // list: [{slot, type, now, since, level}] the hangars to draw, as Gang.step and Gang.arrive want them. Returns true while anything has to be drawn again
  update(dt,list){const seen=new Set();let busy=false;for(const e of list){const key=e.slot+e.type;seen.add(key);let L=this.at.get(key);if(!L){const g=new Gang(e.type,e.slot,this.k.o.tips.refuel);g.arrive(e.now,e.since);L=new Look(this.k,g,this.light);this.group.add(L.group);L.group.updateMatrixWorld(true);this.at.set(key,L)}
      L.detail(e.level||0);L.g.step(dt,e.now);L.way(e.hatch,!e.whole,dt);L.group.updateWorldMatrix(true,false);L.update(dt);busy=true}
    for(const[key,L]of this.at)if(!seen.has(key)){this.group.remove(L.group);L.free();this.at.delete(key)}return busy}
  free(){for(const L of this.at.values())L.free();this.at.clear()}}
export const LIGHT=[4200,700];
// made before the first plane comes, so that nothing stops then
export const prepare=(side,most=LIGHT)=>lighten(kit(side).o,most);
// seconds before the end when the doors and bays of a plane shut again
export const HATCH=40;
// the crew door of an AC-130 as shapes on their own: see way() above. u: the plane, just built
export function hatch(u){const n=u.root.getObjectByName('crew_door'),m=n.children[0],door=m.geometry,dark=door.clone(),N=dark.attributes.normal,P=dark.attributes.position,C=dark.attributes.color.clone(),A=dark.attributes.aP.clone();
  // only its outer face, a finger's width in front of the real one
  const keep=[],I=door.index;for(let i=0,c=(I||P).count;i<c;i+=3){const t=[0,1,2].map(k=>I?I.getX(i+k):i+k);if(t.every(k=>N.getZ(k)<-.3))keep.push(...t)}dark.setIndex(keep);const Q=new THREE.BufferAttribute(P.array.slice(),3);for(let i=0;i<Q.count;i++){Q.setZ(i,Q.getZ(i)-.018);C.setXYZ(i,.012,.012,.013);A.setXYZW(i,0,1,0,0)}dark.setAttribute('position',Q);dark.setAttribute('color',C);dark.setAttribute('aP',A);
  return{door,dark,mat:m.material,at:n.position.clone()}}

// ---------- the unit viewer: a plane of the same side rolls in tail first, is loaded and fuelled, and is waved out again
// sight: where the camera goes to see them at work. at: [x, z from the middle of the hangar], how near, which way round and how steep
const JET={at:[5,3.2],close:27,yaw:.62,pitch:.12,look:1.6};
export const VISITS={usa:{'Rearming a jet':['f-22-raptor',1,JET],'Rearming the AC-130':['ac-130',BIG,{at:[3,-3.4],close:15,yaw:1.15,pitch:.07,look:1.9}]},
  russia:{'Rearming a jet':['su-57',1,JET],'Rearming the Tu-95':['tu-95',BIG,{at:[-5,.4],close:11,yaw:.85,pitch:.03,look:2}]}};
export async function visit(tk,meta,name){const[id,slot]=VISITS[meta.faction][name],{UNITS}=await import('../assets/index.js'),{setMoving}=await import('./jet.js'),{RUNWAY}=await import('./base-airfield.js'),v=(await UNITS[id]()).build(),big=slot===BIG,z=big?HALL.z:hangarZ(slot),mid=big?HALL.mid:FIGHTER.mid,r=big?14:9,crew=new FieldCrew(meta.faction);
  tk.root.add(v.root,crew.group);for(const q of v.rotors||[])q.node.visible=true;
  // straight out of the hangar, round on to the runway and away along it
  const P=[[mid,0],[RUNWAY.mid-r,0]];for(let i=1;i<=12;i++){const a=i/12*PI/2;P.push([RUNWAY.mid-r+sin(a)*r,-(r-cos(a)*r)])}P.push([RUNWAY.mid,-r-34]);const S=measure(P),all=S.at(-1),STAY=big?250:190;
  let d=all,sp=0,phase='air',left=0,since=0,wait=0,spun=0,open=0,on=false;
  return{name,crew,doors:'Doors open',get out(){return on||phase!=='air'},
    // on: this visit is chosen. doors: how far the doors are open. True while anything moves
    step(dt,chosen,doors){on=chosen;const go=(to,most)=>{const gap=to-d;sp=min(sp+(most>5?2:1.4)*dt,most,sqrt(1.4*abs(gap))+.05);d+=Math.sign(gap)*min(abs(gap),sp*dt);return abs(to-d)<.01};
      if(phase==='air'){if(on&&(wait-=dt)<=0){phase='brake';wait=1.4}}
      else if(phase==='brake'){if((wait-=dt)<=0){phase='back';sp=0}}
      else if(phase==='back'){if(go(0,4.6)){phase='rearm';left=STAY;since=0}}
      else if(phase==='rearm'){left-=dt;since+=dt;if(!on)left=min(left,big?80:44);if(left<=0){phase='open';wait=1.5;sp=0}}
      else if(phase==='open'){if((wait-=dt)<=0)phase='out'}
      else if(phase==='out'){if(go(all,big?6:8)){phase='air';wait=5}}
      const p=along(P,S,d),q=along(P,S,min(all,d+.6)),o=along(P,S,max(0,d-.6));v.root.visible=phase!=='air'&&d<all-.05;v.root.position.set(p[0],TOP+.02,z+p[1]);v.root.rotation.y=atan2(-(q[1]-o[1]),q[0]-o[0]);
      open=max(0,min(1,open+(phase==='rearm'&&left>HATCH?dt:-dt)/2.5));setMoving(v.moving,{bays:open,doors:open});
      if(v.rotors?.length&&phase!=='rearm'){spun+=dt*14;for(const q of v.rotors)q.node.rotation[q.axis]=(q.rest||0)+spun*Math.sign(q.speed)}
      v.root.updateMatrixWorld(true);crew.update(dt,[{slot,type:id,since,now:{phase:phase,door:doors,left,x:p[0],z:p[1],parked:phase==='rearm',alarm:false}}]);return phase!=='air'||on},
    free(){tk.root.remove(v.root,crew.group);crew.free()}}}
