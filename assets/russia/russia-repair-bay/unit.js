// Russian Repair Bay: vehicles drive in and get mended. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at motor pools: a cast concrete canopy with ribbed roof slabs over an
// inspection pit, a rail-mounted lattice gantry crane, a brick workshop with steel doors, diamond-pattern concrete fencing and road plates.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,FELT as FELT_SHEET} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as R from '../../../core/base-repair.js';

export const meta={
  id:'russia-repair-bay',name:'Repair Bay',faction:'russia',kind:'building',
  size:{hull:19,width:16.8},    // our own design size: the concrete slab
  contact:[9.5,8.4],            // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:25,look:3.6,soft:2.2},
  sources:['https://dnaop.com/html/63063/doc-%D0%93%D0%9E%D0%A1%D0%A2_7352-88','https://totalkare.co.uk/class-7-mot-bay-dimensions/','https://www.konecranes.com/sites/default/files/2019-09/kozlovoy_kran_cxt.pdf'],
  known:[
    'An original design, not a real building. The pit is 1.1 m wide, inside the 0.76 to 1.3 m of published truck pits. The crane lifts to 6.3 m, the lowest height in the Russian standard for gantry cranes, but its rails are 8.4 m apart where the standard starts at 10 m. Everything else is our own estimate',
    'Clear space inside: 12 m long, 6.6 m wide between the posts and 5.9 m high',
    'The inspection pit is covered by grating and has no real depth, because the ground lies just under the slab',
    'The gantry crane rolls only 0.6 m on its rails. It carries the spare engine from its stand to the vehicle and back, and never puts it in',
    'Only the front room of the workshop has an inside. The windows are dark glass',
    'Lamps are pale surfaces. They do not give off light',
    'The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, cables, tyres and lamps have none',
    'The mechanics are made in core/mechanics.js and shared by both sides. They stay beside the vehicle: nobody climbs onto it. They are not in the exported file, only their plan is',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK,EARTH}=K,{PI,sin,cos,abs,min,max}=Math;
const CAST=on(mix(GRN,CONCRETE,.30,{r:.92,p:.3}),CAST_SHEET),CAP=on(mix(GRN2,CONCRETE_DARK,.12,{r:.92,p:.4}),CAST_SHEET),FELT=on(shade(GRN,1.05,{r:.95,p:.08}),FELT_SHEET),CRANE=shade(GRN,1.35);

// ---------- the main sizes
const S=.16,BZ=-1.7,CW=3.62,CX=[-8.5,-4.75,-1,2.75],RY=6.75;     // slab top, middle of the lane, half width between posts, posts, underside of the roof slabs
const W=[-8.2,1.6,2.75,7.6],WT=3.95,DZ=5.35,DW=2.5,DH=2.95;      // workshop: back, front, left, right, wall top; its door
const GX=6.0,GY=7.75,RZ=[BZ-4.2,BZ+4.2],GEND=6.3,EZ=4.55,DROP=3.1,LIFT=.75;                // gantry crane: place on its rails, middle of the girder, rails, end of the arm, the engine's place, length of the ropes, how far it lifts

function slab(b){
  b.prism([[-9.5,-.7],[9.5,-.7],[9.5,.02],[8.9,S],[-8.9,S],[-9.5,.02]],-8.4,8.4,.03,CONCRETE);
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){const x=3.95+i*1.98,z=-6.4+j*2.35;if(x>8.6)continue;b.box(x,S+.010,z,1.95,.024,2.32,.010,shade(CONCRETE,.88+((i*3+j*5)%7)*.035));for(const s of[-1,1])b.box(x+s*.7,S+.023,z+s*.9,.16,.006,.09,.002,DARK)}
  for(const x of[-6.2,-2.8,.6])b.box(x,S+.001,BZ,.03,.006,7,.001,CONCRETE_DARK);
  // inspection pit: dark below, steel edge, grating in lift-out sections, white edge marks
  const x0=-7.8,x1=1.2,L=x1-x0,xm=(x0+x1)/2;b.box(xm,S+.004,BZ,L,.010,1.10,.001,HOLE);for(const s of[-1,1]){b.box(xm,S+.018,BZ+s*.58,L+.16,.036,.10,.006,STEEL);for(let i=0;i<8;i++)b.box(x0+.55+i*1.13,S+.004,BZ+s*.74,.6,.008,.12,.001,shade(WHT,.6))}
  for(const x of[x0-.04,x1+.04])b.box(x,S+.018,BZ,.10,.036,1.2,.006,STEEL);for(let i=0;i<=72;i++)b.box(x0+i*L/72,S+.018,BZ,.022,.026,1.08,.002,i%12?shade(STEEL,.8):STEEL);for(const z of[-.36,0,.36])b.box(xm,S+.026,BZ+z,L,.012,.02,.002,STEEL);
}

