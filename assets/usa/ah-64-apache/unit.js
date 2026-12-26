// AH-64E Apache attack helicopter. x forward, y up, z right, metres. Drawn with the rotor mast at x = 0, then moved forward by SHIFT
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage,plate,wing} from '../../../core/airframe.js';

export const meta={
  id:'ah-64-apache',name:'AH-64E Apache',faction:'usa',kind:'aircraft',
  what:'Attack helicopter',place:60,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres: hull is the length without rotors, height is to the top of the radar dome (4.72 is to the tail fin),
  // overall is with both rotors turning, span is over the stub wings
  size:{hull:14.68,height:4.95,overall:17.73,span:5.23},
  contact:[3.2,.9],shelter:[0,0],dust:.08,view:{close:13.6,look:2.15,soft:2.2},
  gunLimits:[-60,11],turnLimit:86,   // the gun's lowest and highest angle, and how far it turns to each side
  sources:['https://aerospaceweb.org/aircraft/helicopter-m/ah64/','https://migflug.com/afterburner/aircraft/ah-64-apache/','https://www.globalsecurity.org/military/world/europe/wah-64d-specs.htm','https://www.boeing.com/defense/military-rotorcraft/ah-64-apache','https://apps.dtic.mil/sti/pdfs/ADA213030.pdf'],
  known:['Sources disagree on the length without rotors (14.68 to 15.06 m); 14.68 is used','The Stinger launchers on the wing tips are simplified; they follow a US Army flight test of two at each tip','The sensor turret on the nose does not turn yet','Rotor blades are rigid: they droop but do not flap or change pitch','Panel, sensor and antenna positions are approximate; only the overall sizes are published','Windows are dark glass from outside, so the crew seats only show in first person','Painted black so it stands out on the desert map; the real aircraft is dark green','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:TAN,dark:TAN2,panel:PANEL}=PAINT.usaAir,{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{PI,sin,cos,abs}=Math,H=PI/2,SHIFT=1.35;
const mirror=(b,s)=>b.push(new THREE.Matrix4().makeScale(1,1,s)),sides=(b,f)=>{for(const s of[1,-1]){mirror(b,s);f(s);b.pop()}};

// ---------- small tools
// square bar between two points, turned so one face looks along up
function beam(b,p,q,w,h,mat,up=[0,1,0],bev=.004){const P=V(...p),Q=V(...q),d=Q.clone().sub(P).normalize(),s=d.clone().cross(V(...up)).normalize().multiplyScalar(w/2),u=s.clone().cross(d).normalize().multiplyScalar(h/2),r=c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,e])=>c.clone().addScaledVector(s,a).addScaledVector(u,e).toArray());return b.loft(r(P),r(Q),bev,mat)}
// stand on a point of the skin with y pointing out of it and x running forward
function on(b,s,x,a,f,out=0){const p=s(x,a,out),y=s.normal(x,a),z=V(1,0,0).cross(y).normalize(),X=y.clone().cross(z);b.push(new THREE.Matrix4().makeBasis(X,y,z).setPosition(p));f(b);b.pop()}
const RV=[[-.002,.0085],[.0022,.0065],[.0030,0]],rivet=b=>b.at(0,0,0,0,0,H).lathe(RV,5,TAN2).pop();
const row=(b,s,x0,x1,a,n,out=0)=>{for(let i=0;i<n;i++)on(b,s,x0+(x1-x0)*(n>1?i/(n-1):0),a,rivet,out)},hoop=(b,s,x,a0,a1,n,out=0)=>{for(let i=0;i<n;i++)on(b,s,x,a0+(a1-a0)*i/(n-1),rivet,out)};
// access panel with fasteners round its edge
function hatch(b,s,xr,ar,o={}){const h=o.h??.009,g=.012*(ar[1]>ar[0]?1:-1)*1.6;plate(b,s,[xr[0]-.012,xr[1]+.012],[ar[0]-g,ar[1]+g],.003,DARK,{nx:o.nx||5,na:o.na||4,bevel:.002,base:0});plate(b,s,xr,ar,h,o.mat||TAN,{nx:o.nx||5,na:o.na||4,bevel:.010});if(o.rivets===0)return;const n=o.rivets||Math.max(3,Math.round((xr[1]-xr[0])/.11)),m=o.m||4,q=.022,k=(ar[1]-ar[0])*.07;
  for(const a of[ar[0]+k,ar[1]-k])row(b,s,xr[0]+q,xr[1]-q,a,n,h);for(const x of[xr[0]+q,xr[1]-q])hoop(b,s,x,ar[0]+k*1.8,ar[1]-k*1.8,m,h)}
// angle round the skin where it reaches height y on the right side
const angleAt=(s,x,y)=>{const o=s.at(x),d=y-o.y,k=d>=0?o.up:o.down,n=d>=0?o.n:o.nb,c=Math.min(1,abs(d)/k)**(n/2);return Math.acos(d>=0?c:-c)};

// ---------- the main shapes
const BODY=skin([ // tail to nose
  {x:-9.06,y:1.74,up:.17,down:.15,w:.10,n:2.6},{x:-8.5,y:1.76,up:.25,down:.26,w:.19,n:3},{x:-6.2,y:1.80,up:.29,down:.36,w:.29,n:3.4},{x:-4.2,y:1.82,up:.36,down:.50,w:.39,n:3.6},{x:-3.0,y:1.82,up:.50,down:.68,w:.54,n:4},
  {x:-1.6,y:1.82,up:.72,down:.88,w:.70,n:4.6},{x:.2,y:1.80,up:.80,down:.98,w:.70,n:5},{x:1.8,y:1.68,up:.62,down:.90,w:.60,n:5},{x:3.0,y:1.60,up:.50,down:.80,w:.56,n:5},{x:4.15,y:1.60,up:.40,down:.62,w:.50,n:5},{x:4.75,y:1.60,up:.33,down:.46,w:.40,n:4.4},{x:5.02,y:1.60,up:.27,down:.36,w:.33,n:4}]);
const SILL=.60,OPEN=[.95,4.15];                                   // the cockpit opening: angle from the roof, and x range
const HOUSE=skin([{x:-3.5,y:2.15,up:.05,down:.1,w:.16,n:3},{x:-2.6,y:2.28,up:.32,down:.3,w:.36,n:3.4},{x:-1.2,y:2.45,up:.60,down:.4,w:.48,n:3.6},{x:.2,y:2.52,up:.68,down:.4,w:.50,n:3.8},{x:.98,y:2.54,up:.625,down:.4,w:.43,n:4.4}]);
const BAY=skin([{x:-.35,y:1.36,up:.20,down:.18,w:.18,n:4},{x:.25,y:1.38,up:.37,down:.36,w:.40,n:5.5},{x:1.6,y:1.36,up:.38,down:.42,w:.43,n:6},{x:3.2,y:1.38,up:.35,down:.42,w:.40,n:6},{x:3.95,y:1.43,up:.24,down:.30,w:.26,n:5},{x:4.22,y:1.48,up:.13,down:.16,w:.12,n:4}]),BZ=.58;
const POD=skin([{x:-2.35,y:2.40,up:.27,down:.27,w:.27,n:3.4},{x:-1.9,y:2.42,up:.35,down:.36,w:.35,n:3.8},{x:-.9,y:2.44,up:.385,down:.40,w:.375,n:4},{x:-.15,y:2.44,up:.36,down:.37,w:.35,n:3.4},{x:.12,y:2.44,up:.31,down:.31,w:.31,n:2.4}]),PZ=1.045;
// canopy corners on the right side: flat panes meet at these points
const e=x=>BODY(x,SILL).toArray(),C={f0:[4.15,BODY(4.15,.3).y,.36],s0:e(4.13),s1:e(3.38),s2:e(2.52),s3:e(1.86),s4:e(.97),t1:[3.42,2.63,.29],t2:[2.58,2.72,.315],u1:[2.02,3.10,.305],u2:[.97,3.155,.36]};
const PANES=[[C.s0,C.s1,C.t1],[C.s1,C.s2,C.t2,C.t1],[C.s2,C.s3,C.u1,C.t2],[C.s3,C.s4,C.u2,C.u1]],L=p=>[p[0],p[1],-p[2]];

