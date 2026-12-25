// Russian Base Radar: lets the player send up a spy drone. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at older air-search sites: a wide curved lattice reflector with a stack of
// feed horns on a braced mast, box-body vans on trailers, a corrugated generator shelter, a four-spiral drone aerial, fencing and netting.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as D from '../../../core/base-radar.js';

export const meta={
  id:'russia-base-radar',name:'Base Radar',faction:'russia',kind:'building',
  size:{hull:18,width:15},      // our own design size: the concrete slab
  contact:[9,7.5],              // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:24,look:4.2,soft:2.2},
  sources:['https://armsnet.duckdns.org/equipment/79f3b17b-fd92-44a5-ea78-08de6e3c1543','https://citizendium.org/wiki/BAR_LOCK_radar','https://ausairpower.net/APA-Acquisition-GCI.html'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real site. The aerial follows the idea of the P-37: a curved, cut-off reflector fed by a stack of horns, turning 6 times a minute as published',
    'The published aerial is 14 x 4 m. That would reach far over the edge of the base, so this one is 9.6 x 3.4 m, and there is one reflector where the real radar has two',
    'The real radar stands on a trailer. Here it stands on a mast, so it is easy to tell apart',
    'The vans, the mast and everything else are our own estimate, drawn round doors, steps and seats of human size',
    'Only the control van has an inside. The other van and the generator shelter are closed or empty',
    'The drone aerial does not move, and the vans do not drive',
    'Screens and lamps are pale surfaces. They do not give off light, and the pictures on the screens stand still',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),PAN=PAINT.russia.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),{PI,sin,cos,abs}=Math,CAST=on(mix(GRN,CONCRETE,.30,{r:.92,p:.3}),CAST_SHEET),AER=shade(GRN,1.45);

// ---------- the main sizes
const S=.16,MX=-3.4,MZ=-1.4,MT=5.5;                       // slab top, mast, top of the mast
const VA=[1.5,3.75],VB=[.6,-5.35],{L,W,y0,H}=D.VAN;       // middle of the control van and of the equipment van
const AY=8.85,AW=9.6,AH=3.4;                              // reflector: middle, width, height

function slab(b){
  b.prism([[-9,-.7],[9,-.7],[9,.02],[8.4,S],[-8.4,S],[-9,.02]],-7.5,7.5,.03,CONCRETE);
  for(let i=0;i<2;i++)for(let j=0;j<5;j++){const x=5.5+i*1.98,z=-5.7+j*2.85;b.box(x,S+.010,z,1.95,.024,2.82,.010,shade(CONCRETE,.88+((i*3+j*5)%7)*.035));for(const s of[-1,1])b.box(x+s*.7,S+.023,z+s*1.1,.16,.006,.09,.002,DARK)}
  for(const x of[-5.6,-1.0,4.4])b.box(x,S+.001,0,.03,.006,14.9,.001,CONCRETE_DARK);for(const z of[-3.6,1.6])b.box(-2,S+.001,z,12.6,.006,.03,.001,CONCRETE_DARK);
}

