// The tuning panel. It changes the numbers in core/game/data.js for this browser only, tests them, and hands them over
// so they can be saved for everyone.
// ?in: shown inside the game, over a battle. The battle hears of every change at once, because both share the same storage
import { TYPES, SPECS, original, retune } from '../core/game/rules.js';
import {
  ARMOUR,
  FIELDS,
  HEALS,
  WEAPON,
  DAMAGE,
  TIMES,
  CHANCE,
  PRICE,
  GAME,
  LEVEL,
  KEYS,
  PLACE,
  wrong,
  put,
  read,
  draft,
  get,
} from '../core/game/numbers.js';
import { duels } from '../core/game/duel.js';
const $ = s => document.querySelector(s),
  esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'),
  IN = new URLSearchParams(location.search).has('in'),
  P = $('#page');
const REPO = 'https://github.com/Fishy-Games/Generals/',
  HERE = location.origin + location.pathname,
  WAS = original(),
  INFO = await fetch('wiki/units.json').then(r => r.json());
const SIDE = { usa: 'USA', russia: 'Russia' },
  ids = Object.keys(WAS.units),
  side = id => INFO[id].side,
  house = id => INFO[id].kind === 'building',
  name = id => INFO[id].name + (house(id) ? ` (${SIDE[side(id)]})` : '');
const ACT = {
  up: 'Camera forward',
  down: 'Camera back',
  left: 'Left',
  right: 'Right',
  turnLeft: 'Turn left',
  turnRight: 'Turn right',
  shape: 'Change the formation',
  stance: 'Change the stance',
  nightVision: 'Night vision, in a night battle',
  thermal: 'Thermal sight, in a night battle',
  lights: 'Lights off or on, at night',
  engine: 'Engine off or on, at night',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  army: 'Select the army',
  build: 'Build',
  turn: 'Turn a building',
  attack: 'Attack move',
  hold: 'Hold',
  stop: 'Stop',
  rearm: 'Get ammunition',
  patrol: 'Patrol',
  circle: 'Circle an area',
  guard: 'Guard',
  load: 'Get into a carrier',
  unload: 'Let soldiers out',
  retreat: 'Retreat a pinned squad',
  home: 'Call a plane home',
  wiki: 'Wiki',
  tuning: 'Tuning panel',
  forward: 'Forward',
  back: 'Back',
  fire: 'Fire',
  aim: 'Aim or zoom',
  jump: 'Jump',
  crouch: 'Crouch',
  prone: 'Prone',
  reload: 'Reload',
  weapon1: 'Weapon 1',
  weapon2: 'Weapon 2',
  weapon3: 'Weapon 3',
  weapon4: 'Weapon 4',
  use: 'Special action',
  steady: 'Steady the aim',
  unload: 'Let soldiers out',
  climb: 'Climb',
  descend: 'Descend or land',
  hook: 'Pick up or drop a load',
  mark: 'Mark an enemy',
};
const KEYNAME = {
    ' ': 'Space',
    MouseLeft: 'Left click',
    MouseRight: 'Right click',
    MouseMiddle: 'Middle click',
    ArrowUp: 'Up',
    ArrowDown: 'Down',
    ArrowLeft: 'Left arrow',
    ArrowRight: 'Right arrow',
    Control: 'Ctrl',
    '': 'No key',
  },
  shown = k => KEYNAME[k] ?? (k.length === 1 ? k.toUpperCase() : k);
