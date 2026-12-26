// Russian Heliport: makes, rearms and repairs helicopters. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at army aviation sites: a pad of precast airfield slabs, pierced steel mats,
// a concrete and brick workshop with a corrugated roof and two steel swing doors, a brick control hut with a glazed upper room,
// steel fuel tanks on saddles, a red fire board, trolleys with missiles in tubes and rocket pods, sandbags, netting and cast fencing.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS,CLAY} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as H from '../../../core/base-heliport.js';

export const meta={
  id:'russia-heliport',name:'Heliport',faction:'russia',kind:'building',
  size:{hull:44,width:40},      // our own design size: the concrete slab everything stands on
  contact:[22,20],              // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:53,look:2.6,soft:2.6,clear:{plants:40}},
  sources:['https://productcenter.ru/products/92464/aerodromnaia-plita-pag14-nagruzka-50-t-6kh2-m','https://en.wikipedia.org/wiki/Marston_Mat','https://en.wikipedia.org/wiki/9K121_Vikhr','https://en.wikipedia.org/wiki/Kamov_Ka-50'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real heliport. The pad slabs (6 x 2 m) and the pierced steel mats (3.05 x 0.38 m) follow published sizes. Everything else is our own estimate, drawn round the Mi-26 and the American Chinook, so both sides have the same pad',
    'One pad stands close to its stores, to save room on the map, with 1.5 m to spare round the rotors of the Mi-26','The missile tubes are drawn round a missile 2.80 m long and 0.13 m thick. No source gave the size of the tube itself',
    'The workshop is for parts and engines. A whole helicopter does not fit inside, so repairs happen on the pad',
    'Only the workshop has an inside. The control hut is closed, with dark glass',
    'The pad is 0.16 m above the ground, so a helicopter standing on it must be lifted by that much',
    'The small door in the right workshop door does not open by itself',
    'Lamps are pale surfaces. They do not give off light',
    'The wind sock, the flag, the netting, the hoses, the tractor and the trolleys do not move',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),PAN=PAINT.russia.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BR}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,SIGNRED}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),ROADPAINT=on(K.ROADPAINT,CAST_SHEET),AMBER=on(K.AMBER,CAST_SHEET),{PI,sin,cos,abs,sign,min,max}=Math;
const PANEL=on(mix(GRN,CONCRETE,.30,{r:.92,p:.35}),CAST_SHEET),TIN=mix(GRN,STEEL,.18,{r:.8,m:.1,p:.5}),BRICK=on(mix(shade(RED,1.25),CANV,.42,{r:.93,p:.4}),CLAY),MORTAR=shade(CONCRETE,.905);

// ---------- the main sizes
const S=.16;                              // top of the slab, and of the pad, which lies level with it
export const PAD=H.PAD;                   // where a helicopter's middle point stands. core/base-heliport.js holds the space kept clear round it
const[PX,PZ]=PAD,P0=[-9,15],P1=[PZ-11,PZ+11]; // edges of the pad
const FX=-12.5,BX=-21.4,Z0=6.4,Z1=18,SZ=(Z0+Z1)/2,EV=5.6,RG=7.7; // workshop: front, back, left, right, middle, eaves, ridge
const DW=5.8,DH=4.9,HX=FX+.17;            // its door: width, top, hinge line
const TX0=-21,TX1=-17,TZ0=-17.5,TZ1=-13.5,TF=3.35,TH=5.75; // control hut: walls, floor of the upper room, its ceiling

// concrete cast in bays with open joints, patched with asphalt and worn, with the painted lines that belong to the ground
function slab(b){const y=S+.012,TAR=shade(DARK,1.5,{m:0,r:.95}),old=[shade(CONCRETE,.50),shade(CONCRETE,.95),TAR],GREY=shade(CONCRETE,.68),oil=shade(DARK,1.0,{m:0,r:.6}),dust=shade(CONCRETE,.56);
  b.prism([[-22,-.75],[22,-.75],[22,.02],[21.7,S-.03],[-22,S-.03]],-20,20,.03,CONCRETE);K.flat(b,[[-21.8,-19.8],[21.6,-19.8],[21.6,19.8],[-21.8,19.8]],S-.027,CONCRETE_DARK);
  const[a,c]=P0,[d,e]=P1;H.paving(b,-21.88,a,-19.88,19.88,S,3,10,GREY,{seed:13,old});H.paving(b,c,21.64,-19.88,19.88,S,2,10,GREY,{seed:15,old});H.paving(b,a,c,-19.88,d,S,6,1,GREY,{seed:17,old});H.paving(b,a,c,e,19.88,S,6,3,GREY,{seed:19,old});
  // the edge of the space kept clear, the way out of the workshop, walkway from the hut, parking boxes
  H.clearLine(b,y,ROADPAINT,{seed:4,dash:.5});
  K.lineMark(b,[-9.3,SZ],[-6.2,SZ-.1],.20,y,AMBER,{dash:[.9,0],seed:42});K.lineMark(b,[-6.2,SZ-.1],[-3.4,e+.2],.20,y,AMBER,{dash:[.8,0],seed:43});
  for(const s of[-1,1])K.lineMark(b,[-11.6,-13.1+s*.75],[-7.4,-13.1+s*.75],.12,y,ROADPAINT,{dash:[.9,.3],seed:50+s});
  H.parkBox(b,18.1,-16.9,4.2,2.5,y,ROADPAINT,61);H.parkBox(b,18.4,12.5,3.0,4.4,y,ROADPAINT,71);H.parkBox(b,17.9,-13.6,4.2,2.5,y,ROADPAINT,66);
  for(const[x,z,q,n]of[[17.6,-13.4,.45,1],[18.9,-16.9,.32,2],[-10.4,10.6,.55,3],[-9.6,13.8,.33,4],[3.0,14.9,.4,5],[-4.2,-16.4,.42,6],[17.2,3.0,.34,7],[-17.0,-2.6,.5,8],[-13.4,-.6,.3,9],[18.2,12.0,.35,10]])K.stain(b,x,S+.009,z,q,oil,n+40);
  for(const[x,z,q,n]of[[18.8,-4.2,1.2,21],[-13.2,-5.6,1.3,22],[8.8,13.2,1.0,23],[-19.4,.8,1.1,24]])K.stain(b,x,S+.005,z,q,dust,n);
  H.tyreMarks(b,[[16.0,-15.4],[17.2,-10.6],[17.5,-5.2],[17.1,.2],[16.9,4.8],[17.4,9.4]],S+.009,shade(CONCRETE,.44));H.tyreMarks(b,[[-11.4,8.0],[-11.0,4.2],[-10.9,-1.8],[-10.8,-7.6],[-10.4,-11.4]],S+.009,shade(CONCRETE,.46));
  for(const[x,z,q,L,n]of[[20.6,-8.6,2.4,4,1],[16.2,7.6,.4,3.4,2],[-20.6,-6.2,.3,5,3],[-13.8,1.7,2.6,4.4,4],[1.6,10.4,.2,5,5],[10.4,-17.4,3.4,4.4,6],[-13.4,-9.0,-.3,3.4,7],[20.6,3.6,1.8,3.8,8],[-6.6,11.0,1.2,3,9]])H.crack(b,x,z,q,L,S+.007,n+30);
  for(const[x,z]of[[18,-3],[18,-8.8],[18,2.6],[-12.4,-6.2],[-12.4,1.2],[-17.8,-6.2],[-17.8,1.2],[-2.6,-16.4],[8.6,-16.4]])H.tieDown(b,x,S,z,1.25);
  // dry grass that has come up through the joints near the edges
  for(const[x,z,l,n]of[[-21.7,-3,5,1],[-17.6,3.4,3.2,2],[21.4,6.4,3,3],[6,-19.7,6,4],[21.4,-11,3,5],[-13.4,19.7,3,6]])K.turf(b,(u,v)=>[x+(abs(z)>19?(u-.5)*l:(v-.5)*.12),S-.02,z+(abs(z)>19?(v-.5)*.12:(u-.5)*l)],46,[shade(CANV,1.2),shade(OLV,1.1),CANV],n);
}

