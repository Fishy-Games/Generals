// Medics and field hospitals. In the field, a unit with `heals` in its numbers heals the soldiers standing near it. In a
// hospital a squad is healed and its lost men are replaced. Only numbers, no drawing. match.js runs it.
import { spec, HOSPITAL, DT } from './rules.js';
import { alive, out, men, give, facing } from './match.js';
import { at, done, seek } from './base.js';
import { stock } from './ammo.js';
import { hypot } from '../exact.js';
const { min, max, floor } = Math;
const FRONT = 4, // metres from the walls to where a squad turns in at the door
  SIDE = 7, // the line waits this far to the side of the middle, so the way out stays clear
  GAP = 8, // metres between two waiting
  REACHED = 9, // metres from the door that are near enough to turn in: a vehicle may be parked in it
  RESERVE = 300; // money the computer keeps when it pays for new men

export const wounded = u => spec(u).men && u.health < spec(u).health - 0.5;
export const patients = (m, h) => m.units.filter(u => alive(u) && u.in === h.id);
const still = u => u.speed < 0.2 && u.order.kind !== 'move';
// men who fell no longer than `back` seconds ago
const saveable = (m, u, back) => u.fell?.filter(t => m.t - t <= back).length || 0;
// how far a medic can heal a squad: the men standing, and those who have only just fallen
const most = (m, u, H) => (min(spec(u).men, men(u) + saveable(m, u, H.back)) * spec(u).health) / spec(u).men;

// whether a medic can do anything for a squad: men who fell too long ago need a hospital
export const curable = (m, u, H) => u.health < most(m, u, H) - 1e-6;

// ---------- in the field. One squad at a time, one man at a time
function tend(m, u) {
  const H = spec(u).heals,
    was = u.healing;
  u.healing = 0;
  if (!still(u) || u.in || u.boarding || u.pinned || u.order.kind === 'attack') return;
  let best = null,
    score = Infinity;
  for (const p of m.units) {
    const T = spec(p);
    if (p.side !== u.side || !T.men || !out(p) || p.boarding || p.tended === m.tick) continue;
    if (hypot(p.x - u.x, p.z - u.z) > H.reach || p.health > most(m, p, H) - 1e-6) continue;
    // a man who has just fallen can't wait. Then the squad it is busy with, then the worst hurt
    const s = (saveable(m, p, H.back) ? 0 : 4) + (p.id === was ? 0 : 2) + p.health / T.health;
    if (s < score) {
      score = s;
      best = p;
    }
  }
  if (!best) return;
  const per = spec(best).health / spec(best).men,
    had = men(best);
  const full = most(m, best, H),
    health = best.health + (per / H.time) * DT;
  best.health = health > full - 1e-6 ? full : health;
  if (men(best) > had) {
    best.fell.pop();
    best.stood = men(best);
  }
  u.healing = best.id;
  best.tended = m.tick;
  best.healed = m.t;
  if (best !== u && !u.target && spec(u).move === 'soldier') u.settle = facing(best.x - u.x, best.z - u.z);
}

// ---------- the hospital
const hospitals = (m, side) => m.units.filter(h => h.type === 'hospital' && h.side === side && alive(h) && done(h));
// who is on the way or waiting outside. Whoever got there first goes first
const line = (m, h) =>
  m.units
    .filter(u => alive(u) && u.order.kind === 'treat' && u.order.bed === h.id && !u.order.going)
    .sort((a, b) => (a.order.here ?? 1e9) - (b.order.here ?? 1e9) || a.order.since - b.order.since || a.id - b.id);
