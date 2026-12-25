// USA Command Centre: the building each player starts with. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at forward headquarters: a prefabricated two-storey operations block with
// bolted armour panels, a workshop bay with a bi-fold door, a watch room with slanted glass and armoured flaps, 20-foot container
// shelters, a panelled radome, a satellite terminal, earth-filled wire baskets, cast blast walls, field generators and netting.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,on,CONCRETE as CAST_SHEET,FELT,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'usa-command-centre',name:'Command Centre',faction:'usa',kind:'building',
  what:'Command centre. You start with it, and it makes engineers',place:10,
  size:{hull:20.1,width:17.2},  // our own design size: the concrete slab with the barriers on it
  contact:[10.1,8.7],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:26,look:4.1,soft:2.2},
  sources:['https://www.rheinmetall.com/en/products/mobile-functional-spaces-and-shelters/zeppelin-shelter?utm_id=17388364','https://www.mod-sales.com/stock/hesco-concertainer-mil-1','https://unicat.msf.org/cat/product/71108?page=133','https://en.wikipedia.org/wiki/Hesco_bastion'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real building. The container shelter (6.06 x 2.44 x 2.59 m) and the earth baskets (1.37 m high, 1.06 m deep) follow published sizes. Everything else is our own estimate',
    'Only the workshop bay behind the big door has an inside. The other rooms are closed, with dark glass',
    'The doors for people, the window flaps and the stairs do not move',
    'Lamps are pale surfaces. They do not give off light',
    'The flag and the netting do not move in the wind',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),PANEL=PAINT.usa.panel,ROOF=on(K.shade(MAT.headLight,.46,{r:.96,p:.6}),FELT),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const {shade,onWall,LAMP}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),{PI}=Math,SACK=on(K.SANDBAG,CANVAS),NAVY=shade(GLASS,2.0,{r:.95,m:0}),STRIPE=shade(RED,1.25,{r:.95}),CLOTHWHITE=shade(WHT,.85,{r:.95});

// ---------- the main sizes
const S=.16;                                          // top of the slab
const X0=-7,X1=4.6,Z0=-5.6,Z1=3.2,RF=4.46;            // ground floor block and its roof
const UX0=-5.4,UM=-1.2,UX1=1.9,UZ0=-5,UZ1=1.8,TOP=7.45; // upper floor: plain rooms behind UM, watch room in front of it
const SILL=5.5,HEAD=7.08,OUT=.42;                     // slanted glass of the watch room
const DZ=-1.2,DW=4.4,DH=3.56;                         // workshop door: middle, width, top of the opening
const HX=X1+.12,HY=3.62,HM=1.90;                      // its hinges: distance forward, top hinge, middle hinge
const BAY=[-.8,-4.5,1.3,4.02];                        // workshop: back wall, left wall, right wall, ceiling

function slab(b){
  b.prism([[-11.05,-.7],[9.05,-.7],[9.05,.02],[8.45,S],[-11.05,S]],-8.6,8.6,.03,CONCRETE);
  // cast joints and a worn drain across the front
  for(const x of[-6.2,-1.2,3.6])b.box(x,S+.001,0,.03,.006,17.1,.001,CONCRETE_DARK);for(const z of[-4.4,3.35])b.box(-1.3,S+.001,z,19.4,.006,.03,.001,CONCRETE_DARK);
  b.box(5.15,S+.004,DZ,.30,.014,5.2,.003,DARK);for(let i=0;i<34;i++)b.box(5.15,S+.010,DZ-2.5+i*5/33,.24,.012,.05,.002,STEEL);
  // cable covers from the generators to the block
  for(const[x,z,l,r]of[[-2.9,-6.35,1.3,0],[-6.9,3.35,.6,0]])b.at(x,S,z,0,r,0).box(0,.03,0,.34,.06,l,.012,TAN2).pop();
}

