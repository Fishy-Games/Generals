// Seated crew for an open vehicle: a man in his faction's uniform, sitting, with each fist closed round something real.
// crewman() returns two drawing functions, so the head can be its own mesh and be hidden in first person.
import * as THREE from 'three';
import {CLOTH_RUSSIA,camo} from './parts.js';
import {T,HD,E,go,add,lerp,ring,radial} from './body.js';
import * as K from './kit-russia.js';
import {smin,smax,limb,ellipsoid,roundBox,placed,folds,sculpt,strap,joint} from './sculpt.js';
const {webbing:WEB,webbingDark:WEBD,glove:GLV,gaiter:GAI,boot:BOOT,sole:SOLE,hard:HARD,black:BLK}=CLOTH_RUSSIA,V=a=>new THREE.Vector3(...a),Ti=T.clone().invert(),Hi=HD.clone().invert();

// hip: middle of the pelvis. lean: degrees back from upright. ankles, splay: where the feet are and how far the knees open
// hands: [left, right], each {at, bar, from}: the middle of the grip, the direction the gripped bar runs, and the way the hand comes from
// head: [forward, up] from the usual place, look: degrees the head tips down
export function crewman({hip,lean=0,ankles,toes=0,splay=.35,hands,elbows=[[-.2,-1,-.5],[-.2,-1,.5]],head=[0,0],look=0,shift=0,belts=true}){
  const L=lean*Math.PI/180,C=E(hip[0]-Math.sin(L)*.29,hip[1]+Math.cos(L)*.29,hip[2],0,0,L);                 // chest
  const n=go(C,[.045,.375,0]),H=E(n[0]+head[0],n[1]+head[1],hip[2],0,0,-look*Math.PI/180);
  const hp=[-1,1].map(s=>add(hip,[0,-.005,s*.092])),kn=hp.map((h,i)=>joint(h,ankles[i],.43,.41,[.35,1,(i?1:-1)*splay])),sh=[-1,1].map(s=>go(C,[0,.175,s*.180]));
  const grip=hands.map(({at,bar,from})=>{const y=V(bar).normalize(),x=V(from).negate();x.addScaledVector(y,-x.dot(y)).normalize();const m=new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y)).setPosition(...at);return{m,wrist:go(m,[-.105,0,0])}});
  const el=sh.map((s,i)=>joint(s,grip[i].wrist,.285,.255,elbows[i]));
  const body=b=>{
    const bump=(c,w)=>t=>Math.exp(-(((t-c)/w)**2)),limbOf=(a,c,ra,rb,amp,env,q)=>{const l=limb(a,c,ra,rb),f=folds(l,amp,.075,env,q);return(x,y,z)=>{const d=l(x,y,z);return d>.03?d:d+f(x,y,z)}},legs=[],arms=[];
    for(const i of[0,1]){const low=lerp(kn[i],ankles[i],.72),q=i*2.1+shift;
      const a=limbOf(hp[i],kn[i],.098,.074,.0085,t=>.3+.9*bump(.1,.2)(t)+.8*bump(.95,.2)(t),q),c=limbOf(kn[i],low,.072,.068,.0095,t=>.3+.9*bump(0,.2)(t)+bump(.95,.3)(t),q+1);legs.push((x,y,z)=>smin(a(x,y,z),c(x,y,z),.03));
      const u=limbOf(sh[i],el[i],.069,.057,.0075,t=>.3+.5*bump(.1,.2)(t)+bump(.95,.22)(t),q+2),f=limbOf(el[i],lerp(el[i],grip[i].wrist,.93),.056,.040,.0065,t=>.35+.9*bump(.02,.25)(t)+.6*bump(.95,.2)(t),q+3);arms.push((x,y,z)=>smin(u(x,y,z),f(x,y,z),.022))}
    const pel=ellipsoid(add(hip,[-.01,.012,0]),[.128,.115,.165]),chest=placed(ellipsoid([0,.05,0],[.118,.20,.172]),C),abd=placed(ellipsoid([0,-.13,0],[.114,.19,.152]),C),yoke=placed(limb([0,.175,-.13],[0,.175,.13],.066,.066),C);
    const f=(x,y,z)=>smin(smin(smin(smin(smin(chest(x,y,z),abd(x,y,z),.06),pel(x,y,z),.05),yoke(x,y,z),.05),Math.min(legs[0](x,y,z),legs[1](x,y,z)),.045),Math.min(arms[0](x,y,z),arms[1](x,y,z)),.024);
    const P=[...hp,...kn,...ankles,...sh,...el,...grip.map(g=>g.wrist)],lo=[0,1,2].map(k=>Math.min(...P.map(p=>p[k]))-.16),hi=[0,1,2].map(k=>Math.max(...P.map(p=>p[k]))+.16),inv=C.clone().invert(),v=new THREE.Vector3();
    sculpt(b,f,lo,hi,.0312,camo(shift),(x,y,z)=>{v.set(x,y,z).applyMatrix4(inv);return v.y>-.13&&v.y<.14&&Math.abs(v.z)<.120&&Math.abs(v.x)<.130&&Math.abs(v.x)>.04});
    // boots: heel, instep, toe and a thick sole
    for(const i of[0,1]){const a=ankles[i],m=E(a[0],a[1],a[2],0,(i?-1:1)*.14,toes*Math.PI/180).multiply(E(0,-.10,0));b.push(m);const up=go(m.clone().invert(),lerp(a,kn[i],.36)),s=limb([-.002,.095,0],up,.047,.052),mid=limb([-.01,.066,0],[.095,.046,0],.046,.039),toe=ellipsoid([.135,.040,0],[.054,.036,.046]),heel=ellipsoid([-.045,.048,0],[.044,.046,.036]),so=roundBox([.044,.015,0],[.142,.015,.041],.012);
      sculpt(b,(x,y,z)=>Math.min(smin(smin(smin(s(x,y,z),mid(x,y,z),.04),heel(x,y,z),.03),toe(x,y,z),.03),so(x,y,z)),[-.14,-.02,-.10],[.22,.27,.10],.0215,(x,y)=>y<.031?SOLE:BOOT);b.pop();
      b.push(E(...kn[i],0,(i?-1:1)*splay*.5,-.55)).at(0,.004,0,0,0,Math.PI/2).lathe([[.036,.066],[.070,.066],[.086,.056],[.096,.036],[.100,0]],14,HARD).pop().pop()}
    // fists
    for(const i of[0,1]){const s=i?1:-1,chain=ps=>{const l=ps.slice(1).map((p,k)=>limb(ps[k],p,.0125-.001*k,.0115-.001*k));return(x,y,z)=>Math.min(...l.map(f=>f(x,y,z)))};b.push(grip[i].m);
      const F=[-.033,-.011,.011,.033].map(y=>chain([[-.046,y,s*.024],[-.004,y,s*.034],[.030,y,s*.016],[.024,y,-s*.018]])),th=chain([[-.050,.026,-s*.014],[-.012,.042,-s*.032],[.022,.040,-s*.026]]),pa=limb([-.044,-.026,0],[-.044,.026,0],.023,.024),wr=limb([-.050,0,0],[-.115,0,0],.026,.031);
      sculpt(b,(x,y,z)=>{let d=9;for(const f of F)d=smin(d,f(x,y,z),.005);return smin(smin(d,th(x,y,z),.006),smin(pa(x,y,z),wr(x,y,z),.02),.012)},[-.155,-.072,-.060],[.056,.076,.060],.0134,GLV);b.box(-.030,0,s*.040,.026,.062,.010,.004,HARD);b.at(-.108,0,0,0,0,Math.PI/2);strap(b,ring(.039,.039,0,9),.026,.005,WEBD,radial,true,11);b.pop();b.pop()}
    b.push(C.clone().multiply(Ti));K.vest(b);b.pop();b.push(C);
    if(belts)for(const s of[-1,1]){strap(b,[[-.165,.215,s*.085],[-.06,.275,s*.088],[.055,.262,s*.090],[.150,.155,s*.078],[.212,.055,s*.050],[.216,-.150,s*.016]],.040,.0035,BLK,p=>[p.x+.05,Math.max(0,p.y-.08),0],false,16);strap(b,[[.214,-.160,s*.010],[.165,-.185,s*.110],[.030,-.225,s*.195],[-.10,-.275,s*.200]],.040,.0035,BLK,p=>[p.x+.02,.12,p.z*.9],false,10)}
    if(belts)b.box(.219,-.160,0,.012,.052,.058,.005,HARD);b.pop()};
  const skull=b=>{b.push(H);
    const sk=ellipsoid([0,.022,0],[.098,.105,.078]),jaw=ellipsoid([.024,-.052,0],[.072,.062,.058]),nose=limb([.090,.004,0],[.101,-.026,0],.010,.014),neck=limb([-.016,-.050,0],go(H.clone().invert(),go(C,[-.004,.20,0])),.060,.070);
    sculpt(b,(x,y,z)=>smin(smin(smin(sk(x,y,z),jaw(x,y,z),.03),nose(x,y,z),.022),neck(x,y,z),.03)-.002*Math.sin(y*165+2.6*Math.sin(Math.atan2(z,x)*2.5)+x*24)*Math.max(0,Math.min(1,(-.01-y)*16)),[-.15,-.23,-.115],[.14,.075,.115],.0165,GAI,(x,y)=>y>.045&&x<.06);
    const o=ellipsoid([-.008,.034,0],[.138,.128,.119]),st=(a,c,x)=>{x=Math.max(0,Math.min(1,(x-a)/(c-a)));return x*x*(3-2*x)},cut=(x)=>.044-.080*st(.062,-.010,x)+.010*st(-.05,-.11,x);
    sculpt(b,(x,y,z)=>smax(o(x,y,z)+.0016*Math.sin(x*70+z*55+2*Math.sin(y*60)),cut(x)-y,.012),[-.170,-.075,-.142],[.152,.184,.142],.0190,camo(shift+2),(x,y,z)=>y<cut(x)+.004&&(x*x/.0098+z*z/.0072)<1);
    strap(b,Array.from({length:18},(_,i)=>{const a=i/18*6.283,k=.968;return[-.008+Math.cos(a)*(.138*k+.004),.066+.012*Math.cos(a),Math.sin(a)*(.119*k+.004)]}),.020,.003,WEBD,p=>[p.x+.008,.05,p.z],true,24);
    for(const s of[-1,1]){b.at(-.008,-.042,s*.074,0,-s*Math.PI/2,0).lathe([[0,.034],[.014,.036],[.030,.028],[.034,0]],14,HARD).pop();strap(b,[[.044,-.006,s*.100],[.044,-.045,s*.080],[.046,-.092,s*.048],[.054,-.118,0]],.016,.003,WEBD,p=>[.1*p.x,p.y<-.08?-1:0,s*.6],false,8)}
    b.tube([[.0,-.05,.100],[.06,-.075,.085],[.115,-.062,.030]],.0045,BLK,5,8);b.box(.120,-.060,.014,.018,.016,.034,.005,BLK);   // headset microphone
    b.box(.134,.092,0,.012,.036,.034,.003,BLK);b.pop();b.push(H.clone().multiply(Hi));K.eyewear(b);b.pop()};
  return{body,head:skull,eye:go(H,[.150,.012,0])}}
