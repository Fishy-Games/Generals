// HEMTT Supply Truck: Oshkosh M977A4, eight-wheeled cargo truck with its own crane. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,CANVAS} from '../../../core/surface.js';
import {RunningGear} from '../../../core/running.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'hemtt',name:'HEMTT Supply Truck',faction:'usa',kind:'vehicle',
  what:'Supply truck',place:50,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size of the M977A4 in metres, with the mirrors swung in. Its height is 2.997
  size:{hull:10.389,width:2.438,overall:10.389},
  contact:[4.7,1.15],           // half length and half width of the shaded ground patch underneath
  shelter:[1.14,1.36],          // running gear inside this half width and below this height is kept dark
  view:{close:8.9,look:1.55,soft:1.6,doors:[
    ['Loaded',{},[.72,-.95,.10,0,0,0],0,0,'Loaded'],
    ['Empty, sides down',{doors:1},[.72,-.85,.32,0,0,0],0,0,'Empty'],
    ['From behind, steering',{},[.74,3.75,.12,0,0,0],.9,0,'Loaded'],
    ['Empty, from above',{},[.66,2.6,.72,0,0,0],0,0,'Empty']]},
  sources:['https://armyrecognition.com/hemtt_a4_trucks_variants_oshkosh_defense_uk/m977_a4_hemtt_oshkosh_military_cargo_truck_data_sheet_description_information_intelligence_uk.html','https://man.fas.org/dod-101/sys/land/hmett.htm','https://www.inetres.com/gp/military/cv/eng/M977.html','https://docs.bartonccc.edu/infoserv/Tanner/Laptop%20Files/ALPC/3.%20Student%20Folder/ATTLA%20Certifications/2008.07.22%20Rev%203%20HEMTT%20A4%20series.pdf'],
  known:[
    'Sources disagree a little on the length of the M977A4: 10.389 m (used here) or 410 inches, which is 10.41 m. The older M977 is 401 inches',
    'The mirrors are drawn swung in, 2.5 m across. Swung out they make the truck about 3.6 m wide, wider than the lane at the supply points',
    'The middles of the axle pairs are 5.33 m apart (published, for the older M977). The space between the two axles of a pair, how far the ends reach past the wheels, and the cab\'s shape are our own estimates',
    'Which side the spare wheel, exhaust and tanks are on, and how the crane folds, are simplified and not checked against a drawing',
    'The crane is folded and does not move',
    'The bed has three drop sides on each side. The real number and size of the panels were not found',
    'The cab has seats, dashboard and steering wheel, but no crew. Only the driver\'s door opens, and the steering wheel does not turn',
    'Windows look dark from outside. The game hides the glass in the first-person view',
    'The load comes and goes all at once',
    'Wheels and suspension do not rise and fall over bumps yet']
};
const {main:TAN,dark:TAN2,panel:PANEL}=PAINT.usa,CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),BAG=on(MAT.olive,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const {shade,mix}=K,AMBER=shade(BRASS,1.5),BLACK=shade(DARK,.7),INSIDE={...shade(TAN2,.55),p:0};
const {PI,cos,sin}=Math,V=(x,y,z)=>new THREE.Vector3(x,y,z),bolts=(b,l,m=TAN2,r=.016,h=.012)=>rawBolts(b,l,m,r,h);
const mirror=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};
const torus=(b,x,y,z,r,t,mat,rx=0,ry=0,rz=0,n=16)=>b.at(x,y,z,rx,ry,rz).geo(new THREE.TorusGeometry(r,t,6,n),mat).pop();
const nut=(b,x,y,z,r,h,mat,n=6)=>b.at(x,y,z).lathe([[0,r],[h,r],[h,0]],n,mat).pop();
const across=(b,x,y,z0,z1,r,mat,n=16,e=.006)=>b.at(x,y,z0,0,-PI/2,0).cyl(0,z1-z0,r,mat,n,e).pop();
const span=(b,x0,x1,y0,y1,z0,z1,e,m)=>b.box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,e,m); // box from edge to edge
const handle=(b,p,q,o,r=.010,m=TAN2)=>b.tube([p,p.map((v,i)=>v+o[i]),q.map((v,i)=>v+o[i]),q],r,m,6);

// ---------- wheels: 16.00 R20
const WX=[3.225,1.70,-2.11,-3.635],WR=.673,ZC=.975,STEER=[23,16];
function wheel(){
  const b=new Builder();b.at(0,WR,ZC,0,-PI/2,0); // +x now points outward
  b.lathe([[-.135,.30],[-.190,.37],[-.212,.48],[-.204,.57],[-.170,.632],[.170,.632],[.204,.57],[.212,.48],[.190,.37],[.135,.30]],48,RUB);
  for(const[x,r]of[[.2115,.50],[.196,.40]])b.lathe([[x-.004,r-.012],[x+.004,r],[x-.004,r+.012]],40,RUB);
  // open cross-country tread: two rows of big slanted blocks that wrap over the shoulder
  const N=22,st=2*PI/N,at=(x,r,a)=>[x,r*cos(a),r*sin(a)];
  for(let i=0;i<N;i++)for(const s of[1,-1]){const a=(i+(s>0?0:.5))*st,w=st*.29,k=s*.05,o=R=>[at(-s*.020,R,a-w-k),at(-s*.020,R,a+w-k),at(s*(R>.65?.186:.206),R-(R>.65?.014:.04),a+w+k),at(s*(R>.65?.186:.206),R-(R>.65?.014:.04),a-w+k)];
    b.loft(o(.618),o(WR),.009,RUB);b.at(s*.200,0,0,a+k,0,0).box(0,.575,0,.030,.075,.085,.008,RUB).pop()}
  // rim, dished centre, hub
  b.lathe([[.135,.305],[.176,.322],[.190,.308],[.180,.270],[.110,.262],[.060,.215],[.066,.180],[.128,.168],[.150,.150],[.154,.095],[.200,.085],[.212,.070],[.212,0]],40,TAN2,[TAN2,TAN2,TAN]);
  for(let i=0;i<20;i++){const a=i/20*2*PI;nut(b,.184,cos(a)*.290,sin(a)*.290,.010,.010,STEEL)}
  for(let i=0;i<10;i++){const a=(i+.5)/10*2*PI;nut(b,.060,cos(a)*.205,sin(a)*.205,.018,.040,STEEL)}
  for(let i=0;i<8;i++){const a=i/8*2*PI;nut(b,.151,cos(a)*.125,sin(a)*.125,.013,.012,STEEL)}nut(b,.210,0,0,.024,.014,DARK,8);
  for(let i=0;i<5;i++){const a=(i+.25)/5*2*PI;b.at(0,0,0,a,0,0).box(.092,.242,0,.012,.030,.085,.003,HOLE).pop()}
  b.bar([.186,.255,.03],[.205,.31,.05],.008,DARK,5);
  b.lathe([[-.20,0],[-.20,.11],[-.14,.13],[-.14,.20],[-.06,.21],[-.055,.27],[-.135,.302]],32,DARK);
  b.pop();return b.geometry()}

