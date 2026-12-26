// Challenges: a battle against the computer with a goal of its own, picked in the menu. All of it is Proposed: the
// three goals are the owner's list, the strength of the enemy and its extra attack groups are first guesses.
// No drawing here. The battle asks this file, so a saved challenge plays back the same: replay.js keeps its name.
// match.js calls press() and verdict() in every step, base.js asks refuses() before anything is made
import { spec, DT, MOST } from './rules.js';
import { spawn, alive, facing } from './match.js';
import { STEPS, stepOf } from './lesson.js';
import { count } from './base.js';
import { has } from './ammo.js';
import { clock } from './history.js';
import { hypot } from '../exact.js';

export const LAST = 600; // seconds to hold out. It is a goal, never a time limit: reaching it wins
// Hold out: the enemy gets these for nothing, on top of what it builds itself, and they drive straight at the player.
// [seconds, what]. The way takes them a little under 2 minutes, so the last ones are there before the end
export const GROUPS = [
  [90, { carrier: 1 }],
  [150, { carrier: 2 }],
  [210, { tank: 1, carrier: 1 }],
  [270, { tank: 2 }],
  [330, { tank: 2, carrier: 1 }],
  [390, { tank: 2, carrier: 2 }],
  [440, { tank: 3, carrier: 2 }],
];
const wells = m => m.sites.filter(s => s.kind === 'well'),
  held = (m, side) => wells(m).filter(s => s.side === side).length,
  FALLEN = 'Every enemy building is destroyed.';

// won(m, side, fallen): why the player has won, or ''. fallen: the enemy has no buildings left.
// so(m, side): how far along the player is
export const CHALLENGES = {
  // the lesson for whoever is new. It has its own button in the menu: lesson.js. calm: the computer player does nothing.
  // quick: with the numbers of a Quick battle, so nobody waits long
  first: {
    name: 'Your first battle',
    note: 'A lesson, one step at a time',
    level: 'easy',
    lesson: true,
    calm: true,
    quick: true,
    won: m => (alive(m.byId.get(m.challenge.camp)) ? '' : 'You took the enemy camp.'),
    so: (m, side) => `Step ${stepOf(m, side) + 1} of ${STEPS.length}`,
  },
  hold: {
    name: 'Hold out for 10 minutes',
    note: 'Attack groups keep coming, stronger each time. Keep one building standing',
    level: 'normal',
    won: (m, side, fallen) => (m.t > LAST - DT / 2 ? 'You held out for 10 minutes.' : fallen ? FALLEN : ''),
    so: m => `Hold out: ${clock(Math.max(0, Math.ceil(LAST - m.t - DT / 2)))} left`,
  },
  // the battle goes on when the enemy has no buildings left, so the wells can still be taken
  wells: {
    name: 'Take every oil well',
    note: 'Hold them all at the same moment. Destroying the enemy base is not enough',
    level: 'normal',
    won: (m, side) => (wells(m).length && held(m, side) === wells(m).length ? 'You hold every oil well.' : ''),
    so: (m, side) => `Oil wells: ${held(m, side)} of ${wells(m).length}`,
  },
  tanks: {
    name: 'Win without tanks',
    note: 'You can make everything else. The enemy has tanks. Destroy every enemy building',
    level: 'normal',
    bans: ['tank'],
    won: (m, side, fallen) => (fallen ? 'Every enemy building is destroyed, without one tank.' : ''),
    so: (m, side) => `No tanks. Enemy buildings destroyed: ${m.units.filter(u => u.side !== side && razed(u)).length}`,
  },
};
// destroyed, not sold. Only what counts for winning: no bunkers, nests or towers, and no hangar of an airfield
const razed = u => !alive(u) && !u.sold && spec(u).house && !spec(u).garrison && !spec(u).shed;

