// Russian Power Plant: the building that powers the base. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at small Soviet-built power stations: a concrete-framed brick engine hall
// with a ribbed steel roof and a ridge vent, a tall slow-running diesel generator, a guyed steel chimney, a two-cell cooling tower,
// oil-cooled transformers under a concrete-pole gantry, standing fuel tanks in a walled tray and lagged pipes on trestles.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,STEEL as STEEL_SHEET,CLAY} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'russia-power-plant',name:'Power Plant',faction:'russia',kind:'building',
  size:{hull:20.1,width:17.2},  // our own design size: the concrete slab
  contact:[10.1,8.7],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:26,look:4.6,soft:2.2},
  sources:['https://en.tech-expo.ru/dg72','https://radel.ru/upload/iblock/98b/3vzam04qfi386cr1trgxfyqbzixjujcq.pdf','https://gevernova.com/grid-solutions/products/brochures/Substation.pdf'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real power station. The diesel generator follows the published size of a DG-72 (6.36 x 1.96 x 3.39 m) and the transformers follow published sizes for 2,500 to 3,200 kVA units, with larger cooling fins. Everything else is our own estimate',
    'Only the engine hall behind the folding gates has an inside. The generator in it is still: only the cooling tower fans turn',
    'The small doors do not open',
    'The wires stop at the gantry. Power reaches other buildings without a visible line',
    'No smoke from the chimney and no steam from the cooling tower yet',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),PAN=PAINT.russia.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,block,GALV,HAZARD,COPPER,SOOT}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),{PI,cos,sin}=Math;
const BRICK=on(K.BRICK,CLAY),MORTAR=shade(CONCRETE_DARK,.85),FRAME=mix(CONCRETE,GRN,.22,{r:.94,p:.45}),CAST=on(mix(GRN,CONCRETE,.13,{r:.92,p:.26}),CAST_SHEET),LAG=shade(WHT,.36,{r:.72,m:.2,p:.4}),RUST=on(mix(STEEL,RED,.35,{r:.9,m:.1,p:.6}),STEEL_SHEET),WHITE=shade(WHT,.62,{r:.85,p:.5}),SIGNAL=mix(RED,DARK,.10,{r:.85,p:.5});

// ---------- the main sizes
const S=.16;                                          // top of the slab
const X0=-5.2,X1=4.4,Z0=-4.6,Z1=2.2,ZM=(Z0+Z1)/2,EV=5.3,RG=6.95; // engine hall, eaves and ridge
const DZ=ZM,DW=4.0,DH=4.05,LEAF=DW/4,HX=X1+.10;       // gates: middle, width, height, one leaf, hinge line
const ROOM=[-3.5,Z0+.30,Z1-.30,4.95];                 // inside: back wall, left wall, right wall, ceiling
const CX=-7.75,CZ=-2.7,CH=14.0,CR=.60;                // chimney
const TA=[-9.75,-2.75,4.35,8.05],TB=5.15,FR=1.25,FANS=[[-8.0,6.2],[-4.5,6.2]],FY=TB+.72; // cooling tower: outline, deck height, fans
const TX=[.35,4.75],TZ=6.25;                          // transformers
const PY=7.3,PZ=4.15,PX=[-1.75,7.05];                 // gantry: height, line, poles
const TANKS=[[-3.35,-6.75],[-.35,-6.75]],TR=1.25,TH=4.1; // fuel tanks
const SIGN=[-1.0,4.52];                               // warning signs on the fence

function slab(b){
  b.prism([[-10.05,-.7],[10.05,-.7],[10.05,.02],[9.85,S],[-10.05,S]],-8.6,8.6,.03,CONCRETE);
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){const x=5.45+i*1.62,z=-6.0+j*2.42;b.box(x,S+.012,z,1.60,.03,2.40,.012,shade(CONCRETE,.90+((i*3+j*5)%7)*.03));for(const s of[-1,1])block(b,x+s*.5,S+.028,z+s*.9,.16,.006,.09,DARK)}
  for(const x of[-5.4,1.9])b.box(x,S+.001,0,.03,.006,17.1,.001,CONCRETE_DARK);
  // covered cable trench from the hall to the transformers, oil trays under them
  for(let i=0;i<16;i++)b.box(-1.55+i*.52,S+.014,3.05,.49,.03,.75,.008,shade(CONCRETE,.80+(i*7%5)*.04));
  for(const x of TX){for(const s of[-1,1]){b.box(x,S+.10,TZ+s*1.62,3.7,.22,.16,.02,CONCRETE);b.box(x+s*1.78,S+.10,TZ,.16,.22,3.3,.02,CONCRETE)}b.box(x,S+.03,TZ,3.4,.05,3.1,.004,CONCRETE_DARK);for(const s of[-1,1])b.box(x,S+.10,TZ+s*.416,3.3,.10,.08,.008,RUST)}
}

