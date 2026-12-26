// Tests who can be fired at, and how units get a clear line, and that selling takes time. Without drawing. npm run check runs it.
// Alone: node tools/sight.mjs
import { makeMatch, step, spawn, order, alive } from '../core/game/match.js';
import { SPECS, MONEY } from '../core/game/rules.js';
import { riverMatch } from '../core/game/river.js';
import { pathToFileURL } from 'node:url';

// a flat field. hill: a ridge across the middle, so high that nothing shoots over it
const nav = {
  room: { vehicle: 2, soldier: 0.6 },
  near: (w, x, z) => [x, z],
  free: () => true,
  clear: () => true,
  pocket: () => false,
  fenced() {},
  solid: () => false,
  wall: () => false,
  onRoad: () => false,
  find: (w, a, b, x, z) => [[x, z]],
  stats: () => 1,
  block() {},
  open() {},
};
const field = (hill = false) =>
  makeMatch({ forces: [], nav, random: () => 0.5, height: () => 0, tall: (x, z) => (hill && Math.abs(x) < 12 && Math.abs(z) < 90 ? 60 : 0) });
const go = (m, seconds, each = () => {}) => {
  for (let i = 0; i < seconds * 10; i++) {
    step(m);
    each();
    m.events.forEach(e => e.kind === 'no' && (m.said = e.why));
    m.events.length = 0;
  }
};

export function test() {
  const er = [],
    ok = (c, m) => c || er.push(m);
  {
    // a building that was found once, and that nobody sees now
    const m = field(),
      gun = spawn(m, { side: 0, type: 'tank', x: 0, z: 0, turn: 0 }),
      house = spawn(m, { side: 1, type: 'barracks', x: 330, z: 0, turn: 0 });
    spawn(m, { side: 1, type: 'centre', x: 900, z: 900, turn: 0 });
    house.built = 1;
    house.seen[0] = Infinity;
    // it looks no further than 100 m, but its gun reaches the building
    const sight = SPECS[0].tank.sight;
    SPECS[0].tank.sight = 100;
    try {
      go(m, 20);
      ok(house.health === SPECS[1].barracks.health, 'a tank fires at a building that nobody on its side sees');
      ok(Math.hypot(gun.x, gun.z) < 1, 'a tank without orders drives off to a building it once found');
      const drone = spawn(m, { side: 0, type: 'scout', x: 300, z: 60, turn: 0 });
      drone.left = drone.left.map(() => 0);
      go(m, 20);
      ok(house.health < SPECS[1].barracks.health, 'a tank does not fire at a building that a scout sees for it');
      ok(Math.hypot(gun.x, gun.z) < 1, 'a tank moves although it can fire from where it stands');
      // the scout is gone. An order brings the tank near enough to see for itself
      drone.health = 0;
      go(m, 5);
      const was = house.health;
      go(m, 5);
      ok(house.health === was, 'a tank goes on firing when its scout is gone');
      order(m, 0, { kind: 'attack', ids: [gun.id], target: house.id });
      go(m, 45);
      ok(gun.x > 150 && house.health < was, `a tank that is told to attack does not go where it can see: ${gun.x}`);
    } finally {
      SPECS[0].tank.sight = sight;
    }
  }
  for (const type of ['tank', 'rocket', 'heli']) {
    // a ridge is in the way
    const m = field(true),
      u = spawn(m, { side: 0, type, x: -120, z: 0, turn: 0 }),
      t = spawn(m, { side: 1, type: 'tank', x: 120, z: 0, turn: 0 });
    t.left = t.left.map(() => 0);
    t.seen[0] = Infinity;
    t.eyes[0] = Infinity;
    order(m, 0, { kind: 'attack', ids: [u.id], target: t.id });
    let hit = 0;
    go(m, 90, () => (hit ||= t.health < SPECS[1].tank.health && m.t));
    ok(hit, `${type}: it never gets a clear line round a ridge. It stands at ${u.x.toFixed()}, ${u.z.toFixed()}`);
    ok(!/line of fire/.test(m.said || ''), `${type}: it says "${m.said}" instead of moving`);
  }
  {
    // one on hold stays, says why, and is on hold afterwards
    const m = field(true),
      u = spawn(m, { side: 0, type: 'tank', x: -120, z: 0, turn: 0 }),
      t = spawn(m, { side: 1, type: 'truck', x: 120, z: 0, turn: 0 });
    t.seen[0] = Infinity;
    order(m, 0, { kind: 'hold', ids: [u.id] });
    go(m, 0.2);
    order(m, 0, { kind: 'attack', ids: [u.id], target: t.id });
    go(m, 20);
    ok(u.x === -120 && /On hold/.test(m.said || ''), `a tank on hold drives off to attack, or says "${m.said}"`);
    t.health = 0;
    go(m, 1);
    ok(u.order.kind === 'hold', 'a tank is not on hold any more after its attack');
  }
  {
    // a target that slips away unseen is followed to where it was last seen, and no further
    const m = field(true),
      u = spawn(m, { side: 0, type: 'tank', x: -120, z: 0, turn: 0 }),
      t = spawn(m, { side: 1, type: 'truck', x: 60, z: 0, turn: 0 });
    t.seen[0] = m.t;
    order(m, 0, { kind: 'attack', ids: [u.id], target: t.id });
    go(m, 1);
    // it is out of sight for longer than the few seconds a unit stays on the map
    t.x = t.z = 900;
    t.seen[0] = t.eyes[0] = -99;
    go(m, 90);
    ok(u.order.kind === 'idle' && u.x < 200 && u.z < 200, `a tank follows a truck it can't see to ${u.x}, ${u.z}`);
  }
  {
    // selling takes time, can be taken back, and pays nothing when the building falls first
    const m = riverMatch({ seed: 'sell', money: 0 }),
      c = m.units.find(u => u.side === 0 && u.type === 'centre'),
      put = z => Object.assign(spawn(m, { side: 0, type: 'barracks', x: c.x, z: c.z + z, turn: 0 }), { built: 1 }),
      sell = h => order(m, 0, { kind: 'sell', from: h.id }),
      S = m.sides[0],
      back = SPECS[0].barracks.cost * MONEY.sell,
      [a, b, d] = [50, 90, 130].map(put);
    sell(a);
    go(m, MONEY.selling - 1);
    ok(alive(a) && S.money === 0, 'a building is sold at once');
    order(m, 0, { kind: 'train', from: a.id, type: 'squad' });
    go(m, 0.2);
    ok(!a.queue.length, 'a building that is being sold still takes orders');
    go(m, 2);
    ok(!alive(a) && a.sold && S.money === back, `a sold building pays ${S.money}, not ${back}`);
    sell(b);
    go(m, 2);
    sell(b);
    go(m, MONEY.selling + 2);
    ok(alive(b) && !b.selling && S.money === back, 'a sale cannot be taken back');
    sell(d);
    go(m, 2);
    d.health = 0;
    go(m, MONEY.selling + 2);
    ok(S.money === back, 'a building that was destroyed while it was being sold still pays');
  }
  return er;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const er = test();
  console.log(er.length ? er.map(e => 'FAIL ' + e).join('\n') : 'ok   sight, a clear line of fire and selling');
  process.exit(er.length ? 1 : 0);
}
