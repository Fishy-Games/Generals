// Tests the air defence site with the battle's own rules, without drawing. npm run check runs it. Alone: node tools/airsite.mjs
// With the word "numbers" it also prints how many planes get through one site and two: node tools/airsite.mjs numbers
import { riverMatch } from '../core/game/river.js';
import { step, order, alive, spawn } from '../core/game/match.js';
import { spec, SPECS, TYPES, BUILDINGS } from '../core/game/rules.js';
import { lacks, done } from '../core/game/base.js';
import { aloft, onGround } from '../core/game/planes.js';
import { fight } from '../core/game/duel.js';
import { cover, swing, sites } from '../core/game/airsite.js';
import { makeEnemy } from '../core/game/enemy.js';
import { pathToFileURL } from 'node:url';

const hypot = Math.hypot;
// flat open ground with nothing on it, and no computer player
export function field(seed = 'site') {
  const m = riverMatch({ seed });
  m.height = () => 0;
  m.tall = () => 0;
  m.over = {};
  m.obstacles.clear();
  Object.assign(m.nav, {
    free: () => true,
    solid: () => false,
    wall: () => false,
    near: (who, x, z) => [x, z],
    pocket: () => false,
    fenced: () => {},
  });
  m.units.length = 0; // no command centres: only what the test puts there
  m.byId.clear();
  return m;
}
const add = (m, side, type, x, z = 0, turn = side ? Math.PI : 0) => {
  const u = spawn(m, { side, type, x, z, turn });
  u.id = m.units.length;
  return u;
};
// it stands still and does not fire
const idle = (...us) => {
  for (const u of us) {
    u.left.fill(0);
    u.clip.fill(0);
    u.order = { kind: 'hold' };
  }
};
// a site with its own power plant behind it
export function site(m, side = 0, x = 0, z = 0) {
  add(m, side, 'power', x - 300, z + 300);
  return add(m, side, 'sam', x, z);
}
// a plane that flies from where it is to (tx, tz)
export function plane(m, side, type, x, z, tx = 0, tz = 0) {
  const u = add(m, side, type, x, z, Math.atan2(-(tz - z), tx - x));
  aloft(u);
  u.order = { kind: 'move', x: tx, z: tz };
  return u;
}
export function run(m, seconds, each = () => 0) {
  for (let i = 0; i < seconds * 10; i++) {
    step(m);
    for (const e of m.events.splice(0)) each(e);
    if (each.stop?.()) break;
  }
}
const shots = (m, h) => {
  const s = { n: 0, at: [] };
  s.hear = e => {
    if (e.kind === 'shot' && e.from === h.id) {
      s.n++;
      s.at.push(m.t);
    }
  };
  return s;
};

