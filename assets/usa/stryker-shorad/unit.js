// Stryker SHORAD (M-SHORAD, "Sgt Stout"): eight-wheeled air defence vehicle. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,ARMOUR,CANVAS} from '../../../core/surface.js';
import {RunningGear} from '../../../core/running.js';

export const meta={
  id:'stryker-shorad',name:'Stryker SHORAD',faction:'usa',kind:'vehicle',antiAir:true,
  what:'Anti-air vehicle',place:30,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size of the Stryker in metres, with its lights and racks. The gun doesn't reach past the nose, so overall equals the hull
  size:{hull:7.27,width:2.96,overall:7.27},
  contact:[3.0,1.25],           // half length and half width of the shaded ground patch underneath
  shelter:[1.42,1.30],          // running gear inside this half width and below this height is kept dark
  gunLimits:[-15,60],           // depression and elevation, degrees
  sources:['https://afvdatabase.com/usa/m1126icv.html','https://en.wikipedia.org/wiki/M1126_infantry_carrier_vehicle','https://www.armyrecognition.com/military-products/army/air-defense-systems/air-defense-vehicles/sgt-stout-m-shorad','https://www.everycrsreport.com/files/2026-04-28_IF12397_135f31284ea6fe4ec88885aae6b4fd465f2ff712.html'],
  known:[
    'Sources disagree on the size of the Stryker: 7.27 by 2.96 m with lights and racks (used here), or 6.95 by 2.72 m. No official figure for the anti-air version was found',
    'Height is worked out from photographs: about 3.6 m over the missiles',
    'On the real turret the Stinger pod and the Hellfire rails tip up separately from the gun. Here guns and missiles tip up together',
    'The real gun tips down 20 degrees. Here it stops at 15, so the missiles clear the radars',
    'This is the first version, with four Stingers and two Hellfires. Newer ones carry eight Stingers and no Hellfires',
    'The sight stays level when the gun tips up',
    'No trim vane: none shows on photographs of this vehicle',
    'The rear ramp, its door and the roof hatches are modelled shut. Only the driver\'s hatch opens, with a simple space under it',
    'The crew and the inside are not modelled',
    'Wheels and suspension do not rise and fall over bumps yet']
};
const {dark:TAN2,panel:PANEL}=PAINT.usa,TAN=on(PAINT.usa.main,ARMOUR),CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),BAG=on(MAT.olive,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const shade=(m,k,p=m.p)=>({...m,c:m.c.map(v=>v*k),p}),AMBER=shade(BRASS,1.5),YEL=shade(BRASS,1.7),MISSILE=shade(DARK,.75);
const {PI,cos,sin}=Math,bolts=(b,list,mat=TAN2,r=.016,h=.012)=>rawBolts(b,list,mat,r,h);
const mirror=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};
const torus=(b,x,y,z,r,t,mat,rx=0,ry=0,rz=0,n=16)=>b.at(x,y,z,rx,ry,rz).geo(new THREE.TorusGeometry(r,t,6,n),mat).pop();
const nut=(b,x,y,z,r,h,mat,n=6)=>b.at(x,y,z).lathe([[0,r],[h,r],[h,0]],n,mat).pop();         // small, faces +x
const disc=(b,x,y,z,r,mat,n=14)=>b.at(x,y,z,0,-PI/2,0).lathe([[0,r],[0,0]],n,mat).pop();       // flat, faces +z
const across=(b,x,y,z0,z1,r,mat,n=14,e=.006)=>b.at(x,y,z0,0,-PI/2,0).cyl(0,z1-z0,r,mat,n,e).pop(); // cylinder along z
// closed solid from its corners; every face is turned to look outwards
function solid(b,vs,faces,bev,mat){
  const P=vs.map(p=>new THREE.Vector3(...p)),c=P.reduce((a,p)=>a.add(p),new THREE.Vector3()).divideScalar(P.length);
  return b.poly(P,faces.map(f=>{const[p,q,r]=f.map(i=>P[i]);return q.clone().sub(p).cross(r.clone().sub(p)).dot(p.clone().sub(c))<0?[...f].reverse():f}),bev,mat)}
const both=v=>[...v,...v.map(([x,y,z])=>[x,y,-z])]; // corners for the right side, then the same for the left

// ---------- wheels
const WX=[2.035,.80,-.645,-1.88],WR=.55,ZC=1.24;
function wheel(){
  const b=new Builder();b.at(0,WR,ZC,0,-PI/2,0); // +x now points outward
  b.lathe([[-.10,.29],[-.145,.35],[-.160,.43],[-.152,.49],[-.125,.522],[.125,.522],[.152,.49],[.160,.43],[.145,.35],[.10,.29]],48,RUB);
  // chunky tread: two rows of blocks, half a step apart, that wrap over the shoulder
  const N=26,st=2*PI/N,at=(x,r,a)=>[x,r*cos(a),r*sin(a)];
  for(let i=0;i<N;i++)for(const s of[1,-1]){const a=(i+(s>0?0:.5))*st,w=st*.30,k=s*.055,o=R=>[at(-s*.012,R,a-w-k),at(-s*.012,R,a+w-k),at(s*(R>.53?.140:.157),R-(R>.53?.012:.035),a+w+k),at(s*(R>.53?.140:.157),R-(R>.53?.012:.035),a-w+k)];
    b.loft(o(.512),o(WR),.008,RUB);if(s>0)b.at(.150,0,0,a+k,0,0).box(0,.476,0,.026,.062,.070,.008,RUB).pop()}
  // rim, dished centre, planetary hub
  b.lathe([[.10,.296],[.136,.312],[.148,.300],[.140,.262],[.095,.252],[.070,.205],[.078,.168],[.150,.158],[.166,.142],[.168,.070],[.182,.062],[.182,0]],40,TAN2,[TAN2,TAN2,TAN]);
  for(let i=0;i<20;i++){const a=i/20*2*PI;nut(b,.143,cos(a)*.281,sin(a)*.281,.0095,.010,STEEL)}
  for(let i=0;i<10;i++){const a=(i+.5)/10*2*PI;nut(b,.070,cos(a)*.214,sin(a)*.214,.018,.034,STEEL)}
  for(let i=0;i<6;i++){const a=i/6*2*PI;nut(b,.165,cos(a)*.106,sin(a)*.106,.013,.012,STEEL)}nut(b,.180,0,0,.020,.012,DARK,8);
  b.bar([.150,.262,.03],[.165,.30,.05],.007,DARK,5); // tyre valve
  // inner face: brake drum and backing plate
  b.lathe([[-.185,0],[-.185,.09],[-.13,.10],[-.13,.17],[-.05,.18],[-.045,.25],[-.10,.292]],32,DARK);
  b.pop();return b.geometry()}

// ---------- hull. The side walls lean in, from the wheel arches up to the roof
const ROOF=2.18,CH=1.27,LEAN=.2088,TILT=Math.atan(LEAN),wz=y=>1.36-(y-CH)*LEAN;
const BRK=1.35,NOSE=3.50,SL=(ROOF-1.66)/(NOSE-BRK),GA=Math.atan(SL),G=x=>ROOF-(x-BRK)*SL; // long sloped nose
const onNose=(b,x,z,f)=>{b.at(x,G(x),z,0,0,-GA);f(b);b.pop()};
const onWall=(b,x,y,f)=>{b.at(x,y,wz(y),-TILT);f(b);b.pop()};                       // right side; z points out of the wall
const BL=.1319,BT=Math.atan(BL),bx=y=>-3.42+(y-CH)*BL;                                // leaning back plate
const HATCH=[1.27,2.330,-.60];                                                       // hinge of the driver's hatch, on its back edge

