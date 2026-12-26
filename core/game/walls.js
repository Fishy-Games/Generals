// Walls, gates, sandbags, barbed wire, trenches and tank traps: pieces drawn in a line, which stand in the way. Only numbers, no drawing.
// A piece is light: it is in m.walls and m.byId but not in m.units, so no step looks through every piece for every unit.
// It looks enough like a building that selling, repairing and attacking it work the same way.
import { TYPES, SPECS, spec, MONEY, DT } from './rules.js';
import { alive, give, best, wreck } from './match.js';
import { grub } from './woods.js';
import { walls as behind } from './houses.js';
import { at, edge, done, doorway, roadway, dockside } from './base.js';
import { sin, cos, atan2, hypot } from '../exact.js';

const { PI, abs, min, max, round } = Math;
export const WALLS = 40; // the most wall, gate and sandbag pieces a side can have standing. Proposed
export const FIELDS = 6; // the same for tank trap fields. Proposed
export const COILS = 40; // the same for barbed wire. Proposed
export const WIRE = { slow: 0.2, near: 1.5, cut: 6, round: 45 }; // Proposed. slow: how fast soldiers and wheels are in it,
// as a share of their speed. near: metres from the wire that count as in it. cut: seconds one team of engineers needs.
// round: metres soldiers walk further rather than go through
export const DUGS = 20; // the same for trenches. Proposed
// Proposed. near: metres from the middle of a trench that count as inside. cover: how much of a hit gets through to the
// soldiers in it. pins: how many times longer a machine gun needs to pin them down. tracks: how fast tracked vehicles
// cross, as a share of their speed. Wheels are as slow as in wire. snap: metres from a trench at which an order sends
// soldiers into it
export const DUG = { near: 1.8, cover: 0.4, pins: 2, tracks: 0.5, snap: 4 };
export const NEAR = 60; // metres from one of your own buildings in which you can build them. Proposed
const SNAP = 4; // metres: a line that starts or ends this near the end of one of your pieces joins on to it
const OPEN = 8000; // squares: ground that joins up with this many others isn't shut in
const BLOCK = 32; // metres: the map is cut into blocks of this size, so that a way is only checked against pieces near it
const DOOR = 6; // metres in front of and behind its own gate at which a vehicle lines up with the middle of it
const GIVE = 3.6; // metres of wall beside a gate that route-finding may cut into, so that it finds the gate

const standing = p => !p.gone && p.health > 0;
const mine = (m, side) => m.walls.filter(p => p.side === side && standing(p));
// tank traps, wire and trenches have limits of their own, and no gate goes into them
const kind = type => (['traps', 'wire', 'trench'].includes(type) ? type : 'wall'),
  MOST = { wall: WALLS, traps: FIELDS, wire: COILS, trench: DUGS },
  LIMIT = {
    wall: 'pieces of wall',
    traps: 'tank trap fields',
    wire: 'pieces of barbed wire',
    trench: 'pieces of trench',
  };
export const ends = p => {
  const dx = (sin(p.turn) * p.len) / 2,
    dz = (cos(p.turn) * p.len) / 2;
  return [p.x - dx, p.z - dz, p.x + dx, p.z + dz];
};

// ---------- distances between straight pieces
const toSegment = (x, z, ax, az, bx, bz) => {
  const dx = bx - ax,
    dz = bz - az,
    k = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-9)));
  return hypot(x - ax - dx * k, z - az - dz * k);
};
// how far along a-b the two cross, or -1
const crosses = (ax, az, bx, bz, cx, cz, dx, dz) => {
  const ux = bx - ax,
    uz = bz - az,
    vx = dx - cx,
    vz = dz - cz,
    d = ux * vz - uz * vx;
  if (abs(d) < 1e-9) return -1;
  const k = ((cx - ax) * vz - (cz - az) * vx) / d,
    j = ((cx - ax) * uz - (cz - az) * ux) / d;
  return k >= 0 && k <= 1 && j >= 0 && j <= 1 ? k : -1;
};
const apart = (ax, az, bx, bz, [cx, cz, dx, dz]) =>
  crosses(ax, az, bx, bz, cx, cz, dx, dz) >= 0
    ? 0
    : min(
        toSegment(ax, az, cx, cz, dx, dz),
        toSegment(bx, bz, cx, cz, dx, dz),
        toSegment(cx, cz, ax, az, bx, bz),
        toSegment(dx, dz, ax, az, bx, bz),
      );

