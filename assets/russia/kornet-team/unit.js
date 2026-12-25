// Russian anti-tank team: one man with a Kornet missile and its stand, two riflemen covering him. x forward, y up, z right, metres.
import {CLOTH_RUSSIA,flagRussia} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-russia.js';
import * as C from '../../../core/kit-classes.js';

export const meta={
  id:'kornet-team',name:'Kornet Team',faction:'russia',kind:'infantry',
  twin:'javelin-team',
  size:{weapon:.90},
  squad:3,roles:['gunner','rifleman','rifleman'],launcher:'always',contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://wikipedia.com/wiki/AT-14', 'https://esp.fsvts.gov.ru/catalog/973.en.html', 'https://rostec.ru/en/directions/weapons/products-projects/ak-12-ak-15-ak-19-assault-rifles/'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip', 'Kit is generic rather than exact brands', 'The stand unfolds from nothing as the missile is set down; it is not shown folded on the back', 'The launch tube stays on the stand after firing']
};
const {glove,boot,sole,hard}=CLOTH_RUSSIA;
const head=[[K.face,'head'],[K.helmet,'headKit']],body=[[uniform,'uniform'],[boots(boot,sole),'boots'],[K.legKit,'legKit'],[K.belt,'belt'],[K.vest,'kit'],[K.elbows,'uniform'],[K.sling,'sling'],[gloves(glove,hard),'hands']];
const gunner=dress({meta,rifle:K.rifle,magazine:K.magazine,muzzle:[.650,0,0],launcher:K.kornetTube,back:K.kornetBack,tripod:K.kornetStand,tube:K.kornetFit,patch:()=>flagRussia(.074,.048),head,parts:body});
const rifleman=dress({meta,rifle:K.rifle,magazine:K.magazine,muzzle:[.650,0,0],patch:()=>flagRussia(.074,.048),head,parts:[...body,[K.pack,'kit']]});
// member 1 is the leader and carries the Kornet; the others are riflemen
export const build=(member=1)=>member===1?gunner():rifleman();
