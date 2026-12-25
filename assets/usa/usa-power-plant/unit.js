// USA Power Plant: the building that powers the base. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at field power sites: a prefabricated engine hall with a large generator set,
// its coolers and two tall silenced exhaust stacks on the roof, three containerised generator sets, a fenced yard with two oil-cooled
// transformers under a steel gantry, a control shelter, a diesel tank and a folding fuel tank inside a lined bank.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,FELT,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'usa-power-plant',name:'Power Plant',faction:'usa',kind:'building',
  what:'Power plant. Powers the base',place:20,
  size:{hull:20.1,width:17.2},  // our own design size: the concrete slab
  contact:[10.1,8.7],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:26,look:4.1,soft:2.2},
  sources:['https://service.multiquip.com/pdfs/EGC1000DD_Data_Sheet.pdf','https://gevernova.com/grid-solutions/products/brochures/Substation.pdf','https://www.marcorsyscom.marines.mil/Portals/105/PfM/LCES/ES/Bulk%20Fuel%20and%20Water%20Systems/Bulk%20Fuel%20Systems/Info%20Sheets/TANKFUELFABRICCOLLAPSIBLE3000GALLONCAPACITY.pdf','https://www.mod-sales.com/stock/hesco-concertainer-mil-1'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real power station. The folding fuel tank (4.27 m square, 1.17 m high), the transformers (about 2.7 x 2.4 x 2.5 m), the containers (6.06 x 2.44 x 2.59 m) and the earth baskets follow published sizes. Everything else is our own estimate',
    'Only the engine hall behind the big doors has an inside. The generator in it is still: only the cooling fans turn',
    'The containers, the control shelter and the doors for people do not open',
    'The wires stop at the gantry. Power reaches other buildings without a visible line',
    'No smoke or heat haze from the stacks yet',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),PANEL=PAINT.usa.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,GALV,HAZARD,COPPER,SOOT}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),{PI,cos,sin}=Math,ROOF=on(shade(WHT,.46,{r:.96,p:.6}),FELT),HOT=mix(GALV,STEEL,.45,{r:.6,p:.5});

// ---------- the main sizes
const S=.16;                                    // top of the slab
const X0=-3.6,X1=4.6,Z0=-4.4,Z1=1.4,RF=4.7;     // engine hall and its roof
const DZ=-1.5,DW=3.6,DH=3.5,HX=X1+.13;          // hall doors: middle, width, top of the opening, hinge line
const ROOM=[-3.1,-4.05,1.05,4.35];              // inside: back wall, left wall, right wall, ceiling
const PODS=[2.9,-.3,-3.5],PZ=5.12;              // the three container sets, side by side
const FR=.95,FANS=[[1.15,-2.55],[3.35,-2.55],[1.15,-.35],[3.35,-.35]],FY=RF+1.32; // roof coolers
const TX=-6.55,TZ=[-1.75,3.45],GX=-8.85,GH=6.7; // transformers and the gantry behind them

function slab(b){
  b.prism([[-10.05,-.7],[10.05,-.7],[10.05,.02],[9.88,S],[-10.05,S]],-8.6,8.6,.03,CONCRETE);
  for(const x of[-4.8,4.35])b.box(x,S+.001,0,.03,.006,17.1,.001,CONCRETE_DARK);for(const z of[-4.6,1.75])b.box(0,S+.001,z,19.7,.006,.03,.001,CONCRETE_DARK);
  // drain across the hall doors, and covered cable trenches from the hall to the yard
  b.box(5.2,S+.004,DZ,.30,.014,4.4,.003,DARK);for(let i=0;i<30;i++)K.block(b,5.2,S+.010,DZ-2.1+i*4.2/29,.24,.012,.05,STEEL);
  for(const z of TZ)for(let i=0;i<4;i++)b.box(-4.85+i*-.27,S+.012,z*.55,.25,.03,.70,.008,TAN2);for(let i=0;i<13;i++)b.box(-4.45,S+.012,-1.35+i*.27,.70,.03,.25,.008,i%4?TAN2:PANEL);
  // gravel-filled oil catch pits under the transformers
  for(const z of TZ){for(const s of[-1,1]){b.box(TX+s*1.62,S+.09,z,.16,.20,3.5,.02,CONCRETE);b.box(TX,S+.09,z+s*1.75,3.4,.20,.16,.02,CONCRETE)}b.box(TX,S+.03,z,3.1,.05,3.4,.004,CONCRETE_DARK)}
  // yellow edge strip in front of the doors
  for(const s of[-1,1])b.box(6.6,S+.004,DZ+s*2.05,3.2,.008,.11,.002,HAZARD);
}

