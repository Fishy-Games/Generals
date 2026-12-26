// Does one battle come out the same in Node, Chromium, Firefox and WebKit, to the last figure? People who play against
// each other each work out the whole battle from the same orders, so it has to. Run: npm run same
//   npm run same                the first 24 minutes of a battle, hard against hard, not drawn
//   npm run same -- whole       the whole battle
//   npm run same -- 5           the first 5 minutes
// Needs the three browsers: npx playwright install chromium firefox webkit. CHROME, FIREFOX or WEBKIT can name another
import fs from 'fs';
import http from 'http';
import path from 'path';
import { execFile } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ENGINES = ['node', 'chromium', 'firefox', 'webkit'],
  MINUTES = 24, // long enough for jets, helicopters, buggies, walls and well over 100 units
  HERE = fileURLToPath(import.meta.url),
  ROOT = path.join(path.dirname(HERE), '..');

// The battle itself. It runs here in Node, and is sent as it stands into each browser: it may use nothing from outside
async function fight({ base, seconds }) {
  const get = file => import(new URL(file, base).href);
  const [{ riverMatch }, { makeEnemy }, M, { mark }, { spec }, { done }, land, dress] = await Promise.all(
    [
      'core/game/river.js',
      'core/game/enemy.js',
      'core/game/match.js',
      'core/game/replay.js',
      'core/game/rules.js',
      'core/game/base.js',
      'core/map/river/land.js',
      'core/map/river/dress.js',
    ].map(get),
  );
  // the map before the first step: the ground every 8 m, and everything that stands on it
  let h = 2166136261;
  const put = s => {
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  };
  for (let x = -1000; x <= 1000; x += 8)
    for (let z = -1000; z <= 1000; z += 8) put(`${land.height(x, z)},${land.stand(x, z)};`);
  for (const what of [dress.THINGS, dress.BARRIERS, dress.WIRES, dress.SMOKE, land.ROADS, land.PLOTS, land.SITES])
    put(JSON.stringify(what));
  const map = (h >>> 0).toString(16);

  const m = riverMatch({ seed: 'same' }),
    ai = [0, 1].map(side => makeEnemy(m, side, 'hard')),
    home = [0, 1].map(side => m.units.find(u => u.side === side && u.type === 'centre')),
    marks = [],
    seen = { units: 0, jets: 0, helicopters: 0, buggies: 0, walls: 0, waiting: 0, sold: 0 };
  // the computer player builds no walls, so both sides are told to, a little way out towards the other
  const wall = (side, type, out, across) => {
    const a = home[side],
      b = home[1 - side],
      far = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.z - a.z) * (b.z - a.z)),
      u = (b.x - a.x) / far,
      v = (b.z - a.z) / far,
      at = k => [a.x + u * out - v * k, a.z + v * out + u * k];
    M.order(m, side, { kind: 'wall', type, a: at(across), b: at(across + 36), ids: [] });
  };
  const WALLS = { 120: ['wall', 55, -25], 150: ['sandbags', 55, 10], 180: ['traps', 55, -60], 210: ['wire', 85, -10], 240: ['trench', 85, 30], 420: ['wall', 75, 20] };
  // nor does it give orders that wait, or sell. So both sides do that too, once
  const mine = side => m.units.filter(u => u.side === side && M.alive(u));
  const queue = side => {
    const ids = mine(side)
        .filter(u => ['soldier', 'vehicle'].includes(spec(u).move) && u.type !== 'truck')
        .map(u => u.id),
      to = k => ({ x: home[side].x * k + 40, z: home[side].z * k, shape: 'wedge' });
    M.order(m, side, { kind: 'move', ids, ...to(0.6) });
    M.order(m, side, { kind: 'move', ids, ...to(0.3), queued: true });
  };
  const sell = side => {
    const h = mine(side).findLast(
      u => spec(u).house && !u.field && !u.piece && !['centre', 'airfield'].includes(u.type) && done(u),
    );
    if (h) M.order(m, side, { kind: 'sell', from: h.id });
  };
  const t0 = performance.now();
  while (!m.over && m.t < seconds) {
    if (m.tick % 10 === 0 && WALLS[m.tick / 10]) for (const side of [0, 1]) wall(side, ...WALLS[m.tick / 10]);
    if (m.tick === 6000) [0, 1].forEach(queue);
    if (m.tick === 9000) [0, 1].forEach(sell);
    ai[0]();
    ai[1]();
    M.step(m);
    m.events.length = 0;
    if (m.tick === 6001) seen.waiting = mine(0).concat(mine(1)).filter(u => u.todo.length).length;
    if (m.tick % 50) continue;
    marks.push(mark(m));
    const alive = m.units.filter(M.alive),
      most = (k, n) => (seen[k] = Math.max(seen[k], n));
    most('units', alive.length);
    most('jets', alive.filter(u => u.type === 'air').length);
    most('helicopters', alive.filter(u => spec(u).helicopter).length);
    most('buggies', alive.filter(u => spec(u).buggy).length);
    most('walls', m.walls.filter(w => !w.gone).length);
    most('sold', m.units.filter(u => u.sold && spec(u).house && !u.piece).length);
  }
  marks.push(mark(m));
  return { map, marks, seen, ticks: m.tick, over: m.over, ms: performance.now() - t0 };
}

