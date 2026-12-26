// M997 Ambulance: the Humvee front with a tall box body for litters. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,CANVAS} from '../../../core/surface.js';
import {RunningGear} from '../../../core/running.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'m997-humvee',name:'M997 Ambulance',faction:'usa',kind:'vehicle',
  what:'Ambulance',place:52,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // the FAS figures for the M997 in metres: 202 by 85 inches. Its height there is 2.59 (102 inches)
  size:{hull:5.13,width:2.16,overall:5.13},
  contact:[2.3,1.02],           // half length and half width of the shaded ground patch underneath
  shelter:[1.00,.92],           // running gear inside this half width and below this height is kept dark
  view:{close:5.6,look:1.45,soft:1.2,doors:[
    ['Rear doors open, step down',{doors:1},[.72,3.55,.04,0,0,0]],
    ['The litters',{doors:1},[.83,4.02,.06,0,0,0],0,1.7],
    ['Steering, from the front',{},[.72,.95,.06,0,0,0],.9],
    ['Cab and rear doors open',{doors:1},[.70,2.45,.16,0,0,0]]]},
  sources:['https://www.amgeneral.com/wp-content/uploads/2019/12/M997A3-Ambulance.pdf','https://man.fas.org/dod-101/sys/land/m998.htm','https://armyrecognition.com/military-products/army/tactical-and-logistic-vehicles/light-tactical-vehicles/m997a2-united-states-uk','https://warwheels.net/images/HMMWVm997a3specSheetAMG.pdf'],
  known:[
    'Sources disagree on the size. Length, width and height: 5.13 x 2.16 x 2.59 m (FAS, used here, as it is for the M997 itself), 5.20 x 2.18 x 2.59 m (Army Recognition, M997A2), 5.25 x 2.21 x 2.62 m (AM General, M997A3). The model is 5.17 x 2.20 m',
    'The wheelbase (3.30 m) and the track (1.82 m) are published. The overhangs, the roof line, the doors, the step and the windows are worked out by eye from photographs',
    'The badge is a white cross on green. The real vehicle carries a red cross, which is protected by law. The cross on the roof is added so the player can tell what it is from above',
    'The real one carries 4 patients lying or 8 sitting. The inside is simplified: two benches, three litters, one folded rack for the fourth, an oxygen bottle, a chest, lamps and a drip. No crew and no patients',
    'The rear windows of the cab are not built',
    'The steering wheel and the pedals do not move',
    'Windows look dark from outside. The game hides the glass in the first-person view',
    'Wheels and suspension do not rise and fall over bumps yet. No wheeled unit does this so far',
    'It does not heal anyone in battle yet']
};
const {main:TAN,dark:TAN2,panel:PANEL}=PAINT.usa,CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),BAG=on(MAT.olive,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,optic:LENS,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const {shade}=K,AMBER=shade(BRASS,1.5),BLACK=shade(DARK,.6),CREAM={...shade(K.CLEAN,.9),p:0},GREY=shade(K.CLEAN,.55),PAD={...shade(CANV,1.05),p:0};
const {PI,cos,sin,sqrt}=Math;
const mirror=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};
const span=(b,x0,x1,y0,y1,z0,z1,e,m)=>b.box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,e,m); // box from edge to edge
const bolts=(b,l,m=TAN2,r=.012,h=.008)=>rawBolts(b,l,m,r,h);
const torus=(b,x,y,z,r,t,mat,rx=0,ry=0,rz=0,n=16)=>b.at(x,y,z,rx,ry,rz).geo(new THREE.TorusGeometry(r,t,6,n),mat).pop();
const nut=(b,x,y,z,r,h,mat,n=6)=>b.at(x,y,z).lathe([[0,r],[h,r],[h,0]],n,mat).pop();                     // head facing +x
const across=(b,x,y,z0,z1,r,mat,n=14,e=.006)=>b.at(x,y,z0,0,-PI/2,0).cyl(0,z1-z0,r,mat,n,e).pop();         // rod along z
const handle=(b,p,q,o,r=.010,m=TAN2)=>b.tube([p,p.map((v,i)=>v+o[i]),q.map((v,i)=>v+o[i]),q],r,m,6);
// a flat row of bolts on a side face (facing +z), from a to c
const row=(b,[ax,ay],[cx,cy],z,n,m=TAN2)=>bolts(b,[...Array(n).keys()].map(i=>[ax+(cx-ax)*i/(n-1),ay+(cy-ay)*i/(n-1),z,PI/2]),m,.009,.007);
// a plate with its side view as a list of [x,y], from z0 to z1. It must bulge outwards everywhere
const plate=(b,pr,z0,z1,e,m)=>b.prism(pr,z0,z1,e,m);

// ---------- main sizes
const WX=[1.78,-1.52],WR=.465,ZC=.91,STEER=26;        // axles 3.30 apart, 1.82 across
const W=1.065,FL=.99,BX0=-2.54,BX1=-.25,OX=1.14,UNDER=1.90; // box half width, floor, rear face, bulkhead, nose over the cab
// height of the roof along the box, and how far the top corners are cut off
const ROOF=[[BX0,2.43],[-.35,2.60],[.15,2.44],[OX,2.38]],CUT=.14;
const roofY=x=>{for(let i=1;i<ROOF.length;i++){const[a,p]=ROOF[i-1],[c,q]=ROOF[i];if(x<=c||i===ROOF.length-1)return p+(q-p)*Math.max(0,(x-a)/(c-a))}};

// ---------- wheel: 37 x 12.5 R16.5 cross-country tyre on a black two-piece rim
function wheel(){
  const b=new Builder();b.at(0,WR,ZC,0,-PI/2,0); // +x now points outward
  b.lathe([[-.105,.225],[-.140,.265],[-.158,.335],[-.150,.400],[-.122,.437],[.122,.437],[.150,.400],[.158,.335],[.140,.265],[.105,.225]],40,RUB);
  b.lathe([[.152,.352],[.163,.362],[.152,.372]],40,RUB);
  const N=20,st=2*PI/N,at=(x,r,a)=>[x,r*cos(a),r*sin(a)];
  for(let i=0;i<N;i++)for(const s of[1,-1]){const a=(i+(s>0?0:.5))*st,w=st*.30,k=s*.05,o=R=>[at(-s*.012,R,a-w-k),at(-s*.012,R,a+w-k),at(s*(R>.45?.140:.152),R-(R>.45?.010:.028),a+w+k),at(s*(R>.45?.140:.152),R-(R>.45?.010:.028),a-w+k)];
    b.loft(o(.428),o(WR),.007,RUB);b.at(s*.148,0,0,a+k,0,0).box(0,.398,0,.022,.052,.060,.006,RUB).pop()}
  // rim with its ring of clamp bolts, dished centre and the geared hub
  b.lathe([[.105,.228],[.138,.236],[.150,.222],[.140,.194],[.078,.188],[.048,.150],[.058,.120],[.096,.110],[.118,.096],[.122,.066],[.160,.058],[.170,.048],[.170,0]],32,DARK);
  for(let i=0;i<12;i++){const a=i/12*2*PI;nut(b,.142,cos(a)*.210,sin(a)*.210,.010,.012,STEEL)}
  for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;nut(b,.050,cos(a)*.160,sin(a)*.160,.014,.026,STEEL)}
  for(let i=0;i<6;i++){const a=i/6*2*PI;nut(b,.119,cos(a)*.082,sin(a)*.082,.008,.008,STEEL)}
  nut(b,.170,0,0,.018,.010,STEEL,8);
  b.bar([.145,.175,.02],[.162,.214,.035],.006,STEEL,5);
  b.lathe([[-.15,0],[-.15,.085],[-.10,.10],[-.10,.15],[-.05,.16],[-.045,.20],[-.105,.228]],24,DARK);
  b.pop();return b.geometry()}

