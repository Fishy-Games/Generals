// Supply point: a dump of crates and containers out on the map, there for whoever fetches it. x forward, y up, z right, metres.
// Our own layout: containers behind, goods on pallets under a net, and a lane of steel matting for one truck beside them.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {MAT,decal} from '../../../core/parts.js';
import {vehicleMat} from '../../../core/world.js';
import * as K from '../../../core/base.js';
import * as N from '../../../core/base-neutral.js';

export const meta={
  id:'supply-point',name:'Supply Point',faction:'neutral',kind:'building',
  what:'Supply point. Holds the supplies trucks fetch',place:10,
  size:{hull:18.9,width:16.6},  // our own layout: the gravel yard
  contact:[8.0,6.9],
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:21,look:1.5,soft:2},
  sources:['https://en.wikipedia.org/wiki/ISO_668','https://en.wikipedia.org/wiki/EUR-pallet','https://en.wikipedia.org/wiki/Drum_(container)','https://en.wikipedia.org/wiki/Marston_Mat'],
  known:[
    'An original layout. The containers (6.06 x 2.44 x 2.59 m) and pallets (1.2 m long) follow published sizes. The rest is our own estimate',
    'Goods go in five steps, a stack at a time, and not one crate at a time',
    'Only one container is open, and the closed ones never open',
    'The net does not move in the wind',
    'The steel lane is a plain version of pierced matting, with its holes drawn as dark spots',
    'No damaged or burning version yet']
};
const {fitting:DARK,steel:STEEL,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT,{RUST,YELLOW,PALE,BLUE,GRAVEL}=N,{shade,mix,CONCRETE}=K,{PI,sin,cos}=Math;
const G=.10,CARTON=shade(mix(CANV,BRASS,.35),1.12,{r:.97,m:0}),WOOD=shade(CANV,1.08),H=2.591,LANE=4.6; // LANE: middle of the truck's lane
const NET=[1.45,-1.6,3.6,3.7],MOVE=.95;                          // middle x and z, half sizes of the net
const shape=f=>{const b=new Builder();f(b);return b.geometry()};

function ground(b){N.yard(b,8.6,7.55,G,{seed:9,stones:560});
  // lane: steel matting, long enough for a truck to stand on and drive straight out
  for(let k=0;k<5;k++){b.at(-6.1+k*3.07,G-.012,LANE,0,0,0);K.piercedMat(b,8,shade(mix(STEEL,PALE,.22,{m:.35,r:.72,p:.6}),1.0),{L:3.4,seed:k+2});b.pop()}
  for(const x of[-7.0,-2.4,2.4,7.0])for(const s of[-1,1]){b.at(x,G,LANE+s*2.05);b.post(0,-.05,0,.035,.95,YELLOW,8,.004);b.post(0,.72,0,.037,.12,WHT,8,.002);b.pop()}
  // timber sleepers under the containers
  for(const[x,z]of[[-5.3,-5.2],[-5.3,-.9],[-5.3,-3.7],[-5.3,.7]])b.box(x,G+.05,z,5.8,.12,.24,.012,shade(CANV,.5))}
function camp(b){N.netRoof(b.at(NET[0],0,NET[1]),NET[2],NET[3],3.55,[CAN2,shade(CANV,.9),OLV,shade(CAN2,.75)],{seed:5,n:1700,ground:G});b.pop();
  // bits that stay when the goods are gone: hand pallet truck, tool box, fuel cans, lamp mast, a table with a radio
  b.push(new THREE.Matrix4().makeTranslation(MOVE,0,0));b.at(3.0,G,1.05,0,-.4,0);for(const s of[-1,1]){b.box(-.1,.10,s*.19,1.15,.055,.15,.01,YELLOW);b.at(-.60,.045,s*.19,0,PI/2,0).cyl(-.05,.05,.045,DARK,12).pop()}b.box(.56,.24,0,.22,.36,.46,.02,YELLOW);b.at(.60,.09,0,0,PI/2,0).cyl(-.11,.11,.09,DARK,14).pop();b.bar([.62,.40,0],[.92,1.18,0],.020,DARK,8);b.tube([[.92,1.16,0],[.94,1.22,.14],[.98,1.34,.12],[.98,1.34,-.12],[.94,1.22,-.14],[.92,1.16,0]],.014,DARK,6,20);b.pop();
  for(let i=0;i<4;i++){b.at(5.2+(i%2)*.24,G,-4.2+(i>>1)*.42,0,PI/2+.05*i,0);K.jerryCan(b,i%3?K.still(RUST):K.still(BLUE));b.pop()}
  b.at(5.4,G,2.15);K.floodlight(b,5.2,PALE);b.pop();
  b.at(4.6,G,-1.0,0,PI/2,0);K.workbench(b,1.7);b.box(-.45,1.06,.38,.42,.30,.30,.02,OLV);b.box(-.45,1.06,.535,.34,.20,.01,.003,DARK);for(let i=0;i<3;i++)b.at(-.56+i*.11,1.02,.545,PI/2,0,0).post(0,0,0,.02,.02,PALE,8,.003).pop();b.at(-.60,1.21,.30);K.whip(b,1.5);b.pop();b.box(.30,.925,.36,.30,.012,.42,.002,PALE);b.at(.62,.91,.30).lathe([[0,0],[0,.04],[.10,.04],[.10,0]],10,RED).pop();b.pop();
  // signboard by the lane
  for(const s of[-1,1])b.box(5.95,G+.80,1.75+s*.0-(s>0?0:1.4),.07,1.8,.07,.008,shade(CANV,.7));b.box(6.0,G+1.35,1.05,.05,.70,1.75,.008,shade(PALE,1.15));b.pop()}

export function build(){
  const mat=vehicleMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  root.add(mk(shape(ground),'ground'),mk(shape(camp),'camp'));
  // goods in stacks: each stack is one node, and the game takes them away one after another as the point is used up
  const load=[1,2,3,4,5].map(i=>{const g=new THREE.Group();g.name='load_'+i;root.add(g);return g}),put=(geo,name,list)=>list.forEach(([i,x,y,z,r=0],k)=>{const m=mk(geo,name+'_'+(k+1));m.position.set(x+(/^container/.test(name)||x<-6?0:MOVE),y,z);m.rotation.y=r;(i?load[i-1]:root).add(m)});
  const dir=PI/2,Z=G+.11; // containers stand with their doors to the front
  put(shape(b=>K.freightContainer(b,RUST,shade(RUST,.6))),'container_red',[[0,-5.3,Z,-4.45,0]]);
  put(shape(b=>K.freightContainer(b,BLUE,shade(BLUE,.6),{open:.92})),'container_open',[[0,-5.3,Z,-.10,0]]);
  put(shape(b=>K.freightContainer(b,K.still(PALE,.9),shade(PALE,.6))),'container_pale',[[2,-5.3,Z+H,-4.45,PI]]);
  const pal=(kind,o)=>shape(b=>K.palletLoad(b,kind,o)),y=G,X=NET[0],Q=NET[1];
  put(pal('cartons',{mats:[CARTON,shade(CARTON,.9)],seed:3}),'cartons',[[1,3.0,y,-1.3,.05],[3,1.35,y,-1.25,-.04],[5,-.35,y,-1.3,.06],[4,1.4,y,.45,PI/2+.05]]);
  put(pal('sacks',{mats:[shade(CANV,1.35),shade(CANV,1.2)],seed:5}),'sacks',[[1,2.95,y,-2.75,-.06],[4,1.3,y,-2.7,.03],[5,-.4,y,.4,-.04]]);
  put(pal('drums',{mats:[BLUE,shade(BLUE,.85),RUST],seed:6}),'drums',[[2,3.0,y,-4.25,.04],[3,1.3,y,-4.2,.0],[5,-2.0,y,1.05,.1]]);
  put(pal('tarp',{mats:[mix(BLUE,CAN2,.45)],seed:8}),'covered',[[2,-.35,y,-2.75,.05],[4,-.4,y,-4.2,-.05]]);
  put(shape(b=>K.packingCase(b,1.5,1.15,1.1,WOOD,4)),'case',[[1,4.55,y,-2.85,.1],[3,-2.0,y,-4.3,0],[3,-1.98,y+1.15,-4.28,.06],[5,-6.4,Z+.16,-.10,0]]);
  put(shape(b=>K.packingCase(b,.8,.62,.62,shade(WOOD,.9),7)),'small_case',[[1,4.6,y+1.15,-2.8,.4],[2,4.65,y,-4.4,-.25],[4,-2.05,y,-2.75,.15],[4,-2.0,y+.62,-2.72,-.2],[5,1.5,y,1.55,.3]]);
  put(pal('empty',{seed:9}),'empty_pallets',[[0,-1.9,y,-.6,.07]]);
  const ink=(t,k=.86)=>(g,w,h)=>{g.fillStyle='#1d1a16';g.font=`700 ${h*k}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},d=decal(ink('SUPPLIES',.66),1.62,.46,512,3);d.position.set(6.029+MOVE,G+1.35,1.05);d.rotation.y=dir;root.add(d);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(4.6,0,LANE);root.add(spawn);
  const from=n=>[1,2,3,4,5].slice(0,n).map(i=>'load_'+i);
  return{root,spawn,loads:load.map(g=>g.name),states:{Full:[],'Half used':from(3),Empty:from(5)}}}
