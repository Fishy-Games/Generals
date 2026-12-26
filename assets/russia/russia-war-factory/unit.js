// Russian War Factory: the hall that makes tanks and other vehicles. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at old repair works: a brick hall in a cast concrete frame, a saw-tooth roof
// with glazed steps, tall steel doors on hinges, rails in the floor, a gantry crane over the parts yard, a boiler house with a brick
// chimney, and a soot-black welding corner.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,on,CONCRETE as CAST_SHEET,CLAY} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'russia-war-factory',name:'War Factory',faction:'russia',kind:'building',
  size:{hull:22.6,width:19},    // our own design size: the concrete slab
  contact:[11.3,9.5],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:29,look:4.5,soft:2.2},
  sources:['https://bibl.nngasu.ru/electronicresources/uch-metod/architecture/877455.pdf','https://meganorm.ru/Data2/1/4294848/4294848043.htm'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real building. Russian teaching notes on factory buildings give spans of 6, 9 and 12 m, columns every 6 or 12 m and gates at least 4.5 m wide for road vehicles. This hall spans 11.2 m, but its columns stand closer together to save space on the map',
    'Bricks are 26 cm long and 8.8 cm high with the joint, slightly thicker than real ones, to save detail. The chimney is made of plain rings, not single bricks',
    'Only the hall has an inside. The boiler house is closed',
    'Both cranes, the small door in the big door and the doors for people do not move. The chimney does not smoke',
    'High windows and roof glass let daylight in and can be seen through from inside, but look like dark glass from outside',
    'Lamps are pale surfaces. They do not give off light'],
  versions:['Damaged','Destroyed','Half-built'] // made in wreck.js
};
export const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const {shade,mix,onWall,SAFETY}=K,{PI,abs,cos,sin,min,max}=Math;
export const CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET);
export const BRICK=[.46,.56,.65,.74].map(t=>on(shade(mix(RED,CANV,t),.80,{r:.93,m:0,p:.36}),CLAY)),MORTAR=shade(CONCRETE_DARK,.80),CAST=mix(CONCRETE,GRN,.46,{r:.93,p:.42}),PLINTH=on(mix(GRN,CONCRETE,.12,{r:.92,p:.35}),CAST_SHEET),ROOF=shade(GRN,1.12,{r:.918,p:.40}),SOOT=shade(DARK,.42,{r:.97,m:0});

// ---------- the main sizes
export const S=.16;                                           // top of the slab
export const X0=-10.2,X1=6.0,Z0=-6.3,Z1=4.9,ZC=(Z0+Z1)/2,VA=7.9,PK=10.15; // the hall: back, front, left, right; valleys and peaks of the roof
export const N=4,P=(X1-X0)/N,XB=[...Array(N+1).keys()].map(i=>X0+i*P); // roof teeth. Each climbs forward to a glazed step
export const PL=1.7,T=.38;                                    // height of the painted plinth, wall thickness
export const DZ=ZC,DW=6.3,DH=5.98,HX=X1+.30,LT=.16;           // main door: middle, width, top; hinge line; thickness of a leaf
export const WX=XB.slice(1).map(x=>x-P/2),WW=2.5,WY=[3.9,6.0]; // high windows
const CR=6.62;                                         // underside of the crane girders
export const roofAt=x=>{const i=max(0,min(N-1,Math.floor((x-X0)/P)));return VA+(PK-VA)*(x-XB[i])/P};
const dim=x=>.50+.42*max(0,min(1,(x-X0)/(X1-X0)));     // how much daylight reaches this far into the hall

function slab(b){
  b.prism([[-11.3,-.7],[11.3,-.7],[11.3,.02],[10.7,S],[-11.3,S]],-9.5,9.5,.03,CONCRETE);
  // precast road plates in front of the doors, with lifting loops
  for(let i=0;i<2;i++)for(let j=0;j<4;j++){const x=7.35+i*2.18,z=DZ-4.35+j*2.9;b.box(x,S+.010,z,2.15,.028,2.87,.012,shade(CONCRETE,.88+((i*3+j*5)%7)*.03));for(const s of[-1,1])K.plain(b,x+s*.75,S+.026,z+s*1.1,.16,.006,.09,DARK)}
  // rails for shop trolleys, sunk flush, running out through the door
  for(const s of[-1,1]){K.plain(b,8.4,S+.0255,DZ+s*.76,4.5,.006,.16,shade(CONCRETE_DARK,.6));K.plain(b,8.4,S+.028,DZ+s*.76,4.5,.008,.07,STEEL)}
  for(const x of[-8.2,-3,1.6])K.plain(b,x,S+.001,7.2,.03,.006,4.6,CONCRETE_DARK);
  for(const[x,z,r,q]of[[7.6,.4,.5,1],[9.3,-2.2,.4,2],[8.2,-3.0,.35,3],[3.2,7.3,.5,4],[-2.4,7.2,.6,5],[7.5,6.4,.45,6]])K.stain(b,x,S+.0275,z,r,shade(CONCRETE_DARK,.55,{r:.7}),q);
}

