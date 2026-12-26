// The shared skeleton and movements for every foot soldier.
// Movements are worked out here with inverse kinematics, then baked into ordinary bone keyframes,
// so the browser, Godot, Unity or Unreal all play the same finished animation. All clips stay on the spot:
// the game moves the soldier at the speed given in CLIPS and the feet will not slide.
import * as THREE from 'three';
import {LIMITS,armTurns} from './joints.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),{sin,cos,PI,min,max,abs}=Math,TAU=PI*2;
const v=a=>a.isVector3?a.clone():V(...a),ss=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,fr=x=>x-Math.floor(x);
// rotation from turns about x, y and z in radians: z tips forward (negative) or back, y turns, x leans sideways
export const turn=(z=0,y=0,x=0)=>Q().setFromEuler(new THREE.Euler(x,y,z,'YZX'));

// name, parent. Standard humanoid names, so engines recognise them
export const BONES=[['Hips',null],['Spine','Hips'],['Chest','Spine'],['Neck','Chest'],['Head','Neck'],
  ...['Left','Right'].flatMap(s=>[[s+'Shoulder','Chest'],[s+'UpperArm',s+'Shoulder'],[s+'LowerArm',s+'UpperArm'],[s+'Hand',s+'LowerArm'],[s+'UpperLeg','Hips'],[s+'LowerLeg',s+'UpperLeg'],[s+'Foot',s+'LowerLeg']]),
  // carried weapons: the rifle rides in the right hand or hangs on its sling, the launcher rides on the back or the shoulder
  ['Weapon','RightHand'],['Launcher','Chest'],
  // the left hand opens and closes: four fingers together, bent in two places, and the thumb. The right one has a trigger finger
  ['LeftFingers','LeftHand'],['LeftFingertips','LeftFingers'],['LeftThumb','LeftHand'],['RightIndex','RightHand'],['RightIndexTip','RightIndex']];
export const BONE=Object.fromEntries(BONES.map(([n],i)=>[n,i]));

// ---------- skin: how strongly each bone pulls each vertex
// parts: [[vertex count so far, tag], ...] from the unit; J: joint positions in the modelled pose
export function skin(geo,parts,J){
  const p=geo.attributes.position,n=p.count,I=new Uint16Array(n*4),W=new Float32Array(n*4),j=Object.fromEntries(Object.entries(J).filter(([,a])=>Array.isArray(a)).map(([k,a])=>[k,v(a)])),P=V(),t=V(),d=V(),rQ=J.unrifle?new THREE.Quaternion(...J.unrifle):null,rO=J.rifleAt?v(J.rifleAt):null;
  const near=(a,b)=>{d.copy(b).sub(a);const L=d.lengthSq(),u=max(0,min(1,t.copy(P).sub(a).dot(d)/L));return[t.copy(a).addScaledVector(d,u).distanceTo(P),u*Math.sqrt(L)]};
  const past=(k,a,c,w)=>{const A=k.clone().sub(a).normalize().add(c.clone().sub(k).normalize()).normalize();return ss(-w,w,t.copy(P).sub(k).dot(A))}; // 0 before the joint, 1 after it
  const leg=(s,o)=>{const h=j[s+'UpperLeg'],k=j[s+'LowerLeg'],a=j[s+'Foot'],w=past(k,h,a,.055);o[s+'UpperLeg']=1-w;o[s+'LowerLeg']=w;return o};
  const torso=o=>{const y=P.y,a=ss(.92,1.02,y),b=ss(1.03,1.19,y);o.Hips=1-a;o.Spine=a*(1-b);o.Chest=a*b;return o};
  const R={
    boots(){const s=P.z<0?'Left':'Right',w=ss(.15,.225,P.y);return{[s+'Foot']:1-w,[s+'LowerLeg']:w}},
    legKit(){const s=P.z<0?'Left':'Right',k=j[s+'LowerLeg'];return k.distanceTo(P)<.11?{[s+'UpperLeg']:.5,[s+'LowerLeg']:.5}:leg(s,{})},
    holster:()=>({RightUpperLeg:1}),belt:()=>({Hips:1}),kit:()=>({Chest:1}),
    hands(){// the right trigger finger reaches so far forward that it is nearer to the left wrist, so that one goes by its place on the rifle
      const g=rQ&&P.clone().sub(rO).applyQuaternion(rQ),s=g&&g.z>.005&&g.x<.18||P.distanceTo(j.RightHand)<P.distanceTo(j.LeftHand)?'Right':'Left',h=j[s+'Hand'],e=j[s+'LowerArm'],w=ss(-.035,.012,t.copy(P).sub(h).dot(d.copy(h).sub(e).normalize()));
      // fingers: worked out in the rifle's own frame, because the hands are modelled round it
      if(J.unrifle&&w>.99){const f=g;
        if(s==='Left'){const th=(1-ss(-.034,-.024,f.z))*ss(-.040,-.018,f.y)*ss(.246,.268,f.x);if(th>.01)return{LeftThumb:th,LeftHand:1-th};
          const a=ss(-.004,.014,f.z)*ss(.235,.248,f.x),b2=a*ss(-.040,-.018,f.y)*ss(.020,.030,f.z);return{LeftHand:1-a,LeftFingers:a-b2,LeftFingertips:b2}}
        const a=ss(-.004,.012,f.x)*ss(-.080,-.071,f.y),b2=a*ss(.034,.048,f.x);return{RightHand:1-a,RightIndex:a-b2,RightIndexTip:b2}}
      return{[s+'Hand']:w,[s+'LowerArm']:1-w}},
    // the sling is sewn to the chest and pulled by the rifle at both ends
    sling(){const w=1-ss(.02,.26,min(P.distanceTo(j.sling0),P.distanceTo(j.sling1)));return{Weapon:w,Chest:1-w}},
    head(){const w=ss(-.075,.0,P.y-j.Head.y);return{Head:w,Neck:(1-w)*ss(-.15,-.09,P.y-j.Head.y),Chest:(1-w)*(1-ss(-.15,-.09,P.y-j.Head.y))}},
    headKit:()=>({Head:1}),
    uniform(){
      let s='Left',best=9,b;for(const q of['Left','Right']){const u=near(j[q+'UpperArm'],j[q+'LowerArm']),f=near(j[q+'LowerArm'],j[q+'Hand']);const m=min(u[0],f[0]);if(m<best){best=m;s=q;b=u}}
      const a=(1-ss(.066,.105,best))*ss(-.02,.09,t.copy(P).sub(j[s+'UpperArm']).dot(d.copy(j[s+'LowerArm']).sub(j[s+'UpperArm']).normalize()));
      const o={};if(a>.001){const w=past(j[s+'LowerArm'],j[s+'UpperArm'],j[s+'Hand'],.045);o[s+'UpperArm']=a*(1-w);o[s+'LowerArm']=a*w}
      if(a<.999){const down=1-ss(.79,.935,P.y),r=P.y>.70?ss(-.03,.03,P.z):+(P.z>0),T=torso({});for(const k in T)o[k]=(o[k]||0)+T[k]*(1-a)*(1-down);if(down>0)for(const[q,x]of[['Left',1-r],['Right',r]]){const l=leg(q,{});for(const k in l)o[k]=(o[k]||0)+l[k]*(1-a)*down*x}}
      return o}};
  let k=0;for(let i=0;i<n;i++){while(i>=parts[k][0])k++;P.fromBufferAttribute(p,i);
    const o=Object.entries(R[parts[k][1]]()).filter(e=>e[1]>.003).sort((a,b)=>b[1]-a[1]).slice(0,4),S=o.reduce((a,e)=>a+e[1],0);o.forEach(([b,w],q)=>{I[i*4+q]=BONE[b];W[i*4+q]=w/S})}
  geo.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));return geo}

export function skeleton(J){
  const b=BONES.map(([n])=>{const o=new THREE.Bone();o.name=n;return o});
  BONES.forEach(([n,p],i)=>{const a=v(J[n]);if(p){a.sub(v(J[p]));b[BONE[p]].add(b[i])}b[i].position.copy(a)});return b}

// ---------- posing
const frame=(dir,pole)=>{const y=dir.clone().normalize().negate(),x=pole.clone().addScaledVector(y,-pole.dot(y)).normalize();return new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y))};
// the same for a bent limb in motion: the joint opens in the plane of the limb, so the bones never flip over when one of them points along the pole
const hinge=(dir,D,o)=>{const y=dir.clone().normalize().negate(),n=D.clone().cross(o).normalize(),x=y.clone().cross(n);return new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y))};
const bend=(a,c,l1,l2,pole)=>{const D=c.clone().sub(a),L=D.length(),d=min(L,(l1+l2)*.9985);D.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(max(0,l1*l1-x*x)),o=pole.clone().addScaledVector(D,-pole.dot(D)).normalize();
  return{D,o,mid:a.clone().addScaledVector(D,x).addScaledVector(o,h),end:a.clone().addScaledVector(D,d),miss:max(0,L-d)}};
