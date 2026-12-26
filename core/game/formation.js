// Where each unit of a group goes when they are sent to one place. Only numbers, no drawing. match.js and queue.js ask it.
// free: rows, each unit at its own speed. The others keep together: nobody goes faster than the slowest of them
import { sin, cos } from '../exact.js';
import { spec } from './rules.js';
import { facing } from './match.js';
import { walledOff, digIn } from './walls.js';
const { min, max, ceil, sqrt } = Math;
export const SHAPES = { free: 'Free', line: 'Line', column: 'Column', wedge: 'Wedge' };
const LINE = 12; // the most units side by side
// how many units stand in row r of a group of n
const wide = {
  free: n => min(6, ceil(sqrt(n * 1.8))),
  line: () => LINE,
  column: n => (n > 6 ? 2 : 1),
  wedge: (n, r) => (r ? 2 : 1),
};
const middle = us => [us.reduce((s, u) => s + u.x, 0) / us.length, us.reduce((s, u) => s + u.z, 0) / us.length];

// us: the group. to: [x, z]. face: the way they look there, when the player chose it. from: where each one comes from,
// when that isn't where it is now
// Returns [{u, x, z, face, pace}]. face: which way it looks when it is there. pace: how fast it may go, or undefined
export function places(m, us, to, { shape = 'free', from = us, face: look } = {}) {
  if (!Object.hasOwn(SHAPES, shape)) shape = 'free';
  const at = new Map(us.map((u, i) => [u, from[i]])),
    [cx, cz] = middle(from),
    face = Number.isFinite(look) ? look : facing(to[0] - cx, to[1] - cz),
    c = cos(face),
    s = sin(face),
    out = [];
  for (const air of [true, false]) {
    const g = us.filter(u => (spec(u).move === 'air') === air);
    if (!g.length) continue;
    const gap = air ? 26 : g.some(u => spec(u).move === 'vehicle') ? 11 : 9,
      pace = shape === 'free' || g.length < 2 ? undefined : min(...g.map(u => spec(u).speed));
    const side = u => -(at.get(u).x - cx) * s * -1 + (at.get(u).z - cz) * c,
      front = u => (at.get(u).x - cx) * c - (at.get(u).z - cz) * s;
    // each unit takes the nearest place, big ones further apart
    g.sort((a, b) => front(b) - front(a) || a.id - b.id);
    for (let r = 0, i = 0; i < g.length; r++) {
      const n = wide[shape](g.length, r),
        row = g.slice(i, i + n).sort((a, b) => side(a) - side(b) || a.id - b.id);
      i += n;
      row.forEach((u, k) => {
        const a = -r * gap,
          b = shape === 'wedge' && r ? (k ? r : -r) * gap : (k - (row.length - 1) / 2) * gap;
        let x = to[0] + a * c + b * s,
          z = to[1] - a * s + b * c;
        x = max(-985, min(985, x));
        z = max(-985, min(985, z));
        if (!air) {
          // not to the near side of an enemy wall: then it would never know that the wall is in its way
          const near = m.nav.near(spec(u).move, x, z, at.get(u).x, at.get(u).z, u.side);
          if (!walledOff(m, u.side, spec(u).move, near, [x, z])) [x, z] = near;
        }
        out.push({ u, x, z, face, pace });
      });
    }
  }
  digIn(m, us[0].side, to, out);
  return out;
}
