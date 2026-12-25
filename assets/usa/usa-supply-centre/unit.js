// USA Supply Centre: supplies come in by truck and by Chinook and are turned into money here. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at forward supply yards: a prefabricated steel-framed warehouse on a raised
// concrete floor, a loading dock at truck-bed height, a weighbridge with its cabin, stacked 20-foot and 10-foot containers, an open
// lean-to with storage racks, forklifts, and a marked square where a helicopter sets down the load hanging under it.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'usa-supply-centre',name:'Supply Centre',faction:'usa',kind:'building',
  what:'Supply centre. Brings in supplies',place:50,
  size:{hull:23,width:19.2},    // our own design size: the concrete slab
  contact:[11.5,9.6],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:29,look:3.2,soft:2.2},
  sources:['https://en.wikipedia.org/wiki/ISO_668','https://www.bluegiant.com/architects/planning-and-design/dock-height/','https://www.constructionequipmentguide.com/charts/forklifts/toyota/8fgu25/30682371','https://www.inetres.com/gp/military/cv/eng/M977.html'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real building. The containers (6.06 or 2.99 x 2.44 x 2.59 m), the forklift (2.65 m to the forks, 1.16 m wide, 2.13 m high) and the dock height (1.3 m) follow published sizes. Everything else is our own estimate',
    'Only the front part of the warehouse behind the two sliding doors, the lean-to and one container have an inside',
    'Each door slides in a straight line. The file makes that slide out of three hinges, two of them with nothing to see on them',
    'The forklifts, the containers and the door for people do not move',
    'The marked square is for a load lowered on a long line. It is far smaller than a Chinook, whose rotors reach 18.3 m across, so the helicopter hovers above and does not land',
    'Goods on the storage racks are simple boxes, cases and drums',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),PANEL=PAINT.usa.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,board}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),{PI,sin,cos,abs,atan2,hypot}=Math;
const SHEET=mix(TAN,WHT,.16,{p:.5,r:.8}),ROOF=mix(TAN2,WHT,.34,{r:.90,p:.5}),SKY=shade(WHT,.62,{r:.93,p:.3}),RUST=mix(RED,TAN,.34,{r:.8,m:0,p:.8}),GREY=mix(PAINT.usaJet.panel,TAN,.25,{r:.8,p:.8}),PAINTED=shade(WHT,1.15,{r:.92}),TAR=shade(CONCRETE,.42,{r:.92,p:.2}),AMBER=shade(mix(BRASS,WHT,.22),1.45,{r:.92,m:0}),CARTON=shade(mix(CANV,BRASS,.35),1.12,{r:.97,m:0});

// ---------- the main sizes
const S=.16,F=S+1.30;                                 // top of the slab; warehouse floor and dock, level with a truck bed
const X0=-10.6,X1=-2.2,Z0=-9.0,Z1=4.6,EAVE=6.1,XR=(X0+X1)/2,RIDGE=7.7; // warehouse walls, eaves and ridge
const DX=.2;                                          // front edge of the dock
const DOORS=[-3.7,-.1],DW=3.0,DH=F+3.1;               // sliding doors: middles, width, top of the opening
const BZ=-1.9;                                        // middle of the truck bay
const PAD=[7.35,6.15,2.75];                           // marked square: middle and half its side
const pitch=atan2(RIDGE-EAVE,(X1-X0)/2),SL=hypot(RIDGE-EAVE,(X1-X0)/2);

function slab(b){
  b.prism([[-11.5,-.7],[11.5,-.7],[11.5,.02],[10.9,S],[-11.5,S]],-9.6,9.6,.03,CONCRETE);
  for(const x of[3.4,7.1])b.box(x,S+.001,0,.03,.006,19.1,.001,CONCRETE_DARK);for(const z of[-4.35,.75,3.0])b.box(5.5,S+.001,z,10.7,.006,.03,.001,CONCRETE_DARK);
  // marked square: border, ring and corner arrows, all worn paint
  const[x,z,h]=PAD,y=S+.016;b.box(x,S+.004,z,h*2+.5,.014,h*2+.5,.004,TAR);for(const s of[-1,1]){board(b,x,y,z+s*h,h*2+.22,.006,.22,PAINTED);board(b,x+s*h,y,z,.22,.006,h*2-.22,PAINTED)}
  b.at(x,S+.020,z,-PI/2,0,0).geo(new THREE.RingGeometry(1.55,1.83,40),AMBER).pop();for(let i=0;i<4;i++)b.at(x,0,z,0,i*PI/2,0),board(b,.62,y,0,.62,.006,.22,AMBER),board(b,2.15,y,0,.42,.006,.22,AMBER),b.pop();
  for(const s of[-1,1])for(const q of[-1,1]){b.at(x+s*(h-.22),S,z+q*(h-.22));b.post(0,0,0,.09,.016,DARK,12,.003);K.torus(b,0,.03,0,.05,.011,STEEL,.35,0,0,10);b.pop()}
  // edge lines and stop line of the truck bay, forklift lane
  for(const s of[-1,1])board(b,5.7,S+.010,BZ+s*2.38,10.2,.008,.16,PAINTED);for(let i=0;i<5;i++)board(b,1.0+i*.9,S+.010,3.9,.5,.006,.10,AMBER);
  // drain at the foot of the dock
  board(b,.62,S+.004,BZ,.22,.012,4.3,DARK);for(let i=0;i<30;i++)board(b,.62,S+.011,BZ-2.1+i*4.2/29,.18,.008,.05,STEEL);
}

