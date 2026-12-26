// The Ka-226T after a battle. Damaged: it still flies and carries soldiers. Destroyed: it came down hard. Both tail booms broke off with
// their fins, the wheels folded, the blades of both rotors burnt and hang down, and the skin melted off its ribs
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {hurt,crash} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // the left engine was hit and burns, the root of the tail was hit too, and bullets walked along the nose
    hurt(u,[{x:.0,y:2.40,s:-1,r:.18,far:2.0,rise:0,deep:.14},{x:-1.75,y:2.22,s:1,r:.13,far:1.4,deep:.10},{x:2.6,y:.85,s:1,r:.08,far:.6,deep:.06},{x:2.0,y:.80,s:1,r:.06,far:.5,deep:.06}],{seed:13,fine:.10});
    return u},

  'Destroyed'(){const u=build();
    return crash(u,{cut:-2.35,tear:.4,at:2.2,lies:{x:-3.2,z:-.8,yaw:-.45,roll:-.45,pitch:.10},
      fire:[-1.8,1.6],belly:.36,cy:1.45,reach:.92,top:2.6,thick:.49,blade:[.92,6.62],turns:[['down',0,'far'],['snap','down','bent']],
      lost:['landing_gear',/wheel/,'door_left'],sit:{down:.35,lean:-.06,nose:.02,drop:2.0},seed:14,size:[3.0,1.2],
      // the gearbox and both engines under the roof
      inside(b){b.box(.55,2.35,0,.7,.45,.6,.08,BURNT);for(const s of[-1,1])b.at(-1.0,2.32,s*.36).lathe([[0,.07],[.04,.15],[.4,.17],[.6,.13],[.95,.15],[1.05,.09]],14,BURNT).pop();b.box(-.6,.60,0,1.8,.2,1.3,.05,CHAR)}})}
};