// ---------- frame, axles, bumpers and everything that hangs under the truck
function chassis(){const b=new Builder();
  mirror(b,()=>{ // frame rails with flanges and bolt rows
    span(b,-5.02,4.95,.88,1.15,.405,.420,.004,TAN2);for(const y of[.885,1.145])span(b,-5.02,4.95,y-.010,y+.010,.405,.49,.004,TAN2);
    const L=[];for(let x=-4.8;x<4.8;x+=.34)L.push([x,1.08,.42,PI/2],[x,.95,.42,PI/2]);bolts(b,L,STEEL,.014,.010)});
  for(const x of[4.75,2.46,.7,-.55,-1.35,-2.87,-4.45,-4.98])b.box(x,1.015,0,.12,.20,.82,.01,TAN2);
  WX.forEach((x,i)=>{ // axles with their differentials, springs and shock absorbers
    across(b,x,WR,-.80,.80,.075,TAN2,16);b.at(x,WR,0).lathe([[-.26,0],[-.25,.10],[-.16,.19],[0,.215],[.13,.18],[.20,.10],[.27,.085],[.27,0]],22,TAN2).pop();
    mirror(b,()=>{b.at(x,WR,.70,0,-PI/2,0).lathe([[0,.075],[.03,.17],[.075,.19],[.10,.19],[.10,0]],20,DARK).pop();
      for(let k=0;k<4;k++)b.tube([[x-.56+k*.11,.875-k*.022,.55],[x,.795-k*.022,.55],[x+.56-k*.11,.875-k*.022,.55]],.014,DARK,4,8);b.box(x,.79,.55,.18,.05,.13,.01,TAN2);
      for(const s of[-1,1])b.box(x+s*.57,.90,.505,.08,.12,.09,.012,TAN2);b.bar([x+.20,.68,.60],[x+.34,1.10,.47],.036,TAN2,10);b.bar([x+.27,.89,.535],[x+.36,1.16,.46],.045,DARK,10);
      if(i<2)across(b,x-.20,WR-.07,0,.74,.022,STEEL,8)})});
  for(const[a,c]of[[2.95,1.97],[1.45,-1.84],[-2.38,-3.36]])b.bar([a,.72,0],[c,.72,0],.055,STEEL,12);
  span(b,.15,.85,.62,1.02,-.24,.24,.04,TAN2);b.at(.86,.80,0).cyl(0,.14,.13,DARK,16).pop();                  // transfer case
  span(b,1.9,3.15,.60,.90,-.22,.22,.05,DARK);
  // front bumper: a deep bent plate with openings, tow eyes, a winch opening and lights
  const bp=(y,k=0)=>[[4.98,y,-1.215+k],[5.10,y,-1.215+k],[5.186,y,-1.02+k],[5.186,y,1.02-k],[5.10,y,1.215-k],[4.98,y,1.215-k]];b.loft(bp(.66,.06),bp(1.03),.014,TAN);
  span(b,4.78,4.99,.76,.99,-.55,.55,.01,TAN2);b.box(5.03,1.040,0,.23,.018,2.16,.004,TAN2);for(let i=0;i<13;i++)b.box(5.05,1.052,-.96+i*.16,.17,.010,.05,.003,TAN2);
  b.box(5.187,.845,0,.008,.20,.62,.003,HOLE);for(const s of[-1,1])b.at(5.186,.845,s*.27,0,0,0).post(0,-.09,0,.026,.18,STEEL,10,.004).pop();for(const y of[.765,.925])b.at(5.182,y,0,0,-PI/2,0).cyl(-.25,.25,.018,STEEL,10).pop();
  mirror(b,s=>{b.box(5.10,.80,.66,.17,.20,.06,.014,TAN2);b.tube([[5.15,.83,.585],[5.182,.76,.578],[5.185,.70,.61],[5.186,.69,.66],[5.185,.70,.71],[5.182,.76,.742],[5.15,.83,.735]],.019,STEEL,8,20);across(b,5.15,.83,.565,.755,.021,STEEL,10);
    b.box(5.182,.93,.88,.018,.075,.17,.006,DARK);b.box(5.190,.93,.88,.006,.05,.13,.002,s>0?WHT:AMBER);bolts(b,[[5.186,.98,.47,0,-PI/2],[5.186,.71,.47,0,-PI/2],[5.186,.98,.77,0,-PI/2],[5.186,.71,.90,0,-PI/2]],TAN2,.018,.008);
    // boarding steps under the door
    for(const x of[4.02,4.62])b.bar([x,1.03,1.10],[x,.50,1.16],.016,TAN2,8);for(const y of[.51,.78]){span(b,4.00,4.64,y-.012,y+.012,1.02,1.20,.004,TAN2);for(let i=0;i<9;i++)b.box(4.05+i*.068,y+.014,1.11,.020,.008,.15,.002,STEEL)}
    // mud flaps behind each pair of wheels, on their brackets
    for(const x of[.955,-4.395]){span(b,x-.01,x+.01,.40,1.30,.76,1.19,.004,RUB);span(b,x-.018,x+.018,1.28,1.33,.42,1.19,.005,TAN2);for(const z of[.85,.98,1.10])nut(b,x+.015,1.24,z,.014,.012,STEEL)}});
  // left: fuel tank with straps, filler and step. right: battery box, tool boxes, air tanks
  b.push(new THREE.Matrix4().makeScale(1,1,-1));{const s=x=>[[x,.64,.56],[x,.60,.64],[x,.60,1.08],[x,.68,1.18],[x,1.28,1.18],[x,1.36,1.10],[x,1.36,.60],[x,1.32,.56]];b.loft(s(-1.18),s(.12),.02,TAN);for(const x of[-.92,-.18]){const q=x=>s(x).map(([a,y,z])=>[a,.98+(y-.98)*1.022,.87+(z-.87)*1.028]);b.loft(q(x),q(x+.07),.006,TAN2)}
    b.at(-.55,1.30,1.13,-.8).post(0,0,0,.062,.075,DARK,18,.008).pop();for(let i=0;i<8;i++)b.box(-.74+i*.05,1.366,.86,.014,.012,.34,.003,TAN2);
    span(b,.22,.86,.74,1.34,.52,1.17,.016,TAN);span(b,.26,.82,.79,1.29,1.165,1.182,.006,TAN2);for(const x of[.36,.72])b.box(x,1.24,1.186,.045,.09,.016,.004,DARK);handle(b,[.47,1.02,1.18],[.61,1.02,1.18],[0,0,.025],.008,STEEL)}b.pop();
  for(const[y,z]of[[1.20,.72],[.92,.72]]){b.at(-1.20,y,z).lathe([[0,0],[.01,.07],[.05,.12],[.09,.128],[.85,.128],[.89,.12],[.93,.07],[.94,0]],22,TAN2).pop();for(const x of[-1.02,-.45])b.at(x,y,z).lathe([[0,.129],[0,.134],[.035,.134],[.035,.129]],22,DARK).pop()}
  span(b,-1.20,-.26,.66,1.36,.90,1.17,.016,TAN);for(const x of[-.965,-.495]){span(b,x-.215,x+.215,.71,1.31,1.165,1.182,.006,TAN2);b.box(x,1.255,1.188,.05,.08,.014,.004,DARK);bolts(b,[-.17,.17].map(u=>[x+u,.76,1.182,PI/2]),TAN2,.013,.008)}
  span(b,-.18,.86,.70,1.02,.52,1.17,.016,TAN);span(b,-.18,.86,1.04,1.34,.52,1.17,.016,TAN);for(const y of[.86,1.19]){span(b,-.13,.81,y-.12,y+.12,1.165,1.180,.005,TAN2);handle(b,[.27,y,1.178],[.41,y,1.178],[0,0,.025],.008,STEEL);for(const x of[0,.68])b.box(x,y+.09,1.186,.045,.07,.014,.004,DARK)}
  for(const x of[-.7,.34])for(const s of[-1,1])b.box(x,1.03,s*.47,.10,.18,.12,.01,TAN2);
  // rear beam: lights, tow hook, shackles
  span(b,-5.185,-5.05,.78,1.04,-1.20,1.20,.016,TAN);b.box(-5.02,.90,0,.10,.26,.86,.01,TAN2);b.at(-5.185,.91,0,0,PI,0);b.box(.004,0,0,.018,.20,.22,.005,TAN2);b.pop();torus(b,-5.13,.80,0,.055,.022,STEEL,PI/2);
  mirror(b,s=>{b.box(-5.181,.91,.99,.020,.12,.30,.006,DARK);b.box(-5.190,.91,1.07,.008,.085,.10,.003,RED);b.box(-5.190,.91,.94,.008,.085,.10,.003,s>0?RED:AMBER);b.tube([[-5.12,.80,.53],[-5.145,.73,.525],[-5.15,.68,.555],[-5.15,.665,.60],[-5.15,.68,.645],[-5.145,.73,.675],[-5.12,.80,.67]],.018,STEEL,8,18);bolts(b,[[-5.185,.99,.36,0,PI/2],[-5.185,.83,.36,0,PI/2],[-5.185,.99,.76,0,PI/2],[-5.185,.83,.76,0,PI/2]],TAN2,.018,.008)});
  return b.geometry()}

