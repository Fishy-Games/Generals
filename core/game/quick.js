// Quick battle: a choice in the menu, for a fight of about a quarter of an hour. It is the same battle with other numbers.
// They are in data.js under game.quick, so the tuning panel shows them. retune (rules.js) puts them on top of the rest
export function quicken(D) {
  const Q = D.game.quick;
  D.game.money.start = Q.money;
  for (const t of [...Object.values(D.units), ...Object.values(D.game.upgrades)]) if (t.time) t.time *= Q.time;
  for (const u of Object.values(D.units))
    if (u.armour === 'house') for (const k of ['health', 'hangar', 'hall']) if (u[k]) u[k] *= Q.house;
  for (const L of Object.values(D.game.levels)) {
    L.first *= Q.attack;
    L.gap *= Q.attack;
  }
}

// When the time of a Quick battle is up, the side with more still standing wins, counted in the price of its units and
// buildings. worth(u): the price of what still stands of one unit
export function timeUp(m, worth) {
  if (!m.limit || m.t < m.limit) return;
  const [usa, russia] = [0, 1].map(s => m.units.reduce((n, u) => (u.side === s ? n + worth(u) : n), 0));
  m.over = { winner: usa === russia ? null : usa > russia ? 0 : 1, t: m.t, time: true };
}
