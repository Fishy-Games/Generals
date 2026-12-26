// Ka-52 Alligator attack helicopter. x forward, y up, z right, metres. Drawn with the rotor mast at x = 0, then moved forward by SHIFT
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage,plate,wing} from '../../../core/airframe.js';

export const meta={
  id:'ka-52',name:'Ka-52 Alligator',faction:'russia',kind:'aircraft',
  twin:'ah-64-apache',
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres: hull is the length without rotors, height is to the top of the upper rotor head,
  // overall is with both rotors turning, span is over the pods on the wing tips
  size:{hull:13.53,height:4.95,overall:16,span:7.34},
  contact:[3.2,1.0],shelter:[0,0],dust:.08,view:{close:13.6,look:2.2,soft:2.2},
  gunLimits:[-37,3.5],turnLimit:2.5,   // the gun's lowest and highest angle, and how far it turns to each side
  sources:['https://www.flugzeuginfo.net/acdata_php/acdata_ka52_en.php','https://aerospaceweb.org/aircraft/helicopter-m/ka50','https://en.wikipedia.org/wiki/Kamov_Ka-50','https://www.airforce-technology.com/projects/ka52-alligator-attack-helicopter-russia/','https://forum.dcs.world/topic/16852-devstesters-ka-50-cannon-data-deflection-angles'],
  known:['Sources disagree on the length without rotors (13.53 to 15.00 m); 13.53 is the published figure used and the model is 13.85 m, so that the mast sits where photographs show it','Height is given as 4.90 to 4.95 m; 4.95 is used','Wing span is published for the Ka-50, which has the same wing','The real gun turns 2.5 degrees left and 9 right; the model turns 2.5 each way because the game has one limit for both sides. These angles come from a forum post, not a maker','The sensor balls do not turn yet','Rotor blades are rigid: they droop but do not flap or change pitch, and the control rods turn with their rotor without moving up and down','The landing gear does not fold up yet','Panel, sensor and antenna positions are approximate; only the overall sizes are published','Windows are dark glass from outside, so the crew seats only show in first person','Head-up display is an empty frame with no symbols','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:GRN,dark:GRN2,panel:PANEL}=PAINT.russia,{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{PI,sin,cos,abs}=Math,H=PI/2,SHIFT=1.4,TAU=PI*2;
const mirror=(b,s)=>b.push(new THREE.Matrix4().makeScale(1,1,s)),sides=(b,f)=>{for(const s of[1,-1]){mirror(b,s);f(s);b.pop()}};

// ---------- small tools
// square bar between two points, turned so one face looks along up
function beam(b,p,q,w,h,mat,up=[0,1,0],bev=.004){const P=V(...p),Q=V(...q),d=Q.clone().sub(P).normalize(),s=d.clone().cross(V(...up)).normalize().multiplyScalar(w/2),u=s.clone().cross(d).normalize().multiplyScalar(h/2),r=c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,e])=>c.clone().addScaledVector(s,a).addScaledVector(u,e).toArray());return b.loft(r(P),r(Q),bev,mat)}
// round parts lying across the aircraft, or pointing any way
const across=(b,x,y,z,f)=>{b.at(x,y,z,0,-H,0);f();b.pop()};
function aim(b,p,d,f){const X=V(...d).normalize(),Z=X.clone().cross(abs(X.y)>.9?V(1,0,0):V(0,1,0)).normalize(),Y=Z.clone().cross(X);b.push(new THREE.Matrix4().makeBasis(X,Y,Z).setPosition(...p));f();b.pop()}
// stand on a point of the skin with y pointing out of it and x running forward
function on(b,s,x,a,f,out=0){const p=s(x,a,out),y=s.normal(x,a),z=V(1,0,0).cross(y).normalize(),X=y.clone().cross(z);b.push(new THREE.Matrix4().makeBasis(X,y,z).setPosition(p));f(b);b.pop()}
const RV=[[-.002,.0085],[.0022,.0065],[.0030,0]],rivet=b=>b.at(0,0,0,0,0,H).lathe(RV,5,GRN2).pop();
const row=(b,s,x0,x1,a,n,out=0)=>{for(let i=0;i<n;i++)on(b,s,x0+(x1-x0)*(n>1?i/(n-1):0),a,rivet,out)},hoop=(b,s,x,a0,a1,n,out=0)=>{for(let i=0;i<n;i++)on(b,s,x,a0+(a1-a0)*i/(n-1),rivet,out)};
// access panel with fasteners round its edge
function hatch(b,s,xr,ar,o={}){const h=o.h??.009,g=.012*(ar[1]>ar[0]?1:-1)*1.4;plate(b,s,[xr[0]-.012,xr[1]+.012],[ar[0]-g,ar[1]+g],.003,DARK,{nx:o.nx||5,na:o.na||4,bevel:.002,base:0});plate(b,s,xr,ar,h,o.mat||GRN,{nx:o.nx||5,na:o.na||4,bevel:.010});if(o.rivets===0)return;const n=o.rivets||Math.max(3,Math.round((xr[1]-xr[0])/.12)),m=o.m||4,q=.022,k=(ar[1]-ar[0])*.07;
  for(const a of[ar[0]+k,ar[1]-k])row(b,s,xr[0]+q,xr[1]-q,a,n,h);for(const x of[xr[0]+q,xr[1]-q])hoop(b,s,x,ar[0]+k*1.8,ar[1]-k*1.8,m,h)}
// angle round the skin where it reaches height y on the right side
const angleAt=(s,x,y)=>{const o=s.at(x),d=y-o.y,k=d>=0?o.up:o.down,n=d>=0?o.n:o.nb,c=Math.min(1,abs(d)/k)**(n/2);return Math.acos(d>=0?c:-c)};

// ---------- the main shapes
const BODY=skin([ // tail to nose
  {x:-8.18,y:1.53,up:.14,down:.10,w:.07,n:2.4},{x:-7.6,y:1.55,up:.20,down:.27,w:.16,n:2.8},{x:-6.0,y:1.58,up:.29,down:.54,w:.33,n:3.2},{x:-4.2,y:1.64,up:.50,down:.72,w:.54,n:3.6},{x:-2.7,y:1.64,up:.68,down:.88,w:.78,n:4},
  {x:-1.4,y:1.62,up:.75,down:1.07,w:.92,n:4.4,nb:3.8},{x:0,y:1.62,up:.60,down:1.06,w:.93,n:5,nb:3.8},{x:1.6,y:1.62,up:.45,down:.96,w:.92,n:5,nb:3.6},{x:3.0,y:1.60,up:.44,down:.78,w:.87,n:4.4,nb:3.2},{x:3.6,y:1.55,up:.46,down:.62,w:.80,n:3,nb:2.8},
  {x:4.15,y:1.52,up:.44,down:.46,w:.70,n:2.4},{x:4.7,y:1.50,up:.37,down:.34,w:.55,n:2.2},{x:5.15,y:1.49,up:.25,down:.22,w:.36,n:2.1},{x:5.36,y:1.485,up:.145,down:.13,w:.205,n:2},{x:5.45,y:1.48,up:.03,down:.03,w:.04,n:2}]);
const HOUSE=skin([{x:-4.5,y:1.88,up:.16,down:.1,w:.34,n:2.8},{x:-3.6,y:1.92,up:.35,down:.2,w:.58,n:3},{x:-2.6,y:1.96,up:.50,down:.3,w:.78,n:3},{x:-1.5,y:1.98,up:.67,down:.3,w:.88,n:2.9},{x:0,y:2.0,up:.75,down:.3,w:.91,n:2.8},{x:1.0,y:2.0,up:.75,down:.3,w:.905,n:2.7},{x:1.70,y:2.0,up:.71,down:.3,w:.89,n:2.7}]);
const POD=skin([{x:-2.05,y:2.02,up:.20,down:.20,w:.16,n:3},{x:-1.6,y:2.06,up:.33,down:.31,w:.31,n:3},{x:-.8,y:2.10,up:.40,down:.40,w:.39,n:2.8},{x:.1,y:2.12,up:.41,down:.41,w:.41,n:2.5},{x:.55,y:2.12,up:.385,down:.385,w:.385,n:2.2}]),PZ=.98;
const TIP=skin([{x:-1.42,y:1.52,up:.05,down:.05,w:.05,n:3},{x:-1.30,y:1.52,up:.13,down:.13,w:.13,n:4},{x:-.95,y:1.52,up:.17,down:.19,w:.17,n:5},{x:-.15,y:1.52,up:.17,down:.19,w:.17,n:5},{x:.12,y:1.52,up:.12,down:.13,w:.12,n:3},{x:.24,y:1.52,up:.03,down:.03,w:.03,n:2}]),TZ=3.50;
// canopy corners on the right side: flat panes meet at these points
const SILL=1.18,OPEN=[1.66,2.96],e=x=>BODY(x,SILL).toArray();
const C={a0:[3.93,BODY(3.93,0).y+.005,0],a1:BODY(3.54,.90).toArray(),b:e(2.96),d:e(1.66),t0:[2.88,2.655,0],t1:[2.78,2.625,.50],t2:[2.40,2.60,.63],t3:HOUSE(1.62,.74).toArray(),r:[1.62,2.715,0]},L=p=>[p[0],p[1],-p[2]];

