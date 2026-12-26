// What a unit does by itself when it has no order. Each unit of a person has a stance:
//   chase  goes after every enemy it sees, and stays where the fight ends
//   guard  goes after an enemy that comes near, then back to its place. The usual one
//   hold   fires at what comes in range, and never leaves its place
//   quiet  doesn't fire at all, until it is told to attack something
// Medics and engineers with nothing to do go to whoever near them needs help, and back. The computer player moves its own
// units, so none of this is for them. Only numbers, no drawing. match.js runs it.
import { hypot } from '../exact.js';
import { spec } from './rules.js';
import { alive, out, best, visible } from './match.js';
import { holds } from './sniper.js';
import { worn } from './repair.js';
import { curable } from './heal.js';
const { max } = Math;
export const STANCES = { chase: 'Aggressive', guard: 'Defensive', hold: 'Hold ground', quiet: 'Hold fire' };
// all of these are proposed. In metres, except CALM and FUNDS
export const NEAR = 60, // a defensive unit goes this much further than its weapons reach, measured from its place
  CHASE = 450, // how far off an aggressive one still goes after an enemy
  HELP = 60; // how far a medic or an engineer goes to help
const CALM = 3, // seconds without an enemy before it goes back
  FUNDS = 100; // supplies an engineer leaves alone
// these would give themselves away, or leave what they protect: they stay, unless they are told otherwise
const STAYS = ['air', 'sniper', 'scout', 'mg', 'crewman', 'pilot'];

export const stanceOf = u => u.stance || (STAYS.includes(u.type) ? 'hold' : 'guard');
export const stands = u => {
  const T = spec(u);
  return !!T.move && !T.plane && !T.spy && !T.heals && T.weapons.length > 0;
};
// the order: {kind: 'stance', ids, stance}. It changes nothing else a unit is doing
export function hearStance(m, o) {
  if (o.kind !== 'stance') return false;
  if (!Object.hasOwn(STANCES, o.stance)) return true;
  for (const id of o.ids || []) {
    const u = m.byId.get(id);
    if (!u || u.side !== o.side || !alive(u) || !stands(u)) continue;
    u.stance = o.stance;
    if (u.order.home) home(m, u, true);
  }
  return true;
}

const drop = (m, u) => {
  u.path = null;
  u.order.x = u.order.z = undefined;
  if (m.waiting.includes(u.id)) m.waiting = m.waiting.filter(w => w !== u.id);
};
const go = (m, u, x, z) => {
  const o = u.order;
  if (m.waiting.includes(u.id) || m.t - (o.went ?? -9) < 1.5) return;
  if (u.path && hypot(o.x - x, o.z - z) < 10) return;
  o.home ??= [u.x, u.z, u.turn];
  o.went = m.t;
  [o.x, o.z] = spec(u).move === 'air' ? [x, z] : m.nav.near(spec(u).move, x, z, u.x, u.z, u.side);
  m.waiting.push(u.id);
};
// back to where it stood, looking the way it did. here: this is its place now
function home(m, u, here) {
  const o = u.order;
  if (!o.home) return;
  const [x, z, turn] = o.home;
  if (here || hypot(x - u.x, z - u.z) < 4 || (o.back = (o.back || 0) + 1) > 40) {
    if (!here) u.settle = turn;
    o.home = undefined;
    o.back = 0;
    drop(m, u);
  } else go(m, u, x, z);
}

// the nearest enemy that it can hurt and may go after
function foe(m, u, how) {
  const [x, z] = how === 'chase' ? [u.x, u.z] : u.order.home || [u.x, u.z];
  let top = null,
    least = Infinity;
  for (const t of m.units) {
    if (t.side === u.side || !out(t) || spec(t).house || spec(t).plane || spec(t).spy) continue;
    const d = hypot(t.x - x, t.z - z);
    if (d >= least || d > max(CHASE, 700) || !visible(m, t, u.side) || holds(u, t)) continue;
    const w = best(u, t);
    if (!w || d > (how === 'chase' ? CHASE : w.range + NEAR)) continue;
    least = d;
    top = t;
  }
  return top;
}
// the nearest squad that a medic can do something for, or vehicle that an engineer can
function patient(m, u) {
  const [x, z] = u.order.home || [u.x, u.z],
    T = spec(u),
    helped = t =>
      m.units.some(
        q =>
          q !== u &&
          q.side === u.side &&
          alive(q) &&
          (q.order.helps === t.id || (q.order.kind === 'work' && q.order.target === t.id)),
      );
  let top = null,
    least = HELP;
  for (const t of m.units) {
    if (t === u || t.side !== u.side || !out(t) || t.boarding) continue;
    const d = hypot(t.x - x, t.z - z);
    if (d >= least) continue;
    const due = T.heals
      ? spec(t).men && curable(m, t, T.heals)
      : spec(t).move === 'vehicle' && (worn(t) || t.lamed) && !t.bay && !t.target && t.speed < 0.2;
    if (!due || helped(t)) continue;
    least = d;
    top = t;
  }
  return top;
}

// every few steps, for a unit without an order. work: how an engineer starts to repair
export function idle(m, u, work) {
  const o = u.order;
  if (o.kind !== 'idle' || !m.sides[u.side].person || (m.tick + u.id) % 10) return;
  if (u.todo.length || u.pinned || u.lamed || u.bay || u.legs?.length || u.breach || !spec(u).move) return;
  const T = spec(u);
  if (T.heals) {
    const p = !u.healing && patient(m, u);
    if (u.healing) drop(m, u);
    else if (p) {
      o.helps = p.id;
      if (hypot(p.x - u.x, p.z - u.z) > T.heals.reach * 0.6) go(m, u, p.x, p.z);
      else drop(m, u);
    } else {
      o.helps = 0;
      home(m, u);
    }
    return;
  }
  if (u.type === 'engineer') {
    const v = m.sides[u.side].money > FUNDS && patient(m, u);
    if (v) work(v);
    return;
  }
  if (!stands(u)) return;
  const how = stanceOf(u);
  if (how === 'hold' || how === 'quiet') return;
  // it has something to fire at: it stops where it is
  if (u.target) {
    o.calm = m.t;
    if (u.path) drop(m, u);
    return;
  }
  const t = foe(m, u, how);
  if (t) {
    o.calm = m.t;
    o.back = 0;
    go(m, u, t.x, t.z);
  } else if (o.home && m.t - (o.calm ?? -9) > CALM) home(m, u, how === 'chase');
}
