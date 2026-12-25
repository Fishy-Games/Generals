// USA Patriot Site: a fixed launcher that only hits aircraft. x forward, y up, z right, metres.
// Our own layout of real equipment: a Patriot launching station and its flat-faced radar, each on a two-axle semi-trailer with its
// jacks down, a small Sentinel search radar that turns, a field generator, and a ring of earth-filled wire baskets with a gate.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'usa-air-defence-site',name:'Patriot Site',faction:'usa',kind:'building',
  what:'Air defence site. Only hits aircraft',place:100,
  size:{hull:16.2,width:13.9},  // our own design size: the concrete slab
  contact:[8.1,6.95],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:21,look:2.7,soft:2},
  sources:['https://www.globalsecurity.org/space/library/policy/army/fm/3-01-85/appb.htm','https://armyrecognition.com/patriot_mim-104_vehicles_systems_us_army_uk/m901_launching_station_launcher_unit_patriot_m983_data_sheet_specifications_information_description.html','https://www.radartutorial.eu/19.kartei/06.missile/karte003.en.html','https://man.fas.org/dod-101/sys/land/sentinel.htm'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'Published: launcher on its trailer 10.26 m long and 3.99 m high with missiles, trailer 10.24 m long and 1.57 m high, each box 6.10 x 1.09 x 0.99 m, main radar face 2.44 m across. Everything else is judged by eye, including the 38 degree launch angle',
    'The menu says "Doors open". A Patriot site has no doors: that choice turns and raises the launcher',
    'The covers on the four boxes do not open. On the real one the missile bursts through its cover',
    'The big Patriot radar does not turn, and neither does the real one: it steers its beam electronically. The small Sentinel radar does turn. It is a real US search radar, simplified here',
    'The real launcher and radar stand far apart, and a battery also has a control shelter and a large power truck. Here they share one small site',
    'The launcher turntable is a named part called launcher_turntable. It is not returned as turret, because the viewer then expects a gun as well',
    'The gate arm, the hatches and the wheels do not move',
    'The missiles inside the boxes are not modelled','The flag does not move in the wind','No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main,.6),TAN2=K.still(PAINT.usa.dark,.65),PANEL=PAINT.usa.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const BAGCLOTH=on(K.SANDBAG,CANVAS);
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK,EARTH}=K,{PI,cos,sin}=Math,NAVY=shade(GLASS,2.0,{r:.95,m:0}),STRIPE=shade(RED,1.25,{r:.95}),CLOTHWHITE=shade(WHT,.85,{r:.95}),FACEPLATE=mix(TAN,WHT,.16,{r:.78,p:.25});

// ---------- the main sizes
const S=.16;                          // top of the slab
const LX=-1.45,LZ=2.55;               // middle of the launcher trailer. Its nose points forward
const RX=-1.45,RZ=-2.75;              // middle of the radar trailer. Its tail points forward
const DECK=S+1.12,NECK=S+1.57;        // trailer deck and the raised front part
const TX=LX-2.7;                      // middle of the turntable
const H=[LX-4.45,S+1.93];             // launcher hinge
const BOX0=LX-4.95,BOXY=S+2.00;       // back end and underside of the four boxes when lowered
const LIFT=[[0,0],[.65,38],[1,38]],TURN=[[0,0],[.45,0],[1,24]]; // up first, then round
const P=[LX-3.05,S+1.50],Q=[LX-.85,S+1.90],RAM=K.ram(P,Q,H,LIFT);

function slab(b){
  b.prism([[-8.1,-.7],[8.1,-.7],[8.1,.02],[7.7,S],[-8.1,S]],-6.95,6.95,.03,CONCRETE);
  for(const x of[-2.7,2.7])b.box(x,S+.001,0,.03,.006,13.8,.001,CONCRETE_DARK);b.box(0,S+.001,0,15.4,.006,.03,.001,CONCRETE_DARK);
  // soot behind the launcher and tyre marks through the gate
  for(let i=0;i<5;i++)b.box(-6.55+i*.13,S+.003+i*.001,LZ,.13,.006,2.5-i*.36,.001,shade(CONCRETE_DARK,.55+i*.09));
  for(const z of[-.95,.95])b.box(5.6,S+.002,z,4,.005,.30,.001,shade(CONCRETE_DARK,1.15));
  // cable ramps across the middle lane
  for(const x of[-4.6,1.0])for(let i=0;i<3;i++)b.at(x,S,-.75+i*.76).prism([[-.26,0],[-.10,.07],[.10,.07],[.26,0]],-.37,.37,.008,i%2?shade(RUB,1.4):RUB).pop();
}

