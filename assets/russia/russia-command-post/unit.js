// Russian Mobile Command Post: a round-cornered command van on the eight-wheeled truck, which unpacks once into a command centre. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,CANVAS} from '../../../core/surface.js';
import {RunningGear} from '../../../core/running.js';
import * as K from '../../../core/base.js';
import {truck as T} from '../kamaz-6350/unit.js';

export const meta={
  id:'russia-command-post',name:'Mobile Command Post',faction:'russia',kind:'vehicle',
  versions:['Damaged','Destroyed'], // made in wreck.js
  size:{hull:9.83,width:2.55,overall:9.83},   // the truck's published size, in metres
  contact:[4.35,1.15],shelter:[1.20,1.40],
  view:{close:9.2,look:1.9,soft:1.6,doors:[['From the right',{},[.72,-.85,.12,0,.05,0],.4],['From behind, steering',{},[.74,3.75,.16,0,.05,0],.9],['From the left',{},[.72,-2.35,.14,0,.05,0]],['From above',{},[.68,2.6,.68,0,.05,0]]]},
  sources:['https://weaponsystems.net/system/1280-KamAZ-6350','https://old.weaponsystems.net/weaponsystem/CC08%20-%20KaMAZ%20Mustang.html','https://tanknutdave.com/the-russian-kamaz-6350-8x8-truck'],
  known:[
    'The truck is the KamAZ-6350 from our supply truck, without its cargo body. The command van on it is our own design, not a copy of one real vehicle',
    'Length and width are the truck\'s. The van\'s roof is 3.5 m up and what stands on it reaches about 4.2 m',
    'Nothing on it unfolds yet. In the battle the truck is taken away and the command centre goes up in its place',
    'The van has no inside, its doors do not open, and nobody sits in the cab',
    'Wheels do not rise and fall over bumps, and both steered axles turn left and right wheels by the same angle']
};
const {main:GRN,dark:GRN2}=PAINT.russia,CAN2=on(MAT.canvasDark,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const {PI,cos,sin}=Math,bolts=(b,l,m=STEEL)=>rawBolts(b,l,m),row=(a,c,n)=>[...Array(n).keys()].map(i=>a+(c-a)*(n>1?i/(n-1):0));
const X0=-4.70,X1=1.14,FL=1.50,HI=3.50,W=1.21;
const each=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeRotationY(s>0?0:PI));f(s);b.pop()}};
// the van's outline: straight walls, big round shoulders and a slightly arched roof
const R=.34,OUT=(k=0)=>{const w=W-k,h=HI-k,p=[[FL+k,-w],[FL+k,w],[h-R-.05,w]];for(let i=1;i<=5;i++){const a=i/5*PI/2;p.push([h-R-.05+sin(a)*R,w-R+cos(a)*R])}p.push([h,0]);for(let i=5;i>=0;i--){const a=i/5*PI/2;p.push([h-R-.05+sin(a)*R,-(w-R+cos(a)*R)])}return p};

