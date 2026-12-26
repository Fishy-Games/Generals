// Where each unit of a group goes when they are sent to one place, and how they keep together on the way. Only numbers,
// no drawing. match.js, queue.js and planes.js ask it.
// free: rows, each unit at its own speed. The others keep together: nobody goes faster than the slowest of them, those
// in front wait for those behind, and they form up near the start instead of at the end
import { sin, cos, hypot } from '../exact.js';
import { spec } from './rules.js';
import { facing, alive } from './match.js';
import { walledOff, digIn } from './walls.js';
const { min, max, ceil, sqrt, floor, abs, PI } = Math;
const LINE = 12, // the most units side by side
  WAIT = 25, // metres in front of the last one at which a unit goes slowest, and that share of the pace
  SLOW = 0.3,
  STRAY = 100, // one that is this much further behind than the middle of the group is not waited for
  FAR = 90; // metres to go from which they form up first
// [metres back, metres to the right, which way it looks on top of the group's], counted in gaps between two units
const pairs = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const rows = wide => n => {
  const out = [];
  for (let r = 0; out.length < n; r++) {
    const k = min(wide(n), n - out.length);
    for (let i = 0; i < k; i++) out.push([r, i - (k - 1) / 2, 0]);
  }
  return out;
};
// several small ones behind each other, not one that is wider than the battlefield
const parts = (size, back, one) => n =>
  pairs(n, i => {
    const c = floor(i / size),
      [a, b, t] = one(i % size, min(size, n - c * size));
    return [a + c * back, b, t];
  });
const echelon = way => parts(8, 1.5, (i, n) => [i, way * (i - (n - 1) / 2), 0]);
const wedge = parts(13, 1.5, i => {
  const r = ceil(i / 2);
  return [r, i % 2 ? -r : r, 0];
});
// rings of a diamond, the outer one first: corners before sides
const diamond = n => {
  let R = 0;
  while (2 * R * R + 2 * R + 1 < n) R++;
  const out = [];
  for (let r = R; r >= 0; r--) {
    const ring = r ? [] : [[R, 0, 0]];
    for (let k = 0; k < r; k++)
      ring.push([R - r + k, k, 0], [R + k, r - k, 0], [R + r - k, -k, 0], [R - k, -(r - k), 0]);
    out.push(...ring);
  }
  return out.slice(0, n);
};
// a ring that looks out all round, with the soft ones on a small ring inside
const coil = (n, soft) => {
  const inner = soft < n ? soft : 0,
    outer = n - inner,
    r1 = inner > 1 ? max(0.6, inner / (2 * PI)) : 0,
    r2 = outer > 1 ? max(0.75, outer / (2 * PI), inner ? r1 + 1 : 0) : 0,
    ring = (k, r) =>
      pairs(k, i => [r2 - r * cos((i * 2 * PI) / k), r * sin((i * 2 * PI) / k), r ? (-i * 2 * PI) / k : 0]);
  return [...ring(outer, r2), ...ring(inner, r1)];
};
// who: ground, vehicle or air. A mixed group may use any that choices one of them, and the rest take the nearest thing to it
export const FORMS = {
  free: { name: 'Free', say: 'Each at its own speed', at: rows(n => min(6, ceil(sqrt(n * 1.8)))) },
  line: { name: 'Line', say: 'All guns to the front', at: rows(() => LINE) },
  column: { name: 'Column', say: 'Fast along a road', at: rows(n => (n > 6 ? 2 : 1)) },
  wedge: { name: 'Wedge', say: 'Ready for anything in front', at: wedge },
  stagger: {
    name: 'Staggered',
    say: 'A column that loses less to one shell',
    who: 'ground',
    air: 'column',
    at: n => {
      const files = 2 * ceil(n / 24);
      return pairs(n, i => [floor(i / files) + (i % 2) * 0.5, (i % files) - (files - 1) / 2, 0]);
    },
  },
  vee: {
    name: 'Vee',
    say: 'Two forward, the rest held back',
    who: 'ground',
    air: 'wedge',
    at: parts(13, 1.5, (i, n) => {
      const r = floor(i / 2),
        b = (n - 1) / 2 - r;
      return [r, i % 2 ? b : -b, 0];
    }),
  },
  left: { name: 'Echelon left', say: 'Covers the left side', at: echelon(-1) },
  right: { name: 'Echelon right', say: 'Covers the right side', at: echelon(1) },
  diamond: { name: 'Diamond', say: 'Soft units in the middle', who: 'ground', air: 'finger', at: diamond },
  bone: {
    name: 'Herringbone',
    say: 'Halt on a road, looking out both ways',
    who: 'vehicle',
    air: 'column',
    at: n => pairs(n, i => [i * 0.8, i % 2 ? 0.45 : -0.45, i % 2 ? -0.7 : 0.7]),
  },
  coil: { name: 'All-round', say: 'Hold a place, looking out on every side', who: 'ground', air: 'wedge', at: coil },
  finger: {
    name: 'Finger four',
    say: 'Two pairs that cover each other',
    who: 'air',
    ground: 'wedge',
    at: parts(4, 3, i => [[0, 1, 1, 2][i], [0, -1, 1, 2][i], 0]),
  },
  vic: {
    name: 'Vic',
    say: 'Threes, in a shallow arrow',
    who: 'air',
    ground: 'wedge',
    at: parts(3, 2, i => [i ? 0.6 : 0, [0, -1, 1][i], 0]),
  },
};
export const SHAPES = Object.fromEntries(Object.entries(FORMS).map(([k, f]) => [k, f.name]));
export const known = shape => (Object.hasOwn(FORMS, shape) ? shape : 'free');
// the ones that these units can use
export const choices = us => {
  const all = new Set(us.map(u => spec(u).move));
  return Object.keys(FORMS).filter(k => {
    const { who } = FORMS[k];
    return (
      !who || (who === 'air' ? all.has('air') : who === 'vehicle' ? all.has('vehicle') : all.size > +all.has('air'))
    );
  });
};
const middle = us => [us.reduce((s, u) => s + u.x, 0) / us.length, us.reduce((s, u) => s + u.z, 0) / us.length];
// what goes inside or behind: no weapon of its own, or only one against aircraft
const soft = u =>
  (!spec(u).weapons.length || spec(u).armour === 'air' || ['air', 'medic', 'sniper'].includes(u.type)) &&
  spec(u).move !== 'air';
