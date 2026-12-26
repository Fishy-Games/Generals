// What can be tuned: the limits of every number in data.js, how to apply changes to it, and how to write the file. Used
// by the battle, the tuning panel, the wiki and the checker.
// A change is a path and a value, such as {'m1a2-abrams/weapons/0/reload': 8}. A unit's path starts with its id, the
// rest of the game's with 'game', keys with 'keys'.
export const ARMOUR = {
  heavy: 'Tanks',
  light: 'Other vehicles',
  foot: 'Soldiers',
  air: 'Aircraft',
  house: 'Buildings',
};
export const KINDS = {
  shell: 'Shell',
  grenade: 'Grenades',
  bullet: 'Bullets',
  burst: 'Cannon rounds',
  missile: 'Missile or rocket',
  rocket: 'Rocket, flies straight',
  bomb: 'Bombs',
  charge: 'Charge, placed by hand',
  flare: 'Flares',
};
// field: [name, unit, least, most, step, what it does]
export const FIELDS = {
  health: ['Hitpoints', '', 1, 20000, 10, 'How much damage it takes before it is destroyed'],
  hangar: ['Hitpoints of a hangar', '', 1, 20000, 10, 'Each one on its own. Lose it and only its plane is lost'],
  hall: ['Hitpoints of the big hall', '', 1, 20000, 10, 'The hangar for the giants'],
  armour: ['Armour type', '', ARMOUR, '', '', 'Decides which damage number of a weapon counts'],
  speed: ['Speed', 'm/s', 0, 400, 0.1, 'Across country. Vehicles are faster on roads'],
  accel: ['Acceleration', 'm/s²', 0.1, 60, 0.1, 'How quickly it gets up to speed'],
  turn: ['Turning', 'rad/s', 0.05, 12, 0.05, 'How fast the body turns. 3.14 is half a circle a second'],
  turret: ['Turret turning', 'rad/s', 0.05, 12, 0.05, 'The same for the turret'],
  sight: ['Sight', 'm', 10, 2000, 10, 'How far it sees'],
  radar: ['Radar', 'm', 10, 3000, 10, 'How far it finds aircraft'],
  spot: ['Hidden, seen from', 'm', 10, 2000, 5, 'Lying still, he is only seen from this close'],
  shown: ['Given away after a shot', 's', 0, 60, 0.5, 'Then he is hidden again'],
  height: ['Flying height', 'm', 5, 400, 1, 'Above the ground'],
  fuel: ['Time in the air', 's', 10, 3600, 10, 'Then it flies home by itself'],
  seats: ['Seats for soldiers', '', 1, 40, 1, 'How many can ride in it'],
  enter: [
    'Getting in or out',
    's',
    0.5,
    60,
    0.5,
    'How long a squad takes to get into or out of a building. A light helicopter: in',
  ],
  leave: ['Getting out', 's', 0.5, 60, 0.5, 'How long a squad takes to get out, when that is quicker than getting in'],
  radarDelay: [
    'On the enemy map after',
    's',
    0,
    60,
    0.5,
    "How long after it is picked up before the enemy's small map and computer player know. Units that see it shoot at once",
  ],
  cover: [
    'Damage through the walls',
    '×',
    0,
    1,
    0.05,
    'Share of rifle and machine gun damage that reaches soldiers inside',
  ],
  further: ['Range and sight from inside', '×', 0.5, 3, 0.05, 'How much further soldiers inside see and shoot'],
  mend: ['Repair by engineers', 's', 1, 600, 1, 'One team, from nothing to full health'],
  men: ['Soldiers', '', 1, 12, 1, 'Men in the squad. Hitpoints are shared between them'],
  cost: ['Price in supplies', '$', 0, 50000, 50, 'Paid when it is ordered'],
  oil: ['Price in oil', 'oil', 0, 50000, 50, 'Paid when it is ordered, on top of the supplies'],
  time: ['Time to make', 's', 1, 600, 1, 'With enough power'],
  power: ['Power', '', -50, 50, 1, 'Above 0 makes power, below 0 uses it'],
  closest: ['Closest range', 'm', 0, 500, 10, 'It cannot fire at an aircraft nearer than this'],
  lock: ['Lock-on time', 's', 0, 20, 0.5, 'Before the first missile at each aircraft. The pilot is warned'],
  load: ['Loading new missiles', 's', 1, 600, 1, 'For all of them, at no cost'],
  planeDamage: ['Damage to planes', '', 1, 20000, 10, 'What one missile takes off a jet or a heavy plane'],
  damagedRange: ['Range when damaged', 'm', 1, 4000, 5, 'Below half health its radar reaches no further than this'],
};
export const WEAPON = {
  range: ['Range', 'm', 1, 4000, 5, 'The furthest it can hit. Fired at something further away, the shot falls short'],
  real: ['Real range', 'm', 1, 100000, 50, 'Of the real weapon, from published figures. Only for the wiki'],
  reload: ['Reload between shots', 's', 0.05, 120, 0.05, 'The wait after each shot. It varies by 8% either way'],
  velocity: [
    'Projectile velocity',
    'm/s',
    5,
    3000,
    5,
    'How fast the shot flies. Slow shots land later and miss more of what turns away',
  ],
  by: ['Soldiers who carry one', '', 1, 12, 1, 'How many of the squad have this weapon'],
  pause: ['Between the first and the next', 's', 0, 30, 0.5, 'When several carry one, they fire one after another'],
  carried: ['Carried', '', 0, 20000, 1, 'All the ammunition on board. For soldiers, what each man carries'],
  ready: ['Ready to fire', '', 1, 20000, 1, 'In the magazine, on the belt or on the rails'],
  rounds: ['Rounds in each burst', '', 1, 200, 1, 'What one shot takes from the ammunition'],
  change: ['Changing magazine', 's', 0, 300, 0.5, 'When what is ready has been fired'],
  least: ['Shortest range', 'm', 0, 4000, 5, 'Closer than this it is not fired'],
  blast: ['Blast', 'm', 0, 50, 0.5, 'Also hurts enemy soldiers this close to where it lands'],
  arc: ['Front gun, to each side', '°', 0, 180, 5, 'It fires by itself at soldiers this far from straight ahead'],
  arcLeft: ['Front gun, to the left', '°', 0, 180, 5, 'When it turns less far to the left than to the right'],
  shaky: ['Aims worse above', 'm/s', 0, 100, 1, 'Driving faster than this, it misses more'],
  shake: ['Aim when driving fast', '×', 0.05, 1, 0.05, ''],
};
// for a unit that heals soldiers in the field: the heals entry in its numbers
export const HEALS = {
  time: ['Healing a badly hurt soldier', 's', 0.5, 120, 0.5, 'One soldier of one squad at a time'],
  back: ['Saves a fallen man for', 's', 0, 120, 1, 'How long after he fell he can still be brought back'],
  reach: ['How near a squad has to be', 'm', 2, 200, 1, 'Both have to stand still'],
};
export const DAMAGE = ['Damage', '', 0, 20000, 1, 'What one hit takes off this kind of target'],
  TIMES = ['Damage taken', '×', 0, 10, 0.05, '1 is normal, 2 is double'],
  CHANCE = ['Chance to be hit there', '×', 0, 1, 0.01, 'Of the hits that come from that side'],
  PRICE = ['Price', '$', 0, 50000, 50, ''];
