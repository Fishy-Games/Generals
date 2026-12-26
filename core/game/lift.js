// Helicopters with seats, the transports and the light ones: coming down for a squad or to set one down, and taking off
// again. Only numbers, no drawing.
// match.js runs it. The doors and the squad are cabin.js's, the same as for the carriers: this file only decides when
// the helicopter is on the ground, and where. It climbs again by itself (ammo.js)
// u.spot: {x, z, job, seen}: where it is coming down, for which job, and whether it has looked again from above
import { spec, DT } from './rules.js';
import { alive, give } from './match.js';
import { edge } from './base.js';
import { doors, riders, doorTime } from './cabin.js';
import { CLIMB } from './ammo.js';
import { ropes } from './houses.js';
import { LOW } from './zones.js';
import { sin, cos, hypot } from '../exact.js';
const { max, min, ceil, PI } = Math;
// all Proposed
const RISE = 1.2; // metres the ground may rise and fall under it
const NEAR = 60; // how far from the place it looks for ground, in metres
const NONE = 'No flat, open ground to land near there';

const far = (a, b) => hypot(a.x - b.x, a.z - b.z);
const boarding = (q, u) => alive(q) && !q.in && q.order.kind === 'board' && q.order.target === u.id;
// is there nothing of another unit's within r metres? The squad that is on its way in doesn't count
function alone(m, u, x, z, r) {
  if (m.walls.some(p => alive(p) && edge(p, x, z) < r)) return false;
  return m.units.every(q => {
    if (q === u || !alive(q) || q.in || boarding(q, u)) return true;
    const T = spec(q);
    if (T.house) return edge(q, x, z) >= r;
    if (T.move !== 'air') return !T.move || hypot(q.x - x, q.z - z) >= r + T.radius;
    // another helicopter: where it is coming down, or where it stands
    const at = q.spot || (q.alt < LOW && q);
    return !at || hypot(at.x - x, at.z - z) >= r + T.radius;
  });
}
function fits(m, u, x, z) {
  const r = spec(u).clear[u.side]; // metres of open ground each side of its middle
  if (!m.open(x, z, r)) return false; // the map itself: river.js
  let low = m.height(x, z),
    high = low;
  for (let i = 0; i < 8; i++) {
    const a = x + r * cos((i * PI) / 4),
      b = z + r * sin((i * PI) / 4),
      h = m.height(a, b);
    if (!m.nav.free('vehicle', a, b)) return false; // a building put up since, or a slope
    low = min(low, h);
    high = max(high, h);
  }
  return high - low <= RISE && alone(m, u, x, z, r);
}
// the nearest ground that fits, ring by ring from `from` metres out. Of one ring, the side the helicopter comes from
function find(m, u, p, from) {
  for (let d = from; d <= NEAR; d += 5) {
    const n = d ? ceil((2 * PI * d) / 7) : 1,
      ring = Array.from({ length: n }, (_, i) => ({
        x: p.x + d * cos((i * 2 * PI) / n),
        z: p.z + d * sin((i * 2 * PI) / n),
      })).sort((a, b) => far(a, u) - far(b, u));
    const spot = ring.find(s => fits(m, u, s.x, s.z));
    if (spot) return spot;
  }
  return null;
}
// what it is wanted on the ground for: a door in use, a squad to set down, or a squad to pick up
function wanted(m, u) {
  const o = u.order;
  if (u.passing) return { job: 'stay' };
  if (!['idle', 'hold', 'unload'].includes(o.kind)) {
    u.letOut = false; // sent off again
    return null;
  }
  if (u.letOut) return { job: 'stay' };
  if (o.kind === 'unload') {
    if (!u.riders.length) return null;
    o.x ??= u.x;
    o.z ??= u.z;
    return { job: `${o.x} ${o.z}`, x: o.x, z: o.z, from: 0 };
  }
  const s = m.units.find(q => boarding(q, u) && !q.pinned);
  return s ? { job: 'pickup', x: s.x, z: s.z, from: spec(u).clear[u.side] } : null;
}
function refuse(m, u) {
  m.events.push({ kind: 'no', side: u.side, why: NONE });
  if (u.order.kind === 'unload') u.order = { kind: 'idle' };
  else for (const q of m.units) if (boarding(q, u)) give(m, q, { kind: 'idle' });
  u.path = null;
}
// every step, for a helicopter with seats. Returns true while it has to stay where it is: coming down, or on the ground
export function lift(m, u) {
  u.riders ||= [];
  u.door ||= 0;
  for (const r of riders(m, u)) [r.x, r.z, r.turn] = [u.x, u.z, u.turn];
  if (u.order.kind === 'unload' && u.order.house !== undefined) return ropes(m, u, riders);
  const down = u.alt <= 0,
    want = wanted(m, u);
  if (!want) {
    if (u.door > 0) {
      doors(m, u); // shut before it takes off
      return true;
    }
    if (down) m.events.push({ kind: 'took-off', id: u.id });
    u.spot = null;
    return false;
  }
  let p = u.spot;
  if (want.job !== 'stay' && (p?.job !== want.job || (want.job === 'pickup' && far(p, want) > NEAR + 20))) {
    const here = down && far(u, want) <= NEAR;
    p = here ? { x: u.x, z: u.z, seen: true } : find(m, u, want, want.from);
    if (!p) {
      refuse(m, u);
      u.spot = null;
      return false;
    }
    p.job = want.job;
  }
  u.spot = p ||= { x: u.x, z: u.z, seen: true };
  if (down && far(u, p) < 1) {
    // doors() lets them out once it is where it was sent
    if (u.order.kind === 'unload') [u.order.x, u.order.z] = [u.x, u.z];
    doors(m, u);
    return true;
  }
  const d = far(u, p);
  if (d > 5) {
    if (u.door > 0) {
      u.door = max(0, u.door - DT / doorTime(u)); // shut before it takes off
      return true;
    }
    if (down) m.events.push({ kind: 'took-off', id: u.id });
    if (u.path?.[0][0] !== p.x || u.path[0][1] !== p.z) {
      u.path = [[p.x, p.z]];
      u.at = 0;
    }
    return false;
  }
  if (!p.seen && !fits(m, u, p.x, p.z)) {
    u.spot = null; // something has come onto it: look again
    return false;
  }
  p.seen = true;
  u.path = null;
  u.speed = 0;
  if (d > 0.01) {
    u.x += ((p.x - u.x) / d) * min(d, 2 * DT);
    u.z += ((p.z - u.z) / d) * min(d, 2 * DT);
  }
  if (u.alt > 0) {
    u.alt = max(0, u.alt - CLIMB * DT);
    if (!u.alt) m.events.push({ kind: 'landed', id: u.id });
  }
  return true;
}
