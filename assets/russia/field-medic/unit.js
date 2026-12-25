// Russian medic with an aid bag and folded stretcher. x forward, y up, z right, metres.
import * as THREE from 'three';
import {CLOTH_RUSSIA,flagRussia} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-russia.js';
import * as C from '../../../core/kit-classes.js';

export const meta={
  id:'field-medic',name:'Field Medic',faction:'russia',kind:'infantry',
  twin:'combat-medic',
  size:{weapon:.90},
  squad:2,contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://rostec.ru/en/directions/weapons/products-projects/ak-12-ak-15-ak-19-assault-rifles/', 'https://en.wikipedia.org/wiki/Ratnik_(program)'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip', 'Kit is generic rather than exact brands', 'Medical badges are a white cross on green, because the red cross is protected by law', 'The stretcher is carried only']
};
const {glove,boot,sole,hard}=CLOTH_RUSSIA;
const flat=(x,y,z)=>new THREE.Matrix4().makeRotationY(-Math.PI/2).setPosition(x,y,z);
export const build=dress({meta,rifle:K.rifle,magazine:K.magazine,muzzle:[.650,0,0],tool:C.shears,marks:C.medMarks([[.15,flat(-.3685,.060,0)]]),patch:()=>flagRussia(.074,.048),
  head:[[K.face,'head'],[K.helmet,'headKit']],
  parts:[[uniform,'uniform'],[boots(boot,sole),'boots'],[K.legKit,'legKit'],[K.belt,'belt'],[K.vest,'kit'],[K.elbows,'uniform'],[C.aidBag(CLOTH_RUSSIA),'kit'],[K.sling,'sling'],[gloves(glove,hard),'hands']]});
