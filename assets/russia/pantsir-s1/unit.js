// Pantsir-S1 gun and missile anti-air vehicle on the eight-wheeled KamAZ-6560 truck. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,ARMOUR,CANVAS} from '../../../core/surface.js';
import {RunningGear} from '../../../core/running.js';

export const meta={
  id:'pantsir-s1',name:'Pantsir-S1',faction:'russia',kind:'vehicle',antiAir:true,
  twin:'stryker-shorad',
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size of the KamAZ-6560 in metres. The guns and missiles end over the crew cabin, so they add nothing to the length
  size:{hull:10.3,width:2.55,overall:10.3},
  contact:[4.5,1.15],           // half length and half width of the shaded ground patch underneath
  shelter:[1.22,1.42],          // running gear inside this half width and below this height is kept dark
  view:{close:8.8,look:2.05,soft:1.6},
  gunLimits:[0,82],             // lowest and highest angle, degrees
  sources:['https://www.zr.ru/content/articles/984049-kamaz-man-shassi/','https://www.kolesa.ru/article/kamaz6560-s-zrpk-pancirs-bronirovannyj-ofis-2015-11-12','https://truck-encyclopedia.com/modern/russia/pantsir-S1.php','https://www.ausairpower.net/APA-96K6-Pantsir-2K22-Tunguska.html','https://armyrecognition.com/military-products/army/air-defense-systems/air-defense-vehicles/pantsir-s1-russia-uk'],
  known:['Sources disagree on size. The KamAZ-6560 is given as 10.3 by 2.55 m and 3.77 m high, a test drive of the armed one says about 11 m long, and two sources give 8.15 m by 2.4 to 2.47 m, which is too short for this truck\'s 7.14 m wheelbase. This one uses 10.3 and 2.55, and measures 10.17 m',
    'No source gives the height ready to fight. Here the sight on the roof is 4.1 m up and the top of the raised radar 5.3 m',
    'Published: length, width, wheelbase, tyre size, search radar face (1.78 by 0.94 m), number of tubes and barrels. Everything else is judged by eye, including axle spacing inside the wheelbase, tube length and turret shape',
    'The guns stop at level. The real ones are said to dip 9 degrees below it, but here the tubes would touch the crew cabin when the turret swings past',
    'The jacks swing out and down on hinges. The real ones slide straight down',
    'The tracking radar is fixed, tipped 9 degrees up. The real one tips by itself',
    'The missile rack sits a little higher than on the real one, so the guns show below it',
    'Doors, hatches and the driver\'s cab do not open, and there is nothing behind the dark windows',
    'Wheels do not rise and fall over bumps, both steered axles turn left and right wheels by the same angle, and the truck does not lift on its jacks']
};
const {dark:GRN2,panel:PANEL}=PAINT.russia,GRN=on(PAINT.russia.main,ARMOUR),CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),BAG=on(MAT.olive,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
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

// ---------- wheels: 425/85 R21 tyres, 1.256 m across. Published wheelbase 7.14 m, first to last axle
const AX=[3.70,1.75,-1.98,-3.44],STEER=[28,18],WR=.628,ZC=1.025;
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

// ---------- truck: frame, axles, engine, tanks, bumper
const RAIL=[1.05,1.34],JX=[.80,-4.47],JY=1.02,JZ=1.165,REAR=-4.98,FRONT=5.06;
function chassis(){
  const b=new Builder();
  for(const s of[-1,1]){mirror(b,s);
    // frame rail: a channel, with rivets
    b.box((REAR+4.75)/2+.05,1.195,.430,4.60-REAR,.27,.016,.004,GRN2);for(const y of[1.068,1.322])b.box((REAR+4.75)/2+.05,y,.395,4.60-REAR,.016,.085,.004,GRN2);
    bolts(b,span(-4.7,2.7,14).flatMap(x=>[1.13,1.26].map(y=>[x,y,.438,PI/2,0])),STEEL);
    // leaf springs, hangers, shock absorbers
    for(const x of AX.slice(0,2)){for(let i=0;i<5;i++){const L=.74-i*.12;b.tube([[x-L,1.02-i*.022,.50],[x,.88-i*.022,.50],[x+L,1.02-i*.022,.50]],.013,DARK,5,6)}for(const q of[-.74,.74])b.box(x+q,1.05,.48,.09,.14,.08,.012,GRN2);b.box(x,.80,.50,.16,.17,.11,.012,GRN2);b.bar([x+.10,.66,.60],[x+.34,1.20,.52],.030,DARK,10);b.bar([x+.22,.93,.558],[x+.34,1.20,.52],.040,GRN2,10)}
    const m=(AX[2]+AX[3])/2;for(let i=0;i<7;i++){const L=.80-i*.09;b.tube([[m-L,.84+i*.024,.50],[m,.94+i*.024,.50],[m+L,.84+i*.024,.50]],.014,DARK,5,6)}b.box(m,1.03,.50,.24,.30,.12,.02,GRN2);
    for(const x of[AX[2],AX[3]])b.bar([x,.52,.44],[m,.62,.44],.030,GRN2,8);
    // brake chambers, hoses
    for(const x of AX){b.at(x-.20,.78,.40,0,-PI/2,0).cyl(0,.12,.075,DARK,16).pop();b.tube([[x-.20,.80,.40],[x-.24,.98,.36],[x-.18,1.12,.38]],.011,RUB,6,10)}
    // jack brackets: beams out from the frame to each leg
    for(const x of JX){b.box(x,JY,.76,.16,.17,.70,.016,GRN);for(const q of[-.085,.085])b.box(x+q,JY,JZ-.02,.028,.20,.15,.008,GRN2);b.at(x-.115,JY,JZ).cyl(0,.23,.028,STEEL,14).pop();b.loft([[x-.06,1.06,.45],[x+.06,1.06,.45],[x+.06,1.06,.95],[x-.06,1.06,.95]],[[x-.05,1.36,.45],[x+.05,1.36,.45],[x+.05,1.34,.50],[x-.05,1.34,.50]],.008,GRN2);b.tube([[x+.09,1.05,.55],[x+.12,1.12,.85],[x+.07,1.10,JZ-.10]],.011,DARK,6,12)}
    b.pop()}
  for(const x of[4.40,2.75,.95,-.60,-1.50,-2.71,-3.95,-4.85])b.box(x,1.19,0,.10,.20,.84,.010,GRN2);
  // axles: beams with the differential in the middle, drive shafts between them
  for(const[i,x]of AX.entries()){b.at(x,WR,-.80,0,-PI/2,0).lathe([[0,.070],[.50,.075],[.58,.12],[.66,.205],[.76,.235],[.86,.205],[.94,.12],[1.02,.075],[1.60,.070]],20,GRN2).pop();for(const s of[-1,1])b.at(x,WR,s*.80,0,-s*PI/2,0).cyl(-.05,.06,.17,GRN2,18).pop();b.at(x+(i<2?-.20:.20),WR,0).cyl(-.08,.08,.13,DARK,16).pop();
    if(i<2){b.bar([x-.30,.60,-.74],[x-.30,.60,.74],.024,DARK,8)}}
  for(const[a,c]of[[3.42,2.0],[1.48,.55],[-.45,-1.70],[-2.24,-3.18]]){b.bar([a,WR+.02,0],[c,a===3.42||a===-2.24?WR+.02:.82,0],.042,STEEL,12);for(const x of[a,c])b.at(x,x===a||a===3.42||a===-2.24?WR+.02:.82,0).cyl(-.05,.05,.068,DARK,12).pop()}
  b.box(.05,.90,0,.80,.46,.56,.04,GRN2);bolts(b,[-.2,.05,.3].flatMap(x=>[-.2,.2].map(z=>[x,1.13,z])));   // transfer case
  // engine, gearbox and sump under the cab
  b.box(3.95,1.13,0,1.20,.52,.74,.05,DARK);b.box(3.95,.84,0,.80,.18,.42,.05,GRN2);b.at(1.95,1.05,0).lathe([[0,.16],[.7,.20],[1.1,.27],[1.40,.30]],20,DARK).pop();
  // tow bar behind, lights, rear beam and hooks
  b.box(REAR+.02,1.17,0,.07,.30,2.20,.014,GRN);b.box(REAR-.02,1.05,0,.06,.09,2.44,.012,GRN2);
  b.at(REAR-.01,1.17,0,0,PI,0).lathe([[-.02,.10],[.03,.10],[.05,.06],[.05,.0]],20,DARK).pop();b.at(REAR+.06,1.17,0).box(-.08,0,0,.05,.22,.30,.012,GRN2).pop();
  for(const s of[-1,1]){mirror(b,s);b.box(REAR-.025,1.17,.98,.045,.10,.36,.010,DARK);b.box(REAR-.050,1.17,.90,.012,.07,.13,.004,RED);b.box(REAR-.050,1.17,1.05,.012,.07,.10,.004,OPT);b.box(REAR+.01,1.02,.52,.09,.10,.07,.012,GRN2);torus(b,REAR-.035,.985,.52,.05,.016,STEEL,PI/2);
    b.box(-4.235,.80,1.02,.016,.42,.42,.004,RUB);b.box(-4.235,1.03,.86,.035,.05,.78,.006,GRN2);b.pop()}
  // subframe that carries the cabins and the turret
  for(const s of[-1,1]){mirror(b,s);b.box(-1.25,1.46,.62,6.80,.20,.14,.014,GRN);for(const x of[1.90,1.05,.20,-.75,-2.72,-3.95]){b.box(x,1.40,.72,.16,.24,.05,.010,GRN2);bolts(b,[[x-.05,1.44,.745,PI/2,0],[x+.05,1.44,.745,PI/2,0],[x,1.34,.745,PI/2,0]],STEEL)}b.pop()}
  for(const x of[1.95,1.02,.35,-.80,-1.9,-2.72,-3.6,-4.60])b.box(x,1.50,0,.10,.12,x<-4.3?1.30:2.30,.010,GRN2);
  // fuel tank each side, battery box and air bottles in front of them, tool chest behind
  for(const s of[-1,1]){mirror(b,s);
    b.at(-.02,0,0);b.loft([[-1.02,.70,.52],[-.05,.70,.52],[-.05,.70,1.10],[-1.02,.70,1.10]],[[-1.02,1.28,.52],[-.05,1.28,.52],[-.05,1.28,1.10],[-1.02,1.28,1.10]],.045,GRN);
    for(const x of[-.84,-.24]){b.box(x,.99,.82,.05,.62,.62,.010,GRN2);b.box(x,1.02,1.128,.055,.60,.010,.004,STRAP)}b.at(-.54,1.05,1.10,0,-PI/2,0).lathe([[0,.055],[.035,.055],[.040,.045],[.040,0]],20,DARK).pop();b.pop();
    b.box(.34,1.00,.80,.56,.50,.56,.020,GRN);b.box(.34,1.00,1.086,.48,.42,.014,.006,GRN2);for(const x of[.18,.50])b.box(x,1.17,1.098,.05,.09,.016,.005,STEEL);bolts(b,[.14,.54].flatMap(x=>[.83,.96].map(y=>[x,y,1.093,PI/2,0])));
    for(const y of[.70,.56])b.at(.10,y,.72).lathe([[0,0],[.02,.05],[.05,.062],[.45,.062],[.48,.05],[.50,0]],18,GRN2).pop();
    b.box(-1.18,1.21,.80,.16,.10,.60,.010,GRN2);b.pop()}
  // mudguards: half rounds over the second axle, long flat ones over the back pair
  for(const s of[-1,1]){mirror(b,s);arch(b,AX[1],WR,.725,.22,PI-.22,.80,1.245,9,GRN2);b.bar([AX[1],1.36,.45],[AX[1],1.36,1.20],.018,GRN2);
    for(const x of[AX[2],AX[3]])arch(b,x,WR,.715,x===AX[2]?.72:.25,x===AX[2]?PI-.25:PI-.55,.80,1.245,7,GRN2);
    for(const[x,d]of[[AX[2]+.72,-.02],[AX[0]-.79,0]])b.box(x+d,.86,1.02,.014,.46,.42,.004,RUB);b.bar([-2.71,1.34,.45],[-2.71,1.34,1.20],.018,GRN2);
    b.pop()}
  // front bumper: heavy beam with a cut-out, fog lamps, tow eyes and folding step
  const B=(z0,z1,y0,y1,x0=4.78,x1=FRONT)=>b.box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,.022,GRN);
  B(-1.235,1.235,1.10,1.30);B(-.80,.80,.74,.88);for(const s of[-1,1]){mirror(b,s);
    b.loft([[4.42,.72,.76],[5.00,.72,.76],[5.00,.72,1.15],[4.92,.72,1.235],[4.42,.72,1.235]],[[4.42,1.105,.76],[FRONT,1.105,.76],[FRONT,1.105,1.12],[4.96,1.105,1.235],[4.42,1.105,1.235]],.022,GRN);
    b.box(FRONT-.012,.94,.98,.040,.13,.24,.008,DARK);b.box(FRONT+.008,.94,.98,.012,.10,.20,.003,WHT);b.box(FRONT-.02,1.205,1.05,.05,.075,.13,.008,DARK);b.box(FRONT+.008,1.205,1.05,.012,.05,.10,.003,OPT);
    b.box(4.92,.99,.52,.16,.12,.05,.012,GRN2);torus(b,5.02,.985,.52,.055,.017,STEEL,PI/2);
    for(const y of[.80,1.02])b.box(4.66,y,1.238,.34,.055,.020,.004,HOLE);b.bar([4.50,.66,1.18],[4.82,.66,1.18],.015,STEEL);for(const x of[4.50,4.82])b.bar([x,.66,1.18],[x,.74,1.18],.012,STEEL);
    bolts(b,[[FRONT,1.02,.80,0,-PI/2],[FRONT,1.02,1.09,0,-PI/2],[FRONT,.87,.80,0,-PI/2]]);b.pop()}
  b.box(4.90,.99,0,.20,.24,1.52,.008,HOLE);for(const z of[-.34,0,.34])b.box(4.99,.99,z,.05,.24,.045,.006,GRN2);b.bar([5.0,.99,-.75],[5.0,.99,.75],.016,GRN2);b.box(FRONT+.003,1.20,0,.016,.11,.52,.004,DARK);
  return b.geometry()}

