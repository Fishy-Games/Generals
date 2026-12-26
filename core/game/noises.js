// What can be heard in a battle: which recording belongs to which gun, engine and event, how far it carries, and who may
// hear it. Only choices, no playing: sound.js does that. It reads the battle and never changes it. The recordings and
// where they come from are in assets/sound/sources.json. Every number here is Proposed.
import { spec } from './rules.js';
import { alive } from './match.js';
import { onGround } from './planes.js';
import { done } from './base.js';
import { drawn } from './works.js';

// loud: how loud close by, from 0 to 1. far: at this many metres it is half as loud
export const CARRY = {
  rifle: { loud: 0.5, far: 25 },
  gun: { loud: 0.6, far: 40 },
  cannon: { loud: 0.75, far: 65 },
  launch: { loud: 0.7, far: 80 },
  big: { loud: 0.95, far: 130 },
  hit: { loud: 0.4, far: 25 },
  small: { loud: 0.7, far: 70 },
  medium: { loud: 0.85, far: 110 },
  large: { loud: 1, far: 220 },
  pass: { loud: 0.7, far: 120 },
  work: { loud: 0.45, far: 40 },
};
// a sound in the player's ear has a loudness only
const EAR = { alarm: 0.55, news: 0.4, order: 0.3 };

// the gun of every unit, by the name its weapon has in data.js. Units that wait for their turn are here too. Where we
// have no recording of the real one it is the nearest relative, and the unit's RULES.md says so
const M4 = ['m4-auto', 'rifle'],
  AK = ['ak12-auto', 'rifle'],
  M249 = ['m249-burst', 'gun'],
  PKP = ['pkp-burst', 'gun'];
