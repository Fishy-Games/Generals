// One battle: units, orders, movement, sight, shooting and winning. It only knows numbers, so it runs the same in a
// browser, a test or another engine.
// makeMatch() sets it up. step(m) moves it on by DT. order(m, side, {...}) is the only way in, for a player and the computer alike.
// The same start and the same orders always give the same battle: chance comes from one seeded list of numbers.
import { DARK, engineOff, hearDark, stalled, start } from './stealth.js';
import { round } from './steer.js';
import { spec, DT, ROAD, REVEAL, MONEY, QUICK } from './rules.js';
import { lay, hear, run, done } from './base.js';
import { stock, has, spent, use, loaded, supply, fetch, full, pad, grounded } from './ammo.js';
import { skin } from './zones.js';
import { watch, duty, WATCH } from './duty.js';
import { cabin, board, doors, wrecked, carries } from './cabin.js';
import { lift } from './lift.js';
import { garrison, crew } from './works.js';
import { crush, grub } from './woods.js';
import { hearHouse, enter, leave, rooms } from './houses.js';
import { fly, hangars, fieldLost } from './planes.js';
import { sheds, hearRebuild } from './hangars.js';
import { hearMend, mend } from './repair.js';
import { hearHeal, care } from './heal.js';
import { escort, follow, aid } from './aid.js';
import { hearDrone, drones, drone } from './drone.js';
import { hearStrike, strikes } from './barrage.js';
import { hearPost, post } from './post.js';
import { turnOf, another, primed, hearEquip, fitOut } from './kit.js';
import { launch, flight, reach, away, harm } from './ballistics.js';
import { settle, cover, listening, hearRetreat } from './pin.js';
import { hearStance, idle } from './stance.js';
import { earn } from './veterans.js';
import { escape, hearCrew, board as crewUp } from './crews.js';
import { sites, hearSite } from './airsite.js';
import { unseen, holds, hidden } from './sniper.js';
import { note } from './history.js';
import { press, verdict } from './challenges.js';
import { chase, clear } from './chase.js';
import { places, keepTogether, paceOf, along, straight } from './formation.js';
import { hearLater, carryOn } from './queue.js';
import { frontGun } from './buggy.js';
import {
  fortify,
  hearWall,
  fences,
  breach,
  breaking,
  walledOff,
  hidden as screened,
  jam,
  waits,
  going,
  atPost,
  snag,
} from './walls.js';
import { sin, cos, atan2, hypot } from '../exact.js';
const { PI, min, max, abs, sign, ceil, floor, sqrt } = Math;
export const wrap = a => {
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return a;
};
export const facing = (dx, dz) => atan2(-dz, dx); // the turn that points a unit's +x along (dx, dz)
const ease = (from, to, most) => {
  const d = wrap(to - from);
  return abs(d) <= most ? to : from + sign(d) * most;
};
export const alive = u => u.health > 0;
export const out = u => u.health > 0 && !u.in; // on the map, not inside a vehicle or a hangar
export const men = u => (spec(u).men ? ceil(u.health / (spec(u).health / spec(u).men)) : 1);

// a new unit or building. Everything on the map goes through here
export function spawn(m, f) {
  const T = spec(f),
    u = {
      id: m.units.length + 1,
      side: f.side,
      type: f.type,
      x: f.x,
      z: f.z,
      turn: f.turn,
      aim: f.turn,
      speed: 0,
      health: T.health,
      alt: T.height || 0,
      order: { kind: 'idle' },
      todo: [], // orders that wait: queue.js
      stance: '', // stance.js
      path: null,
      at: 0,
      cool: T.weapons.map(() => 0),
      target: 0,
      seen: [-99, -99],
      eyes: [-99, -99], // when a side last saw it with its own eyes. seen says when it was last on that side's map
      // for one that is slow to show on radar (mapped): when a side's present contact with it began, and when somebody
      // last had it within his own sight, not only on radar
      first: [-99, -99],
      eyed: [-99, -99],
      hurt: -99,
      shot: -99,
      by: 0,
      stuck: 0,
      tries: 0,
      nudge: 0,
      born: m.t,
      // pin.js. Here from the start: a field that is added later slows every step of the game
      still: 0,
      pinned: false,
      // houses.js: which house it is in, counted from 1, and whether it is fighting in there
      house: 0,
      fray: false,
      // tracks.js and field.js
      lamed: false,
      link: 0,
      patched: -99,
      patcher: 0,
      crewed: -1,
      teams: 0,
      firedFrom: -99,
      firedOn: -99,
      bought: new Set(), // the upgrades this unit has paid for itself
    };
  stock(u);
  if (T.house) {
    u.queue = [];
    u.work = 0;
    u.open = 0;
  }
  if (f.type === 'airfield') {
    u.size = 0;
    u.doors = [0, 0, 0, 0, 0];
    u.strip = 0;
  }
  m.units.push(u);
  m.byId.set(u.id, u);
  return u;
}
// forces: [{side, type, x, z, turn}]. height(x,z): the ground. tall(x,z): what blocks a shot, houses included.
// obstacles: [{x,z,r}], parked cars and wrecks
// sites: supply caches and oil wells. ground(x,z): why nothing can be built there, or ''
export function makeMatch({
  forces,
  sites = [],
  money = MONEY.start,
  oil = MONEY.oil,
  nav,
  height,
  tall = height,
  ground = () => '',
  open = () => true, // is there room for a helicopter to set down? lift.js asks
  obstacles = [],
  woods = null, // the trees: woods.js
  houses = [], // houses.js
  random,
}) {
  const m = {
    t: 0,
    tick: 0,
    units: [],
    byId: new Map(),
    nav,
    height,
    tall,
    ground,
    open,
    random,
    woods,
    houses,
    flying: [],
    events: [],
    inbox: [],
    waiting: [],
    over: null,
    quick: !!QUICK,
    challenge: null, // challenges.js
    obstacles: new Map(),
    lost: [0, 0],
    kills: [0, 0],
  };
  lay(m, sites, money, oil);
  fortify(m);
  const own = forces.map(f => spawn(m, f));
  for (const u of own) {
    const h = spec(u).house;
    if (!h) continue;
    nav.block(u.x, u.z, h[0] + 3, h[1] + 3, u.turn, u.id);
    grub(m, u);
  }
  for (const u of own) if (['vehicle', 'soldier'].includes(spec(u).move)) [u.x, u.z] = nav.near(spec(u).move, u.x, u.z);
  for (const o of obstacles) {
    const k = floor(o.x / 16) * 4096 + floor(o.z / 16);
    (m.obstacles.get(k) || m.obstacles.set(k, []).get(k)).push(o);
  }
  for (const u of own) if (u.type === 'centre') m.sides[u.side].home = [u.x, u.z];
  look(m);
  return m;
}

