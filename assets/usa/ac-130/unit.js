// AC-130J Ghostrider gunship. x forward, y up, z right, metres. Shapes are given by d, the distance back from the nose tip, as on a drawing; X turns it into x
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,CLOTH,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage} from '../../../core/airframe.js';
import {steps,sheet,slab,panel,seam,setMoving} from '../../../core/jet.js';

export const meta={
  id:'ac-130',name:'AC-130 Ghostrider',faction:'usa',kind:'aircraft',
  what:'Giant, needs the big hall',place:100,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres. The propellers sit inside the length, so hull and overall are the same
  size:{hull:29.79,height:11.84,overall:29.79,span:40.41},
  contact:[9,2.2],shelter:[0,0],dust:.08,gunLimits:[-30,25],
  view:{close:41,look:4.3,soft:3.4,clear:{plants:38,props:[24,22]},
    doors:[['Doors and ramp open',{doors:1},[.80,3.85,-.02,0,0,0],0,1.9],['Gear up',{gear:1},[.80,-.42,-.03,0,0,0],0,1.3],['Gear folding, guns lowered',{gear:.45,pitch:-1},[.84,-2.35,-.04,0,0,0],0,1.9],['Control check, flaps down',{flaps:1,pitch:.8,roll:.7,yaw:.8},[.74,3.6,.30,0,0,0],0,1.3]]},
  sources:['https://www.af.mil/About-Us/Fact-Sheets/Display/Article/467756/ac-130j-ghostrider','https://www.afsoc.af.mil/About-Us/Fact-Sheets/Display/Article/2547234/ac-130j-ghostrider/','https://www.airandspaceforces.com/weapons-platforms/ac-130j/','https://en.wikipedia.org/wiki/Lockheed_AC-130','https://www.twz.com/our-first-look-at-an-ac-130j-ghostrider-gunships-new-105mm-gun','https://www.af.mil/About-Us/Fact-Sheets/Display/Article/1555054/c-130-hercules/'],
  known:['The Air Force gives the span as 132 ft 7 in, which is 40.41 m; the 39.7 m printed beside it is a slip. Height is given as 38 ft 10 in to 39 ft 2 in; 11.84 m is used',
    'The current AC-130J has two guns, 30 mm and 105 mm, both on the left. Older gunships had more',
    'The checker wants a muzzle that looks forward, so "muzzle" sits ahead of the nose. The real ones are muzzle_30 and muzzle_105, which look left out of the guns and move with them',
    'Eight small bombs hang under the wings. Hellfire and Griffin missiles are left out','Shapes between the published sizes are judged by eye, and so are the layout of the wheel doors, the sensors and the aerials',
    'The real main wheels go straight up on screws. Here they swing round a point 20 m ahead, which follows the same path to within 2 cm','In the viewer the guns follow the steering levers until they have controls of their own. They do not recoil yet',
    'The viewer menu shows propellers and doors. Gear, flaps and control surfaces work and are exported, but have no menu entry for a plane with propellers yet',
    'The flaps turn on a hinge; the real ones also slide back','The propeller blades keep one pitch','Windows are dark from outside and clear from the pilot\'s seat','Tyres and shock struts do not squash, and the nose wheels do not steer','No crew inside, and no engine exhaust haze yet','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:GRY,dark:GRY2,panel:PAN,light:LIT}=PAINT.usaJet,{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS,olive:OLV,canvasDark:CAN2}=MAT,{black:BLK}=CLOTH;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{PI,sin,cos,abs,sqrt,min,max,sign}=Math,H=PI/2,NOSE=14.895,X=d=>NOSE-d,mix=(a,b,t)=>a+(b-a)*t,LINE={...PAN,p:.6},STUD={...DARK,r:.5},BLADE={...DARK,r:.55,m:.1},pale={...WHT,r:.62},INK='#23292e';
const span=(n,f)=>Array.from({length:n},(_,i)=>f(i,n>1?i/(n-1):.5));
const sides=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};
const across=(b,x,y,z,f)=>{b.at(x,y,z,0,-H,0);f(b);b.pop()};  // turn a lathe so its axis runs to the right
const upward=(b,x,y,z,f)=>{b.at(x,y,z,0,0,H);f(b);b.pop()};
function beam(b,p,q,w,h,mat,up=[0,1,0],bev=.008){const P=V(...p),Q=V(...q),d=Q.clone().sub(P).normalize(),s=d.clone().cross(V(...up)).normalize().multiplyScalar(w/2),u=s.clone().cross(d).normalize().multiplyScalar(h/2),r=c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,e])=>c.clone().addScaledVector(s,a).addScaledVector(u,e).toArray());return b.loft(r(P),r(Q),bev,mat)}

// ---------- body: [d, height of the widest line, roof, belly, half width, squareness above, below]
const rows=r=>skin(r.map(([d,y,roof,belly,w,n=2.2,nb=2.6])=>({x:X(d),y,up:roof-y,down:y-belly,w,n,nb})));
const S=rows([[0,2.10,2.12,2.08,.02,2,2],[.05,2.10,2.36,1.85,.27,2,2],[.18,2.10,2.58,1.64,.52,2,2],[.5,2.11,2.83,1.40,.85,2,2.1],[1.0,2.14,3.05,1.17,1.18,2.05,2.2],[1.55,2.20,3.23,1.01,1.45,2.1,2.3],[1.95,2.28,3.42,.92,1.60,2.2,2.4],[2.4,2.38,3.86,.86,1.74,2.3,2.5],[2.85,2.48,4.26,.81,1.85,2.3,2.6],[3.5,2.60,4.58,.76,1.98,2.3,2.8],[4.4,2.70,4.78,.71,2.09,2.3,3],[5.5,2.75,4.85,.68,2.16,2.3,3],[17.2,2.75,4.85,.68,2.16,2.3,3.2],[17.85,2.77,4.85,.72,2.16,2.3,4.4],[18.6,2.86,4.85,.99,2.15,2.3,5.5],[20.2,3.10,4.85,1.62,2.08,2.3,5.5],[22.2,3.50,4.85,2.42,1.87,2.3,5],[24.2,3.95,4.86,3.20,1.52,2.3,4],[26.2,4.32,4.86,3.79,1.06,2.3,3],[28.0,4.48,4.82,4.16,.62,2.2,2.4],[29.2,4.52,4.72,4.33,.30,2,2],[29.65,4.53,4.62,4.44,.13,2,2],[29.79,4.53,4.54,4.52,.02,2,2]]);
const hull=(d,a,o=0)=>S(X(d),a,o),IN=d=>[X(d),S.at(X(d)).y,0];
// angle round the skin at which it reaches a height
const angOn=(s,x,y)=>{const o=s.at(x),t=(y-o.y)/(y>=o.y?o.up:o.down),c=min(1,abs(t))**((y>=o.y?o.n:o.nb)/2);return y>=o.y?Math.acos(c):PI-Math.acos(c)},ang=(d,y)=>angOn(S,X(d),y);
const box=(d0,d1,y0,y1,side=0)=>({d0,d1,a0:ang((d0+d1)/2,y1),a1:ang((d0+d1)/2,y0),side});
const RAMP={d0:17.92,mid:21.15,d1:24.25,a0:PI-.62},NW={d:[2.36,4.22],a:PI-.115,top:2.0,half:.47},MWELL={d:[12.02,15.18],z:[1.85,2.51],y:.80,top:2.40};
const CREW=box(4.42,5.30,1.12,2.92,-1),P30=box(6.55,7.55,1.52,2.42,-1),P105=box(16.72,17.72,1.40,2.62,-1);
const PANES=[{d0:1.98,d1:2.80,a0:.035,a1:.40,side:0},{d0:1.98,d1:2.80,a0:.455,a1:.86,side:0},{d0:2.12,d1:2.92,a0:.92,a1:1.24,side:0},box(3.04,3.72,3.34,3.98),box(2.34,2.92,2.52,2.98)];
const HOLES=[...PANES,CREW,P30,P105],inHole=(d,a)=>HOLES.some(h=>d>h.d0&&d<h.d1&&(!h.side||a*h.side>0)&&abs(a)>h.a0&&abs(a)<h.a1)||d>RAMP.d0&&d<RAMP.d1&&abs(a)>RAMP.a0;
const inNose=(d,a)=>d>NW.d[0]&&d<NW.d[1]&&abs(hull(d,a).z)<NW.half&&abs(a)>2.4,WA=[ang(13.6,2.38),ang(13.6,1.0)],inSide=(d,a)=>d>MWELL.d[0]&&d<MWELL.d[1]&&abs(a)>WA[0]&&abs(a)<WA[1];

// flush fasteners from [u,v] to [u,v] on a sheet, facing away from a point inside
function studs(b,f,p,q,n,I,r=.013){for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5,u=mix(p[0],q[0],t),v=mix(p[1],q[1],t),c=f(u,v),e=.004,N=f(u+e,v).sub(f(u-e,v)).cross(f(u,v+e).sub(f(u,v-e))).normalize();if(N.dot(c.clone().sub(V(...I)))<0)N.negate();const a=V(1,0,0).addScaledVector(N,-N.x).normalize(),k=N.clone().cross(a);c.addScaledVector(N,.006);
  b.fan(span(5,j=>c.clone().addScaledVector(a,cos(j*PI*.4)*r).addScaledVector(k,sin(j*PI*.4)*r)),Array(5).fill(N),STUD,.5)}}
// put something on the skin: y points out, x forward
const onSkin=(b,s,x,a,f,out=0)=>{const n=s.normal(x,a),t=V(1,0,0).addScaledVector(n,-n.x).normalize();b.push(new THREE.Matrix4().makeBasis(t,n,t.clone().cross(n)).setPosition(s(x,a,out)));f(b);b.pop()};
// raised frame round a rectangular opening
function frame(b,h,s,w,mat,t=.022){const f=(d,a)=>hull(d,a),I=IN((h.d0+h.d1)/2),l=hull((h.d0+h.d1)/2,h.a0).distanceTo(hull((h.d0+h.d1)/2,h.a1)),g=w/l*(h.a1-h.a0),o={h:t,back:.01,bevel:.008};
  panel(b,f,[h.d0-w,h.d1+w],[s*max(.004,h.a0-g),s*h.a0],I,mat,{...o,nu:8,nv:1});panel(b,f,[h.d0-w,h.d1+w],[s*h.a1,s*(h.a1+g)],I,mat,{...o,nu:8,nv:1});panel(b,f,[h.d0-w,h.d0],[s*h.a0,s*h.a1],I,mat,{...o,nu:1,nv:6});panel(b,f,[h.d1,h.d1+w],[s*h.a0,s*h.a1],I,mat,{...o,nu:1,nv:6})}

