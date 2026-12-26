// USA Mobile Command Post: a command cabin on the eight-wheeled truck, which unpacks once into a command centre. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,CANVAS} from '../../../core/surface.js';
import {RunningGear} from '../../../core/running.js';
import * as K from '../../../core/base.js';
import {truck as T} from '../hemtt/unit.js';

export const meta={
  id:'usa-command-post',name:'Mobile Command Post',faction:'usa',kind:'vehicle',
  what:'Mobile command post. Unpacks once into a command centre',place:55,
  versions:['Damaged','Destroyed'], // made in wreck.js
  size:{hull:10.389,width:2.438,overall:10.389},   // the truck's published size, in metres
  contact:[4.7,1.15],shelter:[1.14,1.36],
  view:{close:9.4,look:1.85,soft:1.6,doors:[
    ['From the right',{},[.72,-.85,.12,0,.05,0]],
    ['From behind, steering',{},[.74,3.75,.16,0,.05,0],.9],
    ['From the left',{},[.72,-2.35,.14,0,.05,0]],
    ['From above',{},[.68,2.6,.68,0,.05,0]]]},
  sources:['https://armyrecognition.com/hemtt_a4_trucks_variants_oshkosh_defense_uk/m977_a4_hemtt_oshkosh_military_cargo_truck_data_sheet_description_information_intelligence_uk.html','https://man.fas.org/dod-101/sys/land/hmett.htm','https://www.inetres.com/gp/military/cv/eng/M977.html'],
  known:[
    'The truck is the Oshkosh M977A4 from our supply truck, without its bed and crane. The command cabin on it is our own design, not a copy of one real vehicle',
    'Length and width are the truck\'s. The cabin roof is 3.4 m up and the dish reaches about 4.6 m, without the aerials',
    'Nothing on it unfolds yet. In the battle the truck is taken away and the command centre goes up in its place',
    'The cabin has no inside, its door does not open, and nobody sits in the cab',
    'Wheels and suspension do not rise and fall over bumps']
};
const {main:TAN,dark:TAN2,panel:PANEL}=PAINT.usa,CAN2=on(MAT.canvasDark,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const {PI,cos,sin}=Math,bolts=(b,l,m=TAN2)=>rawBolts(b,l,m,.014,.010),span=(b,x0,x1,y0,y1,z0,z1,e,m)=>b.box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,e,m);
const X0=-3.86,X1=.84,FL=1.58,HI=3.40,Z=1.185; // the cabin: back, front, floor, roof, half width
const each=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeRotationY(s>0?0:PI));f(s);b.pop()}};

// presses a fitting flat against its wall, so nothing sticks out past the truck
const flat=(b,k,f)=>{b.push(new THREE.Matrix4().makeScale(1,1,k));f();b.pop()};

// deck: beams across the frame and a steel plate to the very back
function deck(){const b=new Builder();span(b,-5.14,.92,FL-.075,FL-.02,-1.19,1.19,.008,TAN2);for(const s of[-1,1]){span(b,-5.12,.90,1.15,1.44,s*.455-.045,s*.455+.045,.008,TAN2);span(b,-5.14,.92,1.44,FL-.02,s*1.165-.025,s*1.165+.025,.008,TAN)}
  for(let i=0;i<12;i++){const x=-4.98+i*.525;span(b,x-.035,x+.035,1.41,FL-.07,-1.15,1.15,.006,TAN2)}
  for(let i=0;i<12;i++)for(const z of[-.9,-.45,0,.45,.9])b.box(-5.05+i*.095,FL-.017,z+(i%2)*.1,.05,.006,.014,.002,STEEL); // tread plate where people stand
  // legs that steady it when it stops, folded up at the four corners
  for(const x of[-3.62,.62])for(const s of[-1,1]){b.box(x,1.36,s*1.15,.14,.34,.13,.012,TAN2);b.post(x,.92,s*1.15,.045,.36,STEEL,14,.004);b.post(x,.86,s*1.13,.10,.06,DARK,18,.010)}
  return b.geometry()}

