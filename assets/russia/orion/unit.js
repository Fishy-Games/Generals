// Orion (Inokhodets) spy drone. x forward, y up, z right, metres. Shapes are given by d, the distance back from the nose tip, as on a drawing; X turns it into x
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage,wing} from '../../../core/airframe.js';
import {steps,sheet,slab,panel,seam,setMoving} from '../../../core/jet.js';

export const meta={
  id:'orion',name:'Orion',faction:'russia',kind:'aircraft',
  twin:'mq-9-reaper',
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres. The propeller sits inside the length, so hull and overall are the same
  size:{hull:8,height:3.1,overall:8,span:16.2},
  contact:[2.6,.7],shelter:[0,0],dust:.10,view:{close:10.5,look:1.35,soft:2.0},
  gunLimits:[-25,30],
  sources:['https://www.globalsecurity.org/military/world/russia/orion.htm','https://en.wikipedia.org/wiki/Kronshtadt_Orion','https://armyrecognition.com/focus-analysis-conflicts/air/aviation-defence-industry-technology/orion-drones-delivered-to-russian-armed-forces-part-1','https://commons.wikimedia.org/wiki/File:Kronstadt_Orion_left_side_ARMY-2022.jpg','https://commons.wikimedia.org/wiki/File:Kronstadt_Orion-E_front_right_ARMY-2022.jpg','https://commons.wikimedia.org/wiki/File:Orion_UAV_Army-2022_2022-08-20_2417.jpg','https://commons.wikimedia.org/wiki/File:Orion_UAV_Army-2022_2022-08-20_2418.jpg'],
  known:['Sources disagree a little: the span is given as 16 or 16.2 m and the height as 3 or 3.1 m. 16.2 and 3.1 are used','Only length, span and height are published. Everything else, such as the propeller, wheel track, body depth and tail angle, is measured from photographs',
    'The real one is grey with a white nose. Here it is olive green with a darker nose, because Russia is olive green','It carries no weapons, because its job here is spying','The first-person view sits just above the nose. The real pilot flies by camera from the ground','The propeller turns all the time in the viewer, at a watchable speed',
    'The camera ball follows the steering levers in the viewer until it has controls of its own','No drawing of the folding legs is published, so which way they swing and the shape of the wheel bays are worked out to fit the body','The bay for a radar or extra cameras under the wing is shown shut','Tyres and shock struts do not squash','The engine intake ends in darkness, and there is no exhaust haze yet','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:GRY,dark:GRY2,panel:PAN}=PAINT.russia,DOME=GRY2,{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{PI,sin,cos,abs,sqrt,min,max}=Math,H=PI/2,X=d=>4-d,mix=(a,b,t)=>a+(b-a)*t,LINE={...PAN,p:.6},STUD={...DARK,r:.5},BLADE={...DARK,r:.6,m:.1},AMBER={...BRASS,r:.7,m:0},pale={...WHT,r:.62};
const sides=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};
const across=(b,x,y,z,f)=>{b.at(x,y,z,0,-H,0);f(b);b.pop()};  // turn a lathe so its axis runs to the right
function beam(b,p,q,w,h,mat,up=[0,1,0],bev=.005){const P=V(...p),Q=V(...q),d=Q.clone().sub(P).normalize(),s=d.clone().cross(V(...up)).normalize().multiplyScalar(w/2),u=s.clone().cross(d).normalize().multiplyScalar(h/2),r=c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,e])=>c.clone().addScaledVector(s,a).addScaledVector(u,e).toArray());return b.loft(r(P),r(Q),bev,mat)}

// ---------- body: [d, height of the widest line, up, down, half width, squareness above, below]
const rows=r=>skin(r.map(([d,y,up,down,w,n=2.1,nb=2.6])=>({x:X(d),y,up,down,w,n,nb})));
const HULL=rows([[0,.985,.010,.010,.012],[.03,.99,.040,.034,.07],[.12,.995,.095,.065,.145],[.30,1,.20,.092,.22],[.55,1,.335,.110,.285],[.85,1,.450,.118,.335],[1.15,1,.525,.12,.355],[1.40,1,.532,.12,.355],[1.75,1,.485,.12,.342,2.2],[2.2,1,.418,.12,.322,2.5],[3,1,.388,.12,.314,2.9],[4.4,1,.385,.12,.314,3],[5.7,1,.385,.12,.308,2.9],[6.4,1.02,.38,.135,.292,2.7],[6.9,1.06,.36,.155,.275,2.4,2.4],[7.2,1.10,.33,.195,.262,2.2,2.2],[7.48,1.15,.258,.258,.255,2,2]]);
// the cooling scoop under the tail
const SCOOP=rows([[6.82,.83,.13,.105,.185,2.4,3],[6.88,.83,.14,.125,.205,2.4,3],[7.05,.83,.15,.145,.215,2.4,3],[7.30,.835,.16,.150,.215,2.4,3],[7.47,.85,.16,.150,.195,2.4,3]]);
const hull=(d,a,o=0)=>HULL(X(d),a,o),scoop=(d,a,o=0)=>SCOOP(X(d),a,o),IN=d=>[X(d),HULL.at(X(d)).y+.08,0];
// wheel wells: distance from the nose, where the leg's own slot ends, and the angle round the body where the opening stops
const MW={d:[4.27,5.86],slot:4.58,a:2.10,top:1.312,in:.80},NW={d:[1.97,3.14],slot:2.26,a:2.76,top:1.29,in:1};
const inWell=(W,d,a)=>d>W.d[0]&&d<W.d[1]&&abs(a)>W.a;