function body(){
  const b=new Builder();
  fuselage(b,BODY,(x,a)=>x>OPEN[0]&&x<OPEN[1]&&abs(a)<SILL?null:TAN,{nx:84,na:56,cuts:OPEN,angles:[SILL,-SILL]});
  fuselage(b,HOUSE,TAN,{nx:44,na:44});
  // panel lines of the fuselage: frames as thin raised seams with fasteners
  for(const x of[-7.6,-6.6,-5.5,-4.4,-3.4])for(const s of[1,-1]){plate(b,BODY,[x-.022,x+.022],[s*.25,s*2.9],.004,TAN2,{nx:1,na:18,bevel:.006});for(const d of[-.045,.045])hoop(b,BODY,x+d,s*.35,s*2.8,15)}
  for(const s of[1,-1]){row(b,BODY,-8.3,-3.2,s*1.12,46);row(b,BODY,-8.3,-3.2,s*2.15,46)}
  // tail driveshaft cover along the top of the boom
  const SH=skin([{x:-8.0,y:2.0,up:.09,down:.1,w:.07},{x:-6.2,y:2.06,up:.12,down:.1,w:.10},{x:-3.6,y:2.14,up:.15,down:.1,w:.13},{x:-3.0,y:2.2,up:.20,down:.1,w:.16}]);fuselage(b,SH,TAN,{nx:24,na:18});for(const x of[-7.3,-6.5,-5.7,-4.9,-4.1]){plate(b,SH,[x-.015,x+.015],[-1.5,1.5],.006,TAN2,{nx:1,na:8,bevel:.005});for(const s of[1,-1])row(b,SH,x+.08,x+.68,s*1.25,5)}
  sides(b,s=>{
    hatch(b,BODY,[-5.3,-4.65],[1.6,2.1]);hatch(b,BODY,[-4.25,-3.6],[1.68,2.2],{m:5});hatch(b,BODY,[-6.4,-5.85],[1.45,2.0]);if(s>0)hatch(b,BODY,[-7.4,-6.9],[1.3,1.9]);
    hatch(b,BODY,[-3.2,-2.45],[1.35,2.15],{m:6});hatch(b,BODY,[-2.3,-1.35],[1.45,2.2],{m:6});
    // handholds and kick-in steps
    for(const[x,y]of[[-3.0,1.42],[-2.55,1.72],[-1.55,1.35]]){const a=angleAt(BODY,x,y);on(b,BODY,x,a,()=>{b.box(0,.002,0,.16,.008,.11,.003,TAN2);b.box(0,.008,.01,.12,.006,.065,.002,HOLE)})}
    for(const x of[-2.85,-1.95])on(b,BODY,x,1.05,()=>b.tube([[-.10,0,0],[-.09,.045,0],[.09,.045,0],[.10,0,0]],.009,TAN2,6,10));
  });
  // belly: doors, drain, lights, tie-down rings, blade antennas
  hatch(b,BODY,[1.9,2.75],[2.75,3.10],{});hatch(b,BODY,[1.9,2.75],[-3.10,-2.75],{});hatch(b,BODY,[-.9,.5],[2.7,3.10]);hatch(b,BODY,[-.9,.5],[-3.10,-2.7]);
  wing(b,[{le:[-4.5,1.36,0],chord:.30,thick:.03},{le:[-4.62,1.12,0],chord:.17,thick:.02}],TAN2,{up:[0,0,1]});wing(b,[{le:[-.2,.86,0],chord:.26,thick:.03},{le:[-.30,.66,0],chord:.16,thick:.02}],TAN2,{up:[0,0,1]});
  b.post(-5.7,1.44,0,.05,-.05,RED,14,.01);b.post(-6.9,1.37,0,.09,.12,DARK,18,.01);

  sides(b,s=>{ // ---------- avionics bays
    b.at(0,0,BZ);fuselage(b,BAY,TAN,{nx:46,na:40});
    for(const[x0,x1]of[[2.72,3.42],[1.98,2.66],[1.24,1.92],[.50,1.18]]){hatch(b,BAY,[x0,x1],[.86,1.98],{h:.012,m:9,rivets:7});for(const u of[.25,.75])on(b,BAY,x0+(x1-x0)*u,1.14,()=>{b.box(0,.017,0,.075,.012,.034,.003,TAN2);b.box(0,.024,.004,.045,.005,.012,.001,DARK)});for(const u of[.2,.8])on(b,BAY,x0+(x1-x0)*u,1.86,()=>b.box(0,.015,0,.09,.016,.022,.004,TAN2))}
    // cooling louvres on the front bay, non-slip walkway with a kick strip on top
    for(let i=0;i<9;i++)on(b,BAY,3.52+i*.036,1.45,()=>b.at(0,.006,0,0,0,.55).box(0,0,0,.030,.005,.20,.001,TAN2).pop());
    plate(b,BAY,[.35,3.35],[-.55,.42],.004,PANEL,{nx:20,na:4,bevel:.008});for(let i=0;i<14;i++)on(b,BAY,.5+i*.21,-.05,()=>b.box(0,.006,0,.012,.006,.30,.001,TAN2));
    hatch(b,BAY,[.6,1.6],[2.45,2.95],{});hatch(b,BAY,[1.75,2.75],[2.45,2.95],{});
    row(b,BAY,.4,3.6,.78,30);row(b,BAY,.4,3.6,2.12,30);
    // step rung, tie-down, formation light strip
    on(b,BAY,2.35,2.2,()=>b.tube([[-.14,0,0],[-.13,.07,0],[.13,.07,0],[.14,0,0]],.012,DARK,7,12));on(b,BAY,3.60,1.80,()=>b.box(0,.004,0,.28,.008,.045,.003,WHT));
    b.pop();
    // ---------- engine nacelle
    b.at(0,0,PZ);fuselage(b,POD,TAN,{nx:40,na:44,open:true});
    // intake: rounded lip, dark ring, gearbox nose in the middle
    b.at(.12,2.44,0).lathe([[-.02,.31],[.035,.300],[.055,.278],[.045,.255],[-.02,.245],[-.18,.235]],40,TAN2,[,,,,HOLE]).lathe([[-.16,.24],[-.16,.0]].reverse(),32,HOLE);
    b.lathe([[-.16,.165],[.02,.175],[.12,.165],[.21,.125],[.26,.06],[.272,0]],32,TAN);for(let i=0;i<6;i++)b.at(-.05,0,0,i/6*6.283+.3,0,0).box(0,.205,0,.13,.10,.022,.004,TAN2).pop();for(let i=0;i<10;i++){const a=i/10*6.283;b.at(.075,cos(a)*.172,sin(a)*.172,0,0,0).cyl(-.004,.012,.008,STEEL,6,.002).pop()}b.pop();
    // big cowling doors that fold down as work platforms, latches, cooling scoop, louvres
    hatch(b,POD,[-1.12,-.16],[.35,1.95],{h:.010,m:14,nx:8,na:9});hatch(b,POD,[-2.05,-1.18],[.35,1.95],{h:.010,m:14,nx:8,na:9});
    for(const x of[-.95,-.62,-.30,-1.9,-1.6,-1.3])on(b,POD,x,1.80,()=>{b.box(0,.014,0,.07,.012,.030,.003,TAN2);b.box(.004,.021,0,.04,.004,.010,.001,DARK)});for(const x of[-.85,-.42,-1.8,-1.4])on(b,POD,x,.42,()=>b.box(0,.013,0,.11,.018,.024,.004,TAN2));
    on(b,POD,-.55,1.15,()=>{b.loft([[.13,0,-.07],[.13,0,.07],[-.13,0,.07],[-.13,0,-.07]],[[.10,.055,-.055],[.10,.055,.055],[-.12,.012,.055],[-.12,.012,-.055]],.006,TAN2);b.box(.118,.028,0,.02,.036,.10,.002,HOLE)});
    for(let i=0;i<8;i++)on(b,POD,-1.45+i*.045,1.22,()=>b.at(0,.012,0,0,0,.6).box(0,0,0,.038,.005,.17,.001,TAN2).pop());
    hoop(b,POD,-1.15,-2.6,2.6,36,.001);
    // exhaust suppressor: three finned ducts turned outwards and up
    b.at(-2.33,2.40,0).lathe([[-.10,.262],[.02,.275],[.03,.262]],28,TAN2).pop();b.loft([[-2.28,2.17,-.25],[-2.28,2.64,-.25],[-2.28,2.64,.25],[-2.28,2.17,.25]],[[-3.12,2.27,-.17],[-3.12,2.66,-.17],[-3.12,2.66,.17],[-3.12,2.27,.17]],.03,TAN);
    for(let i=0;i<3;i++){b.at(-2.50-i*.245,2.47+i*.005,.135,.10,-.62,.12);b.loft([[-.10,-.17,-.12],[-.10,.17,-.12],[.10,.17,-.12],[.10,-.17,-.12]],[[-.085,-.155,.20],[-.085,.155,.20],[.085,.155,.20],[.085,-.155,.20]],.012,TAN2);b.box(0,0,.199,.135,.275,.008,.001,HOLE);for(const y of[-.09,0,.09])b.box(0,y,.203,.135,.008,.012,.001,DARK);for(let k=0;k<5;k++)b.box(-.092,0,-.05+k*.05,.022,.30,.010,.002,TAN2);b.pop()}
    b.box(-2.72,2.655,0,.70,.012,.24,.003,TAN2);for(let i=0;i<11;i++)b.box(-2.42-i*.06,2.668,0,.010,.018,.22,.002,TAN2);
    b.pop();
    // web between nacelle and fuselage
    b.loft([[-2.0,2.12,.55],[.02,2.12,.55],[.02,2.12,.86],[-2.0,2.12,.86]],[[-2.0,2.52,.40],[-.02,2.58,.40],[-.02,2.58,.80],[-2.0,2.52,.80]],.02,TAN2);

    // ---------- stub wing with pylons
    wing(b,[{le:[.42,1.74,.55],chord:1.22,thick:.20},{le:[.36,1.735,1.05],chord:1.12,thick:.175},{le:[.20,1.72,2.54],chord:.86,thick:.13},{le:[.13,1.72,2.585],chord:.76,thick:.075}],(r,t)=>t>.80?TAN2:TAN,{n:14});
    for(const z of[1.05,1.92]){b.box(-.20,1.812-.012*(z-1),z,.80,.012,.012,.002,TAN2)}for(const[z,n]of[[1.15,8],[1.86,7],[2.45,6]])for(let i=0;i<n;i++)b.at(.18-i*.085,1.822-(z-1)*.017,z).post(0,-.006,0,.008,.009,TAN2,5,.002).pop();
    b.box(-.70,1.735,1.5,.012,.03,.7,.003,DARK);
    b.at(.02,1.72,2.60).lathe([[-.10,0],[-.10,.025],[-.06,.036],[.06,.036],[.10,.020],[.115,0]],14,s>0?GLASS:RED).pop();b.box(-.36,1.70,2.575,.26,.10,.07,.014,TAN2);for(let i=0;i<5;i++)b.box(-.46+i*.045,1.70,2.606,.025,.06,.010,.002,HOLE);
    for(const z of[1.50,2.22]){b.prism([[.20,1.70],[.12,1.42],[-.52,1.42],[-.68,1.70]],z-.062,z+.062,.02,TAN);b.box(-.18,1.405,z,.70,.05,.10,.012,TAN2);for(const x of[.02,-.38]){b.box(x,1.375,z,.05,.05,.14,.008,STEEL);for(const q of[-1,1])b.at(x,1.395,z+q*.075).post(0,-.04,0,.011,.05,STEEL,7,.002).pop()}for(const x of[.0,-.2,-.4])for(const q of[-1,1])b.box(x,1.56,z+q*.063,.10,.07,.006,.002,TAN2);b.tube([[-.50,1.66,z],[-.60,1.52,z],[-.55,1.40,z+.03]],.012,DARK,6,8)}

    // ---------- wing tip: launcher rails for two Stingers, one above the wing and one below
    for(const x of[-.155,-.560]){b.box(x,1.72,2.585,.10,.150,.052,.008,TAN2);for(const q of[-1,1])b.box(x,1.72+q*.082,2.585,.13,.022,.070,.006,TAN2)}b.at(-.36,1.72,2.585);for(const q of[-1,1])b.box(0,q*.066,0,.62,.018,.030,.004,STEEL);b.pop();b.tube([[-.60,1.74,2.585],[-.70,1.77,2.57],[-.62,1.755,2.50]],.007,DARK,5,8);

    // ---------- main gear leg: trailing arm, shock strut, fairing and step
    b.loft([[2.36,.86,.40],[2.36,1.02,.40],[2.20,1.02,.40],[2.20,.86,.40]],[[2.34,.84,.86],[2.34,1.0,.86],[2.20,1.0,.86],[2.20,.84,.86]],.02,TAN2);
    beam(b,[2.28,.93,.80],[1.62,.36,.80],.10,.17,TAN,[0,1,0],.022);b.at(2.28,.93,.72,0,-H,0).cyl(0,.17,.105,TAN2,22,.012).pop();b.at(1.62,.345,.74,0,-H,0).cyl(0,.30,.062,STEEL,18,.008).pop();
    beam(b,[1.72,.46,.80],[1.50,1.18,.74],.085,.085,STEEL);b.at(1.60,.86,.765,0,0,1.868).cyl(-.02,.36,.068,TAN2,20,.010).pop();b.tube([[2.22,1.0,.87],[1.95,.72,.87],[1.72,.50,.86],[1.64,.40,.90]],.010,DARK,6,14);
    b.box(2.02,.72,.80,.20,.015,.17,.004,TAN2);for(const u of[.25,.5,.75])b.at(2.28-.66*u,.93-.57*u+.02,.853).push(new THREE.Matrix4().makeRotationY(-H)).cyl(0,.012,.014,STEEL,6,.003).pop().pop();

    // ---------- stores: launcher frame under the inboard pylon
    b.at(-.18,1.10,1.50);b.box(0,.17,0,.96,.09,.10,.014,TAN2);b.box(0,-.01,0,.80,.30,.055,.012,TAN2);for(const y of[.12,-.215]){b.box(0,y,0,.90,.05,.40,.010,TAN2)}
    for(const y of[.075,-.26])for(const z of[-.19,.19]){b.box(0,y,z,1.28,.038,.052,.006,TAN);b.box(-.60,y-.01,z,.10,.06,.085,.008,DARK)}b.box(.40,.02,.034,.14,.12,.012,.003,DARK);b.pop();
    });
  // ---------- tail: fin, gearboxes, cambered tip, tail light
  wing(b,[{le:[-7.25,1.86,0],chord:1.72,thick:.26},{le:[-7.58,2.25,0],chord:1.36,thick:.22},{le:[-7.98,2.95,0],chord:1.02,thick:.17},{le:[-8.52,4.02,0],chord:.55,thick:.085},{le:[-8.60,4.09,0],chord:.42,thick:.04}],(r,t)=>t>.78?TAN2:TAN,{up:[0,0,1],n:16});
  const fin=(x,y)=>[x,y]; // seams and fasteners on both faces
  sides(b,s=>{for(const[y,x0,x1,t]of[[2.25,-7.72,-8.85,.105],[2.62,-7.92,-8.9,.092],[3.35,-8.32,-8.98,.068],[3.72,-8.48,-9.0,.052]]){beam(b,[x0,y,t],[x1,y,t*.42],.010,.004,TAN2,[0,0,1],.001);for(let i=0;i<9;i++){const u=(i+.5)/9;b.at(x0+(x1-x0)*u,y+.035,t*(1.03-.55*u)+.001,H,0,0).push(new THREE.Matrix4()).pop();rivet(b);b.pop()}}});
  b.at(-7.92,1.98,0,0,0,1.05).lathe([[-.24,.06],[-.20,.12],[.10,.14],[.20,.11],[.26,.05]],20,TAN2).pop(); // lower gearbox bulge
  b.at(-8.82,2.90,-.02,0,H,0).lathe([[-.17,0],[-.16,.09],[-.10,.15],[.08,.16],[.17,.12],[.27,.10],[.30,.065],[.36,.06],[.36,0]],24,TAN2).pop();for(let i=0;i<8;i++){const a=i/8*6.283;b.at(-8.82+cos(a)*.115,2.90+sin(a)*.115,-.20,H,0,0).post(0,-.012,0,.010,.03,STEEL,6,.002).pop()}
  b.box(-9.035,3.45,0,.05,.10,.05,.010,WHT);b.post(-8.80,4.10,0,.030,.07,RED,12,.008);b.tube([[-8.62,3.9,0],[-8.25,4.05,0],[-8.1,4.05,0]],.007,DARK,5,6);
  sides(b,()=>{b.at(-8.75,4.12,.02,0,-.2,.1).box(0,0,0,.10,.05,.05,.010,TAN2).box(.05,0,.005,.008,.034,.034,.002,GLASS).pop()});
  // tail wheel leg
  beam(b,[-8.45,1.62,0],[-8.80,.62,0],.11,.15,TAN,[0,0,1],.02);b.box(-8.80,.60,0,.12,.10,.17,.02,TAN2);sides(b,()=>beam(b,[-8.80,.60,.085],[-8.90,.205,.085],.028,.075,TAN2,[0,0,1],.006));b.at(-8.90,.205,-.11,0,-H,0).cyl(0,.22,.024,STEEL,10,.004).pop();beam(b,[-8.25,1.56,0],[-8.70,.80,0],.045,.045,STEEL);
  // wire cutters: above the cockpit, below the nose, ahead of the main gear
  b.prism([[1.60,3.15],[1.42,3.50],[1.34,3.50],[1.36,3.15]],-.012,.012,.004,TAN2);b.prism([[1.58,3.24],[1.68,3.34],[1.44,3.52],[1.41,3.47]],-.006,.006,.002,STEEL);
  b.prism([[4.35,1.02],[4.52,.74],[4.44,.72],[4.18,1.02]],-.012,.012,.004,TAN2);b.prism([[4.42,.93],[4.56,.86],[4.52,.72],[4.46,.74]],-.006,.006,.002,STEEL);
  // upper deck: grab rails, blade antennas, beacon, warning receivers, air data probes, chaff boxes
  sides(b,s=>{for(const x of[.55,-.3,-1.2])on(b,HOUSE,x,.62,()=>b.tube([[-.17,0,0],[-.16,.06,0],[.16,.06,0],[.17,0,0]],.010,TAN2,6,10));
    hatch(b,HOUSE,[-.1,.8],[.75,1.5],{m:6});hatch(b,HOUSE,[-1.15,-.25],[.75,1.45],{m:6});hatch(b,HOUSE,[-2.3,-1.3],[.7,1.4],{m:6});row(b,HOUSE,-3.0,.85,.5,36);
    for(let i=0;i<9;i++)on(b,HOUSE,-1.05+i*.05,.32,()=>b.at(0,.008,0,0,0,.6).box(0,0,0,.040,.005,.20,.001,TAN2).pop());
    b.at(-4.05,2.0,.40,.25,.12,0);b.box(0,0,0,.30,.20,.10,.012,TAN2);for(let i=0;i<5;i++)for(let k=0;k<3;k++)b.box(-.105+i*.052,-.055+k*.055,.05,.038,.040,.008,.002,HOLE);b.pop();
    b.at(4.55,1.86,.40,0,-.62,.1).lathe([[-.03,.05],[.03,.052],[.06,.040],[.072,0]],14,TAN2).pop();b.at(-3.35,2.42,.12,0,PI-.6,.0).lathe([[-.05,.045],[.02,.045],[.05,.032],[.058,0]],12,DARK).pop()});
  wing(b,[{le:[-2.2,2.60,0],chord:.34,thick:.035},{le:[-2.36,2.90,0],chord:.17,thick:.02}],TAN2,{up:[0,0,1]});b.post(-1.62,2.93,0,.055,.05,TAN2,16);b.post(-1.62,2.98,0,.042,.06,RED,16,.014);
  wing(b,[{le:[-6.0,2.15,0],chord:.30,thick:.03},{le:[-6.14,2.42,0],chord:.16,thick:.018}],TAN2,{up:[0,0,1]});for(const x of[-5.35,-5.05,-4.75]){b.post(x,2.17,0,.012,.10,DARK,8,.003)}b.tube([[-5.40,2.26,0],[-4.70,2.27,0]],.008,DARK,5);

  // ---------- mast, swashplate and the radar on top. The radar stays still while the rotor turns
  b.post(0,3.13,0,.30,.06,TAN2,36,.012);for(let i=0;i<14;i++){const a=i/14*6.283;b.post(cos(a)*.265,3.185,sin(a)*.265,.012,.02,STEEL,6,.003)}b.post(0,3.18,0,.20,.10,DARK,30,.012);b.post(0,3.26,0,.245,.045,STEEL,32,.010);b.post(0,3.76,0,.062,.46,TAN2,22,.004);
  b.post(0,4.10,0,.13,.05,TAN2,24,.010);for(let i=0;i<8;i++){const a=i/8*6.283;b.post(cos(a)*.10,4.145,sin(a)*.10,.010,.018,STEEL,6,.003)}
  b.at(0,0,0,0,0,H).lathe([[4.15,0],[4.15,.24],[4.18,.33],[4.24,.37],[4.29,.375],[4.31,.52],[4.345,.585],[4.42,.615],[4.62,.62],[4.72,.60],[4.82,.535],[4.89,.41],[4.935,.22],[4.95,0]],48,TAN,[TAN2,TAN2,TAN2,TAN2,TAN2,TAN2]).pop();
  b.at(0,0,0,0,0,H).lathe([[4.425,.617],[4.43,.622],[4.455,.622],[4.46,.617]],48,TAN2).pop();for(let i=0;i<22;i++){const a=i/22*6.283;b.at(cos(a)*.622,4.443,sin(a)*.622,0,-a,-H);rivet(b);b.pop()}
  b.box(-.33,4.225,0,.16,.09,.34,.012,TAN2);b.at(.36,4.225,0).lathe([[0,.05],[.05,.05],[.055,.03],[.055,0]],14,DARK).pop();

  // ---------- nose: night pilot's sensor above, targeting turret below
  b.post(4.78,1.86,0,.17,.10,TAN2,28,.014);b.at(4.98,1.97,0);b.loft([[-.20,-.09,-.15],[-.20,-.09,.15],[-.20,.10,.13],[-.20,.10,-.13]],[[.16,-.10,-.17],[.16,-.10,.17],[.16,.105,.15],[.16,.105,-.15]],.03,TAN);
  b.box(.165,.005,.075,.02,.115,.105,.006,DARK);b.box(.176,.005,.075,.008,.09,.08,.003,OPT);b.box(.165,.005,-.075,.02,.095,.095,.006,DARK);b.box(.176,.005,-.075,.008,.07,.07,.003,GLASS);for(const z of[-.155,.155])for(const x of[-.12,0,.10])b.at(x,.02,z).push(new THREE.Matrix4().makeRotationY(-H)).cyl(-.012,.012,.012,STEEL,6,.003).pop().pop();b.pop();
  b.at(5.02,1.50,0).lathe([[-.05,.30],[.02,.29],[.05,.25],[.05,0]],32,TAN2).pop();b.at(5.20,1.49,0,-0,0,0);b.post(0,-.27,0,.155,.54,TAN2,28,.03);
  // day side on the left: tall square window; night side on the right: big round one
  sides(b,s=>{b.at(-.02,0,.245).push(new THREE.Matrix4().makeRotationY(-H)).lathe([[-.12,.18],[-.10,.215],[.10,.215],[.13,.19],[.14,0]],30,TAN).pop().pop();b.loft([[-.02,-.19,.13],[-.02,-.19,.36],[-.02,.19,.36],[-.02,.19,.13]],[[.345,-.165,.135],[.345,-.165,.355],[.345,.165,.355],[.345,.165,.135]],.02,TAN);
    if(s>0){b.at(.34,.0,.245).lathe([[-.02,.104],[.030,.104],[.038,.096],[.020,.088]],28,DARK).lathe([[.022,.09],[.026,.05],[.027,0]],28,OPT).pop()}
    else{b.box(.345,.045,.245,.03,.19,.17,.008,DARK);b.box(.359,.045,.245,.012,.155,.135,.004,GLASS);b.at(.34,-.105,.20).lathe([[-.02,.036],[.025,.036],[.026,.028],[.012,.026]],14,DARK).lathe([[.014,.027],[.015,0]],14,OPT).pop();b.at(.34,-.105,.295).lathe([[-.02,.030],[.025,.030],[.026,.022],[.012,.02]],14,DARK).lathe([[.014,.021],[.015,0]],14,GLASS).pop()}
    for(let i=0;i<8;i++){const a=i/8*6.283;b.at(-.02+cos(a)*.15,sin(a)*.15,.378).push(new THREE.Matrix4().makeRotationY(-H)).cyl(0,.012,.010,STEEL,6,.002).pop().pop()}});b.pop();
  sides(b,()=>{b.tube([[4.72,1.80,.36],[4.95,1.79,.36],[5.02,1.68,.34]],.008,DARK,5,8);hatch(b,BODY,[4.25,4.68],[1.15,1.9],{m:5});hoop(b,BODY,4.71,.3,2.9,18)});
  row(b,BODY,4.22,4.68,.12,5);row(b,BODY,4.22,4.68,-.12,5);

  // ---------- canopy frame: heavy bars where the flat panes meet
  const F=(p,q,w=.052,h=.042)=>beam(b,p,q,w,h,TAN,[0,1,0],.008);
  F(C.f0,L(C.f0),.05,.05);F(C.t1,L(C.t1),.06,.045);F(C.t2,L(C.t2),.07,.05);F(C.u1,L(C.u1),.06,.045);F(C.u2,L(C.u2),.09,.06);
  sides(b,()=>{F(C.f0,C.s0);F(C.s0,C.t1,.05,.05);F(C.t1,C.t2);F(C.t2,C.u1,.055,.05);F(C.u1,C.u2);
    for(const[p,q]of[[C.s1,C.t1],[C.s2,C.t2],[C.s3,C.u1],[C.s4,C.u2]])beam(b,p,q,.062,.045,TAN,[0,0,1],.008);
    for(const[p,q]of[[C.s0,C.s1],[C.s1,C.s2],[C.s2,C.s3],[C.s3,C.s4]])F(p,q,.055,.06);
    // bolts along the frames, hinges and door handles
    for(const[p,q,n]of[[C.s1,C.s2,9],[C.s3,C.s4,9],[C.t1,C.t2,8],[C.u1,C.u2,9],[C.s1,C.t1,5],[C.s2,C.t2,5],[C.s3,C.u1,6]])for(let i=0;i<n;i++){const u=(i+.5)/n,m=V(...p).lerp(V(...q),u);b.at(m.x,m.y+(p===C.t1&&q===C.t2||p===C.u1?.022:0),m.z+(p===C.t1&&q===C.t2||p===C.u1?0:.026),p===C.t1&&q===C.t2||p===C.u1?0:H,0,0);rivet(b);b.pop()}
    for(const x of[3.0,1.45]){const m=e(x);b.at(m[0],m[1]-.075,m[2]+.05);b.box(0,0,0,.12,.028,.018,.005,DARK);b.pop()}
    // windscreen wiper
    b.tube([[4.17,2.0,.05],[4.02,2.12,.08],[3.80,2.32,.17]],.007,DARK,5,8)});
  F([2.58,2.72,0],[2.02,3.10,0],.035,.035);

  // ---------- inside: tub, bulkheads, two seats, panels
  b.box(2.5,1.33,0,3.2,.04,.88,.004,DARK);sides(b,s=>{b.loft([[.95,1.33,.44],[4.12,1.33,.38],[4.12,1.33,.40],[.95,1.33,.46]],[[.95,2.44,.47],[4.12,1.96,.375],[4.12,1.96,.395],[.95,2.44,.49]],.002,DARK);
    // side consoles with switch rows
    for(const[x,y,l]of[[3.28,1.94,.62],[1.72,2.13,.72]]){b.box(x,y-.10,.345,l,.20,.13,.010,DARK);for(let i=0;i<9;i++)for(const z of[.315,.345,.375])b.box(x-l*.42+i*l*.105,y+.006,z,.018,.014,.014,.002,i%4===1?WHT:STEEL)}
    beam(b,[3.52,2.10,.37],[3.36,2.60,.285],.03,.03,DARK,[0,0,1])});
  b.box(.98,2.0,0,.04,1.2,.80,.004,DARK);b.box(4.10,1.62,0,.04,.70,.74,.004,DARK);b.box(2.50,1.72,0,.035,.80,.80,.004,DARK);
  for(const[x,y]of[[2.84,1.62],[1.32,1.88]]){b.box(x+.20,y,0,.44,.10,.44,.03,OLV);b.at(x-.06,y+.36,0,0,0,.13).box(0,0,0,.09,.70,.44,.03,OLV).box(-.05,.02,0,.05,.80,.50,.02,DARK).box(.0,.40,0,.08,.17,.26,.03,OLV).pop();for(const z of[-.10,.10])b.box(x+.005,y+.34,z,.012,.56,.045,.004,STRAP)}
  // gunner's panel: hood, two screens, keypad, and the sight unit with its two grips
  b.at(3.77,2.00,0);b.loft([[-.05,-.35,-.34],[-.05,-.35,.34],[-.03,.17,.34],[-.03,.17,-.34]],[[.12,-.35,-.34],[.12,-.35,.34],[.12,.14,.34],[.12,.14,-.34]],.012,DARK);for(const z of[-.205,.205]){b.box(-.052,.045,z,.018,.19,.205,.006,GUNM);b.box(-.063,.045,z,.004,.135,.15,.002,GLASS);for(let i=0;i<5;i++){b.box(-.062,.128,z-.06+i*.03,.008,.012,.017,.002,STEEL);b.box(-.062,-.038,z-.06+i*.03,.008,.012,.017,.002,STEEL)}}b.box(.045,.172,0,.17,.012,.72,.004,DARK);b.pop();
  b.at(3.63,2.07,0);b.box(.05,-.02,0,.12,.22,.20,.012,GUNM);b.box(-.012,.012,0,.012,.12,.145,.003,GLASS);for(let i=0;i<4;i++)b.box(-.014,-.085,-.045+i*.03,.010,.014,.018,.002,STEEL);for(const z of[-.15,.15]){b.box(.03,-.02,z,.05,.035,.12,.006,GUNM);b.at(.01,-.01,z*1.18,0,0,.25).box(0,0,0,.042,.17,.038,.012,DARK).box(-.02,.06,0,.012,.02,.02,.003,RED).pop()}b.pop();
  // pilot's panel and controls
  b.at(2.30,2.36,0);b.box(.04,-.25,0,.12,.60,.70,.012,DARK);for(const z of[-.18,.18]){b.box(-.025,-.08,z,.014,.19,.20,.005,GUNM);b.box(-.034,-.08,z,.004,.14,.15,.002,GLASS)}b.pop();for(const x of[1.78,3.38]){b.tube([[x,1.40,0],[x+.02,1.62,0],[x-.03,1.80,0]],.014,DARK,7,8);if(x<2)b.box(x-.03,1.84,0,.04,.12,.04,.012,DARK)}
  return b}