// presses a fitting flat against its wall, so nothing sticks out past the truck
const flat=(b,k,f)=>{b.push(new THREE.Matrix4().makeScale(1,1,k));f();b.pop()};
function van(){const b=new Builder(),M=(X0+X1)/2,L=X1-X0;
  // deck and beams under it
  b.box(M,1.445,0,L+.04,.09,2.42,.010,GRN2);for(const s of[-1,1])b.box(M,1.375,s*.42,L,.10,.09,.010,GRN2);for(const x of row(X0+.2,X1-.2,8))b.box(x,1.385,0,.07,.07,2.36,.008,GRN2);
  const ring=(x,k=0)=>OUT(k).map(([y,z])=>[x,y,z]);b.loft(ring(X0),ring(X1),.024,GRN);
  // bands round the body where the panels meet, with rivets
  for(const x of[X0+.07,-3.12,-1.70,-.28,X1-.07]){const p=OUT(-.012);b.loft(p.map(([y,z])=>[x-.035,y,z]),p.map(([y,z])=>[x+.035,y,z]),.006,GRN2);for(const s of[-1,1])bolts(b,row(FL+.18,HI-.55,6).map(y=>[x,y,s*(W+.014),s*PI/2,0]))}
  // each side: long pressed grooves, small windows with their steel shutters folded up, flat against the wall
  each(b,s=>{for(const y of[FL+.10,FL+.42,FL+.56])b.box(M*s,y,W+.006,L-.22,.035,.022,.008,GRN2);const at=s>0?[-3.80,-2.41,.42]:[-3.80,-2.41,-.99,.42];
    for(const v of at){b.at(v*s,FL+1.02,W);b.box(0,0,.008,.62,.44,.022,.010,GRN2);b.box(0,0,.018,.50,.32,.012,.004,GLASS);for(const q of[-.27,.27])b.box(q,0,.024,.04,.40,.02,.005,GRN2);
      b.box(0,.40,.022,.60,.32,.018,.006,GRN);b.box(0,.40,.034,.48,.04,.012,.004,GRN2);for(const q of[-.20,.20])b.box(q,.55,.030,.05,.06,.022,.004,DARK);b.at(-.25,.225,.022).cyl(0,.5,.013,STEEL,8,.002).pop();b.pop()}
    // rain gutter over the windows and the lamp above the door
    b.box(M*s,HI-R-.06,W+.018,L-.16,.022,.045,.006,GRN2)});
  // right: a door in the middle of the side, with its steps hanging down
  K.onWall(b,'right',-.99,FL+.02,W-.02,b=>flat(b,.30,()=>K.door(b,GRN,GRN2,{w:.78,h:1.52,slit:true,lamp:false})));for(const x of[-1.34,-.64])b.bar([x,1.42,1.18],[x,.66,1.235],.016,STEEL,7);for(const y of[.70,.94,1.18])b.box(-.99,y,1.19,.70,.022,.10,.005,STEEL);
  b.tube([[-.46,FL+.30,W],[-.46,FL+.30,W+.05],[-.46,FL+1.30,W+.05],[-.46,FL+1.30,W]],.012,DARK,7);
  // left: sockets for the cables under a flap, and the heater's vent
  K.onWall(b,'left',-2.41,FL+.24,-W,b=>flat(b,.45,()=>{b.box(0,0,.03,.56,.34,.06,.012,DARK);for(const u of[-.18,-.06,.06,.18])b.at(u,-.02,.06,0,-PI/2,0).lathe([[0,.045],[.03,.045],[.034,.032],[.02,.028],[.02,0]],14,STEEL).pop();b.box(0,.20,.09,.62,.02,.18,.005,GRN2)}));K.onWall(b,'left',.42,FL+.30,-W,b=>K.louvre(b,.46,.30,GRN2,GRN,4));
  // front wall over the spare wheel: two vents
  K.onWall(b,'front',X1,HI-.62,0,b=>{for(const x of[-.55,.55]){b.at(x,0,0);K.louvre(b,.58,.36,GRN2,GRN,4);b.pop()}});
  // back wall: double doors, ladder, lamp
  K.onWall(b,'back',X0,FL+.02,.33,b=>{for(const s of[-1,1]){b.box(s*.41,.80,.012,.79,1.52,.030,.010,GRN);b.box(s*.41,.42,.032,.58,.50,.014,.008,GRN2);b.box(s*.41,1.18,.030,.42,.34,.016,.008,GRN2);b.box(s*.41,1.18,.040,.32,.24,.010,.003,GLASS);for(const y of[.18,.80,1.40])b.box(s*.79,y,.036,.10,.06,.03,.008,GRN2)}
    b.bar([.05,.12,.05],[.05,1.48,.05],.012,STEEL,7);b.box(.05,.74,.06,.05,.16,.03,.006,DARK);b.box(0,1.66,.03,.22,.09,.07,.012,DARK);b.box(0,1.65,.068,.17,.055,.008,.003,WHT)});
  K.onWall(b,'back',X0-.005,0,-.92,b=>K.ladder(b,FL+.02,HI-.12,GRN2,{w:.36}));
  return b.geometry()}