function body(){
  const b=new Builder();
  fuselage(b,BODY,(x,a)=>x>OPEN[0]&&x<OPEN[1]&&abs(a)<SILL?null:x>4.13?PANEL:x<-1.2&&abs(a)<.62?GRN2:GRN,{nx:88,na:56,cuts:[...OPEN,4.13],angles:[SILL,-SILL,.62,-.62]});
  fuselage(b,HOUSE,(x,a)=>abs(a)<1.02?GRN2:GRN,{nx:44,na:44,angles:[1.02,-1.02]});
  // radome joint, body frames as thin raised seams with fasteners
  plate(b,BODY,[4.11,4.15],[.02,PI-.02],.006,DARK,{nx:1,na:24,bevel:.006});plate(b,BODY,[4.11,4.15],[-PI+.02,-.02],.006,DARK,{nx:1,na:24,bevel:.006});hoop(b,BODY,4.07,-2.9,2.9,34);hoop(b,BODY,4.19,-2.9,2.9,34);
  for(const x of[-7.1,-6.3,-5.3,-4.55])for(const s of[1,-1]){plate(b,BODY,[x-.02,x+.02],[s*.35,s*2.95],.004,GRN2,{nx:1,na:18,bevel:.006});for(const d of[-.045,.045])hoop(b,BODY,x+d,s*.4,s*2.85,14)}
  for(const s of[1,-1]){row(b,BODY,-7.6,-2.6,s*1.05,46);row(b,BODY,-7.6,-2.4,s*2.25,46);row(b,BODY,-1.2,3.9,s*2.35,40)}
  sides(b,s=>{
    // ---------- body doors and hatches
    hatch(b,BODY,[-4.45,-3.35],[1.72,2.28],{m:5});hatch(b,BODY,[-5.2,-4.65],[1.5,2.05]);hatch(b,BODY,[-6.2,-5.7],[1.4,2.0]);hatch(b,BODY,[-3.25,-2.5],[1.35,2.0],{m:5});
    hatch(b,BODY,[1.05,1.60],[1.42,2.02],{m:5});hatch(b,BODY,[3.12,3.95],[1.20,1.72],{m:5});hatch(b,BODY,[1.15,2.05],[2.08,2.42],{});hatch(b,BODY,[2.15,2.95],[2.08,2.42],{});if(s<0){hatch(b,BODY,[-.1,.95],[1.42,2.02],{m:6});hatch(b,BODY,[-1.2,-.2],[1.55,2.1],{m:6})}
    // armoured lower edge of the cockpit: door panel under the window with handle and hinges
    hatch(b,BODY,[1.72,2.90],[1.36,1.95],{h:.014,m:7,nx:8});on(b,BODY,1.86,1.62,()=>{b.box(0,.016,0,.17,.010,.055,.003,DARK);b.box(.01,.026,0,.12,.012,.022,.003,STEEL)});for(const x of[2.2,2.72])on(b,BODY,x,1.40,()=>b.box(0,.018,0,.09,.018,.04,.004,GRN2));
    // steps and grab rails, tie-down rings
    for(const x of[1.35,2.55])on(b,BODY,x,2.38,()=>b.tube([[-.13,0,0],[-.12,.085,0],[.12,.085,0],[.13,0,0]],.012,DARK,7,12));on(b,BODY,1.33,1.40,()=>b.tube([[-.10,0,0],[-.09,.05,0],[.09,.05,0],[.10,0,0]],.010,GRN2,6,10));
    on(b,BODY,2.15,2.03,()=>{b.box(0,.002,0,.17,.008,.10,.003,GRN2);b.box(0,.008,.01,.13,.006,.06,.002,HOLE)});
    // the round side window of the laser warner, low on each cheek
    on(b,BODY,3.78,1.62,()=>{b.at(0,0,0,0,0,H).lathe([[-.02,.105],[.030,.095],[.045,.075],[.045,.060]],22,GRN2).lathe([[.040,.062],[.055,.035],[.060,0]],22,GLASS).pop()});
    // formation light strip, fuel cap, vents
    on(b,BODY,-3.0,2.18,()=>b.box(0,.004,0,.24,.008,.035,.003,CAN2));on(b,BODY,-1.9,1.35,()=>{b.at(0,0,0,0,0,H).lathe([[0,.085],[.012,.08],[.014,0]],18,GRN2).pop();b.box(0,.018,0,.10,.010,.022,.003,STEEL)});
    for(let i=0;i<8;i++)on(b,BODY,-2.42+i*.045,1.72,()=>b.at(0,.006,0,0,0,.6).box(0,0,0,.036,.005,.22,.001,GRN2).pop());
    // ---------- roof housing: gearbox covers, walkway, handrails, cooling louvres
    hatch(b,HOUSE,[-.95,-.40],[.30,.75],{m:4});hatch(b,HOUSE,[-1.9,-1.02],[.25,.85],{m:5});hatch(b,HOUSE,[-2.9,-1.98],[.25,.90],{m:5});hatch(b,HOUSE,[.45,1.0],[.35,.85],{m:4});plate(b,HOUSE,[-3.4,.2],[.02,.19],.004,PANEL,{nx:16,na:2,bevel:.008});
    row(b,HOUSE,-3.6,1.5,.95,42);hoop(b,HOUSE,1.05,.05,1.35,12);hoop(b,HOUSE,.40,.4,1.1,8);for(let i=0;i<9;i++)on(b,HOUSE,-2.75+i*.055,.55,()=>b.at(0,.009,0,0,0,.45).box(0,0,0,.044,.005,.20,.001,GRN2).pop());
    for(const x of[1.25,-1.45])on(b,HOUSE,x,.60,()=>b.tube([[-.15,0,0],[-.14,.06,0],[.14,.06,0],[.15,0,0]],.010,GRN2,6,10));

    // ---------- engine nacelle, high on the side
    b.at(0,0,PZ);fuselage(b,POD,GRN,{nx:38,na:46,x1:.55,open:true});b.pop();
    b.at(-2.05,2.02,PZ).lathe([[0,0],[0,.17]],20,GRN2).pop();
    // intake lip with the round dust filter standing out in front of it
    b.at(.55,2.12,PZ).lathe([[-.02,.385],[.05,.375],[.075,.352],[.065,.325],[-.02,.310],[-.14,.300]],40,GRN2,[,,,,HOLE]).lathe([[-.13,.31],[-.13,0]],32,HOLE);
    b.lathe([[-.12,.10],[.02,.12],[.05,.20],[.10,.245],[.18,.278],[.27,.285],[.36,.262],[.44,.205],[.49,.125],[.512,.05],[.516,0]],36,DARK);b.lathe([[.255,.2855],[.26,.291],[.285,.290],[.29,.284]],36,GRN2);for(let i=0;i<6;i++){b.at(0,0,0,i/6*TAU+.2,0,0).box(.01,.25,0,.09,.16,.024,.004,GRN2).pop()}for(let i=0;i<14;i++){const a=i/14*TAU;b.at(.06,cos(a)*.364,sin(a)*.364).cyl(-.004,.014,.009,STEEL,6,.002).pop()}b.pop();
    // pipe that carries the dust away from the filter
    b.tube([[.70,1.90,PZ+.12],[.60,1.76,PZ+.17],[.40,1.71,PZ+.19],[.12,1.72,PZ+.20]],.048,GRN2,10,16);
    // cowling doors with latches and hinges, scoop, louvres
    b.at(0,0,PZ);hatch(b,POD,[-.42,.46],[.45,2.05],{h:.010,m:13,nx:7,na:9});hatch(b,POD,[-1.40,-.50],[.45,2.05],{h:.010,m:13,nx:7,na:9});
    for(const x of[-.30,.05,.34,-1.28,-.95,-.62])on(b,POD,x,1.92,()=>{b.box(0,.014,0,.07,.012,.030,.003,GRN2);b.box(.004,.021,0,.04,.004,.010,.001,DARK)});for(const x of[-.2,.25,-1.15,-.7])on(b,POD,x,.52,()=>b.box(0,.013,0,.11,.018,.024,.004,GRN2));
    on(b,POD,-1.05,.95,()=>{b.loft([[.13,0,-.07],[.13,0,.07],[-.13,0,.07],[-.13,0,-.07]],[[.10,.06,-.055],[.10,.06,.055],[-.12,.012,.055],[-.12,.012,-.055]],.006,GRN2);b.box(.118,.030,0,.02,.038,.10,.002,HOLE)});
    for(let i=0;i<7;i++)on(b,POD,-.86+i*.045,1.50,()=>b.at(0,.012,0,0,0,.6).box(0,0,0,.036,.005,.16,.001,GRN2).pop());hoop(b,POD,-1.46,-.2,2.7,22,.001);b.pop();
    // exhaust: a wide duct turned outwards and down, with a cooling ring, and the small cooler outlet behind it
    b.tube([[-1.30,2.10,PZ+.02],[-1.62,2.09,PZ+.06],[-1.86,2.02,PZ+.20],[-2.02,1.90,PZ+.37]],.215,GRN2,26,16);
    aim(b,[-2.02,1.90,PZ+.37],[-.60,-.52,.74],()=>{b.lathe([[-.16,.217],[-.15,.236],[-.02,.244],[.06,.244],[.072,.232],[.06,.205],[-.10,.195]],32,GRN2,[,,,,,HOLE]);b.lathe([[-.09,.20],[-.09,0]],28,HOLE);for(const q of[-.08,0,.08])b.box(.02,q,0,.05,.010,.38,.002,DARK);for(let i=0;i<12;i++){const a=i/12*TAU;b.at(-.08,cos(a)*.240,sin(a)*.240).cyl(-.012,.012,.012,STEEL,6,.003).pop()}});
    aim(b,HOUSE(-2.62,1.22).toArray(),[-.25,.1,1],()=>{b.lathe([[-.10,.135],[.07,.135],[.085,.124],[.07,.112],[-.03,.108]],26,GRN2,[,,,HOLE]);b.lathe([[-.02,.112],[-.02,0]],22,HOLE);for(const q of[-.04,.04])b.box(.03,q,0,.02,.008,.21,.001,DARK)});
    // fillet between nacelle and wing root
    b.loft([[-1.45,1.52,.80],[.40,1.52,.80],[.40,1.52,1.02],[-1.45,1.52,1.02]],[[-1.55,1.95,.80],[.45,1.95,.80],[.45,1.90,1.24],[-1.55,1.88,1.22]],.05,GRN);

    // ---------- stub wing: drooped, with three deep pylons and a pod at the tip
    wing(b,[{le:[.32,1.78,.85],chord:1.62,thick:.24},{le:[.24,1.755,1.30],chord:1.50,thick:.21},{le:[-.02,1.57,3.36],chord:1.02,thick:.13}],(r,t)=>t>.78?GRN2:GRN,{n:14});
    const wy=z=>1.755-(z-1.3)*.0898,lx=z=>.24-(z-1.3)*.126;for(const[z,n]of[[1.45,9],[2.0,8],[2.68,7],[3.22,6]])for(let i=0;i<n;i++)b.at(lx(z)-.22-i*.10,wy(z)+.105-(z-1.3)*.020-i*.004,z).post(0,-.010,0,.008,.012,GRN2,5,.002).pop();beam(b,[-.86,wy(1.4)+.035,1.4],[-.70,wy(3.2)+.022,3.2],.012,.012,GRN2);
    for(const z of PYL){const y=wy(z),x=lx(z);b.prism([[x+.36,y-.02],[x+.38,y-.20],[x+.30,y-.36],[x-.86,y-.36],[x-1.02,y-.22],[x-1.0,y-.02],[x-.3,y+.05],[x+.12,y+.05]],z-.075,z+.075,.022,GRN);b.box(x-.28,y-.375,z,1.02,.05,.12,.012,GRN2);
      for(const q of[-1,1]){for(const dx of[.12,-.18,-.62])b.box(x+dx,y-.20,z+q*.076,.16,.12,.006,.002,GRN2);for(let i=0;i<9;i++)b.at(x+.24-i*.13,y-.30,z+q*.076,q*H,0,0).post(0,-.004,0,.009,.010,GRN2,5,.002).pop()}
      for(const dx of[0,-.50])for(const q of[-1,1]){beam(b,[x+dx,y-.36,z+q*.05],[x+dx,y-.44,z+q*.12],.035,.035,STEEL);b.at(x+dx,y-.445,z+q*.12).post(0,-.02,0,.018,.045,STEEL,8,.004).pop()}b.box(x+.385,y-.13,z,.012,.07,.05,.003,DARK)}
    // self-protection pod: flare launchers under slotted covers, warning sensors, lights
    b.at(0,0,TZ);fuselage(b,TIP,GRN,{nx:28,na:30});for(const x of[-.92,-.12])hoop(b,TIP,x,-2.6,2.6,18);
    on(b,TIP,-.52,H,()=>{b.box(0,.006,0,.58,.018,.26,.006,GRN2);for(let i=0;i<5;i++)for(let k=0;k<3;k++)b.box(-.22+i*.11,.016,-.08+k*.08,.086,.006,.056,.002,HOLE)});on(b,TIP,-.52,PI,()=>{b.box(0,.006,0,.58,.018,.24,.006,GRN2);for(let i=0;i<6;i++)for(let k=0;k<3;k++)b.at(-.235+i*.094,.016,-.074+k*.074,0,0,H).lathe([[0,.030],[.002,0]],8,HOLE).pop()});
    b.box(-.12,1.52,.165,.16,.05,.025,.006,s>0?GLASS:RED);aim(b,[-1.33,1.58,.02],[-.75,.45,.35],()=>{b.cyl(0,.30,.030,DARK,12,.005);b.at(.30,0,0).lathe([[-.03,0],[-.03,.05],[.03,.068],[.055,.06],[.06,0]],18,DARK).pop()});aim(b,[.20,1.50,0],[1,-.1,.35],()=>b.lathe([[-.05,.055],[.04,.052],[.07,.04],[.08,0]],16,DARK));b.pop();

    // ---------- main leg: strut down and out from the bay behind the wing, drag brace, scissor link
    b.loft([[-2.28,.72,.62],[-1.52,.72,.62],[-1.52,.72,.86],[-2.28,.72,.80]],[[-2.32,1.20,.62],[-1.48,1.20,.62],[-1.48,1.20,.955],[-2.32,1.20,.88]],.04,GRN);b.box(-1.92,.722,.70,.56,.012,.20,.003,HOLE);
    beam(b,[-1.66,1.02,.82],[-2.02,.44,1.10],.10,.12,GRN2,[1,0,0],.018);aim(b,[-1.70,.96,.90],[-.36,-.58,.24],()=>{b.cyl(0,.42,.058,GRN2,18,.008);b.cyl(.40,.66,.038,STEEL,16,.004);b.lathe([[.38,.058],[.385,.066],[.42,.066],[.425,.058]],18,DARK)});
    beam(b,[-2.16,.90,.84],[-2.02,.42,1.10],.045,.05,GRN2,[1,0,0],.01);b.tube([[-1.62,.94,.88],[-1.86,.72,.95],[-1.98,.48,1.06],[-2.0,.37,1.16]],.010,DARK,6,14);across(b,-2.0,.35,1.04,()=>{b.cyl(0,.32,.045,STEEL,16,.006);b.cyl(0,.09,.085,GRN2,20,.010)});
    // gear door folded down beside the leg
    b.loft([[-2.45,.80,.90],[-1.50,.80,.94],[-1.50,.82,.955],[-2.45,.82,.915]],[[-2.40,.52,.965],[-1.62,.52,1.0],[-1.62,.52,1.015],[-2.40,.52,.98]],.005,GRN);
  });

  // ---------- gun side (right): the bay, ammunition chute and mount behind the cannon
  hatch(b,BODY,[-1.05,.98],[1.50,2.10],{h:.016,m:7,rivets:16,nx:12,mat:PANEL});b.box(-.05,1.36,.945,.62,.10,.10,.02,GRN2);b.box(-.05,.84,.92,.50,.09,.10,.02,GRN2);for(const x of[-.32,.22])b.box(x,1.10,.935,.07,.50,.06,.012,GRN2);
  for(let i=0;i<9;i++){const u=i/8,p=V(-.62,1.45,.90).lerp(V(-.42,1.15,1.0),u);b.at(p.x-.05*sin(u*PI),p.y,p.z+.05*sin(u*PI),0,0,.55).box(0,0,0,.10,.030,.13,.004,i%2?GUNM:DARK).pop()}
  b.box(1.35,1.02,.90,.60,.16,.03,.008,GRN2);for(let i=0;i<6;i++)b.box(1.12+i*.09,1.02,.918,.05,.12,.006,.002,DARK);

  // ---------- belly: collar for the sensor ball, second small ball, antennas, lights, nose leg
  b.post(4.22,1.00,0,.27,.10,GRN2,32,.012);b.post(4.22,1.06,0,.33,.12,GRN2,32,.02);
  b.post(-.55,.45,0,.14,.14,GRN2,22,.012);b.at(-.55,.36,0,0,0,-H).lathe([[-.16,.12],[-.10,.162],[0,.178],[.10,.148],[.155,.085],[.176,0]],26,GRN).pop();aim(b,[-.45,.34,0],[1,-.25,0],()=>b.lathe([[.06,.075],[.085,.072],[.088,.055],[.080,0]],18,OPT));
  for(const[x,h,c]of[[.95,.18,.24],[-3.3,.30,.22],[-4.9,.20,.20],[1.9,.12,.26]]){const y=BODY(x,PI).y+.02;wing(b,[{le:[x,y,0],chord:c,thick:.03},{le:[x-.10,y-h,0],chord:c*.62,thick:.02}],GRN2,{up:[0,0,1]})}
  hatch(b,BODY,[-1.35,-.80],[2.62,3.12]);hatch(b,BODY,[-1.35,-.80],[-3.12,-2.62]);hatch(b,BODY,[0,.85],[2.62,3.12]);hatch(b,BODY,[0,.85],[-3.12,-2.62]);b.post(-3.9,BODY(-3.9,PI).y-.045,0,.045,.06,RED,14,.01);b.at(1.45,BODY(1.45,PI).y,-.35).post(0,-.05,0,.085,.07,DARK,20,.01).lathe([],3,DARK).pop();
  // nose leg: open bay, two doors, shock strut, twin-wheel axle and scissor link
  b.box(3.02,.795,0,.80,.02,.30,.004,HOLE);sides(b,()=>b.loft([[2.62,.80,.165],[3.42,.86,.165],[3.42,.86,.18],[2.62,.80,.18]],[[2.68,.54,.225],[3.32,.58,.225],[3.32,.58,.24],[2.68,.54,.24]],.005,GRN));
  beam(b,[2.98,.92,0],[2.92,.62,0],.12,.13,GRN2,[1,0,0],.02);b.at(2.96,.86,0,0,0,-H-.09).cyl(0,.38,.055,GRN2,18,.008).cyl(.36,.66,.036,STEEL,16,.004).pop();beam(b,[3.32,.88,0],[2.95,.56,0],.045,.05,GRN2,[0,0,1],.01);beam(b,[2.84,.56,0],[2.72,.42,0],.06,.022,STEEL,[1,0,0]);beam(b,[2.72,.42,0],[2.86,.27,0],.06,.022,STEEL,[1,0,0]);across(b,2.90,.205,-.19,()=>b.cyl(0,.38,.028,STEEL,14,.004));b.box(2.90,.225,0,.09,.13,.08,.014,GRN2);
  b.at(3.08,.60,0).lathe([[-.05,.05],[.02,.062],[.03,.055],[.02,0]],16,DARK,[,,GLASS,WHT]).pop();

  // ---------- tail: swept fin with a long root fillet, rudder tab, tailplane with end plates
  wing(b,[{le:[-5.75,1.70,0],chord:2.55,thick:.12},{le:[-6.35,1.93,0],chord:2.0,thick:.17},{le:[-6.95,2.25,0],chord:1.43,thick:.17},{le:[-7.42,2.95,0],chord:.95,thick:.125},{le:[-7.88,3.64,0],chord:.51,thick:.075},{le:[-7.93,3.69,0],chord:.42,thick:.035}],(r,t)=>t>.74?GRN2:GRN,{up:[0,0,1],n:16});
  wing(b,[{le:[-7.30,1.66,0],chord:1.06,thick:.16},{le:[-7.45,1.42,0],chord:.90,thick:.11},{le:[-7.60,1.30,0],chord:.70,thick:.06}],GRN2,{up:[0,0,1],n:10});b.box(-8.36,2.55,0,.10,.62,.018,.005,GRN2);
  sides(b,s=>{for(const[y,x0,x1,t]of[[2.27,-7.15,-8.05,.082],[2.95,-7.60,-8.15,.060],[3.36,-7.82,-8.22,.045]]){beam(b,[x0,y,t],[x1,y,t*.55],.010,.005,GRN2,[0,0,1],.001);for(let i=0;i<8;i++){const u=(i+.5)/8;b.at(x0+(x1-x0)*u,y+.035,t*(1.0-.45*u)+.001,H,0,0);rivet(b);b.pop()}}
    // tailplane
    wing(b,[{le:[-4.95,1.78,.30],chord:.98,thick:.13},{le:[-5.12,1.76,1.50],chord:.72,thick:.085}],(r,t)=>t>.72?GRN2:GRN,{n:11});for(const z of[.62,1.05])for(let i=0;i<6;i++){b.at(-5.22-i*.09,1.822-.012*z,z);rivet(b);b.pop()}
    wing(b,[{le:[-5.22,2.22,1.50],chord:.46,thick:.03},{le:[-5.02,2.10,1.51],chord:.74,thick:.055},{le:[-4.96,1.74,1.525],chord:.86,thick:.065},{le:[-5.06,1.36,1.53],chord:.76,thick:.055},{le:[-5.32,1.22,1.53],chord:.44,thick:.03}],(r,t)=>t>.76?GRN2:GRN,{up:[0,0,1],n:10});
    beam(b,[-5.02,1.74,1.562],[-5.72,1.74,1.55],.012,.006,GRN2,[0,0,1],.001);for(let i=0;i<7;i++){b.at(-5.10-i*.095,1.78,1.556,H,0,0);rivet(b);b.pop()}b.box(-5.36,2.215,1.50,.14,.05,.035,.008,DARK)});
  b.box(-8.385,3.02,0,.05,.11,.05,.010,WHT);b.post(-8.10,3.69,0,.028,.06,RED,12,.008);sides(b,()=>aim(b,[-8.10,1.62,.06],[-.8,.1,.6],()=>b.lathe([[-.04,.05],[.05,.05],[.08,.036],[.088,0]],14,DARK)));
  b.tube([[-7.05,2.42,0],[-6.75,2.62,0],[-6.45,2.62,0]],.008,DARK,5,8);b.box(-7.70,1.27,0,.44,.05,.05,.012,DARK);

  // ---------- spine: antennas, beacon, equipment box, upper radar dish
  wing(b,[{le:[-3.55,2.20,0],chord:.42,thick:.10},{le:[-3.72,2.52,0],chord:.26,thick:.06}],GRN2,{up:[0,0,1]});b.box(-3.05,2.36,0,.52,.16,.26,.03,GRN);b.box(-2.785,2.37,0,.012,.10,.20,.002,HOLE);wing(b,[{le:[-4.75,2.05,0],chord:.24,thick:.028},{le:[-4.88,2.42,0],chord:.15,thick:.018}],GRN2,{up:[0,0,1]});b.post(-2.25,2.48,0,.055,.05,GRN2,16);b.post(-2.25,2.53,0,.042,.06,RED,16,.014);
  b.post(1.18,2.70,0,.05,.10,GRN2,14);b.post(1.18,2.79,0,.165,.045,DARK,28,.018);b.post(1.18,2.83,0,.10,.03,DARK,22,.010);wing(b,[{le:[.78,2.72,.30],chord:.20,thick:.024},{le:[.70,2.93,.30],chord:.12,thick:.016}],GRN2,{up:[0,0,1]});
  // ---------- gearbox top and the fixed foot of the mast
  b.at(0,0,0,0,0,H).lathe([[2.62,.44],[2.76,.42],[2.80,.36],[2.86,.25],[2.92,.235],[2.94,.22],[2.94,0]],40,GRN2,[GRN]).pop();for(let i=0;i<16;i++){const a=i/16*TAU;b.post(cos(a)*.385,2.775,sin(a)*.385,.013,.022,STEEL,6,.003)}for(let i=0;i<3;i++){const a=i/3*TAU+.4;beam(b,[cos(a)*.36,2.76,sin(a)*.36],[cos(a)*.20,3.0,sin(a)*.20],.05,.05,STEEL);aim(b,[cos(a)*.30,2.72,sin(a)*.30],[0,1,0],()=>b.cyl(0,.17,.045,DARK,14,.006))}

  // ---------- cockpit frames: heavy bars where the flat panes meet
  const F=(p,q,w=.058,h=.045,up=[0,1,0])=>beam(b,p,q,w,h,GRN,up,.009);
  F(C.a0,C.t0,.062,.05);sides(b,()=>{F(C.a0,C.a1,.07,.05);F(C.a1,C.b,.07,.05);F(C.a1,C.t1,.062,.05,[1,0,1]);F(C.t0,C.t1,.07,.05);F(C.t1,C.t2,.06,.05);F(C.t2,C.t3,.06,.05);beam(b,C.b,C.t2,.075,.05,GRN,[0,0,1],.009);F(C.b,C.d,.06,.06);
    beam(b,C.d,C.t3,.09,.05,GRN,[0,0,1],.012);
    // roof between the side windows
    b.loft([C.t0,C.t1,C.t3,C.r].map(p=>[p[0],p[1]-.012,p[2]]),[C.t0,C.t1,C.t3,C.r].map(p=>[p[0],p[1]+.018,p[2]]),.006,GRN);b.loft([C.t1,C.t2,C.t3].map(p=>[p[0],p[1]-.012,p[2]]),[C.t1,C.t2,C.t3].map(p=>[p[0],p[1]+.018,p[2]]),.004,GRN);
    for(const[p,q,n,o]of[[C.b,C.d,10,[0,.02,.032]],[C.b,C.t2,7,[0,.01,.028]],[C.t2,C.t3,7,[0,.022,.012]],[C.a1,C.t1,8,[.02,.018,.02]],[C.a0,C.a1,6,[.01,.027,0]]])for(let i=0;i<n;i++){const u=(i+.5)/n,m=V(...p).lerp(V(...q),u).add(V(...o));aim(b,m.toArray(),V(...o).toArray(),()=>b.lathe(RV,5,GRN2))}
    // wiper, and air speed probe on the nose
    const on2=(u,v)=>V(...C.a0).lerp(V(...C.a1),u).lerp(V(...C.t0).lerp(V(...C.t1),u),v).add(V(.024,.030,.008)).toArray();b.tube([[C.a0[0]-.08,2.045,.16],on2(.23,.10),on2(.18,.38),on2(.14,.66)],.008,DARK,5,10);beam(b,on2(.23,.20),on2(.09,.86),.012,.012,DARK);b.box(C.a0[0]-.10,2.02,.16,.07,.05,.07,.012,DARK);
    b.tube([[4.02,1.94,.22],[4.06,2.08,.24],[4.20,2.12,.24],[4.36,2.12,.24]],.013,DARK,7,10)});
  plate(b,HOUSE,[1.52,1.60],[-1.45,1.45],.010,GRN2,{nx:1,na:26,bevel:.01});hoop(b,HOUSE,1.56,-1.4,1.4,26,.010);

  // ---------- inside: floor, side walls, rear wall, two seats
  b.box(2.30,1.22,0,1.40,.04,1.56,.004,DARK);sides(b,s=>{b.loft([[1.64,1.22,.80],[3.0,1.22,.76],[3.0,1.22,.78],[1.64,1.22,.82]],[[1.64,1.94,.855],[3.0,1.90,.81],[3.0,1.90,.83],[1.64,1.94,.875]],.002,DARK);b.box(2.42,1.86,.755,.82,.10,.14,.010,DARK);for(let i=0;i<11;i++)for(const z of[.72,.755,.79])b.box(2.06+i*.072,1.915,z,.018,.016,.014,.002,i%4===1?WHT:STEEL);
    b.tube([[2.05,1.90,.72],[2.10,2.02,.68],[2.22,2.06,.66]],.016,DARK,7,8);b.at(2.25,2.07,.66).box(0,0,0,.09,.05,.05,.012,DARK).pop();
    // seat with armoured back, cushions, belts and headrest
    const z=.40;b.box(2.12,1.60,z,.48,.12,.46,.03,OLV);b.box(2.12,1.42,z,.40,.26,.40,.02,DARK);b.at(1.84,2.02,z,0,0,.12).box(0,0,0,.10,.76,.46,.03,OLV).box(-.06,.02,0,.05,.86,.54,.02,DARK).box(.01,.46,0,.09,.18,.28,.03,OLV).pop();for(const q of[-.10,.10])b.box(1.915,1.96,z+q,.012,.56,.045,.004,STRAP);
    // control stick
    b.tube([[2.52,1.26,z],[2.56,1.56,z],[2.50,1.82,z]],.015,DARK,7,8);b.at(2.50,1.88,z,0,0,.2).box(0,0,0,.045,.14,.042,.012,DARK).box(.012,.06,0,.03,.03,.05,.006,DARK).box(-.022,.045,0,.010,.018,.018,.003,RED).pop();
    for(const q of[-.11,.11])b.at(2.90,1.42,z+q,0,0,.5).box(0,0,0,.03,.16,.10,.006,STEEL).pop()});
  // instrument panel across both seats: hood, five screens with buttons, dials, centre console
  const PX=2.93;b.loft([[PX-.02,1.55,-.79],[PX-.02,1.55,.79],[PX+.04,2.165,.60],[PX+.04,2.165,-.60]],[[PX+.10,1.55,-.79],[PX+.10,1.55,.79],[PX+.14,2.165,.60],[PX+.14,2.165,-.60]],.010,DARK);
  b.loft([[PX-.07,2.165,-.64],[PX-.07,2.165,.64],[3.50,2.045,.50],[3.50,2.045,-.50]],[[PX-.07,2.185,-.64],[PX-.07,2.185,.64],[3.50,2.070,.50],[3.50,2.070,-.50]],.008,STRAP);
  const px=y=>PX-.02+(y-1.55)/.615*.06;for(const[z,w]of[[-.475,.205],[-.245,.205],[0,.235],[.245,.205],[.475,.205]]){const y=2.035,X=px(y);b.at(X,y,z,0,0,-.097);b.box(-.008,0,0,.022,.215,w,.006,GUNM);b.box(-.021,.004,0,.004,.150,w-.062,.002,GLASS);for(let i=0;i<5;i++)for(const q of[-1,1])b.box(-.021,q*.093,(i-2)*w*.165,.008,.012,.018,.002,STEEL);for(const q of[-1,1])for(let i=0;i<3;i++)b.box(-.021,(i-1)*.042,q*(w/2-.014),.008,.016,.011,.002,STEEL);b.pop()}
  for(const z of[-.60,-.44,-.28,.28,.44,.60]){const y=1.83;b.at(px(y)-.004,y,z,0,0,-.097).lathe([[-.012,0],[-.012,.050]],20,HOLE).lathe([[-.010,.050],[-.018,.056],[.004,.062]],20,STEEL).box(-.014,.014,0,.003,.040,.005,.0005,WHT).pop()}
  b.box(2.66,1.70,0,.66,.36,.20,.014,DARK);for(let i=0;i<7;i++)for(const z of[-.06,-.02,.02,.06])b.box(2.40+i*.078,1.886,z,.022,.016,.020,.002,(i+z*50)%3===0?STEEL:GUNM);for(const z of[-.04,.04])b.at(2.64,1.93,z,0,0,-.3).box(0,0,0,.018,.12,.022,.004,STEEL).box(0,.06,0,.034,.03,.034,.008,DARK).pop();
  // head-up display in front of the pilot on the left: projector box, two posts, empty glass frame
  b.at(3.02,2.20,-.36);b.box(.02,.015,0,.26,.07,.17,.012,GUNM);b.at(.02,.052,0,0,0,H).lathe([[0,.058],[.012,.055],[.010,.046]],22,DARK).lathe([[.004,.048],[.005,0]],22,GLASS).pop();for(const z of[-.098,.098])beam(b,[-.05,.02,z],[.03,.33,z],.010,.020,GUNM,[1,0,0]);beam(b,[-.048,.075,-.1],[-.048,.075,.1],.010,.010,GUNM);beam(b,[.03,.33,-.103],[.03,.33,.103],.010,.012,GUNM);b.pop();
  // magnetic compass on the middle post, roof switch panel
  b.at(3.12,2.44,.0);b.box(0,0,0,.08,.085,.085,.016,DARK);b.box(-.042,0,0,.006,.05,.058,.002,GLASS);b.pop();b.box(2.30,2.600,0,.62,.05,.36,.012,DARK);for(let i=0;i<8;i++)for(let k=0;k<5;k++)b.box(2.06+i*.066,2.572,-.12+k*.06,.018,.018,.014,.002,(i+k)%5===0?WHT:STEEL);
  return b}