function cabin(){const b=new Builder(),M=(X0+X1)/2,L=X1-X0,W=Z-.055,ring=(x,k=0)=>[[x,FL+k,-W+k],[x,FL+k,W-k],[x,HI-.20-k*.4,W-k],[x,HI-k,W-.17-k],[x,HI-k,-W+.17+k],[x,HI-.20-k*.4,-W+k]];
  b.loft(ring(X0),ring(X1),.022,TAN);
  // corner posts, sill and roof rails stand proud of the walls
  each(b,s=>{const x=v=>v*s;for(const v of[X0+.05,X1-.05])b.box(x(v),(FL+HI-.20)/2,W+.012,.10,HI-.20-FL,.045,.010,TAN2);b.box(x(M),FL+.05,W+.014,L,.10,.05,.010,TAN2);b.box(x(M),HI-.215,W+.010,L,.07,.045,.010,TAN2)});
  // each side has a wide panel that would swing out and make the cabin bigger: frame, hinges below, latches above, ribs
  const P0=-3.02,P1=s=>s>0?-.72:.10;each(b,s=>{const a=P0,c=P1(s),m=(a+c)/2,w=c-a,y0=FL+.16,y1=HI-.30,x=v=>v*s;
    b.box(x(m),(y0+y1)/2,W+.006,w+.05,y1-y0+.05,.012,.003,HOLE);b.box(x(m),(y0+y1)/2,W+.016,w,y1-y0,.028,.010,TAN);for(const y of[y0+.04,y1-.04])b.box(x(m),y,W+.034,w-.02,.075,.024,.007,TAN2);for(const v of[a+.04,c-.04])b.box(x(v),(y0+y1)/2,W+.034,.075,y1-y0-.10,.024,.007,TAN2);
    const n=5;for(let i=1;i<n;i++){const v=a+w*i/n;b.box(x(v),(y0+y1)/2,W+.030,.055,y1-y0-.18,.020,.007,TAN)}
    for(let i=0;i<4;i++){const v=a+w*(i+.5)/4;b.at(x(v)-.06,y0-.015,W+.040).cyl(0,.12,.017,STEEL,10,.003).pop();b.box(x(v),y1+.03,W+.036,.06,.10,.022,.005,DARK);b.bar([x(v),y1+.06,W+.052],[x(v)+.05,y1-.02,W+.052],.007,STEEL,6)}
    for(const v of[a+w*.3,a+w*.7])b.tube([[x(v)-.10,y0+.62,W+.03],[x(v)-.10,y0+.62,W+.075],[x(v)+.10,y0+.62,W+.075],[x(v)+.10,y0+.62,W+.03]],.010,DARK,6);
    bolts(b,[a+.04,c-.04].flatMap(v=>[.12,.45,.80].map(t=>[x(v),y0+(y1-y0)*t,W+.047,PI/2])),STEEL)});
  // right: the door with its folding steps pushed up under the deck
  K.onWall(b,'right',.04,FL+.03,W,b=>flat(b,.30,()=>K.door(b,TAN,TAN2,{w:.74,h:1.48,slit:true,lamp:false})));for(const y of[1.12,1.30]){span(b,-.28,.36,y-.012,y+.012,.98,1.20,.004,STEEL)}for(const x of[-.28,.36])b.box(x,1.24,1.10,.03,.34,.20,.006,TAN2);
  b.tube([[.58,FL+.25,W+.01],[.58,FL+.25,W+.06],[.58,FL+1.25,W+.06],[.58,FL+1.25,W+.01]],.012,DARK,7);
  // left: cable sockets under a hood, and a small louvre
  K.onWall(b,'left',.46,FL+.62,-W,b=>flat(b,.5,()=>{K.louvre(b,.40,.44,TAN2,TAN,5);b.box(0,.66,.04,.46,.36,.08,.012,DARK);for(const u of[-.13,0,.13])for(const v of[.57,.74])b.at(u,v,.08,0,-PI/2,0).lathe([[0,.042],[.03,.042],[.034,.03],[.02,.026],[.02,0]],14,STEEL).pop();b.box(0,.87,.10,.52,.02,.20,.005,TAN2)}));
  // front wall: the air conditioner's vents. Back wall: vents, a lamp and the ladder to the roof
  K.onWall(b,'front',X1,FL+1.42,0,b=>{for(const x of[-.60,.60])b.at(x,0,0),K.louvre(b,.70,.42,TAN2,TAN,5),b.pop()});
  K.onWall(b,'back',X0,0,.86,b=>K.ladder(b,FL+.02,HI+.04,TAN2,{w:.38}));K.onWall(b,'back',X0,FL+1.45,-.10,b=>{b.box(0,.10,.04,.24,.12,.07,.014,DARK);b.box(0,.08,.078,.19,.075,.008,.003,WHT)});K.onWall(b,'back',X0,FL+1.34,-.78,b=>K.louvre(b,.46,.36,TAN2,TAN,4));
  // roof: ribs, walkway strip, lifting eyes
  for(let i=0;i<8;i++){const x=X0+.30+i*(L-.6)/7;b.box(x,HI+.006,0,.07,.022,W*2-.42,.006,TAN2)}for(const x of[X0+.10,X1-.10])for(const s of[-1,1])K.torus(b,x,HI+.03,s*(W-.24),.038,.011,STEEL,0,PI/2,0,12);
  return b.geometry()}