// each pane is very slightly domed, as pressed sheet is, so the low sun makes a glint on it rather than one flat flash
function glazing(b){const pane=(q,out)=>{const P=q.map(p=>V(...p));if(P.length<4)P.push(P[2].clone());const O=V(...out),n=P[1].clone().sub(P[0]).cross(P[2].clone().sub(P[0])).normalize();if(n.dot(O)<0)n.negate();
    const N=6,du=P[1].clone().sub(P[0]).normalize(),dv=n.clone().cross(du),at=(i,j)=>{const u=i/N,v=j/N,c=P[0].clone().lerp(P[1],u).lerp(P[3].clone().lerp(P[2],u),v);return{p:c.addScaledVector(n,.022*16*u*(1-u)*v*(1-v)),n:n.clone().addScaledVector(du,.34*(u-.5)).addScaledVector(dv,(dv.dot(P[3].clone().sub(P[0]))>0?.34:-.34)*(v-.5)).normalize()}};
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){const f=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];const g=f[1].p.clone().sub(f[0].p).cross(f[3].p.clone().sub(f[0].p));if(g.dot(n)<0)f.reverse();b.fan(f.map(k=>k.p),f.map(k=>k.n),GLASS,0)}};
  pane([C.f0,L(C.f0),L(C.t1),C.t1],[1,1,0]);pane([C.t1,L(C.t1),L(C.t2),C.t2],[0,1,0]);pane([C.t2,[2.58,2.72,0],[2.02,3.10,0],C.u1],[1,1,0]);pane([L(C.t2),[2.58,2.72,0],[2.02,3.10,0],L(C.u1)],[1,1,0]);pane([C.u1,L(C.u1),L(C.u2),C.u2],[0,1,0]);
  for(const p of PANES){pane(p,[0,0,1]);pane(p.map(L),[0,0,-1])}pane([C.f0,C.s0,C.t1],[1,0,1]);pane([C.f0,C.s0,C.t1].map(L),[1,0,-1])}

