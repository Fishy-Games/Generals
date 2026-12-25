// Russian Supply Centre: supplies come in by truck and by Mi-26 and are turned into money here. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at old army depots: a long brick store with a concrete frame, a raised loading
// platform down its whole side under a cast canopy, a travelling crane with one leg on a ground rail and the other end on the wall,
// timber packing cases, steel drums, small railway containers, a fire board, and a marked square for a helicopter's hanging load.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CLAY,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'russia-supply-centre',name:'Supply Centre',faction:'russia',kind:'building',
  size:{hull:23,width:19.2},    // our own design size: the concrete slab
  contact:[11.5,9.6],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:29,look:3.2,soft:2.2},
  sources:['https://dnaop.com/html/44694_14.html','https://meganorm.ru/Data2/1/4294836/4294836697.htm','https://www.bluegiant.com/architects/planning-and-design/dock-height/','https://www.constructionequipmentguide.com/charts/forklifts/toyota/8fgu25/30682371'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real building. The loading platform (1.2 m high) and the height of the small railway containers (2.4 m) follow published sizes. Their other sizes, and everything else, are our own estimate',
    'Only the part of the store behind the two sliding doors has an inside',
    'Each door slides in a straight line. The file makes that slide out of three hinges, two of them with nothing to see on them',
    'The crane, its hook and the forklift do not move',
    'The marked square is for a load lowered on a long line. It is far smaller than a Mi-26, whose rotor is 32 m across, so the helicopter hovers above and does not land',
    'Goods on the storage racks are simple boxes, cases and drums',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.40),GRN2=K.still(PAINT.russia.dark,.45),PAN=PAINT.russia.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,board}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),{PI,sin,cos,abs,atan2,hypot}=Math;
const BRICK=on(shade(mix(RED,CANV,.56),.92,{r:.95,m:0,p:.25}),CLAY),MORTAR=mix(CONCRETE,CANV,.35,{r:.97}),CAST=mix(CONCRETE,GRN,.22,{r:.94,p:.4}),ROOF=mix(GRN,CONCRETE,.20,{r:.93,p:.5}),PAINTED=shade(WHT,1.10,{r:.92}),TAR=shade(CONCRETE,.42,{r:.92,p:.2}),AMBER=shade(mix(BRASS,WHT,.18),1.4,{r:.92,m:0}),
  WOOD=shade(CANV,1.5),RUST=mix(RED,GRN,.35,{r:.85,m:0,p:.8}),STEELGRN=shade(GRN,1.28);

// ---------- the main sizes
const S=.16,F=S+1.20;                                 // top of the slab; floor and loading platform, level with a truck bed
const X0=-11.0,X1=6.0,Z0=-9.2,Z1=-3.6,EAVE=6.05,ZR=(Z0+Z1)/2,RIDGE=7.55; // walls of the store, eaves and ridge
const EDGE=-1.35;                                     // front edge of the platform
const DOORS=[-5.7,-.5],DW=2.9,DH=F+2.9;               // sliding doors: middles, width, top of the opening
const BZ=.95;                                         // middle of the truck bay
const PAD=[7.15,6.35,2.75];                           // marked square: middle and half its side
const CX=-3.1,RAIL=8.75,GY=6.15,GT=7.25,WR=-3.12;     // crane: where it stands, ground rail, bottom and top of the bridge, wall rail
const pitch=atan2(RIDGE-EAVE,(Z1-Z0)/2),SL=hypot(RIDGE-EAVE,(Z1-Z0)/2);

function slab(b){
  b.prism([[-11.5,-.7],[11.5,-.7],[11.5,.02],[10.9,S],[-11.5,S]],-9.6,9.6,.03,CONCRETE);
  // cast road plates along the truck lane, each with lifting loops
  for(let i=0;i<8;i++)for(let j=0;j<2;j++){const x=-9.95+i*2.78,z=BZ-1.11+j*2.22;b.box(x,S+.010,z,2.75,.03,2.19,.012,shade(CONCRETE,.88+((i*3+j*5)%7)*.03));for(const s of[-1,1])board(b,x+s*1.1,S+.027,z+s*.8,.16,.006,.09,DARK)}
  const y=S+.030;for(const s of[-1,1])for(let i=0;i<10;i++)board(b,.7+i*1.07,y,BZ+s*2.10,.78,.006,.16,PAINTED);board(b,.05,y,BZ,.14,.006,4.2,PAINTED);
  for(const x of[-7,-3,1,3.6])b.box(x,S+.001,6.3,.03,.006,6.4,.001,CONCRETE_DARK);b.box(-4,S+.001,5.9,14.8,.006,.03,.001,CONCRETE_DARK);
  // marked square: corner angles, a cross of dashes and a ring
  const[x,z,h]=PAD,q=S+.016;b.box(x,S+.004,z,h*2+.5,.014,h*2+.5,.004,TAR);for(const s of[-1,1])for(const r of[-1,1]){board(b,x+s*(h-.75),q,z+r*h,1.72,.006,.22,PAINTED);board(b,x+s*h,q,z+r*(h-.86),.22,.006,1.50,PAINTED);b.at(x+s*(h-.22),S,z+r*(h-.24));b.post(0,0,0,.09,.016,DARK,12,.003);K.torus(b,0,.03,0,.05,.011,STEEL,.35,0,0,10);b.pop()}
  b.at(x,S+.020,z,-PI/2,0,0).geo(new THREE.RingGeometry(1.45,1.73,40),PAINTED).pop();for(let i=0;i<4;i++){b.at(x,0,z,0,i*PI/2+PI/4,0);board(b,.75,q,0,.8,.006,.24,PAINTED);b.pop()}
  // ground rail of the crane on its concrete strip, with stops at both ends
  b.box(-4.2,S+.02,RAIL,14.0,.06,.62,.012,CONCRETE_DARK);b.box(-4.2,S+.075,RAIL,13.9,.05,.13,.006,STEEL);b.box(-4.2,S+.125,RAIL,13.9,.06,.06,.008,STEEL);for(let i=0;i<20;i++)board(b,-10.8+i*.70,S+.055,RAIL,.09,.02,.28,DARK);for(const u of[-11.0,2.6])b.box(u,S+.26,RAIL,.22,.42,.26,.03,AMBER);
}

