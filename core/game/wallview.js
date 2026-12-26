// Draws walls, gates, sandbags, barbed wire, trenches and tank traps: many copies of a few shapes, taken from the
// units' own models. It reads
// the match and never changes it.
import * as THREE from 'three';
import { UNITS } from '../../assets/index.js';
import { steady, flatten, lighter } from '../map/la/lighter.js';
import { SPECS, spec } from './rules.js';
import { alive } from './match.js';
import { FENCES, level } from './research.js';

// which piece of the model stands for each kind. A wall changes with its side's research: FENCES. The tank traps are the
// whole field of the model
const PIECE = {
  sandbags: 'sandbag_straight',
  wire: 'wire_straight',
  trench: 'trench_straight',
  gate: 'gate',
  traps: '',
};
const ROOM = 400; // the most copies of one shape
const MID = 140; // metres from the camera beyond which a piece is drawn from its light copy, as units are
// the most triangles in the light copy of one piece, and of a corner pillar. Proposed
const LIGHT = { wall: 300, sandbags: 500, wire: 1000, trench: 700, gate: 1500, traps: 900, post: 150 };
const WHITE = new THREE.Color('#ffffff'),
  RUBBLE = new THREE.Color('#4a4238'),
  PLAN = new THREE.Color('#fff3d6'),
  WRONG = new THREE.Color('#a8483a');

