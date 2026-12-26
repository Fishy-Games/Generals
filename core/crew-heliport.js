// The people who work at a heliport: three for each pad. While a helicopter stands there to rearm, two push a trolley of rockets out of the
// shelter and load the pod under its right wing, and one brings the fuel hose. Only for show: the match knows nothing about them. The viewer
// and the battle both use this file. The people, their tools and the hose come from core/mechanics.js, their movements from core/soldier.js.
// What a heliport tells them is its `crew`, in its own plan (x forward, z right, metres). See PadCrew below.
import * as THREE from 'three';
import {Builder} from './builder.js';
import {MAT,PAINT} from './parts.js';
import {R,JOINTS} from './body.js';
import {CLIPS,soldierClips,NOSE,PUSH,RACK,LEVEL} from './soldier.js';
import {outfit,TOOLS,feel,Hose,place,round,measure,wrap,mesh,shade} from './mechanics.js';
import * as K from './base.js';
import {PAD} from './base-heliport.js';
import {steady} from './map/la/lighter.js';
const {steel:STEEL,rubber:RUB,fitting:DARK,olive:OLV}=MAT,{sin,cos,PI,abs,max,min,hypot,exp,atan2,sign,sqrt}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);

// what has to be known about each helicopter, in its own plan. nose: where the tip of a loaded rocket is, in the middle of the right pod.
// mouth: x of the front of the pod. fill: x of the place on its right side where the fuel goes in. hub: x of the main rotor, and its radius.
// A helicopter that isn't here gets no crew
export const CRAFT={
  'ah-64-apache':{nose:[2.05,1.165,2.22],mouth:1.99,fill:-.5,hub:1.35,rotor:7.32},
  'ka-52':{nose:[2.10,1.02,1.62],mouth:2.03,fill:-2.3,hub:1.4,rotor:7.25}};
const OF={usa:'ah-64-apache',russia:'ka-52'},LONG=1.4,LOAD=6;   // a rocket is 1.4 m long, and the trolley carries six
const FRONT=.72,REAR=-.95,ARM=.60,WIDE=.40;                     // the trolley: x of the bars at both ends, how far behind a bar a man stands, and how far from its middle
const PARK=[3.2,4.6],NOSES=1.02;                                // where the trolley is left, from the middle of the pad, and x of the rocket tips on it
const lane=i=>(i%2?-1:1)*(.325-.13*(i>>1));                     // the outer rockets go first, so that the way to the bar is free on the way home
const RUSH=1.5,EDGE=3.6;                                        // how much faster they are in a hurry, and how far from the tips of the blades they wait while it lands

// ---------- the trolley and its rockets
const wheel=b=>K.wheel(b,.19,.10);
const trolley=(mat,dark)=>b=>{const Y=.42;for(const s of[-1,1]){b.box(-.12,Y,s*.36,1.60,.07,.06,.010,dark);for(const x of[-.62,.40])b.box(x,.29,s*.36,.10,.22,.05,.008,dark)}
  for(const x of[-.88,-.12,.64])b.box(x,Y,0,.06,.06,.74,.008,dark);b.box(-.12,Y+.045,0,1.56,.02,.74,.004,mat);for(const x of[-.62,.40])b.bar([x,.19,-.40],[x,.19,.40],.020,STEEL,8);
  // two open racks with a rubber bed for each rocket, braced along the sides
  for(const x of[-.10,.46]){for(const s of[-1,1])b.box(x,.71,s*.40,.05,.54,.04,.006,mat);b.box(x,.94,0,.06,.05,.84,.008,mat);for(let i=0;i<LOAD;i++)for(const s of[-1,1])b.box(x,.975,lane(i)+s*.042,.05,.05,.016,.004,RUB)}
  for(const s of[-1,1]){b.bar([-.10,.50,s*.40],[.46,.92,s*.40],.012,STEEL,6);b.bar([-.10,.62,s*.40],[-.60,.47,s*.36],.012,STEEL,6)}
  // a bar to push at each end
  for(const[x,d]of[[FRONT,1],[REAR,-1]]){for(const s of[-1,1])b.tube([[x-d*.10,Y,s*.37],[x-d*.04,.66,s*.40],[x-d*.01,.90,s*.42],[x,.955,s*.42]],.016,mat,8,12);b.bar([x,.96,-.62],[x,.96,.62],.0165,STEEL,12);for(const s of[-1,1])for(const q of[.21,.59])b.bar([x,.96,s*(q-.07)],[x,.96,s*(q+.07)],.0185,RUB,10)}
  // long box, a tin and a pair of wheel blocks on the deck
  b.at(-.10,Y+.05,.12);K.longCrate(b,1.20,.20,.34,OLV);b.pop();b.box(-.66,Y+.16,-.20,.30,.22,.20,.012,shade(OLV,.8));b.box(-.66,Y+.28,-.20,.03,.02,.14,.004,DARK);for(const x of[-.20,.10])b.box(x,Y+.11,-.24,.22,.12,.16,.02,K.AMBER)};
