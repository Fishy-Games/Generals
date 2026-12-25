// USA Base Radar: lets the player send up a spy drone. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at radar sites: a flat slotted panel aerial of published size on a levelled
// pallet, a braced steel tower, a prefabricated control cabin with drone pilot stations, a tracking dish on a trailer, generators and blast walls.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,FELT,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as D from '../../../core/base-radar.js';

export const meta={
  id:'usa-base-radar',name:'Base Radar',faction:'usa',kind:'building',
  what:'Base radar. Sends up a spy drone',place:160,
  size:{hull:18,width:15},      // our own design size: the concrete slab
  contact:[9,7.5],              // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:24,look:4.0,soft:2.2},
  sources:['https://man.fas.org/dod-101/sys/ac/equip/an-tps-75.htm','https://www.rheinmetall.com/en/products/mobile-functional-spaces-and-shelters/zeppelin-shelter?utm_id=17388364','https://www.mod-sales.com/stock/hesco-concertainer-mil-1'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real site. The aerial has the published size of the AN/TPS-75 (11 ft by 18 ft 4 in, or 3.35 x 5.59 m; the source does not say outright that this is the aerial) and its published turning speed of 6.5 times a minute. Its surface and back are judged by eye',
    'The real radar stands on the ground on its trailer. Here it stands on a tower, so it is easy to tell apart',
    'The container (6.06 x 2.44 x 2.59 m) and the earth baskets follow published sizes. The tower, cabin, dish and everything else are our own estimate',
    'The tracking dish does not move',
    'Screens and lamps are pale surfaces. They do not give off light, and the pictures on the screens stand still',
    'The stairs and the small doors do not move',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),PANEL=PAINT.usa.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,onWall}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),{PI,sin,cos,abs}=Math,ROOF=on(shade(WHT,.46,{r:.96,p:.6}),FELT);

// ---------- the main sizes
const S=.16,TX=-3.3,TZ=-2.6,DECK=4.66,DR=2.3;               // slab top, tower, deck height, half width of the deck
const C=[-3.9,3.2,1.25,6.05],CT=3.45,DZ=3.65,DW=2.3,DH=2.62,FL=.20; // cabin: back, front, left, right, wall top; its door; floor
const AY=8.02,AW=5.59,AH=3.35,TILT=.14;                      // aerial: middle, width, height, lean

function slab(b){
  b.prism([[-9,-.7],[9,-.7],[9,.02],[8.4,S],[-8.4,S],[-9,.02]],-7.5,7.5,.03,CONCRETE);
  for(const x of[-4.4,.4,4.6])b.box(x,S+.001,0,.03,.006,14.9,.001,CONCRETE_DARK);for(const z of[-4.6,.6])b.box(0,S+.001,z,16.7,.006,.03,.001,CONCRETE_DARK);
  // steel cable covers from the tower and the dish to the cabin
  for(const[x,z,l,r]of[[-1.0,.35,1.7,0],[4.0,.35,1.7,PI/2],[1.4,.35,3.4,PI/2]]){b.at(x,S,z,0,r,0).box(0,.03,0,.40,.06,l,.012,TAN2);for(let i=0;i<3;i++)b.box(0,.062,(i-1)*l*.3,.36,.008,.06,.002,DARK);b.pop()}
}

