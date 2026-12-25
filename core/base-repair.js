// Workshop pieces shared by buildings that mend vehicles: an open container, its doors, crane parts, engines, wheels, tracks, welding gear.
// Same frames as core/base.js: x along a wall, y up, z out of the wall. Loose pieces stand on y=0 at the local origin.
import * as THREE from 'three';
import {MAT} from './parts.js';
import * as K from './base.js';
const {fitting:DARK,steel:STEEL,track:TRACK,rubber:RUB,hole:HOLE,canvas:CANV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS,gunmetal:GUNM}=MAT,{shade,torus,line}=K,{PI,sin,cos,abs,min,max,sign}=Math;
export const YELLOW=shade(BRASS,2.3,{r:.8,m:0,p:.4}),TOOLRED=shade(RED,1.5,{r:.6});

// ---------- 20-foot container with a real inside, open at the +x end. Same outside size as K.shelter
export const BOX={L:6.058,W:2.438,H:2.591};
export function openContainer(b,mat,dark,lining,{side}={}){const{L,W,H}=BOX,x=L/2,z=W/2,n=5,st=(L-.24)/n;
  b.box(0,.09,0,L-.10,.14,W-.10,.012,dark);b.box(0,H-.06,0,L-.10,.08,W-.10,.012,mat);b.box(-x+.06,H/2,0,.05,H-.2,W-.2,.006,mat);
  for(const q of[-1,1])b.box(0,H/2,q*(z-.065),L-.2,H-.2,.04,.006,mat);
  for(const s of[-1,1])for(const q of[-1,1]){b.box(s*(x-.075),H/2,q*(z-.06),.15,H-.24,.12,.012,dark);for(const y of[.06,H-.06]){b.box(s*(x-.089),y,q*(z-.081),.178,.118,.162,.014,DARK);b.box(s*(x-.089),y,q*(z-.004),.085,.055,.010,.004,HOLE)}}
  for(const q of[-1,1])for(const y of[.07,H-.06])b.box(0,y,q*(z-.055),L-.36,.12,.09,.010,dark);for(const s of[-1,1])for(const y of[.07,H-.06])b.box(s*(x-.055),y,0,.09,.12,W-.33,.010,dark);
  for(const q of[-1,1])for(let i=0;i<14;i++)b.box(-x+.36+i*(L-.72)/13,H/2,q*(z-.034),.13,H-.32,.030,.010,mat);for(let i=0;i<10;i++)b.box(-x+.45+i*(L-.9)/9,H-.010,0,.16,.03,W-.42,.008,mat);
  // inside, darker further in where little daylight reaches
  for(let i=0;i<n;i++){const X=-x+.12+(i+.5)*st,k=.36+.13*i;b.box(X,.168,0,st-.004,.014,W-.2,.002,shade(CANV,k*.75));b.box(X,H-.11,0,st-.004,.02,W-.2,.003,shade(lining,k*.8));for(const q of[-1,1])b.box(X,H/2+.03,q*(z-.095),st-.01,H-.28,.02,.005,shade(lining,k*1.05))}
  b.box(-x+.10,H/2,0,.02,H-.26,W-.22,.004,shade(lining,.36));return b}
// one leaf of its doors, drawn shut with the container standing on y0. s: 1 for the leaf at +z. Hinge at x=L/2+.03, z=s*(W/2-.03)
export function containerDoor(b,mat,dark,s,y0=0){const{L,W,H}=BOX,x=L/2+.035,w=W/2-.05,z=s*(w/2+.012),y=y0+H/2+.01,h=H-.26;
  b.box(x,y,z,.05,h,w,.010,mat);for(let i=0;i<4;i++)b.box(x+.034,y,z-w/2+.14+i*(w-.28)/3,.022,h-.20,.13,.008,mat);b.box(x-.03,y,z,.012,h-.1,w-.1,.004,shade(dark,.9));
  for(const u of[.24,.72]){const q=s*(.02+u*w);b.bar([x+.075,y-h/2+.03,q],[x+.075,y+h/2-.03,q],.017,STEEL,7);for(const v of[-h/2+.06,-.35,.45,h/2-.06])b.box(x+.06,y+v,q,.05,.06,.09,.006,DARK);b.box(x+.095,y-.15,q+s*.13,.018,.035,.30,.005,STEEL)}
  for(const v of[-.9,-.3,.3,.9])b.box(x+.02,y+v,s*(W/2-.075),.07,.13,.09,.008,DARK);return b}

