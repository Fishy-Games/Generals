// What the panel at the top right says about an enemy that was clicked: what it is, its class and its health. Only words
// and numbers, no drawing. What it carries, makes or plans stays secret. place.js does the same for caches and oil wells.
// The answer: {tag, name, role, pic, share, low, foe, lines}. share: how full the bar is, or null for no bar.
// null when it is gone, or when side can't see it any more
import { spec } from './rules.js';
import { alive, shows, spotted, men } from './match.js';
import { done } from './base.js';
import { rankMark } from './veterans.js';
const count = n => Math.ceil(n).toLocaleString('en');

export function foeFacts(m, id, side) {
  const u = m.byId.get(id);
  if (!u || u.side === side || !alive(u) || !shows(m, u, side)) return null;
  const T = spec(u),
    name = T.name[u.side],
    share = Math.min(1, u.health / T.health);
  return {
    tag: 'Enemy',
    foe: true,
    name,
    role: T.role === name ? '' : T.role,
    pic: `assets/ui/${T.ids[u.side]}${T.part ? '-' + T.part : ''}.webp`,
    share,
    low: share <= 0.5,
    lines: [
      `Health ${count(u.health)} of ${count(T.health)}`,
      T.house && !spotted(m, u, side) && 'Not in sight: a unit has to see it before anyone can fire',
      T.house && !done(u) && `Being built, ${Math.floor(u.built * 100)}%`,
      u.tier && `Armed with: ${T.weapons.map(w => w.name.toLowerCase()).join(' and ')}`,
      T.men > 1 && `${men(u)} of ${T.men} soldiers`,
      rankMark([u])?.name,
      T.weak && `Weak against: ${T.weak[0].toLowerCase()}${T.weak.slice(1)}`,
    ].filter(Boolean),
  };
}
