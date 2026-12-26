// The MQ-9 after a battle. Damaged: it still flies and watches. Destroyed: it lost a wing and hit the ground. The nose and the tail with
// the propeller broke off, and fire ate the skin of the middle down to its ribs
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {hurt,planeCrash} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // a hole in the tail near the engine, one in the left wing, and splinters in the nose
    hurt(u,[{x:-3.0,y:1.7,s:1,r:.17,far:1.4,deep:.12},{x:.2,y:1.4,z:-3.2,t:1,r:.15,far:.8,deep:.03},{x:3.1,y:1.6,s:1,r:.09,far:.9,deep:.1},{x:2.6,y:1.7,s:1,r:.06,far:.6,deep:.08}],{seed:19,fine:.10});
    return u},

  'Destroyed'(){const u=build();
    return planeCrash(u,{cuts:[2.5,-2.3],wing:[1,2.6],at:1.6,cy:1.6,reach:.62,belly:1.05,rib:.42,tear:.45,seed:20,size:[3.4,1.3],
      nose:{x:3.3,z:-.5,yaw:-.4,roll:.6},tail:{x:-3.2,z:.6,yaw:.45,roll:.5,pitch:.04},tip:{x:-.8,z:4.2,yaw:-.5,roll:.03},sit:{down:1.0,lean:-.06,nose:.0},
      lost:[/door/,/bomb_[2-9]/],bits:36,
      // the satellite dish has burnt, and the fuel tank under it
      inside(b){b.box(.2,1.35,0,2.6,.35,.6,.05,CHAR);b.box(1.7,1.55,0,.5,.4,.5,.04,BURNT)}})}
};
