// The wiki. Every number comes from core/game/data.js, the same file the battle and the tuning panel use. Each unit's
// own rules come from units.json (npm run sources writes it).
// ?in: shown inside the game, over a battle
import { TYPES, SPECS, UPGRADES, HIT, ROAD } from '../core/game/rules.js';
import { alone } from '../core/game/base.js';
import { DATA } from '../core/game/data.js';
import { ARMOUR, draft, price } from '../core/game/numbers.js';
import { fight } from '../core/game/duel.js';
import { PAGES, GLOSSARY } from './pages.js';
const $ = s => document.querySelector(s),
  esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'),
  money = n => '$' + n.toLocaleString('en'),
  kmh = v => Math.round(v * 3.6) + ' km/h';
const REPO = 'https://github.com/Fishy-Games/Generals/',
  U = await fetch('wiki/units.json').then(r => r.json()),
  IN = new URLSearchParams(location.search).has('in');
const SIDE = { usa: 'USA', russia: 'Russia', neutral: 'On the map' };
// everything known about one unit: s is its numbers, t the same joined with its place in the battle, when it has one
const ALL = Object.entries(U).map(([id, m]) => {
    const key = Object.keys(TYPES).find(k => TYPES[k].ids.includes(id)),
      s = DATA.units[id] || {},
      t = key && SPECS[m.side === 'russia' ? 1 : 0][key];
    return {
      id,
      ...m,
      key,
      t,
      s,
      arms: s.weapons || [],
      health: s.health,
      speed: s.speed,
      cost: s.cost,
      oil: s.oil,
      time: s.time,
      house: m.kind === 'building',
      label: m.kind === 'building' && m.side !== 'neutral' ? `${m.name} (${SIDE[m.side]})` : m.name,
    };
  }),
  by = Object.fromEntries(ALL.map(u => [u.id, u]));
// can this upgrade be bought in a battle today? Hangars belong to one airfield and weapons to one tower, so they aren't in UPGRADES
const sold = (u, x) => Object.values(UPGRADES).some(b => b.name === x.name) || !!TYPES[u.key]?.makes?.some(alone);
const GROUP = u =>
    u.side === 'neutral'
      ? 'On the map'
      : u.house
        ? 'Buildings'
        : u.kind === 'infantry'
          ? 'Soldiers'
          : u.kind === 'aircraft'
            ? 'Aircraft'
            : 'Vehicles',
  GROUPS = ['Vehicles', 'Aircraft', 'Soldiers', 'Buildings', 'On the map'];
const pic = (u, f) => `assets/${u.side}/${u.id}/${f}.jpg`,
  link = u => `<a href="#/unit/${u.id}">${esc(u.label)}</a>`;
const slug = s =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const wikiLinks = h =>
  h.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, w) => {
    const [k, v] = a.split(':');
    return k === 'unit'
      ? `<a href="#/unit/${v}">${w || esc(by[v]?.label || v)}</a>`
      : k === 'term'
        ? `<a href="#/glossary/${v}">${w || v}</a>`
        : `<a href="#/${a}">${w || PAGES.find(p => p.id === a)?.title || a}</a>`;
  });
// the small part of markdown that the rules files use
const md = s =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, w, h) => (/^https?:/.test(h) ? `<a href="${h}">${w}</a>` : w));
const cell = s =>
  s === 'Decided' ? '<b class="d">Decided</b>' : s === 'Proposed' ? '<b class="p">Proposed</b>' : md(s);
const table = (head, rows) =>
  `<div class="wide"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const secs = s => (s < 60 ? `${Math.round(s * 10) / 10} s` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`);
const colour = m =>
  m === 0 ? '#6d6456' : m < 0.95 ? '#7fae72' : m <= 1.05 ? '#cdb68a' : m < 1.45 ? '#dd9a58' : '#d8644f';