// brick store in a cast concrete frame, on a raised floor
function store(b){
  const L=X1-X0,W=Z1-Z0,A={mat:BRICK,mortar:MORTAR},hi=[5.02,5.55],wins=[-9.6,-7.8,-3.4,-1.6,1.9,3.8].map(x=>x-X0);
  b.box((X0+X1)/2,(S+F)/2-.03,ZR,L+.12,F-S-.06,W+.12,.02,CAST);b.box((X0+X1)/2,F-.02,ZR,L+.02,.04,W+.02,.004,CAST);
  onWall(b,'right',X0,0,Z1,b=>K.brickWall(b,L,F,EAVE,{...A,t:.3,seed:1,holes:[...DOORS.map(x=>[x-X0-DW/2,x-X0+DW/2,F,DH]),...wins.map(u=>[u-.55,u+.55,...hi])]}));
  onWall(b,'left',X1,0,Z0,b=>K.brickWall(b,L,F,EAVE,{...A,seed:2,holes:[2.6,6.1,9.6,13.1].map(u=>[u-.6,u+.6,3.4,4.5])}));
  onWall(b,'front',X1,0,Z1,b=>K.brickWall(b,W,F,EAVE,{...A,seed:3,holes:[]}));onWall(b,'back',X0,0,Z0,b=>K.brickWall(b,W,F,EAVE,{...A,seed:4,holes:[[2.2,3.4,3.4,4.5]]}));
  // gable ends: brick steps that rise above the roof, capped with concrete
  for(const s of[-1,1]){const n=6,w=(W+.10)/2/n;for(let i=0;i<n;i++){const y=EAVE+.42+(RIDGE-EAVE)*(i+.75)/n,x=s>0?X1:X0,half=W/2+.05-i*w;onWall(b,s>0?'front':'back',x,0,ZR+s*half,b=>{const y0=i?EAVE+.42+(RIDGE-EAVE)*(i-.25)/n:EAVE;K.brickWall(b,half*2,y0,y,{...A,t:.34,seed:20+i+s})});for(const q of[-1,1])b.box(x-s*.17,y+.035,ZR+q*(half-w/2),.46,.08,w+.06,.014,CAST);if(i===n-1)b.box(x-s*.17,y+.035,ZR,.46,.08,half*2,.014,CAST)}
    // rose window with slats
    onWall(b,s>0?'front':'back',s>0?X1+.01:X0-.01,6.55,ZR,b=>K.louvre(b,1.0,.7,DARK,CAST))}
  // concrete columns and bands
  for(const x of[X0,X1])for(const z of[Z0,Z1])b.box(x,(S+EAVE)/2,z,.44,EAVE-S,.44,.03,CAST);for(const x of[-7.6,-4.2,-.8,2.6])b.box(x,(S+EAVE)/2,Z0-.03,.40,EAVE-S,.20,.025,CAST);
  for(const[y,h,d]of[[F+.05,.16,.10],[EAVE-.12,.26,.12]]){b.box((X0+X1)/2,y,Z0,L,h,d*2,.015,CAST);for(const x of[X0,X1])b.box(x,y,ZR,d*2,h,W,.015,CAST)}b.box((X0+X1)/2,EAVE-.10,Z1+.04,L,.20,.12,.012,CAST);
  // row of set-out bricks under the eaves at the back
  for(let i=0;i<48;i++)board(b,X0+.45+i*(L-.9)/47,EAVE-.31,Z0-.05,.13,.12,.12,shade(BRICK,.8+(i*7%5)*.07));
  // windows: steel frames with many panes and bars
  const win=(b,w,h)=>{b.box(0,0,-.10,w,h,.03,.002,GLASS);for(let i=1;i<4;i++)board(b,-w/2+i*w/4,0,-.07,.035,h,.04,GRN2);for(let i=1;i<(h>.8?3:2);i++)board(b,0,-h/2+i*h/(h>.8?3:2),-.07,w,.035,.04,GRN2);K.frame(b,-w/2,w/2,-h/2,h/2,CAST,{w:.09,d:.05})};
  for(const u of wins)onWall(b,'right',X0+u,(hi[0]+hi[1])/2,Z1,b=>win(b,1.1,hi[1]-hi[0]));for(const u of[2.6,6.1,9.6,13.1])onWall(b,'left',X1-u,3.95,Z0,b=>{win(b,1.2,1.1);for(let i=0;i<7;i++)b.bar([-.54+i*.18,-.58,.06],[-.54+i*.18,.58,.06],.010,DARK,5)});onWall(b,'back',X0,3.95,Z0+2.8,b=>win(b,1.2,1.1));
  // crane rail along the wall on cast brackets
  for(let i=0;i<9;i++){const x=X0+.5+i*1.72;b.at(x,0,0,0,-PI/2,0).prism([[Z1-.02,5.56],[Z1+.12,5.56],[WR+.22,5.68],[WR+.22,5.79],[Z1-.02,5.79]],-.13,.13,.015,CAST).pop()}
  b.box(-4.2,5.83,WR,13.9,.10,.30,.010,GRN2);b.box(-4.2,5.93,WR,13.9,.10,.06,.008,STEEL);for(const x of[-11.0,2.65])b.box(x,6.0,WR,.14,.24,.24,.02,AMBER);
  // downpipes at the back
  for(const x of[X0+.5,-2.5,X1-.5])K.line(b,[[x,EAVE-.05,Z0-.26],[x,EAVE-.35,Z0-.18],[x,S+.3,Z0-.18],[x,S+.1,Z0-.32]],.055,GRN2,8);
}