// ---------- thin surfaces: le(h), te(h), half thickness half(h) and place(h,d,q), where q is the distance off the middle plane
const th=c=>c<=0||c>=1?0:max(0,(1.4845*sqrt(c)-.63*c-1.758*c*c+1.4215*c**3-.518*c**4)*2);
const root=h=>max(0,min(1,(.95-h)/.65))**2; // the wing swells where it meets the body
const WING={le:h=>4.00+h*.032-.16*root(h),te:h=>5.06-h*.035+.14*root(h),half:h=>mix(.082,.034,h/8.1)*(1+.35*root(h)),place:(h,d,q)=>V(X(d),1.255+h*.016+q,h)};
const CANT=45*PI/180,TAIL={le:h=>6.42+h*.355,te:h=>7.42+h*.135,half:h=>mix(.060,.024,h/2.55),place:(h,d,q)=>V(X(d),1.285+h*cos(CANT)-q*sin(CANT),.135+h*sin(CANT)+q*cos(CANT))};
const hW=z=>mix(WING.le(z),WING.te(z),.75),hT=h=>mix(TAIL.le(h),TAIL.te(h),.64),FLAP=[.80,3.60],AIL=[4.40,7.72],RV=[.42,2.36],SPAN=8.10,TOP=2.55;
const thick=(S,h,d)=>max(.003,S.half(h)*th((d-S.le(h))/(S.te(h)-S.le(h)))),VS=[0,.004,.014,.035,.075,.14,.24,.38,.54,.70,.85,.95,1];
function foil(b,S,hs,a,z,mat,{round,tip,vs=VS}={}){const f=s=>(h,v)=>{const A=a(h),d=mix(A,z(h),v),r=thick(S,h,A+.001),k=round&&d-A<r?sqrt(max(0,1-(1-(d-A)/r)**2)):1,e=tip!==undefined&&h>tip-.09?.25+.75*sqrt(max(0,(tip-h)/.09)):1;return S.place(h,d,s*max(.002,thick(S,h,d)*k*e))};return slab(b,f(1),f(-1),hs,vs,mat)}
const onFoil=(S,s)=>(h,d)=>S.place(h,d,s*thick(S,h,d));
// a row of n flush fasteners from [u,v] to [u,v] on a sheet, facing away from a point inside
function studs(b,f,p,q,n,I,r=.007){for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5,u=mix(p[0],q[0],t),v=mix(p[1],q[1],t),c=f(u,v),e=.004,N=f(u+e,v).sub(f(u-e,v)).cross(f(u,v+e).sub(f(u,v-e))).normalize();if(N.dot(c.clone().sub(V(...I)))<0)N.negate();const a=V(1,0,0).addScaledVector(N,-N.x).normalize(),k=N.clone().cross(a);c.addScaledVector(N,.005);
  b.fan([...Array(6).keys()].map(j=>c.clone().addScaledVector(a,cos(j*PI/3)*r).addScaledVector(k,sin(j*PI/3)*r)),Array(6).fill(N),STUD,.5)}}

// the inside of a wheel well: a roof and two sloping walls with ribs, and ends cut to the shape of the belly
function well(b,W){const[d0,d1]=W.d,as=steps(W.a,2*PI-W.a,14),low=d=>hull(d,W.a),c=[X((d0+d1)/2),1.1,0],k=t=>mix(1,W.in,t);
  sheet(b,(d,t)=>V(X(d),W.top,mix(-1,1,t)*low(d).z*W.in),steps(d0,d1,8),[0,1],pale,{toward:c});
  sides(b,()=>sheet(b,(d,t)=>{const p=low(d);return V(p.x,mix(p.y,W.top,t),p.z*k(t))},steps(d0,d1,8),[0,1],pale,{toward:c}));
  for(const d of[d0,d1])sheet(b,(a,t)=>{const p=hull(d,a);return V(p.x,mix(p.y,W.top,t),p.z*k(t))},as,[0,1],pale,{toward:c});
  for(const d of steps(d0+.18,d1-.18,4))b.box(X(d),W.top-.014,0,.022,.028,low(d).z*1.9*W.in,.003,GRY2);
  sides(b,()=>b.tube([[X(d0+.04),W.top-.035,low(d0).z*.66],[X((d0+d1)/2),W.top-.03,low(d0).z*.60],[X(d1-.04),W.top-.035,low(d1).z*.66]],.007,STEEL,6,8))}

