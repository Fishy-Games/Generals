// A hit on the tracks stops a tank. It can't drive or turn its hull until engineers put the track back on, but its
// turret still turns and it still shoots. Only numbers, no drawing. ballistics.js throws the track.
import { MEND, DT } from './rules.js';
import { alive } from './match.js';
// what can throw a track, MEND.snap of the times. Machine guns and cannon bursts only scratch it.
// Every time was too often: stuck tanks die, and the computer player could no longer finish a battle
const BREAKS = ['shell', 'missile', 'charge'];

// a shot with weapon w has hit the tracks of v
export function lame(m, v, w) {
  if (v.lamed || !alive(v) || !BREAKS.includes(w.kind) || m.random() >= MEND.snap) return;
  v.lamed = true;
  v.speed = v.link = 0;
  m.events.push({ kind: 'lamed', id: v.id });
}
// the track is on again, and it carries on with what it was told
export function freed(m, v) {
  v.lamed = false;
  v.link = 0;
  m.events.push({ kind: 'going', id: v.id });
}
// a team of engineers works on the track for one step. k: its share of the full speed
export function refit(m, v, k) {
  v.link += DT * k;
  if (v.link > MEND.track - DT / 2) freed(m, v);
}