// ---------- cab
const CX=[5.00,4.72],CY=[1.40,2.13,2.70],CW=[1.235,1.165],RAKE=Math.atan2(CX[0]-CX[1],CY[2]-CY[1]),LEAN=Math.atan2(CW[0]-CW[1],CY[2]-CY[1]);
function cab(){
  const b=new Builder(),BK=3.16,ring=(y,x,w,c=.15,bk=BK)=>[[bk,y,-w],[x-c,y,-w],[x,y,-w+c],[x,y,w-c],[x-c,y,w],[bk,y,w]];
  b.loft(ring(CY[0],5.035,CW[0]),ring(CY[1],CX[0],CW[0]),.022,GRN);b.loft(ring(CY[1]-.01,CX[0]-.012,CW[0]-.006),ring(CY[2],CX[1],CW[1]),.016,GRN);
  b.loft(ring(CY[2]-.01,CX[1]+.03,CW[1]+.012,.17),ring(2.86,4.60,1.10,.20),.030,GRN);b.loft(ring(2.85,4.56,1.07,.20),ring(2.965,4.10,.92,.25,3.30),.030,GRN);
  // windscreen, its rubber, middle seam, wipers
  const xm=(CX[0]+CX[1])/2,ym=(CY[1]+CY[2])/2;b.at(xm,ym,0,0,0,RAKE);b.box(-.004,.0,0,.022,.565,2.09,.008,RUB);b.box(.006,.0,0,.016,.505,2.02,.006,GLASS);
  for(const[z,t]of[[-.78,.52],[-.10,.55],[.58,.55]]){b.bar([.030,-.275,z],[.030,-.10,z+t*.62],.008,DARK,6);b.bar([.026,-.17,z+t*.10],[.026,-.03,z+t*1.12],.010,RUB,6);b.at(.02,-.285,z).cyl(-.01,.03,.022,DARK,12).pop()}
  b.pop();b.at(4.70,2.705,0,0,0,.35).box(.05,0,0,.20,.016,2.06,.006,GRN2).pop();
  // front panel: hinged hood, grille between the headlamps
  b.box(5.022,1.925,0,.026,.345,2.02,.012,GRN);b.box(5.024,2.095,0,.030,.018,2.06,.005,GRN2);for(const z of[-.55,.55])b.box(5.045,1.80,z,.020,.030,.14,.006,GRN2);bolts(b,[-.92,.92].flatMap(z=>[1.80,2.04].map(y=>[5.036,y,z,0,-PI/2])));
  b.box(5.030,1.590,0,.026,.285,2.24,.012,GRN2);for(const y of[1.505,1.585,1.665]){b.box(5.040,y,0,.020,.052,1.34,.004,HOLE);b.box(5.052,y+.040,0,.018,.018,1.36,.004,GRN)}for(const z of[-.45,0,.45])b.box(5.050,1.585,z,.014,.22,.024,.004,GRN);
  for(const s of[-1,1]){mirror(b,s);
    b.box(5.040,1.585,.905,.030,.235,.30,.012,GRN);b.at(5.035,1.585,.88).lathe([[0,.098],[.030,.098],[.036,.090],[.024,.084]],28,DARK).lathe([[.022,.084],[.040,.050],[.046,0]],28,WHT).pop();b.box(5.050,1.585,1.02,.016,.10,.045,.004,OPT);
    b.box(5.00,1.42,.55,.05,.035,.24,.008,GRN2);
    b.pop()}
  // sides: door with a raked window, sleeper window, hatch, handles, seams
  for(const s of[-1,1]){mirror(b,s);
    b.at(0,CY[1],CW[0],-LEAN,0,0);const H=(CY[2]-CY[1])/Math.cos(LEAN);
    plate(b,[[3.80,-.02],[4.86,-.02],[4.64,H-.035],[3.80,H-.035]],-.01,.010,.006,GRN);plate(b,[[3.855,.030],[4.765,.030],[4.605,H-.075],[3.855,H-.075]],.004,.018,.006,RUB);
    plate(b,[[3.880,.055],[4.150,.055],[4.150,H-.10],[3.880,H-.10]],.012,.024,.004,GLASS);plate(b,[[4.185,.055],[4.720,.055],[4.590,H-.10],[4.185,H-.10]],.012,.024,.004,GLASS);
    plate(b,rect(3.25,3.62,.03,H-.06),.0,.014,.006,RUB);plate(b,rect(3.285,3.585,.065,H-.095),.008,.020,.004,GLASS);b.pop();
    const zz=CW[0];plate(b,[[3.80,1.46],[4.30,1.52],[4.55,1.44],[4.86,1.44],[4.86,2.115],[3.80,2.115]],zz-.01,zz+.010,.006,GRN);
    plate(b,rect(3.27,3.60,1.62,1.94),zz-.01,zz+.012,.010,GRN2);b.box(3.36,1.78,zz+.018,.05,.09,.016,.004,STEEL);
    b.box(3.93,1.93,zz+.020,.16,.045,.026,.010,DARK);b.box(4.05,1.80,zz+.014,.05,.05,.014,.006,DARK);b.box(4.32,2.055,zz+.012,.92,.022,.012,.004,GRN2);
    for(const y of[1.60,2.02])b.box(4.86,y,zz+.014,.09,.050,.028,.008,GRN2);grab(b,3.72,1.66,2.44,zz-.03,DARK);b.box(4.94,1.98,zz-.075,.055,.06,.12,.010,OPT);
    // mirrors on tube arms
    b.tube([[4.76,2.62,1.18],[4.98,2.66,1.30],[5.02,2.58,1.33],[5.02,2.02,1.33],[4.96,1.98,1.24]].map(p=>[p[0],p[1],p[2]-.045]),.012,DARK,6);
    b.box(4.985,2.42,1.262,.050,.36,.075,.016,DARK);b.box(4.958,2.42,1.262,.008,.31,.060,.003,GLASS);b.box(4.985,2.12,1.262,.050,.16,.075,.014,DARK);b.box(4.958,2.12,1.262,.008,.12,.060,.003,GLASS);
    // front wheel arch and the skirt behind it
    arch(b,AX[0],WR,.775,.05,PI+.02,.96,1.272,13,GRN);arch(b,AX[0],WR,.755,.05,PI+.02,1.24,1.276,13,GRN2);
    b.loft([[4.42,1.10,1.0],[4.50,1.10,1.0],[4.50,1.10,1.235],[4.42,1.10,1.235]],[[4.18,1.42,1.0],[5.0,1.42,1.0],[5.0,1.42,1.235],[4.18,1.42,1.235]],.010,GRN);
    b.box(3.02,1.385,1.12,.34,.030,.24,.006,GRN2);
    // roof lamp, marker lights, gutter, grab rail
    b.at(4.40,2.90,1.02).post(0,-.06,0,.018,.10,DARK,10).lathe([[-.06,0],[-.055,.05],[.02,.075],[.045,.075],[.048,.068],[.038,.062]],20,DARK).lathe([[.036,.062],[.048,.030],[.050,0]],20,WHT).pop();
    b.tube([[4.30,2.935,.74],[4.26,3.00,.74],[3.60,3.02,.74],[3.56,2.95,.74]],.012,GRN2,6);b.pop()}
  for(const z of[-.30,0,.30])b.box(4.40,2.930,z,.09,.045,.13,.012,OPT);
  // roof hatch, back wall ribs
  b.box(3.72,2.975,0,.62,.035,.66,.014,GRN2);b.box(3.72,2.995,0,.56,.022,.60,.010,GRN);b.box(3.46,3.0,0,.05,.03,.20,.006,DARK);for(const z of[-.8,-.4,0,.4,.8])b.box(BK-.008,2.05,z,.024,1.15,.05,.006,GRN2);
  // whip aerials on the back corners of the roof, clear of the turning missiles
  for(const z of[-.84,.84]){b.box(3.40,2.95,z,.14,.10,.14,.012,GRN2);b.post(3.40,2.99,z,.040,.09,DARK,16);b.post(3.40,3.08,z,.022,.12,RUB,12);b.tube([[3.40,3.19,z],[3.37,3.8,z*1.01],[3.28,4.5,z*1.02],[3.16,5.05,z*1.03]],.0065,DARK,5,14)}
  // ---- between cab and cabin: spare wheel carrier, air intake stack, filter, radiator pack
  b.box(2.62,1.40,0,.80,.09,2.05,.014,GRN2);for(const z of[.13,.87])b.box(2.76,2.02,z,.06,1.20,.06,.010,GRN2);b.box(2.76,2.60,.50,.06,.06,.80,.010,GRN2);b.at(2.49,2.075,.50).cyl(0,.10,.07,DARK,16).pop().bar([2.70,2.0,.50],[2.76,2.6,.50],.018,STEEL);   // carrier
  b.at(2.95,1.42,-1.00,0,0,PI/2).lathe([[0,0],[0,.13],[.72,.13],[.75,.115],[1.42,.115],[1.44,.17],[1.54,.18],[1.60,.13],[1.62,0]],26,GRN).pop();for(const y of[1.60,1.95,2.3])b.at(2.95,y,-1.00,0,0,PI/2).lathe([[0,.118],[0,.138],[.03,.138],[.03,.118]],24,DARK).pop();
  b.at(2.97,1.62,.98,0,-PI/2,0).lathe([[-.55,0],[-.55,.15],[-.53,.17],[.14,.17],[.17,.15],[.17,.04],[.19,0]],28,GRN2).pop();for(const z of[.62,1.04])b.at(2.97,1.62,z,0,-PI/2,0).lathe([[0,.168],[0,.180],[.03,.180],[.03,.168]],24,DARK).pop();b.tube([[2.97,1.74,.80],[2.95,2.1,.75],[2.96,2.35,.2],[2.95,2.30,-.60],[2.95,2.25,-.95]],.055,RUB,12,24);
  b.box(2.42,1.95,-.62,.46,1.02,1.10,.016,GRN2);for(const x of span(2.23,2.61,9))b.box(x,1.95,-1.180,.016,.94,.020,.003,GRN2);b.box(2.42,1.95,-1.172,.42,.94,.012,.002,HOLE);for(const y of[1.47,1.95,2.43])b.box(2.42,y,-1.190,.47,.030,.022,.005,GRN);b.box(2.66,1.95,-.62,.010,.90,.96,.002,HOLE);for(const y of span(1.55,2.35,9))b.box(2.668,y,-.62,.014,.022,.98,.003,GRN2);
  b.tube([[2.30,2.46,-.40],[2.30,2.60,-.35],[2.22,2.62,-.20],[2.10,2.60,-.10]],.03,RUB,8,14);b.box(2.42,2.50,-.62,.30,.09,.50,.014,GRN);
  return b.geometry()}

