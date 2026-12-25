// US medic with an aid bag and folded stretcher. x forward, y up, z right, metres.
import * as THREE from 'three';
import {CLOTH,flagPatch} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-usa.js';
import * as C from '../../../core/kit-classes.js';

export const meta={
  id:'combat-medic',name:'Combat Medic',faction:'usa',kind:'infantry',
  what:'Medics, 2 men',place:170,
  size:{weapon:.838},
  squad:2,contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://en.wikipedia.org/wiki/M4_carbine', 'https://en.wikipedia.org/wiki/75th_Ranger_Regiment'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip', 'Kit is generic rather than exact brands', 'Medical badges are a white cross on green, because the red cross is protected by law', 'The stretcher is carried only']
};

const flat=(x,y,z)=>new THREE.Matrix4().makeRotationY(-Math.PI/2).setPosition(x,y,z);
export const build=dress({meta,rifle:K.rifle,magazine:K.magazine,tool:C.shears,marks:C.medMarks([[.15,flat(-.3685,.060,0)]]),patch:()=>flagPatch(.074,.044,true),
  head:[[K.face,'head'],[K.helmet({nvg:false}),'headKit']],
  parts:[[uniform,'uniform'],[boots(),'boots'],[K.legKit,'legKit'],[K.belt,'holster'],[K.carrier,'kit'],[C.aidBag(CLOTH),'kit'],[K.sling,'sling'],[gloves(),'hands']]});
