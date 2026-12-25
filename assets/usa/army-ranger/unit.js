// US Army Ranger rifleman in fighting stance. x forward, y up, z right, metres.
import {flagPatch} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-usa.js';

export const meta={
  id:'army-ranger',name:'Army Ranger',faction:'usa',kind:'infantry',
  what:'Rifle squad, 5 men',place:120,
  size:{weapon:.838},            // M4A1 with the stock extended, without the suppressor
  squad:5,launcher:'upgrade',contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://en.wikipedia.org/wiki/M4_carbine','https://en.wikipedia.org/wiki/75th_Ranger_Regiment','https://soldiersystems.net/2019/06/25/patrolling-is-better-when-youre/'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip','The resting pose is the aiming stance, not the arms-out pose some engines expect when sharing animations between characters','Face is covered by eyewear and a neck gaiter','Kit is generic rather than exact brands']
};

export const build=dress({meta,rifle:K.rifle,magazine:K.magazine,launcher:K.launcher,back:K.back,patch:()=>flagPatch(.074,.044,true),
  head:[[K.face,'head'],[K.helmet(),'headKit']],
  parts:[[uniform,'uniform'],[boots(),'boots'],[K.legKit,'legKit'],[K.belt,'holster'],[K.carrier,'kit'],[K.assaultPack,'kit'],[K.sling,'sling'],[gloves(),'hands']]});
