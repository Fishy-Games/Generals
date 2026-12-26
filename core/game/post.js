// The mobile command post: a truck from the war factory. It drives to the place that was picked and unpacks into a
// command centre, once. Only numbers, no drawing. match.js runs it.
import { alive } from './match.js';
import { fits, erect, seek } from './base.js';
import { hypot } from '../exact.js';
// the order: {kind:'unpack', ids, x, z, turn}. Without a place it unpacks where it stands. Returns true when nobody else needs to hear it
export function hearPost(m, o, give) {
  if (o.kind !== 'unpack') return false;
  const u = (o.ids || []).map(i => m.byId.get(i)).find(u => u && u.side === o.side && alive(u) && u.type === 'post');
  if (!u) return true;
  const x = o.x ?? u.x,
    z = o.z ?? u.z,
    turn = o.turn ?? u.turn;
  if (![x, z, turn].every(Number.isFinite)) return true;
  const why = fits(m, o.side, 'centre', x, z, turn);
  if (why) {
    m.events.push({ kind: 'no', side: o.side, why });
    return true;
  }
  give(m, u, { kind: 'unpack', to: [x, z, turn] });
  return true;
}
// every step, for each of them. The place is checked again on arrival: something may stand there by then
export function post(m, u) {
  const o = u.order;
  if (o.kind !== 'unpack' || u.legs?.length) return;
  const [x, z, turn] = o.to,
    by = m.nav.near('vehicle', x, z);
  if (hypot(x - u.x, z - u.z) > 12 && hypot(by[0] - u.x, by[1] - u.z) > 4) {
    seek(m, u, ...by);
    return;
  }
  u.path = null;
  if (u.speed > 0.5) return;
  const why = fits(m, u.side, 'centre', x, z, turn);
  if (why) {
    u.order = { kind: 'idle' };
    m.events.push({ kind: 'no', side: u.side, why });
    return;
  }
  u.health = 0;
  u.sold = true;
  u.died = -1e6;
  u.speed = 0;
  u.order = { kind: 'dead' };
  const h = erect(m, u.side, 'centre', x, z, turn);
  h.self = true;
  m.events.push({ kind: 'unpacked', id: h.id, from: u.id });
}
