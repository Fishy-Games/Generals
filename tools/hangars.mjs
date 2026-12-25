// Tests hangars that are lost and rebuilt one by one, and the runway that is shut, with the battle's own rules.
// npm run check runs it. Alone: node tools/hangars.mjs
import { riverMatch } from '../core/game/river.js';
import { step, order, alive, spawn, wreck } from '../core/game/match.js';
import { SPECS, TYPES } from '../core/game/rules.js';
import { fits, erect, lacks } from '../core/game/base.js';
import { berth, aloft, slots } from '../core/game/planes.js';
import { numbers, rebuildPrice } from '../core/game/hangars.js';
import { field, run } from './airsite.mjs';
import { makeEnemy } from '../core/game/enemy.js';
import { pathToFileURL } from 'node:url';

export function test() {
  const er = [],
    ok = (c, why) => c || er.push('hangars: ' + why);
  const add = (m, side, type, x, z = 0, turn = 0) => spawn(m, { side, type, x, z, turn });
  // an airfield of a size, with a jet in each of the hangars given
  const base = (size = 2, jets = [1, 2, 3], seed = 'hangars') => {
    const m = field(seed);
    add(m, 0, 'power', -400, 400);
    const h = add(m, 0, 'airfield', 0, 0);
    h.size = size;
    const planes = jets.map(s => {
      const u = add(m, 0, s === 5 ? 'giant' : 'jet', 0, 0);
      berth(m, u, h, s);
      return u;
    });
    m.sides[0].money = 20000;
    run(m, 0.2);
    return { m, h, planes, shed: s => m.byId.get(h.sheds[s]) };
  };
  const smash = (m, u) => (wreck(m, u, 1e6), run(m, 0.2));
  const until = (m, seconds, done) => {
    for (let i = 0; i < seconds * 10 && !done(); i++) run(m, 0.1);
    return done();
  };

  // a hangar is found by its name, but is in no list of kinds, and can't be ordered on its own
  ok(TYPES.hangar?.house && TYPES.hall?.house && !Object.keys(TYPES).includes('hangar'), 'hangars are listed as a kind');
  {
    const { m } = base(0, []);
    add(m, 0, 'engineer', -200, 0);
    const n = m.units.length;
    order(m, 0, { kind: 'build', type: 'hangar', x: 300, z: 300, turn: 0 });
    run(m, 0.2);
    ok(m.units.length === n && m.sides[0].money === 20000, 'a hangar was built on its own');
  }
  // each hangar that is built has its own health
  for (const [size, want] of [
    [0, [1]],
    [3, [1, 2, 3, 4]],
    [4, [1, 2, 3, 5]],
  ]) {
    const { h, shed } = base(size, []);
    ok(numbers(h).join() === want.join(), `size ${size} has hangars ${numbers(h)}`);
    for (const s of want)
      ok(shed(s) && shed(s).health === (s === 5 ? 3000 : 1500), `hangar ${s} of size ${size} has no health`);
  }
  // when the big hall goes up, the fourth hangar goes
  {
    const { m, h, shed } = base(3, []);
    const fourth = shed(4);
    h.size = 4;
    run(m, 0.2);
    ok(!alive(fourth) && alive(shed(5)), 'the big hall did not take the place of the fourth hangar');
  }
  // a tank told to fire at one hangar damages that one and nothing else of the airfield
  {
    const { m, h, shed } = base(2, []);
    const two = shed(2),
      tank = add(m, 1, 'tank', two.x - 200, two.z);
    two.seen[1] = Infinity;
    order(m, 1, { kind: 'attack', ids: [tank.id], target: two.id });
    run(m, 30);
    ok(two.health < 1500, 'a tank cannot damage a hangar');
    ok(shed(1).health === 1500 && shed(3).health === 1500, 'a shot at hangar 2 hit another one');
    ok(h.health === 4000, `a shot at a hangar hit the airfield: ${h.health}`);
  }
  // lose one and only its plane is lost. The rest works
  {
    const { m, h, planes, shed } = base();
    smash(m, shed(2));
    ok(!alive(planes[1]), 'the plane in the lost hangar lives');
    ok(alive(planes[0]) && alive(planes[2]) && alive(h) && h.health === 4000, 'more than one hangar was lost');
    ok(slots(h, 'jet').join() === '1,3', `the hangars that stand are ${slots(h, 'jet')}`);
    order(m, 0, { kind: 'move', ids: [planes[0].id], x: 600, z: 600 });
    ok(until(m, 90, () => planes[0].phase === 'air'), 'a plane cannot take off beside a ruined hangar');
    ok(/Every hangar/.test(lacks(m, 0, 'jet', h)), 'a plane can be ordered for a ruined hangar');
  }
  // a plane that is being made waits for a hangar
  {
    const { m, h, shed } = base(0, []);
    m.sides[0].oil = 9999;
    order(m, 0, { kind: 'train', from: h.id, type: 'jet' });
    run(m, 5);
    smash(m, shed(1));
    run(m, SPECS[0].jet.time + 5);
    ok(h.queue[0] === 'jet' && !m.units.some(u => u.type === 'jet'), 'a plane was made without a hangar');
    ok(/Rebuild a hangar/.test(lacks(m, 0, 'jet', h)), `with no hangar: ${lacks(m, 0, 'jet', h)}`);
    add(m, 0, 'engineer', -60, 0);
    order(m, 0, { kind: 'rebuild', from: h.id, slot: 1 });
    ok(until(m, 90, () => m.units.some(u => u.type === 'jet')), 'the plane does not come after the rebuild');
  }
  // engineers put it up again for half its price
  {
    const want = [500, 500, 750, 1000, 1250];
    for (const s of [1, 2, 3, 4, 5]) {
      const { h } = base(s === 5 ? 4 : 3, []);
      ok(rebuildPrice(h, s) === want[s - 1], `hangar ${s} costs ${rebuildPrice(h, s)} to rebuild`);
    }
    const { m, h, shed } = base(2, []);
    smash(m, shed(2));
    order(m, 0, { kind: 'rebuild', from: h.id, slot: 2 });
    run(m, 0.2);
    ok(m.sides[0].money === 20000 && !alive(shed(2)), 'it was rebuilt without engineers');
    const e = add(m, 0, 'engineer', -200, 0),
      before = m.t;
    order(m, 0, { kind: 'rebuild', from: h.id, slot: 2 });
    run(m, 0.2);
    ok(m.sides[0].money === 19500, `rebuilding cost ${20000 - m.sides[0].money}`);
    ok(e.order.kind === 'work' && slots(h, 'jet').join() === '1,3', 'the engineers do not set to work');
    ok(until(m, 150, () => slots(h, 'jet').join() === '1,2,3'), `not rebuilt after ${m.t - before} s`);
    ok(shed(2).health === 1500, `rebuilt with ${shed(2).health} health`);
  }
  // on the real ground, where the airfield is closed to walkers, engineers still get to work
  {
    const m = riverMatch({ seed: 'hangar-walk' });
    m.over = {};
    const c = m.units.find(u => u.side === 0 && u.type === 'centre');
    let h = null;
    for (let r = 100; r < 300 && !h; r += 10)
      for (let i = 0; i < 24 && !h; i++) {
        const x = c.x + Math.cos((i / 24) * Math.PI * 2) * r,
          z = c.z + Math.sin((i / 24) * Math.PI * 2) * r;
        if (!fits(m, 0, 'airfield', x, z, c.turn)) h = erect(m, 0, 'airfield', x, z, c.turn);
      }
    ok(h, 'no place for an airfield');
    if (h) {
      h.built = 1;
      h.health = 4000;
      h.size = 3;
      m.sides[0].money = 9999;
      const e = add(m, 0, 'engineer', ...m.nav.near('soldier', c.x + 30, c.z + 30));
      run(m, 0.3);
      // the middle hangar is as far from open ground as any
      for (const s of [1, 3]) {
        smash(m, m.byId.get(h.sheds[s]));
        order(m, 0, { kind: 'rebuild', from: h.id, slot: s, ids: [e.id] });
        ok(until(m, 240, () => slots(h, 'jet').includes(s)), `engineers cannot reach hangar ${s} on the real ground`);
      }
    }
  }
  // taxiing: a plane still inside is lost with the hangar, one that is out takes off
  {
    const { m, planes, shed } = base(0, [1]);
    order(m, 0, { kind: 'move', ids: [planes[0].id], x: 600, z: 600 });
    until(m, 20, () => planes[0].phase === 'out');
    smash(m, shed(1));
    ok(!alive(planes[0]), 'a plane still inside outlived its hangar');
    const b = base(0, [1]);
    order(b.m, 0, { kind: 'move', ids: [b.planes[0].id], x: 600, z: 600 });
    ok(until(b.m, 30, () => b.planes[0].phase === 'out' && b.planes[0].pa > 10), 'it never left the hangar');
    smash(b.m, b.shed(1));
    ok(alive(b.planes[0]), 'a plane outside was lost with the hangar');
    ok(until(b.m, 60, () => b.planes[0].phase === 'air'), `it did not take off: ${b.planes[0].phase}`);
    // no free hangar anywhere: it stays up for five minutes, long enough to rebuild one, and no longer
    ok(!until(b.m, 240, () => !alive(b.planes[0])), 'a plane with no hangar is lost too soon');
    ok(until(b.m, 90, () => !alive(b.planes[0])), 'a plane with no hangar circles for ever');
  }
  // in the air: it takes another free hangar, on this airfield or another
  for (const elsewhere of [false, true]) {
    const { m, h, planes, shed } = base(elsewhere ? 0 : 1, [1]);
    const other = elsewhere && add(m, 0, 'airfield', 0, 600);
    order(m, 0, { kind: 'move', ids: [planes[0].id], x: 900, z: 900 });
    until(m, 60, () => planes[0].phase === 'air');
    smash(m, shed(1));
    run(m, 1);
    const [field_, slot] = elsewhere ? [other, 1] : [h, 2];
    ok(planes[0].home === field_.id && planes[0].slot === slot, `no new hangar: ${planes[0].home} ${planes[0].slot}`);
    order(m, 0, { kind: 'home', ids: [planes[0].id] });
    ok(until(m, 200, () => planes[0].phase === 'rearm'), `it did not come down: ${planes[0].phase}`);
    ok(Math.hypot(planes[0].x - m.byId.get(field_.sheds[slot]).x, planes[0].z - m.byId.get(field_.sheds[slot]).z) < 3, 'it parked in the wrong place');
  }
  // lost while it is landing: it turns in to another hangar, or takes off again
  for (const phase of ['brake', 'back'])
    for (const size of [0, 1]) {
      const { m, planes, shed } = base(size, [1]);
      order(m, 0, { kind: 'move', ids: [planes[0].id], x: 600, z: 600 });
      until(m, 60, () => planes[0].phase === 'air');
      order(m, 0, { kind: 'home', ids: [planes[0].id] });
      ok(until(m, 200, () => planes[0].phase === phase), `it never got to ${phase}`);
      smash(m, shed(1));
      const want = size ? 'rearm' : 'air';
      ok(until(m, 90, () => planes[0].phase === want), `lost at ${phase}: ${planes[0].phase}, not ${want}`);
      ok(alive(planes[0]), `lost at ${phase}: the plane outside was lost`);
    }
  // below a quarter of the airfield's health the runway is shut, and open again from half
  {
    const { m, h, planes } = base(1, [1]);
    h.health = 999;
    run(m, 0.2);
    ok(h.shut, 'a cratered runway stays open');
    order(m, 0, { kind: 'move', ids: [planes[0].id], x: 600, z: 600 });
    run(m, 30);
    ok(planes[0].phase === 'open', `it left on a cratered runway: ${planes[0].phase}`);
    h.health = 1800;
    run(m, 1);
    ok(h.shut, 'the runway opens before it is repaired to half');
    h.health = 2000;
    ok(until(m, 60, () => planes[0].phase === 'air'), 'it does not take off after the repair');
    // cratered while it rolls out: it stops and waits
    const b = base(1, [1]);
    order(b.m, 0, { kind: 'move', ids: [b.planes[0].id], x: 600, z: 600 });
    until(b.m, 30, () => b.planes[0].phase === 'out' && b.planes[0].pa > 10);
    b.h.health = 500;
    const x = b.planes[0].x;
    run(b.m, 20);
    ok(b.planes[0].phase === 'out' && Math.abs(b.planes[0].x - x) < 2, 'it taxis on a cratered runway');
  }
  // a plane that has stopped on a cratered runway does not keep a helicopter from rearming beside the hangars. The two
  // still don't move at once when the runway opens
  {
    const { m, h, planes } = base(1, [1]);
    order(m, 0, { kind: 'move', ids: [planes[0].id], x: 600, z: 600 });
    ok(until(m, 30, () => planes[0].phase === 'out' && planes[0].pa > 10), 'it never left the hangar');
    h.health = 500;
    const q = add(m, 0, 'heli', 90, 0);
    q.left.fill(0);
    q.clip.fill(0);
    ok(until(m, 90, () => q.order.phase === 'fill'), 'a stopped plane keeps a helicopter from rearming');
    h.health = 4000;
    const x = planes[0].x;
    run(m, 5);
    ok(q.order.phase === 'fill' && Math.abs(planes[0].x - x) < 1, 'it taxis past a helicopter that is rearming');
    ok(until(m, 200, () => planes[0].phase === 'air'), `it does not go on afterwards: ${planes[0].phase}`);
  }
  // cratered while a plane is coming down: it goes round, lands elsewhere, or waits and then is lost
  for (const way of ['repaired', 'elsewhere', 'never'])
    for (const phase of ['base', 'final']) {
      const { m, h, planes } = base(0, [1]);
      const other = way === 'elsewhere' && add(m, 0, 'airfield', 0, 600);
      order(m, 0, { kind: 'move', ids: [planes[0].id], x: 600, z: 600 });
      until(m, 60, () => planes[0].phase === 'air');
      order(m, 0, { kind: 'home', ids: [planes[0].id] });
      ok(until(m, 200, () => planes[0].phase === phase), `it never got to ${phase}`);
      h.health = 500;
      let landed = false;
      run(m, way === 'never' ? 5 : 40, e => (landed ||= e.kind === 'landed' && !other));
      ok(!landed, `it landed on a cratered runway from ${phase}`);
      // and it waits in the circle: it does not start down, turn back and start down again
      if (phase === 'base' && way !== 'elsewhere')
        ok(!until(m, 30, () => planes[0].phase === 'final'), 'it starts its approach to a cratered runway');
      if (way === 'repaired') h.health = 4000;
      if (way === 'never')
        ok(until(m, 340, () => !alive(planes[0])), `${phase}: it circles a cratered runway for ever`);
      else ok(until(m, 200, () => planes[0].phase === 'rearm'), `${way} from ${phase}: ${planes[0].phase}`);
      if (other) ok(planes[0].home === other.id, 'it did not go to the other airfield');
    }
  // the airfield falls: its hangars go with it, and every plane standing on it
  {
    const { m, h, planes, shed } = base();
    const lost = m.lost[0];
    smash(m, h);
    ok(planes.every(u => !alive(u)) && [1, 2, 3].every(s => !alive(shed(s))), 'something outlived the airfield');
    ok(m.lost[0] === lost + 4, `${m.lost[0] - lost} counted as lost, not the airfield and three planes`);
  }
  // the computer player puts a lost hangar up again, once the money is there and no enemy is near
  {
    const m = field('hangar-ai');
    m.over = null; // the computer player only thinks while the battle is on
    add(m, 0, 'centre', -900, -900);
    add(m, 1, 'centre', 300, 0);
    add(m, 1, 'power', 500, 0);
    const h = add(m, 1, 'airfield', 300, 250);
    h.size = 1;
    add(m, 1, 'engineer', 300, 150);
    m.sides[1].money = 20000;
    const ai = makeEnemy(m, 1, 'normal'),
      think = seconds => {
        for (let i = 0; i < seconds * 10; i++) {
          ai();
          step(m);
          m.events.length = 0;
        }
      };
    run(m, 0.2);
    smash(m, m.byId.get(h.sheds[2]));
    think(5);
    ok(m.units.some(u => u.field === h.id && u.slot === 2 && u.built === 0), 'the computer does not order a rebuild');
    think(300); // its one team finishes what it has started first
    ok(slots(h, 'jet').join() === '1,2', `the computer did not rebuild its hangar: ${slots(h, 'jet')}`);
  }
  return er;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const er = test();
  er.forEach(e => console.log('     - ' + e));
  console.log(er.length ? 'FAIL hangars' : 'ok   hangars');
  process.exit(er.length ? 1 : 0);
}