// four-legged braced mast on a heavy cast base
function mast(b){
  const o=(r,y)=>[...Array(8).keys()].map(i=>{const a=(i+.5)*PI/4;return[MX+cos(a)*r,y,MZ+sin(a)*r]});b.loft(o(2.25,S-.02),o(2.05,S+.62),.04,CAST);b.loft(o(1.75,S+.60),o(1.65,S+.86),.03,CAST);
  const yb=S+.86,leg=(i,t)=>{const a=(i+.5)*PI/2,r=1.42-.62*t;return[MX+cos(a)*r,yb+(MT-yb)*t,MZ+sin(a)*r]};
  for(let i=0;i<4;i++){const p=leg(i,0);b.box(p[0],yb+.03,p[2],.46,.06,.46,.008,GRN2);for(const s of[-1,1])for(const q of[-1,1])b.post(p[0]+s*.17,yb+.05,p[2]+q*.17,.02,.06,STEEL,6,.003);b.bar(leg(i,.01),leg(i,1),.085,GRN,12);const T=[.03,.28,.52,.76,.98];for(let k=0;k<4;k++){b.bar(leg(i,T[k]),leg(i+1,T[k+1]),.030,GRN2,6);b.bar(leg(i+1,T[k]),leg(i,T[k+1]),.030,GRN2,6);b.bar(leg(i,T[k+1]),leg(i+1,T[k+1]),.040,GRN2,6);const q=leg(i,T[k+1]);b.at(...q).box(0,0,0,.20,.22,.20,.02,GRN2).pop()}}
  // ring platform with a railing, ladder, turntable bearing, cables down the middle
  b.post(MX,MT-.04,MZ,1.55,.07,shade(DARK,1.1),30,.01);b.post(MX,MT-.16,MZ,1.58,.13,GRN2,30,.012);const R=[...Array(13).keys()].map(i=>{const a=PI*.02+i/12*PI*1.72+PI*.12;return[MX+cos(a)*1.48,MT+.03,MZ+sin(a)*1.48]});K.railing(b,R,GRN2,{kick:false,gap:2});
  b.at(MX+1.30,0,MZ-.55,0,PI/2-.0,0);K.ladder(b,S+.95,MT+1.05,GRN2,{w:.42,cage:2.9});b.pop();b.post(MX,MT+.02,MZ,.62,.16,GRN2,30,.015);b.post(MX,yb,MZ,.22,MT-yb,GRN2,18,.01);for(let i=0;i<5;i++)K.line(b,[[MX+.24*cos(i*.4),MT-.2,MZ+.26*sin(i*.4)+.05],[MX+.26*cos(i*.4),yb+.1,MZ+.28*sin(i*.4)+.05]],.024,i%2?RUB:STRAP,5);
  b.box(MX-.1,yb+.55,MZ-.95,.8,1.0,.40,.03,GRN);onWall(b,'left',MX-.1,yb+.6,MZ-1.15,b=>{b.box(0,0,.01,.62,.74,.02,.006,GRN2);b.bar([.2,-.1,.04],[.2,.1,.04],.012,STEEL,5)});
}

// control van: racks on the left, green round screens on the right, a big one at the back
function controlVan(b){
  b.at(VA[0],0,VA[1]);D.vanBody(b,GRN,GRN2,{hollow:true});const x0=-1.95,x1=L/2-.02,n=5,st=(x1-x0)/n,z=W/2-.085,f=y0+.105,h=y0+H-.09,lin=mix(shade(GRN,1.7),WHT,.38,{r:.95,m:0,p:0}),Q=(m,q=.75)=>shade(m,q);
  for(let i=0;i<n;i++){const x=x0+(i+.5)*st,q=.42+.13*i;b.box(x,f,0,st-.004,.014,z*2,.002,shade(DARK,q*1.5));b.box(x,h,0,st-.004,.03,z*2-.4,.003,shade(lin,q*.8));for(const s of[-1,1])b.box(x,(f+h)/2-.10,s*z,st-.008,h-f-.2,.02,.003,shade(lin,q))}
  b.box(x0,(f+h)/2,0,.04,h-f,z*2,.004,shade(lin,.45));onWall(b,'front',x0+.03,f+1.16,.42,b=>D.screen(b,.82,.82,{ring:true,seed:3,trace:D.GREENTRACE,body:Q(GRN2)}));onWall(b,'front',x0+.03,f+1.28,-.55,b=>D.screen(b,.55,.42,{seed:12,trace:D.GREENTRACE,body:Q(GRN2)}));onWall(b,'front',x0+.03,f+.32,0,b=>b.box(0,0,.14,1.9,.62,.28,.02,Q(GRN,.7)));
  onWall(b,'left',.35,f,z-.02,b=>D.consoleDesk(b,3.4,4,Q(GRN,1),{ring:true,seed:60}));for(let i=0;i<4;i++)onWall(b,'right',-1.35+i*.74,f,-z+.02,b=>D.rack(b,Q(GRN2,.95),{w:.68,h:1.72,d:.40,seed:i+70}));
  for(const x of[-.75,.3,1.4]){b.at(x,f,-.02,0,PI+x*.1,0);D.seat(b,Q(OLV));b.pop()}b.at(.4,h-.02,-.15);K.striplight(b,2.6);b.pop();onWall(b,'right',2.35,f+1.25,-z+.02,b=>{b.box(0,0,.05,.40,.55,.10,.01,Q(GRN2));for(let i=0;i<6;i++)b.box(-.10+(i%3)*.10,.12-(i>2)*.18,.105,.05,.08,.02,.003,i===2?RED:DARK)});b.pop();
  // door frame and steps
  const x=VA[0]+L/2;for(const s of[-1,1])b.box(x+.012,y0+.96,VA[1]+s*(W/2-.10),.05,1.90,.18,.010,GRN2);b.box(x+.012,y0+H-.13,VA[1],.05,.22,W-.46,.010,GRN2);
  b.at(x+1.32,0,VA[1],0,PI,0);K.stairs(b,5,GRN2,DARK,{rise:.215,run:.22,w:1.5});b.pop();b.box(x+.10,y0-.02,VA[1],.24,.05,1.5,.008,DARK);
  onWall(b,'front',x+.03,y0+H-.12,VA[1]-.92,b=>{b.box(0,0,.05,.13,.13,.10,.02,DARK);b.box(0,0,.105,.09,.09,.02,.01,K.LAMP)});
}
const HX=VA[0]+L/2+.10,DWH=1.02,DH=1.835;
function leaf(b,s){const w=DWH-.012,z=VA[1]+s*(w/2+.006),y=y0+.105+DH/2,x=VA[0]+L/2+.065;b.box(x,y,z,.05,DH,w,.012,GRN);b.box(x+.028,y-.48,z,.014,.62,w-.20,.008,GRN2);K.beam(b,[x+.03,y-.10,z-.40],[x+.03,y-.10,z+.40],.06,.02,GRN2,[1,0,0],.004);b.box(x+.028,y+.44,z,.02,.44,.56,.010,GRN2);b.box(x+.038,y+.44,z,.012,.34,.46,.003,GLASS);for(const q of[-.65,0,.65])b.post(HX,y+q-.06,VA[1]+s*DWH,.024,.12,STEEL,9,.003);
  b.bar([x+.075,y-.22,VA[1]+s*.13],[x+.075,y+.06,VA[1]+s*.13],.013,STEEL,6);for(const q of[-.22,.06])b.bar([x+.02,y+q,VA[1]+s*.13],[x+.075,y+q,VA[1]+s*.13],.011,STEEL,5);b.box(x-.03,y,z,.012,DH-.10,w-.10,.004,shade(GRN2,1.1));if(s>0)b.box(x+.03,y,VA[1],.016,DH-.03,.06,.004,GRN2);return b}

