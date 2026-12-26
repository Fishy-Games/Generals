// The report on match data (#208): what was bought and lost, how the money came in, who won and what people did.
//   node tools/telemetry.mjs <files or folders> [--csv <folder>] [--tested]
// A file is what the game's "Battle data" page exports, or a saved battle, which is played again first. A saved
// battle only plays with the version of the game that made it. --csv writes the tables for a spreadsheet. --tested
// counts battles that used test tools or test numbers too. npm run check runs test()
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { riverMatch } from '../core/game/river.js';
import { makeEnemy } from '../core/game/enemy.js';
import { step } from '../core/game/match.js';
import { retune } from '../core/game/rules.js';
import * as replay from '../core/game/replay.js';
import * as T from '../core/game/telemetry.js';
import { send, BOX } from '../core/game/upload.js';
import { makeBox, LIMITS } from '../server/stats.js';
import { markdown, clean, store as filed, post } from './match-report.mjs';
import os from 'node:os';

// plays a saved battle without drawing it, and gives its record
export async function fromReplay(blob) {
  const file = await replay.load(blob);
  retune(undefined, file.quick);
  const m = riverMatch({ seed: file.seed }),
    think = file.format === 2 ? null : makeEnemy(m, 1 - file.side, file.level),
    tape = replay.watch(m, file);
  while (m.tick <= file.ticks && !tape.step()) {
    think?.();
    step(m);
    m.events.length = 0;
  }
  return T.summary(m, {
    seed: file.seed,
    side: file.side,
    level: file.level,
    mode: file.format === 2 ? 'friends' : 'computer',
    quick: file.quick,
    challenge: file.challenge,
    numbers: file.numbers,
    version: file.game,
    tested: false,
  });
}

const files = p =>
  fs.statSync(p).isDirectory()
    ? fs
        .readdirSync(p)
        .filter(f => f.endsWith('.json'))
        .map(f => path.join(p, f))
    : [p];
// the records of every file, and a line for each file that gave none
export async function gather(paths) {
  const records = [],
    refused = [];
  for (const file of paths.flatMap(files)) {
    try {
      const text = fs.readFileSync(file, 'utf8'),
        found = T.read(text);
      records.push(...(found.length ? found : [await fromReplay(new Blob([text]))]));
    } catch (e) {
      refused.push(`${file}: ${e.message}`);
    }
  }
  return { records, refused };
}

const table = rows => {
  if (!rows.length) return '  none\n';
  const heads = Object.keys(rows[0]),
    all = [heads, ...rows.map(r => heads.map(h => String(r[h] ?? '-')))],
    wide = heads.map((_, i) => Math.max(...all.map(line => line[i].length)));
  return all.map(line => '  ' + line.map((c, i) => c.padEnd(wide[i])).join('  ')).join('\n') + '\n';
};
export function words(R) {
  return [
    `Battles: ${R.battles}, ${R.decided} with a winner. USA won ${R.wins.usa}, Russia won ${R.wins.russia}.`,
    `Game versions: ${R.versions.join(', ') || 'not said'}\n`,
    'Who won, by what was played against',
    table(R.levels),
    'Units and buildings (trade: price destroyed for each $1 lost)',
    table(R.units.map(({ type, ...u }) => u)),
    'Money and army, the average at each 5th minute',
    table(R.economy.filter(e => e.minute % 5 === 0 && e.battles)),
    'Orders people gave',
    table(R.orders),
  ].join('\n');
}

async function main(args) {
  const tested = args.includes('--tested'),
    at = args.indexOf('--csv'),
    out = at >= 0 ? args[at + 1] : '',
    paths = args.filter((a, i) => a !== '--tested' && (at < 0 || (i !== at && i !== at + 1)));
  if (!paths.length || (at >= 0 && !out)) {
    console.log('node tools/telemetry.mjs <files or folders> [--csv <folder>] [--tested]');
    process.exit(1);
  }
  const { records, refused } = await gather(paths);
  for (const line of refused) console.error('Left out, ' + line);
  const R = T.report(records, { tested });
  console.log(words(R));
  if (!out) return;
  fs.mkdirSync(out, { recursive: true });
  const all = { ...T.tables(records), 'by-unit': R.units, economy: R.economy, orders: R.orders };
  for (const [name, rows] of Object.entries(all)) fs.writeFileSync(path.join(out, name + '.csv'), T.csv(rows));
  console.log(`Tables written to ${out}: ${Object.keys(all).join(', ')}`);
}

