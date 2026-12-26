// Planes: taking off, flying, fighting, landing and standing in a hangar. Only numbers, no drawing. match.js runs it.
// A plane belongs to one hangar of one airfield: home and slot. phase says what it is doing:
// ready (in its hangar, doors shut), open (doors opening), out (rolling to the start), roll (take-off), climb, air,
// base (going to land), final, brake, back (rolling in), rearm
import { spec, TYPES, REARM, DT } from './rules.js';
import { alive, visible, spotted, wrap, facing, fire, give, sightline, wreck } from './match.js';
import { at, done } from './base.js';
import { skin } from './zones.js';
import { has, spent, stock, full } from './ammo.js';
import { RUNWAY, HALL, FIGHTER, HELI, hangarZ } from '../base-airfield.js';
import { leader, follow } from './formation.js';
import { sin, cos, hypot } from '../exact.js';
const { PI, abs, min, max, sign } = Math;
// how each kind flies. fast: speed when the wheels leave the ground, slow: when they touch it. rise: metres a second
// up. arc: half the bend from the hangar to the runway. taxi: m/s on the ground
const HOW = {
  jet: { fast: 62, slow: 58, rise: 24, arc: 9, taxi: 9, glide: 0.12 },
  giant: { fast: 50, slow: 46, rise: 10, arc: 14, taxi: 6, glide: 0.09 },
};
export const how = u => HOW[spec(u).sign] || HOW.jet;
// asked by its sign, because in a test fight of the tuning panel every unit has the type 'test'
const giant = u => spec(u).sign === 'giant';
export const FOURTH = 4,
  BIG = 5; // the slot that goes when the hall is built, and the slot in the hall
// a place on the airfield's own plan (core/base-airfield.js), on the map. The plan's origin isn't the middle of the ground it covers
export const on = (h, a, b) => {
  const [p, q] = TYPES.airfield.mid;
  return at(h, a - p, b - q);
};
const plan = (h, x, z) => {
  const c = cos(h.turn),
    s = sin(h.turn),
    [p, q] = TYPES.airfield.mid;
  return [(x - h.x) * c - (z - h.z) * s + p, (x - h.x) * s + (z - h.z) * c + q];
};
const middle = slot => (slot === BIG ? HALL.z : hangarZ(slot)),
  stand = slot => (slot === BIG ? HALL.mid : FIGHTER.mid);
// the hangars that stand and can take a plane of this kind. h.ruin: a bit for each one that is down, see hangars.js
export const slots = (h, type) =>
  (type === 'giant'
    ? h.size === 4
      ? [BIG]
      : []
    : h.size === 4
      ? [1, 2, 3]
      : Array.from({ length: (h.size || 0) + 1 }, (_, i) => i + 1)
  ).filter(s => !(((h.ruin || 0) >> s) & 1));
export const based = (m, h) => m.units.filter(u => alive(u) && u.home === h.id);
export const freeSlot = (m, h, type) => {
  const b = based(m, h);
  return slots(h, type).find(s => !b.some(u => u.slot === s)) || 0;
};
export const berths = (m, h, type) => slots(h, type).length - based(m, h).filter(u => u.type === type).length;
const DOWN = ['ready', 'open', 'out', 'brake', 'back', 'rearm'],
  STRIP = ['out', 'roll', 'climb', 'final', 'brake', 'back'];
export const onGround = u => DOWN.includes(u.phase);
const user = (m, h) => {
  const u = m.byId.get(h.strip);
  // one that has stopped on a cratered runway is not using it: a helicopter may come in meanwhile
  return u && alive(u) && u.home === h.id && STRIP.includes(u.phase) && !(h.shut && u.phase === 'out') ? u : null;
};
export const quiet = (m, h) => !user(m, h) && !h.visitor;
// a new plane, in its own hangar
export function berth(m, u, h, slot) {
  const [x, z] = on(h, stand(slot), middle(slot));
  Object.assign(u, {
    home: h.id,
    slot,
    phase: 'ready',
    in: h.id,
    alt: 0,
    x,
    z,
    turn: h.turn,
    aim: h.turn,
    speed: 0,
    fuel: spec(u).fuel,
    path: null,
    order: { kind: 'idle' },
    vy: 0,
    yaw: 0,
  });
}
// a plane that starts in the air, for tests
export function aloft(u) {
  Object.assign(u, {
    phase: 'air',
    alt: spec(u).height,
    speed: spec(u).speed * 0.75,
    fuel: spec(u).fuel,
    home: 0,
    slot: 0,
    vy: 0,
    yaw: 0,
  });
}