// a vehicle goes through the middle of its own gate, where its hull has room: the way gets one point in front of the
// gate and one behind it. door: the gate's id
function gated(g, ax, az, path) {
  const ux = sin(g.turn),
    uz = cos(g.turn),
    // [along the gate, across it]
    place = ([x, z]) => [(x - g.x) * ux + (z - g.z) * uz, (x - g.x) * uz - (z - g.z) * ux],
    wide = g.len / 2 + GIVE,
    middle = across => Object.assign([g.x + uz * across, g.z - ux * across], { door: g.id }),
    out = [];
  let [a, c] = place([ax, az]);
  path.forEach((w, i) => {
    const [b, d] = place(w);
    if (c * d < 0 && abs(a + ((b - a) * c) / (c - d)) < wide) {
      const s = d > 0 ? 1 : -1;
      // one that already stands lined up in the gate does not back out first
      if (i || abs(a) > 0.7 || abs(c) >= 3) out.push(middle(-s * min(DOOR, max(abs(c), 3))));
      out.push(middle(s * min(DOOR, max(abs(d), 3))));
    }
    // a corner of the way right by the gate is left out: the two points take its place
    if (i === path.length - 1 || w.door || abs(b) >= wide || abs(d) >= DOOR) out.push(w);
    [a, c] = [b, d];
  });
  return out;
}

// ---------- one vehicle at a time in a gate: the opening takes no more. The others wait clear of it, and nobody pushes
// the one that is going through, so nobody is pushed into a post
const across = (g, u) => abs((u.x - g.x) * cos(g.turn) - (u.z - g.z) * sin(g.turn));
// still on its way to this gate, or just coming out of it
const holds = (g, h) =>
  alive(h) &&
  ((h.path?.[h.at]?.door === g.id && !(h.halt && h.order.kind !== 'move')) ||
    (h.speed > 0.3 && hypot(h.x - g.x, h.z - g.z) < 7));
// must this vehicle, on its way to the gate point w, wait for another one to get through first?
export function waits(m, u, w) {
  const g = m.byId.get(w.door);
  if (!g || hypot(u.x - g.x, u.z - g.z) > 14) return false;
  const h = m.byId.get(g.holder);
  if (h && h !== u && holds(g, h)) return across(g, u) > 2.5;
  g.holder = u.id;
  u.gate = g.id;
  return false;
}
export function going(m, u) {
  const g = u.gate && m.byId.get(u.gate);
  return !!g && g.holder === u.id && holds(g, u);
}

// the posts of your own gate are solid for your vehicles, however they are pushed: near the gate line no vehicle
// moves in more than 0.9 m from its middle, which is what a hull has to spare. One that is there already can only
// come closer to the middle, or go back from the line
export function atPost(m, u, x, z) {
  if (!m.fence.gates) return false;
  return m.walls.some(g => {
    if (g.gone || g.side !== u.side || !spec(g).door) return false;
    const along = v => abs((v.x - g.x) * sin(g.turn) + (v.z - g.z) * cos(g.turn)),
      post = v => along(v) > 0.9 && along(v) < g.len / 2 + 2 && across(g, v) < 2,
      to = { x, z };
    if (!post(to)) return false;
    return !post(u) || (along(to) > along(u) - 0.001 && across(g, to) < across(g, u) + 0.001);
  });
}

