// USA Watch Tower. x forward, y up, z right, metres.
// Our own design, put together from real things: a 10-foot container used as a guard room, a bolted steel frame over it,
// a prefabricated armoured cab with open slots and flaps, a searchlight, warning horns, earth-filled baskets and sandbags.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import {showState} from '../../../core/states.js';
import {searchlight,hornPole,cabWall,weaponMount} from '../../../core/base-watch-tower.js';

export const meta={
  id:'usa-watch-tower',name:'Watch Tower',faction:'usa',kind:'building',
  what:'Watch tower. Sees far and warns of attacks',place:120,
  size:{hull:6.8,width:6.2},   // our own design size: the concrete slab with the barriers on it
  contact:[3.4,3.1],           // half length and half width of the cleared ground
  shelter:[0,-5],              // no running gear to keep dark
  view:{close:15.8,look:5.5,soft:1.4},
  sources:['https://losbergerdeboer.com/uk/products-services/rapid-deployment-space/watchtower-container','https://www.army-technology.com/products/mantis-guard-tower/','https://www.mod-sales.com/stock/hesco-concertainer-mil-1'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'An original design, not a real tower. The container (2.99 x 2.44 m on the ground) and the earth baskets follow published sizes. Real towers of this kind reach 10 m. Everything else is our own estimate',
    'The guard room in the container is closed: its door does not open',
    'The slots of the cab have no glass. Their armoured flaps are fixed open',
    'The searchlight and the lamps are pale surfaces. They do not give off light',
    'The machine gun and the rocket tubes on the roof are an original design with nobody behind them. The gun and tubes point level: they turn, but don\'t tip',
    'No soldiers are shown in the cab',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),PANEL=PAINT.usa.panel,{fitting:DARK,steel:STEEL,rubber:RUB,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const BAGCLOTH=on(K.SANDBAG,CANVAS);
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,onWall,CONCRETE,CONCRETE_DARK}=K,{PI,cos,sin}=Math;

// ---------- the main sizes
const S=.14,DK=2.98,F=6.78;                      // slab, deck over the container, floor of the cab
const LX=1.66,LZ=1.50;                           // legs
const C={x0:-1.20,x1:1.75,z:1.45,c:.60},SILL=F+1.08,HEAD=F+1.80,TOP=F+2.30; // cab
const BX=-2.20,BZ=2.32;                          // back and right edges of the balcony
const DOOR=[-1.02,-.26];                         // cab door, along x on the right side
const LAMP_AT=[.45,TOP+.30,-.25];

function slab(b){
  b.prism([[-3.4,-.7],[3.4,-.7],[3.4,.0],[3.0,S],[-3.4,S]],-3.1,3.1,.03,CONCRETE);
  for(const x of[-1.9,2.1])b.box(x,S+.001,0,.03,.006,6.1,.001,CONCRETE_DARK);
  for(const x of[-LX,LX])for(const z of[-LZ,LZ]){b.box(x,S+.10,z,.52,.22,.52,.03,CONCRETE_DARK);b.box(x,S+.225,z,.36,.03,.36,.006,TAN2);for(const i of[-1,1])for(const j of[-1,1])b.post(x+i*.13,S+.235,z+j*.13,.020,.05,STEEL,6,.004)}
}
function frameSteel(b){
  const y0=S+.24,y1=F-.22;
  for(const x of[-LX,LX])for(const z of[-LZ,LZ]){b.box(x,(y0+y1)/2,z,.15,y1-y0,.15,.016,TAN2);
    for(const y of[DK+.10,(DK+y1)/2+.05]){b.box(x,y,z,.25,.05,.25,.008,TAN2);b.box(x,y+.055,z,.25,.05,.25,.008,TAN2);for(const i of[-1,1])for(const j of[-1,1])b.post(x+i*.095,y-.045,z+j*.095,.014,.16,STEEL,6,.003)}}
  // level beams and crossed bracing. The front and right of the ground floor stay open
  const mid=(DK+y1)/2+.08,side=(z,ya,yb)=>{K.beam(b,[-LX,ya,z],[LX,yb,z],.07,.05,TAN2,[0,0,1]);K.beam(b,[-LX,yb,z+.055],[LX,ya,z+.055],.07,.05,TAN2,[0,0,1]);b.at(0,(ya+yb)/2,z+.028).box(0,0,0,.24,.24,.11,.010,TAN).pop()},
    end=(x,ya,yb)=>{K.beam(b,[x,ya,-LZ],[x,yb,LZ],.07,.05,TAN2,[1,0,0]);K.beam(b,[x+.055,yb,-LZ],[x+.055,ya,LZ],.07,.05,TAN2,[1,0,0]);b.at(x+.028,(ya+yb)/2,0).box(0,0,0,.11,.24,.24,.010,TAN).pop()};
  for(const y of[DK-.10,mid]){for(const z of[-LZ,LZ])b.box(0,y,z,LX*2-.15,.14,.09,.012,TAN2);for(const x of[-LX,LX])b.box(x,y,0,.09,.14,LZ*2-.15,.012,TAN2)}
  for(const z of[-LZ,LZ-.055]){side(z,DK+.22,mid-.12);side(z,mid+.12,y1-.05)}for(const x of[-LX,LX-.055]){end(x,DK+.22,mid-.12);end(x,mid+.12,y1-.05)}
  side(-LZ-.03,S+.45,DK-.25);
  // deck over the container, grating strips on joists
  b.box(0,DK-.015,0,3.24,.03,2.92,.006,DARK);for(let i=0;i<12;i++)b.box(-1.5+i*.273,DK+.004,0,.19,.012,2.88,.003,TAN2);
  // landing behind it: posts, floor
  const lx0=-3.14,lx1=-1.78,lz0=-.75,lz1=2.86;b.box((lx0+lx1)/2,DK-.02,(lz0+lz1)/2,lx1-lx0,.05,lz1-lz0,.008,DARK);for(let i=0;i<12;i++)b.box((lx0+lx1)/2,DK+.010,lz0+.15+i*.30,lx1-lx0-.06,.012,.22,.003,TAN2);
  for(const z of[lz0,lz1])b.box((lx0+lx1)/2,DK-.11,z,lx1-lx0,.13,.06,.01,TAN2);for(const x of[lx0,lx1])b.box(x,DK-.11,(lz0+lz1)/2,.06,.13,lz1-lz0,.01,TAN2);
  for(const z of[lz0+.04,lz1-.04]){b.box(lx0+.04,(S+DK)/2-.08,z,.10,DK-S-.16,.10,.012,TAN2);b.box(lx0+.04,S+.015,z,.26,.03,.26,.005,DARK)}
  K.line(b,[[lx0+.04,.5,lz0+.1],[lx0+.04,DK-.25,lz1-.1]],.022,TAN2,6);K.line(b,[[lx0+.04,DK-.25,lz0+.1],[lx0+.04,.5,lz1-.1]],.022,TAN2,6);
}
function climb(b){
  // stairs up the right side to the landing, then a caged ladder up the back
  const n=16;b.at(-1.78+n*.245,S,2.38,0,PI,0);K.stairs(b,n,TAN2,DARK,{rise:(DK-S)/n,run:.245,w:.92});b.pop();
  const y=DK+.01;K.railing(b,[[-1.80,y,2.84],[-3.12,y,2.84],[-3.12,y,-.73],[-1.80,y,-.73]],TAN2);K.railing(b,[[-1.70,y,1.44],[1.60,y,1.44],[1.60,y,-1.44],[-1.70,y,-1.44],[-1.70,y,-.80]],TAN2);
  onWall(b,'back',BX-.04,0,.40,b=>{K.ladder(b,DK+.05,F+1.10,TAN2,{w:.46,cage:DK+2.3});for(const s of[-1,1])b.tube([[s*.23,F+1.08,.17],[s*.23,F+1.16,.08],[s*.23,F+1.10,-.04],[s*.23,F+.02,-.04]],.02,TAN2,7,14)});
  for(const y of[DK+1.35,DK+2.75])for(const s of[-1,1])b.bar([-LX-.05,y,.40+s*.23],[BX-.06,y,.40+s*.23],.018,TAN2,6);
}
function platform(b){
  // floor beams, balcony and its struts
  const x1=C.x1-.05;for(const z of[-LZ,0,LZ])b.box((BX+x1)/2,F-.14,z,x1-BX,.16,.10,.012,TAN2);b.box((BX+.05)+.0,F-.14,(BZ-LZ)/2,.09,.16,BZ+LZ,.012,TAN2);b.box((BX+1.2)/2,F-.14,BZ-.05,1.2-BX,.16,.09,.012,TAN2);
  for(const x of[-LX,0,1.15])b.box(x,F-.15,(BZ-LZ)/2,.09,.14,BZ+LZ,.012,TAN2);
  for(const x of[-LX,1.12])K.beam(b,[x,F-1.05,LZ+.05],[x,F-.22,BZ-.08],.07,.07,TAN2,[1,0,0]);for(const z of[-LZ,LZ])K.beam(b,[-LX-.05,F-.85,z],[BX+.10,F-.22,z],.07,.07,TAN2,[0,0,1]);
  b.box((BX+x1)/2,F-.045,0,x1-BX,.05,LZ*2,.006,DARK);b.box((BX+1.2)/2,F-.045,(LZ+BZ)/2,1.2-BX,.05,BZ-LZ,.006,DARK);
  for(const z of[-1,1])b.box(1.43,F-.012,z*1.23,.58,.022,.58,.006,TAN2); // caps over the front legs
  for(let i=0;i<3;i++)b.box(BX+.17+i*.31,F-.014,.42,.25,.014,3.7,.004,TAN2);for(let i=0;i<8;i++)b.box(-1.05+i*.29,F-.014,(LZ+BZ)/2+.02,.24,.014,BZ-LZ-.06,.004,TAN2);
  const y=F-.01,e=.05;K.railing(b,[[BX+e,y,.12],[BX+e,y,-LZ+e],[C.x0-.06,y,-LZ+e]],TAN2);K.railing(b,[[BX+e,y,.70],[BX+e,y,BZ-e],[1.17,y,BZ-e],[1.17,y,C.z+.10]],TAN2);
  // armour plates hung on the balcony rails
  for(const x of[-1.55,-.60,.35])b.box(x+.10,F+.56,BZ+.005,.84,.84,.020,.008,TAN);for(const z of[1.62])b.box(BX+.005,F+.56,z,.020,.84,1.05,.008,TAN);for(const x of[-1.55,-.60,.35])for(const s of[-1,1])b.box(x+.10+s*.30,F+1.0,BZ-.02,.05,.10,.10,.008,STEEL);
}
const plan=(g=0)=>[[C.x0-g,C.z+g],[C.x1-C.c+g*.4,C.z+g],[C.x1+g,C.z-C.c+g*.4],[C.x1+g,-C.z+C.c-g*.4],[C.x1-C.c+g*.4,-C.z-g],[C.x0-g,-C.z-g]];
function cab(b){
  const P=plan(),o={y0:F,sill:SILL,head:HEAD,y1:TOP,mat:TAN,dark:TAN2};
  for(let i=0;i<6;i++){const a=P[i],c=P[(i+1)%6],L=Math.hypot(c[0]-a[0],c[1]-a[1]);cabWall(b,a,c,{...o,...(i===0?{gap:[DOOR[0]-(a[0]+c[0])/2,DOOR[1]-(a[0]+c[0])/2]}:{}),flap:i===5?0:.52})}
  for(const[x,z]of P)b.post(x*.985,F-.12,z*.985,.075,TOP-F+.12,TAN2,10,.01);
  // roof: thick lid with a rim, gutters and lifting eyes
  const L=(g,y)=>plan(g).map(([x,z])=>[x,y,z]);b.loft(L(.16,TOP-.01),L(.26,TOP+.07),.012,TAN2);b.loft(L(.26,TOP+.069),L(.26,TOP+.17),.02,TAN);b.loft(L(.16,TOP+.165),L(.10,TOP+.20),.008,PANEL);
  for(const[x,z]of[[-1.0,1.2],[-1.0,-1.2],[1.1,1.1],[1.1,-1.1]])K.torus(b,x,TOP+.23,z,.05,.013,STEEL,0,.6,0,12);
  b.box(...[LAMP_AT[0],TOP+.25,LAMP_AT[2]],.86,.10,.86,.014,TAN2);for(const z of[-1,1])b.box(LAMP_AT[0],TOP+.205,LAMP_AT[2]+z*.62,1.3,.04,.10,.006,DARK);
  // door frame
  const m=(DOOR[0]+DOOR[1])/2,w=DOOR[1]-DOOR[0];onWall(b,'right',m,F-.01,C.z+.03,b=>K.frame(b,-w/2,w/2,0,2.04,TAN2,{sill:false,w:.07,d:.05}));
}
// inside: room for two, everything they need within reach
function inside(b){
  const D=(m,q=.72)=>shade(m,q),x0=C.x0+.09,x1=C.x1-.09,z=C.z-.09;
  b.box((x0+x1)/2-.25,F+.010,0,x1-x0-.5,.024,z*2,.004,D(DARK,1.2));b.box(x1-.32,F+.010,0,.5,.024,1.7,.004,D(DARK,1.2));
  b.loft(plan(-.09).map(([x,z])=>[x,TOP-.10,z]),plan(-.09).map(([x,z])=>[x,TOP-.03,z]),.004,D(TAN,.7));
  // shelf under the front slots with radio, field telephone, log book and binoculars
  b.box(x1-.17,SILL-.10,0,.34,.035,1.55,.006,D(OLV));b.box(x1-.16,SILL+.01,-.48,.26,.18,.34,.014,OLV);for(let i=0;i<3;i++)b.at(x1-.295,SILL+.03,-.58+i*.10,0,PI,0).cyl(0,.025,.022,DARK,10,.004).pop();b.tube([[x1-.12,SILL+.10,-.36],[x1-.12,SILL+.45,-.35],[x1-.10,SILL+.62,-.34]],.005,DARK,4,6);
  b.box(x1-.18,SILL-.03,.05,.20,.10,.22,.016,DARK);b.box(x1-.18,SILL+.04,.05,.06,.045,.24,.014,RUB);b.box(x1-.18,SILL-.07,.42,.24,.02,.32,.004,WHT);
  for(const s of[-1,1])b.at(x1-.20,SILL-.035,.64+s*.035).cyl(-.08,.09,.032,DARK,12,.006).pop();
  // bench at the back left, water, ammunition and a fire extinguisher
  b.box(x0+.22,F+.45,-.78,.40,.05,1.15,.010,D(CANV));for(const q of[-1.28,-.28])b.box(x0+.22,F+.22,q,.36,.44,.04,.006,D(DARK,1));
  b.at(x0+.22,F+.02,-1.05);K.crate(b,.34,.30,.34,OLV);b.pop();b.at(x0+.24,F+.02,-.55,0,PI/2,0);K.crate(b,.36,.26,.30,CAN2);b.pop();b.post(x0+.16,F+.02,.55,.085,.50,RED,14,.03);
  b.at(.55,F+.02,-z+.12);K.jerryCan(b,OLV);b.pop();b.at(.15,F+.02,-z+.20);K.crate(b,.34,.24,.26,OLV);b.pop();
  onWall(b,'front',x0,F+.45,-.75,b=>{b.box(0,.28,.01,.95,.60,.015,.004,D(WHT,.55));for(const[u,v,w,h]of[[-.2,.35,.3,.2],[.15,.2,.25,.16],[.28,.42,.16,.10]])b.box(u,v,.019,w,h,.004,.001,D(CANV,.7))});
  b.at(.2,TOP-.12,0,0,PI/2,0);K.striplight(b,1.2);b.pop();
}
function kit(b){
  // aerials, horns, camera, warning lamp
  b.at(-.85,TOP+.19,-1.0);K.whip(b,2.5,.05);b.pop();b.at(-.95,TOP+.19,.95);K.whip(b,1.9,.05);b.pop();
  b.at(-.80,TOP+.19,.15);hornPole(b,.56,[.35,-1.2,2.6],shade(TAN,1.08),TAN2);b.pop();
  b.at(1.55,TOP+.17,.75,0,-.5,0);b.box(0,.10,0,.05,.20,.05,.006,DARK);b.box(.08,.23,0,.30,.12,.12,.018,WHT);b.box(.235,.23,0,.010,.085,.085,.003,MAT.glass);b.pop();
  b.post(-.2,TOP+.19,-1.15,.05,.06,DARK,12);b.post(-.2,TOP+.25,-1.15,.045,.10,RED,12,.025);
  // cables down one leg to a box beside the guard room
  for(let i=0;i<3;i++)K.line(b,[[-LX-.095,F-.25,-LZ-.04+i*.04],[-LX-.095,1.5,-LZ-.04+i*.04]],.014,i%2?STRAP:RUB,5);for(const y of[2.0,3.6,5.0,6.1])b.box(-LX-.09,y,-LZ,.05,.05,.17,.006,DARK);
  b.box(-LX-.16,1.22,-LZ,.18,.60,.42,.016,TAN2);b.box(-LX-.255,1.22,-LZ,.012,.48,.32,.005,TAN);b.tube([[-LX-.16,.92,-LZ],[-LX-.18,.40,-LZ+.05],[-LX-.45,S+.03,-LZ+.35],[-3.2,S+.02,-1.0]],.02,RUB,6,12);
  // sandbagged position beside the stairs, bags along the deck edge
  K.sandbags(b,[[2.35,.42],[2.66,.50],[2.66,1.72]],7,{y:S-.01,seed:4,mat:BAGCLOTH});K.sandbags(b,[[1.42,-1.2],[1.42,1.2]],3,{y:DK+.01,seed:9,mat:BAGCLOTH});
  // stores under the stairs and by the wall
  for(const[x,z,w,h,d,m,y,r]of[[-1.0,2.35,.9,.55,.6,OLV,0,.05],[-.95,2.35,.7,.38,.5,CAN2,.55,-.08],[-2.4,.2,.8,.6,.7,OLV,0,.1],[-2.4,.95,.8,.5,.5,TAN2,0,-.06]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(let i=0;i<3;i++){b.at(-.05+i*.02,S,2.15+i*.2);K.jerryCan(b,i%2?OLV:shade(OLV,.8));b.pop()}K.barrel(b,-2.45,S,1.75,OLV);
}
function doorLeaf(){const b=new Builder(),w=DOOR[1]-DOOR[0]-.02,m=(DOOR[0]+DOOR[1])/2,z=C.z+.01;b.box(m,F+1.02,z,w,2.02,.05,.010,TAN);b.box(m,F+.52,z+.030,w-.16,.72,.014,.008,TAN2);b.box(m,F+1.45,z+.030,.30,.34,.016,.006,TAN2);b.box(m,F+1.45,z+.040,.22,.26,.006,.002,MAT.glass);
  b.box(m,F+1.02,z-.030,w-.12,1.8,.012,.006,TAN2);for(const y of[.30,1.02,1.74])b.post(DOOR[1]-.01,F+y-.07,z+.035,.016,.14,STEEL,8,.003);
  for(const s of[-1,1]){b.box(DOOR[0]+.10,F+1.02,z+s*.032,.05,.18,.02,.005,DARK);b.bar([DOOR[0]+.10,F+1.04,z+s*.07],[DOOR[0]+.23,F+1.04,z+s*.07],.011,STEEL,6);b.bar([DOOR[0]+.10,F+1.04,z],[DOOR[0]+.10,F+1.04,z+s*.075],.011,STEEL,6)}return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['frame',frameSteel],['guard_room',b=>{b.at(0,S+.12,0);K.shelter(b,TAN,TAN2,{L:2.99});b.pop();for(const x of[-1.2,1.2])b.box(x,S+.06,0,.22,.12,2.4,.012,shade(CANV,.6))}],['platform',platform],['cab',cab],['cab_inside',inside],['stairs_ladder',climb],['kit',kit]])root.add(mk(shape(f),n));
  const g=shape(b=>K.basketWall(b,3,{seed:6,lip:true}));[[-1.70,S-.01,-2.50,0],[1.66,S-.01,-2.50,PI]].forEach(([x,y,z,r],i)=>{const m=mk(g,'basket_wall_'+(i+1));m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  const hz=C.z+.045,door=K.hinged(root,mk(doorLeaf(),''),'cab_door',[DOOR[1]-.01,0,hz]);
  const spin=new THREE.Group();spin.name='searchlight';spin.position.set(LAMP_AT[0],0,LAMP_AT[2]);spin.rotation.y=-.25;spin.add(mk(shape(b=>{b.at(0,LAMP_AT[1],0);searchlight(b,TAN,TAN2);b.pop()}),'searchlight_mesh'));root.add(spin);const arms=weaponMount(root,mk,shape,LAMP_AT,TAN,TAN2);
  const text=t=>(g,w,h)=>{g.fillStyle='#1c1b18';g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(t,w,h,x,y,z,r,seed)=>{const d=decal(text(t),w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};put('T1',.62,.44,C.x1+.0455,F+.56,-.42,PI/2,3);put('T1',.62,.44,C.x0-.0455,F+.62,-.80,-PI/2,5);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(3.7,0,-.35);root.add(spawn);
  const unit={root,sheets:surfacesReady(),spawn,...arms,moving:[{node:door,name:'cab_door',axis:[0,1,0],limits:[0,95],moves:{doors:[[0,0],[1,95]]}}],radars:[{node:spin,name:'searchlight',axis:'y',speed:.35}]};showState(unit,'Searchlight');return unit}
