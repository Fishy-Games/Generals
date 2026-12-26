// Tests orders that wait for their turn, patrol routes and formations, without drawing. npm run check runs it.
// Alone: node tools/queue.mjs
import { riverMatch } from '../core/game/river.js';
import { step, spawn, order, alive } from '../core/game/match.js';
import { SPECS } from '../core/game/rules.js';
import { MOST } from '../core/game/queue.js';
import { places } from '../core/game/formation.js';
import { pathToFileURL } from 'node:url';
const far = (u, [x, z]) => Math.hypot(u.x - x, u.z - z);

export function test() {
  const er = [],
    ok = (c, m) => c || er.push(m);
  const fresh = () => {
      const m = riverMatch({ seed: 'queue', money: 0 });
      return [m, m.units.find(u => u.side === 0 && u.type === 'centre')];
    },
    add = (m, side, type, x, z) => {
      const [a, b] = SPECS[side][type].move === 'air' ? [x, z] : m.nav.near(SPECS[side][type].move, x, z);
      return spawn(m, { side, type, x: a, z: b, turn: 0 });
    },
    run = (m, seconds, until = () => false) => {
      for (let i = 0; i < seconds * 10 && !until(); i++) {
        step(m);
        m.events.length = 0;
      }
    },
    spot = (m, x, z) => m.nav.near('vehicle', x, z);
  for (const type of ['tank', 'squad', 'heli']) {
    // three stops, in order, and none before the one before it
    const [m, c] = fresh(),
      u = add(m, 0, type, c.x + 60, c.z - 20),
      stops = [spot(m, c.x + 60, c.z - 90), spot(m, c.x + 120, c.z - 90), spot(m, c.x + 120, c.z - 30)],
      seen = [];
    stops.forEach(([x, z]) => order(m, 0, { kind: 'move', ids: [u.id], x, z, queued: true }));
    run(m, 240, () => {
      stops.forEach((p, i) => far(u, p) < 9 && !seen.includes(i) && seen.push(i));
      return seen.length === 3 && u.order.kind === 'idle';
    });
    ok(seen.join() === '0,1,2' && !u.todo.length, `${type}: it goes past its stops as ${seen}`);
  }
  {
    // an order without Shift empties the list, and so does Stop. The list is not endless
    const [m, c] = fresh(),
      u = add(m, 0, 'tank', c.x + 60, c.z - 20),
      go = (x, z, queued) => order(m, 0, { kind: 'move', ids: [u.id], x, z, queued });
    go(c.x + 60, c.z - 90, true);
    go(c.x + 120, c.z - 90, true);
    run(m, 1);
    ok(u.order.kind === 'move' && u.todo.length === 1, `after two orders ${u.todo.length} wait`);
    go(c.x + 100, c.z - 20);
    run(m, 0.2);
    ok(!u.todo.length, 'a plain order leaves the list as it was');
    go(c.x + 60, c.z - 90, true);
    order(m, 0, { kind: 'stop', ids: [u.id] });
    run(m, 0.2);
    ok(!u.todo.length && u.order.kind === 'idle', 'Stop leaves orders waiting');
    for (let i = 0; i < MOST + 5; i++) go(c.x + 60 + i, c.z - 90, true);
    run(m, 0.2);
    ok(u.todo.length <= MOST, `${u.todo.length} orders wait`);
  }
  {
    // it fights first, and only then drives on. A target that is gone by then is left out
    const [m, c] = fresh(),
      u = add(m, 0, 'tank', c.x + 60, c.z - 20),
      foes = [1, 2].map(i => Object.assign(add(m, 1, 'truck', c.x + 60 + i * 30, c.z - 90), { order: { kind: 'hold' } })),
      last = spot(m, c.x + 120, c.z - 30);
    for (const t of foes) order(m, 0, { kind: 'attack', ids: [u.id], target: t.id, queued: true });
    order(m, 0, { kind: 'move', ids: [u.id], x: last[0], z: last[1], queued: true });
    let early = false;
    run(m, 200, () => {
      early ||= alive(foes[0]) && far(u, last) < 9;
      return far(u, last) < 9;
    });
    ok(!early && foes.every(t => !alive(t)) && far(u, last) < 9, 'a tank does not attack two trucks and then drive on');
  }
  {
    // a patrol after a move, with four stops, round and round
    const [m, c] = fresh(),
      us = [0, 1].map(i => add(m, 0, 'tank', c.x + 50 + i * 12, c.z - 20)),
      route = [spot(m, c.x + 60, c.z - 60), spot(m, c.x + 60, c.z - 110), spot(m, c.x + 110, c.z - 110), spot(m, c.x + 110, c.z - 60)],
      ids = us.map(u => u.id),
      seen = [];
    order(m, 0, { kind: 'move', ids, x: c.x + 100, z: c.z - 20, queued: true });
    order(m, 0, { kind: 'patrol', ids, route, queued: true });
    run(m, 200, () => {
      if (us[0].order.kind === 'patrol')
        us[0].order.pts.forEach((p, i) => far(us[0], p) < 14 && seen.at(-1) !== i && seen.push(i));
      return seen.length > 6;
    });
    ok(seen.slice(0, 6).join() === '0,1,2,3,0,1', `a patrol of four stops goes ${seen}`);
    ok(us.every(u => u.order.kind === 'patrol'), 'one of two tanks is not on patrol');
    ok(far(us[0], [us[1].x, us[1].z]) > 5, 'two tanks patrol on the same line');
    // another order for a unit on patrol starts at once, because a patrol never finishes
    order(m, 0, { kind: 'move', ids, x: c.x + 60, z: c.z - 20, queued: true });
    run(m, 0.3);
    ok(us.every(u => u.order.kind === 'move'), 'what waits behind a patrol never starts');
  }
  {
    // the shape of each formation, and that nobody shares a place
    const [m, c] = fresh(),
      us = Array.from({ length: 7 }, (_, i) => add(m, 0, i < 4 ? 'tank' : 'squad', c.x + 40 + i * 12, c.z - 20)),
      to = [c.x + 160, c.z - 20],
      size = shape => {
        const p = places(m, us, to, { shape }),
          f = p[0].face,
          a = p.map(q => (q.x - to[0]) * Math.cos(f) - (q.z - to[1]) * Math.sin(f)),
          b = p.map(q => (q.x - to[0]) * Math.sin(f) + (q.z - to[1]) * Math.cos(f)),
          long = v => Math.max(...v) - Math.min(...v);
        for (let i = 0; i < 7; i++)
          for (let k = 0; k < i; k++)
            ok(Math.hypot(p[i].x - p[k].x, p[i].z - p[k].z) > 3, `${shape}: two units get the same place`);
        ok(shape === 'free' ? !p[0].pace : p.every(q => q.pace === SPECS[0].squad.speed), `${shape}: the wrong pace`);
        return [long(a), long(b)];
      },
      line = size('line'),
      column = size('column'),
      wedge = size('wedge');
    size('free');
    ok(line[1] > line[0] * 3, `a line is ${line.map(Math.round)} m`);
    ok(column[0] > column[1] * 2, `a column is ${column.map(Math.round)} m`);
    ok(wedge[0] > 20 && wedge[1] > 40, `a wedge is ${wedge.map(Math.round)} m`);
    // they arrive together
    const ids = us.map(u => u.id);
    order(m, 0, { kind: 'move', ids, x: to[0], z: to[1], shape: 'line' });
    run(m, 10);
    ok(us.every(u => u.speed <= SPECS[0].squad.speed + 0.05), 'a tank in a formation leaves the soldiers behind');
  }
  return er;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const er = test();
  console.log(er.length ? er.map(e => 'FAIL ' + e).join('\n') : 'ok   orders that wait, routes and formations');
  process.exit(er.length ? 1 : 0);
}