// each pane is very slightly domed, as pressed sheet is, so the low sun makes a glint on it rather than one flat flash
function glazing(b){const pane=(q,out)=>{const P=q.map(p=>V(...p)),O=V(...out),n=P[2].clone().sub(P[0]).cross(P[3].clone().sub(P[1])).normalize();if(n.dot(O)<0)n.negate();
    const N=7,du=P[1].clone().sub(P[0]).normalize(),dv=n.clone().cross(du),k=dv.dot(P[3].clone().sub(P[0]))>0?.30:-.30,at=(i,j)=>{const u=i/N,v=j/N,c=P[0].clone().lerp(P[1],u).lerp(P[3].clone().lerp(P[2],u),v);return{p:c.addScaledVector(n,.022*16*u*(1-u)*v*(1-v)),n:n.clone().addScaledVector(du,.30*(u-.5)).addScaledVector(dv,k*(v-.5)).normalize()}};
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){const f=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];if(f[1].p.clone().sub(f[0].p).cross(f[3].p.clone().sub(f[0].p)).dot(n)<0)f.reverse();b.fan(f.map(k=>k.p),f.map(k=>k.n),GLASS,0)}};
  for(const[q,o]of[[[C.a0,C.a1,C.t1,C.t0],[1,1,.3]],[[C.a1,C.b,C.t2,C.t1],[.5,.5,1]],[[C.b,C.d,C.t3,C.t2],[0,.3,1]]]){pane(q,o);pane(q.map(L),L(o))}}

