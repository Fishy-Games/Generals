// An order to fire at one enemy, when a unit can't from where it stands: a hill or a house is in the way, or nobody on its
// side sees the target now. It drives on until it has a clear line, then stops and fires. One that has a clear line from the
// start stays where it is, even when the target is too far away, and so does one that was on hold. Planes find their
// own way: planes.js. Only numbers, no drawing
import { hypot } from '../exact.js';
import { spec } from './rules.js';
import { spotted, visible, sightline } from './match.js';
import { reach, away } from './ballistics.js';
const TRIES = 5; // times it looks for a way without getting any further. Then it gives up

// it can fire from here, now
export const clear = (m, u, t) => spotted(m, t, u.side) && sightline(m, u, t);

// one step of the order. Moves the unit only when it has to
export function chase(m, u, t) {
  const o = u.order,
    T = spec(u);
  // it goes to where its side last saw the target, never to where the target hides now
  if (visible(m, t, u.side)) o.last = [t.x, t.z];
  if ((m.tick + u.id) % 5 && o.chase !== undefined) return;
  if (clear(m, u, t) && (!o.chase || away(u, t) <= reach(u, t))) {
    o.chase = false;
    o.x = o.z = undefined; // a route that was still being looked for is dropped
    u.path = null;
    return;
  }
  o.chase = true;
  const stop = () => {
    u.order = { kind: 'idle' };
    u.path = null;
  };
  if (!o.last || (!visible(m, t, u.side) && hypot(o.last[0] - u.x, o.last[1] - u.z) < 25)) return stop();
  if (u.lamed || u.breach || m.waiting.includes(u.id) || m.t - (o.went ?? -9) < 2) return;
  // on its way to where the target still is
  if (u.path && hypot(o.last[0] - o.to[0], o.last[1] - o.to[1]) < 40) return;
  if (o.from && hypot(o.from[0] - u.x, o.from[1] - u.z) < 5) {
    if (++o.tries >= TRIES) {
      m.events.push({ kind: 'no', side: u.side, why: 'No way to a clear line of fire' });
      return stop();
    }
  } else o.tries = 0;
  o.from = [u.x, u.z];
  o.to = o.last;
  o.went = m.t;
  [o.x, o.z] = T.move === 'air' ? o.last : m.nav.near(T.move, ...o.last, u.x, u.z, u.side);
  m.waiting.push(u.id);
}