// ---------- on the ground: lines of points on the airfield's plan, rolled along at walking pace. back: tail first
const line = (a, b) => {
  const n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 2));
  return Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
};
const bend = (cx, cz, r, from, to) =>
  Array.from({ length: 13 }, (_, i) => {
    const a = from + ((to - from) * i) / 12;
    return [cx + cos(a) * r, cz + sin(a) * r];
  });
const MID = RUNWAY.mid,
  START = RUNWAY.z[1] - 11;
// from the hangar to the runway. way: 1 when it then points to the tower end (+z), -1 to the far end
const leave = (u, way, mid = MID) => {
  const r = how(u).arc,
    z = middle(u.slot);
  return [...line([stand(u.slot), z], [mid - r, z]), ...bend(mid - r, z + way * r, r, (-way * PI) / 2, 0).slice(1)];
};
function wayOut(u) {
  if (u.slot === BIG) {
    const p = leave(u, -1),
      e = p[p.length - 1];
    return [{ pts: p }, { pts: line(e, [MID, RUNWAY.z[1] - 27]), back: true }];
  }
  // up beside the middle line and round in a half circle at the end
  const w = 4.6,
    p = leave(u, 1, MID + w),
    e = p[p.length - 1];
  return [
    {
      pts: [
        ...p,
        ...line(e, [MID + w, START - w]).slice(1),
        ...bend(MID, START - w, w, 0, PI).slice(1),
        ...line([MID - w, START - w], [MID, START - w - 7]).slice(1),
      ],
    },
  ];
}
// ---------- a hangar is lost. The plane inside it is lost with it. One that is out of it looks for another
const APRON = 10, // metres along the plan, in front of every fighter hangar, where a jet turns to one of them
  ADRIFT = 300; // seconds a plane with nowhere to come down stays up, long enough to rebuild a hangar. Proposed
// it stands in its hangar
export const parked = u => ['ready', 'open', 'shut', 'rearm'].includes(u.phase);
const inside = u =>
  parked(u) || (['out', 'back'].includes(u.phase) && u.pa <= (u.slot === BIG ? HALL.front : FIGHTER.x[1]));
export function evict(m, h, slot, by) {
  for (const u of based(m, h).filter(u => u.slot === slot)) {
    if (inside(u)) {
      u.in = 0;
      wreck(m, u, u.health, by);
      continue;
    }
    u.slot = freeSlot(m, h, u.type);
    if (u.phase === 'back') turnIn(u);
  }
}
// it has landed and its own hangar is gone: across the apron to another, or back to the start and off again
function turnIn(u) {
  const here = [u.pa, u.pb];
  if (u.slot) {
    const door = [APRON, middle(u.slot)];
    u.way = [{ pts: line(here, door) }, { pts: line(door, [stand(u.slot), middle(u.slot)]), back: true }];
    return;
  }
  const w = 4.6,
    e = [MID + w, min(u.pb, START - 2 * w)];
  u.phase = 'out';
  u.way = [
    {
      pts: [
        ...line(here, e),
        ...line(e, [MID + w, START - w]).slice(1),
        ...bend(MID, START - w, w, 0, PI).slice(1),
        ...line([MID - w, START - w], [MID, START - w - 7]).slice(1),
      ],
    },
  ];
}
// from where it stopped to its place in the hangar, tail first at the end. way: which way it points
function wayIn(u, a, b, way) {
  const p = leave(u, way),
    e = p[p.length - 1],
    ahead = (e[1] - b) * way > 0;
  return [
    ...(hypot(e[0] - a, e[1] - b) > 0.5 ? [{ pts: line([a, b], e), back: !ahead }] : []),
    { pts: p.slice().reverse(), back: true },
  ];
}
function taxi(m, u, h) {
  const s = u.way[0];
  if (!s) return true;
  const P = s.pts,
    H = how(u);
  s.at ??= 1;
  let left = 0;
  for (let i = s.at; i < P.length; i++)
    left += hypot(P[i][0] - (i === s.at ? u.pa : P[i - 1][0]), P[i][1] - (i === s.at ? u.pb : P[i - 1][1]));
  const want = min(H.taxi * (s.back ? 0.6 : 1), 0.5 + left * 0.5);
  u.speed += max(-6 * DT, min(3 * DT, want - u.speed));
  let go = u.speed * DT;
  while (go > 0 && s.at < P.length) {
    const [x, z] = P[s.at],
      d = hypot(x - u.pa, z - u.pb);
    if (d <= go) {
      u.pa = x;
      u.pb = z;
      go -= d;
      s.at++;
    } else {
      u.pa += ((x - u.pa) / d) * go;
      u.pb += ((z - u.pb) / d) * go;
      go = 0;
    }
  }
  const i = min(P.length - 1, s.at),
    q = P[max(0, i - 1)],
    p = P[i],
    dir = facing(p[0] - q[0], p[1] - q[1]) + (s.back ? PI : 0),
    off = wrap(h.turn + dir - u.turn);
  u.yaw = max(-1, min(1, off / DT));
  u.turn = wrap(u.turn + sign(off) * min(abs(off), 1.3 * DT));
  [u.x, u.z] = on(h, u.pa, u.pb);
  if (s.at >= P.length) {
    u.way.shift();
    u.speed = 0;
  }
  return !u.way.length;
}

