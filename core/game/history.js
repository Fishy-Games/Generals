// What a battle looked like as it went, for the end screen: the money each side has brought in and the price of its
// army, noted every 10 seconds, and the moment that decided it. Only numbers and words, no drawing, and it changes
// nothing in the battle. match.js notes it, endchart.js draws it
import { spec, MONEY } from './rules.js';

export const EVERY = 100; // steps between two notes: 10 seconds. Proposed
export const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// a side's army: the price, supplies and oil together, of everything it has that moves and can fight
const army = (m, side) =>
  m.units.reduce((n, u) => {
    if (u.side !== side || u.health <= 0) return n;
    const T = spec(u);
    return T.move && T.weapons.length ? n + T.cost + (T.oil || 0) : n;
  }, 0);

export function note(m) {
  const h = (m.history ||= []),
    end = m.over?.t;
  if (end === undefined ? h.length && m.tick % EVERY : h.at(-1)?.t >= end) return;
  h.push({ t: end ?? m.t, money: m.sides.map(s => s.earned - MONEY.start), army: [army(m, 0), army(m, 1)] });
}

// The moment that decided it: from when, to the very end, the winner's army was worth more than the loser's. When the
// battle did not end that way there was no such moment, and it says so. side: who is reading. {t, words}
export function turning(history, winner, side) {
  const none = words => ({ t: null, words });
  if (winner !== 0 && winner !== 1) return none('No single moment decided it: nobody won.');
  const loser = 1 - winner,
    won = winner === side,
    had = s => history.some(n => n.army[s] > 0);
  if (!had(0) && !had(1)) return none('No clear moment: neither side built an army.');
  let from = history.length;
  while (from && history[from - 1].army[winner] > history[from - 1].army[loser]) from--;
  if (from === history.length)
    return none(`No clear moment: ${won ? 'you' : 'the enemy'} won without the bigger army.`);
  if (!had(loser)) return none(`No turning point: ${won ? 'the enemy' : 'you'} never had an army.`);
  const t = history[from].t,
    [more, less] = won ? ['your', 'the enemy’s'] : ['the enemy’s', 'yours'];
  return { t, words: `From ${clock(t)} to the end, ${more} army was worth more than ${less}.` };
}
