// The parts of a match that aren't numbers to tune: what each kind of unit and building is, what makes what, and where things stand.
// The numbers are in data.js, one set for each unit. This file joins the two. spec(u) gives everything about a unit on
// the map, SPECS[side][type] the same by name.
// Only army.js, effects.js, hud.js and main.js draw. Nothing else in core/game/ uses three.js, so the match can run in any engine.
import { DATA } from './data.js';
import { apply, draft } from './numbers.js';
import { ranked } from './veterans.js';
import { FIGHTER, HALL, BAY } from '../base-airfield.js';
import { quicken } from './quick.js';
import { WAYS } from '../ways.js';
import { hypot } from '../exact.js';
const house = (name, id, sign, size) => ({
  name: [name, name],
  ids: ['usa-' + id, 'russia-' + id],
  sign,
  move: null,
  house: size,
  radius: hypot(...size) * 0.42,
  good: '',
  weak: 'Tanks and helicopters',
});
// walls and the like: pieces of a line that is drawn in one go (walls.js). piece: the length of one, in metres. tall:
// how high it stands. soft: soldiers get past. cover: the share of a hit that reaches a soldier behind it. Proposed
const fence = (name, id, piece, thick, tall) => ({
  name: [name, name],
  ids: ['usa-' + id, 'russia-' + id],
  sign: 'engineer',
  move: null,
  house: [thick, piece],
  radius: 1,
  piece,
  tall,
  makes: [],
  good: '',
  weak: 'Tanks and rockets',
});
export const TYPES = {
  tank: {
    name: ['M1A2 Abrams', 'T-90M'],
    ids: ['m1a2-abrams', 't-90m'],
    role: 'Tank',
    tracked: true,
    fells: true, // pushes trees over
    sign: 'armour',
    move: 'vehicle',
    radius: 3.6,
    good: 'Tanks, vehicles and buildings',
    weak: 'Helicopters and anti-tank teams',
  },
  carrier: {
    name: ['M2 Bradley', 'BMP-3'],
    ids: ['m2-bradley', 'bmp-3'],
    role: 'Infantry carrier',
    tracked: true,
    sign: 'mech',
    move: 'vehicle',
    radius: 3.3,
    good: 'Soldiers and light vehicles',
    weak: 'Tanks',
  },
  air: {
    name: ['Stryker SHORAD', 'Pantsir-S1'],
    ids: ['stryker-shorad', 'pantsir-s1'],
    role: 'Air defence',
    sign: 'air',
    move: 'vehicle',
    radius: 3.6,
    good: 'Helicopters',
    weak: 'Tanks and anti-tank teams',
  },
  // open: the crew sit in an open frame, so rifles and grenades hurt it. buggy: it drives in bends and never turns on
  // the spot
  scout: {
    name: ['Desert Patrol Vehicle', 'Chaborz M-3'],
    ids: ['dpv-buggy', 'chaborz-m3'],
    role: 'Scout buggy',
    sign: 'scout',
    move: 'vehicle',
    open: true,
    buggy: true,
    radius: 2.4,
    good: 'Finding the enemy, soldiers and supply trucks',
    weak: 'Tanks, carriers and anti-tank teams',
  },
  heli: {
    name: ['AH-64 Apache', 'Ka-52'],
    ids: ['ah-64-apache', 'ka-52'],
    role: 'Attack helicopter',
    sign: 'heli',
    move: 'air',
    radius: 9,
    helicopter: true,
    good: 'Tanks and vehicles',
    weak: 'Air defence',
  },
  // carries a squad and has no weapons in the battle: lift.js lands it
  lift: {
    name: ['UH-60M Black Hawk', 'Mi-8'],
    ids: ['uh-60-black-hawk', 'mi-8'],
    role: 'Transport helicopter',
    sign: 'heli',
    move: 'air',
    helicopter: true,
    radius: 9,
    // soldiers get in and out at its left door
    stand: [
      [0, -5],
      [0, -5],
    ],
    // open ground it needs, each way from its middle, for each side (lift.js). The Mi-8's rotor is the wider one
    clear: [9, 11],
    good: 'Flying a squad over the river',
    weak: 'Air defence, jets and anything that hits it while it is down',
  },
  // the fast insertion helicopters: smaller and quicker than a transport, and slow to show on radar (radarDelay in their
  // numbers). lift.js lands them too. Soldiers use both sides at once (army.js). bench: they sit outside, the Ka-226T's inside
  light: {
    name: ['MH-6M Little Bird', 'Ka-226T'],
    ids: ['mh-6-little-bird', 'ka-226t'],
    role: 'Insertion helicopter',
    sign: 'heli',
    move: 'air',
    helicopter: true,
    radius: 7,
    // the squad gathers behind it, and goes to both sides from there
    stand: [
      [-6, 0],
      [-6, 0],
    ],
    clear: [7, 7],
    doorTime: 0.5,
    good: 'Getting a squad somewhere before the enemy knows',
    weak: 'Anything that can shoot at it. One or two missiles bring it down',
  },
  squad: {
    name: ['Army Rangers', 'Motor Riflemen'],
    ids: ['army-ranger', 'motor-rifleman'],
    role: 'Rifle squad',
    sign: 'foot',
    move: 'soldier',
    radius: 3.4,
    good: 'Other soldiers',
    weak: 'Carriers and tanks',
  },
  rocket: {
    name: ['Javelin Team', 'Kornet Team'],
    ids: ['javelin-team', 'kornet-team'],
    role: 'Anti-tank team',
    sign: 'rocket',
    move: 'soldier',
    radius: 2.6,
    good: 'Tanks and vehicles',
    weak: 'Rifle squads and carriers',
  },
  // heals soldiers near it: the heals entry in its numbers, and heal.js
  medic: {
    name: ['Combat Medics', 'Field Medics'],
    ids: ['combat-medic', 'field-medic'],
    role: 'Medics',
    sign: 'medic',
    move: 'soldier',
    radius: 2.6,
    good: '',
    weak: 'Everything that shoots',
  },
  mg: {
    name: ['M249 Team', 'PKP Team'],
    ids: ['m249-team', 'pkp-team'],
    role: 'Machine gun team',
    sign: 'mg',
    move: 'soldier',
    radius: 2.6,
    good: 'Pinning soldiers down',
    weak: 'Vehicles, and more than one squad',
  },
  // one man, hard to spot: sniper.js
  sniper: {
    name: ['Sniper', 'SVDM Sniper'],
    ids: ['sniper', 'svdm-sniper'],
    role: 'Marksman, hard to spot',
    sign: 'sniper',
    move: 'soldier',
    radius: 1.2,
    good: 'Soldiers, from far away',
    weak: 'Vehicles, aircraft and anything close',
  },
  // planes. They live in the hangars of an airfield and never stop in the air: planes.js
  jet: {
    name: ['F-22 Raptor', 'Su-57'],
    ids: ['f-22-raptor', 'su-57'],
    role: 'Fighter jet',
    sign: 'jet',
    move: 'air',
    plane: true,
    radius: 9,
    good: 'Helicopters and planes',
    weak: 'Air defence, and anything while it stands on the ground',
  },
  giant: {
    name: ['AC-130 Ghostrider', 'Tu-95'],
    ids: ['ac-130', 'tu-95'],
    role: 'Heavy plane',
    sign: 'giant',
    move: 'air',
    plane: true,
    radius: 16,
    good: 'Everything on the ground',
    weak: 'Fighter jets and air defence',
  },
  // these two work and don't fight. An order to the whole army leaves them alone
  engineer: {
    name: ['Combat Engineers', 'Sappers'],
    ids: ['combat-engineer', 'sapper'],
    role: 'Engineers',
    cuts: true, // barbed wire: walls.js
    sign: 'engineer',
    works: true,
    move: 'soldier',
    radius: 2.6,
    good: 'Putting up buildings, and repairing buildings and vehicles',
    weak: "Everything. They can't fight",
  },
  truck: {
    name: ['HEMTT Supply Truck', 'KamAZ Supply Truck'],
    ids: ['hemtt', 'kamaz-6350'],
    role: 'Supply truck',
    sign: 'truck',
    works: true,
    move: 'vehicle',
    radius: 4,
    good: 'Bringing supplies home. With a load it can also follow the army, rearm it and repair vehicles',
    weak: "Everything. It can't fight",
  },
  // made at the war factory. becomes: the building it unpacks into, once
  post: {
    name: ['Mobile Command Post', 'Mobile Command Post'],
    ids: ['usa-command-post', 'russia-command-post'],
    role: 'Unpacks into a command centre',
    sign: 'post',
    works: true,
    move: 'vehicle',
    radius: 4.3,
    becomes: 'centre',
    good: 'Starting a second base',
    weak: "Everything. It can't fight",
  },
  // sent up by the base radar, and gone again after a while. spy: sees straight down past hills and houses, flies by
  // itself, and doesn't count towards the 100
  drone: {
    name: ['MQ-9 Reaper', 'Orion'],
    ids: ['mq-9-reaper', 'orion'],
    role: 'Spy drone',
    sign: 'drone',
    spy: true,
    works: true,
    move: 'air',
    radius: 9,
    good: '',
    weak: 'Air defence',
  },
  // buildings. house: length and width. power: made, or used when it is less than 0. makes: what comes out. door: how
  // far along and across the way out is, for each side.
  // needs: what has to stand first, in this order
  centre: {
    ...house('Command Centre', 'command-centre', 'hq', [20.1, 17.2]),
    role: 'Makes engineers',
    makes: ['engineer'],
    door: [
      [8, -1.2],
      [8, -1.4],
    ],
  },
  supply: {
    ...house('Supply Centre', 'supply-centre', 'supply', [23, 19.2]),
    role: 'Brings in supplies',
    makes: ['truck'],
    door: [
      [5.9, -1.9],
      [5.9, 0.95],
    ],
  },
  power: { ...house('Power Plant', 'power-plant', 'power', [20.1, 17.2]), role: 'Powers the base', makes: [] },
  barracks: {
    ...house('Barracks', 'barracks', 'barracks', [18, 19.6]),
    role: 'Makes soldiers',
    makes: ['squad', 'rocket', 'sniper', 'medic', 'mg', 'engineer', 'flags', 'rockets'],
    door: [
      [7, 0],
      [7, 0],
    ],
  },
  factory: {
    ...house('War Factory', 'war-factory', 'factory', [22.6, 19]),
    role: 'Makes vehicles',
    needs: ['barracks', 'power'],
    makes: ['tank', 'carrier', 'air', 'scout', 'post'],
    door: [
      [-1.5, -0.7],
      [-1.5, -0.7],
    ],
  },
  heliport: {
    ...house('Heliport', 'heliport', 'heliport', [44, 40]),
    role: 'Makes helicopters',
    needs: ['power'],
    makes: ['heli', 'lift', 'light'],
    door: [
      [2, -2.5],
      [2, -2.5],
    ],
  },
  // lane: where a vehicle stands while it is mended. front and back: ground kept open before and behind it, for driving in and out
  repair: {
    ...house('Repair Bay', 'repair-bay', 'repair', [19, 16.8]),
    role: 'Repairs vehicles',
    needs: ['factory'],
    makes: [],
    lane: [
      [-2, 0],
      [-2.6, -1.7],
    ],
    front: 20,
    back: 14,
  },
  // door: the doorway squads walk through, on the plan in unit.js
  hospital: {
    ...house('Field Hospital', 'hospital', 'hospital', [21, 19]),
    role: 'Heals soldiers',
    needs: ['barracks'],
    makes: [],
    one: true,
    door: [
      [6.7, -1.6],
      [3.3, -1.6],
    ],
  },
  // sends: what it sends up. one: a side can have only one
  radar: {
    ...house('Base Radar', 'base-radar', 'radar', [18, 15]),
    role: 'Sends up a spy drone',
    needs: ['barracks', 'power'],
    makes: [],
    sends: 'drone',
    one: true,
  },
  // what it can research is in research.js
  lab: {
    ...house('Research Centre', 'research-centre', 'lab', [22, 18]),
    role: 'Better armour and fences',
    needs: ['factory'],
    makes: ['artillery', ...['vehicles', 'infantry', 'aircraft', 'fences'].flatMap(l => [1, 2, 3].map(n => l + n))],
    one: true,
  },
  // only shoots at aircraft: airsite.js. most: how many a side can have
  sam: {
    ...house('Air Defence Site', 'air-defence-site', 'sam', [16.2, 13.9]),
    name: ['Patriot Site', 'S-400 Site'],
    role: 'Shoots down aircraft',
    needs: ['power'],
    makes: [],
    most: 3,
    good: 'Helicopters, planes and drones',
    weak: 'Soldiers, tanks and everything on the ground',
  },
  // buildings that soldiers go into (works.js). stand: where a squad lines up to get in, along and across, for each
  // side. arc: the least and the most angle from its front that they can shoot at. up: how high they shoot from.
  // hands: how many of the squad fire. blast: what reaches them of a shell or a missile.
  // rubble: seconds its wreck blocks the way
  bunker: {
    ...house('Bunker', 'bunker', 'bunker', [8.5, 7.5]),
    role: 'A squad shoots out of it',
    good: 'Holding ground against soldiers',
    makes: [],
    garrison: true,
    slits: true,
    noMissile: true,
    arc: [0, Math.PI],
    looks: Math.PI, // the side to point at the enemy: its slits, not its door
    up: 1.6,
    stand: [
      [6.6, -0.5],
      [6.6, -0.25],
    ],
    most: 4,
    blast: 0,
    rubble: 30,
  },
  // gun: it fires its own weapon. bareBack: no cover from behind. tip: how far up its gun goes, as height for distance.
  // crew: the soldiers it comes with. posts: where the men stand who are drawn: along, across and up. back: ground kept open behind it
  nest: {
    ...house('Machine Gun Nest', 'machine-gun-nest', 'nest', [5.8, 5.8]),
    role: 'Comes with a machine gun team',
    crew: 'mg',
    good: 'Soldiers',
    makes: [],
    garrison: true,
    gun: true,
    bareBack: true,
    arc: [0, Math.PI / 3],
    tip: 0.21,
    up: 1.4,
    stand: [
      [-5.5, 0],
      [-5.5, 0],
    ],
    posts: [
      [-0.45, 0, 0],
      [-1.5, -1.2, 0],
      [-1.5, 1.2, 0],
    ],
    most: 4,
    hands: 1,
    blast: 1,
    rubble: 0,
    back: 6,
  },
  antitank: {
    ...house('Anti-Tank Post', 'anti-tank-post', 'nest', [6.7, 6.8]),
    role: 'Comes with a missile team',
    crew: 'rocket',
    good: 'Tanks and other vehicles',
    weak: 'Soldiers, helicopters and anything behind it',
    makes: [],
    garrison: true,
    gun: true,
    bareBack: true,
    arc: [0, Math.PI / 3],
    tip: 0.36,
    up: 1.6,
    stand: [
      [-6, 0],
      [-6, 0],
    ],
    posts: [
      [-0.35, -0.55, 0.1],
      [-1.3, 0.1, 0.1],
      [-1.2, -1.1, 0.1],
    ],
    most: 4,
    hands: 1,
    blast: 1,
    rubble: 0,
    back: 6,
  },
  // warns: it tells its side when an enemy comes into sight
  tower: {
    ...house('Watch Tower', 'watch-tower', 'tower', [6.8, 6.2]),
    role: 'Sees far and warns of attacks',
    good: 'Seeing the enemy early',
    // it buys its weapons one after the other: spec() gives it those it has
    makes: ['arm'],
    garrison: true,
    warns: true,
    arc: [0, Math.PI],
    up: 8,
    stand: [
      [6, -0.35],
      [6, 0.9],
    ],
    posts: [
      [0.3, -0.6, 6.8],
      [0.3, 0.6, 6.8],
    ],
    most: 4,
    hands: 2,
    blast: 0.5,
    rubble: 15,
  },
  // mid: the middle of the ground it covers, on the plan in core/base-airfield.js. All of that ground is taken from the
  // start, so it can always grow. rough: how uneven the ground may be, in metres
  airfield: {
    ...house('Airfield', 'airfield', 'airfield', [98.6, 150.6]),
    mid: [13, -40],
    rough: 2.4,
    role: 'Makes and keeps planes',
    needs: ['factory'],
    makes: ['jet', 'giant', 'grow'],
  },
  // part: which numbers of its unit in data.js it takes, where one unit is more than one thing
  wall: { ...fence('Wall', 'walls', 4, 1, 3), role: 'Stops vehicles and soldiers' },
  gate: { ...fence('Gate', 'walls', 8, 1, 3.5), role: 'Opens for your own side', door: true, part: 'gate' },
  sandbags: {
    ...fence('Sandbags', 'walls', 4, 1, 1.2),
    role: 'Cover for soldiers',
    soft: true,
    cover: 0.5,
    part: 'sandbags',
  },
  // wire: soldiers get through it slowly, the enemy's vehicles roll it flat. Your own keep out of it
  wire: {
    ...fence('Barbed Wire', 'walls', 4, 1, 1.1),
    role: 'Slows soldiers down',
    weak: 'Vehicles roll it flat, engineers cut it',
    soft: true,
    barbed: true, // not `wire`: every piece of the walls has the numbers of the wire under that name
    part: 'wire',
  },
  // dug: soldiers of either side fight from inside. Vehicles get across, wheels only slowly
  trench: {
    ...fence('Trench', 'walls', 4, 4, 1),
    role: 'Soldiers fight from inside',
    weak: 'Grenades that land in it, aircraft',
    soft: true,
    dug: true,
    part: 'trench',
  },
  traps: {
    ...fence('Tank Traps', 'tank-traps', 10, 5, 1.2),
    role: 'Stops vehicles, not soldiers',
    soft: true,
    cover: 0.75,
  },
};
export const BUILDINGS = Object.keys(TYPES).filter(k => TYPES[k].house),
  FIGHTERS = Object.keys(TYPES).filter(k => TYPES[k].move && !TYPES[k].works);
