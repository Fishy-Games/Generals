// What shines at night on Dry River: floodlights on buildings, headlights, street lamps, fires and explosions. Only for show:
// a lamp gives nothing away, because it burns only where the player already sees the unit. core/map/river/night.js draws them.
import { PLOTS, PROPS, SITES, height } from '../map/river/land.js';
import { alive } from './match.js';
import { spec } from './rules.js';
const WHITE = [1, 0.86, 0.62],
  AMBER = [1, 0.6, 0.26],
  WORK = [0.86, 0.94, 1],
  FIRE = [1, 0.42, 0.12],
  { cos, sin, hypot } = Math;
const lamp = (x, y, z, r, p, c, more) => ({ x, y, z, r, p, c, ...more });
// street lamps in the town and villages, one at the front of every other house, and one at each supply cache and oil well
const STREET = [
  ...PLOTS.filter((p, i) => (i >> 1) % 2 === 0).map(p => [
    p.x,
    p.z,
    p.turn,
    (p.d || p.depth || 9) * 0.5 + 3,
    15,
    5,
    AMBER,
  ]),
  ...PROPS.filter(p => p.id === 'petrol-station').map(p => [p.x, p.z, 0, 0, 18, 5.5, WHITE]),
  ...SITES.map(s => [s.x, s.z, s.turn, 7, 17, 5.5, WHITE]),
].map(([x, z, turn, out, r, up, c]) => {
  const X = x + cos(turn) * out,
    Z = z - sin(turn) * out;
  return lamp(X, height(X, Z) + up, Z, r, 5, c);
});
// far: metres from the camera beyond which small lamps are left out
export function shining({ match, army, fx, low, eye, side }) {
  const out = [...STREET],
    far = low ? 420 : 800;
  for (const u of match.units) {
    const T = spec(u);
    if (T.men || T.plane || u.in) continue;
    if (T.house && T.radius < 3) continue; // fences and sandbags
    const l = army.look(u);
    if (!l.seen || l.X === undefined || hypot(l.X - eye.x, l.Z - eye.z) > (T.house ? 1600 : far)) continue;
    const c = cos(l.turn),
      s = sin(l.turn),
      // about half its length and half its width
      a = T.radius * (T.house ? 0.84 : 1),
      b = T.radius * (T.house ? 0.8 : 0.45),
      at = (f, r, y, more) => lamp(l.X + c * f + s * r, l.gy + y, l.Z - s * f + c * r, ...more);
    if (!alive(u)) {
      const t = match.t - u.died;
      if (!u.sold && t < 40)
        out.push(
          at(0, 0, 2, [
            T.house ? 26 : 15,
            (1 - t / 40) * (5 + 1.4 * sin(match.t * 9 + u.id) + sin(match.t * 23)),
            FIRE,
            { dot: false },
          ]),
        );
      continue;
    }
    // lights off (stealth.js): nothing shines out. Its own side still makes out the dim light of the dashboard inside
    if (u.dark) {
      if (u.side === side) out.push(at(a * 0.3, 0, 2.3, [1.8, 0.45, [0.35, 0.9, 0.55], { dot: false }]));
      continue;
    }
    if (T.house) {
      if (u.built < 1) out.push(at(a * 0.8, b * 0.8, 6, [20, 5, WORK]));
      else {
        const q = u.type === 'airfield' ? 0.6 : 0.92,
          r = Math.min(26, 9 + a * 0.9);
        if (a < 6) out.push(at(a, 0, 4.5, [r, 4, WHITE]));
        else for (const k of [-1, 1]) out.push(at(a * q, b * q * k, 5.5, [r, 5, WHITE]));
        if (a > 7) out.push(at(-a * q, 0, 5.5, [r, 4, WHITE]));
      }
    } else if (T.height) out.push(at(a * 0.8, 0, (l.y ?? l.gy) - l.gy + 0.4, [3, 1, [1, 0.2, 0.12]]));
    else {
      // narrow and soft: for the look, until first person shows how far a driver needs to see
      out.push(at(a * 0.85, 0, 1.2, [20, 1.7, WHITE, { way: l.turn, open: 0.93, dot: false }]));
      for (const k of [-1, 1]) out.push(at(a, b * 0.62 * k, 1.2, [1.6, 1, WHITE]));
    }
  }
  return fx.glows(out);
}
