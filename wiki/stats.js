// The "Battle data" page: the battles kept in this browser, and any files that are added, as a report, and as files to
// take away (#208). The numbers are worked out by core/game/telemetry.js. A file can come from anybody, so everything
// from it is put on the page as words only
import { PLACE, kept, read, report, tables, csv } from '../core/game/telemetry.js';

const $ = id => document.getElementById(id),
  added = [];
const mine = () => {
  try {
    return kept(localStorage);
  } catch {
    return [];
  }
};
const all = () => [...mine(), ...added];
const make = (tag, text) => Object.assign(document.createElement(tag), text === undefined ? {} : { textContent: text });
function table(title, heads, rows) {
  const wide = make('div'),
    t = make('table'),
    head = make('tr');
  wide.className = 'wide';
  head.append(...heads.map(([, words]) => make('th', words)));
  t.append(head);
  for (const row of rows) {
    const line = make('tr');
    line.append(...heads.map(([key]) => make('td', String(row[key] ?? '–'))));
    t.append(line);
  }
  wide.append(t);
  return [make('h2', title), wide];
}
function paint() {
  const list = all(),
    R = report(list, { tested: $('tested').checked }),
    out = $('report');
  for (const b of document.querySelectorAll('[data-get]')) b.disabled = !list.length;
  $('clear').disabled = !mine().length;
  if (!R.battles) {
    out.replaceChildren(make('p', 'No battles to show yet.'));
    return;
  }
  out.replaceChildren(
    make('p', `Battles: ${R.battles}, ${R.decided} with a winner. USA won ${R.wins.usa}, Russia won ${R.wins.russia}.`),
    ...table(
      'Who won',
      [
        ['against', 'Against'],
        ['battles', 'Battles'],
        ['usa', 'USA won'],
        ['russia', 'Russia won'],
        ['unfinished', 'Not finished'],
        ['people', 'Player won'],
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
        ['firstMinute', 'First at minute'],
      ],
      R.units,
    ),
    ...table(
      'Money and army, on average',
      [
        ['minute', 'Minute'],
        ['side', 'Side'],
        ['earned', 'Supplies brought in'],
        ['pumped', 'Oil pumped'],
        ['army', 'Army value'],
        ['units', 'Units'],
        ['sites', 'Sites held'],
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
  );
}
function save(text, name, type) {
  const a = make('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
for (const b of document.querySelectorAll('[data-get]'))
  b.onclick = () => {
    const what = b.dataset.get,
      day = new Date().toISOString().slice(0, 10);
    if (what === 'json') save(JSON.stringify(all()), `generals-data-${day}.json`, 'application/json');
    else save(csv(tables(all())[what]), `generals-${what}-${day}.csv`, 'text/csv');
  };
$('add').onchange = async e => {
  let found = 0,
    refused = 0;
  for (const file of e.target.files) {
    let records = [];
    try {
      if (file.size <= 2e7) records = read(await file.text());
    } catch {
      records = [];
    }
    if (records.length) added.push(...records);
    else refused++;
    found += records.length;
  }
  e.target.value = '';
  $('told').textContent =
    `Battles added: ${found}.` +
    (refused ? ` ${refused} files were not battle data. Saved battles need the command.` : '');
  try {
    paint();
  } catch {
    added.splice(added.length - found);
    $('told').textContent = 'Those files could not be read as battle data.';
    paint();
  }
};
$('tested').onchange = paint;
$('clear').onclick = () => {
  if (!confirm('Delete the battle data kept in this browser? This cannot be undone.')) return;
  localStorage.removeItem(PLACE);
  paint();
};
paint();
