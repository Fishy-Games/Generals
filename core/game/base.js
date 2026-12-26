// Money and bases: supply caches, oil wells, trucks, putting up buildings, power, and making units in them. Only numbers, no drawing.
// match.js runs it. Orders come in through match.js too.
import { empty, staff } from './works.js';
import { grub } from './woods.js';
import { TYPES, SPECS, STRIKE, spec, UPGRADES, MONEY, MOST, QUEUE, CLEAR, REACH, UNPACK, DT } from './rules.js';
import { price } from './numbers.js';
import { alive, spawn, give, wrap, facing } from './match.js';
import { padBusy, fit } from './ammo.js';
import { patch } from './field.js';
import { worn } from './repair.js';
import { inTheWay } from './walls.js';
import { berth, freeSlot, slots, based, FOURTH } from './planes.js';
import { lineOf, barred } from './research.js';
import { refuses } from './challenges.js';
import { sin, cos, hypot } from '../exact.js';
const { PI, abs, min, max } = Math;
// a metres forward and b to the right of a thing, on the map
export const at = (h, a, b) => [h.x + a * cos(h.turn) + b * sin(h.turn), h.z - a * sin(h.turn) + b * cos(h.turn)];
const local = (h, x, z) => [
  (x - h.x) * cos(h.turn) - (z - h.z) * sin(h.turn),
  (x - h.x) * sin(h.turn) + (z - h.z) * cos(h.turn),
];
export const done = h => h.built === undefined || h.built >= 1;
const YARD = { cache: [17.2, 15.1], well: [12.2, 15.1] }; // the gravel yards, length and width
const LANE = [15.5, -0.5]; // cache: how far from the middle a truck turns in and out, at either end, and where it loads
const DOCK = [19, 5.9]; // supply centre: where a truck turns round, and where it backs up to
const YARDSIDE = [17, 5.5]; // command centre: it has no dock, so a truck unloads beside its door
// metres from a point to the walls of a building or the edge of a yard
export const edge = (h, x, z) => {
  const [l, w] = h.kind ? YARD[h.kind] : TYPES[h.type].house,
    [a, b] = local(h, x, z);
  return hypot(max(abs(a) - l / 2, 0), max(abs(b) - w / 2, 0));
};

// the ground kept open in front of a building's door, which new units walk straight out over, and behind a repair bay
const EXIT = 12; // metres: a new vehicle stops 9 m in front of its door
export const doorway = (h, x, z) => {
  const T = TYPES[h.type];
  if (!T.door && !T.front) return false;
  const [l, w] = T.house,
    [a, b] = local(h, x, z);
  return abs(b) < w / 2 && a > -l / 2 - (T.back || 0) && a < l / 2 + max(T.front || 0, EXIT);
};
// the lane that trucks take through a supply place, and where they turn into it
export const roadway = (s, x, z) => {
  if (s.kind !== 'cache') return false;
  const [a, b] = local(s, x, z);
  return abs(a) < YARD.cache[0] / 2 + 11 && abs(b) < YARD.cache[1] / 2;
};
export const dockside = s => at(s, LANE[0], 4.6);

// ---------- setting out
export function lay(m, sites, money, oil) {
  m.sides = [0, 1].map(() => ({
    money,
    oil,
    earned: money,
    pumped: oil,
    made: 0,
    used: 0,
    low: false,
    has: new Set(),
    paid: new Set(),
    home: [0, 0],
    drone: 0,
    wait: 0,
    guns: STRIKE.first, // seconds until an artillery strike can be called: barrage.js
  }));
  m.strikes = [];
  m.sites = (sites || []).map((s, i) => ({
    i,
    id: s.id,
    name: s.name,
    key: s.key,
    kind: s.kind,
    home: /^home/.test(s.id) ? s.side : -1,
    x: s.x,
    z: s.z,
    turn: s.turn,
    busy: 0,
    side: -1,
    since: 0,
    taking: null,
    flag: [-1, -1],
  }));
  for (const s of m.sites) m.nav.block(s.x, s.z, ...YARD[s.kind], s.turn, 'site' + s.i);
}
// both kinds of money at once: supplies and oil
const pay = (S, T, part = 1) => {
  S.money -= T.cost * part;
  S.oil -= (T.oil || 0) * part;
};
const houses = (m, side) => m.units.filter(u => u.side === side && alive(u) && spec(u).house);
export const owns = (m, side, type) => houses(m, side).some(h => h.type === type && done(h));
export const count = (m, side) =>
  m.units.reduce(
    (n, u) =>
      n +
      (u.side === side && alive(u) && !spec(u).spy
        ? spec(u).move
          ? 1
          : (u.queue || []).filter(q => TYPES[q]).length
        : 0),
    0,
  );

