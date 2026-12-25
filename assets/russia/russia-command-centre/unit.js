// Russian Command Centre: the building each player starts with. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at protected command posts: a sloped cast concrete bunker with earth heaped
// against it, a deep portal with two steel blast doors, an eight-sided observation post with slits, a slow-turning aerial array of two
// rows of eight, a box-body shelter on stands, a corrugated generator shed, diamond-pattern concrete fencing and tank teeth.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,on,CONCRETE as CAST_SHEET,FELT,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'russia-command-centre',name:'Command Centre',faction:'russia',kind:'building',
  size:{hull:20.1,width:17.2},  // our own design size: the concrete slab with the earth bank on it
  contact:[10.1,8.7],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:26,look:4.3,soft:2.2},
  sources:['https://en.wikipedia.org/wiki/Bunker','https://patenton.ru/patent/RU2721552C1/en','https://patenton.ru/patent/RU2676342C1/en','https://grokipedia.com/page/P-18_radar','https://www.ausairpower.net/APA-Rus-Low-Band-Radars.html'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real building. No source gives sizes for a protected command post, so its sizes are our own estimate, drawn round doors, steps and railings of human size',
    'The turning aerial has two rows of eight, like the real P-18, but it is smaller and simpler',
    'Only the entrance hall behind the blast doors has an inside. The other rooms are closed, with dark glass',
    'The doors for people do not move',
    'Lamps are pale surfaces. They do not give off light',
    'The flag and the netting do not move in the wind',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),PAN=PAINT.russia.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const {shade,mix,onWall,EARTH}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),{PI,cos,sin,min,max,abs}=Math;
const SACK=on(CAN2,CANVAS),CAST=on(mix(GRN,CONCRETE,.13,{r:.92,p:.26}),CAST_SHEET),CAP=on(mix(GRN2,CONCRETE_DARK,.12,{r:.92,p:.4}),CAST_SHEET),SOIL=shade(EARTH,1.15),ROOF=on(mix(GRN,EARTH,.12,{r:.92,p:.4}),FELT);

// ---------- the main sizes
const S=.16,RF=5.0;                                  // top of the slab, roof of the bunker
const B0=[-7.4,3.6,-6.4,3.6],B1=[-6.6,2.8,-5.6,2.8];  // bunker outline at the bottom and the top: back, front, left, right
const DZ=-1.4,DW=4.2,DH=3.62,PX=4.6;                  // portal: middle, width, height of the opening, front face
const HALL=[-1.9,DZ-2.55,DZ+2.55,4.0];                // entrance hall: back wall, left wall, right wall, ceiling
const HX=PX+.30,HZ=DW/2+.16;                          // door hinges
const T0=[-6.1,-2.5,-4.9,2.1],T1=[-5.8,-2.8,-4.6,1.8],TT=7.35; // upper room
const CX=.15,CZ=-3.0,CT=7.25;                         // observation post
const tilt=Math.atan((B0[3]-B1[3])/(RF-S));
const AER=shade(GRN,1.5);                             // bare, sun-bleached paint on the aerial
const rect=([a,c,d,e])=>[[a,d],[c,d],[c,e],[a,e]];
// f draws on a sloped bunker wall: u along it, height measured up the slope
const slope=(b,face,u,f)=>{const[p,r,x,z]={right:[-tilt,0,u,B0[3]],front:[-tilt,PI/2,B0[1],u],left:[-tilt,PI,u,B0[2]],back:[-tilt,-PI/2,B0[0],u]}[face];b.at(x,S,z,p,r,0);f(b);b.pop()};

function slab(b){
  b.prism([[-10.05,-.7],[10.05,-.7],[10.05,.02],[9.45,S],[-10.05,S]].map(([x,y])=>[x-1,y]),-8.6,8.6,.03,CONCRETE);
  // precast road plates in front, each with lifting loops
  for(let i=0;i<2;i++)for(let j=0;j<6;j++){const x=5.40+i*1.99,z=-7.0+j*2.83;b.box(x,S+.012,z,1.97,.03,2.80,.012,shade(CONCRETE,.90+((i*3+j*5)%7)*.03));for(const s of[-1,1])b.box(x+s*.7,S+.028,z+s*1.1,.16,.006,.09,.002,DARK)}
  for(const x of[-8.2,-3,1.6])b.box(x,S+.001,6.0,.03,.006,5,.001,CONCRETE_DARK);
}

