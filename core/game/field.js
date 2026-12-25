// Engineers repairing vehicles where they are. The repair bay is quicker: this is for when it is far away, or not
// built. Only numbers, no drawing. base.js runs it.
import { spec, MEND, DT } from './rules.js';
import { alive, facing } from './match.js';
import { seek, done } from './base.js';
import { worn } from './repair.js';
const { hypot, min } = Math;
const REACH = 0.5; // metres between a team and the vehicle, on top of both their sizes
const LEFT = 30; // once a team has got to it, further off than this and it has driven away
export const TEAMS = 2; // that is all there is room for round one vehicle. The second helps half as much

// one team for one step. Returns false when there is nothing more for it to do
export function patch(m, u, v) {
  const o = u.order,
    S = m.sides[u.side],
    T = spec(v),
    d = hypot(v.x - u.x, v.z - u.z),
    there = d <= T.radius + spec(u).radius + REACH;
  if (!worn(v) || v.bay || (o.there && d > LEFT)) return false;
  if (!there) {
    seek(m, u, ...m.nav.near('soldier', v.x, v.z, u.x, u.z));
    return true;
  }
  o.there = true;
  u.path = null;
  u.settle = facing(v.x - u.x, v.z - u.z);
  if (v.speed > 0.2) return true;
  if (v.crewed !== m.tick) v.teams = 0;
  v.crewed = m.tick;
  if (++v.teams > TEAMS) return true;
  const part = min((DT / MEND.field) * (v.teams > 1 ? 0.5 : 1), 1 - v.health / T.health),
    cost = T.cost * MEND.share * part;
  if (S.money < cost) {
    m.events.push({ kind: 'no', side: u.side, why: 'Not enough supplies to go on repairing' });
    return false;
  }
  S.money -= cost;
  v.health = min(T.health, v.health + T.health * part);
  v.patched = m.t;
  v.patcher = u.id; // the sparks are drawn on this team's side
  if (!worn(v)) {
    v.health = T.health;
    m.events.push({ kind: 'mended', id: v.id });
  }
  return true;
}

// for the computer player: a damaged vehicle that engineers should see to now. It stands still, not in a fight, and
// there is no repair bay, which would be quicker. mine: all it has
export function casualty(m, mine, home, foes) {
  if (mine.some(h => h.type === 'repair' && done(h))) return null;
  const far = (a, b) => hypot(a.x - b.x, a.z - b.z),
    taken = v => mine.some(e => e.order.kind === 'work' && e.order.target === v.id);
  return mine
    .filter(
      v =>
        alive(v) &&
        worn(v) &&
        v.health < spec(v).health * 0.85 &&
        !v.bay &&
        !v.target &&
        ['idle', 'hold'].includes(v.order.kind) &&
        far(v, home) < 200 &&
        !foes.some(f => far(f, v) < 200) &&
        !taken(v),
    )
    .sort((a, b) => a.health / spec(a).health - b.health / spec(b).health || a.id - b.id)[0];
}
