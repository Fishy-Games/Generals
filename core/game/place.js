// What the panel at the top right says about a supply cache or an oil well. Only words and numbers, no drawing.
// foe.js does the same for an enemy, and says what the answer holds. A well that changed hands unseen stays secret
import { MONEY } from './rules.js';
import { alive } from './match.js';
const count = n => Math.ceil(n).toLocaleString('en');

export const placeFacts = (m, s, side) => (s.kind === 'cache' ? cache(m, s, side) : well(s, side));

function cache(m, s, side) {
  const trucks = m.units.filter(
      u => u.side === side && u.type === 'truck' && alive(u) && u.order.kind === 'gather' && u.order.site === s.i,
    ).length,
    share = s.full ? s.left / s.full : 0;
  return {
    tag: 'Supply cache',
    name: s.name,
    role: s.left ? '' : 'Empty',
    pic: 'assets/neutral/supply-point/thumb.jpg',
    share,
    low: share <= 0.25,
    lines: [
      `$${count(s.left)} left of $${count(s.full)}`,
      `A truck carries $${count(MONEY.truck)} each trip`,
      `Your trucks working here: ${trucks || 'none'}`,
    ],
  };
}

function well(s, side) {
  const holder = s.flag[side],
    // a side knows about a capture when it is its own squad, or its own well
    t = s.taking && (s.taking.side === side || s.side === side) ? s.taking : null,
    part = t ? Math.min(1, t.t / MONEY.capture) : 0;
  return {
    tag: 'Oil well',
    foe: holder === 1 - side,
    name: s.name,
    role: holder < 0 ? 'Nobody holds it' : holder === side ? 'Yours' : 'Held by the enemy',
    pic: 'assets/neutral/oil-derrick/thumb.jpg',
    // the bar is how far a capture is
    share: t ? part : null,
    low: !!t && t.side !== side,
    lines: [
      t && `${t.side === side ? 'Your squad is' : 'The enemy is'} taking it, ${Math.floor(part * 100)}%`,
      `Gives ${count(MONEY.again)} oil every ${MONEY.every} seconds`,
      holder !== side &&
        `A rifle squad takes it in ${MONEY.capture} seconds, for ${count(MONEY.first)} oil the first time`,
    ].filter(Boolean),
  };
}
