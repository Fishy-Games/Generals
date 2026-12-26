// The Mi-8 after a battle. Damaged: it still flies and carries soldiers. Destroyed: it came down hard. The tail boom broke off, the wheels
// folded, the blades burnt and hang down, and the skin melted off the cabin, so its ribs and seats show
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {hurt,crash} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // the right engine was hit and burns, a shell went through the tail boom, and bullets walked along the cabin
    hurt(u,[{x:1.4,y:3.45,s:1,r:.24,far:3.0,rise:0},{x:-5.6,y:2.55,s:-1,r:.20,far:2.2,deep:.16},{x:-3.6,y:2.4,s:1,r:.12,far:1.2,deep:.12},{x:.6,y:1.25,s:1,r:.10,far:.7,deep:.08},{x:0,y:1.4,s:1,r:.07,far:.5,deep:.08}],{seed:9});
    return u},

  'Destroyed'(){const u=build();
    return crash(u,{cut:-4.6,at:2.45,tail:['tail_rotor'],lies:{x:-5.0,z:-1.4,yaw:-.38,roll:-1.1,pitch:.02},
      fire:[-4.4,4.2],belly:.52,cy:1.75,reach:1.42,top:3.2,blade:[.28,10.64],turns:[['down','snap',0,'far','bent']],
      lost:['landing_gear',/wheel/,'door_left','door_gun_right'],sit:{down:.50,lean:-.05,nose:.0,drop:2.2},seed:10,size:[5.6,1.7],
      // the gearbox and both engines on the roof
      inside(b){b.box(1.1,3.2,0,1.0,.6,.8,.10,BURNT);for(const s of[-1,1])b.at(1.6,3.3,s*.36).lathe([[0,.10],[.05,.20],[.6,.23],[.9,.18],[1.5,.22],[1.7,.14]],14,BURNT).pop();b.box(-.6,.80,0,2.6,.3,1.7,.08,CHAR)}})}
};