// ---------- crew cabin, equipment boxes, turret bed
const HW=1.215,TX=-.82,DECK=2.66;
function body(){
  const b=new Builder();
  // crew cabin with a sloped roof
  b.prism([[2.08,1.57],[2.08,2.90],[1.72,2.92],[.965,2.78],[.965,1.57]],-HW,HW,.020,GRN);
  for(const x of[2.092])for(const z of[-.9,-.3,.3,.9])b.box(x,2.2,z,.016,1.2,.05,.005,GRN2);
  b.box(1.90,2.925,0,.24,.028,.70,.008,GRN2);b.at(1.34,2.862,-.55,0,0,.183).box(0,0,0,.44,.05,.52,.014,GRN2).box(0,.035,0,.36,.022,.44,.008,GRN).pop();b.at(1.32,2.862,.45,0,0,.183).box(0,0,0,.46,.12,.72,.018,GRN).pop();for(const z of span(.18,.72,8))b.at(1.32,2.93,z,0,0,.183).box(0,0,0,.38,.010,.030,.002,DARK).pop();
  // side door: thick, two hinges, bolt handle, small armoured window, step ladder folded beside it
  for(const s of[-1,1]){mirror(b,s);
    const D=(x0,x1,y0,y1,c)=>[[x0+c,y0],[x1-c,y0],[x1,y0+c],[x1,y1-c],[x1-c,y1],[x0+c,y1],[x0,y1-c],[x0,y0+c]];
    plate(b,D(1.16,1.94,1.64,2.76,.07),HW-.01,HW+.012,.005,GRN2);plate(b,D(1.185,1.915,1.665,2.735,.06),HW+.0,HW+.034,.010,GRN);
    for(const y of[1.86,2.52]){b.box(1.93,y,HW+.034,.20,.055,.024,.007,GRN2);b.post(1.975,y-.05,HW+.036,.021,.10,GRN2,14,.004);bolts(b,[1.86,1.90].map(x=>[x,y,HW+.044,PI/2,0]))}
    b.box(1.29,2.18,HW+.040,.09,.12,.018,.006,GRN2);b.at(1.29,2.19,HW+.048).bar([0,0,0],[.15,.03,.015],.013,STEEL).pop();b.box(1.60,2.46,HW+.040,.26,.19,.018,.007,GRN2);b.box(1.60,2.46,HW+.050,.19,.12,.012,.004,GLASS);
    grab(b,1.075,1.80,2.52,HW);bolts(b,[1.62,1.95,2.30,2.62].flatMap(y=>[[1.02,y,HW,PI/2,0],[2.03,y,HW,PI/2,0]]));
b.box(1.54,1.545,HW+.030,.40,.030,.070,.006,GRN2);for(const x of[1.38,1.70])b.box(x,1.59,HW+.010,.03,.09,.03,.005,GRN2);   // step under the door
    b.box(2.00,2.80,HW+.004,.10,.05,.05,.008,OPT);b.pop()}
  // narrow box behind it: cooling and generator, with a round-cornered cover
  b.box(.70,2.055,0,.52,.97,1.94,.018,GRN);b.box(.70,2.555,0,.46,.040,1.60,.010,GRN2);for(const s of[-1,1]){mirror(b,s);b.box(.70,2.22,.975,.34,.32,.030,.012,GRN2);b.box(.70,2.22,.992,.26,.24,.012,.006,GRN);bolts(b,[.57,.83].flatMap(x=>[2.09,2.35].map(y=>[x,y,.990,PI/2,0])));b.box(.84,2.22,1.002,.03,.09,.014,.004,STEEL);b.tube([[.55,1.60,1.0],[.56,1.80,1.02],[.60,1.95,1.0],[.66,2.04,.985]],.018,DARK,6,12);b.pop()}
  // turret bed
  b.box(-1.08,2.145,0,3.02,1.03,HW*2,.022,GRN);b.box(-3.49,2.125,0,1.30,1.05,HW*2,.022,GRN);b.box(-2.72,2.10,0,.28,.90,1.80,.012,GRN2);
  b.post(TX,DECK-.02,0,.98,.050,GRN2,64,.012);b.post(TX,DECK+.02,0,.90,.055,DARK,64,.010);bolts(b,span(0,2*PI,25).slice(1).map(a=>[TX+.945*Math.cos(a),DECK+.028,.945*Math.sin(a)]),STEEL);
  for(const s of[-1,1]){mirror(b,s);
    // front half: louvres above, big door below. Back half: rail racks with kit
    for(const[x0,x1]of[[-.06,.34],[-1.02,-.30]]){const c=(x0+x1)/2,w=x1-x0;b.box(c,2.485,HW+.006,w+.05,.225,.022,.006,GRN2);b.box(c,2.485,HW+.014,w-.02,.165,.012,.002,HOLE);for(const y of span(2.42,2.55,5))b.at(c,y,HW+.022,.65,0,0).box(0,0,0,w-.01,.036,.007,.002,GRN).pop()}
    const y0=1.73,y1=2.31;b.box(-.35,(y0+y1)/2,HW+.008,1.40,y1-y0,.030,.012,GRN);for(const y of[1.86,2.18]){b.box(-1.00,y,HW+.026,.15,.05,.022,.006,GRN2);b.post(-1.075,y-.05,HW+.026,.018,.10,GRN2,12,.004)}
    b.box(-.36,2.02,HW+.026,.022,.50,.014,.004,GRN2);for(const x of[.24,-.24])b.at(x,2.02,HW+.022).box(0,0,0,.07,.11,.014,.005,DARK).bar([0,.03,.02],[0,-.05,.022],.009,STEEL).pop();
    for(const y of[1.72,1.95,2.18,2.41])b.box(-1.86,y,HW+.062,1.34,.030,.022,.005,GRN);for(const x of[-1.20,-1.64,-2.08,-2.52]){b.box(x,2.06,HW+.062,.030,.74,.026,.005,GRN);for(const y of[1.72,2.41])b.box(x,y,HW+.028,.035,.035,.07,.005,GRN2)}
    // diagonal bracing in the gap, back box doors
    for(const x of[-2.66,-2.79])b.bar([x,1.60,1.12],[x+.06,2.60,1.12],.026,GRN2,8);
    b.box(-3.49,2.13,HW+.008,1.10,.80,.028,.012,GRN);b.box(-3.49,2.13,HW+.024,.024,.76,.014,.004,GRN2);for(const x of[-3.96,-3.02])for(const y of[1.88,2.38])b.box(x,y,HW+.026,.13,.045,.020,.005,GRN2);for(const x of[-3.60,-3.38])b.box(x,2.10,HW+.026,.05,.12,.014,.005,STEEL);
    b.bar([-3.0,2.62,HW+.030],[-4.0,2.62,HW+.030],.012,GRN2);for(const x of[-3.0,-3.5,-4.0])b.bar([x,2.62,HW],[x,2.62,HW+.030],.010,GRN2);
    // deck rails and lifting eyes
    for(const[x,z]of[[.32,1.10],[-2.50,1.10],[-2.95,1.10],[-4.05,1.10]])torus(b,x,DECK+.03,z,.042,.014,GRN2);
    b.tube([[-1.95,DECK,1.12],[-1.95,DECK+.10,1.12],[-2.40,DECK+.10,1.12],[-2.40,DECK,1.12]],.012,GRN2,6);b.pop()}
  // kit in the racks: rolled canvas, boxes, tools
  for(const[s,x,l,m,n]of[[1,-1.42,.40,BAG,2],[1,-1.86,.40,CAN2,5],[-1,-2.30,.40,BAG,7]]){b.at(x,1.86,s*(HW+.012),0,PI/2,0).bag(0,0,0,.080,.25,l,m,n,20).pop();b.at(x,2.12,s*(HW+.012),0,PI/2,0).bag(0,0,0,.080,.23,l*.94,m===BAG?CAN2:BAG,n+2,20).pop()}
  b.box(-1.42,1.95,-HW-.018,.36,.40,.070,.012,OLV);b.box(-1.86,1.95,-HW-.018,.36,.40,.070,.012,GRN2);
  b.at(-2.30,2.06,HW+.028).bar([0,-.30,0],[0,.26,0],.015,CANV,8).box(0,.29,0,.24,.06,.030,.008,STEEL).pop();b.at(-2.18,2.02,HW+.026).bar([0,-.10,0],[0,.36,0],.015,CANV,8).loft([[-.09,-.34,-.004],[.09,-.34,-.004],[.10,-.12,-.006],[-.10,-.12,-.006]],[[-.09,-.34,.004],[.09,-.34,.004],[.10,-.12,.008],[-.10,-.12,.008]],.002,DARK).pop();
  // back wall: ladder, cable drums, power sockets, exhaust
  const W=-4.14;for(const z of[.30,.66])b.bar([W-.09,1.50,z],[W-.09,2.80,z],.016,GRN2);for(const y of span(1.62,2.62,5))b.bar([W-.09,y,.30],[W-.09,y,.66],.013,STEEL);for(const z of[.30,.66])for(const y of[1.75,2.55])b.bar([W+.02,y,z],[W-.09,y,z],.012,GRN2);
  b.box(W-.010,2.12,-.50,.030,.74,.90,.012,GRN2);b.box(W-.024,2.12,-.50,.022,.66,.82,.010,GRN);b.box(W-.040,2.12,-.14,.018,.14,.05,.005,STEEL);for(const y of[1.88,2.36])b.box(W-.036,y,-.93,.020,.05,.16,.005,GRN2);
  for(const y of[1.74,1.92])b.at(W-.01,y,.96,0,PI,0).lathe([[0,.060],[.025,.056],[.045,.050],[.045,0]],18,DARK).pop();
  // rear platform over the frame end, with a cable drum and a chest
  b.box(-4.67,1.59,0,.62,.045,1.60,.008,GRN2);for(const z of span(-.72,.72,13))b.box(-4.67,1.615,z,.58,.010,.022,.002,STEEL);
  b.at(-4.62,1.88,-.62,0,-PI/2,0);b.lathe([[0,0],[0,.25],[.025,.25],[.025,.12],[.36,.12],[.36,.25],[.385,.25],[.385,0]],30,GRN2);for(const r of[.145,.175,.205])for(const q of span(.055,.33,8))b.at(q,0,0,0,PI/2,0).geo(new THREE.TorusGeometry(r,.018,5,20),RUB).pop();b.pop();
  b.box(-4.62,1.77,.10,.34,.30,.42,.014,OLV);b.box(-4.62,1.925,.10,.35,.018,.43,.005,GRN2);for(const z of[-.02,.22])b.box(-4.795,1.86,z,.012,.07,.04,.003,STEEL);
  return b.geometry()}