// ---------- where a building may stand. Returns '' when it may, or the reason why not
// each building keeps the ground in front of its door open. Two of these may not meet
const plot = (x, z, turn, [l, w], front, back = 0) => ({
  x: x + (cos(turn) * (front - back)) / 2,
  z: z - (sin(turn) * (front - back)) / 2,
  c: cos(turn),
  s: sin(turn),
  l: (l + front + back) / 2,
  w: w / 2,
});
const apart = (a, b, gap) => {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  for (const [u, v] of [
    [a.c, -a.s],
    [a.s, a.c],
    [b.c, -b.s],
    [b.s, b.c],
  ]) {
    const half = p => p.l * abs(p.c * u - p.s * v) + p.w * abs(p.s * u + p.c * v);
    if (abs(dx * u + dz * v) > half(a) + half(b) + gap) return true;
  }
  return false;
};
// everything stands near a command centre. A new command centre, when the old one is lost, may go anywhere
export const hubs = (m, side) => houses(m, side).filter(h => h.type === 'centre' && done(h));
export function fits(m, side, type, x, z, turn) {
  if (type !== 'centre') {
    const cs = hubs(m, side);
    if (!cs.length) return 'You need a command centre first';
    if (!cs.some(c => hypot(c.x - x, c.z - z) <= REACH)) return 'Too far from your command centre';
  }
  const T = TYPES[type],
    [l, w] = T.house,
    front = T.front || CLEAR,
    back = T.back || 0,
    mine = plot(x, z, turn, T.house, front, back);
  for (const h of m.units) {
    // a hangar is inside its airfield's own ground
    if (!spec(h).house || h.field || (!alive(h) && m.t - h.died > (spec(h).rubble ?? 30))) continue;
    const d = hypot(h.x - x, h.z - z);
    if (
      d < 60 + T.radius + spec(h).radius &&
      !apart(mine, plot(h.x, h.z, h.turn, spec(h).house, spec(h).front || CLEAR, spec(h).back), 3)
    )
      return 'Too close to another building';
  }
  for (const s of m.sites)
    if (
      hypot(s.x - x, s.z - z) < 60 + T.radius &&
      !apart(mine, plot(s.x, s.z, s.turn, [YARD[s.kind][0] + (s.kind === 'cache' ? 22 : 2), YARD[s.kind][1]], 0), 3)
    )
      return s.kind === 'cache' ? 'Leave room for the trucks' : 'Too close to the oil well';
  const ni = max(8, 2 * Math.ceil(l / 12)),
    nj = max(8, 2 * Math.ceil(w / 12));
  let lo = 1e9,
    hi = -1e9;
  for (let i = 0; i <= ni; i++)
    for (let j = 0; j <= nj; j++) {
      const [a, b] = at({ x, z, turn }, (i / ni - 0.5) * (l + 4), (j / nj - 0.5) * (w + 4)),
        why = m.ground(a, b);
      if (why) return why;
      if (i && j && i < ni && j < nj) {
        const y = m.height(a, b);
        lo = min(lo, y);
        hi = max(hi, y);
      }
    }
  if (back)
    for (const a of [l / 2 + front * 0.6, l / 2 + front, -l / 2 - back * 0.5, -l / 2 - back])
      for (const b of [-3, 0, 3]) {
        const p = at({ x, z, turn }, a, b),
          why = m.ground(...p);
        if (why) return why;
        if (!b && (!m.nav.free('vehicle', ...p) || m.nav.pocket('vehicle', ...p)))
          return T.garrison ? 'Soldiers need room to get in behind it' : 'Vehicles need room to drive in and out';
      }
  if (hi - lo > (T.rough || 1.3)) return 'The ground is too uneven';
  for (const u of m.units)
    if (
      // a stuck tank of your own too (tracks.js): it can't drive out, and engineers could not get to it
      (u.side !== side || u.lamed) &&
      alive(u) &&
      spec(u).move &&
      spec(u).move !== 'air' &&
      edge({ x, z, turn, type }, u.x, u.z) < 3
    )
      return u.side === side ? 'Your stuck tank is in the way' : 'Enemy units are in the way';
  if (inTheWay(m, { x, z, turn, type })) return 'There is a wall in the way';
  return '';
}
// what is in a queue: a unit, an upgrade for the whole side, or one for this building alone: one more hangar for an
// airfield, the next weapon for a watch tower
const HANGAR = ['Second hangar', 'Third hangar', 'Fourth hangar', 'Big hall'];
export const GROWN = ['One hangar', 'Two hangars', 'Three hangars', 'Four hangars', 'Three hangars and the big hall'];
export const alone = q => q === 'grow' || q === 'arm';
export const item = (side, q, h) => (q === 'grow' ? grown(h) : q === 'arm' ? arming(h) : SPECS[side][q] || UPGRADES[q]);
const arming = h => {
  const n = h.tier || 0,
    u = spec(h).upgrades?.[n];
  return { name: u?.name || '', what: u?.what, cost: u?.price || 0, time: u?.time || 0, done: !u };
};
const grown = h => {
  const n = h.size || 0,
    u = spec(h).upgrades?.[n];
  return { name: HANGAR[n] || '', what: u?.what, cost: u?.price || 0, time: n === 3 ? 60 : 30, done: n > 3 };
};
export function lacks(m, side, type, h) {
  const T = item(side, type, h),
    S = m.sides[side],
    never = m.challenge && refuses(m, side, type);
  if (never) return never;
  if (lineOf(type)) {
    const why =
      barred(m, side, type) || (houses(m, side).some(b => b.queue.includes(type)) ? 'It is being researched' : '');
    if (why) return why;
  }
  if (type === 'grow') {
    if (T.done) return 'This airfield is as big as it gets';
    if (h.queue.includes('grow')) return 'It is already growing';
    if (h.size === 3 && based(m, h).some(u => u.slot === FOURTH))
      return 'The plane in the fourth hangar has no other place to go';
  }
  if (type === 'arm') {
    if (T.done) return 'This tower has all its weapons';
    if (h.queue.includes('arm')) return 'It is already being fitted';
  }
  if (T.plane) {
    const n = slots(h, type).length,
      had = based(m, h).filter(u => u.type === type).length + h.queue.filter(q => q === type).length;
    if (!n) return type === 'giant' && h.size < 4 ? 'Needs the big hall' : 'Rebuild a hangar first';
    if (had >= n) return 'Every hangar has its plane';
  }
  if ((type === 'centre' || TYPES[type]?.one) && houses(m, side).some(h => h.type === type))
    return 'You already have one';
  if (TYPES[type]?.most <= houses(m, side).filter(h => h.type === type).length)
    return `You can have ${TYPES[type].most} at most`;
  for (const n of T.needs || []) if (!owns(m, side, n)) return `Build a ${TYPES[n].name[side].toLowerCase()} first`;
  const no = S.money < T.cost,
    dry = S.oil < (T.oil || 0);
  if (no || dry)
    return `${dry ? (no ? 'Not enough supplies or oil' : 'Not enough oil') : 'Not enough supplies'}. Costs ${price(T)}`;
  return '';
}

