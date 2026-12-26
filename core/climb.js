// Soldiers climbing into and out of vehicles. The way in comes from core/ways.js, and the movement is worked out from it:
// first where each foot goes, one step after the other, then the body above the feet, then every joint (core/soldier.js).
// So every soldier can climb into every vehicle that has a way in, and nobody has his own movement.
//
//   const c=climb(man,way,seat,{out:false});   // an AnimationClip. c.userData.place(t) says where the man himself is after
//                                              // t seconds: {x,y,z,yaw} in the vehicle's frame. The game puts him there
import * as THREE from 'three';
import {turn} from './soldier.js';
import {sideOf,seatsFor} from './ways.js';
const {sin,cos,PI,min,max,abs,hypot,ceil,atan2,sqrt}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ss=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,near=(a,b)=>a+atan2(sin(b-a),cos(b-a));
const HIP=.87,ANKLE=.10,LEG=.832,HALF=.105; // standing hip height, ankle over the sole, longest leg, half the width between the feet
const ahead=(y,d)=>[cos(y)*d,-sin(y)*d],aside=(y,d)=>[sin(y)*d,cos(y)*d]; // yaw turns from forward to the left; aside: to his right

// ---------- where the feet go
// a state: feet [{x,y,z,yaw}], pelvis x, z, yaw, stoop 0 to 1, sit 0 to 1, lean, hold 0 to 1, seat height, t
function plan(way,seat,out){
  const S=[],door=way.kind==='door',pace=(out&&way.paceOut)||way.pace||1,s=door?way.side:Math.sign(seat[1]),IN=s*PI/2,OUT=-IN; // looking in through the door, looking out
  const now={feet:[],yaw:0,stoop:0,sit:0,lean:0,hold:0,hip:null,x:0,z:0,t:0};
  const put=(d,o={})=>{Object.assign(now,o);if(o.x===undefined){now.x=(now.feet[0].x+now.feet[1].x)/2;now.z=(now.feet[0].z+now.feet[1].z)/2}now.t+=d/pace;S.push({...now,feet:now.feet.map(f=>({...f}))})};
  let f=1; // the foot that moves next: 0 left, 1 right
  const at=(x,y,z,yaw,i,wide=HALF)=>{const[a,b]=aside(yaw,i?wide:-wide);return{x:x+a,y,z:z+b,yaw}};
  const step=(x,y,z,yaw,d,o)=>{now.feet[f]=at(x,y,z,yaw,f,o?.wide);f=1-f;put(d,{yaw,...o})};
  // walk along a line on one level: the last step brings the feet together
  const walk=(x0,z0,x1,z1,y,long,d,o,yaw)=>{const D=hypot(x1-x0,z1-z0),a=yaw??atan2(-(z1-z0),x1-x0),n=max(1,ceil(D/long-.25));for(let i=1;i<=n;i++){const k=min(1,(i-.0)/n);step(mix(x0,x1,k),y,mix(z0,z1,k),a,d,o)}return a};
  const stand=(x,y,z,yaw)=>{now.feet=[at(x,y,z,yaw,0),at(x,y,z,yaw,1)];now.yaw=yaw};
  // turn on the spot in steps of at most 65 degrees
  const face=(x,y,z,yaw,d,o)=>{const from=now.yaw,to=near(from,yaw),n=max(1,ceil(abs(to-from)/.9));f=to>from?0:1;for(let i=1;i<=n;i++)step(x,y,z,mix(from,to,i/n),d,o);step(x,y,z,to,d*.8,o)};
  const[sx,sz,top,look]=seat;
  if(!door){ // a bench outside
    const zf=sz+s*.40,zb=sz+s*.62,floor=0,[fz,fy]=way.foot,push={yaw:look,lean:0,stoop:.1};
    const sitting=()=>{now.feet=[0,1].map(i=>({...at(sx,top-.43,sz+s*.42,look,i,.13)}))};
    if(!out){stand(sx,0,s*(abs(sz)+way.wait),IN);put(0);walk(sx,s*(abs(sz)+way.wait),sx,zb,0,.62,.36,{});face(sx,0,zb,look,.34,{});
      // one heel up on the bar, push off, sit back, let the legs hang
      f=0;now.feet[0]={...at(sx,fy,s*fz,look,0)};f=1;put(.50,{x:sx,z:zb-s*.10,...push,stoop:.35,hold:1});
      now.feet[1]={...at(sx,.16,zf+s*.06,look,1)};put(.55,{x:sx,z:sz+s*.05,hip:top+.16,stoop:.35,sit:.6,hold:1});
      sitting();put(.50,{x:sx,z:sz,hip:top+.10,sit:1,stoop:0,hold:0});put(.4,{x:sx,z:sz})}
    else{sitting();now.yaw=look;put(0,{x:sx,z:sz,hip:top+.10,sit:1});put(.25,{x:sx,z:sz+s*.03,hip:top+.10,sit:.9,lean:.25,hold:1});
      now.feet=[0,1].map(i=>at(sx,0,zb-s*(i?.02:.10),look,i,.13));put(.50,{x:sx,z:zb-s*.12,hip:.70,sit:0,stoop:.55,lean:.1,hold:0});put(.30,{hip:null,stoop:0,lean:0});
      f=1;walk(sx,zb,sx,s*(abs(sz)+way.wait+.6),0,.62,.34,{})}
    return S}
  const X=way.x,E=s*way.edge,F=way.floor,sill=E-s*.13,bow=max(.45,min(1.65,(1.80-way.room)/.37)),inn={stoop:bow},vx=way.via?.[0]??X,vz=way.via?.[1]??null;
  const steps=way.steps||[],foot=steps.length?s*(steps[0][0]+.30):E+s*.34,far=E+s*way.wait;
  // in front of the seat: the feet stand where they stay when he sits
  const[ax,az]=ahead(look,.40),qx=sx+ax,qz=sz+az;
  if(!out){stand(X,0,far,IN);put(0);f=1-max(1,ceil(abs(far-foot)/.62-.25))%2; // so that the left foot lands last and the right one goes up first
    walk(X,far,X,foot,0,.62,.36,{});f=1;let i=0;for(const[z,y]of steps){step(X,y,s*z,IN,.54,{x:X,z:s*(z+(i?.16:.24)),lean:.30,stoop:.12,hold:1});i++}
    // foot on the sill, hand on the door frame, up and in with the head down
    step(X,F,sill,IN,.50,{x:X,z:steps.length?s*(steps[steps.length-1][0]-.02):E+s*.22,lean:.45,stoop:bow*.7,hold:1});
    step(X,F,sill-s*.16,IN,.64,{lean:.25,...inn,hold:.9});
    let px=X,pz=sill-s*.14;const go=(x,z)=>{if(hypot(x-px,z-pz)<.16)return;const a=atan2(-(z-pz),x-px);if(abs(near(now.yaw,a)-now.yaw)>.8)face(px,F,pz,a,.26,{lean:0,hold:0,...inn});walk(px,pz,x,z,F,.40,.34,{lean:0,hold:0,...inn});px=x;pz=z};
    if(vz!==null)go(vx,vz);
    // along the middle of the cabin to the row, then to the seat
    if(way.via){go(qx,vz);go(qx,qz)}else{go(X,qz);go(qx,qz)}
    face(qx,F,qz,look,.30,{lean:0,hold:0,...inn});put(.70,{x:sx,z:sz,hip:top+.09,sit:1,stoop:0});put(.4,{x:sx,z:sz})}
  else{now.feet=[at(qx,F,qz,look,0),at(qx,F,qz,look,1)];now.yaw=look;put(0,{x:sx,z:sz,hip:top+.09,sit:1});put(.60,{hip:null,sit:0,...inn});f=1;
    let px=qx,pz=qz;const go=(x,z)=>{if(hypot(x-px,z-pz)<.16)return;const a=atan2(-(z-pz),x-px);if(abs(near(now.yaw,a)-now.yaw)>.8)face(px,F,pz,a,.26,inn);walk(px,pz,x,z,F,.42,.32,inn);px=x;pz=z};
    const iz=sill-s*.12;if(way.via){go(qx,vz);go(vx,vz);go(X,iz)}else{go(X,qz);go(X,iz)}
    if(abs(near(now.yaw,OUT)-now.yaw)>.3)face(X,F,iz,OUT,.26,inn);
    f=1;step(X,F,sill+s*.03,OUT,.30,{...inn,hold:.6,lean:.1});
    const down=[...steps].reverse();for(const[z,y]of down)step(X,y,s*z,OUT,.44,{x:X,z:s*(z-.10),lean:-.05,stoop:bow*.6,hold:1});
    const gz=down.length?s*(down[down.length-1][0]+.42):E+s*.42;step(X,0,gz,OUT,.54,{x:X,z:gz-s*.12,stoop:.35,lean:0,hold:down.length?.4:.7});step(X,0,gz+s*.25,OUT,.40,{stoop:.15,hold:0});
    walk(X,gz+s*.25,X+(way.drift||0),far+s*.8,0,.62/Math.sqrt(pace),.33,{stoop:0,hold:0})}
  return S}