const BOARD = [
    ['Escape', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'],
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '+'],
    ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'],
    ['Shift', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
    ['Control', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'ArrowUp', 'Backspace'],
    ['MouseLeft', 'MouseMiddle', 'MouseRight', 'Alt', ' ', 'ArrowLeft', 'ArrowDown', 'ArrowRight'],
  ],
  TAKEN = {
    battle: [
      'Escape',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'MouseLeft',
      'MouseRight',
      'MouseMiddle',
    ],
  };

// ---------- the changes, and going back
let now = draft().changes,
  past = [],
  next = [],
  pick = '',
  told = 0;
for (const p in now) if (wrong(WAS, p, now[p]) || read(WAS, p) === now[p]) delete now[p];
const on = () => draft().on,
  both = () => {
    try {
      return localStorage.getItem(PLACE + '-both') === '1';
    } catch {
      return false;
    }
  };
const keep = (o = on()) => {
  try {
    localStorage.setItem(PLACE, JSON.stringify({ on: o, changes: now }));
  } catch {
    tell('This browser does not let the page save. Your changes last until you close it');
  }
  retune(now);
};
const value = p => (p in now ? now[p] : read(WAS, p)),
  tell = s => {
    const t = $('#told');
    t.textContent = s;
    t.className = 'on';
    clearTimeout(told);
    told = setTimeout(() => (t.className = ''), 3200);
  };
const twin = p => {
  const [id, ...r] = p.split('/'),
    o = INFO[id]?.twin;
  if (!o) return null;
  const q = [o, ...r];
  if (r[0] === 'weapons' && WAS.units[id].weapons[r[1]]?.kind !== WAS.units[o].weapons?.[r[1]]?.kind) return null;
  if (r[0] === 'zones' && WAS.units[id].zones[r[1]]?.where !== WAS.units[o].zones?.[r[1]]?.where) return null;
  if (r[0] === 'upgrades' && WAS.units[id].upgrades[r[1]]?.name !== WAS.units[o].upgrades?.[r[1]]?.name) return null;
  return get(WAS.units, q.join('/')) === undefined ? null : q.join('/');
};
function set(edits, quiet) {
  const before = { ...now };
  let bad = '';
  for (const [p, v] of Object.entries(edits)) {
    const w = v === undefined ? '' : wrong(WAS, p, v);
    if (w) {
      bad = w;
      continue;
    }
    const base = p.startsWith('keys/units/') ? read(WAS, p) : read(WAS, p);
    if (
      v === undefined ||
      (v === base && !p.startsWith('keys/units/')) ||
      (p.startsWith('keys/units/') && v === value(p.replace(/units\/[^/]+/, WAS.units[p.split('/')[2]].keys)))
    )
      delete now[p];
    else now[p] = v;
  }
  if (JSON.stringify(before) !== JSON.stringify(now)) {
    past.push(before);
    next = [];
    if (past.length > 200) past.shift();
    keep();
  }
  if (!quiet) tools();
  return bad;
}
const jump = (from, to) => {
  if (!from.length) return;
  to.push({ ...now });
  now = from.pop();
  keep();
  route(true);
};
$('#undo').onclick = () => jump(past, next);
$('#redo').onclick = () => jump(next, past);
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|SELECT/.test(document.activeElement.tagName)) {
    e.preventDefault();
    e.shiftKey ? jump(next, past) : jump(past, next);
  }
});
function tools() {
  $('#undo').disabled = !past.length;
  $('#redo').disabled = !next.length;
  const n = Object.keys(now).length;
  $('#tabs a:last-child').textContent = n ? `Changes (${n})` : 'Changes';
}

// ---------- one number
const say = (v, u) =>
  v === true
    ? 'on'
    : v === false
      ? 'off'
      : typeof v === 'string'
        ? ARMOUR[v] || v
        : u === '$'
          ? '$' + v.toLocaleString('en')
          : u === '×'
            ? '× ' + v
            : v.toLocaleString('en') + (u ? ' ' + u : '');
const extra = (p, v) =>
  /\/speed$/.test(p)
    ? `${Math.round(v * 3.6)} km/h. `
    : /\/reload$/.test(p) && v
      ? `${Math.round(600 / v) / 10} shots a minute. `
      : /\/turn(et)?$/.test(p)
        ? `${Math.round(v * 57.3)} degrees a second. `
        : '';
