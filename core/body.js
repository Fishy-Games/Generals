// The body under every soldier's kit: stance, uniform, boots, gloves, joints and assembly.
// A unit adds its own armour, pouches, headgear and weapon, then hands them to dress().
import * as THREE from 'three';
import {Builder} from './builder.js';
import {CLOTH,camo} from './parts.js';
import {infantryMat} from './world.js';
import {skin,skeleton,Poser,soldierClips} from './soldier.js';
import {smin,limb,ellipsoid,roundBox,placed,folds,sculpt,strap,joint} from './sculpt.js';
const {webbingDark:WEBD,glove:GLV,boot:BOOT,sole:SOLE,earth:EARTH}=CLOTH;
export const E=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(1,1,1));
export const go=(m,p)=>new THREE.Vector3(...p).applyMatrix4(m).toArray(),add=(a,b)=>a.map((v,i)=>v+b[i]),lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// ---------- pose
export const T=E(.03,1.195,0,0,-.20,-.13);                                   // chest: leaning in, right shoulder back
export const HD=E(...go(T,[.050,.378,.020]),.07,.02,-.06);                   // head, tilted to the rifle
export const shR=go(T,[-.005,.175,.180]),shL=go(T,[.005,.175,-.180]);
export const RD=[0,.035,-.055],butt=add(shR,[.095,.030,-.066]),rot=E(0,0,0,...RD),R=E(...add(butt,go(rot,[.24,0,0])),...RD); // rifle
export const wrR=go(R,[-.060,-.118,.036]),wrL=go(R,[.212,-.090,-.048]);
export const elR=joint(shR,wrR,.285,.255,[-.25,-1,.75]),elL=joint(shL,wrL,.285,.255,[.1,-1,-.42]);
export const hip=[[0,.885,-.092],[0,.885,.092]],ank=[[.22,.10,-.145],[-.27,.10,.155]],yaw=[.07,-.62],knee=[joint(hip[0],ank[0],.43,.41,[1,0,-.12]),joint(hip[1],ank[1],.43,.41,[1,0,.55])];

// whole: also the chest and back, which armour hides on a soldier
export function uniform(b,whole){
  const bump=(c,w)=>t=>Math.exp(-(((t-c)/w)**2)),parts=[],F=[];
  const L=(a,c,ra,rb,amp,wave,env,seed)=>{const l=limb(a,c,ra,rb),f=folds(l,amp,wave,env,seed);return(x,y,z)=>{const d=l(x,y,z);return d>.03?d:d+f(x,y,z)}};
  for(const i of[0,1]){const h=hip[i],k=knee[i],a=ank[i],bl=lerp(k,a,.70),s=i*2.1+.4;
    const th=L(h,k,.098,.073,.0085,.085,t=>.25+.75*bump(.05,.22)(t)+.9*bump(.95,.2)(t),s),sh=L(k,bl,.071,.069,.0095,.07,t=>.3+.8*bump(.0,.2)(t)+1.1*bump(.95,.35)(t),s+1),cuff=ellipsoid(add(bl,[0,-.012,0]),[.078,.052,.078]);
    parts.push((x,y,z)=>smin(smin(th(x,y,z),sh(x,y,z),.03),cuff(x,y,z),.03))}
  const leg=(x,y,z)=>smin(parts[0](x,y,z),parts[1](x,y,z),.02);
  const pel=ellipsoid([-.005,.915,0],[.122,.13,.165]),chest=placed(ellipsoid([0,.05,0],[.118,.20,.172]),T),abd=placed(ellipsoid([0,-.13,0],[.112,.19,.152]),T),yoke=placed(limb([0,.175,-.13],[0,.175,.13],.066,.066),T);
  const arm=(s,e,w,q)=>{const u=L(s,e,.069,.056,.0075,.06,t=>.3+.5*bump(.1,.2)(t)+1.0*bump(.95,.22)(t),q),f=L(e,lerp(e,w,.90),.055,.040,.0065,.05,t=>.35+.9*bump(.02,.25)(t)+.6*bump(.95,.2)(t),q+1);return(x,y,z)=>smin(u(x,y,z),f(x,y,z),.022)};
  const aR=arm(shR,elR,wrR,1.2),aL=arm(shL,elL,wrL,3.1);
  const trunk=(x,y,z)=>smin(smin(smin(chest(x,y,z),abd(x,y,z),.06),pel(x,y,z),.05),yoke(x,y,z),.05)-.003*Math.sin(y*62+3*Math.sin(z*14+x*9))*Math.exp(-(((y-1.06)/.09)**2));
  const f=(x,y,z)=>{let d=y<1.02?smin(trunk(x,y,z),leg(x,y,z),.045):trunk(x,y,z);if(y>.95)d=smin(d,smin(aR(x,y,z),aL(x,y,z),.01),.028);return d};
  const inv=T.clone().invert(),v=new THREE.Vector3(),C=camo(0);
  sculpt(b,f,[-.46,.17,-.42],[.78,1.50,.48],.0209,C,whole?null:(x,y,z)=>{v.set(x,y,z).applyMatrix4(inv);return v.y>-.13&&v.y<.12&&Math.abs(v.z)<.115&&Math.abs(v.x)<.125&&Math.abs(v.x)>.04});
}

