// The match record: what happened in a battle, in numbers, kept so that the game can be studied and balanced (#208).
// The rules count as the battle goes. Counting only reads the battle and changes nothing in it, so a battle that is
// played again gives the same record. Nothing here draws or sends anything, and no name or other personal detail is
// kept. main.js keeps the record in the browser, upload.js sends it on, wiki/stats.js shows it and
// tools/telemetry.mjs reports on many
import { spec, TYPES, DT } from './rules.js';

export const PLACE = 'generals-stats';
export const KEPT = 50; // battles kept in one browser. Proposed
export const SHORT = 60; // seconds: a battle shorter than this is not kept. Proposed
const EVERY = 100; // steps between two notes: 10 seconds. Proposed

const value = T => (T.cost || 0) + (T.oil || 0);
const fights = T => T.move && T.weapons.length;
const empty = () => ({ units: {}, orders: {}, got: [], notes: [] });
// m.tally = false counts nothing: the test uses it to show that counting changes nothing
const tally = m => (m.tally === false ? null : (m.tally ||= [empty(), empty()]));
// made: every one that appeared, free or not. bought: those that were paid for
const row = (S, type) =>
  (S.units[type] ||= {
    made: 0,
    bought: 0,
    first: null,
    lost: 0,
    lostValue: 0,
    kills: 0,
    destroyed: 0,
    dealt: 0,
    taken: 0,
  });

export function made(m, u) {
  const S = tally(m)?.[u.side];
  if (!S) return;
  const r = row(S, u.type);
  r.made++;
  r.first ??= +(m.t || 0).toFixed(1);
}
export function bought(m, u) {
  const S = tally(m)?.[u.side];
  if (S) row(S, u.type).bought++;
}
// a research or an upgrade that was paid for
export function got(m, side, what) {
  tally(m)?.[side].got.push([Math.round(m.t), what]);
}
export function hurt(m, t, by, amount) {
  const T = tally(m);
  if (!T || t.piece || !amount) return;
  row(T[t.side], t.type).taken += amount;
  if (by && by.side !== t.side) row(T[by.side], by.type).dealt += amount;
}
export function lost(m, t, by) {
  const T = tally(m);
  if (!T || t.piece) return;
  const r = row(T[t.side], t.type),
    worth = value(spec(t));
  r.lost++;
  r.lostValue += worth;
  if (!by || by.side === t.side) return;
  const k = row(T[by.side], by.type);
  k.kills++;
  k.destroyed += worth;
}
export function ordered(m, o) {
  const S = tally(m)?.[o.side];
  if (S) S.orders[o.kind] = (S.orders[o.kind] || 0) + 1;
}
// every 10 seconds and at the end: what each side has
export function sample(m) {
  const T = tally(m),
    end = m.over?.t;
  if (!T) return;
  const last = T[0].notes.at(-1)?.t;
  if (end === undefined ? m.tick % EVERY : last >= Math.round(end)) return;
  for (const side of [0, 1]) {
    const S = m.sides[side];
    let army = 0,
      units = 0,
      buildings = 0;
    for (const u of m.units) {
      if (u.side !== side || u.health <= 0) continue;
      const U = spec(u);
      if (U.house) buildings++;
      else if (U.move) units++;
      if (fights(U)) army += value(U);
    }
    T[side].notes.push({
      t: Math.round(end ?? m.t),
      money: Math.round(S.money),
      oil: Math.round(S.oil),
      earned: Math.round(S.earned),
      pumped: Math.round(S.pumped),
      army,
      units,
      buildings,
      sites: (m.sites || []).filter(s => s.side === side).length,
    });
  }
}

// the record of a battle as it stands, ready to be written as JSON.
// about: {seed, side, level, mode: 'computer' or 'friends', quick, challenge, version, numbers, tested, when}
export function summary(m, about) {
  const T = tally(m) || [empty(), empty()],
    over = m.over;
  return {
    battle: 'generals-stats',
    format: 1,
    ...about,
    seconds: Math.round(over?.t ?? m.tick * DT),
    // 0 the USA, 1 Russia, 'draw', or null when it was left before the end
    winner: !over ? null : over.winner === 0 || over.winner === 1 ? over.winner : 'draw',
    sides: T.map((S, side) => ({
      person: !!m.sides[side].person,
      lost: m.lost[side],
      earned: Math.round(m.sides[side].earned),
      pumped: Math.round(m.sides[side].pumped),
      money: Math.round(m.sides[side].money),
      oil: Math.round(m.sides[side].oil),
      orders: { ...S.orders },
      got: S.got.slice(),
      units: Object.fromEntries(
        Object.entries(S.units).map(([type, r]) => [
          type,
          { ...r, dealt: Math.round(r.dealt), taken: Math.round(r.taken) },
        ]),
      ),
      notes: S.notes.slice(),
    })),
  };
}

