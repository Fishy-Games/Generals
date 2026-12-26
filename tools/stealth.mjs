// Running dark at night: lights off and engine off.  node tools/stealth.mjs
import { pathToFileURL } from 'node:url';
import { riverMatch } from '../core/game/river.js';
import { step, order, spawn } from '../core/game/match.js';
import { DT } from '../core/game/rules.js';
import { DARK, coldTo, engineOff } from '../core/game/stealth.js';

export function test() {
  const er = [],
    ok = (c, say) => c || er.push(`running dark: ${say}`),
    m = riverMatch({ seed: 1 }),
    u = spawn(m, { side: 0, type: 'tank', x: 0, z: 0, turn: 0 }),
    run = s => {
      for (let i = 0; i < s / DT; i++) step(m);
    },
    say = o => {
      order(m, 0, { ids: [u.id], ...o });
      run(0.3);
    };
  say({ kind: 'lights', on: false });
  ok(u.dark, 'the lights stay on');
  say({ kind: 'engine', on: false });
  ok(engineOff(u) && !coldTo(m, u), 'a stopped engine should still be warm at first');
  run(DARK.cool);
  ok(coldTo(m, u), 'the engine never goes cold');
  const x = u.x,
    z = u.z;
  say({ kind: 'move', x: x + 60, z });
  ok(!engineOff(u), 'a move order does not start the engine');
  run(DARK.crank - 1);
  ok(Math.hypot(u.x - x, u.z - z) < 0.5, 'it drives before the engine has started');
  run(4);
  ok(Math.hypot(u.x - x, u.z - z) > 3, 'it never drives again');
  ok(u.dark, 'a move order switched the lights on');
  return er;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) console.log(test().join('\n') || 'ok');