function roof(b){
  const w=SL+.16,L=X1-X0-.70;for(const s of[1,-1]){const over=s>0?.12:.34,W=SL+over,z=ZR+s*cos(pitch)*W,y=RIDGE+.10-sin(pitch)*W;b.at(s>0?X0+.35:X1-.35,y,z,-(PI/2-pitch),s>0?0:PI,0);K.profiled(b,0,L,0,W,ROOF,{pitch:.30,depth:.05});b.box(L/2,W/2,-.05,L,W,.08,.01,GRN2);for(const v of[1.05,2.1])board(b,L/2,v,.050,L,.05,.02,shade(ROOF,.78));b.pop();b.box((X0+X1)/2,y-.02,z+s*.05,L,.13,.12,.02,GRN2)}
  b.box((X0+X1)/2,RIDGE+.15,ZR,L,.09,.44,.03,GRN2);
  // vents with round caps along the ridge, a brick flue, snow rail
  for(const x of[-8.7,-4.6,-.5,3.6]){b.post(x,RIDGE-.05,ZR,.24,.62,GRN2,18,.01);b.at(x,RIDGE+.55,ZR,0,0,PI/2).lathe([[0,.24],[.10,.40],[.34,.40],[.44,.26],[.44,.0]],20,GRN).pop();b.at(x,RIDGE+1.03,ZR,0,0,PI/2).lathe([[0,0],[0,.36],[.02,.36],[.16,.0]],20,GRN2).pop();for(let i=0;i<4;i++)b.bar([x+cos(i*PI/2)*.24,RIDGE+.95,ZR+sin(i*PI/2)*.24],[x+cos(i*PI/2)*.28,RIDGE+1.05,ZR+sin(i*PI/2)*.28],.012,STEEL,4)}
  const fx=1.6,fz=ZR-1.5,y0=6.4,y1=8.75;for(const[f,x,z]of[['front',fx+.35,fz+.35],['right',fx-.35,fz+.35],['back',fx-.35,fz-.35],['left',fx+.35,fz-.35]])onWall(b,f,x,0,z,b=>K.brickWall(b,.70,y0,y1,{mat:BRICK,mortar:MORTAR,t:.12,seed:50+x*3+z}));b.box(fx,y1+.05,fz,.90,.12,.90,.02,CAST);b.post(fx,y1+.1,fz,.17,.42,DARK,16,.01);
  for(let i=0;i<9;i++)b.bar([-9.6+i*1.8,EAVE+.32,Z0+.35],[-9.6+i*1.8,EAVE+.62,Z0+.28],.012,GRN2,4);for(const y of[.45,.60])b.bar([-9.8,EAVE+y,Z0+.31],[5.0,EAVE+y,Z0+.31],.014,GRN2,5);
}

