// USA Heliport: makes, rearms and repairs helicopters. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at forward arming and refuelling points: a pad of interlocking metal planks,
// a fabric maintenance shelter on arched frames with folding doors, a glass control cabin on a 20-foot container, a pillow tank and
// fabric fuel drums with their pump and hoses, missile and rocket trailers, and earth-filled wire baskets.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as H from '../../../core/base-heliport.js';

export const meta={
  id:'usa-heliport',name:'Heliport',faction:'usa',kind:'building',
  what:'Heliport. Makes, rearms and repairs helicopters',place:60,
  size:{hull:44,width:40},      // our own design size: the concrete slab everything stands on
  contact:[22,20],              // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:53,look:2.6,soft:2.6,clear:{plants:40}},
  sources:['https://www.globalsecurity.org/military/library/policy/army/fm/1-111/j63-84.htm','https://www.navy.mil/Resources/Fact-Files/Display-FactFiles/Article/2168362/agm-114bkmn-hellfire-missile','https://apps.dtic.mil/sti/pdfs/ADA429168.pdf','https://www.marcorsyscom.marines.mil/Portals/105/PfM/LCES/ES/Bulk%20Fuel%20and%20Water%20Systems/Bulk%20Fuel%20Systems/Info%20Sheets/DRUMFABRICCOLLAPSIBLELIQUIDFUEL500GALLON.pdf','https://www.globalsecurity.org/military/systems/aircraft/uh-60a-specs.htm'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real heliport. The missiles (1.62 m long, 0.18 m thick), the metal planks of the pad (0.61 x 3.66 m, 38 mm thick), the fuel drums (2.03 m long) and the container shelter follow published sizes. Everything else is our own estimate, drawn round the Chinook and the Russian Mi-26, so both sides have the same pad',
    'Real forward refuelling points keep helicopters 30 m or more apart. Here one pad stands close to its stores, to save room on the map, with 1.5 m to spare round the rotors of the Mi-26',
    'The shelter is for parts and engines. A whole helicopter does not fit inside, so repairs happen on the pad',
    'Only the maintenance shelter has an inside. The control cabin and the container are closed, with dark glass',
    'The pad is 0.20 m above the ground, so a helicopter standing on it must be lifted by that much',
    'Lamps are pale surfaces. They do not give off light',
    'The wind sock, the flag, the hoses, the tractor and the carts do not move',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),PANEL=PAINT.usa.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,SIGNRED}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),ROADPAINT=on(K.ROADPAINT,CAST_SHEET),AMBER=on(K.AMBER,CAST_SHEET),{PI,sin,cos,abs,sign,max,min}=Math,NAVY=shade(GLASS,2.0,{r:.95,m:0}),STRIPE=shade(RED,1.25,{r:.95}),CLOTHWHITE=shade(WHT,.85,{r:.95});
const FABRIC=on(mix(TAN,CANV,.35,{r:.9,p:.3}),CANVAS),FAB2=shade(FABRIC,.82),MATTING=mix(PAINT.usa.main,STEEL,.42,{r:.92,m:0,p:.7}),MISSILE=shade(OLV,.62,{r:.6});

// ---------- the main sizes
const S=.16;                              // top of the slab
export const PAD=H.PAD;                   // where a helicopter's middle point stands. core/base-heliport.js holds the space kept clear round it
const[PX,PZ]=PAD,PT=S+.040,P0=[-8,14],P1=[PZ-11,PZ+11]; // top of the metal pad, and its edges
const FX=-12,BX=-21.4,SZ=11,WK=5.8/4.5;   // maintenance shelter: front, back, middle, and how much wider it is than the outline below
const DW=7.2,DH=5.0,HX=FX+.10;            // its door: width, top, hinge line
const CZ=-14.6,CX=-16;                    // container under the control cabin
// outline of the shelter from the right foot over the top to the left foot, [z,y]
const HALF=new THREE.CatmullRomCurve3([[4.5,S],[4.46,1.5],[4.28,2.7],[3.7,3.85],[2.6,4.98],[1.3,5.74],[0,5.92]].map(([z,y])=>new THREE.Vector3(z*WK,S+(y-S)*WK,0))),NP=10;
const RIGHT=Array.from({length:NP+1},(_,i)=>{const p=HALF.getPoint(i/NP);return[p.x,p.y]}),ARCH=[...RIGHT,...RIGHT.slice(0,-1).reverse().map(([z,y])=>[-z,y])];
const archAt=v=>{const t=v*(ARCH.length-1),i=min(ARCH.length-2,Math.floor(t)),k=t-i;return[ARCH[i][0]+(ARCH[i+1][0]-ARCH[i][0])*k,ARCH[i][1]+(ARCH[i+1][1]-ARCH[i][1])*k]};
const zAt=y=>{for(let i=0;i<NP;i++)if(RIGHT[i+1][1]>=y){const k=(y-RIGHT[i][1])/(RIGHT[i+1][1]-RIGHT[i][1]);return RIGHT[i][0]+(RIGHT[i+1][0]-RIGHT[i][0])*k}return 0};
// flat end wall: an outline of [z,y] points, d thick, its outer face at x
const gable=(b,x,d,pts,mat)=>b.loft(pts.map(([z,y])=>[x-d,y,SZ+z]),pts.map(([z,y])=>[x,y,SZ+z]),.012,mat);

