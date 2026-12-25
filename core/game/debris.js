// Torn sheets that fly off when something blows up. They fall, bounce once, lie for a while and sink away. Only for show.
import * as THREE from 'three';
const G = 9.8;
export function makeDebris({ group, low, ground, R }) {
  const ROOM = low ? 50 : 110,
    // a plate with a bend in it, thin and not quite square
    g = new THREE.BoxGeometry(1, 0.05, 0.7, 2, 1, 1),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i);
    P.setY(i, P.getY(i) + Math.abs(x) * 0.35);
    P.setZ(i, P.getZ(i) * (1 - (x + 0.5) * 0.45));
  }
  g.computeVertexNormals();
  const mesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.25 }), ROOM),
    M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    E = new THREE.Euler(),
    X = new THREE.Vector3(),
    S = new THREE.Vector3(),
    C = new THREE.Color();
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.visible = false;
  mesh.setColorAt(0, C);
  group.add(mesh);
  let list = [];
  // power: how fast, in metres a second. sheet: the colour of the paint that is left on some of them
  function toss(x, y, z, n, power, size, sheet) {
    for (let i = 0; i < n; i++) {
      const a = R(Math.PI * 2),
        out = R(0.25, 1) * power;
      list.push({
        x,
        y,
        z,
        vx: Math.cos(a) * out * 0.6,
        vy: R(0.5, 1.1) * power,
        vz: Math.sin(a) * out * 0.6,
        rx: R(6),
        ry: R(6),
        rz: R(6),
        sx: R(-7, 7),
        sz: R(-7, 7),
        size: R(0.5, 1.2) * size,
        long: R(0.8, 1.7),
        c: new THREE.Color(sheet && R() < 0.4 ? sheet : '#241d18').multiplyScalar(R(0.7, 1.2)),
        down: 0,
        t: 0,
      });
    }
    list = list.slice(-ROOM);
  }
  function update(dt) {
    if (!list.length && !mesh.visible) return false;
    let fly = false;
    for (const p of list) {
      p.t += dt;
      if (p.down < 2) {
        fly = true;
        p.vy -= G * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.rx += p.sx * dt;
        p.rz += p.sz * dt;
        const floor = ground(p.x, p.z) + 0.03;
        if (p.y < floor && p.vy < 0) {
          p.y = floor;
          p.down++;
          p.vy *= -0.25;
          p.vx *= 0.4;
          p.vz *= 0.4;
          p.sx *= 0.4;
          p.sz *= 0.4;
          if (p.down > 1) {
            p.rx = R(-0.12, 0.12);
            p.rz = R(-0.12, 0.12);
            p.t = 0;
          }
        }
      }
    }
    // it lies for 20 seconds and sinks in the next 2
    list = list.filter(p => p.down < 2 || p.t < 22);
    list.forEach((p, i) => {
      const sink = p.down > 1 ? Math.max(0, p.t - 20) * 0.25 * p.size : 0;
      if (sink) fly = true;
      M.compose(
        X.set(p.x, p.y - sink, p.z),
        Q.setFromEuler(E.set(p.rx, p.ry, p.rz)),
        S.set(p.size * p.long, p.size, p.size),
      );
      mesh.setMatrixAt(i, M);
      mesh.setColorAt(i, p.c);
    });
    mesh.count = list.length;
    mesh.visible = list.length > 0;
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    return fly;
  }
  return { toss, update, clear: () => (list = []), mesh };
}
