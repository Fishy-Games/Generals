// MQ-9 Reaper spy drone. x forward, y up, z right, metres. Shapes are given by d, the distance back from the nose tip, as on a drawing; X turns it into x
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage,wing} from '../../../core/airframe.js';
import {steps,sheet,slab,panel,seam,setMoving} from '../../../core/jet.js';

export const meta={
  id:'mq-9-reaper',name:'MQ-9 Reaper',faction:'usa',kind:'aircraft',
  what:'Spy drone',place:110,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres. The propeller sits inside the length, so hull and overall are the same
  size:{hull:10.97,height:3.8,overall:10.97,span:20.1},
  contact:[3.6,.9],shelter:[0,0],dust:.08,view:{close:13.5,look:1.75,soft:2.4},
  gunLimits:[-25,30],
  sources:['https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104470/mq-9-reaper/','https://www.holloman.af.mil/About/Fact-Sheets/Display/Article/3730530/mq-9-reaper/','https://www.airandspaceforces.com/weapons-platforms/mq-9/','https://skybrary.aero/node/18098','https://commons.wikimedia.org/wiki/File:MQ-9_Reaper_taxis_-_070931-M-5827M-020.JPG','https://commons.wikimedia.org/wiki/File:174th_ATKW_MQ-9_Reaper.jpg'],
  known:['Sources disagree on the height (3.6 to 3.8 m); 3.8 is used','Only length, span and height are published. Everything else, such as the propeller, wheel track and tail angle, is measured from photographs',
    'It carries no weapons, because its job here is spying. The four pylons under the wings are empty','The first-person view sits just above the nose. The real pilot flies by camera from the ground','The propeller turns all the time in the viewer, at a watchable speed',
    'The camera ball follows the steering levers in the viewer until it has controls of its own','How the main legs twist as they fold is worked out to fit the body, not taken from a drawing','Tyres and shock struts do not squash','The engine intake ends in darkness, and there is no exhaust haze yet','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {light:GRY,main:GRY2,dark:CHIN,panel:PAN}=PAINT.usaJet,{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{PI,sin,cos,abs,sqrt,min,max}=Math,H=PI/2,X=d=>5.485-d,mix=(a,b,t)=>a+(b-a)*t,LINE={...PAN,p:.6},STUD={...DARK,r:.5},BLADE={...DARK,r:.55,m:.1},AMBER={...BRASS,r:.7,m:0},SPIN={...WHT,r:.30,m:.85};
const sides=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};
const across=(b,x,y,z,f)=>{b.at(x,y,z,0,-H,0);f(b);b.pop()};  // turn a lathe so its axis runs to the right
function beam(b,p,q,w,h,mat,up=[0,1,0],bev=.005){const P=V(...p),Q=V(...q),d=Q.clone().sub(P).normalize(),s=d.clone().cross(V(...up)).normalize().multiplyScalar(w/2),u=s.clone().cross(d).normalize().multiplyScalar(h/2),r=c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,e])=>c.clone().addScaledVector(s,a).addScaledVector(u,e).toArray());return b.loft(r(P),r(Q),bev,mat)}

// ---------- body: [d, height of the widest line, up, down, half width, squareness above, below]
const rows=r=>skin(r.map(([d,y,up,down,w,n=2.1,nb=2.1])=>({x:X(d),y,up,down,w,n,nb})));
const HULL=rows([[0,1.50,.012,.012,.012],[.03,1.50,.15,.085,.16],[.10,1.50,.29,.15,.28],[.25,1.50,.45,.215,.39],[.5,1.50,.62,.275,.475],[.9,1.50,.78,.32,.53],[1.5,1.50,.87,.345,.55,2.1,2.2],[2.1,1.50,.79,.355,.55,2.1,2.4],[2.7,1.50,.63,.36,.545,2.2,2.4],[3.3,1.50,.53,.36,.54,2.4,2.4],[4.2,1.50,.48,.36,.53,2.8,2.4],[5.5,1.50,.47,.36,.53,2.8,2.4],[6.9,1.51,.48,.34,.52,2.8,2.4],[7.6,1.56,.47,.31,.50,2.6,2.4],[8.4,1.70,.40,.31,.48,2.4,2.3],[9.3,1.96,.36,.36,.45,2.1,2.1],[10.2,2.22,.385,.385,.385,2,2]]);
const COWL=rows([[7.98,2.30,.215,.215,.245,2,2],[8.05,2.30,.25,.25,.285,2,2],[8.3,2.30,.34,.32,.36,2,2],[8.9,2.275,.485,.40,.455,2,2],[9.5,2.245,.485,.42,.45,2,2],[10.2,2.22,.388,.388,.388,2,2]]);
const hull=(d,a,o=0)=>HULL(X(d),a,o),cowl=(d,a,o=0)=>COWL(X(d),a,o),IN=d=>[X(d),HULL.at(X(d)).y,0];
// wheel wells: distance from the nose, where the leg's own slot ends, and the angle round the body where the opening stops
const MW={d:[5.18,7.42],slot:5.60,a:2.20,top:1.74},NW={d:[2.36,4.02],slot:2.74,a:2.88,top:1.72};
const inWell=(W,d,a)=>d>W.d[0]&&d<W.d[1]&&abs(a)>W.a;

