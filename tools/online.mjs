// Tests online play: the server's rooms (server/room.js) and the page's side (core/game/online.js), with real matches,
// pretend time and pretend lines. One test starts the real server (server/index.js) on this computer.
//   node tools/online.mjs          the tests
//   node tools/online.mjs late     how late an own order takes effect
import fs from 'fs';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { connect as netConnect } from 'node:net';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { makeHouse, LIMITS } from '../server/room.js';
import { connect, address, SERVER } from '../core/game/online.js';
import { riverMatch, forces } from '../core/game/river.js';
import { makeEnemy } from '../core/game/enemy.js';
import { step, order } from '../core/game/match.js';
import { mark } from '../core/game/replay.js';

// ---------- a world with its own clock: a server, lines that are late and shake, and pages
function world({ limits } = {}) {
  let jobs = [],
    seq = 0,
    dice = 7;
  const W = { t: 0 };
  const random = () => (dice = (dice * 48271) % 2147483647) / 2147483647; // the same every time
  W.later = (f, ms) => {
    const job = { at: W.t + Math.max(0, ms), seq: seq++, f };
    jobs.push(job);
    return () => (jobs = jobs.filter(j => j !== job));
  };
  W.run = ms => {
    const to = W.t + ms;
    for (;;) {
      let next = null;
      for (const j of jobs) if (!next || j.at < next.at || (j.at === next.at && j.seq < next.seq)) next = j;
      if (!next || next.at > to) break;
      jobs = jobs.filter(j => j !== next);
      W.t = next.at;
      next.f();
    }
    W.t = to;
  };
  // runs until it is true, for at most `ms`
  W.until = (is, ms = 30e3) => {
    for (const end = W.t + ms; W.t < end && !is(); ) W.run(50);
    return is();
  };
  W.house = makeHouse({ now: () => W.t, ...(limits && { limits: { ...LIMITS, ...limits } }) });
  const beat = () => W.later(beat, Math.max(1, W.house.tick()));
  beat();

  // a WebSocket as a page sees it. `late`: ms one way. What one end says arrives in order, as over a real one
  W.socket = page =>
    class {
      constructor() {
        this.readyState = 0;
        this.up = this.down = 0;
        page.ws = this;
        if (page.offline) return void W.later(() => !this.dead && this.onclose?.(), 100);
        this.carry('up', () => {
          this.server = W.house.open(
            {
              send: text => this.carry('down', () => this.readyState === 1 && this.onmessage?.({ data: text })),
              close: () => this.carry('down', () => this.end()),
            },
            page.address,
          );
          this.carry('down', () => {
            this.readyState = 1;
            this.onopen?.();
          });
        });
      }
      carry(way, f) {
        const at = Math.max(this[way], W.t + page.late * (1 + random() * page.shake));
        this[way] = at;
        W.later(() => !this.dead && f(), at - W.t);
      }
      send(text) {
        if (text.includes('"k":"o"')) page.said++;
        this.carry('up', () => this.server.hear(text));
      }
      close() {
        this.readyState = 3;
        this.carry('up', () => this.server?.gone());
      }
      end() {
        this.readyState = 3;
        this.onclose?.();
      }
      // the line breaks. Silently: the page is not told
      cut(silently) {
        this.dead = true;
        this.server?.gone();
        if (!silently) this.end();
      }
    };

  W.pages = [];
  W.page = ({ late = 50, shake = 0.3, game = 'rules-1', hands = true, keep, frame = 33, from = '' } = {}) => {
    const p = {
      late,
      shake,
      frame,
      cost: 0, // ms each step takes, for a slow computer
      spent: 0,
      said: 0, // orders sent
      got: new Set(), // the armies whose orders took effect
      marks: {},
      address: from || `page ${W.pages.length}`,
      kept: null,
      hidden: false,
      shut: false,
    };
    p.keep = keep || { get: () => p.kept, set: v => (p.kept = v), drop: () => (p.kept = null) };
    const line = (p.line = connect({
      url: 'ws://pretend',
      game,
      socket: W.socket(p),
      now: () => W.t + p.spent,
      keep: p.keep,
      later: W.later,
    }));
    line.onstart = ({ seed, quick, side }) => {
      p.seed = seed;
      p.quick = quick;
      p.m = riverMatch({ seed });
      p.hands = hands ? makeEnemy(p.m, side, 'hard') : null; // stands in for the person
      return p.m;
    };
    p.run = () => {
      for (const o of p.m.inbox) p.got.add(o.side);
      p.hands?.();
      // and every eight seconds the person sends a unit somewhere else near home, each person at their own moment
      const seat = p.line.room.seat,
        side = seat % 2;
      if (p.hands && p.m.tick % 80 === 20 * seat) {
        const ids = p.m.units.filter(u => u.side === side && u.type !== 'centre').map(u => u.id);
        order(p.m, side, { kind: 'move', ids: ids.slice(seat >> 1, (seat >> 1) + 1), x: seat * 9 - 30, z: side ? 830 : -830 });
      }
      step(p.m);
      p.m.events.length = 0;
      if (p.m.tick % 10 === 0) p.marks[p.m.tick] = mark(p.m);
      p.spent += p.cost;
    };
    const picture = () => {
      if (p.shut) return;
      if (!p.hidden) p.line.advance(p.frame / 1000, p.run);
      W.later(picture, p.frame);
    };
    picture();
    W.pages.push(p);
    return p;
  };
  // a room with these pages in it, at these seats, and the battle started
  W.battle = (seats, each = {}) => {
    const pages = seats.map(() => W.page(each));
    pages[0].line.make({ seat: seats[0] });
    W.until(() => pages[0].line.room);
    for (let i = 1; i < pages.length; i++) {
      pages[i].line.join(pages[0].line.room.code);
      W.until(() => pages[i].line.room);
      pages[i].line.sit(seats[i]);
      W.until(() => pages[i].line.room.seat === seats[i]);
    }
    pages[0].line.start();
    W.until(() => pages.every(p => p.m));
    return pages;
  };
  // a line that says whatever it likes to the server
  // `follows`: it says how far it is, as a page does, so the clock does not wait for it
  W.raw = (from = 'stranger', follows = false) => {
    const r = { got: [], closed: false };
    const send = text => {
      const m = JSON.parse(text);
      r.got.push(m);
      if (follows && m.k === 't' && m.n % 10 === 9) W.later(() => r.say({ k: 'at', n: m.n + 1 }), 0);
    };
    r.line = W.house.open({ send, close: () => (r.closed = true) }, from);
    r.say = msg => r.line.hear(typeof msg === 'string' ? msg : JSON.stringify(msg));
    r.last = k => r.got.findLast(m => m.k === k);
    return r;
  };
  return W;
}