// marks out a new building. Your own units step off the ground
export function erect(m, side, type, x, z, turn, us = []) {
  const h = spawn(m, { side, type, x, z, turn }),
    T = spec(h);
  h.built = 0;
  h.health = T.health * 0.1;
  m.nav.block(x, z, T.house[0] + 3, T.house[1] + 3, turn, h.id);
  grub(m, h);
  m.events.push({ kind: 'placed', id: h.id });
  for (const u of m.units)
    if (
      u.side === side &&
      alive(u) &&
      !u.in &&
      ['vehicle', 'soldier'].includes(spec(u).move) &&
      u.order.kind === 'idle' &&
      !us.includes(u) &&
      edge(h, u.x, u.z) < 4
    ) {
      const [a, b] = m.nav.near(spec(u).move, ...at(h, T.house[0] / 2 + 14, ((u.id % 5) - 2) * 5));
      give(m, u, { kind: 'move', x: a, z: b });
      m.waiting.push(u.id);
    }
  return h;
}
// ---------- orders. Each returns true when it was one of these
export function hear(m, o) {
  const S = m.sides[o.side],
    no = why => {
      m.events.push({ kind: 'no', side: o.side, why });
      return true;
    },
    pick = t =>
      // whoever is inside a vehicle or a building, or on the way in, takes no orders
      (o.ids || [])
        .map(i => m.byId.get(i))
        .filter(u => u && u.side === o.side && alive(u) && !u.in && !u.boarding && (!t || u.type === t));
  if (o.kind === 'build') {
    const T = spec(o);
    if (!T?.house || T.shed || T.piece || ![o.x, o.z, o.turn].every(Number.isFinite)) return true;
    let us = pick('engineer');
    if (!us.length) {
      const all = m.units.filter(u => u.side === o.side && u.type === 'engineer' && alive(u) && !u.in && !u.boarding),
        free = all.filter(u => u.order.kind === 'idle');
      us = (free.length ? free : all)
        .sort((a, b) => hypot(a.x - o.x, a.z - o.z) - hypot(b.x - o.x, b.z - o.z) || a.id - b.id)
        .slice(0, 1);
    }
    if (!us.length) return no('You need engineers to build');
    const why = lacks(m, o.side, o.type) || fits(m, o.side, o.type, o.x, o.z, o.turn);
    if (why) return no(why);
    pay(S, T);
    const h = erect(m, o.side, o.type, o.x, o.z, o.turn, us);
    // a team that is busy putting something up finishes that first
    for (const u of us) {
      const b = u.order.kind === 'work' && m.byId.get(u.order.target);
      if (b && alive(b) && !done(b)) u.order.then = [...(u.order.then || []), h.id];
      else give(m, u, { kind: 'work', target: h.id });
    }
    return true;
  }
  if (o.kind === 'work') {
    const h = m.byId.get(o.target);
    if (h && alive(h) && h.side === o.side && (spec(h).house || worn(h) || h.lamed))
      for (const u of pick('engineer')) give(m, u, { kind: 'work', target: h.id });
    return true;
  }
  if (o.kind === 'gather') {
    const s = m.sites[o.site];
    if (!s || s.kind !== 'cache') return true;
    for (const u of pick('truck')) give(m, u, { kind: 'gather', site: s.i, phase: u.load ? 'home' : 'go', to: 0 });
    return true;
  }
  if (o.kind === 'capture') {
    const s = m.sites[o.site];
    if (!s || s.kind !== 'well' || s.side === o.side) return true;
    const us = pick('squad');
    if (!us.length) return true;
    if (!S.has.has('flags')) return no('Buy “Capture oil wells” at the barracks first');
    us.forEach((u, i) => give(m, u, { kind: 'capture', site: s.i, spot: o.among ? o.among[0] : i }));
    return true;
  }
  const h = m.byId.get(o.from);
  if (o.kind === 'train') {
    const T = h && spec(h)?.house && item(o.side, o.type, h);
    if (!h || h.side !== o.side || !alive(h) || !T || !spec(h).makes?.includes(o.type)) return true;
    if (!done(h)) return no("It isn't finished yet");
    if (h.selling) return no('It is being sold');
    if (h.queue.length >= QUEUE) return no('That building is busy enough');
    if (
      UPGRADES[o.type] &&
      !lineOf(o.type) &&
      (S.has.has(o.type) || houses(m, o.side).some(b => b.queue.includes(o.type)))
    )
      return no('You already have that');
    if (spec(o) && count(m, o.side) >= MOST) return no(`${MOST} units is the most you can have`);
    const why = lacks(m, o.side, o.type, h);
    if (why) return no(why);
    pay(S, T);
    h.queue.push(o.type);
    return true;
  }
  if (o.kind === 'drop') {
    if (h && h.side === o.side && alive(h) && h.queue?.[o.index]) {
      const [t] = h.queue.splice(o.index, 1);
      pay(S, item(o.side, t, h), -1);
      if (!o.index) h.work = 0;
    }
    return true;
  }
  if (o.kind === 'rally') {
    if (h && h.side === o.side && Number.isFinite(o.x + o.z)) {
      h.rally = [o.x, o.z];
      h.fetch = o.site !== undefined && m.sites[o.site]?.kind === 'cache' ? o.site : undefined;
    }
    return true;
  }
  // before it is finished all the money comes back, at once. Afterwards half, and it takes a while. The same order again
  // takes it back. The command centre can't be sold
  if (o.kind === 'sell') {
    if (h && h.side === o.side && alive(h) && spec(h).house && h.type !== 'centre' && !h.field) {
      if (h.type === 'airfield' && based(m, h).length) return no('Planes still live here');
      if (h.selling) {
        h.selling = 0;
        return true;
      }
      for (const q of h.queue) pay(S, item(o.side, q, h), -1);
      h.queue = [];
      h.work = 0;
      if (done(h) && !h.piece)
        h.selling = MONEY.selling; // a piece of wall goes at once
      else sold(m, h);
    }
    return true;
  }
  return false;
}
// it is taken down, and pays
function sold(m, h) {
  pay(m.sides[h.side], spec(h), done(h) ? -MONEY.sell : -1);
  h.health = 0;
  h.died = m.t;
  h.sold = true;
  h.order = { kind: 'dead' };
  m.nav.open(h.id);
  if (spec(h).garrison) empty(m, h); // the soldiers inside are let out unhurt
  m.events.push({ kind: 'sold', id: h.id });
}

