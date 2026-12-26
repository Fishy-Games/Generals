// The artillery strike, called from the command centre once there is a research centre: pick a place that somebody of
// yours sees, pay, and after some seconds shells come down there. Friend and foe are hurt alike, and the other side is
// warned when it has something there. Only numbers, no drawing. match.js runs it. All of it is Proposed
import { spec, STRIKE, DT } from './rules.js';
import { alive, out, wreck, sightline } from './match.js';
import { owns, done } from './base.js';
import { crew } from './works.js';
import { harm } from './ballistics.js';
import { through } from './research.js';
import { shelter } from './walls.js';
import { price } from './numbers.js';
import { sin, cos, hypot } from '../exact.js';
const { PI, min, max, sqrt } = Math,
  EDGE = 960;

// why no strike can be called now, or ''
export function unarmed(m, side) {
  const S = m.sides[side];
  if (!owns(m, side, 'centre')) return 'Build a command centre first';
  if (!owns(m, side, 'lab')) return 'Build a research centre first';
  if (!S.has.has('artillery')) return 'Research the artillery strike first';
  if (S.guns > 0) return "The guns aren't ready yet";
  if (S.money < STRIKE.cost || S.oil < STRIKE.oil) return `Not enough supplies. Costs ${price(STRIKE)}`;
  return '';
}
// how nearly the guns are ready, from 0 to 1
export const loadedShare = (m, side) => 1 - max(0, m.sides[side].guns) / STRIKE.time;
// does somebody of this side see this place at this moment? The same eyes as in look() of match.js
export function watched(m, side, x, z) {
  const spot = { x, z, side, type: 'engineer', alt: 0 };
  return m.units.some(h => {
    if (h.side !== side || !out(h) || h.built < 1) return false;
    const u = (spec(h).garrison && crew(m, h)) || h, // a manned building sees with the eyes of the soldiers inside
      T = spec(u),
      far = T.sight * (u.reach || 1) * (spec(h).warns && m.sides[side].low ? 0.5 : 1),
      d = hypot(h.x - x, h.z - z);
    return d < far && (d < 25 || T.spy || sightline(m, u, spot));
  });
}
// as far from the place as a shell can still hurt
export const danger = () => STRIKE.spread + STRIKE.blast;

// the order: {kind: 'strike', x, z}. Returns true when nobody else needs to hear it
export function hearStrike(m, o) {
  if (o.kind !== 'strike') return false;
  if (!Number.isFinite(o.x) || !Number.isFinite(o.z)) return true;
  const S = m.sides[o.side],
    x = max(-EDGE, min(EDGE, o.x)),
    z = max(-EDGE, min(EDGE, o.z)),
    why = unarmed(m, o.side) || (watched(m, o.side, x, z) ? '' : 'None of your units sees that place');
  if (why) {
    m.events.push({ kind: 'no', side: o.side, why });
    return true;
  }
  S.money -= STRIKE.cost;
  S.oil -= STRIKE.oil;
  S.guns = STRIKE.time;
  const s = { side: o.side, x, z, born: m.t, fallen: 0, told: false };
  m.strikes.push(s);
  m.events.push({ kind: 'strike', side: o.side, x, z });
  return true;
}
// one shell comes down: it hurts everything on the ground that is near enough, half as much at its edge
function fall(m, s, x, z) {
  const w = { kind: 'bomb', damage: STRIKE.damage },
    from = { side: s.side, type: 'centre' };
  m.events.push({ kind: 'shell', side: s.side, x, y: m.height(x, z), z });
  for (const t of [...m.units, ...m.walls]) {
    const T = spec(t);
    if (!out(t) || t.gone || (T.move === 'air' && t.alt > 3)) continue;
    const d = max(0, hypot(t.x - x, t.z - z) - (T.radius || 1));
    if (d > STRIKE.blast) continue;
    // an aircraft that stands on the ground is as thin as a car
    const hurt = T.move === 'air' ? w.damage.light : harm(from, w, t);
    wreck(m, t, hurt * (1 - (0.5 * d) / STRIKE.blast) * through(m, t) * shelter(m, t, x, z));
    if (!alive(t) && !t.piece && t.side !== s.side) m.kills[s.side]++;
  }
}
// once a step: the guns are made ready, the other side is warned, and shells come down
export function strikes(m) {
  m.sides.forEach((S, side) => {
    if (S.guns > 0 && S.has.has('artillery') && owns(m, side, 'lab')) S.guns -= DT;
  });
  for (const s of m.strikes) {
    const foe = 1 - s.side,
      t = m.t - s.born;
    // whoever has something there hears it coming, also when it goes there later
    if (!s.told && m.units.some(u => u.side === foe && out(u) && hypot(u.x - s.x, u.z - s.z) < danger() + 10)) {
      s.told = true;
      m.events.push({ kind: 'incoming', side: foe, x: s.x, z: s.z });
    }
    while (s.fallen < STRIKE.shells && t >= STRIKE.delay + (STRIKE.over * s.fallen) / STRIKE.shells) {
      s.fallen++;
      const a = m.random() * 2 * PI,
        r = sqrt(m.random()) * STRIKE.spread;
      fall(m, s, s.x + cos(a) * r, s.z + sin(a) * r);
    }
  }
  if (m.strikes.some(s => s.fallen >= STRIKE.shells)) m.strikes = m.strikes.filter(s => s.fallen < STRIKE.shells);
}
// the place a computer player would pick: where the most enemy value stands still that it sees, and nobody of its own.
// null when nothing there is worth the price
export function worthStriking(m, side, foes) {
  const mine = m.units.filter(u => u.side === side && out(u) && !(spec(u).move === 'air' && u.alt > 3)),
    still = foes.filter(f => out(f) && !(f.speed > 0.5) && spec(f).move !== 'air');
  let best = null,
    most = STRIKE.cost * 1.5;
  for (const f of still) {
    const near = (u, r) => hypot(u.x - f.x, u.z - f.z) < r;
    if (mine.some(u => near(u, danger() + 15))) continue;
    const worth = still.reduce((n, u) => n + (near(u, STRIKE.spread) ? spec(u).cost || 0 : 0), 0);
    if (worth > most && watched(m, side, f.x, f.z)) {
      most = worth;
      best = { x: f.x, z: f.z };
    }
  }
  return best;
}
