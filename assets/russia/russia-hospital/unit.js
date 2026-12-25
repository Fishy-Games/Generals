// Russian Field Hospital: heals soldiers and refills squads that lost men. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at army aid stations: a low brick house on a concrete base with a pitched
// metal roof, a cast entrance porch, a USB-56 medical tent on a timber floor with its stove pipes, and a drive-through ambulance canopy.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS,CLAY} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'russia-hospital',name:'Field Hospital',faction:'russia',kind:'building',
  size:{hull:20.6,width:18.6},  // our own design size: the concrete slab
  contact:[10.3,9.3],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:26,look:2.9,soft:2.2},
  sources:['https://meganorm.ru/mega_doc/norm/instrukciya/2/rukovodstvo_po_ekspluatatsii_i_khraneniyu_palatok_v.html','https://unicat.msf.org/cat/product/12947','https://unicat.msf.org/cat/product/12988'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'An original design, not a real hospital. The tent (USB-56, 9.76 x 6.26 m, walls 1.75 m, ridge 3.55 m), the beds (2.00 x 0.75 m) and the stretchers follow published sizes. Everything else is our own estimate',
    'Only the ward behind the double doors has an inside. The tent and the other rooms are closed',
    'The other doors and the tent flaps do not move',
    'No patients or staff are shown, and there is no ambulance under the canopy yet',
    'Lamps are pale surfaces. They do not give off light, and the stove pipes do not smoke',
    'The flag and the tent do not move in the wind',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK,LAMP,CLEAN,SHEET}=K,{PI,sin,cos,min,max,abs,atan2,hypot}=Math;
const MORTAR=shade(CONCRETE_DARK,1.04),BRICK=on(mix(mix(RED,CANV,.52),GRN,.22,{r:.96,p:.25,m:0}),CLAY),CAST=on(mix(GRN,CONCRETE,.45,{r:.94,p:.4}),CAST_SHEET),ROOF=mix(GRN,OLV,.25,{r:.80,p:.5}),TENT=on(mix(OLV,GRN,.35,{r:.96,p:.15}),CANVAS),HEM=shade(TENT,.72),WOOD=shade(CANV,.72),WOOD2=shade(CANV,.52);

// ---------- the main sizes
const S=.16,CLEAR=3;                                       // top of the slab
const X0=-8.4,X1=1.2,Z0=-8.5,Z1=2.4,WH=3.16;       // brick house: back, front, left, right, top of the wall
const RX=(X0+X1)/2,RY=5.45,EV=.42;                 // roof ridge and eaves
const DZ=-1.6,DW=2.4,DH=2.28,PX=3.3,PH=2.98;       // porch: middle, doorway, front face, height of its walls
const WARD=[-7.6,-5.0,1.8,2.98];                   // ward: back wall, left wall, right wall, ceiling
const BX0=X1+.1,BX1=8.5,BZ0=-9.0,BZ1=-5.15;        // ambulance canopy
const TX0=-5.0,TL=9.76,TZ=5.93,TW=6.26/2,TB=S+.30,TWALL=1.75,TR=3.55; // tent
const slopeY=x=>RY-(RY-WH)*abs(x-RX)/(X1-RX);

function slab(b){
  b.prism([[-10.3,-.7],[10.3,-.7],[10.3,.02],[9.7,S],[-10.3,S]],-9.3,9.3,.03,CONCRETE);
  // precast plates in front, each with its lifting loops
  for(let i=0;i<2;i++)for(let j=0;j<6;j++){const x=6.62+i*2.03,z=-7.7+j*3.08;if(j===5&&i===0)continue;b.box(x,S+.010,z,2.0,.03,3.05,.012,shade(CONCRETE,.90+((i*3+j*5)%7)*.03));for(const s of[-1,1])b.box(x+s*.7,S+.026,z+s*1.2,.16,.006,.09,.002,DARK)}
  for(const z of[BZ0+.24,BZ1-.24])for(let i=0;i<6;i++)b.box(1.9+i*1.2,S+.027,z,.75,.006,.11,.002,shade(WHT,.55,{r:.95}));
  for(const z of[-8.1,-6.05])b.box(2.15,S+.09,z,.26,.18,1.1,.04,CONCRETE_DARK);
}