// ---------- keeping them
const same = r => `${r.mode}|${r.seed}|${r.side}`;
export function kept(storage) {
  try {
    const list = JSON.parse(storage.getItem(PLACE));
    return Array.isArray(list) ? list.filter(isRecord) : [];
  } catch {
    return [];
  }
}
// a battle that was left and then carried on takes the place of what was kept of it. When the browser is full the
// oldest go. False when nothing could be kept
export function keep(storage, record) {
  const list = [...kept(storage).filter(r => same(r) !== same(record)), record].slice(-KEPT);
  while (list.length) {
    try {
      storage.setItem(PLACE, JSON.stringify(list));
      return true;
    } catch {
      list.shift();
    }
  }
  return false;
}

// ---------- reading them
// a file comes from outside: only its form is trusted this far, and nothing in it is run
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
export const isRecord = r =>
  r?.battle === 'generals-stats' &&
  r.format === 1 &&
  Number.isFinite(r.seconds) &&
  Array.isArray(r.sides) &&
  r.sides.length === 2 &&
  r.sides.every(
    S =>
      plain(S) &&
      plain(S.units) &&
      plain(S.orders) &&
      Array.isArray(S.notes) &&
      S.notes.every(plain) &&
      Object.values(S.units).every(plain),
  );
// the records in the text of a file: one, or a list of them
export function read(text) {
  const data = JSON.parse(text);
  return (Array.isArray(data) ? data : [data]).filter(isRecord);
}

const SIDES = ['USA', 'Russia'];
const num = v => (Number.isFinite(v) ? v : 0);
const name = (type, side) => (Object.hasOwn(TYPES, type) && TYPES[type].name?.[side]) || type;
const average = list => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);