// one jack, modelled as stowed: standing up from its hinge with the foot on top
function jack(){const b=new Builder(),T=JY+1.012;
  b.at(0,JY,JZ,0,0,PI/2).lathe([[-.055,0],[-.055,.045],[-.03,.062],[.56,.062],[.57,.070],[.62,.070],[.625,.060],[.625,.044],[.93,.044],[.93,0]],22,GRN2).lathe([[.625,.0445],[.93,.0445]],22,STEEL).pop();
  b.at(0,JY+.905,JZ).geo(new THREE.SphereGeometry(.060,16,10),STEEL).pop();b.loft([[-.055,T-.09,JZ-.055],[.055,T-.09,JZ-.055],[.055,T-.09,JZ+.055],[-.055,T-.09,JZ+.055]],[[-.105,T-.03,JZ-.115],[.105,T-.03,JZ-.115],[.105,T-.03,JZ+.115],[-.105,T-.03,JZ+.115]],.008,GRN2);b.box(0,T-.015,JZ,.23,.030,.25,.006,DARK);
  for(const y of[.14,.46])b.box(0,JY+y,JZ,.145,.05,.15,.012,GRN);b.tube([[.07,JY+.10,JZ],[.085,JY+.25,JZ],[.07,JY+.50,JZ]],.010,DARK,6,10);return b.geometry()}