// ---------- cranes
// lifting hook on its pulley block, hanging from y=0 (the rope end) by drop metres
export function hookBlock(b,drop,mat=YELLOW){for(const s of[-1,1])b.bar([0,0,s*.10],[0,-drop,s*.10],.010,STEEL,5);b.at(0,-drop,0);b.box(0,-.16,0,.14,.40,.30,.03,mat);for(const s of[-1,1]){b.box(0,-.16,s*.155,.16,.30,.012,.004,DARK);b.at(0,-.10,s*.05,0,PI/2,0).cyl(-.02,.02,.17,STEEL,18,.004).pop()}
  b.post(0,-.46,0,.045,.12,STEEL,12,.008);b.tube([[0,-.44,0],[0,-.56,.02],[0,-.66,.11],[0,-.78,.10],[0,-.84,-.01],[0,-.78,-.12],[0,-.69,-.15]],.036,GUNM,8,20);b.bar([0,-.60,.10],[0,-.64,-.13],.010,STEEL,5);b.pop();return b}
// I-beam from a to c, standing upright
export function ibeam(b,a,c,h,w,mat){const o=(d,hh,ww)=>K.beam(b,[a[0],a[1]+d,a[2]],[c[0],c[1]+d,c[2]],ww,hh,mat,[0,1,0],.006);o(h/2-.012,.024,w);o(-h/2+.012,.024,w);o(0,h-.03,.02);return b}
// electric hoist trolley hanging under a beam that runs along z; its rope leaves at y=-.45
export function hoist(b,mat,dark){for(const s of[-1,1])for(const u of[-.22,.22]){b.at(s*.09,.06,u).cyl(-.03,.03,.07,STEEL,14,.005).pop()}for(const s of[-1,1])b.box(s*.15,-.06,0,.03,.34,.62,.008,dark);b.at(0,-.32,0,0,PI/2,0).cyl(-.42,.30,.19,mat,20,.03).cyl(.30,.56,.15,dark,18,.02).pop();for(let i=0;i<8;i++)torus(b,0,-.32,-.34+i*.07,.192,.008,dark,0,0,0,18);b.box(.24,-.28,-.1,.14,.32,.34,.015,DARK);return b}

// ---------- parts waiting to be fitted
// big V12 with its gearbox, 2.0 m long on x, 1.1 m high from its feet
export function engine(b,mat=shade(STEEL,1.25)){b.prism([[-.62,0],[.55,0],[.60,.18],[.60,.52],[-.66,.52],[-.66,.18]],-.27,.27,.02,mat);b.box(-.03,.02,0,1.0,.16,.40,.03,DARK);
  for(const s of[-1,1]){b.at(0,.50,s*.16,s*.62,0,0);b.box(-.03,.16,0,1.16,.32,.28,.02,mat);b.box(-.03,.36,0,1.14,.10,.24,.03,DARK);for(let i=0;i<6;i++){const x=-.50+i*.19;b.post(x,.40,0,.028,.05,STEEL,8,.004);b.tube([[x,.18,s*.14],[x,.18,s*.24],[x,.10,s*.27]],.034,TRACK,7,6)}b.bar([-.62,.08,s*.28],[.56,.08,s*.28],.055,TRACK,10);b.pop()}
  for(let i=0;i<6;i++)b.tube([[-.50+i*.19,.72,-.16],[-.50+i*.19,.80,0],[-.50+i*.19,.72,.16]],.024,STEEL,6,8);b.box(-.05,.70,0,.9,.14,.16,.03,DARK);
  for(const s of[-1,1])b.at(-.80,.72,s*.24).cyl(-.08,.12,.15,STEEL,20,.03).cyl(-.14,-.08,.09,DARK,16,.01).pop(); // turbochargers
  // gearbox, cooling fans, pulleys, filters, lifting eyes
  b.prism([[.60,.02],[1.18,.06],[1.24,.20],[1.24,.60],[1.12,.72],[.60,.72]],-.38,.38,.03,shade(mat,.8));for(let i=0;i<5;i++)b.box(.72+i*.11,.40,0,.022,.66,.80,.006,mat);b.at(1.24,.38,0).cyl(0,.10,.12,STEEL,18,.01).pop();
  for(const s of[-1,1])b.at(.90,.75,s*.18).post(0,-.05,0,.15,.10,DARK,22,.01).pop();b.at(-.66,.26,0).cyl(-.08,0,.15,DARK,20,.01).pop();b.at(-.66,.46,.14).cyl(-.08,0,.08,DARK,16,.01).pop();torus(b,-.72,.35,.06,.20,.014,RUB,0,PI/2,0,18);
  for(const x of[-.1,.12])b.at(x,.28,.27,PI/2,0,0).post(0,0,0,.06,.20,WHT,14,.01).pop();for(const x of[-.52,.5])torus(b,x,.98,0,.05,.014,STEEL,0,0,0,10);b.tube([[-.4,.18,-.28],[0,.10,-.33],[.4,.22,-.30],[.62,.30,-.40]],.02,RUB,6,12);return b}
