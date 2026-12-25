// US engineer with a mine detector, tools and demolition charge. x forward, y up, z right, metres.
import {CLOTH,flagPatch} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-usa.js';
import * as C from '../../../core/kit-classes.js';

export const meta={
  id:'combat-engineer',name:'Combat Engineer',faction:'usa',kind:'infantry',
  what:'Engineers, 3 men',place:160,
  size:{weapon:.838},
  squad:3,contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://en.wikipedia.org/wiki/M4_carbine', 'https://en.wikipedia.org/wiki/75th_Ranger_Regiment'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip', 'Kit is generic rather than exact brands', 'The mine detector is carried only; there is no sweeping movement yet']
};

export const build=dress({meta,rifle:K.rifle,magazine:K.magazine,tool:C.wrench,patch:()=>flagPatch(.074,.044,true),
  head:[[K.face,'head'],[K.helmet({nvg:false}),'headKit'],[K.headlamp,'headKit']],
  parts:[[uniform,'uniform'],[boots(),'boots'],[K.legKit,'legKit'],[K.belt,'holster'],[K.carrier,'kit'],[K.assaultPack,'kit'],[C.mineDetector(CLOTH.hard),'kit'],[C.sapperTools(CLOTH),'kit'],[K.sling,'sling'],[gloves(),'hands']]});