function hall(b){
  const L=X1-X0,W=Z1-Z0,cut=(H,a,c)=>H.filter(h=>h[2]<c&&h[3]>a).map(([p,q,v,w])=>[p,q,max(a,v),min(c,w)]);
  const win=f=>WX.map(x=>f==='right'?x-X0:X1-x).map(u=>[u-WW/2,u+WW/2,...WY]),front=[[Z1-DZ-DW/2,Z1-DZ+DW/2,S-.02,DH],[.62,1.57,S-.02,S+2.1]],back=[[1.0,1.95,S-.02,S+2.1],[3.2,5.4,3.0,6.4],[6.6,8.8,3.0,6.4]];
  const side=(f,x,z,len,H,seed,top)=>onWall(b,f,x,0,z,b=>{K.wall(b,len,S,PL,{mat:PLINTH,core:CAST,holes:cut(H,S-.02,PL),t:T,pitch:2.7,bolt:false,skin:.07,gap:.02,bevel:.016});K.factoryBrick(b,len,PL,VA,{holes:cut(H,PL,VA),t:T,mats:BRICK,mortar:MORTAR,seed});if(top)K.factoryBrick(b,len,VA,PK,{mats:BRICK,mortar:MORTAR,seed:seed+7,top})});
  side('front',X1,Z1,W,front,1);side('back',X0,Z0,W,back,2);side('right',X0,Z1,L,win('right'),3,u=>roofAt(X0+u)-.06);side('left',X1,Z0,L,win('left'),4,u=>roofAt(X1-u)-.06);
  // saw-tooth gables: wall behind the bricks, copings
  for(const s of[-1,1]){const z=s>0?Z1:Z0;for(let i=0;i<N;i++){const a=XB[i],c=XB[i+1],pr=[[a,VA],[c,VA],[c,PK-.02]];b.prism(pr,s>0?z-T:z,s>0?z:z+T,.003,MORTAR);
      K.beam(b,[a-.02,VA+.04,z-s*T*.4],[c+.10,PK+.06,z-s*T*.4],T+.18,.12,CAST,[-(PK-VA),P,0],.02);b.box(c+.02,(VA+PK)/2+.05,z-s*T*.4,.24,PK-VA+.10,T+.16,.02,CAST)}}
  // cast concrete frame showing on the outside: columns, ring beam, lintels and sills
  for(const s of[-1,1]){const z=(s>0?Z1:Z0)+s*.05;for(const x of XB)b.box(x+(x===X0?.14:x===X1?-.14:0),(S+VA)/2,z+s*.03,.42,VA-S,.22,.025,CAST);b.box((X0+X1)/2,VA-.06,z+s*.02,L,.34,.20,.02,CAST);b.box((X0+X1)/2,PL+.02,z+s*.01,L,.10,.18,.016,CAST);
    for(const x of WX){b.box(x,WY[1]+.14,z,WW+.4,.28,.16,.016,CAST);b.box(x,WY[0]-.07,z+s*.05,WW+.3,.12,.26,.014,CAST)}}
  for(const z of[Z0+.14,Z1-.14])b.box(X0-.06,(S+VA)/2,z,.22,VA-S,.42,.025,CAST);b.box(X0-.05,VA-.06,ZC,.20,.34,W,.02,CAST);for(const z of[Z0+4.3,Z0+7.7]){b.box(X0-.05,6.54,z,.16,.28,2.6,.016,CAST);b.box(X0-.10,2.93,z,.26,.12,2.5,.014,CAST)}
  // front: heavy portal round the door, corner piers, beam under the first glazed step
  for(const s of[-1,1]){b.box(X1+.06,(S+DH)/2+.25,DZ+s*(DW/2+.27),.30,DH-S+.5,.54,.03,CAST);b.box(X1+.05,(S+VA)/2,s>0?Z1-.16:Z0+.16,.24,VA-S,.46,.025,CAST);for(let i=0;i<6;i++)K.plain(b,X1+.216,S+.25+i*.32,DZ+s*(DW/2+.13),.012,.32,.20,i%2?DARK:WHT)}
  b.box(X1+.06,DH+.30,DZ,.32,.56,DW+1.08,.03,CAST);b.box(X1+.05,VA+.02,ZC,.26,.40,W+.1,.025,CAST);
  b.box(X1+.05,DH-.01,DZ,.12,.14,DW,.008,DARK);for(const s of[-1,1])b.box(X1+.05,(S+DH)/2,DZ+s*(DW/2-.02),.12,DH-S,.08,.008,DARK); // stops the leaves close on
  b.box(X1+.09,7.16,DZ,.10,.80,3.4,.015,GRN2); // board for the workshop number
}

// roof: four slopes, glazed steps, gutters
function roof(b){
  const W=Z1-Z0,n=[-(PK-VA),P,0];
  for(let i=0;i<N;i++){const a=XB[i],c=XB[i+1],at=(t,h=0)=>[a+.05+(c-a-.05)*t,VA+.02+(PK-VA)*t+h];
    K.beam(b,[...at(0),ZC],[...at(1),ZC],W-T*1.2,.12,ROOF,n,.01);for(let k=0;k<=17;k++){const z=Z0+.62+k*(W-1.24)/17;K.beam(b,[...at(.03,.085),z],[...at(1,.085),z],.05,.055,ROOF,n,.010)}
    for(const t of[.36,.70])K.beam(b,[...at(t-.004,.10),ZC],[...at(t+.004,.10),ZC],W-1.2,.05,GRN2,n,.004);
    b.box(c+.05,PK+.02,ZC,.34,.12,W-.1,.02,GRN2);b.box(c+.02,VA+.24,ZC,.26,.30,W-.4,.02,CAST);if(i<N-1)b.box(c+.30,VA+.06,ZC,.44,.05,W-.5,.01,shade(GRN2,.7));
    onWall(b,'front',c,(VA+.39+PK-.06)/2,ZC,b=>{const w=W-.86,h=PK-.06-VA-.39;K.steelWindow(b.at(0,0,.03),w,h,14,3,GRN2);b.pop();for(let k=1;k<4;k++)b.box(-w/2+k*w/4,0,.05,.12,h,.14,.012,GRN2)});
    // cowl ventilators on the slope
    for(const z of i%2?[ZC-2.9]:[ZC+2.6]){const[x,y]=at(.42);b.post(x,y-.1,z,.27,.95,GRN2,20,.01);b.at(x,y+.85,z,0,0,PI/2).lathe([[0,.27],[.10,.42],[.50,.42],[.60,.30]],22,GRN).lathe([[.60,.30],[.50,.41],[.10,.41]],22,HOLE).pop();b.at(x,y+1.52,z,0,0,PI/2).lathe([[0,0],[0,.46],[.03,.46],[.20,.05],[.20,0]],22,GRN).pop();for(let q=0;q<4;q++)b.bar([x+cos(q*PI/2+.4)*.34,y+1.42,z+sin(q*PI/2+.4)*.34],[x+cos(q*PI/2+.4)*.34,y+1.55,z+sin(q*PI/2+.4)*.34],.012,STEEL,4)}}
  for(const s of[-1,1])for(const x of XB.slice(1,-1)){const z=(s>0?Z1:Z0)+s*.17;b.box(x+.33,VA-.02,z+s*.10,.34,.34,.30,.02,GRN2);b.bar([x+.33,VA-.15,z+s*.08],[x+.33,s<0&&x<-4?3.9:S+.1,z+s*.08],.065,GRN2,9);for(const y of[2.6,4.6,6.6])if(s>0||y>4)b.box(x+.33,y,z+s*.03,.17,.05,.16,.006,DARK)}
  onWall(b,'back',X0-.08,0,3.75,b=>K.ladder(b,S+.4,VA+1.0,GRN2,{cage:2.6}));
}