function hull(){
  const b=new Builder();
  // upper body
  solid(b,both([[-3.42,CH,1.36],[2.62,CH,1.36],[3.46,1.22,1.16],[NOSE,1.66,1.13],[BRK,ROOF,1.17],[-3.30,ROOF,1.17]]),
    [[0,1,4,5],[1,3,4],[1,2,3],[6,7,10,11],[7,9,10],[7,8,9],[2,3,9,8],[3,4,10,9],[4,5,11,10],[0,5,11,6],[0,1,7,6],[1,2,8,7]],.022,TAN);
  // bow, body between the wheels with its V-shaped floor, and the tail
  solid(b,both([[3.455,1.24,1.155],[2.62,1.28,1.335],[2.86,.60,.98],[2.70,.64,.94]]),[[0,1,2],[1,3,2],[4,5,6],[5,7,6],[0,2,6,4],[2,3,7,6],[1,3,7,5],[0,1,5,4]],.018,TAN);
  const sec=x=>[[x,1.30,.83],[x,.86,.83],[x,.52,.40],[x,.52,-.40],[x,.86,-.83],[x,1.30,-.83]];b.loft(sec(-3.0),sec(2.74),.02,TAN2);
  solid(b,both([[-2.50,1.29,1.34],[-3.41,1.29,1.345],[-2.72,.74,1.20],[-3.22,.86,1.20]]),[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]],.018,TAN);
  sides(b);nose(b);roof(b);back(b);under(b);radars(b);
  return b.geometry()}

function sides(b){
  mirror(b,s=>{
    // add-on armour: separate plates bolted to the wall, with calm middles
    const plate=(x0,x1,y0,y1,cut=0)=>{const q=(u,k)=>[[x0+k,y0,wz(y0)+u],[x1-k,y0,wz(y0)+u],[x1-cut-k,y1,wz(y1)+u],[x0+k,y1,wz(y1)+u]];b.loft(q(-.01,0),q(.020,0),.007,TAN);
      const L=[];for(const y of[y0+.05,y1-.05])for(const u of[.07,.5,.93]){const w=x1-x0-(y>y0+.1?cut:0);L.push([x0+w*u,y,wz(y)+.020,PI/2-TILT])}bolts(b,L,TAN2,.021,.013)};
    plate(-3.30,-2.32,1.37,1.70);plate(-2.30,-1.32,1.37,1.70);plate(-1.30,-.32,1.37,1.70);plate(-.30,.40,1.37,2.12);plate(1.40,2.40,1.37,1.72,.49);
    if(s>0)plate(.42,1.38,1.37,1.58);else plate(.42,1.38,1.37,1.74);
    // front corner: a bolted plate, then the big lifting eye
    const T=[[2.62,CH,1.36],[NOSE,1.66,1.13],[BRK,ROOF,1.17]].map(p=>new THREE.Vector3(...p)),n=T[1].clone().sub(T[0]).cross(T[2].clone().sub(T[0])).normalize();if(n.z<0)n.negate();
    const c=T[0].clone().add(T[1]).add(T[2]).divideScalar(3),I=T.map(p=>c.clone().lerp(p,.80)),R=I.map(p=>p.clone().addScaledVector(n,.018));b.loft(I.map(p=>p.toArray()),R.map(p=>p.toArray()),.006,TAN);
    for(const p of R)for(const k of[.76]){const q=c.clone().addScaledVector(n,.016).lerp(p,k);b.push(new THREE.Matrix4().compose(q,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),n),new THREE.Vector3(1,1,1)));nut(b,0,0,0,.022,.014,TAN2,8);b.pop()}
    b.at(2.06,2.01,1.165,0,0,-.62).box(0,.03,0,.26,.10,.032,.012,TAN2).pop();torus(b,2.10,2.10,1.165,.058,.020,TAN2,0,0,0,18);
    // rail along the wheel arch, with tie-down loops
    b.box(-.45,1.318,1.372,5.7,.026,.040,.006,TAN2);for(let i=0;i<16;i++)b.box(-3.15+i*.34,1.302,1.386,.05,.05,.022,.005,TAN2);
    // brackets that hang between the second and third wheels
    b.loft([[-.22,1.27,.82],[.38,1.27,.82],[.20,.92,.82],[-.05,.92,.82]],[[-.22,1.27,1.33],[.38,1.27,1.33],[.20,.92,1.27],[-.05,.92,1.27]],.012,TAN);
    b.box(1.42,1.20,1.10,.10,.14,.46,.010,TAN2);b.box(-1.26,1.20,1.10,.10,.14,.46,.010,TAN2);
    // long stowage rack with rows of round holes
    const X0=-3.24,X1=-.34,xm=(X0+X1)/2,L=X1-X0,zo=1.435,y0=1.765,y1=2.115;
    b.box(xm,(y0+y1)/2,zo,L,y1-y0,.018,.005,TAN);b.box(xm,y0+.01,(zo+1.24)/2,L,.018,zo-1.24,.004,TAN2);for(const x of[X0,X1])b.loft([[x-.009,y0,1.25],[x+.009,y0,1.25],[x+.009,y0,zo],[x-.009,y0,zo]],[[x-.009,y1,1.17],[x+.009,y1,1.17],[x+.009,y1,zo],[x-.009,y1,zo]],.004,TAN);
    b.box(xm,y1,zo-.006,L+.02,.024,.034,.006,TAN2);for(let i=0;i<13;i++)if(i!==6)disc(b,X0+.16+i*.215,y1-.105,zo+.0105,.055,HOLE,14);for(let i=0;i<24;i++)if(i!==12&&i!==11)disc(b,X0+.13+i*.115,y0+.095,zo+.0105,.027,HOLE,10);
    // kit in the rack: rolled nets, tarpaulin, packs, held by straps
    const roll=(x0,l,r,mat,y=2.10)=>{b.at(x0,y,1.315).lathe([[0,0],[0,r*.8],[.02,r],[l*.3,r*.96],[l*.34,r*.88],[l*.38,r],[l*.7,r*.97],[l*.74,r*.87],[l*.78,r*.99],[l-.02,r*.95],[l,r*.75],[l,0]],14,mat).pop()};
    if(s>0){roll(-3.12,1.05,.095,CAN2);b.bag(-1.74,2.09,1.31,.46,.28,.21,BAG,2,18);b.bag(-1.25,2.08,1.31,.40,.25,.21,CANV,5,18);roll(-1.0,.60,.085,OLV)}
    else{b.bag(-2.90,2.09,1.31,.50,.28,.21,CAN2,4,18);roll(-2.60,1.25,.095,CANV);b.bag(-1.06,2.09,1.31,.44,.27,.21,BAG,7,18);roll(-.80,.40,.085,CAN2)}
    for(const x of[-2.86,-2.42,-1.92,-1.55,-1.12,-.62])b.box(x,(y0+y1)/2-.02,zo+.013,.036,y1-y0+.08,.006,.002,STRAP),b.box(x,y1+.022,zo-.02,.036,.008,.075,.002,STRAP),b.box(x,y0+.06,zo+.019,.052,.036,.012,.003,DARK);
    // grab handles and a boarding step
    for(const[x,y]of[[1.78,1.60],[-.02,1.98]])onWall(b,x,y,b=>b.tube([[-.10,0,.01],[-.10,0,.055],[.10,0,.055],[.10,0,.01]],.010,TAN2,6));
    if(s<0){b.box(1.82,1.335,1.395,.72,.018,.085,.005,TAN2);for(let i=0;i<7;i++)b.box(1.54+i*.093,1.349,1.395,.012,.012,.075,.003,TAN2)}
    b.loft([[.02,1.44,wz(1.44)+.02],[.30,1.44,wz(1.44)+.02],[.30,1.44,wz(1.44)+.032],[.02,1.44,wz(1.44)+.032]],[[.02,1.88,wz(1.88)+.02],[.30,1.88,wz(1.88)+.02],[.30,1.88,wz(1.88)+.032],[.02,1.88,wz(1.88)+.032]],.004,TAN)});
  // right side: the engine's radiator grille in its armoured box
  const gx0=.44,gx1=1.40;solid(b,[[gx0,1.62,1.25],[gx1,1.62,1.25],[gx1-.13,1.62,1.445],[gx0,1.62,1.445],[gx0,2.20,1.10],[gx1,2.20,1.10],[gx1-.13,2.13,1.445],[gx0,2.13,1.445]],[[0,1,2,3],[4,5,6],[4,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[0,3,7,4]],.012,TAN);
  b.loft([[gx0-.03,2.195,1.06],[gx1-.02,2.195,1.06],[gx1-.10,2.125,1.480],[gx0-.03,2.125,1.480]],[[gx0-.03,2.215,1.06],[gx1-.02,2.215,1.06],[gx1-.10,2.145,1.480],[gx0-.03,2.145,1.480]],.006,TAN);bolts(b,[.55,.85,1.15].flatMap(x=>[[x,2.197,1.16,.17],[x,2.162,1.38,.17]]));
  b.box(.85,1.875,1.446,.76,.44,.010,.003,HOLE);for(let i=0;i<11;i++)b.at(.85,1.68+i*.039,1.452,.55).box(0,0,0,.75,.007,.036,.002,DARK).pop();for(const x of[.465,.85,1.235])b.box(x,1.875,1.458,.03,.47,.026,.005,TAN);for(const y of[1.645,2.105])b.box(.85,y,1.458,.80,.03,.026,.005,TAN);
  bolts(b,[1.70,1.88,2.06].map(y=>[1.345,y,1.35,PI/2,-.6]),STEEL,.018,.02);
  // tow bar slung under the grille
  b.bar([1.95,1.385,1.435],[-1.55,1.385,1.435],.030,TAN2,10);for(const x of[1.98,-1.58])torus(b,x,1.385,1.435,.040,.016,STEEL);for(const x of[1.5,.2,-1.1])b.box(x,1.375,1.405,.05,.09,.10,.008,TAN2);
  // left side: exhaust recess, with the silencer behind a slatted step
  b.push(new THREE.Matrix4().makeScale(1,1,-1));
  const f=(y,z)=>wz(y)+z,ex=[.62,1.32],ey=[1.80,2.10];b.loft([[ex[0],ey[0],f(ey[0],-.01)],[ex[1],ey[0],f(ey[0],-.01)],[ex[1]-.02,ey[1],f(ey[1],-.01)],[ex[0],ey[1],f(ey[1],-.01)]],[[ex[0],ey[0],f(ey[0],.006)],[ex[1],ey[0],f(ey[0],.006)],[ex[1]-.02,ey[1],f(ey[1],.006)],[ex[0],ey[1],f(ey[1],.006)]],.002,HOLE);
  onWall(b,.97,1.95,b=>{b.box(0,.175,.03,.78,.035,.085,.007,TAN);b.box(0,-.165,.02,.78,.03,.05,.006,TAN);for(const x of[-.375,.375])b.box(x,0,.02,.03,.36,.05,.006,TAN);
    b.at(.08,.01,.015).cyl(-.15,.15,.085,shade(DARK,1.3),20,.02).pop();b.at(-.13,-.01,.02,0,-PI/2,0).cyl(0,.075,.032,DARK,12).pop();
    for(let i=0;i<6;i++)b.box(-.26+i*.10,-.11,.055,.014,.15,.055,.003,TAN2);b.box(-.01,-.185,.058,.56,.014,.065,.003,TAN2);b.box(-.01,-.05,.080,.56,.020,.014,.003,TAN2)});
  // pioneer tools strapped along the lower wall
  const zt=1.375;b.bar([-3.05,1.63,zt-.03],[-1.95,1.63,zt-.03],.016,CANV,7);b.loft([[-1.95,1.56,zt-.035],[-1.95,1.70,zt-.06],[-1.95,1.70,zt-.035],[-1.95,1.56,zt-.010]],[[-1.68,1.575,zt-.035],[-1.68,1.685,zt-.055],[-1.68,1.685,zt-.045],[-1.68,1.575,zt-.022]],.004,DARK);
  b.bar([-3.1,1.49,zt],[-2.20,1.49,zt],.016,CANV,7);b.box(-2.17,1.49,zt,.10,.17,.045,.01,DARK);b.bar([-1.55,1.50,zt],[-.55,1.50,zt],.013,STEEL,7);
  for(const x of[-2.92,-2.35])for(const y of[1.63,1.49])b.box(x,y,zt-.015,.032,.056,.055,.005,TAN2);for(const x of[-1.4,-.72])b.box(x,1.50,zt-.005,.032,.05,.05,.005,TAN2);
  b.pop()}