function bunker(b){
  const[x0,z0,z1,h]=HALL,L=4,t=.0;
  // four cast pieces round the hall, then the roof over it
  const xb=x0-.05,za=z0-.05,zb=z1+.05;
  K.cast(b,[[B0[0],B0[2]],[xb,B0[2]],[xb,B0[3]],[B0[0],B0[3]]],[[B1[0],B1[2]],[xb,B1[2]],[xb,B1[3]],[B1[0],B1[3]]],S-.02,RF,L,CAST);
  K.cast(b,[[xb,B0[2]],[B0[1],B0[2]],[B0[1],za],[xb,za]],[[xb,B1[2]],[B1[1],B1[2]],[B1[1],za],[xb,za]],S-.02,RF,L,CAST);
  K.cast(b,[[xb,zb],[B0[1],zb],[B0[1],B0[3]],[xb,B0[3]]],[[xb,zb],[B1[1],zb],[B1[1],B1[3]],[xb,B1[3]]],S-.02,RF,L,CAST);
  b.box((xb+2.8)/2,(h+RF)/2+.02,DZ,2.8-xb,RF-h-.04,z1-z0+.2,.02,CAST);
  // roof slab with a chamfered lip
  const r=(g,y)=>[[B1[0]-g,y,B1[2]-g],[B1[1]+g,y,B1[2]-g],[B1[1]+g,y,B1[3]+g],[B1[0]-g,y,B1[3]+g]];b.loft(r(.10,RF-.30),r(.34,RF-.12),.02,CAP);b.loft(r(.34,RF-.121),r(.34,RF+.10),.03,CAP);b.loft(r(.16,RF+.09),r(.16,RF+.115),.004,ROOF);
  // portal: thick jambs and lintel standing clear of the sloped front
  for(const s of[-1,1]){const a=DZ+s*DW/2,c=DZ+s*(DW/2+1.0);b.prism([[1.6,S-.02],[PX,S-.02],[PX,4.35],[PX-.55,4.95],[1.6,4.95]],min(a,c),max(a,c),.04,CAST);
    b.prism([[PX-.02,S-.02],[PX+.85,S-.02],[PX+.02,2.4]],s>0?c-.40:c,s>0?c:c+.40,.03,CAST);
    for(let i=0;i<5;i++)b.at(PX+.005,S+.35+i*.42,DZ+s*(DW/2+.36),0,0,0).box(0,0,0,.02,.20,.26,.003,i%2?WHT:DARK).pop()}
  b.prism([[1.6,DH],[PX,DH],[PX,4.35],[PX-.55,4.95],[1.6,4.95]],DZ-DW/2-.01,DZ+DW/2+.01,.04,CAST);
  b.prism([[PX-.05,4.02],[PX+.60,3.96],[PX+.60,4.08],[PX-.05,4.24]],DZ-DW/2-1.0,DZ+DW/2+1.0,.03,CAP); // rain hood
  for(const z of[-2.4,0,2.4])b.prism([[PX-.02,3.70],[PX+.42,3.98],[PX-.02,4.03]],DZ+z-.06,DZ+z+.06,.01,CAP);
  // steel frame and seal the doors close on
  for(const s of[-1,1]){b.box(PX+.03,(S+DH)/2,DZ+s*(DW/2+.02),.10,DH-S,.16,.012,GRN2);for(const y of[.75,1.95,3.15])b.box(PX+.09,y,DZ+s*(HZ+.12),.30,.30,.20,.02,GRN2)}b.box(PX+.03,DH+.02,DZ,.10,.16,DW+.2,.012,GRN2);b.box(PX-.5,S+.01,DZ,1.6,.03,DW,.006,STEEL);
  // porch with a steel door for people, right of the portal
  b.prism([[2.0,S-.02],[4.0,S-.02],[4.0,2.62],[3.7,2.86],[2.0,2.86]],2.02,3.42,.04,CAST);onWall(b,'front',4.0,S,2.72,b=>K.door(b,GRN,GRN2,{w:.9,slit:false}));b.box(4.35,S+.05,2.72,.7,.10,1.2,.012,DARK);
  for(let i=0;i<4;i++){const a=i*PI/2;b.bar([4.10,1.65,2.72],[4.10,1.65+sin(a)*.13,2.72+cos(a)*.13],.012,STEEL,5)}K.torus(b,4.10,1.65,2.72,.13,.014,STEEL,0,PI/2,0,18);
  // cable boxes, pipes and lamps on the front
  onWall(b,'front',PX+.01,0,0,b=>{b.box(-DZ-DW/2-.62,1.9,.08,.42,.60,.16,.016,GRN2);b.box(-DZ-DW/2-.62,1.9,.165,.32,.48,.012,.006,GRN);K.line(b,[[-DZ-DW/2-.62,2.2,.07],[-DZ-DW/2-.62,3.9,.07]],.025,STEEL)});
  for(const s of[-1,1])onWall(b,'front',PX+.01,3.55,DZ+s*(DW/2+.62),b=>K.bulkhead(b));
  // sloped walls: shutter tie holes, embrasures, vents
  for(const y of[.62,1.8,3.0,4.2]){for(let u=-6;u<2.9;u+=1.2)slope(b,'right',u,b=>K.heads(b,[[0,y,-.004]],shade(CAST,.5),.028,.008));for(const u of[2.1,3.0])slope(b,'front',u,b=>y>2.9&&K.heads(b,[[0,y,-.004]],shade(CAST,.5),.028,.008))}
  slope(b,'right',2.2,b=>{b.at(0,1.75,0);K.embrasure(b,.9,.26,CAP,GRN2);b.pop()});slope(b,'front',-5.35,b=>{b.at(0,2.35,0);K.embrasure(b,.9,.26,CAP,GRN2);b.pop()});
}