// ---------- cab: flat faces with real thickness and openings for the windows
const BOT=1.08,BELT=1.98,TOP=2.875,BACK=3.30,ARCH=1.47,DX=3.95,CW=1.172,RW=1.140,CC=.985;
const xf=y=>y<BELT?4.985-(BELT-y)*.10:4.985-(y-BELT)*.225,wz=y=>y<BELT?CW:CW-(y-BELT)/(TOP-BELT)*(CW-RW),cz=y=>wz(y)-(CW-CC),xs=y=>xf(y)-.15; // front face, side, corner
const quad=(A,B,C,D,out)=>{const a=V(...A),e=V(...B),c=V(...C),d=V(...D),n=e.clone().sub(a).cross(d.clone().sub(a)).normalize();if(n.dot(V(...out))<0)n.negate();
  return(u,v,o=0)=>a.clone().lerp(e,u).lerp(d.clone().lerp(c,u),v).addScaledVector(n,o).toArray()};
const patch=(b,P,u0,u1,v0,v1,o0,o1,e,m)=>{const q=o=>[P(u0,v0,o),P(u1,v0,o),P(u1,v1,o),P(u0,v1,o)];return b.loft(q(o0),q(o1),e,m)};
const FT=quad([xf(BELT),BELT,cz(BELT)],[xf(BELT),BELT,-cz(BELT)],[xf(TOP),TOP,-cz(TOP)],[xf(TOP),TOP,cz(TOP)],[1,0,0]),       // windscreen wall, right to left
  FB=quad([xf(BOT),BOT,CC],[xf(BOT),BOT,-CC],[xf(BELT),BELT,-CC],[xf(BELT),BELT,CC],[1,0,0]),
  DT=quad([DX,BELT,CW],[xs(BELT),BELT,CW],[xs(TOP),TOP,RW],[DX,TOP,RW],[0,0,1]),DB=quad([DX,BOT,CW],[xs(BOT),BOT,CW],[xs(BELT),BELT,CW],[DX,BELT,CW],[0,0,1]);
const PANE=[[.045,.488,.10,.865],[.512,.955,.10,.865]],SIDE=[.10,.875,.055,.80],T=.045; // window openings
const ring=(b,P,[u0,u1,v0,v1],w,h,e,o0,o1,m)=>{patch(b,P,u0-w,u1+w,v0-h,v0,o0,o1,e,m);patch(b,P,u0-w,u1+w,v1,v1+h,o0,o1,e,m);patch(b,P,u0-w,u0,v0,v1,o0,o1,e,m);patch(b,P,u1,u1+w,v0,v1,o0,o1,e,m)};
// what is on a door: its raised skin, hinges and latch. They swing with the driver's door
function skin(b){
  patch(b,DB,.058,.942,.048,.972,0,.012,.006,TAN);patch(b,DB,.16,.84,.12,.42,.012,.020,.005,TAN);
  for(const v of[.16,.80]){const p=DB(.965,v,.012);b.box(p[0],p[1],p[2],.085,.11,.018,.005,TAN2);b.post(p[0]+.008,p[1]-.06,p[2]+.012,.012,.12,STEEL,8,.003)}
  {const p=DB(.13,.80,.014);b.box(...p,.15,.055,.010,.004,DARK);b.box(p[0]+.01,p[1],p[2]+.018,.11,.022,.014,.004,STEEL)}}
