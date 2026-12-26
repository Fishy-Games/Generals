// Finds routes across a map of open and closed squares. No drawing here.
// open: {vehicle, soldier}, one byte for each square. barred(ax,az,bx,bz,r): true if a wall or fence is in the way
// solid(who,x,z): true inside a house, or too close to one. It is finer than the squares
import { sin, cos, hypot } from '../exact.js';
export function makeNav({ size, step, open, road, barred, room, solid = () => false }) {
  const N = Math.round(size / step),
    H = size / 2,
    grid = { vehicle: open.vehicle.slice(), soldier: open.soldier.slice() },
    // one set of each for each side, because a side's own gates are open to it
    label = [{}, {}],
    many = [{}, {}],
    all = N * N;
  let fence = null, // the walls players build: walls.js
    woods = null; // the trees: woods.js
  const col = x => Math.max(0, Math.min(N - 1, Math.floor((x + H) / step))),
    at = (x, z) => col(z) * N + col(x),
    X = k => ((k % N) + 0.5) * step - H,
    Z = k => (((k / N) | 0) + 0.5) * step - H;
  const inside = (x, z) => Math.abs(x) < H - 3 && Math.abs(z) < H - 3,
    free = (who, x, z) => inside(x, z) && grid[who][at(x, z)] === 1;
  // is a built wall between two squares next to each other?
  const cut = (who, side, k, q) =>
    fence !== null && fence.near[k] + fence.near[q] > 0 && fence.hit(who, side, X(k), Z(k), X(q), Z(q), room[who]);
  // squares that join up share a number, so nobody searches the whole map for a place that can't be reached
  const flood = (who, side) => {
    const g = grid[who],
      L = (label[side][who] = new Int32Array(all)),
      st = [],
      sum = (many[side][who] = [0]);
    let n = 0;
    for (let s = 0; s < all; s++) {
      if (!g[s] || L[s]) continue;
      L[s] = ++n;
      sum[n] = 0;
      st.push(s);
      while (st.length) {
        const k = st.pop(),
          i = k % N;
        sum[n]++;
        for (const q of [i ? k - 1 : -1, i < N - 1 ? k + 1 : -1, k - N, k + N])
          if (q >= 0 && q < all && g[q] && !L[q] && !cut(who, side, k, q)) {
            L[q] = n;
            st.push(q);
          }
      }
    }
  };
  // the two sides only see different ground once there is a gate
  const join = who => {
    flood(who, 0);
    if (fence?.gates) flood(who, 1);
    else [label[1][who], many[1][who]] = [label[0][who], many[0][who]];
  };
  join('vehicle');
  join('soldier');
  // after something was taken away: joins up what was apart, looking only at the squares within r of each [x, z, r]
  const mend = places => {
    for (const who of ['vehicle', 'soldier'])
      for (let side = 0; side < 2; side++) {
        const g = grid[who],
          L = label[side][who],
          sum = many[side][who];
        if (side && L === label[0][who]) continue;
        for (const [x, z, r] of places)
          for (let j = col(z - r); j <= col(z + r); j++)
            for (let i = col(x - r); i <= col(x + r); i++) {
              const k = j * N + i;
              for (const q of [k + 1, k + N]) {
                if (q >= all || !g[k] || !g[q] || L[k] === L[q] || cut(who, side, k, q)) continue;
                const [big, small] = sum[L[k]] >= sum[L[q]] ? [L[k], L[q]] : [L[q], L[k]];
                for (let s = 0; s < all; s++) if (L[s] === small) L[s] = big;
                sum[big] += sum[small];
                sum[small] = 0;
              }
            }
      }
  };
  // closes the ground under a building, and open(id) gives it back when the building is gone. Two buildings may share a square
  const shutBy = new Map(),
    taken = new Uint8Array(all),
    block = (x, z, l, w, turn, id) => {
      const c = cos(turn),
        s = sin(turn),
        ks = new Set();
      for (let a = -l / 2; a <= l / 2; a += 1)
        for (let b = -w / 2; b <= w / 2; b += 1) ks.add(at(x + a * c + b * s, z - a * s + b * c));
      for (const k of ks) {
        taken[k]++;
        grid.vehicle[k] = grid.soldier[k] = 0;
      }
      if (id !== undefined) shutBy.set(id, ks);
      join('vehicle');
      join('soldier');
    };
  const reopen = id => {
    const ks = shutBy.get(id);
    if (!ks) return;
    shutBy.delete(id);
    for (const k of ks) if (!--taken[k]) for (const who of ['vehicle', 'soldier']) grid[who][k] = open[who][k];
    join('vehicle');
    join('soldier');
  };
  // a few open squares shut in on all sides, such as between a new building and a supply yard
  const POCKET = 60,
    pocket = (who, x, z, side = 0) => {
      const k = at(x, z);
      return grid[who][k] === 1 && many[side][who][label[side][who][k]] < POCKET;
    };
  // the open square nearest to a point, that can be reached from `from`. ok and far: only such squares, and how many rings
  function nearest(who, x, z, from, out, side = 0, ok, far = 60) {
    const g = grid[who],
      L = label[side][who],
      want = from === undefined ? 0 : L[from],
      ci = col(x),
      cj = col(z);
    for (let r = 0; r < far; r++) {
      let best = -1,
        bd = 1e9;
      for (let j = cj - r; j <= cj + r; j++)
        for (let i = ci - r; i <= ci + r; i++) {
          if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || i < 1 || j < 1 || i >= N - 1 || j >= N - 1)
            continue;
          const k = j * N + i;
          if (!g[k] || (want && L[k] !== want) || (out && many[side][who][L[k]] < POCKET) || (ok && !ok(k))) continue;
          const d = hypot(X(k) - x, Z(k) - z);
          if (d < bd) {
            bd = d;
            best = k;
          }
        }
      if (best >= 0) return best;
    }
    return -1;
  }
  // the way out of a few shut-in squares to open ground near by, but never to the other side of a player's wall
  const outside = (who, side, x, z) => {
    // (only crossing its middle counts, as when a unit moves: one that stands in a trap field may walk out)
    const free = k => fence === null || !fence.hit(who, side, x, z, X(k), Z(k), 0),
      o = nearest(who, x, z, undefined, true, side);
    return o < 0 || free(o) ? o : nearest(who, x, z, undefined, true, side, free, 6);
  };
  const shutIn = (who, side, k) => many[side][who][label[side][who][k]] < POCKET;
  // vehicles go through the middle of their own gate
  const gates = (who, side, x, z, path) =>
    who === 'vehicle' && fence?.gates ? fence.through(side, [x, z], path) : path;
  // is the straight line open the whole way?
  // is a wall or fence, built or on the map, within r of the way from a to b?
  const fenced = (who, side, ax, az, bx, bz, r) =>
    barred(ax, az, bx, bz, r) || (fence !== null && fence.hit(who, side, ax, az, bx, bz, r));
  // soldiers walk round barbed wire and vehicles drive round a trench, if it isn't far. able: 1 for engineers, who cut the
  // enemy's, 2 for tanks, which push trees over
  const snags = (who, side, ax, az, bx, bz, able) =>
    fence !== null && fence.wires > 0 && fence.snags(who, side, ax, az, bx, bz, able & 1);
  const trunks = (who, ax, az, bx, bz, able) =>
    who === 'vehicle' && !(able & 2) && woods !== null && woods.hit(ax, az, bx, bz);
  function clear(who, ax, az, bx, bz, side = 0, able = 0) {
    const d = hypot(bx - ax, bz - az),
      n = Math.ceil(d / 2.2),
      g = grid[who];
    for (let i = 0; i <= n; i++) {
      const t = n ? i / n : 0;
      const x = ax + (bx - ax) * t,
        z = az + (bz - az) * t;
      if (!g[at(x, z)] || (i && i < n && solid(who, x, z))) return false;
    }
    return (
      !fenced(who, side, ax, az, bx, bz, room[who]) &&
      !snags(who, side, ax, az, bx, bz, able) &&
      !trunks(who, ax, az, bx, bz, able)
    );
  }
  const G = new Float32Array(all),
    F = new Float32Array(all),
    from = new Int32Array(all),
    mark = new Uint32Array(all),
    shut = new Uint32Array(all),
    heap = new Int32Array(all * 4);
  let run = 0,
    looked = 0;
  function find(who, ax, az, bx, bz, side = 0, able = 0) {
    let s = at(ax, az);
    if (!grid[who][s]) s = nearest(who, ax, az, undefined, false, side);
    if (s >= 0 && shutIn(who, side, s)) {
      const o = outside(who, side, ax, az);
      if (o >= 0 && at(bx, bz) !== s) s = o;
    }
    if (s < 0) return null;
    // a fence can run through the unit's own square: start from the nearest one on its side of the fence
    if (fenced(who, side, ax, az, X(s), Z(s), 0.05)) {
      let bd = 1e9;
      const ci = col(ax),
        cj = col(az);
      for (let j = cj - 2; j <= cj + 2; j++)
        for (let i = ci - 2; i <= ci + 2; i++) {
          if (i < 1 || j < 1 || i >= N - 1 || j >= N - 1) continue;
          const k = j * N + i,
            d = hypot(X(k) - ax, Z(k) - az);
          if (d < bd && grid[who][k] && !fenced(who, side, ax, az, X(k), Z(k), 0.05) && !solid(who, X(k), Z(k))) {
            bd = d;
            s = k;
          }
        }
    }
    let e = nearest(who, bx, bz, s, false, side);
    if (e < 0) return null;
    // no parking against a tree, if there is room close by
    if (trunks(who, bx, bz, bx, bz, able)) {
      const o = nearest(who, bx, bz, s, false, side, k => !woods.hit(X(k), Z(k), X(k), Z(k)), 6);
      if (o >= 0) e = o;
    }
    const ex = free(who, bx, bz) && at(bx, bz) === e && !solid(who, bx, bz) ? bx : X(e),
      ez = ex === bx ? bz : Z(e);
    looked = 0;
    if (clear(who, ax, az, ex, ez, side, able) && hypot(ex - ax, ez - az) < 60)
      return gates(who, side, ax, az, [[ex, ez]]);
    const g = grid[who],
      car = who === 'vehicle',
      ei = e % N,
      ej = (e / N) | 0,
      least = car ? 0.7 : 1,
      guess = k => {
        const a = Math.abs((k % N) - ei),
          b = Math.abs(((k / N) | 0) - ej);
        return (Math.max(a, b) + 0.414 * Math.min(a, b)) * step * least;
      };
    run++;
    let n = 0,
      best = s,
      bh = guess(s);
    const push = k => {
        let i = n++;
        while (i) {
          const p = (i - 1) >> 1;
          if (F[heap[p]] <= F[k]) break;
          heap[i] = heap[p];
          i = p;
        }
        heap[i] = k;
      },
      pop = () => {
        const top = heap[0],
          k = heap[--n];
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= n) break;
          if (c + 1 < n && F[heap[c + 1]] < F[heap[c]]) c++;
          if (F[heap[c]] >= F[k]) break;
          heap[i] = heap[c];
          i = c;
        }
        heap[i] = k;
        return top;
      };
    G[s] = 0;
    F[s] = bh;
    from[s] = -1;
    mark[s] = run;
    push(s);
    while (n) {
      const k = pop();
      if (shut[k] === run) continue;
      shut[k] = run;
      looked++;
      if (k === e) {
        best = e;
        break;
      }
      const h = guess(k);
      if (h < bh) {
        bh = h;
        best = k;
      }
      const i = k % N,
        j = (k / N) | 0;
      for (let b = -1; b < 2; b++)
        for (let a = -1; a < 2; a++) {
          if (!a && !b) continue;
          const x = i + a,
            y = j + b;
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          const q = y * N + x;
          if (!g[q] || shut[q] === run || (a && b && (!g[j * N + x] || !g[y * N + i]))) continue;
          let c = G[k] + (a && b ? 1.414 : 1) * step * (car && road[q] ? 0.7 : 1);
          if (fence !== null && fence.near[k] + fence.near[q] > 0 && snags(who, side, X(k), Z(k), X(q), Z(q), able))
            c += fence.round;
          // round a tree if there is a way. Tanks go through, but not for nothing
          if (car && woods !== null && woods.near[k] + woods.near[q] > 0 && woods.hit(X(k), Z(k), X(q), Z(q)))
            c += able & 2 ? woods.push : woods.round;
          if ((mark[q] === run && c >= G[q]) || n >= heap.length) continue;
          if (barred(X(k), Z(k), X(q), Z(q), room[who]) || solid(who, (X(k) + X(q)) / 2, (Z(k) + Z(q)) / 2)) continue;
          if (cut(who, side, k, q)) continue;
          mark[q] = run;
          G[q] = c;
          F[q] = c + guess(q);
          from[q] = k;
          push(q);
        }
    }
    const way = [];
    for (let k = best; k >= 0; k = from[k]) way.push([X(k), Z(k)]);
    way.reverse();
    if (best === e) way[way.length - 1] = [ex, ez];
    way[0] = [ax, az];
    // pull the route tight: skip corners that can be cut, but stay on roads
    const out = [];
    let i = 0;
    while (i < way.length - 1) {
      let j = i + 1;
      for (let t = Math.min(way.length - 1, i + 14); t > i + 1; t--) {
        const same = !car || !road[at(...way[i])] || way.slice(i, t + 1).every(p => road[at(...p)]);
        if (same && clear(who, ...way[i], ...way[t], side, able)) {
          j = t;
          break;
        }
      }
      out.push(way[j]);
      i = j;
    }
    return gates(who, side, ax, az, out.length ? out : [[ex, ez]]);
  }
  const start = (who, x, z, fx, fz, side = 0) => {
    let s;
    if (fx !== undefined) {
      s = at(fx, fz);
      if (!grid[who][s]) s = nearest(who, fx, fz, undefined, false, side);
      if (s >= 0 && shutIn(who, side, s)) {
        const o = outside(who, side, fx, fz);
        if (o >= 0) s = o;
      }
    }
    const k = nearest(who, x, z, s, false, side);
    return k < 0 ? [x, z] : grid[who][at(x, z)] && at(x, z) === k && !solid(who, x, z) ? [x, z] : [X(k), Z(k)];
  };
  return {
    find,
    clear,
    free,
    pocket,
    block,
    open: reopen,
    near: start,
    onRoad: (x, z) => road[at(x, z)] === 1,
    solid,
    wall: (ax, az, bx, bz, r, who = 'vehicle', side = 0) => fenced(who, side, ax, az, bx, bz, r),
    // how many squares a place joins up with. The same rule for a shut-in square as find() has
    joined: (who, x, z, side = 0) => {
      let k = nearest(who, x, z, undefined, false, side);
      if (k >= 0 && shutIn(who, side, k)) {
        const o = outside(who, side, x, z);
        if (o >= 0) k = o;
      }
      return k < 0 ? 0 : many[side][who][label[side][who][k]];
    },
    // can one get from the first place to the second?
    together: (who, ax, az, bx, bz, side = 0) => {
      let a = nearest(who, ax, az, undefined, false, side);
      if (a >= 0 && shutIn(who, side, a)) {
        const o = outside(who, side, ax, az);
        if (o >= 0) a = o;
      }
      const b = nearest(who, bx, bz, undefined, false, side);
      return a >= 0 && b >= 0 && label[side][who][a] === label[side][who][b];
    },
    wooded: w => {
      woods = w;
    },
    fenced: f => {
      fence = f;
    },
    mend,
    // after pieces were added. soft: they stop vehicles only, so the soldiers' ground is as it was
    relabel: soft => {
      join('vehicle');
      if (!soft) join('soldier');
    },
    // the numbers as they are now, to put back without working them out again
    keep: () => {
      const L = label.map(s => ({ ...s })),
        M = many.map(s => ({ ...s }));
      return () =>
        [0, 1].forEach(side => {
          Object.assign(label[side], L[side]);
          Object.assign(many[side], M[side]);
        });
    },
    room,
    N,
    step,
    stats: () => looked,
  };
}
// opens the packed squares written by tools/paths.mjs
export function unpack(text, N) {
  const s = atob(text),
    half = (N * N) / 2,
    o = new Uint8Array(N * N);
  for (let k = 0; k < half; k++) if ((s.charCodeAt(k >> 3) >> (k & 7)) & 1) o[k] = o[N * N - 1 - k] = 1;
  return o;
}