// a hand can't come closer to its shoulder than a fully bent elbow lets it, nor a foot to its hip
const apart=(a,at,l1,l2,most)=>{const d=at.clone().sub(a),m=Math.sqrt(l1*l1+l2*l2+2*l1*l2*cos(most/57.2958)),l=d.length();return l<m?a.clone().addScaledVector(l>1e-4?d.divideScalar(l):V(1,0,0),m):at};
export class Poser{
  // J: joints of the modelled pose, plus butt (rifle stock), footYaw, magazine (centre of the magazine)
  constructor(J){this.J=J;this.j=Object.fromEntries(Object.entries(J).filter(([,a])=>a.length===3).map(([k,a])=>[k,v(a)]));this.Rq=J.unrifle?new THREE.Quaternion(...J.unrifle).invert():Q();this.bones=BONES.map(([n])=>n);this.lim={};this.miss=0;this.elbow={};const j=this.j;
    for(const s of['Left','Right'])for(const[a,m,e]of[['UpperArm','LowerArm','Hand'],['UpperLeg','LowerLeg','Foot']]){const D=j[s+e].clone().sub(j[s+a]).normalize(),pole=j[s+m].clone().sub(j[s+a]);pole.addScaledVector(D,-pole.dot(D)).normalize();
      this.lim[s+a]={l1:j[s+a].distanceTo(j[s+m]),l2:j[s+m].distanceTo(j[s+e]),pole,f1:frame(j[s+m].clone().sub(j[s+a]),pole).invert(),f2:frame(j[s+e].clone().sub(j[s+m]),pole).invert()}}}
  // s: hips (position), hipsQ, spineQ, chestQ, neckQ, headQ, aimQ (rifle turn), butt (stock offset from its place in the shoulder),
  //    feet [{at,q,pole}], elbows [left,right], left {at,q} when that hand is off the rifle, mag {at} or null,
  //    curl: how far the fingers are from their modelled grip, in radians {fingers, tips, thumb: opening the left hand, trigger: 0 to 1}, bolt: 0 closed, 1 all the way back
  //    right(w) {at,q} when that hand is off the rifle, launcher(w) {p,q} when it is off the back
  // a hand that takes hold of something that doesn't move, at the point g. The hand follows the forearm with the thumb up, as a relaxed one does,
  // so the wrist is never twisted, wherever the body goes while he holds on
  hold(S,a,g,pole){const L=this.lim[S+'UpperArm'],B=this.J.body,p=v(pole).normalize(),sd=S==='Left'?-1:1;let fo=g.clone().sub(a).normalize(),n=V(0,0,-sd),at;for(let i=0;i<6;i++){at=apart(a,g.clone().addScaledVector(fo,-.095).addScaledVector(n,-.02),L.l1,L.l2,130);const b=bend(a,at,L.l1,L.l2,p),up=b.mid.clone().sub(a).normalize();fo=b.end.clone().sub(b.mid).normalize();
      const h=up.cross(fo);if(h.length()>.05)n=h.normalize().multiplyScalar(-sd)}
    return{at,q:this.relaxed(S,a,at,p)}}
  // how a hand hangs on an arm that nobody turns: along the forearm, thumb up
  relaxed(S,a,at,pole){const L=this.lim[S+'UpperArm'],B=this.J.body,b=bend(a,at,L.l1,L.l2,pole),fo=b.end.clone().sub(b.mid).normalize(),n=b.mid.clone().sub(a).cross(fo).multiplyScalar(S==='Left'?1:-1);if(n.length()<1e-4)n.set(0,0,S==='Left'?1:-1);
    const base=(h,m)=>{const x=h.clone().normalize(),y=m.clone().addScaledVector(x,-m.dot(x)).normalize();return new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y))};
    return Q().setFromRotationMatrix(base(fo,n).multiply(base(v(B.hand[S]),v(B.palm[S])).invert()))}
  // from holding the weapon (at0, q0) to holding something else, k 0 to 1. The turn is counted from the forearm, so the hand never goes round the long way
  // q1: how the hand is turned there, if that is not simply relaxed. over: how far off the straight line the hand goes on its way
  reach(S,a,at0,q0,to,pole,k,q1,over){const p=v(pole).normalize(),C=this.w.Chest.q,at=at0.clone().lerp(to,k),turned=(at,q)=>{const was=this.elbow[S],e=this.ease(S,a,at,q,p,C);this.elbow[S]=was;return this.relaxed(S,a,at,e).invert().multiply(q)};if(over)at.add(over);
    const own=!q1?turned(at0,q0).slerp(Q(),k):k<.5?turned(at0,q0).slerp(Q(),ss(0,.5,k)):Q().slerp(turned(to,q1),ss(.5,1,k));return{at,q:this.relaxed(S,a,at,p).multiply(own),own}}
  // turns the elbow about the line from shoulder to hand until upper arm, forearm and wrist are where a person can hold them. As little as
  // possible, and not at all when they already are
  ease(S,a,at,q,pole,chest,own){const B=this.J.body;if(!B)return pole;const L=this.lim[S+'UpperArm'],D=at.clone().sub(a).normalize(),C=chest.clone().multiply(this.chest||=new THREE.Quaternion(...B.chest)),H=v(B.hand[S]),P=v(B.palm[S]),sd=S==='Left'?-1:1,over=(x,k,m=4)=>{const[lo,hi]=LIMITS[k];return max(0,x-hi+m,lo+m-x)};
    const cost=d=>{const p=pole.clone().applyAxisAngle(D,d),b=bend(a,at,L.l1,L.l2,p),up=b.mid.clone().sub(a).normalize(),A=armTurns(sd,up,b.end.clone().sub(b.mid).normalize(),C,own?this.relaxed(S,a,at,p).multiply(own):q,H,P),u=up.applyQuaternion(C.clone().invert());
      return(A.fore===null?0:over(A.fore,'forearm turned'))+(A.arm===null?0:over(A.arm,'arm turned'))+over(A.wrist,'wrist bent',0)+over(Math.asin(max(-1,min(1,-u.z*sd)))*57.3,'arm across')+over(Math.asin(max(-1,min(1,-u.x)))*57.3,'arm behind')};
    // the elbow stays near where it was a moment ago, so it never jumps from one good place to another
    const was=(this.elbow[S]||0)*.86,score=d=>cost(d)+9*abs(d-was)+1.5*abs(d);let best=0,c=score(0);if(!was&&c<.01)return pole;for(let i=-24;i<=24;i++){const d=i*.1,x=score(d);if(x<c-1e-6){c=x;best=d}}
    for(let h=.05;h>.004;h/=2)for(const d of[best-h,best+h]){const x=score(d);if(x<c){c=x;best=d}}
    this.elbow[S]=abs(best)<.004?0:best;return pole.clone().applyAxisAngle(D,best)}
  // a heel leaves the ground when the ankle can bend no further, and the foot turns on its ball
  heel(S,a,f,pole){const L=this.lim[S+'UpperLeg'],i=S==='Left'?0:1,y=this.J.footYaw?.[i]||0,at=v(f.at),lift=Q(),fwd=V(cos(y),0,-sin(y)),side=V(sin(y),0,cos(y)),ball=v([.13,-.085,0]).applyAxisAngle(V(0,1,0),y);let e=0,q=f.q,p=at;
    for(let n=0;n<8;n++){const b=bend(a,p,L.l1,L.l2,pole),sh=b.mid.clone().sub(b.end).normalize(),toe=fwd.clone().applyQuaternion(q),x=Math.acos(max(-1,min(1,toe.dot(sh))))*57.3,low=90-LIMITS.ankle[1]+2;if(x>=low-.2)break;e+=(low-x)*.0145;
      lift.setFromAxisAngle(side,-e);q=f.q.clone().multiply(lift);p=at.clone().add(ball.clone().applyQuaternion(f.q)).sub(ball.clone().applyQuaternion(q))}
    return{at:p,q}}
  solve(s){const j=this.j,w=this.w={},put=(n,p,q)=>w[n]={p,q},from=(n,parent)=>j[n].clone().sub(j[parent]).applyQuaternion(w[parent].q).add(w[parent].p),I=Q();
    put('Hips',v(s.hips),s.hipsQ||I);put('Spine',from('Spine','Hips'),s.spineQ||I);put('Chest',from('Chest','Spine'),s.chestQ||I);put('Neck',from('Neck','Chest'),s.neckQ||I);put('Head',from('Head','Neck'),s.headQ||I);
    const C=w.Chest.q,A=s.aimQ||I;for(const q of['Left','Right']){put(q+'Shoulder',from(q+'Shoulder','Chest'),C);put(q+'UpperArm',from(q+'UpperArm',q+'Shoulder'),C)}
    // the rifle hangs from the right shoulder; both hands follow it
    const butt=j.butt.clone().sub(j.RightUpperArm).applyQuaternion(s.buttQ||C).add(w.RightUpperArm.p).add(v(s.butt||[0,0,0])),on=p=>p.clone().sub(j.butt).applyQuaternion(A).add(butt);this.on=on;
    const limb=(S,U,M,E,at,q,pole)=>{const L=this.lim[S+U],a=w[S+U].p,r=bend(a,at,L.l1,L.l2,pole);this.miss=max(this.miss,U==='UpperArm'?r.miss:0);this.legMiss=max(this.legMiss||0,U==='UpperLeg'?r.miss:0);
      w[S+U].q=Q().setFromRotationMatrix(hinge(r.mid.clone().sub(a),r.D,r.o).multiply(L.f1));put(S+M,r.mid,Q().setFromRotationMatrix(hinge(r.end.clone().sub(r.mid),r.D,r.o).multiply(L.f2)));put(S+E,r.end,q)};
    const pole=(S,i)=>s.elbows?.[i]?v(s.elbows[i]).normalize():this.lim[S+'UpperArm'].pole.clone().applyQuaternion(C);
    const rh=s.right?.(w,on,A),arm=(S,i,at,q,own)=>{const a=w[S+'UpperArm'].p,L=this.lim[S+'UpperArm'];at=apart(a,at,L.l1,L.l2,LIMITS['elbow bent'][1]+3);const p=this.ease(S,a,at,q,pole(S,i),C,own),B=this.J.body;if(own)q=this.relaxed(S,a,at,p).multiply(own);
      // a wrist bends only so far. Past that the hand gives way
      if(B){const b=bend(a,at,L.l1,L.l2,p),fo=b.end.clone().sub(b.mid).normalize(),al=v(B.hand[S]).applyQuaternion(q),x=Math.acos(max(-1,min(1,fo.dot(al))))-(LIMITS['wrist bent'][1]-1)/57.3;if(x>0)q=Q().setFromAxisAngle(al.clone().cross(fo).normalize(),x).multiply(q);
        const sd=S==='Left'?-1:1,t=armTurns(sd,b.mid.clone().sub(a).normalize(),fo,C,q,v(B.hand[S]),v(B.palm[S])).fore,[lo,hi]=LIMITS['forearm turned'],m=t===null?0:max(0,t-hi)-max(0,lo-t);if(m)q=Q().setFromAxisAngle(fo,-m*sd/57.2958).multiply(q)}
      limb(S,'UpperArm','LowerArm','Hand',at,q,p)};arm('Right',1,rh?rh.at:on(j.RightHand),rh?.q||A,rh?.own);
    w.Weapon=rh?{p:on(j.RightHand),q:A}:w.RightHand;if(j.Launcher)w.Launcher=s.launcher?.(w)||{p:from('Launcher','Chest'),q:C};else w.Launcher={p:w.Chest.p.clone(),q:C};
    const l=s.left?.(on,w,A);arm('Left',0,l?l.at:on(j.LeftHand),l?.q||A,l?.own);
    ['Left','Right'].forEach((S,i)=>{const f=s.feet[i];put(S+'UpperLeg',from(S+'UpperLeg','Hips'),I);const pl=v(f.pole).normalize(),L=this.lim[S+'UpperLeg'],h=this.heel(S,w[S+'UpperLeg'].p,{...f,at:apart(w[S+'UpperLeg'].p,v(f.at),L.l1,L.l2,156)},pl);limb(S,'UpperLeg','LowerLeg','Foot',h.at,h.q,pl)});
    // a finger turns about a line that belongs to the rifle's frame: a, in radians
    const c={...s.curl,...l?.curl,...rh?.curl},R=this.Rq,bendAt=(n,p,a,x,y,z)=>put(n,from(n,p),w[p].q.clone().multiply(R).multiply(turn(z*a,y*a,x*a)).multiply(R.clone().invert()));
    bendAt('LeftFingers','LeftHand',c.fingers||0,1,0,0);bendAt('LeftFingertips','LeftFingers',c.tips||0,1,0,0);bendAt('LeftThumb','LeftHand',c.thumb||0,0,1,0);bendAt('RightIndex','RightHand',(c.trigger||0)*.12,0,1,0);bendAt('RightIndexTip','RightIndex',(c.trigger||0)*1.05,0,1,0);
    this.w0=w.Weapon;const out={'Hips.position':w.Hips.p.toArray()};BONES.forEach(([n,p])=>out[n+'.quaternion']=(p?w[p].q.clone().invert().multiply(w[n].q):w[n].q.clone()).normalize().toArray());
    const local=(n,p)=>out[n+'.position']=w[n].p.clone().sub(w[p].p).applyQuaternion(w[p].q.clone().invert()).toArray();local('Weapon','RightHand');local('Launcher','Chest');
    out['magazine.position']=l?.mag?l.mag.toArray():[0,0,0];if(this.J.works){out['magazine.quaternion']=(l?.magQ||I).toArray();const k=s.bolt||0,B=this.J.works.bolt;out['bolt.position']=v(B.at).add(V(-(B.slide||0)*k,0,0)).applyQuaternion(R).add(v(this.J.rifleAt)).toArray();out['bolt.scale']=[max(.02,1-(B.hide||0)*k),1,1]}
    out['magazine.scale']=l?.hide?[.001,.001,.001]:[1,1,1];const B=this.J.bipod;if(B){const a=(s.bipod||0)*this.legs(B),k=mix(B.fold||1,1,s.bipod||0),w=mix(.34,1,s.bipod||0);out['bipod.quaternion']=this.legTurn(B,a).toArray();out['bipod.scale']=[k,k,w]}
    if(this.J.launcher?.tripod){const k=max(.001,s.tripod||0);out['tripod.scale']=[k,k,k]}this.w=w;return out}
  // a bipod swings on its hinge until its feet touch the ground. legs: how far that is in the pose just solved
  legTurn(B,a){const q=new THREE.Quaternion(...B.q);return q.clone().multiply(turn(a*B.way)).multiply(q.invert())}
  legs(B){const W=this.w0,h=v(B.hinge).sub(this.j.RightHand),d=v(B.foot).sub(v(B.hinge)),y=a=>h.clone().add(d.clone().applyQuaternion(this.legTurn(B,a))).applyQuaternion(W.q).add(W.p).y;
    let lo=0,hi=1.75;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(y(m)>.006)lo=m;else hi=m}return lo}
  bake(name,dur,loop,fn,fps=30){const n=Math.round(dur*fps),keys={},T=[];this.miss=this.legMiss=0;this.elbow={};if(loop)for(let i=0;i<n;i++)this.solve(fn(i/n));this.miss=this.legMiss=0; // a loop goes round once first, so its end fits its start
    for(let i=0;i<=n;i++){const o=this.solve(fn(loop&&i===n?0:i/n));T.push(i/n*dur);for(const k in o)(keys[k]||=[]).push(o[k])}
    const tr=[];for(const k in keys){const a=keys[k];if(k.endsWith('quaternion'))for(let i=1;i<a.length;i++)if(a[i].reduce((q,x,m)=>q+x*a[i-1][m],0)<0)a[i]=a[i].map(x=>-x);
      const still=a.every(f=>f.every((x,m)=>abs(x-a[0][m])<1e-5));tr.push(new(k.endsWith('quaternion')?THREE.QuaternionKeyframeTrack:THREE.VectorKeyframeTrack)(k,still?[0]:T,(still?[a[0]]:a).flat()))}
    const c=new THREE.AnimationClip(name,dur,tr);c.userData={loop,miss:this.miss,legMiss:this.legMiss,game:CLIPS[name]};return c}}

