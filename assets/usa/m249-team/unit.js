// US machine gun team: one man with an M249, two riflemen carrying ammunition and a spare barrel. x forward, y up, z right, metres.
import {CLOTH,flagPatch} from '../../../core/parts.js';
import {uniform,boots,gloves,dress} from '../../../core/body.js';
import * as K from '../../../core/kit-usa.js';
import * as C from '../../../core/kit-classes.js';

export const meta={
  id:'m249-team',name:'M249 Machine Gun Team',faction:'usa',kind:'infantry',
  what:'Machine gun team, 3 men',place:130,
  size:{weapon:1.041},
  squad:3,roles:['gunner','rifleman','rifleman'],contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://man.fas.org/dod-101/sys/land/m249.htm', 'https://www.pbs.org/wgbh/pages/frontline/shows/ambush/weapons/saw.html', 'https://en.wikipedia.org/wiki/M249_light_machine_gun'],
  known:['The left hand opens and closes and the trigger finger bends. The other fingers of the right hand keep their grip', 'Kit is generic rather than exact brands', 'The belt does not feed through the gun as it fires', 'Reload swaps the pouch and belt in one piece, without opening the cover']
};
const patch=()=>flagPatch(.074,.044,true),head=[[K.face,'head'],[K.helmet({nvg:false}),'headKit']],body=[[uniform,'uniform'],[boots(),'boots'],[K.legKit,'legKit'],[K.belt,'holster'],[K.carrier,'kit'],[K.sling,'sling'],[gloves(),'hands']];
const gunner=dress({meta,rifle:K.m249,magazine:K.m249Belt,bipod:K.m249Bipod,legs:K.m249Legs,muzzle:K.m249Muzzle,sight:K.m249Sight,patch,head,parts:[...body,[C.ammoPouches(CLOTH),'belt'],[K.assaultPack,'kit']]});
const rifleman=dress({meta,rifle:K.rifle,magazine:K.magazine,patch,head,parts:[...body,[C.bandolier(),'kit'],[K.assaultPack,'kit'],[C.barrelBag(CLOTH),'kit']]});
// member 1 is the leader and carries the machine gun; the others are riflemen
export const build=(member=1)=>member===1?gunner():rifleman();
