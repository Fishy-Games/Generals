// KamAZ-6350 Mustang eight-wheeled supply truck: drop-side cargo body with its canvas half rolled back. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,CANVAS} from '../../../core/surface.js';
import {RunningGear} from '../../../core/running.js';
import * as K from '../../../core/base.js';
import * as N from '../../../core/base-neutral.js';

export const meta={
  id:'kamaz-6350',name:'KamAZ Supply Truck',faction:'russia',kind:'vehicle',
  twin:'hemtt',
  versions:['Damaged','Destroyed'], // made in wreck.js
  size:{hull:9.83,width:2.55,overall:9.83},   // published, in metres
  contact:[4.35,1.15],shelter:[1.20,1.40],
  view:{close:8.8,look:1.75,soft:1.6,doors:[['Loaded',{},[.72,-.62,.10,0,.03,0],.6,1,'Loaded'],['Empty, sides and tailgate down',{doors:1},[.74,3.95,.22,0,.03,0],0,1,'Empty'],['Loaded, from behind',{},[.76,3.45,.16,0,.03,0],0,1,'Loaded'],['Unloading, from above',{doors:1},[.68,2.5,.62,0,.03,0],0,1,'Loaded']]},
  sources:['https://weaponsystems.net/system/1280-KamAZ-6350','https://old.weaponsystems.net/weaponsystem/CC08%20-%20KaMAZ%20Mustang.html','https://tanknutdave.com/the-russian-kamaz-6350-8x8-truck'],
  known:['Sources disagree on size: 9.83, 9.93 and 9.3 m long, 2.55 and 2.5 m wide. This one uses 9.83 by 2.55 m, the source that also gives the axle spacing',
    'Published: length, width, height to the cab (3.1 m) and the canvas (3.26 m), axle spacing (1.94, 3.34 and 1.32 m), track 2.05 m, cargo floor 6.1 by 2.42 m. The rest is judged by eye, including the tyres, which are the same size as the Pantsir\'s',
    'Each side drops in four sections, so the whole load can be reached. How the real sides divide was not checked',
    'The folding benches for soldiers are left out. This truck only carries supplies',
    'The canvas stays half rolled back and does not move in the wind',
    'The load is one piece. It comes and goes all at once',
    'Only the driver\'s door opens. The other cab door and the roof hatch stay shut, and the steering wheel does not turn',
    'Wheels do not rise and fall over bumps, and both steered axles turn left and right wheels by the same angle']
};
const {main:GRN,dark:GRN2,panel:PANEL}=PAINT.russia,CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),BAG=on(MAT.olive,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const PI=Math.PI,bolts=(b,list,mat=GRN2)=>rawBolts(b,list,mat),mirror=(b,s)=>b.push(new THREE.Matrix4().makeScale(1,1,s));
const span=(a,c,n)=>[...Array(n).keys()].map(i=>a+(c-a)*(n>1?i/(n-1):0));
const torus=(b,x,y,z,r,t,m,rx=0,ry=0)=>b.at(x,y,z,rx,ry,0).geo(new THREE.TorusGeometry(r,t,7,16),m).pop();
// flat plate standing on a side wall: outline [x,y], from z0 out to z1
const plate=(b,pts,z0,z1,e,m)=>b.prism(pts,z0,z1,e,m);
const rect=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
// grab handle on a side wall
const grab=(b,x,y0,y1,z,m=GRN2)=>b.tube([[x,y0,z],[x,y0,z+.05],[x,y1,z+.05],[x,y1,z]],.011,m,6);
// curved mudguard round a wheel: centre, radius, start and end angle, z range
const arch=(b,x,y,r,a0,a1,z0,z1,n,m)=>{const A=span(a0,a1,n+1),P=(a,q,z)=>[x+Math.cos(a)*q,y+Math.sin(a)*q,z];for(let i=0;i<n;i++){const a=A[i]-(i?.012:0),c=A[i+1]+(i<n-1?.012:0);b.loft([P(a,r,z0),P(c,r,z0),P(c,r+.022,z0),P(a,r+.022,z0)],[P(a,r,z1),P(c,r,z1),P(c,r+.022,z1),P(a,r+.022,z1)],.004,m)}};

// ---------- wheels: 1.256 m across, on the published axle spacing
const AX=[3.555,1.615,-1.725,-3.045],STEER=[28,18],WR=.628,ZC=1.025;
function wheel(b){
  const r=WR;b.at(0,WR,ZC,0,-PI/2,0);
  b.lathe([[-.150,.270],[-.196,.330],[-.212,.440],[-.200,.545],[-.172,.592],[-.120,.606],[.120,.606],[.172,.592],[.200,.545],[.212,.440],[.196,.330],[.150,.270]],38,RUB);
  // open tread: angled blocks meeting in the middle, wrapped over the shoulders
  for(let i=0;i<19;i++)for(const s of[-1,1]){const a=(i+(s>0?.5:0))/19*2*PI;b.at(0,0,0,a,0,0);
    b.loft([[s*.012,.600,-.012],[s*.185,.586,.034],[s*.185,.586,.100],[s*.012,.600,.050]],[[s*.012,r,-.008],[s*.172,r-.008,.038],[s*.172,r-.008,.094],[s*.012,r,.044]],.005,RUB);
    b.loft([[s*.178,.590,.030],[s*.178,.590,.102],[s*.206,.520,.090],[s*.206,.520,.042]],[[s*.194,.604,.032],[s*.194,.604,.098],[s*.214,.525,.086],[s*.214,.525,.046]],.004,RUB);b.pop()}
  for(const q of[.36,.475])b.lathe([[.198+(q>.4?.010:0),q-.008],[.214+(q>.4?.003:0),q],[.198+(q>.4?.010:0),q+.008]],36,RUB);
  // rim: bead lock ring with bolts, dished disc, hand holes, hub with planetary cover
  b.lathe([[.150,.276],[.205,.276],[.212,.268],[.212,.240],[.150,.232],[.060,.225],[.075,.150],[.105,.142],[.105,0]],40,GRN2);b.lathe([[-.150,0],[-.150,.276]],28,DARK);
  for(let i=0;i<16;i++){const a=(i+.5)/16*2*PI;b.at(.208,Math.cos(a)*.254,Math.sin(a)*.254).lathe([[0,.0085],[.013,.0075],[.014,0]],6,STEEL).pop()}
  for(let i=0;i<8;i++){const a=i/8*2*PI;b.at(.071,Math.cos(a)*.188,Math.sin(a)*.188).lathe([[.0,.026],[.004,0]],12,HOLE).pop()}
  for(let i=0;i<10;i++){const a=(i+.5)/10*2*PI;b.at(.100,Math.cos(a)*.122,Math.sin(a)*.122).lathe([[0,.012],[.026,.011],[.027,0]],6,STEEL).pop()}
  b.lathe([[.10,.100],[.190,.094],[.206,.080],[.206,.036],[.220,.032],[.222,0]],26,GRN2);for(let i=0;i<8;i++){const a=i/8*2*PI;b.at(.204,Math.cos(a)*.064,Math.sin(a)*.064).lathe([[0,.007],[.010,.006],[.011,0]],6,STEEL).pop()}
  b.tube([[.215,.02,0],[.232,.10,0],[.226,.20,0],[.212,.246,0]],.007,DARK,5,10);
  b.pop()}

// ---------- frame, axles, engine, tanks, bumper
const REAR=-4.80,FRONT=4.915,FLOOR=1.50;
function chassis(){
  const b=new Builder(),RL=4.45-REAR,RM=(4.45+REAR)/2;
  for(const s of[-1,1]){mirror(b,s);
    b.box(RM,1.195,.430,RL,.27,.016,.004,GRN2);for(const y of[1.068,1.322])b.box(RM,y,.395,RL,.016,.085,.004,GRN2);
    bolts(b,span(-4.5,2.6,14).flatMap(x=>[1.13,1.26].map(y=>[x,y,.438,PI/2,0])),STEEL);
    // leaf springs, hangers, shock absorbers
    for(const x of AX.slice(0,2)){for(let i=0;i<5;i++){const L=.74-i*.12;b.tube([[x-L,1.02-i*.022,.50],[x,.88-i*.022,.50],[x+L,1.02-i*.022,.50]],.013,DARK,5,6)}for(const q of[-.74,.74])b.box(x+q,1.05,.48,.09,.14,.08,.012,GRN2);b.box(x,.80,.50,.16,.17,.11,.012,GRN2);b.bar([x+.10,.66,.60],[x+.34,1.20,.52],.030,DARK,10);b.bar([x+.22,.93,.558],[x+.34,1.20,.52],.040,GRN2,10)}
    const m=(AX[2]+AX[3])/2;for(let i=0;i<7;i++){const L=.72-i*.08;b.tube([[m-L,.84+i*.024,.50],[m,.94+i*.024,.50],[m+L,.84+i*.024,.50]],.014,DARK,5,6)}b.box(m,1.03,.50,.24,.30,.12,.02,GRN2);
    for(const x of[AX[2],AX[3]])b.bar([x,.52,.44],[m,.62,.44],.030,GRN2,8);
    for(const x of AX){b.at(x-.20,.78,.40,0,-PI/2,0).cyl(0,.12,.075,DARK,16).pop();b.tube([[x-.20,.80,.40],[x-.24,.98,.36],[x-.18,1.12,.38]],.011,RUB,6,10)}
    b.pop()}
  for(const x of[4.25,2.60,.75,-.45,-1.35,-2.385,-3.70,-4.70])b.box(x,1.19,0,.10,.20,.84,.010,GRN2);
  // axles with the differential in the middle, drive shafts, transfer case, gearbox, engine
  for(const[i,x]of AX.entries()){b.at(x,WR,-.80,0,-PI/2,0).lathe([[0,.070],[.50,.075],[.58,.12],[.66,.205],[.76,.235],[.86,.205],[.94,.12],[1.02,.075],[1.60,.070]],20,GRN2).pop();for(const s of[-1,1])b.at(x,WR,s*.80,0,-s*PI/2,0).cyl(-.05,.06,.17,GRN2,18).pop();b.at(x+(i<2?-.20:.20),WR,0).cyl(-.08,.08,.13,DARK,16).pop();if(i<2)b.bar([x-.30,.60,-.56],[x-.30,.60,.56],.024,DARK,8)}
  for(const[a,ay,c,cy]of[[3.28,.65,1.87,.65],[1.34,.65,.40,.82],[-.60,.82,-1.45,.65],[-1.98,.65,-2.79,.65]]){b.bar([a,ay,0],[c,cy,0],.042,STEEL,12);b.at(a,ay,0).cyl(-.05,.05,.068,DARK,12).pop();b.at(c,cy,0).cyl(-.05,.05,.068,DARK,12).pop()}
  b.box(-.10,.90,0,.80,.46,.56,.04,GRN2);bolts(b,[-.35,-.10,.15].flatMap(x=>[-.2,.2].map(z=>[x,1.13,z])));
  b.box(3.75,1.10,0,1.20,.46,.74,.05,DARK);b.box(3.75,.84,0,.80,.18,.42,.05,GRN2);b.at(1.75,1.05,0).lathe([[0,.16],[.7,.20],[1.1,.27],[1.40,.30]],20,DARK).pop();
  // back end: cross beam, tow hook, lamps, step
  b.box(REAR,1.18,0,.07,.28,2.20,.014,GRN);b.box(REAR-.01,1.02,0,.06,.08,2.40,.012,GRN2);b.box(REAR-.005,1.18,0,.10,.24,.32,.012,GRN2);b.at(REAR-.045,1.18,0).box(-.012,0,0,.04,.10,.12,.012,DARK).pop();torus(b,REAR-.045,1.12,0,.045,.016,STEEL,PI/2);
  for(const s of[-1,1]){mirror(b,s);b.box(REAR-.030,1.18,.98,.045,.11,.38,.010,DARK);b.at(REAR-.052,1.18,.88,0,PI,0).lathe([[0,.040],[.012,.036],[.016,0]],16,RED).pop();b.at(REAR-.052,1.18,.98,0,PI,0).lathe([[0,.040],[.012,.036],[.016,0]],16,OPT).pop();b.at(REAR-.052,1.18,1.08,0,PI,0).lathe([[0,.036],[.012,.032],[.016,0]],16,WHT).pop();
    b.box(REAR,.98,.52,.09,.10,.07,.012,GRN2);torus(b,REAR-.03,.94,.52,.045,.015,STEEL,PI/2);
    // mudguards and flaps
    arch(b,AX[1],WR,.725,.10,PI-.10,.80,1.215,10,GRN2);b.bar([AX[1],1.355,.45],[AX[1],1.355,1.19],.018,GRN2);
    for(const x of[AX[2],AX[3]])arch(b,x,WR,.690,x===AX[2]?1.10:.12,x===AX[2]?PI-.12:PI-1.10,.80,1.215,6,GRN2);
    for(const[x,h]of[[AX[2]+.72,.42],[AX[3]-.72,.50],[AX[1]-.76,.42]]){b.box(x,.98-h/2-.04,1.01,.016,h,.41,.004,RUB);b.box(x,.96,.86,.035,.05,.76,.006,GRN2);b.box(x-.010,.93,1.01,.012,.035,.40,.003,STEEL)}
    // fuel tank each side with straps, battery box, air bottles
    b.at(.16,0,0);b.loft([[-1.04,.70,.52],[-.07,.70,.52],[-.07,.70,1.10],[-1.04,.70,1.10]],[[-1.04,1.28,.52],[-.07,1.28,.52],[-.07,1.28,1.10],[-1.04,1.28,1.10]],.060,GRN);
    for(const x of[-.86,-.26]){b.box(x,.99,.82,.05,.62,.62,.010,GRN2);b.box(x,1.02,1.128,.055,.60,.010,.004,STRAP)}b.at(-.56,1.05,1.10,0,-PI/2,0).lathe([[0,.055],[.035,.055],[.040,.045],[.040,0]],20,DARK).pop();
    b.box(.34,1.02,.80,.54,.46,.56,.020,GRN);b.box(.34,1.02,1.086,.46,.38,.014,.006,GRN2);for(const x of[.18,.50])b.box(x,1.17,1.098,.05,.09,.016,.005,STEEL);bolts(b,[.14,.54].flatMap(x=>[.87,.98].map(y=>[x,y,1.093,PI/2,0])));
    for(const z of[.62,.80,.98])b.at(.10,.70,z).lathe([[0,0],[.02,.05],[.05,.066],[.41,.066],[.44,.05],[.46,0]],18,GRN2).pop();b.pop();b.pop()}
  // boxes under the tail: tools on the left, water cans on the right
  b.box(-4.22,1.13,-.86,.62,.42,.50,.018,GRN);b.box(-4.22,1.13,-1.115,.54,.34,.014,.006,GRN2);for(const x of[-4.40,-4.04])b.box(x,1.24,-1.128,.05,.09,.016,.005,STEEL);
  b.box(-4.20,.885,.86,.80,.03,.46,.006,GRN2);for(const x of[-4.40,-4.20,-4.00]){b.at(x,.90,.88,0,PI/2,0);K.jerryCan(b,x<-4.3?OLV:GRN);b.pop()}b.box(-4.20,1.13,1.075,.80,.035,.014,.004,STRAP);for(const x of[-4.58,-3.82])b.box(x,1.13,.86,.03,.50,.44,.006,GRN2);
  // bumper: heavy steel beam with the two round lamps let into each end
  const x0=4.62,B=(z0,z1,y0,y1)=>b.box((x0+FRONT)/2,(y0+y1)/2,(z0+z1)/2,FRONT-x0,y1-y0,z1-z0,.022,GRN);B(-.70,.70,1.02,1.33);B(-.66,.66,.74,.84);
  b.box(4.74,.93,0,.18,.20,1.36,.008,HOLE);for(const z of[-.40,0,.40])b.box(4.86,.93,z,.05,.19,.045,.006,GRN2);b.bar([4.875,.93,-.68],[4.875,.93,.68],.015,GRN2);
  for(const s of[-1,1]){mirror(b,s);
    b.loft([[4.30,.72,.66],[4.86,.72,.66],[4.86,.72,1.12],[4.76,.72,1.235],[4.30,.72,1.235]],[[4.30,1.33,.66],[FRONT,1.33,.66],[FRONT,1.33,1.12],[4.80,1.33,1.235],[4.30,1.33,1.235]],.022,GRN);
    // main lamp and the smaller marker lamp in round bezels, under a wire guard
    b.at(4.868,1.035,.925,0,0,-.09);b.lathe([[0,.128],[.022,.128],[.030,.120],[.018,.105]],32,DARK).lathe([[.010,.106],[.028,.066],[.034,0]],32,WHT);for(const y of[-.045,.045])b.tube([[.0,y,-.125],[.036,y,-.10],[.038,y,.10],[.0,y,.125]],.0055,DARK,5,10);b.bar([.037,-.12,0],[.037,.12,0],.0055,DARK,5);b.pop();
    b.at(4.894,1.19,1.055,0,0,-.09).lathe([[0,.052],[.010,.050],[.016,.040],[.020,0]],20,OPT).pop();b.box(4.866,.82,.93,.030,.10,.24,.008,DARK);b.box(4.880,.82,.93,.012,.075,.20,.003,WHT);
    torus(b,4.850,.93,.50,.045,.015,STEEL,PI/2);b.box(4.80,.93,.50,.14,.11,.05,.012,GRN2);
    // cab steps cut into the side
    for(const y of[.86,1.08])b.box(4.53,y,1.236,.34,.075,.020,.004,HOLE);b.bar([4.36,.62,1.17],[4.70,.62,1.17],.015,STEEL);for(const x of[4.36,4.70])b.bar([x,.62,1.17],[x,.74,1.17],.012,STEEL);
    bolts(b,[[FRONT-.005,1.27,.70,0,-PI/2],[FRONT-.005,1.27,.84,0,-PI/2],[4.862,.76,.72,0,-PI/2]]);b.pop()}
  return b.geometry()}

// ---------- cab: a hollow shell, so the driver looks out through real openings
const CX=[4.855,4.575],CY=[1.40,2.13,2.70],CW=[1.235,1.165],BK=3.015,RAKE=Math.atan2(CX[0]-CX[1],CY[2]-CY[1]),LEAN=Math.atan2(CW[0]-CW[1],CY[2]-CY[1]),H=(CY[2]-CY[1])/Math.cos(LEAN),HF=(CY[2]-CY[1])/Math.cos(RAKE);
const TRIM=K.shade(DARK,1.25,{r:.85,m:0}),SEAT=K.shade(CAN2,.62),INSIDE=K.shade(GRN2,1.05,{p:.3});
const onSide=(b,f)=>{b.at(0,CY[1],CW[0],-LEAN,0,0);f(b);b.pop()},onScreen=(b,f)=>{b.at(CX[0],CY[1],0,0,0,RAKE);f(b);b.pop()};
const DOORWIN=[[3.710,.035],[4.620,.035],[4.462,H-.075],[3.710,H-.075]],BACKWIN=rect(3.150,3.430,.07,H-.10);
const R4=(b,pts,r=.012)=>{for(let i=0;i<4;i++){const p=pts[i],q=pts[(i+1)%4];b.bar([...p,.002],[...q,.002],r,RUB,6)}};
// the lower rail of the door's window, its rubber and the post that divides it (on the leaning upper wall)
const windowFrame=b=>{plate(b,[[3.68,-.01],[4.70,-.01],[4.69,.035],[3.68,.035]],-.040,0,.006,GRN);R4(b,DOORWIN);b.bar([4.03,.04,.004],[4.03,H-.08,.004],.013,DARK,6)};
// the door's skin, handle and hinges, and the lower wall it sits on
function skin(b,zz){plate(b,[[3.66,1.46],[4.12,1.52],[4.40,1.44],[4.69,1.44],[4.69,2.115],[3.66,2.115]],zz-.01,zz+.010,.006,GRN);b.box(4.17,2.055,zz+.012,.94,.022,.012,.004,GRN2);b.box(3.79,1.93,zz+.020,.16,.045,.026,.010,DARK);b.box(3.90,1.80,zz+.014,.05,.05,.014,.006,DARK);for(const y of[1.60,2.02])b.box(4.70,y,zz+.014,.09,.050,.028,.008,GRN2)}
// open: the driver's door is left out, for door() to hang there
function cab(open){
  const b=new Builder(),ring=(y,x,w,c=.15,bk=BK)=>[[bk,y,-w],[x-c,y,-w],[x,y,-w+c],[x,y,w-c],[x-c,y,w],[bk,y,w]],T=.045;
  // floor, back wall, front panel, corners
  b.box((BK+4.80)/2,1.425,0,4.80-BK,.05,2.40,.008,GRN2);b.box(BK+.022,2.06,0,.044,1.32,2.32,.010,GRN);b.loft(ring(CY[0]-.002,4.862,CW[0]-.004,.15,4.78).map(p=>p),ring(CY[0]+.05,4.862,CW[0]-.004,.15,4.78),.006,GRN);
  b.box(4.838,1.765,0,T,.73,2.175,.010,GRN);
  for(const s of[-1,1]){mirror(b,s);const q=(y,x,w)=>[[x-.155,y,w],[x,y,w-.155],[x-.045,y,w-.175],[x-.175,y,w-.045]];b.loft([[4.60,2.62,.93],[4.66,2.62,.93],[4.60,2.62,1.14],[4.52,2.62,1.14]],[[4.50,2.72,.93],[4.60,2.72,.93],[4.54,2.72,1.14],[4.46,2.72,1.14]],.004,GRN);b.tube([[4.60,2.18,1.09],[4.56,2.22,1.06],[4.47,2.46,1.03],[4.48,2.50,1.06]],.011,DARK,6,12);b.loft(q(CY[0],CX[0]+.005,CW[0]),q(CY[1],CX[0],CW[0]),.008,GRN);b.loft(q(CY[1]-.004,CX[0],CW[0]),q(CY[2]+.01,CX[1],CW[1]),.008,GRN);
    // side below the windows, then posts and rails round them
    const shut=!(open&&s<0);
    if(shut)b.box((BK+4.71)/2,1.765,CW[0]-T/2,4.71-BK,.73,T,.008,GRN);else{for(const[x0,x1]of[[BK,3.66],[4.69,4.71]])b.box((x0+x1)/2,1.765,CW[0]-T/2,x1-x0,.73,T,.006,GRN);b.box((3.66+4.69)/2,1.42,CW[0]-T/2,1.03,.04,T,.006,GRN)}
    onSide(b,b=>{const P=(pts,m=GRN)=>plate(b,pts,-.040,0,.006,m);P(rect(BK,3.145,-.01,H));P(rect(3.435,3.690,-.01,H));P(rect(3.14,3.44,-.01,.068));P(rect(3.14,3.44,H-.10,H));if(shut)P([[3.68,-.01],[4.70,-.01],[4.69,.035],[3.68,.035]]);P([[3.68,H-.075],[4.47,H-.075],[4.435,H],[3.68,H]]);P([[4.62,.03],[4.71,-.005],[4.432,H],[4.455,H-.08]]);
      // rubber round the glass
      if(shut)R4(b,DOORWIN);R4(b,BACKWIN);if(shut)b.bar([4.03,.04,.004],[4.03,H-.08,.004],.013,DARK,6)});
    b.pop()}
  // windscreen frame
  onScreen(b,b=>{b.box(-.022,.018,0,.044,.05,2.06,.008,GRN);b.box(-.022,HF-.022,0,.044,.055,1.96,.008,GRN);for(const y of[.045,HF-.05])b.bar([.004,y,-1.03],[.004,y,1.03],.013,RUB,6);for(const z of[-1.015,1.015])b.bar([.004,.045,z],[.004,HF-.05,z*.965],.013,RUB,6);b.box(-.006,HF/2,0,.030,HF-.06,.040,.006,RUB);
    for(const[z,t]of[[-.92,.44],[.06,.44],[.52,.44]]){b.bar([.034,.01,z],[.034,.14,z+t*.55],.007,DARK,6);b.bar([.030,.085,z+t*.06],[.030,.20,z+t*1.02],.009,RUB,6);b.at(.02,.005,z).cyl(-.01,.03,.022,DARK,12).pop()}});
  // roof with a visor lip, hatch, lamps, rails
  b.loft(ring(CY[2]-.01,CX[1]+.03,CW[1]+.012,.17),ring(2.87,4.455,1.10,.20),.030,GRN);b.loft(ring(2.86,4.415,1.07,.20),ring(2.985,3.955,.92,.25,3.155),.030,GRN);b.at(4.555,2.705,0,0,0,.35).box(.05,0,0,.20,.016,2.06,.006,GRN2).pop();
  b.box(3.56,2.998,0,.64,.040,.68,.014,GRN2);b.box(3.56,3.035,0,.58,.050,.62,.016,GRN);for(const z of[-.18,.18])b.box(3.26,3.02,z,.07,.05,.09,.008,GRN2);torus(b,3.74,3.065,0,.045,.011,DARK,PI/2);
  for(const z of[-.30,0,.30])b.box(4.27,2.945,z,.09,.045,.13,.012,OPT);
  // front: hinged hood panel, wide slatted grille below it, handles, tow plate
  b.box(4.866,1.985,0,.020,.235,2.06,.010,GRN);b.box(4.868,2.112,0,.026,.018,2.08,.005,GRN2);for(const z of[-.62,.62])b.box(4.884,1.905,z,.018,.030,.15,.006,GRN2);
  b.box(4.866,1.655,0,.022,.375,1.96,.012,GRN2);b.box(4.874,1.655,0,.016,.315,1.88,.004,HOLE);for(const y of span(1.525,1.785,5))b.at(4.886,y,0,0,0,.35).box(0,0,0,.034,.026,1.90,.005,GRN).pop();for(const z of[-.95,-.32,.32,.95])b.box(4.884,1.655,z,.028,.34,.026,.005,GRN);
  b.box(4.862,1.425,0,.020,.055,2.12,.006,GRN2);bolts(b,[-.98,-.5,0,.5,.98].map(z=>[4.874,1.425,z,0,-PI/2]));
  for(const s of[-1,1]){mirror(b,s);const zz=CW[0];
    // door skin, hinges, handle, step hatch, grab rails, marker lamp
    if(!(open&&s<0))skin(b,zz);
    plate(b,rect(3.12,3.45,1.60,1.92),zz-.01,zz+.012,.010,GRN2);b.box(3.21,1.76,zz+.018,.05,.09,.016,.004,STEEL);grab(b,3.57,1.66,2.44,zz-.03,DARK);b.box(4.80,1.98,zz-.075,.055,.06,.12,.010,OPT);
    // mirrors
    b.tube([[4.615,2.62,1.135],[4.835,2.66,1.25],[4.875,2.58,1.275],[4.875,2.02,1.275],[4.815,1.98,1.195]],.012,DARK,6);b.box(4.84,2.42,1.258,.050,.36,.075,.016,DARK);b.box(4.813,2.42,1.258,.008,.31,.060,.003,GLASS);b.box(4.84,2.12,1.258,.050,.16,.075,.014,DARK);b.box(4.813,2.12,1.258,.008,.12,.060,.003,GLASS);
    // wheel arch
    arch(b,AX[0],WR,.775,.05,PI+.02,.96,1.262,13,GRN);arch(b,AX[0],WR,.755,.05,PI+.02,1.235,1.266,13,GRN2);b.loft([[4.275,1.27,1.0],[4.72,1.27,1.0],[4.72,1.27,1.232],[4.275,1.27,1.232]],[[4.035,1.42,1.0],[4.80,1.42,1.0],[4.72,1.42,1.232],[4.035,1.42,1.232]],.010,GRN);
    // searchlight on the roof corner, roof rail
    b.at(4.20,2.90,1.00).post(0,-.06,0,.018,.10,DARK,10).lathe([[-.06,0],[-.055,.05],[.02,.075],[.045,.075],[.048,.068],[.038,.062]],20,DARK).lathe([[.036,.062],[.048,.030],[.050,0]],20,WHT).pop();b.tube([[4.05,2.95,.74],[4.02,3.03,.74],[3.36,3.045,.74],[3.32,2.965,.74]],.012,GRN2,6);b.pop()}
  for(const z of[-.8,-.4,0,.4,.8])b.box(BK-.008,2.05,z,.024,1.15,.05,.006,GRN2);
  b.box(3.22,2.95,-.84,.14,.10,.14,.012,GRN2);b.post(3.22,2.99,-.84,.040,.09,DARK,16);b.post(3.22,3.08,-.84,.022,.12,RUB,12);b.tube([[3.22,3.19,-.84],[3.19,3.7,-.85],[3.11,4.2,-.86],[3.0,4.6,-.87]],.0065,DARK,5,14);
  // ---- inside: dashboard with dials, steering wheel on the left, seats, bunk
  b.prism([[4.80,1.46],[4.80,2.135],[4.56,2.130],[4.44,2.075],[4.40,1.96],[4.50,1.80],[4.52,1.46]],-1.16,1.16,.018,TRIM);b.box(4.67,2.142,0,.18,.014,2.10,.004,K.shade(TRIM,.7));for(const z of span(-.9,.9,7))b.box(4.71,2.150,z,.05,.006,.20,.002,HOLE);
  b.prism([[4.62,2.125],[4.60,2.205],[4.47,2.195],[4.395,2.06],[4.44,2.03]],-.93,-.33,.014,INSIDE);const face=(y,z,f)=>{b.at(4.4325+(y-.0)*.075/.135*1,2.1275+y,z,0,PI,0).at(0,0,0,0,0,-.507);f();b.pop();b.pop()};
  for(const[z,r]of[[-.80,.048],[-.68,.048],[-.54,.036],[-.44,.036]])face(.0,z,()=>{b.lathe([[.006,r],[.016,r],[.018,r-.008],[.010,r-.010]],22,STEEL).lathe([[.010,r-.009],[.011,0]],22,HOLE);b.at(.014,0,0,r*20,0,0).box(0,r*.35,0,.003,r*.75,.005,.001,WHT).pop();for(let i=0;i<7;i++){const a=(i-3)*.7;b.box(.013,Math.cos(a)*r*.68,Math.sin(a)*r*.68,.003,.006,.006,.001,WHT)}});
  for(const z of span(-.22,.22,6))b.box(4.425,2.03,z,.022,.036,.028,.004,z>.1?RED:DARK);b.box(4.42,2.0,.55,.03,.10,.46,.008,INSIDE);b.box(4.405,1.97,.55,.02,.02,.12,.005,DARK);
  b.box(4.60,2.18,.18,.16,.09,.24,.012,OLV);b.box(4.518,2.18,.18,.012,.05,.14,.003,DARK);b.tube([[4.52,2.17,.28],[4.44,2.12,.33],[4.42,2.02,.31],[4.43,1.95,.26]],.007,RUB,5,12);   // radio and its lead
  b.at(4.265,2.125,-.63,0,0,.50);b.geo(new THREE.TorusGeometry(.235,.0155,9,40).rotateX(PI/2),DARK);b.post(0,-.045,0,.052,.05,DARK,18);for(const a of[PI/2,-PI/2,PI])b.tube([[Math.cos(a)*.03,-.02,Math.sin(a)*.03],[Math.cos(a)*.13,-.030,Math.sin(a)*.13],[Math.cos(a)*.228,0,Math.sin(a)*.228]],.012,DARK,6,8);b.post(0,-.60,0,.030,.56,TRIM,14);b.pop();b.bar([4.30,1.99,-.63],[4.27,2.03,-.42],.008,DARK,6);
  for(const[z,w]of[[-.63,.50],[.22,.44],[.72,.48]]){b.box(3.76,1.60,z,.44,.28,w*.8,.02,TRIM);b.box(3.76,1.78,z,.50,.13,w,.05,SEAT);b.at(3.52,2.06,z,0,0,.16).box(0,0,0,.12,.56,w,.045,SEAT).pop()}b.box(3.22,1.86,0,.32,.12,2.20,.04,SEAT);b.box(4.10,1.52,-.12,.70,.16,.30,.03,TRIM);b.bar([4.02,1.58,-.22],[4.06,1.98,-.26],.010,STEEL,7);b.at(4.06,2.0,-.26).geo(new THREE.SphereGeometry(.028,12,8),DARK).pop();
  for(const z of[-.60,.60])b.box(4.42,2.684,z,.16,.016,.60,.008,TRIM);   // sun visors folded up
  // ---- behind the cab: air intake stack with filter, exhaust, spare wheel carrier, tool chest
  b.box(2.10,1.385,0,1.56,.06,1.90,.012,GRN2);for(const z of[-.90,.90])b.box(2.10,1.37,z,1.56,.09,.05,.008,GRN2);
  b.at(2.74,1.42,-.98,0,0,PI/2).lathe([[0,0],[0,.13],[.60,.13],[.63,.095],[1.36,.095],[1.38,.165],[1.48,.18],[1.54,.13],[1.56,0]],28,GRN).pop();for(const y of[1.60,1.90])b.at(2.74,y,-.98,0,0,PI/2).lathe([[0,.128],[0,.140],[.03,.140],[.03,.128]],26,DARK).pop();for(const y of span(2.815,2.885,3))b.at(2.74,y,-.98,0,0,PI/2).lathe([[0,.160],[0,.183],[.010,.183],[.010,.160]],24,GRN2).pop();b.bar([2.74,2.45,-.90],[3.0,2.45,-.84],.016,GRN2,8);
  b.at(2.66,1.72,-.32,0,-PI/2,0).lathe([[-.34,0],[-.34,.17],[-.32,.19],[.32,.19],[.34,.17],[.34,.05],[.36,0]],30,GRN2).pop();for(const z of[-.52,-.12])b.at(2.66,1.72,z,0,-PI/2,0).lathe([[0,.188],[0,.200],[.03,.200],[.03,.188]],26,DARK).pop();b.tube([[2.66,1.72,-.66],[2.68,1.72,-.76],[2.74,1.72,-.88]],.06,RUB,12,10);b.tube([[2.66,1.60,.02],[2.68,1.55,.16],[2.76,1.42,.22],[2.80,1.30,.22]],.05,RUB,12,12);
  b.tube([[2.70,1.10,.62],[2.70,1.30,.80],[2.72,1.50,.96],[2.72,1.75,.98]],.055,DARK,12,14);b.at(2.72,1.72,.98,0,0,PI/2).lathe([[0,.06],[0,.115],[.02,.125],[.66,.125],[.68,.115],[.68,.05],[1.02,.05],[1.02,.040],[.9,.036]],26,TRIM).pop();for(let i=0;i<5;i++)for(const a of[-.9,-.3,.3,.9])b.at(2.72,1.80+i*.12,.98,0,a-PI/2,0).box(.126,0,0,.006,.055,.035,.002,HOLE).pop();b.bar([2.74,2.30,.90],[3.0,2.30,.82],.014,GRN2,8);
  for(const z of[.02,.78])b.box(1.90,2.02,z,.06,1.26,.06,.010,GRN2);b.box(1.90,2.62,.40,.06,.06,.82,.010,GRN2);b.box(1.90,2.02,.40,.05,.10,.76,.010,GRN2);b.at(1.60,2.045,.40).cyl(0,.30,.07,DARK,16).pop();b.at(1.36,2.045,.40).lathe([[-.02,0],[-.02,.05],[.24,.05]],14,STEEL).pop();for(const z of[.02,.78])b.bar([1.90,2.5,z],[2.45,1.42,z],.018,GRN2,8);
  b.box(1.66,1.72,-.62,.46,.60,.82,.016,GRN);b.box(1.66,2.035,-.62,.50,.035,.86,.008,GRN2);for(const z of[-.86,-.38])b.box(1.90,1.94,z,.018,.10,.05,.005,STEEL);b.at(1.66,2.17,-.62,0,PI/2,0).bag(0,0,0,.72,.24,.36,BAG,4,20).pop();for(const z of[-.82,-.42])b.at(1.66,2.17,z).geo(new THREE.TorusGeometry(.150,.010,5,18).rotateX(0),STRAP).pop();
  return b.geometry()}
// ---------- the driver's door, on the left, and its window. It hangs on hinges at its front edge
const HINGE=[4.70,-(CW[0]+.02)];
function door(){const b=new Builder(),zz=CW[0];b.push(new THREE.Matrix4().makeScale(1,1,-1));
  b.box((3.665+4.685)/2,1.79,zz-.025,1.02,.67,.040,.008,GRN);skin(b,zz);onSide(b,windowFrame);
  // inside: a trim panel, arm rest and pull handle
  b.box(4.17,1.80,zz-.052,.86,.55,.014,.006,TRIM);b.box(4.05,1.86,zz-.075,.34,.06,.04,.014,DARK);b.tube([[4.30,1.99,zz-.055],[4.30,1.99,zz-.095],[4.48,1.99,zz-.095],[4.48,1.99,zz-.055]],.011,STEEL,6);
  b.pop();return b.geometry()}
function doorGlass(){const b=new Builder();b.push(new THREE.Matrix4().makeScale(1,1,-1));onSide(b,b=>plate(b,DOORWIN,-.024,-.012,.003,GLASS));b.pop();return b.geometry()}
function glass(open){const b=new Builder();for(const s of[-1,1]){mirror(b,s);onSide(b,b=>{if(!(open&&s<0))plate(b,DOORWIN,-.024,-.012,.003,GLASS);plate(b,BACKWIN,-.024,-.012,.003,GLASS)});onScreen(b,b=>b.loft([[-.020,.04,.012],[-.020,.04,1.02],[-.020,HF-.045,.985],[-.020,HF-.045,.012]],[[-.008,.04,.012],[-.008,.04,1.02],[-.008,HF-.045,.985],[-.008,HF-.045,.012]],.003,GLASS));b.pop()}return b.geometry()}

// ---------- cargo body: floor, headboard, posts and bows. Published floor 6.1 by 2.42 m
const X0=-4.86,X1=1.24,PX=span(1.205,-4.825,5),PITCH=(PX[0]-PX[4])/4,SIDE=.56,HZ=1.262,HY=1.475,PLANK=K.shade(MAT.canvas,.62,{p:.3});
const PROFILE=[[1.232,2.06],[1.236,2.60],[1.232,2.90],[1.19,3.05],[1.05,3.145],[.60,3.205],[0,3.232]],LINE=new THREE.CatmullRomCurve3([...PROFILE,...PROFILE.slice(0,-1).reverse().map(([z,y])=>[-z,y])].map(([z,y])=>new THREE.Vector3(0,y,z)),false,'catmullrom',.35);
function bed(){
  const b=new Builder(),L=X1-X0,M=(X0+X1)/2;
  for(const s of[-1,1]){b.box(M,1.385,s*.42,L-.04,.10,.09,.010,GRN2);b.box(M,1.445,s*1.222,L,.085,.045,.008,GRN)}
  for(const x of span(X0+.05,X1-.05,11))b.box(x,1.442,0,.07,.07,2.42,.008,GRN2);for(const x of[X0+.03,X1-.03])b.box(x,1.445,0,.06,.085,2.44,.008,GRN);
  for(let i=0;i<12;i++)b.box(M,FLOOR-.012,-1.105+i*.201,L-.03,.024,.192,.004,K.shade(PLANK,.82+(i*5%7)*.055));for(const z of[-.80,-.20,.40,1.0])for(const x of span(X0+.25,X1-.25,7)){b.box(x,FLOOR+.002,z,.10,.006,.045,.002,STEEL)}
  // headboard with a window guard above
  b.box(X1-.018,FLOOR+.36,0,.036,.72,2.42,.010,GRN);for(const y of[.10,.29,.48,.67])b.box(X1+.004,FLOOR+y,0,.022,.05,2.36,.008,GRN2);for(const z of[-1.0,-.5,0,.5,1.0])b.box(X1+.006,FLOOR+.36,z,.026,.70,.05,.008,GRN2);
  // posts and bows
  for(const[i,x]of PX.entries()){for(const s of[-1,1]){b.box(x,FLOOR+.26,s*1.232,.062,.66,.044,.008,GRN2);b.box(x,FLOOR+.52,s*1.262,.040,.055,.022,.005,STEEL);bolts(b,[[x,1.445,s*1.246,s*PI/2,0]],STEEL)}
    b.tube(span(.02,.98,25).map(t=>LINE.getPointAt(t)).map(p=>[x,p.y-.022-(p.y>2.95?.012:0),p.z*.988]),.019,GRN2,8,48);for(const s of[-1,1])b.bar([x,FLOOR+.55,s*1.217],[x,2.10,s*1.217],.022,GRN2,8)}
  // long slats that tie the bows together
  for(const t of[.18,.305,.40,.5,.60,.695,.82]){const p=LINE.getPointAt(t),k=t===.18||t===.82;b.box((PX[0]+PX[4])/2,p.y-(k?0:.052),p.z*(k?.972:.96),PX[0]-PX[4],k?.045:.018,k?.018:.045,.004,K.shade(CANV,.72))}
  for(const s of[-1,1])for(const x of span(X0+.5,X1-.4,8))torus(b,x,1.40,s*1.246,.022,.006,STEEL,0,PI/2);
  return b.geometry()}
// canvas: over the front, then pushed forward into thick folds. Behind them the bows stand bare
const CUT=-.98;
function cover(){
  const b=new Builder(),CL=K.shade(OLV,.98),nu=30,at=(u,v)=>{const x=X1+.03+(CUT-X1-.03)*u,p=LINE.getPointAt(v),k=((PX[0]-x)/PITCH%1+1)%1,sag=x>PX[0]?0:.028*Math.sin(k*PI)**2,up=Math.max(0,Math.min(1,(p.y-2.9)/.25)),edge=(1-up);
    const fold=.6*edge*(.013*Math.sin(x*23+Math.sin(p.y*5+x*3)*1.6)+.010*Math.sin(x*9+p.y*7))+.007*Math.sin(x*19+v*21)+.008*Math.sin(x*7-v*46)+.010*edge*Math.sin(x*31+Math.sign(p.z)*2);const low=p.y<2.10?.018*Math.sin(x*11):0;return[x,p.y-up*(sag*1.25)+up*fold+low,p.z+Math.sign(p.z)*edge*(fold+.010-sag*.6)]};
  K.surface(b,at,nu,44,CL,true);
  // front end, laced to the first bow
  K.surface(b,(u,v)=>{const p=LINE.getPointAt(v),y=2.07+(p.y-2.07)*u,z=p.z*(p.y<2.9?1:1);return[X1+.03+.014*Math.sin(z*9+y*4)*Math.sin(u*PI),y,z]},8,44,CL,true);
  for(const z of span(-.9,.9,3))b.box(X1+.040,2.62,z,.012,1.02,.030,.004,K.shade(CL,.8));
  // seams, edge ropes, tie-downs
  for(const x of[.44,-.315]){const P=span(.004,.996,40).map(t=>at((x-X1-.03)/(CUT-X1-.03),t));b.tube(P,.007,K.shade(CL,.72),5,80)}
  for(const v of[.006,.994]){b.tube(span(0,1,24).map(u=>at(u,v)),.011,K.shade(CANV,.8),6,48);const s=v<.5?1:-1;for(const u of span(.05,.95,7)){const p=at(u,v);b.tube([p,[p[0]+.01,p[1]-.10,s*1.268],[p[0],1.80,s*1.272]],.005,K.shade(CANV,.8),4,5)}}
  // the bunched part: five fat folds, held by straps
  for(let i=0;i<6;i++){const x=CUT-.03-i*.075,r=.056+.012*(i%2),P=span(.006,.994,34).map((t,j)=>{const p=LINE.getPointAt(t),q=Math.sin(j*1.3+i*2)*.014+Math.sin(j*.55+i)*.016,o=1+.018*(i%2);return[x+q,p.y+(p.y<2.9?0:-.012)+.014*Math.sin(j*.9+i*1.7),p.z*(.962+.012*(i%2))]});b.tube(P,r,K.shade(CL,.88+.10*((i*3)%4)/3),8,54)}
  for(const t of[.16,.36,.64,.84]){const p=LINE.getPointAt(t),n=t<.25?[0,0,1]:t>.75?[0,0,-1]:[0,1,0],g=n[1]?.076:.034,q=(x,o)=>[x,p.y+n[1]*o,p.z+n[2]*o];b.tube([q(CUT+.09,.0),q(CUT+.03,g*.7),q(CUT-.05,g),q(CUT-.22,g),q(CUT-.40,g),q(CUT-.47,g*.4),q(CUT-.50,-.06)],.014,STRAP,6,18)}
  return b.geometry()}
// one drop side, right hand, standing up. All eight are the same piece
function side(){const b=new Builder(),W=PITCH-.075,y0=FLOOR-.008,y1=y0+SIDE,ym=(y0+y1)/2;b.box(0,ym,1.232,W,SIDE,.026,.006,GRN);
  for(const y of[y0+.03,y1-.03])b.box(0,y,1.240,W,.060,.040,.008,GRN);for(const s of[-1,1])b.box(s*(W/2-.028),ym,1.240,.056,SIDE-.02,.038,.008,GRN);for(const y of span(y0+.145,y1-.145,3))b.prism([[-W/2+.09,y-.036],[W/2-.09,y-.036],[W/2-.11,y+.036],[-W/2+.11,y+.036]],1.236,1.255,.008,GRN);
  for(const x of[-W*.30,W*.30]){b.box(x,y0+.05,1.262,.055,.13,.012,.004,GRN2);b.at(x,HY,HZ-.004).cyl(-.045,.045,.015,STEEL,12).pop()}for(const s of[-1,1]){b.box(s*(W/2-.05),y1-.045,1.266,.09,.036,.014,.004,STEEL);b.bar([s*(W/2-.10),y1-.045,1.272],[s*(W/2-.13),y1-.12,1.272],.007,STEEL,6)}
  for(const x of span(-W/2+.2,W/2-.2,4))b.at(x,y1-.10,1.262).box(0,0,0,.022,.022,.012,.003,STEEL).pop();return b.geometry()}
function tailgate(){const b=new Builder(),y0=FLOOR-.008,y1=y0+SIDE,ym=(y0+y1)/2,W=2.40,x=-4.872;b.box(x,ym,0,.028,SIDE,W,.006,GRN);for(const y of[y0+.03,y1-.03])b.box(x-.006,y,0,.040,.060,W,.008,GRN);for(const z of span(-W/2+.03,W/2-.03,5))b.box(x-.006,ym,z,.040,SIDE-.02,.056,.008,GRN);
  for(const z of[-.90,-.30,.30,.90]){for(const y of[y0+.20,y1-.20])if(Math.abs(z)<.5)b.box(x-.012,y+0,z,.018,.050,.46,.006,GRN2)}
  for(const z of[-.75,0,.75]){b.box(x-.026,y0+.05,z,.012,.13,.055,.004,GRN2);b.at(x-.018,HY,z,0,-PI/2,0).cyl(-.045,.045,.015,STEEL,12).pop()}for(const s of[-1,1]){b.box(x-.030,y1-.045,s*1.12,.014,.036,.10,.004,STEEL);b.bar([x-.034,y1-.045,s*1.06],[x-.034,y1-.13,s*1.03],.007,STEEL,6);
    b.tube([[x-.02,y0+.10,s*.98],[x-.034,y0+.10,s*.98],[x-.034,y0+.10,s*.78],[x-.02,y0+.10,s*.78]],.010,DARK,6)}return b.geometry()}

// ---------- the load, the same goods as at the supply points
function load(){
  const b=new Builder(),CARTON=K.shade(K.mix(MAT.canvas,MAT.brass,.35),1.12,{r:.97,m:0}),WOOD=K.shade(MAT.canvas,1.08),F=FLOOR,pal=(x,z,kind,o,r=0)=>{b.at(x,F,z,0,r,0);K.palletLoad(b,kind,o);b.pop()};
  const R=[.55,-.72,-1.98,-3.24],Z=.545,sack=[K.shade(CANV,1.35),K.shade(CANV,1.2)],drum=[N.BLUE,K.shade(N.BLUE,.85),N.RUST];
  pal(R[0],-Z,'cartons',{mats:[CARTON,K.shade(CARTON,.9)],seed:3});pal(R[0],Z,'tarp',{mats:[K.mix(N.BLUE,CAN2,.45)],seed:8});
  pal(R[1],-Z,'drums',{mats:drum,seed:6});pal(R[1],Z,'cartons',{mats:[CARTON,K.shade(CARTON,.9)],seed:4});
  pal(R[2],-Z,'cartons',{mats:[CARTON,K.shade(CARTON,.9)],seed:7});pal(R[2],Z,'sacks',{mats:sack,seed:5});
  pal(R[3],-Z,'sacks',{mats:sack,seed:9});pal(R[3],Z,'drums',{mats:drum,seed:12});
  b.at(-4.34,F,-.60);K.packingCase(b,.80,.78,1.10,WOOD,4);b.pop();b.at(-4.30,F+.80,-.72,0,.12,0);K.packingCase(b,.62,.42,.62,K.shade(WOOD,.9),7);b.pop();b.at(-4.34,F,.66);K.packingCase(b,.80,.62,.98,K.shade(WOOD,.92),9);b.pop();b.at(-4.34,F+.655,.62,0,PI/2-.06,0);K.crate(b,.84,.28,.40,OLV);b.pop();
  // webbing over each row, hooked to the floor edge
  const over=(x,h,l=h,w=1.06)=>{const P=[[1.19,F+.02],[w,F+h-.02],[w-.05,F+h+.010],[-w+.05,F+l+.010],[-w,F+l-.02],[-1.19,F+.02]];for(let i=0;i<5;i++){const[p,q]=[P[i],P[i+1]];K.beam(b,[x,p[1],p[0]],[x,q[1],q[0]],.045,.008,STRAP,i===2?[0,1,0]:[0,i<2?.3:.3,i<2?1:-1],.001)}for(const s of[-1,1])b.box(x,F+.025,s*1.185,.06,.04,.035,.005,STEEL);b.box(x,F+h*.45,1.142,.075,.12,.030,.005,STEEL)};
  for(const x of[-1.70,-2.26])over(x,.92,1.40);for(const x of[-2.96,-3.52])over(x,1.07,.92);
  return b.geometry()}

// the truck without its cargo body: the mobile command post is built on it too
export const truck={wheel,chassis,cab,glass,AX,WR,ZC,STEER,spare:[1.60,2.045,.40],door:CW[0]};
export function build(){
  const mat=coatMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},moving=[],shape=f=>{const b=new Builder();f(b);return b.geometry()};
  const glazing=mk(glass(true),'glazing');root.add(mk(chassis(),'chassis'),mk(cab(true),'cab'),glazing,mk(bed(),'bed'),mk(cover(),'cover'));
  const goods=new THREE.Group();goods.name='load';goods.add(mk(load(),'load_mesh'));root.add(goods);
  // drop sides and tailgate, each on the hinge along its bottom edge
  const S=side();for(let i=0;i<4;i++)for(const s of[1,-1]){const n=new THREE.Group(),name=`side_${s>0?'right':'left'}_${i+1}`,m=mk(S,name+'_mesh');n.name=name;n.position.set((PX[i]+PX[i+1])/2,HY,s*HZ);if(s<0)m.rotation.y=PI;m.position.set(0,-HY,-s*HZ);n.add(m);root.add(n);moving.push({node:n,name,axis:[1,0,0],limits:s>0?[0,176]:[-176,0],moves:{doors:[[0,0],[1,s*176]]}})}
  const tail=new THREE.Group(),tm=mk(tailgate(),'tailgate_mesh'),TX=-4.892;tail.name='tailgate';tail.position.set(TX,HY,0);tm.position.set(-TX,-HY,0);tail.add(tm);root.add(tail);moving.push({node:tail,name:'tailgate',axis:[0,0,1],limits:[0,176],moves:{doors:[[0,0],[1,176]]}});
  // the driver's door swings out. Its window goes with it, and is hidden with the other glass in the driver's view
  const cabDoor=new THREE.Group(),dm=mk(door(),'door_cab_mesh'),dw=mk(doorGlass(),'glazing_door');cabDoor.name='door_cab';cabDoor.position.set(HINGE[0],0,HINGE[1]);for(const m of[dm,dw])m.position.set(-HINGE[0],0,-HINGE[1]);cabDoor.add(dm,dw);root.add(cabDoor);
  moving.push({node:cabDoor,name:'door_cab',axis:[0,-1,0],limits:[0,75],moves:{cab:[[0,0],[1,75]]}});
  let shown=true;Object.defineProperty(glazing,'visible',{get:()=>shown,set:v=>{shown=v;dw.visible=v}});
  const running=new RunningGear(root,mat,ZC),tyre=shape(wheel);AX.forEach((x,i)=>running.wheel(tyre,'wheel_'+(i+1),x,WR,WR,{steer:STEER[i]||0}));
  const spare=mk(tyre,'spare_wheel');spare.rotation.y=PI/2;spare.position.set(1.60-ZC,2.045-WR,.40);root.add(spare);
  // white army number on the doors and the tailgate
  const num=(g,w,h)=>{g.fillStyle='#c4c1ae';g.font=`700 ${h*.9}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('274',w/2,h/2)};
  for(const s of[-1,1]){const n=decal(num,.40,.20,256,5+s);n.position.set(4.28,1.79,s*(CW[0]+.0125));if(s<0){n.rotation.y=PI;n.position.x-=HINGE[0];n.position.z-=HINGE[1];cabDoor.add(n)}else root.add(n)}
  const t=decal(num,.46,.23,256,9);t.rotation.y=-PI/2;t.position.set(-4.888-TX,FLOOR+.27-HY,-.89);tail.add(t);
  const node=(n,...p)=>{const o=new THREE.Object3D();o.name=n;o.position.set(...p);root.add(o);return o};
  return{root,sheets:surfacesReady(),eye:node('eye',3.70,2.50,-.63),muzzle:node('muzzle',4.98,2.0,0),running,moving,glazing,states:{Loaded:[],Empty:['load']},hold:{node:node('hold',(X0+X1)/2,FLOOR,0),size:[6.03,2.42,1.6]}}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
