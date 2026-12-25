// Russian sniper with the SVDM rifle, hood and camouflage strips. x forward, y up, z right, metres.
import {CLOTH_RUSSIA,flagRussia} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-russia.js';
import * as C from '../../../core/kit-classes.js';

export const meta={
  id:'svdm-sniper',name:'SVDM Sniper',faction:'russia',kind:'infantry',
  twin:'sniper',
  size:{weapon:1.15},
  squad:1,contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://modernfirearms.net/en/sniper-rifles/russia-sniper-rifles/dragunov-svd-e/', 'https://www.globalmilitary.net/firearms/svd-dragunov'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip', 'Kit is generic rather than exact brands', 'The bipod is folded and does not open yet', 'Camouflage strips do not swing']
};
const {glove,boot,sole,hard}=CLOTH_RUSSIA;
export const build=dress({meta,rifle:K.svdm,magazine:K.svdmMag,muzzle:[.910,0,0],sight:[-.120,.074,0],patch:()=>flagRussia(.074,.048),
  head:[[K.face,'head'],[K.eyewear,'headKit'],[K.hood,'headKit'],[C.ghillieHead(CLOTH_RUSSIA,{n:190,c:[-.014,.000,0],size:[.145,.158,.126],y0:-.060}),'headKit']],
  parts:[[uniform,'uniform'],[boots(boot,sole),'boots'],[K.legKit,'legKit'],[K.belt,'belt'],[K.vest,'kit'],[K.elbows,'uniform'],[C.ghillie(CLOTH_RUSSIA,{n:620,seed:15}),'kit'],[C.ghillieArms(CLOTH_RUSSIA,{n:95,seed:19}),'uniform'],[K.sling,'sling'],[gloves(glove,hard),'hands']]});