function plan(z) {
  const get = r => z.find(n => r.test(n.where))?.times,
    front = get(/^(hull front|front)/i),
    side = get(/^sides/i),
    back = get(/^back/i);
  if (!front || !side || !back) return '';
  const tf = get(/^turret front/i),
    ring = get(/^turret ring/i),
    roof = get(/^roof/i) || 1;
  return `<svg viewBox="0 0 150 230" role="img" aria-label="Seen from above: front ${front} times, sides ${side} times, back ${back} times the normal damage"><rect x="22" y="24" width="106" height="182" rx="5" fill="#2c251b"/><rect x="22" y="14" width="106" height="13" rx="3" fill="${colour(front)}"/><rect x="22" y="203" width="106" height="13" rx="3" fill="${colour(back)}"/><rect x="12" y="24" width="13" height="182" rx="3" fill="${colour(side)}"/><rect x="125" y="24" width="13" height="182" rx="3" fill="${colour(side)}"/><rect x="44" y="82" width="62" height="70" rx="12" fill="${colour(roof)}" stroke="${colour(ring || roof)}" stroke-width="7"/>${tf ? `<path d="M46 88Q75 62 104 88" fill="none" stroke="${colour(tf)}" stroke-width="11"/><rect x="71" y="4" width="8" height="66" fill="#8b8172"/>` : ''}</svg>`;
}

const FROM = {
    front: 'the front',
    side: 'a side',
    right: 'the right side',
    back: 'the back',
    top: 'above',
    under: 'below',
    face: 'in front of the turret',
    ground: 'any side, while it stands on the ground',
    any: 'any side',
  },
  now = on => (on ? '<b class="now">In the battle now.</b>' : ''),
  later = '<b class="plan">These count once the unit is in the battle.</b>';