// ---------- the body above the feet
export function climb(man,all,n,{out=false}={}){const way=all.side===0?{...all,side:sideOf(all,n),hold:sideOf(all,n)<0?all.holdLeft:all.hold}:all;
  const P=man.poser,j=P.j,Rq=P.Rq,Ri=Rq.clone().invert(),R0=V(...P.J.rifleAt),S=plan(way,way.seats[n],out),D=S[S.length-1].t,fy=P.J.footYaw,hold=way.hold&&V(way.hold[0],way.hold[1],way.side*way.hold[2]);
  const swing=(a,b,k,low=0)=>{const up=b.y-a.y,h=hypot(b.x-a.x,b.z-a.z),still=h<.01&&abs(up)<.01&&abs(b.yaw-a.yaw)<.05;if(still)return{...b,air:0};
    const e=max(0,min(1,(k-.06)/.86)),u=up>.05?ss(.18,1,e):up<-.05?ss(0,.72,e):ss(0,1,e)*.85+e*.15,v=up>.05?ss(0,.80,e):up<-.05?ss(.15,1,e):e;
    return{x:mix(a.x,b.x,u),z:mix(a.z,b.z,u),y:mix(a.y,b.y,v)+(up>.05?.05:up<-.05?.07:.06+.03*min(1,h))*(1-.65*low)*sin(e*PI),yaw:mix(a.yaw,near(a.yaw,b.yaw),e),air:sin(e*PI),up}};
  // where the hip can be at most, over a foot that stands
  const over=(f,x,z,heel=1)=>{const d=hypot(f.x-x,f.z-z);return f.y+ANKLE+.07*heel+sqrt(max(.05,LEG*LEG-d*d))};
  const want=s=>s.hip??min(max(s.feet[0].y,s.feet[1].y)+max(.52-.05*ss(1.35,1.6,s.stoop),mix(HIP,.60,s.stoop)),over(s.feet[0],s.x,s.z),over(s.feet[1],s.x,s.z));
  const H=S.map(want);
  const state=t=>{let i=0;while(i<S.length-2&&t>S[i+1].t)i++;const a=S[i],b=S[i+1]||a,k=b===a?1:max(0,min(1,(t-a.t)/(b.t-a.t))),e=ss(0,1,k),feet=[0,1].map(q=>swing(a.feet[q],b.feet[q],k,abs(b.feet[q].y-a.feet[q].y)>.05?0:min(1,b.stoop)));
    const even=!b.sit&&!a.sit&&abs(H[i+1]-H[i])<.04,u=even?k:mix(k,e,.6),x=mix(a.x,b.x,u),z=mix(a.z,b.z,u),m=n=>mix(a[n],b[n],e);let hip=mix(H[i],H[i+1],e);
    if(m('sit')<.5)for(const f of feet)if(!f.air)hip=min(hip,over(f,x,z));
    return{x,z,yaw:mix(a.yaw,near(a.yaw,b.yaw),e),hip,feet,stoop:m('stoop'),sit:m('sit'),lean:m('lean'),hold:m('hold'),k,moving:feet.some(f=>f.air)?1:0}};
  // he stands on the lower of the floor and his feet; the floor under him changes while he climbs
  const place=t=>{const s=state(t),y=min(s.feet[0].y,s.feet[1].y);return{x:s.x,y:s.sit>0?mix(y,s.hip-.50,s.sit):y,z:s.z,yaw:s.yaw}};
  const pose=u=>{const t=u*D,s=state(t),p=place(t),c=cos(p.yaw),q=sin(p.yaw),loc=(x,y,z)=>{const X=x-p.x,Z=z-p.z;return V(X*c-Z*q,y-p.y,X*q+Z*c)};
    const side=s.feet[0].air?-1:s.feet[1].air?1:0,sw=side*max(s.feet[0].air,s.feet[1].air),st=s.stoop*(1-s.sit),hipY=s.hip-p.y,hx=-.01-.05*st;
    const feet=[0,1].map(i=>{const f=s.feet[i],a=loc(f.x,f.y+ANKLE,f.z),hipAt=V(hx,hipY,i?.092:-.092),d=hipAt.distanceTo(a),e=f.air?0:max(0,min(1,(d-LEG+.012)/.07)),back=a.x<hipAt.x?1:.0;
      let tip=-.55*e*back;a.y+=.075*e;if(f.air)tip=(f.up>.05?.12:f.up<-.05?-.45:-.22)*f.air;const hang=s.sit>.5&&a.y>.13?1:0;if(hang)tip=-.25*s.sit;
      const o={at:a.toArray(),q:turn(tip,f.yaw-p.yaw+(i?-.12:.08)).multiply(turn(0,-fy[i])),pole:(D=>[-D.y,D.x,(i?.24:-.18)+(i?.10:-.08)*st])(a.clone().sub(hipAt).normalize())}; // the knee points halfway between the hips and the toes
      const ry=near(0,f.yaw-p.yaw)*.5,[px,py,pz]=o.pole;o.pole=[px*cos(ry)+pz*sin(ry),py,pz*cos(ry)-px*sin(ry)];return o});
    const g=ss(.05,.8,s.hold)*(way.kind==='door'?1:.0),L=s.lean,sit=s.sit,b=sin(t*2.1);
    const low=turn(-.42,.40),seated=turn(-.75,.30),aim=low.slerp(seated,sit);
    const o={hips:[hx-.05*sit,hipY,.012*sw],hipsQ:turn(-.03-.07*st-.25*L+.13*sit,0,.03*sw),spineQ:turn(-.04-.22*st-.45*L+.06*sit,.02*sw),chestQ:turn(-.06-.38*st-.55*L-.04*sit+.006*b,-.05*sw),neckQ:turn(-.03-.20*st-.25*L-.09*sit),headQ:turn(.02-.04*st-.02*L-.10*sit,.10*sit*b),
      aimQ:aim,butt:[mix(.02,.05,sit),mix(-.055,-.09,sit),-.02*sit],feet,elbows:[null,null]};
    if(g>.001&&hold){const h=loc(hold.x,hold.y,hold.z);
      o.elbows=[[-.35*g,-1,-.55*g-.2],null];o.left=(on,w,A)=>{const a=w.LeftUpperArm.p,H=P.hold('Left',a,h,[-.3,-1,-.5]),far=h.distanceTo(a),k=g*(1-ss(.56,.72,far))*ss(-.12,.14,h.x-a.x);return{...P.reach('Left',a,on(j.LeftHand),A,H.at,[-.3,-1,-.5],k),curl:{fingers:.35*sin(k*PI)+.10*k,tips:.7*sin(k*PI)+.15*k}}}}
    return o};
  const clip=P.bake(out?'climb_out':'climb_in',D,false,pose);clip.userData.place=place;clip.userData.steps=S;return clip}


