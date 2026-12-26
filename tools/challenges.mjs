// The challenges of the menu (#93). Each situation is set up directly: no whole battle is played here
import { readFileSync } from 'node:fs';
import { riverMatch, forces } from '../core/game/river.js';
import { step, order, alive } from '../core/game/match.js';
import { makeEnemy } from '../core/game/enemy.js';
import { lacks } from '../core/game/base.js';
import { retune, spec, LEVELS, MOST } from '../core/game/rules.js';
import { CHALLENGES, GROUPS, LAST, take, progress } from '../core/game/challenges.js';
import { record, load } from '../core/game/replay.js';
import { resume } from '../core/game/save.js';
import { play } from './replay.mjs';

const start = (id, side = 0, more = {}) => {
    const m = riverMatch({ seed: 'c', army: forces(more) });
    take(m, id, side);
    return m;
  },
  run = (m, n) => {
    for (let i = 0; i < n; i++) step(m);
  },
  raze = (m, side) => {
    for (const u of m.units) if (u.side === side && spec(u).house) u.health = 0;
  };

export async function test() {
  const er = [],
    ok = (c, m) => c || er.push(m);
  retune({}, false);
  ok(Object.values(CHALLENGES).filter(c => !c.lesson).length === 3, 'there are not three challenges');
  ok(Object.values(CHALLENGES).filter(c => c.lesson).length === 1, 'there is not one lesson');
  for (const c of Object.values(CHALLENGES)) ok(LEVELS[c.level], `${c.name}: no such strength`);
  ok(
    !/Math\.random|from '\.\.\/.*three|from 'three/.test(readFileSync('core/game/challenges.js', 'utf8')),
    'the rules use chance or three.js',
  );

  for (const side of [0, 1])
    for (const id in CHALLENGES) {
      const who = `${id}, played by ${side ? 'Russia' : 'the USA'}`,
        m = start(id, side);
      run(m, 3);
      ok(!m.over && progress(m), `${who}: over at once, or shows no goal`);
      raze(m, side);
      run(m, 1);
      ok(m.over?.winner === 1 - side && m.over.why, `${who}: not lost without buildings`);
      const w = start(id, side);
      raze(w, 1 - side);
      run(w, 1);
      if (id === 'wells') ok(!w.over, `${who}: over before every well is taken`);
      else ok(w.over?.winner === side && w.over.why, `${who}: not won when the enemy has no buildings`);
      const both = start(id, side);
      raze(both, 0);
      raze(both, 1);
      run(both, 1);
      ok(both.over?.winner === 1 - side, `${who}: met although your last building fell too`);
    }

  // hold out: to the second. A battle without a challenge goes on
  {
    const m = start('hold'),
      n = riverMatch({ seed: 'c' });
    ok(progress(m) === 'Hold out: 10:00 left', `at the start it says ${progress(m)}`);
    m.tick = n.tick = LAST * 10 - 2;
    run(m, 1);
    run(n, 10);
    ok(!m.over && progress(m) === 'Hold out: 0:01 left', `just before the end it says ${progress(m)}`);
    run(m, 1);
    ok(m.over?.winner === 0 && m.over.t === LAST, 'ten minutes held out do not win');
    ok(!n.over, 'a normal battle ends after ten minutes');
  }

  // every well, and an enemy who takes one back
  {
    const m = start('wells'),
      wells = m.sites.filter(s => s.kind === 'well');
    for (const s of wells) s.side = 0;
    wells[3].side = 1;
    run(m, 1);
    ok(!m.over && progress(m) === `Oil wells: ${wells.length - 1} of ${wells.length}`, `wells: ${progress(m)}`);
    wells[3].side = 0;
    run(m, 1);
    ok(m.over?.winner === 0, 'every well held does not win');
  }

  // no tanks for the player. The enemy has them, and so has everybody in a normal battle
  {
    const at = { factory: [[60, -800]] },
      m = start('tanks', 0, at),
      why = (m, side, t) => {
        m.sides[side].money = m.sides[side].oil = 1e5;
        return lacks(m, side, t);
      },
      hut = m.units.find(u => u.side === 0 && u.type === 'factory');
    hut.built = 1;
    ok(/challenge/.test(why(m, 0, 'tank')) && !why(m, 0, 'carrier'), 'tanks can be made, or carriers can not');
    ok(!/challenge/.test(why(m, 1, 'tank')), 'the enemy can not make tanks');
    order(m, 0, { kind: 'train', from: hut.id, type: 'tank' });
    run(m, 1);
    ok(!hut.queue.length, 'an order for a tank is taken');
    ok(!/challenge/.test(why(start('hold', 0, at), 0, 'tank')), 'tanks are banned in another challenge');
    m.units.find(u => u.side === 1 && u.type === 'factory').health = 0;
    ok(progress(m).endsWith(': 1'), `one building destroyed: ${progress(m)}`);
  }

  // the attack groups: the right number at the right time, not under the computer player, and they get there and shoot
  {
    for (const side of [0, 1]) {
      const m = start('hold', side),
        think = makeEnemy(m, 1 - side, 'normal'),
        home = m.units.find(u => u.side === side && u.type === 'centre'),
        [when, what] = GROUPS[3],
        size = Object.values(what).reduce((a, b) => a + b, 0);
      m.tick = when * 10 - 1;
      run(m, 1);
      const us = m.units.filter(u => m.challenge.raid.has(u.id));
      ok(us.length === size && us.every(u => u.side === 1 - side), `${us.length} came, not ${size}`);
      ok(us.every(u => u.order.kind !== "idle"), "a group stands still");
      home.health = 1e6;
      const full = home.health;
      while (home.health === full && m.t < when + 240) {
        think();
        step(m);
      }
      ok(home.health < full, `after ${Math.round(m.t - when)} s nobody has fired at the base of side ${side}`);
      if (process.env.SAY) console.log(`side ${side}: the first shot at the base after ${Math.round(m.t - when)} s`);
    }
    const m = start('hold');
    let n = 0;
    for (const [when] of GROUPS) {
      m.tick = when * 10 - 1;
      run(m, 1);
      ok(m.challenge.raid.size > n, `nobody came at ${when} s`);
      n = m.challenge.raid.size;
    }
    ok(n === GROUPS.reduce((a, [, w]) => a + (w.tank || 0) + (w.carrier || 0), 0), `${n} came in all`);
    // never more than 100 units
    const full = start('hold', 0, { squad: Array.from({ length: MOST }, (_, i) => [(i % 20) * 9 - 90, -640 + 9 * ((i / 20) | 0)]) });
    full.tick = GROUPS[0][0] * 10 - 1;
    run(full, 1);
    ok(!full.challenge.raid.size, 'more than 100 units on one side');
    // one without ammunition goes back to the computer player
    const u = m.units.find(u => m.challenge.raid.has(u.id));
    u.left = u.left.map(() => 0);
    u.order = { kind: 'idle' };
    u.target = 0;
    m.tick = 5019;
    run(m, 1);
    ok(alive(u) && !m.challenge.raid.has(u.id), 'an empty tank is still sent to attack');
  }

  // saved and played back: the same battle, and a wrong name is refused
  {
    const m = start('hold', 1),
      tape = record(m, { seed: 'c', side: 1, level: 'normal' }),
      think = makeEnemy(m, 0, 'normal');
    // the match that play() makes has the usual army, and so has this one
    order(m, 1, { kind: 'train', from: m.units.find(u => u.side === 1 && u.type === 'centre').id, type: 'engineer' });
    while (m.t < 160) {
      tape.step();
      think();
      step(m);
    }
    const file = await load(new Blob([await tape.save()])),
      back = play(file);
    ok(file.challenge === 'hold' && back.m.challenge?.side === 1, 'the file does not say which challenge it was');
    ok(back.why === 'The saved battle ends here.' && back.m.tick === m.tick, `played back: ${back.why}`);
    ok(back.m.challenge.raid.size === 3 && m.challenge.raid.size === 3, 'other attack groups when played back');
    for (const challenge of ['none', '__proto__', ['hold'], 1, null])
      ok(
        typeof (await load(new Blob([JSON.stringify({ ...file, challenge })])).catch(e => e.message)) === 'string',
        `a file with the challenge ${JSON.stringify(challenge)} is opened`,
      );
    ok(!tape.spoilt, 'an untouched battle is spoilt');
    const on = await resume(await tape.save());
    ok(on.match.challenge?.id === 'hold' && on.match.challenge.raid.size === 3, 'a kept challenge goes on as a normal battle');
    ok(JSON.parse(await on.tape.save()).challenge === 'hold', 'a kept challenge that goes on is saved without its goal');
    tape.spoil('Test tools were used');
    ok(tape.spoilt, 'a battle with test tools counts');
  }
  return er;
}
