// USA Field Hospital: heals soldiers and refills squads that lost men. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at forward hospitals: air-frame tents 10 m long joined by a corridor,
// 20-foot containers with walls that fold out, cooling units with fabric ducts, a covered ambulance bay, a raised water tank and a generator.
import * as THREE from 'three';
import {PAINT,MAT} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'usa-hospital',name:'Field Hospital',faction:'usa',kind:'building',
  what:'Hospital. Heals soldiers and refills squads that lost men',place:110,
  size:{hull:20.6,width:18.4},  // our own design size: the concrete slab
  contact:[10.3,9.2],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:26,look:2.7,soft:2.2},
  sources:['https://www.dla.mil/Portals/104/Documents/TroopSupport/CloTex/shelters/basex/V00-010-670.pdf','https://unicat.msf.org/cat/product/12947','https://unicat.msf.org/cat/product/12988','https://www.rheinmetall.com/en/products/mobile-functional-spaces-and-shelters/zeppelin-shelter?utm_id=17388364'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'An original design, not a real hospital. The big tent (10.03 x 6.65 x 3.33 m), the containers (6.06 x 2.44 x 2.59 m), the beds (2.00 x 0.75 m) and the stretchers follow published sizes. Everything else is our own estimate',
    'Only the ward behind the double doors has an inside. The second tent, the corridor and the containers are closed',
    'The other doors, the tent flaps and the fold-out container walls do not move',
    'No patients or staff are shown, and there is no ambulance in the bay yet',
    'Lamps are pale surfaces. They do not give off light',
    'The flag and the tents do not move in the wind',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const BAGCLOTH=on(K.SANDBAG,CANVAS);
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK,LAMP,CLEAN,SHEET}=K,{PI,sin,cos,min,max,abs}=Math,NAVY=shade(GLASS,2.0,{r:.95,m:0}),STRIPE=shade(RED,1.25,{r:.95}),CLOTHWHITE=shade(WHT,.85,{r:.95});
const SKIN=on(mix(PAINT.usa.main,CANV,.30,{r:.95,p:.22}),CANVAS),RIB=shade(SKIN,.86),HEM=on(shade(CANV,.80),CANVAS),HOSE=mix(SKIN,WHT,.22,{r:.93});

// ---------- the main sizes
const S=.16,CLEAR=3;                                    // top of the slab
const TL=2.5,TX0=-3.9,DZ=-1.6,TZ2=5.2;          // tent section length, back end of the tents, middle lines of the ward and the second tent
const X1=TX0+4*TL,X2=TX0+3*TL;                  // front ends: ward 10 m long, second tent 7.5 m
const T=K.arch(6.65,3.33),C=K.arch(2.5,2.62);   // tent and corridor outlines
const CX=-5.12;                                 // middle line of the corridor
const PX=X1+.62,DW=2.4,DH=2.28;                 // entrance: front face, width and height of the doorway
const BZ0=-8.95,BZ1=-5.15,BX0=-3.75,BX1=4.6,BH=3.3; // ambulance bay: posts left and right, back, front, height at the edge
const bulge=x=>.055*max(0,cos(x/1.25*2*PI))**3-.018*(1-cos(x/1.25*2*PI))/2; // air ribs every 1.25 m with the cloth pulled in between

function slab(b){
  b.prism([[-10.3,-.7],[10.3,-.7],[10.3,.02],[9.7,S],[-10.3,S]],-9.2,9.2,.03,CONCRETE);
  for(const x of[-6.35,1.2,6.9])b.box(x,S+.001,0,.03,.006,18.3,.001,CONCRETE_DARK);for(const z of[-5.02,1.85])b.box(-.3,S+.001,z,19.9,.006,.03,.001,CONCRETE_DARK);
  // painted lane into the ambulance bay, drain, wheel stops
  for(const z of[BZ0+.22,BZ1-.22])for(let i=0;i<9;i++)b.box(-2.6+i*1.45,S+.003,z,.95,.008,.12,.002,shade(WHT,.62,{r:.95}));
  for(const z of[-8.05,-6.05])b.box(-2.55,S+.07,z,.22,.14,1.1,.03,shade(WHT,.5,{r:.9}));
  b.box(5.25,S+.004,-7.05,.28,.014,3.5,.003,DARK);for(let i=0;i<24;i++)b.box(5.25,S+.010,-8.7+i*3.3/23,.22,.012,.05,.002,STEEL);
  // cable covers
  for(const[x,z,l,r]of[[-6.7,-4.6,1.3,0],[6.6,4.9,3.0,0]])b.at(x,S,z,0,r,0).box(0,.03,0,.30,.06,l,.012,TAN2).pop();
}