function block(b){
  const W={mat:TAN,core:TAN2,rows:[1.55,3.0]},w1=[2.2,6.6,S-.02,DH];
  onWall(b,'front',X1,0,Z1,b=>K.wall(b,Z1-Z0,S,RF,{...W,holes:[w1,[.55,1.5,S-.02,S+2.1],[7.15,8.25,1.9,2.6]]}));
  onWall(b,'right',X0,0,Z1,b=>K.wall(b,X1-X0,S,RF,{...W,holes:[[8.9,10.1,2.35,3.05],[4.05,5.05,1.2,2.0]]}));
  onWall(b,'left',X1,0,Z0,b=>K.wall(b,X1-X0,S,RF,{...W,holes:[[1.2,2.4,1.9,2.6],[3.4,4.6,1.9,2.6],[8.2,9.4,2.0,2.9]]}));
  onWall(b,'back',X0,0,Z0,b=>K.wall(b,Z1-Z0,S,RF,{...W,holes:[[1.3,2.25,S-.02,S+2.1]]}));
  // corner posts, plinth and roof
  for(const x of[X0,X1])for(const z of[Z0,Z1])b.box(x+(x>0?.01:-.01),(S+RF)/2,z+(z>0?.01:-.01),.20,RF-S,.20,.025,TAN2);
  for(const z of[Z0,Z1])b.box((X0+X1)/2,S+.10,z+Math.sign(z)*.05,X1-X0,.20,.12,.02,CONCRETE_DARK);b.box(X0-.05,S+.10,-1.8,.12,.20,3,.02,CONCRETE_DARK);
  b.box((X0+X1)/2,RF-.10,(Z0+Z1)/2,X1-X0+.30,.20,Z1-Z0+.30,.025,TAN2);b.box((X0+X1)/2,RF+.001,(Z0+Z1)/2,X1-X0+.10,.012,Z1-Z0+.10,.002,ROOF);
  for(const x of[-3.9,.5,3.2])b.box(x,RF+.008,(Z0+Z1)/2,.05,.010,Z1-Z0,.002,DARK);
  // doors for people, windows with armoured flaps, vents
  onWall(b,'front',X1,S,Z1-1.025,b=>K.door(b,TAN,TAN2));onWall(b,'back',X0,S,Z0+1.775,b=>K.door(b,TAN,TAN2));
  onWall(b,'front',X1,2.25,Z1-7.7,b=>K.windowUnit(b,TAN,TAN2,{w:1.1}));onWall(b,'right',X0+9.5,2.70,Z1,b=>K.windowUnit(b,TAN,TAN2,{w:1.2}));
  onWall(b,'right',X0+4.55,1.60,Z1,b=>K.louvre(b,1.0,.8,DARK,TAN2));for(const x of[1.8,4])onWall(b,'left',X1-x,2.25,Z0,b=>K.windowUnit(b,TAN,TAN2,{w:1.2}));onWall(b,'left',X1-8.8,2.45,Z0,b=>K.louvre(b,1.2,.9,DARK,TAN2));
  // door surround, guide rails, hood with its motor, corner guards
  for(const s of[-1,1]){b.box(X1+.10,(S+DH)/2,DZ+s*(DW/2+.17),.16,DH-S,.14,.012,TAN2);b.box(X1+.19,(S+DH)/2,DZ+s*(DW/2+.17),.03,DH-S,.05,.004,STEEL);b.box(X1+.26,S+.55,DZ+s*(DW/2+.42),.22,1.1,.22,.03,CONCRETE)}
  b.box(X1+.16,HY+.24,DZ,.30,.20,DW+.62,.02,TAN2);b.box(X1+.34,HY+.27,DZ-1.5,.20,.22,.50,.02,DARK);for(const z of[-2,-1,0,1,2])b.box(X1+.10,HY+.06,DZ+z,.12,.14,.14,.01,TAN2);
  for(const s of[-1,1])onWall(b,'front',X1+.05,4.16,DZ+s*1.9,b=>K.bulkhead(b));
  // junction boxes and pipes on the front and sides
  onWall(b,'front',X1+.045,0,0,b=>{b.box(-1.55,1.45,.06,.30,.42,.12,.012,DARK);b.box(-1.55,1.62,.125,.16,.06,.01,.003,WHT);K.line(b,[[-1.55,1.66,.06],[-1.55,4.2,.06]],.018,DARK);b.box(4.15,1.35,.07,.50,.70,.14,.014,TAN2);b.box(4.15,1.35,.145,.40,.58,.012,.006,TAN);K.line(b,[[4.05,1.7,.07],[4.05,4.2,.07]],.022,STEEL);K.line(b,[[4.22,1.7,.07],[4.22,4.2,.07]],.022,STEEL)});
  for(const x of[-6.6,-2.6,2.9]){K.line(b,[[x,RF-.1,Z0-.12],[x,S+.25,Z0-.12],[x+.10,S+.08,Z0-.25]],.045,TAN2,8);for(const y of[1.2,2.6,3.9])b.box(x,y,Z0-.09,.13,.04,.12,.006,DARK)}
}