function kit(){const b=new Builder();
  // roof rack down the middle with the mast lying on it: a three-sided lattice in two folded lengths
  for(const x of row(-3.6,.6,5)){b.box(x,HI+.05,.0,.07,.05,1.70,.008,GRN2);for(const s of[-1,1])b.box(x,HI-.03,s*.80,.07,.20,.05,.008,GRN2)}for(const s of[-1,1])b.bar([-3.75,HI+.09,s*.78],[.75,HI+.09,s*.78],.020,GRN2,8);
  for(const[z,x,l]of[[.52,-3.70,4.3],[.16,-3.45,3.9]]){b.at(x,HI+.24,z,0,0,-PI/2);K.lattice(b,l,GRN2,{s0:.30,s1:.26,bays:9});b.pop()}b.at(-3.78,HI+.24,.34,0,-PI/2,0).cyl(-.34,.34,.05,STEEL,14,.005).pop();for(const x of[-2.7,-.6])b.tube([[x,HI+.07,.72],[x,HI+.40,.60],[x,HI+.42,.34],[x,HI+.40,.06],[x,HI+.07,-.06]],.012,STRAP,6,16);
  // tilted dish at the front of the roof, on a turning base
  b.post(.36,HI-.02,-.42,.30,.12,GRN2,28,.012);b.post(.36,HI+.10,-.42,.20,.12,DARK,24,.010);for(const s of[-1,1])b.prism([[.18,HI+.20],[.52,HI+.20],[.42,HI+.50],[.28,HI+.50]],-.42+s*.19-.018,-.42+s*.19+.018,.008,GRN2);b.at(.35,HI+.46,-.64,0,-PI/2,0).cyl(0,.44,.040,STEEL,14,.005).pop();b.at(.22,HI+.58,-.42,0,PI,.70);K.dish(b,.58,GRN,GRN2);b.pop();
  // vents with rain caps, a hatch, a cable drum and the net roll
  for(const[x,z]of[[-1.10,-.56],[-3.95,-.10]]){b.post(x,HI-.04,z,.11,.16,GRN2,20,.006);b.at(x,HI+.12,z,0,0,PI/2).lathe([[0,0],[0,.19],[.03,.19],[.09,.12],[.11,0]],24,GRN).pop()}b.box(-2.05,HI+.03,-.52,.70,.07,.58,.016,GRN);b.box(-2.05,HI+.07,-.52,.60,.03,.48,.010,GRN2);b.tube([[-2.15,HI+.08,-.52],[-2.15,HI+.12,-.52],[-1.95,HI+.12,-.52],[-1.95,HI+.08,-.52]],.010,DARK,6);
  b.at(-3.72,HI+.16,-.62).lathe([[0,0],[0,.10],[.03,.13],[.55,.125],[.58,.112],[.62,.13],[1.02,.128],[1.05,.10],[1.06,0]],18,OLV).pop();for(const x of[-3.45,-2.92])K.torus(b,x,HI+.16,-.62,.133,.010,STRAP,0,PI/2,0,18);
  // aerials
  for(const[x,z,h]of[[-4.50,-.86,2.3],[-4.50,.86,2.3],[.98,.80,1.7]]){b.at(x,HI-.20,z);b.box(0,-.02,0,.14,.05,.12,.008,GRN2);K.whip(b,h,.07);b.pop()}
  // cable drum beside the back doors, on a bracket on the left
  return b.geometry()}

export function build(){
  const mat=coatMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  const glazing=mk(T.glass(),'glazing');root.add(mk(T.chassis(),'chassis'),mk(T.cab(),'cab'),glazing,mk(van(),'van'),mk(kit(),'kit'));
  const running=new RunningGear(root,mat,T.ZC),tyre=shape(T.wheel);T.AX.forEach((x,i)=>running.wheel(tyre,'wheel_'+(i+1),x,T.WR,T.WR,{steer:T.STEER[i]||0}));
  const spare=mk(tyre,'spare_wheel');spare.rotation.y=PI/2;spare.position.set(T.spare[0]-T.ZC,T.spare[1]-T.WR,T.spare[2]);root.add(spare);
  const num=(g,w,h)=>{g.fillStyle='#c4c1ae';g.font=`700 ${h*.9}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('301',w/2,h/2)};
  for(const s of[-1,1]){const n=decal(num,.40,.20,256,5+s);n.position.set(4.28,1.79,s*(T.door+.0125));if(s<0)n.rotation.y=PI;root.add(n)}
  const node=(n,...p)=>{const o=new THREE.Object3D();o.name=n;o.position.set(...p);root.add(o);return o};
  return{root,sheets:surfacesReady(),eye:node('eye',3.70,2.50,-.63),muzzle:node('muzzle',4.98,2.0,0),running,glazing}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