// ---------- frame, axles, springs, bumpers and what hangs under the body
function chassis(){const b=new Builder();
  mirror(b,()=>{span(b,-2.34,2.42,.56,.72,.30,.40,.012,DARK);
    WX.forEach((x,i)=>{ // half shaft, two wishbones, coil spring and damper at each corner
      across(b,x,WR,.12,.80,.030,STEEL,10);b.at(x,WR,.73,0,-PI/2,0).lathe([[-.05,.05],[0,.10],[.05,.11],[.09,.07],[.09,0]],16,DARK).pop();
      for(const[y0,y1]of[[.58,.37],[.70,.62]])for(const d of[-.13,.13])b.bar([x+d,y0,.36],[x,y1,.70],.022,DARK,7);
      const sx=x+(i?.16:-.16),pts=[];for(let k=0;k<=56;k++){const a=k/8*2*PI;pts.push([sx+cos(a)*.070,.46+k/56*.40,.54+sin(a)*.070])}b.tube(pts,.015,BLACK,5,112);
      b.bar([sx,.40,.54],[sx,.92,.54],.026,STEEL,8);b.box(sx,.92,.52,.18,.04,.26,.008,DARK);b.box(sx,.42,.53,.18,.05,.14,.008,DARK)});
  });
  WX.forEach(x=>{b.at(x,.50,0).lathe([[-.17,0],[-.16,.07],[-.09,.13],[0,.145],[.09,.12],[.14,.07],[.17,.06],[.17,0]],18,DARK).pop()});
  across(b,2.30,.62,-.40,.40,.035,DARK);across(b,-2.20,.66,-.40,.40,.035,DARK);across(b,.45,.60,-.36,.36,.045,DARK);across(b,-.75,.60,-.36,.36,.045,DARK);
  b.bar([1.66,.50,0],[.72,.66,0],.034,STEEL,9);b.bar([.30,.66,0],[-1.40,.50,0],.034,STEEL,9);
  span(b,.22,.74,.52,.80,-.22,.22,.05,DARK);                                                  // transfer case
  span(b,1.45,2.32,.64,.90,-.34,.34,.05,shade(DARK,.8));b.box(2.02,.60,0,.34,.05,.52,.010,DARK); // sump and its guard
  // front bumper: a black steel beam with two shackles
  span(b,2.42,2.53,.63,.82,-.88,.88,.022,DARK);mirror(b,()=>{span(b,2.30,2.44,.58,.74,.34,.46,.014,DARK);
    span(b,2.52,2.545,.66,.80,.40,.52,.006,BLACK);torus(b,2.544,.66,.46,.042,.016,STEEL,0,PI/2);across(b,2.535,.72,.41,.51,.016,STEEL,8);
    bolts(b,[[2.53,.79,.72,0,-PI/2],[2.53,.67,.72,0,-PI/2],[2.53,.79,.22,0,-PI/2],[2.53,.67,.22,0,-PI/2]],STEEL,.016,.008)});
  span(b,2.528,2.538,.68,.78,-.11,.11,.003,HOLE);
  // rear beam, pintle hook, bumperettes and mud flaps
  span(b,-2.40,-2.28,.56,.72,-.86,.86,.016,DARK);b.box(-2.415,.63,0,.05,.12,.16,.01,DARK);torus(b,-2.478,.63,0,.045,.018,STEEL,PI/2);
  mirror(b,()=>{span(b,-2.47,-2.38,.56,.66,.50,.78,.018,DARK);torus(b,-2.445,.60,.28,.038,.014,STEEL,0,PI/2);
    span(b,-2.215,-2.185,.27,.78,.73,1.05,.006,RUB);span(b,-2.225,-2.175,.76,.81,.40,1.055,.006,DARK);for(const z of[.82,.93,1.02])nut(b,-2.180,.78,z,.012,.010,STEEL)});
  // right: fuel tank and exhaust. left: batteries and air cleaner box
  for(const[x0,x1]of[[-.92,.02]]){span(b,x0,x1,.42,.70,.50,.96,.06,DARK);for(const x of[x0+.18,x1-.18]){span(b,x-.025,x+.025,.415,.705,.495,.965,.004,TAN2)}}
  b.tube([[1.30,.66,.22],[.60,.50,.34],[-.20,.46,.44],[-1.10,.52,.46],[-1.55,.74,.42],[-2.05,.62,.46],[-2.44,.52,.50]],.040,shade(STEEL,.7),9,28);across(b,-1.0,.50,.36,.56,.09,DARK,14,.02);
  span(b,-.95,-.30,.44,.70,-.94,-.52,.03,DARK);for(const x of[-.80,-.45])span(b,x-.02,x+.02,.435,.705,-.945,-.515,.004,TAN2);
  front(b);
  return b.geometry()}

