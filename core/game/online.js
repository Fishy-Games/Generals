// A battle between people, as one page sees it: the line to the server (server/), the lobby, and the steps of the match.
// No drawing and no page here, so Node can run it (tools/online.mjs).
// The server closes a turn every 100 ms. Every page runs step n only when turn n is there, so all pages run the same
// steps with the same orders. An own order, too, takes effect only when it comes back in a turn
import { mark, isOrder } from './replay.js';
import { DT } from './rules.js';

// Where the server is
export const SERVER = 'wss://server-production-660c6769.up.railway.app';
// A page on this computer may name a server on this computer: play.html?line=ws://localhost:8787
export const address = (page = globalThis.location) => {
  const asked = ['localhost', '127.0.0.1'].includes(page?.hostname) && new URLSearchParams(page.search).get('line');
  return /^ws:\/\/(localhost|127\.0\.0\.1):\d{1,5}(\/|$)/.test(asked || '') ? asked : SERVER;
};

const WHY = {
  unknown: 'No game has that code. Check the code, or ask for a new link.',
  full: 'That game has no free place. If you have it open in another tab, play there.',
  version: 'Your game and theirs are not the same version. Everyone reloads the page, then tries again.',
  busy: 'The server is full or restarting. Try again in a few minutes.',
  bad: 'The server closed the line after a message it could not read. Reload the page.',
  gone: 'That game is gone: it has ended, or the server restarted. Make a new one.',
  split: 'The computers no longer agree about this battle, so it stops here. Nobody won. Reload, then play again.',
  long: 'This battle has run too long, so it stops here. Nobody won. Make a new game.',
  stale: 'This game waited too long for a start, so it closed. Make a new one.',
  nobody: "Can't reach the game server. Check your internet, then try again.",
  lost: 'The line to the server is lost. Check your internet, then reload the page to come back.',
};
const nothing = { get: () => null, set() {}, drop() {} },
  timer = (f, ms) => {
    const t = setTimeout(f, ms);
    return () => clearTimeout(t);
  };
const BEAT = 2000, // ms between two pings
  SILENT = 5, // pings without any answer before the line is taken for dead
  GIVE_UP = 90e3, // ms of trying to get back. The server waits 60 seconds
  CATCH = 20, // turns behind, above which they are run as fast as the computer can
  BUSY = 12, // ms of each picture that catching up may take
  LEAST = 3, // steps of each picture while catching up, however long they take
  HIDDEN = 1000; // ms without a picture, after which the turns drive the steps

