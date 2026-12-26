// Plays a saved battle without drawing it, and tests that it comes out the same.
//   node tools/replay.mjs <a saved battle>
// A battle saved in a browser plays back the same here: the rules use the same sums everywhere (core/exact.js).
import fs from 'fs';
import { execFileSync } from 'node:child_process';
import { createRequire, syncBuiltinESMExports } from 'node:module';
import { pathToFileURL } from 'node:url';
import { riverMatch } from '../core/game/river.js';
import { makeEnemy } from '../core/game/enemy.js';
import { step, order, alive } from '../core/game/match.js';
import { retune, spec, MONEY } from '../core/game/rules.js';
import { done } from '../core/game/base.js';
import * as replay from '../core/game/replay.js';
const { record, watch, load, parts } = replay;

// the whole battle as words: two battles with the same words are the same battle. Left out: the notes that the computer
// player writes on its own units. One that stands in for a person here leaves them too, and a person doesn't. hands: the
// sides where one stands in
export const state = (m, hands = [0]) =>
  JSON.stringify([m.t, m.units, m.sides, m.sites, m.flying, m.over], function (k, v) {
    if (hands.includes(this.side) && (k === 'goTo' || k === 'taxi' || k === 'fled')) return undefined;
    return v instanceof Set ? [...v] : v;
  });
// every order that main.js can send, shaped as it sends it. The file check has to take each one back
const SENT = [
  { kind: 'train', from: 1, type: 'engineer' },
  { kind: 'drop', from: 1, index: 0 },
  { kind: 'drop', from: 1, index: -1 }, // "Cancel one" pressed again as the queue runs out
  { kind: 'sell', from: 1 },
  { kind: 'rebuild', from: 1, slot: 2 },
  { kind: 'unpack', ids: [2], x: -10.5, z: 20, turn: -1.57 },
  { kind: 'build', type: 'barracks', x: 1, z: -2, turn: 0, ids: [] },
  { kind: 'rally', from: 1, x: 3, z: 4 },
  { kind: 'rally', from: 1, x: 3, z: 4, site: 0 },
  { kind: 'gather', ids: [2], site: 0 },
  { kind: 'capture', ids: [2], site: 5 },
  { kind: 'load', ids: [2, 3], target: 4 },
  { kind: 'load', ids: [2] },
  { kind: 'home', ids: [2] },
  { kind: 'work', ids: [2], target: 1 },
  { kind: 'mend', ids: [2], target: 1 },
  { kind: 'mend', ids: [2] },
  { kind: 'crew', ids: [2], target: 1 },
  { kind: 'treat', ids: [2], target: 1 },
  { kind: 'treat', ids: [2] },
  { kind: 'discharge', from: 1 },
  { kind: 'retreat', ids: [2] },
  { kind: 'equip', ids: [2] },
  { kind: 'follow', ids: [2], target: 3 },
  { kind: 'attack', ids: [2], target: 7 },
  { kind: 'move', ids: [2], x: -0, z: 700 },
  { kind: 'move', ids: [2], x: 5, z: 6, face: -2.4 }, // the right button held and dragged
  { kind: 'advance', ids: [2], x: 1, z: 2 },
  { kind: 'hold', ids: [2] },
  { kind: 'stance', ids: [2], stance: 'hold' },
  { kind: 'lights', ids: [2], on: false },
  { kind: 'engine', ids: [2], on: false },
  { kind: 'stop', ids: [2] },
  { kind: 'rearm', ids: [2] },
  { kind: 'unload', ids: [2] },
  { kind: 'unload', ids: [2], house: 3 },
  { kind: 'enter', ids: [2], house: 3 },
  { kind: 'guard', ids: [2], target: 1 },
  { kind: 'guard', ids: [2], x: 1, z: 2 },
  {
    kind: 'patrol',
    route: [
      [1, 2],
      [3, 4],
      [5, 6],
    ],
    ids: [2],
    queued: true,
  },
  { kind: 'move', ids: [2], x: 1, z: 2, queued: true, shape: 'wedge', spread: true },
  { kind: 'circle', ids: [2], x: 1, z: 2, r: 60 },
  { kind: 'spy', x: 1, z: 2 },
  { kind: 'wall', type: 'gate', a: [1.5, 2], b: [3, -4], turn: 1.57, ids: [2] },
  // a piece of wall has a number from a million up: walls.js
  { kind: 'sell', from: 1000001 },
  { kind: 'attack', ids: [2], target: 1000002 },
  { kind: 'work', ids: [2], target: 1000001 },
  { kind: 'resign' },
];
// the kinds of order named in main.js, so that a new one can't be left out of the list above
const named = () =>
  [
    ...fs
      .readFileSync(new URL('../core/game/main.js', import.meta.url), 'utf8')
      .matchAll(/\bkind: ([^,}\n]*)|\bsend\(x, y, ([^)]*)|\bDUTY = \[([^\]]*)/g),
  ].flatMap(m => [...(m[1] || m[2] || m[3]).replace(/[=!]== '\w+'/g, '').matchAll(/'(\w+)'/g)].map(w => w[1]));
