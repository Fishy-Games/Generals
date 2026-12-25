// Tests "Report a bug": the address the button in the pause menu opens. Nothing is opened or sent. npm run check runs it.
// Alone: node tools/report.mjs
import fs from 'fs';
import { bugAddress, noteError, FORM, LONGEST } from '../core/game/report.js';
import { pathToFileURL } from 'node:url';

export function test() {
  const er = [],
    ok = (c, m) => c || er.push(m),
    yml = fs.readFileSync('.github/ISSUE_TEMPLATE/problem.yml', 'utf8'),
    ids = [...yml.matchAll(/^\s+id: (\S+)/gm)].map(m => m[1]),
    agent =
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
    battle = {
      version: 'Version 7',
      side: 1,
      level: 'Hard',
      seed: '1766650000000-2',
      time: 754.3,
      graphics: 'auto',
      low: true,
      speed: '1.7',
      edge: 'off',
      width: 390,
      height: 844,
      ratio: 3,
      touch: true,
      agent,
      tests: { 'm1a2-abrams/health': 900, 'keys/battle/army': 'q' },
    },
    read = facts => {
      const address = bugAddress(facts),
        url = new URL(address);
      return { address, url, q: Object.fromEntries(url.searchParams) };
    };

  // the right form, and only fields it has. What happened is left for the player, who has to write it
  {
    const { address, q } = read(battle);
    ok(address.startsWith(FORM + '?'), `the address is not the form's: ${address.slice(0, 80)}`);
    ok(FORM === 'https://github.com/Fishy-Games/Generals/issues/new', `the form is at ${FORM}`);
    ok(q.template === 'problem.yml', `the template is ${q.template}`);
    for (const k in q) ok(k === 'template' || ids.includes(k), `the bug form has no field called ${k}`);
    ok(ids.includes('details') && q.details && q.where, 'the fields of the battle are empty');
    ok(!('what' in q), 'what happened is filled in, so a player could send it without a word');
  }

  // everything that helps to play it again
  {
    const { q } = read(battle);
    for (const line of [
      'Version: 7',
      'Side: Russia',
      'Enemy strength: Hard',
      'Map: Dry River',
      'Battle number: 1766650000000-2',
      'Battle time: 12:34',
      'Graphics: low (setting: auto)',
      'Camera speed: Fast. Screen edge moves the camera: off',
      'Window: 390 x 844, pixel ratio 3, touch screen',
      'Browser: Chrome on Android',
      'Test numbers: 2',
      'm1a2-abrams/health = 900',
      'keys/battle/army = q',
      'Errors: none',
    ])
      ok(q.details.split('\n').includes(line), `the details lack "${line}":\n${q.details}`);
    ok(q.where === 'The battle, Chrome on Android, version 7', `where is "${q.where}"`);
    // nothing more about the browser than its family
    ok(!/Pixel|140\.0|Mozilla/.test(decodeURIComponent(q.details + q.where)), 'the whole browser name is in it');
  }
  {
    const { q } = read({ ...battle, version: '', side: 0, tests: {}, touch: false, low: false, graphics: 'high' });
    for (const line of ['Version: unknown', 'Side: USA', 'Test numbers: none', 'Graphics: high (setting: high)'])
      ok(q.details.split('\n').includes(line), `the details lack "${line}"`);
    ok(!/touch/.test(q.details), 'a computer is called a touch screen');
  }
  for (const [ua, touch, is] of [
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Mobile Safari/604.1', true, 'Safari on iPhone'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.0 Safari/605.1.15', true, 'Safari on iPad'],
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0 Safari/537.36 Edg/140.0', false, 'Edge on Windows'],
    ['Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0', false, 'Firefox on Linux'],
    ['', false, 'another browser'],
  ]) {
    const { q } = read({ ...battle, agent: ua, touch });
    ok(q.details.includes(`Browser: ${is}\n`), `${is}: ${/Browser: .*/.exec(q.details)?.[0]}`);
  }

  // errors of the page: the last three, one line for each, without the address of the site
  const home = 'https://fishy-games.github.io/Generals/';
  noteError('Error: the first', home + 'core/game/army.js', 1, home);
  noteError('TypeError: x is undefined', home + 'core/game/army.js?seed=1', 12, home);
  noteError('from an extension', 'chrome-extension://abcdef/content.js', 3, home);
  for (let i = 0; i < 500; i++) noteError('RangeError: every frame\nagain', home + 'core/game/main.js', 40, home);
  noteError(`Failed to fetch ${home}news/news.json?who=me`, '', 0, home);
  {
    const { q } = read(battle),
      got = q.details.split('\n').filter(l => l.startsWith('- '));
    ok(
      JSON.stringify(got) ===
        JSON.stringify([
          '- TypeError: x is undefined (core/game/army.js, line 12)',
          '- RangeError: every frame again (core/game/main.js, line 40), 500 times',
          '- Failed to fetch news/news.json',
        ]),
      `the errors are kept as:\n${got.join('\n')}`,
    );
    ok(!/extension|abcdef|fishy-games\.github|who=me|seed=1\b/.test(q.details), `too much is kept:\n${q.details}`);
  }

  // the longest it can get still opens: an address has a limit. The errors stay, the test numbers are cut first
  {
    const long = '戦'.repeat(20000),
      tests = Object.fromEntries(Array.from({ length: 2000 }, (_, i) => [`m1a2-abrams/weapons/${i}/reload`, 1.25]));
    for (const c of ['a', '😀', '戦']) noteError(`Error ${c}: ${c.repeat(20000)}`, home + long + '.js', 999999, home);
    const { address, q } = read({ ...battle, seed: long, tests });
    ok(address.length <= LONGEST, `the longest address is ${address.length} characters`);
    ok(LONGEST <= 7500, `an address of ${LONGEST} is too long for GitHub`);
    for (const c of ['a', '😀', '戦'])
      ok(q.details.includes(`- Error ${c}: ${c}${c}`), `the error with ${c} is cut off altogether`);
    ok(q.details.includes('Test numbers: 2000'), 'how many test numbers there are is lost');
    ok(q.details.endsWith('(cut)'), 'it does not say that it was cut');
    ok(q.details.includes('Battle number: 戦'), 'the battle number is lost');
  }
  return er;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const er = test();
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