function canopy(b){
  const z0=BZ-CW,z1=BZ+CW;
  for(const x of CX){for(const z of[z0,z1]){const s=z<BZ?-1:1;b.loft([[x-.30,S-.02,z-.32],[x+.30,S-.02,z-.32],[x+.30,S-.02,z+.32],[x-.30,S-.02,z+.32]],[[x-.24,6.3,z-.28],[x+.24,6.3,z-.28],[x+.24,6.3,z+.28],[x-.24,6.3,z+.28]],.04,CAST);
      b.box(x,S+.12,z,.86,.28,.90,.04,CONCRETE);for(let i=0;i<4;i++)b.box(x,S+.42+i*.24,z,.62-.004*i,.12,.665-.004*i,.012,i%2?DARK:shade(WHT,.75));
      b.at(x,0,0,0,-PI/2,0).prism([[z,5.4],[z-s*.29,5.55],[z-s*.95,6.3],[z,6.3]].map(([p,q])=>[p,q]),-.17,.17,.02,CAST).pop()}
    b.box(x,6.50,BZ,.46,.50,CW*2+1.5,.03,CAST)}
  // ribbed roof slabs, lying on the crossbeams, and the kerb round the roof
  const X0=-9.05,X1=3.3,L=X1-X0,xm=(X0+X1)/2,Z0=z0-.85,Z1=z1+.85,n=7,w=(Z1-Z0)/n;
  for(let i=0;i<n;i++){const z=Z0+(i+.5)*w;b.box(xm,RY+.24,z,L,.10,w-.025,.012,CAST);for(const s of[-1,1])b.box(xm,RY+.10,z+s*(w/2-.10),L,.22,.12,.015,CAST)}
  for(const z of[Z0-.05,Z1+.05])b.box(xm,RY+.26,z,L+.30,.56,.20,.03,CAP);for(const x of[X0-.05,X1+.05])b.box(x,RY+.26,BZ,.20,.56,Z1-Z0,.03,CAP);b.box(xm,RY+.31,BZ,L-.1,.05,Z1-Z0-.1,.004,FELT);
  for(const x of[-6,-2.9,.2])b.box(x,RY+.342,BZ,.10,.014,Z1-Z0-.2,.003,shade(FELT,.7));
  // drain pipes, lamps, conduit, vents and a guard rail on the roof
  for(const x of[CX[0],CX[2]])K.line(b,[[x+.42,RY+.05,Z0+.1],[x+.42,6.2,z0-.40],[x+.42,.5,z0-.40],[x+.55,.3,z0-.55]],.055,GRN2,8);
  for(const x of[-6.6,-2.9,.9])for(const s of[-1,1]){b.at(x,6.62,BZ+s*1.9);K.striplight(b,1.6);b.pop()}for(const s of[-1,1])K.line(b,[[X0+.2,6.68,BZ+s*2.35],[X1-.2,6.68,BZ+s*2.35]],.018,DARK,5);
  for(const[x,z]of[[-6.8,-3.6],[-3,-3.6],[.8,-3.6]]){b.post(x,RY+.33,z,.22,.42,GRN2,20,.01);b.post(x,RY+.78,z,.38,.09,GRN2,22,.03);for(let i=0;i<4;i++){const a=i*PI/2;b.bar([x+cos(a)*.2,RY+.7,z+sin(a)*.2],[x+cos(a)*.3,RY+.80,z+sin(a)*.3],.012,STEEL,4)}}
  for(const s of[-1,1])onWall(b,'front',CX[3]+.25,3.6,BZ+s*CW,b=>K.bulkhead(b));
  onWall(b,'back',CX[0]-.24,0,z0,b=>K.ladder(b,S+.4,RY+1.3,GRN2,{cage:2.6}));
  // heater hoses and an air line reel between the posts, on the left
  onWall(b,'right',(CX[1]+CX[2])/2,0,z0-.1,b=>{b.box(0,6.1,0,3.3,.10,.10,.01,GRN2);for(const x of[-.7,.7]){b.at(x,5.72,0,0,PI/2,0).cyl(-.12,.12,.26,GRN2,22,.02).cyl(-.09,.09,.27,RUB,22,.01).pop();b.box(x,5.98,0,.08,.22,.10,.01,DARK);b.tube([[x+.2,5.6,0],[x+.22,3.4,.04],[x+.2,2.2,.06]],.016,RUB,5,10);b.box(x+.2,2.1,.06,.05,.22,.05,.01,STEEL)}});
}