// open: the driver's door is left out, for door() to hang there
function cab(open){const b=new Builder();
  // front
  const[a,c]=PANE;patch(b,FT,0,1,0,a[2],-T,0,.004,TAN);patch(b,FT,0,1,a[3],1,-T,0,.004,TAN);for(const[u0,u1]of[[0,a[0]],[a[1],c[0]],[c[1],1]])patch(b,FT,u0,u1,a[2],a[3],-T,0,.003,TAN);
  for(const p of PANE){ring(b,FT,p,.010,.022,.004,0,.012,BLACK);}
  patch(b,FB,0,1,0,1,-T,0,.012,TAN);patch(b,FB,.02,.98,.945,.985,0,.018,.006,TAN2);
  // the plate under the windscreen: access panels, grab bars, small grille, badge-free
  patch(b,FB,.27,.73,.44,.86,0,.016,.006,TAN);for(const u of[.30,.5,.70])for(const v of[.49,.81]){const p=FB(u,v,.016);bolts(b,[[...p,0,-PI/2]],TAN2,.015,.009)}
  patch(b,FB,.29,.71,.06,.36,0,.010,.004,TAN2);patch(b,FB,.305,.695,.085,.335,.010,.014,.002,HOLE);for(let i=0;i<6;i++){const v=.105+i*.042;patch(b,FB,.305,.695,v,v+.016,.012,.030,.003,TAN2)}for(const u of[.40,.5,.60])patch(b,FB,u-.006,u+.006,.08,.34,.014,.034,.003,TAN2);
  for(const s of[0,1]){const u=q=>s?1-q:q,h=(q,v)=>FB(u(q),v,0);
    patch(b,FB,Math.min(u(.035),u(.235)),Math.max(u(.035),u(.235)),.08,.42,0,.014,.005,TAN2);
    for(const[q,v,r]of[[.095,.25,.082],[.185,.25,.062]]){const p=h(q,v);b.at(...p,0,0,-.10).lathe([[.0,r+.018],[.030,r+.016],[.038,r+.004],[.026,r]],24,DARK).lathe([[.026,r],[.040,r*.6],[.046,0]],24,WHT).pop()}
    patch(b,FB,Math.min(u(.05),u(.12)),Math.max(u(.05),u(.12)),.48,.56,0,.022,.005,DARK);patch(b,FB,Math.min(u(.056),u(.114)),Math.max(u(.056),u(.114)),.492,.548,.022,.027,.002,AMBER);
    handle(b,h(.08,.64),h(.08,.90),[.055,.006,0],.012);handle(b,h(.17,.90),h(.25,.90),[.05,.006,0],.012)}
  // wipers
  for(const u of[.455,.925]){const p=FT(u,.045,.016);b.post(p[0]-.008,p[1]-.02,p[2],.020,.05,DARK,10,.004);b.bar(p,FT(u-.20,.10,.030),.007,BLACK,6);patch(b,FT,u-.38,u-.06,.108,.124,.014,.030,.002,BLACK)} // parked along the bottom of the glass
  mirror(b,s=>{
    // corner posts
    for(const[y0,y1]of[[BOT,BELT],[BELT,TOP]]){const P=quad([xs(y0),y0,wz(y0)],[xf(y0),y0,cz(y0)],[xf(y1),y1,cz(y1)],[xs(y1),y1,wz(y1)],[1,0,1]);patch(b,P,0,1,0,1,-T,0,.003,TAN)}
    // door: raised skin with a gap round it, hinges, handle, window
    if(!(open&&s<0)){const[u0,u1,v0,v1]=SIDE;patch(b,DT,0,1,0,v0,-T,0,.003,TAN);patch(b,DT,0,1,v1,1,-T,0,.003,TAN);patch(b,DT,0,u0,v0,v1,-T,0,.003,TAN);patch(b,DT,u1,1,v0,v1,-T,0,.003,TAN);ring(b,DT,SIDE,.014,.018,.003,0,.010,BLACK);
      patch(b,DB,0,1,0,1,-T,0,.003,TAN);patch(b,DB,.045,.955,.035,.985,-.004,.004,.002,HOLE);skin(b)}
    else{patch(b,DT,0,1,.90,1,-T,0,.003,TAN);patch(b,DB,.045,.955,0,.035,-T,0,.003,TAN);for(const[u0,u1]of[[0,.045],[.955,1]]){patch(b,DT,u0,u1,0,.90,-T,0,.003,TAN);patch(b,DB,u0,u1,0,1,-T,0,.003,TAN)}}   // what the door shuts into
    handle(b,DT(.045,.05,0),DT(.045,.75,0),[0,0,.045],.011);
    // wall behind the door, over the wheel, with the arch below
    const R=quad([BACK,ARCH,CW],[DX,ARCH,CW],[DX,BELT,CW],[BACK,BELT,CW],[0,0,1]),U=quad([BACK,BELT,CW],[DX,BELT,CW],[DX,TOP,RW],[BACK,TOP,RW],[0,0,1]);patch(b,R,0,1,0,1,-T,0,.003,TAN);patch(b,U,0,1,0,1,-T,0,.003,TAN);
    patch(b,U,.12,.88,.10,.86,0,.014,.007,TAN);bolts(b,[.18,.82].flatMap(u=>[.16,.48,.80].map(v=>[...U(u,v,.014),PI/2])),TAN2,.015,.009);
    for(let i=0;i<5;i++)patch(b,R,.18,.82,.22+i*.12,.27+i*.12,0,.018,.004,TAN2);
    span(b,DX-.01,DX+.02,BOT,ARCH+.03,.52,CW,.004,TAN2);
    span(b,2.42,BACK+.02,1.395,1.425,.56,1.205,.005,TAN2);span(b,2.42,BACK-.02,1.36,1.425,1.185,1.21,.004,RUB);
    span(b,BACK-.02,DX,1.445,1.47,.42,1.195,.005,TAN2);span(b,BACK-.02,DX,1.40,1.47,1.178,1.20,.004,RUB);
    // mirrors, swung in in front of the corners
    const M=[[xs(2.62)+.02,2.62,1.13],[xs(2.10)+.03,2.10,1.155]];b.tube([M[0],[5.02,2.66,1.14],[5.045,2.60,1.14],[5.045,2.12,1.14],[5.02,2.06,1.145],M[1]],.012,DARK,7,26);
    span(b,5.005,5.065,2.27,2.60,1.035,1.245,.022,TAN2);span(b,5.000,5.008,2.29,2.58,1.055,1.228,.002,GLASS);span(b,5.005,5.060,2.10,2.24,1.055,1.235,.018,TAN2);span(b,5.000,5.008,2.115,2.225,1.07,1.22,.002,GLASS)});
  // back wall, floor, roof
  span(b,BACK-.005,BACK+.04,ARCH-.02,TOP,-RW,RW,.006,TAN);for(const z of[-.72,0,.72])span(b,BACK-.03,BACK,1.52,TOP-.08,z-.04,z+.04,.008,TAN2);
  const rf=(y,k)=>[[BACK-.03+k,y,-RW-.012+k],[xs(TOP)+.02-k,y,-RW-.012+k],[xf(TOP)+.045-k,y,-cz(TOP)-.01+k],[xf(TOP)+.045-k,y,cz(TOP)+.01-k],[xs(TOP)+.02-k,y,RW+.012-k],[BACK-.03+k,y,RW+.012-k]];b.loft(rf(TOP-.005,0),rf(TOP+.045,.025),.012,TAN);
  for(const z of[-.55,0,.55])span(b,3.45,4.55,TOP+.04,TOP+.056,z-.02,z+.02,.005,TAN2);
  const R=TOP+.045;b.post(3.92,R-.01,.42,.37,.045,TAN2,36,.010);b.post(3.92,R+.03,.42,.31,.040,TAN,32,.014);bolts(b,[...Array(12).keys()].map(i=>[3.92+cos(i/6*PI)*.34,R+.034,.42+sin(i/6*PI)*.34]),STEEL,.012,.010);handle(b,[3.92,R+.065,.32],[3.92,R+.065,.52],[0,.004,0],.009);
  for(const z of[-.92,-.13,0,.13,.92]){b.box(4.70,R+.012,z,.07,.035,.085,.008,DARK);b.box(4.738,R+.012,z,.006,.022,.06,.002,AMBER)}
  mirror(b,()=>handle(b,[3.45,R,.98],[4.45,R,.98],[0,.032,0],.012));
  for(const[z,h]of[[-.98,1.55],[.98,1.15]]){b.box(BACK-.05,TOP-.16,z,.07,.10,.10,.01,DARK);b.post(BACK-.06,TOP-.12,z,.024,.16,RUB,10);b.tube([[BACK-.06,TOP+.03,z],[BACK-.09,TOP+h*.5,z],[BACK-.17,TOP+h,z]],.006,DARK,5,10)}
  return b.geometry()}
const sidePane=b=>patch(b,DT,SIDE[0]-.004,SIDE[1]+.004,SIDE[2]-.004,SIDE[3]+.004,-.026,-.018,.002,GLASS);
function glass(open){const b=new Builder();for(const p of PANE)patch(b,FT,p[0]-.004,p[1]+.004,p[2]-.004,p[3]+.004,-.026,-.018,.002,GLASS);mirror(b,s=>{if(!(open&&s<0))sidePane(b)});return b.geometry()}
// ---------- the driver's door, on the left, and its window. It hangs on hinges at its front edge
const HINGE=[4.80,-1.19];
function door(){const b=new Builder(),[u0,u1,v0,v1]=SIDE;b.push(new THREE.Matrix4().makeScale(1,1,-1));
  patch(b,DT,.045,.955,0,v0,-T,0,.003,TAN);patch(b,DT,.045,.955,v1,.90,-T,0,.003,TAN);patch(b,DT,.045,u0,v0,v1,-T,0,.003,TAN);patch(b,DT,u1,.955,v0,v1,-T,0,.003,TAN);ring(b,DT,SIDE,.014,.018,.003,0,.010,BLACK);
  patch(b,DB,.045,.955,.035,1,-T,0,.003,TAN);skin(b);patch(b,DB,.06,.94,.55,.98,-T-.018,-T+.002,.006,INSIDE);patch(b,DT,.06,.94,.86,.89,-T-.016,-T+.002,.005,INSIDE);
  b.pop();return b.geometry()}