function hall(b){
  const L=X1-X0,W=Z1-Z0,win=[2.35,4.55],bays=4,p=L/bays;
  // side walls: brick between concrete columns, tall steel windows
  for(const f of['right','left']){const o=f==='right'?[X0,Z1]:[X1,Z0],mir=f==='right'?u=>u:u=>L-u;
    const holes=[...Array(bays).keys()].map(i=>{const c=(i+.5)*p;return[c-.78,c+.78,...win]});
    onWall(b,f,o[0],0,o[1],b=>{K.brickwork(b,0,L,.62,EV-.32,{holes,mat:BRICK,mortar:MORTAR,seed:f==='right'?3:8});b.box(L/2,.38,-.06,L,.52,.36,.02,FRAME);
      for(let i=0;i<=bays;i++){const u=Math.max(.17,Math.min(L-.17,i*p));b.box(u,(S+EV)/2,-.02,.34,EV-S,.40,.02,FRAME)}b.box(L/2,EV-.16,-.02,L+.02,.34,.44,.02,FRAME);b.box(L/2,win[0]-.05,.05,L-.4,.10,.18,.012,FRAME);
      for(const[a,c]of holes)windows(b,(a+c)/2,(win[0]+win[1])/2,c-a,win[1]-win[0]);
      for(const u of[p*1+.42,p*3+.42])K.line(b,[[u,EV+.02,.30],[u,EV-.35,.14],[u,S+.25,.14],[u+.1,S+.08,.30]],.055,RUST,8)})}
  // back wall
  onWall(b,'back',X0,0,Z0,b=>{const holes=[[4.9,6.1,2.4,4.4],[.40,1.30,S-.02,S+2.08]];K.brickwork(b,0,W,.62,EV-.32,{holes:[...holes,[1.35,2.45,3.05,4.15]],mat:BRICK,mortar:MORTAR,seed:5});b.box((1.30+W)/2,.38,-.06,W-1.30,.52,.36,.02,FRAME);for(const u of[.17,W/2,W-.17])b.box(u,(S+EV)/2,-.02,.34,EV-S,.40,.02,FRAME);b.box(W/2,EV-.16,-.02,W+.02,.34,.44,.02,FRAME);windows(b,5.5,3.4,1.2,2.0);b.at(.85,S,.0);K.door(b,GRN,GRN2,{slit:false,w:.86});b.pop()});
  // front wall round the gates
  onWall(b,'front',X1,0,Z1,b=>{const a=Z1-DZ-DW/2,c=a+DW;K.brickwork(b,0,W,.62,EV-.32,{holes:[[a,c,0,DH]],mat:BRICK,mortar:MORTAR,seed:11});for(const[u0,u1]of[[0,a],[c,W]])b.box((u0+u1)/2,.38,-.06,u1-u0,.52,.36,.02,FRAME);
    for(const u of[.17,a-.16,c+.16,W-.17])b.box(u,(S+EV)/2,-.02,.34,EV-S,.40,.02,FRAME);b.box(W/2,EV-.16,-.02,W+.02,.34,.44,.02,FRAME);b.box(W/2,DH+.26,.02,DW+.66,.50,.44,.02,FRAME);
    for(const s of[-1,1]){const u=W/2+s*(DW/2+.50);b.box(u+s*.05,S+.45,.32,.30,.90,.30,.05,CONCRETE);for(let i=0;i<4;i++)b.box(u+s*.05,S+.14+i*.21,.475,.28,.10,.008,.002,i%2?WHT:DARK)}
    // steel canopy on ties
    b.at(W/2,DH+.48,.18,.10,0,0).box(0,0,.55,DW+1.2,.06,1.15,.012,GRN2);for(let i=0;i<17;i++)block(b,-2.5+i*5/16,.045,.55,.10,.03,1.13,GRN,.4);b.pop();for(const u of[-2.4,-.8,.8,2.4])b.bar([W/2+u,EV-.05,.18],[W/2+u,DH+.42,1.2],.018,DARK,5);
    for(const s of[-1,1]){b.at(W/2+s*2.55,3.45,.18);K.bulkhead(b);b.pop()}b.box(.62,1.55,.24,.44,.66,.16,.014,GRN2);b.box(.62,1.55,.325,.34,.54,.012,.006,GRN);K.line(b,[[.62,1.88,.24],[.62,4.9,.24]],.022,STEEL)});
  // gables: ribbed sheet with a round vent
  for(const[x,s]of[[X1-.10,1],[X0+.10,-1]]){b.at(x,0,0,0,PI/2,0).prism([[-Z0+.0,EV],[-Z1,EV],[-ZM,RG-.04]],-.08,.08,.01,GRN).pop();for(let i=1;i<22;i++){const z=Z0+i*W/22,h=(RG-EV)*(1-Math.abs(z-ZM)/(W/2))-.06;if(h>.1)block(b,x+s*.09,EV+h/2,z,.04,h,.09,GRN,.5)}
    b.at(x+s*.10,EV+.72,ZM,0,0,s>0?0:PI);b.lathe([[0,.42],[.07,.42],[.07,.34],[.02,.34]],24,GRN2).lathe([[.02,.34],[.021,0]],24,HOLE);for(let i=0;i<6;i++)block(b,.045,-.27+i*.108,0,.012,.055,.62,GRN2);b.pop()}
  // roof sheets, bargeboards, gutters and trusses showing at the eaves
  const o=.42,k=(RG-EV)/(W/2),e=[X0-.35,X1+.45];for(const s of[-1,1]){const zz=ZM+s*(W/2+o),y=EV-o*k+.10;K.ribbedSheet(b,[e[0],RG+.10,ZM],[e[1],RG+.10,ZM],[e[1],y,zz],[e[0],y,zz],shade(GRN,.98),{n:34,h:.05,both:false});
    // solid deck under the sheet: without it the lighter battle copy loses the roof
    {const d=RG+.10-y,w=W/2+o;b.at((e[0]+e[1])/2,(RG+.10+y)/2-.028,ZM+s*w/2,s*Math.atan2(d,w),0,0).box(0,0,0,e[1]-e[0],.05,Math.hypot(d,w),.006,shade(GRN,.98)).pop()}
    for(const x of e)K.beam(b,[x,RG+.06,ZM],[x,y-.02,zz],.05,.20,GRN2,[0,1,0],.008);b.at(e[0],y-.05,zz+s*.07).cyl(0,e[1]-e[0],.07,RUST,10,.01).pop();for(let i=0;i<=8;i++)b.bar([X0+i*L/8,EV-.08,s>0?Z1:Z0],[X0+i*L/8,y-.02,zz],.028,GRN2,5)}
  // ridge vent: a raised louvred lantern
  const lx=[-3.9,3.0],lw=.72;for(const s of[-1,1])onWall(b,s>0?'right':'left',(lx[0]+lx[1])/2,RG+.22,ZM+s*lw,b=>{for(let i=0;i<5;i++){b.at(-2.76+i*1.38,0,0);K.grille(b,1.26,.52,DARK,GRN2,5);b.pop()}});
  b.box((lx[0]+lx[1])/2,RG+.12,ZM,lx[1]-lx[0],.84,lw*2-.02,.02,GRN2);b.at((lx[0]+lx[1])/2,RG+.55,0);b.at(0,0,ZM,0,PI/2,0).prism([[-1.0,0],[1.0,0],[1.0,.05],[0,.34],[-1.0,.05]],-(lx[1]-lx[0])/2-.2,(lx[1]-lx[0])/2+.2,.012,GRN).pop();b.pop();
}
function windows(b,u,v,w,h){K.frame(b,u-w/2,u+w/2,v-h/2,v+h/2,GRN2,{w:.07,d:.05});b.box(u,v,-.05,w,h,.04,.002,GLASS);for(let i=1;i<4;i++)block(b,u-w/2+i*w/4,v,-.01,.030,h,.05,GRN2,.4);for(let i=1;i<6;i++)block(b,u,v-h/2+i*h/6,-.01,w,.026,.045,GRN2,.4)}