// steel cradle on castors that carries the engine
export function engineStand(b,paint=YELLOW,bare=false){const H=.52;for(const s of[-1,1]){b.box(.25,.20,s*.42,2.1,.09,.09,.008,paint);for(const x of[-.72,1.18]){b.box(x,.20+(H-.12)/2,s*.42,.09,H-.12,.09,.008,paint);b.at(x,.085,s*.42,0,PI/2,0).cyl(-.03,.03,.085,RUB,14,.01).pop();b.box(x,.15,s*.42,.12,.03,.10,.004,DARK)}b.bar([-.72,.24,s*.42],[-.2,H,s*.42],.022,paint,6);b.box(.23,H,s*.42,2.0,.07,.08,.008,paint)}
  for(const x of[-.55,.55,1.0])b.box(x,H,0,.10,.07,.90,.008,paint);if(!bare){b.at(0,H+.04,0);engine(b);b.pop()}return b}
// spare tank road wheel, lying with its axle along x
export function roadWheel(b,mat,r=.32,w=.16){b.lathe([[-w/2,r-.05],[-w/2,r-.008],[-w/2+.01,r],[w/2-.01,r],[w/2,r-.008],[w/2,r-.05]],24,RUB);b.lathe([[-.03,0],[-.03,r*.45],[-w/2+.01,r*.75],[-w/2,r-.05]],20,mat);b.lathe([[w/2,r-.05],[w/2-.015,r*.78],[.02,r*.48],[.05,r*.40],[.05,0]],20,mat);for(let i=0;i<8;i++){const a=i*PI/4;b.at(.045,cos(a)*r*.30,sin(a)*r*.30).lathe([[0,.016],[.018,.014],[.019,0]],6,STEEL).pop()}b.cyl(.04,.085,r*.18,DARK,14,.008);return b}
// upright frame with n spare road wheels on pegs, w along x
export function wheelRack(b,paint,wheel,{cols=4,rows=2,r=.32}={}){const g=r*2+.07,W=cols*g+.1,H=rows*g+.25;for(const s of[-1,1]){b.box(s*W/2,H/2,0,.07,H,.07,.006,paint);b.box(s*W/2,.04,.05,.08,.07,1.0,.006,paint);b.bar([s*W/2,H*.7,0],[s*W/2,.07,-.42],.02,paint,6)}
  for(let j=0;j<rows;j++){const y=.16+r+j*g;b.box(0,y,0,W,.07,.05,.006,paint);for(let i=0;i<cols;i++){const x=-W/2+.05+(i+.5)*g;for(const q of[1,2]){if((i*3+j*5+q)%7===0)continue;b.at(x,y,.02+q*.175-.06,0,-PI/2,0);roadWheel(b,wheel,r);b.pop()}b.at(x,y,0,0,-PI/2,0).cyl(0,.46,.028,STEEL,8,.004).pop()}}return b}
