// USA Barracks: makes soldiers. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at deployed camps: 20-foot living modules set side by side and stacked two high
// under one metal roof, a steel gallery with outside stairs, an air conditioner for every room, cleaning benches under netting,
// a pull-up frame, a small sandbagged training corner and a painted square where platoons line up.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,on,CONCRETE as CAST_SHEET,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'usa-barracks',name:'Barracks',faction:'usa',kind:'building',
  what:'Barracks. Makes soldiers',place:30,
  size:{hull:18.0,width:19.6},  // our own design size: the concrete slab
  contact:[9.0,9.8],            // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:25,look:3.4,soft:2.2},
  sources:['https://www.seabox.com/products/detail/SB861.9.CHU-2M-accommodations-module-2m','https://www.army.mil/article/263726/usag_wiesbaden_containerized_housing_units_provide_soldier_billeting_solutions','https://www.mod-sales.com/stock/hesco-concertainer-mil-1'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real building. Each living module follows the published outside size of a 20-foot housing unit (6.10 x 2.44 x 2.90 m) and the earth baskets follow theirs. Everything else is our own estimate',
    'Only the bunk room behind the double door has an inside. The other rooms are closed, with dark glass',
    'The room doors, the stairs and the targets do not move',
    'Lamps are pale surfaces. They do not give off light',
    'The flag, the towels and the netting do not move in the wind',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),PANEL=PAINT.usa.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const {shade,mix,onWall}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),{PI}=Math,SACK=on(K.SANDBAG,CANVAS),NAVY=shade(GLASS,2.0,{r:.95,m:0}),STRIPE=shade(RED,1.25,{r:.95}),CLOTHWHITE=shade(WHT,.85,{r:.95}),MARK=shade(WHT,.62,{r:.95,p:.5}),ROOFING=mix(TAN,WHT,.22,{r:.8,p:.5});

// ---------- the main sizes
const S=.16;                                // top of the slab
const BAY=2.44,N=7,Z=BAY*N/2;               // seven modules side by side
const XF=-1.0,XB=XF-6.10,XG=.55;            // front and back of the modules, outer edge of the gallery
const H=2.90,F1=S+H+.06,TOP=F1+H;           // module height, gallery level, top of the upper modules
const DW=2.0,DH=2.42;                       // double door: width, top of the opening above the slab
const RIDGE=[(XB+XG)/2,TOP+1.18];           // ridge of the roof
const LX=1.70;                              // outer edge of the stair landing
const HX=XF+.13;                            // door hinges
const NS=17,RUN=.27,RISE=(F1-S)/NS;         // stairs
const ZL=2.55,ZS=3.70;                      // landing of the front stairs
const mid=i=>Z-BAY*(i+.5);                  // middle of module i, counted from the right

function slab(b){
  b.prism([[-9.7,-.7],[8.3,-.7],[8.3,.02],[7.8,S],[-9.7,S]],-9.8,9.8,.03,CONCRETE);
  for(const x of[-7.6,1.9,4.9])b.box(x,S+.001,0,.03,.006,19.5,.001,CONCRETE_DARK);for(const z of[-6.4,-2.2,2.2,6.4])b.box(4.8,S+.001,z,5.9,.006,.03,.001,CONCRETE_DARK);
  // square where a platoon lines up: a painted border and a mark for each man
  for(const z of[-6.1,2.0])b.box(5.1,S+.003,z,4.6,.006,.09,.001,MARK);for(const x of[2.8,7.4])b.box(x,S+.003,-2.05,.09,.006,8.2,.001,MARK);
  for(let i=0;i<4;i++)for(let j=0;j<8;j++)for(const s of[-1,1])b.at(3.4+i*1.1,S+.004,-5.55+j*1.0+s*.10,0,s*-.25,0).fan([[.14,-.045],[-.14,-.045],[-.14,.045],[.14,.045]].map(([x,z])=>new THREE.Vector3(x,0,z)),Array(4).fill(new THREE.Vector3(0,1,0)),MARK,0),b.pop();
}