// the pad: precast slabs 6 x 2 m with tarred joints, then paint. Everything here lies flat
// the pad: precast slabs 6 x 2 m with tarred joints and their lifting eyes, then paint. Everything here lies flat
function pad(b){const x=PX,z=PZ,y=S+.012,R=K.dice(77),cx=(P0[0]+P0[1])/2;
  for(let i=0;i<4;i++)for(let j=0;j<11;j++){const X=P0[0]+3+i*6,Z=P1[0]+1+j*2;b.box(X,S-.025,Z,5.955,.05,1.955,.010,shade(CONCRETE,.86+R()*.28));for(const s of[-1,1])for(const q of[-1,1])K.flat(b,[[X+s*2.2-.1,Z+q*.8-.05],[X+s*2.2+.1,Z+q*.8-.05],[X+s*2.2+.1,Z+q*.8+.05],[X+s*2.2-.1,Z+q*.8+.05]],S+.005,DARK)}
  // large H and touchdown circle for the heavy helicopters, a yellow ring inside it for the small ones
  H.bigH(b,x,z,5.2,3.9,.86,y,ROADPAINT,40);K.ringMark(b,x,z,8.70,9.20,y,ROADPAINT,{n:100,gap:.0,seed:3});K.ringMark(b,x,z,3.78,4.02,y,AMBER,{n:44,gap:.22,seed:6});
  // corner marks, broken sides, guide lines and bars for the nose wheels
  for(const s of[-1,1])for(const q of[-1,1]){K.lineMark(b,[cx+s*11.5,z+q*10.5],[cx+s*7.7,z+q*10.5],.42,y,ROADPAINT,{dash:[.95,0],seed:4+s});K.lineMark(b,[cx+s*11.5,z+q*10.29],[cx+s*11.5,z+q*6.9],.42,y,ROADPAINT,{dash:[.9,0],seed:9+q})}
  for(const s of[-1,1]){K.lineMark(b,[cx+s*11.5,z-5.4],[cx+s*11.5,z+5.4],.20,y,ROADPAINT,{dash:[1.0,.8],seed:15+s});K.lineMark(b,[cx-6.2,z+s*10.5],[cx+6.2,z+s*10.5],.20,y,ROADPAINT,{dash:[1.0,.8],seed:18+s});K.lineMark(b,[x-2.4,z+s*4.6],[x-2.4,z+s*7.4],.32,y,ROADPAINT,{dash:[.8,0],seed:24+s})}
  K.lineMark(b,[x+4.02,z],[x+8.6,z],.26,y,AMBER,{dash:[1.1,0],seed:31});K.lineMark(b,[x+9.3,z],[P0[1]-.8,z],.26,y,AMBER,{dash:[1.1,0],seed:33});K.lineMark(b,[x-4.02,z],[x-8.6,z],.26,y,AMBER,{dash:[1.1,0],seed:32});
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4;for(const[q,k]of[[5.1,1],[8.0,1.4]])H.tieDown(b,x+cos(a)*q,S,z+sin(a)*q,k)}
  for(const[u,v,q,n]of[[4.9,2.6,.36,31],[-3.6,-2.9,.44,32],[6.4,-5.0,.30,33],[-5.4,4.4,.5,34]])K.stain(b,x+u,S+.008,z+v,q,shade(DARK,1.15,{m:0,r:.6}),n);
}