function weighbridge(b){
  // steel deck set level with the concrete, joints between its plates, guide rails either side
  b.box(6.2,S+.006,BZ,9.4,.030,3.30,.006,DARK);for(let i=0;i<5;i++){const x=2.46+i*1.87;b.box(x,S+.016,BZ,1.85,.026,3.24,.008,mix(STEEL,TAN2,.45,{r:.62,m:.35,p:.6}));for(const s of[-1,1]){for(let k=0;k<9;k++)board(b,x-.76+k*.19,S+.031,BZ+s*.95,.05,.006,.72,DARK);for(const q of[-1,1])board(b,x+q*.80,S+.031,BZ+s*1.48,.10,.006,.10,DARK)}}
  for(const s of[-1,1]){const z=BZ+s*2.14;K.line(b,[[1.6,S,z],[1.6,S+.34,z],[10.2,S+.34,z],[10.2,S,z]],.055,AMBER,9);for(let i=1;i<6;i++){const x=1.6+i*1.433;b.bar([x,S,z],[x,S+.34,z],.045,AMBER,8);b.box(x,S+.01,z,.20,.02,.16,.004,DARK)}}
  // cabin of the weighbridge: a small steel hut with windows on three sides
  const c=[4.25,1.72],L=2.3,W=1.50,H=2.55,y=S+.12;b.box(c[0],S+.06,c[1],L+.12,.12,W+.12,.015,CONCRETE_DARK);
  onWall(b,'left',c[0]+L/2,0,c[1]-W/2,b=>K.cladWall(b,L,y,y+H,{mat:TAN,core:TAN2,pitch:.23,depth:.025,holes:[[.35,1.95,y+1.0,y+1.95]]}));onWall(b,'right',c[0]-L/2,0,c[1]+W/2,b=>K.cladWall(b,L,y,y+H,{mat:TAN,core:TAN2,pitch:.23,depth:.025}));
  onWall(b,'front',c[0]+L/2,0,c[1]+W/2,b=>K.cladWall(b,W,y,y+H,{mat:TAN,core:TAN2,pitch:.23,depth:.025,holes:[[.3,1.2,y+1.0,y+1.95]]}));onWall(b,'back',c[0]-L/2,0,c[1]-W/2,b=>K.cladWall(b,W,y,y+H,{mat:TAN,core:TAN2,pitch:.23,depth:.025,holes:[[.27,1.23,y,y+2.12]]}));
  for(const s of[-1,1])for(const q of[-1,1])b.box(c[0]+s*(L/2),y+H/2,c[1]+q*(W/2),.10,H,.10,.014,TAN2);
  onWall(b,'left',c[0],y+1.475,c[1]-W/2,b=>K.windowUnit(b,TAN,TAN2,{w:1.55,h:.9,n:2,out:.4}));onWall(b,'front',c[0]+L/2,y+1.475,c[1],b=>K.windowUnit(b,TAN,TAN2,{w:.86,h:.9,n:1,out:.4}));onWall(b,'back',c[0]-L/2+.0,y,c[1],b=>K.door(b,TAN,TAN2,{w:.92,h:2.08}));
  b.box(c[0],y+H+.05,c[1],L+.34,.12,W+.34,.03,TAN2);b.box(c[0]-.4,y+H+.22,c[1]+.1,.62,.24,.52,.03,PANEL);b.at(c[0]+.8,y+H+.1,c[1]+.4);K.whip(b,2.6,.05);b.pop();
  // read-out and signal lamps for the driver, on a post
  b.post(6.05,S,.62,.05,2.5,TAN2,12,.006);b.box(6.05,S+.02,.62,.3,.04,.3,.008,DARK);b.box(6.05,S+2.35,.60,.62,.34,.16,.02,DARK);b.box(6.05,S+2.35,.515,.52,.22,.01,.002,GLASS);for(let i=0;i<4;i++)board(b,5.88+i*.115,S+2.35,.508,.06,.13,.004,shade(RED,1.6));
  for(let i=0;i<2;i++)b.at(6.05,S+1.90-i*.20,.54,0,PI/2,0).cyl(-.02,.06,.075,i?shade(OLV,1.4,{r:.3}):RED,14,.01).pop();b.box(6.05,S+1.80,.60,.20,.44,.09,.015,DARK);
}

