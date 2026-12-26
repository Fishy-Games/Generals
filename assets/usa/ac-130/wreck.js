// The AC-130 after a battle. Damaged: it still flies and fires. Destroyed: it hit the ground and broke up. The nose, the tail and one wing lie
// apart, and fire ate the skin of the middle down to its ribs
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {hurt,planeCrash} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // an engine burns, shells went through the tail and the side, and splinters tore the wing
    hurt(u,[{x:3.4,y:4.9,z:-5.1,t:1,r:.42,far:4.0,deep:.12},{x:-7.6,y:4.0,s:1,r:.42,far:4.0},{x:-2.8,y:3.4,s:1,r:.30,far:2.4},{x:9.4,y:2.2,s:1,r:.18,far:1.6},{x:3.0,y:4.9,z:11.8,t:1,r:.36,far:1.8,deep:.05}],{seed:23,fine:.30});
    return u},

  'Destroyed'(){const u=build();
    return planeCrash(u,{cuts:[8.2,-5.4],wing:[1,7.7],at:2.9,cy:2.8,reach:2.35,belly:.75,rib:1.05,thick:.52,tear:1.5,seed:24,size:[12,3.6],edge:.2,
      nose:{x:9.9,z:-1.1,yaw:-.28,roll:.45,pitch:-.02},tail:{x:-7.3,z:1.4,yaw:.26,roll:.30,pitch:.02},tip:{x:3.4,z:11.9,yaw:-.55,roll:.03},sit:{down:.72,lean:-.045,nose:.0},
      lost:[/door/,'ramp','propeller_2'],bits:80,
      // the floor, burnt boxes of shells and the wing's fuel tanks
      inside(b,R){b.box(1.4,1.25,0,12,.14,3.0,.03,CHAR);for(let i=0;i<9;i++)b.at(-3.6+i*1.25,1.62,(R()-.5)*1.8,0,R(),0).box(0,0,0,.9,.6,.6,.03,BURNT).pop()}})}
};