const EDGE=1.75; // where the nose cover meets the metal body
function body(b){
  const xs=[.52,EDGE,...MW.d,...NW.d].map(X),ang=[H,-H,MW.a,-MW.a,NW.a,-NW.a];
  fuselage(b,HULL,(x,a)=>{const d=X(0)-x;return inWell(MW,d,a)||inWell(NW,d,a)?null:d<.52||d<EDGE&&abs(a)<H?DOME:GRY},{nx:84,na:56,cuts:[...xs,...[.008,.02,.045,.08,.16].map(X)],angles:ang});
  well(b,MW);well(b,NW);
  // cooling scoop: open at the front, with a grille at the back
  fuselage(b,SCOOP,GRY,{nx:14,na:48,open:true});
  const mid=V(X(6.82),.825,0),lip=(t,a)=>{const p=scoop(6.82,a),k=t*H;return p.lerp(mid,.13*(1-cos(k))).add(V(.022*sin(k),0,0))},duct=(t,a)=>scoop(6.82,a).lerp(mid,.13).add(V(.022-.40*t,0,0));
  sheet(b,lip,steps(0,1,5),steps(-PI,PI,48),GRY2,{face:[X(7),.83,0]});sheet(b,duct,[0,.12,.3,1],steps(-PI,PI,48),t=>t<.12?GRY2:t<.3?DARK:HOLE,{toward:[X(7),.83,0]});
  sheet(b,(a,t)=>scoop(7.12,a).lerp(V(X(7.12),.83,0),t),steps(-PI,PI,40),[0,1],HOLE,{toward:[X(6.8),.83,0]});for(let i=0;i<5;i++)b.box(X(6.89),.80,-.13+i*.065,.05,.16,.006,.002,DARK);
  sheet(b,(a,t)=>scoop(7.47,a).lerp(V(X(7.47),.85,0),t),steps(-PI,PI,40),[0,.14,1],(a,t)=>t<.14?GRY2:HOLE,{toward:[X(7.9),.85,0]});for(let i=0;i<4;i++)b.box(X(7.475),.725+i*.036,0,.012,.008,.33,.002,GUNM);
  // engine plate that closes the back of the body, behind the spinner
  b.at(X(7.48),1.15,0).lathe([[-.020,0],[-.020,.225],[0,.250],[.02,.250]],48,DARK).pop();
  // exhaust stubs under the tail, one each side
  sides(b,()=>{const p=hull(7.22,2.05);b.at(p.x+.05,p.y+.01,p.z-.02,0,.42,-.22).lathe([[-.16,.026],[-.16,.034],[.10,.034],[.10,0]],18,GUNM).lathe([[-.155,0],[-.155,.027]],16,HOLE).pop();
    // two small flush cooling scoops on each side of the engine
    for(const[d,a]of[[6.62,1.18],[6.62,1.62]]){const f=(D,A)=>hull(D,A);panel(b,f,[d,d+.17],[a-.09,a+.09],[X(d),1.1,0],GRY2,{h:.012,nu:4,nv:3,bevel:.014});panel(b,f,[d-.004,d+.05],[a-.06,a+.06],[X(d),1.1,0],HOLE,{h:.0145,nu:2,nv:3,bevel:.004})}})
}
function wings(b){sides(b,s=>{
  const W=WING,g=.010,one=(z0,z1,z,o)=>foil(b,W,steps(z0,z1,max(1,Math.round((z1-z0)/.40)),.45,.6,.75),W.le,z,GRY,o),cut=z=>hW(z)+.008; // the fixed part reaches just over the round nose of each flap, so no light shows through
 
  // the top of the wing runs on into the shoulder of the body, which closes the gap above the root
  sheet(b,(z,v)=>onFoil(W,1)(z,mix(W.le(z),W.te(z),v)),steps(.09,.297,3),VS,GRY,{face:[X(4.5),1,.2]});
  one(.295,FLAP[0]-g,W.te);one(FLAP[0]-g,FLAP[1]+g,cut);one(FLAP[1]+g,AIL[0]-g,W.te);one(AIL[0]-g,AIL[1]+g,cut);foil(b,W,[AIL[1]+g,7.85,7.96,8.01,8.05,8.08,SPAN],W.le,W.te,GRY,{tip:SPAN});
  for(const q of[1,-1]){const f=onFoil(W,q),I=[X(4.6),1.30,4];
    foilStrip(b,f,I);for(const z of[1.95,5.9])seam(b,f,[[z,W.le(z)+.05],[z,hW(z)-.03]],I,LINE);for(const z of[FLAP[0]-g,FLAP[1]+g,AIL[0]-g,AIL[1]+g])joint(b,f,W,z,hW(z)-g,I);joint(b,f,W,4.0,W.te(4)-.01,I);seam(b,f,[[.8,4.42],[7.74,4.48]],I,LINE,{w:.007});
    studs(b,f,[.9,4.26],[7.6,4.39],74,I,.006);studs(b,f,[.9,hW(.9)-.045],[7.6,hW(7.6)-.045],74,I,.006);for(const z of[3.96,4.04])studs(b,f,[z,W.le(z)+.08],[z,W.te(z)-.05],9,I,.006)}
  // access plates: two on top near the body, a row underneath
  for(const z of[1.35,2.7,4.7,6.4]){panel(b,(d,h)=>onFoil(W,-1)(h,d),[4.52,4.67],[z-.13,z+.13],[X(4.6),1.31,z],GRY2,{h:.0035,back:.002,nu:2,nv:3});studs(b,onFoil(W,-1),[z-.10,4.545],[z+.10,4.545],4,[X(4.6),1.33,z],.005);studs(b,onFoil(W,-1),[z-.10,4.645],[z+.10,4.645],4,[X(4.6),1.33,z],.005)}
  for(const z of[1.15,2.35]){panel(b,(d,h)=>onFoil(W,1)(h,d),[4.36,4.62],[z-.16,z+.16],[X(4.5),1.2,z],GRY,{h:.0035,back:.002,nu:3,nv:3});studs(b,onFoil(W,1),[z-.13,4.385],[z+.13,4.385],5,[X(4.5),1.2,z],.005);studs(b,onFoil(W,1),[z-.13,4.595],[z+.13,4.595],5,[X(4.5),1.2,z],.005)}
  // fuel filler cap on top of the wing root
  {const p=onFoil(W,1)(.62,4.45);b.at(p.x,p.y-.004,p.z,0,0,H).lathe([[0,.045],[.007,.043],[.009,.030],[.006,.028],[.006,0]],22,STEEL).pop()}
  // levers that drive the flap and ailerons, in fairings under the wing
  for(const z of[1.25,3.1,4.95,7.05]){const d=hW(z),y=W.place(z,d,-thick(W,z,d)).y;b.at(X(d-.05),y-.008,z,0,0,.03,[.72,.66,.45]).lathe([[-.30,0],[-.28,.018],[-.12,.055],[.06,.070],[.22,.050],[.32,.016],[.34,0]],16,GRY2).pop()}
  // tip: position light at the front, white strobe behind it, two static wicks at the back
  const tip=(d,v)=>W.place(SPAN-.030+.022*(1-(v/.022)**2),d,v);panel(b,tip,[4.36,4.50],[-.013,.013],[X(4.5),1.38,7.7],s>0?GLASS:RED,{h:.010,nu:3,nv:4,bevel:.004});panel(b,tip,[4.515,4.575],[-.012,.012],[X(4.5),1.38,7.7],WHT,{h:.009,nu:2,nv:4,bevel:.004});
  for(const z of[7.82,7.98]){const p=W.place(z,W.te(z)-.01,0);b.bar([p.x,p.y,p.z],[p.x-.11,p.y-.004,p.z],.0035,DARK,5)}})}
// a dark rubber strip along the front edge of a wing, which breaks ice
function foilStrip(b,f,I){sheet(b,(z,v)=>{const d=WING.le(z)+v,p=f(z,d);return p.add(V(.003,(p.y>WING.place(z,d,0).y?1:-1)*.0025,0))},steps(.95,7.66,18),[.0,.005,.015,.035,.06],PAN,{face:I})}
// a joint line across a thin surface, close-set at the front where the skin curves most
const joint=(b,f,S,h,end,I)=>seam(b,f,[.0005,.004,.012,.03,.07,.14,.26,.42,.6,.8,1].map(t=>[h,mix(S.le(h),end,t)]),I,LINE,{w:.016,h:.003});
function tail(b){sides(b,s=>{const F=TAIL,cut=h=>hT(h)+.006;foil(b,F,[0,.2,RV[0]-.01],F.le,F.te,GRY);foil(b,F,[RV[0]-.01,.8,1.25,1.8,RV[1]+.01],F.le,cut,GRY);foil(b,F,[RV[1]+.01,2.42,2.48,2.51,2.535,TOP],F.le,F.te,GRY,{tip:TOP});
  for(const q of[1,-1]){const f=onFoil(F,q),I=F.place(1.2,7.2,0).toArray();for(const h of[RV[0]-.01,RV[1]+.01])joint(b,f,F,h,hT(h)-.009,I);studs(b,f,[.5,hT(.5)-.045],[2.3,hT(2.3)-.045],26,I,.006);studs(b,f,[.5,F.le(.5)+.16],[2.3,F.le(2.3)+.10],26,I,.006);seam(b,f,[[1.02,F.le(1.02)+.03],[1.02,hT(1.02)-.02]],I,LINE,{w:.007});
    // access plate near the foot of each fin
    const pf=(d,h)=>f(h,d);panel(b,pf,[F.le(.72)+.20,F.le(.72)+.43],[.56,.90],I,GRY,{h:.0035,back:.002,nu:3,nv:3});for(const h of[.59,.87])studs(b,f,[h,F.le(.72)+.225],[h,F.le(.72)+.405],4,I,.005)}
  // hinge levers on the underside
  for(const h of[.72,1.75]){const d=hT(h),p=F.place(h,d-.03,0);b.at(p.x,p.y,p.z,CANT,0,0).box(0,-.040-F.half(h)*.5,0,.20,.055,.022,.008,GRY2).pop()}})}

