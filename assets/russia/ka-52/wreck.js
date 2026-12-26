// The Ka-52 after a battle. Damaged: it still flies and fires. Destroyed: it came down hard. The tail broke off behind the engines, the
// wheels folded, the blades of both rotors burnt and hang down, and the skin melted off the middle of the hull
import {build} from './unit.js';
import {BURNT,CHAR} from '../../../core/wreck.js';
import {part,hurt,crash,gone} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // the left engine was hit and burns, a shell went through the tail, and a shell hit the side of the cockpit
    hurt(u,[{x:-.35,y:2.35,s:-1,r:.27,far:2.6,rise:0},{x:-4.8,y:1.62,s:1,reach:.7,r:.18,far:1.5,deep:.14},{x:1.9,y:1.5,s:1,reach:1.2,r:.09,far:.5,deep:.1}],{seed:5,fine:.5});
    gone(u,'missile_2','missile_4','missile_9','missile_10','missile_11','air_missile_3');return u},

  'Destroyed'(){const u=build(),pod=part(u,'rocket_pod_left').geometry,rocket=part(u,'missile_1').geometry;
    return crash(u,{cut:-4.3,at:1.85,lies:{x:-4.6,z:-1.2,yaw:-.45,roll:-1.0,pitch:.03},
      fire:[-4.5,1.6],belly:.88,cy:1.75,reach:1.15,top:2.75,blade:[1.08,7.24],turns:[['down',0,'far'],['snap','down','bent']],
      lost:[/wheel/,/^missile_([2-9]|1[0-2])/,/^air_missile_[13]/,'rocket_pod_right','sensor_ball'],sit:{down:.80,lean:-.08,nose:.015,drop:2.3},seed:6,
      // the gearbox, both engines and the fuel cells
      inside(b){b.box(-.1,2.35,0,.9,.9,.7,.10,BURNT);for(const s of[-1,1])b.at(-2.2,2.3,s*.55).lathe([[0,.10],[.05,.21],[.6,.24],[.9,.19],[1.5,.23],[1.7,.15]],14,BURNT).pop();b.box(-.6,1.25,0,3.0,.5,.8,.08,CHAR)},
      pieces:[['lost_pod',pod,{x:.6,z:-3.4,yaw:.7}],['lost_missile',rocket,{x:-1.4,z:3.0,yaw:.5}]]})}
};