function workshop(b){
  const W={mat:PANEL,core:CONCRETE_DARK,rows:[1.5,3.0,4.5],pitch:1.85,skin:.06,gap:.022,bolt:false,bevel:.018,t:.24},L=FX-BX,D=Z1-Z0,win=[[1.0,2.6,3.2,4.0],[3.65,5.25,3.2,4.0],[6.3,7.9,3.2,4.0]];
  onWall(b,'right',BX,0,Z1,b=>K.wall(b,L,S,EV,{...W,holes:win}));onWall(b,'left',FX,0,Z0,b=>K.wall(b,L,S,EV,{...W,holes:win}));onWall(b,'back',BX,0,Z0,b=>K.wall(b,D,S,EV,{...W,holes:[[7.505,8.455,S-.02,S+2.1]]}));
  for(const u of[1.8,4.45,7.1]){onWall(b,'right',BX+u,3.6,Z1,b=>glazed(b,1.6,.8,4));onWall(b,'left',FX-u,3.6,Z0,b=>glazed(b,1.6,.8,4))}onWall(b,'back',BX,S,Z0+7.98,b=>K.door(b,GRN,GRN2));
  // front: brick between concrete piers, with the door opening in it
  onWall(b,'front',FX,0,Z1,b=>K.heliBrick(b,D,S,EV,{holes:[[D/2-DW/2,D/2+DW/2,S-.02,DH]],brick:BRICK,mortar:MORTAR,seed:5}));
  for(const s of[-1,1]){b.box(FX+.06,(S+EV)/2,SZ+s*(D/2-.16),.34,EV-S,.38,.03,PANEL);b.box(FX+.05,(S+DH)/2,SZ+s*(DW/2+.14),.24,DH-S,.28,.025,CONCRETE);b.box(FX+.26,S+.45,SZ+s*(DW/2+.34),.24,.9,.24,.03,shade(CONCRETE,.95));for(const y of[.62,.80])b.box(FX+.26,y+.02,SZ+s*(DW/2+.34),.252,.08,.252,.004,y>.7?SIGNRED:ROADPAINT)}
  b.box(FX+.05,DH+.16,SZ,.28,.32,DW+.56,.025,CONCRETE);for(const x of[BX,FX])for(const z of[Z0,Z1])b.box(x+(x<-17?.02:-.02),(S+EV)/2,z,.30,EV-S,.30,.025,PANEL);
  for(const z of[Z0,Z1])b.box((BX+FX)/2,S+.14,z+sign(z-SZ)*.08,L,.28,.14,.02,CONCRETE_DARK);b.box((BX+FX)/2,EV-.06,Z0,L+.1,.16,.36,.02,CONCRETE);b.box((BX+FX)/2,EV-.06,Z1,L+.1,.16,.36,.02,CONCRETE);
  // gable ends in corrugated metal, ventilator, rafters and the roof
  for(const[x,s]of[[FX,1],[BX,-1]]){const g=[[Z0+.05,EV],[Z1-.05,EV],[SZ,RG-.04]];b.loft(g.map(([z,y])=>[x-s*.10,y,z]),g.map(([z,y])=>[x,y,z]),.01,GRN);for(let i=1;i<32;i++){const z=Z0+i*D/32,h=(1-abs(z-SZ)/(D/2))*(RG-.06-EV);if(h>.12)b.box(x+s*.012,EV+h/2,z,.035,h,.09,.008,GRN)}}
  onWall(b,'front',FX+.03,6.35,SZ,b=>K.louvre(b,1.4,.7,DARK,GRN2));
  const e=.42,o=.45,ye=EV+.05-(RG-EV)/(D/2)*o;for(const s of[-1,1]){const z=SZ+s*(D/2+o);K.heliSheet(b,[BX-e,ye+.10,z],[FX+e,ye+.10,z],[BX-e,RG+.08,SZ],[FX+e,RG+.08,SZ],56,TIN,{both:false});
    // solid deck under the sheet: without it the lighter battle copy loses the roof
    {const h=RG-ye-.02,w=D/2+o;b.at((BX+FX)/2,(ye+RG)/2+.09-.062,SZ+s*w/2,s*Math.atan2(h,w),0,0).box(0,0,0,L+e*2,.05,Math.hypot(h,w),.006,TIN).pop()}
    b.box((BX+FX)/2,ye+.04,z-s*.02,L+e*2,.13,.06,.008,GRN2);b.at((BX+FX)/2,ye+.04,z+s*.06).cyl(-L/2-e,L/2+e,.075,GRN2,10,.01).pop();for(const x of[BX-.1,FX+.05])K.line(b,[[x,ye,z+s*.06],[x,ye-.25,z],[x,EV-.6,Z0*(s<0)+Z1*(s>0)+s*.14],[x,S+.3,Z0*(s<0)+Z1*(s>0)+s*.14],[x+.1,S+.12,Z0*(s<0)+Z1*(s>0)+s*.3]],.045,GRN2,8);
    for(const x of[BX-e+.02,FX+e-.02])K.beam(b,[x,ye+.05,z],[x,RG+.03,SZ],.16,.05,GRN2,[1,0,0],.008)}
  b.at((BX+FX)/2,RG+.10,SZ).cyl(-L/2-e,L/2+e,.13,GRN2,12,.02).pop();
  for(const x of[-19.4,-16.95,-14.5]){b.post(x,RG+.08,SZ,.20,.34,GRN2,16,.01);b.post(x,RG+.40,SZ,.30,.10,GRN2,18,.04);b.post(x,RG+.46,SZ,.16,.10,GRN,16,.04)} // ventilators on the ridge
  for(const s of[-1,1])onWall(b,'front',FX+.03,4.0,SZ+s*4.1,b=>K.bulkhead(b));onWall(b,'front',FX+.03,1.5,SZ-4.35,b=>{b.box(0,0,.08,.46,.64,.16,.016,GRN2);b.box(0,0,.165,.36,.52,.012,.006,GRN);K.line(b,[[0,.3,.06],[0,4.0,.06]],.022,STEEL)});
  // stove pipe up the right wall
  b.tube([[-18.27,1.3,Z1-.1],[-18.27,1.3,Z1+.42],[-18.27,1.5,Z1+.48],[-18.27,3.0,Z1+.66],[-18.27,8.0,Z1+.66]],.085,DARK,10,22);b.post(-18.27,8.02,Z1+.66,.17,.05,DARK,14,.01);
}
// window with a green steel frame and n panes
function glazed(b,w,h,n){K.frame(b,-w/2,w/2,-h/2,h/2,GRN2,{w:.07,d:.09});b.box(0,0,-.04,w,h,.04,.002,GLASS);for(let i=1;i<n;i++)b.box(-w/2+i*w/n,0,.01,.04,h,.05,.006,GRN2);b.box(0,h*.12,.01,w,.035,.045,.006,GRN2)}

