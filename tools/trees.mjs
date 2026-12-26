// Trees in a battle: everybody has the same ones, tanks push them over, other vehicles drive round them. Part of npm run check -- battle
import { pathToFileURL } from 'url';
import { riverMatch } from '../core/game/river.js';
import { spawn, step, order } from '../core/game/match.js';
import { spec } from '../core/game/rules.js';
import { layout, TREES } from '../core/map/river/plants.js';
const { hypot, min, max } = Math;
export function test() {
  const er = [],
    ok = (t, w) => t || er.push('trees: ' + w),
    fresh = () => {
      const m = riverMatch({ seed: 'trees', money: 1e5 });
      m.felled = [];
      return m;
    },
    run = (m, stop, most) => {
      for (let i = 0; i < most * 10 && !stop(); i++) {
        step(m);
        for (const e of m.events.splice(0)) if (e.kind === 'tree') m.felled.push(e);
      }
      return stop();
    },
    add = (m, type, x, z) => spawn(m, { side: 0, type, x, z, turn: 0 });
  // phones and computers have the same trees, and the battle knows where they are
  const [a, b] = [true, false].map(low => {
      const L = layout(low);
      return TREES.flatMap(n => L[n].map(t => [t.x, t.z]));
    }),
    { list } = fresh().woods;
  ok(a.length === b.length && a.every((t, i) => t[0] === b[i][0] && t[1] === b[i][1]), 'a phone has other trees');
  ok(list.length === b.length && list.every((t, i) => hypot(t[0] - b[i][0], t[1] - b[i][1]) < 0.06), 'the battle has other trees than the picture');
  // from one side of a wood to the other: a truck keeps clear of the trunks, a tank goes straight through
  const trunk = (m, p) => min(...m.woods.around(...p, 12).map(t => hypot(t[0] - p[0], t[1] - p[1])), 99),
    trips = [];
  {
    const m = fresh();
    for (const [x, z] of m.woods.list) {
      if (trips.length > 5) break;
      const p = [x - 30, z],
        q = [x + 30, z];
      if (trips.some(t => hypot(t[0][0] - p[0], t[0][1] - p[1]) < 150) || !m.woods.hit(...p, ...q)) continue;
      if ([p, q].some(k => trunk(m, k) < 5) || !m.nav.clear('vehicle', ...p, ...q, 0, 2)) continue;
      trips.push([p, q]);
    }
  }
  ok(trips.length > 3, 'test: no trees to drive at');
  for (const [p, q] of trips) {
    const go = type => {
      const m = fresh(),
        u = add(m, type, ...p);
      order(m, 0, { kind: 'move', ids: [u.id], x: q[0], z: q[1] });
      let close = 99;
      const there = run(
        m,
        () => {
          close = min(close, trunk(m, [u.x, u.z]));
          return hypot(u.x - q[0], u.z - q[1]) < 6;
        },
        60,
      );
      return { m, u, there, close };
    };
    const car = go('truck'),
      tank = go('tank'),
      where = p.map(Math.round);
    ok(car.there, `a truck does not get past the trees at ${where}`);
    ok(car.close > 1.2, `a truck drives ${car.close.toFixed(1)} m from a trunk at ${where}`);
    ok(!car.m.felled.length, 'a truck pushes a tree over');
    ok(tank.there, `a tank does not get past the trees at ${where}`);
    ok(tank.m.felled.every(e => tank.m.woods.down[e.tree]), 'a tree fell and still stands');
    if (tank.m.felled.length) {
      // the gap stays open for the others
      const [x, z] = list[tank.m.felled[0].tree];
      ok(!tank.m.woods.around(x, z, 0.5).length, 'a fallen tree still blocks the way');
    }
    trips.felled = (trips.felled || 0) + tank.m.felled.length;
  }
  ok(trips.felled > 0, 'a tank never pushes a tree over');
  // the same battle twice
  const twice = [0, 1].map(() => {
    const m = fresh(),
      us = [0, 1, 2].map(i => add(m, i ? 'tank' : 'truck', trips[0][0][0], trips[0][0][1] + i * 9));
    order(m, 0, { kind: 'move', ids: us.map(u => u.id), x: trips[0][1][0], z: trips[0][1][1] });
    run(m, () => 0, 20);
    return JSON.stringify([us.map(u => [u.x, u.z, u.turn]), m.felled]);
  });
  ok(twice[0] === twice[1], 'the same orders gave two battles');
  // a building takes the trees under it away
  {
    const m = fresh(),
      [x, z] = trips[0][1],
      n = m.woods.around(x, z, 40).length;
    ok(m.woods.under(x, z, 0, 40, 40).length >= n && !m.woods.around(x, z, 38).length, 'a building stands among trunks');
  }
  return er;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const er = test();
  console.log(er.length ? 'FAIL trees\n     - ' + er.join('\n     - ') : 'ok   trees');
  process.exitCode = er.length ? 1 : 0;
}