// concrete cast in bays with open joints, worn and patched, with the painted lines that belong to the ground
function slab(b){const y=S+.012,WORN=shade(CONCRETE,.90),old=[shade(CONCRETE,.66),shade(CONCRETE,1.12),shade(DARK,1.5,{m:0,r:.95})],tar=shade(DARK,1.35,{m:0,r:.96}),oil=shade(DARK,1.0,{m:0,r:.6}),dust=shade(CONCRETE,.80);
  b.prism([[-22,-.75],[22,-.75],[22,.02],[21.78,S-.03],[-22,S-.03]],-20,20,.03,CONCRETE);K.flat(b,[[-21.8,-19.8],[21.7,-19.8],[21.7,19.8],[-21.8,19.8]],S-.027,CONCRETE_DARK);b.box((P0[0]+P0[1])/2,S-.02,PZ,P0[1]-P0[0]+.3,.03,22.3,.004,CONCRETE_DARK);
  const[a,c]=[P0[0]-.17,P0[1]+.17],[d,e]=[P1[0]-.17,P1[1]+.17];
  H.paving(b,-21.88,a,-19.88,19.88,S,3,9,WORN,{seed:3,old});H.paving(b,c,21.72,-19.88,19.88,S,2,9,WORN,{seed:5,old});H.paving(b,a,c,-19.88,d,S,5,1,WORN,{seed:7,old});H.paving(b,a,c,e,19.88,S,5,3,WORN,{seed:9,old});
  // drain in front of the shelter doors
  b.box(-9.0,S+.006,SZ,.30,.014,10.6,.003,DARK);for(let i=0;i<36;i++)b.box(-9.0,S+.012,SZ-5.2+i*10.4/35,.24,.012,.09,.002,STEEL);
  // the edge of the space kept clear, the way out of the shelter, walkway from the cabin, parking boxes
  H.clearLine(b,y,AMBER,{seed:4});
  K.lineMark(b,[-11.5,SZ],[-9.3,SZ],.20,y,AMBER,{dash:[.9,0],seed:41});K.lineMark(b,[-8.7,SZ],[-5.6,SZ-.1],.20,y,AMBER,{dash:[.9,0],seed:42});K.lineMark(b,[-5.6,SZ-.1],[-3.4,P1[1]+.25],.20,y,AMBER,{dash:[.8,0],seed:43});
  for(let i=0;i<7;i++)K.lineMark(b,[-9.0+i*.95,-15.9],[-9.0+i*.95,-14.6],.42,y,ROADPAINT,{dash:[.65,0],seed:50+i});
  H.parkBox(b,18.1,-16.6,4.2,2.3,y,ROADPAINT,61);H.parkBox(b,17.8,-13.5,4.2,2.3,y,ROADPAINT,66);H.parkBox(b,18.3,13.1,3.1,4.2,y,ROADPAINT,71);
  for(let i=0;i<9;i++)K.lineMark(b,[15.1+i*.62,9.6],[15.5+i*.62,10.4],.14,y,AMBER,{dash:[.5,0],seed:80+i});
  // wear: oil under parked carts, dark rubber from the tractor, cracks sealed with tar
  for(const[x,z,q,n]of[[17.4,-16.4,.42,1],[18.9,-13.3,.30,2],[-10.6,9.6,.5,3],[-10.2,12.6,.33,4],[3.4,15.0,.45,5],[-3.6,-16.6,.4,6],[16.6,3.4,.30,7],[-17.4,-3.2,.5,8],[-14.2,-1.0,.28,9]])K.stain(b,x,S+.009,z,q,n%3?oil:tar,n);
  for(const[x,z,q,n]of[[19.2,-3.5,1.1,21],[-12.6,-5.4,1.3,22],[8.6,13.6,.9,23],[-19.6,.6,1.0,24]])K.stain(b,x,S+.005,z,q,dust,n);
  H.tyreMarks(b,[[15.8,-15.6],[16.8,-10.8],[17.2,-5.5],[16.9,0],[16.6,4.6],[17.0,8.9]],S+.009,shade(CONCRETE,.62));H.tyreMarks(b,[[-10.4,8.2],[-10.0,4.4],[-9.8,-1.6],[-9.9,-7.8],[-9.7,-11.8]],S+.009,shade(CONCRETE,.66));
  for(const[x,z,q,L,n]of[[20.6,-8.0,2.4,4,1],[15.2,7.2,.4,3.4,2],[-20.6,-6.6,.3,5,3],[-13.6,1.5,2.6,4.2,4],[1.2,10.6,.2,4.6,5],[9.8,-17.6,3.4,4,6],[-12.4,-9.4,-.3,3,7],[20.4,3.2,1.8,3.6,8]])H.crack(b,x,z,q,L,S+.007,n);
  for(const[x,z]of[[17.8,-3],[17.8,-8.6],[17.8,2.6],[-11.8,-6.2],[-11.8,1.2],[-17.6,-6.2],[-17.6,1.2],[-2.6,-16.2],[8.6,-16.2]])H.tieDown(b,x,S,z,1.25);
}

