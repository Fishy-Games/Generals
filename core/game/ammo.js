// Ammunition: what every unit has left, where it gets more, and helicopters landing to rearm. Only numbers, no drawing. match.js runs it.
// left: all that is on board. clip: how much of that is ready to fire. One number for each weapon, for each man in a squad
import { spec, REARM, AID, DT } from './rules.js';
import { alive, give, wrap } from './match.js';
import { at, edge, done } from './base.js';
import { total, loads } from './kit.js';
import { on, quiet, HELISPOT } from './planes.js';
import { gives, ready as stocked, beside, charge } from './aid.js';
import { sin, cos, hypot } from '../exact.js';
const { floor, min, max, sign, abs } = Math;
const REACH = 20; // metres from a supply point or a building within which a unit gets ammunition
export const CLIMB = 7; // metres a second, up and down
const WAIT = 36; // how far from the pad helicopters hover
const air = u => spec(u).move === 'air',
  ready = (w, left) => min(loads(w), floor(left));
export function stock(u) {
  const W = spec(u).weapons;
  u.left = W.map(w => total(u, w));
  u.clip = W.map(w => ready(w, total(u, w)));
  u.arms = W.map(w => w.name);
}
// the numbers were changed in the middle of a battle. Whoever was full stays full
export function restock(u, was) {
  const W = spec(u).weapons,
    at = W.map(w => u.arms.indexOf(w.name)),
    left = W.map((w, i) => {
      const k = at[i];
      return k < 0 || u.left[k] >= total(u, was[k] || {}) ? total(u, w) : min(total(u, w), u.left[k]);
    });
  u.clip = W.map((w, i) => (at[i] < 0 ? ready(w, left[i]) : min(ready(w, left[i]), max(u.clip[at[i]], 0))));
  u.cool = W.map((w, i) => (at[i] < 0 ? 0 : min(u.cool[at[i]], max(w.reload, w.change || 0))));
  u.left = left;
  u.arms = W.map(w => w.name);
}
// one more weapon than before. The others stay as they are
export function fit(u) {
  const W = spec(u).weapons;
  for (let i = u.left.length; i < W.length; i++) {
    u.left[i] = total(u, W[i]);
    u.clip[i] = ready(W[i], u.left[i]);
    u.cool[i] = 0;
    u.arms[i] = W[i].name;
  }
}
export const has = (u, i) => u.left[i] >= 1;
export const full = u => spec(u).weapons.every((w, i) => u.left[i] >= total(u, w));
export const spent = u => u.left.length > 0 && !u.left.some(n => n >= 1);
// from 0 to 1, for the weapon that is closest to running out
export const least = u =>
  spec(u).weapons.reduce((n, w, i) => min(n, w.carried && total(u, w) ? u.left[i] / total(u, w) : 1), 1);
// one shot, and a new magazine when that was the last of the old one. Returns how much of a full burst it was
export function use(m, u, i) {
  const w = spec(u).weapons[i],
    want = w.rounds || 1,
    n = min(want, u.clip[i]);
  u.left[i] -= n;
  u.clip[i] -= n;
  if (u.clip[i] < 1 && has(u, i)) {
    u.clip[i] = ready(w, u.left[i]);
    u.cool[i] = max(u.cool[i], w.change || 0);
  }
  if (u.left[i] < 1) m.events.push({ kind: 'out', id: u.id, weapon: i, all: spent(u) });
  return n / want;
}
export const loaded = (u, i) => u.clip[i] >= 1;
// returns how much of a full load went in, from 0 to 1
const fill = (u, time) => {
  const W = spec(u).weapons.filter(w => w.carried && total(u, w)).length;
  let part = 0;
  spec(u).weapons.forEach((w, i) => {
    const all = total(u, w);
    if (u.left[i] >= all) return;
    part += min(DT / time, 1 - u.left[i] / all) / W;
    u.left[i] = min(all, u.left[i] + (all * DT) / time);
    if (all - u.left[i] < 1e-6) u.left[i] = all;
    if (u.clip[i] < 1) u.clip[i] = ready(w, u.left[i]);
  });
  return part;
};
const reloaded = u => {
  u.clip = spec(u).weapons.map((w, i) => ready(w, u.left[i]));
};

