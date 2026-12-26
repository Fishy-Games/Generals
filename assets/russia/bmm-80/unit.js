// BMM-80 Simfoniya (GAZ-59039): armoured ambulance on the BTR-80, eight wheels, a raised body, no weapon. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,ARMOUR,CANVAS} from '../../../core/surface.js';
import {RunningGear} from '../../../core/running.js';
import {shade,stretcher,crossPanel} from '../../../core/base.js';

export const meta={
  id:'bmm-80',name:'BMM-80 Simfoniya',faction:'russia',kind:'vehicle',
  twin:'m997-humvee',
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres. It has no weapon, so overall equals the hull
  size:{hull:7.70,width:2.90,overall:7.70},
  contact:[3.6,1.35],           // half length and half width of the shaded ground patch underneath
  shelter:[1.40,1.20],          // running gear inside this half width and below this height is kept dark
  view:{close:9.0,look:1.55,soft:1.6,doors:[
    ['Side doors and rear hatches open',{doors:1},[.77,-.45,.04,0,.03,0]],
    ['Rear hatches open, from behind',{doors:1},[.77,3.75,.12,0,.03,0]],
    ['Steering, left side doors open',{doors:1},[.76,2.45,.05,0,.03,0],.9],
    ['From above',{doors:1},[.68,2.6,.66,0,.03,0]]]},
  sources:['https://ru.wikipedia.org/wiki/%D0%91%D0%9C%D0%9C-80','https://www.armedconflicts.com/GAZ-59039-t41396','https://military.wikireading.ru/hZA93XxsUL','https://en.wikipedia.org/wiki/BTR-80'],
  known:[
    'Published for the ambulance: 7.70 m long, 2.90 m wide, 2.63 m high. Clearance is given as 475 and 495 mm; 475 is used',
    'Wheelbase 4.40 m, track 2.41 m and 13.00-18 tyres are BTR-80 figures. Axle spacing (1.30, 1.80, 1.30 m), the shape of the hull and the raised body, and every fitting are judged by eye',
    'No source used here describes the doors of the ambulance. The two-leaf side doors and the engine in the back are from the BTR-80, its base',
    'The pair of hatches in the back of the raised body, over the engine deck, is our own choice for loading stretchers',
    'The sources give seven places inside and two on the roof, with racks for four stretchers. Here are two stretchers above the doorways and a bench inside, and two folded stretchers on the roof: four racks. A third stretcher inside stood across a side door, so it is left out',
    'The sources name a tent of 5.6 x 3.5 x 2 m at a side door. It is not set up: the size check measures hidden parts too, so a tent beside the vehicle breaks the published width. It is only shown rolled on the engine deck',
    'The sources name a loading device for the roof stretchers but show none, so none is modelled',
    'The roof hatches, the trim vane and the armour flaps over the windows do not move. No water jet behind its cover',
    'Smoke grenade launchers are left off',
    'Wheels and suspension do not rise and fall over bumps yet']
};

const {dark:GRN2,panel:PANEL}=PAINT.russia,GRN=on(PAINT.russia.main,ARMOUR),CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const LIN=shade(WHT,.55,{r:.86,p:.3}),FLOORM=shade(DARK,1.25),AMBER=shade(BRASS,1.5),WOOD=shade(BRASS,.75,{m:0,r:.8});
const {PI,cos,sin,atan,hypot}=Math,bolts=(b,list,mat=GRN2,r=.016,h=.012)=>rawBolts(b,list,mat,r,h);
const mirror=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};
const torus=(b,x,y,z,r,t,mat,rx=0,ry=0,rz=0,n=16)=>b.at(x,y,z,rx,ry,rz).geo(new THREE.TorusGeometry(r,t,6,n),mat).pop();
const across=(b,x,y,z0,z1,r,mat,n=14,e=.006)=>b.at(x,y,z0,0,-PI/2,0).cyl(0,z1-z0,r,mat,n,e).pop(); // cylinder along z
const nut=(b,x,y,z,r,h,mat,n=6)=>b.at(x,y,z).lathe([[0,r],[h,r],[h,0]],n,mat).pop();                 // small, faces +x
// a flat plate given by its outline [x,y] on the right side, with z worked out at each corner. t: how far it goes in
const plate=(b,pts,z,t,e,mat,out=0)=>b.loft(pts.map(([x,y])=>[x,y,z(x,y)+out-t]),pts.map(([x,y])=>[x,y,z(x,y)+out]),e,mat);
// a body section [y,z] on the right, mirrored, drawn out from x0 to x1
const ring=S=>[...S,...[...S].reverse().map(([y,z])=>[y,-z])],run=(b,x0,x1,S,e,mat)=>b.loft(S.map(([y,z])=>[x0,y,z]),S.map(([y,z])=>[x1,y,z]),e,mat);

// ---------- wheels: 13.00-18 cross-country tyres on deep dished rims
const WX=[2.25,.95,-.85,-2.15],WR=.565,ZC=1.205;
function wheel(){
  const b=new Builder();b.at(0,WR,ZC,0,-PI/2,0); // +x now points outward
  b.lathe([[-.10,.33],[-.150,.39],[-.170,.46],[-.158,.515],[-.125,.543],[.125,.543],[.158,.515],[.170,.46],[.150,.39],[.10,.33]],44,RUB);
  const N=22,st=2*PI/N;
  for(let i=0;i<N;i++)for(const s of[1,-1]){const a=(i+(s>0?0:.5))*st,at=(x,r,q)=>[x,r*cos(q),r*sin(q)],o=R=>[at(-s*.010,R,a-st*.22),at(-s*.010,R,a+st*.22),at(s*.140,R-.008,a+st*.62),at(s*.140,R-.008,a+st*.18)];
    b.loft(o(.536),o(WR),.007,RUB);b.at(.163,0,0,a+st*.4,0,0).box(0,.505,0,.020,.062,.066,.006,RUB).pop()}
  // rim: locking ring, deep dish, planetary hub
  b.lathe([[.10,.336],[.145,.352],[.165,.344],[.160,.322],[.128,.312],[.078,.290],[.052,.215],[.062,.165],[.120,.158],[.135,.140],[.140,.112],[.190,.104],[.214,.082],[.222,.060],[.222,0]],36,GRN2,[GRN2,GRN2,GRN2,GRN,GRN,GRN,GRN2,GRN2,GRN2,GRN2,GRN2,GRN,GRN,GRN]);
  for(let i=0;i<18;i++){const a=i/18*2*PI;nut(b,.158,cos(a)*.334,sin(a)*.334,.009,.014,STEEL)}
  for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;nut(b,.060,cos(a)*.245,sin(a)*.245,.021,.050,STEEL,8);b.at(.053,cos(a+PI/8)*.232,sin(a+PI/8)*.232,0,0,0).lathe([[0,.030],[.006,.026],[.007,0]],10,HOLE).pop()}
  for(let i=0;i<8;i++){const a=i/8*2*PI;nut(b,.213,cos(a)*.072,sin(a)*.072,.009,.014,STEEL)}
  // air line of the tyre pressure control, from the hub to the rim
  b.tube([[.224,0,0],[.245,.05,.012],[.225,.17,.03],[.170,.29,.045]],.009,DARK,6,14);nut(b,.214,0,0,.020,.030,DARK,8);
  // inner face: brake drum and backing plate
  b.lathe([[-.20,0],[-.20,.11],[-.14,.12],[-.14,.21],[-.06,.22],[-.05,.30],[-.10,.335]],28,DARK);
  b.pop();return b.geometry()}

