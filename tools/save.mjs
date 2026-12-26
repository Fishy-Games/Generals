// A battle that is kept, opened again and played on ends up exactly as one that was never interrupted: core/game/save.js.
// Run: npm run check -- save
// A few minutes of one Quick battle, where the money for a fight comes early. The computer player is awake all the time
import { riverMatch } from '../core/game/river.js';
import { makeEnemy } from '../core/game/enemy.js';
import { step, order } from '../core/game/match.js';
import { retune } from '../core/game/rules.js';
import { record } from '../core/game/replay.js';
import { store, peek, forget, resume, PLACE } from '../core/game/save.js';
import { state } from './replay.mjs';

const END = 1900; // steps: a little over 3 minutes
const box = (room = 5e6) => {
  const kept = new Map();
  return {
    getItem: k => kept.get(k) ?? null,
    setItem(k, v) {
      if (v.length > room) throw new DOMException('full', 'QuotaExceededError');
      kept.set(k, v);
    },
    removeItem: k => kept.delete(k),
  };
};

export async function test() {
  const er = [],
    ok = (c, what) => c || er.push('save: ' + what),
    seed = 'kept',
    level = 'hard',
    view = { eye: { x: 1, z: 2, yaw: 0.5, pit: 0, zoom: 0.4 }, groups: [null, [3, 4]] };
  // the battle that is never interrupted. A second computer player stands in for the person
  const start = side => {
    retune(undefined, true);
    const match = riverMatch({ seed });
    match.seed = seed;
    return { match, think: makeEnemy(match, 1 - side, level), tape: record(match, { seed, side, level }) };
  };
  // one step as main.js does it: the person's orders first. seen() is called when they were given, but not carried out
  const theirs = m => JSON.stringify(m.inbox.filter(o => !m.sides[o.side].person)),
    one = async ({ match, think, tape }, give, seen) => {
      give(match.tick);
      await seen?.();
      if (tape.step()) throw new Error('a battle that is played stopped');
      think();
      const orders = theirs(match);
      step(match);
      for (const e of match.events.splice(0)) if (e.kind === 'taken') match.sites[e.site].lastSide = e.side;
      return orders;
    };
  for (const side of [0, 1]) {
    // moments: the start, on a mark (every 100 steps), between two, and as an order was given but not carried out yet
    const whole = start(side),
      m0 = whole.match,
      hand = makeEnemy(m0, side, level),
      moments = side ? [0, 637] : [1000, 1501],
      kept = [],
      said = [],
      keep = async () => {
        const storage = box(),
          no = await store(storage, { ...whole, view });
        ok(!no, `side ${side}, step ${m0.tick}: ${no}`);
        kept.push({ at: m0.tick, waits: m0.inbox.length, storage, was: state(m0, [side]) });
      };
    while (m0.tick < END) {
      if (moments.includes(m0.tick)) await keep();
      if (m0.tick === 1713)
        order(m0, side, {
          kind: 'move',
          ids: m0.units.filter(u => u.side === side && u.type !== 'truck').map(u => u.id),
          x: 40,
          z: side ? 500 : -500,
        });
      said.push(await one(whole, hand, () => m0.tick === 1713 && keep()));
    }
    const then = state(m0, [side]),
      text = await whole.tape.save(),
      mine = JSON.parse(text).orders,
      chance = m0.random();
    ok(mine.length > 12, `only ${mine.length} orders of the person`);
    ok(m0.units.length > 20, `only ${m0.units.length} units: the battle tests too little`);
    ok(kept.length === 3 && kept[2].waits, 'no battle was kept with an order that waits');
    for (const { at, waits, storage, was } of kept) {
      const what = `side ${side}, kept at step ${at}`;
      // the page is closed, and another one opened with a normal battle's numbers
      retune(undefined, false);
      const found = peek(storage);
      ok(found?.file.ticks === at && found.file.side === side && found.at > 0, `${what}: the menu can't tell what it is`);
      ok(JSON.stringify(found.view) === JSON.stringify(view), `${what}: the camera and the groups are lost`);
      const back = await resume(found.battle),
        m = back.match;
      ok(m.tick === at && m.inbox.length === waits, `${what}: step ${m.tick}, ${m.inbox.length} orders wait`);
      ok(state(m, [side]) === was, `${what}: it opened as another battle`);
      ok(m.seed === seed && m.quick, `${what}: the starting number is gone, or that it is a Quick battle`);
      const give = tick => {
          for (const [t, o] of mine) if (t === tick && (t > at || !waits)) order(m, side, o);
        },
        after = [];
      while (m.tick < END) after.push(await one(back, give));
      ok(after.join() === said.slice(at).join(), `${what}: the computer player went on with other orders`);
      ok(state(m, [side]) === then, `${what}: it ended as another battle`);
      ok(m.random() === chance, `${what}: chance went on differently`);
      // so it can be kept again, and saved as a file to watch
      ok((await back.tape.save()) === text, `${what}: its own file is not the whole battle`);
      const houses = new Set(m.units.filter(u => u.queue && u.type !== 'centre' && u.born * 10 < at).map(u => u.id));
      for (const u of back.placed) houses.delete(u.id);
      ok(!houses.size, `${what}: ${houses.size} buildings would stand in tall grass`);
    }
  }

  // what may not be opened is refused with words, and stays as it is
  const quiet = start(0),
    { match, tape } = quiet,
    storage = box();
  while (match.tick < 700) await one(quiet, () => {});
  await store(storage, { match, tape, view });
  const text = peek(storage).battle,
    no = async (what, words, change = {}) => {
      try {
        await resume(JSON.stringify({ ...JSON.parse(text), ...change }));
        ok(false, `${what} was opened`);
      } catch (e) {
        ok(e.name === 'Error' && words.test(e.message), `${what}: "${e.message}"`);
      }
    };
  await no('a battle of another version', /another version of the game/, { game: 'f00' });
  retune({ 'm1a2-abrams/health': 900 });
  await no('a battle with other numbers', /other numbers/);
  retune({});
  await no('a battle that comes out differently', /come out the same/, { end: 'f00' });
  await no('a mark that is wrong', /come out the same/, { marks: ['f00'] });
  ok((await resume(text, () => false)) === null, 'it cannot be stopped');
  for (const bad of ['', 'x', '{}', '{"at":1,"battle":"{}"}', '{"at":1,"battle":"null"}'])
    ok(peek({ getItem: () => bad }) === null, `"${bad}" is taken for a battle`);
  ok(
    peek({
      getItem() {
        throw new Error('not allowed');
      },
    }) === null,
    'a browser that keeps nothing stops the menu',
  );

  // one battle doesn't push out or forget another by accident
  const other = riverMatch({ seed: 'other' }),
    tape2 = record(other, { seed: 'other', side: 0, level });
  other.seed = 'other';
  ok(/still kept/.test(await store(storage, { match: other, tape: tape2, view })), 'a new battle pushes out the old one');
  forget(storage, 'other');
  ok(peek(storage)?.file.seed === seed, 'the end of one battle forgets another');
  other.t = 61;
  ok(!(await store(storage, { match: other, tape: tape2, view })), 'a battle of a minute is not kept');
  ok(peek(storage)?.file.seed === 'other', 'a battle of a minute does not take the place of the old one');
  forget(storage, 'other');
  ok(storage.getItem(PLACE) === null, 'a battle that is over is still there');
  // over, or a newer save on its way, by the time it could be written
  match.over = { winner: 0, t: match.t };
  await store(storage, { match, tape, view });
  match.over = null;
  await store(storage, { match, tape, view }, () => true);
  ok(!peek(storage), 'a battle that is over was kept');
  ok(/no room/.test(await store(box(100), { match, tape, view })), 'nobody is told that there is no room');
  tape.spoil('Test tools were used');
  ok(/Test tools/.test(await store(storage, { match, tape, view })), 'a battle with test tools in it was kept');
  retune(undefined, false);
  return er;
}