// ---------- the movements
// speed in m/s is how fast the game must move the soldier while the clip plays
export const CLIPS={aim:{loop:1},idle:{loop:1},
  walk_forward:{loop:1,speed:1.6},walk_back:{loop:1,speed:1.4},walk_left:{loop:1,speed:1.4},walk_right:{loop:1,speed:1.4},
  run_forward:{loop:1,speed:3.2},run_back:{loop:1,speed:2.4},run_left:{loop:1,speed:2.6},run_right:{loop:1,speed:2.6},
  crouch:{loop:1},crouch_forward:{loop:1,speed:1.4},crouch_back:{loop:1,speed:1.2},crouch_left:{loop:1,speed:1.2},crouch_right:{loop:1,speed:1.2},
  prone:{loop:1},prone_forward:{loop:1,speed:.6},prone_back:{loop:1,speed:.5},
  // under machine gun fire: flat on the ground, head down, unable to shoot
  pinned:{loop:1},
  jump:{loop:0,air:[.2,.806],height:.45},fire:{loop:0},reload:{loop:0},death:{loop:0},
  // anti-tank upgrade: bring the launcher up, hold it, fire it, put it back
  rocket_ready:{loop:0},rocket_aim:{loop:1},rocket_fire:{loop:0},rocket_stow:{loop:0},
  // engineers and medics: kneel with the rifle on its sling and work with both hands
  work:{loop:1},
  // riding: ducked, with high steps, up a ramp and through a low door. Then sitting on the bench, rifle between the knees with its muzzle down
  board:{loop:1,speed:1.6},sit:{loop:1},
  // machine gunners: long bursts from the ground with the gun on its bipod
  suppress:{loop:1},
  // people who work in a building, such as the mechanics of a repair bay. Only for soldiers that name them in dress(): see core/mechanics.js.
  // walking with a tool in both hands and with empty hands, running with empty hands, standing with empty hands, a power wrench low on a wheel, a torch and a fuel nozzle at a vehicle's side
  stroll:{loop:1,speed:1.6},walk_free:{loop:1,speed:1.6},run_free:{loop:1,speed:3.6},rest:{loop:1},wrench:{loop:1},weld:{loop:1},refuel:{loop:1},
  // the ground crew of an airfield: two wands that say come, stop and off you go. A heavy trolley, a shell in both arms, a can in each hand,
  // both hands on a load that goes up, and a crank: see core/crew-airfield.js
  beckon:{loop:1},halt:{loop:1},send:{loop:1},push:{loop:1,speed:1.2},pull:{loop:1,speed:.9},hug:{loop:1,speed:1.1},cans:{loop:1,speed:1.1},guide:{loop:0},crank:{loop:1},pick:{loop:0},give:{loop:0},stoop:{loop:0},heave:{loop:0},
  // people who load an aircraft (core/crew-heliport.js): pushing a heavy trolley, ducked under a rotor with empty hands or a tool, a rocket held upright.
  // Then the rocket off the trolley, down in front of its tube, walked in, and pushed home with the palm
  cart_push:{loop:1,speed:1.3},duck:{loop:1,speed:1.6},duck_tool:{loop:1,speed:1.6},carry:{loop:1,speed:1.4},lift:{loop:0},lower:{loop:0},feed:{loop:1,speed:.8},shove:{loop:0}};