// tall six-cylinder engine and its generator, 6.36 m long, on y=0. Generator at the +x end
function diesel(b,k){const D=(m,q=1)=>shade(m,k*q),M=D(mix(GRN,WHT,.30,{p:.15})),N=D(GRN,.9),S1=D(STEEL,1.5),Y=1.05;
  for(const s of[-1,1])b.box(0,.16,s*.72,6.36,.32,.22,.012,N);for(const x of[-3.05,-1,1.1,3.05])b.box(x,.16,0,.22,.30,1.4,.010,N);
  // generator with its open end frame, slip-ring cover and shaft
  b.at(0,Y,0).lathe([[1.05,0],[1.05,.78],[1.13,.84],[1.30,.84],[1.30,.76],[1.95,.76],[1.95,.84],[2.12,.84],[2.20,.78],[2.20,.34],[2.24,.34]],30,M).lathe([[2.19,.72],[2.191,.36]],30,HOLE).lathe([[2.18,0],[2.18,.30],[2.72,.30],[2.78,.24],[2.78,0]],22,N).lathe([[2.78,.11],[2.98,.11],[2.98,0]],14,S1);for(let i=0;i<8;i++){const a=i/8*2*PI;b.bar([2.20,cos(a)*.30,sin(a)*.30],[2.20,cos(a)*.76,sin(a)*.76],.045,M,6)}for(let i=0;i<10;i++){const a=i/10*2*PI+.3;b.at(1.625,cos(a)*.765,sin(a)*.765,-a,0,0);block(b,0,.01,0,.46,.03,.16,N);b.pop()}b.pop();
  for(const s of[-1,1])b.box(1.62,.50,s*.62,1.0,.40,.26,.02,M);b.box(2.60,.55,0,.34,.70,.46,.02,N);b.box(1.62,2.02,.10,.80,.36,.70,.02,N);b.box(2.03,2.02,.10,.02,.24,.52,.004,D(HAZARD,.9));for(let i=0;i<3;i++)b.tube([[1.4+i*.2,2.1,.42],[1.4+i*.2,2.0,.80],[1.4+i*.2,1.2,1.0],[1.4+i*.2,.04,1.02]],.036,D(RUB,1.3),6,10);
  // flywheel in its guard, crankcase with six inspection doors a side, cylinder block, separate heads
  b.at(0,Y,0).lathe([[.72,0],[.72,.86],[.98,.86],[.98,0]],32,D(HAZARD,.62)).pop();b.box(-1.15,.86,0,3.62,1.10,1.26,.05,M);b.box(-1.15,1.83,0,3.58,.90,.86,.04,M);b.box(-1.15,1.42,0,3.66,.09,1.34,.015,N);
  for(let i=0;i<6;i++){const x=-2.68+i*.61;for(const s of[-1,1]){b.box(x,.92,s*.645,.46,.52,.05,.02,N);for(const[p,q]of[[-.18,-.2],[.18,-.2],[-.18,.2],[.18,.2]])b.at(x+p,.92+q,s*.67,0,s>0?-PI/2:PI/2,0).lathe([[0,.024],[.03,.02],[.03,0]],6,S1).pop()}
    b.box(x,2.46,0,.52,.38,.74,.03,N);b.box(x,2.74,0,.42,.20,.50,.05,M);for(const s of[-1,1])for(const p of[-.2,.2])b.post(x+p,2.64,s*.30,.028,.07,S1,6,.004);b.post(x,2.82,0,.05,.12,S1,8,.01);
    b.bar([x,2.42,-.36],[x,2.42,-.62],.10,D(CANV,.8),9);b.box(x,1.82,.47,.16,.42,.16,.015,N);b.tube([[x,2.02,.50],[x+.03,2.30,.58],[x+.03,2.66,.42],[x,2.86,.05]],.014,D(COPPER,1),5,8)}
  // lagged exhaust main, turbocharger on the end, air main, fuel and oil pipes, governor
  b.at(-2.9,2.42,-.72).cyl(0,3.55,.17,D(CANV,1.0),14,.03).pop();for(let i=0;i<7;i++)K.ring(b,-2.75+i*.53,2.42,-.72,.176,.014,S1,0,PI/2,0,14);b.at(-2.96,2.55,-.30,0,PI/2,0).lathe([[-.62,0],[-.62,.16],[-.45,.34],[-.12,.34],[.0,.16],[.10,.16],[.18,.30],[.46,.30],[.56,.16],[.56,0]],20,S1).pop();b.box(-2.96,1.98,-.05,.34,.55,.50,.02,N);
  b.at(-2.7,2.22,.62).cyl(0,3.3,.12,M,12,.02).pop();for(const y of[1.62,1.28])b.bar([-2.9,y,.72],[.6,y,.72],.035,y>1.5?S1:D(COPPER),8);b.box(-3.02,1.25,.0,.26,1.0,.9,.03,N);b.at(-3.14,1.30,0).cyl(-.04,0,.30,M,18,.01).pop();
  for(let i=0;i<2;i++)b.post(-2.3+i*.5,.32,.96,.15,.62,i?D(RED,1):N,14,.03);
  // service walkway along the engine
  b.box(-1.15,1.22,1.02,3.7,.04,.46,.006,D(DARK,1.3));for(let i=0;i<4;i++){const x=-2.9+i*1.16;b.box(x,.62,1.20,.05,1.2,.05,.005,N);b.bar([x,1.22,1.22],[x,2.25,1.22],.020,N,6)}for(const y of[1.75,2.25])b.bar([-2.9,y,1.22],[.58,y,1.22],.018,N,6);
  return[-2.96,2.85,-.62]}

