// Russian Anti-Tank Post. x forward, y up, z right, metres.
// Our own design round real pieces: two Kornet missiles on one armoured mount, inside a horseshoe of thick sloped concrete blocks with
// earth against their feet. Spare missiles lie at the back under a heavy concrete roof on steel posts. Soldiers come in from behind.
import * as THREE from 'three';
import {PAINT,MAT,flagRussia} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS,ARMOUR,SOIL as SOIL_SHEET} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import {duckboard,spade} from '../../../core/base-machine-gun-nest.js';
import {tubeRack,sightBox,column,armourPlate} from '../../../core/base-anti-tank-post.js';
import {kornetTube} from '../../../core/kit-russia.js';

export const meta={
  id:'russia-anti-tank-post',name:'Anti-Tank Post',faction:'russia',kind:'building',
  twin:'usa-anti-tank-post',
  size:{hull:6.7,width:6.8},   // our own design size: the packed earth with everything on it
  contact:[3.2,3.2],           // half length and half width of the cleared ground
  shelter:[0,-5],              // no running gear to keep dark
  view:{close:7.4,look:1.2,soft:1.2},
  gun:{container:1.21,missile:.152,turn:60,tip:[-6,20]}, // Kornet container and missile, published metres. turn and tip in degrees
  sources:['https://en.wikipedia.org/wiki/9M133_Kornet','https://weaponsystems.net/system/1062-BB06%20-%20AT-14%20Spriggan','https://armyrecognition.com/military-products/army/anti-tank-systems-and-vehicles/anti-tank-guided-missiles/9m133-kornet-e'],
  known:['The surface detail (chips, rust, pits, weave) comes from AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'The missile containers are 1.21 m long, as published. No source gives how thick they are, so that is our own estimate round the 152 mm missile',
    'The mount for two missiles is our own design. The real two-missile mount sits on a vehicle. The sight is drawn by eye',
    'No gunner is shown',
    'The containers stay on the mount after firing',
    'No damaged or half-built version yet']
};
const GRN=on(K.still(PAINT.russia.main,.36),ARMOUR),GRN2=on(K.still(PAINT.russia.dark,.42),ARMOUR),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,olive:OLV,canvas:CANV,canvasDark:CAN2,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,EARTH,CONCRETE,CONCRETE_DARK}=K,{PI,cos,sin,min,max}=Math;
const CAST=on(mix(GRN,CONCRETE,.13,{r:.92,p:.26}),CAST_SHEET),CAP=on(mix(GRN2,CONCRETE_DARK,.12,{r:.92,p:.4}),CAST_SHEET),SOIL=on(shade(EARTH,1.12),SOIL_SHEET),LOG=shade(CANV,.6),BAGS=on(shade(CAN2,1.15),CANVAS);

// ---------- the main sizes
const S=.10,TOP=S+1.16,PX=.40,HEAD=S+1.26,PY=S+1.54,B=.09,N=7,A=2.02; // floor, top of the wall, column, its top, hinge, tubes above the hinge, blocks in the ring, where the ring ends
const ring=(r,y,n=30)=>[...Array(n).keys()].map(i=>{const a=i/n*2*PI;return[cos(a)*r,y,sin(a)*r]});

function ground(b){b.loft(ring(3.38,-.6),ring(3.38,-.01),.02,SOIL);b.loft(ring(3.38,-.011),ring(3.15,S-.03),.02,SOIL);
  const p=[[-3.0,-1.55],[-1.2,-2.3],[1.1,-2.3],[2.2,-1.0],[2.2,1.0],[1.1,2.3],[-1.2,2.3],[-3.0,1.55]];b.loft(p.map(([x,z])=>[x,-.3,z]),p.map(([x,z])=>[x,S,z]),.02,CONCRETE_DARK);
  for(const x of[-1.9,-.6])b.box(x,S+.001,0,.03,.006,3.6,.001,shade(CONCRETE_DARK,.6));b.at(-.85,S-.005,-.72);duckboard(b,1.5,.8,LOG);b.pop()}