// the game's files, for a browser on this computer only
const serve = () =>
  new Promise(ready => {
    const server = http.createServer((request, answer) => {
      const url = decodeURIComponent(request.url.split('?')[0]),
        file = path.join(ROOT, path.posix.normalize(url));
      if (url === '/') return answer.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html>');
      fs.readFile(file, (error, body) => {
        if (error) return answer.writeHead(404).end();
        answer.writeHead(200, { 'content-type': /\.m?js$/.test(file) ? 'text/javascript' : 'text/plain' }).end(body);
      });
    });
    server.listen(0, '127.0.0.1', () => ready(server));
  });

async function inEngine(engine, seconds) {
  if (engine === 'node') return fight({ base: pathToFileURL(ROOT + path.sep).href, seconds });
  const playwright = await import('playwright'),
    own = process.env[engine === 'chromium' ? 'CHROME' : engine.toUpperCase()],
    server = await serve(),
    browser = await (playwright.default || playwright)[engine].launch(own ? { executablePath: own } : {});
  try {
    const page = await browser.newPage(),
      base = `http://127.0.0.1:${server.address().port}/`;
    page.setDefaultTimeout(0);
    await page.goto(base);
    return { version: browser.version(), ...(await page.evaluate(fight, { base, seconds })) };
  } finally {
    await browser.close();
    server.close();
  }
}

// every engine in a process of its own, all at the same time
const child = (engine, seconds) =>
  new Promise(done =>
    execFile(process.execPath, [HERE, '--in', engine, seconds], { maxBuffer: 1e8 }, (error, out, err) =>
      done(error ? { failed: (err || error.message).trim().split('\n').slice(0, 12).join('\n') } : JSON.parse(out)),
    ),
  );

const clock = steps => `${Math.floor(steps / 600)}:${String(Math.floor(steps / 10) % 60).padStart(2, '0')}`;
// what is wrong with one engine's battle beside Node's, or ''
function differs(ours, theirs) {
  if (theirs.map !== ours.map) return 'the map is not the same, before the first step';
  const i = ours.marks.findIndex((mark, n) => mark !== theirs.marks[n]);
  if (i >= 0) return `the battle differs from ${clock(Math.min((i + 1) * 50, ours.ticks))} of it on`;
  return theirs.ticks === ours.ticks && theirs.marks.length === ours.marks.length
    ? ''
    : `the battle ends at ${clock(theirs.ticks)}, not at ${clock(ours.ticks)}`;
}

async function main(length) {
  // a whole battle stops when somebody has won, or after three hours if nobody ever does
  const seconds = length === 'whole' ? 3 * 3600 : (Number(length) || MINUTES) * 60,
    start = Date.now(),
    [node, ...others] = await Promise.all(ENGINES.map(engine => child(engine, seconds)));
  let bad = 0;
  const fail = (engine, why) => {
    bad++;
    console.log(`FAIL ${engine}: ${why}`);
  };
  ENGINES.forEach((engine, n) => {
    const r = n ? others[n - 1] : node;
    if (r.failed) return fail(engine, `could not work out the battle\n${r.failed}`);
    const why = n && !node.failed ? differs(node, r) : '';
    if (why) fail(engine, why);
    console.log(
      `${why ? '    ' : 'ok  '} ${engine} ${r.version || process.versions.node}: ${clock(r.ticks)} of battle, ` +
        `${r.marks.length} marks, ${(r.ms / r.ticks).toFixed(2)} ms a step, ends ${r.marks.at(-1)}, map ${r.map}`,
    );
  });
  if (!node.failed) {
    const { units, jets, helicopters, buggies, walls, waiting, sold } = node.seen;
    console.log(
      `     in it, at most at one time: ${units} units and buildings, ${jets} jets, ${helicopters} helicopters, ` +
        `${buggies} buggies, ${walls} wall pieces, ${waiting} units with an order waiting, ${sold} buildings sold` +
        (node.over ? `. Side ${node.over.winner} won` : ''),
    );
    // a short battle asked for by hand has not got everything yet
    if (seconds >= MINUTES * 60 && !(units >= 100 && jets && helicopters && buggies && walls && waiting && sold))
      fail('the battle', 'it no longer has enough in it to be a test. Change its seed or its length');
  }
  console.log(`${bad ? 'FAIL' : 'ok  '} same sums in every browser, ${Math.round((Date.now() - start) / 1000)} s`);
  process.exit(bad ? 1 : 0);
}

const [flag, engine, seconds] = process.argv.slice(2);
if (flag === '--in') process.stdout.write(JSON.stringify(await inEngine(engine, Number(seconds))));
else await main(flag);
