// Collects the battle records from the team's server and writes them up (#208). .github/workflows/match-report.yml
// runs it every hour.
//   node tools/match-report.mjs collect <folder>   fetches what the server holds, one file for each battle
//   node tools/match-report.mjs report <folder>    prints the report on every battle in the folder
//   node tools/match-report.mjs post <file>        writes it into the issue "Match report"
// A record comes from outside: only letters, figures and plain marks from it reach the issue
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import * as T from '../core/game/telemetry.js';
import { BOX } from '../core/game/upload.js';

const TITLE = 'Match report',
  LONGEST = 60000; // GitHub takes no longer issue

// a record is kept on a public branch, and a stranger can send one: only short plain words and numbers are kept of it
export function clean(v, deep = 0) {
  if (typeof v === 'string') return v.replace(/[^\w .:+-]/g, '').slice(0, 80);
  if (typeof v !== 'object' || v === null) return v;
  if (deep > 8) return null;
  if (Array.isArray(v)) return v.slice(0, 3000).map(x => clean(x, deep + 1));
  return Object.fromEntries(
    Object.entries(v)
      .filter(([k]) => /^[\w -]{1,40}$/.test(k) && k !== '__proto__')
      .slice(0, 200)
      .map(([k, x]) => [k, clean(x, deep + 1)]),
  );
}
// one file for each battle, so a battle that was sent again takes its own place. Says how many were written
export function store(records, folder) {
  fs.mkdirSync(folder, { recursive: true });
  let changed = 0;
  for (const r of records.filter(T.isRecord).map(x => clean(x))) {
    const name = createHash('sha256').update(`${r.mode}|${r.seed}|${r.side}`).digest('hex').slice(0, 24),
      file = path.join(folder, name + '.json'),
      text = JSON.stringify(r);
    if (text.length > 3e5 || (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text)) continue;
    fs.writeFileSync(file, text);
    changed++;
  }
  return changed;
}
const load = folder =>
  fs
    .readdirSync(folder)
    .filter(f => f.endsWith('.json'))
    .flatMap(f => {
      try {
        return T.read(fs.readFileSync(path.join(folder, f), 'utf8'));
      } catch {
        return [];
      }
    });

// no @ to call a person, no # to link an issue, and nothing that marks up text
const safe = v =>
  String(v ?? '-')
    .replace(/[^\p{L}\p{N} .,:%$()/&+-]/gu, '')
    .slice(0, 60) || '-';
const table = (title, heads, rows) =>
  rows.length
    ? [
        `\n## ${title}\n`,
        `| ${heads.map(h => h[1]).join(' | ')} |`,
        `|${heads.map(() => '---').join('|')}|`,
        ...rows.map(row => `| ${heads.map(([k]) => safe(row[k])).join(' | ')} |`),
      ]
    : [];
export function markdown(records) {
  const R = T.report(records),
    people = records.filter(r => !r.tested).length;
  return [
    'Written by the game itself from battles the team played. It is renewed every hour while new battles come in.',
    'The full records are on the [match-data branch](https://github.com/Fishy-Games/Generals/tree/match-data/battles).',
    `\n**Battles: ${R.battles}** (${R.decided} with a winner). USA won ${R.wins.usa}, Russia won ${R.wins.russia}.` +
      (records.length > people ? ` Left out, played with test tools: ${records.length - people}.` : ''),
    ...table(
      'Who won',
      [
        ['against', 'Against'],
        ['battles', 'Battles'],
        ['usa', 'USA'],
        ['russia', 'Russia'],
        ['unfinished', 'Not finished'],
        ['minutes', 'Minutes'],
      ],
      R.levels,
    ),
    ...table(
      'Units and buildings',
      [
        ['unit', 'Unit'],
        ['side', 'Side'],
        ['bought', 'Built'],
        ['lost', 'Lost'],
        ['kills', 'Kills'],
        ['trade', 'Destroyed per $1 lost'],
        ['winRate', 'Won when built %'],
      ],
      R.units,
    ),
    ...table(
      'Money and army, on average',
      [
        ['minute', 'Minute'],
        ['side', 'Side'],
        ['earned', 'Supplies in'],
        ['pumped', 'Oil'],
        ['army', 'Army value'],
        ['units', 'Units'],
      ],
      R.economy.filter(e => e.battles && e.minute && e.minute % 5 === 0),
    ),
    ...table(
      'Orders people gave',
      [
        ['order', 'Order'],
        ['given', 'Times'],
        ['perMinute', 'A minute'],
      ],
      R.orders,
    ),
  ]
    .join('\n')
    .slice(0, LONGEST);
}

const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8', maxBuffer: 1e8 });
// only an issue the robot itself opened is written into: anybody may open one with this title
export function post(file, run = gh) {
  const old = JSON.parse(
    run('api', '-X', 'GET', 'repos/{owner}/{repo}/issues', '-f', 'creator=github-actions[bot]', '-f', 'state=all', '-f', 'per_page=100'),
  ).find(i => i.title === TITLE && !i.pull_request);
  if (old) run('issue', 'edit', String(old.number), '--body-file', file);
  else run('issue', 'create', '--title', TITLE, '--body-file', file);
}

async function main([what, at]) {
  if (what === 'collect' && at) {
    const answer = await fetch(BOX, { signal: AbortSignal.timeout(30e3) });
    // a server that has not been updated yet has no box: nothing to collect, and no failure
    if (answer.status === 404) return console.log('The server has no box yet: see server/README.md');
    if (!answer.ok) throw new Error(`the server answered ${answer.status}`);
    console.log(`${store(await answer.json(), at)} new or changed battles`);
  } else if (what === 'report' && at) console.log(markdown(load(at)));
  else if (what === 'post' && at) post(at);
  else {
    console.log('node tools/match-report.mjs collect <folder> | report <folder> | post <file>');
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