export async function test() {
  const er = [],
    ok = (c, what) => c || er.push(what);
  retune(undefined, false);
  // two computer players, the same battle counted and not counted
  const play = counted => {
    const m = riverMatch({ seed: 'telemetry' }),
      ai = [makeEnemy(m, 0, 'hard'), makeEnemy(m, 1, 'hard')];
    if (!counted) m.tally = false;
    while (!m.over && m.t < 900) {
      ai[0]();
      ai[1]();
      step(m);
      m.events.length = 0;
    }
    return m;
  };
  const a = play(true),
    b = play(false);
  ok(replay.mark(a) === replay.mark(b), 'counting changed the battle');
  const r = T.summary(a, { seed: 'telemetry', side: 0, level: 'hard', mode: 'computer', version: 'test' });
  ok(T.isRecord(r) && T.isRecord(JSON.parse(JSON.stringify(r))), 'the record is not one that can be read back');
  for (const side of [0, 1]) {
    const S = r.sides[side],
      units = Object.values(S.units),
      sum = k => units.reduce((n, u) => n + u[k], 0);
    ok(sum('lost') === a.lost[side], `side ${side}: ${sum('lost')} losses counted, the battle had ${a.lost[side]}`);
    ok(sum('bought') > 5, `side ${side}: almost nothing counted as bought`);
    ok(sum('bought') <= sum('made'), `side ${side}: more bought than made`);
    ok(S.notes.length >= 85, `side ${side}: ${S.notes.length} notes in 15 minutes`);
    ok(S.notes.at(-1).earned > S.notes[0].earned, `side ${side}: no money came in`);
  }
  const all = k => r.sides.flatMap(S => Object.values(S.units)).reduce((n, u) => n + u[k], 0);
  ok(all('kills') > 0 && all('dealt') > 0, 'no fighting was counted');
  ok(all('kills') <= all('lost') && all('destroyed') <= all('lostValue'), 'more destroyed than was lost');
  // kept in a browser: the same battle takes its own place, the oldest goes, and a full browser is not an error
  const box = {},
    store = { getItem: k => box[k] ?? null, setItem: (k, v) => (box[k] = v) };
  T.keep(store, r);
  T.keep(store, r);
  ok(T.kept(store).length === 1, 'the same battle was kept twice');
  for (let i = 0; i <= T.KEPT; i++) T.keep(store, { ...r, seed: 's' + i });
  ok(T.kept(store).length === T.KEPT && T.kept(store).at(-1).seed === 's' + T.KEPT, 'the list is not cut to size');
  const full = { getItem: () => null, setItem: () => { throw new Error('full'); } };
  ok(T.keep(full, r) === false, 'a full browser should say so');
  // the report
  const won = { ...r, winner: 0 },
    R = T.report([won, won, { ...r, seed: 'x', tested: true }]);
  ok(R.battles === 1 && R.wins.usa === 1, 'a battle counts once, and a tested one not at all');
  ok(R.units.length > 10 && R.units.every(u => u.winRate === null || (u.winRate >= 0 && u.winRate <= 100)), 'no unit table');
  ok(R.economy.some(e => e.minute === 10 && e.earned > 0), 'no economy table');
  ok(T.csv([{ a: '=1+1', b: 'x,"y"', c: -5 }]) === 'a,b,c\n\'=1+1,"x,""y""",-5\n', 'the table file is not safe or not right');
  ok(!T.read('[{"battle":"other"}]').length, 'another file was taken as a record');
  // sent by itself: once, again when it has gone on, and again after a failure
  {
    const box = {},
      store = { getItem: k => box[k] ?? null, setItem: (k, v) => (box[k] = v) },
      inbox = makeBox(),
      posted = [];
    let down = true;
    const fetcher = async (url, o) => {
      if (down) throw new Error('no line');
      posted.push(url);
      const status = inbox.put(o.body, 'me');
      return { status, ok: status < 300 };
    };
    T.keep(store, r);
    await send(store, fetcher);
    down = false;
    await send(store, fetcher);
    await send(store, fetcher);
    ok(posted.length === 1 && posted[0] === BOX && BOX.startsWith('https://'), `sent ${posted.length} times to ${posted[0]}`);
    T.keep(store, { ...r, seconds: r.seconds + 10 });
    await send(store, fetcher);
    ok(posted.length === 2 && JSON.parse(inbox.all()).length === 1, 'a longer battle should take its own place');
    ok(inbox.put('nonsense', 'x') === 400 && inbox.put('{"battle":"other"}', 'x') === 400, 'the box took nonsense');
    ok(inbox.put('x'.repeat(LIMITS.body + 1), 'x') === 413, 'the box took something too big');
    let status;
    for (let i = 0; i <= LIMITS.puts; i++) status = inbox.put(JSON.stringify(r), 'flood');
    ok(status === 429, 'one visitor can fill the box');
  }
  // collected and written up
  {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'battles-'));
    ok(filed([r, r, { battle: 'other' }], folder) === 1 && filed([r], folder) === 0, 'the same battle was stored twice');
    ok(JSON.stringify(clean(r)) === JSON.stringify(r), 'cleaning a real record changes it');
    const typed = clean({ a: '<a href="//x.y">@me</a>' + 'z'.repeat(500), 'no key!': 1 });
    ok(!/[<@"/]/.test(typed.a) && typed.a.length === 80 && Object.keys(typed).length === 1, 'a stranger can type onto the branch');
    fs.rmSync(folder, { recursive: true });
    const nasty = { ...r, seed: 'n', level: '@someone #1 [x](y) <b> | `', sides: r.sides.map(S => ({ ...S, person: true, orders: { '__proto__': 1, '@all': 2 } })) },
      text = markdown([r, JSON.parse(JSON.stringify(nasty))]);
    ok(/Units and buildings/.test(text) && !/@|<b>|\[x\]|#1/.test(text), 'words from a record reach the issue as they are');
    ok(({}).battles === undefined, 'a record changed every object');
    const said = [];
    post('report.md', (...a) => (said.push(a.join(' ')), a[0] === 'api' ? '[{"number":7,"title":"Match report"}]' : ''));
    ok(said[1] === 'issue edit 7 --body-file report.md', `posted with: ${said[1]}`);
  }
  return er;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
