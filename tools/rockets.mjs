// Tests the rocket upgrade of the rifle squads with the battle's own rules, without drawing. npm run check runs it. Alone: node tools/rockets.mjs
import { riverMatch } from '../core/game/river.js';
import { step, order, spawn } from '../core/game/match.js';
import { spec, SPECS, UPGRADES, REARM, LEVELS } from '../core/game/rules.js';
import { at } from '../core/game/base.js';
import { full, least } from '../core/game/ammo.js';
import { locked } from '../core/game/kit.js';
import { launch } from '../core/game/ballistics.js';
import { makeEnemy } from '../core/game/enemy.js';
import { pathToFileURL } from 'node:url';

export function test(say = () => {}) {
  const er = [],
    ok = (c, m) => c || er.push('rockets: ' + m),
    near = (a, b, by) => Math.abs(a - b) <= by,
    R = 1, // the rocket is the second weapon of a rifle squad
    gun = side => SPECS[side].squad.weapons[R];
  // flat, open ground with nothing on it, far from both bases
  const field = (bought = [0, 1]) => {
      const m = riverMatch({ seed: 'rockets' });
      m.height = m.tall = () => 0;
      m.over = {};
      m.obstacles.clear();
      Object.assign(m.nav, {
        free: () => true,
        solid: () => false,
        wall: () => false,
        near: (who, x, z) => [x, z],
        pocket: () => false,
      });
      for (const s of bought) m.sides[s].has.add('rockets');
      return m;
    },
    add = (m, side, type, x, z = 0, turn = side ? Math.PI : 0) => spawn(m, { side, type, x, z, turn }),
    // takes everything and does nothing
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
    },
    // when, what and who fires over some seconds
    shots = (m, u, seconds) => {
      const l = [];
      run(m, seconds, e => e.kind === 'shot' && e.from === u.id && l.push({ t: m.t, ...e }));
      return l;
    };

  // bought at the barracks for the price in data.js, once, for the whole side and nobody else
  for (const side of [0, 1]) {
    const m = riverMatch({ seed: 'rockets' }),
      c = m.units[side],
      put = (type, a, b) => {
        const [x, z] = at(c, a, b),
          h = spawn(m, { side, type, x, z, turn: c.turn });
        m.nav.block(x, z, ...spec(h).house, h.turn, h.id);
        return h;
      },
      b = put('barracks', 0, 60),
      S = m.sides[side],
      U = UPGRADES.rockets,
      us = add(m, side, 'squad', b.x + 60, b.z),
      foe = add(m, 1 - side, 'squad', 0),
      wait = s => {
        for (const t = m.t; m.t - t < s; ) step(m);
      };
    put('power', 0, -60);
    ok(us.left[R] === 0 && full(us) && least(us) === 1, 'a squad without the upgrade carries rockets, or looks short of them');
    S.money = U.cost - 1;
    order(m, side, { kind: 'train', from: b.id, type: 'rockets' });
    step(m);
    ok(!b.queue.length && S.money === U.cost - 1, 'the upgrade can be bought without enough supplies');
    S.money = 1e4;
    for (let i = 0; i < 2; i++) order(m, side, { kind: 'train', from: b.id, type: 'rockets' });
    wait(U.time - 1);
    ok(S.money === 1e4 - U.cost, `it costs $${1e4 - S.money}, not $${U.cost}`);
    ok(locked(us, gun(side)), 'the squads have rockets before the upgrade is ready');
    wait(2);
    const all = gun(side).carried * gun(side).by;
    ok(us.left[R] === all && full(us), `a squad in the field got ${us.left[R]} rockets, not ${all}`);
    ok(add(m, side, 'squad', b.x + 80, b.z).left[R] === all, 'a new squad comes without rockets');
    ok(foe.left[R] === 0 && locked(foe, gun(1 - side)), 'the enemy got the upgrade too');
    const n = spec(us).upgrades.find(u => u.name === U.name);
    ok(n?.price === U.cost, "the price on the unit's page is not the price in the battle");
    // used up, then filled again at the barracks like everything else
    us.left[R] = us.clip[R] = 0;
    ok(!full(us) && least(us) === 0, 'a squad without rockets looks full');
    [us.x, us.z] = at(b, 18, 0);
    order(m, side, { kind: 'rearm', ids: [us.id] });
    let began = 0;
    for (let i = 0; i < 900 && !full(us); i++) {
      step(m);
      if (us.fed) began ||= m.t;
    }
    ok(full(us) && us.clip[R] === gun(side).by && near(m.t - began, REARM.infantry, 1.5), 'a squad does not get new rockets at the barracks');
  }

  for (const side of [0, 1]) {
    const w = gun(side);
    // not bought: no rockets, and it can't hurt a tank
    {
      const m = field([1 - side]),
        u = add(m, side, 'squad', 0, 0, 0),
        t = dummy(add(m, 1 - side, 'tank', 100));
      let why = '';
      order(m, side, { kind: 'attack', ids: [u.id], target: t.id });
      run(m, 5, e => e.kind === 'no' && (why = e.why));
      ok(why && t.health === 1e9, 'a squad without the upgrade fires at a tank');
    }
    // two rockets, one after the other, from two men. Then both load. After four there are none left
    {
      const m = field(),
        u = add(m, side, 'squad', 0, 0, 0),
        t = dummy(add(m, 1 - side, 'tank', 100)),
        l = shots(m, u, 60),
        gap = (a, b) => l[b]?.t - l[a]?.t;
      say(`${w.name}: ${l.map(s => `${s.t.toFixed(1)} s, man ${s.man}`).join('; ')}`);
      ok(l.length === w.carried * w.by && l.every(s => s.shot === 'rocket'), `${l.length} rockets fired at a tank, not ${w.carried * w.by}`);
      ok(near(gap(0, 1), w.pause, 0.21) && near(gap(1, 2), w.reload, w.reload * 0.09 + 0.2), 'the two launchers do not fire together and then load');
      ok(l.map(s => s.man).join() === '0,1,0,1', `they are fired by ${l.map(s => s.man)}`);
      ok(t.health < 1e9 && !u.left[R], 'the rockets do no damage');
    }
    // rockets at the tank first, rifles at the soldiers while the launchers are loaded. Never a rocket at a soldier
    {
      const m = field(),
        u = add(m, side, 'squad', 0, 0, 0),
        t = dummy(add(m, 1 - side, 'tank', 120, -20)),
        s = dummy(add(m, 1 - side, 'squad', 100, 20)),
        l = shots(m, u, 15),
        at = (to, k) => l.filter(e => e.to === to.id && e.shot === k).length;
      ok(at(t, 'rocket') === 2 && at(s, 'bullet') > 5, `${at(t, 'rocket')} rockets at the tank and ${at(s, 'bullet')} bursts at the soldiers`);
      ok(!at(s, 'rocket') && !at(t, 'bullet'), 'rockets go to soldiers, or bullets to a tank');
    }
    // buildings too
    {
      const m = field(),
        u = add(m, side, 'squad', 0, 0, 0),
        h = dummy(add(m, 1 - side, 'power', 100)),
        l = shots(m, u, 4);
      ok(l.filter(e => e.to === h.id && e.shot === 'rocket').length === 2, 'no rockets at a building');
    }
    // one man left has one launcher: he reloads after every rocket. With two left there are still two
    for (const [men, gap] of [
      [1, w.reload],
      [2, w.pause],
    ]) {
      const m = field(),
        u = add(m, side, 'squad', 0, 0, 0);
      dummy(add(m, 1 - side, 'tank', 100));
      u.health = men * 100;
      const l = shots(m, u, 50);
      ok(near(l[1]?.t - l[0]?.t, gap, gap * 0.09 + 0.21), `${men} men left: ${(l[1]?.t - l[0]?.t).toFixed(1)} s between two rockets, not ${gap}`);
      ok(l.every(s => s.man < men), 'a dead man fires a rocket');
    }
    // it doesn't fire while it runs, but stops for a tank on an attack-move
    {
      const m = field(),
        u = add(m, side, 'squad', 0, 0, 0);
      dummy(add(m, 1 - side, 'tank', 100, 60));
      order(m, side, { kind: 'move', ids: [u.id], x: 60, z: 0 });
      ok(!shots(m, u, 12).length, 'a squad fires rockets while it runs');
      order(m, side, { kind: 'advance', ids: [u.id], x: 200, z: 0 });
      ok(shots(m, u, 8).length > 0 && u.x < 100, 'an attack-move does not stop to fire rockets');
    }
    // a rocket doesn't steer: its way over the ground is a straight line, it is pulled down, and a tank that drives off is missed
    {
      const m = field(),
        u = add(m, side, 'squad', 0, 0, 0),
        t = dummy(add(m, 1 - side, 'tank', 140));
      m.random = () => 0.5;
      u.left.fill(0); // only the one under test
      const f = launch(m, u, t, R, 1);
      let bent = 0,
        top = 0,
        hit = false;
      t.x += 1; // the first step is still aimed well
      for (let i = 0; i < 40 && m.flying.length; i++) {
        t.z += 4;
        step(m);
        bent = Math.max(bent, Math.abs(f.z));
        top = Math.max(top, f.y);
        for (const e of m.events.splice(0)) hit ||= e.kind === 'land' && e.hit === t.id;
      }
      ok(bent < 0.01 && !hit, `a rocket steers ${bent.toFixed(1)} m after a tank that drives off`);
      ok(f.g > 0 && top > 1.6, 'a rocket is not pulled down');
    }
    // too far away, it falls short
    {
      const m = field(),
        u = add(m, side, 'squad', 0, 0, 0),
        t = dummy(add(m, 1 - side, 'tank', w.range * 1.4)),
        d = [];
      order(m, side, { kind: 'attack', ids: [u.id], target: t.id });
      run(m, 6, e => e.kind === 'land' && d.push(Math.hypot(e.x, e.z)));
      ok(d.length === 2 && d.every(x => near(x, w.range, w.range * 0.12)), `fired too far, rockets land at ${d.map(x => x.toFixed(0))} m`);
    }
  }
  ok(['range', 'reload', 'by', 'carried', 'ready'].every(k => gun(0)[k] === gun(1)[k]) && JSON.stringify(gun(0).damage) === JSON.stringify(gun(1).damage), 'the two sides do not get the same');

  // the computer player buys it once it has some squads, and pays
  for (const how of Object.keys(LEVELS)) {
    const m = riverMatch({ seed: 'rockets' }),
      c = m.units[1],
      S = m.sides[1],
      put = (type, a, b) => spawn(m, { side: 1, type, x: at(c, a, b)[0], z: at(c, a, b)[1], turn: c.turn });
    put('barracks', 0, 60);
    put('power', 0, -60);
    put('supply', 60, 40);
    for (let i = 0; i < 3; i++) put('truck', 40, -30 + i * 9);
    for (let i = 0; i < 4; i++) put('squad', 50, -10 + i * 9);
    S.money = 2e4;
    S.has.add('flags');
    const think = makeEnemy(m, 1, how);
    for (let i = 0; i < 1200 && !S.has.has('rockets'); i++) {
      think();
      step(m);
    }
    ok(S.has.has('rockets'), `the computer on ${how} never buys rockets`);
  }
  return er;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test(console.log);
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