function room(b){
  const[x0,z0,z1,h]=ROOM,x1=X1-.20,n=5,step=(x1-x0)/n,D=(m,q=.6)=>shade(m,q);
  for(let i=0;i<n;i++){const x=x0+(i+.5)*step,q=.40+.13*i;b.box(x,S+.004,ZM,step-.004,.014,z1-z0,.002,shade(RED,q*1.3,{r:.8}));b.box(x,h,ZM,step,.05,z1-z0,.004,shade(CONCRETE,q*.8));
    for(const z of[z0,z1]){const s=z<ZM?1:-1;b.box(x,(S+1.5)/2,z,step-.002,1.5-S,.05,.002,shade(GRN,q*1.25));b.box(x,(1.55+h)/2,z,step-.002,h-1.55,.05,.002,shade(CONCRETE,q*1.05));b.box(x-step/2,(S+h)/2,z+s*.08,.26,h-S,.16,.012,shade(CONCRETE,q*.85))}b.box(x-step/2,h-.18,ZM,.20,.34,z1-z0,.012,shade(CONCRETE,q*.75))}
  b.box(x0,(S+1.5)/2,ZM,.06,1.5-S,z1-z0,.004,shade(GRN,.52));b.box(x0,(1.55+h)/2,ZM,.06,h-1.55,z1-z0,.004,shade(CONCRETE,.46));
  for(const s of[-1,1])b.box(x1+.0,(S+h)/2,ZM+s*(DW/2+.55),.05,h-S,1.10,.004,shade(CONCRETE,.62));b.box(x1,(DH+h)/2,ZM,.05,h-DH,z1-z0,.004,shade(CONCRETE,.55));
  // generator on its block, exhaust to the chimney
  b.box(.45,S+.12,-1.55,6.75,.24,2.1,.02,shade(CONCRETE,.55));b.at(.45,S+.24,-1.55);const o=diesel(b,.80);b.pop();const e=[o[0]+.45,o[1]+S+.10,o[2]-1.55];K.pipe(b,[e,[e[0],4.25,e[2]],[e[0],4.25,-3.0],[x0,4.25,-3.0]],.20,D(CANV,.8),{seg:12});
  // switchboard and desk along the right wall
  for(let i=0;i<5;i++){const x=-2.6+i*1.0,q=.62+i*.10,m=shade(mix(GRN,WHT,.35,{p:0,r:.7}),q);b.at(x,S,z1-.10,0,PI,0);b.box(0,1.12,.28,.98,2.24,.56,.012,m);b.box(0,.70,.57,.84,1.10,.02,.008,shade(m,.9));for(let k=0;k<3;k++){b.at(-.28+k*.28,1.86,.565,0,-PI/2,0).lathe([[0,.10],[.025,.10],[.025,.085]],14,DARK).lathe([[.015,.085],[.016,0]],14,shade(WHT,.6*q)).pop();b.at(-.28+k*.28,1.52,.56,0,-PI/2,0).lathe([[0,.03],[.04,.026],[.04,0]],8,k===1?shade(RED,1.4):D(DARK,1)).pop()}b.box(.34,.95,.60,.03,.20,.03,.006,DARK);b.pop()}
  b.box(-.6,2.50,z1-.38,5.0,.06,.50,.01,D(STEEL,1));for(let i=0;i<3;i++)K.line(b,[[-3.1,2.57,z1-.52+i*.12],[1.9,2.57,z1-.52+i*.12]],.03,D(RUB,1.2),6);
  // fire board, small door, crane beam with its hoist, lamps
  onWall(b,'front',x0+.03,S,1.15,b=>K.door(b,D(GRN2,.8),D(GRN2,.6),{lamp:false,slit:false,w:.86}));b.box(x0+.05,2.1,-.2,.04,.9,.9,.006,D(RED,1));for(const z of[-.42,.0])b.post(x0+.14,1.80,z,.075,.52,D(RED,1.4),12,.03);for(const z of[-3.9,-3.6])b.post(3.4,S,z,.10,.9,D(RED,1.3),12,.04);
  for(const z of[z0+.24,z1-.24])b.box((x0+x1)/2,4.30,z,x1-x0-.1,.18,.12,.008,D(GRN2,.8));b.box(2.55,4.44,ZM,.34,.26,z1-z0-.3,.02,D(HAZARD,.75));b.box(2.55,4.18,-1.0,.44,.30,.50,.03,D(HAZARD,.6));b.bar([2.55,4.1,-1.0],[2.55,3.45,-1.0],.012,STEEL,5);K.torus(b,2.55,3.37,-1.0,.08,.022,STEEL,0,PI/2,0,12);
  for(const x of[-1.4,1.0,3.3])for(const z of[-3.4,.9]){b.at(x,h-.02,z);K.striplight(b,1.4);b.pop()}
}