// brick workshop beside the lane, with a flat roof
function workshop(b){
  const[x0,x1,z0,z1]=W,D=z1-z0,L=x1-x0,u=z1-DZ,h=[u-DW/2,u+DW/2,S-.02,DH],win=x=>[x-.75,x+.75,1.45,2.75];
  onWall(b,'front',x1,0,z1,b=>R.brickWall(b,D,S-.02,WT,{holes:[h],seed:2}));onWall(b,'right',x0,0,z1,b=>R.brickWall(b,L,S-.02,WT,{holes:[win(1.6),win(4.9),win(8.2)],seed:3}));
  onWall(b,'back',x0,0,z0,b=>R.brickWall(b,D,S-.02,WT,{holes:[[1.0,1.95,S-.02,S+2.1]],seed:4}));onWall(b,'left',x1,0,z0,b=>R.brickWall(b,L,S-.02,WT,{holes:[win(5.4),win(8.4)],seed:5}));
  // green plinth, concrete lintels, roof slab
  for(const z of[z0,z1])b.box((x0+x1)/2,S+.24,z+(z>DZ?.03:-.03),L+.10,.5,.07,.015,CAP);b.box(x0-.03,S+.24,(z0+z1)/2-.6,.07,.5,D-1.2,.015,CAP);for(const[a,c]of[[z0-.04,DZ-DW/2-.02],[DZ+DW/2+.02,z1+.04]])b.box(x1+.03,S+.24,(a+c)/2,.07,.5,c-a,.015,CAP);
  b.box(x1+.01,DH+.17,DZ,.12,.34,DW+.7,.02,CAST);b.box((x0+x1)/2,WT+.12,(z0+z1)/2,L+.5,.26,D+.5,.03,CAP);b.box((x0+x1)/2,WT+.255,(z0+z1)/2,L+.36,.02,D+.36,.003,FELT);
  const pane=b=>{K.frame(b,-.75,.75,-.65,.65,CAST,{w:.12,d:.05});b.box(0,0,-.10,1.5,1.3,.04,.002,GLASS);for(const x of[-.25,.25])b.box(x,0,-.06,.05,1.3,.06,.006,GRN);b.box(0,.22,-.06,1.5,.05,.06,.006,GRN);for(let i=0;i<9;i++)b.bar([-.64+i*.16,-.65,.02],[-.64+i*.16,.65,.02],.009,DARK,5);for(const y of[-.35,.35])b.bar([-.75,y,.02],[.75,y,.02],.009,DARK,5)};
  for(const v of[1.6,4.9,8.2])onWall(b,'right',x0+v,2.1,z1,pane);for(const v of[5.4,8.4])onWall(b,'left',x1-v,2.1,z0,pane);
  onWall(b,'back',x0,S,z0+1.475,b=>K.door(b,GRN,GRN2,{slit:false}));
  // door frame, visor, lamps, hinge posts
  for(const s of[-1,1]){b.box(x1+.05,(S+DH)/2,DZ+s*(DW/2+.05),.14,DH-S,.12,.010,GRN2);b.box(x1+.12,S+.35,DZ+s*(DW/2+.36),.22,.8,.22,.03,CONCRETE)}
}
function fittings(b){
  const[x0,x1,z0,z1]=W,y=WT+.26;
  b.prism([[x1-.02,DH+.42],[x1+.85,DH+.30],[x1+.85,DH+.35],[x1-.02,DH+.50]],DZ-DW/2-.4,DZ+DW/2+.4,.01,GRN2);for(const s of[-1,1]){b.bar([x1+.02,DH+.95,DZ+s*1.3],[x1+.8,DH+.36,DZ+s*1.3],.014,STEEL,5)}
  onWall(b,'front',x1+.02,2.55,z0+.45,b=>K.bulkhead(b));onWall(b,'right',x0+6.5,3.3,z1+.02,b=>K.bulkhead(b));
  // stove pipe, water tank, fan and hatch on the roof
  b.post(-6.9,y,6.6,.13,2.2,shade(STEEL,.8),16,.01);b.post(-6.9,y,6.6,.24,.10,GRN2,18,.01);b.post(-6.9,y+2.28,6.6,.24,.05,shade(STEEL,.8),18,.01);for(let i=0;i<3;i++){const a=i*2.1;b.bar([-6.9+cos(a)*.12,y+2.15,6.6+sin(a)*.12],[-6.9+cos(a)*.18,y+2.3,6.6+sin(a)*.18],.010,STEEL,4)}for(const a of[.3,2.4,4.5])b.bar([-6.9,y+1.8,6.6],[-6.9+cos(a)*1.1,y,6.6+sin(a)*.8],.006,STEEL,4);
  for(const x of[-5.0,-3.4])for(const z of[4.4,5.6])b.box(x,y+.22,z,.10,.44,.10,.008,GRN2);b.box(-4.2,y+.46,5,2.2,.08,1.5,.01,GRN2);b.at(-4.2,y+1.10,5).cyl(-1.15,1.15,.60,GRN,30,.10).pop();for(const x of[-.8,.8]){K.torus(b,-4.2+x,y+1.10,5,.605,.025,GRN2,0,PI/2,0,28)}b.post(-4.2,y+1.68,5,.16,.10,GRN2,16,.01);K.line(b,[[-3.0,y+.75,5],[-2.75,y+.75,5],[-2.75,y,5]],.035,STEEL,8);
  // red fire board on the front wall, meter box, pipes
  onWall(b,'front',x1+.03,1.75,z0+.52,b=>{b.box(0,0,.02,.80,1.10,.035,.006,RED);b.bar([-.25,-.45,.06],[-.25,.35,.06],.015,CANV,6);b.box(-.25,-.38,.06,.20,.26,.012,.004,STEEL);b.bar([.02,-.45,.06],[.02,.45,.06],.014,CANV,6);b.box(.07,.36,.06,.20,.09,.02,.004,STEEL);b.at(.26,.0,.12,0,0,-PI/2).lathe([[-.02,.12],[0,.125],[.24,.04],[.26,0]],16,RED).pop()});b.box(x1+.22,S+.27,z0+.56,.30,.54,.72,.02,RED);b.box(x1+.22,S+.56,z0+.56,.34,.04,.76,.01,shade(RED,.7));
  onWall(b,'front',x1+.02,1.7,z1-.45,b=>{b.box(0,0,.08,.42,.62,.16,.014,GRN2);b.box(0,0,.165,.32,.50,.012,.006,GRN);K.line(b,[[0,.3,.07],[0,2.2,.07]],.022,STEEL)});
  for(const x of[-7.9,1.3])K.line(b,[[x,WT-.05,z1+.18],[x,S+.3,z1+.10],[x+.1,S+.1,z1+.25]],.05,GRN2,8);
}