// ---------- the tests
export async function test() {
  const er = [];
  let where = '';
  const ok = (c, what) => c || er.push(`online: ${where}: ${what}`);
  // the pages that play agree at every step that they have all run
  const same = (pages, least) => {
    const steps = Object.keys(pages[0].marks).filter(n => pages.every(p => p.marks[n]));
    ok(steps.length >= least / 10, `only ${steps.length * 10} steps in common, not ${least}`);
    const off = steps.find(n => pages.some(p => p.marks[n] !== pages[0].marks[n]));
    ok(!off, `the pages differ at step ${off}`);
  };
  const fine = pages => ok(pages.every(p => p.line.state === 'play' && !p.line.error), pages.map(p => p.line.error));
  const holds = (p, why) => p.line.hold?.why === why;
  const scene = (name, f) => {
    where = name;
    const t = Date.now();
    f();
    if (process.env.TIMES) console.log(Date.now() - t, name);
  };

  for (const [seats, late] of [
    [[0, 1], 50],
    [[0, 1], 300],
    [[0, 1, 2], 50],
    [[0, 1, 2], 300],
    [[0, 1, 2, 3], 50],
    [[0, 1, 2, 3], 300],
  ])
    scene(`${seats.length} pages, ${late} ms late`, () => {
      const W = world(),
        pages = W.battle(seats, { late, shake: 0.5 });
      W.run(30e3);
      fine(pages);
      same(pages, 250);
      ok(pages.every(p => p.said > 2), `orders from each page: ${pages.map(p => p.said)}`);
      ok(pages[0].got.size === 2, 'orders from one army only');
      ok(new Set(pages.map(p => p.seed)).size === 1, 'not the same starting number');
      ok(pages.every(p => p.m.units.some(u => u.side === 0) && p.m.units.some(u => u.side === 1)), 'a side is missing');
      ok(pages.every(p => !p.line.hold), `held at the end: ${pages.map(p => p.line.hold?.why)}`);
      const d = pages[0].line.delay;
      ok(d >= 2 * late && d <= 3 * late + 50, `measured ${d} ms there and back on a line of ${late} each way`);
    });

  scene('a line that drops at minute 2', () => {
    const W = world(),
      [a, b] = W.battle([0, 1]);
    W.run(120e3);
    b.offline = true;
    b.ws.cut();
    W.until(() => holds(a, 'line'), 2000);
    const h = a.line.hold;
    ok(h?.why === 'line' && h.seat === 1 && !h.mine && h.left > 55 && h.left <= 60, `the other one sees ${JSON.stringify(h)}`);
    ok(b.line.hold?.why === 'line' && b.line.hold.mine, 'the page without a line does not say so');
    const at = a.m.tick;
    W.run(20e3);
    ok(a.m.tick - at < 3, `the battle went on for ${a.m.tick - at} steps with a side gone`);
    b.offline = false;
    ok(W.until(() => !a.line.hold && !b.line.hold, 8000), 'it did not go on when the line was back');
    W.run(20e3);
    fine([a, b]);
    same([a, b], 1350);
  });

  scene('a line that dies silently', () => {
    const W = world(),
      [a, b] = W.battle([0, 1]);
    W.run(10e3);
    const old = b.ws;
    old.cut(true);
    ok(W.until(() => b.ws !== old, 14e3), 'the page did not notice a dead line');
    ok(W.until(() => !a.line.hold && !b.line.hold, 8000), 'it did not come back');
    W.run(5000);
    fine([a, b]);
    same([a, b], 120);
  });

  scene('one of two on a side has no line', () => {
    const W = world(),
      pages = W.battle([0, 1, 2, 3]),
      [a, , c] = pages;
    W.run(20e3);
    c.offline = true;
    c.ws.cut();
    W.run(30e3);
    ok(!a.line.hold && !a.m.over && a.m.tick > 450, `the battle stopped: ${a.line.hold?.why}, step ${a.m.tick}`);
    c.offline = false;
    W.run(15e3);
    ok(!a.line.hold && !c.line.hold && c.m.tick > a.m.tick - 15, `it did not catch up: ${c.m.tick} of ${a.m.tick}`);
    same(pages, 550);
  });

  for (const told of [true, false])
    scene(`a page is reloaded${told ? '' : ' before the server notices'}`, () => {
      const W = world(),
        [a, b] = W.battle([0, 1]);
      W.run(60e3);
      b.shut = true;
      if (told) b.ws.cut(true);
      else b.line.onchange = () => {};
      const again = W.page({ keep: b.keep });
      // how it looks while it catches up
      let joining = false;
      again.line.onchange = () => (joining ||= again.line.hold?.why === 'joining' && again.line.hold.mine);
      again.line.join(a.line.room.code.toLowerCase());
      ok(W.until(() => again.m && again.m.tick > a.m.tick - 10 && !a.line.hold, 20e3), 'it did not catch up');
      ok(joining, 'it did not say that it was catching up');
      ok(again.line.room?.seat === 1 && again.seed === a.seed, 'not its own place in its own battle');
      W.run(10e3);
      fine([a, again]);
      same([a, again], 650);
      if (!told) ok(b.line.state === 'failed', `the old page is ${b.line.state}`);
    });

  scene('people leave', () => {
    const W = world(),
      pages = W.battle([0, 1, 2, 3]),
      [a, b, c, d] = pages;
    W.run(15e3);
    c.line.leave();
    c.shut = true;
    W.run(10e3);
    ok([a, b, d].every(p => !p.m.over && p.m.tick > 230 && !p.line.hold), 'the battle did not go on');
    ok(a.line.room.seats[2] === null && !c.kept, 'the place is not given up');
    const gone = c.m.tick;
    c.line.advance(1, c.run);
    ok(c.m.tick === gone, 'a page that has left still steps a match');
    a.line.leave();
    a.shut = true;
    W.run(10e3);
    for (const p of [b, d]) {
      const o = p.m.over;
      ok(o?.winner === 1 && o.left === true && p.line.state === 'over' && !p.kept, `over: ${JSON.stringify(o)}`);
    }
    ok(b.m.over?.t === d.m.over?.t, `not at the same step: ${b.m.over?.t} and ${d.m.over?.t}`);
    same([b, d], 250);
    ok(b.m.tick * 0.1 >= b.m.over.t + 4, 'no time for the end screen');
    const at = b.m.tick;
    W.run(10e3);
    ok(b.m.tick === at, 'the clock of a finished battle still runs');
  });

  scene('60 seconds without a line', () => {
    const W = world(),
      [a, b] = W.battle([0, 1]);
    W.run(10e3);
    b.offline = true;
    b.ws.cut();
    W.run(58e3);
    ok(!a.m.over, 'lost before 60 seconds');
    W.run(4000);
    ok(a.m.over?.winner === 0 && a.m.over.left, `after 62 seconds: ${JSON.stringify(a.m.over)}`);
    b.offline = false;
    W.run(35e3);
    ok(b.line.state === 'over' || b.line.state === 'failed', `the one who came too late is ${b.line.state}`);
    ok(!b.m.over || b.m.over.t === a.m.over.t, 'the two pages have different ends');
  });

  scene('a battle changed by hand', () => {
    const W = world(),
      [a, b] = W.battle([0, 1]);
    W.run(20e3);
    b.m.units[0].health -= 1;
    const at = b.m.tick;
    ok(W.until(() => a.line.state === 'over' && b.line.state === 'over', 8000), 'it was not noticed');
    ok(b.m.tick - at <= 60, `noticed only after ${(b.m.tick - at) / 10} seconds of the battle`);
    for (const p of [a, b]) ok(/no longer agree.*Nobody won/.test(p.line.error) && !p.m.over && !p.line.hold, p.line.error);
    const stopped = [a.m.tick, b.m.tick];
    W.run(5000);
    ok(a.m.tick === stopped[0] && b.m.tick === stopped[1], 'the battle still runs');
  });

  scene('a slow computer', () => {
    const W = world(),
      [a, b] = W.battle([0, 1]);
    W.run(5000);
    Object.assign(b, { frame: 600, cost: 150 }); // under two pictures a second, and each step takes 150 ms
    ok(W.until(() => holds(a, 'slow'), 30e3), 'nobody waited');
    const h = a.line.hold;
    ok(h?.seat === 1 && !h.mine && h.left > 0 && h.left <= 60, JSON.stringify(h));
    Object.assign(b, { frame: 33, cost: 0 });
    ok(W.until(() => !a.line.hold && !b.line.hold, 10e3), 'the clock did not go on');
    W.run(10e3);
    fine([a, b]);
    same([a, b], 150);
  });

  scene('a hidden tab', () => {
    const W = world(),
      [a, b] = W.battle([0, 1]);
    W.run(5000);
    b.hidden = true;
    W.run(30e3);
    ok(b.m.tick > a.m.tick - 10 && a.m.tick > 330, `the hidden page is at ${b.m.tick} of ${a.m.tick}`);
    ok(!a.line.hold, 'the others wait for it');
    b.hidden = false;
    W.run(5000);
    same([a, b], 380);
  });

  // it was busy for four seconds, so the server waits for it and sends no more turns. No picture is drawn from then on
  scene('a tab that is hidden with many turns waiting', () => {
    const W = world(),
      [a, b] = W.battle([0, 1]),
      read = b.ws.onmessage,
      waiting = [];
    b.ws.onmessage = e => waiting.push(e);
    b.hidden = true;
    W.run(4000);
    ok(holds(a, 'slow'), `the server does not wait: ${a.line.hold?.why}`);
    b.line.advance(0.033, b.run); // its last picture
    b.ws.onmessage = read;
    waiting.forEach(read);
    W.run(8000);
    ok(!a.line.hold && b.m.tick > a.m.tick - 10 && a.m.tick > 60, `the hidden page is at ${b.m.tick} of ${a.m.tick}`);
    b.hidden = false;
    W.run(5000);
    same([a, b], 100);
  });

  scene('a page that does nothing', () => {
    const W = world(),
      [a, b] = W.battle([0, 1]);
    W.run(5000);
    const read = b.ws.onmessage;
    b.ws.onmessage = e => e.data.startsWith('{"k":"t"') || read(e); // it pings, but no turn gets to it
    W.run(50e3);
    ok(holds(a, 'slow') && !a.m.over, `after 50 seconds: ${a.line.hold?.why}`);
    W.run(20e3);
    ok(a.m.over?.winner === 0, 'a side that is stuck alone does not lose');
  });

  scene('pause', () => {
    const W = world(),
      [a, b] = W.battle([0, 1]);
    W.run(5000);
    a.line.pause(true);
    W.run(1000);
    ok(holds(a, 'pause') && holds(b, 'pause') && a.line.hold.mine && !b.line.hold.mine && b.line.hold.seat === 0, 'no pause');
    ok(b.line.hold?.left >= 58 && b.line.hold.left <= 60, `${b.line.hold?.left} seconds left`);
    const at = a.m.tick;
    b.line.pause(false);
    b.line.pause(true);
    W.run(10e3);
    ok(holds(a, 'pause') && a.m.tick <= at + 1, 'another person ended it, or the clock ran');
    a.line.pause(false);
    W.run(2000);
    ok(!a.line.hold && a.m.tick > at + 10, 'it did not go on');
    a.line.pause(true);
    W.run(59e3);
    ok(holds(a, 'pause'), 'a pause ended early');
    W.run(3000);
    ok(!a.line.hold, 'a pause of more than 60 seconds');
    a.line.pause(true);
    W.run(500);
    a.line.pause(false);
    W.run(500);
    a.line.pause(true); // the fourth
    W.run(1000);
    ok(!a.line.hold, 'a fourth pause');
    b.line.pause(true);
    W.run(1000);
    ok(holds(a, 'pause') && a.line.hold.seat === 1, 'the other person has pauses of their own');
    b.line.leave();
    W.run(1000);
    ok(a.m.over?.winner === 0 && !a.line.hold, 'leaving in a pause');
    same([a], 100);
  });

  scene('the lobby', () => {
    const W = world(),
      a = W.page(),
      b = W.page(),
      seats = p => p.line.room.seats.map(s => (s ? (s.on ? '+' : '-') : '.')).join('');
    a.line.make({ seat: 2, quick: false });
    W.until(() => a.line.room);
    const { code } = a.line.room;
    ok(/^[ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/.test(code), `code ${code}`);
    ok(a.line.state === 'lobby' && a.line.room.side === 0 && a.line.room.host === 2 && seats(a) === '..+.', 'the maker');
    ok(a.kept.code === code && a.kept.key.length === 32, 'nothing to come back with');
    a.line.start();
    W.run(1000);
    ok(a.line.state === 'lobby', 'a battle against nobody');
    b.line.join(code);
    W.until(() => b.line.room);
    ok(b.line.room.seat === 1 && b.line.room.side === 1 && b.line.room.host === 2, 'the friend gets the other army');
    b.line.start();
    b.line.set({ quick: true });
    b.line.sit(2);
    W.run(1000);
    ok(b.line.state === 'lobby' && !b.line.room.quick && b.line.room.seat === 1, 'a guest did what only the host may');
    b.line.sit(0);
    W.run(1000);
    ok(b.line.room.side === 0 && seats(a) === '+.+.', `switching sides: ${seats(a)}`);
    a.line.start();
    W.run(1000);
    ok(a.line.state === 'lobby', 'started with nobody in one army');
    a.line.sit(3);
    a.line.set({ quick: true });
    W.run(1000);
    ok(a.line.room.host === 3 && a.line.room.seat === 3 && b.line.room.quick && b.line.room.host === 3, 'the host moved');
    const c = W.page(),
      d = W.page(),
      e = W.page();
    for (const p of [c, d, e]) {
      p.line.join(code);
      W.run(1000);
    }
    ok(c.line.room.side === 1 && seats(a) === '++++', `the places fill up: ${seats(a)}`);
    ok(e.line.state === 'failed' && /no free place/.test(e.line.error), `the fifth: ${e.line.error}`);
    const old = W.page({ game: 'rules-0' });
    old.line.join(code);
    W.run(1000);
    ok(old.line.state === 'failed' && /same version.*reload/.test(old.line.error), `another version: ${old.line.error}`);
    const lost = W.page();
    lost.line.join('AAAAAA');
    W.run(1000);
    ok(lost.line.state === 'failed' && /No game has that code/.test(lost.line.error), `no such game: ${lost.line.error}`);
    a.line.leave();
    a.shut = true;
    W.run(1000);
    ok(b.line.room.host === b.line.room.seat && b.line.room.seats[3] === null, 'the next one is not the host');
    b.line.start();
    W.until(() => b.m && c.m && d.m, 3000);
    ok(b.line.state === 'play' && b.quick && c.quick, 'the new host could not start');
    const late = W.page();
    late.line.join(code);
    W.run(1000);
    ok(late.line.state === 'failed' && /no free place/.test(late.line.error), 'joined a battle that runs');
  });

  scene('the lobby does not wait for ever', () => {
    const W = world(),
      a = W.page(),
      b = W.page();
    a.line.make();
    W.until(() => a.line.room);
    b.line.join(a.line.room.code);
    W.until(() => b.line.room);
    b.offline = true;
    b.ws.cut();
    W.run(61e3);
    ok(a.line.room.seats.filter(Boolean).length === 1, 'the place of someone who is gone is kept');
    W.run(29 * 60e3);
    ok(a.line.state === 'over' && /waited too long/.test(a.line.error), `after 30 minutes: ${a.line.state}`);
    ok(W.house.count().rooms === 0, 'the room is kept');
  });

  scene('rooms are thrown away', () => {
    const W = world(),
      [a, b] = W.battle([0, 1]);
    for (const p of [a, b]) {
      p.offline = true;
      p.ws.cut();
    }
    ok(W.house.count().rooms === 1, 'thrown away at once');
    W.run(100e3);
    ok(W.house.count().rooms === 0 && W.house.count().people === 0, 'a room with nobody in it is kept');
  });

  scene('a battle of three hours', () => {
    const W = world({ limits: { battle: 20e3 } }),
      [a, b] = W.battle([0, 1]);
    W.run(22e3);
    for (const p of [a, b]) ok(p.line.state === 'over' && /too long/.test(p.line.error), p.line.error);
  });

  scene('orders that would stop every page', () => {
    const army = forces({ carrier: [[0, -820]], squad: [[8, -820]] }),
      m = riverMatch({ seed: 'odd', army }),
      [c, s] = ['carrier', 'squad'].map(t => m.units.find(u => u.side === 0 && u.type === t));
    order(m, 0, { kind: 'load', ids: [s.id], target: c.id });
    for (let i = 0; i < 900 && !s.in; i++) step(m);
    ok(s.in === c.id, 'the squad did not get in');
    // only a field hospital lets patients out
    order(m, 0, { kind: 'discharge', from: c.id });
    step(m);
    ok(s.in === c.id, 'sent out of a carrier as out of a hospital');
    // an id that is there 1000 times counts once
    const [x, z] = [c.x + 20, c.z + 20];
    order(m, 0, { kind: 'move', ids: Array(1000).fill(c.id), x, z });
    step(m);
    ok(Math.hypot(c.order.x - x, c.order.z - z) < 10, `sent to ${c.order.x}, ${c.order.z}, not to ${x}, ${z}`);
  });

  scene('a battle that is over is thrown away', () => {
    const W = world({ limits: { battle: 20e3 } }),
      one = W.raw('one', true),
      two = W.raw('two', true);
    one.say({ k: 'make', game: 'g', seat: 0, quick: false });
    two.say({ k: 'join', code: one.last('room').code, game: 'g' });
    one.say({ k: 'start' });
    W.run(22e3);
    ok(one.last('end') && W.house.count().rooms === 1, 'the battle is not over, or gone at once');
    W.run(181e3);
    ok(W.house.count().rooms === 0, 'it is kept while a line stays open');
  });

  scene('bad input', () => {
    const W = world({ limits: { rooms: 6 } }),
      [a, b] = W.battle([0, 1], { hands: false });
    // a room with a stranger in it, started
    const one = W.raw('one', true),
      two = W.raw('two', true);
    one.say({ k: 'make', game: 'g', seat: 0, quick: false });
    const code = one.last('room').code;
    two.say({ k: 'join', code, game: 'g' });
    one.say({ k: 'start' });
    const cut = (what, send) => {
      const r = W.raw();
      try {
        send(r);
      } catch (e) {
        return ok(false, `${what} broke the server: ${e.message}`);
      }
      ok(r.closed && r.last('no')?.why === 'bad', `${what} was let through`);
    };
    cut('broken text', r => r.say('{"k":'));
    cut('a megabyte', r => r.say('{"k":"' + 'x'.repeat(1e6) + '"}'));
    cut('bytes', r => r.line.hear(Buffer.from('{"k":"ping"}'), true));
    cut('a number', r => r.say('7'));
    cut('a list', r => r.say('[1]'));
    cut('nothing', r => r.say('null'));
    cut('no kind', r => r.say({ game: 'g' }));
    cut('deep nesting', r => r.say('['.repeat(8000) + ']'.repeat(8000)));
    cut('a flood', r => {
      for (let i = 0; i < 90; i++) r.say({ k: 'ping', t: 1 });
    });
    cut('a seat that is none', r => r.say({ k: 'make', game: 'g', seat: '__proto__', quick: false }));
    cut('a code that is a list', r => r.say({ k: 'join', code: ['A'], game: 'g' }));
    for (const code of ['__proto__', 'constructor', 'x'.repeat(9000)]) {
      const r = W.raw();
      r.say({ k: 'join', code, game: 'g' });
      ok(r.closed && r.last('no')?.why === 'unknown', `the code ${code.slice(0, 20)}`);
    }
    const quiet = W.raw();
    quiet.say({ k: 'start' });
    quiet.say({ k: 'o', o: { kind: 'stop' } });
    ok(!quiet.closed, 'a message out of turn');
    W.run(11e3);
    ok(quiet.closed, 'a line that joins nothing is kept');

    // inside a battle: none of these gets into a turn
    one.got.length = 0;
    for (const o of [
      { kind: 'resign' },
      { kind: 'stop', x: { y: 1 } },
      { kind: 'stop', ids: [[[1]]] },
      { kind: 7 },
      { kind: 'x'.repeat(100) },
      { kind: 'stop', text: 'x'.repeat(100) },
      null,
      [1],
    ])
      two.say({ k: 'o', o });
    two.say('{"k":"o","o":{"kind":"stop","__proto__":{"a":1}}}');
    two.say('{"k":"o","o":{"kind":"stop","x":' + '['.repeat(5000) + ']'.repeat(5000) + '}}');
    two.say({ k: 'o', o: { kind: 'stop', ids: [1], side: 0 } }); // for the other army
    two.say({ k: 'nonsense' });
    two.say('{"k":"__proto__"}');
    two.say({ k: 'at', n: 1e9, mark: 'x' });
    two.say({ k: 'at', n: -10 });
    two.say({ k: 'sit', seat: 2 });
    W.run(300);
    const got = one.got.filter(m => m.k === 't').flatMap(m => m.o);
    ok(JSON.stringify(got) === '[[1,{"kind":"stop","ids":[1]}]]', `in the turns: ${JSON.stringify(got)}`);
    ok(!two.closed, 'the line was cut for that');

    // an order that is too big to pass on is left out, and holds nothing up. As it is written here it fits one message
    one.got.length = 0;
    one.say(`{"k":"o","o":{"kind":"move","a":[${Array(3).fill(`[${Array(1000).fill('1e20')}]`)}]}}`);
    one.say({ k: 'o', o: { kind: 'stop' } });
    W.run(400);
    const after = one.got.filter(m => m.k === 't').flatMap(m => m.o);
    ok(JSON.stringify(after) === '[[0,{"kind":"stop"}]]', `after a huge order: ${JSON.stringify(after).slice(0, 80)}`);

    // many orders at once wait for the next turns
    one.got.length = 0;
    for (let i = 0; i < 70; i++) one.say({ k: 'o', o: { kind: 'stop', from: i } });
    W.run(400);
    const turns = one.got.filter(m => m.k === 't' && m.o.length).map(m => m.o.length);
    ok(String(turns) === '50,20', `70 orders came in turns of ${turns}`);
    // and big ones don't make a turn too big for one message
    one.got.length = 0;
    const big = { kind: 'move', ids: Array(400).fill(1234567) };
    for (let i = 0; i < 20; i++) one.say({ k: 'o', o: big });
    W.run(1000);
    const sizes = one.got.filter(m => m.k === 't' && m.o.length).map(m => JSON.stringify(m).length);
    ok(sizes.length > 1 && sizes.every(n => n < 65536), `turns of ${sizes} bytes`);
    const back = W.raw('three', true);
    two.line.gone();
    back.say({ k: 'join', code, game: 'g', key: two.got.find(m => m.k === 'room')?.key, from: 0 });
    const key = one.got.find(m => m.key)?.key;
    ok(!back.got.some(m => m.k === 'room' && m.key === key), "another one's key was sent");
    const parts = back.got.filter(m => m.k === 'ts');
    ok(parts.length > 1 && parts.every(m => JSON.stringify(m).length < 65536), `parts of ${parts.length}`);
    ok(parts.every((m, i) => m.from === (i ? parts[i - 1].to : 0)) && parts.at(-1)?.to === back.last('go')?.to, 'gaps');
    ok(parts.reduce((s, m) => s + m.o.length, 0) === 92, 'orders are missing for a page that comes back');

    // the limits for one address, and for the server
    const many = Array.from({ length: 13 }, () => W.raw('crowd'));
    ok(many.filter(r => r.closed).length === 1 && many[12].last('no')?.why === 'busy', '13 lines from one address');
    for (const r of many) r.line.gone();
    let made = 0;
    for (let i = 0; i < 8; i++) {
      const r = W.raw(`maker ${i}`);
      r.say({ k: 'make', game: 'g', seat: 0, quick: false });
      if (r.last('room')) made++;
      else ok(r.last('no')?.why === 'busy', 'no word why');
    }
    ok(made === 4, `${made} rooms more than the 2 there were, of 6`);
    let again = 0;
    for (let i = 0; i < 200; i++) {
      const r = W.raw('again');
      if (!r.closed) again++;
      r.line.gone();
    }
    ok(again === 60, `${again} new lines at once from one address`);

    // none of it was noticed by the two who play
    W.run(10e3);
    fine([a, b]);
    same([a, b], 200);
    // a page can't order for the other side, and its own order comes back to it
    const sent = a.said;
    order(a.m, 1, { kind: 'stop', ids: [1] });
    ok(a.said === sent && !a.m.inbox.length, 'an order for the other army left the page');
    order(a.m, 0, { kind: 'stop', ids: [1] });
    ok(a.said === sent + 1 && !a.m.inbox.length, 'an own order took effect before it came back');
  });

  scene('the address', () => {
    const at = (hostname, search) => address({ hostname, search });
    ok(at('localhost', '?line=ws://localhost:8787') === 'ws://localhost:8787', 'localhost');
    ok(at('127.0.0.1', '?a=1&line=ws://127.0.0.1:8492') === 'ws://127.0.0.1:8492', '127.0.0.1');
    ok(at('fishy-games.github.io', '?line=ws://localhost:8787') === SERVER, 'changed on the website');
    ok(at('localhost', '?line=wss://example.com') === SERVER, 'sent to another server');
    ok(at('localhost', '?line=ws://localhost:1@example.com') === SERVER, 'sent to another server by a trick');
    ok(at('localhost', '') === SERVER && SERVER.startsWith('wss://'), 'the address');
    // nothing that the page loads comes from server/
    const page = fs.readFileSync(new URL('../core/game/online.js', import.meta.url), 'utf8');
    ok(!/from '[^']*server\//.test(page), 'online.js loads a file of the server');
  });

  where = 'late orders';
  for (const ping of [50, 150, 250]) {
    const { most, middle } = late(ping);
    ok(middle < ping + 300 && most < ping + 500, `${ping} ms line: ${middle} ms in the middle, ${most} at most`);
  }

  where = 'the real server';
  await real(ok);
  return er;
}

// how late an own order takes effect, on a line of `ping` ms there and back, in ms
export function late(ping, shake = 0.2) {
  const W = world(),
    [a] = W.battle([0, 1], { late: ping / 2 / (1 + shake / 2), shake, hands: false, frame: 16 }),
    times = [],
    given = new Map(),
    run = a.run;
  a.run = () => {
    for (const o of a.m.inbox) if (given.has(o.from)) times.push(W.t - given.get(o.from));
    run();
  };
  W.run(2000);
  for (let i = 1; i <= 100; i++) {
    given.set(i, W.t);
    order(a.m, 0, { kind: 'stop', from: i });
    W.run(233);
  }
  W.run(2000);
  times.sort((x, y) => x - y);
  return {
    orders: times.length,
    least: Math.round(times[0]),
    middle: Math.round(times[times.length >> 1]),
    most19of20: Math.round(times[Math.floor(times.length * 0.95)]),
    most: Math.round(times.at(-1)),
  };
}

// the real program on this computer, with real WebSockets. The pages are real too, but not drawn
async function real(ok) {
  const server = new URL('../server/index.js', import.meta.url);
  let WebSocket;
  try {
    WebSocket = createRequire(server)('ws');
  } catch (e) {
    if (e.code !== 'MODULE_NOT_FOUND') throw e;
    return ok(false, 'the server\'s package is missing. Run: npm ci --prefix server');
  }
  const run = spawn(process.execPath, [fileURLToPath(server)], {
    env: { ...process.env, PORT: '0', LOCAL: '1', RAILWAY_ENVIRONMENT_NAME: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  for (const s of [run.stdout, run.stderr]) s.on('data', d => (log += d));
  const ended = new Promise(yes => run.on('exit', yes));
  const until = async (is, ms = 8000) => {
    for (const end = Date.now() + ms; Date.now() < end && !is(); ) await new Promise(r => setTimeout(r, 10));
    return is();
  };
  let pictures;
  try {
    if (!(await until(() => /listening on port \d+/.test(log)))) return ok(false, `it did not start: ${log}`);
    const port = log.match(/port (\d+)/)[1],
      url = `ws://localhost:${port}`;
    const socket = class extends WebSocket {
      constructor(u) {
        super(u, { origin: 'http://localhost:8080' });
      }
    };
    const pages = [0, 1].map(() => {
      const p = { marks: {}, line: connect({ url, game: 'real', socket }) };
      p.line.onstart = ({ seed, side }) => {
        p.m = riverMatch({ seed });
        p.hands = makeEnemy(p.m, side, 'hard');
        return p.m;
      };
      p.run = () => {
        p.hands();
        step(p.m);
        p.m.events.length = 0;
        if (p.m.tick % 10 === 0) p.marks[p.m.tick] = mark(p.m);
      };
      return p;
    });
    const [a, b] = pages;
    a.line.make({ seat: 0 });
    await until(() => a.line.room);
    b.line.join(a.line.room?.code);
    await until(() => a.line.room?.seats.filter(Boolean).length === 2);
    const health = await (await fetch(`http://localhost:${port}/health`)).json();
    ok(health.rooms === 1 && health.people === 2 && Object.keys(health).length === 2, `health: ${JSON.stringify(health)}`);
    ok((await fetch(`http://localhost:${port}/`)).status === 404, 'there is a page at /');
    // the box for battle records: stats.js
    const stats = `http://localhost:${port}/stats`,
      record = JSON.stringify({ battle: 'generals-stats', format: 1, seed: 'real', sides: [{}, {}] }),
      post = origin => fetch(stats, { method: 'POST', headers: { origin, 'content-type': 'text/plain' }, body: record });
    const taken = await post('http://localhost:8080');
    ok(taken.status === 204 && taken.headers.get('access-control-allow-origin') === 'http://localhost:8080', `a record: ${taken.status}`);
    ok((await post('https://example.com')).status === 403, 'a record from another website was taken');
    const held = await (await fetch(stats)).json();
    ok(held.length === 1 && held[0].seed === 'real', `the box holds: ${JSON.stringify(held).slice(0, 200)}`);
    a.line.start();
    let last = performance.now();
    pictures = setInterval(() => {
      const t = performance.now();
      for (const p of pages) p.line.advance((t - last) / 1000, p.run);
      last = t;
    }, 16);
    ok(await until(() => a.m?.tick >= 20 && b.m?.tick >= 20), `the battle did not run: ${a.m?.tick}, ${b.m?.tick}`);
    ok(a.marks[20] && a.marks[20] === b.marks[20], 'the two pages differ');

    // who is let in, and what a huge message gets
    const answer = origin =>
      new Promise(yes => {
        const ws = new WebSocket(url, origin ? { origin } : {});
        ws.on('open', () => yes(ws));
        ws.on('error', () => yes(null));
      });
    for (const origin of ['https://example.com', 'https://fishy-games.github.io.example.com', ''])
      ok(!(await answer(origin)), `a page from "${origin}" was let in`);
    const big = await answer('https://fishy-games.github.io');
    ok(big, 'the website was not let in');
    const code = big && new Promise(yes => big.on('close', yes));
    big?.send('x'.repeat(1e6));
    ok((await code) === 1009, 'a megabyte was not refused');

    // and a page that is refused is cut off, also when it does not close its end
    const rude = netConnect({ port: Number(port), host: 'localhost', allowHalfOpen: true });
    let cut = false;
    rude.on('error', () => (cut = true)).on('data', () => {});
    rude.write(
      'GET / HTTP/1.1\r\nHost: x\r\nOrigin: https://example.com\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n',
    );
    const poke = setInterval(() => rude.write('x'), 50);
    ok(await until(() => cut, 2000), 'a refused connection stays open');
    clearInterval(poke);
    rude.destroy();

    run.kill('SIGTERM');
    ok(await until(() => a.line.state === 'failed' && b.line.state === 'failed'), 'the players were not told');
    ok(/restarting/.test(a.line.error), a.line.error);
    ok((await Promise.race([ended, new Promise(r => setTimeout(r, 4000, 'no'))])) === 0, 'it did not stop cleanly');
    ok(!/localhost|127\.0\.0|::1|real/.test(log.replace(/listening on port \d+/, '')), `the log says: ${log}`);
  } finally {
    clearInterval(pictures);
    run.kill('SIGKILL');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === 'late')
    for (const ping of [50, 150, 250]) console.log(`${ping} ms there and back:`, late(ping));
  else {
    const er = await test();
    console.log(er.join('\n') || 'online play is fine');
    process.exitCode = er.length ? 1 : 0;
  }
}