// ---------- what route-finding and movement ask. near: how many pieces are close to each square of the map
function fence(m) {
  const N = m.nav.N,
    step = m.nav.step,
    near = new Uint8Array(N * N),
    blocks = new Map(), // block -> the pieces that reach into it
    block = v => Math.floor(v / BLOCK) + 512,
    mark = (p, by) => {
      // a piece is at most this far from its middle, with its thickness
      const far = p.len / 2 + 3;
      for (let j = block(p.z - far); j <= block(p.z + far); j++)
        for (let i = block(p.x - far); i <= block(p.x + far); i++) {
          const k = j * 1024 + i;
          if (by > 0) (blocks.get(k) || blocks.set(k, []).get(k)).push(p);
          else blocks.get(k).splice(blocks.get(k).indexOf(p), 1);
        }
      const reach = p.len / 2 + 10,
        cell = v => max(0, min(N - 1, Math.floor((v + (N * step) / 2) / step)));
      for (let j = cell(p.z - reach); j <= cell(p.z + reach); j++)
        for (let i = cell(p.x - reach); i <= cell(p.x + reach); i++) near[j * N + i] += by;
    };
  return {
    near,
    through(side, [ax, az], path) {
      for (const g of m.walls) if (!g.gone && g.side === side && spec(g).door) path = gated(g, ax, az, path);
      return path;
    },
    mark,
    gates: false,
    wires: 0, // how many pieces there are that slow somebody down: wire and trenches
    round: WIRE.round,
    // is there something on the way from a to b that they would rather go round? Wire for soldiers, a trench for vehicles.
    // cutter: engineers, who cut the enemy's wire
    snags(who, side, ax, az, bx, bz, cutter) {
      const r = WIRE.near;
      for (let j = block(min(az, bz) - r); j <= block(max(az, bz) + r); j++)
        for (let i = block(min(ax, bx) - r); i <= block(max(ax, bx) + r); i++)
          for (const p of blocks.get(j * 1024 + i) || [])
            if (
              (who === 'soldier' ? spec(p).barbed && !(cutter && p.side !== side) : spec(p).dug) &&
              apart(ax, az, bx, bz, p.ends) < 0.3
            )
              return true;
      return false;
    },
    // the pieces of wire (what: 'barbed') or trench ('dug') this place is in
    caught(x, z, what, r) {
      return (blocks.get(block(z) * 1024 + block(x)) || []).filter(
        p => spec(p)[what] && standing(p) && done(p) && toSegment(x, z, ...p.ends) < r,
      );
    },
    // is a piece within r of the way from a to b, for this kind of unit of this side?
    hit(who, side, ax, az, bx, bz, r) {
      const i0 = block(min(ax, bx) - r),
        i1 = block(max(ax, bx) + r),
        j0 = block(min(az, bz) - r),
        j1 = block(max(az, bz) + r),
        // for a way right across the map it is quicker to look at every piece
        all = (i1 - i0 + 1) * (j1 - j0 + 1) > m.walls.length;
      if (all) return m.walls.some(p => !p.gone && blocksWay(p, who, side, ax, az, bx, bz, r));
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++)
          for (const p of blocks.get(j * 1024 + i) || []) if (blocksWay(p, who, side, ax, az, bx, bz, r)) return true;
      return false;
    },
  };
}
function blocksWay(p, who, side, ax, az, bx, bz, r) {
  const T = spec(p);
  if ((T.soft && who === 'soldier') || (T.door && p.side === side) || (T.barbed && p.side !== side) || T.dug)
    return false;
  const R = r > 0 ? r + T.house[0] / 2 : 0,
    far = R + p.len / 2 + 0.1;
  if (p.x + far < min(ax, bx) || p.x - far > max(ax, bx) || p.z + far < min(az, bz) || p.z - far > max(az, bz))
    return false;
  // beside your own gate, a wall gives way by as much as you need, so that route-finding can use the gate
  let e = p.ends;
  if (p.side === side && p.post) {
    const k = min(0.9, R / p.len, GIVE / p.len),
      [x, z, X, Z] = e,
      a = p.post & 1 ? k : 0,
      b = p.post & 2 ? k : 0;
    e = [x + (X - x) * a, z + (Z - z) * a, X - (X - x) * b, Z - (Z - z) * b];
  }
  const d = apart(ax, az, bx, bz, e);
  return R ? d < R : d === 0;
}
export function fortify(m) {
  m.walls = [];
  m.pieces = 0;
  m.fence = fence(m);
  m.nav.fenced(m.fence);
}
// after pieces came or went: which of them end at a gate, and what joins up with what
function settle(m, redo = () => m.nav.relabel()) {
  const gates = m.walls.filter(p => !p.gone && spec(p).door);
  m.fence.gates = gates.length > 0;
  m.fence.wires = m.walls.filter(p => !p.gone && (spec(p).barbed || spec(p).dug)).length;
  for (const p of m.walls) {
    if (spec(p).door) continue;
    const at = (x, z) => gates.some(g => g.side === p.side && toSegment(x, z, ...g.ends) < 1.2);
    p.post = (at(p.ends[0], p.ends[1]) ? 1 : 0) + (at(p.ends[2], p.ends[3]) ? 2 : 0);
  }
  redo();
}
// puts one piece on the map with no checks. built: 0 for one the engineers still have to put up. Then call settle
function put(m, side, type, x, z, turn, len, built = 1) {
  const T = SPECS[side][type],
    p = {
      id: 1e6 + ++m.pieces,
      side,
      type,
      piece: true,
      x,
      z,
      turn,
      len,
      ends: null,
      post: 0,
      built,
      health: built < 1 ? T.health * 0.1 : T.health,
      order: { kind: 'idle' },
      queue: [],
      work: 0,
      open: 0,
      seen: [-99, -99],
      hurt: -99,
      by: 0,
      born: m.t,
      speed: 0,
      alt: 0,
      cool: [],
      left: [],
      clip: [],
      aim: turn,
      target: 0,
    };
  p.ends = ends(p);
  m.walls.push(p);
  m.byId.set(p.id, p);
  m.fence.mark(p, 1);
  return p;
}
const take = (m, p) => {
  m.walls.splice(m.walls.indexOf(p), 1);
  m.byId.delete(p.id);
  m.fence.mark(p, -1);
  m.pieces--;
};
// for tests: a piece that stands at once
export function stand(m, side, type, x, z, turn = 0, len = TYPES[type].piece) {
  const p = put(m, side, type, x, z, turn, len);
  settle(m);
  return p;
}