// windows, small doors, lamps, pipes and boxes on the walls
function fronts(b){
  for(const f of['right','left'])for(const x of WX)onWall(b,f,x,(WY[0]+WY[1])/2,f==='right'?Z1:Z0,b=>{K.steelWindow(b.at(0,0,.0),WW,WY[1]-WY[0],5,4,GRN2,{d:.08,sill:false});b.pop()});
  for(const z of[Z0+4.3,Z0+7.7])onWall(b,'back',X0,4.7,z,b=>K.steelWindow(b,2.2,3.4,4,6,GRN2,{d:.08,sill:false}));
  onWall(b,'front',X1,S,Z1-1.095,b=>{K.door(b.at(0,0,.05),GRN,GRN2,{slit:false});b.pop()});onWall(b,'back',X0,S,Z0+1.475,b=>{K.door(b.at(0,0,.05),GRN,GRN2,{slit:false});b.pop()});
  for(const s of[-1,1]){// hinge posts, guard stones, bell lamps on brackets
    const z=DZ+s*(DW/2+.10);for(const y of[.85,3.1,5.35])b.box(X1+.26,y,DZ+s*(DW/2+.24),.14,.34,.30,.02,GRN2);b.at(X1+.75,S-.02,DZ+s*(DW/2+.62)).loft([[-.24,0,-.24],[.24,0,-.24],[.24,0,.24],[-.24,0,.24]],[[-.13,.72,-.13],[.13,.72,-.13],[.13,.72,.13],[-.13,.72,.13]],.04,CONCRETE).pop();
    const L=DZ+s*3.95;b.tube([[X1+.02,6.7,L],[X1+.5,6.95,L],[X1+.85,6.85,L],[X1+.92,6.6,L]],.028,GRN2,7,14);b.at(X1+.92,6.25,L,0,0,PI/2).lathe([[-.02,.285],[-.02,.30],[.0,.30],[.16,.12],[.26,.08],[.36,.05],[.36,0]],20,GRN).lathe([[.14,.10],[-.02,.285]],20,shade(WHT,.7)).lathe([[.05,0],[.045,.06],[.08,.09]],16,K.LAMP).pop()}
  b.box(X1+.12,4.05,3.80,.10,.80,1.0,.015,GRN2); // board that carries the height limit
  // surrounds of the two wall fans
  for(const[y,z]of FANS){onWall(b,'front',X1,y,z,b=>{b.box(0,0,.04,1.16,1.16,.10,.02,GRN2);b.at(0,0,.095,0,-PI/2,0).cyl(-.01,0,.47,HOLE,28,.001).pop();K.torus(b,0,0,.12,.49,.045,GRN,0,0,0,28);for(let i=0;i<3;i++)K.torus(b,0,0,.24,.14+i*.14,.007,STEEL,0,0,0,20);for(let i=0;i<4;i++){const a=i*PI/4+.4;b.bar([cos(a)*.49,sin(a)*.49,.235],[-cos(a)*.49,-sin(a)*.49,.235],.009,STEEL,4)}for(let i=0;i<4;i++){const a=i*PI/2+.4;b.bar([cos(a)*.49,sin(a)*.49,.10],[cos(a)*.49,sin(a)*.49,.24],.012,STEEL,4)}})}
  // cables and boxes: front left pier, right wall. Heating pipe along the plinth
  onWall(b,'front',X1+.07,0,0,b=>{b.box(5.35,1.35,.10,.62,.95,.20,.02,GRN2);b.box(5.35,1.35,.205,.50,.80,.014,.006,GRN);for(const x of[5.2,5.5])K.line(b,[[x,1.8,.06],[x,3.95,.06]],.026,STEEL)});
  K.line(b,[[-9.7,2.05,Z1+.34],[5.3,2.05,Z1+.34]],.075,shade(WHT,.42,{r:.9}),10);K.line(b,[[-9.7,2.25,Z1+.34],[5.3,2.25,Z1+.34]],.045,GRN2,8);for(const x of[-9.7,5.3])for(const[y,r,m]of[[2.05,.075,shade(WHT,.42,{r:.9})],[2.25,.045,GRN2]])b.at(x,y,Z1+.34).geo(new THREE.SphereGeometry(r,10,8),m).pop();for(const x of XB.slice(1,-1).concat(-9.5,5.1))b.box(x,2.12,Z1+.24,.06,.44,.32,.008,DARK);for(const x of[-9.7,5.3])K.line(b,[[x,2.05,Z1+.34],[x,S,Z1+.34]],.075,shade(WHT,.42,{r:.9}),10);
}
const FANS=[[5.2,3.80],[5.2,-5.20]];