function hall(b){
  const W={mat:TAN,core:TAN2,rows:[1.6,3.15]},D=Z1-Z0,L=X1-X0;
  onWall(b,'front',X1,0,Z1,b=>K.wall(b,D,S,RF,{...W,holes:[[Z1-DZ-DW/2,Z1-DZ+DW/2,S-.02,DH]]}));
  onWall(b,'right',X0,0,Z1,b=>K.wall(b,L,S,RF,{...W,bolt:false,holes:[[5.6,6.9,3.3,4.2],[1.2,2.5,3.3,4.2]]}));
  onWall(b,'left',X1,0,Z0,b=>K.wall(b,L,S,RF,{...W,bolt:false,holes:[[.9,2.6,3.2,4.2],[3.3,5.0,3.2,4.2],[5.7,7.4,3.2,4.2]]}));
  onWall(b,'back',X0,0,Z0,b=>K.wall(b,D,S,RF,{...W,bolt:false,holes:[[.55,1.50,S-.02,S+2.1],[2.4,4.9,1.2,3.4]]}));
  for(const x of[X0,X1])for(const z of[Z0,Z1])b.box(x+(x>0?.01:-.01),(S+RF)/2,z+(z>0?.01:-.01),.20,RF-S,.20,.025,TAN2);
  for(const z of[Z0,Z1])b.box((X0+X1)/2,S+.10,z+Math.sign(z)*.05,L,.20,.12,.02,CONCRETE_DARK);
  b.box((X0+X1)/2,RF-.10,(Z0+Z1)/2,L+.30,.20,D+.30,.025,TAN2);b.box((X0+X1)/2,RF+.001,(Z0+Z1)/2,L+.10,.012,D+.10,.002,ROOF);
  for(const x of[-1,.2,2.2])b.box(x,RF+.008,(Z0+Z1)/2,.05,.010,D,.002,DARK);
  for(const x of[1.75,4.15,6.55])onWall(b,'left',X1-x,3.7,Z0,b=>K.grille(b,1.7,1.0,DARK,TAN2));for(const x of[1.85,6.25])onWall(b,'right',X0+x,3.75,Z1,b=>K.grille(b,1.3,.9,DARK,TAN2));
  onWall(b,'back',X0,S,Z0+1.025,b=>K.door(b,TAN,TAN2));onWall(b,'back',X0,2.3,Z0+3.65,b=>{K.grille(b,2.5,2.2,DARK,TAN2,20);b.box(0,0,.05,.08,2.2,.06,.008,TAN2)});
  // door surround, rain hood, guard posts and lamps
  for(const s of[-1,1]){b.box(X1+.08,(S+DH)/2,DZ+s*(DW/2+.10),.14,DH-S,.18,.012,TAN2);for(const y of[.62,1.85,3.05])b.box(X1+.12,y,DZ+s*(DW/2+.13),.16,.24,.12,.012,DARK);b.box(X1+.55,S+.5,DZ+s*(DW/2+.50),.20,1.0,.20,.03,HAZARD);b.box(X1+.55,S+.62,DZ+s*(DW/2+.50),.206,.20,.206,.02,DARK)}
  b.box(X1+.08,DH+.10,DZ,.14,.20,DW+.38,.012,TAN2);b.at(X1+.05,DH+.34,DZ,0,0,-.16).box(.35,0,0,.72,.05,DW+.8,.012,TAN2).pop();for(const z of[-1.9,-.65,.65,1.9])b.bar([X1+.04,DH+.05,DZ+z],[X1+.60,DH+.22,DZ+z],.018,DARK,5);
  for(const s of[-1,1])onWall(b,'front',X1+.05,4.18,DZ+s*1.3,b=>K.bulkhead(b));
  // front wall: emergency stop box, meter cabinet, pipes
  onWall(b,'front',X1+.045,0,0,b=>{b.box(-.88,1.50,.10,.62,.95,.20,.016,TAN2);b.box(-.88,1.50,.205,.52,.84,.012,.006,TAN);b.box(-.98,1.72,.215,.20,.14,.01,.003,GLASS);b.at(-.72,1.70,.21,0,-PI/2,0).cyl(0,.05,.045,shade(RED,1.4),14,.01).pop();for(const x of[-1.05,-.88,-.71])K.line(b,[[x,1.97,.08],[x,4.45,.08]],.024,GALV);for(const y of[2.6,3.7])b.box(-.88,y,.06,.50,.05,.05,.005,DARK);
    b.box(3.95,1.35,.07,.36,.56,.14,.012,DARK);b.box(3.95,1.35,.145,.26,.40,.01,.004,HAZARD);K.line(b,[[3.95,1.63,.06],[3.95,4.45,.06]],.018,DARK)});
  for(const x of[-2.9,.6]){K.line(b,[[x,RF-.1,Z0-.12],[x,S+.25,Z0-.12],[x+.10,S+.08,Z0-.25]],.045,TAN2,8);for(const y of[1.2,2.6,3.9])b.box(x,y,Z0-.09,.13,.04,.12,.006,DARK)}
  for(const[x,z]of[[X1-.35,Z1],[-.8,Z1]])K.line(b,[[x,RF-.1,z+.10],[x,S+.2,z+.10]],.04,TAN2,8);
}