function nose(b){
  // front plate and lower bow: rows of bolts and plate joints
  const fp=y=>3.46+(y-1.22)*.0909;bolts(b,[-.95,-.32,.32,.95].map(z=>[fp(1.56),1.56,z,0,-PI/2-.09]),TAN2,.024,.014);
  const lx=y=>3.455-(1.24-y)*.93,la=-PI/2-.75;for(const y of[1.10,.92,.74])bolts(b,[-.78,-.40,0,.40,.78].map(z=>[lx(y),y,z,0,la]),TAN2,.017,.012);
  b.at(lx(1.01),1.01,0,0,0,-.75).box(0,0,0,.012,.020,2.06,.003,TAN2).pop();b.at(lx(.92),.92,0,0,0,-.75).box(0,0,0,.012,.70,.018,.003,TAN2).pop();
  b.box(NOSE-.02,1.665,0,.07,.022,2.18,.006,TAN2);
  mirror(b,s=>{
    // tow plates with their holes, shackles
    b.prism([[3.30,1.20],[3.44,1.30],[3.52,1.28],[3.50,1.12],[3.08,.66],[2.92,.58],[2.90,.68]],1.0,1.035,.010,TAN);for(const z of[1.0355])disc(b,3.08,.785,z,.045,HOLE,16);b.at(3.08,.785,.9995,0,PI/2,0).lathe([[0,.045],[0,0]],16,HOLE).pop();
    b.tube([[3.505,1.215,.965],[3.535,1.15,.950],[3.560,1.085,.975],[3.568,1.068,1.017],[3.560,1.085,1.060],[3.535,1.15,1.085],[3.505,1.215,1.070]],.015,STEEL,8,20);across(b,3.505,1.215,.945,1.095,.018,STEEL,10);
    // headlight and indicator inside a bent-tube guard
    const x=3.17,y=G(3.17)+.115;b.box(x-.07,G(x)+.045,.93,.10,.10,.10,.014,TAN2);b.at(x-.10,y+.01,.93).lathe([[0,0],[0,.055],[.03,.082],[.13,.088],[.14,.094],[.165,.094],[.168,.084],[.150,.076]],22,TAN2,[,,,,,DARK,DARK]).lathe([[.150,.076],[.165,.05],[.170,0]],22,WHT).pop();
    b.box(x-.08,G(x)+.05,1.065,.08,.12,.06,.010,TAN2);b.at(x-.08,y+.075,1.065).lathe([[-.03,0],[-.03,.04],[.02,.046],[.035,.036],[.04,0]],14,AMBER).pop();
    b.tube([[NOSE-.02,1.60,1.08],[3.60,1.72,1.075],[3.622,1.80,1.065],[3.58,1.92,1.05],[3.30,2.00,1.05],[2.86,G(2.86)+.02,1.05]],.0125,TAN2,7,26);b.tube([[3.50,1.67,.80],[3.60,1.76,.80],[3.60,1.88,.81],[3.34,1.985,.84],[3.05,G(3.05)+.01,.84]],.0125,TAN2,7,22);b.bar([3.59,1.88,.81],[3.59,1.89,1.055],.011,TAN2);
    // mirror on its arm
    b.tube([[2.72,G(2.72)-.01,1.07],[2.78,2.10,1.18],[2.80,2.16,1.33]],.012,TAN2,6,10);b.tube([[2.92,G(2.92)-.01,1.08],[2.90,2.00,1.20],[2.80,2.13,1.33]],.010,TAN2,6,10);b.box(2.80,2.24,1.36,.045,.27,.17,.018,TAN2);b.box(2.774,2.24,1.36,.006,.23,.135,.002,GLASS);
    onNose(b,2.55,1.02,b=>{b.box(0,.025,0,.16,.05,.05,.010,TAN2);torus(b,0,.075,0,.042,.013,STEEL)});
    bolts(b,[3.35,2.75].flatMap(x=>[.55].map(z=>[x,G(x),z,0,-GA])),TAN2,.02,.012)});
  // horn on the left front corner
  b.bar([2.72,1.60,-1.38],[3.02,1.585,-1.36],.014,DARK,8);b.at(2.98,1.585,-1.36).lathe([[0,.016],[.10,.022],[.19,.062],[.195,.062],[.18,.050],[.10,0]],18,DARK).pop();b.box(2.74,1.60,-1.32,.05,.05,.13,.008,TAN2);
  // driver's camera on its wedge, in the middle of the nose
  onNose(b,3.18,0,b=>{b.loft([[-.16,0,-.22],[.17,0,-.27],[.17,0,.27],[-.16,0,.22]],[[-.12,.07,-.10],[.11,.07,-.11],[.11,.07,.11],[-.12,.07,.10]],.010,TAN)});
  b.box(3.19,G(3.19)+.135,0,.17,.14,.15,.014,DARK);b.at(3.27,G(3.19)+.14,0).lathe([[0,.056],[.018,.056],[.020,.045],[.006,.040]],20,TAN2).lathe([[.006,.040],[.006,0]],20,GLASS).pop();
  // engine cover, front right: a raised armour slab, then low access plates
  onNose(b,1.98,.60,b=>{b.loft([[-.62,0,-.46],[.60,0,-.46],[.60,0,.46],[-.62,0,.46]],[[-.62,.13,-.43],[.36,.13,-.43],[.36,.13,.40],[-.62,.13,.40]],.014,TAN);bolts(b,[-.50,-.08,.28].flatMap(x=>[-.35,.32].map(z=>[x,.13,z])),TAN2,.024,.014);
    b.tube([[-.20,.13,-.10],[-.20,.17,-.10],[-.20,.17,.10],[-.20,.13,.10]],.010,TAN2,6)});
  onNose(b,2.84,.42,b=>{b.box(0,.012,0,.42,.026,.62,.008,TAN);bolts(b,[-.17,.17].flatMap(x=>[-.26,0,.26].map(z=>[x,.025,z])));b.tube([[-.04,.02,-.09],[-.04,.06,-.09],[-.04,.06,.09],[-.04,.02,.09]],.009,TAN2,6)});
  onNose(b,2.80,-.52,b=>{b.box(0,.010,0,.50,.022,.74,.008,TAN);bolts(b,[-.20,.20].flatMap(x=>[-.32,0,.32].map(z=>[x,.021,z])))});
  // winch line rollers, a tow cable across the nose
  b.at(2.56,G(2.56)+.05,.08,0,-PI/2,0).cyl(0,.42,.036,TAN2,14).pop();for(const z of[.09,.49])b.box(2.56,G(2.56)+.04,z,.09,.09,.02,.006,TAN2);
  b.tube([[3.36,G(3.36)+.02,.62],[3.38,G(3.38)+.02,.20],[3.38,G(3.38)+.02,-.35],[3.30,G(3.30)+.02,-.66],[2.98,G(2.98)+.045,-.72],[2.75,G(2.75)+.045,-.50]],.014,DARK,6,40);torus(b,3.355,G(3.355)+.022,.665,.034,.012,STEEL,PI/2,0,0,12);torus(b,2.72,G(2.72)+.045,-.465,.034,.012,STEEL,PI/2-.2,0,0,12);
  // wire cutter, standing in front of the driver
  b.prism([[2.44,1.92],[2.50,1.92],[2.475,2.66],[2.52,2.70],[2.50,2.72],[2.435,2.69]],-.30,-.275,.004,TAN2);for(let i=0;i<8;i++)disc(b,2.467,2.02+i*.075,-.2745,.013,HOLE,8);b.bar([2.45,2.16,-.29],[2.15,2.03,-.29],.011,TAN2)}