// two-axle semi-trailer, 10.24 m long, nose along +x, about its own middle. Both trailers use it
function trailer(b){const d=DECK-S,n=NECK-S;
  for(const s of[-1,1]){
    b.prism([[-5.12,d-.32],[1.9,d-.32],[2.7,n-.34],[5.02,n-.30],[5.02,n-.04],[2.35,n-.04],[1.95,d-.02],[-5.12,d-.02]],s*.52-.06,s*.52+.06,.012,TAN2);
    b.prism([[-5.12,d-.17],[2.0,d-.17],[2.0,d-.02],[-5.12,d-.02]],s*1.30-.05,s*1.30+.05,.012,TAN2);b.box(3.72,n-.12,s*1.18,2.6,.16,.07,.010,TAN2);
    for(let x=-4.7;x<2;x+=.95)b.prism([[-.04,0],[.04,0],[.04,.2],[-.04,.2]],0,.74,.006,TAN2),b.at(x,d-.24,s*.56).box(0,.05,s*.35,.07,.12,.72,.006,TAN2).pop();
    // mudguards over both axles, reflectors, tie-down rings
    b.box(-2.95,d+.03,s*1.06,2.75,.04,.76,.010,TAN);for(const x of[-4.34,-1.56])b.at(x,d-.12,s*1.06,0,0,x<-3?.5:-.5).box(0,0,0,.04,.36,.74,.008,TAN).pop();
    for(const x of[-4.6,-.6,1.4])b.box(x,d-.10,s*1.355,.10,.05,.012,.003,RED);for(const x of[-.9,.6])K.torus(b,x,d-.13,s*1.37,.05,.012,STEEL,0,0,0,10);
    // outrigger arms swung out, two on each side, each on a jack
    for(const x of[-4.68,1.30]){b.box(x,d-.22,s*1.18,.20,.20,1.30,.014,TAN2);b.box(x,d-.22,s*1.72,.15,.15,.46,.012,TAN);b.at(x,0,s*1.86);K.jack(b,d-.12,TAN);b.pop();b.bar([x,d-.26,s*1.75],[x+(x<0?.55:-.55),d-.26,s*1.30],.022,TAN2,6)}
    // landing legs under the neck
    b.box(2.95,.72,s*.62,.15,1.1,.15,.012,TAN);b.box(2.95,.34,s*.62,.11,.6,.11,.008,STEEL);b.box(2.95,.03,s*.62,.34,.06,.34,.010,TAN2);b.bar([2.95,.75,s*.62],[3.7,n-.25,s*.55],.024,TAN2,6);
    b.box(-5.12,d-.2,s*1.05,.04,.22,.42,.008,TAN2);for(const[z,m]of[[.12,RED],[0,MAT.brass],[-.12,RED]])b.at(-5.145,d-.2,s*1.05+z,0,PI,0).cyl(0,.025,.05,m,12,.006).pop();
    b.box(.35,d-.38,s*1.02,1.3,.44,.50,.018,TAN);b.box(.35,d-.38,s*1.275,1.18,.34,.016,.008,TAN2);for(const x of[0,.7])b.box(x,d-.30,s*1.29,.06,.10,.02,.004,STEEL);
  }
  b.box(-1.55,d-.01,0,7.1,.04,2.62,.008,TAN);b.box(3.62,n-.02,0,2.75,.04,2.42,.008,TAN);b.at(2.12,(d+n)/2-.01,0,0,0,.85).box(0,0,0,.60,.035,2.42,.006,TAN2).pop();
  for(const x of[-5.10,-1.3,1.95,4.98])b.box(x,(x>3?n:d)-.17,0,.10,.26,2.3,.012,TAN2);
  // axles, springs, air tanks, brake pots, king pin, hoses
  for(const x of[-3.6,-2.3]){b.at(x,.53,0,0,-PI/2,0).cyl(-1.1,1.1,.075,DARK,12).pop();for(const s of[-1,1]){b.box(x,.64,s*.52,.62,.06,.09,.008,DARK);b.box(x,.72,s*.52,.12,.14,.12,.008,DARK);b.at(x+.2,.62,s*.34).cyl(0,.16,.10,DARK,14).pop()}}
  for(const z of[-.2,.2])b.at(-1.0,d-.42,z).cyl(-.45,.45,.12,TAN2,16,.03).pop();b.post(4.55,n-.42,0,.06,.14,STEEL,14);b.box(4.4,n-.31,0,1.0,.03,1.0,.008,STEEL);
  for(const z of[-.22,0,.22]){b.box(5.04,n-.16,z,.05,.09,.09,.008,z?RED:DARK);b.tube([[5.05,n-.16,z],[5.12,n-.45,z*.8],[4.95,n-.75,z*.5],[4.8,n-.5,z*.3]],.016,RUB,5,10)}
  b.box(-5.15,d-.42,0,.08,.10,1.9,.01,TAN2);for(const z of[-.5,.5])b.box(-5.12,d-.33,z,.05,.2,.07,.006,TAN2);
}
const wheel=b=>{b.at(0,0,0,0,PI/2,0);for(const s of[-1,1])b.at(s*.165,0,0).lathe([[-.14,.27],[-.145,.40],[-.12,.50],[-.09,.53],[-.035,.53],[-.03,.515],[.03,.515],[.035,.53],[.09,.53],[.12,.50],[.145,.40],[.14,.27]],26,RUB).lathe([[.12,.28],[.10,.24],[s>0?.02:.09,.17],[s>0?.02:.09,0]],22,TAN2).pop();b.cyl(-.16,.34,.11,TAN2,16,.02);for(let i=0;i<8;i++){const a=i*PI/4;b.at(.20,cos(a)*.19,sin(a)*.19).cyl(0,.03,.018,STEEL,6,.004).pop()}b.pop()};

