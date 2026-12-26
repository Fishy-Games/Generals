// Orders that go on until something else is ordered: patrol between two points or round a route of more, circle an area, guard a place or a
// unit. Only numbers, no drawing. match.js runs it.
// On all of them a unit stops to fight what comes in range, and then carries on. Planes do the same in planes.js
import { spec } from './rules.js';
import { alive, give, best, visible } from './match.js';
import { holds } from './sniper.js';
import { sin, cos, hypot } from '../exact.js';
const { PI, min, max, round, ceil } = Math;
export const WATCH = ['patrol', 'circle', 'guard'];
export const LEASH = 170; // metres from what it guards that a unit goes after an enemy
export const SMALL = 15,
  LARGE = 600; // the smallest and the largest circle, in metres from its middle
export const STOPS = 12; // the most stops on a patrol route
const POINTS = 12,
  edge = v => max(-985, min(985, v)),
  fine = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
// the points a unit goes round, on ground it can stand on. off: metres to the side, so a group doesn't walk in one line
const stops = (m, u, pts) =>
  spec(u).move === 'air' ? pts : pts.map(p => m.nav.near(spec(u).move, p[0], p[1], u.x, u.z, u.side));
// returns true when it was one of these orders
export function watch(m, us, o) {
  if (!WATCH.includes(o.kind)) return false;
  us = us.filter(u => spec(u).weapons.length && (!u.in || spec(u).plane));
  const n = us.length;
  if (!n) {
    m.events.push({ kind: 'no', side: o.side, why: 'Only units that can fight do that' });
    return true;
  }
  // one that waited on a list comes alone, and among says which of how many it was
  const [one, all] = o.among || [0, n];
  if (o.kind === 'patrol') {
    const route = (o.route || [o.a, o.b]).slice(0, STOPS);
    if (route.length < 2 || !route.every(fine)) return true;
    us.forEach((u, i) => {
      const T = spec(u),
        off = T.plane ? 0 : (i + one - (all - 1) / 2) * (T.move === 'air' ? 24 : T.move === 'vehicle' ? 11 : 9),
        p = route.map(([x, z], k) => {
          const [ax, az] = route[max(0, k - 1)],
            [bx, bz] = route[min(route.length - 1, k + 1)],
            d = hypot(bx - ax, bz - az) || 1;
          return [edge(x - ((bz - az) / d) * off), edge(z + ((bx - ax) / d) * off)];
        }),
        go = stops(m, u, p),
        far = go.map(p => hypot(u.x - p[0], u.z - p[1])),
        // a route starts at its first stop. A unit on the ground goes to the one after i, a plane to i itself
        near = o.next || go.length > 2 ? (T.plane ? 0 : go.length - 1) : far[0] < far[1] ? 0 : 1;
      give(m, u, { kind: 'patrol', route, pts: go, i: near, x: go[near][0], z: go[near][1] });
    });
    return true;
  }
  if (o.kind === 'circle') {
    if (!fine([o.x, o.z]) || !Number.isFinite(o.r)) return true;
    const r = max(SMALL, min(LARGE, o.r));
    // spread evenly round the circle, all the same way round
    us.forEach((u, i) => {
      const ring = Array.from({ length: POINTS }, (_, k) => {
          const a = (k / POINTS) * 2 * PI;
          return [edge(o.x + cos(a) * r), edge(o.z - sin(a) * r)];
        }),
        pts = stops(m, u, ring).filter((p, k) => hypot(p[0] - ring[k][0], p[1] - ring[k][1]) < max(12, r * 0.5)),
        go = pts.length > 1 ? pts : [ring[0]],
        k = round(((i + one) * go.length) / all) % go.length;
      give(m, u, { kind: 'circle', cx: o.x, cz: o.z, r, pts: go, i: k, x: go[k][0], z: go[k][1] });
    });
    return true;
  }
  const of = m.byId.get(o.target);
  if (of ? !alive(of) || of.side !== o.side : !fine([o.x, o.z])) return true;
  us.filter(u => u !== of).forEach((u, i) =>
    give(m, u, { kind: 'guard', of: of?.id, cx: of ? of.x : o.x, cz: of ? of.z : o.z, post: i + one, wide: all }),
  );
  return true;
}
// where a guard stands when nothing is wrong: in rings round it
function post(o, of, T) {
  const per = T.move === 'air' ? 6 : 8,
    k = o.post % per,
    ring =
      (of ? spec(of).radius : 0) + (T.move === 'air' ? 30 : T.move === 'vehicle' ? 10 : 7) + ((o.post / per) | 0) * 9,
    a = (k / min(per, max(1, o.wide))) * 2 * PI + 0.4;
  return [o.cx + cos(a) * ring, o.cz - sin(a) * ring];
}
const seek = (m, u, x, z) => {
  u.order.x = x;
  u.order.z = z;
  if (!m.waiting.includes(u.id)) m.waiting.push(u.id);
};
export function duty(m, u) {
  const o = u.order,
    T = spec(u);
  if (o.pts) {
    const d = hypot(o.x - u.x, o.z - u.z),
      roll = o.kind === 'circle' && u.path && u.at === u.path.length - 1 && d < (T.move === 'air' ? 30 : 13);
    if ((u.path && !roll) || m.waiting.includes(u.id)) return;
    if (o.pts.length < 2 && d < 12) return;
    if (roll || d < 14 || m.t - (o.asked ?? -9) > 3) {
      o.i = (o.i + 1) % o.pts.length;
      o.asked = m.t;
      seek(m, u, ...o.pts[o.i]);
    } else if (m.t - (o.asked ?? -9) > 1.5) {
      o.asked = m.t;
      seek(m, u, ...o.pts[o.i]);
    }
    return;
  }
  if ((m.tick + u.id) % 5) return;
  const of = o.of && m.byId.get(o.of);
  if (o.of) {
    if (!of || !alive(of)) {
      give(m, u, { kind: 'idle' });
      return;
    }
    o.cx = of.x;
    o.cz = of.z;
  }
  // an enemy near what it guards, which it can hurt but can't reach from here
  let foe = null,
    far = LEASH;
  if (!u.target && !T.heals)
    // medics stay with what they guard
    for (const t of m.units) {
      if (t.side === u.side || t.in || !alive(t) || !visible(m, t, u.side) || spec(t).house) continue;
      const d = hypot(t.x - o.cx, t.z - o.cz);
      const w = d < far && !holds(u, t) && best(u, t);
      if (w && hypot(t.x - u.x, t.z - u.z) >= (w.least || 0)) {
        far = d;
        foe = t;
      }
    }
  const [x, z] = foe
      ? [foe.x, foe.z]
      : T.move === 'air'
        ? post(o, of, T)
        : m.nav.near(T.move, ...post(o, of, T), u.x, u.z, u.side),
    d = hypot(x - u.x, z - u.z),
    moved = o.x === undefined ? 99 : hypot(x - o.x, z - o.z);
  // a medic stays close enough to heal
  if (
    d > (foe ? 15 : T.move === 'air' ? 14 : T.heals ? 4 : 8) &&
    ((!u.path && m.t - (u.asked ?? -9) > 1) || moved > 10)
  )
    seek(m, u, x, z);
  else if (d < 3) u.path = null;
}