export const GUNS = {
  'm1a2-abrams': { '120 mm main gun': ['abrams-gun-fire', 'big'], 'Machine gun': ['abrams-coax-m240', 'gun'] },
  't-90m': { '125 mm main gun': ['t90m-gun-fire', 'big'], 'Machine gun': ['t90m-coax-pkt', 'gun'] },
  'm2-bradley': {
    '25 mm cannon': ['bradley-25mm-burst', 'cannon'],
    'Anti-tank missiles': ['bradley-tow-launch', 'launch'],
    'Machine gun': ['abrams-coax-m240', 'gun'],
  },
  'bmp-3': {
    '30 mm cannon': ['bmp3-30mm-burst', 'cannon'],
    'Missiles, through the 100 mm gun': ['bmp3-atgm-launch', 'launch'],
    '100 mm gun': ['bmp3-100mm-shot', 'big'],
    'Machine guns': ['t90m-coax-pkt', 'gun'],
  },
  'stryker-shorad': {
    'Stinger missiles': ['stryker-stinger-launch', 'launch'],
    '30 mm cannon': ['stryker-30mm-burst', 'cannon'],
    'Hellfire missiles': ['mq9-hellfire-launch', 'launch'],
    'Machine gun': ['abrams-coax-m240', 'gun'],
  },
  'pantsir-s1': {
    Missiles: ['pantsir-missile-launch', 'launch'],
    'Two twin 30 mm guns': ['pantsir-30mm-burst', 'cannon'],
  },
  'ah-64-apache': {
    'Hellfire missiles': ['ah64-hellfire-launch', 'launch'],
    '30 mm chain gun': ['ah64-m230-burst', 'cannon'],
    Rockets: ['ah64-hydra-salvo', 'launch'],
    'Anti-air missiles': ['stryker-stinger-launch', 'launch'],
  },
  'ka-52': {
    'Vikhr missiles': ['ka52-vikhr-launch', 'launch'],
    '30 mm cannon': ['ka52-2a42-burst', 'cannon'],
    Rockets: ['ka52-s8-salvo', 'launch'],
    'Anti-air missiles': ['ka52-vikhr-launch', 'launch'],
  },
  'uh-60-black-hawk': { 'Two door guns': ['uh60-minigun-burst', 'gun'] },
  'mi-8': { 'Two door guns': ['mi8-pkt-burst', 'gun'] },
  'ch-47-chinook': { 'Two window guns': ['abrams-coax-m240', 'gun'] },
  'mi-26': { Flares: ['heli-flare-pop', 'gun'] },
  // the recording called M61 waits for the owner: its page contradicts itself. This is a real gun with turning barrels too
  'f-22-raptor': {
    'Long-range missiles': ['f22-missile-launch', 'launch'],
    'Short-range missiles': ['f22-missile-launch', 'launch'],
    '20 mm gun': ['ac130-25mm-gau12-burst', 'cannon'],
  },
  'su-57': {
    'Long-range missiles': ['su57-missile-launch', 'launch'],
    'Short-range missiles': ['su57-missile-launch', 'launch'],
    '30 mm gun': ['su57-gsh30-cannon-burst', 'cannon'],
  },
  'ac-130': {
    '105 mm howitzer': ['ac130-105mm-howitzer', 'big'],
    '30 mm cannon': ['ac130-25mm-gau12-burst', 'cannon'],
    'Small bombs': ['bomb-drop-release', 'launch'],
  },
  'tu-95': { '500 kg bombs': ['tu95-bomb-drop-whistle', 'launch'], 'Tail guns': ['bmp3-30mm-burst', 'cannon'] },
  'dpv-buggy': { '.50 calibre machine gun': ['dpv-50cal-burst', 'gun'], 'M249 machine gun': M249 },
  'chaborz-m3': {
    '30 mm grenade launcher': ['heli-flare-pop', 'gun'],
    'PKP machine gun': ['chaborz-pkm-burst', 'gun'],
  },
  'army-ranger': { 'M4 carbine': M4, 'Anti-tank rocket': ['bmp3-atgm-launch', 'launch'] },
  'motor-rifleman': { 'AK-12': AK, 'RPG-7': ['kornet-launch', 'launch'] },
  'javelin-team': { 'Javelin missile': ['javelin-launch', 'launch'], 'M4 carbine': M4 },
  'kornet-team': { 'Kornet missile': ['kornet-launch', 'launch'], 'AK-12': AK },
  'm249-team': { 'M249 machine gun': M249, 'M4 carbine': M4 },
  'pkp-team': { 'PKP machine gun': PKP, 'AK-12': AK },
  sniper: { 'M110 rifle': ['usa-sniper-shot', 'gun'] },
  'svdm-sniper': { 'SVDM rifle': ['svdm-shot', 'gun'] },
  'combat-engineer': { 'M4 carbine': M4, 'Demolition charge': ['engineer-demolition-detonation', 'small'] },
  sapper: { 'AK-12': AK, 'Demolition charge': ['engineer-demolition-detonation', 'small'] },
  'combat-medic': { 'M4 carbine': M4 },
  'field-medic': { 'AK-12': AK },
  'usa-air-defence-site': { 'Long-range missiles': ['aa-launch-usa', 'big'] },
  'russia-air-defence-site': { 'Long-range missiles': ['aa-launch-russia', 'big'] },
  'usa-machine-gun-nest': { 'Heavy machine gun': ['mg-nest-usa', 'gun'] },
  'russia-machine-gun-nest': { 'Heavy machine gun': ['mg-nest-russia', 'gun'] },
  'usa-watch-tower': {
    'Heavy machine gun': ['mg-nest-usa', 'gun'],
    'Guided rockets': ['bradley-tow-launch', 'launch'],
  },
  'russia-watch-tower': {
    'Heavy machine gun': ['mg-nest-russia', 'gun'],
    'Guided rockets': ['kornet-launch', 'launch'],
  },
  'usa-anti-tank-post': { 'TOW missiles': ['bradley-tow-launch', 'launch'] },
  'russia-anti-tank-post': { 'Kornet missiles': ['kornet-launch', 'launch'] },
};
// a weapon that is new and has no line above yet, by what it fires. npm run check asks for the line
const ANY = {
  bullet: M249,
  burst: ['bradley-25mm-burst', 'cannon'],
  shell: ['abrams-gun-fire', 'big'],
  grenade: ['heli-flare-pop', 'gun'],
  bomb: ['bomb-drop-release', 'launch'],
};
export const gunOf = (id, w) => GUNS[id]?.[w.name] || ANY[w.kind] || ['kornet-launch', 'launch'];

