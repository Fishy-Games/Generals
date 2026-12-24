// USA Airfield: makes, rearms and repairs jets. x forward, y up, z right, metres.
// Our own design. It is put together from real things found on fighter bases: a steel-lined hardened concrete arch shelter with folding
// armoured doors, a short asphalt strip with an arresting wire and a jet blast deflector, a control tower on a slim shaft,
// a skid-mounted fuel tank, towed jetMissile carts, earth-filled wire baskets and a stripWindsock.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {vehicleMat} from '../../../core/world.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'usa-airfield',name:'Airfield',faction:'usa',kind:'building',
  size:{hull:46,width:28},      // our own design size: the slab with the gravel bank round it
  contact:[23,14],              // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  dust:.55,                     // jets need swept ground, so it lies cleaner than other bases
  view:{close:48,look:2.6,soft:2.6},
  sources:['https://www.jble.af.mil/Portals/46/F-22%20Fact%20Sheet.pdf','https://stg.wbdg.org/FFC/AF/AFMAN/141182_Hardened_Aircraft_Shelters.pdf','https://militarnyi.com/en/articles/air-base-protection-of-an-aircraft-what-is-needed-to-ensure-safe-aviation/','https://en.wikipedia.org/wiki/Hardened_aircraft_shelter'],
  known:[
    'An original design, not a real airfield. A real runway is kilometres long; this one is 44 m, so take-off and landing have to be shortened for the game',
    'The shelter is drawn round the published size of the F-22 (18.92 m long, 13.56 m wide, 5.08 m high). Its 46 cm steel-lined concrete follows the published figure. Its other sizes are our own estimate',
    'The tower, fuel tank and carts follow human size and photographs, not published drawings',
    'Only the shelter has an inside. The tower is closed, with dark glass',
    'The arresting wire, blast deflector and stripWindsock do not move',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),PANEL=PAINT.usa.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK,EARTH,LAMP}=K,{PI,cos,sin,abs,max,min}=Math;
const CAST=mix(TAN,CONCRETE,.34,{r:.93,p:.42}),CAST2=mix(TAN2,CONCRETE_DARK,.35,{r:.94,p:.5}),ASPHALT=mix(DARK,CONCRETE,.06,{r:.925,m:0,p:.35}),PAINTW=shade(WHT,.62,{r:.925,p:.8}),YELLOW=shade(BRASS,2.1,{r:.9,m:0,p:.6}),
  ORANGE=mix(shade(RED,2.6),BRASS,.35,{r:.95,m:0}),CLOTH=shade(WHT,.8,{r:.95}),NAVY=shade(GLASS,2.0,{r:.95,m:0}),STRIPE=shade(RED,1.25,{r:.95}),MISSILE=shade(PAINT.usaJet.light,1.25,{r:.55,p:.1}),NOSE=shade(WHT,.55,{r:.5});

// ---------- the main sizes
const S=.16;                                      // top of the slab
const SLAB=[-22.6,22,-13.6,13];                   // slab: back, front, left, right
const HZ=-5.9,HB=-22.2,HI=-21.7,HM=-2.4,HF=-1.6;  // shelter: middle, back wall outside and inside, end wall behind and in front
const HOLE_={a:7.1,h:6.62,yv:1.9},LINER={a:7.16,h:6.70,yv:1.9},OUT={a:7.60,h:7.22,yv:1.9},FACE={a:7.65,h:7.86,yv:2.1};
const LEAF={a:7.5,h:6.98,yv:2.0},DW=7.5,DT=.20;   // door: half width and thickness
const RZ=8.8,R0=4.6,R1=13;                        // strip: middle, left and right edge
const TX=18.7,TZ=-10.7;                           // tower

function slab(b){
  const[x0,x1,z0,z1]=SLAB;b.prism([[x0,-1.3],[x1,-1.3],[x1,-.02],[x1-.35,S],[x0,S]],z0,z1,.03,CONCRETE);
  // cast bays of the apron, each poured on a different day
  const X=[HF-.1,3,7.7,12.4,17.1,21.6],Z=[z0+.1,-9.2,-4.8,-.4,4.0];for(let i=0;i<5;i++)for(let j=0;j<4;j++)b.box((X[i]+X[i+1])/2,S+.004,(Z[j]+Z[j+1])/2,X[i+1]-X[i]-.035,.02,Z[j+1]-Z[j]-.035,.006,shade(CONCRETE,.88+((i*3+j*7)%6)*.035));
  for(let i=0;i<4;i++)b.box(-22.4+2.6+i*5.2,S+.004,2.95,5.16,.02,2.0,.006,shade(CONCRETE,.86+(i*5%4)*.04));
  // drain between apron and strip
  b.box(-.2,S+.012,4.25,43.4,.03,.36,.004,DARK);for(let i=0;i<108;i++)b.box(-21.7+i*.4,S+.026,4.25,.05,.012,.32,.002,STEEL);
}

