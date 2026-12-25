// USA Machine Gun Nest. x forward, y up, z right, metres.
// Our own design round a real gun: the .50 calibre M2HB on its M3 tripod, set on a table of sandbags and planks so the man behind it
// can stand, with a curved double sandbag wall in front and a net on poles over the way in.
import * as THREE from 'three';
import {PAINT,MAT} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import {bagRing,firingTable,duckboard,belt,cases,ammoCan,spade,TIMBER} from '../../../core/base-machine-gun-nest.js';

export const meta={
  id:'usa-machine-gun-nest',name:'Machine Gun Nest',faction:'usa',kind:'building',
  what:'Machine gun nest. Heavy gun behind sandbags',place:140,
  size:{hull:5.6,width:5.6},   // our own design size: the packed earth with everything on it
  contact:[2.75,2.75],         // half length and half width of the cleared ground
  shelter:[0,-5],              // no running gear to keep dark
  view:{close:6.2,look:1.1,soft:1.1},
  gun:{length:1.654,barrel:1.143,turn:60,tip:[-5,12]}, // M2HB, published metres. turn and tip in degrees
  sources:['https://inetres.com/gp/military/infantry/mg/M2.html','https://en.wikipedia.org/wiki/M3_tripod','https://man.fas.org/dod-101/sys/land/m2-50cal.htm'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'The gun follows its published length (1.654 m) and barrel (1.143 m). Its smaller parts are drawn by eye',
    'The tripod stands with its legs pushed in, so it is smaller than its published size with the legs out (1.93 x 1.56 m)',
    'The screw that locks the gun to the bar between the back legs is left out: the gun is shown free to swing',
    'The ammunition can hangs on the gun and turns with it. The belt does not move',
    'The nest itself is an original design with sizes of our own',
    'No gunner is shown. The net does not move in the wind',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,gunmetal:GUN,headLight:WHT}=MAT;
const BAGCLOTH=on(K.SANDBAG,CANVAS);
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,EARTH}=K,{PI,cos,sin}=Math,GUN2=shade(GUN,1.45,{r:.52,m:.55}),GUN3=shade(GUN,.75,{r:.6}),CAN=shade(OLV,.95,{r:.7});

// ---------- the main sizes
const S=.10,TT=S+1.01,PX=.72,HEAD=TT+.235,PY=TT+.30,B=.07; // floor, table top, tripod post, top of its head, gun hinge, barrel above the hinge
const ring=(r,y,n=28)=>[...Array(n).keys()].map(i=>{const a=i/n*2*PI;return[cos(a)*r,y,sin(a)*r]});

function ground(b){b.loft(ring(2.78,-.6),ring(2.78,.02),.02,EARTH);b.loft(ring(2.78,.019),ring(2.60,S),.02,EARTH);
  b.at(-1.35,S-.01,0);duckboard(b,2.3,.95);b.pop();for(const s of[-1,1]){b.at(-.42,S-.01,s*.78,0,PI/2,0);duckboard(b,.60,.55);b.pop()}}
function walls(b){
  bagRing(b,{R:2.02,a0:-2.25,a1:2.25,rows:8,y:S-.02,seed:3,mat:BAGCLOTH});bagRing(b,{R:2.36,a0:-2.18,a1:2.18,rows:7,y:S-.02,seed:11,lean:.016,mat:BAGCLOTH});
  // one more course at the sides, laid across both rows, and a footing in front
  bagRing(b,{R:2.12,a0:.95,a1:2.0,rows:1,y:S+8*.128-.05,seed:21,across:true,mat:BAGCLOTH});bagRing(b,{R:2.12,a0:-2.0,a1:-.95,rows:1,y:S+8*.128-.05,seed:27,across:true,mat:BAGCLOTH})}
function table(b){firingTable(b,PX-.95,PX+.78,.74,S-.01,TT-S+.01,{seed:5});
  for(const[x,z,r]of[[PX+.55,.16,.3],[PX-.76,.62,1.2],[PX-.76,-.62,1.9]])b.at(x,TT+.055,z,0,r,0).bag(0,0,0,.40,.13,.24,shade(BAGCLOTH,.95),x*9,20).pop()}