// Money. Decided: there are two kinds. Supplies, shown in dollars, come from the caches by truck. Oil comes from the
// wells. Both stand at home and at important places on the map,
// and every well has to be captured, the one at home too. That takes 1 minute and pays a sum of oil at once, then 200
// again and again. Upgrades are bought once, for a whole side
// LEVELS: how the computer plays. think: seconds between its decisions. trucks: how many it keeps for each supply
// centre. wells: how many oil wells it goes for.
// first and gap: seconds before its first attack, and between attacks. send: how many units go the first time, and how
// many more each time after.
// wait: when they are not all there yet, how many times the gap it waits for them before it goes with what it has
// army: the most fighting units it keeps. spare: money it likes to hold back. It never cheats: it pays, builds, sees,
// moves and shoots by the same rules
const FIRST = JSON.stringify(DATA); // the numbers as they are in data.js, before any test numbers
export const original = () => JSON.parse(FIRST);
export const MONEY = {},
  UPGRADES = {},
  HIT = {},
  REARM = {},
  MEND = {},
  HOSPITAL = {},
  AID = {},
  SPY = {},
  STRIKE = {},
  PIN = {},
  VETERANS = {},
  CREW = {},
  LEVELS = {},
  SPECS = [{}, {}];
export let ROAD = 1,
  REVEAL = 1,
  REACH = 1,
  // vehicles are ROAD times as fast on a road. REVEAL: seconds a unit stays visible after it is last seen or fires at
  // you. REACH: how far from the command centre a side can build. UNPACK: seconds a mobile command post takes to become
  // a command centre
  UNPACK = 1;