// aerial that talks to the drone: four wire spirals on a plate beside a small dish, on a tripod with sandbags
function droneAerial(b){
  const h=2.9;b.at(6.5,S,-2.6);for(let i=0;i<3;i++){const a=i/3*2*PI+.55;b.bar([cos(a)*1.35,.08,sin(a)*1.35],[cos(a)*.10,h-.75,sin(a)*.10],.048,GRN2,9);b.bar([cos(a)*.85,.95,sin(a)*.85],[0,.70,0],.024,GRN2,6);b.post(cos(a)*1.35,0,sin(a)*1.35,.20,.08,DARK,16,.01);b.at(cos(a)*1.32,.20,sin(a)*1.32,0,-a,0).bag(0,0,0,.32,.20,.55,shade(CAN2,1.15),i+3,10).pop()}
  b.post(0,.55,0,.10,h-.90,GRN,16,.01);b.post(0,h-.42,0,.22,.20,GRN2,22,.014);b.at(0,h,0,0,-.30,0);b.box(0,-.06,0,.36,.30,.46,.03,GRN);b.at(0,.12,0,0,0,.50);b.at(0,.02,0,0,PI/2,0).cyl(-1.35,1.35,.055,GRN2,12,.008).pop();
  b.box(.18,0,.82,.05,1.25,1.25,.012,GRN2);for(const s of[-1,1])b.box(.13,0,.82+s*.35,.06,1.2,.06,.006,DARK);for(const s of[-1,1])for(const q of[-1,1]){const Y=s*.31,Z=.82+q*.31,T=6.5,P=[];for(let k=0;k<=52;k++){const a=k/52*T*2*PI;P.push([.24+1.35*k/52,Y+cos(a)*.135,Z+sin(a)*.135])}b.tube(P,.013,shade(MAT.brass,.75),4,104);b.bar([.2,Y,Z],[1.60,Y,Z],.018,shade(WHT,.7),6);for(let k=0;k<5;k++)b.box(.40+k*.27,Y,Z,.02,.27,.02,.003,shade(WHT,.7));b.at(.205,Y,Z).cyl(0,.012,.24,shade(STEEL,1.3),22,.003).pop()}
  b.at(.42,0,-.78);K.dish(b,.72,AER,GRN2);b.pop();b.box(-.42,0,0,.5,.30,.50,.03,DARK);b.pop();b.pop();b.pop();D.cables(b,[[6.1,-1.6],[5.4,-.6],[4.5,.8],[3.8,1.9],[3.4,2.7]],3,S+.03);
}