// ---------- the Humvee front: bonnet, wings, grille and lamps
const hy=x=>1.385-(x-.99)*.095;                      // bonnet height
function front(b){
  const top=(x0,x1,z,d=.10,e=.014,m=TAN)=>b.loft([[x0,hy(x0)-d,-z],[x1,hy(x1)-d,-z],[x1,hy(x1)-d,z],[x0,hy(x0)-d,z]],[[x0,hy(x0),-z],[x1,hy(x1),-z],[x1,hy(x1),z],[x0,hy(x0),z]],e,m);
  top(.99,2.36,.60,.30);plate(b,[[2.36,.92],[2.44,.92],[2.44,1.20],[2.36,hy(2.36)]],-.72,.72,.016,TAN);
  span(b,1.0,2.36,.93,1.0,-.56,.56,.01,DARK);
  mirror(b,s=>{
    // the wing: flat top, a front face, a rear part behind the wheel and a lip round the arch
    top(.99,2.36,1.02,.11,.014);b.box(1.6,hy(1.6)-.13,.61,1.2,.14,.03,.006,TAN2);
    b.loft([[.99,hy(.99)-.10,.60],[2.36,hy(2.36)-.10,.60],[2.36,hy(2.36)-.10,.66],[.99,hy(.99)-.10,.66]],[[.99,hy(.99)-.002,.60],[2.36,hy(2.36)-.002,.60],[2.36,hy(2.36)-.002,.66],[.99,hy(.99)-.002,.66]],.006,TAN);
    plate(b,[[2.30,1.00],[2.44,1.00],[2.44,1.17],[2.36,hy(2.36)],[2.30,hy(2.30)-.02]],.70,1.02,.016,TAN);
    plate(b,[[.99,.64],[1.20,.64],[1.29,1.04],[.99,1.04]],.62,1.055,.016,TAN);
    plate(b,[[.99,1.02],[1.29,1.02],[1.29,hy(1.29)-.09],[.99,hy(.99)-.09]],.95,1.055,.008,TAN);
    plate(b,[[1.29,1.035],[2.30,1.035],[2.30,hy(2.30)-.08],[1.29,hy(1.29)-.08]],.975,1.03,.008,TAN);
    // lip over the wheel
    for(const[p,q]of[[[1.20,.70],[1.33,1.035]],[[1.33,1.035],[2.22,1.035]],[[2.22,1.035],[2.36,.93]]])b.loft([[p[0],p[1],.96],[p[0],p[1]-.001,1.09],[p[0],p[1]+.035,1.09],[p[0],p[1]+.035,.96]],[[q[0],q[1],.96],[q[0],q[1]-.001,1.09],[q[0],q[1]+.035,1.09],[q[0],q[1]+.035,.96]],.008,TAN2);
    row(b,[1.06,.70],[1.14,1.0],1.056,5);row(b,[1.40,hy(1.40)-.06],[2.20,hy(2.20)-.06],1.022,7);
    // headlamp in its ring, the black-out lamp beside it, and the amber lamp on the corner of the wing
    b.at(2.44,1.075,.50).lathe([[0,.115],[.030,.112],[.040,.098],[.028,.086]],24,TAN2).lathe([[.028,.086],[.040,.062],[.046,.030],[.048,0]],24,shade(WHT,.62),[shade(WHT,.55),shade(WHT,.66),shade(WHT,.45)]).pop();for(let i=0;i<4;i++){const a=(i+.5)/4*2*PI;nut(b,2.47,1.075+sin(a)*.101,.50+cos(a)*.101,.008,.008,STEEL)}
    b.at(2.44,1.065,.83).lathe([[0,.058],[.028,.056],[.036,.045],[.022,.040]],18,DARK).lathe([[.022,.040],[.034,.022],[.038,0]],18,AMBER).pop();
    b.box(2.443,1.165,.70,.012,.045,.075,.004,s>0?RED:DARK);b.box(2.443,.965,.66,.012,.06,.20,.004,TAN2);
    b.box(1.62,1.05,1.062,.075,.045,.012,.004,AMBER);
    // lifting eyes and bonnet catches
    b.box(2.18,hy(2.18)+.012,.66,.12,.028,.07,.006,TAN2);torus(b,2.18,hy(2.18)+.055,.66,.038,.012,STEEL,0,PI/2);
    b.box(1.12,hy(1.12)+.010,.56,.09,.024,.05,.004,DARK);b.box(1.20,hy(1.20)+.008,.90,.20,.016,.05,.004,TAN2)});
  // grille: seven slots in the nose
  span(b,2.432,2.446,.955,1.195,-.345,.345,.002,HOLE);for(let i=0;i<8;i++)b.box(2.450,1.075,-.343+i*.098,.022,.26,i%7?.040:.060,.006,TAN);for(const y of[.95,1.20])b.box(2.450,y,0,.026,.040,.76,.008,TAN);
  for(let i=0;i<7;i++)for(let k=1;k<6;k++)b.box(2.443,.955+k*.040,-.294+i*.098,.004,.006,.056,.001,DARK);
  // raised cooling louvre on top of the bonnet
  b.at((1.62+2.20)/2,hy(1.91)+.006,0,0,0,Math.atan(-.095));b.box(0,0,0,.60,.014,.84,.004,HOLE);for(let i=0;i<9;i++)b.at(-.26+i*.065,.020,0,0,0,.45).box(0,0,0,.048,.010,.80,.003,TAN).pop();
  for(const z of[-.41,0,.41])b.box(0,.022,z,.62,.028,.030,.006,TAN);for(const x of[-.305,.305])b.box(x,.016,0,.030,.030,.85,.006,TAN);b.pop();
  for(const z of[-.30,.30])b.box(1.22,hy(1.22)+.010,z,.16,.022,.055,.005,TAN2);
  mirror(b,()=>{b.bar([1.02,hy(1.02),.52],[2.34,hy(2.34),.52],.007,TAN2,6);bolts(b,[1.1,1.35,1.6,1.85,2.1,2.28].map(x=>[x,hy(x)-.002,.56]),TAN2,.010,.006)});}

// ---------- the cab: doors with windows, windscreen frame, mirrors and the air intake pipe
const WIN={x0:-.07,x1:.52,y0:1.42,y1:1.80},SCREEN={x:.99,y0:1.42,y1:1.83,z0:.035,z1:.93};
const DOOR=[-.19,.66,.70,1.875],HINGE=1.062;           // cab door opening: back, front, bottom, top. The hinge pins stand on the front edge
function cab(){const b=new Builder();
  mirror(b,()=>{
    // the side wall round the door opening, the rubber seal behind the door's edge and the fixed halves of its hinges
    const[a,c,u,v]=DOOR;
    span(b,BX1,1.0,.64,u,1.0,1.045,.008,TAN);span(b,BX1,1.0,v,UNDER+.01,1.0,1.045,.008,TAN);span(b,BX1,a,u,v,1.0,1.045,.006,TAN);span(b,c,1.0,u,v,1.0,1.045,.006,TAN);
    for(const y of[u,v])span(b,a-.014,c+.014,y-.014,y+.014,.988,.998,.003,BLACK);for(const x of[a,c])span(b,x-.014,x+.014,u+.014,v-.014,.988,.998,.003,BLACK);
    for(const y of[.90,1.30]){span(b,c,c+.035,y-.045,y+.045,1.040,1.062,.004,TAN2);b.post(c,y-.062,HINGE,.013,.124,STEEL,8,.003)}
    row(b,[-.21,.67],[.96,.67],1.046,12);row(b,[.98,.72],[.98,1.34],1.046,6);row(b,[.72,1.86],[.96,1.86],1.046,4);
    handle(b,[.80,1.00,1.045],[.80,1.30,1.045],[0,0,.040],.012);
    // step under the door
    span(b,-.16,.86,.50,.54,.86,1.075,.008,DARK);for(let i=0;i<9;i++)b.box(-.11+i*.115,.546,.97,.025,.012,.19,.003,STEEL);for(const x of[-.06,.76])b.bar([x,.52,.90],[x,.66,.80],.018,DARK,6);
    span(b,BX1+.012,.99,.64,.72,.80,.988,.01,TAN2);
    // mirror on its arms
    for(const[y0,y1]of[[1.30,1.40],[1.60,1.70],[1.86,1.72]])b.bar([.98,y0,1.035],[1.17,y1,1.042],.011,DARK,6);span(b,1.155,1.21,1.36,1.76,.985,1.095,.022,TAN2);span(b,1.148,1.158,1.39,1.73,1.0,1.08,.003,shade(GLASS,3));
  });
  // windscreen wall: sill, header, corner posts and the post in the middle
  span(b,.93,1.0,1.28,SCREEN.y0,-1.045,1.045,.012,TAN);span(b,.93,1.0,SCREEN.y1,UNDER+.01,-1.045,1.045,.012,TAN);mirror(b,()=>span(b,.93,1.0,SCREEN.y0,SCREEN.y1,SCREEN.z1,1.045,.010,TAN));span(b,.93,1.0,SCREEN.y0,SCREEN.y1,-SCREEN.z0,SCREEN.z0,.008,TAN);
  span(b,.93,.995,.95,1.30,-1.04,1.04,.010,TAN2);
  mirror(b,()=>{const{x,y0,y1,z0,z1}=SCREEN;for(const y of[y0,y1])span(b,x,x+.014,y-.015,y+.015,z0-.01,z1+.01,.004,BLACK);for(const z of[z0,z1])span(b,x,x+.014,y0,y1,z-.015,z+.015,.004,BLACK);
    // wiper resting on the bottom of the glass, its motor cap and washer jet
    b.post(1.006,y0-.070,.52,.018,.045,DARK,8,.004);b.bar([1.012,y0-.035,.52],[1.012,y0+.014,.40],.005,BLACK,5);span(b,1.004,1.018,y0+.008,y0+.020,.14,.50,.002,BLACK);
    row(b,[1.0,1.33],[1.0,1.33],0,2);bolts(b,[.15,.35,.55,.75,.95].map(z=>[1.0,1.36,z,0,-PI/2]),TAN2,.009,.007)});
  // air intake pipe up the right windscreen post
  b.post(1.055,1.26,.945,.052,.62,TAN,16,.008);for(const y of[1.30,1.84])b.post(1.055,y,.945,.062,.05,TAN2,16,.006);b.post(1.055,1.254,.945,.066,.03,BLACK,16,.005);for(const y of[1.45,1.80])b.bar([1.0,y,.945],[1.05,y,.945],.014,DARK,6);
  cabInside(b);
  return b.geometry()}
