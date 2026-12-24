// USA Heliport: makes, rearms and repairs helicopters. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at forward arming and refuelling points: a pad of interlocking metal planks,
// a fabric maintenance shelter on arched frames with folding doors, a glass control cabin on a 20-foot container, a pillow tank and
// fabric fuel drums with their pump and hoses, missile and rocket trailers, and earth-filled wire baskets.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {vehicleMat} from '../../../core/world.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'usa-heliport',name:'Heliport',faction:'usa',kind:'building',
  size:{hull:30,width:24},      // our own design size: the concrete slab everything stands on
  contact:[15,12],              // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:27,look:2.4,soft:2.2},
  sources:['https://www.globalsecurity.org/military/library/policy/army/fm/1-111/j63-84.htm','https://www.navy.mil/Resources/Fact-Files/Display-FactFiles/Article/2168362/agm-114bkmn-hellfire-missile','https://apps.dtic.mil/sti/pdfs/ADA429168.pdf','https://www.marcorsyscom.marines.mil/Portals/105/PfM/LCES/ES/Bulk%20Fuel%20and%20Water%20Systems/Bulk%20Fuel%20Systems/Info%20Sheets/DRUMFABRICCOLLAPSIBLELIQUIDFUEL500GALLON.pdf','https://www.globalsecurity.org/military/systems/aircraft/uh-60a-specs.htm'],
  known:[
    'An original design, not a real heliport. The missiles (1.62 m long, 0.18 m thick), the metal planks of the pad (0.61 x 3.66 m, 38 mm thick), the fuel drums (2.03 m long) and the container shelter follow published sizes. Everything else is our own estimate, drawn round rotors 14.6 and 16.4 m across',
    'Real forward refuelling points keep helicopters 30 m or more apart. Here one pad stands close to its stores, to save room on the map',
    'The shelter is for parts and engines. A whole helicopter does not fit inside, so repairs happen on the pad',
    'Only the maintenance shelter has an inside. The control cabin and the container are closed, with dark glass',
    'The pad is 0.20 m above the ground, so a helicopter standing on it must be lifted by that much',
    'Lamps are pale surfaces. They do not give off light',
    'The wind sock, the flag, the hoses and the carts do not move',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),PANEL=PAINT.usa.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK,ROADPAINT,AMBER,SIGNRED}=K,{PI,sin,cos,abs,sign,max,min}=Math,NAVY=shade(GLASS,2.0,{r:.95,m:0}),STRIPE=shade(RED,1.25,{r:.95}),CLOTHWHITE=shade(WHT,.85,{r:.95});
const FABRIC=mix(TAN,CANV,.35,{r:.9,p:.3}),FAB2=shade(FABRIC,.82),MATTING=mix(PAINT.usa.main,STEEL,.42,{r:.92,m:0,p:.7}),MISSILE=shade(OLV,.62,{r:.6});

// ---------- the main sizes
const S=.16;                              // top of the slab
export const PAD=[5.4,-2.3];              // middle of the landing pad. Nothing over 1 m high within 9.25 m of it
const PH=9.45,PT=S+.040;                  // half the width of the metal pad, and its top
const FX=-6.4,BX=-14.4,SZ=-4.7;           // maintenance shelter: front, back, middle
const DW=5.6,DH=4.05,HX=FX+.10;           // its door: width, top, hinge line
const CZ=3.6,CX=-11.1;                    // container under the control cabin
// outline of the shelter from the right foot over the top to the left foot, [z,y]
const HALF=new THREE.CatmullRomCurve3([[4.5,S],[4.46,1.5],[4.28,2.7],[3.7,3.85],[2.6,4.85],[1.3,5.55],[0,5.95]].map(([z,y])=>new THREE.Vector3(z,y,0))),NP=9;
const RIGHT=Array.from({length:NP+1},(_,i)=>{const p=HALF.getPoint(i/NP);return[p.x,p.y]}),ARCH=[...RIGHT,...RIGHT.slice(0,-1).reverse().map(([z,y])=>[-z,y])];
const archAt=v=>{const t=v*(ARCH.length-1),i=min(ARCH.length-2,Math.floor(t)),k=t-i;return[ARCH[i][0]+(ARCH[i+1][0]-ARCH[i][0])*k,ARCH[i][1]+(ARCH[i+1][1]-ARCH[i][1])*k]};
const zAt=y=>{for(let i=0;i<NP;i++)if(RIGHT[i+1][1]>=y){const k=(y-RIGHT[i][1])/(RIGHT[i+1][1]-RIGHT[i][1]);return RIGHT[i][0]+(RIGHT[i+1][0]-RIGHT[i][0])*k}return 0};
// flat end wall: an outline of [z,y] points, d thick, its outer face at x
const gable=(b,x,d,pts,mat)=>b.loft(pts.map(([z,y])=>[x-d,y,SZ+z]),pts.map(([z,y])=>[x,y,SZ+z]),.012,mat);