// the stacked modules
function block(b){
  // front and back: one insulated core with painted panels on it, cut round every door and window
  const strip=(b,u0,u1,v0,v1)=>{b.box((u0+u1)/2,(v0+v1)/2,.0225,u1-u0-.010,v1-v0-.010,.045,.010,TAN)};
  onWall(b,'front',XF,0,Z,b=>{for(const y of[S,F1])for(let i=0;i<N;i++){const u=i*BAY,e=u+BAY;if(y===S&&i>1&&i<5)continue;for(const q of[[u,u+.32,0,H],[u+1.20,u+1.33,0,H],[u+.32,u+1.20,2.06,H],[u+1.33,u+2.27,0,1.05],[u+1.33,u+2.27,1.97,H],[u+2.27,e,0,H]])strip(b,q[0],q[1],y+q[2],y+q[3])}
    for(const s of[0,1]){const u=2*BAY,m=q=>s?2*Z-q:q,B=(p,q,v0,v1)=>strip(b,Math.min(m(p),m(q)),Math.max(m(p),m(q)),S+v0,S+v1);B(u,u+.45,0,H);B(u+.45,u+1.75,0,1.05);B(u+.45,u+1.75,1.95,H);B(u+1.75,Z-DW/2,0,H)}strip(b,Z-DW/2,Z+DW/2,S+DH,S+H);
    b.box(Z,F1+H/2,-.11,2*Z,H,.22,.004,TAN2);for(const s of[-1,1])b.box(Z+s*(Z+DW/2)/2,S+H/2,-.11,Z-DW/2,H,.22,.004,TAN2);b.box(Z,S+(DH+H)/2,-.11,DW+.02,H-DH,.22,.004,TAN2)});
  onWall(b,'back',XB,0,-Z,b=>{for(const y of[S,F1]){b.box(Z,y+H/2,-.11,2*Z,H,.22,.004,TAN2);for(let i=0;i<N;i++){const u=i*BAY;for(const q of[[u,u+.72,0,H],[u+.72,u+1.72,0,1.25],[u+.72,u+1.72,1.95,H],[u+1.72,u+BAY,0,H]])strip(b,q[0],q[1],y+q[2],y+q[3])}}});
  // module ends: ribbed steel between corner posts
  for(const s of[-1,1])for(const y of[S,F1])onWall(b,s>0?'right':'left',(XF+XB)/2,y,s*Z-s*.03,b=>{b.box(0,H/2,-.12,6.0,H,.2,.004,TAN2);b.at(0,.14,-.02);K.ribbedWall(b,5.84,H-.28,TAN);b.pop();for(const y of[.07,H-.07])b.box(0,y,0,5.9,.14,.10,.012,TAN2)});
  // steel frame of every module: posts and level beams, with lifting blocks at the corners
  for(let i=0;i<=N;i++)for(const y of[S,F1]){const z=Z-i*BAY;for(const x of[XF+.03,XB-.03]){b.box(x,y+H/2,z,.12,H,.16,.012,TAN2);for(const q of[.06,H-.06])b.box(x+(x>XB+1?.02:-.02),y+q,z,.14,.12,.18,.012,DARK)}}
  for(const x of[XF+.045,XB-.045])for(const y of[S+H-.05,F1+.07,TOP-.05])b.box(x,y,0,.09,.13,2*Z,.012,TAN2);b.box((XF+XB)/2,S+H+.03,0,6.0,.08,2*Z-.05,.005,DARK);
}

// one room front: door, window, air conditioner. Drawn once for each floor, because paint wears by height
function roomFront(b,y){onWall(b,'front',XF,y,0,b=>{b.at(-.46,0,0);K.door(b,TAN,TAN2,{w:.88,h:2.06,side:1});b.pop();b.at(.58,1.51,0);K.windowUnit(b,TAN,TAN2,{w:.94,h:.92,n:2,out:.38});b.box(-.235,.02,.012,.40,.86,.006,.001,shade(WHT,.34,{r:.9}));b.pop();b.at(.58,.55,.02);K.wallUnit(b,TAN,DARK);b.pop();
  b.box(-.46,.012,.36,.70,.02,.42,.004,RUB)})}