// room behind the doors: green to shoulder height, limewash above, darker further in where little daylight reaches
function inside(b){
  const x0=X0+.40,x1=X1-.40,z0=Z0+.40,z1=Z1-.31,h=EAVE-.40,n=5,step=(z1-z0)/n,m=(x0+x1)/2,l=x1-x0,k=i=>.34+.12*i;
  for(let i=0;i<n;i++){const z=z0+(i+.5)*step,q=k(i);b.box(m,F-.02,z,l,.05,step-.004,.002,shade(CONCRETE,q*.8));b.box(m,h,z,l,.05,step,.002,shade(CONCRETE,q*.6));for(const x of[x0,x1]){b.box(x,(F+1.5+F)/2,z,.05,1.5,step-.002,.002,shade(GRN,q*1.2));b.box(x,(F+1.5+h)/2,z,.05,h-F-1.5,step-.002,.002,shade(CONCRETE,q))}}
  b.box(m,F+.75,z0,l,1.5,.05,.002,shade(GRN,.46));b.box(m,(F+1.5+h)/2,z0,l,h-F-1.5,.05,.002,shade(CONCRETE,.42));b.box(m,(DH+h)/2,z1,l,h-DH,.02,.002,shade(CONCRETE,.4));
  for(let i=0;i<7;i++)b.box(x0+.5+i*2.55,h-.17,(z0+z1)/2,.26,.30,z1-z0,.014,shade(CONCRETE,.5));for(const x of[-8.1,-3.1,1.9])b.box(x,(F+h)/2,-5.3,.34,h-F,.34,.03,shade(CONCRETE,.62));
  onWall(b,'right',-3.1,F,z0+.10,b=>K.palletRack(b,4,3,{k:.62,mats:[OLV,GRN,CAN2],seed:5,gap:1.38,cases:true}));
  for(const[x,z,r,t,s]of[[-6.4,-5.3,.06,'ammo',5],[-4.9,-5.5,-.05,'sacks',7],[-1.2,-5.4,.04,'drums',9]]){b.at(x,F,z,0,r,0);K.palletLoad(b,t,{seed:s,mats:[shade(OLV,.72),shade(GRN,.75)]});b.pop()}
  b.at(.45,F,-5.5,0,-.08,0);K.packingCase(b,1.2,.9,.9,shade(WOOD,.72),6);b.pop();for(const x of DOORS){b.at(x,h-.34,-5.2);K.striplight(b,1.5);b.pop();for(const s of[-.6,.6])b.bar([x+s,h-.34,-5.2],[x+s,h,-5.2],.006,DARK,4)}
}