// the game's own files that node really loads for a battle, numbers apart
const loaded = () =>
  JSON.parse(
    execFileSync(process.execPath, [
      '--input-type=module',
      '-e',
      `import { registerHooks } from 'node:module';
       const seen = [];
       registerHooks({ load: (url, context, next) => (seen.push(url), next(url, context)) });
       for (const f of ['river.js', 'enemy.js']) await import(${JSON.stringify(new URL('../core/game/', import.meta.url).href)} + f);
       console.log(JSON.stringify(seen));`,
    ]),
  ).filter(u => u.startsWith('file:') && !u.endsWith('/data.js'));

// plays a loaded file to its end. seen(m) is called before each step
export function play(f, seen) {
  retune(undefined, f.quick);
  const m = riverMatch({ seed: f.seed }),
    // a battle between people has no computer player
    think = f.format === 2 ? () => {} : makeEnemy(m, 1 - f.side, f.level),
    tape = watch(m, f);
  let why;
  // a battle that was won runs on in watch() for the end screen, so the number of steps in the file ends it here
  while (!(why = tape.step()) && m.tick < f.ticks) {
    think();
    seen?.(m);
    step(m);
    m.events.length = 0;
  }
  return { m, why: why || 'The saved battle ends here.' };
}

export async function test() {
  const er = [],
    ok = (c, what) => c || er.push('replay: ' + what),
    theirs = [], // the computer's orders, which are not in the file
    m = riverMatch({ seed: 'replay' }),
    tape = record(m, { seed: 'replay', side: 0, level: 'hard' }),
    // the person's orders: a second computer player stands in for one, and a few more that it never gives
    hand = makeEnemy(m, 0, 'normal'),
    think = makeEnemy(m, 1, 'hard'),
    mine = () => m.units.filter(u => u.side === 0 && alive(u) && u.type === 'squad' && !u.in).map(u => u.id);
  let early, then;
  while (m.tick < 8700 && !m.over) {
    hand();
    const extra = { 3000: 'patrol', 4000: 'hold', 4500: 'stop', 5000: 'circle' }[m.tick];
    if (extra)
      order(m, 0, { kind: extra, ids: mine(), a: [0, -700], b: [60, -640], x: 30, z: -650, r: 60 });
    ok(!tape.step(), 'a battle that is played stops by itself');
    think();
    theirs.push(JSON.stringify(m.inbox.filter(o => o.side === 1)));
    step(m);
    m.events.length = 0;
    if (m.tick === 1850) {
      then = state(m);
      early = await tape.save(); // saved from the pause menu, in the middle
    }
  }
  const text = await tape.save(),
    saved = JSON.parse(text);
  ok(saved.orders.length > 30, `only ${saved.orders.length} of the person's orders were saved`);
  ok(m.units.some(u => !alive(u)), 'nothing was destroyed, so the battle tests too little');

  const again = [],
    r = play(await load(new Blob([text])), w => again.push(JSON.stringify(w.inbox.filter(o => o.side === 1))));
  ok(/ends here/.test(r.why), `the saved battle stopped early: ${r.why}`);
  ok(state(r.m) === state(m), 'the saved battle did not play back the same');
  ok(again.join() === theirs.join(), 'the computer player did not give the same orders again');
  const half = play(await load(new Blob([early])));
  ok(/ends here/.test(half.why) && state(half.m) === then, 'a battle saved in the middle did not play back the same');

  // while it is watched, the person's orders do nothing
  const w = riverMatch({ seed: saved.seed });
  watch(w, saved);
  order(w, 0, { kind: 'train', from: 1, type: 'engineer' });
  ok(!w.inbox.length, 'an order was taken while a battle was being watched');

  // a file that would play back wrong stops and says so
  const lost = play({ ...saved, orders: saved.orders.filter(([, o]) => o.kind !== 'build') });
  ok(/out of step at \d+:\d\d/.test(lost.why) && lost.m.tick < saved.ticks, `a wrong replay ran on: ${lost.why}`);

  // and a file that can't be right is refused before anything is played
  const no = async (what, change, words) => {
      const file = typeof change === 'string' ? change : JSON.stringify({ ...saved, ...change });
      try {
        await load(new Blob([file]));
        ok(false, `${what} was accepted`);
      } catch (e) {
        ok(words.test(e.message), `${what}: "${e.message}"`);
      }
    },
    bad = /isn't a saved battle/;
  await no('another version of the game', { game: 'f00' }, /another version of the game/);
  await no('other numbers', { numbers: 'f00' }, /other numbers/);
  retune({ 'm1a2-abrams/health': 900 });
  await no('a test number from the tuning panel', text, /other numbers/);
  retune({});
  await no('words', 'hello', bad);
  await no('a picture', '\x89PNG\r\n', bad);
  await no('a huge file', ' '.repeat(9e6), /too big/);
  for (const [what, change] of [
    ['nothing', null],
    ['a third side', { side: 2 }],
    ['an unknown level', { level: 'constructor' }],
    ['a battle of a year', { ticks: 3e8 }],
    ['an order that is nothing', { orders: [null] }],
    ['ids that are not a list', { orders: [[1, { kind: 'move', ids: 'all' }]] }],
    ['a queue place that is a word', { orders: [[1, { kind: 'drop', from: 1, index: 'push' }]] }],
    ['orders out of turn', { orders: [[9, { kind: 'stop' }], [1, { kind: 'stop' }]] }],
    ['an object in an order', { orders: [[1, { kind: 'stop', x: { y: 1 } }]] }],
    ['a patrol route that is a number', { orders: [[1, { kind: 'patrol', ids: [1], route: 5 }]] }],
    ['a stop on a route that is not a place', { orders: [[1, { kind: 'patrol', ids: [1], route: [[1], [2]] }]] }],
    ['a share that only the rules give out', { orders: [[1, { kind: 'circle', ids: [1], among: [0, 0] }]] }],
    ['a pace that only the rules give out', { orders: [[1, { kind: 'move', ids: [1], next: true, pace: 9 }]] }],
  ])
    await no(what, change === null ? 'null' : change, bad);

  // no order may hold a huge number: the rules would work on it for ever
  const huge = o => ({ orders: [[1, o]] }),
    build = { kind: 'build', type: 'barracks', x: -540.7, z: 658.18, turn: 0, ids: [] };
  for (const [what, o] of [
    ['a huge turn', { ...build, turn: 1e300 }],
    ['a place far outside the world', { ...build, x: -100001 }],
    ['a huge number in a list', { kind: 'patrol', ids: [1], a: [1, 2e5], b: [1, 2] }],
    ['a huge number in a list of lists', { kind: 'stop', path: [[1, 1e9]] }],
    ['a huge id', { kind: 'stop', ids: [1e9] }],
    ['a huge building number', { kind: 'sell', from: 1e9 }],
    ['a target past every id', { kind: 'attack', ids: [1], target: 2000001 }],
    ['an id that is not whole', { kind: 'stop', ids: [1.5] }],
  ])
    await no(what, huge(o), bad);
  await no('an endless number', JSON.stringify({ ...saved, ...huge(build) }).replace('658.18', '1e999'), bad);
  for (const v of [NaN, Infinity, -Infinity])
    ok(!replay.isOrder({ kind: 'move', ids: [1], x: v, z: 0 }), `an order may hold ${v}`);
  ok(replay.isOrder({ ...build, x: -1e5, turn: 1e5 }), 'an order with large numbers that still end is refused');

  // whatever the game sends, the file takes back
  const all = riverMatch({ seed: 'all' }),
    kept = record(all, { seed: 'all', side: 0, level: 'hard' });
  for (const o of SENT) {
    order(all, 0, o);
    all.tick++;
  }
  await kept
    .save()
    .then(text => load(new Blob([text])))
    .catch(e => ok(false, `an order that the game sends: ${e.message}`));
  const kinds = named();
  ok(kinds.length > 20, `only ${kinds.length} kinds of order found in main.js`);
  for (const k of kinds) ok(SENT.some(o => o.kind === k), `main.js can send "${k}", and no test sends it`);

  // every file a battle is made of is in the version stamp
  const stamped = await parts(), // by address
    left = loaded().filter(u => !stamped.has(u));
  ok(!left.length, `not in the version stamp: ${left.map(u => u.split('/core/')[1])}`);

  // a file made by hand can't give so many orders in one step that the page stops
  const many = n => ({ orders: Array(n).fill([1, { kind: 'stop' }]) });
  await no('a flood of orders in one step', many(201), bad);
  await load(new Blob([JSON.stringify({ ...saved, ...many(200) })])).catch(e => ok(false, `200 orders: ${e.message}`));
  const flood = riverMatch({ seed: 'flood' }),
    full = record(flood, { seed: 'flood', side: 0, level: 'hard' });
  for (let i = 0; i < 201; i++) order(flood, 0, { kind: 'stop' });
  await full.save().then(
    () => ok(false, 'a file that would be refused was saved'),
    e => ok(/can't be saved/.test(e.message), e.message),
  );

  // a long starting number from the address
  const seed = 'long'.repeat(30),
    wordy = record(riverMatch({ seed }), { seed, side: 0, level: 'hard' });
  await load(new Blob([await wordy.save()])).catch(e => ok(false, `a long starting number: ${e.message}`));

  // numbers changed after a file was opened, as with "Watch again"
  retune({ 'm1a2-abrams/health': 900 });
  const why = watch(riverMatch({ seed: saved.seed }), saved).step();
  retune({});
  ok(/other numbers/.test(why), `watched with other numbers: "${why}"`);

  // the game's files can't be read once: the next try works, and the battle is not lost
  const disk = createRequire(import.meta.url)('node:fs/promises'),
    real = disk.readFile,
    fresh = await import('../core/game/replay.js?again');
  disk.readFile = () => Promise.reject(new TypeError('Failed to fetch'));
  syncBuiltinESMExports();
  const cut = fresh.record(riverMatch({ seed: 'cut' }), { seed: 'cut', side: 0, level: 'hard' });
  await cut.save().then(
    () => ok(false, 'saved without knowing the version'),
    e => ok(/try again/i.test(e.message), `"${e.message}" does not say what to do`),
  );
  disk.readFile = real;
  syncBuiltinESMExports();
  await cut.save().catch(e => ok(false, `the second try to save: ${e.message}`));

  // once someone has won, the battle runs on for the end screen, as it did when it was played
  const win = riverMatch({ seed: 'won' }),
    after = record(win, { seed: 'won', side: 0, level: 'hard' });
  win.over = { winner: 1, t: 0 };
  after.step();
  const seen = riverMatch({ seed: 'won' }),
    show = watch(seen, await load(new Blob([await after.save()])));
  seen.over = { winner: 1, t: 0 };
  ok(show.step() === '', 'a won battle stops dead when it is watched');

  // a Quick battle has numbers of its own: it is saved, opened from the menu and played back as one
  retune(undefined, true);
  const fast = riverMatch({ seed: 'quick' }),
    taken = record(fast, { seed: 'quick', side: 0, level: 'hard' }),
    foe = makeEnemy(fast, 1, 'hard');
  fast.night = true;
  for (let i = 0; i < 300; i++) {
    taken.step();
    foe();
    step(fast);
    fast.events.length = 0;
  }
  const text2 = await taken.save();
  retune(undefined, false);
  const opened = await load(new Blob([text2])).catch(e => ok(false, `a Quick battle: ${e.message}`));
  ok(!riverMatch({ seed: 'quick' }).quick, 'opening a Quick battle changes the numbers of the next one');
  if (opened) ok(state(play(opened).m) === state(fast), 'a Quick battle does not play back the same');
  if (opened) ok(opened.night === true, 'a saved night battle forgets that it was night');
  retune(undefined, false);

  await between(ok, no, bad);

  // a page asks the height of a place to show whether a building fits there. That must not change the battle
  const ground = riverMatch({ seed: 'ground' }),
    heights = () => [-700, -350, 5, 420, 777].map(x => ground.height(x, x / 3));
  ok(heights().join() === heights().join(), 'a place gives another height the second time it is asked');

  tape.spoil('Test tools were used');
  await tape.save().then(
    () => ok(false, 'a battle with test tools in it was saved'),
    e => ok(/Test tools/.test(e.message), e.message),
  );
  return er;
}

// a battle between people: the orders of both sides are saved, and no computer player plays it back. Two computer players
// stand in for the people. Their orders are in m.inbox before each step, as orders from the server are
async function between(ok, no, bad) {
  const m = riverMatch({ seed: 'two' }),
    send = () => {};
  m.tape = send;
  const tape = record(m, { seed: 'two', side: 1, both: true });
  ok(m.tape === send, 'keeping the orders of both sides takes over the way they are sent');
  delete m.tape;
  const hands = [makeEnemy(m, 0, 'hard'), makeEnemy(m, 1, 'hard')],
    refused = new Set(),
    turn = () => {
      // whatever a computer player or a test orders, the file and the server have to take as it is sent
      for (const o of m.inbox) {
        const sent = JSON.stringify(o);
        if (!replay.isOrder(JSON.parse(sent))) refused.add(sent.slice(0, 100));
      }
      tape.step();
      step(m);
      m.events.length = 0;
    };
  while (m.tick < 5000) {
    hands.forEach(think => think());
    turn();
  }
  // both sides give orders that wait, and sell a building. A sale takes a while
  const sold = [0, 1].map(side => {
    const own = m.units.filter(u => u.side === side && alive(u)),
      ids = own.filter(u => u.type === 'squad' && !u.in).map(u => u.id),
      h = own.find(u => spec(u).house && !u.field && !u.piece && !['centre', 'airfield'].includes(u.type) && done(u));
    ok(ids.length && h, `side ${side} has no squad or building to test with`);
    order(m, side, { kind: 'move', ids, x: 0, z: side ? 300 : -300 });
    order(m, side, { kind: 'move', ids, x: 80, z: side ? 250 : -250, queued: true });
    order(m, side, { kind: 'sell', from: h.id });
    return { h, ids };
  });
  turn();
  for (const { h, ids } of sold) {
    ok(h.selling > 0 && !h.sold, 'a sale of a finished building does not take a while');
    ok(
      ids.some(id => m.byId.get(id).todo.length),
      'no order waits for its turn',
    );
  }
  for (let i = 0; i < MONEY.selling * 10 + 2; i++) {
    hands.forEach(think => think());
    turn();
  }
  for (const { h } of sold) ok(h.sold, 'a building was not sold');
  // nobody orders anything until both can pay for a wall
  for (let i = 0; i < 1500 && m.sides.some(s => s.money < 1000); i++) turn();
  // orders on a wall: its number is far higher than a unit's
  const centre = side => m.units.find(u => u.side === side && u.type === 'centre'),
    engineers = side => m.units.filter(u => u.side === side && alive(u) && u.type === 'engineer').map(u => u.id);
  for (const side of [0, 1]) {
    const { x, z } = centre(side),
      out = z < 0 ? 60 : -60;
    for (const across of [-40, 20])
      order(m, side, {
        kind: 'wall',
        type: 'sandbags',
        a: [x + across, z + out],
        b: [x + across + 16, z + out],
        ids: [],
      });
  }
  turn();
  for (const side of [0, 1]) {
    const own = m.walls.filter(p => p.side === side && !p.gone),
      theirs = m.walls.find(p => p.side !== side && !p.gone);
    ok(own.length >= 2 && theirs, `side ${side} has no walls to test with`);
    order(m, side, { kind: 'work', ids: engineers(side), target: own[0].id });
    order(m, side, { kind: 'attack', ids: sold[side].ids, target: theirs.id });
    order(m, side, { kind: 'sell', from: own[1].id });
  }
  turn();
  ok(!refused.size, `orders that the file would refuse: ${[...refused].slice(0, 3).join(' ')}`);
  // then one of them gives up, and the battle runs on for a moment
  order(m, 0, { kind: 'resign' });
  turn();
  ok(m.over?.winner === 1 && m.over.left, 'the side that gave up has not lost');
  const then = state(m, [0, 1]),
    end = m.tick;
  // once somebody has won, giving up changes nothing
  order(m, 1, { kind: 'resign' });
  turn();
  ok(m.over?.winner === 1, 'a battle that was won can still be given up by the winner');
  const file = JSON.parse(await tape.save());
  ok(file.format === 2 && !('level' in file) && file.side === 1, 'a battle between people is not saved as one');
  for (const side of [0, 1]) ok(file.orders.filter(e => e[1] === side).length > 10, `no orders of side ${side} saved`);
  const r = play(await load(new Blob([JSON.stringify(file)])));
  ok(/ends here/.test(r.why), `a battle between people stopped early: ${r.why}`);
  ok(r.m.tick === end && state(r.m, [0, 1]) === then, 'a battle between people did not play back the same');

  const w = riverMatch({ seed: 'two' });
  watch(w, file);
  for (const side of [0, 1]) order(w, side, { kind: 'resign' });
  ok(!w.inbox.length, 'an order was taken while a battle between people was being watched');

  const first = file.orders[0];
  for (const [what, orders] of [
    ['no side', [[1, { kind: 'stop' }]]],
    ['a third side in an order', [[1, 2, { kind: 'stop' }]]],
    ['one thing too many', [[...first, 0]]],
  ])
    await no(what, { ...file, orders }, bad);
  await no('a side in the orders of a battle against the computer', { orders: [[1, 0, { kind: 'stop' }]] }, bad);
  await no('a level in a battle between people', { ...file, level: 'hard' }, bad);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const t = Date.now(),
    { m, why } = play(await load(new Blob([fs.readFileSync(process.argv[2])])));
  console.log(
    `${why} ${(m.t / 60).toFixed(1)} game minutes in ${((Date.now() - t) / 1000).toFixed(1)} s. ` +
      (m.over ? `Side ${m.over.winner} won.` : 'No winner yet.'),
  );
}