// what stands on the roof and the back deck: dish, air conditioner, mast, aerials, generator, camouflage nets
function kit(){const b=new Builder();
  // satellite dish on its turntable, looking up and to the back
  b.post(-.05,HI,0,.34,.09,TAN2,30,.012);b.post(-.05,HI+.09,0,.25,.10,DARK,26,.010);for(const s of[-1,1])b.prism([[-.24,HI+.17],[.12,HI+.17],[.03,HI+.52],[-.10,HI+.52]],s*.21-.02,s*.21+.02,.008,TAN2);b.at(-.06,HI+.50,0).post(0,0,0,.05,.01,DARK,10,.002).pop();b.at(-.06,HI+.47,-.23,0,-PI/2,0).cyl(0,.46,.045,STEEL,14,.005).pop();
  b.at(-.24,HI+.62,0,0,PI,.62);K.dish(b,.66,K.shade(TAN,1.18),TAN2);b.pop();b.bar([.12,HI+.18,.0],[-.02,HI+.50,.0],.03,STEEL,10);
  b.push(new THREE.Matrix4().makeTranslation(-1.55,HI+.005,-.36).multiply(new THREE.Matrix4().makeScale(1.05,.50,1.05)));K.acUnit(b,TAN,TAN2);b.pop();
  // telescopic mast, folded down along the right edge of the roof, with its head of aerials
  const mz=.60,y=HI+.24;for(const x of[-3.35,-2.15,-1.05]){b.box(x,HI+.08,mz,.10,.16,.24,.010,TAN2);b.at(x-.04,y,mz).lathe([[0,.125],[0,.140],[.08,.140],[.08,.125]],24,DARK).pop()}
  b.at(-3.72,y,mz).lathe([[0,0],[0,.120],[1.35,.120],[1.36,.100],[2.15,.100],[2.16,.080],[2.90,.080],[2.91,.055],[3.35,.055],[3.35,0]],26,K.shade(TAN,.92)).pop();b.box(-3.74,y-.02,mz,.16,.34,.32,.016,TAN2);b.at(-3.74,y,mz-.22,0,-PI/2,0).cyl(0,.44,.05,STEEL,14,.005).pop();
  for(const x of[-.55,-.42])b.box(x,y,mz-.02,.05,.06,.56,.008,TAN2);for(const s of[-.24,.20])b.box(-.485,y+.02,mz+s,.16,.24,.09,.018,WHT);b.at(-.36,y,mz).cyl(0,.05,.075,DARK,16,.005).pop();
  for(let i=0;i<5;i++)K.torus(b,-3.05+i*.035,y,mz,.150,.013,RUB,0,PI/2,0,20); // its cable, wound round
  // upright aerials at the corners
  for(const[x,z,h]of[[X0+.14,-.98,2.2],[X0+.14,.30,1.6],[X1-.14,-.94,1.9]]){b.at(x,HI-.02,z);K.whip(b,h,.06);b.pop()}
  // camouflage nets rolled up and strapped along the left edge
  b.at(-3.55,HI+.13,-.90).lathe([[0,0],[0,.10],[.03,.13],[.8,.125],[.84,.112],[.9,.132],[1.02,.128],[1.06,.10],[1.07,0]],18,OLV).pop();b.at(-2.38,HI+.105,-.93).lathe([[0,0],[0,.08],[.03,.10],[.02,.10]],8,CAN2).pop();for(const x of[-3.30,-2.76])K.torus(b,x,HI+.13,-.90,.133,.010,STRAP,0,PI/2,0,18);
  // back deck: the generator, across the truck, with its cable, and two fuel cans
  b.push(new THREE.Matrix4().makeTranslation(-4.56,FL-.01,-.20).multiply(new THREE.Matrix4().makeRotationY(-PI/2)).multiply(new THREE.Matrix4().makeScale(.66,.78,.80)));K.generator(b,TAN,TAN2);b.pop();
  for(const x of[-4.38,-4.62]){b.at(x,FL-.01,1.00,0,PI/2,0);K.jerryCan(b,x<-4.5?OLV:TAN);b.pop()}b.tube([[-4.18,1.92,.42],[-4.08,1.72,.52],[-3.98,1.66,.45],[-3.92,1.90,.36],[X0,1.98,.34]],.020,RUB,8,20);
  // rail along the open back
  for(const z of[-1.13,1.13]){b.bar([-5.10,FL-.02,z],[-5.10,FL+.95,z],.019,TAN2,8);b.tube([[-5.10,FL+.95,z],[-4.6,FL+.95,z],[X0,FL+.95,z]],.019,TAN2,8);b.bar([-5.10,FL+.48,z],[X0,FL+.48,z],.014,TAN2,7)}for(const y of[.48,.95])b.bar([-5.10,FL+y,-1.13],[-5.10,FL+y,1.13],y>.5?.019:.014,TAN2,8);
  for(const s of[-1,1])b.box(-5.125,FL+.12,s*1.05,.03,.10,.16,.006,RED);
  return b.geometry()}

