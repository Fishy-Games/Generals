// Tests the artillery strike with the battle's own rules, without drawing. npm run check runs it. Alone: node tools/barrage.mjs
import { pathToFileURL } from 'node:url';
import { riverMatch } from '../core/game/river.js';
import { step, order, alive, spawn } from '../core/game/match.js';
import { spec, STRIKE, DT } from '../core/game/rules.js';
import { at } from '../core/game/base.js';
import { makeEnemy } from '../core/game/enemy.js';
import { unarmed, watched, danger, worthStriking } from '../core/game/barrage.js';

export function test() {
  const er = [],
    ok = (c, m) => c || er.push(m),
    add = (m, side, type, x, z) => spawn(m, { side, type, x, z, turn: 0, built: 1 }),
    run = (m, s) => {
      const seen = [];
      for (let i = 0; i < s / DT; i++) {
        step(m);
        seen.push(...m.events.splice(0));
      }
      return seen;
    },
    fresh = (lab = true) => {
      const m = riverMatch({ seed: 'barrage' }),
        c = m.units[0];
      m.sides[0].money = m.sides[0].oil = 1e5;
      if (lab) {
        add(m, 0, 'lab', ...at(c, 0, 90));
        add(m, 0, 'power', ...at(c, 0, -60));
      }
      if (lab) m.sides[0].has.add('artillery');
      m.sides[0].guns = 0;
      return [m, c];
    },
    call = (m, x, z) => order(m, 0, { kind: 'strike', x, z });

  // who may call one
  {
    const [m, c] = fresh(false);
    call(m, c.x, c.z);
    ok(run(m, 0.1).some(e => e.kind === 'no' && /research/.test(e.why)), 'a strike needs no research centre');
  }
  {
    const [m, c] = fresh();
    ok(riverMatch({ seed: 'b' }).sides[0].guns === STRIKE.first, 'the first strike has not to be waited for');
    m.sides[0].money = STRIKE.cost - 1;
    ok(/Not enough/.test(unarmed(m, 0)), 'a strike is free');
    m.sides[0].money = 1e5;
    const foe = m.units[1];
    ok(watched(m, 0, c.x + 40, c.z) && !watched(m, 0, foe.x, foe.z), 'the wrong places can be seen');
    call(m, foe.x, foe.z);
    ok(
      run(m, 0.1).some(e => e.kind === 'no' && /sees/.test(e.why)) && !m.strikes.length && m.sides[0].money === 1e5,
      'shells fall on a place nobody sees',
    );
    call(m, NaN, 0);
    run(m, 0.1);
    ok(!m.strikes.length, 'a strike on no place at all');
  }
  // the research has to be done first
  {
    const [m, c] = fresh();
    m.sides[0].has.delete('artillery');
    ok(/Research the artillery strike/.test(unarmed(m, 0)), 'a strike needs no research');
  }
  // what it does: a warning, time to leave, then every shell, on friend and foe
  {
    const [m] = fresh(),
      S = m.sides[0],
      x = 0,
      z = -300,
      eye = add(m, 0, 'sniper', x + 150, z),
      foes = [0, 1, 2, 3].map(i => add(m, 1, 'truck', x + (i % 2) * 14 - 7, z + (i > 1 ? 7 : -7))),
      own = add(m, 0, 'truck', x, z),
      far = add(m, 1, 'truck', x - danger() - 25, z);
    ok(watched(m, 0, x, z), 'a sniper does not see the place for the test');
    call(m, x, z);
    const early = run(m, STRIKE.delay - 0.5);
    ok(S.money === 1e5 - STRIKE.cost && S.oil === 1e5 - STRIKE.oil, 'a strike is not paid for');
    ok(early.filter(e => e.kind === 'incoming' && e.side === 1).length === 1, 'the other side is not warned once');
    ok(!early.some(e => e.kind === 'shell') && foes.every(f => f.health === spec(f).health), 'shells come too early');
    ok(/ready/.test(unarmed(m, 0)), 'the next strike is ready at once');
    const late = run(m, STRIKE.over + 2).filter(e => e.kind === 'shell');
    ok(late.length === STRIKE.shells, `${late.length} shells came down`);
    ok(
      late.every(e => Math.hypot(e.x - x, e.z - z) <= STRIKE.spread + 0.01),
      'a shell came down outside the circle',
    );
    ok(foes.filter(f => !alive(f)).length >= 2, 'trucks stand in a strike unharmed');
    ok(own.health < spec(own).health, 'a strike spares its own side');
    ok(far.health === spec(far).health && eye.health === spec(eye).health, 'a strike reaches outside its circle');
    ok(m.kills[0] >= foes.filter(f => !alive(f)).length, 'what a strike destroys is not counted');
    ok(!m.strikes.length, 'a strike never ends');
    run(m, STRIKE.time - STRIKE.delay - STRIKE.over);
    ok(!unarmed(m, 0), `the next strike is not ready in time: ${unarmed(m, 0)}`);
  }
  // nobody of the other side near it: no warning. One who comes later is still told
  {
    const [m] = fresh();
    add(m, 0, 'sniper', 150, -300);
    call(m, 0, -300);
    ok(!run(m, 2).some(e => e.kind === 'incoming'), 'the other side is warned about a place it has nothing at');
    add(m, 1, 'truck', 0, -300);
    ok(run(m, 1).some(e => e.kind === 'incoming'), 'one who comes later is not warned');
  }
  // one that starts moving at the warning gets away
  {
    const [m] = fresh(),
      t = add(m, 1, 'tank', 0, -300);
    add(m, 0, 'sniper', 150, -300);
    call(m, 0, -300);
    run(m, 1);
    order(m, 1, { kind: 'move', ids: [t.id], x: -110, z: -300 });
    run(m, STRIKE.delay + STRIKE.over);
    ok(t.health > spec(t).health * 0.6, `a tank that leaves at once keeps ${Math.round(t.health)} hitpoints`);
  }
  // where the computer would call one: on much that stands still, and never on its own
  {
    const [m] = fresh(),
      foes = [0, 1, 2, 3, 4].map(i => add(m, 1, 'tank', i * 7, -300));
    add(m, 0, 'sniper', 150, -300);
    ok(worthStriking(m, 0, foes), 'five tanks are not worth a strike');
    ok(!worthStriking(m, 0, foes.slice(0, 1)), 'one tank is worth a strike');
    add(m, 0, 'truck', 10, -290);
    ok(!worthStriking(m, 0, foes), 'the computer shells its own units');
  }
  // the computer calls one by itself on Normal and Hard, and never on Easy
  for (const level of ['easy', 'normal', 'hard']) {
    const [m] = fresh(),
      think = makeEnemy(m, 0, level),
      foes = [0, 1, 2, 3, 4].map(i => add(m, 1, 'tank', i * 7, -300));
    for (const f of foes) {
      f.order = { kind: 'hold' };
      f.left.fill(0);
      f.clip.fill(0);
    }
    add(m, 0, 'sniper', 150, -300);
    let called = 0;
    for (let i = 0; i < 12 / DT; i++) {
      think();
      step(m);
      called += m.events.splice(0).filter(e => e.kind === 'strike' && e.side === 0).length;
    }
    ok(called === (level === 'easy' ? 0 : 1), `the computer on ${level} calls ${called} strikes`);
  }
  // the same battle twice gives the same shells
  {
    const one = () => {
      const [m] = fresh();
      add(m, 0, 'sniper', 150, -300);
      call(m, 0, -300);
      return run(m, STRIKE.delay + STRIKE.over + 1)
        .filter(e => e.kind === 'shell')
        .map(e => [e.x, e.z])
        .join();
    };
    ok(one() === one(), 'the same strike comes down differently');
  }
  return er;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test();
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
