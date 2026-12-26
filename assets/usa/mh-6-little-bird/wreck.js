// The Little Bird after a battle. Damaged: it still flies and carries soldiers. Destroyed: it came down hard. The thin tail boom broke off,
// the skids spread flat, the blades burnt and hang down, and the skin melted off its ribs
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {hurt,crash} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // the engine was hit and burns, a shell went through the tail boom, and bullets walked along the body
    hurt(u,[{x:-.45,y:1.42,s:1,r:.17,far:1.8,rise:.05,deep:.12},{x:-2.3,y:1.82,s:-1,r:.075,far:.8,deep:.05},{x:.25,y:1.95,s:-1,r:.10,far:1.0,deep:.08},{x:-.7,y:1.35,s:-1,r:.06,far:.5,deep:.06}],{seed:11,fine:.10});
    return u},

  'Destroyed'(){const u=build();
    return crash(u,{cut:-1.45,tear:.4,at:1.55,tail:['tail_rotor','tailplane'],lies:{x:-1.9,z:.9,yaw:.55,roll:.9,pitch:.03},
      fire:[-1.5,2.0],belly:.40,cy:1.25,reach:.80,top:2.25,thick:.40,blade:[.19,4.15],turns:[['down','snap',0,'far','bent','down']],
      lost:[/landing_gear/,'bench_left'],sit:{down:.38,lean:.10,nose:-.02,drop:1.7},seed:12,size:[2.4,1.0],
      // the engine lies behind the cabin
      inside(b){b.at(-.95,1.15,0).lathe([[0,.07],[.04,.15],[.4,.17],[.6,.13],[.95,.15],[1.05,.09]],14,BURNT).pop();b.box(.2,.62,0,.9,.22,.8,.05,CHAR)}})}
};
