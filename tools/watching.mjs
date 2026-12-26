// Watching two computer players (core/game/watching.js): somebody who watches, without fog and from either side, changes
// nothing in the battle, and the scoreboard says what is true. npm run check runs it. Alone: node tools/watching.mjs
import { pathToFileURL } from 'node:url';
import { riverMatch } from '../core/game/river.js';
import { makeEnemy } from '../core/game/enemy.js';
import { step, visible, shows, mapped, spotted, alive, wreck, spawn } from '../core/game/match.js';
import { foeFacts } from '../core/game/foe.js';
import { standing } from '../core/game/watching.js';
const sum = m =>
  JSON.stringify([
    m.t,
    m.sides.map(s => [s.money, s.oil, s.earned, [...s.has]]),
    m.lost,
    m.units.map(u => [u.id, u.type, u.x, u.z, u.turn, u.health, u.order.kind, u.target]),
  ]);
// a whole battle between two computers. eyes: called ten times a second with the copy that is drawn
function fight(seconds, eyes) {
  const m = riverMatch({ seed: 'watching' }),
    two = [makeEnemy(m, 0, 'hard'), makeEnemy(m, 1, 'normal')],
    seen = Object.assign(Object.create(m), { unveiled: true });
  for (let i = 0; i < seconds * 10; i++) {
    two.forEach(f => f());
    step(m);
    m.events.length = 0;
    if (i % 10 === 0) eyes?.(seen, i);
  }
  return m;
}
export function test() {
  const er = [],
    ok = (c, w) => c || er.push(w);
  let hidden = 0;
  const alone = fight(420),
    watched = fight(420, (v, i) => {
      v.unveiled = i % 30 === 0;
      for (const u of v.units)
        for (const side of [0, 1]) {
          const all = [visible, shows, mapped, spotted].map(f => f(v, u, side));
          if (v.unveiled) ok(all.every(Boolean), `without fog ${u.type} of side ${u.side} is hidden from side ${side}`);
          else if (!all[0]) hidden++;
          foeFacts(v, u.id, side);
        }
      standing(v, 0);
      standing(v, 1);
    });
  ok(sum(alone) === sum(watched), 'a battle goes another way when somebody watches it');
  // an ordinary battle has its fog, whatever the copy that is drawn may do
  ok(
    alone.unveiled === undefined && alone.units.some(u => alive(u) && !visible(alone, u, 1 - u.side)),
    'an ordinary battle has no fog',
  );
  ok(alone.units.length > 30, 'two computers do not build anything');
  ok(hidden > 50, 'with the fog of a side its enemy is never hidden');
  // the scoreboard
  const m = riverMatch({ seed: 'score' }),
    u = spawn(m, { side: 1, type: 'tank', x: 0, z: 0, turn: 0 });
  m.sites.filter(s => s.kind === 'well')[2].side = 1;
  m.sides[1].money = 1234.9;
  const now = standing(m, 1);
  ok(now.Money === '$1,234' && now['Oil wells'] === 1 && now.Units.startsWith('1 of'), `the score says ${JSON.stringify(now)}`);
  wreck(m, u, 1e6);
  ok(!alive(u) && standing(m, 0).Destroyed === 1 && standing(m, 1).Units.startsWith('0 of'), 'a lost tank is not counted');
  return er;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const er = test();
  console.log(er.length ? er.map(e => 'FAIL ' + e).join('\n') : 'ok   watching changes nothing');
  if (er.length) process.exit(1);
}
