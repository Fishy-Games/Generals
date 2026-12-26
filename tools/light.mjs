// Tests the fast insertion helicopters, the Little Bird and the Ka-226T, without drawing: carrying a squad, and showing
// up late on the enemy's map. npm run check runs it. Alone: node tools/light.mjs
import { pathToFileURL } from 'node:url';
import { riverMatch } from '../core/game/river.js';
import { step, order, alive, spawn, visible, mapped, shows } from '../core/game/match.js';
import { spec, TYPES } from '../core/game/rules.js';
import { drawn } from '../core/game/works.js';
import { makeEnemy } from '../core/game/enemy.js';
import { spot } from '../core/map/river/land.js';
import { stand } from '../core/game/walls.js';
import { WAYS } from '../core/ways.js';

const { hypot, abs } = Math;
const far = (a, b) => hypot(a.x - b.x, a.z - b.z);
const DELAY = 5; // Decided by the owner

export function test(say = () => {}) {
  const er = [],
    ok = (c, why) => c || er.push(why);
  if (!TYPES.light) return ['there is no insertion helicopter'];
  const fresh = () => {
      const m = riverMatch({ seed: 'light', money: 50000 });
      m.sides[0].oil = m.sides[1].oil = 50000;
      m.seen = [];
      return m;
    },
    // a place measured along the river and ahead, as a side sees it
    place = (side, s, t) => {
      const g = side ? -1 : 1,
        [x, z] = spot(s * g, t * g);
      return { x, z };
    },
    add = (m, side, type, p) => spawn(m, { side, type, x: p.x, z: p.z, turn: m.units[side].turn }),
    run = (m, until, most, each) => {
      const t = m.t;
      while (m.t - t < most - 1e-6 && !until()) {
        each?.();
        step(m);
        m.seen.push(...m.events.splice(0));
      }
      return m.t - t;
    },
    noes = m => m.seen.filter(e => e.kind === 'no').map(e => e.why),
    empty = u => {
      u.left.fill(0);
      u.clip.fill(0);
    },
    // one that hangs in the air and does nothing
    hover = (m, side, type, p) => {
      const v = add(m, side, type, p);
      v.alt = spec(v).height;
      v.order = { kind: 'hold' };
      return v;
    },
    inside = (m, v, type) => {
      const s = add(m, v.side, type, v);
      s.in = v.id;
      s.order = { kind: 'ride' };
      v.riders = [...(v.riders || []), s.id];
      return s;
    };

  // both sides' heliports make it, for less than a transport. A rifle squad is in after 5 seconds and out after 3, the
  // same on both, and both helicopters are as fast and as fragile
  const times = [];
  for (const side of [0, 1]) {
    const m = fresh(),
      who = TYPES.light.ids[side],
      c = m.units[side],
      g = side ? -1 : 1,
      h = add(m, side, 'heliport', { x: c.x, z: c.z + 90 * g });
    m.nav.block(h.x, h.z, ...spec(h).house, h.turn, h.id);
    add(m, side, 'power', { x: c.x - 200 * g, z: c.z + 200 * g });
    ok(spec(h).makes.includes('light'), `${who}: the heliport does not make it`);
    const money = m.sides[side].money,
      oil = m.sides[side].oil;
    order(m, side, { kind: 'train', from: h.id, type: 'light' });
    run(m, () => m.units.some(u => u.type === 'light'), 40);
    const v = m.units.find(u => u.type === 'light');
    if (!v) {
      er.push(`${who}: the heliport made none`);
      continue;
    }
    const T = spec(v),
      big = TYPES.lift.ids[side],
      B = spec({ side, type: 'lift' });
    ok(money - m.sides[side].money === T.cost && oil - m.sides[side].oil === T.oil, `${who}: not paid for`);
    ok(T.cost + T.oil < B.cost + B.oil, `${who} does not cost less than the ${big}`);
    ok(T.speed > B.speed && T.health < B.health, `${who} is not faster and weaker than the ${big}`);
    ok(!T.weapons.length && T.seats === 6, `${who}: ${T.weapons.length} weapons, ${T.seats} seats`);
    run(m, () => v.alt === T.height && far(v, h) > 20, 40);

    // to a squad at home, and in
    const home = { x: c.x + (side ? -70 : 70), z: c.z - 20 * g },
      s = add(m, side, 'squad', home);
    order(m, side, { kind: 'load', ids: [s.id], target: v.id });
    let from = 0;
    run(m, () => s.in === v.id, 60, () => (from ||= v.passing ? m.t : 0));
    const load = m.t - from;
    ok(s.in === v.id, `${who} did not pick up a squad: ${noes(m).join()}`);
    ok(v.alt === 0, `${who} did not load on the ground`);
    run(m, () => v.alt === T.height, 30);
    const goal = place(side, -60, 180);
    order(m, side, { kind: 'move', ids: [v.id], x: goal.x, z: goal.z });
    run(m, () => v.order.kind === 'idle' && far(v, goal) < 8, 90);
    ok(far(v, goal) < 8 && far(s, v) < 1, `${who} did not fly its squad over`);
    order(m, side, { kind: 'unload', ids: [v.id] });
    from = 0;
    run(m, () => from && !s.boarding && !s.in, 90, () => (from ||= v.passing ? m.t : 0));
    const unload = m.t - from;
    ok(!s.in && alive(s) && s.health === spec(s).health, `${who} did not let its squad out alive`);
    run(m, () => v.alt === T.height, 30);
    ok(v.alt === T.height, `${who} did not take off again`);
    times.push([load, unload, T.speed, T.health, T.cost, T.oil]);
    say(who, `in after ${load.toFixed(1)} s, out after ${unload.toFixed(1)} s`);
    ok(abs(load - 5) < 0.25 && abs(unload - 3) < 0.25, `${who}: in after ${load.toFixed(1)} s, out after ${unload.toFixed(1)} s`);
    const way = WAYS[who];
    ok(way.seats.length === T.seats, `${who}: the drawing has ${way.seats.length} seats`);
  }
  ok(times.length === 2 && times[0].every((v, i) => abs(v - times[1][i]) < 0.05), `the two sides differ: ${JSON.stringify(times)}`);

  // 6 seats: one rifle squad, or two engineer squads
  for (const [first, second, fit] of [
    ['engineer', 'engineer', 2],
    ['squad', 'squad', 1],
    ['squad', 'engineer', 1],
  ]) {
    const m = fresh(),
      p = place(0, -60, -700),
      v = add(m, 0, 'light', p),
      us = [first, second, 'engineer'].map((t, i) => add(m, 0, t, { x: p.x - 14, z: p.z + i * 9 - 9 }));
    order(m, 0, { kind: 'load', ids: us.slice(0, 2).map(u => u.id), target: v.id });
    run(m, () => us.slice(0, fit).every(u => u.in), 60);
    run(m, () => false, 12);
    ok(v.riders.length === fit, `${first} and ${second}: ${v.riders.length} squads got in, not ${fit}`);
    if (fit === 2) {
      m.seen.length = 0;
      order(m, 0, { kind: 'load', ids: [us[2].id], target: v.id });
      step(m);
      ok(m.events.some(e => e.why === 'There is no room in it'), 'a third engineer squad finds room');
    }
  }

  // shot down with a squad inside: the men are lost with it
  {
    const m = fresh(),
      p = place(0, -60, 200),
      v = hover(m, 0, 'light', p),
      s = inside(m, v, 'squad'),
      lost = m.lost[0];
    add(m, 1, 'air', { x: p.x + 90, z: p.z });
    run(m, () => !alive(v), 30);
    ok(!alive(v), 'air defence cannot shoot it down');
    ok(!alive(s) && m.lost[0] === lost + 2, 'a squad lives through being shot down');
  }

  // the radar delay. The enemy sees it by eye at once, but its small map has it 5 seconds late, and again 5 seconds late
  // once it has been lost. A transport is on the map at once
  for (const side of [0, 1]) {
    const m = fresh(),
      p = place(side, -60, 200),
      eyes = add(m, 1 - side, 'squad', { x: p.x + 120, z: p.z }),
      away = place(side, -60, -700), // well behind its own lines: further than any enemy sees
      v = hover(m, side, 'light', p),
      who = spec(v).name[side];
    eyes.order = { kind: 'hold' };
    empty(eyes);
    for (const again of [false, true]) {
      run(m, () => visible(m, v, 1 - side), 2);
      const first = m.t;
      ok(visible(m, v, 1 - side), `${who} is not seen by a squad 120 m off`);
      ok(shows(m, v, 1 - side), `${who} is not drawn for one who has it in sight`);
      ok(!mapped(m, v, 1 - side), `${who} is on the enemy map at once${again ? ' the second time' : ''}`);
      run(m, () => mapped(m, v, 1 - side), 12);
      const late = m.t - first;
      say(who, again ? 'again' : 'first', `on the enemy map after ${late.toFixed(1)} s`);
      ok(abs(late - DELAY) < 0.15, `${who} is on the enemy map after ${late.toFixed(1)} s, not ${DELAY}`);
      ok(mapped(m, v, side), `${who} is not on its own side's map`);
      // out of everybody's sight until it is lost
      Object.assign(v, away);
      run(m, () => !visible(m, v, 1 - side), 8);
      ok(!visible(m, v, 1 - side), `${who} is never lost`);
      Object.assign(v, p);
    }
    const big = hover(m, side, 'lift', { x: p.x, z: p.z + 40 });
    run(m, () => visible(m, big, 1 - side), 2);
    ok(mapped(m, big, 1 - side), 'a transport is late on the enemy map too');
  }

  // and it can be shot at as soon as it is seen: before the enemy's map has it
  for (const type of ['air', 'squad']) {
    const m = fresh(),
      p = place(0, -60, 200),
      v = hover(m, 0, 'light', p),
      e = add(m, 1, type, { x: p.x + 130, z: p.z });
    e.order = { kind: 'hold' };
    let early = false;
    run(m, () => m.seen.some(x => x.kind === 'shot' && x.to === v.id), 4);
    early = m.seen.some(x => x.kind === 'shot' && x.to === v.id) && !mapped(m, v, 1);
    ok(early, `a ${type} does not shoot at it before the map has it`);
  }

  // on radar only, further off than the crew's own sight: the radar vehicle does not show it for 5 seconds, but with a
  // clear line and in range of its missiles it shoots at once
  {
    const m = fresh(),
      p = place(0, -60, 200),
      v = hover(m, 0, 'light', p),
      e = add(m, 1, 'air', { x: p.x + 470, z: p.z }),
      T = spec(e);
    e.order = { kind: 'hold' };
    empty(e);
    ok(T.sight < 470 && T.radar > 470, 'the test expects 470 m to be radar only');
    run(m, () => visible(m, v, 1), 2);
    const first = m.t;
    ok(visible(m, v, 1), 'the radar vehicle does not pick it up at all');
    ok(!shows(m, v, 1) && !mapped(m, v, 1), 'a radar vehicle shows it at once');
    run(m, () => shows(m, v, 1), 12);
    ok(abs(m.t - first - DELAY) < 0.15, `a radar vehicle shows it after ${(m.t - first).toFixed(1)} s`);
    const [w, f] = [hover(m, 0, 'light', { x: p.x, z: p.z + 300 }), add(m, 1, 'air', { x: p.x + 470, z: p.z + 300 })];
    f.order = { kind: 'hold' };
    run(m, () => !alive(w), 4);
    ok(m.seen.some(x => x.kind === 'shot' && x.to === w.id), 'a radar vehicle with a clear line holds its fire');
  }

  // the computer player is fooled for the same 5 seconds. Its carriers let their squads out when it knows of an enemy
  // near them: for a transport at once, for these 5 seconds later
  for (const [type, least, most] of [
    ['lift', 0, 2.6],
    ['light', DELAY - 0.1, DELAY + 2.6],
  ]) {
    const m = fresh(),
      p = place(0, -60, 200),
      car = add(m, 1, 'carrier', { x: p.x + 150, z: p.z }),
      ai = makeEnemy(m, 1);
    car.order = { kind: 'hold' };
    empty(car);
    inside(m, car, 'squad');
    step(m);
    hover(m, 0, type, p);
    let told = 0;
    m.tape = (side, o) => {
      if (o.kind === 'unload') told ||= m.t;
      m.inbox.push({ ...o, side });
    };
    const from = m.t;
    run(m, () => told, 12, ai);
    const after = told - from;
    say('the computer lets its squad out', after.toFixed(1), 's after a', type, 'appears');
    ok(told && after >= least && after <= most, `the computer knows of a ${type} after ${after.toFixed(1)} s`);
  }

  // a wall is on the small map and drawn as well, though it is no unit and has none of the delay's fields
  {
    const m = fresh(),
      p = place(0, -60, 200),
      w = stand(m, 1, 'wall', p.x, p.z);
    w.seen = [Infinity, Infinity];
    try {
      for (const side of [0, 1])
        ok(mapped(m, w, side) && shows(m, w, side), 'a wall that was found is not on the map');
    } catch (e) {
      er.push(`asking whether a wall is on the map fails: ${e.message}`);
    }
  }

  // those on the Little Bird's benches are outside, so whoever sees it sees them. Those in the Ka-226T's cabin are not seen
  for (const side of [0, 1]) {
    const m = fresh(),
      p = place(side, -60, 200),
      v = hover(m, side, 'light', p),
      s = inside(m, v, 'squad'),
      e = add(m, 1 - side, 'squad', { x: p.x + 120, z: p.z });
    e.order = { kind: 'hold' };
    empty(e);
    run(m, () => visible(m, v, 1 - side), 2);
    ok(drawn(m, s, side), 'its own side does not draw its squad');
    ok(drawn(m, s, 1 - side) === !side, side ? 'the squad in the Ka-226T shows' : 'the men on the benches are unseen');
  }
  return er;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const er = test(console.log);
  console.log(er.length ? er.join('\n') : 'the insertion helicopters work');
  process.exit(er.length ? 1 : 0);
}