// everything on the launcher trailer that stays still: slew ring, electronics, generator on the neck
function launcherBase(b){
  b.post(TX,DECK-.02,LZ,.86,.07,TAN2,36,.012);b.post(TX,DECK+.04,LZ,.76,.09,DARK,36,.010);for(let i=0;i<24;i++){const a=i/24*2*PI;b.post(TX+cos(a)*.81,DECK+.05,LZ+sin(a)*.81,.020,.022,STEEL,6,.004)}
  // electronics module in front of the turntable
  const ex=LX+1.52;b.box(ex,DECK+.05,LZ,.95,.08,2.0,.012,DARK);b.box(ex,DECK+.56,LZ,.90,.96,1.95,.022,TAN);b.box(ex,DECK+1.055,LZ,.96,.04,2.02,.010,TAN2);
  onWall(b,'right',ex,DECK+.56,LZ+.975,b=>{b.box(0,0,.012,.74,.80,.024,.010,TAN2);b.box(0,.16,.03,.56,.34,.014,.006,TAN);for(const x of[-.18,.18])b.box(x,-.22,.034,.10,.14,.02,.005,DARK);for(const y of[-.28,.28])b.post(-.37,y-.05,.026,.014,.10,STEEL,7,.003)});
  onWall(b,'left',ex,DECK+.56,LZ-.975,b=>K.louvre(b,.62,.60,DARK,TAN2));
  for(const s of[-1,1])K.torus(b,ex+s*.3,DECK+1.10,LZ+s*.6,.055,.013,STEEL,0,0,0,10);
  // 15 kW generator on the neck, with its fuel tank and exhaust
  const g=LX+3.55,y=NECK;b.box(g,y+.05,LZ,2.3,.10,1.9,.012,DARK);b.prism([[g-1.1,y+.10],[g+1.1,y+.10],[g+1.1,y+1.0],[g+1.0,y+1.13],[g-1.0,y+1.13],[g-1.1,y+1.0]],LZ-.80,LZ+.80,.025,TAN);
  for(const f of['right','left']){const s=f==='right'?1:-1;onWall(b,f,g,y+.55,LZ+s*.80,b=>{for(const x of[-.72,0])b.box(x,.02,.012,.66,.78,.024,.012,TAN);b.at(-.72,.16,.022);K.louvre(b,.46,.28,DARK,TAN2,4);b.pop();for(const x of[-.44,.28])b.box(x,-.05,.03,.045,.13,.02,.005,DARK);b.at(.70,.05,.004);b.box(0,0,.012,.56,.66,.03,.010,TAN2);b.box(-.08,.14,.03,.26,.18,.01,.004,GLASS);for(const x of[-.18,0,.18])b.at(x,-.14,.024,0,-PI/2,0).cyl(0,.035,.026,x?DARK:RED,10,.004).pop();b.pop();for(const x of[-1.04,-.39,.33])for(const y of[-.28,.32])b.post(x+.02,y-.04,.024,.012,.08,STEEL,7,.003)})}
  onWall(b,'front',g+1.1,y+.56,LZ,b=>K.louvre(b,1.1,.66,DARK,TAN2));b.post(g-.55,y+1.12,LZ-.35,.055,.34,DARK,14,.006);b.at(g-.55,y+1.45,LZ-.35,0,PI,.6).cyl(-.02,.18,.055,DARK,14,.004).pop();b.post(g+.55,y+1.12,LZ+.42,.07,.05,TAN2,16);b.box(g+.1,y+1.14,LZ,.9,.03,.7,.010,TAN2);for(const s of[-1,1])K.torus(b,g+s*.85,y+1.17,LZ,.06,.014,STEEL,0,0,0,12);
  // extinguisher, cable loops and a step
  b.post(LX+2.22,NECK,LZ+.98,.07,.42,RED,14,.03);b.at(LX+2.25,NECK+.35,LZ-1.05);for(let i=0;i<4;i++)K.torus(b,0,0,i*.028-.05,.22,.013,RUB);b.pop();
  for(let i=0;i<4;i++)b.tube([[ex-.45,DECK+.3,LZ-.3+i*.12],[ex-.75,DECK+.10,LZ-.3+i*.12],[TX+1.3,DECK+.06,LZ-.2+i*.09],[TX+.8,DECK+.06,LZ-.15+i*.08]],.022,i%2?RUB:STRAP,6,14);
}