// steel frame, profiled sheet walls and roof on a raised concrete base
function warehouse(b){
  const L=Z1-Z0,W=X1-X0,A={mat:SHEET,core:TAN2,pitch:.34,depth:.045};
  // base: hollow only where the visible room is, so it stays one block
  b.box(XR,(S+F)/2-.03,(Z0+Z1)/2,W+.10,F-S-.06,L+.10,.02,CONCRETE);
  onWall(b,'front',X1,0,Z1,b=>K.cladWall(b,L,F,EAVE,{...A,holes:[...DOORS.map(z=>[Z1-z-DW/2,Z1-z+DW/2,F,DH]),[1.2,12.4,5.25,5.85]]}));
  onWall(b,'back',X0,0,Z0,b=>K.cladWall(b,L,F,EAVE,{...A,holes:[[2.0,2.95,F,F+2.1],[6.5,7.7,3.1,3.8],[9.5,10.7,3.1,3.8]]}));
  onWall(b,'right',X0,0,Z1,b=>K.cladWall(b,W,F,EAVE,A));onWall(b,'left',X1,0,Z0,b=>K.cladWall(b,W,F,EAVE,{...A,holes:[[1.2,2.4,3.1,3.8],[3.6,4.8,3.1,3.8],[6.2,7.4,3.0,4.0]]}));
  // gables, following the roof
  const gable=u=>EAVE+(RIDGE-EAVE)*(1-abs(u-W/2)/(W/2));for(const s of[-1,1]){const z=s>0?Z1:Z0;b.prism([[X0,EAVE-.02],[X1,EAVE-.02],[XR,RIDGE-.02]],Math.min(z,z-s*.16),Math.max(z,z-s*.16),.004,TAN2);onWall(b,s>0?'right':'left',s>0?X0:X1,0,z,b=>{K.profiled(b,0,W,EAVE,gable,SHEET,{pitch:W/24,depth:.045});b.box(W/2,EAVE,.035,W-.02,.12,.07,.010,TAN2)})} // flashing over the joint, where the ribs of wall and gable don't meet
  onWall(b,'left',XR,6.75,Z0-.045,b=>K.louvre(b,1.1,.6,DARK,TAN2));onWall(b,'right',XR,6.75,Z1+.045,b=>K.louvre(b,1.1,.6,DARK,TAN2));
  // strip of clear sheet under the eaves
  onWall(b,'front',X1,0,Z1,b=>{b.box(6.8,5.55,-.06,11.2,.6,.04,.004,shade(GLASS,2.2,{r:.3}));K.frame(b,1.2,12.4,5.25,5.85,TAN2,{w:.06,d:.07});for(let i=1;i<8;i++)b.box(1.2+i*1.4,5.55,.02,.05,.6,.06,.005,TAN2)});
  // corners, base rail, eaves gutter and downpipes
  for(const x of[X0,X1])for(const z of[Z0,Z1])b.box(x,(F+EAVE)/2,z,.26,EAVE-F+.02,.26,.02,TAN2);
  for(const[x,z,l,r]of[[X0-.06,(Z0+Z1)/2,L,0],[XR,Z0-.06,W,1],[XR,Z1+.06,W,1]])b.box(x,F+.04,z,r?l:.06,.12,r?.06:l,.008,TAN2);
  for(const[x,s]of[[X1,1],[X0,-1]]){b.box(x+s*.44,EAVE-.10,(Z0+Z1)/2,.17,.15,L+.50,.02,TAN2);for(const z of s>0?[Z0+.05,Z1-.05]:[Z0+.6,-1.2,Z1-.4]){const e=s>0?x+.17:x-.13;K.line(b,[[x+s*.42,EAVE-.15,z],[e,EAVE-.55,z],[e,(s>0?F:S)+.05,z]],.048,TAN2,8)}}
  // windows, the back door and its steps
  for(const u of[1.8,4.2])onWall(b,'left',X1-u,3.45,Z0,b=>K.windowUnit(b,TAN,TAN2,{w:1.2}));onWall(b,'left',X1-6.8,3.5,Z0,b=>K.louvre(b,1.2,1.0,DARK,TAN2));for(const u of[7.1,10.1])onWall(b,'back',X0,3.45,Z0+u,b=>K.windowUnit(b,TAN,TAN2,{w:1.2,out:.4}));
  onWall(b,'back',X0,F,Z0+2.475,b=>K.door(b,TAN,TAN2));
  b.at(X0-.45,S,Z0+5.05,0,PI/2,0);K.stairs(b,7,TAN2,DARK,{rise:(F-S)/7,run:.27,w:.76,rails:[-1]});b.pop();b.box(X0-.45,F-.03,Z0+2.45,.84,.06,1.45,.008,DARK);for(const z of[1.8,3.1])b.box(X0-.80,(S+F)/2-.03,Z0+z,.07,F-S-.06,.07,.008,TAN2);K.railing(b,[[X0-.84,F,Z0+3.12],[X0-.84,F,Z0+1.76],[X0-.10,F,Z0+1.76]],TAN2,{kick:false});
  // meter boxes on the back and the left side
  onWall(b,'back',X0-.045,0,Z0+12.3,b=>{b.box(0,2.6,.10,.7,1.0,.20,.016,TAN2);b.box(0,2.6,.205,.58,.86,.012,.006,TAN);K.line(b,[[-.2,3.1,.08],[-.2,5.8,.08]],.028,STEEL);K.line(b,[[.1,3.1,.08],[.1,5.8,.08]],.028,STEEL)});
}

