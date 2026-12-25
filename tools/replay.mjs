// Plays a saved battle without drawing it, and tests that it comes out the same.
//   node tools/replay.mjs <a saved battle>
// A battle saved in a browser can go out of step here: a browser and Node can round sin, atan2 and others differently.
import fs from 'fs';
import { pathToFileURL } from 'node:url';
import { riverMatch } from '../core/game/river.js';
import { makeEnemy } from '../core/game/enemy.js';
import { step, order, alive } from '../core/game/match.js';
import { retune } from '../core/game/rules.js';
import { record, watch, load } from '../core/game/replay.js';

// the whole battle as words: two battles with the same words are the same battle. Left out: the notes that the computer
// player writes on its own units. The one that stands in for a person here leaves them too, and a person doesn't
const state = m =>
  JSON.stringify([m.t, m.units, m.sides, m.sites, m.flying, m.over], function (k, v) {
    if (this.side === 0 && (k === 'goTo' || k === 'taxi')) return undefined;
    return v instanceof Set ? [...v] : v;
  });
// plays a loaded file to its end. seen(m) is called before each step
export function play(f, seen) {
  const m = riverMatch({ seed: f.seed }),
    think = makeEnemy(m, 1 - f.side, f.level),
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
  while (m.tick < 7200 && !m.over) {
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
  ])
    await no(what, change === null ? 'null' : change, bad);

  // once someone has won, the battle runs on for the end screen, as it did when it was played
  const win = riverMatch({ seed: 'won' }),
    after = record(win, { seed: 'won', side: 0, level: 'hard' });
  win.over = { winner: 1, t: 0 };
  after.step();
  const seen = riverMatch({ seed: 'won' }),
    show = watch(seen, await load(new Blob([await after.save()])));
  seen.over = { winner: 1, t: 0 };
  ok(show.step() === '', 'a won battle stops dead when it is watched');

  tape.spoil('Test tools were used');
  await tape.save().then(
    () => ok(false, 'a battle with test tools in it was saved'),
    e => ok(/Test tools/.test(e.message), e.message),
  );
  return er;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const t = Date.now(),
    { m, why } = play(await load(new Blob([fs.readFileSync(process.argv[2])])));
  console.log(
    `${why} ${(m.t / 60).toFixed(1)} game minutes in ${((Date.now() - t) / 1000).toFixed(1)} s. ` +
      (m.over ? `Side ${m.over.winner} won.` : 'No winner yet.'),
  );
}