// ---------- hull. Widest along the line over the wheels; the sides lean in to the roof, and the raised body stands on it
const YB=1.22,YW=1.36,ZW=1.45,ROOF=1.96,RZ=1.14,TOP=2.46,TZ=1.08,K=(ZW-RZ)/(ROOF-YW),TILT=atan(K),wz=y=>ZW-(y-YW)*K;
const NOSE=3.85,CAB=1.55,TAIL=-1.55,nar=x=>x<2.86?1:1-(x-2.86)/(NOSE-2.86)*(.40/1.45);   // the nose narrows
const rz=y=>RZ-(y-ROOF)/(TOP-ROOF)*(RZ-TZ);                                                // side of the raised body
const DX0=-.25,DX1=.34;                                                                      // side door opening
// windscreen face: from its lower edge up and back to the cab roof. u is measured up the slope
const FX=3.10,FY=1.60,FA=atan(.24/.36),FL=hypot(.24,.36),fw=u=>wz(FY)*nar(FX)+(RZ-wz(FY)*nar(FX))*u/FL,WIN=[.075,.365,.19,.93];
const onFront=(b,f)=>{b.at(FX,FY,0,0,0,FA);f(b);b.pop()};
const onWall=(b,x,y,f)=>{b.at(x,y,wz(y),-TILT);f(b);b.pop()};                                // right side; z points out of the wall
const port=(b,x,y)=>onWall(b,x,y,b=>{b.at(0,0,.004,0,-PI/2,0).lathe([[0,.095],[.022,.090],[.030,.066],[.030,.030],[.045,.026],[.052,0]],18,GRN2).pop();b.box(0,.108,.020,.10,.022,.03,.005,GRN2);b.bar([0,.10,.03],[0,.02,.052],.008,STEEL,6)});

function hull(){
  const b=new Builder();
  front(b);middle(b);raised(b);engine(b);under(b);inside(b);driver(b);
  return b.geometry()}