// ---------- thin surfaces: le(h), te(h), half thickness half(h) and place(h,d,q), where q is the distance off the middle plane
const th=c=>c<=0||c>=1?0:max(0,(1.4845*sqrt(c)-.63*c-1.758*c*c+1.4215*c**3-.518*c**4)*2);
const out=h=>max(0,h-5.65),HALF=20.205;
const WING={le:h=>11.9+out(h)*.030,te:h=>16.78-out(h)*.132,half:h=>mix(.44,.40,min(1,h/5.65))-out(h)*.0185,place:(h,d,q)=>V(X(d),4.60+h*.0436+q,h)};
const STAB={le:h=>25.0+h*.235,te:h=>29.02-h*.030,half:h=>mix(.235,.095,h/8),place:(h,d,q)=>V(X(d),4.70+q,h)};
const FIN={le:h=>22.75+h*.475,te:h=>29.12-h*.055,half:h=>mix(.33,.135,h/7),place:(h,d,q)=>V(X(d),4.76+h,q)};
const hW=z=>mix(WING.le(z),WING.te(z),.74),hS=h=>mix(STAB.le(h),STAB.te(h),.66),hF=h=>mix(FIN.le(h),FIN.te(h),.70),FLAP1=[2.36,5.60],FLAP2=[5.68,11.95],AIL=[12.15,19.35],ELE=[.95,7.62],RUD=[.55,6.62],STIP=8.025,FTOP=7.08;
const thick=(S,h,d)=>max(.004,S.half(h)*th((d-S.le(h))/(S.te(h)-S.le(h)))),VS=[0,.003,.012,.03,.06,.11,.19,.32,.48,.66,.84,1];
function foil(b,S,hs,a,z,mat,{round,tip,run=.3,vs=VS}={}){const f=s=>(h,v)=>{const A=a(h),k0=tip!==undefined&&h>tip-run?sqrt(max(0,1-((h-tip+run)/run)**2)):1,Z=z(h),m=(A+Z)/2,d=mix(mix(m,A,.55+.45*k0),mix(m,Z,.75+.25*k0),v),r=.07,k=round?d-A<r?.97*sqrt(max(0,1-(1-(d-A)/r)**2)):d-A<.14?.98:1:1;return S.place(h,d,s*max(.003,thick(S,h,mix(A,Z,v))*k*(.12+.88*k0)))};return slab(b,f(1),f(-1),hs,vs,mat,{rim:LINE})}
const onFoil=(S,s)=>(h,d)=>S.place(h,d,s*thick(S,h,d)),joint=(b,f,S,h,end,I,w=.024)=>seam(b,f,[.002,.012,.03,.07,.14,.26,.42,.6,.8,1].map(t=>[h,mix(S.le(h),end,t)]),I,LINE,{w,h:.005,step:.5});
const rim=(b,S,f,h0,h1,I,mat)=>sheet(b,(h,v)=>f(h,S.le(h)+v).add(V(.004,0,0)).addScaledVector(V(0,1,0),0),steps(h0,h1,max(1,Math.round((h1-h0)/1.2))),[0,.008,.03,.08,.16],mat,{face:I});

function wells(b){
  // nose wheel well
  const[d0,d1]=NW.d,c=[X((d0+d1)/2),1.3,0],h=NW.half,low=d=>hull(d,PI).y,edge=(d,z)=>{let lo=2.2,hi=PI;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(hull(d,m).z>z)lo=m;else hi=m}return hull(d,hi).y};
  sheet(b,(d,t)=>V(X(d),NW.top,mix(-h,h,t)),steps(d0,d1,3),[0,1],pale,{toward:c});for(const s of[1,-1])sheet(b,(d,t)=>V(X(d),mix(edge(d,h)-.01,NW.top,t),s*h),steps(d0,d1,8),[0,1],pale,{toward:c});for(const d of[d0,d1])sheet(b,(z,t)=>V(X(d),mix(edge(d,abs(z))-.005,NW.top,t),z),steps(-h,h,8),[0,1],pale,{toward:c});
  for(const d of steps(d0+.25,d1-.2,4))b.box(X(d),NW.top-.03,0,.05,.06,h*1.96,.008,GRY2);for(const s of[1,-1])b.tube([[X(d0+.06),1.80,s*.40],[X(3.2),1.82,s*.42],[X(d1-.06),1.78,s*.40]],.014,STEEL,6,8);
  // main wheel wells
  sides(b,()=>{const{d:[a,e],z:[z0,z1],y,top}=MWELL,c=[X(13.6),1.3,2.18];sheet(b,(d,t)=>V(X(d),top,mix(z0,z1,t)),[a,e],[0,1],pale,{toward:c});for(const z of[z0,z1])sheet(b,(d,t)=>V(X(d),mix(y+.005,top,t),z),[a,e],[0,1],pale,{toward:c});for(const d of[a,e])sheet(b,(z,t)=>V(X(d),mix(y+.005,top,t),z),[z0,z1],[0,1],pale,{toward:c});
    for(let i=0;i<7;i++){const d=a+.25+i*(e-a-.5)/6;b.box(X(d),1.55,z1-.015,.05,1.3,.03,.006,GRY2);b.box(X(d),1.55,z0+.015,.05,1.3,.03,.006,GRY2)}b.tube([[X(a+.1),2.22,2.0],[X(13.6),2.20,1.98],[X(e-.1),2.22,2.0]],.018,STEEL,6,8);b.tube([[X(a+.1),2.18,2.36],[X(13.6),2.20,2.38],[X(e-.1),2.18,2.36]],.014,BRASS,6,8)})}

// the bulge on each side that holds the main wheels, drawn round z = 0 and pushed out
const SPZ=2.05,SP=rows([[9.55,1.62,1.68,1.55,.08,2,2],[9.65,1.60,1.86,1.32,.30,2.2,2.4],[10.0,1.62,2.14,1.10,.47,2.6,3.4],[10.6,1.62,2.34,.90,.58,3,5],[11.3,1.62,2.44,.82,.62,3.2,8],[11.9,1.62,2.46,MWELL.y,.63,3.2,10],[15.3,1.62,2.46,MWELL.y,.63,3.2,10],[15.8,1.62,2.42,.86,.62,3.2,6],[16.3,1.66,2.30,1.02,.52,2.8,4],[16.6,1.68,2.05,1.25,.32,2.4,2.8],[16.72,1.72,1.85,1.60,.10,2,2]]);
const SA=[PI-Math.asin(((MWELL.z[1]-SPZ)/.63)**5),-PI+Math.asin(((SPZ-MWELL.z[0])/.63)**5)];
const FAIR=rows([[10.6,4.7,4.85,4.5,.25,2.4],[11.0,4.7,4.98,4.4,.95,2.6],[11.5,4.7,5.08,4.3,1.38,2.8],[12.1,4.7,5.13,4.3,1.50,2.9],[14.5,4.7,5.13,4.3,1.52,2.9],[16.6,4.7,5.10,4.3,1.50,2.9],[17.4,4.7,5.0,4.35,1.30,2.7],[18.2,4.7,4.90,4.4,.85,2.5],[18.8,4.7,4.84,4.5,.25,2.4]]);

function body(b){
  const cutsD=[1.9,...HOLES.flatMap(h=>[h.d0,h.d1]),RAMP.d0,RAMP.d1,...NW.d,...MWELL.d,.02,.05,.1,.18,.3,29.65,29.72],an=[...HOLES.flatMap(h=>[h.a0,h.a1,-h.a0,-h.a1]),RAMP.a0,-RAMP.a0,...WA,...WA.map(a=>-a)];
  // angles at which the nose belly is as wide as the wheel well
  const nz=[2.45,2.9,3.4,4.0].map(d=>{let lo=2.2,hi=PI;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(hull(d,m).z>NW.half)lo=m;else hi=m}return hi});an.push(...nz,...nz.map(a=>-a));
  fuselage(b,S,(x,a)=>{const d=X(x);return inHole(d,a)||inNose(d,a)||inSide(d,a)?null:d<1.55?GRY2:d<2.05&&abs(a)<.86?DARK:GRY},{nx:50,na:38,cuts:cutsD.concat(1.55,2.05).map(X),angles:an});
  fuselage(b,FAIR,GRY,{nx:16,na:20});wells(b);
  sides(b,()=>{b.at(0,0,SPZ);fuselage(b,SP,(x,a)=>{const d=X(x);return d>MWELL.d[0]&&d<MWELL.d[1]&&(a>SA[0]||a<SA[1])?null:GRY},{nx:24,na:34,cuts:MWELL.d.map(X),angles:SA});
    const f=(d,a)=>SP(X(d),a),I=[X(13.5),1.5,0];for(const d of[10.9,11.8,13.6,15.35])seam(b,f,steps(.25,2.75,10).map(a=>[d,a]),I,LINE,{w:.022,step:.6});seam(b,f,[[10,1.2],[16.2,1.2]],I,LINE,{w:.014,step:.8});for(const a of[.62,1.05,2.3])studs(b,f,[10.5,a],[16.0,a],38,I);
    for(const[d0,d1,a0,a1]of[[10.95,11.7,1.32,2.0],[12.3,13.2,1.32,1.85],[14.0,14.9,1.32,1.85],[15.45,15.95,1.3,2.0]]){panel(b,f,[d0,d1],[a0,a1],I,GRY,{h:.010,nu:4,nv:4});studs(b,f,[d0+.06,a0+.05],[d1-.06,a0+.05],6,I);studs(b,f,[d0+.06,a1-.05],[d1-.06,a1-.05],6,I)}
    for(let i=0;i<5;i++)panel(b,f,[10.25+i*.07,10.285+i*.07],[1.2,1.75],I,HOLE,{h:.006,nu:1,nv:3,bevel:.004});onSkin(b,SP,X(11.4),1.12,b=>{b.post(0,0,0,.11,.02,GRY2,18,.006);b.box(0,.025,0,.14,.014,.03,.004,DARK)});b.pop()})}