// the ring: blocks cast one by one, each with a sloped outer face, lifting loops and a steel edge along the inside
function wall(b){for(let i=0;i<N;i++){const g=.006,a0=-A+2*A*i/N+g,a1=-A+2*A*(i+1)/N-g,q=(ri,ro)=>[[cos(a0)*ri,sin(a0)*ri],[cos(a0)*ro,sin(a0)*ro],[cos(a1)*ro,sin(a1)*ro],[cos(a1)*ri,sin(a1)*ri]],m=(a0+a1)/2,mid=cos((a1-a0)/2);
    K.cast(b,q(2.26,3.10),q(2.26,2.74),S-.12,TOP-.16,2,CAST);const y=v=>v.map(([x,z])=>[x,TOP-.161,z]);b.loft(y(q(2.22,2.82)),y(q(2.22,2.72)).map(([x,,z])=>[x,TOP,z]),.022,CAP);
    b.at(cos(m)*2.5*mid,TOP,sin(m)*2.5*mid,0,-m+PI/2,0);for(const s of[-1,1])K.torus(b,s*.36,.02,0,.045,.012,STEEL,0,PI/2*0,0,10);b.pop();
    // pale bar on every other block, so drivers see it at night
    if(i%2===0&&i!==3){b.at(cos(m)*2.965*mid,.74,sin(m)*2.965*mid,0,-m,.335);b.box(0,0,0,.012,.20,.42,.003,shade(WHT,.62));b.pop()}}}
const bank=(u,v)=>{const a=-A+.03+(2*A-.06)*u,k=v*v*(3-2*v),n=(.05*sin(u*37+v*5)+.035*sin(u*83+v*11))*sin(PI*v),r=2.93+.42*v;return[cos(a)*r,S+.40*(1-k*.6-v*.4)+n-.12*v,sin(a)*r]};
function berm(b){K.surface(b,bank,64,7,SOIL);b.at(0,0,0,0,0,0,[1,.5,1]);K.turf(b,(u,v)=>{const p=bank(u,.15+v*.8);return[p[0],p[1]/.5,p[2]]},1500,[shade(CANV,1.9),shade(CANV,1.5),shade(CANV,1.2),shade(OLV,1.3)],7);b.pop()}
function mount(b){b.post(PX,S-.02,0,.62,.10,CONCRETE,32,.02);column(b,PX,S+.07,HEAD,.14,GRN,GRN2,{n:6});b.tube([[PX-.14,S+.35,.05],[PX-.36,S+.14,.12],[PX-.7,S+.02,.35],[-1.2,S+.02,.9],[-1.65,S+.02,1.05]],.015,RUB,7,24)}
const EY=PY+.02,EZ=-.60; // the sight
function turntable(b){
  b.post(PX,HEAD-.02,0,.21,.06,GRN2,30,.008);b.box(PX,HEAD+.065,0,.40,.055,.80,.012,GRN);
  for(const s of[-1,1]){b.box(PX,(HEAD+PY)/2+.07,s*.385,.16,PY-HEAD+.02,.045,.010,GRN);b.at(PX,PY,s*.405,0,-PI/2*s,0).cyl(0,.04,.065,GRN2,8,.006).cyl(.035,.055,.032,STEEL,12,.004).pop()}
  // shield: thick flat plates that meet at an angle in front, like the bow of a carrier. The sight looks through a window
  const T=.030,X=PX+.46;armourPlate(b,X,HEAD-.16,[[0,-.95],[0,.86],[.28,.86],[.28,-.95]],T,GRN,-.14);
  const up=pts=>armourPlate(b,X+.036,HEAD+.112,pts,T,GRN,.30);up([[0,-.95],[0,-.44],[.17,-.44],[.17,-.95]]);up([[.17,-.95],[.17,-.77],[.46,-.77],[.46,-.95]]);up([[.46,-.90],[.46,-.44],[.62,-.44],[.62,-.80]]);up([[0,.44],[0,.86],[.46,.86],[.62,.72],[.62,.44]]);
  for(const s of[-1,1]){const z=s>0?.86:-.95;b.prism([[X-.02,HEAD-.16],[X+.035,HEAD+.115],[X-.10,HEAD+.55],[X-.40,HEAD+.36],[X-.44,HEAD-.10]],z-.015,z+.015,.006,GRN)}
  for(const z of[-.72,.66])b.bar([PX+.15,HEAD+.06,z*.5],[X+.012,HEAD+.04,z],.022,GRN2,8);
  for(const z of[-.85,-.50,-.15,.20,.50,.78])b.at(X+.014,HEAD-.06,z).cyl(.006,.030,.019,STEEL,6,.003).pop();
  b.box(PX,HEAD+.065,-.50,.14,.05,.30,.008,GRN2);b.box(PX,(HEAD+EY)/2-.04,EZ,.07,EY-HEAD-.16,.07,.008,GRN2);b.at(PX,EY,EZ);sightBox(b,GRN2,DARK,{l:.38,h:.27,w:.25});b.pop();
  b.tube([[PX-.12,EY-.12,EZ+.08],[PX-.14,HEAD+.18,-.46],[PX-.05,HEAD+.11,-.30]],.010,RUB,6,12)}
