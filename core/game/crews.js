// Crews that outlive their vehicle. One man of a crew with a rank may climb out when it is destroyed. He goes to
// another vehicle or aircraft of his own side and takes it over, and it gets his rank. Only numbers, no drawing.
// match.js runs it.
// Decided: a ranked driver or pilot can survive, run back and take over another unit, which then gets his bonus.
// Proposed: everything else here, and the numbers, which are under crew in data.js
import { spec, MOST, CREW, REARM } from './rules.js';
import { alive, give, spawn } from './match.js';
import { at, edge, done, seek, count } from './base.js';
import { ports, full } from './ammo.js';
import { parked } from './planes.js';
import { scaled } from './veterans.js';
import { hypot } from '../exact.js';
const { min, max } = Math;
const EDGE = 985, // metres from the middle of the map: a plane can be lost further out than anyone can walk
  REACH = 2, // metres between him and the vehicle, on top of both their sizes
  DOOR = 11, // metres from the walls of a heliport, or from the edge of an airfield, where a pilot waits
  STUCK = 5; // seconds he stands as near as he can get before he gives up
const rank = u => u.vet?.rank || 0;
const far = (a, b) => hypot(a.x - b.x, a.z - b.z);

// ---------- getting out
// the chance that one man gets out, for a crew of this rank
export const chance = n => (n < CREW.rank ? 0 : min(1, CREW.chance + (n - CREW.rank) * CREW.more));
// t was just destroyed. He takes the place that it had among the 100 units
export function escape(m, t) {
  const T = spec(t),
    odds = chance(rank(t));
  if (!odds || T.spy || (T.move !== 'vehicle' && T.move !== 'air')) return;
  if (m.random() >= odds || count(m, t.side) >= MOST) return;
  const [x, z] = at(t, -T.radius - 5, 0).map(v => max(-EDGE, min(EDGE, v))),
    // on ground from which he can walk home
    [a, b] = m.nav.near('soldier', x, z, ...m.sides[t.side].home, t.side),
    u = spawn(m, { side: t.side, type: T.move === 'air' ? 'pilot' : 'crewman', x: a, z: b, turn: t.turn });
  u.vet = { ...t.vet };
  u.health = spec(u).health;
  m.events.push({ kind: 'escaped', id: u.id, from: t.id });
}

// ---------- taking over
// may this man take v? Crewmen take vehicles, pilots take aircraft
export const takes = (u, v) =>
  !!v && alive(v) && v.side === u.side && !!spec(u).takes && spec(v).move === spec(u).takes && !spec(v).spy;
// what he would take when the player clicks v. A click on an airfield means the plane there that gains most
export const choice = (m, u, v) =>
  v?.type === 'airfield' && alive(v)
    ? m.units.filter(p => p.home === v.id && takes(u, p)).sort((a, b) => rank(a) - rank(b) || a.id - b.id)[0]
    : takes(u, v)
      ? v
      : undefined;
// aircraft change pilots on the ground: a plane at its own airfield, a helicopter at a heliport, or beside the hangars
// of an airfield when there is none
function port(m, u, v) {
  const h = m.byId.get(spec(v).plane ? v.home : v.order.kind === 'rearm' ? v.order.port : 0);
  if (h && alive(h) && done(h)) return h;
  return spec(v).plane ? null : ports(m, v).sort((a, b) => far(a, u) - far(b, u) || a.id - b.id)[0];
}
export const reachable = (m, u, v) => spec(v).move !== 'air' || !!port(m, u, v);
const no = (m, side, why) => m.events.push({ kind: 'no', side, why });
const NONE = 'Pilots change aircraft at a heliport or an airfield. Build one first';

