// Russian sapper in heavy armour with a mine detector and tools. x forward, y up, z right, metres.
import {CLOTH_RUSSIA,flagRussia} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-russia.js';
import * as C from '../../../core/kit-classes.js';

export const meta={
  id:'sapper',name:'Sapper',faction:'russia',kind:'infantry',
  twin:'combat-engineer',
  size:{weapon:.90},
  squad:3,contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://rostec.ru/en/directions/weapons/products-projects/ak-12-ak-15-ak-19-assault-rifles/', 'https://en.wikipedia.org/wiki/Ratnik_(program)'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip', 'Kit is generic rather than exact brands', 'The mine detector is carried only; there is no sweeping movement yet']
};
const {glove,boot,sole,hard}=CLOTH_RUSSIA;
export const build=dress({meta,rifle:K.rifle,magazine:K.magazine,muzzle:[.650,0,0],tool:C.wrench,patch:()=>flagRussia(.074,.048),
  head:[[K.face,'head'],[K.helmet,'headKit']],
  parts:[[uniform,'uniform'],[boots(boot,sole),'boots'],[K.legKit,'legKit'],[K.belt,'belt'],[K.vest,'kit'],[K.elbows,'uniform'],[K.heavyArmour,'uniform'],[K.thighPlates,'legKit'],[K.pack,'kit'],[C.mineDetector(hard),'kit'],[C.sapperTools(CLOTH_RUSSIA),'kit'],[K.sling,'sling'],[gloves(glove,hard),'hands']]});
