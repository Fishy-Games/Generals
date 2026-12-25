// The balance report: the computer plays itself many times, and this says who won how often.
//   node tools/balance.mjs              plays every battle and prints the report. JOBS=3 plays only 3 at a time
//   node tools/balance.mjs due          says whether the game has changed since the last report
//   node tools/balance.mjs post <file>  writes the report into the issue "Balance report"
// .github/workflows/balance.yml runs it every night. The same game gives the same battles, so the report only
// changes when the game does. In the report, "luck" is the seeded chance in the battle, so each seed is a new try.
import fs from 'fs';
import os from 'os';
import { execFile, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { battle } from './battle.mjs';

const LEVELS = ['easy', 'normal', 'hard'];
const PAIRS = [['normal', 'easy'], ['hard', 'normal'], ['hard', 'easy']]; // the harder level first
const MINUTES = 90; // a battle not won by now counts as not over. Easy against Easy takes 60 to 70
const LONGEST = 10 * 60e3; // ms of real time for one battle. One that never ends must not stop the whole report
const TITLE = 'Balance report';

// every battle of one report. usa and russia are levels, swap: each starts at the other's end of the map
export function plan() {
  const jobs = [],
    both = (usa, russia, seeds) => {
      for (const seed of seeds) for (const swap of [false, true]) jobs.push({ usa, russia, seed, swap });
    };
  for (const level of LEVELS) both(level, level, 'abcdefghijkl');
  for (const [strong, weak] of PAIRS) {
    both(strong, weak, 'ab');
    both(weak, strong, 'ab');
  }
  return jobs;
}

// Luck alone works like a coin. The fewest wins out of n that one side or the other gets by luck less than 1 time in 20.
// null when n is so small that no result is that rare
export function limit(n) {
  let least = null,
    ways = 0.5 ** n, // the chance of exactly i wins, from n downwards
    tail = 0;
  for (let i = n; i > n / 2; i--) {
    tail += ways;
    if (2 * tail >= 0.05) break;
    least = i;
    ways *= i / (n - i + 1);
  }
  return least;
}

// wins of the first and the second, and the rest. side(r) is 0 or 1: who the winner of battle r counts for
function tally(results, side) {
  const t = { wins: [0, 0], draws: 0, open: 0, minutes: [] };
  for (const r of results) {
    if (r.failed) continue;
    if (r.winner === -1) t.open++;
    else {
      t.minutes.push(r.minutes);
      if (r.winner === null) t.draws++;
      else t.wins[side(r)]++;
    }
  }
  return t;
}

const cap = s => s[0].toUpperCase() + s.slice(1);
const length = ms => {
  if (!ms.length) return '-';
  const s = [...ms].sort((a, b) => a - b),
    mid = (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2;
  return `${Math.round(mid)} min (${Math.round(s[0])} to ${Math.round(s.at(-1))})`;
};
const table = (head, rows) =>
  [head, head.map(() => '---'), ...rows].map(r => `| ${r.join(' | ')} |`).join('\n');

// the report, in Markdown, for people who don't write code
export function report(results, version, date = new Date().toISOString().slice(0, 10)) {
  const warnings = [],
    notes = [],
    sides = [],
    ends = [],
    levels = [];
  // two sides that should be equal: the same level on both
  for (const level of [...LEVELS, null]) {
    const some = results.filter(r => (level ? r.usa === level && r.russia === level : r.usa === r.russia)),
      name = level ? cap(level) : 'All levels';
    const judge = (rows, side, who) => {
      const t = tally(some, side),
        n = t.wins[0] + t.wins[1],
        least = limit(n);
      who.forEach((w, i) => {
        if (least && t.wins[i] >= least)
          warnings.push(`${w} wins too often${level ? ` on ${name}` : ', all levels together'}: ${t.wins[i]} of ${n} battles that had a winner.`);
      });
      rows.push({ name, t, from: least ? `${least} of ${n}` : 'too few' });
      return least;
    };
    const enough = judge(sides, r => r.winner, ['USA', 'Russia']);
    judge(ends, r => r.winner ^ r.swap, ["The side at the USA's usual end of the map", "The side at Russia's usual end of the map"]);
    if (!enough) notes.push(`${name}: too few battles had a winner to judge.`);
  }
  for (const [strong, weak] of PAIRS) {
    const some = results.filter(r => [r.usa, r.russia].includes(strong) && [r.usa, r.russia].includes(weak)),
      t = tally(some, r => ([r.usa, r.russia][r.winner] === strong ? 0 : 1)),
      name = `${cap(strong)} against ${cap(weak)}`;
    if (t.wins[1] && t.wins[1] >= t.wins[0])
      warnings.push(`${name}: the easier level won ${t.wins[1]} battles and the harder one only ${t.wins[0]}.`);
    if (!t.wins[0] && !t.wins[1]) notes.push(`${name}: no battle had a winner, so the levels can't be compared.`);
    levels.push([name, ...t.wins, t.draws, t.open, length(t.minutes)]);
  }
  const failed = results.filter(r => r.failed);
  if (failed.length)
    warnings.push(`${failed.length} ${failed.length === 1 ? 'battle' : 'battles'} stopped with an error or broke. Somebody who writes code should look.`);
  const over = `Not over after ${MINUTES} min`;
  return [
    '## Balance report',
    warnings.length
      ? warnings.map(w => `⚠️ **Warning: ${w}**`).join('\n\n')
      : notes.length
        ? "❔ **Can't judge everything.** There is no warning, but not all is checked. See below."
        : '✅ **No warning.** Nobody wins more often than luck can explain.',
    ...notes,
    `The computer played itself ${results.length} times on ${date}. Game version: ${version}`,
    '### USA against Russia, both at the same level',
    table(
      ['Level', 'USA won', 'Russia won', 'Draw', over, 'Battle length', 'Warning from'],
      sides.map(({ name, t, from }) => [name, ...t.wins, t.draws, t.open, length(t.minutes), from]),
    ),
    '### From which end of the map',
    'The same battles again. Each one is played from both ends.',
    table(
      ['Level', "Won from the USA's usual end", "Won from Russia's usual end", 'Warning from'],
      ends.map(({ name, t, from }) => [name, ...t.wins, from]),
    ),
    '### Level against level',
    'Each side plays each level. The harder level should win.',
    table(['Match', 'Harder level won', 'Easier level won', 'Draw', over, 'Battle length'], levels),
    '### How to read it',
    `Two equal sides are like a coin: with 24 battles that had a winner, luck alone gives one side or the other ${limit(24)} or more wins less than 1 time in 20, so that gets a warning. A side that is only a little stronger can pass without one.`,
    'The two tables with a "Warning from" column have 8 rows in all, so even a fair game gets a warning in about 1 report in 6.',
    'Battle length is game time: the middle battle, then the shortest and the longest.',
  ].join('\n\n') + '\n';
}

// every battle on a line of its own
export function full(results) {
  const who = r =>
    r.failed ? `error: ${r.failed}` : r.winner === -1 ? 'not over' : r.winner === null ? 'draw' : ['USA', 'Russia'][r.winner];
  return `### Every battle\n\n${table(
    ['USA', 'Russia', 'Ends of the map', 'Starting number', 'Winner', 'Minutes'],
    results.map(r => [r.usa, r.russia, r.swap ? 'swapped' : 'usual', r.seed, who(r), r.minutes ?? '-']),
  )}\n`;
}

// what one battle gave, from what its process left behind
export function outcome(job, error, out, err) {
  if (error)
    return { ...job, failed: error.killed ? 'it took more than 10 minutes' : (/^\w*Error.*$/m.exec(err)?.[0] || 'it stopped').replace(/\|/g, '/') };
  const { winner, minutes, broken } = JSON.parse(out);
  return broken ? { ...job, failed: `${broken} had a broken position` } : { ...job, winner, minutes };
}

// each battle in a process of its own, several at a time
async function playAll(jobs, atOnce) {
  const file = fileURLToPath(new URL('./battle.mjs', import.meta.url)),
    results = [];
  let next = 0,
    over = 0;
  const one = j =>
    new Promise(yes =>
      execFile(process.execPath, [file, j.usa, j.russia, j.seed, MINUTES, j.swap ? 'swap' : ''], { maxBuffer: 1e8, timeout: LONGEST }, (...r) =>
        yes(outcome(j, ...r)),
      ),
    );
  const work = async () => {
    while (next < jobs.length) {
      const i = next++;
      results[i] = await one(jobs[i]);
      console.error(`${++over} of ${jobs.length}: ${JSON.stringify(results[i])}`);
    }
  };
  await Promise.all(Array.from({ length: atOnce }, work));
  return results;
}

const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8', maxBuffer: 1e8 });
// only an issue the workflow made itself: anyone can open one with the same title
const issue = run =>
  JSON.parse(run('api', '-X', 'GET', 'repos/{owner}/{repo}/issues', '-f', 'creator=github-actions[bot]', '-f', 'state=all', '-f', 'sort=updated', '-f', 'per_page=100')).find(
    i => i.title === TITLE && !i.pull_request,
  );
export function post(file, run = gh) {
  const old = issue(run);
  if (old) run('issue', 'edit', String(old.number), '--body-file', file);
  else run('issue', 'create', '--title', TITLE, '--body-file', file);
}
export const due = (version, run = gh) => !issue(run)?.body?.includes(`Game version: ${version}`);

const version = () => process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
// for tools/check.mjs: the sums, the report and the posting, with made-up battles and a stand-in for gh. It plays no whole battle
export async function test() {
  const er = [],
    ok = (c, m) => c || er.push(`balance: ${m}`);
  // the limit, against a plain count of every way the coins can fall
  const luck = (n, k) => {
    let ways = [1];
    for (let i = 0; i < n; i++) ways = [...ways, 0].map((w, j) => w + (ways[j - 1] || 0));
    return (2 * ways.slice(k).reduce((a, b) => a + b, 0)) / 2 ** n;
  };
  for (let n = 1; n <= 60; n++) {
    const k = limit(n);
    if (k === null) ok(luck(n, n) >= 0.05, `${n} battles can show a warning, but the limit says they can't`);
    else ok(luck(n, k) < 0.05 && luck(n, k - 1) >= 0.05, `the limit for ${n} battles is wrong`);
  }
  // every match is played from both ends of the map, and every pair of levels by both sides
  const jobs = plan(),
    has = j => jobs.some(o => Object.entries(j).every(([k, v]) => o[k] === v));
  for (const level of ['easy', 'normal', 'hard'])
    for (const swap of [false, true])
      ok(
        new Set(jobs.filter(j => j.usa === level && j.russia === level && j.swap === swap).map(j => j.seed)).size > 5,
        `${level} needs several starting numbers from both ends`,
      );
  for (const [a, b] of [['normal', 'easy'], ['hard', 'normal'], ['hard', 'easy']])
    for (const swap of [false, true]) ok(has({ usa: a, russia: b, swap }) && has({ usa: b, russia: a, swap }), `${a} against ${b} is not played both ways round`);
  const start = swap => battle('normal', 'normal', 'a', 0, swap).mark.split(',').slice(0, 2).map(Number),
    [x, z] = start(false),
    [X, Z] = start(true);
  ok(Math.hypot(x + X, z + Z) < 1, 'swapping the ends does not put the USA at the other end');
  // what the report says about made-up battles
  const fake = who => jobs.map((j, i) => ({ ...j, winner: who(j, i), minutes: 30 }));
  const better = (j, i) => {
    const rank = l => ['easy', 'normal', 'hard'].indexOf(l);
    return rank(j.usa) === rank(j.russia) ? (i >> 1) % 2 : rank(j.usa) > rank(j.russia) ? 0 : 1;
  };
  const even = report(fake(better), 'abc');
  ok(even.includes('No warning') && even.includes('Game version: abc'), 'an even game gets a warning, or has no version');
  const russia = report(fake((j, i) => (j.usa === j.russia ? 1 : better(j, i))), 'abc');
  ok(/Russia wins too often on Hard: 24 of 24/.test(russia), 'no warning when Russia wins every Hard battle');
  const end = report(fake((j, i) => (j.usa === j.russia ? +j.swap : better(j, i))), 'abc');
  ok(/usual end of the map wins too often/.test(end) && !/Russia wins too often/.test(end), 'no warning when one end of the map always wins');
  ok(/easier level/.test(report(fake(j => (j.usa === j.russia ? 0 : j.usa === 'easy' ? 0 : 1)), 'abc')), 'no warning when an easier level wins as often as a harder one');
  const open = report(fake((j, i) => (j.usa === 'easy' && j.russia === 'easy' ? (i % 2 ? -1 : null) : better(j, i))), 'abc');
  ok(/\| Easy \| 0 \| 0 \| 12 \| 12 \|/.test(open) && /Easy: too few battles/.test(open), 'draws and battles that did not end are not shown');
  ok(/1 battle stopped with an error/.test(report(fake(better).map((r, i) => (i ? r : { ...r, winner: undefined, failed: 'x' })), 'abc')), 'a battle that failed is not shown');
  // the warning starts exactly at the limit: 18 of 24
  const russiaWins = n => {
    let k = 0;
    return report(fake((j, i) => (j.usa === 'hard' && j.russia === 'hard' ? +(k++ < n) : better(j, i))), 'abc');
  };
  ok(/on Hard: 18 of 24/.test(russiaWins(18)) && !/too often on Hard/.test(russiaWins(17)), 'the warning does not start at 18 of 24');
  // no green tick for what can't be judged
  const unsure = report(fake((j, i) => (j.usa === j.russia ? better(j, i) : -1)), 'abc');
  ok(!open.includes('✅') && !unsure.includes('✅') && /Hard against Easy: no battle had a winner/.test(unsure), 'a green tick for battles that nobody won');
  // a battle that broke or took too long counts as failed, never as not over
  ok(outcome(jobs[0], null, '{"winner":-1,"minutes":3,"broken":"tank"}').failed && /10 minutes/.test(outcome(jobs[0], { killed: true }, '', '').failed), 'a broken or endless battle does not count as failed');
  // posting, with a stand-in for gh
  const stand = issues => {
    const said = [],
      run = (...a) => (said.push(a.join(' ')), a[0] === 'api' ? JSON.stringify(issues) : '');
    return { said, run };
  };
  let g = stand([]);
  post('r.md', g.run);
  ok(g.said[0].includes('creator=github-actions[bot]'), 'it may write into an issue that someone else opened');
  ok(g.said[1] === 'issue create --title Balance report --body-file r.md', 'it does not make the issue when it is missing');
  const old = { number: 7, title: 'Balance report', body: 'Game version: abc' };
  g = stand([{ number: 9, title: 'Balance report', pull_request: {} }, old]);
  post('r.md', g.run);
  ok(g.said[1] === 'issue edit 7 --body-file r.md', 'it does not edit the issue that is there');
  ok(!due('abc', stand([old]).run) && due('def', stand([old]).run) && due('abc', stand([]).run), 'it does not see whether the game changed');
  // the workflow
  const flow = fs.readFileSync(new URL('../.github/workflows/balance.yml', import.meta.url), 'utf8').replace(/\r/g, '');
  ok(/cron: '[1-9]\d? /.test(flow) && flow.includes('workflow_dispatch:') && !flow.includes('pull_request'), 'balance.yml must run by the clock and by hand, not on the hour and never for pull requests');
  ok(flow.includes("if: github.repository == 'Fishy-Games/Generals'"), 'balance.yml must not run in copies of the project');
  ok(flow.split('permissions:').length === 2 && /\npermissions:\n  contents: read\n  issues: write\n(?! )/.test(flow), 'balance.yml may read the code and write issues, nothing else');
  ok(flow.includes("- id: play\n        if: steps.due.outputs.run != 'false'\n"), 'balance.yml must play unless the game has not changed');
  ok(flow.includes("steps.play.outcome != 'skipped' && github.ref == 'refs/heads/main' }}\n"), 'balance.yml may write the issue from main only');
  return er;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [what, file] = process.argv.slice(2);
  if (what === 'post') post(file);
  else if (what === 'due') console.log(`run=${due(version())}`);
  else {
    const results = await playAll(plan(), +process.env.JOBS || os.availableParallelism()),
      text = report(results, version());
    process.stdout.write(text);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n${full(results)}`);
    if (results.some(r => r.failed)) process.exitCode = 1;
  }
}