function field(p, l, label = l[0]) {
  const v = value(p),
    was = read(WAS, p),
    diff = p in now,
    o = /^[a-z0-9-]+\//.test(p) && !/^(game|keys)\//.test(p) ? twin(p) : null,
    id = p.replace(/\W/g, '_');
  const box =
    typeof l[2] === 'object'
      ? `<select id="${id}" data-p="${p}">${Object.entries(l[2])
          .map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`)
          .join('')}</select>`
      : `<button type="button" data-step="-1" aria-label="Less ${esc(label.toLowerCase())}">−</button><input id="${id}" data-p="${p}" type="number" inputmode="decimal" min="${l[2]}" max="${l[3]}" step="any" data-by="${l[4]}" value="${v}"><button type="button" data-step="1" aria-label="More ${esc(label.toLowerCase())}">+</button>`;
  return `<div class="f${diff ? ' changed' : ''}" data-f="${p}"><span><label for="${id}">${esc(label)}</label>${l[1] && l[1] !== '$' && l[1] !== '×' ? ` <i>${l[1]}</i>` : l[1] ? ` <i>${l[1]}</i>` : ''}</span><div>${box}</div><small>${diff ? `Was ${esc(say(was, l[1]))}. <button type="button" class="back" data-back="${p}">Put back</button> ` : ''}${extra(p, v)}${l[5] ? esc(l[5]) + '. ' : ''}${o ? `${esc(INFO[INFO[p.split('/')[0]].twin].name)}: ${esc(say(value(o), l[1]))}` : ''}</small></div>`;
}
const refresh = () => {
  for (const f of P.querySelectorAll('[data-f]')) {
    const p = f.dataset.f,
      l = limit(p),
      a = document.activeElement;
    if (f.contains(a) && a.tagName === 'INPUT') {
      f.classList.toggle('changed', p in now);
      const n = document.createElement('div');
      n.innerHTML = field(p, l, f.querySelector('label').textContent);
      f.querySelector('small').innerHTML = n.querySelector('small').innerHTML;
      continue;
    }
    const n = document.createElement('div');
    n.innerHTML = field(p, l, f.querySelector('label').textContent);
    const back = f.contains(a) && a.dataset.step;
    f.replaceWith(n.firstChild);
    if (back) P.querySelector(`[data-f="${p}"] [data-step="${back}"]`)?.focus();
  }
  for (const g of P.querySelectorAll('[data-sum]')) g.textContent = summary(g.dataset.sum);
  tools();
};
const limit = p => {
  const r = p.split('/');
  return r[0] === 'game'
    ? GAME[r.slice(1).join('/')] || LEVEL[r[3]]
    : r.length === 2
      ? FIELDS[r[1]]
      : r[1] === 'weapons'
        ? r[3] === 'damage'
          ? DAMAGE
          : WEAPON[r[3]]
        : r[1] === 'zones'
          ? r[3] === 'chance'
            ? CHANCE
            : TIMES
          : PRICE;
};
const edit = (p, v) => {
  const e = { [p]: v },
    o = both() && twin(p);
  if (o) e[o] = v;
  return set(e, true);
};
P.addEventListener('input', e => {
  const i = e.target;
  if (!i.dataset.p) return;
  const v = i.tagName === 'SELECT' ? i.value : i.value.trim() === '' ? NaN : +i.value,
    bad = edit(i.dataset.p, v),
    f = i.closest('.f'),
    l = limit(i.dataset.p);
  refresh();
  if (bad && i.tagName === 'INPUT') {
    const s = P.querySelector(`[data-f="${i.dataset.p}"] small`);
    if (s) s.innerHTML = `<b class="bad">Between ${l[2]} and ${l[3]}</b>`;
  }
});
P.addEventListener('focusout', e => {
  if (e.target.dataset?.p && e.target.tagName === 'INPUT') setTimeout(refresh);
});
P.addEventListener('change', e => {
  if (e.target.dataset?.on) {
    edit(e.target.dataset.on, e.target.checked);
    refresh();
  }
  if (e.target.id === 'both') {
    try {
      localStorage.setItem(PLACE + '-both', e.target.checked ? '1' : '0');
    } catch {}
  }
});
P.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.back) {
    const p = b.dataset.back,
      o = both() && twin(p);
    set({ [p]: undefined, ...(o ? { [o]: undefined } : {}) }, true);
    refresh();
  }
  if (b.dataset.step) {
    const i = b.parentNode.querySelector('input'),
      l = limit(i.dataset.p),
      by = +i.dataset.by * (e.shiftKey ? 10 : 1),
      v = Math.min(l[3], Math.max(l[2], Math.round((value(i.dataset.p) + by * b.dataset.step) * 1000) / 1000));
    edit(i.dataset.p, v);
    refresh();
  }
});

// ---------- a unit
const unit = id => {
  const u = structuredClone(WAS.units[id]);
  for (const p in now) if (p.startsWith(id + '/')) put({ units: { [id]: u }, game: {}, keys: {} }, p, now[p]);
  return u;
};
const summary = p => {
  const w = ['name', 'kind'].reduce((o, k) => ({ ...o, [k]: get(WAS.units, `${p}/${k}`) }), {}),
    r = value(p + '/reload'),
    d = Object.keys(ARMOUR)
      .map(a => [a, value(`${p}/damage/${a}`) / r])
      .filter(x => x[1] > 0)
      .sort((a, b) => b[1] - a[1]);
  return d.length
    ? 'Damage a second: ' + d.map(([a, n]) => `${ARMOUR[a].toLowerCase()} ${n.toFixed(n < 10 ? 1 : 0)}`).join(', ')
    : w.kind === 'flare'
      ? 'Fools a missile, does no damage'
      : 'Does no damage';
};
const WHAT = {
  shell: 'shell',
  bullet: 'bullet',
  burst: 'round',
  missile: 'missile',
  rocket: 'rocket',
  bomb: 'bomb',
  charge: 'charge',
  flare: 'flare',
};
// supplies and oil together, to compare two units fairly
const worth = u => u.cost + (u.oil || 0);
function unitPage(id) {
  const u = WAS.units[id],
    o = INFO[id].twin,
    basic = [
      'health',
      'hangar',
      'hall',
      'armour',
      'men',
      'sight',
      'radar',
      'spot',
      'shown',
      'seats',
      'enter',
      'leave',
      'radarDelay',
      'cover',
      'further',
      'mend',
      'closest',
      'lock',
      'load',
      'planeDamage',
      'damagedRange',
    ],
    going = ['speed', 'accel', 'turn', 'turret', 'fuel', 'height'],
    pay = ['cost', 'oil', 'time', 'power'],
    some = l =>
      `<div class="grid">${l
        .filter(k => u[k] !== undefined)
        .map(k => field(`${id}/${k}`, FIELDS[k]))
        .join('')}</div>`;
  const foes = ids.filter(i => i !== id && (WAS.units[i].armour !== 'house' || WAS.units[i].battle)),
    group = s =>
      `<optgroup label="${SIDE[s]}">${foes
        .filter(i => side(i) === s)
        .map(i => `<option value="${i}"${i === o ? ' selected' : ''}>${esc(name(i))}</option>`)
        .join('')}</optgroup>`;
  P.innerHTML = `<div class="head"><img src="assets/${side(id)}/${id}/thumb.jpg" alt="" width="480" height="270"><div><h1>${esc(name(id))}</h1><span class="tag ${side(id)}">${SIDE[side(id)]}</span>${u.battle ? '<b class="now">In the battle now</b>' : '<b class="plan">Not in the battle yet</b>'}</div></div>
  <div class="act">${o ? `<label class="sw"><input type="checkbox" id="both"${both() ? ' checked' : ''}>Change the ${esc(INFO[o].name)}${house(o) ? ` of ${SIDE[side(o)]}` : ''} too</label>` : ''}<button id="clear">Put this unit back</button><a class="btn" href="wiki.html${IN ? '?in' : ''}#/unit/${id}">Wiki page</a></div>${IN && u.battle ? `<div class="act test"></div>` : ''}
  <h2>Toughness and sight</h2>${some(basic)}${going.some(k => u[k] !== undefined) && u.speed ? `<h2>Movement</h2>${some(going)}` : ''}<h2>Price</h2>${some(pay)}${
    u.heals
      ? `<h2>Healing</h2><div class="grid">${Object.keys(HEALS)
          .map(k => field(`${id}/heals/${k}`, HEALS[k]))
          .join('')}</div>`
      : ''
  }
  ${
    u.weapons?.length
      ? `<h2>Weapons</h2>${u.weapons
          .map((w, i) => {
            const p = `${id}/weapons/${i}`;
            return `<section class="gun"><h3>${esc(w.name)}</h3><p class="sum" data-sum="${p}">${summary(p)}</p>${w.on !== undefined ? `<label class="sw"><input type="checkbox" data-on="${p}/on"${value(p + '/on') ? ' checked' : ''}>Used in the battle</label>` : ''}${w.top !== undefined ? `<label class="sw"><input type="checkbox" data-on="${p}/top"${value(p + '/top') ? ' checked' : ''}>Comes down on the roof</label>` : ''}
    <div class="grid">${['range', 'reload', 'velocity'].map(k => field(`${p}/${k}`, WEAPON[k])).join('')}</div><h4>Damage from one ${WHAT[w.kind]}, for each kind of target</h4><div class="grid dmg">${Object.entries(
      ARMOUR,
    )
      .map(([a, n]) => field(`${p}/damage/${a}`, [...DAMAGE.slice(0, 5), ''], n))
      .join('')}</div>
    <h4>Ammunition</h4><div class="grid">${
      ['by', 'pause', 'carried', 'ready', 'rounds', 'change']
        .filter(k => w[k] !== undefined)
        .map(k => field(`${p}/${k}`, WEAPON[k]))
        .join('') || '<p>No limit</p>'
    }</div></section>`;
          })
          .join('')}`
      : ''
  }
  ${u.weapons?.length ? `<div class="fight"><h2>Test a fight</h2><p>Runs 60 fights with the battle's own rules on an open field, starting 500 m apart.${u.weapons.some(w => w.needs) ? ' Weapons that have to be bought count as bought.' : ''}</p><div class="row"><label>${esc(INFO[id].name)}<input id="na" type="number" min="1" max="20" value="1"></label><label>Against<select id="foe">${group(side(id) === 'usa' ? 'russia' : 'usa')}${group(side(id))}</select></label><label>How many<input id="nb" type="number" min="1" max="20" value="1"></label><button class="main" id="go">Test</button><button id="every">Against everyone, for equal money</button></div><div id="out" class="res" aria-live="polite"></div></div>` : ''}
  ${
    u.zones
      ? `<h2>Weak zones</h2><p>How many times the normal damage each part takes. A small part also has a chance to be hit. The big ones get the rest.</p><div class="grid">${u.zones
          .filter(z => z.from.length)
          .map(z => {
            const i = u.zones.indexOf(z);
            return (
              field(`${id}/zones/${i}/times`, [...TIMES.slice(0, 5), z.why || ''], z.where) +
              (z.chance === undefined ? '' : field(`${id}/zones/${i}/chance`, CHANCE, z.where + ', chance'))
            );
          })
          .join('')}</div>`
      : ''
  }
  ${u.upgrades?.length ? `<h2>Upgrades</h2><div class="grid">${u.upgrades.map((x, i) => (x.price === null ? '' : field(`${id}/upgrades/${i}/price`, [...PRICE.slice(0, 5), x.what], x.name))).join('')}</div>` : ''}
  ${u.keys ? `<h2>Its keys</h2><p><a href="#/keys/${id}">Give the ${esc(INFO[id].name)} its own keys</a></p>` : ''}`;
  $('#clear').onclick = () => {
    const e = {};
    for (const p in now) if (p.startsWith(id + '/') || p.startsWith(`keys/units/${id}/`)) e[p] = undefined;
    if (!Object.keys(e).length) return tell('Nothing was changed on this unit');
    set(e);
    route(true);
    tell('Back to the saved numbers. Undo brings yours back');
  };
  if ($('#go')) {
    const out = $('#out'),
      num = i => Math.max(1, Math.min(20, Math.round(+$(i).value) || 1)),
      wait = () => new Promise(r => setTimeout(r, 20)),
      pct = x => Math.round(x * 100) + '%';
    $('#go').onclick = async () => {
      const f = $('#foe').value,
        a = num('#na'),
        b = num('#nb');
      out.textContent = 'Fighting';
      $('#go').disabled = true;
      await wait();
      const mine = duels({ id, unit: unit(id), count: a }, { id: f, unit: unit(f), count: b }, 60),
        old = Object.keys(now).some(p => p.startsWith(id + '/') || p.startsWith(f + '/'))
          ? duels({ id, unit: WAS.units[id], count: a }, { id: f, unit: WAS.units[f], count: b }, 60)
          : null;
      $('#go').disabled = false;
      const bar = (r, t) =>
        `<p>${t}: wins <b>${pct(r.wins)}</b>, loses ${pct(r.losses)}${r.wins + r.losses < 0.995 ? `, undecided after 4 minutes ${pct(1 - r.wins - r.losses)}` : ''}. ${Math.round(r.time)} seconds on average. ${pct(r.left[0])} of its hitpoints left, ${pct(r.left[1])} of theirs.</p><div class="meter" role="img" aria-label="Wins ${pct(r.wins)}"><b style="width:${r.wins * 100}%"></b><i style="width:${r.losses * 100}%"></i></div>`;
      out.innerHTML = bar(mine, old ? 'With your numbers' : 'Now') + (old ? bar(old, 'Before') : '');
    };
    $('#every').onclick = async () => {
      const me = unit(id),
        list = ids.filter(
          i =>
            side(i) !== side(id) && WAS.units[i].armour !== 'house' && WAS.units[i].weapons?.some(w => w.on !== false),
        ),
        rows = [];
      for (const f of list) {
        out.textContent = `Fighting ${rows.length + 1} of ${list.length}`;
        await wait();
        const foe = unit(f),
          pot = Math.max(worth(me), worth(foe)) * 2,
          a = Math.max(1, Math.min(12, Math.round(pot / worth(me)))),
          b = Math.max(1, Math.min(12, Math.round(pot / worth(foe)))),
          r = duels({ id, unit: me, count: a }, { id: f, unit: foe, count: b }, 8);
        rows.push([f, a, b, r]);
      }
      if (!$('#out')) return;
      rows.sort((x, y) => y[3].wins - x[3].wins || y[3].left[0] - x[3].left[0]);
      out.innerHTML = `<div class="wide"><table><thead><tr><th>Against</th><th>Fight</th><th>Wins</th><th>Left</th><th>Seconds</th></tr></thead><tbody>${rows.map(([f, a, b, r]) => `<tr><td><a href="#/unit/${f}">${esc(name(f))}</a></td><td>${a} against ${b}</td><td><b>${pct(r.wins)}</b><div class="meter" style="width:120px;height:8px;margin:4px 0 0"><b style="width:${r.wins * 100}%"></b><i style="width:${r.losses * 100}%"></i></div></td><td>${pct(r.left[0])}</td><td>${Math.round(r.time)}</td></tr>`).join('')}</tbody></table></div><p>Eight fights each. Both sides get about the same money's worth.</p>`;
    };
  }
  if (IN && u.battle) live(P.querySelector('.test'), id);
}