// ---------- drawing a line. a and b: where the press was and where the finger or mouse is now
const snap = (m, side, p) => {
  let top = p,
    d = SNAP;
  for (const q of mine(m, side))
    for (const i of [0, 2]) {
      const e = hypot(q.ends[i] - p[0], q.ends[i + 1] - p[1]);
      if (e < d) {
        d = e;
        top = [q.ends[i], q.ends[i + 1]];
      }
    }
  return top;
};
// a gate takes the place of whole pieces that stand in one line, so it ends where they ended. on: the piece it was put on.
// Returns nothing when there are not enough of them, or their length doesn't suit it
function swap(m, side, on, p, long) {
  const ux = sin(on.turn),
    uz = cos(on.turn),
    along = q => (q.x - on.x) * ux + (q.z - on.z) * uz,
    at = (p[0] - on.x) * ux + (p[1] - on.z) * uz,
    row = mine(m, side)
      .filter(
        q =>
          kind(q.type) === 'wall' &&
          !spec(q).door &&
          abs(sin(q.turn - on.turn)) < 0.03 &&
          abs((q.x - on.x) * uz - (q.z - on.z) * ux) < 0.3,
      )
      .map(q => [along(q) - q.len / 2, along(q) + q.len / 2])
      .sort((a, b) => a[0] - b[0]);
  let top = null,
    d = 1e9;
  row.forEach(([from], i) => {
    let to = from;
    for (let k = i; k < row.length && abs(row[k][0] - to) < 0.3; k++) {
      to = row[k][1];
      const len = to - from,
        mid = (from + to) / 2;
      if (len > long * 1.15) return;
      // the pieces nearest to where it was put
      if (len > long * 0.9 && from < 0.1 && to > -0.1 && abs(mid - at) < d) {
        d = abs(mid - at);
        top = { x: on.x + ux * mid, z: on.z + uz * mid, turn: on.turn, len };
      }
    }
  });
  return top;
}
// the pieces a line would be made of
function line(m, side, type, a, b, turn) {
  const T = TYPES[type],
    home = m.sides[side].home;
  if (T.door) {
    // a gate goes into the wall it is put on
    let on = null,
      d = 6;
    for (const q of mine(m, side)) {
      const e = toSegment(a[0], a[1], ...q.ends);
      if (e < d && kind(q.type) === 'wall') {
        d = e;
        on = q;
      }
    }
    if (!on) return [{ x: a[0], z: a[1], turn, len: T.piece }];
    const whole = swap(m, side, on, a, T.piece);
    if (whole) return [whole];
    const ux = sin(on.turn),
      uz = cos(on.turn),
      k = (a[0] - on.x) * ux + (a[1] - on.z) * uz;
    return [{ x: on.x + ux * k, z: on.z + uz * k, turn: on.turn, len: T.piece }];
  }
  [a, b] = [snap(m, side, a), snap(m, side, b)];
  const d = hypot(b[0] - a[0], b[1] - a[1]);
  if (d < 2) return [{ x: a[0], z: a[1], turn, len: T.piece }];
  // whole pieces, each a little longer or shorter, so that the line ends where it was drawn to
  // a piece may be a little longer than the model, so that a line ends where it was drawn, but never by more than 10%
  const n = min(100, max(1, Math.ceil(d / T.piece - 0.1))),
    ux = (b[0] - a[0]) / d,
    uz = (b[1] - a[1]) / d;
  let t = atan2(ux, uz);
  // the outside face looks away from home
  if (cos(t) * ((a[0] + b[0]) / 2 - home[0]) - sin(t) * ((a[1] + b[1]) / 2 - home[1]) < 0) t += PI;
  return Array.from({ length: n }, (_, i) => ({
    x: a[0] + ux * ((i + 0.5) * (d / n)),
    z: a[1] + uz * ((i + 0.5) * (d / n)),
    turn: t,
    len: d / n,
  }));
}
// the pieces of your own wall that a new gate takes the place of
const under = (m, side, g) =>
  mine(m, side).filter(q => {
    const ux = sin(g.turn),
      uz = cos(g.turn),
      along = (q.x - g.x) * ux + (q.z - g.z) * uz,
      across = (q.x - g.x) * uz - (q.z - g.z) * ux;
    return kind(q.type) === 'wall' && !spec(q).door && abs(along) < g.len / 2 && abs(across) < 1.5;
  });