// braced steel tower with a deck, stairs up the left side
function tower(b){
  const y1=DECK-.12,leg=(i,t)=>{const s=[[-1,-1],[1,-1],[1,1],[-1,1]][i%4],r=2.05-.30*t;return[TX+s[0]*r,S+(y1-S)*t,TZ+s[1]*r]};
  for(let i=0;i<4;i++){const p=leg(i,0);b.box(p[0],S+.16,p[2],.80,.34,.80,.03,CONCRETE);b.box(p[0],S+.35,p[2],.44,.04,.44,.006,TAN2);for(const u of[-.16,.16])for(const q of[-.16,.16])b.post(p[0]+u,S+.36,p[2]+q,.018,.05,STEEL,6,.003);K.beam(b,leg(i,.06),leg(i,1),.20,.20,TAN,[1,0,0],.012);
    for(const t of[.36,.68])K.beam(b,leg(i,t),leg(i+1,t),.10,.12,TAN2,[0,1,0],.008);for(const[a,c]of[[.07,.36],[.36,.68],[.68,1]]){b.bar(leg(i,a),leg(i+1,c),.030,TAN2,6);b.bar(leg(i+1,a),leg(i,c),.030,TAN2,6);const m=leg(i,(a+c)/2),n=leg(i+1,(a+c)/2);b.at((m[0]+n[0])/2,m[1],(m[2]+n[2])/2,0,i%2?PI/2:0,0).box(0,0,0,.24,.24,.03,.004,TAN2).pop()}}
  // deck: edge beams, joists, grating plates
  for(const s of[-1,1]){b.box(TX,DECK-.12,TZ+s*DR,DR*2+.12,.24,.12,.012,TAN2);b.box(TX+s*DR,DECK-.12,TZ,.12,.24,DR*2,.012,TAN2)}for(let i=0;i<5;i++)b.box(TX,DECK-.10,TZ-1.8+i*.9,DR*2-.1,.14,.08,.006,TAN2);for(let i=0;i<4;i++)for(let j=0;j<4;j++)b.box(TX-1.72+i*1.145,DECK+.012,TZ-1.72+j*1.145,1.12,.03,1.12,.006,shade(DARK,1.15));
  const y=DECK+.02,e=DR-.02;K.railing(b,[[TX+.2,y,TZ-e],[TX+e,y,TZ-e],[TX+e,y,TZ+e],[TX-e,y,TZ+e],[TX-e,y,TZ-e],[TX-1.0,y,TZ-e]],TAN2);
  const n=25,run=.25,x0=TX+.15+n*run,z=TZ-DR-.66;b.at(x0,S,z,0,PI,0);K.stairs(b,n,TAN2,DARK,{rise:(DECK-S)/n,run,w:1.05});b.pop();
  b.box(TX-.40,DECK-.03,z,1.14,.06,1.20,.008,DARK);b.box(TX-.40,DECK-.12,z,1.12,.10,1.16,.01,TAN2);K.railing(b,[[TX-.96,y,TZ-e-.15],[TX-.96,y,z-.52],[TX+.16,y,z-.52]],TAN2);for(const x of[TX-.92,TX+.12])b.box(x,(S+DECK)/2-.08,z-.50,.09,DECK-S-.16,.09,.01,TAN2);b.bar([TX-.92,.9,z-.5],[TX+.12,3.9,z-.5],.018,TAN2,5);
  // cable bundle down one leg, lamp below the deck
  for(let i=0;i<4;i++)K.line(b,[[TX+1.5+i*.06,DECK+.3,TZ+1.9],[TX+1.75+i*.06,DECK-.3,TZ+2.05],[TX+1.95+i*.06,.6,TZ+2.35],[TX+2.25,S+.05,TZ+2.45]],.024,i%2?RUB:STRAP,5);b.at(TX,DECK-.22,TZ+.45);K.striplight(b,1.4);b.pop();
  b.at(TX+DR+.07,DECK-.12,TZ,0,PI/2,0).box(0,0,0,1.6,.22,.012,.003,TAN).pop();
}