function tripod(b){
  // head, front leg, two trail legs with their sleeves and shoes, and the traversing bar between them
  const h=[PX,TT+.17,0];b.post(PX,TT+.115,0,.042,.120,GUN2,20,.008);b.post(PX,TT+.10,0,.052,.035,GUN3,20,.006);b.box(PX-.01,TT+.155,0,.13,.055,.10,.012,GUN2);
  const tube=(a,c,k)=>{const at=t=>a.map((v,i)=>v+(c[i]-v)*t);b.bar(a,at(k),.0235,GUN2,12);b.bar(at(k-.02),c,.0185,shade(GUN2,.9),12);b.bar(at(k-.045),at(k+.03),.030,GUN3,12);const m=at(k-.005);b.bar([m[0],m[1]+.02,m[2]],[m[0],m[1]+.030,m[2]],.006,STEEL,6);b.bar([m[0]-.025,m[1]+.030,m[2]],[m[0]+.025,m[1]+.030,m[2]],.006,STEEL,6)};
  tube([PX+.04,TT+.155,0],[PX+.47,TT+.025,0],.55);for(const s of[-1,1])tube([PX-.05,TT+.155,s*.035],[PX-.86,TT+.025,s*.50],.62);
  const shoe=(x,z,r)=>{b.at(x,TT+.012,z,0,r,0);b.box(0,0,0,.12,.016,.09,.005,GUN3);b.box(.02,.022,0,.05,.034,.045,.008,GUN2);b.pop()};shoe(PX+.485,0,0);for(const s of[-1,1])shoe(PX-.875,s*.508,s*.55);
  const by=TT+.092,bx=PX-.445,bz=.262;b.box(bx,by,0,.026,.030,bz*2,.004,GUN2);for(let i=0;i<25;i++)b.box(bx-.0135,by+.004,-.24+i*.02,.003,.016,.0035,.0005,STEEL);for(const s of[-1,1])b.post(bx,by-.028,s*bz,.026,.056,GUN3,14,.006);
}
// the fork on the post that the gun hangs in. It turns about the post
function pintle(b){b.post(PX,HEAD-.012,0,.034,.026,GUN,18,.005);for(const s of[-1,1])b.prism([[PX-.030,HEAD+.008],[PX+.030,HEAD+.008],[PX+.024,PY+.020],[PX,PY+.028],[PX-.024,PY+.020]],s*.056-.006,s*.056+.006,.003,GUN2);b.box(PX,HEAD+.012,0,.07,.016,.124,.004,GUN2);
  b.at(PX,PY,-.078,0,-PI/2,0).cyl(0,.156,.0095,STEEL,12,.003).pop();b.bar([PX,PY,.078],[PX+.03,PY-.03,.086],.004,STEEL,5)}