// entrance hall: green to shoulder height, limewash above, darker further in where little daylight reaches
function hall(b){
  const[x0,z0,z1,h]=HALL,x1=PX-.02,n=5,step=(x1-x0)/n,D=(m,q=.6)=>shade(m,q);
  for(let i=0;i<n;i++){const x=x0+(i+.5)*step,q=.40+.13*i,wide=i>3?DW:z1-z0,zl=DZ-wide/2,zr=DZ+wide/2;b.box(x,S+.004,DZ,step-.004,.014,wide,.002,shade(CONCRETE,q*.75));if(i<4)b.box(x,h,DZ,step,.05,wide,.004,shade(CONCRETE,q*.8));
    if(i<4)for(const[z,s]of[[zl,1],[zr,-1]]){b.box(x,(S+1.5)/2,z,step-.002,1.5-S,.05,.002,shade(GRN,q*1.25));b.box(x,(1.55+h)/2,z,step-.002,h-1.55,.05,.002,shade(CONCRETE,q*1.05));b.box(x,1.53,z+s*.004,step,.05,.05,.002,shade(RED,q*1.2))}
    if(i<4)b.box(x-step/2+.06,h-.16,DZ,.22,.28,wide,.014,shade(CONCRETE,q*.75))}
  for(const s of[-1,1])b.box(x0+4*step+.02,(S+h)/2,DZ+s*(DW/2+.24),.05,h-S,.60,.003,shade(CONCRETE,.7));b.box(x0+4*step+.02,(DH+h)/2,DZ,.05,h-DH,z1-z0,.003,shade(CONCRETE,.6));
  b.box(x0,(S+1.5)/2,DZ,.06,1.5-S,z1-z0,.004,shade(GRN,.52));b.box(x0,(1.55+h)/2,DZ,.06,h-1.55,z1-z0,.004,shade(CONCRETE,.46));
  // second door at the back, round-cornered, with its wheel. A bunker always has two
  b.box(x0+.10,S+1.22,DZ-.5,.14,2.42,1.60,.05,D(CONCRETE));b.box(x0+.20,S+1.20,DZ-.5,.12,2.08,1.24,.05,D(GRN2,.8));b.box(x0+.27,S+1.20,DZ-.5,.05,1.80,.96,.03,D(GRN,.8));K.torus(b,x0+.42,S+1.25,DZ-.5,.21,.020,STEEL,0,PI/2,0,22);b.at(x0+.28,S+1.25,DZ-.5).cyl(0,.15,.035,STEEL,10).pop();for(let i=0;i<4;i++){const a=i*PI/4;b.bar([x0+.42,S+1.25+sin(a)*.2,DZ-.5+cos(a)*.2],[x0+.42,S+1.25-sin(a)*.2,DZ-.5-cos(a)*.2],.011,STEEL,5)}
  for(const y of[.55,1.85])for(const s of[-1,1])b.box(x0+.28,S+y,DZ-.5+s*.60,.08,.10,.22,.012,STEEL);b.box(x0+.10,2.95,DZ-.5,.10,.16,.55,.012,RED);b.box(x0+.155,2.95,DZ-.5,.012,.11,.48,.004,shade(WHT,.8));
  // red fire board with its tools, sand box below, extinguishers
  onWall(b,'front',x0+.05,2.05,.55,b=>{b.box(0,0,.02,.95,1.15,.035,.006,RED);b.bar([-.25,-.45,.06],[-.25,.35,.06],.015,CANV,6);b.box(-.25,-.38,.06,.20,.26,.012,.004,STEEL);b.bar([.05,-.45,.06],[.05,.45,.06],.014,CANV,6);b.box(.10,.36,.06,.20,.09,.02,.004,STEEL);for(const x of[.30])b.at(x,-.15,.13).lathe([[0,0],[0,0]],6,RED).pop();b.at(.32,.05,.12,0,0,-PI/2).lathe([[-.02,.145],[0,.15],[.28,.05],[.30,0]],16,RED).pop()});
  b.box(x0+.35,S+.32,.55,.50,.62,.85,.02,RED);for(const z of[.98])b.post(x0+.30,S,z+.02,.075,.52,RED,14,.03);
  // stores: racks down both sides, cable drum, ammunition boxes, coats of dust
  onWall(b,'right',.55,S,z0+.04,b=>K.shelves(b,2.6,2.1,4,[D(OLV),D(GRN2,.9),D(CAN2,.6)],{seed:21}));onWall(b,'left',1.35,S,z1-.04,b=>K.shelves(b,2.0,2.1,4,[D(OLV),D(GRN,.8),D(CAN2,.55)],{seed:33,d:.5}));
  for(const[x,y,z,r]of[[2.35,0,z0+.40,.05],[2.38,.32,z0+.42,-.04],[2.30,.64,z0+.38,.02]]){b.at(x,S+y,z,0,r,0);K.crate(b,.85,.32,.42,D(OLV,.85));b.pop()}
  for(let i=0;i<2;i++){b.at(2.95,S,z1-.25-i*.2);K.jerryCan(b,D(OLV,.8));b.pop()}K.barrel(b,2.45,S,z1-.38,D(GRN,.9));
  // pipes, cable tray, lamps and a fan duct under the ceiling
  for(const[z,r,m]of[[z0+.20,.07,D(GRN,.8)],[z0+.40,.05,D(RED,1)],[z1-.18,.045,D(STEEL,.9)],[z1-.32,.045,D(STEEL,.9)]]){K.line(b,[[x0,h-.42,z],[2.9,h-.42,z]],r,m,10);for(const x of[-1,.6,2.2])b.box(x,h-.36,z,.05,.18,r*2.6,.004,DARK)}
  b.box(.6,h-.40,DZ+.9,4.2,.30,.44,.015,D(STEEL,1));for(const x of[-.8,.6,2])b.box(x,h-.40,DZ+.9,.05,.34,.48,.006,DARK);for(const x of[-.6,1.4]){b.at(x,h-.30,DZ-.6);K.striplight(b,1.3);b.pop()}
  onWall(b,'left',2.3,1.75,z1-.03,b=>{b.box(0,0,.06,.5,.7,.12,.01,D(GRN2,.9));for(let i=0;i<6;i++)b.box(-.14+(i%3)*.14,.18-(i>2)*.2,.125,.07,.10,.02,.004,i===1?RED:DARK);K.line(b,[[0,.35,.05],[0,1.8,.05]],.02,DARK)});
}