// kinds: move, advance (move, but stop to fight), stop, hold, attack (needs target: fires at it from where it stands,
// however far that is, but planes fly there), and those in base.js: build, work, gather, capture, train, drop, rally, sell
// crew (a crewman or a pilot takes over a vehicle) is in crews.js
// patrol, circle and guard are in duty.js, load and unload in cabin.js, home (a plane flies back) in planes.js, mend
// (go to a repair bay) in repair.js, treat and discharge (into a field hospital and out again) in heal.js. Guard, given
// to a supply truck, makes it follow: aid.js
// rearm (get more ammunition) is for units on the ground. A helicopter does it by itself. On the pad it first finishes,
// then does what it was told
export const give = (m, u, ord) => {
  if (grounded(u)) {
    u.next = ord;
    return;
  }
  u.order = ord;
  u.path = null;
  u.breach = 0;
  if (!u.legs?.out) u.legs = null;
  u.stuck = u.tries = 0;
  u.wing = u.flight = undefined;
  m.waiting = m.waiting.filter(w => w !== u.id);
};
// a saved or watched battle listens in here: replay.js
export const order = (m, side, o) => (m.tape ? m.tape(side, o) : m.inbox.push({ ...o, side }));
function obey(m, o) {
  // a side that gives up has lost, if nobody has won yet. In a battle between people the server puts this in
  if (o.kind === 'resign') {
    m.over ||= { winner: 1 - o.side, t: m.t, left: true };
    return;
  }
  if (o.ids) o = { ...o, ids: listening(m, [...new Set(o.ids)]) }; // each one once
  if (hearLater(m, o)) return;
  if (
    hearWall(m, o) ||
    hearRetreat(m, o, give) ||
    hearStance(m, o) ||
    hear(m, o) ||
    hearMend(m, o) ||
    hearHeal(m, o) ||
    hearDrone(m, o) ||
    hearStrike(m, o) ||
    hearPost(m, o, give) ||
    hearEquip(m, o) ||
    hearSite(m, o) ||
    hearRebuild(m, o) ||
    hearCrew(m, o) ||
    hearHouse(m, o) ||
    hearDark(m, o) ||
    !o.ids
  )
    return;
  let us = o.ids
    .map(id => m.byId.get(id))
    .filter(u => u && u.side === o.side && alive(u) && (spec(u).move || o.kind === 'unload') && !spec(u).spy);
  if (!us.length) return;
  if (cabin(m, us, o)) return;
  us = us.filter(u => !u.in || spec(u).plane);
  us = escort(m, us, o);
  if (!us.length || watch(m, us, o)) return;
  if (o.kind === 'home') {
    for (const u of us) if (spec(u).plane) give(m, u, { kind: 'home' });
    return;
  }
  if (o.kind === 'stop' || o.kind === 'hold') {
    for (const u of us) give(m, u, { kind: o.kind === 'hold' ? 'hold' : 'idle' });
    return;
  }
  // any other order starts the engine again
  for (const u of us) start(m, u);
  if (o.kind === 'rearm') {
    for (const u of us) if (spec(u).plane) give(m, u, { kind: 'home' });
    const need = us.filter(u => spec(u).move !== 'air' && u.left.length && !full(u));
    if (need.length && !need.filter(u => fetch(m, u)).length)
      m.events.push({
        kind: 'no',
        side: o.side,
        why: need.some(u => spec(u).move === 'soldier')
          ? 'Soldiers rearm at a barracks or beside a supply truck with a load'
          : 'Vehicles rearm at a supply point, a supply centre, a repair bay or a supply truck with a load',
      });
    return;
  }
  if (o.kind === 'attack') {
    const t = m.byId.get(o.target);
    if (!t || !alive(t) || t.side === o.side) return;
    // with a clear line they fire from where they stand, even when it is too far away. Without one they move: chase.js. Planes fly there
    const no = why => m.events.push({ kind: 'no', side: o.side, why }),
      go = us.filter(u => !spent(u) && best(u, t)),
      far = go.filter(u => !spec(u).plane && gapTo(u, t) > reach(u, t) && clear(m, u, t)).length,
      close = go.filter(u => gapTo(u, t) < (best(u, t).least || 0)).length;
    for (const u of go) {
      // one on hold fires at it from where it stands, or not at all, and is on hold again afterwards
      give(m, u, { kind: 'attack', target: t.id, hold: u.order.kind === 'hold' || !!u.order.hold });
      u.target = t.id;
    }
    if (us.every(u => spec(u).spy)) return; // a drone goes there to look
    const dry = u => spent(u) || (spec(u).buggy && !has(u, 0)); // a front gun takes no orders
    if (!go.length) no(us.every(dry) ? 'No ammunition left' : "They can't hurt that");
    else if (close === go.length) no('Too close for grenades: move back');
    else if (go.every(u => u.order.hold && !clear(m, u, t)))
      no('On hold, so they stay. Move them to a clear line of fire');
    else if (far) no(far === go.length ? 'Too far: the shots fall short' : `Too far for ${far} of ${go.length}`);
    return;
  }
  if (!Number.isFinite(o.x) || !Number.isFinite(o.z) || (o.kind !== 'move' && o.kind !== 'advance')) return;
  // a tank with a thrown track keeps the order for later. When none of them can go, say why
  if (us.every(u => u.lamed))
    m.events.push({ kind: 'no', side: o.side, why: 'The track is broken. Send engineers to repair it' });
  // a group keeps its shape: formation.js. An order that waited knows its own place, way to look and pace already
  for (const { u, x, z, ...q } of places(m, us, [o.x, o.z], {
    shape: o.shape,
    face: o.next ? undefined : o.face,
    spread: o.spread === true,
  })) {
    const { face, pace, band, via, track, wing } = o.next ? o : q;
    give(m, u, { kind: o.kind, x, z, face, pace, band, via, track });
    if (spec(u).plane) {
      u.flight = band;
      u.wing = wing;
    }
    m.waiting.push(u.id);
  }
}