// what goes on and on: [standing, moving, how loud close by]
export const ENGINES = {
  'm1a2-abrams': ['abrams-engine-idle', 'abrams-drive', 0.5],
  't-90m': ['t90m-engine-idle', 't90m-drive', 0.5],
  'm2-bradley': ['bradley-engine-idle', 'bradley-drive', 0.45],
  'bmp-3': ['bmp3-engine-idle', 'bmp3-drive', 0.45],
  'stryker-shorad': ['stryker-engine-idle', 'stryker-drive', 0.4],
  'pantsir-s1': ['pantsir-engine-idle', 'pantsir-drive', 0.4],
  'dpv-buggy': ['dpv-engine-idle', 'dpv-drive', 0.35],
  'chaborz-m3': ['chaborz-engine-idle', 'chaborz-drive', 0.35],
  hemtt: ['hemtt-engine-idle', 'hemtt-drive', 0.35],
  'kamaz-6350': ['kamaz-engine-idle', 'kamaz-drive', 0.35],
  'm997-humvee': ['humvee-engine-idle', 'humvee-drive', 0.35],
  'bmm-80': ['bmm80-engine-idle', 'bmm80-drive', 0.35],
  // no recording of their own on the move: a heavy truck of the same army
  'usa-command-post': ['usa-command-generator', 'hemtt-drive', 0.35],
  'russia-command-post': ['russia-command-generator', 'kamaz-drive', 0.35],
  'ah-64-apache': ['ah64-rotor-loop', 'ah64-rotor-loop', 0.7],
  'ka-52': ['ka52-rotor-loop', 'ka52-rotor-loop', 0.7],
  'uh-60-black-hawk': ['uh60-rotor-loop', 'uh60-rotor-loop', 0.7],
  'mi-8': ['mi8-rotor-loop', 'mi8-rotor-loop', 0.7],
  'mh-6-little-bird': ['mh6-rotor-loop', 'mh6-rotor-loop', 0.55],
  'ka-226t': ['ka226-rotor-loop', 'ka226-rotor-loop', 0.55],
  'ch-47-chinook': ['ch47-rotor-loop', 'ch47-rotor-loop', 0.75],
  'mi-26': ['mi26-rotor-loop', 'mi26-rotor-loop', 0.8],
  'f-22-raptor': ['f22-engine-idle', 'f22-engine-idle', 0.8],
  'su-57': ['su57-engine-idle', 'su57-engine-idle', 0.8],
  'ac-130': ['ac130-turboprop-loop', 'ac130-turboprop-loop', 0.8],
  'tu-95': ['tu95-nk12-turboprop-loop', 'tu95-nk12-turboprop-loop', 0.9],
  'mq-9-reaper': ['mq9-rotax-prop-loop', 'mq9-rotax-prop-loop', 0.35],
  orion: ['orion-piston-prop-loop', 'orion-piston-prop-loop', 0.35],
};
const ROLL = 18, // metres at which an engine on the ground is half as loud, and one in the air
  FLY = 60,
  REST = 0.35, // how loud an engine is that only idles
  HAMMER = ['engineer-build-hammer', 'sapper-build-hammer'];
// a jet takes off on full power
export const AFTER = { 'f-22-raptor': 'f22-afterburner', 'su-57': 'su57-afterburner' };

// what a shot sounds like where it ends
const BANGS = {
  shell: ['infantry-grenade-explosion', 'medium'],
  missile: ['infantry-grenade-explosion', 'medium'],
  rocket: ['explosion-small', 'small'],
  grenade: ['explosion-small', 'small'],
  bomb: ['explosion-large', 'large'],
};
// what the player's own orders sound like. Every other one is a move
const TICK = ['build', 'wall', 'train', 'drop', 'equip', 'rebuild', 'discharge', 'sell', 'stance', 'rally'];
const ORDERS = {
  attack: 'ui-order-attack',
  strike: 'ui-order-attack',
  advance: 'ui-order-attack',
  ...Object.fromEntries(TICK.map(k => [k, 'ui-build-queue'])),
};
export const orderNoise = o => ({ file: ORDERS[o.kind] || 'ui-order-move', loud: EAR.order, gap: 0.08 });
export const PICK = { file: 'ui-select', loud: EAR.order, gap: 0.12 };
export const CLICK = { file: 'ui-click', loud: EAR.order, gap: 0.05 };