// the room behind the doors. Each surface gets darker further in, where little daylight reaches
function room(b){
  const[x0,z0,z1,h]=ROOM,x1=X1-.2,n=5,step=(x1-x0)/n,D=(m,q=.6)=>shade(m,q);
  for(let i=0;i<n;i++){const x=x0+(i+.5)*step,q=.40+.13*i;b.box(x,S+.004,(z0+z1)/2,step-.004,.014,z1-z0,.002,shade(CONCRETE,q*.8));b.box(x,h,(z0+z1)/2,step,.05,z1-z0,.004,shade(TAN2,q*.62));
    for(const z of[z0,z1]){const s=z<0?1:-1;b.box(x,(S+1.2)/2,z,step-.012,1.2-S,.05,.006,shade(OLV,q*1.1));b.box(x,(1.2+h)/2,z,step-.012,h-1.2,.05,.006,shade(WHT,q*.45));b.box(x-step/2,(S+h)/2,z+s*.06,.12,h-S,.10,.010,shade(TAN2,q*.8))}b.box(x-step/2+.02,h-.14,(z0+z1)/2,.10,.24,z1-z0,.010,shade(TAN2,q*.7))}
  b.box(x0,(S+1.2)/2,(z0+z1)/2,.06,1.2-S,z1-z0,.006,shade(OLV,.48));b.box(x0,(1.2+h)/2,(z0+z1)/2,.06,h-1.2,z1-z0,.006,shade(WHT,.20));
  for(const[a,c]of[[z0,DZ-DW/2],[DZ+DW/2,z1]])b.box(X1-.21,(S+h)/2,(a+c)/2,.05,h-S,c-a,.004,shade(TAN2,.75));b.box(X1-.21,(DH+h)/2,(z0+z1)/2,.05,h-DH,z1-z0,.004,shade(TAN2,.7));
  // the main generator set, its exhausts and its fuel line
  b.box(.75,S+.10,-2.05,5.7,.20,2.1,.02,shade(CONCRETE,.62));b.at(.75,S+.20,-2.05);const out=K.engineSet(b,shade(TAN,.98,{p:.15}),shade(OLV,.9),{k:.80});for(const[x,y,z]of out)K.pipe(b,[[x,y,z],[x,3.2,z],[x-.55,3.2,z],[x-.55,3.98,z]],.13,D(CANV,.85),{seg:12});b.pop();
  K.line(b,[[-.9,.75,-1.38],[-.9,S+.06,-1.15],[-.9,S+.06,z1-.2]],.022,D(COPPER),6);
  // switch cabinets along the right wall
  for(let i=0;i<5;i++){const x=-2.35+i*.92,q=.45+i*.10,m=shade(WHT,.42*(q+.25),{r:.6});b.at(x,S,z1-.03,0,PI,0);b.box(0,1.10,.30,.90,2.20,.60,.012,m);b.box(0,1.12,.605,.82,2.02,.02,.008,shade(m,1.08));b.box(0,1.82,.62,.56,.26,.012,.003,shade(GLASS,1.4));for(let k=0;k<3;k++){b.at(-.2+k*.2,1.50,.615,0,-PI/2,0).lathe([[0,.024],[.03,.022],[.03,0]],8,k===0?RED:k===1?HAZARD:D(OLV,1.4)).pop();b.at(-.2+k*.2,1.82,.622,0,-PI/2,0).lathe([[0,.075],[.012,.075],[.012,0]],12,shade(WHT,.6)).pop()}b.box(.33,1.12,.63,.03,.26,.03,.006,DARK);for(let k=0;k<5;k++)K.block(b,0,.34+k*.06,.618,.50,.02,.012,HOLE);b.pop()}
  b.box(-.5,2.72,z1-.33,4.7,.08,.46,.01,D(GALV,.6));for(let i=0;i<4;i++)K.line(b,[[-2.8,2.79,z1-.50+i*.09],[1.8,2.79,z1-.50+i*.09]],.026,D(RUB,1.2),6);
  // left wall: extinguishers; travelling hoist and lamps overhead
  for(const x of[-2.6,-2.1])b.post(x,S,z0+.35,.12,1.0,D(RED,1),14,.05);onWall(b,'front',x0+.03,S,.35,b=>K.door(b,D(TAN2,.6),D(TAN2,.45),{lamp:false}));
  b.box((x0+x1)/2,h-.36,-2.05,x1-x0-.2,.18,.13,.008,D(HAZARD,.75));b.box(2.6,h-.52,-2.05,.40,.22,.30,.02,D(HAZARD,.8));b.bar([2.6,h-.6,-2.05],[2.6,3.05,-2.05],.010,STEEL,5);K.torus(b,2.6,2.98,-2.05,.06,.016,STEEL,0,0,0,12);
  for(const x of[-1,1.2,3.2])for(const z of[-3.4,.1]){b.at(x,h-.20,z);K.striplight(b,1.4);b.pop()}
}