function gallery(b){
  // deck: two long beams, cross beams, open steel flooring in panels
  const D=XG-XF-.05,xm=(XF+.05+XG)/2,za=-Z-1.16;
  for(const x of[XF+.16,XG-.05])b.box(x,F1-.16,(Z+za)/2,.10,.20,Z-za,.010,TAN2);
  for(let i=0;i<=14;i++)b.box(xm,F1-.13,Z-.05-i*(2*Z-.1)/14,D-.1,.12,.07,.006,TAN2);
  for(let i=0;i<14;i++){const z=Z-(i+.5)*2*Z/14;b.box(xm,F1-.025,z,D,.05,2*Z/14-.012,.006,DARK);for(let k=0;k<5;k++)b.box(XF+.18+k*.29,F1+.004,z,.025,.012,2*Z/14-.05,.002,STEEL)}
  b.box(xm,F1-.025,(-Z+za)/2,D,.05,1.14,.006,DARK);b.box((XG+LX)/2,F1-.025,(ZL+ZS)/2,LX-XG,.05,ZS-ZL,.006,DARK);b.box((XG+LX)/2,F1-.11,(ZL+ZS)/2,LX-XG,.12,ZS-ZL-.02,.008,TAN2);
  // posts from the slab to the roof, with feet and knee braces
  for(let i=0;i<=N;i++){const z=Math.max(-Z+.08,Math.min(Z-.08,Z-i*BAY));b.box(XG-.05,(S+TOP+.10)/2,z,.10,TOP+.10-S,.10,.012,TAN2);b.box(XG-.05,S+.015,z,.26,.03,.26,.006,DARK);for(const s of[-1,1])for(const y of[F1-.26,TOP+.08])if(Math.abs(z+s*.5)<Z)b.bar([XG-.05,y-.5,z],[XG-.05,y,z+s*.5],.022,TAN2,6)}
  b.box(XG-.05,TOP+.14,0,.12,.16,2*Z+.1,.012,TAN2);
  // stairs: one in front on the right, one along the left end
  b.at((XG+LX)/2+.02,S,ZS+NS*RUN,0,PI/2,0);K.stairs(b,NS,TAN2,DARK,{rise:RISE,run:RUN,w:1.05});b.pop();
  b.at(XF+.05-NS*RUN,S,-Z-.60);K.stairs(b,NS,TAN2,DARK,{rise:RISE,run:RUN,w:1.05});b.pop();
  for(const z of[ZL+.08,ZS-.08])b.box(LX-.08,(S+F1)/2-.05,z,.09,F1-S-.1,.09,.01,TAN2);K.line(b,[[LX-.08,S+.4,ZL+.08],[LX-.08,F1-.3,ZS-.08]],.016,TAN2);for(const x of[XF+.2,XG-.08])b.box(x,(S+F1)/2-.05,za+.08,.09,F1-S-.1,.09,.01,TAN2);
  // railings, with gaps where the stairs arrive
  const y=F1+.005,e=XG-.10;K.railing(b,[[e,y,ZL],[e,y,za+.06],[XF+.10,y,za+.06]],TAN2);K.railing(b,[[XF+.12,y,Z-.06],[e,y,Z-.06],[e,y,ZS]],TAN2);K.railing(b,[[e,y,ZL+.03],[LX-.06,y,ZL+.03],[LX-.06,y,ZS]],TAN2);
  // name board over the way in
  b.box(XG+.03,F1-.17,0,.05,.40,2.24,.010,TAN);for(const s of[-1,1])b.box(XG+.058,F1-.17,s*1.05,.012,.05,.05,.003,STEEL);
  // life on the gallery: towels over the rail, chairs, a crate for a table, boots by the doors
  for(const[z,w,a,m]of[[-1.0,.62,.75,CAN2],[-1.75,.55,.6,shade(WHT,.5,{r:.97})],[-5.3,.66,.8,OLV],[5.4,.6,.7,shade(CANV,1.1)],[7.6,.62,.62,CAN2]]){b.at(e,y+1.125,z,0,PI/2,0);K.drape(b,w,a,.4,m,z*3);b.pop()}
  for(const[i,q]of[[0,0],[2,.02],[3,-.03],[5,.02]])for(const s of[0,.11]){const z=mid(i)-.02+s;b.box(XF+.24+q,F1+.06,z,.28,.09,.09,.02,shade(CANV,.6));b.box(XF+.15+q,F1+.16,z,.11,.18,.09,.02,shade(CANV,.6))}
  for(const[z,r]of[[-3.55,.3],[-4.75,-.35]]){b.at(XF+.55,F1,z,0,r,0);b.box(0,.42,0,.44,.03,.44,.01,OLV);b.at(-.22,.70,0,0,0,.18).box(0,0,0,.03,.42,.44,.01,OLV).pop();for(const s of[-1,1]){b.bar([-.18,0,s*.21],[.18,.42,s*.21],.013,STEEL,5);b.bar([.20,0,s*.21],[-.20,.50,s*.21],.013,STEEL,5);b.bar([-.19,.42,s*.21],[-.27,.92,s*.21],.013,STEEL,5)}b.pop()}
  b.at(XF+.45,F1,-4.15);K.crate(b,.46,.42,.40,OLV);b.pop();b.post(XF+.42,F1+.42,-4.10,.035,.12,STEEL,10);
}