function upper(b){
  // plain room at the back that carries the aerial
  K.cast(b,rect(T0),rect(T1),RF+.08,TT,2,CAST);const q=(g,y)=>rect([T1[0]-g,T1[1]+g,T1[2]-g,T1[3]+g]).map(([x,z])=>[x,y,z]);b.loft(q(.22,TT-.02),q(.22,TT+.20),.03,CAP);b.loft(q(.08,TT+.19),q(.08,TT+.212),.004,ROOF);
  const m=(T0[1]+T1[1])/2,yy=6.35;for(const z of[-2.9,-.9])onWall(b,'front',m+.0,yy,z,b=>K.embrasure(b,1.0,.26,CAP,GRN2));onWall(b,'front',m-.02,RF+.1,1.05,b=>K.door(b,GRN,GRN2,{w:.85,h:1.95,slit:false}));
  onWall(b,'right',-4.3,yy,(T0[3]+T1[3])/2,b=>K.embrasure(b,1.2,.26,CAP,GRN2));onWall(b,'back',(T0[0]+T1[0])/2,yy-.1,-1.4,b=>K.louvre(b,1.3,.6,DARK,GRN2));onWall(b,'back',(T0[0]+T1[0])/2,yy,-3.7,b=>K.embrasure(b,.9,.26,CAP,GRN2));onWall(b,'left',-4.3,yy,(T0[2]+T1[2])/2,b=>K.embrasure(b,1.2,.26,CAP,GRN2));
  // eight-sided observation post
  const o=(r,y)=>[...Array(8).keys()].map(i=>{const a=(i+.5)*PI/4;return[CX+cos(a)*r,y,CZ+sin(a)*r]});b.loft(o(2.42,RF+.08),o(2.20,6.10),.03,CAST);b.loft(o(1.92,6.08),o(1.92,6.62),.01,GLASS);b.loft(o(2.22,6.60),o(2.12,CT-.28),.03,CAST);b.loft(o(2.42,CT-.30),o(2.42,CT-.10),.03,CAP);b.loft(o(2.42,CT-.101),o(1.7,CT+.16),.03,CAP);
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4;b.at(CX+cos(a)*2.02,6.35,CZ+sin(a)*2.02,0,-a,0).box(0,0,0,.34,.54,.30,.02,CAST).pop();const c=i*PI/4;b.at(CX,0,CZ,0,-c,0);b.box(2.08,6.12,0,.30,.05,1.45,.012,GRN2);b.box(1.99,6.35,0,.05,.50,.05,.006,GRN2);b.at(2.22,6.66,0,0,0,-.35).box(.12,0,0,.34,.035,1.42,.008,GRN2).pop();b.pop()}
  b.post(CX,CT+.12,CZ,.44,.12,GRN2,28,.02);b.post(CX,CT+.22,CZ,.38,.07,GRN,28,.02);b.tube([[CX-.1,CT+.28,CZ-.12],[CX-.1,CT+.35,CZ-.12],[CX-.1,CT+.35,CZ+.12],[CX-.1,CT+.28,CZ+.12]],.012,STEEL,5);
  for(const[a,h]of[[.4,.62],[-.7,.5]]){const x=CX+cos(a)*1.25,z=CZ+sin(a)*1.25;b.post(x,CT+.10,z,.11,h,GRN2,16,.01);b.at(x,CT+.10+h,z,0,-a,0).box(.02,.10,0,.24,.26,.30,.03,GRN).box(.142,.12,0,.012,.13,.20,.004,GLASS).pop()} // periscopes
}