const quat=n=>new THREE.Quaternion().setFromUnitVectors(V(1,0,0),n);
function details(b){
  const f=(d,a)=>hull(d,a),c=(d,a)=>scoop(d,a),I=[X(4),1.1,0],ring=(d,a0,a1,o={})=>seam(b,f,steps(a0,a1,16).map(a=>[d,a]),[X(d),1.1,0],LINE,o),on=(d,a,g,out=0)=>{b.push(new THREE.Matrix4().compose(f(d,a),quat(HULL.normal(X(d),a)),V(1,1,1)));if(out)b.at(out,0,0);g(b);if(out)b.pop();b.pop()};
  sides(b,()=>{
    // nose cover: its joint round the back, along the widest line, and round the tip
    seam(b,f,steps(.52,EDGE,12).map(d=>[d,H]),[X(1.2),1,0],LINE,{w:.012});ring(EDGE,0,H,{w:.012});ring(.52,0,PI,{w:.010});
    studs(b,f,[EDGE-.035,.12],[EDGE-.035,1.5],14,I,.006);studs(b,f,[EDGE+.035,.12],[EDGE+.035,1.5],14,I,.006);studs(b,f,[.60,H-.06],[1.70,H-.06],16,I,.006);studs(b,f,[.60,H+.10],[1.70,H+.10],16,I,.006);
    // body frames and long joints
    for(const d of[3.22,3.86])ring(d,0,PI);ring(5.98,0,PI);ring(6.74,0,2.5);seam(b,f,[[EDGE,1.95],[MW.d[0]-.03,1.95]],I,LINE,{w:.007});seam(b,f,[[5.98,1.72],[7.44,1.72]],I,LINE,{w:.007});
    for(const d of[3.18,3.26,3.82,3.90,5.94,6.02,6.78])studs(b,f,[d,.1],[d,d>6.5?1.9:2.9],d>6.5?14:20,I,.006);
    // the long hatch behind the nose, then smaller ones
    for(const[d0,d1,a0,a1]of[[1.92,3.06,.62,1.36],[3.34,3.74,.95,1.42],[5.32,5.80,.66,1.28],[6.10,6.52,1.0,1.55],[3.36,3.72,1.62,1.86],[2.0,2.9,1.62,1.84],[6.92,7.34,.66,1.45]]){panel(b,f,[d0,d1],[a0,a1],[X((d0+d1)/2),1.1,0],GRY,{h:.004,nu:5,nv:5});for(const a of[a0+.07,a1-.07])studs(b,f,[d0+.03,a],[d1-.03,a],Math.round((d1-d0)*13),I,.006);for(const d of[d0+.03,d1-.03])studs(b,f,[d,a0+.17],[d,a1-.17],3,I,.006)}
    // latches on the long hatch, cooling slots over the engine
    for(const d of[2.12,2.49,2.86])panel(b,f,[d-.035,d+.035],[1.345,1.385],I,STEEL,{h:.007,nu:2,nv:2,bevel:.004});for(let i=0;i<5;i++)panel(b,f,[7.0+i*.055,7.026+i*.055],[.92,1.2],[X(7.1),1.1,0],HOLE,{h:.0055,nu:1,nv:3,bevel:.002});
    // air pressure plates and a probe on each side, ahead of the wing, and a lifting point
    on(3.54,1.52,b=>b.lathe([[-.004,.036],[.004,.036],[.006,.012],[.002,.010],[.002,0]],18,STEEL));on(3.98,1.30,b=>b.lathe([[-.004,.030],[.004,.030],[.005,0]],18,BRASS));on(5.86,1.40,b=>b.lathe([[-.004,.026],[.004,.026],[.005,0]],18,BRASS));
    on(.74,1.74,b=>{b.lathe([[-.01,.022],[.005,.022],[.007,.009],[.050,.008],[.050,0]],14,STEEL)});{const p=f(.74,1.74).addScaledVector(HULL.normal(X(.74),1.74),.048);b.bar([p.x-.02,p.y,p.z],[p.x+.13,p.y,p.z],.0065,STEEL,10)}
    // scoop: joint, latches
    seam(b,c,steps(H-.2,PI,14).map(a=>[7.16,a]),[X(7.1),.83,0],LINE,{w:.008});studs(b,c,[7.12,1.7],[7.12,3.0],9,[X(7.1),.83,0],.006);studs(b,c,[7.20,1.7],[7.20,3.0],9,[X(7.1),.83,0],.006)
  });
  // thin metal strips along the nose cover, which lead lightning away, each held by small screws
  for(const a of[-.95,-.48,0,.48,.95]){seam(b,f,steps(.62,1.68,12).map(d=>[d,a]),[X(1.2),1,0],STEEL,{w:.011,h:.004});studs(b,f,[.66,a],[1.64,a],8,[X(1.2),1,0],.008)}
  // wind vane and a short aerial on top of the nose cover
  {const y=f(1.06,.24);b.prism([[y.x+.05,y.y-.02],[y.x-.01,y.y+.10],[y.x-.045,y.y+.10],[y.x-.055,y.y-.02]],y.z-.006,y.z+.006,.002,PAN)}
  // fixed camera in the tip of the nose, for take-off and landing
  {const p=f(.10,0);b.box(X(.10),p.y+.012,0,.10,.055,.075,.012,DARK);b.at(X(.052),p.y+.016,0).lathe([[-.02,.022],[.006,.022],[.009,.017],[.003,.016]],18,GUNM).lathe([[.004,.016],[.006,0]],16,GLASS).pop()}
  // top: two navigation discs, a blade aerial, a whip, and the orange-red beacon on its hump between the fins
  const up=d=>f(d,0).y;for(const[d,r]of[[2.42,.075],[4.36,.062],[4.78,.062]])b.at(X(d),up(d)-.006,0,0,0,H).lathe([[0,r],[.010,r*.97],[.020,r*.72],[.024,0]],26,GRY2).pop();
  for(const[d,h]of[[3.58,.13],[5.52,.10]]){const y=up(d);b.prism([[X(d)+.085,y-.01],[X(d)-.02,y+h],[X(d)-.075,y+h],[X(d)-.085,y-.01]],-.008,.008,.003,GRY2);b.box(X(d),y+.002,0,.21,.008,.05,.003,GRY2)}
  b.bar([X(5.12),up(5.12)-.01,0],[X(5.17),up(5.12)+.26,0],.0045,DARK,6);b.post(X(5.12),up(5.12)-.01,0,.016,.03,STEEL,12);
  {const y=up(6.32);b.loft([[X(6.12),y-.02,-.055],[X(6.12),y-.02,.055],[X(6.62),y-.02,.055],[X(6.62),y-.02,-.055]],[[X(6.22),y+.045,-.036],[X(6.22),y+.045,.036],[X(6.50),y+.045,.036],[X(6.50),y+.045,-.036]],.012,GRY);b.at(X(6.35),y+.045,0,0,0,H,[1,1,.62]).lathe([[-.01,.062],[.008,.062],[.012,.054],[.030,.050],[.046,.030],[.050,0]],22,RED,[GUNM,GUNM]).pop()}
  // belly: aerials, a drain, and the radio dish in its pod on a short pylon
  for(const[d,h]of[[3.40,.10],[3.98,.12],[6.44,.09]]){const y=f(d,PI).y;b.prism([[X(d)+.085,y+.02],[X(d)+.005,y-h],[X(d)-.055,y-h],[X(d)-.085,y+.02]],-.008,.008,.003,GRY2)}
  panel(b,f,[3.36,3.80],[2.62,2*PI-2.62],[X(3.6),1.1,0],GRY,{h:.004,nu:3,nv:6});
  {const x=X(6.18),oval=(a,w,y,x0)=>[...Array(12).keys()].map(i=>{const t=i*PI/6;return[x0+cos(t)*a,y,sin(t)*w]});b.loft(oval(.20,.060,.90,x+.02),oval(.115,.040,.66,x-.03),.004,GRY);b.loft(oval(.115,.040,.668,x-.03),oval(.17,.13,.615,x-.03),.004,GRY);
    b.at(x-.03,.59,0,0,0,H,[1,1,.80]).lathe([[-.085,0],[-.080,.09],[-.060,.150],[-.030,.182],[-.012,.188]],40,DOME).lathe([[-.012,.188],[-.010,.192],[.006,.192],[.010,.186],[.030,.160],[.040,.110],[.040,0]],40,GRY).pop();for(let i=0;i<12;i++){const t=i*PI/6;b.at(x-.03+cos(t)*.174,.617,sin(t)*.139).post(0,-.004,0,.006,.008,STEEL,6,.002).pop()}}
  // mount for the camera ball
  b.at(X(BALL[0]),.872,0,0,0,H).lathe([[-.02,0],[-.02,.176],[0,.190],[.05,.200],[.06,.200]],40,GRY2).pop()}

