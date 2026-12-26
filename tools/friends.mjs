// "Play with friends" in real browsers: the server on this computer and up to four pages, computer and phone size. They
// press the buttons a player presses. Once: npm ci --prefix server
//   npm run play -- friends
// The pages are opened with ?still, so hardly anything is drawn: the battle runs from the turns that arrive, as it does in
// a hidden tab, and a picture is drawn only when the screen has to change
import fs from 'fs';
import { spawn } from 'child_process';

const PAGE = 'play.html?low&still&only=ground,sites',
  DESK = { width: 1100, height: 650 },
  PHONE = { width: 390, height: 844 };

class Wrong extends Error {}
const must = (ok, what) => {
  if (!ok) throw new Wrong(what);
};
// waits for the page. If that does not come, the report says what the page shows
const wait = (p, f, arg) =>
  p.waitForFunction(f, arg, { polling: 200, timeout: 150e3 }).catch(async () => {
    const shows = await p.evaluate(() => {
      const g = window.game,
        of = id => document.getElementById(id).textContent;
      return `${innerWidth}px, screen ${g.mode}, menu open ${!document.getElementById('paused').hidden}, step ${g.match?.tick}, "${of('hold')}" "${of('ph')}" "${of('psay')}" "${of('fwhy')}"`;
    });
    throw new Wrong(`waited for ${String(f).replace(/\s+/g, ' ').slice(0, 100)}: ${shows}`);
  });
const text = (p, id) => p.evaluate(id => document.getElementById(id).textContent, id);
const tick = p => p.evaluate(() => window.game.match.tick);
const money = p => p.evaluate(() => window.game.match.sides.map(s => Math.round(s.money)));
const picture = async (p, name) => {
  if (process.env.PICTURES) await p.screenshot({ path: `${process.env.PICTURES}/friends-${name}.jpg`, type: 'jpeg' });
};
const shown = (p, what) => wait(p, what => document.querySelector(what).checkVisibility({ visibilityProperty: true }), what);
// draws until the screen is this one. A battle's end needs a few pictures
const until = (p, mode) =>
  wait(
    p,
    mode => {
      if (window.game.mode !== mode) window.game.frame(0.5);
      return window.game.mode === mode;
    },
    mode,
  );
const ready = async (p, address) => {
  await p.goto(address);
  await wait(p, () => window.ready);
};
// drawn at a quarter of the sharpness, also after a reload: without a graphics card a picture takes a second or more.
// And no button is waited for longer than this
const quick = async p => {
  p.setDefaultTimeout(150e3);
  await p.addInitScript(() => Object.defineProperty(window, 'devicePixelRatio', { value: 0.25 }));
  return p;
};

async function make(p, at, side, quick) {
  await ready(p, at);
  await p.click('[data-go="friends"]');
  await p.click(`#friends [data-side="${side}"]`);
  await p.click(`#friends [data-v="${quick ? 'quick' : 'normal'}"]`);
  await p.click(`#friends [data-v="${quick ? 'night' : 'day'}"]`); // the friends chose nothing, so they stand on day
  await p.click('#make');
  await shown(p, '#invite');
  const code = await text(p, 'lcode');
  must(/^[A-Z]{6}$/.test(code), `no code, but "${code}"`);
  const link = await p.inputValue('#link');
  must(link.endsWith(`/play.html#join=${code}`), `the link is ${link}`);
  return code;
}
const places = p => p.evaluate(() => [...document.querySelectorAll('#places button')].map(b => b.textContent).join());

// everybody orders one engineer at the command centre: both people of an army pay from the same money
async function everyoneOrders(pages, people) {
  const before = (await money(pages[0]))[0],
    cost = await pages[0].evaluate(async () => (await import('/core/game/rules.js')).SPECS[0].engineer.cost);
  for (const p of pages)
    await p.evaluate(() => {
      const g = window.game,
        side = +(document.querySelector('#places .you').dataset.seat % 2);
      const centre = g.match.units.find(u => u.side === side && u.type === 'centre');
      g.order({ kind: 'train', from: centre.id, type: 'engineer' });
    });
  for (const [i, p] of pages.entries()) {
    await wait(
      p,
      want => window.game.match.sides.every(s => Math.round(s.money) === want),
      before - people * cost,
    ).catch(async () => {
      throw new Wrong(`page ${i + 1} has ${await money(p)}, not ${before - people * cost} for each side`);
    });
  }
}

