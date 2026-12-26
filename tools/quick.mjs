// Quick battle (#89): other numbers than a normal battle, which come and go with it. No battle ends because of the time
import { retune, MONEY, LEVELS, SPECS } from '../core/game/rules.js';
import { riverMatch } from '../core/game/river.js';
import { step } from '../core/game/match.js';

const now = () => JSON.stringify([MONEY, LEVELS, SPECS]);
export function test() {
  const er = [],
    ok = (c, m) => c || er.push(m),
    // both sides still stand after five hours
    goesOn = what => {
      const m = riverMatch({ seed: 'a' });
      m.tick = 180000;
      for (let i = 0; i < 20; i++) step(m);
      ok(m.t > 18000 && !m.over, `${what} battle ends because of the time`);
      return m;
    };
  retune(undefined, false);
  const before = now(),
    centre = SPECS[0].centre.health,
    money = MONEY.start;
  goesOn('a normal');
  retune(undefined, true);
  ok(MONEY.start > money, 'a Quick battle starts with no more money');
  ok(SPECS[0].centre.health < centre, 'buildings are no weaker in a Quick battle');
  ok(goesOn('a Quick').quick === true, 'a Quick battle does not know that it is one');
  retune({});
  ok(SPECS[0].centre.health < centre, 'new numbers from the tuning panel end the Quick battle');
  retune(undefined, false);
  ok(now() === before && !riverMatch({ seed: 'a' }).quick, 'a normal battle after a Quick one has other numbers');
  return er;
}