// ---------- moving parts, each drawn at its true height
const TURRET=[3.28,.80,0],GUN=[3.28,.60,0],ROT=[0,3.56,0],TAIL=[-8.82,2.90,-.44],STAB=[-8.46,1.60,0],WHEEL=[1.62,.345,1.0],TWHEEL=[-8.90,.205,0];
function turret(b){const[x]=TURRET;b.post(x,.74,0,.26,.09,TAN2,32,.012);b.post(x,.70,0,.20,.06,DARK,28,.01);for(let i=0;i<10;i++){const a=i/10*6.283;b.post(x+cos(a)*.225,.728,sin(a)*.225,.011,.02,STEEL,6,.003)}
  sides(b,()=>{b.prism([[x+.13,.74],[x+.09,.54],[x-.09,.54],[x-.15,.74]],.125,.155,.008,TAN2);b.at(x,.60,.15,0,-H,0).cyl(0,.035,.055,STEEL,18,.006).pop();beam(b,[x-.20,.70,.12],[x-.40,.60,.09],.03,.03,DARK)});
  b.tube([[x-.18,.78,-.16],[x-.36,.70,-.20],[x-.34,.60,-.14],[x-.16,.60,-.085]],.040,DARK,8,18)}
function gun(b){const[x,y]=GUN;b.at(x,y,0);b.box(-.08,0,0,.62,.13,.15,.014,GUNM);b.box(-.12,.075,0,.40,.05,.10,.010,GUNM);b.box(-.30,-.01,-.10,.24,.12,.07,.012,GUNM);b.box(.02,-.01,-.095,.18,.10,.05,.01,DARK);b.box(-.44,0,0,.12,.10,.11,.016,DARK);b.at(-.36,.015,.085).cyl(-.12,.12,.045,GUNM,16,.008).pop();
  for(let i=0;i<5;i++)b.box(-.02+i*.045,.001,.077,.014,.09,.008,.002,DARK);b.box(.26,0,0,.14,.12,.13,.012,GUNM);
  sides(b,()=>{b.at(.18,-.052,.06).cyl(0,.52,.022,STEEL,12,.004).pop();b.at(.02,0,.078).push(new THREE.Matrix4().makeRotationY(-H)).cyl(0,.05,.04,STEEL,14,.005).pop().pop()});b.at(.70,-.03,0).lathe([[0,.030],[0,.072],[.04,.072],[.04,.030]],20,GUNM).pop();
  b.at(.30,0,0).lathe([[0,0],[0,.040],[.24,.038],[.245,.030],[.95,.025],[.96,.034],[.99,.034],[1.0,.028],[1.06,.028],[1.07,.040],[1.24,.040],[1.25,.036],[1.25,.0155],[1.05,.0155],[1.05,0]],20,GUNM,[,,,,,,,,,,,,,HOLE,HOLE]).pop();for(let r=0;r<3;r++)for(let i=0;i<6;i++)b.at(1.40+r*.045,0,0,i/6*6.283+r*.5,0,0).box(0,.039,0,.022,.006,.012,.001,HOLE).pop();b.pop()}