function house(b){
  const PL=.62,W={mat:BRICK},win=(u,w=1.15)=>[u-w/2,u+w/2,1.35,2.45];
  // concrete base, brick above, cast frame at the corners and under the eaves
  const wall=(face,x,z,L,holes,seed)=>onWall(b,face,x,0,z,b=>{const low=holes.filter(h=>h[2]<.5),us=[0,...low.flatMap(h=>[h[0],h[1]]),L];for(let i=0;i<us.length;i+=2)b.box((us[i]+us[i+1])/2,(S+PL)/2-.01,-.14,us[i+1]-us[i],PL-S+.02,.44,.02,CAST);
    K.hospitalBrick(b,L,PL,WH-.20,{...W,seed,holes,mortar:MORTAR});b.box(L/2,WH-.09,-.16,L,.22,.44,.015,CAST);
    for(const h of holes){const m=(h[0]+h[1])/2,w=h[1]-h[0];b.box(m,h[3]+.10,-.10,w+.40,.20,.27,.012,CAST);if(h[2]>.5){b.box(m,h[2]-.04,-.06,w+.24,.08,.36,.012,CAST);b.at(m,(h[2]+h[3])/2,-.10);K.windowUnit(b,GRN,shade(CLEAN,.85),{w:w-.10,h:h[3]-h[2]-.10,n:3,shutter:false});b.box(0,.16,.03,w-.12,.05,.07,.008,shade(CLEAN,.85));for(let i=0;i<7;i++)b.bar([-w/2+.12+i*(w-.24)/6,-(h[3]-h[2])/2+.03,.12],[-w/2+.12+i*(w-.24)/6,(h[3]-h[2])/2-.03,.12],.009,DARK,5);b.pop();
        for(const s of[-1,1]){b.box(m+s*(w/2+.32),(h[2]+h[3])/2,.045,.56,h[3]-h[2]+.04,.045,.010,GRN);for(const y of[-.34,.34])b.box(m+s*(w/2+.32),(h[2]+h[3])/2+y,.074,.50,.09,.02,.006,GRN2)}}}});
  const F=Z1-Z0,D=X1-X0;
  wall('front',X1,Z1,F,[win(1.02),[Z1-DZ-1.35,Z1-DZ+1.35,S-.02,2.6],[8.45,10.05,S-.02,2.40]],3);
  wall('right',X0,Z1,D,[],5);wall('left',X1,Z0,D,[win(1.7),win(4.2),win(7.4)],7);wall('back',X0,Z0,F,[win(2.0),win(8.6),[4.8,5.75,S-.02,2.26]],9);
  for(const x of[X0,X1])for(const z of[Z0,Z1])b.box(x+(x>RX?-.10:.10),(S+WH)/2,z+(z>0?-.10:.10),.34,WH-S,.34,.025,CAST);
  // back door, bay doors under the canopy
  onWall(b,'back',X0+.10,S,Z0+5.275,b=>K.door(b,GRN,GRN2,{w:.92,h:2.06}));onWall(b,'front',X1-.06,S,Z1-9.25,b=>{for(const s of[-1,1]){b.box(s*.39,1.10,0,.77,2.18,.07,.012,GRN);b.box(s*.39,1.56,.04,.40,.50,.014,.005,GLASS);b.box(s*.39,.34,.04,.66,.40,.014,.005,STEEL);b.box(s*.10,1.05,.06,.03,.36,.04,.006,STEEL)}K.frame(b,-.79,.79,0,2.2,GRN2,{sill:false,d:.12,w:.06})});
  // roof: rafters' ends, boarded gables, ribbed metal sheets, ridge cap, gutters
  const ex=X1+EV,ey=slopeY(ex),ang=atan2(RY-WH,X1-RX),L=hypot(ex-RX,RY-ey);
  for(const s of[-1,1]){const at=(d,o,z)=>[RX+s*(cos(ang)*d+sin(ang)*o),RY-sin(ang)*d+cos(ang)*o,z],a=Z0-EV,c=Z1+.16;
    b.loft([at(0,.02,a),at(L,.02,a),at(L,.10,a),at(0,.10,a)],[at(0,.02,c),at(L,.02,c),at(L,.10,c),at(0,.10,c)],.012,ROOF);
    const n=Math.round((c-a)/.46);for(let i=0;i<=n;i++){const z=a+.03+i*(c-a-.06)/n;b.loft([at(.05,.095,z-.022),at(L-.01,.095,z-.022),at(L-.01,.095,z+.022),at(.05,.095,z+.022)],[at(.05,.145,z-.014),at(L-.01,.145,z-.014),at(L-.01,.145,z+.014),at(.05,.145,z+.014)],.006,shade(ROOF,.92))}
    for(const d of[1.7,3.6])b.loft([at(d,.10,a),at(d+.03,.10,a),at(d+.03,.108,a),at(d,.108,a)],[at(d,.10,c),at(d+.03,.10,c),at(d+.03,.108,c),at(d,.108,c)],.002,shade(ROOF,.7));
    for(let i=0;i<10;i++){const z=a+.35+i*(c-a-.7)/9;b.loft([at(L-.55,-.12,z-.04),at(L-.04,-.12,z-.04),at(L-.04,.02,z-.04),at(L-.55,.02,z-.04)],[at(L-.55,-.12,z+.04),at(L-.04,-.12,z+.04),at(L-.04,.02,z+.04),at(L-.55,.02,z+.04)],.008,WOOD2)}
    // gutter and down pipes. The front gutter stops at the porch and the canopy
    const g=at(L+.06,.0,0);for(const[p,q]of s>0?[[a+.02,-3.5],[.35,c-.02]]:[[a+.02,c-.02]])b.bar([g[0],g[1],p],[g[0],g[1],q],.065,GRN2,9);const zd=s>0?Z1-.12:Z0+.3;K.line(b,[[g[0],g[1]-.03,zd],[g[0]-s*.10,g[1]-.22,zd],[(s>0?X1:X0)+s*.10,WH-.35,zd],[(s>0?X1:X0)+s*.10,S+.25,zd],[(s>0?X1:X0)+s*.25,S+.10,zd]],.045,GRN2,8)}
  b.box(RX,RY+.12,(Z0-EV+Z1+.16)/2,.34,.07,Z1-Z0+EV+.18,.02,GRN2);
  for(const[z,s]of[[Z0+.02,-1],[Z1-.02,1]]){const n=26;for(let i=0;i<n;i++){const x=X0+(i+.5)*D/n,h=slopeY(x)-WH;if(h>.12)b.box(x,WH+h/2-.02,z,D/n-.012,h+.05,.06,.006,shade(GRN,.88+((i*5)%4)*.06))}onWall(b,s<0?'left':'right',RX,WH+1.05,z+s*.03,b=>K.louvre(b,.9,.55,DARK,GRN2));
    // barge boards
    for(const q of[-1,1]){const e=s<0?Z0-EV:Z1+.16;K.beam(b,[RX,RY+.03,e],[RX+q*(ex-RX),ey+.03,e],.20,.05,GRN2,[0,0,1],.008)}}
  // two brick chimneys with caps
  for(const[x,z]of[[-5.9,-1.0],[-5.2,-6.6]]){const y0=slopeY(x)-.1,y1=RY+.95;b.at(x,0,z);for(const f of['front','right','back','left']){b.at(0,0,0,0,K.FACE[f],0);b.at(-.30,0,.30);K.hospitalBrick(b,.60,y0,y1,{mat:BRICK,mortar:MORTAR,seed:z*7+K.FACE[f]*3|0,t:.02});b.pop().pop()}b.box(0,y1+.05,0,.76,.12,.76,.02,CAST);b.box(0,y1+.12,0,.40,.06,.40,.01,HOLE);for(const s of[-1,1])for(const q of[-1,1])b.bar([s*.27,y1+.1,q*.27],[s*.27,y1+.36,q*.27],.012,STEEL,5);b.loft([[-.42,y1+.36,-.42],[.42,y1+.36,-.42],[.42,y1+.36,.42],[-.42,y1+.36,.42]],[[-.05,y1+.54,-.05],[.05,y1+.54,-.05],[.05,y1+.54,.05],[-.05,y1+.54,.05]],.01,GRN2);b.box(0,y0+.12,0,.80,.10,.80,.012,GRN2);b.pop()}
  // meter box, cable from the pole, lamps
  onWall(b,'back',X0-.02,0,-2.0,b=>{b.box(0,1.6,.10,.6,.8,.18,.016,GRN2);b.box(0,1.6,.195,.48,.66,.012,.006,GRN);K.line(b,[[0,2.0,.08],[0,WH-.1,.08]],.022,STEEL)});for(const z of[-6.0,-8.35])onWall(b,'front',X1+.02,2.72,z,b=>K.bulkhead(b));onWall(b,'left',-4.6,2.75,Z0-.01,b=>K.bulkhead(b));
}

