// Tests crews that get out of a lost vehicle or aircraft: who gets out and how often, taking over another one, the
// limit of 100 units, carriers, the computer player, and that it is the same every time.
// npm run check runs it. Alone: node tools/crews.mjs
import { riverMatch } from '../core/game/river.js';
import { step, order, spawn, wreck, alive } from '../core/game/match.js';
import { spec, SPECS, CREW, MOST, TYPES } from '../core/game/rules.js';
import { count, at } from '../core/game/base.js';
import { berth } from '../core/game/planes.js';
import { rankName } from '../core/game/veterans.js';
import { chance, errands } from '../core/game/crews.js';
import { isOrder, mark } from '../core/game/replay.js';
import { pathToFileURL } from 'node:url';

export function test(say = () => {}) {
  const er = [],
    ok = (c, m) => c || er.push(m),
    vet = rank => ({ xp: 20, rank });
  // the real map, so he has real ground to walk on. luck: what the next throw of the dice gives
  const fresh = (luck = 0) => {
      const m = riverMatch({ seed: 'crews' }),
        home = m.units.find(u => u.side === 0 && u.type === 'centre');
      m.over = {};
      if (luck !== null) m.random = () => luck;
      return [m, home];
    },
    add = (m, side, type, x, z, rank) => {
      const u = spawn(m, { side, type, x, z, turn: 0 });
      if (TYPES[type].move && TYPES[type].move !== 'air') [u.x, u.z] = m.nav.near(TYPES[type].move, x, z);
      if (rank) u.vet = vet(rank);
      u.health = spec(u).health;
      return u;
    },
    lose = (m, u) => {
      const n = m.units.length;
      wreck(m, u, u.health * 2);
      return m.units[n];
    },
    run = (m, seconds, until = () => false) => {
      for (const end = m.t + seconds; m.t < end && !until(); ) step(m);
      return until();
    },
    told = m => m.events.filter(e => e.kind === 'no').map(e => e.why).join();

  // who gets out: a man of the right sort, with the rank, from a vehicle or an aircraft whose crew has one
  for (const [side, type, who] of [
    [0, 'tank', 'crewman'],
    [1, 'carrier', 'crewman'],
    [0, 'heli', 'pilot'],
    [1, 'jet', 'pilot'],
  ]) {
    const [m, home] = fresh(),
      z = home.z * 0.7 * (side ? -1 : 1),
      u = add(m, side, type, home.x + 60, z, 3),
      man = lose(m, u);
    ok(man?.type === who && man.side === side && man.vet.rank === 3, `out of a ranked ${type} comes ${man?.type}`);
    if (!man) continue;
    ok(man.vet !== u.vet && rankName(man) === rankName(u), `he is a ${rankName(man)}, but was a ${rankName(u)}`);
    ok(spec(man).men === 1 && spec(man).weapons[0].name === 'Pistol', 'he is not one man with a pistol');
    ok(m.nav.free('soldier', man.x, man.z), `the ${who} stands where nobody can`);
    ok(m.events.some(e => e.kind === 'escaped' && e.id === man.id && e.from === u.id), 'nobody is told about him');
    const n = m.units.length;
    lose(m, man);
    ok(m.units.length === n, 'a man gets out of a man');
  }
  for (const type of ['tank', 'heli']) ok(!lose(...(([m, h]) => [m, add(m, 0, type, h.x + 60, h.z * 0.7)])(fresh())), `a crew without a rank gets out of a ${type}`);
  for (const type of ['squad', 'sam']) ok(!lose(...(([m, h]) => [m, add(m, 0, type, h.x + 60, h.z * 0.7, 6)])(fresh())), `a man gets out of a ${type}`);

  // how often: half of them at the first rank, and 5% more with each one after. The match's own dice decide
  ok([0, 1, 2, 6].map(n => chance(n).toFixed(2)).join() === '0.00,0.50,0.55,0.75', `the chances: ${[0, 1, 2, 6].map(chance)}`);
  for (const [luck, out] of [[0.56, false], [0.54, true]]) {
    const [m, home] = fresh(luck);
    ok(!!lose(m, add(m, 0, 'tank', home.x + 60, home.z * 0.7, 2)) === out, `a corporal's luck of ${luck} is wrong`);
  }
  {
    const once = () => {
      const [m, home] = fresh(null);
      for (let i = 0; i < 40; i++) lose(m, add(m, 0, 'tank', home.x + 60, home.z * 0.7, 1));
      for (const u of m.units) if (u.type === 'crewman') order(m, 0, { kind: 'move', ids: [u.id], x: 0, z: -600 });
      run(m, 2);
      return [m.units.filter(u => u.type === 'crewman').length, mark(m)];
    };
    const [a, b] = [once(), once()];
    ok(a.join() === b.join(), 'the same battle comes out differently the second time');
    ok(a[0] > 10 && a[0] < 30, `${a[0]} of 40 men got out`);
    say(`${a[0]} of 40 crews of the first rank got out`);
  }

  // the job itself: he walks to a new tank, gets in, and it has his rank. He takes no place of his own any more
  {
    const [m, home] = fresh(),
      man = lose(m, add(m, 0, 'tank', home.x + 60, home.z * 0.7, 4)),
      [x, z] = at(home, 60, 0),
      v = add(m, 0, 'tank', x, z),
      n = count(m, 0),
      o = { kind: 'crew', ids: [man.id], target: v.id };
    v.health *= 0.5;
    const lost = m.lost[0];
    ok(isOrder(o), 'a saved battle would refuse the order');
    order(m, 0, o);
    ok(run(m, 200, () => !alive(man)), `he does not get to the new tank: ${JSON.stringify(man.order)} ${told(m)}`);
    ok(v.vet?.rank === 4 && rankName(v) === 'Staff Sergeant', `the new tank is rank ${v.vet?.rank}`);
    ok(Math.abs(v.health / spec(v).health - 0.5) < 1e-9, 'the damaged tank is repaired, or damaged more');
    ok(count(m, 0) === n - 1 && m.lost[0] === lost, 'he still counts as a unit, or as a loss');
    ok(m.events.some(e => e.kind === 'crewed' && e.id === v.id && e.from === man.id), 'nobody is told that he is in');
    run(m, 1);
    say(`he was in after ${Math.round(m.t)} s`);
  }
  // the higher rank counts, whoever has it. An order that waits works too
  for (const [his, its, then] of [[2, 5, 5], [5, 2, 5]]) {
    const [m, home] = fresh(),
      [x, z] = at(home, 60, 0),
      v = add(m, 0, 'carrier', x, z, its),
      man = add(m, 0, 'crewman', x + 25, z, his);
    order(m, 0, { kind: 'move', ids: [man.id], x: x + 30, z });
    order(m, 0, { kind: 'crew', ids: [man.id], target: v.id, queued: true });
    ok(run(m, 60, () => !alive(man)) && v.vet.rank === then, `rank ${his} into rank ${its} gives ${v.vet.rank}`);
  }
  // not into the wrong sort, an enemy's or a building, and not while it drives
  {
    const [m, home] = fresh(),
      [x, z] = at(home, 60, 0),
      man = add(m, 0, 'crewman', x + 6, z, 2),
      pilot = add(m, 0, 'pilot', x, z + 8, 2),
      foe = add(m, 1, 'tank', x, z),
      own = add(m, 0, 'tank', x + 14, z),
      heli = add(m, 0, 'heli', x, z);
    foe.left.fill(0);
    for (const [u, v] of [[man, foe], [man, heli], [pilot, own], [man, home], [pilot, pilot], [man, { id: 9999 }]]) {
      order(m, 0, { kind: 'crew', ids: [u.id], target: v.id });
      step(m);
      ok(alive(u) && u.order.kind === 'idle', `a ${u.type} takes a ${v.type}`);
    }
    order(m, 1, { kind: 'crew', ids: [man.id], target: foe.id });
    step(m);
    ok(alive(man) && man.order.kind === 'idle', 'the enemy can give him orders');
    m.events.length = 0;
    order(m, 0, { kind: 'crew', ids: [pilot.id], target: heli.id });
    step(m);
    ok(/heliport/.test(told(m)), 'a pilot without a heliport is not told what is missing');
  }

  // a helicopter comes down on the heliport for its new pilot, and a plane changes pilots in its hangar
  {
    const [m, home] = fresh(),
      port = add(m, 0, 'heliport', home.x + 130, home.z),
      heli = add(m, 0, 'heli', home.x + 90, home.z + 200),
      pilot = add(m, 0, 'pilot', port.x, port.z + 45, 5);
    order(m, 0, { kind: 'crew', ids: [pilot.id], target: heli.id });
    ok(run(m, 120, () => !alive(pilot)), `the pilot does not get his helicopter: ${JSON.stringify(heli.order)}`);
    ok(heli.vet?.rank === 5 && heli.alt < 0.1, `the helicopter has rank ${heli.vet?.rank}, at ${heli.alt} m`);
    ok(run(m, 20, () => heli.alt > 10), 'a full helicopter stays on the pad after it changed pilots');
    // sent off again before it is down: he gives up
    const next = add(m, 0, 'pilot', port.x, port.z + 45, 6);
    order(m, 0, { kind: 'crew', ids: [next.id], target: heli.id });
    run(m, 30, () => heli.order.kind === 'rearm');
    order(m, 0, { kind: 'move', ids: [heli.id], x: 0, z: -400 });
    ok(run(m, 60, () => next.order.kind === 'idle') && alive(next), 'he calls back a helicopter that was sent off');
  }
  {
    const [m, home] = fresh(),
      field = add(m, 0, 'airfield', home.x + 200, home.z + 100),
      jets = [1, 2].map(slot => {
        const u = add(m, 0, 'jet', field.x, field.z, slot === 1 ? 3 : 0);
        field.size = 1;
        berth(m, u, field, slot);
        return u;
      }),
      pilot = add(m, 0, 'pilot', field.x - 95, field.z, 2);
    order(m, 0, { kind: 'crew', ids: [pilot.id], target: field.id });
    ok(run(m, 120, () => !alive(pilot)), `the pilot does not get his plane: ${JSON.stringify(pilot.order)} ${told(m)}`);
    ok(jets[0].vet.rank === 3 && jets[1].vet?.rank === 2, 'a click on the airfield gives him the wrong plane');
  }

  // the limit: he has the place of what he lost, and never makes it more than 100
  {
    const [m, home] = fresh();
    while (count(m, 0) < MOST) add(m, 0, 'tank', home.x + 60, home.z * 0.7, 1);
    ok(lose(m, m.units.at(-1)) && count(m, 0) === MOST, `with ${MOST} units one is lost, and there are ${count(m, 0)}`);
    add(m, 0, 'tank', home.x + 60, home.z * 0.7, 1);
    add(m, 0, 'tank', home.x + 60, home.z * 0.7, 1);
    ok(!lose(m, m.units.at(-1)), 'a man gets out where there is no room for one more unit');
  }

  // a carrier takes him along with a squad and lets him out. He doesn't man a bunker
  {
    const [m, home] = fresh(),
      [x, z] = at(home, 70, 0),
      v = add(m, 0, 'carrier', x, z),
      us = [add(m, 0, 'crewman', x - 16, z + 3, 2), add(m, 0, 'squad', x - 16, z - 6)];
    order(m, 0, { kind: 'load', ids: us.map(u => u.id), target: v.id });
    ok(run(m, 90, () => us.every(u => u.in === v.id)), 'a carrier does not take him and a squad');
    order(m, 0, { kind: 'unload', ids: [v.id] });
    ok(run(m, 60, () => us.every(u => !u.in && !u.boarding)) && alive(us[0]), 'he does not get out of a carrier');
    const b = add(m, 0, 'bunker', x, z + 60);
    order(m, 0, { kind: 'load', ids: [us[0].id], target: b.id });
    step(m);
    ok(us[0].order.kind !== 'board', 'he mans a bunker');
  }

  // the computer player: home first, then the best vehicle there without a higher rank. One man for each
  {
    const [m, home] = fresh(),
      [x, z] = at(home, 60, 0),
      away = add(m, 0, 'crewman', home.x, home.z * 0.3, 3),
      men = [0, 1].map(i => add(m, 0, 'crewman', x + 8 * i, z + 12, 3)),
      truck = add(m, 0, 'truck', x, z),
      better = add(m, 0, 'tank', x + 14, z, 5),
      tank = add(m, 0, 'tank', x + 28, z),
      mine = () => m.units.filter(u => u.side === 0 && alive(u)),
      out = errands(m, mine(), home);
    ok(out.length === 2, `it gives ${out.length} orders: ${JSON.stringify(out)}`);
    ok(out.some(o => o.kind === 'move' && o.ids[0] === away.id), 'a man far away does not run home');
    ok(out.some(o => o.kind === 'crew' && o.ids[0] === men[0].id && o.target === tank.id), 'he does not take the tank');
    for (const o of out) order(m, 0, o);
    ok(run(m, 60, () => !alive(men[0])) && tank.vet.rank === 3, 'the computer player gets nobody into a tank');
    ok(!errands(m, mine(), home).some(o => o.target === truck.id || o.target === better.id), 'it wastes a man');
  }
  ok(SPECS[0].crewman.health === CREW.health && !Object.keys(TYPES).includes('crewman'), 'he is in the list of what can be made');
  return er;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const er = test(console.log);
  er.forEach(e => console.log('     - ' + e));
  console.log(er.length ? 'FAIL crews' : 'ok   crews');
  process.exit(er.length ? 1 : 0);
}
