// Tests walls, gates, sandbags and tank traps: that a line is drawn in one go and joins up, that route-finding goes round,
// that your own gate opens for you, that tank traps stop vehicles and not soldiers, and that nobody stands still for ever
// because of a wall. npm run check runs it. Alone: node tools/walls.mjs
import { riverMatch } from '../core/game/river.js';
import { step, order, spawn, alive } from '../core/game/match.js';
import { plan, stand, ends, cover, trench, WALLS, COILS, WIRE, DUG } from '../core/game/walls.js';
import { fits } from '../core/game/base.js';
import { SPECS } from '../core/game/rules.js';
import { makeEnemy } from '../core/game/enemy.js';
import { pathToFileURL } from 'node:url';

export function test(say = () => {}) {
  const er = [],
    ok = (c, m) => c || er.push('walls: ' + m),
    E = Math.PI / 2, // a piece with this turn runs east and west
    // the open ground north-west of the American start, with the computer doing nothing
    game = () => {
      const m = riverMatch({ seed: 'walls' });
      m.sides.forEach(S => (S.money = 1e6));
      m.over = {};
      return m;
    },
    add = (m, side, type, x, z, turn = 0) => spawn(m, { side, type, x, z, turn }),
    run = (m, seconds, each = () => false) => {
      for (let i = 0; i < seconds * 10; i++) {
        step(m);
        m.events.length = 0;
        if (each()) return i / 10;
      }
      return seconds;
    },
    said = m => {
      step(m);
      const why = m.events.filter(e => e.kind === 'no').map(e => e.why)[0] || '';
      m.events.length = 0;
      return why;
    },
    far = (u, x, z) => Math.hypot(u.x - x, u.z - z),
    // does the way from a to b go through one of these pieces?
    through = (a, b, list) =>
      list.some(p => {
        const [x, z, X, Z] = p.ends,
          side = (px, pz, ax, az, bx, bz) => Math.sign((bx - ax) * (pz - az) - (bz - az) * (px - ax));
        return (
          side(x, z, ...a, ...b) !== side(X, Z, ...a, ...b) && side(...a, x, z, X, Z) !== side(...b, x, z, X, Z)
        );
      }),
    goesThrough = (path, from, list) => path.some((p, i) => through(i ? path[i - 1] : from, p, list));

  // a gate put anywhere on a wall takes the place of two whole pieces, and leaves no gap and nothing twice
  {
    const m = game(),
      row = [...Array(8).keys()].map(i => stand(m, 0, 'wall', -120 + i * 3.8, -760, E, 3.8));
    for (let x = -121; x < -92; x += 1.3)
      for (const off of [-4, 0, 4]) {
        const P = plan(m, 0, 'gate', [x, -760 + off]),
          g = P.pieces[0],
          from = (g.x - g.len / 2 + 121.9) / 3.8;
        ok(
          P.replaced.length === 2 && Math.abs(g.z + 760) < 0.01 && Math.abs(from - Math.round(from)) < 0.01,
          `a gate at ${x.toFixed(1)}, ${off} m beside a wall, takes ${P.replaced.length} pieces, from piece ${from.toFixed(2)}`,
        );
      }
    ok(row.length === m.walls.length, 'looking where a gate goes changes the wall');
  }
  // tank traps: route-finding takes vehicles round them and soldiers straight through
  for (const side of [0, 1]) {
    const m = game(),
      g = side ? -1 : 1,
      fields = [-120, -110, -100, -90, -80].map(x => stand(m, 1 - side, 'traps', x * g, -780 * g, E)),
      from = [-100 * g, -810 * g],
      to = [-100 * g, -750 * g],
      drive = m.nav.find('vehicle', ...from, ...to, side),
      walk = m.nav.find('soldier', ...from, ...to, side),
      length = p => p.reduce((d, q, i) => d + Math.hypot(...[0, 1].map(k => q[k] - (i ? p[i - 1] : from)[k])), 0);
    ok(drive && !goesThrough(drive, from, fields) && length(drive) > 70, `side ${side}: vehicles go through tank traps`);
    ok(walk && length(walk) < 65, `side ${side}: soldiers have to walk round tank traps`);
    const tank = add(m, side, 'tank', ...from),
      squad = add(m, side, 'squad', from[0] + 6, from[1]);
    for (const f of fields) f.health = 1e9;
    order(m, side, { kind: 'move', ids: [tank.id], x: to[0], z: to[1] });
    order(m, side, { kind: 'move', ids: [squad.id], x: to[0], z: to[1] });
    let was = [tank.x, tank.z],
      over = false;
    const t = run(m, 60, () => {
      over ||= through(was, [tank.x, tank.z], fields);
      was = [tank.x, tank.z];
      return far(tank, ...to) < 8 && far(squad, ...to) < 10;
    });
    ok(!over && t < 60, `side ${side}: a tank doesn't get round tank traps in a minute, or drives over them`);
  }

  // a line of wall is drawn in one go, the pieces join up, and the engineers put them up
  const based = m => {
    add(m, 0, 'power', -100, -815);
    return [add(m, 0, 'engineer', -108, -792), add(m, 0, 'engineer', -92, -792)];
  };
  {
    const m = game(),
      us = based(m),
      money = m.sides[0].money,
      P = plan(m, 0, 'wall', [-120, -780], [-80, -780]);
    ok(P.n === 10 && P.price === 10 * SPECS[0].wall.cost, `a 40 m line costs $${P.price} for ${P.n} pieces`);
    order(m, 0, { kind: 'wall', type: 'wall', a: [-120, -780], b: [-80, -780], ids: us.map(u => u.id) });
    ok(!said(m) && m.walls.length === 10, `one order makes ${m.walls.length} pieces of wall, not 10`);
    ok(money - m.sides[0].money === P.price, 'the wall is not paid for as priced');
    const gap = m.walls.slice(1).map((p, i) => Math.hypot(p.ends[0] - m.walls[i].ends[2], p.ends[1] - m.walls[i].ends[3]));
    ok(Math.max(...gap) < 0.01, `pieces leave a gap of ${Math.max(...gap)} m`);
    // a second line that starts near the end of the first joins on to it
    order(m, 0, { kind: 'wall', type: 'wall', a: [-81.5, -778.5], b: [-80, -756] });
    ok(!said(m), 'a corner is refused');
    const e = m.walls[10].ends;
    ok(Math.hypot(e[0] + 80, e[1] + 780) < 0.01, `a corner starts at ${e[0]}, ${e[1]} and leaves a gap`);
    const t = run(m, 300, () => m.walls.every(p => p.built >= 1));
    ok(t < 300, `engineers haven't finished ${m.walls.filter(p => p.built < 1).length} pieces in 5 minutes`);
    // engineers repair a damaged piece, as they do a building
    const hurt = m.walls[2];
    hurt.health = SPECS[0].wall.health / 2;
    order(m, 0, { kind: 'work', ids: us.map(u => u.id), target: hurt.id });
    run(m, 90);
    ok(hurt.health === SPECS[0].wall.health, `engineers leave a damaged piece at ${Math.round(hurt.health)} health`);
    // selling a piece gives half the money back and opens the way
    const had = m.sides[0].money;
    order(m, 0, { kind: 'sell', from: m.walls[5].id });
    run(m, 0.2);
    ok(m.sides[0].money - had === SPECS[0].wall.cost / 2, 'selling a piece of wall pays back the wrong sum');
    ok(!m.nav.wall(-98, -784, -98, -776, 0.4, 'soldier', 0), 'a sold piece still stands in the way');
    // and there is a limit to how much
    ok(plan(m, 0, 'wall', [-160, -830], [40, -830]).n <= WALLS - 15, `a side can build more than ${WALLS} pieces`);
  }

  // no piece is much longer than the 4 m that are paid for, and what is left of a broken one is cleared away
  {
    const m = game();
    based(m);
    const longest = Math.max(
      ...[5.9, 9.9, 17, 42].map(d => Math.max(...plan(m, 0, 'wall', [-100, -780], [-100 + d, -780]).pieces.map(p => p.len))),
    );
    ok(longest <= 4.4, `a piece of wall is ${longest.toFixed(1)} m long for the price of 4 m`);
    const p = stand(m, 0, 'wall', -100, -780, E);
    p.health = 0;
    run(m, 40);
    ok(!m.walls.includes(p), 'a destroyed piece stays in the list of walls');
  }

  // no building goes up on top of a wall
  {
    const m = game(),
      c = m.units.find(u => u.type === 'centre' && u.side === 0);
    let spot;
    for (let x = -60; x <= 60 && !spot; x += 5)
      for (let z = -60; z <= 60 && !spot; z += 5)
        if (!fits(m, 0, 'power', c.x + x, c.z + z, 0)) spot = [c.x + x, c.z + z];
    stand(m, 0, 'wall', ...spot, E);
    ok(fits(m, 0, 'power', ...spot, 0) === 'There is a wall in the way', 'a building can go up on top of a wall');
  }

  // a ring of wall with a gate: it opens for its owner and stays shut for the enemy, who shoots his way in
  const ring = (m, gate) => {
    const lines = [
      [[-104, -760], [-120, -760]],
      [[-120, -760], [-120, -800]],
      [[-120, -800], [-80, -800]],
      [[-80, -800], [-80, -760]],
      [[-80, -760], [-96, -760]],
    ];
    add(m, 0, 'power', -100, -825);
    add(m, 0, 'engineer', -100, -780);
    if (gate) order(m, 0, { kind: 'wall', type: 'gate', a: [-100, -760], turn: E });
    else lines.push([[-96, -760], [-104, -760]]);
    for (const [a, b] of lines) order(m, 0, { kind: 'wall', type: 'wall', a, b });
    const why = said(m);
    for (const p of m.walls) [p.built, p.health] = [1, SPECS[p.side][p.type].health];
    return why;
  };
  {
    const m = game(),
      why = ring(m, false);
    ok(why.startsWith('That would shut you in'), `a ring with no gate is not refused: "${why}"`);
  }
  {
    const m = game(),
      why = ring(m, true);
    ok(!why && m.walls.length === 39, `a ring with a gate is refused: "${why}", ${m.walls.length} pieces`);
    const tank = add(m, 0, 'tank', -110, -785);
    order(m, 0, { kind: 'move', ids: [tank.id], x: -100, z: -720 });
    const t = run(m, 60, () => far(tank, -100, -720) < 8);
    ok(t < 60, `a tank can't leave through its own gate: it stands at ${tank.x.toFixed()}, ${tank.z.toFixed()}`);
    order(m, 0, { kind: 'move', ids: [tank.id], x: -100, z: -785 });
    ok(run(m, 60, () => far(tank, -100, -785) < 8) < 60, "a tank can't come back through its own gate");
  }
  for (const type of ['tank', 'rocket']) {
    const m = game();
    ring(m, true);
    // with nothing else to shoot at, the wall is all that's left
    for (const u of m.units) if (u.side === 0 && u.type !== 'centre') u.health = 0;
    const foe = add(m, 1, type, -100, -690),
      path = m.nav.find(type === 'tank' ? 'vehicle' : 'soldier', -100, -690, -100, -785, 1);
    ok(!goesThrough(path, [-100, -690], m.walls), `enemy ${type}: route-finding goes through the wall or the gate`);
    order(m, 1, { kind: 'move', ids: [foe.id], x: -100, z: -785 });
    const most = 200,
      t = run(m, most, () => far(foe, -100, -785) < 8);
    say(`walls: an enemy ${type} shoots its way in after ${t.toFixed()} s`);
    ok(t < most, `enemy ${type}: held up for ever by a wall, at ${foe.x.toFixed()}, ${foe.z.toFixed()}`);
  }

  // a tank round breaks a wall, rifles hardly do
  {
    const shots = (type, seconds) => {
      const m = game(),
        p = stand(m, 1, 'wall', -100, -760, E),
        u = add(m, 0, type, -100, -860 + (type === 'squad' ? 40 : 0), E);
      order(m, 0, { kind: 'attack', ids: [u.id], target: p.id });
      run(m, seconds);
      return SPECS[1].wall.health - p.health;
    };
    ok(shots('tank', 40) >= SPECS[1].wall.health, "a tank can't break a piece of wall in 40 seconds");
    const hurt = shots('squad', 40);
    ok(hurt > 0 && hurt < SPECS[1].wall.health / 4, `rifles take ${hurt} off a wall in 40 seconds`);
  }

  // sandbags: soldiers get over, vehicles don't, and they halve a hit from the other side
  {
    const m = game(),
      bags = [-108, -104, -100, -96, -92].map(x => stand(m, 0, 'sandbags', x, -780, E)),
      squad = add(m, 0, 'squad', -100, -783);
    ok(cover(m, squad, { x: -100, z: -700 }) === 0.5, 'sandbags give no cover from the front');
    ok(cover(m, squad, { x: -100, z: -850 }) === 1, 'sandbags give cover from behind');
    const from = [-100, -786];
    ok(!goesThrough(m.nav.find('soldier', ...from, -100, -774, 0), from, []), 'soldiers find no way past sandbags');
    ok(
      goesThrough(m.nav.find('vehicle', -100, -800, -100, -760, 0), [-100, -800], bags) === false,
      'vehicles drive through sandbags',
    );
  }
  // barbed wire: soldiers walk round a short piece and go through a long one slowly, enemy vehicles roll it flat, your
  // own drive round it, and engineers cut the enemy's
  for (const side of [0, 1]) {
    const lay = (m, n) => [...Array(n).keys()].map(i => stand(m, side, 'wire', -100 + (i - (n - 1) / 2) * 4, -780, E)),
      cross = (type, who, n) => {
        const m = game(),
          wire = lay(m, n),
          u = add(m, who, type, -100, -800, -E);
        order(m, who, { kind: 'move', ids: [u.id], x: -100, z: -760 });
        const from = [u.x, u.z];
        step(m);
        const path = u.path,
          t = run(m, 90, () => u.z > -764);
        return { t, u, down: wire.filter(p => p.gone).length, over: goesThrough(path, from, wire) };
      },
      foe = 1 - side,
      bare = cross('squad', foe, 0).t;
    ok(!cross('squad', foe, 5).over, `side ${side}: soldiers don't walk round a short piece of wire`);
    const long = cross('squad', foe, 40);
    ok(long.over && !long.down, `side ${side}: soldiers don't go through a long line of wire, or it breaks under them`);
    const lost = long.t - bare;
    ok(lost > 2.5 && lost < 12, `side ${side}: wire holds soldiers up for ${lost.toFixed(1)} s`);
    for (const type of ['tank', 'truck']) {
      const flat = cross(type, foe, 40),
        free = cross(type, foe, 0).t;
      ok(flat.over && flat.down > 0 && flat.down < 4, `side ${side}: a ${type} rolls ${flat.down} pieces of enemy wire flat`);
      ok(type !== 'tank' || flat.t - free < 1, `side ${side}: wire holds a tank up for ${(flat.t - free).toFixed(1)} s`);
    }
    const own = cross('tank', side, 5);
    ok(!own.over && !own.down && own.t < 60, `side ${side}: a tank drives over its own wire, or never gets round it`);
    const cut = cross('engineer', foe, 40),
      walk = cross('engineer', foe, 0).t;
    ok(cut.over && cut.down > 0 && cut.down < 3, `side ${side}: engineers cut ${cut.down} pieces of enemy wire on their way through`);
    ok(cut.t - walk > WIRE.cut - 1 && cut.t - walk < WIRE.cut + 5, `side ${side}: cutting takes ${(cut.t - walk).toFixed(1)} s`);
    // and it stops no shots
    const m = game(),
      squad = add(m, side, 'squad', -100, -784);
    lay(m, 5);
    ok(cover(m, squad, { x: -100, z: -700 }) === 1, `side ${side}: wire gives cover`);
  }
  // trenches: squads that are sent there go in, each to a place of its own, are hard to hit from the ground and hard to pin
  // down, and come out again. Vehicles drive round or get across
  for (const side of [0, 1]) {
    const dig = (m, n) => [...Array(n).keys()].map(i => stand(m, 1 - side, 'trench', -100 + (i - (n - 1) / 2) * 4, -780, E)),
      foe = 1 - side,
      m = game();
    dig(m, 6).forEach(p => (p.seen = [Infinity, Infinity])); // the enemy's trench does as well as your own
    const us = [-112, -100, -88].map(x => add(m, side, 'squad', x, -800, -E));
    order(m, side, { kind: 'move', ids: us.map(u => u.id), x: -100, z: -781 });
    run(m, 30);
    const in_ = us.map(u => trench(m, u)?.id);
    ok(in_.every(Boolean) && new Set(in_).size === 3, `side ${side}: ${in_.filter(Boolean).length} of 3 squads are in the trench`);
    const gun = add(m, foe, 'mg', -100, -700, E),
      heli = add(m, foe, 'heli', -100, -700, E);
    ok(cover(m, us[0], gun) === DUG.cover, `side ${side}: a trench gives no cover from the front`);
    ok(cover(m, us[0], { ...gun, z: -860 }) === DUG.cover, `side ${side}: a trench gives no cover from behind`);
    ok(cover(m, us[0], heli) === 1, `side ${side}: a trench gives cover from the air`);
    ok(cover(m, us[0], gun, { kind: 'grenade' }) === 1, `side ${side}: a trench gives cover from grenades that land in it`);
    gun.health = heli.health = 0;
    order(m, side, { kind: 'move', ids: us.map(u => u.id), x: -100, z: -740 });
    run(m, 40);
    ok(us.every(u => !trench(m, u) && u.z > -765), `side ${side}: squads don't come out of a trench again`);
    // what a squad in the open and one in a trench lose in 15 s, and how long until it is pinned down
    const fight = n => {
      const m = game();
      dig(m, n);
      const squad = add(m, side, 'squad', -100, -780, -E),
        mg = add(m, foe, 'mg', -100, -700, E);
      order(m, side, { kind: 'hold', ids: [squad.id] });
      order(m, foe, { kind: 'attack', ids: [mg.id], target: squad.id });
      let lost = 0,
        down = 0;
      run(m, 25, () => {
        lost += SPECS[side].squad.health - squad.health;
        squad.health = SPECS[side].squad.health;
        mg.health = SPECS[foe].mg.health;
        if (squad.pinned) down ||= m.t;
      });
      return [lost, down || 99];
    };
    const [bare, soon] = fight(0),
      [safe, late] = fight(5);
    ok(safe > 0 && safe < bare * 0.75, `side ${side}: a squad loses ${Math.round(safe)} in a trench and ${Math.round(bare)} in the open`);
    ok(late > soon + 0.5, `side ${side}: a squad in a trench is pinned after ${late.toFixed(1)} s, and after ${soon.toFixed(1)} s in the open`);
    for (const [type, n] of [['tank', 5], ['tank', 40], ['truck', 40]]) {
      const m = game(),
        line = dig(m, n),
        u = add(m, side, type, -100, -805, -E);
      order(m, side, { kind: 'move', ids: [u.id], x: -100, z: -750 });
      const from = [u.x, u.z];
      step(m);
      ok(goesThrough(u.path, from, line) === n > 5, `side ${side}: a ${type} goes the wrong way at a trench of ${n} pieces`);
      const t = run(m, 90, () => u.z > -755);
      ok(t < 60 && line.every(p => !p.gone), `side ${side}: a ${type} needs ${Math.round(t)} s at a trench, or breaks it`);
    }
  }
  // wire has a limit of its own, and a gate doesn't go into it
  {
    const m = game();
    for (let i = 0; i < COILS; i++) stand(m, 0, 'wire', -300 + (i % 8) * 4, -700 + (i >> 3) * 5, E);
    add(m, 0, 'power', -100, -830);
    ok(plan(m, 0, 'wire', [-112, -780], [-88, -780]).why.includes('barbed wire'), 'a side can have more wire than the limit');
    ok(plan(m, 0, 'wall', [-112, -780], [-88, -780]).n === 6, 'wire counts towards the limit of walls');
    stand(m, 0, 'wire', -100, -780, E);
    ok(!plan(m, 0, 'gate', [-100, -780]).replaced.length, 'a gate takes the place of wire');
  }
  // a base walled all round, gate and all, doesn't stop the computer's attack
  {
    const m = game();
    m.over = null;
    const think = makeEnemy(m, 1, 'hard'),
      c = m.units.find(u => u.side === 0 && u.type === 'centre'),
      R = 40,
      ring = [];
    for (let k = -R + 2; k < R; k += 4)
      ring.push(
        stand(m, 0, 'wall', c.x + k, c.z - R, E),
        stand(m, 0, 'wall', c.x + k, c.z + R, E),
        stand(m, 0, 'wall', c.x - R, c.z + k, 0),
        stand(m, 0, 'wall', c.x + R, c.z + k, 0),
      );
    for (const u of m.units) if (u.side === 0 && u.type !== 'centre') u.health = 0;
    const took = run(m, 1500, () => {
      think();
      return c.health < SPECS[0].centre.health;
    });
    say(`walls: the computer gets at a walled base after ${Math.round(took)} s, ${ring.filter(p => p.gone).length} pieces down`);
    ok(took < 1500, 'the computer never gets at a walled base');
  }
  // vehicles go through the middle of their own gate, not through the wall beside it. The opening is 5.7 m, the widest
  // tank 3.8 m, so a hull stays clear of both posts within 0.95 m of the middle
  const gz = -780,
    gated = () => {
      const m = game();
      stand(m, 0, 'gate', -100, gz, E);
      for (let x = -162; x < -104; x += 4) stand(m, 0, 'wall', x + 2, gz, E);
      for (let x = -96; x < -40; x += 4) stand(m, 0, 'wall', x + 2, gz, E);
      return m;
    },
    // how far from the middle the units are that stand in the line of the gate now
    inLine = us => us.reduce((w, u) => (Math.abs(u.z - gz) < 1.2 ? Math.max(w, Math.abs(u.x + 100)) : w), 0),
    gone = u => {
      u.health = 0;
      u.died = -99;
    };
  // one at a time, from all sorts of places near the gate, to the other side of it or back to the same side
  {
    const m = gated();
    let seed = 5,
      worst = 0,
      late = 0,
      over = 0;
    const roll = (a, b) => a + ((seed = (seed * 48271) % 2147483647) / 2147483647) * (b - a),
      spot = () => [-100 + roll(-30, 30), gz + (roll(0, 1) < 0.5 ? -1 : 1) * roll(4, 40)];
    for (let i = 0; i < 100; i++) {
      const [x, z] = spot(),
        to = spot(),
        u = add(m, 0, i % 2 ? 'truck' : 'tank', x, z, roll(-Math.PI, Math.PI));
      order(m, 0, { kind: 'move', ids: [u.id], x: to[0], z: to[1] });
      if ((z - gz) * (to[1] - gz) < 0) over++;
      const t = run(m, 90, () => {
        worst = Math.max(worst, inLine([u]));
        return far(u, ...to) < 8;
      });
      if (t >= 90) late++;
      gone(u);
    }
    say(`walls: ${100 - late} of 100 lone trips by their gate arrive (${over} go through it), at most ${worst.toFixed(2)} m off its middle`);
    ok(!late, `${late} of 100 vehicles don't get there past their own gate in 90 s`);
    ok(worst < 0.95, `a vehicle passes ${worst.toFixed(2)} m from the middle of its gate: its hull is in the post`);
  }
  // groups go through together, there and back, and two columns meet in the gate
  for (const [name, groups] of [
    ['4 tanks', [[4, 1]]],
    ['8 tanks', [[8, 1]]],
    ['two columns of 10', [[10, 1], [10, -1]]],
    ['two columns of 12, 22 m to one side', [[12, 1, -22], [12, -1, 22]]],
    ['two columns of 12, 10 m to the other side', [[12, 1, 10], [12, -1, -10]]],
  ]) {
    const m = gated(),
      us = [],
      teams = groups.map(([n, north, aside = 0]) => {
        const team = [];
        for (let i = 0; i < n; i++)
          team.push(add(m, 0, 'tank', -105 + aside + (i % 2) * 10, gz - north * (20 + Math.floor(i / 2) * 9), north > 0 ? -E : E));
        us.push(...team);
        return { team, north };
      });
    let worst = 0,
      left = 0;
    for (const trip of [1, -1, 1]) {
      for (const g of teams)
        order(m, 0, { kind: 'move', ids: g.team.map(u => u.id), x: -100, z: gz + g.north * trip * 45 });
      step(m);
      run(m, 300, () => {
        worst = Math.max(worst, inLine(us));
        return us.every(u => u.order.kind === 'idle');
      });
      for (const g of teams) left += g.team.filter(u => (u.z - gz) * g.north * trip < 8).length;
    }
    say(`walls: ${name} go through their gate three times, ${left} left behind, at most ${worst.toFixed(2)} m off its middle`);
    ok(!left, `${name}: ${left} left on the wrong side of their own gate`);
    ok(worst < 0.95, `${name}: a vehicle passes ${worst.toFixed(2)} m from the middle of its gate, into the post`);
  }

  // nothing goes up in front of a door, where new units walk straight out, and no building goes up behind a wall
  {
    const m = game(),
      h = add(m, 0, 'factory', -100, -800, 0),
      [x, z] = [h.x + SPECS[0].factory.house[0] / 2 + 3, h.z],
      why = plan(m, 0, 'wall', [x, z - 4], [x, z + 4]).why;
    ok(why === 'Leave the door clear', `a wall can be built in front of a door: "${why}"`);
    const back = plan(m, 0, 'wall', [h.x - SPECS[0].factory.house[0] / 2 - 3, z]).why;
    ok(!back, `a wall behind a factory is refused: "${back}"`);
  }
  // a truck never drives through a wall. With one supply place walled in by the enemy it goes to another
  {
    const m = game(),
      s = m.sites[5],
      ring = [];
    for (let k = -30 + 2; k < 30; k += 4)
      ring.push(
        stand(m, 1, 'wall', s.x + k, s.z - 30, E),
        stand(m, 1, 'wall', s.x + k, s.z + 30, E),
        stand(m, 1, 'wall', s.x - 30, s.z + k, 0),
        stand(m, 1, 'wall', s.x + 30, s.z + k, 0),
      );
    add(m, 0, 'supply', s.x - 90, s.z - 90);
    const truck = add(m, 0, 'truck', s.x - 50, s.z),
      had = m.sides[0].money;
    truck.order = { kind: 'gather', site: s.i, phase: 'go', to: 0 };
    let inside = false;
    run(m, 400, () => {
      inside ||= Math.abs(truck.x - s.x) < 29 && Math.abs(truck.z - s.z) < 29;
    });
    ok(!inside, 'a truck drives through an enemy wall');
    ok(m.sides[0].money > had, 'a truck waits for ever outside a walled supply place');
  }

  // cover is what the rules say: shots fly over sandbags and tank traps and take half or three quarters. A wall stops
  // the flat shots of its own soldiers too
  {
    // what a squad behind the pieces takes and deals in 20 s. Both are made whole after every step, so nobody dies
    const hurt = (type, back, shooter) => {
      const m = game();
      if (type) for (let x = -112; x <= -88; x += 4) stand(m, 0, type, x, -780, E);
      const squad = add(m, 0, 'squad', -100, -780 - back, -E),
        foe = add(m, 1, shooter, -100, -700, E),
        lost = [0, 0];
      order(m, 0, { kind: 'hold', ids: [squad.id] });
      order(m, 1, { kind: 'attack', ids: [foe.id], target: squad.id });
      run(m, 40, () => {
        for (const [i, u] of [squad, foe].entries()) {
          lost[i] += SPECS[u.side][u.type].health - u.health;
          u.health = SPECS[u.side][u.type].health;
        }
      });
      return lost;
    };
    for (const shooter of ['squad', 'carrier'])
      for (const [type, share] of [
        ['sandbags', 0.5],
        ['traps', 0.75],
      ]) {
        const [open] = hurt(null, 4, shooter),
          [bags] = hurt(type, 4, shooter);
        ok(
          bags > open * (share - 0.2) && bags < open * (share + 0.2),
          `behind ${type} a squad takes ${Math.round(bags)} from a ${shooter}, and ${Math.round(open)} in the open`,
        );
      }
    const [safe, dealt] = hurt('wall', 4, 'squad');
    ok(!safe && !dealt, `behind a wall a squad takes ${Math.round(safe)} and deals ${Math.round(dealt)}`);
    // missiles that climb first go over, as the rules say weapons that fire from above do
    const m = game();
    for (let x = -112; x <= -88; x += 4) stand(m, 0, 'wall', x, -780, E);
    const rocket = add(m, 0, 'rocket', -100, -784, -E),
      tank = add(m, 1, 'tank', -100, -560, E);
    order(m, 0, { kind: 'attack', ids: [rocket.id], target: tank.id });
    order(m, 1, { kind: 'hold', ids: [tank.id] });
    run(m, 40);
    ok(tank.health < SPECS[1].tank.health, "missiles that climb don't get over their own wall");
  }

  // a line with nothing round it shuts nobody in, however near a unit stands
  {
    let refused = 0;
    for (const type of ['wall', 'traps'])
      for (const who of ['tank', 'squad'])
        for (const gap of [1, 2, 3, 4])
          for (let i = 0; i < 6; i++) {
            const m = game(),
              x = -101 + i * 1.3;
            add(m, 0, 'power', -100, -830);
            add(m, 0, 'engineer', -130, -780);
            add(m, 0, who, x, -780 - gap, E);
            order(m, 0, { kind: 'wall', type, a: [-112, -780], b: [-88, -780] });
            if (said(m).startsWith('That would shut you in')) refused++;
          }
    ok(!refused, `a free-standing line is refused ${refused} of 96 times, as shutting a unit in`);
    // and a ring too small to move in still is refused
    const m = game();
    add(m, 0, 'power', -100, -830);
    add(m, 0, 'engineer', -130, -780);
    add(m, 0, 'tank', -100, -780);
    for (const [a, b] of [
      [[-108, -772], [-108, -788]],
      [[-108, -788], [-92, -788]],
      [[-92, -788], [-92, -772]],
      [[-92, -772], [-108, -772]],
    ])
      order(m, 0, { kind: 'wall', type: 'wall', a, b });
    const why = said(m);
    ok(why.startsWith('That would shut you in'), `a small ring round your own tank is not refused: "${why}"`);
  }

  // nobody stands still for ever at an enemy wall
  const enemyRing = (m, r, x = -100, z = -780) => {
    const list = [];
    for (let k = -r + 2; k < r; k += 4)
      list.push(
        stand(m, 1, 'wall', x + k, z - r, E),
        stand(m, 1, 'wall', x + k, z + r, E),
        stand(m, 1, 'wall', x - r, z + k, 0),
        stand(m, 1, 'wall', x + r, z + k, 0),
      );
    return list;
  };
  {
    // 72 m across, so that the whole group's places are inside
    const m = game();
    enemyRing(m, 36);
    const us = ['tank', 'tank', 'tank', 'carrier', 'carrier', 'squad', 'squad', 'squad', 'squad', 'rocket'].map((t, i) =>
        add(m, 0, t, -125 + (i % 5) * 12, -720 + Math.floor(i / 5) * 12, -E),
      ),
      inside = () => us.filter(u => Math.abs(u.x + 100) < 36 && Math.abs(u.z + 780) < 36).length;
    order(m, 0, { kind: 'move', ids: us.map(u => u.id), x: -100, z: -780 });
    const t = run(m, 300, () => inside() === us.length);
    say(`walls: ${inside()} of 10 units are inside an enemy ring after ${Math.round(t)} s`);
    ok(inside() === us.length, `${us.length - inside()} of 10 units stand outside an enemy wall for ever`);
  }
  {
    const m = game();
    enemyRing(m, 24);
    const squad = add(m, 0, 'squad', -100, -720, -E);
    squad.left = squad.left.map((n, i) => (i ? 0 : 3));
    squad.clip = squad.clip.map((n, i) => (i ? 0 : 3));
    order(m, 0, { kind: 'move', ids: [squad.id], x: -100, z: -780 });
    run(m, 200);
    ok(squad.order.kind !== 'move', 'a squad out of ammunition at an enemy wall keeps its move order for ever');
  }
  {
    const stuck = [];
    for (const type of ['tank', 'carrier'])
      for (const shift of [0, 1.3, 2.5, 3.8]) {
        const m = game(),
          u = add(m, 0, type, -100 + shift, -780 + shift, -E);
        enemyRing(m, 10, -100 + shift, -780 + shift);
        order(m, 0, { kind: 'move', ids: [u.id], x: -100, z: -700 });
        if (run(m, 200, () => far(u, -100, -700) < 10) >= 200) stuck.push(`${type} at ${shift}`);
      }
    ok(!stuck.length, `inside an enemy ring 20 m across, these stay for ever: ${stuck.join(', ')}`);
  }

  // engineers repair a piece from half to full health in 10 s
  {
    const m = game(),
      us = based(m),
      p = stand(m, 0, 'wall', -100, -780, E);
    p.health = SPECS[0].wall.health / 2;
    order(m, 0, { kind: 'work', ids: [us[0].id], target: p.id });
    run(m, 30, () => p.health > SPECS[0].wall.health / 2);
    const t = run(m, 60, () => p.health >= SPECS[0].wall.health);
    ok(t > 8 && t <= 11, `a piece is repaired from half to full in ${t.toFixed(1)} s, not 10`);
  }
  return er;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test(console.log);
  console.log(er.join('\n') || 'walls: all passed');
  process.exit(er.length ? 1 : 0);
}