function roof(b){
  const y=RF+.01;
  // cooler: finned core in a frame on legs, four fan housings on top
  const x0=.0,x1=4.5,z0=-3.7,z1=.8,a=RF+.45,c=RF+1.05,xm=(x0+x1)/2,zm=(z0+z1)/2;for(const x of[x0+.1,xm,x1-.1])for(const z of[z0+.1,z1-.1]){b.box(x,(y+a)/2,z,.12,a-y,.12,.012,TAN2);b.box(x,y+.015,z,.28,.03,.28,.006,DARK)}
  b.box(xm,(a+c)/2,zm,x1-x0-.1,c-a-.1,z1-z0-.1,.01,HOLE);for(const q of[a+.04,c-.02]){b.box(xm,q,z0,x1-x0+.08,.10,.10,.012,TAN2);b.box(xm,q,z1,x1-x0+.08,.10,.10,.012,TAN2);b.box(x0,q,zm,.10,.10,z1-z0+.08,.012,TAN2);b.box(x1,q,zm,.10,.10,z1-z0+.08,.012,TAN2)}b.box(xm,c-.005,zm,x1-x0,.05,z1-z0,.012,TAN);
  for(const z of[z0,z1]){for(let i=0;i<46;i++)K.block(b,x0+.10+i*(x1-x0-.2)/45,(a+c)/2,z+Math.sign(z-zm)*-.01,.018,c-a-.12,.07,GALV);b.box(xm,(a+c)/2,z,.10,c-a,.12,.01,TAN2)}for(const x of[x0,x1]){for(let i=0;i<46;i++)K.block(b,x-Math.sign(x-xm)*.01,(a+c)/2,z0+.10+i*(z1-z0-.2)/45,.07,c-a-.12,.018,GALV);b.box(x,(a+c)/2,zm,.12,c-a,.10,.01,TAN2)}
  for(const[x,z]of FANS){b.at(x,c+.02,z);K.fanHousing(b,FR,.42,TAN);b.pop();b.box(x,c+.14,z+1.02,.20,.16,.10,.01,DARK)}
  for(const z of[-3.1,.2])K.pipe(b,[[x0,a+.3,z],[x0-.55,a+.3,z],[x0-.55,y+.02,z]],.085,GALV);
  // two silenced exhausts, braced together, with a service platform
  for(const z of[-3.0,-.2]){const x=-2.35;b.box(x,y+.05,z,1.5,.10,1.5,.015,TAN2);b.at(x,y+.10,z);for(let i=0;i<4;i++){const q=i*PI/2+PI/4;b.box(cos(q)*.55,.22,sin(q)*.55,.12,.44,.12,.01,DARK)}b.at(0,.35,0,0,0,PI/2).lathe([[0,0],[0,.45],[.22,.66],[2.55,.66],[2.80,.42],[2.80,0]],34,mix(TAN,GALV,.35)).lathe([[.55,.66],[.55,.685],[.63,.685],[.63,.66]],34,STEEL).lathe([[2.1,.66],[2.1,.685],[2.18,.685],[2.18,.66]],34,STEEL).pop();b.at(0,3.05,0);K.stack(b,4.0,.40,HOT,{joints:2});b.pop();b.pop()}
  for(const[p,q]of[[8.3,8.3],[10.2,10.2],[8.3,10.2],[10.2,8.3]])b.bar([-2.35,p+.0,-2.58],[-2.35,q,-.62],p===q?.035:.02,TAN2,7);for(const z of[-3.0,-.2])for(const yy of[8.3,10.2])K.ring(b,-2.35,yy,z,.415,.032,TAN2,PI/2,0,0,22);
  onWall(b,'back',-2.35-.68,0,-3.0,b=>K.ladder(b,RF+.1,8.0,TAN2,{w:.40}));
  // edge rails, hatch, vents
  K.railing(b,[[X0+.08,y,Z1-.06],[X0+.08,y,Z0+.06],[-.4,y,Z0+.06]],TAN2);K.railing(b,[[X0+.08,y,Z1-.06],[-.5,y,Z1-.06]],TAN2);
  for(const[x,z]of[[-1.0,1.0],[-.9,-4.0]]){b.post(x,y,z,.12,.45,TAN2,16,.01);b.post(x,y+.46,z,.20,.07,TAN2,18,.02)}b.box(-1.0,y+.12,-1.6,.8,.22,.9,.02,PANEL);
  onWall(b,'back',X0-.03,0,Z1-.45,b=>K.ladder(b,S+.2,RF+1.1,TAN2,{w:.42,cage:2.5}));
}