// ---------- moving parts, each drawn at its true height
const PYL=[1.62,2.32,2.98],GZ=1.10,TURRET=[-.05,1.10,GZ],GUN=[-.05,1.10,GZ],LOW=[0,3.27,0],TOP=[0,4.58,0],WHEEL=[-2.0,.35,1.33],NWHEEL=[2.90,.205,.14],BALL=[4.22,.76,0];
// mount: an upright bracket on the fuselage side that turns a few degrees, with the gun's trunnions in it
function turret(b){const[x,y,z]=TURRET;b.post(x,y-.24,z,.075,.05,STEEL,20,.008);b.post(x,y+.18,z,.075,.05,STEEL,20,.008);for(const q of[-1,1])b.box(x,y,z+q*.118,.16,.40,.028,.010,GRN2);b.box(x,y+.185,z,.20,.035,.27,.010,GRN2);b.box(x,y-.185,z,.20,.035,.27,.010,GRN2);
  for(const q of[-1,1])across(b,x,y,z+q*.132,()=>b.cyl(-.016,.016,.055,STEEL,18,.004));for(const q of[-1,1])for(const dy of[.14,-.14])for(const dx of[-.05,.05])across(b,x+dx,y+dy,z+.130,()=>b.cyl(0,.012,.012,STEEL,6,.002));b.box(x-.02,y+.23,z-.08,.12,.06,.14,.010,DARK);b.box(x-.02,y-.25,z-.08,.12,.06,.14,.010,DARK)}
