// The computer player. It sees only what its own units see, pays for everything, and gives the same kinds of orders as a person.
import { TYPES, SPECS, spec, LEVELS, UPGRADES, STRIKE, MOST, REACH } from './rules.js';
import { order, alive, mapped, best } from './match.js';
import { fits, at, done, count, lacks, hubs } from './base.js';
import { has, full } from './ammo.js';
import { locked, fittable } from './kit.js';
import { room } from './cabin.js';
import { based, slots } from './planes.js';
import { worn } from './repair.js';
import { casualty } from './field.js';
import { escort, sick, recall } from './heal.js';
import { unready, flying } from './drone.js';
import { unarmed, worthStriking } from './barrage.js';
import { worthMost } from './research.js';
import { cover } from './airsite.js';
import { holds } from './sniper.js';
import { ruins, rebuildPrice } from './hangars.js';
import { makeScouting } from './scouting.js';
import { errands } from './crews.js';
import { refuge } from './houses.js';
import { sin, cos, atan2, hypot } from '../exact.js';
const far = (a, b) => hypot(a.x - b.x, a.z - b.z);
export function makeEnemy(m, side, level = 'normal') {
  const L = LEVELS[level],
    S = m.sides[side],
    home = m.units.find(u => u.side === side && u.type === 'centre'),
    goal = m.units.find(u => u.side !== side && u.type === 'centre'),
    sent = new Set(),
    groups = [],
    spot = { x: home.x, z: home.z, turn: home.turn },
    there = { x: goal.x, z: goal.z };
  let next = L.first,
    guard = 0,
    wave = 0,
    made = 0,
    flown = false, // it has seen an enemy aircraft that fights
    tried = {};
  const give = o => order(m, side, o),
    scouting = makeScouting(m, side, L, give, spot, there),
    send = (us, to) => us.length && give({ kind: 'advance', ids: us.map(u => u.id), x: to.x, z: to.z });
  // where an attack gathers: on its own side, short of the river. Each attack may take another way across
  const ways = [0, 0.42, -0.42],
    rally = k => {
      const a = ways[k % 3],
        x = spot.x * 0.3,
        z = spot.z * 0.3;
      return { x: x + -z * a * 2.2, z: z + x * a * 2.2 };
    };
  // looks for open ground, starting next to what the building should be near
  const place = (type, to, least) => {
    let best = null,
      b = 1e9;
    for (let r = least; r < least + (type === 'airfield' ? 150 : 95); r += 9)
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2,
          x = to.x + cos(a) * r,
          z = to.z + sin(a) * r,
          turn =
            type === 'airfield'
              ? spot.turn + ((i % 4) * Math.PI) / 2
              : spot.turn +
                (type === 'supply'
                  ? (Math.round((atan2(-(to.z - z), to.x - x) - spot.turn) / (Math.PI / 4)) * Math.PI) / 4
                  : 0);
        const [fx, fz] = at({ x, z, turn }, 22, 0),
          score =
            r +
            hypot(fx - to.x, fz - to.z) * 0.3 +
            (type === 'supply'
              ? far({ x, z }, spot) * 0.25
              : type === 'centre'
                ? far({ x, z }, spot) * 0.1
                : Math.abs(far({ x, z }, spot) - 70) * 0.3);
        if (score < b && !fits(m, side, type, x, z, turn)) {
          b = score;
          best = { x, z, turn };
        }
      }
    return best;
  };
  const housed = new Map(); // houses.js
  return function think() {
    if (m.over || m.challenge?.calm || m.tick % 5) return;
    // the attack groups of a challenge drive by themselves: challenges.js
    const mine = m.units.filter(u => u.side === side && alive(u) && !m.challenge?.raid.has(u.id)),
      army = mine.filter(
        u => spec(u).move && spec(u).weapons.length && !spec(u).plane && !spec(u).buggy && !spec(u).takes && !u.in,
      ),
      // what it knows of. One that is slow to show on radar fools it as long as it fools a player
      seen = m.units.filter(u => u.side !== side && alive(u) && mapped(m, u, side)),
      foes = seen.filter(u => spec(u).weapons.length);
    flown ||= foes.some(f => spec(f).move === 'air');
    if (m.tick % 20 === 0) {
      ride(mine, foes, seen);
      sky(mine, seen);
    }
    if (m.tick % 20 === 0) for (const o of errands(m, mine, spot)) give(o);
    if (m.tick % 20 === 0) fight(mine, army, seen, foes);
    if (m.tick % 20 === 0)
      scouting.drive(
        mine.filter(u => spec(u).buggy),
        foes,
      );
    if (m.tick % Math.round(L.think * 10) === 0) grow(mine, army, foes);
  };

  // squads ride to the front in the carriers that go there, and get out when the enemy is near
  function ride(mine, foes, seen) {
    for (const v of mine) {
      if (v.goTo && v.order.kind === 'idle' && v.door === 0 && (v.riders.length || m.t - v.taxi > 45)) {
        give({ kind: 'advance', ids: [v.id], x: v.goTo.x, z: v.goTo.z });
        v.goTo = null;
      }
      if (v.riders?.length && !v.letOut && (m.t - v.hurt < 3 || seen.some(f => far(f, v) < 230)))
        give({ kind: 'unload', ids: [v.id] });
    }
  }
  function board(us, to) {
    const cars = us.filter(u => spec(u).seats && room(m, u) > 4),
      feet = us.filter(u => u.type === 'squad');
    for (let i = 0; i < Math.min(cars.length, feet.length); i++)
      if (far(cars[i], feet[i]) < 250) {
        give({ kind: 'load', ids: [feet[i].id, cars[i].id] });
        cars[i].taxi = m.t;
        cars[i].goTo = to;
      }
  }
  // planes: jets watch over the base, or go for an aircraft that was seen. The giant goes for the nearest building it knows.
  // Neither goes where it knows an air defence site reaches
  function sky(mine, seen) {
    const sams = seen.filter(t => t.type === 'sam'),
      safe = t => !sams.some(h => far(h, t) <= cover(h));
    for (const u of mine) {
      if (!spec(u).plane || u.back) continue;
      const calm = ['idle', 'hold'].includes(u.order.kind);
      if (u.type === 'jet') {
        const t = seen
          .filter(t => spec(t).move === 'air' && !t.in && safe(t))
          .sort((a, b) => far(a, spot) - far(b, spot))[0];
        if (t && u.order.kind !== 'attack') give({ kind: 'attack', ids: [u.id], target: t.id });
        else if (!t && calm && u.phase !== 'rearm')
          give({ kind: 'circle', ids: [u.id], x: spot.x * 0.8, z: spot.z * 0.8, r: 260 });
      } else if (calm && u.phase !== 'rearm') {
        const t = seen
          .filter(t => (spec(t).house || spec(t).move === 'vehicle') && safe(t))
          .sort((a, b) => far(a, spot) - far(b, spot))[0];
        if (t) give({ kind: 'attack', ids: [u.id], target: t.id });
        else if (u.phase === 'air') give({ kind: 'home', ids: [u.id] });
      }
    }
  }

  function fight(mine, army, seen, foes) {
    const here = u => mine.some(h => spec(h).house && far(u, h) < 190),
      near = foes.filter(here);
    // a unit whose main weapon is empty goes to get more, unless it is in a fight
    const dry = army.filter(
      u =>
        spec(u).move !== 'air' &&
        (!has(u, 0) ||
          (far(u, spot) < 250 && spec(u).weapons.some((w, i) => w.needs && !locked(u, w) && !has(u, i)))) &&
        !u.target &&
        !full(u) &&
        ['idle', 'advance', 'hold'].includes(u.order.kind),
    );
    if (dry.length) give({ kind: 'rearm', ids: dry.map(u => u.id) }); // what is badly damaged and not too far away goes to the repair bay
    // a tank with a thrown track drops out of its attack, so nobody waits for it. Engineers see to it
    for (const u of army)
      if (u.lamed) {
        sent.delete(u.id);
        for (const g of groups) g.ids.delete(u.id);
      }
    const shop = mine.some(h => h.type === 'repair' && done(h)) && S.money > 60,
      line = mine.filter(u => u.order.kind === 'mend').length,
      weak =
        shop && line < 4
          ? army
              .filter(
                u =>
                  worn(u) &&
                  !u.lamed &&
                  !u.target &&
                  !dry.includes(u) &&
                  ['idle', 'advance', 'hold'].includes(u.order.kind) &&
                  (u.health < spec(u).health * 0.5
                    ? far(u, spot) < 500
                    : u.health < spec(u).health * 0.85 && far(u, spot) < 250),
              )
              .slice(0, 4 - line)
          : [];
    if (weak.length) give({ kind: 'mend', ids: weak.map(u => u.id) });
    // a pinned squad that has lost half its men runs home. Easy leaves it lying
    const run = level === 'easy' ? [] : army.filter(u => u.pinned && u.health < spec(u).health * 0.5);
    if (run.length) give({ kind: 'retreat', ids: run.map(u => u.id) });
    // hurt squads go to the field hospital, but not while the base is attacked. The medics go along with a squad
    const ill = near.length ? [] : sick(m, mine, army, spot, S.money);
    if (ill.length) give({ kind: 'treat', ids: ill.map(u => u.id) });
    if (near.length) for (const o of recall(mine)) give(o);
    const away = u =>
      u.lamed ||
      ['rearm', 'mend', 'treat', 'retreat'].includes(u.order.kind) ||
      [dry, weak, ill].some(l => l.includes(u));
    for (const o of escort(army.filter(u => !away(u)))) give(o);
    if (level !== 'easy')
      for (const o of refuge(
        m,
        side,
        army.filter(u => !away(u)),
        foes,
        housed,
      ))
        give(o);
    const soldiers = army.filter(u => !spec(u).heals); // medics don't lead a charge
    // whoever is shot at from further away than it can shoot back moves up, because units never do that by themselves
    for (const u of soldiers) {
      const by = m.t - u.hurt < 3 && !u.target && ['idle', 'hold'].includes(u.order.kind) && m.byId.get(u.by);
      if (by && alive(by) && mapped(m, by, side) && best(u, by) && !holds(u, by) && far(u, by) < 500) send([u], by);
    }
    // someone is at the gates: everyone at home turns out
    if (near.length && m.t > guard) {
      guard = m.t + 12;
      send(
        soldiers.filter(u => !sent.has(u.id) && !u.target && u.order.kind !== 'capture' && !away(u)),
        near[0],
      );
    }
    const houses = seen.filter(u => spec(u).house),
      aim = houses.length ? houses : [there];
    // the spy drone looks ahead of the attack that is on its way, or over the enemy base. Not where it has seen air defence
    if (S.money > 1200 && !flying(m, side) && !unready(m, side)) {
      const u = army.find(u => groups.some(g => g.go && g.ids.has(u.id))),
        to = u ? aim.slice().sort((a, b) => far(a, u) - far(b, u))[0] : there;
      if (!foes.some(f => (f.type === 'air' && far(f, to) < 500) || (f.type === 'sam' && far(f, to) < cover(f))))
        give({ kind: 'spy', x: to.x, z: to.z });
    }
    // an artillery strike on whatever is worth most. The money for the army comes first
    if (L.strikes && S.money > STRIKE.cost * 2.5 && !unarmed(m, side)) {
      const to = worthStriking(m, side, foes);
      if (to) give({ kind: 'strike', ...to });
    }
    for (const g of groups) {
      const us = army.filter(u => g.ids.has(u.id));
      if (!us.length) {
        g.done = true;
        continue;
      }
      // wait until most have gathered. Soldiers set off first and helicopters last, so they arrive together
      if (!g.go) {
        const near = us.filter(u => far(u, g.at) < 110);
        if (m.t - g.t < 25 || (near.length < us.length * 0.85 && m.t - g.t < 260)) continue;
        g.go = m.t;
      }
      const late = { soldier: 0, vehicle: g.foot ? 60 : 0, air: g.foot ? 85 : 14 },
        free = us.filter(
          u =>
            u.order.kind === 'idle' &&
            !u.target &&
            !away(u) &&
            !(u.taxi && m.t - u.taxi < 45 && !u.riders?.length) &&
            m.t - g.go >= late[spec(u).move],
        );
      if (free.length) {
        const c = free[0],
          by = (l, d) => l.filter(t => far(t, c) < d).sort((a, b) => far(a, c) - far(b, c) || a.id - b.id)[0];
        send(free, by(foes, 420) || aim.slice().sort((a, b) => far(a, c) - far(b, c))[0]);
      }
    }
    for (let i = groups.length; i--;) if (groups[i].done) groups.splice(i, 1);
    if (m.t < next) return;
    const rest = soldiers.filter(u => !sent.has(u.id) && u.order.kind !== 'capture' && !away(u)),
      size = Math.min(40, L.send[0] + wave * L.send[1]),
      late = level === 'hard' && m.t > 1320,
      // Proposed: after 22 minutes 24 are enough. Fewer are lost for nothing, because supplies never run out and the enemy builds up again
      enough = late ? Math.min(size, 24) : size;
    // Hard waits much longer for them than the others. A few units sent early are lost, and nobody guards the trucks
    if (rest.length < enough && m.t < next + L.gap * L.wait) return;
    // a few stay at home. Late in a battle Hard sends everyone it has
    const stay = wave && level !== 'easy' && !late ? 2 : 0,
      go = rest.sort((a, b) => far(a, there) - far(b, there) || a.id - b.id).slice(0, Math.max(1, rest.length - stay));
    if (!go.length || rest.length < 4) return;
    next = m.t + L.gap;
    for (const u of go) sent.add(u.id);
    const to = rally(wave++);
    groups.push({ ids: new Set(go.map(u => u.id)), at: to, t: m.t, foot: go.some(u => spec(u).move === 'soldier') });
    send(go, to);
    board(go, to);
  }

  function grow(mine, army, foes) {
    const of = t => mine.filter(u => u.type === t),
      up = t => of(t).filter(done),
      n = t => of(t).length,
      coming = t => mine.reduce((k, h) => k + (h.queue || []).filter(q => q === t).length, 0),
      train = (h, type) => h && h.queue.length < 2 && give({ kind: 'train', from: h.id, type }),
      idle = u => u.order.kind === 'idle';
    const caches = m.sites.filter(s => s.kind === 'cache').sort((a, b) => far(a, spot) - far(b, spot)),
      posts = of('post'),
      bases = hubs(m, side),
      near = s => bases.some(h => far(h, s) < REACH - 30),
      served = s => up('supply').some(h => far(h, s) < 130),
      gone = m.units.filter(u => u.side === side && u.type === 'truck' && !alive(u) && m.t - u.died < 300),
      calm = s =>
        far(s, there) - far(s, spot) > 300 && !foes.some(f => far(f, s) < 250) && !gone.some(u => far(u, s) < 250),
      trucks = of('truck');
    // a cache with a supply centre beside it gets trucks. When there is none, they drive out to the nearest
    let working = caches.filter(served);
    const away = caches.filter(s => !near(s) && calm(s));
    // nothing safe is left: idle trucks earn nothing, so they try the caches nearer the enemy
    if (!working.length) working = away.slice(0, 1);
    if (!working.length)
      working = caches
        .filter(s => !foes.some(f => far(f, s) < 250) && !gone.some(u => far(u, s) < 250))
        .slice(0, Math.max(1, L.roam));
    else if (m.t > 200) working.push(...away.slice(0, L.roam));
    const bare = caches.find(s => near(s) && !served(s) && calm(s) && !of('supply').some(h => far(h, s) < 130));
    // buildings have to stand near a command centre, so a mobile command post goes to the next cache first
    const [best, gain] = worthMost(m, side, army),
      WORTH = 500;
    const next = caches.find(s => !near(s) && calm(s) && !mine.some(h => h.type === 'centre' && far(h, s) < REACH)),
      grown = n('centre') + posts.length + coming('post'),
      wide =
        next && up('factory').length && grown < L.centres && m.t > L.first && army.length >= L.send[0] * 1.5 * grown;
    for (const u of posts)
      if (idle(u) && next && !(tried['post' + u.id] > m.t)) {
        tried['post' + u.id] = m.t + 20;
        const p = place('centre', next, 55);
        if (p) give({ kind: 'unpack', ids: [u.id], ...p });
      }
    if (wide && !coming('post')) train(up('factory').sort((a, b) => a.queue.length - b.queue.length)[0], 'post');
    // what to put up next, most needed first: [what, how near to, metres away, when]
    const soft = level === 'easy',
      dock =
        L.docks > n('supply') &&
        trucks.length + coming('truck') >= 4 * n('supply') &&
        working.length * L.trucks >= trucks.length,
      cars = army.filter(u => spec(u).move === 'vehicle').length;
    let want =
      [
        ['centre', spot, 0, !n('centre')],
        ['supply', bare || spot, 26, !n('supply')],
        ['barracks', spot, 30, !n('barracks')],
        ['power', spot, 30, !n('power')],
        ['supply', spot, 40, dock && L.docks > 3 && n('supply') < 2],
        ['factory', spot, 34, !n('factory')],
        ['power', spot, 30, S.made - S.used < 3 && up('power').length === n('power')],
        ['sam', spot, 40, flown && !soft && n('sam') < (level === 'hard' ? 2 : 1) && S.money > 1500],
        ['supply', bare, 26, bare && m.t > 200],
        ['supply', spot, 40, dock],
        ['repair', spot, 34, !n('repair') && m.t > 600 && !soft && cars > 2],
        [
          'hospital',
          spot,
          34,
          !n('hospital') && m.t > 600 && !soft && army.filter(u => spec(u).move === 'soldier').length > 4,
        ],
        ['heliport', spot, 46, !n('heliport') && m.t > 300 && !soft],
        ['factory', spot, 34, n('factory') < L.factories && trucks.length > 3 && S.money > 2600],
        ['radar', spot, 34, !n('radar') && m.t > 700 && !soft && S.money > 2200],
        ['lab', spot, 34, !n('lab') && gain > WORTH * 2 && S.money > 2200],
        [
          'airfield',
          spot,
          90,
          !soft && !n('airfield') && m.t > 660 && n('heliport') && S.oil > SPECS[side].jet.oil * 1.4 && S.money > 3000,
        ],
        ['barracks', spot, 30, S.money > 4000 && n('barracks') < 2],
      ].find(w => w[3]) || null;
    const building = mine.some(h => spec(h).house && !done(h)),
      team = of('engineer');
    if (building && S.money < 2500) want = null;
    if (want && want[1] && team.length && !(tried[want[0]] > m.t)) {
      const [type, to, least] = want;
      if (!lacks(m, side, type)) {
        const p = place(type, to, least);
        tried[type] = m.t + (p ? 2 : 30);
        if (p) give({ kind: 'build', type, ...p });
      }
    }
    const lab = up('lab')[0],
      better = lab && !lab.queue.length && gain > WORTH ? best : null;
    const short =
        working.length &&
        trucks.length + coming('truck') < Math.min(L.trucks * working.length, 4 * up('supply').length),
      keep =
        (want && !building ? SPECS[side][want[0]].cost : 0) +
        (wide ? SPECS[side].post.cost : 0) +
        (short ? SPECS[side].truck.cost : 0) +
        (up('barracks').length && !S.has.has('flags') && !coming('flags') ? UPGRADES.flags.cost : 0) +
        (better ? UPGRADES[better].cost : 0),
      spare = S.money - keep - L.spare,
      // without a command centre a barracks makes the engineers, who put up a new one
      school = up('centre')[0] || up('barracks').sort((a, b) => a.queue.length - b.queue.length)[0];
    if (team.length + coming('engineer') < (level === 'easy' || m.t < 60 ? 1 : 2) && S.money >= 500)
      train(school, 'engineer');
    // mend what is damaged once it is quiet
    const hurt = mine.find(h => spec(h).house && h.health < spec(h).health * (done(h) ? 0.7 : 0));
    // put a lost hangar up again when the money can be spared and it is quiet there
    for (const h of up('airfield'))
      for (const s of ruins(h))
        if (
          !alive(m.byId.get(h.sheds[s])) &&
          team.length &&
          spare >= rebuildPrice(h, s) &&
          !foes.some(f => far(f, h) < 200)
        )
          give({ kind: 'rebuild', from: h.id, slot: s });
    for (const u of team)
      if (idle(u)) {
        const car = casualty(m, mine, spot, foes);
        if (hurt && !foes.some(f => far(f, hurt) < 200)) give({ kind: 'work', target: hurt.id, ids: [u.id] });
        else if (car && (car.lamed || S.money > 100)) give({ kind: 'work', target: car.id, ids: [u.id] });
        else if (!bases.some(h => far(u, h) < 160) && !building)
          give({ kind: 'move', ids: [u.id], x: spot.x + 30, z: spot.z + 10 });
      }
    // without trucks there is no more money. Then a truck comes before any soldier, even if a building has to be sold for it
    const close = foes.some(f => far(f, spot) < 220),
      poor = caches.length > 0 && up('supply').length > 0 && trucks.length + coming('truck') < 2 && !close,
      fare = SPECS[side].truck.cost;
    if (poor && !trucks.length && !coming('truck') && S.money < fare) {
      if (mine.some(h => alive(h) && h.selling)) return; // the money is on its way
      const extra =
        up('heliport')[0] ||
        up('factory')[1] ||
        up('barracks')[1] ||
        (up('supply').length > 1 && up('supply').sort((a, b) => far(b, spot) - far(a, spot))[0]) ||
        up('factory')[0];
      if (extra) give({ kind: 'sell', from: extra.id });
      return;
    }
    // trucks, spread over the supply centres
    if (short && S.money >= 500) train(up('supply').sort((a, b) => a.queue.length - b.queue.length)[0], 'truck');
    const at = s => trucks.filter(t => t.order.kind === 'gather' && t.order.site === s.i),
      crowd = working.length > 1 && working.map(at).find(l => l.length > L.trucks),
      extra =
        crowd &&
        crowd.filter(t => t.order.phase === 'go' && !t.order.in && !t.legs?.length).sort((a, b) => b.id - a.id)[0];
    for (const u of trucks)
      if ((idle(u) || u === extra) && working.length) {
        const s = working.slice().sort((a, b) => at(a).length - at(b).length || far(a, spot) - far(b, spot))[0];
        give({ kind: 'gather', ids: [u.id], site: s.i });
      }
    // oil. Tanks and helicopters can't be made without it, so the upgrade and one rifle squad come before the war factory
    const camp = up('barracks').sort((a, b) => a.queue.length - b.queue.length)[0];
    if (camp && !S.has.has('flags') && !coming('flags')) {
      if (!lacks(m, side, 'flags')) give({ kind: 'train', from: camp.id, type: 'flags' });
      return;
    }
    if (camp && !m.sites.some(s => s.side === side) && !n('squad') && !coming('squad') && !lacks(m, side, 'squad')) {
      train(camp, 'squad');
      return;
    }
    if (S.has.has('flags')) {
      const wells = m.sites
        .filter(s => s.kind === 'well')
        .sort((a, b) => far(a, spot) - far(b, spot))
        .slice(0, L.wells + 1);
      for (const s of wells) {
        if (
          s.flag[side] === side ||
          army.some(u => u.order.kind === 'capture' && u.order.site === s.i) ||
          tried['well' + s.i] > m.t
        )
          continue;
        const u = army
          .filter(u => u.type === 'squad' && idle(u) && !sent.has(u.id))
          .sort((a, b) => far(a, s) - far(b, s))[0];
        if (u) {
          tried['well' + s.i] = m.t + 150;
          give({ kind: 'capture', ids: [u.id], site: s.i });
        }
        break;
      }
    }
    if (poor && S.money < fare * 3) return;
    scouting.buy(S, up('factory')[0]);
    // rockets for the rifle squads, once there are a few of them
    if (camp && n('squad') >= 3 && !S.has.has('rockets') && !coming('rockets') && spare >= UPGRADES.rockets.cost)
      give({ kind: 'train', from: camp.id, type: 'rockets' });
    // then half of them get some, one at a time. The rest stay cheap
    if (S.has.has('rockets') && spare >= UPGRADES.rockets.each) {
      const squads = army.filter(u => fittable(u) || u.bought.has('rockets')),
        next = squads.find(u => fittable(u) && !u.fitting);
      if (next && squads.filter(u => u.fitting || !fittable(u)).length < squads.length / 2)
        give({ kind: 'equip', ids: [next.id] });
    }
    if (better && spare >= 0) train(lab, better);
    // the research that unlocks the artillery strike, when there is money to spare
    else if (L.strikes && lab && !lab.queue.length && !S.has.has('artillery') && spare >= UPGRADES.artillery.cost)
      train(lab, 'artillery');
    // the army: mostly tanks, with a share of everything else
    if (count(m, side) >= MOST - 4 || army.length >= L.army || (spare < 300 && !foes.some(f => far(f, spot) < 220)))
      return;
    let oil = S.oil,
      money = Math.max(spare, foes.some(f => far(f, spot) < 220) ? S.money : 0);
    const buy = (h, type) => {
      const T = SPECS[side][type],
        drops = T.oil || 0;
      if (h && h.queue.length < 2 && money >= T.cost && oil >= drops) {
        money -= T.cost;
        oil -= drops;
        give({ kind: 'train', from: h.id, type });
        made++;
      }
    };
    const air = foes.some(f => spec(f).helicopter), // air defence is for any of them
      share = t => n(t) + coming(t),
      fly = up('heliport').length > 0 && share('heli') < Math.min(4, army.length / 7);
    // planes come out of oil it can spare: tanks win the battle
    for (const h of up('airfield')) {
      if (oil < SPECS[side].jet.oil * 1.4) break;
      if (
        based(m, h).filter(u => u.type === 'jet').length + h.queue.filter(q => q === 'jet').length <
        Math.min(2, slots(h, 'jet').length)
      )
        buy(h, 'jet');
      else if (level === 'hard' && h.size < 4 && !h.queue.length && money > 9000) {
        give({ kind: 'train', from: h.id, type: 'grow' });
        money -= 2500;
      } else if (slots(h, 'giant').length && !based(m, h).some(u => u.type === 'giant') && !h.queue.includes('giant'))
        buy(h, 'giant');
    }
    // helicopters take a lot of oil: when one is due, the war factories leave it alone. Short of oil, it trains more soldiers
    if (!fly)
      for (const h of up('factory'))
        buy(
          h,
          (air ? share('air') < 3 : share('air') < Math.floor(army.length / 12))
            ? 'air'
            : share('carrier') * 2 < share('tank')
              ? 'carrier'
              : 'tank',
        );
    // with oil for a tank and a war factory standing idle, it saves up instead of buying more soldiers
    for (const h of up('heliport')) if (fly && share('heli') < 4) buy(h, 'heli');
    if (up('factory').some(h => !h.queue.length) && S.oil >= SPECS[side].tank.oil && army.length > 5)
      money -= SPECS[side].tank.cost;
    // a few snipers, once it has riflemen
    if (share('squad') > 1 && share('sniper') < L.snipers) buy(up('barracks')[0], 'sniper');
    // on foot: mostly rifle squads, an anti-tank team for every two of them and, above Easy, a machine gun team for
    // every three. Proposed: Hard has two anti-tank teams for every rifle squad, because it fights mostly vehicles
    for (const h of up('barracks'))
      if (!soft && share('medic') < Math.min(2, Math.floor((share('squad') + share('rocket')) / 3))) buy(h, 'medic');
      else if (
        share('squad') + share('rocket') + share('mg') <
        (up('factory').length ? Math.max(6, (army.length + 4) * (S.oil < 600 ? 0.6 : 0.4)) : 5)
      )
        buy(
          h,
          share('rocket') * (level === 'hard' ? 0.5 : 2) < share('squad')
            ? 'rocket'
            : level !== 'easy' && share('mg') * 3 < share('squad')
              ? 'mg'
              : 'squad',
        );
  }
}