function doorGlass(){const b=new Builder();b.push(new THREE.Matrix4().makeScale(1,1,-1));sidePane(b);b.pop();return b.geometry()}
const SEAT=-.56;
function inside(open){const b=new Builder(),D=BLACK;
  span(b,DX,4.70,BOT-.01,BOT+.03,-1.12,1.12,.004,D);span(b,4.69,4.85,BOT-.01,BOT+.03,-.95,.95,.004,D);span(b,BACK+.03,DX+.02,ARCH-.0,ARCH+.03,-1.12,1.12,.004,D);span(b,DX-.01,DX+.02,BOT,ARCH+.03,-1.12,1.12,.004,D);
  span(b,3.42,4.66,1.10,1.72,-.20,.20,.05,DARK);                                                         // tunnel between the seats
  // dashboard with a hood over the dials
  b.prism([[4.78,1.50],[4.62,1.50],[4.50,1.74],[4.50,1.92],[4.60,2.005],[4.78,2.02]],-1.10,1.10,.02,D);span(b,4.76,4.92,1.96,2.02,-.96,.96,.004,D);
  b.loft([[4.62,1.99,SEAT-.27],[4.62,1.99,SEAT+.27],[4.80,2.0,SEAT+.27],[4.80,2.0,SEAT-.27]],[[4.52,2.065,SEAT-.22],[4.52,2.065,SEAT+.22],[4.80,2.045,SEAT+.22],[4.80,2.045,SEAT-.22]],.012,DARK);
  b.at(4.495,1.90,SEAT,0,PI,0);for(const[y,z,r]of[[.075,-.12,.052],[.075,.12,.052],[.085,0,.036],[-.03,-.17,.030],[-.03,.17,.030]])b.at(-.022,y,z).lathe([[0,r+.008],[.012,r+.008],[.014,r]],18,STEEL).lathe([[.010,r],[.010,0]],18,shade(WHT,.16)).pop();b.pop();
  for(let i=0;i<8;i++)b.box(4.492,1.86,-.20+i*.055,.012,.035,.024,.003,i%3?STEEL:AMBER);b.box(4.60,2.11,.16,.10,.17,.27,.016,DARK);b.box(4.545,2.11,.16,.008,.13,.22,.002,shade(GLASS,1.4)); // radio and map screen
  b.box(4.49,1.80,.70,.014,.17,.42,.006,DARK);b.tube([[4.52,1.98,.42],[4.44,2.02,.42],[4.44,2.02,.98],[4.52,1.98,.98]],.013,STEEL,7);
  // steering wheel
  b.bar([4.60,1.78,SEAT],[4.36,2.03,SEAT],.034,D,10);b.at(4.33,2.045,SEAT,0,0,.55);b.geo(new THREE.TorusGeometry(.225,.017,8,40).rotateY(PI/2),RUB);b.at(-.028,0,0).cyl(0,.045,.058,DARK,20,.012).pop();for(const a of[PI/2,PI*1.17,PI*1.83])b.bar([0,0,0],[0,sin(a)*.22,cos(a)*.22],.013,DARK,7);b.pop();
  b.bar([4.41,1.97,SEAT+.05],[4.37,2.02,SEAT+.24],.008,STEEL,5);
  for(const z of[SEAT,.56]){span(b,3.62,4.12,1.52,1.70,z-.25,z+.25,.05,CAN2);b.at(3.60,1.68,z,0,0,.14).box(0,.33,0,.13,.70,.50,.05,CAN2).pop();span(b,3.70,4.05,1.11,1.54,z-.17,z+.17,.02,D)}
  // lining so that the driver doesn't look at bare paint
  mirror(b,s=>{if(!(open&&s<0)){patch(b,DB,.02,.98,.55,.98,-T-.018,-T+.002,.006,INSIDE);patch(b,DT,.02,.98,.86,.98,-T-.016,-T+.002,.005,INSIDE)}for(const[y0,y1]of[[1.50,BELT],[BELT,TOP]])patch(b,quad([xs(y0),y0,wz(y0)],[xf(y0),y0,cz(y0)],[xf(y1),y1,cz(y1)],[xs(y1),y1,wz(y1)],[1,0,1]),.12,.88,.01,.99,-T-.014,-T+.002,.004,INSIDE)});b.box(3.98,TOP-.022,0,1.30,.03,2.2,.006,INSIDE);patch(b,FT,.02,.98,.90,.985,-T-.02,-T+.002,.006,INSIDE);
  for(const z of[SEAT,.56])b.box(4.555,TOP-.14,z,.012,.13,.42,.005,D);
  return b.geometry()}