// '' when this piece may stand there, otherwise why not
function blocker(m, side, type, p, replaced) {
  const houses = m.units.filter(h => h.side === side && alive(h) && spec(h).house);
  if (!houses.some(h => edge(h, p.x, p.z) <= NEAR)) return 'Too far from your buildings';
  const e = ends(p);
  for (const [x, z] of [
    [p.x, p.z],
    [e[0] * 0.9 + e[2] * 0.1, e[1] * 0.9 + e[3] * 0.1],
    [e[0] * 0.1 + e[2] * 0.9, e[1] * 0.1 + e[3] * 0.9],
  ]) {
    const why = m.ground(x, z, true);
    if (why) return why;
    for (const h of m.units)
      if (spec(h).house && (alive(h) || m.t - h.died <= 30) && edge(h, x, z) < 1) return 'There is a building there';
    for (const h of m.units) if (spec(h).house && alive(h) && doorway(h, x, z)) return 'Leave the door clear';
    for (const s of m.sites) if (edge(s, x, z) < 2 || roadway(s, x, z)) return 'Leave room for the trucks';
  }
  for (const q of m.walls)
    if (standing(q) && !replaced.includes(q) && toSegment(p.x, p.z, ...q.ends) < 1) return 'Something is there already';
  for (const u of m.units)
    if (u.side !== side && alive(u) && !u.in && spec(u).move && spec(u).move !== 'air' && toSegment(u.x, u.z, ...e) < 3)
      return 'Enemy units are in the way';
  return '';
}
// what a line would cost, and which of its pieces can be built. why: '' when at least one can
export function plan(m, side, type, a, b = a, turn = 0) {
  const T = SPECS[side][type],
    pieces = line(m, side, type, a, b, turn),
    replaced = T.door ? under(m, side, pieces[0]) : [],
    most = MOST[kind(type)];
  let had = mine(m, side).filter(q => kind(q.type) === kind(type) && !replaced.includes(q)).length,
    money = m.sides[side].money,
    n = 0,
    first = '';
  for (const p of pieces) {
    p.type = type;
    p.why =
      blocker(m, side, type, p, replaced) ||
      (had >= most
        ? `${most} ${LIMIT[kind(type)]} is the most you can have`
        : money < T.cost
          ? 'Not enough supplies'
          : '');
    if (p.why) first ||= p.why;
    else {
      n++;
      had++;
      money -= T.cost;
    }
  }
  return { pieces, replaced, n, price: n * T.cost, why: n ? '' : first };
}
// where your own units and buildings stand, to see that they aren't shut in
const anchors = (m, side) => [
  ...m.units
    .filter(
      u => u.side === side && alive(u) && !u.in && (spec(u).house || ['vehicle', 'soldier'].includes(spec(u).move)),
    )
    .map(u => (spec(u).house ? ['vehicle', ...at(u, spec(u).house[0] / 2 + 6, 0)] : [spec(u).move, u.x, u.z])),
  // and your trucks' way into every supply place
  ...m.sites.filter(s => s.kind === 'cache').map(s => ['vehicle', ...dockside(s)]),
];
const open = (m, side, list) => list.map(([who, x, z]) => m.nav.joined(who, x, z, side) >= OPEN);

