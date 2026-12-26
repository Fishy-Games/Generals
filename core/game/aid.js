// What a supply truck does for the army: it follows a unit at a safe distance, hands out ammunition and mends vehicles.
// All of it comes out of the load it carries, so a truck that helps earns nothing. Only numbers, no drawing. match.js runs it.
// A truck that fetches supplies helps nobody. ammo.js fills the units up, and asks here who gives and what it costs
import { spec, AID, MONEY, DT } from './rules.js';
import { alive, out, give, visible, facing } from './match.js';
import { full } from './ammo.js';
import { worn } from './repair.js';
import { sin, cos, hypot } from '../exact.js';
const { min, max, PI } = Math;
const ROUND = 60, // metres round the unit it follows in which it looks after everyone
  SLACK = 14, // a standing truck stays where it is while its distance is no further off than this
  FIGHT = 20, // so many metres further back while they fight
  GIVE_UP = 8, // seconds it tries to get beside somebody, and then leaves him alone for 30
  NEXT = 150; // when the unit it follows is lost, it goes on with the nearest one within so many metres
const far = (a, b) => hypot(a.x - b.x, a.z - b.z),
  ground = u => ['vehicle', 'soldier'].includes(spec(u).move);
// nothing comes out of a crate in a fight: not while it fires, and not just after a hit
export const calm = (m, u) => m.t - max(u.hurt, u.shot) > AID.quiet;
export const ready = t => t.type === 'truck' && alive(t) && t.load > 0 && t.order.kind !== 'gather' && !t.legs?.length;
export const beside = (t, u) => far(t, u) < AID.reach;
// does this truck hand something to this unit now?
export const gives = (m, t, u) => t !== u && ready(t) && t.speed < 0.2 && beside(t, u) && calm(m, u);
// takes it out of the load. Returns the share of it that the truck could still pay for
export function charge(m, t, cost) {
  t.helped = m.t;
  const part = cost > 0 ? min(1, t.load / cost) : 1;
  t.load -= cost * part;
  if (t.load < 0.01) {
    t.load = 0;
    t.mends = 0;
    m.events.push({ kind: 'spent', id: t.id });
  }
  return part;
}

// ---------- the order. Guard, given to a truck, means follow. Returns the units that aren't trucks: they really guard
export function escort(m, us, o) {
  const trucks = us.filter(u => u.type === 'truck'),
    rest = us.filter(u => u.type !== 'truck'),
    no = why => m.events.push({ kind: 'no', side: o.side, why });
  if (o.kind !== 'guard' || !trucks.length) return us;
  const of = m.byId.get(o.target);
  if (!of || !alive(of) || of.side !== o.side || !ground(of) || of.type === 'truck') {
    if (!rest.length) no('A supply truck can only follow soldiers and vehicles');
    return rest;
  }
  let dry = 0;
  trucks.forEach((u, i) => {
    const follow = { kind: 'follow', of: of.id, post: i };
    if (u.load > 0) give(m, u, follow);
    else {
      // an empty one fetches a load first
      const s = m.sites
        .filter(s => s.kind === 'cache' && s.left > 0)
        .sort((a, b) => far(a, u) - far(b, u) || a.i - b.i)[0];
      if (s) give(m, u, { kind: 'gather', site: s.i, phase: 'go', to: 0, then: follow });
      else dry++;
    }
  });
  if (dry) no('There are no supplies left to fetch');
  return rest;
}

const needs = (m, t, q) =>
  q !== t &&
  q.side === t.side &&
  out(q) &&
  ground(q) &&
  !q.bay &&
  !q.boarding &&
  q.order.kind !== 'mend' &&
  q.speed < 0.2 &&
  (worn(q) || (q.left.length > 0 && !full(q))) &&
  calm(m, q);
