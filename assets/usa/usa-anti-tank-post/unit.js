// USA Anti-Tank Post. x forward, y up, z right, metres.
// Our own design round real pieces: two TOW missiles in their containers on one armoured mount, behind a horseshoe of earth-filled wire
// baskets with sandbags on top. Spare missiles lie in a rack at the back, under a net. Soldiers come in from behind.
import * as THREE from 'three';
import {PAINT,MAT,flagPatch} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CANVAS,ARMOUR,SOIL as SOIL_SHEET} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import {duckboard,spade,TIMBER} from '../../../core/base-machine-gun-nest.js';
import {towContainer,tubeRack,sightBox,column,armourPlate,TOW} from '../../../core/base-anti-tank-post.js';

export const meta={
  id:'usa-anti-tank-post',name:'Anti-Tank Post',faction:'usa',kind:'building',
  what:'Anti-tank post. Two missiles behind a wall',place:145,
  size:{hull:6.6,width:6.7},   // our own design size: the packed earth with everything on it
  contact:[3.15,3.2],          // half length and half width of the cleared ground
  shelter:[0,-5],              // no running gear to keep dark
  view:{close:7.4,look:1.2,soft:1.2},
  gun:{container:TOW.length,diameter:TOW.radius*2,missile:.152,turn:60,tip:[-6,20]}, // TOW container and missile, published metres. turn and tip in degrees
  sources:['https://man.fas.org/dod-101/sys/land/tow.htm','https://designation-systems.net/dusrm/m-71.html','https://en.wikipedia.org/wiki/BGM-71_TOW','https://en.wikipedia.org/wiki/Hesco_bastion'],
  known:['The surface detail (chips, rust, pits, weave) comes from AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'The missile containers are 1.28 m long and 0.218 m thick, as published. Only one source gives the length',
    'The mount for two missiles is our own design. Real two-missile mounts sit on vehicles. The sight is drawn by eye',
    'No gunner is shown. The net does not move in the wind',
    'The containers stay on the mount after firing',
    'No damaged or half-built version yet']
};
const TAN=on(K.still(PAINT.usa.main),ARMOUR),TAN2=on(K.still(PAINT.usa.dark,.6),ARMOUR),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP}=MAT;
const BAGCLOTH=on(K.SANDBAG,CANVAS);
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade}=K,EARTH=on(K.EARTH,SOIL_SHEET),{PI,cos,sin,atan2,hypot}=Math,CLOTH=shade(CANV,1.12),SOIL=shade(EARTH,1.1);

// ---------- the main sizes
const S=.10,H=1.0,D=.86,PX=.45,HEAD=S+1.22,PY=S+1.50,B=.10; // floor, height and depth of the baskets, column, its top, hinge, tubes above the hinge
const LINE=[[-1.75,-2.72],[1.10,-2.72],[2.52,-1.45],[2.52,1.45],[1.10,2.72],[-1.75,2.72]],CELLS=[3,2,3,2,3]; // middle line of the wall, and baskets on each side of it

function ground(b){const p=(k,y)=>[[-3.3,-3.2],[1.3,-3.3],[3.2,-1.7],[3.2,1.7],[1.3,3.3],[-3.3,3.2]].map(([x,z])=>[x*k,y,z*k]);b.loft(p(1,-.6),p(1,.02),.02,EARTH);b.loft(p(1,.019),p(.955,S),.02,EARTH);
  b.at(-1.55,S-.01,0);duckboard(b,3.1,1.1);b.pop();b.at(.1,S-.01,-.98,0,.5,0);duckboard(b,1.5,.6);b.pop();b.at(.1,S-.01,.98,0,-.5,0);duckboard(b,1.5,.6);b.pop();
  b.box(PX,S+.015,0,1.15,.07,1.15,.014,K.CONCRETE)}