// a unit whose crew has a rank is a little better: veterans.js
export const spec = u => {
  const all = SPECS[u.side][u.type],
    // a building that gets its weapons one by one has only the ones it has bought
    S = all?.arming ? all.arming[u.tier || 0] : all;
  return u.vet?.rank ? ranked(S, u.vet.rank) : S;
};
// puts the numbers in place. changes: test numbers from the tuning panel, on top of data.js. A match between two people must never use any
let CHANGES;
export let QUICK = false;
// quick: the next battle is a Quick battle (quick.js). Both stay as they were when left out
export function retune(changes = CHANGES, quick = QUICK) {
  const D = original(),
    bad = apply(D, (CHANGES = changes)),
    G = D.game;
  if ((QUICK = quick)) quicken(D);
  Object.assign(DATA, D);
  for (const [a, b] of [
    [MONEY, G.money],
    [UPGRADES, G.upgrades],
    [HIT, G.hit],
    [REARM, G.rearm],
    [MEND, G.repair],
    [HOSPITAL, G.hospital],
    [AID, G.aid],
    [SPY, G.drone],
    [STRIKE, G.strike],
    [PIN, G.pin],
    [VETERANS, G.veterans],
    [CREW, G.crew],
    [LEVELS, G.levels],
  ])
    Object.assign(a, b);
  ROAD = G.road;
  REVEAL = G.reveal;
  REACH = G.reach;
  UNPACK = G.unpack;
  for (const side of [0, 1])
    for (const [k, T] of Object.entries(TYPES)) {
      const n = D.units[T.ids[side]],
        S = (SPECS[side][k] ||= {});
      Object.assign(S, T, n, { weapons: (n.weapons || []).filter(w => w.on) }, T.part && n[T.part]);
      S.bench = WAYS[T.ids[side]]?.kind === 'bench';
      if (T.makes?.includes('arm'))
        S.arming = [...S.weapons, null].map((_, i, all) => ({
          ...S,
          arming: null,
          all: all.length - 1,
          weapons: S.weapons.slice(0, i),
        }));
    }
  // The hangars of an airfield are units of their own (hangars.js). Nobody builds or draws one by itself. So they are
  // found by name, but stay out of every list of kinds
  const unlisted = (o, k, value) => Object.defineProperty(o, k, { configurable: true, value });
  for (const [k, name, size, step, time] of [
    ['hangar', 'Hangar', [FIGHTER.x[1] - FIGHTER.x[0], BAY - 1], 0, 30],
    ['hall', 'Big hall', [HALL.front - HALL.back, HALL.half * 2], 3, 60],
  ]) {
    unlisted(TYPES, k, { ...house(name, 'airfield', 'airfield', size), shed: true });
    for (const side of [0, 1]) {
      const F = SPECS[side].airfield;
      unlisted(SPECS[side], k, {
        ...TYPES[k],
        ids: F.ids,
        role: name,
        weak: F.weak,
        health: F[k],
        armour: F.armour,
        cost: F.upgrades[step].price / 2,
        time,
        power: 0,
        sight: 0,
        weapons: [],
        makes: [],
      });
    }
  }
  // The man who gets out of a lost vehicle, and the pilot of an aircraft (crews.js). Nobody makes one, so they are left out
  // of the lists as well. takes: how what he can take over moves. drawn: the soldier who is drawn for him, until there
  // are models of a crewman and a pilot
  const { squad } = TYPES;
  for (const [k, name, takes, what] of [
    ['crewman', 'Crewman', 'vehicle', 'vehicle'],
    ['pilot', 'Pilot', 'air', 'aircraft'],
  ]) {
    unlisted(TYPES, k, {
      ...squad,
      name: [name, name],
      role: `He lost his ${what}`,
      radius: 1.2,
      good: '',
      weak: 'Everything that shoots',
      takes,
      drawn: 'squad',
    });
    for (const side of [0, 1]) {
      const { upgrades, refill, note, ...man } = D.units[squad.ids[side]];
      unlisted(SPECS[side], k, {
        ...TYPES[k],
        ...man,
        men: 1,
        cost: 0,
        time: 0,
        health: CREW.health,
        speed: CREW.speed,
        sight: CREW.sight,
        weapons: [
          {
            name: 'Pistol',
            kind: 'bullet',
            on: true,
            range: CREW.range,
            reload: CREW.reload,
            velocity: 350,
            damage: { heavy: 0, light: 0, foot: CREW.damage, air: 0, house: 0 },
            carried: 45,
            ready: 15,
            change: 2,
          },
        ],
      });
    }
  }
  return bad;
}
retune(typeof localStorage === 'undefined' ? {} : draft().on ? draft().changes : {});
export const MOST = 100; // units for each side. Decided. A squad counts as one
export const QUEUE = 5; // how many one building can have waiting
export const CLEAR = 8; // metres kept open in front of every door
export const DT = 0.1; // the match moves on in steps this long, in seconds, however fast the screen draws
// metres along the river and ahead, seen from the American side. The other side is the same turned half way round
// Decided: nobody starts with any units. Everything is made in a building
export const START = { centre: [[0, -870]] };
