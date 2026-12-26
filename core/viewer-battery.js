// The gun battery in the unit viewer: beside a command centre, choose "Artillery strike" and three howitzers load and
// fire over and over. The guns and crews are the battle's own (game/battery.js), fed a made-up strike that repeats.
import {makeBattery,SPOTS} from './game/battery.js';
import {at} from './game/base.js';

const ROUND=18; // seconds between one made-up strike and the next

export function showBattery(scene,root,meta,height){
  const side=meta.faction==='usa'?0:1,centre={side,type:'centre',health:1,built:1,x:root.position.x,z:root.position.z,turn:root.rotation.y};
  const m={t:0,height,units:[centre],sides:[{has:new Set()},{has:new Set()}],strikes:[]},update=makeBattery(scene,()=>true);
  const[tx,tz]=at(centre,400,SPOTS[1][1]);
  return{
    // where the camera looks: the middle gun
    middle:at(centre,...SPOTS[1]),
    step(dt,on){
      if(on)m.sides[side].has.add('artillery');else m.sides[side].has.delete('artillery');
      m.t=on?m.t+dt:0;
      m.strikes=on?[{side,x:tx,z:tz,born:Math.floor(m.t/ROUND)*ROUND}]:[];
      update(m);
    }
  };
}