// length of track rolled up, standing on edge with its axis along z
export function trackRoll(b,{turns=2.6,w=.58,r0=.20,pitch=.19,pad=RUB}={}){const t=.115;let a=0;const A=[];while(a<turns*2*PI){const r=r0+t*a/(2*PI);A.push([a,r]);a+=pitch/r}const R=A.at(-1)[1]+.06;b.at(0,R,0);A.forEach(([q,r],i)=>{b.at(cos(q)*r,sin(q)*r,0,0,0,q+PI/2);b.box(0,0,0,pitch*.88,.05,w,.010,TRACK);for(const s of[-1,1]){if(s>0)b.box(0,-.038,0,pitch*.72,.03,w*.90,.008,pad);if(i>A.length-20||i%2)b.box(0,0,s*(w/2+.012),pitch*.5,.045,.035,.006,STEEL)}if(i%2===0&&i<A.length-9)b.box(0,.05,0,.06,.05,.06,.008,TRACK);b.pop()});b.pop();for(const s of[-1,1])b.prism([[s*R*.42,0],[s*R*.82,0],[s*R*.82,.15]],-.25,.25,.008,shade(CANV,.6));return b}
// straight lengths of track laid on timbers, l along x
export function trackPile(b,{l=2.2,rows=3,w=.58}={}){for(const x of[-l*.36,0,l*.36])b.box(x,.05,0,.12,.10,w+.3,.01,shade(CANV,.6));for(let j=0;j<rows;j++)for(let i=0;i<round(l/.17);i++){const x=-l/2+(i+.5)*.17+(j%2)*.05,y=.14+j*.125;b.box(x,y,(j%2)*.03,.15,.05,w,.010,TRACK);b.box(x,y+.038,(j%2)*.03,.12,.03,w*.88,.008,RUB)}return b}
const round=Math.round;
export function tyreStack(b,n,r=.56,w=.36){for(let i=0;i<n;i++){b.at((i%2)*.05,w/2+i*(w+.01),(i%3-1)*.03,0,i*.4,PI/2);K.tyre(b,r,w);b.pop()}return b}

// ---------- tools
// two gas bottles on a hand cart with hoses and a cutting torch
export function gasCart(b,frame=DARK){b.box(0,.10,0,.62,.03,.36,.006,frame);for(const[x,m,h,r]of[[-.15,shade(MAT.glass,3.2,{r:.55,m:0}),1.38,.115],[.15,TOOLRED,1.12,.13]]){b.at(x,.12,0,0,0,PI/2).lathe([[0,0],[0,r],[h-.16,r],[h-.05,r*.62],[h,r*.35],[h,0]],20,m).pop();b.post(x,.12+h-.01,0,.032,.11,BRASS,10,.006);b.box(x,.12+h+.05,.06,.05,.05,.10,.008,BRASS);b.at(x+.03,.12+h+.07,.12,0,-PI/2,0).cyl(0,.03,.038,WHT,14,.004).pop()}
  for(const s of[-1,1]){b.bar([s*.29,.10,-.17],[s*.29,1.25,-.17],.016,frame,6);b.at(s*.33,.13,-.17).cyl(-.03,.03,.13,RUB,16,.01).pop()}for(const y of[.55,1.0])b.box(0,y,-.02,.60,.035,.30,.004,STRAP);b.bar([-.29,1.25,-.17],[.29,1.25,-.17],.016,frame,6);
  for(const[r,m]of[[.16,RUB],[.185,TOOLRED]])for(let i=0;i<2;i++)torus(b,.02,.72,.17+i*.022,r,.011,m,0,0,0,18);b.tube([[.15,1.28,.10],[.30,1.05,.24],[.42,.4,.32],[.62,.03,.42],[.95,.02,.30]],.011,TOOLRED,5,18);b.bar([.95,.03,.30],[1.18,.03,.22],.012,BRASS,6);return b}
// electric welding set with its cables, mask hung on the handle
export function welder(b,mat=YELLOW){b.box(0,.42,0,.72,.52,.44,.03,mat);b.at(0,.42,.225);b.box(-.10,.08,0,.34,.22,.02,.004,DARK);b.at(-.18,.09,.01,0,-PI/2,0).cyl(0,.02,.06,WHT,16,.004).pop();b.at(0,.09,.01,0,-PI/2,0).cyl(0,.03,.045,DARK,14,.004).pop();for(const x of[-.16,.16])b.at(x,-.15,0,0,-PI/2,0).cyl(0,.05,.035,BRASS,10,.006).pop();b.pop();
  for(const s of[-1,1])b.at(s*.26,.10,-.10,0,PI/2,0).cyl(-.26*0-.03,.03,.10,RUB,14,.01).pop();b.box(0,.13,.14,.6,.05,.06,.006,DARK);b.tube([[-.30,.68,0],[-.30,.80,0],[.30,.80,0],[.30,.68,0]],.014,DARK,6);b.at(.16,.74,.10,.25,0,0).box(0,0,0,.24,.30,.10,.04,DARK).box(0,.04,.052,.12,.06,.008,.002,MAT.glass).pop();
  for(let i=0;i<3;i++)torus(b,-.62,.035+i*.02,.15,.20-i*.012,.013,RUB,PI/2,0,0,18);b.tube([[-.16,.27,.27],[-.28,.12,.36],[-.42,.03,.22]],.013,RUB,5,8);return b}