// ---------- turret, measured from its ring
const ROOF=3.80,HINGE=[-1.27,3.66],PIVOT=[0,3.30];
function turret(){
  const b=new Builder();
  b.at(0,0,0,0,0,PI/2).lathe([[DECK+.06,.80],[DECK+.085,.86],[DECK+.14,.86],[DECK+.16,.83],[DECK+.16,0]],64,GRN).pop();bolts(b,span(0,2*PI,25).slice(1).map(a=>[.80*Math.cos(a),DECK+.155,.80*Math.sin(a)]));
  // body: narrow box between the guns, sloped neck behind carrying the search radar
  b.prism([[-.98,2.80],[-1.10,3.10],[-1.10,3.70],[-.96,ROOF],[.40,ROOF],[.44,3.74],[.44,2.80]],-.47,.47,.020,GRN);
  for(const s of[-1,1]){mirror(b,s);
    b.loft([[-.60,2.80,.46],[.55,2.80,.46],[.48,2.80,.54],[-.52,2.80,.54]],[[-.34,3.10,.46],[.34,3.10,.46],[.30,3.10,.50],[-.30,3.10,.50]],.012,GRN);
    b.at(0,PIVOT[1],.46,0,-PI/2,0).lathe([[0,.27],[.045,.27],[.055,.26],[.055,0]],36,GRN2).pop();bolts(b,span(0,2*PI,13).slice(1).map(a=>[.235*Math.cos(a),PIVOT[1]+.235*Math.sin(a),.510,PI/2,0]),STEEL);
    b.box(-.70,3.42,.478,.52,.50,.022,.010,GRN2);b.box(-.70,3.42,.490,.44,.42,.016,.008,GRN);bolts(b,[-.88,-.52].flatMap(x=>[3.25,3.59].map(y=>[x,y,.497,PI/2,0])));b.box(-.55,3.42,.502,.035,.11,.014,.004,STEEL);
    for(const y of[2.92,2.99,3.06])b.box(-.78,y,.474,.28,.035,.014,.003,HOLE);
    // yoke that holds the tracking radar
    b.prism([[.36,2.98],[.92,3.16],[.98,3.30],[.80,3.62],[.36,3.72]],.475,.505,.010,GRN);bolts(b,[[.50,3.12],[.80,3.24],[.70,3.54],[.48,3.62]].map(([x,y])=>[x,y,.505,PI/2,0]));
    torus(b,.30,ROOF+.025,.36,.042,.014,GRN2);torus(b,-.80,ROOF+.025,.36,.042,.014,GRN2);
    // hinge brackets for the radar mast
    b.prism([[-1.04,3.46],[-1.04,3.76],[HINGE[0]-.02,3.76],[HINGE[0]-.09,3.68],[HINGE[0]-.05,3.58]],.20,.245,.010,GRN);b.at(HINGE[0],HINGE[1],.17,0,-PI/2,0).cyl(0,.10,.048,GRN2,18).pop();b.pop()}
  // tracking radar: round drum on the front, tipped up a little, with a bolted cover ring and a tan radome
  b.at(.36,3.40,0,0,0,.16);b.lathe([[-.05,0],[-.05,.38],[.02,.43],[.10,.448],[.64,.448],[.66,.462],[.72,.462],[.735,.450]],60,GRN);b.lathe([[.725,.452],[.750,.436],[.775,.34],[.790,.20],[.796,0]],60,CANV);
  bolts(b,span(0,2*PI,33).slice(1).map(a=>[.690,.462*Math.cos(a),.462*Math.sin(a)]).map(([x,y,z])=>[x,y,z,Math.atan2(z,y),0]),STEEL);b.lathe([[.30,.448],[.30,.456],[.33,.456],[.33,.448]],60,GRN2);for(const y of span(-.30,.30,2))b.box(.45,y*.0-.452,0,.36,.014,.06,.004,GRN2);
  b.box(.58,.40,.33,.20,.14,.17,.018,GRN2);b.box(.685,.40,.33,.014,.10,.13,.004,OPT);b.box(.56,.41,-.32,.18,.12,.20,.018,GRN2);b.pop();
  // optical sight on the roof: pedestal, round-backed head, window in front
  const sx=.26;b.post(sx,ROOF-.01,0,.17,.05,GRN2,30);b.post(sx,ROOF+.03,0,.12,.06,DARK,24);b.at(sx,ROOF+.205,0);
    b.at(0,0,-.19,0,-PI/2,0).lathe([[0,0],[0,.115],[.02,.135],[.36,.135],[.38,.115],[.38,0]],30,GRN).pop();b.box(.085,0,0,.17,.235,.35,.018,GRN);b.box(.172,0,0,.016,.195,.31,.005,DARK);b.box(.180,.005,.065,.012,.15,.14,.004,OPT);b.box(.180,.005,-.085,.012,.11,.11,.004,GLASS);b.box(.13,.128,0,.20,.014,.37,.004,GRN2);for(const z of[-.187,.187])b.box(.19,.02,z,.10,.22,.010,.003,GRN2);
    b.tube([[-.10,-.06,.10],[-.20,-.10,.12],[-.24,-.17,.14],[-.25,-.21,.14]],.013,DARK,6,12);b.pop();
  // roof: hatches, seam strips, cable run, wind mast
  b.box(-.42,ROOF+.008,.20,.46,.026,.36,.010,GRN2);b.box(-.42,ROOF+.026,.20,.40,.018,.30,.007,GRN);b.box(-.42,ROOF+.045,.10,.12,.022,.03,.006,STEEL);bolts(b,[-.62,-.42,-.22].flatMap(x=>[.045,.355].map(z=>[x,ROOF+.020,z])));
  b.box(-.42,ROOF+.010,-.22,.46,.030,.30,.010,GRN);for(const x of span(-.60,-.24,8))b.box(x,ROOF+.028,-.22,.022,.012,.24,.002,DARK);b.tube([[.02,ROOF+.01,-.05],[-.1,ROOF+.02,-.02],[-.7,ROOF+.02,-.01],[-1.0,ROOF+.0,-.05],[-1.13,3.66,-.08]],.016,DARK,6,20);
  // back wall: cover, sockets, warning lamp
  b.box(-1.105,3.36,0,.024,.40,.60,.010,GRN2);bolts(b,[-.25,.25].flatMap(z=>[3.20,3.52].map(y=>[-1.118,y,z,0,PI/2])));for(const z of[-.36,.36])b.at(-1.09,3.20,z,0,PI,0).cyl(0,.05,.045,DARK,16).pop();b.post(-.88,ROOF-.01,-.36,.032,.07,OPT,16);
  return b.geometry()}