function slab(b){
  b.prism([[-15,-.75],[15,-.75],[15,.02],[14.7,S],[-15,S]],-12,12,.03,CONCRETE);
  for(const x of[-10.5,-4.3])b.box(x,S+.001,0,.03,.006,23.9,.001,CONCRETE_DARK);for(const z of[7.35])b.box(0,S+.001,z,29.2,.006,.03,.001,CONCRETE_DARK);
  // drain between the pad and the shelter
  b.box(-4.75,S+.004,-2.3,.30,.014,18.6,.003,DARK);for(let i=0;i<62;i++)b.box(-4.75,S+.010,-11.5+i*18.4/61,.24,.012,.09,.002,STEEL);
}

// the pad: metal planks, then paint. Everything here lies flat
function pad(b){const[x,z]=PAD,y=PT+.007;
  K.planks(b,x-PH,x+PH-.15,z-PH,z+PH,S,MATTING,{seed:4});
  for(const s of[-1,1]){b.box(x-.075,S+.03,z+s*(PH+.05),PH*2-.15,.055,.12,.012,TAN2);b.box(x-.075+s*(PH-.02),S+.03,z,.12,.055,PH*2+.2,.012,TAN2)}
  K.ringMark(b,x,z,6.6,7.0,y,ROADPAINT,{n:90,seed:2});K.ringMark(b,x,z,2.15,2.40,y,AMBER,{n:40,seed:5});
  // H in the middle
  for(const s of[-1,1])K.lineMark(b,[x-1.35,z+s*.80],[x+1.35,z+s*.80],.40,y,ROADPAINT,{dash:[.68,0],seed:30+s});K.lineMark(b,[x,z-.60],[x,z+.60],.40,y,ROADPAINT,{dash:[.6,0],seed:33});
  // lead-in line, stop bars for the wheels, corner marks and a broken yellow edge
  K.lineMark(b,[x+2.4,z],[x+PH-.5,z],.26,y+.002,AMBER,{dash:[.9,0],seed:3});K.lineMark(b,[x-6.6,z],[x-2.4,z],.26,y,AMBER,{dash:[.9,0],seed:8});
  for(const s of[-1,1]){K.lineMark(b,[x-1.6,z+s*2.4],[x-1.6,z+s*4.3],.22,y,ROADPAINT,{dash:[.6,0],seed:7});K.lineMark(b,[x-1.4,z+s*3.35],[x+1.8,z+s*3.35],.16,y,ROADPAINT,{dash:[.6,.4],seed:9});
    K.lineMark(b,[x-PH+.45,z+s*(PH-.42)],[x+PH-.6,z+s*(PH-.42)],.18,y,ROADPAINT,{dash:[1.4,.7],seed:11+s});K.lineMark(b,[x+s*(PH-.5)-.08,z-PH+.6],[x+s*(PH-.5)-.08,z+PH-.6],.18,y,ROADPAINT,{dash:[1.4,.7],seed:14+s})}
  // arrow at the front that shows the way in
  for(const s of[-1,1])K.lineMark(b,[x+6.0,z],[x+7.1,z+s*1.0],.24,y+.004,AMBER,{dash:[.7,0],seed:20+s});
  // tie-down rings and earthing points
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4;b.post(x+cos(a)*4.9,PT,z+sin(a)*4.9,.10,.008,DARK,14,.002);K.torus(b,x+cos(a)*4.9,PT+.014,z+sin(a)*4.9,.055,.010,STEEL,PI/2,0,0,12)}
}