// ---------- between cab and bed: engine housing, radiator, exhaust, air filter, spare wheel carrier
const SX=1.70,SY=2.135,SZ=.86; // middle of the spare
function engine(){const b=new Builder(),X0=1.02,X1=3.18;
  mirror(b,()=>{span(b,X0,2.42,1.395,1.425,.55,1.205,.005,TAN2);span(b,X0,2.42,1.36,1.425,1.185,1.21,.004,RUB)});                     // wings over the second axle
  span(b,1.10,3.16,1.12,1.52,-.56,.56,.02,TAN2);
  span(b,1.12,3.10,1.50,2.02,-.60,.52,.022,TAN);span(b,1.16,3.06,2.02,2.045,-.56,.48,.008,TAN2);bolts(b,[1.24,1.74,2.10,2.60,2.98].flatMap(x=>[-.50,.42].map(z=>[x,2.045,z])));for(const x of[1.92])span(b,x-.012,x+.012,2.04,2.052,-.55,.47,.003,TAN);
  for(const z of[-.30,.22])handle(b,[2.30,2.045,z-.09],[2.30,2.045,z+.09],[0,.045,0],.010);
  // right wall: louvres. left: the big radiator with its fan behind the slats
  K.onWall(b,'right',2.80,1.76,.522,b=>K.louvre(b,.44,.36,TAN2,TAN2,7));
  span(b,1.30,2.76,1.47,2.62,-1.10,-.62,.022,TAN);K.onWall(b,'left',2.03,2.04,-1.103,b=>{K.frame(b,-.62,.62,-.47,.47,TAN2,{w:.05,d:.05,sill:false});b.box(0,0,.002,1.24,.94,.006,.001,HOLE);for(let i=0;i<17;i++)b.at(0,-.44+i*.055,.024,.6,0,0).box(0,0,0,1.24,.010,.046,.002,DARK).pop();for(const x of[-.31,0,.31])b.box(x,0,.045,.025,.94,.012,.003,TAN2)});
  span(b,1.34,2.72,2.62,2.645,-1.06,-.66,.008,TAN2);b.post(2.45,2.64,-.86,.062,.05,DARK,16,.008);bolts(b,[1.42,2.03,2.64].flatMap(x=>[-1.0,-.72].map(z=>[x,2.645,z])));
  b.tube([[2.55,2.35,-.62],[2.55,2.38,-.42],[2.55,2.22,-.25],[2.55,2.03,-.22]],.050,RUB,10,16);b.tube([[1.55,1.75,-.62],[1.55,1.72,-.55],[1.5,1.6,-.4]],.05,RUB,10,10);
  // air filter drum lying across the top, with its rain cap and pipe
  b.at(2.72,2.30,-.38,0,-PI/2,0).lathe([[0,0],[0,.15],[.02,.20],[.10,.21],[.52,.21],[.54,.225],[.58,.225],[.60,.20],[.62,.10],[.62,0]],28,TAN).pop();for(const z of[-.24,.03])b.at(2.72,2.30,z,0,-PI/2,0).lathe([[0,.209],[0,.218],[.03,.218],[.03,.209]],28,STEEL).pop();span(b,2.60,2.84,2.04,2.12,-.28,.12,.01,TAN2);
  b.tube([[2.72,2.42,-.10],[2.72,2.62,-.10],[2.72,2.74,-.10]],.075,TAN2,14,8);b.post(2.72,2.72,-.10,.125,.09,TAN2,22,.03);
  // exhaust: a tall silencer in a perforated guard, right behind the cab, with a cut-off pipe
  const ex=3.02,ez=.90;b.post(ex,1.50,ez,.118,1.02,shade(STEEL,.9),24,.03);b.post(ex,2.50,ez,.055,.30,shade(STEEL,.7),16);b.tube([[ex,2.76,ez],[ex,2.86,ez],[ex-.05,2.93,ez+.01],[ex-.16,2.965,ez+.03]],.050,shade(STEEL,.65),14,14);b.at(ex-.163,2.966,ez+.031,0,PI,0).lathe([[0,.043],[0,0]],14,HOLE).pop();
  for(let r=0;r<7;r++)for(let i=0;i<9;i++){const a=(i-4)*.30+.0;b.at(ex+sin(a)*.137,1.66+r*.115,ez+cos(a)*.137,0,a,0).box(0,0,.001,.026,.075,.004,.001,HOLE).pop()}
  for(let i=0;i<12;i++){const a=-1.32+i*.24;b.at(ex+sin(a)*.133,2.0,ez+cos(a)*.133,0,a,0).box(0,0,0,.034,.86,.006,.001,TAN2).pop()}for(const y of[1.60,2.0,2.42])b.post(ex,y-.018,ez,.139,.036,TAN2,24,.004);
  b.box(ex-.02,1.47,ez-.02,.34,.05,.36,.008,TAN2);b.tube([[ex,1.50,ez-.05],[ex-.06,1.42,.62],[ex-.2,1.48,.48]],.05,shade(STEEL,.7),12,14);b.bar([ex,2.30,ez-.12],[BACK+.0,2.30,ez-.12],.014,TAN2);
  // spare wheel carrier with its small hoist
  span(b,SX-.34,SX+.34,1.425,1.475,.62,1.10,.008,TAN2);for(const s of[-1,1])b.box(SX+s*.40,1.50,SZ,.05,.20,.40,.010,TAN2);span(b,SX-.05,SX+.05,1.45,2.86,.50,.60,.010,TAN2);span(b,SX-.24,SX+.24,SY-.05,SY+.05,.54,.62,.010,TAN2);
  across(b,SX,SY,.60,1.095,.045,STEEL,12);b.at(SX,SY,1.075,0,-PI/2,0).lathe([[0,.10],[.012,.10],[.016,.09],[.016,0]],8,TAN2).pop();b.bar([SX,SY,1.10],[SX+.10,SY+.06,1.10],.010,STEEL,6);
  b.box(SX,2.88,.72,.08,.07,.52,.010,TAN2);b.bar([SX,2.62,.56],[SX,2.84,.86],.018,TAN2,8);K.torus(b,SX,2.835,.93,.026,.009,STEEL,0,PI/2,0,12);
  // hoses, a fire extinguisher, cans on the deck
  for(let i=0;i<4;i++)b.tube([[BACK-.01,1.98+i*.05,-.10+i*.06],[BACK-.12,1.85+i*.05,-.12+i*.06],[3.06,1.90,-.14+i*.07]],.012,i===1?RED:RUB,6,10);
  b.at(2.36,1.425,1.03);b.post(0,0,0,.075,.40,RED,16,.03);b.post(0,.39,0,.025,.07,DARK,8);b.pop();b.box(2.36,1.62,.955,.05,.10,.05,.005,DARK);
  for(const[x,m]of[[2.92,OLV],[3.10,CANV]]){b.at(x,1.425,-.95,0,PI/2,0);K.jerryCan(b,m);b.pop()}span(b,2.80,3.21,1.40,1.43,-1.16,-.72,.006,TAN2);for(const y of[1.55,1.72])b.tube([[2.81,y,-.75],[2.81,y,-1.15],[3.20,y,-1.15],[3.20,y,-.75]],.009,TAN2,5);
  return b.geometry()}

// ---------- cargo bed
const FL=1.58,BX0=-4.60,BX1=.92,HY=1.565,HZ=1.203,PL=(BX1-BX0-.14)/3,PX=[0,1,2].map(i=>BX1-.07-PL*(i+.5)),SH=.80;
function bed(){const b=new Builder();
  // floor of steel planks, sills, cross beams, rings
  const n=12;for(let i=0;i<n;i++){const w=2.27/n;span(b,BX0,BX1,FL-.035,FL-(i%2?.004:0),-1.135+i*w+.004,-1.135+(i+1)*w-.004,.003,i%3?PANEL:TAN2)}
  span(b,BX0+.02,BX1-.02,FL-.06,FL-.034,-1.13,1.13,.003,DARK);
  for(let i=0;i<11;i++){const x=BX0+.18+i*.516;span(b,x-.035,x+.035,1.41,FL-.055,-1.13,1.13,.006,TAN2)}mirror(b,()=>{span(b,BX0,BX1,1.15,1.42,.41,.50,.008,TAN2);
    span(b,BX0,BX1,1.44,FL-.008,1.135,1.185,.008,TAN);span(b,BX0,BX1,1.425,1.445,1.10,1.196,.004,TAN2);
    // hinge knuckles, tie-down rings with their plates
    for(let i=0;i<8;i++){const x=.60-i*.665;b.box(x,1.505,1.188,.085,.075,.010,.003,TAN2);torus(b,x,1.482,1.194,.030,.0065,STEEL,.25,0,0,14)}
    for(const x of PX)for(const u of[-.62,.62])b.at(x+u-.03,HY-.006,HZ-.016).cyl(0,.06,.013,STEEL,10,.002).pop();
    // corner and middle posts
    for(const x of[BX1-.035,BX1-.07-PL,BX1-.07-PL*2,BX0+.035])span(b,x-.022,x+.022,FL-.02,FL+SH+(x>0?.24:.03),1.115,1.180,.008,TAN2);
    for(let i=0;i<4;i++){b.at(.25-i*1.34,FL+.003,.0).box(0,0,1.075,.10,.010,.075,.002,DARK).pop();torus(b,.25-i*1.34,FL+.012,1.075,.028,.007,STEEL,PI/2,0,0,12)}});
  // front wall with ribs, a lamp guard and a rolled cover on brackets
  const W0=BX1-.05;span(b,W0,BX1,FL-.02,FL+1.02,-1.14,1.14,.008,TAN);for(const z of[-.95,-.57,-.19,.19,.57,.95])span(b,BX1-.004,BX1+.040,FL,FL+.98,z-.035,z+.035,.010,TAN2);span(b,W0-.02,BX1+.05,FL+1.0,FL+1.055,-1.15,1.15,.010,TAN2);span(b,W0-.016,W0,FL+.46,FL+.52,-1.12,1.12,.005,TAN2);
  b.at(1.05,FL+1.03,-.0);b.at(-.02,.07,-.98,0,-PI/2,0).lathe([[0,0],[0,.08],[.02,.10],[.5,.098],[.54,.09],[.58,.10],[1.3,.10],[1.34,.09],[1.38,.102],[1.94,.10],[1.96,.08],[1.96,0]],16,CAN2).pop();for(const z of[-.42,.38])torus(b,-.02,.07,z,.100,.010,STRAP,0,0,0,18);b.pop();for(const z of[-.8,0,.8])b.box(1.02,FL+.99,z,.12,.03,.05,.005,TAN2);
  // tail board, fixed: the crane stands behind it
  span(b,BX0-.004,BX0+.045,FL-.02,FL+SH,-1.13,1.13,.008,TAN);for(const y of[.10,.40,.70])span(b,BX0-.03,BX0,FL+y-.035,FL+y+.035,-1.12,1.12,.008,TAN2);for(const z of[-1.0,-.5,0,.5,1.0])span(b,BX0-.038,BX0,FL,FL+SH-.01,z-.03,z+.03,.008,TAN2);
  return b.geometry()}