// inside: concrete columns, crane, rails, pit plates, benches and machines. Everything is darker further in
function inside(b){
  const xi=X0+T,xf=X1-T,zl=Z0+T,zr=Z1-T,n=8,st=(xf-xi)/n,lime=shade(WHT,.52,{p:.4,r:.92});
  for(let i=0;i<n;i++){const x=xi+(i+.5)*st,q=dim(x);b.box(x,S+.004,ZC,st-.004,.014,zr-zl,.002,shade(CONCRETE,q*.84,{r:.80}))}K.plain(b,X1-.02,S+.004,DZ,.80,.014,DW,shade(CONCRETE,.85));
  for(const[z,s]of[[zl,1],[zr,-1]]){const row=(a,c,y0,y1,m)=>b.box((a+c)/2,(y0+y1)/2,z+s*.02,c-a-.008,y1-y0+.02,.04,.004,shade(m,dim((a+c)/2)*.95));
    for(let i=0;i<N;i++){const a=max(xi,XB[i]),c=min(xf,XB[i+1]),w0=WX[i]-WW/2,w1=WX[i]+WW/2;row(a,c,S,1.6,GRN);K.plain(b,(a+c)/2,1.63,z+s*.024,c-a,.06,.045,shade(RED,dim(a)));row(a,c,1.66,WY[0],lime);row(a,c,WY[1],VA,lime);row(a,w0,...WY,lime);row(w1,c,...WY,lime);
      b.prism([[a,VA],[c,VA],[c,PK-.1],[a,VA+.02+(PK-VA)*(a-XB[i])/P]],min(z,z+s*.04),max(z,z+s*.04),.002,shade(lime,dim(a)*.9))}}
  const back=(z0,z1,y0,y1,m)=>b.box(xi+.02,(y0+y1)/2,(z0+z1)/2,.04,y1-y0+.02,z1-z0+.02,.004,shade(m,.50));const g=[Z0+3.2,Z0+5.4,Z0+6.6,Z0+8.8];back(zl,zr,S,1.6,GRN);back(zl,zr,1.6,3.0,lime);back(zl,zr,6.4,VA+.2,lime);back(zl,g[0],3,6.4,lime);back(g[1],g[2],3,6.4,lime);back(g[3],zr,3,6.4,lime);
  for(const s of[-1,1])b.box(xf-.03,(S+VA)/2,s>0?(DZ+DW/2+zr)/2:(DZ-DW/2+zl)/2,.05,VA-S,(zr-zl-DW)/2,.004,shade(CAST,.62));b.box(xf-.03,(DH+VA)/2+.2,DZ,.05,VA-DH+.4,DW,.004,shade(CAST,.58));
  for(const s of[-1,1])b.box(X1-T/2,(S+DH)/2,DZ+s*(DW/2+.02),T,DH-S,.05,.006,shade(CAST,.75));K.plain(b,X1-T/2,DH+.02,DZ,T,.05,DW,shade(CAST,.6));
  // underside of the slopes, rafters, valley beams
  const nn=[PK-VA,-P,0];for(let i=0;i<N;i++){const a=XB[i],c=XB[i+1],q=dim(a+P/2);K.beam(b,[max(a,xi)+.02,VA-.05+(max(a,xi)-a)*(PK-VA)/P,ZC],[c-.04,PK-.10,ZC],zr-zl,.05,shade(WHT,.42*q,{r:.95}),nn,.004);
    for(let k=0;k<6;k++){const z=zl+.3+k*(zr-zl-.6)/5;K.beam(b,[max(a,xi)+.05,VA-.14+(max(a,xi)-a)*(PK-VA)/P,z],[c-.08,PK-.24,z],.10,.18,shade(GRN2,1.5*q),nn,.008)}
    if(i)K.iBeam(b,[a,VA-.03,zl],[a,VA-.03,zr],.34,.22,shade(GRN,1.3*q));}
  // concrete columns with brackets, crane track
  for(const s of[-1,1]){const z=s>0?zr:zl;for(const x of XB){const X=max(xi+.22,min(xf-.24,x)),m=shade(CAST,.95*dim(x));b.box(X,(S+VA)/2,z-s*.21,.42,VA-S-.2,.42,.03,m);b.at(X,0,0,0,-PI/2,0).prism([[z-s*.42,CR-1.15],[z-s*.95,CR-.70],[z-s*.95,CR-.34],[z-s*.42,CR-.34]],-.18,.18,.02,m).pop();for(let i=0;i<4;i++)K.plain(b,X,S+.2+i*.3,z-s*.426,.424,.15,.008,i%2?DARK:shade(WHT,.7))}
    const zz=z-s*.72;K.iBeam(b,[xi+.1,CR-.17,zz],[xf-.1,CR-.17,zz],.30,.22,shade(GRN,1.35));K.plain(b,(xi+xf)/2,CR-.01,zz,xf-xi-.2,.04,.06,STEEL)}
  K.overheadCrane(b,-4.15,CR+.02,zl+.72,zr-.72,SAFETY,{hook:.55,at:.58,k:.62});
  // bell lamps on rods
  for(const x of WX)for(const z of[-2.5,2.5]){const y=7.15,t=roofAt(x+.9)-.2;if(abs(x+4.15)<1)continue;b.bar([x+.9,y+.3,ZC+z],[x+.9,t,ZC+z],.012,DARK,4);b.at(x+.9,y,ZC+z,0,0,PI/2).lathe([[.36,.05],[.24,.09],[.0,.30],[-.02,.30]],18,shade(GRN,1.1)).lathe([[.0,.28],[.05,.0]],14,K.LAMP).pop()}
  // rails, pit under steel plates, tyre marks and oil
  for(const s of[-1,1]){K.plain(b,(xi+6)/2,S+.0125,DZ+s*.76,6-xi,.006,.16,shade(DARK,.7));K.plain(b,(xi+6)/2,S+.015,DZ+s*.76,6-xi,.008,.07,STEEL);K.plain(b,-3.4,S+.0135,DZ+s*1.45,9.6,.005,.44,shade(CONCRETE_DARK,.45));K.plain(b,-1.9,S+.0135,DZ+s*2.35,14.6,.005,.10,shade(WHT,.45))}
  for(let i=0;i<7;i++){const x=-7.2+i*1.22;b.box(x,S+.020,DZ,1.19,.026,1.06,.008,shade(STEEL,.62+.07*(i*3%4),{r:.7,m:.4}));for(const s of[-1,1])K.plain(b,x+s*.45,S+.034,DZ,.10,.004,.04,HOLE)}
  for(const[x,z,r,q]of[[3.7,.9,.5,1],[2.6,-2.0,.4,2],[-1.2,1.7,.5,3],[-4.4,-2.2,.65,4],[-7.0,1.6,.4,5],[4.7,2.3,.3,6],[-2.0,-3.4,.5,7]])K.stain(b,x,S+.0175,z,r,shade(DARK,.60,{r:.38,m:0}),q);
  // right wall: benches and tool boards, lathe. Left wall: racks, gun barrels, spare wheels, radiators
  const D=(m,x,q=.95)=>shade(m,dim(x)*q),rw=zr-.05,lw=zl+.05;
  onWall(b,'left',WX[0],S,rw,b=>K.workbench(b,2.5));onWall(b,'left',WX[0],2.05,rw,b=>K.tools(b,2.4,1.05));onWall(b,'left',WX[2],S,rw,b=>K.workbench(b,2.5));onWall(b,'left',WX[2],2.05,rw,b=>K.tools(b,2.4,1.05));
  onWall(b,'left',WX[1],S,rw,b=>lathe(b,D(GRN,-4,1.25)));onWall(b,'left',WX[3],S,rw,b=>K.racking(b,2.6,2.3,3,[D(OLV,3),D(GRN,3,1.1),D(CAN2,3)],{seed:33}));
  onWall(b,'right',WX[0],S,lw,b=>K.racking(b,3.0,2.7,4,[D(OLV,-7),D(GRN2,-7,1.1),D(CAN2,-7)],{seed:21}));onWall(b,'right',WX[1],S,lw,b=>K.racking(b,3.0,2.7,4,[D(GRN,-3),D(OLV,-3),D(CANV,-3,.6)],{seed:27}));
  onWall(b,'right',WX[2]-.6,S,lw,b=>K.gasBottles(b,[shade(GLASS,1.8,{r:.6}),D(WHT,0,.45),shade(RED,.9),shade(GLASS,1.8,{r:.6})]));for(let i=0;i<2;i++){b.at(WX[2]+.85+i*.75,S,lw+.5);K.wheelPile(b,5-i*2,D(GRN,1),{r:.36,w:.19});b.pop()}
  onWall(b,'right',WX[3],S,lw,b=>K.toolChest(b,D(GRN,3,1.2),{w:1.3,h:1.1}));onWall(b,'right',WX[3],1.95,lw,b=>{b.box(0,.1,.02,1.3,1.3,.035,.006,RED);for(const[x,m]of[[-.4,CANV],[0,CANV],[.4,CANV]])b.bar([x,-.4,.06],[x,.55,.06],.015,m,6);b.box(-.4,-.35,.06,.2,.26,.012,.004,STEEL);b.box(.06,.50,.06,.2,.09,.02,.004,STEEL);b.at(.4,.1,.14,0,0,-PI/2).lathe([[-.02,.13],[0,.14],[.26,.05],[.28,0]],14,RED).pop()});
  // cast radiators under the windows, heating pipe along the wall, cable tray
  for(const s of[-1,1]){const z=s>0?zr-.10:zl+.10;K.line(b,[[xi,3.35,z],[xf,3.35,z]],.05,D(RED,0,1.1),8);K.line(b,[[xi,3.52,z],[xf,3.52,z]],.04,D(GRN,0,1.3),8)}
  for(const[z,x]of[[zr-.8,xi+.6],[zr-1.45,xi+.55],[zl+1.0,xi+.6]])K.barrel(b,x,S,z,D(GRN,-9,1.2));onWall(b,'front',xi+.05,S,Z0+1.475,b=>K.door(b,shade(GRN2,.7),shade(GRN2,.5),{lamp:false,slit:false}));
}
// a workshop lathe, 2.6 m long, back at z=0
function lathe(b,m){for(const s of[-1,1])b.box(s*.95,.36,.42,.55,.72,.60,.03,m);b.box(0,.80,.42,2.6,.16,.56,.02,m);K.plain(b,.2,.70,.42,1.4,.05,.62,DARK);for(const z of[.28,.56])b.box(.2,.90,z,2.0,.05,.07,.008,STEEL);b.box(-.95,1.14,.42,.70,.55,.58,.04,m);b.at(-.60,1.16,.42).cyl(0,.14,.22,STEEL,22,.012).pop();b.at(-.46,1.16,.42).cyl(0,1.35,.075,shade(STEEL,1.1),16,.006).pop();b.box(1.0,1.08,.42,.34,.36,.34,.03,m);b.box(.25,.99,.44,.42,.14,.50,.02,m);b.box(.25,1.10,.56,.16,.12,.16,.012,DARK);for(const x of[-1.1,-.8])b.at(x,1.2,.71,0,-PI/2,0).cyl(0,.05,.05,DARK,12,.006).pop();K.torus(b,.25,.88,.74,.10,.012,STEEL)}