// ---------- a whole squad, one after the other. root: the vehicle they climb into. men: what build() of a soldier returns
export class Boarding{
  constructor(root,way,men){this.way=way;const seats=seatsFor(way,men.length);this.men=men.map((u,i)=>{root.add(u.root);return{u,i,seat:seats[i],mx:new THREE.AnimationMixer(u.root),clips:{}}});this.t=0;this.out=false;this.show(false)}
  show(on){for(const m of this.men)m.u.root.visible=on}
  // from the start, getting in or out
  start(out){this.out=out;this.t=0;this.show(true);const W=this.way,gate=W.kind==='door',far=gate?.85:0,gap=W.apart||(gate?1.4:.22),line=m=>gate&&W.side===0?this.men.filter(o=>sideOf(W,o.seat)===sideOf(W,m.seat)):this.men;
    const passes=m=>{const p=m.clip.userData.place,D=m.clip.duration;let t=0;while(t<D&&(Math.abs(p(t).z)>W.edge)!==out)t+=.02;return t},make=(m,k,drift=0)=>climb(m.u,{...W,wait:W.wait+far*k,drift},m.seat,{out});
    for(const m of this.men)m.name='';
    if(!gate)for(const m of this.men){m.clip=m.clips[out]||=make(m,0);m.late=(out?this.men.length-1-m.i:m.i)*gap}
    else for(const ids of new Set(this.men.map(m=>line(m).map(o=>o.i).join()))){const row=ids.split(',').map(i=>this.men[i]);
      // out: whoever sits nearest the door goes first, walks furthest and a little to one side, so they end up spread out
      if(out){for(const m of row){m.clip=m.clips[out]||make(m,0);m.pass=passes(m)}row.sort((a,b)=>a.pass-b.pass||b.i-a.i)}
      // nobody is in the door together with the man before him
      let last=-9;row.forEach((m,k)=>{m.clip=m.clips[out]||=out?make(m,row.length-1-k,(k%2?-1:1)*.8*(row.length>1)):make(m,k);m.pass=passes(m);m.late=Math.max(0,last+gap-m.pass);last=m.late+m.pass})}
    this.end=Math.max(...this.men.map(m=>m.late+m.clip.duration));this.update(0)}
  play(m,name,clip,fade){if(m.name===name)return;const a=m.mx.clipAction(clip);a.reset();a.setLoop(name==='climb'?THREE.LoopOnce:THREE.LoopRepeat);a.clampWhenFinished=true;a.play();if(m.cur&&m.cur!==a&&m.name)m.cur.crossFadeTo(a,fade);else if(m.cur!==a)m.cur?.stop();m.cur=a;m.name=name}
  // returns true while anyone is still on his way
  update(dt){this.t+=dt;const own=(m,n)=>m.u.clips.find(c=>c.name===n);
    for(const m of this.men){const k=this.t-m.late,D=m.clip.duration,p=m.clip.userData.place(Math.max(0,Math.min(D,k)));
      if(k<0)this.play(m,this.out?'sit':'idle',own(m,this.out?'sit':'idle'),.2);else if(k<D)this.play(m,'climb',m.clip,.25);else this.play(m,this.out?'idle':'sit',own(m,this.out?'idle':'sit'),.4);
      m.mx.update(dt);if(m.name==='climb'){m.cur.time=Math.min(D,k);m.mx.update(0)}m.u.root.position.set(p.x,p.y,p.z);m.u.root.rotation.y=p.yaw}
    return this.t<this.end}
}