const gapTo = away;
// the furthest weapon that hurts this target properly and has something left to fire
export const best = (u, t) => {
  let b = null,
    s = 0;
  for (const [i, w] of spec(u).weapons.entries()) {
    if (w.arc || !has(u, i)) continue; // a front gun takes no orders
    const d = harm(u, w, t) / w.reload;
    if (d > s * 1.0001 && d > 0) {
      if (!b || w.range >= b.range * 0.8 || d > s * 3) {
        b = w;
        s = d;
      }
    }
  }
  return b;
};
const eye = (m, u) =>
  spec(u).move === 'air'
    ? m.height(u.x, u.z) + max(u.alt, 2.4)
    : m.height(u.x, u.z) + (u.up ?? spec(u).up ?? (spec(u).house ? 8 : spec(u).move === 'soldier' ? 1.7 : 2.4));
export function sightline(m, from, b) {
  // a tower and the men up there shoot over a wall
  if (m.walls.length && !((from.up ?? spec(from).up) > 3.5) && screened(m, from, b)) return false;
  const a = from.post || from; // soldiers in a building look from it, the same line as those who look at it
  const d = hypot(a.x - b.x, a.z - b.z),
    n = floor(d / 9),
    y0 = eye(m, a),
    y1 = eye(m, b);
  for (let i = 1; i < n; i++) {
    const t = i / n,
      x = a.x + (b.x - a.x) * t,
      z = a.z + (b.z - a.z) * t;
    if (d * t < (a.house ? 12 : 7) || d * (1 - t) < (b.house ? 12 : 7)) continue; // not the house they are in
    if (m.tall(x, z) > y0 + (y1 - y0) * t) return false;
  }
  return true;
}
export const sees = (m, t, side, radar) => {
  if (!(m.t - t.seen[side] < REVEAL)) t.first[side] = m.t; // it had been lost, so it is picked up anew
  if (!radar) t.eyed[side] = m.t;
  t.eyes[side] = m.t;
  t.seen[side] = max(t.seen[side], m.t);
};
// who can see whom, twice a second
function look(m) {
  for (const s of m.sites) {
    for (const u of m.units)
      if (out(u) && s.flag[u.side] !== s.side && hypot(u.x - s.x, u.z - s.z) < spec(u).sight * 0.8)
        s.flag[u.side] = s.side;
    if (s.side >= 0)
      for (const t of m.units)
        if (t.side !== s.side && out(t) && t.eyes[s.side] < m.t && hypot(t.x - s.x, t.z - s.z) < 60 && !hidden(m, t))
          sees(m, t, s.side);
  }
  // a building stays on the map once it is found, but only one that somebody sees now can be fired at: spotted(). A
  // side without a command centre can't hide its buildings
  for (const h of m.units)
    if (
      spec(h).house &&
      alive(h) &&
      (h.seen[1 - h.side] > 0 || !m.units.some(c => c.side === h.side && c.type === 'centre' && alive(c)))
    )
      h.seen[1 - h.side] = Infinity;
  for (const h of m.units) {
    if (!out(h) || h.built < 1) continue;
    const u = (spec(h).garrison && crew(m, h)) || h, // a manned building sees with the eyes of the soldiers inside
      T = spec(u);
    for (const t of m.units) {
      // one that is slow to show on radar is looked at again after a radar has it: somebody's own eyes count for more
      if (t.side === u.side || !out(t) || (spec(t).radarDelay ? t.eyed : t.eyes)[u.side] >= m.t) continue;
      const d = gapTo(u, t);
      // the radar of a building stops without power, and a tower without power sees half as far
      const radar = T.radar && spec(t).move === 'air' && !(T.house && m.sides[u.side].low),
        dim = spec(h).warns && m.sides[h.side].low ? 0.5 : 1;
      if (
        d < (radar ? T.radar : T.sight * (u.reach || 1) * dim) &&
        (d < 25 || T.spy || sightline(m, u, t)) &&
        !unseen(m, u, t, d)
      )
        sees(m, t, u.side, d >= T.sight * (u.reach || 1) * dim);
    }
  }
}
// Whether a side's units can go for it. Three things hang on this: what may be shot at (this), what is on the small map
// and known to the computer player (mapped), and what is drawn (shows). They differ only for a unit with radarDelay
// unveiled: somebody watches a battle without fog. Only the copy that is drawn has it (main.js), never the battle itself
export const visible = (m, t, side) => m.unveiled || t.side === side || (!t.in && m.t - t.seen[side] < REVEAL);
// on a side's small map, and known to its computer player. A unit with radarDelay only that long after it is picked up,
// and again each time it has been lost (Decided: 5 seconds. Proposed: again each time)
export const mapped = (m, t, side) =>
  visible(m, t, side) &&
  (m.unveiled || t.side === side || !spec(t).radarDelay || m.t - t.first[side] + 1e-6 >= spec(t).radarDelay);