// one 20-foot container set: long on x, cooler at the +x end, exhaust at the -x end. y=0 is its underside
function pod(b){const L=6.058,W=2.438,H=2.591,x=L/2,z=W/2;
  for(const u of[-2.6,0,2.6])b.box(u,-.09,0,.26,.18,2.4,.012,shade(CANV,.6));
  b.box(0,H/2,0,L-.10,H-.12,W-.10,.012,TAN);for(const s of[-1,1])for(const q of[-1,1]){b.box(s*(x-.075),H/2,q*(z-.075),.15,H-.24,.15,.012,TAN2);for(const y of[.06,H-.06]){b.box(s*(x-.089),y,q*(z-.081),.178,.118,.162,.014,DARK);b.box(s*(x-.089),y,q*(z-.004),.085,.055,.010,.004,HOLE)}}
  for(const q of[-1,1])for(const y of[.07,H-.06])b.box(0,y,q*(z-.055),L-.36,.12,.09,.010,TAN2);for(const s of[-1,1])for(const y of[.07,H-.06])b.box(s*(x-.055),y,0,.09,.12,W-.33,.010,TAN2);
  // sides: two pairs of doors, a cooler grille and an air intake
  for(const f of['right','left'])onWall(b,f,0,0,(f==='right'?1:-1)*(z-.05),b=>{const m=f==='right'?1:-1;b.at(m*2.05,1.38,0);K.grille(b,1.35,1.75,DARK,TAN2,18);b.pop();b.at(m*-2.35,1.75,0);K.grille(b,.80,.90,DARK,TAN2,10);b.pop();
    for(const u of[-1.42,-.52,.38]){b.box(m*u+.0,1.28,.02,.86,2.05,.035,.012,TAN);b.box(m*u,1.75,.042,.60,.75,.014,.008,TAN);b.box(m*u,.80,.042,.60,.75,.014,.008,TAN);for(const y of[.55,1.28,2.0])K.block(b,m*u-.40,y,.045,.03,.14,.03,STEEL);b.bar([m*u+.34,.35,.055],[m*u+.34,2.2,.055],.013,STEEL,6);b.box(m*u+.34,1.22,.07,.06,.20,.03,.006,DARK)}b.box(m*-2.35,.80,.06,.62,.62,.12,.014,TAN2);b.box(m*-2.35,.80,.125,.50,.50,.012,.005,DARK);for(let i=0;i<4;i++)b.at(m*-2.35-.17+i*.115,.72,.13,0,-PI/2,0).lathe([[0,.042],[.07,.042],[.07,0]],8,i===3?shade(WHT,.7):i===2?RED:DARK).pop()});
  // cooler end, exhaust end
  onWall(b,'front',x-.05,H/2+.02,0,b=>{K.grille(b,2.0,2.05,DARK,TAN2,20);for(const u of[-.33,.33])b.box(u,0,.05,.05,2.05,.05,.006,TAN2)});onWall(b,'back',-x+.05,H/2,0,b=>{for(const u of[-.52,.52]){b.box(u,0,.02,1.0,2.2,.035,.012,TAN);for(const q of[-.30,.30])b.bar([u+q,-1.05,.06],[u+q,1.05,.06],.014,STEEL,6);b.box(u,-.1,.07,.60,.05,.03,.006,STEEL)}});
  // roof: fan, silencer, stack, walkway
  for(let i=0;i<5;i++)b.box(-.35+i*.32,H-.045,0,.16,.03,W-.42,.008,TAN);b.at(1.85,H-.03,0);b.box(0,.05,0,2.15,.10,2.15,.015,TAN2);b.at(0,.09,0);K.fanHousing(b,FR,.40,TAN);b.pop();b.pop();
  for(const u of[-2.45,-1.05])b.box(u,H+.12,0,.10,.30,.70,.01,DARK);b.at(-1.75,H+.62,0).lathe([[-1.05,0],[-1.05,.22],[-.95,.38],[.80,.38],[.92,.20],[.92,0]],26,HOT).pop();for(const u of[-2.45,-1.05])K.ring(b,u,H+.62,0,.385,.024,STEEL,0,PI/2,0,22);K.pipe(b,[[-.85,H+.62,0],[-.45,H+.62,0],[-.45,H-.05,0]],.11,HOT);
  b.at(-2.45,H+.95,0);K.stack(b,3.25,.20,HOT,{joints:2,seg:18});b.pop();for(const s of[-1,1])b.bar([-2.45,H+2.6,0],[-1.9,H+.02,s*.95],.010,STEEL,4);b.bar([-2.45,H+2.6,0],[.55,H+.02,0],.010,STEEL,4);
  for(const u of[-2.7,2.85])for(const s of[-1,1])K.torus(b,u,H+.04,s*1.08,.06,.014,STEEL,0,0,0,10);
}

