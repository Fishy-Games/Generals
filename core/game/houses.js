// The houses on the map. Soldiers go in through the door or a window, or down ropes onto the roof, and fire from inside.
// When both sides are in the same house they fight from room to room until one side is left. The winner holds it.
// Only numbers, no drawing. match.js runs it.
// A squad inside has house: which one, counted from 1. It stays a unit like any other and stands in the middle: army.js
// draws each soldier at a window of his own. A ruin has no rooms left (Proposed)
import { spec, DT } from './rules.js';
import { alive, out, give, wreck, wrap, facing } from './match.js';
import { seek } from './base.js';
import { sin, cos, hypot } from '../exact.js';
const { ceil, abs, max, min, PI } = Math;
// all Proposed. most: squads of one side in one house. bullet, blast: how much of a hit gets through the walls. up: how
// high they fire from. door, window: seconds to get in. fall: seconds until the next man falls in a fight inside.
// edge: how much better a man fights who was there first. rope: seconds for a squad to slide down. hover: metres
export const HOUSE = {
  most: 2,
  bullet: 0.3,
  blast: 0.5,
  up: 3.4,
  door: 1,
  window: 2,
  fall: 1.3,
  edge: 1.25,
  rope: 4,
  hover: 14,
};
export const makeHouses = plots =>
  plots
    .filter(p => p.state !== 'ruined')
    .map((p, i) => ({
      i,
      name: p.name,
      kind: p.kind,
      x: p.x,
      z: p.z,
      turn: p.turn,
      long: p.long,
      wide: p.wide,
      was: -1,
    }));
export const men = u => (u.health > 0 ? ceil((u.health / spec(u).health) * spec(u).men - 1e-6) : 0);
const inside = (m, h) => m.units.filter(u => u.house === h.i + 1 && out(u));
export const holders = inside;
// a place seen from the middle of the house: along its front, and forwards
const at = (h, a, b) => [h.x + a * cos(h.turn) + b * sin(h.turn), h.z - a * sin(h.turn) + b * cos(h.turn)];
// the ways in: the front door, then a window in each other wall
const ways = h => [
  { door: true, p: at(h, 0, h.wide / 2 + 1.6) },
  { p: at(h, 0, -h.wide / 2 - 1.6) },
  { p: at(h, h.long / 2 + 1.6, 0) },
  { p: at(h, -h.long / 2 - 1.6, 0) },
];
// who can go in. A crewman on his own takes vehicles, not houses
export const enters = u =>
  alive(u) && spec(u).move === 'soldier' && !!spec(u).men && !spec(u).takes && !u.in && !u.boarding;
// the house under a place on the ground
export const houseAt = (m, x, z, more = 0) =>
  m.houses.find(h => {
    const c = cos(h.turn),
      s = sin(h.turn),
      dx = x - h.x,
      dz = z - h.z;
    return abs(dx * c - dz * s) < h.long / 2 + more && abs(dx * s + dz * c) < h.wide / 2 + more;
  });
