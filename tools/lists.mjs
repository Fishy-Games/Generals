// Writes assets/index.js, the list of every unit, and the tables of units, buildings and map places in README.md.
// Both come from the units themselves, so nobody edits them by hand. Run by npm run sources. npm run check fails when
// one is out of date.
// Three things in a unit's meta are for these lists:
//   what   what it is, in a few plain words, for the first column of the table
//   place  where it stands in its table and in the list, from low to high. Leave gaps. Without it the unit comes last
//   twin   the unit on the other side that does the same job. Only one of the two names the other, and then shares its
//          row, so it needs no what or place. usa-<name> and russia-<name> are twins by themselves
import fs from 'fs';
const SITE = 'https://fishy-games.github.io/Generals/',
  SIDES = ['usa', 'russia', 'neutral'],
  read = f => fs.readFileSync(f, 'utf8').replace(/\r/g, '');
// text that is safe inside a table: a line break or an upright line would break the row
export const cell = s => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');

// every unit that has a folder, by id. The names are sorted here, because each computer lists a folder in its own order.
// An id belongs to one unit only, so a second folder with the same name is left out and reported in bad
export async function metas(bad = []) {
  const all = {};
  for (const side of SIDES)
    for (const id of fs.readdirSync('assets/' + side).sort()) {
      if (!fs.existsSync(`assets/${side}/${id}/unit.js`)) continue;
      if (all[id])
        bad.push(
          `assets/${all[id].faction}/${id} and assets/${side}/${id} have the same id, and only one unit can have it. Rename a folder and its meta.id, for example to ${side}-${id}`,
        );
      else all[id] = { ...(await import(`../assets/${side}/${id}/unit.js`)).meta, id, faction: side };
    }
  return all;
}
// the unit whose row this one shares: its twin, or itself
const lead = (all, id) => {
  const usa = id.replace(/^russia-/, 'usa-');
  return all[id].twin || (all[usa] ? usa : id);
};
export const twinOf = (all, id) => {
  const l = lead(all, id);
  return l === id ? Object.keys(all).find(x => x !== id && lead(all, x) === id) : l;
};

export async function lists() {
  const bad = [],
    all = await metas(bad),
    rows = [];
  for (const id in all) {
    const m = all[id],
      l = lead(all, id);
    let wrong;
    if (l === id) {
      if (!m.what)
        wrong = `meta needs what:'Fast scout' or similar, for the README table, or twin:'<id>' when a unit of the other side does the same job`;
    } else if (!all[l] || all[l].faction === m.faction) wrong = `twin must be a unit of the other side, not ${l}`;
    else if (lead(all, l) !== l)
      wrong = `only one of two twins names the other. Take twin out of this one or out of ${l}`;
    else if (twinOf(all, l) !== id) wrong = `${l} already has a twin: ${twinOf(all, l)}`;
    if (wrong) bad.push(`assets/${m.faction}/${id}/unit.js: ${wrong}`);
    if (wrong || l === id) rows.push(id);
  }
  const last = 1e9;
  rows.sort((a, b) => (all[a].place ?? last) - (all[b].place ?? last) || (a < b ? -1 : 1));
  const isPlace = id => all[id].faction === 'neutral',
    isBuilding = id => !isPlace(id) && all[id].kind === 'building',
    isUnit = id => !isPlace(id) && !isBuilding(id),
    places = rows.filter(isPlace),
    buildings = rows.filter(isBuilding),
    units = rows.filter(isUnit);
  // the unit of one side in a row
  const on = (id, side) => [id, twinOf(all, id)].find(x => all[x]?.faction === side);
  const list = new Set(
    SIDES.flatMap(side => [...units, ...buildings, ...places].map(id => on(id, side)).filter(Boolean)),
  );

  const card = id => {
      if (!id) return '';
      const { faction } = all[id],
        name = cell(all[id].name),
        dir = `assets/${faction}/${id}`,
        page = `${SITE}#${id}`;
      return `[![${name}](${dir}/thumb.jpg)](${page})<br>**${name}**<br>[See it in 3D](${page}) · [Rules](${dir}/RULES.md) · [Pictures](${dir})`;
    },
    what = id => cell(all[id].what || ''),
    row = cells => `| ${cells.join(' | ')} |`,
    pairs = ids => [
      '| | USA | Russia |',
      '|---|---|---|',
      ...ids.map(id => row([what(id), card(on(id, 'usa')), card(on(id, 'russia'))])),
    ];
  const tables = {
    'buildings': pairs(buildings),
    'map places': [row(places.map(what)), `|${'---|'.repeat(places.length)}`, row(places.map(card))],
    'units': pairs(units),
  };
  // the sentence near the top that counts them. The rest of the text belongs to people
  const count = f => Object.keys(all).filter(f).length;
  let readme = read('README.md').replace(
    /\d+ units, \d+ buildings and defences/,
    `${count(isUnit)} units, ${count(isBuilding)} buildings and defences`,
  );
  for (const [name, lines] of Object.entries(tables)) {
    const from = `<!-- ${name}: npm run sources writes this table from the unit files. Don't edit it here -->`,
      to = `<!-- end of ${name} -->`,
      [before, inside, ...more] = readme.split(from),
      [, after, ...rest] = (inside || '').split(to);
    if (after === undefined || more.length || rest.length)
      bad.push(`README.md needs these two lines once each, in this order: ${from} and ${to}`);
    else readme = `${before}${from}\n\n${lines.join('\n')}\n\n${to}${after}`;
  }
  const index = `// Every unit in the game. Written by npm run sources from the folders in assets/, so don't edit it here.
export const UNITS={
${[...list].map(id => `  '${id}':()=>import('./${all[id].faction}/${id}/unit.js'),\n`).join('')}};
`;
  return { files: { 'assets/index.js': index, 'README.md': readme }, bad };
}

// for npm run check. Gives the number of things that are wrong
export async function check() {
  const { files, bad } = await lists();
  for (const f in files) if (read(f) !== files[f]) bad.push(`${f} is out of date: run npm run sources`);
  console.log(`${bad.length ? 'FAIL' : 'ok  '} list of units and README tables`);
  bad.forEach(b => console.log('     - ' + b));
  return bad.length;
}
