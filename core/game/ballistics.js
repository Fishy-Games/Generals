// Shots in the air. Every shell, burst and missile is a real thing that flies, drops and lands somewhere. Only numbers,
// no drawing. match.js runs it.
// A gun shot leaves at the weapon's velocity and is pulled down as it goes. A barrel can only be raised so far, so a
// shot reaches the weapon's range and no further: aimed at something beyond that, it hits the ground short of it.
// The pull is worked out for each weapon from its range and velocity. It is far stronger than real gravity, because
// the ranges are shorter than real ones. That way a real velocity still gives a curve you can see
// A missile steers itself to its target and burns out at the end of its range. A rocket doesn't: it flies and drops like
// a shell. A bomb just falls
import { spec, HIT, DT, PIN } from './rules.js';
import { alive, out, men, wreck } from './match.js';
import { part, skin } from './zones.js';
import { through } from './research.js';
import { pinning, suppress } from './pin.js';
import { spill } from './works.js';
import { open, burst } from './buggy.js';
import { lame } from './tracks.js';
import { strike, cover } from './walls.js';
import { sin, cos, hypot } from '../exact.js';
const { min, max, floor, PI } = Math;
const RAISE = { shell: 5, rocket: 5, burst: 4.5, bullet: 4, charge: 20, grenade: 17 }; // the most a barrel is raised, in degrees
const CHASE = 1.35; // a missile fired within its range has this many times the range in it, to follow a target that moves off
const FALL = 9.8;
const CLOSE = 12; // metres from where a shot starts and ends in which a house or a rise in the ground doesn't stop it
// what one hit takes off a target. A spy drone flies too high for guns: missiles reach it, and so do vehicles with a radar
export const harm = (u, w, t) => {
  if (spec(t).spy && w.kind !== 'missile' && !spec(u).radar) return 0;
  if (spec(t).piece) return chip(w);
  // an air defence site destroys a helicopter outright, but takes only so much off a plane
  return skin(t) === 'air' && spec(t).plane && spec(u).planeDamage
    ? spec(u).planeDamage
    : open(w, spec(t)) || w.damage[skin(t)] || 0;
};
// a piece of wall: bullets hardly mark it, but anything that hurts soldiers takes something, so nobody is held up for
// ever. Proposed
const chip = w => (w.kind !== 'bullet' && w.damage.house) || (w.damage.foot ? 2 : 0);
export const guided = w => w.kind === 'missile';
export const pull = w => (w.velocity * w.velocity * sin((2 * (RAISE[w.kind] || 5) * PI) / 180)) / w.range;
// metres from a unit to what it shoots at: the near side of a building. Soldiers in a building, and its gun, also measure
// from its near wall (u.post: the building they are in), so whatever can shoot at them can be shot back at
export const away = (u, t) => {
  const a = u.post || u;
  return max(
    0,
    hypot(t.x - a.x, t.z - a.z) - (spec(t).house ? spec(t).radius : 0) - (spec(a).garrison ? spec(a).radius : 0),
  );
};
const air = u => spec(u).move === 'air',
  tallness = u => spec(u).tall || (spec(u).house ? 7 : air(u) ? 3 : spec(u).move === 'soldier' ? 1.8 : 2.8),
  foot = (m, u) => m.height(u.x, u.z) + (air(u) ? u.alt : 0),
  muzzle = u => u.up ?? spec(u).up ?? (spec(u).house ? 7 : air(u) ? 1 : spec(u).move === 'soldier' ? 1.5 : 2.2);
// how likely a shot is to be aimed well. It falls off over the second half of the range
export const aim = (w, t, d) =>
  spec(t).house
    ? 1
    : (t.speed > 1 ? HIT.moving : HIT.still) * (1 - (1 - HIT.far) * max(0, min(1, (d / w.range) * 2 - 1)));

