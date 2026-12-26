// Orders that wait for their turn. An order with `queued` goes to the end of a unit's list, u.todo, and starts when the one
// before it is finished. Any other order empties the list. Only numbers, no drawing. match.js runs it.
import { spec } from './rules.js';
import { alive } from './match.js';
import { places } from './formation.js';
import { WATCH } from './duty.js';
export const MOST = 20; // orders one unit can have waiting
// what can wait
export const QUEUES = [
  ...[
    'move',
    'advance',
    'attack',
    'capture',
    'gather',
    'work',
    'load',
    'home',
    'mend',
    'treat',
    'rearm',
    'crew',
    'enter',
  ],
  ...WATCH,
];
// these never finish, so what comes after one of them starts at once
const ENDLESS = [...WATCH, 'gather', 'hold', 'follow'];
const KEEPS = ['equip', 'unload']; // these don't tell a unit to go anywhere, so its list stays

// where an order takes a unit: [x, z], or null when there is no such place any more
export function where(m, o) {
  if (o.pts || o.route) return (o.route || o.pts)[0];
  if (Number.isFinite(o.x)) return [o.x, o.z];
  const t = o.target
    ? m.byId.get(o.target)
    : o.site !== undefined
      ? m.sites[o.site]
      : o.house !== undefined
        ? m.houses[o.house]
        : null;
  return t && (t.health === undefined || alive(t)) ? [t.x, t.z] : null;
}
const end = (m, u) => {
  for (const o of [...(u.todo || [])].reverse()) {
    const p = where(m, o);
    if (p) return { x: p[0], z: p[1] };
  }
  const p = u.order.kind !== 'idle' && where(m, u.order);
  return p ? { x: p[0], z: p[1] } : u;
};

// puts an order on the lists of its units. Returns true when it was one that waits
export function hearLater(m, o) {
  if (!o.ids) return false;
  const us = o.ids.map(id => m.byId.get(id)).filter(u => u && u.side === o.side && alive(u));
  if (!o.queued || !QUEUES.includes(o.kind)) {
    if (!o.next && !KEEPS.includes(o.kind)) for (const u of us) if (u.todo.length) u.todo = [];
    return false;
  }
  const { ids, side, queued, ...what } = o,
    can = us.filter(u => spec(u).move && !spec(u).spy && (!u.in || spec(u).plane));
  if (can.some(u => u.todo.length >= MOST)) {
    m.events.push({ kind: 'no', side: o.side, why: `No more than ${MOST} orders can wait` });
    return true;
  }
  if (what.kind === 'move' || what.kind === 'advance') {
    if (!can.length || !Number.isFinite(o.x) || !Number.isFinite(o.z)) return true;
    // the group forms up at every stop, seen from the stop before it
    const from = can.map(u => end(m, u));
    const how = { shape: o.shape, from, face: o.face, spread: o.spread === true };
    for (const { u, ...q } of places(m, can, [o.x, o.z], how)) u.todo.push({ kind: o.kind, ...q });
  } else can.forEach((u, i) => u.todo.push({ ...what, among: [i, can.length] }));
  return true;
}

// starts the next order of a unit that has finished the one before. hear: how match.js takes an order
export function carryOn(m, u, hear) {
  if (!u.todo.length || u.boarding || u.bay || u.pinned || (u.in && !spec(u).plane) || u.back) return;
  if (u.order.kind !== 'idle' && !ENDLESS.includes(u.order.kind)) return;
  const n = m.events.length;
  hear(m, { ...u.todo.shift(), ids: [u.id], side: u.side, next: true });
  // the player gave this one a while ago: what became impossible is left out without a word
  m.events.push(...m.events.splice(n).filter(e => e.kind !== 'no'));
}