const sides=LINE.slice(1).map((c,i)=>{const a=LINE[i],d=[c[0]-a[0],c[1]-a[1]],L=hypot(...d);return{x:(a[0]+c[0])/2,z:(a[1]+c[1])/2,L,r:atan2(-d[1],d[0]),n:CELLS[i],a,c}});
function baskets(b){sides.forEach((s,i)=>{b.at(s.x,S-.02,s.z,0,s.r,0);K.basketWall(b,s.n,{h:H,d:D,cell:s.L/s.n,seed:4+i*5,cloth:CLOTH,fill:SOIL});b.box(0,H/2-.04,0,s.L-.14,H-.10,D-.22,.002,shade(SOIL,.6));b.pop()});
  // earth that fills the four corners between the rows
  LINE.slice(1,-1).forEach(([x,z])=>b.post(x,S-.02,z,.40,H-.03,shade(SOIL,.9),12,.04))}
function bags(b){const in1=k=>LINE.map(([x,z])=>[x*k,z*k]),q=in1(.965);q[0][0]=-1.70;q[5][0]=-1.70;
  K.sandbags(b,q.slice(0,3),2,{y:S+H-.03,seed:41,mat:BAGCLOTH});K.sandbags(b,q.slice(3),2,{y:S+H-.03,seed:47,mat:BAGCLOTH});K.sandbags(b,[q[2],q[3]],1,{y:S+H-.03,seed:53,mat:BAGCLOTH});
  // a loose heap at the open end of the wall
  for(const[x,z,y,r]of[[-2.25,2.75,0,.2],[-2.35,2.45,0,1.4],[-2.28,2.62,.13,.7],[-2.2,-2.80,0,-.3],[-2.42,-2.55,0,.5]])b.at(x,S+.07+y,z,0,r,0).bag(0,0,0,.50,.17,.31,shade(BAGCLOTH,.9+y),x*3+z,16).pop()}
function mount(b){column(b,PX,S+.05,HEAD,.115,TAN,TAN2);b.box(PX-.17,S+.55,0,.12,.30,.20,.014,TAN2);b.tube([[PX-.2,S+.42,0],[PX-.34,S+.20,.05],[PX-.55,S+.07,.16],[-1.0,S+.075,.75],[-1.5,S+.075,1.2]],.014,RUB,7,24)}
// what turns on the column: a deck, two arms that hold the hinge, the shield and the gunner's sight
const EY=PY+.02,EZ=-.52; // the sight
function turntable(b){
  b.post(PX,HEAD-.02,0,.185,.05,TAN2,30,.006);b.box(PX,HEAD+.055,0,.42,.05,.66,.010,TAN);
  for(const s of[-1,1]){b.prism([[PX-.16,HEAD+.07],[PX+.16,HEAD+.07],[PX+.065,PY+.045],[PX-.065,PY+.045]],s*.315-.016,s*.315+.016,.006,TAN);b.at(PX,PY,s*.335,0,-PI/2*s,0).cyl(0,.035,.055,TAN2,20,.006).cyl(.03,.05,.030,STEEL,12,.004).pop()}
  // shield: one plate low across the front, a tall one before the gunner with a window for the sight, one on the other side
  const T=.022,X=PX+.50;armourPlate(b,X,HEAD-.13,[[0,-.78],[0,.70],[.24,.70],[.24,-.78]],T,TAN,.10);
  armourPlate(b,X-.024,HEAD+.105,[[0,-.78],[0,-.345],[.20,-.345],[.20,-.78]],T,TAN,.16);armourPlate(b,X-.056,HEAD+.302,[[0,-.78],[0,-.655],[.26,-.655],[.26,-.78]],T,TAN,.16);armourPlate(b,X-.098,HEAD+.558,[[0,-.78],[0,-.345],[.16,-.345],[.20,-.40],[.20,-.70],[.12,-.78]],T,TAN,.16);
  armourPlate(b,X-.024,HEAD+.105,[[0,.345],[0,.70],[.50,.70],[.58,.62],[.58,.345]],T,TAN,.16);
  armourPlate(b,X-.12,HEAD-.12,[[0,-.21],[0,.21],[.60,.17],[.70,.05],[.70,-.21]],T,TAN,.10,.95,-.90);armourPlate(b,X-.12,HEAD-.12,[[0,-.21],[0,.21],[.70,.21],[.70,-.05],[.60,-.17]],T,TAN,.10,-.95,.82);
  for(const z of[-.62,.55])b.bar([PX+.18,HEAD+.05,z*.5],[X-.015,HEAD+.02,z],.018,TAN2,8);
  for(const[y,z]of[[-.09,-.70],[-.09,-.30],[-.09,.25],[-.09,.62],[.07,-.70],[.07,.62]])b.at(X-.006-(y+.13)*.1,HEAD+y,z,0,0,-.10).at(0,0,0).cyl(.008,.024,.016,STEEL,6,.002).pop().pop();
  // arm and sight on the left
  b.box(PX,HEAD+.055,-.44,.12,.045,.26,.008,TAN2);b.post(PX,HEAD+.07,EZ,.030,EY-HEAD-.18,TAN2,14,.004);b.at(PX,EY,EZ);sightBox(b,TAN,DARK);b.pop();
  b.tube([[PX-.10,EY-.12,EZ+.06],[PX-.12,HEAD+.16,-.42],[PX-.05,HEAD+.10,-.30]],.010,RUB,6,12)}