function roof(b){
  const L=Z1-Z0+.70,over=.45,w=SL+over,strips=[[1.9,2.9],[6.6,7.6],[11.2,12.2]];
  for(const s of[1,-1]){const x=XR+s*(cos(pitch)*w),y=RIDGE+.09-sin(pitch)*w;b.at(x,y,s>0?Z1+.35:Z0-.35,-(PI/2-pitch),s*PI/2,0);
    let u=0;for(const[a,c]of[...strips,[L,L]]){if(a>u)K.profiled(b,u,a,0,w,ROOF,{pitch:.42,depth:.05});if(c>a)K.profiled(b,a,c,0,w,SKY,{pitch:.33,depth:.045});u=c}
    b.box(L/2,w/2,-.05,L,w,.08,.01,TAN2);for(const v of[.12,1.6,3.1])board(b,L/2,v,.052,L-.02,.03,.012,shade(ROOF,.6));b.pop()}
  // raised vent along the ridge with slats on both sides
  const V0=Z0+1.4,V1=Z1-1.4,m=(V0+V1)/2,n=V1-V0;b.box(XR,RIDGE+.28,m,1.05,.50,n,.02,TAN2);b.prism([[-.80,.50],[.80,.50],[0,.80]].map(([x,y])=>[XR+x,RIDGE+y]),V0-.15,V1+.15,.02,ROOF);
  for(const s of[1,-1])for(let i=0;i<7;i++)onWall(b,s>0?'front':'back',XR+s*.525,RIDGE+.27,V0+(i+.5)*n/7,b=>{board(b,0,0,.004,n/7-.18,.34,.006,HOLE);for(let j=0;j<4;j++)b.at(0,-.13+j*.087,.03,.65,0,0),board(b,0,0,0,n/7-.18,.008,.085,TAN2),b.pop()});
  // roof edge trims, walkway to the vent, fixed ladder up the back
  for(const z of[Z0-.35,Z1+.35])for(const s of[-1,1]){const x=XR+s*cos(pitch)*w,y=RIDGE+.09-sin(pitch)*w;K.beam(b,[XR,RIDGE+.10,z],[x,y+.01,z],.20,.05,TAN2,[0,0,1],.01)}
  onWall(b,'back',X0-.10,0,Z0+5.0+1.3,b=>K.ladder(b,S+.2,EAVE+1.1,TAN2,{cage:2.6}));
  // whip aerial, lamps over the front
  b.at(XR,RIDGE+.4,Z0+.7);K.whip(b,3.2,.05);b.pop();
}

