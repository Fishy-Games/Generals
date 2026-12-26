// Saves a battle as its starting number and the orders, and plays it again. No drawing here: main.js, tools/replay.mjs
// and the test use it.
// A battle runs in fixed steps from orders alone, so only a person's orders are kept: the computer player gives the same
// orders again by itself. A battle between people keeps the orders of both sides (format 2). A file also says which
// game and which numbers made it, and holds a short mark of the battle
// every 10 seconds, so it is never played back wrong in silence
import { LEVELS, DT, QUICK, retune } from './rules.js';
import { DATA } from './data.js';
import { CHALLENGES, take } from './challenges.js';

const EVERY = 100, // steps between two marks
  MOST = { bytes: 8e6, ticks: 216000, orders: 100000, step: 200, list: 1000, word: 40, seed: 1000 },
  OTHER = 'That battle was saved with other numbers, so it would not play back the same. Look at the tuning panel.';

// FNV-1a: small, and the same everywhere. Not for secrets
const hash = s => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16);
};
export const mark = m =>
  hash(
    [...m.units, ...m.walls].map(u => [u.x, u.z, u.turn, u.aim, u.health].join()).join(';') +
      m.sides.map(s => [s.money, s.oil]).join(';'),
  );
// which numbers: data.js as it stands, with any test numbers from the tuning panel. Keys don't change a battle
export const numbers = () => hash(JSON.stringify([DATA.units, DATA.game]));
// which game: the text of every file the battle's rules are made of, found by following their imports
export const parts = async () => {
  const found = new Map(),
    look = ['./river.js', './enemy.js'].map(f => new URL(f, import.meta.url).href);
  while (look.length) {
    const url = look.pop();
    if (found.has(url) || url.endsWith('/data.js')) continue; // the numbers are told apart by themselves
    const s = (await read(url)).replace(/\r/g, '');
    found.set(url, s);
    // from './x', import './x' and import('./x')
    for (const [, path] of s.matchAll(/\b(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g))
      look.push(new URL(path, url).href);
  }
  return found;
};
let game;
export const version = () =>
  (game ||= parts().then(
    found => hash([...found.values()].sort().join()),
    () => {
      game = null; // ask again next time: a lost connection must not lose the battle
      throw new Error("Couldn't read the game's files. Check your connection, then try again.");
    },
  ));
const read = async url => {
  if (url.startsWith('file:')) return (await import('node:fs/promises')).readFile(new URL(url), 'utf8');
  // the copy the page was loaded from, if the browser still has it, even when the game has changed on the server since
  const r = await fetch(url, { cache: 'force-cache' });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
};
// read as the page loads, while the files are still the ones that are running
if (globalThis.document) version().catch(() => {});

// keeps the orders of the person on `side` from the first step on. Call step() before each step of the match.
// both: people play against each other, so it keeps the orders of both sides, as they stand in m.inbox when step() is
// called: put them there first. m.tape is left to whoever sends the orders
// from: the file of a battle that goes on where it was left: save.js
export function record(m, { seed, side, level, both = false, from = null }) {
  const orders = from ? from.orders.slice() : [],
    marks = from ? from.marks.slice() : [],
    quick = !!QUICK, // a Quick battle has numbers of its own, so it is played back as one
    made = numbers();
  let spoilt = '',
    last = null;
  for (const n of both ? [0, 1] : [side]) m.sides[n].person = true; // stance.js
  version().catch(() => {}); // if it couldn't be read before. save() says if it still can't
  // what is played back is exactly what was played: both get the same copy
  const same = o => JSON.parse(JSON.stringify(o));
  if (!both)
    m.tape = (by, o) => {
      if (by !== side || m.over) return m.inbox.push({ ...o, side: by });
      const copy = same(o);
      orders.push([m.tick, copy]);
      m.inbox.push({ ...copy, side: by });
    };
  const now = () => ({ ticks: m.tick, end: mark(m) });
  return {
    step() {
      if (m.over) last ||= now();
      else if (m.tick && m.tick % EVERY === 0) marks.push(mark(m));
      if (both && !m.over)
        m.inbox.forEach(({ side: by, ...o }, i) => {
          const copy = same(o);
          orders.push([m.tick, by, copy]);
          m.inbox[i] = { ...copy, side: by };
        });
      return '';
    },
    get spoilt() {
      return !!spoilt;
    },
    spoil(why) {
      spoilt = `${why}, so it can't be saved.`;
    },
    tuned() {
      if (numbers() !== made) this.spoil('The numbers changed during this battle');
    },
    // the file, as words
    async save() {
      if (spoilt) throw new Error(spoilt);
      const who = both ? { format: 2, numbers: made, seed, side } : { format: 1, numbers: made, seed, side, level },
        file = { battle: 'generals', ...who, quick, night: !!m.night, ...(last || now()) };
      if (m.challenge) file.challenge = m.challenge.id;
      Object.assign(file, { marks: marks.slice(), orders: orders.slice() });
      const text = JSON.stringify({ ...file, game: await version() });
      // never hand out a file that load() would refuse
      if (text.length > MOST.bytes || !isBattle(JSON.parse(text)))
        throw new Error("This battle is too long or too busy for a file, so it can't be saved.");
      return text;
    },
  };
}

// plays a loaded file on a new match with the same starting number. Call step() before each step, as above: it returns ''
// to carry on, or why the replay stops here
export function watch(m, file) {
  let next = 0,
    // "Watch again" comes here too, and the numbers may have changed since the file was opened
    stop = numbers() === file.numbers ? '' : OTHER;
  const both = file.format === 2;
  if (file.challenge) take(m, file.challenge, file.side);
  for (const n of both ? [0, 1] : [file.side]) m.sides[n].person = true;
  // the people's orders come from the file, and nobody else can give any for their sides
  m.tape = (by, o) => {
    if (!both && by !== file.side) m.inbox.push({ ...o, side: by });
  };
  const lost = () => {
    const s = Math.floor(m.tick * DT);
    return `The replay went out of step at ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}, so it stops here. That is a fault in the game: please report it.`;
  };
  return {
    step() {
      if (stop) return stop;
      const i = m.tick / EVERY - 1;
      if (Number.isInteger(i) && i >= 0 && i < file.marks.length && mark(m) !== file.marks[i]) return (stop = lost());
      if (m.tick === file.ticks && mark(m) !== file.end) return (stop = lost());
      // once someone has won, the battle runs on for the end screen, as it did when it was played
      if (m.tick >= file.ticks && !m.over) return (stop = 'The saved battle ends here.');
      while (next < file.orders.length && file.orders[next][0] <= m.tick) {
        const entry = file.orders[next++];
        m.inbox.push({ ...structuredClone(entry.at(-1)), side: both ? entry[1] : file.side });
      }
      return '';
    },
    tuned() {
      if (numbers() !== file.numbers) stop = 'The numbers changed, so the replay stops here.';
    },
  };
}

// A file comes from outside. Nothing in it is run, and its size and form are checked before it is used
const whole = (v, most = 1e9) => Number.isInteger(v) && v >= 0 && v <= most,
  word = v => typeof v === 'string' && v.length <= MOST.word,
  list = v => Array.isArray(v) && v.length <= MOST.list,
  numberList = v => list(v) && v.every(Number.isFinite),
  // ids: a unit's is small, a piece of wall's is from a million up (walls.js)
  id = v => whole(v, 2e6),
  // no other number in an order is larger than this, either way: places are within 1,000 m. The rules would work on a
  // huge one for ever. NaN is no smaller than anything, so it fails too
  small = v => (typeof v === 'number' ? Math.abs(v) <= 1e5 : !Array.isArray(v) || v.every(small)),
  plain = v => v === null || typeof v === 'boolean' || Number.isFinite(v) || word(v),
  // what an order holds. A new kind of order may add names: plain values, numbers and lists of numbers are let through
  FORM = {
    kind: word,
    type: word,
    ids: v => list(v) && v.every(id),
    a: numberList,
    b: numberList,
    from: id,
    target: id,
  },
  other = v => plain(v) || (list(v) && v.every(x => Number.isFinite(x) || numberList(x)));
const IDS = ['ids', 'from', 'target']; // their own limit: id
FORM.site = whole;
FORM.index = v => v === -1 || whole(v); // -1: "Cancel one" on a queue that has just run out
FORM.route = v => list(v) && v.every(p => numberList(p) && p.length === 2); // the stops of a patrol
FORM.queued = v => typeof v === 'boolean'; // it waits for the orders before it
FORM.shape = word;
FORM.spread = v => typeof v === 'boolean'; // a formation with more room between units
FORM.face = Number.isFinite; // the way the player wants units to look when they get there
FORM.stance = word;
// only the rules put these on an order, when one that waited starts (queue.js). A made-up one could stop the game
for (const k of ['among', 'next', 'pace', 'pts', 'band', 'via', 'track', 'wing']) FORM[k] = () => false;
export const isOrder = o =>
  !!o &&
  typeof o === 'object' &&
  !Array.isArray(o) &&
  word(o.kind) &&
  Object.entries(o).every(
    ([k, v]) => k !== '__proto__' && (Object.hasOwn(FORM, k) ? FORM[k] : other)(v) && (IDS.includes(k) || small(v)),
  );
const isBattle = f =>
  f?.battle === 'generals' &&
  (f.format === 1 || f.format === 2) &&
  [f.game, f.numbers, f.end].every(word) &&
  typeof f.seed === 'string' &&
  f.seed.length <= MOST.seed &&
  (f.side === 0 || f.side === 1) &&
  (f.format === 2 ? f.level === undefined : Object.hasOwn(LEVELS, f.level)) &&
  typeof f.quick === 'boolean' &&
  (f.night === undefined || typeof f.night === 'boolean') && // battles saved before there was a night are by day
  (f.challenge === undefined || (f.format === 1 && word(f.challenge) && Object.hasOwn(CHALLENGES, f.challenge))) &&
  whole(f.ticks, MOST.ticks) &&
  Array.isArray(f.marks) &&
  f.marks.length <= MOST.ticks / EVERY &&
  f.marks.every(word) &&
  Array.isArray(f.orders) &&
  f.orders.length <= MOST.orders &&
  // in order of time, and not so many at once that the page stops
  // format 1: [step, order]. Format 2: [step, side, order]
  f.orders.every(
    (e, i) =>
      Array.isArray(e) &&
      e.length === f.format + 1 &&
      whole(e[0], f.ticks) &&
      e[0] >= (i ? f.orders[i - 1][0] : 0) &&
      f.orders[i - MOST.step]?.[0] !== e[0] &&
      (f.format === 1 || e[1] === 0 || e[1] === 1) &&
      isOrder(e.at(-1)),
  );
// reads a saved battle from a File. Throws with words for the player when it can't be played back right
export async function load(blob) {
  if (blob.size > MOST.bytes) throw new Error('That file is too big to be a saved battle.');
  let f = null;
  try {
    f = JSON.parse(await blob.text());
  } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
  }
  if (!isBattle(f)) throw new Error("That file isn't a saved battle.");
  if (f.game !== (await version()))
    throw new Error('That battle was saved by another version of the game, so it would not play back the same.');
  // compared as the kind of battle it was. The one that is being played keeps its own numbers
  const quick = !!QUICK;
  retune(undefined, f.quick);
  const same = f.numbers === numbers();
  retune(undefined, quick);
  if (!same) throw new Error(OTHER);
  return f;
}

// hands the player the file
export function download(text, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
