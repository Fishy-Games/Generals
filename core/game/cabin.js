// Soldiers riding in vehicles: getting in, getting out, and what happens to them when the vehicle is lost. Only
// numbers, no drawing. match.js runs it.
// A vehicle with seats has riders (ids), and door: 0 shut, 1 open. A squad inside has in: the vehicle's id. While it
// walks in or out it has boarding: {v, t, out}
// Buildings with seats work the same way (works.js). They stand still, and soldiers use spec.stand instead of the back
import { spec, DT } from './rules.js';
import { alive, give, wrap, facing } from './match.js';
import { at, done } from './base.js';
import { worn } from './repair.js';
import { fallen } from './works.js';
import { LOW } from './zones.js';
import { sin, cos, hypot } from '../exact.js';
const { min, max, abs } = Math;
export const DOOR = 3; // seconds to open or shut
export const EACH = 1,
  WALK = 2.8; // a soldier sets off every second, and takes this long from the ground to his seat
export const passing = (u, v, out) => (out && spec(v).leave) || (spec(v).enter ?? spec(u).men * EACH + WALK);
export const doorTime = v => spec(v).doorTime ?? (spec(v).house ? 1 : DOOR); // seconds
export const OUT = 6.6; // metres behind the middle of the vehicle where a squad lines up
const FULL = u => spec(u).men; // a squad needs its full number of seats, also after losses
export const riders = (m, v) => (v.riders || []).map(i => m.byId.get(i)).filter(alive);
export const carries = v => spec(v).seats > 0;
const taken = (m, v) =>
  riders(m, v).reduce((n, u) => n + FULL(u), 0) +
  m.units.reduce(
    (n, u) => n + (alive(u) && !u.in && u.order.kind === 'board' && u.order.target === v.id ? FULL(u) : 0),
    0,
  );
// a building holds one squad, whatever its size
export const room = (m, v) => (spec(v).house && taken(m, v) ? 0 : spec(v).seats - taken(m, v));
const behind = v => at(v, ...(spec(v).stand?.[v.side] || [-OUT, 0])); // where soldiers line up
// who goes in when the player clicks v with these selected
// A crewman or a pilot on his own (crews.js) rides in a carrier, but doesn't man a building.
// Engineers don't go into what needs work: they do the work. Load still puts them into a damaged carrier
export const boarders = (us, v) => {
  if (!v || !carries(v)) return [];
  const { house } = spec(v),
    work = house ? !done(v) || v.health < spec(v).health : worn(v) || v.lamed;
  return us.filter(
    u => spec(u).move === 'soldier' && u !== v && !(work && u.type === 'engineer') && !(house && spec(u).takes),
  );
};
// where they step out. A vehicle that has its back to a house puts them beside it, not inside. A building keeps the
// ground at its own door open
const foot = (m, v) => {
  const p = behind(v);
  return spec(v).house || m.nav.free('soldier', ...p) ? p : m.nav.near('soldier', ...p, v.x, v.z);
};
// orders. Returns true when it was one of these
export function cabin(m, us, o) {
  if (o.kind === 'unload') {
    const h = m.houses[o.house];
    const vs = us.filter(v => carries(v) && v.riders?.length);
    for (const v of vs)
      if (Number.isFinite(o.x + o.z) && spec(v).move && spec(v).move !== 'air') {
        const [x, z] = m.nav.near(
          'vehicle',
          o.x + ((vs.indexOf(v) % 3) - 1) * 12,
          o.z + ((vs.indexOf(v) / 3) | 0) * 12,
          v.x,
          v.z,
        );
        give(m, v, { kind: 'unload', x, z });
        m.waiting.push(v.id);
      } else if (h && spec(v).move === 'air') give(m, v, { kind: 'unload', house: h.i, x: h.x, z: h.z });
      else {
        // a helicopter picks its own ground near the place (lift.js)
        give(m, v, { kind: 'unload', ...(spec(v).move === 'air' && Number.isFinite(o.x + o.z) && { x: o.x, z: o.z }) });
      }
    return true;
  }
  if (o.kind !== 'load') return false;
  const men = us.filter(u => spec(u).move === 'soldier' && !u.in && !u.boarding),
    to = m.byId.get(o.target),
    own = us.filter(carries);
  if (!men.length) return true;
  for (const u of men) if (u.order.kind === 'board') give(m, u, { kind: 'idle' });
  let left = 0;
  for (const u of men) {
    const fits = v =>
        v &&
        alive(v) &&
        done(v) &&
        v.side === u.side &&
        carries(v) &&
        room(m, v) >= FULL(u) &&
        !(spec(v).house && spec(u).takes),
      list = to
        ? [to]
        : own.length
          ? own
          : m.units.filter(v => v.side === u.side && spec(v).seats && hypot(v.x - u.x, v.z - u.z) < 500),
      v = list.filter(fits).sort((a, b) => hypot(a.x - u.x, a.z - u.z) - hypot(b.x - u.x, b.z - u.z) || a.id - b.id)[0];
    if (v) {
      give(m, u, { kind: 'board', target: v.id });
      if (own.includes(v) && v.order.kind !== 'idle') give(m, v, { kind: 'idle' });
    } else left++;
  }
  if (left === men.length)
    m.events.push({
      kind: 'no',
      side: o.side,
      why: !to
        ? 'No carrier with room for them is near'
        : done(to)
          ? 'There is no room in it'
          : "It isn't finished yet",
    });
  return true;
}
// a squad on its way to a vehicle
export function board(m, u) {
  const v = m.byId.get(u.order.target);
  if (!v || !alive(v)) {
    give(m, u, { kind: 'idle' });
    return;
  }
  const [x, z] = behind(v),
    d = hypot(x - u.x, z - u.z);
  if (d < 3.2) {
    u.path = u.legs = null;
    if (v.speed < 0.1) u.settle = v.turn;
    return;
  }
  // the route-finding keeps soldiers off the squares round a building, so they walk the last metres straight
  if (spec(v).house && d < 14 && (u.x - v.x) * (x - v.x) + (u.z - v.z) * (z - v.z) > 0) u.legs = [[x, z]];
  if (
    (!u.path && !m.waiting.includes(u.id) && m.t - (u.asked ?? -9) > 0.8) ||
    (u.path && hypot(u.order.x - x, u.order.z - z) > 6 && m.t - (u.asked ?? -9) > 1.2)
  ) {
    const [a, b] = m.nav.near('soldier', x, z, u.x, u.z, u.side);
    u.order.x = x;
    u.order.z = z;
    u.order.gx = a;
    u.order.gz = b;
    if (!m.waiting.includes(u.id)) m.waiting.push(u.id);
  }
}
const waiting = (m, v) =>
  m.units.filter(
    u =>
      alive(u) &&
      u.order.kind === 'board' &&
      u.order.target === v.id &&
      !u.in &&
      !u.pinned &&
      !u.boarding &&
      hypot(behind(v)[0] - u.x, behind(v)[1] - u.z) < 4,
  );