// two containers on their rails, drawn about the hinge
function launcher(b){b.at(PX,PY,0);
  for(const s of[-1,1]){const z=s*.185;b.at(.05,B+.03,z);kornetTube(b);b.pop();b.box(.03,B-.085,z,1.02,.045,.085,.008,GRN2);for(const x of[-.36,0,.38]){b.box(x,B-.055,z,.07,.05,.15,.006,GRN);for(const q of[-1,1])b.box(x,B-.02,z+q*.088,.06,.09,.016,.004,GRN)}}
  // block between the rails with the motor that tips them, and a night sight on top
  b.box(-.02,B-.075,0,.52,.13,.26,.014,GRN);for(const x of[-.30,.28])b.box(x,B-.10,0,.07,.05,.46,.008,GRN2);b.at(0,0,0,0,-PI/2,0).cyl(-.38,.38,.042,STEEL,18,.005).pop();
  b.box(.06,B+.05,0,.34,.13,.13,.012,GRN2);b.at(.23,B+.055,0).lathe([[-.004,.050],[.05,.050],[.054,.043],[.02,.040]],20,DARK).lathe([[.02,.040],[.02,0]],16,MAT.optic).pop();
  b.bar([-.22,B-.12,0],[-.08,-.17,0],.026,GRN2,10);b.tube([[-.20,B+.03,.02],[-.34,B-.02,.02],[-.34,-.05,-.10],[-.16,-.10,-.30]],.010,RUB,6,16);b.pop()}
const QX=[-2.62,-.92],QZ=[.52,2.16],Y=1.92; // the roof over the missiles
function shelterRoof(b){
  for(const x of[QX[0]+.12,QX[1]-.12])for(const z of[QZ[0]+.12,QZ[1]-.12]){for(const s of[-1,1])b.box(x,(S+Y)/2,z+s*.055,.12,Y-S,.014,.003,GRN2);b.box(x,(S+Y)/2,z,.014,Y-S,.10,.002,GRN2);b.box(x,S+.012,z,.24,.024,.24,.004,GRN2);b.box(x,Y-.012,z,.24,.024,.24,.004,GRN2)}
  const r=(g,y)=>[[QX[0]-g,y,QZ[0]-g],[QX[1]+g,y,QZ[0]-g],[QX[1]+g,y,QZ[1]+g],[QX[0]-g,y,QZ[1]+g]];b.loft(r(.02,Y),r(.17,Y+.10),.016,CAP);b.loft(r(.17,Y+.099),r(.17,Y+.20),.02,CAP);b.loft(r(.17,Y+.199),r(-.05,Y+.31),.02,CAP);
  const m=[(QX[0]+QX[1])/2,(QZ[0]+QZ[1])/2],f=(u,v)=>[QX[0]+.20+1.30*u,Y+.30+.16*max(0,sin(PI*u)*sin(PI*v))**.6,QZ[1]-.20-1.24*v];K.surface(b,f,10,10,SOIL);b.at(0,0,0,0,0,0,[1,.36,1]);K.turf(b,(u,v)=>{const p=f(.08+u*.84,.08+v*.84);return[p[0],p[1]/.36,p[2]]},420,[shade(CANV,1.9),shade(CANV,1.5),shade(OLV,1.3)],11);b.pop();
  for(const z of[QZ[0]+.12,QZ[1]-.12])for(const x of[QX[0]+.3,QX[1]-.3])K.torus(b,x,Y+.30,z,.055,.013,STEEL,0,.4,0,10);
  // steel plate that closes the outer side, lamp under the roof
  b.box(m[0],S+.72,QZ[1]-.12,1.34,1.2,.016,.004,GRN);for(let i=0;i<4;i++)b.box(QX[0]+.28+i*.38,S+.72,QZ[1]-.105,.05,1.2,.03,.005,GRN2);b.at(m[0],Y-.005,m[1]-.2);K.striplight(b,.7);b.pop()}