function strip(b){
  // asphalt in three lanes, sealed joints, patches, tyre marks
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)b.box(-22.35+5.5+j*11.0,S+.012,R0+1.4+i*2.8,10.98,.034,2.785,.006,shade(ASPHALT,.94+((i*2+j*3)%5)*.035));
  const y=S+.034,m=(x,z,l,w,c,h=.006)=>b.box(x,y,z,l,h,w,.002,c);
  for(const[x,z,l,w]of[[-9.6,11.2,1.9,1.5],[6.7,6.1,2.6,1.2],[15.2,10.9,1.4,1.7]])m(x,z,l,w,shade(ASPHALT,.72),.004);
  for(const[x,z,l]of[[8,RZ-1.62,11],[9.5,RZ+1.60,12.5],[4,RZ-1.40,7],[12.5,RZ+1.82,6],[-13,RZ-1.55,8],[-12,RZ+1.6,9],[11,RZ+.12,5]])for(const q of[-.09,.09])m(x+q*3,z+q,l,.12,shade(ASPHALT,.45),.005);
  // paint: edge lines, threshold bars, middle line, touch-down blocks, hold line, lead-in line from the shelter
  const h=.012;for(const z of[R0+.35,R1-.35])m(-.2,z,43.4,.16,PAINTW,h);for(const s of[-1,1]){for(let i=0;i<8;i++)m(s>0?19.6:-18.2,R0+1.05+i*.90,2.8,.46,PAINTW,h);for(const q of[-1,1])m(s>0?9.8:-9.0,RZ+q*1.9,3.0,.8,PAINTW,h)}
  for(let i=0;i<4;i++)m(-6+i*4.1,RZ,2.1,.24,PAINTW,h);
  const T=[];for(let i=0;i<=22;i++){const t=i/22;T.push([9+6.5*Math.sin(t*PI)*.9,HZ+(R0+.6-HZ)*(t*t*(3-2*t))])}b.box((HF+9)/2,S+.02,HZ,9-HF,.012,.15,.002,YELLOW);
  for(let i=0;i<T.length-1;i++){const[a,c]=T[i],[d,e]=T[i+1],L=Math.hypot(d-a,e-c);b.at((a+d)/2,S+.02,(c+e)/2,0,-Math.atan2(e-c,d-a),0).box(0,0,0,L+.05,.012,.15,.002,YELLOW).pop()}
  for(let i=0;i<12;i++)b.box(3+i*1.6,S+.02,3.55,1.0,.012,.14,.002,YELLOW);b.box(11.8,S+.02,3.82,18.6,.012,.12,.002,YELLOW);
  // flush lamps across both ends: green to land over, red to stop at
  for(let i=0;i<10;i++)for(const[x,c]of[[21.75,mix(OLV,GLASS,.3,{r:.2})],[-19.95,shade(RED,1.9)]]){b.post(x-.25,S+.02,R0+.6+i*.8,.11,.03,DARK,12,.006);b.post(x-.25,S+.045,R0+.6+i*.8,.06,.02,c,10,.004)}
  // arresting wire on rubber rings, run round a sheave at each side to a brake
  const wx=-4.2;b.bar([wx,S+.095,R0+.1],[wx,S+.095,R1-.05],.018,STEEL,6);for(let i=0;i<9;i++)b.at(wx,S+.095,R0+.55+i*.95,0,PI/2,0).cyl(-.05,.05,.062,RUB,12,.01).pop();
  for(const z of[3.95,R1-.28]){b.box(wx,S+.10,z,.62,.20,.46,.03,TAN2);b.post(wx,S+.20,z,.17,.06,STEEL,18,.01);b.box(wx,S+.08,z+(z<8?.32:-.30),.5,.10,.26,.03,YELLOW)}
  b.box(wx-1.9,S+.10,3.2,2.3,.20,1.0,.02,DARK);b.box(wx-2.0,S+.47,3.2,1.9,.58,.86,.04,TAN);for(const s of[-1,1])b.at(wx-.72,S+.46,3.2+s*.27,0,PI/2,0).cyl(-.08,.08,.32,DARK,24,.02).cyl(-.10,.10,.12,STEEL,14,.01).pop();onWall(b,'right',wx-2.0,S+.48,3.63,b=>K.louvre(b,1.3,.36,DARK,TAN2,4));
  b.bar([wx-.70,S+.16,3.55],[wx,S+.16,3.8],.018,STEEL,5);
}

