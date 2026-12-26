// Russian Watch Tower. x forward, y up, z right, metres.
// Our own design, put together from real things: four leaning cast concrete legs tied by beams, a timber platform on steel girders,
// a cab of ribbed sheet steel under a four-sided metal roof, sandbags and hung armour plates, a searchlight and warning horns.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import {showState} from '../../../core/states.js';
import {searchlight,hornPole,cabWall,weaponMount} from '../../../core/base-watch-tower.js';

export const meta={
  id:'russia-watch-tower',name:'Watch Tower',faction:'russia',kind:'building',
  size:{hull:6.8,width:6.2},   // our own design size: the concrete slab with everything on it
  contact:[3.4,3.1],           // half length and half width of the cleared ground
  shelter:[0,-5],              // no running gear to keep dark
  view:{close:15.8,look:5.5,soft:1.4},
  sources:['https://www.army-technology.com/products/mantis-guard-tower/','https://en.wikipedia.org/wiki/Watchtower'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'An original design, not a real tower. No source gives sizes for a Russian post like this one, so its sizes are our own estimate, drawn round steps, railings and doors of human size. Real guard towers reach 10 m',
    'The slots of the cab have no glass. Their steel flaps are fixed open',
    'The searchlight and the lamps are pale surfaces. They do not give off light',
    'The machine gun and the rocket tubes on the roof are an original design with nobody behind them. The gun and tubes point level: they turn, but don\'t tip',
    'No soldiers are shown in the cab',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),PAN=PAINT.russia.panel,{fitting:DARK,steel:STEEL,rubber:RUB,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK}=K,{PI,sin,cos}=Math,BAGS=on(shade(CAN2,1.15),CANVAS),WOOD=shade(CANV,.62),WOOD2=shade(CANV,.50);
const CAST=on(mix(GRN,CONCRETE,.42,{r:.93,p:.35}),CAST_SHEET);

// ---------- the main sizes
const S=.14,F=6.62,MID=S+18*.18;                       // slab, platform floor, landing half way
const P=[-2.10,2.10,-2.30,1.72];                       // platform: back, front, left, right
const C=[-1.30,1.30,-1.55,.92],SILL=F+1.05,HEAD=F+1.72,TOP=F+2.25,CAP=TOP+.92; // cab, and the flat top of its roof
const DOOR=[-1.05,-.27],ZC=-.29,LANE=[3.17,2.27],RUN=.225; // door on the right, middle of the legs, middle of each flight
const leg=(sx,sz,y)=>{const t=(y-S)/(F-S);return[sx*(1.95-.55*t),y,ZC+sz*(1.85-.50*t)]};

function slab(b){
  b.prism([[-3.4,-.7],[3.4,-.7],[3.4,.0],[3.05,S],[-3.4,S]],-2.55,3.65,.03,CONCRETE);
  for(const x of[-1.1,1.1])b.box(x,S+.001,.55,.03,.006,6.1,.001,CONCRETE_DARK);
}
function legs(b){
  const sq=(p,h)=>[[p[0]-h,p[1],p[2]-h],[p[0]+h,p[1],p[2]-h],[p[0]+h,p[1],p[2]+h],[p[0]-h,p[1],p[2]+h]],ys=[S-.02,1.9,3.5,5.1,F-.36];
  for(const sx of[-1,1])for(const sz of[-1,1]){for(let i=0;i<4;i++)b.loft(sq(leg(sx,sz,ys[i]),.21-.018*i),sq(leg(sx,sz,ys[i+1]),.21-.018*(i+1)),.022,CAST);
    const q=leg(sx,sz,S);b.loft(sq([q[0],S-.02,q[2]],.44),sq([q[0],S+.30,q[2]],.31),.03,CONCRETE_DARK)}
  // cast ties and steel rods crossed between them
  for(const y of[2.35,4.55]){const l=(a,c)=>leg(a,c,y);for(const s of[-1,1]){K.beam(b,l(-1,s),l(1,s),.24,.20,CAST,[0,0,1],.02);K.beam(b,l(s,-1),l(s,1),.24,.20,CAST,[1,0,0],.02)}}
  const x=(p,q,r,t)=>{b.bar(p,q,.024,GRN2,6);b.bar(r,t,.024,GRN2,6);const m=p.map((v,i)=>(v+q[i])/2);b.box(...m,.16,.16,.16,.02,GRN2)};
  for(const[y0,y1]of[[2.5,4.4],[4.7,F-.42]]){for(const s of[-1,1]){x(leg(-1,s,y0),leg(1,s,y1),leg(1,s,y0),leg(-1,s,y1));x(leg(s,-1,y0),leg(s,1,y1),leg(s,1,y0),leg(s,-1,y1))}}
}
function platform(b){
  // steel girders, timber joists, planks with gaps
  const[x0,x1,z0,z1]=P,zm=(z0+z1)/2;for(const s of[-1,1]){const z=ZC+s*1.35;b.box(0,F-.355,z,x1-x0,.02,.16,.004,GRN2);b.box(0,F-.275,z,x1-x0,.16,.03,.004,GRN2);b.box(0,F-.195,z,x1-x0,.02,.16,.004,GRN2)}
  for(let i=0;i<9;i++)b.box(x0+.10+i*(x1-x0-.2)/8,F-.115,zm,.09,.14,z1-z0,.010,i%2?WOOD:WOOD2);
  for(let i=0;i<21;i++)b.box((x0+x1)/2+((i*7)%3-1)*.012,F-.022,z0+.095+i*(z1-z0-.19)/20,x1-x0,.042,.178,.007,shade(WOOD,.84+((i*5)%7)*.055));
  // railing with armour plates outside it and sandbags inside
  const y=F,e=.06;K.railing(b,[[x0+e,y,.70],[x0+e,y,z0+e],[x1-e,y,z0+e],[x1-e,y,z1-e],[x0+.95,y,z1-e]],GRN2,{kick:false});
  for(let i=0;i<4;i++)b.box(x1+.006,F+.50,z0+.52+i*.995,.028,.92,.965,.010,i%2?GRN:shade(GRN,.93));for(let i=0;i<4;i++)for(const s of[-1,1])b.box(x1-.02,F+.88,z0+.52+i*.995+s*.32,.08,.07,.05,.008,STEEL);
  for(const x of[-1.45,-.40,.65])b.box(x+.3,F+.50,z0-.006,1.0,.92,.028,.010,GRN);
  K.sandbags(b,[[x1-.27,z0+.35],[x1-.27,z1-.2]],5,{y:F,mat:BAGS,seed:3});K.sandbags(b,[[1.45,z0+.27],[-1.7,z0+.27]],4,{y:F,mat:BAGS,seed:7});
}
const plan=(g=0)=>[[C[0]-g,C[3]+g],[C[1]+g,C[3]+g],[C[1]+g,C[2]-g],[C[0]-g,C[2]-g]];
function cab(b){
  const Q=plan(),o={y0:F+.02,sill:SILL,head:HEAD,y1:TOP,mat:GRN,dark:GRN2,style:'sheet',t:.07,flap:.46,lift:.55,skirt:0};
  for(let i=0;i<4;i++)cabWall(b,Q[i],Q[(i+1)%4],{...o,...(i===0?{gap:DOOR}:{}),...(i===3?{flap:.40}:{})});
  for(const[x,z]of Q)b.box(x*.985,(F+TOP)/2,z+(z>0?-.02:.02),.12,TOP-F,.12,.014,GRN2);
  // roof: four sloped sides with standing seams, cut flat for the searchlight
  const zc=(C[2]+C[3])/2,L=(hx,hz,y)=>[[-hx,y,zc-hz],[hx,y,zc-hz],[hx,y,zc+hz],[-hx,y,zc+hz]],hx=C[1]+.42,hz=(C[3]-C[2])/2+.42,t=.44;
  b.loft(L(hx,hz,TOP-.02),L(hx+.02,hz+.02,TOP+.06),.012,GRN2);b.loft(L(hx+.02,hz+.02,TOP+.058),L(t,t,CAP-.05),.016,GRN);b.loft(L(t+.05,t+.05,CAP-.06),L(t+.05,t+.05,CAP),.012,GRN2);
  const a=L(hx,hz,TOP+.066),c=L(t,t,CAP-.045),at=(i,u,w)=>{const j=(i+1)%4,p=a[i].map((v,k)=>v+(a[j][k]-v)*u),q=c[i].map((v,k)=>v+(c[j][k]-v)*u);return p.map((v,k)=>v+(q[k]-v)*w)};
  for(let i=0;i<4;i++){for(const u of[.2,.4,.6,.8])K.beam(b,at(i,u,.01),at(i,u,.99),.022,.045,GRN2,[0,1,0],.004);b.bar(a[i],c[i],.032,GRN2,7)}
  const m=(DOOR[0]+DOOR[1])/2,w=DOOR[1]-DOOR[0];onWall(b,'right',m,F,C[3]+.02,b=>K.frame(b,-w/2,w/2,0,2.02,GRN2,{sill:false,w:.06,d:.05}));
}
function inside(b){
  const D=(m,q=.72)=>shade(m,q),x0=C[0]+.08,x1=C[1]-.08,z0=C[2]+.08,z1=C[3]-.08,zc=(z0+z1)/2;
  b.box(0,TOP-.04,zc,x1-x0,.04,z1-z0,.004,D(GRN,.8));for(const x of[-.7,0,.7])b.box(x,TOP-.10,zc,.07,.09,z1-z0,.008,D(WOOD,.9));
  // timber lining, shelf with a field telephone and a radio, map, stove, bench, stores
  for(const[x,z,w,d]of[[x1-.005,zc,.02,z1-z0],[0,z0+.005,x1-x0,.02],[x0+.005,zc,.02,z1-z0]])for(let i=0;i<5;i++)b.box(x,F+.12+i*.20,z,w,.185,d,.004,D(WOOD,.8+(i%3)*.08));
  b.box(x1-.18,SILL-.09,zc,.34,.04,1.9,.006,D(WOOD));b.box(x1-.18,SILL+.03,-.95,.26,.20,.32,.016,GRN2);for(let i=0;i<3;i++)b.at(x1-.315,SILL+.05,-1.04+i*.09,0,PI,0).cyl(0,.025,.020,DARK,10,.004).pop();b.tube([[x1-.14,SILL+.12,-.84],[x1-.14,SILL+.45,-.83],[x1-.12,SILL+.60,-.82]],.005,DARK,4,6);
  b.box(x1-.19,SILL-.02,-.25,.20,.11,.24,.02,DARK);b.box(x1-.19,SILL+.055,-.25,.06,.045,.25,.014,RUB);b.box(x1-.19,SILL-.065,.20,.24,.02,.34,.004,WHT);
  for(const s of[-1,1])b.at(x1-.2,SILL-.03,.52+s*.036).cyl(-.08,.10,.034,DARK,12,.006).pop();
  b.box(x0+.22,F+.45,-.95,.38,.05,1.0,.01,WOOD);for(const z of[-1.38,-.52])b.box(x0+.22,F+.22,z,.34,.44,.05,.006,WOOD2);
  b.at(-.1,F,z0+.22);K.crate(b,.60,.30,.34,OLV);b.pop();b.at(-.1,F+.31,z0+.22,0,.06,0);K.crate(b,.54,.24,.30,GRN);b.pop();b.at(.62,F,z0+.15);K.jerryCan(b,OLV);b.pop();
  b.post(x1-.24,F,.60,.09,.48,RED,14,.03);b.at(.1,TOP-.13,zc,0,PI/2,0);K.striplight(b,1.0);b.pop();
}
function stairway(b){
  // two flights up the right side, turning on a landing at the front
  const L=18*RUN,x0=-1.95,lx=x0+L,ly=MID,zi=1.80,zo=3.61;
  b.at(x0,S,LANE[0]);K.stairs(b,18,GRN2,DARK,{run:RUN,w:.86});b.pop();b.at(lx,MID,LANE[1],0,PI,0);K.stairs(b,18,GRN2,DARK,{rise:(F-MID)/18,run:RUN,w:.86});b.pop();
  const deck=(a,c,y,z0,z1)=>{b.box((a+c)/2,y-.025,(z0+z1)/2,c-a,.05,z1-z0,.008,DARK);for(let i=0;i<Math.round((z1-z0)/.30);i++)b.box((a+c)/2,y+.004,z0+.15+i*.30,c-a-.05,.012,.22,.003,GRN2);for(const z of[z0,z1])b.box((a+c)/2,y-.11,z,c-a,.14,.06,.01,GRN2);for(const x of[a,c])b.box(x,y-.11,(z0+z1)/2,.06,.14,z1-z0,.01,GRN2)};
  deck(lx,lx+.92,ly,zi,zo);K.railing(b,[[lx+.03,ly,zo-.02],[lx+.89,ly,zo-.02],[lx+.89,ly,zi+.02],[lx+.03,ly,zi+.02]],GRN2);
  const tx=x0-.92;deck(tx,x0,F,.72,2.72);K.railing(b,[[x0-.04,F,2.70],[tx+.03,F,2.70],[tx+.03,F,.74],[P[0]-.02,F,.74]],GRN2);
  // posts under both landings, with ties back to the legs
  for(const z of[zi+.04,zo-.04]){b.box(lx+.86,(S+ly)/2-.09,z,.10,ly-S-.18,.10,.012,GRN2);b.box(lx+.86,S+.015,z,.26,.03,.26,.005,DARK)}
  K.line(b,[[lx+.86,.5,zi+.1],[lx+.86,ly-.25,zo-.1]],.022,GRN2,6);K.line(b,[[lx+.86,ly-.25,zi+.1],[lx+.86,.5,zo-.1]],.022,GRN2,6);
  for(const z of[.80,2.66]){b.box(tx+.06,(S+F)/2-.09,z,.11,F-S-.18,.11,.012,GRN2);b.box(tx+.06,S+.015,z,.28,.03,.28,.005,DARK)}
  for(const[a,c]of[[.5,2.4],[2.6,4.5],[4.7,F-.25]]){K.line(b,[[tx+.06,a,.85],[tx+.06,c,2.61]],.02,GRN2,6);K.line(b,[[tx+.06,c,.85],[tx+.06,a,2.61]],.02,GRN2,6)}
  for(const y of[2.35,4.55]){b.bar([tx+.06,y,.80],leg(-1,1,y),.028,GRN2,6);b.bar([tx+.06,y,.80],[tx+.06,y,2.66],.028,GRN2,6)}b.bar([lx,ly-.12,zi],leg(1,1,ly-.12),.028,GRN2,6);
}
function kit(b){
  // aerials, horns on the platform corner, lamp over the door
  b.at(C[0]+.12,TOP+.10,C[2]+.05);K.whip(b,3.1,-.05);b.pop();b.at(-1.75,F,-1.95);hornPole(b,3.15,[-.5,PI-.4,PI/2],GRN,GRN2);b.pop();b.bar([-1.75,F+1.9,-1.95],[C[0],F+1.9,C[2]],.014,GRN2,5);
  onWall(b,'right',.25,F+1.95,C[3]+.05,b=>K.bulkhead(b));
  // cable down a back leg to a switch box
  for(let i=0;i<2;i++)K.line(b,[[...leg(-1,-1,F-.4)].map((v,k)=>v+(k===0?-.20:k===2?i*.05:0)),[...leg(-1,-1,1.6)].map((v,k)=>v+(k===0?-.235:k===2?i*.05:0))],.015,i?STRAP:RUB,5);
  b.box(-2.22,1.35,-2.05,.20,.62,.44,.018,GRN2);b.box(-2.325,1.35,-2.05,.012,.50,.34,.005,GRN);b.tube([[-2.25,1.05,-2.05],[-2.35,.5,-2.0],[-2.7,S+.03,-1.8],[-3.3,S+.02,-1.7]],.022,RUB,6,12);
  // sandbagged position at the foot, inside the front legs
  K.sandbags(b,[[1.2,-2.36],[2.72,-2.36],[2.92,-2.15],[2.92,.55]],7,{y:S-.01,mat:BAGS,seed:14});
  // stores between the legs under tied canvas, fuel
  for(const[x,z,w,h,d,m,y,r]of[[-.4,-1.2,1.3,.6,.8,OLV,0,.05],[-.45,-1.2,1.1,.5,.7,GRN2,.61,-.05],[-.3,-.1,1.0,.5,.6,OLV,0,.12],[.9,-1.35,.9,.4,.5,GRN,0,1.4]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const[x,z]of[[-.2,.75],[-2.75,.2]])K.barrel(b,x,S,z,GRN);for(let i=0;i<2;i++){b.at(.75,S,.45+i*.2);K.jerryCan(b,i?OLV:shade(OLV,.8));b.pop()}
}
function doorLeaf(){const b=new Builder(),w=DOOR[1]-DOOR[0]-.02,m=(DOOR[0]+DOOR[1])/2,z=C[3]+.012;b.box(m,F+1.01,z,w,1.98,.04,.008,GRN);for(let i=0;i<5;i++)b.box(m-w/2+(i+.5)*w/5,F+.60,z+.024,.055,1.0,.022,.008,GRN);for(const y of[.12,1.18,1.88])b.box(m,F+y,z+.026,w-.04,.07,.022,.006,GRN2);b.box(m,F+1.52,z+.024,.34,.36,.016,.006,GRN2);b.box(m,F+1.52,z+.034,.26,.28,.006,.002,MAT.glass);
  b.box(m,F+1.0,z-.026,w-.12,1.8,.014,.005,WOOD);for(const y of[.35,1.65])b.box(DOOR[1]-.20,F+y,z+.040,.36,.055,.014,.004,STEEL);
  for(const s of[-1,1]){b.bar([DOOR[0]+.10,F+.95,z+s*.07],[DOOR[0]+.10,F+1.17,z+s*.07],.011,STEEL,6);for(const y of[.95,1.17])b.bar([DOOR[0]+.10,F+y,z],[DOOR[0]+.10,F+y,z+s*.07],.011,STEEL,6)}return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['legs',legs],['platform',platform],['cab',cab],['cab_inside',inside],['stairs',stairway],['kit',kit]])root.add(mk(shape(f),n));
  const hx=DOOR[1]-.01,hz=C[3]+.05,door=K.hinged(root,mk(doorLeaf(),''),'cab_door',[hx,0,hz]);
  const spin=new THREE.Group();spin.name='searchlight';spin.position.set(0,0,(C[2]+C[3])/2);spin.rotation.y=.3;spin.add(mk(shape(b=>{b.at(0,CAP,0);searchlight(b,GRN,GRN2,{r:.40});b.pop()}),'searchlight_mesh'));root.add(spin);const arms=weaponMount(root,mk,shape,[0,CAP,(C[2]+C[3])/2],GRN,GRN2);
  const ink='#c9c4b2',text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(t,w,h,x,y,z,r,seed)=>{const d=decal(text(t),w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};put('В-1',.70,.42,P[1]+.0215,F+.50,P[2]+.52+1.99,PI/2,3);
  // the stairs take one side: move everything so the slab's middle sits on the origin
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(3.7,0,1.4);root.add(spawn);root.children.forEach(c=>c.position.z-=.55);
  const unit={root,sheets:surfacesReady(),spawn,...arms,moving:[{node:door,name:'cab_door',axis:[0,1,0],limits:[0,95],moves:{doors:[[0,0],[1,95]]}}],radars:[{node:spin,name:'searchlight',axis:'y',speed:.35}]};showState(unit,'Searchlight');return unit}