// ---------- camera ball: a yoke that turns, and a ball that tips inside it. Drawn looking straight ahead
const BALL=[1.60,.700],BR=.196;
function yoke(b){const x=X(BALL[0]),y=BALL[1];b.at(x,.862,0,0,0,H).lathe([[-.035,0],[-.035,.166],[-.022,.180],[.004,.180],[.010,.170],[.010,0]],40,GUNM).pop();
  sides(b,()=>{b.loft([[x-.085,.845,.130],[x+.085,.845,.130],[x+.085,.845,.172],[x-.085,.845,.172]],[[x-.080,y,.200],[x+.080,y,.200],[x+.080,y,.228],[x-.080,y,.228]],.008,GRY);across(b,x,y,.192,b=>b.lathe([[0,.088],[.030,.088],[.040,.078],[.040,.036],[.045,.031],[.045,0]],28,GRY));for(let i=0;i<6;i++)across(b,x+cos(i*PI/3)*.058,y+sin(i*PI/3)*.058,.230,b=>b.cyl(0,.007,.0065,STEEL,6,.002))})}
// two round windows side by side below, a wide one above, as on the real ball
function ball(b){const x=X(BALL[0]),y=BALL[1],cut=.150;b.at(x,y,0);
  b.lathe([[-BR,0],...steps(-PI/2,Math.asin(cut/BR),30).slice(1).map(t=>[BR*sin(t),BR*cos(t)]),[cut,0]],48,GRY);
  for(const[z,Y,r]of EYES){b.at(cut-.02,Y,z).lathe([[0,r+.010],[.034,r+.010],[.040,r+.003],[.030,r]],30,GUNM).lathe([[.022,r],[.022,0]],24,HOLE).pop();for(let i=0;i<6;i++){const a=i*PI/3+.4;b.at(cut+.002,Y+cos(a)*(r+.018),z+sin(a)*(r+.018)).cyl(-.004,.004,.004,STEEL,6,.001).pop()}}
  seam(b,(t,a)=>V(BR*sin(t),BR*cos(t)*cos(a),BR*cos(t)*sin(a)),steps(-PI,PI,32).map(a=>[.12,a]),[0,0,0],LINE,{w:.007,h:.0025});
  for(let i=0;i<10;i++){const a=i/10*2*PI+.3;b.at(-.12,cos(a)*.151,sin(a)*.151).box(0,0,0,.022,.010,.010,.002,STEEL).pop()}
  b.pop()}
const EYES=[[-.052,-.030,.044],[.058,-.030,.034],[0,.062,.028]];
function glazing(b){b.at(X(BALL[0]),BALL[1],0);EYES.forEach(([z,Y,r],i)=>b.at(.150,Y,z).lathe([[.002,r-.001],[.008,r*.6],[.010,0]],26,i==1?OPT:GLASS).pop());b.pop()}