// nose at x 0, tail towards -x. The paint reads the height above the ground, so those on the trolley are drawn at the height where they lie
const rocket=(b,y=0)=>{b.at(-LONG/2,y,0);K.missile(b,LONG,.0355,.062,shade(OLV,1.15),{nose:DARK});b.pop()};
const made=new Map(),NEED=['cart_push','duck','duck_tool','carry','lift','lower','feed','shove'],shape=f=>{const b=new Builder();f(b);return b.geometry()};
// everything a side needs, made once
export function kit(side){let o=made.get(side);if(o)return o;const base=outfit(side),u=base.man(),craft=CRAFT[OF[side]],P=Object.create(u.poser),paint=PAINT[side],flat=m=>({...m,p:0});
  // the tube is at another height on each helicopter, so each side has its own movements for loading
  P.J={...u.poser.J,only:NEED,tube:craft.nose[1]};const clips=[...u.clips,...soldierClips(P)];for(const c of clips)c.tracks=c.tracks.filter(t=>!/^magazine/.test(t.name));
  o={base,side,craft,clips,trolley:shape(trolley(flat(shade(paint.main,1.05)),flat(paint.dark))),wheel:shape(wheel),rocket:shape(b=>rocket(b,RACK)),
    hand:shape(b=>{b.push(R);b.at(-NOSE,0,0,0,PI,0);rocket(b);b.pop().pop()})};made.set(side,o);return o}