function hub(b){const y=ROT[1];b.post(0,y-.22,0,.13,.46,TAN2,28,.012);b.post(0,y-.09,0,.285,.05,STEEL,36,.010);b.post(0,y+.055,0,.285,.05,STEEL,36,.010);b.post(0,y+.20,0,.17,.05,DARK,28,.012);
  for(let i=0;i<4;i++){b.at(0,0,0,0,i*H,0);
    // strap pack: stacked thin steel plates, then the pitch housing with lead-lag dampers
    for(let k=0;k<6;k++)b.box(0,y-.030+k*.014,.36,.15-.004*k,.006,.36,.001,STEEL);b.loft([[-.105,y-.075,.30],[.105,y-.075,.30],[.105,y+.075,.30],[-.105,y+.075,.30]],[[-.085,y-.058,.86],[.085,y-.058,.86],[.085,y+.058,.86],[-.085,y+.058,.86]],.018,TAN2);
    for(const q of[-1,1]){b.at(q*.135,y+.01,.62,0,-H,0).lathe([[-.14,0],[-.14,.032],[-.12,.045],[.06,.045],[.075,.026],[.20,.024],[.20,0]],16,DARK).pop();b.box(q*.11,y+.01,.80,.07,.05,.05,.008,STEEL)}
    b.post(0,y-.10,.90,.040,.20,STEEL,16,.006);b.box(0,y,.93,.17,.11,.20,.02,TAN2);for(const q of[-.055,.055])b.post(q,y+.05,.96,.018,.02,STEEL,6,.004);
    beam(b,[.20,y-.05,.40],[.24,y-.28,.10],.030,.030,STEEL);b.box(.17,y-.045,.42,.12,.045,.07,.010,TAN2);b.at(.24,y-.285,.10).lathe([[-.02,.028],[.02,.028]],12,DARK).pop();b.pop()}
  for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;b.post(cos(a)*.24,y+.10,sin(a)*.24,.016,.02,STEEL,6,.004)}b.post(0,y-.31,0,.27,.05,DARK,32,.010)}