function porch(b){
  const xm=(X1+PX)/2,d=PX-X1,W=1.95; // thick cast walls, small pitched roof with the ridge running forward
  for(const s of[-1,1]){b.box(xm,(S+PH)/2,DZ+s*(DW/2+.28),d,PH-S,.56,.035,CAST);b.prism([[PX-.04,S-.02],[PX+.42,S-.02],[PX-.02,1.9]],DZ+s*1.62-.14,DZ+s*1.62+.14,.02,CAST);for(let i=0;i<4;i++)b.box(PX+.004,S+.34+i*.40,DZ+s*(DW/2+.12),.02,.20,.16,.003,i%2?DARK:shade(WHT,.8))}
  b.box(xm,S+DH+(PH-S-DH)/2,DZ,d,PH-S-DH,DW+.02,.02,CAST);b.box(PX+.03,S+DH/2,DZ-DW/2-.03,.08,DH,.10,.010,GRN2);b.box(PX+.03,S+DH/2,DZ+DW/2+.03,.08,DH,.10,.010,GRN2);b.box(PX+.03,S+DH+.04,DZ,.08,.10,DW+.16,.010,GRN2);
  const top=4.05,z=W+.18,y=PH-.06;b.prism([[X1-1.2,PH-.02],[PX,PH-.02],[PX,PH+.02],[X1-1.2,PH+.02]],DZ-1.76,DZ+1.76,.01,CAST);
  // gable wall that carries the sign, then the two roof plates
  b.at(0,0,DZ);b.loft([[PX-.24,PH,-1.74],[PX-.24,PH,1.74],[PX-.24,top-.04,0]],[[PX,PH,-1.74],[PX,PH,1.74],[PX,top-.04,0]],.015,CAST);
  for(const s of[-1,1]){const xb=X1-1.55,xf=PX+.34;b.loft([[xb,y,s*z],[xf,y,s*z],[xf,top,0],[xb,top,0]],[[xb,y+.09,s*z],[xf,y+.09,s*z],[xf,top+.09,0],[xb,top+.09,0]],.012,ROOF);for(let i=0;i<7;i++){const x=xb+.05+i*(xf-xb-.1)/6;K.beam(b,[x,y+.11,s*z],[x,top+.11,0],.035,.05,shade(ROOF,.92),[0,1,0],.006)}K.beam(b,[xf,y+.03,s*z],[xf,top+.03,0],.16,.05,GRN2,[1,0,0],.008)}
  b.box((X1+PX)/2-.6,top+.11,0,PX-X1+1.9,.06,.26,.016,GRN2);b.pop();
  b.box(PX+.025,2.73,DZ,.05,.36,1.9,.010,GRN2);
  // sign plate on the gable, lamps, threshold, step ramp, hand rails
  b.box(PX+.03,3.42,DZ,.06,1.0,1.0,.012,GRN2);for(const s of[-1,1])onWall(b,'front',PX+.0,S+2.36,DZ+s*1.50,b=>{b.at(0,0,0,0,0,0,.85);K.bulkhead(b);b.pop()});b.box(xm,S+.014,DZ,d,.05,DW,.006,CONCRETE_DARK);
  b.prism([[PX,S-.01],[PX+1.1,S-.01],[PX,S+.045]],DZ-1.3,DZ+1.3,.004,shade(CONCRETE,.8));for(const s of[-1,1])b.tube([[PX+.35,S+.02,DZ+s*1.62],[PX+.35,S+.95,DZ+s*1.62],[PX+1.35,S+.95,DZ+s*1.62],[PX+1.35,S+.02,DZ+s*1.62]],.022,GRN2,7);
}