// the order: {kind: 'crew', ids, target}. One man is enough, so only the nearest goes. Returns true when it was this one
export function hearCrew(m, o) {
  if (o.kind !== 'crew') return false;
  const v = m.byId.get(o.target),
    us = (o.ids || [])
      .map(i => m.byId.get(i))
      .filter(u => u && u.side === o.side && alive(u) && spec(u).takes && !u.in && !u.boarding);
  if (!us.length || !v || v.side !== o.side || !alive(v)) return true;
  const u = us.filter(u => choice(m, u, v)).sort((a, b) => far(a, v) - far(b, v) || a.id - b.id)[0];
  if (!u)
    no(m, o.side, v.type === 'airfield' ? 'No plane there for him' : 'Crewmen take vehicles, pilots take aircraft');
  else {
    const to = choice(m, u, v);
    if (reachable(m, u, to)) give(m, u, { kind: 'crew', target: to.id });
    else no(m, o.side, NONE);
  }
  return true;
}
// he is in. The higher of the two ranks counts, and v is as whole as it was before
function takeOver(m, u, v) {
  const share = v.health / spec(v).health;
  if (rank(u) > rank(v) || (rank(u) === rank(v) && u.vet.xp > (v.vet?.xp || 0))) v.vet = { ...u.vet };
  v.health = scaled(v, share);
  // he is part of the vehicle now: gone from the map, but not lost
  Object.assign(u, { health: 0, sold: true, died: -1e6, speed: 0, path: null, order: { kind: 'dead' }, todo: [] });
  m.events.push({ kind: 'crewed', id: v.id, from: u.id });
}
const stop = (m, u) => give(m, u, { kind: 'idle' });
// every step, for a man with this order
export function board(m, u) {
  const o = u.order,
    v = m.byId.get(o.target);
  if (!takes(u, v)) stop(m, u);
  else if (spec(v).move === 'air') change(m, u, v);
  else {
    const d = far(u, v);
    if (d > spec(v).radius + spec(u).radius + REACH) {
      // as near as he can get, and it stands still: there is no way to it
      const near = !u.path && Number.isFinite(o.x) && hypot(o.x - u.x, o.z - u.z) < 3 && !v.speed && !v.bay;
      o.since = near ? (o.since ?? m.t) : undefined;
      if (near && m.t - o.since > STUCK) {
        no(m, u.side, 'He cannot get to it');
        stop(m, u);
      } else seek(m, u, ...m.nav.near('soldier', v.x, v.z, u.x, u.z, u.side));
      return;
    }
    u.path = null;
    // it has to stand still, outside a repair bay and clear of the door it came out of
    if (v.speed < 1 && !v.bay && !v.legs?.length) takeOver(m, u, v);
  }
}
// a pilot walks to the airfield or heliport, then calls the aircraft down. When the player sends it off again meanwhile,
// he stays where he is
function change(m, u, v) {
  const o = u.order,
    h = port(m, u, v);
  if (!h) {
    no(m, u.side, NONE);
    stop(m, u);
    return;
  }
  if (edge(h, u.x, u.z) > DOOR) {
    seek(m, u, h.x, h.z);
    return;
  }
  u.path = null;
  const down = v.order.kind === 'rearm';
  if (spec(v).plane) {
    if (parked(v)) takeOver(m, u, v);
    else if (!o.called) give(m, v, { kind: 'home' });
    else if (!v.back && v.order.kind !== 'home') stop(m, u);
  } else if (down && v.order.phase === 'fill') {
    takeOver(m, u, v);
    if (full(v)) v.order.t = REARM.helicopter; // it came down for him alone, so it can leave at once
  } else if (!down && o.called) stop(m, u);
  else if (!down) give(m, v, { kind: 'rearm', port: h.id, phase: 'wait', since: m.t });
  o.called = true;
}

// ---------- the computer player: he runs home, and takes something there whose crew has a lower rank. Returns orders
export function errands(m, mine, home) {
  const out = [],
    taken = new Set(mine.filter(u => u.order.kind === 'crew').map(u => u.order.target)),
    near = v => spec(v).move === 'air' || far(v, home) < 250;
  for (const u of mine) {
    if (!spec(u).takes || u.in || u.boarding || u.pinned) continue;
    if (u.order.kind === 'crew') {
      // it left without him
      const v = m.byId.get(u.order.target);
      if (v && !near(v)) out.push({ kind: 'stop', ids: [u.id] });
      continue;
    }
    if (far(u, home) > 90) {
      if (u.order.kind === 'idle') out.push({ kind: 'move', ids: [u.id], x: home.x, z: home.z });
      if (far(u, home) > 200) continue;
    }
    const v = mine
      .filter(
        v =>
          takes(u, v) &&
          spec(v).weapons.length &&
          rank(v) < rank(u) &&
          near(v) &&
          !taken.has(v.id) &&
          reachable(m, u, v),
      )
      .sort(
        (a, b) =>
          rank(a) - rank(b) || (spec(b).cost || 0) - (spec(a).cost || 0) || far(a, u) - far(b, u) || a.id - b.id,
      )[0];
    if (!v) continue;
    taken.add(v.id);
    out.push({ kind: 'crew', ids: [u.id], target: v.id });
  }
  return out;
}