// the platform that turns on the ring, with the hinge brackets at its back
function turntable(b){const y=DECK+.13,x0=LX-4.72,x1=LX-.35;
  b.post(TX,y,LZ,.80,.07,TAN2,36,.012);
  for(const s of[-1,1]){b.prism([[x0,y+.07],[x1,y+.07],[x1,y+.20],[x1-.35,y+.33],[x0,y+.33]],LZ+s*.78-.08,LZ+s*.78+.08,.014,TAN);
    // hinge bracket with its pin
    b.prism([[H[0]-.28,y+.32],[H[0]+.38,y+.32],[H[0]+.13,H[1]+.10],[H[0]-.13,H[1]+.10]],LZ+s*.60-.035,LZ+s*.60+.035,.010,TAN2);b.at(H[0],H[1],LZ+s*.60,0,-PI/2,0).cyl(-.12,.12,.055,STEEL,16,.006).pop();
    // lower pins of the rams
    for(const q of[-.10,.10])b.prism([[P[0]-.20,y+.16],[P[0]+.20,y+.16],[P[0]+.08,P[1]+.09],[P[0]-.08,P[1]+.09]],LZ+s*.36+q-.018,LZ+s*.36+q+.018,.006,TAN2);b.at(P[0],P[1],LZ+s*.36,0,-PI/2,0).cyl(-.15,.15,.035,STEEL,12,.004).pop();
    b.box(x1-.25,y+.40,LZ+s*.62,.26,.16,.16,.014,RUB)} // rests for the lowered boxes
  for(const x of[x0+.08,P[0],x1-.08])b.box(x,y+.13,LZ,.16,.14,1.5,.012,TAN2);b.box((x0+x1)/2,y+.08,LZ,x1-x0-.2,.03,1.42,.006,TAN2);
  b.box(TX-.75,y+.20,LZ,.62,.20,.42,.016,DARK);b.at(TX-.75,y+.24,LZ,0,-PI/2,0).cyl(.21,.36,.09,DARK,14).pop();
  for(const z of[-.12,.12])b.tube([[TX-.45,y+.2,LZ+z],[P[0]+.1,y+.24,LZ+z*1.4],[P[0]+.25,y+.3,LZ+z*2.4]],.016,RUB,5,10);
}
// frame that carries the four boxes
function cradle(b){const x0=BOX0+.02,L=6.02,y=BOXY;
  for(const s of[-1,1]){b.box(x0+L/2-.2,y-.075,LZ+s*.60,L-.5,.13,.13,.014,TAN2);b.box(H[0]+.04,y-.05,LZ+s*.72,.44,.20,.06,.010,TAN2);
    for(const q of[-.085,.085])b.prism([[Q[0]-.17,y-.02],[Q[0]+.17,y-.02],[Q[0]+.07,Q[1]-.09],[Q[0]-.07,Q[1]-.09]],LZ+s*.36+q-.016,LZ+s*.36+q+.016,.005,TAN2);b.at(Q[0],Q[1],LZ+s*.36,0,-PI/2,0).cyl(-.13,.13,.032,STEEL,12,.004).pop()}
  for(const x of[x0+.35,x0+2.1,Q[0],x0+5.2])b.box(x,y-.05,LZ,.18,.09,2.10,.010,TAN2);
  // tie bars up both sides, with clamps between the boxes
  for(const x of[x0+1.50,x0+4.55])for(const s of[-1,1]){b.box(x,y+.98,LZ+s*1.128,.10,2.0,.035,.008,TAN2);b.box(x,y+.99,LZ+s*1.15,.18,.16,.03,.008,DARK);b.box(x,y-.04,LZ+s*1.10,.14,.10,.10,.010,TAN2)}
  for(const x of[x0+1.50,x0+4.55])b.box(x,y+2.005,LZ,.10,.03,2.28,.008,TAN2);
  // cable trunk up the back, with a plug for each box
  b.box(x0-.09,y+.99,LZ,.07,1.7,.18,.010,DARK);for(const h of[.50,1.49])for(const s of[-1,1])b.tube([[x0-.12,y+h-.1,LZ],[x0-.19,y+h-.05,LZ+s*.16],[x0-.14,y+h+.06,LZ+s*.38],[x0-.05,y+h+.02,LZ+s*.48]],.022,RUB,6,10);
}
// one box: 6.10 x 0.99 x 1.09 m, about its own middle, muzzle to +x
function canister(b){const L=6.10,h=.985,w=1.085;
  b.box(0,0,0,L-.10,h-.11,w-.11,.018,TAN);
  for(let i=0;i<9;i++){const x=-L/2+.06+i*(L-.12)/8,k=i%8?.07:.12;for(const s of[-1,1]){b.box(x,0,s*(w/2-.03),k,h-.02,.06,.012,i%8?TAN:TAN2);b.box(x,s*(h/2-.03),0,k,.06,w-.02,.012,i%8?TAN:TAN2)}}
  for(const s of[-1,1])for(const q of[-1,1])b.box(0,s*(h/2-.045),q*(w/2-.045),L-.16,.06,.06,.010,TAN2);
  // front cover: a thin quilted plate held by a bolted ring. Back: a second cover and the plug
  b.box(L/2-.035,0,0,.05,h-.14,w-.14,.010,FACEPLATE);for(const z of[-.31,0,.31])b.box(L/2-.006,0,z,.014,h-.26,.27,.006,shade(FACEPLATE,.93));onWall(b,'front',L/2-.005,0,0,b=>K.heads(b,[-1,1].flatMap(s=>[-.45,-.15,.15,.45].map(x=>[x,s*(h/2-.045),0])).concat([-1,1].flatMap(s=>[-.25,0,.25].map(y=>[s*(w/2-.045),y,0]))),STEEL,.014,.012));
  b.box(-L/2+.03,0,0,.05,h-.14,w-.14,.010,shade(TAN2,.8));K.torus(b,-L/2,0,0,.36,.02,TAN2,0,PI/2,0,24);b.at(-L/2-.04,.02,-.05).cyl(0,.05,.06,DARK,12).pop();
  for(const s of[-1,1])for(const x of[-1.9,1.9])b.tube([[x-.10,.30,s*(w/2-.06)],[x-.10,.30,s*(w/2-.005)],[x+.10,.30,s*(w/2-.005)],[x+.10,.30,s*(w/2-.06)]],.011,STEEL,5);
}