// the ward: green to shoulder height, limewash above, darker further in where little daylight reaches
function ward(b){
  const[x0,z0,z1,h]=WARD,x1=X1-.38,n=7,step=(x1-x0)/n,D=(m,q=.6)=>shade(m,q);
  for(let i=0;i<n;i++){const x=x0+(i+.5)*step,q=.56+.06*i;b.box(x,S+.006,(z0+z1)/2,step-.002,.018,z1-z0,.001,shade(CONCRETE_DARK,q*.7));for(let j=0;j<11;j++)for(let k=0;k<2;k++)b.box(x-step/4+k*step/2,S+.016,z0+(j+.5)*(z1-z0)/11,step/2-.012,.006,(z1-z0)/11-.012,.001,(i*2+k+j)%2?shade(CLEAN,q*.80):shade(mix(CLEAN,GRN,.55),q*.80));
    b.box(x,h+.02,(z0+z1)/2,step,.05,z1-z0,.002,shade(SHEET,q*.75));for(const[z,s]of[[z0,1],[z1,-1]]){b.box(x,(S+1.45)/2,z,step,1.45-S,.06,.001,shade(mix(GRN,CLEAN,.30),q*1.15));b.box(x,(1.45+h)/2,z,step,h-1.45,.06,.001,shade(SHEET,q));b.box(x,1.46,z+s*.035,step,.04,.02,.002,shade(OLV,q))}if(i%2)b.box(x,h-.09,(z0+z1)/2,.18,.18,z1-z0,.01,shade(SHEET,q*.68))}
  for(const[x,s,q]of[[x0,1,.45],[x1,-1,.8]]){const open=s<0;for(const[a,c]of open?[[z0,DZ-1.2],[DZ+1.2,z1]]:[[z0,z1]]){b.box(x,(S+1.45)/2,(a+c)/2,.06,1.45-S,c-a,.001,shade(mix(GRN,CLEAN,.30),q));b.box(x,(1.45+h)/2,(a+c)/2,.06,h-1.45,c-a,.001,shade(SHEET,q))}if(open)b.box(x,(S+DH+h)/2,DZ,.06,h-S-DH,2.5,.001,shade(SHEET,q))}
  // white doors at the back with a lit sign, tall cabinets each side
  onWall(b,'front',x0+.03,S,DZ,b=>{K.frame(b,-.85,.85,0,2.1,D(GRN2),{sill:false});for(const s of[-1,1]){b.box(s*.42,1.05,.02,.82,2.08,.05,.012,D(CLEAN,.6));b.box(s*.42,1.52,.05,.46,.6,.012,.004,shade(LAMP,.8));b.box(s*.42,.45,.05,.56,.55,.012,.006,D(CLEAN,.52))}b.box(0,2.38,.05,.8,.24,.10,.012,LAMP)});
  for(const z of[z0+.62,z1-.62]){b.at(x0+.30,S+.02,z);b.box(0,.95,0,.46,1.9,.95,.014,D(CLEAN,.62));for(const s of[-1,1]){b.box(.235,1.30,s*.23,.012,1.0,.40,.004,shade(GLASS,2));b.box(.238,.42,s*.23,.014,.66,.42,.006,D(CLEAN,.54))}for(let j=0;j<3;j++)for(let i=0;i<5;i++)b.box(.246,.94+j*.32,-.32+i*.16,.008,.10+((i*3+j*5)%4)*.035,.08,.003,[SHEET,shade(MAT.brass,1.2),CLEAN,shade(OLV,1.5)][(i+j)%4]);b.pop()}
  // lamps on rods, stove with its pipe, screens, examination lamps, trolley, wash basin
  for(const x of[-6,-3.4,-.8]){b.bar([x,h,DZ],[x,h-.28,DZ],.010,DARK,5);b.at(x,h-.28,DZ,0,0,PI/2).lathe([[.02,0],[.02,.06],[-.10,.24],[-.12,.24],[-.11,0]],20,D(GRN2,1.1),[,,,LAMP]).pop()}
  b.at(-.35,S+.02,z1-.55);b.box(0,.02,0,.8,.03,.8,.006,STEEL);b.post(0,.12,0,.26,.95,DARK,22,.03);for(const y of[.35,.75])b.post(0,y,0,.275,.04,shade(STEEL,.8),22,.01);b.box(-.0,.42,-.255,.24,.22,.05,.01,STEEL);for(let i=0;i<3;i++){const a=i*2.1;b.bar([cos(a)*.2,0,sin(a)*.2],[cos(a)*.2,.14,sin(a)*.2],.02,DARK,5)}K.line(b,[[0,1.05,0],[0,2.2,0],[0,2.5,.25],[0,2.5,.62]],.07,shade(DARK,1.3),12);b.pop();
  for(const[x,s]of[[-4.55,1],[-2.3,1],[-4.55,-1],[-.05,-1]]){b.at(x,S+.02,DZ+s*2.0,0,PI/2,0);K.wardScreen(b,3,mix(shade(SHEET,.62),shade(OLV,1.6),.25),{w:.62,h:1.7});b.pop()}
  for(const[x,s]of[[-3.75,1],[-1.45,-1]]){b.at(x,S+.02,DZ+s*2.6);b.post(0,0,0,.18,.04,D(CLEAN,.8),16,.01);b.post(0,.03,0,.014,1.75,CLEAN,8,.002);b.bar([0,1.76,0],[-.4,1.96,-s*.3],.012,CLEAN,6);b.at(-.43,1.91,-s*.32,.25*s,0,PI/2).lathe([[.06,0],[.06,.05],[0,.15],[-.012,.15],[-.004,0]],18,D(CLEAN,.8),[,,,LAMP]).pop();b.pop()}
  b.at(-2.6,S+.02,DZ-.55);for(const u of[-1,1])for(const v of[-1,1])b.bar([u*.32,.03,v*.2],[u*.32,.9,v*.2],.012,STEEL,6);for(const y of[.28,.86])b.box(0,y,0,.70,.025,.46,.006,STEEL);b.box(-.1,.90,0,.34,.05,.26,.01,shade(STEEL,1.7));for(let i=0;i<3;i++)b.post(.14+i*.08,.875,-.1,.028,.13,i%2?shade(MAT.brass,1.1):CLEAN,9,.004);b.pop();
}
// short passage between the porch and the ward
function passage(b){const x0=X1-.40,x1=PX-.02,xm=(x0+x1)/2,L=x1-x0;for(const s of[-1,1]){b.box(xm,(S+1.45)/2,DZ+s*(DW/2-.004),L,1.45-S,.03,.002,shade(mix(GRN,CLEAN,.30),.85));b.box(xm,(1.45+S+DH)/2,DZ+s*(DW/2-.004),L,S+DH-1.45,.03,.002,shade(SHEET,.8))}b.box(xm,S+DH-.01,DZ,L,.03,DW,.002,shade(SHEET,.6));b.box(xm+.5,S+.046,DZ,.9,.02,1.5,.006,shade(RUB,1.5))}

