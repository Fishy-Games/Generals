// USA Repair Bay: vehicles drive in and get mended. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at field workshops: a steel frame with a stretched fabric roof, a travelling
// bridge crane, a pillar jib crane, 20-foot containers fitted out as a workshop, drive-on ramps, racks of road wheels and rolled-up track.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as R from '../../../core/base-repair.js';

export const meta={
  id:'usa-repair-bay',name:'Repair Bay',faction:'usa',kind:'building',
  what:'Repair bay. Repairs vehicles',place:150,
  size:{hull:19,width:16.8},    // our own design size: the concrete slab
  contact:[9.5,8.4],            // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:25,look:3.6,soft:2.2},
  sources:['https://www.dla.mil/Portals/104/Documents/TroopSupport/CloTex/shelters/MilSpec/LME.pdf','https://www.rheinmetall.com/en/products/mobile-functional-spaces-and-shelters/zeppelin-shelter?utm_id=17388364','https://www.mod-sales.com/stock/hesco-concertainer-mil-1'],
  known:[
    'An original design, not a real building. The containers (6.06 x 2.44 x 2.59 m) and the earth baskets follow published sizes. The real army maintenance shelter is 9.75 x 7.3 m and 4.7 m high; this one is longer and taller so an Abrams or a Pantsir fits. Everything else is our own estimate',
    'Clear space inside: 12.8 m long, 7.3 m wide between the posts and 5.7 m high under the crane hook beam',
    'The bridge crane works while a vehicle is repaired. The pillar crane in the corner does not move',
    'Only the front container has an inside',
    'Lamps are pale surfaces. They do not give off light',
    'The fabric does not move in the wind',
    'The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, cables, tyres and lamps have none',
    'The mechanics are made in core/mechanics.js and shared by both sides. They stay beside the vehicle: nobody climbs onto it. They are not in the exported file, only their plan is',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),{fitting:DARK,steel:STEEL,rubber:RUB,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,headLight:WHT}=MAT;
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK}=K,{PI,sin,cos,abs}=Math,FABRIC=on(mix(shade(CANV,1.75),WHT,.12,{r:.97,m:0,p:.12}),CANVAS),FABRIC2=shade(FABRIC,.80);

// ---------- the main sizes
const S=.16,FX=[-8.6,-5.4,-2.2,1,4.2],ZW=3.9,EAVE=6.1,RISE=1.95,CZ=5.47; // slab top, frames, half width between posts, eaves, rise of the roof, container line
const arc=(v,o=0)=>[EAVE+sin(v*PI)*(RISE+o),-cos(v*PI)*(ZW+.12+o)];    // height and side position of the roof, v from left to right

function slab(b){
  b.prism([[-9.5,-.7],[9.5,-.7],[9.5,.02],[8.9,S],[-8.9,S],[-9.5,.02]],-8.4,8.4,.03,CONCRETE);
  for(const x of[-5.4,-1,4.4])b.box(x,S+.001,0,.03,.006,16.7,.001,CONCRETE_DARK);for(const z of[-3.4,3.4])b.box(0,S+.001,z,17.7,.006,.03,.001,CONCRETE_DARK);
  // steel plates for the tracks to run on, and yellow lines that show the way in
  for(const s of[-1,1]){for(let i=0;i<7;i++){const x=-7.6+i*2.1;b.box(x,S+.008,s*1.42,2.07,.022,1.0,.006,shade(STEEL,.9));for(const u of[-.9,.9])b.post(x+u,S+.018,s*1.42+u*.44,.03,.008,DARK,7,.002)}
    for(let i=0;i<9;i++)b.box(-7.9+i*1.9,S+.004,s*2.75,1.25,.007,.11,.001,shade(R.YELLOW,.8))}
  b.box(4.75,S+.004,0,.30,.014,6.2,.003,DARK);for(let i=0;i<40;i++)b.box(4.75,S+.010,-3+i*6/39,.24,.012,.05,.002,STEEL);
}