// ---------- in the air. A plane never stops: it flies the way it points
const steer = (u, way, speed, up) => {
  const T = spec(u),
    off = wrap(way - u.turn),
    most = T.turn * DT * min(1.3, (T.speed * 0.75) / max(30, u.speed)),
    t = sign(off) * min(abs(off), most);
  u.yaw += (t / DT - u.yaw) * 0.2;
  u.turn = wrap(u.turn + t);
  u.speed += max(-T.accel * DT, min(T.accel * DT, speed - u.speed));
  const v = max(-how(u).rise, min(how(u).rise, (up - u.alt) * 0.6));
  u.vy += (v - u.vy) * 0.12;
  u.alt = max(0, u.alt + u.vy * DT);
  u.x = max(-1400, min(1400, u.x + cos(u.turn) * u.speed * DT));
  u.z = max(-1400, min(1400, u.z - sin(u.turn) * u.speed * DT));
};
const turnRadius = u => ((spec(u).speed * 0.75) / spec(u).turn) * 1.3;
// round a point. way: 1 keeps it on the left, where the AC-130 has its guns, -1 on the right
function round(u, x, z, r, speed, way = 1, up = spec(u).height) {
  r = max(r, turnRadius(u));
  const d = hypot(x - u.x, z - u.z),
    to = facing(x - u.x, z - u.z);
  steer(
    u,
    to - way * (PI / 2 - ((max(-1, min(1, ((d - r) / r) * 1.6)) * PI) / 2) * 0.95),
    speed ?? spec(u).speed * 0.75,
    up,
  );
}
const ARC = {
  jet: { missile: [0, 1.2], burst: [0, 0.16] },
  'ac-130': [
    [PI / 2, 0.75],
    [PI / 2, 0.75],
    [0, PI],
  ],
  'tu-95': [
    [0, PI],
    [PI, 0.9],
  ],
};
const arc = (u, i) => {
  const T = spec(u),
    id = T.ids[u.side],
    w = T.weapons[i];
  return ARC[id]?.[i] || ARC.jet[w.kind] || [0, 0.3];
};
export const coming = (m, t) => m.flying.reduce((n, f) => n + (f.to === t.id ? f.hurt : 0), 0);
function shoot(m, u, t) {
  const T = spec(u);
  T.weapons.forEach((w, i) => {
    if (u.cool[i] > 0) return;
    let q = t;
    // the tail guns look after themselves
    if (arc(u, i)[0] === PI)
      q = m.units
        .filter(
          e =>
            e.side !== u.side &&
            alive(e) &&
            !e.in &&
            w.damage[skin(e)] &&
            spotted(m, e, u.side) &&
            hypot(e.x - u.x, e.z - u.z) < w.range,
        )
        .sort((a, b) => hypot(a.x - u.x, a.z - u.z) - hypot(b.x - u.x, b.z - u.z))[0];
    if (!q || !has(u, i) || !w.damage[skin(q)]) return;
    const d = max(0, hypot(q.x - u.x, q.z - u.z) - (spec(q).house ? spec(q).radius : 0)),
      [a, wide] = arc(u, i);
    if (
      d > w.range ||
      (abs(wrap(facing(q.x - u.x, q.z - u.z) - u.turn - a)) > wide && w.kind !== 'bomb') ||
      ((w.kind === 'missile' || w.kind === 'bomb') && coming(m, q) >= q.health) ||
      !sightline(m, u, q)
    )
      return;
    fire(m, u, q, i, w.kind === 'bomb' ? Math.sqrt(u.alt / 4.9) : 0);
  });
}
// what it goes after by itself: something its main weapons are made for, near where it is meant to be
const main = (u, t) => {
  const a = skin(t);
  return spec(u).weapons.some(
    (w, i) =>
      has(u, i) && (giant(u) ? i === 0 || w.kind !== 'burst' : w.kind === 'missile' || a === 'air') && w.damage[a] > 0,
  );
};
function choose(m, u, x, z, far) {
  const now = m.byId.get(u.target);
  let top = null,
    s = 0;
  for (const t of m.units) {
    if (t.side === u.side || t.in || !alive(t) || !spotted(m, t, u.side) || !main(u, t)) continue;
    const d = hypot(t.x - u.x, t.z - u.z),
      e = hypot(t.x - x, t.z - z);
    if (e > far) continue;
    const n =
      ((t === now ? 1.4 : 1) * (spec(t).weapons?.length ? 1.3 : 1) * (spec(t).house ? (giant(u) ? 1 : 0.3) : 1)) /
      (200 + d);
    if (n > s) {
      s = n;
      top = t;
    }
  }
  u.target = top ? top.id : 0;
  return top;
}
// flies at a target. Jets and bombers go straight over and come round again, the AC-130 circles it
function engage(m, u, t) {
  const T = spec(u),
    d = hypot(t.x - u.x, t.z - u.z),
    to = facing(t.x - u.x, t.z - u.z);
  if (T.ids[u.side] === 'ac-130') {
    round(u, t.x, t.z, 300);
    return;
  }
  const r = turnRadius(u);
  if (u.past > 0) {
    u.past -= DT;
    steer(u, u.turn, T.speed, T.height);
    return;
  }
  const near = giant(u) ? 25 : 90;
  if (d < near || (d < r * 1.6 && abs(wrap(to - u.turn)) > 1.2)) {
    u.past = giant(u) ? (r * 2) / T.speed : (r * 1.5) / T.speed;
    return;
  }
  steer(u, to, giant(u) ? T.speed * 0.8 : skin(t) === 'air' ? T.speed : T.speed * 0.7, T.height);
}
const spotOf = (m, u) => {
  const h = m.byId.get(u.home);
  return u.spot || (u.spot = h ? [h.x, h.z] : [u.x, u.z]);
};
// flies behind the leader of its formation, until it has somebody to shoot at
function escorts(m, u) {
  const q = leader(m, u),
    o = u.order;
  if (!q || !['move', 'advance', 'idle'].includes(o.kind)) return false;
  if ((m.tick + u.id) % 5 === 0) {
    if (o.kind === 'move') u.target = 0;
    else choose(m, u, u.x, u.z, o.kind === 'idle' ? 450 : 650);
  }
  const t = m.byId.get(u.target);
  if (o.kind !== 'move' && t && alive(t)) engage(m, u, t);
  else {
    u.past = 0;
    // the leader has got there: from now on it looks round for itself, as the leader does
    if (q.order.kind === 'idle' && o.kind !== 'idle') {
      u.spot = [o.x, o.z];
      u.order = { kind: 'idle' };
    }
    steer(u, ...follow(u, q), spec(u).height);
  }
  return true;
}
function cruise(m, u) {
  if (escorts(m, u)) return;
  const o = u.order,
    T = spec(u),
    S = T.speed,
    r = turnRadius(u);
  if (o.kind === 'attack') {
    const t = m.byId.get(o.target);
    if (!t || !alive(t) || t.in) {
      u.spot = [u.x, u.z];
      u.order = { kind: 'idle' };
      return;
    }
    u.target = spotted(m, t, u.side) ? t.id : 0;
    engage(m, u, t);
    return;
  }
  const of = o.of && m.byId.get(o.of);
  if (o.of && (!of || !alive(of))) {
    u.spot = [o.cx, o.cz];
    u.order = { kind: 'idle' };
    return;
  }
  if (of) {
    o.cx = of.x;
    o.cz = of.z;
  }
  const watch = ['patrol', 'circle', 'guard'].includes(o.kind),
    c = watch && o.cx !== undefined ? [o.cx, o.cz] : [u.x, u.z];
  if ((m.tick + u.id) % 5 === 0) {
    if (o.kind === 'move') u.target = 0;
    else choose(m, u, ...c, watch && o.cx !== undefined ? max(o.r || 0, 0) + 500 : o.kind === 'idle' ? 450 : 650);
  }
  const t = m.byId.get(u.target);
  if (t && alive(t) && o.kind !== 'move') {
    engage(m, u, t);
    return;
  }
  u.past = 0;
  if (o.kind === 'patrol') {
    const p = o.pts[o.i],
      d = hypot(p[0] - u.x, p[1] - u.z);
    if (d < max(60, r * 0.6)) o.i = (o.i + 1) % o.pts.length;
    steer(u, facing(o.pts[o.i][0] - u.x, o.pts[o.i][1] - u.z), S * 0.85, T.height);
    return;
  }
  if (o.kind === 'circle') {
    round(u, o.cx, o.cz, o.r, S * 0.8);
    return;
  }
  if (o.kind === 'guard') {
    round(u, o.cx, o.cz, r * 1.1);
    return;
  }
  if (o.kind === 'move' || o.kind === 'advance') {
    if (hypot(o.x - u.x, o.z - u.z) < r * 1.15) {
      u.spot = [o.x, o.z];
      u.order = { kind: 'idle' };
    } else steer(u, facing(o.x - u.x, o.z - u.z), u.flight ? S * 0.85 : S, T.height); // the others have to catch up
    return;
  }
  round(u, ...spotOf(m, u), r);
}