// one length of air-frame tent, open at both ends: the skin with two air ribs, seams, a window each side, ropes and the hem
function section(A,L,{win=true}={}){const b=new Builder();b.at(0,S,0);
  const f=(o=0)=>(u,v)=>{const x=(u-.5)*L,[y,z]=A.at(v,bulge(x)+o);return[x,y,z]};K.surface(b,f(),24,30,SKIN);
  for(const q of[.0,1])for(const x of[-L/2+.012])b.tube([...Array(25).keys()].map(i=>{const[y,z]=A.at(i/24,.012);return[x,y,z]}),.022,RIB,5,36);
  for(const s of[-1,1]){const e=A.w/2;b.box(0,.05,s*(e+.03),L-.02,.10,.09,.02,HEM);
    // straps from the ribs to the ground plates
    for(const x of[-L/4*1.0-.0,L/4]){const v=s>0?.20:.80,[y,z]=A.at(v,.05);if(win){b.bar([x,y,z],[x,.03,s*(e+.30)],.009,STRAP,4);b.box(x,.015,s*(e+.30),.13,.03,.13,.006,STEEL);b.box(x,y,z,.09,.10,.04,.008,HEM)}}
    if(win){const at=(u,v,o)=>{const x=(u-.5)*.78,[y,z]=A.at(s>0?v:1-v,bulge(x)+o);return[x,y,z]},V=(v0,v1,o)=>(u,v)=>at(s>0?u:1-u,v0+(v1-v0)*v,o);
      K.surface(b,V(.135,.215,.020),4,5,RIB);K.surface(b,(u,v)=>{const p=V(.146,.204,.030)(.08+u*.84,v);return p},4,5,GLASS);
      b.tube([0,.25,.5,.75,1].map(u=>at(u,.228,.065)),.045,HEM,7,10);for(const u of[.2,.8])b.tube([at(u,.215,.02),at(u,.228,.118),at(u,.242,.03)],.010,STRAP,4,6)}}
  b.pop();return b.geometry()}

// closed ends of the tents and the corridor, with their fittings
function ends(b){
  const end=(x,z,holes)=>{b.at(0,S,z);K.tentEnd(b,x,T.top,T.w,SKIN,holes);b.tube([...Array(37).keys()].map(i=>{const[y,q]=T.at(i/36,.02);return[x,y,q]}),.075,RIB,8,54);for(const q of[-2.0,2.0])if(!holes.some(h=>q>h[0]-.1&&q<h[1]+.1))b.at(x,0,q).box(0,T.top(q)/2,0,.05,T.top(q)-.1,.10,.012,RIB).pop();b.pop()};
  end(X1,DZ,[[-1.42,1.42,0,2.50]]);end(X2,TZ2,[[-2.10,-1.50,1.0,1.6],[.55,1.15,1.0,1.6]]);end(TX0+.02,DZ,[]);end(TX0+.02,TZ2,[]);
  // second tent: laced door flap with its rolled cover, a window
  b.at(X2,S,TZ2);b.box(.03,1.05,-.45,.03,2.1,1.25,.012,shade(SKIN,1.06));b.at(.055,0,-.45);for(let i=0;i<12;i++)b.bar([0,.18+i*.155,-.06],[0,.26+i*.155,.06],.006,STRAP,4);b.pop();for(const q of[-1.09,.19])b.box(.045,1.05,q,.03,2.1,.05,.008,HEM);b.at(.10,2.18,-.45).box(0,0,0,.14,.14,1.45,.05,HEM).pop();
  for(const q of[-.95,.05])b.box(.12,2.18,q,.17,.17,.05,.01,STRAP);b.box(.03,1.55,2.0,.03,.62,.80,.01,RIB);b.box(.045,1.55,2.0,.015,.48,.66,.004,GLASS);b.pop();
  // corridor ends: a stiff panel with a door for people. The right one is the way to the wards for walking patients
  b.at(CX,S,0);for(const s of[-1,1]){const z=s*8.78;b.at(0,0,z,0,s>0?-PI/2:PI/2,0);K.tentEnd(b,0,C.top,C.w,SKIN);b.tube([...Array(25).keys()].map(i=>{const[y,q]=C.at(i/24,.02);return[0,y,q]}),.06,RIB,7,36);b.pop();b.at(0,0,z,0,s>0?0:PI,0);K.door(b,TAN,TAN2,{w:.95,h:2.0,lamp:false});b.pop()}b.pop();
  // flaps from the corridor into the ambulance bay, held in a frame
  onWall(b,'front',CX+1.22,S,-7.05,b=>{b.box(0,1.13,0,2.2,2.26,.12,.02,TAN2);for(const s of[-1,1]){b.box(s*.50,1.08,.07,.97,2.10,.03,.012,TAN);b.box(s*.50,1.55,.09,.50,.55,.014,.006,GLASS);b.box(s*.50,.35,.09,.85,.40,.012,.005,STEEL);b.box(s*.12,1.05,.10,.04,.40,.03,.006,STEEL)}b.box(0,2.34,.22,2.5,.06,.50,.012,TAN2)});
}