function platform(b){
  // loading platform down the whole side, with a steel edge, buffers and rungs
  const L=X1-X0,m=(X0+X1)/2,w=EDGE-Z1;b.box(m,(S+F)/2,(Z1+EDGE)/2,L+.12,F-S,w,.02,CONCRETE);b.box(m,F-.07,EDGE+.02,L+.12,.16,.07,.010,STEEL);for(let i=0;i<5;i++)b.box(X0+(i+1)*L/6,F+.001,(Z1+EDGE)/2,.02,.004,w-.1,.001,CONCRETE_DARK);
  for(let i=0;i<13;i++){const x=X0+.7+i*1.28;b.box(x,S+.75,EDGE+.09,.26,.62,.16,.03,RUB)}for(const x of[-8.2,2.25])for(let i=0;i<3;i++)K.line(b,[[x-.2+.64,S+.32+i*.28,EDGE],[x-.2+.64,S+.32+i*.28,EDGE+.14],[x+.2+.64,S+.32+i*.28,EDGE+.14],[x+.2+.64,S+.32+i*.28,EDGE]],.014,STEEL,5);
  for(let i=0;i<Math.round(L/.5);i++)board(b,X0+.25+i*.5,F+.003,EDGE-.13,.485,.006,.16,i%2?shade(DARK,1.2):AMBER);
  // two loose steel bridging plates
  for(const x of[-5.4,-.2])b.at(x,F+.012,EDGE-.55,0,.05,0).box(0,0,0,1.6,.022,.8,.004,mix(STEEL,GRN2,.3,{m:.4,p:.5})).pop();
  // concrete ramp down to the front
  const a=X1+.05,c=10.55,z0=Z1+.05,z1=EDGE;b.loft([[a,S-.02,z0],[c,S-.02,z0],[c,S-.02,z1],[a,S-.02,z1]],[[a,F,z0],[c,S+.02,z0],[c,S+.02,z1],[a,F,z1]],.006,shade(CONCRETE,.94));const ry=x=>F+(S+.02-F)*(x-a)/(c-a);for(let i=0;i<13;i++){const x=a+.3+i*.33;b.at(x,ry(x)+.004,(z0+z1)/2,0,0,-atan2(F-S-.02,c-a));board(b,0,0,0,.05,.008,2.0,CONCRETE_DARK);b.pop()}
  b.loft([[a,S-.02,z0-.10],[c,S-.02,z0-.10],[c,S-.02,z0+.08],[a,S-.02,z0+.08]],[[a,F+.16,z0-.10],[c,S+.18,z0-.10],[c,S+.18,z0+.08],[a,F+.16,z0+.08]],.012,CAST);for(let i=0;i<5;i++){const x=a+.15+i*1.03;b.bar([x,ry(x)+.1,z0],[x,ry(x)+1.1,z0],.021,GRN2,7)}for(const q of[1.1,.6])b.bar([a+.15,ry(a+.15)+q,z0],[a+4.27,ry(a+4.27)+q,z0],q>1?.022:.015,GRN2,7);
  // cast canopy hung from the wall on steel ties, with a worn felt top
  const y=4.72,e=EDGE+.05;b.at(0,0,0,0,-PI/2,0).prism([[Z1-.02,y-.02],[e,y+.02],[e,y+.17],[Z1-.02,y+.20]],-X1-.05,-X0+.05,.02,CAST).pop();b.box(m,y+.20,(Z1+e)/2,L,.02,w-.15,.004,shade(CONCRETE_DARK,.9));b.box(m,y+.10,e+.02,L+.14,.22,.06,.010,GRN2);
  for(let i=0;i<7;i++){const x=X0+.6+i*2.633;b.at(x,0,0,0,-PI/2,0).prism([[Z1-.02,y-.42],[Z1+.14,y-.42],[e-.25,y-.10],[e-.25,y+.0],[Z1-.02,y+.0]],-.09,.09,.014,CAST).pop()}
  for(const x of[-7.6,-3.1,1.6]){b.at(x,y-.14,-2.0);K.striplight(b,1.3);b.pop()}
  b.box(1.9,5.06,EDGE+.10,2.7,.78,.07,.012,PAN);for(const s of[-1,1])b.box(1.9+s*1.0,4.98,EDGE+.03,.10,.60,.08,.008,DARK); // name board
  // rail for the doors, frames, floor guide
  const zr=Z1+.17,yr=DH+.17,rl=[-10.45,4.35],rm=(rl[0]+rl[1])/2,rw=rl[1]-rl[0];b.box(rm,yr+.10,Z1+.11,rw,.05,.24,.008,GRN2);b.box(rm,yr+.03,Z1+.23,rw,.17,.03,.006,GRN2);b.box(rm,yr,zr-.03,rw-.1,.05,.05,.004,STEEL);for(let i=0;i<9;i++)b.box(rl[0]+.2+i*(rw-.4)/8,yr+.02,Z1+.06,.08,.14,.10,.008,DARK);board(b,rm,F+.012,Z1+.10,rw,.02,.05,STEEL);
  for(const x of DOORS){for(const s of[-1,1])b.box(x+s*(DW/2+.05),(F+DH)/2,Z1+.03,.14,DH-F,.09,.010,GRN2);b.box(x,DH+.05,Z1+.03,DW+.24,.12,.09,.010,GRN2)}
  // fire board with its tools between the doors
  onWall(b,'right',5.15,F+1.65,Z1+.01,b=>{b.box(0,0,.03,1.10,1.25,.04,.006,shade(RED,1.5));b.box(0,0,.052,.98,1.13,.006,.002,shade(WHT,.6));b.box(0,0,.056,.94,1.09,.006,.002,shade(RED,1.5));b.bar([-.33,-.48,.09],[-.33,.38,.09],.015,WOOD,6);b.box(-.33,-.40,.09,.20,.26,.012,.004,STEEL);b.bar([-.08,-.45,.09],[-.08,.45,.09],.014,WOOD,6);b.box(-.03,.38,.09,.20,.09,.02,.004,STEEL);for(const y of[-.22,.24])b.at(.28,y,.10,0,0,-PI/2).lathe([[-.14,.0],[-.14,.12],[.0,.15],[.14,.09],[.16,0]],14,shade(WHT,.7)).pop()});
  b.at(5.15,F,Z1+.45);b.box(0,.28,0,.9,.56,.5,.02,shade(RED,1.4));b.at(0,.60,0,.12,0,0).box(0,0,0,.96,.05,.56,.012,shade(RED,1.2)).pop();b.pop();
}

