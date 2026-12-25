// US sniper with the M110 rifle, field hat and camouflage strips. x forward, y up, z right, metres.
import {CLOTH,flagPatch} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-usa.js';
import * as C from '../../../core/kit-classes.js';

export const meta={
  id:'sniper',name:'Sniper',faction:'usa',kind:'infantry',
  what:'Sniper, 1 man',place:150,
  size:{weapon:1.18},
  squad:1,contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://en.wikipedia.org/wiki/M110_Semi-Automatic_Sniper_System', 'https://snipercentral.com/u-s-army-m110-sass/'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip', 'Kit is generic rather than exact brands', 'The bipod is folded and does not open yet', 'Camouflage strips do not swing']
};

export const build=dress({meta,rifle:K.m110,magazine:K.m110Mag,muzzle:[.940,0,0],sight:[-.090,.072,0],patch:()=>flagPatch(.074,.044,true),
  head:[[K.face,'head'],[K.eyewear,'headKit'],[K.boonie,'headKit'],[C.ghillieHead(CLOTH,{n:130,c:[-.008,.060,0],size:[.150,.095,.135],y0:.070}),'headKit']],
  parts:[[uniform,'uniform'],[boots(),'boots'],[K.legKit,'legKit'],[K.belt,'holster'],[K.carrier,'kit'],[C.ghillie(CLOTH,{n:760}),'kit'],[C.ghillieArms(CLOTH,{n:95}),'uniform'],[K.sling,'sling'],[gloves(),'hands']]});