function blade(b){const y=ROT[1],at=r=>y-.0072*r*r,N=[1.0,1.35,1.7,2.4,3.2,4.0,4.8,5.6,6.3,6.75,7.05,7.312];
  wing(b,N.map((r,i)=>{const c=r<1.7?.24+.29*Math.max(0,(r-1)/.7):r>6.75?.53-.20*((r-6.75)/.562):.53;return{le:[.15-(r<1.7?.02:0)-(r>6.75?.30*((r-6.75)/.562)**1.2:0),at(r),r],chord:c,thick:r<1.4?.07:r>7.1?.02:.058,twist:.10-.024*r}}),(r,t)=>t<.10?STEEL:r>.9?DARK:DARK,{n:9});
  for(const r of[2.0,3.6,5.2])b.box(-.12,at(r)+.030,r,.30,.002,.012,.0005,STRAP);b.box(-.39,at(5.6)-.01,5.6,.06,.006,.34,.001,DARK)}
function tailHub(b){const[x,y,z]=TAIL;b.at(x,y,z).push(new THREE.Matrix4().makeRotationY(-H));b.lathe([[-.10,0],[-.10,.07],[.14,.07],[.15,.05],[.16,0]].map(p=>[-p[0],p[1]]).reverse(),22,STEEL);b.pop().pop();
  for(const[a,o]of[[0,-.045],[.96,.045]]){b.at(x,y,z+o,0,0,a);b.box(0,0,0,.13,.44,.045,.012,TAN2);b.box(0,0,0,.17,.12,.07,.014,STEEL);for(const s of[-1,1]){b.at(0,s*.25,0,0,0,H).cyl(-.06,.06,.042,STEEL,14,.006).pop();b.box(.07,s*.20,-.03,.03,.10,.02,.004,DARK)}b.pop()}}