// ---------- thin surfaces: le(h), te(h), half thickness half(h) and place(h,d,q), where q is the distance off the middle plane
const th=c=>c<=0||c>=1?0:max(0,(1.4845*sqrt(c)-.63*c-1.758*c*c+1.4215*c**3-.518*c**4)*2);
const root=h=>max(0,min(1,(1.25-h)/.85))**2; // the wing swells where it meets the body
const WING={le:h=>4.60+h*.055-.12*root(h),te:h=>6.22-h*.030+.10*root(h),half:h=>mix(.125,.044,h/10.05)*(1+.22*root(h)),place:(h,d,q)=>V(X(d),1.80+h*.014+q,h)};
const CANT=54*PI/180,TAIL={le:h=>8.32+h*.29,te:h=>9.86+h*.012,half:h=>mix(.075,.024,h/3.1),place:(h,d,q)=>V(X(d),1.95+h*cos(CANT)-q*sin(CANT),.25+h*sin(CANT)+q*cos(CANT))};
const KEEL={le:h=>8.50+h*.42,te:h=>9.88-h*.03,half:h=>mix(.065,.030,h/1.27),place:(h,d,q)=>V(X(d),1.77-h,q)};
const hW=z=>mix(WING.le(z),WING.te(z),.755),hT=h=>mix(TAIL.le(h),TAIL.te(h),.66),hK=h=>mix(KEEL.le(h),KEEL.te(h),.68),FLAP=[1.02,4.70],AIL=[5.05,9.62],RV=[.62,2.86],RUD=[.34,1.19],SPAN=10.03,TOP=3.1,LOW=1.27;
const thick=(S,h,d)=>max(.003,S.half(h)*th((d-S.le(h))/(S.te(h)-S.le(h)))),VS=[0,.004,.014,.035,.075,.14,.24,.38,.54,.70,.85,.95,1];
function foil(b,S,hs,a,z,mat,{round,tip,vs=VS}={}){const f=s=>(h,v)=>{const A=a(h),d=mix(A,z(h),v),r=thick(S,h,A+.001),k=round&&d-A<r?sqrt(max(0,1-(1-(d-A)/r)**2)):1,e=tip!==undefined&&h>tip-.09?.25+.75*sqrt(max(0,(tip-h)/.09)):1;return S.place(h,d,s*max(.002,thick(S,h,d)*k*e))};return slab(b,f(1),f(-1),hs,vs,mat)}
const onFoil=(S,s)=>(h,d)=>S.place(h,d,s*thick(S,h,d));
// a row of n flush fasteners from [u,v] to [u,v] on a sheet, facing away from a point inside
function studs(b,f,p,q,n,I,r=.007){for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5,u=mix(p[0],q[0],t),v=mix(p[1],q[1],t),c=f(u,v),e=.004,N=f(u+e,v).sub(f(u-e,v)).cross(f(u,v+e).sub(f(u,v-e))).normalize();if(N.dot(c.clone().sub(V(...I)))<0)N.negate();const a=V(1,0,0).addScaledVector(N,-N.x).normalize(),k=N.clone().cross(a);c.addScaledVector(N,.005);
  b.fan([...Array(6).keys()].map(j=>c.clone().addScaledVector(a,cos(j*PI/3)*r).addScaledVector(k,sin(j*PI/3)*r)),Array(6).fill(N),STUD,.5)}}

const pale={...WHT,r:.62};
// the inside of a wheel well: a roof and two walls with ribs, and ends cut to the shape of the belly
function well(b,W){const[d0,d1]=W.d,as=steps(W.a,2*PI-W.a,14),n=V(0,-1,0),low=d=>hull(d,W.a),c=[X((d0+d1)/2),1.5,0];
  sheet(b,(d,t)=>V(X(d),W.top,mix(-1,1,t)*low(d).z),steps(d0,d1,8),[0,1],pale,{toward:c});
  sides(b,()=>sheet(b,(d,t)=>{const p=low(d);return V(p.x,mix(p.y,W.top,t),p.z)},steps(d0,d1,8),[0,1],pale,{toward:c}));
  for(const d of[d0,d1])sheet(b,(a,t)=>{const p=hull(d,a);return V(p.x,mix(p.y,W.top,t),p.z)},as,[0,1],pale,{toward:c});
  for(const d of steps(d0+.25,d1-.25,5))b.box(X(d),W.top-.02,0,.03,.04,low(d).z*1.94,.004,GRY2);
  sides(b,()=>b.tube([[X(d0+.05),W.top-.05,low(d0).z*.8],[X((d0+d1)/2),W.top-.045,low(d0).z*.72],[X(d1-.05),W.top-.05,low(d1).z*.8]],.010,STEEL,6,8))}