// room behind the doors: green to shoulder height, limewash above, darker further in
function room(b){
  const x0=-3.4,x1=W[1]-.38,z0=W[2]+.40,z1=W[3]-.40,h=3.55,n=5,st=(x1-x0)/n,D=(m,q=.68)=>shade(m,q);
  for(let i=0;i<n;i++){const x=x0+(i+.5)*st,q=.36+.13*i;b.box(x,S+.004,(z0+z1)/2,st-.004,.014,z1-z0,.002,shade(CONCRETE,q*.75));b.box(x,h,(z0+z1)/2,st,.05,z1-z0,.003,shade(CONCRETE,q*.8));for(const z of[z0,z1]){b.box(x,(S+1.5)/2,z,st-.002,1.5-S,.05,.002,shade(GRN,q*1.25));b.box(x,(1.5+h)/2,z,st-.002,h-1.5,.05,.002,shade(CONCRETE,q*1.1))}b.box(x-st/2+.05,h-.12,(z0+z1)/2,.16,.22,z1-z0,.01,shade(CONCRETE,q*.7))}
  b.box(x0,(S+1.5)/2,(z0+z1)/2,.06,1.5-S,z1-z0,.003,shade(GRN,.5));b.box(x0,(1.5+h)/2,(z0+z1)/2,.06,h-1.5,z1-z0,.003,shade(CONCRETE,.42));
  // the gap round the door between the brick wall and the room
  for(const s of[-1,1]){const a=DZ+s*DW/2,c=s<0?z0:z1;b.box(x1-.01,(S+h)/2,(a+c)/2,.05,h-S,abs(c-a)+.02,.003,shade(CONCRETE,.62));}b.box(x1-.01,(DH+h)/2,DZ,.05,h-DH,DW,.003,shade(CONCRETE,.55));
  onWall(b,'front',x0+.03,S,z0+.75,b=>K.door(b,D(GRN2,.6),D(GRN2,.45),{lamp:false,slit:false}));onWall(b,'front',x0+.03,S,DZ+.15,b=>K.shelves(b,2.2,2.2,4,[D(OLV),D(GRN,.8),D(CAN2,.55)],{seed:23}));
  onWall(b,'left',-.4,S,z1-.03,b=>K.workbench(b,2.4));onWall(b,'left',-.4,1.9,z1-.03,b=>K.tools(b,2.2,.95));
  // lathe along the left wall: bed, headstock, chuck, tailstock, handwheels
  b.at(-.7,S,z0+.42);for(const x of[-.75,.75])b.box(x,.36,0,.42,.72,.46,.03,D(GRN,1));b.box(0,.80,0,2.1,.16,.40,.02,D(GRN,1.1));b.box(-.80,1.10,0,.50,.46,.42,.03,D(GRN,1.1));b.at(-.55,1.10,0).cyl(0,.14,.15,STEEL,20,.01).cyl(.14,.95,.045,shade(STEEL,1.4),14,.004).pop();b.box(.55,1.06,0,.26,.34,.24,.03,D(GRN,1.1));b.box(.05,.93,.05,.34,.12,.50,.012,D(STEEL,1));b.at(.05,.80,.30,0,-PI/2,0).cyl(0,.05,.10,STEEL,16,.008).pop();b.pop();
  b.at(.9,S,z0+.28);R.gasCart(b);b.pop();for(const z of[4.3,6.2]){b.at(-1,h-.25,z);K.striplight(b,1.5);b.pop()}for(const y of[3.0,3.1])K.line(b,[[x0+.1,y,z1-.07],[x1-.1,y,z1-.07]],.016,DARK,5);
}

