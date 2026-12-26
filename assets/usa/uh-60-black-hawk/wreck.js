// The Black Hawk after a battle. Damaged: it still flies and carries soldiers. Destroyed: it came down hard. The tail boom broke off, the
// wheels folded, the blades burnt and hang down, and the skin melted off the cabin, so its ribs and seats show
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {hurt,crash} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // the left engine was hit and burns, a shell went through the tail boom, and bullets walked along the cabin
    hurt(u,[{x:1.0,y:2.72,s:-1,r:.24,far:3.0,rise:0},{x:-3.4,y:1.75,s:1,r:.20,far:2.2,deep:.16},{x:-1.6,y:1.6,s:1,r:.11,far:1.0,deep:.12},{x:-.5,y:.95,s:-1,r:.10,far:.7,deep:.08},{x:-1.1,y:1.1,s:-1,r:.07,far:.5,deep:.08}],{seed:7});
    return u},

  'Destroyed'(){const u=build();
    return crash(u,{cut:-3.0,at:1.75,tail:['tail_shaft','stabilator','tail_wheel'],lies:{x:-3.4,z:1.3,yaw:.40,roll:1.0,pitch:.02},
      fire:[-3.2,4.6],belly:.36,cy:1.35,reach:1.35,top:2.95,blade:[.22,8.18],turns:[['down','snap',0,'far']],
      lost:['landing_gear',/^main_wheel/,'door_right','door_gun_left'],sit:{down:.33,lean:.05,nose:.0,drop:2.9},seed:8,size:[5.2,1.6],
      // the gearbox and both engines under the roof
      inside(b){b.box(2.7,2.65,0,1.0,.55,.8,.10,BURNT);for(const s of[-1,1])b.at(.4,2.72,s*.62).lathe([[0,.10],[.05,.20],[.6,.23],[.9,.18],[1.5,.22],[1.7,.14]],14,BURNT).pop();b.box(-.3,.62,0,1.6,.4,1.6,.08,CHAR)}})}
};