function body(b){
  // the nose is darker below its widest line, as on the real aircraft
  const xs=[2.16,...MW.d,...NW.d,...MW.d].map(X),ang=[H,-H,MW.a,-MW.a,NW.a,-NW.a];
  fuselage(b,HULL,(x,a)=>{const d=X(0)-x;return inWell(MW,d,a)||inWell(NW,d,a)?null:d<2.16&&abs(a)>H?CHIN:GRY},{nx:86,na:56,cuts:[...xs,...[.01,.03,.06,.10,.17].map(X)],angles:ang});
  well(b,MW);well(b,NW);
  // engine cowl above the back of the body, with a round intake at its front
  fuselage(b,COWL,GRY,{nx:34,na:48,open:true});
  const lip=(t,a)=>{const p=cowl(7.98,a),c=V(X(7.98),2.30,0),k=t*H;return p.lerp(c,.11*(1-cos(k))).add(V(.030*sin(k),0,0))},duct=(t,a)=>{const p=cowl(7.98,a).lerp(V(X(7.98),2.30,0),.11);return p.add(V(.03-.62*t,0,0))};
  sheet(b,lip,steps(0,1,5),steps(-PI,PI,48),GRY2,{face:[X(8.2),2.30,0]});sheet(b,duct,[0,.12,.3,1],steps(-PI,PI,48),t=>t<.12?GRY2:t<.3?DARK:HOLE,{toward:[X(8.3),2.30,0]});
  b.at(X(8.50),2.30,0).lathe([[0,.24],[.004,0]],32,HOLE).pop();for(let i=0;i<2;i++)b.box(X(8.10),2.30,0,.05,i?.37:.012,i?.012:.42,.003,GRY2);
  // small cooling scoop on top, exhaust on the upper left and right, close to the propeller
  const top=cowl(8.42,0).y;b.loft([[X(8.30),top-.10,-.10],[X(8.30),top-.10,.10],[X(8.95),top-.02,.13],[X(8.95),top-.02,-.13]],[[X(8.36),top+.065,-.05],[X(8.36),top+.065,.05],[X(8.85),top+.09,.07],[X(8.85),top+.09,-.07]],.016,GRY);b.prism([[X(8.325),top-.045],[X(8.325),top+.0],[X(8.345),top+.045],[X(8.36),top+.045],[X(8.36),top-.045]],-.055,.055,.004,HOLE);
  sides(b,()=>{const f=(d,a)=>cowl(d,a);panel(b,f,[9.58,9.98],[.42,.86],[X(9.8),2.24,0],GUNM,{h:.028,nu:6,nv:6,bevel:.022});panel(b,f,[9.62,9.94],[.47,.81],[X(9.8),2.24,0],HOLE,{h:.031,nu:5,nv:5,bevel:.006})});
}
function wings(b){sides(b,s=>{
  const W=WING,g=.012,one=(z0,z1,z,o)=>foil(b,W,steps(z0,z1,max(1,Math.round((z1-z0)/.42)),.6,.75,.9),W.le,z,GRY,o),cut=z=>hW(z)-g;
  one(.30,FLAP[0]-g,W.te);one(FLAP[0]-g,FLAP[1]+g,cut);one(FLAP[1]+g,AIL[0]-g,W.te);one(AIL[0]-g,AIL[1]+g,cut);foil(b,W,[AIL[1]+g,9.75,9.88,9.94,9.98,10.01,SPAN],W.le,W.te,GRY,{tip:SPAN});
  for(const q of[1,-1]){const f=onFoil(W,q),I=[X(5.4),1.86,5];
    foilStrip(b,f,I);for(const z of[2.55,7.2])seam(b,f,[[z,W.le(z)+.05],[z,hW(z)-.03]],I,LINE);for(const z of[FLAP[0]-g,FLAP[1]+g,AIL[0]-g,AIL[1]+g])joint(b,f,W,z,hW(z)-g,I);seam(b,f,[[1.0,5.62],[9.64,5.58]],I,LINE,{w:.008});
    studs(b,f,[1.1,5.02],[9.5,5.36],84,I);studs(b,f,[1.1,hW(1.1)-.05],[9.5,hW(9.5)-.05],84,I)}
  for(const z of[1.9,3.6,6.1,8.4])panel(b,(d,h)=>onFoil(W,-1)(h,d),[5.28,5.50],[z-.16,z+.16],[X(5.4),1.9,z],GRY2,{h:.004,back:.002,nu:2,nv:3});
  // levers that drive the flap and ailerons, in fairings under the wing
  for(const z of[1.62,4.05,6.55,8.65]){const d=hW(z),y=W.place(z,d,-thick(W,z,d)).y;b.at(X(d-.10),y-.012,z,0,0,.03,[1,1,.62]).lathe([[-.30,0],[-.28,.018],[-.12,.055],[.06,.070],[.22,.050],[.32,.016],[.34,0]],16,GRY2).pop()}
  // four empty pylons
  for(const z of[1.62,2.55]){const y=W.place(z,5.2,-W.half(z)).y+.03;b.loft([[X(4.86),y-.33,z-.038],[X(4.86),y-.33,z+.038],[X(5.86),y-.33,z+.038],[X(5.86),y-.33,z-.038]],[[X(4.72),y,z-.05],[X(4.72),y,z+.05],[X(5.80),y,z+.05],[X(5.80),y,z-.05]],.016,GRY);b.box(X(5.36),y-.335,z,.80,.035,.062,.006,DARK);for(const d of[5.08,5.62]){b.box(X(d),y-.345,z,.05,.05,.15,.008,GUNM);for(const q of[-.065,.065])b.post(X(d),y-.385,z+q,.014,.03,STEEL,8,.003)}studs(b,(d,v)=>V(X(d),v,z+.047),[4.92,y-.10],[5.72,y-.10],9,[X(5.3),y-.1,z]);b.box(X(5.72),y-.20,z,.10,.05,.092,.004,PAN)}
  // position lights: green right, red left
  panel(b,(d,v)=>W.place(9.985+.028*(1-(v/.03)**2),d,v),[5.18,5.42],[-.017,.017],[X(5.3),1.94,9.6],s>0?GLASS:RED,{h:.010,nu:3,nv:4,bevel:.004})})}
// a dark rubber strip along the front edge of a wing, which breaks ice
function foilStrip(b,f,I){sheet(b,(z,v)=>{const d=WING.le(z)+v,p=f(z,d);return p.add(V(.004,(p.y>WING.place(z,d,0).y?1:-1)*.003,0))},steps(1.2,9.5,20),[.0,.006,.02,.05,.085],GRY2,{face:I})}
// a joint line across a thin surface, close-set at the front where the skin curves most
const joint=(b,f,S,h,end,I)=>seam(b,f,[.0005,.004,.012,.03,.07,.14,.26,.42,.6,.8,1].map(t=>[h,mix(S.le(h),end,t)]),I,LINE,{w:.022,h:.003});
function tail(b){
  sides(b,s=>{const F=TAIL,cut=h=>hT(h)-.010;foil(b,F,[0,.3,RV[0]-.01],F.le,F.te,GRY);foil(b,F,[RV[0]-.01,1.1,1.7,2.3,RV[1]+.01],F.le,cut,GRY);foil(b,F,[RV[1]+.01,2.95,3.02,3.06,3.085,TOP],F.le,F.te,GRY,{tip:TOP});
    for(const q of[1,-1]){const f=onFoil(F,q),I=F.place(1.5,9.2,0).toArray();for(const h of[RV[0]-.01,RV[1]+.01])joint(b,f,F,h,hT(h)-.010,I);studs(b,f,[.7,hT(.7)-.05],[2.8,hT(2.8)-.05],26,I);studs(b,f,[.7,8.66],[2.8,9.24],26,I)}
    // hinge levers on the underside
    for(const h of[1.05,2.25]){const d=hT(h),p=F.place(h,d-.05,.0);b.at(p.x,p.y,p.z,CANT,0,0).box(0,-.055-F.half(h)*.5,0,.30,.085,.030,.012,GRY2).pop()}});
  const K=KEEL;foil(b,K,[0,.15,RUD[0]-.01],K.le,K.te,GRY);foil(b,K,[RUD[0]-.01,.62,.9,RUD[1]+.01],K.le,h=>hK(h)-.010,GRY);foil(b,K,[RUD[1]+.01,1.225,1.25,LOW],K.le,K.te,GRY,{tip:LOW});
  for(const q of[1,-1]){const f=onFoil(K,q),I=K.place(.7,9.3,0).toArray();for(const h of[RUD[0]-.01,RUD[1]+.01])joint(b,f,K,h,hK(h)-.010,I);studs(b,f,[.4,hK(.4)-.05],[1.15,hK(1.15)-.05],11,I)}
  b.box(X(9.5),.495,0,.34,.025,.05,.008,DARK)} // skid that saves the fin if the tail touches the runway

