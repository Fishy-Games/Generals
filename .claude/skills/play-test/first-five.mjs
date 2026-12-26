// Plays the first five minutes of a battle in a real browser with real clicks, and keeps a picture of every minute.
//   PICTURES=folder node .claude/skills/play-test/first-five.mjs          computer and phone size
//   PICTURES=folder node .claude/skills/play-test/first-five.mjs phone    only one of them
// It uses the same window.game, PICTURES and CHROME as tools/play.mjs, the quick check that runs on every pull request
import { chromium } from 'playwright';
import { createServer } from 'http-server';
import fs from 'fs';
process.noDeprecation = true; // http-server uses something old in node
const only = process.argv[2] || '',
  out = process.env.PICTURES;
if (!out) throw Error('Say where the pictures go: PICTURES=folder node .claude/skills/play-test/first-five.mjs');
fs.mkdirSync(out, { recursive: true });
const SIZES = {
  computer: { viewport: { width: 1440, height: 900 } },
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
};
// what a new player does, in the order of the tips on the screen: [who does it, what is made, built or taken]
const STEPS = [
  ['centre', 'engineer'],
  ['engineer', 'supply'],
  ['engineer', 'barracks'],
  ['barracks', 'flags'],
  ['barracks', 'squad'],
  ['squad', 'well'],
  ['engineer', 'power'],
  ['engineer', 'factory'],
  ['factory', 'tank'],
];
if (only && !SIZES[only]) throw Error(`There is no size called ${only}. Choose ${Object.keys(SIZES).join(' or ')}`);
const srv = createServer({ root: '.', cache: -1 });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
let bad = 0;
for (const [name, size] of Object.entries(SIZES)) {
  if (only && name !== only) continue;
  // reduced motion, or a picture is taken while the menu still fades away
  const p = await b.newPage({ ...size, reducedMotion: 'reduce' }),
    wrong = new Set();
  p.setDefaultTimeout(240000);
  p.on('pageerror', e => wrong.add(e.message.split('\n')[0]));
  p.on('response', r => r.status() >= 400 && !r.url().endsWith('favicon.ico') && wrong.add(`${r.status()} ${r.url()}`));
  await p.route(/cdn\.jsdelivr\.net\/npm\/three@/, r =>
    r.fulfill({ path: 'node_modules/three/' + new URL(r.request().url()).pathname.replace(/^.*three@[^/]+\//, '') }),
  );
  await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  const say = s => console.log(`${name}: ${s}`),
    press = async (q, label) => {
      try {
        await p[size.hasTouch ? 'tap' : 'click'](q, { timeout: 30000 });
      } catch (e) {
        const why = e.message.split('\n').findLast(l => /intercepts|not (enabled|visible|stable)|outside/.test(l));
        throw Error(
          `the button "${label}" can't be pressed: ${(why || e.message.split('\n')[0]).replace(/^[\s-]+/, '')}`,
        );
      }
    };
  const snap = async n => {
    await p.evaluate(() => window.game?.frame(0));
    await p.screenshot({ path: `${out}/${name}-${n}.jpg`, type: 'jpeg', quality: 80 });
  };
  // goes on for some seconds of battle, ten frames each. The 3D view is left out, because drawing it without a graphics
  // card takes about a second. Every picture that is kept is drawn in full
  const run = seconds =>
    p.evaluate(s => {
      const g = window.game,
        r = g.stage.r,
        draw = r.render;
      r.render = () => {};
      for (let i = 0; i < s * 10; i++) g.frame(0.1);
      r.render = draw;
      return g.match.t;
    }, seconds);
  // selects who does it. Gives back the card to press, 'done' when no card is needed, or '' when it has to wait
  const pick = step =>
    p.evaluate(async ([who, what]) => {
      const g = window.game,
        { SPECS, UPGRADES } = await import('/core/game/rules.js'),
        u = g.match.units.find(u => u.side === 0 && u.type === who && u.health > 0 && !(u.built < 1));
      if (!u) return '';
      g.select([u.id]);
      const far = s => Math.hypot(s.x - u.x, s.z - u.z),
        well = g.match.sites.filter(s => s.kind === 'well').sort((a, b) => far(a) - far(b))[0];
      if (what === 'well') return (g.order({ kind: 'capture', ids: [u.id], site: well.i }), 'done');
      return `#cards .make:not(.off)[aria-label^="${UPGRADES[what]?.name || SPECS[0][what].name[0]}."]`;
    }, step);
  try {
    await p.goto(`http://127.0.0.1:${srv.server.address().port}/play.html?low&still`);
    await p.waitForFunction(() => window.ready);
    await snap('menu');
    await press('[data-go=setup]', 'Play');
    await snap('setup');
    await press('#start', 'Start battle');
    const todo = [...STEPS];
    for (let t = await run(1), minute = 0; minute < 6; t = await run(5)) {
      if (t >= minute * 60) {
        const [clock, money, oil, tip] = await Promise.all(
          ['#clock', '#money', '#oil', '#tip'].map(q => p.innerText(q)),
        );
        say(`${clock}, ${money}, ${oil}. ${tip}`);
        await snap(`minute-${minute++}`);
      }
      if (!todo.length) continue;
      const card = await pick(todo[0]);
      await run(1);
      if (todo[0][0] === 'engineer' && (await p.locator('#cards [role=tab]').count()))
        await press(`#cards [role=tab][data-has~="${todo[0][1]}"]`, 'the group');
      if (card !== 'done') {
        if (!card || !(await p.locator(card).count())) continue;
        await press(card, todo[0][1]);
        if (todo[0][0] === 'engineer') {
          await run(1);
          await snap(`place-${todo[0][1]}`);
          await press('#pyes', 'Build here');
        }
      }
      say(`${await p.innerText('#clock')}, ${todo.shift().join(' > ')}`);
    }
    if (todo.length) say(`not reached in five minutes: ${todo.map(s => s[1]).join(', ')}`);
  } catch (e) {
    wrong.add(e.message.split('\n')[0]);
    await snap('stuck').catch(() => {});
  }
  wrong.forEach(e => say('FAIL ' + e));
  bad += wrong.size;
  await p.close();
}
await b.close();
srv.close();
process.exit(bad ? 1 : 0);