function glass(){const b=new Builder(),{x,y0,y1,z0,z1}=SCREEN;mirror(b,()=>span(b,x-.040,x-.032,y0-.01,y1+.01,z0-.01,z1+.01,.002,GLASS));return b.geometry()}

// ---------- what the driver sees, and the cab behind him
function cabInside(b){const D=BLACK,SEAT=-.62;
  span(b,BX1,.99,.60,.66,-1.0,1.0,.008,DARK);span(b,BX1+.012,.82,.66,1.08,-.30,.30,.05,shade(DARK,1.15));          // floor and the wide tunnel
  // dashboard with its hood, instruments on the driver's side, switches and radio
  span(b,.80,.95,1.14,1.36,-1.0,1.0,.030,shade(TAN2,.62));b.loft([[.74,1.34,-1.0],[.95,1.34,-1.0],[.95,1.34,1.0],[.74,1.34,1.0]],[[.76,1.375,-1.0],[.95,1.40,-1.0],[.95,1.40,1.0],[.76,1.375,1.0]],.010,D);
  span(b,.785,.805,1.17,1.34,-.90,-.34,.006,D);for(const[z,y,r]of[[-.74,1.27,.055],[-.60,1.27,.055],[-.84,1.21,.032],[-.50,1.21,.032],[-.42,1.28,.032]]){b.at(.786,y,z,0,PI,0).lathe([[0,r+.008],[.008,r+.006],[.008,r]],18,STEEL).lathe([[.006,r],[.007,0]],18,HOLE).pop();b.at(.775,y+r*.25,z+r*.2,.7,0,0).box(0,0,0,.004,r*1.1,.006,.001,WHT).pop()}
  for(let i=0;i<5;i++)b.box(.79,1.18,-.20+i*.07,.02,.035,.018,.003,STEEL);span(b,.77,.82,1.17,1.33,.18,.50,.008,D);for(const z of[.24,.44])b.at(.77,1.21,z,0,PI,0).cyl(0,.02,.022,STEEL,10,.003).pop();b.box(.769,1.28,.34,.004,.045,.20,.001,LENS);
  span(b,.79,.81,1.18,1.32,.62,.92,.006,shade(TAN2,.5));
  // steering wheel, tipped towards the driver, and its column
  b.at(.64,1.40,SEAT,0,0,.45);b.geo(new THREE.TorusGeometry(.20,.018,8,36).rotateY(PI/2),D);for(const a of[PI/2,PI*7/6,PI*11/6])b.bar([0,0,0],[0,sin(a)*.20,cos(a)*.20],.013,D,6);b.cyl(-.03,.03,.045,D,14,.008);b.pop();
  b.bar([.66,1.39,SEAT],[.86,1.22,SEAT],.028,DARK,10);b.bar([.70,1.36,SEAT+.02],[.71,1.38,SEAT+.20],.008,STEEL,5);
  for(const s of[-1,1]){const z=s*.62; // seats on their boxes, with belts
    span(b,.06,.56,.66,.92,z-.25,z+.25,.02,shade(TAN2,.5));span(b,.06,.56,.92,1.04,z-.26,z+.26,.045,OLV);b.loft([[-.02,1.04,z-.25],[.10,1.04,z-.25],[.10,1.04,z+.25],[-.02,1.04,z+.25]],[[-.10,1.60,z-.22],[.0,1.60,z-.22],[.0,1.60,z+.22],[-.10,1.60,z+.22]],.040,OLV);
    for(const u of[-.12,.12])b.bar([.02,1.55,z+u],[.11,1.06,z+u*.6],.010,STRAP,5)}
  for(const[x,z]of[[.52,-.14],[.40,.02]]){b.bar([x,1.07,z],[x-.04,1.24,z],.012,STEEL,6);b.bag(x-.045,1.26,z,.055,.055,.055,D,2,10)}
  b.box(.20,1.13,.02,.30,.11,.22,.014,OLV);for(let i=0;i<4;i++)b.at(.34,1.155,-.05+i*.047).cyl(0,.03,.012,STEEL,8,.002).pop();b.bar([.14,1.18,.10],[.10,1.62,.16],.006,D,5);
  // linings: roof and the back wall with the way through to the box. The pedals are in front of the driver
  for(const z of[SEAT-.13,SEAT,SEAT+.13]){b.bar([.93,.66,z],[.85,.82,z],.012,STEEL,6);b.at(.845,.83,z,0,0,-.55).box(0,0,0,.022,.09,.075,.006,D).pop()}
  span(b,BX1,.95,UNDER-.035,UNDER-.005,-1.0,1.0,.006,shade(TAN2,.7));
  mirror(b,()=>span(b,BX1,BX1+.03,.66,UNDER,.24,1.0,.008,shade(TAN2,.6)));span(b,BX1,BX1+.03,1.86,UNDER,-.24,.24,.004,shade(TAN2,.6));
  b.post(BX1+.10,1.14,.86,.065,.40,shade(RED,1.3),14,.02);b.post(BX1+.10,1.54,.86,.022,.07,DARK,8,.004);}

// ---------- a cab door, hung on its front edge. s: 1 right, -1 left
function cabDoor(s){const b=new Builder(),[x0,x1,y0,y1]=DOOR.map((n,i)=>n+(i%2?-.006:.006)),{x0:a,x1:c,y0:u,y1:v}=WIN,LINE=shade(TAN2,.6);
  b.push(new THREE.Matrix4().makeScale(1,1,s));
  span(b,x0,x1,y0,u,1.0,1.045,.008,TAN);span(b,x0,x1,v,y1,1.0,1.045,.006,TAN);span(b,x0,a,u,v,1.0,1.045,.006,TAN);span(b,c,x1,u,v,1.0,1.045,.006,TAN);
  // window rubber on both faces
  for(const[p,q]of[[1.035,1.056],[.992,1.006]]){for(const y of[u,v])span(b,a-.025,c+.025,y-.014,y+.014,p,q,.004,BLACK);for(const x of[a,c])span(b,x-.014,x+.014,u+.014,v-.014,p,q,.004,BLACK)}
  // raised panel with its pressed cross ribs, rivets, the moving halves of the hinges and the handle
  span(b,-.14,.61,.77,1.36,1.040,1.058,.008,TAN);for(const[p,q]of[[.82,1.31],[1.31,.82]])b.loft([[-.10,p-.022,1.055],[-.10,p+.022,1.055],[.57,q+.022,1.055],[.57,q-.022,1.055]],[[-.10,p-.014,1.074],[-.10,p+.014,1.074],[.57,q+.014,1.074],[.57,q-.014,1.074]],.005,TAN2);
  row(b,[x0+.035,y0+.028],[x1-.035,y0+.028],1.046,8);row(b,[x0+.022,y0+.10],[x0+.022,1.30],1.046,5);
  for(const y of[.90,1.30]){span(b,.585,x1,y-.04,y+.04,1.040,1.062,.004,TAN2);for(const x of[.60,.625])b.box(x,y,1.064,.016,.016,.006,.002,STEEL)}
  span(b,-.12,.02,1.375,1.405,1.040,1.064,.003,DARK);handle(b,[-.10,1.39,1.062],[.0,1.39,1.062],[0,0,.028],.010,DARK);
  // inside: trim panel, arm rest, pull handle and the latch on the back edge
  span(b,-.165,.62,.73,1.38,.985,1.0,.006,LINE);span(b,-.02,.30,1.02,1.12,.93,.99,.02,BLACK);handle(b,[.30,1.26,.987],[.48,1.26,.987],[0,0,-.04],.012,STEEL);
  span(b,x0+.01,x0+.055,1.43,1.50,.980,1.0,.004,DARK);for(const x of[-.12,.57])for(const y of[.78,1.33])b.box(x,y,.983,.018,.018,.006,.002,STEEL);
  b.pop();return b.geometry()}