function front(b){
  // floor of the cab, lower bow and the long nose
  run(b,CAB,2.95,ring([[.475,.55],[.62,.80],[.80,.80]]),.014,GRN2);
  b.loft([[2.95,.50,.80],[2.95,.50,-.80],[2.95,YW,-ZW*nar(2.95)],[2.95,YW,ZW*nar(2.95)]],[[NOSE-.02,1.26,1.02],[NOSE-.02,1.26,-1.02],[NOSE,YW,-ZW*nar(NOSE)],[NOSE,YW,ZW*nar(NOSE)]],.016,GRN);
  const n=nar(FX),z1=ZW*n,z2=wz(FY)*n;
  b.loft([[FX,YW-.02,z1],[FX,FY,z2],[FX,FY,-z2],[FX,YW-.02,-z1]],[[NOSE,YW-.02,ZW*nar(NOSE)],[NOSE,YW+.04,wz(YW+.04)*nar(NOSE)],[NOSE,YW+.04,-wz(YW+.04)*nar(NOSE)],[NOSE,YW-.02,-ZW*nar(NOSE)]],.016,GRN);
  mirror(b,()=>{
    run(b,CAB,2.95,[[.80,.76],[.80,.80],[YB,.80],[YB,.76]],.004,GRN2);
    run(b,CAB,2.95,[[YB,.76],[YB,1.37],[YW,ZW],[YW,.76]],.012,GRN);
    // cab sides
    plate(b,[[CAB,YW],[2.86,YW],[2.86,ROOF],[CAB,ROOF]],(x,y)=>wz(y),.045,.010,GRN);
    plate(b,[[2.86,YW],[FX,YW],[FX,FY],[2.86,ROOF]],(x,y)=>wz(y)*nar(x),.045,.010,GRN);
  });
  // cab roof
  b.box((CAB+2.87)/2,ROOF-.022,0,2.87-CAB,.044,RZ*2,.012,GRN);
  // the front face round its two windows
  onFront(b,b=>{const [u0,u1,a,c]=WIN,face=(p)=>b.loft(p.map(([u,z])=>[-.040,u,z]),p.map(([u,z])=>[0,u,z]),.008,GRN);
    face([[0,-fw(0)],[0,fw(0)],[u0,fw(u0)],[u0,-fw(u0)]]);face([[u1,-fw(u1)],[u1,fw(u1)],[FL,fw(FL)],[FL,-fw(FL)]]);face([[u0,-a],[u0,a],[u1,a],[u1,-a]]);
    for(const s of[-1,1]){face([[u0,s*c],[u0,s*fw(u0)],[u1,s*fw(u1)],[u1,s*c]]);
      // frame of the window and the armoured flap, propped open above it
      const m=s*(a+c)/2,w=c-a;b.box(.008,u0-.012,m,.018,.026,w+.06,.005,GRN2);b.box(.008,u1+.012,m,.018,.026,w+.06,.005,GRN2);for(const z of[a-.015,c+.015])b.box(.008,(u0+u1)/2,s*z,.018,u1-u0,.028,.005,GRN2);
      for(const d of[-.26,.26])across(b,.022,u1+.02,m+d-.06,m+d+.06,.016,STEEL,8);
      b.at(.02,u1+.02,m,0,0,-FA+.10).loft([[0,-.008,-w/2-.02],[0,.010,-w/2-.02],[0,.010,w/2+.02],[0,-.008,w/2+.02]],[[.27,-.008,-w/2+.02],[.27,.010,-w/2+.02],[.27,.010,w/2-.02],[.27,-.008,w/2-.02]],.005,GRN);
      for(const d of[-w/2+.07,w/2-.07])b.bar([.02,-.004,d],[.20,-.008,d],.008,GRN2);b.pop();
      // wiper, parked along the lower edge so the driver's view stays clear
      b.tube([[.012,u0-.03,m-.17],[.026,u0+.012,m-.06],[.020,u0+.020,m+.05]],.006,DARK,5,8);b.bar([.018,u0+.014,m-.08],[.018,u0+.030,m+.16],.007,DARK,5)}
    bolts(b,[-1.05,-.6,-.1,.1,.6,1.05].map(z=>[0,.030,z,0,-PI/2]),GRN2,.012,.008)});
  // nose: rail along the joint, headlights in guards, lifting eyes, winch port, trim vane folded on the lower plate
  b.box(NOSE-.012,YW+.012,0,.050,.040,ZW*nar(NOSE)*2+.02,.010,GRN2);
  const gy=x=>YW+.04+(NOSE-x)/(NOSE-FX)*(FY-YW-.04);
  mirror(b,s=>{
    const x=3.36,z=.93,y=gy(x)+.11;b.box(x-.05,gy(x)+.03,z,.12,.08,.10,.012,GRN2);
    b.at(x-.09,y,z).lathe([[0,0],[0,.052],[.03,.080],[.13,.086],[.14,.092],[.165,.092],[.168,.082],[.150,.074]],20,GRN2,[,,,,,DARK,DARK]).lathe([[.150,.074],[.165,.048],[.170,0]],20,WHT).pop();
    b.at(x-.02,y-.02,z-.17).lathe([[-.05,0],[-.05,.040],[.04,.048],[.055,.038],[.06,0]],14,s>0?AMBER:DARK).pop();b.box(x-.03,gy(x)+.04,z-.17,.07,.09,.05,.008,GRN2);
    for(const d of[-.27,.12])b.tube([[x+.14,gy(x+.14),z+d],[x+.16,y+.06,z+d],[x+.08,y+.14,z+d],[x-.10,y+.13,z+d],[x-.18,gy(x-.18),z+d]],.011,GRN2,6,16);
    b.bar([x+.08,y+.14,z-.27],[x+.08,y+.14,z+.12],.011,GRN2);b.bar([x+.16,y+.03,z-.27],[x+.16,y+.03,z+.12],.009,GRN2);
    // tow eye and shackle on the bow
    b.box(3.70,1.19,.78,.20,.14,.05,.014,GRN2);torus(b,3.79,1.13,.78,.058,.016,STEEL,0,0,0,18);across(b,3.77,1.16,.74,.82,.018,STEEL,10);
    // mirror on a bent arm
    b.tube([[3.02,1.74,1.20],[3.14,1.96,1.34],[3.10,2.03,1.39]],.011,GRN2,6,10);b.tube([[3.20,1.55,1.24],[3.18,1.90,1.37],[3.10,2.02,1.39]],.009,GRN2,6,10);b.box(3.095,2.14,1.39,.045,.24,.13,.016,GRN2);b.box(3.069,2.14,1.39,.006,.20,.10,.002,GLASS);
    b.box(2.99,1.73,1.215,.06,.05,.05,.008,GRN2)});
  // lower plate: trim vane with its ribs and struts, towing hooks, winch port above
  const L=(u,w)=>[2.95+(NOSE-2.97)*u,.50+.76*u+w],tilt=atan(.76/(NOSE-2.97));
  b.at(...L(.50,0),0,0,0,tilt);b.box(0,-.030,0,.84,.030,1.80,.008,GRN);for(const z of[-.85,-.42,0,.42,.85])b.box(0,-.052,z,.80,.022,.04,.006,GRN2);
  for(const x of[-.41,.41])b.box(x,-.048,0,.035,.028,1.80,.006,GRN2);for(const z of[-.6,.6]){across(b,.42,-.030,z-.09,z+.09,.022,STEEL,10);b.bar([-.30,-.06,z],[.30,-.06,z*1.15],.012,GRN2)}b.pop();
  b.at(3.62,1.108,0,0,0,tilt).lathe([[-.02,0],[-.02,.085],[.03,.085],[.04,.070],[.05,0]],18,GRN2).pop();for(let i=0;i<6;i++){const a=i/6*2*PI;nut(b,3.665,1.108+cos(a)*.062,sin(a)*.062,.009,.010,STEEL)}
  // joint on the glacis, wave board, tow cable across the nose
  b.box(3.14,gy(3.14)+.008,0,.022,.016,2.30,.005,GRN2);
  b.at(3.56,gy(3.56)+.014,0,0,0,-atan((FY-YW-.04)/(NOSE-FX))).box(0,0,0,.20,.022,1.02,.008,GRN).box(.075,.018,0,.020,.030,1.02,.005,GRN2).pop();
  b.tube([[3.72,gy(3.72)+.02,.62],[3.74,gy(3.74)+.03,.20],[3.73,gy(3.73)+.03,-.25],[3.68,gy(3.68)+.02,-.62]],.013,DARK,6,30);for(const z of[.66,-.66])torus(b,3.70,gy(3.70)+.02,z,.032,.011,STEEL,PI/2,0,0,12);
  // on the cab roof: driver's and commander's hatches, vision blocks, searchlight, horn
  for(const s of[-1,1]){const x=2.18,z=s*.55;b.post(x,ROOF-.006,z,.315,.040,GRN2,30,.010);b.post(x,ROOF+.030,z,.285,.040,GRN,30,.016);b.box(x-.33,ROOF+.042,z,.10,.050,.24,.010,GRN2);across(b,x-.33,ROOF+.070,z-.13,z+.13,.018,STEEL,8);
    b.tube([[x+.10,ROOF+.068,z-.09],[x+.10,ROOF+.115,z-.09],[x+.10,ROOF+.115,z+.09],[x+.10,ROOF+.068,z+.09]],.010,GRN2,6);
    for(let i=-1;i<=1;i++){b.at(2.73,ROOF+.045,z+i*.20).box(0,0,0,.11,.095,.165,.018,GRN2).box(.055,.008,0,.012,.050,.130,.003,GLASS).pop()}
    b.at(2.34,1.66,s*(wz(1.66)+.01),-s*TILT).box(0,0,0,.22,.13,.035,.012,GRN2).box(0,0,s*.019,.16,.07,.006,.002,GLASS).pop()}
  b.post(2.62,ROOF-.01,-.93,.025,.11,GRN2,10,.004);b.at(2.60,ROOF+.17,-.93).lathe([[-.08,0],[-.06,.075],[.04,.090],[.07,.090],[.075,.078],[.062,.070]],18,GRN2).lathe([[.062,.070],[.072,0]],18,WHT).pop();
  b.box(2.64,ROOF+.040,.95,.14,.07,.09,.012,GRN2);b.at(2.68,ROOF+.045,.95).lathe([[0,.020],[.09,.052],[.10,.052],[.085,.040],[.05,0]],14,DARK).pop()}