// 30 mm cannon: long receiver, twin feed on top, recoil springs, slim barrel with a slotted brake
function gun(b){const[x,y,z]=GUN;b.at(x,y,z);b.box(-.30,0,0,1.10,.17,.15,.016,GUNM);b.box(-.34,.098,0,.80,.05,.11,.010,GUNM);b.box(-.88,-.005,0,.10,.13,.12,.018,DARK);b.box(.02,.105,0,.24,.07,.17,.012,GUNM);b.box(.02,.142,-.045,.18,.02,.055,.004,DARK);b.box(.02,.142,.045,.18,.02,.055,.004,DARK);b.box(-.10,-.105,0,.52,.05,.10,.010,DARK);
  for(let i=0;i<6;i++)b.box(-.62+i*.07,.01,.077,.022,.09,.008,.002,DARK);for(let i=0;i<5;i++)across(b,-.70+i*.20,-.055,.074,()=>b.cyl(0,.012,.012,STEEL,6,.002));across(b,-.18,.03,.074,()=>b.cyl(0,.05,.034,STEEL,14,.005));b.box(.28,0,0,.14,.14,.13,.014,GUNM);
  for(const q of[-1,1])b.at(.10,-.075,q*.052).cyl(0,.62,.020,STEEL,12,.004).pop();b.at(.68,-.03,0).lathe([[0,.030],[0,.075],[.05,.075],[.05,.030]],20,GUNM).pop();
  b.at(.32,0,0).lathe([[0,0],[0,.052],[.10,.050],[.11,.042],[.40,.040],[.41,.034],[1.62,.027],[1.63,.037],[1.66,.037],[1.67,.030],[1.72,.030],[1.73,.044],[1.93,.044],[1.94,.038],[1.94,.0155],[1.72,.0155],[1.72,0]],20,GUNM,[,,,,,,,,,,,,,,HOLE,HOLE]).pop();for(let r=0;r<3;r++)for(const q of[-1,1])b.box(2.10+r*.055,0,q*.041,.026,.030,.010,.001,HOLE);
  b.at(1.18,0,0).lathe([[0,.035],[.002,.050],[.05,.050],[.052,.034]],18,GUNM).pop();b.pop()}
