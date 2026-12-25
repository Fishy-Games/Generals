// Tests machine gun teams pinning squads, and retreating, with the battle's own rules, without drawing. npm run check
// runs it. Alone: node tools/pin.mjs
import { riverMatch } from '../core/game/river.js';
import { step, order, alive, spawn } from '../core/game/match.js';
import { spec, TYPES, PIN, MONEY } from '../core/game/rules.js';
import { launch } from '../core/game/ballistics.js';
import { makeEnemy } from '../core/game/enemy.js';
import { pathToFileURL } from 'node:url';

export function test(say = () => {}) {
  const er = [],
    ok = (c, m) => c || er.push(m),
    far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
    about = (a, b, by) => Math.abs(a - b) <= by;
  // the river battle's rules on flat, open ground with nothing on it
  const field = (seed = 'pin') => {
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
      return m;
    },
    add = (m, side, type, x, z = 0, turn = side ? Math.PI : 0) => spawn(m, { side, type, x, z, turn }),
    heal = us => us.forEach(u => u.health > 0 && (u.health = spec(u).health)),
    // both sides see each other. Returns what happened. each: called after every step
    run = (m, seconds, each = () => 0) => {
      const got = [];
      for (let i = 0; i < Math.round(seconds * 10); i++) {
        for (const u of m.units) u.seen[1 - u.side] = m.t;
        step(m);
        const events = m.events.splice(0);
        got.push(...events);
        if (each(events)) break;
      }
      return got;
    },
    shots = (got, u) => got.filter(e => e.kind === 'shot' && e.from === u.id).length,
    // a machine gun team and a rifle squad, inside each other's range. Nobody dies
    pair = (side = 0, d = 130) => {
      const m = field(),
        g = add(m, side, 'mg', 0),
        t = add(m, 1 - side, 'squad', d);
      g.still = PIN.setup; // it has set up already
      return [m, g, t, () => heal([g, t])];
    };

  for (const side of [0, 1]) {
    ok(TYPES.barracks.makes.includes('mg'), 'the barracks does not train machine gun teams');
    const [m, g, t, well] = pair(side),
      id = spec(g).ids[side];
    // every field this module keeps is there from the start. One that is added later slows every step of the game
    for (const k of ['still', 'pinned', 'firedFrom', 'firedOn']) ok(k in t, `a new unit has no ${k} yet`);
    let first = 0,
      down = 0,
      fired = 0;
    run(m, 8, events => {
      well();
      for (const e of events) if (e.kind === 'shot' && e.from === g.id) first ||= m.t;
      if (t.pinned && !down) {
        down = m.t;
        fired = 0;
      } else if (down) fired += events.filter(e => e.kind === 'shot' && e.from === t.id).length;
    });
    ok(down && about(down - first, PIN.after, 0.8), `${id}: a squad is pinned after ${(down - first).toFixed(1)} s`);
    ok(t.pinned && !fired, `${id}: a pinned squad fires ${fired} bursts`);
    // it can't move, not even crawl. It goes where it was told once it is free
    const at = [t.x, t.z];
    order(m, 1 - side, { kind: 'move', ids: [t.id], x: t.x, z: 60 });
    run(m, 4, well);
    ok(t.pinned && t.x === at[0] && t.z === at[1] && !t.speed, `${id}: a pinned squad moves`);
    // the gunners are killed: it is free a second after the last shot lands
    g.cool[1] = 1e9; // the riflemen don't pin: hold them back, so the last shot to land is the machine gun's
    let last = 0,
      free = 0;
    const landing = events => {
      if (events.some(e => e.kind === 'land' && e.by === g.id)) last = m.t;
    };
    run(m, 3, events => {
      well();
      landing(events);
    });
    g.health = 0;
    g.order = { kind: 'dead' };
    run(m, 4, events => {
      landing(events);
      if (!t.pinned) free ||= m.t;
    });
    ok(about(free - last, 1, 0.15), `${id}: a squad is free ${(free - last).toFixed(1)} s after the fire stops`);
    ok(Math.hypot(t.x - at[0], t.z - at[1]) > 3, `${id}: a freed squad forgets its order`);
  }

  // the belt holds 200 rounds. Changing it is the moment the squad gets up
  {
    ok(PIN.free === 1, `a squad is free ${PIN.free} s after the fire stops, and 1 s is Decided`);
    const [m, g, t, well] = pair();
    ok(spec(g).weapons[0].ready === 200, 'the belt does not hold 200 rounds');
    let was = false,
      ups = 0,
      bursts = 0,
      before = 0;
    run(m, 30, events => {
      well();
      bursts += events.filter(e => e.kind === 'shot' && e.from === g.id && e.weapon === 0).length;
      if (was && !t.pinned) {
        ups++;
        before ||= bursts;
      }
      was = t.pinned;
    });
    ok(ups === 1 && before === 20, `a squad got up ${ups} times in 30 s, first after ${before} bursts`);
  }

  // half damage while pinned: the same rifle burst takes half as much
  {
    const lost = pinned => {
      const m = field(),
        u = add(m, 0, 'squad', 0),
        t = add(m, 1, 'squad', 100);
      u.order = t.order = { kind: 'hold' };
      u.cool[0] = 1e9;
      m.random = () => 0.5;
      t.pinned = pinned;
      t.firedOn = 1e9;
      launch(m, u, t, 0, 1);
      for (let i = 0; i < 20; i++) step(m);
      return spec(t).health - t.health;
    };
    const up = lost(false),
      flat = lost(true);
    ok(up > 0 && about(flat, up / 2, 0.01), `a pinned squad loses ${flat} where a squad standing loses ${up}`);
  }

  // near misses pin too: every shot misses as wide as it can, nobody is hurt, and the squad still goes down
  {
    const [m, g, t] = pair();
    m.random = () => 0.999;
    t.order = { kind: 'hold' };
    t.cool.fill(1e9);
    run(m, 5);
    ok(t.health === spec(t).health && t.pinned, 'fire that only lands near a squad does not pin it');
  }

  // only a team that has set up pins: from the shoulder, on the move, it fires without pinning. Rifles never pin
  {
    const m = field(),
      g = add(m, 0, 'mg', 0),
      t = add(m, 1, 'squad', 180),
      s = add(m, 0, 'squad', 0, 300),
      v = add(m, 1, 'squad', 100, 300);
    m.nav.find = (who, a, b, x, z) => [[x, z]]; // straight at it: a soldier only fires the way he faces
    order(m, 0, { kind: 'move', ids: [g.id], x: 60, z: 0 }); // towards it, so it can fire on the way
    let walking = 0, // machine gun bursts fired on the way
      down = false,
      rifle = false;
    const got = run(m, 35, events => {
      heal([g, t, s, v]);
      if (g.speed > 0.2) {
        walking += events.filter(e => e.kind === 'shot' && e.from === g.id && e.weapon === 0).length;
        down ||= t.pinned;
      }
      rifle ||= v.pinned || s.pinned;
    });
    ok(walking > (PIN.after / spec(g).weapons[0].reload) * 2, `a team fires only ${walking} bursts on the way`);
    ok(!down, 'a machine gun team pins while it walks');
    ok(t.pinned, 'a machine gun team that has stopped does not pin');
    ok(shots(got, s) > 3 && !rifle, 'rifle fire pins a squad');
  }

  // a team's own side is never pinned, however close its fire comes
  {
    const [m, g, t] = pair(),
      own = add(m, 0, 'squad', t.x, 6);
    own.cool.fill(1e9);
    let mine = 0;
    run(m, 6, () => {
      heal([g, t, own]);
      mine += own.pinned ? 1 : 0;
    });
    ok(t.pinned && !mine, 'a squad is pinned by its own side');
  }

  // shots into the air don't pin who is under them: a team fires at a helicopter over a squad's head
  {
    const m = field(),
      g = add(m, 0, 'mg', 0),
      h = add(m, 1, 'heli', 150),
      t = add(m, 1, 'squad', 150);
    g.still = PIN.setup;
    order(m, 0, { kind: 'attack', ids: [g.id], target: h.id });
    for (const u of [h, t]) u.cool.fill(1e9);
    let hits = 0,
      pins = 0;
    run(m, 6, events => {
      heal([g, h, t]);
      h.x = t.x;
      h.z = t.z;
      hits += events.filter(e => e.kind === 'land' && e.hit === h.id).length;
      pins += t.pinned ? 1 : 0;
    });
    ok(hits > 5, `the team hits the helicopter only ${hits} times`);
    ok(!pins, 'shots that hit a helicopter pin the squad under it');
  }

  // a pinned squad can't get into a vehicle. It gets in once it is free
  {
    const m = field(),
      v = add(m, 0, 'carrier', 100),
      u = add(m, 0, 'squad', 92);
    order(m, 0, { kind: 'load', ids: [u.id], to: v.id });
    run(m, 6, () => {
      u.pinned = true;
      u.firedOn = m.t;
    });
    ok(u.order.kind === 'board' && !u.in && !u.boarding, 'a pinned squad gets into a vehicle');
    run(m, 30, () => u.in);
    ok(u.in === v.id, 'a squad that is free again does not get into the vehicle');
  }

  // armour and squads inside a vehicle are not pinned
  {
    const m = field(),
      g = add(m, 0, 'mg', 0),
      v = add(m, 1, 'carrier', 150),
      r = add(m, 1, 'squad', 150);
    r.in = v.id;
    v.riders = [r.id];
    v.order = { kind: 'hold' };
    v.cool.fill(1e9);
    const got = run(m, 6, () => heal([g, v, r]));
    ok(shots(got, g) > 3 && !v.pinned && !r.pinned, 'a vehicle, or a squad inside it, is pinned');
  }

  // two teams on one squad: it stays down while either is firing
  {
    const m = field(),
      a = add(m, 0, 'mg', 0, -15),
      b = add(m, 0, 'mg', 0, 15),
      t = add(m, 1, 'squad', 180),
      well = () => heal([a, b, t]);
    run(m, 6, well);
    a.health = 0;
    let up = 0;
    run(m, 6, () => {
      well();
      up += !t.pinned;
    });
    ok(!up, 'a squad under two teams gets up when one of them is killed');
  }

  // two teams that fire at each other don't lock up: one of them wins
  for (const seed of ['a', 'b', 'c', 'd', 'e']) {
    const m = field(seed),
      a = add(m, 0, 'mg', 0),
      b = add(m, 1, 'mg', 150);
    run(m, 150, () => !alive(a) || !alive(b));
    ok(!alive(a) || !alive(b), `two machine gun teams are still both there after ${m.t.toFixed(0)} s`);
    say(`two teams, start ${seed}: over after ${m.t.toFixed(0)} s, ${[a, b].map(u => u.health.toFixed(0))} left`);
  }
  // and two that are both pinned both get up
  {
    const m = field(),
      a = add(m, 0, 'mg', 0),
      b = add(m, 1, 'mg', 150);
    for (const u of [a, b]) {
      u.pinned = true;
      u.firedOn = u.firedFrom = m.t;
    }
    run(m, PIN.free + 0.2);
    ok(!a.pinned && !b.pinned, 'two pinned teams stay pinned with nobody firing');
  }

  // retreat: one order, run to base, no orders on the way, no pinning, and free again on arrival
  {
    const m = riverMatch({ seed: 'pin' }),
      home = m.units[0],
      t = add(m, 0, 'squad', home.x + 90, home.z + 60),
      g = add(m, 1, 'mg', home.x + 90, home.z + 180, Math.PI / 2),
      well = () => heal([g, t]);
    m.over = {};
    order(m, 0, { kind: 'retreat', ids: [t.id] });
    run(m, 0.1, well);
    ok(t.order.kind !== 'retreat', 'a squad that is not pinned retreats');
    run(m, 15, () => {
      well();
      return t.pinned;
    });
    ok(t.pinned, 'no squad to retreat: it was never pinned');
    order(m, 0, { kind: 'retreat', ids: [t.id] });
    run(m, 0.5, well);
    ok(t.order.kind === 'retreat' && !t.pinned, 'a pinned squad does not retreat');
    order(m, 0, { kind: 'move', ids: [t.id], x: g.x, z: g.z });
    order(m, 0, { kind: 'stop', ids: [t.id] });
    let pinned = 0,
      most = 0;
    const got = run(m, 90, () => {
      well();
      pinned += t.pinned;
      most = Math.max(most, t.speed);
      return t.order.kind !== 'retreat';
    });
    ok(t.order.kind === 'idle' && far(t, home) < 30, `a retreat ends ${far(t, home).toFixed(0)} m from base`);
    ok(!pinned && !shots(got, t) && most > 3, 'a squad that retreats is pinned, shoots or does not run');
    order(m, 0, { kind: 'move', ids: [t.id], x: t.x + 20, z: t.z + 20 });
    run(m, 1, well);
    ok(t.order.kind === 'move', 'a squad that got home takes no orders');
  }

  // a pinned squad takes no oil well, and pinned engineers build nothing
  {
    const m = riverMatch({ seed: 'pin' }),
      s = m.sites.find(s => s.kind === 'well' && s.home === 0),
      u = add(m, 0, 'squad', s.x, s.z),
      e = add(m, 0, 'engineer', m.units[0].x + 40, m.units[0].z),
      h = add(m, 0, 'power', e.x + 16, e.z);
    h.built = 0.1;
    m.sides[0].has.add('flags');
    order(m, 0, { kind: 'capture', ids: [u.id], site: s.i });
    run(m, MONEY.capture + 5, () => {
      for (const v of [u, e]) {
        v.pinned = true;
        v.firedOn = m.t;
      }
    });
    ok(s.side !== 0 && h.built === 0.1, 'a pinned squad takes a well, or pinned engineers build');
  }

  // the computer player, at Normal and Hard, pulls out a pinned squad that has lost half its men, and trains teams
  for (const [level, does] of [
    ['easy', false],
    ['normal', true],
    ['hard', true],
  ]) {
    const m = riverMatch({ seed: 'pin' }),
      think = makeEnemy(m, 1, level),
      t = add(m, 1, 'squad', 100, 100);
    t.health = spec(t).health * 0.4;
    t.pinned = true;
    m.tick = 20;
    think();
    ok(m.inbox.some(o => o.kind === 'retreat' && o.ids.includes(t.id)) === does, `${level}: retreat ${!does}`);
  }
  return er;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test(console.log);
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
