// USA Research Centre: where better armour and better fences are developed. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at armour test sites: a steel test hall with a press and cut-open armour,
// and a long two-stage gas gun beside it that fires into a steel target tank.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as D from '../../../core/base-radar.js';
import * as L from '../../../core/base-research.js';

export const meta={
  id:'usa-research-centre',name:'Research Centre',faction:'usa',kind:'building',
  what:'Research centre. Better armour and better fences',place:165,
  size:{hull:22,width:18},      // our own design size: the concrete slab
  contact:[11,9],               // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:27,look:3.4,soft:2.2},
  sources:['https://www.nasa.gov/wp-content/uploads/2015/07/wstf_hypervelocity_impact_fact_sheet.pdf','https://www.nasa.gov/centers/wstf/site_tour/remote_hypervelocity_test_laboratory/two_stage_light_gas_guns.html'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real site. The gun follows the idea of the two-stage gas guns at NASA White Sands: a wide pump tube, a thin launch tube and a closed target tank',
    'The biggest real one is over 50 m from the breech to the target tank. This one is about 18 m, so it fits the base',
    'The size of the target tank, the hall and everything else is our own estimate, drawn round doors, steps and seats of human size',
    'The gun does not fire. The press and the hoist do not move',
    'Only the front part of the hall has an inside',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or half-built version yet']
};
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),PANEL=PAINT.usa.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,olive:OLV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,onWall}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),{PI,sin,cos}=Math,{S,HALL}=L,{x0,x1,z0,z1,top,dw,dh}=HALL,CZ=HALL.z,W=z1-z0,LEN=x1-x0,RIDGE=1.15;
const GZ=-4.25,GY=2.3,TA=3.0,TB=7.4,TR=1.75;                 // gas gun: its line, height, target tank from, to, radius

