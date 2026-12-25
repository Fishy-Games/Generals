// Russian machine gun team: one man with a PKP Pecheneg, two riflemen carrying ammunition. x forward, y up, z right, metres.
import {CLOTH_RUSSIA,flagRussia} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-russia.js';
import * as C from '../../../core/kit-classes.js';

export const meta={
  id:'pkp-team',name:'PKP Machine Gun Team',faction:'russia',kind:'infantry',
  twin:'m249-team',
  size:{weapon:1.155},
  squad:3,roles:['gunner','rifleman','rifleman'],contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://en.wikipedia.org/wiki/PKP_Pecheneg', 'https://modernfirearms.net/en/machineguns/russia-machineguns/pecheneg-eng/'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip', 'Kit is generic rather than exact brands', 'Published lengths disagree: 1,155 mm in most sources, 1,200 mm in others. 1,155 is used', 'The belt does not feed through the gun as it fires', 'Reload swaps the box and belt in one piece, without opening the cover']
};
const {glove,boot,sole,hard}=CLOTH_RUSSIA,patch=()=>flagRussia(.074,.048),head=[[K.face,'head'],[K.helmet,'headKit']],body=[[uniform,'uniform'],[boots(boot,sole),'boots'],[K.legKit,'legKit'],[K.belt,'belt'],[K.vest,'kit'],[K.elbows,'uniform'],[K.sling,'sling'],[gloves(glove,hard),'hands']];
const gunner=dress({meta,rifle:K.pkp,magazine:K.pkpBelt,bipod:K.pkpBipod,legs:K.pkpLegs,muzzle:K.pkpMuzzle,sight:K.pkpSight,patch,head,parts:[...body,[C.ammoPouches(CLOTH_RUSSIA),'belt'],[K.pack,'kit']]});
const rifleman=dress({meta,rifle:K.rifle,magazine:K.magazine,muzzle:[.650,0,0],patch,head,parts:[...body,[C.bandolier(.0078,.072,54),'kit'],[K.pack,'kit']]});
// member 1 is the leader and carries the machine gun; the others are riflemen
export const build=(member=1)=>member===1?gunner():rifleman();