// two containers in their cradle, drawn about the hinge
function launcher(b){b.at(PX,PY,0);
  for(const s of[-1,1]){const z=s*.140;b.at(-.10,B,z,s*.3,0,0);towContainer(b,shade(OLV,.95));b.pop();
    // short launch tube ahead of each container
    b.at(.50,B,z).lathe([[0,.112],[0,.128],[.05,.128],[.056,.118],[.46,.118],[.466,.127],[.50,.127],[.50,.104],[.30,.102],[.04,.102]],26,TAN,[TAN2,TAN2,TAN2,,TAN2,TAN2,TAN2,HOLE,HOLE]).pop();b.at(.60,B,z).lathe([[0,.103],[0,0]],20,shade(STRAP,.6)).pop()}
  // cradle: tray, bands round the tubes, side plates
  b.box(-.02,B-.128,0,1.16,.030,.44,.008,TAN);for(const x of[-.52,-.10,.30])b.box(x,B-.110,0,.06,.05,.54,.008,TAN2);
  for(const x of[-.52,.30])for(const s of[-1,1]){const p=[];for(let i=0;i<=10;i++){const a=-.25+i/10*(PI+.5);p.push([x,B+sin(a)*.119,s*.140+cos(a)*.119])}b.tube(p,.011,TAN2,6,24);b.box(x,B+.128,s*.140,.045,.024,.05,.004,STEEL)}
  b.box(0,B-.055,0,.12,.22,.05,.008,TAN2);b.at(0,0,0,0,-PI/2,0).cyl(-.31,.31,.034,STEEL,18,.004).pop();
  for(const s of[-1,1])b.prism([[-.42,B-.14],[.42,B-.14],[.46,B-.05],[.40,B+.05],[-.36,B+.05],[-.44,B-.03]],s*.280-.009,s*.280+.009,.005,TAN);
  b.bar([-.30,B-.14,.05],[-.12,-.15,.05],.022,TAN2,10);b.bar([-.18,-.05,.05],[-.05,-.20,.05],.014,STEEL,8);
  b.tube([[-.62,B+.06,.02],[-.66,B-.05,0],[-.55,B-.17,-.04],[-.30,B-.16,-.12],[-.10,-.05,-.27]],.010,RUB,6,18);b.pop()}