// the gun, drawn about its hinge and then moved up to it, so its points are measured from the ground
function m2(b){
  b.at(PX,PY,0);const w=.043;
  // receiver: side plates on a body, rivets, bottom plate
  b.box(-.200,B-.012,0,.520,.128,w*2-.012,.004,GUN);for(const s of[-1,1]){b.box(-.200,B-.014,s*(w-.003),.518,.120,.008,.003,GUN2);for(const[x,y]of[[-.44,.03],[-.44,-.05],[-.36,-.055],[-.24,-.055],[-.12,-.058],[.03,.03],[.03,-.05],[-.02,-.058],[-.30,.035]])b.at(x,B+y,s*(w+.001),0,-PI/2*s,0).cyl(-.002,.003,.0065,GUN3,8,.001).pop()}
  b.box(-.20,B-.080,0,.50,.010,.070,.003,GUN3);b.box(.012,B-.090,0,.055,.030,.076,.005,GUN2);b.box(-.345,B-.092,0,.045,.022,.040,.004,GUN2);
  // feed cover with its rounded front, ribs and latch, then the top plate and rear sight
  b.prism([[-.235,B+.050],[.056,B+.050],[.056,B+.066],[.044,B+.080],[.010,B+.087],[-.215,B+.087],[-.235,B+.074]],-.050,.050,.005,GUN2);for(const x of[-.17,-.11,-.05])b.box(x,B+.089,0,.030,.008,.078,.003,GUN);b.at(.047,B+.060,-.056,0,-PI/2,0).cyl(0,.112,.009,STEEL,12,.002).pop();b.box(-.226,B+.090,.018,.026,.014,.052,.004,STEEL);
  b.box(-.345,B+.056,0,.215,.012,.080,.003,GUN2);b.box(-.300,B+.070,0,.085,.018,.046,.004,GUN);for(const s of[-1,1])b.box(-.310,B+.108,s*.017,.006,.070,.006,.0015,STEEL);b.box(-.310,B+.141,0,.006,.006,.040,.0015,STEEL);b.box(-.310,B+.105,0,.009,.012,.036,.002,STEEL);b.at(-.300,B+.076,.024,0,-PI/2,0).cyl(0,.018,.011,STEEL,12,.002).pop();
  // feedway on the left, open towards the belt, and the case chute below
  b.box(-.060,B+.020,-.056,.150,.010,.030,.002,GUN3);b.box(-.060,B+.056,-.056,.150,.008,.030,.002,GUN2);for(const x of[-.133,.013])b.box(x,B+.038,-.056,.006,.040,.030,.001,GUN2);b.box(-.060,B+.038,-.0455,.138,.026,.004,.001,HOLE);b.box(-.060,B+.038,.0455,.138,.026,.004,.001,HOLE);
  // right side: slot and pull handle for the bolt
  b.box(-.235,B+.004,.0475,.255,.014,.003,.001,HOLE);b.box(-.255,B-.012,.052,.260,.020,.010,.003,GUN2);b.box(-.135,B-.004,.060,.030,.034,.018,.004,GUN3);b.at(-.135,B+.002,.064,0,-PI/2,0).lathe([[0,.008],[.018,.0075],[.026,.013],[.080,.0145],[.090,.010],[.092,0]],14,GUN).pop();
  // back plate, buffer tube, two grips in their frame, thumb trigger
  b.box(-.468,B-.012,0,.018,.140,.092,.005,GUN2);b.cyl(-.515,-.470,.022,GUN,18,.004);b.cyl(-.522,-.512,.015,STEEL,14,.002);for(const y of[-.070,.056])b.prism([[-.550,B+y-.007],[-.474,B+y-.007],[-.474,B+y+.007],[-.550,B+y+.007]],-.064,.064,.004,GUN3);
  for(const s of[-1,1])b.at(-.532,B-.064,s*.052,0,0,PI/2).lathe([[0,.012],[.012,.0165],[.045,.0175],[.075,.0165],[.105,.0155],[.114,.012]],16,shade(MAT.brass,.42,{r:.8,m:0})).pop();
  b.box(-.488,B-.028,0,.008,.022,.066,.003,STEEL);for(const s of[-1,1])b.box(-.490,B-.018,s*.026,.007,.034,.020,.003,STEEL);b.box(-.480,B+.066,0,.022,.018,.040,.004,GUN3);
  // slotted barrel jacket
  const J=(x0,x1)=>b.at(0,B,0).cyl(x0,x1,.0335,GUN2,24,.003).pop();J(.056,.325);b.at(0,B,0).cyl(.056,.082,.040,GUN,24,.004).cyl(.308,.330,.0365,GUN,24,.003).pop();
  for(let i=0;i<5;i++)for(let k=0;k<8;k++){const a=(k+(i%2)*.5)*PI/4;b.at(.112+i*.041,B,0,a,0,0).at(0,.0325,0,0,0,PI/2).cyl(0,.0018,.0088,HOLE,10,.0003).pop().pop()}
  b.box(.070,B+.046,0,.022,.018,.030,.003,GUN);b.box(.070,B+.068,0,.004,.034,.004,.001,STEEL);b.tube([[.070,B+.052,-.014],[.070,B+.082,-.013],[.070,B+.092,0],[.070,B+.082,.013],[.070,B+.052,.014]],.0025,GUN2,5,12); // front sight in its hood
  // heavy barrel, muzzle at 1.104 m ahead of the hinge, and its carrying handle
  b.at(0,B,0).lathe([[.325,.0245],[.46,.0245],[.50,.0225],[.90,.0190],[1.050,.0185],[1.056,.0205],[1.098,.0205],[1.104,.0185],[1.104,.0072],[1.03,.0066],[1.03,0]],26,GUN,[GUN,GUN,GUN,GUN,GUN,GUN,GUN,STEEL,HOLE,HOLE]).pop();
  b.at(0,B,0).cyl(.395,.425,.031,GUN2,20,.004).pop();b.tube([[.410,B+.026,0],[.410,B+.058,.004],[.412,B+.082,.022],[.414,B+.088,.040]],.0055,GUN2,7,12);b.at(.352,B+.089,.042).lathe([[0,.010],[.006,.0135],[.060,.0150],[.114,.0135],[.120,.010]],14,shade(MAT.brass,.42,{r:.8,m:0})).pop();
  // ammunition can on its tray to the left, with the belt climbing out of it into the feedway
  const cz=-.225,cy=B-.215;b.box(-.055,cy-.006,cz,.30,.010,.17,.003,GUN3);for(const x of[-.15,.04])K.line(b,[[x,cy-.004,cz+.07],[x,B-.075,-.045]],.0065,GUN2,6);b.box(-.055,cy+.025,cz-.082,.30,.055,.006,.002,GUN3);b.at(-.055,cy,cz);ammoCan(b,CAN,{open:true});b.pop();
  belt(b,[[cy+.150,cz-.045],[cy+.195,cz-.035],[cy+.224,cz-.005],[cy+.232,cz+.035],[B+.036,-.120],[B+.038,-.085],[B+.038,-.050]],-.118);
  b.pop()}
