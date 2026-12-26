// Tests shots in the air: that they reach their range and no further, hit what they are aimed at, stop at what is in
// the way, and that nobody drives closer by itself. npm run check runs it. Alone: node tools/shots.mjs
import { riverMatch } from '../core/game/river.js';
import { step, order, alive, spawn, best } from '../core/game/match.js';
import { spec, SPECS, HIT } from '../core/game/rules.js';
import { launch, pull, reach } from '../core/game/ballistics.js';
import { skin } from '../core/game/zones.js';
import { pathToFileURL } from 'node:url';

export function test(say = () => {}) {
  const er = [],
    ok = (c, m) => c || er.push(m),
    far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  // the river battle's rules on flat, open ground with nothing on it
  const field = () => {
      const m = riverMatch({ seed: 'shots' });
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
      return m;
    },
    add = (m, side, type, x, z = 0, turn = side ? Math.PI : 0) => spawn(m, { side, type, x, z, turn }),
    // both see each other, and the target takes everything and does nothing
    dummy = u => {
      u.health = 1e9;
      u.left.fill(0);
      u.clip.fill(0);
      u.order = { kind: 'hold' };
      return u;
    },
    run = (m, seconds, each = () => 0) => {
      for (let i = 0; i < seconds * 10; i++) {
        for (const u of m.units) if (u.health > 1e8) u.seen[1 - u.side] = m.t;
        step(m);
        for (const e of m.events.splice(0)) each(e);
      }
    };

  // told to fire at something far beyond its range: it stands still, fires, and everything lands short
  for (const [type, foe] of [
    ['tank', 'tank'],
    ['carrier', 'tank'],
    ['squad', 'squad'],
    ['rocket', 'tank'],
    ['air', 'heli'],
    ['heli', 'tank'],
  ])
    for (const side of [0, 1]) {
      const m = field(),
        u = add(m, side, type, -300, 0, 0),
        t = dummy(add(m, 1 - side, foe, 0)),
        R = reach(u, t),
        id = spec(u).ids[side];
      t.x = -300 + R * 1.4;
      const at = [u.x, u.z],
        all = u.left.slice();
      order(m, side, { kind: 'attack', ids: [u.id], target: t.id });
      let n = 0,
        least = 1e9,
        most = 0,
        told = false;
      run(m, 10, e => {
        if (e.kind === 'no') told ||= /Too far/.test(e.why);
        if (e.kind !== 'land' || e.by !== u.id) return;
        n++;
        const d = Math.hypot(e.x - at[0], e.z - at[1]);
        least = Math.min(least, d);
        most = Math.max(most, d);
        ok(!e.hit, `${id} hits a target at 1.4 times its range`);
      });
      say(`${id}: range ${R}, ${n} shots land at ${least.toFixed(0)} to ${most.toFixed(0)} m`);
      ok(n, `${id} doesn't fire at a target that is too far away`);
      ok(
        most < R * 1.12 && least > R * 0.85,
        `${id} has a range of ${R} m, but its shots land at ${least.toFixed(0)} to ${most.toFixed(0)} m`,
      );
      ok(Math.hypot(u.x - at[0], u.z - at[1]) < 1, `${id} drives closer by itself`);
      ok(told, `nobody is told that ${id} is too far away`);
      ok(
        u.left.some((v, i) => v < all[i]),
        `${id} fires short without using ammunition`,
      );
      ok(
        spec(u).weapons.filter((w, i) => u.left[i] < all[i]).length === 1,
        `${id} fires more than its longest weapon at something too far away`,
      );
    }

  // too far away with a hill in between: it drives on until it has a clear line, and only then fires
  {
    const m = field(),
      u = add(m, 0, 'tank', -300),
      t = dummy(add(m, 1, 'tank', 300)),
      why = [];
    let n = 0,
      blind = 0;
    m.tall = x => (Math.abs(x) < 30 ? 60 : 0);
    order(m, 0, { kind: 'attack', ids: [u.id], target: t.id });
    run(m, 60, e => {
      if (e.kind === 'no') why.push(e.why);
      if (e.kind === 'shot') {
        n++;
        if (u.x < -31) blind++;
      }
    });
    ok(n && !blind && !why.length, `behind a hill: ${n} shots, ${blind} into it, and the player reads "${why}"`);
  }

  // without an order it leaves what is out of range alone, also when it is being hit
  {
    const m = field(),
      u = add(m, 0, 'tank', 0),
      t = dummy(add(m, 1, 'heli', 0));
    t.x = 900;
    const f = dummy(add(m, 1, 'tank', spec(u).weapons[0].range + 40));
    let n = 0;
    run(m, 20, e => {
      u.hurt = m.t;
      u.by = f.id;
      n += e.kind === 'shot';
    });
    ok(!n && Math.hypot(u.x, u.z) < 1 && u.order.kind === 'idle', 'an idle tank goes after something it cannot reach');
    // and once it is in range it fires by itself
    f.x = spec(u).weapons[0].range - 20;
    run(m, 15, e => (n += e.kind === 'shot'));
    ok(n > 0, 'an idle tank does not fire at a target in range');
    // attack-move still travels, stops in range and fights
    f.x = 900;
    order(m, 0, { kind: 'advance', ids: [u.id], x: 900, z: 0 });
    run(m, 90);
    const d = far(u, f);
    ok(
      d < spec(u).weapons[0].range && d > spec(u).weapons[0].range - 60 && f.health < 1e9,
      `attack-move ended ${d.toFixed(0)} m from the enemy`,
    );
    // what it can't hurt, it leaves alone
    const q = dummy(add(m, 1, 'heli', 100, 100)),
      g = add(m, 0, 'tank', 0, 100);
    let why = '';
    order(m, 0, { kind: 'attack', ids: [g.id], target: q.id });
    run(m, 1, e => e.kind === 'no' && (why = e.why));
    ok(!best(g, q) && g.order.kind === 'idle' && why, 'a tank takes an order to fire at a helicopter');
  }

  // how many hit, near and at the end of the range, standing and moving. Every weapon that is used in the battle
  let worst = 1;
  for (const [type, foe] of [
    ['tank', 'tank'],
    ['tank', 'squad'],
    ['carrier', 'carrier'],
    ['squad', 'squad'],
    ['rocket', 'tank'],
    ['heli', 'tank'],
    ['air', 'heli'],
  ])
    for (const [part, speed] of [
      [0.3, 0],
      [0.98, 0],
      [0.45, 6],
    ]) {
      const m = field(),
        u = add(m, 0, type, 0, 0, 0),
        t = dummy(add(m, 1, foe, 100, 0, Math.PI / 2));
      spec(u).weapons.forEach((w, i) => {
        if (!w.damage[skin(t)]) return;
        const N = 200;
        let hit = 0;
        const want = (speed ? HIT.moving : HIT.still) * (part < 0.5 ? 1 : 1 - (1 - HIT.far) * (part * 2 - 1));
        for (let k = 0; k < N; k++) {
          t.x = w.range * part;
          t.z = 0;
          t.speed = speed;
          m.flying.length = 0;
          u.left.fill(0); // only the shot under test
          launch(m, u, t, i, 1);
          for (let s = 0; s < 80 && m.flying.length; s++) {
            t.speed = 0;
            t.z -= speed * 0.1;
            u.x = u.z = 0;
            step(m);
            for (const e of m.events.splice(0)) hit += e.kind === 'land' && e.hit === t.id;
          }
        }
        worst = Math.min(worst, hit / N / want);
        ok(
          Math.abs(hit / N - want) < 0.1,
          `${spec(u).ids[0]}, ${w.name}: ${((hit / N) * 100).toFixed(0)}% hit at ${part} of the range${speed ? ', moving' : ''}, not ${(want * 100).toFixed(0)}%`,
        );
      });
    }
  say(`hits against what the numbers say, at worst: ${worst.toFixed(2)}`);

  // what is in the way: a hill, another enemy, and never a friend
  {
    const m = field(),
      u = add(m, 0, 'tank', 0),
      t = dummy(add(m, 1, 'tank', 200)),
      mid = dummy(add(m, 1, 'carrier', 185)),
      pal = add(m, 0, 'carrier', 150);
    u.left.fill(0);
    pal.left.fill(0);
    const was = m.random;
    m.random = () => 0.5;
    const one = () => {
      let l;
      launch(m, u, t, 0, 1);
      for (let i = 0; i < 60 && m.flying.length; i++) {
        step(m);
        for (const e of m.events.splice(0)) if (e.kind === 'land') l = e;
      }
      return l;
    };
    ok(
      one()?.hit === mid.id && pal.health === spec(pal).health,
      'a shell does not hit the vehicle in front of its target',
    );
    mid.x = 600;
    ok(one()?.hit === t.id, 'a shell misses a target with nothing in the way');
    // a miss, stopped by a wall of rock
    m.random = () => 0.999;
    m.tall = x => (x > 90 && x < 110 ? 30 : 0);
    const l = one();
    ok(l && !l.hit && l.x > 80 && l.x < 112, 'a shot that misses goes through a hill');
    m.random = was;
  }

  // a missile follows a target that turns away, and gives up on one that outruns it
  {
    const m = field(),
      u = add(m, 0, 'air', 0),
      t = dummy(add(m, 1, 'heli', 400)),
      i = spec(u).weapons.findIndex(w => w.kind === 'missile');
    u.left.fill(0);
    m.random = () => 0.5;
    const chase = v => {
      t.x = 400;
      t.z = 0;
      launch(m, u, t, i, 1);
      let l;
      for (let s = 0; s < 150 && m.flying.length; s++) {
        t.x += v * 0.1;
        t.z += Math.abs(v) * 0.05;
        step(m);
        for (const e of m.events.splice(0)) if (e.kind === 'land') l = e;
      }
      return l;
    };
    ok(chase(35)?.hit === t.id, 'a missile loses a helicopter that turns away');
    ok(chase(290) && !m.flying.length && alive(t), 'a missile never burns out');
  }

  // a jet that has taxied still has its list of taxi pieces in `way`, empty by now. Guns lead along its nose all the same
  {
    const m = field(),
      u = add(m, 0, 'air', 0),
      t = add(m, 1, 'jet', 250, 0, Math.PI / 2),
      i = spec(u).weapons.findIndex(w => w.kind !== 'missile' && w.damage.air);
    m.random = () => 0.5; // none of these shots misses
    Object.assign(t, { alt: 40, speed: 70, way: [] });
    const f = launch(m, u, t, i, 1),
      off = Math.hypot(f.end[0] - t.x, f.end[2] - (t.z - t.speed * f.time));
    ok(off < 8, `guns lead ${off.toFixed(0)} m beside a jet that has taxied`);
    // still rolling, on taxi pieces as planes.js makes them: nose first, then tail first
    for (const back of [false, true]) {
      Object.assign(t, { alt: 0, speed: 8, way: [{ pts: [], back }] });
      const f = launch(m, u, t, i, 1),
        off = Math.hypot(f.end[0] - t.x, f.end[2] - (t.z - (back ? -1 : 1) * t.speed * f.time));
      ok(off < 1, `guns lead ${off.toFixed(1)} m beside a jet that rolls ${back ? 'tail' : 'nose'} first`);
    }
  }

  for (const S of SPECS)
    for (const T of Object.values(S))
      for (const w of T.weapons || [])
        ok(w.kind === 'missile' || (Number.isFinite(pull(w)) && pull(w) > 0), `${T.ids}: ${w.name} has no pull`);
  return er;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test(console.log);
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