function tailBlade(b){const[x,y,z]=TAIL;wing(b,[{le:[x+.06,y+.26,z],chord:.15,thick:.034},{le:[x+.10,y+.40,z],chord:.255,thick:.034},{le:[x+.10,y+1.20,z],chord:.255,thick:.026},{le:[x+.075,y+1.392,z],chord:.21,thick:.012}],(r,t)=>t<.1?STEEL:DARK,{up:[0,0,1],n:8})}
function stabilator(b){const[x,y]=STAB;wing(b,[{le:[x+.34,y,-1.70],chord:.62,thick:.035},{le:[x+.36,y,-1.64],chord:.72,thick:.075},{le:[x+.38,y,-.3],chord:1.02,thick:.12},{le:[x+.38,y,.3],chord:1.02,thick:.12},{le:[x+.36,y,1.64],chord:.72,thick:.075},{le:[x+.34,y,1.70],chord:.62,thick:.035}],(r,t)=>t>.75?TAN2:TAN,{n:12});
  sides(b,()=>{for(const z of[.55,1.1]){b.box(x+.02,y+.060-.018*(z-.3),z,.60,.006,.010,.001,TAN2);for(let i=0;i<7;i++){b.at(x+.24-i*.09,y+.060-.018*(z-.3),z+.03);rivet(b);b.pop()}}b.box(x-.05,y,.26,.30,.16,.03,.008,TAN2)});b.at(x,y,-.30,0,-H,0).cyl(0,.60,.05,STEEL,18,.006).pop()}
function tyre(b,p,r,w,z){b.at(p[0],p[1],z,0,-H,0);const h=w/2;b.lathe([[-h*.55,r*.52],[-h*.95,r*.66],[-h,r*.80],[-h*.82,r*.94],[-h*.45,r*.995],[-h*.40,r*.97],[-h*.30,r],[-h*.05,r],[0,r*.97],[h*.05,r],[h*.30,r],[h*.40,r*.97],[h*.45,r*.995],[h*.82,r*.94],[h,r*.80],[h*.95,r*.66],[h*.55,r*.52]],40,RUB);
  b.lathe([[-h*.62,0],[-h*.62,r*.40],[-h*.75,r*.55],[h*.75,r*.55],[h*.62,r*.40],[h*.35,r*.34],[h*.35,r*.17],[h*.70,r*.15],[h*.74,0]],32,TAN2);for(let i=0;i<9;i++){const a=i/9*6.283;b.at(h*.35,cos(a)*r*.27,sin(a)*r*.27).cyl(0,.012,r*.035,STEEL,6,.002).pop();b.at(h*.64,cos(a)*r*.47,sin(a)*r*.47).cyl(0,.010,r*.028,STEEL,6,.002).pop()}b.pop()}
