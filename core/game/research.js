// The research centre: better armour for each kind of unit, and better fences. Only numbers, no drawing. The prices and
// shares are in data.js.
// Every line has three levels, bought one after another at a side's research centre. What a side has is in
// m.sides[side].has, such as 'vehicles2'.
import { UPGRADES, spec } from './rules.js';
// armour: the kinds of armour a line makes stronger. Fences are for walls, gates, sandbags and tank traps: walls.js
export const LINES = {
  vehicles: { who: 'Tanks and vehicles', armour: ['heavy', 'light'] },
  infantry: { who: 'Soldiers', armour: ['foot'] },
  aircraft: { who: 'Helicopters and planes', armour: ['air'] },
  fences: { who: 'Walls, gates, sandbags and tank traps', armour: [] },
};
// what a wall is made of at each fence level, from none to all three, and which piece of the model that is. Walls that
// stand already change with it, as armour counts at once for units that are there
export const FENCES = [
  ['Earth walls', 'earth_straight'],
  ['Concrete walls', 'plain_straight'],
  ['Concrete walls with razor wire', 'wall_straight'],
  ['Strong walls with steel plates', 'strong_straight'],
];
export const LEVELS = 3,
  ALL = Object.keys(LINES).flatMap(l => Array.from({ length: LEVELS }, (_, i) => l + (i + 1)));
const cut = id => [id?.slice(0, -1), +id?.slice(-1)];
export const lineOf = id => (ALL.includes(id) ? cut(id)[0] : null);
export function level(m, side, line) {
  const h = m.sides[side].has;
  let n = 0;
  while (n < LEVELS && h.has(line + (n + 1))) n++;
  return n;
}
// the level to buy next, or null when a side has them all
export const next = (m, side, line) => {
  const n = level(m, side, line);
  return n < LEVELS ? line + (n + 1) : null;
};
export const role = id => {
  const l = lineOf(id);
  if (!l) return UPGRADES[id]?.role;
  const less = `${LINES[l].who} take ${Math.round(UPGRADES[id].less * 100)}% less damage`;
  return l === 'fences' ? `${FENCES[cut(id)[1]][0]}. ${less}` : less;
};
// '' when it may be bought, otherwise why not. The price comes later, in base.js
export function barred(m, side, id) {
  const [l, n] = cut(id);
  if (m.sides[side].has.has(id)) return 'You already have that';
  return level(m, side, l) < n - 1 ? 'Research the level before it first' : '';
}
// the share of the damage that still gets through to this unit
const lineFor = u =>
  spec(u).piece ? 'fences' : Object.keys(LINES).find(l => LINES[l].armour.includes(spec(u).armour));
export const through = (m, u) => {
  const l = lineFor(u),
    n = l ? level(m, u.side, l) : 0;
  return n ? 1 - UPGRADES[l + n].less : 1;
};
export const armourLevel = (m, u) => {
  const l = lineFor(u);
  return l ? level(m, u.side, l) : 0;
};
// for the computer player: which armour helps this army most, and by how much more than the units it could buy instead.
// 10% less damage is like a ninth more army.
// The army counts twice, because the units that replace it later get the armour too
export const worthMost = (m, side, army) =>
  Object.keys(LINES)
    .filter(l => LINES[l].armour.length) // it builds no walls
    .map(l => {
      const id = next(m, side, l);
      if (!id) return [null, -Infinity];
      const n = level(m, side, l),
        had = n ? UPGRADES[l + n].less : 0,
        mine = army.filter(u => lineFor(u) === l).reduce((c, u) => c + spec(u).cost, 0);
      return [id, 2 * mine * ((1 - had) / (1 - UPGRADES[id].less) - 1) - UPGRADES[id].cost];
    })
    .sort((a, b) => b[1] - a[1])[0];
