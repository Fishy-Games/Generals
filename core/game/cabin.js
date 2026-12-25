// Soldiers riding in vehicles: getting in, getting out, and what happens to them when the vehicle is lost. Only
// numbers, no drawing. match.js runs it.
// A vehicle with seats has riders (ids), and door: 0 shut, 1 open. A squad inside has in: the vehicle's id. While it
// walks in or out it has boarding: {v, t, out}
import { spec, DT } from './rules.js';
import { alive, give, wrap, facing } from './match.js';
import { at } from './base.js';
const { hypot, min, max, abs } = Math;
export const DOOR = 3; // seconds to open or shut
export const EACH = 1,
  WALK = 2.8; // a soldier sets off every second, and takes this long from the ground to his seat
export const passing = u => spec(u).men * EACH + WALK;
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
export const room = (m, v) => spec(v).seats - taken(m, v);
const behind = (v, d = OUT) => at(v, -d, 0);
// orders. Returns true when it was one of these
export function cabin(m, us, o) {
  if (o.kind === 'unload') {
    const vs = us.filter(v => carries(v) && v.riders?.length);
    for (const v of vs)
      if (Number.isFinite(o.x + o.z)) {
        const [x, z] = m.nav.near(
          'vehicle',
          o.x + ((vs.indexOf(v) % 3) - 1) * 12,
          o.z + ((vs.indexOf(v) / 3) | 0) * 12,
          v.x,
          v.z,
        );
        give(m, v, { kind: 'unload', x, z });
        m.waiting.push(v.id);
      } else {
        give(m, v, { kind: 'unload' });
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
    const fits = v => v && alive(v) && v.side === u.side && carries(v) && room(m, v) >= FULL(u),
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
      why: to ? 'There is no room in it' : 'No carrier with room for them is near',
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
    u.path = null;
    if (v.speed < 0.1) u.settle = v.turn;
    return;
  }
  if (
    (!u.path && !m.waiting.includes(u.id) && m.t - (u.asked ?? -9) > 0.8) ||
    (u.path && hypot(u.order.x - x, u.order.z - z) > 6 && m.t - (u.asked ?? -9) > 1.2)
  ) {
    const [a, b] = m.nav.near('soldier', x, z, u.x, u.z);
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
    v.x += Math.cos(v.turn) * v.speed * DT * 0.5;
    v.z -= Math.sin(v.turn) * v.speed * DT * 0.5;
    return true;
  }
  const was = v.door;
  v.door = want ? min(1, v.door + DT / DOOR) : max(0, v.door - DT / DOOR);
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
      [u.x, u.z] = behind(v);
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
  [u.x, u.z] = behind(v);
  if (b.t < passing(u) - 1e-6) return true;
  u.boarding = null;
  v.passing = 0;
  if (b.out) {
    const n = v.riders.length % 2 ? 1 : -1,
      [x, z] = m.nav.near('soldier', ...at(v, -15, n * 5), u.x, u.z);
    u.order = { kind: 'move', x, z, face: v.turn + Math.PI };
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
export function wrecked(m, v) {
  for (const u of riders(m, v)) {
    u.in = 0;
    u.health = max(1, u.health * 0.4);
    u.hurt = m.t;
    [u.x, u.z] = m.nav.near('soldier', ...behind(v), v.x, v.z);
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