// what stands on the deck: levelled pallet, electronics, drive housing
function pallet(b){
  const y=DECK+.03;b.at(TX,y,TZ);for(const s of[-1,1]){b.box(0,.46,s*.72,3.1,.16,.12,.012,TAN2);b.box(s*1.35,.46,0,.14,.14,2.6,.012,TAN2);for(const q of[-1,1]){b.at(s*1.35,0,q*1.42);D.jack(b,.62,TAN2);b.pop();b.box(s*1.35,.50,q*1.36,.20,.14,.26,.012,TAN)}}
  b.box(0,.56,0,2.5,.06,1.6,.01,TAN2);b.box(-.75,.88,0,.80,.56,1.30,.03,TAN);onWall(b,'back',-1.15,.88,.0,b=>K.louvre(b,.9,.34,DARK,TAN2));b.box(.86,.80,-.35,.60,.42,.62,.025,TAN);b.box(.88,.77,.42,.50,.34,.50,.025,PANEL);for(let i=0;i<4;i++)b.box(1.165,.70+i*.07,-.35,.012,.025,.42,.003,DARK);
  b.post(.06,.58,0,.46,.12,TAN2,30,.015);b.post(.06,.69,0,.36,.36,TAN,28,.012);for(let i=0;i<12;i++){const a=i*PI/6;b.post(.06+cos(a)*.41,.69,sin(a)*.41,.018,.04,STEEL,6,.003)}b.pop();
}

function cabin(b){
  const[x0,x1,z0,z1]=C,W={mat:TAN,core:TAN2,rows:[1.8],pitch:1.2},D1=z1-z0,L=x1-x0,u=z1-DZ;
  onWall(b,'front',x1,0,z1,b=>K.wall(b,D1,S-.02,CT,{...W,holes:[[u-DW/2,u+DW/2,S-.02,DH]]}));onWall(b,'right',x0,0,z1,b=>K.wall(b,L,S-.02,CT,{...W,holes:[[1.0,2.2,2.2,2.85]]}));
  onWall(b,'left',x1,0,z0,b=>K.wall(b,L,S-.02,CT,{...W,holes:[[1.2,2.15,S-.02,S+2.1],[4.4,5.6,2.0,2.7]]}));onWall(b,'back',x0,0,z0,b=>K.wall(b,D1,S-.02,CT,W));
  onWall(b,'left',x1-1.675,S,z0,b=>K.door(b,TAN,TAN2));onWall(b,'left',x1-5,2.35,z0,b=>K.louvre(b,1.2,.7,DARK,TAN2));onWall(b,'right',x0+1.6,2.525,z1,b=>K.louvre(b,1.2,.65,DARK,TAN2));
  for(const x of[x0,x1])for(const z of[z0,z1])b.box(x,(S+CT)/2,z,.20,CT-S,.20,.025,TAN2);for(const z of[z0,z1])b.box((x0+x1)/2,S+.10,z+Math.sign(z-DZ)*.05,L,.20,.12,.02,CONCRETE_DARK);
  b.box((x0+x1)/2,CT+.08,(z0+z1)/2,L+.32,.24,D1+.32,.025,TAN2);b.box((x0+x1)/2,CT+.202,(z0+z1)/2,L+.12,.012,D1+.12,.002,ROOF);for(const x of[-1.6,.8])b.box(x,CT+.21,(z0+z1)/2,.05,.012,D1,.002,DARK);
  // door surround, visor, lamps, boxes
  for(const s of[-1,1]){b.box(x1+.07,(S+DH)/2,DZ+s*(DW/2+.07),.14,DH-S,.14,.012,TAN2);b.box(x1+.20,S+.45,DZ+s*(DW/2+.34),.20,.9,.20,.03,CONCRETE);onWall(b,'front',x1+.05,2.35,DZ+s*(DW/2+.62),b=>K.bulkhead(b))}b.box(x1+.07,DH+.07,DZ,.14,.14,DW+.28,.012,TAN2);
  b.at(x1+.05,DH+.34,DZ,0,0,-.12).box(.45,0,0,.9,.05,DW+.6,.01,TAN2).pop();for(const s of[-1,1])b.bar([x1+.06,DH+.62,DZ+s*1.2],[x1+.82,DH+.27,DZ+s*1.2],.012,STEEL,5);
  onWall(b,'front',x1+.045,1.45,DZ+DW/2+.62,b=>{b.box(0,0,.06,.30,.42,.12,.012,DARK);b.box(0,.10,.125,.18,.12,.01,.003,D.TRACE);K.line(b,[[0,.2,.05],[0,1.85,.05]],.016,DARK)});
}