function roofs(b){
  const y=RF+.115,e=B1[3]+.02;
  // cast steps up the right side, with a railing on the open edge
  const n=27,run=.27,r=(RF+.10-S)/n,X=3.3;for(let i=0;i<n;i++)b.box(X-(i+.5)*run,(S+S+(i+1)*r)/2+(i>6?(i-6)*r*.0:0),4.22,run+.004,(i+1)*r,1.10,.008,i%2?CONCRETE:shade(CONCRETE,.95));
  const xe=X-n*run;b.box(xe-.62,(S+RF+.10)/2,4.0,1.24,RF+.10-S,1.54,.025,CAST);K.cast(b,[[xe-.0,3.55],[X-.6,3.55],[X-.6,3.70],[xe,3.70]],[[xe-.0,2.95],[xe+.5,2.95],[xe+.5,3.70],[xe,3.70]],S,RF-.05,1,CAST);
  for(const q of[1.1,.58])b.bar([X-.1,S+r+q,4.70],[xe,RF+.10+q,4.70],q>1?.022:.015,GRN2,7);for(let i=0;i<=n;i+=4){const x=X-.1-i*run*(n*run-.1)/(n*run);b.bar([x,S+(i+.6)*r,4.70],[x,S+(i+1.3)*r+1.1,4.70],.021,GRN2,7)}
  K.railing(b,[[xe-.02,y,4.70],[xe-1.2,y,4.70],[xe-1.2,y,e]],GRN2,{kick:false});K.railing(b,[[xe+.1,y,e],[B1[1]+.05,y,e],[B1[1]+.05,y,B1[2]-.05],[-2,y,B1[2]-.05]],GRN2,{kick:false});K.railing(b,[[xe-1.2,y,e],[B1[0]-.05,y,e]],GRN2,{kick:false});
  // vents with blast caps, intake pipes, hatch, sandbags round the terrace edge
  for(const[x,z,h,k]of[[-.6,1.4,.9,1],[-1.6,-.1,.75,.7]]){b.post(x,RF+.1,z,.20*k,h,GRN2,18,.01);b.post(x,RF+.1+h,z,.36*k,.10,GRN2,22,.03);b.post(x,RF+.2+h,z,.30*k,.09,GRN,22,.04);for(let i=0;i<4;i++){const a=i*PI/2;b.bar([x+cos(a)*.30*k,RF+.1+h,z+sin(a)*.30*k],[x+cos(a)*.20*k,RF+h-.12,z+sin(a)*.20*k],.012,STEEL,4)}}
  K.sandbags(b,[[2.55,-.4],[2.55,2.55],[-.3,2.55]],3,{y,seed:12,mat:shade(SACK,1.1)});b.box(.4,RF+.17,.2,1.0,.12,1.0,.02,GRN2);b.box(.4,RF+.25,.2,.8,.06,.8,.015,GRN);
  // pair of dishes on one stand, for the long-range link
  b.at(1.35,y,1.45,0,.12,0);b.box(0,.03,0,1.1,.06,1.3,.012,GRN2);for(const s of[-1,1])b.bar([-.35,.05,s*.5],[0,1.25,0],.035,GRN2,7);b.bar([.42,.05,0],[0,1.25,0],.035,GRN2,7);b.post(0,.05,0,.08,1.45,GRN2,14);b.box(-.05,1.55,0,.20,.20,1.5,.02,GRN2);b.box(-.35,1.55,0,.42,.40,.5,.03,GRN);
  for(const s of[-1,1]){b.at(.28,1.62,s*.80,0,0,.10);K.dish(b,.76,AER,GRN2);b.pop()}b.pop();
  // aerial pedestal: four legs, a drive housing and its cables
  const mx=-4.3,mz=-1.4,m0=TT+.2,m1=10.4;b.post(mx,m0,mz,.85,.10,CAP,30,.02);for(let i=0;i<4;i++){const a=(i+.5)*PI/2,p=(t,g=0)=>[mx+cos(a+g)*(.85-.55*t),m0+.05+(m1-m0)*t,mz+sin(a+g)*(.85-.55*t)];b.bar(p(0),p(1),.055,GRN2,8);for(const[u,v]of[[0,.34],[.34,.67],[.67,1]]){b.bar(p(v),p(v,PI/2),.026,GRN2,5);b.bar(p(u),p(v,PI/2),.020,GRN2,5);b.bar(p(u,PI/2),p(v),.020,GRN2,5)}}
  b.post(mx,m1-.05,mz,.42,.12,GRN2,24,.02);b.post(mx,m1+.06,mz,.30,.42,GRN,22,.03);b.box(mx-.38,m1+.22,mz,.36,.30,.34,.03,GRN2);b.tube([[mx+.2,m1,mz+.2],[mx+.45,m1-1,mz+.45],[mx+.65,m0+.3,mz+.75],[mx+.9,m0+.05,mz+1.5]],.03,RUB,6,14);
  // whips and a ladder
  for(const[x,z,h]of[[T1[0]+.2,T1[3]-.2,4.6],[T1[0]+.2,T1[2]+.2,4.2]]){b.at(x,TT+.2,z);K.whip(b,h,-.05);b.pop()}b.at(CX-1.2,CT-.05,CZ-1.2);K.whip(b,3.4,.05);b.pop();
  onWall(b,'front',-2.62,0,1.65,b=>K.ladder(b,RF+.15,TT+1.1,GRN2,{w:.38}));
  // panel aerials on a pole at the corner
  b.at(1.9,RF+.1,-5.0);b.post(0,0,0,.06,4.4,GRN2,12);b.box(0,.02,0,.42,.04,.42,.006,GRN2);for(const[a,yy]of[[-.3,3.9],[1.6,3.6],[-2.2,3.3]])b.at(0,yy,0,0,a,0).box(.14,0,0,.10,1.05,.34,.03,shade(WHT,.55,{r:.7})).box(.06,0,0,.08,.10,.10,.01,DARK).pop();b.pop();
}