// canopy for an ambulance: precast posts, steel beams, hospitalSheet roof that falls to the outside
function canopy(b){
  const xs=[BX0+.45,(BX0+BX1)/2+.1,BX1-.35],hi=3.98,lo=3.56,y=z=>lo+(hi-lo)*(z-BZ0)/(BZ1-BZ0),zp=[BZ0+.03,BZ1-.03];
  for(const x of xs){for(const z of zp){b.box(x,(S+y(z))/2-.09,z,.17,y(z)-S-.18,.17,.022,CAST);b.box(x,S+.10,z,.30,.24,.24,.03,CONCRETE_DARK);for(let i=0;i<4;i++)b.box(x,S+.42+i*.22,z,.176,.11,.176,.006,i%2?DARK:shade(WHT,.8))}
    K.beam(b,[x,y(BZ0)-.10,BZ0-.2],[x,y(BZ1)-.10,BZ1+.2],.16,.09,GRN2,[1,0,0],.010);for(const[z,s]of[[zp[0],1],[zp[1],-1]])b.bar([x,y(z)-.62,z],[x,y(z+s*.5)-.16,z+s*.5],.025,GRN2,6)}
  for(const z of[BZ0-.05,(BZ0+BZ1)/2,BZ1+.05])b.box((BX0+BX1)/2,y(z)-.005,z,BX1-BX0,.07,.08,.008,GRN2);
  K.hospitalSheet(b,[BX0-.05,y(BZ1+.18)+.055,BZ1+.18],[BX0-.05,y(BZ0-.22)+.055,BZ0-.22],[BX1+.1,y(BZ0-.22)+.055,BZ0-.22],[BX1+.1,y(BZ1+.18)+.055,BZ1+.18],ROOF,{under:shade(ROOF,.65)});
  // front beam with the height painted on it, lamps, bench, oxygen bottles
  b.box(BX1+.05,(hi+lo)/2-.10,(BZ0+BZ1)/2,.06,.34,BZ1-BZ0+.3,.012,GRN2);for(let i=0;i<8;i++)b.box(BX1+.085,(hi+lo)/2-.17,(BZ0+BZ1)/2-1.55+i*.44,.012,.15,.24,.003,i%2?DARK:shade(WHT,.75));
  for(const x of[3.0,6.2]){b.at(x,y(-7)-.02,-7.0);K.striplight(b,1.3);b.pop()}
  b.at(1.62,S,-5.55);b.box(0,.05,0,.42,.06,.80,.008,DARK);for(let i=0;i<3;i++){b.post(0,.08,-.25+i*.25,.10,1.15,i===1?shade(WHT,.6):shade(GRN,1.5),16,.04);b.post(0,1.22,-.25+i*.25,.035,.13,STEEL,8,.01)}for(const y of[.5,1.0])b.box(.13,y,0,.02,.04,.82,.004,STEEL);b.pop();
}

