// Tests orders that wait for their turn, patrol routes and formations, without drawing. npm run check runs it.
// Alone: node tools/queue.mjs
import { riverMatch } from '../core/game/river.js';
import { step, spawn, order, alive } from '../core/game/match.js';
import { SPECS } from '../core/game/rules.js';
import { MOST } from '../core/game/queue.js';
import { places, FORMS } from '../core/game/formation.js';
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
  // every formation there is: nobody shares a place, small and large, and twice the room when spread out
  for (const shape of Object.keys(FORMS))
    for (const n of [1, 2, 3, 4, 5, 7, 9, 16, 40]) {
      const p = FORMS[shape].at(n, Math.floor(n / 4));
      ok(p.length === n && p.flat().every(Number.isFinite), `${shape}: ${p.length} places for ${n}`);
      let least = 9;
      p.forEach(([a, b], i) => p.slice(0, i).forEach(q => (least = Math.min(least, Math.hypot(a - q[0], b - q[1])))));
      ok(least > 0.85, `${shape} of ${n}: two units are ${least.toFixed(2)} gaps apart`);
      ok(p.every(q => Math.abs(q[1]) < 12), `${shape} of ${n} is too wide`);
    }
  {
    // the soft ones inside or behind, room, and where they look
    const [m, c] = fresh(),
      us = ['truck', 'tank', 'air', 'tank', 'tank', 'tank', 'tank', 'tank'].map((t, i) =>
        add(m, 0, t, c.x + 40 + i * 12, c.z - 20),
      ),
      to = [c.x + 160, c.z - 20],
      open = { ...m, nav: { ...m.nav, near: (_, x, z) => [x, z] } },
      out = (shape, more) => {
        const p = places(open, us, to, { shape, ...more }),
          x = p.reduce((s, q) => s + q.x, 0) / 8,
          z = p.reduce((s, q) => s + q.z, 0) / 8;
        return p.map(q => ({ ...q, d: Math.hypot(q.x - x, q.z - z), dx: q.x - x, dz: q.z - z }));
      },
      frail = q => ['truck', 'air'].includes(q.u.type);
    for (const shape of ['coil', 'diamond']) {
      const p = out(shape),
        hard = Math.max(...p.filter(q => !frail(q)).map(q => q.d));
      ok(p.filter(frail).every(q => q.d < hard), `${shape}: a truck stands outside`);
    }
    ok(
      out('coil').every(q => frail(q) || Math.cos(q.face) * q.dx - Math.sin(q.face) * q.dz > q.d * 0.9),
      'all-round: a tank does not look out',
    );
    const looks = out('bone').map(q => q.face);
    ok(new Set(looks.map(f => f.toFixed(2))).size === 2, 'a herringbone does not look both ways');
    const near = Math.max(...out('wedge').map(q => q.d)),
      wide = Math.max(...out('wedge', { spread: true }).map(q => q.d));
    ok(Math.abs(wide / near - 2) < 0.01, `spread out is ${(wide / near).toFixed(2)} times as wide`);
  }
  {
    // on open ground they form up early and hold it all the way
    const m = riverMatch({ seed: 'queue' }),
      us = Array.from({ length: 6 }, (_, i) => add(m, 0, 'tank', 100 + (i % 3) * 12, 300 + (i > 2) * 12));
    order(m, 0, { kind: 'move', ids: us.map(u => u.id), x: 330, z: 300, shape: 'diamond' });
    step(m);
    const end = us.map(u => [u.order.x, u.order.z]),
      off = () => {
        const o = us.map((u, i) => [u.x - end[i][0], u.z - end[i][1]]),
          x = o.reduce((s, q) => s + q[0], 0) / 6,
          z = o.reduce((s, q) => s + q[1], 0) / 6;
        return Math.max(...o.map(q => Math.hypot(q[0] - x, q[1] - z)));
      };
    run(m, 90, () => us.reduce((s, u) => s + u.x, 0) / 6 > 230);
    ok(us.every(u => u.order.kind === 'move') && off() < 9, `half way a unit is ${off().toFixed(1)} m out of its place`);
    run(m, 90, () => us.every(u => u.order.kind === 'idle'));
    ok(us.every((u, i) => far(u, end[i]) < 6), 'they do not stand in the formation at the end');
  }
  {
    // planes: the others fly behind the leader, also after he has arrived, and on when he is lost
    const [m, c] = fresh(),
      us = [0, 1, 2, 3].map(i => add(m, 0, 'jet', c.x + i * 60, c.z));
    for (const u of us) Object.assign(u, { phase: 'air', alt: 150, speed: 100, fuel: 1e4 });
    order(m, 0, { kind: 'move', ids: us.map(u => u.id), x: -c.x, z: -c.z, shape: 'finger' });
    step(m);
    const lead = us.find(u => !u.wing),
      far4 = () => us.filter(u => u !== lead).map(u => Math.hypot(u.x - lead.x, u.z - lead.z));
    ok(us.filter(u => u.wing).length === 3, 'a finger four has no single leader');
    run(m, 8);
    ok(
      lead.order.kind === 'move' && Math.max(...far4()) < 160 && Math.min(...far4()) > 20,
      `the jets are ${far4().map(Math.round)} m from their leader`,
    );
    run(m, 30);
    ok(Math.max(...far4()) < 200, `round the target they are ${far4().map(Math.round)} m from their leader`);
    lead.health = 0;
    run(m, 10);
    ok(us.filter(alive).length === 3 && us.filter(alive).every(u => u.speed > 60), 'without a leader they stop flying');
    order(m, 0, { kind: 'move', ids: [us.find(u => alive(u)).id], x: 0, z: 0 });
    step(m);
    ok(!us.find(u => alive(u)).wing, 'a new order does not end the formation');
  }
  return er;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const er = test();
  console.log(er.length ? er.map(e => 'FAIL ' + e).join('\n') : 'ok   orders that wait, routes and formations');
  process.exit(er.length ? 1 : 0);
}
