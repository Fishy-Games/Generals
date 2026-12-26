// The computer player's scout buggies: one or two, bought early, to look around. Never replaced, so no money goes into
// them later. They drive from one lookout to the next and keep away from what can hurt them
import { spec, SPECS } from './rules.js';
import { has, full } from './ammo.js';
import { lacks } from './base.js';
import { hypot } from '../exact.js';

const EARLY = 600, // seconds into the battle after which it buys no more (Proposed)
  SHY = 300, // how close an armed vehicle or anti-tank team may come before a scout drives off (Proposed)
  WIDE = 450; // how far to one side of the middle its way in goes (Proposed)
const far = (a, b) => hypot(a.x - b.x, a.z - b.z);

export function makeScouting(m, side, L, give, spot, there) {
  let bought = 0;
  const next = new Map(), // which lookout each scout is on its way to
    ways = new Map(); // the lookouts of each scout
  // where to look, in turn: short of the enemy base, then the supply caches nearest the enemy
  const places = [
    { x: there.x + (spot.x - there.x) * 0.22, z: there.z + (spot.z - there.z) * 0.22 },
    ...m.sites
      .filter(s => s.kind !== 'point')
      .sort((a, b) => far(a, there) - far(b, there))
      .slice(0, 4),
  ];
  // the first lookout is off to one side: one scout goes round by the left, the next by the right
  const wing = s => {
    const x = there.x - spot.x,
      z = there.z - spot.z,
      k = (s * WIDE) / hypot(x, z),
      on = v => Math.max(-900, Math.min(900, v));
    return { x: on((spot.x + there.x) / 2 - z * k), z: on((spot.z + there.z) / 2 + x * k) };
  };
  return {
    // one buggy, bought before anything else the army wants. Only counted when it can be paid for
    buy(S, factory) {
      const T = SPECS[side].scout;
      if (!factory || factory.queue.length || bought >= L.scouts || m.t > EARLY) return;
      if (S.money < T.cost || S.oil < T.oil || lacks(m, side, 'scout')) return;
      give({ kind: 'train', from: factory.id, type: 'scout' });
      bought++;
    },
    drive(scouts, foes) {
      for (const u of scouts) {
        const o = u.order.kind;
        if (o === 'rearm') continue;
        if (!has(u, 0) && !full(u)) {
          give({ kind: 'rearm', ids: [u.id] });
          continue;
        }
        const threat = foes.find(
            f => !spec(f).house && (spec(f).move !== 'soldier' || f.type === 'rocket') && far(f, u) < SHY,
          ),
          hurt = m.t - u.hurt < 2;
        if (!ways.has(u.id)) ways.set(u.id, [wing(ways.size % 2 ? -1 : 1), ...places]);
        const way = ways.get(u.id);
        let i = next.get(u.id) ?? 0;
        if (threat || hurt) {
          if (!u.fled || m.t - u.fled > 8) {
            u.fled = m.t;
            next.set(u.id, i + 1);
            give({ kind: 'move', ids: [u.id], x: spot.x, z: spot.z });
          }
          continue;
        }
        if (u.fled && m.t - u.fled < 8) continue;
        const to = way[i % way.length];
        if (o === 'idle' || far(u, to) < 90) {
          if (far(u, to) < 90) i++;
          const p = way[i % way.length];
          give({ kind: 'move', ids: [u.id], x: p.x, z: p.z });
        }
        next.set(u.id, i);
      }
    },
  };
}
