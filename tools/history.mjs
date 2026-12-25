// Tests what the end screen shows: what is noted as a battle goes, the moment that decided it, and the two charts.
// npm run check runs it. Alone: node tools/history.mjs
import { riverMatch } from '../core/game/river.js';
import { step, spawn, alive, wreck } from '../core/game/match.js';
import { note, turning, EVERY } from '../core/game/history.js';
import { story } from '../core/game/endchart.js';
import { SPECS, DT, MONEY } from '../core/game/rules.js';
import { pathToFileURL } from 'node:url';

export function test() {
  const er = [],
    ok = (c, m) => c || er.push(m),
    // made-up histories: one row for each note, [seconds, USA army, Russian army]
    made = rows => rows.map(([t, a, b]) => ({ t, money: [t * 10, t * 8], army: [a, b] }));

  // the moment that decided it
  {
    const says = (rows, winner, want, side = 0, name) => {
      const got = turning(made(rows), winner, side);
      ok(got.words === want[0] && got.t === want[1], `${name}: "${got.words}" at ${got.t}, not "${want[0]}"`);
    };
    const clear = [
      [0, 0, 0],
      [60, 300, 0],
      [70, 600, 300],
      [600, 4000, 900],
      [900, 5000, 0],
    ];
    says(clear, 0, ['From 1:00 to the end, your army was worth more than the enemy’s.', 60], 0, 'a clear win');
    says(clear, 0, ['From 1:00 to the end, the enemy’s army was worth more than yours.', 60], 1, 'a clear loss');
    const late = [
      [0, 0, 0],
      [60, 300, 600],
      [600, 2000, 5000],
      [700, 3000, 2900],
      [760, 3000, 3000], // level counts as not ahead
      [770, 3000, 2000],
      [900, 4000, 500],
    ];
    says(late, 0, ['From 12:50 to the end, your army was worth more than the enemy’s.', 770], 0, 'a late turn');
    const raid = [
      [0, 0, 0],
      [60, 600, 300],
      [600, 900, 4000],
    ];
    says(raid, 0, ['No clear moment: you won without the bigger army.', null], 0, 'a win by a raid');
    says(raid, 0, ['No clear moment: the enemy won without the bigger army.', null], 1, 'a loss to a raid');
    says(late, null, ['No single moment decided it: nobody won.', null], 0, 'a draw');
    says(
      [
        [0, 0, 0],
        [5, 0, 0],
      ],
      0,
      ['No clear moment: neither side built an army.', null],
      0,
      'a very short battle',
    );
    says([], 1, ['No clear moment: neither side built an army.', null], 0, 'nothing noted');
    const alone = [
      [0, 0, 0],
      [60, 600, 0],
      [90, 900, 0],
    ];
    says(alone, 0, ['No turning point: the enemy never had an army.', null], 0, 'the enemy had no army');
    says(alone, 0, ['No turning point: you never had an army.', null], 1, 'you had no army');
    says(alone, 1, ['No clear moment: you won without the bigger army.', null], 1, 'won with no army');
  }

  // noting: at the first step, then every EVERY steps, the price of the units that can fight and nothing else
  const river = () => riverMatch({ seed: 'history' }),
    run = (m, n) => {
      for (let i = 0; i < n; i++) step(m);
    };
  {
    const m = river(),
      cost = (s, t) => SPECS[s][t].cost + (SPECS[s][t].oil || 0);
    run(m, 1);
    ok(m.history?.length === 1 && m.history[0].t === DT, 'nothing is noted at the first step');
    ok(m.history?.[0].money.join() === '0,0', `money at the start is ${m.history?.[0].money}, not 0`);
    ok(m.history?.[0].army.join() === '0,0', `army at the start is ${m.history?.[0].army}, not 0`);
    for (const type of ['tank', 'squad', 'engineer', 'truck', 'drone'])
      spawn(m, { side: 0, type, x: 0, z: -600, turn: 0 });
    spawn(m, { side: 1, type: 'heli', x: 0, z: 600, turn: 0 });
    m.sides[1].earned += 450;
    run(m, EVERY - 1);
    const last = m.history.at(-1);
    ok(m.history.length === 2 && Math.abs(last.t - EVERY * DT) < 1e-9, `the second note is at ${last.t} s`);
    ok(last.army[0] === cost(0, 'tank') + cost(0, 'squad'), `the USA army is noted as $${last.army[0]}`);
    ok(last.army[1] === cost(1, 'heli'), `the Russian army is noted as $${last.army[1]}`);
    ok(last.money[1] >= 450 && last.money[0] >= 0, `money brought in is noted as ${last.money}`);
    ok(MONEY.start > 0, 'no money at the start');

    // it only looks
    const state = () => JSON.stringify([m.units, m.sides, m.tick, m.t, m.over, m.events]),
      before = state();
    m.tick += EVERY - (m.tick % EVERY);
    note(m);
    m.tick = JSON.parse(before)[2];
    ok(m.history.length === 3 && state() === before, 'noting changes the battle');
  }
  // the same battle gives the same notes, and an hour of it stays small
  {
    const a = river(),
      b = river();
    run(a, 500);
    run(b, 500);
    ok(a.history.length === 6 && JSON.stringify(a.history) === JSON.stringify(b.history), 'two runs note differently');
    const m = { units: [], sides: [{ earned: 0 }, { earned: 0 }], over: null };
    for (let tick = 1; tick <= 3600 / DT; tick++) note(Object.assign(m, { tick, t: tick * DT }));
    ok(m.history.length <= 361, `${m.history.length} notes for an hour`);
    ok(JSON.stringify(m.history).length < 40000, `an hour of notes is ${JSON.stringify(m.history).length} letters`);
  }
  // a very short battle: the end is noted once, and nothing after it
  {
    const m = river();
    run(m, 30);
    for (const u of m.units) if (u.side === 0 && alive(u)) wreck(m, u, u.health);
    run(m, 1);
    ok(m.over?.winner === 1, 'the side with no buildings does not lose');
    run(m, 2 * EVERY);
    ok(m.history.length === 2 && m.history.at(-1).t === m.over?.t, `after the end: ${JSON.stringify(m.history)}`);
    const page = story(m, 0);
    ok(/No clear moment: neither side built an army\./.test(page), 'a very short battle: no sentence');
    ok(!/NaN|undefined|Infinity/.test(page), 'a very short battle: a chart has a broken number');
  }
  // the charts: both sides' lines, told apart by more than colour, named at the line, with units on the axes
  {
    const history = made([
        [0, 0, 0],
        [300, 900, 1200],
        [600, 2500, 800],
      ]),
      page = story({ history, over: { winner: 0, t: 600 } }, 0),
      charts = page.match(/<svg.*?<\/svg>/g) || [];
    ok(charts.length === 2, `${charts.length} charts, not 2`);
    for (const svg of charts) {
      ok((svg.match(/<polyline/g) || []).length === 2, 'a chart does not have a line for each side');
      ok((svg.match(/<polyline[^>]*stroke-dasharray/g) || []).length === 1, 'the two lines differ in colour only');
      ok(/>You</.test(svg) && />Enemy</.test(svg), 'a line has no name');
      ok(/>\$[\d,]+</.test(svg), 'no unit on the money axis');
      ok(/>minutes:seconds</.test(svg) && />10:00</.test(svg), 'no unit on the time axis');
    }
    ok(/Supplies brought in/.test(page) && /Army size/.test(page), 'a chart has no heading');
    ok(/From 10:00 to the end/.test(page), 'the deciding moment is not on the screen');
    ok(charts.every(svg => />10:00<\/text><polyline/.test(svg)), 'the deciding moment is not marked on a chart');
    // a replay can stop before anyone has won, and a battle can have nothing noted
    for (const m of [{ history }, { over: { winner: 0, t: 0 } }])
      ok(!/NaN|undefined|Infinity/.test(story(m, 1)), 'a broken number with no winner or no notes');
  }
  return er;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test();
  console.log(`${er.length ? 'FAIL' : 'ok  '} history`);
  er.forEach(e => console.log('     - ' + e));
  process.exit(er.length ? 1 : 0);
}