function details(b){
  const f=(d,a)=>hull(d,a),s2=(d,a)=>cowl(d,a),I=[X(4),1.5,0],J=[X(9),2.25,0],ring=(d,a0,a1,o={})=>seam(b,f,steps(a0,a1,16).map(a=>[d,a]),I,LINE,o);
  // the joint of the nose dome, body frames, and the line along the widest part
  sides(b,()=>{
    seam(b,f,steps(.06,2.16,14).map(d=>[d,H]),[X(1.2),1.5,0],LINE,{w:.014});ring(2.16,0,PI,{w:.014});ring(3.18,0,2.8);ring(4.42,0,2.8);ring(7.55,0,2.8);ring(8.02,1.2,PI);
    seam(b,f,[[2.16,1.02],[7.55,1.02]],I,LINE,{w:.008});seam(b,f,[[2.16,1.95],[5.1,1.95]],I,LINE,{w:.008});
    for(const[d0,d1,a0,a1]of[[2.42,3.02,1.12,1.50],[3.36,4.18,1.12,1.52],[3.30,4.24,1.66,1.90],[6.62,7.32,1.16,1.62],[7.70,8.30,1.35,1.85],[3.40,4.28,.18,.78],[6.0,7.3,.18,.72]]){panel(b,f,[d0,d1],[a0,a1],I,GRY,{h:.0045,nu:5,nv:5});for(const a of[a0+.045,a1-.045])studs(b,f,[d0+.04,a],[d1-.04,a],Math.round((d1-d0)*14),I);for(const d of[d0+.035,d1-.035])studs(b,f,[d,a0+.12],[d,a1-.12],4,I)}
    studs(b,f,[2.21,.1],[2.21,2.8],26,I);studs(b,f,[2.11,.1],[2.11,2.8],26,I);studs(b,f,[4.46,.1],[4.46,2.7],22,I);studs(b,f,[7.60,.1],[7.60,2.7],22,I);
    // engine cowl doors, their latches and cooling slots
    seam(b,s2,steps(.05,1.75,12).map(a=>[8.52,a]),J,LINE);seam(b,s2,steps(.05,1.75,12).map(a=>[9.50,a]),J,LINE);seam(b,s2,[[8.52,.10],[9.5,.10]],J,LINE);seam(b,s2,[[8.52,1.40],[10.12,1.40]],J,LINE);seam(b,s2,steps(0,PI,20).map(a=>[10.12,a]),J,LINE);
    for(const d of[8.68,9.0,9.32])panel(b,s2,[d-.05,d+.05],[1.365,1.435],J,STEEL,{h:.007,nu:2,nv:2});studs(b,s2,[8.57,.2],[8.57,1.35],15,J);studs(b,s2,[9.45,.2],[9.45,1.35],15,J);
    for(let i=0;i<6;i++)panel(b,s2,[8.72+i*.075,8.752+i*.075],[.95,1.22],J,HOLE,{h:.003,nu:1,nv:3,bevel:.003});
    panel(b,f,[9.0,9.42],[1.9,2.35],[X(9.2),1.95,0],GRY2,{h:.005});
    // air data ports and static plates on the nose
    for(const[d,a]of[[.62,1.36],[.80,1.36]]){const p=f(d,a),n=HULL.normal(X(d),a);b.push(new THREE.Matrix4().compose(p,new THREE.Quaternion().setFromUnitVectors(V(1,0,0),n),V(1,1,1))).lathe([[-.01,.030],[.005,.030],[.007,.010],[.002,.008],[.002,0]],16,STEEL).pop()}
    {const p=f(.42,1.72);b.at(p.x,p.y,p.z,0,-.35,0).lathe([[-.06,.016],[.04,.014],[.20,.008],[.21,.004],[.21,0]],12,STEEL).pop()}});
  // the pilot's two cameras on the front of the nose
  {const y=HULL.at(X(.02)).y;b.box(X(.015),y+.035,0,.09,.13,.085,.014,DARK);for(const q of[.032,-.030])b.at(X(-.028),y+.035+q,0).lathe([[-.03,.027],[.006,.027],[.010,.021],[.003,.020]],20,GUNM).lathe([[.004,.020],[.006,0]],18,GLASS).pop()}
  // top: satellite and radio aerials behind the dome, red beacon
  const up=d=>f(d,0).y;b.post(X(3.34),up(3.34)-.02,0,.040,.16,GRY,18);b.at(X(3.34),up(3.34)+.20,0,0,0,0,[1,.72,1]).lathe([[-.17,0],[-.165,.04],[-.12,.105],[-.03,.145],[.06,.135],[.13,.080],[.16,.03],[.165,0]],28,GRY2).pop();
  b.loft([[X(3.98),up(4)-.02,-.030],[X(3.98),up(4)-.02,.030],[X(4.32),up(4.3)-.02,.030],[X(4.32),up(4.3)-.02,-.030]],[[X(4.25),up(4)+.40,-.012],[X(4.25),up(4)+.40,.012],[X(4.42),up(4)+.40,.012],[X(4.42),up(4)+.40,-.012]],.007,GRY);b.box(X(4.40),up(4)+.408,0,.46,.022,.075,.009,GRY2);
  for(const[d,h]of[[4.78,.10],[6.55,.12],[7.25,.08]]){const y=up(d);b.prism([[X(d)+.09,y-.01],[X(d)-.01,y+h],[X(d)-.07,y+h],[X(d)-.09,y-.01]],-.009,.009,.003,GRY2)}
  for(const d of[5.35]){b.at(X(d),up(d)-.012,0,0,0,H).lathe([[0,.085],[.018,.082],[.026,.060],[.028,0]],24,WHT).pop()}
  b.at(X(5.85),up(5.85)-.01,0,0,0,H).lathe([[0,.055],[.02,.055],[.02,.042],[.06,.036],[.082,.018],[.085,0]],20,RED,[GUNM,GUNM]).pop();
  // two small radio masts on the cowl, and lights at the back of the tail
  b.bar([X(8.98),cowl(8.98,0).y,0],[X(9.02),cowl(8.98,0).y+.24,0],.005,DARK,6);
  sides(b,()=>{panel(b,f,[1.72,2.06],[.16,.52],[X(1.9),1.6,0],GRY,{h:.0045,nu:4,nv:4});for(const a of[.19,.49])studs(b,f,[1.76,a],[2.02,a],5,[X(1.9),1.6,0]);const p=f(1.62,.62);b.at(p.x,p.y-.01,p.z,0,0,H).lathe([[0,.030],[.010,.030],[.013,.010],[.050,.009],[.050,0]],14,STEEL).pop();b.bar([p.x-.01,p.y+.042,p.z],[p.x+.07,p.y+.042,p.z],.008,STEEL,10)});
  {const y=up(1.95);b.at(X(1.92),y-.004,0,0,0,H-.13).lathe([[0,.058],[.007,.056],[.009,0]],28,GRY2).pop();b.prism([[X(2.36),up(2.36)-.02],[X(2.44),up(2.36)+.075],[X(2.54),up(2.54)+.115],[X(2.58),up(2.58)-.02]],-.010,.010,.004,GRY2)}
  // belly: data link pod on a mast between the camera ball and the nose wheel, blade aerials
  {const y=f(1.80,PI).y;b.prism([[X(1.70),y+.03],[X(1.74),y-.19],[X(1.88),y-.19],[X(1.93),y+.03]],-.016,.016,.006,GRY);b.at(X(1.80),y-.23,0).lathe([[-.17,0],[-.15,.025],[-.06,.060],[.05,.062],[.13,.035],[.16,0]],22,GRY2).pop()}
  for(const[d,h]of[[4.25,.13],[4.75,.10],[7.72,.12]]){const y=f(d,PI).y;b.prism([[X(d)+.10,y+.02],[X(d)+.00,y-h],[X(d)-.07,y-h],[X(d)-.10,y+.02]],-.009,.009,.003,GRY2)}
  // mount for the camera ball
  b.at(X(BALL[0]),1.115,0,0,0,H).lathe([[-.03,0],[-.03,.215],[.0,.232],[.10,.25],[.12,.25]],40,GRY2).pop()}