// the orders: {kind:'treat', ids, target} sends squads in, {kind:'discharge', from} sends them out as they are
export function hearHeal(m, o) {
  if (o.kind === 'discharge') {
    const h = m.byId.get(o.from);
    if (h && h.side === o.side && h.type === 'hospital') for (const u of patients(m, h)) leave(m, u, h);
    return true;
  }
  if (o.kind !== 'treat') return false;
  const no = why => {
      m.events.push({ kind: 'no', side: o.side, why });
      return true;
    },
    us = (o.ids || [])
      .map(i => m.byId.get(i))
      .filter(u => u && u.side === o.side && out(u) && spec(u).men && !u.boarding),
    all = hospitals(m, o.side),
    h = all.find(h => h.id === o.target) || all[0];
  if (!us.length) return true;
  if (!h) return no('Build a field hospital first');
  const sick = us.filter(wounded);
  if (!sick.length) return no('Nobody needs treating');
  for (const u of sick) if (u.order.kind !== 'treat') give(m, u, { kind: 'treat', bed: h.id, since: m.t });
  return true;
}
// walks to the hospital, waits its turn outside and goes in through the doors
function visit(m, u) {
  const o = u.order,
    h = m.byId.get(o.bed);
  if (u.legs?.length || u.pinned) return;
  if (!h || !alive(h) || !done(h) || !wounded(u)) {
    give(m, u, { kind: 'idle' });
    return;
  }
  const [a, b] = spec(h).door[h.side];
  if (o.going) {
    u.in = h.id;
    [u.x, u.z] = at(h, a, b);
    u.path = null;
    u.speed = u.target = 0;
    u.fell = [];
    u.fill = 0;
    return;
  }
  const front = spec(h).house[0] / 2 + FRONT,
    going = m.units.filter(p => alive(p) && p.order.bed === h.id && p.order.going).length,
    k = line(m, h).indexOf(u),
    free = HOSPITAL.beds - going,
    [x, z] = k < free ? at(h, front, b) : at(h, front + 3, SIDE + (k - free) * GAP),
    // other buildings can close off the ground there: the nearest open ground this squad can get to
    to = m.nav.near('soldier', x, z, u.x, u.z, u.side),
    d = hypot(to[0] - u.x, to[1] - u.z);
  if (d < 45) o.here ??= m.t;
  if (d > (k < free ? REACHED : 6)) {
    seek(m, u, ...to);
    return;
  }
  u.path = null;
  if (k >= free) return;
  o.going = true;
  u.legs = [at(h, front, b), at(h, a, b)];
  h.open = 3;
}
// out of the doors, with full ammunition, and on to the meeting point
function leave(m, u, h) {
  const [a, b] = spec(h).door[h.side],
    front = spec(h).house[0] / 2,
    n = (h.sent = (h.sent || 0) + 1),
    p = h.rally || at(h, front + 20, b + ((n % 4) - 1.5) * 7),
    [x, z] = m.nav.near('soldier', ...p);
  u.in = 0;
  [u.x, u.z] = at(h, a, b);
  u.turn = u.aim = h.turn;
  u.stood = men(u);
  stock(u);
  u.path = null;
  u.legs = [at(h, front + 5, b)];
  u.legs.out = true;
  u.order = { kind: 'move', x, z };
  m.waiting.push(u.id);
  h.open = 3;
}
// inside: first the men who are there are healed, free. Then each lost man takes a while and costs money when he joins
function treat(m, u, h) {
  const T = spec(u),
    S = m.sides[u.side],
    per = T.health / T.men,
    time = DT * (S.low ? 0.5 : 1),
    n = men(u);
  if (u.health < n * per - 1e-6) {
    u.health = min(n * per, u.health + (T.health / HOSPITAL.full) * time);
    u.healed = m.t;
    return;
  }
  if (u.health < T.health - 0.5) {
    const cost = (T.cost / T.men) * HOSPITAL.share;
    // a squad that can't pay leaves with the men it has, and the bed is free for another
    if (S.money < cost) {
      m.events.push({ kind: 'no', side: u.side, why: 'Not enough supplies to replace lost men' });
      leave(m, u, h);
      return;
    }
    u.healed = m.t;
    u.fill = min(HOSPITAL.man, u.fill + time);
    if (u.fill < HOSPITAL.man - 1e-6) return;
    S.money -= cost;
    u.health = min(T.health, (n + 1) * per);
    u.fill = 0;
    return;
  }
  u.health = T.health;
  m.events.push({ kind: 'treated', id: u.id });
  leave(m, u, h);
}

