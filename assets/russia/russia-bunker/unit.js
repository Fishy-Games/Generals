// Russian Bunker: one squad goes inside and shoots out through the slits. x forward, y up, z right, metres.
// Our own design, put together from cast concrete pillboxes: thick sloped walls with cut corners, slits that widen outwards, a heavy
// chamfered roof, a deep doorway with a steel door, and earth heaped against the three sides that face the enemy.
// The door is on +x, where the squad walks in and out. The slits look the other three ways.
import * as THREE from 'three';
import {PAINT,MAT,decal,flagRussia} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as F from '../../../core/base-bunker.js';

export const meta={
  id:'russia-bunker',name:'Bunker',faction:'russia',kind:'building',
  size:{hull:8.5,width:7.4},   // our own design size: walls 6 x 5.2 m, with the earth bank round them
  contact:[4.0,3.3],           // half length and half width of the cleared ground
  shelter:[0,-5],              // no running gear to keep dark
  view:{close:11,look:1.35,soft:1.6},
  sources:['https://military-review.com/12545607-prefabricated-reinforced-concrete-pillboxes','https://en.wikipedia.org/wiki/Bunker','https://www.wikipedia.org/wiki/Pillbox_(military)'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'An original design, not a real building. The walls are 0.6 to 0.85 m thick, inside the 0.6 to 0.9 m published for pillboxes. Everything else is our own estimate',
    'Only the steel door moves. The slits have no shutters',
    'Lamps are pale surfaces. They do not give off light, and the stove does not smoke',
    'No soldiers are shown inside, and no damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,olive:OLV,canvas:CANV,canvasDark:CAN2,tailLight:RED,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK,EARTH}=K,{PI,sin,cos,min,max}=Math;
const CAST=on(mix(GRN,CONCRETE,.13,{r:.92,p:.26}),CAST_SHEET),CAP=on(mix(GRN2,CONCRETE_DARK,.12,{r:.92,p:.4}),CAST_SHEET),SOIL=shade(EARTH,1.15),WOOD=shade(CANV,.8);

// ---------- the main sizes
const S=.10,FL=S+.06,C=2.30;                 // top of the slab, top of the floor boards the men stand on, ceiling
const LO=[[3,-2],[2.5,-2.6],[-2.1,-2.6],[-3,-1.75],[-3,1.75],[-2.1,2.6],[2.5,2.6],[3,2]];                 // outline at the bottom
const HI=[[3,-1.85],[2.55,-2.25],[-1.95,-2.25],[-2.65,-1.55],[-2.65,1.55],[-1.95,2.25],[2.55,2.25],[3,1.85]]; // and under the roof
const XI=2.3,XB=-2.15,ZI=1.75,Q=.22;         // the room: front, back, half width, cut corners
const INN=[[XI,-ZI+Q],[XI-Q,-ZI],[XB+Q,-ZI],[XB,-ZI+Q],[XB,ZI-Q],[XB+Q,ZI],[XI-Q,ZI],[XI,ZI-Q]];
const V={out:[1.26,1.86],inn:[FL+1.20,FL+1.62],wo:1.25,wi:.78}; // rifles are held 1.35 m up, eyes are at 1.58 m
const SIDE=[-1.05,1.0],BACK=[-.76,.76];      // middles of the slits: along x on the sides, along z at the back
const DZ=-.25,DW=1.06,DT=2.19;               // door: middle, width, top of the opening
const PX=3.46,HX=PX+.09,HZ=DZ-DW/2-.02;      // front of the doorway, hinge of the door
const MX=(XI+XB)/2;                          // middle of the long inner walls

function slab(b){
  b.prism([[-2.9,-.6],[4.35,-.6],[4.35,0],[3.95,S],[-2.9,S]],-2.75,2.75,.03,CONCRETE);
  for(let j=0;j<3;j++)b.box(3.62+.02,S+.006,-1.83+j*1.83,.62,.024,1.80,.008,shade(CONCRETE,.9+j%2*.07));
  b.box(PX+.30,S+.03,DZ,.50,.02,.94,.004,DARK);for(let i=0;i<9;i++)b.box(PX+.30,S+.042,DZ-.42+i*.105,.48,.010,.028,.002,STEEL);
}
function walls(b){
  const s=at=>({at,...V}),d={at:-DZ,wo:DW,wi:DW,out:[S-.03,DT],inn:[S-.03,DT]};
  F.castRing(b,LO,HI,INN,S-.03,C,{1:SIDE.map(x=>s(MX-x)),3:BACK.map(s),5:SIDE.map(x=>s(x-MX)),7:[d]},[.68,V.out[0],V.out[1]],CAST);
  // brow over each slit, and a stepped steel frame deep inside it
  const tl=Math.atan(.35/(C-S)),wallAt=(k,y)=>LO[k].map((v,i)=>v+(HI[k][i]-v)*(y-S)/(C-S));
  const brow=(f,x,y,z)=>onWall(b,f,x,y,z,b=>{b.at(0,0,0,0,PI/2,0).prism([[.06,0],[-.26,.03],[-.26,.10],[.06,.20]],-V.wo/2-.12,V.wo/2+.12,.016,CAP).pop()});
  for(const x of SIDE)for(const q of[-1,1])brow(q>0?'right':'left',x,1.93,q*wallAt(5,1.93)[1]);for(const z of BACK)brow('back',wallAt(3,1.93)[0],1.93,z);
}
const frameUnit=b=>{F.slitFrame(b,V.wi,V.inn,.13,GRN2);const m=(V.inn[0]+V.inn[1])/2;for(const s of[-1,1])b.box(s*(V.wi/2+.035),m,.10,.07,.52,.035,.008,GRN2);for(const y of[V.inn[0]-.03,V.inn[1]+.03])b.box(0,y,.10,V.wi+.14,.06,.035,.008,GRN2);};

// grass k times the usual height, so it doesn't cover the slits
const low=(b,k,f,n,mats,seed)=>{b.at(0,0,0,0,0,0,[1,k,1]);K.turf(b,(u,v)=>{const p=f(u,v);p[1]/=k;return p},n,mats,seed);b.pop()};
function roof(b){
  const r=(g,y,f=g)=>HI.map(([x,z])=>{const l=Math.hypot(x,z);return[x+(x>2.9?f:Math.sign(x)*g*(Math.abs(x)>2.6?1:.75)),y,z+Math.sign(z)*g*(Math.abs(z)>2?1:.75)]});
  b.loft(r(.04,C-.02,.02),r(.30,C+.17,.16),.02,CAP);b.loft(r(.30,C+.169,.16),r(.30,C+.30,.16),.022,CAP);b.loft(r(.30,C+.299,.16),r(-.28,C+.52,-.25),.03,CAP);
  // earth and grass thrown over the back half, held by a row of bags
  const y=C+.50,top=(u,v)=>{const x=-2.32+u*2.75,z=(.5-v)*3.75*(1-.16*max(0,.35-u)/.35);return[x,y+.02+.20*max(0,sin(PI*u)*sin(PI*v))**.6+.02*sin(x*4+z*2.3)-.05*(1-max(0,sin(PI*u)*sin(PI*v))**.5),z]};
  K.surface(b,top,18,20,SOIL);low(b,.45,(u,v)=>top(.05+u*.9,.05+v*.9),1000,[shade(CANV,2.0),shade(CANV,1.6),shade(CANV,1.2),shade(OLV,1.3)],9);
  K.sandbags(b,[[.52,-1.85],[.52,1.85]],2,{y:y-.02,seed:83,mat:on(shade(CAN2,1.15),CANVAS)});
  // periscope, vents, stove pipe, aerial, lifting loops
  b.at(1.45,y,-.95);b.post(0,0,0,.20,.06,GRN2,18,.012);b.post(0,.05,0,.12,.30,GRN,16,.01);b.box(.0,.42,0,.24,.17,.22,.022,GRN);b.box(-.122,.43,0,.01,.09,.15,.002,MAT.glass);b.pop();
  b.at(1.3,y-.02,1.05);F.ventPipe(b,.55,.07,GRN2);b.pop();b.at(2.0,y-.02,-1.35);F.ventPipe(b,.32,.10,GRN2);b.pop();
  b.at(.95,y-.02,-1.55);b.box(0,.05,0,.24,.12,.24,.01,GRN2);b.at(0,.08,0);K.whip(b,2.5,-.05);b.pop();b.pop();
  for(const z of[-.2,1.55])K.torus(b,1.95,y+.03,z,.06,.014,STEEL,0,.4,0,12);
}
// earth heaped against the left, back and right walls. u goes along the bank, v from the wall outwards
const IN=[[2.3,-2.42],[-2.05,-2.42],[-2.82,-1.66],[-2.82,1.66],[-2.05,2.42],[2.3,2.42]],OUT=[[2.3,-3.6],[-2.4,-3.6],[-4.05,-2.1],[-4.05,2.1],[-2.4,3.6],[2.3,3.6]],AT=[0,.32,.42,.58,.68,1];
function bank(u,v){let i=0;while(i<4&&u>AT[i+1])i++;const t=(u-AT[i])/(AT[i+1]-AT[i]),p=P=>[P[i][0]+(P[i+1][0]-P[i][0])*t,P[i][1]+(P[i+1][1]-P[i][1])*t],a=p(IN),c=p(OUT),k=v*v*(3-2*v),n=.06*sin(u*41+v*5)+.05*sin(u*87+v*13)+.04*sin(v*23+u*60);
  return[a[0]+(c[0]-a[0])*v,1.10-1.50*(k*.62+v*.38)+n*sin(PI*min(1,v))-.04*(1-v)*(1+sin(u*52)),a[1]+(c[1]-a[1])*v]}
function berm(b){
  K.surface(b,(u,v)=>bank(1-u,v),56,12,SOIL);low(b,.62,(u,v)=>bank(u,.22+v*.74),4000,[shade(CANV,2.0),shade(CANV,1.6),shade(CANV,1.2),shade(OLV,1.3)],5);
  // retaining walls at both ends of the bank
  for(const s of[-1,1])b.at(2.28,0,s*2.36,0,-s*PI/2,0).prism([[0,-.5],[1.32,-.5],[1.32,.22],[.95,.55],[.30,1.24],[0,1.24]],-.12,.12,.025,CAST).pop();
  K.sandbags(b,[[-2.94,-1.5],[-2.94,1.5]],1,{y:.98,seed:44,mat:on(shade(CAN2,1.1),CANVAS)});
}
// the deep doorway and what stands beside it
function front(b){
  for(const s of[-1,1]){const a=DZ+s*DW/2,c=DZ+s*(DW/2+.40);b.prism([[2.95,S-.03],[PX,S-.03],[PX,2.26],[2.95,2.26]],min(a,c),max(a,c),.025,CAST);b.box(PX+.02,(S+DT)/2,DZ+s*(DW/2+.05),.12,DT-S,.12,.012,GRN2);
    for(let i=0;i<4;i++)b.box(PX+.004,S+.32+i*.40,DZ+s*(DW/2+.26),.02,.19,.20,.003,i%2?WHT:DARK)}
  b.prism([[2.95,DT],[PX,DT],[PX,2.50],[2.95,2.62]],DZ-DW/2-.40,DZ+DW/2+.40,.025,CAST);b.prism([[PX-.04,2.40],[PX+.36,2.36],[PX+.36,2.44],[PX-.04,2.54]],DZ-DW/2-.40,DZ+DW/2+.40,.014,CAP);
  b.box(PX+.02,DT+.05,DZ,.12,.11,DW+.22,.012,GRN2);b.box(PX+.03,S+.03,DZ,.12,.06,DW,.008,STEEL);
  // lamp, telephone box with its cable, stores
  onWall(b,'front',3.0,1.95,.95,b=>K.bulkhead(b));onWall(b,'front',3.0,1.35,-1.42,b=>{b.box(0,0,.06,.26,.36,.12,.014,GRN2);b.box(0,0,.125,.19,.28,.012,.005,GRN);b.box(.07,0,.137,.02,.07,.012,.003,STEEL);K.line(b,[[0,.18,.05],[0,.92,.05]],.016,STEEL);K.line(b,[[0,-.18,.05],[0,-1.22,.05]],.016,RUB)});
  const G=shade(OLV,.95);b.at(3.36,S,1.25,0,PI/2-.05,0);K.crate(b,.86,.34,.42,G);b.pop();b.at(3.36,S+.345,1.18,0,PI/2+.06,0);K.crate(b,.62,.28,.36,GRN2);b.pop();b.at(3.36,S+.345,1.62,0,PI/2,0);F.ammoTin(b,G);b.pop();
  K.barrel(b,3.38,S,2.12,GRN2);
  K.sandbags(b,[[3.10,-1.95],[3.62,-1.95],[3.62,-2.68]],5,{y:S,seed:91,mat:on(shade(CAN2,1.15),CANVAS)});
}
// the fighting room, 4.45 x 3.5 m: green below, whitewash above, darker than outside because little daylight comes in
function room(b){
  const q=.55,LOW=shade(OLV,q*1.1),HIGH=shade(WHT,.30,{r:.96}),v=V.inn,w=V.wi/2,hole=u=>[u-w-.07,u+w+.07,v[0]-.06,v[1]+.06],SK={t:.012,skin:.012,bolt:false,bevel:.003,pitch:9,gap:.002},CUT=1.02;
  const paint=(f,x,z,L,holes)=>onWall(b,f,x,0,z,b=>{K.wall(b,L,S,CUT,{...SK,mat:LOW,core:LOW,holes});K.wall(b,L,CUT,C,{...SK,mat:HIGH,core:HIGH,holes});b.box(L/2,CUT,.014,L,.03,.012,.002,DARK)});
  const ho=holes=>holes.map(hole),zq=ZI-Q,l=XI-XB-2*Q;
  paint('front',XB+.005,zq,2*zq,ho(BACK.map(z=>zq-z)));paint('left',XI-Q,ZI-.005,l,ho(SIDE.map(x=>XI-Q-x)));paint('right',XB+Q,-ZI+.005,l,ho(SIDE.map(x=>x-XB-Q)));
  onWall(b,'back',XI-.005,0,-zq,b=>{const D=[[DZ+zq-DW/2,DZ+zq+DW/2,S-.1,DT]];K.wall(b,2*zq,S,CUT,{...SK,mat:LOW,core:LOW,holes:D});K.wall(b,2*zq,CUT,C,{...SK,mat:HIGH,core:HIGH,holes:D})});
  // cut corners, floor, ceiling with its beams
  for(const x of[XB,XI])for(const s of[-1,1]){const sx=x<0?1:-1,m=[x+sx*Q/2+sx*.01,s*(ZI-Q/2-.01)];b.at(m[0],0,m[1],0,s*sx*PI/4,0);b.box(0,(S+CUT)/2,0,.02,CUT-S,Q*1.4142,.001,LOW);b.box(0,(C+CUT)/2,0,.02,C-CUT,Q*1.4142,.001,HIGH);b.pop()}
  b.box(MX,S+.004,0,XI-XB,.012,2*ZI,.002,shade(CONCRETE_DARK,.62));b.box(MX,C-.004,0,XI-XB,.012,2*ZI,.002,shade(CONCRETE,.48));for(const x of[-1.2,.1,1.4])b.box(x,C-.07,0,.16,.14,2*ZI-.03,.012,shade(CONCRETE,.5));
  for(const s of[-1,1])b.box((XI+3.0)/2,(S+DT)/2,DZ+s*(DW/2-.005),.72,DT-S,.012,.002,shade(CONCRETE,.62));
  // floor boards under the slits, ledges with magazines
  const D=shade(WOOD,.66);b.at(XB+.40,S+.01,0,0,PI/2,0);F.duckboard(b,2*zq+.2,.70,D,.05);b.pop();for(const s of[-1,1]){b.at(.42,S+.01,s*(ZI-.37));F.duckboard(b,3.1,.62,D,.05);b.pop()}
  BACK.forEach((z,i)=>onWall(b,'front',XB+.02,v[0]-.18,z,b=>F.ledge(b,.86,GRN2,i+3)));SIDE.forEach((x,i)=>{onWall(b,'left',x,v[0]-.18,ZI-.02,b=>F.ledge(b,.86,GRN2,i+6));onWall(b,'right',x,v[0]-.18,-ZI+.02,b=>F.ledge(b,.86,GRN2,i+12))});
  // radio on a shelf table, benches, ammunition, stove
  const E=shade(OLV,.72),E2=shade(GRN2,.9);b.at(-.35,S,.42,0,0,0);F.bench(b,1.7,shade(WOOD,.8));b.pop();b.at(XI-.24,S,.92,0,PI/2,0);F.bench(b,1.15,shade(WOOD,.72));b.pop();
  b.at(XB+.30,S+.06,0,0,PI/2,0);K.crate(b,.52,.30,.40,E);b.at(0,.305,0);K.crate(b,.50,.30,.38,E2);b.pop();b.at(0,.61,.0);F.radio(b,shade(GRN,.8));b.pop();b.pop();
  const box=(x,z,y,r,f)=>{b.at(x,S+y,z,0,r,0);f();b.pop()};box(XB+.42,ZI-.36,.06,.1,()=>K.crate(b,.55,.28,.36,E2));box(XB+.42,-ZI+.36,.06,-.08,()=>K.crate(b,.55,.28,.36,E));box(XB+.42,-ZI+.36,.345,.05,()=>F.ammoTin(b,E2,true));
  box(-.02,-ZI+.28,.06,0,()=>K.crate(b,.60,.28,.36,E));box(-.02,-ZI+.28,.345,0,()=>K.crate(b,.60,.28,.36,E2));for(const x of[-.2,.12])box(x,-ZI+.28,.63,.05,()=>F.ammoTin(b,shade(OLV,.9)));
  b.at(1.3,S,1.02);b.post(0,.10,0,.17,.46,DARK,18,.02);for(let i=0;i<3;i++){const a=i*2.1;b.bar([cos(a)*.13,.12,sin(a)*.13],[cos(a)*.18,0,sin(a)*.18],.012,DARK,5)}b.post(0,.56,0,.18,.02,STEEL,18,.004);b.box(.0,.30,-.165,.16,.14,.03,.008,STEEL);b.post(0,.57,0,.05,C-S-.57,STEEL,12,.004);b.pop();
  for(let i=0;i<2;i++){b.at(-1.42+i*.24,S,.42,0,PI/2,0);K.jerryCan(b,E);b.pop()}
  onWall(b,'front',XB+.02,2.02,0,b=>{b.box(0,0,.02,.42,.24,.02,.004,DARK);b.box(0,0,.033,.37,.19,.005,.001,shade(WHT,.5,{r:.95}))}); // range card over the radio
  for(const x of[-.55,.75]){b.at(x,C-.01,DZ);F.ceilingLamp(b);b.pop()}K.line(b,[[XI-.05,C-.03,DZ+.2],[-1.9,C-.03,DZ+.2]],.012,RUB,5);b.post(XI-.14,S+.9,DZ-DW/2-.22,.06,.38,RED,12,.02);
}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['walls',walls],['roof',roof],['bank',berm],['front',front],['room',room]])root.add(mk(shape(f),n));
  const g=shape(frameUnit);[...SIDE.flatMap(x=>[[x,ZI,0],[x,-ZI,PI]]),...BACK.map(z=>[XB,z,-PI/2])].forEach(([x,z,r],i)=>{const m=mk(g,`slit_frame_${i+1}`);m.position.set(x,0,z);m.rotation.y=r;root.add(m)});
  const door=K.hinged(root,mk(shape(b=>onWall(b,'front',HX,0,HZ,b=>{b.at(0,0,0,0,0,0,[-1,1,1]);F.armourDoor(b,DW+.03,S+.07,DT-.01,GRN,GRN2);b.pop()})),''),'door',[HX,0,HZ]);
  const moving=[{node:door,name:'door',axis:[0,1,0],limits:[0,108],moves:{doors:[[0,0],[1,108]]}}];
  // markings on the door
  const put=(d,x,y,z)=>{d.position.set(x-HX,y,z-HZ);d.rotation.y=PI/2;door.add(d)};
  put(flagRussia(.30,.20),HX+.0315,1.38,DZ-.08);put(decal((g,w,h)=>{g.fillStyle='#b9b5a4';g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('07',w/2,h/2)},.34,.26,256,6),HX+.0315,.72,DZ);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(4.65,0,DZ);root.add(spawn);
  root.children.forEach(c=>c.position.x-=.15);
  return{root,sheets:surfacesReady(),spawn,moving,radars:[]}}