// steel frame: laced posts, arched trusses, eaves beams, stays
function frame(b){
  for(const x of FX){
    for(const s of[-1,1]){const z=s*ZW;for(const d of[-.16,.16])b.box(x,(S+EAVE)/2,z+d,.12,EAVE-S,.09,.008,TAN2);for(let i=0;i<11;i++){const y=S+.35+i*.52;if(i%2)b.box(x,y,z,.06,.05,.30,.004,TAN2);b.bar([x,y,z-.14*(i%2?1:-1)],[x,y+.52,z+.14*(i%2?1:-1)],.014,TAN2,4)}
      b.box(x,S+.02,z,.52,.04,.62,.006,TAN2);for(const u of[-.2,.2])for(const q of[-.24,.24])b.post(x+u,S+.03,z+q,.022,.05,STEEL,6,.004);b.box(x,EAVE,z,.20,.12,.52,.01,TAN2);
      b.box(x,S+.55,z,.17,1.0,.46,.02,CONCRETE)} // concrete shoes, so a careless driver doesn't bring the roof down
    const n=18,A=[],B=[];for(let i=0;i<=n;i++){const[y,z]=arc(i/n),[y1,z1]=arc(i/n,-.42);A.push([x,y,z]);B.push([x,y1,z1])}b.tube(A,.05,TAN2,8,40);b.tube(B,.040,TAN2,8,40);for(let i=0;i<n;i++){b.bar(i%2?A[i]:B[i],i%2?B[i+1]:A[i+1],.018,TAN2,5);if(i%3===0)b.bar(A[i],B[i],.018,TAN2,5)}}
  const x0=FX[0],x1=FX[4],L=x1-x0,xm=(x0+x1)/2;
  for(const v of[0,.25,.5,.75,1]){const[y,z]=arc(v,-.14);b.bar([x0,y,z],[x1,y,z],.034,TAN2,7)}
  for(const s of[-1,1]){for(const i of[0,3]){const a=FX[i],c=FX[i+1];b.bar([a,3.1,s*ZW],[c,EAVE-.1,s*ZW],.016,STEEL,5);b.bar([c,3.1,s*ZW],[a,EAVE-.1,s*ZW],.016,STEEL,5)}
    // rails of the travelling crane on brackets
    const z=s*3.52;R.ibeam(b,[x0-.1,5.98,z],[x1+.1,5.98,z],.24,.15,TAN2);for(const x of FX)b.prism([[-.07,5.60],[.07,5.60],[.07,5.86],[-.07,5.86]].map(([p,q])=>[x+p,q]),Math.min(s*3.42,s*3.78),Math.max(s*3.42,s*3.78),.006,TAN2);b.box(xm,6.115,z,L+.2,.03,.05,.003,STEEL)}
  // lamps under the trusses, conduit, fire points
  for(const x of FX.slice(0,4))for(const z of[-1.9,1.9]){b.at(x+1.6,6.98,z);K.striplight(b,1.5);for(const u of[-.6,.6])b.bar([u,0,0],[u,.5,0],.006,STEEL,4);b.pop()}
  for(const s of[-1,1]){const x=FX[4]+.10;onWall(b,'front',x,1.75,s*ZW,b=>{b.box(0,0,.05,.30,.42,.12,.012,DARK);b.box(0,.06,.115,.18,.12,.01,.003,WHT);K.line(b,[[0,.2,.05],[0,4.1,.05]],.016,DARK)});onWall(b,'front',x-.02,3.4,s*ZW,b=>K.bulkhead(b));
    for(let i=0;i<5;i++)b.box(FX[4]+.092,S+.16+i*.2,s*ZW,.012,.10,.44,.002,i%2?DARK:R.YELLOW)}
}