// ---------- going home
const field = (m, u) => {
  const h = m.byId.get(u.home);
  return h && alive(h) && done(h) ? h : null;
};
// another hangar for a plane in the air, on an airfield with an open runway first. h: the one it has, if that stands.
// It keeps a hangar on a cratered airfield until there is one somewhere better
function rehome(m, u, h) {
  const fields = m.units
    .filter(f => f.side === u.side && f.type === 'airfield' && alive(f) && done(f))
    .sort((a, b) => !!a.shut - !!b.shut);
  for (const f of fields) {
    if (h && u.slot && f.shut) break;
    const s = freeSlot(m, f, u.type);
    if (!s) continue;
    if (f.id !== u.home) {
      u.turnTo = 0;
      if (u.phase === 'final') u.phase = 'air';
    }
    u.home = f.id;
    u.slot = s;
    return f;
  }
  if (h && u.slot) return h;
  u.home = u.slot = 0;
  return null;
}
// it lands from the end that has more map behind it
const gate = (u, h, way) =>
  on(h, MID, way < 0 ? RUNWAY.z[1] + max(420, turnRadius(u) * 2) : RUNWAY.z[0] - max(420, turnRadius(u) * 2));
const side = (u, h) => {
  const f = w => {
    const [x, z] = gate(u, h, w);
    return max(abs(x), abs(z));
  };
  return f(-1) <= f(1) ? -1 : 1;
};
const heading = (h, way) => h.turn - (way * PI) / 2;
const queue = (m, h) =>
  m.units
    .filter(q => alive(q) && q.home === h.id && q.phase === 'base')
    .sort((a, b) => (a.since ?? 0) - (b.since ?? 0) || a.id - b.id);