// stops the clock for everybody, and then every page must have the same battle
async function same(pages, by, when) {
  await pages[by].click('#pause');
  await wait(pages[by], () => document.querySelector('#ph').textContent === 'Paused');
  for (const [i, p] of pages.entries())
    if (i !== by) await wait(p, () => /^Paused by (a friend|the enemy): \d+$/.test(document.querySelector('#hold').textContent));
  // the turns that are on the way still run. Pictures are drawn until every page has run the same ones
  await pages[by].waitForTimeout(700);
  for (let i = 0, was = ''; i < 30; i++) {
    const at = [];
    for (const p of pages)
      at.push(
        await p.evaluate(() => {
          for (let i = 0; i < 4; i++) window.game.frame(0.35);
          return window.game.match.tick;
        }),
      );
    if (new Set(at).size === 1 && String(at) === was) break;
    was = String(at);
  }
  const marks = [];
  for (const p of pages)
    marks.push(
      await p.evaluate(async () => {
        const { mark } = await import('/core/game/replay.js');
        return `${window.game.match.tick}:${mark(window.game.match)}`;
      }),
    );
  must(new Set(marks).size === 1, `${when}, the pages differ: ${marks.join(' ')}`);
  await pages[by].waitForTimeout(500);
  must((await tick(pages[by])) === +marks[0].split(':')[0], `${when}, the battle goes on although it is paused`);
  await pages[by].click('#resume');
  for (const p of pages) await wait(p, () => document.querySelector('#hold').hidden);
  await goesOn(pages[by], when);
}
async function goesOn(p, when) {
  const at = await tick(p);
  await wait(p, at => window.game.match.tick > at + 5, at).catch(() => {
    throw new Wrong(`${when}, the battle stands still`);
  });
}

async function leave(p) {
  await p.click('#pause');
  await p.click('#quit');
  must(await p.isVisible('#sure'), '"Leave battle" does not ask once more');
  await p.click('#quit');
  await until(p, 'over');
}
const end = async p => [await text(p, 'eh'), await text(p, 'why')].join(': ');

// one against one
async function two(a, b, at) {
  const code = await make(a, at, 0, false);
  // this browser has test numbers from the tuning panel. They must not count with friends
  await b.addInitScript(() =>
    localStorage.setItem('generals-tuning', JSON.stringify({ changes: { 'game/money/start': 9000 } })),
  );
  await ready(b, `${at}#join=${code}`);
  await shown(b, '#invite');
  must((await places(b)) === 'Friend,Free,You,Free', `the one who joins sees ${await places(b)}`);
  must(!(await b.isVisible('#go')), 'the one who joins can start the battle');
  must((await text(b, 'lnext')).includes('Waiting for the one who made the game'), 'no word about waiting');
  // to the other army and back: nobody against the USA then
  await b.click('#places [data-seat="2"]');
  await wait(a, () => document.querySelector('#go').disabled);
  must((await text(a, 'lnext')).includes('Each army needs'), 'no word why the battle can not start');
  await b.click('#places [data-seat="1"]');
  await wait(a, () => !document.querySelector('#go').disabled);
  await picture(a, 'lobby');
  await picture(b, 'lobby-phone');
  await a.click('#go');
  for (const p of [a, b]) await until(p, 'play');
  must((await text(b, 'testing')).includes("don't count"), 'nothing says that the test numbers do not count');
  must(
    (await a.evaluate(() => window.game.test.money(0, 100))) === 'Not in a battle with friends',
    'the testing tools work in a battle with friends',
  );
  await everyoneOrders([a, b], 1);
  await a.evaluate(() => window.game.sheet('wiki'));
  await goesOn(a, 'with the wiki open');
  await goesOn(b, 'with the other one in the wiki');
  await a.evaluate(() => window.game.sheet());
  await same([a, b], 1, 'after a pause');

  const had = await tick(b);
  await a.reload();
  await wait(a, () => window.ready);
  await until(a, 'play');
  // a page that was reloaded catches up as it draws, as a player's page does
  await wait(
    a,
    had => {
      window.game.frame(0.1);
      return window.game.match.tick >= had;
    },
    had,
  );
  await same([a, b], 0, 'after a reload');

  await leave(b);
  must((await end(b)) === 'Defeat: You left.', `the one who left reads "${await end(b)}"`);
  await until(a, 'over');
  must((await end(a)) === 'Victory: The enemy left.', `the one who stayed reads "${await end(a)}"`);
  await a.click('#again');
  // the menu fades in
  await a.waitForSelector('#friends', { state: 'visible', timeout: 10e3 }).catch(() => {
    throw new Wrong('"Play again" does not go back to "Play with friends"');
  });
}

