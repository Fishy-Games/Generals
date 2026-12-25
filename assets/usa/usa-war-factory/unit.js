// USA War Factory: the hall that makes tanks and other vehicles. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at Army vehicle workshops: a steel-framed hall on a block plinth, ribbed
// insulated cladding, a standing-seam roof with a ridge vent, four-leaf folding doors, an overhead crane, a grating-covered pit,
// exhaust hoses, a lean-to office, a parts container, a canopy for tracks and wheels, a turbine on a stand and a fuel point.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,on,CONCRETE as CAST_SHEET} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'usa-war-factory',name:'War Factory',faction:'usa',kind:'building',
  what:'War factory. Makes tanks and other vehicles',place:40,
  size:{hull:22.6,width:19},    // our own design size: the concrete slab
  contact:[11.3,9.5],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:29,look:4.3,soft:2.2},
  sources:['https://buildingcriteria2.tpub.com/ufc_4_214_02/ufc_4_214_020204.htm','https://www.wbdg.org/FFC/DOD/UFC/INACTIVE/ufc_4_214_02_2003.pdf','https://www.rheinmetall.com/en/products/mobile-functional-spaces-and-shelters/zeppelin-shelter?utm_id=17388364'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real building. A real Army repair bay is 9.8 m wide and 19.6 m deep, with a door 7.4 m wide and 4.3 m high. This hall is shorter to save space on the map, and its door is narrower and taller, so the same opening suits both sides',
    'Only the hall has an inside. The office, the parts container and the roof vent are closed',
    'The overhead crane, the shutter at the back, the doors for people and the exhaust hoses do not move',
    'The pit in the floor is a shallow recess under its gratings, not a full pit',
    'High windows let daylight in and can be seen through from inside, but look like dark glass from outside',
    'Lamps are pale surfaces. They do not give off light',
    'Damaged, destroyed and half-built are still shapes: nothing breaks piece by piece'],
  versions:['Damaged','Destroyed','Half-built'] // made in wreck.js
};
export const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),PANEL=PAINT.usa.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
export const CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET);const {shade,mix,onWall,SAFETY}=K,{PI,abs,cos,sin,min,max}=Math;
export const SHEET=K.still(shade(PAINT.usa.main,1.10),.38),ROOF=mix(PAINT.usa.main,WHT,.30,{r:.80,p:.38}),FRAME=K.still(shade(PAINT.usa.dark,.72),.5);

// ---------- the main sizes
export const S=.16;                                           // top of the slab
export const X0=-10.2,X1=6.0,Z0=-6.3,Z1=4.9,EAVE=8.1,RIDGE=9.0,ZC=(Z0+Z1)/2; // the hall: back, front, left, right, eaves, ridge
export const PL=2.4,T=.22;                                    // height of the block plinth, wall thickness
export const DZ=ZC,DW=6.4,DH=5.98;                            // main door: middle, width, top of the opening
const HX=X1+.23,LT=.10,LW=DW/4;                        // folding leaves: outer face, thickness, width
export const FR=[-9.95,-6.1,-2.2,1.7,5.62],WY=[4.15,5.85],WW=2.7,WX=FR.slice(1).map((x,i)=>(x+FR[i])/2); // steel frames, high windows
const CR=6.72;                                         // underside of the crane girders
export const slope=(RIDGE-EAVE)/((Z1-Z0)/2),dim=x=>.50+.42*max(0,min(1,(x-X0)/(X1-X0))); // how much daylight reaches this far into the hall

function slab(b){
  b.prism([[-11.3,-.7],[11.3,-.7],[11.3,.02],[10.7,S],[-11.3,S]],-9.5,9.5,.03,CONCRETE);
  for(const x of[-6,-1,4,7.4])b.box(x,S+.001,0,.03,.006,18.9,.001,CONCRETE_DARK);for(const z of[-6.45,5.05])b.box(-.3,S+.001,z,21.8,.006,.03,.001,CONCRETE_DARK);
  // drain across the door, lane lines and wheel marks on the apron
  b.box(X1+.62,S+.004,DZ,.30,.014,DW+.6,.003,DARK);for(let i=0;i<46;i++)K.plain(b,X1+.62,S+.010,DZ-DW/2-.2+i*(DW+.4)/45,.24,.012,.05,STEEL);
  for(const s of[-1,1])b.box(8.6,S+.005,DZ+s*(DW/2+.10),3.8,.008,.13,.001,SAFETY);for(let i=0;i<9;i++)b.at(8.3,S+.004,DZ-2.9+i*.72,0,-.7,0).box(0,0,0,.9,.006,.16,.001,i%2?SAFETY:shade(CONCRETE,.75)).pop();
  for(const[x,z,r,q]of[[7.6,-.2,.55,1],[9.2,-1.9,.35,2],[8.9,1.0,.42,3],[7.7,6.0,.5,4],[-.6,7.4,.55,5]])K.stain(b,x,S+.004,z,r,shade(CONCRETE_DARK,.62,{r:.7}),q);
  for(const s of[-1,1])for(let i=0;i<3;i++)b.box(8.6+i*.05,S+.0035,DZ+s*1.42+i*.13-.13,3.9,.004,.10,.001,shade(CONCRETE_DARK,.8));
}