// curved steel fence behind the start of the strip. It throws jet exhaust up and over
function deflector(b){
  const x=-21.0,n=6,w=8.0/n,c=t=>[x-1.25*t*t-.10*t,S+.05+2.35*Math.sin(t*PI/2)];
  for(let i=0;i<n;i++){const z=R0+.2+(i+.5)*w;
    for(let k=0;k<7;k++){const f=o=>(u,v)=>{const p=c((k+.06+v*.88)/7),q=o>0?.5-u:u-.5;return[p[0]-(o>0?0:.05),p[1]+(o>0?0:-.012),z+q*(w-.05)]};K.surface(b,f(1),1,4,shade(TAN2,.92+((i+k)%3)*.06));K.surface(b,f(-1),1,3,TAN2);const e=c((k+.5)/7);if(k%2)b.box(e[0]+.012,e[1],z,.02,.03,w*.5,.004,shade(DARK,.8))}
    for(const s of[-1,1]){const Z=z+s*(w/2-.06);K.line(b,[0,.25,.5,.75,1].map(t=>{const p=c(t);return[p[0]-.09,p[1]-.02,Z]}),.040,TAN2,6);b.bar([x-1.36,S+.05,Z],[x-.42,S+1.30,Z],.032,TAN2,6);b.bar([x-1.36,S+.05,Z],[x-1.33,S+2.3,Z],.032,TAN2,6)}}
  b.box(x-.02,S+.05,RZ,.16,.10,8.1,.02,DARK);b.box(x-1.36,S+.05,RZ,.16,.10,8.1,.02,DARK);b.bar([x-1.40,S+2.42,R0+.2],[x-1.40,S+2.42,R0+8.2],.045,TAN2,8);
  for(let i=0;i<7;i++)b.box(x-1.40,S+2.42,R0+.75+i*1.2,.10,.10,.5,.01,i%2?PAINTW:STRIPE);
}

function shelter(b){
  b.at(0,0,HZ);
  // arch in cast sections, foot walls, end walls, blast rim over the door
  K.vault(b,HB,HM+.02,OUT,CAST,{rings:14,groove:.045,nv:40,y:S-.05});for(const s of[-1,1]){b.box((HB+HM)/2,S+.20,s*(OUT.a-.02),HM-HB,.42,.16,.02,CAST2);for(let i=0;i<14;i++)b.box(HB+(i+.5)*(HM-HB)/14,S+.52,s*OUT.a,.16,.16,.05,.01,DARK)}
  K.archWall(b,HM,HF,HOLE_,FACE,CAST,{n:18,y:S-.02});K.archWall(b,HF-.02,HF+.05,{a:7.1,h:6.62,yv:1.9},{a:7.34,h:6.88,yv:1.95},TAN2,{n:18,bevel:.008,y:S-.02});
  // back wall: solid, with the exhaust port jets run their engines through
  const p=(t,x)=>{const[z,h]=K.archPoint({a:OUT.a-.05,h:OUT.h-.04,yv:1.9},t);return[x,h+S-.05,z]},N=26,q=x=>[...Array(N+1).keys()].map(i=>p(i/N,x));b.loft(q(HB-.02),q(HI),.03,CAST2);
  b.at(HB,0,0,0,-PI/2,0);b.at(0,S+2.05,.03);b.box(0,0,.02,4.6,2.0,.03,.004,HOLE);K.frame(b,-2.3,2.3,-1.0,1.0,TAN2,{w:.18,d:.12});for(let i=0;i<9;i++)b.at(0,-.88+i*.22,.07,-.7,0,0).box(0,0,0,4.55,.025,.22,.004,DARK).pop();for(const x of[-1.15,0,1.15])b.box(x,0,.10,.09,2.0,.06,.008,TAN2);b.pop();
  b.at(4.6,S,.02);K.door(b,TAN,TAN2);b.pop();b.at(-4.6,S+2.3,.02);K.louvre(b,1.3,1.0,DARK,TAN2);b.pop();b.at(-4.6,S+.75,.07);b.box(0,0,0,.9,1.1,.14,.012,TAN2);b.pop();b.pop();
  // floor tracks for the doors, roof vents, lifting eyes, lightning rods
  for(const x of[HF+.13])b.box(x,S+.016,0,.14,.02,15.0,.004,STEEL);
  for(const x of[-18.4,-12.3,-6.2]){b.post(x,OUT.h+S-.12,0,.42,.38,CAST2,24,.03);b.post(x,OUT.h+S+.30,0,.60,.10,TAN2,26,.03);b.post(x,OUT.h+S+.395,0,.50,.07,TAN,26,.03);for(let i=0;i<8;i++){const a=i/8*2*PI;b.box(x+cos(a)*.40,OUT.h+S+.26,sin(a)*.40,.05,.12,.05,.004,DARK)}}
  for(const x of[HB+.4,HM+.4]){const y=x<-9?OUT.h+S-.06:FACE.h+S-.03;b.post(x,y,0,.07,.08,DARK,10);b.post(x,y+.05,0,.014,1.5,STEEL,6,.003)}
  K.line(b,[...Array(13).keys()].map(i=>{const[z,h]=K.archPoint({a:OUT.a+.03,h:OUT.h+.03,yv:1.9},.5*i/12);return[HB+.4,h+S-.05,z]}),.012,STRAP,4);
  // conduit along the right foot with its boxes, and rungs up the arch
  for(const y of[1.25,1.38])K.line(b,[[HB+.5,S+y,OUT.a+.05],[HM-.3,S+y,OUT.a+.05]],.025,DARK,6);for(const x of[-19,-13.6,-8.2,-3.6])b.box(x,S+1.31,OUT.a+.08,.30,.42,.14,.012,TAN2);
  const rung=(i,x)=>{const t=.03+i*.0165,[z,h]=K.archPoint({a:OUT.a+.02,h:OUT.h+.02,yv:1.9},t),[z2,h2]=K.archPoint({a:OUT.a+.16,h:OUT.h+.16,yv:1.9},t);return[[x,h+S-.05,z],[x,h2+S-.05,z2]]};for(let i=0;i<28;i++){const[a,c]=rung(i,-10.95),[d,e]=rung(i,-10.50);b.bar(a,c,.013,STEEL,5);b.bar(d,e,.013,STEEL,5);b.bar(c,e,.014,STEEL,5)}
  // lamps and horn over the door
  for(const z of[-4.4,0,4.4]){const y=K.archTop(FACE,z)+S-.46;b.at(HF,y,z,0,PI/2,0);K.bulkhead(b);b.pop()}
  b.pop();
}