const STINGER=[-.25,1.72,2.585],MISSILE=[-.06,1.155,1.31],PODP=[-.16,1.165,2.22];
function missile(b){b.at(...MISSILE);b.lathe([[-.80,0],[-.80,.065],[-.79,.084],[-.55,.089],[.56,.089],[.565,.0925],[.585,.0925],[.59,.089],[.70,.086],[.76,.068],[.80,.040],[.812,0]],24,OLV,[HOLE,DARK,,,DARK,DARK,DARK,,,GLASS,GLASS]);for(let i=0;i<4;i++){b.at(0,0,0,PI/4+i*H,0,0);b.prism([[-.46,.08],[-.56,.170],[-.76,.170],[-.77,.08]],-.004,.004,.0015,OLV);b.prism([[.44,.08],[.38,.135],[.32,.135],[.32,.08]],-.0035,.0035,.001,OLV);b.pop()}for(const x of[-.35,.10])b.at(x,0,0).lathe([[0,.0893],[0,.0905],[.022,.0905],[.022,.0893]],24,STEEL).pop();for(const x of[-.28,.20])b.box(x,.092,0,.05,.020,.036,.004,DARK);b.pop()}
// Stinger in its launch tube: 1.52 m long, glass nose, cooling bottle underneath
function stinger(b){const[x,y,z]=STINGER;b.at(x,y+.142,z);b.lathe([[-.78,0],[-.78,.036],[-.77,.046],[-.66,.049],[-.655,.043],[.50,.043],[.505,.050],[.60,.050],[.605,.045],[.70,.044],[.715,.036],[.715,.030]],20,OLV,[HOLE,DARK,DARK,DARK,,,DARK,DARK,DARK,DARK]);b.at(.70,0,0).lathe([[0,.031],[.030,.027],[.052,.014],[.058,0]],16,GLASS).pop();for(const u of[-.42,-.10,.24])b.at(u,0,0).lathe([[-.012,.043],[-.011,.047],[.011,.047],[.012,.043]],20,DARK).pop();b.pop()}
function pod(b){b.at(...PODP);const r=.205;b.lathe([[-.80,r*.80],[-.79,r*.93],[-.72,r],[.76,r],[.80,r*.965],[.805,r*.90]],36,TAN);b.lathe([[-.795,0],[-.795,r*.82]],36,DARK);b.lathe([[.797,r*.95],[.797,0]],36,TAN2);for(const x of[-.45,0,.45])b.at(x,0,0).lathe([[-.02,r],[-.018,r+.005],[.018,r+.005],[.02,r]],36,TAN2).pop();
  const T=[[0,0]];for(let i=0;i<6;i++)T.push([.075,i*PI/3]);for(let i=0;i<12;i++)T.push([.148,i*PI/6+.13]);T.forEach(([q,a],i)=>{b.at(.797,cos(a)*q,sin(a)*q).lathe([[-.01,.0345],[.012,.0345],[.012,.030],[.002,.030]],12,DARK);i%5===3?b.lathe([[.002,.0305],[.003,0]],12,HOLE):b.lathe([[.0,.030],[.03,.024],[.06,.010],[.066,0]],12,OLV);b.pop();b.at(-.796,cos(a)*q,sin(a)*q).lathe([[-.006,0],[-.006,.028],[.01,.028]],10,HOLE).pop()});
  for(const x of[-.22,.22])b.box(x,r+.012,0,.07,.036,.05,.006,STEEL);for(let i=0;i<24;i++){const a=i/24*6.283;b.at(.70,cos(a)*r,sin(a)*r,a,0,0);b.pop()}b.pop()}

export function build(){
  const mat=skinMat(meta,Object.values(PAINT.usaAir)),root=new THREE.Group(),craft=new THREE.Group();craft.name='airframe';craft.position.x=SHIFT;root.add(craft);
  const geo=f=>{const b=new Builder();return(f(b)||b).geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  // hang(geometry, name, pivot): a part that turns about its pivot but keeps ground-level coordinates for the paint
  const hang=(g,n,p,parent=craft,from=[0,0,0])=>{const G=new THREE.Group(),m=mesh(g,n+'_mesh');G.name=n;G.position.set(...p.map((v,i)=>v-from[i]));m.position.set(...p.map(v=>-v));G.add(m);parent.add(G);return G};
  const hull=mesh(body().geometry(),'body'),glass=mesh(geo(glazing),'glazing');craft.add(hull,glass);
  const T=hang(geo(turret),'turret',TURRET),G=hang(geo(gun),'gun',GUN,T,TURRET),stab=hang(geo(stabilator),'stabilator',STAB);
  // rotors: identical blades share one shape
  const R=hang(geo(hub),'main_rotor',ROT),bg=geo(blade);for(let i=0;i<4;i++){const h=new THREE.Group(),m=mesh(bg,'main_blade_'+(i+1));m.position.y=-ROT[1];h.rotation.y=i*H;h.add(m);R.add(h)}R.rotation.y=.62;
  const Q=hang(geo(tailHub),'tail_rotor',TAIL),tg=geo(tailBlade);[[0,-.045],[PI,-.045],[.96,.045],[.96+PI,.045]].forEach(([a,o],i)=>{const h=new THREE.Group(),m=mesh(tg,'tail_blade_'+(i+1));m.position.set(-TAIL[0],-TAIL[1],-TAIL[2]);h.position.z=o;h.rotation.z=a;h.add(m);Q.add(h)});Q.rotation.z=.35;
  // wheels
  const wg=geo(b=>tyre(b,WHEEL,.345,.25,WHEEL[2]));for(const s of[1,-1]){const w=new THREE.Group(),m=mesh(wg,'main_wheel_mesh');w.name='main_wheel_'+(s>0?'right':'left');w.position.set(WHEEL[0],WHEEL[1],s*WHEEL[2]);if(s<0)m.rotation.y=PI;m.position.set(-s*WHEEL[0],-WHEEL[1],-s*WHEEL[2]);w.add(m);craft.add(w)}
  hang(geo(b=>tyre(b,TWHEEL,.205,.13,0)),'tail_wheel',TWHEEL);
  // stores: eight missiles, two rocket pods and four Stingers, each its own part so the game can take them away
  const mg=geo(missile),pg=geo(pod),ag=geo(stinger);let n=0,k=0;for(const s of[1,-1]){for(const dy of[-.335,0])for(const dz of[0,.38]){const m=mesh(mg,'missile_'+(++n));m.position.set(0,dy-.09,s>0?dz:-2*MISSILE[2]-dz);craft.add(m)}const p=mesh(pg,'rocket_pod_'+(s>0?'right':'left'));p.position.z=s>0?0:-2*PODP[2];craft.add(p);for(const dy of[0,-.284]){const a=mesh(ag,'air_missile_'+(++k));a.position.set(0,dy,s>0?0:-2*STINGER[2]);craft.add(a)}}
  // worn markings, laid on the skin of the tail boom and fin
  const ink='#8f918a',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const drape=(t,x,y,w,h,s,seed,sk=BODY)=>{const d=decal(text(t),w,h,512,seed),N=12,M=3,g=new THREE.PlaneGeometry(w,h,N,M),p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){const X=x+s*p.getX(i),a=s*angleAt(sk,X,y+p.getY(i)),c=sk(X,a,.006),k=sk.normal(X,a);p.setXYZ(i,c.x,c.y,c.z);q.setXYZ(i,k.x,k.y,k.z)}d.geometry=g;d.name='marking';craft.add(d)};
  drape('UNITED STATES ARMY',-5.05,1.93,1.75,.135,1,3);drape('UNITED STATES ARMY',-5.05,1.93,1.75,.135,-1,4);
  const sg=new THREE.PlaneGeometry(.50,.105);for(const s of[1,-1]){const d=decal(text('09-07054'),.50,.105,256,5+s);d.geometry=sg;d.name='marking';d.position.set(-8.36,2.44,s*.1075);d.rotation.set(s*-.055,s>0?-.075:PI+.075,0);craft.add(d)}
  // anchors: the gunner's eye in the front seat, and where shells leave the gun
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(2.92,2.46,0);craft.add(eye);muzzle.position.set(1.57,0,0);G.add(muzzle);
  return{root,skin:true,body:hull,glazing:glass,rotors:[{node:R,name:'main_rotor',axis:'y',diameter:14.63,speed:30,rest:.62},{node:Q,name:'tail_rotor',axis:'z',diameter:2.79,speed:-147,rest:.35}],turret:T,gun:G,stabilator:stab,eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