function stores(b){
  // spare missiles in their rack, two standing ready by the wall, the lid of a crate
  b.at(-2.05,S,1.72,0,.10,0);tubeRack(b,b=>towContainer(b,shade(OLV,.85)),3,3,TOW.radius,.86,TAN2);b.pop();
  for(const[z,r]of[[1.98,.2],[1.72,1.1]]){b.at(.62,S+.03+TOW.length/2,z,0,r,PI/2-.10);towContainer(b,shade(OLV,.95));b.pop()}
  b.at(.35,S,-1.98,0,.06,0);K.crate(b,1.42,.34,.42,CAN2);b.pop();b.at(.30,S+.35,-2.0,0,-.03,0);K.crate(b,1.42,.34,.40,OLV);b.pop();
  b.at(-1.0,S,-2.02,0,.2,0);K.jerryCan(b,shade(OLV,.9));b.pop();b.at(-1.25,S,-1.95,0,-.1,0);K.jerryCan(b,TAN2);b.pop();
  // power box for the sight, radio with its aerial on the wall, spade
  b.at(-1.55,S,1.05,0,.4,0);b.box(0,.19,0,.42,.34,.30,.02,TAN2);b.box(0,.375,0,.36,.03,.26,.008,TAN);b.box(-.215,.22,0,.012,.16,.2,.003,DARK);b.pop();
  b.at(-.55,S+H+.23,-2.62,0,.1,0);b.box(0,.12,0,.34,.24,.12,.012,CAN2);b.box(0,.245,0,.28,.014,.09,.004,DARK);b.post(-.13,.25,0,.010,1.35,DARK,6,.002);for(const x of[-.02,.05,.11])b.post(x,.25,0,.013,.022,DARK,10,.003);b.pop();
  b.at(-1.9,S+.10,-2.15,.12,-.5,0);spade(b);b.pop()}
const roof=(u,v)=>{const x=-3.05+2.35*u,z=.55+2.5*v;return[x,2.18+.16*u-.20*sin(PI*u)*(.6+.4*cos(v*4*PI))-.12*sin(PI*v),z]};
function net(b){K.camoNet(b,roof,[CAN2,CANV,TAN2,OLV],{n:1500,seed:6});
  for(const[u,v]of[[0,0],[1,0],[0,1],[1,1]]){const p=roof(u,v);b.bar([p[0],S-.05,p[2]],[p[0],p[1]+.05,p[2]],.024,TIMBER,8);b.post(p[0],p[1]+.02,p[2],.07,.02,DARK,12,.004)}
  // another over the left front corner of the wall and down its face
  const drape=(u,v)=>{const a=-1.18+.72*u,k=v*2.0,r=k<.7?2.15+k*1.35:3.10+(k-.7)*.16,y=k<.7?S+H+.29-.03*k:S+H+.24-(k-.7)*.72;return[cos(a)*r*.98,y+.03*sin(u*23+v*5)*(k<.7?.3:1),sin(a)*r]};K.camoNet(b,drape,[CAN2,CANV,TAN2,OLV],{n:1000,seed:9,nu:12,nv:9,size:.85})}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['ground',ground],['baskets',baskets],['sandbags',bags],['mount',mount],['net',net],['stores',stores]])root.add(mk(shape(f),n));
  const post=[PX,HEAD,0],turn=K.hinged(root,mk(shape(turntable),''),'gun_turn',post),gun=K.hinged(turn,mk(shape(launcher),''),'gun',[PX,PY,0],post);
  const muzzle=new THREE.Object3D();muzzle.name='gun_muzzle';muzzle.position.set(1.05,B,0);gun.add(muzzle);
  // flag on the right plate of the shield
  const f=flagPatch(.26,.155,false);f.position.set(.50+.0124-.024-.045,.105+.28,.525);f.rotation.set(0,PI/2,0);f.rotation.order='YXZ';f.rotation.x=-.16;turn.add(f);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(3.7,0,0);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,gunTurn:turn,gun,radars:[]}}