// the workshop engineers walk out of. Each surface gets darker further in, where little daylight reaches
function bay(b){
  const[x0,z0,z1,h]=BAY,x1=X1-.2,n=5,step=(x1-x0)/n,k=i=>.40+.13*i;
  for(let i=0;i<n;i++){const x=x0+(i+.5)*step,q=k(i);
    b.box(x,S+.004,(z0+z1)/2,step-.004,.014,z1-z0,.002,shade(CONCRETE,q*.8));b.box(x,h,(z0+z1)/2,step,.05,z1-z0,.004,shade(TAN2,q*.62));
    for(const z of[z0,z1]){const s=z<0?1:-1;b.box(x,(S+1.2)/2,z,step-.012,1.2-S,.05,.006,shade(OLV,q*1.1));b.box(x,(1.2+h)/2,z,step-.012,h-1.2,.05,.006,shade(TAN,q*.95));b.box(x-step/2,(S+h)/2,z+s*.06,.12,h-S,.10,.010,shade(TAN2,q*.8))}
    b.box(x-step/2+.02,h-.14,(z0+z1)/2,.10,.24,z1-z0,.010,shade(TAN2,q*.7))}
  b.box(x0,(S+1.2)/2,(z0+z1)/2,.06,1.2-S,z1-z0,.006,shade(OLV,.48));b.box(x0,(1.2+h)/2,(z0+z1)/2,.06,h-1.2,z1-z0,.006,shade(TAN,.42));
  // the gap between the front wall and the room
  for(const s of[-1,1])b.box(X1-.21,(S+DH)/2,DZ+s*(DW/2+.30),.05,DH-S,.72,.004,shade(TAN2,.8));b.box(X1-.21,(DH+h)/2,(z0+z1)/2,.05,h-DH,z1-z0,.004,shade(TAN2,.7));
  // back wall: inner door, office window, shelves. Left: bench and tools. Right: racks, drums, tyres
  const D=(m,q=.62)=>shade(m,q);
  onWall(b,'front',x0+.03,S,.55,b=>K.door(b,D(TAN2,.6),D(TAN2,.45),{lamp:false}));
  onWall(b,'front',x0+.03,S,-1.45,b=>K.shelves(b,2.3,2.1,4,[D(OLV),D(CAN2),D(OLV,.5),D(TAN2,.6)],{seed:4}));
  onWall(b,'front',x0+.03,S,-3.55,b=>K.shelves(b,1.6,2.1,4,[D(OLV),D(CANV,.5),D(TAN2,.55)],{seed:9}));
  b.box(x0+.05,2.75,-2.4,.04,.62,2.0,.008,DARK);b.box(x0+.075,2.75,-2.4,.012,.52,1.9,.003,shade(WHT,.42,{r:.94}));for(let i=0;i<6;i++)b.box(x0+.083,2.62+(i%3)*.13,-3.1+i*.27,.006,.05,.20,.001,i%2?DARK:RED);
  onWall(b,'right',1.95,S,z0+.03,b=>K.workbench(b,2.5));onWall(b,'right',1.95,1.95,z0+.03,b=>K.tools(b,2.3,1.0));
  onWall(b,'left',.55,S,z1-.03,b=>K.shelves(b,2.2,2.2,4,[D(OLV,.7),D(CAN2,.7),D(TAN2,.7)],{seed:14}));
  for(const[x,z,y]of[[2.35,.86,0],[2.35,.86,.33],[3.05,.80,0]])b.at(x,S+.17+y,z,0,0,PI/2),K.tyre(b,.46,.32),b.pop();
  K.barrel(b,3.72,S,.88,D(OLV,.8));b.at(3.55,S,-4.1);K.jerryCan(b,D(OLV,.8));b.pop();b.at(3.55,S,-3.88);K.jerryCan(b,D(OLV,.7));b.pop();
  // hoist on a rail, strip lamps, conduits, cable loops
  b.box((x0+x1)/2,h-.34,DZ,x1-x0-.2,.16,.12,.008,shade(DARK,1.2));b.box(1.2,h-.50,DZ,.34,.20,.26,.02,D(TAN2));b.bar([1.2,h-.55,DZ],[1.2,2.78,DZ],.010,STEEL,5);K.torus(b,1.2,2.70,DZ,.06,.016,STEEL,0,0,0,12);
  for(const x of[.6,2.6])for(const z of[-3.1,.1]){b.at(x,h-.20,z);K.striplight(b,1.5);b.pop()}
  for(const y of[3.1,3.2])K.line(b,[[x0+.1,y,z0+.07],[x1-.1,y,z0+.07]],.014,DARK,5);b.at(3.65,1.75,z0+.09);for(let i=0;i<3;i++)K.torus(b,0,0,i*.025,.20,.012,RUB);b.pop();
  b.box(4.0,1.45,z1-.06,.30,.42,.10,.010,D(DARK,1));K.line(b,[[4.0,1.66,z1-.06],[4.0,3.9,z1-.06]],.014,DARK);b.post(3.35,S+.9,z1-.12,.06,.38,RED,12,.02);
}

