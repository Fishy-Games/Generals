// Checks that people in the game move as people can. Every movement is looked at 30 times a second, and every joint has to stay within
// what healthy adults reach: knees and elbows bend one way only, no arm turns behind the back, no twisted wrist, no sudden spin.
//   npm run check runs it. Alone: node tools/joints.mjs [part of a name], add --all to see how far every movement goes
// The numbers and where they come from are in core/joints.js.
import * as THREE from 'three';import {pathToFileURL} from 'node:url';import {LIMITS,SLACK,armTurns} from '../core/joints.js';
const {PI,acos,asin,atan2,max,min,abs}=Math,DEG=180/PI,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const KNEEL=155,FAST=1100; // degrees a second. A runner's knee swings at 600 to 700, a quick arm at about 1,000
const ang=(a,b)=>acos(max(-1,min(1,a.dot(b))))*DEG,signed=(a,b,axis)=>atan2(a.clone().cross(b).dot(axis),a.dot(b))*DEG,flat=(a,n)=>a.clone().addScaledVector(n,-a.dot(n)).normalize();
// the bones are built in the stance every soldier is modelled in, so the joints are measured from the body's own directions
export async function rig(){const{HD,JOINTS}=await import('../core/body.js'),q=a=>new THREE.Quaternion(...a),d=o=>({Left:V(...o.Left),Right:V(...o.Right)}),B=JOINTS.body;return{chest:q(B.chest),head:Q().setFromRotationMatrix(HD),yaw:JOINTS.footYaw,hand:d(B.hand),palm:d(B.palm)}}
export function measure(man,K){const b=n=>man.root.getObjectByName(n),p=n=>b(n).getWorldPosition(V()),w=n=>b(n).getWorldQuaternion(Q()),inv=q=>q.clone().invert(),o={};
  const pel=w('Hips'),ch=w('Chest').multiply(K.chest),hd=w('Head').multiply(K.head),bendOf=(low,high)=>{const q=inv(low).multiply(high),f=X.clone().applyQuaternion(q),u=Y.clone().applyQuaternion(q);return[atan2(u.x,u.y)*DEG,asin(max(-1,min(1,u.z)))*DEG,atan2(-f.z,f.x)*DEG]};
  const B=bendOf(pel,ch),N=bendOf(ch,hd);o['back forward']=B[0];o['back sideways']=B[1];o['back turned']=B[2];o['neck forward']=N[0];o['neck sideways']=N[1];o['neck turned']=N[2];
  for(const s of['Left','Right']){const side=s==='Left'?-1:1,set=(n,v)=>(o[s.toLowerCase()+' '+n]=v);
    // leg
    const h=p(s+'UpperLeg'),k=p(s+'LowerLeg'),a=p(s+'Foot'),th=k.clone().sub(h).normalize(),sh=a.clone().sub(k).normalize(),loc=th.clone().applyQuaternion(inv(pel)),toe=X.clone().applyAxisAngle(Y,K.yaw[side<0?0:1]).applyQuaternion(w(s+'Foot')),sole=Y.clone().applyQuaternion(w(s+'Foot'));
    const bent=ang(th,sh);set('knee bent',bent);set('hip forward',atan2(loc.x,-loc.y)*DEG);const fwd=atan2(loc.x,-loc.y)*DEG,wide=asin(max(-1,min(1,loc.z*side)))*DEG;/* a raised thigh opens wider than a hanging one, as when sitting cross-legged */set('hip outward',wide>0?wide-.35*max(0,fwd):wide);
    // the way the knee points: forward for a leg that hangs, carried along as the leg is raised
    if(bent>12){const front=flat(th.clone().sub(sh),th),ref=flat(X.clone().applyQuaternion(Q().setFromUnitVectors(Y.clone().negate(),loc)).applyQuaternion(pel),th);set('hip turned',signed(ref,front,th)*side);
      // a knee that bends the wrong way points away from the toes
      set('knee against toes',ang(flat(th,sh),flat(toe,sh)))}
    set('ankle',90-ang(toe,sh.clone().negate()));
    // arm
    const S=p(s+'UpperArm'),e=p(s+'LowerArm'),H=p(s+'Hand'),up=e.clone().sub(S).normalize(),fo=H.clone().sub(e).normalize(),u=up.clone().applyQuaternion(inv(ch)),el=ang(up,fo);set('elbow bent',el);set('arm behind',asin(max(-1,min(1,-u.x)))*DEG);set('arm across',asin(max(-1,min(1,-u.z*side)))*DEG);
    const A=armTurns(side,up,fo,ch,w(s+'Hand'),K.hand[s],K.palm[s]);set('wrist bent',A.wrist);if(A.arm!==null)set('arm turned',A.arm);if(A.fore!==null)set('forearm turned',A.fore)}
  return o}
