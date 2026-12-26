// What is special about the two scout buggies in a fight: the open frame, the front gun that fires by itself, and
// grenades that hit a group. Only numbers, no drawing. match.js and ballistics.js run it.
import { spec } from './rules.js';
import { out, visible, sightline, fire, wrap, facing, wreck } from './match.js';
import { away, harm } from './ballistics.js';
import { loaded } from './ammo.js';
import { through } from './research.js';
import { shelter } from './walls.js';
import { hypot } from '../exact.js';
const { PI, max } = Math;

// the crew sit in the open: a bullet does to them what it does to soldiers, when that is more, and a grenade twice that
export const open = (w, T) => {
  if (!T.open || (w.kind !== 'bullet' && !w.blast)) return 0;
  return max(w.damage.light, w.damage.foot * (w.blast ? 2 : 1));
};

// the front gunner: the nearest enemy soldier he can see ahead. front: who he fires at, for the drawing
export function frontGun(m, u) {
  spec(u).weapons.forEach((w, i) => {
    if (!w.arc) return;
    let best = null,
      near = w.range;
    for (const t of m.units) {
      if (t.side === u.side || !out(t) || spec(t).move !== 'soldier' || !visible(m, t, u.side)) continue;
      const d = away(u, t),
        side = wrap(facing(t.x - u.x, t.z - u.z) - u.turn) * (180 / PI); // left of straight ahead is more than 0
      if (d <= near && side <= (w.arcLeft ?? w.arc) && side >= -w.arc && sightline(m, u, t)) {
        near = d;
        best = t;
      }
    }
    u.front = best ? best.id : 0;
    if (best && u.cool[i] <= 0 && loaded(u, i) && harm(u, w, best)) fire(m, u, best, i);
  });
}

// where a grenade lands, every other enemy squad that close is hurt too. The one it was aimed at is not: a miss is a miss
export function burst(m, f, x, z, hit) {
  if (!f.w.blast) return;
  for (const t of m.units) {
    if (t === hit || t.id === f.to || t.side === f.side || !out(t) || spec(t).move !== 'soldier') continue;
    if (hypot(t.x - x, t.z - z) <= f.w.blast + spec(t).radius)
      wreck(m, t, harm(f.by, f.w, t) * f.load * through(m, t) * shelter(m, t, x, z), f.from);
  }
}