// roller cabinet with drawers
export function toolChest(b,mat=TOOLRED){b.box(0,.55,0,.76,.80,.46,.015,mat);for(let i=0;i<6;i++){b.box(0,.25+i*.115,.235,.70,.10,.012,.004,shade(mat,.85));b.box(0,.28+i*.115,.245,.60,.014,.014,.003,STEEL)}for(const x of[-.30,.30])for(const z of[-.16,.16])b.at(x,.07,z).cyl(-.02,.02,.07,RUB,12,.006).pop();b.box(0,.96,0,.78,.02,.48,.006,RUB);b.box(-.12,1.02,0,.34,.10,.18,.01,DARK);b.bar([.08,.99,.1],[.32,.99,-.06],.012,STEEL,6);b.bar([.42,.80,-.18],[.42,.80,.18],.014,STEEL,6);return b}
// fuel point against a wall, in the wall frame: a steel cabinet with a hose reel, a gauge and a nozzle locker. The hose the mechanics use leaves
// it in the middle, .72 m above the floor and FUEL_OUT m from the wall
export const FUEL_OUT=.40;
export function fuelPoint(b,paint,dark){b.box(0,.03,.19,.66,.06,.42,.010,DARK);b.box(0,.70,.17,.58,1.28,.32,.022,paint);b.box(0,1.365,.18,.64,.05,.38,.014,dark);b.box(0,.70,.334,.60,.07,.012,.003,shade(YELLOW,.85));
  // locker for the nozzle, dark inside, with its lip; gauge and handle beside it
  b.box(-.10,1.10,.326,.24,.34,.020,.004,dark);b.box(-.10,1.10,.334,.19,.29,.010,.002,HOLE);b.box(-.10,.955,.345,.19,.02,.05,.004,STEEL);b.at(.15,1.17,.33,0,-PI/2,0).cyl(0,.03,.070,dark,22,.005).cyl(.03,.034,.058,WHT,22,.001).pop();b.bar([.15,1.17,.367],[.185,1.20,.367],.004,TOOLRED,5);b.box(.15,1.02,.345,.10,.035,.035,.006,TOOLRED);
  // reel behind the outlet
  b.at(0,.36,.33,0,-PI/2,0).cyl(0,.035,.215,dark,26,.006).pop();for(let i=0;i<3;i++)torus(b,0,.36,.375,.185-i*.036,.017,RUB,0,0,0,26);b.at(0,.36,.36,0,-PI/2,0).cyl(0,.04,.055,STEEL,16,.005).pop();b.at(0,.72,.33,0,-PI/2,0).cyl(0,.075,.030,STEEL,14,.004).pop();b.bar([.10,.44,.38],[.02,.70,.395],.017,RUB,8);
  // supply pipe with its valve, vent
  b.tube([[.22,1.39,.10],[.22,1.75,.10],[.22,1.90,.02]],.026,dark,8,10);b.at(.22,1.56,.10,0,0,0).box(0,0,0,.08,.07,.08,.010,STEEL).pop();torus(b,.22,1.56,.17,.045,.007,TOOLRED,0,0,0,16);b.post(-.2,1.39,.17,.035,.09,dark,14,.006);return b}