function yard(b){
  const c=(x,y,z,w,h,d,m,r)=>{b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()};
  c(-6.6,0,-5.2,1.2,.6,.7,OLV,.1);c(-6.6,.6,-5.2,.9,.4,.55,GRN2,-.1);c(-7.5,0,-4.9,.8,.5,.6,CAN2,-.2);c(7.3,0,6.4,1.1,.55,.7,OLV,.1);c(7.35,.55,6.4,.8,.4,.5,GRN2,-.05);c(-.9,0,.95,1.0,.5,.6,OLV,-.08);
  b.at(.7,S,.4,0,.35,0);D.cableDrum(b,.62,.62);b.pop();b.at(1.9,S,.1,0,-.5,0);D.cableDrum(b,.48,.5);b.pop();for(const[x,z]of[[-7.9,1.6],[-7.3,1.9],[-7.75,2.25]])K.barrel(b,x,S,z,GRN);for(let i=0;i<4;i++){b.at(-5.0+i*.21,S,-5.6,0,PI/2,0);K.jerryCan(b,i%2?OLV:shade(OLV,.8));b.pop()}
  // cables from the shelter and the mast to the vans, on low trestles
  D.cables(b,[[-4.2,4.3],[-3.0,3.9],[-2.2,3.4],[-1.4,3.2]],3,S+.03);D.cables(b,[[-2.0,-.4],[-1.0,.9],[-.8,1.9],[-.4,2.6]],4,S+.03);D.cables(b,[[-2.4,-2.9],[-1.6,-3.6],[-.8,-4.1],[-.5,-4.3]],3,S+.03);
  K.sandbags(b,[[4.7,-4.7],[8.1,-4.7],[8.1,-1.0]],5,{y:S,seed:19,mat:on(shade(CAN2,1.15),CANVAS)});
  // whip aerials on a pole mast away from the turning aerial, with stays
  b.at(5.6,S,6.6);b.post(0,0,0,.22,.12,CONCRETE,16,.02);b.post(0,.1,0,.055,7.2,GRN2,12,.01);for(const[y,l,a]of[[7.1,.8,.3],[6.3,1.0,.3]]){b.at(0,y,0,0,a,0);b.bar([-l,0,0],[l,0,0],.018,STEEL,6);for(const s of[-1,1]){b.post(s*l,-.5,0,.020,1.0,shade(WHT,.7),7,.005);b.post(s*l,-.05,0,.034,.10,DARK,8)}b.pop()}for(const a of[.6,2.6,4.7])b.bar([0,6.0,0],[cos(a)*1.6,.03,sin(a)*.8],.006,STEEL,4);b.box(0,1.2,.10,.34,.45,.16,.015,GRN);b.pop();
}

