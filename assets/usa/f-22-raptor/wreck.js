// The F-22 after a battle. Damaged: it still flies and fires. Destroyed: it hit the ground and broke up. The nose, the tail and one wing lie
// apart, and fire ate the skin of the middle down to its ribs
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {hurt,planeCrash} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // the right engine was hit from above and burns, a shell went through the left wing, and another hit the side
    hurt(u,[{x:-3.1,y:2,z:1.0,t:1,r:.34,far:4.5},{x:-1.6,y:1.9,z:-3.6,t:1,r:.27,far:2.2,deep:.05},{x:3.7,y:1.9,s:1,reach:1.4,r:.16,far:1.6,deep:.12},{x:1.0,y:2,z:-1.2,t:1,r:.14,far:1.4,deep:.12}],{seed:15,fine:.22});
    return u},

  'Destroyed'(){const u=build();
    return planeCrash(u,{cuts:[3.3,-3.5],wing:[1,3.9],at:1.95,cy:2.0,reach:1.35,belly:1.0,rib:.7,seed:16,size:[7,2.6],
      nose:{x:4.6,z:-.7,yaw:-.28,roll:.55,pitch:-.02},tail:{x:-5.0,z:.9,yaw:.32,roll:.16},tip:{x:.4,z:7.2,yaw:-.7,roll:.04},sit:{down:.96,lean:-.05,nose:.01},
      lost:[/^missile_[2-6]/,'side_missile_left',/door/],scatter:[['missile_1',{x:2.4,z:3.9,yaw:.6}],['side_missile_right',{x:-3.4,z:-4.6,yaw:-.4}]],
      // both engines and the fuel tanks
      inside(b){for(const s of[-1,1])b.at(-3.6,1.95,s*.85).lathe([[0,.18],[.1,.42],[1.0,.46],[1.6,.38],[2.6,.44],[2.9,.24]],18,BURNT).pop();b.box(.6,1.45,0,3.6,.6,1.6,.10,CHAR)}})}
};