const plane = u => !!spec(u).plane;

// us: the group. to: [x, z]. face: the way they look there, when the player chose it. from: where each one comes from,
// when that isn't where it is now. spread: twice as far apart, so that one shell hits fewer
// Returns [{u, x, z, face, pace, band, via, wing}]. face: which way it looks when it is there. pace: how fast it may go,
// or undefined. band: who keeps together. via: where it takes its place first. wing: for a plane, whom it flies behind
export function places(m, us, to, { shape = 'free', from = us, face: look, spread } = {}) {
  shape = known(shape);
  const at = new Map(us.map((u, i) => [u, from[i]])),
    [cx, cz] = middle(from),
    way = facing(to[0] - cx, to[1] - cz),
    face = Number.isFinite(look) ? look : way,
    turned = f => (a, b) => [a * cos(f) + b * sin(f), -a * sin(f) + b * cos(f)],
    there = turned(face),
    going = turned(way),
    side = u => (at.get(u).x - cx) * sin(way) + (at.get(u).z - cz) * cos(way),
    front = u => (at.get(u).x - cx) * cos(way) - (at.get(u).z - cz) * sin(way),
    out = [];
  for (const kind of ['plane', 'air', 'ground']) {
    const g = us.filter(u => (plane(u) ? 'plane' : spec(u).move === 'air' ? 'air' : 'ground') === kind);
    if (!g.length) continue;
    const air = kind !== 'ground',
      form = FORMS[shape][air ? 'air' : 'ground'] || shape,
      gap =
        (kind === 'plane'
          ? max(...g.map(u => spec(u).radius)) * 4.5
          : air
            ? 26
            : g.some(u => spec(u).move === 'vehicle')
              ? 11
              : 9) * (spread ? 2 : 1),
      together = shape !== 'free' && g.length > 1,
      pace = together ? min(...g.map(u => spec(u).speed)) : undefined,
      band = together ? (m.bands = (m.bands || 0) + 1) : undefined,
      frail = together ? g.filter(soft).length : 0,
      all = FORMS[form].at(g.length, frail),
      fromFront = q => q.sort((a, b) => a[0] - b[0] || a[1] - b[1]),
      slots = [...fromFront(all.slice(0, g.length - frail)), ...fromFront(all.slice(g.length - frail))];
    // each unit takes the nearest place, in rows from the front. In a formation the soft ones get the last places
    g.sort((a, b) => (together ? soft(a) - soft(b) : 0) || front(b) - front(a) || a.id - b.id);
    const deep = max(...slots.map(s => s[0])) * gap,
      dist = hypot(to[0] - cx, to[1] - cz),
      // they form up a little way on, unless it is close or they look elsewhere at the end
      ahead = together && kind !== 'plane' && dist > FAR + deep ? min(30 + deep / 2, dist * 0.4) : 0;
    const form0 = [cx + cos(way) * (ahead + deep / 2), cz - sin(way) * (ahead + deep / 2)];
    let lead = null;
    for (let i = 0; i < g.length;) {
      let n = 1;
      while (i + n < g.length && abs(slots[i + n][0] - slots[i][0]) < 0.01 && soft(g[i + n]) === soft(g[i])) n++;
      const row = g.slice(i, i + n).sort((a, b) => side(a) - side(b) || a.id - b.id),
        cells = slots.slice(i, i + n).sort((a, b) => a[1] - b[1]);
      i += n;
      row.forEach((u, k) => {
        const [back, right, turn] = cells[k],
          put = ([px, pz], [dx, dz]) => {
            let x = max(-985, min(985, px + dx)),
              z = max(-985, min(985, pz + dz));
            if (!air) {
              // not to the near side of an enemy wall: then it would never know that the wall is in its way
              const near = m.nav.near(spec(u).move, x, z, at.get(u).x, at.get(u).z, u.side);
              if (!walledOff(m, u.side, spec(u).move, near, [x, z])) [x, z] = near;
              else if (px !== to[0] || pz !== to[1]) return undefined;
            }
            return [x, z];
          },
          [x, z] = put(to, there(-back * gap, right * gap)),
          off = [-back * gap, right * gap],
          via = ahead ? put(form0, going(...off)) : undefined;
        lead ||= { u, back, right };
        out.push({
          u,
          x,
          z,
          face: face + turn,
          pace,
          band,
          via,
          track: via && !air ? { from: form0, to, off } : undefined,
          wing:
            kind === 'plane' && together && u !== lead.u
              ? [lead.u.id, -(back - lead.back) * gap, (right - lead.right) * gap]
              : undefined,
        });
      });
    }
  }
  digIn(m, us[0].side, to, out);
  return out;
}

