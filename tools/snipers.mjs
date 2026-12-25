// Tests snipers with the battle's own rules, without drawing: one man, hard to spot, strong against soldiers and useless
// against armour. npm run check runs it. Alone: node tools/snipers.mjs
import { riverMatch } from '../core/game/river.js';
import { step, order, alive, spawn, visible, men } from '../core/game/match.js';
import { spec, SPECS, LEVELS } from '../core/game/rules.js';
import { makeEnemy } from '../core/game/enemy.js';
import { hidden } from '../core/game/sniper.js';
import { at } from '../core/game/base.js';
import { pathToFileURL } from 'node:url';

export function test(say = () => {}) {
  const er = [],
    ok = (c, m) => c || er.push(m),
    far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
    // the river battle's rules on flat, open ground with nothing on it
    field = () => {
      const m = riverMatch({ seed: 'snipers' });
      m.height = () => 0;
      m.tall = () => 0;
      m.over = {};
      m.obstacles.clear();
      // no supply point gives a harmless unit its ammunition back
      for (const s of m.sites) if (s.kind === 'cache') s.x = 1e5;
      Object.assign(m.nav, {
        free: () => true,
        solid: () => false,
        wall: () => false,
        near: (who, x, z) => [x, z],
        pocket: () => false,
        find: (who, a, b, x, z) => [[x, z]],
      });
      return m;
    },
    add = (m, side, type, x, z = 0, turn = side ? Math.PI : 0) => spawn(m, { side, type, x, z, turn }),
    // never fires, never goes away
    harmless = u => {
      u.left.fill(0);
      u.clip.fill(0);
      return u;
    },
    run = (m, seconds, each = () => 0) => {
      for (let i = 0; i < seconds * 10; i++) {
        step(m);
        for (const e of m.events.splice(0)) each(e);
      }
    };

  // one man, on both sides
  for (const side of [0, 1]) {
    const m = field(),
      u = add(m, side, 'sniper', 0),
      id = spec(u).ids[side];
    ok(spec(u).men === 1 && men(u) === 1 && u.health === spec(u).health, `${id} is not one man at full health`);
    ok(spec(u).weapons.length === 1 && spec(u).weapons[0].range > SPECS[side].squad.weapons[0].range, `${id} range`);
    ok(spec(u).sight > SPECS[side].squad.sight, `${id} does not see further than riflemen`);
    u.health = 1;
    ok(men(u) === 1, `${id} badly hurt is not one man`);
  }

  // both sides train one at the barracks
  for (const side of [0, 1]) {
    const m = riverMatch({ seed: 'train' }),
      c = m.units.find(u => u.side === side && u.type === 'centre'),
      [x, z] = at(c, 0, 60),
      b = add(m, side, 'barracks', x, z, c.turn),
      had = m.sides[side].money;
    order(m, side, { kind: 'train', from: b.id, type: 'sniper' });
    run(m, spec(b) && SPECS[side].sniper.time + 8);
    const u = m.units.find(u => u.side === side && u.type === 'sniper');
    ok(u && alive(u), `side ${side} cannot train a sniper at the barracks`);
    ok(m.sides[side].money === had - SPECS[side].sniper.cost, `side ${side} does not pay for a sniper`);
  }

  // hard to spot: far off, nobody sees him while he lies still
  for (const side of [0, 1]) {
    const m = field(),
      u = harmless(add(m, side, 'sniper', 0)),
      foe = harmless(add(m, 1 - side, 'squad', 150)),
      spot = spec(u).spot,
      id = spec(u).ids[side];
    ok(spot > 0 && spot < spec(foe).sight / 3, `${id}: ${spot} m is not much closer than normal sight`);
    run(m, 2);
    ok(hidden(m, u) && !visible(m, u, 1 - side), `${id} lying still is seen from 150 m`);
    ok(visible(m, foe, side), `${id} does not see the enemy`);
    // control: a rifle squad at the same place is seen
    const s = harmless(add(m, side, 'squad', 0, 5));
    run(m, 1);
    ok(visible(m, s, 1 - side), `a rifle squad at 150 m is not seen`);
    foe.x = spot + 5;
    run(m, 1);
    ok(!visible(m, u, 1 - side), `${id} is seen from ${spot + 5} m`);
    foe.x = spot - 5;
    run(m, 1);
    ok(visible(m, u, 1 - side), `${id} is not seen from ${spot - 5} m`);
    // moving gives him away
    foe.x = 150;
    run(m, 5);
    ok(!visible(m, u, 1 - side), `${id} stays visible after the enemy has gone back`);
    order(m, side, { kind: 'move', ids: [u.id], x: 0, z: 30 });
    run(m, 3);
    ok(!hidden(m, u) && visible(m, u, 1 - side), `${id} walking is not seen from 150 m`);
    run(m, 15);
    ok(hidden(m, u) && !visible(m, u, 1 - side), `${id} is not hidden again after he stops`);
    // so does a shot, for a short time. The one he shoots at is not the only one who sees it
    const prey = harmless(add(m, 1 - side, 'engineer', -200, u.z));
    prey.health = 1e9;
    let shots = 0;
    u.left = [1];
    u.clip = [1];
    run(m, 1.5, e => (shots += e.kind === 'shot' && e.from === u.id));
    ok(shots === 1, `${id} fired ${shots} shots at a soldier 200 m away`);
    ok(!hidden(m, u) && visible(m, u, 1 - side), `${id} is not seen after a shot`);
    run(m, spec(u).shown + 4);
    ok(hidden(m, u) && !visible(m, u, 1 - side), `${id} stays visible long after a shot`);
  }

  // a spy drone looks straight down and finds him
  {
    const m = field(),
      u = harmless(add(m, 0, 'sniper', 0));
    add(m, 1, 'drone', 150).order = { kind: 'idle' };
    for (let i = 0; i < 10; i++) step(m);
    ok(visible(m, u, 1), 'a spy drone does not find a sniper');
  }

  // by himself he fires only at soldiers. Told to, he fires at anything he can scratch, and it does next to nothing
  {
    const m = field(),
      u = add(m, 0, 'sniper', 0),
      car = harmless(add(m, 1, 'carrier', 200, 0)),
      heli = harmless(add(m, 1, 'heli', 0, 200)),
      house = add(m, 1, 'power', -200, 0);
    car.order = heli.order = { kind: 'hold' };
    for (const t of [car, heli, house]) t.seen[0] = 1e9;
    let shots = 0;
    run(m, 10, e => (shots += e.kind === 'shot' && e.from === u.id));
    ok(!shots && !u.target && hidden(m, u), `a sniper gives himself away by firing ${shots} shots at armour`);
    order(m, 0, { kind: 'attack', ids: [u.id], target: car.id });
    run(m, 30, e => (shots += e.kind === 'shot' && e.from === u.id));
    ok(shots > 10, 'a sniper does not fire at a carrier when told to');
    ok(car.health > spec(car).health * 0.8, `a sniper took ${spec(car).health - car.health} off a carrier in 30 s`);
  }
  // guarding, he doesn't walk out to a vehicle
  {
    const m = field(),
      u = add(m, 0, 'sniper', 0),
      car = harmless(add(m, 1, 'carrier', 0, 160));
    car.order = { kind: 'hold' };
    car.seen[0] = 1e9;
    order(m, 0, { kind: 'guard', ids: [u.id], x: 0, z: 0 });
    run(m, 15);
    ok(alive(u) && far(u, { x: 0, z: 0 }) < 20, `a sniper on guard walks ${far(u, { x: 0, z: 0 }).toFixed(0)} m at a carrier`);
  }

  // strong against soldiers: a rifle squad that stands and looks is gone before it can answer
  for (const side of [0, 1]) {
    const m = field(),
      u = add(m, side, 'sniper', 0),
      s = add(m, 1 - side, 'squad', 250);
    s.order = { kind: 'hold' };
    run(m, 30);
    ok(!alive(s) && u.health === spec(u).health, `side ${side}: a sniper does not beat a squad from 250 m`);
    say(`side ${side}: a squad of 5 at 250 m is gone`);
  }

  // useless against armour: he can't stop an attack of vehicles
  for (const side of [0, 1])
    for (const type of ['tank', 'carrier', 'air']) {
      const m = field(),
        u = add(m, side, 'sniper', 0),
        cars = [-12, 12].map(z => add(m, 1 - side, type, 350, z));
      order(m, 1 - side, { kind: 'advance', ids: cars.map(c => c.id), x: -200, z: 0 });
      run(m, 90);
      const left = cars.reduce((n, c) => n + c.health, 0) / (2 * spec(cars[0]).health);
      ok(cars.every(alive) && left > 0.9, `${type}s lose ${((1 - left) * 100) | 0}% going past a sniper`);
      ok(
        cars.every(c => c.x < -150),
        `${type}s do not get past a sniper`,
      );
      say(`2 ${type}s past a sniper: ${(left * 100) | 0}% health left, sniper ${alive(u) ? 'alive' : 'killed'}`);
    }

  // and he can be found and killed: by vehicles and helicopters that come close, and by three squads that reach him
  for (const side of [0, 1])
    for (const [type, n, from] of [
      ['squad', 3, 180],
      ['carrier', 1, 500],
      ['tank', 1, 500],
      ['heli', 1, 500],
    ]) {
      const m = field(),
        u = add(m, side, 'sniper', 0),
        foes = [0, 1, 2].slice(0, n).map(i => add(m, 1 - side, type, from, i * 20));
      order(m, 1 - side, { kind: 'advance', ids: foes.map(f => f.id), x: 0, z: 20 });
      run(m, 200);
      ok(!alive(u), `${n} ${type} cannot find and kill a sniper`);
    }

  // one man takes one seat, and comes out again
  {
    const m = field(),
      car = add(m, 0, 'carrier', 0),
      s = add(m, 0, 'squad', -12, 5),
      u = add(m, 0, 'sniper', -12, -5);
    order(m, 0, { kind: 'load', ids: [s.id, u.id, car.id], target: car.id });
    run(m, 30);
    ok(s.in === car.id && u.in === car.id, 'a squad and a sniper do not fit in one carrier');
    order(m, 0, { kind: 'unload', ids: [car.id] });
    run(m, 30);
    ok(!u.in && !s.in && alive(u), 'a sniper does not get out of a carrier');
  }

  // oil wells are taken by rifle squads only (Decided). A sniper on the yard still keeps the enemy from taking it
  {
    const m = field(),
      w = m.sites.find(s => s.kind === 'well' && s.home === 0),
      u = add(m, 0, 'sniper', w.x + 8, w.z);
    m.sides[0].has.add('flags');
    order(m, 0, { kind: 'capture', ids: [u.id], site: w.i });
    run(m, 5);
    ok(u.order.kind !== 'capture' && !w.taking, 'a sniper takes an oil well');
    harmless(u);
    const s = harmless(add(m, 1, 'squad', w.x - 8, w.z));
    m.sides[1].has.add('flags');
    order(m, 1, { kind: 'capture', ids: [s.id], site: w.i });
    run(m, 90);
    ok(w.side !== 1, 'a squad takes a well with an enemy sniper standing on it');
  }

  // the computer: buys some at Normal and Hard, and knows no more than its own units see
  for (const level of ['easy', 'normal', 'hard']) {
    ok(level === 'easy' ? !LEVELS.easy.snipers : LEVELS[level].snipers > 0, `${level}: number of snipers`);
    const m = riverMatch({ seed: 'computer' }),
      ai = makeEnemy(m, 1, level),
      c = m.units.find(u => u.side === 1 && u.type === 'centre'),
      b = add(m, 1, 'barracks', ...at(c, 0, 60), c.turn);
    add(m, 1, 'squad', ...at(c, 30, 0));
    add(m, 1, 'squad', ...at(c, 30, 20));
    const mine = harmless(add(m, 0, 'sniper', ...at(c, 140, 0)));
    // every order at him, and every unit aiming at him, while none of its own units can see him
    let orders = 0,
      unseen = 0,
      wanted = false;
    for (let i = 0; i < 1200; i++) {
      m.sides[1].money = 5000;
      const blind = i > 5 && !visible(m, mine, 1);
      ai();
      if (blind) {
        unseen++;
        orders += m.inbox.filter(o => o.target === mine.id).length;
        orders += m.units.filter(u => u.side === 1 && u.target === mine.id).length;
      }
      wanted ||= m.units.some(h => h.id === b.id && h.queue.includes('sniper'));
      step(m);
      m.events.length = 0;
    }
    ok(unseen > 100, `${level}: the sniper is not hidden from the computer (${unseen / 10} s)`);
    ok(!orders, `${level}: the computer goes for a sniper it cannot see`);
    ok(wanted === level !== 'easy', `${level}: the computer ${wanted ? 'buys' : 'does not buy'} a sniper`);
  }
  return er;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test(console.log);
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
