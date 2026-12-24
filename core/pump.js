// The pumping unit ("pump jack"): a crank turns, two pitman arms pull the back of the beam down, and the horsehead lifts the rods.
// Worked out as a real four-bar linkage, so every joint stays joined all the way round. x points from the beam's pivot to the well, y up.
// pump: {crank, pitman, beam, rod, bridle: nodes; front, back, arm, reach: metres; saddle, shaft: [x,y]; hang: height of the carrier bar with the beam level; speed}
const {PI,sin,cos,atan2,acos,hypot}=Math;
// where everything is when the crank has turned by a radians. tilt: how far the beam is nose up
export function pumpPose({front,back,arm,reach,saddle:[sx,sy],shaft:[ox,oy],hang},a){
  const px=ox+arm*cos(a),py=oy+arm*sin(a),dx=px-sx,dy=py-sy,d=hypot(dx,dy);
  // the triangle saddle, crank pin, back of the beam. The back of the beam is always the corner further from the well
  const at=atan2(dy,dx)-acos((back*back+d*d-reach*reach)/(2*back*d)),tx=sx+back*cos(at),ty=sy+back*sin(at);
  let tilt=at-PI;tilt=atan2(sin(tilt),cos(tilt));
  return{tilt,pin:[px,py],tail:[tx,ty],lean:atan2(px-tx,ty-py),carrier:hang+front*tilt}}
export function runPump(p,a){const s=pumpPose(p,a);p.crank.rotation.z=a;p.beam.rotation.z=s.tilt;p.pitman.position.set(...s.tail,0);p.pitman.rotation.z=s.lean;
  p.rod.position.y=s.carrier-p.hang;p.bridle.scale.y=(p.saddle[1]-s.carrier)/(p.saddle[1]-p.hang);return s}
export const PUMP_HOW='crank turns about z by a. pin = shaft + arm*(cos a, sin a). The tail is the point back metres from the saddle and reach metres from the pin, on the side away from the well. beam turns about z by tilt (0 when the tail is level behind the saddle, nose up is positive). pitman stands at the tail and turns about z until it points at the pin. rod rises by front*tilt. bridle hangs from saddle height and stretches in y to meet the rod. Turn crank by speed radians a second';
