// The Orion after a battle. Damaged: it still flies and watches. Destroyed: it lost a wing and hit the ground. The nose and the tail with
// the propeller broke off, and fire ate the skin of the middle down to its ribs
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {hurt,planeCrash} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // a hole in the tail near the engine, one in the right wing, and splinters in the nose
    hurt(u,[{x:-2.2,y:1.15,s:-1,r:.12,far:1.0,deep:.10},{x:-.3,y:1.0,z:2.6,t:1,r:.12,far:.6,deep:.03},{x:1.9,y:1.1,s:-1,r:.07,far:.7,deep:.08}],{seed:21,fine:.10});
    return u},

  'Destroyed'(){const u=build();
    return planeCrash(u,{cuts:[1.6,-1.8],wing:[-1,2.1],at:1.1,cy:1.1,reach:.42,belly:.72,rib:.34,tear:.35,seed:22,size:[2.6,1.1],
      nose:{x:2.3,z:.4,yaw:.4,roll:-.6},tail:{x:-2.6,z:-.5,yaw:-.45,roll:-.5,pitch:.04},tip:{x:-.7,z:-3.5,yaw:.5,roll:-.03},sit:{down:.68,lean:.06,nose:.0},
      lost:[/door/,/bomb_[2-9]/],bits:32,
      // the fuel tank, and the radio box in front of it
      inside(b){b.box(-.1,.95,0,1.8,.25,.42,.04,CHAR);b.box(1.1,1.05,0,.35,.3,.36,.03,BURNT)}})}
};
