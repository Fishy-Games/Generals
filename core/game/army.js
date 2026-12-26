// Draws both armies while they move and fight. It reads the match and never changes it.
// Each kind of unit is drawn as many copies of a few shapes: hull, turret and rotors for vehicles, and a set of frozen
// running poses for soldiers.
// Close to the camera, the real unit stands in for the nearest vehicle of each kind. A building going up rises inside its scaffolding.
import { coldTo } from './stealth.js';
import * as THREE from 'three';
import { UNITS } from '../../assets/index.js';
import { gearMeshes, gearParts } from './gear.js';
import { flatten, lighter, again, steady, join, turnOver } from '../map/la/lighter.js';
import { sheetOf } from '../surface.js';
import { roll } from '../running.js';
import { setMoving, angleOf } from '../jet.js';
import { crane } from '../crane.js';
import { outfit, lighten, Crew, feel } from '../mechanics.js';
import { FieldCrew, prepare, hatch, HATCH } from '../crew-airfield.js';
import { PadCrew, LEAD, CRAFT, kit as padKit } from '../crew-heliport.js';
import { landing } from './ammo.js';
import { ready as readyIn, soon, guest } from './repair.js';
import { STATES, TOP, HALL, hangarZ } from '../base-airfield.js';
import { EACH, WALK, passing } from './cabin.js';
import { WAYS, sideOf } from '../ways.js';
import { at } from './base.js';
import { on as onField, based } from './planes.js';
import { TYPES, SPECS, REARM, spec } from './rules.js';
import { hidden } from './sniper.js';
import { alive, men, wrap, facing } from './match.js';
import { rested } from './pin.js';
import { trench } from './walls.js';
import { bank } from './trench-view.js';
import { swing } from './airsite.js';
import { drawn } from './works.js';
import { feet, trail, ride } from './ride.js';
import { locked, carriers, primed } from './kit.js';
import { harm } from './ballistics.js';
import { load as loadLook } from './looks.js';
import { tinted, dress, GO, COME, CLAD, BARE } from './fade.js';
import * as buggy from './buggy-view.js';
const NEAR = 46,
  MID = 140,
  GONE = 420,
  V = THREE.Vector3,
  M4 = THREE.Matrix4,
  UP = new V(0, 1, 0);
// every kind whose model is loaded here. What every battle starts with comes first, then whatever is on the map, then
// the rest while the game is running. A kind that is left out is never drawn: check.mjs compares this list with TYPES
export const KINDS = [
  'centre',
  'engineer',
  'supply',
  'truck',
  'power',
  'barracks',
  'squad',
  'factory',
  'tank',
  'rocket',
  'sniper',
  'medic',
  'mg',
  'carrier',
  'air',
  'scout',
  'heliport',
  'heli',
  'lift',
  'light',
  'repair',
  'hospital',
  'radar',
  'lab',
  'drone',
  'post',
  'sam',
  'airfield',
  'jet',
  'giant',
  'bunker',
  'nest',
  'antitank',
  'tower',
];
// kinds that have no model here, because something else draws them: walls and the like (#55), drawn by wallview.js
export const ELSEWHERE = new Set(['wall', 'gate', 'sandbags', 'wire', 'trench', 'traps']);
export const MOST = {
  tank: [14000, 3600],
  carrier: [12000, 3200],
  air: [12000, 3200],
  scout: [9000, 2600],
  heli: [14000, 3600],
  lift: [14000, 3600],
  light: [12000, 3200],
  squad: [4200, 700],
  rocket: [4200, 700],
  medic: [4200, 700],
  mg: [4200, 700],
  sniper: [4200, 700],
  engineer: [4200, 660],
  truck: [12000, 3200],
  post: [12000, 3200],
  drone: [9000, 2500],
  house: [52000, 9000],
  // an air defence site is over the limit of tools/speed.mjs as a plain building
  sam: [49500, 8000],
  // so is a watch tower with both its weapons
  tower: [52000, 7800],
  jet: [14000, 3600],
  giant: [16000, 4000],
  airfield: [64000, 14000],
};
const MEN = [
    [0, 0],
    [-1.9, -2.2],
    [-2.3, 2],
    [-4.4, -3.9],
    [-4.9, 0.5],
  ],
  RUN = 8,
  BOARD = 4,
  WORK = 4,
  ROOM = { vehicle: 60, men: 200, house: 16 }; // a loose wedge, the pictures in one running stride, and the most copies of one kind
const TINT = new THREE.Color(),
  MARK = new THREE.Color('#ffffff'),
  BURNT = new THREE.Color('#1d1916'),
  // a hair off white, too little to see: thermal sights read it as an engine that has gone cold (../map/river/vision.js)
  COLD = new THREE.Color().setRGB(0.996, 1, 1),
  PLAN = new THREE.Color('#fff3d6'),
  WRONG = new THREE.Color('#a8483a');

// a unit looks damaged below this share of its health. A building that is going up shows its frame, which has risen out of
// the ground at the second number, and a destroyed one falls into its ruin in so many seconds
const HURT = 0.5,
  FRAME = 0.3,
  FALL = 1.8;
// the frame gets its sheets between these two parts of the building time. One look dissolves into the next in BLEND seconds
const SHEETS = [0.35, 0.98],
  BLEND = 0.7;
// wrecks and fallen soldiers lie for so many seconds and then fade away. A ruin goes when its ground is free to build on
// again. When there are more wrecks or fallen soldiers than this, the oldest go early, which keeps a long battle fast
const LIE = 180,
  RUIN = 30,
  FADE = 6,
  WRECKS = 40,
  FALLEN = 100;
const CLIMB = RUN + 2,
  SIT = CLIMB + BOARD,
  TOIL = SIT + 1, // where these pictures start in the list of poses
  AIMED = SIT + 1, // a rifleman with his launcher on the shoulder. Riflemen don't build, so this is the same place
  PINNED = AIMED + 1, // the same man flat on the ground, two pictures
  PRONE = TOIL; // one more for a unit that hides. It never works, so the two don't meet
// the way in, on the vehicle's own plan: behind it, up the ramp or steps, along the inside. Then the seats: place, and
// the way the soldier looks
const CABIN = [
  {
    way: [
      [-9.5, 0, 0],
      [-4.6, 0.02, 0],
      [-2.95, 0.57, 0],
      [-1.7, 0.57, 0],
    ],
    seats: [
      [-1.24, 0.57, 0.62, Math.PI / 2],
      [-1.24, 0.57, -0.62, -Math.PI / 2],
      [-1.84, 0.57, 0.62, Math.PI / 2],
      [-1.84, 0.57, -0.62, -Math.PI / 2],
      [-2.44, 0.57, 0.62, Math.PI / 2],
      [-2.44, 0.57, -0.62, -Math.PI / 2],
    ],
  },
  {
    way: [
      [-9.5, 0, 0],
      [-4.3, 0, 0],
      [-3.35, 1.1, 0],
      [-2.12, 1.1, 0],
      [-1.75, 0.57, 0],
    ],
    seats: [
      [-1.22, 0.57, -0.24, Math.PI],
      [-1.22, 0.57, 0.24, Math.PI],
      [-1.22, 0.57, -0.72, Math.PI],
      [-1.22, 0.57, 0.72, Math.PI],
      [-1.77, 0.57, -0.74, -Math.PI / 2],
      [-1.77, 0.57, 0.74, Math.PI / 2],
    ],
  },
];
// the same for the transport helicopters: up to the side door on its left, and in
const DOORWAY = [
  {
    way: [
      [0, 0, -5],
      [2.8, 0, -1.7],
      [2.8, 0.545, -0.95],
    ],
    seats: [
      [1.5, 0.545, -0.48, 0],
      [1.5, 0.545, 0.48, 0],
      [2.95, 0.545, -0.48, Math.PI],
      [2.95, 0.545, 0.48, Math.PI],
      [1.5, 0.545, 0, 0],
      [2.95, 0.545, 0, Math.PI],
    ],
  },
  {
    way: [
      [0, 0, -5],
      [3.9, 0, -1.9],
      [3.9, 0.94, -1],
    ],
    seats: [
      [3.18, 0.94, -0.85, -Math.PI / 2],
      [3.18, 0.94, 0.85, Math.PI / 2],
      [2.68, 0.94, -0.85, -Math.PI / 2],
      [2.68, 0.94, 0.85, Math.PI / 2],
      [2.18, 0.94, -0.85, -Math.PI / 2],
      [2.18, 0.94, 0.85, Math.PI / 2],
    ],
  },
];
// the same for the light helicopters: both sides at once, from behind, straight up onto the bench or in at the side door.
// The places come from ways.js. For each seat, in the order they fill: the side it is on, the way to it on that side, the
// seat under his feet and the way he looks
const HOP = {};
for (const id of ['mh-6-little-bird', 'ka-226t']) {
  const w = WAYS[id];
  HOP[id] = (w.order?.[6] || w.seats.map((_, i) => i)).map(n => {
    const [x, z, top, look] = w.seats[n],
      s = sideOf(w, n),
      from = [-4.5, 0, s * 2.4];
    return {
      s,
      look,
      seat: [x, top - 0.4, z],
      way:
        w.kind === 'bench'
          ? [from, [x, 0, s * 1.65]]
          : [from, [w.x, 0, s * (w.edge + 0.9)], [w.x, w.floor, s * (w.edge - 0.15)]],
    };
  });
}
// hinges that are drawn turning, for each kind of unit, by the lever that moves them. Everything else stays as it is built
const LEVERS = {
  carrier: ['doors'],
  jet: ['gear', 'bays'],
  giant: ['gear', 'bays'],
  airfield: ['doors'],
  repair: ['doors', 'along', 'across', 'hook'],
  heliport: ['doors'],
  sam: ['doors'],
};
// the doors of a building are drawn shut or open
const DOOR = {
  shut: { door: 'shut', when: u => !(u.open > 0) },
  open: { door: 'open', when: u => u.open > 0 },
};
const LOAD = { when: u => u.load > 0 };
const DOORED = ['lift', 'light'];
// a vehicle in pieces that turn on their own: [{parts, pivot, axis, speed}]. Everything is kept in the unit's own space
export function pieces(u, type) {
  const nodes = [];
  // a drone flies with its wheels folded away
  if (TYPES[type].spy) {
    setMoving(u.moving, { gear: 1 });
    for (const r of u.radars)
      nodes.push({
        node: r.node,
        axis: new V(1, 0, 0),
        speed: r.speed,
        pace: 2.4,
        wide: new THREE.Box3().setFromObject(r.node).getSize(new V()).y,
      });
  }
  // the aerial of a base radar turns as fast as the real one, and so does the search radar of an air defence site
  if (['radar', 'sam', 'tower', 'lab'].includes(type))
    for (const r of u.radars)
      nodes.push({
        node: r.node,
        axis: UP,
        speed: r.speed,
        pace: 1,
        share: type === 'lab' ? 0.02 : 0.2,
        ...(u.mount ? { when: h => !h.tier } : {}),
      });
  // the weapons a watch tower buys stand where its searchlight was
  for (const [i, node] of (u.mount || []).entries())
    nodes.push({ node, turret: true, axis: UP, share: 0.12, when: h => h.tier > i });
  if (u.turret && !TYPES[type].helicopter) nodes.push({ node: u.turret, turret: true, axis: UP });
  if (u.gunTurn) nodes.push({ node: u.gunTurn, turret: true, axis: UP });
  for (const r of u.rotors || [])
    nodes.push({
      node: r.node,
      axis: new V(+(r.axis === 'x'), +(r.axis === 'y'), +(r.axis === 'z')),
      speed: r.speed,
      wide: r.diameter,
    });
  // a helicopter's side doors are built open. shut: how far forward they slide to close. The Little Bird has none
  if (DOORED.includes(type)) for (const n of u.doors || []) nodes.push({ node: n, share: 0.03, shut: -n.position.x });
  u.root.updateMatrixWorld(true);
  const inv = u.root.matrixWorld.clone().invert(),
    out = []; // what comes and goes: a truck's load, and doors, which are drawn shut or open
  const levers = LEVERS[type],
    load = type === 'truck' && u.root.getObjectByName('load'),
    doors =
      TYPES[type].house && !levers
        ? (u.moving || [])
            .map(m => m.node)
            .filter((n, i, a) => {
              for (let q = n.parent; q; q = q.parent) if (a.includes(q)) return false;
              return true;
            })
        : [];
  if (load) nodes.push({ node: load, share: 0.25, load: true, ...LOAD });
  for (const n of doors) nodes.push({ node: n, share: 0.04, ...DOOR.shut });
  // hinged parts, each with the hinges it hangs on, outermost first. An airfield's hangars come and go as it grows
  if (levers) {
    const turns = (u.moving || [])
        .filter(m => levers.some(c => c in m.moves))
        // an air defence site turns these to what it aims at, not by the doors lever of the viewer
        .map(m =>
          type === 'sam' && /turntable|engagement_radar/.test(m.name)
            ? {
                ...m,
                moves: {
                  aim: [
                    [-180, -180],
                    [180, 180],
                  ],
                },
              }
            : m,
        ),
      at = new Map(turns.map(m => [m.node, m]));
    if (type === 'airfield')
      for (const g of new Set(Object.values(u.states).flat()))
        nodes.push({
          node: u.root.getObjectByName(g),
          bay: g === 'big_hall' ? 5 : +(/^hangar_(\d)$/.exec(g)?.[1] || 0),
          share: /hall/.test(g) ? 0.2 : /hangar/.test(g) ? 0.11 : 0.015,
          when: h => !u.states[STATES[h.size || 0]].includes(g),
        });
    for (const m of turns) {
      const chain = [];
      let slot = 0,
        group = '';
      for (let q = m.node; q; q = q.parent) {
        if (at.has(q)) {
          const h = at.get(q),
            turn = q.parent.getWorldQuaternion(new THREE.Quaternion());
          chain.unshift({
            h,
            pivot: q.getWorldPosition(new V()),
            axis: new V(...h.axis).applyQuaternion(turn).normalize(),
          });
        }
        if (/^hangar_\d$|^big_hall$/.test(q.name)) {
          group = q.name;
          slot = group === 'big_hall' ? 5 : +group.slice(-1);
        }
      }
      nodes.push({
        node: m.node,
        chain,
        slot,
        share:
          type === 'repair' || type === 'sam' ? 0 : type === 'airfield' ? 0.006 : type === 'carrier' ? 0.05 : 0.022,
        ...(group ? { when: h => !u.states[STATES[h.size || 0]].includes(group) } : {}),
      });
    }
  }
  const gear = gearMeshes(u);
  for (const n of nodes) n.node.visible = false;
  for (const m of gear) m.visible = false;
  out.push({ parts: flatten(u.root), gear: gear.length > 0 });
  for (const m of gear) m.visible = true;
  const take = n => {
    n.node.visible = true;
    const m = inv.clone().multiply(n.node.matrixWorld),
      q = new THREE.Matrix3().getNormalMatrix(m),
      v = new V(),
      parts = flatten(n.node);
    for (const p of parts) {
      if (m.determinant() < 0) turnOver(p.list);
      const P = p.list.position,
        N = p.list.normal;
      for (let i = 0; i < P.length; i += 3) {
        v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(m);
        P[i] = v.x;
        P[i + 1] = v.y;
        P[i + 2] = v.z;
        v.set(N[i], N[i + 1], N[i + 2])
          .applyMatrix3(q)
          .normalize();
        N[i] = v.x;
        N[i + 1] = v.y;
        N[i + 2] = v.z;
      }
    }
    n.node.visible = false;
    out.push({ ...n, parts, pivot: new V().setFromMatrixPosition(m) });
  };
  nodes.forEach(take);
  for (const n of nodes) n.node.visible = true;
  if (doors.length) {
    setMoving(u.moving, { doors: 1 });
    u.root.updateMatrixWorld(true);
    for (const n of doors) take({ node: n, share: 0.04, ...DOOR.open });
  }
  return out;
}
const tris = parts => parts.reduce((n, p) => n + p.list.position.length / 9, 0);