// the pad: metal planks, then paint. Everything here lies flat
// the pad: metal planks, then paint. Everything here lies flat
function pad(b){const x=PX,z=PZ,y=PT+.012,cx=(P0[0]+P0[1])/2;
  b.box(cx,S+.014,z,P0[1]-P0[0],.024,P1[1]-P1[0],.004,shade(MATTING,.9)); // plate under the planks, so that gaps in the far copy don't show dark
  K.planks(b,P0[0],P0[1],P1[0],P1[1],S,MATTING,{seed:4});
  for(const s of[-1,1]){b.box(cx,S+.03,z+s*11.06,22.24,.055,.12,.012,TAN2);b.box(cx+s*11.06,S+.03,z,.12,.055,22,.012,TAN2)}
  // large H and touchdown circle for the heavy helicopters, a yellow ring inside it for the small ones
  H.bigH(b,x,z,5.2,3.9,.92,y,ROADPAINT,30);K.ringMark(b,x,z,8.85,9.40,y,ROADPAINT,{n:110,seed:2});K.ringMark(b,x,z,3.75,4.02,y,AMBER,{n:60,seed:5});
  // lead-in line with its arrow, stop bars for the nose wheels, and a broken edge
  K.lineMark(b,[x+4.02,z],[P0[1]-.3,z],.28,y,AMBER,{dash:[.9,0],seed:3});K.lineMark(b,[P0[0]+.3,z],[x-4.02,z],.28,y,AMBER,{dash:[.9,0],seed:8});for(const s of[-1,1])K.lineMark(b,[x+9.75,z+s*.16],[x+10.8,z+s*1.1],.26,y,AMBER,{dash:[.7,0],seed:20+s});
  for(const s of[-1,1]){K.lineMark(b,[x-2.6,z+s*4.7],[x-2.6,z+s*7.2],.24,y,ROADPAINT,{dash:[.6,0],seed:7});K.lineMark(b,[x-2.3,z+s*5.95],[x+3.2,z+s*5.95],.18,y,ROADPAINT,{dash:[.7,.45],seed:9});
    K.lineMark(b,[P0[0]+.5,z+s*10.55],[P0[1]-.5,z+s*10.55],.20,y,ROADPAINT,{dash:[1.4,.7],seed:11+s});K.lineMark(b,[cx+s*10.5,z-10.2],[cx+s*10.5,z+10.2],.20,y,ROADPAINT,{dash:[1.4,.7],seed:14+s})}
  // tie-down rings: an inner circle for small helicopters, an outer one for the heavy ones
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4;for(const[q,k]of[[5.1,1],[8.1,1.4]])H.tieDown(b,x+cos(a)*q,PT,z+sin(a)*q,k)}
  for(const[u,v,q,n]of[[4.9,2.6,.34,31],[-3.6,-2.9,.42,32],[6.6,-5.2,.30,33],[-5.2,4.4,.5,34]])K.stain(b,x+u,PT+.008,z+v,q,shade(MATTING,.45,{r:.6}),n);
}

function shelter(b){
  const n=7,L=FX-BX,step=L/n;
  // fabric skin, drawn tight over the frames so that it dips a little between them
  for(let i=0;i<n;i++)K.surface(b,(u,v)=>{const[z,y]=archAt(v),k=1-.016*sin(PI*u)*sin(PI*v);return[BX+(i+u)*step,S+(y-S)*k,SZ+z*k]},4,NP*2,shade(FABRIC,.96+.05*(i%2)));
  for(let i=0;i<=n;i++){const x=BX+i*step;b.tube(Array.from({length:25},(_,k)=>{const[z,y]=archAt(k/24);return[x,y+.01,SZ+z*1.003]}),i%n?.05:.075,FAB2,7,36)}
  // ends: above the door, beside it, and the closed back
  const zs=zAt(DH);gable(b,FX,.07,[[zs,DH],...RIGHT.filter(p=>p[1]>DH+.02),...RIGHT.slice(0,-1).reverse().filter(p=>p[1]>DH+.02).map(([z,y])=>[-z,y]),[-zs,DH]],FABRIC);
  for(const s of[-1,1])gable(b,FX,.07,[[DW/2,S],...RIGHT.filter(p=>p[1]<DH-.02),[zs,DH],[DW/2,DH]].map(([z,y])=>[z*s,y]),FABRIC);
  gable(b,BX+.07,.07,ARCH,FABRIC);
  // steel door frame, seams, straps and the closed roll of cloth over the door
  for(const s of[-1,1]){b.box(FX+.03,(S+DH)/2,SZ+s*(DW/2+.09),.12,DH-S,.16,.012,TAN2);b.box(FX+.02,(S+3.6)/2,SZ+s*4.7,.03,3.6-S,.05,.004,FAB2);for(const y of[.8,2.4,4.1])b.box(FX+.08,y,SZ+s*(DW/2+.10),.05,.18,.12,.01,DARK)}
  b.box(FX+.04,DH+.10,SZ,.15,.18,DW+.5,.014,TAN2);b.at(FX+.16,DH+.33,SZ-DW/2-.1,0,-PI/2,0).cyl(0,DW+.2,.11,FAB2,14,.02).pop();for(let i=0;i<9;i++)b.box(FX+.16,DH+.33,SZ-3.48+i*.87,.25,.25,.05,.01,STRAP);
  for(const z of[-1.2,0,1.2])b.box(FX+.01,6.35,SZ+z,.025,abs(z)>1?1.0:1.5,.05,.004,FAB2);onWall(b,'front',FX,6.4,SZ,b=>K.louvre(b,1.1,.65,DARK,TAN2));
  for(const s of[-1,1])onWall(b,'front',FX+.02,3.9,SZ+s*4.35,b=>K.bulkhead(b));
  // skirt weighed down, pegs and guy ropes
  for(const s of[-1,1]){b.box((FX+BX)/2,S+.10,SZ+s*5.86,L,.20,.14,.03,FAB2);for(let i=0;i<=n;i++){const x=BX+i*step,zz=SZ+s*5.8;b.box(x,S+.03,SZ+s*6.02,.26,.06,.34,.01,STEEL);if(i%2===0&&s<0){b.bar([x,3.3,zz+.27],[x,S+.05,zz-.95],.009,STRAP,4);b.box(x,S+.05,zz-.97,.07,.14,.07,.01,STEEL)}}}
  // round fabric air duct and its heater unit at the back corner, door for people on the right side
  for(const x of[-19.38,-16.70,-14.02])for(const s of[-1,1]){const y=2.0,z=SZ+s*(zAt(y)+.02);onWall(b,s>0?'right':'left',x,y,z,b=>{K.frame(b,-.42,.42,-.30,.30,FAB2,{w:.06,d:.05});b.box(0,0,.01,.84,.60,.02,.003,GLASS);})}
}