function hall(b){
  const L=X1-X0,W=Z1-Z0,win=x=>WX.map(c=>[abs(c-x)-WW/2,abs(c-x)+WW/2,...WY]),
    front=[[Z1-DZ-DW/2,Z1-DZ+DW/2,S-.02,DH],[.55,1.5,S-.02,S+2.1]],back=[[W/2-2.2,W/2+2.2,S-.02,4.3],[W-1.55,W-.6,S-.02,S+2.1],[W/2-1.5,W/2+1.5,5.4,6.8]];
  const cut=(H,a,c)=>H.filter(h=>h[2]<c&&h[3]>a).map(([p,q,v,w])=>[p,q,max(a,v),min(c,w)]); // the part of each opening between two heights
  const side=(f,x,z,len,all)=>onWall(b,f,x,0,z,b=>{const lo=cut(all,S-.02,PL),holes=cut(all,PL,EAVE);K.wall(b,len,S,PL,{mat:CONCRETE,core:CONCRETE_DARK,holes:lo,t:T,pitch:2.7,bolt:false,skin:.07,gap:.03,bevel:.016});if(f==='right'||f==='left')K.ribbed(b,len,PL,EAVE,{mat:SHEET,holes,t:T});else K.wall(b,len,PL,EAVE,{mat:SHEET,core:TAN2,holes,t:T,pitch:3.6,rows:[3.45,4.5,5.55,6.6],bolt:false,skin:.05,gap:.022,bevel:.014});});
  side('front',X1,Z1,W,front);side('back',X0,Z0,W,back);side('right',X0,Z1,L,win(X0));side('left',X1,Z0,L,win(X1));
  // flashing over the plinth, corner posts, gutters and downpipes
  const strip=(f,x,z,len,holes)=>onWall(b,f,x,0,z,b=>{let u=0;for(const h of[...holes.filter(h=>h[2]<PL&&h[3]>PL),[len,len]]){if(h[0]-u>.05)b.box((u+h[0])/2,PL+.01,.055,h[0]-u,.07,.13,.012,TAN2);u=h[1]}});
  strip('front',X1,Z1,W,[front[0]]);strip('back',X0,Z0,W,[back[0]]);strip('right',X0,Z1,L,[]);strip('left',X1,Z0,L,[]);
  for(const x of[X0,X1])for(const z of[Z0,Z1])b.box(x+(x>0?.02:-.02),(S+EAVE)/2,z+(z>0?.02:-.02),.24,EAVE-S,.24,.025,TAN2);
  for(const s of[-1,1]){const z=s>0?Z1:Z0;b.box((X0+X1)/2,EAVE-.06,z+s*.50,L+.6,.17,.17,.02,TAN2);for(const x of[X0+.3,-2.2,X1-.95]){b.bar([x+.35,EAVE-.12,z+s*.50],[x+.35,EAVE-.45,z+s*.13],.055,TAN2,8);b.bar([x+.35,EAVE-.45,z+s*.13],[x+.35,s<0&&x<4?3.9:S+.1,z+s*.13],.055,TAN2,8);for(const y of[4.4,6.4])b.box(x+.35,y,z+s*.10,.15,.04,.13,.006,DARK)}}
  // steel columns standing outside the cladding, tied by a rail
  for(const s of[-1,1])for(const x of FR.slice(1,-1).concat(X0+.28,X1-.28)){const z=(s>0?Z1:Z0)+s*.17,y=s<0&&x<2.6?3.95:S;K.iBeam(b,[x,y,z],[x,EAVE-.16,z],.24,.24,FRAME,[0,0,1]);if(y===S)b.box(x,S+.10,z+s*.02,.46,.20,.40,.02,CONCRETE)}
  for(const s of[-1,1])b.box((X0+X1)/2,6.35,(s>0?Z1:Z0)+s*.10,L,.16,.12,.012,FRAME);
  // the gables, and the roof: seamed sheets on both slopes
  const tri=[[0,EAVE],[W,EAVE],[W/2,RIDGE]];
  for(const[f,x,z]of[['front',X1,Z1],['back',X0,Z0]])onWall(b,f,x,0,z,b=>{b.loft(tri.map(([u,y])=>[u,y-.005,-T]),tri.map(([u,y])=>[u,y-.005,.05]),.004,SHEET);b.box(W/2,EAVE,.05,W,.10,.11,.012,TAN2);});
  for(const s of[-1,1]){const n=[0,1,s*slope],at=(d,y=0)=>[0,RIDGE+.04-slope*d+y,ZC+s*d],e=(Z1-Z0)/2+.42,a=at(0),c=at(e),xm=(X0+X1)/2,put=(x,y)=>[x,y[1],y[2]];
    K.beam(b,put(xm+.14,c),put(xm+.14,a),L+.42,.13,ROOF,n,.012);for(let i=0;i<=28;i++){const x=X0-.03+i*(L+.33)/28;K.beam(b,put(x,at(e,.085)),put(x,at(.75,.085)),.045,.055,ROOF,n,.010)}
    for(const x of[X0-.09,X1+.36])K.beam(b,put(x,at(e+.02,.0)),put(x,at(0,.0)),.07,.26,TAN2,n,.014);
    for(const x of[-8,-4,0,4])if(!(s<0&&x===4))K.beam(b,put(x,at(4.7,.075)),put(x,at(2.2,.075)),.98,.03,shade(WHT,.62,{r:.5,p:.4}),n,.008); // daylight panels
    for(const d of[1.6,4.2])b.bar(put(X0-.05,at(d,.17)),put(X1+.2,at(d,.17)),.016,TAN2,5)} // snow and safety rails
}