function office(b){
  // low brick office on the front end, with a flat concrete roof
  const x0=X1+.22,x1=8.75,z0=-9.2,z1=-5.0,y1=3.35,A={mat:BRICK,mortar:MORTAR,t:.25},L=x1-x0,W=z1-z0;b.box((x0+x1)/2,S+.16,(z0+z1)/2,L+.10,.36,W+.10,.015,CAST);
  onWall(b,'front',x1,0,z1,b=>K.brickWall(b,W,S+.34,y1,{...A,seed:61,holes:[[.4,1.35,S+.34,S+2.45],[2.0,3.5,1.45,2.55]]}));onWall(b,'right',x0,0,z1,b=>K.brickWall(b,L,S+.34,y1,{...A,seed:62,holes:[[.8,1.9,1.45,2.55]]}));onWall(b,'left',x1,0,z0,b=>K.brickWall(b,L,S+.34,y1,{...A,seed:63}));
  onWall(b,'front',x1,S+.34,z1-.875,b=>K.door(b,GRN,GRN2,{w:.95,h:2.1}));for(const[f,x,z,w]of[['front',x1,z1-2.75,1.5],['right',x0+1.35,z1,1.1]])onWall(b,f,x,2.0,z,b=>{b.box(0,0,-.08,w,1.1,.03,.002,GLASS);board(b,0,0,-.05,.045,1.1,.05,PAINTED);board(b,0,.22,-.05,w,.045,.05,PAINTED);K.frame(b,-w/2,w/2,-.55,.55,CAST,{w:.09,d:.06});for(let i=0;i<8;i++)b.bar([-w/2+.09+i*(w-.18)/7,-.56,.07],[-w/2+.09+i*(w-.18)/7,.56,.07],.010,DARK,5);for(const s of[-1,1])b.box(s*(w/2+.30),0,.05,.42,1.12,.05,.010,GRN)});
  b.box((x0+x1)/2+.05,y1+.10,(z0+z1)/2,L+.45,.22,W+.45,.03,CAST);b.box((x0+x1)/2,y1+.22,(z0+z1)/2,L+.10,.02,W+.15,.004,shade(CONCRETE_DARK,.8));b.box(x1+.40,S+.085,z1-.875,.70,.17,1.4,.02,CAST);b.box(x1+.27,S+.25,z1-.875,.42,.17,1.2,.02,CAST);
  b.at(x0+.9,y1+.2,z0+1.0);K.acUnit(b,GRN,GRN2);b.pop();b.at(x1-.35,y1+.2,z1-.4);K.whip(b,3.0,.05);b.pop();onWall(b,'front',x1+.01,0,0,b=>{b.box(8.75,1.75,.09,.5,.7,.18,.016,GRN2);K.line(b,[[8.75,2.1,.07],[8.75,3.2,.07]],.022,DARK)});
}

// travelling crane: a lattice bridge from the wall rail to two splayed legs on the ground rail, with its trolley, hook and cabin
function crane(b){
  const x=CX,z0=WR,z1=RAIL+.25,h=.52,G=STEELGRN;
  for(const s of[-1,1]){const X=x+s*h;b.box(X,GY+.12,(z0+z1)/2,.16,.24,z1-z0,.012,G);b.box(X,GY+.005,(z0+z1)/2,.24,.03,z1-z0,.004,G);b.box(X,GT,(z0+z1)/2,.13,.13,z1-z0,.012,G);const n=12,d=(z1-z0)/n;for(let i=0;i<n;i++){const a=z0+i*d;b.bar([X,i%2?GT:GY+.2,a],[X,i%2?GY+.2:GT,a+d],.036,G,6);b.bar([X,GY+.2,a],[X,GT,a],.024,G,5)}b.bar([X,GY+.2,z1],[X,GT,z1],.04,G,6);b.box(X,(GY+GT)/2,z0+.05,.14,GT-GY,.14,.012,G)}
  for(let i=0;i<=12;i++){const z=z0+i*(z1-z0)/12;b.bar([x-h,GT,z],[x+h,GT,z],.028,G,5);if(i<12)b.bar([x-h,GT,z],[x+h,GT,z+(z1-z0)/12],.018,G,4)}
  // carriage on the wall rail, end beam and legs on the ground rail
  b.box(x,GY-.02,WR,1.9,.26,.22,.02,GRN2);for(const s of[-1,1])b.at(x+s*.72,6.06,WR,0,PI/2,0).cyl(-.06,.06,.105,STEEL,18,.008).pop();
  for(const s of[-1,1]){for(const q of[-1,1])K.beam(b,[x+s*h,GY+.05,RAIL+q*.12],[x+s*1.75,S+.62,RAIL+q*.06],.17,.13,G,[0,0,1],.012);K.beam(b,[x+s*.92,4.75,RAIL],[x,GY,RAIL],.10,.10,G,[0,0,1],.01)}
  K.beam(b,[x-1.27,3.1,RAIL],[x+1.27,3.1,RAIL],.16,.13,G,[0,0,1],.012);b.box(x,S+.52,RAIL,4.1,.32,.30,.025,GRN2);for(const s of[-1,1]){b.at(x+s*1.72,S+.33,RAIL,0,PI/2,0).cyl(-.07,.07,.19,STEEL,22,.012).pop();b.at(x+s*1.72,S+.33,RAIL,0,PI/2,0).cyl(-.10,.10,.05,DARK,12,.006).pop();for(const q of[-1,1])b.box(x+s*1.72,S+.40,RAIL+q*.13,.34,.30,.04,.01,GRN2);b.box(x+s*2.07,S+.50,RAIL,.10,.16,.18,.03,RUB)}b.box(x+1.0,S+.80,RAIL,.52,.24,.24,.03,DARK);b.box(x,S+1.12,RAIL+.01,.62,.90,.22,.02,GRN);
  // ladder up one leg, walkway rail on the bridge
  b.at(x-1.62,0,RAIL+.02,0,0,0);b.push(new THREE.Matrix4().makeRotationZ(-.215).setPosition(0,S+.7,0));K.ladder(b,0,5.4,G,{w:.36});b.pop();b.pop();
  // trolley with its drum, ropes, hook block, slings and a case of supplies. It is parked over the yard, so the truck bay stays clear
  const zt=4.55,yl=2.70;b.box(x,GY-.12,zt,1.35,.14,.90,.02,GRN2);for(const s of[-1,1])for(const q of[-1,1])b.at(x+s*h,GY-.045,zt+q*.32,0,0,0).cyl(-.12,.12,.05,STEEL,12,.004).pop();b.at(x,GY-.38,zt).cyl(-.40,.40,.19,shade(DARK,1.3),22,.02).pop();for(let i=0;i<8;i++)K.torus(b,x-.28+i*.08,GY-.38,zt,.195,.010,STEEL,0,PI/2,0,18);b.box(x+.56,GY-.36,zt,.28,.42,.44,.03,GRN);b.box(x-.52,GY-.36,zt,.18,.38,.40,.03,GRN2);
  for(const s of[-.12,.12])b.bar([x+s,GY-.5,zt],[x+s,yl+1.72,zt],.009,STEEL,5);b.box(x,yl+1.62,zt,.36,.30,.16,.03,AMBER);for(const s of[-1,1])b.at(x+s*.10,yl+1.64,zt,0,0,0).cyl(-.03,.03,.13,STEEL,16,.006).pop();b.tube([[x,yl+1.48,zt],[x+.01,yl+1.36,zt],[x+.10,yl+1.26,zt],[x+.02,yl+1.16,zt],[x-.09,yl+1.22,zt],[x-.09,yl+1.29,zt]],.026,STEEL,8,18);
  b.at(x,yl,zt,0,.12,0);K.packingCase(b,1.9,.80,1.05,WOOD,14);for(const s of[-1,1])for(const q of[-1,1]){b.bar([s*.62,.80,q*.535],[.0,1.20,0],.013,STEEL,5);b.bar([s*.62,-.02,q*.54],[s*.62,.82,q*.54],.013,STEEL,5)}for(const s of[-1,1]){b.bar([s*.62,-.015,-.54],[s*.62,-.015,.54],.013,STEEL,5)}b.pop();
  // driver's cabin hung under the bridge
  const zc=7.05;b.box(x,GY-1.98,zc,1.24,.10,1.30,.02,GRN2);b.box(x,GY-1.62,zc,1.20,.66,1.26,.02,GRN);b.box(x,GY-.84,zc,1.12,.94,1.18,.006,GLASS);b.box(x,GY-.28,zc,1.32,.20,1.38,.03,GRN2);for(const s of[-1,1])for(const q of[-1,1]){b.box(x+s*.58,GY-.84,zc+q*.61,.08,.96,.08,.01,GRN2);b.bar([x+s*.5,GY-.2,zc+q*.5],[x+s*.5,GY+.02,zc+q*.5],.04,GRN2,6)}for(const s of[-1,1])b.box(x+s*.575,GY-.84,zc,.05,.96,.05,.006,GRN2);b.box(x,GY-.84,zc-.60,.05,.96,.05,.006,GRN2);
  // cable loops under the bridge
  for(let i=0;i<7;i++){const q=(z1-zt-1.0)/7,a=zt+.8+i*q;b.tube([[x+h+.16,GY-.02,a],[x+h+.16,GY-.42,a+q/2],[x+h+.16,GY-.02,a+q]],.016,RUB,5,8)}
}