// ---------- every step
export function run(m) {
  const all = [[], []];
  for (const u of m.units)
    if (spec(u).house) {
      if (alive(u)) all[u.side].push(u);
      else if (!u.sold && !u.gone && m.t - u.died > (spec(u).rubble ?? 30)) {
        u.gone = true;
        m.nav.open(u.id);
      }
    }
  all.forEach((hs, side) => {
    const S = m.sides[side];
    S.made = S.used = 0;
    for (const h of hs)
      if (done(h)) {
        const p = spec(h).power;
        if (p > 0) S.made += h.health < spec(h).health / 2 && h.type === 'power' ? p / 2 : p;
        else S.used -= p;
      }
    S.low = S.used > S.made;
    for (const h of hs) {
      if (h.open > 0) h.open -= DT;
      if (h.selling && (h.selling -= DT) <= 1e-9) {
        h.selling = 0;
        sold(m, h);
        continue;
      }
      if (h.self && !done(h)) rise(m, h, DT / UNPACK);
      if (h.owed) deliver(m, h);
      if (!done(h) || !h.queue.length) continue;
      const q = h.queue[0],
        T = item(side, q, h);
      if (h.type === 'lab' && !S.low) h.open = 1;
      h.work += DT * (S.low && h.type !== 'centre' ? 0.5 : 1);
      if (h.work < T.time) continue;
      if (q === 'grow') {
        h.size++;
        m.events.push({ kind: 'grown', id: h.id });
      } else if (q === 'arm') {
        h.tier = (h.tier || 0) + 1;
        fit(h);
        m.events.push({ kind: 'armed', id: h.id });
      } else if (UPGRADES[q]) {
        S.has.add(q);
        m.events.push({ kind: 'learnt', side, what: q });
      } else if (!come(m, h, q)) {
        h.work = T.time;
        continue;
      }
      h.queue.shift();
      h.work = 0;
    }
  });
  for (const s of m.sites) if (s.kind === 'well') pump(m, s);
  for (const u of m.units)
    if (alive(u)) {
      if (u.type === 'truck' && u.order.kind === 'gather') haul(m, u);
      else if (u.type === 'engineer') toil(m, u);
    }
}
// a new unit starts inside the door and comes out by itself, then goes to the meeting point
function come(m, h, type) {
  const T = TYPES[type];
  if (T.plane) {
    const s = freeSlot(m, h, type);
    if (!s) return null;
    const u = spawn(m, { side: h.side, type, x: h.x, z: h.z, turn: h.turn });
    berth(m, u, h, s);
    m.events.push({ kind: 'made', id: u.id, from: h.id });
    return u;
  }
  const D = spec(h).door[h.side],
    [x, z] = at(h, ...D),
    [l] = spec(h).house;
  if (m.units.some(u => alive(u) && u.way1 === h.id && u.legs?.length)) return null; // the last one is still in the doorway
  if (T.move === 'air' && padBusy(m, h)) return null; // another helicopter is on the pad
  const u = spawn(m, { side: h.side, type, x, z, turn: h.turn });
  h.open = 6;
  if (T.move === 'air') {
    h.pad = u.id;
    u.alt = 0.3;
  }
  m.events.push({ kind: 'made', id: u.id, from: h.id });
  if (T.move !== 'air') {
    u.way1 = h.id;
    u.legs = [[...at(h, l / 2 + (T.move === 'vehicle' ? 9 : 5), D[1])]];
    u.legs.out = true;
  }
  const fetch = type === 'truck' && (m.sites[h.fetch] || (h.rally ? null : nearest(m, h)));
  if (fetch) u.order = { kind: 'gather', site: fetch.i, phase: 'go', to: 0 };
  else {
    const n = (h.sent = (h.sent || 0) + 1),
      [a, b] = h.rally || at(h, l / 2 + 24, D[1]);
    let q = [a + ((n % 4) - 1.5) * 7 * sin(h.turn), b + ((n % 4) - 1.5) * 7 * cos(h.turn)];
    if (T.move !== 'air') q = m.nav.near(T.move, ...q);
    u.order = { kind: 'move', x: q[0], z: q[1] };
    m.waiting.push(u.id);
  }
  return u;
}
const nearest = (m, h) =>
  m.sites
    .filter(s => s.kind === 'cache')
    .sort((a, b) => hypot(a.x - h.x, a.z - h.z) - hypot(b.x - h.x, b.z - h.z) || a.i - b.i)[0];