// ridge vent with louvres, exhaust stacks, ladder: everything on the roof
function roofKit(b){
  const x0=-9.0,x1=3.6,w=2.3,y0=RIDGE-.30,y1=RIDGE+1.0,xm=(x0+x1)/2;b.box(xm,(y0+y1)/2,ZC,x1-x0,y1-y0,w,.02,TAN2);
  for(const s of[-1,1])for(let i=0;i<5;i++)onWall(b,s>0?'right':'left',x0+1.26+i*2.52,RIDGE+.48,ZC+s*w/2,b=>K.louvre(b,2.2,.72,DARK,TAN2,7));
  for(const s of[-1,1])K.beam(b,[xm,y1+.02,ZC+s*(w/2+.22)],[xm,y1+.22,ZC],x1-x0+.4,.06,ROOF,[0,1,s*.2],.012);b.box(xm,y1+.25,ZC,x1-x0+.4,.05,.20,.012,TAN2);
  for(const x of VENTS){b.post(x,y1+.14,ZC,.26,.26,TAN2,20,.01);b.post(x,y1+.38,ZC,.31,.04,TAN2,20,.01)}
  // two exhaust stacks from the hose fans
  for(const[x,z]of[[-7.3,-3.5],[-3.5,-3.5]]){const y=RIDGE-slope*abs(z-ZC);b.box(x,y+.12,z,.72,.34,.72,.02,TAN2);b.post(x,y+.2,z,.20,1.9,TAN,20,.01);b.post(x,y+1.0,z,.215,.05,DARK,20,.006);b.post(x,y+2.22,z,.32,.05,TAN2,20,.012);for(let i=0;i<4;i++)b.bar([x+cos(i*PI/2)*.19,y+2.05,z+sin(i*PI/2)*.19],[x+cos(i*PI/2)*.19,y+2.24,z+sin(i*PI/2)*.19],.010,STEEL,4);for(const s of[-1,1])b.bar([x+s*.17,y+1.4,z],[x+s*.9,y+.12-.0,z],.008,STEEL,4)}
  onWall(b,'back',X0-.04,0,-4.5,b=>K.ladder(b,S+.4,EAVE+1.0,TAN2,{cage:2.6}));
  b.at(4.9,RIDGE-.05,ZC);K.whip(b,3.0,.05);b.pop();
}
const VENTS=[-7.6,-2.7,2.2];

// door surround, signs' boards, doors for people, windows, pipes on the walls
function fronts(b){
  for(const s of[-1,1]){const z=DZ+s*(DW/2+.17);b.box(X1+.12,(S+DH)/2+.1,z,.26,DH-S+.2,.30,.02,TAN2);for(let i=0;i<7;i++)b.at(X1+.255,S+.24+i*.30,z).box(0,0,0,.014,.28,.26,.003,i%2?DARK:SAFETY).pop();
    b.post(X1+1.05,S,DZ+s*(DW/2+.62),.11,1.05,SAFETY,16,.03);b.post(X1+1.05,S+.55,DZ+s*(DW/2+.62),.113,.16,DARK,16,.003);
    for(const y of[.75,3.0,5.3])b.box(X1+.22,y,DZ+s*(DW/2+.10),.10,.24,.14,.012,DARK)}
  b.box(X1+.14,DH+.22,DZ,.30,.40,DW+.94,.025,TAN2);b.box(X1+.45,DH+.50,DZ,.95,.07,DW+1.1,.015,TAN);for(const z of[-3.4,-1.7,0,1.7,3.4])b.prism([[X1+.04,DH+.12],[X1+.80,DH+.45],[X1+.04,DH+.47]],DZ+z-.03,DZ+z+.03,.008,TAN2);
  b.box(X1+.05,DH+.0,DZ,.10,.16,DW,.008,DARK);
  b.box(X1+.10,7.35,DZ,.12,.74,3.6,.015,shade(TAN,1.12));b.box(X1+.10,3.15,3.72,.10,.72,.72,.015,TAN); // boards that carry the markings
  for(const s of[-1,1]){b.at(X1+.05,7.15,DZ+s*3.3,0,PI/2,0);b.box(0,.1,.10,.10,.10,.24,.01,DARK);b.box(0,.06,.36,.62,.30,.20,.03,DARK);b.at(0,.0,.44,.6,0,0).box(0,-.04,.04,.54,.24,.02,.004,shade(WHT,1.15)).pop();b.pop()}
  onWall(b,'front',X1,S,Z1-1.025,b=>K.door(b.at(0,0,.05),TAN,TAN2)),b.pop();onWall(b,'back',X0,S,Z0+(Z1-Z0)-1.075,b=>{b.at(0,0,.05);K.door(b,TAN,TAN2);b.pop()});
  for(const f of['right','left'])for(const x of WX)onWall(b,f,x,(WY[0]+WY[1])/2,f==='right'?Z1:Z0,b=>{K.steelWindow(b.at(0,0,.03),WW,WY[1]-WY[0],4,2,TAN2),b.pop()});
  onWall(b,'back',X0,6.1,ZC,b=>{K.steelWindow(b.at(0,0,.03),3,1.4,4,2,TAN2);b.pop()});
  // roller shutter at the back
  onWall(b,'back',X0,0,ZC,b=>{for(let i=0;i<34;i++)b.box(0,S+.06+i*.122,-.06,4.4,.112,.05,.014,TAN);K.frame(b,-2.2,2.2,S,4.3,TAN2,{sill:false,w:.16,d:.14});b.box(0,4.62,.22,4.9,.52,.46,.03,TAN2);b.box(2.55,4.62,.24,.26,.34,.34,.02,DARK);b.box(0,S+.05,-.02,4.4,.10,.08,.01,RUB)});
  // switch box, conduits and fire bell beside the front doors, meters on the right wall
  onWall(b,'front',X1+.05,0,0,b=>{b.box(-3.03,1.45,.06,.20,.40,.12,.012,DARK);b.post(-3.03,1.62,.13,.03,.03,RED,10,.004);K.line(b,[[-3.03,1.66,.06],[-3.03,3.6,.06]],.018,DARK);b.box(5.75,1.4,.09,.6,.9,.18,.016,TAN2);b.box(5.75,1.4,.185,.48,.76,.014,.006,TAN);for(const x of[5.6,5.9])K.line(b,[[x,1.85,.07],[x,6.3,.07]],.022,STEEL)});
  onWall(b,'right',4.6,0,Z1+.05,b=>{b.box(0,1.5,.10,.8,1.0,.20,.018,TAN2);b.box(0,1.5,.21,.68,.86,.014,.006,TAN);K.line(b,[[-.2,2,.08],[-.2,3.6,.08],[-.2,3.6,.08]],.022,STEEL);b.at(.75,1.15,.0);K.hoseReel(b,RED,{r:.24,drop:.6});b.pop()});
}

