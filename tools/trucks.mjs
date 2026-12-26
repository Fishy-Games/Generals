// Tests supply trucks that help the army: following, handing out ammunition, repairing, and what that takes out of the load. No drawing. npm run check runs it. Alone: node tools/trucks.mjs
import { riverMatch } from '../core/game/river.js';
import { step, order, alive, spawn, sightline } from '../core/game/match.js';
import { spec, AID, MEND, REARM, MONEY } from '../core/game/rules.js';
import { full } from '../core/game/ammo.js';
import { worn } from '../core/game/repair.js';
import { pathToFileURL } from 'node:url';
export function test() {
  const er = [],
    ok = (c, m) => c || er.push(m),
    about = (a, b, by) => Math.abs(a - b) <= by,
    far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
    run = (m, until, most) => {
      const t = m.t;
      while (m.t - t < most && !until()) step(m);
      return m.t - t;
    },
    fresh = () => riverMatch({ seed: 'trucks' }),
    add = (m, side, type, x, z, turn = 0) => {
      const u = spawn(m, { side, type, x, z, turn });
      if (type === 'truck') u.load = MONEY.truck;
      return u;
    },
    empty = u => {
      u.left.fill(0);
      u.clip.fill(0);
    },
    told = (m, kind) => m.events.some(e => e.kind === kind);

  // beside a truck: ammunition and repairs, both paid out of the load, the same for both sides
  const paid = [0, 1].map(side => {
    const m = fresh(),
      t = add(m, side, 'truck', 300, 300),
      a = add(m, side, 'tank', 310, 300),
      cash = m.sides[side].money,
      T = spec(a);
    empty(a);
    const took = run(m, () => full(a), 90);
    ok(full(a) && about(took, REARM.vehicle, 1.5), `a truck took ${took.toFixed(0)} s to rearm a tank`);
    ok(about(MONEY.truck - t.load, T.cost * AID.rearm, 0.5), `rearming a tank took $${MONEY.truck - t.load} of the load`);
    t.load = MONEY.truck;
    a.health = 1;
    const mend = run(m, () => !worn(a), 400);
    ok(!worn(a) && about(mend, AID.full, 2), `a truck took ${mend.toFixed(0)} s to repair a tank`);
    ok(about(MONEY.truck - t.load, T.cost * AID.share, 1), `repairing a tank took $${MONEY.truck - t.load} of the load`);
    ok(told(m, 'mended') && a.health === T.health, 'nobody is told that the tank is repaired');
    ok(m.sides[side].money === cash, 'a truck that helps also takes or earns money');
    return [took, mend, t.load].map(v => v.toFixed(3)).join();
  });
  ok(paid[0] === paid[1], `the two sides differ: ${paid.join(' and ')}`);
  ok(AID.full >= MEND.full * 2, 'a truck repairs nearly as fast as the repair bay');

  // it stops when it is empty, and says so. An empty truck, an enemy truck and one that fetches supplies give nothing
  {
    const m = fresh(),
      t = add(m, 0, 'truck', 300, 300),
      a = add(m, 0, 'tank', 310, 300),
      T = spec(a);
    t.load = 30;
    a.health = 1;
    run(m, () => !t.load, 200);
    ok(!t.load && told(m, 'spent'), 'nobody is told that the truck is empty');
    ok(about(a.health - 1, (30 / (T.cost * AID.share)) * T.health, 3), `$30 repaired ${Math.round(a.health)} hitpoints`);
    const was = a.health;
    empty(a);
    run(m, () => 0, 20);
    ok(a.health === was && !a.left[0], 'an empty truck still helps');
    add(m, 1, 'truck', 300, 310);
    a.seen.fill(-99);
    run(m, () => 0, 20);
    ok(a.health === was && !a.left[0], 'an enemy truck helps');
    const g = add(m, 0, 'truck', 310, 310);
    g.order = { kind: 'gather', site: 0, phase: 'dock', to: 0 };
    g.speed = 0;
    step(m);
    ok(g.load === MONEY.truck && !a.fed, 'a truck that fetches supplies gives some of them away');
  }
  // not in a fight, only on the ground, and one vehicle at a time
  {
    const m = fresh(),
      t = add(m, 0, 'truck', 300, 300),
      a = add(m, 0, 'tank', 310, 300),
      b = add(m, 0, 'carrier', 300, 311),
      h = add(m, 0, 'heli', 300, 292);
    for (const u of [a, b, h]) u.health = spec(u).health / 2;
    h.left[0] = 0;
    for (const u of [a, b]) empty(u);
    const was = a.health;
    run(m, () => ((a.hurt = b.shot = m.t), 0), 10);
    ok(a.health === was && !a.left[0] && !b.left[0], 'a truck helps in the middle of a fight');
    let both = 0;
    const seen = new Set();
    run(m, () => (t.mends && seen.add(t.mends), (both = Math.max(both, [a, b].filter(u => u.mended === m.t).length)), 0), 200);
    ok(both === 1 && seen.size === 2, `a truck repairs ${both} vehicles at once, and ${seen.size} of 2 in the end`);
    ok(h.health === spec(h).health / 2 && !h.left[0], 'a truck helps a helicopter');
  }
  // following: behind them on the way, further back in a fight, beside whoever needs it afterwards
  {
    const m = fresh(),
      c = m.units[0],
      s = m.units[1],
      to = f => m.nav.near('vehicle', c.x + (s.x - c.x) * f, c.z + (s.z - c.z) * f),
      us = [0, 1, 2].map(i => add(m, 0, 'tank', ...m.nav.near('vehicle', to(0.12)[0] + i * 12, to(0.12)[1]))),
      t = add(m, 0, 'truck', ...m.nav.near('vehicle', to(0.12)[0] - 30, to(0.12)[1] - 30));
    order(m, 0, { kind: 'guard', ids: [t.id], target: us[0].id });
    step(m);
    ok(t.order.kind === 'follow', 'a truck told to guard a tank does not follow it');
    const [x, z] = to(0.42);
    order(m, 0, { kind: 'move', ids: us.map(u => u.id), x, z });
    let ahead = 0,
      n = 0,
      most = 0;
    run(
      m,
      () => {
        if (us[0].speed > 3 && m.t > 15) {
          n++;
          if (far(t, { x, z }) < far(us[0], { x, z })) ahead++;
          most = Math.max(most, far(t, us[0]));
        }
        return us.every(u => u.order.kind === 'idle') && m.t > 20;
      },
      240,
    );
    ok(n > 50 && ahead < n * 0.1, `the truck was ahead of the tank for ${ahead} of ${n} steps`);
    ok(most < 120, `the truck fell ${most.toFixed(0)} m behind`);
    run(m, () => 0, 25);
    ok(far(t, us[0]) < AID.back + 20, `the truck stands ${far(t, us[0]).toFixed(0)} m from the tank it follows`);
    // somebody at the far end of the group is hurt
    const q = us.slice().sort((a, b) => far(b, t) - far(a, t))[0];
    q.health = spec(q).health * 0.9;
    run(m, () => !worn(q), 60);
    ok(!worn(q), `the truck does not drive up to a damaged tank ${far(t, q).toFixed(0)} m away`);
    // a fight
    const e = add(m, 1, 'tank', us[0].x, us[0].z);
    // somewhere all round them where they can see each other
    for (let k = 0; k < 24; k++) {
      [e.x, e.z] = m.nav.near(
        'vehicle',
        us[0].x + 150 * Math.cos((k * Math.PI) / 12),
        us[0].z + 150 * Math.sin((k * Math.PI) / 12),
      );
      if (far(e, us[0]) > 120 && us.every(u => sightline(m, u, e))) break;
    }
    e.health = 1e9;
    e.order = { kind: 'hold' };
    empty(e);
    run(m, () => 0, 25);
    ok(us.some(u => u.target === e.id), 'the tanks do not fight');
    ok(far(t, e) > far(us[0], e) + 15, `the truck is ${far(t, e).toFixed(0)} m from the enemy, the tank ${far(us[0], e).toFixed(0)}`);
    e.health = 0;
    e.died = m.t;
    // the one it follows is lost, and then all of them
    us[0].health = 0;
    us[0].died = m.t;
    run(m, () => 0, 3);
    ok(t.order.kind === 'follow' && us.slice(1).some(u => u.id === t.order.of), 'the truck follows a wreck');
    for (const u of us) u.health = 0;
    run(m, () => 0, 3);
    ok(t.order.kind === 'idle', 'the truck follows nobody for ever');
  }
  // a supply place never runs out, and the command centre takes a load, but only when no supply centre is closer
  for (const side of [0, 1]) {
    const m = fresh(),
      c = m.units[side],
      s = m.sites.filter(s => s.kind === 'cache').sort((a, b) => far(a, c) - far(b, c))[0],
      t = add(m, side, 'truck', ...m.nav.near('vehicle', c.x + (side ? -60 : 60), c.z)),
      paid = () => {
        const before = m.sides[side].earned;
        run(m, () => m.sides[side].earned > before, 400);
        return m.sides[side].earned - before;
      };
    order(m, side, { kind: 'gather', ids: [t.id], site: s.i });
    for (let i = 0; i < 3; i++) ok(paid() === MONEY.truck && far(t, c) < 26, `side ${side}: load ${i + 1} does not reach the command centre`);
    // a supply centre between the two: the next loads go there
    const h = add(m, side, 'supply', s.x + (c.x - s.x) * 0.4, s.z + (c.z - s.z) * 0.4, c.turn);
    m.nav.block(h.x, h.z, spec(h).house[0] + 3, spec(h).house[1] + 3, h.turn, h.id);
    paid();
    ok(paid() === MONEY.truck && far(t, h) < 24, `side ${side}: a truck passes a closer supply centre`);
    // one far behind the command centre is not used
    h.x = c.x + (c.x - s.x) * 3;
    h.z = c.z + (c.z - s.z) * 3;
    paid();
    ok(paid() === MONEY.truck && far(t, c) < 26, `side ${side}: a truck drives past the command centre to a supply centre`);
  }
  // an empty truck gets a load first. Buildings, places, trucks and aircraft can't be followed
  {
    const m = fresh(),
      c = m.units[0],
      s = m.sites.filter(s => s.kind === 'cache').sort((a, b) => far(a, c) - far(b, c))[0],
      a = add(m, 0, 'squad', ...m.nav.near('soldier', c.x + 40, c.z)),
      t = add(m, 0, 'truck', ...m.nav.near('vehicle', c.x + 60, c.z + 20)),
      cash = m.sides[0].money;
    t.load = 0;
    order(m, 0, { kind: 'guard', ids: [t.id], target: a.id });
    run(m, () => t.order.kind === 'follow', 120);
    ok(t.order.kind === 'follow' && t.load === MONEY.truck, 'an empty truck does not fetch a load before it follows');
    empty(a);
    run(m, () => full(a), 120);
    ok(full(a) && m.sides[0].money === cash, 'the truck does not rearm the soldiers it follows');
    const h = add(m, 0, 'heli', c.x + 90, c.z),
      v = add(m, 0, 'truck', c.x + 90, c.z + 30);
    for (const o of [{ target: c.id }, { x: 0, z: 0 }, { target: h.id }, { target: v.id }]) {
      m.events.length = 0;
      order(m, 0, { kind: 'guard', ids: [t.id], ...o });
      step(m);
      ok(told(m, 'no') && t.order.kind === 'follow' && t.order.of === a.id, 'a truck can follow anything');
    }
    order(m, 0, { kind: 'gather', ids: [t.id], site: s.i });
    step(m);
    ok(t.order.kind === 'gather' && !t.order.then, 'a truck that followed can not go back to fetching supplies');
  }
  // sent to rearm, units also go to a truck, when it is the nearest place
  {
    const m = fresh(),
      t = add(m, 0, 'truck', ...m.nav.near('vehicle', 60, 0)),
      us = [0, 1].map(i => add(m, 0, i ? 'squad' : 'tank', ...m.nav.near('vehicle', 60 + i * 20, 70)));
    us.forEach(empty);
    order(m, 0, { kind: 'rearm', ids: us.map(u => u.id) });
    run(m, () => us.every(full), 120);
    ok(us.every(u => full(u) && alive(u)) && t.load < MONEY.truck, 'units sent to rearm do not go to the truck beside them');
  }
  return er;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test();
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