// ---------- trucks
export const seek = (m, u, x, z) => {
  const o = u.order;
  if (!u.path && !m.waiting.includes(u.id) && (o.x !== x || o.z !== z || m.t - (u.asked ?? -9) > 2)) {
    o.x = x;
    o.z = z;
    m.waiting.push(u.id);
  }
};
// one truck at a time in the lane and at the dock. The place is free again when that truck is dead, or doing something else
const mine = (m, p, u, what) => {
  const b = m.byId.get(p.busy);
  if (b && b !== u && alive(b) && b.order.kind === 'gather' && b.order.in === what) return false;
  p.busy = u.id;
  u.order.in = what;
  return true;
};
// a wall that a player put up, on the last straight stretch
const walled = (m, u, x, z) =>
  m.walls.length > 0 && m.fence.hit('vehicle', u.side, u.x, u.z, x, z, m.nav.room.vehicle / 2);
// nothing solid on the last straight stretch. If there is, the truck keeps to its route a little longer
export const clear = (m, u, x, z) => {
  if (walled(m, u, x, z)) return false;
  const n = Math.ceil(hypot(x - u.x, z - u.z) / 2);
  for (let i = 1; i <= n; i++)
    if (m.nav.solid('vehicle', u.x + ((x - u.x) * i) / n, u.z + ((z - u.z) * i) / n)) return false;
  return true;
};
function haul(m, u) {
  const o = u.order;
  if (u.legs?.length) return;
  const s = m.sites[o.site];
  if (o.phase === 'go') {
    const e = local(s, u.x, u.z)[0] > 0 ? 1 : -1,
      [x, z] = at(s, e * LANE[0], 4.6),
      d = hypot(x - u.x, z - u.z),
      by = m.nav.near('vehicle', x, z);
    if (d > 16 || walled(m, u, x, z) || (hypot(by[0] - u.x, by[1] - u.z) > 3 && !clear(m, u, x, z))) {
      // the enemy has walled this supply place in: on to one that a truck can still get to
      const open = c => m.nav.together('vehicle', u.x, u.z, ...m.nav.near('vehicle', ...dockside(c)), u.side);
      if (m.walls.length && !open(s)) {
        const far = c => hypot(c.x - u.x, c.z - u.z),
          next = m.sites.filter(c => c.kind === 'cache' && open(c)).sort((a, b) => far(a) - far(b))[0];
        if (next) {
          o.site = next.i;
          u.path = null;
          return;
        }
      }
      seek(m, u, ...by);
      return;
    }
    u.path = null;
    if (!mine(m, s, u, 'lane')) return;
    u.legs = [[x, z], at(s, LANE[1], 4.6)];
    o.end = e;
    o.phase = 'load';
    u.wait = 0;
    return;
  }
  if (o.phase === 'load') {
    if ((u.wait += DT) < MONEY.loading) return;
    u.load = MONEY.truck; // a cache never runs out
    u.legs = [at(s, -o.end * LANE[0], 4.6)];
    o.phase = 'leave';
    return;
  }
  if (o.phase === 'leave') {
    o.in = '';
    o.phase = u.load ? 'home' : 'go';
    // it only came for a load, and goes after the army now
    if (o.then && u.load) {
      give(m, u, o.then);
      return;
    }
  }
  if (o.phase === 'home') {
    const c = dockFor(m, u);
    if (!c) {
      u.path = null;
      return;
    }
    const hq = c.type === 'centre',
      [x, z] = hq ? at(c, ...YARDSIDE) : at(c, DOCK[0], D2(c)),
      d = hypot(x - u.x, z - u.z);
    if (o.to !== c.id) {
      o.to = c.id;
      u.path = null;
    }
    if (d > 14 || walled(m, u, x, z)) {
      seek(m, u, ...m.nav.near('vehicle', x, z));
      return;
    }
    u.path = null;
    if (!mine(m, c, u, 'dock')) return;
    u.legs = [[x, z]];
    if (!hq) u.legs.push([...at(c, DOCK[1], D2(c)), true]);
    c.open = 4;
    o.phase = 'dock';
    u.wait = 0;
    return;
  }
  if (o.phase === 'dock') {
    const c = m.byId.get(o.to);
    if (!c || !alive(c)) {
      u.legs = [];
      o.in = '';
      o.phase = 'home';
      return;
    }
    c.open = 2;
    if ((u.wait += DT * (m.sides[u.side].low ? 0.5 : 1)) < MONEY.unloading) return;
    earn(m, u.side, u.load);
    m.events.push({ kind: 'paid', side: u.side, sum: u.load, x: u.x, z: u.z });
    u.load = 0;
    if (c.type !== 'centre') u.legs = [at(c, DOCK[0], D2(c))];
    o.phase = 'away';
    return;
  }
  if (o.phase === 'away') {
    o.in = '';
    o.phase = 'go';
  }
}
// the nearest supply centre, but one with trucks already on their way to it counts as further off. A command centre takes
// supplies too, but only when no supply centre is closer to the truck
const dockFor = (m, u) => {
  const off = h => hypot(h.x - u.x, h.z - u.z),
    ready = houses(m, u.side).filter(done),
    own = ready.filter(h => h.type === 'supply'),
    close = min(Infinity, ...own.map(off)),
    cs = [...own, ...ready.filter(h => h.type === 'centre' && off(h) < close)];
  if (cs.length < 2) return cs[0];
  const far = new Map(cs.map(h => [h, off(h) - (u.order.to === h.id ? 60 : 0)]));
  for (const t of m.units)
    if (t !== u && t.type === 'truck' && t.side === u.side && alive(t) && ['home', 'dock'].includes(t.order.phase))
      for (const h of cs) if (h.id === t.order.to) far.set(h, far.get(h) + 80);
  return cs.sort((a, b) => far.get(a) - far.get(b) || a.id - b.id)[0];
};
const D2 = c => TYPES.supply.door[c.side][1],
  earn = (m, side, n) => {
    m.sides[side].money += n;
    m.sides[side].earned += n;
  },
  gush = (m, side, n) => {
    m.sides[side].oil += n;
    m.sides[side].pumped += n;
  };