// inside of the workshop: green to shoulder height, limewash above, darker further in where little daylight reaches
function inside(b){
  const x0=BX+.26,x1=FX-.27,z0=Z0+.27,z1=Z1-.27,h=EV-.12,n=5,step=(x1-x0)/n,D=(m,q=.62)=>shade(m,q);
  for(let i=0;i<n;i++){const x=x0+(i+.5)*step,q=.40+.12*i;b.box(x,S+.006,SZ,step-.004,.014,z1-z0,.002,shade(CONCRETE,q*.8));for(const z of[z0,z1]){b.box(x,(S+1.5)/2,z,step-.002,1.5-S,.05,.002,shade(GRN,q*1.3));b.box(x,(1.55+h)/2,z,step-.002,h-1.55,.05,.002,shade(CONCRETE,q*1.05))}
    // roof underside and a steel truss in each bay
    for(const s of[-1,1]){const e=SZ+s*(Z1-SZ),m=shade(STEEL,q*1.1);K.surface(b,(u,v)=>[x-step/2+u*step,EV+.02+(RG-EV-.03)*v,e+(SZ-e)*v],1,1,shade(GRN,q),true);const X=x-step/2+.08;K.beam(b,[X,EV-.06,e-s*.2],[X,RG-.10,SZ],.09,.07,m,[1,0,0],.006);for(const[u,v]of[[.25,.25],[.5,.5],[.75,.75]]){const z=e+(SZ-e)*u;b.bar([X,h-.02,z],[X,EV-.06+(RG-.04-EV)*u,z],.022,m,5);b.bar([X,h-.02,z],[X,EV-.06+(RG-.04-EV)*min(1,u+.25),e+(SZ-e)*min(1,u+.25)],.018,m,5)}}
    b.box(x-step/2+.08,h-.02,SZ,.08,.10,z1-z0,.006,shade(STEEL,q*1.1))}
  b.box(x0,(S+1.5)/2,SZ,.06,1.5-S,z1-z0,.004,shade(GRN,.52));b.box(x0,(1.55+h)/2,SZ,.06,h-1.55,z1-z0,.004,shade(CONCRETE,.44));b.loft([[x0,h,z0],[x0,h,z1],[x0,RG-.1,SZ]],[[x0+.03,h,z0],[x0+.03,h,z1],[x0+.03,RG-.1,SZ]],.002,shade(GRN,.42));
  for(const s of[-1,1])b.box(x1+.02,(S+h)/2,SZ+s*(DW/2+1.3),.05,h-S,2.6,.003,shade(CONCRETE,.75));b.box(x1+.02,(DH+h)/2,SZ,.05,h-DH,z1-z0,.003,shade(CONCRETE,.6));
  // travelling crane beam with its chain hoist
  b.box(-16.8,h-.30,SZ,.20,.30,z1-z0-.1,.015,D(AMBER,.62));for(const z of[z0+.12,z1-.12])b.box((x0+x1)/2,h-.52,z,x1-x0,.16,.12,.010,D(STEEL,.9));b.box(-16.8,h-.58,SZ+.2,.36,.28,.34,.025,D(GRN,1.1));b.bar([-16.8,h-.7,SZ+.2],[-16.8,2.3,SZ+.2],.012,STEEL,5);K.torus(b,-16.8,2.21,SZ+.2,.08,.020,STEEL,0,0,0,12);
  // back wall: racks and a drawing board. Left: bench and tools. Right: spare blades
  onWall(b,'front',x0+.04,S,SZ-3.9,b=>K.shelves(b,2.4,2.2,3,[D(OLV),D(GRN2,.9),D(CAN2,.6)],{seed:6}));onWall(b,'front',x0+.04,S,SZ-1.3,b=>K.shelves(b,2.0,2.2,3,[D(OLV),D(GRN,.8),D(CAN2,.55)],{seed:15}));onWall(b,'front',x0+.04,S,SZ+2.18,b=>K.door(b,D(GRN2,.8),D(GRN2,.6),{lamp:false}));
  b.box(x0+.05,3.1,SZ-1.1,.04,.8,2.0,.008,D(CANV,.6));b.box(x0+.075,3.1,SZ-1.1,.012,.68,1.86,.003,shade(WHT,.36,{r:.94}));for(let i=0;i<7;i++)b.box(x0+.083,2.9+(i%3)*.18,SZ-1.85+i*.25,.006,.07,.17,.001,i%3?DARK:RED);
  onWall(b,'right',-17.0,S,z0+.04,b=>K.workbench(b,2.6));onWall(b,'right',-17.0,2.05,z0+.04,b=>K.tools(b,2.4,1.1));
  b.at(-17.2,S,z1-.55);K.bladeRack(b,6.8,3,shade(PAN,.8,{p:.1}),D(STEEL,1));b.pop();b.at(-16.8,S+.01,SZ+.2,0,-.2,0);K.engineStand(b,D(GRN,1.2));b.pop();b.at(-19.3,S+.01,SZ+2.6,0,.5,0);K.engineStand(b,D(GRN,1.0));b.pop();
  for(const x of[-19.7,-17.1,-14.4])for(const s of[-1,1]){b.at(x,h-.06,SZ+s*2.5);K.striplight(b,1.2);b.pop()}b.box(-13.6,S+.45,z0+1.45,.55,.85,.7,.02,shade(GRN,.9));for(let i=0;i<4;i++)b.box(-13.32,S+.2+i*.19,z0+1.45,.02,.025,.5,.004,STEEL);
  b.box(-16.8,S+.03,SZ+.2,1.2,.04,.8,.01,DARK);K.barrel(b,-14.1,S,z0+3.1,D(GRN,.8));b.at(-13.3,S,z1-.4);K.jerryCan(b,D(OLV,.9));b.pop();
}