function shelter(b){
  const n=6,L=FX-BX,step=L/n;
  // fabric skin, drawn tight over the frames so that it dips a little between them
  for(let i=0;i<n;i++)K.surface(b,(u,v)=>{const[z,y]=archAt(1-v),k=1-.016*sin(PI*u)*sin(PI*v);return[BX+(i+u)*step,S+(y-S)*k,SZ+z*k]},4,NP*2,shade(FABRIC,.96+.05*(i%2)));
  for(let i=0;i<=n;i++){const x=BX+i*step;b.tube(Array.from({length:25},(_,k)=>{const[z,y]=archAt(k/24);return[x,y+.01,SZ+z*1.003]}),i%n?.05:.075,FAB2,7,36)}
  // ends: above the door, beside it, and the closed back
  const zs=zAt(DH);gable(b,FX,.07,[[zs,DH],...RIGHT.filter(p=>p[1]>DH+.02),...RIGHT.slice(0,-1).reverse().filter(p=>p[1]>DH+.02).map(([z,y])=>[-z,y]),[-zs,DH]],FABRIC);
  for(const s of[-1,1])gable(b,FX,.07,[[DW/2,S],...RIGHT.filter(p=>p[1]<DH-.02),[zs,DH],[DW/2,DH]].map(([z,y])=>[z*s,y]),FABRIC);
  gable(b,BX+.07,.07,ARCH,FABRIC);
  // steel door frame, seams, straps and the closed roll of cloth over the door
  for(const s of[-1,1]){b.box(FX+.03,(S+DH)/2,SZ+s*(DW/2+.09),.12,DH-S,.16,.012,TAN2);b.box(FX+.02,(S+3)/2,SZ+s*3.75,.03,3-S,.05,.004,FAB2);for(const y of[.8,2.0,3.3])b.box(FX+.08,y,SZ+s*(DW/2+.10),.05,.18,.12,.01,DARK)}
  b.box(FX+.04,DH+.10,SZ,.15,.18,DW+.5,.014,TAN2);b.at(FX+.16,DH+.33,SZ-DW/2-.1,0,-PI/2,0).cyl(0,DW+.2,.11,FAB2,14,.02).pop();for(let i=0;i<7;i++)b.box(FX+.16,DH+.33,SZ-2.6+i*.87,.25,.25,.05,.01,STRAP);
  for(const z of[-1.2,0,1.2])b.box(FX+.01,5.0,SZ+z,.025,abs(z)>1?.62:1.1,.05,.004,FAB2);onWall(b,'front',FX,5.02,SZ,b=>K.louvre(b,.8,.5,DARK,TAN2));
  for(const s of[-1,1])onWall(b,'front',FX+.02,3.45,SZ+s*3.45,b=>K.bulkhead(b));
  // skirt weighed down, pegs and guy ropes
  for(const s of[-1,1]){b.box((FX+BX)/2,S+.10,SZ+s*4.56,L,.20,.14,.03,FAB2);for(let i=0;i<=n;i++){const x=BX+i*step,zz=SZ+s*4.5;b.box(x,S+.03,SZ+s*4.72,.26,.06,.34,.01,STEEL);if(i%2===0&&s<0){b.bar([x,3.3,zz+.35],[x,S+.05,zz-.95],.009,STRAP,4);b.box(x,S+.05,zz-.97,.07,.14,.07,.01,STEEL)}}}
  // round fabric air duct and its heater unit at the back corner, door for people on the right side
  for(const x of[-12.6,-9.1])for(const s of[-1,1]){const y=1.75,z=SZ+s*(zAt(y)+.02);onWall(b,s>0?'right':'left',x,y,z,b=>{K.frame(b,-.42,.42,-.30,.30,FAB2,{w:.06,d:.05});b.box(0,0,.01,.84,.60,.02,.003,GLASS);})}
}