// ---------- engines. ENGZ: how far out, axis height follows the wing
const EZ=[5.10,10.25],EY=z=>3.60+z*.0436,PX=9.18;
const NAC=y=>rows([[9.42,y,y+.50,y-.50,.50,2,2],[9.8,y,y+.59,y-.70,.56,2.1,2.3],[10.5,y,y+.74,y-.84,.61,2.3,2.6],[11.3,y+.02,y+.93,y-.85,.63,2.5,2.7],[12.0,y+.05,y+1.02,y-.80,.63,2.6,2.7],[13.2,y+.12,y+.98,y-.62,.60,2.6,2.6],[14.4,y+.22,y+.86,y-.32,.52,2.4,2.4],[15.3,y+.32,y+.74,y-.06,.42,2.2,2.2]]);
const CHIN=y=>rows([[9.36,y-.60,y-.38,y-.82,.40,2.4,2.4],[9.5,y-.61,y-.36,y-.87,.46,2.4,2.4],[10.1,y-.60,y-.30,y-.95,.50,2.4,2.4],[11.2,y-.55,y-.30,y-.96,.46,2.4,2.4],[12.3,y-.5,y-.3,y-.82,.24,2.2,2.2]]);
function engine(b,z){const y=EY(z),N=NAC(y),C=CHIN(y);b.at(0,0,z);
  fuselage(b,N,GRY,{nx:20,na:30});fuselage(b,C,GRY,{nx:12,na:24,open:true});
  // intake under the spinner: a rounded lip and a dark duct
  const c=[X(9.36),y-.60,0],q=(k,dx)=>a=>{const p=C(X(9.36),a);return V(p.x+dx,mix(c[1],p.y,k),p.z*k)},ringed=(A,B,m)=>sheet(b,(t,a)=>A(a).lerp(B(a),t),[0,1],steps(-PI,PI,24),m,{toward:[X(9.0),y-.60,0]});ringed(q(1,0),q(.93,.03),LIT);ringed(q(.93,.03),q(.82,0),LIT);sheet(b,(t,a)=>q(.82,0)(a).lerp(q(.70,-.55)(a),t),[0,1],steps(-PI,PI,24),HOLE,{toward:[X(9.5),y-.6,0]});b.at(X(9.90),y-.6,0,0,0,0,[1,.6,1]).lathe([[0,.40],[.003,0]],20,HOLE).pop();
  const f=(d,a)=>N(X(d),a),I=[X(12),y,0];
  for(const d of[9.72,10.55,11.45,12.6,13.8,14.7])seam(b,f,steps(d>11.6?1.0:0,PI,d>11.6?8:12).map(a=>[d,a]).filter(([,a])=>d>12.4||a<2.35),I,LINE,{w:.022,h:.006,step:.6});for(const d of[9.72,10.55,11.45,12.6,13.8,14.7])seam(b,f,steps(d>11.6?1.0:0,PI,d>11.6?8:12).map(a=>[d,-a]).filter(([,a])=>d>12.4||abs(a)<2.35),I,LINE,{w:.022,h:.006,step:.6});
  for(const s of[1,-1]){seam(b,f,[[9.72,s*1.25],[14.7,s*1.35]],I,LINE,{w:.016,h:.006,step:.7});studs(b,f,[9.8,s*1.12],[14.6,s*1.22],34,I);studs(b,f,[9.8,s*1.38],[14.6,s*1.48],34,I);
    panel(b,f,[11.6,12.35],[s*1.55,s*2.05],I,GRY,{h:.010,nu:4,nv:4});for(let i=0;i<6;i++)panel(b,f,[12.8+i*.10,12.85+i*.10],[s*1.6,s*2.1],I,HOLE,{h:.007,nu:1,nv:3,bevel:.004});for(const d of[10.0,10.9,11.9,13.1])panel(b,f,[d-.07,d+.07],[s*1.22,s*1.30],I,STEEL,{h:.012,nu:2,nv:1,bevel:.006});
    panel(b,f,[10.65,11.0],[s*.35,s*.75],I,DARK,{h:.008,nu:3,nv:3})}
  // exhaust: a flattened pipe with a scorched rim, and soot behind it
  b.at(X(15.27),y+.22,0,0,PI,-.05,[1,1,1.18]).lathe([[-.35,.30],[0,.325],[.34,.300],[.36,.285],[.34,.270],[.07,.27],[.06,0]],28,GUNM,[GRY2,STEEL,STEEL,STEEL,HOLE,HOLE]).pop();
  b.pop()}

function wings(b){sides(b,s=>{
  const W=WING,g=.014,one=(z0,z1,z,o)=>foil(b,W,steps(z0,z1,max(1,Math.round((z1-z0)/1.6))),W.le,z,GRY,o),cut=z=>hW(z)+.055;
  one(0,FLAP1[0]-g,W.te);one(FLAP1[0]-g,FLAP2[1]+g,cut);one(FLAP2[1]+g,AIL[0]-g,W.te);one(AIL[0]-g,AIL[1]+g,cut);foil(b,W,[AIL[1]+g,19.65,19.85,19.98,20.08,20.15,20.19,HALF],W.le,W.te,GRY,{tip:HALF,run:.55});
  for(const q of[1,-1]){const f=onFoil(W,q),I=[X(14),4.95,9];
    for(const[a,e]of[[2.5,4.4],[5.8,9.55],[10.95,19.4]])rim(b,W,f,a,e,I,DARK);
    for(const z of[3.7,6.7,8.6,12.05,14.0,16.0,18.0])joint(b,f,W,z,hW(z)-.05,I);for(const z of[FLAP1[0]-g,FLAP1[1]+.04,FLAP2[1]+g,AIL[1]+g])joint(b,f,W,z,W.te(z)-.04,I);
    for(const k of[.16,.42,.66])seam(b,f,[[2.4,mix(W.le(2.4),W.te(2.4),k)],[5.65,mix(W.le(5.65),W.te(5.65),k)],[19.4,mix(W.le(19.4),W.te(19.4),k)]],I,LINE,{w:.014,h:.005,step:1.2});
    for(const k of[.18,.40,.44,.64])studs(b,f,[2.5,mix(W.le(2.5),W.te(2.5),k)],[5.6,mix(W.le(5.6),W.te(5.6),k)],16,I),studs(b,f,[5.7,mix(W.le(5.7),W.te(5.7),k)],[19.3,mix(W.le(19.3),W.te(19.3),k)],62,I);
    for(const z of[3.2,7.6,9.2,12.9,15.0,17.0])panel(b,(d,h)=>f(h,d),[mix(W.le(z),W.te(z),.24),mix(W.le(z),W.te(z),.35)],[z-.32,z+.32],I,q>0?GRY:GRY2,{h:.007,back:.002,nu:2,nv:2})}
  for(const z of[4.1,8.2,12.6,16.8])onFill(b,W,z);
  // levers that drive the flaps and ailerons, in fairings under the wing
  for(const z of[3.0,4.35,6.6,8.7,11.3,13.6,15.9,18.2]){const d=hW(z),y=W.place(z,d,-thick(W,z,d)).y;b.at(X(d-.18),y-.02,z,0,0,.03,[1,1,.55]).lathe([[-.62,0],[-.58,.03],[-.25,.11],[.15,.13],[.45,.09],[.62,.03],[.66,0]],14,GRY2).pop()}
  // position lights and static wicks
  b.at(X(12.75),W.place(HALF,12.75,0).y,HALF-.10).geo(new THREE.SphereGeometry(.07,10,8).scale(1.6,.7,1),s>0?GLASS:RED).pop();for(const z of[14.5,16,17.5,19])b.bar(W.place(z,W.te(z)-.01,0).toArray(),W.place(z,W.te(z)+.0,0).add(V(-.14,0,0)).toArray(),.004,BLK,4);
  EZ.forEach(z=>engine(b,z));tank(b);bombRack(b)})}
const onFill=(b,W,z)=>{const d=mix(W.le(z),W.te(z),.52),y=W.place(z,d,thick(W,z,d)).y;b.post(X(d),y-.005,z,.10,.018,GRY2,18,.005);b.box(X(d),y+.017,z,.13,.012,.025,.003,DARK)};
// fuel tank between the engines
const TZ=7.68;
function tank(b){const y=WING.place(TZ,14,0).y-1.42;b.at(X(13.2),y,TZ).lathe([[-3.60,0],[-3.55,.07],[-3.2,.21],[-2.5,.37],[-1.6,.48],[-.6,.52],[1.0,.52],[1.9,.47],[2.7,.34],[3.2,.18],[3.38,.07],[3.42,0]],36,GRY).pop();
  const f=(d,a)=>{const x=d-13.2,t=[[-3.4,.05],[-1.9,.47],[-1.0,.52],[.6,.52],[1.6,.48],[2.5,.37],[3.5,.08]];let i=0;while(i<5&&x>t[i+1][0])i++;const r=mix(t[i][1],t[i+1][1],(x-t[i][0])/(t[i+1][0]-t[i][0]));return V(X(d),y+cos(a)*r,TZ+sin(a)*r)},I=[X(13.2),y,TZ];for(const d of[11.35,12.25,13.75,14.78])seam(b,f,steps(-PI,PI,20).map(a=>[d,a]),I,LINE,{w:.028,h:.007,step:.4});
  for(const s of[1,-1])studs(b,f,[12.3,s*1.4],[13.7,s*1.4],10,I);
  for(const s of[0,PI])b.prism([[X(15.4),y+.30*cos(s)],[X(16.35),y+.62*cos(s)],[X(16.62),y+.62*cos(s)],[X(16.45),y+.16*cos(s)]],TZ-.015,TZ+.015,.005,GRY2);b.box(X(16.1),y,TZ,.7,.03,1.2,.008,GRY2);
  const t=WING.place(TZ,14,-.25).y;b.loft([[X(12.2),y+.40,TZ-.09],[X(12.2),y+.40,TZ+.09],[X(14.9),y+.40,TZ+.07],[X(14.9),y+.40,TZ-.07]],[[X(12.35),t,TZ-.12],[X(12.35),t,TZ+.12],[X(15.2),t,TZ+.08],[X(15.2),t,TZ-.08]],.03,GRY)}
// rack for four small bombs outside the outer engine
const BZ=13.05,BY=4.02,BOMBS=[[13.55,.13,.25],[13.55,.13,-.25],[13.55,-.17,.25],[13.55,-.17,-.25]];
function bombRack(b){const t=WING.place(BZ,13.6,-.20).y;b.loft([[X(12.7),BY+.20,BZ-.07],[X(12.7),BY+.20,BZ+.07],[X(14.6),BY+.20,BZ+.06],[X(14.6),BY+.20,BZ-.06]],[[X(12.5),t,BZ-.10],[X(12.5),t,BZ+.10],[X(14.7),t,BZ+.07],[X(14.7),t,BZ-.07]],.025,GRY);
  b.box(X(13.6),BY+.02,BZ,2.05,.40,.26,.03,GRY2);b.at(X(12.42),BY+.02,BZ).lathe([[-.2,.18],[.0,.14],[.10,.06],[.12,0]],16,GRY2).pop();for(const d of[12.95,13.6,14.25])for(const s of[1,-1]){b.box(X(d),BY+.02,BZ+s*.135,.05,.42,.02,.005,DARK);for(const k of[.13,-.17])b.box(X(d),BY+k,BZ+s*.15,.06,.05,.08,.006,GUNM)}}
function bomb(b){const[d,y,z]=BOMBS[0];b.at(X(d),BY+y,BZ+z);b.lathe([[-.90,0],[-.90,.062],[-.62,.090],[.50,.095],[.66,.080],[.82,.040],[.90,.012],[.905,0]],18,GRY2,[HOLE]);b.lathe([[.30,.0965],[.335,.0965]],18,BRASS);b.box(-.05,.102,0,.95,.03,.13,.008,DARK);for(let i=0;i<4;i++)b.at(-.74,0,0,PI/4+i*H,0,0).prism([[.11,.07],[-.03,.20],[-.12,.20],[-.12,.07]],-.006,.006,.002,DARK).pop();b.pop()}