// makes a new match a challenge for the player on `side`. Before its first step
export function take(m, id, side) {
  m.challenge = { id, side, raid: new Set(), calm: !!CHALLENGES[id].calm };
  if (CHALLENGES[id].lesson) pitch(m, 1 - side);
}
// the camp to attack in the lesson: tents with one squad in front, on the player's side of the river
export const CAMP = { ahead: 470, aside: 60 };
function pitch(m, foe) {
  const [x, z] = m.sides[1 - foe].home,
    [a, b] = m.sides[foe].home,
    d = hypot(a - x, b - z),
    [u, v] = [(a - x) / d, (b - z) / d],
    on = (f, s) => [x + u * f - v * s, z + v * f + u * s],
    [X, Z] = on(CAMP.ahead, CAMP.aside),
    h = spawn(m, { side: foe, type: 'barracks', x: X, z: Z, turn: facing(-u, -v) }),
    [l, w] = spec(h).house;
  m.nav.block(X, Z, l + 3, w + 3, h.turn, h.id);
  m.challenge.camp = h.id;
  const [p, q] = m.nav.near('soldier', ...on(CAMP.ahead - 45, CAMP.aside));
  spawn(m, { side: foe, type: 'squad', x: p, z: q, turn: facing(-u, -v) });
}
export const progress = m => CHALLENGES[m.challenge.id].so(m, m.challenge.side);
// why the player can't make this in the challenge, or ''
export const refuses = (m, side, type) =>
  side === m.challenge.side && CHALLENGES[m.challenge.id].bans?.includes(type) ? 'Not in this challenge' : '';

// who has won, or null. out: which sides have no buildings left
export function verdict(m, out) {
  const { id, side } = m.challenge;
  if (out[side]) return { winner: 1 - side, t: m.t, why: 'You have no buildings left.' };
  const why = CHALLENGES[id].won(m, side, out[1 - side]);
  return why ? { winner: side, t: m.t, why } : null;
}

// ---------- Hold out: the groups that attack. The computer player leaves them alone (enemy.js)
export function press(m) {
  const { id, side, raid } = m.challenge;
  if (id !== 'hold' || m.over) return;
  const group = GROUPS.find(([t]) => m.tick === Math.round(t / DT));
  if (group) arrive(m, 1 - side, group[1]);
  if (m.tick % 20) return;
  const homes = m.units.filter(u => u.side === side && alive(u) && spec(u).house);
  if (!homes.length) return;
  const to = new Map(); // a building of the player: who goes there
  for (const i of raid) {
    const u = m.byId.get(i);
    if (!alive(u)) raid.delete(i);
    else if (u.order.kind === 'idle' && !u.target && !u.lamed) {
      // out of ammunition: from now on the computer player looks after it
      if (!has(u, 0)) {
        raid.delete(i);
        continue;
      }
      const far = h => hypot(h.x - u.x, h.z - u.z),
        h = homes.reduce((a, b) => (far(b) < far(a) ? b : a));
      to.set(h, [...(to.get(h) || []), i]);
    }
  }
  for (const [h, ids] of to) m.inbox.push({ kind: 'advance', ids, x: h.x, z: h.z, side: 1 - side });
}
// a group stands ready in front of the enemy base, next to each other
function arrive(m, foe, what) {
  const [x, z] = m.sides[foe].home,
    [a, b] = m.sides[1 - foe].home,
    d = hypot(a - x, b - z),
    [u, v] = [(a - x) / d, (b - z) / d],
    all = Object.entries(what)
      .flatMap(([type, n]) => Array(n).fill(type))
      .slice(0, Math.max(0, MOST - count(m, foe)));
  all.forEach((type, i) => {
    const k = (i - (all.length - 1) / 2) * 14,
      [X, Z] = m.nav.near(spec({ type, side: foe }).move, x + u * 100 - v * k, z + v * 100 + u * k);
    m.challenge.raid.add(spawn(m, { side: foe, type, x: X, z: Z, turn: facing(u, v) }).id);
  });
  if (all.length) m.events.push({ kind: 'raid', side: 1 - foe });
}
