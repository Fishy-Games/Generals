// Hangars: each has its own health, so one can be lost and rebuilt while the rest of the airfield works. Only numbers, no
// drawing. match.js runs it. The rules are in the RULES.md of the two airfields.
// Each hangar is a unit of its own that nothing draws, because the airfield does. So a shot, a click, a tap and an
// engineer find it by themselves. u.field is its airfield, u.slot its number: 1 to 4, and 5 is the big hall
import { spec } from './rules.js';
import { spawn, give, alive } from './match.js';
import { done } from './base.js';
import { on, evict, BIG } from './planes.js';
import { FIGHTER, HALL, hangarZ } from '../base-airfield.js';
import { hypot } from '../exact.js';
// the runway is cratered below this share of the airfield's health, and open again from the other one. Proposed
export const CRATERED = 0.25,
  MENDED = 0.5;
// the hangars an airfield of this size has, standing or not
export const numbers = h =>
  h.size === 4 ? [1, 2, 3, BIG] : Array.from({ length: (h.size || 0) + 1 }, (_, i) => i + 1);
export const ruins = h => numbers(h).filter(s => ((h.ruin || 0) >> s) & 1);
// half of what the upgrade cost that added it. The first came with the airfield and costs what the second does
export const rebuildPrice = (h, s) => spec(h).upgrades[s === BIG ? 3 : Math.max(0, s - 2)].price / 2;

// taken away without a fight: with its airfield, or when the big hall takes its place
const clear = u => Object.assign(u, { health: 0, sold: true, gone: true, died: -1e9, order: { kind: 'dead' } });
export function sheds(m) {
  for (const h of m.units) {
    if (h.type !== 'airfield') continue;
    if (!alive(h)) {
      for (const id of h.sheds || []) if (id && alive(m.byId.get(id))) clear(m.byId.get(id));
      continue;
    }
    if (!done(h)) continue;
    const share = h.health / spec(h).health;
    if (share < CRATERED && !h.shut) {
      h.shut = true;
      m.events.push({ kind: 'no', side: h.side, why: 'Runway cratered. Engineers have to repair it' });
    } else if (share >= MENDED) h.shut = false;
    h.sheds ||= [];
    const here = numbers(h);
    for (let s = 1; s <= BIG; s++) {
      let u = m.byId.get(h.sheds[s]);
      if (!here.includes(s)) {
        if (u && alive(u)) clear(u);
        continue;
      }
      if (!u) {
        const [x, z] = on(h, s === BIG ? HALL.mid : FIGHTER.mid, s === BIG ? HALL.z : hangarZ(s));
        u = spawn(m, { side: h.side, type: s === BIG ? 'hall' : 'hangar', x, z, turn: h.turn });
        u.field = h.id;
        u.slot = s;
        h.sheds[s] = u.id;
      }
      // whoever has found the airfield has found its hangars
      u.seen[1 - h.side] = Math.max(u.seen[1 - h.side], h.seen[1 - h.side]);
      u.eyes[1 - h.side] = Math.max(u.eyes[1 - h.side], h.eyes[1 - h.side]);
      const ruin = ((h.ruin || 0) >> s) & 1;
      if (!alive(u) && !ruin) {
        h.ruin = (h.ruin || 0) | (1 << s);
        evict(m, h, s, u.by);
      } else if (alive(u) && ruin && done(u)) h.ruin &= ~(1 << s);
    }
  }
}
// the order to have a ruined hangar put up again. from: the airfield, slot: which one. Returns true when it was this order
export function hearRebuild(m, o) {
  if (o.kind !== 'rebuild') return false;
  const h = m.byId.get(o.from),
    u = m.byId.get(h?.sheds?.[o.slot]);
  if (!u || h.side !== o.side || !alive(h) || alive(u) || !ruins(h).includes(o.slot)) return true;
  const no = why => m.events.push({ kind: 'no', side: o.side, why }) > 0,
    all = m.units.filter(e => e.side === o.side && e.type === 'engineer' && alive(e) && !e.in),
    named = all.filter(e => o.ids?.includes(e.id)),
    free = all.filter(e => e.order.kind === 'idle'),
    near = (a, b) => hypot(a.x - u.x, a.z - u.z) - hypot(b.x - u.x, b.z - u.z) || a.id - b.id,
    team = named.length ? named : (free.length ? free : all).sort(near).slice(0, 1),
    cost = rebuildPrice(h, o.slot),
    S = m.sides[o.side];
  if (!team.length) return no('You need engineers to rebuild');
  if (S.money < cost) return no(`Not enough supplies. Costs $${cost.toLocaleString('en')}`);
  S.money -= cost;
  Object.assign(u, { health: spec(u).health * 0.1, built: 0, order: { kind: 'idle' }, by: 0 });
  u.sold = u.gone = false;
  // a team that is busy putting something up finishes that first
  for (const e of team) {
    const b = e.order.kind === 'work' && m.byId.get(e.order.target);
    if (b && alive(b) && !done(b)) e.order.then = [...(e.order.then || []), u.id];
    else give(m, e, { kind: 'work', target: u.id });
  }
  return true;
}