function chimney(b){
  b.box(CX,S+.35,CZ,2.3,.75,2.3,.06,CONCRETE);b.box(CX,S+.76,CZ,1.8,.10,1.8,.02,CONCRETE_DARK);const y0=S+.80,h=CH-y0,p=(u,k=1)=>[u,CR*k];
  const seg=[[0,1.30],[.05,1.30],[.05,1.12],[1.9,1.0],[3.0,1.0]];b.at(CX,y0,CZ,0,0,PI/2);b.lathe(seg.map(([u,k])=>p(u,k)),28,RUST).lathe([p(3.0),p(h-4.2)],28,LAG);for(let i=0;i<4;i++)b.lathe([p(h-4.2+i*.95),p(h-4.2+(i+1)*.95)],28,i%2?WHITE:SIGNAL);b.lathe([p(h-.40),p(h-.05),p(h-.05,1.08),p(h,1.08),p(h,.92),p(h-.9,.92)],28,SOOT).lathe([p(h-.9,.92),[h-.899,0]],28,HOLE);
  for(const u of[3.0,5.6,h-4.2,h-2.3])b.lathe([p(u-.05),p(u-.05,1.10),p(u+.05,1.10),p(u+.05)],28,RUST);b.pop();for(let i=0;i<12;i++){const a=i/12*2*PI;b.post(CX+cos(a)*CR*1.2,y0+.05,CZ+sin(a)*CR*1.2,.03,.10,STEEL,6,.005)}
  for(let i=0;i<8;i++){const a=i/8*2*PI;b.at(CX,y0+.05,CZ,0,-a,0).loft([[CR*1.08,0,-.02],[CR*1.28,0,-.02],[CR*1.28,0,.02],[CR*1.08,0,.02]],[[CR*1.02,.75,-.02],[CR*1.08,.75,-.02],[CR*1.08,.75,.02],[CR*1.02,.75,.02]],.004,RUST).pop()}
  // caged ladder up the back, platform under the striped top
  onWall(b,'back',CX-CR+.02,0,CZ,b=>K.ladder(b,S+1.0,CH-.6,GRN2,{w:.42,cage:3.2}));const py=y0+h-4.35;b.at(CX,py,CZ,0,0,PI/2).lathe([[0,CR],[0,CR+.75],[.05,CR+.75],[.05,CR]],16,shade(DARK,1.2)).pop();
  const R=CR+.71,ringAt=(r,y)=>[...Array(14).keys()].map(i=>{const a=PI+.42+i*(2*PI-.84)/13;return[CX+cos(a)*r,y,CZ+sin(a)*r]});for(const y of[.55,1.1])K.line(b,ringAt(R,py+y),y>1?.022:.015,GRN2,6);ringAt(R,py).forEach(([x,y,z],i)=>{if(i%2===0||i===13)b.bar([x,y,z],[x,y+1.1,z],.020,GRN2,6);if(i%3===1)b.bar([x,y,z],[CX+(x-CX)*CR/R,y-.7,CZ+(z-CZ)*CR/R],.025,GRN2,5)});
  // stays to blocks on the slab and to the hall roof
  for(const[x,y,z]of[[-9.55,S+.42,-7.95],[-9.55,S+.42,2.95],[-2.2,RG+.05,ZM-1.2]]){const t=[CX,y0+h-4.55,CZ];if(y<1){b.box(x,S+.2,z,.6,.42,.6,.04,CONCRETE);b.post(x,S+.40,z,.05,.10,STEEL,8,.01)}const d=[t[0]-x,t[1]-y,t[2]-z];b.bar([x,y,z],t,.014,DARK,5);b.bar([x+d[0]*.03,y+d[1]*.03,z+d[2]*.03],[x+d[0]*.075,y+d[1]*.075,z+d[2]*.075],.035,STEEL,7)}
  // flue from the hall, lagged, with a bellows joint and a stand
  const fz=-3.0,fy=3.60,xa=X0+.1,xb=CX+.45;b.bar([xa,fy,fz],[xb,fy,CZ-.05],.44,LAG,22);for(const x of[xa-.42,xa-.95])for(let i=0;i<3;i++)b.at(x-i*.09,fy,fz+(xa-x)*.09).lathe([[-.03,.44],[0,.52],[.03,.44]],22,i===1?RUST:STEEL).pop();b.box(X0-.06,fy,fz+.01,.14,1.10,1.10,.03,GRN2);b.box(-6.15,(S+3.1)/2,fz+.1,.12,3.1-S,.12,.012,GRN2);b.box(-6.15,3.12,fz+.1,.18,.08,.95,.01,GRN2);
}