// one leaf of the workshop door, drawn shut. s: 1 for the right leaf, -1 for the left
function leaf(s){const b=new Builder(),w=DW/2-.015,z=SZ+s*(w/2+.008),y0=S+.05,y1=DH-.02,h=y1-y0,y=(y0+y1)/2,x=HX+.03;
  b.box(x,y,z,.05,h,w,.010,GRN);for(let i=0;i<11;i++)b.box(x+.032,y,z-w/2+.20+i*(w-.4)/10,.022,h-.24,.07,.007,shade(GRN,.97));
  for(const q of[y0+.06,y0+h*.36,y0+h*.70,y1-.06])b.box(x+.045,q,z,.05,.12,w,.010,GRN2);for(const q of[-1,1])b.box(x+.045,y,z+q*(w/2-.06),.05,h,.12,.010,GRN2);
  K.beam(b,[x+.062,y0+.12,z+s*(w/2-.14)],[x+.062,y0+h*.35,z-s*(w/2-.14)],.09,.02,GRN2,[1,0,0],.004);
  for(let i=0;i<3;i++){const c=z-.62+i*.62;b.box(x+.050,y0+h*.85,c,.035,.46,.50,.008,GRN2);b.box(x+.070,y0+h*.85,c,.010,.36,.40,.003,GLASS);b.box(x+.076,y0+h*.85,c,.012,.36,.03,.003,GRN2)}
  for(const q of[.75,2.1,3.45]){b.post(HX,q-.13,SZ+s*DW/2,.045,.26,STEEL,12,.006);b.box(x+.075,q,SZ+s*(DW/2-.42),.022,.11,.80,.006,GRN2)}
  b.bar([x+.10,y0+.3,SZ+s*.16],[x+.10,y0+2.3,SZ+s*.16],.018,STEEL,7);for(const q of[.5,1.4,2.1])b.box(x+.085,y0+q,SZ+s*.16,.05,.08,.09,.008,GRN2);b.bar([x+.10,y0+1.2,SZ+s*.16],[x+.17,y0+1.2,SZ+s*.30],.013,STEEL,6);
  if(s>0){const c=z+.25;for(const q of[-.44,.44])b.box(x+.060,y0+1.05,c+q,.03,1.95,.05,.005,DARK);b.box(x+.060,y0+2.02,c,.03,.05,.93,.005,DARK);b.box(x+.09,y0+1.0,c-.30,.03,.18,.05,.006,STEEL)}
  b.box(x-.03,y,z,.012,h-.2,w-.2,.004,shade(GRN,.85));if(s<0)b.box(x+.06,y,SZ-.005,.04,h,.10,.008,GRN2);return b.geometry()}

