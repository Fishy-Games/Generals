// Machine gun teams pin soldiers down, and pinned soldiers can run home. Only numbers, no drawing. match.js runs it.
// A squad on foot that is under machine gun fire for long enough lies flat: it can't shoot or move, and takes less
// damage. It is free a moment after the fire stops, whatever stopped it.
// u.pinned says if a squad is down. Anything may read it
import { spec, PIN, DT } from './rules.js';
import { alive, out } from './match.js';
import { done } from './base.js';
import { trench, DUG } from './walls.js';
import { hypot } from '../exact.js';
const slack = DT / 2; // the clock is made of steps, so it is never an exact number

// soldiers on foot. Not inside a vehicle or getting into one, and not on the way home
const open = u => spec(u).move === 'soldier' && out(u) && !u.boarding && !u.house && u.order.kind !== 'retreat';

// has it stood still long enough for a machine gun team to lie down and rest its gun on its legs?
export const rested = u => u.still > PIN.setup - slack && !(u.speed > 0.2);
// can this shot pin? Only a machine gun on its legs does
export const pinning = (u, w) => !!w.pins && rested(u);

// such a shot comes down. The enemy soldiers it hits, or that are close to it, are under fire
export function suppress(m, side, x, z, hit) {
  for (const u of m.units) {
    if (u.side === side || !open(u) || (u !== hit && hypot(u.x - x, u.z - z) > PIN.near)) continue;
    if (!(m.t - u.firedOn < PIN.free + slack)) u.firedFrom = m.t; // the fire starts
    u.firedOn = m.t;
    if (m.t - u.firedFrom > PIN.after * (trench(m, u) ? DUG.pins : 1) - slack) {
      if (!u.pinned) m.events.push({ kind: 'pinned', id: u.id });
      u.pinned = true;
      u.speed = 0;
    }
  }
}

// after the shots have landed: how long each unit has stood still, and who gets up again
export function settle(m) {
  for (const u of m.units) {
    u.still = u.speed > 0.2 ? 0 : u.still + DT;
    if (u.pinned && (!open(u) || m.t - u.firedOn > PIN.free - slack)) u.pinned = false;
  }
}

// how much of a hit gets through. Lying flat behind cover is the "while pinned down" zone of every soldier
export const cover = u => (u.pinned ? (spec(u).zones?.find(z => !z.from.length)?.times ?? 0.5) : 1);

// Retreating (Decided): one order. The squad runs to its own barracks or command centre, takes no orders on the way and
// is its own again when it gets there. Of an order's units, those that can be told something
export const listening = (m, ids) => ids.filter(id => m.byId.get(id)?.order.kind !== 'retreat');

export function hearRetreat(m, o, give) {
  if (o.kind !== 'retreat') return false;
  for (const id of o.ids || []) {
    const u = m.byId.get(id);
    if (!u || u.side !== o.side || !u.pinned) continue;
    const far = h => hypot(h.x - u.x, h.z - u.z),
      home = m.units
        .filter(h => h.side === u.side && alive(h) && done(h) && (h.type === 'centre' || h.type === 'barracks'))
        .sort((a, b) => far(a) - far(b))[0];
    if (!home) {
      m.events.push({ kind: 'no', side: o.side, why: 'There is no base to run to' });
      continue;
    }
    const [x, z] = m.nav.near('soldier', home.x, home.z, u.x, u.z, u.side);
    u.pinned = false;
    give(m, u, { kind: 'retreat', x, z });
    m.waiting.push(u.id);
  }
  return true;
}