function tower(b){
  const[x0,x1,z0,z1]=TA,xm=(x0+x1)/2,zm=(z0+z1)/2,L=x1-x0,W=z1-z0,a=.85,c=2.25;
  // basin, legs, open air inlets below, ribbed casing above
  for(const s of[-1,1]){b.box(xm,S+.33,zm+s*(W/2-.09),L,.70,.18,.02,CONCRETE);b.box(xm+s*(L/2-.09),S+.33,zm,.18,.70,W-.30,.02,CONCRETE)}b.box(xm,S+.42,zm,L-.3,.03,W-.3,.004,shade(GLASS,1.1,{r:.10}));
  for(const x of[x0+.12,xm,x1-.12])for(const z of[z0+.12,z1-.12])b.box(x,(a+TB)/2,z,.20,TB-a,.20,.015,FRAME);b.box(xm,(a+c)/2,zm,L-.8,c-a,W-.8,.01,HOLE);
  b.box(xm,(c+TB)/2,zm,L-.14,TB-c,W-.14,.02,GRN);for(const s of[-1,1]){const nx=30,nz=16;for(let i=0;i<nx;i++)block(b,x0+.28+i*(L-.56)/(nx-1),(c+TB)/2,zm+s*(W/2-.055),.10,TB-c-.06,.045,GRN,.5);for(let i=0;i<nz;i++)block(b,xm+s*(L/2-.055),(c+TB)/2,z0+.28+i*(W-.56)/(nz-1),.045,TB-c-.06,.10,GRN,.5);
    for(const y of[c,3.7,TB-.06]){b.box(xm,y,zm+s*(W/2-.02),L,.12,.09,.01,GRN2);b.box(xm+s*(L/2-.02),y,zm,.09,.12,W,.01,GRN2)}
    for(const k of[-1,1])onWall(b,s>0?'right':'left',xm+k*L/4,(a+c)/2,zm+s*(W/2-.16),b=>K.grille(b,L/2-.42,c-a-.14,GRN2,FRAME,7));onWall(b,s>0?'front':'back',xm+s*(L/2-.16),(a+c)/2,zm,b=>K.grille(b,W-.55,c-a-.14,GRN2,FRAME,7))}
  // deck, fan housings, railings, ladder
  b.box(xm,TB+.04,zm,L+.16,.10,W+.16,.02,GRN2);for(const[x,z]of FANS){b.at(x,TB+.08,z);K.fanHousing(b,FR,1.0,GRN,{flare:.16});b.pop();b.box(x+1.0,TB+.26,z-1.42,.36,.34,.30,.03,DARK)}
  const y=TB+.09;K.railing(b,[[xm+.45,y,z0+.0],[x1,y,z0],[x1,y,z1],[x0,y,z1],[x0,y,z0],[xm-.45,y,z0]],GRN2,{kick:false});onWall(b,'left',xm,0,z0+.02,b=>K.ladder(b,S+.75,TB+1.1,GRN2,{cage:2.6}));
  // lagged water pipes to the hall
  for(const[x,yy,m]of[[-3.35,3.55,LAG],[-4.05,3.55,LAG]]){K.pipe(b,[[x,yy,z0+.06],[x,yy,z0-.55],[x,S+.55,z0-.55],[x,S+.55,Z1+.50],[x,1.45,Z1+.50],[x,1.45,Z1+.05]],.15,m);}K.valveWheel(b,-3.35,S+1.02,3.3,.17);K.valveWheel(b,-4.05,S+1.02,3.15,.17);
}

function yard(b){
  const hv=[],lv=[];for(const x of TX){b.at(x,S+.10,TZ);const o=K.transformer(b,GRN,GRN2,{L:2.35,W:1.25,H:1.80,fins:10,depth:.55,high:.80});b.pop();hv.push(o.high.map(([p,y,q])=>[x+p,S+.10+y,TZ+q]));lv.push(o.low.map(([p,y,q])=>[x+p,S+.10+y,TZ+q]))}
  // cast fire walls
  for(const x of[2.55])b.box(x,1.75,TZ+.05,.26,3.3,3.9,.04,CAST);b.box(2.55,3.45,TZ+.05,.36,.12,4.0,.02,FRAME);
  // gantry: two tapering concrete poles, a steel crossarm, a lattice between them
  for(const x of PX){b.at(x,0,PZ,0,0,PI/2).lathe([[S-.1,.26],[PY+.7,.15],[PY+.72,0]],16,CONCRETE).pop();b.box(x,S+.10,PZ,.95,.26,.95,.03,CONCRETE_DARK);for(const y of[PY-.15,PY+.25])K.torus(b,x,y,PZ,.175,.02,STEEL,PI/2,0,0,14);b.bar([x,PY+.7,PZ],[x,PY+1.7,PZ],.018,STEEL,6)}
  const n=14,xa=PX[0]-.3,xb=PX[1]+.3;for(const s of[-1,1])for(const d of[-.18,.18])b.bar([xa,PY+.05+d,PZ+s*.2],[xb,PY+.05+d,PZ+s*.2],.028,GRN2,6);for(let i=0;i<n;i++){const p=xa+i*(xb-xa)/n,q=xa+(i+1)*(xb-xa)/n,k=i%2?1:-1;for(const s of[-1,1])b.bar([p,PY+.05-.18*k,PZ+s*.2],[q,PY+.05+.18*k,PZ+s*.2],.014,GRN2,4);b.bar([p,PY+.23,PZ-.2*k],[q,PY+.23,PZ+.2*k],.012,GRN2,4)}
  // wires: strings under the crossarm, down to the tall bushings
  TX.forEach((x,k)=>hv[k].forEach((h,i)=>{const u=x-.75+i*.72,top=[u,PY-.13,PZ],end=[u,PY-1.05,PZ];K.string(b,top,end,{n:6});K.wire(b,end,h,.30,.014)}));
  // low-voltage bars from the short bushings, over a post, into a duct on the wall side
  TX.forEach((x,k)=>{b.box(x-.2,S+3.25,TZ+1.72,2.3,.10,.14,.01,GRN2);for(const s of[-1,1])b.box(x-.2+s*1.0,S+1.65,TZ+1.72,.10,3.2,.10,.01,GRN2);lv[k].forEach(p=>{b.at(p[0],S+3.30,TZ+1.72);K.insulator(b,.26,.06,{n:2,seg:8});b.pop();K.wire(b,p,[p[0],S+3.56,TZ+1.72],.10,.026,COPPER);K.line(b,[[p[0],S+3.56,TZ+1.72],[p[0],S+3.2,TZ+1.84],[p[0],S+.05,TZ+1.84]],.030,RUB,6)})});
  // switch cabinet between the hall and the transformers
  b.at(3.3,S,Z1+.42);b.box(0,.06,0,1.5,.12,.62,.02,CONCRETE_DARK);b.box(0,.98,0,1.4,1.72,.55,.025,GRN);b.at(0,1.90,0,.10,0,0).box(0,0,0,1.6,.05,.80,.012,GRN2).pop();for(const s of[-1,1]){b.box(s*.35,.98,.285,.64,1.56,.02,.008,GRN2);b.box(s*.10,1.0,.31,.03,.20,.03,.006,STEEL);for(let i=0;i<5;i++)block(b,s*.35,.42+i*.06,.30,.42,.02,.012,HOLE)}b.pop();
}

