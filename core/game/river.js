// Sets up a battle on the Dry River map: the ground, the walls and where both armies start. No drawing here
import {
  SIZE,
  PLOTS,
  EAST,
  spot,
  stand,
  seeded,
  PROPS,
  SITES,
  BRIDGE,
  RIVER,
  plotGap,
  propGap,
  roadGap,
  siteGap,
  along,
  ahead,
  riverAt,
} from '../map/river/land.js';
import { barred, WRECKS, SIZES } from '../map/river/dress.js';
import { ROOM } from '../map/river/paths.js';
import { STEP, N, vehicle, soldier, road, trees, trunks } from '../map/river/grid.js';
import { makeNav, unpack } from './nav.js';
import { makeWoods, planted } from './woods.js';
import { makeHouses } from './houses.js';
import { makeMatch } from './match.js';
import { START } from './rules.js';
import { sin, cos, hypot } from '../exact.js';
const placed = (plan, side) =>
  Object.entries(plan).flatMap(([type, at]) =>
    at.map(([s, t]) => {
      const g = side ? -1 : 1,
        [x, z] = spot(s * g, t * g);
      return { side, type, x, z, turn: EAST + (side ? Math.PI : 0) };
    }),
  );
// what each side starts with. more: extra units for a test
export const forces = (more = {}, sides = [0, 1]) =>
  [0, 1].flatMap(side => [...placed(START, side), ...(sides.includes(side) ? placed(more, side) : [])]);
// a parked vehicle is a row of circles
const obstacles = [...WRECKS, ...PROPS.filter(p => SIZES[p.id])].flatMap(w => {
  const [l, b] = SIZES[w.id],
    n = Math.max(1, Math.round((l - b) / 1.6)),
    o = [];
  for (let i = 0; i <= n; i++) {
    const u = (i / n - 0.5) * (l - b);
    o.push({ x: w.x + cos(w.turn) * u, z: w.z - sin(w.turn) * u, r: b * 0.55 });
  }
  return o;
});
const wood = unpack(trees, N); // the squares a tree stands in
// is the map clear r metres each way, for a helicopter to set down? No river bed, house, wall, wreck, supplies or tree
function open(x, z, r) {
  if (
    Math.max(Math.abs(x), Math.abs(z)) > SIZE / 2 - 25 ||
    Math.abs(ahead(x, z) - riverAt(along(x, z))) < RIVER.top + r ||
    (Math.abs(along(x, z)) < BRIDGE.wide && Math.abs(ahead(x, z)) < BRIDGE.half + r) ||
    plotGap(x, z) < r ||
    propGap(x, z) < r ||
    siteGap(x, z) < r ||
    barred(x, z, x, z, r) ||
    obstacles.some(o => hypot(o.x - x, o.z - z) < o.r + r)
  )
    return false;
  // a trunk can stand anywhere in its square, so up to 3.6 m from the middle of it
  const cell = v => Math.max(0, Math.min(N - 1, Math.floor((v + SIZE / 2) / STEP))),
    mid = i => (i + 0.5) * STEP - SIZE / 2,
    near = r + 3.6;
  for (let j = cell(z - near); j <= cell(z + near); j++)
    for (let i = cell(x - near); i <= cell(x + near); i++)
      if (wood[j * N + i] && hypot(mid(i) - x, mid(j) - z) < near) return false;
  return true;
}
export function riverMatch({ seed = 'dry-river', army = forces(), money, oil } = {}) {
  const nav = makeNav({
    size: SIZE,
    step: STEP,
    open: { vehicle: unpack(vehicle, N), soldier: unpack(soldier, N) },
    road: unpack(road, N),
    barred,
    room: ROOM,
    solid: (who, x, z) => plotGap(x, z) < (who === 'vehicle' ? 1.1 : 0.35),
  });
  // ground heights are worked out once for each 5 m square. Houses stand 6 m above it
  const H = new Float32Array((N + 1) * (N + 1)).fill(NaN),
    T = new Float32Array(N * N).fill(NaN),
    lot = (i, j) => {
      const k = j * (N + 1) + i;
      if (Number.isNaN(H[k])) H[k] = stand(i * STEP - SIZE / 2, j * STEP - SIZE / 2);
      return H[k]; // as it is stored, also the first time: a page that looked first must not change a battle
    };
  const height = (x, z) => {
    const a = Math.max(0, Math.min(N - 1e-6, (x + SIZE / 2) / STEP)),
      b = Math.max(0, Math.min(N - 1e-6, (z + SIZE / 2) / STEP)),
      i = a | 0,
      j = b | 0,
      u = a - i,
      v = b - j;
    return (lot(i, j) * (1 - u) + lot(i + 1, j) * u) * (1 - v) + (lot(i, j + 1) * (1 - u) + lot(i + 1, j + 1) * u) * v;
  };
  const tall = (x, z) => {
    const i = Math.max(0, Math.min(N - 1, Math.floor((x + SIZE / 2) / STEP))),
      j = Math.max(0, Math.min(N - 1, Math.floor((z + SIZE / 2) / STEP))),
      k = j * N + i;
    if (Number.isNaN(T[k])) {
      const X = (i + 0.5) * STEP - SIZE / 2,
        Z = (j + 0.5) * STEP - SIZE / 2;
      T[k] = plotGap(X, Z) === 0 ? 6 : 0;
    }
    return height(x, z) + T[k];
  };
  // why nothing can be built at a place. A road doesn't stop a building. A piece of wall may also stand on a road where
  // it goes over the bridge or close past a house
  const ground = (x, z, wall = false) =>
    Math.max(Math.abs(x), Math.abs(z)) > SIZE / 2 - 25
      ? 'Too close to the edge of the map'
      : wall && roadGap(x, z) < 1.5
        ? ''
        : plotGap(x, z) < 4 || propGap(x, z) < 2
          ? 'Too close to a building'
          : Math.abs(ahead(x, z) - riverAt(along(x, z))) < RIVER.top + 4 ||
              (Math.abs(along(x, z)) < BRIDGE.wide && Math.abs(ahead(x, z)) < BRIDGE.half + 20)
            ? 'Not in the river'
            : barred(x, z, x, z, 1.5)
              ? 'A wall is in the way'
              : obstacles.some(o => hypot(o.x - x, o.z - z) < o.r + 2)
                ? 'A wreck is in the way'
                : '';
  const woods = makeWoods(planted(trunks, SIZE), SIZE, STEP);
  nav.wooded(woods);
  return makeMatch({
    forces: army,
    woods,
    sites: SITES,
    houses: makeHouses(PLOTS),
    money,
    oil,
    nav,
    height,
    tall,
    ground,
    open,
    obstacles,
    random: seeded(seed),
  });
}
