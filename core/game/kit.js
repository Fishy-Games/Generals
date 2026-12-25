// Weapons that have to be bought, and that only some of a squad carry. Only numbers, no drawing.
// needs: the upgrade a side has to buy first, by its name in data.js. by: how many of the squad carry one
// When a carrier dies, somebody else picks his launcher up. So as long as enough men are left, none is lost
import { spec } from './rules.js';
import { men } from './match.js';
export const locked = (u, w) => !!w.needs && !u.bought?.has(w.needs);
export const carriers = (u, w) => Math.min(w.by || 1, men(u));
// all that this unit has room for, and how much of that is ready to fire at once
export const total = (u, w) => (locked(u, w) ? 0 : (w.carried ?? Infinity) * (w.by || 1));
export const loads = w => (w.ready ?? Infinity) * (w.by || 1);
// which of the carriers fires next. The leader is 0 and goes first
export const turnOf = (u, i) => {
  const w = spec(u).weapons[i],
    n = w.by || 1;
  return Math.min(carriers(u, w) - 1, (n - (u.clip[i] % n)) % n);
};
// one launcher after the other, and then both are loaded again. A last man has only one, so he reloads after each shot
export const another = (u, i) => {
  const w = spec(u).weapons[i];
  return w.by > 1 && carriers(u, w) > 1 && u.clip[i] % w.by !== 0;
};
// a launcher that can fire now, or in the moment between the first and the second
export const primed = (u, i) => {
  const w = spec(u).weapons[i];
  return !!w.by && u.clip[i] >= 1 && u.cool[i] <= (w.pause || 0) + 1e-6;
};
// the upgrade was bought: whoever is out there gets the weapon, full
export function issue(m, side, what) {
  for (const u of m.units)
    if (u.side === side && u.health > 0)
      spec(u).weapons.forEach((w, i) => {
        if (w.needs !== what) return;
        u.left[i] = total(u, w);
        u.clip[i] = Math.min(loads(w), u.left[i]);
        u.cool[i] = 0;
      });
}