// inside: corrugated steel lining, darker towards the back where little daylight reaches
function inside(b){
  b.at(0,0,HZ);const n=6,L=(HM+.1-HI)/n,k=i=>.62+.075*i,D=(m,q=.72)=>shade(m,q),W=LINER.a,LIN=mix(WHT,TAN,.45,{r:.8,p:.35});
  for(let i=0;i<n;i++){const x0=HI+i*L;K.vault(b,x0,x0+L,LINER,shade(LIN,k(i)*.62),{rings:15,wave:.022,inside:true,nv:26,y:S-.05});b.box(x0+L/2,S+.006,0,L-.02,.02,W*2,.004,shade(CONCRETE,k(i)*.80));
    if(i)K.line(b,[...Array(25).keys()].map(j=>{const[z,h]=K.archPoint({a:W-.05,h:LINER.h-.05,yv:1.9},j/24);return[x0,h+S-.05,z]}),.055,shade(TAN2,k(i)*.8),6);
    for(const s of[-1,1]){b.box(x0+L/2,S+.30,s*(W-.02),L-.02,.60,.05,.006,shade(YELLOW,k(i)*.42));
      // lamp strips along the roof, with their conduit
      const z=s*2.9,y=K.archTop(LINER,z)+S-.12;b.at(x0+L/2,y,z,s*.42,0,0);b.box(0,-.05,0,2.2,.09,.34,.012,DARK);b.box(0,-.10,0,2.1,.03,.26,.006,LAMP);b.pop()}}
  for(const z of[-3.05,3.05])b.bar([HI+.1,K.archTop(LINER,z)+S-.09,z],[HM,K.archTop(LINER,z)+S-.09,z],.02,DARK,5);
  // floor paint: lead-in line, stop bar for the nose wheel, foul lines, drain
  b.box((HI+HF)/2,S+.02,0,HF-HI-1.2,.012,.15,.002,shade(YELLOW,.8));b.box(-7.6,S+.022,0,.15,.012,1.6,.002,shade(YELLOW,.8));for(const s of[-1,1])for(let i=0;i<12;i++)b.box(HI+1.1+i*1.58,S+.02,s*5.6,1.0,.012,.10,.002,shade(STRIPE,1.3));b.box(-12,S+.02,2.6,12,.012,.24,.003,DARK);
  // back wall: racks and boards kept shallow, behind the tail of the jet
  const xb=HI+.03;for(let i=0;i<7;i++){const z=-6+i*2,h=K.archTop(LINER,min(7,abs(z)+1))-.1;b.box(xb,S+h/2,z,.05,h,1.97,.008,D(LIN,.42))}
  onWall(b,'front',xb+.03,S,4.6,b=>K.door(b,D(TAN2,.7),D(TAN2,.55),{lamp:false}));onWall(b,'front',xb+.03,S,2.4,b=>K.shelves(b,2.2,1.9,4,[D(OLV),D(CAN2),D(TAN2)],{seed:51,d:.42}));onWall(b,'front',xb+.03,S,-.3,b=>K.shelves(b,2.2,1.9,4,[D(OLV),D(CANV,.6),D(TAN2)],{seed:52,d:.42}));onWall(b,'front',xb+.03,1.35,-3.0,b=>K.tools(b,2.2,1.3));
  b.box(xb+.05,3.35,0,.05,1.0,3.4,.01,DARK);b.box(xb+.08,3.35,0,.012,.86,3.2,.004,D(WHT,.55));for(let i=0;i<10;i++)b.box(xb+.09,3.60-(i%2)*.42,-1.35+(i>>1)*.66,.006,.28,.48,.002,i%3?D(CAN2,.9):D(NAVY,1.2));
  // low stores along both walls. Wings pass over them
  for(const[x,s,w,h,d,m]of[[-19.6,1,1.2,.6,.7,OLV],[-18.2,1,1.0,.45,.6,TAN2],[-12.4,1,1.3,.55,.7,OLV],[-4.4,1,1.2,.8,.7,TAN2],[-20,-1,1.1,.6,.7,CAN2],[-9.9,-1,1.2,.5,.7,OLV],[-4.2,-1,1.0,.6,.6,CAN2]]){b.at(x,S,s*(W-.55),0,s>0?PI:0,0);K.crate(b,w,h,d,D(m,.85));b.pop()}
  for(const[x,s]of[[-15.9,1],[-7.6,-1]]){b.at(x,S,s*(W-.52));b.box(0,.50,0,1.1,.72,.52,.03,D(STRIPE,1.3));for(let i=0;i<4;i++){b.box(0,.26+i*.17,-s*.265,1.0,.14,.012,.004,D(STRIPE,1.05));b.box(0,.31+i*.17,-s*.28,.7,.018,.018,.004,STEEL)}b.box(0,.875,0,1.12,.03,.54,.008,RUB);for(const u of[-.42,.42])for(const v of[-.18,.18])b.at(u,.08,v,0,PI/2,0).cyl(-.025,.025,.08,RUB,12,.008).pop();b.pop()}
  for(const x of[-17,-16.62])b.at(x,0,0).pop(),K.barrel(b,x-1.0,S,-(W-.42),D(OLV,.85));for(let i=0;i<3;i++){b.at(-5.6-i*.2,S,W-.35,0,PI/2,0);K.jerryCan(b,D(OLV,.8));b.pop()}
  // ground power cart, air bottles, chocks, hose reels, breaker boxes, extinguishers
  b.at(-10.4,S,W-.75);b.box(0,.56,0,1.9,.62,.86,.05,D(TAN,.8));b.box(0,.22,0,2.0,.10,.8,.012,DARK);for(const u of[-.65,.65])for(const v of[-.38,.38])b.at(u,.17,v,0,PI/2,0).cyl(-.06,.06,.17,RUB,16,.02).pop();b.at(0,.60,-.44,0,PI,0);K.louvre(b,.9,.36,DARK,D(TAN2),4);b.pop();b.tube([[-.9,.6,-.4],[-1.3,.35,-.7],[-1.7,.05,-.9],[-2.4,.04,-1.5],[-2.6,.04,-2.4]],.03,RUB,6,18);b.pop();
  for(const s of[-1,1]){for(const x of[-13.6,-6.4]){b.box(x,1.55,s*(W-.07),.50,.70,.12,.012,D(DARK,1.2));b.bar([x,1.9,s*(W-.06)],[x,2.6,s*(W-.14)],.016,DARK,5)}b.at(-14.6,1.30,s*(W-.10));for(let i=0;i<3;i++)K.torus(b,0,0,-s*(i*.03),.24,.018,i%2?STRAP:RUB);b.pop();b.post(-3.1,S+.7,s*(W-.12),.07,.45,D(RED,1.3),12,.02);for(const x of[-11.2,-11.6])b.prism([[x,S],[x+.30,S],[x+.15,S+.17]],s*1.75-.35,s*1.75+.35,.01,YELLOW)}
  b.pop();
}

