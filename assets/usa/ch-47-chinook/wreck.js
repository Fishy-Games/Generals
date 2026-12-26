// The Chinook after a battle. Damaged: it still flies and carries. Destroyed: it came down hard. The back broke off with its rotor, the wheels
// folded, the blades burnt and hang down, and the skin melted off the cabin, so its ribs and seats show
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {hurt,crash,bare} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // the right engine was hit and burns, a shell went through the back, and bullets walked along the cabin
    hurt(u,[{x:-5.6,y:3.1,s:1,reach:3,r:.26,far:2.4},{x:-3.0,y:2.0,s:-1,r:.24,far:2.4,deep:.2},{x:.2,y:2.1,s:1,r:.12,far:1.0,deep:.12},{x:1.1,y:1.95,s:1,r:.09,far:.7,deep:.1},{x:2.4,y:2.2,s:-1,r:.10,far:.8,deep:.1}],{seed:27,fine:.26});
    bare(u,-4,-1.8);  // the shell tore out the seats behind the hole
    return u},

  'Destroyed'(){const u=build();
    return crash(u,{cut:-2.9,tear:1.2,at:2.0,tail:['rear_rotor'],lies:{x:-4.6,z:-1.4,yaw:-.42,roll:-.26,pitch:.04,rests:1,sink:.12},clip:-2.5,grain:1.3,
      fire:[-2.7,4.0],belly:.55,cy:1.75,reach:1.62,top:3.3,blade:[.3,9.15],turns:[['down','snap','far'],['snap',0,'bent']],
      lost:['landing_gear',/wheel/,'ramp','window_gun_right'],sit:{down:.52,lean:.05,nose:.0,drop:2.3},seed:28,size:[6.4,2],
      // the fuel tanks along the floor, and the shaft on the roof that joined the rotors
      inside(b){for(const s of[-1,1])b.box(-.6,.85,s*1.0,3.4,.4,.4,.08,CHAR);b.bar([-2.5,3.0,0],[4.2,3.0,0],.05,BURNT)}})}
};