// the room behind the doors. Each strip gets darker further in, where little daylight reaches
function inside(b){
  const x0=X0+.20,x1=X1-.17,z0=Z0+.18,z1=Z1-.18,h=EAVE-.12,n=6,step=(x1-x0)/n,k=i=>.34+.10*i;
  for(let i=0;i<n;i++){const x=x0+(i+.5)*step,q=k(i);b.box(x,F-.022,(z0+z1)/2,step-.004,.05,z1-z0,.002,shade(CONCRETE,q*.85));b.box(x,h,(z0+z1)/2,step,.05,z1-z0,.002,shade(ROOF,q*.55));
    for(const z of[z0,z1])b.box(x,(F+h)/2,z,step-.004,h-F,.04,.002,shade(SHEET,q*.85));
    b.box(x-step/2+.1,h-.22,(z0+z1)/2,.12,.30,z1-z0,.010,shade(TAN2,q*.7));for(const z of[z0+.12,z1-.12])b.box(x-step/2+.1,(F+h)/2,z,.16,h-F,.18,.010,shade(TAN2,q*.75))}
  b.box(x0,(F+h)/2,(z0+z1)/2,.04,h-F,z1-z0,.002,shade(SHEET,.32));b.box(X1-.17,(DH+h)/2,(z0+z1)/2,.02,h-DH,z1-z0,.002,shade(TAN2,.5));
  // walkway lines on the floor
  for(const z of[DOORS[0]-1.35,DOORS[0]+1.35,DOORS[1]+1.35])board(b,-4.0,F+.006,z,3.4,.004,.09,shade(AMBER,.7));
  // racks across the back, facing the doors, and one end-on at each side
  const M=[OLV,CAN2,CARTON,CANV];onWall(b,'front',x0+2.6,F,(DOORS[0]+DOORS[1])/2,b=>K.palletRack(b,4,3,{k:.66,mats:M,seed:3,gap:1.45}));
  onWall(b,'right',-4.6,F,z0+.15,b=>K.palletRack(b,1,3,{k:.75,mats:M,seed:8,gap:1.45}));onWall(b,'left',-4.6,F,z1-.15,b=>K.palletRack(b,1,3,{k:.75,mats:M,seed:12,gap:1.45}));
  // goods waiting on the floor, a pallet jack
  for(const[x,z,r,t,s]of[[-5.1,-2.0,.05,'cartons',5],[-5.2,-5.4,-.06,'sacks',7],[-4.9,1.55,.04,'ammo',9]]){b.at(x,F,z,0,r,0);K.palletLoad(b,t,{seed:s,mats:t==='cartons'?[shade(CARTON,.75)]:[shade(OLV,.75),shade(CAN2,.75)]});b.pop()}
  for(const x of[-3.4,-5.4])for(const z of DOORS){b.at(x,h-.40,z,0,PI/2,0);K.striplight(b,1.5);b.pop();for(const s of[-.6,.6])b.bar([x,h-.38,z+s],[x,h,z+s],.006,DARK,4)}
}