function middle(b){ // the medical compartment in the hull: floor, shelves over the wheels, sloped walls, a side door each side
  run(b,TAIL,CAB,ring([[.475,.55],[.62,.80],[.80,.80]]),.014,GRN2);
  b.box((TAIL+CAB)/2,.806,0,CAB-TAIL-.06,.012,1.52,.003,FLOORM);
  mirror(b,()=>{
    for(const[x0,x1]of[[TAIL,DX0],[DX1,CAB]]){
      run(b,x0,x1,[[.80,.76],[.80,.80],[YB,.80],[YB,.76]],.004,GRN2);
      run(b,x0,x1,[[YB,.76],[YB,1.37],[YW,ZW],[YW,.76]],.010,GRN);
      plate(b,[[x0,YW],[x1,YW],[x1,ROOF],[x0,ROOF]],(x,y)=>wz(y),.045,.006,GRN);
      run(b,x0+.01,x1-.01,[[YW+.002,.79],[YW+.014,.79],[YW+.014,wz(YW)-.048],[YW+.002,wz(YW)-.048]],.002,FLOORM);
      plate(b,[[x0+.02,YW+.02],[x1-.02,YW+.02],[x1-.02,ROOF-.02],[x0+.02,ROOF-.02]],(x,y)=>wz(y)-.047,.006,.001,LIN)}
    // the plate over the doorway, cut away underneath: the upper leaf rises a little as it swings on its sloped hinge
    b.loft([[DX0,1.885,wz(1.885)-.045],[DX1,1.885,wz(1.885)-.045],[DX1,ROOF,wz(ROOF)-.045],[DX0,ROOF,wz(ROOF)-.045]],[[DX0,1.86,wz(1.86)],[DX1,1.86,wz(1.86)],[DX1,ROOF,wz(ROOF)],[DX0,ROOF,wz(ROOF)]],.006,GRN);
    // doorway: jambs, sill and the edges of the opening
    for(const x of[DX0-.015,DX1+.015]){b.box(x,1.08,1.075,.030,.56,.63,.006,GRN2);b.bar([x,YW,wz(YW)-.02],[x,1.86,wz(1.86)-.02],.018,GRN2,6)}
    b.box((DX0+DX1)/2,.79,1.075,DX1-DX0,.040,.62,.008,GRN2);b.bar([DX0,1.87,wz(1.87)-.05],[DX1,1.87,wz(1.87)-.05],.016,GRN2,6)});
  // bulkheads to the cab and to the engine
  const wall=top=>ring([[.80,.76],[YW,.76],[YW,wz(YW)-.05],...top]);
  run(b,CAB-.035,CAB+.005,wall([[ROOF,RZ-.04],[TOP-.05,TZ-.04]]),.004,LIN);
  run(b,TAIL,TAIL+.035,wall([[ROOF-.03,RZ-.02]]),.004,LIN);
  // sides: firing ports with their flaps, vision blocks, weld beads, grab rails, a step under the door
  mirror(b,()=>{
    port(b,2.62,1.52);onWall(b,1.90,1.46,b=>b.tube([[-.16,0,0],[-.16,0,.040],[.16,0,.040],[.16,0,0]],.010,GRN2,6));
    for(const x of[.66,-.62,-1.14]){port(b,x,1.56);
      onWall(b,x+.14,1.80,b=>{b.box(0,0,.016,.19,.115,.040,.012,GRN2);b.box(0,0,.038,.13,.055,.008,.002,GLASS);b.box(0,.074,.030,.21,.016,.07,.005,GRN)})}
    for(const x of[TAIL,CAB])b.tube([[x,YB+.02,1.385],[x,YW,ZW+.002],[x,ROOF-.01,wz(ROOF-.01)+.002]],.012,GRN,6,12);
    for(const[x0,x1]of[[TAIL,DX0-.04],[DX1+.04,CAB+1.25]])b.box((x0+x1)/2,YW,ZW+.004,x1-x0,.030,.022,.006,GRN2);
    for(const x of[1.25,-.95])onWall(b,x,1.40+.06,b=>b.tube([[-.16,0,.0],[-.16,0,.040],[.16,0,.040],[.16,0,0]],.010,GRN2,6));
    // a small step bracket under the door
    b.box((DX0+DX1)/2,.70,1.30,.40,.035,.12,.008,GRN2);for(const x of[DX0+.14,DX1-.14])b.box(x,.75,1.28,.025,.10,.03,.004,GRN2);
    // bolts along the upper and lower edges
    for(let x=-1.45;x<2.8;x+=.19)if(x<DX0-.04||x>DX1+.04)onWall(b,x,1.905,b=>b.at(0,0,0,0,-PI/2,0).lathe([[0,.013],[.010,.011],[.011,0]],6,GRN2).pop())})}