// turning aerial: machinery house, curved lattice reflector, stack of feed horns. Drawn about its own mast, facing +x
function aerial(b){
  const m=MT+.18;b.post(0,m,0,.55,.14,DARK,28,.012);b.box(-.25,m+.24,0,2.5,.20,1.7,.02,GRN2);b.prism([[-1.45,m+.34],[.70,m+.34],[.70,m+1.15],[.45,m+1.35],[-1.30,m+1.35],[-1.45,m+1.20]],-.80,.80,.03,GRN);for(const s of[-1,1])onWall(b,s>0?'right':'left',-.5,m+.85,s*.80,b=>K.louvre(b,1.0,.5,DARK,GRN2));onWall(b,'back',-1.45,m+.36,.35,b=>{b.box(0,.42,.015,.55,.78,.03,.01,GRN2);b.bar([.18,.35,.05],[.18,.52,.05],.010,STEEL,5)});
  const f=(u,v)=>{const z=(u-.5)*AW,y=(v-.5)*AH;return[.05+z*z/17+y*y/11,AY+y+.10*v,z]},edge=.30,U=30,V=16; // the corners are cut away, as on the real reflector
  const vr=u=>{const k=Math.max(0,abs(u-.5)*2-.62)/.38;return edge*k},g=(u,t)=>{const k=vr(u);return f(u,k+(1-2*k)*t)},pt=(p,d)=>[p[0]-d,p[1],p[2]];
  for(let i=0;i<=U;i++)b.tube([0,.25,.5,.75,1].map(t=>g(i/U,t)),i%6?.018:.030,i%6?AER:GRN,i%6?4:6,8);for(let j=0;j<=V;j++)b.tube([...Array(17).keys()].map(i=>g(i/16,j/V)),j%V?.014:.050,j%V?AER:GRN,j%V?4:8,32);for(const u of[0,1])b.tube([0,.5,1].map(t=>g(u,t)),.045,GRN,8,8);
  // fine mesh behind the bars
  for(let j=0;j<V;j++)b.tube([...Array(13).keys()].map(i=>pt(g(i/12,(j+.5)/V),.012)),.008,GRN2,3,24);
  // backing truss: two deep beams along the back, ribs, diagonals
  const back=(u,t)=>{const p=g(u,t);return[p[0]*.72-.62,p[1],p[2]]};for(const t of[.22,.78]){b.tube([...Array(13).keys()].map(i=>back(.06+i*.88/12,t)),.040,GRN,7,28);for(let i=0;i<=12;i++){const u=.06+i*.88/12;b.bar(back(u,t),g(u,t),.018,GRN2,5);if(i<12){const w=.06+(i+1)*.88/12;b.bar(i%2?back(u,t):g(u,t),i%2?g(w,t):back(w,t),.016,GRN2,5)}}}
  for(let i=0;i<=12;i+=2){const u=.06+i*.88/12;b.bar(back(u,.22),back(u,.78),.028,GRN2,6);if(i<12)b.bar(back(u,i%4?.22:.78),back(u+.88/6,i%4?.78:.22),.022,GRN2,5)}
  // posts from the machinery house to the truss
  for(const s of[-1,1]){const p=back(.5+s*.073,.22),q=back(.5+s*.073,.78);K.beam(b,[-.62,m+1.3,s*.62],[q[0],q[1],q[2]],.14,.14,GRN2,[0,0,1],.01);b.bar([.5,m+1.2,s*.68],p,.045,GRN2,8);b.bar([-1.25,m+1.3,s*.6],q,.040,GRN2,7);const o=back(.5+s*.28,.22);b.bar([-.4,m+1.3,s*.7],o,.036,GRN2,7)}
  // boom out to the feed: a column of six horns looking back at the reflector
  const fx=3.7,fy=AY-.05;for(const s of[-1,1]){b.bar([.68,m+.5,s*.55],[fx,fy-1.15,s*.16],.042,GRN2,8);b.bar([.68,m+1.1,s*.55],[fx+.05,fy-.80,s*.16],.030,GRN2,7);b.bar([.65,m+.45,s*.55],[2.2,m+1.02,-s*.38],.020,GRN2,5)}b.box(fx+.16,fy,0,.14,2.5,.46,.02,GRN);
  for(let i=0;i<6;i++){const y=fy-.98+i*.39,q=(k,x,h=k)=>[[x,y-h,-k],[x,y+h,-k],[x,y+h,k],[x,y-h,k]];b.loft(q(.06,fx+.08),q(.21,fx-.34,.165),.008,shade(GRN,1.15));b.box(fx-.343,y,0,.008,.28,.36,.002,HOLE);b.tube([[fx+.22,y,.10],[fx+.40,y-.04,.10],[fx+.42,y-.3,.06],[fx+.30,fy-1.15,.03]],.026,STEEL,5,10)}
  b.tube([[fx+.28,fy-1.2,0],[2.6,m+1.0,0],[1.5,m+.62,0],[.7,m+.55,0]],.05,RUB,7,14);for(const s of[-1,1])b.bar([fx+.16,fy+1.2,s*.15],g(.5+s*.12,.98),.018,STEEL,5);
  for(const u of[.03,.97]){const p=g(u,1);b.post(p[0],p[1],p[2],.045,.13,RED,10,.02)}
  // small identification aerial on top, a row of rods
  b.bar([.2,AY+AH/2+.45,-1.5],[.2,AY+AH/2+.45,1.5],.03,GRN2,7);for(const s of[-1,1])b.bar([.2,AY+AH/2+.45,s*.7],g(.5+s*.073,1),.024,GRN2,6);for(let i=0;i<7;i++){const z=-1.44+i*.48;b.bar([.2,AY+AH/2+.45,z],[.75,AY+AH/2+.45,z],.014,AER,5);for(const x of[.42,.72])b.bar([x,AY+AH/2+.22,z],[x,AY+AH/2+.68,z],.012,shade(WHT,.62),5)}
}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['mast',mast],['control_van',controlVan],['drone_aerial',droneAerial],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('van_trailer',shape(b=>D.vanChassis(b,GRN,GRN2)),[[VA[0],S-.0,VA[1]],[VB[0],S-.0,VB[1]]]);copies('equipment_van',shape(b=>{D.vanBody(b,GRN,GRN2);onWall(b,'front',L/2,y0+.10,0,b=>{b.box(0,.92,.02,.86,1.72,.05,.02,GRN2);b.box(0,.92,.05,.74,1.58,.02,.01,GRN);b.bar([.30,.85,.10],[.30,1.05,.10],.012,STEEL,5)});for(let i=0;i<4;i++)b.box(L/2+.22+.0*i,y0-.10-i*.24,0,.24,.03,.6,.006,DARK);for(const s of[-1,1])b.bar([L/2+.22,y0+.02,s*.30],[L/2+.22,y0-.84,s*.30],.016,GRN2,6);for(const s of[-1,1])b.bar([L/2,y0+.02,s*.30],[L/2+.22,y0+.02,s*.30],.016,GRN2,6)}),[[VB[0],S,VB[1]]]);
  copies('fence_panel',shape(b=>K.fencePanel(b)),[[-7.0,S,-7.15],[-3.98,S,-7.15],[-.96,S,-7.15],[2.06,S,-7.15],[-8.35,S,-5.4,PI/2],[-8.35,S,-2.38,PI/2],[-8.35,S,.64-.0,PI/2]]);
  copies('blast_wall',shape(b=>K.blastWall(b,{mat:CAST})),[-2.6,-1.08,.44,1.96,3.48].map(x=>[x,S-.02,6.55]));
  copies('generator',shape(b=>K.generator(b,GRN,GRN2)),[[-6.1,S,4.8]]);copies('shed',shape(b=>K.archShed(b,4.0,1.62,GRN,GRN2,36)),[[-6.1,S,4.8]]);
  copies('tank_tooth',shape(b=>K.tooth(b)),[[8.0,S-.02,.55,.1],[8.0,S-.02,-6.3,-.1],[6.6,S-.02,-6.4,.05]]);
  copies('air_conditioner',shape(b=>{b.at(0,y0+H,0);K.acUnit(b,GRN,GRN2);b.pop()}),[[VA[0]+1.55,S,VA[1],PI/2],[VB[0]+1.5,S,VB[1],PI/2]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.6,GRN2)),[[8.0,S,5.4,.3],[4.6,S,-6.8,-.4]]);
  root.add(mk(shape(b=>{const f=(u,v)=>[-2.7+4.2*u,4.35-.75*abs(v-.45)-.28*sin(u*2*PI)**2,-7.0+v*3.5];K.camoNet(b,f,[CAN2,OLV,GRN,PAN],{n:1900,seed:9});for(const u of[0,.5,1])for(const v of[0,1]){const p=f(u,v);b.bar([p[0],S,p[2]],[p[0],p[1]+.05,p[2]],.03,GRN2,7)}}),'net'));
  // both vans stand on the slab: the control van is drawn from the slab up, like the copies
  const van=root.getObjectByName('control_van');van.position.y=S;
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left',node=K.hinged(root,mk(shape(b=>leaf(b,s)),''),name,[HX,0,VA[1]+s*DWH]);node.position.y=S;return{node,name,axis:[0,1,0],limits:s>0?[-105,0]:[0,105],moves:{doors:[[0,0],[1,-105*s]]}}});
  const spin=new THREE.Group();spin.name='radar';spin.position.set(MX,0,MZ);spin.rotation.y=.30;spin.add(mk(shape(aerial),'radar_mesh'));root.add(spin);
  const ink='#c9c4b2',put=(f,w,h,x,y,z,r,seed)=>{const d=decal(f,w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)},text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  put(text('РЛС-2'),.95,.36,VA[0]-.5+.0,S+y0+.45,VA[1]+W/2+.0015,0,3);put((g,w,h)=>{g.fillStyle=ink;g.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?.19:.48;g.lineTo(w/2+cos(a)*r*w,h/2+sin(a)*r*h)}g.fill()},.55,.55,VB[0]-L/2-.0015,S+y0+1.2,VB[1],-PI/2,9);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(9.4,0,VA[1]);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,radars:[{node:spin,name:'radar',axis:'y',speed:.63}]}}
