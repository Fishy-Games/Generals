// Test fights for the tuning panel: the real battle rules on an open field, without drawing anything. Works for units
// that aren't in the battle yet too
import { SPECS, TYPES, HIT } from './rules.js';
import { headOn } from './zones.js';
import { open as openFrame } from './buggy.js';
import { makeMatch, step, order, alive } from './match.js';
// how long one weapon needs to destroy a target, on average, standing still and head on. by: what fires it. New magazines are counted
export const fight = (w, target, by) => {
  if (w.arc && target.move !== 'soldier') return null; // a front gun picks only soldiers
  const damage =
    ((target.plane && by.planeDamage) || openFrame(w, target) || w.damage[target.armour] || 0) * headOn(w, by, target);
  if (!damage) return null;
  const shots = Math.ceil(target.health / damage);
  // several launchers fire one after another and then load together
  const fired = shots / (target.house ? 1 : HIT.still);
  if (w.by > 1)
    return {
      shots,
      seconds: (Math.ceil(fired / w.by) - 1) * w.reload + (shots > 1 ? w.pause || 0 : 0),
      dry: fired > w.by * w.carried, // it has too few on board
    };
  const all = fired - 1,
    clip = w.ready ? Math.ceil(w.ready / (w.rounds || 1)) : Infinity;
  return { shots, seconds: all * w.reload + Math.floor(all / clip) * Math.max(0, (w.change || 0) - w.reload) };
};
const open = {
  room: { vehicle: 2, soldier: 0.6 },
  near: (w, x, z) => [x, z],
  free: () => true,
  pocket: () => false,
  fenced: () => {},
  solid: () => false,
  wall: () => false,
  onRoad: () => false,
  find: (w, a, b, x, z) => [[x, z]],
  stats: () => 1,
  block() {},
  open() {},
};
const move = { infantry: 'soldier', vehicle: 'vehicle', helicopter: 'air', plane: 'air', drone: 'air' };
// a unit from data.js as the battle wants it
export function made(id, n) {
  const T = Object.values(TYPES).find(t => t.ids.includes(id)) || {
    role: id,
    move: move[n.keys] ?? null,
    radius: n.keys === 'infantry' ? 2.6 : n.keys === 'vehicle' ? 3.4 : 9,
    house: n.keys ? null : [20, 18],
  };
  // a weapon that has to be bought counts as bought
  return {
    ...T,
    ...n,
    ids: [id, id],
    weapons: (n.weapons || [])
      .filter(w => w.on !== false && w.kind !== 'flare')
      .map(w => (w.needs ? { ...w, needs: '' } : w)),
  };
}
const chance = seed => {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
// a, b: {id, unit, count}. Both sides see each other from 500 m and advance. Returns who won, how long it took and what
// share of each side is left
export function duel(a, b, seed = 1, most = 240) {
  [a, b].forEach((f, i) => (SPECS[i].test = made(f.id, f.unit)));
  const line = (f, side) =>
    Array.from({ length: f.count }, (_, i) => ({
      side,
      type: 'test',
      x: (side ? 1 : -1) * (250 + Math.floor(i / 6) * 12),
      z: ((i % 6) - (Math.min(6, f.count) - 1) / 2) * 14,
      turn: side ? Math.PI : 0,
    }));
  const m = makeMatch({ forces: [...line(a, 0), ...line(b, 1)], nav: open, height: () => 0, random: chance(seed) });
  m.over = {};
  for (const s of [0, 1])
    order(m, s, { kind: 'advance', ids: m.units.filter(u => u.side === s).map(u => u.id), x: s ? -200 : 200, z: 0 });
  const left = s => m.units.reduce((n, u) => n + (u.side === s ? u.health : 0), 0),
    full = [left(0), left(1)],
    on = s => m.units.some(u => u.side === s && alive(u));
  while (on(0) && on(1) && m.t < most) {
    step(m);
    m.events.length = 0;
  }
  const l = [left(0) / full[0], left(1) / full[1]];
  return { winner: on(0) && on(1) ? -1 : on(0) ? 0 : 1, time: m.t, left: l };
}
// many fights. Every second one with the places swapped, so nobody gains from moving first
export function duels(a, b, n = 20) {
  const r = Array.from({ length: n }, (_, i) => {
      if (i % 2 === 0) return duel(a, b, i * 977 + 5);
      const d = duel(b, a, i * 977 + 5);
      return { winner: d.winner < 0 ? -1 : 1 - d.winner, time: d.time, left: [d.left[1], d.left[0]] };
    }),
    mean = f => r.reduce((s, x) => s + f(x), 0) / n;
  return {
    wins: mean(x => (x.winner === 0 ? 1 : 0)),
    losses: mean(x => (x.winner === 1 ? 1 : 0)),
    time: mean(x => x.time),
    left: [mean(x => x.left[0]), mean(x => x.left[1])],
  };
}