function raised(b){ // the raised body: its sides, roof, sloped front and the back with the loading hatches
  const F=[1.74,ROOF],G=[1.52,TOP];
  mirror(b,s=>{
    plate(b,[[TAIL,ROOF],F,G,[TAIL,TOP]],(x,y)=>rz(y),.042,.012,GRN);
    plate(b,[[TAIL+.05,ROOF],[1.50,ROOF],[1.42,TOP-.05],[TAIL+.05,TOP-.05]],(x,y)=>rz(y)-.044,.005,.001,LIN);
    // weld beads, drip rail, vision blocks under their covers, grab rail
    b.bar([TAIL,ROOF+.004,RZ-.004],[F[0],ROOF+.004,RZ-.004],.014,GRN,6);b.box((TAIL+G[0])/2,TOP-.035,TZ+.012,G[0]-TAIL,.028,.026,.006,GRN2);
    for(const x of[.82,-.82]){b.box(x,2.30,rz(2.30)+.008,.26,.13,.030,.012,GRN2);b.box(x,2.30,rz(2.30)+.026,.18,.068,.006,.002,GLASS);b.box(x,2.385,rz(2.38)+.024,.29,.018,.060,.005,GRN)}
    const zr=rz(2.10);
    b.at(-1.24,2.10,zr+.082).lathe([[0,0],[0,.055],[.04,.084],[.30,.072],[.52,.086],[.76,.074],[.85,.080],[.89,.052],[.89,0]],14,s>0?CAN2:OLV).pop();
    for(const x of[-1.06,-.55]){b.at(x,2.10,zr+.082).lathe([[0,.070],[0,.092],[.045,.092],[.045,.070]],14,STRAP).pop();b.box(x+.022,2.008,zr+.055,.055,.022,.13,.004,GRN2)}
    b.box(.80,2.085,zr+.040,.90,.13,.075,.028,OLV);for(const y of[2.025,2.150])b.bar([.31,y,zr+.062],[1.29,y,zr+.062],.017,STEEL,8);
    for(const x of[.52,1.08]){b.box(x,2.088,zr+.047,.045,.165,.092,.004,STRAP);b.box(x,2.006,zr+.045,.055,.022,.10,.004,GRN2)}
    for(const x of[1.40,-1.36])b.tube([[x,2.06,rz(2.06)],[x,2.06,rz(2.06)+.045],[x,2.33,rz(2.33)+.045],[x,2.33,rz(2.33)]],.011,GRN2,6);
    bolts(b,[-1.45,-1.1,-.55,-.3,.3,.55,1.1,1.4].map(x=>[x,2.02,rz(2.02),PI/2]),GRN2,.014,.010);
    // back wall beside the hatches, with the lamp over them
    b.box(TAIL+.022,(ROOF-.03+TOP)/2,(.62+TZ)/2,.044,TOP-ROOF+.03,TZ-.62+.03,.008,GRN);b.box(TAIL-.02,2.20,.86,.07,.10,.13,.010,GRN2);b.box(TAIL-.058,2.20,.86,.008,.055,.09,.003,s>0?AMBER:RED);
    for(const y of[2.04,2.32])across(b,TAIL-.022,y,.615,.66,.020,STEEL,10)});
  b.box(TAIL+.022,TOP-.033,0,.044,.066,1.26,.008,GRN);b.box(TAIL+.022,ROOF-.010,0,.044,.050,1.26,.008,GRN);
  // sloped front face over the cab
  const fz=rz(ROOF),tz=TZ;b.loft([[F[0]-.05,ROOF-.01,-fz],[F[0]-.05,ROOF-.01,fz],[G[0]-.05,TOP,tz],[G[0]-.05,TOP,-tz]],[[F[0],ROOF-.01,-fz],[F[0],ROOF-.01,fz],[G[0],TOP,tz],[G[0],TOP,-tz]],.012,GRN);
  // roof, its coaming, a hatch and a ventilator
  b.box((TAIL+G[0])/2,TOP-.025,0,G[0]-TAIL+.01,.050,TZ*2,.014,GRN);b.box((TAIL+G[0])/2,TOP-.056,0,G[0]-TAIL-.10,.012,TZ*2-.10,.003,LIN);
  for(const z of[-.45,.45])b.box(-.20,TOP+.006,z,1.55,.014,.024,.004,GRN2);
  b.post(1.14,TOP-.008,0,.27,.040,GRN2,28,.010);b.post(1.14,TOP+.028,0,.24,.035,GRN,28,.014);across(b,.87,TOP+.04,-.12,.12,.018,STEEL,8);b.tube([[1.22,TOP+.06,-.08],[1.22,TOP+.10,-.08],[1.22,TOP+.10,.08],[1.22,TOP+.06,.08]],.009,GRN2,6);
  b.post(-1.20,TOP-.006,0,.16,.09,GRN2,24,.012);b.post(-1.20,TOP+.082,0,.20,.030,GRN,24,.012);
  // the two places for stretchers on the roof: a cradle each side with a folded stretcher and rolled blanket strapped in it
  for(const s of[-1,1]){const z=s*.755;b.at(-.20,0,z);for(const x of[-1.05,0,1.05]){for(const d of[-.27,.27]){b.box(x,TOP+.035,d,.05,.08,.035,.006,GRN2);b.box(x,TOP+.105,d*1.14,.06,.075,.022,.005,GRN2)}b.box(x,TOP+.070,0,.05,.022,.62,.005,GRN2)}
    for(const d of[-.29,.29])b.bar([-1.14,TOP+.075,d],[1.14,TOP+.075,d],.015,GRN2,7);
    stretcher(b,CAN2,{h:TOP+.11,legs:false});
    b.at(-.62,TOP+.118,0).lathe([[0,0],[0,.040],[.02,.052],[.55,.050],[.57,.038],[.57,0]],12,s>0?OLV:CANV).pop();for(const x of[-.52,-.17])b.box(x,TOP+.121,0,.040,.112,.60,.004,STRAP);b.pop()}}

