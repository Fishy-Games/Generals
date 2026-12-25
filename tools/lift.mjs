// Tests the transport helicopters, without drawing. npm run check runs it. Alone: node tools/lift.mjs
import { pathToFileURL } from 'node:url';
import { riverMatch } from '../core/game/river.js';
import { step, order, alive, spawn } from '../core/game/match.js';
import { spec, TYPES } from '../core/game/rules.js';
import { at } from '../core/game/base.js';
import { PLOTS, plotGap, spot, along, ahead, riverAt, steep, RIVER } from '../core/map/river/land.js';
import { barred, BARRIERS, WRECKS } from '../core/map/river/dress.js';
import { layout } from '../core/map/river/plants.js';

const { hypot, max, min, sin, cos } = Math;
const far = (a, b) => hypot(a.x - b.x, a.z - b.z);
// every trunk, at both qualities of drawing
const TREES = [false, true].flatMap(low => {
  const L = layout(low);
  return ['olive', 'acacia', 'pine', 'cypress', 'bare', 'snag'].flatMap(n => L[n]);
});
const ROTOR = [8.2, 10.65]; // half the width of the Black Hawk's and the Mi-8's rotor, in metres
// what is wrong with the ground a helicopter stands on. Worked out here apart from the game's own test
function faults(m, v) {
  const r = ROTOR[v.side],
    { x, z } = v,
    ring = [[x, z], ...Array.from({ length: 8 }, (_, i) => [x + r * cos((i * Math.PI) / 4), z + r * sin((i * Math.PI) / 4)])],
    h = ring.map(p => m.height(...p));
  return [
    TREES.some(t => hypot(t.x - x, t.z - z) < r) && 'a tree',
    plotGap(x, z) < r && 'a house',
    barred(x, z, x, z, r) && 'a wall',
    WRECKS.some(w => hypot(w.x - x, w.z - z) < r) && 'a wreck',
    Math.abs(ahead(x, z) - riverAt(along(x, z))) < RIVER.top && 'the river',
    m.units.some(u => u !== v && alive(u) && !u.in && spec(u).move !== 'air' && hypot(u.x - x, u.z - z) < r) && 'a unit',
    max(...h) - min(...h) > 1.5 && 'a slope',
  ].filter(Boolean);
}

