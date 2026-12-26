// Tests veterans: who is credited with a kill, when a rank is reached, what it makes better, and what it is called.
// npm run check runs it. Alone: node tools/veterans.mjs
import { riverMatch } from '../core/game/river.js';
import { step, order, spawn, wreck, alive, men } from '../core/game/match.js';
import { spec, SPECS, VETERANS, retune } from '../core/game/rules.js';
import { rankName, rankMark, scaled } from '../core/game/veterans.js';
import { pathToFileURL } from 'node:url';

export function test(say = () => {}) {
  const er = [],
    ok = (c, m) => c || er.push(m),
    near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  // the river battle's rules on flat, open ground with nothing on it
  const field = () => {
      const m = riverMatch({ seed: 'veterans' });
      m.height = () => 0;
      m.tall = () => 0;
      m.over = {};
      m.obstacles.clear();
      Object.assign(m.nav, { free: () => true, solid: () => false, wall: () => false, pocket: () => false });
      return m;
    },
    add = (m, side, type, x, z = 0) => spawn(m, { side, type, x, z, turn: side ? Math.PI : 0 }),
    kill = (m, by, t) => wreck(m, t, t.health, by.id),
    ranked = m => m.events.filter(e => e.kind === 'rank');

  // a new unit is a private with the numbers as they are
  {
    const m = field(),
      u = add(m, 0, 'tank', 0);
    ok(!u.vet && spec(u) === SPECS[0].tank && u.health === SPECS[0].tank.health, 'a new unit already has a bonus');
    ok(rankName(u) === 'Private', `a new tank crew is called ${rankName(u)}`);
  }

  // every unit that can shoot, on both sides, is better with a rank, by the same share, and nothing else changes
  {
    let n = 0;
    for (const side of [0, 1])
      for (const [type, S] of Object.entries(SPECS[side])) {
        if (!S.weapons.length) continue;
        n++;
        const T = spec({ side, type, tier: S.arming && S.arming.length - 1, vet: { rank: 6 } }),
          k = 1 + 6 * VETERANS.bonus,
          id = S.ids[side];
        for (const f of ['health', 'speed', 'turn', 'turret', 'sight', 'radar'])
          if (S[f]) ok(near(T[f], S[f] * k), `${id}: ${f} is ${T[f]} with the highest rank, not ${S[f] * k}`);
        S.weapons.forEach((w, i) => {
          const v = T.weapons[i];
          ok(near(v.reload, w.reload / k), `${id}: ${w.name} reloads no faster`);
          if (w.change) ok(near(v.change, w.change / k), `${id}: ${w.name} changes magazine no faster`);
          for (const a in w.damage) ok(near(v.damage[a], w.damage[a] * k), `${id}: ${w.name} hits ${a} no harder`);
          ok(v.range === w.range && v.velocity === w.velocity && v.carried === w.carried, `${id}: ${w.name} changes`);
        });
        ok(T.cost === S.cost && T.men === S.men && T.accel === S.accel, `${id}: a rank changes its price or size`);
      }
    ok(n >= 16, `only ${n} units can shoot`);
  }

  // kills: a tank for a tank is one rank. Trucks count for less, a rifle squad that kills a tank jumps up, and one
  // message comes for each new rank, not for each kill
  {
    const m = field(),
      u = add(m, 0, 'tank', 0),
      truck = () => add(m, 1, 'truck', 100);
    kill(m, u, truck());
    ok((u.vet?.rank || 0) === 0 && !ranked(m).length, 'one truck makes a tank crew a veteran');
    kill(m, u, truck());
    kill(m, u, truck());
    ok(u.vet.rank === 1 && ranked(m).length === 1, `three trucks: rank ${u.vet.rank}, ${ranked(m).length} messages`);
    ok(ranked(m)[0].id === u.id && ranked(m)[0].side === 0, 'the message names the wrong unit');
    kill(m, u, truck());
    ok(ranked(m).length === 1, 'a message for a kill that brought no new rank');
    ok(near(spec(u).health, SPECS[0].tank.health * 1.01), 'a rank does not add hitpoints');
    ok(u.health === spec(u).health, 'a whole unit is damaged after it gains a rank');

    const s = add(m, 0, 'squad', 0, 40);
    s.health = spec(s).health * 0.6;
    const were = men(s);
    kill(m, s, add(m, 1, 'tank', 100));
    ok(s.vet.rank === 2, `a rifle squad that kills a tank is rank ${s.vet.rank}`);
    ok(Math.abs(s.health / spec(s).health - 0.6) < 1e-9 && men(s) === were, 'a damaged unit heals, or men come back');
    say(`a squad that kills a tank: ${rankName(s)}`);
  }

  // the table: 1, 2.5, 4.5, 7, 10 and 14 times its own price destroyed, and no higher than that
  {
    const m = field(),
      u = add(m, 0, 'tank', 0),
      got = [];
    for (let i = 1; i <= 20; i++) {
      kill(m, u, add(m, 1, 'tank', 100));
      got.push(u.vet.rank);
    }
    const want = Array.from({ length: 20 }, (_, i) => [1, 2.5, 4.5, 7, 10, 14].filter(n => i + 1 >= n).length);
    ok(got.join() === want.join(), `ranks after each tank: ${got}`);
  }

  // nothing for your own side, or for a death that nobody caused
  {
    const m = field(),
      u = add(m, 0, 'tank', 0),
      friend = add(m, 0, 'tank', 50),
      foe = add(m, 1, 'tank', 100);
    kill(m, u, friend);
    wreck(m, foe, foe.health);
    ok(!u.vet, 'a kill is counted that is not one');
  }

  // a shot lands later: the kill is the shooter's, even when he is dead by then, and even when it hits another enemy
  // than the one aimed at
  for (const other of [false, true]) {
    const m = field(),
      u = add(m, 0, 'tank', -300),
      aimed = add(m, 1, 'tank', 0),
      t = other ? add(m, 1, 'tank', -10) : aimed;
    t.health = 1;
    for (const e of [aimed, t]) {
      e.left.fill(0);
      e.order = { kind: 'hold' };
    }
    u.seen[1] = aimed.seen[0] = 0;
    order(m, 0, { kind: 'attack', ids: [u.id], target: aimed.id });
    for (let i = 0; i < 100 && !m.flying.length; i++) {
      aimed.seen[0] = m.t;
      step(m);
    }
    ok(m.flying.length, 'the tank does not fire');
    if (!other) wreck(m, u, u.health);
    m.events.length = 0;
    for (let i = 0; i < 100 && alive(t); i++) {
      aimed.seen[0] = m.t;
      step(m);
    }
    ok(!alive(t), `the shot does not destroy ${other ? 'the tank in the way' : 'the target'}`);
    if (other) ok(alive(aimed), 'the tank behind is hit too');
    ok(u.vet?.rank === 1, `a kill ${other ? 'of a tank in the way' : 'by a dead crew'} is not counted`);
    if (!other) ok(!ranked(m).length && u.health === 0, 'a dead crew is promoted out loud');
  }

  // what the ranks are called, on the ground and in the air
  {
    const names = (side, type) =>
      [0, 1, 2, 3, 4, 5, 6].map(rank => rankName({ side, type, vet: { rank } })).join(', ');
    ok(
      names(0, 'tank') ===
        'Private, Private First Class, Corporal, Sergeant, Staff Sergeant, Sergeant First Class, Master Sergeant',
      `USA ground: ${names(0, 'tank')}`,
    );
    ok(
      names(1, 'squad') ===
        'Private, Yefreitor, Junior Sergeant, Sergeant, Senior Sergeant, Starshina, Praporshchik',
      `Russia ground: ${names(1, 'squad')}`,
    );
    ok(
      names(0, 'jet') ===
        'Warrant Officer, Second Lieutenant, First Lieutenant, Captain, Major, Lieutenant Colonel, Colonel',
      `USA pilots: ${names(0, 'jet')}`,
    );
    ok(
      names(1, 'heli') ===
        'Junior Lieutenant, Lieutenant, Senior Lieutenant, Captain, Major, Lieutenant Colonel, Colonel',
      `Russia pilots: ${names(1, 'heli')}`,
    );
  }

  // what the unit card shows: one unit its rank, a group the highest, and nothing while nobody has one
  {
    const a = { side: 0, type: 'tank' },
      b = { side: 0, type: 'tank', vet: { rank: 3 } };
    ok(rankMark([a]) === null, 'a card shows a rank where there is none');
    ok(rankMark([b]).name === 'Sergeant' && rankMark([b]).words === 'Sergeant, 3% better', 'the card of a sergeant is wrong');
    ok(rankMark([a, b]).name === 'Up to Sergeant', `a group is shown as ${rankMark([a, b]).name}`);
  }

  // numbers changed during a battle: no squad gains or loses a man, whatever its rank
  try {
    const m = field(),
      us = ['squad', 'rocket'].flatMap(type =>
        [0, 1, 2, 3, 4, 5, 6].flatMap(rank =>
          Array.from({ length: spec({ side: 0, type }).men }, (_, i) => {
            const u = add(m, 0, type, rank * 20, i * 20);
            u.vet = { xp: 0, rank };
            u.health = (spec(u).health / spec(u).men) * (i + 1);
            return u;
          }),
        ),
      ),
      had = us.map(men);
    for (const bonus of [0.015, 0.03, 0.007, 0.01]) {
      const was = us.map(u => spec(u).health);
      retune({ 'game/veterans/bonus': bonus });
      us.forEach((u, i) => (u.health = scaled(u, u.health / was[i])));
      const wrong = us.filter((u, i) => men(u) !== had[i] || u.health > spec(u).health);
      ok(!wrong.length, `bonus ${bonus}: ${wrong.length} squads have the wrong number of men or too much health`);
    }
  } finally {
    retune({});
  }

  // planes that are lost with their airfield count too
  {
    const m = field(),
      u = add(m, 0, 'tank', 0),
      h = add(m, 1, 'airfield', 300),
      jet = add(m, 1, 'jet', 300);
    Object.assign(jet, { home: h.id, slot: 1, phase: 'ready' });
    kill(m, u, h);
    const worth = T => T.cost + (T.oil || 0),
      [own, field_, plane] = [
        [0, 'tank'],
        [1, 'airfield'],
        [1, 'jet'],
      ].map(([side, type]) => worth(SPECS[side][type]));
    ok(!alive(jet), 'a plane outlives its airfield');
    ok(near(u.vet.xp, (field_ + plane) / own), `an airfield with one jet gave ${u.vet.xp}`);
  }

  // an air defence site has a number of its own for what it does to planes
  for (const side of [0, 1]) {
    const T = spec({ side, type: 'sam', vet: { rank: 6 } }),
      S = SPECS[side].sam;
    ok(near(T.planeDamage, S.planeDamage * 1.06), `a veteran site does ${T.planeDamage} to a plane`);
  }

  // the tuning panel changes them
  try {
    ok(!retune({ 'game/veterans/bonus': 0.05, 'game/veterans/ranks/0': 3 }).length, 'the numbers cannot be tuned');
    const m = field(),
      u = add(m, 0, 'tank', 0);
    kill(m, u, add(m, 1, 'tank', 100));
    ok(!u.vet.rank, 'a tuned first rank is not used');
    ok(near(spec({ side: 0, type: 'tank', vet: { rank: 1 } }).health, SPECS[0].tank.health * 1.05), 'a tuned bonus');
  } finally {
    retune({});
  }
  ok(near(spec({ side: 0, type: 'tank', vet: { rank: 1 } }).health, SPECS[0].tank.health * 1.01), 'the bonus stays');
  return er;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const er = test(console.log);
  er.forEach(e => console.log('     - ' + e));
  console.log(er.length ? 'FAIL veterans' : 'ok   veterans');
  process.exit(er.length ? 1 : 0);
}
