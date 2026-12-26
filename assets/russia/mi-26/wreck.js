// The Mi-26 after a battle. Damaged: it still flies and carries. Destroyed: it came down hard. The tail boom broke off, the wheels
// folded, the blades burnt and hang down, and the skin melted off the hold, so its ribs show
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {hurt,crash,bare} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // the right engine was hit and burns, a shell went through the tail boom, and another through the hold
    hurt(u,[{x:5.2,y:5.7,s:1,reach:3,r:.34,far:3.4},{x:-10.0,y:4.3,s:-1,r:.30,far:2.8,deep:.2},{x:5.6,y:2.6,s:1,reach:3,r:.24,far:2.0,deep:.16},{x:6.9,y:2.2,s:1,reach:3,r:.10,far:.6,deep:.1}],{seed:29,fine:.5});
    bare(u,3.6,7.4);  // the shell tore out the seats behind the hole
    return u},

  'Destroyed'(){const u=build();
    bare(u,12.9,99);  // the cockpit burnt out
    return crash(u,{cut:-7.4,tear:1.3,at:4.2,tail:['tail_rotor'],lies:{x:-8.6,z:-2.0,yaw:-.30,roll:-.95,pitch:.02},clip:-7.0,grain:1.7,
      fire:[-4.5,10.2],belly:1.05,cy:2.9,reach:2.3,top:4.9,blade:[.55,15.99],turns:[['down','snap',0,'far','bent',0,'down','far']],
      lost:['landing_gear',/wheel/,/ramp/,'rear_door_right'],sit:{down:1.03,lean:-.045,nose:.0,drop:4.2},seed:30,size:[10,2.8],
      // both engines and the gearbox on the roof, and burnt crates in the hold
      inside(b,R){b.box(2.0,5.2,0,1.6,1.0,1.3,.14,BURNT);for(const s of[-1,1])b.at(3.4,5.3,s*.8).lathe([[0,.16],[.1,.36],[1.0,.42],[1.5,.32],[2.6,.38],[3.0,.22]],16,BURNT).pop();for(let i=0;i<6;i++)b.at(-1.6+i*1.7,1.85,(R()-.5)*1.2,0,R(),0).box(0,0,0,1.2,.8,.9,.05,CHAR).pop()}})}
};