// inside: steel frames, crane, pit, racks and benches. Everything is darker further in
function inside(b){
  const xi=X0+T,xf=X1-T,zl=Z0+T,zr=Z1-T,n=8,st=(xf-xi)/n;
  for(let i=0;i<n;i++){const x=xi+(i+.5)*st,q=dim(x);b.box(x,S+.004,ZC,st-.004,.014,zr-zl,.002,shade(CONCRETE,q*.92,{r:.72}))}
  // lining of the long walls, left open at the windows
  for(const[z,s]of[[zl,1],[zr,-1]]){const row=(a,c,y0,y1,m)=>b.box((a+c)/2,(y0+y1)/2,z+s*.02,c-a-.01,y1-y0+.02,.04,.004,shade(m,dim((a+c)/2)*.92));
    for(let i=0;i<4;i++){const a=FR[i]-(i?0:.03),c=FR[i+1]+(i>2?.16:0),w0=WX[i]-WW/2,w1=WX[i]+WW/2;row(a,c,S,1.5,OLV);row(a,c,1.5,WY[0],shade(WHT,.55,{p:.4,r:.9}));row(a,c,WY[1],EAVE,shade(WHT,.50,{p:.4,r:.9}));row(a,w0,...WY,shade(WHT,.52,{p:.4,r:.9}));row(w1,c,...WY,shade(WHT,.52,{p:.4,r:.9}))}}
  const back=(z0,z1,y0,y1,m)=>b.box(xi+.02,(y0+y1)/2,(z0+z1)/2,.04,y1-y0+.02,z1-z0+.02,.004,shade(m,.46)),pale=shade(WHT,.55,{p:.4,r:.9});
  back(zl,ZC-2.2,S,1.5,OLV);back(ZC+2.2,zr,S,1.5,OLV);back(zl,ZC-2.2,1.5,5.4,pale);back(ZC+2.2,zr,1.5,5.4,pale);back(ZC-2.2,ZC+2.2,4.3,5.4,pale);back(zl,ZC-1.5,5.4,6.8,pale);back(ZC+1.5,zr,5.4,6.8,pale);back(zl,zr,6.8,EAVE,pale);
  b.box(X0+.03+T*.6,2.2,ZC,.02,4.2,4.4,.002,shade(TAN,.30));
  // the back shutter from inside, and the backs of the front wall
  for(let i=0;i<16;i++)b.box(X0+.05+T*.6,S+.13+i*.258,ZC,.04,.245,4.4,.016,shade(TAN,.42));
  for(const s of[-1,1])b.box(xf-.03,(S+EAVE)/2,s>0?(DZ+DW/2+zr)/2:(DZ-DW/2+zl)/2,.05,EAVE-S,(zr-zl-DW)/2,.004,shade(TAN2,.62));b.box(xf-.03,(DH+EAVE)/2,DZ,.05,EAVE-DH,DW,.004,shade(TAN2,.58));
  // roof lining, purlins, frames with haunches
  for(const s of[-1,1]){const nrm=[0,-1,-s*slope],e=(Z1-Z0)/2-T,p=(x,d,o=0)=>[x,RIDGE-.10-slope*d-o,ZC+s*d];for(let i=0;i<n;i++){const x=xi+(i+.5)*st;K.beam(b,p(x,e),p(x,0),st-.004,.04,shade(WHT,.40*dim(x),{r:.95}),nrm,.004)}
    for(const d of[.8,1.9,3.0,4.1,5.0])b.box((xi+xf)/2,RIDGE-.21-slope*d,ZC+s*d,xf-xi,.14,.06,.006,shade(TAN2,.55));
    for(const x of FR){const m=shade(TAN2,.80*dim(x)),z=s>0?zr-.17:zl+.17;K.iBeam(b,[x,S,z],[x,EAVE-.12,z],.30,.20,m,[0,0,1]);K.iBeam(b,p(x,e-.10,.36),p(x,0,.36),.32,.18,m,nrm.map(v=>-v));b.at(x,0,0,0,-PI/2,0).prism([[z,EAVE-1.0],[z-s*.95,EAVE-.10+slope*.4],[z,EAVE+.0]],-.012,.012,.003,m).pop();
      b.box(x,S+.015,z,.42,.03,.46,.006,DARK);b.box(x,CR-.42,z-s*.36,.16,.22,.50,.01,m);
      b.box(x,S+.75,z-s*.16,.215,1.3,.02,.004,SAFETY)}
    // crane track
    const z=s>0?zr-.55:zl+.55;K.iBeam(b,[xi+.1,CR-.17,z],[xf-.1,CR-.17,z],.30,.20,shade(SAFETY,.62));b.box((xi+xf)/2,CR-.01,z,xf-xi-.2,.04,.06,.004,STEEL)}
  K.overheadCrane(b,-5.2,CR+.02,zl+.55,zr-.55,SAFETY,{hook:.62,at:.44,k:.68});
  // lamps
  for(const x of[-8,-3.9,-.1,3.6])for(const z of[-2.6,2.6]){const y=RIDGE-1.05-slope*2.6+.35;b.at(x,y,ZC+z);K.striplight(b,1.7);b.pop();for(const s of[-1,1])b.bar([x+s*.7,y,ZC+z],[x+s*.7,y+.5,ZC+z],.006,DARK,4)}
  // pit covered with gratings, floor lines, tyre marks and oil
  const p0=-7.4,p1=1.2;b.box((p0+p1)/2,S+.008,DZ,p1-p0,.012,.98,.002,HOLE);for(let i=0;i<72;i++)K.plain(b,p0+(i+.5)*(p1-p0)/72,S+.020,DZ,.022,.018,.98,STEEL);for(const s of[-1,0,1])b.box((p0+p1)/2,S+.021,DZ+s*.50,p1-p0,.024,s?.07:.03,.004,s?shade(SAFETY,.8):STEEL);for(let i=0;i<=6;i++)b.box(p0+i*(p1-p0)/6,S+.022,DZ,.05,.024,.98,.004,DARK);
  for(const s of[-1,1]){b.box(-1.9,S+.013,DZ+s*2.35,14.8,.008,.11,.001,shade(SAFETY,.82));b.box(4.2,S+.014,DZ+s*.95,2.8,.006,.42,.001,shade(CONCRETE_DARK,.55));b.box(-3.0,S+.0135,DZ+s*1.45,9.0,.005,.46,.001,shade(CONCRETE_DARK,.50))}
  for(let i=0;i<8;i++)b.at(5.2,S+.014,DZ-2.6+i*.75,0,.7,0).box(0,0,0,.65,.006,.15,.001,shade(SAFETY,.8)).pop();
  for(const[x,z,r,q]of[[3.6,.8,.5,1],[2.4,-1.6,.36,2],[-1.5,1.6,.44,3],[-4.6,-1.8,.6,4],[-6.6,1.3,.38,5],[4.6,2.0,.30,6],[-2.4,-2.9,.5,7],[1.0,2.8,.34,8]])K.stain(b,x,S+.0175,z,r,shade(DARK,.62,{r:.35,m:0}),q);
  // right wall: benches, tool boards, chests. Left wall: racks, gas, tyres, hose reels
  const D=(m,x,q=.95)=>shade(m,dim(x)*q),rw=zr-.05,lw=zl+.05;
  for(const x of[-8,-4.15]){onWall(b,'left',x,S,rw,b=>K.workbench(b,2.6));onWall(b,'left',x,2.05,rw,b=>K.tools(b,2.5,1.05))}
  onWall(b,'left',-.9,S,rw,b=>K.toolChest(b,D(RED,1,1.5),{w:1.2}));onWall(b,'left',.6,S,rw,b=>K.toolChest(b,D(RED,1,1.5),{w:1.0,h:.85}));onWall(b,'left',3.55,S,rw,b=>K.racking(b,2.6,2.3,3,[D(OLV,3),D(CAN2,3),D(TAN2,3)],{seed:3}));
  onWall(b,'right',-8,S,lw,b=>K.racking(b,3.0,2.7,4,[D(OLV,-6),D(CAN2,-6),D(TAN2,-6)],{seed:5}));onWall(b,'right',-4.2,S,lw,b=>K.racking(b,3.0,2.7,4,[D(TAN2,-3),D(OLV,-3),D(CANV,-3,.7)],{seed:8}));
  onWall(b,'right',-.95,S,lw,b=>K.gasBottles(b,[D(OLV,0),shade(RED,.9),D(OLV,0),D(WHT,0,.5)]));for(let i=0;i<4;i++)b.at(2.9+(i%2)*.04,S+.17+i*.33,lw+.62,0,0,PI/2),K.tyre(b,.54,.32),b.pop();for(let i=0;i<3;i++)b.at(4.15,S+.17+i*.33,lw+.58,0,0,PI/2),K.tyre(b,.54,.32),b.pop();
  for(const x of[-6.1,-2.2,1.7]){onWall(b,'right',x,3.3,zl+.34,b=>K.hoseReel(b,shade(SAFETY,.65),{r:.32,drop:1.5}))}
  // exhaust hoses hanging from a duct along the left side
  b.at((xi+xf)/2-1.6,5.95,zl+1.15).cyl(-(xf-xi)/2+1.8,(xf-xi)/2-1.8,.19,D(STEEL,-1,1.4),16,.02).pop();for(const x of[-7.3,-3.5,1.0]){b.tube([[x,5.80,zl+1.15],[x+.05,4.6,zl+1.25],[x-.1,3.5,zl+1.15],[x+.12,2.75,zl+1.35]],.085,RUB,10,18);b.at(x+.12,2.75,zl+1.35,0,0,.2).post(0,-.30,0,.13,.32,D(STEEL,x),14,.01).pop();b.bar([x-.1,3.5,zl+1.15],[x-.1,5.7,zl+1.0],.006,STEEL,4)}
  // back corners: barrels, inner door, notice board, extinguishers
  for(const[z,x]of[[Z0+.75,X0+.7],[Z0+1.4,X0+.65]])K.barrel(b,x,S,z,D(OLV,X0,1.1));onWall(b,'front',xi+.05,S,Z1-1.075,b=>K.door(b,shade(TAN2,.5),shade(TAN2,.4),{lamp:false}));
  for(const x of[-6.1,1.7]){b.post(x+.02,S+.95,zr-.44,.075,.50,RED,14,.03);b.post(x+.02,S+1.45,zr-.44,.025,.10,DARK,8)}
}