// medical tent: roof f(u along, v from the eave to the ridge) for each side, with the cloth sagging between its poles
const OVER=.20,TY=TB+TWALL,TT=TB+TR,sag=u=>abs(sin(u*5*PI));
export const tentRoof=(s,o=0)=>(u,v)=>{const w=TW+OVER,z=w*(1-v),y=TT-(TT-TY)*z/TW,k=.055*sag(u)*(.5+.5*sin(PI*v))+.05*sin(PI*v);return[TX0-.12+u*(TL+.24),y-k+o*.87,TZ+s*(z-k*.3+o*.5)]};
function tent(b){
  // timber floor on bearers
  for(let i=0;i<5;i++)b.box(TX0+TL/2,S+.10,TZ-2.8+i*1.4,TL+.5,.20,.16,.012,WOOD2);const n=46;for(let i=0;i<n;i++)b.box(TX0-.20+(i+.5)*(TL+.40)/n,TB-.05,TZ,(TL+.40)/n-.012,.09,TW*2+.18,.006,shade(WOOD,.84+((i*7)%5)*.07));
  for(const s of[-1,1]){K.surface(b,(u,v)=>tentRoof(s)(s>0?u:1-u,v),50,8,TENT);K.surface(b,(u,v)=>tentRoof(s,-.02)(s>0?1-u:u,v*.25),25,2,HEM);
    // hanging edge, walls with folds, windows with rolled covers
    K.surface(b,(u,v)=>{const p=tentRoof(s)(s>0?1-u:u,0);return[p[0],p[1]-v*(.17+.03*abs(sin(u*20*PI))),p[2]+s*.006]},60,1,HEM,true);
    K.surface(b,(u,v)=>{const q=s>0?u:1-u;return[TX0+q*TL,TB+v*(TWALL+.05),TZ+s*(TW+.022*sin(q*TL*6.3)*(1-v*.6)-.05*v+.04)]},90,3,TENT);b.box(TX0+TL/2,TB+.05,TZ+s*(TW+.05),TL,.12,.07,.02,HEM);
    if(s>0)for(let i=0;i<4;i++){const x=TX0+1.35+i*2.35,z=TZ+TW+.045;b.box(x,TB+1.02,z,.78,.62,.03,.008,HEM);b.box(x,TB+1.02,z+.014,.62,.46,.012,.003,GLASS);b.box(x,TB+1.02,z+.022,.03,.46,.010,.002,shade(CLEAN,.8));b.box(x,TB+1.02,z+.022,.62,.03,.010,.002,shade(CLEAN,.8));b.at(x-.42,TB+1.42,z+.04).cyl(0,.84,.05,TENT,10,.01).pop();for(const q of[-.25,.25])b.box(x+q,TB+1.42,z+.04,.03,.12,.12,.01,STRAP)}
    // ropes, pegs and the wall poles they pull on
    for(let i=0;i<=5;i++){const p=tentRoof(s)(i/5,.02),x=max(TX0+.02,min(TX0+TL-.02,p[0]));if(s>0){b.bar([x,p[1]-.02,p[2]],[x,S+.05,9.14],.009,shade(CANV,.9),4);b.bar([x,S-.01,9.12],[x,S+.16,9.16],.016,STEEL,6);b.box(x,p[1]-.72,p[2]+.055,.03,.09,.02,.005,WOOD)}b.post(x,TB,TZ+s*(TW+.015),.035,TWALL,WOOD,8,.004)}}
  b.tube([...Array(41).keys()].map(i=>{const p=tentRoof(1)(i/40,1);return[p[0],p[1]+.012,p[2]]}),.032,HEM,6,60);
  // ends: cloth, a laced door in front with its cover rolled up, a pole at the ridge
  const top=q=>TWALL+(TR-TWALL)*(1-min(1,abs(q)/TW))+.02;for(const x of[TX0,TX0+TL]){b.at(0,TB,TZ);K.tentEnd(b,x,top,TW*2,TENT,[],.4);b.pop();for(const q of[-1.5,0,1.5]){const o=x>0?.03:-.03;b.box(x+o,TB+top(q)/2,TZ+q,.05,top(q)-.1,.07,.010,HEM)}}
  b.at(TX0+TL+.03,TB,TZ);for(const s of[-1,1]){b.box(.015,1.02,s*.75,.03,1.96,1.36,.012,shade(TENT,1.10));b.box(.04,1.42,s*.75,.02,.50,.62,.006,HEM);b.box(.055,1.42,s*.75,.012,.38,.50,.003,GLASS)}for(let i=0;i<9;i++)b.bar([.045,.2+i*.2,-.09],[.045,.3+i*.2,.09],.007,shade(CANV,.9),4);b.at(.12,2.14,-1.45,0,-PI/2,0).cyl(0,2.9,.075,TENT,12,.01).pop();for(const q of[-1.1,0,1.1])b.box(.12,2.14,q,.17,.17,.04,.01,STRAP);b.pop();
  // timber steps, stove pipes through metal plates
  for(let i=0;i<2;i++)b.box(TX0+TL+.42+i*.30,S+.13-i*.055,TZ,.32,.22-i*.11,1.8,.012,shade(WOOD,1-i*.1));
  for(const[u,s]of[[.22,1],[.72,-1]]){const p=tentRoof(s,.03)(u,.62),a=atan2(TT-TY,TW)*s;b.at(p[0],p[1],p[2],a,0,0).box(0,0,0,.52,.03,.52,.01,STEEL).pop();b.post(p[0],p[1]-.05,p[2],.075,1.65,shade(DARK,1.25),16,.006);for(const y of[.45,1.0])b.post(p[0],p[1]+y,p[2],.085,.04,STEEL,16,.006);b.at(p[0],p[1]+1.60,p[2]);for(let i=0;i<3;i++){const c=i*2.1;b.bar([cos(c)*.07,-.04,sin(c)*.07],[cos(c)*.10,.12,sin(c)*.10],.008,STEEL,4)}b.at(0,.10,0,0,0,PI/2).lathe([[0,0],[0,.17],[.015,.17],[.12,.02],[.12,0]],18,shade(DARK,1.3)).pop();b.pop();for(let i=0;i<3;i++){const c=i*2.1+.5;b.bar([p[0],p[1]+1.05,p[2]],[p[0]+cos(c)*.75,tentRoof(s)(u+cos(c)*.077,1-(abs(p[2]-TZ+sin(c)*.75))/(TW+OVER))[1]+.02,p[2]+sin(c)*.75],.005,STEEL,4)}}
}