export function fly(m, u) {
  const T = spec(u),
    H = how(u);
  for (let i = 0; i < u.cool.length; i++) u.cool[i] = max(0, u.cool[i] - DT);
  const o = u.order;
  let h = field(m, u);
  if (!u.phase) aloft(u);
  if (o.kind === 'home') {
    u.back = true;
    u.order = { kind: 'idle' };
  }
  if (['air', 'climb', 'base', 'final'].includes(u.phase)) {
    u.fuel -= DT;
    if (!h || !u.slot || (h.shut && (u.phase === 'air' || u.phase === 'base'))) h = rehome(m, u, h);
    if ((u.fuel <= 0 || spent(u)) && h) u.back = true;
    // nowhere to come down for too long: it is lost. No plane circles for ever
    u.adrift = !h || h.shut ? (u.adrift || 0) + DT : 0;
    if (u.adrift >= ADRIFT && u.phase !== 'final') {
      wreck(m, u, u.health);
      return;
    }
  }
  const ends = () => {
    if (!['patrol', 'circle', 'guard'].includes(u.order.kind)) u.order = { kind: 'idle' };
    u.target = 0;
    u.past = 0;
  };
  switch (u.phase) {
    case 'ready':
      u.speed = u.vy = 0;
      if (!h) {
        u.health = 0;
        return;
      }
      if (o.kind === 'idle' || o.kind === 'hold' || o.kind === 'rearm') return;
      u.phase = 'open';
      u.in = 0;
      u.spot = null;
      return;
    case 'open':
      if (o.kind === 'idle') {
        u.phase = 'shut';
        return;
      }
      if (h.shut || h.doors[u.slot - 1] < 1 || !quiet(m, h) || queue(m, h).length) return;
      h.strip = u.id;
      u.phase = 'out';
      u.way = wayOut(u);
      u.pa = stand(u.slot);
      u.pb = middle(u.slot);
      return;
    case 'shut':
      if (h.doors[u.slot - 1] <= 0) {
        u.phase = 'ready';
        u.in = h.id;
      }
      return;
    case 'out':
      // a cratered runway: it stops where it is until engineers have been, and until any helicopter has left
      if (h.shut || h.visitor) u.speed = 0;
      else if (taxi(m, u, h)) {
        u.phase = 'roll';
        u.t = 0;
      }
      return;
    // engines up first, then down the middle line until it is fast enough
    case 'roll': {
      u.t += DT;
      if (u.t < 1.2) return;
      const off = wrap(heading(h, -1) - u.turn);
      u.turn = wrap(u.turn + sign(off) * min(abs(off), 0.6 * DT));
      u.speed += ((H.fast * H.fast) / (u.type === 'giant' ? 190 : 196)) * DT;
      [u.pa, u.pb] = plan(h, u.x, u.z);
      u.pa += (MID - u.pa) * min(1, DT * 2);
      u.pb -= u.speed * DT;
      [u.x, u.z] = on(h, u.pa, u.pb);
      if (u.speed >= H.fast) {
        u.phase = 'climb';
        u.vy = 0;
        m.events.push({ kind: 'took-off', id: u.id });
      }
      return;
    }
    case 'climb':
      u.vy = min(H.rise, u.vy + H.rise * 0.55 * DT);
      u.alt += u.vy * DT;
      u.speed = min(T.speed, u.speed + T.accel * 0.6 * DT);
      u.yaw *= 0.9;
      u.x += cos(u.turn) * u.speed * DT;
      u.z -= sin(u.turn) * u.speed * DT;
      if (u.alt > 26) u.phase = 'air';
      return;
    case 'air':
      if (u.back) {
        ends();
        u.phase = 'base';
        u.since = m.t;
        return;
      }
      cruise(m, u);
      if (u.phase === 'air') shoot(m, u, m.byId.get(u.target));
      return;
    case 'base': {
      if (!h) {
        u.phase = 'air';
        u.back = false;
        return;
      }
      const way = side(u, h),
        [x, z] = gate(u, h, way),
        d = hypot(x - u.x, z - u.z),
        first = queue(m, h)[0] === u,
        r = turnRadius(u);
      // a circle that touches the line of the runway: it goes round until it is its turn, and leaves it pointing the right way
      const aim = heading(h, way);
      if (!u.turnTo) {
        const f = s => hypot(x - s * sin(aim) * r - u.x, z - s * cos(aim) * r - u.z);
        u.turnTo = f(1) <= f(-1) ? 1 : -1;
      }
      const s = u.turnTo;
      if (first && !h.shut && quiet(m, h) && d < max(45, r * 0.3) && abs(wrap(aim - u.turn)) < 0.55) {
        u.phase = 'final';
        u.way_ = way;
        u.turnTo = 0;
        h.strip = u.id;
        return;
      }
      round(
        u,
        x - s * sin(aim) * r,
        z - s * cos(aim) * r,
        r,
        max(H.slow * 1.12, T.speed * (d < 900 ? 0.5 : 0.85)),
        s,
        T.height * 0.55,
      );
      return;
    }
    case 'final': {
      if (!h) {
        u.phase = 'air';
        return;
      }
      const way = u.way_,
        [a, b] = plan(h, u.x, u.z),
        end = way < 0 ? RUNWAY.z[1] - (u.type === 'giant' ? 22 : 8) : RUNWAY.z[0] + (u.type === 'giant' ? 26 : 8),
        left = (end - b) * way,
        k = b + way * max(70, min(200, left * 0.6)),
        [x, z] = on(h, MID, k),
        want = facing(x - u.x, z - u.z);
      if ((h.shut && left > 60) || (left < 130 && (abs(a - MID) > 14 || abs(wrap(heading(h, way) - u.turn)) > 0.35))) {
        u.phase = 'base';
        u.since = m.t - 1e4;
        h.strip = 0;
        return;
      } // not lined up: once more round
      steer(
        u,
        left < 60 ? heading(h, way) : want,
        left < 330 ? H.slow : max(H.slow * 1.1, T.speed * 0.5),
        min(T.height * 0.6, max(0, left) * H.glide),
      );
      if (left < 90) u.turn = wrap(u.turn + wrap(heading(h, way) - u.turn) * 0.12);
      if (left < 160) {
        const p = plan(h, u.x, u.z);
        p[0] += (MID - p[0]) * 0.06;
        [u.x, u.z] = on(h, ...p);
        u.alt = min(u.alt, max(0, left) * H.glide + 0.6);
      }
      if (left <= 0) {
        u.alt = 0;
        u.vy = 0;
        u.turn = heading(h, way);
        u.phase = 'brake';
        m.events.push({ kind: 'landed', id: u.id });
      }
      return;
    }
    case 'brake': {
      const way = u.way_;
      [u.pa, u.pb] = plan(h, u.x, u.z);
      u.speed = max(0, u.speed - ((H.slow * H.slow) / (u.type === 'giant' ? 150 : 200)) * DT);
      u.pa += (MID - u.pa) * 0.05;
      u.pb += way * u.speed * DT;
      u.yaw = 0;
      [u.x, u.z] = on(h, u.pa, u.pb);
      if (u.speed <= 0) {
        u.phase = 'back';
        if (u.slot) u.way = wayIn(u, u.pa, u.pb, way);
        else turnIn(u);
      }
      return;
    }
    case 'back':
      if (taxi(m, u, h)) {
        u.phase = 'rearm';
        u.t = 0;
        u.back = false;
        h.strip = 0;
        u.turn = h.turn;
        u.speed = 0;
        m.events.push({ kind: 'parked', id: u.id });
      }
      return;
    case 'rearm': {
      const n = (DT / REARM.plane) * (m.sides[u.side].low ? 0.5 : 1);
      u.t += n;
      u.fuel = min(T.fuel, u.fuel + T.fuel * n);
      u.health = min(T.health, u.health + T.health * n);
      T.weapons.forEach((w, i) => {
        if (w.carried) u.left[i] = min(w.carried, u.left[i] + w.carried * n);
      });
      if (u.t < 1 - 1e-9) return;
      stock(u);
      u.fuel = T.fuel;
      u.phase = ['idle', 'hold'].includes(u.order.kind) ? 'shut' : 'open';
      m.events.push({ kind: 'full', id: u.id });
      return;
    }
  }
}
// every step, for each airfield: its doors, and helicopters that rearm beside the hangars
export function hangars(m, h) {
  h.size ||= 0;
  h.doors ||= [0, 0, 0, 0, 0];
  const b = based(m, h);
  h.doors = h.doors.map((v, i) => {
    const open = b.some(u => u.slot === i + 1 && ['open', 'out', 'back', 'rearm', 'brake'].includes(u.phase)),
      s = DT / (i + 1 === BIG ? 8 : 3);
    return open ? min(1, v + s) : max(0, v - s);
  });
}
// the airfield is lost, and every plane that stands on it with it
export function fieldLost(m, h, kill) {
  for (const u of based(m, h)) if (onGround(u) || u.phase === 'roll' || u.phase === 'shut') kill(u);
}
export const HELISPOT = HELI;