// rotor head: hub body, three long blade grips with bolts, pitch arms and upright rods to the turning ring below it
function hub(b,y,top){const ring=y-(top?.62:.27),r0=top?.085:.135;b.post(0,top?3.52:2.90,0,r0,top?1.30:.42,STEEL,24,.004);if(!top){b.post(0,y+.10,0,.115,.14,GRN2,26,.010);b.post(0,y+.22,0,.15,.03,STEEL,26,.006)}
  b.post(0,y-.13,0,.17,.26,GRN2,30,.018);b.post(0,y-.085,0,.225,.045,STEEL,32,.010);b.post(0,y+.045,0,.225,.045,STEEL,32,.010);for(let i=0;i<9;i++){const a=(i+.5)/9*TAU;b.post(cos(a)*.198,y+.088,sin(a)*.198,.014,.02,STEEL,6,.004)}
  // turning ring with its ball bearing
  b.post(0,ring-.045,0,.205,.045,DARK,32,.008);b.post(0,ring,0,.225,.05,STEEL,32,.010);b.post(0,ring+.05,0,.13,.10,GRN2,24,.012);if(top){b.post(0,ring-.16,0,.15,.12,GRN2,26,.012);b.post(0,ring-.30,0,.105,.15,DARK,22,.010)}
  for(let i=0;i<3;i++){b.at(0,0,0,0,i*TAU/3,0);
    // grip: forked root, box housing with a row of bolts each side, blade cuff
    b.box(0,y,.27,.15,.13,.16,.018,STEEL);b.post(0,y-.095,.30,.040,.19,STEEL,16,.006);b.loft([[-.075,y-.070,.34],[.075,y-.070,.34],[.075,y+.070,.34],[-.075,y+.070,.34]],[[-.058,y-.052,.98],[.058,y-.052,.98],[.058,y+.052,.98],[-.058,y+.052,.98]],.016,GRN2);
    for(let k=0;k<5;k++)for(const q of[-1,1])b.at(q*(.073-.003*k),y,.42+k*.115,0,0,-q*H).post(0,-.004,0,.015,.014,STEEL,6,.003).pop();for(let k=0;k<4;k++)b.post(0,y+.062-.003*k,.45+k*.13,.017,.018,STEEL,8,.003);
    b.at(0,y,0,0,-H,0).lathe([[.96,.050],[.965,.070],[1.02,.070],[1.025,.050]],18,STEEL).pop();b.box(0,y,1.09,.13,.10,.16,.016,GRN2);for(const q of[-.036,.036])b.post(q,y-.062,1.10,.017,.124,STEEL,8,.004);
    // pitch arm, upright rod with rod ends, short link lower down
    b.loft([[.05,y-.03,.46],[.05,y-.03,.58],[.05,y+.02,.58],[.05,y+.02,.46]],[[.245,y-.045,.30],[.245,y-.045,.36],[.245,y-.005,.36],[.245,y-.005,.30]],.008,GRN2);b.bar([.235,y-.02,.32],[.205,ring+.03,.10],.014,STEEL,8);for(const[px,py,pz]of[[.235,y-.03,.32],[.205,ring+.03,.10]])b.at(px,py,pz).lathe([[-.024,.012],[-.018,.028],[.018,.028],[.024,.012]],12,DARK).pop();
    if(top){b.bar([-.17,ring+.02,.13],[-.17,y-.05,.13],.011,STEEL,7);beam(b,[-.10,ring-.05,.16],[-.17,ring+.17,.23],.05,.022,GRN2,[0,0,1]);beam(b,[-.17,ring+.17,.23],[-.05,ring+.30,.08],.05,.022,GRN2,[0,0,1])}
    else beam(b,[-.10,ring+.02,.18],[-.12,y-.08,.20],.05,.024,STEEL,[0,0,1]);
    // drag damper beside the grip
    b.at(-.115,y+.01,.60,0,-H,0).lathe([[-.24,0],[-.24,.024],[-.22,.034],[.02,.034],[.03,.019],[.20,.017],[.20,0]],14,DARK).pop();b.pop()}
  // the upper head carries a three-armed spider on top with rods down through the hub
  if(top){b.post(0,y+.06,0,.12,.16,GRN2,24,.012);b.post(0,y+.20,0,.075,.10,STEEL,20,.008);for(let i=0;i<3;i++){b.at(0,0,0,0,i*TAU/3+.5,0);b.loft([[-.045,y+.255,.03],[.045,y+.255,.03],[.045,y+.315,.03],[-.045,y+.315,.03]],[[-.026,y+.275,.27],[.026,y+.275,.27],[.026,y+.31,.27],[-.026,y+.31,.27]],.008,GRN2);b.bar([0,y+.28,.25],[0,y+.02,.215],.013,STEEL,8);b.post(0,y+.262,.25,.025,.062,DARK,12,.005);b.pop()}b.post(0,y+.30,0,.055,.07,DARK,18,.012)}}
