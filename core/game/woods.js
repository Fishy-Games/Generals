// Trees in a battle. Tanks push them over, and what they leave open stays open. Other vehicles drive round them, and
// soldiers walk round each trunk (army.js draws that). Only numbers, no drawing. match.js runs it
import { spec } from './rules.js';
import { out } from './match.js';
import { sin, cos, hypot } from '../exact.js';
const { abs, max, min, floor, ceil } = Math;
// all Proposed. In metres
const ROOM = 1.75, // from the middle of a vehicle to a trunk it passes
  ROUND = 40, // how far out of its way a vehicle goes to spare itself a step between trees
  PUSH = 4, // the same for a tank, so that it doesn't flatten a wood for nothing
  HULL = [4.2, 1.9]; // half the length and half the width of a tank
// opens the list of trunks written by tools/paths.mjs: every second one, because its twin stands across the middle
// Some stand up to 120 m outside the map
export function planted(text, size) {
  const s = atob(text),
    v = i => (s.charCodeAt(i) | (s.charCodeAt(i + 1) << 8)) / 28 - size / 2 - 128,
    out = [];
  for (let i = 0; i < s.length; i += 4) out.push([v(i), v(i + 2)], [-v(i), -v(i + 2)]);
  return out;
}
export function makeWoods(list, size, step) {
  const N = size / step,
    H = size / 2,
    near = new Uint8Array(N * N), // how many trunks are in or close to each square
    lists = new Map(),
    down = new Uint8Array(list.length),
    cell = v => max(0, min(N - 1, floor((v + H) / step))),
    // each square also knows the trunks just outside it, so that a line only has to ask the squares it passes
    REACH = ROOM + 1.3;
  const each = (x, z, r, f) => {
    for (let j = cell(z - r); j <= cell(z + r); j++) for (let i = cell(x - r); i <= cell(x + r); i++) f(j * N + i);
  };
  list.forEach(([x, z], t) =>
    each(x, z, REACH, k => {
      near[k]++;
      if (!lists.has(k)) lists.set(k, []);
      lists.get(k).push(t);
    }),
  );
  const fell = t => {
    if (down[t]) return false;
    down[t] = 1;
    each(...list[t], REACH, k => near[k]--);
    return true;
  };
  return {
    list,
    down,
    near,
    round: ROUND,
    push: PUSH,
    fell,
    // does a trunk stand too close to the straight line from a to b?
    hit(ax, az, bx, bz) {
      const dx = bx - ax,
        dz = bz - az,
        d2 = dx * dx + dz * dz,
        n = ceil(hypot(dx, dz) / 2.2);
      let last = -1;
      for (let i = 0; i <= n; i++) {
        const q = n ? i / n : 0,
          k = cell(az + dz * q) * N + cell(ax + dx * q);
        if (k === last || !near[k]) continue;
        last = k;
        for (const t of lists.get(k)) {
          if (down[t]) continue;
          const px = list[t][0] - ax,
            pz = list[t][1] - az,
            w = d2 ? max(0, min(1, (px * dx + pz * dz) / d2)) : 0,
            ex = px - dx * w,
            ez = pz - dz * w;
          if (ex * ex + ez * ez < ROOM * ROOM) return true;
        }
      }
      return false;
    },
    // the standing trunks within r of a place
    around(x, z, r) {
      const got = new Set();
      each(x, z, r, k => {
        if (near[k])
          for (const t of lists.get(k)) if (!down[t] && hypot(list[t][0] - x, list[t][1] - z) < r) got.add(t);
      });
      return [...got].map(t => list[t]);
    },
    // takes away the trunks within a rectangle, and returns their numbers
    under(x, z, turn, l, w) {
      const c = cos(turn),
        s = sin(turn),
        got = [];
      each(x, z, hypot(l, w), k => {
        if (!near[k]) return;
        for (const t of lists.get(k)) {
          const dx = list[t][0] - x,
            dz = list[t][1] - z;
          if (!down[t] && abs(dx * c - dz * s) < l && abs(dx * s + dz * c) < w && fell(t)) got.push(t);
        }
      });
      return got;
    },
  };
}
// clears the ground for a building. As wide as mow() in main.js takes the plants away
export function grub(m, h) {
  const [l, w] = spec(h).house;
  m.woods?.under(h.x, h.z, h.turn, l / 2 + 3, w / 2 + 3);
}
// every step: tanks on the move push over what is in front of them
export function crush(m) {
  if (!m.woods) return;
  for (const u of m.units)
    if (spec(u).fells && u.speed > 0.3 && out(u))
      for (const t of m.woods.under(u.x, u.z, u.turn, ...HULL))
        m.events.push({ kind: 'tree', id: u.id, tree: t, turn: u.turn });
}