function roof(b){
  // driver's place, front left: a raised collar round an open well, with three wide vision blocks
  const x0=1.28,x1=2.02,z0=-.95,z1=-.25,top=2.310;
  const wall=(xa,xb,za,zb)=>{const y=x=>x<BRK?ROOF-.01:G(x)-.01;b.loft([[xa,y(xa),za],[xb,y(xb),za],[xb,y(xb),zb],[xa,y(xa),zb]],[[xa,top,za],[xb,top,za],[xb,top,zb],[xa,top,zb]],.008,TAN)};
  wall(x1-.05,x1,z0,z1);wall(x0-.05,x0,z0,z1);wall(x0-.05,x1,z0-.045,z0);wall(x0-.05,x1,z1,z1+.045);
  solid(b,[[x1,G(x1)-.02,z0-.04],[2.32,G(2.32)-.01,z0+.08],[2.32,G(2.32)-.01,z1-.08],[x1,G(x1)-.02,z1+.04],[x1,top,z0-.04],[x1,top,z1+.04],[2.10,top-.01,z1-.02],[2.10,top-.01,z0+.02]],[[0,1,2,3],[0,3,5,4],[4,5,6,7],[1,2,6,7],[0,1,7,4],[3,2,6,5]],.012,TAN);
  b.at(2.226,2.145,0,0,0,.78);for(const z of[-.80,-.60,-.40])b.box(0,0,z,.024,.115,.175,.006,DARK),b.box(.014,0,z,.010,.085,.145,.003,GLASS);b.pop();
  b.at((x0+x1)/2,G((x0+x1)/2)+.012,-.60,0,0,-GA).box(0,0,0,x1-x0-.06,.012,z1-z0-.02,.002,HOLE).pop();b.bag(1.40,2.245,-.60,.12,.16,.40,CAN2,3,14);torus(b,1.80,2.215,-.60,.135,.012,DARK,PI/2+.0,0,0,20);b.box(1.80,2.20,-.60,.05,.05,.22,.008,DARK);
  for(const z of[-.78,-.42])b.box(HATCH[0]-.02,2.305,z,.07,.05,.10,.008,TAN2),across(b,HATCH[0],HATCH[1],z-.075,z+.075,.016,STEEL,10);
  // commander's hatch behind it, inside a ring of vision blocks
  const cx=.85,cz=-.56;b.post(cx,ROOF-.01,cz,.375,.09,TAN,40,.012);b.post(cx,ROOF+.07,cz,.265,.045,TAN2,34,.010);b.post(cx,ROOF+.11,cz,.245,.045,TAN,34,.018);b.box(cx-.27,ROOF+.12,cz,.12,.05,.22,.010,TAN2);b.tube([[cx+.04,ROOF+.15,cz-.09],[cx+.04,ROOF+.19,cz-.09],[cx+.04,ROOF+.19,cz+.09],[cx+.04,ROOF+.15,cz+.09]],.010,TAN2,6);
  for(let i=0;i<7;i++){const a=(i-3)/7*5.1;b.at(cx+cos(a)*.315,ROOF+.125,cz-sin(a)*.315,0,a,0).box(0,0,0,.075,.10,.175,.012,TAN2).box(.036,.010,0,.012,.056,.14,.003,GLASS).pop()}
  // satellite puck on a stand, left of the driver; vent box behind it
  b.box(1.56,ROOF+.01,-1.10,.13,.03,.12,.006,TAN2);b.box(1.56,2.32,-1.10,.05,.32,.045,.008,TAN2);b.box(1.56,2.49,-1.10,.19,.045,.18,.012,TAN2);b.post(1.56,2.51,-1.10,.075,.05,CANV,22,.014);b.tube([[1.64,2.47,-1.08],[1.70,2.45,-1.08],[1.70,2.24,-1.08],[1.61,2.21,-1.08]],.010,TAN2,6);
  b.box(1.20,ROOF+.075,-1.055,.26,.17,.17,.014,TAN2);for(let r=0;r<3;r++)for(let i=0;i<7;i++)disc(b,1.11+i*.03,ROOF+.045+r*.03,-.9695,.008,HOLE,6);
  // camera head and a bent grab rail over the engine
  b.box(1.36,ROOF+.045,.92,.16,.09,.14,.012,TAN2);b.box(1.37,ROOF+.145,.92,.17,.12,.18,.014,TAN2);b.box(1.458,ROOF+.15,.92,.010,.075,.12,.003,GLASS);b.tube([[1.30,ROOF,.18],[1.30,ROOF+.09,.18],[1.30,ROOF+.09,.62],[1.30,ROOF,.62]],.011,TAN2,6);
  b.box(.80,ROOF+.008,.42,.62,.022,.68,.008,TAN);bolts(b,[.55,1.05].flatMap(x=>[.14,.42,.70].map(z=>[x,ROOF+.018,z])));
  // roof joints and turret ring
  for(const x of[.36,-1.62,-2.98])b.box(x,ROOF+.001,0,.020,.012,2.28,.004,TAN2);b.at(TX,ROOF-.01,0,0,0,PI/2).cyl(0,.05,.86,TAN2,48).pop();for(let i=0;i<22;i++){const a=i/22*2*PI;bolts(b,[[TX+cos(a)*.90,ROOF,sin(a)*.90]],TAN2,.013,.012)}
  // two square hatches over the rear compartment
  mirror(b,s=>{b.box(-2.10,ROOF+.012,.42,.70,.03,.62,.010,TAN2);b.box(-2.10,ROOF+.038,.42,.62,.035,.54,.014,TAN);bolts(b,[-2.35,-1.85].flatMap(x=>[.22,.62].map(z=>[x,ROOF+.054,z])));for(const z of[.28,.56]){b.box(-1.73,ROOF+.045,z,.12,.04,.09,.008,TAN2);across(b,-1.71,ROOF+.062,z-.06,z+.06,.014,STEEL,8)}b.tube([[-2.18,ROOF+.05,.33],[-2.18,ROOF+.09,.33],[-2.18,ROOF+.09,.51],[-2.18,ROOF+.05,.51]],.009,TAN2,6);
    for(const x of[-1.45,-3.12])torus(b,x,ROOF+.03,1.08,.042,.012,TAN2)});
  // stowed on the roof between the hatches and the turret: camouflage net roll
  b.at(-2.72,ROOF+.115,-.54,0,-PI/2,0).lathe([[0,0],[0,.085],[.02,.108],[.24,.104],[.27,.094],[.30,.11],[.78,.106],[.81,.094],[.84,.109],[1.06,.107],[1.08,.085],[1.08,0]],16,CAN2).pop();for(const z of[-.29,.255])b.at(-2.72,ROOF+.115,z,0,-PI/2,0).lathe([[0,.10],[0,.114],[.035,.114],[.035,.10]],16,STRAP).pop();
  // whip aerials at the back corners
  for(const[x,z,h]of[[-3.18,.62,2.0],[-3.18,-.62,1.35]]){b.post(x,ROOF-.005,z,.050,.08,DARK,14);b.post(x,ROOF+.07,z,.026,.14,RUB,12);b.tube([[x,ROOF+.19,z],[x-.03,ROOF+.19+h*.5,z],[x-.12,ROOF+.19+h,z]],.007,h<1.5?CANV:DARK,5,12)}}