// inside of the shelter: frames, lining, engine, blades, bench. Darker further in, where little daylight reaches
function inside(b){const n=6,x0=BX+.08,x1=FX-.08,L=x1-x0,step=L/n,k=i=>.42+.10*i;
  for(let i=0;i<n;i++){const q=k(i);K.surface(b,(u,v)=>{const[z,y]=archAt(v);return[x0+(i+u)*step,S+(y-S)*.985-.02,SZ+z*.982]},1,NP*2,shade(FABRIC,q*.95));b.box(x0+(i+.5)*step,S+.006,SZ,step-.01,.014,8.76,.002,shade(CONCRETE,q*.85));
    const x=x0+i*step+.06;for(const r of[.965,.915])b.tube(Array.from({length:21},(_,j)=>{const[z,y]=archAt(j/20);return[x,S+(y-S)*r-.02,SZ+z*r]}),.028,shade(STEEL,q*1.3),5,20);
    for(let j=1;j<20;j++){const p=(j,r)=>{const[z,y]=archAt(j/20);return[x,S+(y-S)*r-.02,SZ+z*r]};b.bar(p(j-.5,j%2?.965:.915),p(j+.5,j%2?.915:.965),.012,shade(STEEL,q*1.2),4)}}
  for(const v of[.28,.5,.72]){const[z,y]=archAt(v);b.bar([x0,S+(y-S)*.94,SZ+z*.94],[x1,S+(y-S)*.94,SZ+z*.94],.022,shade(STEEL,.8),6)}
  b.loft(ARCH.map(([z,y])=>[x0+.005,S+(y-S)*.985-.02,SZ+z*.98]),ARCH.map(([z,y])=>[x0+.03,S+(y-S)*.985-.02,SZ+z*.98]),.002,shade(FABRIC,.42));
  const D=(m,q=.65)=>shade(m,q);
  // back wall: shelves and a board. Left: bench and tools. Right: spare blades
  for(const[z,w,s]of[[-2.6,2.2,4],[0,2.0,9]])onWall(b,'front',x0+.05,S,SZ+z,b=>K.shelves(b,w,2.1,3,[D(OLV),D(CAN2),D(TAN2,.6),D(PANEL,.6)],{seed:s}));
  onWall(b,'front',x0+.05,S,SZ+2.6,b=>K.door(b,D(TAN2,.6),D(TAN2,.45),{lamp:false}));b.box(x0+.06,3.1,SZ-.6,.04,.75,2.2,.008,DARK);b.box(x0+.085,3.1,SZ-.6,.012,.64,2.1,.003,shade(WHT,.40,{r:.94}));for(let i=0;i<8;i++)b.box(x0+.093,2.92+(i%3)*.17,SZ-1.45+i*.24,.006,.06,.18,.001,i%3?DARK:RED);
  const zl=SZ-4.05;onWall(b,'right',-10.6,S,zl,b=>K.workbench(b,2.6));for(const x of[-11.8,-9.4])b.box(x,1.5,zl-.02,.06,2.7,.06,.006,DARK);onWall(b,'right',-10.6,2.0,zl,b=>K.tools(b,2.4,1.1));onWall(b,'right',-8.05,S,zl,b=>K.shelves(b,1.9,1.9,3,[D(OLV,.9),D(TAN2,.9),D(CAN2,.9)],{seed:23}));
  b.at(-10.4,S,SZ+3.25);K.bladeRack(b,6.4,3,shade(DARK,1.1,{m:.05}),D(TAN2,.9));b.pop();
  b.at(-9.3,S+.01,SZ-.35,0,.25,0);K.engineStand(b,shade(AMBER,.62));b.pop();b.at(-11.6,S+.01,SZ+.9,0,-.4,0);K.engineStand(b,shade(AMBER,.5));b.pop();
  // hoist on a rail with its hook, lamps, red tool chest, fire extinguisher, drip tray
  b.box((x0+x1)/2,5.02,SZ-.35,L-.3,.18,.13,.008,D(AMBER,.55));b.box(-9.1,4.82,SZ-.35,.40,.24,.30,.02,DARK);b.bar([-9.1,4.7,SZ-.35],[-9.1,2.35,SZ-.35],.010,STEEL,5);K.torus(b,-9.1,2.27,SZ-.35,.07,.018,STEEL,0,0,0,12);
  for(const x of[-12.6,-10,-7.6])for(const s of[-1,1]){b.at(x,4.45,SZ+s*1.9);K.striplight(b,1.5);b.pop()}
  b.box(-7.45,S+.52,SZ-2.35,.75,.95,.50,.02,shade(RED,1.2));for(let i=0;i<5;i++)b.box(-7.07,S+.22+i*.17,SZ-2.35,.02,.025,.42,.004,STEEL);b.box(-9.3,S+.03,SZ-.35,1.2,.04,.8,.01,DARK);
  for(const[x,z]of[[-13.6,SZ+3.55],[-13.0,SZ+3.7]])K.barrel(b,x,S,z,D(OLV,.7));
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
  b.at(-4.4,S,9.75);K.pillowTank(b,4.9,3.0,.92,shade(CANV,.95,{r:.8}));b.pop();
  b.at(.35,S,9.9);b.box(0,.10,0,1.5,.08,.95,.012,TAN2);b.box(-.38,.42,0,.56,.52,.60,.03,TAN);b.box(-.38,.70,0,.40,.05,.44,.01,DARK);b.post(-.52,.72,.10,.035,.22,DARK,10);b.at(.05,.36,0).cyl(-.1,.18,.17,STEEL,18,.02).pop();b.post(.50,.14,0,.20,.78,TAN,22,.05);b.post(.50,.92,0,.10,.07,STEEL,14);b.at(.50,1.05,0,0,-.4,0).cyl(-.012,.012,.055,WHT,14,.003).pop();
  b.tube([[-.10,.40,0],[-.75,.40,.05],[-1.05,.16,.0],[-1.75,.12,-.1]],.05,RUB,8,14);b.tube([[.18,.36,0],[.32,.36,0],[.34,.30,0]],.045,STEEL,8,8);b.tube([[.68,.32,0],[.95,.30,0],[1.05,.10,-.15],[1.12,.05,-.4]],.045,RUB,8,12);for(const s of[-1,1])b.tube([[-.74,.14,s*.46],[-.74,.62,s*.46],[.74,.62,s*.46],[.74,.14,s*.46]],.018,TAN2,6);b.pop();
  // a branch pipe on the ground with two hoses that reach the edge of the pad
  b.box(1.5,S+.06,9.45,.16,.10,.16,.01,STEEL);
  K.fuelHose(b,[[1.5,9.4],[1.2,8.3],[.2,7.75],[-.9,7.3],[-1.1,6.4],[-.1,5.75],[1.0,5.4]],PT+.01);K.fuelHose(b,[[1.55,9.4],[2.4,8.6],[3.9,8.05],[5.2,8.0],[5.9,7.5],[6.1,6.5],[5.4,5.8]],PT+.01);
  // hose hangers with spare nozzles, earthing rod with its wire
  for(let i=0;i<4;i++)K.torus(b,1.75,S+.05+i*.05,11.2,.42,.030,RUB,PI/2,0,0,26);b.bar([2.05,S,8.3],[2.05,S+.62,8.3],.012,BR,6);b.tube([[2.05,S+.55,8.3],[2.4,S+.1,8.1],[2.9,S+.03,7.6],[3.1,S+.06,6.9]],.006,STEEL,4,10);
  b.at(-1.2,S,8.0,0,-.6,0);K.extinguisherCart(b);b.pop();for(const x of[-2.0,-2.35]){b.at(x,S,7.75);K.jerryCan(b,OLV);b.pop()}
}
const BR=MAT.brass;