// one drop side, modelled on the right about x=0. Hinged along the bottom, it hangs straight down when open
function dropSide(){const b=new Builder(),L=PL/2-.028,y0=FL-.002,y1=FL+SH;
  span(b,-L,L,y0,y1,1.130,1.150,.004,TAN);for(const y of[.045,.29,.52,.765])span(b,-L,L,y0+y-.032,y0+y+.032,1.148,1.178,.009,TAN2);for(const x of[-L+.03,-.36,.36,L-.03])span(b,x-.028,x+.028,y0,y1,1.148,1.184,.008,TAN2);
  span(b,-L,L,y1-.012,y1+.014,1.122,1.184,.006,TAN2);for(const u of[-.62,.62]){b.box(u,y0+.055,1.187,.055,.13,.012,.003,TAN);b.at(u-.045,HY,HZ-.012).cyl(0,.09,.011,STEEL,8,.002).pop();bolts(b,[.03,.09].map(y=>[u,y0+y,1.192,PI/2]),STEEL,.010,.006)}
  for(const s of[-1,1]){const x=s*(L-.085);b.box(x,y1-.09,1.183,.085,.12,.014,.004,DARK);b.bar([x,y1-.13,1.194],[x+s*.05,y1-.045,1.194],.007,STEEL,6)}
  return b.geometry()}

// ---------- material crane, folded across the truck behind the bed
function crane(){const b=new Builder(),X=-4.90;
  span(b,-5.13,-4.66,1.14,1.20,-1.12,1.12,.008,TAN2);for(let i=0;i<9;i++)b.box(X,1.204,-1.0+i*.25,.40,.008,.03,.002,TAN);
  mirror(b,()=>{ // steadying legs, raised
    span(b,-5.02,-4.78,1.16,1.40,.55,1.14,.012,TAN);span(b,-4.985,-4.815,.70,1.52,1.02,1.18,.014,TAN);b.post(-4.90,.53,1.10,.052,.20,STEEL,16);b.post(-4.90,.45,1.09,.115,.085,TAN2,20,.012);bolts(b,[[-4.985,1.44,1.06,0,PI/2],[-4.985,.78,1.06,0,PI/2],[-4.985,1.44,1.14,0,PI/2],[-4.985,.78,1.14,0,PI/2]],TAN2,.014,.010);b.box(-4.99,1.10,1.10,.010,.40,.05,.002,AMBER)});
  // turning column on the right
  const cz=.62;b.post(X,1.19,cz,.235,.11,TAN2,32,.012);for(let i=0;i<14;i++)bolts(b,[[X+cos(i/7*PI)*.205,1.30,cz+sin(i/7*PI)*.205]],STEEL,.013,.014);b.post(X,1.30,cz,.165,.10,DARK,28,.01);
  b.loft([[X-.15,1.39,cz-.16],[X+.15,1.39,cz-.16],[X+.15,1.39,cz+.16],[X-.15,1.39,cz+.16]],[[X-.12,2.36,cz-.10],[X+.12,2.36,cz-.10],[X+.12,2.36,cz+.17],[X-.12,2.36,cz+.17]],.016,TAN);for(const s of[-1,1])b.box(X+s*.135,2.42,cz+.03,.035,.30,.26,.012,TAN2);
  // everything from here lies in the plane across the truck: u runs to the left, from the column
  const bx=(u0,y0,u1,y1,h,w,m,e=.012)=>K.beam(b,[X,y0,cz-u0],[X,y1,cz-u1],w,h,m,[1,0,0],e);
  const pin=(u,y,r,w=.40)=>{b.at(X-w/2,y,cz-u).cyl(0,w,r,STEEL,16,.006).pop();for(const s of[-1,1])b.at(X+s*w/2,y,cz-u).cyl(-.012,.012,r*1.5,TAN2,16,.004).pop()};
  bx(-.10,2.50,1.62,2.62,.24,.20,TAN);bx(.05,2.635,1.45,2.735,.03,.23,TAN2);for(const s of[-1,1])K.beam(b,[X+s*.104,2.545,cz-.25],[X+s*.104,2.625,cz-1.40],.012,.10,TAN2,[1,0,0],.004);pin(-.02,2.49,.045);
  for(const s of[-1,1])b.box(X+s*.125,2.52,cz-1.62,.030,.42,.20,.014,TAN2);pin(1.64,2.62,.042,.34);pin(1.64,2.40,.042,.34);                                    // elbow
  bx(1.66,2.38,.42,2.26,.19,.17,TAN);bx(.62,2.28,.26,2.245,.14,.125,TAN2);bx(.30,2.249,.20,2.239,.17,.155,DARK);                                              // outer arm with its sliding tip
  b.bar([X,1.55,cz-.17],[X,2.02,cz-.50],.055,TAN2,14);b.bar([X,2.0,cz-.49],[X,2.49,cz-.82],.032,STEEL,12);pin(.15,1.53,.03,.24);pin(.85,2.50,.03,.24);          // lifting ram
  b.bar([X+.03,2.80,cz-.32],[X+.03,2.86,cz-1.05],.042,TAN2,12);b.bar([X+.03,2.858,cz-1.03],[X+.03,2.76,cz-1.60],.024,STEEL,10);b.box(X+.03,2.77,cz-.32,.08,.12,.08,.01,TAN2);
  // winch drum, rope and the hook, tied down
  b.at(X-.19,2.42,cz+.02).cyl(-.12,.10,.085,DARK,18).pop();for(const s of[-.125,.105])b.at(X-.19+s,2.42,cz+.02).cyl(-.008,.008,.12,TAN2,20,.003).pop();
  b.bar([X,2.17,cz-.24],[X,1.88,cz-.25],.008,DARK,5);b.box(X,1.84,cz-.25,.07,.12,.09,.012,AMBER);torus(b,X,1.74,cz-.25,.045,.014,STEEL,0,PI/2,0,14);b.bar([X,1.70,cz-.25],[X,1.21,cz-.40],.006,STEEL,4);
  // hoses, valve block with levers, tool chest and chains on the platform
  for(let i=0;i<3;i++){b.tube([[X-.13,1.50,cz-.05+i*.05],[X-.20,1.95,cz-.02+i*.05],[X-.17,2.32,cz-.12],[X-.13,2.50,cz-.35],[X-.13,2.58,cz-1.2],[X-.12,2.50,cz-1.72+i*.03],[X-.11,2.38,cz-1.45]],.011,RUB,6,34)}
  b.box(-5.08,1.62,cz+.20,.12,.16,.26,.012,DARK);for(let i=0;i<5;i++){b.bar([-5.09,1.69,cz+.11+i*.045],[-5.12,1.83,cz+.11+i*.045],.006,STEEL,5);b.post(-5.12,1.82,cz+.11+i*.045,.012,.026,i%2?RED:BLACK,8,.004)}b.bar([-5.06,1.54,cz+.20],[-5.02,1.20,cz+.20],.02,TAN2);
  span(b,-5.10,-4.70,1.205,1.62,-1.08,-.42,.018,TAN);span(b,-5.11,-4.69,1.62,1.65,-1.09,-.41,.008,TAN2);for(const z of[-.92,-.58])b.box(-5.108,1.57,z,.014,.09,.045,.004,DARK);handle(b,[-5.10,1.40,-.82],[-5.10,1.40,-.68],[-.03,0,0],.008,STEEL);
  b.bag(-4.90,1.72,-.75,.32,.18,.52,BAG,4,18);for(const z of[-.90,-.62])b.tube([[-5.08,1.64,z],[-5.05,1.80,z],[-4.90,1.825,z],[-4.75,1.80,z],[-4.72,1.64,z]],.008,STRAP,5,12);
  for(let i=0;i<9;i++)torus(b,-5.0+i*.022,1.215,-.12+(i%3)*.05,.038,.009,STEEL,PI/2+(i%2)*.3,0,i,10);
  // work lamp
  b.post(-4.72,1.20,.98,.022,1.40,TAN2,10);b.box(-4.76,2.62,.98,.09,.12,.15,.014,DARK);b.box(-4.808,2.62,.98,.006,.09,.12,.002,WHT);
  return b.geometry()}