// gantry crane on rails in front of the canopy. The crane, its trolley and its hook each slide on their own
const GH=.85,Y0=GY-GH/2;
function rails(b){for(const z of RZ){b.box(6.0,S+.05,z,5.9,.10,.62,.012,CONCRETE_DARK);b.box(6.0,S+.12,z,5.8,.03,.14,.004,STEEL);b.box(6.0,S+.17,z,5.8,.08,.03,.004,STEEL);b.box(6.0,S+.215,z,5.8,.035,.075,.006,shade(STEEL,1.25));for(const x of[3.1,8.9])b.box(x,S+.32,z,.10,.42,.30,.02,R.YELLOW)}}
function gantry(b){
  const w=.95,H=GH,y0=Y0;
  R.latticeGirder(b.at(GX,0,0),RZ[0]-.9,GEND,GY,w,H,CRANE,12);b.pop();
  // legs: two sloping posts each side, bogies with wheels below. The right leg is an open gateway, so the engine can pass through
  for(const z of RZ){const out=z<BZ?-1:1,at=(s,t)=>[GX+s*(1.75-(out>0?.80:1.28)*t),S+.52+(y0-S-.52)*t,z];for(const s of[-1,1]){K.beam(b,at(s,0),at(s,1),.24,.24,CRANE,[0,0,1],.015);b.box(GX+s*1.75,S+.42,z,.80,.26,.30,.03,CRANE);for(const u of[-.24,.24])b.at(GX+s*1.75+u,S+.35,z,0,PI/2,0).cyl(-.055,.055,.125,STEEL,18,.008).cyl(-.075,-.055,.15,STEEL,18,.004).pop();b.at(GX+s*1.75,S+.55,z+out*.28,0,PI/2,0).cyl(-.16,.16,.11,DARK,16,.02).pop()}
    for(const t of out>0?[.02]:[.02,.40,.72])K.beam(b,at(-1,t),at(1,t),.14,.12,CRANE,[0,0,1],.01);if(out<0){b.bar(at(-1,.02),at(1,.40),.035,CRANE,6);b.bar(at(1,.40),at(-1,.72),.030,CRANE,6)}b.box(GX,y0-(out>0?.03:.10),z,out>0?2.2:1.30,.14,.40,.02,CRANE)
    for(let i=0;i<4;i++)b.box(GX+(i-1.5)*.86,S+.57,z,.40,.10,.17,.004,i%2?DARK:R.YELLOW)}
  // driver's cabin on the left leg, ladder up to it
  const cz=RZ[0]-.78;b.box(GX,4.0,cz,1.30,.10,1.15,.012,GRN2);b.box(GX,4.42,cz,1.26,.74,1.10,.03,GRN);b.box(GX,5.15,cz,1.16,.74,1.0,.01,GLASS);for(const u of[-1,1])for(const q of[-1,1])b.box(GX+u*.59,5.15,cz+q*.51,.09,.76,.09,.008,GRN2);for(const q of[-1,1])b.box(GX,5.15,cz+q*.51,.05,.76,.06,.006,GRN2);b.box(GX,5.58,cz,1.42,.12,1.26,.03,GRN);for(const x of[-.5,.5]){b.box(GX+x,4.0-.10,cz+.25,.10,.12,1.3,.008,GRN2);b.bar([GX+x,3.95,cz-.3],[GX+x,3.0,RZ[0]-.1],.03,GRN2,6);b.bar([GX+x,5.6,cz],[GX+x*.8,y0-.05,RZ[0]-.45],.03,GRN2,6)}
  onWall(b,'front',GX+.62,0,cz,b=>K.ladder(b,S+.35,5.5,GRN2,{w:.40}));
  // beams the trolley runs on, under the girder and the arm
  for(const s of[-1,1])b.box(GX+s*.30,y0-.10,(RZ[0]+GEND)/2-.4,.14,.16,GEND-RZ[0]+.6,.01,CRANE);
  for(let i=0;i<8;i++){const a=RZ[0]+.4+i*1.18;b.tube([[GX+.58,y0-.02,a],[GX+.60,y0-.42,a+.59],[GX+.58,y0-.02,a+1.18]],.013,RUB,5,8)}
  // walkway with a railing along the top, lamps below the girder
  b.box(GX-.72,GY+H/2+.02,(RZ[0]+GEND)/2-.45,.46,.04,GEND-RZ[0]+.9,.006,DARK);K.railing(b,[[GX-.93,GY+H/2+.04,RZ[0]-.88],[GX-.93,GY+H/2+.04,GEND]],GRN2,{gap:1.7,kick:false});for(const q of[-4.6,1.4])b.at(GX+.62,y0+.05,q,0,0,-.9).box(0,0,0,.16,.32,.42,.02,DARK).box(.085,0,0,.012,.26,.36,.003,shade(WHT,1.2)).pop();
}