// flat-faced radar on its trailer, tail forward
const RT=RX+5.0,FT=22*PI/180; // foot of the face, lean of the face
function radarSet(b){
  // equipment shelter
  const x0=RX-2.35,x1=RX+2.55,h=2.15,w=2.55,y=DECK,xm=(x0+x1)/2;b.box(xm,y+.05,RZ,x1-x0,.10,w-.1,.012,DARK);b.box(xm,y+h/2+.08,RZ,x1-x0,h,w,.030,TAN);b.box(xm,y+h+.16,RZ,x1-x0-.1,.03,w-.1,.008,TAN2);
  for(const s of[-1,1]){for(const x of[x0+.06,x1-.06])b.box(x,y+h/2+.08,RZ+s*(w/2-.02),.13,h,.08,.012,TAN2);for(const q of[.14,h+.02])b.box(xm,y+q,RZ+s*(w/2-.01),x1-x0-.1,.09,.06,.010,TAN2)}
  onWall(b,'right',xm,y,RZ+w/2,b=>{b.at(-1.65,.15,0);K.door(b,TAN,TAN2,{w:.8,h:1.75,slit:false,lamp:false});b.pop();for(const x of[-.55,.55]){b.box(x,1.12,.012,.92,1.5,.024,.012,TAN);for(const q of[.6,1.6])b.box(x+.36,q,.03,.05,.13,.02,.005,DARK);b.at(x,1.35,.02);K.louvre(b,.62,.62,DARK,TAN2);b.pop()}b.box(1.80,1.45,.05,.85,.80,.10,.014,TAN2);for(let i=0;i<6;i++)b.at(1.52+(i%3)*.27,1.28+(i>2)*.32,.10,0,-PI/2,0).cyl(0,.05,.06,i===2?RED:DARK,14,.006).pop();b.box(1.8,.58,.03,.8,.55,.05,.01,TAN)});
  onWall(b,'left',xm,y,RZ-w/2,b=>{for(const x of[-1.7,-.6]){b.at(x,1.1,0);K.louvre(b,.9,1.2,DARK,TAN2);b.pop()}b.box(.7,1.1,.012,1.0,1.5,.024,.012,TAN);b.box(1.75,1.1,.012,.85,1.5,.024,.012,TAN);for(const x of[.3,1.4])b.box(x,1.1,.03,.05,.13,.02,.005,DARK)});
  // roof: cooling fans under grilles, lifting eyes, handrail, aerials
  for(const x of[x0+.75,x0+2.0]){const Y=y+h+.17;b.box(x,Y+.12,RZ,1.05,.24,1.7,.018,TAN2);for(const z of[-.42,.42]){b.post(x,Y+.24,RZ+z,.34,.03,TAN2,24,.006);b.post(x,Y+.265,RZ+z,.30,.012,HOLE,22,.002);for(let i=0;i<4;i++){const a=i*PI/4;b.bar([x+cos(a)*.31,Y+.285,RZ+z+sin(a)*.31],[x-cos(a)*.31,Y+.285,RZ+z-sin(a)*.31],.006,STEEL,4)}K.torus(b,x,Y+.285,RZ+z,.17,.006,STEEL,PI/2,0,0,18)}}
  for(const s of[-1,1])for(const x of[x0+.12,x1-.12])K.torus(b,x,y+h+.23,RZ+s*(w/2-.15),.055,.013,STEEL,0,0,0,10);
  b.at(x0+.2,y+h+.16,RZ+.95);K.whip(b,2.6,-.05);b.pop();
  onWall(b,'back',x0,y,RZ,b=>{b.at(.55,0,0);K.ladder(b,.1,h+.25,TAN2,{w:.40});b.pop();b.box(-.5,1.0,.10,.95,1.1,.20,.02,TAN2);b.at(-.5,1.0,.20);K.louvre(b,.7,.8,DARK,TAN2);b.pop()});
  // boxes and a cable reel on the neck
  b.box(RX-3.2,NECK+.36,RZ-.5,.8,.70,1.0,.02,TAN2);b.at(RX-4.05,NECK+.46,RZ+.2,0,PI/2,0);for(const s of[-1,1])b.at(s*.42,0,0).cyl(-.02,.02,.42,TAN2,26,.006).pop();b.cyl(-.40,.40,.27,RUB,24,.02);for(let i=0;i<11;i++)K.torus(b,-.36+i*.072,0,0,.285,.030,i%3?RUB:STRAP,0,PI/2,0,18);b.pop();for(const s of[-1,1])b.box(RX-4.05,NECK+.20,RZ+.2+s*.50,.12,.42,.06,.008,TAN2);

  // the face: a leaning cabinet. Local frame: x out of the face, y up it
  b.at(RT,DECK+.06,RZ,0,0,FT);const W=2.72,HH=3.42,cy=2.02;
  b.box(-.36,HH/2,0,.62,HH,W,.035,TAN);b.box(-.02,HH/2,0,.07,HH-.10,W-.10,.018,TAN2);
  for(const s of[-1,1])b.box(.0,HH/2,s*(W/2-.05),.13,HH,.10,.012,TAN);for(const q of[.05,HH-.05])b.box(.0,q,0,.13,.10,W,.012,TAN);
  // main array, 2.44 m across: a bolted ring round a plate made of narrow strips
  b.at(.012,cy,0);b.lathe([[0,1.30],[.055,1.30],[.065,1.29],[.065,1.235],[.050,1.22]],64,TAN);b.lathe([[.034,1.225],[.034,0]],64,FACEPLATE);
  for(let i=-5;i<=5;i++){const z=i*.205,l=Math.sqrt(1.17**2-z*z);b.box(.036,0,z,.012,l*2,.196,.003,FACEPLATE)}for(let i=0;i<36;i++){const a=i/36*2*PI;b.at(.06,cos(a)*1.265,sin(a)*1.265).cyl(0,.014,.016,STEEL,6,.003).pop()}b.pop();
  // small arrays underneath: identification bar, guidance receiver, and five that cancel jamming
  b.box(.04,.50,.32,.07,.24,1.45,.014,TAN);for(let i=0;i<10;i++)b.box(.08,.50,-.31+i*.14,.014,.17,.10,.005,FACEPLATE);
  const disc=(y,z,r)=>{b.at(.01,y,z).lathe([[0,r+.05],[.05,r+.05],[.06,r+.035],[.06,r],[.045,r-.01],[.045,0]],28,TAN,[TAN,TAN,TAN,TAN,FACEPLATE]).pop()};disc(.48,-.88,.27);
  for(const[y,z]of[[.90,-1.16],[.90,1.16],[3.16,-1.12],[3.16,1.12]])disc(y,z,.12);for(const z of[-.35,.10,.55,1.0])b.box(.03,.22,z,.05,.17,.34,.012,shade(FACEPLATE,.9));
  // back of the cabinet: ribs, waveguide, hinge arms
  for(const z of[-1.0,0,1.0])b.box(-.70,HH/2,z,.08,HH-.3,.10,.012,TAN2);for(const q of[.6,1.7,2.9])b.box(-.70,q,0,.06,.10,W-.3,.010,TAN2);b.box(-.35,HH+.03,0,.40,.06,1.5,.014,TAN2);for(const s of[-1,1])K.torus(b,-.36,HH+.05,s*1.1,.06,.014,STEEL,0,0,0,10);
  for(const s of[-1,1])for(const q of[.5,1.6,2.7])b.box(-.36,q,s*(W/2+.012),.42,.75,.024,.012,TAN2);b.pop();
  // props between the face and the shelter
  const top=[RT-.70-sin(FT)*2.5,DECK+.06+cos(FT)*2.5];for(const s of[-1,1]){b.bar([RT-.75,DECK+.05,RZ+s*1.0],[RT-.85,DECK+.75,RZ+s*1.0],.05,TAN2,8);b.bar([x1-.02,DECK+.35,RZ+s*1.05],[top[0],top[1]-.35,RZ+s*1.05],.045,TAN2,8);b.bar([x1-.02,DECK+.35,RZ+s*1.05],[RT-.95,DECK+.5,RZ+s*1.05],.045,TAN2,8)}
  for(let i=0;i<5;i++)b.tube([[x1-.03,DECK+1.5,RZ-.5+i*.24],[x1+.25,DECK+1.25,RZ-.5+i*.24],[RT-1.18,DECK+1.35,RZ-.5+i*.24]],.032,i%2?RUB:STRAP,6,10);
  b.box(RT-.35,DECK+.05,RZ,.9,.12,2.5,.014,TAN2);
}

