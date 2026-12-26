// The Tu-95 after a battle. Damaged: it still flies and drops its bombs. Destroyed: it hit the ground and broke up. The nose, the tail and one wing lie
// apart, and fire ate the skin of the middle down to its ribs
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {hurt,planeCrash} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // an engine burns, shells went through the back of the body and the side, and splinters tore the wing
    hurt(u,[{x:3.6,y:4.0,z:6.4,t:1,r:.42,far:4.4,deep:.12},{x:-12.5,y:4.3,s:-1,r:.40,far:4.0},{x:-6.2,y:4.3,s:-1,r:.28,far:2.4},{x:14.0,y:4.1,s:-1,r:.18,far:1.6},{x:-2.2,y:3.8,z:-16,t:1,r:.36,far:1.8,deep:.05}],{seed:25,fine:.30});
    return u},

  'Destroyed'(){const u=build();
    return planeCrash(u,{cuts:[11.5,-8.6],wing:[-1,9.6],at:4.2,cy:4.2,reach:1.62,belly:2.72,rib:1.0,tear:1.3,seed:26,size:[16,3.6],edge:.2,
      nose:{x:13.4,z:1.1,yaw:.22,roll:-.40,pitch:-.01},tail:{x:-10.6,z:-1.4,yaw:-.22,roll:-.28,pitch:.015},tip:{x:-1.5,z:-16.5,yaw:.45,roll:-.03},sit:{down:2.66,lean:.03,nose:.0},
      lost:[/door/,'propeller_3_front','propeller_4_front'],bits:90,
      // the bomb bay and the fuel tanks along the body
      inside(b,R){b.box(1.2,3.15,0,17,.5,1.7,.06,CHAR);for(let i=0;i<8;i++)b.at(-6+i*2.1,3.7,(R()-.5)*.6,0,R()*.6,0).box(0,0,0,1.5,.7,1.0,.06,BURNT).pop()}})}
};