export function test() {
  const er = [],
    ok = (c, msg) => c || er.push('air defence site: ' + msg);

  // it is a building that engineers put up, three at the most, and it needs power
  ok(BUILDINGS.includes('sam'), 'engineers cannot build it');
  ok(TYPES.sam.ids.join() === 'usa-air-defence-site,russia-air-defence-site', 'it is not the two sites');
  {
    const m = riverMatch({ seed: 'site', money: 1e5 });
    ok(/power/i.test(lacks(m, 0, 'sam')), 'it can be built without a power plant');
    for (let i = 0; i < 4; i++) add(m, 0, i ? 'sam' : 'power', -800 + i * 60, 0);
    ok(/3/.test(lacks(m, 0, 'sam')), 'a side can build a fourth site');
    ok(SPECS[0].sam.power < 0, 'it uses no power');
  }

  // it shoots down a helicopter and a jet. The pilot is warned, two seconds before the first missile
  for (const side of [0, 1])
    for (const type of ['heli', 'jet']) {
      const m = field(),
        h = site(m, side),
        u = type === 'jet' ? plane(m, 1 - side, type, 750, 0, 0, 0) : add(m, 1 - side, type, 600, 0),
        s = shots(m, h),
        T = spec(h);
      if (type === 'jet') u.order = { kind: 'circle', cx: 0, cz: 0, r: 500 };
      let warned = 0;
      u.left.fill(0); // it does not fire back
      u.clip.fill(0);
      run(m, 60, e => {
        if (e.kind === 'lock' && e.id === u.id && !warned) warned = m.t;
        s.hear(e);
      });
      ok(!alive(u), `side ${side}: it did not shoot down a ${type}`);
      ok(warned && s.at[0] - warned >= T.lock - 0.15, `side ${side}: no warning of ${T.lock} seconds before firing`);
    }

  // one missile kills a helicopter or a drone, and takes two thirds of a jet. Missiles are at least 3 seconds apart
  // the wiki's test fights give the same number as the battle
  for (const [side, type, hits] of [
    [0, 'heli', 1],
    [0, 'drone', 1],
    [0, 'jet', 2],
    [1, 'jet', 2],
    [0, 'giant', 5], // the Tu-95
    [1, 'giant', 5], // the AC-130
  ]) {
    const m = field(),
      h = site(m, side),
      u = add(m, 1 - side, type, 500, 0);
    u.order = { kind: 'hold' };
    if (spec(u).plane) {
      aloft(u);
      u.order = { kind: 'circle', cx: 0, cz: 0, r: 450 };
      u.z = -450;
      u.x = 0;
    }
    u.left.fill(0);
    u.clip.fill(0);
    const s = shots(m, h),
      had = [];
    run(m, 60, e => {
      s.hear(e);
      if (e.kind === 'land' && e.hit === u.id) had.push(e.hurt / (e.times || 1));
    });
    const T = spec(u);
    ok(had.length && Math.ceil(T.health / had[0]) === hits, `a ${type} takes ${had[0]} from one missile`);
    // (hit zones are left out: they depend on the angle the missile comes from)
    const said = fight(spec(h).weapons[0], { ...T, zones: [] }, spec(h)).shots;
    ok(said === hits, `the wiki says a ${spec(u).ids[1 - side]} dies from ${said} missiles, not ${hits}`);
    for (let i = 1; i < s.at.length; i++) ok(s.at[i] - s.at[i - 1] > 2.7, 'missiles come faster than every 3 seconds');
  }

  // it only hits aircraft in the air: not soldiers, tanks or helicopters on the ground. Nor what is too near or far
  {
    const m = field(),
      h = site(m),
      T = spec(h);
    add(m, 1, 'tank', 200, 0);
    add(m, 1, 'squad', 0, 200);
    const near = add(m, 1, 'heli', T.closest - 30, 0),
      far = add(m, 1, 'heli', T.weapons[0].range + 60, 100),
      down = add(m, 1, 'heli', 300, -200);
    idle(add(m, 0, 'heli', 350, 350)); // one of its own
    down.alt = 0;
    for (const u of m.units)
      if (u.side === 1) {
        u.left.fill(0);
        u.clip.fill(0);
        u.order = { kind: 'hold' };
      }
    const s = shots(m, h);
    for (let i = 0; i < 200; i++) {
      down.alt = 0; // it stands on the ground
      run(m, 0.1, s.hear);
    }
    ok(!s.n, `it fired ${s.n} times at what it must not hit`);
    ok(near.health === spec(near).health && far.health === spec(far).health, 'something out of reach was hit');
  }

  // the drawn launcher turns at its own speed, also when a target passes exactly behind it
  {
    let at = swing(undefined, Math.PI - 0.05, 1 / 60),
      most = 0;
    for (let i = 0; i < 300; i++) {
      const was = at;
      at = swing(at, -Math.PI + 0.05, 1 / 60);
      most = Math.max(most, Math.abs(at - was));
    }
    ok(most < 2 && Math.abs(at + 110) < 0.1, `the launcher turns ${most.toFixed(0)} degrees in one frame, and ends at ${at}`);
  }

  // four missiles, then it is out. The crew loads four new ones in 40 seconds, at no cost
  {
    const m = field(),
      h = site(m),
      T = spec(h),
      s = shots(m, h),
      us = [0, 1, 2, 3, 4, 5].map(i => add(m, 1, 'heli', 500, -150 + i * 60)),
      money = m.sides[0].money;
    for (const u of us) {
      u.health = 1e9; // it stays up, so the site fires all it has
      u.left.fill(0);
      u.clip.fill(0);
      u.order = { kind: 'hold' };
    }
    let out = 0,
      full = 0;
    run(m, 80, e => {
      s.hear(e);
      if (e.kind === 'out' && e.id === h.id && !out) out = m.t;
      if (e.kind === 'full' && e.id === h.id && !full) full = m.t;
    });
    const first = s.at.filter(t => t <= out);
    ok(first.length === 4, `${first.length} missiles before it was out`);
    ok(Math.abs(full - out - T.load) < 1, `new missiles after ${(full - out).toFixed(0)} seconds`);
    ok(s.n > 4 && !s.at.some(t => t > out && t < full), 'it fires while the crew loads, or never again');
    ok(m.sides[0].money === money, 'new missiles cost money');
  }

  // without power it does nothing, and its radar finds nothing
  {
    const m = field(),
      h = add(m, 0, 'sam', 0, 0),
      u = add(m, 1, 'heli', 500, 0),
      s = shots(m, h);
    u.order = { kind: 'hold' };
    u.left.fill(0);
    u.clip.fill(0);
    run(m, 20, s.hear);
    ok(!s.n && u.seen[0] < 0, 'it works without power');
    h.left[0] = 0;
    run(m, spec(h).load + 5);
    ok(!h.left[0], 'the crew loads without power');
  }

  // not without power, half built or through a hill, also when somebody else on its side sees the aircraft
  for (const why of ['', 'without power', 'half built', 'through a hill']) {
    const m = field(),
      h = why === 'without power' ? add(m, 0, 'sam', 0, 0) : site(m),
      u = add(m, 1, 'heli', 500, 0),
      s = shots(m, h);
    if (why === 'half built') h.built = 0.5;
    if (why === 'through a hill') m.tall = x => (x > 240 && x < 270 ? 200 : 0);
    idle(u, add(m, 0, 'tank', 500, 60));
    run(m, 10, s.hear);
    ok(!why === s.n > 0, why ? `it fires ${why}` : 'it does not fire with a friend next to the target');
  }

  // nor at an aircraft that nobody on its side has seen yet
  {
    const m = field(),
      h = site(m);
    add(m, 1, 'heli', 500, 0);
    sites(m);
    ok(!h.target, 'it takes an aircraft that nobody has seen');
  }

  // no second missile while the first will do. With nothing left to shoot at, it loads what it has fired
  {
    const m = field(),
      h = site(m),
      u = add(m, 1, 'heli', 850, 0),
      s = shots(m, h);
    idle(u);
    run(m, 20, s.hear);
    ok(!alive(u) && s.n === 1, `${s.n} missiles for one helicopter`);
    run(m, spec(h).load);
    ok(h.left[0] === spec(h).weapons[0].carried, 'it does not load again when only some are gone');
  }

  // it takes the nearest, stays on it when another comes nearer, and locks on again before it fires at the next
  {
    const m = field(),
      h = site(m),
      far = add(m, 1, 'heli', 800, 0),
      first = add(m, 1, 'heli', 500, 100),
      locked = {};
    let early = 0;
    const hear = e => {
      if (e.kind === 'lock') locked[e.id] = m.t;
      if (e.kind === 'shot' && e.from === h.id && !(m.t - locked[e.to] > spec(h).lock - 0.15)) early++;
    };
    idle(far, first);
    run(m, 1, hear);
    ok(h.target === first.id, 'it does not take the nearest aircraft');
    idle(add(m, 1, 'heli', 250, -100));
    run(m, 0.6, hear);
    ok(h.target === first.id, 'it leaves its target for a nearer one');
    run(m, 20, hear);
    idle(add(m, 1, 'heli', 600, 0)); // one that comes when it has nothing to shoot at
    run(m, 5, hear);
    ok(!early, `${early} missiles without a new lock and warning`);
  }

  // badly damaged, its radar reaches less far
  {
    const m = field(),
      h = site(m),
      T = spec(h),
      u = add(m, 1, 'heli', 700, 0),
      s = shots(m, h);
    u.order = { kind: 'hold' };
    u.left.fill(0);
    u.clip.fill(0);
    h.health = T.health * 0.4;
    ok(cover(h) === T.damagedRange, 'a damaged site reaches as far as a whole one');
    run(m, 10, s.hear);
    ok(!s.n, 'a damaged site fires as far as a whole one');
  }

  // the player can name which aircraft it takes first, but only aircraft
  {
    const m = field(),
      h = site(m),
      near = add(m, 1, 'heli', 300, 0),
      far = add(m, 1, 'heli', 700, 0),
      tank = add(m, 1, 'tank', 250, 100);
    for (const u of [near, far, tank]) {
      u.left.fill(0);
      u.clip.fill(0);
      u.order = { kind: 'hold' };
    }
    order(m, 0, { kind: 'attack', ids: [h.id], target: tank.id });
    let no = '';
    run(m, 0.1, e => e.kind === 'no' && (no = e.why));
    ok(/aircraft/.test(no), 'a site can be told to shoot a tank');
    order(m, 0, { kind: 'attack', ids: [h.id], target: far.id });
    let first = 0;
    run(m, 20, e => {
      if (e.kind === 'shot' && !first) first = e.to;
    });
    ok(first === far.id, 'it does not take the aircraft that was named first');
  }

  // the computer builds one once it has seen an enemy aircraft, and not before. Easy never does
  for (const [level, air, want] of [
    ['normal', false, false],
    ['normal', true, true],
    ['hard', true, true],
    ['easy', true, false],
  ]) {
    const m = riverMatch({ seed: 'site', money: 60000 }),
      home = m.units.find(u => u.side === 1 && u.type === 'centre'),
      ai = makeEnemy(m, 1, level);
    if (air) {
      const u = add(m, 0, 'heli', home.x + 120, home.z);
      u.order = { kind: 'hold' };
      u.health = 1e9;
      u.left.fill(0);
      u.clip.fill(0);
    }
    for (let i = 0; i < 3000 && !m.units.some(u => u.type === 'sam'); i++) {
      ai();
      step(m);
      m.events.length = 0;
    }
    ok(
      m.units.some(u => u.type === 'sam' && u.side === 1) === want,
      `${level}, ${air ? 'after' : 'before'} it saw aircraft: ${want ? 'no site' : 'a site'}`,
    );
  }

  // its planes do not go for what a site it knows about covers, and goes home when nothing else is left to attack
  {
    const m = field(),
      centres = [add(m, 1, 'centre', 300, 1000), add(m, 0, 'centre', 0, -1000)],
      field1 = add(m, 1, 'airfield', 0, 1000),
      h = site(m, 0, 0, -600),
      covered = add(m, 0, 'tank', 0, -400),
      free = add(m, 0, 'tank', 0, 350), // 950 m from the site: just outside its range
      giant = add(m, 1, 'giant', 0, 800),
      heli = add(m, 0, 'heli', 100, -400),
      jet = add(m, 1, 'jet', 200, 900);
    void centres;
    idle(heli);
    aloft(jet);
    m.over = null; // the computer player gives no orders in a battle that is over
    field1.size = 4; // it has the big hall
    aloft(giant);
    giant.fuel = 1000;
    covered.seen[1] = free.seen[1] = heli.seen[1] = h.seen[1] = Infinity;
    for (const t of [covered, free]) t.order = { kind: 'hold' };
    const ai = makeEnemy(m, 1, 'normal'),
      think = n => {
        for (let i = 0; i < n * 10; i++) {
          ai();
          step(m);
          m.events.length = 0;
        }
      };
    think(3);
    ok(jet.order.kind === 'circle', `its jet goes for a helicopter that a site covers: ${jet.order.kind}`);
    ok(giant.order.target === free.id, `its heavy plane does not pick the target that no site covers: ${giant.order.kind}`);
    for (let i = 0; i < 120 && alive(free); i++) think(1); // the plane destroys it itself
    ok(!alive(free), 'its heavy plane does not destroy the tank outside the range');
    think(150);
    ok(alive(giant) && onGround(giant), 'its heavy plane hangs about until a site shoots it down');
    ok(!covered.health || covered.health === spec(covered).health, 'it attacks what a site covers');
  }

  // balance: one site does not make planes useless, and two do not either. Turning away on the warning saves planes
  const [one, two] = [raid(1), raid(2)],
    pair = ['jet', 'jet'],
    [stay, away] = [raid(1, false, pair), raid(1, true, pair)];
  ok(
    one.through >= one.of * 0.6 && two.through >= two.of * 0.4,
    `planes through: ${one.through} of ${one.of} against one site, ${two.through} against two`,
  );
  ok(one.alive < one.of && two.through < one.through, 'a site makes no difference, or a second one does not');
  ok(away.alive > stay.alive, `turning away saves nothing: ${away.alive} alive against ${stay.alive}`);
  return er;
}