// fabric pulled tight between the frames, so it dips a little in every bay
function fabric(b){
  const x0=FX[0]-.35,x1=FX[4]+.35,bays=4,dip=x=>{const t=(x-FX[0])/3.2;return t<0||t>4?0:abs(sin(t*PI))};
  K.surface(b,(u,v)=>{const x=x0+(x1-x0)*u,d=dip(x),[y,z]=arc(v,.07-.13*d*sin(v*PI)**.4);return[x,y+.02,z]},44,26,FABRIC,true);
  // straps and seams along each frame, laced hem at both ends
  for(const x of FX)b.tube([...Array(19).keys()].map(i=>{const[y,z]=arc(i/18,.085);return[x,y+.02,z]}),.022,FABRIC2,5,36);for(const x of[x0,x1])b.tube([...Array(19).keys()].map(i=>{const[y,z]=arc(i/18,.07);return[x,y+.02,z]}),.035,FABRIC2,6,36);
  // sides hang down over the containers and end in a rolled hem
  for(const s of[-1,1]){const z=s*(ZW+.27),yl=s>0?3.25:4.35;K.surface(b,(u,v)=>{const x=x0+(x1-x0)*u,d=dip(x);return[x,EAVE+.03-(EAVE-yl)*v,z-s*(.10*d*sin(v*PI)-.02*sin(x*9+v*4)*v)]},44,5,shade(FABRIC,.96),true);b.bar([x0,yl,z],[x1,yl,z],.07,FABRIC2,10);b.bar([x0,EAVE+.05,z],[x1,EAVE+.05,z],.03,FABRIC2,6);
    if(s>0)for(let i=0;i<14;i++){const x=x0+.3+i*(x1-x0-.6)/13;b.bar([x,yl,z],[x+.05,yl-.45,z-s*.10],.007,STRAP,4)}}
}

// travelling crane, parked over the middle with its hook drawn aside. Bridge, trolley and hook each slide on their own
const BX=-.6,BY=6.36,TZ=-3.08,ROPE=1.35;
function bridge(b){
  const x=BX,y=BY;for(const s of[-1,1]){R.ibeam(b,[x+s*.34,y,-3.5],[x+s*.34,y,3.5],.34,.16,R.YELLOW);b.box(x,y-.08,s*3.52,1.5,.22,.20,.02,R.YELLOW);for(const u of[-.55,.55])b.at(x+u,6.16,s*3.52,0,PI/2,0).cyl(-.05,.05,.09,STEEL,16,.006).pop()}
  b.tube([[x+.4,y-.2,2.4],[x+.42,4,2.95],[x+.42,1.75,3.05]],.014,RUB,5,10);b.box(x+.42,1.55,3.05,.10,.36,.08,.012,R.YELLOW);for(let i=0;i<4;i++)b.at(x+.42,1.67-i*.075,3.0,0,PI/2,0).cyl(0,.018,.017,i?DARK:R.TOOLRED,8,.003).pop();
}
// trolley on top of the two beams, drum and motor, parked beside the lane. Its ropes stay where they are when the hook goes down, so there is never a gap
function trolley(b){
  const x=BX,y=BY,z=TZ;b.box(x,y+.26,z,.98,.10,.62,.012,DARK);b.at(x-.36,y+.44,z).cyl(0,.62,.15,STEEL,18,.02).cyl(-.22,0,.11,DARK,16,.02).pop();for(const s of[-1,1])b.bar([x,y+.14,z+s*.10],[x,y+.14-ROPE,z+s*.10],.010,STEEL,5);
}
function hook(b){b.at(BX,BY+.14,TZ);R.hookBlock(b,ROPE);b.pop()}

