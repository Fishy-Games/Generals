// Tests the research centre with the battle's own rules, without drawing. npm run check runs it. Alone: node tools/research.mjs
import {riverMatch} from '../core/game/river.js';
import {step, order, spawn, fire} from '../core/game/match.js';
import {spec, SPECS, UPGRADES} from '../core/game/rules.js';
import {at, lacks} from '../core/game/base.js';
import {LINES, LEVELS, ALL, FENCES, level, next, through} from '../core/game/research.js';
import {flight} from '../core/game/ballistics.js';
import {makeEnemy} from '../core/game/enemy.js';
import {stand} from '../core/game/walls.js';
import {pathToFileURL} from 'node:url';

export function test() {
  const er = [],
    ok = (c, m) => c || er.push('research: ' + m),
    near = (a, b) => Math.abs(a - b) < 1e-6,
    wait = (m, s) => {
      for (const t = m.t; m.t - t < s; ) step(m);
    },
    // what one hit of the first weapon takes off
    hit = (m, u, t) => {
      m.flying.length = 0;
      m.random = () => 0.5;
      u.ammo &&= u.ammo.map(() => 1e4);
      fire(m, u, t, 0, 1);
      return m.flying.at(-1)?.hurt;
    },
    fresh = (side = 0) => {
      const m = riverMatch({seed: 'research'}),
        c = m.units[side],
        put = (type, a, b) => {
          const [x, z] = at(c, a, b),
            h = spawn(m, {side, type, x, z, turn: c.turn});
          m.nav.block(x, z, ...spec(h).house, h.turn, h.id);
          return h;
        };
      m.sides[side].money = 1e5;
      put('power', 0, -60);
      return [m, put('lab', 0, 110), put];
    },
    buy = (m, lab, type) => order(m, lab.side, {kind: 'train', from: lab.id, type}),
    told = m => m.events.splice(0).filter(e => e.kind === 'no').map(e => e.why).join();

  // it comes after the war factory, and there is only one
  {
    const [m, lab] = fresh();
    ok(/already/.test(lacks(m, 0, 'lab')), 'a side can have two research centres');
    lab.health = 0;
    ok(/war factory/.test(lacks(m, 0, 'lab')), 'it can be built without a war factory');
  }
  // levels come in order, each is paid once and takes its time, and another line can wait behind it
  for (const side of [0, 1]) {
    const [m, lab] = fresh(side),
      S = m.sides[side],
      had = S.money,
      T = UPGRADES;
    buy(m, lab, 'vehicles2');
    step(m);
    ok(/before it/.test(told(m)) && S.money === had, 'level 2 can be bought before level 1');
    buy(m, lab, 'vehicles1');
    buy(m, lab, 'vehicles1');
    buy(m, lab, 'infantry1');
    step(m);
    ok(/being researched/.test(told(m)), 'one level can be bought twice');
    ok(S.money === had - T.vehicles1.cost - T.infantry1.cost, 'research costs the wrong amount');
    wait(m, T.vehicles1.time - 1);
    ok(level(m, side, 'vehicles') === 0 && lab.open > 0, 'research is ready too soon, or its doors stay shut');
    wait(m, 2);
    ok(level(m, side, 'vehicles') === 1 && next(m, side, 'vehicles') === 'vehicles2', 'research is not ready in time');
    ok(level(m, 1 - side, 'vehicles') === 0, 'the enemy gets the research too');
    wait(m, T.infantry1.time + 1);
    ok(level(m, side, 'infantry') === 1, 'the second line in the queue is not researched');
    order(m, side, {kind: 'drop', from: lab.id, index: 0});
    buy(m, lab, 'vehicles2');
    step(m);
    const paid = S.money;
    order(m, side, {kind: 'drop', from: lab.id, index: 0});
    step(m);
    ok(S.money === paid + T.vehicles2.cost, 'cancelled research is not paid back');
  }
  // without enough power it takes twice as long
  {
    const [m, lab, put] = fresh();
    for (let i = 0; i < 6; i++) put('factory', -110, -90 + i * 36);
    buy(m, lab, 'vehicles1');
    wait(m, UPGRADES.vehicles1.time + 2);
    ok(m.sides[0].low && !level(m, 0, 'vehicles'), 'research is as fast without power');
  }
  // the armour does what it says, for the right units and only for the side that bought it
  {
    const kinds = {vehicles: ['tank', 'carrier', 'air', 'truck', 'post'], infantry: ['squad', 'rocket', 'engineer'], aircraft: ['heli', 'jet', 'giant']},
      m = riverMatch({seed: 'research'});
    for (const [line, types] of Object.entries(kinds))
      for (const type of types)
        for (let n = 1; n <= LEVELS; n++) {
          const foe = spawn(m, {side: 1, type: 'tank', x: 0, z: 0, turn: 0}),
            mine = spawn(m, {side: 0, type, x: 60, z: 0, turn: 0}),
            before = through(m, mine);
          for (let i = 1; i <= n; i++) m.sides[0].has.add(line + i);
          ok(before === 1 && near(through(m, mine), 1 - UPGRADES[line + n].less), `${type}: level ${n} takes off the wrong share`);
          ok(through(m, foe) === 1 && through(m, m.units[0]) === 1, 'the enemy or a building is protected too');
          if (type !== 'tank') m.sides[0].has.clear();
          else {
            const less = hit(m, foe, mine);
            m.sides[0].has.clear();
            const full = hit(m, foe, mine);
            ok(full > 0 && near(less, full * (1 - UPGRADES[line + n].less)), `a hit on a tank does ${less} instead of ${full}, at level ${n}`);
            // and the same when the shot lands
            m.sides[0].has.clear();
            const land = () => {
              const was = (mine.health = 1e6);
              m.flying.length = 0;
              fire(m, foe, mine, 0, 0.1);
              for (let k = 0; k < 20; k++) flight(m);
              return was - mine.health;
            };
            const bare = land();
            for (let k = 1; k <= n; k++) m.sides[0].has.add(line + k);
            const kept = land();
            ok(bare > 0 && near(kept, bare * (1 - UPGRADES[line + n].less)), `a shell takes ${kept} instead of ${bare}, at level ${n}`);
            m.sides[0].has.clear();
            mine.health = foe.health = 0; // out of the way of the next shell
          }
        }
  }
  // the computer player buys armour for what it has most of
  for (const how of ['easy', 'normal', 'hard']) {
    const [m, lab] = fresh(1);
    m.sides[1].money = 2e4;
    for (let i = 0; i < 20; i++) spawn(m, {side: 1, type: 'tank', x: lab.x + 60 + (i % 5) * 12, z: lab.z + 60 + Math.floor(i / 5) * 12, turn: 0});
    const think = makeEnemy(m, 1, how);
    for (let i = 0; i < 400 && !lab.queue.length; i++) {
      think();
      step(m);
    }
    ok(lab.queue[0] === 'vehicles1', `the computer on ${how} researches ${lab.queue[0] || 'nothing'}`);
  }
  // every level is better than the one before
  for (const l in LINES)
    for (let n = 1; n <= LEVELS; n++) {
      ok(UPGRADES[l + n], `${l}${n} has no price`);
      ok(UPGRADES[l + n].less > (UPGRADES[l + (n - 1)]?.less || 0), `${l}${n} is no better than the level before`);
    }
  for (const s of [0, 1]) ok(ALL.every(id => SPECS[s].lab.makes.includes(id)), 'the research centre does not offer everything');
  // fences: each level can be bought, counts at once for walls that stand already, and only for your own
  {
    const [m, lab] = fresh(),
      foe = spawn(m, {side: 1, type: 'tank', x: 0, z: 0, turn: 0}),
      ours = ['wall', 'gate', 'sandbags', 'traps'].map((type, i) => stand(m, 0, type, 40, i * 30)),
      theirs = stand(m, 1, 'wall', -40, 0),
      bare = ours.map(p => hit(m, foe, p));
    ok(bare.every(d => d > 0), 'a tank does nothing to a wall');
    for (let n = 1; n <= LEVELS; n++) {
      buy(m, lab, 'fences' + n);
      wait(m, UPGRADES['fences' + n].time + 1);
      ok(level(m, 0, 'fences') === n, `fence level ${n} can't be bought: ${told(m)}`);
      ours.forEach((p, i) =>
        ok(near(hit(m, foe, p), bare[i] * (1 - UPGRADES['fences' + n].less)), `${p.type}: a hit is not weaker at fence level ${n}`),
      );
      ok(through(m, theirs) === 1 && through(m, lab) === 1, 'the enemy wall or a building is stronger too');
    }
    ok(FENCES.length === LEVELS + 1, 'a fence level has no wall of its own');
  }
  return er;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test();
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
