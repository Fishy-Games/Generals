// Weapons that have to be bought, and that only some of a squad carry. Only numbers, no drawing.
// needs: the upgrade the squad itself has to buy, by its name in data.js. A side has to unlock it first. by: how many
// of the squad carry one
// When a carrier dies, somebody else picks his launcher up. So as long as enough men are left, none is lost
import { spec, UPGRADES, DT } from './rules.js';
import { men, alive } from './match.js';
import { got } from './telemetry.js';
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
// The barracks only unlocks a weapon like this. After that every squad has to pay for its own, and gets it a little later
export const fittable = u => alive(u) && spec(u).weapons.find(w => locked(u, w))?.needs;
// why this unit can't get it now, or ''
export function unfit(m, u) {
  const what = fittable(u);
  if (!what) return 'It has everything already';
  if (!m.sides[u.side].has.has(what)) return `Unlock “${UPGRADES[what].name}” at the barracks first`;
  if (u.fitting) return 'It is on its way';
  return m.sides[u.side].money < UPGRADES[what].each ? 'Not enough supplies' : '';
}
// the order: {kind:'equip', ids}. Each of them pays, as long as there is money. Returns true when nobody else needs to hear it
export function hearEquip(m, o) {
  if (o.kind !== 'equip') return false;
  const us = (o.ids || []).map(i => m.byId.get(i)).filter(u => u && u.side === o.side && fittable(u) && !u.fitting);
  let no = '';
  for (const u of us) {
    const why = unfit(m, u),
      what = fittable(u);
    if (why) {
      no ||= why;
      continue;
    }
    m.sides[u.side].money -= UPGRADES[what].each;
    got(m, u.side, what);
    u.fitting = { what, left: UPGRADES[what].fit };
  }
  if (no) m.events.push({ kind: 'no', side: o.side, why: no });
  return true;
}
// once a step: whoever waited long enough has it, full
export function fitOut(m) {
  for (const u of m.units) {
    if (!u.fitting || !alive(u) || (u.fitting.left -= DT) > 1e-6) continue;
    equip(u, u.fitting.what);
    u.fitting = null;
    m.events.push({ kind: 'equipped', id: u.id });
  }
}
export function equip(u, what) {
  u.bought.add(what);
  spec(u).weapons.forEach((w, i) => {
    if (w.needs !== what) return;
    u.left[i] = total(u, w);
    u.clip[i] = Math.min(loads(w), u.left[i]);
    u.cool[i] = 0;
  });
}