// ---------- inside a battle: help with testing
function live(box, id) {
  const G = parent.game?.test;
  if (!G?.on()) return;
  const T = id && Object.entries(TYPES).find(([, t]) => t.ids.includes(id)),
    b = (t, f) => {
      const x = document.createElement('button');
      x.textContent = t;
      x.onclick = () => {
        const r = f();
        tell(r || 'Done');
      };
      box.append(x);
    };
  if (T && !T[1].house && !T[1].spy) {
    b('Put 5 on my side', () => G.add(T[0], 0, 5));
    b('Put 5 on the enemy side', () => G.add(T[0], 1, 5));
  }
  if (!id) {
    b('Give me $10,000 and 5,000 oil', () => G.money(0, 10000, 5000));
    b('Give the enemy the same', () => G.money(1, 10000, 5000));
    for (const n of [1, 2, 4, 8]) b(`Speed × ${n}`, () => G.speed(n));
    b('Pause the enemy player', () => G.sleep());
  }
}

// ---------- the rest of the game
function gamePage() {
  const part = (t, l, note = '') =>
      `<h2>${t}</h2>${note}<div class="grid">${l.map(k => field('game/' + k, GAME[k])).join('')}</div>`,
    K = Object.keys(GAME);
  P.innerHTML = `<h1>The game</h1><p class="lead">Money, hitting, roads and the computer player.</p>${IN ? '<h2>This battle</h2><div class="act test" style="border:0;margin-top:0"></div>' : ''}${part(
    'Money',
    K.filter(k => k.startsWith('money')),
  )}${part(
    'Quick battle',
    K.filter(k => k.startsWith('quick')),
  )}${part(
    'Upgrades',
    K.filter(k => k.startsWith('upgrades')),
  )}${part(
    'Veterans',
    K.filter(k => k.startsWith('veterans')),
  )}${part(
    'Crews that get out',
    K.filter(k => k.startsWith('crew')),
  )}${part('Hitting, roads and sight', ['hit/still', 'hit/moving', 'road', 'reveal'])}${part('Rearming', ['rearm/helicopter', 'rearm/vehicle', 'rearm/infantry'])}${part('Planes', ['rearm/plane'])}${part(
    'Field hospital',
    K.filter(k => k.startsWith('hospital')),
  )}${part('Pinning', ['pin/after', 'pin/free', 'pin/near', 'pin/setup'])}
  ${Object.entries(WAS.game.levels)
    .map(
      ([k, l]) =>
        `<h2>Computer player, ${l.name}</h2><div class="grid">${Object.keys(LEVEL)
          .map(f => field(`game/levels/${k}/${f}`, LEVEL[f]))
          .join('')}</div>`,
    )
    .join('')}`;
  if (IN) live(P.querySelector('.test'));
}