function dock(b){
  const L=Z1-Z0;
  // platform with a steel edge, buffers, a dock leveller in line with the truck bay
  b.box((X1+DX)/2+.02,(S+F)/2,(Z0+Z1)/2,DX-X1+.04,F-S,L+.10,.02,CONCRETE);b.box(DX+.03,F-.07,(Z0+Z1)/2,.07,.16,L+.10,.010,STEEL);for(let i=0;i<4;i++)b.box((X1+DX)/2,F+.001,Z0+(i+1)*L/5,DX-X1-.1,.004,.02,.001,CONCRETE_DARK);
  b.box(-.93,F+.012,BZ,2.10,.030,2.05,.006,mix(STEEL,TAN2,.4,{p:.6,m:.35}));for(let i=0;i<9;i++)board(b,-1.75+i*.2,F+.029,BZ,.05,.006,1.8,DARK);b.box(.17,F+.02,BZ,.22,.030,1.95,.008,STEEL);
  for(let i=0;i<18;i++){const z=BZ-2.4+(i+.5)*4.8/18;if(abs(z-BZ)>1.03)board(b,-.03,F+.003,z,.22,.006,.262,i%2?DARK:AMBER)}
  for(const s of[-1,1]){for(const y of[S+.62,S+.94])b.box(DX+.13,y,BZ+s*.80,.18,.26,.34,.03,RUB);b.box(DX+.05,S+.78,BZ+s*.80,.04,.70,.44,.006,DARK);b.box(DX+.09,(S+F)/2,BZ+s*1.52,.10,F-S-.05,.10,.01,AMBER)}
  for(const s of[-1,1]){b.box(DX+.35,S+.09,BZ+s*1.05,.30,.18,.62,.03,shade(CONCRETE,.8))}
  // steps up from the yard, railings round the open edges
  b.at(DX+7*.27+.05,S,3.25,0,PI,0);K.stairs(b,7,TAN2,DARK,{rise:(F-S)/7,run:.27,w:1.0});b.pop();
  const e=DX-.06;K.railing(b,[[e,F,Z1-.05],[e,F,3.80]],TAN2);K.railing(b,[[e,F,2.70],[e,F,.75]],TAN2);K.railing(b,[[e,F,-4.55],[e,F,Z0],[X1+.1,F,Z0]],TAN2);
  // concrete ramp for the forklifts, at the right-hand end
  const r0=Z1+.02,r1=9.35,x0=X1+.02,x1=DX;b.loft([[x0,S-.02,r0],[x1,S-.02,r0],[x1,S-.02,r1],[x0,S-.02,r1]],[[x0,F,r0],[x1,F,r0],[x1,S+.02,r1],[x0,S+.02,r1]],.006,shade(CONCRETE,.94));
  const ry=z=>F+(S+.02-F)*(z-r0)/(r1-r0);for(let i=0;i<13;i++){const z=r0+.3+i*.34;b.at((x0+x1)/2,ry(z)+.004,z,atan2(F-S-.02,r1-r0),0,0);board(b,0,0,0,2.0,.008,.05,CONCRETE_DARK);b.pop()}
  for(const x of[x0+.07,x1-.07]){K.beam(b,[x,F+.07,r0],[x,S+.09,r1],.16,.13,AMBER,[1,0,0],.012);for(let i=0;i<5;i++){const z=r0+.1+i*1.12;b.bar([x,ry(z),z],[x,ry(z)+1.1,z],.021,TAN2,7)}for(const q of[1.1,.58])b.bar([x,ry(r0+.1)+q,r0+.1],[x,ry(r0+4.58)+q,r0+4.58],q>1?.022:.015,TAN2,7)}
  // canopy over the dock: tapered brackets, sheet roof, a sign board on the edge
  const y0=5.10,y1=4.92,xe=.75;for(let i=0;i<6;i++){const z=Z0+.35+i*(L-.7)/5;b.prism([[X1,y0-.62],[X1+.10,y0-.62],[xe,y1-.14],[xe,y1-.02],[X1,y0-.02]],z-.06,z+.06,.010,TAN2)}
  b.at((X1+xe)/2,(y0+y1)/2+.02,(Z0+Z1)/2,0,0,-atan2(y0-y1,xe-X1)).box(0,0,0,xe-X1+.05,.05,L+.10,.008,TAN2).pop();b.at(xe+.05,y1+.045,Z1+.05,-(PI/2-atan2(y0-y1,xe-X1)),PI/2,0);K.profiled(b,0,L+.10,0,hypot(xe-X1,y0-y1)-.02,ROOF,{pitch:.42,depth:.045});b.box((L+.10)/2,.03,.018,L+.08,.03,.036,.004,shade(ROOF,.6));b.pop();
  b.box(xe+.06,y1-.02,(Z0+Z1)/2,.09,.26,L+.16,.012,TAN2);b.box(xe+.14,y1+.12,BZ,.07,.74,4.9,.012,shade(DARK,1.1));for(const s of[-1,1])b.box(xe+.09,y1+.12,BZ+s*2.0,.06,.5,.10,.008,DARK);
  for(const z of[-6.6,-1.9,2.6]){b.at(-.7,y0-.12,z,0,PI/2,0);K.striplight(b,1.4);b.pop()}
  // rail the two doors hang from, stops, hood; door frames; lamps and boxes on the wall
  const xr=X1+.17,yr=DH+.17;b.box(X1+.11,yr+.10,-1.95,.24,.05,13.2,.008,TAN2);b.box(X1+.22,yr+.03,-1.95,.03,.17,13.2,.006,TAN2);b.box(xr-.03,yr,-1.95,.05,.05,13.1,.004,STEEL);for(let i=0;i<9;i++)b.box(X1+.08,yr+.02,-8.3+i*1.58,.10,.14,.08,.008,DARK);
  for(const z of DOORS)for(const s of[-1,1])b.box(X1+.03,(F+DH)/2,z+s*(DW/2+.05),.10,DH-F,.12,.010,TAN2);for(const z of DOORS)b.box(X1+.03,DH+.05,z,.10,.12,DW+.22,.010,TAN2);board(b,X1+.10,F+.012,-1.95,.05,.02,13.0,STEEL);
  // red fire box at the far end
  b.at(-1.95,F,-8.75);K.crate(b,.4,.55,.4,RED);b.pop();
}