// earth heaped against the left side and the back: across the bank v, along it u
const INNER=[[2.6,-6.05],[-6.7,-6.05],[-7.0,-5.75],[-7.0,2.9]],OUTER=[[2.6,-8.5],[-7.6,-8.5],[-10.8,-6.4],[-10.8,2.9]],AT=[0,.48,.60,1];
function bank(u,v){let i=0;while(i<2&&u>AT[i+1])i++;const t=(u-AT[i])/(AT[i+1]-AT[i]),p=P=>[P[i][0]+(P[i+1][0]-P[i][0])*t,P[i][1]+(P[i+1][1]-P[i][1])*t],a=p(INNER),c=p(OUTER),k=v*v*(3-2*v),n=.10*sin(u*41+v*5)+.07*sin(u*87+v*13)+.05*sin(v*31+u*60);
  return[a[0]+(c[0]-a[0])*v,S-.06+3.55*(1-k*.72-v*.28)+n*sin(PI*min(1,v*1.02)),a[1]+(c[1]-a[1])*v]}
function berm(b){
  K.surface(b,(u,v)=>bank(1-u,v),64,14,SOIL);K.turf(b,(u,v)=>bank(u,.03+v*.95),6500,[shade(CANV,2.0),shade(CANV,1.6),shade(CANV,1.2),shade(OLV,1.3)],5);
  // retaining walls at both ends of the bank
  const pr=[[0,S-.3],[2.75,S-.3],[2.75,.75],[1.9,1.5],[.9,3.2],[.2,4.0],[0,4.0]];b.at(2.6,0,-5.85,0,PI/2,0).prism(pr,-.02,.34,.03,CAST).pop();b.at(-6.95,0,2.9,0,PI,0).prism([...pr.map(([x,y])=>[x*1.38,y])],-.34,.02,.03,CAST).pop();
  // sandbags along the crest and vent pipes out of the earth
  K.sandbags(b,[[2.2,-6.2],[-4.5,-6.2]],2,{y:S+3.32,seed:40,mat:shade(SACK,1.1)});for(const[x,z,h]of[[-.8,-7.2,2.9],[-4.4,-7.2,2.9],[-8.8,-1.6,2.8]]){b.post(x,1.2,z,.10,h-1.2,GRN2,14,.01);for(let i=0;i<4;i++){const a=i*PI/2;b.bar([x+cos(a)*.08,h-.04,z+sin(a)*.08],[x+cos(a)*.17,h+.10,z+sin(a)*.17],.010,STEEL,4)}b.post(x,h+.08,z,.23,.07,GRN2,20,.02);b.post(x,h+.14,z,.17,.06,GRN2,20,.03)}
}