function stores(b){
  b.at(-1.77,S,1.32,0,0,0);tubeRack(b,kornetTube,4,3,.098,.80,GRN2);b.pop();
  // crates for missiles against the wall, one open with a missile in it
  b.at(.15,S,-1.86,0,.36,0);K.crate(b,1.40,.32,.40,OLV);b.pop();b.at(.12,S+.33,-1.87,0,.33,0);K.crate(b,1.40,.32,.40,GRN2);b.pop();
  b.at(-1.55,S,-1.62,0,-.05,0);b.box(0,.02,0,1.38,.04,.42,.006,LOG);for(const s of[-1,1])b.box(0,.15,s*.20,1.38,.24,.025,.005,LOG);for(const s of[-1,1])b.box(s*.68,.15,0,.025,.24,.40,.005,LOG);for(const x of[-.4,.4])b.box(x,.07,0,.06,.08,.36,.005,shade(LOG,.7));b.at(0,.20,0);kornetTube(b);b.pop();b.pop();
  b.at(.75,S,1.74,0,-.5,0);K.crate(b,.62,.30,.38,GRN2);b.pop();b.at(.72,S+.31,1.72,0,-.3,0);K.crate(b,.50,.24,.32,OLV);b.pop();
  // power box, aerial on the wall, spade, a few sandbags on the wall by the gunner
  b.at(-2.45,S,-.92,0,.1,0);b.box(0,.20,0,.36,.38,.46,.02,GRN2);b.box(0,.405,0,.30,.03,.40,.008,GRN);b.box(.184,.22,0,.012,.18,.3,.003,DARK);b.pop();
  b.at(-.35,TOP,-2.45);b.box(0,.05,0,.24,.12,.24,.01,GRN2);b.at(0,.08,0);K.whip(b,2.3,-.05);b.pop();b.pop();b.at(-1.0,S+.10,2.12*-1,.12,.4,0);spade(b);b.pop();
  for(let i=0;i<9;i++){const a=-1.72+i*.19+(i>5?.08:0);b.at(cos(a)*2.46,TOP+.07+(i%3===1&&i<6?.13:0),sin(a)*2.46,0,-(a+PI/2)+(i%2)*.12,0).bag(0,0,0,.50,.17,.31,shade(BAGS,.85+(i*5%4)*.08),i*3+1,14).pop()}}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['ground',ground],['wall',wall],['earth_bank',berm],['roof',shelterRoof],['mount',mount],['stores',stores]])root.add(mk(shape(f),n));
  const post=[PX,HEAD,0],turn=K.hinged(root,mk(shape(turntable),''),'gun_turn',post),gun=K.hinged(turn,mk(shape(launcher),''),'gun',[PX,PY,0],post);
  const muzzle=new THREE.Object3D();muzzle.name='gun_muzzle';muzzle.position.set(.85,B,0);gun.add(muzzle);
  const f=flagRussia(.26,.17);f.rotation.order='YXZ';f.rotation.set(-.30,PI/2,0);f.position.set(.46+.036+.0165-.085,.112+.27,.65);turn.add(f);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(3.8,0,0);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,gunTurn:turn,gun,radars:[]}}
