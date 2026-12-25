// Quick battle (#89): one whole battle on quick ends in time, and a normal battle still has the numbers of data.js
import { battle } from './battle.mjs';
import { retune, MONEY, LEVELS, SPECS, LIMIT } from '../core/game/rules.js';
import { timeUp } from '../core/game/quick.js';
import { riverMatch, forces } from '../core/game/river.js';
import { step } from '../core/game/match.js';

const now = () => JSON.stringify([MONEY, LEVELS, SPECS]);
// who wins when the time is up, when Russia has one more building than the USA, built this far
export function lastSecond(built) {
  const m = riverMatch({ army: forces({ power: [[60, -840]] }, [1]) });
  m.units.find(u => u.type === 'power').built = built;
  m.limit = 0.1;
  step(m);
  return m.over?.winner;
}
export function test() {
  const er = [],
    ok = (c, m) => c || er.push(m);
  retune(undefined, false);
  const before = now(),
    centre = SPECS[0].centre.health,
    money = MONEY.start;
  retune(undefined, true);
  ok(MONEY.start > money, 'a Quick battle starts with no more money');
  ok(SPECS[0].centre.health < centre, 'buildings are no weaker in a Quick battle');
  retune({});
  ok(SPECS[0].centre.health < centre, 'new numbers from the tuning panel end the Quick battle');
  {
    const unit = (side, cost) => ({ side, cost }),
      m = { t: LIMIT - 1, limit: LIMIT, units: [unit(0, 300), unit(1, 500), unit(1, 400)], over: null };
    ok(LIMIT >= 600 && LIMIT <= 1200, `a Quick battle may run ${LIMIT} seconds`);
    timeUp(m, u => u.cost);
    ok(!m.over, 'a Quick battle ends before its time is up');
    m.t = LIMIT;
    timeUp(m, u => u.cost);
    ok(m.over?.winner === 1 && m.over.time, 'when time is up, the side with more left standing does not win');
  }
  ok(lastSecond(1) === 1, 'a finished building does not count when time is up');
  ok(lastSecond(0.02) === null, 'a building site counts at its full price when time is up');
  const f = battle('normal', 'easy', 'a', 22, false, true);
  ok(f.minutes >= 10 && f.minutes <= 20, `Normal against Easy on Quick ran ${f.minutes} minutes`);
  ok(f.winner === 0, 'Normal does not beat Easy on Quick');
  ok(!f.broken && !f.inside, 'the Quick battle broke a rule of the map');
  retune(undefined, false);
  ok(now() === before && !LIMIT, 'a normal battle after a Quick one has other numbers, or a time limit');
  return er;
}