export const boots=(BT=BOOT,SL=SOLE)=>b=>{for(const i of[0,1]){const m=E(ank[i][0],0,ank[i][2],0,yaw[i],0);b.push(m);
    const up=go(m.clone().invert(),lerp(ank[i],knee[i],.36)),sh=limb([-.002,.095,0],up,.047,.050),heel=ellipsoid([-.045,.048,0],[.044,.046,.036]),mid=limb([-.01,.066,0],[.095,.046,0],.046,.039),toe=ellipsoid([.135,.040,0],[.054,.036,.046]),so=roundBox([.044,.015,0],[.142,.015,.041],.012);
    const f=(x,y,z)=>Math.min(smin(smin(smin(sh(x,y,z),mid(x,y,z),.04),heel(x,y,z),.03),toe(x,y,z),.03)-.0035*(x<-.045&&y>.03&&y<.085?1:0)-.003*(x>.128&&y<.06?1:0)-.003*Math.exp(-(((y-.125)/.012)**2)),so(x,y,z)+.002*(Math.sin(x*190)>0&&y<.012?1:0));
    sculpt(b,f,[-.135,-.012,-.095],[.215,.262,.095],.0128,(x,y)=>y<.031?SL:BT);
    const LC=[[.092,.092,-1.0],[.074,.101,-.9],[.058,.114,-.7],[.047,.132,-.35],[.045,.152,-.1]];for(const[x,y,a]of LC){const k=Math.max(0,(y-.105)/(up[1]-.105));b.at(x+up[0]*k*.8,y,up[2]*k,0,0,a).box(0,0,0,.005,.007,.046,.0015,WEBD);b.pop()}
    b.pop()}}

export function limbFrame(a,c,out){const y=new THREE.Vector3(...a).sub(new THREE.Vector3(...c)).normalize(),z=new THREE.Vector3(...out);z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);return new THREE.Matrix4().makeBasis(x,y,z).setPosition(...a)}
export const ring=(rx,rz,y,n=14)=>Array.from({length:n},(_,i)=>{const a=i/n*6.283;return[Math.cos(a)*rx,y,Math.sin(a)*rz]}),radial=p=>[p.x,0,p.z];

