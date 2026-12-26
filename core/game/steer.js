// How a vehicle steers round wrecks and other things left lying about: it sees them ahead and bends its way past,
// instead of driving into them. No drawing here.
import { wrap, facing } from './match.js';
import { spec } from './rules.js';
import { sin, cos, asin, hypot } from '../exact.js';
const { abs, floor, min, PI } = Math,
  ROOM = 2.35; // half a vehicle, and a little air
// the first round thing in the way, going in direction `way` from the unit, no further than `reach`
const first = (near, way, reach) => {
  let hit = null,
    best = reach;
  const c = cos(way),
    s = sin(way);
  for (const o of near) {
    const on = o.dx * c - o.dz * s,
      off = abs(o.dx * s + o.dz * c);
    if (on <= 0 || off >= o.R) continue;
    const a = on - Math.sqrt(o.R * o.R - off * off);
    if (a < best) {
      best = a;
      hit = o;
    }
  }
  return hit;
};
// want: the direction it would like. far: metres to where it is going. Returns the direction to steer
export function round(m, u, want, far) {
  const T = spec(u),
    reach = min(far, 9 + u.speed * 1.3),
    near = [],
    ci = floor(u.x / 16),
    cj = floor(u.z / 16);
  for (let p = -2; p < 3; p++)
    for (let q = -2; q < 3; q++)
      for (const o of m.obstacles.get((ci + p) * 4096 + cj + q) || []) {
        const dx = o.x - u.x,
          dz = o.z - u.z,
          d = hypot(dx, dz);
        if (d < reach + 4) near.push({ dx, dz, d, R: o.r + ROOM });
      }
  // trees too, except for a tank
  if (!T.fells)
    for (const [x, z] of m.woods?.around(u.x, u.z, reach + 4) || [])
      near.push({ dx: x - u.x, dz: z - u.z, d: hypot(x - u.x, z - u.z), R: ROOM - 0.4 });
  if (!near.length || !first(near, want, reach)) {
    u.pass = 0;
    return want;
  }
  let pick = want,
    cost = 9;
  for (const s of [1, -1]) {
    let way = want,
      o;
    for (let i = 0; i < 8 && (o = first(near, way, reach)); i++)
      way = facing(o.dx, o.dz) + s * (o.d > o.R ? asin(o.R / o.d) + 0.03 : PI / 2 + 0.03 + (o.R - o.d) * 0.5);
    const off = abs(wrap(way - want)),
      L = min(reach, 10);
    if (o || off > 1.9) continue;
    const k =
      off +
      (u.pass === s ? -0.35 : 0) +
      (m.nav.clear('vehicle', u.x, u.z, u.x + cos(way) * L, u.z - sin(way) * L, u.side, T.fells ? 2 : 0) ? 0 : 2);
    if (k < cost) {
      cost = k;
      pick = way;
      u.turnTo = s;
    }
  }
  if (cost < 9) u.pass = u.turnTo;
  return cost < 2 ? pick : want;
}