// heavy axle stand
export function axleStand(b,h=.62,mat=YELLOW){const q=(k,y)=>[[-k,y,-k],[k,y,-k],[k,y,k],[-k,y,k]];for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]])b.bar([a*.20,.02,c*.20],[a*.05,h*.72,c*.05],.018,mat,6);for(const s of[-1,1]){b.box(0,.02,s*.20,.46,.03,.05,.004,mat);b.box(s*.20,.02,0,.05,.03,.46,.004,mat)}b.post(0,h*.5,0,.035,h*.5,STEEL,12,.004);b.prism([[-.10,h],[.10,h],[.10,h+.06],[.04,h+.02],[-.04,h+.02],[-.10,h+.06]],-.05,.05,.006,DARK);return b}
// drive-on inspection ramp for one side of a vehicle, l along x, climbs towards -x
export function ramp(b,mat,dark,{l=3.2,w=.72,h=.5}={}){const s=1.25;b.prism([[l/2,.0],[l/2,.03],[l/2-s,h],[-l/2,h],[-l/2,h-.06],[l/2-s-.02,h-.06],[l/2-.2,0]],-w/2,w/2,.008,mat);for(const q of[-1,1]){b.box((-s)/2,h+.05,q*(w/2-.02),l-s,.10,.03,.006,YELLOW);for(const x of[-l/2+.08,-l*.12,l/2-s])b.box(x,h/2-.03,q*(w/2-.06),.08,h-.06,.08,.006,dark);b.bar([-l/2+.08,.05,q*(w/2-.06)],[-l*.12,h-.08,q*(w/2-.06)],.018,dark,6);b.bar([-l*.12,.05,q*(w/2-.06)],[l/2-s,h-.08,q*(w/2-.06)],.018,dark,6)}
  b.box(-l/2+.03,h+.08,0,.06,.16,w,.01,YELLOW);const a=Math.atan(h/s);for(let i=0;i<6;i++)b.at(l/2-(i+.6)*s/6.3,(i+.6)*h/6.3+.022,0,0,0,-a).box(0,0,0,.04,.02,w-.06,.004,dark).pop();for(let i=0;i<9;i++)b.box(-l/2+.18+i*(l-s-.2)/9,h+.004,0,.05,.012,w-.1,.003,dark);return b}

// ---------- brick and lattice work
export const BRICK=K.mix(shade(RED,.95,{r:.95,m:0,p:.25}),CANV,.40,{r:.95,m:0,p:.3,sheet:5}),MORTAR=shade(WHT,.34,{r:.97,p:.3});
// brick wall in the wall frame: real bricks 0.25 x 0.065 m in running bond, each its own shade. holes as in K.wall
export function brickWall(b,L,y0,y1,{holes=[],t=.38,mat=BRICK,seed=1}={}){K.wall(b,L,y0,y1,{holes,t,mat:MORTAR,core:MORTAR,pitch:99,gap:0,skin:.012,bolt:false,bevel:.002});
  const R=K.dice(seed*2203),n=new THREE.Vector3(0,0,1),z=.019,c=.0775,m=.262;let j=0;for(let y=y0+.006;y+.066<=y1;y+=c,j++)for(let u=(j%2?-m/2:0);u<L;u+=m){let a=max(.004,u+.005),e=min(L-.004,u+m-.005);const k=R(),d=R();for(const h of holes)if(y+.066>h[2]&&y<h[3]&&e>h[0]&&a<h[1]){if(a<h[0]-.03)e=min(e,h[0]);else if(e>h[1]+.03)a=max(a,h[1]);else e=a}if(e-a<.03)continue;
    const q=z+d*.006;b.fan([[a,y],[e,y],[e,y+.066],[a,y+.066]].map(([X,Y])=>new THREE.Vector3(X,Y,q)),[n,n,n,n],shade(mat,k<.10?.62:.80+k*.34),0)}return b}
// lattice girder of angle steel along z, square in section, w wide and h high, its middle on y
export function latticeGirder(b,z0,z1,y,w,h,mat,bays){const L=(z1-z0)/bays;for(const s of[-1,1])for(const q of[-1,1])b.box(s*w/2,y+q*h/2,(z0+z1)/2,.10,.10,z1-z0,.010,mat);
  for(let i=0;i<=bays;i++){const z=z0+i*L;for(const s of[-1,1])b.box(s*w/2,y,z,.05,h,.05,.004,mat);for(const q of[-1,1])b.box(0,y+q*h/2,z,w,.05,.05,.004,mat);if(i<bays){const o=i%2?1:-1;for(const s of[-1,1])b.bar([s*w/2,y-o*h/2,z],[s*w/2,y+o*h/2,z+L],.026,mat,5);b.bar([-o*w/2,y+h/2,z],[o*w/2,y+h/2,z+L],.022,mat,4)}}return b}