// its window: one shape for both sides
function doorGlass(){const b=new Builder(),{x0,x1,y0,y1}=WIN;span(b,x0-.01,x1+.01,y0-.01,y1+.01,-.004,.004,.002,GLASS);return b.geometry()}

// ---------- the box body: walls with thickness, floor, roof, the nose over the cab and the frame round the doors
function body(){const b=new Builder();
  const xs=[BX0,-.35,BX1];
  mirror(b,s=>{
    // side wall, in two pieces where the roof line bends
    for(let i=1;i<xs.length;i++){const a=xs[i-1],c=xs[i];plate(b,[[a,.94],[c,.94],[c,roofY(c)-CUT],[a,roofY(a)-CUT]],1.005,W,.010,TAN)}
    // lower skirt either side of the rear wheel, and the arch lip
    plate(b,[[-.92,.62],[BX1,.62],[BX1,.95],[-.99,.95]],1.0,W,.012,TAN);plate(b,[[-2.14,.72],[-2.10,.66],[-2.05,.95],[-2.14,.95]],1.0,W,.008,TAN);
    plate(b,[[-2.30,.72],[-2.14,.72],[-2.14,.95],[-2.54,.95],[-2.54,.97]],1.0,W,.008,TAN);
    for(const[p,q]of[[[-2.13,.66],[-2.01,.985]],[[-2.01,.985],[-1.03,.985]],[[-1.03,.985],[-.89,.62]]])b.loft([[p[0],p[1],1.02],[p[0],p[1]-.001,1.09],[p[0],p[1]+.040,1.09],[p[0],p[1]+.040,1.02]],[[q[0],q[1],1.02],[q[0],q[1]-.001,1.09],[q[0],q[1]+.040,1.09],[q[0],q[1]+.040,1.02]],.008,TAN2);
    // seams, rails and rows of rivets
    span(b,BX0+.02,BX1,1.315,1.345,W-.004,W+.007,.003,TAN2);
    for(const x of[-1.99,-.36]){span(b,x-.016,x+.016,1.345,roofY(x)-CUT,W-.004,W+.006,.003,TAN);row(b,[x-.032,1.45],[x-.032,2.26],W,7)}
    span(b,BX0,BX0+.035,.94,2.28,W-.004,W+.008,.004,TAN2);
    row(b,[BX0+.08,1.00],[BX1-.06,1.00],W,19);row(b,[BX0+.08,1.38],[-1.50,1.38],W,8);row(b,[-.44,1.38],[BX1-.03,1.38],W,3);row(b,[BX0+.08,2.24],[-1.50,2.33],W,8);row(b,[BX0+.05,1.44],[BX0+.05,2.18],W,7);row(b,[-.30,1.44],[-.30,2.28],W,7);
    row(b,[-.86,.66],[-.30,.66],W,5);
    // roof shoulders: the cut corner along the top
    const sh=(a,c)=>b.loft([[a,roofY(a)-CUT,.93],[a,roofY(a)-CUT,W],[a,roofY(a),.935],[a,roofY(a)-.05,.93]],[[c,roofY(c)-CUT,.93],[c,roofY(c)-CUT,W],[c,roofY(c),.935],[c,roofY(c)-.05,.93]],.008,TAN);
    sh(BX0,-.35);sh(-.35,.15);sh(.15,OX);
    // marker lamps
    b.box(BX0+.10,2.20,W+.004,.07,.035,.012,.004,RED);b.box(1.02,2.20,W+.004,.07,.035,.012,.004,AMBER);b.box(-2.28,1.14,W+.006,.09,.05,.012,.004,RED);
    // tie-down rings low on the side
    for(const x of[-2.36,-.36]){b.box(x,1.10,W+.006,.09,.07,.012,.004,TAN2);torus(b,x,1.08,W+.022,.030,.009,STEEL)}
    // the nose over the cab: side wall and its front corner
    plate(b,[[BX1,UNDER],[.15,UNDER],[.15,2.30],[BX1,roofY(BX1)-CUT]],1.005,W,.008,TAN);plate(b,[[.15,UNDER],[1.07,UNDER],[OX,2.03],[OX,roofY(OX)-CUT],[.15,2.30]],1.005,W,.010,TAN);
    row(b,[-.18,1.945],[1.03,1.945],W,9);row(b,[.20,2.24],[1.06,2.22],W,7);
  });
  // roof plates
  for(const[a,c]of[[BX0,-.35],[-.35,.15],[.15,OX]]){b.loft([[a,roofY(a)-.055,-.935],[c,roofY(c)-.055,-.935],[c,roofY(c)-.055,.935],[a,roofY(a)-.055,.935]],[[a,roofY(a),-.935],[c,roofY(c),-.935],[c,roofY(c),.935],[a,roofY(a),.935]],.008,TAN)}
  for(const x of[-2.44,-.40,.20,1.05])b.box(x,roofY(x)+.002,0,.045,.016,1.84,.004,TAN2);
  for(const z of[-.90,.90])for(let x=BX0+.14;x<-.45;x+=.24)b.post(x,roofY(x)-.004,z,.010,.010,TAN2,6,.002);
  for(const[x,z]of[[-2.33,-.72],[-2.33,.72],[-.55,-.72],[-.55,.72]]){b.box(x,roofY(x)+.014,z,.16,.03,.07,.006,TAN2);torus(b,x,roofY(x)+.050,z,.032,.010,STEEL,PI/2)}
  // nose: front face, its sloped foot, the underside and the lip
  span(b,OX-.03,OX,2.03,roofY(OX)-.004,-1.005,1.005,.008,TAN);plate(b,[[1.04,UNDER],[1.07,UNDER],[OX,2.03],[OX-.03,2.04]],-1.005,1.005,.006,TAN);
  span(b,BX1,1.04,UNDER,UNDER+.035,-1.005,1.005,.008,TAN2);span(b,OX-.004,OX+.008,2.025,2.045,-1.04,1.04,.003,TAN2);
  bolts(b,[-.93,-.70,-.47,-.24,0].map(z=>[OX,2.33,z,0,-PI/2]),TAN2,.009,.007);
  // air conditioner: a half drum on the right of the nose, with its end caps and straps
  across(b,OX,2.17,.10,.92,.155,TAN,24,.02);for(const z of[.095,.90])across(b,OX,2.17,z,z+.035,.163,TAN2,24,.006);for(const z of[.36,.65])across(b,OX,2.17,z,z+.02,.160,TAN2,24,.003);
  for(let i=0;i<5;i++)b.at(OX,2.17,.52,0,0,-.55+i*.20).box(.156,0,0,.006,.014,.22,.002,HOLE).pop();
  // its grille on the right side of the nose, and lamps at the corners
  K.onWall(b,'right',.62,2.14,W+.002,b=>{b.box(0,0,.004,.48,.24,.008,.002,HOLE);K.frame(b,-.24,.24,-.12,.12,TAN2,{w:.025,d:.022,sill:false});b.box(0,-.133,.011,.53,.025,.022,.004,TAN2);for(let i=0;i<11;i++)b.box(-.20+i*.04,0,.014,.008,.24,.006,.001,TAN2);for(const y of[-.04,.04])b.box(0,y,.018,.48,.008,.006,.001,TAN2)});
  for(const z of[-.98,.98]){b.box(OX+.004,2.27,z,.016,.05,.08,.004,DARK);b.box(OX+.013,2.27,z,.006,.032,.055,.002,AMBER)}
  // left of the nose: access plate
  K.onWall(b,'left',.62,2.14,-W-.002,b=>{b.box(0,0,.006,.44,.24,.012,.004,TAN2);for(const u of[-.19,.19])for(const v of[-.09,.09])b.box(u,v,.016,.024,.024,.008,.003,STEEL)});
  // bulkhead outside, between cab and box
  mirror(b,()=>span(b,BX1-.035,BX1,.94,UNDER+.02,.99,1.045,.006,TAN));
  // rear: posts, header, sill and the sloped plate below with the tail lamps
  mirror(b,()=>{span(b,BX0,BX0+.07,.94,2.29,.985,W,.008,TAN);for(const y of[1.16,1.66,2.14])span(b,BX0-.012,BX0+.03,y-.035,y+.035,.99,1.05,.004,TAN2)});
  b.loft([[BX0,2.28,-W],[BX0,2.28,W],[BX0,roofY(BX0),.935],[BX0,roofY(BX0),-.935]],[[BX0+.07,2.28,-W],[BX0+.07,2.28,W],[BX0+.07,roofY(BX0),.935],[BX0+.07,roofY(BX0),-.935]],.008,TAN);
  span(b,BX0,BX0+.10,.94,FL+.004,-1.0,1.0,.006,TAN2);
  const low=(t,d)=>[BX0+.24*t+d,.945-.225*t];
  b.loft([[...low(0,0),-W],[...low(1,0),-W],[...low(1,0),W],[...low(0,0),W]],[[...low(0,.05),-W],[...low(1,.05),-W],[...low(1,.05),W],[...low(0,.05),W]],.008,TAN);
  mirror(b,s=>{const[x,y]=low(.55,0);b.at(x,y,.86,0,0,.755);b.box(-.012,0,0,.030,.14,.24,.008,TAN2);b.box(-.030,0,.05,.012,.085,.085,.004,RED);b.box(-.030,0,-.055,.012,.085,.085,.004,s>0?WHT:AMBER);b.pop();
    for(const t of[.25,.80]){const[x,y]=low(t,0);nut(b,x-.014,y,.60,.012,.012,TAN2)}});
  for(const z of[-.32,.32]){const[x,y]=low(.5,0);b.at(x,y,z,0,0,.755).box(-.006,0,0,.016,.30,.012,.003,TAN2).pop()}
  // loading lamps and the rain gutter above the doors
  for(const z of[-.62,.62]){b.box(BX0-.008,2.352,z,.030,.085,.13,.010,DARK);b.box(BX0-.025,2.352,z,.010,.052,.095,.003,WHT)}
  span(b,BX0-.022,BX0+.01,2.285,2.302,-1.0,1.0,.003,TAN2);
  // radio aerial: a whip on its spring at the back left corner of the roof
  b.post(-2.36,roofY(-2.36)-.02,-.80,.035,.07,DARK,12,.006);b.post(-2.36,roofY(-2.36)+.05,-.80,.020,.09,BLACK,8,.004);b.tube([[-2.36,2.57,-.80],[-2.38,3.05,-.80],[-2.45,3.50,-.80]],.007,DARK,5,10);
  // a rolled net strapped down on the front of the roof
  {const x=.62,y=roofY(x)+.085;for(const z of[-.40,.40])span(b,x-.20,x+.20,roofY(x)-.01,roofY(x)+.02,z-.03,z+.03,.004,DARK);
    b.bag(x,y+.01,0,.34,.17,1.36,shade(CAN2,1.0),9,30);for(const z of[-.40,.40]){b.box(x,y+.01,z,.36,.19,.045,.02,STRAP);b.box(x,y+.108,z,.06,.012,.05,.003,STEEL)}}
  // shovel and axe in their clips, low on the left side
  {const z=-W-.022;b.bar([-1.36,1.18,z],[-.56,1.18,z],.016,shade(CANV,.8),8);b.loft([[-1.64,1.12,z-.006],[-1.36,1.14,z-.006],[-1.36,1.22,z-.006],[-1.64,1.24,z-.006]],[[-1.64,1.12,z+.006],[-1.36,1.14,z+.006],[-1.36,1.22,z+.006],[-1.64,1.24,z+.006]],.004,DARK);torus(b,-.53,1.18,z,.035,.012,DARK,0,0,0);
    b.bar([-1.28,1.06,z],[-.66,1.06,z],.017,shade(CANV,.8),8);span(b,-.70,-.60,1.01,1.11,z-.014,z+.014,.006,DARK);for(const x of[-1.20,-.74])for(const y of[1.06,1.18])span(b,x-.022,x+.022,y-.028,y+.028,z-.006,-W+.002,.003,TAN2)}
  // left side: litter rail stowage hatch. right side: fuel filler
  K.onWall(b,'left',-1.95,1.14,-W-.001,b=>{b.box(0,0,.006,.72,.26,.012,.004,TAN2);b.box(0,0,.014,.66,.20,.008,.003,TAN);for(const u of[-.24,.24])b.box(u,.11,.022,.07,.035,.012,.003,STEEL);b.box(0,-.07,.022,.10,.025,.012,.003,DARK)});
  across(b,-.62,1.14,W,W+.016,.070,TAN2,18,.004);across(b,-.62,1.14,W+.016,W+.024,.045,DARK,14,.003);
  return b.geometry()}

