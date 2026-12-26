// What only night vision shows: the IR lasers on the rifles, the IR strobe on each of your own units and the IR chem lite
// each soldier carries. The list is built from what this player can see, and drawn by ../map/river/vision.js. Only for
// show: the battle knows nothing about it. The sizes, places and timing are Proposed
import * as THREE from 'three';
import { alive, men, visible } from './match.js';
import { spec } from './rules.js';

// the strobe: seconds between flashes, and how long one lasts
const EVERY = 1.2,
  FLASH = 0.25;
// places on a soldier, in metres: forward, up, to his right. The muzzle is the one army.js shoots from. UP and DOWN:
// standing, and flat on the ground
const UP = { muzzle: [0.75, 1.4, 0.1], lite: [-0.14, 1.56, -0.17], strobe: [0, 1.86, 0] },
  DOWN = { muzzle: [0.9, 0.35, 0.1], lite: [-0.2, 0.45, -0.17], strobe: [0.55, 0.6, 0] };

export function makeIrMarks() {
  const aim = new THREE.Vector3();
  // dots: [{x, y, z, size: metres, least: pixels, glow: 0 to 1, near: metres it is drawn towards the eye}]
  // beams: [{from: [x, y, z], to: [x, y, z]}]
  return (match, army, side) => {
    const dots = [],
      beams = [];
    // somebody who watches without fog is on neither side, so nobody is "his own"
    const own = match.unveiled ? -1 : side;
    for (const u of match.units) {
      const T = spec(u),
        l = alive(u) && !T.house && !u.in && army.look(u);
      if (!l?.shown) continue;
      const flash = u.side === own && (match.t + u.id * 0.37) % EVERY < FLASH;
      if (!T.men) {
        if (flash && l.X !== undefined)
          dots.push({ x: l.X, y: (l.y ?? l.gy) + 2.8, z: l.Z, size: 0.9, least: 7, glow: 1, near: 3 });
        continue;
      }
      if (u.boarding || !l.men) continue;
      const t = u.target && match.byId.get(u.target),
        lit = t && alive(t) && !u.pinned && visible(match, t, side);
      if (lit) army.middle(t, aim);
      for (let i = 0, n = men(u); i < n; i++) {
        const k = l.men[i];
        if (k.y === undefined) continue;
        const c = Math.cos(k.turn),
          s = Math.sin(k.turn),
          body = k.low ? DOWN : UP,
          at = ([f, up, r]) => [k.x + c * f + s * r, k.y + up, k.z - s * f + c * r];
        const [x, y, z] = at(body.lite);
        dots.push({ x, y, z, size: 0.16, least: 3, glow: 0.8, near: 0.6 });
        // one strobe to a squad, on the helmet of the man in front
        if (flash && !i) {
          const [x, y, z] = at(body.strobe);
          dots.push({ x, y, z, size: 0.35, least: 6, glow: 1, near: 0.8 });
        }
        // a beam from each rifle that is up, each man at his own point of the target
        if (lit && k.go < 0.5)
          beams.push({ from: at(body.muzzle), to: [aim.x, aim.y + ((i % 3) - 1) * 0.3, aim.z + (i - 2) * 0.25] });
      }
    }
    return { dots, beams };
  };
}