function tower(b){
  const w=1.7,H=6.6;b.at(TX,0,TZ);b.box(0,S+.12,0,w*2+.5,.28,w*2+.5,.03,CONCRETE_DARK);
  for(const[f,x,z]of[['front',w,w],['back',-w,-w],['right',-w,w],['left',w,-w]])onWall(b,f,x,0,z,b=>K.wall(b,w*2,S+.2,H,{mat:TAN,core:TAN2,rows:[1.8,3.4,5.0],pitch:1.14,holes:f==='front'?[[1.2,2.2,S+.2,S+2.35]]:f==='left'?[]:[[1.3,2.1,3.7,4.6]]}));
  for(const x of[-w,w])for(const z of[-w,w])b.box(x,(S+H)/2,z,.22,H-S,.22,.03,TAN2);
  onWall(b,'front',w,S+.24,0,b=>K.door(b,TAN,TAN2));b.box(w+.55,S+.10,0,1.0,.20,1.5,.02,CONCRETE_DARK);for(const f of['back','right'])onWall(b,f,f==='back'?-w:0,4.15,f==='back'?0:w,b=>K.windowUnit(b,TAN,TAN2,{w:.8,h:.9,n:2,out:.4}));
  // walkway round the cabin on brackets
  const oct=(r,y)=>[...Array(8).keys()].map(i=>{const a=(i+.5)*PI/4;return[cos(a)*r,y,sin(a)*r]});b.loft(oct(2.35,H-.35),oct(3.02,H),.03,TAN2);b.loft(oct(3.02,H-.001),oct(3.02,H+.10),.02,DARK);for(let i=0;i<8;i++){const a=(i+.5)*PI/4;b.bar([cos(a)*1.75,H-1.2,sin(a)*1.75],[cos(a)*2.85,H-.06,sin(a)*2.85],.045,TAN2,7)}
  const r=oct(2.92,H+.10);K.railing(b,[...r,r[0]],TAN2,{gap:1.3});
  K.controlCab(b,{r0:2.02,r1:2.52,y0:H+.08,y1:H+1.02,y2:H+2.72,wall:TAN,dark:TAN2,roof:shade(WHT,.42,{r:.96,p:.6}),post:.10});
  for(let i=0;i<8;i++){const a=i*PI/4;b.at(0,H+.55,0,0,-a,0);b.box(1.885,0,0,.02,.62,1.15,.008,TAN2);b.pop()}
  // desk lamps and blinds seen through the glass would be dark: roof kit instead
  const y=H+3.05;b.box(-.9,y+.10,.5,.9,.2,.9,.02,TAN2);b.box(-.9,y+.22,.5,.74,.05,.74,.015,TAN);for(const[x,z,h]of[[-1.7,-1.3,2.8],[1.5,1.6,2.2],[-1.8,1.4,2.4]]){b.at(x,y-.02,z);K.whip(b,h,.04);b.pop()}
  b.post(.35,y,-.35,.24,.05,TAN2,20,.01);b.post(.35,y+.03,-.35,.13,.62,TAN,16,.01);b.post(.35,y+.62,-.35,.18,.12,DARK,18,.012);
  b.post(1.55,y,-1.3,.03,1.5,STEEL,8);for(let i=0;i<3;i++){const a=i/3*2*PI;b.bar([1.55,y+1.42,-1.3],[1.55+cos(a)*.2,y+1.42,-1.3+sin(a)*.2],.008,STEEL,4);b.at(1.55+cos(a)*.2,y+1.42,-1.3+sin(a)*.2).bag(0,0,0,.08,.06,.08,DARK,1,8).pop()}b.post(-.2,y,1.7,.05,.10,DARK,10);b.post(-.2,y+.09,1.7,.06,.12,RED,12,.02);
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4;b.box(cos(a)*2.45,y-.30,sin(a)*2.45,.10,.05,.10,.006,DARK)}
  // cable riser and ladder on the back, air conditioner pad, switch box
  onWall(b,'left',0,0,-w-.05,b=>{K.ladder(b,S+.3,H+1.15,TAN2,{cage:2.6});for(const x of[-.95,-1.1])K.line(b,[[x,S+.1,.05],[x,H-.5,.05]],.03,DARK,6);b.box(1.0,1.2,.10,.6,.9,.2,.015,TAN2)});
  b.pop();
  // flag
  const fx=21.2,fz=-7.1;b.post(fx,S-.05,fz,.20,.28,CONCRETE,18,.03);b.post(fx,S+.2,fz,.05,7.4,shade(WHT,.7,{r:.5}),14,.01);b.post(fx,S+7.6,fz,.08,.11,BRASS,12,.045);b.at(fx-.05,S+6.05,fz,0,-.95,0);K.flag(b,2.3,1.28,(u,v)=>u<.4&&v>6/13?NAVY:Math.floor(v*13)%2?CLOTH:STRIPE,18,13,[...Array(9).keys()].flatMap(r=>[...Array(r%2?5:6).keys()].map(c=>[.4*(c+(r%2?1:.5))/6,6/13+7/13*(r+.5)/9,.04])));b.pop();
}