// ---------- the order: {kind: 'wall', type, a: [x, z], b: [x, z], turn, ids: the engineers}
export function hearWall(m, o) {
  if (o.kind !== 'wall') return false;
  const S = m.sides[o.side],
    T = TYPES[o.type],
    no = why => (m.events.push({ kind: 'no', side: o.side, why }), true);
  if (!T?.piece || ![o.a, o.b || o.a].every(p => p?.length === 2 && p.every(Number.isFinite))) return true;
  const all = m.units.filter(u => u.side === o.side && u.type === 'engineer' && alive(u));
  let us = all.filter(u => o.ids?.includes(u.id));
  if (!us.length) {
    const free = all.filter(u => u.order.kind === 'idle');
    us = (free.length ? free : all)
      .sort((p, q) => hypot(p.x - o.a[0], p.z - o.a[1]) - hypot(q.x - o.a[0], q.z - o.a[1]) || p.id - q.id)
      .slice(0, 1);
  }
  if (!us.length) return no('You need engineers to build');
  const P = plan(m, o.side, o.type, o.a, o.b || o.a, Number.isFinite(o.turn) ? o.turn : 0);
  if (!P.n) return no(P.why);
  // nobody may shut their own units or base in
  const list = anchors(m, o.side),
    before = open(m, o.side, list),
    kept = m.nav.keep(),
    made = P.pieces.filter(p => !p.why).map(p => put(m, o.side, o.type, p.x, p.z, p.turn, p.len, 0));
  for (const q of P.replaced) q.gone = true;
  settle(m, () => m.nav.relabel(T.soft));
  if (open(m, o.side, list).some((ok, i) => before[i] && !ok)) {
    for (const p of made) take(m, p);
    for (const q of P.replaced) q.gone = false;
    settle(m, kept);
    return no('That would shut you in. Leave a gap, or put a gate in first');
  }
  for (const q of P.replaced) {
    S.money += spec(q).cost * (done(q) ? MONEY.sell : 1);
    q.health = 0;
    q.sold = true;
    q.died = m.t;
    q.order = { kind: 'dead' };
    m.fence.mark(q, -1);
  }
  S.money -= P.price;
  for (const p of made) {
    grub(m, p);
    m.events.push({ kind: 'placed', id: p.id });
  }
  // several teams start at different pieces of the line
  const ids = made.map(p => p.id);
  us.forEach((u, i) => {
    const k = Math.floor((i * ids.length) / us.length),
      job = [...ids.slice(k), ...ids.slice(0, k)],
      b = u.order.kind === 'work' && m.byId.get(u.order.target);
    if (b && alive(b) && !done(b)) u.order.then = [...(u.order.then || []), ...job];
    else give(m, u, { kind: 'work', target: job[0], then: job.slice(1) });
  });
  return true;
}

const again = (m, u) => {
  u.breach = 0;
  if (!alive(u) || u.order.kind === 'idle') return;
  u.path = null; // or it gets to the end of the old way first, and gives up there
  if (!m.waiting.includes(u.id)) m.waiting.push(u.id);
};

// ---------- every step
export function fences(m) {
  if (!m.walls.length) return;
  const broke = m.walls.filter(p => !p.gone && p.health <= 0);
  for (const p of broke) {
    p.gone = true;
    p.died ??= m.t;
    m.fence.mark(p, -1);
  }
  if (broke.length) {
    // ground only opens up when a piece goes, so only the ground round it needs another look. Not so for a gate,
    // which also changes how the walls beside it stand
    if (broke.some(p => spec(p).door || spec(p).barbed || spec(p).dug)) settle(m);
    else m.nav.mend(broke.map(p => [p.x, p.z, p.len / 2 + 6]));
    // whoever was held up at a wall looks for the way again, whichever piece it was
    for (const u of m.units) if (u.breach) again(m, u);
  }
  if (m.tick % 5 !== 1) return;
  // one with nothing left to shoot the wall with gives it up
  for (const u of m.units) {
    const t = u.breach && m.byId.get(u.breach);
    if (t && !best(u, t)) again(m, u);
  }
  // as with a wrecked building, what is left of a piece goes after half a minute
  if (m.walls.some(p => p.gone && m.t - p.died > 30)) m.walls = m.walls.filter(p => !p.gone || m.t - p.died <= 30);
  // like a building, a piece stays on the map once it is found
  for (const p of m.walls) {
    const them = 1 - p.side;
    if (p.gone || p.seen[them] > 0) continue;
    if (m.units.some(u => u.side === them && alive(u) && !u.in && hypot(u.x - p.x, u.z - p.z) < spec(u).sight))
      p.seen[them] = Infinity;
  }
}
// ---------- barbed wire. How fast this unit gets on here, as a share of its speed. 0: engineers who are cutting. An
// enemy vehicle rolls the wire flat. Tracks don't slow down for it, wheels do
export function snag(m, u) {
  if (!m.fence.wires) return 1;
  const T = spec(u),
    wires = m.fence.caught(u.x, u.z, 'barbed', WIRE.near);
  if (T.move === 'vehicle' && m.fence.caught(u.x, u.z, 'dug', DUG.near).length)
    return T.tracked ? DUG.tracks : WIRE.slow;
  if (!wires.length) return 1;
  if (T.move === 'vehicle') {
    for (const p of wires) if (p.side !== u.side) wreck(m, p, Infinity, u.id);
    return T.tracked ? 1 : WIRE.slow;
  }
  if (T.cuts) {
    // where two pieces meet, both are cut at once
    const theirs = wires.filter(p => p.side !== u.side);
    if (theirs.length) {
      u.cutting = m.t;
      for (const p of theirs) {
        p.cut = (p.cut || 0) + DT;
        if (p.cut > WIRE.cut - DT / 2) wreck(m, p, Infinity, u.id);
      }
      return 0;
    }
  }
  return WIRE.slow;
}
// ---------- trenches. The piece a squad on foot is in, of whichever side
export const trench = (m, u) =>
  m.fence.wires && spec(u).move === 'soldier' && !u.in ? m.fence.caught(u.x, u.z, 'dug', DUG.near)[0] : undefined;