// blade: slim spar near the head, a step out to the full width, tip swept back
function blade(b,y,flip){b.push(new THREE.Matrix4().makeScale(flip,1,1));const at=r=>y-.0052*r*r,N=[[1.08,.17,.07],[1.45,.17,.060],[1.88,.20,.052],[1.94,.50,.052],[2.6,.53,.060],[3.4,.53,.060],[4.3,.53,.058],[5.2,.53,.056],[6.1,.53,.052],[6.70,.53,.046],[6.95,.45,.036],[7.12,.35,.026],[7.243,.22,.014]];
  wing(b,N.map(([r,c,t])=>({le:[.115+(r>1.9?.02:0)-(r>6.7?.36*((r-6.7)/.543)**1.15:0),at(r),r],chord:c,thick:t,twist:.09-.021*r})),(r,t)=>t<.10?STEEL:DARK,{n:9});
  for(const r of[2.02,2.16])for(const x of[.04,-.06])b.post(x,at(r)+.010+(x-.12)*.045,r,.014,.022,STEEL,6,.003);b.pop()}
function tyre(b,p,r,w){across(b,p[0],p[1],p[2],()=>{const h=w/2;b.lathe([[-h*.55,r*.52],[-h*.95,r*.66],[-h,r*.80],[-h*.82,r*.94],[-h*.45,r*.995],[-h*.40,r*.97],[-h*.30,r],[-h*.05,r],[0,r*.97],[h*.05,r],[h*.30,r],[h*.40,r*.97],[h*.45,r*.995],[h*.82,r*.94],[h,r*.80],[h*.95,r*.66],[h*.55,r*.52]],40,RUB);
  b.lathe([[-h*.62,0],[-h*.62,r*.40],[-h*.75,r*.55],[h*.75,r*.55],[h*.62,r*.40],[h*.35,r*.34],[h*.35,r*.17],[h*.70,r*.15],[h*.74,0]],32,GRN2);for(let i=0;i<8;i++){const a=i/8*TAU;b.at(h*.35,cos(a)*r*.26,sin(a)*r*.26).lathe([[0,r*.055],[.003,0]],10,HOLE).pop();b.at(h*.64,cos(a)*r*.47,sin(a)*r*.47).cyl(0,.010,r*.03,STEEL,6,.002).pop()}})}
// main sensor ball under the nose: ribbed drum with a flat face of six windows
function ball(b){const[x,y]=BALL,R=.33;b.at(x,y,0,0,0,H).lathe([[-R,0],[-R*.97,R*.25],[-R*.80,R*.60],[-R*.50,R*.866],[-R*.2,R*.98],[0,R],[R*.25,R*.968],[R*.55,R*.835],[R*.80,R*.62],[R*.86,R*.62]],44,GRN).pop();
  sides(b,()=>across(b,x,y,R*.90,()=>{b.lathe([[-.05,.19],[.045,.18],[.055,.165],[.055,0]],28,GRN2);for(let i=0;i<8;i++){const a=i/8*TAU;b.at(.055,cos(a)*.14,sin(a)*.14).cyl(-.004,.008,.010,STEEL,6,.002).pop()}}));
  b.at(x,y,0,0,0,-.03);b.loft([[.10,-.215,-.235],[.10,-.215,.235],[.10,.215,.235],[.10,.215,-.235]],[[.325,-.19,-.205],[.325,-.19,.205],[.325,.19,.205],[.325,.19,-.205]],.03,GRN);
  for(const[dy,dz,r,m]of[[.105,-.125,.062,GLASS],[.105,.02,.074,OPT],[.110,.145,.046,GLASS],[-.075,-.115,.080,GLASS],[-.090,.045,.056,OPT],[-.070,.150,.044,GLASS]])b.at(.318,dy,dz).lathe([[-.01,r+.012],[.018,r+.010],[.022,r+.003],[.012,r-.002]],24,DARK).lathe([[.012,r],[.015,r*.5],[.016,0]],24,m).pop();b.pop();b.box(x-.04,y+.02,0,.012,.10,2*R+.012,.003,GRN2)}