export const gloves=(GLV_=GLV,GUARD=EARTH)=>b=>{b.push(R); // both hands are shaped round the rifle, in the rifle's own frame
  const chain=(ps,rs)=>{const l=ps.slice(1).map((p,i)=>limb(ps[i],p,rs[i],rs[i+1]));return(x,y,z)=>{let d=9;for(const f of l)d=Math.min(d,f(x,y,z));return d}};
  const mk=(fingers,palm,k)=>(x,y,z)=>{let d=9;for(const f of fingers)d=smin(d,f(x,y,z),.0045);return smin(d,palm(x,y,z),k)};
  const wl=go(R.clone().invert(),lerp(wrL,elL,.18)),wr=go(R.clone().invert(),lerp(wrR,elR,.18)),k3=[.0125,.0118,.0108,.0098];
  const fr=[-.088,-.110,-.131].map((y,i)=>{const o=-.006*i;return chain([[-.018+o,y,.034],[.030+o,y,.036],[.050+o,y,.006],[.026+o,y,-.026]],k3)});
  fr.push(chain([[-.012,-.066,.036],[.036,-.052,.034],[.070,-.045,.029],[.098,-.043,.027]],k3),chain([[-.040,-.080,.018],[-.040,-.058,-.012],[-.008,-.056,-.031],[.020,-.060,-.031]],[.016,.0145,.0125,.0105]));
  const pr=limb([-.026,-.078,.026],[-.036,-.122,.026],.024,.021),wrl=limb([-.040,-.105,.028],wr,.026,.030);
  sculpt(b,mk(fr,(x,y,z)=>smin(pr(x,y,z),wrl(x,y,z),.02),.012),[-.15,-.20,-.055],[.125,-.025,.125],.0094,GLV_);
  const X=[.262,.284,.306,.327],fl=X.map((x,i)=>chain([[x-.006,-.054,-.020],[x,-.048,.014],[x+.002,-.022,.0375],[x+.002,.008,.0365]],k3));
  fl.push(chain([[.246,-.050,-.034],[.262,-.022,-.043],[.292,.004,-.040],[.322,.013,-.036]],[.017,.015,.013,.011]));
  const pl=limb([.256,-.058,-.022],[.318,-.054,-.016],.021,.017),wll=limb([.240,-.066,-.030],wl,.026,.030);
  sculpt(b,mk(fl,(x,y,z)=>smin(pl(x,y,z),wll(x,y,z),.02),.012),[.09,-.19,-.16],[.352,.034,.062],.0094,GLV_);
  // knuckle guards and cuffs
  b.box(-.004,-.108,.052,.030,.062,.010,.004,GUARD);b.pop();
  for(const[w,e]of[[wrR,elR],[wrL,elL]]){const m=limbFrame(lerp(w,e,.10),w,[0,0,1]);b.push(m);strap(b,ring(.040,.040,0,10),.034,.007,WEBD,radial,true,12);b.pop()}}

// directions of the body in that pose, to tell how far each joint is bent (core/joints.js): how the chest is turned, along each hand from the wrist to the
// knuckles, and out of each palm. Both hands are modelled closed round a rifle
const LIMBS=(()=>{const q=new THREE.Quaternion().setFromRotationMatrix(R),d=(a,b)=>new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize().toArray(),p=v=>new THREE.Vector3(...v).normalize().applyQuaternion(q).toArray();
  return{chest:new THREE.Quaternion().setFromRotationMatrix(T).toArray(),hand:{Left:d(wrL,go(R,[.292,-.056,.002])),Right:d(wrR,go(R,[.012,-.108,.030]))},palm:{Left:p([-.35,1,.05]),Right:p([-.30,.05,-1])}}})();
// joints of the pose the soldier is modelled in. core/soldier.js turns these into the skeleton and all movements
const S2=(k,a,b)=>({['Left'+k]:a,['Right'+k]:b}),NECK=go(T,[.012,.235,.006]);
export const JOINTS={Hips:[0,.90,0],Spine:go(T,[-.02,-.175,0]),Chest:go(T,[-.02,-.01,0]),Neck:NECK,Head:go(HD,[-.022,-.055,0]),
  ...S2('Shoulder',go(T,[0,.19,-.05]),go(T,[0,.19,.05])),...S2('UpperArm',shL,shR),...S2('LowerArm',elL,elR),...S2('Hand',wrL,wrR),...S2('UpperLeg',...hip),...S2('LowerLeg',...knee),...S2('Foot',...ank),
  butt,body:LIMBS,rifleAt:go(R,[0,0,0]),unrifle:new THREE.Quaternion().setFromRotationMatrix(R).invert().toArray(),
  LeftFingers:go(R,[.295,-.050,.004]),LeftFingertips:go(R,[.295,-.028,.034]),LeftThumb:go(R,[.258,-.030,-.042]),RightIndex:go(R,[.002,-.062,.036]),RightIndexTip:go(R,[.040,-.051,.034]),
  magazine:go(R,[.128,-.150,0]),pouch:go(T,[.185,.040,-.150]),sling0:go(R,[.225,-.014,-.026]),sling1:go(R,[-.150,-.020,.022]),footYaw:yaw};