// a machine gun team that has set up and has something to fire at lies down
const lies = u => u.target && rested(u);

// The poses of one soldier. The shape is made lighter once, in the first pose. Every point then remembers which bones
// carry it, so the other poses cost almost nothing.
// clips: [movement, how far through it from 0 to 1, whether the rocket is gone from the launcher]
function poses(u, clips, most) {
  const mx = new THREE.AnimationMixer(u.root),
    set = (name, t) => {
      mx.stopAllAction();
      const c = u.clips.find(c => c.name === name);
      if (!c) return false;
      const a = mx.clipAction(c);
      a.reset().play();
      mx.setTime(Math.min(c.duration - 1e-3, t * c.duration));
      u.root.updateMatrixWorld(true);
      u.root.traverse(o => {
        if (o.isSkinnedMesh) o.skeleton.update();
      });
      return true;
    };
  const first = clips[0];
  set(first[0], first[1]);
  const flat = flatten(u.root),
    near = lighter(flat, most[0]),
    far = lighter(again(near), most[1]),
    inv = u.root.matrixWorld.clone().invert(),
    v = new V(),
    n = new V(),
    grid = new Map(),
    cell = 0.035,
    key = (a, b, c) => (a + 512) * 1048576 + (b + 512) * 1024 + c + 512;
  const meshes = [];
  u.root.traverse(o => {
    let p = o,
      on = true;
    for (; p; p = p.parent) if (!p.visible) on = false;
    if (on && o.isMesh && o.geometry.attributes.aP) meshes.push(o);
  });
  const bone = new M4(),
    sum = new M4(),
    carry = (o, i) => {
      if (!o.isSkinnedMesh) return inv.clone().multiply(o.matrixWorld);
      const a = o.geometry.attributes,
        E = sum.elements.fill(0);
      for (let k = 0; k < 4; k++) {
        const w = a.skinWeight.getComponent(i, k);
        if (!w) continue;
        const b = a.skinIndex.getComponent(i, k);
        bone.multiplyMatrices(o.skeleton.bones[b].matrixWorld, o.skeleton.boneInverses[b]);
        for (let e = 0; e < 16; e++) E[e] += bone.elements[e] * w;
      }
      return inv.clone().multiply(o.matrixWorld).multiply(o.bindMatrixInverse).multiply(sum).multiply(o.bindMatrix);
    };
  for (const o of meshes) {
    const P = o.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i);
      if (o.isSkinnedMesh) o.applyBoneTransform(i, v);
      v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);
      const k = key(Math.round(v.x / cell), Math.round(v.y / cell), Math.round(v.z / cell));
      (grid.get(k) || grid.set(k, []).get(k)).push([o, i, v.x, v.y, v.z]);
    }
  }
  const levels = [near, far].map(made =>
    made.map(p => {
      const P = p.geometry.attributes.position,
        N = p.geometry.attributes.normal,
        by = [];
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i),
          y = P.getY(i),
          z = P.getZ(i),
          a = Math.round(x / cell),
          b = Math.round(y / cell),
          c = Math.round(z / cell);
        let best = null,
          d = 1e9;
        for (let r = 0; r < 5 && (!best || r < 2); r++)
          for (let e = -r; e <= r; e++)
            for (let f = -r; f <= r; f++)
              for (let g = -r; g <= r; g++) {
                if (Math.max(Math.abs(e), Math.abs(f), Math.abs(g)) !== r) continue;
                for (const s of grid.get(key(a + e, b + f, c + g)) || []) {
                  const q = (s[2] - x) ** 2 + (s[3] - y) ** 2 + (s[4] - z) ** 2;
                  if (q < d) {
                    d = q;
                    best = s;
                  }
                }
              }
        const back = (best ? carry(best[0], best[1]) : new M4()).invert();
        by.push({
          s: best,
          p: v.set(x, y, z).applyMatrix4(back).toArray(),
          n: n.set(N.getX(i), N.getY(i), N.getZ(i)).transformDirection(back).toArray(),
        });
      }
      return { p, by };
    }),
  );
  // one set of shapes for each pose
  return clips.map(([name, t, gone], c) => {
    if (c) set(name, t);
    // a rocket that is gone shrinks to a point inside the front of its launcher
    const hide = gone && u.rocketMuzzle ? inv.clone().multiply(u.rocketMuzzle.matrixWorld) : null;
    return levels.map(l =>
      l.map(({ p, by }) => {
        if (!c) return { material: p.material, geometry: p.geometry };
        const g = new THREE.BufferGeometry(),
          P = new Float32Array(by.length * 3),
          N = new Float32Array(by.length * 3),
          seen = new Map();
        by.forEach((b, i) => {
          if (!b.s) {
            P.set(b.p, i * 3);
            N.set(b.n, i * 3);
            return;
          }
          const id = b.s[0].id * 1e6 + b.s[1];
          let m = seen.get(id);
          if (!m) seen.set(id, (m = carry(b.s[0], b.s[1])));
          if (hide && b.s[0].name === 'rocket') {
            v.setFromMatrixPosition(hide).toArray(P, i * 3);
            N[i * 3 + 1] = 1;
            return;
          }
          v.fromArray(b.p)
            .applyMatrix4(m)
            .toArray(P, i * 3);
          n.fromArray(b.n)
            .transformDirection(m)
            .toArray(N, i * 3);
        });
        g.setAttribute('position', new THREE.BufferAttribute(P, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
        g.setAttribute('color', p.geometry.attributes.color);
        g.setAttribute('aP', p.geometry.attributes.aP);
        g.setIndex(p.geometry.index);
        return { material: p.material, geometry: g };
      }),
    );
  });
}

// A building with stripes that must not smear returns stripes: how much colour counts when corners are taken away.
// Lighter copies leave out single bricks, which bares the mortar behind them. That bed takes the colour of the bricks.
// bed: the paint of the mortar, then of the bricks
function bricked(ps, bed) {
  if (!bed) return;
  const [from, to] = bed,
    sheet = sheetOf(from),
    paint = Math.min(1, to.p) + 2 * sheetOf(to);
  for (const p of ps)
    for (const { list } of p.parts) {
      const C = list.color,
        A = list.aP;
      for (let i = 0; i < C.length / 3; i++)
        if (
          Math.round((A[i * 4 + 3] - Math.min(1, from.p)) / 2) === sheet &&
          from.c.every((v, k) => Math.abs(C[i * 3 + k] - v) < 1e-4)
        ) {
          for (let k = 0; k < 3; k++) C[i * 3 + k] = to.c[k];
          A[i * 4 + 1] = to.r;
          A[i * 4 + 3] = paint;
        }
    }
}
const AT = new V();
// a lost hangar: the same shape brought down into a dark heap. Points in the same place move together, so it stays in one
// piece. only: a box, when the hangar is part of a bigger shape
function heap(g, only) {
  const P = g.attributes.position,
    C = g.attributes.color;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i);
    if (y < TOP + 0.3 || (only && !only.containsPoint(AT.set(x, y, z)))) continue;
    const n = Math.sin(Math.round(x * 2) * 12.9898 + Math.round(z * 2) * 78.233) * 43758.5453,
      r = n - Math.floor(n);
    P.setXYZ(i, x + (r - 0.5) * 1.6, TOP + (y - TOP) * (0.08 + r * 0.4), z + (0.5 - r) * 1.6);
    if (C) C.setXYZ(i, C.getX(i) * 0.3, C.getY(i) * 0.26, C.getZ(i) * 0.22);
  }
  g.computeVertexNormals();
  return g;
}
// which kind's shapes a unit is drawn with. A crewman on his own has none yet: a rifleman stands in for him
const kindOf = u => (TYPES[u.type].drawn || u.type) + u.side;
export function makeArmy({ scene, low, ground: bare, say = () => {} }) {
  const G = new THREE.Group(),
    kinds = new Map(),
    eye = new V(),
    view = new THREE.Frustum(),
    P = new M4(),
    ball = new THREE.Sphere(),
    // whoever crosses a trench goes up and over its banks
    ground = (x, z) => bare(x, z) + (match?.fence.wires ? bank(match.walls, x, z) : 0);
  G.name = 'army';
  scene.add(G);
  const copies = (made, room, far) =>
    made.map(p => {
      const m = new THREE.InstancedMesh(p.geometry, p.material, room);
      m.count = 0;
      m.visible = false;
      m.castShadow = !low || !far;
      m.receiveShadow = true;
      m.frustumCulled = false;
      m.setColorAt(0, MARK);
      G.add(m);
      return m;
    });
  // brings one kind of unit for one side
  async function bring(type, side) {
    const id = type + side;
    if (kinds.has(id)) return;
    const T = SPECS[side][type],
      K = { type, side, ready: false, men: [], pieces: null, at: 0 };
    kinds.set(id, K);
    const unit = await UNITS[T.ids[side]](),
      scale = low ? [0.45, 0.6] : [1, 1],
      most = (MOST[type] || MOST.house).map((n, i) => n * scale[i]),
      calm = u =>
        u.root.traverse(o => {
          if (o.isMesh) [].concat(o.material).forEach(steady);
        });
    if (T.men) {
      const roles = (unit.meta.roles || ['']).filter((r, i, a) => a.indexOf(r) === i);
      for (const r of roles) {
        const n = (unit.meta.roles || ['']).indexOf(r) + 1,
          u = n === 1 ? unit.build() : unit.build(n),
          gun = type === 'rocket' && n === 1;
        for (const k of ['launcher', 'rocket', 'tool', 'tripod']) if (u[k]) u[k].visible = gun;
        // the rifle's bolt is a few centimetres long: nobody sees it from the command view
        if (u.bolt) u.bolt.visible = false;
        calm(u);
        const names = u.clips.map(c => c.name),
          aim = gun && names.includes('rocket_aim') ? 'rocket_aim' : 'aim',
          list = [
            [aim, 0.3],
            ...Array.from({ length: RUN }, (_, i) => ['run_forward', i / RUN]),
            ['death', 1],
            ...Array.from({ length: BOARD }, (_, i) => ['board', i / BOARD]),
            ['sit', 0],
            ...((T.works || T.heals) && names.includes('work')
              ? Array.from({ length: WORK }, (_, i) => ['work', i / WORK])
              : []),
            ...(T.spot ? [['prone', 0]] : []),
          ];
        // pinned down, two pictures of it so he flinches. A machine gun team also lies down to fire: the gunner behind
        // his gun, the others beside him
        const flat = list.length;
        list.push(['pinned', 0.35], ['pinned', 0.55]);
        const low = type === 'mg' ? list.push(names.includes('suppress') ? ['suppress', 0.1] : ['prone', 0]) - 1 : 0;
        const made = poses(u, list, most);
        K.men.push({ poses: made.map(levels => levels.map((l, i) => copies(l, ROOM.men, i))), flat, low });
        await new Promise(r => setTimeout(r));
      }
      K.muzzle = new V(0.75, 1.4, 0.1);
      // what the men with a bought launcher look like. Made when the side buys it, so a battle without it costs nothing more
      const gun = T.weapons.findIndex(w => w.needs);
      if (gun >= 0 && unit.meta.launcher === 'upgrade')
        K.tube = {
          gun,
          needs: T.weapons[gun].needs,
          poses: null,
          make() {
            this.make = null;
            const u = unit.build();
            u.launcher.visible = true;
            if (u.bolt) u.bolt.visible = false;
            calm(u);
            const list = [
                ['aim', 0.3],
                ...Array.from({ length: RUN }, (_, i) => ['run_forward', i / RUN]),
                ['death', 1],
                ...Array.from({ length: BOARD }, (_, i) => ['board', i / BOARD]),
                ['sit', 0],
                ['rocket_aim', 0],
                ['pinned', 0.35],
                ['pinned', 0.55],
              ],
              made = poses(u, u.rocket ? [...list, ...list.map(([n, t]) => [n, t, true])] : list, most);
            this.gone = u.rocket ? list.length : 0; // from where on the launcher is empty
            const mx = new THREE.AnimationMixer(u.root);
            mx.clipAction(u.clips.find(c => c.name === 'rocket_aim')).play();
            mx.setTime(0);
            u.root.updateMatrixWorld(true);
            this.muzzle = new V().setFromMatrixPosition(u.rocketMuzzle.matrixWorld);
            this.poses = made.map(levels => levels.map((l, i) => copies(l, ROOM.men, i)));
          },
        };
    } else {
      const u = unit.build();
      calm(u);
      if (T.buggy) {
        buggy.prepare(u);
        Object.assign(K, buggy.parts(u));
      }
      const ps = pieces(u, type);
      bricked(ps, u.bed);
      const all = ps.reduce((n, p) => n + tris(p.parts), 0);
      u.root.updateMatrixWorld(true);
      K.feet = T.move === 'vehicle' ? feet(u) : null;
      const mouth = u.muzzle || u.root.getObjectByName('gun_muzzle');
      K.muzzle = mouth ? new V().setFromMatrixPosition(mouth.matrixWorld) : new V(0, 6, 0);
      const second = u.root.getObjectByName('rocket_muzzle');
      K.second = second && new V().setFromMatrixPosition(second.matrixWorld);
      // missiles leave from the raised launcher
      if (type === 'sam') {
        setMoving(u.moving, { doors: 1 });
        u.root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(u.root.getObjectByName('launcher'));
        K.muzzle.set((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2);
        setMoving(u.moving, {});
        u.root.updateMatrixWorld(true);
      }
      K.job = u.job;
      // its mechanics are made now, so that nothing stops when the first vehicle comes
      if (u.crew) {
        await new Promise(r => setTimeout(r));
        const wear = outfit(side ? 'russia' : 'usa');
        lighten(wear, low ? [1900, 600] : [4200, 700]);
        if (type === 'heliport') {
          await new Promise(r => setTimeout(r));
          padKit(side ? 'russia' : 'usa');
        }
        K.crew = u.crew;
      }
      // the same for the people of an airfield, and the way into an AC-130
      if (type === 'airfield') {
        await new Promise(r => setTimeout(r));
        prepare(side ? 'russia' : 'usa', low ? [1900, 600] : undefined);
      }
      if (unit.meta.id === 'ac-130') K.hatch = hatch(u);
      K.pieces = ps.map((p, k) => {
        let parts = p.parts;
        const share =
          p.share === 0
            ? tris(p.parts) / all
            : p.share || (p.speed ? 0.08 : k ? 0.36 : ps.some(q => q.turret) ? 0.64 : 0.8);
        // the first hangar is part of the airfield's own shape
        const first = type === 'airfield' && !k && new THREE.Box3().setFromObject(u.root.getObjectByName('hangar_1')),
          bay = first ? 1 : p.bay;
        const made = {
          ...p,
          bay,
          parts: null,
          levels: most.map((n, i) => {
            const gear = p.gear ? gearParts(u, i, low) : [],
              made = lighter(parts, Math.max(p.wide ? 260 : 120, n * share), u.stripes || 0);
            parts = again(made);
            return copies(join(made, gear), T.house ? ROOM.house : ROOM.vehicle, i);
          }),
        };
        if (bay)
          made.wreck = made.levels.map((l, i) =>
            copies(
              l.map(m => ({ geometry: heap(m.geometry.clone(), first), material: m.material })),
              ROOM.house,
              i,
            ),
          );
        return made;
      });
      if (T.house) {
        K.tall = 0;
        for (const m of K.pieces[0].levels[1]) {
          m.geometry.computeBoundingBox();
          K.tall = Math.max(K.tall, m.geometry.boundingBox.max.y);
        }
      } else {
        const box = new THREE.Box3();
        for (const m of K.pieces[0].levels[1]) {
          m.geometry.computeBoundingBox();
          box.union(m.geometry.boundingBox);
        }
        K.half = [Math.min(-box.min.x, box.max.x), Math.min(-box.min.z, box.max.z)];
      }
      // a turning rotor is mostly a blur
      for (const p of K.pieces)
        if (p.wide) {
          const g = new THREE.CircleGeometry(p.wide / 2, 40);
          if (p.axis.y) g.rotateX(-Math.PI / 2);
          if (p.axis.x) g.rotateY(Math.PI / 2);
          g.translate(p.pivot.x, p.pivot.y, p.pivot.z);
          p.blur = new THREE.InstancedMesh(
            g,
            new THREE.MeshBasicMaterial({
              color: '#2a2620',
              transparent: true,
              opacity: 0.17,
              fog: false,
              side: THREE.DoubleSide,
              depthWrite: false,
            }),
            ROOM.vehicle,
          );
          p.blur.count = 0;
          p.blur.frustumCulled = false;
          p.blur.renderOrder = 4;
          const all = p.blur;
          all.onBeforeRender = (r, s) => {
            if (s.overrideMaterial) all.count = 0;
          };
          G.add(all);
        }
      // the real one, for whichever is closest to the camera. Phones keep the lighter copy
      if (!low && !T.house) {
        K.full = u;
        u.root.visible = false;
        u.root.matrixAutoUpdate = false;
        u.root.traverse(o => {
          if (o.isMesh) o.castShadow = o.receiveShadow = true;
        });
        G.add(u.root);
      }
    }
    if (unit.meta.versions && !T.men) {
      K.meta = unit.meta;
      K.looks = {};
    }
    K.ready = true;
  }
  // how the unit looks when it is damaged, destroyed or half-built, for the units that have it. The files are fetched when
  // the first of its kind is on the map. Until they are in, the unit looks as it did before
  async function bringLooks(K) {
    K.asked = true;
    for (const name of K.meta.versions)
      try {
        const { pieces: list, shapes, rise } = await loadLook(K.meta, name),
          room = SPECS[K.side][K.type].house ? ROOM.house : ROOM.vehicle;
        for (const s of shapes) steady(s.material);
        // the blur of a turning rotor is the one the unit has as new
        const blurs = K.pieces.filter(p => p.blur).map(p => p.blur);
        const made = list.map((p, i) => ({
          turret: p.turret,
          axis: p.turret ? UP : p.axis && new V(...p.axis),
          speed: p.speed,
          pace: p.pace,
          blur: p.wide && blurs.shift(),
          shut: p.shut,
          pivot: p.pivot && new V(...p.pivot),
          ...DOOR[p.door],
          ...(p.load && LOAD),
          chain: p.chain,
          slot: p.slot,
          levels: [low ? 1 : 0, 2].map((level, far) =>
            copies(
              shapes.filter(s => s.piece === i && s.level === level),
              room,
              far,
            ),
          ),
        }));
        if (rise) for (const p of [...made, ...K.pieces]) p.span = rise;
        K.looks[name] = made;
        await new Promise(r => setTimeout(r, 30));
      } catch (e) {
        console.warn('look left out:', K.type, name, e);
      }
  }
  // its name, or nothing for the unit as it was made
  const lookNow = (u, K, l) => {
    if (!K.looks || u.sold) return '';
    const T = spec(u),
      // an aircraft that was shot down burns while it falls, and is a wreck once it has hit the ground
      falls = !alive(u) && T.move === 'air' && l.up > (T.plane ? 0 : 0.7),
      name =
        u.built < 1
          ? 'Half-built'
          : !alive(u) && !falls
            ? 'Destroyed'
            : falls || u.health < T.health * HURT
              ? 'Damaged'
              : '';
    return K.looks[name] ? name : '';
  };
  // FIRST models are waited for before the battle is shown
  const LIST = KINDS.flatMap(t => [
      [t, 0],
      [t, 1],
    ]),
    FIRST = 4;
  const load = async (type, side) => {
    try {
      await bring(type, side);
    } catch (e) {
      console.warn('unit left out:', type, side, e);
      say('Some units did not load');
    }
    await new Promise(r => setTimeout(r, 20));
  };
  const ready = (async () => {
    for (const [t, s] of LIST.slice(0, FIRST)) await load(t, s);
    (async () => {
      for (;;) {
        const has = ([t, s]) => kinds.has(t + s),
          // a hangar has no model of its own: its airfield draws it
          u = match?.units.find(u => !u.field && !kinds.has(kindOf(u))),
          next = u ? [TYPES[u.type].drawn || u.type, u.side] : LIST.find(l => !has(l));
        if (!next) return;
        await load(...next);
        await new Promise(r => setTimeout(r, low ? 250 : 60));
      }
    })();
  })();
  // scaffolding: poles and boards, all copies of two boxes
  const box = (w, h, d) => {
      const g = new THREE.BoxGeometry(w, h, d);
      g.translate(0, h / 2, 0);
      return g;
    },
    frame = (g, colour, n) => {
      const m = new THREE.InstancedMesh(
        g,
        new THREE.MeshStandardMaterial({ color: colour, roughness: 0.75, metalness: colour === '#8b7550' ? 0 : 0.4 }),
        n,
      );
      m.count = 0;
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      G.add(m);
      return m;
    },
    poles = frame(box(0.09, 1, 0.09), '#77716a', 1800),
    boards = frame(box(1, 0.06, 0.7), '#8b7550', 1800);
  function scaffold(u, l, K) {
    const [L, W] = spec(u).house,
      high = Math.min(K.tall * 0.92, 1.2 + u.built * K.tall),
      c = Math.cos(u.turn),
      s = Math.sin(u.turn),
      put = (m, a, b, y, sx, sy, turn) => {
        if (m.count >= 1800) return;
        A.makeRotationY(u.turn + turn).setPosition(u.x + a * c + b * s, l.gy + y, u.z - a * s + b * c);
        m.setMatrixAt(m.count++, A.scale(X.set(sx, sy, 1)));
      };
    for (const [len, off, side] of [
      [L, W / 2 + 0.5, 0],
      [W, L / 2 + 0.5, 1],
    ]) {
      const n = Math.round(len / 2.6),
        gap = len / n;
      for (const e of [-1, 1])
        for (let i = 0; i <= n; i++) {
          const t = (i - n / 2) * gap;
          for (const o of [0, 0.75]) {
            const [a, b] = side ? [e * (off + o), t] : [t, e * (off + o)];
            put(poles, a, b, -0.2, 1, high + 1.2, 0);
          }
          if (i < n)
            for (let y = 1.9; y < high; y += 2) {
              const m = t + gap / 2,
                [a, b] = side ? [e * (off + 0.38), m] : [m, e * (off + 0.38)];
              put(boards, a, b, y, gap, 1, side ? Math.PI / 2 : 0);
            }
        }
    }
  }

  let match = null,
    looks = new Map(),
    dead = [],
    time = 0;
  const bind = m => {
    for (const l of looks.values()) if (l.crews) sendHome(l);
    match = m;
    looks = new Map();
    dead = [];
  };
  // before each step of the match: remember where everything was, to draw smoothly in between
  const remember = () => {
    for (const u of match.units) {
      u.px = u.x;
      u.pz = u.z;
      u.pturn = u.turn;
      u.paim = u.aim;
      u.palt = u.alt;
    }
  };
  const A = new M4(),
    B = new M4(),
    C = new M4(),
    X = new V(),
    Y = new V(),
    Z = new V(),
    pos = new V();
  // stands a vehicle, or a soldier lying down, on the slope under it
  function stand(l, x, z, turn, half, wide) {
    const c = Math.cos(turn),
      s = Math.sin(turn),
      f = ground(x + c * half, z - s * half),
      b = ground(x - c * half, z + s * half),
      r = ground(x + s * wide, z + c * wide),
      q = ground(x - s * wide, z - c * wide);
    X.set(c, (f - b) / (2 * half), -s).normalize();
    Z.set(s, (r - q) / (2 * wide), c).normalize();
    Y.crossVectors(Z, X).normalize();
    Z.crossVectors(X, Y);
    return l.makeBasis(X, Y, Z).setPosition(x, (f + b + r + q) / 4, z);
  }
  // the levers of a unit. slot: which hangar a door belongs to
  const NONE = {},
    levers = (u, l, slot) =>
      u.type === 'airfield'
        ? { doors: u.doors?.[slot - 1] || 0 }
        : u.type === 'carrier'
          ? { doors: u.door || 0 }
          : TYPES[u.type].plane
            ? { gear: l.gear || 0, bays: Math.max(l.bays || 0, l.loading || 0), doors: l.loading || 0 }
            : u.type === 'sam'
              ? l.job || {}
              : l.job || NONE;
  // whether a place is on the concrete of this airfield
  const overField = (h, x, z) => {
    if (!h) return false;
    const [long, wide] = spec(h).house,
      c = Math.cos(h.turn),
      s = Math.sin(h.turn);
    return Math.abs((x - h.x) * c - (z - h.z) * s) < long / 2 && Math.abs((x - h.x) * s + (z - h.z) * c) < wide / 2;
  };
  // where a plane is and how it lies in the air. On and just above its airfield it follows the concrete, higher up the ground below
  function plane(u, l, x, z, turn, dt, part) {
    const T = spec(u),
      on = alive(u),
      h = match.byId.get(u.home),
      alt = (u.palt ?? u.alt) + (u.alt - (u.palt ?? u.alt)) * part,
      near = h && (on || overField(h, x, z)) ? Math.max(0, 1 - alt / 45) : 0;
    if (h && near) l.gy += (floorOf(h) + TOP + 0.02 - l.gy) * near;
    l.up = alt;
    l.y = l.gy + alt;
    const down = ['ready', 'open', 'shut', 'out', 'roll', 'brake', 'back', 'rearm', 'final'].includes(u.phase),
      v = Math.max(20, u.speed || 0);
    if (on) {
      ease(l, 'gear', down || (u.phase === 'climb' && alt < 7) ? 0 : 1, dt, 2.6);
      const fires =
        !down &&
        T.weapons.some((w, i) => w.kind !== 'burst' && w.kind !== 'shell' && u.cool[i] > Math.max(0, w.reload - 2.2));
      ease(l, 'bays', fires ? 1 : 0, dt, 0.7);
      if (u.phase === 'rearm') ease(l, 'loading', rearms(u) > HATCH ? 1 : 0, dt, 2.5);
      else l.loading = 0;
    }
    const soft = 1 - Math.exp(-dt * 3.5),
      yaw = u.phase === 'air' || u.phase === 'base' || u.phase === 'final' ? u.yaw || 0 : 0,
      bank = Math.max(-1.15, Math.min(1.15, yaw * (u.type === 'giant' ? 2.2 : 1.05)));
    l.roll = bank - (l.bank || 0);
    l.bank = (l.bank || 0) + l.roll * soft;
    // nose up to leave the ground, and just before the wheels touch
    const nose =
      u.phase === 'roll'
        ? Math.max(0, (u.speed - (u.type === 'giant' ? 44 : 50)) / 60)
        : u.phase === 'final'
          ? 0.05 + 0.1 * Math.max(0, 1 - alt / 9)
          : u.phase === 'brake'
            ? Math.max(0, (u.speed - 38) / 200)
            : Math.atan2(u.vy || 0, v);
    l.pull = Math.max(-1, Math.min(1, (nose - (l.pitch || 0)) * 6));
    l.pitch = (l.pitch || 0) + (nose - (l.pitch || 0)) * soft;
    if (!on && alt > 0.5) {
      l.bank += dt * 2.6;
      l.pitch = Math.max(-0.7, l.pitch - dt * 0.3);
    } else if (!on) {
      l.bank *= 0.8;
      l.pitch *= 0.8;
    }
    l.m.makeRotationY(turn).multiply(TURN.makeRotationZ(l.pitch)).multiply(TURN.makeRotationX(-l.bank));
    if (l.pitch > 0 && alt < 4) l.y += l.pitch * (u.type === 'giant' ? 5 : 2.2) * Math.min(1, l.pitch * 8) * 0.4;
    l.m.setPosition(x, l.y, z);
  }
  // how high above the ground a helicopter stands: on the pad of a heliport its wheels are on the concrete
  const wheels = (u, l) => {
    const h = u.order.kind === 'rearm' && match.byId.get(u.order.port),
      p = h && h.type === 'heliport' && looks.get(h.id),
      crew = p && kinds.get(h.type + h.side)?.crew;
    return crew && p.gy !== undefined ? p.gy + (crew.pad?.y ?? crew.floor) - l.gy : u.spot ? 0 : 0.3;
  };
  const lookOf = u => {
    let l = looks.get(u.id);
    if (!l) {
      l = { m: new M4(), x: NaN, men: null, run: 0, spin: 0, up: 0 };
      looks.set(u.id, l);
    }
    // a piece of wall is drawn by wallview.js, and never moves
    if (u.piece) Object.assign(l, { X: u.x, y: ground(u.x, u.z), Z: u.z });
    return l;
  };

  // an airfield covers so much ground that it stands on the highest point under it. Its sides reach further down than that
  const floorOf = h => {
    if (h.floor === undefined || h.fx !== h.x || h.fz !== h.z || h.ft !== h.turn) {
      const [l, w] = TYPES.airfield.house,
        c = Math.cos(h.turn),
        s = Math.sin(h.turn);
      let y = -1e9;
      for (let i = 0; i <= 12; i++)
        for (let j = 0; j <= 18; j++) {
          const a = (i / 12 - 0.5) * l,
            b = (j / 18 - 0.5) * w;
          y = Math.max(y, ground(h.x + a * c + b * s, h.z - a * s + b * c));
        }
      h.floor = y - 0.05;
      h.fx = h.x;
      h.fz = h.z;
      h.ft = h.turn;
    }
    return h.floor;
  };
  const [MA, MB] = TYPES.airfield.mid,
    shiftField = new M4().makeTranslation(-MA, 0, -MB);
  // how far each lever of a unit is pulled now, eased for the ones the match doesn't count
  const ease = (l, k, to, dt, time) =>
    (l[k] = (l[k] ?? to) + Math.max(-dt / time, Math.min(dt / time, to - (l[k] ?? to))));
  const HUNG = new M4(),
    TURN = new M4();
  function hung(base, chain, set) {
    HUNG.copy(base);
    for (const { h, pivot: p, axis } of chain)
      if (h.slide) {
        const d = angleOf(h, set);
        HUNG.multiply(TURN.makeTranslation(axis.x * d, axis.y * d, axis.z * d));
      } else
        HUNG.multiply(TURN.makeTranslation(p.x, p.y, p.z))
          .multiply(TURN.makeRotationAxis(axis, (angleOf(h, set) * Math.PI) / 180))
          .multiply(TURN.makeTranslation(-p.x, -p.y, -p.z));
    return HUNG;
  }
  // a repair bay at work: its doors stand open, its crane goes round, and somebody welds on the vehicle inside. A hook
  // never comes down on a high vehicle
  const LOW = ['tank', 'carrier', 'truck'];
  // its mechanics: three men who are drawn while a vehicle is in the bay and the camera is near. They are not in the match.
  // Tanks have their engine at the back, which is the end near the workshop, and the others at the front
  function mechanics(h, l, K, dt, guest) {
    let c = l.crew;
    if (!alive(h) || !(l.d < MID) || !l.shown || !(c || guest)) {
      if (c) c.group.visible = false;
      if (c && !(guest && alive(h))) {
        G.remove(c.group);
        c.free();
        l.crew = null;
      }
      return false;
    }
    if (!c) {
      c = l.crew = new Crew(K.crew, h.side ? 'russia' : 'usa', { light: true });
      c.group.matrixAutoUpdate = false;
      G.add(c.group);
    }
    c.group.matrix.copy(l.m);
    c.group.updateMatrixWorld(true);
    c.group.visible = true;
    c.detail(l.d < 60 ? 0 : 1);
    const left = readyIn(match, h),
      due = left || soon(match, h),
      short = !left && due > 0 && due < 24,
      q = guest && looks.get(guest.id),
      Q = guest && kinds.get(guest.type + guest.side);
    // the camera came back in the middle of the work: everybody is where he would be by now
    const away = match.t - (l.crewAt ?? -9) > 3;
    l.crewAt = match.t;
    if (away) c.home();
    if ((left || short) && (c.guest !== guest.id || away) && !c.out && Q?.half && q?.m) {
      c.guest = guest.id;
      const seen = Q.pieces.map(p => p.levels[0]).flat();
      // where it will stand, when it is still on its way
      const place = left
        ? q.m
        : l.m
            .clone()
            .multiply(new M4().makeRotationY(Math.PI).setPosition(K.crew.lane[0], K.crew.floor, K.crew.lane[1]));
      // whatever stands in for the vehicle, its shape is the lighter copy
      const all = seen.map(m => {
        const o = new THREE.Mesh(m.geometry, m.material);
        o.matrixWorld.copy(place);
        return o;
      });
      c.begin(
        feel(all, l.m, K.crew.lane[1] + 3.2),
        Q.half[0] * 2,
        guest.type === 'tank' ? 1 : -1,
        due,
        short,
        Q.half[1],
      );
      if (away && left) c.jump(left);
    }
    if (!guest) c.guest = 0;
    return c.update(dt, {
      on: (left > 0 || (c.quick && due > 0)) && c.guest === guest?.id,
      left: due,
      here: left > 0,
      doors: l.job.doors,
    });
  }
  const sendHome = l => {
    G.remove(l.crews.group);
    l.crews.free();
    l.crews = null;
  };
  // seconds until a plane in its hangar is ready
  const rearms = u => (1 - u.t) * REARM.plane * (match.sides[u.side].low ? 2 : 1);
  // the ground crews of an airfield, beside each hangar with a plane that the camera is near. They are not in the match
  function groundCrew(h, l, dt) {
    const list = [];
    if (alive(h) && l.shown && !(h.built < 1))
      for (const u of based(match, h)) {
        const q = lookOf(u),
          mid = u.slot === 5 ? HALL.z : hangarZ(u.slot),
          [x, z] = onField(h, 0, mid),
          d = Math.hypot(x - eye.x, l.gy - eye.y, z - eye.z);
        if (d > MID) continue;
        // where it is on the airfield's own plan
        pos.setFromMatrixPosition(q.m).applyMatrix4(B.copy(l.m).invert());
        // the airfield, its own hangar and the plane
        const hp = h.health + u.health + (match.byId.get(h.sheds?.[u.slot])?.health || 0);
        if (hp < (q.hp ?? hp) - 0.5) q.hit = match.t;
        q.hp = hp;
        const left = u.phase === 'rearm' ? rearms(u) : 0,
          K = kinds.get(u.type + u.side);
        list.push({
          slot: u.slot,
          type: spec(u).ids[u.side],
          d,
          hatch: K?.hatch,
          whole: K?.close === u,
          since: left ? (u.t / (1 - u.t)) * left : 0,
          now: {
            phase: u.phase,
            door: h.doors?.[u.slot - 1] || 0,
            left,
            x: pos.x,
            z: pos.z - mid,
            parked: u.phase === 'rearm',
            alarm: match.t - (q.hit ?? -99) < 8,
            visitor: u.slot === 1 && !!h.visitor,
          },
        });
      }
    // nobody near, or the camera was away for a while: then they are put where they would be by now
    if (l.crews && (!list.length || match.t - l.crewsAt > 3)) sendHome(l);
    if (!list.length) return false;
    l.crewsAt = match.t;
    if (!l.crews) {
      l.crews = new FieldCrew(h.side ? 'russia' : 'usa', { light: true });
      l.crews.group.matrixAutoUpdate = false;
      G.add(l.crews.group);
    }
    l.crews.group.visible = true;
    l.crews.group.matrix.copy(l.m);
    l.crews.group.updateMatrixWorld(true);
    // only the nearest hangar gets the finer bodies
    list.sort((a, b) => a.d - b.d).forEach((e, i) => (e.level = i || e.d > 60 ? 1 : 0));
    return l.crews.update(dt, list);
  }
  // the ground crew of a heliport: three people, drawn while a helicopter lands or stands there and the camera is near. Not in the match
  function padCrew(h, l, K, dt) {
    const s = (l.job ||= { doors: 0 }),
      was = s.doors,
      L = alive(h) ? landing(match, h) : null,
      H = L && kinds.get(L.unit.type + L.unit.side),
      due = !!L && L.left < REARM.helicopter + LEAD && !!CRAFT[spec(L.unit).ids[h.side]];
    let c = l.crew;
    ease(s, 'doors', h.open > 0 || c?.out || due ? 1 : 0, dt, 1.6);
    if (!alive(h) || !(l.d < MID) || !l.shown || !(c || due)) {
      if (c) {
        G.remove(c.group);
        c.free();
        l.crew = null;
      }
      return s.doors !== was;
    }
    const fresh = !c || match.t - (l.crewAt ?? -9) > 3;
    if (!c) {
      c = l.crew = new PadCrew(K.crew, h.side ? 'russia' : 'usa', { light: true });
      c.group.matrixAutoUpdate = false;
      G.add(c.group);
    }
    l.crewAt = match.t;
    c.group.matrix.copy(l.m);
    c.group.updateMatrixWorld(true);
    c.detail(l.d < 60 ? 0 : 1);
    // where its side is, measured on the lighter copy as it will stand on the pad
    if (due && c.guest !== L.unit.id && H?.ready && H.pieces) {
      c.guest = L.unit.id;
      const [x, z] = spec(h).door[h.side],
        place = l.m.clone().multiply(new M4().makeTranslation(x, K.crew.pad?.y ?? K.crew.floor, z)),
        all = H.pieces
          .filter(p => !p.wide)
          .flatMap(p => p.levels[0])
          .map(m => {
            const o = new THREE.Mesh(m.geometry, m.material);
            o.matrixWorld.copy(place);
            return o;
          });
      c.skin = feel(all, l.m, z + 4);
    }
    if (!due) c.guest = 0;
    if (fresh) {
      // the camera came in the middle of it: everybody is where they would be by now
      c.reset();
      const stay = REARM.helicopter,
        since = due ? stay + LEAD - L.left : 0;
      if (since > 1) c.catchUp(since, t => ({ on: true, here: t >= LEAD, left: stay + LEAD - t }));
    }
    const busy = c.update(dt, {
      on: due,
      here: !!L?.here,
      left: L?.left ?? 0,
      doors: s.doors,
      alarm: match.t - (h.hurt ?? -9) < 5,
    });
    return busy || s.doors !== was;
  }
  function mending(h, l, K, dt) {
    const v = alive(h) && h.open > 0 ? match.byId.get(h.guest) : null,
      near = alive(h) ? guest(match, h) : null,
      s = (l.job ||= { doors: 0 });
    const was = s.doors;
    ease(s, 'doors', v || near || l.crew?.out ? 1 : 0, dt, 1.6);
    const busy = K.crew && dt ? mechanics(h, l, K, dt, near) : false,
      crew = l.crew?.group.visible ? l.crew : null,
      moved = crane(s, dt, K.job, !!v && (!K.job.over || LOW.includes(v.type))) || s.doors !== was || busy;
    // sparks come from the mechanic with the torch. From too far away to see him, they come by themselves
    const torch = crew && l.lod === 0 ? crew.spark(X) : null;
    if (torch && v && v.health < spec(v).health) {
      const a = l.m.elements;
      api.weld?.(torch.x, torch.y, torch.z, a[8], a[10], dt);
    } else if (!crew && v && dt && l.shown && v.health < spec(v).health) weld(v, dt);
    return moved;
  }
  // somebody welds on a vehicle. In a repair bay on one side, then on the other. Engineers in the field, on their side
  function weld(v, dt, by) {
    const q = looks.get(v.id),
      V = kinds.get(v.type + v.side);
    if (!q?.shown || !V?.half || time % 3.4 >= 2.4) return;
    const n = (time / 3.4) | 0,
      c = Math.cos(q.turn),
      t = Math.sin(q.turn),
      side = by ? Math.sign((by.x - v.x) * t + (by.z - v.z) * c) || 1 : n % 2 ? 1 : -1,
      a = [0.3, -0.4, 0.05][n % 3] * V.half[0],
      b = side * V.half[1] * (by ? 1.08 : 0.97); // in the open it has to be clear of the skirts to be seen
    api.weld?.(q.X + a * c + b * t, q.y + 0.75 + (n % 4) * 0.16, q.Z - a * t + b * c, side * t, side * c, dt);
  }
  // k of the way along the points P, from 0 to 1: [place, way he looks]
  function onWay(P, k) {
    const L = P.slice(1).map((p, n) => Math.hypot(p[0] - P[n][0], p[1] - P[n][1], p[2] - P[n][2]));
    let d = k * L.reduce((a, b) => a + b),
      n = 0;
    while (n < L.length - 1 && d > L[n]) d -= L[n++];
    const t = Math.min(1, d / L[n]),
      p = P[n].map((v, q) => v + (P[n + 1][q] - v) * t);
    return [p, facing(P[n + 1][0] - P[n][0], P[n + 1][2] - P[n][2])];
  }
  // one soldier on his way in or out, k from 0 on the ground to 1 on his seat, on the vehicle's own plan. Returns
  // [place, way he looks, what he does]
  function walkIn(v, i, k) {
    const { way, seats } = (v.type === 'lift' ? DOORWAY : CABIN)[v.side],
      s = seats[i % 6];
    if (k >= 1) return [s.slice(0, 3), s[3], 'sit'];
    const [p, turn] = onWay([...way, [s[0], s[1], s[2] * 0.55]], k);
    const outside = p[0] < -4.4 || p[2] < -1.6; // behind a ramp, or beside a helicopter
    return [p, turn, outside ? 'walk' : 'climb'];
  }
  // the same on a light helicopter, for seat h of HOP
  function hopIn(h, k) {
    if (k >= 1) return [h.seat, h.look, 'sit'];
    const [p, turn] = onWay([...h.way, h.seat], k);
    return [p, turn, p[1] > 0.02 ? 'climb' : 'walk'];
  }

  const buys = (s, what) =>
    match.sides[s].has.has(what) || match.units.some(u => u.side === s && alive(u) && u.queue?.includes(what));
  // the pictures of soldier i of a squad, and where in them to start: with a launcher, loaded or empty, or without
  function manOf(K, u, i) {
    const q = K.tube,
      w = q?.poses && spec(u).weapons[q.gun];
    if (!w || i >= w.by || locked(u, w)) return [K.men[Math.min(i, K.men.length - 1)].poses, 0, false];
    const full = i >= carriers(u, w) - (primed(u, q.gun) ? u.clip[q.gun] : 0);
    return [q.poses, full ? 0 : q.gone, full];
  }
  // a launcher comes up when its rocket can hurt what the squad is firing at, and stays up a moment after the shot
  // who stands where in a house: at the windows that look at the enemy first, and spread out when there is none
  function posted(l, u, posts, foe) {
    const key = u.house + ' ' + (foe?.id || 0);
    if (l.postKey === key) return l.post;
    l.postKey = key;
    const w = foe && Math.hypot(foe.x - u.x, foe.z - u.z),
      used = [];
    l.post = [];
    for (let i = 0; i < Math.min(posts.length, spec(u).men); i++) {
      let best = null,
        top = -1e9;
      posts.forEach((p, n) => {
        if (used.includes(p)) return;
        const near = Math.min(9, ...used.map(q => Math.hypot(p.x - q.x, p.z - q.z) + Math.abs(p.y - q.y))),
          s =
            near * 0.12 +
            (foe ? 2 * (((foe.x - u.x) * p.dx + (foe.z - u.z) * p.dz) / w) : 0) -
            ((n * 7 + u.id) % 5) * 0.01;
        if (s > top) {
          top = s;
          best = p;
        }
      });
      used.push(best);
      l.post.push(best);
    }
    // fewer openings than men: the others stand beside them
    for (let i = 0; l.post.length < spec(u).men; i++) {
      const p = l.post[i];
      l.post.push({ ...p, x: p.x - p.dz * 0.8, z: p.z + p.dx * 0.8 });
    }
    return l.post;
  }
  const raised = (K, u, i, k, full) => {
    const t = K.tube?.poses && !u.speed && k.go < 0.3 && match.byId.get(u.target),
      w = t && spec(u).weapons[K.tube.gun];
    return !!w && i < w.by && !locked(u, w) && (full || match.t - k.fired < 1.2) && harm(u, w, t) > 0;
  };
  function update(camera, dt, part, side) {
    if (!match) return false;
    time += dt;
    eye.setFromMatrixPosition(camera.matrixWorld);
    view.setFromProjectionMatrix(P.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    let moving = false;
    poles.count = boards.count = 0;
    for (const K of kinds.values()) {
      K.close = null;
      K.cd = NEAR;
      const zero = ls => ls.forEach(l => l.forEach(m => ((m.count = 0), (m.userData.whole = -1))));
      if (!K.ready) continue;
      K.pieces?.forEach(p => {
        zero(p.levels);
        if (p.wreck) zero(p.wreck);
        if (p.blur) p.blur.count = 0;
      });
      for (const n in K.looks) K.looks[n].forEach(p => zero(p.levels));
      K.men.forEach(k => k.poses.forEach(zero));
      K.tube?.poses?.forEach(zero);
    }
    // copies that are changing go behind the others in each mesh. way and part: see fade.js
    const later = [],
      put = (ms, m, tint, way = GO, part = 0) => {
        if (way !== GO || part > 0) {
          later.push([ms, m.clone(), tint, way, part]);
          return;
        }
        for (const i of ms) {
          if (i.count >= i.instanceMatrix.count) continue;
          i.setMatrixAt(i.count, m);
          i.setColorAt(i.count, tint);
          i.count++;
        }
      };
    for (const K of kinds.values())
      if (K.ready && K.tube?.make && buys(K.side, K.tube.needs)) {
        const { tube } = K;
        if (!tube.soon) {
          tube.soon = true;
          setTimeout(() => tube.make?.(), 50);
        }
      }
    const wrecks = match.units.filter(
      u => !alive(u) && !spec(u).house && !spec(u).men && match.t - u.died < LIE + FADE,
    );
    wrecks.sort((a, b) => b.died - a.died);
    for (const u of wrecks.slice(WRECKS)) lookOf(u).end ??= match.t;
    for (const u of match.units) {
      const T = spec(u),
        K = kinds.get(kindOf(u)),
        l = lookOf(u),
        on = alive(u),
        look = K?.ready ? lookNow(u, K, l) : '',
        // how far a wreck or a ruin has faded
        fade =
          on || u.sold
            ? 0
            : (match.t - Math.min(l.end ?? Infinity, u.died + (T.house ? (T.rubble ?? RUIN) : LIE))) / FADE,
        gone = !on && (u.sold ? match.t - u.died > 4 : fade >= 1);
      if ((l.fade = fade) > 0 && !gone) moving = true;
      if (l.crews) l.crews.group.visible = false;
      if (u.px === undefined) {
        u.px = u.x;
        u.pz = u.z;
        u.pturn = u.turn;
        u.paim = u.aim;
      }
      {
        const x = u.px + (u.x - u.px) * part,
          z = u.pz + (u.z - u.pz) * part,
          turn = u.pturn + wrap(u.turn - u.pturn) * part;
        if (T.house || T.men) {
          l.X = x;
          l.Z = z;
          l.turn = turn;
        } else trail(l, x, z, turn, dt);
      }
      const x = l.X,
        z = l.Z,
        turn = l.turn;
      l.aim = u.paim + wrap(u.aim - u.paim) * part;
      if (l.gy === undefined || x !== l.gx || z !== l.gz) {
        l.gx = x;
        l.gz = z;
        l.gy = u.type === 'airfield' ? floorOf(u) : ground(x, z);
      }
      if (T.plane) {
        plane(u, l, x, z, turn, dt, part);
        if (on && u.phase !== 'ready') moving = true;
      } else {
        const want = T.height
          ? on
            ? u.alt + Math.sin(time * 0.9 + u.id) * 0.5 * Math.min(1, u.alt / 12) + Math.max(0, wheels(u, l) - u.alt)
            : 0.6
          : 0;
        l.up =
          l.first === undefined
            ? T.height && !T.spy && match.t - u.born < 2 && u.born > 0
              ? 0.3
              : want
            : on
              ? l.up + (want - l.up) * Math.min(1, dt * 4)
              : Math.max(want, l.up - dt * (l.fall = (l.fall || 4) + dt * 22));
        l.first = 1;
        l.y = l.gy + l.up;
      }
      const works =
        K?.ready &&
        (K.job || K.crew) &&
        u.built !== 0 &&
        !(u.built < 1) &&
        (u.type === 'heliport' ? !!dt && padCrew(u, l, K, dt) : mending(u, l, K, dt));
      if (dt && on && match.t - u.patched < 0.3) {
        weld(u, dt, match.byId.get(u.patcher));
        moving = true;
      }
      // the launcher of an air defence site stands up while it has something to shoot at
      if (u.type === 'sam') {
        const s = (l.job ||= { doors: 0 }),
          was = [s.doors, s.aim];
        ease(s, 'doors', on && u.target ? 1 : 0, dt, 2);
        s.aim = swing(s.aim, l.aim - l.turn, dt);
        if (s.doors !== was[0] || s.aim !== was[1] || u.target) moving = true;
      }
      l.seen = (u.side === side || (on ? drawn(match, u, side) : !gone)) && !(on && u.in && T.plane);
      if (K?.looks && !K.asked) bringLooks(K);
      if (!K?.ready || !l.seen || gone) {
        l.shown = false;
        continue;
      }
      const d = (l.d = Math.hypot(x - eye.x, l.y - eye.y, z - eye.z));
      ball.center.set(x, l.y + 2, z);
      ball.radius = T.house ? (u.type === 'airfield' ? 100 : 26) : T.men ? 9 : 14;
      l.shown = d < (T.house ? 1500 : T.plane ? 900 : GONE) && view.intersectsSphere(ball);
      if (!l.shown) {
        if (!T.men) continue;
      }
      const lod = d < MID ? 0 : 1;
      if (T.men) {
        // each soldier walks to his own place in the wedge, so a squad bends round corners
        const c = Math.cos(turn),
          s = Math.sin(turn),
          n = men(u);
        l.men ||= MEN.slice(0, T.men).map(([a, b], i) => ({
          x: x + a * c + b * s,
          z: z - a * s + b * c,
          turn,
          go: 0,
          run: i * 0.27,
        }));
        // inside a vehicle, or on the way in or out
        if (u.in || u.boarding) {
          const v = match.byId.get(u.in || u.boarding.v),
            L = v && looks.get(v.id);
          if (v && spec(v).garrison) {
            // a building: in at the door on foot. Inside, only those with a post in the open are drawn
            const posts = u.in && L?.shown ? spec(v).posts : null,
              b = u.boarding,
              [a, z2] = spec(v).stand[v.side],
              door = at(v, a * 0.6, z2);
            moving = true;
            for (let i = 0; i < n; i++) {
              const k = l.men[i];
              let pose = 0;
              if (posts) {
                const p = posts[i];
                if (!p) continue;
                [k.x, k.z] = at(v, p[0], p[1]);
                k.turn = i ? v.turn : (L.aim ?? v.turn);
                A.makeRotationY(k.turn).setPosition(k.x, L.gy + p[2], k.z);
              } else {
                if (!b) continue;
                const q = Math.max(0, Math.min(1, ((b.t + part * 0.1) / spec(v).enter) * n - i)),
                  f = b.out ? 1 - q : q;
                if (f >= 1) continue;
                k.x = u.x + (door[0] - u.x) * f;
                k.z = u.z + (door[1] - u.z) * f + (f ? 0 : (i - 2) * 0.8);
                if (q > 0 && q < 1) pose = 1 + ((((time * 1.6 + i * 0.4) % 1) * RUN) | 0);
                k.turn = facing(door[0] - u.x, door[1] - u.z) + (b.out ? Math.PI : 0);
                A.makeRotationY(k.turn).setPosition(k.x, ground(k.x, k.z) - 0.01, k.z);
              }
              put(K.men[Math.min(i, K.men.length - 1)].poses[pose][lod], A, MARK);
            }
            continue;
          }
          // those on a helicopter's benches are outside, so they are drawn in flight too
          if (!L?.shown || (u.in && !spec(v).bench && !(v.door > 0))) {
            l.men.forEach(k => {
              k.x = x;
              k.z = z;
            });
            continue;
          }
          const b = u.boarding,
            seat = u.in
              ? v.riders.slice(0, v.riders.indexOf(u.id)).reduce((a, id) => a + spec(match.byId.get(id)).men, 0)
              : v.riders.reduce((a, id) => a + spec(match.byId.get(id)).men, 0);
          moving = true;
          const hops = HOP[spec(v).ids[v.side]],
            whole = b && hops && passing(u, v, b.out);
          for (let i = 0; i < n; i++) {
            const h = hops?.[(seat + i) % 6],
              // on a light helicopter both sides go at once, the men of each side close behind one another
              rank = h ? hops.slice(seat, seat + i).filter(o => o.s === h.s).length : i,
              since = b ? b.t + part * 0.1 - rank * (h ? whole * 0.15 : EACH) : 0,
              q = b ? Math.max(0, Math.min(1, since / (h ? whole * 0.7 : WALK))) : 1,
              k = b?.out ? 1 - q : q; // out already: he waits where he started
            const [p, way, does] = h ? hopIn(h, k) : walkIn(v, seat + i, k);
            pos.set(...p);
            if (h) {
              if (k <= 0) pos.x -= rank * 0.9;
            } else if (k <= 0) {
              // they wait in a file behind the ramp, or out from the side door
              const side = i % 2 ? 0.7 : -0.7;
              if (v.type === 'lift') {
                pos.x += side;
                pos.z -= i * 1.1;
              } else {
                pos.x -= i * 1.1;
                pos.z = side;
              }
            }
            pos.applyMatrix4(L.m);
            const y = does === 'walk' ? ground(pos.x, pos.z) - 0.01 : pos.y,
              face = v.turn + way + (b?.out && does !== 'sit' ? Math.PI : 0),
              go = time * 2.0 + i * 0.4,
              pose =
                does === 'sit'
                  ? SIT
                  : k <= 0
                    ? 0
                    : does === 'climb'
                      ? CLIMB + (((go % 1) * BOARD) | 0)
                      : 1 + ((((go * 0.8) % 1) * RUN) | 0);
            const m = l.men[i];
            m.x = pos.x;
            m.z = pos.z;
            m.turn = face;
            m.go = 0;
            // one who sits on a bench leans with the helicopter
            if (h && does === 'sit')
              A.makeRotationY(way)
                .setPosition(...p)
                .premultiply(L.m);
            else A.makeRotationY(face).setPosition(pos.x, y, pos.z);
            const [set, from] = manOf(K, u, i);
            put(set[from + pose][lod], A, MARK);
          }
          continue;
        }
        // in a house on the map each has a window or a door of his own
        const posts = u.house && api.house?.(u.house - 1),
          post = posts?.length && posted(l, u, posts, match.byId.get(u.target));
        // in a trench they stand in a row along it
        const dug = u.speed < 0.3 && trench(match, u);
        l.men.forEach((k, i) => {
          if (i >= n) {
            if (!k.dead) {
              k.dead = true;
              const [set, from] = K?.ready ? manOf(K, u, i) : [];
              if (set)
                dead.push({
                  shape: set[from + RUN + 1],
                  i,
                  who: u.id,
                  x: k.x,
                  z: k.z,
                  turn: k.turn + ((i % 3) - 1) * 0.7,
                  t: match.t,
                });
            }
            return;
          }
          // a medic got him up again, or a hospital sent a new man: no body is left where he has only just fallen
          if (k.dead) {
            k.dead = false;
            dead = dead.filter(d => d.who !== u.id || d.i !== i || match.t - d.t > 15);
          }
          const [a, b] = MEN[i],
            own = post && post[i % post.length],
            on = (i - (n - 1) / 2) * 0.78,
            // first to the way in, then to his window. On the way out he comes down before he goes
            // step: 0 to the door, 1 through it, 2 up to his place
            step = own && k.home === u.house && u.gate ? k.step : own && u.gate ? 0 : 2,
            deep = step === 1 ? 4.4 / Math.max(4.4, Math.hypot(u.x - u.gate[0], u.z - u.gate[1])) : 0,
            gate = step < 2 && [u.gate[0] + (u.x - u.gate[0]) * deep, u.gate[1] + (u.z - u.gate[1]) * deep],
            down = !own && k.up2 > 0.15 && !u.boarding,
            gx = down ? k.x : gate ? gate[0] : own ? own.x : dug ? dug.x + Math.sin(dug.turn) * on : x + a * c + b * s,
            gz = down ? k.z : gate ? gate[1] : own ? own.z : dug ? dug.z + Math.cos(dug.turn) * on : z - a * s + b * c,
            dx = gx - k.x,
            dz = gz - k.z,
            far = Math.hypot(dx, dz),
            most = T.speed * 1.45 * dt;
          if (!own) k.home = 0;
          else {
            k.home = u.house;
            k.step = far > 40 ? 2 : step + (step < 2 && far < 0.8 ? 1 : 0);
          }
          const to = own && !gate ? own.y : 0; // up the stairs, or down a rope
          k.up2 = (k.up2 || 0) + (to - (k.up2 || 0)) * (far > 40 ? 1 : Math.min(1, dt * (own ? 2.5 : 5)));
          if (Math.abs(to - k.up2) > 0.02) moving = true;
          if (far > 40) {
            k.x = gx;
            k.z = gz;
          } else if (far > 0.02 && !u.pinned) {
            const q = Math.min(1, most / far, dt * 4);
            k.x += dx * q;
            k.z += dz * q;
            const v = (far * q) / Math.max(dt, 1e-3);
            k.go += ((v > 0.5 ? 1 : 0) - k.go) * Math.min(1, dt * 9);
            if (v > 0.5) k.turn += wrap(facing(dx, dz) - k.turn) * Math.min(1, dt * 8);
            k.run += (v * dt) / 2.35;
          } else k.go *= 1 - Math.min(1, dt * 9);
          if (k.go < 0.5)
            k.turn +=
              wrap(
                (own
                  ? own.turn + (u.fray ? Math.sin(time * 2 + i * 2) * 1.2 : 0)
                  : u.target
                    ? turn
                    : turn + [0, 0.5, -0.5, 0.9, -0.8][i]) - k.turn,
              ) * Math.min(1, dt * 5);
          if (!l.shown) return;
          if (k.go > 0.1 || u.speed) moving = true;
          // at work: engineers on a building, medics kneeling beside whoever they heal
          const busy =
            ((((T.works && u.order.kind === 'work') || u.healing) && !u.path) || match.t - u.cutting < 0.3) &&
            k.go < 0.3 &&
            K.men[0].poses.length > TOIL;
          if (busy) moving = true;
          const [set, from, full] = manOf(K, u, i),
            man = K.men[Math.min(i, K.men.length - 1)],
            up = !u.pinned && raised(K, u, i, k, full);
          // round a trunk or a bush, not through it
          const [wx, wz] = (!u.house && api.plants?.skirt?.(k.x, k.z, k.turn)) || [k.x, k.z],
            hi = own && !gate ? own.base : ground(wx, wz);
          if (up !== k.up) {
            k.up = up;
            moving = true;
          }
          if (u.pinned) moving = true;
          const pose = u.pinned
            ? (set === man.poses ? man.flat : PINNED) + (((time * 1.7 + i * 0.6) | 0) & 1)
            : up
              ? AIMED
              : k.go > 0.5
                ? 1 + (((((k.run % 1) + 1) % 1) * RUN) | 0)
                : busy
                  ? TOIL + (((((time * 1.1 + i * 1.3) * WORK) / 2) | 0) % WORK)
                  : man.low && lies(u)
                    ? man.low
                    : T.spot && hidden(match, u)
                      ? PRONE
                      : 0;
          // a new pose casts a new shadow
          if (pose !== k.pose) moving = true;
          k.pose = pose;
          // whoever lies follows the slope under him. Upright, he stands straight on any slope
          if (u.pinned || (pose && (pose === man.low || (T.spot && pose === PRONE))))
            stand(A, wx, wz, k.turn, 1.2, 0.35);
          else A.makeRotationY(k.turn).setPosition(wx, hi + (Math.abs(k.up2) > 0.02 ? k.up2 : 0) - 0.01, wz);
          k.y = A.elements[13]; // where he stands, and whether flat, for what night vision shows (ir-marks.js)
          k.low = !!(u.pinned || (pose && (pose === man.low || (T.spot && pose === PRONE))));
          put(set[from + pose][lod], A, MARK);
        });
        continue;
      }
      if (on && (u.speed || (T.move === 'air' && !T.plane) || u.door > 0)) moving = true;
      l.run += u.speed * dt;
      if (!['radar', 'sam', 'tower', 'lab'].includes(u.type)) l.spin += dt * (on ? 1 : (0.25 * Math.max(0, l.up)) / 20);
      else if (on && u.built !== 0 && !(u.built < 1) && !match.sides[u.side].low) {
        l.spin += dt;
        if (!lod) moving = true;
      } // no power: the radar and the fans stand still
      if (T.move === 'air' && look === 'Destroyed') {
        // a wreck lies on the slope. On an airfield it lies on the concrete
        const top = l.y;
        if (T.plane && overField(match.byId.get(u.home), x, z)) l.m.makeRotationY(turn).setPosition(x, top, z);
        else stand(l.m, x, z, turn + (l.twist || 0), 2.6, 1.4);
        l.y = l.m.elements[13];
      } else if (T.plane) {
      } else if (T.move === 'air') {
        const lean = (u.speed / T.speed) * 0.16;
        l.lean = (l.lean || 0) + ((on ? lean : 0.3) - (l.lean || 0)) * Math.min(1, dt * 2);
        if (!on && l.up > 0.7) {
          l.twist = (l.twist || 0) + dt * 3;
          moving = true;
        }
        A.makeRotationY(turn + (l.twist || 0)).multiply(B.makeRotationZ(T.spy ? (on ? 0 : -0.5) : -l.lean));
        if (T.spy && dt) {
          // a drone leans into its turns, up to 35 degrees
          const bank = Math.max(-0.61, Math.min(0.61, (wrap(turn - (l.head ?? turn)) / dt) * 2.2));
          l.head = turn;
          l.bank = (l.bank || 0) + (bank - (l.bank || 0)) * Math.min(1, dt * 1.5);
        }
        if (T.spy) A.multiply(B.makeRotationX(-(l.bank || 0)));
        A.setPosition(x, l.y, z);
        l.m.copy(A);
      } else if (K.feet) {
        if (ride(l, K.feet, ground, dt)) moving = true;
        // bushes give way under it
        if (l.shown && u.speed > 0.3) api.plants?.press?.(l.X, l.Z, turn, T.radius, T.radius * 0.45);
        l.y = l.h;
      } else if (x !== l.x || z !== l.z || turn !== l.t) {
        stand(l.m, x, z, turn, T.house ? 1 : 2.6, T.house ? 1 : 1.4);
        l.x = x;
        l.z = z;
        l.t = turn;
      }
      if (look !== l.looks) {
        // the last sheet is on: nothing is left to dissolve
        if (l.looks !== undefined && !(l.looks === 'Half-built' && u.built >= 1)) {
          l.was = l.looks;
          l.turned = time;
          if (l.shown) api.turned?.(u, look, l);
        }
        l.looks = look;
        moving = true;
      }
      l.blend = l.turned === undefined ? 1 : Math.min(1, (time - l.turned) / BLEND);
      if (l.blend < 1) moving = true;
      if (T.house) {
        // rises as it is built, sinks when it is sold
        const down = on
          ? u.built < 1
            ? (look ? Math.max(0, 1 - u.built / FRAME) : 1 - u.built) * K.tall
            : 0
          : u.sold
            ? Math.max(0, (match.t - u.died) / 3) * K.tall
            : 0;
        if (down || l.down || (look === 'Half-built' && u.built > SHEETS[0])) moving = true;
        l.down = down;
        l.m.makeRotationY(turn).setPosition(x, l.gy - down, z);
        if (u.type === 'airfield') {
          l.m.multiply(shiftField);
          if (u.doors.some(v => v > 0 && v < 1)) moving = true;
          if (dt && groundCrew(u, l, dt)) moving = true;
        }
        if (on && u.built < 1 && !look) scaffold(u, l, K);
        if (u.open > 0 !== l.open) {
          l.open = u.open > 0;
          moving = true;
        }
        if (works && !lod) moving = true;
      }
      if (K.full && on && !look && l.blend >= 1 && d < K.cd) {
        K.close = u;
        K.cd = d;
      }
      l.lod = lod;
    }
    // whoever is alive comes first, so that wrecks never take the place of a unit
    for (const u of [...match.units.filter(alive), ...match.units.filter(u => !alive(u)).reverse()]) {
      const T = spec(u),
        l = looks.get(u.id),
        K = kinds.get(u.type + u.side);
      if (T.men || !l.shown) continue;
      const on = alive(u),
        look = l.looks,
        tint = on && coldTo(match, u) ? COLD : on || look === 'Damaged' || look === 'Destroyed' ? MARK : BURNT;
      if (K.close === u) {
        const f = K.full;
        f.root.matrix.copy(l.m);
        f.root.matrixWorldNeedsUpdate = true;
        if (u.type === 'truck') {
          f.load ??= f.root.getObjectByName('load');
          f.load.visible = u.load > 0;
        }
        const top = f.turret || f.gunTurn;
        if (top && T.turret) top.rotation.y = wrap(l.aim - l.turn);
        if (f.moving && LEVERS[u.type]) {
          const t = levers(u, l, 0);
          t.bank = l.bank || 0;
          setMoving(f.moving, { ...t, pitch: l.pull || 0, roll: Math.max(-1, Math.min(1, l.roll || 0)), yaw: 0 });
        }
        if (T.buggy) buggy.pose(f, u, l, match, ground, dt);
        else if (f.running?.wheels) roll(f.running, l.run, l.run);
        for (const r of f.rotors || []) r.node.rotation[r.axis] = (r.rest || 0) + l.spin * r.speed * 0.35;
        if (DOORED.includes(u.type))
          for (const d of f.doors || []) d.position.x = (d.userData.open ??= d.position.x) * (u.door || 0);
        for (const r of T.spy ? f.radars : []) r.node.rotation[r.axis] = l.spin * r.speed * 2.4;
        for (const p of K.pieces) if (p.blur) put([p.blur], l.m, MARK);
        continue;
      }
      const fall = T.house && look === 'Destroyed' ? (match.t + part * 0.1 - u.died) / FALL : 1;
      if (fall < 1) {
        moving = true;
        A.copy(l.m);
        A.elements[13] -= fall * fall * K.tall;
        for (const p of K.looks.Damaged || K.pieces) if (!p.when || p.when(u)) put(p.levels[l.lod], A, MARK);
      }
      const sheets = look === 'Half-built' && on ? Math.max(0, (u.built - SHEETS[0]) / (SHEETS[1] - SHEETS[0])) : 0,
        // which look, and how much of it is there
        list = [
          l.blend < 1 ? [look, COME, l.blend] : sheets > 0 ? [look, BARE, sheets] : [look, GO, l.fade > 0 ? l.fade : 0],
        ];
      if (l.blend < 1 && !(T.house && look === 'Destroyed')) list.push([l.was, GO, l.blend]);
      else if (sheets > 0) list.push(['', CLAD, sheets]);
      for (const [p, way, much] of list.flatMap(([n, ...how]) => (n ? K.looks[n] : K.pieces).map(p => [p, ...how]))) {
        if (p.when && !p.when(u)) continue;
        // a hangar that has been lost: a heap where it stood, and no doors
        const lost = ((u.ruin || 0) >> (p.bay || p.slot || 0)) & 1;
        if (lost && !p.wreck) continue;
        let m = l.m;
        if (p.shut) m = C.copy(l.m).multiply(B.makeTranslation(p.shut * (1 - (u.door || 0)), 0, 0));
        else if (p.chain) m = hung(l.m, p.chain, levers(u, l, p.slot));
        else if (p.axis) {
          const a = p.turret ? wrap(l.aim - l.turn) : l.spin * p.speed * (p.pace || 0.35);
          m = C.copy(l.m)
            .multiply(B.makeTranslation(p.pivot.x, p.pivot.y, p.pivot.z))
            .multiply(A.makeRotationAxis(p.axis, a))
            .multiply(B.makeTranslation(-p.pivot.x, -p.pivot.y, -p.pivot.z));
        }
        put((lost ? p.wreck : p.levels)[l.lod], m, tint, way, much);
        if (p.blur && ((on && u.phase !== 'rearm') || l.up > 1)) put([p.blur], l.m, MARK);
      }
    }
    // a building that is only a plan so far
    const h = api.ghost,
      HK = h && kinds.get(h.type + h.side);
    if (HK?.ready) {
      const m = A.makeRotationY(h.turn).setPosition(
        h.x,
        (h.type === 'airfield' ? floorOf(h) : ground(h.x, h.z)) + 0.05,
        h.z,
      );
      if (h.type === 'airfield') m.multiply(shiftField);
      for (const p of HK.pieces)
        if (!p.when || p.when({}))
          put(
            p.levels[Math.hypot(h.x - eye.x, h.z - eye.z, eye.y - ground(h.x, h.z)) < MID ? 0 : 1],
            m,
            h.why ? WRONG : PLAN,
          );
      moving = true;
    }
    for (const k of dead.slice(0, -FALLEN)) k.end ??= match.t;
    dead = dead.filter(k => match.t - (k.end ?? k.t + LIE) < FADE);
    for (const k of dead) {
      const fade = (match.t - (k.end ?? k.t + LIE)) / FADE;
      const d = Math.hypot(k.x - eye.x, k.z - eye.z, eye.y - ground(k.x, k.z));
      if (d > GONE) continue;
      A.makeRotationY(k.turn).setPosition(k.x, ground(k.x, k.z) - 0.01, k.z);
      if (fade > 0) moving = true;
      put(k.shape[d < MID ? 0 : 1], A, MARK, GO, Math.max(0, fade));
    }
    for (const m of [poles, boards]) {
      m.visible = m.count > 0;
      if (m.count) m.instanceMatrix.needsUpdate = true;
    }
    for (const [ms, m, tint, way, much] of later)
      for (const i of ms) {
        if (i.userData.whole < 0) i.userData.whole = i.count;
        put([i], m, tinted(tint, way, much, TINT));
      }
    let count = 0;
    const done = (m, span) => {
      m.visible = m.count > 0;
      if (m.count) {
        dress(m, m.userData.whole ?? -1, span);
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
      count += m.count;
    };
    for (const K of kinds.values()) {
      if (!K.ready) continue;
      if (K.full) K.full.root.visible = !!K.close;
      K.pieces?.forEach(p => {
        p.levels.forEach(l => l.forEach(m => done(m, p.span)));
        p.wreck?.forEach(l => l.forEach(m => done(m)));
        if (p.blur) done(p.blur);
      });
      for (const n in K.looks) K.looks[n].forEach(p => p.levels.forEach(l => l.forEach(m => done(m, p.span))));
      K.men.forEach(k => k.poses.forEach(ls => ls.forEach(l => l.forEach(m => done(m)))));
      K.tube?.poses?.forEach(ls => ls.forEach(l => l.forEach(m => done(m))));
    }
    const changed = moving || count !== G.userData.count;
    G.userData.count = count;
    return changed;
  }
  // where a unit's shot leaves from, and where its middle is. man: which soldier fires a rocket, from his own shoulder.
  // weapon: which gun of a buggy fires
  let turnOf = 0;
  let turns = 0; // which window the next shot comes from
  const muzzle = (u, to, man, weapon) => {
    const l = lookOf(u),
      K = kinds.get(kindOf(u)),
      k = l.men?.[man];
    if (u.house && l.men && !(k && K?.tube?.muzzle)) {
      const q = l.men[turns++ % Math.max(1, men(u))];
      return to.set(q.x + Math.cos(q.turn) * 0.9, ground(u.x, u.z) + (q.up2 || 0) + 1.4, q.z - Math.sin(q.turn) * 0.9);
    }
    if (k && K?.tube?.muzzle) {
      const q = K.tube.muzzle,
        c = Math.cos(k.turn),
        s = Math.sin(k.turn);
      k.fired = match.t;
      return to.set(k.x + c * q.x + s * q.z, ground(k.x, k.z) + (k.up2 || 0) + q.y, k.z - s * q.x + c * q.z);
    }
    const q =
        K?.men[0]?.low && lies(u) ? X.set(0.9, 0.35, 0.1) : (weapon === 1 && K?.second) || K?.muzzle || X.set(2, 2, 0),
      T = spec(u),
      a = (T.turret ? l.aim : l.turn) ?? u.turn;
    if (T.buggy && K?.muzzle) return buggy.muzzle(u, l, K, weapon, match, to);
    return to.set(
      (l.X ?? u.x) + Math.cos(a) * q.x + Math.sin(a) * q.z,
      (l.y ?? ground(u.x, u.z)) + (u.in && u.up ? u.up : q.y), // the men up a tower shoot from its top
      (l.Z ?? u.z) - Math.sin(a) * q.x + Math.cos(a) * q.z,
    );
  };
  const middle = (u, to) => {
    const l = lookOf(u),
      T = spec(u);
    return to.set(l.X ?? u.x, (l.y ?? ground(u.x, u.z)) + (T.house ? 5 : T.men ? 1 : T.height ? 2 : 1.4), l.Z ?? u.z);
  };
  const api = {
    group: G,
    ready,
    bind,
    remember,
    update,
    muzzle,
    middle,
    look: lookOf,
    // puts everything on the layer that says how warm thermal sights see it (../map/river/vision.js)
    warm() {
      for (const K of kinds.values()) {
        if (!K.ready) continue;
        const layer = SPECS[K.side][K.type].house ? 2 : 1, // buildings are cooler than people and vehicles
          on = m => m.layers.enable(layer);
        K.pieces?.forEach(p => {
          p.levels.forEach(l => l.forEach(on));
          p.wreck?.forEach(l => l.forEach(on));
          if (p.blur) on(p.blur);
        });
        for (const n in K.looks) K.looks[n].forEach(p => p.levels.forEach(l => l.forEach(on)));
        K.men.forEach(k => k.poses.forEach(ls => ls.forEach(l => l.forEach(on))));
        K.tube?.poses?.forEach(ls => ls.forEach(l => l.forEach(on)));
        // the one close to the camera is not a copy, so it is left out by hand when its engine is cold
        const cold = K.close && coldTo(match, K.close);
        K.full?.root.traverse(cold ? m => m.layers.disable(layer) : on);
      }
    },
    kinds,
    ghost: null,
    weld: null,
    turned: null,
  };
  return api;
}