function yard(b){
  // water cart: a drum on two wheels with taps
  b.at(7.9,S+.02,3.35,0,-PI/2,0);b.at(0,1.18,0).lathe([[-1.05,0],[-1.05,.42],[-.98,.56],[-.94,.58],[-.5,.58],[-.49,.60],[-.44,.60],[-.43,.58],[.43,.58],[.44,.60],[.49,.60],[.5,.58],[.94,.58],[.98,.56],[1.05,.42],[1.05,0]],30,GRN).pop();b.post(0,1.74,0,.22,.10,GRN2,20,.02);
  for(const s of[-1,1]){b.box(0,.60,s*.42,2.4,.10,.09,.012,GRN2);b.at(0,.42,s*.78,0,PI/2,0);K.tyre(b,.42,.22);b.pop()}b.bar([0,.42,-.8],[0,.42,.8],.04,DARK,8);b.bar([1.1,.60,-.4],[2.05,.52,0],.035,GRN2,7);b.bar([1.1,.60,.4],[2.05,.52,0],.035,GRN2,7);K.torus(b,2.12,.52,0,.07,.02,STEEL,PI/2,0,0,14);b.post(1.85,0,0,.03,.52,STEEL,8);b.post(1.85,0,0,.09,.02,DARK,12);b.post(-1.0,0,0,.03,.62,STEEL,8);for(let i=0;i<3;i++){b.bar([-1.02,.80,-.2+i*.2],[-1.16,.80,-.2+i*.2],.014,MAT.brass,6);b.bar([-1.16,.80,-.2+i*.2],[-1.16,.72,-.2+i*.2],.012,MAT.brass,6)}b.pop();
  // firewood stacked for the stoves, a chopping block
  b.at(5.95,S,8.55);for(let r=0;r<5;r++)for(let i=0;i<11-(r>3?3:0);i++){const x=-.80+i*.16+(r%2)*.08;b.at(x,.09+r*.145,-.30+((i*3+r)%3)*.02,0,PI/2,0).cyl(-.62,0,.074+((i+r)%3)*.006,shade(WOOD2,.8+((i*5+r*3)%5)*.1),8,.006).pop();b.at(x,.09+r*.145,-.30+((i*3+r)%3)*.02+.001,0,PI/2,0).cyl(-.63,-.60,.060,shade(CANV,1.2),8,.002).pop()}for(const s of[-1,1])b.box(s*.98,.45,.0,.07,.95,.07,.008,WOOD2);b.pop();
  // rack of folded stretchers beside the porch
  b.at(2.05,S,1.35);for(const s of[-1,1])for(const z of[-.30,.30])b.box(s*.62,.80,z,.06,1.6,.06,.008,GRN2);for(const y of[.22,.62,1.02,1.42]){for(const s of[-1,1])b.box(s*.62,y,0,.05,.05,.66,.006,GRN2);for(const z of[-.16,.10]){for(const q of[-.05,.05])b.bar([-.95,y+.06,z+q],[1.10,y+.06,z+q],.017,WOOD,7);b.bag(.08,y+.08,z,1.62,.10,.17,shade(CAN2,.9+z),y*9+z*5,10);for(const u of[-.5,.1,.65])b.box(u,y+.08,z,.04,.12,.19,.01,STRAP)}}b.box(0,1.68,0,1.7,.03,.85,.008,ROOF);b.pop();
  // stores and guard wall
  K.sandbags(b,[[9.15,4.9],[9.15,8.85],[7.2,8.85]],6,{y:S,seed:17,mat:on(shade(CAN2,1.15),CANVAS),seg:7});
  for(const[x,z,w,h,d,m,y,r]of[[8.45,8.05,1.0,.45,.6,OLV,0,.06],[8.45,8.05,.8,.38,.5,GRN2,.45,-.05],[8.4,5.9,.7,.5,1.0,OLV,0,.04],[-9.3,-8.1,.9,.6,1.0,OLV,0,.05],[5.35,2.55,.8,.42,.5,OLV,0,-.1]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  // behind: generator, fuel, coal box, cable
  b.at(-9.45,S,.6,0,-PI/2,0);K.generator(b,GRN,GRN2);b.pop();for(const z of[2.75,3.4])K.barrel(b,-9.5,S,z,GRN);b.at(-9.4,S,4.0);K.jerryCan(b,OLV);b.pop();b.tube([[-9.2,S+1,-.7],[-8.9,S+.4,-1.1],[-8.7,S+.9,-1.8],[-8.52,1.25,-2.0]],.028,RUB,6,14);
  b.box(-9.3,S+.40,-6.1,1.2,.80,1.8,.02,WOOD2);b.at(-9.3,S+.86,-6.1,0,0,.10).box(0,0,0,1.35,.05,1.95,.012,ROOF).pop();for(const z of[-.6,0,.6])b.box(-9.92,S+.4,-6.1+z,.05,.78,.08,.008,WOOD);
  // flag pole between the porch and the canopy
  b.post(8.7,S-.05,-4.5,.24,.32,CONCRETE,18,.03);b.post(8.7,S+.2,-4.5,.05,7.4,shade(WHT,.65,{r:.5}),14,.01);b.post(8.7,S+7.6,-4.5,.085,.12,MAT.brass,12,.05);
  b.at(8.65,S+6.0,-4.5,0,-.95,0);const F=[shade(RED,1.25,{r:.95}),K.FLAGBLUE,shade(WHT,.85,{r:.95})];K.flag(b,2.2,1.35,(u,v)=>F[Math.floor(v*3)],20,12);b.pop();
  // wash stand: a long trough with taps
  b.at(5.6,S,1.25);for(const x of[-.6,.6])b.box(x,.42,0,.08,.84,.5,.012,CAST);b.box(0,.88,0,1.5,.14,.52,.02,STEEL);b.box(0,.955,0,1.36,.012,.40,.003,shade(STEEL,.45));b.box(0,1.45,-.22,1.4,.24,.24,.02,GRN);for(const x of[-.7,.7])b.box(x,1.12,-.22,.05,.70,.05,.006,GRN2);for(let i=0;i<4;i++)b.post(-.5+i*.333,1.26,-.18,.014,.08,MAT.brass,7,.002);b.pop();
}

// one leaf of the entrance doors, shut. s: 1 for the right leaf
function leaf(s){const b=new Builder(),w=DW/2-.012,z=DZ+s*(w/2+.004),x=PX+.10,y=S+.055+(DH-.07)/2,h=DH-.07;
  b.box(x,y,z,.055,h,w,.012,GRN);for(const q of[-1,1]){for(const[yy,hh]of[[S+.60,.72],[S+1.12,.12]])b.box(x+q*.030,yy,z,.012,hh,w-.22,.008,GRN2);b.box(x+q*.030,S+1.68,z,.014,.80,w-.30,.006,shade(CLEAN,.75));for(const c of[-1,1])for(const r of[-1,1])b.box(x+q*.036,S+1.68+r*.19,z+c*.205,.012,.33,.36,.003,GLASS);
    b.bar([x+q*.07,S+.98,DZ+s*.12],[x+q*.07,S+1.36,DZ+s*.12],.014,STEEL,7);for(const yy of[.99,1.35])b.bar([x+q*.028,S+yy,DZ+s*.12],[x+q*.07,S+yy,DZ+s*.12],.011,STEEL,5)}
  for(const q of[.35,1.15,1.95]){b.post(PX+.13,S+q,DZ+s*DW/2,.024,.16,STEEL,9,.004);b.box(x+.034,S+q+.08,DZ+s*(DW/2-.24),.012,.05,.44,.004,DARK)}return b.geometry()}
// ventilator that turns in the wind, on the ridge
function cowl(){const b=new Builder(),y=RY+.52;b.post(0,y-.02,0,.17,.03,STEEL,20,.006);for(let i=0;i<14;i++){const a=i/14*2*PI;b.at(0,y,0,0,-a,0);K.surface(b,(u,v)=>{const t=u*PI*.5,r=.17+.11*sin(v*PI);return[r*cos(t*.45),.02+v*.32,r*sin(t*.45)+0]},2,5,shade(STEEL,1.7),true);b.pop()}b.at(0,y+.33,0,0,0,PI/2).lathe([[0,.185],[.02,.18],[.07,.07],[.08,0]],20,shade(STEEL,1.6)).pop();return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  const signs=b=>{for(const[s,z]of[[1,-5.75],[-1,-3.6]]){const a=atan2(RY-WH,X1-RX),d=2.55;b.at(RX+s*(cos(a)*d+sin(a)*.17),RY-sin(a)*d+cos(a)*.17,z,0,0,-s*a).box(0,0,0,3.0,.05,3.0,.01,GRN2).pop()}for(const z of[.6,-7.2]){b.post(RX,RY+.10,z,.16,.42,GRN2,18,.01);b.box(RX,RY+.14,z,.5,.10,.44,.012,GRN2)}};
  for(const[n,f]of[['slab',slab],['house',house],['roof_signs',signs],['porch',porch],['tent',tent],['ambulance_canopy',canopy],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  // clean rooms: drawn CLEAR metres higher and set back down, so the paint doesn't put road dust on them
  const inside=mk(shape(b=>{b.at(0,CLEAR,0);ward(b);passage(b);b.pop()}),'ward');inside.position.y=-CLEAR;root.add(inside);
  copies('bed',shape(b=>{b.at(0,CLEAR,0);K.wardBed(b,mix(shade(OLV,1.2),shade(CANV,.8),.35),{k:.80});b.pop()}),[...[-5.75,-3.45].map(x=>[x,S+.02-CLEAR,WARD[2]-.08,PI]),[-1.9,S+.02-CLEAR,WARD[2]-.08,PI],...[-5.65,-3.35,-1.1].map(x=>[x,S+.02-CLEAR,WARD[1]+.08])]);
  copies('stretcher',shape(b=>K.stretcher(b,shade(CAN2,1.05))),[[3.6,S,-5.58],[6.05,S,-5.58],[7.75,S,1.15,.06]]);
  copies('fence_panel',shape(b=>K.fencePanel(b)),[[-9.95,S,7.45,PI/2],[-8.35,S,8.98]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.6,GRN2)),[[5.35,S,3.4,.3],[-9.7,S,-8.7,PI+.5]]);
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left';return{node:K.hinged(root,mk(leaf(s),''),name,[PX+.13,0,DZ+s*DW/2]),name,axis:[0,1,0],limits:s>0?[-95,0]:[0,95],moves:{doors:[[0,0],[1,-95*s]]}}});
  const vane=cowl(),radars=[.6,-7.2].map((z,i)=>{const g=new THREE.Group();g.name=`ventilator_${i+1}`;g.position.set(RX,0,z);g.rotation.y=i;g.add(mk(vane,`ventilator_${i+1}_mesh`));root.add(g);return{node:g,name:g.name,axis:'y',speed:2.2}});
  // white crosses on green: both roof slopes, the tent and the porch
  const put=(d,x,y,z,rx,ry)=>{d.position.set(x,y,z);d.rotation.set(rx,ry,0,'YXZ');root.add(d);return d},a=atan2(RY-WH,X1-RX),d=2.55,o=.1965;
  const front=K.crossPanel(2.9,2.9,{seed:2,px:512}),back=K.crossPanel(2.9,2.9,{seed:9,px:512});back.geometry=front.geometry;put(front,RX+cos(a)*d+sin(a)*o,RY-sin(a)*d+cos(a)*o,-5.75,-(PI/2-a),PI/2);put(back,RX-cos(a)*d-sin(a)*o,RY-sin(a)*d+cos(a)*o,-3.6,-(PI/2-a),-PI/2);
  const w=2.2/(TL+.24),h=2.2/hypot(TW+OVER,TT-TY);root.add(K.crossPanel(2.2,2.2,{f:(u,v)=>tentRoof(1,.02)(.60+(u-.5)*w,.47+(v-.5)*h),nu:14,nv:8,seed:5}));
  put(K.crossPanel(.92,.92,{seed:4}),PX+.0615,3.42,DZ,0,PI/2);
  const ink='#c9c4b2',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const sign=decal(text('МЕДПУНКТ'),1.7,.30,384,6);put(sign,PX+.0515,2.73,DZ,0,PI/2);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(10.7,0,DZ);root.add(spawn);
  return{root,sheets:surfacesReady(),bed:[MORTAR,BRICK],spawn,moving,radars}}
