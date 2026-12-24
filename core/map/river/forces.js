// Units standing on the Dry River map to judge its size. They don't move or fight. No drawing here.
import {TYPES as LA} from '../la/forces.js';
import {spot,stand,EAST} from './land.js';
export const TYPES=LA;
// metres along the river and ahead, seen from the American side. The Russian side is the same turned half way round
const PLAN={centre:[[0,-870]],tank:[[9,-690],[-9,-690],[9,-672],[-9,-672],[575,-250]],carrier:[[14,-712],[-14,-712],[-520,-120]],air:[[45,-800]],heli:[[70,-850],[95,-850]],squad:[[26,-700],[-26,-700],[24,-222],[-24,-226],[285,-350],[-290,-312]]};
export const FORCES=[];for(const side of[0,1])for(const type in PLAN)PLAN[type].forEach(([s,t],i)=>{const g=side?-1:1,[x,z]=spot(s*g,t*g);FORCES.push({id:`${side}-${type}-${i}`,side,type,x,z,turn:EAST+(side?Math.PI:0),health:1})});
export const army={FORCES,TYPES,height:stand};