function site(b){
  // standing fuel tanks in a walled tray, with a bridge between their tops
  const x0=-5.05,x1=1.35,z0=-8.35,z1=-5.15;for(const z of[z0,z1])b.box((x0+x1)/2,S+.40,z,x1-x0+.2,.86,.20,.025,CONCRETE);for(const x of[x0,x1])b.box(x,S+.40,(z0+z1)/2,.20,.86,z1-z0-.18,.025,CONCRETE);b.box((x0+x1)/2,S+.01,(z0+z1)/2,x1-x0,.03,z1-z0,.004,shade(CONCRETE_DARK,.8));
  for(const[x,z]of TANKS){b.post(x,S,z,TR+.10,.16,CONCRETE_DARK,34,.02);b.at(x,S+.14,z,0,0,PI/2);b.lathe([[0,TR+.03],[.05,TR+.03],[.05,TR],[TH,TR],[TH,TR+.05],[TH+.05,TR+.05],[TH+.32,.18],[TH+.33,0]],34,GRN);for(const u of[1.4,2.75])b.lathe([[u-.03,TR],[u-.03,TR+.022],[u+.03,TR+.022],[u+.03,TR]],34,GRN2);b.pop();
    b.post(x+.1,S+TH+.42,z+.1,.05,.42,GRN2,10,.01);b.post(x+.1,S+TH+.82,z+.1,.12,.07,GRN2,12,.02);b.post(x-.45,S+TH+.20,z-.35,.26,.14,GRN2,18,.02);K.railing(b,[[x-.62,S+TH+.22,z+.95],[x+.62,S+TH+.22,z+.95]],GRN2,{kick:false});K.railing(b,[[x-.62,S+TH+.22,z-.95],[x+.62,S+TH+.22,z-.95]],GRN2,{kick:false})}
  b.box(-1.85,S+TH+.42,-6.75,1.9,.05,.72,.008,DARK);for(const x of[-2.72,-.98])b.box(x,S+TH+.30,-6.75,.08,.22,.60,.008,GRN2);for(const s of[-1,1])K.railing(b,[[-2.75,S+TH+.45,-6.75+s*.36],[-.95,S+TH+.45,-6.75+s*.36]],GRN2,{kick:false});onWall(b,'front',-.35+TR,0,-6.75,b=>K.ladder(b,S+.1,S+TH+1.2,GRN2,{cage:2.6}));
  // pipes on low trestles from the tanks along the hall
  for(const[x]of TANKS)K.pipe(b,[[x,S+.55,-6.75+TR-.05],[x,S+.55,-5.35],[x,1.35,-5.35],[x,1.35,-4.98]],.06,RUST,{flange:true});for(const[y,m,r]of[[1.35,RUST,.075],[1.62,LAG,.10]]){K.pipe(b,[[-4.9,y,-4.98],[3.2,y,-4.98],[3.2,y,Z0+.05]],r,m)}for(const x of[-4.4,-1.9,.6,2.9]){b.box(x,.72,-4.98,.08,1.14,.08,.008,GRN2);for(const y of[1.24,1.49])b.box(x,y,-4.98,.06,.05,.34,.006,GRN2)}K.valveWheel(b,2.0,1.98,-4.98,.14);b.post(2.0,1.62,-4.98,.05,.22,STEEL,8,.01);
  // starting set, stores, drums, teeth
  for(const[X,Z,w,h,d,m,y,r]of[[7.2,-7.4,1.2,.6,.7,OLV,0,.1],[7.2,-7.4,1.0,.42,.55,GRN2,.61,-.08],[6.0,-7.55,.9,.5,.6,GRN2,0,-.1]]){b.at(X,S+y,Z,0,r,0);K.crate(b,w,h,d,m);b.pop()}K.barrel(b,2.3,S,-7.9,GRN);K.barrel(b,2.95,S,-7.85,GRN);
  // plates for the signs
  for(const x of SIGN)b.box(x,1.45,8.442,.62,.56,.012,.003,shade(WHT,.7));b.box(1.462,S+.46,-6.0,.012,.42,1.5,.003,shade(WHT,.7));
}