// puts one shot in the air. some: how much of a full burst it is. wait: seconds a bomb falls
export function launch(m, u, t, i, some, wait) {
  const w = spec(u).weapons[i],
    d = away(u, t),
    short = d > w.range * (u.reach || 1),
    y0 = foot(m, u) + muzzle(u),
    well = m.random() < aim(w, t, d) * (w.shaky && u.speed > w.shaky ? w.shake : 1);
  // where the target will be when the shot gets there
  const time = wait || max(DT / 2, d / w.velocity),
    // a plane keeps its list of taxi pieces in way (planes.js), and rolls some of them tail first
    way = Number.isFinite(t.way) ? t.way : t.turn + (t.way?.[0]?.back ? PI : 0),
    lead = guided(w) || !t.speed ? 0 : t.speed * time;
  let x = t.x + cos(way) * lead,
    z = t.z - sin(way) * lead;
  const far = hypot(x - u.x, z - u.z) || 1,
    nx = (x - u.x) / far,
    nz = (z - u.z) / far;
  if (spec(t).house) {
    x -= nx * min(far, spec(t).radius * 0.7);
    z -= nz * min(far, spec(t).radius * 0.7);
  }
  let y = foot(m, t) + tallness(t) * 0.55;
  if (short) {
    const r = w.range * (0.93 + m.random() * 0.1),
      off = (m.random() - 0.5) * 0.03 * w.range;
    x = u.x + nx * r - nz * off;
    z = u.z + nz * r + nx * off;
    y = guided(w) && air(t) ? y0 + ((y - y0) * r) / d : m.height(x, z);
  } else if (!well) {
    const wide = (spec(t).radius + 1.5 + m.random() * 3) * (m.random() < 0.5 ? -1 : 1),
      deep = m.random() * 8;
    x += -nz * wide + nx * deep;
    z += nx * wide + nz * deep;
    if (!air(t)) y = m.height(x, z);
  }
  const D = hypot(x - u.x, z - u.z),
    T = wait || max(DT / 2, D / w.velocity),
    g = wait ? FALL : guided(w) ? 0 : pull(w),
    full = w.kind === 'bullet' ? min(men(u), u.hands ?? Infinity) / (spec(u).men || 1) : 1;
  const f = {
    id: (m.shots = (m.shots || 0) + 1),
    from: u.id,
    to: t.id,
    side: u.side,
    // the shooter as it was: it may have moved, or died, by the time the shot lands
    by: { side: u.side, type: u.type, x: u.x, z: u.z, alt: u.alt },
    w,
    pins: pinning(u, w),
    load: full * some,
    hurt: well && !short ? harm(u, w, t) * full * some * through(m, t) : 0,
    born: m.t,
    x: u.x,
    y: y0,
    z: u.z,
    g,
    end: [x, y, z],
    time: T,
    short,
    well: well && !short,
  };
  if (guided(w)) {
    f.fuel = w.range * CHASE;
    f.off = [x - t.x, z - t.z];
    f.high = air(t) ? 0 : w.top ? min(40, D * 0.16) : min(7, D * 0.03);
    f.vx = nx * w.velocity;
    f.vy = 0;
    f.vz = nz * w.velocity;
  } else {
    f.vx = (x - u.x) / T;
    f.vz = (z - u.z) / T;
    f.vy = (y - y0) / T + (g * T) / 2;
  }
  m.flying.push(f);
  return f;
}