// pillar crane in the front left corner holding a chain over the engine stand
function jib(b){
  const X=7.3,Z=-5.6,H=4.7;b.post(X,S,Z,.42,.05,TAN2,26,.01);b.post(X,S+.04,Z,.17,H,R.YELLOW,24,.01);for(let i=0;i<6;i++){const a=i*PI/3;b.at(X,S+.05,Z,0,a,0).prism([[.15,0],[.38,0],[.17,.42],[.15,.42]],-.012,.012,.004,R.YELLOW).pop()}for(const y of[H-.65,H+.02])b.post(X,S+y,Z,.215,.14,DARK,22,.012);
  R.ibeam(b,[X+.1,S+H+.02,Z],[X-4.3,S+H+.02,Z],.28,.16,R.YELLOW);b.bar([X-.2,S+H-.62,Z],[X-1.9,S+H-.12,Z],.045,R.YELLOW,8);b.box(X-4.33,S+H+.02,Z,.05,.34,.22,.006,DARK);
  const hx=X-3.75;b.at(hx,S+H-.14,Z,0,PI/2,0);R.hoist(b,R.YELLOW,DARK);b.at(0,-.45,0);R.hookBlock(b,.75);b.pop();b.pop();
  // slings from the hook to the engine
  const hy=S+H-.14-.45-.75-.82;for(const[u,q]of[[-.52,.12],[-.52,-.12],[.5,.12],[.5,-.12]])K.line(b,[[hx,hy,Z],[hx+u,S+1.58,Z+q]],.010,STEEL,5);
  for(let i=0;i<5;i++)b.tube([[X-.3-i*.65,S+H-.16,Z+.08],[X-.62-i*.65,S+H-.42,Z+.10],[X-.95-i*.65,S+H-.16,Z+.08]],.012,RUB,5,8);b.box(X+.20,1.5,Z,.10,.40,.28,.012,DARK);
}

// the workshop behind the container doors
function workshop(b){b.at(1.17,S,CZ);R.openContainer(b,TAN,TAN2,shade(WHT,.62,{r:.9}));const D=(m,q=.72)=>shade(m,q),F=.175,z=1.10;
  onWall(b,'left',.9,F,z,b=>K.workbench(b,2.4));onWall(b,'left',.9,1.75,z,b=>K.tools(b,2.3,.85));onWall(b,'right',1.3,F,-z,b=>K.shelves(b,2.2,2.0,3,[D(OLV),D(CAN2),D(TAN2)],{seed:6,d:.45}));onWall(b,'front',-2.86,F,.1,b=>K.shelves(b,1.8,2.0,3,[D(OLV,.5),D(CAN2,.5),D(TAN2,.5)],{seed:11}));
  onWall(b,'right',-1.1,F,-z+.28,b=>R.toolChest(b,D(R.TOOLRED,.7)));b.at(0,BOX_H-.14,0);K.striplight(b,2.2);b.pop();for(const q of[-1.02,1.02])K.line(b,[[-2.8,2.35,q],[2.7,2.35,q]],.014,DARK,5);b.pop()}
const BOX_H=R.BOX.H;

// stores down the left side under a lean-to
function stores(b){
  const f=(u,v)=>[-8.8+8.2*u,4.45-1.35*v-.16*sin(v*PI)*(.4+.6*abs(sin(u*3*PI))),-4.1-3.0*v];K.surface(b,f,24,8,FABRIC,true);for(const v of[0,1])b.tube([0,.17,.33,.5,.67,.83,1].map(u=>f(u,v)),.035,FABRIC2,6,24);
  for(let i=0;i<4;i++){const p=f(i/3,1);b.box(p[0],(S+p[1])/2,p[2],.09,p[1]-S,.09,.008,TAN2);b.box(p[0],S+.02,p[2],.26,.04,.26,.006,TAN2);b.bar([p[0],p[1]-.03,p[2]],[p[0],4.42,-4.05],.03,TAN2,7)}
  onWall(b,'right',-7.3,S,-6.95,b=>K.shelves(b,2.4,2.2,3,[OLV,CAN2,TAN2],{seed:31}));onWall(b,'right',-4.5,S,-6.95,b=>K.shelves(b,2.4,2.2,3,[OLV,TAN2,CAN2],{seed:36}));
  b.at(-2.2,S,-6.3);R.tyreStack(b,3);b.pop();b.at(-1.95,S,-5.05);R.tyreStack(b,2);b.pop();
  b.at(.35,S,-6.55);R.wheelRack(b,TAN2,shade(TAN,.95));b.pop();b.at(2.6,S,-7.0);R.trackPile(b,{l:1.7,rows:3});b.pop();
  onWall(b,'right',4.4,S,-7.1,b=>{for(const s of[-1,1]){b.box(s*.62,.85,0,.06,1.7,.06,.006,DARK);b.box(s*.62,.03,.05,.07,.06,.7,.006,DARK)}b.at(0,1.15,.03);K.tools(b,1.25,.95);b.pop()});
}