// ---------- camera ball: a yoke that turns, and a ball that tips inside it. Drawn looking straight ahead
const BALL=[1.06,.885],BR=.262;
function yoke(b){const x=X(BALL[0]),y=BALL[1];b.at(x,1.095,0,0,0,H).lathe([[-.045,0],[-.045,.205],[-.03,.222],[.01,.222],[.018,.210],[.018,0]],40,GUNM).pop();
  sides(b,()=>{b.loft([[x-.095,1.07,.175],[x+.095,1.07,.175],[x+.095,1.07,.235],[x-.095,1.07,.235]],[[x-.10,y+.02,.262],[x+.10,y+.02,.262],[x+.10,y+.02,.302],[x-.10,y+.02,.302]],.010,GRY);across(b,x,y,.250,b=>b.lathe([[0,.112],[.040,.112],[.052,.100],[.052,.045],[.058,.040],[.058,0]],30,GRY));for(let i=0;i<6;i++)across(b,x+cos(i*PI/3)*.076,y+sin(i*PI/3)*.076,.300,b=>b.cyl(0,.008,.008,STEEL,6,.002))})}
const WIN=[.150,.120]; // half width and half height of the main window
function ball(b){const x=X(BALL[0]),y=BALL[1],cut=.195;b.at(x,y,0);
  b.lathe([[-BR,0],...steps(-PI/2,Math.asin(cut/BR),32).slice(1).map(t=>[BR*sin(t),BR*cos(t)]),[cut,.0]],48,GRY);
  // eight-sided frame round the main window, two small lenses above it
  const o=(k,dx)=>[[-1,-.5],[-.55,-1],[.55,-1],[1,-.5],[1,.5],[.55,1],[-.55,1],[-1,.5]].map(([a,e])=>[dx,e*WIN[1]*k-.022,a*WIN[0]*k]);b.loft(o(1.10,cut-.02),o(1.04,cut+.022),.007,GUNM);b.loft(o(.98,cut),o(.92,cut+.024),.002,HOLE);
  for(const z of[-.075,.075])b.at(cut-.03,.142,z).lathe([[0,.040],[.062,.040],[.066,.033],[.055,.031]],22,GUNM).lathe([[.056,.031],[.058,0]],20,OPT).pop();
  for(let i=0;i<10;i++){const a=i/10*2*PI+.3;b.at(-.16,cos(a)*.200,sin(a)*.200,0,0,0).box(0,0,0,.03,.012,.012,.003,STEEL).pop()}
  b.pop()}
function glazing(b){b.at(X(BALL[0]),BALL[1],0);const q=[[-1,-.5],[-.55,-1],[.55,-1],[1,-.5],[1,.5],[.55,1],[-.55,1],[-1,.5]].map(([a,e])=>[a*WIN[0]*.90,e*WIN[1]*.90-.022]);b.loft(q.map(([z,y])=>[.200,y,z]),q.map(([z,y])=>[.2235,y,z]),.002,GLASS);b.pop()}