export function build(){
  const mat=coatMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  const pane=mk(T.glass(),'glazing');root.add(mk(T.chassis(),'chassis'),mk(T.cab(),'cab'),mk(T.inside(),'cab_inside'),pane,mk(T.engine(),'engine'),mk(deck(),'deck'),mk(cabin(),'cabin'),mk(kit(),'kit'));
  const running=new RunningGear(root,mat,T.ZC),wg=T.wheel();T.WX.forEach((x,i)=>running.wheel(wg,'wheel_'+(i+1),x,T.WR,T.WR,i<2?{steer:T.STEER[i]}:{}));
  const[sx,sy,sz]=T.spare,spare=mk(wg,'spare_wheel');spare.position.set(sx,sy-T.WR,sz-T.ZC);root.add(spare);
  const num=(g,w,h)=>{g.fillStyle='#1c1b18';g.font=`700 ${h*.8}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('C-01',w/2,h/2)};
  for(const s of[-1,1]){const d=decal(num,.34,.12,256,2+s);d.rotation.y=s<0?PI:0;d.position.set(4.42,1.60,s*(T.door+.0125));root.add(d)}
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(3.73,2.385,T.seat);muzzle.position.set(5.35,1.60,0);root.add(eye,muzzle);
  return{root,sheets:surfacesReady(),eye,muzzle,running,glazing:pane}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
