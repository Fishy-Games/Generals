// USA Bunker: one squad goes inside and shoots out through the slits. x forward, y up, z right, metres.
// Our own design, put together from what is built at forward bases: earth-filled wire baskets for the lower wall, precast concrete blocks
// with firing slits on top of them, sandbags between the blocks, a roof of heavy timbers with boards, earth and sandbags on it.
// The door is on +x, where the squad walks in and out. The slits look the other three ways.
import * as THREE from 'three';
import {PAINT,MAT,decal,flagPatch} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as F from '../../../core/base-bunker.js';

export const meta={
  id:'usa-bunker',name:'Bunker',faction:'usa',kind:'building',
  what:'Bunker. One squad goes inside and shoots out',place:130,
  size:{hull:8.45,width:7.0},   // our own design size: walls 7 x 6 m, with a concrete apron in front of the door
  contact:[4.05,3.3],           // half length and half width of the cleared ground
  shelter:[0,-5],              // no running gear to keep dark
  view:{close:11,look:1.35,soft:1.6},
  sources:['https://en.wikipedia.org/wiki/Hesco_bastion','https://www.mod-sales.com/stock/hesco-concertainer-mil-1','https://www.globalsecurity.org/military/library/policy/army/fm/5-103/CH3.HTM'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'An original design, not a real building. The 1 m baskets follow a size that is sold, and the 0.5 m of earth and sandbags on the roof follows the US Army field manual. Everything else is our own estimate',
    'Only the steel door moves. The flaps over the slits are fixed open',
    'Lamps are pale surfaces. They do not give off light',
    'The netting does not move in the wind',
    'No soldiers are shown inside, and no damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),{fitting:DARK,steel:STEEL,rubber:RUB,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const BAGCLOTH=on(K.SANDBAG,CANVAS);
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK,EARTH}=K,{PI,sin,cos}=Math;
const CAST=on(mix(TAN,CONCRETE,.45,{r:.94,p:.35}),CAST_SHEET),WOOD=shade(CANV,.95),WOOD2=shade(CANV,.70),PLY=shade(CANV,.62),SOIL=shade(EARTH,1.1);

// ---------- the main sizes
const S=.10,FL=S+.06;                        // top of the slab, top of the floor boards the men stand on
const X=3.5,Z=3,T=1;                         // half length, half width and thickness of the walls
const B=S+1.0,U=2.07,C=2.30;                 // top of the baskets, top of the slit blocks, ceiling
const DECK=2.51;                             // top of the roof boards
const SLIT={y0:B,y1:U,out:[1.26,1.84],inn:[FL+1.20,FL+1.62],t:T,wo:1.5,wi:.8}; // rifles are held 1.35 m up, eyes are at 1.58 m
const SIDE=[-1.45,1.15],BACK=[-1,1];         // middles of the slits: along x on the sides, along z at the back
const DZ=-.5,DW=1.06,DT=2.19;                // door: middle, width, top of the opening
const HX=X+.09,HZ=DZ-DW/2-.02;               // its hinge

const slits=[...SIDE.flatMap(x=>[[x,Z,0],[x,-Z,PI]]),...BACK.map(z=>[-X,z,-PI/2])];

function slab(b){
  b.prism([[-X-.12,-.6],[4.45,-.6],[4.45,0],[4.05,S],[-X-.12,S]],-3.2,3.2,.03,CONCRETE);
  for(const z of[-1.6,.6])b.box(3.9,S+.001,z,.7,.006,.03,.001,CONCRETE_DARK);
  b.box(X+.34,S+.012,DZ,.55,.024,1.0,.006,DARK);for(let i=0;i<9;i++)b.box(X+.34,S+.026,DZ-.44+i*.11,.52,.010,.03,.002,STEEL);
}
function baskets(b){
  const w=(n,cell,x,z,r,seed)=>{b.at(x,S-.02,z,0,r,0);K.basketWall(b,n,{h:1.0,d:T-.10,cell,seed});b.box(0,.46,0,n*cell-.12,.90,T-.24,.002,shade(SOIL,.6));b.pop()};
  const o=T/2-.05;w(7,1,0,Z-o,0,3);w(7,1,0,-Z+o,PI,8);w(4,1,-X+o,0,PI/2,5);w(2,.95,X-o,1.05,PI/2,11);w(1,.88,X-o,-1.56,PI/2,14);
}
// the wall above the baskets: earth behind sandbags wherever there is no slit block
function upper(b){
  const seg=(x0,x1,z0,z1)=>b.box((x0+x1)/2,(B+U)/2,(z0+z1)/2,x1-x0,U-B,z1-z0,.01,shade(SOIL,.7)),i=.17;
  for(const s of[-1,1]){const a=s>0?Z-T:-Z+i,c=s>0?Z-i:-Z+T;seg(-X+i,-2.4,a,c);seg(-.5,.2,a,c);seg(2.1,X-i,a,c);
    const z=s*(Z-.14);K.sandbags(b,[[-.52,z],[.22,z]],7,{y:B,seed:21+s,mat:BAGCLOTH});K.sandbags(b,[[-2.38,z],[-X+.14,z],[-X+.14,s*1.93]],7,{y:B,seed:25+s,mat:BAGCLOTH});K.sandbags(b,[[2.08,z],[X-.14,z],[X-.14,s>0?.14:-1.12]],7,{y:B,seed:31+s,mat:BAGCLOTH})}
  seg(X-T,X-i,.10,2);seg(X-T,X-i,-2,-1.10);
  // timbers along the top of the wall
  for(const s of[-1,1])for(const z of[Z-.12,Z-T+.10])b.box(0,(U+C)/2,s*z,2*X-.04,C-U,.18,.014,WOOD2);
  for(const x of[-X+.11,-X+T-.10,X-T+.10])b.box(x,(U+C)/2,0,.18,C-U-.004,x<-3?2*Z-.05:2*(Z-T)+.2,.014,WOOD2);b.box(-X+.10,(B+U)/2,0,.14,U-B,.13,.010,WOOD2);for(const[a,c]of[[-Z+.03,-1.08],[.08,Z-.03]])b.box(X-.12,(U+C)/2,(a+c)/2,.18,C-U-.004,c-a,.014,WOOD2);
}
function roof(b){
  for(let i=0;i<16;i++){const x=-X+.10+i*(2*X-.2)/15;b.box(x,C+.08,0,.15,.16,2*Z+.24+(i%3)*.05,.012,shade(WOOD2,.85+(i*7%5)*.07))}
  for(let i=0;i<24;i++){const z=-Z+(i+.5)*2*Z/24;b.box(0,DECK-.025,z,2*X+.10,.05,2*Z/24-.008,.004,shade(WOOD,.62+(i*5%4)*.07))}
  // sandbags round the edge, three high, and the earth inside them heaped to the middle
  const a=X-.13,c=Z-.13;K.sandbags(b,[[a,c],[-a,c],[-a,-c],[a,-c],[a,c]],3,{y:DECK,seed:51,mat:BAGCLOTH});
  const top=(u,v)=>{const x=(u-.5)*2*(X-.22),z=(.5-v)*2*(Z-.22);return[x,DECK+.27+.24*Math.max(0,sin(PI*u)*sin(PI*v))**.7+.030*sin(x*3.1+z*1.7)+.022*cos(z*4.3-x*2),z]};
  K.surface(b,top,26,22,SOIL);b.at(0,0,0,0,0,0,[1,.5,1]);K.turf(b,(u,v)=>{const p=top(.05+u*.9,.05+v*.9);p[1]*=2;return p},1500,[shade(CANV,1.8),shade(CANV,1.4),shade(OLV,1.2)],7);b.pop();
  // loose bags holding down the waterproof sheet, whose edge shows
  K.sandbags(b,[[-.02,-2.6],[.08,-1.2],[.0,.4],[.12,.95]],1,{y:DECK+.36,seed:63,mat:BAGCLOTH});
  K.camoNet(b,(u,v)=>{const p=top(.04+u*.46,1.02-v*.62);const e=Math.max(0,.10-v)*10;return[p[0]-.05,p[1]+.13+.07*sin(u*9)*sin(v*8)-e*.08,p[2]]},[CAN2,CANV,TAN2,OLV],{n:1500,nu:8,nv:8,seed:4});
  for(const[x,z,h]of[[2.35,1.55,.85],[-.3,-1.9,.75]]){b.at(x,DECK+.2,z);F.ventPipe(b,h-.05,.065,TAN2);b.pop()}
  b.at(2.7,DECK+.2,-2.35);b.box(0,.05,0,.26,.14,.26,.01,TAN2);b.at(0,.1,0);K.whip(b,2.6,.05);b.pop();b.pop();b.tube([[2.7,DECK+.24,-2.25],[2.9,DECK+.42,-1.6],[3.35,DECK+.42,-1.35],[3.56,DECK+.2,-1.32],[3.57,2.2,-1.32],[3.45,1.95,-1.32]],.014,RUB,5,20);
}
// steel door frame, porch lining, and the bits outside the door
function front(b){
  const x0=X-T,xm=(x0+X)/2,k=.55;
  for(const s of[-1,1]){const z=DZ+s*(DW/2+.045);b.box(xm-.03,(S+DT)/2,z,T-.04,DT-S,.06,.006,shade(TAN2,k));b.box(X+.02,(S+DT)/2,z+s*.03,.13,DT-S,.15,.012,TAN2);for(const y of[.45,1.15,1.85])b.at(X+.085,y,z+s*.04,0,0,0).cyl(0,.012,.014,STEEL,6,.002).pop()}
  b.box(xm+.02,DT+.05,DZ,T+.12,.10,DW+.30,.010,TAN2);b.box(xm,S+.012,DZ,T,.024,DW,.004,shade(CONCRETE_DARK,.8));b.box(X+.03,S+.03,DZ,.12,.06,DW,.008,STEEL);
  // concrete lintel with a rain strip, lamp beside the door
  b.box(X-.02,C-.045,DZ,.24,.11,DW+.42,.012,CAST);b.at(X+.09,C+.03,DZ,0,0,-.12).box(.17,0,0,.36,.03,DW+.5,.006,TAN2).pop();onWall(b,'front',X+.02,1.92,.34,b=>{b.box(0,0,-.05,.22,.32,.16,.01,TAN2);b.at(0,0,.03);K.bulkhead(b);b.pop()});
  // low sandbag wall that covers the way in from one side
  K.sandbags(b,[[X+.22,1.02],[X+.52,1.02],[X+.52,2.7]],6,{y:S,seed:71,mat:BAGCLOTH});K.sandbags(b,[[X+.52,1.1],[X+.52,2.6]],1,{y:S+.77,seed:74,mat:BAGCLOTH});
  b.at(X+.35,S,-2.55,0,PI/2+.06,0);K.crate(b,.72,.36,.42,OLV);b.pop();b.at(X+.33,S+.365,-2.6,0,PI/2-.1,0);F.ammoTin(b,OLV);b.pop();b.at(X+.36,S+.365,-2.34,0,PI/2+.15,0);F.ammoTin(b,shade(OLV,.8));b.pop();for(let i=0;i<2;i++){b.at(X+.28,S,-1.98+i*.0-i*.2+.12,0,.1*i,0);K.jerryCan(b,i?OLV:TAN2);b.pop()}
}
// the fighting room, 5 x 4 m. Colours are darker than outside because little daylight comes in
function room(b){
  const xi=X-T,zi=Z-T,q=.85,W={mat:shade(PLY,q*1.15),core:shade(WOOD2,q),t:.03,skin:.018,pitch:1.0,rows:[B],bolt:false,bevel:.004},v=SLIT.inn,w=SLIT.wi/2,hole=u=>[u-w,u+w,v[0],v[1]];
  onWall(b,'front',-xi,0,zi,b=>K.wall(b,2*zi,S,C,{...W,holes:BACK.map(z=>hole(zi-z))}));
  onWall(b,'left',xi,0,zi,b=>K.wall(b,2*xi,S,C,{...W,holes:SIDE.map(x=>hole(xi-x))}));onWall(b,'right',-xi,0,-zi,b=>K.wall(b,2*xi,S,C,{...W,holes:SIDE.map(x=>hole(x+xi))}));
  onWall(b,'back',xi,0,-zi,b=>K.wall(b,2*zi,S,C,{...W,holes:[[DZ+zi-DW/2,DZ+zi+DW/2,S-.02,DT]]}));
  // posts and roof beams
  const P=shade(WOOD2,.95);for(const s of[-1,1]){for(const x of[-xi+.09,-.15,xi-.09])b.box(x,(S+C)/2-.09,s*(zi-.09),.14,C-S-.18,.14,.010,P);b.box(0,C-.09,s*(zi-.09),2*xi-.04,.17,.16,.010,P)}b.box(0,C-.095,.32,2*xi-.04,.17,.14,.010,P);b.box(.2,(S+C)/2-.09,.32,.14,C-S-.18,.14,.010,P);
  // floor, and the boards the men stand on under the slits
  b.box(0,S+.004,0,2*xi,.012,2*zi,.002,shade(CONCRETE_DARK,.7));const D=shade(WOOD,.62);
  b.at(-xi+.44,S+.01,0,0,PI/2,0);F.duckboard(b,3.7,.74,D,.05);b.pop();for(const s of[-1,1]){b.at(.45,S+.01,s*(zi-.42),0,0,0);F.duckboard(b,3.7,.68,D,.05);b.pop()}
  // ledges with magazines under the slits
  BACK.forEach((z,i)=>onWall(b,'front',-xi+.03,v[0]-.18,z,b=>F.ledge(b,.95,shade(WOOD,.7),i+2)));SIDE.forEach((x,i)=>{onWall(b,'left',x,v[0]-.18,zi-.03,b=>F.ledge(b,.95,shade(WOOD,.7),i+5));onWall(b,'right',x,v[0]-.18,-zi+.03,b=>F.ledge(b,.95,shade(WOOD,.7),i+9))});
  // benches, radio table, ammunition, water
  const E=shade(OLV,.8);b.at(-.75,S,.62);F.bench(b,1.6,shade(WOOD,.72));b.pop();b.at(xi-.24,S,1.10,0,PI/2,0);F.bench(b,1.5,shade(WOOD,.68));b.pop();
  b.at(1.15,S,.60,0,PI,0);F.fieldTable(b,1.3,.55,shade(TAN2,.7));b.at(.28,.74,0);F.radio(b,E);b.pop();b.box(-.32,.745,.02,.42,.006,.34,.001,shade(WHT,.5,{r:.95}));b.box(-.35,.750,.0,.12,.004,.16,.001,shade(OLV,1.2));b.pop();
  const box=(x,z,y,r,m,f=K.crate,...a)=>{b.at(x,S+y,z,0,r,0);f(b,...(f===K.crate?[.62,.30,.38,m]:[m,...a]));b.pop()};
  box(-xi+.36,.0,.06,PI/2,E);box(-xi+.36,.0,.365,PI/2+.05,shade(CAN2,.8));for(const[z,y]of[[-.17,.67],[.02,.67],[.20,.67]])box(-xi+.36,z,y,0,E,F.ammoTin,z>.1);
  box(xi-.36,-zi+.26,.0,0,E);box(xi-.36,-zi+.26,.305,.06,shade(TAN2,.65));box(-xi+.42,zi-.30,.06,.05,E);box(-xi+.42,-zi+.30,.06,0,shade(CAN2,.8));box(-xi+.42,-zi+.30,.365,.1,E);
  for(let i=0;i<2;i++){b.at(-1.75+i*.24,S,.62,0,PI/2,0);K.jerryCan(b,shade(TAN2,.7));b.pop()}
  onWall(b,'right',-.15,1.62,-zi+.10,b=>{b.box(0,0,.075,.5,.38,.02,.004,DARK);b.box(0,0,.088,.44,.32,.006,.001,shade(WHT,.45,{r:.95}))}); // range card on the post
  for(const x of[-1.3,1.2]){b.at(x,C-.002,DZ);K.striplight(b,1.1);b.pop()}K.line(b,[[xi-.1,C-.02,DZ],[-1.8,C-.02,DZ]],.010,RUB,5);b.post(xi-.16,S+.95,DZ-DW/2-.22,.06,.38,RED,12,.02);
}
const slitUnit=b=>{F.slitBlock(b,{...SLIT,mat:CAST});F.slitFrame(b,SLIT.wi,SLIT.inn,T,STEEL);F.slitFlap(b,1.62,1.945,TAN,TAN2);for(const s of[-1,1])K.torus(b,s*.84,1.97,.012,.035,.008,STEEL,0,0,0,10)};

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['baskets',baskets],['upper_wall',upper],['roof',roof],['front',front],['room',room]])root.add(mk(shape(f),n));
  const g=shape(slitUnit);slits.forEach(([x,z,r],i)=>{const m=mk(g,`slit_${i+1}`);m.position.set(x,0,z);m.rotation.y=r;root.add(m)});
  const door=K.hinged(root,mk(shape(b=>onWall(b.at(0,0,0),'front',HX,0,HZ,b=>{b.at(0,0,0,0,0,0,[-1,1,1]);F.armourDoor(b,DW+.03,S+.07,DT-.01,TAN,TAN2);b.pop()}).pop()),''),'door',[HX,0,HZ]);
  const moving=[{node:door,name:'door',axis:[0,1,0],limits:[0,108],moves:{doors:[[0,0],[1,108]]}}];
  // markings on the door
  const put=(d,x,y,z)=>{d.position.set(x-HX,y,z-HZ);d.rotation.y=PI/2;door.add(d)},ink='#1c1b18';
  put(flagPatch(.30,.18,false),HX+.0315,1.38,DZ-.08);put(decal((g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('B1',w/2,h/2)},.34,.26,256,4),HX+.0315,.72,DZ);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(4.75,0,DZ);root.add(spawn);
  // the apron reaches further forward than the walls do back: move everything so its middle sits on the origin
  root.children.forEach(c=>c.position.x-=.22);
  return{root,sheets:surfacesReady(),spawn,moving,radars:[]}}