function engine(b){ // the engine in the back: deck, sloped sides, lower tail, exhausts, cooling grilles
  const n=(y,x,k=1)=>[x,y,(y===YB?1.37:y===YW?ZW:1.155)*k];
  const S=[n(YB,TAIL),n(YW,TAIL),n(1.93,TAIL)],E=[n(YB,-3.82,.93),n(YW,-3.85,.93),n(1.93,-3.70,.92)],both=P=>[...P,...[...P].reverse().map(([x,y,z])=>[x,y,-z])];
  b.loft(both(S),both(E),.018,GRN);
  run(b,-2.95,TAIL,ring([[.475,.55],[.62,.80],[YB+.02,.80]]),.014,GRN2);
  b.loft([[-2.95,.475,.55],[-2.95,.475,-.55],[-2.95,YB+.01,-1.30],[-2.95,YB+.01,1.30]],[[-3.78,1.10,.98],[-3.78,1.10,-.98],[-3.81,YB+.01,-1.16],[-3.81,YB+.01,1.16]],.016,GRN);
  b.box((TAIL-3.70)/2,1.932,0,.020,.012,2.30,.004,GRN2);
  // deck: two sloped cooling grilles, access hatches, round filler caps
  for(const s of[-1,1]){const x=-3.20,z=s*.50;b.box(x,1.945,z,.72,.040,.78,.010,GRN2);b.box(x,1.968,z,.64,.008,.70,.002,HOLE);for(let i=0;i<9;i++)b.at(x-.27+i*.068,1.975,z,0,0,-.5).box(0,0,0,.050,.009,.70,.003,GRN).pop();b.box(x,1.978,z,.66,.012,.024,.004,GRN2);
    bolts(b,[-.34,.34].flatMap(d=>[-.37,0,.37].map(q=>[x+d,1.962,z+q])));
    b.box(-2.22,1.940,s*.60,.52,.024,.66,.008,PANEL);bolts(b,[-.21,.21].flatMap(d=>[-.28,.28].map(q=>[-2.22+d,1.952,s*.60+q])));b.tube([[-2.38,1.95,s*.60-.08],[-2.38,1.995,s*.60-.08],[-2.38,1.995,s*.60+.08],[-2.38,1.95,s*.60+.08]],.009,GRN2,6)}
  for(const[x,z]of[[-2.72,0],[-2.30,.04]]){b.post(x,1.925,z,.080,.035,GRN2,16,.008);b.post(x,1.955,z,.045,.025,STEEL,12,.006)}
  // the folded tent, strapped across the deck
  b.at(-2.72,2.048,-.90,0,-PI/2,0).lathe([[0,0],[0,.075],[.03,.112],[.45,.108],[.49,.096],[.53,.112],[.90,.116],[1.27,.108],[1.31,.096],[1.35,.112],[1.77,.108],[1.80,.075],[1.80,0]],18,CAN2).pop();
  for(const z of[-.42,.42]){b.at(-2.72,2.048,z-.025,0,-PI/2,0).lathe([[0,.105],[0,.122],[.05,.122],[.05,.105]],18,STRAP).pop();b.box(-2.72,1.944,z,.10,.022,.05,.005,STEEL)}
  for(const z of[-.65,.65])b.box(-2.72,1.950,z,.20,.035,.06,.008,GRN2);
  mirror(b,s=>{
    // exhaust: a muffler in a perforated guard on the shoulder, its pipe turned out at the back
    const y=1.90,z=1.19;b.at(-3.52,y,z).lathe([[0,0],[0,.075],[.04,.105],[.86,.105],[.90,.075],[.90,0]],18,DARK).pop();
    for(const x of[-3.36,-3.07,-2.78])b.at(x,y,z).lathe([[0,.112],[0,.128],[.05,.128],[.05,.112]],18,GRN2).pop();
    for(let i=0;i<5;i++){const a=-.3+i*.55;b.bar([-3.36,y+cos(a)*.128,z+sin(a)*.128],[-2.73,y+cos(a)*.128,z+sin(a)*.128],.008,GRN2,5)}
    b.tube([[-2.66,y,z],[-2.52,y-.01,z-.02],[-2.46,1.92,1.08]],.052,DARK,10,12);b.tube([[-3.50,y,z],[-3.66,y+.01,z],[-3.76,y+.02,z+.06]],.045,DARK,10,12);torus(b,-3.765,y+.021,z+.066,.045,.010,GUNM,0,-.5+PI/2,0,14);b.at(-3.76,y+.02,z+.06,0,PI-.5,0).lathe([[.002,.036],[.002,0]],12,HOLE).pop();
    for(const x of[-3.20,-2.90])b.box(x,1.83,1.17,.07,.09,.07,.008,GRN2);
    // tools strapped to the side, a tow cable and a shovel
    onWall(b,-2.45,1.66,b=>{b.bar([-.62,.06,.030],[.40,.06,.030],.017,WOOD,7);b.box(.53,.06,.030,.27,.19,.022,.014,DARK);for(const x of[-.45,.25])b.box(x,.06,.024,.035,.09,.052,.006,GRN2);
      b.bar([-.55,-.10,.028],[.30,-.10,.028],.015,WOOD,7);b.box(.36,-.085,.030,.13,.14,.034,.010,DARK);for(const x of[-.38,.10])b.box(x,-.10,.022,.032,.075,.048,.005,GRN2)});
    b.tube([[-1.72,1.44,wz(1.44)+.03],[-2.6,1.45,wz(1.45)+.03],[-3.4,1.47,1.40],[-3.68,1.56,1.30]],.016,DARK,7,36);for(const[x,q]of[[-1.72,wz(1.44)+.03],[-3.70,1.30]])torus(b,x,x<-3?1.565:1.44,q,.036,.013,STEEL,0,0,0,12);
    for(const x of[-2.2,-3.0])b.box(x,1.45,wz(1.45)+.012,.04,.06,.05,.006,GRN2);
    for(let x=-1.75;x>-3.5;x-=.21)onWall(b,x,1.83,b=>b.at(0,0,0,0,-PI/2,0).lathe([[0,.013],[.010,.011],[.011,0]],6,GRN2).pop())});
  // back plate: water jet cover, tail lamps, jerry cans, tow eyes
  const bx=y=>-3.85+(y-YW)/(1.93-YW)*.15;
  b.at(-3.79,1.16,0,0,PI,0).lathe([[-.02,0],[-.02,.27],[.02,.27],[.035,.25],[.035,.17],[.055,.15],[.060,0]],30,GRN2).pop();for(let i=0;i<10;i++){const a=i/10*2*PI;b.at(-3.825,1.16+cos(a)*.215,sin(a)*.215,0,PI,0).lathe([[0,.014],[.010,.012],[.011,0]],6,STEEL).pop()}
  mirror(b,s=>{
    b.box(bx(1.55)-.018,1.55,.98,.05,.11,.20,.012,GRN2);b.box(bx(1.55)-.046,1.55,.935,.008,.06,.075,.003,RED);b.box(bx(1.55)-.046,1.55,1.03,.008,.06,.075,.003,s>0?AMBER:DARK);
    b.box(-3.80,1.18,.74,.12,.13,.05,.012,GRN2);torus(b,-3.85,1.12,.74,.048,.014,STEEL,0,0,0,16);
    for(const z of[.34,.56]){b.at(bx(1.62)-.055,1.62,z,0,0,-.256).box(0,0,0,.11,.36,.18,.035,z>.4?GRN2:GRN).box(-.058,0,0,.008,.24,.025,.003,GRN2).box(0,.195,0,.09,.03,.09,.008,GRN2).box(-.056,.06,0,.012,.035,.20,.003,STRAP).pop()}
    b.box(bx(1.43)-.05,1.415,.45,.11,.022,.45,.006,GRN2)})}

function under(b){ // half axles, arms, torsion bars and shock struts
  for(const x of[2.6,1.5,.1,-1.5,-2.8])bolts(b,[-.3,.3].map(z=>[x,.470,z,PI]),STEEL,.02,.012);
  mirror(b,()=>WX.forEach((x,i)=>{
    across(b,x,WR,.50,1.04,.052,DARK,12);across(b,x,WR,.60,.78,.105,GRN2,16);b.at(x,WR,.90,0,-PI/2,0).lathe([[-.07,.052],[-.05,.085],[.05,.085],[.07,.052]],12,RUB).pop();
    for(const d of[-.24,.24]){b.bar([x+d,.60,.62],[x+d*.15,.46,1.02],.028,DARK,8);b.box(x+d,.61,.62,.11,.11,.14,.012,GRN2)}
    b.bar([x+.02,.66,.95],[x-.06,1.12,.82],.030,STEEL,8);b.bar([x+.01,.78,.93],[x-.04,1.02,.86],.046,GRN2,10);
    if(i<2)b.bar([x-.20,.62,.70],[x-.12,.58,1.01],.017,STEEL,8)}));
  for(const x of[1.60,-1.50])b.at(x,.50,0).cyl(-.30,.30,.07,DARK,14).pop();
}