// ---------- search radar: mast that folds back, and the flat antenna that turns on top of it
const AY=4.72;
function mast(){const b=new Builder(),[x,y]=HINGE;
  b.at(x,y,-.165,0,-PI/2,0).cyl(0,.33,.075,GRN,22).pop();b.loft([[x-.09,y,-.15],[x+.07,y,-.15],[x+.07,y,.15],[x-.09,y,.15]],[[x-.075,AY-.62,-.11],[x+.075,AY-.62,-.11],[x+.075,AY-.62,.11],[x-.075,AY-.62,.11]],.014,GRN);
  b.post(x,AY-.63,0,.17,.06,GRN2,30);b.post(x,AY-.58,0,.13,.06,DARK,26);bolts(b,span(0,2*PI,11).slice(1).map(a=>[x+.145*Math.cos(a),AY-.572,.145*Math.sin(a)]),STEEL);
  b.tube([[x+.09,y+.10,.09],[x+.11,y+.25,.10],[x+.10,AY-.66,.09]],.013,DARK,6,10);b.bar([x-.12,y+.12,0],[x-.10,AY-.70,0],.026,STEEL,10);return b.geometry()}
function antenna(){const b=new Builder(),H=.47,W=.888;b.at(HINGE[0],AY,0);
  b.post(0,-.535,0,.10,.12,GRN2,22);b.box(-.02,-.40,0,.20,.12,.50,.018,GRN2);b.at(0,0,0,0,0,.10);
  // face: 1.78 by 0.94 m, a shallow tray with a ribbed back
  b.loft([[.045,-H,-W],[.045,-H,W],[.045,H,W],[.045,H,-W]],[[.105,-H,-W],[.105,-H,W],[.105,H,W],[.105,H,-W]],.012,GRN);b.box(.108,0,0,.012,H*2-.08,W*2-.08,.005,PANEL);
  for(const z of span(-.66,.66,5))b.box(.115,0,z,.008,H*2-.10,.012,.002,GRN2);for(const y of[-.22,.0,.22])b.box(.115,y,0,.008,.012,W*2-.10,.002,GRN2);
  b.loft([[.05,-H+.04,-W+.05],[.05,-H+.04,W-.05],[.05,H-.04,W-.05],[.05,H-.04,-W+.05]],[[-.15,-.24,-.62],[-.15,-.24,.62],[-.15,.26,.62],[-.15,.26,-.62]],.016,GRN);
  b.box(-.17,.01,0,.06,.34,.84,.014,GRN2);bolts(b,[-.36,-.12,.12,.36].flatMap(z=>[-.12,.14].map(y=>[-.198,y,z,0,PI/2])));
  for(const s of[-1,1]){b.bar([-.02,-.36,s*.76],[-.14,.20,s*.60],.014,GRN2);b.bar([-.02,.36,s*.76],[-.14,-.18,s*.60],.014,GRN2);b.box(.05,0,s*(W+.004),.09,.26,.016,.005,GRN2);torus(b,-.12,.30,s*.40,.035,.011,GRN2)}
  b.box(.03,H+.035,0,.12,.07,1.20,.014,GRN2);b.box(.094,H+.035,0,.010,.045,1.10,.003,DARK);   // friend-or-foe aerial along the top
  b.pop();b.pop();return b.geometry()}