function roof(b){
  const[rx,ry]=RIDGE,o=.38,xb=XB-o,xf=XG+.42,yb=TOP+.09,za=-Z-.40,zb=Z+.40,k=(ry-yb)/(rx-xb);
  // gable ends: panels, a vent, and the raking boards
  for(const s of[-1,1]){const z=s*(Z-.06);b.prism([[XB,TOP+.02],[XG,TOP+.02],[XG,yb+(xf-XG)*k],[rx,ry-.03],[XB,yb+(XB-xb)*k]],Math.min(z,z-s*.12),Math.max(z,z-s*.12),.01,TAN);for(let i=-2;i<=2;i++)b.box(rx+i*1.15,(TOP+ry-Math.abs(i)*1.15*k)/2,z+s*.012,.05,ry-TOP-Math.abs(i)*1.15*k-.1,.03,.005,TAN2);onWall(b,s>0?'right':'left',rx,TOP+.52,z+s*.02,b=>K.louvre(b,.86,.46,DARK,TAN2));
    for(const x of[xb,xf])K.beam(b,[x,yb+.0,s*(Z+.38)],[rx,ry,s*(Z+.38)],.05,.17,TAN2,[0,1,0],.008)}
  for(const q of[.12,.5,.88])for(const x of[xb,xf])b.box(x+(rx-x)*q,yb+(ry-yb)*q-.05,0,.08,.10,zb-za-.1,.006,TAN2);
  K.seamRoof(b,[xb,yb],[rx,ry],za,zb,ROOFING,shade(ROOFING,.93));K.seamRoof(b,[xf,yb],[rx,ry],za,zb,ROOFING,shade(ROOFING,.93));
  b.prism([[rx-.26,ry+.01],[rx+.26,ry+.01],[rx+.26,ry+.035],[rx,ry+.13],[rx-.26,ry+.035]],za-.02,zb+.02,.008,TAN2);
  // gutters and downpipes
  for(const[x,s]of[[xb,-1],[xf,1]]){b.box(x+s*.05,yb-.0,0,.13,.11,zb-za-.1,.012,TAN2);for(const z of[za+.25,zb-.25]){const w=s>0?XG+.05:XB-.10,zz=Math.sign(z)*(Z-.03-(s<0?.18:.0));K.line(b,[[x+s*.03,yb-.05,z],[w,yb-.42,zz],[w,S+.12,zz],[w+s*.14,S+.05,zz]],.035,TAN2,7)}}
  // ridge ventilators, waste pipes, aerials, a walkway of planks with a hatch
  for(const z of[-5.6,0,5.6]){b.box(rx,ry+.20,z,.50,.26,1.0,.02,TAN2);b.prism([[rx-.42,ry+.32],[rx+.42,ry+.32],[rx,ry+.52]],z-.62,z+.62,.012,TAN);for(const s of[-1,1])for(let i=0;i<3;i++)b.box(rx+s*.255,ry+.15+i*.06,z,.02,.022,.9,.003,DARK)}
  const at=(x,z)=>[x,yb+(ry-yb)*(1-Math.abs(x-rx)/(x<rx?rx-xb:xf-rx))+.06,z];
  for(const[x,z]of[[-5.6,-3.6],[-5.6,-1.2],[-5.5,3.7],[-1.0,6.9]]){const p=at(x,z);b.post(...p.map((v,i)=>i===1?v-.08:v),.055,.52,TAN2,12);b.post(x,p[1]+.42,z,.10,.05,DARK,12);b.post(x,p[1]-.05,z,.13,.08,DARK,14,.02)}
  {const p=at(-1.7,-3.0);b.at(p[0],p[1]-.05,p[2]);b.post(0,0,0,.028,.75,STEEL,8);b.at(0,.8,0,0,.6,.7);K.dish(b,.36,shade(WHT,.68,{r:.6}),TAN2);b.pop();b.pop()}
  {const p=at(-4.4,7.7);b.at(p[0],p[1]-.05,p[2]);b.post(0,0,0,.028,1.9,STEEL,8);for(const[y,l]of[[1.8,.42],[1.45,.55]]){b.bar([-l,y,0],[l,y,0],.012,STEEL,5);for(const u of[-1,-.4,.4,1])b.bar([u*l,y,-.24],[u*l,y,.24],.008,STEEL,4)}b.pop()}
}