function upper(b){
  const W={mat:TAN,core:TAN2,rows:[5.9]},D=UZ1-UZ0;
  onWall(b,'right',UX0,0,UZ1,b=>K.wall(b,UM-UX0,RF,TOP-.3,{...W,holes:[[2.45,3.40,RF,RF+2.1],[.7,1.7,5.7,6.4]]}));
  onWall(b,'back',UX0,0,UZ0,b=>K.wall(b,D,RF,TOP-.3,{...W,holes:[[2.6,3.8,5.7,6.4]]}));onWall(b,'left',UM,0,UZ0,b=>K.wall(b,UM-UX0,RF,TOP-.3,{...W,holes:[[1.5,2.7,5.7,6.4]]}));
  onWall(b,'right',UX0+2.925,RF,UZ1,b=>K.door(b,TAN,TAN2));onWall(b,'right',UX0+1.2,6.05,UZ1,b=>K.windowUnit(b,TAN,TAN2,{w:1.0}));
  onWall(b,'back',UX0,6.05,UZ0+3.2,b=>K.louvre(b,1.2,.7,DARK,TAN2));onWall(b,'left',UM-2.1,6.05,UZ0,b=>K.windowUnit(b,TAN,TAN2,{w:1.2}));
  // watch room: low armoured wall, slanted glass on three sides
  const w=UX1-UM;onWall(b,'right',UM,0,UZ1,b=>K.wall(b,w,RF,SILL,{...W,rows:[]}));onWall(b,'front',UX1,0,UZ1,b=>K.wall(b,D,RF,SILL,{...W,rows:[],pitch:1.36}));onWall(b,'left',UX1,0,UZ0,b=>K.wall(b,w,RF,SILL,{...W,rows:[]}));
  const lo=[[UM,UZ1],[UX1,UZ1],[UX1,UZ0],[UM,UZ0]],hi=[[UM,UZ1+OUT],[UX1+OUT,UZ1+OUT],[UX1+OUT,UZ0-OUT],[UM,UZ0-OUT]];
  b.loft(lo.map(([x,z])=>[x,SILL,z]),hi.map(([x,z])=>[x,HEAD,z]),.004,GLASS);
  for(const[i,n,out]of[[0,3,[0,-.3,1]],[1,5,[1,-.3,0]],[2,3,[0,-.3,-1]]]){const at=(P,y,u)=>[P[i][0]+(P[i+1][0]-P[i][0])*u,y,P[i][1]+(P[i+1][1]-P[i][1])*u];
    for(let k=0;k<=n;k++)K.beam(b,at(lo,SILL,k/n),at(hi,HEAD,k/n),k%n?.09:.17,.12,TAN2,out,.012);
    for(const[P,y]of[[lo,SILL],[hi,HEAD]])K.beam(b,at(P,y,0),at(P,y,1),.13,.16,TAN2,out,.014);
    // armoured flaps over the glass, propped open on struts
    const o=[out[0],0,out[2]];for(let k=0;k<n;k++){const a=at(hi,HEAD+.10,(k+.035)/n),c=at(hi,HEAD+.10,(k+.965)/n),e=(p,r,y)=>[p[0]+o[0]*r,p[1]+y,p[2]+o[2]*r],q=.10,f=.78,g=.17;
      b.loft([e(a,q,0),e(c,q,0),e(c,f,g),e(a,f,g)],[e(a,q,.045),e(c,q,.045),e(c,f,g+.045),e(a,f,g+.045)],.010,TAN);
      for(const p of[a,c]){const m=at(lo,SILL+.0,p===a?(k+.06)/n:(k+.94)/n),t=.70,z=m.map((v,j)=>v+(e(p,0,0)[j]-v)*t);b.bar(z,e(p,.62,g*.7),.012,DARK,5)}
      const m0=e(a,.42,.12),m1=e(c,.42,.12);K.beam(b,m0,m1,.05,.03,TAN2,[0,1,0],.004)}}
  for(const s of[-1,1]){const z=s>0?UZ1:UZ0;b.loft([[UM-.10,SILL-.1,z-s*.05],[UM,SILL-.1,z-s*.05],[UM,SILL-.1,z+s*.06],[UM-.10,SILL-.1,z+s*.06]],[[UM-.10,TOP-.28,z-s*.05],[UM,TOP-.28,z-s*.05],[UM,TOP-.28,z+s*(OUT+.06)],[UM-.10,TOP-.28,z+s*(OUT+.06)]],.010,TAN2)}
  // roofs
  b.box((UX0+UM)/2,TOP-.15,-1.6,UM-UX0+.24,.30,D+.24,.03,TAN2);b.box((UM+UX1+OUT)/2,TOP-.17,-1.6,w+OUT+.16,.34,D+OUT*2+.20,.03,TAN2);
  b.box((UX0+UX1)/2,TOP+.002,-1.6,UX1-UX0+.1,.014,D+.1,.003,ROOF);for(const x of[UX0,UM])for(const z of[UZ0,UZ1])b.box(x,(RF+TOP)/2-.1,z,.16,TOP-RF-.2,.16,.02,TAN2);
  // roof edge fittings
  for(const x of[-3.4,.4])b.box(x,TOP+.012,-1.6,.05,.012,D,.002,DARK);
}