// ---------- on the ground. Soldiers: a barracks. Vehicles: any supply point, or a supply centre.
// Both: a supply truck with a load that isn't fetching supplies (aid.js)
const near = (u, h) => (h.type === 'truck' ? beside(h, u) : edge(h, u.x, u.z) < REACH);
function places(m, u) {
  const foot = spec(u).move === 'soldier',
    own = m.units.filter(
      h =>
        h.side === u.side &&
        alive(h) &&
        done(h) &&
        (foot ? h.type === 'barracks' : h.type === 'supply' || h.type === 'repair'),
    );
  return foot ? own : [...own, ...m.sites.filter(s => s.kind === 'cache')];
}
const trucks = (m, u) => m.units.filter(t => t !== u && t.side === u.side && stocked(t));
const from = (u, h) => hypot(h.x - u.x, h.z - u.z);
const place = (m, u) =>
  [...places(m, u), ...trucks(m, u)].sort((a, b) => from(u, a) - from(u, b) || (a.id ?? a.i) - (b.id ?? b.i))[0];
// the order to go and get more. Side by side at the back, clear of the lane and the doors
export function fetch(m, u) {
  const was = u.order.keep || (['patrol', 'circle', 'guard'].includes(u.order.kind) ? u.order : undefined),
    h = place(m, u);
  if (!h) return false;
  const who = spec(u).move,
    wide = { barracks: 19.6, supply: 19.2, repair: 16.8, truck: who === 'soldier' ? 14 : 20 }[h.type] || 15.1,
    [x, z] =
      h.type === 'truck'
        ? [h.x - (wide / 2) * cos(h.turn + u.id), h.z + (wide / 2) * sin(h.turn + u.id)]
        : at(h, ((u.id % 5) - 2) * 8, -(wide / 2 + 7 + (floor(u.id / 5) % 2) * 7));
  const [a, b] = m.nav.near(who, x, z, u.x, u.z, u.side);
  give(m, u, { kind: 'rearm', x: a, z: b, ...(was ? { keep: was } : {}) });
  if (!near(u, h)) m.waiting.push(u.id);
  return true;
}
export function supply(m, u) {
  if (!u.left.length || air(u)) return;
  const o = u.order;
  if ((m.tick + u.id) % 10 === 0) {
    const wants = !full(u) && u.speed < 0.2,
      free = wants && places(m, u).some(h => near(u, h));
    // what a building gives is free. What a truck gives comes out of its load
    u.giver = wants && !free ? trucks(m, u).find(t => gives(m, t, u))?.id || 0 : 0;
    u.fed = free || !!u.giver;
    if (o.kind === 'rearm') {
      if (full(u)) {
        give(m, u, o.keep || { kind: 'idle' });
        m.events.push({ kind: 'full', id: u.id });
      } else if (u.fed || (!u.path && m.t - (u.asked ?? -9) < 4)) u.fed && (u.path = null);
      else if (!u.path && !m.waiting.includes(u.id) && !fetch(m, u)) give(m, u, { kind: 'idle' });
    }
  }
  if (u.fed) {
    if (u.speed >= 0.2 || full(u)) {
      u.fed = false;
      return;
    }
    const t = u.giver && m.byId.get(u.giver);
    if (u.giver && !gives(m, t, u)) {
      u.fed = false;
      return;
    }
    const part = fill(u, spec(u).move === 'soldier' ? REARM.infantry : REARM.vehicle);
    if (t) charge(m, t, spec(u).cost * AID.rearm * part);
    if (full(u)) reloaded(u);
  }
}