function yard(b){
  // lean-to along the right side: posts, rafters, sheet roof, racks against the warehouse wall
  const x0=X0+.05,x1=-2.55,z1=9.05,yh=4.95,yl=3.95,n=4,a=atan2(yh-yl,z1+.3-Z1),w=hypot(yh-yl,z1+.3-Z1);
  for(let i=0;i<n;i++){const x=x0+.12+i*(x1-x0-.24)/(n-1);b.box(x,(S+yl)/2,z1,.16,yl-S,.16,.012,TAN2);b.box(x,S+.02,z1,.36,.04,.36,.008,DARK);K.beam(b,[x,yh-.12,Z1],[x,yl-.06,z1+.2],.16,.10,TAN2,[1,0,0],.010);K.beam(b,[x,yl-.9,z1],[x,yl+.05,z1-.95],.08,.08,TAN2,[1,0,0],.008);b.bar([x,S+.3,z1],[x,S+.31,z1],.10,DARK,6)}
  b.at(x0-.12,yl+.02,z1+.32,-(PI/2-a),0,0);K.profiled(b,0,x1-x0+.24,0,w,ROOF,{pitch:.42,depth:.045});b.box((x1-x0+.24)/2,.03,.018,x1-x0+.22,.03,.036,.004,shade(ROOF,.6));b.box((x1-x0+.24)/2,w/2,-.035,x1-x0+.24,w,.05,.008,TAN2);b.pop();b.box((x0+x1)/2,yl-.04,z1+.02,x1-x0,.18,.08,.010,TAN2);
  onWall(b,'right',(x0+x1)/2,S,Z1+.10,b=>K.palletRack(b,2,3,{mats:[OLV,CARTON,CAN2,CANV],seed:21,gap:1.32,k:.9}));
  // wire fence at the back of the lean-to
  for(let i=0;i<12;i++)b.bar([x0,S+.1,Z1+.3+i*.38],[x0,yl-.1,Z1+.3+i*.38],.007,STEEL,3);for(let i=0;i<9;i++)b.bar([x0,S+.15+i*.43,Z1+.1],[x0,S+.15+i*.43,z1],.007,STEEL,3);
  // open container, with cases and cartons inside
  b.at(3.7,S,-5.72);K.freightContainer(b,TAN,TAN2,{open:3.0});for(const[x,z,y,W,h,d,m]of[[2.1,-.55,0,1.0,.8,.95,OLV],[2.1,-.55,.82,1.0,.7,.95,CAN2],[2.15,.55,0,1.0,.62,.95,CARTON],[2.1,.55,.64,.9,.55,.9,CARTON],[1.0,-.5,0,1.0,1.0,1.0,OLV],[1.0,.55,0,1.0,1.3,.95,CAN2],[1.95,.55,1.2,.7,.4,.7,OLV]]){b.at(x,.16+y,z);K.crate(b,W,h,d,shade(m,.7));b.pop()}b.pop();
  // slings, chocks and a cargo net on the ground beside the marked square
  b.at(10.55,S,3.05,0,.1,0);K.crate(b,.9,.5,.55,OLV);b.pop();for(let i=0;i<4;i++)K.torus(b,9.75,S+.04+i*.045,2.75,.26-i*.02,.028,i%2?STRAP:CAN2,PI/2,0,0,16);
  // traffic barriers across the end of the container row, posts by the kerb
  for(const z of[-8.55,-6.55])b.at(10.95,S-.02,z).prism([[-.30,0],[.30,0],[.30,.08],[.13,.33],[.08,.82],[-.08,.82],[-.13,.33],[-.30,.08]],-.95,.95,.02,CONCRETE).pop();
  for(const z of[.72,-4.52]){b.at(10.75,S-.02,z);K.bollard(b,TAN2);b.pop()}for(const z of[4.9,9.35]){b.at(DX+.35,S-.02,z);K.bollard(b,TAN2);b.pop()}
  // broom cupboard, bins, fuel for the forklifts
  for(const[x,z]of[[10.4,-9.1],[9.75,-9.15]])K.barrel(b,x,S,z,OLV);
}

// one door leaf, drawn shut. It hangs on two rollers
function leaf(z){const b=new Builder(),x=X1+.17,w=DW+.20,h=DH-F+.10,y=F+.05+h/2;b.box(x,y,z,.05,h,w,.006,TAN2);onWall(b,'front',x+.026,0,z+w/2-.08,b=>K.profiled(b,0,w-.16,F+.14,F+h-.04,TAN,{pitch:.25,depth:.028}));
  for(const s of[-1,1])b.box(x+.03,y,z+s*(w/2-.05),.05,h,.10,.010,TAN2);for(const q of[-h/2+.05,h/2-.05])b.box(x+.03,y+q,z,.05,.10,w,.010,TAN2);b.box(x+.045,F+1.15,z,.035,.10,w-.2,.008,TAN2);
  for(const s of[-1,1]){b.box(x,DH+.14,z+s*1.05,.035,.24,.12,.006,DARK);b.at(x-.02,DH+.225,z+s*1.05).cyl(-.03,.03,.055,STEEL,12,.004).pop()}
  b.tube([[x+.05,F+.85,z-DW/2+.10],[x+.12,F+.85,z-DW/2+.10],[x+.12,F+1.25,z-DW/2+.10],[x+.05,F+1.25,z-DW/2+.10]],.014,STEEL,6);b.box(x+.058,F+2.35,z,.012,.42,.60,.004,GLASS);for(const s of[-1,1])b.box(x+.06,F+2.35,z+s*.33,.02,.54,.06,.004,TAN2);for(const s of[-1,1])b.box(x+.06,F+2.35+s*.24,z,.02,.06,.72,.004,TAN2);
  return b.geometry()}