// ---------- propeller: two blades, one mesh with the long pointed spinner
const PROP={x:X(7.63),y:1.15,r:.93};
function prop(b){const{x,y,r}=PROP;b.at(x,y,0);
  b.lathe([[.125,0],[.125,.228],[.118,.244],[.105,.250],[.02,.250],[-.07,.236],[-.16,.202],[-.24,.152],[-.31,.094],[-.350,.046],[-.366,.018],[-.370,0]].reverse(),56,GRY2);b.lathe([[.108,.2505],[.118,.2505]],56,DARK);for(let i=0;i<10;i++){const a=i*PI/5+.3;b.at(.075,cos(a)*.250,sin(a)*.250,0,0,0).push(new THREE.Matrix4().makeRotationX(a)).post(0,-.004,0,.007,.006,STEEL,6,.001).pop().pop()}
  for(let i=0;i<2;i++){b.at(0,0,0,i*PI,0,0);
    b.at(.005,.20,0,0,0,H).lathe([[0,.066],[.060,.062],[.072,.052],[.072,0]],22,DARK).pop();
    b.at(0,0,0,0,H,0);wing(b,[[.24,.078,.066,.95],[.31,.095,.048,.86],[.40,.128,.034,.72],[.53,.150,.025,.58],[.66,.148,.019,.47],[.755,.138,.016,.41],[.785,.134,.015,.40],[.84,.122,.013,.38],[.885,.105,.011,.36],[.915,.076,.009,.35],[r,.036,.005,.35]].map(([h,chord,thick,twist])=>({le:[chord*.42*cos(twist),h,chord*.42*sin(twist)],chord,thick,twist})),t=>t*10>6?AMBER:BLADE,{up:[0,0,1],n:7});b.pop();
    b.pop()}
  b.pop()}

// ---------- control surfaces, each drawn in place
const surf=(S,[h0,h1],hinge,n)=>b=>{foil(b,S,steps(h0,h1,n),hinge,S.te,GRY,{round:1});for(const q of[1,-1]){const f=onFoil(S,q),m=(h0+h1)/2,I=S.place(m,mix(hinge(m),S.te(m),.5),0).toArray();for(let i=1;i<4;i++){const h=mix(h0,h1,i/4);seam(b,f,[[h,hinge(h)+.04],[h,S.te(h)-.015]],I,LINE,{w:.006})}studs(b,f,[h0+.05,hinge(h0+.05)+.05],[h1-.05,hinge(h1-.05)+.045],Math.round((h1-h0)*9),I,.006)}};

// ---------- landing gear
const WR=.195,WT=.11,KN=.103,MG={p:[X(4.40),.995,.16],w:[X(4.62),WR,1.05]},NG={p:[X(2.10),.985,0],w:[X(2.08),.175,0],r:.175};
function mainLeg(b){const[x,y,z]=MG.p,[wx,wy,wz]=MG.w,k=t=>[mix(x,wx,t),mix(y,wy+.025,t),mix(z,wz-KN,t)],off=(t,o,u=.010)=>{const p=k(t);return[p[0]+o,p[1]+u,p[2]]};
  b.at(x,y,z).cyl(-.10,.10,.040,GUNM,20,.006).pop();
  // a flat tapering leg, then the sliding tube, collars and a scissor link
  beam(b,k(.02),k(.80),.085,.052,GRY,[0,1,1],.016);b.bar(k(.76),k(1),.024,STEEL,18);for(const t of[.10,.79])beam(b,k(t-.02),k(t+.02),.090,.062,GUNM,[0,1,1],.010);
  const m=off(.90,-.095,.03);beam(b,off(.80,-.045),m,.030,.014,GUNM,[0,1,1],.003);beam(b,m,off(.985,-.03),.030,.014,GUNM,[0,1,1],.003);
  b.tube([k(.08),off(.3,.030,.038),off(.6,.030,.038),off(.80,.040,.030),off(.92,.055,.02),[wx+.04,wy+.04,wz-.08]],.0055,RUB,6,16);for(const t of[.25,.45,.65])b.box(...off(t,.030,.036),.022,.012,.018,.002,STEEL);
  }
// the axle block turns on the end of the leg, so the wheels can stand side by side in the body. Axle and brake go with it
function axleBlock(b){const[wx,wy,wz]=MG.w;
  b.box(wx,wy+.012,wz-.103,.085,.092,.058,.012,GUNM);across(b,wx,wy,wz-.110,b=>{b.cyl(0,.145,.020,STEEL,16);b.lathe([[.026,0],[.026,.072],[.032,.084],[.078,.084],[.085,.072],[.085,0]],26,GUNM)});for(let i=0;i<6;i++)across(b,wx+cos(i*PI/3)*.068,wy+sin(i*PI/3)*.068,wz-.088,b=>b.cyl(0,.010,.009,STEEL,6,.002))}
function noseLeg(b){const[x,y]=NG.p,[wx,wy]=NG.w,k=t=>[mix(x,wx,t),mix(y,wy,t),0],e=[wx+.02,wy+.235];
  b.at(x,y,-.105,0,-H,0).cyl(0,.21,.032,GUNM,18,.005).pop();b.bar(k(0),k(.46),.036,GRY,18);b.bar(k(.44),[e[0],e[1]+.02,0],.025,STEEL,16);b.at(...k(.45),0,0,-H).cyl(-.028,.028,.046,GUNM,18,.005).pop();b.at(...k(.12),0,0,-H).cyl(-.022,.022,.046,GUNM,18,.005).pop();
  // folding brace at the back, the coil spring, then a trailing fork that carries the wheel
  sides(b,()=>beam(b,[x-.085,y+.01,.058],[k(.40)[0]-.02,k(.40)[1],.030],.018,.026,GUNM));
  const s0=[x-.062,y-.40],s1=[wx-.060,wy+.13];b.tube(steps(0,1,40).map(t=>[mix(s0[0],s1[0],t)+cos(t*7*2*PI)*.028,mix(s0[1],s1[1],t),sin(t*7*2*PI)*.028]),.0058,BRASS,6,96);b.bar([s0[0],s0[1]+.03,0],[s1[0],s1[1]-.02,0],.013,STEEL,12);b.box((s0[0]+x)/2,s0[1]+.022,0,.085,.030,.060,.006,GUNM);
  b.box(e[0],e[1],0,.075,.055,.150,.012,GUNM);sides(b,()=>b.loft([[wx-.022,wy-.025,.074],[wx+.022,wy-.025,.074],[wx+.022,wy-.025,.089],[wx-.022,wy-.025,.089]],[[e[0]-.030,e[1]+.02,.062],[e[0]+.030,e[1]+.02,.062],[e[0]+.030,e[1]+.02,.080],[e[0]-.030,e[1]+.02,.080]],.004,GUNM));b.box(s1[0]+.01,s1[1]-.02,0,.05,.028,.15,.006,GUNM);sides(b,()=>beam(b,[s1[0]+.01,s1[1]-.02,.081],[wx,wy,.081],.014,.030,GUNM,[0,1,0],.003));
  across(b,wx,wy,-.105,b=>b.cyl(0,.21,.016,STEEL,14));
  // landing light, brake line
  const l=k(.28);b.at(l[0]+.075,l[1],0).lathe([[-.04,.014],[-.024,.040],[.016,.046],[.026,.046],[.024,.040]],22,GUNM).lathe([[.018,.040],[.023,0]],20,WHT).pop();b.box(l[0]+.035,l[1],0,.045,.04,.04,.005,GUNM);b.tube([[x+.035,y-.06,.025],[l[0]+.045,l[1]-.10,.045],[e[0]+.045,e[1]+.09,.04],[e[0]+.015,e[1],.05]],.005,RUB,6,12)}