// ---------- oil wells
function pump(m, s) {
  if (s.side >= 0 && (s.since += DT) >= MONEY.every) {
    s.since -= MONEY.every;
    gush(m, s.side, MONEY.again);
    m.events.push({ kind: 'paid', side: s.side, sum: MONEY.again, x: s.x, z: s.z, oil: true });
  }
  const on = [false, false],
    here = [false, false];
  for (const u of m.units)
    if (alive(u) && !u.in && spec(u).move === 'soldier' && edge(s, u.x, u.z) < 9) {
      here[u.side] = true;
      if (u.order.kind === 'capture' && u.order.site === s.i && !u.pinned) on[u.side] = true;
    }
  if (s.taking && !on[s.taking.side]) s.taking = null;
  if (!s.taking) {
    const side = on.findIndex((v, i) => v && i !== s.side);
    if (side < 0) return;
    s.taking = { side, t: 0 };
    if (s.side >= 0) m.events.push({ kind: 'taking', site: s.i, side: s.side });
  }
  if (here[1 - s.taking.side]) return; // both sides on the yard: nobody gains
  if ((s.taking.t += DT) < MONEY.capture) return;
  const side = s.taking.side;
  s.side = side;
  s.flag[side] = side;
  s.since = 0;
  s.taking = null;
  const S = m.sides[side];
  if (!S.paid.has(s.i)) {
    S.paid.add(s.i);
    gush(m, side, MONEY.first);
    m.events.push({ kind: 'paid', side, sum: MONEY.first, x: s.x, z: s.z, oil: true });
  }
  m.events.push({ kind: 'taken', site: s.i, side });
  for (const u of m.units)
    if (u.side === side && u.order.kind === 'capture' && u.order.site === s.i) u.order = { kind: 'idle' };
}