// switchyard behind the hall
function yard(b){
  const hv=[];for(const z of TZ){b.at(TX,S,z,0,PI/2,0);const o=K.transformer(b,TAN,TAN2,{L:2.25,W:1.15,H:1.95,depth:.52,conservator:false,rails:false,high:.80});b.pop();hv.push(o.high.map(([x,y,q])=>[TX+q,S+y,z-x]));
    // low-voltage cables: a covered duct from the short bushings to the trench
    const l=o.low.map(([x,y,q])=>[TX+q,S+y,z-x]);b.box(TX+.98+.55,3.05,z+.15,.60,.10,2.0,.01,GALV);for(const p of l)K.wire(b,p,[TX+1.30,3.02,p[2]],.10,.028,RUB);for(const s of[-.7,.95]){b.box(TX+1.55,1.60,z+s,.10,2.85,.10,.01,GALV)}for(let i=0;i<4;i++)K.line(b,[[TX+1.62,3.0,z-.35+i*.20],[TX+1.72,S+.05,z-.35+i*.20]],.036,RUB,7)}
  // gantry: two lattice masts and a lattice beam
  for(const z of[-4.35,6.05]){b.box(GX,S+.12,z,.95,.30,.95,.03,CONCRETE);b.at(GX,S+.26,z);K.lattice(b,GH,GALV,{s0:.75,s1:.45});b.post(0,GH,0,.02,1.5,STEEL,7);b.pop()}
  const y=GH+.10,za=-4.35,zb=6.05,n=16;for(const s of[-1,1])for(const d of[-.17,.17])b.bar([GX+s*.17,y+d,za],[GX+s*.17,y+d,zb],.026,GALV,6);for(let i=0;i<n;i++){const p=za+i*(zb-za)/n,q=za+(i+1)*(zb-za)/n,k=i%2?1:-1;for(const s of[-1,1])b.bar([GX+s*.17,y-.17*k,p],[GX+s*.17,y+.17*k,q],.013,GALV,4);for(const d of[-.17,.17])b.bar([GX-.17*k,y+d,p],[GX+.17*k,y+d,q],.011,GALV,4)}
  // breakers on a steel frame: three porcelain columns for each transformer, a copper bar along the top, wires up and across
  TZ.forEach((z,k)=>{const F=[-.95,0,.95].map(q=>z+q);for(const s of[-1.15,1.15])for(const d of[-.28,.28])b.box(GX+d,S+.75,z+s,.09,1.5,.09,.008,GALV);for(const d of[-.28,.28])b.box(GX+d,S+1.5,z,.10,.12,2.6,.01,GALV);b.box(GX,S+.85,z,.42,.72,.80,.02,TAN2);b.box(GX-.22,S+.85,z,.02,.60,.68,.008,TAN);
    F.forEach((q,i)=>{for(const d of[-.24,.24]){b.at(GX+d,S+1.56,q);K.insulator(b,1.15,.125,{n:11});b.pop()}b.bar([GX-.30,S+2.74,q],[GX+.30,S+2.74,q],.030,COPPER,8);b.at(GX,S+2.74,q,0,PI/2,0).cyl(-.05,.05,.055,STEEL,10).pop();
      const top=[GX,y-.17,q],end=[GX,y-1.25,q];K.string(b,top,end,{n:7});const h=hv[k][2-i];K.wire(b,end,[GX-.24,S+2.76,q],.0,.013);K.wire(b,end,h,.35,.014)})});
  // fire wall between the transformers
  // earthing straps and a lightning rod
  for(const z of TZ)b.box(TX-1.2,S+.03,z+.9,2.2,.012,.05,.002,COPPER);
}