// parts: [[draw, tag], ...] for the body mesh. patch: the sleeve marking. muzzle and sight: positions in the rifle's own frame
// launcher: drawn in its own frame (core/soldier.js). back: where that frame sits on the chest while carried
// rocket: only for launchers whose rocket sticks out of the tube, so the game can hide it once fired.
// tube: where the launcher's hands, front end and sight are, when they differ from the plain tube
// tripod: a stand that unfolds under a heavy launcher. tool: what engineers and medics work with. marks: extra badges [{make, bone, at}]
// only: names of movements, for people who need just those (core/mechanics.js)
// rifle.works: how the weapon works, beside its drawing in the kit file.
//   reload 'catch' or 'handle', mag: middle of the magazine, handle: where a hand pulls, bolt {draw, at, slide or hide},
//   eject: where cases leave, case and flash: what comes out, rate: rounds a minute, sounds: names in assets/sound
// one shape made once, however many kinds of soldier in a team wear it
const kept=new Map();
export function dress({meta,parts,head,rifle,magazine,bipod,legs,tripod,tool,marks=[],only,launcher,rocket,tube:fit={},back,patch,muzzle:mz=[.746,0,0],sight:sg=[-.100,.0735,0]}){
  const LM=launcher?T.clone().multiply(back):new THREE.Matrix4(),lq=new THREE.Quaternion(),l1=new THREE.Vector3(),rq=new THREE.Quaternion();LM.decompose(l1,lq,new THREE.Vector3());rq.setFromRotationMatrix(R);const Ri=R.clone().invert();
  const grips={rifleQ:rq.toArray(),gripR:go(Ri,wrR),gripL:go(Ri,wrL)};
  const J={...JOINTS,Weapon:JOINTS.RightHand,Launcher:launcher?l1.toArray():JOINTS.Chest,...(rifle.works?{works:rifle.works}:{}),...(only?{only}:{}),...(tool?{tool:grips}:{}),...(bipod?{bipod:{q:rq.toArray(),hinge:go(R,legs.hinge),foot:go(R,legs.foot),way:legs.way,fold:legs.fold}}:{}),...(launcher?{launcher:{q:lq.toArray(),...grips,rest:go(T,fit.rest||[.0,.287,.160]),
    offR:fit.right||[.200,.018,0],offL:fit.left||[.070,-.012,0],leftAt:fit.leftAt,tripod:fit.tripod,controls:fit.controls,under:fit.under}}:{})};
  let made; // geometry, material and movements are built once and shared by the whole squad
  return()=>{
    if(!made){
      const geo=list=>{const b=new Builder(),tags=[];b.tag=n=>tags.push([b.p.length/3,n]);for(const[f,n]of list){let k=kept.get(f);if(!k){const o=new Builder();o.tags=[];o.tag=t=>o.tags.push([o.p.length/3,t]);f(o);kept.set(f,k=o)}const base=b.p.length/3;for(const[c,t]of k.tags)tags.push([base+c,t]);for(const q of['p','n','c','a']){const to=b[q],from=k[q];for(let i=0;i<from.length;i++)to.push(from[i])}b.tag(n)}const g=b.geometry();return list[0][1]==='rigid'?g:skin(g,tags,J)};
      // the patch sits on the right sleeve, bent round the arm
      const flag=patch(),{width:w,height:h}=flag.geometry.parameters,r=.071,g=new THREE.PlaneGeometry(w,h,8,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/r;p.setXYZ(i,Math.sin(a)*r,p.getY(i),Math.cos(a)*r-r)}g.computeVertexNormals();flag.geometry=g;
      const c=lerp(shR,elR,.36),m=limbFrame(shR,elR,[-.15,.2,1]),z=new THREE.Vector3().setFromMatrixColumn(m,2);m.setPosition(c[0]+z.x*r-shR[0],c[1]+z.y*r-shR[1],c[2]+z.z*r-shR[2]);flag.applyMatrix4(m);flag.name='flag';
      made={mat:infantryMat(meta),flag,body:geo(parts),head:geo(head),rifle:geo([[rifle,'rigid']]),magazine:geo([[magazine,'rigid']]),bolt:rifle.works&&geo([[rifle.works.bolt.draw,'rigid']]),bipod:bipod&&geo([[bipod,'rigid']]),launcher:launcher&&geo([[b=>{b.push(LM);launcher(b);b.pop()},'rigid']]),tripod:tripod&&geo([[tripod,'rigid']]),tool:tool&&geo([[b=>{b.push(R);tool(b);b.pop()},'rigid']]),marks:marks.map(k=>k.make()),rocket:rocket&&geo([[b=>{b.push(LM);rocket(b);b.pop()},'rigid']]),poser:new Poser(J)};made.clips=soldierClips(made.poser)}
    const root=new THREE.Group(),bones=skeleton(J),bone=n=>bones.find(b=>b.name===n),shade=o=>{o.castShadow=o.receiveShadow=true;return o};
    root.add(bones[0]);root.updateMatrixWorld(true);const sk=new THREE.Skeleton(bones);
    const wear=(g,n)=>{const o=shade(new THREE.SkinnedMesh(g,made.mat));o.name=n;o.frustumCulled=false;root.add(o);o.bind(sk,new THREE.Matrix4());return o};
    wear(made.body,'body');const H=wear(made.head,'head');
    // hang(o, bone): attach something modelled in place, keeping its ground-level coordinates for the shader
    const hang=(o,n,at=[0,0,0])=>{o.position.set(...at.map((v,i)=>v-J[n][i]));bone(n).add(o);return o},empty=(n)=>{const o=new THREE.Object3D();o.name=n;return o};
    const weapon=hang(new THREE.Group(),'Weapon'),rf=shade(new THREE.Mesh(made.rifle,made.mat)),mg=shade(new THREE.Mesh(made.magazine,made.mat));weapon.name='weapon';rf.name='rifle';mg.name='magazine';weapon.add(rf,mg);
    // the bolt slides along the rifle, so it hangs in a group that lies in the rifle's own directions
    let bolt;if(made.bolt){const at=go(R,rifle.works.bolt.at),iq=rq.clone().invert();bolt=new THREE.Group();bolt.name='bolt';bolt.position.set(...at);bolt.quaternion.copy(rq);const m=shade(new THREE.Mesh(made.bolt,made.mat));m.name='bolt_mesh';m.quaternion.copy(iq);m.position.set(...at.map(v=>-v)).applyQuaternion(iq);bolt.add(m);weapon.add(bolt)}
    // bipod legs swing on their hinge. The movements set the angle, so the feet meet the ground
    let pod;if(made.bipod){const h=J.bipod.hinge;pod=new THREE.Group();pod.name='bipod';pod.position.set(...h);const m=shade(new THREE.Mesh(made.bipod,made.mat));m.name='bipod_mesh';m.position.set(...h.map(v=>-v));pod.scale.set(J.bipod.fold||1,J.bipod.fold||1,.34);pod.add(m);weapon.add(pod)}
    bone('RightUpperArm').add(made.flag.clone());
    const eye=hang(empty('eye'),'Head',go(HD,[-.035,.016,.012])),muzzle=empty('muzzle'),sight=empty('sight');
    muzzle.position.set(...go(R,mz));sight.position.set(...go(R,sg));for(const o of[muzzle,sight])o.rotation.set(...RD,'YXZ');weapon.add(muzzle,sight);
    marks.forEach((k,i)=>{const o=made.marks[i].clone(),m=k.at.clone(),e=new THREE.Vector3().setFromMatrixPosition(m);m.setPosition(e.x-J[k.bone][0],e.y-J[k.bone][1],e.z-J[k.bone][2]);o.applyMatrix4(m);o.name='badge_'+(i+1);bone(k.bone).add(o)});
    let hand;if(made.tool){hand=hang(shade(new THREE.Mesh(made.tool,made.mat)),'RightHand');hand.name='tool';hand.visible=false}
    const man={root,head:H,weapon,eye,muzzle,sight,magazine:mg,tool:hand,bipod:pod,bolt,works:rifle.works,poser:made.poser,clips:made.clips};if(!made.launcher)return man;
    // an upgrade launcher stays hidden until the squad has bought it; a missile team always shows theirs
    const tube=hang(new THREE.Group(),'Launcher'),tm=shade(new THREE.Mesh(made.launcher,made.mat)),rocketMuzzle=empty('rocket_muzzle'),rocketSight=empty('rocket_sight');tube.name='launcher';tm.name='launcher_mesh';tube.visible=meta.launcher==='always';
    for(const[o,p]of[[rocketMuzzle,fit.muzzle||[.49,0,0]],[rocketSight,fit.sight||[.02,.075,-.045]]]){o.position.set(...go(LM,p));o.quaternion.copy(lq)}tube.add(tm,rocketMuzzle,rocketSight);
    let round;if(made.rocket){round=shade(new THREE.Mesh(made.rocket,made.mat));round.name='rocket';tube.add(round)}
    // the stand is modelled where it stands on the ground, so it keeps true heights for the paint. Its size runs from nothing to full in the movements
    let stand;if(made.tripod){stand=new THREE.Group();stand.name='tripod';stand.position.set(fit.tripod[0],0,fit.tripod[2]);const m=shade(new THREE.Mesh(made.tripod,made.mat));m.name='tripod_mesh';stand.add(m);stand.scale.setScalar(.001);root.add(stand)}
    return{...man,launcher:tube,rocket:round,tripod:stand,rocketMuzzle,rocketSight}}}
