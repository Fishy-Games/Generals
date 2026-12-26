// All the rules of the rooms. No sockets and no timers: the time, and each line's send and close, are given to it, so
// tools/online.mjs can test it with pretend ones. index.js is the thin part that does the network.
// The server knows no rules of the game. Every 100 ms it closes a turn with the orders that have arrived, sends it to
// everybody and keeps it. All pages run the same turns, so they get the same battle.
// Every byte from a line is hostile: nothing is run, sizes are checked before JSON.parse, and every list has a limit
import { randomBytes, randomInt } from 'node:crypto';

export const TURN = 100; // ms
export const LIMITS = {
  message: 16384, // bytes
  order: 4000, // bytes of one order in a turn. A bigger one is left out
  rate: 40, // messages a second for each line, and twice that in one burst
  lines: 1000,
  rooms: 200,
  address: 12, // lines open at once, and rooms made, for one address
  arrivals: 60, // new lines from one address at once. It gets 2 more each second
  greet: 10e3, // a line that makes and joins nothing is closed
  lobby: 30 * 60e3,
  battle: 3 * 3600e3,
  empty: 90e3, // a room with no lines is thrown away
  away: 60e3, // a side with no lines has lost. In the lobby: a place with no line is free again
  over: 3 * 60e3, // a room whose battle is over is thrown away
  orders: 100000, // in one battle
  bytes: 8e6, // of orders kept for one battle
  memory: 256e6, // of orders kept for all battles
  turn: 50, // orders for each person in one turn. The others wait for the next
  turnBytes: 48000,
  waiting: 200, // orders of one person that wait
  part: 60000, // bytes of orders in one "ts"
  behind: 30, // turns. A page that is further behind than this holds the clock
  level: 10, // and lets go when it is this close
  stall: 60e3, // a page that holds the clock and gets no further
  pauses: 3, // for each person
  pause: 60e3,
  tail: 50, // turns after a side has given up, so that every page can show the end
};
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ'; // no I, L or O
const SEATS = [0, 1, 2, 3];

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v),
  word = (v, most) => typeof v === 'string' && v.length > 0 && v.length <= most,
  list = (v, each) => Array.isArray(v) && v.length <= 1000 && v.every(each),
  numbers = v => list(v, Number.isFinite),
  value = v =>
    v === null ||
    typeof v === 'boolean' ||
    Number.isFinite(v) ||
    (typeof v === 'string' && v.length <= 40) ||
    list(v, x => Number.isFinite(x) || numbers(x));
// the form of an order, not its sense: each page checks it again with isOrder. "resign" is the server's alone
const isOrder = o =>
  plain(o) &&
  word(o.kind, 40) &&
  o.kind !== 'resign' &&
  Object.keys(o).length <= 16 &&
  Object.entries(o).every(([k, v]) => k !== '__proto__' && k.length <= 16 && value(v));