// inside of the shelter: frames, lining, engine, blades, bench. Darker further in, where little daylight reaches
function inside(b){const n=7,x0=BX+.08,x1=FX-.08,L=x1-x0,step=L/n,k=i=>.42+.085*i;
  for(let i=0;i<n;i++){const q=k(i);K.surface(b,(u,v)=>{const[z,y]=archAt(1-v);return[x0+(i+u)*step,S+(y-S)*.968-.02,SZ+z*.966]},1,NP*2,shade(FABRIC,q*.95));b.box(x0+(i+.5)*step,S+.006,SZ,step-.01,.014,11.3,.002,shade(CONCRETE,q*.85));
    const x=x0+i*step+.06;for(const r of[.95,.90])b.tube(Array.from({length:21},(_,j)=>{const[z,y]=archAt(j/20);return[x,S+(y-S)*r-.02,SZ+z*r]}),.028,shade(STEEL,q*1.3),5,20);
    for(let j=1;j<20;j++){const p=(j,r)=>{const[z,y]=archAt(j/20);return[x,S+(y-S)*r-.02,SZ+z*r]};b.bar(p(j-.5,j%2?.95:.90),p(j+.5,j%2?.90:.95),.012,shade(STEEL,q*1.2),4)}}
  for(const v of[.28,.5,.72]){const[z,y]=archAt(v);b.bar([x0,S+(y-S)*.94,SZ+z*.94],[x1,S+(y-S)*.94,SZ+z*.94],.022,shade(STEEL,.8),6)}
  b.loft(ARCH.map(([z,y])=>[x0+.005,S+(y-S)*.968-.02,SZ+z*.966]),ARCH.map(([z,y])=>[x0+.03,S+(y-S)*.968-.02,SZ+z*.966]),.002,shade(FABRIC,.42));
  const D=(m,q=.65)=>shade(m,q);
  // back wall: shelves and a board. Left: bench and tools. Right: spare blades
  for(const[z,w,s]of[[-3.7,2.2,4],[-1.3,2.2,9]])onWall(b,'front',x0+.05,S,SZ+z,b=>K.shelves(b,w,2.1,3,[D(OLV),D(CAN2),D(TAN2,.6),D(PANEL,.6)],{seed:s}));
  onWall(b,'front',x0+.05,S,SZ+3.4,b=>K.door(b,D(TAN2,.6),D(TAN2,.45),{lamp:false}));b.box(x0+.06,3.1,SZ+1.1,.04,.75,2.2,.008,DARK);b.box(x0+.085,3.1,SZ+1.1,.012,.64,2.1,.003,shade(WHT,.40,{r:.94}));for(let i=0;i<8;i++)b.box(x0+.093,2.92+(i%3)*.17,SZ+.25+i*.24,.006,.06,.18,.001,i%3?DARK:RED);
  const zl=SZ-5.3;onWall(b,'right',-17.4,S,zl,b=>K.workbench(b,2.6));for(const x of[-18.6,-16.2])b.box(x,1.5,zl-.02,.06,2.7,.06,.006,DARK);onWall(b,'right',-17.4,2.0,zl,b=>K.tools(b,2.4,1.1));onWall(b,'right',-14.6,S,zl,b=>K.shelves(b,1.9,1.9,3,[D(OLV,.9),D(TAN2,.9),D(CAN2,.9)],{seed:23}));
  b.at(-16.6,S,SZ+4.5);K.bladeRack(b,7.6,3,shade(DARK,1.1,{m:.05}),D(TAN2,.9));b.pop();
  b.at(-15.6,S+.01,SZ-1.3,0,.25,0);K.engineStand(b,shade(AMBER,.62));b.pop();b.at(-18.6,S+.01,SZ+2.0,0,-.4,0);K.engineStand(b,shade(AMBER,.5));b.pop();
  // hoist on a rail with its hook, lamps, red tool chest, fire extinguisher, drip tray
  b.box((x0+x1)/2,6.3,SZ-1.3,L-.3,.18,.13,.008,D(AMBER,.55));b.box(-15.4,6.1,SZ-1.3,.40,.24,.30,.02,DARK);b.bar([-15.4,6.0,SZ-1.3],[-15.4,2.35,SZ-1.3],.010,STEEL,5);K.torus(b,-15.4,2.27,SZ-1.3,.07,.018,STEEL,0,0,0,12);
  for(const x of[-19.4,-16.6,-13.8])for(const s of[-1,1]){b.at(x,5.55,SZ+s*2.7);K.striplight(b,1.5);b.pop()}
  b.box(-13.2,S+.52,SZ-3.6,.75,.95,.50,.02,shade(RED,1.2));for(let i=0;i<5;i++)b.box(-12.82,S+.22+i*.17,SZ-3.6,.02,.025,.42,.004,STEEL);b.box(-15.6,S+.03,SZ-1.3,1.2,.04,.8,.01,DARK);
  for(const[x,z]of[[-13.3,SZ+2.1],[-13.0,SZ+2.75]])K.barrel(b,x,S,z,D(OLV,.7));
}

