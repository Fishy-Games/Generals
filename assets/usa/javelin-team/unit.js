// US anti-tank gunner with a Javelin missile launcher. x forward, y up, z right, metres.
import {CLOTH,flagPatch} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-usa.js';
import * as C from '../../../core/kit-classes.js';

export const meta={
  id:'javelin-team',name:'Javelin Team',faction:'usa',kind:'infantry',
  size:{weapon:.838},
  squad:2,launcher:'always',contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://en.wikipedia.org/wiki/FGM-148_Javelin', 'https://www.nzdf.mil.nz/nzdf/our-equipment/firepower/javelin-medium-range-anti-armour-weapon-mraaw/', 'https://en.wikipedia.org/wiki/M4_carbine'],
  known:['Fingers do not move on their own; each hand moves as one piece', 'Kit is generic rather than exact brands', 'The launch tube is not thrown away after firing yet', 'Both soldiers carry a complete launcher']
};

export const build=dress({meta,rifle:K.rifle,magazine:K.magazine,launcher:K.javelin,back:K.javelinBack,tube:K.javelinFit,patch:()=>flagPatch(.074,.044,true),
  head:[[K.face,'head'],[K.helmet({nvg:false}),'headKit']],
  parts:[[uniform,'uniform'],[boots(),'boots'],[K.legKit,'legKit'],[K.belt,'holster'],[K.carrier,'kit'],[K.sling,'sling'],[gloves(),'hands']]});