export function makeHouse({ now, limits = LIMITS }) {
  const L = limits,
    rooms = new Map(), // by code
    conns = new Set(),
    addresses = new Map(); // address -> { open, left, at }. Never written anywhere
  let memory = 0;

  // ---------- lines
  const say = (conn, msg) => conn.line.send(JSON.stringify(msg));
  // the line has ended, by itself or by us
  function lost(conn) {
    if (!conns.delete(conn)) return;
    const a = addresses.get(conn.address);
    if (a) a.open--;
    const { room, at } = conn;
    conn.room = null;
    if (!room || room.seats[at]?.conn !== conn) return;
    Object.assign(room.seats[at], { conn: null, lost: now() });
    tell(room);
  }
  function shut(conn) {
    lost(conn);
    conn.line.close();
  }
  function refuse(conn, why) {
    say(conn, { k: 'no', why });
    shut(conn);
  }

  // ---------- rooms
  const people = room => room.seats.filter(Boolean),
    sideOf = (room, side) => SEATS.filter(i => i % 2 === side && room.seats[i]);
  const everyone = (room, msg) => {
    const text = typeof msg === 'string' ? msg : JSON.stringify(msg);
    for (const s of people(room)) s.conn?.line.send(text);
  };
  // the room as each one in it sees it: the key goes to its owner only
  function tell(room) {
    if (!rooms.has(room.code)) return;
    const { code, host, quick, night, state } = room,
      seats = room.seats.map(s => s && { on: !!s.conn });
    room.seats.forEach((s, seat) => s?.conn && say(s.conn, { k: 'room', code, key: s.key, seat, host, seats, quick, night, state }));
  }
  function remove(room) {
    if (!rooms.delete(room.code)) return;
    memory -= room.bytes;
    for (const s of people(room)) if (s.conn) shut(s.conn);
  }
  // a place that is given up. The host's job goes to the next one
  function vacate(room, at) {
    room.seats[at] = null;
    if (!people(room).length) return remove(room);
    if (room.host === at) room.host = SEATS.find(i => room.seats[i]?.conn) ?? SEATS.find(i => room.seats[i]);
  }
  function newSeat() {
    return {
      key: randomBytes(16).toString('hex'),
      conn: null,
      lost: 0,
      at: 0, // turns this page has run
      moved: 0, // when it last got further
      caught: false, // it has been level since it last joined
      slow: false,
      stalled: false, // it held the clock and got no further, so it is not waited for until it does
      pauses: L.pauses,
      waiting: 0,
    };
  }
  function attach(room, at, conn) {
    const s = room.seats[at];
    s.conn = conn;
    s.lost = 0;
    Object.assign(conn, { room, at });
    room.empty = null;
  }

  // ---------- the battle
  function start(room) {
    Object.assign(room, { state: 'play', seed: randomBytes(8).toString('hex'), started: now(), next: now() + TURN });
    for (const s of people(room)) s.moved = now();
    tell(room);
    everyone(room, { k: 'go', seed: room.seed, quick: room.quick, night: room.night, to: 0 });
  }
  function end(room, why) {
    room.state = 'over';
    room.why = why;
    everyone(room, { k: 'end', why });
  }
  // the orders that arrived since the last turn, in the order of arrival
  function closeTurn(room, extra = []) {
    const count = [0, 0, 0, 0],
      turn = [],
      later = [];
    let size = 0,
      full = false;
    for (const p of room.pending) {
      full ||= size + p.size > L.turnBytes;
      if (full || count[p.at] >= L.turn) later.push(p);
      else {
        count[p.at]++;
        size += p.size;
        turn.push([p.side, p.o]);
        const s = room.seats[p.at];
        if (s) s.waiting--;
      }
    }
    room.pending = later;
    turn.push(...extra);
    const n = room.n++;
    everyone(room, { k: 't', n, o: turn });
    if (!turn.length) return;
    // kept as the words that go into a "ts" later, which is also the smallest way to keep them
    const text = turn.map(([side, o]) => `[${n},${side},${JSON.stringify(o)}]`).join();
    size = Buffer.byteLength(text);
    room.log.push({ n, text, size });
    room.bytes += size;
    memory += size;
    room.orders += turn.length;
    if (room.orders > L.orders || room.bytes > L.bytes || memory > L.memory) end(room, 'long');
  }
  // a side has nobody left: the server's own order says so, at the same step for every page
  function lose(room, side) {
    if (room.ending !== null || room.state !== 'play') return;
    room.ending = room.n + L.tail;
    room.paused = null;
    for (const s of people(room)) s.slow = false;
    if (room.held) {
      room.held = '';
      everyone(room, { k: 'on' });
    }
    room.next = now() + TURN;
    closeTurn(room, [[side, { kind: 'resign' }]]);
  }
  // why the clock stands still, or null. May find that a side has lost
  function reason(room) {
    const t = now(),
      left = since => Math.max(0, Math.ceil((since - t) / 1000));
    for (const side of [0, 1]) {
      const at = sideOf(room, side);
      // every seat of a side is given up in bye(), which calls lose() itself
      if (!at.length || at.some(i => room.seats[i].conn)) room.gone[side] = null;
      else room.gone[side] ??= t;
      if (room.gone[side] !== null && t - room.gone[side] >= L.away) return (lose(room, side), null);
    }
    if (room.paused && t >= room.paused.until) room.paused = null;

    // slow pages. One that was level holds the clock when it falls behind. One that is still catching up holds it only
    // if nobody else of its side is level
    const level = s => s.conn && s.caught && !s.slow,
      mate = i => level(room.seats[i ^ 2] || {});
    for (const i of SEATS) {
      const s = room.seats[i];
      if (!s?.conn) continue;
      const lag = room.n - s.at;
      if (lag <= L.level) s.slow = false;
      else if (lag > L.behind && !s.slow && !s.stalled && (s.caught || !mate(i)))
        Object.assign(s, { slow: true, moved: t });
      else if (s.slow && !s.caught && mate(i)) s.slow = false;
      if (s.slow && t - s.moved >= L.stall) {
        // alone on its side, it is as good as gone. With somebody else there the battle goes on without it
        if (!room.seats[i ^ 2]?.conn) return (lose(room, i % 2), null);
        Object.assign(s, { slow: false, stalled: true });
      }
    }

    const away = [0, 1].filter(s => room.gone[s] !== null).sort((a, b) => room.gone[a] - room.gone[b])[0];
    if (away !== undefined)
      return { why: 'line', seat: sideOf(room, away)[0], left: left(room.gone[away] + L.away) };
    if (room.paused) return { why: 'pause', seat: room.paused.seat, left: left(room.paused.until) };
    const seat = SEATS.find(i => room.seats[i]?.conn && room.seats[i].slow);
    return seat === undefined ? null : { why: 'slow', seat, left: left(room.seats[seat].moved + L.stall) };
  }
  // tells everybody when the clock stops or goes on. Returns true while it stands still
  function settle(room) {
    if (room.state !== 'play' || room.ending !== null) return room.state !== 'play';
    const why = reason(room);
    if (room.ending !== null || room.state !== 'play') return room.state !== 'play';
    const held = why ? why.why + why.seat : '';
    if (held !== room.held) {
      if (!why) room.next = now() + TURN;
      room.held = held;
      everyone(room, why ? { k: 'hold', ...why } : { k: 'on' });
    }
    return !!why;
  }
  // everything from turn `from` on, for a page that comes back. Only turns with orders are listed
  function again(room, conn, from) {
    let at = from,
      out = [],
      size = 0;
    const part = to => {
      conn.line.send(`{"k":"ts","from":${at},"to":${to},"o":[${out.join()}]}`);
      [at, out, size] = [to, [], 0];
    };
    for (const t of room.log) {
      if (t.n < from) continue;
      if (out.length && size + t.size > L.part) part(t.n);
      out.push(t.text);
      size += t.size;
    }
    if (at < room.n) part(room.n);
  }

  // ---------- messages
  function make(conn, m) {
    if (!word(m.game, 64) || !SEATS.includes(m.seat) || typeof m.quick !== 'boolean') return refuse(conn, 'bad');
    const made = [...rooms.values()].filter(r => r.maker === conn.address).length;
    if (rooms.size >= L.rooms || made >= L.address || memory > L.memory) return refuse(conn, 'busy');
    let code;
    do code = Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
    while (rooms.has(code));
    const room = {
      code,
      game: m.game,
      quick: m.quick,
      night: m.night === true, // only the picture: a page from before there was a night sends nothing
      maker: conn.address,
      host: m.seat,
      state: 'lobby',
      born: now(),
      empty: null,
      seats: [null, null, null, null],
      seed: '',
      started: 0,
      n: 0, // turns closed
      next: 0, // when the next one is closed
      log: [], // the turns that have orders
      pending: [],
      orders: 0,
      bytes: 0,
      marks: new Map(), // step -> the first mark that was reported for it
      held: '',
      paused: null,
      gone: [null, null], // since when a side has had no line
      ending: null, // the turn after which a battle that a side gave up is closed
      why: '',
    };
    rooms.set(code, room);
    room.seats[m.seat] = newSeat();
    attach(room, m.seat, conn);
    tell(room);
  }
  function join(conn, m) {
    if (typeof m.code !== 'string' || !word(m.game, 64)) return refuse(conn, 'bad');
    const room = rooms.get(m.code);
    if (!room) return refuse(conn, 'unknown');
    if (room.game !== m.game) return refuse(conn, 'version');
    let at = typeof m.key === 'string' ? room.seats.findIndex(s => s?.key === m.key) : -1;
    const back = at >= 0;
    if (back) {
      // the same page again, before the server has noticed that its old line is dead. The old line is told to stop
      const old = room.seats[at].conn;
      if (old) {
        room.seats[at].conn = null;
        refuse(old, 'full');
      }
    } else {
      const count = side => sideOf(room, side).length;
      // a newcomer goes to the army with fewer people
      at = room.state === 'lobby' ? SEATS.filter(i => !room.seats[i]).sort((a, b) => count(a % 2) - count(b % 2))[0] : -1;
      if (at === undefined || at < 0) return refuse(conn, 'full');
      room.seats[at] = newSeat();
    }
    const from = Number.isInteger(m.from) && m.from >= 0 && m.from <= room.n ? m.from : 0,
      s = room.seats[at];
    Object.assign(s, { at: Math.min(s.at, from), caught: false, slow: false, stalled: false, moved: now() });
    attach(room, at, conn);
    tell(room);
    if (room.state === 'lobby') return;
    say(conn, { k: 'go', seed: room.seed, quick: room.quick, night: room.night, to: room.n });
    again(room, conn, from);
    if (room.why) say(conn, { k: 'end', why: room.why });
    else if (room.held) {
      const why = reason(room);
      if (why) say(conn, { k: 'hold', ...why });
    }
    settle(room);
  }
  function bye(conn) {
    const { room, at } = conn;
    room.seats[at].conn = null;
    conn.room = null;
    shut(conn);
    vacate(room, at);
    if (!rooms.has(room.code)) return;
    if (room.paused?.seat === at) room.paused = null;
    tell(room);
    if (room.state === 'play' && !sideOf(room, at % 2).length) lose(room, at % 2);
    else if (room.state === 'play') settle(room);
  }
  function lobby(conn, m, room) {
    const { at } = conn,
      host = room.host === at;
    if (m.k === 'sit' && SEATS.includes(m.seat) && !room.seats[m.seat]) {
      room.seats[m.seat] = room.seats[at];
      room.seats[at] = null;
      conn.at = m.seat;
      if (host) room.host = m.seat;
    } else if (m.k === 'set' && host && typeof m.quick === 'boolean') {
      room.quick = m.quick;
      if (typeof m.night === 'boolean') room.night = m.night;
    }
    else if (m.k === 'start' && host && [0, 1].every(side => sideOf(room, side).some(i => room.seats[i].conn)))
      return start(room);
    else return;
    tell(room);
  }
  function battle(conn, m, room) {
    const { at } = conn,
      s = room.seats[at];
    if (m.k === 'o') {
      if (room.ending !== null || !isOrder(m.o) || s.waiting >= L.waiting) return;
      const o = { ...m.o };
      delete o.side; // the side is the seat's, whatever the page says
      const side = at % 2;
      // as it will be sent: a number like 1e20 is longer there than it was here. A big order would hold up the turns
      const size = Buffer.byteLength(JSON.stringify([side, o]));
      if (size > L.order) return;
      s.waiting++;
      room.pending.push({ at, side, o, size });
    } else if (m.k === 'at') {
      if (!Number.isInteger(m.n) || m.n < 0 || m.n > room.n || m.n % 10) return;
      if (m.n > s.at) Object.assign(s, { at: m.n, moved: now(), stalled: false });
      if (room.n - s.at <= L.level) s.caught = true;
      if (m.n && m.n % 50 === 0 && word(m.mark, 16)) {
        if (!room.marks.has(m.n)) room.marks.set(m.n, m.mark);
        else if (room.marks.get(m.n) !== m.mark) return end(room, 'split');
      }
      settle(room);
    } else if (m.k === 'pause') {
      if (m.on === true && !room.paused && s.pauses > 0 && room.ending === null) {
        s.pauses--;
        room.paused = { seat: at, until: now() + L.pause };
      } else if (m.on === false && room.paused?.seat === at) room.paused = null;
      settle(room);
    }
  }
  function hear(conn, data, binary) {
    if (!conns.has(conn)) return;
    const size = typeof data === 'string' ? Buffer.byteLength(data) : data.length;
    if (binary || size > L.message) return refuse(conn, 'bad');
    const t = now();
    conn.tokens = Math.min(2 * L.rate, conn.tokens + ((t - conn.stamp) / 1000) * L.rate);
    conn.stamp = t;
    if (conn.tokens-- < 1) return refuse(conn, 'bad');
    let m;
    try {
      m = JSON.parse(data.toString());
    } catch (e) {
      if (!(e instanceof SyntaxError)) throw e;
    }
    if (!plain(m) || typeof m.k !== 'string') return refuse(conn, 'bad');
    const { room } = conn;
    if (m.k === 'ping') return Number.isFinite(m.t) ? say(conn, { k: 'pong', t: m.t }) : undefined;
    if (!room) {
      if (m.k === 'make') make(conn, m);
      else if (m.k === 'join') join(conn, m);
    } else if (m.k === 'bye') bye(conn);
    else if (room.state === 'lobby') lobby(conn, m, room);
    else if (room.state === 'play') battle(conn, m, room);
  }

  return {
    // a new line: { send(text), close() }. The answer takes what the line says, and is told when it has gone
    open(line, address = '') {
      const t = now();
      if (addresses.size > 10000) addresses.clear(); // memory has a limit, even under attack
      const a = addresses.get(address) || { open: 0, left: L.arrivals, at: t };
      addresses.set(address, a);
      a.left = Math.min(L.arrivals, a.left + ((t - a.at) / 1000) * 2);
      a.at = t;
      const conn = { line, address, room: null, at: -1, born: t, tokens: 2 * L.rate, stamp: t };
      if (conns.size >= L.lines || a.open >= L.address || a.left < 1) {
        say(conn, { k: 'no', why: 'busy' });
        line.close();
      } else {
        a.open++;
        a.left--;
        conns.add(conn);
      }
      return { hear: (data, binary = false) => hear(conn, data, binary), gone: () => lost(conn) };
    },
    // moves the clocks on. Returns how many ms from now it wants to be called again
    tick() {
      const t = now();
      let wait = TURN;
      for (const conn of conns) if (!conn.room && t - conn.born >= L.greet) shut(conn);
      for (const [address, a] of addresses) if (!a.open && t - a.at >= 60e3) addresses.delete(address);
      for (const room of rooms.values()) {
        if (people(room).some(s => s.conn)) room.empty = null;
        else room.empty ??= t;
        if (room.empty !== null && t - room.empty >= L.empty) remove(room);
        else if (room.state === 'lobby') {
          if (t - room.born >= L.lobby) {
            end(room, 'long');
            remove(room);
            continue;
          }
          for (const i of SEATS) {
            const s = room.seats[i];
            if (!s || s.conn || t - s.lost < L.away) continue;
            vacate(room, i);
            tell(room);
          }
        } else if (room.state === 'over') {
          room.ended ??= t;
          if (t - room.ended >= L.over) remove(room);
        } else if (room.state === 'play') {
          if (t - room.started >= L.battle) end(room, 'long');
          // a server that stood still for a while doesn't send all it missed at once
          if (t - room.next > 1000) room.next = t;
          let held = settle(room);
          while (!held && room.state === 'play' && t >= room.next) {
            closeTurn(room);
            room.next += TURN; // counted from the turn before, so late ticks don't add up
            held = settle(room);
          }
          if (room.ending !== null && room.n >= room.ending && room.state === 'play') {
            room.state = 'over';
            tell(room);
          }
          if (!held && room.state === 'play') wait = Math.min(wait, room.next - t);
        }
      }
      return wait;
    },
    count: () => ({ rooms: rooms.size, people: [...conns].filter(c => c.room).length }),
    // the server is stopping
    stop() {
      for (const conn of conns) refuse(conn, 'busy');
      rooms.clear();
      memory = 0;
    },
  };
}