// ---------- propeller: three blades, one mesh with the spinner
const PROP={x:X(10.36),y:2.22,r:1.40};
function prop(b){const{x,y,r}=PROP;b.at(x,y,0);
  b.lathe([[.152,0],[.152,.355],[.140,.380],[.125,.384],[-.02,.372],[-.16,.335],[-.32,.265],[-.46,.180],[-.555,.100],[-.600,.040],[-.610,0]].reverse(),56,SPIN);b.lathe([[.118,.386],[.128,.386]],56,DARK);
  for(let i=0;i<3;i++){b.at(0,0,0,i*2*PI/3,0,0);
    b.at(0,.27,0,0,0,H).lathe([[0,.105],[.115,.098],[.135,.085],[.135,0]],24,DARK).pop();
    b.at(0,0,0,0,H,0);wing(b,[[.32,.13,.105,.95],[.42,.15,.080,.86],[.55,.20,.056,.72],[.75,.235,.040,.58],[.98,.235,.030,.46],[1.15,.215,.024,.40],[1.19,.21,.023,.39],[1.25,.20,.021,.37],[1.29,.185,.019,.36],[1.35,.155,.016,.35],[1.385,.105,.012,.34],[r,.05,.007,.34]].map(([h,chord,thick,twist])=>({le:[chord*.42*cos(twist),h,chord*.42*sin(twist)],chord,thick,twist})),t=>{const k=t*11;return k>5.5&&k<6.5||k>7.5&&k<8.5?AMBER:BLADE},{up:[0,0,1],n:7});b.pop();
    b.pop()}
  b.pop()}

// ---------- control surfaces, each drawn in place
const surf=(S,[h0,h1],hinge,n)=>b=>{foil(b,S,steps(h0,h1,n),hinge,S.te,GRY,{round:1});for(const q of[1,-1]){const f=onFoil(S,q),m=(h0+h1)/2,I=S.place(m,mix(hinge(m),S.te(m),.5),0).toArray();for(let i=1;i<4;i++){const h=mix(h0,h1,i/4);seam(b,f,[[h,hinge(h)+.05],[h,S.te(h)-.02]],I,LINE,{w:.007})}studs(b,f,[h0+.06,hinge(h0+.06)+.07],[h1-.06,hinge(h1-.06)+.06],Math.round((h1-h0)*9),I)}};

// ---------- landing gear
const WR=.235,WT=.15,MG={p:[X(5.36),1.38,.16],w:[X(5.80),WR,1.72]},NG={p:[X(2.55),1.42,0],w:[X(2.36),.19,0],r:.19};
function mainLeg(b){const[x,y,z]=MG.p,[wx,wy,wz]=MG.w,k=t=>[mix(x,wx,t),mix(y,wy+.03,t),mix(z,wz-.19,t)];
  b.at(x,y,z).cyl(-.12,.12,.058,GUNM,20,.008).pop();b.bar(k(0),k(.93),.040,DARK,18);b.bar(k(.52),k(.90),.047,GUNM,18);b.bar(k(.90),k(1),.052,STEEL,18);
  // the shock strut beside the leg, its clamps, brake line
  const off=(t,o)=>{const p=k(t);return[p[0]+o,p[1]+.012,p[2]]};b.bar(off(.10,-.075),off(.50,-.075),.026,STEEL,14);b.bar(off(.44,-.075),off(.84,-.070),.034,GUNM,14);for(const t of[.20,.52,.84])beam(b,off(t,.05),off(t,-.105),.055,.05,GUNM,[0,1,1],.008);
  b.tube([k(.06),off(.3,.055),off(.6,.060),off(.9,.055),[wx+.05,wy+.05,wz-.10]],.007,RUB,6,16);
  // axle block, axle and brake
  b.box(wx,wy+.015,wz-.185,.11,.12,.10,.018,GUNM);across(b,wx,wy,wz-.19,b=>{b.cyl(0,.25,.026,STEEL,16);b.lathe([[.045,0],[.045,.090],[.055,.105],[.10,.105],[.11,.09],[.11,0]],26,GUNM)});for(let i=0;i<6;i++)across(b,wx+cos(i*PI/3)*.085,wy+sin(i*PI/3)*.085,wz-.153,b=>b.cyl(0,.02,.011,STEEL,6,.002))}
function noseLeg(b){const[x,y]=NG.p,[wx,wy]=NG.w,k=t=>[mix(x,wx,t),mix(y,wy,t),0];
  b.at(x,y,-.13,0,-H,0).cyl(0,.26,.045,GUNM,18).pop();b.bar(k(0),k(.52),.050,DARK,18);b.bar(k(.44),k(.70),.036,STEEL,16);b.at(...k(.50),0,0,-H).cyl(-.035,.035,.062,GUNM,18,.006).pop();b.at(...k(.70),0,0,-H+.15).cyl(-.05,.05,.050,BRASS,18,.006).pop();
  // fork, axle, folding brace, torque links, landing light
  const c=k(.76);b.box(c[0],c[1],0,.09,.06,.18,.014,GUNM);sides(b,()=>{b.loft([[wx-.026,wy-.03,.078],[wx+.026,wy-.03,.078],[wx+.026,wy-.03,.096],[wx-.026,wy-.03,.096]],[[c[0]-.030,c[1]+.02,.072],[c[0]+.030,c[1]+.02,.072],[c[0]+.030,c[1]+.02,.092],[c[0]-.030,c[1]+.02,.092]],.005,GUNM);beam(b,[x-.09,y+.02,.075],[k(.42)[0]-.02,k(.42)[1],.04],.024,.034,DARK)});
  across(b,wx,wy,-.115,b=>b.cyl(0,.23,.020,STEEL,14));const a=k(.52),d=k(.70),m=[a[0]-.13,(a[1]+d[1])/2,0];beam(b,[a[0]-.04,a[1],0],m,.040,.018,STEEL,[1,0,0]);beam(b,m,[d[0]-.035,d[1],0],.040,.018,STEEL,[1,0,0]);
  const l=k(.36);b.at(l[0]+.095,l[1],0).lathe([[-.05,.018],[-.03,.052],[.02,.060],[.032,.060],[.030,.052]],22,GUNM).lathe([[.024,.052],[.030,0]],20,WHT).pop();b.box(l[0]+.045,l[1],0,.05,.05,.05,.006,GUNM);b.tube([[x+.05,y-.08,.03],[l[0]+.06,l[1]-.12,.055],[c[0]+.055,c[1]+.12,.05],[c[0]+.02,c[1],.06]],.006,RUB,6,12)}