// ---------- everything that tips up: two guns and twelve missile tubes. Pivot at the trunnion
const GZ=.655,GY=-.085,GEND=2.92,ROWS=[.69,.405,.12],COLS=[.905,1.215],TR=.098,TUBE=[.13,3.22];
function gun(){
  const b=new Builder();
  for(const s of[-1,1]){mirror(b,s);
    b.at(0,0,.52,0,-PI/2,0).lathe([[0,0],[0,.215],[.02,.23],[.045,.23],[.045,0]],32,GRN).cyl(0,.56,.085,GRN2,22).pop();
    // gun: receiver in an armoured trough, recoil sleeve, two barrels side by side
    b.prism([[-.36,-.19],[.42,-.19],[.62,-.15],[.62,-.01],[.42,.07],[-.30,.07],[-.36,.02]],GZ-.095,GZ+.095,.014,GRN);b.box(.05,.078,GZ,.60,.022,.15,.006,GRN2);b.box(-.37,-.07,GZ,.05,.16,.13,.010,DARK);for(const x of[-.18,.08,.32])b.box(x,.092,GZ,.05,.018,.16,.004,STEEL);
    bolts(b,[-.28,-.08,.14,.36].flatMap(x=>[-.15,.03].map(y=>[x,y,GZ+.095,PI/2,0])));
    // ammunition chute curling in from the turret
    for(let i=0;i<9;i++){const a=i/8*1.5;b.at(-.22+.12*Math.sin(a)*.6,-.20-.10*Math.sin(a),GZ-.02-.02*i*.5,0,0,-a*.35).box(0,0,0,.14,.024,.12,.005,DARK).pop()}
    for(const[i,o]of[-.043,.043].entries()){const E=i?GEND-.02:GEND-.30;b.at(0,GY,GZ+o);b.lathe([[.60,.036],[.66,.040],[1.20,.038],[1.21,.030],[1.95,.027],[E-.16,.025],[E-.15,.032],[E,.032],[E,.016]],16,GUNM).lathe([[E,.016],[E-.12,.015],[E-.12,0]],12,HOLE);
      // one barrel of each pair carries an open cage at the muzzle
      if(!i){for(const a of[0,PI/2,PI,PI*1.5])b.bar([E-.05,.030*Math.cos(a),.030*Math.sin(a)],[GEND+.02,.030*Math.cos(a),.030*Math.sin(a)],.0055,GUNM,5);for(const x of[E+.02,E+.16,GEND])b.at(x,0,0,0,PI/2,0).geo(new THREE.TorusGeometry(.031,.008,6,14),GUNM).pop()}b.pop()}
    for(const x of[.92,1.45,2.05,2.50]){b.box(x,GY,GZ,.06,.045,.165,.010,DARK);b.box(x,GY+.038,GZ,.035,.03,.05,.005,STEEL)}
    // missile rack: ribbed beam between the two columns, arms to every tube
    const zc=(COLS[0]+COLS[1])/2;b.box(.62,.405,zc,1.30,.70,.050,.010,GRN);for(const x of span(.16,1.18,8))b.box(x,.405,zc,.022,.66,.086,.004,GRN2);for(const y of[.065,.745])b.box(.67,y,zc,1.24,.035,.10,.008,GRN2);b.box(-.10,.30,zc,.05,.52,.20,.014,GRN2);
    b.prism([[-.10,-.10],[-.05,-.15],[.06,-.15],[.10,-.05],[.10,.80],[.02,.80],[-.10,.55]],COLS[0]-.10,COLS[1]+.10,.010,GRN);
    for(const z of COLS)for(const y of ROWS){b.at(0,y,z);
      b.lathe([[TUBE[0],0],[TUBE[0],TR-.010],[TUBE[0]+.012,TR],[TUBE[0]+.09,TR],[TUBE[0]+.10,TR-.006],[1.66,TR-.006],[1.665,TR+.003],[1.70,TR+.003],[1.705,TR-.006],[TUBE[1]-.10,TR-.006],[TUBE[1]-.095,TR+.003],[TUBE[1]-.010,TR+.003],[TUBE[1],TR-.006],[TUBE[1],TR-.014]],18,GRN);
      b.lathe([[TUBE[1]-.001,TR-.013],[TUBE[1]-.018,TR-.022],[TUBE[1]-.018,.045],[TUBE[1]-.004,.030],[TUBE[1]-.004,0]],18,PANEL);
      for(const x of[.36,1.12])b.lathe([[x,TR-.006],[x,TR+.010],[x+.045,TR+.010],[x+.045,TR-.006]],18,DARK);for(const x of[2.10,2.16])b.lathe([[x,TR-.006],[x,TR-.003],[x+.020,TR-.003],[x+.020,TR-.006]],18,CAN2);
      const d=Math.sign(zc-z);for(const x of[.38,1.14])b.box(x,0,d*(TR+.012),.09,.06,.045,.006,GRN2);b.box(.80,TR+.004,0,.14,.030,.045,.006,DARK);b.at(-.135,-.03,-Math.sign(zc-z)*.03).lathe([[0,0],[0,.030],[.13,.030]],10,DARK).pop();b.pop()}
    b.pop()}
  return b.geometry()}