// ---------- the inside of the box
function interior(){const b=new Builder(),x0=BX0+.04,x1=BX1-.035;
  span(b,BX0+.07,x1,.95,FL,-1.0,1.0,.004,shade(DARK,.9));for(let x=BX0+.2;x<x1-.1;x+=.16)b.box(x,FL+.002,0,.03,.006,.78,.001,STEEL);
  mirror(b,()=>{
    for(const[a,c]of[[x0+.03,-.35],[-.35,x1]])plate(b,[[a,FL],[c,FL],[c,roofY(c)-CUT],[a,roofY(a)-CUT]],.992,1.006,.003,CREAM);
    b.loft([[x0+.03,roofY(x0)-CUT,.99],[x1,roofY(x1)-CUT,.99],[x1,roofY(x1)-CUT,1.006],[x0+.03,roofY(x0)-CUT,1.006]],[[x0+.03,roofY(x0)-.062,.90],[x1,roofY(x1)-.062,.90],[x1,roofY(x1)-.055,.93],[x0+.03,roofY(x0)-.055,.93]],.003,CREAM);
    // bench locker with a padded top: walking wounded sit here, litters lie on it
    span(b,-2.40,-.52,FL,1.19,.40,.99,.012,GREY);span(b,-2.39,-.53,1.19,1.245,.41,.98,.022,PAD);
    for(const x of[-2.08,-1.46,-.84]){span(b,x-.27,x+.27,1.03,1.15,.392,.402,.003,CREAM);b.box(x,1.13,.386,.08,.022,.014,.003,STEEL)}
    // uprights that carry the racks
    for(const x of[-2.43,-.45]){b.bar([x,FL,.985],[x,2.20,.985],.014,STEEL,6);b.bar([x,1.24,.40],[x,1.245,.99],.012,STEEL,5)}
  });
  b.loft([[x0+.03,roofY(x0)-.070,-.91],[-.35,roofY(-.35)-.070,-.91],[-.35,roofY(-.35)-.070,.91],[x0+.03,roofY(x0)-.070,.91]],[[x0+.03,roofY(x0)-.053,-.91],[-.35,roofY(-.35)-.053,-.91],[-.35,roofY(-.35)-.053,.91],[x0+.03,roofY(x0)-.053,.91]],.003,CREAM);
  span(b,-.36,x1,roofY(BX1)-.075,roofY(BX1)-.055,-.91,.91,.003,CREAM);
  // the upper litter rack on the right: rails, hangers and straps to the roof
  for(const z of[.40,.97])b.bar([-2.44,1.74,z],[-.44,1.74,z],.016,STEEL,7);
  for(const x of[-2.34,-.50]){b.bar([x,1.74,.40],[x,1.74,.98],.012,STEEL,6);b.bar([x,1.745,.40],[x,roofY(x)-.06,.40],.012,STRAP,4)}
  // the upper rack on the left, folded back to make a backrest
  span(b,-2.34,-.54,1.42,1.82,-.99,-.93,.025,PAD);for(const x of[-2.2,-1.44,-.68]){span(b,x-.02,x+.02,1.40,1.84,-.932,-.916,.003,STRAP);b.box(x,1.62,-.914,.05,.07,.008,.002,STEEL)}
  // bulkhead: the way through to the cab, with a cabinet and fittings each side
  mirror(b,()=>{plate(b,[[x1,FL],[BX1,FL],[BX1,roofY(BX1)-CUT],[x1,roofY(BX1)-CUT]],.25,.992,.003,CREAM);
    span(b,x1,BX1,roofY(BX1)-CUT-.01,roofY(BX1)-.07,.25,.93,.003,CREAM);
    span(b,-.47,x1,FL,1.19,.40,.99,.012,GREY);span(b,x1-.02,x1,1.87,2.12,.30,.60,.004,GREY);for(let i=0;i<3;i++)b.box(x1-.025,1.93+i*.065,.45,.008,.022,.24,.002,HOLE);
    span(b,x1-.015,x1,FL,1.86,.225,.262,.004,STEEL)});
  span(b,x1,BX1,1.86,roofY(BX1)-.07,-.25,.25,.003,CREAM);
  // oxygen bottles, a chest of dressings, gloves and straps on the bulkhead
  for(const z of[-.90,-.74]){b.post(x1-.075,1.19,z,.062,.42,shade(OLV,1.25),16,.03);b.post(x1-.075,1.61,z,.020,.06,BRASS,8,.004);b.post(x1-.075,1.665,z,.034,.02,DARK,10,.004);span(b,x1-.145,x1,1.40,1.43,z-.066,z+.066,.004,STRAP)}
  span(b,x1-.20,x1,1.42,1.70,.60,.94,.016,shade(CAN2,1.1));span(b,x1-.208,x1-.20,1.45,1.67,.63,.91,.004,OLV);for(const z of[.66,.88])b.box(x1-.21,1.70,z,.014,.05,.03,.003,STEEL);
  for(let i=0;i<3;i++)span(b,x1-.07,x1,1.44+i*.12,1.53+i*.12,.29,.50,.008,CREAM);
  b.tube([[x1-.02,1.80,-.34],[x1-.06,1.62,-.40],[x1-.05,1.48,-.34],[x1-.03,1.60,-.30],[x1-.02,1.78,-.32]],.006,shade(RUB,1.4),5,18);
  b.box(x1-.012,1.80,-.33,.03,.035,.05,.004,DARK);
  // lamps, and a drip hanging from its hook above the litter
  for(const x of[-2.05,-1.35,-.70]){const y=roofY(Math.min(x,-.36))-.070;b.box(x,y-.014,0,.20,.030,.13,.008,GREY);b.box(x,y-.032,0,.16,.010,.09,.003,WHT)}
  for(const x of[-2.1,-1.5,-.9]){const y=roofY(x)-.070;b.post(x,y-.05,.30,.005,.05,STEEL,6,.001);torus(b,x,y-.065,.30,.018,.005,STEEL)}
  {const y=roofY(-1.5)-.13;b.box(-1.5,y-.11,.30,.03,.19,.11,.014,shade(GLASS,7));b.box(-1.5,y-.01,.30,.008,.05,.02,.002,STEEL);b.tube([[-1.5,y-.20,.30],[-1.52,1.95,.34],[-1.60,1.84,.50],[-1.72,1.79,.58]],.0045,CREAM,4,14);b.box(-1.74,1.787,.59,.07,.012,.05,.004,CREAM)}
  patientKit(b);
  return b.geometry()}

