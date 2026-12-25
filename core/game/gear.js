// Light copies of wheels and tracks. Simplifying the real ones makes wheels lumpy and strips the small track links
// away, so these are drawn afresh:
// each wheel is turned from the real one's outline, and each track is a band round the outside of the real one, stepped once a link.
import * as THREE from 'three';
const V = THREE.Vector3;
export const gearMeshes = u =>
  u.running
    ? [
        ...u.running.wheels.flatMap(w => {
          const l = [];
          w.node.traverse(o => {
            if (o.isMesh) l.push(o);
          });
          return l;
        }),
        ...u.running.tracks.map(t => t.node),
      ]
    : [];
// the paint of one corner of the real part
const paint = (A, i) => [
  [A.color.getX(i), A.color.getY(i), A.color.getZ(i)],
  [A.aP.getX(i), A.aP.getY(i), A.aP.getZ(i), A.aP.getW(i)],
];
function writer(m) {
  const L = { position: [], normal: [], color: [], aP: [] },
    a = new V(),
    b = new V(),
    c = new V();
  // corners run anticlockwise seen from outside. `out` is a point outside, to be sure of it
  const tri = (p, q, r, out, k) => {
    a.fromArray(q).sub(b.fromArray(p));
    c.fromArray(r).sub(b);
    a.cross(c);
    if (a.lengthSq() < 1e-14) return;
    const mid = [0, 1, 2].map(i => (p[i] + q[i] + r[i]) / 3),
      flip = a.x * (out[0] - mid[0]) + a.y * (out[1] - mid[1]) + a.z * (out[2] - mid[2]) < 0;
    if (flip) a.negate();
    a.normalize();
    for (const v of flip ? [p, r, q] : [p, q, r]) {
      L.position.push(...b.fromArray(v).applyMatrix4(m));
      L.normal.push(...c.copy(a).transformDirection(m));
      L.color.push(...k[0]);
      L.aP.push(...k[1]);
    }
  };
  return {
    L,
    tri,
    quad: (p, q, r, s, out, k) => {
      tri(p, q, r, out, k);
      tri(p, r, s, out, k);
    },
  };
}
function wheel(o, m, sides, steps) {
  const A = o.geometry.attributes,
    P = A.position,
    cy = -o.position.y,
    w = writer(m);
  let R = 0,
    z0 = 1e9,
    z1 = -1e9;
  const pts = [];
  for (let i = 0; i < P.count; i++) {
    const r = Math.hypot(P.getX(i), P.getY(i) - cy),
      z = P.getZ(i);
    pts.push([r, z, i]);
    R = Math.max(R, r);
    z0 = Math.min(z0, z);
    z1 = Math.max(z1, z);
  }
  // the outline of the outer face, from the rim to the hub, with the paint found there
  const ring = steps.map((s, j) => {
      const r = s * R,
        near = pts.filter(p => Math.abs(p[0] - r) < R * 0.07).sort((a, b) => b[1] - a[1]),
        top = near[Math.floor(near.length * 0.04)] || [r, z1, 0];
      return { r: j ? r : R * 0.985, z: top[1], k: paint(A, top[2]) };
    }),
    rim = pts.filter(p => p[0] > R * 0.94),
    tread = paint(A, rim[rim.length >> 1][2]),
    at = (r, z, i) => {
      const a = ((i + 0.5) / sides) * 2 * Math.PI;
      return [Math.cos(a) * r, cy + Math.sin(a) * r, z];
    };
  for (let i = 0; i < sides; i++) {
    const far = at(R * 9, (z0 + z1) / 2, i + 0.5);
    w.quad(
      at(ring[0].r, ring[0].z, i),
      at(ring[0].r, ring[0].z, i + 1),
      at(ring[0].r, z0, i + 1),
      at(ring[0].r, z0, i),
      far,
      tread,
    );
    for (let j = 0; j < ring.length; j++) {
      const p = ring[j],
        q = ring[j + 1] || { r: 0, z: p.z };
      w.quad(at(p.r, p.z, i), at(p.r, p.z, i + 1), at(q.r, q.z, i + 1), at(q.r, q.z, i), [0, cy, z1 + 9], q.k || p.k);
    }
    w.tri(at(ring[0].r, z0, i), at(ring[0].r, z0, i + 1), [0, cy, z0], [0, cy, z0 - 9], tread);
  }
  return w.L;
}
function track(o, m, every, pitch) {
  const A = o.geometry.attributes,
    P = A.position,
    w = writer(m),
    pts = [];
  let z0 = 1e9,
    z1 = -1e9;
  const tone = [];
  for (let i = 0; i < P.count; i++) {
    z0 = Math.min(z0, P.getZ(i));
    z1 = Math.max(z1, P.getZ(i));
    if (i % 7 === 0) tone.push([A.color.getX(i) + A.color.getY(i) + A.color.getZ(i), i]);
    pts.push([P.getX(i), P.getY(i)]);
  }
  tone.sort((a, b) => a[0] - b[0]);
  const dark = paint(A, tone[(tone.length * 0.3) | 0][1]),
    light = paint(A, tone[(tone.length * 0.6) | 0][1]);
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    half = l => {
      const h = [];
      for (const p of l) {
        while (h.length > 1 && cr(h.at(-2), h.at(-1), p) <= 1e-9) h.pop();
        h.push(p);
      }
      h.pop();
      return h;
    },
    hull = [...half(pts), ...half(pts.reverse())];
  const len = hull.map((p, i) =>
      Math.hypot(p[0] - hull[(i + 1) % hull.length][0], p[1] - hull[(i + 1) % hull.length][1]),
    ),
    all = len.reduce((a, b) => a + b),
    n = Math.round(all / (pitch * every)),
    on = d => {
      d = ((d % all) + all) % all;
      let i = 0;
      while (d > len[i] && i < len.length - 1) d -= len[i++];
      const p = hull[i],
        q = hull[(i + 1) % hull.length],
        t = d / len[i],
        x = (q[0] - p[0]) / len[i],
        y = (q[1] - p[1]) / len[i];
      return { x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, nx: y, ny: -x };
    },
    put = (p, d, z) => [p.x - p.nx * d, p.y - p.ny * d, z],
    STEP = 0.022,
    THICK = 0.085;
  for (let i = 0; i < n; i++)
    for (const [from, to, d, k] of every > 1
      ? [[0, 1, 0, light]]
      : [
          [0, 0.62, 0, light],
          [0.62, 1, STEP, dark],
        ]) {
      const p = on(((i + from) / n) * all),
        q = on(((i + to) / n) * all),
        out = [p.x + p.nx * 9, p.y + p.ny * 9, (z0 + z1) / 2],
        inn = [p.x - p.nx * 9, p.y - p.ny * 9, (z0 + z1) / 2];
      w.quad(put(p, d, z0), put(q, d, z0), put(q, d, z1), put(p, d, z1), out, k);
      w.quad(put(p, d, z0), put(q, d, z0), put(q, THICK, z0), put(p, THICK, z0), [p.x, p.y, z0 - 9], k);
      w.quad(put(p, d, z1), put(q, d, z1), put(q, THICK, z1), put(p, THICK, z1), [p.x, p.y, z1 + 9], k);
      if ((every === 1 && !from) || every > 1)
        w.quad(
          put(p, THICK, z0),
          put(on(((i + 1) / n) * all), THICK, z0),
          put(on(((i + 1) / n) * all), THICK, z1),
          put(p, THICK, z1),
          inn,
          dark,
        );
    }
  return w.L;
}
// level 0 is for close to, 1 for far away. Corners come one by one, in the unit's own space
export function gearParts(u, level, small) {
  if (!u.running) return [];
  const inv = u.root.matrixWorld.clone().invert(),
    by = new Map(),
    tracks = new Set(u.running.tracks.map(t => t.node)),
    steps = level ? [1, 0.6] : small ? [1, 0.82, 0.5, 0.25] : [1, 0.9, 0.78, 0.5, 0.3, 0.15],
    sides = level ? 8 : small ? 14 : 20;
  for (const o of gearMeshes(u)) {
    const m = inv.clone().multiply(o.matrixWorld),
      t = tracks.has(o),
      L = t ? track(o, m, level ? 4 : small ? 2 : 1, u.running.tracks[0].pitch) : wheel(o, m, sides, steps),
      all = by.get(o.material) || by.set(o.material, { position: [], normal: [], color: [], aP: [] }).get(o.material);
    for (const k in L) for (const x of L[k]) all[k].push(x);
  }
  return [...by].map(([material, list]) => ({ material, list }));
}