// drawn for a side: at once when somebody has it within his own sight, and on radar only when it is mapped
export const shows = (m, t, side) => visible(m, t, side) && (mapped(m, t, side) || m.t - t.eyed[side] < REVEAL);

// it can be fired at: it is on the map, and somebody on this side sees a building at this moment. A piece of wall is
// left out, because units have to shoot their way through one
export const spotted = (m, t, side) =>
  visible(m, t, side) && (m.unveiled || t.side === side || !spec(t).house || t.piece || m.t - t.eyes[side] < REVEAL);

// may: which targets each weapon is allowed, such as through the slits of a bunker
export function choose(m, u, may = () => true) {
  const T = spec(u),
    o = u.order,
    now = m.byId.get(u.target);
  if (o.kind === 'attack') {
    const t = m.byId.get(o.target);
    if (t && alive(t)) {
      const wall = u.breach && o.chase && breaking(m, u, reach); // on its way, an enemy wall is in front of it
      u.target = wall ? wall.id : spotted(m, t, u.side) ? t.id : 0;
      return;
    }
    u.order = { kind: o.hold ? 'hold' : 'idle' };
    u.path = null;
  }
  if (u.stance === 'quiet') {
    u.target = 0;
    return;
  }
  let top = null,
    score = 0;
  // on a move order soldiers don't stop, so they can't fire rockets
  const ready = !u.path || o.kind === 'advance' || WATCH.includes(o.kind);
  for (const t of m.units) {
    if (t.side === u.side || !out(t) || !spotted(m, t, u.side) || t.fray || holds(u, t)) continue;
    const d = gapTo(u, t);
    let s = 0;
    // a loaded rocket comes first, then the rifles go on until the launchers are loaded again
    for (const [i, w] of T.weapons.entries())
      // only what it can fire: not a front gun, which looks for its own soldiers, and not grenades from too close
      if (!w.arc && d >= (w.least || 0) && may(t, w) && harm(u, w, t) && d <= w.range * (u.reach || 1) && has(u, i))
        s = max(
          s,
          (min(harm(u, w, t), t.health) / (ready && primed(u, i) ? w.pause || 1 : w.reload) / spec(t).health) * 100,
        );
    if (!s) continue;
    s *= (1.6 - d / 700) * (t.id === u.target ? 1.35 : 1) * (t.target === u.id ? 1.2 : 1) * (spec(t).house ? 0.35 : 1);
    if (s > score && sightline(m, u, t)) {
      score = s;
      top = t;
    }
  }
  if (!top && u.breach) top = breaking(m, u, reach);
  u.target = top ? top.id : 0;
}

// one shot of weapon i. wait: seconds a bomb falls, instead of the time a shot flies
export function fire(m, u, t, i, wait = 0) {
  const w = spec(u).weapons[i];
  if (!loaded(u, i)) return;
  u.cool[i] = w.reload * (0.92 + m.random() * 0.16);
  const man = w.by ? turnOf(u, i) : 0,
    some = use(m, u, i);
  if (another(u, i)) u.cool[i] = w.pause || 0;
  const f = launch(m, u, t, i, some, wait);
  u.shot = u.fired = m.t;
  sees(m, u, t.side);
  m.events.push({
    kind: 'shot',
    id: f.id,
    from: u.id,
    to: t.id,
    weapon: i,
    shot: w.kind,
    man,
    end: f.end,
    g: f.g,
    time: f.time,
  });
}
function shoot(m, u) {
  const T = spec(u),
    t = m.byId.get(u.target);
  for (let i = 0; i < u.cool.length; i++) u.cool[i] = max(0, u.cool[i] - DT);
  const want = t && alive(t) ? facing(t.x - u.x, t.z - u.z) : u.turn;
  if (T.turret) u.aim = ease(u.aim, want, T.turret * DT * (engineOff(u) ? DARK.turret : 1));
  else u.aim = u.turn;
  if (T.buggy && u.stance !== 'quiet') frontGun(m, u);
  // whoever is healing somebody can't shoot
  if (!t || !alive(t) || u.healing || u.pinned || u.fray || u.order.kind === 'retreat') return;
  const off = abs(wrap(want - (T.turret ? u.aim : u.turn)));
  if (off > 0.09) return;
  // told to fire at something too far away, it uses only the weapon that reaches furthest
  const d = gapTo(u, t),
    far = reach(u, t),
    told = d > far && u.order.kind === 'attack' && u.order.target === t.id && !u.order.chase;
  let line = null;
  T.weapons.forEach((w, i) => {
    if (w.arc || d < (w.least || 0)) return; // a front gun looks for its own soldiers
    if (u.cool[i] > 0 || !harm(u, w, t) || (d > w.range && !(told && w.range === far))) return;
    if (T.move === 'soldier' && ['missile', 'rocket'].includes(w.kind) && u.speed > 0.2) return;
    line ??= sightline(m, u, t);
    if (!line || !loaded(u, i)) return;
    fire(m, u, t, i);
  });
}
// takes hitpoints off a unit, and kills it when none are left. by: the id of who did it
export function wreck(m, t, hurt, by = 0, inside = false) {
  if (!inside && !out(t)) return;
  t.health = max(0, t.health - hurt * cover(t));
  t.hurt = m.t;
  t.by = by;
  if (!t.health) kill(m, t, m.byId.get(by));
}
function kill(m, t, by) {
  if (carries(t)) wrecked(m, t, q => kill(m, q, by));
  t.health = 0;
  t.died = m.t;
  if (!spec(t).plane) t.speed = 0;
  t.in = 0;
  t.path = null;
  t.order = { kind: 'dead' };
  t.queue = [];
  t.todo = [];
  // a piece of wall doesn't count as a loss, and earns no rank
  if (!t.piece) {
    m.lost[t.side]++;
    if (by) m.kills[by.side]++;
    earn(m, by && spec(by).garrison ? crew(m, by) : by, t); // the gun of a nest wins its rank for the soldier who fires it
  }
  m.events.push({ kind: 'death', id: t.id });
  escape(m, t);
  if (t.type === 'airfield') fieldLost(m, t, q => kill(m, q, by));
}