function stores(b){
  // cans of ammunition, one open on the table with its belt laid out, spent cases and links
  b.at(PX-.40,TT,-.58,0,.12,0);ammoCan(b,CAN);b.pop();b.at(PX+.02,TT,-.62,0,-.05,0);ammoCan(b,CAN);b.pop();b.at(PX-.02,TT,.60,0,.2,0);ammoCan(b,CAN);b.pop();
  cases(b,PX-.12,TT,.24,.34,.26,46,{seed:4});cases(b,-.62,S+.055,.42,.50,.42,60,{seed:8});cases(b,PX-.30,TT,-.10,.22,.16,14,{seed:12});
  for(const[x,z,y,r]of[[-.35,-1.45,0,.3],[-.05,-1.55,0,.15],[-.20,-1.50,.20,.2],[.26,-1.52,0,-.1],[.10,-1.53,.20,.02]]){b.at(x,S+y,z,0,r,0);ammoCan(b,shade(CAN,.9+y*.6));b.pop()}
  b.at(-.05,S,1.50,0,-.2,0);K.crate(b,.78,.34,.42,OLV);b.pop();b.at(-.02,S+.35,1.50,0,-.12,0);K.crate(b,.66,.26,.36,CAN2);b.pop();b.at(-1.10,S,1.42,0,.7,0);K.jerryCan(b,shade(OLV,.9));b.pop();b.at(-1.30,S,1.22,0,.75,0);K.jerryCan(b,TAN2);b.pop();
  // field radio on the wall, range card, spare barrel in its rest, spade
  b.at(-.75,S+1.13,-1.90,0,.35,0);b.box(0,.11,0,.30,.22,.10,.012,CAN2);b.box(0,.225,0,.24,.014,.08,.004,DARK);for(const x of[-.08,.02,.09])b.post(x,.23,0,.012,.022,DARK,10,.003);b.post(-.12,.23,.02,.008,.85,DARK,6,.002);b.pop();
  b.at(PX-.62,TT+.006,.40,0,.3,0).box(0,0,0,.21,.006,.28,.002,TIMBER).box(0,.005,0,.18,.003,.25,.001,WHT).pop();
  b.at(-.55,S+.03,-1.02,0,-.12,.02);for(const x of[.12,.80])b.box(x,.03,0,.05,.10,.14,.006,TIMBER);b.at(0,.105,0).lathe([[0,.017],[.02,.022],[.30,.0245],[.42,.0225],[1.0,.0185],[1.09,.0205],[1.143,.0195],[1.143,.007],[1.10,0]],20,GUN).pop();b.pop();
  b.at(-1.62,S+.10,-1.35,.12,.8,.08);spade(b);b.pop();
}
const roof=(u,v)=>{const x=-2.55+2.45*u,z=-1.75+3.5*v;return[x,2.30+.20*u-.22*sin(PI*u)*(.6+.4*cos(v*4*PI))-.16*sin(PI*v)*(1-.4*u)+.05*cos(v*4*PI),z]};
function net(b){
  K.camoNet(b,roof,[CAN2,CANV,TAN2,OLV],{n:1900,seed:4});
  for(const[u,v]of[[0,0],[1,0],[0,1],[1,1],[0,.5]]){const p=roof(u,v);b.bar([p[0],S-.05,p[2]*.97],[p[0],p[1]+.05,p[2]],.024,TIMBER,8);b.post(p[0],p[1]+.02,p[2],.07,.02,DARK,12,.004)}
  for(const v of[0,1]){const p=roof(0,v);b.bar(p,[-2.66,.04,Math.sign(v-.5)*2.05],.006,STRAP,4)}
  // a second net thrown over the left shoulder of the wall
  const lip=t=>S+1.07+.10*Math.min(1,Math.max(0,(t-.93)/.10));const drape=(u,v)=>{const a=-.50-1.15*u,k=v*2.3,r=k<.5?1.88+k*1.24:k<1.6?2.53+(k-.5)*.12:2.66,y=k<.5?lip(-a)+.012*sin(k*6):lip(-a)-.02-(k-.5)*.60;return[cos(a)*r,y+.03*sin(u*25+v*4)*(k<.6?.2:1),sin(a)*r]};
  K.camoNet(b,drape,[CAN2,CANV,TAN2,OLV],{n:1100,seed:9,nu:12,nv:9,size:.85});
}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['ground',ground],['sandbag_wall',walls],['table',table],['tripod',tripod],['net',net],['stores',stores]])root.add(mk(shape(f),n));
  const post=[PX,HEAD,0],turn=K.hinged(root,mk(shape(pintle),''),'gun_turn',post),gun=K.hinged(turn,mk(shape(m2),''),'gun',[PX,PY,0],post);
  const muzzle=new THREE.Object3D();muzzle.name='gun_muzzle';muzzle.position.set(1.12,B,0);gun.add(muzzle);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(3.1,0,0);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,gunTurn:turn,gun,radars:[]}}