function tail(b){
  sides(b,()=>{const F=STAB,g=.012,cut=h=>hS(h)+.05;foil(b,F,[0,ELE[0]-g],F.le,F.te,GRY);foil(b,F,steps(ELE[0]-g,ELE[1]+g,4),F.le,cut,GRY);foil(b,F,[ELE[1]+g,7.75,7.88,7.95,8.0,STIP],F.le,F.te,GRY,{tip:STIP,run:.3});
    for(const q of[1,-1]){const f=onFoil(F,q),I=[X(27.5),4.7,4];rim(b,F,f,1.3,7.6,I,DARK);for(const h of[2.4,4.2,6.0])joint(b,f,F,h,hS(h)-.05,I);seam(b,f,[[.9,mix(F.le(.9),F.te(.9),.2)],[7.6,mix(F.le(7.6),F.te(7.6),.2)]],I,LINE,{w:.014,h:.005,step:1.2});for(const k of[.22,.60])studs(b,f,[1,mix(F.le(1),F.te(1),k)],[7.5,mix(F.le(7.5),F.te(7.5),k)],34,I)}});
  const F=FIN,g=.012,cut=h=>hF(h)+.05;foil(b,F,[0,RUD[0]-g],F.le,F.te,GRY);foil(b,F,steps(RUD[0]-g,RUD[1]+g,5),F.le,cut,GRY);foil(b,F,[RUD[1]+g,6.75,6.88,6.97,7.03,7.06,FTOP],F.le,F.te,GRY,{tip:FTOP,run:.42});
  for(const q of[1,-1]){const f=onFoil(F,q),I=F.place(3.5,26.5,0).toArray();rim(b,F,f,1.3,6.5,I,DARK);for(const h of[1.6,3.1,4.7,6.1])joint(b,f,F,h,hF(h)-.05,I);seam(b,f,[[.3,mix(F.le(.3),F.te(.3),.2)],[6.6,mix(F.le(6.6),F.te(6.6),.2)]],I,LINE,{w:.014,h:.005,step:1.2});for(const k of[.22,.64])studs(b,f,[.5,mix(F.le(.5),F.te(.5),k)],[6.5,mix(F.le(6.5),F.te(6.5),k)],32,I);panel(b,(d,h)=>f(h,d),[24.9,25.5],[1.9,2.5],I,GRY,{h:.008,back:.003,nu:2,nv:2})}
  // the long fillet in front of the fin
  const D=[[19.2,.03,.03],[20.4,.22,.09],[21.6,.52,.16],[22.6,.86,.21],[23.6,1.30,.25],[24.4,1.55,.22]],at=(d,k)=>{let i=0;while(i<D.length-2&&d>D[i+1][0])i++;return mix(D[i][k],D[i+1][k],(d-D[i][0])/(D[i+1][0]-D[i][0]))};
  sheet(b,(d,t)=>{const a=t*PI-H;return V(X(d),4.76+(at(d,1)+.05)*cos(a)**.7,sin(a)*(at(d,2)+.05*(1-cos(a)))*1.15)},steps(19.2,24.2,12,...D.map(r=>r[0])),steps(0,1,12),GRY,{face:[X(22),4.4,0]});
  // red beacon on top, white tail light, missile warning balls near the tail
  upward(b,X(26.6),4.76+FTOP-.03,0,b=>b.lathe([[0,.05],[.035,.05],[.06,.03],[.065,0]],12,RED));b.at(X(29.70),4.53,0,0,PI,0).lathe([[-.03,.075],[.05,.06],[.08,0]],12,WHT).pop()}

function details(b){const f=(d,a)=>hull(d,a),ring=(d,a0,a1,o={})=>seam(b,f,steps(a0,a1,12).map(a=>[d,a]),IN(d),LINE,{w:.024,h:.005,step:.8,...o});
  sides(b,s=>{
    ring(1.55,0,PI,{w:.03});for(const[d,a,e]of[[4.05,.1,2.75],[6.2,0,PI],[8.1,0,PI],[9.9,0,2.9],[11.7,.9,1.35],[15.9,.9,1.35],[18.7,0,2.35],[20.4,0,2.4],[22.4,.15,2.4],[25.0,.55,PI],[27.0,1.7,PI]])ring(d,a,e);
    for(const y of[3.75,2.75,1.62])for(const[a,e]of y===1.62?[[5.5,6.45],[7.7,9.5]]:[[5.5,17.6]])seam(b,f,steps(a,e,5).map(d=>[d,ang(d,y)]),IN(10),LINE,{w:.016,h:.005,step:1});
    for(const y of[3.70,3.80,2.70,2.80])studs(b,f,[5.6,ang(6,y)],[17.4,ang(6,y)],70,IN(10));for(const d of[6.14,6.26,8.04,8.16,9.84,9.96,20.34,20.46])studs(b,f,[d,.15],[d,d>18?2.3:1.35],15,IN(d));studs(b,f,[1.62,.15],[1.62,2.95],24,IN(1.6));
    // access panels
    for(const[d0,d1,y0,y1]of[[7.9,8.7,1.25,1.75],[8.3,9.2,3.0,3.5],[5.6,6.1,3.1,3.6],[18.9,19.7,3.2,3.7],[21.0,21.8,3.5,3.95],[10.2,10.9,3.0,3.45],[25.4,26.0,4.15,4.5]]){const d=(d0+d1)/2,a0=ang(d,y1),a1=ang(d,y0);panel(b,f,[d0,d1],[a0,a1],IN(d),GRY,{h:.009,nu:3,nv:3});for(const a of[a0+.02,a1-.02])studs(b,f,[d0+.06,a],[d1-.06,a],7,IN(d))}
    // small round windows
    for(const[d,y]of[[8.75,2.45],[18.35,2.9]])onSkin(b,S,X(d),ang(d,y),b=>b.at(0,0,0,0,0,H).lathe([[-.02,.24],[.018,.235],[.024,.19],[.006,.18]],24,GRY2).lathe([[.006,.18],[.018,.09],[.020,0]],24,GLASS).pop());
    // windshield frames
    PANES.forEach((h,i)=>frame(b,h,1,i<3?.040:.045,i<3?DARK:GRY2,.020));
    // wipers and air data tubes
    b.tube(span(5,(i,t)=>hull(2.02+t*.55,.42+t*.20,.045).toArray()),.012,BLK,5,8);onSkin(b,S,X(1.98),.42,b=>b.post(0,-.01,0,.04,.05,DARK,12,.008));
    for(const y of[2.0,2.3]){const p=hull(1.72,ang(1.72,y));b.tube([p.toArray(),[p.x+.02,y,p.z+.11],[p.x+.10,y,p.z+.13],[p.x+.38,y,p.z+.13]],.016,STEEL,6,8)}
    // flare boxes behind the wheels and on the tail, warning sensors
    for(const[d,y]of[[18.4,2.0],[22.9,3.95]])onSkin(b,S,X(d),ang(d,y),b=>{b.box(0,.05,0,.62,.12,.40,.02,GRY2);for(let i=0;i<8;i++)for(let j=0;j<5;j++)b.box(-.24+i*.069,.111,-.145+j*.072,.050,.006,.052,.003,HOLE)});
    for(const[d,a,q]of[[1.35,2.0,1],[27.6,1.5,-1]])onSkin(b,S,X(d),a,b=>b.at(0,0,0,0,0,H).lathe([[-.02,.13],[.07,.12],[.13,.075],[.15,0]],18,DARK).pop());
    // jammer that blinds missiles: a ball in a fairing beside the ramp hinge
    onSkin(b,S,X(24.95),1.75,b=>{b.at(0,0,0,0,0,0,[1.7,1,1]).geo(new THREE.SphereGeometry(.19,18,10),GRY2).pop();b.at(-.10,.17,0,0,0,H).lathe([[0,.10],[.05,.095],[.10,.055],[.115,0]],18,GLASS).pop()});
    for(const d of[6.5,8.8,18.2,20.8])panel(b,f,[d,d+.75],[ang(d+.3,3.95),ang(d+.3,3.88)],IN(d),LIT,{h:.012,nu:3,nv:1,bevel:.006});
    // way up to the wing
    for(const d of[8.6,9.0,9.4,9.8])onSkin(b,S,X(d),.42,b=>b.tube([[-.10,0,0],[-.10,.055,0],[.10,.055,0],[.10,0,0]],.011,GRY2,5));
    for(let i=0;i<10;i++){const p=hull(3.0,.12+i*.07,.002);onSkin(b,S,X(3.0+i*.0),.12+i*.07,b=>b.post(0,0,0,.012,.008,STEEL,6,.002))}});
  for(const[h,s]of[[CREW,-1],[P30,-1],[P105,-1]])frame(b,h,s,.075,GRY2,.030);
  // the paratroop door on the right, and a hatch line on the left ahead of the guns
  {const h=box(16.76,17.66,1.18,2.95),I=IN(17.2);panel(b,f,[h.d0,h.d1],[h.a0,h.a1],I,GRY,{h:.014,nu:4,nv:8});frame(b,h,1,.05,GRY2,.022);onSkin(b,S,X(17.5),ang(17.2,2.0),b=>b.box(0,.03,0,.06,.03,.22,.008,DARK));onSkin(b,S,X(17.2),ang(17.2,2.6),b=>b.at(0,.01,0,0,0,H).lathe([[-.02,.19],[.014,.185],[.018,.15],[.006,.145]],22,GRY2).lathe([[.006,.146],[.014,0]],22,GLASS).pop())}
  // spine: satellite dome, blade aerials, beacon, escape hatches
  {const y=S.at(X(8)).y,top=d=>S(X(d),0).y;const H1=rows([[6.4,4.8,4.86,4.7,.10],[6.7,4.8,5.03,4.7,.36],[7.4,4.8,5.17,4.7,.52],[8.4,4.8,5.17,4.7,.52],[9.3,4.8,5.03,4.7,.34],[9.8,4.8,4.86,4.7,.08]]);fuselage(b,H1,GRY2,{nx:12,na:20});
    const blade=(d,z,h,c,y0,k=1)=>b.loft([[X(d-c/2),y0,z-.022],[X(d-c/2),y0,z+.022],[X(d+c/2),y0,z+.014],[X(d+c/2),y0,z-.014]],[[X(d+c*.05),y0+k*h,z-.010],[X(d+c*.05),y0+k*h,z+.010],[X(d+c*.55),y0+k*h,z+.006],[X(d+c*.55),y0+k*h,z-.006]],.005,GRY2);
    blade(5.1,0,.36,.36,top(5.1)-.03);blade(5.9,.3,.26,.26,top(5.9)-.06);blade(18.9,-.25,.32,.32,4.80);blade(20.0,.35,.24,.26,4.78);blade(6.0,0,.30,.32,.70,-1);blade(8.9,.35,.28,.30,.70,-1);blade(8.9,-.35,.28,.30,.70,-1);blade(10.8,0,.34,.34,.70,-1);blade(16.2,0,.26,.28,.70,-1);
    upward(b,X(10.4),top(10.4)-.01,0,b=>b.lathe([[0,.09],[.03,.09],[.06,.07],[.11,.05],[.125,0]],16,RED,[GUNM,GUNM]));
    for(const d of[4.35])for(const s of[1])panel(b,f,[d-.38,d+.38],[-.17,.17],IN(d),GRY,{h:.018,nu:4,nv:4});}
  // small rods along the wing-body joint and long wire aerials to the fin
  sides(b,()=>{b.bar([X(6.0),hull(6,.30).y,hull(6,.30).z],[X(24.6),4.76+3.6,.05],.006,BLK,4)});
  // radome mounts for the camera balls
  upward(b,X(BALLS[0][0]),BALLS[0][1]+.34,BALLS[0][2],b=>b.lathe([[-.10,0],[-.10,.27],[-.05,.31],[.10,.34],[.35,.34]],30,GRY2));
  {const[d,y,z]=BALLS[1];b.loft([[X(d+.75),y+.62,z+.30],[X(d-.25),y+.62,z+.30],[X(d-.25),y+.16,z+.34],[X(d+.75),y+.16,z+.34]],[[X(d+.55),y+.50,z-.26],[X(d-.20),y+.50,z-.26],[X(d-.20),y+.26,z-.26],[X(d+.55),y+.26,z-.26]],.04,GRY2);upward(b,X(d),y+.28,z,b=>b.lathe([[-.02,0],[-.02,.27],[.10,.30],[.16,0]],28,GRY2))}
  // radar warning and data link pods, landing light under each side
  for(const s of[1,-1])onSkin(b,S,X(5.35),s*2.35,b=>b.at(0,0,0,0,0,H).lathe([[0,.17],[.03,.17],[.035,.14]],22,GRY2).lathe([[.02,.14],[.03,0]],20,WHT).pop())}

