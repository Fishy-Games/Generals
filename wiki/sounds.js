// The sounds as slots: one sound a unit needs, such as "M1A2 Abrams | main gun fire", with every recording we have for it.
// Used by the soundboard and by tools/sounds.mjs. No drawing and no files here.
// In assets/sound/sources.json an entry can have:
//   rank   1 is the one the game uses, 2 the next best. Only needed when a slot has several
//   flag   { why: [keys of WHY], note, date, links: [addresses] }: the team wants a better one
//   suits  the date the team said it is right
export const WHY = {
  wrong: 'Wrong weapon or vehicle',
  fake: "Doesn't sound real",
  noise: 'Noise, wind or voices in it',
  quality: 'Poor quality',
  weak: 'Not powerful enough',
  loud: 'Too loud',
  quiet: 'Too quiet',
  long: 'Too long',
  short: 'Cut off too soon',
  loop: 'You can hear it repeat',
};
export const keyOf = o => `${o.unit} | ${o.event}`;
export function slotsOf(list) {
  const by = new Map();
  for (const o of list) {
    const key = keyOf(o);
    if (!by.has(key)) by.set(key, { key, unit: o.unit, event: o.event, options: [], search: words(o) });
    by.get(key).options.push(o);
  }
  for (const s of by.values()) s.options.sort((a, b) => (a.rank || 1) - (b.rank || 1));
  return [...by.values()];
}
// the parts of the soundboard, in this order. A unit that is in none of them comes last, under "Other"
export const GROUPS = {
  Soldiers: [
    'M4 carbine (USA rifle squad)',
    'AK-12 (Russia rifle squad)',
    'M249 team',
    'PKP team',
    'Javelin team',
    'Kornet team',
    'USA sniper',
    'SVDM sniper',
    'Combat engineer',
    'Sapper',
    'Combat medic',
    'Infantry (shared)',
  ],
  Vehicles: [
    'M1A2 Abrams',
    'T-90M',
    'M1A2 Abrams / T-90M',
    'M2 Bradley',
    'BMP-3',
    'Stryker SHORAD',
    'Pantsir-S1',
    'DPV buggy',
    'Chaborz-M3 buggy',
    'HEMTT truck',
    'KamAZ-6350',
    'M997 Humvee ambulance',
    'BMM-80 ambulance',
    'USA mobile command post',
    'Russia mobile command post',
  ],
  Helicopters: [
    'AH-64 Apache',
    'Ka-52',
    'UH-60 Black Hawk',
    'Mi-8',
    'CH-47 Chinook',
    'Mi-26',
    'MH-6 Little Bird',
    'Ka-226T',
    'Generic helicopter',
  ],
  Planes: ['F-22 Raptor', 'Su-57', 'AC-130', 'Tu-95', 'MQ-9 Reaper', 'Orion drone', 'Generic air'],
  Buildings: [
    'Buildings (shared)',
    'Buildings (power/radar/research)',
    'Buildings (support)',
    'Air defence & MG nests',
    'Economy',
  ],
  Explosions: ['Events (explosions)', 'Events (impacts)'],
  Menus: ['UI', 'Alerts', 'Events (win/lose)', 'Ambient'],
};
export const groupOf = unit => Object.keys(GROUPS).find(g => GROUPS[g].includes(unit)) || 'Other';

// what to type into a search: the name without the squad, and the sound in plain words
const words = o =>
  `${o.unit.replace(/\s*\(.*?\)/g, '')} ${o.event.replace(/\s*\/\s*.*$/, '').replace(/\bloop\b|\bmain\b/g, '')}`
    .replace(/\s+/g, ' ')
    .trim();

