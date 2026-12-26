// Field works: buildings that soldiers go into and fight from. The bunker's squad shoots out of its slits, the machine
// gun nest's gun needs a gunner, and the watch tower sees further. Getting in and out is cabin.js. Only numbers, no
// drawing. match.js runs it
import { spec, DT, MOST } from './rules.js';
import { alive, out, mapped, shows, wrap, facing, fire, choose, sightline, wreck, men, sees, spawn } from './match.js';
import { at, count } from './base.js';
import { doors, riders } from './cabin.js';
import { supply } from './ammo.js';
import { harm, away } from './ballistics.js';
import { through } from './research.js';
import { sin, cos } from '../exact.js';
const { PI, abs, min, max, sign } = Math;
const SLIT = { long: 4.3, wide: 3.8 }; // metres from the middle of a bunker to the outside of its slits

// where a unit inside stands. a: the bearing of what it shoots at, from the way the building faces
function place(v, a) {
  if (abs(a) < PI / 4) return at(v, SLIT.long, spec(v).stand[v.side][1]); // out of the door
  if (abs(a) > (3 * PI) / 4) return at(v, -SLIT.long, a > 0 ? -0.8 : 0.8); // the two slits at the back
  return at(v, cos(a) > 0 ? 0.8 : -1.2, -sign(a) * SLIT.wide); // and two on each side
}
// the soldiers inside, ready to look and shoot, or nothing
export function crew(m, v) {
  const r = riders(m, v)[0],
    T = spec(v);
  if (!r) return null;
  r.post = v;
  r.up = T.up;
  r.reach = T.further;
  r.hands = T.hands;
  return r;
}
// a building that comes with soldiers is finished: they are inside from the start. A side that is full gets it empty
export function staff(m, v) {
  if (count(m, v.side) >= MOST) {
    m.events.push({ kind: 'no', side: v.side, why: `You have ${MOST} units, so it came without its team` });
    return;
  }
  const u = spawn(m, { side: v.side, type: spec(v).crew, x: v.x, z: v.z, turn: v.turn });
  u.in = v.id;
  u.order = { kind: 'ride' };
  v.riders = [u.id];
  m.events.push({ kind: 'aboard', id: u.id, in: v.id });
}
// whether side sees a unit, to draw it
// soldiers at a post in a building are drawn with the building, and those on a helicopter's benches with the helicopter
export const drawn = (m, u, side) => {
  const v = u.in && m.byId.get(u.in);
  return shows(m, (u.in && u.post) || (v && spec(v).bench && v) || u, side);
};
// a tower calls out when an enemy comes into its sight, then is quiet for 20 seconds
function warn(m, v) {
  const u = crew(m, v) || v,
    far = spec(u).sight * (u.reach || 1) * (m.sides[v.side].low ? 0.5 : 1),
    near = m.units.filter(
      t => t.side !== v.side && out(t) && !spec(t).house && away(v, t) < far && mapped(m, t, v.side),
    ),
    fresh = near.find(t => !v.near?.has(t.id));
  v.near = new Set(near.map(t => t.id));
  m.warned ||= [-99, -99];
  if (!fresh || m.t - m.warned[v.side] < 20) return;
  m.warned[v.side] = m.t;
  m.events.push({ kind: 'warn', side: v.side, x: fresh.x, z: fresh.z });
}
// turns the gun of a building. True when it points close enough to fire
function swing(v, way) {
  const off = wrap(way - v.aim),
    most = spec(v).turret * DT;
  v.aim = abs(off) <= most ? way : wrap(v.aim + sign(off) * most);
  return abs(wrap(way - v.aim)) <= 0.09;
}
// the weapons on the roof of a tower. The squad inside works them: no gun here fires by itself (Decided). Without
// power they fire half as fast
function mount(m, v) {
  const slow = m.sides[v.side].low ? 0.5 : 1;
  for (let i = 0; i < v.cool.length; i++) v.cool[i] = max(0, v.cool[i] - DT * slow);
  if ((m.tick + v.id) % 4 === 0) choose(m, v);
  const t = m.byId.get(v.target);
  if (!t || !alive(t) || !swing(v, facing(t.x - v.x, t.z - v.z))) return;
  let line = null;
  spec(v).weapons.forEach((w, i) => {
    if (v.cool[i] > 0 || !harm(v, w, t) || away(v, t) > w.range) return;
    line ??= sightline(m, v, t);
    if (!line) return;
    fire(m, v, t, i);
    sees(m, v, t.side); // whoever is shot at finds the building
  });
}
// every step, for a building that soldiers go into
export function garrison(m, v) {
  doors(m, v);
  if (spec(v).warns && m.tick % 5 === 0) warn(m, v);
  const T = spec(v),
    r = crew(m, v),
    u = T.gun ? v : r; // who fires: the gun of the building, or the soldiers
  if (u) for (let i = 0; i < u.cool.length; i++) u.cool[i] = max(0, u.cool[i] - DT);
  if (!r) return;
  if (v.tier) mount(m, v);
  supply(m, r); // a barracks or a truck beside the building fills them up as it would outside
  if (T.gun) {
    // a gunner who is hit is replaced by the next man, 2 seconds later
    if (men(r) < v.hand) v.cool[0] = max(v.cool[0], 2);
    v.hand = men(r);
  }
  const bearing = t => wrap(facing(t.x - v.x, t.z - v.z) - v.turn),
    may = (t, w) =>
      abs(bearing(t)) >= T.arc[0] &&
      abs(bearing(t)) <= T.arc[1] &&
      !(T.noMissile && ['missile', 'rocket'].includes(w.kind)) &&
      // a gun on a mount only tips so far
      !(T.tip && spec(t).move === 'air' && t.alt > away(r, t) * T.tip);
  if ((m.tick + v.id) % 4 === 0) choose(m, u, may);
  const t = m.byId.get(u.target);
  if (!t || !alive(t)) {
    if (T.gun) v.aim = v.turn;
    return;
  }
  const way = facing(t.x - v.x, t.z - v.z);
  if (T.gun) {
    if (!swing(v, way)) return;
  } else {
    r.turn = way;
    if (T.slits) [r.x, r.z] = place(v, bearing(t));
  }
  let line = null;
  spec(u).weapons.forEach((w, i) => {
    if (u.cool[i] > 0 || !harm(u, w, t) || !may(t, w) || away(r, t) > w.range * (u.reach || 1)) return;
    line ??= sightline(m, r, t);
    if (!line) return;
    fire(m, u, t, i);
    sees(m, v, t.side); // whoever is shot at finds the building
  });
}
// a hit on a building with soldiers inside reaches them too, as far as its walls let it through
export function spill(m, v, f) {
  const r = riders(m, v)[0],
    T = spec(v);
  if (!r) return;
  const small = f.w.kind === 'bullet' || f.w.kind === 'burst',
    behind = T.bareBack && abs(wrap(facing(f.by.x - v.x, f.by.z - v.z) - v.turn)) > (3 * PI) / 4,
    share = small ? (behind ? 1 : T.cover) : T.blast;
  wreck(m, r, (f.w.damage.foot || 0) * f.load * share * through(m, r), f.from, true);
}
// puts a soldier from inside on the ground where squads line up
function outside(m, v, r) {
  r.in = 0;
  r.post = r.up = r.reach = r.hands = undefined;
  r.order = { kind: 'idle' };
  r.path = null;
  [r.x, r.z] = m.nav.near('soldier', ...at(v, ...spec(v).stand[v.side]), v.x, v.z);
}
// the building is going. Everyone inside and at the door is let out
export function empty(m, v) {
  for (const r of riders(m, v)) outside(m, v, r);
  const p = v.passing && m.byId.get(v.passing);
  if (p) {
    p.boarding = null;
    p.order = { kind: 'idle' };
  }
  v.riders = [];
  v.passing = 0;
}
// the building is lost. A bunker gives each man an even chance of getting out, with half his health. The gunner of a
// nest and the men up a tower are lost. The rest of their squad stood clear
export function fallen(m, v) {
  const T = spec(v),
    inside = riders(m, v);
  empty(m, v);
  for (const r of inside) {
    const n = men(r);
    let kept = T.hands ? max(0, n - T.hands) : 0;
    if (!T.hands) for (let i = 0; i < n; i++) kept += m.random() < 0.5;
    r.hurt = m.t;
    if (!kept) wreck(m, r, r.health, v.by, true);
    else r.health *= (min(kept, n) / n) * (T.hands ? 1 : 0.5);
  }
  if (!T.rubble) m.nav.open(v.id); // nothing is left that blocks the way
}