export const GAME = {
  'quick/money': ['Quick battle, supplies at the start', '$', 0, 1e6, 500],
  'quick/time': ['Quick battle, building and training time', '×', 0.05, 1, 0.05],
  'quick/house': ['Quick battle, hitpoints of buildings', '×', 0.05, 1, 0.05],
  'quick/attack': ['Quick battle, computer player waits between attacks', '×', 0.05, 1, 0.05],
  'money/start': ['Supplies at the start', '$', 0, 1e6, 500],
  'money/oil': ['Oil at the start', 'oil', 0, 1e6, 100],
  'money/truck': ['One truck load', '$', 1, 1e4, 25],
  'money/loading': ['Loading a truck', 's', 0.5, 120, 0.5],
  'money/unloading': ['Unloading a truck', 's', 0.5, 120, 0.5],
  'money/first': ['Oil well, when it is taken', 'oil', 0, 1e5, 50],
  'money/again': ['Oil well, each payment', 'oil', 0, 1e5, 25],
  'money/every': ['Time between oil payments', 's', 1, 600, 1],
  'money/capture': ['Taking an oil well', 's', 1, 600, 1],
  'money/sell': ['Money back when selling', '×', 0, 1, 0.05],
  'money/selling': ['Selling a building', 's', 0.5, 120, 0.5],
  'upgrades/flags/cost': ['Capture oil wells', '$', 0, 1e5, 50],
  'upgrades/flags/time': ['Capture oil wells, time', 's', 1, 600, 1],
  'upgrades/artillery/cost': ['Artillery strike research', '$', 0, 1e5, 50],
  'upgrades/artillery/time': ['Artillery strike research, time', 's', 1, 600, 1],
  'upgrades/rockets/cost': ['Anti-tank rockets', '$', 0, 1e5, 50],
  'upgrades/rockets/time': ['Anti-tank rockets, time', 's', 1, 600, 1],
  'upgrades/rockets/each': ['Anti-tank rockets, each squad', '$', 0, 1e5, 25],
  'upgrades/rockets/fit': ['Anti-tank rockets, time for a squad', 's', 0.5, 600, 1],
  'hit/still': ['Chance to hit, target standing still', '×', 0.05, 1, 0.01],
  'hit/moving': ['Chance to hit, target moving', '×', 0.05, 1, 0.01],
  'hit/far': ['The same at the end of the range', '×', 0.05, 1, 0.01],
  road: ['Vehicles on a road', '×', 0.2, 5, 0.05],
  reveal: ['A seen enemy stays visible', 's', 0, 60, 0.5],
  'rearm/plane': ['Rearming a plane', 's', 1, 3600, 10],
  'rearm/helicopter': ['Rearming a helicopter', 's', 1, 3600, 5],
  'rearm/vehicle': ['Rearming a vehicle', 's', 1, 600, 1],
  'rearm/infantry': ['Rearming soldiers', 's', 1, 600, 1],
  reach: ['How far from the command centre you can build', 'm', 50, 3000, 10],
  unpack: ['Mobile command post, unpacking', 's', 1, 600, 1],
  'drone/over': ['Spy drone, time over the place', 's', 5, 600, 5],
  'drone/circle': ['Spy drone, from the middle of its circle to the edge', 'm', 55, 500, 5],
  'strike/cost': ['Artillery strike, price', '$', 0, 50000, 50],
  'strike/oil': ['Artillery strike, oil', '', 0, 50000, 50],
  'strike/first': ['Artillery strike, wait for the first one', 's', 0, 3600, 10],
  'strike/time': ['Artillery strike, wait for the next one', 's', 1, 3600, 10],
  'strike/delay': ['Artillery strike, from the order to the first shell', 's', 0, 120, 1],
  'strike/over': ['Artillery strike, from the first shell to the last', 's', 0, 120, 1],
  'strike/shells': ['Artillery strike, shells', '', 1, 100, 1],
  'strike/spread': ['Artillery strike, how far from the place shells land', 'm', 1, 300, 5],
  'strike/blast': ['Artillery shell, how far it hurts', 'm', 1, 100, 1],
  'strike/damage/heavy': ['Artillery shell, damage to tanks', '', 0, 20000, 10],
  'strike/damage/light': ['Artillery shell, damage to light vehicles', '', 0, 20000, 10],
  'strike/damage/foot': ['Artillery shell, damage to soldiers', '', 0, 20000, 10],
  'strike/damage/house': ['Artillery shell, damage to buildings', '', 0, 20000, 10],
  'repair/full': ['Repair bay, from wrecked to full health', 's', 1, 600, 1],
  'repair/share': ['Repair bay, price of a full repair', '×', 0, 2, 0.05],
  'repair/field': ['Engineers, from a wrecked vehicle to full health', 's', 1, 600, 1],
  'repair/track': ['Engineers, to put a thrown track back on', 's', 1, 600, 1],
  'repair/snap': ['Shell or missile on the tracks, chance that it throws one', '×', 0, 1, 0.01],
  'hospital/full': ['Hospital, healing a badly hurt squad', 's', 1, 600, 1],
  'hospital/man': ['Hospital, replacing one lost man', 's', 1, 600, 1],
  'hospital/share': ["Hospital, price of a new man, of his share of the squad's", '×', 0, 2, 0.05],
  'hospital/beds': ['Hospital, squads treated at once', '', 1, 12, 1],
  'aid/full': ['Supply truck, repairing a vehicle from wrecked to full health', 's', 1, 3600, 5],
  'aid/share': ['Supply truck, a full repair takes this share of the price out of its load', '×', 0, 2, 0.05],
  'aid/rearm': ['Supply truck, full ammunition takes this share of the price out of its load', '×', 0, 2, 0.01],
  'aid/reach': ['Supply truck, how far it can hand things over', 'm', 8, 60, 1],
  'aid/back': ['Supply truck, how far behind the army it drives', 'm', 15, 200, 1],
  'aid/quiet': ['Supply truck, wait after a shot or a hit', 's', 0, 60, 1],
  hangars: ['Most planes at one airfield', '', 1, 12, 1],
  'pin/after': ['Steady machine gun fire that pins a squad', 's', 0.5, 30, 0.5],
  'pin/free': ['A pinned squad gets up this long after the fire stops', 's', 0.5, 30, 0.5],
  'pin/near': ['How close a machine gun shot has to land to count', 'm', 1, 50, 1],
  'pin/setup': ['A machine gun team stands still this long before it can pin', 's', 0, 30, 0.5],
  'veterans/bonus': ['Veterans, better with each rank', '×', 0, 0.1, 0.005],
  ...Object.fromEntries(
    [0, 1, 2, 3, 4, 5].map(i => [
      'veterans/ranks/' + i,
      [`Rank ${i + 1}, destroyed for its own price`, '×', 0.5, 100, 0.5],
    ]),
  ),
};
// the man who gets out of a lost vehicle or aircraft: crews.js
Object.assign(GAME, {
  'crew/rank': ['Crew, lowest rank that can get out', '', 1, 6, 1],
  'crew/chance': ['Crew, chance to get out at that rank', '×', 0, 1, 0.05],
  'crew/more': ['Crew, more chance with each rank above it', '×', 0, 0.5, 0.01],
  'crew/health': ['Crewman, hitpoints', '', 1, 2000, 10],
  'crew/speed': ['Crewman, speed', 'm/s', 0.5, 20, 0.1],
  'crew/sight': ['Crewman, sight', 'm', 10, 2000, 10],
  'crew/range': ['Pistol, range', 'm', 1, 400, 5],
  'crew/reload': ['Pistol, reload between shots', 's', 0.05, 60, 0.05],
  'crew/damage': ['Pistol, damage to soldiers', '', 0, 500, 1],
});
// the research centre: three levels in each line. less: how much less damage those units take
for (const [k, name] of Object.entries({
  vehicles: 'Vehicle armour',
  infantry: 'Infantry armour',
  aircraft: 'Aircraft armour',
  fences: 'Fences',
}))
  for (const n of [1, 2, 3]) {
    const p = `upgrades/${k}${n}/`;
    GAME[p + 'cost'] = [`${name} ${n}`, '$', 0, 1e5, 50];
    GAME[p + 'time'] = [`${name} ${n}, time`, 's', 1, 600, 1];
    GAME[p + 'less'] = [`${name} ${n}, less damage`, '×', 0, 0.9, 0.05];
  }