// ---------- helicopters. Decided: they hover above the heliport, and land once everything is fired. A heliport has one
// pad, so the others wait in the air
// With no heliport left they use the marked place beside the hangars of an airfield. No plane may take off or land while one does (Decided)
const PAD = h => (h.type === 'airfield' ? on(h, ...HELISPOT) : at(h, ...spec(h).door[h.side]));
export const ports = (m, u) => {
  const of = t => m.units.filter(h => h.side === u.side && h.type === t && alive(h) && done(h)),
    a = of('heliport');
  return a.length ? a : of('airfield');
};
export const padBusy = (m, h, u) => {
  const p = m.byId.get(h.pad);
  return (
    !!p &&
    p !== u &&
    alive(p) &&
    ((p.order.kind === 'rearm' && p.order.port === h.id && p.order.phase !== 'wait') ||
      (p.alt < 10 && hypot(p.x - PAD(h)[0], p.z - PAD(h)[1]) < 12))
  );
};
// the helicopter that is coming down on a heliport or stands there. here: it stands. left: about how many seconds until it takes off again.
// Only for drawing: the ground crew sets out and walks away in time
export function landing(m, h) {
  const u = m.byId.get(h.pad),
    o = u?.order;
  if (!u || !alive(u) || o.kind !== 'rearm' || o.port !== h.id || o.phase === 'wait') return null;
  const [x, z] = PAD(h),
    here = o.phase === 'fill',
    way = o.phase === 'in' ? hypot(x - u.x, z - u.z) / spec(u).speed + 1.5 : 0;
  return { unit: u, here, left: here ? REARM.helicopter - o.t : REARM.helicopter + way + u.alt / CLIMB };
}
export const grounded = u => u.order.kind === 'rearm' && ['down', 'fill'].includes(u.order.phase);
// takes over a helicopter that goes down or up. Returns true while it does
export function pad(m, u) {
  const T = spec(u),
    o = u.order,
    up = () => {
      if (u.alt < T.height) u.alt = min(T.height, u.alt + CLIMB * DT);
      u.speed = u.alt < T.height * 0.6 ? 0 : u.speed;
      return u.alt < T.height * 0.6;
    };
  if (o.kind !== 'rearm') {
    if (up()) return true;
    if ((m.tick + u.id) % 10 === 0 && spent(u) && o.kind !== 'move') {
      const near = ports(m, u).sort(
        (a, b) => line(m, a) - line(m, b) || hypot(a.x - u.x, a.z - u.z) - hypot(b.x - u.x, b.z - u.z) || a.id - b.id,
      );
      if (near.length) {
        give(m, u, {
          kind: 'rearm',
          port: near[0].id,
          phase: 'wait',
          since: m.t,
          ...(['patrol', 'circle', 'guard'].includes(o.kind) ? { keep: o } : {}),
        });
        u.target = 0;
      } else if (o.kind !== 'idle') give(m, u, { kind: 'idle' });
    }
    return false;
  }
  const h = m.byId.get(o.port);
  if (!h || !alive(h)) {
    u.next ||= o.keep;
    u.order = { kind: 'idle' };
    u.path = null;
    after(m, u);
    return false;
  }
  const strip = h.type === 'airfield';
  if (strip && h.visitor === u.id && o.phase === 'wait') h.visitor = 0;
  const [x, z] = PAD(h),
    d = hypot(x - u.x, z - u.z);
  u.target = 0;
  if (o.phase === 'wait') {
    if (
      !padBusy(m, h, u) &&
      (!strip || quiet(m, h)) &&
      !m.units.some(
        q =>
          q !== u &&
          alive(q) &&
          q.order.kind === 'rearm' &&
          q.order.port === h.id &&
          q.order.phase === 'wait' &&
          (q.order.since < o.since || (q.order.since === o.since && q.id < u.id)),
      )
    ) {
      h.pad = u.id;
      if (strip) h.visitor = u.id;
      o.phase = 'in';
      u.path = [[x, z]];
      u.at = 0;
      return false;
    }
    const a = u.id * 2.4,
      p = [h.x + WAIT * cos(a), h.z + WAIT * sin(a)];
    if (!u.path && hypot(p[0] - u.x, p[1] - u.z) > 9) {
      u.path = [p];
      u.at = 0;
    }
    up();
    return false;
  }
  if (o.phase === 'in') {
    up();
    if (d > 5) {
      if (!u.path) {
        u.path = [[x, z]];
        u.at = 0;
      }
      return false;
    }
    o.phase = 'down';
  }
  u.path = null;
  u.speed = max(0, u.speed - T.accel * DT);
  if (o.phase === 'down') {
    const n = min(d, 2 * DT);
    if (d > 0.01) {
      u.x += ((x - u.x) / d) * n;
      u.z += ((z - u.z) / d) * n;
    }
    const t = wrap(h.turn - u.turn);
    u.turn = wrap(u.turn + sign(t) * min(abs(t), T.turn * 0.6 * DT));
    u.alt = max(0, u.alt - CLIMB * DT);
    if (u.alt <= 0 && d < 0.3 && abs(t) < 0.02) {
      o.phase = 'fill';
      o.t = 0;
    }
    return true;
  }
  o.t += DT;
  fill(u, REARM.helicopter);
  if (o.t < REARM.helicopter - 1e-6) return true;
  u.left = T.weapons.map(w => total(u, w));
  reloaded(u);
  m.events.push({ kind: 'full', id: u.id });
  if (strip) h.visitor = 0;
  u.next ||= o.keep;
  u.order = { kind: 'idle' };
  after(m, u, h);
  return true;
}
// what it was told while it stood there, or a place in the air beside the pad
function after(m, u, h) {
  const next = u.next;
  u.next = null;
  if (next) {
    give(m, u, next);
    m.waiting.push(u.id);
  } else if (h) {
    const a = u.id * 2.4;
    give(m, u, { kind: 'move', x: h.x + WAIT * cos(a), z: h.z + WAIT * sin(a), face: h.turn });
    m.waiting.push(u.id);
  }
}
const line = (m, h) => m.units.reduce((n, q) => n + (alive(q) && q.order.kind === 'rearm' && q.order.port === h.id), 0);