function inside(b){ // two stretchers on racks above the doorways, a bench, the cupboard and washbasin, lamps and drips
  const X=-.20,rack=(z,h,cloth,cover)=>{b.at(X,0,z);stretcher(b,cloth,{h,legs:false});b.bag(.90,h+.055,0,.28,.10,.40,LIN,3,14);
    if(cover){b.box(-.15,h+.030,0,1.45,.060,.52,.028,cover);b.box(.56,h+.052,0,.14,.030,.54,.012,LIN)}b.pop()};
  rack(-.80,1.90,CAN2,OLV);rack(.80,1.90,OLV);
  // the uprights and rails that carry them
  for(const x of[X-1.17,X+1.17])for(const z of[-.54,.54]){b.bar([x,.81,z],[x,TOP-.055,z],.018,STEEL,8);b.post(x,.81,z,.045,.016,STEEL,10,.004);b.post(x,TOP-.075,z,.045,.016,STEEL,10,.004)}
  for(const x of[X-1.17,X+1.17]){for(const[h,o]of[[1.87,-1.04],[1.87,1.04]])b.box(x,h,(o+(o<0?-.54:.54))/2,.035,.035,Math.abs(o)-.54,.005,STEEL)}
  // the bench on the right, in front of and behind the door
  for(const[x0,x1]of[[TAIL+.08,DX0-.06],[DX1+.06,CAB-.10]]){const x=(x0+x1)/2,w=x1-x0;b.box(x,YW+.045,.98,w,.065,.44,.026,OLV);b.at(x,1.60,1.28,-TILT).box(0,0,0,w,.30,.060,.026,OLV).pop();
    for(let q=x0+.20;q<x1;q+=.38)b.box(q,YW+.080,.98,.040,.008,.45,.002,STRAP),b.at(q,1.62,1.245,-TILT).box(0,0,0,.040,.34,.008,.002,STRAP).pop()}
  // front bulkhead: medical cupboard, washbasin with its tap, water tank, extinguisher
  const F=CAB-.035;b.box(F-.11,1.78,-.53,.22,.48,.52,.014,LIN);for(const y of[1.66,1.90]){b.box(F-.224,y,-.53,.006,.21,.47,.002,GRN2);b.box(F-.232,y,-.33,.010,.05,.016,.003,STEEL)}
  b.box(F-.13,1.22,.44,.26,.08,.36,.030,STEEL);b.box(F-.13,1.26,.44,.20,.012,.30,.006,HOLE);b.tube([[F-.02,1.34,.44],[F-.10,1.40,.44],[F-.14,1.34,.44]],.012,STEEL,8,10);b.post(F-.10,1.55,.44,.11,.34,STEEL,18,.030);
  b.post(F-.08,.82,-.52,.070,.44,shade(DARK,1.6),16,.028);b.post(F-.08,1.26,-.52,.022,.07,STEEL,10,.006);
  b.box(F-.006,1.45,0,.012,1.20,.50,.003,HOLE);
  // lamps, a ceiling rail with drip bags, medical bags on the floor
  for(const x of[.62,-.72]){b.box(x,TOP-.068,0,.46,.022,.15,.008,DARK);b.box(x,TOP-.084,0,.42,.014,.11,.006,shade(WHT,1.8))}
  b.bar([-1.30,TOP-.10,-.30],[1.20,TOP-.10,-.30],.010,STEEL,6);for(const x of[-1.25,.05,1.15]){b.bar([x,TOP-.10,-.30],[x,TOP-.058,-.30],.008,STEEL,6);b.box(x,TOP-.065,-.30,.05,.008,.05,.002,STEEL)}
  for(const x of[-.9,.45]){b.box(x,TOP-.21,-.30,.09,.15,.035,.016,shade(WHT,.9));b.tube([[x,TOP-.28,-.30],[x+.02,TOP-.44,-.36],[x+.10,TOP-.52,-.55]],.004,LIN,4,10)}
  b.box(-1.20,.93,.35,.44,.23,.30,.040,OLV);b.box(-1.20,1.055,.35,.20,.025,.05,.010,STRAP);b.box(.95,.92,-.40,.36,.22,.28,.040,CAN2)}

function driver(b){ // what the driver sees: dashboard, wheel, dials, levers, radio, lining
  b.loft([[2.88,1.36,-1.20],[3.06,1.36,-1.20],[3.06,1.36,1.20],[2.88,1.36,1.20]],[[2.88,1.565,-1.18],[3.04,1.605,-1.18],[3.04,1.605,1.18],[2.88,1.565,1.18]],.012,GRN2);
  b.box(2.868,1.50,-.55,.03,.14,.46,.010,GUNM);for(let i=0;i<4;i++){b.at(2.852,1.515,-.72+i*.11,0,PI,0).lathe([[0,.046],[.008,.044],[.009,.036],[.004,.034]],18,STEEL).lathe([[.004,.034],[.004,0]],18,HOLE).pop();b.at(2.843,1.515,-.72+i*.11,[-.7,.4,-.2,.9][i]).box(0,.014,0,.003,.028,.004,.001,WHT).pop()}
  for(let i=0;i<5;i++){b.box(2.862,1.435,-.70+i*.075,.012,.03,.03,.004,i?STEEL:RED)}
  // steering wheel on its column
  b.at(2.74,1.47,-.55,0,0,.95);torus(b,0,0,0,.205,.019,DARK,PI/2,0,0,32);for(let i=0;i<3;i++)b.bar([0,0,0],[.20*cos(i*2.094+1.05),0,.20*sin(i*2.094+1.05)],.012,DARK,6);b.post(0,-.04,0,.045,.07,DARK,14,.008);b.bar([0,-.02,0],[0,-.30,0],.026,GUNM,8);b.pop();
  // commander's side: radio, map light, handles
  b.box(2.84,1.66,.66,.14,.13,.40,.016,GRN);for(let i=0;i<4;i++)b.at(2.765,1.68,.52+i*.09,0,PI,0).lathe([[0,.024],[.02,.022],[.022,0]],10,DARK).pop();b.box(2.766,1.63,.66,.006,.030,.30,.002,HOLE);
  for(const z of[-1.06,-.06,.06,1.06])b.tube([[2.93,1.66,z],[2.90,1.72,z],[2.89,1.84,z]],.010,GRN2,6,8);
  for(const[z,h]of[[-.18,.30],[-.10,.24]]){b.bar([2.62,1.20,z],[2.70,1.20+h,z],.012,STEEL,6);b.at(2.70,1.20+h,z).geo(new THREE.SphereGeometry(.028,10,8),DARK).pop()}
  // seats and lining
  for(const z of[-.55,.55]){b.box(2.28,1.12,z,.42,.10,.44,.035,OLV);b.at(2.08,1.36,z,0,0,.12).box(0,0,0,.09,.52,.42,.035,OLV).pop();b.post(2.28,.80,z,.05,.28,GUNM,10,.008)}
  mirror(b,()=>plate(b,[[CAB+.01,YW+.01],[2.84,YW+.01],[2.84,ROOF-.05],[CAB+.01,ROOF-.05]],(x,y)=>wz(y)-.047,.005,.001,GRN2));
  b.box(2.20,ROOF-.050,0,1.28,.010,2.10,.003,GRN2)}

// ---------- windscreens: hidden in first person, so the view is clear
function glass(){
  const b=new Builder(),[u0,u1,a,c]=WIN;
  onFront(b,b=>{for(const s of[-1,1])b.box(-.022,(u0+u1)/2,s*(a+c)/2,.008,u1-u0,c-a,.002,GLASS)});
  return b.geometry()}