function wheel(b){const[x,y,z]=MG.w,r=WR,h=WT/2;b.at(x,y,z,0,-H,0);b.lathe([[-h*.60,r*.54],[-h*.94,r*.64],[-h,r*.78],[-h*.86,r*.91],[-h*.62,r*.975],[-h*.56,r*.955],[-h*.50,r*.985],[-h*.16,r],[-h*.11,r*.97],[h*.11,r*.97],[h*.16,r],[h*.50,r*.985],[h*.56,r*.955],[h*.62,r*.975],[h*.86,r*.91],[h,r*.78],[h*.94,r*.64],[h*.60,r*.54]],44,RUB);
  for(const s of[1,-1])b.lathe([[h*.16*s,0],[h*.20*s,r*.34],[h*.52*s,r*.47],[h*.72*s,r*.50],[h*.74*s,r*.57],[0,r*.57]][s>0?'reverse':'slice'](),36,pale);b.lathe([[-h*.55,0],[-h*.55,r*.14],[-h*.5,r*.17],[h*.62,r*.17],[h*.70,r*.14],[h*.72,0]],24,GUNM);
  for(const s of[1,-1])for(let i=0;i<8;i++){const a=i/8*2*PI;b.at(h*.21*s,cos(a)*r*.27,sin(a)*r*.27).lathe(s>0?[[0,r*.055],[.004,r*.055],[.005,0]]:[[-.005,0],[-.004,r*.055],[0,r*.055]],10,HOLE).pop();b.at(s>0?h*.40:-h*.40-.012,cos(a+.39)*r*.42,sin(a+.39)*r*.42).cyl(0,.012,r*.032,STEEL,6,.002).pop()}b.pop()}

// ---------- doors, drawn shut on the skin they cover. a0 to a1: how far they reach round the belly
const door=(d0,d1,a0,a1)=>b=>{const f=(d,a)=>hull(d,a),g=.004,n=max(1,Math.round((d1-d0)*3)),q=Math.sign(a1-a0);panel(b,f,[d0+g,d1-g],[a0,a1],IN((d0+d1)/2),GRY,{h:.004,back:.010,nu:max(3,Math.round((d1-d0)*7)),nv:6,liner:GRY2});
  for(const a of[a0+.08*q,a1-.08*q])studs(b,f,[d0+.04,a],[d1-.04,a],max(3,Math.round((d1-d0)*12)),IN((d0+d1)/2),.006);
  for(let i=0;i<n;i++){const d=mix(d0,d1,(i+.5)/n),N=t=>HULL.normal(X(d),mix(a0,a1,t)),p=t=>f(d,mix(a0,a1,t)).addScaledVector(N(t),-.016).toArray();beam(b,p(.12),p(.5),.022,.011,GRY,N(.3).toArray(),.002);beam(b,p(.5),p(.88),.022,.011,GRY,N(.7).toArray(),.002)}};

// How a main leg folds: back along the body, while the axle block turns square to the leg. Gives a hinge axis and an angle for each
function foldMain(){const p=V(...MG.p),v0=V(MG.w[0],MG.w[1],MG.w[2]-KN).sub(p),L=v0.length(),v1=V(0,1.098-p.y,.066-p.z);v1.x=-sqrt(L*L-v1.y**2-v1.z**2);const a=v0.normalize(),e=v1.normalize(),z=V(0,0,1);
  const square=u=>z.clone().addScaledVector(u,-z.dot(u)).normalize(),frame=u=>new THREE.Matrix4().makeBasis(u,square(u),u.clone().cross(square(u))),q=new THREE.Quaternion().setFromRotationMatrix(frame(e).multiply(frame(a).transpose()));if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);
  const t=2*Math.acos(min(1,q.w)),s=sin(t/2);return{axis:[q.x/s,q.y/s,q.z/s],angle:t*180/PI,turn:z.clone().cross(square(a)).normalize().toArray(),by:z.angleTo(square(a))*180/PI}}