// Listens to one battle for one side. The rule: what isn't drawn isn't heard, so a sound never gives away an enemy
export function makeEar(m, side) {
  const shots = new Set(); // the ones the player has seen fly
  let siege = -99,
    low = false,
    told = false;
  const near = u => drawn(m, u, side),
    // the sound of a unit. who: a new one with the same name takes the place of the old one
    at = (u, file, kind, who = '') => ({
      file,
      ...CARRY[kind],
      x: u.x,
      y: m.height(u.x, u.z) + 1.5 + (u.alt || 0),
      z: u.z,
      who,
    }),
    ear = (file, loud, gap = 1) => ({ file, loud, gap });
  // the sounds of one event of the match
  function hear(e) {
    const u = m.byId.get(e.id),
      own = u?.side === side,
      mine = e.side === side;
    switch (e.kind) {
      case 'shot': {
        const by = m.byId.get(e.from),
          seen = near(by);
        if (!seen && !near(m.byId.get(e.to))) return [];
        shots.add(e.id);
        // hit out of the dark: the shot is heard where it lands and not where it came from
        if (!seen) return [];
        const T = spec(by);
        return [at(by, ...gunOf(T.ids[by.side], T.weapons[e.weapon]), `${by.id}/${e.weapon}`)];
      }
      case 'land': {
        if (!shots.delete(e.id)) return [];
        const t = e.hit && m.byId.get(e.hit),
          hard = t && spec(t).move !== 'soldier',
          [file, kind] = BANGS[e.shot] || (hard ? ['impact-metal', 'hit'] : ['impact-dirt', 'hit']),
          out = [{ file, ...CARRY[kind], x: e.x, y: e.y, z: e.z, who: '' }];
        if (t?.side === side && spec(t).house && !t.piece && m.t - siege > 20) {
          siege = m.t;
          out.push(ear('base-under-attack', EAR.alarm));
        }
        return out;
      }
      case 'death': {
        if (!near(u)) return [];
        const T = spec(u);
        if (T.men) return [at(u, 'infantry-death-fall', 'hit')];
        if (u.piece) return [at(u, 'explosion-small', 'small')];
        const out = [at(u, ...(T.house ? ['building-destroyed', 'large'] : ['vehicle-explosion', 'medium']))];
        if (own) out.push(ear('unit-lost', EAR.alarm, 3));
        return out;
      }
      case 'crash':
        return near(u) ? [at(u, 'vehicle-explosion', 'medium')] : [];
      case 'took-off': {
        const after = AFTER[spec(u).ids[u.side]];
        return after && near(u) ? [at(u, after, 'pass')] : [];
      }
      case 'no':
        return mine ? [ear(/^Not enough/.test(e.why) ? 'insufficient-funds' : 'ui-error', EAR.news, 0.5)] : [];
      case 'strike':
        return mine ? [ear('artillery-distant', EAR.news)] : [];
      case 'shell':
        return [{ file: 'explosion-large', ...CARRY.large, x: e.x, y: e.y, z: e.z, who: '' }];
      case 'incoming':
      case 'warn':
      case 'taking':
        return mine ? [ear('base-under-attack', EAR.alarm, 5)] : [];
      case 'taken':
        return mine ? [ear('flag-raise', EAR.news)] : [];
      case 'paid':
        return mine ? [at(e, e.oil ? 'oil-income-tick' : 'supplies-received', 'work')] : [];
      case 'learnt':
        return mine ? [ear('research-complete', EAR.news)] : [];
    }
    if (!own) return [];
    switch (e.kind) {
      case 'placed':
        return u.piece ? [] : [at(u, HAMMER[side], 'work')];
      case 'built':
      case 'grown':
        return u.piece ? [] : [ear('building-complete', EAR.news)];
      case 'made':
        return [ear('barracks-complete', EAR.news)];
      case 'equipped':
        return [ear('ui-build-queue', EAR.news)];
      case 'aboard':
        return [at(u, 'infantry-climb-in-vehicle', 'work')];
      case 'mended':
      case 'going':
        return [at(u, 'engineer-repair-wrench', 'work')];
      case 'treated':
        return [at(u, 'medic-heal-zipper', 'work')];
      case 'pinned':
        return [at(u, 'ricochet', 'work')];
      case 'lamed':
        return [at(u, 'impact-metal', 'work')];
      case 'lock':
        return [ear('javelin-clu-lock', EAR.alarm, 6)];
    }
    return [];
  }
  // what no event tells: the power runs short, and the end of the battle
  function look() {
    const out = [],
      now = !!m.sides[side].low;
    if (now && !low) out.push(ear('low-power', EAR.alarm, 5));
    low = now;
    if (m.over && !told) {
      told = true;
      const w = m.over.winner;
      if (w === side || w === 1 - side) out.push(ear(w === side ? 'win-sting' : 'lose-sting', EAR.alarm));
    }
    return out;
  }
  // everything that hums at this moment
  function hum() {
    const out = [],
      add = (u, file, loud, far) => out.push({ ...at(u, file, 'work'), loud, far });
    for (const u of m.units) {
      if (!alive(u) || u.in || !near(u)) continue;
      const T = spec(u);
      if (T.house) {
        // what an enemy's building is doing inside is his secret
        if (u.side !== side || u.piece) continue;
        if (!done(u)) add(u, 'construction-loop', 0.3, 30);
        else if (u.type === 'power') add(u, 'power-plant-hum-loop', 0.25, 25);
        continue;
      }
      const E = ENGINES[T.ids[u.side]];
      if (!E || u.off !== undefined || (T.plane && onGround(u) && !(u.speed > 0.3))) continue; // a plane in its hangar is silent
      const go = u.alt > 0 || u.speed > 0.3;
      add(u, go ? E[1] : E[0], E[2] * (go ? 1 : REST), T.move === 'air' ? FLY : ROLL);
    }
    for (const s of m.sites) if (s.kind === 'well' && s.side === side) add(s, 'oil-pump-loop', 0.3, 25);
    return out;
  }
  return { hear, look, hum };
}

