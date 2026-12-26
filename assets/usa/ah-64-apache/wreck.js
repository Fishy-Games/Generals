// The Apache after a battle. Damaged: it still flies and fires. Destroyed: it came down hard. The tail boom broke off behind the
// engines, the wheels folded, the blades burnt and hang down, and the skin melted off the middle of the hull
import {build} from './unit.js';
import {carve,finer,torn,BURNT,CHAR} from '../../../core/wreck.js';
import {part,hurt,crash,gone} from '../../../core/wreck-air.js';

export const VERSIONS={
  'Damaged'(){const u=build();
    // the right engine was hit and burns, a shell went through the tail boom, and bullets walked along both sides
    hurt(u,[{x:-1.35,y:2.42,s:1,r:.27,far:4.2,rise:0},{x:-5.6,y:1.98,s:1,r:.15,far:1.2,deep:.14},{x:-3.5,y:1.80,s:-1,r:.19,far:2.4,deep:.2},{x:1.5,y:1.45,s:-1,r:.09,far:.6,deep:.1},{x:.9,y:1.60,s:-1,r:.06,far:.4,deep:.1},{x:2.1,y:1.30,s:1,r:.08,far:.6,deep:.1}],{seed:3});
    // two missiles are gone, and so is a corner of the stabilator
    gone(u,'missile_5','missile_7');const s=part(u,'stabilator_mesh');s.geometry=carve(finer(s.geometry,.25,.002),(x,y,z)=>1.25+torn(x,y,z,.3)*.5-z,.05);
    return u},

  'Destroyed'(){const u=build(),pod=part(u,'rocket_pod_left').geometry,rocket=part(u,'missile_2').geometry;part(u,'turret').rotation.y=.5;
    return crash(u,{cut:-4.1,at:1.9,tail:['tail_rotor','stabilator'],lies:{x:-4.4,z:1.1,yaw:.42,roll:1.05,pitch:.03},
      fire:[-4.3,2.0],belly:.86,cy:1.75,reach:1.15,top:2.95,blade:[1,7.3],turns:[['down','snap',0,'far']],
      lost:[/^main_wheel/,'tail_wheel',/^missile_[134678]/,/^air_missile_[24]/,'rocket_pod_right'],sit:{down:.80,lean:.09,nose:.02},seed:4,
      // the gearbox, both engines and the fuel cells
      inside(b){b.box(0,2.45,0,.8,.8,.7,.10,BURNT);for(const s of[-1,1])b.at(-2.4,2.42,s*.52).lathe([[0,.10],[.05,.21],[.6,.24],[.9,.19],[1.5,.23],[1.7,.15]],14,BURNT).pop();b.box(-.2,1.25,0,3.2,.5,.8,.08,CHAR)},
      pieces:[['lost_pod',pod,{x:1.2,z:3.3,yaw:.7}],['lost_missile',rocket,{x:-1.6,z:2.9,yaw:-.5}]]})}
};