// the free truck of a new supply centre. A side that is full gets it as soon as there is room
function deliver(m, h) {
  if (count(m, h.side) < MOST && come(m, h, 'truck')) h.owed = false;
}
// a building goes up by a share. A new supply centre comes with a truck
function rise(m, h, share) {
  const T = spec(h),
    n = min(share, 1 - h.built);
  h.built += n;
  h.health = min(T.health, h.health + n * T.health * 0.9);
  if (h.built > 0.99999) {
    h.built = 1;
    m.events.push({ kind: 'built', id: h.id });
    if (h.type === 'supply') {
      h.owed = true;
      deliver(m, h);
      if (h.owed) m.events.push({ kind: 'no', side: h.side, why: `You have ${MOST} units, so its truck comes later` });
    }
    if (T.crew) staff(m, h);
  }
}
// ---------- engineers. A second team works half as fast again, and so does each one after
function toil(m, u) {
  const o = u.order;
  if (o.kind === 'idle') {
    if ((m.tick + u.id) % 10) return;
    const wants = h => h.side === u.side && alive(h) && !done(h) && hypot(h.x - u.x, h.z - u.z) < 110,
      h = m.units.find(wants) || m.walls.find(wants);
    if (h) {
      give(m, u, { kind: 'work', target: h.id });
    }
    return;
  }
  if (o.kind !== 'work' || u.pinned) return;
  const h = m.byId.get(o.target),
    T = h && spec(h),
    car = T?.move === 'vehicle'; // field.js
  if (!h || !alive(h) || (car ? !patch(m, u, h) : done(h) && (h.health >= T.health || o.then?.length))) {
    const then = (o.then || []).filter(i => alive(m.byId.get(i)));
    give(m, u, then.length ? { kind: 'work', target: then[0], then: then.slice(1) } : { kind: 'idle' });
    return;
  }
  if (car) return;
  // a hangar is worked on from the edge of its airfield, where the ground is open
  if (edge(h.field ? m.byId.get(h.field) : h, u.x, u.z) > 11) {
    seek(m, u, h.x, h.z);
    return;
  }
  u.path = null;
  u.settle = facing(h.x - u.x, h.z - u.z);
  const first = h.shift !== m.tick;
  h.shift = m.tick;
  const k = first ? 1 : 0.5;
  if (!done(h)) rise(m, h, (DT * k) / T.time);
  // a piece of wall: half to full in 10 s. A building: 40 s, a big one 60 s
  else
    h.health = min(
      T.health,
      h.health + (DT * k * T.health) / (T.piece ? 20 : (T.mend ?? (T.health > 4500 ? 120 : 80))),
    );
}