// the stiff entrance module that carries the double doors, its awning, ramp and lamps
function entrance(b){
  const x0=X1-.12,xm=(x0+PX)/2,d=PX-x0,H=2.52;
  for(const s of[-1,1]){b.box(xm,S+H/2,DZ+s*1.42,d,H,.40,.02,TAN);b.box(PX+.02,S+H/2,DZ+s*1.42,.05,H-.1,.30,.012,TAN2);for(const y of[.5,1.25,2.0])b.at(PX+.045,S+y,DZ+s*1.52).cyl(0,.014,.018,STEEL,6,.003).pop()}
  b.box(xm,S+DH+.13,DZ,d,.26,2.86,.02,TAN);b.box(PX+.02,S+DH+.12,DZ,.05,.16,2.5,.012,TAN2);b.box(xm,S+.014,DZ,d,.04,2.44,.006,STEEL);
  // door stops: close the slit between the shut doors and the frame
  for(const q of[-1,1])b.box(PX-.015,S+DH/2+.02,DZ+q*1.165,.09,DH,.13,.006,TAN2);b.box(PX-.015,S+DH-.03,DZ,.09,.10,2.3,.006,TAN2);
  // awning on struts, with a cloth top
  b.loft([[PX-.02,S+2.56,DZ-1.75],[PX+1.35,S+2.42,DZ-1.75],[PX+1.35,S+2.42,DZ+1.75],[PX-.02,S+2.56,DZ+1.75]],[[PX-.02,S+2.64,DZ-1.75],[PX+1.35,S+2.47,DZ-1.75],[PX+1.35,S+2.47,DZ+1.75],[PX-.02,S+2.64,DZ+1.75]],.012,SKIN);
  for(const q of[-1.7,-.57,.57,1.7])b.bar([PX+.02,S+2.54,DZ+q],[PX+1.34,S+2.40,DZ+q],.018,TAN2,6);for(const s of[-1,1])b.bar([PX+.05,S+1.75,DZ+s*1.6],[PX+1.2,S+2.40,DZ+s*1.6],.018,TAN2,6);K.surface(b,(u,v)=>[PX+1.36+.01*sin(u*30),S+2.46-.20*v-.02*abs(sin(u*7*PI))*v,DZ+1.75-u*3.5],42,1,RIB,true);
  // sign board above the awning on its own frame
  for(const s of[-1,1]){b.box(PX-.10,S+3.10,DZ+s*.95,.08,1.25,.08,.01,TAN2);b.bar([PX-.12,S+3.5,DZ+s*.95],[X1-.9,S+3.31,DZ+s*.7],.02,TAN2,6)}b.box(PX-.02,S+3.30,DZ,.07,1.16,2.50,.015,TAN2);
  // ramp with raised edges, mats, door stops, lamps, call box
  b.prism([[PX,S-.01],[PX+.9,S-.01],[PX,S+.045]],DZ-1.3,DZ+1.3,.004,shade(CONCRETE,.85));
  for(const s of[-1,1])onWall(b,'front',PX+.045,S+2.15,DZ+s*1.44,b=>{b.at(0,0,0,0,0,0,.8);K.bulkhead(b);b.pop()});onWall(b,'front',PX+.045,S+1.25,DZ+1.44,b=>{b.box(0,0,.04,.16,.26,.08,.012,DARK);b.box(0,.05,.082,.10,.08,.006,.002,GLASS);b.at(0,-.06,.08,0,-PI/2,0).cyl(0,.02,.022,RED,10,.003).pop()});
  for(const s of[-1,1]){b.at(PX+1.55,S-.05,DZ+s*2.0);K.bollard(b,TAN2);b.pop()}
}

