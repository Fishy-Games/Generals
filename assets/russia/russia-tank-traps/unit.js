// Russian tank traps: a short staggered field of separate pieces. x forward, y up, z right, metres.
// Our own layout. Two rows of sharp concrete pyramids in front, angle-steel hedgehogs behind, and low wooden frames strung with barbed wire.
import * as THREE from 'three';
import {PAINT,MAT} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,on,CONCRETE as CAST_SHEET} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as W from '../../../core/base-walls.js';

export const meta={
  id:'russia-tank-traps',name:'Tank Traps',faction:'russia',kind:'building',
  size:{hull:6.0,width:9.95},  // our own layout: how much ground the field covers
  contact:[3.05,5.1],
  shelter:[0,-5],           // no running gear to keep dark
  view:{close:11.5,look:.7,soft:1.6},
  sources:['https://en.wikipedia.org/wiki/Czech_hedgehog','https://www.globalsecurity.org/military/world/russia/dragons-teeth.htm','https://en.wikipedia.org/wiki/Dragon%27s_teeth_(fortification)'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'Real lines of concrete teeth are at least six rows deep. This is a short sample of two rows',
    'Every piece of one kind is the same shape, with the same stains. They are turned different ways to hide the repeat',
    'The wire has no barbs',
    'No damaged or broken versions yet']
};
const GRN=K.still(PAINT.russia.main,1),GRN2=K.still(PAINT.russia.dark,1),{shade,mix}=K,{PI}=Math,CAST=on(mix(K.CONCRETE,GRN,.40,{r:.95,p:.45}),CAST_SHEET),WOOD=shade(K.EARTH,.8),D=W.DEEP;
const sq=(k,y)=>[[-k,y,-k],[k,y,-k],[k,y,k],[-k,y,k]];
const PIECES={
  tooth:[1.05,b=>{b.loft(sq(.525,D),sq(.525,.10),.025,shade(CAST,.86));b.loft(sq(.47,.09),sq(.06,1.0),.03,CAST);W.loop(b,0,1.0,0,.06)}],
  hedgehog:[1.8,b=>W.hedgehog(b,{kind:'L',L:2.1,mat:GRN,end:GRN2})],
  // a knife rest: two wooden crosses on a pole, wire strung from one to the other
  wire_frame:[1.2,b=>{b.bar([0,.56,-.6],[0,.56,.6],.045,WOOD,7);const e=[];for(const s of[-1,1])for(const q of[-1,1]){b.bar([-q*.46,-.04,s*.46+q*.035],[q*.44,1.12,s*.46+q*.035],.036,WOOD,6);b.box(q*.03,.56,s*.46+q*.075,.05,.05,.02,.004,W.STEEL)}
    const P=[[.42,1.08],[.24,.84],[-.42,1.08],[-.24,.84],[.40,.05],[-.40,.05],[.25,.24],[-.25,.24]];for(const[x,y]of P)W.strand(b,[x,y,-.5],[x,y,.5]);for(const[i,j]of[[0,3],[2,1],[0,6],[2,7],[4,1],[5,3]])for(const s of[-1,1])W.strand(b,[...P[i],-.48*s],[...P[j],.48*s])}]
};
// what stands where: piece, x, z, turn. Every gap between two pieces is about 1.2 m
const FIELD=[...[-4.45,-2.225,0,2.225,4.45].map((z,i)=>['tooth',2.45,z,i%2*PI/2]),...[-3.35,-1.1125,1.1125,3.35].map((z,i)=>['tooth',.25,z,(i%3)*PI/2]),['wire_frame',-2.1,-4.3,.2],['hedgehog',-2.1,-1.5,.4],['hedgehog',-2.1,1.5,2.7],['wire_frame',-2.1,4.3,-.25]];

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),geo={},pieces={},count={};
  for(const n in PIECES){const b=new Builder();PIECES[n][1](b);geo[n]=b.geometry()}
  for(const[n,x,z,r]of FIELD){const g=new THREE.Group(),i=count[n]=(count[n]||0)+1,m=new THREE.Mesh(geo[n],mat);g.name=i>1?`${n}_${i}`:n;m.name=g.name+'_mesh';m.castShadow=m.receiveShadow=true;g.position.set(x,0,z);g.rotation.y=r;g.add(m);root.add(g);pieces[n]??={node:g,length:PIECES[n][0]}}
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(3.6,0,0);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,pieces}}