export function build(){
  const mat=skinMat(meta,Object.values(PAINT.russia)),root=new THREE.Group(),geo=f=>{const b=new Builder();f(b);return b.geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},moving=[];
  const hullMesh=mesh(geo(b=>{body(b);wings(b);tail(b);details(b)}),'airframe');root.add(hullMesh);
  // hinge(shape, name, pivot, axis, limits, moves): a right-hand part and its mirror image share one shape. Its vertices stay at their true height.
  // On the left the axis is turned over as well, so the same angle does the same job on both sides; moves can differ through a function of the side
  const hinge=(g,name,p,ax,limits,moves,{both=true,parent,from=[0,0,0]}={})=>(both?[1,-1]:[1]).map(s=>{const G=new THREE.Group(),m=mesh(g,name+(both?s>0?'_right':'_left':'')+'_mesh'),a=V(...ax).normalize(),o=parent?from:[0,0,0];G.name=m.name.slice(0,-5);
    G.position.set(p[0]-o[0],p[1]-o[1],s*(p[2]-o[2]));m.position.set(-p[0],-p[1],-s*p[2]);m.scale.z=s;G.add(m);(parent?parent[s>0?0:1]:root).add(G);if(moves)moving.push({node:G,name:G.name,axis:(s>0?[a.x,a.y,a.z]:[-a.x,-a.y,a.z]).map(v=>+v.toFixed(5)+0),limits,moves:typeof moves==='function'?moves(s):moves});return G});
  const line=(S,[h0,h1],d)=>{const a=S.place(h0,d(h0),0);return[a.toArray(),S.place(h1,d(h1),0).sub(a).toArray()]},two=(lo,hi)=>[[-1,lo],[0,0],[1,hi]],behind=(f,r)=>h=>f(h)+r;
  {const[p,a]=line(WING,FLAP,behind(hW,.035));hinge(geo(surf(WING,FLAP,hW,8)),'flap',p,a,[-15,35],s=>({roll:two(8*s,-8*s),pitch:two(6,-4)}))}
  {const[p,a]=line(WING,AIL,behind(hW,.03));hinge(geo(surf(WING,AIL,hW,9)),'aileron',p,a,[-25,25],s=>({roll:two(20*s,-20*s)}))}
  {const[p,a]=line(TAIL,RV,behind(hT,.025));hinge(geo(surf(TAIL,RV,hT,7)),'tail_flap',p,a,[-30,30],s=>({pitch:two(18,-18),yaw:two(14*s,-14*s)}))}
  // camera ball
  const bp=[X(BALL[0]),BALL[1],0],Y=hinge(geo(yoke),'camera_mount',bp,[0,1,0],[-180,180],{yaw:two(70,-70)},{both:false}),B=hinge(geo(ball),'camera_ball',bp,[0,0,1],[-100,20],{pitch:two(-60,15)},{both:false,parent:Y,from:bp}),glass=mesh(geo(glazing),'glazing');glass.position.set(-bp[0],-bp[1],0);B[0].add(glass);
  // landing gear. Wheel doors open, the legs swing back, every door shuts. The short doors by the legs stay open while the wheels are down
  const F=foldMain(),t=[.15,.75],ML=hinge(geo(mainLeg),'main_gear',MG.p,F.axis,[0,F.angle],{gear:[[t[0],0],[t[1],F.angle]]}),wg=geo(wheel),KP=[MG.w[0],MG.w[1],MG.w[2]-KN],AB=hinge(geo(axleBlock),'main_axle',KP,F.turn,[0,F.by],{gear:[[t[0],0],[t[1],F.by]]},{parent:ML,from:MG.p});hinge(wg,'main_wheel',MG.w,[0,0,1],null,null,{parent:AB,from:KP});
  const NL=hinge(geo(noseLeg),'nose_gear',NG.p,[0,0,1],[-97,0],{gear:[[t[0],0],[t[1],-97]]},{both:false});{const G=new THREE.Group(),m=mesh(wg,'nose_wheel_mesh'),k=NG.r/WR;G.name='nose_wheel';G.position.set(NG.w[0]-NG.p[0],NG.w[1]-NG.p[1],0);m.scale.setScalar(k);m.position.set(...MG.w.map(v=>-v*k));G.add(m);NL[0].add(G)}
  const cycle=a=>({gear:[[0,0],[t[0],a],[t[1],a],[1,0]]}),shut=a=>({gear:[[0,a],[t[1],a],[1,0]]}),axis=(d0,d1,a)=>{const p=hull(d0,a),q=hull(d1,a);return[p.toArray(),p.clone().sub(q).toArray()]};
  // each main door hangs from the outer edge of its bay
  {const go=(d0,d1,n,m,W,a)=>{const[p,x]=axis(d0,d1,W.a);hinge(geo(door(d0,d1,W.a,PI-.010)),n,p,x,[-a,0],m)};go(MW.slot,MW.d[1],'main_wheel_door',cycle(-88),MW,88);go(NW.slot,NW.d[1],'nose_wheel_door',cycle(-92),NW,92);go(NW.d[0],NW.slot,'nose_leg_door',shut(-92),NW,92)}
  {const e=PI-.010,[p,x]=axis(MW.d[0],MW.slot,e);hinge(geo(door(MW.d[0],MW.slot,e,MW.a)),'main_leg_door',p,x,[0,86],shut(86))}
  // the propeller turns all the time, like a radar or a fan
  const P=new THREE.Group(),pm=mesh(geo(prop),'propeller_mesh');P.name='propeller';P.position.set(PROP.x,PROP.y,0);pm.position.set(-PROP.x,-PROP.y,0);P.add(pm);root.add(P);
  // worn markings, all on one flat shape
  const plane=new THREE.PlaneGeometry(1,1),text=(t,c)=>(g,w,h)=>{g.fillStyle=c;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54)},
    star=(g,w,h)=>{const p=(R,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-H,r=i%2?R*.382:R;g[i?'lineTo':'moveTo'](w/2+cos(a)*r,h*.53+sin(a)*r)}g.fill()};p(w*.48,'#8f918a');p(w*.39,'#5c1f1a')};
  const mark=(draw,w,h,p,n,t,seed,off=.006,px=256)=>{const m=decal(draw,w,h,px,seed);m.geometry=plane;m.scale.set(w,h,1);const z=n.clone().normalize(),x=t.clone().addScaledVector(z,-t.dot(z)).normalize();m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z));m.position.copy(p).addScaledVector(z,off);m.name='marking';root.add(m)};
  const flip=(v,s)=>v.setZ(v.z*s),face=(S,q,h,d)=>{const e=.06,f=onFoil(S,q),n=f(h+e,d).sub(f(h-e,d)).cross(f(h,d+e).sub(f(h,d-e))).normalize();if(n.dot(S.place(h,d,q).sub(S.place(h,d,0)))<0)n.negate();return[f(h,d),n]};
  for(const s of[1,-1]){
    let[p,n]=face(TAIL,1,1.45,7.22);mark(star,.30,.30,flip(p,s),flip(n,s),V(s,0,0),11+s);       // outer face of each fin
    {const d=3.52,a=1.18;mark(text('03','#b9a24a'),.24,.17,flip(hull(d,a),s),flip(HULL.normal(X(d),a),s),V(s,0,0),31+s,.010)}
    {const d=6.31,a=1.24;mark(text('НЕ БРАТЬСЯ','#8f918a'),.26,.036,flip(hull(d,a),s),flip(HULL.normal(X(d),a),s),V(s,0,0),41+s,.009)}
    [p,n]=face(WING,1,1.75,4.92);mark(text('НЕ НАСТУПАТЬ','#8f918a'),.26,.036,flip(p,s),flip(n,s),V(0,0,1),61+s)
    ;[p,n]=face(WING,-1,6.7,4.50);mark(star,.30,.30,flip(p,s),flip(n,s),V(0,0,1),51+s)}
  // anchors: the view over the nose, and a point just ahead of it
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(X(2.30),1.76,0);muzzle.position.set(X(.9),1.76,0);root.add(eye,muzzle);
  setMoving(moving,{});return{root,skin:true,body:hullMesh,glazing:glass,rotors:[],radars:[{node:P,name:'propeller',axis:'x',speed:-14}],moving,eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