// the ward. White lining and a clean floor, darker further in where little daylight reaches
function ward(b){
  const L=X1-TX0,n=8,I=K.arch(6.25,3.13),k=i=>.58+.055*i;b.at(0,0,DZ);
  for(let i=0;i<n;i++){const x0=TX0+.08+i*(L-.1)/n,x1=x0+(L-.1)/n,q=k(i);K.surface(b,(u,v)=>{const[y,z]=I.at(1-v);return[x0+(x1-x0)*u,S+y,z]},1,22,shade(SHEET,q*1.12));
    b.box((x0+x1)/2,S+.010,0,x1-x0-.004,.016,6.2,.002,mix(shade(CLEAN,q*.72),shade(OLV,q),.12,{r:.92}));b.tube([...Array(19).keys()].map(j=>{const[y,z]=I.at(j/18,-.03);return[x0+.02,S+y,z]}),.035,shade(CLEAN,q*.8),6,27)}
  // back wall with the doors to the corridor
  b.at(0,S,0);K.tentEnd(b,TX0+.10,I.top,I.w,shade(SHEET,.44));onWall(b,'front',TX0+.13,0,0,b=>{K.frame(b,-.95,.95,0,2.15,shade(TAN2,.6),{sill:false});for(const s of[-1,1]){b.box(s*.47,1.07,.02,.92,2.12,.05,.012,shade(CLEAN,.55));b.box(s*.47,1.5,.05,.42,.6,.012,.004,LAMP);b.box(s*.47,.3,.05,.84,.35,.012,.004,shade(STEEL,.8))}b.box(0,2.48,.05,.95,.26,.10,.012,LAMP)});b.pop();
  // lamps and a cable tray along the ridge, air sleeve beside them
  for(const x of[-2.6,-.2,2.2,4.6]){b.at(x,S+3.02,0);K.striplight(b,1.5);b.pop()}
  for(const s of[-1,1])b.tube([[TX0+.2,S+2.62,s*1.25],[1,S+2.60,s*1.25],[X1-.2,S+2.62,s*1.25]],.16,shade(SHEET,.62),12,14);
  // screens between the beds, examination lamps, trolleys, a desk by the door
  for(const[x,s]of[[-2.55,1],[-.15,1],[2.25,-1],[-.15,-1]]){b.at(x-.02,S+.02,s*1.75,0,PI/2,0);K.wardScreen(b,3,mix(shade(SHEET,.62),shade(CAN2,1.4),.15),{w:.66});b.pop()}
  for(const[x,s]of[[.75,1],[3.2,-1],[-1.65,-1]]){b.at(x,S+.02,s*2.45);b.post(0,0,0,.18,.04,CLEAN,16,.01);b.post(0,.03,0,.014,1.75,CLEAN,8,.002);b.bar([0,1.76,0],[-.45,1.98,-s*.30],.012,CLEAN,6);b.at(-.48,1.93,-s*.32,.25*s,0,PI/2).lathe([[.06,0],[.06,.05],[0,.15],[-.012,.15],[-.004,0]],18,CLEAN,[,,,LAMP]).pop();b.pop()}
  b.at(4.72,S+.02,2.25);b.box(0,.40,0,1.3,.76,.62,.015,shade(CLEAN,.75));b.box(0,.80,0,1.4,.04,.72,.010,shade(CANV,.9));b.box(.25,1.02,.05,.42,.30,.03,.008,DARK);b.box(.25,1.02,.032,.37,.25,.006,.002,shade(GLASS,5));b.box(.25,.84,.05,.18,.04,.14,.006,DARK);b.box(-.35,.835,-.12,.30,.03,.22,.004,SHEET);for(const x of[-.42,0,.42])b.box(x,.45,-.318,.36,.55,.014,.006,shade(CLEAN,.62));b.pop();
  // steel cabinets with glass doors at the back, bottles, a trolley with steel trays
  for(const s of[-1,1]){b.at(TX0+.42,S+.02,s*1.9);b.box(0,.95,0,.46,1.9,.95,.014,shade(CLEAN,.62));b.box(.235,1.28,0,.012,1.05,.82,.004,shade(GLASS,2));for(let j=0;j<3;j++)for(let i=0;i<5;i++)b.box(.246,.92+j*.34,-.32+i*.16,.008,.10+((i*3+j*5)%4)*.035,.09,.003,[SHEET,shade(OLV,1.5),CLEAN,shade(MAT.brass,1.2)][(i+j)%4]);b.box(.238,.40,0,.014,.62,.82,.006,shade(CLEAN,.55));b.pop()}
  for(const[x,z]of[[2.35,.0],[-2.2,-.35]]){b.at(x,S+.02,z);for(const u of[-1,1])for(const v of[-1,1]){b.bar([u*.32,.08,v*.2],[u*.32,.90,v*.2],.012,STEEL,6);b.at(u*.32,.045,v*.2).cyl(-.012,.012,.045,DARK,9,.003).pop()}for(const y of[.28,.86])b.box(0,y,0,.70,.025,.46,.006,STEEL);b.box(-.12,.90,0,.34,.05,.26,.01,shade(STEEL,1.7));b.box(.2,.91,.05,.16,.10,.18,.008,SHEET);for(let i=0;i<3;i++)b.post(.10+i*.08,.875,-.13,.028,.12,i%2?shade(MAT.brass,1.1):CLEAN,9,.004);b.box(0,.36,0,.5,.14,.32,.01,shade(OLV,1.2));b.pop()}
  b.pop();
}