// stores
const TUBE=[-.52,1.06,2.32],PODP=[-.12,1.02,1.62],IGLA=[-.24,1.08,2.98];
function tube(b){b.at(...TUBE);b.lathe([[-1.43,0],[-1.43,.055],[-1.42,.068],[-1.30,.070],[-1.29,.082],[-1.20,.082],[-1.19,.072],[1.16,.072],[1.17,.082],[1.25,.082],[1.26,.074],[1.40,.074],[1.415,.066],[1.43,.030],[1.434,0]],22,OLV,[HOLE,DARK,DARK,DARK,DARK,DARK,,DARK,DARK,DARK,DARK,DARK,DARK,DARK]);for(const x of[-.62,.52])b.at(x,0,0).lathe([[0,.072],[.001,.077],[.045,.077],[.046,.072]],22,STEEL).pop();b.box(-.1,.076,0,.30,.018,.03,.004,DARK);b.pop()}
function pod(b){b.at(...PODP);const r=.26;b.lathe([[-.98,r*.72],[-.97,r*.80],[-.62,r*.97],[-.50,r],[.70,r],[.74,r*.965],[.745,r*.90]],38,GRN);b.lathe([[-.975,0],[-.975,r*.74]],34,DARK);b.lathe([[.738,r*.95],[.738,0]],36,GRN2);for(const x of[-.52,-.05,.38])b.at(x,0,0).lathe([[-.02,r],[-.018,r+.006],[.018,r+.006],[.02,r]],36,GRN2).pop();
  const T=[];for(let i=0;i<1;i++)T.push([0,0]);for(let i=0;i<6;i++)T.push([.095,i*PI/3+.2]);for(let i=0;i<13;i++)T.push([.196,i/13*TAU+.13]);T.forEach(([q,a],i)=>{b.at(.738,cos(a)*q,sin(a)*q).lathe([[-.01,.0465],[.014,.0465],[.014,.041],[.002,.041]],12,DARK);i%6===4?b.lathe([[.002,.0415],[.003,0]],12,HOLE):b.lathe([[0,.040],[.035,.030],[.075,.011],[.082,0]],12,OLV);b.pop()});for(let i=0;i<7;i++){const a=i/6*TAU,q=i<6?.11:0;b.at(-.976,cos(a)*q,sin(a)*q).lathe([[-.006,0],[-.006,.040],[.01,.040]],12,HOLE).pop()}
  for(const x of[-.27,.23])b.box(x,r+.018,0,.08,.05,.055,.006,STEEL);b.pop()}
function igla(b){b.at(...IGLA);b.lathe([[-.82,0],[-.82,.036],[-.80,.045],[-.60,.045],[-.59,.038],[.62,.038],[.63,.050],[.78,.050],[.80,.044],[.80,0]],18,OLV,[HOLE,DARK,DARK,DARK,,DARK,DARK,DARK,GLASS]);b.at(.52,-.07,0).lathe([[-.10,0],[-.10,.028],[.10,.028],[.11,0]],12,DARK).pop();b.pop()}
// launcher frames that hold the tubes, one on the right and one on the left
function racks(b){sides(b,()=>{const[x,,z]=TUBE,X=-.10;b.box(X-.20,1.235,z,1.10,.07,.12,.012,GRN2);b.box(X-.20,1.155,z,.80,.10,.05,.008,STEEL);for(const dx of[.18,-.62]){b.box(X+dx,1.165,z,.09,.035,.60,.008,GRN2);b.box(X+dx,.945,z,.05,.44,.045,.008,GRN2);b.box(X+dx,.735,z,.09,.030,.56,.008,GRN2);for(const q of[-1,1])b.box(X+dx,.95,z+q*.285,.06,.42,.016,.004,GRN2)}
    const[ix,iy,iz]=IGLA;b.box(ix+.02,1.18,iz,.70,.06,.10,.010,GRN2);for(const dx of[.25,-.28])b.box(ix+dx,iy+.055,iz,.07,.05,.30,.008,GRN2);
    b.box(-.17,1.325,1.62,.80,.05,.09,.010,GRN2)})}

export function build(){
  const mat=skinMat(meta,Object.values(PAINT.russia)),root=new THREE.Group(),craft=new THREE.Group();craft.name='airframe';craft.position.x=SHIFT;root.add(craft);
  const geo=f=>{const b=new Builder();return(f(b)||b).geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  // hang(geometry, name, pivot): a part that turns about its pivot but keeps ground-level coordinates for the paint
  const hang=(g,n,p,parent=craft,from=[0,0,0])=>{const G=new THREE.Group(),m=mesh(g,n+'_mesh');G.name=n;G.position.set(...p.map((v,i)=>v-from[i]));m.position.set(...p.map(v=>-v));G.add(m);parent.add(G);return G};
  const hull=mesh(body().geometry(),'body'),glass=mesh(geo(glazing),'glazing');craft.add(hull,glass,mesh(geo(racks),'launch_racks'));
  const T=hang(geo(turret),'turret',TURRET),G=hang(geo(gun),'gun',GUN,T,TURRET);hang(geo(ball),'sensor_ball',BALL);
  // two rotors on one mast, turning opposite ways, so their blades are mirror images. The three blades of a rotor share one shape
  const rotor=(name,p,top,rest)=>{const R=hang(geo(b=>hub(b,p[1],top)),name,p),g=geo(b=>blade(b,p[1],top?-1:1));for(let i=0;i<3;i++){const h=new THREE.Group(),m=mesh(g,`${name}_blade_${i+1}`);m.position.y=-p[1];h.rotation.y=i*TAU/3;h.add(m);R.add(h)}R.rotation.y=rest;return R};
  const lower=rotor('lower_rotor',LOW,false,.35),upper=rotor('upper_rotor',TOP,true,.96);
  // wheels: the two main wheels share a shape, and so do the two small ones on the nose leg
  const wheels=(g,p,n)=>{for(const s of[1,-1]){const w=new THREE.Group(),m=mesh(g,n+'_mesh');w.name=n+'_'+(s>0?'right':'left');w.position.set(p[0],p[1],s*p[2]);if(s<0)m.rotation.y=PI;m.position.set(-s*p[0],-p[1],-s*p[2]);w.add(m);craft.add(w)}};
  wheels(geo(b=>tyre(b,WHEEL,.35,.24)),WHEEL,'main_wheel');wheels(geo(b=>tyre(b,NWHEEL,.205,.12)),NWHEEL,'nose_wheel');
  // stores: each missile is its own part so the game can take it away
  const tg=geo(tube),pg=geo(pod),ig=geo(igla);let n=0,k=0;for(const s of[1,-1]){const put=(g,name,p,dy,dz)=>{const m=mesh(g,name);m.position.set(0,dy,(s>0?0:-2*p[2])+dz);craft.add(m)};
    for(const dy of[-.235,0])for(const dz of[-.19,0,.19])put(tg,'missile_'+(++n),TUBE,dy,dz);put(pg,'rocket_pod_'+(s>0?'right':'left'),PODP,0,0);for(const dz of[-.10,.10])put(ig,'air_missile_'+(++k),IGLA,0,dz)}
  // worn markings, laid on the skin
  const ink='#b9a24a',grey='#8f918a',text=(t,c)=>(g,w,h)=>{g.fillStyle=c;g.font=`700 ${h*.92}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54)},star=(g,w,h)=>{const p=(R,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-H,r=i%2?R*.382:R;g[i?'lineTo':'moveTo'](w/2+cos(a)*r,h*.53+sin(a)*r)}g.fill()};p(w*.48,grey);p(w*.39,'#5c1f1a')};
  const drape=(d,x,y,w,h,s,sk,oz=0,out=.006)=>{const N=12,M=6,g=new THREE.PlaneGeometry(w,h,N,M),p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){const X=x+s*p.getX(i),a=s*angleAt(sk,X,y+p.getY(i)),c=sk(X,a,out),k=sk.normal(X,a);p.setXYZ(i,c.x,c.y,c.z+s*oz);q.setXYZ(i,k.x,k.y,k.z)}d.geometry=g;d.name='marking';craft.add(d)};
  const sg=new THREE.PlaneGeometry(.34,.34);for(const s of[1,-1]){drape(decal(text('52',ink),.40,.32,256,3+s),.03,2.13,.40,.32,s,POD,PZ,.017);
    const d=decal(star,.34,.34,256,8+s);d.geometry=sg;d.name='marking';d.position.set(-7.93,2.72,s*.0665);d.rotation.set(-s*.045,s>0?-.055:PI+.055,0);craft.add(d)}
  // anchors: the pilot's eye in the left seat, and where shells leave the gun
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(2.18,2.41,-.36);craft.add(eye);muzzle.position.set(2.28,0,0);G.add(muzzle);
  return{root,skin:true,body:hull,glazing:glass,rotors:[{node:lower,name:'lower_rotor',axis:'y',diameter:14.5,speed:29,rest:.35},{node:upper,name:'upper_rotor',axis:'y',diameter:14.5,speed:-29,rest:.96}],turret:T,gun:G,eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