// ---------- camera balls: [d, y, z] of the middle, drawn looking straight ahead at the first one
const BALLS=[[1.18,.86,0],[9.0,.98,-2.18]],BR=.30;
function ball(b){const[d,y,z]=BALLS[0],R=BR,cut=.225;b.at(X(d),y,z);b.lathe([[-R,0],...steps(-H,Math.asin(cut/R),16).slice(1).map(t=>[R*sin(t),R*cos(t)]),[cut,0]],36,GRY);
  const o=(k,dx)=>[[-1,-.5],[-.55,-1],[.55,-1],[1,-.5],[1,.5],[.55,1],[-.55,1],[-1,.5]].map(([a,e])=>[dx,e*.115*k-.035,a*.15*k]);b.loft(o(1.1,cut-.02),o(1.04,cut+.025),.008,GUNM);b.loft(o(.95,cut),o(.88,cut+.030),.002,GLASS);for(const k of[-.08,.08])b.at(cut-.03,.135,k).lathe([[0,.045],[.065,.045],[.07,.037],[.058,.034]],18,GUNM).lathe([[.058,.034],[.062,0]],16,OPT).pop();
  for(const s of[1,-1])across(b,0,0,s>0?R-.02:-R-.03,b=>b.cyl(0,.05,.11,GUNM,20,.008));b.pop()}

// ---------- inside. The wall is the skin moved in, with the thickness shown round each opening
const FLOOR=1.03,WALL=.10,inwardS=(x,a,o=0)=>S(x,a,-WALL-o);
function liner(b,d0,d1,mat){
  const xs=steps(d0,d1,Math.round((d1-d0)/.9),...HOLES.flatMap(h=>[h.d0,h.d1]),RAMP.d1,...MWELL.d),as=[...new Set([...steps(-PI,PI,20),...HOLES.flatMap(h=>[h.a0,h.a1,-h.a0,-h.a1]),RAMP.a0,-RAMP.a0,...WA,...WA.map(a=>-a)])].sort((p,q)=>p-q);
  const P=xs.map(d=>as.map(a=>inwardS(X(d),a))),N=xs.map(d=>as.map(a=>S.normal(X(d),a).negate()));
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<as.length-1;j++){const d=(xs[i]+xs[i+1])/2,a=(as[j]+as[j+1])/2;if(inHole(d,a)||inSide(d,a))continue;b.fan([P[i][j],P[i][j+1],P[i+1][j+1],P[i+1][j]],[N[i][j],N[i][j+1],N[i+1][j+1],N[i+1][j]],mat(d),0)}
}
function reveal(b,h,s,mat){const n=4,R=[];for(let i=0;i<n;i++)R.push([mix(h.d0,h.d1,i/n),h.a0]);for(let i=0;i<n;i++)R.push([h.d1,mix(h.a0,h.a1,i/n)]);for(let i=0;i<n;i++)R.push([mix(h.d1,h.d0,i/n),h.a1]);for(let i=0;i<n;i++)R.push([h.d0,mix(h.a1,h.a0,i/n)]);
  const c=hull((h.d0+h.d1)/2,s*(h.a0+h.a1)/2);R.forEach(([d,a],i)=>{const[D,A]=R[(i+1)%R.length],q=[hull(d,s*a),hull(D,s*A),hull(D,s*A,-WALL),hull(d,s*a,-WALL)],u=q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize();if(u.dot(c.clone().sub(q[0]))<0){q.reverse();u.negate()}b.fan(q,[u,u,u,u],mat,1)})}
function inside(b){
  liner(b,1.95,5.30,()=>GRY2);liner(b,5.30,24.6,()=>GRY);for(const h of PANES)for(const s of[1,-1])reveal(b,h,s,DARK);for(const h of[CREW,P30,P105])reveal(b,h,-1,DARK);
  // bulkheads: behind the pilots, at the front of the cockpit and at the end of the tail
  const disc=(d,m,face)=>sheet(b,(t,a)=>{const p=inwardS(X(d),a),c=V(X(d),S.at(X(d)).y,0);return c.lerp(p,t)},[0,1],steps(-PI,PI,28),m,{toward:face});disc(1.96,BLK,[X(3),2.6,0]);disc(24.58,LIT,[X(20),3.4,0]);
  disc(5.28,GRY2,[X(4),2.7,0]);disc(5.34,LIT,[X(9),2.7,0]);b.box(X(5.36),2.05,.55,.03,1.95,.95,.012,GRY2);b.box(X(5.38),2.0,.20,.03,.05,.16,.006,STEEL);
  // edge of the ramp opening, from the skin to the inner wall
  {const a0=RAMP.a0,strip=(u,v,f,c)=>sheet(b,f,u,v,GRY2,{toward:c}),c=[X(21),2.0,0];for(const s of[1,-1])strip(steps(RAMP.d0,RAMP.d1,12),[0,1],(d,t)=>hull(d,s*a0,-WALL*t),c);strip(steps(a0,2*PI-a0,12),[0,1],(a,t)=>hull(RAMP.d1,a,-WALL*t),c)}
  // cargo floor, rails, tie-down rings
  b.box(X(11.6),FLOOR-.03,0,12.6,.06,3.04,.01,DARK);b.box(X(17.93),FLOOR-.12,0,.05,.22,2.9,.01,GRY2);for(const s of[1,-1]){b.box(X(12.2),FLOOR+.02,s*1.30,10.6,.05,.09,.01,GRY2);for(let i=0;i<10;i++)upward(b,X(8.6+i*.95),FLOOR,s*.55,b=>b.lathe([[0,.06],[.012,.055],[.014,0]],8,STEEL))}
  // the wheel wells stand out into the hold
  for(const s of[1,-1])b.box(X(13.6),1.62,s*1.70,3.36,1.44,.30,.03,LIT);
  // ribs, pipes, lights
  for(let d=6.0;d<24;d+=1.25){if(d>11.8&&d<15.4)continue;for(const s of[1,-1]){const a1=d>RAMP.d0-.2?RAMP.a0-.06:2.25;if(s<0&&HOLES.some(h=>h.side<0&&d>h.d0-.1&&d<h.d1+.1)){panel(b,(x,a)=>inwardS(X(x),a),[d,d+.07],[0,-ang(d,2.75)],[X(d),30,0],LIT,{h:.0,back:-.07,nu:1,nv:5});continue}const f=(x,t)=>inwardS(X(x),s*t);sheet(b,(x,t)=>f(x,t).lerp(V(X(x),S.at(X(d)).y,0),.03),[d,d+.07],steps(0,a1,6),GRY2,{toward:IN(d)});for(const x of[d,d+.07])sheet(b,(t,k)=>f(x,t).lerp(V(X(x),S.at(X(d)).y,0),.03*k),steps(0,a1,6),[0,1],GRY2,{toward:[X(x)+(x>d?-9:9),3,0]})}}
  for(const s of[1,-1]){b.tube([[X(5.6),3.95,s*1.05],[X(11.6),3.95,s*1.05]],.03,DARK,6,4);b.tube([[X(17.0),3.95,s*1.05],[X(23.5),4.2,s*.72]],.03,DARK,6,4);for(const d of[7,9.4,17.6,20.2])b.box(X(d),4.42,s*.45,.5,.05,.12,.012,WHT)}
  // battle desk: two seats and a row of screens facing the right wall
  b.box(X(9.6),1.75,.95,2.0,.08,.75,.02,GRY2);b.box(X(9.6),2.25,1.38,2.0,1.35,.42,.03,GRY2);for(let i=0;i<4;i++)for(let j=0;j<2;j++)b.box(X(8.87+i*.49),1.98+j*.42,1.16,.40,.32,.025,.008,j?BLK:GLASS);b.box(X(9.6),1.40,1.2,1.9,.66,.35,.02,DARK);for(const d of[9.1,10.1]){b.box(X(d),1.50,.25,.48,.10,.48,.03,OLV);b.box(X(d),1.85,.03,.46,.70,.09,.03,OLV);b.post(X(d),FLOOR,.25,.05,.44,STEEL,10)}
  // 105 mm shells in racks on the right wall, across from the gun
  b.box(X(16.6),1.72,1.62,1.55,1.30,.12,.02,GRY2);for(let i=0;i<6;i++)for(let j=0;j<5;j++)across(b,X(15.95+i*.26),1.22+j*.25,.98,b=>b.lathe([[0,0],[0,.060],[.02,.060],[.36,.058],[.37,.0525],[.55,.050],[.66,.028],[.70,0]],8,BRASS,[BRASS,BRASS,BRASS,GUNM,OLV,OLV,GUNM]));for(let j=0;j<6;j++)for(const z of[1.05,1.32])b.box(X(16.6),1.12+j*.25,z,1.60,.022,.04,.004,STEEL);
  // 30 mm ammunition box and its feed chute
  b.box(X(8.15),1.45,-1.20,.85,.80,.60,.03,GRY2);b.tube([[X(7.9),1.88,-1.15],[X(7.6),2.16,-1.08],[X(7.28),2.10,-1.12]],.065,STEEL,8,10);
  cockpit(b)}