function aerials(){
  const b=new Builder();
  for(const[x,y,z,h]of[[1.66,ROOF,1.02,1.9],[-1.44,TOP,-.95,1.3]]){b.post(x,y-.005,z,.045,.08,DARK,12);b.post(x,y+.07,z,.022,.12,RUB,10);b.tube([[x,y+.17,z],[x-.03,y+.17+h*.5,z],[x-.14,y+.17+h,z]],.007,DARK,5,12)}
  return b.geometry()}

// ---------- doors, drawn shut. s: 1 right, -1 left
function upperDoor(s){ // the upper leaf of a side door: it swings out and forward
  const b=new Builder();b.push(new THREE.Matrix4().makeScale(1,1,s));
  const x0=DX0+.006,x1=DX1-.006,xm=(x0+x1)/2;
  plate(b,[[x0,YW+.008],[x1,YW+.008],[x1,1.854],[x0,1.854]],(x,y)=>wz(y),.040,.010,GRN,.008);
  onWall(b,xm,1.56,b=>{b.at(0,0,.008,0,-PI/2,0).lathe([[0,.090],[.022,.085],[.030,.062],[.030,.028],[.042,.024],[.048,0]],16,GRN2).pop();b.box(-.17,-.06,.030,.11,.025,.035,.006,STEEL)});
  onWall(b,xm,1.75,b=>{b.box(0,0,.018,.22,.12,.036,.012,GRN2);b.box(0,0,.038,.16,.062,.006,.002,GLASS)});
  for(const y of[1.45,1.77])onWall(b,x1-.03,y,b=>b.box(0,0,.016,.07,.06,.022,.006,GRN2));
  plate(b,[[x0+.05,YW+.05],[x1-.05,YW+.05],[x1-.05,1.81],[x0+.05,1.81]],(x,y)=>wz(y)-.034,.008,.001,LIN);
  return b.geometry()}
function lowerDoor(s){ // the lower leaf: it drops down to make a step
  const b=new Builder();b.push(new THREE.Matrix4().makeScale(1,1,s));
  const x0=DX0+.006,x1=DX1-.006,xm=(x0+x1)/2,w=x1-x0;
  b.box(xm,(.79+YW)/2,1.420,w,YW-.79-.004,.040,.010,GRN);
  b.box(xm,1.29,1.443,w-.10,.030,.018,.005,GRN2);for(const x of[x0+.08,x1-.08])b.box(x,1.06,1.441,.030,.42,.012,.004,GRN2);
  for(const y of[.92,1.07,1.22]){b.box(xm,y,1.392,w-.07,.035,.022,.005,STEEL)}
  for(const x of[x0+.07,x1-.07]){b.at(x,.80,1.425).cyl(-.05,.05,.020,STEEL,10).pop()}
  b.tube([[xm-.08,1.17,1.435],[xm-.08,1.17,1.462],[xm+.08,1.17,1.462],[xm+.08,1.17,1.435]],.009,GRN2,6);
  return b.geometry()}
function hatch(s){ // one of the two loading hatches in the back of the raised body
  const b=new Builder();b.push(new THREE.Matrix4().makeScale(1,1,s));
  b.box(TAIL-.022,2.190,.312,.040,.422,.623,.006,GRN);
  b.box(TAIL-.046,2.190,.313,.012,.360,.540,.006,PANEL);b.box(TAIL-.058,2.06,.09,.020,.035,.10,.006,STEEL);
  for(const y of[2.04,2.32])b.box(TAIL-.050,y,.53,.014,.050,.17,.005,GRN2);
  b.box(TAIL+.002,2.190,.313,.012,.350,.530,.004,LIN);
  return b.geometry()}

export function build(){
  const mat=coatMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  const glazing=mk(glass(),'glazing');root.add(mk(hull(),'hull'),mk(aerials(),'aerials'),glazing);
  // a hinged part: its mesh is moved back by the hinge position, so its points are still measured from the ground
  const moving=[],hinged=(name,geo,at,axis,open)=>{const n=new THREE.Group(),m=mk(geo,name+'_mesh');n.name=name;n.position.set(...at);m.position.set(...at.map(v=>-v));n.add(m);root.add(n);
    moving.push({node:n,name,axis,limits:[Math.min(0,open),Math.max(0,open)],moves:{doors:[[0,0],[1,open]]}});return n};
  const L=hypot(1,K),doors={};
  for(const s of[1,-1]){const side=s>0?'right':'left';
    doors['upper'+s]=hinged('door_'+side+'_upper',upperDoor(s),[DX1,YW,s*ZW],[0,1/L,-s*K/L],s*105);
    hinged('door_'+side+'_step',lowerDoor(s),[(DX0+DX1)/2,.80,s*1.425],[1,0,0],s*105);
    doors['back'+s]=hinged('hatch_'+side,hatch(s),[TAIL-.022,2.19,s*.625],[0,1,0],s*105)}
  // eight wheels of one shape; the front two axles steer
  const running=new RunningGear(root,mat,ZC),wg=wheel();WX.forEach((x,i)=>running.wheel(wg,'wheel_'+(i+1),x,WR,WR,i===0?{steer:19}:i===1?{steer:12}:{}));
  // markings: white crosses on green, never red ones, and the vehicle's number
  const put=(d,x,y,z,rx,ry,parent=root)=>{d.rotation.set(rx,ry,0,'YXZ');d.position.set(x,y,z);if(parent!==root)d.position.sub(parent.position);parent.add(d)};
  const rt=atan((RZ-TZ)/(TOP-ROOF)),fa=atan((1.74-1.52)/(TOP-ROOF));
  put(crossPanel(.96,.84,{seed:2}),-.20,TOP+.0015,0,-PI/2,0);
  for(const s of[-1,1]){put(crossPanel(.42,.42,{seed:5+s}),0,2.22,s*(rz(2.22)+.004),-rt,s<0?PI:0);
    put(crossPanel(.30,.30,{seed:9+s}),TAIL-.0535,2.19,s*.31,0,-PI/2,doors['back'+s])}
  put(crossPanel(.36,.36,{seed:12}),1.63+.004,2.21,0,-fa,PI/2);
  const num=(g,w,h)=>{g.fillStyle='#c9c7b8';g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('314',w/2,h/2)};
  for(const s of[-1,1])put(decal(num,.40,.17,256,3+s),1.90,1.66,s*(wz(1.66)+.003),-TILT,s<0?PI:0);
  put(decal(num,.34,.14,256,11),-3.737-.004,1.79,0,-atan(.15/.57),-PI/2);
  // anchors: first-person camera at the driver's seat and where the view looks
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.position.set(2.44,1.80,-.56);muzzle.position.set(4.0,1.80,-.56);root.add(eye,muzzle);
  return{root,sheets:surfacesReady(),eye,muzzle,running,moving,glazing}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
