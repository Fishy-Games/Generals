// How far a person's joints go, in degrees. core/soldier.js keeps every movement within it, and tools/joints.mjs checks it.
// Where the numbers come from:
//   hip, knee, ankle, elbow and shoulder: men of 20 to 44 measured by the CDC, https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html
//   wrist, turning of hip and shoulder, sideways movements: https://clik.dva.gov.au (table 3.5.1), and the neutral zero method doctors use
//   neck and lower back: young adults, Journal of Turkish Spinal Surgery 2023, 34(3), 113-117. The chest adds about half as much again
// Averages, so a fit person reaches a little further: SLACK. A body under load or sitting reaches further than one that lies on a
// doctor's table: where that matters the line says so.
import * as THREE from 'three';
const {acos,asin,atan2,max,min}=Math,DEG=180/Math.PI,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion();
export const SLACK=5;
export const LIMITS={
  'knee bent':[-3,138],                 // 0 is straight. Kneeling presses it to about 155, see KNEEL
  'elbow bent':[-3,145],
  'hip forward':[-20,130],              // minus: the leg behind the body
  'hip outward':[-30,45],'hip turned':[-50,50],
  'ankle':[-55,35],                     // up: 13 lying down, about 35 with weight on it and a bent knee, as in a squat or a lunge
  'arm behind':[-180,60],'arm across':[-180,55],
  'arm turned':[-100,95],               // turning the upper arm: outward and inward. Past this an elbow would point the wrong way
  'forearm turned':[-85,100],           // palm down, palm up. The CDC measured 77 and 85, and the wrist itself adds about 15 when a hand is loaded, as under a rifle
 'wrist bent':[0,75],
  'back forward':[-45,100],'back sideways':[-50,50],'back turned':[-60,60],
  'neck forward':[-65,60],'neck sideways':[-45,45],'neck turned':[-75,75]};

export const flat=(a,n)=>a.clone().addScaledVector(n,-a.dot(n)).normalize(),angle=(a,b)=>acos(max(-1,min(1,a.dot(b))))*DEG,signed=(a,b,axis)=>atan2(a.clone().cross(b).dot(axis),a.dot(b))*DEG;
const DOWN=V(0,-1,0);
// an arm. side: -1 left, 1 right. up, fore: the way the upper arm and the forearm point. chest: how the chest is turned. handQ: how the hand is turned,
// hand and palm: along the hand, and out of its palm, in the stance the hands are modelled in.
//   arm: how far the upper arm is turned about itself: 0 when the forearm of a hanging arm points forward, plus is inward
//   fore: how far the forearm is turned: 0 with the thumb up, plus is palm up. wrist: how far it is bent, any way
// null: the elbow is straight, so there is nothing to tell the turn by
export function armTurns(side,up,fore,chest,handQ,hand,palm){const along=hand.clone().applyQuaternion(handQ),o={arm:null,fore:null,wrist:angle(fore,along)},bent=angle(up,fore);if(bent<=18)return o;
  const u=up.clone().applyQuaternion(chest.clone().invert());if(u.y<.9)o.arm=signed(flat(V(1,0,0).applyQuaternion(Q().setFromUnitVectors(DOWN,u)).applyQuaternion(chest),up),flat(fore,up),up)*side;
  const hinge=up.clone().cross(fore).normalize().multiplyScalar(-side),p=palm.clone().applyQuaternion(handQ).applyQuaternion(Q().setFromUnitVectors(along,fore));o.fore=signed(hinge,flat(p,fore),fore)*side;return o}