export const FIELD=['beckon','halt','send','push','pull','hug','cans','guide','crank','pick','give','stoop','heave'];
export const TRADES=['stroll','walk_free','run_free','rest','wrench','weld','refuel','cart_push','duck','duck_tool','carry','lift','lower','feed','shove',...FIELD];
// a rocket in the hands: it lies along the line of a rifle, its tail in front. Metres from the right hand to the tip of its nose
export const NOSE=.17,PUSH=.38,RACK=1.02,LEVEL=[.30,1.2,.06]; // and how far it is pushed at the end, how high it lies before it is lifted, and where the right hand is when it lies in front of its tube
// the movements a soldier has: the rocket ones need a launcher, work needs a tool, suppress needs a bipod
export const clipNames=u=>Object.keys(CLIPS).filter(n=>(u.launcher||!n.startsWith('rocket'))&&(u.tool||n!=='work')&&(u.bipod||n!=='suppress')&&!TRADES.includes(n));
// where the hands of a man who guides or cranks are: heights of a load, and the middle of the crank from between his feet
export const GUIDE=[.80,1.80],CRANK=[.42,1.04,.17];
const DIR={forward:[1,0],back:[-1,0],left:[0,-1],right:[0,1]};
export function soldierClips(P){
  const j=P.j,fy=P.J.footYaw,foot=(i,y=0,p=0)=>turn(p,y).multiply(turn(0,-fy[i])),stand=(i,dy=0)=>({at:[j[S[i]+'Foot'].x,j[S[i]+'Foot'].y+dy,j[S[i]+'Foot'].z],q:turn(0,0),pole:P.lim[S[i]+'UpperLeg'].pole.toArray()}),S=['Left','Right'];
  const H=[j.Hips.x,j.Hips.y,j.Hips.z],LOW=turn(-.62,.42),out=[],breathe=t=>sin(t*TAU);
  // ready stance with the rifle up, exactly as modelled, plus breathing
  const aim=t=>({hips:[H[0],H[1]-.002+.002*breathe(t),H[2]],chestQ:turn(.006*breathe(t)),headQ:turn(.003*breathe(t)),aimQ:turn(.004*breathe(t+.1),.003*sin(t*TAU*2)),feet:[stand(0),stand(1)]});
  // relaxed, rifle lowered across the body, looking about
  const idle=t=>{const b=breathe(t*2),l=sin(t*TAU);return{hips:[H[0]-.01,H[1]-.004+.003*b,H[2]+.012*l],hipsQ:turn(.02,0,.012*l),spineQ:turn(.05,.03*l),chestQ:turn(.07+.008*b,.05*l),neckQ:turn(.06,.12*l),headQ:turn(-.02,.34*sin(t*TAU+.6)+.06*sin(t*TAU*2)),aimQ:LOW.clone().multiply(turn(.012*b)),butt:[.012,-.075+.003*b,.012],feet:[stand(0),stand(1)]}};
  // walking, running and crouch-walking share one gait
  const gait=(d,v0,o)=>t=>{const[fx,fz]=d,c=o.crouch||0,run=ss(1.7,3,v0),L=o.L,duty=o.duty,reach=min(L*duty,o.max),sw=sin(t*TAU),bob=cos(t*TAU*2),lead=[.0,.5];
    const feet=[0,1].map(i=>{const u=fr(t+lead[i]),z=(i?1:-1)*(.105+.03*c)*(abs(fz)?.95:1);let x,y=0,p=0;
      if(u<duty){const k=u/duty;x=reach*(.5-k);p=-.55*ss(.68,1,k)*max(0,fx)*(1-.4*c)+.16*(1-ss(0,.16,k))*max(0,fx);y=.075*ss(.68,1,k)*max(0,fx)*(1-.4*c)}
      else{const k=(u-duty)/(1-duty);x=reach*(-.5+ss(0,1,k)*.75+k*.25);const up=sin(k*PI);y=(.055+.07*run-.02*c)*up+(o.kick||0)*sin(Math.pow(k,.75)*PI)**2+.075*(1-ss(0,.4,k))*max(0,fx)*(1-.4*c);p=(-.55*(1-ss(.0,.55,k))+.16*ss(.6,1,k))*max(0,fx)*(1-.4*c)-.25*run*up*max(0,fx)}
      const yaw=(i?-.14:.06)+(abs(fz)?-fz*.12:0);
      return{at:[fx*x+(o.fwd?.[i]||0),.10+y,z+fz*x],q:foot(i,yaw,p),pole:[1,0,(i?.22:-.10)+(c?(i?.18:-.12):0)]}});
    const lean=-(o.lean||0)*fx,hy=o.hip+(run?.022:.014)*bob*-1*(1-.4*c);
    return{hips:[-.01+.012*run*fx,hy,.016*sw*(1-.5*c)],hipsQ:turn(lean*.4,.09*sw*fx,.03*sw),spineQ:turn(lean*.7-.2*c,.02*sw*fx),chestQ:turn(lean-.30*c,-.06*sw*fx*(1+run),-.01*sw),neckQ:turn(lean*.4-.12*c),headQ:turn(.01*bob),
      aimQ:o.low?turn(-.42+.03*bob,.40-.04*sw):turn(.010*bob,-.012*sw),butt:o.low?[.02,-.055+.012*bob,.006*sw]:[0,-.004+.004*bob,0],feet}};
  // low crouch on the back foot
  const crouchFeet=[{at:[.27,.10,-.15],q:foot(0,.06),pole:[1,.1,-.10]},{at:[-.27,.193,.16],q:foot(1,-.35,-.75),pole:[1,-.35,.42]}];
  const crouch=t=>{const b=breathe(t);return{hips:[-.05,.525+.002*b,.02],hipsQ:turn(-.12),spineQ:turn(-.22),chestQ:turn(-.26+.006*b),neckQ:turn(-.12),headQ:turn(.003*b),aimQ:turn(.004*breathe(t+.1),.003*sin(t*TAU*2)),feet:crouchFeet}};
  // flat on the ground, propped on the elbows
  const prone=(d,amt)=>t=>{const b=amt?0:breathe(t),sw=sin(t*TAU)*amt,legs=[0,1].map(i=>{const u=fr(t+i*.5),k=amt*(u<.6?.5-u/.6:-.5+ss(0,1,(u-.6)/.4))*.40*d,z=i?1:-1;return{at:[-1.285+.23*amt+k,.205+(u>=.6?.03*amt*sin((u-.6)/.4*PI):0),z*(.17+.06*amt)+sw*.02],q:foot(i,z*-.42,-1.32),pole:[.05,-1,z*(.95+.25*amt)]}});
    return{hips:[-.455+.01*sin(t*TAU*2)*amt,.232,.02*sw],hipsQ:turn(-1.36,0,.10*sw),spineQ:turn(-1.27,.04*sw),chestQ:turn(-1.17+.006*b,.05*sw,.05*sw),neckQ:turn(-.55),headQ:turn(-.02+.003*b),aimQ:turn(.004*b,.02*sw),buttQ:turn(-.35),butt:[.0,.030,0],elbows:[[-.15,-1,-.55],[-.15,-1,.75]],feet:legs,bipod:amt?0:1}};
  // pinned down: face in the dirt, rifle lying on its side, one hand holding the helmet, flinching as shots pass
  const pinned=t=>{const b=breathe(t*2),k=[.13,.21,.55,.84].reduce((s,c)=>s+Math.exp(-(((t-c)/.016)**2)),0);
    return{hips:[-.455,.238,0],hipsQ:turn(-1.47),spineQ:turn(-1.47),chestQ:turn(-1.46+.008*b,.05),neckQ:turn(-1.50-.05*k),headQ:turn(-1.30-.07*k,.0,.16),aimQ:turn(-.02,-.12,1.25),buttQ:turn(-1.0),butt:[.02,-.115,.05],
      elbows:[[-.1,.15,-1],[-.3,.05,1]],left:(on,w)=>({at:v([-.030,.170-.012*k,-.070]).applyQuaternion(w.Head.q).add(w.Head.p),q:turn(-.35,-.75,1.15)}),
      feet:[0,1].map(i=>{const z=i?1:-1;return{at:[-1.30,.115,z*.20],q:foot(i,z*-.95,-1.45),pole:[.1,-.1,z]}})}};
  // a unit that names its movements gets only those
  const only=P.J.only,add=(n,dur,fn,fps)=>{if(only?only.includes(n):!TRADES.includes(n))out.push(P.bake(n,dur,!!CLIPS[n].loop,fn,fps))};
  add('aim',3.2,aim);add('idle',7,idle);
  for(const k in DIR){const d=DIR[k],side=!!d[1];
    let v0=CLIPS['walk_'+k].speed,o={L:side?1.02:1.10,duty:.60,max:.66,hip:.868,lean:.05};add('walk_'+k,o.L/v0,gait(d,v0,o));
    v0=CLIPS['run_'+k].speed;o={L:side?1.55:k=='back'?1.6:2.05,duty:side?.40:.36,max:.80,hip:side?.835:.838,lean:.17,low:1};add('run_'+k,o.L/v0,gait(d,v0,o));
    v0=CLIPS['crouch_'+k].speed;o={L:side?.84:.98,duty:.60,max:.60,hip:.60,lean:.04,crouch:1,fwd:[.03,-.03]};add('crouch_'+k,o.L/v0,gait(d,v0,o))}
  {const v0=CLIPS.board.speed,step=gait([1,0],v0,{L:1.02,duty:.60,max:.60,hip:.70,lean:.10,crouch:.85,low:1,fwd:[.02,-.02]});add('board',1.02/v0,t=>{const p=step(t);return{...p,feet:p.feet.map((f,i)=>{const u=fr(t+[0,.5][i]),up=u>.6?sin((u-.6)/.4*PI):0;return{...f,at:[f.at[0],f.at[1]+.10*up,f.at[2]]}})}});
    add('sit',5,t=>{const b=breathe(t);return{hips:[-.06,.50,0],hipsQ:turn(.10),spineQ:turn(.02),chestQ:turn(-.10+.006*b),neckQ:turn(-.12),headQ:turn(-.10+.02*sin(t*TAU),.25*sin(t*TAU)),aimQ:turn(-.75,.30,.0),butt:[.05,-.09,-.02],feet:[0,1].map(i=>{const z=i?1:-1;return{at:[.40,.10,z*.15],q:foot(i,z*-.12),pole:[.7,1,z*.12]}})}})}
  add('crouch',3.2,crouch);add('prone',3.4,prone(1,0));add('prone_forward',.72/.6,prone(1,1));add('prone_back',.72/.5,prone(-1,1));add('pinned',4,pinned);
  if(P.J.bipod)add('suppress',3,t=>{const s=t*3,on=s<1.1||s>1.5&&s<2.2,k=on?1-.75*fr(s*10):0,a=prone(1,0)(0);return{...a,chestQ:a.chestQ.clone().multiply(turn(.007*k)),headQ:turn(-.02+.005*k),aimQ:turn(.004*k,.012*sin(t*TAU)),butt:[-.007*k,.030,0]}});
  // blend two whole poses
  const blend=(a,b,t)=>{if(t<=0)return a;if(t>=1)return b;const q=(k)=>(a[k]||Q()).clone().slerp(b[k]||Q(),t),l=(m,n)=>v(m||[0,0,0]).lerp(v(n||[0,0,0]),t).toArray();
    return{hips:l(a.hips,b.hips),hipsQ:q('hipsQ'),spineQ:q('spineQ'),chestQ:q('chestQ'),neckQ:q('neckQ'),headQ:q('headQ'),aimQ:q('aimQ'),butt:l(a.butt,b.butt),feet:[0,1].map(i=>({at:l(a.feet[i].at,b.feet[i].at),q:a.feet[i].q.clone().slerp(b.feet[i].q,t),pole:l(a.feet[i].pole,b.feet[i].pole)}))}};
  // jump: dip, push off, tuck, land. The game adds the height; CLIPS.jump.air says when the feet are off the ground
  const base=aim(0),dip=(y,c)=>({...base,hips:[-.02,H[1]-y,0],hipsQ:turn(-.10*c),spineQ:turn(-.16*c),chestQ:turn(-.18*c),neckQ:turn(-.08*c),feet:base.feet}),off={...base,hips:[.02,H[1]+.012,0],feet:[{at:[.10,.180,-.12],q:foot(0,.05,-.55),pole:[1,0,-.1]},{at:[-.12,.185,.13],q:foot(1,-.2,-.6),pole:[1,0,.25]}]},
    tuck={...dip(.0,.8),hips:[0,H[1],0],butt:[0,-.01,0],feet:[{at:[.16,.33,-.12],q:foot(0,.05,-.18),pole:[1,.1,-.1]},{at:[-.16,.30,.13],q:foot(1,-.2,-.5),pole:[1,0,.25]}]},pre={...base,hips:[.0,H[1]-.01,0],feet:[{at:[.13,.12,-.13],q:foot(0,.05,.06),pole:[1,0,-.1]},{at:[-.12,.12,.14],q:foot(1,-.3,.0),pole:[1,0,.25]}]};
  const J=[[0,base],[.12,dip(.15,1)],[.2,off],[.44,tuck],[.78,pre],[.806,pre],[.90,dip(.17,1.1)],[1.2,base]];
  add('jump',1.2,t=>{t*=1.2;let i=0;while(i<J.length-2&&t>J[i+1][0])i++;return blend(J[i][1],J[i+1][1],ss(J[i][0],J[i+1][0],t))});
  add('fire',.12,t=>{const k=t<.18?t/.18:(1-(t-.18)/.82)**2,a=aim(0);return{...a,curl:{trigger:1},bolt:ss(0,.28,t)*(1-ss(.36,.72,t)),chestQ:turn(.010*k),headQ:turn(.004*k),aimQ:turn(.013*k,-.004*k),butt:[-.013*k,.002*k,0]}},100);
  // a hand somewhere else on the weapon: the hand's own point c goes to point p, turned by q. All three in the rifle's frame
  const Rq=P.Rq,R0=P.J.rifleAt&&v(P.J.rifleAt),spotOn=(hand,c,p,q)=>{const m=Rq.clone().multiply(q).multiply(Rq.clone().invert()),h=j[hand].clone().sub(R0).applyQuaternion(Rq.clone().invert()).sub(v(c)).applyQuaternion(q).add(v(p));return{at:h.applyQuaternion(Rq).add(R0),q:m}};
  // positions along a time line: [[time, name], ...]. Gives the two it is between, and how far
  const between=(S,t)=>{let i=0;while(i<S.length-2&&t>S[i+1][0])i++;return[S[i][1],S[i+1][1],ss(S[i][0],S[i+1][0],t)]};
  const K=P.J.works;
  if(K){
    // reload after the last round, true to the weapon. The rifle comes up in front of the face, where the soldier can see the magazine well.
    // catch: the bolt has stayed open, and the left hand slaps the catch on the left side to close it.
    // handle: the magazine rocks in on its front edge, then the right hand pulls the charging handle on the right side and lets go
    const pull=K.reload==='handle',D=pull?3.2:2.6,M=K.mag,side=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,1,0),V(0,0,1),V(1,0,0))),C=[.290,-.020,.002],
      hold=(x,y,z,tip=0)=>spotOn('LeftHand',C,[M[0]+x,M[1]+y,M[2]+z],turn(tip).multiply(side)),
      T=pull?{open:.09,grab:.13,rock:.18,out:.24,away:.31,back:.42,near:.50,seat:.56,lock:.60,home:.70}:{open:.10,grab:.15,rock:.17,out:.24,away:.32,back:.46,near:.56,seat:.63,lock:.65,home:.86};
    const set={grip:{at:j.LeftHand,q:Q()},beside:hold(0,-.015,-.07),mag:hold(0,0,0),rocked:pull?hold(.045,.012,0,.42):hold(-.002,-.012,0),out:hold(pull?.05:-.02,-.13,-.03,pull?.35:-.10),low:hold(-.05,-.24,-.10,.1),
      under:hold(pull?.05:-.012,-.10,-.015,pull?.35:-.06),catch:spotOn('LeftHand',[.290,-.036,.012],[.052,-.030,-.026],turn(.45).multiply(side)),near:spotOn('LeftHand',[.290,-.036,.012],[.060,-.040,-.075],turn(.40).multiply(side))};
    const S=[[0,'grip'],[T.open,'beside'],[T.grab,'mag'],[T.rock,'rocked'],[T.out,'out'],[T.away,'low'],[T.away+.06,'pouch'],[T.back-.04,'pouch'],[T.near-.01,'low2'],[T.near+.03,'under'],[T.seat,'rocked'],[T.lock,'mag'],[T.lock+.03,'mag'],...pull?[[T.home-.045,'beside2'],[T.home+.005,'grip'],[1,'grip']]:[[.725,'near'],[.755,'catch'],[.775,'catch'],[.80,'near2'],[T.home+.04,'grip'],[1,'grip']]];
    // how open the hand is: 0 round the handguard, 1 flat. Round the magazine it is a little wider than round the handguard
    const O=[[0,0],[.03,.75],[T.open,.8],[T.grab,.16],[T.away+.05,.16],[T.away+.08,.8],[T.back-.06,.7],[T.back-.02,.16],[T.lock+.02,.16],[T.lock+.045,.8],...pull?[[T.home-.03,.8],[T.home,0],[1,0]]:[[.735,.95],[.775,.95],[T.home,.7],[T.home+.04,0],[1,0]]],wide=t=>{const[a,b,k]=between(O,t);return mix(a,b,k)};
    const H=K.handle&&spotOn('RightHand',[.004,-.108,-.024],K.handle,turn(.30,.10,-.62)),pulled=t=>pull?ss(.80,.855,t)*(1-ss(.865,.885,t)):1-ss(.752,.768,t);
    const marks=pull?{magOut:T.rock,magIn:T.lock,bolt:.82}:{magOut:T.rock,magIn:T.seat,bolt:.755};
    add('reload',D,t=>{const c=ss(0,.11,t)*(1-ss(.90,1,t)),hit=x=>Math.exp(-(((t-x)/.012)**2)),jolt=.035*hit(T.seat+.004)+(pull?-.03*hit(.86):.02*hit(.755)),a=aim(0),work=pull?ss(.70,.77,t)*(1-ss(.89,.97,t)):0;
      return{...a,chestQ:turn(-.03*c),neckQ:turn(-.08*c),headQ:turn(-.26*c,-.04*c),aimQ:turn((.34-.04*work)*c+jolt,(.24+.12*work)*c,(.62-.72*work)*c),butt:[(.075-.045*work)*c,(.045-.060*work)*c,(.045-.045*work)*c],bolt:pulled(t),curl:{trigger:work},elbows:[c>.02?[.1-.5*c,-1,-.42-.5*c]:null,work>0?[-.5,-1,.7]:null],
        right:work>0?(w,on,A)=>{const p=on(j.RightHand),h=H.at.clone().add(V(-K.bolt.slide*ss(.80,.855,t)-.03*ss(.86,.90,t),0,0).applyQuaternion(Rq)),k=work;return{at:p.lerp(on(h),k).add(V(0,.02*sin(k*PI),.075*sin(k*PI))),q:A.clone().multiply(Q().slerp(H.q,k))}}:null,
        left:(on,w,A)=>{const e={at:V(),q:Q()},pouch={at:j.pouch.clone().sub(j.Chest).applyQuaternion(w.Chest.q).add(w.Chest.p),q:w.Chest.q.clone().multiply(Rq).multiply(turn(-.5,.5,.25)).multiply(side).multiply(Rq.clone().invert())};
          const get=n=>{n=n.replace('2','');return n==='pouch'?pouch:{at:on(set[n].at),q:A.clone().multiply(set[n].q)}},[x,y,k]=between(S,t),p=get(x),q=get(y);e.at.copy(p.at).lerp(q.at,k);e.q.copy(p.q).slerp(q.q,k);
          const u=wide(t),o={at:e.at,q:e.q,curl:{fingers:.62*u,tips:1.05*u,thumb:.55*u}};
          // the magazine goes wherever the hand that holds it goes
          if(t>T.grab&&t<T.lock){const Ai=A.clone().invert(),q1=Ai.clone().multiply(e.q),m=q1.clone().multiply(set.mag.q.clone().invert()),a1=e.at.clone().sub(on(V())).applyQuaternion(Ai);o.magQ=m;o.mag=a1.sub(set.mag.at.clone().applyQuaternion(m))}
          o.hide=t>T.away+.055&&t<T.back-.035;return o}}});
    out[out.length-1].userData.marks=marks}
  else{
  // reload: rifle canted in, left hand strips the magazine, drops it, fetches a new one from the chest, seats it, slaps the bolt catch
  const well=j.magazine.clone().add(V(-.035,-.115,-.040)),bolt=j.magazine.clone().add(V(-.095,.115,-.075)),steps=[[0,'grip'],[.13,'well'],[.21,'well'],[.29,'low'],[.40,'pouch'],[.48,'pouch'],[.62,'under'],[.70,'well'],[.745,'well'],[.845,'bolt'],[.88,'bolt'],[1,'grip']];
  add('reload',2.2,t=>{const c=ss(0,.12,t)*(1-ss(.86,1,t)),slap=.03*Math.exp(-(((t-.71)/.02)**2)),a=aim(0);
    return{...a,chestQ:turn(-.05*c),neckQ:turn(-.10*c),headQ:turn(-.30*c*(1-.4*ss(.5,.7,t)),-.05*c),aimQ:turn(.20*c+slap,.10*c,-.42*c),butt:[.02*c,-.03*c,-.01*c],
      left:(on,w,A)=>{const spot={grip:()=>on(j.LeftHand),well:()=>on(well),low:()=>on(well.clone().add(V(-.12,-.06,-.05))),under:()=>on(well.clone().add(V(-.03,-.05,-.02))),bolt:()=>on(bolt),
          pouch:()=>j.pouch.clone().sub(j.Chest).applyQuaternion(w.Chest.q).add(w.Chest.p)};
        let i=0;while(i<steps.length-2&&t>steps[i+1][0])i++;const k=ss(steps[i][0],steps[i+1][0],t),at=spot[steps[i][1]]().lerp(spot[steps[i+1][1]](),k);
        const palm=ss(.05,.13,t)*(1-ss(.90,1,t)),q=A.clone().multiply(turn(-.10*palm,.15*palm,.30*palm)),held=t>.19&&t<.72,mag=held?at.clone().sub(on(well)).applyQuaternion(A.clone().invert()):null;
        return{at,q,mag,hide:t>.40&&t<.47}}}});}
  // death: knees go, falls onto the back
  const down={hips:[-.36,.262,.03],hipsQ:turn(1.30,.10),spineQ:turn(1.18,.12),chestQ:turn(1.05,.16,.05),neckQ:turn(1.10,.30),headQ:turn(1.22,.55),aimQ:turn(-.13,.42,-.9),butt:[-.02,.05,-.05],feet:[{at:[.33,.115,-.24],q:foot(0,.35,1.15),pole:[.35,1,-.55]},{at:[.42,.125,.22],q:foot(1,-.45,1.25),pole:[.25,1,.8]}]},
    knees={hips:[-.12,.56,.02],hipsQ:turn(.16,.05),spineQ:turn(.10,.10),chestQ:turn(.02,.14,.06),neckQ:turn(-.15),headQ:turn(-.35,.1),aimQ:turn(-.35,.35),butt:[0,-.06,0],feet:[{at:[.24,.10,-.15],q:foot(0,.15,.0),pole:[1,.3,-.35]},{at:[-.14,.12,.17],q:foot(1,-.55,-.25),pole:[1,.2,.7]}]},
    hit={...base,hips:[-.03,H[1]-.02,.01],chestQ:turn(.12,-.12),spineQ:turn(.06,-.05),neckQ:turn(-.05),headQ:turn(.10,-.1),aimQ:turn(.12,-.05)};
  const D=[[0,base],[.10,hit],[.52,knees],[1.02,down],[1.14,{...down,hips:[-.36,.278,.03]}],[1.24,down],[1.6,down]];
  add('death',1.6,t=>{t*=1.6;let i=0;while(i<D.length-2&&t>D[i+1][0])i++;const k=(t-D[i][0])/(D[i+1][0]-D[i][0]),e=i==2?k*k:ss(0,1,k);return blend(D[i][1],D[i+1][1],e)});
  // rocket launcher. Its own frame: origin where it rests on the shoulder, x along the tube, y up.
  // P.J.launcher says where it sits on the back (q), where it rests on the shoulder, and where each hand goes
  const SLING=[-.09,.16,.05]; // from the right shoulder, in the chest's frame
  const flat=turn(-1.28,.62,.0),hang=[.035,-.13,-.075],G=P.J.launcher,C0=V(.286,-.002,0),C1=V(-.023,-.10,0); // C0, C1: what the left and right hands close round, in the rifle's frame
  if(G){const Lq=new THREE.Quaternion(...G.q),Rq=new THREE.Quaternion(...G.rifleQ);
  const place=(w,k,aimQ,kick=0)=>{const C=w.Chest,at=p=>v(p).sub(j.Chest).applyQuaternion(C.q).add(C.p),a=at(P.J.Launcher),b=at(G.rest),m=sin(k*PI);
    return{p:a.lerp(b,k).add(V(.06*m-kick,.18*m,.24*m)),q:C.q.clone().multiply(Lq).slerp(aimQ,k)}};
  // where a hand sits on the launcher: the same grip it has on the rifle, moved along the tube
  const hold=(F,hand,off)=>({at:v(off).add(v(hand==='Right'?G.gripR:G.gripL)).applyQuaternion(F.q).add(F.p),q:F.q.clone().multiply(Rq.clone().invert())});
  // the left hand can also close round an upright handle: at, and how the hand is turned
  const grab2=(F,at,tq,hand='Left')=>({at:v(hand==='Left'?G.gripL:G.gripR).sub(hand==='Left'?C0:C1).applyQuaternion(tq).add(v(at)).applyQuaternion(F.q).add(F.p),q:F.q.clone().multiply(tq).multiply(Rq.clone().invert())});
  const upright=turn(0,2.1).multiply(turn(PI/2)),leftOn=F=>G.leftAt?grab2(F,G.leftAt,upright):hold(F,'Left',G.offL);
  // the elbows move over from how he holds his rifle, so they never jump: first up in front, then down under the launcher
  const own=S=>P.lim[S+'UpperArm'].pole.clone(),elb=(l,g,u)=>[own('Left').lerp(V(.1,-1,-.45).normalize(),ss(.2,.8,l)).toArray(),own('Right').lerp(V(1,.25,.45).normalize(),ss(0,1,g)).lerp(V(0,-1,.75).normalize(),ss(.05,.95,u)).toArray()];
  // the right hand goes over the shoulder to the sling, not into the middle of the back where nobody can reach. It pulls the launcher round and slides down to its grip
  const draw=(w,on,A,h,g,u)=>{const a=w.RightUpperArm.p,S=V(...SLING).applyQuaternion(w.Chest.q).add(a),pole=elb(0,g,u)[1];
    if(u<.02)return P.reach('Right',a,on(j.RightHand),A,S,pole,g,null,V(.17,.05,.06).multiplyScalar(sin(g*PI)));return P.reach('Right',a,S,P.relaxed('Right',a,S,v(pole)),h.at,pole,ss(.02,.9,u),h.q,V(.0,0,.06*sin(ss(.02,.9,u)*PI)))};
  const rocket=(o={})=>{const{low=1,grab=1,up=1,fore=1,kick=0,b=0}=o,a=aim(0),aq=turn(.004*b+.05*kick),F=w=>place(w,up,aq,kick*.03);
    return{...a,hips:[H[0]-.01*kick,H[1]-.012*up+.002*b,H[2]],spineQ:turn(.02*up-.03*kick),chestQ:turn(.05*up+.006*b+.05*kick,-.30*sin(grab*PI*.5)*(1-up)-.05*up),neckQ:turn(-.03*up,.05*up),headQ:turn(.003*b-.02*up,.04*up,.10*up),
      aimQ:Q().slerp(flat,low),butt:hang.map(x=>x*low),elbows:elb(up,grab,up),
      launcher:w=>{const f=F(w);return{p:f.p,q:f.q.clone().multiply(Lq.clone().invert())}},
      right:(w,on,A)=>{const h=hold(F(w),'Right',G.offR);return draw(w,on,A,h,grab,up)},
      left:(on,w,A)=>{const h=leftOn(F(w));return P.reach('Left',w.LeftUpperArm.p,on(j.LeftHand.clone().add(V(-.07*low,0,0))),A,h.at,elb(up,grab,up)[0],fore,h.q)}}};
  // heavy missile on a tripod: take the tube off the back, kneel, set it on the tripod and take the controls
  const crew=(o={})=>{const{low=1,grab=1,up=1,ctrl=1,kneel=1,fore=1,b=0,kick=0}=o,a=blend(aim(0),crouch(0),kneel),I=Q(),F=w=>{const C=w.Chest,A=v(P.J.Launcher).sub(j.Chest).applyQuaternion(C.q).add(C.p),m=sin(up*PI);
      return{p:A.lerp(v(G.tripod),up).add(V(-.05*m,.34*m,.28*m)),q:C.q.clone().multiply(Lq).slerp(I,up)}};
    return{...a,chestQ:(a.chestQ||Q()).clone().multiply(turn(.004*b+.012*kick,-.25*sin(grab*PI*.5)*(1-up))),neckQ:(a.neckQ||Q()).clone().multiply(turn(-.10*ctrl)),aimQ:Q().slerp(flat,low),butt:hang.map(x=>x*low),tripod:ss(.80,.98,up),
      elbows:elb(fore,grab,up),
      launcher:w=>{const f=F(w);return{p:f.p,q:f.q.clone().multiply(Lq.clone().invert())}},
      right:(w,on,A)=>{const f=F(w),h=hold(f,'Right',[.02-.55*up,G.under,0]),c=grab2(f,G.controls[1],I,'Right'),q=h.q.clone().slerp(c.q,ctrl),at=h.at.lerp(c.at,ctrl);return draw(w,on,A,{at,q},grab,up)},
      left:(on,w,A)=>{const c=grab2(F(w),G.controls[0],upright);return P.reach('Left',w.LeftUpperArm.p,on(j.LeftHand.clone().add(V(-.07*low,0,0))),A,c.at,elb(fore,grab,up)[0],fore,c.q)}}};
  const ready=G.tripod?t=>crew({low:ss(0,.24,t),grab:ss(.06,.28,t),up:ss(.29,.78,t),kneel:ss(.38,.74,t),ctrl:ss(.72,.92,t),fore:ss(.70,.97,t)}):t=>rocket({low:ss(0,.34,t),grab:ss(.04,.46,t),up:ss(.44,.88,t),fore:ss(.46,.94,t)});
  const long=G.tripod?2.8:1.6,hold0=G.tripod?crew:rocket;add('rocket_ready',long,ready);add('rocket_aim',3.2,t=>hold0({b:breathe(t)}));
  add('rocket_fire',.7,t=>hold0({kick:t<.07?t/.07:(1-(t-.07)/.93)**3}));// putting it back is taking it off, run backwards
  const up=out.find(c=>c.name==='rocket_ready');if(up){const c=up.clone();c.name='rocket_stow';c.userData={...up.userData,game:CLIPS.rocket_stow};for(const k of c.tracks){const n=k.getValueSize(),v=k.values,a=[];for(let i=v.length/n-1;i>=0;i--)a.push(...v.slice(i*n,i*n+n));k.values=Float32Array.from(a);k.times=k.times.map((_,i,t)=>long-t[t.length-1-i]);if(k.times.length===1)k.times[0]=0}out.push(c)}}
  if(only?.some(n=>TRADES.includes(n))){
    // an arm that hangs beside the body: swing forward (radians), how far the elbow is bent. The hand turns with the forearm, its palm to the thigh
    const hang1=(S,sw,b)=>w=>{const z=S==='Left'?-1:1,p=w[S+'UpperArm'].p,at=p.clone().add(V(.02+.50*sin(sw)+.05*b,-.50*cos(sw)+.09*b,z*.055)),fore=j[S+'Hand'].clone().sub(j[S+'LowerArm']).normalize(),dir=V(sin(sw)+.30+b,-cos(sw),-z*.06).normalize(),q=Q().setFromUnitVectors(fore,dir);
      if(z<0)q.premultiply(Q().setFromAxisAngle(dir,1.15));return{at,q,curl:z<0?{fingers:.35,tips:.45,thumb:.3}:{}}};
    const free=(p,sw,b)=>({...p,right:hang1('Right',-sw,b),left:(on,w)=>hang1('Left',sw,b)(w),elbows:[[-1,-.1,-.35],[-1,-.1,.35]],aimQ:LOW});
    const o={L:1.16,duty:.60,max:.68,hip:.868,lean:.05,low:1},step=gait([1,0],1.6,o);
    add('stroll',o.L/1.6,step);add('walk_free',o.L/1.6,t=>free(step(t),-.42*cos(t*TAU),.16));
    // running with empty hands: elbows bent at a right angle, each arm against the leg on its side, a little tighter in front than behind.
    // The foot is on the ground for about a third of the time and the heel comes up behind
    const pump=(S,sw)=>w=>{const z=S==='Left'?-1:1,L=P.lim[S+'UpperArm'],p=w[S+'UpperArm'].p,e=1.55+.30*sw,at=p.clone().add(V(sin(sw),-cos(sw),z*.16).setLength(L.l1)).add(V(sin(sw+e),-cos(sw+e),-z*(.16+.22*max(0,sw))).setLength(L.l2)),pole=V(-cos(sw),-sin(sw),z*.12).normalize();return{at,q:P.relaxed(S,p,at,pole),curl:z<0?{fingers:.15,tips:.2,thumb:.15}:{}}};
    const r={L:2.45,duty:.35,max:.84,hip:.842,lean:.13,low:1,kick:.17},run=gait([1,0],3.6,r);
    add('run_free',r.L/3.6,t=>{const sw=-.62*cos(t*TAU)-.12;return{...run(t),right:pump('Right',-sw-.24),left:(on,w)=>pump('Left',sw)(w),elbows:[[-1,-.2,-.12],[-1,-.2,.12]],aimQ:LOW}});
    add('rest',6,t=>{const b=breathe(t*2);return free({hips:[H[0]-.02,H[1]-.002+.002*b,H[2]+.010*breathe(t)],spineQ:turn(.05),chestQ:turn(.08+.006*b),neckQ:turn(.05,.08*breathe(t)),headQ:turn(-.03,.22*breathe(t)),feet:[stand(0),stand(1)]},.02*b,.10)});
    // three wheel nuts, one after the other: set the wrench on, a burst that shakes it, off again
    add('wrench',6,t=>{const n=3,k=fr(t*n),i=Math.floor(t*n)%n,a=crouch(0),spot=[[0,0],[.17,.06],[.05,.20]],go=ss(0,.24,k),p=[0,1].map(e=>mix(spot[(i+n-1)%n][e],spot[i][e],go)),off=.09*sin(go*PI),on=ss(.26,.32,k)*(1-ss(.84,.92,k)),q=on*sin(t*6*TAU*9);
      return{...a,hips:[-.06,.52,.02],spineQ:turn(-.26,.03),chestQ:turn(-.36,.05+.10*p[0]),neckQ:turn(-.26),headQ:turn(-.24,.05),aimQ:turn(-.10+.004*q,.0),butt:[-.15-off,-.27+p[1]+.003*q,-.03-p[0]*.6],curl:{trigger:on},elbows:[[-.2,-1,-.6],[-.55,-.7,.8]]}});
    // a slow bead along a seam, and a pause to look at it
    add('weld',8,t=>{const back=ss(.80,.86,t)*(1-ss(.94,1,t)),x=t<.80?t/.8:1-ss(.84,.98,t),a=aim(0),s=sin(t*TAU*7);
      return{...a,hips:[H[0]+.02,H[1]-.035,H[2]],hipsQ:turn(-.05),spineQ:turn(-.12),chestQ:turn(-.17+.03*back,.04-.10*x),neckQ:turn(-.12),headQ:turn(-.20+.06*back,.02,.05*back),aimQ:turn(-.12,.02),butt:[-.11-.08*back,-.13+.006*s,-.09+.14*x],elbows:[[-.1,-1,-.5],[-.45,-1,.7]],curl:{trigger:1-back}}});
    // the coupling is on and the fuel runs: he holds it still, shifts his weight and looks round
    add('refuel',7,t=>{const b=breathe(t*2),l=breathe(t),a=aim(0);return{...a,hips:[H[0],H[1]-.012,H[2]+.018*l],hipsQ:turn(-.02,0,.014*l),spineQ:turn(-.03),chestQ:turn(-.04+.005*b,.02*l),neckQ:turn(-.04,.10*l),headQ:turn(-.12+.05*breathe(t+.3),.34*breathe(t+.1)),aimQ:turn(-.03),butt:[-.06,-.245,-.03],elbows:[[-.1,-1,-.45],[-.6,-1,.6]],curl:{trigger:1}}});
    // ---------- the ground crew of an airfield. A hand closes round a point `at`, turned by tq: both in the man's own directions
    if(only.some(n=>FIELD.includes(n))){const iq=Rq.clone().invert(),gR=j.RightHand.clone().sub(R0).applyQuaternion(iq),gL=j.LeftHand.clone().sub(R0).applyQuaternion(iq),
      hand=(S,at,tq,curl)=>({at:(S==='Left'?gL.clone().sub(C0):gR.clone().sub(C1)).applyQuaternion(tq).add(v(at)),q:tq.clone().multiply(iq),curl}),
      // palms up with the fingers forward, palms down on a bar, and a handle carried at the side
      UPR=turn(0,0,PI/2),UPL=turn(0,PI/2),OVR=turn(0,0,-PI/2),OVL=turn(0,-PI/2).multiply(turn(0,0,PI)),SIR=turn(-PI/2),SIL=turn(0,0,PI/2),OPEN={fingers:.25,tips:.25,thumb:.4},
      meet=(S,w,a,b,k,pole)=>({...P.reach(S,w[S+'UpperArm'].p,a.at,a.q,b.at,pole||[-.55,-1,S==='Left'?-.35:.35],k,b.q),curl:k>.5?b.curl:a.curl}),
      both=(p,R,L,el=[[-.55,-1,-.35],[-.55,-1,.35]])=>({...p,aimQ:LOW,right:w=>R(w),left:(on,w)=>L(w),elbows:el}),
      // knees and hips share the work and the back stays straight. k: 0 upright, 1 right down
      bow=(k,a=1)=>({hips:[H[0]-.02-.16*k*a,H[1]-.004-.17*k,H[2]],hipsQ:turn(-.30*k*a),spineQ:turn(-.44*k*a),chestQ:turn(-.52*k*a),neckQ:turn(-.38*k*a),headQ:turn(-.20*k),feet:[stand(0),stand(1)]}),
      armsUp=(x,y,z)=>[w=>hand('Right',[x,y,z],UPR,OPEN),w=>hand('Left',[x,y,-z],UPL,OPEN)],hangs=[w=>hang1('Right',.02,.10)(w),w=>hang1('Left',.02,.10)(w)],
      grips2=(sw=0)=>{const g=(S,z)=>w=>{const p=w[S+'UpperArm'].p;return hand(S,[p.x+.02+sw*z,p.y-.565,p.z+z*.045],S==='Left'?SIL:SIR)};return[g('Right',1),g('Left',-1)]};
    // wands: the forearm swings up and back, the upper arm stays out to the side. a: angle of the forearm, 0 forward, up from there
    const wand=(S,a,out=.24,up=.02)=>w=>{const z=S==='Left'?-1:1,p=w[S+'UpperArm'].p,e=V(p.x+.03,p.y+up,p.z+z*out),d=V(cos(a),sin(a),z*.10).normalize();return hand(S,e.addScaledVector(d,.30).toArray(),S==='Left'?turn(a-.35).multiply(turn(-.1,-PI/2)).multiply(turn(PI/2)):turn(a-PI/2+.30))},
      wide=[[-.05,-.12,-1],[-.05,-.12,1]],upright2=t=>({hips:[H[0]-.01,H[1]-.003+.003*breathe(t),H[2]],spineQ:turn(.03),chestQ:turn(.04+.01*breathe(t)),neckQ:turn(.02),headQ:turn(-.01,.05*sin(t*TAU)),feet:[stand(0),stand(1)]});
    add('beckon',1.5,t=>{const a=1.0-.75*cos(t*TAU);return both(upright2(t),wand('Right',a),wand('Left',a),wide)});
    add('halt',2.4,t=>{const k=.5-.5*cos(t*TAU),X=(S,z)=>w=>{const p=w[S+'UpperArm'].p;return hand(S,[p.x+.10,p.y+.40,p.z+z*mix(.16,-.02,k)],S==='Left'?turn(.0,0,mix(.1,.62,k)).multiply(turn(0,-PI/2)).multiply(turn(PI/2)):turn(.0,0,mix(-.1,-.62,k)))};return both(upright2(t),X('Right',1),X('Left',-1),[[.1,-.3,-1],[.1,-.3,1]])});
    add('send',1.8,t=>{const a=1.05-.6*cos(t*TAU);return both({...upright2(t),headQ:turn(-.01,-.30)},w=>{const p=w.RightUpperArm.p;return hand('Right',[p.x+.10,p.y+.02+.02*breathe(t),p.z+.50],turn(0,-PI/2).multiply(turn(-1.1)))},wand('Left',a),[[-.05,-.12,-1],[-.3,-1,.2]])});
    // leaning on a bar at hip height, short steps, pushing from the back foot
    {const q={L:.90,duty:.64,max:.60,hip:.825,lean:.20,low:1},go2=gait([1,0],1.2,q);add('push',q.L/1.2,t=>{const p=go2(t);return both({...p,hips:[p.hips[0]-.10,p.hips[1],p.hips[2]],neckQ:turn(-.05),headQ:turn(.05)},w=>hand('Right',[.47,1.0,.20],OVR),w=>hand('Left',[.47,1.0,-.20],OVL),[[-.5,-1,-.55],[-.5,-1,.55]])})}
    // the same bar, walking backwards: he hangs back and draws it after him
    {const q={L:.72,duty:.66,max:.50,hip:.835,lean:.045,low:1},go2=gait([-1,0],.9,q);add('pull',q.L/.9,t=>{const p=go2(t);return both({...p,hips:[p.hips[0]-.02,p.hips[1],p.hips[2]],neckQ:turn(-.02),headQ:turn(-.04)},w=>hand('Right',[.47,1.0,.20],OVR),w=>hand('Left',[.47,1.0,-.20],OVL),[[-.5,-1,-.55],[-.5,-1,.55]])})}
    const HUG=[.33,1.085,.16],hug=armsUp(...HUG);
    {const q={L:.86,duty:.64,max:.56,hip:.855,lean:-.03,low:1},go2=gait([1,0],1.1,q);add('hug',q.L/1.1,t=>{const p=go2(t),y=.010*cos(t*TAU*2);return both({...p,neckQ:turn(.02),headQ:turn(-.02)},...armsUp(HUG[0],HUG[1]-y,HUG[2]))});
      add('cans',q.L/1.1,t=>{const p=go2(t),s=.03*cos(t*TAU);return both({...p,chestQ:turn(-.03),neckQ:turn(.0),headQ:turn(-.02)},...grips2(s),[[-1,-.1,-.25],[-1,-.1,.25]])})}
    // bend, take the load off the trolley, stand up with it against the body
    add('pick',2.8,t=>{const d=ss(.02,.36,t)*(1-ss(.52,.95,t)),k=ss(.04,.36,t),u=ss(.50,.92,t),low=armsUp(mix(.55,HUG[0],u),mix(.92,HUG[1],u),HUG[2]);return both(bow(d),w=>meet('Right',w,hangs[0](w),low[0](w),k),w=>meet('Left',w,hangs[1](w),low[1](w),k))});
    // hand it up into a doorway, then the arms come down empty
    add('give',2.6,t=>{const u=ss(.04,.42,t),k=ss(.62,.94,t),up=armsUp(mix(HUG[0],.52,u),mix(HUG[1],1.50,u),HUG[2]),p=upright2(0);return both({...p,hips:[H[0]+.03*u*(1-k),H[1]-.02*sin(min(1,t/.4)*PI),H[2]],spineQ:turn(.04*u*(1-k)),neckQ:turn(.12*u*(1-k))},w=>meet('Right',w,up[0](w),hangs[0](w),k),w=>meet('Left',w,up[1](w),hangs[1](w),k))});
    // a can in each hand: down to the handles, up with straight arms. And up again to a sill
    add('stoop',2.6,t=>{const d=ss(.02,.38,t)*(1-ss(.50,.94,t)),k=ss(.06,.38,t),u=ss(.50,.90,t),e=grips2(),lo=(S,z)=>hand(S,[.40,.88,z*.27],S==='Left'?SIL:SIR);return both(bow(d),w=>k<1?meet('Right',w,hangs[0](w),lo('Right',1),k):meet('Right',w,lo('Right',1),e[0](w),u),w=>k<1?meet('Left',w,hangs[1](w),lo('Left',-1),k):meet('Left',w,lo('Left',-1),e[1](w),u),[[-1,-.4,-.3],[-1,-.4,.3]])});
    add('heave',2.8,t=>{const u=ss(.05,.45,t),k=ss(.62,.94,t),e=grips2(),hi=(S,z)=>hand(S,[.50,1.46,z*.20],S==='Left'?turn(.35).multiply(SIL):turn(.35).multiply(SIR)),dip=sin(min(1,t/.3)*PI),p=bow(.18*dip);return both(p,w=>u<1?meet('Right',w,e[0](w),hi('Right',1),u):meet('Right',w,hi('Right',1),hangs[0](w),k),w=>u<1?meet('Left',w,e[1](w),hi('Left',-1),u):meet('Left',w,hi('Left',-1),hangs[1](w),k),[[-.7,-1,-.4],[-.7,-1,.4]])});
    // both hands on a load while it goes up. The drawing sets the time by the height of the load: the palms are at GUIDE[0] to GUIDE[1] metres
    add('guide',3,t=>{const y=mix(...GUIDE,t),up=ss(1.25,1.75,y),tip=.9*up,R2=turn(tip).multiply(UPR),L2=turn(tip).multiply(UPL);return both({...bow(.92*(1-ss(.80,1.26,y))),headQ:turn(-.16+.42*up)},()=>hand('Right',[mix(.47,.30,up),y,.21],R2,OPEN),()=>hand('Left',[mix(.47,.30,up),y,-.21],L2,OPEN),[[-.35,-1,-.5],[-.35,-1,.5]])});
    // a crank at hip height, one hand on it and one on its post
    add('crank',1.5,t=>{const a=-t*TAU,x=cos(a)*.11,y=sin(a)*.11,p=upright2(0);return both({...p,hips:[H[0]-.05+.02*x,H[1]-.03+.05*y,H[2]],hipsQ:turn(-.05),spineQ:turn(-.10,.12*x),chestQ:turn(-.15+.25*y,.3*x),neckQ:turn(-.06),headQ:turn(.10)},()=>hand('Right',[CRANK[0]+x,CRANK[1]+y,CRANK[2]],OVR),()=>hand('Left',[CRANK[0]-.06,CRANK[1]-.03,-.13],OVL),[[-.4,-1,-.6],[-.4,-.8,.7]])})}
    // ---------- loading an aircraft. Everything in the hands has its place measured from between the feet: o is where the right hand holds it, D how it lies
    const Ri=Rq.clone().invert(),SPOT={Left:[C0,V(1,0,0)],Right:[C1,V(.308,.951,0).normalize()]},base3=(a,b)=>{const x=a.clone().normalize(),z=x.clone().cross(b).normalize();return new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z)};
    // a closed hand round a bar at p. thumb: the way its thumb side points along the bar. elbow: the way from the hand to the elbow
    const grab=(S,p,thumb,elbow)=>{const[c,g]=SPOT[S],a=j[S+'LowerArm'].clone().sub(j[S+'Hand']).applyQuaternion(Ri),T=Q().setFromRotationMatrix(base3(v(thumb),v(elbow)).multiply(base3(g,a).transpose()));
      return{at:j[S+'Hand'].clone().sub(R0).applyQuaternion(Ri).sub(c).applyQuaternion(T).add(v(p)),q:T.multiply(Ri),curl:S==='Right'?{trigger:1}:{}}};
    const held=(p,o,D,r,l)=>{const m=[P.miss,P.legMiss],e={...P.elbow},aimQ=D.clone().multiply(Ri);P.solve({...p,aimQ,butt:[0,0,0]});const z=P.on(R0);[P.miss,P.legMiss]=m;P.elbow=e;return{...p,aimQ,butt:v(o).sub(z).toArray(),right:()=>r,left:()=>l}};
    // short steps on bent knees, the back straight, the arms nearly out: the weight goes into the bar
    {const q={L:.94,duty:.64,max:.58,hip:.80,lean:.10},g=gait([1,0],1.3,q),B=[.60,.96];add('cart_push',q.L/1.3,t=>{const p=g(t),sw=sin(t*TAU);return held({...p,hips:[-.10,p.hips[1],p.hips[2]],hipsQ:turn(-.30,.05*sw,.02*sw),spineQ:turn(-.44,.02*sw),chestQ:turn(-.50,-.03*sw),neckQ:turn(-.36),headQ:turn(-.16),elbows:[[-.3,-1,-.55],[-.3,-1,.55]]},[.5,1,0],Q(),grab('Right',[...B,.19],[0,0,-1],[-.8,.35,.25]),grab('Left',[...B,-.19],[0,0,1],[-.8,.35,-.25]))})}
    // ducked: bent knees and a bent back, eyes in front
    const low={L:1.02,duty:.60,max:.62,hip:.775,lean:.05,crouch:.35,low:1},duck=(p,sw)=>({...p,hips:[-.05,p.hips[1],p.hips[2]],hipsQ:turn(-.26,.07*sw,.025*sw),spineQ:turn(-.44,.02*sw),chestQ:turn(-.54,-.05*sw),neckQ:turn(-.36),headQ:turn(-.14)}),lg=gait([1,0],1.6,low);
    add('duck',low.L/1.6,t=>free(duck(lg(t),sin(t*TAU)),-.34*cos(t*TAU)+.10,.30));add('duck_tool',low.L/1.6,t=>duck(lg(t),sin(t*TAU)));
    // the rocket. k: 0 upright in front of the chest, 1 level. o: where the right hand is. far: how far up the rocket the left hand is
    const UP=1.24,arms=[[-.35,-1,-.6],[-.5,-1,.75]],rocket=(p,o,k,{far=mix(.36,.27,k),r=0,l=1}={})=>{p={...p,elbows:arms};const D=turn(mix(UP,0,k),mix(.10,0,k)),ax=V(1,0,0).applyQuaternion(D),at=f=>v(o).addScaledVector(ax,f);
      const R=grab('Right',at(r),ax,V(-.85,mix(-.15,-.45,k),.40)),L=grab('Left',at(far),ax,V(-.55,-.72,-.42));if(l<1){const w=hang1('Left',.25,.35);return{...held(p,o,D,R,L),left:(on,w2)=>{const h=w(w2);return{...P.reach('Left',w2.LeftUpperArm.p,L.at,L.q,h.at,arms[0],1-l,h.q),curl:{fingers:.5*(1-l),tips:.5*(1-l)}}}}}return held(p,o,D,R,L)};
    const CARRY=[.27,.86,.10],tall={...aim(0),hips:[H[0]-.02,H[1]-.03,H[2]],hipsQ:turn(-.06),spineQ:turn(-.10),chestQ:turn(-.10),neckQ:turn(-.10),headQ:turn(-.10),elbows:arms},bow={...tall,hips:[-.13,.74,0],hipsQ:turn(-.36),spineQ:turn(-.50),chestQ:turn(-.56),neckQ:turn(-.50),headQ:turn(-.46)},LVL=[LEVEL[0],P.J.tube||LEVEL[1],LEVEL[2]],
      // a lower tube: he bends his knees and his back for it
      deep=max(0,LEVEL[1]-LVL[1]),ready={...tall,hips:[-.05-.2*deep,H[1]-.06-.55*deep,0],hipsQ:turn(-.10-deep),spineQ:turn(-.16-1.2*deep),chestQ:turn(-.20-1.3*deep),neckQ:turn(-.16-deep),headQ:turn(-.16-.7*deep)};
    const lerp3=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
    add('carry',low.L/1.4,t=>{const sw=sin(t*TAU),p=duck(lg(t),sw);return rocket({...p,chestQ:turn(-.40,-.03*sw),spineQ:turn(-.36,.02*sw),hips:[-.05,p.hips[1]+.02,p.hips[2]],elbows:arms},[CARRY[0],CARRY[1]-.05+.012*cos(t*TAU*2),CARRY[2]],0)});
    // down to it with the knees and a straight back, both hands on, up with the legs, and only then upright
    add('lift',2.6,t=>{const down=ss(0,.30,t)*(1-ss(.46,.84,t)),on=ss(.12,.32,t),up=ss(.42,.68,t),o=lerp3([.42,RACK,0],CARRY,up),k=1-ss(.42,.82,t),b=blend(tall,bow,down*.8),q=rocket(b,o,k,{far:mix(.36,.18,k)});
      const R=q.right(),L=q.left(),h=[hang1('Right',.12,.25),hang1('Left',.12,.25)],to=(S,f,g)=>w=>{const a=f(w),s=.10*sin(on*PI);return{...P.reach(S,w[S+'UpperArm'].p,a.at,a.q,g.at,arms[S==='Left'?0:1],on,g.q,V(-.3*s,s,0)),curl:{...g.curl,...on<.9?{fingers:.6*(1-on)+.1,tips:.6*(1-on),thumb:.4*(1-on)}:{}}}};return{...q,right:to('Right',h[0],R),left:(a,w)=>to('Left',h[1],L)(w)}});
    add('lower',1.4,t=>{const k=ss(.04,.92,t);return rocket(blend(tall,ready,k),lerp3(CARRY,LVL,ss(0,.9,t)),k)});
    {const q={L:.72,duty:.64,max:.46,hip:.835,lean:.05,low:1},g=gait([1,0],.8,q);add('feed',q.L/.8,t=>{const p=g(t);return rocket({...p,hips:[ready.hips[0],p.hips[1]-.5*deep,p.hips[2]],hipsQ:turn(-.10-deep,.04*sin(t*TAU)),spineQ:ready.spineQ,chestQ:ready.chestQ,neckQ:ready.neckQ,headQ:ready.headQ,elbows:arms},LVL,1)})}
    // the left hand lets go before the tube, the right one moves behind the nose and pushes until it clicks. Then both come back
    add('shove',1.7,t=>{const go=ss(.08,.62,t),back=ss(.72,1,t),lean={...ready,hips:[.06-.2*deep,H[1]-.09-.55*deep,0],hipsQ:turn(-.18-deep,.10),spineQ:turn(-.26-1.2*deep,.22),chestQ:turn(-.32-1.3*deep,.34),neckQ:turn(-.22,.15),headQ:turn(-.18),elbows:arms},b=blend(blend(ready,lean,go),tall,back),o=[LVL[0]+PUSH*go,LVL[1],LVL[2]],q=rocket(b,o,1,{l:1-ss(.05,.30,t),far:.27-.05*ss(.05,.25,t),r:-.10*ss(.22,.50,t)});
      if(!back)return q;const R=q.right(),f=hang1('Right',.10,.15);return{...q,right:w=>{const h=f(w);return{...P.reach('Right',w.RightUpperArm.p,R.at,R.q,h.at,arms[1],back,h.q),curl:{trigger:1-back}}}}});}
  if(P.J.tool){const Rq=new THREE.Quaternion(...P.J.tool.rifleQ).invert();add('work',4,t=>{const s=sin(t*TAU*2),c=sin(t*TAU),a=crouch(0),grip=(g,C,at,tq)=>({at:v(g).sub(C).applyQuaternion(tq).add(v(at)),q:tq.clone().multiply(Rq)});
    return{...a,hips:[-.05,.51,.02],spineQ:turn(-.30),chestQ:turn(-.42+.02*s,.05*c),neckQ:turn(-.42),headQ:turn(-.30+.03*c,.10*c),aimQ:flat,butt:hang,elbows:[[-.2,-1,-.6],[-.3,-1,.7]],
      right:()=>grip(P.J.tool.gripR,C1,[.52+.025*s,.60+.03*s,.10+.02*c],turn(-.55+.25*s,.25)),left:()=>grip(P.J.tool.gripL,C0,[.55,.50+.008*c,-.09],turn(-.35,-.55,-.5))}})}
  return out}