// ---------- the ways they walk
const near=(P,S,[x,z])=>{let q=0,d=1e9;P.forEach((p,i)=>{const e=hypot(p[0]-x,p[1]-z);if(e<d-1e-6){d=e;q=S[i]}});return q};
const pointOn=(P,S,s)=>{if(s<=0||s>=S.at(-1)){const[a,b]=s<=0?[P[0],P[1]]:[P.at(-2),P.at(-1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,k=s<=0?s:s-S.at(-1),o=s<=0?a:b;return[o[0]+(b[0]-a[0])/l*k,o[1]+(b[1]-a[1])/l*k]}
  let i=1;while(i<S.length-1&&S[i]<s)i++;const t=(s-S[i-1])/(S[i]-S[i-1]||1);return[P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t]};
const facing=(dx,dz)=>atan2(-dz,dx),way=P=>{P=round(P);return{P,S:measure(P)}};
const rel=([x,z])=>[x+PAD[0],z+PAD[1]];
/* A heliport's crew:
   floor   height of the ground, and pad: {y, box:[x0,x1,z0,z1]} where it is higher
   out     the way of the trolley from inside the shelter to the pad, [[x,z],...]. It ends in front of the right wing by itself
   wait    [x,z] inside, where the one with the hose stands
   pump    {out:[[x,z],...] his way there, stand:[x,z], face: angle, hose:[x,y,z] where the hose leaves it}
   play    the name in the viewer's menu, close, look, mid, turn: where the viewer's camera goes */
export class PadCrew{
  constructor(plan,side,{light=false}={}){this.plan=plan;this.k=kit(side);const o=this.o=this.k.base,{craft}=this.k;this.light=light;this.level=-1;this.group=new THREE.Group();this.group.name='ground crew';this.busy=false;this.skin=null;
    const hang=(u,m,n)=>{m.position.set(...JOINTS[n==='Weapon'?'RightHand':n]).negate();u.root.getObjectByName(n).add(m);return m};
    this.men=['one','two','fuel'].map((role,i)=>{const u=o.man();u.weapon.children.slice().forEach(c=>u.weapon.remove(c));const full=[];u.root.traverse(q=>{if(q.isMesh)full.push(q)});
      const tool=hang(u,mesh(role==='fuel'?o.tools.refuel:this.k.hand,o.mat,role==='fuel'?'nozzle':'rocket'),'Weapon');tool.visible=false;let thin=null;
      if(light){for(const m of full)m.removeFromParent();const s=full.find(m=>m.isSkinnedMesh);thin=new THREE.SkinnedMesh(o.light[0].body,o.mat);thin.castShadow=thin.receiveShadow=true;thin.frustumCulled=false;thin.bind(s.skeleton,new THREE.Matrix4());u.root.add(thin)}
      this.group.add(u.root);u.root.visible=false;return{role,i,u,tool,thin,mx:new THREE.AnimationMixer(u.root),off:i*.37,name:'',t:0,rate:1,x:0,z:0,turn:0,v:0,holds:false,lead:1}});
    // the trolley, its four wheels and the rockets on it
    const many=(g,n)=>{const m=new THREE.InstancedMesh(g,o.mat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m};
    const T=this.T={root:new THREE.Group(),wheels:many(this.k.wheel,4),rockets:many(this.k.rocket,LOAD),s:0,v:0,left:LOAD};T.root.add(mesh(this.k.trolley,o.mat,'trolley'),T.wheels,T.rockets);this.group.add(T.root);
    this.hose=new Hose(o,.021,(x,z)=>this.floor(x,z),120);this.group.add(this.hose.m);if(light)steady(o.mat);
    // where everything happens
    const[nx,,nz]=craft.nose,P=PARK;Object.assign(T,way([...plan.out,rel([P[0]-2.6,P[1]+.12]),rel(P)]));T.all=T.S.at(-1);
    this.hub=rel([craft.hub,0]);const clear=craft.rotor+EDGE,far=([x,z],r)=>hypot(x-this.hub[0],z-this.hub[1])>r;
    T.edge=0;while(T.edge<T.all&&far(pointOn(T.P,T.S,T.edge+1.1),clear))T.edge+=.1;T.free=T.all;while(T.free>0&&!far(pointOn(T.P,T.S,T.free+FRONT+ARM+.3),craft.rotor+.9))T.free-=.1;
    // at the rack, in front of the tube, and with the rocket all the way in
    this.rack=i=>rel([P[0]+NOSES+LEVEL[0]+.12-NOSE,P[1]+lane(i)]);this.tube=rel([craft.mouth+.05+LEVEL[0]-NOSE+LONG,nz+LEVEL[2]]);this.home_=rel([nx+LEVEL[0]+PUSH-NOSE,nz+LEVEL[2]]);this.next=rel([6.1,3.3]);
    const p=plan.pump;this.toPump=way([plan.wait,...p.out,p.stand]);this.reset()}
  floor(x,z){const{floor:f,pad:p}=this.plan;if(!p)return f;const[a,b,c,d]=p.box,e=min(x-a,b-x,z-c,d-z),t=max(0,min(1,(e+.12)/.24));return f+(p.y-f)*t}
  reset(){const T=this.T;T.s=T.v=0;T.left=LOAD;T.push=0;this.taken=0;this.spot=null;this.go=false;this.busy=false;this.hoseWay=null;for(const m of this.men){m.job=null;m.holds=false;m.v=0;m.turn=0;m.name='';m.run=1;m.works=m.loads=0}this.cart();for(const m of this.men.slice(0,2))this.behind(m);[this.men[2].x,this.men[2].z]=this.plan.wait}
  // where the trolley is and how it lies: like a cart whose wheels follow the path
  cart(){const T=this.T,a=pointOn(T.P,T.S,T.s-.5),b=pointOn(T.P,T.S,T.s+.5),c=pointOn(T.P,T.S,T.s);T.x=c[0];T.z=c[1];T.turn=facing(b[0]-a[0],b[1]-a[1])}
  onCart(x,z){const T=this.T;return[T.x+x*cos(T.turn)+z*sin(T.turn),T.z-x*sin(T.turn)+z*cos(T.turn)]}
  // the two who push: behind it on the way out, in front of it on the way home
  behind(m,home=this.T.push===2){const s=m.i?-1:1;[m.x,m.z]=home?this.onCart(FRONT+ARM,s*WIDE):this.onCart(REAR-ARM,s*WIDE);m.turn=this.T.turn+(home?PI:0)}

  // ---------- what each of them does, step by step. Every yield is one picture
  *walk(m,P,{tool=null,pace=1.6,stop=0,end=null}={}){const{craft}=this.k,w=way(P),all=w.S.at(-1);let s=0;m.v=0;while(all-s>.012){const dt=yield,h=pointOn(w.P,w.S,s+.22),q=pointOn(w.P,w.S,s),want=facing(h[0]-q[0],h[1]-q[1]),off=abs(wrap(want-m.turn)),under=hypot(m.x-this.hub[0],m.z-this.hub[1])<craft.rotor+.9;
      const run=this.rush&&!under&&!tool&&this.runs,V=(run?3:pace*(this.rush?RUSH*.85:1)),to=min(V,sqrt(3.4*(all-s))+.12)*(off>.9?.06:off>.45?.5:1);m.v+=max(-4.5*dt,min((run?4:2.8)*dt,to-m.v));s=min(all,s+m.v*dt);[m.x,m.z]=pointOn(w.P,w.S,s);this.look(m,want,dt,m.v>.3?7:5.5);
      const clip=tool==='rocket'?'carry':tool==='feed'?'feed':run?this.runs:tool?under?'duck_tool':'stroll':under?'duck':'walk_free';this.play(m,m.v>.08||off>.45||tool==='feed'?clip:tool==='rocket'?'carry':tool?'idle':'rest',max(.4,max(m.v,off>.45?.5:0)/CLIPS[clip].speed));if(stop&&stop())break}
    m.v=0;if(end!==null)yield*this.face(m,end,tool)}
  look(m,to,dt,k=6){const d=wrap(to-m.turn);m.turn=abs(d)<.004?m.turn+d:m.turn+d*(1-exp(-dt*k))}
  // turns on the spot with small steps
  *face(m,to,tool){while(abs(wrap(to-m.turn))>.03){const dt=yield,d=wrap(to-m.turn);m.turn+=sign(d)*min(abs(d),dt*min(2.6,.4+abs(d)*4));this.play(m,abs(d)>.25?tool==='rocket'?'carry':tool?'duck_tool':'duck':m.name,.55)}m.turn=to}
  *stand(m,name,until){do{yield;this.play(m,name)}while(!until())}
  // one movement from beginning to end. at: [[part of it, what happens then], ...]
  *act(m,name,at=[],each){const D=this.k.clips.find(c=>c.name===name).duration;let t=0;const todo=[...at];this.play(m,name,1,true);while(t<D-1e-4){const dt=yield,r=this.rush?1.35:1;t=min(D,t+dt*r);this.play(m,name,r);each?.(t/D);while(todo.length&&t/D>=todo[0][0])todo.shift()[1]()}}
  // both push, and the first one steers
  *drive(m,to){const T=this.T;while(abs(to-T.s)>.01){const dt=yield,g=to-T.s,want=min(CLIPS.cart_push.speed*(this.rush?RUSH:1),sqrt(1.6*abs(g))+.06);T.v=max(.02,T.v+max(-2*dt,min(.9*dt,want-T.v)));T.s+=sign(g)*min(abs(g),T.v*dt);this.cart();this.behind(m);this.play(m,'cart_push',max(.25,T.v/CLIPS.cart_push.speed))}T.v=0;T.s=to;this.cart()}
  *pusher(m){const T=this.T,here=()=>this.here&&this.on,time=()=>this.left,out=(T.all-T.free)/CLIPS.cart_push.speed/(this.rush?RUSH:1)+3,f=PI;
    yield*this.stand(m,'rest',()=>this.doors>.95&&this.t>1.2);T.push=1;
    // out to the edge, and on as soon as it stands. If there is no time for even one rocket they stay outside
    const roll=to=>m.i?this.follow(m):this.drive(m,to);if(!m.i){yield*this.drive(m,T.edge);while(this.on&&!here()){yield;this.behind(m);this.play(m,'rest')}this.in=here()&&time()>out*2+(T.all-T.edge)/1.3+9;if(this.in)yield*this.drive(m,T.all);T.push=0}else yield*this.follow(m);
    const spot=()=>this.onCart(FRONT+ARM,m.i?-WIDE:WIDE),round_=[rel([PARK[0]-1.9,PARK[1]+1.5]),rel([PARK[0]+.6,PARK[1]+1.55])];
    if(!this.in){// round to the other bar
      const s=m.i?-1:1;yield*this.walk(m,[[m.x,m.z],this.onCart(REAR-ARM,s*1.25),this.onCart(0,s*1.3),this.onCart(FRONT+ARM+.3,s*1.1),spot()],{end:T.turn+PI})}
    else{let first=!m.i;if(m.i)yield*this.stand(m,'rest',()=>this.taken>0||!this.on);
      yield*this.walk(m,first?[[m.x,m.z],...round_,rel([PARK[0]+1.9,PARK[1]+1.2]),this.rack(0)]:[[m.x,m.z],...round_,rel([PARK[0]+2.6,PARK[1]+1.1]),this.next],{end:f});
      for(;;){// is there still a rocket, and time to load it and to go home?
        const wait=()=>this.tubeBy&&this.tubeBy!==m&&!this.tubeBy.nearly;while((this.rackBy&&this.rackBy!==m||wait())&&this.on&&time()>out+13){yield;this.play(m,'rest')}
        if(!this.on||T.left<1||time()<out+13)break;const i=this.taken++;this.rackBy=m;if(!first)yield*this.walk(m,[[m.x,m.z],rel([PARK[0]+2.3,PARK[1]-.2]),this.rack(i)],{end:f});else if(hypot(m.x-this.rack(i)[0],m.z-this.rack(i)[1])>.02)yield*this.walk(m,[[m.x,m.z],this.rack(i)],{end:f});first=false;
        yield*this.act(m,'lift',[[.42,()=>{T.left--;m.holds=true}]]);while(this.tubeBy&&this.tubeBy!==m){yield;this.play(m,'lift')}this.tubeBy=m;m.nearly=false;
        const b=this.tube,a=[m.x,m.z];const go=this.walk(m,[a,[a[0]+.25,a[1]-1.0],[b[0]+.95,b[1]+.55],[b[0]+.55,b[1]],b],{tool:'rocket',pace:1.4,end:f});this.rackBy=null;yield*go;
        yield*this.act(m,'lower');yield*this.walk(m,[b,this.home_],{tool:'feed',pace:.85,end:f});m.nearly=true;yield*this.act(m,'shove',[[.70,()=>{m.holds=false;m.loads++}]]);
        yield*this.walk(m,[[m.x,m.z],[m.x+1.1,m.z-.02],[m.x+2.3,m.z+.15],rel([5.6,2.5]),this.next],{stop:()=>{if(m.x>this.home_[0]+2.4&&this.tubeBy===m)this.tubeBy=null;return false},end:f});if(this.tubeBy===m)this.tubeBy=null}
      yield*this.stand(m,'rest',()=>!this.rackBy);
      yield*this.walk(m,[[m.x,m.z],m.i?rel([PARK[0]+2.1,PARK[1]-.75]):rel([PARK[0]+2.5,PARK[1]+.55]),spot()],{end:f+T.turn})}
    // home together, once the hose is out of the way
    m.set=true;yield*this.stand(m,'rest',()=>this.men[1-m.i].set&&this.hoseGone());if(!T.push)T.push=2;if(m.i)yield*this.follow(m);else{yield*this.drive(m,0);T.push=0}m.set=false;yield*this.stand(m,'rest',()=>true)}
  // the second one keeps up with the trolley until the first one lets it stand
  *follow(m){const T=this.T;while(!T.push)yield;for(;;){yield;if(!T.push)return;this.behind(m);this.play(m,T.v>.05?'cart_push':'rest',max(.25,T.v/CLIPS.cart_push.speed))}}
  hoseGone(){const m=this.men[2];return!m.holds||m.way!=='in'&&m.s<this.cross-.8}
  *fueller(m){const{plan,T}=this,p=plan.pump,back=[...p.out].reverse();yield*this.stand(m,'rest',()=>this.doors>.8);
    yield*this.walk(m,[plan.wait,...p.out,p.stand],{end:p.face});let t=0;while(t<.7){t+=yield;this.play(m,'rest')}m.holds=true;t=0;while(t<.6){t+=yield;this.play(m,'idle')}
    // not across the way of the trolley before it has gone by, and not under the rotor before it stands
    const goal=this.goal(),path=way([p.stand,...back.slice(0,2),...goal.by,goal.at]);let c=null;this.cross=0;path.P.forEach((q,i)=>{const s=near(T.P,T.S,q),e=pointOn(T.P,T.S,s),d=hypot(e[0]-q[0],e[1]-q[1]);if(!c||d<c[0])c=[d,s,path.S[i]]});this.cross=c[2];const need=()=>path.S.at(-1)/1.6*2+c[1]*0+(T.all-T.free)/1.3+4;
    yield*this.stand(m,'idle',()=>!this.on||this.here&&(T.s>c[1]+2.6||T.s===T.edge&&!this.in&&T.push===0));
    if(this.on&&this.left>need()+2){this.hoseWay=path;m.way='in';yield*this.along(m,path,path.S.at(-1));yield*this.face(m,PI/2,'hose');
      const leave=()=>path.S.at(-1)/1.6*(1-this.cross/path.S.at(-1))+2+(T.all-T.free)/1.3+3.5;m.works=0;yield*this.stand(m,'refuel',()=>(m.works+=this.dt,!this.on||this.left<leave()));
      m.way='back';yield*this.along(m,path,0);this.hoseWay=null}
    yield*this.face(m,p.face,'hose');t=0;while(t<.6){t+=yield;this.play(m,'idle')}m.holds=false;yield*this.walk(m,[p.stand,...back,plan.wait],{end:0})}
  // with the hose, out and back along the same line
  *along(m,w,to){const{craft}=this.k;m.v=0;m.s??=0;if(m.way==='in')m.s=0;while(abs(to-m.s)>.012){const dt=yield,d=sign(to-m.s),g=abs(to-m.s),h=pointOn(w.P,w.S,m.s+d*.22),q=pointOn(w.P,w.S,m.s),want=facing(h[0]-q[0],h[1]-q[1]),off=abs(wrap(want-m.turn)),under=hypot(m.x-this.hub[0],m.z-this.hub[1])<craft.rotor+.9,pace=1.6*(this.rush?1.3:1);
      m.v+=max(-4.5*dt,min(2.4*dt,min(pace,sqrt(3.2*g)+.1)*(off>.9?.06:off>.45?.5:1)-m.v));m.s+=d*min(g,m.v*dt);[m.x,m.z]=pointOn(w.P,w.S,m.s);this.look(m,want,dt);const c=under?'duck_tool':'stroll';this.play(m,m.v>.08||off>.45?c:'idle',max(.4,max(m.v,off>.45?.5:0)/1.6))}m.v=0}
  // where he stands so that the nozzle touches the skin
  goal(){const{craft}=this.k,[tx,ty,tz]=this.o.tips.refuel,x=PAD[0]+craft.fill,z=this.skin?.(x,this.floor(x,PAD[1]+1)+ty)??PAD[1]+.62,at=[x-tz,z+tx];this.touch=[x,this.floor(...at)+ty,z];return{at,by:[[x+.7,PAD[1]+7],[x-.1,PAD[1]+4.2]]}}

  // ---------- one picture. on: a helicopter is due or stands here. left: seconds until it takes off. here: it stands. doors: of the shelter, 0 to 1.
  // alarm: somebody shoots at the building. Returns true while anything has to be drawn again
  update(dt,{on,left=99,here=true,doors=1,alarm=false},dry=false){this.dt=dt;if(alarm&&this.busy)this.quit=true;if(!on)this.quit=false;this.on=on&&!this.quit;this.left=left;this.here=here;this.doors=doors;this.alarm=alarm;this.dry=dry;
    this.runs=CLIPS.run_free&&this.k.clips.some(c=>c.name==='run_free')?'run_free':null;this.rush=alarm||this.quit||this.busy&&(!on||here&&left<4);
    if(on&&!alarm&&!this.quit&&!this.busy&&(!here||left>25)){this.reset();this.busy=true;this.t=0;this.tubeBy=this.rackBy=null;this.in=false;this.men.forEach(m=>{m.set=false;m.s=0;m.way='';m.job=m.role==='fuel'?this.fueller(m):this.pusher(m);m.job.next()})}
    if(this.busy){this.t+=dt;let run=false;for(const m of this.men)if(m.job){if(m.job.next(dt).done)m.job=null;else run=true}else this.play(m,'rest');if(!run)this.busy=false}
    else for(const m of this.men)this.play(m,'rest');
    if(dry)return true;const show=this.busy||doors>.04;this.group.visible=show;if(!show)return false;this.draw(dt);return true}
  get out(){return this.busy}
  play(m,name,rate=1,again=false){if(m.name!==name||again){m.last=m.name;m.name=name;m.t=again?0:m.off;m.fresh=true}m.rate=rate;if(CLIPS[name].loop||again)m.t+=0}
  draw(dt){const T=this.T;for(const m of this.men){const{u}=m;u.root.visible=true;u.root.position.set(m.x,this.floor(m.x,m.z),m.z);u.root.rotation.y=m.turn;m.tool.visible=m.holds;
      if(m.fresh){m.fresh=false;const c=this.k.clips.find(c=>c.name===m.name),once=!CLIPS[c.name].loop,n=m.mx.clipAction(c).reset(),walk=q=>/^(walk_free|duck|duck_tool|stroll|run_free)$/.test(q);n.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat);n.clampWhenFinished=true;n.time=once?0:walk(m.name)&&m.cur&&walk(m.cur.getClip().name)?m.cur.time/m.cur.getClip().duration*c.duration:m.off*c.duration;n.play();if(m.cur&&m.cur!==n)m.cur.crossFadeTo(n,once&&/lower|shove/.test(c.name)?.12:.28);m.cur=n}
      m.cur.timeScale=m.rate;m.mx.update(dt)}
    const y=this.floor(T.x,T.z),M=Mx;T.root.position.set(T.x,y,T.z);T.root.rotation.y=T.turn;[[-.62,-.44],[-.62,.44],[.40,-.44],[.40,.44]].forEach(([x,z],i)=>T.wheels.setMatrixAt(i,M.makeRotationX(0).multiply(My.makeRotationY(z<0?PI/2:-PI/2)).premultiply(Mz.makeRotationZ(-T.s/.19)).setPosition(x,.19,z)));T.wheels.instanceMatrix.needsUpdate=true;
    let n=0;for(let i=LOAD-T.left;i<LOAD;i++)T.rockets.setMatrixAt(n++,M.makeTranslation(NOSES,0,lane(i)));T.rockets.count=n;T.rockets.instanceMatrix.needsUpdate=true;this.lay()}
  lay(){const m=this.men[2],h=this.hose,{pump:p}=this.plan;h.m.visible=m.holds;if(!m.holds)return;m.u.root.updateMatrixWorld(true);const b=this.group.worldToLocal(place(m.u,TOOLS.refuel.tail,V())),y=this.floor(m.x,m.z)+.021,a=V(...p.hose),k=sin(p.face),c=cos(p.face),side=(r,y,q=0)=>V(b.x+sin(m.turn)*r-cos(m.turn)*q,y,b.z+cos(m.turn)*r+sin(m.turn)*q),pts=[a,V(a.x-c*.10,a.y-.06,a.z+k*.10),V(a.x-c*.30,this.floor(a.x,a.z)+.03,a.z+k*.34)],w=this.hoseWay;
    if(w)for(let s=.9;s<m.s-.7;s+=.9){const[x,z]=pointOn(w.P,w.S,s),e=min(1,(s-.6)/1.5);pts.push(V(x+e*(.16*sin(s*1.1)+.07*sin(s*2.3)),this.floor(x,z)+.021,z+.10*e*sin(s*1.7+1)))}
    pts.push(side(.42,y,.45),side(.32,y,.22),side(.22,(y+b.y)/2,.10),side(.06,b.y-.10,.05),b);h.lay(pts)}
  // the camera comes back in the middle of it: run through what has happened since
  catchUp(since,state){for(let t=0;t<since;t+=.1)this.update(.1,state(t),true);for(const m of this.men){m.fresh=true;m.cur=null;m.mx.stopAllAction()}}
  detail(level){if(!this.light||level===this.level)return;this.level=level;for(const m of this.men)m.thin.geometry=this.o.light[level].body;this.men[2].tool.geometry=this.o.light[level].tools.refuel}
  free(){for(const m of[this.hose.m,this.T.wheels,this.T.rockets])m.dispose();for(const m of this.men){m.mx.stopAllAction();m.u.root.traverse(o=>o.skeleton?.dispose())}}}
const Mx=new THREE.Matrix4(),My=new THREE.Matrix4(),Mz=new THREE.Matrix4();
// seconds before it stands that they set out, so that they are at the edge when it does
export const LEAD=16;

// the unit viewer: the side's own helicopter comes down, is loaded and fuelled, and leaves
export async function visit(tk,meta){const{UNITS}=await import('../assets/index.js'),{spin}=await import('./airframe.js'),U=await UNITS[OF[meta.faction]](),v=U.build(),plan=tk.crew,c=new PadCrew(plan,meta.faction),STAY=60,rest=plan.pad?.y??plan.floor,body=[];let t=0,turned=0,seen=false;
  tk.root.add(v.root,c.group);v.root.visible=false;v.root.traverse(o=>{if(o.isMesh){let q=o;while(q&&!v.rotors.some(r=>r.node===q))q=q.parent;if(!q)body.push(o)}});
  // it comes in over the front edge, stands for a minute and leaves the same way. t: seconds since it was called
  const fly=t=>{const s=t<LEAD?LEAD-t:max(0,t-LEAD-STAY),leaves=t>LEAD,low=min(1,s/6),e=max(0,s-(leaves?2.5:4.5)),y=(leaves?s*s*.55:26*low*low*(3-2*low)*(1-.0*s));v.root.position.set(PAD[0]+(leaves?.9*e*e:e*e*.75),rest+min(leaves?40:26,y),PAD[1]);v.root.rotation.z=-(leaves?1:-1)*min(.16,e*.05);v.root.visible=s<11};
  return{crew:c,get out(){return c.out||t>0},step(dt,on,doors){if(!on&&!t&&!c.out)return false;
      if(on||t){t+=dt;const end=LEAD+STAY;if(!on&&t<LEAD-6)t=0;else if(!on&&t<end&&t>LEAD+6)t=max(t,end-4);if(t>end+13&&!c.out)t=on?.01:0}
      fly(t);if(!t)v.root.visible=false;v.root.updateMatrixWorld(true);turned+=dt*14;spin(v.rotors,turned);const here=t>=LEAD&&t<LEAD+STAY;
      if(here&&!seen)c.skin=feel(body,tk.root.matrixWorld,PAD[1]+4);seen=here;c.update(dt,{on:t>0&&t<LEAD+STAY,here,left:LEAD+STAY-t,doors});return true}}}