const EYE=[3.55,3.80,-.56],CF=2.46;
function cockpit(b){
  b.box(X(3.75),CF-.03,0,3.2,.06,3.3,.01,DARK);
  // glare shield, main panel with five screens
  b.loft([[X(2.76),3.55,-1.12],[X(2.76),3.55,1.12],[X(2.36),3.53,.84],[X(2.36),3.53,-.84]],[[X(2.74),3.615,-1.10],[X(2.74),3.615,1.10],[X(2.38),3.575,.82],[X(2.38),3.575,-.82]],.018,DARK);
  b.loft([[X(2.68),3.56,-1.14],[X(2.68),3.56,1.14],[X(2.76),2.78,1.14],[X(2.76),2.78,-1.14]],[[X(2.56),3.56,-1.10],[X(2.56),3.56,1.10],[X(2.60),2.78,1.10],[X(2.60),2.78,-1.10]],.012,GRY);
  for(const z of[-.94,-.56,-.18,.18,.56,.94]){b.at(X(2.725),3.385,z,0,0,-.10);b.box(-.01,0,0,.03,.285,.325,.010,BLK);b.box(-.026,0,0,.006,.215,.255,.002,GLASS);for(const k of[-.12,-.07,-.02,.03,.08,.125]){b.box(-.027,-.124,k,.012,.016,.030,.002,LIT);b.box(-.027,.126,k,.012,.014,.030,.002,GRY)}
    // lines on the screens: level line, scales, a compass arc
    const L=(y,k,h,w,m=WHT)=>b.box(-.0305,y,k,.001,h,w,.0003,m);if(abs(z)>.3){L(.01,0,.004,.17);L(-.035,0,.004,.07);L(.05,0,.004,.07);L(0,-.105,.17,.005);L(0,.105,.17,.005);for(let i=0;i<5;i++){L(-.07+i*.035,-.098,.003,.014);L(-.07+i*.035,.098,.003,.014)}L(.01,0,.012,.04,BRASS)}
    else{for(let i=0;i<4;i++){L(-.02,-.09+i*.06,.11,.007,GRY);L(-.05+i*.018,-.09+i*.06,.012,.030);L(.075,-.09+i*.06,.012,.030,BRASS)}}b.pop()}
  // row of knobs under the glare shield, engine lights
  b.box(X(2.70),3.655,0,.12,.09,.66,.014,BLK);for(let i=0;i<7;i++)b.at(X(2.765),3.655,-.27+i*.09,0,PI,0).cyl(0,.020,.022,LIT,12,.004).pop();
  for(let i=0;i<14;i++)b.at(X(2.76),3.08+.09*(i%2),-1.0+i*.155,0,PI,0).cyl(0,.03,.030,i%3?BLK:LIT,12,.004).pop();
  for(const z of[-.56,.56]){ // head-up display: a frame for the glass on two arms, over its projector
    b.box(X(2.62),3.645,z,.22,.08,.26,.016,DARK);b.box(X(2.60),3.688,z,.12,.010,.17,.003,GLASS);for(const s of[1,-1]){beam(b,[X(2.62),3.67,z+s*.125],[X(2.53),3.90,z+s*.135],.014,.022,GRY2,[0,0,1],.003)}beam(b,[X(2.53),3.90,z-.142],[X(2.53),3.90,z+.142],.012,.016,GRY2,[0,1,0],.003);b.bar([X(2.62),3.70,z-.125],[X(2.62),3.70,z+.125],.008,GRY2,6);b.box(X(2.735),3.645,z,.01,.035,.20,.003,BLK);for(const k of[-.07,0,.07])b.at(X(2.742),3.645,z+k,0,PI,0).cyl(0,.014,.014,LIT,10,.003).pop();
    // control wheel on its column
    b.tube([[X(2.86),CF,z],[X(2.98),2.90,z],[X(2.95),3.12,z]],.028,BLK,8,10);b.at(X(2.99),3.17,z,0,0,.15);b.box(0,0,0,.08,.085,.17,.018,BLK);for(const s of[1,-1]){b.tube([[0,0,s*.06],[-.01,.01,s*.16],[-.02,.08,s*.195],[-.03,.18,s*.19]],.017,BLK,8,10);b.box(-.035,.19,s*.19,.036,.055,.038,.010,DARK);b.box(-.056,.20,s*.19,.008,.018,.018,.002,RED)}b.box(-.042,0,0,.006,.045,.09,.002,LIT);b.pop();
    for(const k of[-.12,.12])b.at(X(2.80),2.62,z+k,0,0,-.4).box(0,0,0,.03,.17,.10,.008,STEEL).pop();seat(b,X(3.80),z)}
  // centre console with the four power levers, overhead panel
  b.loft([[X(2.72),CF,-.20],[X(2.72),CF,.20],[X(3.95),CF,.20],[X(3.95),CF,-.20]],[[X(2.76),3.08,-.20],[X(2.76),3.08,.20],[X(3.95),2.92,.20],[X(3.95),2.92,-.20]],.014,GRY2);
  for(let i=0;i<4;i++){const z=-.105+i*.07;b.bar([X(3.02),3.03,z],[X(2.97),3.21,z],.009,STEEL,6);b.box(X(2.97),3.22,z,.045,.035,.050,.010,i%3?WHT:BLK)}for(let i=0;i<6;i++)for(const z of[-.10,.10]){const d=3.16+i*.11;b.box(X(d),3.085-(d-2.76)*.134,z,.085,.03,.15,.004,BLK);b.box(X(d),3.105-(d-2.76)*.134,z,.02,.012,.02,.003,WHT)}
  b.at(X(3.15),4.17,0,0,0,-.34);b.box(0,0,0,.85,.07,.62,.014,DARK);for(let i=0;i<8;i++)for(let j=0;j<6;j++)b.box(-.35+i*.10,-.042,-.24+j*.096,.035,.028,.03,.004,(i+j)%3?BLK:STEEL);b.pop();
  // middle post of the windshield, padded grab bars, compass
  b.box(X(2.66),4.02,0,.07,.09,.08,.014,BLK);for(const s of[1,-1])b.tube([[X(2.95),4.06,s*.95],[X(2.95),4.00,s*.93],[X(3.25),4.10,s*.93],[X(3.25),4.18,s*.95]],.014,BLK,6);
  for(const s of[1,-1]){b.box(X(3.35),2.95,s*1.45,1.1,.12,.32,.02,GRY2);for(let i=0;i<5;i++)b.box(X(3.0+i*.2),3.02,s*1.42,.09,.02,.14,.005,BLK)}
  seat(b,X(4.75),0)}
function seat(b,x,z){b.at(x,CF,z);for(const s of[-.19,.19])b.box(.02,.06,s,.6,.06,.04,.008,STEEL);b.box(0,.24,0,.40,.28,.30,.02,DARK);b.box(.03,.43,0,.50,.11,.48,.03,OLV);b.at(-.25,.80,0,0,0,.14).box(0,0,0,.10,.80,.46,.03,OLV).box(-.06,.0,0,.03,.86,.54,.012,DARK).box(.01,.48,0,.09,.20,.28,.03,OLV).pop();for(const s of[1,-1]){b.box(-.02,.66,s*.29,.36,.045,.06,.012,BLK);b.tube([[-.26,1.18,s*.09],[-.17,.95,s*.10],[-.14,.66,s*.09],[.02,.50,s*.04]],.014,STRAP,5,8)}b.pop()}
function glazing(b){for(const h of PANES)for(const s of[1,-1])panel(b,(d,a)=>hull(d,a),[h.d0,h.d1],[s*h.a0,s*h.a1],IN((h.d0+h.d1)/2),GLASS,{h:.003,back:.02,nu:6,nv:6,bevel:.006})}

// ---------- propeller, one mesh. Seen from behind it turns clockwise, so the blade at the top moves right (+z) and its thick edge leads
const PR=2.055;
function prop(b){const x=X(PX),y=EY(EZ[0]);b.at(x,y,0);
  b.lathe([[.86,0],[.85,.05],[.80,.12],[.66,.225],[.46,.325],[.24,.40],[.02,.44],[-.16,.455],[-.20,.445],[-.20,0]].reverse(),40,GRY2);b.lathe([[-.10,.4575],[-.08,.4575]].reverse(),40,DARK);
  for(let i=0;i<6;i++){b.at(0,0,0,i*PI/3,0,0);
    b.at(0,.38,0,0,0,H).lathe([[0,.13],[.09,.115],[.11,.10],[.11,0]],16,GUNM).pop();
    const R=[[.44,.17,.150,0],[.56,.19,.100,0],[.75,.27,.070,.01],[1.0,.36,.050,.035],[1.3,.415,.036,.045],[1.6,.405,.027,.02],[1.82,.34,.020,-.04],[1.96,.25,.014,-.10],[2.03,.15,.010,-.15],[PR,.06,.006,-.18]],
      f=s=>(r,c)=>{let k=0;while(k<R.length-2&&r>R[k+1][0])k++;const t=(r-R[k][0])/(R[k+1][0]-R[k][0]),[ch,tk,sw]=[1,2,3].map(q=>mix(R[k][q],R[k+1][q],t)),B=Math.atan(1.02/r),e=ch*(.42-c)+sw,n=s*max(.0015,th(c)*tk/2);return V(sin(B)*e+cos(B)*n,r,cos(B)*e-sin(B)*n)};
    slab(b,f(1),f(-1),R.map(r=>r[0]),[0,.02,.08,.2,.4,.65,.85,1],(r,c)=>c<.05&&r>.7?STEEL:BLADE,{rim:BLADE});b.pop()}
  b.pop()}

// ---------- control surfaces, each drawn in place
const surf=(S,[h0,h1],hinge,n,tabs=[])=>b=>{foil(b,S,steps(h0,h1,n),hinge,S.te,GRY,{round:1,vs:[0,.012,.035,.06,.12,.3,.6,1]});for(const q of[1,-1]){const f=onFoil(S,q),m=(h0+h1)/2,I=S.place(m,mix(hinge(m),S.te(m),.5),0).toArray();for(let i=1;i<n;i++){const h=mix(h0,h1,i/n);seam(b,f,[[h,hinge(h)+.12],[h,S.te(h)-.03]],I,LINE,{w:.014,h:.005,step:.5})}studs(b,f,[h0+.1,hinge(h0+.1)+.16],[h1-.1,hinge(h1-.1)+.16],Math.round((h1-h0)*5),I);
  for(const[a,e]of tabs){const t=h=>mix(hinge(h),S.te(h),.62);seam(b,f,[[a,S.te(a)-.02],[a,t(a)],[e,t(e)],[e,S.te(e)-.02]],I,HOLE,{w:.018,h:.005,step:.6});if(q>0)for(const h of[mix(a,e,.3),mix(a,e,.7)]){const p=f(h,t(h));b.at(p.x,p.y,p.z).box(.0,0,0,.18,.05,.05,.008,GRY2).pop()}}}};

// ---------- landing gear
const WR=.71,WT=.50,MX=[12.86,14.34],MZ=2.18,NG={p:[X(3.92),1.42,0],y:.495,r:.495,z:.215};
function mainLeg(b){for(const d of MX){const x=X(d),z=MWELL.z[0]+.03;
    b.bar([x,WR-.02,z],[x,1.55,z],.055,STEEL,14);b.bar([x,1.20,z],[x,2.02,z],.078,GUNM,16);b.box(x,WR,z,.20,.24,.12,.03,GUNM);across(b,x,WR,z-.03,b=>{b.cyl(0,.52,.05,STEEL,14);b.lathe([[.08,0],[.08,.20],[.10,.22],[.24,.22],[.26,.20],[.26,0]],22,GUNM)});
    b.tube([[x+.08,WR+.1,z],[x+.14,1.2,z+.02],[x+.10,1.7,z]],.012,RUB,5,8);b.box(x,1.98,z+.02,.24,.10,.10,.02,DARK)}
  beam(b,[X(MX[0]),1.12,MWELL.z[0]+.05],[X(MX[1]),1.12,MWELL.z[0]+.05],.05,.12,GUNM);beam(b,[X(MX[0]-.0),1.9,MWELL.z[0]+.05],[X(13.6),1.15,MWELL.z[0]+.05],.05,.07,GUNM);beam(b,[X(MX[1]),1.9,MWELL.z[0]+.05],[X(13.6),1.15,MWELL.z[0]+.05],.05,.07,GUNM)}
function noseLeg(b){const[x,y]=NG.p,w=NG.y;across(b,x,y,-.42,b=>b.cyl(0,.84,.055,GUNM,16));b.bar([x,y+.03,0],[x,.92,0],.075,DARK,18);b.bar([x,.95,0],[x,w,0],.052,STEEL,16);b.at(x,.94,0,0,0,H).cyl(-.05,.05,.092,GUNM,18,.01).pop();b.box(x,w,0,.14,.15,.13,.025,GUNM);across(b,x,w,-.34,b=>b.cyl(0,.68,.035,STEEL,14));
  const m=[x-.24,.74,0];beam(b,[x-.06,.92,0],m,.09,.030,STEEL,[1,0,0]);beam(b,m,[x-.05,.55,0],.09,.030,STEEL,[1,0,0]);for(const s of[1,-1]){beam(b,[x-.02,.98,s*.06],[x-.02,y-.02,s*.36],.05,.05,GUNM);b.at(x+.12,1.12,s*.13).lathe([[-.07,.03],[-.04,.075],[.03,.085],[.045,.085],[.043,.072]],18,GUNM).lathe([[.036,.072],[.044,0]],16,WHT).pop()}b.box(x+.05,1.12,0,.05,.06,.26,.008,GUNM);b.tube([[x+.04,1.4,.05],[x+.13,1.0,.03],[x+.10,.7,.05],[x+.05,.55,.05]],.011,RUB,5,10)}
