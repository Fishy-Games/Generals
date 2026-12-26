// Quick battle: a choice in the menu, for a shorter fight. It is the same battle with other numbers, and like every
// battle it has no time limit.
// They are in data.js under game.quick, so the tuning panel shows them. retune (rules.js) puts them on top of the rest
export function quicken(D) {
  const Q = D.game.quick;
  D.game.money.start = Q.money;
  for (const t of [...Object.values(D.units), ...Object.values(D.game.upgrades)]) {
    const all = [t, t.gate, t.sandbags, t.wire, t.trench].filter(Boolean); // these are parts of the walls
    for (const p of [...all, ...(t.upgrades || [])]) if (p.time) p.time *= Q.time;
    if (t.armour === 'house')
      for (const p of all) for (const k of ['health', 'hangar', 'hall']) if (p[k]) p[k] *= Q.house;
  }
  for (const L of Object.values(D.game.levels)) {
    L.first *= Q.attack;
    L.gap *= Q.attack;
  }
}
