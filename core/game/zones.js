// Which part of a unit a hit lands on. A part has the sides it can be hit from, and how many times the normal damage it
// takes. Only numbers, no drawing.
import { spec } from './rules.js';
import { atan2 } from '../exact.js';
const { PI, abs, min, max } = Math,
  wrap = a => a - 2 * PI * Math.round(a / (2 * PI));
const FRONT = 0.9,
  BACK = 2.25,
  // how far from straight ahead still counts as the front, from where on it is the back, and the same for the front of
  // the turret. In radians
  FACE = 0.6;
const air = u => spec(u).move === 'air';
export const LOW = 3; // metres. An aircraft lower than this stands on the ground
export const landed = u => air(u) && u.alt < LOW;
export const skin = u => (landed(u) ? 'light' : spec(u).armour); // on the ground, an aircraft can be hit like any light vehicle
// the sides of t that a shot from u comes from
export function sides(t, u, w) {
  const down = air(t) && !landed(t),
    all = ['any'];
  if (landed(t)) all.push('ground');
  if ((w.top && !down) || (air(u) && !landed(u) && !air(t))) return [...all, 'top'];
  if (down && !air(u)) return [...all, 'under'];
  const way = atan2(-(u.z - t.z), u.x - t.x),
    off = wrap(way - t.turn),
    a = abs(off);
  all.push(a < FRONT ? 'front' : a > BACK ? 'back' : 'side');
  if (off < 0 && a >= FRONT && a <= BACK) all.push('right');
  if (spec(t).turret && abs(wrap(way - t.aim)) < FACE) all.push('face');
  return all;
}
// roll: a number from 0 to 1. Small parts take their chance first, the rest goes to the big one. null: nothing special
export function part(t, u, w, roll) {
  const Z = spec(t).zones;
  if (!Z?.length || spec(t).house) return null;
  const from = sides(t, u, w),
    on = Z.filter(z => z.from.some(f => from.includes(f)));
  for (const z of on) if (z.chance !== undefined && (roll -= z.chance) < 0) return z;
  const ground = on.find(z => z.from.includes('ground'));
  return ground || on.find(z => z.chance === undefined) || null;
}
// what hits take on average from one side
const mean = (Z, from) => {
  const on = Z.filter(z => z.from.some(f => from.includes(f)));
  let left = 1,
    sum = 0;
  for (const z of on)
    if (z.chance !== undefined) {
      sum += min(left, z.chance) * z.times;
      left = max(0, left - z.chance);
    }
  return sum + left * (on.find(z => z.chance === undefined)?.times ?? 1);
};
// the same when two units meet head on. by and target are what spec() gives
export const headOn = (w, by, target) =>
  !target.zones?.length || target.house
    ? 1
    : mean(
        target.zones,
        target.move === 'air' && by.move !== 'air'
          ? ['any', 'under']
          : target.move !== 'air' && (w.top || by.move === 'air')
            ? ['any', 'top']
            : ['any', 'front', ...(target.turret ? ['face'] : [])],
      );