function back(b){
  // the ramp, shut, in its frame, with the crew door
  const pr=[[-3.24,2.04],[-3.365,2.04],[-3.470,1.24],[-3.470,1.04],[-3.38,.80],[-3.18,.80]];b.prism(pr,-.70,.70,.016,TAN);
  const face=(y,z,f)=>{b.at(-3.470+(y-1.24)*.1313,y,z,0,PI,.1306);f(b);b.pop()}; // on the upper part of the ramp, x points back
  face(1.62,0,b=>{for(const z of[-.755,.755])b.box(-.035,.05,z,.06,.76,.05,.012,TAN2);b.box(-.035,.45,0,.06,.05,1.56,.012,TAN2);
    b.box(.006,-.02,0,.014,.76,.80,.004,DARK);b.box(.020,-.02,0,.030,.73,.77,.014,TAN);bolts(b,[-.33,.29].flatMap(y=>[-.33,0,.33].map(z=>[.035,y,z,0,-PI/2])));
    for(const y of[-.24,.20]){b.box(.036,y,.43,.040,.12,.10,.010,TAN2);b.post(.058,y-.07,.46,.017,.14,STEEL,10,.004)}
    b.box(.045,0,-.30,.024,.13,.07,.008,TAN2);b.bar([.066,0,-.30],[.066,0,-.12],.012,STEEL,8);b.box(.040,.20,-.02,.035,.09,.20,.010,TAN2);b.box(.059,.20,-.02,.008,.05,.15,.003,GLASS);
    for(const z of[-.58,.58]){bolts(b,[-.32,-.10,.12,.34].map(y=>[.0,y,z,0,-PI/2]),TAN2,.02,.014)}});
  b.at(-3.425,.92,0,0,PI,-.36).box(.004,0,0,.018,.10,1.10,.005,TAN2).pop();for(const z of[-.5,.5])across(b,-3.36,.80,z-.10,z+.10,.030,STEEL,12);
  b.box(-3.30,.70,0,.20,.10,.24,.016,TAN2);b.at(-3.41,.69,0,0,PI,0).cyl(0,.09,.045,STEEL,14).pop();torus(b,-3.52,.69,0,.045,.016,STEEL,PI/2);
  mirror(b,s=>{
    // water and fuel cans in their racks
    const z=1.0;for(const[dz,m]of[[-.095,s>0?OLV:CANV],[.095,OLV]]){b.box(-3.47,1.76,z+dz,.15,.44,.165,.028,m);b.box(-3.549,1.76,z+dz,.010,.30,.03,.004,m);b.tube([[-3.44,1.97,z+dz],[-3.44,2.02,z+dz],[-3.51,2.02,z+dz],[-3.51,1.97,z+dz]],.010,m,6)}
    b.box(-3.47,1.525,z,.20,.022,.42,.005,TAN2);for(const y of[1.62,1.80])b.tube([[bx(y),y,z-.205],[-3.562,y,z-.205],[-3.562,y,z+.205],[bx(y),y,z+.205]],.010,TAN2,6);for(const u of[-.2,.2])b.bar([-3.562,1.53,z+u],[-3.562,1.80,z+u],.010,TAN2);
    // lights with a guard, tow eye and shackle
    b.box(-3.44,1.42,1.14,.07,.10,.26,.010,TAN2);b.box(-3.478,1.42,1.08,.010,.055,.085,.003,RED);b.box(-3.478,1.42,1.20,.010,.055,.085,.003,s>0?AMBER:DARK);for(const u of[.99,1.29])b.box(-3.46,1.42,u,.09,.13,.014,.004,TAN2);
    b.box(-3.42,1.13,.90,.16,.14,.055,.014,TAN2);b.tube([[-3.475,1.12,.85],[-3.51,1.06,.838],[-3.535,1.0,.865],[-3.54,.985,.90],[-3.535,1.0,.935],[-3.51,1.06,.962],[-3.475,1.12,.95]],.015,STEEL,8,20);across(b,-3.475,1.12,.832,.968,.018,STEEL,10);
    bolts(b,[[-3.36,1.12,1.12,0,PI/2+.45],[-3.29,.96,1.05,0,PI/2+.45]],TAN2,.02,.014);
    // brackets of the shelf over the ramp
    b.prism([[-3.30,2.10],[-3.60,2.10],[-3.60,2.075],[-3.33,1.90],[-3.31,1.90]],.735,.765,.005,TAN2)});
  // shelf over the ramp with packs strapped on
  b.box(-3.465,2.112,0,.33,.020,1.74,.006,TAN);b.box(-3.625,2.145,0,.018,.085,1.74,.005,TAN);b.push(new THREE.Matrix4().makeRotationY(PI));for(let i=0;i<14;i++)b.at(3.6345,2.145,-.78+i*.12).lathe([[0,.022],[0,0]],10,HOLE).pop();b.pop();
  b.bag(-3.46,2.235,.50,.27,.25,.56,BAG,1,20);b.bag(-3.46,2.23,-.06,.27,.24,.48,CANV,3,20);b.bag(-3.46,2.235,-.56,.27,.25,.50,CAN2,8,20);for(const z of[.62,.38,-.06,-.44,-.68])b.tube([[-3.60,2.12,z],[-3.605,2.24,z],[-3.55,2.355,z],[-3.38,2.36,z],[-3.32,2.22,z]],.009,STRAP,5,12)}