function slab(b){
  b.prism([[-11,-.7],[11,-.7],[11,.02],[10.4,S],[-10.4,S],[-11,.02]],-9,9,.03,CONCRETE);
  for(const x of[-6.6,-2.2,2.2,6.6])b.box(x,S+.001,0,.03,.006,17.9,.001,CONCRETE_DARK);for(const z of[-4.4,.4])b.box(0,S+.001,z,20.7,.006,.03,.001,CONCRETE_DARK);
  // worn yellow lines in front of the door and along the gun
  for(const s of[-1,1])b.box(8.1,S+.003,CZ+s*2.3,4.2,.006,.12,.001,K.SAFETY);b.box(0,S+.003,GZ+2.55,20,.006,.10,.001,K.SAFETY);
}
const roofY=z=>top+RIDGE*(1-Math.abs(z-CZ)/(W/2));
function hall(b){
  const O={mat:TAN,core:TAN2,pitch:.30},hole=[W/2-dw,W/2+dw,S-.02,dh];
  onWall(b,'front',x1,0,z1,b=>K.ribbed(b,W,S-.02,top,{...O,holes:[hole]}));onWall(b,'back',x0,0,z0,b=>K.ribbed(b,W,S-.02,top,O));
  onWall(b,'right',x0,0,z1,b=>K.ribbed(b,LEN,S-.02,top,{...O,holes:[[1.4,3.0,1.6,2.6],[5.4,7.0,1.6,2.6]]}));onWall(b,'left',x1,0,z0,b=>K.ribbed(b,LEN,S-.02,top,{...O,holes:[[9.0,9.95,S-.02,S+2.1],[2.2,3.8,3.3,4.3],[5.6,7.2,3.3,4.3],[11.6,13.2,3.3,4.3]]}));
  for(const x of[x0+2.2,x0+6.2])onWall(b,'right',x,2.1,z1,b=>K.windowUnit(b,TAN,TAN2,{w:1.6,h:1.0,n:3}));for(const u of[3.0,6.4,12.4])onWall(b,'left',x1-u,3.8,z0,b=>K.louvre(b,1.6,1.0,DARK,TAN2));onWall(b,'left',x1-9.475,S,z0,b=>K.door(b,TAN,TAN2));
  // gables, corner posts, plinth, gutters
  for(const[x,s]of[[x1,1],[x0,-1]]){const X=x-s*.11;b.at(X,0,CZ,0,PI/2,0).prism([[-W/2,top-.02],[W/2,top-.02],[0,top+RIDGE-.05]],-.11,.11,.01,TAN).pop();b.box(x+s*.02,top,CZ,.10,.18,W+.1,.012,TAN2)}
  for(const x of[x0,x1])for(const z of[z0,z1])b.box(x,(S+top)/2,z,.26,top-S,.26,.025,TAN2);for(const z of[z0,z1]){const s=Math.sign(z-CZ);b.box((x0+x1)/2,S+.14,z+s*.06,LEN,.28,.14,.02,CONCRETE_DARK);b.at((x0+x1)/2,top-.06,z+s*.42);b.box(0,0,0,LEN+.5,.14,.16,.02,TAN2);b.pop();for(const x of[x0+.5,x1-.5])b.tube([[x,top-.1,z+s*.42],[x,top-.4,z+s*.14],[x,S+.3,z+s*.14]],.05,TAN2,8,12)}
  b.at(0,0,CZ,0,PI/2,0);for(const s of[-1,1])K.seamRoof(b,[s*(W/2+.38),top-.10],[0,top+RIDGE],x0-.25,x1+.35,TAN,TAN2,{pitch:.55});b.pop();b.box((x0+x1)/2,top+RIDGE+.09,CZ,LEN+.62,.10,.46,.02,TAN2);
  // door frame, visor, lamps, bollards
  for(const s of[-1,1]){b.box(x1+.07,(S+dh)/2,CZ+s*(dw+.09),.16,dh-S,.18,.014,TAN2);b.at(x1+1.0,S-.03,CZ+s*(dw+.75));K.bollard(b,TAN2);b.pop();onWall(b,'front',x1+.06,3.0,CZ+s*(dw+.62),b=>K.bulkhead(b))}b.box(x1+.07,dh+.09,CZ,.16,.18,dw*2+.36,.014,TAN2);
  b.at(x1+.05,dh+.42,CZ,0,0,-.12).box(.6,0,0,1.2,.06,dw*2+.8,.012,TAN2).pop();for(const s of[-1,1])b.bar([x1+.06,dh+.78,CZ+s*2.1],[x1+1.1,dh+.33,CZ+s*2.1],.016,STEEL,5);
}
function room(b){
  K.room(b,-4.0,x1-.24,z0+.24,z1-.24,S,top-.24,{floor:CONCRETE,low:TAN2,high:shade(WHT,.6,{r:.95}),line:K.SAFETY});
  L.inside(b,{mat:TAN,dark:TAN2,cloth:CANVASTAN,shell:TAN2,skin:PANEL,paint:shade(PANEL,1.1)});
  onWall(b,'front',-3.95,S+.03,CZ,b=>{D.consoleDesk(b,2.6,3,shade(TAN2,.75),{seed:14});b.at(0,2.35,.05);D.screen(b,2.2,1.1,{seed:9});b.pop();for(const s of[-1,1]){b.at(s*1.9,0,0);D.rack(b,shade(TAN2,.6),{seed:s+7});b.pop()}});
  b.at(-2.6,S+.03,CZ,0,PI/2,0);D.seat(b,shade(CAN2,.8));b.pop();
}
const CANVASTAN=on(shade(MAT.canvas,.95),CANVAS);