// office lean-to along the left side
function office(b){
  const x0=-9.9,x1=2.6,z0=-9.05,z1=Z0-.04,h0=3.05,h1=3.85,L=x1-x0,D=z1-z0,W={mat:TAN,core:TAN2,rows:[1.6],t:.18};
  const wins=[1.5,4.0,8.6];onWall(b,'left',x1,0,z0,b=>K.wall(b,L,S,h0,{...W,pitch:1.56,bolt:false,holes:[...wins.map(u=>[u-.6,u+.6,1.35,2.15]),[6.0,6.95,S-.02,S+2.1],[10.4,11.6,1.3,2.1]]}));
  onWall(b,'front',x1,0,z1,b=>{K.wall(b,D,S,h0,{...W,holes:[[.8,1.9,1.35,2.15]]});b.loft([[0,h0,-.18],[D,h0,-.18],[0,h1,-.18]],[[0,h0,.0],[D,h0,.0],[0,h1,.0]],.01,TAN)});onWall(b,'back',x0,0,z0,b=>{K.wall(b,D,S,h0,{...W,holes:[]});b.loft([[0,h0,-.18],[D,h0,-.18],[D,h1,-.18]],[[0,h0,0],[D,h0,0],[D,h1,0]],.01,TAN)});
  for(const x of[x0,x1])b.box(x,(S+h0)/2,z0,.17,h0-S,.17,.02,TAN2);
  const n=[0,1,-(h1-h0)/D],k=(h1-h0)/D,a=[(x0+x1)/2,h0+.04-k*.25,z0-.25],c=[(x0+x1)/2,h1+.04,z1];K.beam(b,a,c,L+.4,.12,ROOF,n,.014);for(let i=0;i<=20;i++){const x=x0-.15+i*(L+.3)/20;K.beam(b,[x,a[1]+.075,a[2]],[x,c[1]+.075,c[2]],.045,.05,ROOF,n,.01)}
  b.box((x0+x1)/2,h0-.07,z0-.32,L+.4,.14,.14,.02,TAN2);
  for(const u of wins)onWall(b,'left',x1-u,1.75,z0,b=>K.windowUnit(b,TAN,TAN2,{w:1.2,h:.8}));onWall(b,'left',x1-6.475,S,z0,b=>K.door(b,TAN,TAN2));onWall(b,'left',x1-11,1.7,z0,b=>K.louvre(b,1.2,.8,DARK,TAN2));onWall(b,'front',x1,1.75,z1-1.35,b=>K.windowUnit(b,TAN,TAN2,{w:1.1,h:.8}));
  for(const x of[x0+.3,x1-.3])b.bar([x,h0-.1,z0-.12],[x,S+.1,z0-.12],.045,TAN2,8);b.box(x1-6.475,S+.05,z0-.22,1.3,.10,.36,.012,DARK);
}