// where a unit wants to go now
function plan(m, u) {
  const o = u.order,
    T = spec(u);
  if (o.kind === 'attack') {
    const t = m.byId.get(o.target);
    if (!t || !alive(t)) {
      u.order = { kind: o.hold ? 'hold' : 'idle' };
      u.path = null;
      return;
    }
    // without a weapon that hurts its target any more, it stops
    if (!best(u, t)) {
      u.order = { kind: o.hold ? 'hold' : 'idle' };
      u.path = null;
    } else if (o.hold) u.path = null;
    else chase(m, u, t);
    return;
  }
  if (o.kind === 'enter') return enter(m, u);
  if (o.kind === 'capture') {
    const s = m.sites[o.site];
    if (s.side === u.side) {
      u.order = { kind: 'idle' };
      u.path = null;
      return;
    }
    if (hypot(s.x - u.x, s.z - u.z) < 12.5) {
      u.path = null;
      return;
    }
    if (!u.path && !m.waiting.includes(u.id) && m.t - (u.asked ?? -9) > 2) {
      [o.x, o.z] = [s.x + cos(s.turn + o.spot * 2.1) * 3, s.z - sin(s.turn + o.spot * 2.1) * 3];
      m.waiting.push(u.id);
    }
    return;
  }
  if (o.kind === 'advance' || WATCH.includes(o.kind)) u.halt = u.target > 0 && alive(m.byId.get(u.target));
}
// a few routes each step, fewer when they are long, so the game never stops to think
function route(m) {
  let work = 0;
  for (let n = 0; n < 10 && m.waiting.length && work < 9000; n++) {
    // a person's units first: they are the ones somebody waits for
    const i = max(
        0,
        m.waiting.findIndex(id => m.sides[m.byId.get(id)?.side]?.person),
      ),
      u = m.byId.get(m.waiting.splice(i, 1)[0]);
    if (!u || !alive(u)) continue;
    const o = u.order,
      T = spec(u);
    const x = o.gx ?? o.x,
      z = o.gz ?? o.z;
    if (!Number.isFinite(x)) continue;
    u.asked = m.t;
    u.at = 0;
    if (u.house) leave(m, u, x, z);
    // one that is still on its way out of a building starts from where it comes out, or its route leads back through it
    const [sx, sz] = (u.legs?.out && u.legs.at(-1)) || [u.x, u.z];
    // a unit of a formation takes its place in it first, once
    const { via } = o,
      go = (ax, az, bx, bz) => {
        const p = T.move === 'air' ? [[bx, bz]] : m.nav.find(T.move, ax, az, bx, bz, u.side, able(T));
        work += m.nav.stats();
        return p;
      },
      there = via && go(sx, sz, ...via),
      first = there && straight(sx, sz, there) ? there : [],
      from = first.length ? via : [sx, sz],
      clear = (...p) => m.nav.clear(T.move, ...p, u.side, able(T)),
      then = (o.track && along(m, u, o, from, go, clear)) || go(...from, x, z);
    o.via = o.track = undefined;
    u.path = then && [...first, ...then];
    breach(m, u);
    if (!u.path && !u.breach && ['move', 'advance', 'retreat'].includes(o.kind)) u.order = { kind: 'idle' };
  }
}