// two against two
async function four(pages, at) {
  const [a, ...others] = pages,
    code = await make(a, at, 0, true);
  for (const p of others) {
    await ready(p, `${at}#join=${code}`);
    await shown(p, '#invite');
  }
  await wait(a, () => [...document.querySelectorAll('#places .friend')].length === 3);
  await picture(others[0], 'full-lobby-phone');
  await a.click('#go');
  for (const p of pages) await until(p, 'play');
  await everyoneOrders(pages, 2);
  await same(pages, 2, 'with four');
  const [, b, c, d] = pages; // a and c are the USA, b and d Russia
  await leave(c);
  must((await end(c)) === 'You left: Your friend fights on without you.', `one of two left and reads "${await end(c)}"`);
  await goesOn(a, 'after one of two left');
  await leave(d);
  await goesOn(b, 'after one of each army left');
  await leave(b);
  must((await end(b)) === 'Defeat: You left.', `the last of an army left and reads "${await end(b)}"`);
  await until(a, 'over');
  must((await end(a)) === 'Victory: The enemy left.', `the other army reads "${await end(a)}"`);
  await picture(a, 'victory');
}

// what goes wrong
async function faults(a, b, c, at) {
  await a.click('#tomenu');
  await b.click('#tomenu');
  const code = await make(a, at, 1, false);
  await ready(b, `${at}#join=${code}`);
  await wait(a, () => !document.querySelector('#go').disabled);
  await a.click('#go');
  for (const p of [a, b]) await until(p, 'play');

  await c.click('#tomenu');
  await c.goto(`${at}#join=${code}`);
  await wait(c, () => document.querySelector('#fwhy').textContent);
  must((await text(c, 'fwhy')).includes('no free place'), `a started game says "${await text(c, 'fwhy')}"`);
  await c.fill('#code', 'zzzzzz');
  await c.click('#enter button');
  await wait(c, () => document.querySelector('#fwhy').textContent.includes('No game has that code'));
  await picture(c, 'unknown-phone');

  // one page's battle is made to differ: nobody wins, and the battle can still be saved and watched
  await everyoneOrders([a, b], 1);
  const spent = String(await money(a));
  await wait(a, () => window.game.match.tick > 20);
  await b.evaluate(() => (window.game.match.sides[0].money += 1));
  for (const p of [a, b]) {
    await until(p, 'over');
    must((await end(p)).startsWith('Nobody won: The computers no longer agree'), `after a difference: "${await end(p)}"`);
  }
  await picture(a, 'split');
  const saved = await a.evaluate(() => window.game.tape.save());
  must(JSON.parse(saved).format === 2 && JSON.parse(saved).orders.length === 2, 'the saved battle lacks orders');
  await a.click('#tomenu');
  await a.setInputFiles('#file', { name: 'battle.json', mimeType: 'application/json', buffer: Buffer.from(saved) });
  await until(a, 'play');
  await a.evaluate(() => window.game.test.speed(8));
  await until(a, 'over');
  must((await end(a)) === 'Replay over: The saved battle ends here.', `watching it: "${await end(a)}"`);
  must(String(await money(a)) === spent, `a computer player plays in the watched battle: ${await money(a)}, not ${spent}`);
  await a.click('#tomenu');
  const broken = { name: 'broken.json', mimeType: 'application/json', buffer: Buffer.from('{"battle":"generals","format":2}') };
  await a.setInputFiles('#file', broken);
  await wait(a, () => document.querySelector('#refused').textContent);
  must((await text(a, 'refused')) === "That file isn't a saved battle.", `a broken file says "${await text(a, 'refused')}"`);

  await c.goto(`${at.replace(/line=.*/, 'line=ws://localhost:1')}#join=ABCDEF`);
  await wait(c, () => document.querySelector('#fwhy').textContent.includes("Can't reach the game server"));
}

const listening = server =>
  new Promise((done, fail) => {
    server.stdout.on('data', d => {
      const port = /listening on port (\d+)/.exec(d)?.[1];
      if (port) done(port);
    });
    server.on('exit', code => fail(new Wrong(`the server stopped at once, with ${code}`)));
  });

// p: the first page of the visit. more(size): another one. home: where the game is served from
export async function friends(p, more, home) {
  if (!fs.existsSync('server/node_modules/ws')) return 'first run: npm ci --prefix server';
  const server = spawn(process.execPath, ['server/index.js'], {
    env: { ...process.env, LOCAL: '1', PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  let step = 'one against one';
  try {
    const at = `${home}${PAGE}&line=ws://localhost:${await listening(server)}`,
      open = async size => quick(await more(size)),
      phone = await open(PHONE);
    await (await quick(p)).setViewportSize(DESK);
    await two(p, phone, at);
    step = 'two against two';
    await p.click('#friends [data-go="home"]');
    const third = await open(DESK),
      fourth = await open(PHONE);
    await four([p, phone, third, fourth], at);
    step = 'faults';
    await faults(p, phone, fourth, at);
    return '';
  } catch (e) {
    return `${step}: ${e.message.split('\n')[0]}`;
  } finally {
    server.kill();
  }
}
