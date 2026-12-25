// US anti-tank team: one man with a Javelin missile launcher, two riflemen covering him. x forward, y up, z right, metres.
import {CLOTH,flagPatch} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-usa.js';
import * as C from '../../../core/kit-classes.js';

export const meta={
  id:'javelin-team',name:'Javelin Team',faction:'usa',kind:'infantry',
  what:'Anti-tank team, 3 men',place:140,
  size:{weapon:.838},
  squad:3,roles:['gunner','rifleman','rifleman'],launcher:'always',contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://en.wikipedia.org/wiki/FGM-148_Javelin', 'https://www.nzdf.mil.nz/nzdf/our-equipment/firepower/javelin-medium-range-anti-armour-weapon-mraaw/', 'https://en.wikipedia.org/wiki/M4_carbine'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip', 'Kit is generic rather than exact brands', 'The launch tube is not thrown away after firing yet']
};

const head=[[K.face,'head'],[K.helmet({nvg:false}),'headKit']],body=[[uniform,'uniform'],[boots(),'boots'],[K.legKit,'legKit'],[K.belt,'holster'],[K.carrier,'kit'],[K.sling,'sling'],[gloves(),'hands']];
const gunner=dress({meta,rifle:K.rifle,magazine:K.magazine,launcher:K.javelin,back:K.javelinBack,tube:K.javelinFit,patch:()=>flagPatch(.074,.044,true),head,parts:body});
const rifleman=dress({meta,rifle:K.rifle,magazine:K.magazine,patch:()=>flagPatch(.074,.044,true),head,parts:[...body,[K.assaultPack,'kit']]});
// member 1 is the leader and carries the Javelin; the others are riflemen
export const build=(member=1)=>member===1?gunner():rifleman();
