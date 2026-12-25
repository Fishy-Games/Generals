// Tests when the computer player attacks, with the battle's own rules, without drawing. npm run check runs it.
// Alone: node tools/attacks.mjs
import { riverMatch } from '../core/game/river.js';
import { step, spawn, alive } from '../core/game/match.js';
import { LEVELS } from '../core/game/rules.js';
import { makeEnemy } from '../core/game/enemy.js';
import { pathToFileURL } from 'node:url';

// a computer player with no money, and nobody who fights against it
function setup(side, level) {
  const m = riverMatch({ seed: 'attack', money: 0 }),
    c = m.units.find(u => u.side === side && u.type === 'centre');
  m.units.find(u => u.side !== side && u.type === 'centre').health = 1e9;
  return {
    m,
    ai: makeEnemy(m, side, level),
    tanks: n =>
      Array.from({ length: n }, (_, i) =>
        spawn(m, {
          side,
          type: 'tank',
          x: c.x - 36 + (i % 7) * 12,
          z: c.z * 0.9 - Math.floor(i / 7) * 12 * Math.sign(c.z),
        }),
      ),
  };
}
// when it sends these tanks off, and how many go
function off({ m, ai }, us, most) {
  const end = m.t + most;
  while (m.t < end) {
    ai();
    step(m);
    m.events.length = 0;
    const go = us.filter(u => alive(u) && u.order.kind === 'advance').length;
    if (go) return { t: m.t, go };
  }
  return { t: Infinity, go: 0 };
}

export function test(say = () => {}) {
  const er = [],
    ok = (c, m) => c || er.push(m),
    H = LEVELS.hard,
    whole = H.send[0];
  for (const side of [0, 1]) {
    const start = n => {
        const s = setup(side, 'hard');
        return off(s, s.tanks(n), H.first + H.gap * H.wait + 60);
      },
      full = start(whole),
      few = start(whole / 2);
    say(`side ${side}: ${whole} tanks go at ${full.t.toFixed(0)} s, ${whole / 2} at ${few.t.toFixed(0)} s`);
    ok(full.go === whole && full.t < H.first + 10, `Hard sends ${full.go} of ${whole} tanks at ${full.t.toFixed(0)} s`);
    // the fault: Hard sent 4 units at 8 minutes instead of 16. They were lost, and nobody guarded its trucks
    ok(few.t > H.first + H.gap * 4, `Hard doesn't wait for its whole attack: it sends ${few.go} at ${few.t.toFixed(0)} s`);
    // and it never sits still for ever
    ok(few.t < H.first + H.gap * H.wait + 10, `a poor Hard does not attack with what it has within ${few.t.toFixed(0)} s`);
    // late in a battle fewer are enough, so that a side that is ahead finishes it: 12 of them half an hour in
    const s = setup(side, 'hard');
    s.m.t = (s.m.tick = 14000) / 10;
    off(s, s.tanks(whole), 60);
    const late = off(s, s.tanks(12), 900);
    say(`side ${side}: late in a battle 12 tanks go at ${(late.t / 60).toFixed(1)} minutes`);
    ok(late.go === 12 && Math.abs(late.t - 1800) < 30, `12 tanks go at ${(late.t / 60).toFixed(1)} minutes, not 30`);
  }
  return er;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test(console.log);
  er.forEach(e => console.log(' - ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