// what gets sent to GitHub. The list is for people, the part at the end for npm run sounds
export function body(mine, slots) {
  const at = f => slots.find(s => s.options.some(o => o.files[0] === f)),
    name = f => `${at(f).unit}, ${at(f).event} (\`${f}\`)`,
    out = [];
  const no = Object.entries(mine.files).filter(([, m]) => !m.suits),
    yes = Object.entries(mine.files).filter(([, m]) => m.suits);
  if (no.length)
    out.push(
      "**Doesn't suit: find a better one**\n\n" +
        no
          .map(
            ([f, m]) =>
              `- ${name(f)}: ${[...m.why.map(w => WHY[w]), m.note.trim()].filter(Boolean).join('. ') || 'no reason given'}`,
          )
          .join('\n'),
    );
  if (Object.keys(mine.links).length)
    out.push(
      '**Try these instead**\n\n' +
        Object.entries(mine.links)
          .map(([k, l]) => `- ${k.replace(' | ', ', ')}: ${l}`)
          .join('\n'),
    );
  if (Object.keys(mine.order).length)
    out.push(
      '**Best first**\n\n' +
        Object.entries(mine.order)
          .map(([k, L]) => `- ${k.replace(' | ', ', ')}: ${L.map(f => `\`${f}\``).join(', ')}`)
          .join('\n'),
    );
  if (yes.length) out.push('**Suits**\n\n' + yes.map(([f]) => '- ' + name(f)).join('\n'));
  return `${out.join('\n\n')}\n\n**What to do:** see "Choosing between sounds" in assets/sound/README.md.\n\nDon't change the part below.\n\n\`\`\`json\n${JSON.stringify(mine)}\n\`\`\``;
}
export function title(mine, slots) {
  const no = Object.entries(mine.files).filter(([, m]) => !m.suits),
    units = [
      ...new Set(
        [
          ...no.map(([f]) => slots.find(s => s.options.some(o => o.files[0] === f)).unit),
          ...Object.keys(mine.links).map(k => k.split(' | ')[0]),
        ].map(u => u.replace(/\s*\(.*?\)/g, '')),
      ),
    ];
  return units.length ? `Sounds to replace: ${units.slice(0, 3).join(', ')}` : 'Sounds: choices from the soundboard';
}

// puts one set of choices into the record. Gives the list of what is wrong with them, and then changes nothing
export function apply(list, mine, date) {
  const bad = [],
    slots = slotsOf(list),
    find = f => list.find(o => o.files[0] === f),
    { files = {}, order = {}, links = {} } = mine || {};
  for (const [f, m] of Object.entries(files)) {
    if (!find(f)) bad.push(`there is no sound ${String(f).slice(0, 60)}`);
    if (
      typeof m?.suits !== 'boolean' ||
      !Array.isArray(m.why) ||
      m.why.some(w => !Object.hasOwn(WHY, w)) ||
      typeof m.note !== 'string' ||
      m.note.length > 200
    )
      bad.push(`${String(f).slice(0, 60)}: the choice is damaged`);
  }
  for (const [k, L] of Object.entries(order)) {
    const s = slots.find(s => s.key === k);
    if (
      !s ||
      !Array.isArray(L) ||
      [...L].sort().join() !==
        s.options
          .map(o => o.files[0])
          .sort()
          .join()
    )
      bad.push(`${String(k).slice(0, 80)}: the order doesn't fit the sounds we have now`);
  }
  for (const [k, l] of Object.entries(links))
    if (
      !slots.some(s => s.key === k) ||
      typeof l !== 'string' ||
      l.length > 300 ||
      !/^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/.test(l)
    )
      bad.push(`${String(k).slice(0, 80)}: the address is not a full https address`);
  if (bad.length) return bad;
  for (const [f, m] of Object.entries(files)) {
    const o = find(f);
    if (m.suits) {
      delete o.flag;
      o.suits = date;
      continue;
    }
    delete o.suits;
    o.flag = { ...(o.flag?.links ? { links: o.flag.links } : {}), why: m.why, note: m.note.trim(), date };
  }
  for (const L of Object.values(order)) L.forEach((f, i) => (find(f).rank = i + 1));
  for (const [k, l] of Object.entries(links)) {
    const o = slots.find(s => s.key === k).options[0];
    o.flag ??= { why: [], note: '', date };
    o.flag.links = [...new Set([...(o.flag.links || []), l])];
  }
  return [];
}
