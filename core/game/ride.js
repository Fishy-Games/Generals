// How a vehicle rides over the ground. It rests on the points where its wheels or tracks touch, and its body follows
// bumps and corners smoothly, as on springs.
// Only for drawing: the battle knows nothing about it. army.js uses it.
import * as THREE from 'three';
import { wrap } from './match.js';
const V = THREE.Vector3,
  SINK = 0.03,
  X = new V(),
  Y = new V(),
  Z = new V(),
  { max, min, exp, abs, hypot, cos, sin } = Math;
// a spring that never overshoots: l[n] moves towards `to` and keeps its speed, so nothing starts or stops with a jolt
const spring = (l, n, to, w, dt) => {
  const v = l[n + 'v'] || 0,
    e = l[n] - to,
    t = (v + w * e) * dt,
    x = exp(-w * dt);
  l[n + 'v'] = (v - w * t) * x;
  l[n] = to + (e + t) * x;
};
// where a unit touches the ground: [metres forward, metres to the right] for five places along each side. The lifted
// wheels at the ends of a track don't count
export function feet(u) {
  const v = new V(),
    w = (u.running?.wheels || []).map(w => {
      w.node.getWorldPosition(v);
      return { x: v.x, z: abs(v.z), low: v.y - w.radius };
    }),
    low = min(...w.map(w => w.low)),
    on = w.filter(w => w.low < low + 0.1);
  if (!on.length) return null;
  const a = min(...on.map(w => w.x)),
    b = max(...on.map(w => w.x)),
    z = max(...on.map(w => w.z));
  return [0, 0.25, 0.5, 0.75, 1].flatMap(t => [-1, 1].map(s => [a + (b - a) * t, s * z]));
}
// the drawn place and heading trail the true ones a little, which takes the corners off. l: what is remembered for this unit
export function trail(l, x, z, turn, dt) {
  if (l.first === undefined || hypot(x - l.X, z - l.Z) > 25) {
    l.X = x;
    l.Z = z;
    l.turn = turn;
    return;
  }
  const k = 1 - exp(-dt * 9),
    dx = x - l.X,
    dz = z - l.Z,
    d = hypot(dx, dz),
    q = d ? max(k, 1 - 2.2 / d) : 1;
  if (d < 0.004) {
    l.X = x;
    l.Z = z;
  } else {
    l.X += dx * q;
    l.Z += dz * q;
  }
  const off = wrap(turn - l.turn);
  l.turn = abs(off) < 0.0008 ? turn : wrap(l.turn + off * max(1 - exp(-dt * 6), 1 - 0.5 / abs(off)));
}
// stands it on its feet. Returns true while the body is still moving
export function ride(l, feet, ground, dt) {
  const { X: x, Z: z, turn } = l,
    c = cos(turn),
    s = sin(turn);
  if (l.rx === x && l.rz === z && l.rt === turn && l.calm) return false;
  l.rx = x;
  l.rz = z;
  l.rt = turn;
  const n = feet.length,
    ys = feet.map(([a, b]) => ground(x + a * c + b * s, z - a * s + b * c));
  let A = 0,
    B = 0,
    m = 0;
  for (let i = 0; i < n; i++) {
    A += feet[i][0] / n;
    B += feet[i][1] / n;
    m += ys[i] / n;
  }
  let aa = 0,
    bb = 0,
    ay = 0,
    by = 0;
  for (let i = 0; i < n; i++) {
    const a = feet[i][0] - A,
      b = feet[i][1] - B,
      y = ys[i] - m;
    aa += a * a;
    bb += b * b;
    ay += a * y;
    by += b * y;
  }
  const P = ay / aa,
    R = by / bb,
    new_ = l.pitch === undefined;
  if (new_) {
    l.pitch = P;
    l.rolls = R;
  } else {
    spring(l, 'pitch', P, 9, dt);
    spring(l, 'rolls', R, 9, dt);
  }
  // as low as it can go without a wheel or a track sinking in, now that the body is tilted like this
  let y = -1e9;
  for (let i = 0; i < n; i++) y = max(y, ys[i] - l.pitch * feet[i][0] - l.rolls * feet[i][1]);
  y -= SINK;
  if (new_) l.h = y;
  else {
    spring(l, 'h', y, 14, dt);
    if (l.h < y - 0.06) {
      l.h = y - 0.06;
      l.hv = max(0, l.hv);
    }
  }
  l.calm = abs(P - l.pitch) + abs(R - l.rolls) < 4e-4 && abs(y - l.h) + abs(l.hv || 0) * 0.1 < 0.002;
  X.set(c, l.pitch, -s).normalize();
  Z.set(s, l.rolls, c).normalize();
  Y.crossVectors(Z, X).normalize();
  Z.crossVectors(X, Y);
  l.m.makeBasis(X, Y, Z).setPosition(x, l.h, z);
  return !l.calm;
}
