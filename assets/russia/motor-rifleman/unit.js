// Russian motor rifleman in fighting stance. x forward, y up, z right, metres.
import {CLOTH_RUSSIA,flagRussia} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-russia.js';

export const meta={
  id:'motor-rifleman',name:'Motor Rifleman',faction:'russia',kind:'infantry',
  twin:'army-ranger',
  size:{weapon:.90},             // AK-12, 0.875 to 0.935 m depending on the stock
  squad:5,launcher:'upgrade',contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://rostec.ru/en/directions/weapons/products-projects/ak-12-ak-15-ak-19-assault-rifles/','https://en.wikipedia.org/wiki/Ratnik_(program)','https://en.wikipedia.org/wiki/6B47_helmet','https://en.wikipedia.org/wiki/RPG-7'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip','Face is covered by goggles and a balaclava','Kit follows the Ratnik set in general shape, not piece by piece','The RPG-7 is carried loaded; no spare rockets are shown yet']
};
const {glove,boot,sole,hard}=CLOTH_RUSSIA;
export const build=dress({meta,rifle:K.rifle,magazine:K.magazine,launcher:K.rpg,rocket:K.rpgRocket,back:K.rpgBack,tube:K.rpgFit,patch:()=>flagRussia(.074,.048),muzzle:[.650,0,0],
  head:[[K.face,'head'],[K.helmet,'headKit']],
  parts:[[uniform,'uniform'],[boots(boot,sole),'boots'],[K.legKit,'legKit'],[K.belt,'belt'],[K.vest,'kit'],[K.elbows,'uniform'],[K.pack,'kit'],[K.sling,'sling'],[gloves(glove,hard),'hands']]});