// how much of a blast at x, z gets through to a squad: one that goes off in a trench hurts those inside in full
export const shelter = (m, t, x, z) =>
  t.house ? behind() : trench(m, t) && !m.fence.caught(x, z, 'dug', DUG.near).length ? DUG.cover : 1;
// a squad that is sent to a trench goes into it, each to a piece of its own and looking out. list: what formation.js worked out
export function digIn(m, side, to, list) {
  if (!m.fence.wires) return;
  const known = m.walls.filter(p => spec(p).dug && standing(p) && done(p) && (p.side === side || p.seen[side] > 0));
  if (!known.some(p => toSegment(...to, ...p.ends) < DUG.snap)) return;
  // squads push each other apart, so two of them need this many metres
  const us = new Set(list.map(q => q.u)),
    room = 5.5,
    held = m.units.filter(u => !us.has(u) && alive(u) && !u.path && trench(m, u)).map(u => [u.x, u.z]),
    near = known
      .map(p => [p, hypot(p.x - to[0], p.z - to[1])])
      .filter(q => q[1] < 40)
      .sort((a, b) => a[1] - b[1] || a[0].id - b[0].id);
  for (const q of list) {
    if (spec(q.u).move !== 'soldier') continue;
    const free = near.find(([p]) => !held.some(h => hypot(h[0] - p.x, h[1] - p.z) < room));
    if (!free) return;
    [q.x, q.z, q.face] = [free[0].x, free[0].z, free[0].turn];
    held.push([q.x, q.z]);
  }
}
// is there an enemy piece between the two places, that this kind of unit can't get past?
const between = (m, side, who, [ax, az], [bx, bz], near = 3) =>
  m.walls.filter(
    p =>
      standing(p) &&
      p.side !== side &&
      !spec(p).barbed &&
      !spec(p).dug &&
      !(spec(p).soft && who === 'soldier') &&
      apart(ax, az, bx, bz, p.ends) <= near,
  );
export const walledOff = (m, side, who, a, b) =>
  hypot(a[0] - b[0], a[1] - b[1]) > 6 && between(m, side, who, a, b).length > 0;