function site(b){
  // cable tray on posts between the hall and the containers, with branches
  const z=1.80,y=3.12;for(const x of[4.0,1.3,-1.9,-4.6]){b.box(x,(S+y)/2,z,.10,y-S,.10,.010,GALV);b.box(x,y-.03,z,.08,.06,.52,.006,GALV);b.box(x,S+.015,z,.26,.03,.26,.005,DARK)}for(const s of[-1,1])b.box(-.45,y+.05,z+s*.23,9.1,.10,.02,.003,GALV);for(let i=0;i<31;i++)K.block(b,-4.9+i*.30,y+.01,z,.04,.02,.46,GALV);
  for(let i=0;i<5;i++)K.line(b,[[4.0-i*.1,y+.05,z-.17+i*.085],[-4.9,y+.05,z-.17+i*.085]],.030,i%2?RUB:STRAP,6);for(let i=0;i<4;i++)b.tube([[-4.9,y+.05,z-.12+i*.08],[-5.05,y+.02,z-.12+i*.08],[-5.10,2.4,z-.12+i*.08],[-5.10,S+.05,z-.12+i*.08]],.030,RUB,6,10);
  for(const x of PODS)for(let i=0;i<3;i++)b.tube([[x-.10+i*.10,y+.06,z],[x-.10+i*.10,y+.02,z+.22],[x-.10+i*.10,2.6,z+.27],[x-.10+i*.10,1.5,z+.33]],.030,RUB,6,10);
  // folding fuel tank inside its bank, with its pump and hose
  b.at(7.05,S,5.45);K.fuelBladder(b,on(mix(OLV,CANV,.35,{r:.8}),CANVAS),on(shade(CAN2,.8),CANVAS));K.bund(b,2.48,2.48,on(shade(CAN2,.95),CANVAS));b.pop();
  b.at(5.35,S,2.25);b.box(0,.07,0,1.0,.06,.55,.01,DARK);b.box(-.18,.34,0,.50,.44,.42,.03,OLV);b.at(.25,.34,0).cyl(-.12,.12,.19,shade(RED,1.1),18,.02).pop();b.post(-.2,.55,.08,.05,.2,DARK,10);b.pop();
  b.tube([[5.6,S+.35,2.35],[5.95,S+.42,2.55],[6.1,S+.45,2.9],[6.2,S+.40,3.25],[6.3,S+.25,3.5]],.055,RUB,9,16);b.tube([[5.0,S+.30,2.2],[4.75,S+.05,2.0],[4.5,S+.05,1.65],[3.5,S+.05,1.62],[-1.5,S+.05,1.60]],.050,RUB,8,24);
  // control shelter with its cooler and aerial
  b.at(1.55,S,-6.08);for(const u of[-2.6,0,2.6])b.box(u,.07,0,.24,.14,2.4,.012,shade(CANV,.6));b.at(0,.14,0);K.shelter(b,TAN,TAN2);b.pop();b.box(3.4,.09,.35,.55,.18,1.0,.012,DARK);b.box(-.9,2.86,0,1.1,.30,.9,.03,TAN2);b.at(-.34,2.87,0,0,PI/2,0);K.grille(b,.7,.18,DARK,TAN2,2);b.pop();b.at(-2.55,2.72,.8);K.whip(b,3.0,.05);b.pop();for(const u of[-1.4,.7])onWall(b,'left',u,1.75,-1.21,b=>K.windowUnit(b,TAN,TAN2,{w:1.1,h:.55}));b.pop();
  // diesel tank in a concrete tray, with steps over the top
  b.at(-4.35,S,-6.15);K.tankLying(b,4.3,.92,TAN,TAN2);for(const s of[-1,1]){b.box(0,.17,s*1.25,5.1,.34,.14,.02,CONCRETE);b.box(s*2.5,.17,0,.14,.34,2.4,.02,CONCRETE)}onWall(b,'right',.62,0,1.02,b=>K.ladder(b,.0,2.95,TAN2,{w:.4}));b.pop();K.pipe(b,[[-2.02,S+.72,-6.15],[-1.78,S+.72,-6.15],[-1.78,S+.72,-4.62],[-1.78,S+1.3,-4.62],[-1.78,S+1.3,-4.40]],.045,shade(RED,1.1));
  // stores and drums by the walls
  for(const[x,Z,w,h,d,m,Y,r]of[[5.6,-6.7,1.1,.62,.75,OLV,0,.05],[5.65,-6.7,.9,.44,.6,CAN2,.62,-.1]]){b.at(x,S+Y,Z,0,r,0);K.crate(b,w,h,d,m);b.pop()}for(const[x,Z]of[[6.75,-6.95],[7.0,-6.35]])K.barrel(b,x,S,Z,OLV);
  b.at(8.6,S,-6.6,0,0,0);b.at(0,.62,0,0,.5,0);for(const s of[-1,1])b.at(0,0,s*.36,0,PI/2,0).cyl(-.03,.03,.62,shade(CANV,.75),26,.01).pop();b.at(0,0,0,0,PI/2,0).cyl(-.33,.33,.40,RUB,26,.02).pop();for(let i=0;i<9;i++)K.ring(b,0,0,-.30+i*.075,.40,.036,RUB,0,0,0,18);b.pop();b.pop();
  // plates for the warning signs on the fence
  for(const z of[-5.5,2.75])b.box(-9.985,1.45,z,.012,.62,.70,.003,shade(WHT,.8));b.box(-6.9,1.45,8.375,.70,.62,.012,.003,shade(WHT,.8));
}