// boiler house, chimney and the welding corner along the left side
function annex(b){
  const x0=-9.9,x1=-4.3,z0=-9.05,z1=Z0-.06,h=3.3,W=z1-z0;
  const side=(f,x,z,len,holes,seed)=>onWall(b,f,x,0,z,b=>K.factoryBrick(b,len,S,h,{holes,t:.25,mats:BRICK,mortar:MORTAR,seed}));side('left',x1,z0,x1-x0,[[.8,2.0,1.4,2.3],[3.0,3.95,S-.02,S+2.1]],11);side('front',x1,z1,W,[[.8,1.9,1.4,2.3]],12);side('back',x0,z0,W,[],13);
  b.box((x0+x1)/2,h+.08,(z0+z1)/2-.06,x1-x0+.4,.22,W+.24,.025,CAST);b.box((x0+x1)/2,h+.20,(z0+z1)/2-.05,x1-x0+.1,.03,W,.006,ROOF);for(const x of[x0,x1])b.box(x,(S+h)/2,z0,.30,h-S,.30,.02,CAST);
  onWall(b,'left',x1-1.4,1.85,z0,b=>K.windowUnit(b,GRN,GRN2,{w:1.2,h:.9,shutter:false,n:3}));onWall(b,'left',x1-3.475,S,z0,b=>K.door(b,GRN,GRN2,{slit:false}));onWall(b,'front',x1,1.85,z1-1.35,b=>K.louvre(b,1.1,.9,DARK,GRN2));
  // brick chimney: rings of slightly different brick, steel hoops, ladder, lightning rod
  const cx=-8.3,cz=-7.75,y0=h+.18,H=9.6,r=t=>.78-.26*t;b.box(cx,y0+.35,cz,1.9,.75,1.9,.03,CAST);const n=40,R=K.dice(77);for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n;b.at(cx,y0+.7+a*H,cz,0,0,PI/2).lathe([[0,r(a)],[H/n-.018,r(c)],[H/n-.018,r(c)-.012],[H/n,r(c)-.012]],22,shade(BRICK[(R()*4)|0],.85+R()*.3),[undefined,MORTAR,MORTAR]).pop()}
  const top=y0+.7+H;for(const[y,q]of[[top-.45,.10],[top-.22,.16]])b.at(cx,y,cz,0,0,PI/2).lathe([[0,r(1)],[.05,r(1)+q],[.24,r(1)+q],[.26,r(1)-.1]],22,BRICK[1]).pop();b.at(cx,top+.03,cz,0,0,PI/2).lathe([[0,r(1)+.16],[.10,r(1)+.12],[.10,r(1)-.14],[-.5,r(1)-.14],[-.5,0]],22,CAST,[CAST,CAST,SOOT,SOOT]).pop();
  for(let i=1;i<6;i++){const t=i/6;b.at(cx,y0+.7+t*H,cz,0,0,PI/2).lathe([[-.045,r(t)+.0],[-.04,r(t)+.02],[.04,r(t)+.02],[.045,r(t)]],22,DARK).pop()}for(let i=0;i<30;i++){const t=(i+.5)/30,y=y0+.7+t*H,x=cx+r(t);K.line(b,[[x-.03,y,cz-.18],[x+.14,y,cz-.18],[x+.14,y,cz+.18],[x-.03,y,cz+.18]],.012,DARK,4)}b.bar([cx-.3,top,cz],[cx-.3,top+1.3,cz],.014,STEEL,5);
  // welding corner: steel shelter, black with soot
  const w0=-3.7,w1=2.6,t0=3.0,t1=3.7,xm=(w0+w1)/2,k=(t1-t0)/(z1-z0),nn=[0,1,-k];for(const x of[w0+.1,xm,w1-.1]){b.box(x,(S+t0)/2,z0+.15,.13,t0-S,.13,.01,GRN2);K.iBeam(b,[x,t0-.02,z0-.05],[x,t1-.02,z1],.16,.10,GRN2,nn)}K.beam(b,[xm,t0+.10,z0-.2],[xm,t1+.10,z1],w1-w0+.3,.05,ROOF,nn,.01);for(let i=0;i<=22;i++){const x=w0-.12+i*(w1-w0+.24)/22;K.beam(b,[x,t0+.14,z0-.2],[x,t1+.14,z1],.10,.04,ROOF,nn,.01)}
  K.plain(b,xm,(S+3.4)/2,Z0-.12,w1-w0,3.4-S,.03,SOOT);K.plain(b,w0+.06,(S+t0)/2,(z0+z1)/2,.04,t0-S,W-.1,SOOT);K.stain(b,-.9,S+.004,-7.7,1.55,shade(DARK,.5,{r:.95,m:0}),9);K.stain(b,1.1,S+.0055,-7.4,1.0,SOOT,4);
  // welding table with plate and sparks shield, welder with cables, curtain, gas, scrap
  b.box(-.9,S+.82,-7.5,1.9,.08,1.0,.012,shade(STEEL,.6));for(const u of[-1,1])for(const v of[-1,1])b.box(-.9+u*.85,S+.40,-7.5+v*.42,.09,.8,.09,.008,DARK);K.plain(b,-.9,S+.25,-7.5,1.7,.03,.85,DARK);b.at(-1.2,S+.92,-7.4,0,.3,0).box(0,0,0,.8,.10,.5,.012,DARK).box(.1,.17,0,.10,.26,.44,.008,STEEL).pop();b.box(-.35,S+.94,-7.7,.24,.16,.18,.012,SOOT);
  b.at(1.3,S,-6.95);b.box(0,.48,0,.9,.70,.55,.03,shade(RED,.8));b.box(0,.86,0,.92,.05,.57,.01,DARK);for(const x of[-.25,.25])b.at(x,.5,-.285,0,PI/2,0).cyl(0,.03,.09,DARK,16,.004).pop();for(const x of[-.35,.35])b.at(x,.12,0,0,PI/2,0).cyl(-.32,.32,.12,RUB,16).pop();b.pop();b.tube([[1.05,S+.4,-7.25],[.6,S+.03,-7.6],[.1,S+.03,-7.0],[-.2,S+.5,-7.0],[-.3,S+.9,-7.3]],.018,RUB,6,20);
  onWall(b,'left',-2.7,S,Z0-.16,b=>K.gasBottles(b,[shade(GLASS,2.2,{r:.6}),shade(WHT,.6),shade(GLASS,2.2,{r:.6})]));
  K.surface(b,(u,v)=>[-3.5+u*2.6,S+.35+v*2.1,z0+.16+.07*sin(u*22)*(1.1-v*.5)],26,3,shade(CAN2,.35,{r:.98}),true);b.bar([w0+.1,S+2.47,z0+.16],[xm,S+2.47,z0+.16],.018,STEEL,6);
  for(let i=0;i<5;i++)b.at(2.0,S+.05+i*.055,-8.3,0,(i%3-1)*.06,0).box(0,0,0,1.3-.08*(i%2),.04,1.0,.006,shade(STEEL,.5+.08*(i%3),{r:.75,m:.4})).pop();
}