export function makeWallView({ scene, low, ground }) {
  const G = new THREE.Group(),
    kinds = new Map(), // type + side + level -> the shapes, once loaded
    units = new Map(), // unit id -> its model
    doors = new Map(); // gate -> how far it is open, 0 to 1
  G.name = 'walls';
  scene.add(G);
  const M = new THREE.Matrix4(),
    N = new THREE.Matrix4(),
    X = new THREE.Vector3(),
    Y = new THREE.Vector3(),
    Z = new THREE.Vector3();

  async function bring(type, side, lv) {
    const key = type + side + lv;
    if (kinds.has(key)) return;
    const K = { parts: null, post: null };
    kinds.set(key, K);
    const id = SPECS[side][type].ids[side];
    if (!units.has(id))
      units.set(
        id,
        UNITS[id]().then(unit => unit.build()),
      );
    const u = await units.get(id);
    u.root.updateMatrixWorld(true);
    const mesh = (geometry, material, room) => {
      steady(material);
      const m = new THREE.InstancedMesh(geometry, material, room);
      m.count = 0;
      m.visible = false;
      m.castShadow = !low;
      m.receiveShadow = true;
      m.frustumCulled = false;
      m.userData.kind = type; // for the speed limit: tools/speed.mjs
      m.setColorAt(0, WHITE);
      G.add(m);
      return m;
    };
    // the shapes of one piece: [as the model has them, the light copy for the distance]
    const shapes = (node, most, from = node) => {
      const inv = node.matrixWorld.clone().invert(),
        by = new Map();
      node.traverse(o => {
        if (!o.isMesh || o.material.transparent) return;
        const leaf = u.moving?.find(l => l.node === o || l.node === o.parent)?.node;
        // the leaves of a gate keep their hinge, everything else is one copy of its shape for each place it is used
        const k = leaf ? o : o.geometry.uuid + o.material.uuid;
        if (!by.has(k)) by.set(k, { geometry: o.geometry, material: o.material, leaf, mesh: o, local: [] });
        by.get(k).local.push(inv.clone().multiply(o.matrixWorld));
      });
      const near = [...by.values()].map(p => {
        if (p.leaf) p.hinge = inv.clone().multiply(p.leaf.parent.matrixWorld);
        return { ...p, m: mesh(p.geometry, p.material, ROOM * p.local.length) };
      });
      // the light copy: all that stands still as one shape, and each leaf of a gate on its own, so that it still swings
      const leaves = [...new Set(near.map(p => p.leaf).filter(Boolean))];
      for (const l of leaves) l.visible = false;
      const still = flatten(from);
      for (const l of leaves) l.visible = true;
      const sets = [{ list: still }, ...leaves.map(leaf => ({ leaf, list: flatten(leaf) }))],
        size = list => list.reduce((n, p) => n + p.list.position.length / 9, 0),
        all = sets.reduce((n, s) => n + size(s.list), 0),
        far = sets.flatMap(({ leaf, list }) =>
          lighter(list, (most * size(list)) / all).map(p => ({
            m: mesh(p.geometry, p.material, ROOM),
            local: [new THREE.Matrix4()],
            ...(leaf && { leaf, mesh: leaf, hinge: inv.clone().multiply(leaf.parent.matrixWorld) }),
          })),
        );
      return [near, far];
    };
    const piece = type === 'wall' ? FENCES[lv][1] : PIECE[type];
    // far: a shape of its own for the distance, for what is too thin to see from there
    K.parts = shapes(piece ? u.pieces[piece].node : u.root, LIGHT[type], u.pieces[piece]?.far);
    // where two walls meet at an angle: a pillar, if the model has a square one
    if (type === 'wall' && lv && u.pieces.wall_corner?.length < 1)
      K.post = shapes(u.pieces.wall_corner.node, LIGHT.post);
  }

  const add = (part, at, tint, open) => {
    for (const local of part.local) {
      if (part.m.count >= part.m.instanceMatrix.count) return;
      M.copy(at);
      if (part.leaf) {
        // the leaf swings about its hinge
        const was = part.leaf.rotation.y;
        part.leaf.rotation.y = ((part.leaf.position.z > 0 ? 1 : -1) * open * Math.PI) / 2;
        part.leaf.updateMatrix();
        part.mesh.updateMatrix();
        M.multiply(part.hinge).multiply(part.leaf.matrix);
        if (part.mesh !== part.leaf) M.multiply(part.mesh.matrix);
        part.leaf.rotation.y = was;
      } else M.multiply(local);
      part.m.setColorAt(part.m.count, tint);
      part.m.setMatrixAt(part.m.count++, M);
    }
  };
  // a piece stands on the ground at both its ends, so that a line follows a slope without a step. long: its length in
  // metres. stretch: that length as a share of the model's
  function place(x, z, turn, long, stretch = 1, sink = 0, high = 1, wide = 1) {
    const dx = (Math.sin(turn) * long) / 2,
      dz = (Math.cos(turn) * long) / 2,
      a = ground(x - dx, z - dz),
      b = ground(x + dx, z + dz);
    Z.set(dx * 2, b - a, dz * 2).normalize();
    X.set(Math.cos(turn), 0, -Math.sin(turn));
    Y.crossVectors(Z, X).normalize();
    N.makeBasis(X, Y, Z).setPosition(x, (a + b) / 2 - sink, z);
    return N.scale(X.set(wide, high, stretch));
  }

  let seen = '';
  // plan: the pieces of a line being drawn. Returns true when something that casts a shadow changed
  return function update(match, side, plan, dt, camera) {
    const every = K => [...(K.parts?.flat() || []), ...(K.post?.flat() || [])],
      distant = (x, z) =>
        Math.hypot(x - camera.position.x, ground(x, z) - camera.position.y, z - camera.position.z) > MID ? 1 : 0;
    for (const K of kinds.values()) for (const p of every(K)) p.m.count = 0;
    let now = '';
    const list = match.walls.filter(p => !p.sold && (match.unveiled || p.side === side || p.seen[side] > 0));
    // a corner: two pieces of one side that end in the same place and don't run the same way
    const ends = new Map(),
      corners = new Map(),
      bent = new Set();
    for (const p of list)
      if (p.type === 'wall' && !p.gone)
        for (const i of [0, 2]) {
          const key = p.side + ':' + Math.round(p.ends[i]) + ',' + Math.round(p.ends[i + 1]),
            q = ends.get(key);
          if (!q) ends.set(key, p);
          else if (Math.abs(Math.sin(p.turn - q.turn)) > 0.1) {
            corners.set(key, p);
            bent.add(p).add(q);
          }
        }
    const made = [0, 1].map(s => level(match, s, 'fences')),
      grade = (type, s) => (type === 'wall' ? made[s] : 0);
    const one = (p, type, pieceSide, tint, standing) => {
      const lv = grade(type, pieceSide);
      bring(type, pieceSide, lv);
      const K = kinds.get(type + pieceSide + lv);
      if (!K.parts) return;
      const T = SPECS[pieceSide][type],
        rubble = standing && p.gone,
        sink = standing && !p.gone ? (1 - p.built) * T.tall * 0.85 : 0;
      let open = 0;
      if (T.door && standing) {
        const near =
          !p.gone &&
          p.built >= 1 &&
          match.units.some(
            u =>
              u.side === p.side &&
              alive(u) &&
              !u.in &&
              spec(u).move &&
              spec(u).move !== 'air' &&
              Math.hypot(u.x - p.x, u.z - p.z) < 13,
          );
        open = Math.max(0, Math.min(1, (doors.get(p) || 0) + (near ? dt : -dt) / 1.5));
        doors.set(p, open);
      }
      // a piece of a drawn line is a little longer or shorter than the model. One at a corner reaches into it
      const long = p.len || T.piece,
        at = place(
          p.x,
          p.z,
          p.turn,
          long,
          (long + (bent.has(p) ? 0.3 : 0)) / T.piece,
          sink,
          rubble ? 0.16 : 1,
          rubble ? 1.5 : 1,
        );
      const lod = distant(p.x, p.z);
      for (const part of K.parts[lod]) add(part, at, rubble ? RUBBLE : tint, open);
      now += `${p.id || ''}:${lv}:${lod}:${rubble ? 'r' : sink.toFixed(2)}:${open.toFixed(2)};`;
    };
    for (const p of list) one(p, p.type, p.side, WHITE, true);
    for (const [key, p] of corners) {
      const K = kinds.get('wall' + p.side + made[p.side]),
        [x, z] = key.split(':')[1].split(',').map(Number);
      if (K?.post) for (const part of K.post[distant(x, z)]) add(part, place(x, z, p.turn, 1), WHITE, 0);
    }
    for (const p of plan || []) one(p, p.type, side, p.why ? WRONG : PLAN, false);
    for (const K of kinds.values())
      for (const { m } of every(K)) {
        m.visible = m.count > 0;
        if (m.count) {
          m.instanceMatrix.needsUpdate = true;
          if (m.instanceColor) m.instanceColor.needsUpdate = true;
        }
      }
    const changed = now !== seen;
    seen = now;
    return changed;
  };
}