const SX=5.15,SZ=3.75; // small search radar
function sentinelBase(b){b.at(SX,S,SZ);
  b.box(0,.62,0,1.7,.10,1.45,.014,TAN2);for(const s of[-1,1]){b.box(0,.52,s*.6,2.4,.12,.09,.010,TAN);b.at(-.05,.42,s*.98,0,PI/2,0);K.tyre(b,.42,.26);b.pop();b.prism([[-.52,.80],[-.36,.92],[.26,.92],[.42,.80],[.42,.84],[.28,.96],[-.38,.96],[-.52,.84]],s*.98-.17,s*.98+.17,.006,TAN);for(const x of[-1.05,1.05]){b.box(x,.52,s*.86,.10,.10,.50,.010,TAN);b.at(x,0,s*1.05);K.jack(b,.56,TAN);b.pop()}}
  b.at(-.05,.42,0,0,-PI/2,0).cyl(-.9,.9,.05,DARK,10).pop();b.prism([[1.2,.46],[2.0,.44],[2.0,.52],[1.2,.58]],-.05,.05,.008,TAN);K.torus(b,2.05,.48,0,.07,.02,STEEL,PI/2,0,0,14);b.post(1.75,0,0,.035,.5,STEEL,10);b.box(1.75,.02,0,.2,.04,.2,.008,DARK);
  b.box(-.62,.92,0,.42,.50,1.15,.02,TAN);onWall(b,'back',-.83,.92,0,b=>K.louvre(b,.8,.34,DARK,TAN2));b.post(.12,.66,0,.36,.10,TAN2,26,.010);b.post(.12,.75,0,.26,.34,TAN,24,.012);b.post(.12,1.08,0,.32,.07,DARK,26,.008);b.pop();
}
function sentinelHead(b){b.at(0,S+1.16,0);b.post(0,0,0,.34,.08,TAN2,26,.010);b.box(-.05,.17,0,.85,.18,.75,.02,TAN2);for(const s of[-1,1])b.prism([[-.42,.22],[.34,.22],[.22,1.05],[.05,1.05]],s*.40-.03,s*.40+.03,.010,TAN2);
  b.box(-.34,.62,0,.40,.66,.70,.022,TAN);b.at(-.54,.62,0,0,-PI/2,0);K.louvre(b,.5,.42,DARK,TAN2);b.pop();
  b.at(.30,1.10,0,0,0,.14);b.box(0,0,0,.20,1.75,1.18,.028,TAN);b.box(.108,0,0,.022,1.62,1.05,.008,FACEPLATE);for(let i=0;i<15;i++)b.box(.122,-.75+i*.107,0,.012,.075,1.0,.004,shade(FACEPLATE,i%2?.94:1));for(const z of[-.45,0,.45])b.box(-.115,0,z,.05,1.5,.06,.008,TAN2);b.box(.02,.96,0,.16,.15,1.35,.016,TAN2);for(let i=0;i<8;i++)b.box(.108,.96,-.58+i*.166,.014,.10,.12,.004,FACEPLATE);b.pop();
  b.pop()}