function roofs(b){
  // railings round the terrace and the upper roof, with a gap where the stairs arrive
  const e=.06,y=RF+.01;K.railing(b,[[-1.94,y,Z1-e],[X1-e,y,Z1-e],[X1-e,y,Z0+e],[X0+e,y,Z0+e],[X0+e,y,Z1-e],[-3.04,y,Z1-e]],TAN2);
  // stairs up the side, landing on four legs
  b.at(4.3,S,Z1+.80,0,PI,0);K.stairs(b,24,TAN2,DARK,{rise:(RF-S)/24,run:.26,w:1.05});b.pop();
  b.box(-2.50,RF-.03,Z1+.75,1.14,.06,1.24,.008,DARK);b.box(-2.50,RF-.11,Z1+.75,1.10,.10,1.20,.01,TAN2);for(const x of[-3,-2.0])b.box(x,(S+RF)/2-.05,Z1+1.28,.10,RF-S-.1,.10,.012,TAN2);K.line(b,[[-3,1.2,Z1+1.28],[-2,3.8,Z1+1.28]],.018,TAN2);K.line(b,[[-2,1.2,Z1+1.28],[-3,3.8,Z1+1.28]],.018,TAN2);
  K.railing(b,[[-3.04,y,Z1+.10],[-3.04,y,Z1+1.32],[-1.96,y,Z1+1.32]],TAN2);
  // ladder to the upper roof, pipes, cable trays and ducts
  onWall(b,'back',UX0-.02,0,.9,b=>K.ladder(b,RF+.1,TOP+.9,TAN2));
  for(const z of[-4.35,-4.15])K.line(b,[[UX0-.02,RF+.25,z],[X0+.4,RF+.25,z]],.05,TAN2,8);
  b.box(-3.35,TOP+.20,-4.1,2.6,.30,.46,.02,PANEL);for(const x of[-4.3,-3.35,-2.4])b.box(x,TOP+.20,-4.1,.05,.35,.51,.008,TAN2);b.box(-2.0,TOP+.20,-3.4,.46,.30,1.0,.02,PANEL);
  b.box(-1.5,TOP+.04,.95,3.4,.05,.30,.006,DARK);for(let i=0;i<4;i++)K.line(b,[[-3.1,TOP+.08,.85+i*.06],[.1,TOP+.08,.85+i*.06]],.018,i%2?RUB:STRAP,5);
  for(const[x,z]of[[-4.9,-3.0],[.9,-1.2]]){b.post(x,TOP,z,.13,.34,TAN2,16,.01);b.post(x,TOP+.36,z,.21,.07,TAN2,18,.02)}
  b.box(.2,TOP+.06,.9,.9,.10,.9,.012,TAN2);b.box(.2,TOP+.13,.9,.70,.05,.70,.012,TAN);b.tube([[.42,TOP+.15,.8],[.42,TOP+.21,.8],[.42,TOP+.21,1.0],[.42,TOP+.15,1.0]],.011,STEEL,5); // roof hatch
  // radome on its drum
  b.post(-3.55,TOP,-1.35,1.50,.10,TAN2,40,.02);b.post(-3.55,TOP+.09,-1.35,1.34,.66,TAN,40,.02);for(let i=0;i<20;i++){const a=i/20*2*PI;b.at(-3.55,0,-1.35,0,a,0).box(1.36,TOP+.42,0,.04,.60,.07,.008,TAN2).pop()}b.post(-3.55,TOP+.72,-1.35,1.44,.07,TAN2,40,.012);
  b.at(-3.55,TOP+.78+1.75*.60,-1.35);K.radome(b,1.75,K.RADOME,{cut:-.60});b.pop();b.at(-3.55,TOP+.78+1.75*1.6+.10,-1.35).post(0,-.12,0,.05,.16,DARK,10).post(0,.03,0,.045,.09,RED,12,.02).pop();
  // post of the turning radar
  b.post(.75,TOP,-3.55,.34,.05,TAN2,24,.01);b.post(.75,TOP+.04,-3.55,.15,1.0,TAN,18,.01);for(let i=0;i<4;i++){const a=(i+.5)*PI/2;b.bar([.75+Math.cos(a)*.30,TOP+.05,-3.55+Math.sin(a)*.30],[.75+Math.cos(a)*.13,TOP+.75,-3.55+Math.sin(a)*.13],.018,TAN2,5)}b.post(.75,TOP+1.0,-3.55,.21,.16,DARK,20,.015);
  // whip antennas, small dish, weather mast
  for(const[x,z,h]of[[UX0+.3,UZ1-.3,4.2],[UX0+.3,UZ0+.4,3.6],[1.9,1.9,3.4]]){b.at(x,TOP,z);K.whip(b,h,.06);b.pop()}
  b.at(4.05,RF,-4.85);b.post(0,0,0,.05,1.25,TAN2,12);b.box(0,.02,0,.40,.03,.40,.006,TAN2);b.at(.12,1.35,0,0,.35,.75);K.dish(b,.62,shade(TAN,1.05),TAN2);b.pop();b.pop();
  // lattice mast at the back corner with aerials and stays
  const mx=-6.35,mz=-4.85,mh=9.6;b.at(mx,RF,mz);K.lattice(b,mh,TAN2,{s0:.62,s1:.32});b.box(0,mh+.02,0,.36,.04,.36,.006,DARK);b.post(0,mh+.03,0,.03,1.9,STEEL,8);
  for(const[y,l]of[[mh-.4,.9],[mh-1.6,1.15],[mh-3.4,.8]]){b.at(0,y,0,0,y,0);b.bar([-l,0,0],[l,0,0],.018,STEEL,6);for(const s of[-1,1]){b.post(s*l,-.55,0,.022,1.1,WHT,8,.006);b.post(s*l,-.04,0,.035,.08,DARK,8)}b.pop()}
  for(const y of[mh-2.4,mh-4.6])b.at(.18,y,.1,0,-.5,0).cyl(0,.13,.24,shade(WHT,.6),22,.03).pop();b.post(0,mh+1.9,0,.05,.10,RED,10,.02);K.line(b,[[.12,mh,.02],[.12,.3,.05]],.022,RUB,6);b.pop();
  for(const p of[[X0+.2,RF+.02,1.9],[-3.3,TOP,UZ0+.1],[UX0+.1,TOP,.3]])b.bar([mx,RF+7.4,mz],p,.008,STEEL,4);
  // cameras and lamps on the front of the watch room and the terrace
  for(const z of[UZ1+.1,UZ0-.1]){b.at(UX1+OUT+.05,TOP+.02,z,0,z>0?-.5:.5,-.2);b.box(0,.12,0,.05,.24,.05,.006,DARK);b.box(.12,.26,0,.34,.13,.13,.02,WHT);b.box(.295,.26,0,.012,.09,.09,.003,GLASS);b.pop()}
}