// steers a missile. Its target may be gone: then it goes on to where that was. Fired from too far away it comes down
// at the end of its range, and one fired at an aircraft blows itself up there
function steer(m, f) {
  const t = m.byId.get(f.to);
  if (t && out(t) && !f.short)
    f.end = [t.x + f.off[0], foot(m, t) + (f.well || air(t) ? tallness(t) * 0.55 : 0), t.z + f.off[1]];
  const dx = f.end[0] - f.x,
    dz = f.end[2] - f.z,
    flat = hypot(dx, dz),
    v = f.w.velocity,
    dy = f.end[1] + (flat > v * DT ? min(f.high, flat * 0.3) : 0) - f.y, // the last bit goes straight in
    d = hypot(flat, dy) || 1;
  f.vx = (dx / d) * v;
  f.vy = (dy / d) * v;
  f.vz = (dz / d) * v;
  f.fuel -= v * DT;
  if (f.fuel <= 0) {
    f.g = 45;
    f.burnt = f.short = true;
  }
  return d;
}
// an airfield covers much open ground. Neither it, for a shot at a hangar or a plane on it, nor a hangar, for a shot
// at a plane based there, takes a shot that is meant for something else
function covers(m, t, id) {
  const v = m.byId.get(id),
    home = v && (v.field || (spec(v).plane && v.home));
  return !!home && (t.id === home || (t.field === home && !v.field));
}
// the first enemy that the piece of flight from a to b goes through. Soldiers don't stop a shell on its way to
// something else, and a missile only goes for its own target
function struck(m, f, a, b) {
  const dx = b[0] - a[0],
    dz = b[2] - a[2],
    l = dx * dx + dz * dz || 1e-9;
  let first = null,
    at = 2;
  for (const t of m.units) {
    if (t.side === f.side || !out(t)) continue;
    const mine = t.id === f.to;
    if (!mine && (guided(f.w) || (spec(t).move === 'soldier' && (['shell', 'rocket'].includes(f.w.kind) || f.w.blast))))
      continue;
    if (mine && !f.well && !f.short) continue; // aimed badly
    if (!mine && covers(m, t, f.to)) continue;
    const T = spec(t),
      r = T.house ? (mine ? T.radius : min(...T.house) / 2) : T.radius * (mine ? 1 : 0.75);
    if (
      t.x < min(a[0], b[0]) - r ||
      t.x > max(a[0], b[0]) + r ||
      t.z < min(a[2], b[2]) - r ||
      t.z > max(a[2], b[2]) + r
    )
      continue;
    const k = max(0, min(1, ((t.x - a[0]) * dx + (t.z - a[2]) * dz) / l));
    if (k >= at || hypot(a[0] + dx * k - t.x, a[2] + dz * k - t.z) > r) continue;
    const y = a[1] + (b[1] - a[1]) * k - foot(m, t),
      loose = mine && f.well ? 3 : 0.3;
    if (y < -loose || y > tallness(t) + loose) continue;
    at = k;
    first = t;
  }
  return [first, at];
}
// how far along the piece from a to b the ground or a house is in the way, or 2. A unit only fires with a clear line to
// its target, so what it aims well gets there
function blocked(m, f, a, b) {
  const d = hypot(b[0] - a[0], b[2] - a[2]),
    n = max(1, floor(d / 6));
  for (let i = 1; i <= n; i++) {
    const k = i / n,
      x = a[0] + (b[0] - a[0]) * k,
      y = a[1] + (b[1] - a[1]) * k,
      z = a[2] + (b[2] - a[2]) * k,
      near = hypot(x - f.end[0], z - f.end[2]) < CLOSE || hypot(x - f.by.x, z - f.by.z) < CLOSE;
    if (y <= (f.well && !f.burnt ? m.height(x, z) - 2 : near ? m.height(x, z) : m.tall(x, z))) return k;
  }
  return 2;
}
export function flight(m) {
  if (!m.flying.length) return;
  const still = [];
  for (const f of m.flying) {
    const a = [f.x, f.y, f.z],
      left = guided(f.w) && !f.burnt ? steer(m, f) : Infinity,
      // the last piece of a bomb or shell is only as long as it takes to land
      dt = left < f.w.velocity * DT ? left / f.w.velocity : DT;
    f.x += f.vx * dt;
    f.y += f.vy * dt - (f.g * dt * dt) / 2;
    f.z += f.vz * dt;
    f.vy -= f.g * dt;
    const b = [f.x, f.y, f.z];
    let [t, at] = struck(m, f, a, b);
    const [piece, k] = m.walls.length ? strike(m, f, a, b, guided(f.w)) : [null, 2];
    if (k < at) [t, at] = [piece, k];
    const wall = blocked(m, f, a, b),
      age = m.t - f.born;
    if (t && at <= wall) land(m, f, a, b, at, t);
    else if (wall <= 1) land(m, f, a, b, wall, null);
    else if (dt < DT || Math.max(Math.abs(f.x), Math.abs(f.z)) > 1100) land(m, f, a, b, 1, null);
    else if (age > 12 || (!guided(f.w) && age > f.time * 1.6 + 1)) continue;
    else still.push(f);
  }
  // a unit that dies can't fire in between, so nothing was added to the list
  m.flying = still;
}
function land(m, f, a, b, k, t) {
  const at = i => a[i] + (b[i] - a[i]) * k,
    e = { kind: 'land', id: f.id, shot: f.w.kind, by: f.from, x: at(0), y: at(1), z: at(2), short: f.short };
  if (t) {
    const z = part(t, f.by, f.w, m.random()),
      // your own wall stops your shot, and is none the worse for it
      mine = spec(t).piece && t.side === f.side,
      hurt = mine ? 0 : harm(f.by, f.w, t) * f.load * (z ? z.times : 1) * through(m, t) * cover(m, t, f.by, f.w);
    e.hit = t.id;
    e.hurt = hurt;
    e.zone = z?.where;
    e.times = z?.times;
    m.events.push(e);
    if (t.riders?.length && spec(t).garrison) spill(m, t, f);
    if (hurt) wreck(m, t, hurt, f.from);
    if (z?.stops && hurt) lame(m, t, f.w);
  } else m.events.push(e);
  // a shot that ends high up, on a helicopter or a roof, is not fire on the soldiers below: the distance counts upwards too
  if (f.pins && e.y - m.height(e.x, e.z) < PIN.near) suppress(m, f.side, e.x, e.z, t);
  burst(m, f, e.x, e.z, t);
}
// what a player should know before firing: is it in range of a weapon that can hurt it?
export function reach(u, t) {
  let far = 0;
  spec(u).weapons.forEach((w, i) => {
    if (!w.arc && harm(u, w, t) && u.left[i] >= 1) far = max(far, w.range);
  });
  return far;
}
export const height = (g, t, time) => (g * t * (time - t)) / 2; // how far above a straight line a shot is after t seconds