function yard(b){
  // stack of sawn timber and sleepers, on bearers
  b.at(-10.1,S,7.0,0,PI/2,0);for(const x of[-1.1,0,1.1])board(b,x,.06,0,.12,.12,1.2,shade(WOOD,.6));for(let j=0;j<5;j++)for(let i=0;i<5;i++)b.box((i*3+j)%4*.03-.05,.21+j*.17,-.47+i*.235,2.9,.155,.22,.012,shade(WOOD,.72+((i*7+j*5)%6)*.09));b.pop();
  // drums lying in a rack beside the office, chocked
  for(let j=0;j<2;j++)for(let i=0;i<4-j;i++)b.at(9.6,S+.31+j*.54,-8.9+i*.62+j*.31,0,0,0),b.lathe([[-.44,0],[-.44,.28],[-.42,.29],[-.15,.29],[-.14,.30],[-.12,.30],[-.11,.29],[.15,.29],[.16,.30],[.18,.30],[.19,.29],[.42,.29],[.44,.28],[.43,.27],[.43,0]],20,shade((i+j)%3===1?RUST:GRN,.95)),b.pop();for(const z of[-9.25,-6.72])b.box(9.6,S+.08,z,.8,.16,.12,.02,WOOD);
  // slings, crate of shackles by the marked square
  b.at(3.55,S,4.0,0,.1,0);K.crate(b,.9,.5,.55,OLV);b.pop();for(let i=0;i<4;i++)K.torus(b,3.5,S+.04+i*.045,4.85,.26-i*.02,.028,i%2?STRAP:CAN2,PI/2,0,0,16);
  // striped posts by the ramp and the lane
  for(const[x,z]of[[10.95,-3.75],[10.85,-1.15],[10.85,3.35]]){b.at(x,S-.02,z);K.bollard(b,GRN2);b.pop()}
}