export const LEVEL = {
  first: ['First attack', 's', 30, 3600, 10],
  gap: ['Time between attacks', 's', 10, 3600, 10],
  army: ['Most fighting units', '', 1, 100, 1],
  think: ['Between decisions', 's', 0.5, 60, 0.5],
  trucks: ['Trucks for each supply centre', '', 1, 10, 1],
  wells: ['Oil wells it goes for', '', 0, 6, 1],
  snipers: ['Snipers it keeps', '', 0, 20, 1],
  scouts: ['Scout buggies it buys', '', 0, 6, 1],
  spare: ['Supplies it holds back', '$', 0, 1e5, 100],
};
export const KEYS = {
  battle: 'Command view',
  infantry: 'Soldiers',
  vehicle: 'Vehicles',
  helicopter: 'Helicopters',
  plane: 'Planes',
  drone: 'Drones',
};
// what something costs, in words: supplies in dollars, and oil
export const price = T =>
  [T.cost || !T.oil ? '$' + (T.cost || 0).toLocaleString('en') : '', T.oil ? T.oil.toLocaleString('en') + ' oil' : '']
    .filter(Boolean)
    .join(' + ');
export const kindOf = (id, u) => u.keys || 'vehicle';

export const get = (o, path) => path.split('/').reduce((a, k) => a?.[k], o);
// what a path may hold: the limits, or null when it can't be changed
export function limits(DATA, path) {
  const [top, ...r] = path.split('/'),
    own = (o, k) => (o && Object.hasOwn(o, k) ? o[k] : null);
  if (get(DATA.units, path) === undefined && top !== 'game' && top !== 'keys') return null;
  if (top === 'game') {
    const k = r.join('/');
    if (get(DATA.game, k) === undefined) return null;
    return own(GAME, k) || (r[0] === 'levels' && r.length === 3 ? own(LEVEL, r[2]) : null);
  }
  if (top === 'keys')
    return r[0] === 'units'
      ? r.length === 3 && own(DATA.units, r[1]) && own(DATA.keys[DATA.units[r[1]].keys], r[2])
        ? ['key']
        : null
      : r.length === 2 && own(KEYS, r[0]) && own(DATA.keys[r[0]], r[1])
        ? ['key']
        : null;
  if (r.length === 1) return own(FIELDS, r[0]);
  if (r[0] === 'heals' && r.length === 2) return own(HEALS, r[1]);
  if (['gate', 'sandbags', 'wire', 'trench'].includes(r[0])) return r.length === 2 ? own(FIELDS, r[1]) : null;
  if (r[0] === 'weapons')
    return r.length === 3
      ? r[2] === 'on' || r[2] === 'top'
        ? ['on']
        : own(WEAPON, r[2])
      : r.length === 4 && r[2] === 'damage'
        ? own(ARMOUR, r[3]) && DAMAGE
        : null;
  if (r[0] === 'zones' && r[2] === 'times') return TIMES;
  if (r[0] === 'zones' && r[2] === 'chance') return CHANCE;
  if (r[0] === 'upgrades' && r[2] === 'price') return PRICE;
  if (r[0] === 'upgrades' && r[2] === 'time') return own(FIELDS, 'time');
  return null;
}
// '' when the value is allowed there, otherwise why not
export function wrong(DATA, path, v) {
  const l = typeof path === 'string' && limits(DATA, path);
  if (!l) return `${path} can't be changed`;
  if (l[0] === 'on') return typeof v === 'boolean' ? '' : `${path} has to be on or off`;
  if (l[0] === 'key')
    return typeof v === 'string' &&
      /^([!-~]| |Arrow(Up|Down|Left|Right)|Shift|Control|Alt|Tab|Enter|Backspace|F\d{1,2}|Mouse(Left|Right|Middle)|)$/.test(
        v,
      )
      ? ''
      : `${path} isn't a key`;
  if (typeof l[2] === 'object')
    return Object.hasOwn(l[2], v) ? '' : `${path} has to be one of ${Object.keys(l[2]).join(', ')}`;
  return typeof v === 'number' && Number.isFinite(v) && v >= l[2] && v <= l[3]
    ? ''
    : `${path} has to be between ${l[2]} and ${l[3]}`;
}
export function put(DATA, path, v) {
  const [top, ...r] = path.split('/');
  let o = top === 'game' ? DATA.game : top === 'keys' ? DATA.keys : DATA.units[top];
  if (top === 'keys' && r[0] === 'units') o.units[r[1]] ||= {};
  const last = r.pop();
  for (const k of r) o = o[k];
  o[last] = v;
}
export const read = (DATA, path) => {
  const [top, ...r] = path.split('/');
  return top === 'game'
    ? get(DATA.game, r.join('/'))
    : top === 'keys'
      ? r[0] === 'units'
        ? (DATA.keys.units[r[1]]?.[r[2]] ?? DATA.keys[DATA.units[r[1]].keys][r[2]])
        : get(DATA.keys, r.join('/'))
      : get(DATA.units, path);
};
export function apply(DATA, changes) {
  const bad = [];
  for (const [p, v] of Object.entries(changes || {})) {
    const w = wrong(DATA, p, v);
    if (w) bad.push(w);
    else put(DATA, p, v);
  }
  return bad;
}