// ---------- the load: pallets four rows deep, tied down
const ROWS=[.16,-1.17,-2.50,-3.83];
function straps(){const b=new Builder(),band=(pts,x)=>{for(let i=1;i<pts.length;i++){const[z0,y0]=pts[i-1],[z1,y1]=pts[i],o=[0,z1-z0,-(y1-y0)];K.beam(b,[x,y0,z0],[x,y1,z1],.048,.007,STRAP,o[1]<0?o.map(v=>-v):o,.001)}};
  for(const[r,h,w]of[[0,1.372,1.045],[1,1.115,.94],[2,.862,1.02],[3,1.024,1.03]])for(const u of r?[-.27,.27]:[-.30,.10]){const x=ROWS[r]+u,k=r===1?.86:r===2?.99:w;band([[1.085,FL+.01],[w+.02,FL+(r===1?.85:h-.08)],[k,FL+h],[-k,FL+h],[-w-.02,FL+(r===1?.85:h-.08)],[-1.085,FL+.01]],x);for(const s of[-1,1])b.at(x,FL+.40,s*(1.085-(1.065-w)*.40/h+.012)).box(0,0,0,.065,.13,.032,.006,DARK).box(0,.035,s*.020,.075,.025,.02,.004,STEEL).pop()}
  return b.geometry()}

// the truck without its bed: the mobile command post is built on it too
export const truck={wheel,chassis,cab,glass,inside,engine,WX,WR,ZC,STEER,spare:[SX,SY,SZ],door:CW,seat:SEAT};
export function build(){
  const mat=coatMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  const pane=mk(glass(true),'glazing');root.add(mk(chassis(),'chassis'),mk(cab(true),'cab'),mk(inside(true),'cab_inside'),pane,mk(engine(),'engine'),mk(bed(),'bed'),mk(crane(),'crane'));
  // wheels: all one shape, the spare as well
  const running=new RunningGear(root,mat,ZC),wg=wheel();WX.forEach((x,i)=>running.wheel(wg,'wheel_'+(i+1),x,WR,WR,i<2?{steer:STEER[i]}:{}));
  const spare=mk(wg,'spare_wheel');spare.position.set(SX,SY-WR,SZ-ZC);root.add(spare);
  // drop sides on their hinges along the edge of the bed
  const side=dropSide(),moving=[];for(const s of[1,-1])PX.forEach((x,i)=>{const n=new THREE.Group(),m=mk(side,`side_${s>0?'right':'left'}_${i+1}_mesh`);n.name=`side_${s>0?'right':'left'}_${i+1}`;n.position.set(x,HY,s*HZ);if(s<0)m.rotation.y=PI;m.position.set(0,-HY,-s*HZ);n.add(m);root.add(n);moving.push({node:n,name:n.name,axis:[s,0,0],limits:[0,178],moves:{doors:[[0,0],[1,178]]}})});
  // the driver's door swings out. Its window goes with it, and is hidden with the other glass in the driver's view
  const cabDoor=new THREE.Group(),dm=mk(door(),'door_cab_mesh'),dw=mk(doorGlass(),'glazing_door');cabDoor.name='door_cab';cabDoor.position.set(HINGE[0],0,HINGE[1]);for(const m of[dm,dw])m.position.set(-HINGE[0],0,-HINGE[1]);cabDoor.add(dm,dw);root.add(cabDoor);
  moving.push({node:cabDoor,name:'door_cab',axis:[0,-1,0],limits:[0,75],moves:{cab:[[0,0],[1,75]]}});
  let shown=true;Object.defineProperty(pane,'visible',{get:()=>shown,set:v=>{shown=v;dw.visible=v}});
  // goods, the same kinds as at the supply points
  const load=new THREE.Group();load.name='load';root.add(load);const WOOD=shade(MAT.canvas,1.08),CARTON=shade(mix(MAT.canvas,BRASS,.35),1.12,{r:.97,m:0}),BLUE=mix(shade(GLASS,7.5),WHT,.05,{r:.82,m:0,p:.45}),RUST=mix(RED,CANV,.30,{r:.92,m:0,p:.45});
  const put=(geo,name,l)=>l.forEach(([x,y,z,r=0],i)=>{const m=mk(geo,name+'_'+(i+1));m.position.set(x,y,z);m.rotation.y=r;load.add(m)}),pal=(k,o)=>shape(b=>K.palletLoad(b,k,o)),pair=(r,k=PI)=>[[ROWS[r],FL,.525,0],[ROWS[r],FL,-.525,k]];
  put(pal('cartons',{mats:[CARTON,shade(CARTON,.9)],seed:3}),'cartons',pair(0,0));put(pal('tarp',{mats:[mix(BLUE,CAN2,.45)],seed:8}),'covered',pair(1));put(pal('sacks',{mats:[shade(CANV,1.35),shade(CANV,1.2)],seed:5}),'sacks',pair(2));put(pal('drums',{mats:[BLUE,shade(BLUE,.85),RUST],seed:6}),'drums',pair(3));
  load.add(mk(straps(),'load_straps'));
  const hold=new THREE.Object3D();hold.name='hold';hold.position.set((BX0+BX1)/2,FL,0);root.add(hold);
  // markings
  const ink='#1c1b18',num=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.8}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},chev=(g,w,h)=>{g.fillStyle=ink;g.beginPath();for(const[x,y]of[[.06,.9],[.5,.1],[.94,.9],[.74,.9],[.5,.46],[.26,.9]])g.lineTo(w*x,h*y);g.fill()};
  for(const s of[-1,1]){const d=decal(num('S-22'),.34,.12,256,2+s);d.rotation.y=s<0?PI:0;d.position.set(4.42,1.60,s*(CW+.0125));if(s<0){d.position.x-=HINGE[0];d.position.z-=HINGE[1];cabDoor.add(d)}else root.add(d)}
  const f=decal(num('S-22'),.30,.105,256,11);f.rotation.y=PI/2;f.position.set(5.187,.955,-.0-.62);f.position.y=.975;root.add(f);
  {const p=FB(.5,.65,.0165),c=decal(chev,.20,.20,256,5);c.rotation.set(-0,PI/2,0,'YXZ');c.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,-1),V(.10,1,0).normalize(),V(1,-.10,0).normalize()));c.position.set(...p);root.add(c)}
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(3.73,2.385,SEAT);muzzle.position.set(5.35,1.60,0);root.add(eye,muzzle);
  return{root,sheets:surfacesReady(),eye,muzzle,running,glazing:pane,moving,states:{Loaded:[],Empty:['load']},hold:{node:hold,size:[BX1-BX0-.10,2.25,1.35]}}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