function yard(b){
  // the ramps leave a way between them and the open workshop door, for the mechanics
  for(const z of[4.05,5.15]){b.at(7.6,S,z);R.ramp(b,TAN,TAN2,{l:2.5});b.pop()}
  onWall(b,'left',-.6,S,CZ-R.BOX.W/2-.02,b=>R.fuelPoint(b,TAN,TAN2));
  b.at(5.0,S,7.5,0,.4,0);R.gasCart(b);b.pop();b.at(6.3,S,7.25,0,PI/2+.9,0);R.welder(b);b.pop();for(const[x,z]of[[7.5,6.7],[8.0,7.1]]){b.at(x,S,z);R.axleStand(b);b.pop()}
  b.at(-.6,S,-4.75,0,-.2,0);R.toolChest(b);b.pop();for(const[x,z]of[[-7.9,-4.9],[-7.25,-4.75],[-7.7,-5.5]])K.barrel(b,x,S,z,OLV);for(let i=0;i<4;i++){b.at(-6.2+i*.21,S,-4.8,0,PI/2,0);K.jerryCan(b,i%2?OLV:shade(OLV,.8));b.pop()}
  for(const[x,y,z,w,h,d,m,r]of[[5.4,0,-7.4,1.1,.6,.7,OLV,.06],[5.4,.6,-7.4,.8,.42,.55,CAN2,-.1],[-4.9,0,-5.3,1.0,.5,.6,TAN2,.1],[2.2,0,7.0,1.0,.55,.6,OLV,-.1]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const x of[-7.7,-5,-2.3,-1.5,1.2,3.9])b.box(x,S+.005,CZ,.24,.01,2.5,.002,CONCRETE_DARK);
  // power cable from the generator to the frame
  b.tube([[6.0,S+.03,-7.1],[5.4,S+.03,-6.3],[4.7,S+.03,-5.2],[4.5,S+.03,-4.3]],.022,RUB,6,14);
  for(const s of[-1,1]){b.at(8.5,S-.04,s*3.35);K.bollard(b,TAN2);b.pop()}
}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Surfaced();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['frame',frame],['fabric_roof',fabric],['jib_crane',jib],['workshop',workshop],['stores',stores],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('container',shape(b=>K.shelter(b,TAN,TAN2)),[[-5.0,S,CZ,PI]]);
  copies('basket_wall',shape(b=>K.basketWall(b,5,{seed:4})),[[-6.1,S,7.68],[-.45,S,7.68,PI],[-6.1,S,-7.72]]);
  copies('blast_wall',shape(b=>K.blastWall(b)),[-2.5,-.98,.54,2.06,3.58].map(x=>[x,S-.02,-7.84]));
  copies('engine_on_stand',shape(b=>R.engineStand(b)),[[3.52,S,-5.6]]);
  copies('track_roll',shape(b=>R.trackRoll(b)),[[1.0,S,-5.2],[-3.75,S,-5.0]]);
  copies('generator',shape(b=>K.generator(b,TAN,TAN2)),[[7.4,S,-7.45]]);
  copies('air_conditioner',shape(b=>{b.at(0,2.75,0);K.acUnit(b,TAN,TAN2);b.pop()}),[[-5.6,S-.16,CZ+.55],[-.4,S-.16,CZ+.55]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.6,TAN2)),[[8.5,S,7.7,.6],[8.6,S,-4.3,-.4]]);
  // container doors
  const HX=1.17+R.BOX.L/2+.07,HZ=R.BOX.W/2-.04;
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left',g=shape(b=>{b.at(1.17,0,CZ);R.containerDoor(b,TAN,TAN2,s,S);b.pop()});return{node:K.hinged(root,mk(g,''),name,[HX,0,CZ+s*HZ]),name,axis:[0,1,0],limits:s>0?[-105,0]:[0,105],moves:{doors:[[0,0],[1,-105*s]]}}});
  // the bridge crane: the bridge slides along the bay, the trolley across it, the hook up and down
  const slide=(on,f,name,axis,limits,lever,m)=>{const node=K.hinged(on,mk(shape(f),''),name,[0,0,0]);moving.push({node,name,axis,slide:true,limits,moves:{[lever]:[[0,0],[1,m]]}});return node};
  slide(slide(slide(root,bridge,'crane_bridge',[1,0,0],[0,2.2],'along',2.2),trolley,'crane_trolley',[0,0,1],[0,3.2],'across',3.2),hook,'crane_hook',[0,1,0],[-1.1,0],'hook',-1.1);
  // over the engine deck, a little further back, then aside for the next part
  const job={carry:0,over:true,speed:{along:.35,across:.4,hook:.8},stops:[{along:.73,across:1,hook:1,hold:6},{along:1,across:.8,hook:.9,hold:5},{along:.4,across:0,hook:.6,hold:2}]};
  // the mechanics (core/mechanics.js): where they wait, the way round the open door, the line beside the vehicle, their fuel point and welding set
  const crew={floor:S,sill:{x:4.2,z:CZ-1.2,up:.175},wait:[[3.5,CZ],[2.5,CZ],[1.5,CZ]],out:[[4.9,5.2],[5.88,4.4],[5.75,3.2]],clear:1,lane:[-2,0,2.65],pump:{stand:[-.6,3.2],face:-PI/2,hose:[-.6,S+.72,CZ-R.BOX.W/2-.02-R.FUEL_OUT]},weld:{from:[6.05,S+.27,7.05],by:[[5.8,6.4],[5.65,5.6],[5.6,4.75]]}};
  // sign over the way in: a spanner, so the job is clear from a distance
  const sx=FX[4]+.13;root.add(mk(shape(b=>{b.box(sx,7.18,0,.07,.86,2.5,.015,TAN2);b.box(sx+.04,7.18,0,.02,.74,2.38,.006,shade(TAN,1.08));for(const z of[-.9,.9])b.box(sx-.06,7.18,z,.08,1.1,.08,.008,DARK)}),'sign'));
  const ink='#1c1b18',put=(f,w,h,x,y,z,r,seed)=>{const d=decal(f,w,h,512,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put((g,w,h)=>{g.fillStyle=ink;const y=h/2,q=h*.27,l=h*.34,r=w*.37;g.fillRect(l,y-h*.10,r-l,h*.20);for(const[x,s]of[[l,-1],[r,1]]){g.beginPath();g.arc(x,y,q,s>0?.55:PI+.55,(s>0?-.55:PI-.55)+2*PI);g.lineTo(x-s*q*.05,y-q*.35);g.lineTo(x-s*q*.05,y+q*.35);g.fill()}
    g.font=`700 ${h*.52}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('REPAIR',w*.725,y+h*.03)},2.2,.62,sx+.0515,7.18,0,PI/2,3);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(9.9,0,0);root.add(spawn);
  return{root,spawn,moving,job,crew,radars:[],sheets:surfacesReady()}}