// one of the four folding door panels, drawn shut. s: 1 right, -1 left. o: 1 the panel on the frame, 0 the one hung on it
function leaf(s,o){const b=new Builder(),w=DW/4-.012,z=SZ+s*(o?DW*3/8:DW/8),y=(S+.03+DH)/2,h=DH-S-.06,x=HX+.045;
  b.box(x,y,z,.075,h,w,.012,TAN2);for(const[c,k]of[[S+.03+h*.21,h*.36],[S+.03+h*.60,h*.34]])b.box(x+.042,c,z,.016,k,w-.16,.008,TAN);b.box(x+.042,S+.03+h*.88,z,.016,.46,w-.20,.006,DARK);b.box(x+.050,S+.03+h*.88,z,.010,.36,w-.30,.003,GLASS);
  b.box(x+.045,S+.20,z,.012,.24,w-.10,.004,STEEL);for(const c of[.6,DH/2+.1,DH-.45])b.post(HX+.015,c-.10,SZ+s*(o?DW/2-.004:DW/4),.024,.20,STEEL,10,.004);
  if(!o){b.box(x+.055,1.25,z-s*(w/2-.12),.03,.34,.05,.008,DARK);b.box(x,y,SZ+s*.012,.085,h,.022,.004,RUB)}return b.geometry()}

function cabin(b){
  const y0=S+.14+2.591,x=CX,z=CZ,w=4.6,d=2.7,lo=y0+.10,sill=lo+.95,head=lo+2.05,out=.24;
  for(const u of[-2.7,0,2.7])b.box(x+u,S+.07,z,.24,.14,2.5,.012,shade(CANV,.6));
  // deck on top of the container, with railings, and the stairs up to it from the front
  b.box(x,y0+.05,z,6.2,.10,2.9,.012,TAN2);for(const u of[-2.7,-.9,.9,2.7])b.box(x+u,y0-.02,z,.10,.06,2.5,.008,DARK);
  // cabin: low panelled wall, slanted glass on four sides, thick roof
  const X=x-.75,P=[[X-w/2,z-d/2],[X+w/2,z-d/2],[X+w/2,z+d/2],[X-w/2,z+d/2]],c=[X,z],up=P.map(([a,e])=>[a+sign(a-c[0])*out,e+sign(e-c[1])*out]);
  b.loft(P.map(([a,e])=>[a,lo,e]),P.map(([a,e])=>[a,sill,e]),.02,TAN);for(const[f,a,e,l]of[['front',X+w/2,z,d],['back',X-w/2,z,d],['right',X,z+d/2,w],['left',X,z-d/2,w]])onWall(b,f,a,(lo+sill)/2,e,b=>{const m=Math.round(l/1.15);for(let i=0;i<m;i++)if(f!=='front'||i)b.box(-l/2+(i+.5)*l/m,0,.012,l/m-.05,.82,.03,.010,TAN)});
  b.loft(P.map(([a,e])=>[a,sill,e]),up.map(([a,e])=>[a,head,e]),.004,GLASS);
  for(let i=0;i<4;i++){const j=(i+1)%4,at=(Q,y,t)=>[Q[i][0]+(Q[j][0]-Q[i][0])*t,y,Q[i][1]+(Q[j][1]-Q[i][1])*t],o=[[0,-.2,-1],[1,-.2,0],[0,-.2,1],[-1,-.2,0]][i],m=i%2?2:4;for(let k=0;k<m;k++)K.beam(b,at(P,sill,k/m),at(up,head,k/m),k?.07:.14,.10,TAN2,o,.010);K.beam(b,at(P,sill,0),at(P,sill,1),.10,.12,TAN2,o,.010);K.beam(b,at(up,head,0),at(up,head,1),.10,.12,TAN2,o,.010)}
  b.loft(up.map(([a,e])=>[a+sign(a-X)*.28,head+.03,e+sign(e-z)*.28]),up.map(([a,e])=>[a+sign(a-X)*.28,head+.20,e+sign(e-z)*.28]),.03,TAN2);b.loft(up.map(([a,e])=>[a+sign(a-X)*.16,head+.19,e+sign(e-z)*.16]),up.map(([a,e])=>[a-sign(a-X)*.3,head+.30,e-sign(e-z)*.3]),.02,TAN);
  onWall(b,'front',X+w/2+.02,lo-.01,z+.55,b=>{b.box(0,1.0,.02,.86,2.0,.06,.012,TAN2);b.box(0,.5,.055,.70,.80,.02,.008,TAN);b.box(0,1.45,.055,.64,.80,.012,.004,GLASS);b.bar([-.33,.95,.10],[-.33,1.15,.10],.012,STEEL,5)});
  K.railing(b,[[x+3.05,y0+.10,z-1.38],[X+w/2+.1,y0+.10,z-1.38]],TAN2);K.railing(b,[[X+w/2+.1,y0+.10,z+1.38],[x+3.05,y0+.10,z+1.38],[x+3.05,y0+.10,z-.10]],TAN2);
  const N=16,rise=(y0+.10-S)/N,run=.225;b.at(x+3.10+N*run,S,z-.74,0,PI,0);K.stairs(b,N,TAN2,DARK,{rise,run,w:1.05});b.pop();
  // roof kit: aerials, floodlamp bar, signal lamp, wind gauge post, air conditioner stand
  const r=head+.30;for(const[a,e,h]of[[X-2.1,z-1.1,3.2],[X-2.1,z+1.1,2.7],[X-.4,z+1.2,1.9]]){b.at(a,r-.08,e);K.whip(b,h,.05);b.pop()}b.post(X+1.5,r-.05,z-1.0,.028,1.25,TAN2,10);b.box(X+1.5,r-.03,z-1.0,.26,.04,.26,.006,DARK);
  b.at(X+.9,r+.45,z+.65,0,.2,.35);K.dish(b,.42,shade(TAN,1.05),TAN2);b.pop();b.post(X+.72,r-.05,z+.62,.035,.45,TAN2,10);b.post(X-1,r-.03,z,.13,.05,DARK,18);b.post(X-1,r+.02,z,.085,.16,SIGNRED,16,.03);
  for(const s of[-1,1]){b.at(X+w/2+.42,head+.02,z+s*1.25,0,-s*.35,-.5);b.box(0,0,0,.16,.22,.34,.02,DARK);b.box(.085,0,0,.012,.17,.28,.003,shade(WHT,1.15));b.pop()}
  // cables down the side, meter box
  for(let i=0;i<3;i++)b.tube([[x-2.2+i*.07,y0+.3,z-1.40],[x-2.2+i*.07,y0-.6,z-1.32],[x-2.2+i*.07,1.4,z-1.30]],.02,i%2?STRAP:RUB,5,8);b.box(x-2.13,1.1,z-1.30,.42,.60,.14,.014,TAN2);b.box(x-2.13,1.1,z-1.375,.32,.48,.012,.006,TAN);
}