function under(b){ // axles, wishbones, struts and steering rods
  b.box(0,.505,0,5.2,.03,.62,.008,TAN2);for(const x of[2.3,.9,-.5,-1.9])bolts(b,[-.22,.22].map(z=>[x,.488,z,PI]),STEEL,.02,.012);
  mirror(b,()=>WX.forEach((x,i)=>{
    across(b,x,WR,.55,1.05,.038,STEEL,12);across(b,x,WR,.55,.66,.095,DARK,16);b.at(x,WR,.80,0,-PI/2,0).lathe([[-.04,.038],[-.03,.062],[.03,.062],[.04,.038]],12,RUB).pop();
    for(const d of[-.27,.27]){b.bar([x+d,.62,.60],[x+d*.18,.435,1.02],.030,TAN2,8);b.box(x+d,.63,.60,.11,.13,.12,.014,TAN2)}
    b.box(x,.47,1.03,.10,.12,.055,.016,DARK);b.post(x,.62,.935,.048,.36,STEEL,14);b.post(x,.92,.935,.066,.36,TAN2,16);
    if(i<2){b.bar([x-.22,.66,.66],[x-.13,.63,.99],.017,STEEL,8);b.box(x-.22,.68,.66,.10,.10,.10,.012,DARK)}}));
  for(const x of[1.42,-1.26])b.at(x,.50,0).cyl(-.32,.32,.05,STEEL,12).pop()}

// four fixed radar drums: finned bodies with a flat face, looking out from the corners
function radars(b){
  const drum=(x,z,yaw)=>{b.at(x,2.42,z,0,yaw,.14);
    b.lathe([[-.115,0],[-.115,.150],[-.100,.205],[.050,.205],[.062,.222],[.080,.222],[.090,.212],[.092,.196],[.102,.190],[.102,0]],36,TAN2,[DARK,DARK,DARK,TAN2,TAN2,TAN2,TAN2,PANEL,PANEL]);
    for(let i=0;i<34;i++){const a=i/34*2*PI;b.at(-.022,0,0,a).box(0,.218,0,.145,.044,.012,.003,TAN2).pop()}
    for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;nut(b,.089,cos(a)*.205,sin(a)*.205,.008,.008,STEEL)}
    b.box(-.135,0,0,.05,.16,.16,.012,DARK);b.pop()};
  mirror(b,()=>{drum(.18,1.20,-.75);drum(-2.92,1.12,-PI+.75);
    // stands: a plated bracket in front, open triangles behind
    b.box(.10,ROOF+.03,1.03,.26,.06,.18,.010,TAN2);b.bar([.10,ROOF+.05,1.04],[.09,2.42,1.10],.040,TAN2,10);b.bar([-.04,ROOF+.02,1.0],[.07,2.38,1.09],.018,TAN2,8);
    for(const u of[-.09,.09]){b.at(-2.70,0,.90,0,-PI+.75,0);b.prism([[-.16,ROOF-.005],[.16,ROOF-.005],[.205,2.36],[.205,2.48],[.165,2.48]],u-.008,u+.008,.004,TAN2);b.pop()}
    b.tube([[.02,2.36,1.10],[-.08,2.26,1.10],[-.10,ROOF,1.06]],.012,DARK,6,10);b.tube([[-2.80,2.38,1.0],[-2.66,2.28,.92],[-2.56,ROOF,.90]],.012,DARK,6,10)})}