const BONES=['Hips','Spine','Chest','Neck','Head',...['Left','Right'].flatMap(s=>['UpperArm','LowerArm','Hand','UpperLeg','LowerLeg','Foot'].map(n=>s+n))];
// place: for a movement that carries the man along (core/climb.js). Returns what is wrong, and how far each joint goes
export function look(man,clip,K,place){const mx=new THREE.AnimationMixer(man.root),far={},er=[],a=mx.clipAction(clip);a.play();const n=max(2,Math.round(clip.duration*30)),was={};let spin=[0,'',0];
  for(let i=0;i<=n;i++){const t=min(clip.duration-1e-4,clip.duration*i/n);mx.setTime(t);if(place){const q=place(t);man.root.position.set(q.x,q.y,q.z);man.root.rotation.y=q.yaw}man.root.updateMatrixWorld(true);const m=measure(man,K);
    for(const k in m){const f=far[k]||=[1e9,-1e9,0,0];if(m[k]<f[0]){f[0]=m[k];f[2]=t}if(m[k]>f[1]){f[1]=m[k];f[3]=t}}
    for(const b of BONES){const q=man.root.getObjectByName(b).quaternion.clone();if(was[b]){const d=was[b].angleTo(q)*DEG/(clip.duration/n);if(d>spin[0])spin=[d,b,t]}was[b]=q}}
  for(const k in far){const base=k.replace(/^(left|right) /,'');if(base==='knee against toes'){if(far[k][1]>80)er.push(`${k}: ${far[k][1].toFixed(0)} degrees apart at ${far[k][3].toFixed(2)} s, so it bends the wrong way`);continue}const[lo,hi]=LIMITS[base],top=base==='knee bent'?KNEEL:hi;
    if(far[k][0]<lo-SLACK)er.push(`${k}: ${far[k][0].toFixed(0)} degrees at ${far[k][2].toFixed(2)} s, a person reaches ${lo}`);if(far[k][1]>top+SLACK)er.push(`${k}: ${far[k][1].toFixed(0)} degrees at ${far[k][3].toFixed(2)} s, a person reaches ${top}`)}
  if(spin[0]>FAST)er.push(`${spin[1]} spins at ${spin[0].toFixed(0)} degrees a second at ${spin[2].toFixed(2)} s`);mx.stopAllAction();mx.uncacheRoot(man.root);man.root.position.set(0,0,0);man.root.rotation.set(0,0,0);return{er,far,spin}}
// every kind of person: soldiers, mechanics, and squads climbing in and out
export async function people(){const{fakeCanvas,members}=await import('./fingerprint.mjs');if(!globalThis.document)fakeCanvas();const{UNITS}=await import('../assets/index.js'),out=[];
  for(const id in UNITS){const u=await UNITS[id]();if(u.meta.kind==='infantry')members(u).forEach((m,i)=>out.push([i?`${id} ${i+1}`:id,m,m.clips]))}
  const{outfit}=await import('../core/mechanics.js');for(const s of['usa','russia']){const m=outfit(s).man();out.push([s+' mechanic',m,m.clips])}
  // the ground crew of an airfield are the same people with movements of their own
  const{crewOf}=await import('../core/crew-airfield.js');for(const s of['usa','russia'])out.push([s+' ground crew',...crewOf(s)]);
  const{kit}=await import('../core/crew-heliport.js');for(const s of['usa','russia']){const m=outfit(s).man();out.push([s+' heliport crew',m,kit(s).clips.filter(c=>!m.clips.includes(c))])}
  const{WAYS,SQUAD}=await import('../core/ways.js'),{climb}=await import('../core/climb.js');for(const w in WAYS){const f=(await UNITS[w]()).meta.faction,m=(await UNITS[SQUAD[f]]()).build();out.push([w,m,WAYS[w].seats.flatMap((_,n)=>[false,true].map(o=>{const c=climb(m,WAYS[w],n,{out:o});c.name=`seat ${n+1} ${o?'out':'in'}`;return c}))])}
  return out}
export async function test({only='',all=false,say=()=>{}}={}){const K=await rig(),er=[];for(const[name,man,clips]of await people())for(const c of clips){if(only&&!`${name} ${c.name}`.includes(only))continue;const r=look(man,c,K,c.userData.place);for(const e of r.er)er.push(`${name}, ${c.name}: ${e}`);if(all)say(name,c.name,'| fastest',r.spin[1],r.spin[0].toFixed(0),'|',Object.entries(r.far).map(([k,f])=>`${k} ${f[0].toFixed(0)}..${f[1].toFixed(0)}`).join(', '))}return er}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const A=process.argv.slice(2),er=await test({only:A.find(a=>!a.startsWith('--')),all:A.includes('--all'),say:(...a)=>console.log(...a)});er.forEach(e=>console.log('- '+e));console.log(er.length?`FAIL ${er.length}`:'ok');process.exit(er.length?1:0)}
