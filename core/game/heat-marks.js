// What thermal sights see as warm, beyond people and vehicles as a whole: an engine that has been running and a gun that
// has fired glow for a while after. Only for show: the battle knows nothing about it.
import * as THREE from 'three';
import { alive } from './match.js';
import { spec } from './rules.js';

// seconds: an engine warms up, and cools down; a barrel cools down
export const HEAT = { warm: 4, engine: 30, barrel: 14 };
// who has a thermal sight
const SIGHTED = new Set(['m1a2-abrams', 't-90m', 'ah-64-apache', 'ka-52']);
export const thermal = u => SIGHTED.has(spec(u).ids?.[u.side]);

export function makeHeatMarks() {
  const engines = new Map(),
    mouth = new THREE.Vector3();
  let last = 0;
  return (match, army) => {
    const dt = Math.max(0, match.t - last),
      out = [];
    last = match.t;
    for (const u of match.units) {
      const T = spec(u);
      if (T.men || T.house || u.in) continue;
      const e = Math.min(
        1,
        Math.max(0, (engines.get(u.id) || 0) + (alive(u) && u.speed > 0.3 ? dt / HEAT.warm : -dt / HEAT.engine)),
      );
      engines.set(u.id, e);
      const l = army.look(u);
      if (!alive(u) || !l?.shown || l.X === undefined) continue;
      const back = T.radius * 0.55;
      if (e > 0.02)
        out.push({
          x: l.X - Math.cos(l.turn) * back,
          y: (l.y ?? l.gy) + 1.4,
          z: l.Z + Math.sin(l.turn) * back,
          r: 1.6 + T.radius * 0.15,
          heat: 0.5 + e * 0.9,
        });
      const cold = (match.t - u.fired) / HEAT.barrel;
      if (cold >= 0 && cold < 1) {
        army.muzzle(u, mouth, -1, 0);
        out.push({ x: mouth.x, y: mouth.y, z: mouth.z, r: 1.3, heat: 1.4 * (1 - cold) });
      }
    }
    return out;
  };
}
