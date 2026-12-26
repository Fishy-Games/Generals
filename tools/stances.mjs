// Tests what units do without an order: stances, medics who go to the hurt, and engineers who go to damaged vehicles. Also that a
// group looks the way it was told to, that a helicopter in a fight goes where it is told, and that vehicles leave the war factory for good.
// npm run check runs it. Alone: node tools/stances.mjs
import { pathToFileURL } from 'node:url';
import { riverMatch } from '../core/game/river.js';
import { step, order, spawn, wrap, alive } from '../core/game/match.js';
import { spec } from '../core/game/rules.js';
import { fits } from '../core/game/base.js';
import { stanceOf, NEAR } from '../core/game/stance.js';

export function test(say = () => {}) {
  const er = [],
    ok = (c, why) => c || er.push(why),
    // open flat ground far from both bases. person: whether side 0 is played by a person
    fresh = (person = true) => {
      const m = riverMatch({ seed: 'stance', money: 50000 });
      m.height = () => 0;
      m.tall = () => 0;
      m.sides[0].person = person;
      return m;
    },
    [X, Z] = [-620, 0],
    add = (m, side, type, x, z, turn = 0) => {
      const [a, b] = spec({ side, type }).move === 'air' ? [X + x, Z + z] : m.nav.near(spec({ side, type }).move, X + x, Z + z);
      return spawn(m, { side, type, x: a, z: b, turn });
    },
    // an enemy that everybody sees, which stays and doesn't shoot
    target = (m, x, z, type = 'squad') => {
      const u = add(m, 1, type, x, z);
      u.order = { kind: 'hold' };
      u.left.fill(0);
      u.clip.fill(0);
      return u;
    },
    run = (m, most, until = () => false) => {
      const t = m.t;
      while (m.t - t < most && !until()) step(m);
      return m.t - t;
    },
    far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
    stance = (m, u, s) => order(m, 0, { kind: 'stance', ids: [u.id], stance: s });

  // in range, every stance but one fires, and none of them moves
  for (const s of ['', 'chase', 'guard', 'hold', 'quiet'])
    for (const type of ['tank', 'squad', 'rocket', 'carrier']) {
      const m = fresh(),
        u = add(m, 0, type, 0, 0),
        at = { x: u.x, z: u.z };
      target(m, 120, 0, type === 'rocket' ? 'tank' : 'squad').health = 1e6;
      if (s) stance(m, u, s);
      run(m, 12);
      ok(u.fired > 0 === (s !== 'quiet'), `${type}, ${s || 'usual'}: ${u.fired > 0 ? 'fires' : "doesn't fire"} at an enemy in range`);
      ok(far(u, at) < 3, `${type}, ${s || 'usual'}: moved ${far(u, at).toFixed(0)} m with an enemy in range`);
    }
  // a helicopter that is fighting goes where it is told, in every direction, shoots on the way, and stops when told to
  for (const [way, dx, dz] of [
    ['towards the enemy', 90, 0],
    ['to the left', 0, -200],
    ['to the right', 0, 200],
    ['away from the enemy', -200, 0],
  ]) {
    const m = fresh(),
      u = add(m, 0, 'heli', 0, 0),
      e = target(m, 140, 0, 'tank');
    u.alt = spec(u).height;
    e.health = 1e6;
    run(m, 5);
    ok(u.target === e.id, 'the helicopter does not fight, so its orders are not tested');
    const at = { x: u.x, z: u.z },
      shots = u.fired;
    order(m, 0, { kind: 'move', ids: [u.id], x: at.x + dx, z: at.z + dz });
    run(m, 3);
    ok(far(u, at) > 20, `a fighting helicopter told to go ${way} went ${far(u, at).toFixed(0)} m in 3 s`);
    const t = 3 + run(m, 30, () => u.order.kind !== 'move'),
      off = Math.hypot(u.x - at.x - dx, u.z - at.z - dz);
    ok(off < 8, `a fighting helicopter told to go ${way} is ${off.toFixed(0)} m from there after ${t.toFixed(0)} s`);
    if (dx < 0) ok(u.fired > shots, 'a helicopter that flies away from the enemy no longer shoots');
    order(m, 0, { kind: 'move', ids: [u.id], x: at.x, z: at.z });
    run(m, 2);
    order(m, 0, { kind: 'stop', ids: [u.id] });
    run(m, 5);
    ok(u.speed < 0.1, `a helicopter told to stop still flies at ${u.speed.toFixed(0)} m/s`);
  }
  // a little out of range: aggressive and defensive go, and defensive comes back and looks the way it did
  for (const [s, goes, back] of [
    ['chase', true, false],
    ['guard', true, true],
    ['hold', false, false],
    ['quiet', false, false],
  ]) {
    const m = fresh(),
      u = add(m, 0, 'squad', 0, 0, 2),
      R = Math.max(...spec(u).weapons.map(w => w.range)),
      at = { x: u.x, z: u.z },
      e = target(m, R + NEAR * 0.7, 0);
    stance(m, u, s);
    let most = 0;
    run(m, 60, () => {
      e.seen[0] = e.eyes[0] = m.t;
      most = Math.max(most, far(u, at));
      return !alive(e);
    });
    say(s, 'went', most.toFixed(0), 'm, enemy', alive(e) ? 'alive' : 'dead');
    ok(most > 10 === goes, `${s}: went ${most.toFixed(0)} m towards an enemy just out of range`);
    ok(!alive(e) === goes, `${s}: the enemy just out of range is ${alive(e) ? 'still alive' : 'dead'}`);
    if (!goes) continue;
    run(m, 45);
    ok(far(u, at) < 6 === back, `${s}: ends ${far(u, at).toFixed(0)} m from its place`);
    if (back) ok(Math.abs(wrap(u.turn - 2)) < 0.1, `${s}: does not look the way it did before`);
  }
  // too far for defensive, but not for aggressive
  for (const [s, goes] of [
    ['guard', false],
    ['chase', true],
  ]) {
    const m = fresh(),
      u = add(m, 0, 'squad', 0, 0),
      at = { x: u.x, z: u.z },
      e = target(m, 400, 0);
    stance(m, u, s);
    run(m, 15, () => ((e.seen[0] = e.eyes[0] = m.t), false));
    ok(far(u, at) > 10 === goes, `${s}: went ${far(u, at).toFixed(0)} m towards an enemy 400 m away`);
  }
  // an order comes before a stance. Hold fire still attacks when it is told to
  {
    const m = fresh(),
      u = add(m, 0, 'tank', 0, 0),
      e = target(m, 150, 0, 'tank');
    stance(m, u, 'quiet');
    run(m, 5);
    order(m, 0, { kind: 'attack', ids: [u.id], target: e.id });
    run(m, 12);
    ok(u.fired > 0, 'on hold fire, a tank ignores an order to attack');
    order(m, 0, { kind: 'stance', ids: [e.id], stance: 'quiet' });
    order(m, 0, { kind: 'stance', ids: [u.id], stance: 'constructor' });
    run(m, 0.2);
    ok(!e.stance && u.stance === 'quiet', 'a stance can be given to an enemy, or be nonsense');
    ok(stanceOf(add(m, 0, 'sniper', 0, 40)) === 'hold', 'a sniper goes after enemies by itself');
  }
  // the computer's units, and those in tests, do nothing by themselves
  {
    const m = fresh(false),
      u = add(m, 0, 'squad', 0, 0),
      at = { x: u.x, z: u.z },
      e = target(m, 240, 0);
    run(m, 10, () => ((e.seen[0] = e.eyes[0] = m.t), false));
    ok(far(u, at) < 1, 'a unit of the computer has a stance');
  }

  // a medic goes to a hurt squad, heals it, and comes back. It leaves alone who is too far, and who needs a hospital
  for (const [d, dead, helps] of [
    [45, 0, true],
    [100, 0, false],
    [45, 2, false],
  ]) {
    const m = fresh(),
      u = add(m, 0, 'medic', 0, 0),
      s = add(m, 0, 'squad', d, 0),
      at = { x: u.x, z: u.z },
      man = spec(s).health / spec(s).men;
    s.health -= dead ? dead * man : man * 0.6;
    s.stood = spec(s).men - dead;
    let near = 1e9;
    const took = run(m, 60, () => ((near = Math.min(near, far(u, s))), s.health >= spec(s).health - 0.5));
    if (helps) {
      say('a squad', d, 'm off was healed after', took.toFixed(0), 's');
      ok(took < 40, `a medic does not go to a hurt squad ${d} m away`);
      run(m, 40);
      ok(far(u, at) < 6, `a medic ends ${far(u, at).toFixed(0)} m from its place`);
    } else ok(far(u, at) < 3, `a medic goes to a squad ${d} m away with ${dead} men lost`);
  }
  // the barracks makes engineers, and they repair vehicles near them by themselves, for money
  ok(spec({ side: 0, type: 'barracks' }).makes.includes('engineer'), 'the barracks makes no engineers');
  for (const [d, money, helps] of [
    [45, 5000, true],
    [100, 5000, false],
    [45, 50, false],
  ]) {
    const m = fresh(),
      u = add(m, 0, 'engineer', 0, 0),
      v = add(m, 0, 'tank', d, 0),
      at = { x: u.x, z: u.z };
    m.sides[0].money = money;
    v.health *= 0.6;
    const took = run(m, 150, () => v.health >= spec(v).health - 0.5);
    if (helps) {
      say('a tank', d, 'm off was repaired after', took.toFixed(0), 's');
      ok(took < 149 && m.sides[0].money < money, `engineers don't repair a tank ${d} m away, or do it for nothing`);
    } else ok(far(u, at) < 3, `engineers go to a tank ${d} m away with $${money}`);
  }

  // a group looks the way it was told to, also when that order had to wait
  for (const later of [false, true]) {
    const m = fresh(),
      us = [0, 1, 2].map(i => add(m, 0, i ? 'tank' : 'squad', 0, i * 14)),
      ids = us.map(u => u.id);
    if (later) order(m, 0, { kind: 'move', ids, x: X + 40, z: Z });
    order(m, 0, { kind: 'move', ids, x: X + 80, z: Z, face: 1.8, queued: later });
    run(m, 1);
    run(m, 90, () => us.every(u => u.order.kind === 'idle' && u.settle === undefined && !u.todo.length && !u.speed));
    for (const u of us)
      ok(Math.abs(wrap(u.turn - 1.8)) < 0.1, `${later ? 'later, ' : ''}a ${u.type} told to look at 1.8 looks at ${u.turn.toFixed(2)}`);
  }

  // a unit sets off as soon as it is told to: at once, or after a quick turn when it looks the other way
  for (const type of ['tank', 'carrier', 'squad', 'heli'])
    for (const turn of [0, Math.PI / 2, Math.PI]) {
      const m = fresh(),
        u = add(m, 0, type, 0, 0, turn);
      run(m, 1);
      order(m, 0, { kind: 'move', ids: [u.id], x: X + 120, z: Z });
      // the route may leave at an angle, to go round something, so it is turned away from the route itself
      run(m, 0.1);
      const [x, z] = u.path[u.at];
      u.turn = Math.atan2(u.z - z, x - u.x) + turn;
      u.speed = 0;
      const took = run(m, 5, () => u.speed > 0.3),
        most = turn > 3 ? 1.5 : 0.3;
      ok(took <= most, `a ${type} that looks ${Math.round((turn * 180) / Math.PI)} degrees away sets off after ${took.toFixed(1)} s`);
    }

  // vehicles leave the war factory and never go back in, wherever they are to meet
  for (let k = 0; k < 8; k++)
    for (const [ahead, side] of [null, [-60, 0], [0, 40], [0, 0]].map(p => p || [null, 0])) {
      const m = riverMatch({ seed: 'g' + k, money: 90000 }),
        c = m.units[0],
        turn = (k * Math.PI) / 4;
      m.sides[0].oil = 90000;
      const put = type => {
          for (let r = 34; r < 240; r += 8)
            for (let a = 0; a < 24; a++) {
              const x = c.x + Math.cos((a * Math.PI) / 12 + k) * r,
                z = c.z + Math.sin((a * Math.PI) / 12 + k) * r;
              if (fits(m, 0, type, x, z, turn)) continue;
              const h = spawn(m, { side: 0, type, x, z, turn }),
                [l, w] = spec(h).house;
              m.nav.block(x, z, l + 3, w + 3, turn, h.id);
              return h;
            }
        },
        h = put('factory');
      for (const t of ['barracks', 'power', 'power']) put(t);
      const cs = Math.cos(turn),
        sn = Math.sin(turn),
        half = spec(h).house;
      if (ahead !== null)
        order(m, 0, { kind: 'rally', from: h.id, x: h.x + ahead * cs + side * sn, z: h.z - ahead * sn + side * cs });
      const had = m.units.length;
      order(m, 0, { kind: 'train', from: h.id, type: 'tank' });
      let left = false,
        back = false;
      run(m, 75, () => {
        const u = m.units[had];
        if (!u || u.legs?.length) return false;
        left = true;
        const f = (u.x - h.x) * cs - (u.z - h.z) * sn,
          s = (u.x - h.x) * sn + (u.z - h.z) * cs;
        back ||= Math.abs(f) < half[0] / 2 && Math.abs(s) < half[1] / 2;
        return back;
      });
      ok(left && !back, `a tank ${left ? 'goes back into' : 'never leaves'} the war factory ${k}, to meet at ${ahead}, ${side}`);
    }
  return er;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test((...a) => console.log(...a));
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