// ventilator that turns in the wind, drawn about its own axis
function ventilator(){const b=new Builder(),r=.36,n=18;b.post(0,0,0,.30,.05,DARK,20,.006);for(let i=0;i<n;i++){const a=i/n*2*PI,p=(t,g)=>{const R=.12+(r-.12)*sin(PI*(.12+t*.80))**.6;return[cos(a+g)*R,.05+t*.50,sin(a+g)*R]};K.surface(b,(u,v)=>p(v,.55*v+u*.26),1,6,shade(WHT,.55,{r:.45,m:.5}),true)}b.post(0,.52,0,.17,.05,shade(WHT,.6,{r:.5}),18,.015);return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['warehouse',warehouse],['roof',roof],['dock',dock],['inside',inside],['yard',yard],['weighbridge',weighbridge]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)}),H=2.594;
  copies('container_red',shape(b=>K.freightContainer(b,RUST,shade(RUST,.7))),[[3.7,S,-8.25],[3.7,S+H,-5.72,PI]]);
  copies('container_grey',shape(b=>K.freightContainer(b,GREY,shade(GREY,.7))),[[3.7,S+H,-8.25]]);
  copies('container_tan',shape(b=>K.freightContainer(b,TAN,TAN2)),[[3.7,S+H*2,-8.25,PI]]);
  copies('container_small',shape(b=>K.freightContainer(b,K.still(OLV,.8),shade(OLV,.7),{L:2.991})),[[8.35,S,-8.25],[8.35,S+H,-8.25]]);
  copies('forklift',shape(b=>K.forkliftTruck(b,mix(AMBER,TAN,.2,{r:.6,m:0,p:.8}),DARK,{lift:.09})),[[9.55,S,-5.6,PI],[-1.0,F,3.35,PI/2]]);
  const P=(n,k,o,l)=>copies('pallet_'+n,shape(b=>K.palletLoad(b,k,o)),l);
  P('cartons','cartons',{mats:[CARTON],seed:2},[[1.25,S,5.0,.06],[2.75,S,7.75,-.05],[-.95,F,1.35,PI/2+.02]]);
  P('ammo','ammo',{seed:4},[[1.3,S,6.4,-.04],[2.7,S,5.0,.05],[7.62,S,-5.6,0],[-1.1,F,-6.9,.05]]);
  P('drums','drums',{mats:[OLV,PAINT.usa.dark],seed:6},[[1.25,S,7.8,.03],[-4.0,S,8.2,.1]]);
  P('covered','tarp',{mats:[on(CAN2,CANVAS)],seed:8},[[2.75,S,6.35,-.03],[-5.6,S,8.2,-.05],[2.0,S,9.0,-.06],[-1.0,F,-8.25,.02]]);
  P('empty','empty',{seed:9},[[-8.9,S,8.0,.06],[-7.3,S,8.1,-.04]]);
  copies('floodlight',shape(b=>K.floodlight(b,5.6,TAN2)),[[4.0,S,9.35,.6],[.40,S,-9.38,-.5]]);
  // sliding doors: the left one goes left, the right one goes right
  const moving=DOORS.flatMap((z,i)=>K.slidingPart(root,mk(leaf(z),''),i?'door_right':'door_left',[X1+.17,F+1.5,z],[0,0,i?1:-1],[1,0,0],i?3.02:3.20));
  const g=ventilator(),radars=[-6.5,-2.2,2.1].map((z,i)=>{const s=new THREE.Group(),x=XR+2.35;s.name='ventilator_'+(i+1);s.position.set(x,RIDGE+.09-(x-XR)*Math.tan(pitch)+.20,z);s.add(mk(g,s.name+'_mesh'));root.add(s);return{node:s,name:s.name,axis:'y',speed:2.2+i*.35}});
  root.add(mk(shape(b=>{for(const z of[-6.5,-2.2,2.1]){const x=XR+2.35,y=RIDGE+.09-(x-XR)*Math.tan(pitch);b.post(x,y-.12,z,.27,.33,TAN2,20,.008);b.at(x,y+.03,z,0,0,-pitch).box(0,0,0,.95,.05,.90,.012,TAN2).pop()}}),'ventilator_bases'));
  // markings
  const ink='#e2d8bc',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(t,w,h,x,y,z,r,seed)=>{const d=decal(text(t),w,h,512,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put('SUPPLY',2.7,.62,.9265,5.04,BZ,PI/2,3);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(11.9,0,BZ);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,radars}}
