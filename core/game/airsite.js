// The air defence site: a radar and a launcher that fire only at aircraft in the air. Only numbers, no drawing.
// match.js runs it. Its numbers are in data.js, its rules in the RULES.md of the two sites
import { spec, SPECS, DT } from './rules.js';
import { alive, out, visible, sightline, fire, wrap, facing } from './match.js';
import { stock, loaded } from './ammo.js';
import { coming } from './planes.js';
import { done } from './base.js';
import { skin } from './zones.js';
import { hypot } from '../exact.js';
const { abs, sign, ceil, PI } = Math;
const SLEW = 1.6, // radians a second the launcher and the engagement radar turn. Only for show
  STOP = 110; // degrees to each side the drawn launcher turns at most
// how far it reaches now. Badly damaged, its radar reaches less far
export const cover = h => (h.health < spec(h).health / 2 ? spec(h).damagedRange : spec(h).weapons[0].range);

// where the drawn launcher stands, in degrees from straight ahead, on its way to the angle of what it aims at. It
// can't turn past its stops, so a target that passes behind takes it round by the front
export const swing = (was, angle, dt) => {
  const to = Math.max(-STOP, Math.min(STOP, (wrap(angle) * 180) / PI)),
    step = (SLEW * dt * 180) / PI;
  return was === undefined ? to : was + Math.max(-step, Math.min(step, to - was));
};

export function sites(m) {
  for (const h of m.units) if (h.type === 'sam' && alive(h)) watch(m, h);
}
function watch(m, h) {
  const T = spec(h);
  h.cool[0] = Math.max(0, h.cool[0] - DT);
  // no power: no radar, and nothing moves
  if (!done(h) || m.sides[h.side].low) {
    h.target = 0;
    return;
  }
  const far = t => hypot(t.x - h.x, t.z - h.z),
    // an aircraft it may fire at. One that the missiles in the air will already kill is left alone
    can = t =>
      !!t &&
      t.side !== h.side &&
      spec(t).move === 'air' &&
      out(t) &&
      skin(t) === 'air' &&
      far(t) >= T.closest &&
      far(t) <= cover(h) &&
      coming(m, t) < t.health &&
      visible(m, t, h.side) &&
      sightline(m, h, t);
  // the one the player named, or the one it is on, and otherwise the nearest
  const t =
    [m.byId.get(h.first), m.byId.get(h.target)].find(can) ||
    m.units.filter(can).sort((a, b) => far(a) - far(b) || a.id - b.id)[0];
  // new missiles: when it is empty, or has had nothing to shoot at for as long
  if (h.left[0] < T.weapons[0].carried && (h.left[0] < 1 || !t)) {
    h.loading = (h.loading || 0) + DT;
    if (h.loading > T.load - 1e-6) {
      stock(h);
      h.loading = 0;
      m.events.push({ kind: 'full', id: h.id });
    }
  } else h.loading = 0;
  if (!t || !loaded(h, 0)) {
    h.target = 0;
    return;
  }
  // every new aircraft is locked on to first, and its pilot is warned
  if (h.target !== t.id) {
    h.target = t.id;
    h.locked = 0;
    m.events.push({ kind: 'lock', id: t.id, by: h.id });
  }
  h.locked += DT;
  const turn = wrap(facing(t.x - h.x, t.z - h.z) - h.aim);
  h.aim = wrap(h.aim + sign(turn) * Math.min(abs(turn), SLEW * DT));
  if (h.locked > T.lock - 1e-6 && h.cool[0] <= 0) fire(m, h, t, 0);
}
// a right click on an aircraft with sites selected: that one first. Returns true when the order was one of these
export function hearSite(m, o) {
  if (o.kind !== 'attack' || !o.ids) return false;
  const us = o.ids.map(i => m.byId.get(i)).filter(u => u && u.side === o.side && alive(u));
  if (!us.length || !us.every(u => u.type === 'sam')) return false;
  const t = m.byId.get(o.target);
  if (!t || t.side === o.side) return true;
  if (spec(t).move !== 'air') m.events.push({ kind: 'no', side: o.side, why: 'Air defence only hits aircraft' });
  else for (const u of us) u.first = t.id;
  return true;
}
// the circles a player sees on the ground: what the site being placed will reach, with the ones already standing,
// and what a selected one reaches. Each is [x, z, radius]
export const reaches = (m, side, chosen, laying) => [
  ...m.units
    .filter(h => h.type === 'sam' && h.side === side && alive(h) && (laying?.type === 'sam' || chosen.has(h.id)))
    .map(h => [h.x, h.z, cover(h)]),
  ...(laying?.type === 'sam' ? [[laying.x, laying.z, SPECS[side].sam.weapons[0].range]] : []),
];
// what the player is told about a selected site, besides its missiles
export const siteWords = (m, h) =>
  !done(h)
    ? ''
    : m.sides[h.side].low
      ? 'No power: it cannot fire'
      : h.loading
        ? `Loading new missiles, ${ceil(spec(h).load - h.loading)} s`
        : '';