// one door leaf, drawn shut: planks in a steel frame, hung on two rollers
function leaf(x){const b=new Builder(),z=Z1+.17,w=DW+.20,h=DH-F+.10,y=F+.05+h/2;b.box(x,y,z,w,h,.05,.006,GRN2);const n=14;for(let i=0;i<n;i++)b.box(x-w/2+.09+(i+.5)*(w-.18)/n,y,z+.035,(w-.18)/n-.012,h-.18,.03,.006,shade(GRN,.92+(i*5%7)*.03));
  for(const s of[-1,1])b.box(x+s*(w/2-.06),y,z+.045,.12,h,.06,.010,GRN2);for(const q of[-h/2+.06,0,h/2-.06])b.box(x,y+q,z+.045,w,.12,.06,.010,GRN2);for(const s of[-1,1])K.beam(b,[x-w/2+.12,y+(s>0?.06:-h/2+.12),z+.055],[x+w/2-.12,y+(s>0?h/2-.12:-.06),z+.055],.10,.03,GRN2,[0,0,1],.006);
  for(const s of[-1,1]){b.box(x+s*1.0,DH+.14,z,.12,.24,.035,.006,DARK);b.at(x+s*1.0,DH+.225,z-.02,0,PI/2,0).cyl(-.03,.03,.055,STEEL,12,.004).pop()}b.tube([[x+1.32,F+.95,z+.07],[x+1.32,F+.95,z+.14],[x+1.32,F+1.35,z+.14],[x+1.32,F+1.35,z+.07]],.014,STEEL,6);return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['store',store],['roof',roof],['platform',platform],['office',office],['crane',crane],['inside',inside],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)}),box={L:2.10,W:2.65,H:2.40,rods:1};
  copies('container_green',shape(b=>K.freightContainer(b,STEELGRN,GRN2,box)),[[-9.9,S,4.6,-PI/2],[-7.0,S+2.405,4.6,-PI/2]]);
  copies('container_red',shape(b=>K.freightContainer(b,RUST,shade(RUST,.65),box)),[[-7.0,S,4.6,-PI/2],[-9.9,S+2.405,4.6,-PI/2]]);
  copies('case_large',shape(b=>K.packingCase(b,2.2,1.05,1.15,WOOD,3)),[[-1.0,S,4.35,.03],[-1.02,S+1.09,4.36,-.02],[1.5,S,4.3,-.04],[1.5,S,5.75,.02],[1.48,S+1.09,5.74,.05]]);
  copies('case_small',shape(b=>K.packingCase(b,1.15,.82,.90,shade(WOOD,.9),9)),[[-1.5,S,5.75,.05],[-.2,S,5.7,-.06],[-.9,S+.86,5.72,.03],[-6.9,S,7.3,.04],[-7.0,S+.86,7.28,-.05],[4.6,F,-2.05,.05],[9.6,S,-4.25,.1]]);
  const P=(n,k,o,l)=>copies('pallet_'+n,shape(b=>K.palletLoad(b,k,o)),l);
  P('drums','drums',{mats:[GRN,shade(GRN,1.3),RUST],seed:6},[[-1.2,S,7.35,.05],[.25,S,7.3,-.05],[1.7,S,7.4,.04],[-8.4,F,-2.5,.06]]);
  P('ammo','ammo',{mats:[OLV,GRN],seed:4},[[-5.55,S,7.35,-.04],[2.9,F,-2.55,.05]]);
  P('sacks','sacks',{mats:[on(CANV,CANVAS),on(CAN2,CANVAS)],seed:8},[[-8.35,S,7.35,.05]]);
  copies('forklift',shape(b=>K.forkliftTruck(b,shade(STEELGRN,1.1),DARK,{lift:.09})),[[-4.55,S,5.0,.35]]);
  copies('floodlight',shape(b=>K.floodlight(b,5.6,GRN2)),[[3.5,S,9.3,.6],[10.9,S,-9.2,-.5]]);
  copies('fence_panel',shape(b=>K.fencePanel(b,{w:2.9,h:2.3})),[[-11.36,S,4.75,PI/2],[-11.36,S,7.66,PI/2]]);
  // sliding doors: they move apart
  const moving=DOORS.flatMap((x,i)=>K.slidingPart(root,mk(leaf(x),''),i?'door_front':'door_back',[x,F+1.5,Z1+.17],[i?1:-1,0,0],[0,0,1],3.02));
  // markings
  const ink='#c9c4b2',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(t,w,h,x,y,z,r,seed)=>{const d=decal(text(t),w,h,512,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put('СКЛАД',2.3,.62,1.9,5.06,EDGE+.1365,0,3);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(11.9,0,BZ);root.add(spawn);
  return{root,sheets:surfacesReady(),bed:[MORTAR,shade(BRICK,.96)],spawn,moving,radars:[]}}