// keep: { get, set, drop } for { code, key }, so that a reloaded page can come back. later(f, ms) returns how to cancel
export function connect({
  url = address(),
  game,
  socket = globalThis.WebSocket,
  now = () => performance.now(),
  keep = nothing,
  later = timer,
}) {
  let ws = null,
    hello = null, // what is said when the line opens
    key = null,
    beating = null, // cancels the next ping
    waiting = null, // cancels the next try, or the wait for the first answer
    halted = false, // no more steps: the server has stopped the battle, or the player has left
    unheard = 0,
    lostAt = null,
    tries = 0,
    stopped = false,
    held = null, // what the server last said about the clock
    joining = false,
    match = null,
    turns = [], // the orders of each turn, by number
    done = 0, // turns this page has run
    part = 0, // how far the picture is into the next step, in seconds
    sent = 0, // when "at" was last sent
    shake = 0, // how late turns have been arriving lately, in ms
    arrived = null,
    pictured = 0, // when advance() was last called
    lastRun = null;

  const line = {
    state: 'joining',
    room: null,
    error: '',
    delay: 0,
    onchange() {},
    onstart: null,
    drive: null,
    get hold() {
      const mine = line.room?.seat,
        own = (why, left) => ({ why, seat: mine, mine: true, left });
      if (line.state !== 'lobby' && line.state !== 'play') return null;
      if (lostAt !== null) return own('line', seconds(60e3 - (now() - lostAt)));
      if (joining) return { ...own('joining', 0), part: turns.length ? done / turns.length : 0 }; // part: how far the catching up is
      if (!held) return null;
      const { why, seat, left, at } = held;
      return { why, seat, mine: seat === mine, left: seconds(left * 1000 - (now() - at)) };
    },

    make({ seat = 0, quick = false, night = false } = {}) {
      hello = { k: 'make', game, seat, quick, night };
      open();
    },
    join(code) {
      const kept = keep.get();
      code = String(code)
        .toUpperCase()
        .replace(/[^A-Z]/g, '');
      key = kept?.code === code ? kept.key : null;
      hello = { k: 'join', code, game, ...(key && { key, from: 0 }) };
      open();
    },
    sit: seat => send({ k: 'sit', seat }),
    set: ({ quick, night }) => send({ k: 'set', quick, night }),
    start: () => send({ k: 'start' }),
    pause: on => send({ k: 'pause', on }),
    leave() {
      send({ k: 'bye' });
      keep.drop();
      halted = true; // the page may show another match now
      stop();
      if (line.state !== 'failed') line.state = 'over';
      line.onchange();
    },

    // runs 0 or more steps of the match. Call it for every picture, with the seconds since the last one.
    // run() steps the match once. Returns 0 to 1: how far the picture is between two steps
    advance(dt, run) {
      lastRun = run;
      if (!match || halted || (line.state !== 'play' && line.state !== 'over')) return 0;
      if (turns.length - done > CATCH) {
        const until = now() + BUSY;
        let ran = 0;
        do step(run);
        while (done < turns.length && (++ran < LEAST || now() < until));
        part = 0;
      } else {
        // turns in hand, less the part of the next step that has passed. Kept between `spare` and one more
        const spare = 0.5 + shake / 100,
          have = turns.length - done - part / DT;
        part += Math.min(dt, 0.35) * (have > spare + 1 ? 1.15 : have < spare ? 0.9 : 1);
        while (part >= DT && done < turns.length) {
          part -= DT;
          step(run);
        }
        // nothing to run: the next turn runs as soon as it is there
        if (done >= turns.length) part = Math.min(part, DT);
      }
      catching();
      pictured = now();
      return Math.min(1, part / DT);
    },
  };
  const seconds = ms => Math.max(0, Math.ceil(ms / 1000));

  function send(msg) {
    if (ws?.readyState === 1) ws.send(JSON.stringify(msg));
  }
  function drop() {
    beating?.();
    waiting?.();
    beating = waiting = null;
    if (!ws) return;
    ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
    ws.close();
    ws = null;
  }
  function stop() {
    stopped = true;
    lostAt = held = null;
    joining = false;
    drop();
  }
  function fail(words) {
    line.error = words;
    line.state = 'failed';
    stop();
    line.onchange();
  }

  // ---------- the line
  function open() {
    drop();
    try {
      ws = new socket(url);
    } catch (e) {
      if (e.name !== 'SyntaxError') throw e; // an address that can't be one
      return fail(WHY.nobody);
    }
    unheard = 0;
    ws.onopen = () => {
      send(hello);
      beat();
    };
    ws.onmessage = e => {
      unheard = 0;
      hear(JSON.parse(e.data));
    };
    ws.onclose = ws.onerror = () => gone();
    // a server that never answers
    waiting = later(() => {
      if (ws.readyState !== 1) gone();
    }, 10e3);
  }
  function beat() {
    if (unheard++ >= SILENT) return gone();
    send({ k: 'ping', t: now() });
    beating = later(beat, BEAT);
    unseen(); // with many turns in hand the server waits for this page, and no new turn comes to drive them
  }
  // the line has ended, and we did not end it
  function gone() {
    drop();
    if (stopped) return;
    if (!line.room) return fail(WHY.nobody);
    if (line.state === 'over') return;
    lostAt ??= now();
    if (now() - lostAt > GIVE_UP) return fail(WHY.lost);
    held = null;
    hello = { k: 'join', code: line.room.code, game, key, from: turns.length };
    waiting = later(open, Math.min(5000, 500 * 2 ** tries++));
    line.onchange();
  }

  function hear(m) {
    if (m.k === 't') {
      if (m.n > turns.length) return gone(); // one is missing: join again and ask for them
      if (m.n < turns.length) return;
      const t = now();
      if (arrived !== null) shake = Math.max(shake * 0.97, Math.min(500, t - arrived - DT * 1000));
      arrived = t;
      turns.push(m.o);
      unseen();
    } else if (m.k === 'ts') {
      if (m.from > turns.length) return gone();
      const from = turns.length;
      for (let n = from; n < m.to; n++) turns.push([]);
      for (const [n, side, o] of m.o) if (n >= from && n < m.to) turns[n].push([side, o]);
      arrived = null;
      catching();
      unseen();
    } else if (m.k === 'room') {
      const { code, seat, host, seats, quick, night } = m;
      key = m.key;
      if (line.state !== 'over') keep.set({ code, key });
      line.room = { code, seat, side: seat % 2, host, seats, quick, night };
      lostAt = null;
      tries = 0;
      if (m.state === 'lobby') line.state = 'lobby';
      line.onchange();
    } else if (m.k === 'go') {
      if (line.state !== 'over') line.state = 'play';
      if (!match) start(m);
      joining = m.to - done > 30;
      line.onchange();
    } else if (m.k === 'hold') {
      held = { why: m.why, seat: m.seat, left: m.left, at: now() };
      arrived = null;
      line.onchange();
    } else if (m.k === 'on') {
      held = arrived = null;
      line.onchange();
    } else if (m.k === 'end') {
      keep.drop();
      line.error = m.why === 'split' ? WHY.split : line.state === 'lobby' ? WHY.stale : WHY.long;
      line.state = 'over';
      halted = true;
      stop();
      line.onchange();
    } else if (m.k === 'no') {
      // "full": another page has taken this place, and may share what is kept
      if (m.why !== 'bad' && m.why !== 'full') keep.drop();
      // a game that we were in is not there any more
      fail(m.why === 'unknown' && key ? WHY.gone : WHY[m.why] || WHY.bad);
    } else if (m.k === 'pong') {
      const d = now() - m.t;
      line.delay = Math.round(line.delay ? line.delay * 0.7 + d * 0.3 : d);
      line.onchange();
    }
  }

  // ---------- the match
  function start({ seed, quick, night }) {
    const { side } = line.room;
    match = line.onstart({ seed, quick, night: !!night, side });
    // nothing goes into the inbox directly: the own side's orders go to the server, and come back in a turn
    match.tape = (by, o) => {
      // none while catching up: the player sees an old battle then
      if (by === side && !match.over && !joining && line.state === 'play') send({ k: 'o', o });
    };
    pictured = now();
  }
  function step(run) {
    // checked the same way by every page, so a bad order is dropped by all of them
    for (const [side, o] of turns[done]) if ((side === 0 || side === 1) && isOrder(o)) match.inbox.push({ ...o, side });
    turns[done++] = null;
    run();
    if (done % 10 === 0) report();
    if (match.over && line.state === 'play') {
      line.state = 'over';
      keep.drop();
      line.onchange();
    }
  }
  // how far this page is, with a mark of the battle every 50 steps. While catching up, at most ten times a second
  function report() {
    const t = now();
    if (turns.length - done > 10 && t - sent < 100) return;
    sent = t;
    send({ k: 'at', n: done, ...(done % 50 === 0 && { mark: mark(match) }) });
  }
  function catching() {
    const behind = turns.length - done,
      was = joining;
    if (behind > 30) joining = true;
    else if (behind <= 10) joining = false;
    if (was !== joining) line.onchange();
  }
  // a hidden tab draws no pictures, so the turns that arrive drive the steps
  function unseen() {
    const run = line.drive || lastRun;
    if (!match || halted || !run || now() - pictured <= HIDDEN) return;
    part = 0;
    while (done < turns.length) step(run);
    catching();
  }

  return line;
}
