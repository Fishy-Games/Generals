// The guard of the sums: the battle's rules use only arithmetic that gives the same answer in every browser.
// check.mjs runs test(). npm run same shows it in real browsers
import fs from 'fs';
import { parts } from '../core/game/replay.js';
import * as exact from '../core/exact.js';
import { seeded } from '../core/map/river/land.js';

// what a rule file may take from Math: all of these are exact. Everything else there may differ between browsers
const SAFE = 'abs|min|max|floor|ceil|round|trunc|sign|sqrt|imul|fround|PI|SQRT1_2|SQRT2|LN2';
// the lines that hold something else that may differ: Math, powers, the clock, chance, and words or order by the
// language of the browser. toLocaleString is let through only with 'en', which the game uses in words for the player
const OPEN =
  /.*(\bMath\b|\*\*|\bDate\b|\bperformance\b|\bcrypto\b|\bIntl\b|\blocaleCompare\b|\btoLocale\w*\b(?!\(\s*'en'\s*\))).*/g;
// what is wrong in one file's words, line by line
export function unsafe(text) {
  const left = text
    .replace(/^\s*\/\/.*$/gm, '')
    // const { min, max: most } = Math
    .replace(/\{([^{}]*)\}\s*=\s*Math\b(?!\s*\.)/g, (all, names) =>
      names
        .split(',')
        .map(n => n.split(':')[0].trim())
        .every(n => !n || new RegExp(`^(${SAFE})$`).test(n))
        ? ''
        : all,
    )
    .replace(new RegExp(`\\bMath\\.(${SAFE})\\b`, 'g'), '');
  return [...left.matchAll(OPEN)].map(([line]) => line.trim().slice(0, 100));
}

// every answer of one function for many inputs, to the last figure, as one short word
const answers = (f, ...ranges) => {
  const R = seeded('sums'),
    bits = new Float64Array(1),
    words = new Uint32Array(bits.buffer);
  let h = 2166136261,
    far = 0;
  for (let i = 0; i < 200000; i++) {
    const x = ranges.map(([low, high]) => low + (high - low) * R()),
      got = f[0](...x),
      want = f[1](...x);
    bits[0] = got;
    h = Math.imul(h ^ words[0], 16777619);
    h = Math.imul(h ^ words[1], 16777619);
    far = Math.max(far, Math.abs(got - want) / Math.max(1, Math.abs(want)));
  }
  return { mark: (h >>> 0).toString(16), far };
};
// the same on every processor and in every version of Node, or the game's own sums are not exact after all
const OWN = {
  sin: [Math.sin, 'd8386f82', [-700, 700]],
  cos: [Math.cos, 'f58ea2d5', [-700, 700]],
  atan2: [Math.atan2, '765151c', [-2000, 2000], [-2000, 2000]],
  asin: [Math.asin, 'bb784e3e', [-1, 1]],
  hypot: [Math.hypot, 'd31bee41', [-2000, 2000], [-2000, 2000], [-50, 50]],
  pow16: [x => x ** 1.6, '8506ddfb', [0, 2]],
};

const say = v => (Object.is(v, -0) ? '-0' : String(v));

export async function test() {
  const er = [],
    ok = (c, what) => c || er.push('sums: ' + what),
    // data.js is not among the parts, but its numbers must not differ either
    files = await parts();
  const data = new URL('../core/game/data.js', import.meta.url);
  files.set(data.href, fs.readFileSync(data, 'utf8'));
  ok(files.size > 40, `only ${files.size} files of the battle's rules found`);
  for (const [url, text] of files)
    for (const line of unsafe(text))
      ok(false, `${url.slice(url.indexOf('core/'))} can differ between browsers (use core/exact.js): ${line}`);

  // the guard itself sees what it has to see
  for (const bad of [
    'Math.sin(a)',
    'const { PI, hypot } = Math;',
    'const{cos:c}=Math',
    'const M = Math;',
    "Math['atan2'](y, x)",
    'Math.random()',
    'x ** 2',
    'Date.now()',
    'new Date',
    'Math.pow(x, 2)',
    'performance.now()',
    'const { now } = performance;',
    'const { now } = Date;',
    "Date['now']()",
    'a.localeCompare(b)',
    "new Intl.NumberFormat('de')",
    'n.toLocaleString()',
    "n.toLocaleString('de')",
    'd.toLocaleTimeString()',
    'crypto.getRandomValues(a)',
  ])
    ok(unsafe(bad).length, `the guard lets through: ${bad}`);
  for (const good of [
    'const { PI, min, max: most } = Math;',
    'Math.sqrt(2) * Math.floor(x)',
    '// Math.sin differs',
    "cost.toLocaleString('en')",
  ])
    ok(!unsafe(good).length, `the guard stops: ${good}`);

  // noughts keep their sign, and a huge angle still gives an answer at once
  for (const nought of [0, -0])
    for (const other of [0, -0, 1, -1])
      for (const [y, x] of [
        [nought, other],
        [other, nought],
      ])
        ok(Object.is(exact.atan2(y, x), Math.atan2(y, x)), `atan2 is not the built-in one for ${[y, x].map(say)}`);
  for (const a of [1e300, -1e300, 123456789])
    for (const f of [exact.sin, exact.cos]) ok(Math.abs(f(a)) <= 1, `${f.name} of ${a} is ${f(a)}`);

  for (const [name, [builtIn, mark, ...ranges]] of Object.entries(OWN)) {
    const got = answers([exact[name], builtIn], ...ranges);
    ok(got.far < 1e-12, `${name} is wrong by ${got.far}`);
    ok(got.mark === mark, `${name} gives other answers than before (${got.mark}, not ${mark})`);
  }
  return er;
}