function arrive(u) {
  const o = u.order;
  u.path = null;
  u.stuck = 0;
  if (u.breach) return; // a wall is in the way: it keeps its order until that is down
  if (o.kind === 'move' || o.kind === 'advance' || o.kind === 'retreat') {
    u.order = { kind: 'idle' };
    if (o.face !== undefined) u.settle = o.face;
  }
}
// what it gets through: 1 the enemy's wire, 2 trees
const able = T => (T.cuts ? 1 : 0) | (T.fells ? 2 : 0);
const SWING = 1.8; // proposed
function drive(m, u) {
  const T = spec(u),
    walk = T.move === 'soldier',
    t = u.target && m.byId.get(u.target);
  let want = null,
    go = 0,
    most = 0; // as fast as it may go, whichever way the nose points
  if (u.bay && !u.legs?.length) {
    u.speed = 0;
    return;
  } // standing in a repair bay
  // a thrown track (tracks.js): it neither drives nor turns. A move through a door that has begun is finished
  // the engine is off, or still starting (stealth.js)
  if (stalled(m, u) && !u.legs?.length) {
    u.speed = 0;
    return;
  }
  if (u.lamed && !u.legs?.length) {
    u.speed = 0;
    return;
  }
  // legs: short straight moves through a door, a lane or up to a dock, where the route-finding has no say. The third value means backwards
  if (u.legs?.length) {
    const [x, z, back] = u.legs[0],
      d = hypot(x - u.x, z - u.z);
    if (d < 0.5 || (d < 3 && (u.last || 9) < d)) {
      u.legs.shift();
      u.last = 9;
      if (!u.legs.length && u.legs.out) u.legs = null;
      return;
    }
    u.last = d;
    const way = facing(x - u.x, z - u.z),
      off = abs(wrap(way + (back ? PI : 0) - u.turn));
    u.turn = wrap(ease(u.turn, way + (back ? PI : 0), T.turn * DT));
    const v = off > 0.35 ? 0 : min(back ? 4 : walk ? T.speed : 7, 0.8 + d * 1.2);
    u.speed += max(-T.accel * 2 * DT, min(T.accel * DT, v - u.speed));
    const n = min(d, u.speed * DT);
    u.x += cos(way) * n;
    u.z -= sin(way) * n;
    return;
  }
  if (u.path && !((u.order.kind === 'advance' || WATCH.includes(u.order.kind)) && u.halt)) {
    let w = u.path[u.at];
    const last = () => u.at === u.path.length - 1;
    let d = hypot(w[0] - u.x, w[1] - u.z); // corners are cut, but never through a fence
    // a vehicle past a corner it cut heads for the next one
    const car = T.move === 'vehicle',
      on = () => {
        const q = u.path[u.at + 1];
        return (
          (u.x - w[0]) * (q[0] - w[0]) + (u.z - w[1]) * (q[1] - w[1]) > 0 &&
          d < 14 &&
          m.nav.clear('vehicle', u.x, u.z, ...q, u.side, able(T))
        );
      };
    while (
      !last() &&
      ((car && !w.door && on()) ||
        (d < (T.move === 'air' ? 20 : walk ? 2 : w.door ? 1.2 : 5) &&
          (T.move === 'air' || d < 0.8 || !m.nav.wall(u.x, u.z, ...u.path[u.at + 1], 0.3, T.move, u.side))))
    ) {
      w = u.path[++u.at];
      d = hypot(w[0] - u.x, w[1] - u.z);
    }
    if (last() && (d < (T.move === 'air' ? 4 : 1.6) || (d < 14 && u.stuck > 1.2))) {
      arrive(u);
    } else {
      let to = w; // close to a corner it already steers towards the road after it, so it drives round in a bend
      if (car && !last() && !w.door) {
        const q = u.path[u.at + 1],
          e = hypot(q[0] - w[0], q[1] - w[1]),
          k = min(1, (7 + u.speed * 0.7 - d) / e);
        if (k > 0) {
          const p = [w[0] + (q[0] - w[0]) * k, w[1] + (q[1] - w[1]) * k];
          if (m.nav.clear('vehicle', u.x, u.z, ...p, u.side, able(T))) to = p;
        }
      }
      want = facing(to[0] - u.x, to[1] - u.z);
      if (car && !w.door) want = round(m, u, want, hypot(to[0] - u.x, to[1] - u.z));
      const off = abs(wrap(want - u.turn)); // the edge of a road isn't a line: the speed goes over from field to road in about 2 seconds
      if (car) u.firm = max(0, min(1, (u.firm || 0) + (m.nav.onRoad(u.x, u.z) ? DT : -DT) * 0.6));
      go =
        T.speed *
        (car ? 1 + (ROAD - 1) * u.firm : 1) *
        (walk
          ? 1
          : off > (u.speed < 3 && !WATCH.includes(u.order.kind) ? 1.75 : 1.1) && !T.buggy
            ? 0
            : max(0.15, cos(off)));
      const pace = u.order.pace ? paceOf(u) : Infinity; // a formation keeps together
      go = min(go, pace);
      const stop = last() ? max(0.8, sqrt(2 * T.accel * 0.6 * d)) : Infinity;
      go = min(go, stop);
      most = min(T.speed, pace, stop);
      // to and through its own gate it slows down and turns on the spot, or its bend takes the hull into the post.
      // And it waits while another is in the gate
      if (w.door && !walk) go = off > 0.15 || waits(m, u, w) ? 0 : min(go, 2 + d * 1.2);
      u.settle = undefined;
    }
  }
  // a helicopter keeps its nose on what it is fighting and flies wherever it is told, also backwards. Out of the fight it
  // turns round on the way, and flies on until the nose has caught up
  if (T.move === 'air') {
    const foe = t && alive(t) && gapTo(u, t) < 420,
      way = u.way ?? u.turn;
    if ((foe && want !== null) || (u.speed > 0.5 && abs(wrap(way - u.turn)) > 0.1)) {
      u.turn = wrap(ease(u.turn, foe ? facing(t.x - u.x, t.z - u.z) : (want ?? way), T.turn * DT));
      slide(m, u, want ?? way, most * (foe ? 0.6 : 1));
      return;
    }
  }
  // soldiers and helicopters turn their whole body to shoot
  if (!T.turret && t && alive(t) && want === null) want = facing(t.x - u.x, t.z - u.z);
  // standing still, a vehicle turns its front to what it is fighting: that is where its armour is
  if (want === null && T.turret && !T.buggy && t && alive(t) && u.settle === undefined)
    want = facing(t.x - u.x, t.z - u.z);
  if (want === null && u.settle !== undefined && !T.buggy) {
    want = u.settle;
    if (abs(wrap(want - u.turn)) < 0.02) u.settle = undefined;
  }
  // in barbed wire: walls.js
  const k = T.move === 'air' ? 1 : snag(m, u);
  if (!k) {
    u.speed = u.stuck = 0;
    return;
  }
  if (k < 1) {
    go *= k;
    u.speed = min(u.speed, T.speed * k);
  }
  // from a stand it swings round faster, so it sets off as soon as it is told to
  if (want !== null) u.turn = wrap(ease(u.turn, want, T.turn * (u.path && !walk && u.speed < 3 ? SWING : 1) * DT));
  u.speed += max(-T.accel * 2 * DT, min(T.accel * DT, go - u.speed));
  if (u.speed < 0.02) u.speed = 0;
  if (!u.speed) return;
  const n = u.speed * DT,
    x = u.x + cos(u.turn) * n,
    z = u.z - sin(u.turn) * n;
  u.way = u.turn;
  if (T.move === 'air') {
    u.x = max(-990, min(990, x));
    u.z = max(-990, min(990, z));
    return;
  }
  if (shift(m, u, x, z)) {
    if (u.path) {
      const w = u.path[u.at],
        d = hypot(w[0] - u.x, w[1] - u.z);
      if (d > (u.near ?? 1e9) - 0.02 * T.speed * 0.5) u.stuck += DT;
      else u.stuck = max(0, u.stuck - DT * 2);
      if (u.nearAt !== u.at) {
        u.nearAt = u.at;
        u.near = 1e9;
      }
      u.near = min(u.near, d);
    }
  } else {
    u.speed *= 0.5;
    u.stuck += DT;
  }
  if (u.stuck > 2.5 && u.path) {
    u.stuck = 0;
    u.near = 1e9;
    // held up by an enemy wall: it shoots that, and looks for the way again when a piece falls
    if (m.walls.length && (u.breach = jam(m, u, u.path[u.at]))) {
      u.path = null;
      return;
    }
    // held up somewhere new is a fresh start. Far from the end it keeps trying for longer before it gives up
    const e = u.path[u.path.length - 1];
    if (!u.held || hypot(u.held[0] - u.x, u.held[1] - u.z) > 25) {
      u.held = [u.x, u.z];
      u.tries = 0;
    }
    // one that waits for its turn in a gate has not failed to get there
    if (!u.path.slice(u.at).some(w => w.door) && ++u.tries > (hypot(e[0] - u.x, e[1] - u.z) < 40 ? 5 : 30)) {
      arrive(u);
      return;
    }
    m.waiting.push(u.id);
  }
}
// flies one way while the nose points another. What it already does wears off first, so it brakes before it goes back
function slide(m, u, way, go) {
  const old = u.way ?? u.turn,
    most = spec(u).accel * (cos(way - old) * go > u.speed ? 1 : 2) * DT; // it brakes harder than it speeds up
  let x = cos(old) * u.speed,
    z = -sin(old) * u.speed;
  const dx = cos(way) * go - x,
    dz = -sin(way) * go - z,
    k = min(1, most / max(hypot(dx, dz), 1e-9));
  x += dx * k;
  z += dz * k;
  u.speed = hypot(x, z);
  u.way = u.speed > 0.02 ? facing(x, z) : way;
  u.x = max(-990, min(990, u.x + x * DT));
  u.z = max(-990, min(990, u.z + z * DT));
}
// moves a unit if the ground is open and no wall is in the way. One that was pushed somewhere tight, or walled in by a
// new building, may always move out
function shift(m, u, x, z) {
  if (u.legs?.length || u.bay) return false;
  const who = spec(u).move,
    r = m.nav.room[who] * 0.55,
    shut = !m.nav.free(who, u.x, u.z) || m.nav.pocket(who, u.x, u.z, u.side),
    tight = m.nav.solid(who, u.x, u.z),
    ok = (a, b) =>
      (shut || m.nav.free(who, a, b)) &&
      (tight || !m.nav.solid(who, a, b)) &&
      !m.nav.wall(u.x, u.z, a, b, m.nav.wall(u.x, u.z, u.x, u.z, r, who, u.side) ? 0 : r, who, u.side) &&
      !(who === 'vehicle' && m.walls.length && atPost(m, u, a, b));
  if (ok(x, z)) {
    u.x = x;
    u.z = z;
    return true;
  }
  if (ok(x, u.z)) {
    u.x = x;
    return true;
  }
  if (ok(u.x, z)) {
    u.z = z;
    return true;
  }
  return false;
}
// units keep apart, and go round parked cars
function apart(m) {
  const us = m.units.filter(u => out(u) && spec(u).move && !spec(u).plane && !u.boarding && !u.house);
  for (let i = 0; i < us.length; i++) {
    const a = us[i],
      A = spec(a);
    for (let j = i + 1; j < us.length; j++) {
      const b = us[j],
        B = spec(b);
      if (
        (A.move === 'air') !== (B.move === 'air') ||
        (A.move === 'air' && (abs(a.alt - b.alt) > 8 || grounded(a) || grounded(b)))
      )
        continue;
      const r = (A.radius + B.radius) * 0.95,
        dx = b.x - a.x,
        dz = b.z - a.z;
      if (abs(dx) >= r || abs(dz) >= r) continue;
      const d = hypot(dx, dz);
      if (d >= r) continue;
      const u = d > 0.01 ? dx / d : 1,
        v = d > 0.01 ? dz / d : 0,
        push = min(0.5, (r - d) * 0.35),
        // the one going through a gate is not pushed off its line
        wa = going(m, a)
          ? 0
          : going(m, b)
            ? 1
            : A.move === 'soldier' && B.move === 'vehicle'
              ? 0.9
              : B.move === 'soldier' && A.move === 'vehicle'
                ? 0.1
                : a.speed > 0.3 === b.speed > 0.3
                  ? 0.5
                  : a.speed > 0.3
                    ? 0.3
                    : 0.7;
      // pushing a little sideways too lets two that meet head on slip past each other
      move(m, a, -u * push * wa + v * push * 0.25, -v * push * wa - u * push * 0.25);
      move(m, b, u * push * (1 - wa) - v * push * 0.25, v * push * (1 - wa) + u * push * 0.25);
    }
    if (A.move === 'air') continue;
    const ci = floor(a.x / 16),
      cj = floor(a.z / 16);
    for (let p = -1; p < 2; p++)
      for (let q = -1; q < 2; q++)
        for (const o of m.obstacles.get((ci + p) * 4096 + cj + q) || []) {
          const r = o.r + (A.move === 'soldier' ? 0.6 : 1.9),
            dx = a.x - o.x,
            dz = a.z - o.z,
            d = hypot(dx, dz);
          if (d >= r || d < 0.01) continue;
          const u = dx / d,
            v = dz / d,
            k = min(0.8, (r - d) * 0.6),
            side = cos(a.turn) * -v - sin(a.turn) * u >= 0 ? 0.35 : -0.35;
          move(m, a, u * k, v * k);
          if (a.speed > 0.3) move(m, a, -v * side, u * side);
        }
  }
}
const move = (m, u, dx, dz) => {
  if (u.pinned || u.lamed) return;
  if (spec(u).move === 'air') {
    u.x += dx;
    u.z += dz;
  } else shift(m, u, u.x + dx, u.z + dz);
};