// The way of a formation on the ground: one route for the middle of the group, and each unit keeps its place beside it.
// Where something stands in the way there it goes round by itself. find and clear: from the route-finding, for this unit
// start: where it is when it joins the route. Returns the points after that, or null
// is a route not much longer than the straight line? A place in the formation isn't worth driving round a hill for
export const straight = (x, z, way) => {
  const [ex, ez] = way.at(-1),
    most = hypot(ex - x, ez - z) * 1.6 + 12;
  let d = 0;
  for (const [a, b] of way) {
    d += hypot(a - x, b - z);
    [x, z] = [a, b];
  }
  return d < most;
};
const STEP = 25; // metres between two points at least
export function along(m, u, { band, track, x, z }, start, find, clear) {
  const all = (m.tracks ||= new Map());
  let way = all.get(band);
  if (!way) {
    way = find(...track.from, ...track.to) || [];
    if (all.size > 40) all.delete(all.keys().next().value);
    all.set(band, way);
  }
  if (!way.length) return null;
  const out = [];
  let [px, pz] = start,
    [qx, qz] = track.from,
    finds = 0;
  const to = (ax, az, must) => {
    if (clear(px, pz, ax, az)) out.push([ax, az]);
    else {
      const p = (must || finds++ < 4) && find(px, pz, ax, az);
      if (!p || !(must || straight(px, pz, p))) return false;
      out.push(...p);
    }
    [px, pz] = [ax, az];
    return true;
  };
  for (const [i, [bx, bz]] of way.entries()) {
    const d = hypot(bx - qx, bz - qz);
    if (i === way.length - 1 || d < STEP) continue;
    const f = facing(bx - qx, bz - qz),
      [a, b] = track.off,
      ax = bx + a * cos(f) + b * sin(f),
      az = bz - a * sin(f) + b * cos(f),
      free = m.nav.near(spec(u).move, ax, az, px, pz, u.side);
    [qx, qz] = [bx, bz];
    if (hypot(free[0] - ax, free[1] - az) < 6) to(...free); // otherwise there is no room beside the route here
  }
  return to(x, z, true) ? out : null;
}

// how far each unit of a formation is in front of the last one: u.ahead. A few times a second
export function keepTogether(m) {
  if (m.tick % 4) return;
  const bands = new Map();
  for (const u of m.units) {
    const b = u.order?.band;
    u.ahead = 0;
    if (!b || !u.path || u.halt || u.lamed || !alive(u)) continue;
    let left = 0,
      x = u.x,
      z = u.z;
    for (let i = u.at || 0; i < u.path.length; i++) {
      left += hypot(u.path[i][0] - x, u.path[i][1] - z);
      [x, z] = u.path[i];
    }
    if (!bands.has(b)) bands.set(b, []);
    bands.get(b).push([left, u]);
  }
  for (const us of bands.values()) {
    if (us.length < 2) continue;
    const all = us.map(q => q[0]).sort((a, b) => a - b),
      most = all.filter(l => l <= all[floor(all.length / 2)] + STRAY).at(-1);
    for (const [left, u] of us) u.ahead = max(0, most - left);
  }
}
// how fast a unit of a formation may go now
export const paceOf = u => u.order.pace * (u.ahead > 1.5 ? max(SLOW, 1 - u.ahead / WAIT) : 1);

// ---------- planes. Whom this one flies behind, while that one is in the air on the same order
export const leader = (m, u) => {
  const w = u.wing,
    q = w && m.byId.get(w[0]);
  return q && alive(q) && q.phase === 'air' && !q.back && q.flight === u.flight ? q : null;
};
// where it belongs, and how fast to get there: [way, speed]
export function follow(u, q) {
  const [, a, b] = u.wing,
    c = cos(q.turn),
    s = sin(q.turn),
    x = q.x + a * c + b * s,
    z = q.z - a * s + b * c,
    ahead = (x - u.x) * c - (z - u.z) * s, // metres it is behind its place
    far = hypot(x - u.x, z - u.z),
    look = max(1.5, min(4, far / 60)) * max(q.speed, 40);
  // it heads for a point in front of its place, so it slides in instead of crossing over
  return [
    facing(x + c * look - u.x, z - s * look - u.z),
    max(spec(u).speed * 0.55, min(spec(u).speed, q.speed + max(-40, min(60, ahead * 0.5)))),
  ];
}