// the control room: two pilot stations on the left, radar places on the right, map wall at the back
function room(b){
  const x0=-1.7,x1=C[1]-.24,z0=C[2]+.24,z1=C[3]-.24,h=3.0,n=5,st=(x1-x0)/n,lin=shade(WHT,.62,{r:.95}),Q=(m,q=.72)=>shade(m,q),zm=(z0+z1)/2;
  for(let i=0;i<n;i++){const x=x0+(i+.5)*st,q=.36+.13*i;b.box(x,S+.03,zm,st-.004,.06,z1-z0,.002,shade(DARK,q*1.6));b.box(x,h,zm,st-.004,.05,z1-z0,.003,shade(lin,q*.75));for(const z of[z0,z1])b.box(x,(S+h)/2,z,st-.012,h-S,.05,.004,shade(lin,q))}b.box(x0,(S+h)/2,zm,.06,h-S,z1-z0,.004,shade(lin,.36));
  for(const s of[-1,1]){const a=DZ+s*DW/2,c=s<0?z0:z1;b.box(x1-.01,(S+h)/2,(a+c)/2,.05,h-S,abs(c-a)+.02,.003,shade(TAN2,.7))}b.box(x1-.01,(DH+h)/2,DZ,.05,h-DH,DW,.003,shade(TAN2,.6));
  const F=S+.06;onWall(b,'front',x0+.03,0,DZ,b=>{b.at(0,2.02,.05);D.screen(b,2.0,1.05,{seed:5});b.pop();b.at(-1.55,2.1,.05);D.screen(b,.75,.75,{ring:true,seed:8});b.pop();b.at(1.52,2.1,.05);D.screen(b,.75,.75,{seed:9});b.pop();b.at(0,F,0);D.consoleDesk(b,2.2,2,Q(TAN2),{seed:20});b.pop();for(const s of[-1,1]){b.at(s*1.62,F,0);D.rack(b,Q(TAN2,.6),{seed:s+4});b.pop()}});
  onWall(b,'left',.75,F,z1-.03,b=>D.consoleDesk(b,3.0,2,Q(TAN2,.85),{seed:31}));onWall(b,'right',.75,F,z0+.03,b=>D.consoleDesk(b,3.0,3,Q(TAN2,.85),{ring:true,seed:47}));
  for(const[x,z,r]of[[.05,z1-1.15,PI],[1.5,z1-1.15,PI+.3],[-.2,z0+1.15,0],[.8,z0+1.18,.25],[-.55,DZ-.55,PI/2],[-.55,DZ+.55,PI/2-.2]]){b.at(x,F,z,0,r,0);D.seat(b,Q(CAN2,.8));b.pop()}
  for(const z of[DZ-1.1,DZ+1.1]){b.at(.6,h-.06,z);K.striplight(b,2.2);b.pop()}b.box(.6,h-.20,DZ,3.9,.24,.34,.012,Q(STEEL));for(const s of[-1,1])K.line(b,[[x0+.1,2.65,DZ+s*2.10],[x1-.1,2.65,DZ+s*2.10]],.018,DARK,5);
}