// ambulance bay: steel frame, stretched cloth roof, kept clear for a vehicle 3 m high
function canopy(b){
  const zm=(BZ0+BZ1)/2,w=BZ1-BZ0,xs=[BX0+.1,-.95,1.8,BX1-.1],roof=(x,v,o=0)=>{const t=v*2-1,e=(x-xs[0])/(2.75);return[x,S+BH+.62*(1-t*t)+o-.05*abs(sin(e*PI))*(1-t*t*.6),zm-t*(w/2+.16)]};
  K.surface(b,(u,v)=>roof(BX0-.05+u*(BX1-BX0+.15),v),36,14,SKIN);K.surface(b,(u,v)=>roof(BX0-.05+(1-u)*(BX1-BX0+.15),v,-.025),36,14,shade(SKIN,.7));
  for(const x of xs){for(const z of[BZ0+.03,BZ1-.03]){b.box(x,S+BH/2,z,.10,BH,.10,.012,TAN2);b.box(x,S+.02,z,.24,.04,.24,.008,TAN2);for(const q of[-1,1])b.at(x+q*.085,S+.04,z).post(0,0,.07,.014,.025,STEEL,6,.003).pop();if(x>-2&&x<3)b.bar([x,S+BH-.55,z],[x,S+BH-.02,z+(z<zm?.5:-.5)],.022,TAN2,6)}
    b.tube([...Array(13).keys()].map(i=>roof(x,i/12,-.07)),.035,TAN2,7,18)}
  for(const z of[BZ0+.03,BZ1-.03]){b.box((BX0+BX1)/2,S+BH-.02,z,BX1-BX0,.12,.08,.012,TAN2);b.bar([xs[0],S+.3,z],[xs[1],S+BH-.2,z],.012,STEEL,5);b.bar([xs[1],S+.3,z],[xs[0],S+BH-.2,z],.012,STEEL,5)}
  // scalloped edges, wind wall on the outer side at the back, height board in front
  for(const s of[0,1])K.surface(b,(u,v)=>{const x=BX0-.05+(s?1-u:u)*(BX1-BX0+.15),p=roof(x,s);return[x,p[1]-v*(.20+.07*abs(sin(u*12*PI))),p[2]+(s?-.01:.01)]},48,1,RIB,true);
  K.surface(b,(u,v)=>[xs[0]+(1-u)*2.7,S+.25+v*2.7,BZ0-.03+.03*sin(u*9)*sin(v*PI)],16,6,SKIN,true);for(const y of[.25,1.6,2.95])b.bar([xs[0],S+y,BZ0-.03],[xs[1],S+y,BZ0-.03],.012,STRAP,5);
  b.box(BX1+.06,S+BH+.02,zm,.05,.26,w-.2,.012,TAN2);for(let i=0;i<8;i++)b.box(BX1+.09,S+BH+.02,zm-1.55+i*.44,.012,.17,.24,.003,i%2?DARK:shade(WHT,.75));
  // lamps, oxygen bottles in a rack, hand rail to the doors, a stores box
  for(const x of[-2.3,.4,3.1]){b.at(x,S+BH+.42,zm);K.striplight(b,1.3);b.pop()}
  b.at(-3.35,S,-5.55);b.box(0,.05,0,.75,.06,.42,.008,DARK);for(let i=0;i<3;i++){b.post(-.24+i*.24,.08,0,.10,1.15,[shade(OLV,1.6),shade(WHT,.6),shade(OLV,1.6)][i],16,.04);b.post(-.24+i*.24,1.22,0,.035,.13,STEEL,8,.01)}for(const y of[.5,1.0])b.box(0,y,.13,.78,.04,.02,.004,STEEL);b.pop();
}

