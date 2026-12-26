// USA walls and gate: a set of pieces that join up, shown as a short stretch with its return. x forward, y up, z right, metres.
// Our own design, put together from real things found round bases: precast blast walls shaped like an upside-down T, earth-filled wire
// baskets two high, coiled wire, a sandbag firing line and a double steel gate between concrete-footed posts.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,on,CONCRETE as CAST_SHEET,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as W from '../../../core/base-walls.js';

export const meta={
  id:'usa-walls',name:'Walls and Gate',faction:'usa',kind:'building',
  what:'Walls and gate. Pieces that join up',place:80,
  size:{hull:9.27,width:18.17},  // our own layout: how much ground the stretch shown here covers
  contact:[4.7,9.2],
  shelter:[0,-5],                // no running gear to keep dark
  view:{close:21,look:1.7,soft:1.6},
  sources:['https://en.wikipedia.org/wiki/Bremer_wall','https://en.wikipedia.org/wiki/Hesco_bastion','https://www.mod-sales.com/stock/hesco-concertainer-mil-1'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'An original layout, not a real base. Real walls of this kind are often 3.66 m high. These are 3 m, so units behind them can still be seen',
    'The earth-filled baskets are 1.00 m a cell instead of 1.06 m, so that four of them make exactly one 4 m piece',
    'Every piece of one kind is the same shape, with the same stains. Turning a wall piece half way round hides the repeat',
    'The stretch shown here has one of each grade of wall side by side. In a battle a side has one grade at a time',
    'The coiled wire on the walls has no barbs. The wire on the ground has them',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or broken versions yet']
};
const TAN=K.still(PAINT.usa.main,.6),TAN2=K.still(PAINT.usa.dark,.7),{fitting:DARK,steel:STEEL,hole:HOLE,headLight:WHT,brass:BRASS,canvas:CANV}=MAT,{shade,mix}=K,{PI}=Math;
const CAST=on(mix(K.CONCRETE,TAN,.42,{r:.95,p:.42}),CAST_SHEET),CAST2=shade(CAST,.9),D=W.DEEP,H=3;
// the upside-down T: a wide foot and a thin wall
const T=(h=H)=>[[-.55,D],[.55,D],[.55,.18],[.17,.52],[.10,h],[-.10,h],[-.17,.52],[-.55,.18]];
const run=(b,z0,z1,mat,h0=H,h1=H,T_=T)=>b.loft(T_(h0).map(([x,y])=>[x,y,z0]),T_(h1).map(([x,y])=>[x,y,z1]),.018,mat);
const THICK=(h=H)=>[[-.55,D],[.55,D],[.55,.18],[.27,.46],[.24,h],[-.24,h],[-.27,.46],[-.55,.18]];
const pocket=(b,z)=>{for(const s of[-1,1])b.box(s*.546,.075,z,.012,.11,.24,.002,HOLE)};   // slots for a forklift

const precast=b=>{for(let i=0;i<3;i++){const w=4/3,z=-2+(i+.5)*w;run(b,-2+i*w,-2+(i+1)*w,shade(CAST,[1,.93,1.05][i]));pocket(b,z);for(const s of[-1,1]){W.loop(b,0,H,z+s*.42,.06,PI/2);for(const q of[-1,1])b.box(q*.125,2.15,z+s*.42,.02,.07,.07,.004,shade(CAST,.55))}}
  // a core inside the wall stops sunlight showing through the joints
  b.box(0,(H+D)/2-.03,0,.08,H-D-.1,4,.001,CAST2)};

const PIECES={
  wall_straight:[4,b=>{precast(b);W.coil(b,-2,2,H+.22,.23,14);for(const z of[-1.6,0,1.6])b.box(0,H+.20,z,.035,.46,.035,.004,TAN2)}],
  // the same wall before it gets its wire
  plain_straight:[4,precast],
  // twice as thick, with steel plates on the outside, props on the inside and three coils of wire
  strong_straight:[4,b=>{for(let i=0;i<2;i++)run(b,-2+i*2,i*2,shade(CAST2,[1,.94][i]),H,H,THICK);b.box(0,(H+D)/2-.03,0,.3,H-D-.1,4,.001,CAST2);
    W.plates(b,{x:.262,y0:.62,y1:2.72,z0:-1.98,z1:1.98,mat:TAN2,edge:shade(TAN2,.9)});
    for(const z of[-1.5,-.5,.5,1.5])b.loft([[-.86,D,z-.11],[-.25,D,z-.11],[-.25,D,z+.11],[-.86,D,z+.11]],[[-.34,2.3,z-.11],[-.23,2.3,z-.11],[-.23,2.3,z+.11],[-.34,2.3,z+.11]],.014,CAST);
    for(const x of[-.2,.2])W.coil(b,-2,2,H+.2,.2,12,{x});W.coil(b,-2,2,H+.54,.2,12);for(const z of[-1.6,0,1.6])for(const s of[-1,1])K.beam(b,[s*.02,H-.02,z],[s*.3,H+.5,z],.035,.03,DARK,[0,0,1],.004)}],
  wall_corner:[1.2,b=>{const a=T().map(([u,y])=>[u,y,-.6]),m=T().map(([u,y])=>[u,y,u]),c=T().map(([u,y])=>[-.6,y,u]);b.loft(a,m,.012,CAST);b.loft(m,c,.012,CAST);
    for(let k=0;k<2;k++){b.at(0,0,0,0,k?PI/2:0,0);W.coil(b,-.6,0,H+.22,.23,2);b.pop()}b.box(0,H+.22,0,.05,.50,.05,.005,TAN2);W.loop(b,-.3,H,0);W.loop(b,0,H,-.3,.07,PI/2)}],
  wall_end:[1,b=>{run(b,.5,-.5,CAST2,H,2.15);W.loop(b,0,2.58,0,.06,PI/2);pocket(b,0)}],
  earth_straight:[4,b=>W.earthWall(b,{cloth:on(shade(CANV,1.05),CANVAS),fill:shade(K.EARTH,1.1),seed:4})],
  sandbag_straight:[4,b=>W.sandbagLine(b,{seed:3,mat:on(shade(K.SANDBAG,1.05),CANVAS),soil:shade(K.EARTH,1.1)})],
  // barbed wire: two coils side by side and a third on top, on steel pickets
  wire_straight:[4,b=>{W.bed(b);for(const[x,y]of[[-.42,.42],[.42,.42],[0,1.02]]){W.coil(b,-2,2,y,.42,9,{x,n:12,t:.011});W.barbs(b,-2,2,y,.42,9,{x})}
    for(const z of[-1.5,.5]){b.box(-.42,.42,z,.045,1.24,.045,.004,DARK);b.box(.42,.42,z+1,.045,1.24,.045,.004,DARK)}for(const x of[-.42,.42])W.strand(b,[x,.86,-2],[x,.86,2],undefined,.011)}],
  // a trench: banks of earth held up by planks, and boards to walk on
  trench_straight:[4,b=>W.trench(b,{wood:shade(K.EARTH,1.05),cloth:on(shade(K.SANDBAG,1.05),CANVAS),soil:W.dug(shade(K.EARTH,.8)),seed:5})],
  gate:[8,b=>{for(const s of[-1,1]){
    // concrete footing and pier, then the steel gate post
    b.box(0,(.6+D)/2,s*3.5,1.14,.6-D,1,.03,CAST2);b.box(0,1.85,s*3.755,.42,2.6,.49,.025,CAST);
    b.box(0,2.0,s*3.25,.5,2.86,.5,.02,TAN);b.box(0,3.46,s*3.25,.58,.07,.58,.014,TAN2);b.box(0,.64,s*3.25,.56,.09,.496,.01,TAN2);
    for(const x of[-.2,.2])for(const y of[.72,1.4,2.1,2.8])K.onWall(b,'front',.25,y,s*3.25,b=>K.heads(b,[[x,0,0]],STEEL,.018,.014));
    for(const y of[.62,2.55])b.box(-.272,y,s*3.10,.05,.16,.20,.006,DARK);
    K.onWall(b,'front',.25,2.75,s*3.25,b=>K.bulkhead(b));
    for(const x of[.42,-.42])b.at(x,.60,s*3.02).loft([[-.10,-1.0,0],[.10,-1.0,0],[.10,-1.0,s*.2],[-.10,-1.0,s*.2]],[[-.10,.0,s*.02],[.10,.0,s*.02],[.10,.0,s*.2],[-.10,.0,s*.2]],.008,DARK).pop()}
    W.coil(b,3.52,4,3.38,.23,2);W.coil(b,-4,-3.52,3.38,.23,2)}]
};
// the wire as it is drawn from far off: fewer, thicker lines, or it would be lost from the command view
const WIRE_FAR=b=>{W.bed(b,{mat:shade(K.EARTH,.28)});for(const[x,y]of [[-.42,.44],[.42,.44],[0,1.0]])W.coil(b,-2,2,y,.44,5,{x,n:5,t:.05,mat:shade(W.WIRE,.9)});for(const s of[-1,1])W.strand(b,[s*.42,.86,-2],[s*.42,.86,2],shade(W.WIRE,.9),.04)};
// one leaf of the gate, drawn in the gate's own frame. s: +1 for the right side, -1 for the left
const GX=-.19,HX=-.30,HZ=3.0;
function leaf(s){const b=new Builder(),y0=.14,y1=2.85,z=v=>s*v,B=(x,y,zz,sx,sy,sz,m,e=.010)=>b.box(x,y,z(zz),sx,sy,sz,e,m);
  for(const y of[y0+.05,1.42,y1-.05])B(GX,y,1.475,.10,.10,2.93,TAN2);for(const v of[.06,2.89])B(GX,(y0+y1)/2,v,.10,y1-y0-.2,.10,TAN2);
  // armour plate below with a thin lining that keeps the sun out, upright bars above
  B(GX-.030,.80,1.475,.012,1.20,2.80,TAN,.001);  B(GX+.02,.80,1.475,.03,1.14,2.74,TAN,.004);for(const y of[.52,.80,1.08])B(GX+.045,y,1.475,.03,.06,2.70,TAN2,.006);
  for(let i=1;i<20;i++)b.bar([GX,1.46,z(.11+i*2.73/20)],[GX,y1-.08,z(.11+i*2.73/20)],.014,TAN2,5);
  K.beam(b,[GX-.035,y1-.12,z(.16)],[GX-.035,1.50,z(2.80)],.05,.03,TAN2,[1,0,0],.004);K.beam(b,[GX-.052,1.34,z(.16)],[GX-.052,.26,z(2.80)],.06,.03,TAN2,[1,0,0],.004);
  // black and pale stripes along the bottom
  for(let i=0;i<9;i++){const w=2.72/9,a=.115+i*w;b.loft([[GX+.036,.20,z(a)],[GX+.036,.20,z(a+w)],[GX+.036,.44,z(a+w)],[GX+.036,.44,z(a)]],[[GX+.046,.20,z(a)],[GX+.046,.20,z(a+w)],[GX+.046,.44,z(a+w)],[GX+.046,.44,z(a)]],.001,i%2?shade(BRASS,1.7,{r:.8,m:0,p:.6}):DARK)}
  // hinges, latch, drop bolt
  for(const y of[.62,2.55]){b.post(HX,y-.11,z(HZ-.005),.034,.22,STEEL,8,.004);B((GX+HX)/2-.03,y,2.90,.12,.12,.16,DARK,.006)}
  B(GX+.075,1.42,.26,.05,.09,.46,STEEL,.006);b.bar([GX-.08,.06,z(.12)],[GX-.08,1.0,z(.12)],.016,STEEL,6);for(const y of[.3,.8])B(GX-.07,y,.12,.05,.05,.07,DARK,.004);
  if(s>0)B(GX+.066,(y0+y1)/2,0,.012,y1-y0-.1,.12,TAN2,.003);
  return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),F=4.0,mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  const geo={},pieces={},count={};for(const n in PIECES){const b=new Builder();PIECES[n][1](b);geo[n]=b.geometry()}
  // put one piece down: x and z of its middle, and how far it is turned
  const put=(n,x,z,r=0)=>{const g=new THREE.Group(),i=count[n]=(count[n]||0)+1;g.name=i>1?`${n}_${i}`:n;g.position.set(x,0,z);g.rotation.y=r;g.add(mk(geo[n],g.name+'_mesh'));root.add(g);pieces[n]??={node:g,length:PIECES[n][0]};return g};
  put('wall_straight',F,6);put('strong_straight',F,-6);put('wall_corner',F,8.6);put('wall_end',F,-8.5);
  for(const i of[0,1]){put(['plain_straight','earth_straight'][i],F-2.6-i*4,8.6,-PI/2);put('sandbag_straight',F-2.32-i*4,-8.55,PI/2)}
  put('wire_straight',-2.6,5.1,PI/2);put('trench_straight',-2.6,-4.6,-PI/2);{const b=new Builder();WIRE_FAR(b);pieces.wire_straight.far=mk(b.geometry(),'wire_far')}
  const gate=put('gate',F,0),moving=[1,-1].map(s=>{const name=s>0?'gate_right':'gate_left',node=K.hinged(gate,mk(leaf(s),''),name,[HX,0,s*HZ]);return{node,name,axis:[0,1,0],limits:s>0?[0,90]:[-90,0],moves:{doors:[[0,0],[1,s*90]]}}});
  const ink='#1c1b18';for(const[t,s,seed]of[['1',1,3],['A',-1,5]]){const d=decal((g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.9}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},.36,.44,128,seed);d.position.set(.2115,2.3,s*3.755);d.rotation.y=PI/2;gate.add(d)}
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(F+1.6,0,0);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,pieces}}