function fittings(b){
  const y=CT+.2;for(const[x,z,h]of[[-3.5,5.7,4.4],[2.8,5.7,3.6],[-3.5,1.6,3.8]]){b.at(x,y,z);K.whip(b,h,.06);b.pop()}
  b.at(1.9,y,2.3);b.box(0,.02,0,.42,.03,.42,.006,TAN2);b.post(0,0,0,.05,1.0,TAN2,12);b.at(.10,1.15,0,0,-.5,.7);K.dish(b,.55,shade(TAN,1.05),TAN2);b.pop();b.pop();b.box(-.9,y+.18,5.2,3.0,.28,.42,.02,PANEL);for(const x of[-2,-.9,.2])b.box(x,y+.18,5.2,.05,.33,.47,.008,TAN2);
  for(let i=0;i<3;i++)K.line(b,[[-3.4,y+.03,2.9+i*.07],[2.2,y+.03,2.9+i*.07]],.018,i%2?RUB:STRAP,5);
  // lattice mast with flat link aerials, between the tower and the cabin
  b.at(4.3,S,6.3);K.lattice(b,8.6,TAN2,{s0:.62,s1:.32});b.box(0,8.62,0,.36,.04,.36,.006,DARK);b.post(0,8.63,0,.03,1.6,STEEL,8);b.post(0,10.2,0,.05,.10,RED,10,.02);for(const[yy,a]of[[8.0,.2],[7.4,2.3],[6.8,-1.6]])b.at(0,yy,0,0,a,0).box(.30,0,0,.10,.95,.32,.03,shade(WHT,.72,{r:.7})).box(.18,0,0,.16,.10,.10,.01,DARK).pop();
  for(const yy of[5.6,4.7])b.at(.20,yy,0,0,-.4,0).cyl(0,.14,.28,shade(WHT,.6),22,.03).pop();K.line(b,[[.12,8.4,.02],[.12,.3,.05]],.022,RUB,6);b.pop();
  for(const p of[[7.6,S,6.9],[2.9,y,5.0],[2.2,S+3.4,6.05]])b.bar([4.3,6.4,6.3],p,.008,STEEL,4);b.at(4.3,S,6.3,0,.4,0).box(.45,.55,0,.34,.8,.5,.02,TAN).pop();
}

// dish that talks to the drone, on a small two-wheel trailer with four jacks
function droneDish(b){
  b.at(5.9,S,-2.7);for(const s of[-1,1]){b.box(0,.62,s*.62,2.9,.14,.10,.01,TAN2);b.at(-.15,.38,s*.98,0,-s*PI/2,0);K.tyre(b,.38,.24);b.at(.04,0,0).cyl(0,.06,.09,TAN2,14,.01).pop();b.pop();b.box(-.15,.84,s*.98,.98,.04,.34,.01,TAN);for(const u of[-.47,.47])b.box(-.15+u,.74,s*.98,.04,.20,.34,.008,TAN);for(const x of[-1.25,1.25]){b.bar([x,.62,s*.6],[x,.62,s*1.25],.05,TAN2,8);b.at(x,0,s*1.28);D.jack(b,.74,TAN2);b.pop()}b.bar([-1.4,.62,s*.6],[-2.35,.55,0],.04,TAN2,7)}
  b.at(-.15,.38,0,0,PI/2,0).cyl(-.85,.85,.05,DARK,10).pop();K.torus(b,-2.43,.55,0,.07,.022,STEEL,PI/2,0,0,14);b.box(0,.72,0,2.8,.06,1.3,.01,TAN2);b.box(-.95,1.02,0,.70,.56,1.05,.03,TAN);onWall(b,'back',-1.30,1.02,0,b=>K.louvre(b,.7,.34,DARK,TAN2));b.box(1.05,.92,.35,.50,.34,.46,.02,PANEL);
  b.at(.15,.75,0);D.trackingDish(b,1.45,2.05,TAN,TAN2,shade(WHT,.72,{r:.6,p:.3}),{yaw:-.35,tip:.55});b.pop();b.pop();D.cables(b,[[5.0,-1.9],[4.7,-1.2],[4.75,-.4],[4.4,.35]],3,S+.03);
}

