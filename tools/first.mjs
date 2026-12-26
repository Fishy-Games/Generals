// The first visit: how much comes over the line and when, and how soon the menu answers. A browser that has nothing yet,
// on a computer and on a phone, with the line slowed down to LINE. It fails when a limit is passed, when the choices made
// during the download are lost, and when the bar of the game (NEED in core/game/loading.js) no longer tells the truth.
// No battle is played: it ends when the battle is on the screen and every unit is in
//   npm run play -- "first download"
//
// THE RULE. The numbers in MOST go up only in a pull request that says why and by how much, and only when the reviewer
// agrees. They go down whenever the first visit gets lighter
import http from 'http';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { NEED } from '../core/game/loading.js';
import { noDrawing } from './speed.mjs';

// a normal connection (Proposed): megabits a second down and up, and milliseconds there and back
const LINE = { down: 20, up: 5, wait: 40 };
// megabytes, Proposed. menu: only the menu is opened. all: a battle is started and every unit is in.
// Measured on 26 December 2026 (1.21, 47.0 and 21.5), with about a thirtieth more for small additions
const MOST = {
  computer: { menu: 1.3, all: 48.5 },
  phone: { menu: 1.3, all: 22.3 },
};
const SECONDS = 3; // the menu answers within this, from the owner's list of 25 December 2026
const PAGES = {
  computer: { viewport: { width: 1440, height: 900 } },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const KINDS = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
};
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.187.0/';

// sends files the way GitHub Pages does: packed when that helps, and a part of a file when a part is asked for.
// three.js comes from here too, so that it is counted and nobody else's server is needed
const serve = () =>
  new Promise(done => {
    const packed = new Map(),
      server = http.createServer((q, s) => {
        let f = path.posix.normalize(decodeURIComponent(q.url.split('?')[0])).slice(1);
        if (f.startsWith('three/')) f = 'node_modules/' + f;
        if (f.includes('..') || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return s.writeHead(404).end();
        const type = path.extname(f),
          head = { 'content-type': KINDS[type] || 'application/octet-stream', 'cache-control': 'max-age=600' },
          part = /^bytes=(\d+)-(\d+)$/.exec(q.headers.range || '');
        let data = fs.readFileSync(f);
        if (part) {
          const from = +part[1],
            to = Math.min(data.length - 1, +part[2]);
          s.writeHead(206, { ...head, 'content-range': `bytes ${from}-${to}/${data.length}` });
          return s.end(data.subarray(from, to + 1));
        }
        if (type === '.html') data = Buffer.from(data.toString().replaceAll(CDN, '/three/'));
        if (/html|js|css|json|glb|bin/.test(type)) {
          if (!packed.has(f)) packed.set(f, zlib.gzipSync(data));
          data = packed.get(f);
          head['content-encoding'] = 'gzip';
        }
        s.writeHead(200, head);
        s.end(data);
      });
    server.listen(0, '127.0.0.1', () => done(server));
  });

async function visit(browser, address, name) {
  const faults = [],
    context = await browser.newContext(PAGES[name]),
    p = await context.newPage(),
    line = await context.newCDPSession(p);
  p.setDefaultTimeout(400e3);
  p.on('pageerror', e => faults.push(e.message.split('\n')[0]));
  let sum = 0;
  const files = new Map();
  line.on('Network.requestWillBeSent', e => files.set(e.requestId, e.request.url));
  line.on('Network.loadingFinished', e => {
    sum += e.encodedDataLength / 1e6;
  });
  await line.send('Network.enable');
  await line.send('Network.setBlockedURLs', { urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*'] });
  await line.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: LINE.wait,
    downloadThroughput: (LINE.down * 1e6) / 8,
    uploadThroughput: (LINE.up * 1e6) / 8,
  });
  // nothing needs to be drawn. It notes when the menu can be used
  await p.addInitScript(noDrawing);
  await p.addInitScript(() => {
    const look = setInterval(() => {
      if (!document.querySelector('#start')?.onclick) return;
      clearInterval(look);
      window.usable = performance.now() / 1000;
    }, 20);
  });
  const got = {};
  try {
    await p.goto(address, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.usable);
    const usable = await p.evaluate(() => window.usable);
    await p.waitForTimeout(3000); // whatever comes by itself would have begun by now
    got.menu = sum;
    if ([...files.values()].some(u => /\/assets\/(map|props|surfaces)\//.test(u)))
      faults.push('the battlefield is loaded before anybody wants to play');
    if (usable > SECONDS) faults.push(`the menu answers after ${usable.toFixed(1)} s, limit ${SECONDS} s`);
    // quicker than the download: side, strength and length are chosen, and the battle is started, while the map comes in
    await p.evaluate(() => {
      const press = q => document.querySelector(q).click();
      press('[data-go="setup"]');
      press('#setup [data-side="1"]');
      press('#setup [data-level="hard"]');
      press('#setup [data-v="quick"]');
      press('#start');
    });
    const early = await p.evaluate(() => [document.body.dataset.mode, document.querySelector('#how-far').textContent]);
    if (early[0] !== 'load' || !/: \d+%$/.test(early[1])) faults.push(`while it loads the page shows: ${early.join(', ')}`);
    await p.waitForFunction(() => window.game?.mode === 'play' || window.ready);
    got.start = sum;
    const chosen = await p.evaluate(() => {
      const g = window.game,
        own = g.match.units.find(u => g.chosen().includes(u.id));
      return {
        mode: g.mode,
        side: own?.side,
        level: JSON.parse(localStorage.getItem('generals')).level,
        quick: !!g.match.limit,
      };
    });
    if (chosen.mode !== 'play' || chosen.side !== 1 || chosen.level !== 'hard' || !chosen.quick)
      faults.push(`the choices made during the download are lost: ${JSON.stringify(chosen)}`);
    // what the bar counts, against what it was told to expect
    const seen = await p.evaluate(() => window.game.came);
    const need = NEED[name === 'phone' ? 'low' : 'high'];
    if (Math.abs(seen / need - 1) > 0.05)
      faults.push(`${seen.toFixed(1)} MB of the map came before the battle, but NEED in core/game/loading.js says ${need}`);
    // the rest comes in the background. A line that is silent for five seconds has brought everything
    for (let was = -1; was !== sum; ) {
      was = sum;
      await p.waitForTimeout(5000);
    }
    got.all = sum;
    for (const k in MOST[name])
      if (got[k] > MOST[name][k])
        faults.push(
          `${{ menu: 'the menu', all: 'the whole first visit' }[k]} is ${got[k].toFixed(1)} MB, limit ${MOST[name][k]} MB. Load it later, or make it smaller: see the top of tools/first.mjs`,
        );
    console.log(
      `     ${name}: menu ${got.menu.toFixed(2)} MB and ready after ${usable.toFixed(1)} s, battle ${got.start.toFixed(1)} MB (map ${seen.toFixed(1)}), everything ${got.all.toFixed(1)} MB`,
    );
  } finally {
    await context.close();
  }
  return faults.map(f => `${name}: ${f}`);
}

export async function first(browser) {
  const server = await serve(),
    faults = [];
  try {
    for (const name in PAGES)
      faults.push(...(await visit(browser, `http://127.0.0.1:${server.address().port}/play.html`, name)));
  } finally {
    server.close();
  }
  return faults.join('; ');
}
