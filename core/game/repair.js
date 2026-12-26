// Repair bays: damaged vehicles line up in front, drive in one at a time, get mended for money and leave at the back.
// Only numbers, no drawing. match.js runs it.
import { spec, MEND, REARM, DT } from './rules.js';
import { alive, give, facing } from './match.js';
import { at, done, seek, clear } from './base.js';
import { full, least } from './ammo.js';
import { freed } from './tracks.js';
import { sin, cos, hypot } from '../exact.js';
const { min } = Math;
const FRONT = 12.5,
  GAP = 11,
  BACK = 7; // metres from the walls to the middle of the first vehicle waiting, between two waiting, and past the back before it turns away
export const worn = u => spec(u).move === 'vehicle' && u.health < spec(u).health - 0.5;
const needs = u => worn(u) || (spec(u).move === 'vehicle' && !full(u));
const bays = (m, side) => m.units.filter(h => h.type === 'repair' && h.side === side && alive(h) && done(h));
const lane = h => spec(h).lane[h.side];
// who is on the way or waiting. Whoever reached the front first goes first
const line = (m, h) =>
  m.units
    .filter(u => alive(u) && u.order.kind === 'mend' && u.order.bay === h.id && !u.bay && !u.lamed)
    .sort((a, b) => (a.order.here ?? 1e9) - (b.order.here ?? 1e9) || a.order.since - b.order.since || a.id - b.id);
export const guest = (m, h) => {
  const u = m.byId.get(h.guest);
  return u && alive(u) && u.bay === h.id ? u : null;
};
// about how many seconds until the vehicle in the bay is ready. Only for drawing: the mechanics walk away in time
export function ready(m, h) {
  const u = guest(m, h);
  return !u || u.leaving || u.legs?.length || !(h.open > 0) ? 0 : work(m, h, u);
}
// the same while the vehicle is still driving in
export function soon(m, h) {
  const u = guest(m, h);
  return u && !u.leaving && !u.legs?.out ? work(m, h, u) : 0;
}
function work(m, h, u) {
  const slow = m.sides[h.side].low ? 2 : 1;
  return Math.max((1 - u.health / spec(u).health) * MEND.full * slow, (1 - least(u)) * REARM.vehicle);
}
// the order: {kind:'mend', ids, target}. Without a target each vehicle picks the bay it reaches soonest. Returns true when it was this one
export function hearMend(m, o) {
  if (o.kind !== 'mend') return false;
  const no = why => {
      m.events.push({ kind: 'no', side: o.side, why });
      return true;
    },
    us = (o.ids || [])
      .map(i => m.byId.get(i))
      .filter(u => u && u.side === o.side && alive(u) && spec(u).move === 'vehicle'),
    all = bays(m, o.side);
  if (!us.length) return true;
  if (!all.length) return no('Build a repair bay first');
  const hurt = us.filter(needs);
  if (!hurt.length) return no('Nothing to repair');
  for (const u of hurt) {
    const h =
      all.find(h => h.id === o.target) ||
      all
        .map(h => [hypot(h.x - u.x, h.z - u.z) + (line(m, h).length + (guest(m, h) ? 1 : 0)) * 150, h])
        .sort((a, b) => a[0] - b[0] || a[1].id - b[1].id)[0][1];
    if ((u.order.kind === 'mend' && u.order.bay === h.id) || (u.bay === h.id && !u.legs?.out)) continue;
    give(m, u, { kind: 'mend', bay: h.id, since: m.t });
  }
  if (hurt.every(u => u.lamed && !u.bay)) return no('The track is broken. Send engineers to repair it');
  return true;
}
// out at the back. A vehicle that was still on its way in backs out at the front
function leave(m, u, h) {
  const [l] = spec(h).house,
    [, b] = lane(h),
    front = (u.x - h.x) * cos(h.turn) - (u.z - h.z) * sin(h.turn) > l / 2 - 3;
  u.legs = [front ? [...at(h, l / 2 + FRONT, b), true] : at(h, -l / 2 - BACK, b)];
  u.legs.out = true;
  u.path = null;
  m.waiting = m.waiting.filter(w => w !== u.id);
  if (u.order.kind === 'mend') {
    const n = (h.sent = (h.sent || 0) + 1),
      p = h.rally || at(h, -l / 2 - 22, b + ((n % 4) - 1.5) * 8),
      [x, z] = m.nav.near('vehicle', ...p);
    u.order = { kind: 'move', x, z };
  }
}
export function mend(m, u) {
  const o = u.order;
  if (u.bay) {
    const h = m.byId.get(u.bay),
      S = m.sides[u.side],
      T = spec(u);
    // the bay came down on it: half of what it had left is gone
    if (!alive(h) && !h.sold && !u.struck) {
      u.struck = true;
      u.health *= 0.5;
      u.hurt = m.t;
    }
    if (u.legs?.out) return;
    if (u.leaving) {
      u.bay = 0;
      u.leaving = u.struck = false;
      if (h.guest === u.id) h.guest = 0;
      if (Number.isFinite(o.x) && !m.waiting.includes(u.id)) {
        u.path = null;
        m.waiting.push(u.id);
      }
      return;
    }
    if (!alive(h) || o.kind !== 'mend' || o.bay !== h.id) {
      u.leaving = true;
      leave(m, u, h);
      return;
    }
    if (u.legs?.length) return;
    h.open = 1;
    u.legs = null;
    if (u.lamed) freed(m, u); // the bay has a spare track on the wall
    if (worn(u)) {
      const part = min((DT / MEND.full) * (S.low ? 0.5 : 1), 1 - u.health / T.health),
        cost = T.cost * MEND.share * part;
      if (S.money < cost) {
        m.events.push({ kind: 'no', side: u.side, why: 'Not enough supplies to go on repairing' });
        u.leaving = true;
        leave(m, u, h);
        return;
      }
      S.money -= cost;
      u.health = min(T.health, u.health + T.health * part);
      return;
    }
    u.health = T.health;
    if (!full(u)) return;
    m.events.push({ kind: 'mended', id: u.id });
    u.leaving = true;
    leave(m, u, h);
    return;
  }
  if (o.kind !== 'mend' || u.legs?.length || u.lamed) return; // a stuck one waits for engineers first
  const h = m.byId.get(o.bay);
  if (!h || !alive(h) || !done(h) || !needs(u)) {
    give(m, u, { kind: 'idle' });
    return;
  }
  const [l] = spec(h).house,
    [a, b] = lane(h),
    q = line(m, h),
    k = q.indexOf(u),
    go = k === 0 && !guest(m, h),
    [x, z] = at(h, l / 2 + FRONT + k * GAP, b),
    d = hypot(x - u.x, z - u.z);
  if (d < 45) o.here ??= m.t;
  if (go) {
    if (d > 14 || !clear(m, u, x, z)) {
      seek(m, u, ...m.nav.near('vehicle', x, z));
      return;
    }
    u.path = null;
    u.bay = h.id;
    h.guest = u.id;
    u.legs = [[x, z], at(h, a, b)];
    return;
  }
  if (d > 6) {
    seek(m, u, ...m.nav.near('vehicle', x, z));
    return;
  }
  u.path = null;
  u.settle = facing(h.x - u.x, h.z - u.z);
}