// one leaf of the folding gates, drawn shut between z=c-w/2 and c+w/2
function leaf(c,s,inner){const b=new Builder(),w=LEAF-.016,y=(S+.03+DH-.02)/2,h=DH-.05-S,x=X1+.10;
  b.box(x+.035,y,c,.06,h,w,.012,GRN2);for(const q of[-1,1])b.box(x+.075,y,c+q*(w/2-.055),.035,h-.02,.10,.010,GRN);for(const v of[-h/2+.09,-.55,.62,h/2-.09])b.box(x+.075,y+v,c,.034,.13,w-.02,.010,GRN);
  for(let i=0;i<4;i++)for(const[v,k]of[[-1.18,1.02],[.03,.98]])block(b,x+.070,y+v,c-.27+i*.18,.018,k,.05,GRN,.4);b.box(x+.070,y+1.22,c,.012,.92,w-.24,.002,GLASS);for(const v of[1.0,1.45])block(b,x+.080,y+v,c,.02,.03,w-.22,GRN,.4);block(b,x+.082,y+1.22,c,.02,.92,.03,GRN,.4);
  for(const v of[.55,1.95,3.35])b.post(x-(inner?.012:-.0),v-.10,c+s*LEAF/2,.026,.20,STEEL,8,.004);if(inner){b.bar([x+.115,.9,c-s*(w/2-.10)],[x+.115,1.7,c-s*(w/2-.10)],.016,STEEL,6);for(const v of[.95,1.65])b.box(x+.095,v,c-s*(w/2-.10),.05,.05,.05,.006,STEEL)}
  b.box(x+.04,S+.05,c,.05,.05,w,.008,RUB);block(b,x+.002,y,c,.01,.10,w-.1,GRN);return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['hall',hall],['chimney',chimney],['cooling_tower',tower],['engine_room',room],['switchyard',yard],['site',site]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('fence_panel',shape(b=>K.fencePanel(b)),[[-9.9,S,-5.0,PI/2],[-9.9,S,.9,PI/2],[-7.0,S,-8.42],[4.0,S,-8.42],[7.02,S,-8.42]]);
  copies('fence',shape(b=>K.meshFence(b,2.76)),[0,1,2,3].map(i=>[-1.0+i*2.76,S,8.42]));
  copies('tank_tooth',shape(b=>K.tooth(b)),[[9.1,S-.02,-7.7,.1],[9.15,S-.02,-5.9,-.1],[9.1,S-.02,4.4,.12],[9.1,S-.02,6.3,-.05]]);
  copies('generator',shape(b=>K.generator(b,GRN,GRN2)),[[3.6,S,-6.65,.0]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.6,GRN2)),[[7.9,S,3.3,-.5],[5.2,S,-5.3,.5]]);
  // folding gates: two leaves on each side. The outer one swings out, the inner one folds back against it
  const moving=[];for(const s of[1,-1]){const side=s>0?'right':'left',z0=DZ+s*DW/2,z1=z0-s*LEAF,A=K.hinged(root,mk(leaf(z0-s*LEAF/2,s,false),''),'gate_outer_'+side,[HX,0,z0]),B=K.hinged(A,mk(leaf(z1-s*LEAF/2,s,true),''),'gate_inner_'+side,[HX-.012,0,z1],[HX,0,z0]);
    const lim=(a)=>a<0?[a,0]:[0,a];moving.push({node:A,name:A.name,axis:[0,1,0],limits:lim(-88*s),moves:{doors:[[0,0],[1,-88*s]]}},{node:B,name:B.name,axis:[0,1,0],limits:lim(176*s),moves:{doors:[[0,0],[1,176*s]]}})}
  // cooling tower fans share one shape
  const blades=shape(b=>K.fanBlades(b,FR-.03,GALV,{n:5})),radars=FANS.map(([x,z],i)=>{const n=new THREE.Group(),name='fan_'+(i+1);n.name=name;n.position.set(x,FY,z);n.add(mk(blades,name+'_mesh'));root.add(n);return{node:n,name,axis:'y',speed:3.2+i*.5}});
  // markings
  const ink='#1c1b18',pale='#c9c4b2',text=(t,c=pale)=>(g,w,h)=>{g.fillStyle=c;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const path=(g,P,w,h)=>{g.beginPath();P.forEach(([x,y])=>g.lineTo(x*w,y*h));g.fill()},volt=(g,w,h)=>{g.fillStyle=ink;path(g,[[.5,.02],[.99,.96],[.01,.96]],w,h);g.fillStyle='#b98f2e';path(g,[[.5,.13],[.90,.90],[.10,.90]],w,h);g.fillStyle=ink;path(g,[[.55,.30],[.39,.62],[.50,.62],[.44,.86],[.63,.54],[.52,.54],[.60,.30]],w,h)};
  const put=(f,w,h,x,y,z,r,seed)=>{const d=decal(f,w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put(text('ЭС-1',ink),.95,.29,X1+.2015,EV-.16,DZ,PI/2,3);SIGN.forEach((x,i)=>put(volt,.50,.46,x,1.46,8.4495,0,5+i));put(text('ОГНЕОПАСНО','#6e1f18'),1.40,.26,1.4695,S+.46,-6.0,PI/2,8);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(10.6,0,DZ);root.add(spawn);
  return{root,sheets:surfacesReady(),bed:[MORTAR,BRICK],stripes:.6,spawn,moving,radars}}