function wheel(b){const[x,y,z]=MG.w,r=WR,h=WT/2;b.at(x,y,z,0,-H,0);b.lathe([[-h*.60,r*.54],[-h*.94,r*.64],[-h,r*.78],[-h*.86,r*.91],[-h*.62,r*.975],[-h*.56,r*.955],[-h*.50,r*.985],[-h*.16,r],[-h*.11,r*.97],[h*.11,r*.97],[h*.16,r],[h*.50,r*.985],[h*.56,r*.955],[h*.62,r*.975],[h*.86,r*.91],[h,r*.78],[h*.94,r*.64],[h*.60,r*.54]],48,RUB);
  for(const s of[1,-1])b.lathe([[h*.16*s,0],[h*.20*s,r*.34],[h*.52*s,r*.47],[h*.72*s,r*.50],[h*.74*s,r*.57],[0,r*.57]][s>0?'reverse':'slice'](),40,pale);b.lathe([[-h*.55,0],[-h*.55,r*.14],[-h*.5,r*.17],[h*.62,r*.17],[h*.70,r*.14],[h*.72,0]],24,GUNM);
  for(const s of[1,-1])for(let i=0;i<8;i++){const a=i/8*2*PI;b.at(h*.21*s,cos(a)*r*.27,sin(a)*r*.27).lathe(s>0?[[0,r*.055],[.004,r*.055],[.005,0]]:[[-.005,0],[-.004,r*.055],[0,r*.055]],10,HOLE).pop();b.at(s>0?h*.40:-h*.40-.012,cos(a+.39)*r*.42,sin(a+.39)*r*.42).cyl(0,.012,r*.032,STEEL,6,.002).pop()}b.pop()}

// ---------- doors, drawn shut on the skin they cover. a0 to a1: how far they reach round the belly
const door=(d0,d1,a0,a1)=>b=>{const f=(d,a)=>hull(d,a),g=.004;panel(b,f,[d0+g,d1-g],[a0,a1],IN((d0+d1)/2),GRY,{h:.004,back:.016,nu:max(3,Math.round((d1-d0)*7)),nv:6,liner:pale});
  for(const a of[a0+.06*Math.sign(a1-a0),a1-.06*Math.sign(a1-a0)])studs(b,f,[d0+.05,a],[d1-.05,a],max(3,Math.round((d1-d0)*11)),IN((d0+d1)/2));
  for(let i=0;i<max(1,Math.round((d1-d0)*3));i++){const d=mix(d0,d1,(i+.5)/max(1,Math.round((d1-d0)*3))),p=t=>{const a=mix(a0,a1,t);return f(d,a).addScaledVector(HULL.normal(X(d),a),-.026)};beam(b,p(.12).toArray(),p(.5).toArray(),.030,.018,GRY2,HULL.normal(X(d),mix(a0,a1,.3)).toArray(),.003);beam(b,p(.5).toArray(),p(.88).toArray(),.030,.018,GRY2,HULL.normal(X(d),mix(a0,a1,.7)).toArray(),.003)}};

// How a main leg folds: back along the body, with the wheel lying at a slant so the pair fit side by side. Gives one hinge axis and one angle
function foldMain(){const p=V(...MG.p),v0=V(...MG.w).sub(p),L=v0.length(),v1=V(0,1.475-p.y,.238-p.z);v1.x=-sqrt(L*L-v1.y**2-v1.z**2);const a=v0.normalize(),e=v1.normalize(),z=V(0,0,1),c=z.dot(a);
  const frame=(u,w)=>{const q=w.clone().addScaledVector(u,-w.dot(u)).normalize();return new THREE.Matrix4().makeBasis(u,q,u.clone().cross(q))},from=frame(a,z);
  const turn=u=>{const q=new THREE.Quaternion().setFromRotationMatrix(frame(e,u).multiply(from.clone().transpose()));if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);const t=2*Math.acos(min(1,q.w)),s=sin(t/2);return{axis:[q.x/s,q.y/s,q.z/s],angle:t*180/PI}};
  const A=turn(z),B=turn(z.clone().negate());return A.angle<B.angle?A:B}