// the way ends short of where a unit was told to go, with an enemy piece in between: that is what it shoots at
export function breach(m, u) {
  u.breach = 0;
  const o = u.order,
    who = spec(u).move,
    x = o.gx ?? o.x,
    z = o.gz ?? o.z;
  if (!m.walls.length || who === 'air' || !Number.isFinite(x)) return;
  const [ex, ez] = u.path ? u.path[u.path.length - 1] : [u.x, u.z];
  if (hypot(x - ex, z - ez) < 8) return;
  let top = null,
    d = 1e9;
  // a vehicle needs a wide gap: the pieces beside one that is too narrow for it are in its way too
  for (const p of between(m, u.side, who, [ex, ez], [x, z], who === 'vehicle' ? 7 : 3)) {
    const e = hypot(p.x - ex, p.z - ez);
    if (e < d && best(u, p)) {
      d = e;
      top = p;
    }
  }
  if (top) u.breach = top.id;
}
// the enemy piece that a unit on its way to w can't get past, such as one beside a gap too narrow for it
export function jam(m, u, w) {
  const d = hypot(w[0] - u.x, w[1] - u.z) || 1,
    k = min(1, 8 / d),
    x = u.x + (w[0] - u.x) * k,
    z = u.z + (w[1] - u.z) * k,
    r = m.nav.room[spec(u).move] * 0.55 + 0.3;
  let top = 0,
    near = 1e9;
  for (const p of between(m, u.side, spec(u).move, [u.x, u.z], [x, z], 3.5)) {
    const e = hypot(p.x - u.x, p.z - u.z);
    if (e < near && apart(u.x, u.z, x, z, p.ends) <= r + spec(p).house[0] / 2 && best(u, p)) {
      near = e;
      top = p.id;
    }
  }
  return top;
}
// the piece a unit held up by walls fires at: the one it picked, or the nearest it can reach
export function breaking(m, u, reach) {
  const t = m.byId.get(u.breach),
    far = p => hypot(p.x - u.x, p.z - u.z);
  if (!t || !alive(t)) return null;
  if (far(t) <= reach(u, t)) return t;
  let top = null;
  for (const p of m.walls)
    if (standing(p) && p.side !== u.side && far(p) <= reach(u, p) && (!top || far(p) < far(top))) top = p;
  return top;
}
// the first enemy piece that the flight of a shot from a to b goes into, and how far along. A missile only goes for its
// own target, everything else is stopped by what it flies into
export function strike(m, f, a, b, guided) {
  let first = null,
    at = 2;
  for (const p of m.walls) {
    if (!standing(p)) continue;
    const aimed = p.id === f.to;
    // shots fly over sandbags and tank traps: cover() is what they do. Your own wall stops your own soldiers' shots
    if (!aimed && spec(p).soft) continue;
    if (p.side === f.side ? spec(f.by).move !== 'soldier' : !aimed && guided) continue;
    const far = p.len / 2 + 3;
    if (
      p.x + far < min(a[0], b[0]) ||
      p.x - far > max(a[0], b[0]) ||
      p.z + far < min(a[2], b[2]) ||
      p.z - far > max(a[2], b[2])
    )
      continue;
    let k = crosses(a[0], a[2], b[0], b[2], ...p.ends);
    if (k < 0 && aimed && toSegment(b[0], b[2], ...p.ends) < 2.5) k = 1;
    if (k < 0 || k >= at) continue;
    const y = a[1] + (b[1] - a[1]) * k - m.height(p.x, p.z);
    if (y < (aimed ? -3 : -0.3) || y > spec(p).tall + (aimed ? 3 : 0.3)) continue;
    at = k;
    first = p;
  }
  return [first, at];
}
// how much of a hit gets through to a soldier who has sandbags or a tank trap between him and the shooter, or who is in
// a trench. That doesn't help against what comes from above
export function cover(m, t, by, w) {
  if (t.house) return behind(w);
  if (!m.walls.length || spec(t).move !== 'soldier') return 1;
  const low = !(by.type && spec(by).move === 'air') && !w?.top && w?.kind !== 'grenade' && w?.kind !== 'charge',
    dug = low && trench(m, t) ? DUG.cover : 1;
  const d = hypot(by.x - t.x, by.z - t.z) || 1,
    x = t.x + ((by.x - t.x) / d) * 5,
    z = t.z + ((by.z - t.z) / d) * 5;
  let k = dug;
  for (const p of m.walls)
    if (standing(p) && spec(p).cover && apart(t.x, t.z, x, z, p.ends) === 0) k = min(k, spec(p).cover);
  return k;
}
// soldiers can't shoot over a wall, so they don't aim at what is behind their own
export const hidden = (m, u, t) =>
  spec(u).move === 'soldier' &&
  !spec(u).weapons.some(w => w.top) && // a missile that climbs first goes over the wall
  spec(t).move !== 'air' &&
  m.walls.some(p => standing(p) && p.side === u.side && !spec(p).soft && apart(u.x, u.z, t.x, t.z, p.ends) === 0);
// is a piece standing where this building would go, or in front of its door?
export const inTheWay = (m, house) =>
  m.walls.some(p => {
    if (!standing(p)) return false;
    const [x, z, X, Z] = p.ends;
    return (
      edge(house, p.x, p.z) < 2 ||
      edge(house, x, z) < 1 ||
      edge(house, X, Z) < 1 ||
      doorway(house, p.x, p.z) ||
      doorway(house, x, z) ||
      doorway(house, X, Z)
    );
  });