function yard(b){
  b.at(1.7,S,-1.2,0,.5,0);D.cableDrum(b);b.pop();b.at(2.75,S,-.75,0,1.2,0);D.cableDrum(b,.42,.5);b.pop();
  for(const[x,y,z,w,h,d,m,r]of[[-2.9,0,-2.2,1.1,.6,.7,OLV,.1],[-2.9,.6,-2.2,.8,.4,.5,CAN2,-.1],[-3.9,0,-3.4,1.0,.5,.6,TAN2,-.1],[7.6,0,5.6,1.1,.6,.7,OLV,.15],[7.55,.6,5.6,.8,.42,.55,TAN2,0],[6.4,0,5.95,.9,.5,.6,CAN2,-.1]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const[x,z]of[[-7.4,.35],[-6.75,.25],[-7.2,-6.2]])K.barrel(b,x,S,z,OLV);for(let i=0;i<4;i++){b.at(-6.35+i*.21,S,-6.4,0,PI/2,0);K.jerryCan(b,i%2?OLV:shade(OLV,.8));b.pop()}
  K.sandbags(b,[[4.2,-5.0],[7.9,-5.0],[7.9,-.6]],4,{y:S,seed:6,mat:on(K.SANDBAG,CANVAS)});D.cables(b,[[-6.5,-2.6],[-5.7,-1.2],[-4.6,-.3],[-3.0,.4],[-2.2,1.05]],3,S+.03);
  for(const z of[1.3,6.0]){b.at(7.9,S-.03,z===1.3?1.3:6.9);K.bollard(b,TAN2);b.pop()}
}

// flat turning aerial. Drawn about its own mast, facing +x
function aerial(b){
  const y0=DECK+1.08;b.post(.06*0,y0,0,.34,.12,DARK,28,.012);b.post(0,y0+.11,0,.30,.26,TAN,26,.012);b.box(-.10,y0+.42,0,1.0,.16,1.5,.02,TAN2);
  // cradle arms up to the back of the panel, struts, drive box behind as a counterweight
  for(const s of[-1,1]){K.beam(b,[-.35,y0+.45,s*.62],[-.10,AY+.55,s*.62],.13,.12,TAN2,[0,0,1],.01);b.bar([-.58,y0+.5,s*.62],[-.36,AY+.2,s*.62],.035,TAN2,7);b.bar([-.60,y0+.5,s*.62],[-.05,AY-.9,s*1.9],.028,TAN2,6)}b.box(-.75,y0+.82,0,.52,.62,1.0,.03,TAN);onWall(b,'back',-1.01,y0+.82,0,b=>K.louvre(b,.7,.38,DARK,TAN2));
  b.at(.12,AY,0,0,0,TILT);const w=AW,h=AH;b.box(0,0,0,.16,h-.10,w-.10,.02,TAN2);for(const s of[-1,1]){b.box(.02,s*(h/2-.05),0,.26,.10,w,.018,TAN);b.box(.02,0,s*(w/2-.05),.26,h,.10,.018,TAN)}
  // front: rows of slotted waveguide
  const n=30;for(let i=0;i<n;i++){const y=-h/2+.13+(i+.5)*(h-.26)/n;b.box(.095,y,0,.05,(h-.26)/n-.018,w-.24,.006,shade(TAN,1.06+(i%5===0?.05:0)));if(i%2===0)for(let k=0;k<17;k++)b.box(.1212,y,-w/2+.3+k*(w-.6)/16+(i%4?.08:-.08),.004,.030,.10,.0008,shade(TAN2,.55))}
  // back: ribs, feed boxes, waveguides
  for(const z of[-2.2,-1.35,-.62,.62,1.35,2.2])b.box(-.15,0,z,.16,h-.15,.07,.008,TAN2);for(const y of[-1.2,-.4,.4,1.2])b.box(-.14,y,0,.12,.07,w-.2,.008,TAN2);for(const s of[-1,1]){b.box(-.24,.0,s*1.78,.24,1.7,.60,.025,TAN);b.box(-.24,0,s*2.45,.16,2.2,.20,.02,PANEL);for(let i=0;i<5;i++)b.tube([[-.26,-1.0+i*.5,s*2.45],[-.34,-1.0+i*.5,s*2.2],[-.34,-.7+i*.35,s*1.9]],.024,STEEL,5,8)}b.box(-.26,.6,0,.26,1.0,.80,.025,TAN);
  for(const y of[-.55,.55])for(const s of[-1,1])b.bar([-.22,y,s*.6],[-.22,y+.75,s*1.35],.02,TAN2,5);
  // identification aerial along the top edge
  b.box(.05,h/2+.22,0,.22,.26,3.6,.03,shade(WHT,.62,{r:.7,p:.3}));for(const z of[-1.4,0,1.4])b.box(0,h/2+.05,z,.10,.18,.10,.01,DARK);for(const s of[-1,1])b.post(0,h/2,s*(w/2-.12),.045,.12,RED,10,.02);b.pop();
}

// one door leaf, drawn shut. s: 1 for the right leaf, -1 for the left
const HX=C[1]+.13,HZ=DW/2-.01;
function leaf(b,s){const w=HZ-.02,z=DZ+s*(w/2+.012),y=(S+DH)/2+.01,h=DH-S-.06,x=C[1]+.075;b.box(x,y,z,.06,h,w,.010,TAN);b.box(x+.036,y-.62,z,.014,h*.36,w-.22,.008,TAN2);b.box(x+.036,y+.50,z,.02,.62,.50,.008,TAN2);b.box(x+.046,y+.50,z,.012,.52,.40,.003,GLASS);for(const q of[-.9,0,.9])b.post(HX,y+q-.08,DZ+s*HZ,.030,.16,STEEL,10,.004);b.bar([x+.10,y-.22,DZ+s*.13],[x+.10,y+.10,DZ+s*.13],.014,STEEL,7);for(const q of[-.22,.10])b.bar([x+.03,y+q,DZ+s*.13],[x+.10,y+q,DZ+s*.13],.012,STEEL,6);b.box(x-.036,y,z,.012,h-.12,w-.12,.004,shade(TAN2,.9));if(s>0)b.box(x+.035,y,DZ,.02,h-.04,.07,.004,TAN2);return b}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['tower',tower],['cabin',cabin],['pallet',pallet],['drone_dish',droneDish],['control_room',room],['fittings',fittings],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('container',shape(b=>K.shelter(b,TAN,TAN2)),[[-5.55,S,3.3,PI/2]]);
  copies('basket_wall',shape(b=>K.basketWall(b,5,{seed:7,lip:true})),[[-8.2,S,4.0,PI/2],[-8.2,S,-1.7,PI/2],[-4.6,S,6.93],[-8.2,S+1.4,-1.2,PI/2]]);
  copies('blast_wall',shape(b=>K.blastWall(b)),[...Array(7).keys()].map(i=>[-6.6+i*1.52,S-.02,-6.95]));
  copies('generator',shape(b=>K.generator(b,TAN,TAN2)),[[-6.75,S,-1.4,PI/2],[-6.75,S,-4.5,PI/2]]);
  copies('air_conditioner',shape(b=>{b.at(0,CT+.2,0);K.acUnit(b,TAN,TAN2);b.pop()}),[[-2.7,0,4.0],[-1.0,0,3.7,PI/2],[-5.6,S+2.6-CT-.2,2.0,PI/2]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.6,TAN2)),[[7.9,S,3.0,.3],[3.5,S,-6.7,-.5]]);
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left';return{node:K.hinged(root,mk(shape(b=>leaf(b,s)),''),name,[HX,0,DZ+s*HZ]),name,axis:[0,1,0],limits:s>0?[-105,0]:[0,105],moves:{doors:[[0,0],[1,-105*s]]}}});
  const spin=new THREE.Group();spin.name='radar';spin.position.set(TX+.06,0,TZ);spin.rotation.y=.25;spin.add(mk(shape(aerial),'radar_mesh'));root.add(spin);
  const ink='#1c1b18',put=(t,w,h,x,y,z,r,seed)=>{const d=decal((g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put('RADAR',1.15,.34,TX+DR+.0775,DECK-.12+.0,TZ,PI/2,3);put('15',.55,.42,C[1]+.0465,2.72,C[3]-.65,PI/2,5);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(9.4,0,DZ);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,radars:[{node:spin,name:'radar',axis:'y',speed:.68}]}}