export function test(say = () => {}) {
  const er = [],
    ok = (c, why) => c || er.push(why),
    fresh = (seed = 'lift') => {
      const m = riverMatch({ seed, money: 50000 });
      m.sides[0].oil = m.sides[1].oil = 50000;
      m.seen = [];
      return m;
    },
    add = (m, side, type, x, z) => spawn(m, { side, type, x, z, turn: m.units[side].turn }),
    run = (m, until, most) => {
      const t = m.t;
      while (m.t - t < most && !until()) {
        step(m);
        m.seen.push(...m.events.splice(0));
      }
      return m.t - t;
    },
    // a place a side's units start from, and one across the river. g turns the map half way round for the other side
    place = (side, s, t) => {
      const g = side ? -1 : 1,
        [x, z] = spot(s * g, t * g);
      return { x, z };
    },
    across = (side, p) => (side ? -1 : 1) * (ahead(p.x, p.z) - riverAt(along(p.x, p.z))),
    // a helicopter with a squad already inside
    manned = (m, side, p) => {
      const v = add(m, side, 'lift', p.x, p.z),
        s = add(m, side, 'squad', p.x, p.z);
      s.in = v.id;
      s.order = { kind: 'ride' };
      v.riders = [s.id];
      return [v, s];
    },
    noes = m => m.seen.filter(e => e.kind === 'no').map(e => e.why);
  if (!TYPES.lift) return ['there is no transport helicopter'];

  // both sides: in at home, over the river, out, and the squad walks and fights there
  for (const side of [0, 1]) {
    const who = TYPES.lift.ids[side],
      m = fresh(),
      c = m.units[side],
      v = add(m, side, 'lift', c.x + (side ? -60 : 60), c.z + 40),
      s = add(m, side, 'squad', c.x + (side ? -60 : 60), c.z - 20),
      goal = place(side, -60, 180);
    ok(across(side, s) < -RIVER.top, `${who}: the squad does not start on its own side of the river`);
    order(m, side, { kind: 'load', ids: [s.id], target: v.id });
    const took = run(m, () => s.in === v.id && v.alt === spec(v).height, 120);
    say(who, 'picked a squad up in', took.toFixed(0), 's', noes(m).join());
    ok(s.in === v.id, `${who} did not pick up a squad`);
    ok(m.seen.some(e => e.kind === 'landed' && e.id === v.id), `${who} did not land for its squad`);
    ok(v.alt === spec(v).height, `${who} did not take off again with its squad`);
    order(m, side, { kind: 'move', ids: [v.id], x: goal.x, z: goal.z });
    run(m, () => v.order.kind === 'idle' && far(v, goal) < 8, 120);
    ok(far(v, goal) < 8 && far(s, v) < 1, `${who} did not fly its squad over`);
    order(m, side, { kind: 'unload', ids: [v.id] });
    let bad = null;
    run(
      m,
      () => {
        if (!bad && v.alt === 0 && v.door > 0) bad = faults(m, v);
        return !s.in && !s.boarding && v.door === 0 && v.alt === spec(v).height;
      },
      120,
    );
    ok(!s.in && alive(s) && s.health === spec(s).health, `${who} did not let its squad out alive`);
    ok(bad && !bad.length, `${who} set down on ${bad ? bad.join(' and ') : 'nothing'}`);
    ok(across(side, s) > RIVER.top, `${who} did not set its squad down across the river`);
    ok(v.alt === spec(v).height, `${who} did not take off after setting its squad down`);
    const from = { x: s.x, z: s.z },
      [wx, wz] = m.nav.near('soldier', s.x + (side ? -40 : 40), s.z, s.x, s.z);
    order(m, side, { kind: 'move', ids: [s.id], x: wx, z: wz });
    run(m, () => far(s, from) > 25, 60);
    ok(far(s, from) > 25, `a squad set down by ${who} cannot walk`);
    const e = add(m, 1 - side, 'squad', s.x + (side ? -60 : 60), s.z);
    e.order = { kind: 'hold' };
    e.left.fill(0);
    e.clip.fill(0);
    order(m, side, { kind: 'attack', ids: [s.id], target: e.id });
    run(m, () => e.health < spec(e).health, 30);
    ok(e.health < spec(e).health, `a squad set down by ${who} cannot fight`);
  }

  // Unload at a place, as the computer player would give it: it flies there first
  {
    const m = fresh(),
      p = place(0, -200, 160),
      [v, s] = manned(m, 0, place(0, -60, -700));
    order(m, 0, { kind: 'unload', ids: [v.id], x: p.x, z: p.z });
    run(m, () => !s.in && !s.boarding, 150);
    ok(!s.in && far(s, p) < 90, 'a transport did not take its squad to the place it was told');
  }

  // bad ground: it finds somewhere clear near by, or says so and stays up
  {
    const tree = TREES.find(t => ahead(t.x, t.z) > 150 && Math.abs(t.x) < 700 && Math.abs(t.z) < 700),
      house = PLOTS.find(p => ahead(p.x, p.z) > 100),
      wall = BARRIERS.find(b => ahead(b[0], b[1]) > 100 && Math.abs(b[0]) < 800 && Math.abs(b[1]) < 800),
      wreck = WRECKS.find(w => ahead(w.x, w.z) > 100) || WRECKS[0],
      bed = place(0, 180, riverAt(180)),
      slope = (() => {
        for (let x = -600; x < 600; x += 10) for (let z = -600; z < 600; z += 10) if (steep(x, z, 6) > 0.3) return { x, z };
      })();
    for (const side of [0, 1])
      for (const [what, p] of Object.entries({
        'a tree': tree,
        'a house': house,
        'a wall': wall && { x: wall[0], z: wall[1] },
        'a wreck': wreck,
        'the river bed': bed,
        'a slope': slope,
      })) {
        if (!p) {
          er.push(`the test found no ${what}`);
          continue;
        }
        const m = fresh(),
          [v, s] = manned(m, side, { x: p.x, z: p.z });
        order(m, side, { kind: 'unload', ids: [v.id], x: p.x, z: p.z });
        let bad = null;
        run(
          m,
          () => {
            if (!bad && v.alt === 0 && v.door > 0) bad = faults(m, v);
            return (!s.in && !s.boarding) || noes(m).length;
          },
          150,
        );
        say('at', what, 'side', side, bad ? `set down ${far(v, p).toFixed(0)} m off` : noes(m).join());
        ok(!bad?.length, `told to set down at ${what}, it stood on ${bad?.join(' and ')}`);
        ok(bad || noes(m).length, `told to set down at ${what}, it neither landed nor said why`);
        ok(!bad || far(v, p) < 75, `told to set down at ${what}, it went ${far(v, p).toFixed(0)} m away`);
      }
    // ground taken up by tanks as far as it looks
    const m = fresh(),
      p = place(0, -60, 200),
      [v, s] = manned(m, 0, { x: p.x, z: p.z + 150 });
    for (let a = -84; a <= 84; a += 12)
      for (let b = -84; b <= 84; b += 12) add(m, 0, 'tank', p.x + a, p.z + b).order = { kind: 'hold' };
    order(m, 0, { kind: 'unload', ids: [v.id], x: p.x, z: p.z });
    run(m, () => noes(m).length, 60);
    ok(noes(m).join() === 'No flat, open ground to land near there', `with no room it says: ${noes(m).join() || 'nothing'}`);
    ok(s.in === v.id && v.alt === spec(v).height && v.order.kind === 'idle', 'with no room to land it lands or keeps trying');
    // and the same for a squad that waits there to be picked up
    m.seen.length = 0;
    const [w, t] = [add(m, 0, 'lift', p.x, p.z + 200), add(m, 0, 'sniper', p.x + 6, p.z + 6)];
    order(m, 0, { kind: 'load', ids: [t.id], target: w.id });
    run(m, () => noes(m).length, 60);
    ok(noes(m).includes('No flat, open ground to land near there'), 'it does not say that it cannot pick a squad up');
    ok(t.order.kind === 'idle' && w.alt === spec(w).height, 'a squad it cannot pick up still waits');
  }

  // who rides: every kind of soldier and nothing else, one squad of five or what fits in five seats
  {
    const m = fresh(),
      p = place(0, -60, -700);
    for (const type of Object.keys(TYPES).filter(k => TYPES[k].move && k !== 'drone')) {
      const v = add(m, 0, 'lift', p.x, p.z),
        u = add(m, 0, type, p.x + 14, p.z + 14),
        soldier = TYPES[type].move === 'soldier';
      order(m, 0, { kind: 'load', ids: [u.id], target: v.id });
      run(m, () => u.in === v.id, soldier ? 60 : 8);
      const took = !!u.in || u.order.kind === 'board'; // told to get in counts, even if it never arrives
      ok(took === soldier && !!u.in === soldier, soldier ? `a ${type} cannot fly` : `a transport takes a ${type}`);
      m.units = m.units.filter(q => q !== u && q !== v && q.id !== u.in);
    }
    const v = add(m, 0, 'lift', p.x, p.z),
      us = [0, 1].map(i => add(m, 0, 'squad', p.x + 14, p.z + i * 10));
    ok(spec(v).seats === 5, `it has ${spec(v).seats} seats`);
    order(m, 0, { kind: 'load', ids: us.map(u => u.id), target: v.id });
    run(m, () => us.some(u => u.in), 60);
    run(m, () => false, 20);
    ok(us.filter(u => u.in === v.id).length === 1 && v.riders.length === 1, 'a second squad got in');
    m.seen.length = 0;
    order(m, 0, { kind: 'load', ids: [(us.find(u => !u.in) || us[1]).id], target: v.id });
    step(m);
    ok(m.events.some(e => e.why === 'There is no room in it'), 'a full transport does not say so');
  }

  // shot down with a squad inside: the men are lost with it. Destroyed on the ground they climb out, like from a carrier
  {
    const m = fresh(),
      p = place(0, -60, 200),
      [v, s] = manned(m, 0, p),
      gun = add(m, 1, 'air', ...m.nav.near('vehicle', p.x + 90, p.z)),
      lost = m.lost[0];
    order(m, 0, { kind: 'hold', ids: [v.id] });
    order(m, 1, { kind: 'attack', ids: [gun.id], target: v.id });
    run(m, () => !alive(v), 60);
    ok(!alive(v), 'air defence cannot shoot a transport down');
    ok(!alive(s) && m.lost[0] === lost + 2, 'a squad lives through being shot down');
  }
  {
    const m = fresh(),
      p = place(0, -60, -700),
      v = add(m, 0, 'lift', p.x, p.z),
      s = add(m, 0, 'squad', p.x + 14, p.z + 14);
    order(m, 0, { kind: 'load', ids: [s.id], target: v.id });
    run(m, () => s.in === v.id, 60);
    ok(s.in === v.id && v.alt === 0, 'the squad is not inside a landed transport');
    v.health = 1;
    const gun = add(m, 1, 'tank', ...m.nav.near('vehicle', v.x + 90, v.z));
    order(m, 1, { kind: 'attack', ids: [gun.id], target: v.id });
    run(m, () => !alive(v), 2);
    ok(!alive(v), 'a tank cannot hit a landed transport');
    ok(alive(s) && !s.in && s.health < spec(s).health, 'a squad does not climb out of a transport lost on the ground');
  }

  // without weapons it takes no attack order, and it does not fly at an enemy
  {
    const m = fresh(),
      p = place(0, -60, -700),
      v = add(m, 0, 'lift', p.x, p.z),
      e = add(m, 1, 'squad', p.x + 80, p.z);
    e.order = { kind: 'hold' };
    order(m, 0, { kind: 'attack', ids: [v.id], target: e.id });
    run(m, () => false, 20);
    ok(noes(m).join() === "They can't hurt that", `told to attack, it says: ${noes(m).join() || 'nothing'}`);
    ok(v.order.kind === 'idle' && far(v, p) < 1, 'an unarmed transport flies at an enemy');
  }

  // the heliport makes it, one pad for both kinds of helicopter
  {
    const m = fresh(),
      c = m.units[0],
      h = add(m, 0, 'heliport', c.x, c.z + 90);
    m.nav.block(h.x, h.z, ...spec(h).house, h.turn, h.id);
    add(m, 0, 'power', c.x - 200, c.z + 200);
    ok(spec(h).makes.includes('lift'), 'the heliport does not make transports');
    const oil = m.sides[0].oil;
    order(m, 0, { kind: 'train', from: h.id, type: 'lift' });
    run(m, () => m.units.some(u => u.type === 'lift'), 60);
    const v = m.units.find(u => u.type === 'lift');
    ok(v && v.alt < 3 && far(v, h) < 30, 'a new transport does not start on the pad');
    if (!v) return er;
    ok(oil - m.sides[0].oil === spec(v).oil, 'a transport costs no oil');
    run(m, () => v.alt === spec(v).height && far(v, h) > 20, 40);
    ok(v.alt === spec(v).height, 'a new transport does not take off');
    order(m, 0, { kind: 'move', ids: [v.id], x: at(h, 2, -2.5)[0], z: at(h, 2, -2.5)[1] });
    run(m, () => far(v, h) < 6, 40);
    order(m, 0, { kind: 'rearm', ids: [v.id] });
    ok(v.order.kind !== 'rearm', 'a transport with nothing to fire goes to rearm');
  }
  return er;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const er = test(console.log);
  console.log(er.length ? er.join('\n') : 'the transport helicopters work');
  process.exit(er.length ? 1 : 0);
}
