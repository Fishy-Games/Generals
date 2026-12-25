// USA tank traps: a short staggered field of separate pieces. x forward, y up, z right, metres.
// Our own layout. Welded I-beam hedgehogs in front, two rows of flat-topped concrete blocks behind, and short coils of wire on pickets.
import * as THREE from 'three';
import {PAINT,MAT} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,on,CONCRETE as CAST_SHEET} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as W from '../../../core/base-walls.js';

export const meta={
  id:'usa-tank-traps',name:'Tank Traps',faction:'usa',kind:'building',
  what:'Tank traps. Stop vehicles and let soldiers through',place:90,
  size:{hull:5.75,width:9.75},  // our own layout: how much ground the field covers
  contact:[2.95,5.0],
  shelter:[0,-5],           // no running gear to keep dark
  view:{close:11.5,look:.7,soft:1.6},
  sources:['https://en.wikipedia.org/wiki/Czech_hedgehog','https://en.wikipedia.org/wiki/Anti-tank_obstacles','https://en.wikipedia.org/wiki/Dragon%27s_teeth_(fortification)'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'The hedgehogs are 1.8 m beams, the length of the original Czech ones, but cut from 201 by 165 mm I-beam instead of angle steel',
    'Every piece of one kind is the same shape, with the same stains. They are turned different ways to hide the repeat',
    'The wire has no barbs',
    'No damaged or broken versions yet']
};
const TAN=K.still(PAINT.usa.main,1),TAN2=K.still(PAINT.usa.dark,1),{shade,mix}=K,{PI}=Math,CAST=on(mix(K.CONCRETE,TAN,.30,{r:.95,p:.45}),CAST_SHEET),D=W.DEEP;
const sq=(k,y)=>[[-k,y,-k],[k,y,-k],[k,y,k],[-k,y,k]];
const PIECES={
  hedgehog:[1.6,b=>W.hedgehog(b,{kind:'I',L:1.8,mat:TAN,end:TAN2})],
  tooth:[1,b=>{b.loft(sq(.5,D),sq(.5,.16),.025,shade(CAST,.88));b.loft(sq(.43,.15),sq(.23,1.02),.035,CAST);W.loop(b,0,1.02,0,.07);for(const s of[-1,1])b.box(s*.497,.03,0,.012,.12,.26,.002,MAT.hole)}],
  wire_coil:[1,b=>{W.coil(b,-.46,.46,.47,.42,8,{n:12,t:.007});for(const s of[-1,1]){b.box(0,.35,s*.47,.035,1.5,.035,.004,TAN2);W.strand(b,[0,1.0,s*.47],[s*.32,.03,s*.47])}W.strand(b,[0,.90,-.47],[0,.90,.47])}]
};
// what stands where: piece, x, z, turn. Every gap between two pieces is about 1.2 m
const FIELD=[...[-4.05,-1.35,1.35,4.05].map((z,i)=>['hedgehog',2.05,z,[.15,2.3,.9,3.4][i]]),...[-4.4,-2.2,0,2.2,4.4].map((z,i)=>['tooth',-.25,z,i%2*PI/2]),['wire_coil',-2.4,-3.3,0],['tooth',-2.4,-1.1,PI],['tooth',-2.4,1.1,PI/2],['wire_coil',-2.4,3.3,PI]];

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),geo={},pieces={},count={};
  for(const n in PIECES){const b=new Builder();PIECES[n][1](b);geo[n]=b.geometry()}
  for(const[n,x,z,r]of FIELD){const g=new THREE.Group(),i=count[n]=(count[n]||0)+1,m=new THREE.Mesh(geo[n],mat);g.name=i>1?`${n}_${i}`:n;m.name=g.name+'_mesh';m.castShadow=m.receiveShadow=true;g.position.set(x,0,z);g.rotation.y=r;g.add(m);root.add(g);pieces[n]??={node:g,length:PIECES[n][0]}}
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(3.6,0,0);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,pieces}}