// the bunk room soldiers walk out of
function bunkRoom(b){
  const x0=-6.55,x1=XF-.22,z1=BAY*1.5-.12,h=S+2.72,D=(m,q)=>shade(m,q),PALE=shade(TAN,1.25);
  K.room(b,x0,x1,-z1,z1,S,h,{floor:shade(CONCRETE_DARK,1.25),low:TAN2,high:PALE,ceil:shade(WHT,.62,{r:.95}),line:DARK,dado:S+1.15,dim:.55,lit:.98});
  // reveal between the outer wall and the room
  for(const s of[-1,1]){b.box(XF-.12,(S+S+DH)/2,s*(DW/2+.03),.24,DH,.06,.006,TAN2);b.box(XF-.235,(S+h)/2,s*(DW/2+(z1-DW/2)/2+.03),.03,h-S,z1-DW/2,.004,D(TAN,.8))}b.box(XF-.12,S+DH+.02,0,.24,.05,DW+.1,.006,TAN2);b.box(XF-.235,(S+DH+h)/2,0,.03,h-S-DH,DW+.2,.004,D(TAN,.8));b.box(XF-.10,S+.012,0,.34,.025,DW,.004,STEEL);
  // back wall: rifle rack in the middle, lockers either side, notice board above
  onWall(b,'front',x0+.03,S,0,b=>{b.box(0,.62,.02,1.36,1.05,.03,.006,D(WHT,.50));K.rifleRack(b,8,D(TAN2,.7));b.at(-1.75,0,0);K.lockers(b,4,D(OLV,1.0),D(OLV,.6),{seed:3});b.pop();b.at(1.75,0,0);K.lockers(b,4,D(OLV,1.0),D(OLV,.6),{seed:8});b.pop();b.box(0,1.75,.03,1.35,.75,.03,.006,D(CANV,.75));for(let i=0;i<7;i++)b.at(-.50+(i%4)*.33,1.90-(i>3)*.32,.05,0,0,(i%3-1)*.05).box(0,0,0,.22,.26,.006,.001,shade(WHT,.40+.07*(i%3),{r:.95})).pop();b.box(0,2.38,.05,.55,.16,.06,.01,D(RED,.8))});
  // a folded chair, kit bags and a cooler near the door
  b.at(-1.62,S,2.7);K.crate(b,.6,.42,.45,D(OLV,.9));b.pop();b.at(-1.62,S+.42,2.7,0,.3,0).bag(0,.14,0,.52,.28,.36,D(CAN2,.9),4,14).pop();b.at(-1.65,S,-2.75);b.box(0,.22,0,.44,.44,.66,.03,D(WHT,.55));b.box(0,.46,0,.46,.07,.68,.02,D(RED,.9));b.pop();
  for(const x of[-2.2,-4.1,-5.7])for(const z of[-1.0,1.0]){b.at(x,h-.02,z);K.striplight(b,1.2);b.pop()}b.box((x0+x1)/2,h-.16,-2.6,x1-x0-.2,.24,.40,.012,D(STEEL,.9));
  for(const s of[-1,1])K.line(b,[[x0+.05,h-.30,s*(z1-.06)],[x1-.05,h-.30,s*(z1-.06)]],.014,DARK,5);
}