// every step, for a vehicle with seats. Returns true while it has to stand still
export function doors(m, v) {
  v.riders ||= [];
  v.door ||= 0;
  if (v.riders.length) v.riders = riders(m, v).map(u => u.id);
  for (const u of riders(m, v)) {
    u.x = v.x;
    u.z = v.z;
    u.turn = v.turn;
  }
  if (
    v.order.kind === 'unload' &&
    !v.path &&
    !m.waiting.includes(v.id) &&
    (v.order.x === undefined || hypot(v.order.x - v.x, v.order.z - v.z) < 8 || m.t - (v.asked ?? -9) > 2)
  ) {
    v.letOut = true;
    v.order = { kind: 'idle' };
  }
  if (!v.riders.length) v.letOut = false;
  else if (v.letOut && ['move', 'advance', 'attack', 'patrol', 'circle', 'guard'].includes(v.order.kind) && !v.passing)
    v.letOut = false; // sent off again before everyone was out
  const P = v.passing,
    w = v.letOut ? [] : waiting(m, v),
    want = !!(P || v.letOut || w.length);
  if (want && v.speed > 0.05) {
    v.speed = max(0, v.speed - spec(v).accel * 2 * DT);
    v.x += cos(v.turn) * v.speed * DT * 0.5;
    v.z -= sin(v.turn) * v.speed * DT * 0.5;
    return true;
  }
  const was = v.door;
  const slow = doorTime(v);
  v.door = want ? min(1, v.door + DT / slow) : max(0, v.door - DT / slow);
  if (v.door > 0.999) v.door = 1;
  if (!want) return was > 0;
  v.speed = 0;
  if (v.door < 1) return true;
  if (!P) {
    const u = v.letOut ? m.byId.get(v.riders[v.riders.length - 1]) : w[0];
    if (!u) return true;
    u.boarding = { v: v.id, t: 0, out: !!v.letOut };
    v.passing = u.id;
    u.path = null;
    u.speed = 0;
    u.target = 0;
    if (v.letOut) {
      v.riders = v.riders.filter(i => i !== u.id);
      u.in = 0;
      u.post = u.up = u.reach = u.hands = undefined;
      [u.x, u.z] = foot(m, v);
      u.turn = wrap(v.turn + Math.PI);
    }
    return true;
  }
  const u = m.byId.get(P);
  if (!u || !alive(u)) {
    v.passing = 0;
    return true;
  }
  const b = u.boarding;
  b.t += DT;
  [u.x, u.z] = foot(m, v);
  if (b.t < passing(u, v, b.out) - 1e-6) return true;
  u.boarding = null;
  v.passing = 0;
  if (b.out) {
    const n = v.riders.length % 2 ? 1 : -1,
      a = spec(v).stand?.[v.side][0],
      [x, z] = m.nav.near('soldier', ...at(v, a ? a * 2 : -15, n * 5), u.x, u.z, u.side);
    u.order = { kind: 'move', x, z, face: v.turn + (a > 0 ? 0 : Math.PI) };
    m.waiting.push(u.id);
  } else {
    u.in = v.id;
    v.riders.push(u.id);
    u.order = { kind: 'ride' };
    u.x = v.x;
    u.z = v.z;
    m.events.push({ kind: 'aboard', id: u.id, in: v.id });
  }
  return true;
}
// the vehicle is lost. Half of the soldiers inside are too, and the rest climb out badly hurt. Those on the ramp get away
// Shot out of the air, a helicopter takes everyone inside with it (Proposed). die: match.js kills one of them
export function wrecked(m, v, die) {
  if (spec(v).house) return fallen(m, v);
  if (spec(v).move === 'air' && v.alt > LOW) riders(m, v).forEach(die);
  for (const u of riders(m, v)) {
    u.in = 0;
    u.health = max(1, u.health * 0.4);
    u.hurt = m.t;
    [u.x, u.z] = m.nav.near('soldier', ...behind(v), v.x, v.z, u.side);
    u.order = { kind: 'idle' };
    u.path = null;
  }
  const p = v.passing && m.byId.get(v.passing);
  if (p) {
    p.boarding = null;
    p.order = { kind: 'idle' };
  }
  v.riders = [];
  v.passing = 0;
}