// every recording the battle can ask for. The last ones are named in makeEar and nowhere above
export const files = () => [
  ...new Set([
    ...[...Object.values(GUNS).flatMap(Object.values), ...Object.values(ANY), ...Object.values(BANGS)].map(g => g[0]),
    ...Object.values(ENGINES).flatMap(e => e.slice(0, 2)),
    ...Object.values(AFTER),
    ...HAMMER,
    ...Object.values(ORDERS),
    ...(
      `ui-order-move ui-select ui-click ui-error insufficient-funds impact-metal impact-dirt ricochet lose-sting ` +
      `infantry-death-fall building-destroyed vehicle-explosion base-under-attack unit-lost low-power win-sting ` +
      `artillery-distant flag-raise oil-income-tick supplies-received research-complete building-complete barracks-complete ` +
      `infantry-climb-in-vehicle engineer-repair-wrench medic-heal-zipper javelin-clu-lock construction-loop ` +
      `power-plant-hum-loop oil-pump-loop`
    ).split(' '),
  ]),
];

// the credits a licence asks for, each recording once
export function credits(list) {
  const by = new Map();
  for (const e of list) {
    if (!/^CC BY/.test(e.licence)) continue;
    const key = `${e.source} ${e.name}`;
    if (!by.has(key))
      by.set(key, {
        name: e.name,
        author: e.author,
        licence: e.licence,
        link: e.licenceUrl,
        page: e.source,
        changed: new Set(),
      });
    by.get(key).changed.add(e.changed);
  }
  return [...by.values()].map(c => ({ ...c, changed: [...c.changed].join(' ') }));
}