// ---------- driver's hatch, drawn shut, hinged along its back edge
function hatch(){
  const b=new Builder(),x0=HATCH[0]+.03,x1=2.045,y=2.315,z0=-.99,z1=-.21;
  b.loft([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[[x0+.02,y+.050,z0+.03],[x1-.05,y+.050,z0+.05],[x1-.05,y+.050,z1-.05],[x0+.02,y+.050,z1-.03]],.012,TAN);
  b.box((x0+x1)/2,y-.006,-.60,.54,.020,.52,.004,CAN2);bolts(b,[1.40,1.90].flatMap(x=>[-.82,-.38].map(z=>[x,y+.050,z])),TAN2,.022,.014);
  b.tube([[1.84,y+.045,-.70],[1.84,y+.09,-.70],[1.84,y+.09,-.50],[1.84,y+.045,-.50]],.010,TAN2,6);for(const z of[-.78,-.42]){b.box(HATCH[0]+.045,y+.035,z,.13,.030,.07,.006,TAN2)}
  return b.geometry()}

// ---------- turret, modelled about its own axis
const TX=-.55,TY=3.25; // turret axis along the hull, height of the trunnion
function turret(){
  const b=new Builder();
  b.at(0,2.205,0,0,0,PI/2).cyl(0,.06,.74,DARK,44).pop();
  // armoured base
  const oct=(y,k)=>[[.80*k,y,.42*k],[.56*k,y,.80*k],[-.60*k,y,.80*k],[-.86*k,y,.46*k],[-.86*k,y,-.46*k],[-.60*k,y,-.80*k],[.56*k,y,-.80*k],[.80*k,y,-.42*k]].reverse();
  b.loft(oct(2.255,1),oct(2.70,.90),.020,TAN);
  // plates and access panels on its faces
  b.at(.768,2.47,0,0,0,.178).box(.006,0,0,.022,.30,.62,.008,PANEL).pop();b.at(.778,2.47,0,0,0,.178);for(const z of[-.26,.26])for(const y of[-.11,.11])nut(b,.012,y,z,.014,.012,STEEL);b.pop();
  mirror(b,()=>{b.at(-.02,2.47,.765,-.178).box(0,0,.004,.86,.32,.020,.007,TAN).pop();bolts(b,[-.38,-.02,.34].flatMap(x=>[[x,2.35,.804,PI/2-.178],[x,2.59,.761,PI/2-.178]]));
    b.tube([[-.30,2.70,.62],[-.30,2.745,.62],[-.06,2.745,.62],[-.06,2.70,.62]],.010,TAN2,6);torus(b,.52,2.72,.56,.040,.012,TAN2,0,.6);
    // cheeks that carry the trunnion
    const arm=[...Array(13).keys()].map(i=>{const a=i/12*PI;return[cos(a)*.17,TY+sin(a)*.17]});b.prism([[.30,2.69],...arm,[-.32,2.69]],.34,.46,.012,TAN);
    b.at(0,TY,.455,0,-PI/2,0).lathe([[0,.150],[.022,.145],[.030,.130],[.030,0]],26,TAN2).pop();for(let i=0;i<8;i++){const a=i/8*2*PI;bolts(b,[[cos(a)*.115*1.04,TY+sin(a)*.12,.482,PI/2]],STEEL,.010,.010)}
    // electronics boxes at the back, either side of the gun
    b.box(-.52,2.84,.38,.38,.30,.30,.018,TAN);b.box(-.715,2.84,.38,.014,.22,.22,.004,TAN2);for(let i=0;i<5;i++)b.box(-.52+(i-2)*.06,2.998,.38,.012,.022,.24,.003,TAN2)});
  // floor between the cheeks, ammunition box and its feed chute on the left
  b.box(.02,2.71,0,.70,.05,.66,.010,TAN2);b.box(.30,2.82,0,.10,.20,.50,.012,TAN2);
  b.box(.02,2.87,-.62,.46,.34,.26,.018,TAN);b.box(.02,3.045,-.62,.47,.022,.27,.006,TAN2);for(const x of[-.12,.16])b.box(x,3.0,-.757,.045,.09,.016,.005,TAN2);
  // sight: stays level in its own cradle, right of the gun
  b.post(.34,2.68,.62,.10,.24,TAN2,22,.010);b.post(.34,2.91,.62,.125,.05,DARK,24,.008);b.box(.34,3.135,.62,.30,.36,.30,.030,TAN);for(const z of[.462,.778])b.at(.33,3.12,z,0,z>.6?-PI/2:PI/2,0).cyl(0,.022,.075,TAN2,20,.006).pop();
  b.box(.492,3.135,.62,.014,.28,.24,.004,DARK);b.box(.502,3.07,.565,.010,.115,.105,.003,OPT);b.box(.502,3.07,.690,.010,.090,.075,.003,GLASS);b.box(.502,3.215,.60,.010,.075,.17,.003,GLASS);b.box(.52,3.322,.62,.10,.014,.31,.004,TAN2);bolts(b,[.24,.44].flatMap(x=>[.52,.72].map(z=>[x,3.315,z])));
  // friend-or-foe aerial, cables, short aerial
  b.box(-.60,3.03,-.38,.10,.06,.34,.010,TAN2);b.box(-.60,3.10,-.38,.035,.09,.40,.008,CANV);b.post(-.68,2.98,.42,.030,.10,DARK,12);b.tube([[-.68,3.07,.42],[-.70,3.6,.425],[-.76,4.05,.43]],.006,DARK,5,10);
  b.tube([[.26,2.74,.45],[.20,2.86,.52],[.24,2.98,.60]],.016,DARK,6,12);b.tube([[-.36,2.80,-.56],[-.24,2.76,-.64],[-.10,2.74,-.68]],.014,DARK,6,10);
  return b.geometry()}

// ---------- everything that tips up together: cannon, machine gun, Stinger pod, Hellfire rails. Pivot at the origin
function guns(){
  const b=new Builder();
  across(b,0,0,-.90,.88,.085,TAN2,24);mirror(b,()=>b.at(0,0,.50,0,-PI/2,0).lathe([[0,0],[0,.115],[.30,.115],[.31,.135],[.36,.135],[.36,0]],24,TAN).pop());
  // cradle and 30 mm receiver
  b.box(.0,-.075,0,.62,.06,.40,.012,TAN2);for(const z of[-.185,.185])b.box(.02,.0,z,.52,.19,.022,.008,TAN2);b.box(-.02,.02,0,.72,.17,.20,.018,GUNM);b.box(-.05,.12,0,.44,.045,.17,.012,DARK);b.box(-.33,.03,0,.14,.13,.16,.016,DARK);
  for(let i=0;i<6;i++)b.box(-.21+i*.065,.147,0,.022,.014,.15,.003,GUNM);b.at(-.13,.02,.10,0,-PI/2,0).cyl(0,.09,.050,DARK,16).pop();
  // recoil springs, barrel, slotted muzzle brake
  for(const z of[-.075,.075]){b.at(.33,-.02,z).cyl(0,.30,.022,STEEL,12).pop();for(let i=0;i<7;i++)torus(b,.36+i*.04,-.02,z,.024,.005,DARK,0,PI/2,0,10)}b.box(.63,0,0,.045,.10,.22,.010,DARK);
  b.at(.33,.015,0).lathe([[0,.055],[.10,.055],[.11,.046],[.36,.043],[.37,.036],[.80,.031],[1.38,.028]],24,GUNM).pop();b.at(1.70,.015,0).lathe([[0,.028],[.01,.040],[.20,.042],[.215,.036],[.215,.015]],20,GUNM).lathe([[.215,.015],[.05,.015],[.05,0]],16,HOLE).pop();
  for(let r=0;r<3;r++)for(let i=0;i<6;i++){const a=(i+.5)/6*2*PI;b.at(1.75+r*.048,.015+cos(a)*.0405,sin(a)*.0405,a).box(0,0,0,.026,.005,.017,.0015,HOLE).pop()}
  // 7.62 mm machine gun on the left of the cannon
  b.box(.10,.075,-.262,.42,.085,.065,.010,GUNM);b.box(.02,.128,-.262,.20,.022,.075,.006,GUNM);b.box(.05,-.0,-.262,.30,.055,.085,.008,TAN2);b.at(.31,.080,-.262).lathe([[0,.024],[.22,.022],[.225,.012],[.60,.0105],[.605,.018],[.68,.018],[.68,.007]],14,GUNM).lathe([[.68,.007],[.66,0]],10,HOLE).pop();b.at(.42,.045,-.262).cyl(0,.30,.010,GUNM,8,.003).pop();
  b.tube([[.02,.06,-.31],[.0,.10,-.36],[-.04,.04,-.42]],.026,DARK,8,12);
  // armoured feed chute of the cannon
  for(let i=0;i<7;i++){const a=i/6*1.5;b.at(.04,.055+sin(a)*.10,.13+(1-cos(a))*.13,a).box(0,0,0,.13,.024,.050,.005,i%2?DARK:GUNM).pop()}
  stinger(b);hellfire(b);return b.geometry()}

function stinger(b){ // four missiles in an armoured box, right side
  const x0=-.50,x1=1.10,z=1.065,xm=(x0+x1)/2;
  const s=x=>[[x,-.13,z-.205],[x,-.185,z-.15],[x,-.185,z+.15],[x,-.13,z+.205],[x,.15,z+.205],[x,.185,z+.17],[x,.185,z-.17],[x,.15,z-.205]];
  b.loft(s(x0+.05),s(x1-.05),.010,TAN);const e=(x)=>s(x).map(([a,y,q])=>[a,y*1.045,z+(q-z)*1.045]);b.loft(e(x1-.075),e(x1),.010,TAN2);b.loft(e(x0),e(x0+.075),.010,TAN2);for(const x of[-.12,.48])b.loft(e(x),e(x+.035),.006,TAN2);
  b.box(xm,.0,z+.207,x1-x0-.18,.012,.012,.003,TAN2);b.box(.08,.188,z,.50,.012,.26,.005,TAN);bolts(b,[-.12,.28].flatMap(x=>[-.09,.09].map(q=>[x,.193,z+q])));for(const x of[-.30,.18,.80])for(const y of[-.09,.09])b.box(x,y,z+.209,.10,.045,.012,.004,TAN2);
  for(const y of[-.085,.085])for(const q of[-.09,.09]){b.at(x1,y,z+q).lathe([[0,.064],[.014,.062],[.016,.054],[.002,.050]],20,TAN2,[TAN2,TAN2,DARK]).lathe([[.002,.050],[.002,.038],[.010,.030],[.016,0]],20,HOLE,[HOLE,DARK,GLASS]).pop();
    b.at(x0,y,z+q,0,PI,0).lathe([[0,.060],[.012,.058],[.014,.048],[.002,.044],[.002,0]],18,TAN2,[TAN2,TAN2,TAN2,HOLE]).pop()}
  b.box(0,0,.855,.30,.26,.05,.012,TAN2);bolts(b,[-.11,.11].flatMap(x=>[-.09,.09].map(y=>[x,y,.83,-PI/2])),STEEL,.014,.012);b.tube([[.36,.19,z-.08],[.36,.225,z-.08],[.36,.225,z+.08],[.36,.19,z+.08]],.010,TAN2,6)}

function hellfire(b){ // two missiles on rails, left side
  b.box(.04,.02,-.905,.66,.72,.050,.014,TAN);b.box(-.02,.0,-.865,.34,.34,.06,.012,TAN2);bolts(b,[-.22,.04,.30].flatMap(x=>[-.29,.33].map(y=>[x,y,-.932,-PI/2])),TAN2,.018,.014);
  for(const x of[-.26,.34])b.box(x,.02,-.935,.05,.70,.05,.008,TAN2);b.tube([[-.10,.375,-.905],[-.10,.415,-.905],[.12,.415,-.905],[.12,.375,-.905]],.010,TAN2,6);
  for(const y of[.165,-.215]){const t=y+.115,z=-1.105;
    // rail, its arm and front latch
    b.box(.26,t+.020,z,1.22,.045,.085,.010,TAN2);b.box(.26,t-.010,z,1.18,.024,.045,.004,DARK);b.box(.04,t+.030,-1.0,.44,.055,.20,.010,TAN2);b.box(.80,t+.010,z,.10,.070,.105,.010,DARK);b.box(-.30,t+.02,z,.12,.075,.11,.010,DARK);
    // missile: dark body with yellow bands, pale nose, four middle wings and four tail fins
    b.at(0,y,z).lathe([[-.40,0],[-.40,.060],[-.385,.080],[-.37,.0885],[.28,.0885],[.285,.0892],[.325,.0892],[.33,.0885],[.70,.0885],[.705,.0892],[.745,.0892],[.75,.0885],[.99,.0885],[1.0,.0895],[1.03,.0895]],28,MISSILE,[HOLE,DARK,DARK,,YEL,YEL,YEL,,YEL,YEL,YEL,,STEEL,STEEL])
      .lathe([[1.03,.0885],[1.10,.0850],[1.155,.0720],[1.195,.0500],[1.218,.0250],[1.225,0]],28,WHT).pop();
    for(let i=0;i<4;i++){const a=PI/4+i*PI/2;b.at(0,y,z,a);b.loft([[.10,.085,-.004],[.26,.085,-.004],[.26,.085,.004],[.10,.085,.004]],[[.10,.150,-.003],[.17,.150,-.003],[.17,.150,.003],[.10,.150,.003]],.0015,MISSILE);b.loft([[-.38,.082,-.004],[-.18,.082,-.004],[-.18,.082,.004],[-.38,.082,.004]],[[-.38,.155,-.003],[-.30,.155,-.003],[-.30,.155,.003],[-.38,.155,.003]],.0015,MISSILE);b.pop()}
    // blast deflector behind it
    b.prism([[-.30,y+.115],[-.44,y+.13],[-.50,y+.08],[-.47,y+.03],[-.43,y+.095],[-.30,y+.095]],-1.02,-.90,.004,TAN)}}

export function build(){
  const mat=coatMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  const T=new THREE.Group(),A=new THREE.Group();T.position.set(TX,0,0);T.add(mk(turret(),'turret_mesh'));
  A.position.set(0,TY,0);const gg=guns();gg.translate(0,TY,0);const gm=mk(gg,'gun_mesh');gm.position.y=-TY;A.add(gm);T.add(A);root.add(mk(hull(),'hull_mesh'),T);
  // the driver's hatch: its mesh is moved back by the hinge position, so its points are still measured from the ground
  const h=new THREE.Group(),hm=mk(hatch(),'driver_hatch_mesh');h.name='driver_hatch';h.position.set(...HATCH);hm.position.set(...HATCH.map(v=>-v));h.add(hm);root.add(h);
  const moving=[{node:h,name:'driver_hatch',axis:[0,0,1],limits:[0,80],moves:{doors:[[0,0],[1,80]]}}];
  // eight wheels of one shape; the front two axles steer
  const running=new RunningGear(root,mat,ZC),wg=wheel();WX.forEach((x,i)=>running.wheel(wg,'wheel_'+(i+1),x,WR,WR,i===0?{steer:20}:i===1?{steer:13}:{}));
  // markings
  const ink='#1c1b18',num=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.8}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const chev=(g,w,h)=>{g.fillStyle=ink;g.beginPath();for(const[x,y]of[[.06,.9],[.5,.1],[.94,.9],[.74,.9],[.5,.46],[.26,.9]])g.lineTo(w*x,h*y);g.fill()};
  const side=(d,x,y,s,o)=>{d.rotation.set(-TILT,s<0?PI:0,0,'YXZ');d.position.set(x,y+o*sin(TILT),s*(wz(y)+o*cos(TILT)));root.add(d)};
  for(const s of[-1,1]){side(decal(num('D-14'),.40,.13,256,2+s),1.86,1.49,s,.0215);side(decal(chev,.17,.17,256,5+s),.16,1.66,s,.0335)}
  const fy=1.44,front=decal(num('D-14'),.36,.12,256,11);front.rotation.set(.0907,PI/2,0,'YXZ');front.position.set(3.46+(fy-1.22)*.0909+.002,fy,-.62);root.add(front);
  // anchors: first-person camera and where shots leave
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.position.set(-.62,3.70,0);T.add(eye);muzzle.position.set(1.95,.015,0);A.add(muzzle);
  return{root,sheets:surfacesReady(),turret:T,gun:A,eye,muzzle,running,moving,radars:[]}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