function yard(b){
  // cooling hoses into the second tent, and the lead back to the cooling units
  for(const[z,q]of[[3.40,3.4],[6.05,6.05]]){K.duct(b,[[5.95,S+.95,z],[5.35,S+.85,z],[4.6,S+1.15,(z+q)/2],[X2+.0,S+1.3,q]],.25,HOSE);K.torus(b,X2+.03,S+1.3,q,.27,.035,HEM,0,PI/2,0,20)}
  // field generator, raised water tank, fuel
  b.at(-7.15,S,-7.0,0,PI/2,0);K.generator(b,TAN,TAN2);b.pop();
  b.at(-9.1,S,-7.1);for(const x of[-.72,.72])for(const z of[-.72,.72]){b.bar([x*1.12,.02,z*1.12],[x,2.7,z],.05,TAN2,8);b.box(x*1.12,.02,z*1.12,.26,.04,.26,.008,TAN2)}
  for(const y of[.9,1.9])for(let i=0;i<4;i++){const a=i*PI/2,k=.80-(y/2.7-.0)*.08,p=t=>[cos(a)*k-sin(a)*k*t,y,sin(a)*k+cos(a)*k*t];b.bar(p(-1),p(1),.022,TAN2,5)}for(let i=0;i<4;i++){const a=i*PI/2,p=(t,y)=>{const k=.80-y/2.7*.08;return[cos(a)*k-sin(a)*k*t,y,sin(a)*k+cos(a)*k*t]};b.bar(p(-1,.9),p(1,1.9),.013,STEEL,5);b.bar(p(1,.9),p(-1,1.9),.013,STEEL,5)}
  b.box(0,2.74,0,1.9,.10,1.9,.015,TAN2);b.at(0,2.80,0,0,0,PI/2).lathe([[0,0],[0,.86],[.03,.88],[.48,.88],[.50,.90],[.54,.90],[.56,.88],[1.02,.88],[1.04,.90],[1.08,.90],[1.10,.88],[1.52,.88],[1.56,.85],[1.78,.22],[1.80,0]],30,TAN).pop();b.post(0,4.58,0,.20,.07,TAN2,16,.02);
  b.tube([[.55,2.78,.55],[.55,2.4,.6],[.55,.5,.95],[.55,.25,1.0],[1.2,.12,1.3],[2.2,.10,2.1]],.04,DARK,8,24);K.torus(b,.55,1.15,.93,.08,.012,RED,PI/2,0,0,14);onWall(b,'front',.90,0,0,b=>K.ladder(b,.1,4.3,TAN2,{w:.38}));b.pop();
  for(const[x,z]of[[-9.7,-5.2],[-9.05,-5.35]])K.barrel(b,x,S,z,OLV);b.at(-8.45,S,-5.2);K.jerryCan(b,OLV);b.pop();
  // sandbags on the tent's foot along the open side, and round the corridor's end
  K.sandbags(b,[[-3.6,8.92],[3.5,8.92]],1,{y:S,seed:6,seg:7,mat:BAGCLOTH});K.sandbags(b,[[X2+.32,2.5],[X2+.32,3.9]],2,{y:S,seed:16,seg:7,mat:BAGCLOTH});K.sandbags(b,[[X2+.32,6.6],[X2+.32,8.2]],2,{y:S,seed:19,seg:7,mat:BAGCLOTH});
  // stores under a sheet, crates, folded stretchers in a rack by the door
  for(const[x,z,w,h,d,m,y,r]of[[4.7,2.35,.9,.42,.6,OLV,0,.06],[4.7,2.35,.8,.36,.5,CAN2,.42,-.05],[8.7,3.05,1.1,.55,.75,TAN2,0,.1],[8.65,3.0,.9,.40,.6,OLV,.55,-.05],[8.8,7.6,1.0,.6,.7,OLV,0,-.08],[7.7,7.75,.9,.45,.6,CAN2,0,.12]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const z of[1.42,1.72])for(const x of[X1+.18]){b.at(x+.12,S+.12,z,0,0,PI/2-.10).at(1.15,0,0);for(const s of[-1,1])b.bar([-1.14,0,s*.05],[1.14,0,s*.05],.017,STEEL,7);b.bag(0,.0,0,1.8,.10,.17,HEM,z*7,12);for(const u of[-.6,0,.6])b.box(u,0,0,.04,.12,.19,.01,STRAP);b.pop().pop()}
  // wash stand with taps, by the entrance
  b.at(7.42,S,1.45);for(const x of[-.55,.55])for(const z of[-.2,.2])b.bar([x,0,z],[x,.86,z],.02,STEEL,6);b.box(0,.86,0,1.3,.16,.50,.02,STEEL);b.box(0,.945,0,1.15,.012,.38,.003,shade(STEEL,.45));b.bar([-.55,1.22,-.2],[.55,1.22,-.2],.018,STEEL,7);for(const x of[-.35,0,.35]){b.bar([x,1.22,-.2],[x,1.22,-.04],.012,STEEL,6);b.bar([x,1.22,-.04],[x,1.14,-.04],.012,STEEL,6)}for(const x of[-.55,.55])b.bar([x,.9,-.2],[x,1.22,-.2],.016,STEEL,6);b.bag(0,.40,0,.5,.34,.34,shade(WHT,.45),3,12);b.pop();
  // flag pole
  b.post(8.5,S-.05,-4.65,.22,.30,CONCRETE,18,.03);b.post(8.5,S+.2,-4.65,.05,7.2,shade(WHT,.7,{r:.5}),14,.01);b.post(8.5,S+7.4,-4.65,.085,.12,MAT.brass,12,.05);b.bar([8.56,1.2,-4.65],[8.56,7.4,-4.65],.006,STRAP,4);
  b.at(8.45,S+5.9,-4.65,0,-.95,0);K.flag(b,2.2,1.25,(u,v)=>u<.4&&v>6/13?NAVY:Math.floor(v*13)%2?CLOTHWHITE:STRIPE,20,13,[...Array(9).keys()].flatMap(r=>[...Array(r%2?5:6).keys()].map(c=>[.4*(c+(r%2?1:.5))/6,6/13+7/13*(r+.5)/9,.04])));b.pop();
  // pipes and power along the corridor roof, a whip aerial
  for(let i=0;i<3;i++)K.line(b,[[CX+(i-1)*.09,S+2.72,-8.5],[CX+(i-1)*.09,S+2.72,8.5]],.024,i%2?STRAP:RUB,5);for(let i=0;i<8;i++)b.box(CX,S+2.70,-7.7+i*2.2,.36,.04,.10,.006,TAN2);b.tube([[CX,S+2.72,-8.4],[CX-.7,S+2.5,-8.45],[CX-1.3,S+1.8,-8.3],[-6.9,S+1.5,-8.2]],.03,RUB,6,16);
  b.at(-6.45,S+2.6,-1.6);K.whip(b,3.4,.05);b.pop();
}

// the part that folds out of a container, facing back
function foldout(){const b=new Builder(),d=1.16,L=4.9;b.at(0,S,0);
  b.box(-d/2,1.42,0,d,2.02,L,.02,TAN);b.loft([[-d-.06,2.40,-L/2-.06],[.0,2.52,-L/2-.06],[.0,2.52,L/2+.06],[-d-.06,2.40,L/2+.06]],[[-d-.06,2.45,-L/2-.06],[.0,2.60,-L/2-.06],[.0,2.60,L/2+.06],[-d-.06,2.45,L/2+.06]],.012,TAN2);b.box(-d/2,.38,0,d+.04,.10,L+.04,.012,TAN2);
  for(const z of[-2.1,0,2.1]){b.post(-d+.12,0,z,.035,.36,STEEL,10,.004);b.box(-d+.12,.02,z,.22,.04,.22,.008,TAN2)}
  for(let i=0;i<9;i++)b.box(-d-.012,1.42,-L/2+.3+i*(L-.6)/8,.03,1.80,.10,.008,TAN2);for(const s of[-1,1])for(const x of[-.35,-.95])b.box(x,1.42,s*(L/2+.012),.10,1.80,.03,.008,TAN2);
  onWall(b,'back',-d-.02,1.75,-1.2,b=>K.windowUnit(b,TAN,TAN2,{w:.9,h:.5,out:.32}));onWall(b,'back',-d-.02,1.65,1.2,b=>K.louvre(b,.8,.6,DARK,TAN2));for(const z of[-.9,.9])b.box(-d-.03,2.25,z,.06,.10,.16,.01,STEEL);b.pop();return b.geometry()}

// cooling unit on a skid: hose collar on -x, controls on +x, open top where the fan turns
function cooler(){const b=new Builder();b.at(0,S,0);for(const s of[-1,1])b.box(0,.06,s*.45,1.7,.12,.10,.015,DARK);b.box(0,.74,0,1.55,1.20,1.15,.03,TAN);
  for(const s of[-1,1])onWall(b,s>0?'right':'left',0,.80,s*.575,b=>K.louvre(b,1.15,.72,DARK,TAN2));onWall(b,'front',.775,.85,.18,b=>{b.box(0,0,.02,.56,.60,.03,.01,TAN2);b.box(-.1,.14,.04,.22,.14,.01,.003,GLASS);for(let i=0;i<4;i++)b.at(-.18+i*.12,-.08,.035,0,-PI/2,0).cyl(0,.03,.02,i?DARK:RED,9,.003).pop()});
  onWall(b,'back',-.775,.85,0,b=>{b.box(0,0,.02,.66,.66,.04,.012,TAN2)});b.post(0,1.33,0,.46,.12,TAN2,28,.012);b.post(0,1.445,0,.42,.012,HOLE,26,.002);for(const r of[.15,.28,.40])K.torus(b,0,1.53,0,r,.007,STEEL,PI/2,0,0,22);for(let i=0;i<4;i++){const a=i*PI/4;b.bar([cos(a)*.44,1.525,sin(a)*.44],[-cos(a)*.44,1.525,-sin(a)*.44],.007,STEEL,4)}for(let i=0;i<8;i++){const a=i*PI/4;b.bar([cos(a)*.44,1.44,sin(a)*.44],[cos(a)*.44,1.53,sin(a)*.44],.007,STEEL,4)}
  for(const x of[-.55,.55])for(const z of[-.42,.42])K.torus(b,x,1.38,z,.05,.012,STEEL,0,0,0,10);b.pop();return b.geometry()}
function fan(){const b=new Builder();b.at(0,S+1.485,0);b.post(0,-.02,0,.08,.045,STEEL,14,.008);for(let i=0;i<5;i++)b.at(0,0,0,0,i/5*2*PI,0).at(.23,0,0,.35,0,0).box(0,0,0,.31,.008,.17,.003,shade(STEEL,1.3)).pop().pop();b.pop();return b.geometry()}

// one leaf of the entrance doors, shut. s: 1 for the right leaf
function leaf(s){const b=new Builder(),w=DW/2-.012,z=DZ+s*(w/2+.004),x=PX+.075,y=S+.05+(DH-.06)/2,h=DH-.06;
  b.box(x,y,z,.05,h,w,.012,TAN);for(const q of[-1,1]){b.box(x+q*.028,y+.42,z,.012,.86,.66,.006,TAN2);b.box(x+q*.034,y+.42,z,.010,.74,.54,.003,GLASS);b.box(x+q*.030,S+.40,z,.010,.46,w-.10,.004,STEEL);
    b.box(x+q*.05,S+1.12,DZ+s*.13,.03,.44,.04,.008,STEEL);b.bar([x+q*.028,S+1.0,DZ+s*.13],[x+q*.06,S+1.0,DZ+s*.13],.010,STEEL,5)}
  for(const q of[.35,1.15,1.95])b.post(PX+.10,S+q,DZ+s*DW/2,.022,.14,STEEL,9,.004);b.box(x,S+DH-.10,z,.06,.05,w-.2,.006,DARK);return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  root.add(mk(shape(slab),'slab'));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('tent_section',section(T,TL),[0,1,2,3].map(i=>[TX0+(i+.5)*TL,0,DZ]).concat([0,1,2].map(i=>[TX0+(i+.5)*TL,0,TZ2])));
  copies('corridor_section',section(C,TL,{win:false}),[0,1,2,3,4,5,6].map(i=>[CX,0,-7.52+i*2.506,PI/2]));
  root.add(mk(shape(ends),'tent_ends'),mk(shape(canopy),'ambulance_bay'));
  copies('container',shape(b=>K.shelter(b,TAN,TAN2)),[[-7.62,S,-1.35,PI/2],[-7.62,S,5.5,-PI/2]]);
  copies('foldout',foldout(),[[-8.72,0,-1.35],[-8.72,0,5.5]]);
  root.add(mk(shape(entrance),'entrance'),mk(shape(yard),'yard'));
  // clean rooms: drawn CLEAR metres higher and set back down, so the paint doesn't put road dust on them
  const inside=mk(shape(b=>{b.at(0,CLEAR,0);ward(b);b.pop()}),'ward');inside.position.y=-CLEAR;root.add(inside);
  copies('bed',shape(b=>{b.at(0,CLEAR,0);K.wardBed(b,shade(OLV,1.25),{k:.80});b.pop()}),[-2.05,.35,2.75].flatMap(x=>[[x,S+.02-CLEAR,DZ+2.82,PI],[x,S+.02-CLEAR,DZ-2.82,0]]).concat([[4.85,S+.02-CLEAR,DZ-2.82,0]]));
  copies('stretcher',shape(b=>K.stretcher(b,shade(CAN2,1.15))),[[1.0,S,-5.62],[-1.55,S,-5.62],[8.35,S,2.20,.03]]);
  copies('basket_wall',shape(b=>K.basketWall(b,4,{seed:2,lip:true})),[[9.12,S,6.35,PI/2],[6.35,S,8.60]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.6,TAN2)),[[4.45,S,8.62,-.5],[6.55,S,-4.85,.2],[-9.7,S,8.6,PI-.6]]);
  copies('cooler',cooler(),[[6.72,0,3.40],[6.72,0,6.05]]);
  const blades=fan(),fans=[3.40,6.05].map((z,i)=>{const g=new THREE.Group();g.name=`fan_${i+1}`;g.position.set(6.72,0,z);g.rotation.y=i;g.add(mk(blades,`fan_${i+1}_mesh`));root.add(g);return{node:g,name:g.name,axis:'y',speed:14}});
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left';return{node:K.hinged(root,mk(leaf(s),''),name,[PX+.10,0,DZ+s*DW/2]),name,axis:[0,1,0],limits:s>0?[-100,0]:[0,100],moves:{doors:[[0,0],[1,-100*s]]}}});
  // white crosses on green: laid over the ridge of both tents, on the sign, on a container and on the bay
  const W=3.1,over=(s0,s1)=>(u,v)=>{const x=(u-.5)*W,[y,z]=T.at(s0+(s1-s0)*v,bulge(x+TL/2)+.022);return[x,y,z]},half=W/2/T.length,put=(d,x,y,z,r=0)=>{d.position.set(x,y,z);d.rotation.y=r;root.add(d);return d};
  for(const[c,x,z,seed]of[[.5,TX0+2*TL,DZ,2],[.355,TX0+TL,TZ2,9]])put(K.crossPanel(W,W,{f:over(c-half,c+half),nu:40,nv:26,seed,px:512}),x,S,z);
  put(K.crossPanel(1.0,1.0,{seed:4}),PX+.0165,S+3.30,DZ,PI/2);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(10.7,0,DZ);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,radars:fans}}