const seek = (m, u, x, z) => {
  [x, z] = m.nav.near('vehicle', x, z, u.x, u.z, u.side);
  const o = u.order,
    moved = o.x === undefined ? 99 : hypot(x - o.x, z - o.z);
  if (hypot(x - u.x, z - u.z) < 3) u.path = null;
  else if (moved > 8 || (!u.path && m.t - (u.asked ?? -9) > 1)) {
    o.x = x;
    o.z = z;
    if (!m.waiting.includes(u.id)) m.waiting.push(u.id);
  }
};
// behind them, and closer only when somebody needs it and nobody is fighting
export function follow(m, u) {
  const o = u.order;
  if ((m.tick + u.id) % 5) return;
  let of = m.byId.get(o.of);
  if (of && !alive(of)) {
    of = m.units
      .filter(q => q.side === u.side && out(q) && ground(q) && spec(q).weapons.length && far(q, of) < NEXT)
      .sort((a, b) => far(a, of) - far(b, of) || a.id - b.id)[0];
    if (of) o.of = of.id;
  }
  if (!of) {
    give(m, u, { kind: 'idle' });
    return;
  }
  const h = (of.in && m.byId.get(of.in)) || of; // soldiers who ride: it follows what they ride in
  // the enemy they are fighting
  let foe = null;
  for (const q of m.units) {
    if (foe) break;
    if (q.side !== u.side || !out(q) || !spec(q).move || far(q, h) > ROUND) continue;
    const t = m.byId.get(q.target) || (m.t - q.hurt < AID.quiet && m.byId.get(q.by));
    if (t && alive(t) && visible(m, t, u.side)) foe = t;
  }
  if (!foe && u.load > 0) {
    if (o.skip && m.t > o.skip.until) o.skip = null;
    const list = m.units.filter(q => far(q, h) < ROUND && needs(m, u, q));
    if (list.some(q => beside(u, q))) {
      u.path = null;
      o.to = 0;
      return;
    }
    const q = list.filter(q => q.id !== o.skip?.id).sort((a, b) => far(a, u) - far(b, u) || a.id - b.id)[0];
    if (q) {
      if (o.to !== q.id) {
        o.to = q.id;
        o.since = m.t;
      }
      if (u.speed < 0.2 && !u.path && m.t - o.since > GIVE_UP) o.skip = { id: q.id, until: m.t + 30 };
      const d = far(u, q) || 1,
        r = spec(u).radius + spec(q).radius + 2;
      seek(m, u, q.x + ((u.x - q.x) / d) * r, q.z + ((u.z - q.z) / d) * r);
      return;
    }
  }
  o.to = 0;
  const back = AID.back + (foe ? FIGHT : 0),
    d = far(u, h);
  // they stand still and nothing is wrong: anywhere near them will do
  if (!foe && h.speed < 0.5 && d > back - SLACK && d < back + SLACK) {
    u.path = null;
    return;
  }
  const way =
      (foe ? facing(h.x - foe.x, h.z - foe.z) : h.speed < 0.5 ? facing(u.x - h.x, u.z - h.z) : h.turn + PI) +
      (((o.post + 1) >> 1) * (o.post % 2 ? 1 : -1) * 11) / back,
    clip = v => max(-985, min(985, v));
  seek(m, u, clip(h.x + cos(way) * back), clip(h.z - sin(way) * back));
}

// ---------- every step, for every truck: one damaged vehicle at a time, the worst first
export function aid(m, u) {
  const can = q => needs(m, u, q) && worn(q) && gives(m, u, q);
  if ((m.tick + u.id) % 10 === 0) {
    const now = m.byId.get(u.mends);
    if (!now || !can(now)) {
      u.mends = 0;
      if (ready(u) && u.speed < 0.2) {
        const taken = new Set(m.units.filter(t => t !== u && t.type === 'truck' && alive(t)).map(t => t.mends));
        u.mends =
          m.units
            .filter(q => !taken.has(q.id) && can(q))
            .sort((a, b) => a.health / spec(a).health - b.health / spec(b).health || a.id - b.id)[0]?.id || 0;
      }
    }
  }
  const q = u.mends && m.byId.get(u.mends);
  if (!q) return;
  if (!can(q)) {
    u.mends = 0;
    return;
  }
  const T = spec(q),
    part = min(DT / AID.full, 1 - q.health / T.health);
  q.health = min(T.health, q.health + T.health * part * charge(m, u, T.cost * AID.share * part));
  q.mended = m.t;
  if (worn(q)) return;
  q.health = T.health;
  u.mends = 0;
  m.events.push({ kind: 'mended', id: q.id });
}

// ---------- what it is doing, in words, for the player
export function says(m, u) {
  const o = u.order,
    who = i => {
      const q = m.byId.get(i);
      return q ? spec(q).name[q.side] : '';
    },
    busy = m.t - (u.helped ?? -99) < 1.5;
  if (o.kind === 'gather') return o.then ? 'Getting a load first, then it follows' : 'Fetching supplies';
  if (u.mends) return `Repairing: ${who(u.mends)}`;
  if (busy) return 'Handing out ammunition';
  if (o.kind === 'follow') return `Following: ${who(o.of)}`;
  return u.load > 0 ? 'Helps whoever stands beside it' : 'Waiting';
}
export const loaded = u => min(1, (u.load || 0) / MONEY.truck);
