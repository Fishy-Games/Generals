// Houses in a battle: vehicles go round them, soldiers go in and are covered there, and a fight inside decides who holds one.
// Part of npm run check -- battle
import { pathToFileURL } from 'url';
import { riverMatch } from '../core/game/river.js';
import { spawn, step, order, alive } from '../core/game/match.js';
import { spec } from '../core/game/rules.js';
import { holders, houseAt, men, refuge } from '../core/game/houses.js';
const { hypot, cos, sin } = Math;
export function test() {
  const er = [],
    ok = (t, w) => t || er.push('houses: ' + w),
    fresh = seed => {
      const m = riverMatch({ seed, money: 1e5 });
      m.told = [];
      return m;
    },
    run = (m, stop, most) => {
      for (let i = 0; i < most * 10 && !stop(); i++) {
        step(m);
        m.told.push(...m.events.splice(0));
      }
      return stop();
    },
    out = (m, h, d, side, type) => {
      const p = m.nav.near(spec({ side, type }).move, h.x + d * sin(h.turn), h.z + d * cos(h.turn));
      return spawn(m, { side, type, x: p[0], z: p[1], turn: 0 });
    },
    pine = m => m.houses.find(h => h.name === 'pine-village-0-usa');
  {
    // every house keeps vehicles out, all the way across it, and has a twin across the middle
    const m = fresh('a');
    ok(m.houses.length > 40, 'too few houses');
    for (const h of m.houses) {
      const x = [cos(h.turn), -sin(h.turn)];
      ok(!m.nav.free('vehicle', h.x, h.z) && !m.nav.clear('vehicle', h.x - x[0] * 14, h.z - x[1] * 14, h.x + x[0] * 14, h.z + x[1] * 14, 0, 2), `a tank drives through ${h.name}`);
      ok(m.houses.some(q => hypot(q.x + h.x, q.z + h.z) < 0.01 && q.kind === h.kind), `${h.name} has no twin`);
    }
  }
  {
    // in, protected, and out again
    const m = fresh('b'),
      h = pine(m),
      u = out(m, h, 40, 0, 'squad'),
      tank = out(m, h, 60, 0, 'tank');
    order(m, 0, { kind: 'enter', ids: [u.id, tank.id], house: h.i });
    ok(run(m, () => u.house === h.i + 1, 40), 'a squad does not get in');
    ok(!tank.house, 'a tank went into a house');
    ok(houseAt(m, u.x, u.z) === h && m.told.some(e => e.kind === 'house' && e.side === 0), 'nobody hears of it');
    const late = out(m, h, 30, 0, 'squad');
    order(m, 0, { kind: 'enter', ids: [late.id], house: h.i });
    run(m, () => false, 15);
    ok(!late.house && m.told.some(e => e.kind === 'no'), 'a second squad pushed in for nothing');
    order(m, 0, { kind: 'move', ids: [u.id], x: h.x + 60, z: h.z + 10 });
    ok(run(m, () => !u.house && hypot(u.x - h.x, u.z - h.z) > 40, 40), 'a squad does not come out');
    ok(u.up === undefined, 'it still looks out of a window');
  }
  {
    // the same enemy squad in the open and in a house: how long it lasts under fire
    const last = inside => {
      const m = fresh('c'),
        h = pine(m),
        u = out(m, h, 12, 0, 'squad'),
        foe = out(m, h, 70, 1, 'mg');
      if (inside) {
        order(m, 0, { kind: 'enter', ids: [u.id], house: h.i });
        run(m, () => u.house, 20);
      }
      u.stance = 'quiet';
      const from = m.t;
      order(m, 1, { kind: 'attack', ids: [foe.id], target: u.id });
      const dead = run(m, () => u.health < spec(u).health / 2, 240);
      return dead ? m.t - from : inside ? 240 : NaN;
    };
    const [open, inside] = [last(false), last(true)];
    ok(open > 3 && inside > open * 1.8, `a house hardly helps: ${open} s in the open, ${inside} s inside`);
  }
  {
    // five go for four, forty times over: somebody always wins, both sides lose men, and it is not always the same one
    let won = 0,
      left = 0;
    const n = 40;
    for (let i = 0; i < n; i++) {
      const m = fresh('storm' + i),
        h = pine(m),
        a = out(m, h, 14, 0, 'squad'),
        b = out(m, h, 14, 1, 'squad');
      a.stance = b.stance = 'quiet';
      b.health = (spec(b).health * 4) / 5;
      order(m, 1, { kind: 'enter', ids: [b.id], house: h.i });
      run(m, () => b.house, 20);
      order(m, 0, { kind: 'enter', ids: [a.id], house: h.i });
      ok(run(m, () => a.house, 20), 'the attackers do not get in');
      ok(run(m, () => alive(a) !== alive(b), 30), 'a fight inside does not end');
      run(m, () => false, 0.3);
      const by = alive(a) ? a : b;
      if (by === a) {
        won++;
        left += men(a);
      }
      ok(holders(m, h).length === 1 && holders(m, h)[0] === by && !h.fight && !by.fray, 'the winner does not hold the house');
      ok(m.told.some(e => e.kind === 'house' && e.won && e.side === by.side), 'nobody hears who won');
    }
    ok(won > n * 0.35 && won < n * 0.9, `five against four win ${won} of ${n}`);
    ok(left / won > 1 && left / won < 4.2, `${(left / won).toFixed(1)} of the five are left when they win`);
  }
  {
    // down ropes from a helicopter, onto a roof with an enemy squad under it
    const m = fresh('d'),
      h = pine(m),
      b = out(m, h, 14, 1, 'squad');
    b.stance = 'quiet';
    order(m, 1, { kind: 'enter', ids: [b.id], house: h.i });
    run(m, () => b.house, 20);
    const heli = spawn(m, { side: 0, type: 'lift', x: h.x + 150, z: h.z, turn: 0 }),
      us = [0, 1].map(() => spawn(m, { side: 0, type: 'squad', x: h.x + 150, z: h.z, turn: 0 }));
    heli.riders = us.map(u => u.id);
    for (const u of us) Object.assign(u, { in: heli.id, stance: 'quiet', order: { kind: 'ride' } });
    order(m, 0, { kind: 'unload', ids: [heli.id], house: h.i });
    ok(run(m, () => us.some(u => u.house), 60), 'nobody comes down the ropes');
    ok(heli.alt > 8, 'the helicopter landed on the roof');
    run(m, () => !h.fight, 60);
    ok(holders(m, h).length > 0, 'nobody holds the house');
    ok(run(m, () => heli.alt > 20 || spec(heli).height <= 20, 40), 'the helicopter does not climb again');
  }
  {
    // the computer player uses a house beside a fight
    const m = fresh('e'),
      h = pine(m),
      u = out(m, h, 12, 0, 'squad'),
      foe = out(m, h, 120, 1, 'squad'),
      last = new Map();
    const [o] = refuge(m, 0, [u], [foe], last);
    ok(o?.house === h.i, 'the computer player passes a house by');
    ok(!refuge(m, 0, [u], [foe], last).length && !refuge(m, 0, [u], [], new Map()).length, 'the computer player goes in for nothing');
  }
  return er;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test();
  console.log(er.length ? er.join('\n') : 'ok   houses: held, stormed and left again');
  process.exit(er.length ? 1 : 0);
}