function fuel(b){
  // pillow tank, its pump and filter, hoses to the pad
  b.at(4.4,0,8);b.at(-4.4,S,9.75);K.pillowTank(b,4.9,3.0,.92,shade(CANV,.95,{r:.8}));b.pop();
  b.at(.35,S,9.9);b.box(0,.10,0,1.5,.08,.95,.012,TAN2);b.box(-.38,.42,0,.56,.52,.60,.03,TAN);b.box(-.38,.70,0,.40,.05,.44,.01,DARK);b.post(-.52,.72,.10,.035,.22,DARK,10);b.at(.05,.36,0).cyl(-.1,.18,.17,STEEL,18,.02).pop();b.post(.50,.14,0,.20,.78,TAN,22,.05);b.post(.50,.92,0,.10,.07,STEEL,14);b.at(.50,1.05,0,0,-.4,0).cyl(-.012,.012,.055,WHT,14,.003).pop();
  b.tube([[-.10,.40,0],[-.75,.40,.05],[-1.05,.16,.0],[-1.75,.12,-.1]],.05,RUB,8,14);b.tube([[.18,.36,0],[.32,.36,0],[.34,.30,0]],.045,STEEL,8,8);b.tube([[.68,.32,0],[.95,.30,0],[1.05,.10,-.15],[1.12,.05,-.4]],.045,RUB,8,12);for(const s of[-1,1])b.tube([[-.74,.14,s*.46],[-.74,.62,s*.46],[.74,.62,s*.46],[.74,.14,s*.46]],.018,TAN2,6);b.pop();
  // a branch pipe on the ground with two hoses that reach the edge of the pad
  b.box(1.5,S+.06,9.45,.16,.10,.16,.01,STEEL);
  K.fuelHose(b,[[1.5,9.4],[1.2,8.3],[.2,7.75],[-.9,7.3],[-1.1,6.4],[-.1,5.75],[1.0,5.4],[2.0,4.6],[1.6,3.7]],S+.004);K.fuelHose(b,[[1.55,9.4],[2.4,8.6],[3.9,8.05],[5.2,8.0],[5.9,7.5],[6.1,6.5],[5.4,5.8]],S+.004);
  // hose hangers with spare nozzles, earthing rod with its wire
  for(let i=0;i<4;i++)K.torus(b,1.75,S+.05+i*.05,11.2,.42,.030,RUB,PI/2,0,0,26);b.bar([2.05,S,8.3],[2.05,S+.62,8.3],.012,BR,6);b.tube([[2.05,S+.55,8.3],[2.4,S+.1,8.1],[2.9,S+.03,7.6],[3.1,S+.06,6.9]],.006,STEEL,4,10);
  b.at(-1.2,S,8.0,0,-.6,0);K.extinguisherCart(b);b.pop();for(const x of[-2.0,-2.35]){b.at(x,S,7.75);K.jerryCan(b,OLV);b.pop()}b.pop();
  // second fuel point on the far side, so a helicopter can be filled from either side
  b.at(-5.45,S,-18.85);K.fabricDrum(b);b.pop();b.at(-2.6,S,-18.7);H.hosePoint(b,TAN,TAN2);b.pop();b.tube([[-4.3,S+.62,-18.85],[-4.0,S+.60,-18.85],[-3.85,S+.10,-18.8],[-3.3,S+.05,-18.7],[-3.0,S+.32,-18.7]],.04,RUB,7,16);
  K.fuelHose(b,[[-2.6,-18.2],[-2.4,-17.2],[-1.2,-16.6],[.4,-16.9],[1.8,-16.2],[1.9,-15.0],[1.2,-14.2]],S+.004);K.fuelHose(b,[[-2.6,-19.2],[-1.5,-19.4],[.6,-19.0],[2.6,-18.5],[4.6,-18.6],[5.6,-17.6],[5.2,-16.4]],S+.004);
  b.at(-6.95,S,-17.55,0,.5,0);K.extinguisherCart(b);b.pop();
}
const BR=MAT.brass;