// parts yard on the right: gantry crane on rails, barrels, tracks
function yard(b){
  const za=5.75,zb=9.05,gx=-3.4,H=5.35;for(const z of[za,zb]){b.box(-3.4,S+.02,z,14.4,.04,.34,.008,CONCRETE_DARK);K.iBeam(b,[-10.5,S+.10,z],[3.7,S+.10,z],.13,.12,STEEL);for(const x of[-10.55,3.75])b.box(x,S+.28,z,.14,.5,.30,.02,SAFETY);
    // travelling legs
    b.box(gx,S+.40,z,3.0,.28,.24,.02,GRN);for(const s of[-1,1]){b.at(gx+s*1.15,S+.32,z,0,PI/2,0).cyl(-.05,.05,.17,STEEL,18).pop();b.box(gx+s*1.15,S+.42,z,.44,.34,.30,.02,GRN2);K.beam(b,[gx+s*1.25,S+.5,z],[gx+s*.38,H,z],.20,.20,GRN,[0,0,1],.015)}for(const y of[1.9,3.6]){const u=1.25-.87*(y-S-.5)/(H-S-.5);b.box(gx,y,z,u*2,.12,.12,.01,GRN)}b.bar([gx-.98,1.95,z],[gx+.70,3.55,z],.03,GRN2,6);b.bar([gx+.98,1.95,z],[gx-.70,3.55,z],.03,GRN2,6)}
  for(const s of[-1,1]){b.box(gx+s*.38,H+.22,7.32,.20,.50,4.2,.02,GRN);b.box(gx+s*.38,H+.48,7.32,.26,.03,4.2,.006,GRN2)}for(let i=0;i<7;i++){const z=5.5+i*.6;b.bar([gx-.38,H+.45,z],[gx+.38,H+.45,z+(i%2?-.5:.5)],.022,GRN2,5)}for(const z of[5.28,9.36])b.box(gx,H+.22,z,.96,.44,.10,.012,GRN2);
  K.railing(b,[[gx+.52,H+.50,5.3],[gx+.52,H+.50,9.35]],SAFETY,{kick:false,h:.9});
  // trolley and hook, cab under one end
  b.box(gx,H+.62,7.0,1.0,.24,.7,.02,GRN2);b.at(gx,H+.90,7.0,0,PI/2,0).cyl(-.32,.32,.19,SAFETY,18,.02).pop();for(const s of[-1,1])b.bar([gx+s*.06,H+.8,7.0],[gx+s*.04,3.3,7.0],.010,STEEL,4);b.box(gx,3.2,7.0,.24,.34,.20,.03,SAFETY);b.tube([[gx,3.05,7],[gx,2.93,7],[gx+.10,2.82,7],[gx,2.72,7],[gx-.10,2.80,7]],.028,STEEL,7,14);
  b.box(gx+.95,H-.95,8.35,1.0,1.35,1.1,.04,GRN);b.box(gx+1.46,H-.80,8.35,.02,.75,.92,.006,GLASS);for(const s of[-1,1])b.box(gx+.95,H-.80,8.35+s*.555,.80,.70,.02,.006,GLASS);b.box(gx+.95,H-.22,8.35,1.1,.08,1.2,.02,GRN2);b.box(gx+.6,H-.10,8.35,.5,.26,.5,.012,GRN2);
  // gun barrels on timbers, three below and two above
  for(const x of[-9.0,-5.6]){b.box(x,S+.10,7.35,.20,.20,1.9,.02,shade(CANV,.55));b.box(x,S+.47,7.35,.16,.09,1.5,.015,shade(CANV,.6))}
  [[6.75,.32,0],[7.30,.32,.25],[7.85,.32,-.1],[7.02,.64,.1],[7.58,.64,-.2]].forEach(([z,y,dx])=>b.at(-10.05+dx,S+y,z).lathe([[0,0],[0,.10],[.05,.13],[.85,.13],[.90,.105],[2.9,.098],[2.95,.135],[3.65,.135],[3.70,.092],[5.9,.080],[5.9,.0625],[5.7,.0625],[5.7,0]],16,GRN2,[STEEL,STEEL,STEEL,STEEL,GRN2,GRN2,GRN,GRN,GRN2,DARK,HOLE,HOLE]).pop());
  // stores
  for(const[X,Z,w,h,d,m,y,r]of[[.9,8.0,1.3,.6,.8,OLV,0,.05],[.95,8.0,1.0,.45,.6,GRN2,.61,-.06],[2.3,8.15,1.1,.5,.7,GRN2,0,-.1],[4.4,-8.6,1.2,.6,.7,OLV,0,.08],[4.35,-8.6,.9,.42,.55,GRN2,.61,-.05]]){b.at(X,S+y,Z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  // oil store at the front corner: drums in a low tray, hand pump, fire board with sand box
  b.box(7.4,S+.03,7.7,3.6,.06,2.3,.012,shade(CONCRETE_DARK,.8));for(const s of[-1,1]){b.box(7.4,S+.12,7.7+s*1.15,3.7,.24,.12,.015,CONCRETE);b.box(7.4+s*1.8,S+.12,7.7,.12,.24,2.3,.015,CONCRETE)}
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)if(i*2+j!==7)K.barrel(b,6.05+i*.68,S+.06,8.35-j*.68,[GRN,GRN2,shade(RED,.8),GRN][(i+j*2)%4]);K.barrel(b,6.4,S+.94,8.0,GRN2);b.post(8.2,S+.9,7.65,.035,.5,STEEL,8);b.tube([[8.2,S+1.38,7.65],[8.42,S+1.45,7.6],[8.55,S+1.2,7.5],[8.5,S+.5,7.4]],.022,RUB,6,12);
  b.at(10.0,S,7.6,0,PI/2,0);for(const s of[-1,1])b.box(s*.75,1.0,0,.09,2.0,.09,.01,GRN2);b.box(0,1.35,.05,1.6,1.2,.04,.008,shade(WHT,.75));b.box(0,1.35,.075,1.6,.10,.012,.003,RED);b.prism([[-.95,2.0],[.95,2.0],[0,2.35]],-.2,.35,.01,RED);for(const x of[-.55,-.2])b.bar([x,.85,.10],[x,1.8,.10],.016,CANV,6);b.box(-.55,.95,.10,.20,.28,.014,.004,STEEL);b.box(-.12,1.72,.10,.22,.10,.02,.004,STEEL);for(const x of[.2,.55])b.at(x,1.45,.16,0,0,-PI/2).lathe([[-.02,.13],[0,.14],[.26,.05],[.28,0]],14,RED).pop();b.box(0,.32,.25,1.3,.62,.60,.02,RED);b.pop();
  // guard stones and cable drum
  b.at(5.35,S+.66,-8.2+.2,0,.5,0);for(const s of[-1,1])b.at(0,0,s*.36,0,PI/2,0).cyl(-.03,.03,.66,shade(CANV,.62),26,.008).pop();b.at(0,0,0,0,PI/2,0).cyl(-.34,.34,.44,RUB,24,.02).pop();b.pop();
}

// V-12 tank diesel on a stand, 1.6 m long
function diesel(b){for(const z of[-.40,.40])b.box(0,.20,z,1.7,.10,.09,.01,GRN2);for(const x of[-.70,.70]){b.box(x,.20,0,.09,.10,.9,.01,GRN2);for(const s of[-1,1])b.bar([x,.24,s*.40],[x,.62,s*.26],.030,GRN2,7)}
  b.prism([[-.72,.42],[.72,.42],[.76,.80],[-.76,.80]],-.26,.26,.03,shade(STEEL,.9));for(const s of[-1,1]){b.at(0,.80,0,s*.52,0,0);b.box(0,.22,s*.10,1.44,.40,.30,.03,shade(WHT,.36,{m:.4,r:.55}));b.box(0,.45,s*.10,1.40,.09,.26,.03,GRN);for(let i=0;i<6;i++){b.box(-.60+i*.24,.24,s*.27,.13,.12,.06,.012,DARK);b.post(-.60+i*.24,.49,s*.10,.022,.03,STEEL,6)}b.at(0,.24,s*.33).cyl(-.70,.74,.055,shade(MAT.track,.9),12).pop();b.pop()}
  b.box(0,1.02,0,1.2,.12,.16,.02,DARK);b.at(.76,.72,0).cyl(0,.10,.36,STEEL,26,.012).pop();b.at(-.86,.72,0).cyl(0,.12,.17,DARK,18,.012).pop();b.box(-.74,1.12,0,.24,.26,.30,.03,GRN2);for(const s of[-1,1])b.tube([[-.6,1.08,s*.08],[-.2,1.17,s*.05],[.3,1.10,s*.07],[.62,.95,s*.1]],.016,s>0?RUB:MAT.brass,6,12)}

// one leaf of the main door, drawn shut. s: 1 for the right leaf, -1 for the left
export function leaf(s){const b=new Builder(),w=DW/2-.012,z=DZ+s*(DW/4),y0=S+.10,y1=DH-.03,h=y1-y0,y=(y0+y1)/2,x=HX-LT/2;
  b.box(x,y,z,LT*.55,h,w,.012,GRN2);const ed=DZ+s*(DW/2-.09),mid=DZ+s*.09;for(const zz of[ed,mid])b.box(x,y,zz,LT,h,.16,.015,GRN);for(const yy of[y0+.09,2.35,4.35,y1-.09])b.box(x,yy,z,LT,.17,w-.02,.015,GRN);
  // upright sheet folds, top windows, diagonal ties
  const rib=(a,c,skip)=>{for(let i=0;i<8;i++){const zz=mid+s*(.20+(i+.5)*(w-.50)/8);if(skip&&abs(zz-(DZ+s*1.55))<.62)continue;b.box(HX-.030,(a+c)/2,zz,.030,c-a,.17,.010,GRN)}};rib(2.46,4.24);rib(y0+.20,2.24,s>0);
  for(let i=0;i<4;i++){const zz=mid+s*(.42+i*.72);b.box(HX-.03,5.08,zz,.05,.82,.56,.010,GRN);b.box(HX-.004,5.08,zz,.012,.66,.42,.003,GLASS);b.box(HX+.004,5.08,zz,.014,.03,.44,.003,GRN2)}
  const tie=(a,c)=>K.beam(b,[HX+.0,a,mid+s*.1],[HX+.0,c,ed-s*.1],.09,.025,GRN2,[1,0,0],.006);tie(2.50,4.20);
  if(s>0){const c=DZ+s*1.55;K.frame(b.at(HX-.045,0,c,0,PI/2,0),-.47,.47,y0+.18,2.18,GRN2,{w:.07,d:.06,sill:false});b.box(0,1.28,.02,.92,1.94,.04,.01,GRN);b.box(0,1.65,.045,.70,.80,.014,.006,GRN2);b.box(0,.80,.045,.70,.62,.014,.006,GRN2);b.bar([.36,1.15,.09],[.36,1.35,.09],.014,STEEL,6);for(const yy of[1.15,1.35])b.bar([.36,yy,.03],[.36,yy,.09],.010,STEEL,5);b.pop()}
  // strap hinges, locking bar, handle, rubber foot
  for(const yy of[.85,3.1,5.35]){b.box(HX+.012,yy,DZ+s*(DW/2-.50),.04,.13,.95,.010,GRN2);for(let i=0;i<4;i++)K.heads(b.at(HX+.032,yy,DZ+s*(DW/2-.14-i*.24),0,PI/2,0),[[0,0,0]]),b.pop();b.post(HX,yy-.15,DZ+s*DW/2,.050,.30,STEEL,12,.006)}
  b.bar([HX+.035,.40,mid+s*.02],[HX+.035,3.4,mid+s*.02],.020,STEEL,7);for(const yy of[.7,1.9,3.2])b.box(HX+.02,yy,mid+s*.02,.06,.07,.12,.008,DARK);b.bar([HX+.07,1.45,mid+s*.02],[HX+.07,1.45,mid+s*.30],.016,STEEL,6);
  for(const yy of[1.3,3.3,4.9])b.box(x-LT/2-.006,yy,z,.02,.10,w-.3,.005,shade(GRN,.8));b.box(x,y0-.012,z,.05,.05,w,.006,RUB);
  return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['hall',hall],['roof',roof],['annex',annex],['inside',inside],['fronts',fronts],['yard',yard]])root.add(mk(shape(f),n));
  // glass of the high windows and the roof: it casts no shadow, so the low sun reaches the floor
  const glass=mk(shape(b=>{for(const f of['right','left'])for(const x of WX)onWall(b,f,x,(WY[0]+WY[1])/2,f==='right'?Z1-.04:Z0+.04,b=>K.pane(b,WW,WY[1]-WY[0]));for(const z of[Z0+4.3,Z0+7.7])onWall(b,'back',X0+.04,4.7,z,b=>K.pane(b,2.2,3.4));for(let i=1;i<=N;i++)onWall(b,'front',XB[i],(VA+.39+PK-.06)/2,ZC,b=>K.pane(b,Z1-Z0-.86,PK-VA-.45))}),'window_glass');glass.castShadow=false;root.add(glass);
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('track_stack',shape(b=>K.trackStack(b,11,6,{w:.58,p:.15,seed:9})),[[-1.0,S,6.75,.04],[-1.05,S,7.9,-.03],[4.1,S,-7.25,.05]]);
  copies('tank_diesel',shape(diesel),[[2.3,S,6.85,.1],[1.9,S+.012,2.9,.0]]);
  copies('fence_panel',shape(b=>K.fencePanel(b)),[[5.0,S,-9.3],[8.02,S,-9.3]]);
  copies('tank_tooth',shape(b=>K.tooth(b)),[[10.2,S-.02,-7.6,.1],[10.15,S-.02,-6.1,-.1],[10.2,S-.02,4.6,.05]]);
  copies('floodlight',shape(b=>K.floodlight(b,5.4,GRN2)),[[9.6,S,-8.7,PI-.7],[4.6,S,8.9,-.9]]);
  // main door
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left';return{node:K.hinged(root,mk(leaf(s),''),name,[HX,0,DZ+s*DW/2]),name,axis:[0,1,0],limits:s>0?[-96,0]:[0,96],moves:{doors:[[0,0],[1,-96*s]]}}});
  // extractor fans in the front wall. Both blades are one shape, drawn about the first fan
  const[fy,fz]=FANS[0],blades=shape(b=>{b.at(X1+.165,fy,fz);b.cyl(-.05,.05,.09,DARK,14,.01);for(let i=0;i<5;i++)b.at(0,0,0,i/5*2*PI,0,0).at(0,.26,0,0,.55,0).box(0,0,0,.02,.36,.20,.006,shade(STEEL,.9)).pop().pop();b.pop()});
  const radars=FANS.map(([y,z],i)=>{const n=new THREE.Group(),m=mk(blades,`fan_${i+1}_mesh`);n.name=`fan_${i+1}`;n.position.set(X1+.165,y,z);m.position.set(-X1-.165,-fy,-fz);n.add(m);root.add(n);return{node:n,name:n.name,axis:'x',speed:[3.1,2.7][i]}});
  // markings
  const ink='#c9c4b2',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(t,w,h,x,y,z,r,seed)=>{const d=decal(text(t),w,h,512,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put('ЦЕХ 1',2.0,.62,X1+.1415,7.16,DZ,PI/2,3);put('5,6 м',.80,.36,X1+.1715,4.05,3.80,PI/2,7);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(11.9,0,DZ);root.add(spawn);
  return{root,sheets:surfacesReady(),bed:[MORTAR,shade(BRICK[1],.98)],spawn,moving,radars}}
// broken, burnt out and half built: loaded only when somebody asks for them
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