function hut(b){
  const w=TX1-TX0,d=TZ1-TZ0,cx=(TX0+TX1)/2,cz=(TZ0+TZ1)/2,y1=TF-.12;
  // brick ground floor on a concrete footing
  const F=(f,x,z,L,holes,seed)=>onWall(b,f,x,0,z,b=>K.heliBrick(b,L,S+.3,y1,{holes,brick:BRICK,mortar:MORTAR,seed}));
  F('front',TX1,TZ1,d,[[2.55,3.5,S,S+2.4],[.7,1.7,1.35,2.35]],11);F('right',TX0,TZ1,w,[[1.4,2.6,1.35,2.35]],12);F('left',TX1,TZ0,w,[],13);onWall(b,'back',TX0,0,TZ0,b=>K.wall(b,d,S+.3,y1,{holes:[[1.4,2.6,1.6,2.4]],mat:PANEL,core:CONCRETE_DARK,pitch:2,rows:[1.6],bolt:false,skin:.04}));
  for(const[x,z,l,q]of[[cx,TZ0,w,0],[cx,TZ1,w,0],[TX0,cz,d,1],[TX1,cz,d,1]])q?b.box(x+sign(x-cx)*-.08,S+.15,z+(x>cx?.55-.55:0),.34,.32,l+.18,.02,CONCRETE_DARK):b.box(x,S+.15,z-sign(z-cz)*.08,l+.18,.32,.34,.02,CONCRETE_DARK);
  onWall(b,'front',TX1+.02,S+.30,TZ1-3.025,b=>K.door(b,GRN,GRN2,{h:2.04,lamp:true,side:-1}));b.box(TX1+.45,S+.09,TZ1-3.025,.75,.18,1.3,.02,CONCRETE);b.box(TX1+.25,S+.22,TZ1-3.025,.35,.16,1.2,.02,CONCRETE);
  onWall(b,'front',TX1+.02,1.85,TZ1-1.2,b=>glazed(b,1.0,1.0,2));onWall(b,'right',TX0+2.0,1.85,TZ1+.02,b=>glazed(b,1.2,1.0,3));onWall(b,'back',TX0-.02,2.0,TZ0+2.0,b=>K.louvre(b,1.2,.8,DARK,GRN2));
  for(const[f,x,y,z,l]of[['front',TX1,2.42,TZ1-1.2,1.3],['right',TX0+2,2.42,TZ1,1.5]])onWall(b,f,x,y,z,b=>b.box(0,.06,.03,l,.16,.10,.012,CONCRETE)); // lintels
  // floor slab that sticks out as a walkway on two sides, with railings
  const sx=1.05;b.box(cx+sx/2,TF-.06,cz+sx/2,w+sx+.24,.20,d+sx+.24,.025,CONCRETE);for(const[x,z]of[[TX1+.92,TZ1+.92],[TX1+.92,TZ0+.2],[TX0+.2,TZ1+.92]]){b.box(x,(S+TF-.16)/2,z,.12,TF-.16-S,.12,.012,GRN2);b.box(x,S+.02,z,.30,.04,.30,.006,STEEL)}
  // glazed upper room: green panels below, big panes above
  const U=[TX0+.12,TX1-.05,TZ0+.12,TZ1-.05],y0=TF+.04,sill=y0+.92,hd=TH-.12;b.box((U[0]+U[1])/2,(y0+sill)/2,(U[2]+U[3])/2,U[1]-U[0],sill-y0,U[3]-U[2],.02,GRN2);b.box((U[0]+U[1])/2,(sill+hd)/2,(U[2]+U[3])/2,U[1]-U[0]-.08,hd-sill,U[3]-U[2]-.08,.004,GLASS);
  const lx=U[1]-U[0],lz=U[3]-U[2];for(const[f,x,z,l]of[['front',U[1],(U[2]+U[3])/2,lz],['back',U[0],(U[2]+U[3])/2,lz],['right',(U[0]+U[1])/2,U[3],lx],['left',(U[0]+U[1])/2,U[2],lx]])onWall(b,f,x,0,z,b=>{const n=4;for(let i=0;i<=n;i++)b.box(-l/2+i*l/n,(sill+hd)/2,-.02,i%n?.07:.13,hd-sill,.10,.010,GRN);for(const y of[sill+.02,hd-.03])b.box(0,y,0,l+.06,.10,.12,.012,GRN);b.box(0,sill+.42,-.02,l,.04,.07,.006,GRN);for(let i=0;i<n;i++)if(!(f==='right'&&i===3))b.box(-l/2+(i+.5)*l/n,(y0+sill)/2,.008,l/n-.10,.74,.03,.010,GRN)});
  onWall(b,'right',U[1]-.62,y0,U[3]+.02,b=>K.door(b,GRN,GRN2,{w:.86,h:2.0,lamp:false}));
  // hipped metal roof with wide eaves
  const R=(g,y)=>[[U[0]-g,y,U[2]-g],[U[1]+g,y,U[2]-g],[U[1]+g,y,U[3]+g],[U[0]-g,y,U[3]+g]];b.loft(R(.62,TH-.12),R(.62,TH+.04),.02,GRN2);b.loft(R(.60,TH+.035),R(-1.35,TH+.85),.02,TIN);for(let i=1;i<9;i++)for(const s of[-1,1]){const t=i/9*2-1,k=1-abs(t)*.0,L=(v,q)=>v+q,a=.60,m=min(1,(1-abs(t))*(lx/2+a)/(a+1.35)),zz=(U[2]+U[3])/2,xx=(U[0]+U[1])/2,H=lx/2+a,yv=u=>TH+.055+.815*u;b.bar([xx+t*H,yv(0),zz+s*H],[xx+t*H,yv(m),zz+s*(H-1.95*m)],.016,TIN,4);b.bar([xx+s*H,yv(0),zz+t*H],[xx+s*(H-1.95*m),yv(m),zz+t*H],.016,TIN,4)}
  // railings on the walkway and steel stairs up to it from the front
  const y=TF+.04,ex=TX1+1.0,ez=TZ1+1.0;K.railing(b,[[TX0,y,ez],[ex,y,ez]],GRN2);K.railing(b,[[ex,y,TZ1-.20],[ex,y,TZ0-.05],[TX1,y,TZ0-.05]],GRN2);K.railing(b,[[TX0-.05,y,TZ1],[TX0-.05,y,ez]],GRN2);
  const n=17,run=.23;b.at(ex+.08+n*run,S,TZ1+.35,0,PI,0);K.stairs(b,n,GRN2,DARK,{rise:(TF+.04-S)/n,run,w:.95});b.pop();
  // roof kit: aerials, searchlight on a post, loudspeakers, chimney
  const r=TH+.75;for(const[x,z,h]of[[cx-.35,cz-.35,3.4],[cx+.3,cz+.35,2.6]]){b.at(x,r,z);K.whip(b,h,-.04);b.pop()}b.post(cx+.42,r-.05,cz-.42,.035,1.35,GRN2,10);b.post(TX0+.7,TH+.2,TZ0+.75,.11,1.1,DARK,14,.01);b.post(TX0+.7,TH+1.32,TZ0+.75,.18,.05,DARK,16,.01);
  for(const s of[-1,1]){b.at(U[1]+.55,TH+.18,cz+s*1.5,0,-s*.5,0);b.box(0,-.02,0,.08,.12,.08,.008,GRN2);b.at(0,.16,0).lathe([[-.16,0],[-.16,.06],[-.02,.07],[.20,.20],[.21,.20],[.02,.05]],16,shade(GRN,1.1)).pop();b.pop()}
  b.at(ex-.1,y+1.15,cz-.9);b.post(0,-.05,0,.04,.12,GRN2,10);for(const s of[-1,1])b.box(0,.22,s*.24,.05,.36,.03,.006,GRN2);b.at(0,.30,0,0,0,-.06);b.cyl(-.18,.14,.20,GRN,20,.02);b.cyl(.13,.17,.215,GRN2,20,.006);b.cyl(.165,.175,.18,shade(WHT,1.1),20,.002);b.pop();b.pop();
}