// the gun: breech, pump tube, coupling, launch tube, blast tank, on a steel bed over concrete feet
function gun(b){
  b.at(0,GY,GZ);
  b.lathe([[-10.1,0],[-10.1,.34],[-10.06,.38],[-9.0,.38],[-8.96,.34],[-8.96,.27]],26,TAN2);b.lathe([[-10.28,0],[-10.28,.16],[-10.1,.16]],16,STEEL);for(let i=0;i<8;i++){const a=i*PI/4;b.at(-10.12,cos(a)*.27,sin(a)*.27).cyl(0,.06,.035,STEEL,6,.004).pop()}
  b.lathe([[-8.97,.27],[-3.9,.27]],26,TAN);for(const x of[-8.95,-7.25,-5.55,-3.95])b.lathe([[x-.09,.27],[x-.09,.40],[x-.075,.415],[x+.075,.415],[x+.09,.40],[x+.09,.27]],24,TAN2);for(const x of[-7.25,-5.55])for(let i=0;i<10;i++){const a=i*PI/5;b.at(x,cos(a)*.35,sin(a)*.35).cyl(-.125,.125,.022,STEEL,6,.004).pop()}
  b.lathe([[-3.86,.27],[-3.86,.50],[-3.82,.54],[-2.70,.54],[-2.66,.50],[-2.30,.20],[-2.30,.12]],28,TAN2);for(const x of[-3.55,-3.0])b.lathe([[x-.05,.54],[x-.05,.575],[x+.05,.575],[x+.05,.54]],28,STEEL);
  b.lathe([[-2.3,.12],[.2,.12]],18,shade(STEEL,1.2));for(const x of[-1.2])b.lathe([[x-.08,.12],[x-.08,.19],[x+.08,.19],[x+.08,.12]],18,TAN2);
  b.lathe([[.1,.12],[.1,.45],[.2,.72],[.4,.80],[2.1,.80],[2.3,.72],[2.4,.45],[2.4,.24],[TA+.05,.24]],30,TAN);for(const x of[.42,1.25,2.08])b.lathe([[x-.05,.80],[x-.05,.86],[x+.05,.86],[x+.05,.80]],30,TAN2);b.at(1.25,.78,0);b.post(0,0,0,.20,.22,TAN2,18,.01);b.post(0,.21,0,.27,.06,STEEL,18,.008);b.pop();
  b.pop();
  // bed: two beams, cross pieces, feet
  for(const s of[-1,1]){const z=GZ+s*.42;b.box(-4.0,GY-.78,z,12.3,.05,.24,.008,TAN2);b.box(-4.0,GY-.92,z,12.3,.26,.03,.004,TAN2);b.box(-4.0,GY-1.06,z,12.3,.05,.24,.008,TAN2);for(let i=0;i<12;i++)b.box(-9.7+i*1.04,GY-.92,z,.02,.24,.21,.003,TAN2)}
  for(const x of[-9.5,-7.25,-5.0,-3.3,-1.2,.42,2.08]){const r=x<-8.9?.38:x<-3.9?.27:x<-2.5?.54:x<.1?.12:.80;b.box(x,GY-.72,GZ,.22,.10,1.1,.012,TAN2);b.box(x,GY-r/2-.36,GZ,.16,Math.max(.1,.72-r),.30,.012,TAN);if(r<.6)b.lathe.call(b.at(x,GY,GZ),[[-.07,r],[-.07,r+.05],[.07,r+.05],[.07,r]],22,DARK),b.pop()}
  for(const x of[-9.3,-6.4,-3.4,-.8,1.5]){b.box(x,(S+GY-1.09)/2,GZ,.60,GY-1.09-S,1.35,.04,CONCRETE);for(const s of[-1,1])b.box(x,GY-1.075,GZ+s*.42,.44,.03,.34,.005,STEEL)}
  // gas pipes from the bottles, gauges, control box
  K.pipe(b,[[-8.3,1.86,-7.0],[-8.3,2.9,-7.0],[-8.3,2.9,GZ-.1],[-8.3,GY+.25,GZ-.1]],.045,PANEL);K.pipe(b,[[-3.3,GY+.5,GZ],[-3.3,GY+1.0,GZ],[-3.3,GY+1.0,GZ-2.2],[-3.3,S+.9,GZ-2.2]],.045,STEEL);K.valveWheel(b,-3.3,GY+1.22,GZ,.16);
  b.box(-3.3,S+.55,GZ-2.45,1.1,1.1,.7,.03,PANEL);onWall(b,'right',-3.3,S+.62,GZ-2.10,b=>K.louvre(b,.8,.5,DARK,TAN2));b.box(-6.4,S+.85,GZ+1.35,.60,1.3,.34,.02,TAN);for(let i=0;i<6;i++)b.box(-6.55+(i%3)*.15,S+1.32-(i>2)*.16,GZ+1.525,.07,.07,.02,.008,i===0?RED:WHT);D.cables(b,[[-6.4,GZ+1.4],[-5.2,GZ+2.0],[-4.0,.2],[-3.6,.9]],3,S+.03);
}
// target tank on saddles. Its round door at the front is a moving part, so the tank is hollow
function tank(b){
  b.at(0,GY,GZ).lathe([[TA,.24],[TA,.9],[TA+.10,1.35],[TA+.34,1.64],[TA+.62,TR],[TB-.14,TR],[TB-.14,TR+.13],[TB,TR+.13],[TB,TR-.06],[TA+.7,TR-.06],[TA+.4,1.4],[TA+.3,.24],[TA,.24]],48,TAN,[...Array(9).fill(TAN),shade(DARK,.9),shade(DARK,.55),HOLE,TAN]);
  for(const x of[4.0,5.1,6.2])b.lathe([[x-.05,TR],[x-.05,TR+.10],[x+.05,TR+.10],[x+.05,TR]],48,TAN2);for(let i=0;i<20;i++){const a=(i+.5)*PI/10;b.at(TB-.07,cos(a)*(TR+.11),sin(a)*(TR+.11)).cyl(-.10,.10,.035,STEEL,6,.004).pop()}
  // portholes, pump pipe, lifting eyes
  for(const s of[-1,1])for(const x of[4.55,5.65]){b.at(x,.55,s*1.62,0,-s*PI/2,s*.0);b.at(0,0,0,0,0,.33).lathe([[-.1,.30],[.14,.30],[.16,.28],[.16,.18]],22,TAN2).lathe([[.10,.19],[.10,0]],22,MAT.glass).pop();b.pop()}for(const x of[4.2,6.5])K.torus(b,x,TR+.12,0,.11,.03,STEEL,0,0,0,12);b.pop();
  for(const x of[4.0,6.2]){b.at(x,S,GZ);b.prism([[-.24,0],[.24,0],[.24,.10],[-.24,.10]],-1.55,1.55,.012,TAN2);const pts=[];for(let i=0;i<=8;i++){const a=PI*1.5+(i/8-.5)*1.5;pts.push([cos(a)*(TR+.09),GY-S+sin(a)*(TR+.09)])}b.at(0,0,0,0,PI/2,0).prism([[-1.4,.08],[1.4,.08],...pts.map(p=>[-p[0],p[1]]).sort((a,c)=>c[0]-a[0])],-.12,.12,.01,TAN).pop();b.pop()}
  // target inside: a plate on a stand
  b.at(5.8,GY-1.35,GZ,0,PI/2,0);b.box(0,-.12,0,2.0,.10,1.3,.01,DARK);L.plateStand(b,1.5,1.75,TAN,DARK,{hits:4,seed:3});b.pop();
  // steps and landing in front of the door
  b.box(8.45,S+.09,GZ,1.3,.18,2.4,.02,TAN2);for(let i=0;i<5;i++)b.box(8.45,S+.185,GZ-.96+i*.48,1.26,.02,.46,.004,DARK);
}
const lidHinge=[TB+.06,GY,GZ-TR-.12];
function lid(b){b.at(0,GY,GZ).lathe([[TB+.01,0],[TB+.01,TR+.11],[TB+.03,TR+.13],[TB+.13,TR+.13],[TB+.15,TR+.10],[TB+.15,1.5],[TB+.30,1.25],[TB+.46,.7],[TB+.50,0]],48,TAN);b.at(TB+.49,0,0);b.lathe([[0,.30],[.03,.30],[.03,.22],[.02,.20],[.02,0]],20,TAN2);b.pop();K.torus(b,TB+.62,0,.0,.34,.026,RED,0,PI/2,0,22);for(let i=0;i<3;i++){const a=i*PI/3;b.bar([TB+.62,cos(a)*.34,sin(a)*.34],[TB+.62,-cos(a)*.34,-sin(a)*.34],.016,STEEL,5)}b.bar([TB+.46,0,0],[TB+.64,0,0],.05,STEEL,10);
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4;b.at(TB+.17,cos(a)*1.72,sin(a)*1.72,a,0,0).box(.02,0,0,.10,.26,.16,.012,STEEL).pop()}for(const y of[-.7,.7]){b.box(TB+.14,y,-TR+.35,.12,.18,1.0,.012,TAN2);b.post(TB+.06,y-.13,-TR-.12,.055,.26,STEEL,12,.006)}b.pop()}