// right side: canopy for tracks, wheels and the engine, jib crane, fuel point
function yard(b){
  const x0=-2.9,x1=3.1,z0=Z1+.05,z1=9.05,h0=3.95,h1=3.25,xm=(x0+x1)/2,k=(h0-h1)/(z1-z0),n=[0,1,k];
  for(const x of[x0+.15,xm,x1-.15]){b.box(x,(S+h1)/2,z1-.2,.14,h1-S-.05,.14,.012,TAN2);b.box(x,S+.02,z1-.2,.36,.04,.36,.006,DARK);K.iBeam(b,[x,h1-.10,z1+.1],[x,h0-.12,z0],.18,.12,TAN2,n);b.bar([x,h1-.7,z1-.2],[x,h1+.02,z1-1.0],.03,TAN2,6)}
  K.beam(b,[xm,h1+.05,z1+.3],[xm,h0+.03,z0],x1-x0+.3,.06,ROOF,n,.01);for(let i=0;i<=20;i++){const x=x0-.12+i*(x1-x0+.24)/20;K.beam(b,[x,h1+.095,z1+.3],[x,h0+.075,z0],.10,.04,ROOF,n,.01)}for(const z of[z0+1.2,z0+2.6,z1-.2])b.box(xm,h0-.06-(z-z0)*k,z,x1-x0,.10,.06,.006,TAN2);
  // steel rack: road wheels and sprockets on shelves along the wall
  for(const x of[-2.6,-1.1,.4])for(const z of[5.15,5.95])b.box(x,S+1.05,z,.08,2.1,.08,.006,DARK);for(const y of[.18,1.0,1.8]){b.box(-1.1,S+y,5.55,3.1,.05,.9,.008,DARK);for(let i=0;i<4;i++){b.at(-2.25+i*.76,S+y+.03,5.55);K.wheelPile(b,y>1.5?1:3,i%2?TAN2:TAN,{r:.33,w:.17});b.pop()}}
  // turbine engine on its stand
  b.at(1.15,S,7.35,0,.12,0);turbine(b);b.pop();
  b.at(-1.6,S,8.0,0,.05,0);K.crate(b,1.2,.55,.8,OLV);b.at(0,.56,0,0,.1,0);K.crate(b,.9,.4,.6,CAN2);b.pop();b.pop();
  // jib crane beside the canopy
  const jx=4.15,jz=5.75;b.box(jx,S+.03,jz,.70,.06,.70,.01,DARK);b.post(jx,S,jz,.13,4.7,SAFETY,18,.01);b.post(jx,S+3.9,jz,.17,.14,DARK,18,.01);b.post(jx,S+4.55,jz,.17,.14,DARK,18,.01);b.at(jx,0,jz,0,-.95,0);K.iBeam(b,[.1,S+4.42,0],[3.4,S+4.42,0],.24,.14,SAFETY);b.bar([.05,S+4.85,0],[2.5,S+4.55,0],.018,STEEL,6);b.box(2.4,S+4.16,0,.34,.24,.24,.02,DARK);b.bar([2.4,S+4.1,0],[2.4,S+2.4,0],.010,STEEL,5);K.torus(b,2.4,S+2.32,0,.07,.018,STEEL,0,0,0,12);b.pop();
  // fuel point: tank in a low concrete tray, pump, blast walls behind
  const fx=8.0,fz=7.65;for(const s of[-1,1]){b.box(fx,S+.20,fz+s*1.15,4.5,.40,.14,.02,CONCRETE);b.box(fx+s*2.2,S+.20,fz,.14,.40,2.2,.02,CONCRETE)}b.box(fx,S+.01,fz,4.3,.03,2.2,.004,shade(CONCRETE_DARK,.8));
  b.at(fx,S,fz);K.tankOnCradles(b,3.3,.80,TAN,TAN2);b.pop();b.box(fx-.1,S+1.23,fz-.815,1.5,.62,.05,.01,TAN2);
  b.at(fx-.6,S,fz-1.75);b.box(0,.06,0,1.1,.12,.6,.02,CONCRETE);b.box(0,.80,0,.62,1.36,.42,.03,TAN);b.box(0,1.16,-.215,.46,.34,.02,.006,DARK);b.box(0,1.18,-.228,.34,.16,.008,.002,GLASS);b.box(.335,.95,0,.05,.30,.12,.008,DARK);b.tube([[.33,1.3,0],[.58,1.1,.02],[.60,.4,.0],[.46,.22,-.04],[.40,.7,-.02],[.36,1.0,0]],.020,RUB,7,18);b.box(0,1.51,0,.70,.07,.50,.015,TAN2);b.pop();
  b.tube([[fx-.6,S+.2,fz-1.55],[fx-.6,S+.5,fz-1.30],[fx-.6,S+.55,fz-1.0],[fx-.6,S+.62,fz-.45]],.035,STEEL,7,12);for(const x of[fx-1.7,fx+.6])b.post(x,S,fz-2.0,.085,.95,SAFETY,14,.03);
  b.box(fx+1.45,S+.62,fz-1.24,.55,.42,.05,.008,WHT);for(const x of[-.2,.2])b.box(fx+1.45+x,S+.3,fz-1.24,.04,.6,.03,.004,DARK);b.post(fx+2.0,S,fz-1.55,.085,.52,RED,14,.03);b.post(fx+2.0,S+.52,fz-1.55,.028,.12,DARK,8);
  // stores between the container and the hall, and behind the office
  for(const[x,z,w,h,d,m,y,r]of[[-9.3,5.9,1.1,.62,.8,OLV,0,.05],[-9.25,5.9,.9,.44,.6,CAN2,.62,-.1],[-7.9,5.75,1.2,.55,.7,TAN2,0,.03],[4.3,-8.7,1.1,.6,.8,OLV,0,.08],[4.35,-8.7,.8,.42,.6,TAN2,.6,-.05]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const[x,z]of[[-5.5,5.6],[-4.85,5.55]])K.barrel(b,x,S,z,OLV);for(let i=0;i<3;i++){b.at(5.15,S,5.45+i*.2);K.jerryCan(b,i%2?OLV:shade(OLV,.8));b.pop()}
  for(const z of[-5.2,3.75]){b.at(9.8,S-.02,z);K.bollard(b,TAN2);b.pop()}
}
// tank turbine on a wheeled stand, 1.9 m long
function turbine(b){for(const z of[-.42,.42]){b.box(0,.22,z,2.0,.10,.08,.008,SAFETY);for(const x of[-.85,.85])b.at(x,.08,z,0,PI/2,0).cyl(-.03,.03,.08,RUB,14).pop()}for(const x of[-.9,0,.9])b.box(x,.22,0,.08,.10,.9,.008,SAFETY);for(const x of[-.55,.45])for(const z of[-.42,.42])b.bar([x,.26,z],[x,.74,z*.72],.030,SAFETY,7);
  b.at(0,.92,0).lathe([[-1.0,0],[-1.0,.30],[-.94,.34],[-.55,.34],[-.50,.28],[-.20,.26],[-.16,.33],[.18,.36],[.22,.30],[.52,.27],[.60,.36],[.92,.38],[.98,.33],[.98,0]],26,STEEL,[DARK,DARK,shade(WHT,.45,{m:.4,r:.5}),DARK,STEEL,DARK,shade(WHT,.38,{m:.5,r:.45}),DARK,STEEL,DARK,shade(WHT,.45,{m:.4,r:.5}),DARK,HOLE]).pop();
  for(const x of[-.94,-.16,.2,.6])for(let i=0;i<14;i++){const a=i/14*2*PI;b.box(x,.92+cos(a)*.35,sin(a)*.35,.05,.035,.035,.004,DARK)}
  b.box(-.35,.50,0,.9,.22,.44,.02,shade(WHT,.40,{m:.4,r:.5}));b.box(.42,1.33,0,.55,.18,.50,.03,DARK);for(let i=0;i<5;i++){const a=.5+i*.5;b.tube([[-.9,.92+cos(a)*.37,sin(a)*.37],[-.4,.92+cos(a+.2)*.36,sin(a+.2)*.36],[.1,.92+cos(a+.3)*.42,sin(a+.3)*.42],[.7,.92+cos(a)*.41,sin(a)*.41]],.018,i%2?STEEL:RUB,6,12)}
  b.box(-.62,1.32,.10,.36,.16,.26,.02,TAN2);b.at(.05,.70,.36,0,PI/2,0).cyl(-.08,.10,.09,MAT.brass,14,.01).pop()}

// one folding leaf, drawn shut. k: 0 the outer leaf on the frame, 1 the inner one. s: side
export function leaf(s,k){const b=new Builder(),x=HX-LT/2,zc=DZ+s*(DW/2-LW*(k+.5)),y0=S+.08,y1=DH+.01,h=y1-y0,ym=(y0+y1)/2,w=LW-.012;
  b.box(x,ym,zc,LT,h,w,.014,TAN2);
  // outside: flat panels, two windows. Inside: shallow frame only, so the leaves can fold flat together
  const rows=[[y0+.10,2.0],[2.08,3.35],[3.43,4.72],[4.80,y1-.10]];rows.forEach(([a,c],i)=>{b.box(HX+.010,(a+c)/2,zc,.024,c-a,w-.18,.010,TAN);if(i===1||i===2){b.box(HX+.026,(a+c)/2,zc,.016,c-a-.30,w-.50,.006,TAN2);b.box(HX+.034,(a+c)/2,zc,.010,c-a-.42,w-.62,.003,GLASS);b.box(HX+.040,(a+c)/2,zc,.010,.03,w-.60,.003,TAN2)}else for(const q of[-.28,0,.28])b.box(HX+.026,(a+c)/2,zc+q,.014,c-a-.16,.05,.005,TAN2)});
  for(const y of[.9,2.7,4.5,5.6])b.post(k?HX-LT:HX,y-.10,DZ+s*(DW/2-LW*k),.028,.20,STEEL,10,.004);
  b.box(x,y0-.012,zc,.05,.05,w,.006,RUB);
  if(k){b.box(HX+.03,1.25,zc-s*(w/2-.10),.05,.30,.05,.008,DARK);b.box(x,ym,zc-s*(w/2+.004),LT*.8,h,.014,.003,RUB)}else if(s>0){b.box(HX+.028,.62,zc,.012,.24,.55,.004,SAFETY)}
  return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['hall',hall],['office',office],['inside',inside],['fronts',fronts],['roof_kit',roofKit],['yard',yard]])root.add(mk(shape(f),n));
  // glass of the high windows: it casts no shadow, so the low sun reaches the floor
  const glass=mk(shape(b=>{for(const f of['right','left'])for(const x of WX)onWall(b,f,x,(WY[0]+WY[1])/2,f==='right'?Z1:Z0,b=>K.pane(b,WW,WY[1]-WY[0]));onWall(b,'back',X0,6.1,ZC,b=>K.pane(b,3,1.4))}),'window_glass');glass.castShadow=false;root.add(glass);
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('container',shape(b=>K.shelter(b,TAN,TAN2)),[[-7.4,S,7.95]]);
  copies('blast_wall',shape(b=>K.blastWall(b,{h:2.4})),[[5.95,S-.02,-8.85],[7.46,S-.02,-8.85],[8.97,S-.02,-8.85]]);
  copies('air_conditioner',shape(b=>K.acUnit(b,TAN,TAN2)),[[-8.1,3.62,-7.4,0],[-6.6,3.62,-7.4,0],[.9,3.62,-7.4,0]]);
  copies('generator',shape(b=>K.generator(b,TAN,TAN2)),[[7.4,S,-7.45,0]]);
  copies('track_stack',shape(b=>K.trackStack(b,11,5,{w:.60,seed:4})),[[-1.7,S,7.0,0],[-10.0,S,8.4,PI/2],[4.0,S,-7.45,.06]]);
  copies('floodlight',shape(b=>K.floodlight(b,5.4,TAN2)),[[10.2,S,-6.4,PI-.5],[5.0,S,8.9,-.9],[-10.7,S,-9.0,PI+.6]]);
  // folding doors: two pairs of leaves. The first hangs on the frame, the second on the first
  const moving=[];for(const s of[1,-1]){const n=s>0?'right':'left',a=[HX,0,DZ+s*DW/2],c=[HX-LT,0,DZ+s*(DW/2-LW)],one=K.hinged(root,mk(leaf(s,0),''),`door_${n}_outer`,a),two=K.hinged(one,mk(leaf(s,1),''),`door_${n}_inner`,c,a);
    moving.push({node:one,name:one.name,axis:[0,1,0],limits:s>0?[-88,0]:[0,88],moves:{doors:[[0,0],[1,-88*s]]}},{node:two,name:two.name,axis:[0,1,0],limits:s>0?[0,176]:[-176,0],moves:{doors:[[0,0],[1,176*s]]}})}
  // roof ventilators turn in the wind
  const ball=shape(b=>{b.at(0,RIDGE+1.70,0);K.ventBall(b,.40,shade(WHT,.52,{r:.45,m:.4}));b.pop()}),radars=VENTS.map((x,i)=>{const n=new THREE.Group();n.name=`ventilator_${i+1}`;n.position.set(x,0,ZC);n.rotation.y=i*.7;n.add(mk(ball,`ventilator_${i+1}_mesh`));root.add(n);return{node:n,name:n.name,axis:'y',speed:[1.7,2.1,1.9][i]}});
  // markings
  const ink='#1c1b18',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(t,w,h,x,y,z,r,seed)=>{const d=decal(text(t),w,h,512,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put('BAY 1',1.9,.60,X1+.1615,7.35,DZ,PI/2,3);put('5.6 M',.62,.26,X1+.1515,3.32,3.72,PI/2,7);put('MAX',.55,.24,X1+.1515,3.0,3.72,PI/2,8);put('DIESEL',1.3,.40,7.9,S+1.23,7.65-.8415,PI,5);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(11.9,0,DZ);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,radars}}
// broken, burnt out and half built. Loaded only when they are needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