function fuel(b){
  // pump cabinet, pipes from the tanks, hoses to the pad
  b.at(3,0,7.6);
  for(const z of[8.85,10.95])b.tube([[-6.46,S+.12,z],[-5.6,S+.10,z],[-4.9,S+.10,9.9+(z-9.9)*.4],[-4.0,S+.16,9.9]],.05,STEEL,8,12);
  b.box(-3.3,S+.08,9.9,1.7,.16,1.2,.02,CONCRETE);b.box(-3.3,S+.80,9.9,1.35,1.30,.85,.03,GRN);b.box(-3.3,S+1.50,9.9,1.5,.08,1.0,.02,GRN2);onWall(b,'left',-3.3,S,9.475,b=>{b.box(-.34,.88,.012,.58,1.0,.02,.008,GRN2);b.box(.33,1.08,.012,.56,.58,.02,.008,DARK);for(const x of[.18,.46])b.at(x,1.2,.024,0,-PI/2,0).cyl(0,.02,.09,WHT,16,.004).pop();for(let i=0;i<3;i++)b.at(.16+i*.17,.94,.022,0,-PI/2,0).cyl(0,.05,.03,i?STEEL:RED,10,.004).pop();b.at(.33,.52,0);K.louvre(b,.5,.3,DARK,GRN2,4);b.pop()});
  K.fuelHose(b,[[-2.6,9.35],[-1.9,8.4],[-.9,8.05],[-.2,7.4],[.5,6.6],[1.5,6.1],[2.2,5.5],[2.0,4.4],[1.2,3.8]],S+.004);K.fuelHose(b,[[-3.0,9.35],[-3.1,8.1],[-3.7,7.2],[-3.2,6.1],[-2.5,5.3],[-1.9,4.4]],S+.004);
  // hose drum on a stand
  b.at(-1.0,S,10.2);for(const s of[-1,1]){b.bar([-.42,.02,s*.42],[0,.72,s*.42],.028,GRN2,7);b.bar([.42,.02,s*.42],[0,.72,s*.42],.028,GRN2,7);b.at(0,.72,s*.34,0,PI/2,0).cyl(-.012,.012,.52,GRN,24,.004).pop();for(const u of[-.42,.42])b.box(u,.02,0,.08,.04,.95,.006,GRN2)}for(let i=0;i<7;i++)K.torus(b,0,.72,-.255+i*.085,.34,.043,RUB,0,0,0,18);b.pop();
  // red fire board on posts, sand box, extinguishers
  b.at(.95,S,10.7);for(const s of[-1,1])b.box(s*.78,.95,0,.07,1.9,.07,.008,DARK);b.box(0,1.2,.02,1.7,1.15,.05,.01,SIGNRED);b.box(0,1.86,0,1.9,.05,.42,.01,GRN2);onWall(b,'left',0,1.2,-.005,b=>{for(const x of[-.55,-.25]){b.bar([x,-.45,.04],[x,.42,.04],.014,CANV,6);x<-.4?b.box(x,-.34,.04,.20,.26,.012,.004,STEEL):b.box(x+.06,.36,.04,.20,.09,.02,.004,STEEL)}b.at(.12,.20,.10,0,0,-PI/2).lathe([[-.02,.13],[0,.14],[.26,.05],[.28,0]],14,shade(SIGNRED,.8)).pop();b.bar([.40,-.35,.05],[.40,.40,.05],.012,STEEL,5);b.tube([[.40,.40,.05],[.47,.46,.05],[.52,.40,.05]],.012,STEEL,5,6)});b.box(0,.30,-.45,1.1,.60,.60,.02,shade(SIGNRED,.9));b.box(0,.62,-.45,1.16,.05,.66,.012,SIGNRED);b.pop();
  b.at(-4.65,S,7.9,0,-.5,0);K.extinguisherCart(b);b.pop();b.pop();
  // second fuel point on the far side: drums, a hand pump and a hose point
  for(const[x,z,m]of[[-6.4,-19.0,OLV],[-5.7,-19.05,GRN],[-5.0,-19.0,OLV],[-6.0,-18.4,GRN]])K.barrel(b,x,S,z,m);b.at(-2.4,S,-18.7);H.hosePoint(b,GRN,GRN2);b.pop();b.tube([[-5.0,S+.95,-19.0],[-4.6,S+1.0,-19.0],[-4.1,S+.3,-18.9],[-3.4,S+.05,-18.7],[-2.8,S+.32,-18.7]],.035,RUB,7,16);
  K.fuelHose(b,[[-2.4,-18.2],[-2.0,-17.0],[-.8,-16.4],[.6,-16.8],[2.0,-16.3],[2.2,-15.0],[1.4,-14.2]],S+.004);K.fuelHose(b,[[-2.4,-19.2],[-1.2,-19.4],[1.0,-18.9],[3.0,-18.6],[4.6,-17.9],[5.0,-16.6]],S+.004);
}

function arms(b){
  b.at(7.4,0,7.8);
  // sandbag bay with long ammunition boxes and fuel cans
  K.sandbags(b,[[6.2,11.55],[13.9,11.55],[13.9,8.9]],4,{y:S,seed:17,mat:on(shade(CAN2,1.15),CANVAS),seg:8});K.sandbags(b,[[5.9,9.6],[5.9,11.4]],4,{y:S,seed:18,mat:on(shade(CAN2,1.15),CANVAS),seg:8});
  for(const[x,z,y,r,L]of[[7.7,10.75,0,.02,2.6],[7.72,10.75,.37,-.02,2.6],[7.7,10.1,0,-.03,2.6],[7.68,10.72,.74,.02,2.6],[10.4,10.8,0,.02,1.9],[10.42,10.8,.37,.04,1.9],[10.4,10.15,0,-.02,1.9]]){b.at(x,S+y,z,0,r,0);K.longCrate(b,L,.33,.48,y===.37?shade(OLV,.9):OLV);b.pop()}
  for(let i=0;i<2;i++){b.at(12.3+i*.55,S,10.75,0,.06*i,0);K.crate(b,.46,.30,.36,i%2?GRN2:OLV);b.pop()}
  b.pop();
}