export function build(){
  const mat=skinMat(meta,Object.values(PAINT.usaJet)),root=new THREE.Group(),geo=f=>{const b=new Builder();f(b);return b.geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},moving=[];
  const hullMesh=mesh(geo(b=>{body(b);wings(b);tail(b);details(b)}),'airframe');root.add(hullMesh);
  // hinge(shape, name, pivot, axis, limits, moves): a right-hand part and its mirror image share one shape. Its vertices stay at their true height.
  // On the left the axis is turned over as well, so the same angle does the same job on both sides; moves can differ through a function of the side
  const hinge=(g,name,p,ax,limits,moves,{both=true,parent,scale=1,from=[0,0,0]}={})=>(both?[1,-1]:[1]).map(s=>{const G=new THREE.Group(),m=mesh(g,name+(both?s>0?'_right':'_left':'')+'_mesh'),a=V(...ax).normalize(),o=parent?from:[0,0,0];G.name=m.name.slice(0,-5);
    G.position.set(p[0]-o[0],p[1]-o[1],s*(p[2]-o[2]));m.position.set(-p[0],-p[1],-s*p[2]);m.scale.z=s;G.add(m);(parent?parent[s>0?0:1]:root).add(G);if(moves)moving.push({node:G,name:G.name,axis:(s>0?[a.x,a.y,a.z]:[-a.x,-a.y,a.z]).map(v=>+v.toFixed(5)+0),limits,moves:typeof moves==='function'?moves(s):moves});return G});
  const line=(S,[h0,h1],d)=>{const a=S.place(h0,d(h0),0);return[a.toArray(),S.place(h1,d(h1),0).sub(a).toArray()]},two=(lo,hi)=>[[-1,lo],[0,0],[1,hi]],behind=(f,r)=>h=>f(h)+r;
  {const[p,a]=line(WING,FLAP,behind(hW,.05));hinge(geo(surf(WING,FLAP,hW,10)),'flap',p,a,[-15,35],s=>({roll:two(8*s,-8*s),pitch:two(6,-4)}))}
  {const[p,a]=line(WING,AIL,behind(hW,.04));hinge(geo(surf(WING,AIL,hW,11)),'aileron',p,a,[-25,25],s=>({roll:two(20*s,-20*s)}))}
  {const[p,a]=line(TAIL,RV,behind(hT,.03));hinge(geo(surf(TAIL,RV,hT,7)),'tail_flap',p,a,[-30,30],s=>({pitch:two(18,-18),yaw:two(14*s,-14*s)}))}
  {const[p,a]=line(KEEL,RUD,behind(hK,.03));hinge(geo(surf(KEEL,RUD,hK,4)),'rudder',p,a,[-25,25],{yaw:two(-20,20)},{both:false})}
  // camera ball
  const bp=[X(BALL[0]),BALL[1],0],Y=hinge(geo(yoke),'camera_mount',bp,[0,1,0],[-180,180],{yaw:two(70,-70)},{both:false}),B=hinge(geo(ball),'camera_ball',bp,[0,0,1],[-100,20],{pitch:two(-60,15)},{both:false,parent:Y,from:bp}),glass=mesh(geo(glazing),'glazing');glass.position.set(-bp[0],-bp[1],0);B[0].add(glass);
  // landing gear. Wheel doors open, the legs swing back, every door shuts. The short doors by the legs stay open while the wheels are down
  const F=foldMain(),t=[.15,.75],ML=hinge(geo(mainLeg),'main_gear',MG.p,F.axis,[0,F.angle],{gear:[[t[0],0],[t[1],F.angle]]}),wg=geo(wheel);hinge(wg,'main_wheel',MG.w,[0,0,1],null,null,{parent:ML,from:MG.p});
  const NL=hinge(geo(noseLeg),'nose_gear',NG.p,[0,0,1],[-101,0],{gear:[[t[0],0],[t[1],-101]]},{both:false});{const G=new THREE.Group(),m=mesh(wg,'nose_wheel_mesh'),k=NG.r/WR;G.name='nose_wheel';G.position.set(NG.w[0]-NG.p[0],NG.w[1]-NG.p[1],0);m.scale.setScalar(k);m.position.set(...MG.w.map(v=>-v*k));G.add(m);NL[0].add(G)}
  const cycle=a=>({gear:[[0,0],[t[0],a],[t[1],a],[1,0]]}),shut=a=>({gear:[[0,a],[t[1],a],[1,0]]}),axis=(d0,d1,a)=>{const p=hull(d0,a),q=hull(d1,a);return[p.toArray(),p.clone().sub(q).toArray()]};
  {const e=PI-.012,go=(d0,d1,n,m)=>{const[p,a]=axis(d0,d1,e);hinge(geo(door(d0,d1,e,MW.a)),n,p,a,[0,88],m)};go(MW.slot,MW.d[1],'main_wheel_door',cycle(88));go(MW.d[0],MW.slot,'main_leg_door',shut(88))}
  {const go=(d0,d1,n,m)=>{const[p,a]=axis(d0,d1,NW.a);hinge(geo(door(d0,d1,NW.a,PI-.012)),n,p,a,[-92,0],m)};go(NW.slot,NW.d[1],'nose_wheel_door',cycle(-92));go(NW.d[0],NW.slot,'nose_leg_door',shut(-92))}
  // the propeller turns all the time, like a radar or a fan
  const P=new THREE.Group(),pm=mesh(geo(prop),'propeller_mesh');P.name='propeller';P.position.set(PROP.x,PROP.y,0);pm.position.set(-PROP.x,-PROP.y,0);P.add(pm);root.add(P);
  // worn dark grey markings, all on one flat shape
  const ink='#262c31',plane=new THREE.PlaneGeometry(1,1),text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},
    star=(g,w,h)=>{g.fillStyle=ink;const c=w/2,k=h/2,r=h*.46;for(const s of[-1,1])for(const y of[-.30,.06])g.fillRect(s>0?c+r*1.02:c-r*1.02-w*.21,k+y*r,w*.21,r*.24);g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-H,q=i%2?r*.382:r;i?g.lineTo(c+cos(a)*q,k+sin(a)*q):g.moveTo(c+cos(a)*q,k+sin(a)*q)}g.fill()};
  const mark=(draw,w,h,p,n,t,seed,off=.008,px=256)=>{const m=decal(draw,w,h,px,seed);m.geometry=plane;m.scale.set(w,h,1);const z=n.clone().normalize(),x=t.clone().addScaledVector(z,-t.dot(z)).normalize();m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z));m.position.copy(p).addScaledVector(z,off);m.name='marking';root.add(m)};
  const flip=(v,s)=>v.setZ(v.z*s),face=(S,q,h,d)=>{const e=.10,f=onFoil(S,q),n=f(h+e,d).sub(f(h-e,d)).cross(f(h,d+e).sub(f(h,d-e))).normalize();if(n.dot(S.place(h,d,q).sub(S.place(h,d,0)))<0)n.negate();return[f(h,d),n]};
  for(const s of[1,-1]){
    let[p,n]=face(TAIL,1,1.72,9.14);mark(text('GN'),.42,.26,flip(p,s),flip(n,s),V(s,0,0),11+s);           // outer face of each tail, read from the side
    [p,n]=face(KEEL,s,.78,9.05);mark(text('09-118'),.34,.12,p,n,V(s,0,0),21+s);
    {const d=7.02,a=1.40;mark(star,.42,.20,flip(hull(d,a),s),flip(HULL.normal(X(d),a),s),V(s,0,0),31+s,.012,512)}
    [p,n]=face(WING,1,1.75,5.72);mark(text('NO STEP'),.26,.05,flip(p,s),flip(n,s),V(0,0,1),61+s)}
  {const[p,n]=face(WING,1,7.2,5.30);mark(star,.86,.41,flip(p,-1),flip(n,-1),V(0,0,-1),41,.010,512)}
  // anchors: the view over the nose dome, and a point just ahead of it
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(X(2.98),2.52,0);muzzle.position.set(X(1.6),2.52,0);root.add(eye,muzzle);
  setMoving(moving,{});return{root,skin:true,body:hullMesh,glazing:glass,rotors:[],radars:[{node:P,name:'propeller',axis:'x',speed:-14}],moving,eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
