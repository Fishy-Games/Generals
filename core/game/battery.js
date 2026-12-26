// The gun battery beside the command centre (#224): three howitzers and their crews, there once a side has researched
// the artillery strike. Only drawing: everything comes from the match's own clock and strikes, so both players see the same.
import * as THREE from 'three';
import { howitzer, shellGeo } from '../howitzer.js';
import { outfit } from '../mechanics.js';
import { done, at } from './base.js';
import { STRIKE } from './rules.js';

export const GUNS = 3,
  FLIGHT = 6, // seconds a shell is in the air. Proposed
  // where the guns stand, seen from the command centre. Proposed
  SPOTS = [
    [-16, 42],
    [0, 42],
    [16, 42],
  ];
const { PI, min, max, atan2, exp, cos, sin } = Math,
  NAMES = ['usa', 'russia'],
  REST = 0.08,
  UP = 0.75,
  // where the crew stands, seen from their gun: x forward, z right
  STACK = [-2.6, -2.0],
  BREECH = [-1.7, -0.45],
  LAYER = [-0.5, 1.05],
  CHIEF = [-3.6, 1.6];

// when gun g fires: the moment each of its shells must leave to land with the strike
export const shots = (s, g) =>
  Array.from({ length: STRIKE.shells }, (_, k) => k)
    .filter(k => k % GUNS === g)
    .map(k => s.born + STRIKE.delay - FLIGHT + (STRIKE.over * k) / STRIKE.shells);

function man(o, group, x, z) {
  const u = o.man();
  u.weapon.children.slice().forEach(c => u.weapon.remove(c));
  u.root.position.set(x, 0, z);
  group.add(u.root);
  const mx = new THREE.AnimationMixer(u.root);
  let name = '';
  return {
    u,
    // the movement and where its clock stands
    play(clip, t) {
      if (clip !== name) {
        mx.stopAllAction();
        mx.clipAction(u.clips.find(c => c.name === clip)).play();
        name = clip;
      }
      mx.setTime(t);
    },
  };
}

function emplacement(side) {
  const o = outfit(NAMES[side]),
    root = new THREE.Group(),
    gun = howitzer(NAMES[side]);
  root.add(gun.group);
  const loader = man(o, root, ...STACK),
    layer = man(o, root, ...LAYER),
    chief = man(o, root, ...CHIEF);
  const carried = new THREE.Mesh(shellGeo(), o.mat);
  carried.castShadow = true;
  root.add(carried);
  // the shells that wait, stood in two rows
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(shellGeo(), o.mat);
    m.rotation.z = PI / 2;
    m.position.set(STACK[0] - 0.5 - (i % 4) * 0.22, 0, STACK[1] - 0.3 - Math.floor(i / 4) * 0.22);
    m.castShadow = true;
    root.add(m);
  }
  return { root, gun, loader, layer, chief, carried, yaw: 0, pitch: REST, last: null };
}

const face = (m, x, z) => {
  m.u.root.rotation.y = atan2(-(z - m.u.root.position.z), x - m.u.root.position.x);
};

// one gun and its crew at time t. next: its next shot, or undefined. fired: its last one
function work(e, t, dt, aim, next, fired) {
  e.yaw += (aim - e.yaw) * min(1, dt * 2);
  e.pitch += ((next !== undefined || (fired !== undefined && t - fired < 2) ? UP : REST) - e.pitch) * min(1, dt * 2);
  e.root.rotation.y = e.yaw;
  e.gun.lay(e.pitch);
  const since = fired === undefined ? Infinity : t - fired;
  e.gun.recoil(since < 1.2 ? (since < 0.08 ? since / 0.08 : exp(-(since - 0.08) * 4)) * 0.9 : 0);
  e.gun.flash(since < 0.12 ? 1 - since / 0.12 : 0);

  // the loader carries a shell from the stack to the breech in time for the shot, then walks back
  let from = STACK,
    to = BREECH,
    k = 0,
    holding = false;
  if (next !== undefined) {
    const start = fired === undefined ? next - 2.2 : fired + (next - fired) * 0.45;
    if (t >= start) {
      k = min(1, (t - start) / max(0.2, next - 0.25 - start));
      holding = k > 0;
    } else if (fired !== undefined) {
      from = BREECH;
      to = STACK;
      k = min(1, (t - fired) / max(0.2, start - fired));
    }
  }
  const L = e.loader.u.root.position;
  L.set(from[0] + (to[0] - from[0]) * k, 0, from[1] + (to[1] - from[1]) * k);
  const walking = k > 0 && k < 1;
  e.loader.play(walking ? 'stroll' : 'idle', walking ? t * 1.6 : t);
  if (walking) face(e.loader, to[0], to[1]);
  else face(e.loader, 0, 0);
  const a = e.loader.u.root.rotation.y;
  e.carried.visible = holding;
  e.carried.position.set(L.x + cos(a) * 0.28 + sin(a) * 0.4, 1.12, L.z - sin(a) * 0.28 + cos(a) * 0.4);
  e.carried.rotation.y = a - PI / 2;

  face(e.layer, 0, 0);
  e.layer.play(next !== undefined ? 'wrench' : 'rest', t);
  face(e.chief, 2, 0);
  e.chief.play('idle', t + 1.3);
}

// shown(centre): whether the player may see this command centre now
export function makeBattery(scene, shown) {
  const sets = [null, null];
  let was = 0;
  return function update(m) {
    let busy = false;
    const dt = max(0, min(0.2, m.t - was));
    was = m.t;
    for (const side of [0, 1]) {
      const c =
        m.sides[side].has.has('artillery') &&
        m.units.find(u => u.side === side && u.type === 'centre' && u.health > 0 && done(u));
      let set = sets[side];
      if (set && (!c || set.of !== c || set.match !== m)) {
        scene.remove(set.group);
        set = sets[side] = null;
      }
      if (!c) continue;
      if (!set) {
        const group = new THREE.Group();
        group.name = 'battery';
        const guns = SPOTS.map(([x, z]) => {
          const e = emplacement(side),
            [wx, wz] = at(c, x, z);
          e.root.position.set(wx, m.height(wx, wz), wz);
          // at rest they point towards the middle of the map
          e.home = e.yaw = atan2(wz, -wx);
          group.add(e.root);
          return e;
        });
        set = sets[side] = { group, guns, of: c, match: m };
        scene.add(group);
      }
      set.group.visible = shown(c);
      if (!set.group.visible) continue;
      const strike = m.strikes.filter(s => s.side === side).at(-1);
      busy ||= !!strike;
      set.guns.forEach((e, g) => {
        const times = strike ? shots(strike, g) : [],
          next = times.find(x => x > m.t),
          fired = times.filter(x => x <= m.t).at(-1) ?? e.last;
        if (fired != null) e.last = fired;
        const aim = strike ? atan2(-(strike.z - e.root.position.z), strike.x - e.root.position.x) : e.home;
        work(e, m.t, dt, aim, next, fired ?? undefined);
      });
    }
    return busy; // while a strike is on, the shadows have to be drawn again
  };
}