function stores(b){
  // fuel point: double-walled tank on a skid in a drip tray, pump, meter, hose reel
  const x=13.5,z=-12.0;b.box(x,S+.07,z,3.9,.12,2.7,.02,CONCRETE_DARK);for(const s of[-1,1]){b.box(x+s*1.9,S+.20,z,.10,.22,2.7,.015,TAN2);b.box(x,S+.20,z+s*1.32,3.9,.22,.10,.015,TAN2)}
  for(const s of[-1,1])b.box(x+s*1.05,S+.42,z-.15,.30,.42,1.6,.03,TAN2);b.at(x,S+1.35,z-.15);b.lathe([[-1.62,0],[-1.62,.45],[-1.52,.70],[-1.38,.84],[1.38,.84],[1.52,.70],[1.62,.45],[1.62,0]],36,TAN);for(const u of[-1.05,0,1.05])b.cyl(u-.05,u+.05,.865,TAN2,36,.01);b.post(-.4,.80,0,.26,.14,TAN2,20,.02);b.post(.55,.80,0,.05,.42,DARK,10);b.post(.55,1.18,0,.09,.08,DARK,12,.02);b.box(0,.86,.28,2.4,.02,.34,.004,DARK);b.pop();
  onWall(b,'front',x+1.62,0,z+.75,b=>K.ladder(b,S+.1,S+2.1,TAN2,{w:.36}));
  b.box(x+.9,S+.60,z+1.02,.75,.85,.42,.03,TAN2);onWall(b,'right',x+.9,S+.80,z+1.23,b=>{b.at(-.14,.05,0,0,-PI/2,0).cyl(0,.05,.10,WHT,18,.01).pop();b.at(.16,.05,0,0,-PI/2,0).cyl(0,.05,.07,WHT,16,.01).pop();b.box(0,-.25,.01,.5,.2,.02,.004,DARK)});
  b.at(x-.55,S+.72,z+1.0,0,0,0);b.at(0,0,0,0,PI/2,0);b.cyl(-.24,-.21,.44,TAN2,26,.008);b.cyl(.21,.24,.44,TAN2,26,.008);for(let i=0;i<6;i++)K.torus(b,-.17+i*.068,0,0,.30,.036,RUB,0,PI/2,0,20);b.pop();b.pop();b.tube([[x-.55,S+.42,z+1.1],[x-.7,S+.05,z+1.7],[x-.2,S+.04,z+2.1],[x+.5,S+.04,z+1.9],[x+.9,S+.05,z+2.3]],.034,RUB,7,24);
  for(const s of[-1,1])b.post(x+1.45,S+.3,z+.95+(s>0?.16:0),.075,.55,shade(RED,1.4),12,.03);
  for(const[X,Z]of[[x-2.3,-10.6],[x+2.35,-10.6]]){b.at(X,S-.03,Z);K.bollard(b,YELLOW);b.pop()}
  // stores between fuel and tower, tow bar, cones, chocks by the strip
  for(const[X,Z,w,h,d,m,y,r]of[[16.1,-13.0,.9,.5,.6,OLV,0,.1],[16.05,-13.0,.8,.4,.55,CAN2,.5,-.05],[21.3,-12.9,1.1,.6,.7,OLV,0,-.08],[21.3,-12.0,1.0,.5,.7,TAN2,0,.05]]){b.at(X,S+y,Z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const[X,Z]of[[2.6,3.1],[21.4,1.9],[21.4,-3.6],[13.9,1.7]]){b.box(X,S+.03,Z,.36,.03,.36,.006,ORANGE);b.at(X,S+.04,Z,0,0,PI/2).lathe([[0,.13],[.20,.095],[.34,.07],[.52,.035],[.52,0]],16,ORANGE,[ORANGE,CLOTH,ORANGE,ORANGE]).pop()}
  b.at(19.0,S,2.5);K.line(b,[[-2.1,.14,0],[1.7,.14,0]],.045,YELLOW,8);b.box(1.8,.16,0,.3,.10,.36,.02,DARK);K.torus(b,-2.18,.14,0,.09,.022,STEEL,PI/2,0,0,14);for(const s of[-1,1])b.at(.4,.14,s*.22,0,PI/2,0).cyl(-.05,.05,.14,RUB,16,.02).pop();b.bar([.4,.14,-.25],[.4,.14,.25],.02,STEEL,6);b.pop();
  // kerb along the right edge, low sign boards beside the hold line
  b.box(-.2,S+.03,R1-.08,43.6,.10,.14,.02,CONCRETE_DARK);
  b.at(21.2,S,.9);K.stripWindsock(b,5.2,TAN2,[ORANGE,CLOTH]);b.pop();
}

// one leaf of the folding door, drawn shut, relative to the middle of the shelter. z0 to z1: where it stands
function leaf(z0,z1,wicket){const b=new Builder(),x0=HF+.05,x1=x0+DT,top=z=>K.archTop(LEAF,z)+S-.03,y0=S+.05,a=min(z0,z1),c=max(z0,z1),n=6,line=[...Array(n+1).keys()].map(i=>c-(c-a)*i/n),P=x=>[[x,y0,a],[x,y0,c],...line.map(z=>[x,top(z)-.01,z])];b.at(0,0,HZ);
  b.loft(P(x0+.02),P(x1-.05),.02,TAN2);const w=(c-a)/3;
  // outer skin in bolted plates, framed by ribs
  const skin=(u0,u1,v0,v1)=>{const m=4,t=[...Array(m+1).keys()].map(i=>u1-(u1-u0)*i/m),q=x=>[[x,v0,u0],[x,v0,u1],...t.map(z=>[x,min(v1,top(z)-.12),z])];if(q(0).slice(2).every(p=>p[1]>v0+.15))b.loft(q(x1-.06),q(x1-.015),.010,TAN)};
  for(let i=0;i<3;i++){const u=a+i*w+.04,v=a+(i+1)*w-.04,Y=[y0+.10,1.9,3.55,5.2,7.2];for(let j=0;j<4;j++){if(wicket&&i===1&&j<1){skin(u,v,2.55,Y[2]-.05);continue}if(wicket&&i===1&&j===1)continue;skin(u,v,Y[j],Y[j+1]-.05)}}
  const ribs=[1.85,3.5,5.15];for(const y of ribs){const u=[a,c].map(z=>top(z)>y+.15?z:Math.sign(z)*LEAF.a*Math.sqrt(max(0,1-((y+.15-S+.03-LEAF.yv)/(LEAF.h-LEAF.yv))**2)));if(wicket&&y<2){for(const[s,t]of[[a,a+w+.02],[c-w-.02,c]])b.box(x1-.02,y,(s+t)/2,.04,.14,t-s,.008,TAN2);continue}if(abs(u[1]-u[0])>.4)b.box(x1-.02,y,(u[0]+u[1])/2,.04,.14,abs(u[1]-u[0]),.008,TAN2)}
  // back: stiffeners and a locking bar
  for(let i=0;i<=3;i++){const z=min(c-.08,max(a+.08,a+i*w)),h=top(z)-.10-y0;b.box(x0+.012,y0+h/2+.02,z,.03,h,.11,.006,shade(TAN2,.8))}for(const y of[1.4,3.0,4.6])if(top(a)>y&&top(c)>y)b.box(x0+.008,y,(a+c)/2,.022,.12,c-a-.1,.006,shade(TAN2,.8));
  b.box(x1-.09,y0+.02,(a+c)/2,.12,.07,c-a-.02,.01,RUB);for(const z of[a+.35,c-.35])b.box(x1-.02,y0+.28,z,.05,.26,.34,.01,DARK);
  if(wicket){b.at(x1-.035,S+.10,(a+c)/2,0,PI/2,0);K.door(b,TAN,TAN2,{lamp:false,w:.9,h:2.0});b.pop()}
  return b}

export function build(){
  const mat=vehicleMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['shelter',shelter],['tower',tower],['strip',strip],['shelter_inside',inside],['blast_deflector',deflector],['stores',stores],['bank',b=>K.gravelBank(b,SLAB,[.4,1,.4,1],S-.03,-1.2,[mix(CANV,WHT,.10,{r:.98}),CONCRETE,shade(EARTH,1.4),CONCRETE_DARK,shade(CANV,1.3)],{blades:[shade(CANV,2.0),shade(CANV,1.6),shade(CANV,1.2)],seed:4})]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('edge_light',shape(b=>K.stripLight(b,LAMP,shade(YELLOW,.9))),[4.42,R1-.18].flatMap(z=>[-19.2,-13.7,-8.2,-2.7,2.8,8.3,13.8,19.3].map(x=>[x,z<5?S:S+.05,z])));
  copies('missile_cart',shape(b=>K.missileCart(b,TAN,TAN2,MISSILE,NOSE)),[[16.6,S,-2.4,.10],[17.0,S,-.2,-.06]]);
  copies('basket_wall',shape(b=>K.basketWall(b,4,{seed:6})),[[4.85,S,-12.98],[9.2,S,-12.98,PI]]);
  copies('generator',shape(b=>K.generator(b,TAN,TAN2)),[[17.7,S,-7.75]]);
  copies('floodlight',shape(b=>K.floodlight(b,5.2,TAN2)),[[-1.0,S,3.1,-.25],[21.5,S,-4.9,PI-.4]]);
  // folding doors: two leaves each side. The outer one swings forward on the jamb, the inner one folds back against it
  const moving=[];for(const s of[1,-1]){const n=s>0?'right':'left',g=(a,c,w)=>leaf(a,c,w).geometry(),h1=[HF+.05+DT,0,HZ+s*DW],h2=[HF+.05,0,HZ+s*DW/2];
    const A=K.hinged(root,mk(g(s*DW,s*(DW/2+.01),s>0),''),`door_${n}_outer`,h1),B=K.hinged(A,mk(g(s*(DW/2-.01),s*.012,false),''),`door_${n}_inner`,h2,h1);
    moving.push({node:A,name:A.name,axis:[0,1,0],limits:s>0?[-90,0]:[0,90],moves:{doors:[[0,0],[1,-90*s]]}},{node:B,name:B.name,axis:[0,1,0],limits:s>0?[0,180]:[-180,0],moves:{doors:[[0,0],[1,180*s]]}})}
  // small search radar on the tower
  const spin=new THREE.Group();spin.name='radar';spin.position.set(TX+.35,0,TZ-.35);spin.rotation.y=.4;spin.add(mk(shape(b=>{const y=10.42;b.post(0,y-.03,0,.12,.14,TAN2,18,.01);b.box(-.05,y+.24,0,.34,.28,.42,.03,TAN);K.surface(b,(u,v)=>[.30-.25*(v-.5)**2-.28*(u-.5)**2,y+.16+v*.52,(.5-u)*2.3],10,5,TAN);K.surface(b,(u,v)=>[.26-.25*(v-.5)**2-.28*(u-.5)**2,y+.16+v*.52,(u-.5)*2.3],10,5,TAN2);for(const v of[0,1])b.tube([...Array(9).keys()].map(i=>[.28-.0625-.28*(i/8-.5)**2,y+.16+v*.52,(.5-i/8)*2.3]),.018,TAN2,5,14);b.bar([0,y+.2,0],[.75,y+.34,0],.02,TAN2,6);b.box(.76,y+.38,0,.09,.09,.30,.012,DARK)}),'radar_mesh'));root.add(spin);
  // markings: strip numbers, painted flat, and the shelter number on its door
  const text=(t,ink)=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.98}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54)};
  for(const[t,x,d,seed]of[['09',-14.6,1,3],['27',15.4,-1,5]]){const m=decal(text(t,'#b9b4a6'),3.2,2.9,256,seed);m.position.set(x,S+.0355,RZ);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,d),new THREE.Vector3(d,0,0),new THREE.Vector3(0,1,0)));root.add(m)}
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(3.2,0,HZ);root.add(spawn);
  return{root,spawn,moving,radars:[{node:spin,name:'radar',axis:'y',speed:1.1}]}}