// one leaf of the hall doors, drawn shut. s: 1 for the right leaf, -1 for the left
function leaf(s){const b=new Builder(),w=DW/2-.012,z=DZ+s*(w/2+.006),y=(S+.03+DH)/2,h=DH-S-.05,x=X1+.06;
  b.box(x+.03,y,z,.09,h,w,.014,TAN2);for(const q of[-.42,.42])for(const[v,k]of[[-.98,1.0],[.10,.85],[1.05,.75]])if(v>-.5)b.box(x+.085,y+v,z+q,.025,k,.74,.014,TAN);
  onWall(b,'front',x+.075,y-1.02,z,b=>K.grille(b,1.42,.95,DARK,TAN2,11));for(const q of[-1.52,-.45,.60,1.52])b.box(x+.09,y+q,z,.035,.09,w-.06,.008,TAN2);
  for(const v of[.62,1.85,3.05]){b.box(x+.105,v,DZ+s*(DW/2-.22),.03,.12,.46,.008,DARK);b.post(HX,v-.10,DZ+s*(DW/2+.03),.032,.20,STEEL,10,.005)}
  b.bar([x+.135,S+.35,DZ+s*.16],[x+.135,DH-.2,DZ+s*.16],.016,STEEL,7);b.box(x+.125,1.35,DZ+s*.16,.05,.26,.07,.008,DARK);b.box(x+.13,S+.16,z,.02,.20,w-.1,.004,HAZARD);
  for(const q of[-1.2,0,1.2])b.box(x-.018,y+q,z,.02,.10,w-.2,.006,shade(TAN2,.8));if(s<0)b.box(x+.08,y,DZ,.03,h-.04,.09,.008,TAN2);b.box(x+.03,S+.05,z,.07,.06,w,.01,RUB);
  return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['hall',hall],['engine_room',room],['roof_kit',roof],['switchyard',yard],['site',site]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('container_set',shape(pod),PODS.map(x=>[x,S+.18,PZ,-PI/2]));
  copies('basket_wall',shape(b=>K.basketWall(b,5,{seed:2,lip:true})),[[-1.55,S,-8.02]]);
  copies('blast_wall',shape(b=>K.blastWall(b)),[...[2.1,3.61,5.12,6.63,8.14].map(x=>[x,S-.02,-7.98]),[TX-.78,S-.02,.85],[TX+.73,S-.02,.85]]);
  copies('fence',shape(b=>K.meshFence(b,2.76)),[...[0,1,2,3,4,5].map(i=>[-9.95,S,-6.9+i*2.76,-PI/2]),[-8.54,S,8.33],[-5.78,S,8.33],[-8.54,S,-8.33,PI],[-5.78,S,-8.33,PI]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.6,TAN2)),[[5.0,S,-4.75,.4],[4.75,S,8.2,-.7],[-9.4,S,7.4,PI-.5]]);
  // hall doors
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left';return{node:K.hinged(root,mk(leaf(s),''),name,[HX,0,DZ+s*(DW/2+.03)]),name,axis:[0,1,0],limits:s>0?[-100,0]:[0,100],moves:{doors:[[0,0],[1,-100*s]]}}});
  // cooling fans: four on the hall, one on each container set. All share one shape
  const blades=shape(b=>K.fanBlades(b,FR-.03)),radars=[...FANS.map(([x,z])=>[x,FY,z]),...PODS.map(x=>[x,S+.18+2.591+.33,PZ+1.85])].map((p,i)=>{const n=new THREE.Group(),name='fan_'+(i+1);n.name=name;n.position.set(...p);n.add(mk(blades,name+'_mesh'));root.add(n);return{node:n,name,axis:'y',speed:5+(i*3%4)*.5}});
  // markings
  const ink='#1c1b18',text=(t,c=ink)=>(g,w,h)=>{g.fillStyle=c;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const path=(g,P,w,h)=>{g.beginPath();P.forEach(([x,y])=>g.lineTo(x*w,y*h));g.fill()},volt=(g,w,h)=>{g.fillStyle=ink;path(g,[[.5,.02],[.99,.96],[.01,.96]],w,h);g.fillStyle='#b98f2e';path(g,[[.5,.13],[.90,.90],[.10,.90]],w,h);g.fillStyle=ink;path(g,[[.55,.30],[.39,.62],[.50,.62],[.44,.86],[.63,.54],[.52,.54],[.60,.30]],w,h)};
  const put=(f,w,h,x,y,z,r,seed)=>{const d=decal(f,w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put(text('PWR 1'),1.25,.42,X1+.0465,4.18,DZ,PI/2,3);put(volt,.52,.48,-9.9925,1.47,-5.5,-PI/2,5);put(volt,.52,.48,-9.9925,1.47,2.75,-PI/2,6);put(volt,.52,.48,-6.9,1.47,8.3825,0,7);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(10.6,0,DZ);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,radars}}