function arms(b){
  // pallets of rockets in tubes, missile boxes, ammunition tins behind the basket wall
  for(const[x,z,r]of[[9.4,10.16,.03],[11.2,10.2,-.04]]){b.at(x,S,z,0,r,0);b.box(0,.07,0,1.7,.03,1.1,.005,shade(CANV,.7));for(const q of[-.45,0,.45])b.box(0,.03,q,1.7,.06,.10,.005,shade(CANV,.55));for(let i=0;i<3;i++)for(let j=0;j<6;j++)b.at(0,.165+i*.155,-.40+j*.16).cyl(-.80,.80,.068,shade(OLV,.85+.08*((i+j)%3)),9,.006).pop();for(const q of[-.5,.5])for(const[y,s]of[[.565,1]]){b.box(q,y,0,.05,.012,.98,.002,STRAP);for(const e of[-1,1])b.box(q,.32,e*.485,.05,.48,.012,.002,STRAP)}b.pop()}
  for(const[x,z,y,r]of[[7.3,10.3,0,.05],[7.32,10.3,.36,-.03],[7.3,10.3,.72,.02]]){b.at(x,S+y,z,0,r,0);K.crate(b,1.85,.34,.55,shade(OLV,1.0));b.pop()}for(let i=0;i<5;i++){b.at(12.9+(i%3)*.32,S+(i>2?.27:0),10.1,0,.05*i,0);b.box(0,.13,0,.28,.26,.44,.02,OLV);b.box(0,.275,0,.03,.02,.22,.005,DARK);b.pop()}
  b.at(5.0,S,9.5,0,.55,0);K.extinguisherCart(b);b.pop();
}