function unitPage(u) {
  const { t, s, arms } = u,
    twin = by[u.twin],
    said = u.rules
      .flatMap(q => q.parts)
      .filter(p => p.rows)
      .flatMap(p => p.rows),
    find = r => said.find(x => r.test(x[0]))?.[1];
  const fact = (k, v, n) =>
      v === undefined || v === null || v === ''
        ? ''
        : `<div><dt>${k}</dt><dd>${v}${n ? `<small>${n}</small>` : ''}</dd></div>`,
    ground = s.keys === 'vehicle',
    own = t ? '' : 'Proposed';
  let h = `<div class="top"><div><h1>${esc(u.label)}</h1><p><span class="tag ${u.side}">${SIDE[u.side]}</span>${t ? '<b class="now">In the battle now</b>' : u.side === 'neutral' ? '<b class="now">In the battle now</b>' : '<b class="plan">Not in the battle yet</b>'}</p><p class="lead">${esc(t?.role || find(/^(Role|In the game|Job)/) || '')}</p>${s.note ? `<p>${esc(s.note)}</p>` : ''}<p>${twin ? `The other side has ${link(twin)}. ` : ''}<a href="index.html#${u.id}">See it in 3D</a></p></div><img src="${pic(u, 'hero')}" alt="${esc(u.label)}" width="1280" height="720"></div>`;
  if (u.side !== 'neutral')
    h += `<dl class="big">${fact('Hitpoints', u.health?.toLocaleString('en'), s.men > 1 ? `${s.men} men, ${Math.round(s.health / s.men)} each` : own)}${fact('Armour', s.armour ? ARMOUR[s.armour].replace(/s$/, '') : '', 'Decides how much each weapon hurts it')}${fact('Speed', u.speed ? kmh(u.speed) : '', [ground ? `${kmh(u.speed * ROAD)} on a road` : own, find(/^(Top speed|Speed)$/) && `Its rules say: ${md(find(/^(Top speed|Speed)$/))}`].filter(Boolean).join('<br>'))}${fact('Sight', s.sight ? s.sight + ' m' : '', s.radar ? `Radar ${s.radar} m, for aircraft` : own)}${s.spot ? fact('Hidden', `Seen from ${s.spot} m`, `While he lies still. A shot gives him away for ${s.shown} seconds. Proposed`) : ''}${fact('Cost', u.cost ? price(u) : t ? 'Free' : '', own)}${fact('Time to make', u.time ? u.time + ' s' : '', own)}${t?.power ? fact('Power', (t.power > 0 ? '+' : '') + t.power, t.power > 0 ? 'Makes power' : 'Uses power') : ''}</dl>`;
  if (t?.good || t?.weak)
    h += `<h2>Good and bad at</h2><p>${t.good ? `<b>Good ${t.works ? 'at' : 'against'}:</b> ${esc(t.good.replace(/^./, c => c.toLowerCase()))}. ` : ''}${t.weak ? `<b>Weak against:</b> ${esc(t.weak.replace(/^./, c => c.toLowerCase()))}.` : ''}</p>`;
  if (u.key === 'truck')
    h += '<p><a href="#/trucks">How a truck follows your army, rearms it and repairs vehicles</a></p>';
  if (arms.length)
    h += `<h2>Weapons</h2><p>Damage is what one hit takes off each kind of target. A dash means it can't fire at it.</p>${table(
      ['Weapon', 'In the battle', 'Range', 'Reload', 'Shots a minute', 'Shot flies at', ...Object.values(ARMOUR)],
      arms.map(w => [
        `<b>${w.name}</b>`,
        t && w.on !== false
          ? `<b class="now">${w.needs ? `Once you buy “${UPGRADES[w.needs].name}”` : 'Yes'}</b>`
          : '<b class="plan">Not yet</b>',
        w.range + ' m',
        w.reload + ' s',
        Math.round(600 / w.reload) / 10,
        w.velocity + ' m/s',
        ...Object.keys(ARMOUR).map(a => w.damage[a] || '–'),
      ]),
    )}`;
  if (arms.length || s.refill)
    h += `<h2>Ammunition and reloading</h2><p>${t ? now(arms.some(w => w.on)) : later} <a href="#/ammunition">How reloading works</a></p>${
      arms.length
        ? table(
            ['Weapon', 'Carries', 'Ready to fire', 'In one burst', 'Reload', 'Changing magazine'],
            arms.map(w => [
              `<b>${w.name}</b>`,
              (w.carried?.toLocaleString('en') ?? 'No limit') + (w.by ? `, by ${w.by} of the squad` : ''),
              w.ready?.toLocaleString('en') ?? '–',
              w.rounds || 1,
              w.reload + ' s',
              w.change ? w.change + ' s' : '–',
            ]),
          ) +
          (arms.some(w => w.how)
            ? `<h3>How it reloads</h3><ul>${arms
                .filter(w => w.how)
                .map(w => `<li><b>${w.name}:</b> ${esc(w.how)}${/[.]$/.test(w.how) ? '' : '.'}</li>`)
                .join('')}</ul>`
            : '')
        : ''
    }${s.refill ? `<p>${/^Unarmed/.test(s.refill) ? '' : '<b>Getting more:</b> '}${esc(s.refill)}.</p>` : ''}`;
  if (s.heals || u.id.endsWith('-hospital'))
    h += `<h2>Healing</h2><p>${now(true)} ${s.heals ? `It heals a soldier squad within ${s.heals.reach} m while both stand still.` : 'It heals soldier squads and replaces their lost men.'} <a href="#/healing">How healing works</a></p>`;
  if (s.zones) {
    const max = Math.max(...s.zones.map(z => z.times));
    h += `<h2>Weak zones</h2><p>${t ? now(true) : later} 1 is normal damage, 2 is double. <a href="#/combat">How a hit is worked out</a></p><div class="zones">${table(
      ['Where', 'Damage', 'Hit from', 'Why'],
      s.zones.map(({ where: n, times: m, why: y, from: f, chance: c }) => [
        `<b>${n}</b>`,
        `× ${m}<span class="bar" style="--c:${colour(m)};--w:${Math.max(4, (m / max) * 100)}%"></span>`,
        f.length
          ? (c ? `${Math.round(c * 100)}% of hits, ` : '') + f.map(x => FROM[x]).join(', ')
          : /pinned/.test(n)
            ? 'any side'
            : '<b class="plan">Planned</b>',
        y || '–',
      ]),
    )}${plan(s.zones)}</div>`;
  }
  const ups = [...(s.upgrades || [])];
  if (!u.house || ups.length)
    h += `<h2>Upgrades</h2>${
      ups.length
        ? table(
            ['Upgrade', 'What it does', 'Price', 'State'],
            ups.map(({ name: n, what: w, price: c, decided: d }) => [
              `<b>${n}</b>`,
              w,
              c ? money(c) : '–',
              sold(u, { name: n })
                ? '<b class="now">In the battle now</b>'
                : d
                  ? '<b class="d">Decided</b>'
                  : '<b class="p">Proposed</b>',
            ]),
          )
        : '<p>None planned.</p>'
    }`;
  if (t?.weapons.length) {
    const foe = SPECS[u.side === 'usa' ? 1 : 0],
      best = (a, b) =>
        a.weapons
          .map(w => ({ w, f: fight(w, b, a) }))
          .filter(x => x.f)
          .sort((x, y) => x.f.seconds - y.f.seconds)[0];
    h += `<h2>How its fights go</h2><p>One against one at close range, head on and standing still, on average. Each uses its best weapon.</p>${table(
      ['Against', 'It wins in', 'With', 'They win in'],
      Object.values(foe)
        .filter(x => x.move || x.sign === 'hq')
        .map(x => {
          const a = best(t, x),
            b = best(x, t);
          return [
            esc(x.name[u.side === 'usa' ? 1 : 0]),
            a
              ? `${a.f.dry ? `Not alone. It takes ${a.f.shots} hits, more than it carries` : a.f.shots === 1 ? 'The first hit' : `${secs(a.f.seconds)}, ${a.f.shots} hits`}`
              : "Can't hurt it",
            a ? a.w.name + (a.w.needs ? ', once bought' : '') : '–',
            b ? (b.f.dry ? 'Not alone' : b.f.shots === 1 ? 'The first hit' : secs(b.f.seconds)) : "Can't hurt it",
          ];
        }),
    )}`;
  }
  if (DATA.units[u.id])
    h += `<h2>Change its numbers</h2><p><a href="tune.html${IN ? '?in' : ''}#/unit/${u.id}">Open it in the tuning panel</a> to change any of these, try them in a battle, and save them for everyone. <a href="#/tuning">How that works</a></p>`;
  h += `<h2>Its rules in full</h2>${u.rules
    .map(
      q =>
        `${q.title && !/^Unit$|^Building$/.test(q.title) ? `<h3>${md(q.title)}</h3>` : ''}${q.parts
          .map(p =>
            p.rows
              ? table(
                  p.head.map(md),
                  p.rows.map(r => r.map((c, i) => (i ? cell(c) : `<b>${cell(c)}</b>`))),
                )
              : p.list
                ? `<ul>${p.list.map(x => `<li>${md(x)}</li>`).join('')}</ul>`
                : `<p>${md(p.text)}</p>`,
          )
          .join('')}`,
    )
    .join('')}`;
  const z = u.size,
    dims = [
      z.overall || z.hull ? `${z.overall || z.hull} m long` : '',
      z.span || z.width ? `${z.span || z.width} m wide` : '',
      z.height || z.roof ? `${z.height || z.roof} m high` : '',
    ]
      .filter(Boolean)
      .join(', ');
  h += `<h2>The model</h2>${dims ? `<p>${dims}.</p>` : ''}${
    u.versions
      ? `<p>The <a href="index.html#${u.id}">unit viewer</a> can also show it ${u.versions
          .map(v => v.toLowerCase())
          .join(', ')
          .replace(/, ([^,]*)$/, ' and $1')}. Not in the battle yet.</p>`
      : ''
  }${u.known.length ? `<p>What is simplified or missing:</p><ul>${u.known.map(k => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}${u.sources.length ? `<p>Sources: ${u.sources.map((x, i) => `<a href="${esc(x)}">${i + 1}</a>`).join(', ')}</p>` : ''}`;
  return h;
}
const COLS = [
  ['Unit', u => u.label, u => link(u)],
  ['Side', u => SIDE[u.side]],
  ['Hitpoints', u => u.health],
  ['Speed', u => u.speed || 0, u => (u.speed ? kmh(u.speed) : '–')],
  ['Longest range', u => Math.max(0, ...u.arms.map(w => w.range)), (u, v) => (v ? v + ' m' : '–')],
  ['Reload', u => u.arms[0]?.reload || 0, (u, v) => (v ? v + ' s' : '–')],
  [
    'Damage a second: tanks',
    u => Math.max(0, ...u.arms.map(w => (w.damage.heavy || 0) / w.reload)),
    (u, v) => (v ? v.toFixed(1) : '–'),
  ],
  [
    'Soldiers',
    u => Math.max(0, ...u.arms.map(w => (w.damage.foot || 0) / w.reload)),
    (u, v) => (v ? v.toFixed(1) : '–'),
  ],
  [
    'Helicopters',
    u => Math.max(0, ...u.arms.map(w => (w.damage.air || 0) / w.reload)),
    (u, v) => (v ? v.toFixed(1) : '–'),
  ],
  ['Cost', u => (u.cost || 0) + (u.oil || 0), (u, v) => (v ? price(u) : '–')],
  ['In the battle', u => (u.t ? 1 : 0), u => (u.t ? 'Yes' : 'Not yet')],
];
function compare() {
  let by = 2,
    down = true;
  const list = ALL.filter(u => !u.house);
  const draw = () => {
    const L = [...list].sort((a, b) => {
      const x = COLS[by][1](a) ?? 0,
        y = COLS[by][1](b) ?? 0,
        c = typeof x === 'string' ? x.localeCompare(y) : x - y;
      return (down ? -c : c) || a.label.localeCompare(b.label);
    });
    $('#cmp').innerHTML =
      `<table><thead><tr>${COLS.map(([n], i) => `<th aria-sort="${i === by ? (down ? 'descending' : 'ascending') : 'none'}"><button data-i="${i}">${n}</button></th>`).join('')}</tr></thead><tbody>${L.map(u => `<tr>${COLS.map(c => `<td>${c[2] ? c[2](u, c[1](u)) : esc(c[1](u) ?? '–')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  };
  $('#page').innerHTML =
    '<h1>Compare every unit</h1><p class="lead">Choose a heading to sort by it. Damage a second is for the weapon that does the most.</p><div class="wide" id="cmp"></div>';
  draw();
  $('#cmp').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = +b.dataset.i;
    down = i === by ? !down : i > 1;
    by = i;
    draw();
    $(`#cmp button[data-i="${i}"]`).focus();
  };
}

// ---------- search. One entry for each unit, each line of its rules, each article heading and each term
const plain = h =>
  h
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[(?:unit:)?([^\]]+)\]\]/g, (_, a) => by[a]?.label || a)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&')
    .replace(/[`*]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const ENTRIES = [
  ...ALL.map(u => ({
    title: u.label,
    kind: SIDE[u.side] + ', ' + GROUP(u).toLowerCase(),
    url: '#/unit/' + u.id,
    text: [u.t?.role, u.health && u.health + ' hitpoints', u.s.note, u.id]
      .filter(Boolean)
      .map(x => String(x).replace(/\.$/, ''))
      .join('. '),
    w: 3,
  })),
  {
    title: 'Compare every unit',
    kind: 'Table',
    url: '#/compare',
    text: 'stats table hitpoints speed range reload damage cost dps sort',
    w: 3,
  },
  { title: 'Index A to Z', kind: 'List', url: '#/index', text: '', w: 1 },
  { title: 'Glossary', kind: 'List', url: '#/glossary', text: 'terms words', w: 2 },
  ...PAGES.flatMap(p => [
    {
      title: p.title,
      kind: 'How the game works',
      url: '#/' + p.id,
      text: p.about + '. ' + plain(p.body),
      say: p.about,
      w: 2.6,
    },
  ]),
  ...GLOSSARY.map(([t, d]) => ({ title: t, kind: 'Glossary', url: '#/glossary/' + slug(t), text: d, w: 2.2 })),
  ...ALL.flatMap(u => [
    ...u.arms.map(w => ({
      title: `${u.label}: ${w.name}`,
      kind: 'Weapon',
      url: '#/unit/' + u.id,
      text: `reload ${w.reload} s, range ${w.range} m, velocity ${w.velocity} m/s${w.carried ? `, ammunition ${w.carried}` : ''}, damage ${Object.entries(
        w.damage,
      )
        .map(([a, n]) => `${ARMOUR[a].toLowerCase()} ${n}`)
        .join(', ')}`,
      w: 1.6,
    })),
    ...(u.s.zones || []).map(({ where: n, times: m, why: y = '' }) => ({
      title: `${u.label}: ${n.toLowerCase()}`,
      kind: 'Weak zone',
      url: '#/unit/' + u.id,
      text: `${m} times the damage. ${y} armour`,
      w: 1.2,
    })),
    ...(u.s.upgrades || []).map(({ name: n, what: d }) => ({
      title: `${u.label}: ${n}`,
      kind: 'Upgrade',
      url: '#/unit/' + u.id,
      text: d,
      w: 1.4,
    })),
    ...u.rules.flatMap(q =>
      q.parts.flatMap(p =>
        p.rows
          ? p.rows.map(r => ({
              title: `${u.label}: ${plain(r[0])}`,
              kind: 'Rule',
              url: '#/unit/' + u.id,
              text: plain(r.slice(1).join('. ')),
              w: 1,
            }))
          : [],
      ),
    ),
  ]),
].map(e => ({ ...e, a: e.title.toLowerCase(), b: (e.kind + ' ' + e.text).toLowerCase() }));
const SAME = {
  hp: 'hitpoints',
  health: 'hitpoints',
  ammo: 'ammunition',
  armor: 'armour',
  dps: 'damage a second',
  m1: 'm1a2',
  chopper: 'helicopter',
  heli: 'helicopter',
  jet: 'plane',
  rof: 'reload',
  weakpoint: 'weak zone',
  airport: 'airfield',
  gas: 'oil',
  color: 'colour',
};
export function search(q) {
  const words = q
    .toLowerCase()
    .replace(/[“”"',.?!]/g, ' ')
    .split(/\s+/)
    .filter(w => w && !/^(the|of|a|an|for|to|in|how|does|do|is|what|and|much|long|many)$/.test(w));
  if (!words.length) return [];
  return ENTRIES.map(e => {
    let s = 0;
    for (const w of words) {
      const alt = [w, SAME[w], w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : null].filter(Boolean);
      let k = 0;
      for (const x of alt) {
        const i = e.a.indexOf(x);
        if (i === 0) k = Math.max(k, 10);
        else if (i > 0) k = Math.max(k, /[\s(:-]/.test(e.a[i - 1]) ? 8 : 4);
        else if (e.b.includes(x)) k = Math.max(k, 2);
      }
      if (!k) return null;
      s += k;
    }
    return { e, s: s * e.w + (e.a === words.join(' ') ? 30 : 0) - e.a.length * 0.02 };
  })
    .filter(Boolean)
    .sort((a, b) => b.s - a.s)
    .map(x => x.e);
}
const near = (e, q) => {
  const w = q
      .toLowerCase()
      .split(/\s+/)
      .find(w => w.length > 2 && e.b.includes(w)),
    i = w ? Math.max(0, e.text.toLowerCase().indexOf(w)) : 0,
    from = Math.max(0, i - 40);
  const cut = (from ? '…' : '') + e.text.slice(from, from + 130) + (e.text.length > from + 130 ? '…' : '');
  return esc(cut);
};
const hit = (e, q) =>
  `<a href="${e.url}"><b>${esc(e.title)}</b><small>${esc(e.kind)}${e.say ? ': ' + esc(e.say) : e.text ? ': ' + near(e, q) : ''}</small></a>`;

// ---------- pages
const home =
  () => `<h1>Generals wiki</h1><p class="lead">Every unit and building, how the game works, and the numbers behind it. Search at the top, or start here.</p>
  <h2>Start here</h2><ul>${['winning', 'base', 'money', 'combat', 'ammunition', 'tuning']
    .map(i => PAGES.find(p => p.id === i))
    .map(p => `<li><a href="#/${p.id}">${p.title}</a>: ${p.about.toLowerCase()}</li>`)
    .join(
      '',
    )}<li><a href="#/compare">Compare every unit</a>: hitpoints, speed, range, reload and damage in one table</li></ul>
  ${GROUPS.map(
    g =>
      `<h2>${g}</h2><div class="cards">${ALL.filter(u => GROUP(u) === g)
        .sort((a, b) => (a.side < b.side ? 1 : a.side > b.side ? -1 : 0))
        .map(
          u =>
            `<a href="#/unit/${u.id}"><img src="${pic(u, 'thumb')}" alt="" loading="lazy" width="480" height="270"><b>${esc(u.name)}</b><small class="${u.side}">${SIDE[u.side]}</small></a>`,
        )
        .join('')}</div>`,
  ).join('')}`;
const glossary = () =>
  `<h1>Glossary</h1><p class="lead">The words this game uses, and what they mean here.</p><dl class="gl">${[...GLOSSARY]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(
      ([t, d, to]) =>
        `<dt id="t-${slug(t)}">${t}</dt><dd>${esc(d)}.${to ? ` ${wikiLinks(to === 'compare' ? '<a href="#/compare">Compare every unit</a>' : `[[${to}]]`)}` : ''}</dd>`,
    )
    .join('')}</dl>`;
const index = () => {
  const L = [
      ...ALL.map(u => [u.label, '#/unit/' + u.id]),
      ...PAGES.map(p => [p.title, '#/' + p.id]),
      ...GLOSSARY.map(([t]) => [t, '#/glossary/' + slug(t), 1]),
      ['Compare every unit', '#/compare'],
      ...ALL.flatMap(u => u.arms.map(w => [`${w.name}, ${u.label}`, '#/unit/' + u.id])),
    ].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true })),
    G = {};
  for (const x of L) {
    const c = /[a-z]/i.test(x[0][0]) ? x[0][0].toUpperCase() : '0–9';
    (G[c] ||= []).push(x);
  }
  return `<h1>Index A to Z</h1><p class="lead">Every page, unit, weapon and term.</p><p class="az">${Object.keys(G)
    .map(c => `<a href="#/index/${slug(c)}">${c}</a>`)
    .join('')}</p>${Object.entries(G)
    .map(
      ([c, l]) =>
        `<h2 id="i-${slug(c)}">${c}</h2><ul class="links">${l.map(([n, h, g]) => `<li><a href="${h}">${esc(n)}</a>${g ? ' <span class="p">term</span>' : ''}</li>`).join('')}</ul>`,
    )
    .join('')}`;
};
const article = p => `<h1>${p.title}</h1><p class="lead">${p.about}.</p>${wikiLinks(p.body)}`;
function route() {
  const [a = '', ...r] = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'),
    b = r.join('/'),
    P = $('#page'),
    p = PAGES.find(p => p.id === a);
  let title = '';
  $('#hits').hidden = true;
  $('#side').classList.remove('open');
  $('#menu').setAttribute('aria-expanded', 'false');
  if (a === 'unit' && by[b]) {
    title = by[b].label;
    P.innerHTML = unitPage(by[b]);
  } else if (p) {
    title = p.title;
    P.innerHTML = article(p);
    const f = P.querySelector('[data-fill=upgrades]');
    if (f) {
      const seen = new Set();
      f.innerHTML = table(
        ['Upgrade', 'For', 'What it does', 'Price', 'State'],
        ALL.flatMap(u =>
          (u.s.upgrades || []).filter(x => !sold(u, x)).map(x => [x.name, u, x.what, x.price, x.decided]),
        ).map(([n, u, w, c, d]) => [
          `<b>${n}</b>`,
          link(u),
          w,
          c ? money(c) : '–',
          d ? '<b class="d">Decided</b>' : '<b class="p">Proposed</b>',
        ]),
      );
    }
  } else if (a === 'compare') {
    title = 'Compare every unit';
    compare();
  } else if (a === 'glossary') {
    title = 'Glossary';
    P.innerHTML = glossary();
  } else if (a === 'index') {
    title = 'Index';
    P.innerHTML = index();
  } else if (a === 'search') {
    title = 'Search';
    const l = search(b);
    P.innerHTML = `<h1>${l.length ? `${l.length} found for “${esc(b)}”` : `Nothing found for “${esc(b)}”`}</h1>${l.length ? '' : '<p>Try fewer or simpler words, or look through the <a href="#/index">index</a>.</p>'}<div class="found">${l
      .slice(0, 80)
      .map(e => hit(e, b))
      .join('')}</div>`;
  } else if (!a) P.innerHTML = home();
  else {
    title = 'Not found';
    P.innerHTML =
      '<h1>There is no such page</h1><p>Look through the <a href="#/index">index</a>, or search at the top.</p>';
  }
  document.title = (title ? title + ' · ' : '') + 'Generals wiki';
  document
    .querySelectorAll('#side a')
    .forEach(x => x.toggleAttribute('aria-current', x.getAttribute('href') === (location.hash || '#/')));
  const to =
    a === 'glossary' && b
      ? document.getElementById('t-' + b)
      : a === 'index' && b
        ? document.getElementById('i-' + b)
        : null;
  if (to) {
    to.classList.add('hit');
    to.scrollIntoView();
  } else {
    document.documentElement.style.scrollBehavior = 'auto';
    scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = '';
  }
}
$('#side').innerHTML =
  `<h2>Wiki</h2><a href="#/">Front page</a><a href="#/compare">Compare every unit</a><a href="#/index">Index A to Z</a><a href="#/glossary">Glossary</a><h2>How it works</h2>${PAGES.map(p => `<a href="#/${p.id}">${p.title}</a>`).join('')}${GROUPS.slice(
    0,
    3,
  )
    .map(
      g =>
        `<h2>${g}</h2>${ALL.filter(u => GROUP(u) === g)
          .map(u => `<a href="#/unit/${u.id}">${esc(u.name)}</a>`)
          .join('')}`,
    )
    .join('')}<h2>Buildings</h2>${ALL.filter(u => u.house && u.side === 'usa')
    .map(u => `<a href="#/unit/${u.id}">${esc(u.name)}</a>`)
    .join('')}<h2>On the map</h2>${ALL.filter(u => u.side === 'neutral')
    .map(u => `<a href="#/unit/${u.id}">${esc(u.name)}</a>`)
    .join('')}`;
const q = $('#q'),
  hits = $('#hits');
let on = -1;
q.oninput = () => {
  on = -1;
  const l = search(q.value);
  hits.hidden = !q.value.trim();
  hits.innerHTML = l.length
    ? l
        .slice(0, 9)
        .map(e => hit(e, q.value))
        .join('') +
      (l.length > 9 ? `<a href="#/search/${encodeURIComponent(q.value)}"><b>All ${l.length} results</b></a>` : '')
    : '<p>Nothing found. Try fewer words.</p>';
};
q.onfocus = () => {
  if (q.value.trim()) q.oninput();
};
q.onkeydown = e => {
  const l = [...hits.querySelectorAll('a')];
  if (e.key === 'Escape') hits.hidden = true;
  if (!/^Arrow(Up|Down)$/.test(e.key) || !l.length) return;
  e.preventDefault();
  l[on]?.classList.remove('on');
  on = (on + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length;
  l[on].classList.add('on');
  l[on].scrollIntoView({ block: 'nearest' });
};
$('#find').onsubmit = e => {
  e.preventDefault();
  const a = hits.querySelectorAll('a')[on];
  if (q.value.trim()) location.hash = a ? a.getAttribute('href') : '#/search/' + encodeURIComponent(q.value.trim());
  hits.hidden = true;
  q.blur();
};
hits.onclick = () => {
  hits.hidden = true;
  q.blur();
};
addEventListener('pointerdown', e => {
  if (!e.target.closest('#find')) hits.hidden = true;
});
$('#menu').onclick = () => {
  const o = $('#side').classList.toggle('open');
  $('#menu').setAttribute('aria-expanded', o);
  if (o) scrollTo(0, 0);
};
addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement === document.body) {
    e.preventDefault();
    q.focus();
  }
});
addEventListener('hashchange', () => {
  route();
  $('#page').focus({ preventScroll: true });
});
route();
// inside the game it is a panel with its own close button. Test numbers of this browser are pointed out, because
// everyone else sees other ones
if (IN) {
  document.body.classList.add('in');
  $('.logo').textContent = 'Wiki';
  $('.logo').href = '#/';
  addEventListener(
    'click',
    e => {
      const a = e.target.closest('a[href]');
      if (a && /index\.html|^https?:/.test(a.getAttribute('href'))) a.target = '_blank';
    },
    true,
  );
}
{
  const d = draft(),
    n = Object.keys(d.changes).length;
  if (d.on && n) {
    const p = document.createElement('p');
    p.id = 'test';
    p.innerHTML = `Showing your ${n} test ${n === 1 ? 'number' : 'numbers'}. <a href="tune.html${IN ? '?in' : ''}#/changes">See them</a>`;
    document.querySelector('header').after(p);
  }
}
