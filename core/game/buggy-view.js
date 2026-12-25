// How a scout buggy moves in the battle: front wheels that steer into a bend, springs that keep every wheel on the
// ground, a front gunner who swings his gun to whoever he fires at. Only drawing: the battle knows nothing about it.
// army.js uses it.
import { roll } from '../running.js';
import { wrap, facing } from './match.js';
import { spec } from './rules.js';
const WHEELBASE = 2.9, // metres, near enough for both
  TRAVEL = 0.14, // the most a wheel moves up or down, in metres
  { max, min, atan, atan2, cos, sin, PI, exp } = Math;

// called once, before the light copies are made: a gunner who moves only with the turret turns with it in them too
export function prepare(u) {
  u.root.updateMatrixWorld(true);
  const inside = o => (o === u.turret ? true : o ? inside(o.parent) : false),
    crew = [];
  u.root.traverse(o => o.isSkinnedMesh && o.skeleton.bones.every(inside) && crew.push(o));
  for (const o of crew) u.turret.attach(o);
}
// what is needed later: where the turret ring is, and the front gun's pin and how far it reaches
export function parts(u) {
  const g = u.frontGun;
  let reach = 0;
  g?.updateMatrixWorld(true);
  g?.traverse(o => {
    if (!o.isMesh) return;
    o.geometry.computeBoundingBox();
    reach = max(reach, o.geometry.boundingBox.max.x - g.position.x);
  });
  return { ring: u.turret.position.x, front: g && { pin: g.position.clone(), reach } };
}
// how far the front gun is turned from straight ahead. Left is more than 0
function swing(u, l, match) {
  const t = u.front && match.byId.get(u.front),
    w = spec(u).weapons.find(w => w.arc);
  if (!t || !w) return 0;
  const a = wrap(facing(t.x - (l.X ?? u.x), t.z - (l.Z ?? u.z)) - (l.turn ?? u.turn));
  return max((-w.arc * PI) / 180, min(((w.arcLeft ?? w.arc) * PI) / 180, a));
}
// where a shot of weapon i leaves from
export function muzzle(u, l, K, i, match, to) {
  const t = l.turn ?? u.turn,
    at = (x, y, z) =>
      to.set((l.X ?? u.x) + cos(t) * x + sin(t) * z, (l.y ?? 0) + y, (l.Z ?? u.z) - sin(t) * x + cos(t) * z);
  if (spec(u).weapons[i]?.arc && K.front) {
    const { pin, reach } = K.front,
      a = swing(u, l, match);
    return at(pin.x + cos(a) * reach, pin.y + 0.05, pin.z - sin(a) * reach);
  }
  // the ring isn't in the middle: the gun goes round the ring
  const a = wrap((l.aim ?? t) - t),
    q = K.muzzle,
    x = q.x - K.ring;
  return at(K.ring + cos(a) * x + sin(a) * q.z, q.y, -sin(a) * x + cos(a) * q.z);
}
// poses the real model for this frame. f: the model. l: what is remembered for this unit, with l.m where its body is
export function pose(f, u, l, match, ground, dt) {
  const turn = l.turn ?? u.turn,
    rate = dt ? wrap(turn - (l.wasTurn ?? turn)) / dt : 0,
    lock = atan((WHEELBASE * rate) / max(3, u.speed)),
    wheels = f.running.wheels,
    most = max(...wheels.map(w => w.steer || 0));
  l.wasTurn = turn;
  l.steer = (l.steer || 0) + (lock - (l.steer || 0)) * (1 - exp(-dt * 8));
  roll(f.running, l.run, l.run, max(-1, min(1, (l.steer * 180) / PI / most)));
  // every wheel goes down into a dip and up over a bump on its own
  const e = l.m.elements;
  for (const w of wheels) {
    const n = w.steerNode || w.node,
      base = (n.userData.base ??= n.position.clone()),
      { x, z } = base,
      d = ground(e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]) - (e[1] * x + e[9] * z + e[13]);
    n.position.y = base.y + max(-TRAVEL, min(TRAVEL, d));
  }
  if (f.frontGun) f.frontGun.rotation.y = swing(u, l, match);
}