function yard(b){
  b.at(14.0,S,8.6);K.windsock(b,5.2,TAN2);b.pop();
  // flag pole at the back corner
  const fx=-5.0,fz=-9.75;b.post(fx,S-.05,fz,.22,.30,CONCRETE,18,.03);b.post(fx,S+.2,fz,.055,8.3,shade(WHT,.7,{r:.5}),14,.01);b.post(fx,S+8.5,fz,.09,.12,BR,12,.05);b.bar([fx+.06,1.2,fz],[fx+.06,8.5,fz],.006,STRAP,4);
  b.at(fx-.05,S+6.75,fz,0,-.95,0);K.flag(b,2.6,1.45,(u,v)=>u<.4&&v>6/13?NAVY:Math.floor(v*13)%2?CLOTHWHITE:STRIPE,20,13,[...Array(9).keys()].flatMap(r=>[...Array(r%2?5:6).keys()].map(c=>[.4*(c+(r%2?1:.5))/6,6/13+7/13*(r+.5)/9,.045])));b.pop();
  // stores by the shelter
  for(const[x,z,w,h,d,m,y,r]of[[-6.9,.75,1.1,.62,.75,OLV,0,.05],[-6.85,.75,.9,.44,.6,CAN2,.62,-.1],[-8.3,.7,.9,.7,.8,TAN2,0,-.08]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  // spare metal planks for the pad on timbers
  b.at(-8.5,S,6.35);for(const u of[-1.2,0,1.2])b.box(u,.05,0,.10,.10,.9,.006,shade(CANV,.6));for(let i=0;i<6;i++)b.box((i%2)*.05,.125+i*.045,(i%3)*.02,3.66,.038,.61,.005,shade(MATTING,.85+.05*(i%4)));for(const u of[-1.1,1.1])b.box(u,.375,0,.05,.012,.68,.002,STRAP);b.pop();
}

export function build(){
  const mat=vehicleMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['pad',pad],['shelter',shelter],['control_cabin',cabin],['shelter_inside',inside],['fuel_point',fuel],['weapon_store',arms],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('container',shape(b=>K.shelter(b,TAN,TAN2)),[[CX,S+.14,CZ]]);
  copies('basket_wall',shape(b=>K.basketWall(b,5,{seed:2})),[[-12.1,S,11.4],[8.4,S,11.4],[-12.1,S,-11.4,PI],[-14.4,S,7.9,PI/2]]);
  copies('fuel_drum',shape(b=>K.fabricDrum(b)),[[-8.8,S,8.6,.05],[-8.75,S,10.05,-.04],[-11.3,S,8.65,-.05],[-11.35,S,10.0,.03]]);
  copies('generator',shape(b=>K.generator(b,TAN,TAN2)),[[-7.62,S,-10.86,PI]]);
  copies('air_conditioner',shape(b=>K.acUnit(b,TAN,TAN2)),[[-14.0,S+2.83,CZ-.7,-PI/2],[-13.6,S,-10.0,PI]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.8,TAN2)),[[-5.0,S,6.6,.55],[-4.9,S,-11.3,-.5]]);
  const L=[],[px,pz]=PAD;for(let i=0;i<6;i++)for(const s of[-1,1]){const t=-7.75+i*3.1;L.push([px+t,S,pz+s*(PH+.22)]);if(s<0||i)L.push([px+s*(PH+(s<0?.24:-.0)),S,s<0&&i===4?1.95:pz+t])}
  copies('edge_light',shape(b=>K.edgeLight(b)),L.filter(([x,,z])=>x<14.6&&z>-11.9).concat([1,2,3,4].map(i=>[14.78,S-.02,pz-7.75+i*3.1])).filter((p,i,a)=>a.findIndex(q=>Math.hypot(p[0]-q[0],p[2]-q[2])<.3)===i));
  copies('missile_trailer',shape(b=>{K.weaponTrailer(b,2.5,1.15,TAN,TAN2);for(const u of[-.55,.45]){b.box(u,.56,0,.10,.10,1.1,.008,TAN2);b.box(u,.92,0,.08,.05,1.1,.008,TAN2);for(const s of[-1,1])b.box(u,.74,s*.53,.08,.40,.05,.006,TAN2)}for(let j=0;j<2;j++)for(let i=0;i<4;i++){b.at(-.05+.04*((i+j)%2),.72+j*.34,-.42+i*.28);K.missile(b,1.625,.089,.17,MISSILE,{mid:.13});b.pop()}}),[[7.6,S,8.75,.12],[-2.7,S,4.9,PI/2+.12]]);
  copies('rocket_trailer',shape(b=>{K.weaponTrailer(b,2.3,1.15,TAN,TAN2);for(const s of[-1,1]){for(const u of[-.45,.45])b.prism([[u-.05,.50],[u+.05,.50],[u+.05,.62],[u-.05,.62]],s*.29-.24,s*.29+.24,.01,TAN2);b.at(0,.83,s*.29);K.rocketPod(b,1.65,.205,[1,6,12],shade(TAN,.9),shade(OLV,1.1));b.pop()}}),[[11.3,S,8.7,-.10]]);
  copies('work_platform',shape(b=>K.workStand(b,8,shade(AMBER,.72,{p:.8}),DARK)),[[4.5,S,11.0]]);
  // folding doors: on each side one panel hangs on the frame and carries the next, so they fold flat against each other
  const moving=[];for(const s of[1,-1]){const side=s>0?'right':'left',a=K.hinged(root,mk(leaf(s,1),''),`door_${side}_outer`,[HX,0,SZ+s*DW/2]),c=K.hinged(a,mk(leaf(s,0),''),`door_${side}_inner`,[HX,0,SZ+s*DW/4],[HX,0,SZ+s*DW/2]);
    moving.push({node:a,name:a.name,axis:[0,1,0],limits:s>0?[-88,0]:[0,88],moves:{doors:[[0,0],[1,-88*s]]}},{node:c,name:c.name,axis:[0,1,0],limits:s>0?[0,175]:[-175,0],moves:{doors:[[0,0],[1,175*s]]}})}
  const X=CX-.75,r=S+.14+2.591+.10+2.05+.30,spin=new THREE.Group();spin.name='wind_gauge';spin.position.set(X+1.5,r+1.2,CZ-1.0);spin.add(mk(shape(K.windGauge),'wind_gauge_mesh'));root.add(spin);
  // markings
  const ink='#1c1b18',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(t,w,h,x,y,z,r,seed)=>{const d=decal(text(t),w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put('H-1',1.0,.55,FX+.0015,4.86,SZ+2.0,PI/2,3);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(PAD[0],0,PAD[1]);root.add(spawn);
  return{root,spawn,moving,radars:[{node:spin,name:'wind_gauge',axis:'y',speed:2.6}]}}
