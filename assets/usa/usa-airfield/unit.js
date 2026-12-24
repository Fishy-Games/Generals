// USA Airfield: makes, keeps, rearms and repairs planes. x forward, y up, z right, metres.
// It starts with one hangar and grows: up to four, then a hall for the giants in place of the fourth. The ground plan is core/base-airfield.js.
// Our own design. It is put together from real things found on air bases: steel-lined hardened concrete arch shelters with folding
// armoured doors, a wide-span steel hangar with an arched roof, a short asphalt strip with an arresting wire and a jet blast deflector,
// a control tower on a slim shaft, a skid-mounted fuel tank, towed missile carts, earth-filled wire baskets and a windsock.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {vehicleMat} from '../../../core/world.js';
import {showState} from '../../../core/states.js';
import * as K from '../../../core/base.js';
import {STATES,TOP,STRIP,SIDE,BAY,FIGHTER,HALL,FRAMING,hangarZ,leftEdge} from '../../../core/base-airfield.js';
import * as A from '../../../core/base-airfield-usa.js';
export {FRAMING as framing} from '../../../core/base-airfield.js';

export const meta={
  id:'usa-airfield',name:'Airfield',faction:'usa',kind:'building',
  size:{hull:72,width:131},     // our own design size: the whole site with every piece in place
  contact:[22.5,17.4],          // half length and half width of the smallest size, with one hangar
  shelter:[0,-5],               // no running gear to keep dark
  dust:.55,                     // jets need swept ground, so it lies cleaner than other bases
  view:{close:50,look:2.8,soft:2.6,doors:[['2 hangars',{doors:1},[.72,.75,.08,0,0,0],0,0,'2 hangars'],['4 hangars',{doors:1},[.70,.62,.22,0,0,0],0,0,'4 hangars'],['Big hangar, doors open',{doors:1},[.77,.50,.06,0,0,0],0,0,'Big hangar'],['Biggest size, from above',{},[.52,.55,.45,0,0,0],0,0,'Big hangar']]},
  sources:['https://www.jble.af.mil/Portals/46/F-22%20Fact%20Sheet.pdf','https://stg.wbdg.org/FFC/AF/AFMAN/141182_Hardened_Aircraft_Shelters.pdf','https://militarnyi.com/en/articles/air-base-protection-of-an-aircraft-what-is-needed-to-ensure-safe-aviation/','https://en.wikipedia.org/wiki/Hardened_aircraft_shelter'],
  known:[
    'An original design, not a real airfield. A real runway is kilometres long; this one is 44 m, so take-off and landing have to be shortened for the game',
    'The hangars are drawn round the published size of the F-22 (18.92 m long, 13.56 m wide, 5.08 m high) with room for wings 14.1 m wide. Real shelter walls are 46 cm of concrete; at the sides these are about 20 cm, to leave that room',
    'The big hall is drawn round a plane 51.1 m wide, 49.5 m long and 12.1 m high. Its trusses, doors and platforms are our own design, not a real hangar',
    'A jet cannot turn round on the strip. It joins it facing the front and has to be pushed back to the start',
    'The tower, fuel tank and carts follow human size and photographs, not published drawings',
    'The hangars and the hall have an inside. The tower is closed, with dark glass',
    'The arresting wire, blast deflector and windsock do not move',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const {shade,mix,onWall,plain,CONCRETE,CONCRETE_DARK,LAMP}=K,{YELLOW,STRIPE,ribbon,arc}=A,{PI,cos,sin,abs,max,min}=Math;
const CAST=mix(TAN,CONCRETE,.34,{r:.93,p:.42}),CAST2=mix(TAN2,CONCRETE_DARK,.35,{r:.94,p:.5}),ASPHALT=mix(DARK,CONCRETE,.06,{r:.925,m:0,p:.35}),PAINTW=shade(WHT,.62,{r:.925,p:.8}),
  ORANGE=mix(shade(RED,2.6),BRASS,.35,{r:.95,m:0}),CLOTH=shade(WHT,.8,{r:.95}),NAVY=shade(GLASS,2.0,{r:.95,m:0}),MISSILE=shade(PAINT.usaJet.light,1.25,{r:.55,p:.1}),NOSE=shade(WHT,.55,{r:.5});

// ---------- the main sizes. Everything of a hangar is drawn round its own middle line, z = 0
const S=TOP;                                      // top of the ground
const X0=FIGHTER.x[0],X1=STRIP.x[1];              // back and front of the ground
const HB=-22.5,HI=-22.2,HM=-2.4,HF=-1.6;          // hangar: back wall outside and inside, end wall behind and in front
const HOLE_={a:7.36,h:6.62,yv:2.2},LINER={a:7.42,h:6.70,yv:2.2},OUT={a:7.58,h:7.22,yv:1.9},FACE={a:7.60,h:7.86,yv:2.1};
const LEAF={a:7.6,h:6.98,yv:2.0},DW=7.6,DT=.12;   // door: half width and thickness
const RZ=STRIP.z,R0=RZ-STRIP.half,R1=RZ+STRIP.half; // strip: middle, left and right edge
const BASE=hangarZ(1)+BAY/2;                      // where the ground of hangar 1 ends and the strip's begins
const LANE=12.6,TURN=3.0,JOIN=4.0;                // taxi lane in front of the hangars, and the turns on to it and on to the strip
const TX=-16.4,TZ=17.96;                          // tower

// the strip and the ground on its far side
function field(b){
  A.ground(b,X0,X1,BASE,SIDE[1],9,1);const L=X1-X0,D=SIDE[1]-BASE,xm=(X0+X1)/2,zm=(BASE+SIDE[1])/2;onWall(b,'front',X1,0,zm,b=>A.edge(b,D));onWall(b,'back',X0,0,zm,b=>A.edge(b,D));onWall(b,'right',xm,0,SIDE[1],b=>A.edge(b,L));
  for(let i=0;i<8;i++)plain(b,X0+.1+(i+.5)*5.55,S+.008,16.7,5.5,.022,6.5,shade(CONCRETE,.86+(i*5%4)*.04));
  b.box(xm,S+.03,SIDE[1]-.10,L-.1,.10,.14,.02,CONCRETE_DARK);
  // drain between the hangars and the strip
  plain(b,xm,S+.012,R0-.28,L-.3,.03,.36,DARK);for(let i=0;i<108;i++)plain(b,X0+.45+i*.41,S+.026,R0-.28,.05,.012,.32,STEEL);
  // asphalt in three lanes, sealed joints, patches, tyre marks
  const lw=(R1-R0-.05)/3;for(let i=0;i<3;i++)for(let j=0;j<4;j++)b.box(X0+.2+5.5+j*11.05,S+.012,R0+.025+(i+.5)*lw,11.03,.034,lw-.015,.006,shade(ASPHALT,.94+((i*2+j*3)%5)*.035));
  const y=S+.034,m=(x,z,l,w,c,h=.006)=>plain(b,x,y,z,l,h,w,c);
  for(const[x,z,l,w]of[[-9.6,11.2,1.9,1.5],[6.7,6.1,2.6,1.2],[15.2,10.9,1.4,1.7]])m(x,z,l,w,shade(ASPHALT,.72),.004);
  for(const[x,z,l]of[[8,RZ-1.62,11],[9.5,RZ+1.60,12.5],[4,RZ-1.40,7],[12.5,RZ+1.82,6],[-13,RZ-1.55,8],[-12,RZ+1.6,9],[15.6,RZ+.12,5]])for(const q of[-.09,.09])m(x+q*3,z+q,l,.12,shade(ASPHALT,.45),.005);
  // paint: edge lines, threshold bars, middle line, touch-down blocks, hold line
  const h=.012;for(const z of[R0+.3,R1-.3])m(xm,z,L-1,.16,PAINTW,h);for(const s of[-1,1]){for(let i=0;i<8;i++)m(s>0?19.6:-18.2,R0+1.05+i*.957,2.8,.48,PAINTW,h);for(const q of[-1,1])m(s>0?5.4:-9.0,RZ+q*1.9,3.0,.8,PAINTW,h)}
  for(let i=0;i<4;i++)m(-6+i*4.1,RZ,2.1,.24,PAINTW,h);for(let i=0;i<12;i++)plain(b,3+i*1.6,S+.02,3.38,1.0,.012,.14,YELLOW);plain(b,11.8,S+.02,3.62,18.6,.012,.12,YELLOW);
  // flush lamps across both ends: green to land over, red to stop at
  for(let i=0;i<10;i++)for(const[x,c]of[[21.75,mix(OLV,GLASS,.3,{r:.2})],[-19.95,shade(RED,1.9)]]){b.post(x-.25,S+.02,R0+.75+i*.81,.11,.03,DARK,9,.006);b.post(x-.25,S+.045,R0+.75+i*.81,.06,.02,c,8,.004)}
  // arresting wire on rubber rings, run round a sheave at each side to a brake
  const wx=-4.2;b.bar([wx,S+.095,R0+.1],[wx,S+.095,R1-.05],.018,STEEL,6);for(let i=0;i<9;i++)b.at(wx,S+.095,R0+.6+i*.95,0,PI/2,0).cyl(-.05,.05,.062,RUB,10,.01).pop();
  for(const z of[R0-.3,R1+.3]){b.box(wx,S+.10,z,.62,.20,.46,.03,TAN2);b.post(wx,S+.20,z,.17,.06,STEEL,14,.01)}
  b.box(wx-1.9,S+.08,3.42,2.3,.16,.86,.02,DARK);b.box(wx-2.0,S+.40,3.42,1.9,.50,.74,.04,TAN);for(const s of[-1,1])b.at(wx-.72,S+.40,3.42+s*.25,0,PI/2,0).cyl(-.08,.08,.28,DARK,18,.02).cyl(-.10,.10,.12,STEEL,10,.01).pop();
  b.bar([wx-.70,S+.16,3.7],[wx,S+.16,R0-.4],.018,STEEL,5);
}

// curved steel fence behind the start of the strip. It throws jet exhaust up and over
function deflector(b){
  const x=-21.0,n=6,w=8.4/n,c=t=>[x-1.25*t*t-.10*t,S+.05+2.35*Math.sin(t*PI/2)];
  for(let i=0;i<n;i++){const z=R0+.2+(i+.5)*w;
    for(let k=0;k<7;k++){const f=o=>(u,v)=>{const p=c((k+.06+v*.88)/7),q=o>0?.5-u:u-.5;return[p[0]-(o>0?0:.05),p[1]+(o>0?0:-.012),z+q*(w-.05)]};K.surface(b,f(1),1,3,shade(TAN2,.92+((i+k)%3)*.06));K.surface(b,f(-1),1,3,TAN2);const e=c((k+.5)/7);if(k%2)b.box(e[0]+.012,e[1],z,.02,.03,w*.5,.004,shade(DARK,.8))}
    for(const s of[-1,1]){const Z=z+s*(w/2-.06);K.line(b,[0,.25,.5,.75,1].map(t=>{const p=c(t);return[p[0]-.09,p[1]-.02,Z]}),.040,TAN2,6);b.bar([x-1.36,S+.05,Z],[x-.42,S+1.30,Z],.032,TAN2,6);b.bar([x-1.36,S+.05,Z],[x-1.33,S+2.3,Z],.032,TAN2,6)}}
  b.box(x-.02,S+.05,RZ,.16,.10,8.5,.02,DARK);b.box(x-1.36,S+.05,RZ,.16,.10,8.5,.02,DARK);b.bar([x-1.40,S+2.42,R0+.2],[x-1.40,S+2.42,R0+8.6],.045,TAN2,8);
  for(let i=0;i<7;i++)b.box(x-1.40,S+2.42,R0+.75+i*1.2,.10,.10,.5,.01,i%2?PAINTW:STRIPE);
}

function tower(b){
  const w=1.7,H=6.6;b.at(TX,0,TZ);b.box(0,S+.12,0,w*2+.4,.28,w*2+.3,.03,CONCRETE_DARK);
  for(const[f,x,z]of[['front',w,w],['back',-w,-w],['right',-w,w],['left',w,-w]])onWall(b,f,x,0,z,b=>K.wall(b,w*2,S+.2,H,{mat:TAN,core:TAN2,rows:[1.8,3.4,5.0],pitch:1.14,bolt:f==='front',holes:f==='front'?[[1.2,2.2,S+.2,S+2.35]]:f==='right'?[]:[[1.3,2.1,3.7,4.6]]}));
  for(const x of[-w,w])for(const z of[-w,w])b.box(x,(S+H)/2,z,.22,H-S,.22,.03,TAN2);
  onWall(b,'front',w,S+.24,0,b=>K.door(b,TAN,TAN2));b.box(w+.55,S+.10,0,1.0,.20,1.5,.02,CONCRETE_DARK);for(const f of['back','left'])onWall(b,f,f==='back'?-w:0,4.15,f==='back'?0:-w,b=>K.windowUnit(b,TAN,TAN2,{w:.8,h:.9,n:2,out:.4}));
  // walkway round the cabin on brackets
  const oct=(r,y)=>[...Array(8).keys()].map(i=>{const a=(i+.5)*PI/4;return[cos(a)*r,y,sin(a)*r]});b.loft(oct(2.35,H-.35),oct(3.02,H),.03,TAN2);b.loft(oct(3.02,H-.001),oct(3.02,H+.10),.02,DARK);for(let i=0;i<8;i++){const a=(i+.5)*PI/4;b.bar([cos(a)*1.75,H-1.2,sin(a)*1.75],[cos(a)*2.85,H-.06,sin(a)*2.85],.045,TAN2,7)}
  const r=oct(2.92,H+.10);K.railing(b,[...r,r[0]],TAN2,{gap:1.6});
  K.controlCab(b,{r0:2.02,r1:2.52,y0:H+.08,y1:H+1.02,y2:H+2.72,wall:TAN,dark:TAN2,roof:shade(WHT,.42,{r:.96,p:.6}),post:.10});
  for(let i=0;i<8;i++){const a=i*PI/4;b.at(0,H+.55,0,0,-a,0);b.box(1.885,0,0,.02,.62,1.15,.008,TAN2);b.pop()}
  // desk lamps and blinds seen through the glass would be dark: roof kit instead
  const y=H+3.05;b.box(-.9,y+.10,.5,.9,.2,.9,.02,TAN2);b.box(-.9,y+.22,.5,.74,.05,.74,.015,TAN);for(const[x,z,h]of[[-1.7,-1.3,2.8],[1.5,1.6,2.2],[-1.8,1.4,2.4]]){b.at(x,y-.02,z);K.whip(b,h,.04);b.pop()}
  b.post(.35,y,-.35,.24,.05,TAN2,20,.01);b.post(.35,y+.03,-.35,.13,.62,TAN,16,.01);b.post(.35,y+.62,-.35,.18,.12,DARK,18,.012);
  b.post(1.55,y,-1.3,.03,1.5,STEEL,8);for(let i=0;i<3;i++){const a=i/3*2*PI;b.bar([1.55,y+1.42,-1.3],[1.55+cos(a)*.2,y+1.42,-1.3+sin(a)*.2],.008,STEEL,4);b.at(1.55+cos(a)*.2,y+1.42,-1.3+sin(a)*.2).bag(0,0,0,.08,.06,.08,DARK,1,8).pop()}b.post(-.2,y,1.7,.05,.10,DARK,10);b.post(-.2,y+.09,1.7,.06,.12,RED,12,.02);
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4;b.box(cos(a)*2.45,y-.30,sin(a)*2.45,.10,.05,.10,.006,DARK)}
  // cable riser and ladder on the back, air conditioner pad, switch box
  onWall(b,'right',0,0,w+.05,b=>{K.ladder(b,S+.3,H+1.15,TAN2);for(const x of[-.95,-1.1])K.line(b,[[x,S+.1,.05],[x,H-.5,.05]],.03,DARK,6);b.box(1.0,1.2,.10,.6,.9,.2,.015,TAN2)});
  b.pop();
  // flag
  const fx=-12.6,fz=19.3;b.post(fx,S-.05,fz,.20,.28,CONCRETE,18,.03);b.post(fx,S+.2,fz,.05,7.4,shade(WHT,.7,{r:.5}),14,.01);b.post(fx,S+7.6,fz,.08,.11,BRASS,12,.045);b.at(fx-.05,S+6.05,fz,0,-.95,0);K.flag(b,2.3,1.28,(u,v)=>u<.4&&v>6/13?NAVY:Math.floor(v*13)%2?CLOTH:STRIPE,18,13,[...Array(9).keys()].flatMap(r=>[...Array(r%2?5:6).keys()].map(c=>[.4*(c+(r%2?1:.5))/6,6/13+7/13*(r+.5)/9,.04])));b.pop();
}

// a hangar: arch in cast sections, foot walls, end walls, blast rim over the door
function shelter(b){
  K.vault(b,HB,HM+.02,OUT,CAST,{rings:10,groove:.045,nv:32,y:S-.05});for(const s of[-1,1])b.box((HB+HM)/2,S+.20,s*(OUT.a-.04),HM-HB,.42,.14,.02,CAST2);
  K.archWall(b,HM,HF,HOLE_,FACE,CAST,{n:26,y:S-.02});K.archWall(b,HF-.02,HF+.04,HOLE_,{a:7.52,h:6.88,yv:2.2},TAN2,{n:26,bevel:.008,y:S-.02});
  // back wall: solid, with the exhaust port jets run their engines through
  const p=(t,x)=>{const[z,h]=K.archPoint({a:OUT.a-.05,h:OUT.h-.04,yv:1.9},t);return[x,h+S-.05,z]},N=22,q=x=>[...Array(N+1).keys()].map(i=>p(i/N,x));b.loft(q(HB-.02),q(HB+.07),.02,CAST2);
  onWall(b,'back',HB,0,0,b=>{b.at(0,S+2.05,.02);plain(b,0,0,.02,4.6,2.0,.03,HOLE);K.frame(b,-2.3,2.3,-1.0,1.0,TAN2,{w:.18,d:.09});for(let i=0;i<9;i++)b.at(0,-.88+i*.22,.05,-.7,0,0).geo(new THREE.BoxGeometry(4.55,.02,.16),DARK).pop();for(const x of[-1.15,0,1.15])plain(b,x,0,.07,.09,2.0,.05,TAN2);b.pop();
    b.at(4.6,S,-.04);K.door(b,TAN,TAN2);b.pop();b.at(-4.6,S+2.3,0);K.louvre(b,1.3,1.0,DARK,TAN2,7);b.pop();b.box(-4.6,S+.75,.04,.9,1.1,.10,.012,TAN2)});
  // floor track for the doors, roof vents, lightning rods
  plain(b,HF+.11,S+.016,0,.14,.02,15.1,STEEL);
  for(const x of[-17.4,-7.6]){b.post(x,OUT.h+S-.12,0,.42,.38,CAST2,16,.03);b.post(x,OUT.h+S+.30,0,.60,.10,TAN2,18,.03);b.post(x,OUT.h+S+.395,0,.50,.07,TAN,18,.03)}
  for(const x of[HB+.4,HM+.4]){const y=x<-9?OUT.h+S-.06:FACE.h+S-.03;b.post(x,y,0,.07,.08,DARK,8);b.post(x,y+.05,0,.014,1.5,STEEL,5,.003)}
  // conduit along the left foot with its boxes, and rungs up the arch
  K.line(b,[[HB+.5,S+1.3,-OUT.a-.05],[HM-.3,S+1.3,-OUT.a-.05]],.03,DARK,5);for(const x of[-19,-13.6,-8.2,-3.6])plain(b,x,S+1.31,-OUT.a-.08,.30,.42,.14,TAN2);
  const rung=(i,x)=>{const t=1-(.03+i*.024),[z,h]=K.archPoint({a:OUT.a+.02,h:OUT.h+.02,yv:1.9},t),[z2,h2]=K.archPoint({a:OUT.a+.16,h:OUT.h+.16,yv:1.9},t);return[[x,h+S-.05,z],[x,h2+S-.05,z2]]};for(let i=0;i<19;i++){const[a,c]=rung(i,-10.95),[d,e]=rung(i,-10.50);b.bar(a,c,.013,STEEL,3);b.bar(d,e,.013,STEEL,3);b.bar(c,e,.016,STEEL,4)}
  // lamps over the door
  for(const z of[-4.4,0,4.4]){const y=K.archTop(FACE,z)+S-.46;b.at(HF,y,z,0,PI/2,0);K.bulkhead(b);b.pop()}
}

// inside: corrugated steel lining, darker towards the back where little daylight reaches
function inside(b){
  const n=4,L=(HM+.1-HI)/n,k=i=>.64+.11*i,D=(m,q=.72)=>shade(m,q),W=LINER.a,LIN=mix(WHT,TAN,.45,{r:.8,p:.35});
  for(let i=0;i<n;i++){const x0=HI+i*L;K.vault(b,x0,x0+L,LINER,shade(LIN,k(i)*.62),{rings:9,wave:.020,inside:true,nv:20,y:S-.05});plain(b,x0+L/2,S+.006,0,L-.02,.022,W*2,shade(CONCRETE,k(i)*.80));
    if(i)K.line(b,[...Array(21).keys()].map(j=>{const[z,h]=K.archPoint({a:W-.01,h:LINER.h-.03,yv:2.2},j/20);return[x0,h+S-.05,z]}),.045,shade(TAN2,k(i)*.8),5);
    for(const s of[-1,1]){plain(b,x0+L/2,S+.30,s*(W-.01),L-.02,.60,.05,shade(YELLOW,k(i)*.42));
      // lamp strips along the roof
      const z=s*2.9,y=K.archTop(LINER,z)+S-.12;b.at(x0+L/2,y,z,s*.42,0,0);b.box(0,-.05,0,2.6,.09,.34,.012,DARK);plain(b,0,-.10,0,2.5,.03,.26,LAMP);b.pop()}}
  for(const z of[-3.05,3.05])b.bar([HI+.1,K.archTop(LINER,z)+S-.09,z],[HM,K.archTop(LINER,z)+S-.09,z],.02,DARK,4);
  // floor paint: stop bar for the nose wheel, foul lines, drain
  plain(b,-7.0,S+.022,0,.15,.012,1.6,shade(YELLOW,.8));for(const s of[-1,1])for(let i=0;i<12;i++)plain(b,HI+1.4+i*1.58,S+.02,s*5.8,1.0,.012,.10,shade(STRIPE,1.3));plain(b,-12,S+.02,2.6,12,.012,.24,DARK);
  // back wall round the recess of the exhaust port, with racks kept low, under the tail of the jet
  const xb=HI-.02;for(let i=0;i<7;i++){const z=-6.24+i*2.08,h=K.archTop(LINER,min(7.2,abs(z)+1.04))-.02,m=D(LIN,.42);if(abs(z)<2.2){plain(b,xb,S+.55,z,.05,1.1,2.05,m);plain(b,xb,(S+3.2+h)/2,z,.05,h-3.2-S,2.05,m)}else plain(b,xb,S+h/2,z,.05,h,2.05,m)}
  plain(b,HB+.09,S+2.1,0,.02,2.2,6.2,HOLE);for(let i=0;i<8;i++)plain(b,HB+.12,S+1.2+i*.26,0,.03,.05,6.2,D(DARK,1.3));for(const s of[-1,1])plain(b,xb+.02,S+2.15,s*3.12,.09,2.1,.10,D(TAN2));for(const y of[1.1,3.2])plain(b,xb+.02,S+y,0,.09,.10,6.3,D(TAN2));
  onWall(b,'front',xb+.03,S,4.6,b=>{plain(b,0,1.05,.03,1.2,2.2,.05,D(TAN2,.5));plain(b,0,1.02,.05,.95,2.05,.05,D(TAN2,.75))});for(const[z,q]of[[1.5,51],[-.8,52]])onWall(b,'front',xb+.03,S,z,b=>A.rack(b,2.1,1.0,2,[D(OLV),D(CAN2),D(TAN2)],{seed:q,d:.38}));onWall(b,'front',xb+.03,1.45,-4.3,b=>A.toolBoard(b,1.9,1.2,D(CANV,.5)));
  // low stores along both walls. Wings pass over them
  for(const[x,s,w,h,d,m]of[[-18.9,1,1.2,.6,.7,OLV],[-17.5,1,1.0,.45,.6,TAN2],[-12.4,1,1.3,.55,.7,OLV],[-4.4,1,1.2,.8,.7,TAN2],[-19.2,-1,1.1,.6,.7,CAN2],[-9.9,-1,1.2,.5,.7,OLV],[-4.2,-1,1.0,.6,.6,CAN2]]){b.at(x,S,s*(W-.55));A.box3(b,w,h,d,D(m,.85));b.pop()}
  for(const[x,s]of[[-15.6,1],[-7.6,-1]]){b.at(x,S,s*(W-.52),0,s>0?PI:0,0);A.chest(b,D(STRIPE,1.3));b.pop()}A.drum(b,-16.6,S,-(W-.42),D(OLV,.85));
  // ground power cart, hose reels, breaker boxes, extinguishers, chocks
  b.at(-9.6,S,W-.75);b.box(0,.56,0,1.9,.62,.86,.05,D(TAN,.8));plain(b,0,.22,0,2.0,.10,.8,DARK);for(const u of[-.65,.65])b.at(u,.17,0,0,PI/2,0).cyl(-.44,.44,.17,RUB,12,.02).pop();plain(b,0,.60,-.44,.9,.36,.02,HOLE);for(let i=0;i<4;i++)plain(b,0,.47+i*.09,-.455,.9,.03,.02,D(TAN2));b.tube([[-.9,.6,-.4],[-1.3,.35,-.7],[-1.7,.05,-.9],[-2.4,.04,-1.5],[-2.6,.04,-2.4]],.03,RUB,5,12);b.pop();
  for(const s of[-1,1]){for(const x of[-13.6,-6.2])plain(b,x,1.25,s*(W-.07),.50,.70,.12,D(DARK,1.2));b.at(-14.6,1.20,s*(W-.10));for(let i=0;i<2;i++)K.torus(b,0,0,-s*(i*.03),.24,.02,i%2?STRAP:RUB,0,0,0,12);b.pop();b.post(-3.1,S+.6,s*(W-.12),.07,.45,D(RED,1.3),9,.02);for(const x of[-11.2,-11.6])b.prism([[x,S],[x+.30,S],[x+.15,S+.17]],s*1.75-.35,s*1.75+.35,.01,YELLOW)}
}

// ground of one hangar. The sides at the left and right touch the next piece, so only the front and back are finished
function plot(b){A.ground(b,X0,X1,-BAY/2,BAY/2,8,4);onWall(b,'front',X1,0,0,b=>A.edge(b,BAY));onWall(b,'back',X0,0,0,b=>A.edge(b,BAY))}
// what is different on the ground of each hangar: lead-in line, stains, carts, ladders. Jets need everything in front of the doors, so things stand beside them
const EXTRAS=[
  b=>{b.at(2.0,S,-8.2);A.box3(b,1.3,.55,.7,OLV);b.pop();b.at(.6,S,-8.2);A.box3(b,1.0,.8,.7,CAN2);b.pop();b.at(-6.6,S,-8.2);K.line(b,[[-2.1,.14,0],[1.7,.14,0]],.045,YELLOW,8);b.box(1.8,.16,0,.3,.10,.36,.02,DARK);for(const s of[-1,1])b.at(.4,.14,s*.22,0,PI/2,0).cyl(-.05,.05,.14,RUB,12,.02).pop();b.pop();for(const[x,z,r,q]of[[5,1.2,.8,11],[10,-1,1.1,12],[1.6,-3,.5,13]])K.stain(b,x,S+.020,z,r,shade(CONCRETE_DARK,.92),q)},
  b=>{b.at(1.4,S,-8.2);A.chest(b,shade(STRIPE,1.2));b.pop();for(const x of[-5.2,-6.0,-6.8])A.drum(b,x,S,-8.2,x<-6.5?OLV:TAN2);b.at(-.2,S,8.2);A.box3(b,1.1,.5,.6,TAN2);b.pop();for(const[x,z,r,q]of[[3.5,-1.4,1.2,21],[13,2.6,.7,22],[7,.8,.5,23]])K.stain(b,x,S+.020,z,r,shade(CONCRETE_DARK,.86),q)},
  b=>{// a ladder for the cockpit and a stand for the wing, folded away beside the wall
    for(const u of[-.22,.22]){b.bar([.2,S,-8.2+u],[1.5,S+2.7,-8.2+u],.025,YELLOW,5);b.bar([2.4,S,-8.2+u],[1.5,S+2.7,-8.2+u],.025,YELLOW,5)}for(let i=1;i<9;i++)b.bar([.2+i*.144,S+i*.3,-8.42],[.2+i*.144,S+i*.3,-7.98],.015,YELLOW,4);b.at(-7.0,S,-8.2);A.box3(b,1.5,.7,.8,OLV);b.pop();b.at(-5.3,S,-8.2);A.box3(b,1.0,1.0,.8,CAN2);b.pop();for(const[x,z,r,q]of[[6.4,1.1,1.0,31],[2.2,2.5,.6,32],[15,-1.8,1.2,33]])K.stain(b,x,S+.020,z,r,shade(CONCRETE_DARK,.9),q)},
  b=>{b.at(-5.6,S,-8.45);K.gasBottles(b,[OLV,shade(WHT,.6),OLV,shade(RED,1.6)]);b.pop();b.at(1.0,S,-8.2);A.box3(b,1.8,.5,.7,TAN2);b.pop();b.at(.8,S+.5,-8.2);A.box3(b,1.2,.4,.55,OLV);b.pop();b.at(3.0,S,-8.2);A.box3(b,.9,.7,.7,OLV);b.pop();for(const[x,z,r,q]of[[8.5,-1.2,1.3,41],[3,1.4,.7,42],[12,3.5,.6,43]])K.stain(b,x,S+.020,z,r,shade(CONCRETE_DARK,.84),q)}
];
// the yellow line a jet's nose wheel follows, from the middle of hangar n to the strip, as points [x,z] on the whole site
export function leadIn(n){const h=hangarZ(n);return[[FIGHTER.mid,h],[LANE-TURN,h],...arc(LANE-TURN,h+TURN,TURN,-PI/2,0).slice(1),...arc(LANE+JOIN,RZ-JOIN,JOIN,PI,PI/2)]}
function extras(n){return b=>{EXTRAS[n-1](b);const h=hangarZ(n),y=S+.027,L=leadIn(n).map(([x,z])=>[x,z-h]);if(n===1){const k=L.length-10;ribbon(b,L.slice(0,k+1),.16,y,YELLOW);ribbon(b,L.slice(k),.16,S+.046,YELLOW)}else{ribbon(b,L.slice(0,11),.16,y,YELLOW);ribbon(b,[L[10],[LANE,BAY+TURN]],.16,y,YELLOW)}}}
// left edge of the ground: kerb and a row of cast barriers that keep vehicles off the taxi lane. It moves out as the airfield grows
function end(b){onWall(b,'left',(X0+X1)/2,0,0,b=>A.edge(b,X1-X0));b.box((X0+X1)/2,S+.06,.10,X1-X0-.1,.14,.16,.02,CONCRETE_DARK);for(let i=0;i<5;i++){b.at(5.4+i*3.7,S,.5);A.barrier(b,3.3);b.pop()}for(let i=0;i<6;i++){const x=-21.5+i*4.6;b.post(x,S+.1,.12,.05,.85,PAINTW,8);b.post(x,S+.70,.12,.054,.12,shade(RED,2),8,.002)}}

// one leaf of the folding door, drawn shut, relative to the middle of the shelter. z0 to z1: where it stands
function leaf(b,z0,z1,wicket){const x0=HF+.05,x1=x0+DT,top=z=>K.archTop(LEAF,z)+S-.03,y0=S+.05,a=min(z0,z1),c=max(z0,z1),n=5,line=[...Array(n+1).keys()].map(i=>c-(c-a)*i/n),P=x=>[[x,y0,a],[x,y0,c],...line.map(z=>[x,top(z)-.01,z])];
  b.loft(P(x0+.02),P(x1-.05),.02,TAN2);const w=(c-a)/3;
  // outer skin in bolted plates, framed by ribs
  const skin=(u0,u1,v0,v1)=>{const m=3,t=[...Array(m+1).keys()].map(i=>u1-(u1-u0)*i/m),q=x=>[[x,v0,u0],[x,v0,u1],...t.map(z=>[x,min(v1,top(z)-.12),z])];if(q(0).slice(2).every(p=>p[1]>v0+.15))b.loft(q(x1-.06),q(x1-.015),.010,TAN)};
  for(let i=0;i<3;i++){const u=a+i*w+.04,v=a+(i+1)*w-.04,Y=[y0+.10,1.9,3.55,5.2,7.2];for(let j=0;j<4;j++){if(wicket&&i===1&&j<1){skin(u,v,2.55,Y[2]-.05);continue}if(wicket&&i===1&&j===1)continue;skin(u,v,Y[j],Y[j+1]-.05)}}
  const ribs=[1.85,3.5,5.15];for(const y of ribs){const u=[a,c].map(z=>top(z)>y+.15?z:Math.sign(z)*LEAF.a*Math.sqrt(max(0,1-((y+.15-S+.03-LEAF.yv)/(LEAF.h-LEAF.yv))**2)));if(wicket&&y<2){for(const[s,t]of[[a,a+w+.02],[c-w-.02,c]])plain(b,x1-.02,y,(s+t)/2,.04,.14,t-s,TAN2);continue}if(abs(u[1]-u[0])>.4)plain(b,x1-.02,y,(u[0]+u[1])/2,.04,.14,abs(u[1]-u[0]),TAN2)}
  // back: stiffeners and a locking bar
  for(let i=0;i<=3;i++){const z=min(c-.08,max(a+.08,a+i*w)),h=top(z)-.10-y0;plain(b,x0+.012,y0+h/2+.02,z,.03,h,.11,shade(TAN2,.8))}for(const y of[1.4,3.0,4.6])if(top(a)>y&&top(c)>y)plain(b,x0+.008,y,(a+c)/2,.022,.12,c-a-.1,shade(TAN2,.8));
  plain(b,x1-.09,y0+.02,(a+c)/2,.12,.07,c-a-.02,RUB);for(const z of[a+.35,c-.35])plain(b,x1-.02,y0+.28,z,.05,.26,.34,DARK);
  if(wicket){b.at(x1-.035,S+.10,(a+c)/2,0,PI/2,0);K.door(b,TAN,TAN2,{lamp:false,w:.9,h:2.0});b.pop()}
}

// far side of the strip: fuel, carts, generator, signs. Wings pass over the part next to the strip, so it stays low there
function stores(b){
  // fuel point: double-walled tank on a skid in a drip tray, pump, meter, hose reel
  const x=0,z=0;b.at(-5.2,0,17.75,0,PI,0);b.box(x,S+.07,z,3.9,.12,2.7,.02,CONCRETE_DARK);for(const s of[-1,1]){b.box(x+s*1.9,S+.20,z,.10,.22,2.7,.015,TAN2);b.box(x,S+.20,z+s*1.32,3.9,.22,.10,.015,TAN2)}
  for(const s of[-1,1])b.box(x+s*1.05,S+.42,z-.15,.30,.42,1.6,.03,TAN2);b.at(x,S+1.35,z-.15);b.lathe([[-1.62,0],[-1.62,.45],[-1.52,.70],[-1.38,.84],[1.38,.84],[1.52,.70],[1.62,.45],[1.62,0]],28,TAN);for(const u of[-1.05,0,1.05])b.cyl(u-.05,u+.05,.865,TAN2,28,.01);b.post(-.4,.80,0,.26,.14,TAN2,16,.02);b.post(.55,.80,0,.05,.42,DARK,8);b.post(.55,1.18,0,.09,.08,DARK,10,.02);b.box(0,.86,.28,2.4,.02,.34,.004,DARK);b.pop();
  onWall(b,'front',x+1.62,0,z+.75,b=>K.ladder(b,S+.1,S+2.1,TAN2,{w:.36}));
  b.box(x+.9,S+.60,z+1.02,.75,.85,.42,.03,TAN2);onWall(b,'right',x+.9,S+.80,z+1.23,b=>{b.at(-.14,.05,0,0,-PI/2,0).cyl(0,.05,.10,WHT,12,.01).pop();b.at(.16,.05,0,0,-PI/2,0).cyl(0,.05,.07,WHT,12,.01).pop();b.box(0,-.25,.01,.5,.2,.02,.004,DARK)});
  b.at(x-.55,S+.72,z+1.0,0,0,0);b.at(0,0,0,0,PI/2,0);b.cyl(-.24,-.21,.44,TAN2,20,.008);b.cyl(.21,.24,.44,TAN2,20,.008);for(let i=0;i<5;i++)K.torus(b,-.16+i*.08,0,0,.30,.040,RUB,0,PI/2,0,14);b.pop();b.pop();b.tube([[x-.55,S+.42,z+1.1],[x-.7,S+.05,z+1.7],[x-.2,S+.04,z+2.1],[x+.5,S+.04,z+1.9],[x+.9,S+.05,z+2.3]],.034,RUB,6,18);
  for(const s of[-1,1])b.post(x+1.45,S+.3,z+.95+(s>0?.16:0),.075,.55,shade(RED,1.4),10,.03);for(const X of[-2.3,2.35]){b.at(X,S-.03,1.4);K.bollard(b,YELLOW);b.pop()}b.pop();
  b.at(-11.0,S,17.6);K.generator(b,TAN,TAN2);b.pop();b.at(-5.2,S,19.35);K.basketWall(b,3,{seed:6});b.pop();
  for(const[X,Z,w,h,d,m,y,r]of[[-1.6,18.9,1.1,.6,.7,OLV,0,.1],[-1.6,18.9,.9,.4,.55,CAN2,.6,-.05],[-.2,19.1,1.1,.6,.7,OLV,0,-.08],[-13.4,18.9,1.0,.5,.7,TAN2,0,.05],[16.2,18.8,1.4,.7,.8,OLV,0,.04],[17.8,18.9,1.0,.9,.8,CAN2,0,-.06]]){b.at(X,S+y,Z,0,r,0);A.box3(b,w,h,d,m);b.pop()}
  for(const X of[10.4,11.1,11.8])A.drum(b,X,S,18.9,X>11.5?OLV:TAN2);
  for(const[X,Z]of[[-2.6,15.3],[1.2,15.4],[9.6,15.4],[21.4,14.6]]){b.box(X,S+.03,Z,.36,.03,.36,.006,ORANGE);b.at(X,S+.04,Z,0,0,PI/2).lathe([[0,.13],[.20,.095],[.34,.07],[.52,.035],[.52,0]],12,ORANGE,[ORANGE,CLOTH,ORANGE,ORANGE]).pop()}
  // sign boards beside the strip, windsock
  for(const X of[-1.0,14.2]){for(const s of[-.6,.6])b.bar([X+s,S,14.6],[X+s,S+.5,14.6],.03,STEEL,5);b.box(X,S+.5,14.6,1.7,.5,.10,.02,DARK);plain(b,X,S+.5,14.545,1.55,.36,.012,YELLOW)}
  b.at(20.6,S,18.9);K.stripWindsock(b,5.2,TAN2,[ORANGE,CLOTH]);b.pop();
}

export function build(){
  const mat=vehicleMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()},group=(name,z=0,parent=root)=>{const g=new THREE.Group();g.name=name;g.position.z=z;parent.add(g);return g},mark=(name,x,y,z,parent)=>{const o=new THREE.Object3D();o.name=name;o.position.set(x,y,z);parent.add(o);return o};
  const copies=(parent,name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;parent.add(m)});
  // the part that is always there. Large shapes first, then fittings, so a lighter version can leave the later meshes out
  const base=group('base'),moving=[],stands=[];for(const[n,f]of[['field',field],['tower',tower],['stores',b=>{deflector(b);stores(b)}]])base.add(mk(shape(f),n));
  copies(base,'edge_light',shape(b=>K.stripLight(b,LAMP,shade(YELLOW,.9))),[R0-.0,R1+.18].flatMap(z=>[-19.2,-11.9,-7.5,2.8,8.3,19.3].map(x=>[x,S,z<5?z-.62:z])));
  copies(base,'missile_cart',shape(b=>K.missileCart(b,TAN,TAN2,MISSILE,NOSE)),[[3.6,S,17.2,.08],[7.6,S,17.0,-.05]]);
  // markings share one flat shape, stretched to size. Painted flat on the ground, d is the way its top points along x
  const text=(t,ink)=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.98}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54)};let flatShape;
  const sign=(t,w,h,seed,ink,px=256)=>{const m=decal(text(t,ink),w,h,px,seed);m.geometry.dispose();m.geometry=flatShape||(flatShape=new THREE.PlaneGeometry(1,1));m.scale.set(w,h,1);return m},
    lay=(m,x,y,z,d,parent)=>{m.position.set(x,y,z);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,d),new THREE.Vector3(d,0,0),new THREE.Vector3(0,1,0)));parent.add(m)};
  for(const[t,x,d,seed]of[['13',-14.6,1,3],['31',9.8,-1,5]])lay(sign(t,3.2,2.9,seed,'#b9b4a6'),x,S+.0355,RZ,d,base);
  // four hangars that share their shapes
  const G={ground:shape(plot),shelter:shape(shelter),inside:shape(inside),lamp:shape(b=>K.floodlight(b,5.2,TAN2)),end:shape(end)},doors={};for(const s of[1,-1])doors[s]=[shape(b=>leaf(b,s*DW,s*(DW/2+.01),s<0)),shape(b=>leaf(b,s*(DW/2-.01),s*.012,false))];
  for(let k=1;k<=4;k++){const h=group('hangar_'+k,hangarZ(k));h.add(mk(G.ground,`ground_${k}`),mk(G.shelter,`shelter_${k}`),mk(G.inside,`inside_${k}`),mk(shape(extras(k)),`extras_${k}`));copies(h,`lamp_post_${k}`,G.lamp,[[-3.0,S,-8.2,.5]]);
    // folding doors: two leaves each side. The outer one swings forward on the jamb, the inner one folds back against it
    for(const s of[1,-1]){const n=`door_${k}_${s>0?'right':'left'}`,h1=[HF+.05+DT,0,s*DW],h2=[HF+.05,0,s*DW/2],P=K.hinged(h,mk(doors[s][0],''),n+'_outer',h1),Q=K.hinged(P,mk(doors[s][1],''),n+'_inner',h2,h1);
      if(s>0){const m=sign(String(k),1.05,1.45,20+k,'#2f2a22');m.position.set(HF+.05+DT-.0145-h1[0],2.72,DW*.75-h1[2]);m.rotation.y=PI/2;P.add(m)}
      moving.push({node:P,name:P.name,axis:[0,1,0],limits:s>0?[-90,0]:[0,90],moves:{doors:[[0,0],[1,-90*s]]}},{node:Q,name:Q.name,axis:[0,1,0],limits:s>0?[0,180]:[-180,0],moves:{doors:[[0,0],[1,180*s]]}})}
    lay(sign(String(k),2.6,2.9,10+k,'#b98a35'),4.6,S+.0145,-4.6,-1,h);
    stands.push({node:mark('stand_'+k,FIGHTER.mid,S,0,h),from:STATES[k-1],until:k===4?STATES[4]:null,size:'fighter'});
    const e=mk(G.end,'end_'+k);e.position.z=leftEdge(k);root.add(e)}
  // the hall for the giants
  const big=group('big_hall',HALL.z);big.add(mk(shape(b=>{A.hallGround(b);A.hall(b)}),'hall'),mk(shape(A.hallInside),'hall_inside'));moving.push(...A.hallDoors(big,shape(A.hallLeaf),mk,THREE.Group));copies(big,'hall_lamp_post',G.lamp,[[34.6,S,-28.6,PI-.5],[34.6,S,28.6,PI+.5]]);
  const name=sign('HANGAR 4',14.6,2.0,31,'#2f2a22',1024);name.position.set(HALL.front+.082,16.9,0);name.rotation.y=PI/2;big.add(name);
  stands.push({node:mark('stand_big',HALL.mid,S,0,big),from:STATES[4],until:null,size:'giant'});
  // small search radar on the tower
  const spin=new THREE.Group();spin.name='radar';spin.position.set(TX+.35,0,TZ-.35);spin.rotation.y=.4;spin.add(mk(shape(b=>{const y=10.42;b.post(0,y-.03,0,.12,.14,TAN2,18,.01);b.box(-.05,y+.24,0,.34,.28,.42,.03,TAN);K.surface(b,(u,v)=>[.30-.25*(v-.5)**2-.28*(u-.5)**2,y+.16+v*.52,(.5-u)*2.3],10,5,TAN);K.surface(b,(u,v)=>[.26-.25*(v-.5)**2-.28*(u-.5)**2,y+.16+v*.52,(u-.5)*2.3],10,5,TAN2);for(const v of[0,1])b.tube([...Array(9).keys()].map(i=>[.28-.0625-.28*(i/8-.5)**2,y+.16+v*.52,(.5-i/8)*2.3]),.018,TAN2,5,14);b.bar([0,y+.2,0],[.75,y+.34,0],.02,TAN2,6);b.box(.76,y+.38,0,.09,.09,.30,.012,DARK)}),'radar_mesh'));base.add(spin);
  const states=Object.fromEntries(STATES.map((name,i)=>[name,[...[2,3,4].filter(k=>i===4?k===4:k>i+1).map(k=>'hangar_'+k),...(i<4?['big_hall']:[]),...[1,2,3,4].filter(k=>k!==i+1).map(k=>'end_'+k)]]));
  const spawn=mark('spawn',-10.5,0,RZ,root),unit={root,spawn,moving,stands,states,radars:[{node:spin,name:'radar',axis:'y',speed:1.1}]};showState(unit,STATES[0]);return unit}