// is there anything for this side to do in it? A side finds out who is inside by going in, or by seeing them
const full = (m, h, side) => {
  const us = inside(m, h),
    own = us.filter(u => u.side === side).length;
  return own >= HOUSE.most || (own > 0 && own === us.length);
};
// the order {kind:'enter', ids, house}. Returns true when it was one of these
export function hearHouse(m, o) {
  if (o.kind !== 'enter') return false;
  const h = m.houses[o.house],
    us = (o.ids || []).map(id => m.byId.get(id)).filter(u => u && u.side === o.side && enters(u));
  if (!h || !us.length) return true;
  if (us.every(u => u.house === h.i + 1)) return true;
  if (full(m, h, o.side)) {
    m.events.push({ kind: 'no', side: o.side, why: 'Your soldiers hold it already' });
    return true;
  }
  for (const u of us) if (u.house !== h.i + 1) give(m, u, { kind: 'enter', house: h.i });
  return true;
}
// a squad gets in, however it came
export function join(m, u, h, way) {
  const us = inside(m, h);
  u.house = h.i + 1;
  u.up = HOUSE.up;
  u.gate = way || null; // where they went in: army.js
  [u.x, u.z] = [h.x, h.z];
  u.speed = 0;
  u.path = u.legs = null;
  u.pinned = false;
  u.order = { kind: 'idle' };
  if (us.some(q => q.side !== u.side)) {
    if (!h.fight) {
      h.fight = { first: 1 - u.side, clock: 0 };
      m.events.push({ kind: 'storm', house: h.i, side: u.side });
    }
  } else if (!us.length) {
    h.was = u.side;
    m.events.push({ kind: 'house', house: h.i, side: u.side });
  }
}
// out again, on the side of the place it is going to
export function leave(m, u, x, z) {
  const h = m.houses[u.house - 1],
    to = ways(h)
      .map(w => ({ p: m.nav.near('soldier', ...w.p, w.p[0], w.p[1], u.side), door: w.door }))
      .sort((a, b) => hypot(a.p[0] - x, a.p[1] - z) - hypot(b.p[0] - x, b.p[1] - z))[0];
  out_(u);
  [u.x, u.z] = to.p;
  u.turn = facing(x - u.x, z - u.z);
}
const out_ = u => {
  u.house = 0;
  u.fray = false;
  u.up = undefined;
};
// a squad on its way in
export function enter(m, u) {
  const o = u.order,
    h = m.houses[o.house];
  if (u.house === h.i + 1) {
    u.order = { kind: 'idle' };
    return;
  }
  if (full(m, h, u.side)) {
    // the others stand by outside
    if (hypot(h.x - u.x, h.z - u.z) < 22) {
      u.order = { kind: 'idle' };
      u.path = null;
      return;
    }
  }
  // the nearest way in that can be walked up to. The door counts as a little nearer
  if (!o.way || m.t - o.since > 4) {
    const w = ways(h)
      .map(w => {
        const p = m.nav.near('soldier', ...w.p, u.x, u.z, u.side);
        return {
          p,
          door: !!w.door,
          d: hypot(p[0] - u.x, p[1] - u.z) + (w.door ? 0 : 6) + hypot(p[0] - w.p[0], p[1] - w.p[1]) * 5,
        };
      })
      .sort((a, b) => a.d - b.d)[0];
    o.way = w.p;
    o.door = w.door;
    o.since = m.t;
  }
  if (hypot(o.way[0] - u.x, o.way[1] - u.z) > 2.6) {
    o.busy = 0;
    seek(m, u, ...o.way);
    return;
  }
  u.path = null;
  u.settle = facing(h.x - u.x, h.z - u.z);
  o.since = m.t;
  o.busy = (o.busy || 0) + DT;
  if (o.busy >= (o.door ? HOUSE.door : HOUSE.window) - 1e-6 && !full(m, h, u.side)) join(m, u, h, o.way);
}
// every step: the fights inside. One man falls at a time, and more of them win more often
export function rooms(m) {
  for (const h of m.houses) {
    if (!h.fight) continue;
    const us = inside(m, h),
      own = [0, 1].map(s => us.filter(u => u.side === s)),
      n = own.map(l => l.reduce((a, u) => a + men(u), 0));
    if (!n[0] || !n[1]) {
      h.fight = null;
      for (const u of us) u.fray = false;
      if (n[0] + n[1]) {
        const side = n[0] ? 0 : 1;
        m.events.push({ kind: 'house', house: h.i, side, won: true, lost: h.was === 1 - side });
        h.was = side;
      }
      continue;
    }
    for (const u of us) {
      u.fray = true;
      u.target = 0;
    }
    h.fight.clock += DT;
    if (h.fight.clock < HOUSE.fall - 1e-6) continue;
    h.fight.clock = 0;
    const force = n.map((k, s) => k * (s === h.fight.first ? HOUSE.edge : 1)),
      s = m.random() * (force[0] + force[1]) < force[0] ? 1 : 0, // the side that loses a man
      u = own[s][0],
      by = own[1 - s][0],
      each = spec(u).health / spec(u).men;
    wreck(m, u, u.health - (men(u) - 1) * each, by.id, true);
    m.events.push({ kind: 'room', house: h.i, id: u.id });
  }
}
// how much of a hit gets through to somebody inside
export const walls = w => (w && (w.kind === 'bullet' || w.kind === 'burst') ? HOUSE.bullet : HOUSE.blast);
// A helicopter told to unload on a house: it hovers over the roof and its squads slide down ropes, one after the other
// (Decided: onto the roof). Returns true while it has to stay there. riders: cabin.js
export function ropes(m, u, riders) {
  const o = u.order,
    h = m.houses[o.house],
    us = riders(m, u);
  if (!us.length || full(m, h, u.side)) {
    if (us.length && !o.down) m.events.push({ kind: 'no', side: u.side, why: 'Your soldiers hold it already' });
    u.order = { kind: 'idle' };
    u.path = null;
    return false;
  }
  const d = hypot(h.x - u.x, h.z - u.z);
  if (d > 3) {
    o.busy = 0;
    if (u.path?.[0][0] !== h.x || u.path[0][1] !== h.z) {
      u.path = [[h.x, h.z]];
      u.at = 0;
    }
    return false;
  }
  u.path = null;
  u.speed = 0;
  u.x += (h.x - u.x) * min(1, 2 * DT);
  u.z += (h.z - u.z) * min(1, 2 * DT);
  if (abs(u.alt - HOUSE.hover) > 0.05) {
    u.alt += max(-8 * DT, min(8 * DT, HOUSE.hover - u.alt));
    return true;
  }
  o.busy = (o.busy || 0) + DT;
  if (o.busy < HOUSE.rope - 1e-6) return true;
  o.busy = 0;
  o.down = true;
  const r = us[us.length - 1];
  u.riders = u.riders.filter(i => i !== r.id);
  r.in = 0;
  r.post = r.reach = r.hands = undefined;
  r.turn = wrap(u.turn + PI);
  join(m, r, h);
  m.events.push({ kind: 'roped', id: r.id, from: u.id });
  return true;
}

// for the computer player: squads that are fighting close to a house go into it, or storm it when they are at least as
// many as the enemies seen inside. last: when each squad last went into one, by its id. All Proposed
const USE = { near: 40, foe: 170, again: 45 };
export function refuge(m, side, army, foes, last) {
  const out = [],
    taken = new Set();
  for (const u of army) {
    if (!enters(u) || spec(u).men < 3 || spec(u).works || spec(u).heals || u.house || u.pinned) continue;
    if (!['idle', 'advance', 'attack'].includes(u.order.kind) || m.t - (last.get(u.id) ?? -99) < USE.again) continue;
    if (!foes.some(f => spec(f).move !== 'air' && hypot(f.x - u.x, f.z - u.z) < USE.foe)) continue;
    const h = m.houses
      .filter(h => !taken.has(h.i) && hypot(h.x - u.x, h.z - u.z) < USE.near && !full(m, h, side))
      .filter(h => foes.reduce((n, f) => n + (f.house === h.i + 1 ? men(f) : 0), 0) <= men(u))
      .sort((a, b) => hypot(a.x - u.x, a.z - u.z) - hypot(b.x - u.x, b.z - u.z) || a.i - b.i)[0];
    if (!h) continue;
    taken.add(h.i);
    last.set(u.id, m.t);
    out.push({ kind: 'enter', ids: [u.id], house: h.i });
  }
  return out;
}