// a side that has lost every building has lost
function judge(m) {
  if (m.over) return;
  // bunkers, nests and towers alone don't keep a side in the battle
  const out = [0, 1].map(s => !m.units.some(u => u.side === s && alive(u) && spec(u).house && !spec(u).garrison));
  if (m.challenge) m.over = verdict(m, out);
  else if (out[0] || out[1]) m.over = { winner: out[0] && out[1] ? null : out[0] ? 1 : 0, t: m.t };
}
export function step(m) {
  m.tick++;
  m.t = m.tick * DT;
  if (m.challenge) press(m);
  for (const o of m.inbox.splice(0)) obey(m, o);
  if (m.tick % 5 === 0) look(m);
  route(m);
  keepTogether(m);
  run(m);
  care(m);
  fences(m);
  drones(m);
  strikes(m);
  fitOut(m);
  sites(m);
  sheds(m);
  for (const u of m.units) {
    const T = spec(u);
    if (u.todo.length && alive(u)) carryOn(m, u, obey);
    if (T.plane) {
      if (alive(u)) fly(m, u);
      else if (u.alt > 0 && m.t - u.died < 6) {
        u.speed = max(20, u.speed - 15 * DT);
        u.vy = (u.vy || 0) - 12 * DT;
        u.alt = max(0, u.alt + u.vy * DT);
        u.x += cos(u.turn) * u.speed * DT;
        u.z -= sin(u.turn) * u.speed * DT;
        if (u.alt <= 0) m.events.push({ kind: 'crash', id: u.id });
      }
      continue;
    }
    if (u.type === 'airfield' && alive(u)) hangars(m, u);
    if (T.garrison && alive(u) && !(u.built < 1)) garrison(m, u);
    if (!out(u) || !T.move || u.boarding) continue;
    const stay = !u.bay && carries(u) && (T.move === 'air' ? lift : doors)(m, u);
    if (u.order.kind === 'crew' && !u.pinned) {
      crewUp(m, u);
      if (!alive(u)) continue; // he is in, and part of the vehicle now
    }
    if (u.order.kind === 'board' && !u.pinned) board(m, u);
    else if (WATCH.includes(u.order.kind)) duty(m, u);
    if (spec(u).spy) {
      drone(m, u);
      continue;
    }
    if (spec(u).move === 'air' && !stay && pad(m, u)) {
      u.target = 0;
      for (let i = 0; i < u.cool.length; i++) u.cool[i] = max(0, u.cool[i] - DT);
      continue;
    }
    if (T.move === 'vehicle' && !stay) mend(m, u);
    if (u.type === 'post') {
      post(m, u);
      if (!alive(u)) continue;
    }
    if (u.type === 'truck') {
      if (u.order.kind === 'follow') follow(m, u);
      aid(m, u);
    }
    supply(m, u);
    if (u.order.kind === 'attack' && spent(u)) {
      u.order = { kind: 'idle' };
      u.path = null;
    }
    if ((m.tick + u.id) % 4 === 0 && spec(u).weapons.length) choose(m, u);
    if (!stay && !u.pinned) {
      idle(m, u, v => give(m, u, { kind: 'work', target: v.id }));
      plan(m, u);
      if (u.house && u.legs?.length) leave(m, u, ...u.legs[0]);
      drive(m, u);
    }
    shoot(m, u);
  }
  rooms(m);
  apart(m);
  crush(m);
  flight(m);
  settle(m);
  judge(m);
  note(m);
}