function yard(b){
  // container shelters: one along the right side, one across the back. Both stand on timbers
  for(const[x,z,r]of[[-6.67,4.72,0],[-8.5,-1.7,PI/2]]){b.at(x,S,z,0,r,0);for(const u of[-2.7,0,2.7])b.box(u,.07,0,.24,.14,2.5,.012,shade(CANV,.6));b.pop()}
  // step to the shelter doors
  b.box(-3.25,S+.09,4.4,.60,.18,1.0,.012,DARK);b.at(-8.15,S+.09,-5.05).box(0,0,0,1.0,.18,.55,.012,DARK).pop();
  // cable bundle from shelter to block, and the entry plate
  for(let i=0;i<4;i++)b.tube([[-6.9-i*.06,2.3,3.52],[-6.98-i*.06,1.7,3.38],[-6.95-i*.05,1.5,3.30],[-6.6-i*.05,1.75,3.26]],.028,i%2?RUB:STRAP,6,10);b.box(-6.62,1.85,3.27,.42,.34,.06,.01,DARK);
  // satellite terminal on its pad
  b.at(2.1,S,6.15);b.box(0,.05,0,1.5,.10,1.5,.02,CONCRETE_DARK);for(let i=0;i<3;i++){const a=i/3*2*PI+.4;b.bar([Math.cos(a)*.66,.12,Math.sin(a)*.66],[0,.80,0],.035,TAN2,8);b.post(Math.cos(a)*.66,.10,Math.sin(a)*.66,.10,.03,DARK,12)}b.post(0,.10,0,.11,1.0,TAN,18,.01);b.box(0,1.16,0,.34,.24,.34,.02,TAN2);b.box(-.32,.62,.05,.26,.42,.40,.02,TAN);
  b.at(.10,1.62,0,0,-.55,.62);K.dish(b,1.2,shade(WHT,.72,{r:.6,p:.3}),TAN2);b.box(-.62,0,0,.24,.34,.34,.02,TAN2);b.pop();b.pop();K.line(b,[[1.8,S+.03,6.1],[1.2,S+.03,5.2],[1.1,S+.03,Z1+.15]],.024,RUB,6);
  // guard post of sandbags with its roof on poles
  K.sandbags(b,[[5.0,4.9],[7.9,4.9],[7.9,7.6],[5.0,7.6]],8,{y:S,seed:3,mat:SACK});for(const[x,z]of[[5.2,5.25],[7.55,5.25],[7.55,7.25],[5.2,7.25]])b.box(x,S+1.25,z,.09,2.5,.09,.008,shade(CANV,.62));
  for(const z of[5.25,7.25])b.box(6.38,S+2.52,z,2.9,.12,.08,.008,shade(CANV,.55));for(let i=0;i<13;i++)b.at(5.02+i*.226,S+2.62+(i%2)*.012,6.25,0,0,(i%2?1:-1)*.05).box(0,0,0,.24,.022,2.75,.004,shade(TAN2,.86+.05*(i%3))).pop();
  K.sandbags(b,[[5.15,5.3],[7.6,5.3]],1,{y:S+2.64,seed:8,mat:SACK});K.sandbags(b,[[5.15,7.2],[7.6,7.2]],1,{y:S+2.64,seed:5,mat:SACK});b.at(7.0,S,5.7);K.crate(b,.6,.4,.42,OLV);b.pop();b.at(5.7,S,7.05);K.crate(b,.7,.36,.40,CAN2);b.pop();
  // stores beside the stairs and behind the blast walls
  for(const[x,z,w,h,d,m,y,r]of[[-.6,6.2,1.1,.62,.75,OLV,0,.05],[-.55,6.2,.9,.44,.6,CAN2,.62,-.1],[-1.8,6.3,.9,.7,.8,TAN2,0,-.08],[3.3,-6.9,1.2,.7,.8,OLV,0,.1],[4.6,-7.0,1.0,.6,.7,CAN2,0,-.06],[3.35,-6.9,1.0,.45,.6,OLV,.7,.02]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const[x,z]of[[5.9,-7.2],[6.55,-7.05],[6.2,-6.5]])K.barrel(b,x,S,z,OLV);for(let i=0;i<4;i++){b.at(.6+i*.02,S,4.95+i*.20);K.jerryCan(b,i%2?OLV:shade(OLV,.8));b.pop()}
  for(const z of[-4.1,1.75]){b.at(8.2,S-.06,z);K.bollard(b,TAN2);b.pop()}
  // flag pole
  b.post(8.0,S-.05,-6.6,.22,.30,CONCRETE,18,.03);b.post(8.0,S+.2,-6.6,.055,8.3,shade(WHT,.7,{r:.5}),14,.01);b.post(8.0,S+8.5,-6.6,.09,.12,MAT.brass,12,.05);b.bar([8.06,1.2,-6.6],[8.06,8.5,-6.6],.006,STRAP,4);
  b.at(7.95,S+6.75,-6.6,0,-.95,0);K.flag(b,2.6,1.45,(u,v)=>u<.4&&v>6/13?NAVY:Math.floor(v*13)%2?CLOTHWHITE:STRIPE,20,13,[...Array(9).keys()].flatMap(r=>[...Array(r%2?5:6).keys()].map(c=>[.4*(c+(r%2?1:.5))/6,6/13+7/13*(r+.5)/9,.045])));b.pop();
}

// ---------- the workshop door: two panels that fold up and out
function doorPanel(y0,y1,top){const b=new Builder(),x=HX,h=y1-y0,ym=(y0+y1)/2,W=DW+.18;
  b.box(x+.045,ym,DZ,.07,h-.02,W,.010,TAN2);const n=5;for(let i=0;i<n;i++){const z=DZ-W/2+(i+.5)*W/n;b.box(x+.088,ym,z,.030,h-.14,W/n-.05,.012,TAN);
    if(top&&i%2===0||top&&i%2){b.box(x+.106,ym+.12,z,.016,.34,.60,.006,TAN2);b.box(x+.114,ym+.12,z,.010,.25,.50,.003,GLASS)}else for(const q of[-.36,0,.36])b.box(x+.108,ym+q,z,.018,.045,W/n-.16,.006,TAN2)}
  for(const z of[-1.9,-.95,0,.95,1.9])b.at(x,y1,DZ+z-.10,0,-PI/2,0).cyl(0,.20,.026,STEEL,10,.004).pop();
  for(const y of[y0+.32,y1-.32])b.box(x+.002,y,DZ,.020,.10,W-.2,.004,shade(TAN2,.7));for(const z of[-1.5,0,1.5])b.box(x-.002,ym,DZ+z,.018,h-.7,.08,.004,shade(TAN2,.7));
  if(!top){b.box(x+.045,y0+.005,DZ,.09,.05,W,.010,RUB);b.tube([[x+.10,y0+.55,DZ-.2],[x+.16,y0+.55,DZ-.2],[x+.16,y0+.55,DZ+.2],[x+.10,y0+.55,DZ+.2]],.014,STEEL,6)}
  for(const s of[-1,1])b.box(x+.04,ym,DZ+s*(W/2+.02),.05,h*.9,.03,.006,STEEL);
  return b.geometry()}

// flat radar aerial, drawn about the origin. It faces +x
function radar(){const b=new Builder();b.at(0,TOP+1.16,0);
  b.post(0,0,0,.13,.20,TAN2,18,.01);b.box(-.02,.30,0,.24,.22,.50,.02,TAN);b.box(-.30,.28,0,.30,.24,.34,.02,TAN2);
  K.surface(b,(u,v)=>{const z=(.5-u)*2.7,y=.18+v*.72;return[.30-.16*Math.cos(z*.95)*1.0-.18*(v-.5)**2*1.6+.02,y,z]},14,6,shade(TAN,1.02));K.surface(b,(u,v)=>{const z=(u-.5)*2.7,y=.18+v*.72;return[.27-.16*Math.cos(z*.95)-.18*(v-.5)**2*1.6+.0,y,z]},14,6,TAN2);
  const e=(z,v)=>[.29-.16*Math.cos(z*.95)-.288*(v-.5)**2,.18+v*.72,z];for(const v of[0,1])b.tube([...Array(9).keys()].map(i=>e(-1.35+i*.3375,v)),.020,TAN2,6,16);for(const s of[-1,1])b.tube([0,.25,.5,.75,1].map(v=>e(s*1.35,v)),.020,TAN2,6,8);
  for(const z of[-.95,-.45,.45,.95])b.bar([-.05,.30,z*.25],[.12,.36+Math.abs(z)*.2,z],.016,TAN2,5);b.bar([.05,.22,0],[.72,.36,0],.022,TAN2,6);b.box(.74,.42,0,.10,.10,.40,.015,DARK);b.pop();return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['block',block],['upper_floor',upper],['workshop',bay],['roof_kit',roofs],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('container',shape(b=>K.shelter(b,TAN,TAN2)),[[-6.67,S+.14,4.72],[-8.5,S+.14,-1.7,PI/2]]);
  copies('basket_wall',shape(b=>K.basketWall(b,5,{seed:2,lip:true})),[[-10.45,S,-5.7,PI/2],[-10.45,S,-.12,PI/2],[-10.45,S,5.46,PI/2],[-10.45,S+1.40,-5.6,PI/2],[-10.45,S+1.40,0,PI/2],[-7.1,S,8.02],[-1.52,S,8.02,PI],[-7.1,S,-8.02],[-1.52,S,-8.02,PI],[-7.0,S+1.40,-8.02,PI]]);
  copies('blast_wall',shape(b=>K.blastWall(b)),[[4.62,S-.02,-7.98],[6.13,S-.02,-7.98],[7.64,S-.02,-7.98]]);
  copies('air_conditioner',shape(b=>{b.at(0,RF,0);K.acUnit(b,TAN,TAN2);b.pop()}),[[-6.25,0,-2.9,-PI/2],[-6.25,0,-1.5,-PI/2],[-4.6,TOP-RF,.95,0],[-5.6,S+2.75-RF,4.9,0],[-4.3,S+2.75-RF,4.9,0],[.55,TOP-RF,-.55-1.4,PI/2]]);
  copies('generator',shape(b=>K.generator(b,TAN,TAN2)),[[-5.4,S,-6.75,PI],[-1.5,S,-6.75,PI],[-7.2,S,6.75]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.6,TAN2)),[[5.6,S,-5.1,.5],[3.6,S,7.9,-.7],[-9.3,S,7.0,PI-.5],[-9.3,S,-7.0,PI+.5]]);
  root.add(mk(shape(b=>{const X=[-9.7,-3.3],f=(u,v)=>[X[0]+(X[1]-X[0])*u,S+3.35-.95*v+.16*Math.cos(u*4*PI)-.34*Math.sin(PI*v)*(1-.4*Math.abs(Math.sin(u*2*PI))),5.65+v*2.95];K.camoNet(b,f,[CAN2,CANV,TAN2,OLV],{n:3000});
    for(const u of[0,.5,1])for(const v of[0,1]){const p=f(u,v);b.bar([p[0],v?S+1.3:S+2.72,p[2]-(v?.08:0)],[p[0],p[1]+.05,p[2]],.028,TAN2,7)}}),'net'));
  // workshop door
  const top=K.hinged(root,mk(doorPanel(HM,HY,true),''),'door_upper',[HX,HY,DZ]),low=K.hinged(top,mk(doorPanel(S+.02,HM,false),''),'door_lower',[HX,HM,DZ],[HX,HY,DZ]);
  const moving=[{node:top,name:'door_upper',axis:[0,0,1],limits:[0,84],moves:{doors:[[0,0],[1,84]]}},{node:low,name:'door_lower',axis:[0,0,1],limits:[-168,0],moves:{doors:[[0,0],[1,-168]]}}];
  const spin=new THREE.Group();spin.name='radar';spin.position.set(.75,0,-3.55);spin.rotation.y=.5;spin.add(mk(radar(),'radar_mesh'));root.add(spin);
  // the slab reaches further back than forward: move everything so its middle sits on the origin
  const centre=()=>root.children.forEach(c=>c.position.x+=1);
  // markings
  const ink='#1c1b18',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(t,w,h,x,y,z,r,seed)=>{const d=decal(text(t),w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put('HQ',.95,.62,UX1+.0465,4.98,-1.6,PI/2,3);put('HQ',.95,.62,UX0-.0465,6.5,-3.85,-PI/2,5);put('01',.62,.42,X1+.0465,2.95,2.17,PI/2,7);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(9.6,0,DZ);root.add(spawn);centre();
  return{root,sheets:surfacesReady(),spawn,moving,radars:[{node:spin,name:'radar',axis:'y',speed:.9}]}}