function arms(b){
  b.at(6.7,0,8);
  // pallets of rockets in tubes, missile boxes, ammunition tins behind the basket wall
  for(const[x,z,r]of[[9.4,10.16,.03],[11.2,10.2,-.04]]){b.at(x,S,z,0,r,0);b.box(0,.07,0,1.7,.03,1.1,.005,shade(CANV,.7));for(const q of[-.45,0,.45])b.box(0,.03,q,1.7,.06,.10,.005,shade(CANV,.55));for(let i=0;i<3;i++)for(let j=0;j<6;j++)b.at(0,.165+i*.155,-.40+j*.16).cyl(-.80,.80,.068,shade(OLV,.85+.08*((i+j)%3)),9,.006).pop();for(const q of[-.5,.5])for(const[y,s]of[[.565,1]]){b.box(q,y,0,.05,.012,.98,.002,STRAP);for(const e of[-1,1])b.box(q,.32,e*.485,.05,.48,.012,.002,STRAP)}b.pop()}
  for(const[x,z,y,r]of[[7.3,10.3,0,.05],[7.32,10.3,.36,-.03],[7.3,10.3,.72,.02]]){b.at(x,S+y,z,0,r,0);K.crate(b,1.85,.34,.55,shade(OLV,1.0));b.pop()}for(let i=0;i<5;i++){b.at(12.9+(i%3)*.32,S+(i>2?.27:0),10.1,0,.05*i,0);b.box(0,.13,0,.28,.26,.44,.02,OLV);b.box(0,.275,0,.03,.02,.22,.005,DARK);b.pop()}
  b.at(4.4,S,9.2,0,.55,0);K.extinguisherCart(b);b.pop();b.pop();
}