// ---------- three litters: two below, one on the upper rack
function litter(){const b=new Builder();K.stretcher(b,shade(OLV,1.1),{h:0,legs:false});return b.geometry().scale(.97,1,1)}
function patientKit(b){const x=(BX0+BX1)/2;
  for(const s of[-1,1])b.box(SP[0],(FL+SP[1])/2,s*.335,.045,SP[1]-FL+.03,.016,.003,DARK);
  for(const z of[-.69,.69]){b.bag(x+.78,1.345,z,.30,.09,.40,shade(CREAM,1.0),3,18);}
  b.bag(x-.30,1.335,-.69,1.05,.085,.46,shade(BAG,.75),5,22);b.box(x-.30,1.382,-.69,.07,.012,.47,.003,STRAP);
  b.bag(x-.55,1.335,.69,.42,.09,.40,CAN2,7,16);}

// ---------- the rear doors. Each is modelled for its own side, hinged at the outer edge
const DY0=FL+.006,DY1=2.274,HX=BX0-.0325,HZ=.982,DT=.034;
function rearDoor(s){const b=new Builder(),z=v=>s*v,x0=HX-.0025,x1=x0+DT;
  const sp=(a,c,y0,y1,p,q,e,m)=>span(b,a,c,y0,y1,Math.min(z(p),z(q)),Math.max(z(p),z(q)),e,m);
  sp(x0,x1,DY0,DY1,.006,.980,.008,TAN);
  // dark seal round the edge, pressed panel, frame on the inside
  for(const[y0,y1]of[[DY0+.02,DY0+.04],[DY1-.04,DY1-.02]])sp(x0-.004,x0+.004,y0,y1,.04,.945,.002,HOLE);for(const[p,q]of[[.04,.06],[.925,.945]])sp(x0-.004,x0+.004,DY0+.02,DY1-.02,p,q,.002,HOLE);
  for(const[y0,y1]of[[DY0+.08,DY0+.50],[DY0+.56,DY1-.08]])sp(x1-.002,x1+.008,y0,y1,.09,.89,.006,CREAM);
  for(const v of[.05,.93])sp(x1-.002,x1+.014,DY0+.04,DY1-.04,v-.014,v+.014,.003,TAN2);
  b.bar([x1+.022,DY0+.06,z(.14)],[x1+.022,DY1-.06,z(.14)],.008,STEEL,6);for(const y of[DY0+.10,1.58,DY1-.10])sp(x1,x1+.030,y-.018,y+.018,.12,.16,.003,DARK);
  sp(x1,x1+.028,1.54,1.60,.14,.30,.004,DARK);for(const v of[.28,.70])for(const y of[DY0+.29,DY1-.30]){nut(b,x1+.006,y,z(v),.012,.008,STEEL)}
  // strap hinges from the post, and the knuckles they turn on
  for(const y of[1.16,1.66,2.14]){sp(x0-.014,x0+.002,y-.028,y+.028,.76,.978,.004,TAN2);b.post(HX-.006,y-.05,z(HZ),.017,.10,STEEL,10,.003);for(const v of[.80,.90])nut(b,x0-.020,y,z(v),.010,.008,STEEL)}
  // turning handle by the middle edge, and the grab rail
  sp(x0-.012,x0,1.50,1.66,.045,.115,.004,DARK);b.box(x0-.020,1.58,z(.10),.014,.035,.11,.005,STEEL);
  b.tube([[x0,1.10,z(.20)],[x0-.028,1.10,z(.20)],[x0-.028,1.10,z(.40)],[x0,1.10,z(.40)]],.009,TAN2,6);
  for(const v of[.10,.50,.90])for(const y of[DY0+.012,DY1-.012])b.box(x0-.003,y,z(v),.008,.014,.014,.002,TAN2);
  return b.geometry()}