function yard(b){
  // box-body shelter on stands along the right side
  const x=-7.6,z=6.35,L=5.0,W=2.45,y0=1.0,H=2.05,g=u=>{const c=.26,w=W/2;return[[-w,y0],[w,y0],[w,y0+H-c],[w-c,y0+H],[-w+c,y0+H],[-w,y0+H-c]]};
  b.at(x+L/2,0,z,0,PI/2,0).prism(g(),-L,0,.05,GRN).pop();b.box(x,y0+.02,z,L+.04,.10,W+.04,.015,GRN2);b.box(x,y0+H-.27,z,L+.02,.05,W+.03,.010,GRN2);for(const s of[-1,1])b.box(x,y0-.08,z+s*.55,L,.14,.12,.012,DARK);
  for(const u of[-2.1,2.1])for(const s of[-1,1]){b.box(x+u,S+.02,z+s*1.05,.42,.06,.42,.012,shade(CANV,.6));b.post(x+u,S+.04,z+s*1.05,.055,y0-S,STEEL,10,.004);b.bar([x+u,S+.15,z+s*1.05],[x+u*.70,y0-.05,z+s*.55],.022,GRN2,6);b.bar([x+u,S+.2,z+s*1.0],[x+u,y0-.05,z-s*.3],.018,GRN2,6)}
  for(const f of['right','left'])for(const u of[-1.5,0,1.5])onWall(b,f,x+u,y0+1.15,z+(f==='right'?1:-1)*W/2,b=>{K.frame(b,-.32,.32,-.22,.22,GRN2,{w:.05,d:.04});b.box(0,0,.01,.64,.44,.02,.002,GLASS);b.at(0,.27,.04,-.5,0,0).box(0,0,.16,.70,.02,.34,.004,GRN).pop()});
  onWall(b,'front',x+L/2,y0+.08,z+.3,b=>{b.box(0,.86,.02,.72,1.62,.05,.02,GRN2);b.box(0,.86,.05,.62,1.50,.02,.01,GRN);b.bar([.25,.85,.10],[.25,1.05,.10],.012,STEEL,5);b.box(-.75,.95,.10,.45,.55,.20,.02,GRN2);for(let i=0;i<5;i++)b.box(-.75,.75+i*.1,.205,.36,.03,.01,.003,DARK)});
  b.at(x+L/2+1.05,S,z+.3,0,PI,0);K.stairs(b,5,GRN2,DARK,{rise:.176,run:.21,w:.8,rails:[1,-1]});b.pop();b.box(x-1.2,y0+H+.12,z,.7,.22,.8,.03,GRN2);b.post(x+1.2,y0+H-.01,z+.3,.12,.24,GRN2,14,.02);
  for(let i=0;i<3;i++)b.tube([[x+.4+i*.1,y0+1.5,z-W/2-.02],[x+.45+i*.1,y0+.7,z-W/2-.35],[x+.5+i*.1,S+.05,z-W/2-.5],[x+1.2+i*.1,S+.04,4.85]],.026,RUB,6,16);
  // log-periodic aerial on a tripod mast
  b.at(1.3,S,6.9);for(let i=0;i<3;i++){const a=i/3*2*PI+.5;b.bar([cos(a)*.95,.05,sin(a)*.95],[0,1.7,0],.032,GRN2,7);b.box(cos(a)*.95,.03,sin(a)*.95,.24,.05,.24,.01,DARK)}b.post(0,.3,0,.055,5.6,GRN2,12);b.post(0,1.55,0,.10,.30,DARK,12);
  b.at(0,5.95,0,0,-.35,.10);b.box(.2,0,0,3.3,.07,.05,.008,GRN2);for(let i=0;i<13;i++){const u=1.75-i*.255,l=.20*1.17**i;b.bar([u,.035,0],[u,.035,l*(i%2?1:-1)],.012,STEEL,5);b.bar([u,-.035,0],[u,-.035,-l*(i%2?1:-1)],.012,STEEL,5)}b.pop();for(let i=0;i<3;i++){const a=i/3*2*PI+1.4;b.bar([0,4.9,0],[cos(a)*1.45,.02,sin(a)*1.45],.006,STEEL,4)}b.pop();
  // guard nest, stores and fuel by the front corner
  K.sandbags(b,[[8.3,4.7],[8.3,7.6],[5.6,7.6]],7,{y:S,seed:17,mat:shade(SACK,1.15)});K.sandbags(b,[[5.6,4.5],[7.2,4.5]],7,{y:S,seed:18,mat:shade(SACK,1.15)});
  for(const[X,Z,w,h,d,m,y,r]of[[6.0,7.0,1.0,.4,.5,OLV,0,.04],[6.02,7.0,1.0,.4,.5,GRN2,.41,-.03],[7.3,7.05,.8,.45,.5,OLV,0,-.1],[3.6,6.2,1.1,.55,.7,GRN2,0,.2],[3.6,6.2,.9,.4,.55,OLV,.56,.1],[3.8,-7.0,1.2,.6,.7,OLV,0,.1],[5.1,-7.3,1.0,.5,.6,GRN2,0,-.1]]){b.at(X,S+y,Z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const[X,Z]of[[-.6,5.45],[.05,5.4],[-.25,6.0]])K.barrel(b,X,S,Z,GRN);
  // flag pole beside the portal
  b.post(7.3,S-.05,-6.9,.24,.32,CONCRETE,18,.03);b.post(7.3,S+.2,-6.9,.055,8.6,shade(WHT,.65,{r:.5}),14,.01);b.post(7.3,S+8.8,-6.9,.09,.12,MAT.brass,12,.05);
  b.at(7.25,S+7.0,-6.9,0,-.95,0);const F=[shade(RED,1.25,{r:.95}),shade(GLASS,2.6,{r:.95,m:0}),shade(WHT,.85,{r:.95})];K.flag(b,2.6,1.6,(u,v)=>F[Math.floor(v*3)],20,12);b.pop();
}

// one leaf of the blast door, drawn shut. s: 1 for the right leaf, -1 for the left
function leaf(s){const b=new Builder(),h=DH-S+.02,y=(S+.03+DH+.05)/2,w=HZ-.012,z=DZ+s*(w/2+.006),x0=PX+.09;
  b.box(x0+.10,y,z,.18,h,w,.03,GRN2);b.box(x0+.20,y,z,.04,h-.24,w-.24,.012,GRN);
  for(const q of[-1.25,-.42,.42,1.25])b.box(x0+.235,y+q,z,.07,.13,w-.20,.015,GRN2);for(const q of[-.66,.66])b.box(x0+.23,y,z+q,.06,h-.30,.11,.015,GRN2);
  for(const q of[-1.58,1.58])for(let i=0;i<7;i++)b.at(x0+.185,y+q,z-.84+i*.28).lathe([[0,.024],[.024,.021],[.024,0]],6,STEEL).pop();
  // hinge arms, turning wheel and locking bars
  for(const q of[.75,1.95,3.15]){b.box(x0+.21,q,DZ+s*(HZ-.42),.09,.17,.92,.015,GRN2);b.post(HX,q-.14,DZ+s*HZ,.065,.28,STEEL,14,.008)}
  const c=DZ+s*.52,yw=S+1.35;b.at(x0+.20,yw,c).cyl(0,.24,.045,STEEL,12,.006).pop();K.torus(b,x0+.44,yw,c,.25,.022,STEEL,0,PI/2,0,24);for(let i=0;i<3;i++){const a=i*PI/3;b.bar([x0+.44,yw+sin(a)*.25,c+cos(a)*.25],[x0+.44,yw-sin(a)*.25,c-cos(a)*.25],.013,STEEL,5)}
  for(const q of[-1,1]){b.bar([x0+.27,yw+q*.06,c],[x0+.27,yw+q*1.52,c],.022,STEEL,7);b.box(x0+.25,yw+q*1.2,c,.10,.09,.13,.01,GRN2)}
  // inner face, seen when it stands open
  for(const q of[-1.0,0,1.0])b.box(x0-.005,y+q,z,.03,.10,w-.3,.008,GRN);b.box(x0-.002,y,z,.02,h-.20,w-.16,.006,shade(GRN,.9));
  if(s<0)b.box(x0+.21,y,DZ-.01,.03,h-.05,.14,.01,GRN2);
  return b.geometry()}

// turning aerial: two rows of eight arrows on a frame. Drawn about its own mast, facing +x
function aerial(){const b=new Builder(),y=11.6,arms=[-1.15,1.15],w=7.0;b.post(0,10.86,0,.20,.5,GRN2,18,.02);b.post(0,11.3,0,.09,1.9,GRN,14);
  for(const a of arms){for(const d of[-.12,.12])b.bar([d,y+.15+a-.12*0,-w/2],[d,y+.15+a,w/2],.045,AER,6);for(let i=0;i<=14;i++)b.bar([i%2?-.12:.12,y+.15+a,-w/2+i*w/14],[i%2?.12:-.12,y+.15+a,-w/2+Math.min(14,i+1)*w/14],.014,GRN2,4)}
  for(const s of[-1,1])for(const[u,v]of[[0,1.7],[1.7,3.2]]){b.bar([0,y+.15-1.15,s*u],[0,y+.15+1.15,s*v],.032,AER,5);b.bar([0,y+.15+1.15,s*u],[0,y+.15-1.15,s*v],.032,AER,5);b.bar([0,y+.15-1.15,s*v],[0,y+.15+1.15,s*v],.032,AER,5)}
  for(const a of arms)for(let i=0;i<8;i++){const z=-w/2+.25+i*(w-.5)/7,Y=y+.15+a+.06;b.bar([-.75,Y,z],[1.75,Y,z],.034,AER,6);for(const[u,l]of[[-.70,.52],[-.25,.47],[.15,.43],[.55,.41],[.95,.39],[1.35,.37],[1.68,.35]])b.bar([u,Y-l,z],[u,Y+l,z],0.018,shade(WHT,.62,{r:.6}),5);b.box(-.25,Y,z,.10,.09,.09,.012,DARK)}
  b.box(-.42,y-.55,0,.50,.55,.62,.03,GRN);b.bar([-.2,y-.2,0],[-.1,y+.1,0],.03,GRN2,6);return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['bunker',bunker],['upper_floor',upper],['earth_bank',berm],['entrance_hall',hall],['roof_kit',roofs],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('fence_panel',shape(b=>K.fencePanel(b)),[[-9.5,S,8.25],[-6.48,S,8.25],[-10.75,S,4.75,PI/2]]);
  copies('tank_tooth',shape(b=>K.tooth(b)),[[8.2,S-.02,-7.8,.1],[8.25,S-.02,-6.2,-.1],[6.75,S-.02,-7.95,.05],[8.2,S-.02,2.9,.12],[8.25,S-.02,-4.7,.2]]);
  copies('generator',shape(b=>K.generator(b,GRN,GRN2)),[[-2.6,S,6.6]]);
  copies('air_conditioner',shape(b=>{b.at(0,TT+.2,0);K.acUnit(b,GRN,GRN2);b.pop()}),[[-4.9,0,-3.75,-PI/2],[-3.55,0,1.05,0]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.6,GRN2)),[[4.4,S,5.2,-.5],[7.6,S,-5.4,.5]]);
  root.add(mk(shape(b=>{b.at(-2.6,S,6.6);K.archShed(b,4.0,1.62,GRN,GRN2);b.pop()}),'shed'));
  root.add(mk(shape(b=>{const f=(u,v)=>[-10.3+5.6*u,3.55-.55*v+.45*sin(PI*v)*(1-.2*cos(u*4*PI))+.10*cos(u*4*PI),4.6+v*3.85];K.camoNet(b,f,[CAN2,OLV,GRN,PAN],{n:2700,seed:6});for(const u of[0,.5,1])for(const v of[0,1]){const p=f(u,v);b.bar([p[0],S,p[2]],[p[0],p[1]+.05,p[2]],.03,GRN2,7)}}),'net'));
  // blast doors
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left';return{node:K.hinged(root,mk(leaf(s),''),name,[HX,0,DZ+s*HZ]),name,axis:[0,1,0],limits:s>0?[-105,0]:[0,105],moves:{doors:[[0,0],[1,-105*s]]}}});
  const spin=new THREE.Group();spin.name='radar';spin.position.set(-4.3,0,-1.4);spin.rotation.y=.35;spin.add(mk(aerial(),'radar_mesh'));root.add(spin);
  // the slab reaches further back than forward: move everything so its middle sits on the origin
  const centre=()=>root.children.forEach(c=>c.position.x+=1);
  // markings
  const ink='#c9c4b2',star=(g,w,h)=>{g.fillStyle=ink;g.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?.19:.48;g.lineTo(w/2+cos(a)*r*w,h/2+sin(a)*r*h)}g.fill()},text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(f,w,h,x,y,z,r,seed)=>{const d=decal(f,w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put(text('КП-1'),1.0,.46,-4.61,3.9,4.7715,0,3);put(text('1'),.40,.55,PX+.0015,2.95,DZ-DW/2-.62,PI/2,5);put(star,.62,.62,-7.6-2.5-.0015,2.35,6.35,-PI/2,9);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(9.6,0,DZ);root.add(spawn);centre();
  return{root,sheets:surfacesReady(),spawn,moving,radars:[{node:spin,name:'radar',axis:'y',speed:.63}]}}