function yard(b){
  b.at(21.1,S,10.6);K.windsock(b,6.0,TAN2);b.pop();
  // flag pole at the back corner
  const fx=-11.5,fz=-11.7;b.post(fx,S-.05,fz,.22,.30,CONCRETE,18,.03);b.post(fx,S+.2,fz,.055,8.3,shade(WHT,.7,{r:.5}),14,.01);b.post(fx,S+8.5,fz,.09,.12,BR,12,.05);b.bar([fx+.06,1.2,fz],[fx+.06,8.5,fz],.006,STRAP,4);
  b.at(fx-.05,S+6.75,fz,0,-.95,0);K.flag(b,2.6,1.45,(u,v)=>u<.4&&v>6/13?NAVY:Math.floor(v*13)%2?CLOTHWHITE:STRIPE,20,13,[...Array(9).keys()].flatMap(r=>[...Array(r%2?5:6).keys()].map(c=>[.4*(c+(r%2?1:.5))/6,6/13+7/13*(r+.5)/9,.045])));b.pop();
  // stores by the shelter
  for(const[x,z,w,h,d,m,y,r]of[[-10.9,-17.4,1.1,.62,.75,OLV,0,.05],[-10.85,-17.4,.9,.44,.6,CAN2,.62,-.1],[-12.2,-17.4,.9,.7,.8,TAN2,0,-.08]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  // spare metal planks for the pad on timbers
  b.at(-15.6,S,-10.6);for(const u of[-1.2,0,1.2])b.box(u,.05,0,.10,.10,.9,.006,shade(CANV,.6));for(let i=0;i<6;i++)b.box((i%2)*.05,.125+i*.045,(i%3)*.02,3.66,.038,.61,.005,shade(MATTING,.85+.05*(i%4)));for(const u of[-1.1,1.1])b.box(u,.375,0,.05,.012,.68,.002,STRAP);b.pop();
  // tractor with its tow bar and wheel blocks, and cones by the shelter
  b.at(18.2,S,-16.6,0,PI,0);H.tug(b,TAN,TAN2);b.pop();b.at(17.2,S,-18.6,0,PI+.04,0);H.towBar(b,4.6,AMBER);b.pop();for(const[x,z,r]of[[20.7,-17.0,.3],[20.75,-16.2,-.2]]){b.at(x,S,z,0,r,0);H.chocks(b);b.pop()}
}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['pad',pad],['shelter',shelter],['control_cabin',cabin],['shelter_inside',inside],['fuel_point',fuel],['weapon_store',arms],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('container',shape(b=>K.shelter(b,TAN,TAN2)),[[CX,S+.14,CZ],[CX,S+.02,CZ-2.72]]);
  copies('basket_wall',shape(b=>K.basketWall(b,5,{seed:2,lip:true})),[[-7.0,S,19.35],[12.6,S,19.35],[18.15,S,19.35],[-13.5,S,-19.35,PI],[-19.05,S,-19.35,PI],[-21.4,S,-15.3,PI/2]]);
  copies('fuel_drum',shape(b=>K.fabricDrum(b)),[[-4.75,S,16.6,.05],[-4.7,S,18.05,-.04],[-7.25,S,16.65,-.05],[-7.3,S,18.0,.03]]);
  copies('generator',shape(b=>K.generator(b,TAN,TAN2)),[[-8.75,S,-18.75,PI]]);
  copies('air_conditioner',shape(b=>K.acUnit(b,TAN,TAN2)),[[CX-2.9+.2,S+2.83,CZ-.7,-PI/2],[-17.4,S,4.15,PI]]);
  copies('floodlight',shape(b=>K.floodlight(b,6.6,TAN2)),[[-10.4,S,19.1,.85],[-6.9,S,-19.55,-.6],[21.3,S,19.2,PI-.7],[21.3,S,-19.3,PI+.7]]);
  const L=[];for(let i=0;i<9;i++)L.push([21.5,S,-17.2+i*4]);for(let i=0;i<6;i++)L.push([-.4+i*4,S,-19.6]);for(let i=0;i<7;i++)L.push([-6.5+i*4,S,15.25]);
  copies('edge_light',shape(b=>K.edgeLight(b)),L);
  copies('missile_trailer',shape(b=>{K.weaponTrailer(b,2.5,1.15,TAN,TAN2);for(const u of[-.55,.45]){b.box(u,.56,0,.10,.10,1.1,.008,TAN2);b.box(u,.92,0,.08,.05,1.1,.008,TAN2);for(const s of[-1,1])b.box(u,.74,s*.53,.08,.40,.05,.006,TAN2)}for(let j=0;j<2;j++)for(let i=0;i<4;i++){b.at(-.05+.04*((i+j)%2),.72+j*.34,-.42+i*.28);K.missile(b,1.625,.089,.17,MISSILE,{mid:.13});b.pop()}}),[[13.6,S,16.75,.10],[18.3,S,12.9,PI/2+.06]]);
  copies('rocket_trailer',shape(b=>{K.weaponTrailer(b,2.3,1.15,TAN,TAN2);for(const s of[-1,1]){for(const u of[-.45,.45])b.prism([[u-.05,.50],[u+.05,.50],[u+.05,.62],[u-.05,.62]],s*.29-.24,s*.29+.24,.01,TAN2);b.at(0,.83,s*.29);K.rocketPod(b,1.65,.205,[1,6,12],shade(TAN,.9),shade(OLV,1.1));b.pop()}}),[[17.9,S,16.75,-.08]]);
  copies('work_platform',shape(b=>K.workStand(b,8,shade(AMBER,.72,{p:.8}),DARK)),[[8.9,S,17.6]]);
  // folding doors: on each side one panel hangs on the frame and carries the next, so they fold flat against each other
  const moving=[];for(const s of[1,-1]){const side=s>0?'right':'left',a=K.hinged(root,mk(leaf(s,1),''),`door_${side}_outer`,[HX,0,SZ+s*DW/2]),c=K.hinged(a,mk(leaf(s,0),''),`door_${side}_inner`,[HX,0,SZ+s*DW/4],[HX,0,SZ+s*DW/2]);
    moving.push({node:a,name:a.name,axis:[0,1,0],limits:s>0?[-88,0]:[0,88],moves:{doors:[[0,0],[1,-88*s]]}},{node:c,name:c.name,axis:[0,1,0],limits:s>0?[0,175]:[-175,0],moves:{doors:[[0,0],[1,175*s]]}})}
  const X=CX-.75,r=S+.14+2.591+.10+2.05+.30,spin=new THREE.Group();spin.name='wind_gauge';spin.position.set(X+1.5,r+1.2,CZ-1.0);spin.add(mk(shape(K.windGauge),'wind_gauge_mesh'));root.add(spin);
  // markings
  const ink='#1c1b18',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(t,w,h,x,y,z,r,seed)=>{const d=decal(text(t),w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put('H-1',1.2,.66,FX+.0015,6.15,SZ+2.05,PI/2,3);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(PAD[0],0,PAD[1]);root.add(spawn);
  // the ground crew: core/crew-heliport.js
  const crew={...H.CREW,floor:S,pad:{y:PT,box:[...P0,...P1]},wait:[-14.5,12.85],out:[[-15.1,11.5],[-11.5,11.5],[-8.4,11.2],[-4.4,7.6],[-1.4,3.6]],pump:{out:[[-12.9,12.42],[-10.5,12.7],[-4,13.9],[3.4,13.8],[4.5,14.9]],stand:[5.6,16.6],face:-PI/2,hose:[5.9,S+.10,17.35]}};
  return{root,sheets:surfacesReady(),crew,spawn,moving,radars:[{node:spin,name:'wind_gauge',axis:'y',speed:2.6}]}}