// the same order in every browser
const order = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
// Many records into the tables of a report. A battle between people that both players sent counts once. tested: also
// the battles that used test tools or test numbers, which are left out otherwise
export function report(records, { tested = false } = {}) {
  const once = new Map();
  for (const r of records)
    if (tested || !r.tested) once.set(`${r.mode}|${r.seed}|${r.mode === 'friends' ? '' : r.side}`, r);
  const list = [...once.values()],
    decided = list.filter(r => r.winner === 0 || r.winner === 1),
    wins = [0, 1].map(s => decided.filter(r => r.winner === s).length);
  // no prototype: the names come from files that anybody can write
  const levels = Object.create(null);
  for (const r of list) {
    const key = r.mode === 'friends' ? 'between people' : String(r.challenge || r.level),
      L = (levels[key] ||= { against: key, battles: 0, usa: 0, russia: 0, unfinished: 0, people: 0, seconds: [] });
    L.battles++;
    if (r.winner === 0) L.usa++;
    else if (r.winner === 1) L.russia++;
    else L.unfinished++;
    // how often the person who played won, against the computer
    if (r.mode !== 'friends' && r.winner === r.side) L.people++;
    L.seconds.push(r.seconds);
  }
  // one row for each kind of unit and each side
  const units = new Map();
  for (const r of list)
    for (const side of [0, 1])
      for (const [type, u] of Object.entries(r.sides[side].units)) {
        const key = `${side}|${type}`;
        let U = units.get(key);
        if (!U)
          units.set(
            key,
            (U = {
              side: SIDES[side],
              unit: name(type, side),
              type,
              used: 0,
              decided: 0,
              won: 0,
              first: [],
              bought: 0,
              lost: 0,
              kills: 0,
              dealt: 0,
              destroyed: 0,
              lostValue: 0,
            }),
          );
        for (const k of ['bought', 'lost', 'kills', 'dealt', 'destroyed', 'lostValue']) U[k] += num(u[k]);
        if (!num(u.bought)) continue;
        U.used++;
        if (Number.isFinite(u.first)) U.first.push(u.first);
        if (r.winner === 0 || r.winner === 1) {
          U.decided++;
          if (r.winner === side) U.won++;
        }
      }
  // the economy, minute by minute: the average over the battles that lasted that long
  const minutes = [];
  for (const r of list)
    for (const side of [0, 1])
      for (const n of r.sides[side].notes) {
        if (!Number.isInteger(n.t / 60)) continue;
        const M = ((minutes[n.t / 60] ||= [{}, {}])[side] ||= {});
        for (const k of ['earned', 'pumped', 'money', 'army', 'units', 'sites']) (M[k] ||= []).push(num(n[k]));
      }
  // orders given by people, for each minute they played
  const orders = Object.create(null);
  let played = 0;
  for (const r of list)
    for (const S of r.sides) {
      if (!S.person) continue;
      played += r.seconds / 60;
      for (const [kind, n] of Object.entries(S.orders)) orders[kind] = (orders[kind] || 0) + num(n);
    }
  return {
    battles: list.length,
    decided: decided.length,
    wins: { usa: wins[0], russia: wins[1] },
    versions: [...new Set(list.map(r => r.version).filter(Boolean))],
    levels: Object.values(levels).map(({ seconds, ...L }) => ({ ...L, minutes: +(average(seconds) / 60).toFixed(1) })),
    units: [...units.values()]
      .filter(U => U.bought || U.lost || U.kills || U.dealt)
      .map(({ first, lostValue, decided: d, won, ...U }) => ({
        ...U,
        // of the battles with a winner in which a side bought it, how many that side won
        winRate: d ? Math.round((100 * won) / d) : null,
        firstMinute: first.length ? +(average(first) / 60).toFixed(1) : null,
        // the price of what it destroyed for each $1 of its own kind that was lost
        trade: lostValue ? +(U.destroyed / lostValue).toFixed(2) : null,
      }))
      .sort((a, b) => order(a.side, b.side) || b.bought - a.bought || order(a.unit, b.unit)),
    economy: minutes.flatMap((pair, minute) =>
      pair.map((M, side) => ({
        minute,
        side: SIDES[side],
        battles: M?.earned?.length || 0,
        ...Object.fromEntries(Object.entries(M || {}).map(([k, v]) => [k, Math.round(average(v))])),
      })),
    ),
    orders: Object.entries(orders)
      .map(([order, n]) => ({ order, given: n, perMinute: +(n / Math.max(1, played)).toFixed(2) }))
      .sort((a, b) => b.given - a.given),
  };
}

// ---------- as tables, for a spreadsheet
// a cell that starts like a formula is made into words, because the files may come from anybody
const cell = v => {
  let s = v === null || v === undefined ? '' : String(v);
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
export const csv = rows => {
  if (!rows.length) return '';
  const heads = [...new Set(rows.flatMap(Object.keys))];
  return [heads, ...rows.map(r => heads.map(h => r[h]))].map(line => line.map(cell).join(',')).join('\n') + '\n';
};
// three tables from the records themselves: one row for each side of a battle, for each unit of a side, and for each
// note of a side
export function tables(records) {
  const battles = [],
    units = [],
    timeline = [];
  for (const r of records)
    for (const side of [0, 1]) {
      const S = r.sides[side],
        who = { seed: r.seed, side: SIDES[side] };
      battles.push({
        ...who,
        when: r.when,
        version: r.version,
        numbers: r.numbers,
        mode: r.mode,
        level: r.level,
        challenge: r.challenge,
        quick: r.quick,
        tested: r.tested,
        seconds: r.seconds,
        player: S.person ? 'person' : 'computer',
        result: r.winner === null ? 'left' : r.winner === 'draw' ? 'draw' : r.winner === side ? 'won' : 'lost',
        earned: S.earned,
        pumped: S.pumped,
        money: S.money,
        oil: S.oil,
        unitsLost: S.lost,
        orders: Object.values(S.orders).reduce((a, b) => a + num(b), 0),
      });
      for (const [type, u] of Object.entries(S.units)) units.push({ ...who, type, unit: name(type, side), ...u });
      for (const n of S.notes) timeline.push({ ...who, ...n });
    }
  return { battles, units, timeline };
}