// ---------- keys. who: a kind of unit, or one unit
function keysPage(who = 'battle') {
  const one = WAS.units[who] && WAS.units[who].keys ? who : '',
    kind = one ? WAS.units[one].keys : KEYS[who] ? who : 'battle',
    path = a => (one ? `keys/units/${one}/${a}` : `keys/${kind}/${a}`),
    own = a => (one && path(a) in now) || (one && WAS.keys.units[one]?.[a] !== undefined),
    val = a => (one ? (own(a) ? value(path(a)) : value(`keys/${kind}/${a}`)) : value(path(a)));
  const acts = Object.keys(WAS.keys[kind]),
    guns = one ? WAS.units[one].weapons : [],
    label = a => (/^weapon/.test(a) && one ? (guns[a[6] - 1] ? guns[a[6] - 1].name : '') : ACT[a]),
    rows = acts.filter(a => label(a)),
    by = {};
  for (const a of rows) (by[val(a)] ||= []).push(a);
  const taken = TAKEN[kind] || ['Escape'];
  const all = ['', ...new Set(BOARD.flat())].filter(k => !taken.includes(k));
  P.innerHTML = `<h1>Keys</h1><p class="lead">${one ? `The ${esc(INFO[one].name)} follows ${KEYS[kind].toLowerCase()}, except where you give it a key of its own.` : kind === 'battle' ? 'These work in the battle today.' : 'For first person. These keys will work once you can take control of a unit in the battle.'}</p>
  <div class="act"><label class="off" for="kw">Keys for</label><select id="kw"><optgroup label="Everyone">${Object.entries(
    KEYS,
  )
    .map(([k, n]) => `<option value="${k}"${!one && k === kind ? ' selected' : ''}>${n}</option>`)
    .join('')}</optgroup>${Object.keys(SIDE)
    .map(
      s =>
        `<optgroup label="${SIDE[s]}">${ids
          .filter(i => side(i) === s && WAS.units[i].keys)
          .map(i => `<option value="${i}"${i === one ? ' selected' : ''}>${esc(name(i))}</option>`)
          .join('')}</optgroup>`,
    )
    .join('')}</select><button id="kclear">Put these back</button></div>
  <p id="khow">${pick ? `Press the new key for <b>${esc(label(pick))}</b>, or choose it on the picture. Escape cancels.` : 'Choose an action in the list, or a key on the picture.'}</p>
  <div class="kb">${BOARD.map(
    r =>
      `<div>${r
        .map(k => {
          const u = by[k] || [],
            t = taken.includes(k);
          return `<button data-k="${esc(k)}" class="${u.length > 1 ? 'two' : u.length ? 'used' : ''} ${k === ' ' ? 'w6' : /Shift|Control|Enter|Backspace|Mouse/.test(k) ? 'w2' : ''}"${t ? ' disabled' : ''} aria-label="${esc(shown(k))}${u.length ? ', ' + u.map(label).join(' and ') : ''}"><span>${esc(shown(k))}</span><small>${t ? (kind === 'battle' && /^\d$/.test(k) ? 'Group' : 'Fixed') : esc(u.map(label).join(', '))}</small></button>`;
        })
        .join('')}</div>`,
  ).join('')}</div>
  <div class="wide keys"><table><thead><tr><th>Action</th><th>Key</th><th></th></tr></thead><tbody>${rows
    .map(
      a =>
        `<tr class="${path(a) in now ? 'changed' : ''}${pick === a ? ' on' : ''}"><td><b>${esc(label(a))}</b>${
          by[val(a)].length > 1 && val(a)
            ? `<br><span style="color:var(--bad)">Same key as ${esc(
                by[val(a)]
                  .filter(x => x !== a)
                  .map(label)
                  .join(', ')
                  .toLowerCase(),
              )}</span>`
            : ''
        }</td><td><select data-a="${a}" aria-label="Key for ${esc(label(a))}">${(all.includes(val(a)) ? all : [val(a), ...all]).map(k => `<option value="${esc(k)}"${k === val(a) ? ' selected' : ''}>${esc(shown(k))}</option>`).join('')}</select></td><td><button data-press="${a}">Press a key</button></td></tr>`,
    )
    .join('')}</tbody></table></div>`;
  const change = (a, k) => {
    pick = '';
    const e = { [path(a)]: k };
    const bad = set(e);
    route(true);
    if (bad) tell(bad);
  };
  $('#kw').onchange = e => {
    pick = '';
    location.hash = '#/keys/' + e.target.value;
  };
  $('#kclear').onclick = () => {
    const e = {};
    for (const p in now) if (p.startsWith(one ? `keys/units/${one}/` : `keys/${kind}/`)) e[p] = undefined;
    pick = '';
    set(e);
    route(true);
  };
  for (const s of P.querySelectorAll('[data-a]')) s.onchange = () => change(s.dataset.a, s.value);
  for (const b of P.querySelectorAll('[data-press]'))
    b.onclick = () => {
      pick = pick === b.dataset.press ? '' : b.dataset.press;
      route(true);
      $('#khow').scrollIntoView({ block: 'center' });
    };
  for (const b of P.querySelectorAll('[data-k]'))
    b.onclick = () => {
      if (pick) return change(pick, b.dataset.k);
      const a = by[b.dataset.k]?.[0];
      if (a) {
        pick = a;
        route(true);
      } else tell('Nothing uses this key. Choose an action first');
    };
  keysPage.press = k => {
    if (!pick) return false;
    if (k === 'Escape') {
      pick = '';
      route(true);
      return true;
    }
    if (k === '=') k = '+';
    if (!all.includes(k)) {
      tell(`${shown(k)} can't be used here`);
      return true;
    }
    change(pick, k);
    return true;
  };
}
addEventListener(
  'keydown',
  e => {
    if (pick && /^#\/keys/.test(location.hash) && !e.ctrlKey && !e.metaKey) {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (keysPage.press?.(k)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
  },
  true,
);

// ---------- what was changed, and handing it over
const where = p => {
  const r = p.split('/');
  if (r[0] === 'game')
    return [r[1] === 'levels' ? `Computer player, ${WAS.game.levels[r[2]].name}` : 'Game', limit(p)[0], limit(p)[1]];
  if (r[0] === 'keys')
    return r[1] === 'units'
      ? [INFO[r[2]].name + ', keys', ACT[r[3]], 'key']
      : [KEYS[r[1]] + ', keys', ACT[r[2]], 'key'];
  const u = WAS.units[r[0]];
  return [
    name(r[0]),
    r[1] === 'weapons'
      ? `${u.weapons[r[2]].name}: ${r[3] === 'on' ? 'used in the battle' : r[3] === 'top' ? 'comes down on the roof' : r[3] === 'damage' ? 'damage to ' + ARMOUR[r[4]].toLowerCase() : WEAPON[r[3]][0].toLowerCase()}`
      : r[1] === 'zones'
        ? 'Weak zone: ' + u.zones[r[2]].where.toLowerCase() + (r[3] === 'chance' ? ', chance' : '')
        : r[1] === 'upgrades'
          ? 'Upgrade: ' + u.upgrades[r[2]].name.toLowerCase()
          : FIELDS[r[1]][0],
    r[3] === 'on' || r[3] === 'top' ? '' : limit(p)[1],
  ];
};
const showv = (v, u) => (u === 'key' ? shown(v) : say(v, u)),
  pack = o => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  open = s => JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/')));
const words = () =>
  Object.keys(now).map(p => {
    const [a, b, u] = where(p);
    return `${a}, ${b}: ${showv(read(WAS, p), u)} → ${showv(now[p], u)}`;
  });
const copy = async (t, ok) => {
  try {
    await navigator.clipboard.writeText(t);
    tell(ok);
  } catch {
    const a = document.createElement('textarea');
    a.value = t;
    document.body.append(a);
    a.select();
    const y = document.execCommand('copy');
    a.remove();
    tell(y ? ok : 'This browser would not copy');
  }
};
function changesPage() {
  const L = Object.keys(now);
  P.innerHTML = `<h1>Changes</h1>${
    L.length
      ? `<p class="lead">Only this browser uses these, until you save them for everyone.</p><div class="act"><label class="sw"><input type="checkbox" id="use"${on() ? ' checked' : ''}>Use them in my battles</label>${IN ? '' : '<a class="main" href="play.html">Play a battle</a>'}</div>
  <div class="wide" id="cl"><table><thead><tr><th>What</th><th>Before</th><th>Now</th><th></th></tr></thead><tbody>${L.map(
    p => {
      const [a, b, u] = where(p);
      return `<tr><td><a href="#/${p.startsWith('game') ? 'game' : p.startsWith('keys') ? 'keys/' + (p.split('/')[1] === 'units' ? p.split('/')[2] : p.split('/')[1]) : 'unit/' + p.split('/')[0]}"><b>${esc(a)}</b></a><br>${esc(b)}</td><td>${esc(showv(read(WAS, p), u))}</td><td><b>${esc(showv(now[p], u))}</b></td><td><button data-back="${p}">Put back</button></td></tr>`;
    },
  ).join('')}</tbody></table></div>
  <h2>Save for everyone</h2><p>This opens a filled-in request on GitHub. Send it, and a minute later a reply there has the button that puts the numbers in the game. It only works for people who can change the game.</p><div class="act"><button class="main" id="save">Save for everyone</button><button id="link">Copy a link to try these</button><button id="text">Copy as text</button><button id="none">Put everything back</button></div>`
      : '<p class="lead">Nothing is changed. Pick a unit, change a number, and it shows here.</p>'
  }`;
  if (!L.length) return;
  $('#use').onchange = e => {
    keep(e.target.checked);
    tell(e.target.checked ? 'Your battles use these numbers' : 'Your battles use the saved numbers');
  };
  for (const b of P.querySelectorAll('[data-back]')) b.addEventListener('click', () => setTimeout(() => route(true)));
  $('#none').onclick = () => {
    past.push({ ...now });
    next = [];
    now = {};
    keep();
    route(true);
    tell('Everything is back. Undo brings your changes back');
  };
  $('#text').onclick = () => copy(words().join('\n'), 'Copied');
  $('#link').onclick = () => copy(`${HERE}#/try/${pack(now)}`, 'Copied. Whoever opens it gets the same test numbers');
  $('#save').onclick = () => {
    const body = `${words()
        .map(w => '- ' + w)
        .join(
          '\n',
        )}\n\nDon't change the part below. It is what gets saved.\n\n\`\`\`json\n${JSON.stringify(now)}\n\`\`\``,
      title = `Tuning: ${[...new Set(L.map(p => where(p)[0]))].slice(0, 3).join(', ')}`,
      url = t => `${REPO}issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(t)}`;
    if (url(body).length < 7500) {
      window.open(url(body), '_blank', 'noopener');
      return;
    }
    copy(body, 'There is a lot, so it is copied. Paste it into the request');
    window.open(url('Paste here'), '_blank', 'noopener');
  };
}

// ---------- moving about
const last = () => {
  try {
    return localStorage.getItem(PLACE + '-last');
  } catch {
    return '';
  }
};
function route(stay) {
  const y = scrollY,
    [a = '', ...r] = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'),
    b = r.join('/');
  let id = '';
  if (a === 'try') {
    try {
      const c = open(b),
        n = {};
      for (const [p, v] of Object.entries(c)) if (!wrong(WAS, p, v) && read(WAS, p) !== v) n[p] = v;
      const k = Object.keys(n).length;
      if (k && (!Object.keys(now).length || confirm(`Replace your own test numbers with the ${k} from this link?`))) {
        past.push({ ...now });
        now = n;
        keep(true);
        setTimeout(() => tell(`${k} test ${k === 1 ? 'number' : 'numbers'} loaded`));
      } else if (!k) setTimeout(() => tell('The numbers in this link are already in the game'));
    } catch {
      setTimeout(() => tell('This link is broken'));
    }
    location.replace('#/changes');
    return;
  }
  if (a === 'game') gamePage();
  else if (a === 'keys') keysPage(b || 'battle');
  else if (a === 'changes') changesPage();
  else {
    id = WAS.units[b] ? b : WAS.units[last()] ? last() : ids[0];
    try {
      localStorage.setItem(PLACE + '-last', id);
    } catch {}
    unitPage(id);
  }
  const tab = { game: 1, keys: 2, changes: 3 }[a] ?? 0;
  document.querySelectorAll('#tabs a').forEach((x, i) => x.toggleAttribute('aria-current', i === tab));
  $('#who').value = id;
  document.title = (id ? name(id) + ' · ' : '') + 'Generals tuning';
  tools();
  document.documentElement.style.scrollBehavior = 'auto';
  scrollTo(0, stay ? y : 0);
}
$('#who').innerHTML =
  '<option value="" hidden>Choose a unit</option>' +
  ['usa', 'russia']
    .flatMap(s =>
      [
        ['units', i => !house(i)],
        ['buildings', house],
      ].map(
        ([n, f]) =>
          `<optgroup label="${SIDE[s]} ${n}">${ids
            .filter(i => side(i) === s && f(i))
            .map(i => `<option value="${i}">${esc(INFO[i].name)}</option>`)
            .join('')}</optgroup>`,
      ),
    )
    .join('');
$('#who').onchange = e => {
  if (location.hash === `#/unit/${e.target.value}`) route();
  location.hash = '#/unit/' + e.target.value;
};
if (IN) document.body.classList.add('in');
addEventListener('hashchange', () => {
  if (!/^#\/keys/.test(location.hash)) pick = '';
  route();
});
retune(now);
route();