function services(b){
  // windows and pipes at the back
  for(let i=0;i<N;i++)for(const y of[S,F1])onWall(b,'back',XB,y+1.60,-Z+(i+.5)*BAY,b=>K.windowUnit(b,TAN,TAN2,{w:1.0,h:.70,n:2,out:.34}));
  for(let i=0;i<N;i++){const z=-Z+i*BAY+.32;K.line(b,[[XB-.10,F1+.6,z],[XB-.10,S+.30,z],[XB-.10,S+.16,z+.12]],.045,TAN2,8);for(const y of[.9,2.2,3.5])b.box(XB-.09,S+y,z,.10,.04,.14,.005,DARK);b.tube([[XB-.05,S+2.75,z+.25],[XB-.12,S+2.4,z+.27],[XB-.12,S+.8,z+.30],[XB-.4,S+.5,z+.55]],.020,RUB,5,10)}
  b.box(XB-.12,S+2.75,0,.12,.10,2*Z-.5,.008,DARK);
  // ribbed end walls: name board, fire point, meter boxes
  b.box(-3.6,F1+1.62,Z+.035,2.5,.95,.05,.010,TAN);for(const s of[-1,1])for(const y of[-.4,.4])b.at(-3.6+s*1.17,F1+1.62+y,Z+.058,0,-PI/2,0).cyl(0,.012,.022,STEEL,6,.003).pop();
  onWall(b,'right',-1.75,S,Z,b=>{b.box(0,1.25,.05,.72,.95,.07,.010,RED);b.box(0,1.25,.09,.60,.83,.012,.004,shade(RED,.7));b.at(.16,.98,.17).post(0,0,0,.072,.44,RED,14,.03).post(0,.44,0,.02,.07,DARK,8).pop();K.torus(b,-.12,1.22,.14,.14,.022,shade(CANV,1.2),0,0,0,18);K.torus(b,-.12,1.22,.17,.10,.022,shade(CANV,1.1),0,0,0,16)});
  onWall(b,'right',-5.9,S,Z,b=>{b.box(0,1.3,.09,.62,.85,.18,.014,TAN2);b.box(0,1.3,.185,.52,.74,.012,.005,TAN);b.box(.18,1.3,.20,.03,.10,.02,.004,DARK);for(const u of[-.16,0,.16])K.line(b,[[u,.9,.08],[u,.05,.08]],.024,DARK,6);K.line(b,[[0,1.7,.08],[0,5.6,.08]],.022,STEEL,6)});
  // low crates and gas bottles in the strip beside the building
  b.at(-4.4,S,9.2,0,.04,0);K.crate(b,1.1,.5,.6,OLV);b.pop();b.at(-4.4,S+.5,9.18,0,-.06,0);K.crate(b,.8,.36,.5,CAN2);b.pop();
  // water tank behind the block on a frame
  b.at(-7.95,S,8.65);for(const s of[-1,1])for(const q of[-1,1])b.box(s*.42,.45,q*.62,.08,.9,.08,.008,TAN2);b.box(0,.92,0,1.0,.06,1.5,.01,TAN2);b.at(0,.96,0,0,PI/2,0);b.at(0,.48,0).cyl(-.75,.75,.47,shade(OLV,1.1),26,.05).pop();for(const u of[-.45,.45])K.torus(b,u,.48,0,.475,.014,STEEL,0,PI/2,0,26);b.pop();K.line(b,[[0,.9,-.5],[0,.35,-.5],[.7,.35,-.5]],.03,STEEL,7);b.pop();
}