function wheel(b){const x=X(MX[0]),r=WR,h=WT/2;b.at(x,r,MZ,0,-H,0);b.lathe([[-h*.60,r*.52],[-h*.92,r*.60],[-h,r*.76],[-h*.88,r*.90],[-h*.62,r*.975],[-h*.38,r*.995],[-h*.35,r*.97],[-h*.29,r*.97],[-h*.26,r],[h*.26,r],[h*.29,r*.97],[h*.35,r*.97],[h*.38,r*.995],[h*.62,r*.975],[h*.88,r*.90],[h,r*.76],[h*.92,r*.60],[h*.60,r*.52]],40,RUB);
  for(const s of[1,-1])b.lathe([[h*.16*s,0],[h*.20*s,r*.32],[h*.52*s,r*.45],[h*.72*s,r*.48],[h*.74*s,r*.545],[0,r*.545]][s>0?'reverse':'slice'](),32,pale);b.lathe([[-h*.55,0],[-h*.55,r*.14],[-h*.5,r*.17],[h*.62,r*.17],[h*.70,r*.14],[h*.72,0]].reverse(),20,GUNM);
  for(const s of[1,-1])for(let i=0;i<8;i++){const a=i/8*2*PI;b.at(h*.21*s,cos(a)*r*.25,sin(a)*r*.25).lathe(s>0?[[.012,r*.05],[.013,0]].reverse():[[-.013,0],[-.012,r*.05]].reverse(),8,HOLE).pop();b.at(s>0?h*.42:-h*.42-.02,cos(a+.39)*r*.39,sin(a+.39)*r*.39).cyl(0,.02,r*.03,STEEL,6,.003).pop()}b.pop()}
// one door shape for all four main wheel doors, flat like the belly of the bulge: [hinge line on the outside, reaching in]
const DW=(MWELL.z[1]-MWELL.z[0])/2-.006;
function mainDoor(b){const[a,e]=MWELL.d,z=MWELL.z[1];b.box(X((a+e)/2),MWELL.y+.012,z-DW/2-.004,e-a-.016,.028,DW-.004,.008,GRY);for(let i=0;i<6;i++)b.box(X(a+.25+i*.532),MWELL.y+.045,z-DW/2,.05,.04,DW*.8,.008,LIT);b.box(X((a+e)/2),MWELL.y+.045,z-DW+.03,e-a-.1,.03,.04,.006,LIT);for(let i=0;i<4;i++)across(b,X(a+.4+i*.79),MWELL.y+.045,z-.10,b=>b.cyl(0,.08,.02,STEEL,8,.004));studs(b,(d,q)=>V(X(d),MWELL.y-.002,q),[a+.1,z-.05],[e-.1,z-.05],16,[X(13.6),5,z])}
function noseDoor(b){const[a,e]=NW.d,at=(d,z)=>{let lo=2.2,hi=PI;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(hull(d,m).z>z)lo=m;else hi=m}return hull(d,hi)},f=o=>(d,z)=>at(d,z).add(V(0,o,0));slab(b,f(.028),f(.0),steps(a+.008,e-.008,8),steps(.006,NW.half-.004,4),pale,{under:GRY,rim:LIT});for(const d of[2.7,3.3,3.9])beam(b,at(d,.05).add(V(0,.045,0)).toArray(),at(d,.42).add(V(0,.045,0)).toArray(),.05,.035,LIT)}
// folding main wheels: they swing round a point far ahead, so they rise as if on a lift
const LIFT={p:[X(13.6)+20,1.13,MZ],a:-2.42};

// ---------- doors at the back and the crew door, drawn shut
function ramp(b){const f=(d,a)=>hull(d,a),A=RAMP.a0+.012,E=2*PI-A,I=IN(19.5);panel(b,f,[RAMP.d0+.02,RAMP.mid-.01],[A,E],I,GRY,{h:.0,back:.05,nu:8,nv:12,bevel:.016,liner:GRY2});for(const d of[18.7,19.5,20.3])seam(b,f,steps(A+.04,E-.04,8).map(a=>[d,a]),I,LINE,{w:.02,step:1});for(const k of[-.35,.35])studs(b,f,[18,PI+k],[21,PI+k],16,I);
  // deck on top, grit strips, side beams, toe plates
  const y=d=>hull(d,PI).y+.11,q=(d,z)=>[X(d),y(d),z],sl=Math.atan2(y(21)-y(18.1),2.9);b.at(X(19.53),y(19.53)+.03,0,0,0,-sl);b.box(0,0,0,3.35,.06,2.72,.012,DARK);for(const s of[1,-1]){b.box(0,.07,s*1.34,3.3,.11,.07,.014,GRY2);b.box(0,.036,s*.75,3.2,.014,.28,.004,PAN)}for(let i=0;i<14;i++)b.box(-1.5+i*.23,.036,0,.03,.016,.62,.004,GRY2);for(const z of[-.95,0,.95])b.at(-1.66,.02,z).box(-.05,0,0,.18,.04,.84,.008,STEEL).pop();b.pop();
  for(const z of[-1.1,-.4,.4,1.1])across(b,X(RAMP.d0+.01),FLOOR-.10,z-.12,b=>b.cyl(0,.24,.05,STEEL,12,.006))}
function upper(b){const f=(d,a)=>hull(d,a),A=RAMP.a0+.012,E=2*PI-A,I=IN(22.7);panel(b,f,[RAMP.mid+.01,RAMP.d1-.02],[A,E],I,GRY,{h:.0,back:.06,nu:8,nv:12,bevel:.016,liner:LIT});for(const d of[21.9,22.7,23.5])seam(b,f,steps(A+.04,E-.04,8).map(a=>[d,a]),I,LINE,{w:.02,step:1});for(const k of[-.35,.35])studs(b,f,[21.3,PI+k],[24.1,PI+k],14,I);{const y=hull(RAMP.mid,PI).y;b.at(X(RAMP.mid),y+.075,0,0,0,-.42).box(0,0,0,.30,.02,2.5,.004,GRY2).pop()}for(const d of[21.5,22.3,23.1,23.8]){const y=hull(d,PI).y+.09,z=hull(d,A).z*.92;beam(b,[X(d),y,-z],[X(d),y,z],.06,.09,GRY2)}}
function crewDoor(b){const f=(d,a)=>hull(d,-a),h=CREW,I=IN(4.86),g=.012;panel(b,f,[h.d0+g,h.d1-g],[h.a0+g*.5,h.a1-g*.5],I,GRY,{h:.002,back:.06,nu:4,nv:10,liner:LIT});onSkin(b,S,X(4.62),-ang(4.86,2.0),b=>b.box(0,.02,0,.16,.03,.05,.008,DARK));
  // steps on the inner face, and the cable rails
  for(let i=0;i<5;i++){const y=1.38+i*.32,p=hull(4.86,-ang(4.86,y),-.13);b.box(p.x,y,p.z,.72,.045,.17,.010,DARK)}for(const s of[1,-1])b.tube(span(6,(i,t)=>{const p=hull(4.86,-ang(4.86,1.2+t*1.6),-.10);return[p.x+s*.38,p.y,p.z]}),.018,STEEL,6,10)}

// ---------- guns, drawn along +x and turned to the left. The mount turns, the gun tips in it
const G30=[X(7.05),1.98,-1.50],G105=[X(17.22),2.00,-1.42],left=(b,p,f)=>{b.at(...p,0,H,0);f(b);b.pop()};
function mount30(b){left(b,G30,b=>{for(const s of[1,-1]){b.loft([[-.30,-.93,s*.16],[.22,-.93,s*.16],[.22,-.93,s*.22],[-.30,-.93,s*.22]],[[-.10,.08,s*.16],[.10,.08,s*.16],[.10,.08,s*.21],[-.10,.08,s*.21]],.012,GRY2);b.at(0,0,s*.16,0,-s*H,0).cyl(0,.09,.065,STEEL,16,.008).pop()}upward(b,-.04,-.95,0,b=>b.cyl(0,.07,.38,DARK,26,.012));b.box(-.04,-.80,0,.44,.14,.42,.02,DARK)})}
function gun30(b){left(b,G30,b=>{b.box(-.34,.02,0,.95,.21,.21,.025,GUNM);b.box(-.40,.14,0,.60,.07,.17,.014,DARK);b.box(-.18,-.02,-.02,.30,.27,.27,.02,STEEL);b.box(-.86,.02,0,.10,.16,.16,.02,DARK);b.at(.12,.02,0).lathe([[0,.085],[.10,.085],[.12,.070],[.55,.070],[.57,.052],[.75,.046],[2.05,.036],[2.06,.058],[2.09,.062],[2.32,.062],[2.34,.052],[2.34,.018],[2.26,.018],[2.26,0]],20,GUNM,[STEEL,,,,,,,,,,HOLE,HOLE,HOLE]).pop();
  for(const x of[2.24,2.30,2.36])for(const s of[1,-1])b.box(x+.02,.02,s*.060,.030,.05,.014,.003,HOLE);
  // plate that fills the port round the barrel
  b.box(.42,.0,0,.030,.86,.94,.012,GRY2);for(const y of[-.36,.36])for(const z of[-.38,0,.38])b.at(.435,y,z).cyl(0,.014,.016,STEEL,6,.003).pop()})}
function mount105(b){left(b,G105,b=>{for(const s of[1,-1]){b.loft([[-.55,-.95,s*.24],[.42,-.95,s*.24],[.42,-.95,s*.33],[-.55,-.95,s*.33]],[[-.15,.10,s*.24],[.15,.10,s*.24],[.15,.10,s*.31],[-.15,.10,s*.31]],.016,GRY2);b.at(0,0,s*.23,0,-s*H,0).cyl(0,.13,.095,STEEL,18,.010).pop()}upward(b,-.05,-.97,0,b=>b.cyl(0,.08,.52,DARK,30,.014));b.box(-.05,-.80,0,.80,.16,.62,.025,DARK);b.box(-.55,-.35,.38,.30,.40,.14,.02,GRY2)})}
function gun105(b){left(b,G105,b=>{b.box(-.50,.04,0,.46,.34,.34,.035,GUNM);b.box(-.76,.04,0,.08,.26,.28,.02,STEEL);b.at(-.81,.04,0).lathe([[0,0],[0,.06],[.02,.062]],16,HOLE).pop();b.box(-.55,.04,.24,.12,.07,.16,.014,STEEL);b.bar([-.55,.06,.30],[-.70,.22,.33],.014,STEEL,7);
  b.box(-.02,-.15,0,1.30,.12,.34,.02,GRY2);for(const s of[1,-1])b.at(-.55,.23,s*.10).cyl(0,1.32,.062,GUNM,16,.01).pop();b.box(.22,.10,0,.10,.42,.40,.02,GRY2);
  b.at(-.28,.04,0).lathe([[0,.15],[.42,.145],[.46,.118],[1.0,.110],[1.05,.095],[2.86,.076],[2.88,.082],[2.96,.082],[2.98,.074],[2.98,.0525],[2.72,.0525],[2.72,0]],26,GUNM,[,,,,,STEEL,,,HOLE,HOLE,HOLE]).pop();
  b.box(.50,.02,0,.035,1.16,.94,.014,GRY2);for(const y of[-.48,.52])for(const z of[-.38,0,.38])b.at(.518,y,z).cyl(0,.016,.020,STEEL,6,.003).pop();
  // empty cases go into a basket behind the breech
  b.box(-1.20,-.62,0,.55,.05,.52,.01,STEEL)})}