// ---------- the step: folds out from the floor and reaches down behind the vehicle. Stowed, it lies on the floor
const SP=[BX0+.025,1.05],LEN=1.05,DOWN=235;
function step(){const b=new Builder(),[x,y]=SP;
  for(const s of[-1,1]){span(b,x-.012,x+LEN,y-.015,y+.015,s*.29-.014,s*.29+.014,.005,STEEL);across(b,x,y,s*.29-.045,s*.29+.045,.022,DARK,10)}
  for(const t of[.28,.53,.78,1.02]){b.at(x+t,y,0,0,0,-DOWN*PI/180);b.box(0,0,0,.115,.016,.57,.004,STEEL);for(let i=0;i<7;i++)b.box(0,.011,-.24+i*.08,.095,.008,.018,.002,DARK);b.pop()}
  return b.geometry()}

export function build(){
  const mat=coatMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  const pane=mk(glass(),'glazing');
  root.add(mk(chassis(),'chassis'),mk(cab(),'cab'),pane,mk(body(),'body'),mk(interior(),'box_inside'));
  const lg=litter(),mid=(BX0+BX1)/2;[[1.285,-.69],[1.285,.69],[1.775,.69]].forEach(([y,z],i)=>{const m=mk(lg,'litter_'+(i+1));m.position.set(mid,y,z);root.add(m)});
  const running=new RunningGear(root,mat,ZC),wg=wheel();WX.forEach((x,i)=>running.wheel(wg,'wheel_'+(i+1),x,WR,WR,i?{}:{steer:STEER}));
  // hinged parts. A group stands at the hinge and its mesh is moved back, so its points are still measured from the ground
  const moving=[],hinge=(g,n,[x,y,z],axis,limits,doors)=>{const p=new THREE.Group(),m=mk(g,n+'_mesh');p.name=n;p.position.set(x,y,z);m.position.set(-x,-y,-z);p.add(m);root.add(p);moving.push({node:p,name:n,axis,limits,moves:{doors}});return p};
  const dr=hinge(rearDoor(1),'door_right',[HX,0,HZ],[0,1,0],[0,104],[[0,0],[.75,104]]),dl=hinge(rearDoor(-1),'door_left',[HX,0,-HZ],[0,-1,0],[0,104],[[0,0],[.75,104]]);
  const wg2=doorGlass(),windows=[1,-1].map(s=>{const side=s>0?'right':'left',d=hinge(cabDoor(s),'door_cab_'+side,[DOOR[1],0,s*HINGE],[0,s,0],[0,70],[[0,0],[1,70]]),w=mk(wg2,'glazing_door_'+side);w.position.set(-DOOR[1],0,s*(1.018-HINGE));d.add(w);return w});
  // the door windows are part of the glazing: whatever hides the windscreen for the driver's view hides them too
  let shown=true;Object.defineProperty(pane,'visible',{get:()=>shown,set:v=>{shown=v;for(const w of windows)w.visible=v}});
  // the step only swings out once the doors are out of its way
  hinge(step(),'step',[SP[0],SP[1],0],[0,0,1],[0,DOWN],[[0,0],[.4,0],[1,DOWN]]);
  // markings: the white cross on green, never a red cross. On both sides, both doors, the nose and the roof
  const put=(d,[x,y,z],ry=0,to=root)=>{d.position.set(x,y,z);d.rotation.y=ry;to.add(d);return d};
  const side=K.crossPanel(.88,.86,{seed:2});put(side,[-.98,1.83,W+.009]);put(side.clone(),[-.98,1.83,-W-.009],PI);
  const small=K.crossPanel(.40,.40,{seed:4});put(small,[BX0-.0425,1.76,.50],-PI/2,dr);put(small.clone(),[BX0-.0425,1.76,-.50],-PI/2,dl);
  put(K.crossPanel(.30,.30,{seed:6}),[OX+.009,2.19,-.45],PI/2);
  const roof=K.crossPanel(1.5,1.25,{seed:8,px:512,f:(u,v)=>{const x=-2.19+1.5*u;return[x,roofY(x)+.013,.625-1.25*v]}});root.add(roof);
  put(K.crossPanel(.26,.20,{seed:9,px:256}),[BX1-.245,1.56,.77],-PI/2);
  // stencils
  const ink='#1c1b18',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.8}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const tie=decal(text('TIE DOWN'),.18,.038,256,3);put(tie,[2.452,.956,-.66],PI/2);put(tie.clone(),[2.452,.956,.66],PI/2);
  put(decal(text('AMB 7'),.30,.095,256,5),[2.54,.725,-.70],PI/2);put(decal(text('3-10 MED'),.34,.085,256,13),[2.54,.725,.70],PI/2);
  const code=decal(text('AMB 7'),.36,.11,256,15);put(code,[.08,2.08,W+.008]);put(code.clone(),[.08,2.08,-W-.008],PI);
  const num=decal(text('M 3114'),.34,.09,256,7);put(num,[BX0-.0395,1.36,-.50],-PI/2,dl);
  put(decal(text('DIESEL ONLY'),.30,.048,256,11),[-.62,1.042,W+.008]);
  // markings on the doors are placed from the ground like everything else, so take the hinge back out
  for(const d of[dr,dl])for(const m of d.children)if(m.material!==mat)m.position.sub(d.position);
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(.12,1.72,-.62);muzzle.position.set(2.80,1.45,0);root.add(eye,muzzle);
  // where the medics step down, behind the rear step; the viewer turns to this end when the doors open
  const exit=new THREE.Object3D();exit.name='exit';exit.position.set(-3.6,0,0);exit.rotation.y=PI;root.add(exit);
  return{root,sheets:surfacesReady(),eye,muzzle,running,glazing:pane,moving,exit}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