function yard(b){
  // training corner: sandbags on two sides, steel targets, a firing bench of bags
  K.sandbags(b,[[2.6,-9.35],[7.4,-9.35],[7.4,-7.0]],7,{y:S,seed:21,seg:7,mat:SACK});K.sandbags(b,[[3.0,-7.15],[4.4,-7.15]],4,{y:S,seed:25,seg:7,mat:SACK});
  for(const[x,z,h,r]of[[6.75,-8.75,1.60,PI*.86],[6.85,-8.0,1.45,PI],[6.0,-8.95,1.55,PI*.62]]){b.at(x,S,z,0,r,0);K.target(b,shade(OLV,1.25),{h});b.pop()}
  b.at(3.6,S,-8.65,0,.1,0);K.crate(b,.9,.36,.42,OLV);b.pop();b.at(4.45,S,-8.8,0,-.2,0);K.crate(b,.6,.28,.34,CAN2);b.pop();b.at(2.85,S,-8.4,0,.5,0);K.jerryCan(b,OLV);b.pop();
  // pull-up frame at the end of the square, on a bed of sand
  b.box(2.05,S+.03,-6.2,1.5,.06,5.0,.02,shade(CANV,1.05,{r:.99}));for(const s of[-1,1])b.box(2.05+s*.78,S+.05,-6.2,.09,.12,5.1,.015,shade(CANV,.55));for(const s of[-1,1])b.box(2.05,S+.05,-6.2+s*2.5,1.6,.12,.09,.015,shade(CANV,.55));
  b.at(2.05,S+.05,-6.05,0,PI/2,0);K.pullUpFrame(b,TAN2,{bays:3,p:1.35});b.pop();
  // stores by the benches, barrels, rubbish bin
  for(const[x,z,w,h,d,m,y,r]of[[3.2,9.25,1.1,.55,.6,OLV,0,0],[3.2,9.25,.9,.36,.5,CAN2,.55,.08],[4.5,9.3,.9,.45,.55,TAN2,0,-.05]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const z of[8.95])K.barrel(b,7.1,S,z,OLV);for(const z of[-2.05,2.45]){b.at(7.55,S-.02,z);K.bollard(b,TAN2);b.pop()}
  // door mat, boot scraper, notice board on posts
  b.box(-.25,S+.012,0,.9,.024,1.7,.006,RUB);for(let i=0;i<5;i++)b.box(XF+.22+i*.05,S+.05,1.45,.012,.05,.5,.002,STEEL);b.box(XF+.32,S+.02,1.45,.32,.04,.56,.006,DARK);
  b.at(1.25,S,-3.0,0,PI/2,0);for(const s of[-1,1])b.box(s*.72,.95,0,.08,1.9,.08,.008,shade(CANV,.6));b.box(0,1.40,.02,1.42,.85,.05,.008,TAN2);b.box(0,1.40,.05,1.30,.73,.012,.003,shade(CANV,.8));for(let i=0;i<8;i++)b.at(-.47+(i%4)*.31,1.55-(i>3)*.32,.06,0,0,(i%3-1)*.04).box(0,0,0,.21,.26,.005,.001,shade(WHT,.55+.08*(i%3),{r:.95})).pop();b.at(0,1.93,.08,.35,0,0).box(0,0,0,1.7,.04,.42,.008,TAN2).pop();b.pop();
  // flag pole
  const fx=7.5,fz=-6.55;b.post(fx,S-.05,fz,.22,.30,CONCRETE,18,.03);b.post(fx,S+.2,fz,.055,8.3,shade(WHT,.7,{r:.5}),14,.01);b.post(fx,S+8.5,fz,.09,.12,MAT.brass,12,.05);b.bar([fx+.06,1.2,fz],[fx+.06,8.5,fz],.006,STRAP,4);
  b.at(fx-.05,S+6.75,fz,0,-.95,0);K.flag(b,2.6,1.45,(u,v)=>u<.4&&v>6/13?NAVY:Math.floor(v*13)%2?CLOTHWHITE:STRIPE,20,13,[...Array(9).keys()].flatMap(r=>[...Array(r%2?5:6).keys()].map(c=>[.4*(c+(r%2?1:.5))/6,6/13+7/13*(r+.5)/9,.045])));b.pop();
}

// one leaf of the double door, drawn shut. s: 1 for the right leaf, -1 for the left
function leaf(s){const b=new Builder(),w=DW/2-.012,z=s*(w/2+.006),y=S+DH/2+.01,h=DH-.05,x=XF+.05;
  b.box(x,y,z,.06,h,w,.010,TAN2);for(const q of[-1,1])b.box(x+q*.036,S+.55,z,.014,.80,w-.22,.010,TAN);for(const q of[-1,1]){b.box(x+q*.036,S+1.62,z,.016,.95,w-.30,.008,TAN2);b.box(x+q*.044,S+1.62,z,.010,.82,w-.42,.003,GLASS);for(const k of[-.2,.2])b.box(x+q*.05,S+1.62+k,z,.008,.02,w-.42,.002,DARK)}
  b.box(x+.04,S+.13,z,.014,.22,w-.06,.004,STEEL);for(const q of[-1,1])b.bar([x+q*.09,S+.95,z-s*(w/2-.13)],[x+q*.09,S+1.30,z-s*(w/2-.13)],.014,STEEL,7);for(const q of[-1,1])for(const k of[.97,1.28])b.bar([x,S+k,z-s*(w/2-.13)],[x+q*.09,S+k,z-s*(w/2-.13)],.010,STEEL,5);
  b.box(x-.055,S+1.08,z,.04,.05,w-.2,.008,STEEL);for(const k of[.3,1.2,2.1])b.post(HX,S+k-.08,s*(DW/2-.002),.020,.16,STEEL,9,.003);for(const k of[.3,1.2,2.1])b.box(HX-.045,S+k,s*(DW/2-.05),.07,.12,.09,.004,STEEL);if(s<0)b.box(x+.034,y,-.01,.012,h-.05,.07,.003,TAN2);return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['block',block],['roof',roof],['gallery',gallery],['bunk_room',bunkRoom],['services',services],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('room_front',shape(b=>roomFront(b,S)),[0,1,5,6].map(i=>[0,0,mid(i)]));copies('upper_room_front',shape(b=>roomFront(b,F1)),[...Array(N).keys()].map(i=>[0,0,mid(i)]));
  root.add(mk(shape(b=>{ // windows beside the double door, its frame, hood lamps and the name board
    onWall(b,'front',XF,S+1.50,Z-2*BAY-1.10,b=>K.windowUnit(b,TAN,TAN2,{w:1.3,h:.90,n:3,out:.38}));onWall(b,'front',XF,S+1.50,Z-4*BAY-1.35,b=>K.windowUnit(b,TAN,TAN2,{w:1.3,h:.90,n:3,out:.38}));
    onWall(b,'front',XF,S,0,b=>{K.frame(b,-DW/2,DW/2,0,DH,TAN2,{sill:false,w:.13,d:.17});for(const s of[-1,1]){b.at(s*1.36,2.12,0);K.bulkhead(b);b.pop()}b.box(-1.32,1.25,.05,.16,.24,.07,.010,DARK);b.box(-1.32,1.29,.088,.10,.07,.008,.002,WHT)})}),'entrance'));
  copies('bunk',shape(b=>K.bunk(b,{seed:4})),[[-2.75,S,2.52,PI/2],[-4.65,S,2.52,PI/2],[-2.75,S,-2.52,-PI/2],[-4.65,S,-2.52,-PI/2]]);
  copies('cleaning_bench',shape(b=>K.cleaningBench(b,TAN2,DARK)),[[3.7,S,4.6,PI/2],[3.7,S,7.2,PI/2],[6.1,S,4.6,PI/2],[6.1,S,7.2,PI/2]]);
  copies('basket_wall',shape(b=>K.basketWall(b,5,{seed:2,lip:true})),[[-9.05,S,-6.2,PI/2],[-9.05,S,-.6,PI/2],[-9.05,S,5.0,PI/2]]);
  copies('air_conditioner',shape(b=>K.acUnit(b,TAN,TAN2)),[[-7.75,S,-5.2,-PI/2],[-7.75,S,4.4,-PI/2]]);
  copies('generator',shape(b=>K.generator(b,TAN,TAN2)),[[-7.85,S,0-.4,PI/2]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.8,TAN2)),[[7.5,S,9.2,.6],[1.5,S,-9.2,-.3],[-9.2,S,9.2,PI-.4]]);
  root.add(mk(shape(b=>{const f=(u,v)=>[2.35+4.9*u,S+2.95-.30*Math.sin(PI*u)*Math.sin(PI*v)-.35*u+.10*Math.cos(u*4*PI),2.95+v*5.9];K.camoNet(b,f,[CAN2,CANV,TAN2,OLV],{n:2100});
    for(const u of[0,1])for(const v of[0,.5,1]){const p=f(u,v);b.bar([p[0],S,p[2]],[p[0],p[1]+.05,p[2]],.030,TAN2,7);b.post(p[0],S,p[2],.10,.03,DARK,10)}for(const u of[0,1])for(const v of[1]){const p=f(u,v);b.bar(p,[p[0]+(u-.5)*.7,S+.02,p[2]+.55],.006,STRAP,4)}}),'net'));
  // double door: both leaves swing outwards
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left',m=mk(leaf(s),'');return{node:K.hinged(root,m,name,[HX,0,s*(DW/2)]),name,axis:[0,1,0],limits:s>0?[-100,0]:[0,100],moves:{doors:[[0,0],[1,-100*s]]}}});
  // the slab reaches further back than forward: move everything so its middle sits on the origin
  const centre=()=>root.children.forEach(c=>c.position.x+=.7);
  // markings
  const ink='#1c1b18',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(t,w,h,x,y,z,r,seed)=>{const d=decal(text(t),w,h,512,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put('BARRACKS',1.8,.32,XG+.0565,F1-.17,0,PI/2,3);put('BLDG 12',2.2,.62,-3.6,F1+1.62,Z+.0615,0,7);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(8.9,0,0);root.add(spawn);centre();
  return{root,sheets:surfacesReady(),spawn,moving,radars:[]}}
