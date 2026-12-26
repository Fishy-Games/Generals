// Veterans: a unit that destroys enemies goes up in rank, and every rank makes it a little better. Only numbers, no
// drawing. match.js counts the kills, and spec() in rules.js hands out the better numbers.
// The rank belongs to the crew, not the vehicle: u.vet = {xp, rank}, so it can move on with them. xp is the price of
// everything they destroyed, in times the price of their own unit
import { spec, SPECS, VETERANS } from './rules.js';

// what gets better with a rank, besides the weapons
const BETTER = ['health', 'speed', 'turn', 'turret', 'sight', 'radar', 'planeDamage'];
const NAMES = {
  ground: [
    [
      'Private',
      'Private First Class',
      'Corporal',
      'Sergeant',
      'Staff Sergeant',
      'Sergeant First Class',
      'Master Sergeant',
    ],
    ['Private', 'Yefreitor', 'Junior Sergeant', 'Sergeant', 'Senior Sergeant', 'Starshina', 'Praporshchik'],
  ],
  air: [
    ['Warrant Officer', 'Second Lieutenant', 'First Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel'],
    ['Junior Lieutenant', 'Lieutenant', 'Senior Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel'],
  ],
};

// a unit's numbers at a rank. Kept by the list of weapons, which is a new one whenever the numbers are tuned
const made = new WeakMap();
export function ranked(S, rank) {
  let ranks = made.get(S.weapons);
  if (!ranks) made.set(S.weapons, (ranks = []));
  return (ranks[rank] ||= better(S, 1 + rank * VETERANS.bonus));
}
function better(S, k) {
  const T = { ...S };
  for (const n of BETTER) if (S[n]) T[n] = S[n] * k;
  T.weapons = S.weapons.map(w => ({
    ...w,
    reload: w.reload / k,
    ...(w.change && { change: w.change / k }),
    damage: Object.fromEntries(Object.entries(w.damage).map(([armour, d]) => [armour, d * k])),
  }));
  return T;
}

// its health when its numbers change: as whole as before. Kept a hair under, so that rounding never brings a soldier back
export const scaled = (u, share) => (share < 1 ? share * spec(u).health * (1 - 1e-12) : spec(u).health);
const worth = T => (T.cost || 0) + (T.oil || 0);
// u destroyed t. It counts even when u is dead by the time its shot lands
export function earn(m, u, t) {
  if (!u || u.side === t.side) return;
  const own = worth(SPECS[u.side][u.type]);
  if (!own) return;
  const vet = (u.vet ||= { xp: 0, rank: 0 });
  vet.xp += worth(spec(t)) / own;
  let rank = vet.rank;
  while (rank < VETERANS.ranks.length && vet.xp > VETERANS.ranks[rank] - 1e-9) rank++;
  if (rank === vet.rank) return;
  const share = u.health / spec(u).health;
  vet.rank = rank;
  if (u.health <= 0) return;
  u.health = scaled(u, share);
  m.events.push({ kind: 'rank', id: u.id, side: u.side });
}

export const rankName = u =>
  NAMES[[spec(u).move, spec(u).takes].includes('air') ? 'air' : 'ground'][u.side][u.vet?.rank || 0];
// what the card of some units of one kind shows: the rank of one, or the highest of a group. null while nobody has one
export function rankMark(us) {
  const top = us.reduce((a, u) => ((u.vet?.rank || 0) > (a.vet?.rank || 0) ? u : a)),
    rank = top.vet?.rank;
  if (!rank) return null;
  const many = us.length > 1,
    name = (many ? 'Up to ' : '') + rankName(top),
    better = Math.round(rank * VETERANS.bonus * 1000) / 10;
  return { name, words: `${name}, ${many ? 'up to ' : ''}${better}% better` };
}