function yard(b){
  b.at(9.8,S,19.0);K.windsock(b,6.0,GRN2,[SIGNRED,ROADPAINT]);b.pop();
  const fx=-13.4,fz=-10.4;b.post(fx,S-.05,fz,.24,.32,CONCRETE,18,.03);b.post(fx,S+.2,fz,.055,8.6,shade(WHT,.65,{r:.5}),14,.01);b.post(fx,S+8.8,fz,.09,.12,BR,12,.05);
  b.at(fx-.05,S+7.0,fz,0,-.95,0);const F=[shade(RED,1.25,{r:.95}),K.FLAGBLUE,shade(WHT,.85,{r:.95})];K.flag(b,2.6,1.6,(u,v)=>F[Math.floor(v*3)],20,12);b.pop();
  // stores between the hut and the workshop, drums by the fence
  for(const[x,z,w,h,d,m,y,r]of[[-13.4,-18.5,1.1,.55,.7,GRN2,0,.1],[-13.4,-18.5,.9,.4,.55,OLV,.56,.02],[-12.1,-18.5,.9,.5,.6,OLV,0,-.1]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const[x,z]of[[-15.8,-19.0],[-15.15,-18.95],[-15.5,-18.3]])K.barrel(b,x,S,z,GRN);for(let i=0;i<4;i++){b.at(1.0-i*.21,S,18.9,0,PI/2,0);K.jerryCan(b,i%2?OLV:shade(OLV,.8));b.pop()}
  // spare steel mats stacked on timbers
  b.at(-17.4,S,-9.9);for(const u of[-1.1,1.1])b.box(u,.05,0,.10,.10,1.0,.006,shade(CANV,.6));for(let i=0;i<8;i++)b.box((i%2)*.05,.115+i*.03,-.2+(i%2)*.4,3.05,.024,.37,.004,shade(STEEL,.8+.08*(i%4)));b.pop();
  // tractor with its tow bar and wheel blocks
  b.at(18.0,S,-17.0,0,PI+.05,0);H.tug(b,GRN,GRN2,{lamp:SIGNRED});b.pop();b.at(17.8,S,-13.7,0,PI-.05,0);H.towBar(b,4.4,SIGNRED);b.pop();for(const[x,z,r]of[[20.6,-14.2,.3],[20.65,-13.4,-.2]]){b.at(x,S,z,0,r,0);H.chocks(b,SIGNRED);b.pop()}
}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['pad',pad],['workshop',workshop],['control_hut',hut],['workshop_inside',inside],['fuel_point',fuel],['weapon_store',arms],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('fuel_tank',shape(b=>K.fuelTank(b,4.3,.90,1.22,GRN,GRN2)),[[-6.1,S,16.45],[-6.1,S,18.55]]);
  copies('fence_panel',shape(b=>K.fencePanel(b,{cols:5,rows:4})),[[-21.66,S,-18.1,PI/2],[-21.66,S,-15.1,PI/2],[-21.66,S,-12.1,PI/2],[-20.1,S,-19.66],[-17.1,S,-19.66],[-14.1,S,-19.66],[-11.1,S,-19.66],[-8.1,S,-19.66]]);
  copies('generator',shape(b=>K.generator(b,GRN,GRN2)),[[-9.2,S,-18.7,PI]]);
  copies('air_conditioner',shape(b=>K.acUnit(b,GRN,GRN2)),[[-16.95,S,5.6,PI]]);
  copies('floodlight',shape(b=>K.floodlight(b,6.6,GRN2)),[[-9.6,S,19.3,.85],[-6.9,S,-17.6,-.6],[21.2,S,16.0,PI-.7],[21.2,S,-19.3,PI+.7]]);
  const L=[];for(let i=0;i<9;i++)L.push([21.4,S,-17.2+i*4]);for(let i=0;i<6;i++)L.push([.2+i*4,S,-19.6]);for(let i=0;i<6;i++)L.push([-6.5+i*4,S,15.2]);
  copies('edge_light',shape(b=>K.edgeLight(b)),L);
  copies('steel_mat',shape(b=>K.piercedMat(b,7,shade(STEEL,1.15,{r:.8,m:.35,p:.6}),{seed:3})),[[-10.9,S,SZ-1.53],[-10.9,S,SZ+1.53],[4.2,S,16.6]]);
  copies('missile_trolley',shape(b=>{K.weaponTrailer(b,2.6,1.05,GRN,GRN2);b.at(0,.54,0);K.tubePack(b,2.95,.095,3,2,shade(OLV,.85,{r:.7}),GRN2);b.pop()}),[[14.6,S,15.6,.05],[18.4,S,12.2,PI/2+.08]]);
  copies('rocket_trolley',shape(b=>{K.weaponTrailer(b,2.2,1.25,GRN,GRN2);for(const s of[-1,1]){for(const u of[-.45,.45])b.prism([[u-.05,.50],[u+.05,.50],[u+.05,.64],[u-.05,.64]],s*.31-.24,s*.31+.24,.01,GRN2);b.at(0,.88,s*.31);K.rocketPod(b,1.70,.26,[1,7,12],shade(GRN,1.05),shade(OLV,1.1));b.pop()}}),[[18.2,S,15.5,-.08]]);
  copies('work_platform',shape(b=>K.workStand(b,7,GRN,DARK)),[[11.2,S,17.0]]);
  root.add(mk(shape(b=>{const f=(u,v)=>[13.4+7.8*u,3.0-.45*v+.10*cos(u*4*PI)-.30*sin(PI*v)*(1-.4*abs(sin(u*2*PI))),16.7+v*2.9];K.camoNet(b,f,[CAN2,OLV,GRN,PAN],{n:1000,seed:6});for(const u of[0,.5,1])for(const v of[0,1]){const p=f(u,v);b.bar([p[0],S,p[2]],[p[0],p[1]+.05,p[2]],.03,GRN2,7)}}),'net'));
  // two swing doors
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left';return{node:K.hinged(root,mk(leaf(s),''),name,[HX,0,SZ+s*DW/2]),name,axis:[0,1,0],limits:s>0?[-100,0]:[0,100],moves:{doors:[[0,0],[1,-100*s]]}}});
  const spin=new THREE.Group();spin.name='wind_gauge';spin.position.set((TX0+TX1)/2+.42,TH+2.05,(TZ0+TZ1)/2-.42);spin.add(mk(shape(K.windGauge),'wind_gauge_mesh'));root.add(spin);
  // markings
  const ink='#c9c4b2',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(f,w,h,x,y,z,r,seed)=>{const d=decal(f,w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put(text('ВП-1'),1.05,.24,FX+.1915,DH+.16,SZ,PI/2,3);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(PAD[0],0,PAD[1]);root.add(spawn);
  // the ground crew: core/crew-heliport.js
  const crew={...H.CREW,floor:S,wait:[-13.7,13.5],out:[[-14.7,10.95],[-11.9,10.95],[-8.6,10.8],[-4.4,7.5],[-1.4,3.6]],pump:{out:[[-12.6,13.2],[-9.5,13.2],[-3,13.5],[-.4,14.2]],stand:[-.14,16.2],face:-PI/2,hose:[-.14,S+.94,17.0]}};
  return{root,sheets:surfacesReady(),bed:[MORTAR,BRICK],crew,spawn,moving,radars:[{node:spin,name:'wind_gauge',axis:'y',speed:2.6}]}}