// Jets and a heavy plane fly at a building behind one or two sites, in several battles. through: how many got to it.
// turns: they turn for home when they are warned
export function raid(sites, turns = false, wave = ['jet', 'jet', 'jet', 'jet'], seeds = 6, from = 1150) {
  let through = 0,
    live = 0,
    of = 0;
  for (let k = 0; k < seeds; k++) {
    const m = field('raid' + k);
    for (let i = 0; i < sites; i++) site(m, 0, i ? 80 : 0, i ? 120 : 0);
    const us = wave.map((type, i) => plane(m, 1, type, from + i * 45, (i - (wave.length - 1) / 2) * 70, -900, 0));
    for (const u of us) {
      u.left.fill(0);
      u.clip.fill(0);
      u.fuel = 1000;
    }
    const got = new Set(),
      home = e => {
        const u = turns && e.kind === 'lock' && us.find(u => u.id === e.id);
        if (u) u.order = { kind: 'move', x: from + 300, z: u.z };
      };
    for (let i = 0; i < 700; i++) {
      step(m);
      for (const e of m.events.splice(0)) home(e);
      for (const u of us) if (alive(u) && hypot(u.x, u.z) < 150) got.add(u.id);
    }
    of += us.length;
    through += got.size;
    live += us.filter(alive).length;
  }
  return { through, alive: live, of };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === 'numbers') {
    for (const [name, wave] of [
      ['4 jets', ['jet', 'jet', 'jet', 'jet']],
      ['2 jets', ['jet', 'jet']],
      ['6 jets', ['jet', 'jet', 'jet', 'jet', 'jet', 'jet']],
      ['1 heavy plane', ['giant']],
      ['2 heavy planes', ['giant', 'giant']],
    ])
      for (const n of [0, 1, 2, 3]) {
        const a = raid(n, false, wave, 20),
          b = raid(n, true, wave, 20);
        console.log(
          `${name}, ${n} site(s): ${((a.through / a.of) * 100).toFixed(0)}% reach the target, ${((a.alive / a.of) * 100).toFixed(0)}% live. Turning away on the warning: ${((b.alive / b.of) * 100).toFixed(0)}% live`,
        );
      }
  }
  const er = test();
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