function yard(b){
  // stores along the left side under the open sky
  b.at(-6.9,S,-7.1);R.wheelRack(b,GRN2,shade(GRN,1.05),{cols:4,rows:2,r:.33});b.pop();b.at(-3.9,S,-7.2);R.trackPile(b,{l:2.0,rows:3});b.pop();
  b.at(-1.9,S,-6.9);R.tyreStack(b,3,.60,.40);b.pop();b.at(-.55,S,-7.2);R.tyreStack(b,2,.60,.40);b.pop();
  onWall(b,'right',1.5,S,-7.65,b=>K.shelves(b,2.3,2.0,3,[OLV,GRN2,CAN2],{seed:41}));
  for(const[x,z]of[[3.4,-7.3],[4.05,-7.4],[3.75,-6.75]])K.barrel(b,x,S,z,GRN);for(let i=0;i<3;i++){b.at(-3.0+i*.21,S,-5.95,0,PI/2,0);K.jerryCan(b,OLV);b.pop()}
  for(const[x,y,z,w,h,d,m,r]of[[7.9,0,-7.5,1.2,.6,.7,OLV,.1],[7.9,.6,-7.5,.9,.4,.55,GRN2,-.1],[8.0,0,6.9,1.0,.5,.6,OLV,-.15],[-5.2,0,-5.9,1.0,.45,.5,GRN2,.08]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  b.at(4.2,S,7.0,0,.5,0);R.welder(b,shade(GRN,1.3));b.pop();b.at(2.9,S,7.35,0,-.2,0);R.toolChest(b,GRN2);b.pop();for(const[x,z]of[[7.4,3.4],[8.1,3.9]]){b.at(x,S,z);R.axleStand(b,.62,shade(GRN,1.3));b.pop()}
  onWall(b,'left',-2.2,S,W[2]-.02,b=>R.fuelPoint(b,GRN,GRN2));
  // wheel chocks by the way in
  for(const s of[-1,1])for(const u of[0,.55])b.at(3.6+u,S+.02,BZ+s*3.0,0,u,0).prism([[-.18,0],[.18,0],[.18,.05],[-.12,.24],[-.18,.24]],-.13,.13,.012,R.YELLOW).pop();
}

// trolley with the upper part of the ropes. They stay where they are when the hook goes up, so there is never a gap
function trolley(b){b.at(GX,Y0-.26,EZ,0,PI/2,0);R.hoist(b,shade(GRN,1.1),DARK);for(const s of[-1,1])b.bar([0,-.45,s*.10],[0,-.45-DROP+LIFT+.05,s*.10],.010,STEEL,5);b.pop()}
// the hook with the spare engine hanging from it in slings
function hook(b){b.at(GX,Y0-.71-LIFT-.05,EZ,0,PI/2,0);R.hookBlock(b,DROP-LIFT-.05);b.pop();
  const hy=Y0-.71-DROP-.82;for(const[u,q]of[[-.52,.12],[-.52,-.12],[.5,.12],[.5,-.12]])K.line(b,[[GX,hy,EZ],[GX+u,S+1.58,EZ+q]],.010,STEEL,5);b.at(GX,S+.56,EZ);R.engine(b);b.pop()}

// one steel door leaf, drawn shut. s: 1 for the right leaf, -1 for the left
const HX=W[1]+.16,HZ=DW/2-.01;
function leaf(b,s){const w=HZ-.02,z=DZ+s*(w/2+.012),y=(S+DH)/2+.01,h=DH-S-.05,x=W[1]+.10;b.box(x,y,z,.06,h,w,.010,GRN);
  for(const q of[-h/2+.10,-.15,h/2-.10])b.box(x+.04,y+q,z,.035,.12,w-.06,.008,GRN2);for(const q of[-w/2+.06,w/2-.06])b.box(x+.04,y,z+q,.034,h-.04,.10,.008,GRN2);K.beam(b,[x+.036,y-h/2+.18,z-s*(w/2-.12)],[x+.036,y-.24,z+s*(w/2-.12)],.09,.025,GRN2,[1,0,0],.005);
  b.box(x+.035,y+.58,z,.02,.40,.62,.006,GRN2);b.box(x+.043,y+.58,z,.012,.32,.54,.003,GLASS);for(const q of[-.95,0,.95])b.post(HX,y+q-.09,DZ+s*HZ,.035,.18,STEEL,10,.004);
  b.box(x+.07,y-.05,DZ+s*.12,.04,.30,.05,.008,DARK);b.box(x-.036,y,z,.012,h-.12,w-.12,.004,shade(GRN,.85));for(const q of[-.8,.1,.9])b.box(x-.045,y+q,z,.02,.08,w-.14,.004,GRN2);if(s>0)b.box(x+.04,y,DZ,.02,h-.05,.07,.004,GRN2);return b}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Surfaced();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',b=>{slab(b);rails(b)}],['canopy',canopy],['workshop',workshop],['room',room],['fittings',fittings],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('fence_panel',shape(b=>K.fencePanel(b)),[-7.4,-4.38,-1.36,1.66].map(x=>[x,S,-8.05]));
  copies('engine_stand',shape(b=>R.engineStand(b,shade(GRN,1.35),true)),[[GX,S,4.55]]);
  copies('track_roll',shape(b=>R.trackRoll(b)),[[.9,S,-6.1],[-6.6,S,-6.05]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.6,GRN2)),[[8.6,S,7.8,.6],[8.6,S,-6.7,-.4]]);
  copies('bollard',shape(b=>K.bollard(b,GRN2)),[[8.55,S-.04,BZ-3.3],[8.55,S-.04,BZ+3.3]]);
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left';return{node:K.hinged(root,mk(shape(b=>leaf(b,s)),''),name,[HX,0,DZ+s*HZ]),name,axis:[0,1,0],limits:s>0?[-105,0]:[0,105],moves:{doors:[[0,0],[1,-105*s]]}}});
  // the crane slides along its rails, the trolley across the bay, the hook with the engine up and down
  const slide=(on,f,name,axis,limits,lever,m)=>{const node=K.hinged(on,mk(shape(f),''),name,[0,0,0]);moving.push({node,name,axis,slide:true,limits,moves:{[lever]:[[0,0],[1,m]]}});return node};
  const whole=slide(root,gantry,'crane_gantry',[1,0,0],[-.6,0],'along',-.6);slide(slide(whole,trolley,'crane_trolley',[0,0,1],[BZ-EZ,0],'across',BZ-EZ),hook,'crane_hook',[0,1,0],[0,LIFT],'hook',LIFT);
  // the engine goes to the vehicle, waits there, and comes back to its stand
  const job={carry:1,over:false,speed:{along:.5,across:.25,hook:.6},stops:[{along:1,across:1,hook:.55,hold:7},{along:0,across:0,hook:0,hold:4}]};
  // the mechanics (core/mechanics.js): where they wait, the way round the open door, the line beside the vehicle, their fuel point and welding set
  const crew={floor:S,wait:[[.9,DZ],[-.1,DZ],[-1.1,DZ]],out:[[2.4,5.2],[3.35,4.35],[3.1,3.3],[1.97,2.42],[1.85,1.45]],clear:3,lane:[-2.6,BZ,.98],pump:{stand:[-2.2,1.68],face:-PI/2,hose:[-2.2,S+.72,W[2]-.02-R.FUEL_OUT]},weld:{from:[4.0,S+.27,6.75],by:[[3.8,6.2],[3.2,5.6],[2.9,4.9]]}};
  // sign on the crane girder: a spanner, so the job is clear from a distance
  const sx=GX+.70,sy=GY+.02;whole.add(mk(shape(b=>{b.box(sx+.02,sy,BZ,.06,.95,3.7,.015,GRN2);for(const z of[-1.4,1.4])for(const q of[-.38,.38])b.box(sx-.10,sy+q,BZ+z,.22,.07,.10,.008,DARK)}),'sign'));
  const ink='#c9c4b2',put=(f,w,h,x,y,z,r,seed)=>{const d=decal(f,w,h,512,seed);d.position.set(x,y,z);d.rotation.y=r;whole.add(d)};
  put((g,w,h)=>{g.fillStyle=ink;const y=h/2,q=h*.32,l=h*.40,r=w*.32;g.fillRect(l,y-h*.10,r-l,h*.20);for(const[x,s]of[[l,-1],[r,1]]){g.beginPath();g.arc(x,y,q,s>0?.55:PI+.55,(s>0?-.55:PI-.55)+2*PI);g.lineTo(x-s*q*.05,y-q*.35);g.lineTo(x-s*q*.05,y+q*.35);g.fill()}
    g.font=`700 ${h*.60}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('РЕМОНТ',w*.70,y+h*.03)},3.3,.76,sx+.0515,sy,BZ,PI/2,3);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(9.9,0,BZ);root.add(spawn);
  return{root,spawn,moving,job,crew,radars:[],sheets:surfacesReady(),bed:[R.MORTAR,R.BRICK]}}