export function build(){
  const mat=skinMat(meta,Object.values(PAINT.usaJet)),root=new THREE.Group(),geo=f=>{const b=new Builder();f(b);return b.geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},moving=[];
  const air=mesh(geo(b=>{body(b);wings(b);tail(b);details(b)}),'airframe'),cabin=mesh(geo(inside),'interior'),glass=mesh(geo(glazing),'glazing');root.add(air,cabin,glass);
  // a node on its hinge, holding a shape drawn in place. Its vertices stay at their true height. s: -1 for the mirror image. from: what the shape was drawn round, if not here
  const hang=(name,g,p,{s=1,scale=1,parent,base=[0,0,0],from=p}={})=>{const G=new THREE.Group(),m=mesh(g,name+'_mesh');G.name=name;G.position.set(p[0]-base[0],p[1]-base[1],s*p[2]-base[2]);m.scale.set(scale,scale,s*scale);m.position.set(-from[0]*scale,-from[1]*scale,-s*from[2]*scale);G.add(m);(parent||root).add(G);return G};
  const hinge=(node,ax,limits,moves)=>{const a=V(...ax).normalize();moving.push({node,name:node.name,axis:[a.x,a.y,a.z].map(v=>+v.toFixed(5)+0),limits,moves});return node};
  // right and left: the axis is turned over on the left, so the same angle does the same job on both sides
  const pair=(g,name,p,ax,limits,moves)=>[1,-1].map(s=>hinge(hang(name+(s>0?'_right':'_left'),g,p,{s}),s>0?ax:[-ax[0],-ax[1],ax[2]],limits,typeof moves==='function'?moves(s):moves));
  const line=(S,[h0,h1],hd)=>{const a=S.place(h0,hd(h0)+.10,0),e=S.place(h1,hd(h1)+.10,0);return[a.toArray(),e.sub(a).toArray()]},two=(lo,hi)=>[[-1,lo],[0,0],[1,hi]];
  {const[p,a]=line(WING,FLAP1,hW);pair(geo(surf(WING,FLAP1,hW,3)),'flap_inner',p,a,[0,35],{flaps:[[0,0],[1,35]]})}
  {const[p,a]=line(WING,FLAP2,hW);pair(geo(surf(WING,FLAP2,hW,5)),'flap_outer',p,a,[0,35],{flaps:[[0,0],[1,35]]})}
  {const[p,a]=line(WING,AIL,hW);pair(geo(surf(WING,AIL,hW,6,[[12.6,14.2]])),'aileron',p,a,[-25,20],s=>({roll:two(20*s,-20*s)}))}
  {const[p,a]=line(STAB,ELE,hS);pair(geo(surf(STAB,ELE,hS,6,[[1.4,4.0]])),'elevator',p,a,[-30,20],{pitch:two(18,-25)})}
  {const[p,a]=line(FIN,RUD,hF);hinge(hang('rudder',geo(surf(FIN,RUD,hF,6,[[1.0,3.0]])),p),a,[-28,28],{yaw:two(-24,24)})}
  // landing gear: four main wheels in two pairs, two nose wheels. Doors stay open while the wheels are down
  const t=[.05,.72],wg=geo(wheel),wp=[X(MX[0]),WR,MZ],lg=geo(mainLeg),dg=geo(mainDoor);
  for(const s of[1,-1]){const n=s>0?'_right':'_left',L=hinge(hang('main_gear'+n,lg,LIFT.p,{s}),[0,0,1],[LIFT.a,0],{gear:[[t[0],0],[t[1],LIFT.a]]}),base=[LIFT.p[0],LIFT.p[1],s*LIFT.p[2]];MX.forEach((d,i)=>hang(['main_wheel_front','main_wheel_rear'][i]+n,wg,[X(d),WR,MZ],{s,parent:L,base,from:wp}));
    // the outer door is drawn; the inner one is the same shape turned round
    const y=MWELL.y+.012,zo=MWELL.z[1],zi=MWELL.z[0];hinge(hang('main_door_outer'+n,dg,[X(13.6),y,zo],{s}),[s,0,0],[-132,0],{gear:[[0,-132],[t[1],-132],[1,0]]});
    const G=new THREE.Group(),m=mesh(dg,'main_door_inner'+n+'_mesh');G.name='main_door_inner'+n;G.position.set(X(13.6),y,s*zi);m.scale.z=-s;m.position.set(-X(13.6),-y,s*zo);G.add(m);root.add(G);hinge(G,[s,0,0],[0,90],{gear:[[0,90],[t[1],90],[1,0]]})}
  {const L=hinge(hang('nose_gear',geo(noseLeg),NG.p),[0,0,1],[0,92],{gear:[[t[0],0],[t[1],92]]});for(const s of[1,-1])hang('nose_wheel'+(s>0?'_right':'_left'),wg,[NG.p[0],NG.y,NG.z],{s,scale:NG.r/WR,parent:L,base:NG.p,from:wp});
    const y=1.0,hy=(()=>{let lo=2.2,hi=PI;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(hull(3.3,m).z>NW.half)lo=m;else hi=m}return hull(3.3,hi).y})(),a=V(X(2.4)-X(4.2),0,0);pair(geo(noseDoor),'nose_door',[X(3.3),hy,NW.half],[1,.03,0],[-100,0],{gear:[[0,-100],[t[1],-100],[1,0]]})}
  // ramp, the door above it, and the crew door with its steps
  hinge(hang('ramp',geo(ramp),[X(RAMP.d0+.01),FLOOR-.10,0]),[0,0,1],[0,34.2],{doors:[[0,0],[.35,0],[1,34.2]]});
  hinge(hang('cargo_door',geo(upper),[X(RAMP.d1),hull(RAMP.d1,PI).y+.05,0]),[0,0,1],[0,32],{doors:[[0,0],[.5,32]]});
  {const p=hull(4.86,-CREW.a1);hinge(hang('crew_door',geo(crewDoor),[p.x,p.y,p.z]),[1,0,0],[-112,0],{doors:[[0,0],[1,-112]]})}
  // guns: the mount turns on the floor, the gun tips on its pins
  const muzzles={};for(const[n,m,g,p,l]of[['30',mount30,gun30,G30,2.48],['105',mount105,gun105,G105,2.72]]){const M=hinge(hang(`gun_${n}_mount`,geo(m),p),[0,1,0],[-12,12],{yaw:two(10,-10)}),G=hinge(hang(`gun_${n}`,geo(g),p,{parent:M,base:p}),[1,0,0],[-32,6],{pitch:two(-28,5)}),z=new THREE.Object3D();z.name=`muzzle_${n}`;z.position.set(0,n==='30'?.02:.04,-l);z.rotation.y=H;G.add(z);muzzles[n]=z}
  // camera balls: one under the nose, one ahead of the left wheels
  const bg=geo(ball),bp=[X(BALLS[0][0]),BALLS[0][1],BALLS[0][2]];BALLS.forEach(([d,y,z],i)=>hinge(hang(['camera_nose','camera_side'][i],bg,[X(d),y,z],{from:bp}),[0,1,0],i?[0,110]:[-120,120],{yaw:i?[[-1,90],[0,0],[1,0]]:two(80,-80)}));
  // small bombs: hide each one as it is dropped. Odd numbers are on the right
  const sg=geo(bomb),b0=[X(BOMBS[0][0]),BY+BOMBS[0][1],BZ+BOMBS[0][2]];BOMBS.forEach(([d,y,z],i)=>[1,-1].forEach((s,j)=>hang(`bomb_${i*2+j+1}`,sg,[X(d),BY+y,BZ+z],{s,from:b0})));
  // four propellers, all turning the same way as on the real aircraft: clockwise seen from behind
  const pg=geo(prop),pf=[X(PX),EY(EZ[0]),0],rotors=[-EZ[1],-EZ[0],EZ[0],EZ[1]].map((z,i)=>{const n=hang(`propeller_${i+1}`,pg,[X(PX),EY(abs(z)),z],{from:pf}),rest=[.10,.45,.27,.70][i];n.rotation.x=rest;return{node:n,name:n.name,axis:'x',diameter:2*PR,speed:107,rest}});
  // worn dark markings, all on one flat shape
  const plane=new THREE.PlaneGeometry(1,1),text=t=>(g,w,h)=>{g.fillStyle=INK;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},
    star=(g,w,h)=>{g.fillStyle=INK;const c=w/2,k=h/2,r=h*.46;for(const s of[-1,1])for(const y of[-.30,.06])g.fillRect(s>0?c+r*1.02:c-r*1.02-w*.21,k+y*r,w*.21,r*.24);g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-H,q=i%2?r*.382:r;i?g.lineTo(c+cos(a)*q,k+sin(a)*q):g.moveTo(c+cos(a)*q,k+sin(a)*q)}g.fill()};
  const mark=(draw,w,h,p,n,t,seed,off=.014,px=256)=>{const m=decal(draw,w,h,px,seed);m.geometry=plane;m.scale.set(w,h,1);const z=n.clone().normalize(),x=t.clone().addScaledVector(z,-t.dot(z)).normalize();m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z));m.position.copy(p).addScaledVector(z,off);m.name='marking';root.add(m)};
  const face=(S,q,h,d)=>{const e=.10,f=onFoil(S,q),n=f(h+e,d).sub(f(h-e,d)).cross(f(h,d+e).sub(f(h,d-e))).normalize();if(n.dot(S.place(h,d,q).sub(S.place(h,d,0)))<0)n.negate();return[f(h,d),n]};
  for(const s of[1,-1]){const on=(d,y)=>[hull(d,s*ang(d,y)),S.normal(X(d),s*ang(d,y))],fwd=V(s,0,0);
    let[p,n]=face(FIN,s,4.0,26.05);mark(text('95731'),1.35,.42,p,n,fwd,11+s);[p,n]=face(FIN,s,5.45,26.6);mark(text('AF'),.62,.40,p,n,fwd,21+s);
    [p,n]=on(19.75,3.0);mark(star,1.15,.55,p,n,fwd,31+s,.022,512);[p,n]=on(6.95,3.35);mark(text('U.S. AIR FORCE'),2.3,.30,p,n,fwd,41+s,.014,1024)}
  {const[p,n]=face(WING,1,16.9,13.6);mark(star,1.75,.84,p.setZ(-p.z),n.setZ(-n.z),V(0,0,-1),51,.016,512)}
  {const p=hull(5.62,-ang(5.62,2.0));mark(text('EXIT'),.26,.09,p,S.normal(X(5.62),-ang(5.62,2.0)),V(-1,0,0),61)}
  // anchors: the left-hand pilot's head, and a point ahead of the nose
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(X(EYE[0]),EYE[1],EYE[2]);muzzle.position.set(X(-.25),2.10,0);root.add(eye,muzzle);
  setMoving(moving,{});return{root,skin:true,body:air,glazing:glass,rotors,moving,guns:muzzles,eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