export function build(){
  const mat=coatMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},moving=[],shape=f=>{const b=new Builder();f(b);return b.geometry()};
  root.add(mk(chassis(),'chassis'),mk(cab(),'cab'),mk(body(),'body'));
  const T=new THREE.Group(),G=new THREE.Group(),gg=gun();T.name='turret';G.name='gun';T.position.set(TX,0,0);T.add(mk(turret(),'turret_mesh'));root.add(T);
  G.position.set(...PIVOT,0);gg.translate(0,PIVOT[1],0);const gm=mk(gg,'gun_mesh');gm.position.y=-PIVOT[1];G.add(gm);T.add(G);
  // search radar: the mast tips back on its hinge, the antenna turns on the mast
  const M=new THREE.Group(),R=new THREE.Group(),mm=mk(mast(),'radar_mast_mesh'),am=mk(antenna(),'search_radar_mesh');M.name='radar_mast';R.name='search_radar';M.position.set(...HINGE,0);mm.position.set(-HINGE[0],-HINGE[1],0);
  R.position.set(0,AY-HINGE[1],0);am.position.set(-HINGE[0],-AY,0);R.add(am);M.add(mm,R);T.add(M);moving.push({node:M,name:'radar_mast',axis:[0,0,1],limits:[0,90],moves:{travel:[[0,0],[1,90]]}});
  // jacks: four copies of one leg, swinging out and down
  const leg=jack();JX.forEach((x,i)=>{for(const s of[1,-1]){const n=new THREE.Group(),name=`jack_${i?'rear':'front'}_${s>0?'right':'left'}`,m=mk(leg,name+'_mesh');n.name=name;n.position.set(x,JY,s*JZ);if(s<0)m.rotation.y=PI;m.position.set(0,-JY,-s*JZ);n.add(m);root.add(n);
    moving.push({node:n,name,axis:[1,0,0],limits:s>0?[0,180]:[-180,0],moves:{jacks:[[0,0],[1,s*180]]}})}});
  const running=new RunningGear(root,mat,ZC),tyre=shape(wheel);AX.forEach((x,i)=>running.wheel(tyre,'wheel_'+(i+1),x,WR,WR,{steer:STEER[i]||0}));
  // the spare is the same wheel, standing across the truck behind the cab
  const spare=mk(tyre,'spare_wheel');spare.rotation.y=PI/2;spare.position.set(2.60-ZC,1.447,.50);root.add(spare);
  // white tactical number on the crew cabin
  const num=(g,w,h)=>{g.fillStyle='#c4c1ae';g.font=`700 ${h*.9}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('418',w/2,h/2)};
  for(const s of[-1,1]){const n=decal(num,.44,.22,256,9+s);n.position.set(-3.18,2.34,s*(HW+.0235));if(s<0)n.rotation.y=PI;root.add(n)}
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.position.set(-.16,4.36,0);T.add(eye);muzzle.position.set(GEND+.06,GY,GZ);G.add(muzzle);
  return{root,sheets:surfacesReady(),turret:T,gun:G,eye,muzzle,running,moving,radars:[{node:R,name:'search_radar',axis:'y',speed:2.1}]}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