// ---------- for the computer player
// hurt squads that go to the hospital now: badly hurt ones from further away, others when they are close. A few at a
// time, the worst first. New men only when there is money for them
export function sick(m, mine, army, home, money) {
  if (!mine.some(h => h.type === 'hospital' && done(h))) return [];
  const far = u => hypot(u.x - home.x, u.z - home.z),
    squads = mine.filter(u => spec(u).move === 'soldier' && !spec(u).heals).length,
    room = min(2 * HOSPITAL.beds, max(1, floor(squads / 4))) - mine.filter(u => u.order.kind === 'treat').length,
    worth = u => {
      const T = spec(u);
      return (
        u.health < (men(u) * T.health) / T.men - 0.5 || // the men there are, healed for nothing
        money >= ((T.men - men(u)) * T.cost * HOSPITAL.share) / T.men + RESERVE
      );
    };
  return army
    .filter(
      u =>
        wounded(u) &&
        worth(u) &&
        !u.target &&
        ['idle', 'advance', 'hold', 'guard'].includes(u.order.kind) &&
        (u.health < spec(u).health * 0.5 ? far(u) < 500 : u.health < spec(u).health * 0.85 && far(u) < 250),
    )
    .sort((a, b) => a.health / spec(a).health - b.health / spec(b).health || a.id - b.id)
    .slice(0, max(0, room));
}
// the base is attacked: the squads in the hospital come out, and those waiting outside stop waiting
export function recall(mine) {
  const orders = mine
      .filter(h => h.type === 'hospital' && mine.some(u => u.in === h.id))
      .map(h => ({ kind: 'discharge', from: h.id })),
    waiting = mine.filter(u => u.order.kind === 'treat' && !u.in && !u.order.going);
  if (waiting.length) orders.push({ kind: 'stop', ids: waiting.map(u => u.id) });
  return orders;
}
// a medic team with nothing to do guards the squad that has the fewest medics, so it goes where that squad goes
export function escort(army) {
  const squads = army.filter(u => spec(u).move === 'soldier' && !spec(u).heals),
    medics = army.filter(u => spec(u).heals),
    escorting = q => medics.filter(u => u.order.kind === 'guard' && u.order.of === q.id).length,
    taken = new Map(squads.map(q => [q, escorting(q)])),
    orders = [];
  for (const u of medics) {
    if (u.order.kind !== 'idle' && u.order.kind !== 'hold') continue;
    const near = q => hypot(q.x - u.x, q.z - u.z),
      q = squads.slice().sort((a, b) => taken.get(a) - taken.get(b) || near(a) - near(b) || a.id - b.id)[0];
    if (!q) break;
    taken.set(q, taken.get(q) + 1);
    orders.push({ kind: 'guard', ids: [u.id], target: q.id });
  }
  return orders;
}

// ---------- every step
export function care(m) {
  for (const u of m.units) {
    const T = spec(u);
    if (!T.men || !alive(u)) continue;
    const n = men(u);
    for (let i = u.stood ?? T.men; i > n; i--) (u.fell ||= []).push(m.t);
    u.stood = n;
  }
  for (const u of m.units) {
    if (!alive(u)) continue;
    if (spec(u).heals) tend(m, u);
    if (u.order.kind !== 'treat') continue;
    if (!u.in) visit(m, u);
    else {
      const h = m.byId.get(u.in);
      // a hospital that is gone lets them out as they are. Nothing was paid for men who had not joined yet
      if (alive(h)) treat(m, u, h);
      else leave(m, u, h);
    }
  }
}