function yard(b){
  // plates that have been shot at, leaning along the front
  for(const[x,z,r,w,h,s]of[[9.4,.55,PI/2+.15,1.7,1.7,5],[9.3,-1.3,PI/2-.10,1.4,1.4,6]]){b.at(x,S,z,0,r,0);L.plateStand(b,w,h,s===5?TAN:shade(L.RAW,1.1),TAN2,{hits:6,seed:s});b.pop()}
  for(const[x,y,z,w,h,d,m,r]of[[-10.2,0,.3,.9,.5,.6,OLV,.1],[8.8,0,8.0,1.2,.6,.7,OLV,.1],[8.8,.6,8.0,.8,.4,.5,TAN2,-.1],[10.0,0,7.9,.8,.5,.6,CAN2,.2],[.6,0,-7.7,1.1,.6,.7,TAN2,.05]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(let i=0;i<4;i++){b.at(2.0,S+.02+i*.13,-7.6,0,(i%2-.5)*.06,0).box(0,.05,0,1.7,.10,1.2,.012,i%2?L.RAW:TAN).pop()}for(const s of[-1,1])b.box(2.0+s*.6,S-.01,-7.6,.12,.08,1.3,.01,shade(MAT.canvas,.6));
  K.sandbags(b,[[3.9,-8.2],[10.2,-8.2]],5,{y:S,seed:8,mat:on(K.SANDBAG,CANVAS)});
  b.at(-10.2,S,-1.2,0,PI/2,0);D.cableDrum(b);b.pop();for(const[x,z]of[[-10.3,2.2],[-10.25,2.95]])K.barrel(b,x,S,z,OLV);
  // whips and a small dish on the roof
  b.at(x0+1.2,roofY(CZ+1.2)-.05,CZ+1.2);K.whip(b,3.6,.06);b.pop();b.at(x0+2.4,roofY(CZ+1.4)-.05,CZ+1.4);b.post(0,0,0,.05,1.1,TAN2,12);b.at(.1,1.25,0,0,-.5,.7);K.dish(b,.55,shade(TAN,1.05),TAN2);b.pop();b.pop();
}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['hall',hall],['target_tank',tank],['gas_gun',gun],['test_room',room],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('blast_wall',shape(b=>K.blastWall(b)),[...Array(8).keys()].map(i=>[-9.6+i*1.52,S-.02,-8.4]));
  copies('gas_rack',shape(b=>L.gasRack(b,8,[shade(WHT,.75),TAN2,shade(WHT,.75),OLV],DARK)),[[-8.5,S,-7.1],[-6.1,S,-7.1]]);
  copies('generator',shape(b=>K.generator(b,TAN,TAN2)),[[.2,S,-.45]]);
  copies('air_conditioner',shape(b=>K.acUnit(b,TAN,TAN2)),[[-7.0,S,.55],[-5.6,S,.55]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.8,TAN2)),[[7.9,S,8.5,.5],[3.0,S,-6.5,-.5]]);
  const fans=[[-1.2,0],[-4.2,0]].map(([x],i)=>[x,top+RIDGE+.02,CZ]);copies('fan_housing',shape(b=>L.fanBase(b,TAN,TAN2)),fans);
  const fg=shape(L.blades),radars=fans.map((p,i)=>{const n=new THREE.Group();n.name='fan_'+(i+1);n.position.set(...p);n.rotation.y=i*.7;n.add(mk(fg,n.name+'_mesh'));root.add(n);return{node:n,name:n.name,axis:'y',speed:5.5-i}});
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left';return{node:K.hinged(root,mk(shape(b=>L.leaf(b,s,TAN,TAN2,K.SAFETY)),''),name,L.hinge(s)),name,axis:[0,1,0],limits:s>0?[-105,0]:[0,105],moves:{doors:[[0,0],[1,-105*s]]}}});
  moving.push({node:K.hinged(root,mk(shape(lid),''),'tank_door',lidHinge),name:'tank_door',axis:[0,1,0],limits:[0,100],moves:{doors:[[0,0],[1,100]]}});
  const ink='#1c1b18',put=(t,w,h,x,y,z,r,seed)=>{const d=decal((g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d);return d};
  put('TEST RANGE 2',2.6,.42,x1+.0045,top+.36,CZ,PI/2,3);{const d=put('16',.55,.42,x1+.1325,1.75,CZ+1.1,PI/2,5),n=moving[0].node;d.position.sub(n.position);n.add(d)}
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(11.4,0,CZ);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,radars}}