function yard(b){
  // gate: posts, a lowered arm with a counterweight, a stop sign without words, wire coils
  const gx=7.15;for(const s of[-1,1])b.box(gx,S+.55,s*2.02,.20,1.1,.20,.02,CONCRETE);b.box(gx,S+1.16,-2.02,.24,.16,.22,.014,DARK);for(let i=0;i<8;i++)b.at(gx,S+1.17,-1.80+i*.5).box(0,0,0,.05,.09,.5,.004,i%2?WHT:RED).pop();b.box(gx,S+1.17,-2.36,.18,.24,.28,.02,DARK);b.box(gx,S+1.17,2.06,.14,.10,.10,.01,STEEL);
  for(const[z,w]of[[-3.9,3.2],[3.9,3.2]])for(let i=0;i<w/.13;i++)K.torus(b,7.42,S+1.37+.24,z-w/2+i*.13,.23,.006,STEEL,(i%2?.16:-.16),0,0,10);
  for(const z of[-2.55,2.55]){b.at(6.55,S-.02,z);K.bollard(b,TAN2);b.pop()}
  // guard position of sandbags beside the gate, with crates behind it
  K.sandbags(b,[[6.55,-3.0],[4.75,-3.0]],6,{y:S,seed:3,mat:BAGCLOTH});K.sandbags(b,[[6.7,-3.15],[6.7,-5.2]],8,{y:S,seed:4,mat:BAGCLOTH});
  for(const[x,z,w,h,d,m,y,r]of[[4.95,-5.15,1.1,.45,.6,OLV,0,.05],[4.95,-5.15,1.0,.36,.5,CAN2,.45,-.06],[3.75,-5.1,.9,.6,.7,TAN2,0,-.08],[-6.2,-.1,.9,.55,.8,OLV,0,.05],[-6.2,-.1,.8,.4,.6,CAN2,.55,-.1],[2.95,5.0,1.2,.62,.7,OLV,0,.06],[2.95,5.0,1.0,.42,.55,TAN2,.62,-.05]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const[x,z]of[[-6.3,-4.95],[-5.65,-5.1],[1.75,5.05]])K.barrel(b,x,S,z,OLV);for(let i=0;i<4;i++){b.at(-.85+i*.02,S,4.75+i*.20);K.jerryCan(b,i%2?OLV:shade(OLV,.8));b.pop()}
  // steps up to the radar shelter
  b.at(RX-1.55-.0,S,RZ+2.35,0,PI/2,0);K.stairs(b,6,TAN2,DARK,{rise:.20,run:.17,w:.72,rails:[1]});b.pop();
  // cables on the ground: generator to both trailers, search radar to the lane
  K.cables(b,[[-4.6,4.4],[-4.9,2.6],[-4.6,1.1]],S,4);K.cables(b,[[-4.6,-1.15],[-4.75,-1.5],[-5.2,-1.75]],S,4);K.cables(b,[[1.0,1.1],[1.4,2.2],[3.2,4.5],[4.2,4.25]],S,3);K.cables(b,[[1.0,-1.15],[.9,-1.6],[.4,-2.2]],S,3);
  // flag pole
  b.post(5.9,S-.05,-4.75,.20,.28,CONCRETE,18,.03);b.post(5.9,S+.2,-4.75,.05,7.2,shade(WHT,.7,{r:.5}),14,.01);b.post(5.9,S+7.4,-4.75,.08,.11,MAT.brass,12,.05);b.bar([5.96,1.2,-4.75],[5.96,7.4,-4.75],.006,STRAP,4);
  b.at(5.85,S+5.75,-4.75,0,-.95,0);K.flag(b,2.4,1.35,(u,v)=>u<.4&&v>6/13?NAVY:Math.floor(v*13)%2?CLOTHWHITE:STRIPE,20,13,[...Array(9).keys()].flatMap(r=>[...Array(r%2?5:6).keys()].map(c=>[.4*(c+(r%2?1:.5))/6,6/13+7/13*(r+.5)/9,.045])));b.pop();
}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  const copies=(name,g,list,to=root,o=[0,0,0])=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x-o[0],y-o[1],z-o[2]);m.rotation.y=r;to.add(m)});
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  root.add(mk(shape(slab),'slab'));copies('basket_wall',shape(b=>K.basketWall(b,5,{seed:2,lip:true})),[[-5.18,S,-6.3],[.40,S,-6.3,PI],[-5.18,S,6.3],[.40,S,6.3,PI],[-7.42,S,-2.88,PI/2],[-7.42,S,2.88,PI/2],[-7.42,S+1.40,-3.4,PI/2]]);
  copies('basket_end',shape(b=>K.basketWall(b,3,{seed:7,lip:true})),[[4.90,S,-6.3],[4.90,S,6.3],[7.42,S,-3.95,PI/2],[7.42,S,3.95,PI/2]]);
  copies('trailer',shape(trailer),[[LX,S,LZ],[RX,S,RZ,PI]]);copies('wheel',shape(wheel),[[LX,LZ,1],[RX,RZ,-1]].flatMap(([x,z,k])=>[-3.6,-2.3].flatMap(a=>[1,-1].map(s=>[x+a*k,S+.53,z+s*.90,s>0?PI:0]))));
  root.add(mk(shape(radarSet),'radar_set'),mk(shape(launcherBase),'launcher_base'));
  // launcher: turntable, then the frame with the boxes, then the rams
  const T=[TX,0,LZ],table=K.hinged(root,mk(shape(turntable),''),'launcher_turntable',T),HP=[H[0],H[1],LZ],lift=K.hinged(table,mk(shape(cradle),''),'launcher',HP,T);
  copies('missile_box',shape(canister),[0,1].flatMap(j=>[-1,1].map(s=>[BOX0+3.05,BOXY+.495+j*.99,LZ+s*.547])),lift,HP);
  const moving=[{node:table,name:'launcher_turntable',axis:[0,1,0],limits:[-110,110],moves:{doors:TURN}},{node:lift,name:'launcher',axis:[0,0,1],limits:[0,38],moves:{doors:LIFT}}];
  const along=f=>shape(b=>{b.at(0,0,0,0,0,RAM.angle);f(b);b.pop()}),barrel=along(b=>{b.cyl(-.07,RAM.down-.22,.085,TAN2,18,.01);b.cyl(RAM.down-.30,RAM.down-.20,.10,DARK,18,.01);b.at(0,0,0,0,-PI/2,0).cyl(-.075,.075,.075,TAN2,14).pop()}),rod=along(b=>{b.cyl(-RAM.down+.16,0,.048,shade(WHT,.55,{r:.25,m:.8}),14,.004);b.at(0,0,0,0,-PI/2,0).cyl(-.06,.06,.07,TAN2,14).pop()});
  for(const[s,n]of[[1,'right'],[-1,'left']])for(const[part,g,p,from,to]of[['ram',barrel,P,T,table],['ram_rod',rod,Q,HP,lift]]){const name=`${part}_${n}`,o=new THREE.Group(),m=mk(g,name+'_mesh');o.name=name;o.position.set(p[0]-from[0],p[1]-from[1],LZ+s*.36-from[2]);o.add(m);to.add(o);const k=part==='ram'?RAM.barrel:RAM.rod,v=k.map(a=>a[1]);moving.push({node:o,name,axis:[0,0,1],limits:[Math.min(0,...v),Math.max(0,...v)],moves:{doors:k}})}
  root.add(mk(shape(sentinelBase),'search_radar_base'));const spin=new THREE.Group();spin.name='radar';spin.position.set(SX+.12,0,SZ);spin.rotation.y=.4;spin.add(mk(shape(sentinelHead),'radar_mesh'));root.add(spin);
  copies('generator',shape(b=>K.generator(b,TAN,TAN2)),[[-3.45,S,5.05,PI]]);
  root.add(mk(shape(yard),'yard'));copies('floodlight',shape(b=>K.floodlight(b,4.4,TAN2)),[[-6.55,S,5.35,-.7],[3.6,S,-5.45,.5]]);
  // markings
  const ink='#1c1b18',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(t,w,h,x,y,z,r,seed,to=root,o=[0,0,0])=>{const d=decal(text(t),w,h,256,seed);d.position.set(x-o[0],y-o[1],z-o[2]);d.rotation.y=r;to.add(d)};
  put('LS-1',.50,.21,LX+3.55,NECK+.42,LZ+.8255,0,3);put('RS-1',.72,.30,(RX-2.35+RX+2.55)/2+1.8,DECK+.58,RZ+1.3305,0,5);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(8.3,0,0);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,radars:[{node:spin,name:'radar',axis:'y',speed:3.1}]}}