// ---------- the test numbers of this browser. They never leave it unless you share or save them
export const PLACE = 'generals-tuning';
export const draft = () => {
  try {
    const d = JSON.parse(localStorage.getItem(PLACE) || '{}');
    return { on: d.on !== false, changes: d.changes && typeof d.changes === 'object' ? d.changes : {} };
  } catch {
    return { on: false, changes: {} };
  }
};

// ---------- the file itself, one line for each weapon, so a change is easy to read on GitHub
const js = v =>
  v === null
    ? 'null'
    : Array.isArray(v)
      ? `[${v.map(js).join(',')}]`
      : typeof v === 'object'
        ? `{${Object.entries(v)
            .filter(([, x]) => x !== undefined)
            .map(([k, x]) => (/^[a-z]\w*$/i.test(k) ? k : JSON.stringify(k)) + ':' + js(x))
            .join(',')}}`
        : JSON.stringify(v);
export function write(DATA) {
  const lists = ['weapons', 'zones', 'upgrades'],
    unit = u => {
      const { refill, note, ...rest } = u,
        flat = Object.fromEntries(Object.entries(rest).filter(([k]) => !lists.includes(k)));
      let s = js(flat).slice(0, -1);
      for (const k of lists) if (u[k]?.length) s += `,\n    ${k}:[${u[k].map(js).join(',\n      ')}]`;
      for (const k of ['refill', 'note']) if (u[k]) s += `,\n    ${k}:${js(u[k])}`;
      return s + '}';
    };
  return `// Every number in the game, in one place. The battle, the wiki and the tuning panel (tune.html) all read this file, so they always agree.
// Change it in the tuning panel, or by hand. Limits and meanings are in numbers.js. npm run check reads it all.
// Each unit has its own numbers, so changing the Abrams doesn't change the T-90M. Unless something says Decided, a number is Proposed.
// battle: true when the unit is in the battle. The numbers of the others wait for their turn, and so do hangars and upgrades of a single unit.
// weapons: damage is what one hit takes off each kind of target. on:false: this weapon isn't used in the battle yet. carried and ready are for each soldier in a squad.
// needs: the upgrade that has to be bought first. by: how many of the squad carry one, pause: seconds between their shots
// rounds: what one shot takes from them, 1 when it isn't there. change: seconds for a new magazine. top: comes down on the roof
// zones: from is the side a hit has to come from: front, side, right, back, top, under, face (the front of the turret), ground (standing on it) or any. chance: how many of those hits land there. Without it, the rest do
export const DATA={units:{
${Object.entries(DATA.units)
  .map(([id, u]) => `  ${js(id)}:${unit(u)}`)
  .join(',\n')}},
game:{
${Object.entries(DATA.game)
  .map(
    ([k, v]) =>
      `  ${k}:${
        ['levels', 'upgrades'].includes(k)
          ? `{\n${Object.entries(v)
              .map(([a, b]) => `    ${a}:${js(b)}`)
              .join(',\n')}}`
          : js(v)
      }`,
  )
  .join(',\n')}},
// Mouse buttons are MouseLeft and so on. battle works today. The others are for first person, and are used once that is in the battle. units: where one unit differs from its kind
keys:{
${Object.entries(DATA.keys)
  .map(([k, v]) => `  ${k}:${js(v)}`)
  .join(',\n')}}};
`;
}
