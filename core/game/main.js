// The game: the main menu over the live map, then a battle on it. It joins the match (numbers), the army and effects
// (drawing) and the player's hands.
import { engineOff, hasEngine, hasLights } from './stealth.js';
import * as THREE from 'three';
import { makeStage, reach, mix } from '../map/river/stage.js';
import { shining } from './lamps.js';
import { stand, spot, height, SIZE } from '../map/river/land.js';
import { skin } from '../map/skin.js';
import {
  TYPES,
  SPECS,
  spec,
  retune,
  LEVELS,
  UPGRADES,
  BUILDINGS,
  MONEY,
  MEND,
  HOSPITAL,
  MOST,
  UNPACK,
  SPY,
  STRIKE,
  REARM,
  DT,
} from './rules.js';
import { rankName, rankMark, scaled } from './veterans.js';
import { DATA } from './data.js';
import { PLACE, draft, price } from './numbers.js';
import { fits, lacks, done, item, alone, GROWN } from './base.js';
import { ruins, rebuildPrice } from './hangars.js';
import { siteWords } from './airsite.js';
import { STANCES, stanceOf, stands } from './stance.js';
import { riders, carries, boarders } from './cabin.js';
import { enters, houseAt } from './houses.js';
import { makeTeams, join, free, same } from './teams.js';
import { choice } from './crews.js';
import { based, onGround, BIG } from './planes.js';
import { SMALL, LARGE, STOPS } from './duty.js';
import { SHAPES, choices as shapesFor } from './formation.js';
import { makeShapes } from './shapes.js';
import { makeWatching, SIDES } from './watching.js';
import { QUEUES } from './queue.js';
import { says } from './aid.js';
import { riverMatch, forces } from './river.js';
import { step, order as obey, alive, visible, shows, men, spawn, facing } from './match.js';
import { stance } from './sniper.js';
import { makeEnemy } from './enemy.js';
import { foeFacts } from './foe.js';
import { placeFacts } from './place.js';
import { GROUPS, engineersNext, groupOf, short } from './shop.js';
import { least, full, restock } from './ammo.js';
import { worn, guest } from './repair.js';
import { wounded, patients } from './heal.js';
import { drawn as sighted } from './works.js';
import { unready, busy, share } from './drone.js';
import { unarmed, loadedShare } from './barrage.js';
import { makeBattery } from './battery.js';
import { lineOf, next, role, armourLevel } from './research.js';
import { locked, fittable, unfit } from './kit.js';
import { makeEffects } from './effects.js';
import { makeHud } from './hud.js';
import { record, watch, load as open, download, numbers } from './replay.js';
import { openBugForm } from './report.js';
import { story } from './endchart.js';
import { clock } from './history.js';
import { plan } from './walls.js';
import { makeWallView } from './wallview.js';
import { makeLobby } from './lobby.js';
import { loading } from './loading.js';
import { CHALLENGES, take, progress } from './challenges.js';
import { makeChallenges, ending } from './challenge-view.js';
import { lead } from './lesson.js';
import { makeSaves } from './save.js';
import { makeSound, showCredits } from './sound.js';
const $ = i => document.getElementById(i),
  all = (q, o = document) => [...o.querySelectorAll(q)],
  Q = new URLSearchParams(location.search),
  still = Q.has('still'),
  touch = matchMedia('(pointer:coarse)').matches;
const kept = (() => {
    try {
      return JSON.parse(localStorage.getItem('generals') || '{}');
    } catch {
      return {};
    }
  })(),
  set = {
    graphics: 'auto',
    sound: 'normal',
    speed: '1',
    edge: 'on',
    light: 'day', // of the next battle
    side: 0,
    level: 'normal',
    length: 'normal',
    duel: ['normal', 'normal'], // how strong the two computer players are that somebody watches
    ...kept,
  },
  keep = () => {
    try {
      localStorage.setItem('generals', JSON.stringify(set));
    } catch {}
  };
if (!LEVELS[set.level]) set.level = 'normal';
set.duel = [0, 1].map(i => (LEVELS[set.duel?.[i]] ? set.duel[i] : 'normal'));
set.side = set.side ? 1 : 0;
const LOW = Q.has('low') || (!Q.has('high') && (set.graphics === 'low' || (set.graphics === 'auto' && touch)));
let floor = stand,
  cardKey = '',
  mode = 'menu',
  stage = null,
  army,
  wallView,
  battery,
  fx,
  hud,
  match = null,
  think = null,
  fighting = false, // a real battle. Not the tanks behind the menu
  line = null, // a battle between people: online.js
  side = 0,
  chosen = new Set(),
  eyed = null, // whose panel is open: {unit: an enemy's id} or {site: the number of a cache or well}
  waiting = false,
  asked = false, // the map is on its way
  ended = 0,
  tape = null, // saves this battle, or plays a saved one: replay.js
  shown = null, // the saved battle that is being watched, or {duel}: two computer players, and how strong each is
  real = null, // the battle itself. match is the same, except in a duel: then it is a copy to look at, without fog
  trial = ''; // the challenge that was picked: challenges.js
// a gate and sandbags are parts of the model of the walls, so they have pictures of their own
const sound = makeSound({ level: () => set.sound, low: LOW, mute: () => ($('nosound').hidden = false) }),
  // the player's own orders, with their sound
  order = (m, by, o) => (sound.order(o), obey(m, by, o));
const pic = T => T.ids[side] + (T.part ? '-' + T.part : '');
const setMode = m => {
  if (m === 'load') fetchMap();
  document.body.dataset.mode = mode = m;
};

// ---------- the menu. Keys come from data.js, where the tuning panel changes them
const KEY = a => DATA.keys.battle[a],
  cap = a => ({ ' ': 'Space', '': 'no key' })[KEY(a)] ?? KEY(a).toUpperCase();
const HOW = () => [
  [
    'Look round',
    `${cap('turnLeft')} and ${cap('turnRight')}, or drag with the right button. With units selected, hold Alt as well`,
    'Turn two fingers',
  ],
  [
    'Move the camera',
    `${cap('up')} ${cap('left')} ${cap('down')} ${cap('right')}, the arrow keys, or the screen edge`,
    'Drag one finger',
  ],
  ['Zoom', 'Mouse wheel', 'Pinch'],
  ['Select a unit', 'Click it. Hold Shift to add more', 'Tap it'],
  [
    'Look at an enemy, a cache or an oil well',
    'Click it. A panel at the top right tells you about it',
    'Tap it. Units you have selected also fire at an enemy',
  ],
  ['Select a group', 'Drag a box round it', 'Tap Box, then drag'],
  ['All of one kind', 'Double click one', 'Double tap one'],
  ['Your whole army', cap('army'), 'Army'],
  [
    'Build',
    `${cap('build')}, then pick a group and a building, and click the ground. ${cap('turn')} turns it`,
    'Build, pick a group and a building, tap the ground, then Build here',
  ],
  ['Make units', 'Click a building, then a picture', 'Tap a building, then a picture'],
  ['Meeting point for new units', 'Click a building, then right click the ground', 'Tap a building, then Meet here'],
  ['Fetch supplies', 'Trucks do it by themselves. Right click a cache to change it', 'Pick a truck, then tap a cache'],
  [
    'A truck for your army',
    `Right click one of your units with a truck, or press ${cap('guard')}. It follows, hands out ammunition and repairs vehicles until its load is used up`,
    'Pick a truck, then Follow, then tap a unit. It hands out ammunition and repairs vehicles until its load is used up',
  ],
  [
    'Take an oil well',
    'Buy it at the barracks, then right click the well with a rifle squad',
    'Buy it at the barracks, then tap the well with a rifle squad',
  ],
  [
    'Give a rifle squad rockets',
    'Unlock them at the barracks. Then click a squad and the rocket card. Each squad pays for its own',
    'Unlock them at the barracks. Then tap a squad and the rocket card. Each squad pays for its own',
  ],
  [
    'Better armour',
    'Build a research centre after the war factory. Click it, then a picture. It counts for your whole side',
    'Build a research centre after the war factory. Tap it, then a picture. It counts for your whole side',
  ],
  ['Repair a building', 'Right click it with engineers', 'Tap it with engineers'],
  [
    'Repair a vehicle where it is',
    'Right click it with engineers. A repair bay is quicker',
    'Tap it with engineers. A repair bay is quicker',
  ],
  ['A stuck tank', 'Its track is broken. Right click it with engineers', 'Its track is broken. Tap it with engineers'],
  [
    'Repair a vehicle',
    'Select it, then right click a repair bay, or press Repair',
    'Select it, then tap a repair bay, or Repair',
  ],
  [
    'Heal soldiers',
    'Medics heal whoever stands near. Right click a field hospital with soldiers, or press Heal',
    'Medics heal whoever stands near. Tap a field hospital with soldiers, or Heal',
  ],
  ['Move', 'Right click the ground', 'Tap the ground'],
  [
    'Fire at an enemy',
    'Right click it. They fire from where they stand, or move until nothing is in the way. Too far away, the shots fall short',
    'Tap it. They fire from where they stand, or move until nothing is in the way. Too far away, the shots fall short',
  ],
  [
    'Fire at a building',
    'One of your units has to see it at that moment: the one that fires, a scout, a watch tower or a spy drone',
    'One of your units has to see it at that moment: the one that fires, a scout, a watch tower or a spy drone',
  ],
  [
    'Sell a building',
    `Click it, then Sell, twice. It takes ${MONEY.selling} seconds and pays part of the price. Keep it stops the sale`,
    `Tap it, then Sell, twice. It takes ${MONEY.selling} seconds and pays part of the price. Keep it stops the sale`,
  ],
  ['Move, but stop to fight', `${cap('attack')}, then click the ground or an enemy`, 'Attack, then tap'],
  [
    'Look at a place from above',
    'Click the base radar, then the drone, then a place on the map, big or small',
    'Tap the base radar, then the drone, then a place on the map, big or small',
  ],
  [
    'Start a second base',
    'Click a mobile command post, then Unpack, then the ground. It unpacks once',
    'Tap a mobile command post, then Unpack, then the ground. It unpacks once',
  ],
  [
    'Pin soldiers down',
    'A machine gun team that stands still pins the soldiers it fires at. They cannot shoot or move',
    'A machine gun team that stands still pins the soldiers it fires at. They cannot shoot or move',
  ],
  ['Get a pinned squad out', `${cap('retreat')}, or press Retreat. It runs home`, 'Retreat. It runs home'],
  [
    'Choose the way they face',
    'Right click where they go, keep the button down and drag. They look that way when they get there',
    'Needs a mouse',
  ],
  [
    'Turn a building',
    `Hold the button down where it goes and drag, or press ${cap('turn')}. Hold Shift to place several`,
    'Turn',
  ],
  [
    'What units do by themselves',
    `${cap('stance')} changes the stance. Aggressive: they go after every enemy. Defensive: only near their place. Hold ground: they fire but stay. Hold fire: they wait for your order`,
    'Stance changes it. Aggressive: they go after every enemy. Defensive: only near their place. Hold ground: they fire but stay. Hold fire: they wait for your order',
  ],
  ['Stay and hold', cap('hold'), 'Hold'],
  ['Stop', cap('stop'), 'Stop'],
  [
    'Get more ammunition',
    `${cap('rearm')} sends the selected units to the nearest place. Helicopters land by themselves when they are empty`,
    'Rearm. Helicopters land by themselves when they are empty',
  ],
  [
    'Give several orders in a row',
    'Hold Shift and right click. Each order waits until the one before it is finished',
    'More orders, then tap one place after another. Each order waits until the one before it is finished',
  ],
  [
    'Move in formation',
    `Press Formation and choose from the small pictures, or ${cap('shape')} for the next one. They form up and keep together, at the speed of the slowest. Trucks, medics and air defence stay inside or behind. Spread out loses less to artillery`,
    'Formation changes it: free, line, column or wedge. They keep together, at the speed of the slowest',
  ],
  [
    'Patrol',
    `${cap('patrol')}, then click two points. Hold Shift to add more stops, and let go to start`,
    'Patrol, then tap two points. With More orders on, tap as many as you like and press Patrol again',
  ],
  [
    'Circle an area',
    `${cap('circle')}, click the middle, then click how far out`,
    'Circle, tap the middle, then tap how far out',
  ],
  [
    'Guard',
    `${cap('guard')}, then click a place, a building or one of your units`,
    'Guard, then tap a place, a building or one of your units',
  ],
  [
    'Get into a carrier or helicopter',
    `Right click it with soldiers selected, or press ${cap('load')}`,
    'Select soldiers, then Load',
  ],
  [
    'A crew that got out',
    'Only crews with a rank can. Right click one of your vehicles with the man, or an aircraft with a pilot: it gets his rank. A carrier can fetch him',
    'Only crews with a rank can. Pick the man, then tap one of your vehicles, or an aircraft for a pilot: it gets his rank. A carrier can fetch him',
  ],
  ['Get out', cap('unload'), 'Select the carrier, helicopter or building, then Unload'],
  [
    'Planes',
    `Click the airfield, then a plane. It takes off when you give it an order. ${cap('home')} calls it back`,
    'Tap the airfield, then a plane. It takes off when you give it an order. Return calls it back',
  ],
  [
    'Groups',
    'Ctrl and 1 to 9 saves what is selected. The number selects it again, and pressed twice goes there. Shift and the number adds to it',
    'Select units and tap New group. Tap its button to select it again, and once more to go there. Hold it to save other units, or the same ones to remove the group',
  ],
  [
    'Watch a battle',
    'In the main menu: two computer players, or a battle you saved. Click a unit and press Follow',
    'In the main menu: two computer players, or a battle you saved. Tap a unit, then Follow',
  ],
  ['Pause', 'Escape', 'The two bars, top left'],
  ['Look something up', `${cap('wiki')} opens the wiki over the battle`, 'Pause, then Wiki'],
];
const teach = () => {
  $('pturn').querySelector('kbd').textContent = cap('turn');
  $('howto').innerHTML =
    '<ul>' +
    HOW()
      .map(
        ([a, m, t]) =>
          `<li class="mouse"><b>${a}</b><span>${m}</span></li>` +
          (t ? `<li class="touch"><b>${a}</b><span>${t}</span></li>` : ''),
      )
      .join('') +
    '</ul>';
};
teach();
let panel = 'home',
  from = 'menu';
function show(p) {
  if (p === 'back') {
    if (from === 'pause') {
      from = 'menu';
      panel = 'home';
      setMode('play');
      $('menu').style.cssText = '';
      $('paused').hidden = false;
      $('resume').focus();
      return;
    }
    p = 'home';
  }
  panel = p;
  document.body.dataset.panel = p;
  $('refused').textContent = '';
  // the map is large, so it comes once it is clear that somebody wants to play
  if (['setup', 'friends', 'lobby', 'watching'].includes(p)) fetchMap();
  if (p === 'credits') showCredits($('credited'));
  for (const s of all('#menu section')) s.hidden = s.id !== p;
  const first = $(p).querySelector('button:not(#learn),a');
  if (p !== 'home' || document.activeElement !== document.body) first?.focus({ preventScroll: true });
}
for (const b of all('[data-go]')) b.onclick = () => show(b.dataset.go);
const radio = (box, on) => {
  for (const b of all('[role=radio]', box)) {
    const v = on(b);
    b.setAttribute('aria-checked', v);
    b.tabIndex = v ? 0 : -1;
  }
};
// arrow keys move inside a set of choices, as screen readers expect
for (const b of all('[role=radiogroup]'))
  b.addEventListener('keydown', e => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!k) return;
    const r = all('[role=radio]', b),
      n = r[(r.indexOf(document.activeElement) + k + r.length) % r.length];
    n.click();
    n.focus();
    e.preventDefault();
  });
$('levels').innerHTML = Object.entries(LEVELS)
  .map(([k, l]) => `<button role="radio" data-level="${k}">${l.name}</button>`)
  .join('');
for (const p of all('[data-duel-side]')) {
  p.innerHTML = Object.entries(LEVELS)
    .map(([k, l]) => `<button role="radio" data-v="${k}">${l.name}</button>`)
    .join('');
  for (const b of all('button', p))
    b.onclick = () => {
      set.duel[p.dataset.duelSide] = b.dataset.v;
      keep();
      paint();
    };
}
const paint = () => {
  for (const s of all('.sides')) radio(s, b => +b.dataset.side === set.side);
  radio($('levels'), b => b.dataset.level === set.level);
  for (const p of all('[data-duel-side]')) radio(p, b => b.dataset.v === set.duel[p.dataset.duelSide]);
  $('lnote').textContent = LEVELS[set.level].note + '.';
  $('qnote').hidden = set.length !== 'quick';
  $('qnote').textContent = 'Quick: more money, faster building and weaker buildings.';
  for (const p of all('[data-set]')) radio(p, b => b.dataset.v === set[p.dataset.set]);
};
paint();
for (const b of all('[data-side]'))
  b.onclick = () => {
    set.side = +b.dataset.side;
    keep();
    paint();
    fly();
  };
for (const b of all('[data-level]'))
  b.onclick = () => {
    set.level = b.dataset.level;
    keep();
    paint();
  };
for (const p of all('[data-set]'))
  for (const b of all('button', p))
    b.onclick = () => {
      const k = p.dataset.set,
        was = set[k];
      set[k] = b.dataset.v;
      keep();
      paint();
      if (k === 'graphics' && was !== set[k]) {
        if (from === 'pause') $('gnote').textContent = 'The new setting starts next time you open the game.';
        else location.reload();
      }
    };
show('home');
// the camera circles the parked tanks of the side you picked
const tall = () => innerWidth < innerHeight;
let drift = 0;
function pose() {
  const g = set.side ? -1 : 1,
    yaw = (set.side ? -Math.PI / 4 : Math.PI * 0.75) + 0.98 + Math.sin(drift * 0.06) * 0.24,
    zoom = tall() ? 0.655 : 0.69,
    off = tall() ? 0 : reach(zoom) * 0.33,
    [x, z] = spot(9 * g, -690 * g);
  return { x: x - Math.cos(yaw) * off, z: z + Math.sin(yaw) * off, yaw, zoom, pit: tall() ? 0.05 : -0.12 };
}
const near = (a, b) => {
  while (a - b > Math.PI) a -= 2 * Math.PI;
  while (b - a > Math.PI) a += 2 * Math.PI;
  return a;
};
function fly() {
  if (stage && mode === 'menu') fast = 2.6;
}
let fast = 0;

// ---------- starting and ending a battle
// tanks to look at behind the menu. A battle starts without them
const PARADE = {
  tank: [
    [9, -690],
    [-9, -690],
    [9, -672],
    [-9, -672],
    [27, -681],
    [-27, -681],
  ],
  carrier: [
    [14, -712],
    [-14, -712],
    [33, -712],
  ],
};
function parade() {
  real = match = riverMatch({ army: forces(PARADE) });
  stage?.night.set(false);
  stage?.map.parts.plants?.userData.mow?.();
  think = null;
  fighting = false;
  unmown.clear();
  unfelled.clear();
  side = set.side;
  army.bind(match);
  fx.clear();
  hud.clear();
  chosen.clear();
  eyed = null;
}
$('start').onclick = () => startAs('');
$('learn').onclick = () => startAs('first');
const listChallenges = makeChallenges($('trials'), startAs);
function startAs(id) {
  trial = id;
  if (!stage) {
    waiting = true;
    setMode('load');
    return;
  }
  begin();
}
let seeds = 0,
  haste = 1,
  asleep = false;
// file: a saved battle to watch instead of playing one. net: a battle between people, {line, side, quick, night}
// back: the battle that was kept when the page was closed: save.js
function begin(seed = Q.get('seed') || `${Date.now()}-${seeds++}`, file = null, net = null, back = null) {
  set.played = true; // next time the map comes at once, because the browser has most of it
  keep();
  const old = file || back?.file;
  waiting = false;
  if (line && !net) offline();
  line = net?.line ?? null;
  shown = file;
  tape = null;
  if (old) seed = old.seed;
  side = net ? net.side : old ? old.side : set.side;
  const goal = net ? '' : old ? old.challenge : trial,
    level = old ? old.level : CHALLENGES[goal]?.level || set.level;
  retune(
    line ? keysOnly() : undefined,
    net ? net.quick : old ? old.quick : goal ? !!CHALLENGES[goal].quick : set.length === 'quick',
  );
  real = match = back?.match || riverMatch({ seed });
  // day or night is chosen before a battle, like Quick: it is part of the battle, the same for everybody in it, and it
  // never changes on the way. Challenges are by day
  real.night = net ? !!net.night : old ? !!old.night : !goal && set.light === 'night';
  stage.night.set(real.night);
  // everything in it is the same thing, only "unveiled" is its own
  if (file?.duel) match = Object.assign(Object.create(real), { unveiled: true });
  if (goal && !match.challenge) take(match, goal, side);
  $('goal').hidden = !goal;
  document.body.toggleAttribute('data-lesson', !!CHALLENGES[goal]?.lesson);
  match.seed = seed;
  stage.map.parts.plants?.userData.mow?.();
  unmown.clear();
  unfelled.clear();
  laying = null;
  place.hidden = true;
  tip = '';
  // in a battle between people nobody is played by the computer
  think = net || file?.format === 2 ? null : back?.think || (!file?.duel && makeEnemy(match, 1 - side, level));
  if (file?.duel) {
    const two = file.duel.map((l, s) => makeEnemy(real, s, l));
    think = () => two.forEach(f => f());
  }
  fighting = true;
  army.bind(match);
  dry = warned = held = praised = lockTold = -99;
  fx.clear();
  hud.clear();
  chosen = new Set();
  eyed = null;
  cardKey = '';
  groups.length = 0;
  shape = 'free';
  spread = false;
  shapes.close();
  mood = null;
  ended = 0;
  lag = 0;
  haste = 1;
  asleep = false;
  tuned();
  tape =
    back?.tape ||
    (file?.duel
      ? null
      : file
        ? watch(match, file)
        : record(match, net ? { seed, side, both: true } : { seed, side, level }));
  // turns that arrive while the tab is hidden run the battle themselves
  if (line) line.drive = runTurn;
  document.body.toggleAttribute('data-watch', !!file);
  document.body.toggleAttribute('data-duel', !!file?.duel);
  $('haste').textContent = 'Speed × 1';
  for (const p of all('[data-saved]')) p.textContent = '';
  mouse.mode = '';
  const g = side ? -1 : 1,
    [x, z] = spot(0, -858 * g),
    t = stage.t,
    v = stage.v;
  Object.assign(t, { x, z, yaw: side ? Math.PI : 0, pit: 0, zoom: 0.44 });
  v.yaw = near(v.yaw, t.yaw);
  $('end').hidden = $('paused').hidden = true;
  setMode('play');
  document.activeElement?.blur();
  chosen = new Set(match.units.filter(u => u.side === side && u.type === 'centre').map(u => u.id));
  sound.bind(match, side, chosen);
  if (file?.duel) {
    chosen.clear();
    Object.assign(t, { x: 0, z: 0, zoom: 0.62 });
    watching.start();
  } else watching.stop();
  tell(
    file
      ? file.duel
        ? 'Two computer players. Click a unit and press Follow'
        : 'Watching a saved battle'
      : back
        ? 'Your battle goes on'
        : CHALLENGES[goal]?.lesson
          ? ''
          : CHALLENGES[goal]?.name || 'Build your base, then destroy theirs',
  );
  if (!back) return;
  for (const u of back.placed) mow(u);
  match.woods.down.forEach((d, t) => d && unfelled.set(t, t * 2.4));
  Object.assign(t, back.view?.eye);
  groups.push(...(back.view?.groups || []));
  // "Play again" and a bug report mean this kind of battle
  trial = goal || '';
  Object.assign(
    set,
    goal ? { side } : { side, level, length: old.quick ? 'quick' : 'normal', light: old.night ? 'night' : 'day' },
  );
  paint();
  if (document.hidden) pause(true);
}
// stop: why a battle ends before anyone has won, and head: the large word over it
function finish(stop = '', head = '') {
  saves.save();
  if (line) {
    lobby.over();
    $('paused').hidden = true;
    sheet();
    $('menu').style.cssText = '';
    from = 'menu';
  }
  const won = !stop && match.over.winner === side,
    lost = !stop && match.over.winner === 1 - side,
    e = $('end');
  e.style.backgroundImage = stop
    ? ''
    : `linear-gradient(90deg,#0e0b08c0,#0e0b0820 70%),url(assets/ui/${won || shown?.duel ? 'victory' : 'defeat'}.webp)`;
  const duel = !!shown?.duel;
  $('eh').textContent =
    head ||
    (duel
      ? match.over.winner === null
        ? 'Draw'
        : `${SIDES[match.over.winner]} wins`
      : stop
        ? 'Replay over'
        : won
          ? 'Victory'
          : lost
            ? 'Defeat'
            : 'Draw');
  $('again').textContent = duel ? 'Watch another' : shown ? 'Watch again' : 'Play again';
  for (const b of all('#end [data-save]')) b.hidden = !!shown;
  $('why').textContent = duel
    ? match.over.winner === null
      ? 'Both sides fell at the same moment.'
      : `${SIDES[1 - match.over.winner]} has no buildings left.`
    : stop
      ? stop
      : match.challenge
        ? ending(match, tape.spoilt, !!shown)
        : match.over.left
          ? won
            ? 'The enemy left.'
            : 'You left.'
          : won
            ? 'Every enemy building is destroyed.'
            : lost
              ? 'You have no buildings left.'
              : 'Both sides fell at the same moment.';
  $('stats').innerHTML = [
    ['Time', clock(match.over?.t ?? match.t)],
    [duel ? 'Lost by Russia' : 'Enemies destroyed', match.lost[1 - side]],
    [duel ? 'Lost by the USA' : 'Lost', match.lost[side]],
    ['Supplies brought in', '$' + Math.round(match.sides[side].earned - MONEY.start).toLocaleString('en')],
    ['Oil pumped', Math.round(match.sides[side].pumped - MONEY.oil).toLocaleString('en')],
  ]
    .map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`)
    .join('');
  $('story').innerHTML = story(match, side);
  watching.stop();
  e.hidden = false;
  setMode('over');
  // a phone screen is shorter than all of it, and must not jump past the top
  $('again').focus({ preventScroll: true });
  // both panels, or the last battle's scrolling hides the sentence
  e.firstChild.scrollTop = $('story').scrollTop = 0;
}
// the line to the other players is given up, and the test numbers of this browser count again
function offline() {
  lobby.drop();
  line = null;
  tuned();
}
const leave = () => {
  saves.save();
  if (line) offline();
  $('end').hidden = $('paused').hidden = true;
  from = 'menu';
  tape = shown = null;
  document.body.removeAttribute('data-watch');
  document.body.removeAttribute('data-duel');
  watching.stop();
  parade();
  listChallenges();
  setMode('menu');
  show('home');
  fast = 2.6;
};
$('again').onclick = () => {
  if (!line) return begin(undefined, shown?.duel ? { ...shown, seed: fresh() } : shown);
  leave();
  show('friends');
};
// saved battles: "Save this battle" and "Watch a battle"
for (const b of all('[data-save]'))
  b.onclick = async () => {
    const note = b.closest('[role=dialog]').querySelector('[data-saved]');
    try {
      const when = new Date().toISOString().slice(0, 16).replace(/\W/g, '-');
      download(await tape.save(), `generals-battle-${when}.json`);
      note.textContent = 'Saved with your downloads. To see it again, choose "Watch a battle".';
    } catch (e) {
      note.textContent = e.message;
    }
  };
const fresh = () => `duel-${Date.now()}-${seeds++}`;
$('saved').onclick = () => $('file').click();
$('duel').onclick = () => {
  const two = {
    duel: [...set.duel],
    seed: fresh(),
    side: 0,
    quick: set.length === 'quick',
    night: set.light === 'night',
  };
  if (stage) return begin(undefined, two);
  waiting = two;
  setMode('load');
};
$('file').onchange = async e => {
  const [f] = e.target.files;
  e.target.value = '';
  if (!f) return;
  try {
    const file = await open(f);
    if (stage) return begin(undefined, file);
    waiting = file;
    setMode('load');
  } catch (err) {
    // an Error from the reader of the file is in words for the player. Anything else is not
    if (err.name !== 'Error') console.error(err);
    $('refused').textContent = err.name === 'Error' ? err.message : "That file is broken, so it can't be watched.";
  }
};
$('haste').onclick = e => {
  haste = haste < 8 ? haste * 2 : 1;
  e.currentTarget.textContent = `Speed × ${haste}`;
  e.currentTarget.blur();
};
$('tomenu').onclick = leave;
$('quit').onclick = () => (line ? lobby.quit() : leave());
const pause = on => {
  if (mode !== 'play' || match.over) return;
  for (const p of all('[data-saved]')) p.textContent = '';
  $('paused').hidden = !on;
  line?.pause(on); // for everybody
  if (on) lobby.paused();
  if (on) saves.save();
  if (on) $('resume').focus();
};
$('pause').onclick = () => pause(true);
$('resume').onclick = () => pause(false);
$('bug').onclick = () =>
  openBugForm({
    ...set,
    side,
    level: line
      ? 'none, played with friends'
      : match.challenge
        ? `${LEVELS[CHALLENGES[match.challenge.id].level].name}, challenge: ${CHALLENGES[match.challenge.id].name}`
        : LEVELS[set.level].name,
    quick: match.quick,
    night: !!match.night,
    seed: match.seed,
    time: match.t,
    low: LOW,
  });
for (const b of all('[data-pause]'))
  b.onclick = () => {
    $('paused').hidden = true;
    from = 'pause';
    show(b.dataset.pause);
    $('menu').style.cssText = 'opacity:1;visibility:visible;background:#17130ed0';
    setMode('panel');
  };
const running = () => mode === 'play' && $('paused').hidden && $('sheet').hidden;
// the wiki and the tuning panel open over the battle, which waits. They are the same pages as outside the game
const sheet = (page, hash = '') => {
  const s = $('sheet');
  s.querySelector('iframe')?.remove();
  s.hidden = !page;
  if (!page) {
    window.focus();
    if ($('paused').hidden) document.activeElement?.blur();
    else $('resume').focus();
    return;
  }
  keys.clear();
  const f = document.createElement('iframe');
  f.title = page === 'wiki' ? 'Wiki' : 'Tuning';
  f.src = `${page}.html?in${hash}`;
  s.prepend(f);
  f.onload = () => {
    f.contentWindow.focus();
    f.contentWindow.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !e.defaultPrevented) sheet();
    });
  };
};
$('sheet').querySelector('button').onclick = () => sheet();
// more cards than fit: the mouse wheel slides them sideways
$('cards').addEventListener('wheel', e => (e.currentTarget.scrollLeft += e.deltaY), { passive: true });
for (const b of all('[data-sheet]')) b.onclick = () => sheet(b.dataset.sheet, about());
// the page about what is selected
const about = () => {
  const u = match && [...chosen].map(i => match.byId.get(i)).find(u => u && alive(u));
  return u ? '#/unit/' + spec(u).ids[side] : '';
};
// with friends only changed keys count: everybody has to fight with the same numbers
function keysOnly() {
  const d = draft();
  return Object.fromEntries(Object.entries(d.on ? d.changes : {}).filter(([path]) => path.startsWith('keys/')));
}
// numbers changed in the panel reach the battle at once. Units keep the same share of their health
const tuned = () => {
  const d = draft(),
    n = d.on ? Object.keys(d.changes).length - (line ? Object.keys(keysOnly()).length : 0) : 0,
    was = match && new Map(match.units.map(u => [u, { health: spec(u).health, weapons: spec(u).weapons }])),
    before = numbers();
  retune(line ? keysOnly() : d.on ? d.changes : {});
  // a change of only a key leaves the battle alone: a saved one would play back differently otherwise
  if (match && numbers() !== before)
    for (const u of match.units) {
      if (alive(u)) u.health = scaled(u, u.health / was.get(u).health);
      restock(u, was.get(u).weapons);
    }
  cardKey = '';
  teach();
  $('testing').hidden = !n;
  $('testing').textContent = line
    ? "Test numbers don't count with friends"
    : n === 1
      ? '1 test number'
      : `${n} test numbers`;
  tape?.tuned();
};
addEventListener('storage', e => {
  if (e.key === PLACE) tuned();
});
addEventListener('visibilitychange', () => {
  // a battle between people goes on in a hidden tab. Coming back, the old shots and fires are not played all at once
  if (line) return void (document.hidden || fx.clear());
  if (document.hidden && mode === 'play') pause(true);
});

// ---------- what the player is told
let group = GROUPS[0].id; // which buildings the picker shows
let hush = 0;
function tell(s, bad) {
  if (shown?.duel && fighting && match.tick) return; // it is about nobody who is watching
  const e = $('say');
  e.textContent = s;
  e.className = bad ? 'on bad' : 'on';
  hush = bad ? 3 : 4.5;
}
function cards() {
  const both = [...match.units, ...match.walls];
  for (const u of both) if (chosen.has(u.id) && (!alive(u) || (u.in && !spec(u).plane))) chosen.delete(u.id);
  const us = both.filter(u => chosen.has(u.id)),
    by = {};
  for (const u of us) (by[u.type] ||= []).push(u);
  const types = [...Object.keys(TYPES), 'crewman', 'pilot'].filter(t => by[t]),
    key = types
      .map(t => t + by[t].length + ':' + Math.round(by[t].reduce((n, u) => n + u.health, 0) / by[t].length))
      .join();
  const S = match.sides[side],
    one = us.length === 1 && spec(us[0]).house ? us[0] : null,
    choices = one
      ? done(one) && !one.selling
        ? spec(one).makes.filter(t => {
            const l = lineOf(t);
            return !l || next(match, side, l) === t;
          })
        : []
      : types[0] === 'engineer' && types.length === 1
        ? BUILDINGS
        : [],
    why = choices.map(t => lacks(match, side, t, one));
  for (const b of all('#orders [data-o]'))
    if (['advance', 'hold', 'stop'].includes(b.dataset.o))
      b.disabled = !types.some(t => TYPES[t].move && !TYPES[t].spy);
  // what is left to fire, kept up to date without making the buttons again
  for (const b of all('#cards [data-ammo]')) {
    const g = by[b.dataset.ammo];
    if (!g) continue;
    const n = Math.min(...g.map(least));
    b.style.width = n * 100 + '%';
  }
  const cargo = $('cards').querySelector('[data-load]');
  if (cargo && by.truck) cargo.textContent = load(by.truck);
  const words = $('cards').querySelector('[data-left]');
  if (words && us[0])
    words.textContent = TYPES[types[0]].spy
      ? hover()
      : (types[0] === 'sam' && siteWords(match, us[0])) || left(by[types[0]] || [us[0]]);
  const sent = one && done(one) && spec(one).sends,
    cant = sent ? unready(match, side) : '',
    out = sent ? busy(match, side) : null,
    calls = one?.type === 'centre' && done(one), // it can call an artillery strike
    refused = calls ? unarmed(match, side) : '',
    ready = $('cards').querySelector('.ready');
  if (ready) ready.style.width = (calls ? loadedShare : share)(match, side) * 100 + '%';
  const hungry = us.some(u => alive(u) && armed(u) && spec(u).move && spec(u).move !== 'air' && !full(u));
  const hurt =
      match.units.some(h => h.side === side && h.type === 'repair' && alive(h) && done(h)) &&
      us.some(u => alive(u) && worn(u) && !u.bay),
    inside = one?.type === 'repair' ? guest(match, one) : null,
    sick =
      match.units.some(h => h.side === side && h.type === 'hospital' && alive(h) && done(h)) &&
      us.some(u => alive(u) && wounded(u) && u.order.kind !== 'treat'),
    beds = one?.type === 'hospital' ? patients(match, one) : [],
    welded = us.some(u => alive(u) && match.t - u.patched < 1),
    lamed = us.filter(u => alive(u) && u.lamed).length;
  showTeams();
  const live = us.filter(u => alive(u) && !(u.in && !spec(u).plane)),
    team = mine(),
    can = {
      fight: live.some(u => spec(u).weapons.length && spec(u).move),
      load: live.some(u => spec(u).move === 'soldier'),
      team: team.length > 1 && free(groups, living) > 0 && !groups.some(g => g && same(g.filter(living), team)),
      unload: live.some(u => u.riders?.length),
      home: live.some(u => spec(u).plane && !onGround(u)),
      retreat: live.some(u => u.pinned),
      go: live.some(u => spec(u).move),
      group: live.filter(u => spec(u).move && !spec(u).plane).length > 1,
      running: live.some(u => u.order.kind === 'retreat'),
      follow: live.length > 0 && live.every(u => u.type === 'truck'),
    },
    moods = [...new Set(live.filter(stands).map(stanceOf))],
    homes = one?.type === 'airfield' ? based(match, one) : [],
    // squads that can still get launchers of their own, those that wait for theirs, and why not
    bare = live.filter(u => fittable(u) && !u.fitting),
    fitted = live.filter(u => u.fitting),
    unfitted = bare.length ? unfit(match, bare[0]) : '';
  const wait = $('cards').querySelector('.fit');
  if (wait && fitted.length) {
    const { what, left } = fitted[0].fitting;
    wait.style.width = (1 - left / UPGRADES[what].fit) * 100 + '%';
  }
  for (const e of all('#cards [data-state]')) {
    const u = match.byId.get(+e.dataset.state);
    if (u) e.textContent = e.tagName === 'SMALL' ? brief(u) : doing(u);
  }
  const list =
    key +
    group +
    hungry +
    hurt +
    sick +
    beds.map(u => u.id) +
    (inside ? inside.id : '') +
    welded +
    ':' +
    lamed +
    JSON.stringify(can) +
    moods +
    // the night's lights and engine buttons
    (stage?.night.on && live.map(u => (u.dark ? 'd' : '') + (engineOff(u) ? 'e' : '')).join()) +
    homes.map(u => u.id) +
    us.concat(homes).map(u => u.vet?.rank || 0) +
    (one?.size ?? '') +
    // hangars that are lost or being put up, and a runway that is shut
    (one?.type === 'airfield'
      ? [one.ruin, one.shut, ruins(one).filter(s => alive(match.byId.get(one.sheds[s])))].join()
      : '') +
    (live.length === 1 && live[0].riders ? live[0].riders.length : '') +
    (one ? [one.id, one.tier, one.queue.join(), done(one), Math.ceil(one.selling || 0)].join() : '') +
    why.join() +
    [...S.has].join() +
    [sent, cant, calls, refused, out?.id, out?.order.there, bare.length, fitted.length, unfitted].join();
  if (one)
    for (const b of all('#cards .run'))
      b.style.width = one.queue.length ? (one.work / item(side, one.queue[0], one).time) * 100 + '%' : '0';
  if (list === cardKey) return;
  cardKey = list;
  const box = $('cards'),
    kept = box.scrollLeft;
  box.textContent = $('acts').textContent = '';
  let into = box;
  const add = (cls, html, label, click) => {
    const b = document.createElement('button');
    b.className = cls;
    b.innerHTML = html;
    b.setAttribute('aria-label', label);
    b.title = label;
    b.onclick = () => {
      click();
      b.blur();
    };
    into.append(b);
    return b;
  };
  for (const t of types) {
    const T = SPECS[side][t],
      g = by[t],
      hp = g.reduce((n, u) => n + u.health / spec(u).health, 0) / g.length,
      rank = rankMark(g),
      stuck = g.some(u => u.lamed),
      name = g[0].shut ? 'Runway shut' : T.name[side];
    add(
      'card',
      `<img src="assets/ui/${pic(T)}.webp" alt="">${stuck ? '<b>Stuck</b>' : rank ? `<b>${rank.name}</b>` : ''}${g.length > 1 ? `<em>${g.length}</em>` : ''}<u><b class="${hp > 0.5 ? '' : 'low'}" style="width:${hp * 100}%"></b></u>${armed(g[0]) ? `<u class="am"><b data-ammo="${t}" style="width:${Math.min(...g.map(least)) * 100}%"></b></u>` : ''}${t === 'truck' ? `<strong data-load>${load(g)}</strong>` : ''}<span>${name}</span>`,
      `${name}, ${g.length} selected, health ${Math.round(hp * 100)} percent.${stuck ? ' Track broken.' : ''}${rank ? ` ${rank.words}.` : ''} Select only these`,
      () => {
        chosen = new Set(g.map(u => u.id));
        cardKey = '';
      },
    );
  }
  // what can be made here, or put up by these engineers: large cards in a panel. Buildings are sorted into groups
  const shop = document.createElement('div'),
    grid = document.createElement('div');
  shop.className = 'shop';
  grid.className = 'goods';
  if (choices === BUILDINGS) {
    const bar = document.createElement('div');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', 'Kinds of buildings');
    for (const g of GROUPS) {
      const b = document.createElement('button');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(g.id === group));
      b.dataset.has = g.has.join(' ');
      b.innerHTML = `<i style="--i:${g.icon}"></i>${g.name}`;
      b.onclick = () => {
        group = g.id;
        cardKey = '';
        cards();
      };
      bar.append(b);
    }
    shop.append(bar);
  }
  shop.append(grid);
  into = grid;
  choices.forEach((t, i) => {
    if (choices === BUILDINGS && groupOf(t) !== group) return;
    const T = item(side, t, one),
      up = UPGRADES[t],
      name = up || alone(t) ? T.name : T.name[side],
      n = one ? one.queue.filter(q => q === t).length : 0,
      had = up && S.has.has(t);
    if (had || (alone(t) && T.done)) return;
    const card = add(
      'card make' + (why[i] ? ' off' : '') + (short(why[i]) ? ' shut' : ''),
      `<img src="assets/ui/${up ? (lineOf(t) ? 'research-' + lineOf(t) : t === 'flags' ? 'capture' : t === 'artillery' ? 'artillery-strike' : `${t}-${side ? 'russia' : 'usa'}`) : t === 'grow' ? spec(one).ids[side] : t === 'arm' ? `${spec(one).ids[side]}-${one.tier ? 'rockets' : 'gun'}` : pic(T)}.webp" alt=""><strong>$${T.cost.toLocaleString('en')}${T.oil ? `<b>${T.oil.toLocaleString('en')} oil</b>` : ''}</strong>${n ? `<em>${n}</em>` : ''}<u>${one && one.queue[0] === t ? '<b class="run"></b>' : ''}</u><span>${name}</span>${short(why[i]) ? `<small>${short(why[i])}</small>` : ''}`,
      `${name}. ${role(t) || T.role || T.what}. ${T.piece ? 'Drag to draw a line. Each piece costs' : 'Costs'} ${price(T)}, takes ${T.time} seconds.${T.power ? (T.power > 0 ? ` Makes ${T.power} power.` : ` Uses ${-T.power} power.`) : ''}${why[i] ? ' ' + why[i] + '.' : ''}`,
      () => {
        const no = lacks(match, side, t, one);
        if (no) return tell(no, true);
        if (one) order(match, side, { kind: 'train', from: one.id, type: t });
        else lay(t);
      },
    );
    card.dataset.make = t;
  });
  // the artillery strike of the command centre: how nearly the guns are ready
  if (calls)
    add(
      'card make' + (refused ? ' off' : ''),
      `<img src="assets/ui/artillery-strike.webp" alt=""><strong>$${STRIKE.cost.toLocaleString('en')}${STRIKE.oil ? `<b>${STRIKE.oil} oil</b>` : ''}</strong><u><b class="ready" style="width:${loadedShare(match, side) * 100}%"></b></u><span>Artillery strike</span>`,
      `Artillery strike. ${STRIKE.shells} shells on a place one of your units sees, after ${STRIKE.delay} seconds. They hurt your own units too. Costs ${price(STRIKE)} each time.${refused ? ' ' + refused + '.' : ''}`,
      () => {
        const no = unarmed(match, side);
        if (no) return tell(no, true);
        if (mouse.mode !== 'strike') arm('strike');
        tell('Pick a place that one of your units sees. Shells hurt your own units too');
      },
    );
  into = box;
  if (grid.children.length) box.append(shop);
  // rockets for the chosen rifle squads: each pays for its own
  if (bare.length || fitted.length) {
    const what = fittable(bare[0] || fitted[0]),
      X = UPGRADES[what],
      n = bare.length;
    add(
      'card make' + (n && !unfitted ? '' : ' off'),
      `<img src="assets/ui/${what}-${side ? 'russia' : 'usa'}.webp" alt=""><strong>${n ? '$' + (X.each * n).toLocaleString('en') : 'Coming'}</strong>${n > 1 ? `<em>${n}</em>` : ''}<u>${fitted.length ? '<b class="fit"></b>' : ''}</u><span>${X.name}</span>`,
      `${X.name} for ${n > 1 ? `these ${n} squads` : 'this squad'}. Two soldiers of each squad get a rocket launcher. $${X.each} for each squad, takes ${X.fit} seconds.${unfitted ? ' ' + unfitted + '.' : ''}`,
      () => {
        if (!n) return tell('The rockets are on their way');
        if (unfitted) return tell(unfitted, true);
        order(match, side, { kind: 'equip', ids: bare.map(u => u.id) });
      },
    );
  }
  // the radar's drone: how nearly the next one is ready, or how long this one stays
  if (sent) {
    const T = SPECS[side][sent];
    add(
      'card make' + (cant ? ' off' : ''),
      `<img src="assets/ui/${T.ids[side]}.webp" alt=""><strong>${out ? 'Move' : price(T)}</strong><u><b class="ready" style="width:${share(match, side) * 100}%"></b></u><span>${T.name[side]}</span>`,
      `${T.name[side]}. ${T.role}. ${out ? 'It is in the air. Pick another place for it' : `Costs ${price(T)} each time. It shows a place for ${SPY.over} seconds`}.${cant ? ' ' + cant + '.' : ''}`,
      () => {
        const no = unready(match, side);
        if (no) return tell(no, true);
        if (mouse.mode !== 'spy') arm('spy');
        tell('Pick a place for the drone, on the ground or on the small map');
      },
    );
  }
  if (types.length === 1 && types[0] === 'post') {
    const T = SPECS[side].centre,
      p = by.post[0];
    add(
      'card make',
      `<img src="assets/ui/${T.ids[side]}.webp" alt=""><strong>Unpack</strong><u></u><span>${T.name[side]}</span>`,
      `Unpack into a command centre. Takes ${UNPACK} seconds, and it can't be packed up again`,
      () => lay('centre', p.id),
    );
  }
  // the planes that live here
  for (const u of homes) {
    const T = spec(u),
      rank = rankMark([u]);
    add(
      'card',
      `<img src="assets/ui/${pic(T)}.webp" alt="">${rank ? `<b>${rank.name}</b>` : ''}<u><b style="width:${(u.health / T.health) * 100}%"></b></u><span>${T.name[side]}<br><small data-state="${u.id}">${brief(u)}</small></span>`,
      `${T.name[side]}, ${doing(u)}. Select it`,
      () => {
        chosen = new Set([u.id]);
        cardKey = '';
      },
    );
  }
  const act = (name, label, what, press) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.setAttribute('aria-label', label);
    if (press) b.setAttribute('aria-pressed', String(mouse.mode === what));
    b.dataset.a = what;
    b.onclick = () => {
      command[what]();
      b.blur();
    };
    $('acts').append(b);
  };
  if (can.retreat) act('Retreat', 'Run home to the barracks or command centre', 'retreat');
  if (hungry) act('Rearm', 'Send these to the nearest place with ammunition', 'rearm');
  if (can.fight) {
    act('Patrol', 'Go to and fro between two points, or round more of them', 'patrol', 1);
    act('Circle', 'Go round an area', 'circle', 1);
    act('Guard', 'Guard a place, a building or a unit', 'guard', 1);
  }
  // at night a vehicle can hide: its lights off from eyes, its engine off from thermal sights (stealth.js)
  if (stage?.night.on) {
    const us = mine().map(i => match.byId.get(i));
    if (us.some(hasLights))
      act(us.some(u => hasLights(u) && !u.dark) ? 'Lights off' : 'Lights on', 'Run dark, or light up again', 'lights');
    if (us.some(hasEngine))
      act(
        us.some(u => hasEngine(u) && !engineOff(u)) ? 'Engine off' : 'Start engine',
        'With the engine off thermal sights soon lose it. It cannot drive until the engine has started again',
        'engine',
      );
  }
  if (moods.length)
    act(
      `Stance: ${moods.length > 1 ? 'Mixed' : STANCES[moods[0]]}`,
      'Change what units do by themselves: aggressive, defensive, hold ground or hold fire',
      'stance',
    );
  if (can.follow) act('Follow', 'Follow a unit, hand out ammunition and repair vehicles', 'guard', 1);
  if (can.group) {
    act(`Formation: ${SHAPES[shape]}`, 'Choose how a group moves and stands', 'shapes');
    $('acts').lastChild.setAttribute('aria-expanded', String(shapes.open()));
  }
  shapes.show(can.group ? team.map(i => match.byId.get(i)) : []);
  if (can.team) act('New group', 'Give these units a button and a number of their own', 'group');
  if (can.group || can.go) {
    if (touch) {
      act('More orders', 'Orders wait for the one before them', 'more', 1);
      $('acts').lastChild.setAttribute('aria-pressed', String(adding));
    }
  } else adding = false;
  if (hurt) act('Repair', 'Send the damaged vehicles to a repair bay', 'mend');
  if (sick) act('Heal', 'Send the hurt soldiers to the field hospital', 'treat');
  if (can.load) act('Load', 'Get into the nearest carrier or helicopter', 'load');
  if (can.unload) act('Unload', 'Let the soldiers out', 'unload');
  if (can.home) act('Return', 'Fly home and land', 'home');
  if (one) {
    const col = $('acts'),
      put = (txt, label, f) => {
        const b = document.createElement('button');
        b.textContent = txt;
        b.setAttribute('aria-label', label);
        b.onclick = () => {
          f();
          b.blur();
        };
        col.append(b);
      };
    if (one.queue.length)
      put(
        'Cancel one',
        'Cancel the last one and get the money back',
        () =>
          // the button stays a moment after the last one has gone
          one.queue.length && order(match, side, { kind: 'drop', from: one.id, index: one.queue.length - 1 }),
      );
    if (beds.length)
      put('Send out', 'Let the squads out now, with the healing they have had', () =>
        order(match, side, { kind: 'discharge', from: one.id }),
      );
    // lost hangars that no one is putting up again yet
    for (const s of one.type === 'airfield' ? ruins(one) : []) {
      if (alive(match.byId.get(one.sheds[s]))) continue;
      const what = s === BIG ? 'big hall' : 'hangar ' + s,
        cost = '$' + rebuildPrice(one, s).toLocaleString('en');
      put(`Rebuild ${what} ${cost}`, `Have engineers rebuild the ${what}. Costs ${cost}`, () =>
        order(match, side, { kind: 'rebuild', from: one.id, slot: s }),
      );
    }
    if (meets(one) && done(one) && touch)
      put('Meet here', 'Choose where units go when they come out', () => arm('meet'));
    if (one.type !== 'centre') {
      const back = done(one) ? spec(one).cost * MONEY.sell : spec(one).cost;
      put(
        one.selling
          ? `Keep it, ${Math.ceil(one.selling)} s`
          : sure === one.id
            ? 'Tap again to sell'
            : (done(one) ? 'Sell' : 'Cancel') + ' for $' + back.toLocaleString('en'),
        one.selling
          ? 'Stop the sale'
          : one.piece
            ? 'Sell this piece'
            : `Sell this building. It takes ${MONEY.selling} seconds`,
        () => {
          if (one.selling) {
            order(match, side, { kind: 'sell', from: one.id });
            sure = 0;
          } else if (sure === one.id || !done(one)) {
            order(match, side, { kind: 'sell', from: one.id });
            if (!done(one)) chosen.clear();
            sure = 0;
          } else {
            sure = one.id;
            cardKey = '';
            setTimeout(() => {
              sure = 0;
              cardKey = '';
            }, 3000);
          }
        },
      );
    }
  }
  if (types.length === 1 && !choices.length) {
    const t = types[0],
      T = SPECS[side][t],
      i = document.createElement('div');
    i.className = 'info';
    const text =
      t === 'power'
        ? `<p>Makes ${T.power} power. Your base has ${S.made} and uses ${S.used}</p>`
        : one?.type === 'airfield'
          ? `<p>${GROWN[one.size]}. ${homes.length} plane${homes.length === 1 ? '' : 's'}</p>`
          : T.plane && g1(by[t])
            ? `<p data-state="${by[t][0].id}">${doing(by[t][0])}</p><p data-left>${left(by[t])}</p>`
            : t === 'repair' && one && done(one)
              ? `<p>${inside ? `Repairing: ${spec(inside).name[side]}` : 'Empty'}</p><p>A full repair costs ${Math.round(MEND.share * 100)}% of the price in supplies</p>`
              : t === 'hospital' && one && done(one)
                ? `<p>${beds.length ? `Treating: ${beds.map(u => `${spec(u).name[side]}, ${men(u)} of ${spec(u).men}`).join('. ')}` : 'Empty'}</p><p>Healing is free. A new man costs ${Math.round(HOSPITAL.share * 100)}% of his share of the squad's price</p>`
                : T.heals
                  ? `<p>Goes to hurt soldiers nearby by itself, and heals within ${T.heals.reach} m while it stands still</p><p>No shooting while healing</p>`
                  : t === 'truck'
                    ? `<p data-state="${by[t][0].id}">${doing(by[t][0])}</p>`
                    : T.spy
                      ? `<p data-left>${hover()}</p><p>Right click or tap a place to send it on. ${T.weak} can shoot it down</p>`
                      : t === 'post'
                        ? `<p>Unpacks once, in ${UNPACK} seconds, and brings its own build range</p>`
                        : sent
                          ? `<p>${cant || (out ? 'The drone is in the air' : 'The drone is ready')}</p><p>It shows ${T.sends && SPECS[side].drone.sight} m round a place for ${SPY.over} seconds</p>`
                          : t === 'lab'
                            ? '<p>Everything here is researched</p>'
                            : `${T.takes ? `<p>${touch ? 'Tap' : 'Right click'} ${T.takes === 'air' ? 'an aircraft of yours or an airfield' : 'a vehicle of yours'}. He takes it over, and it gets his rank</p>` : ''}${T.spot && g1(by[t]) ? `<p data-state="${us[0].id}">${doing(us[0])}</p>` : ''}${T.good ? `<p>Good against: ${T.good.toLowerCase()}</p>` : ''}<p>Weak against: ${T.weak.toLowerCase()}</p>${us[0]?.house ? '<p>In a house. Little gets through the walls</p>' : ''}${armed(us[0]) ? `<p data-left>${left(by[t])}</p>` : ''}${us[0] && armourLevel(match, us[0]) ? `<p>Armour research: level ${armourLevel(match, us[0])}</p>` : ''}${g1(by[t]) && carries(us[0]) ? `<p>${riders(match, us[0]).reduce((n, u) => n + men(u), 0)} soldiers inside, ${T.garrison ? 'one squad fits' : `${T.seats} seats`}</p>` : ''}`;
    const down = can.retreat
      ? "<p>Pinned down. It can't shoot or move</p>"
      : can.running
        ? '<p>Running home. It takes no orders on the way</p>'
        : lamed
          ? `<p>Track broken. It can shoot, but not drive or turn. ${welded ? 'Engineers are repairing it' : 'Send engineers to it'}</p>`
          : welded
            ? '<p>Engineers are repairing it</p>'
            : '';
    i.innerHTML = one?.selling
      ? `<strong>Being sold</strong><p>${Math.ceil(one.selling)} seconds left. Then you get $${(spec(one).cost * MONEY.sell).toLocaleString('en')}</p>`
      : `<strong>${one && !done(one) ? 'Being built' : T.role}</strong>${down}${text}`;
    box.append(i);
  }
  box.scrollLeft = kept;
}
// what was clicked that isn't yours: an enemy, a cache or a well. It closes when that is gone or out of sight
let factKey = '';
// in a duel either side's units can be looked at, as long as they can be seen
function watched() {
  const u = match.byId.get(eyed.unit);
  const f = shows(match, u, side) && foeFacts(Object.assign(Object.create(real), { unveiled: true }), u.id, 1 - u.side);
  return f ? { ...f, tag: SIDES[u.side], foe: u.side === 1, lines: [doing(u), ...f.lines] } : null;
}
function showFacts() {
  const f = !eyed
      ? null
      : eyed.unit
        ? shown?.duel
          ? watched()
          : foeFacts(match, eyed.unit, side)
        : placeFacts(match, match.sites[eyed.site], side),
    key = f ? JSON.stringify(f) : '';
  if (!f) eyed = null;
  if (key === factKey) return;
  factKey = key;
  const box = $('facts'),
    line = s => (s ? `<p>${s}</p>` : '');
  box.hidden = !f;
  if (!f) return;
  box.className = f.foe ? 'foe' : '';
  box.innerHTML = `<img src="${f.pic}" alt=""><div><small>${f.tag}</small><strong>${f.name}</strong>${line(f.role)}</div>${f.share === null ? '' : `<u><b class="${f.low ? 'low' : ''}" style="width:${f.share * 100}%"></b></u>`}<section>${f.lines.map(line).join('')}</section>`;
}
// what the chosen trucks carry together. On a phone there is no room for more words than this
const load = g => {
  const n = Math.ceil(g.reduce((n, u) => n + (u.load || 0), 0));
  return n ? '$' + n.toLocaleString('en') : 'Empty';
};
const hover = () => {
  const u = busy(match, side);
  return u ? (u.order.there ? `Goes home in ${Math.ceil(u.order.left)} seconds` : 'On its way') : 'Flying home';
};
let sure = 0,
  tip = '';
const g1 = g => g.length === 1,
  HOME = {
    ready: 'In its hangar',
    open: 'Hangar doors opening',
    shut: 'Hangar doors closing',
    out: 'Rolling to the runway',
    roll: 'Taking off',
    climb: 'Taking off',
    base: 'Coming home',
    final: 'Landing',
    brake: 'Landed',
    back: 'Rolling to its hangar',
  };
// a building whose units can be sent to a meeting point
const meets = h => spec(h).makes.some(t => TYPES[t]) || h.type === 'repair' || h.type === 'hospital';
const doing = u =>
  u.type === 'truck'
    ? `${says(match, u)}. ${u.load ? `Carrying $${Math.ceil(u.load)}` : 'Empty'}`
    : spec(u).spot
      ? stance(match, u)
      : u.phase === 'rearm'
        ? `Rearming, ${clock((1 - u.t) * REARM.plane * (match.sides[u.side].low ? 2 : 1))} left`
        : u.phase === 'air'
          ? `In the air, fuel for ${clock(Math.max(0, u.fuel))}`
          : HOME[u.phase] || '';
const brief = u =>
  u.phase === 'rearm'
    ? clock((1 - u.t) * REARM.plane * (match.sides[u.side].low ? 2 : 1))
    : u.phase === 'ready'
      ? 'Ready'
      : u.phase === 'air'
        ? 'Flying'
        : ['base', 'final', 'brake', 'back'].includes(u.phase)
          ? 'Landing'
          : 'Leaving';
const armed = u => spec(u).weapons.length > 0;
const left = g =>
  g.length > 1
    ? `Lowest ammunition: ${Math.round(Math.min(...g.map(least)) * 100)}%`
    : 'Left: ' +
      spec(g[0])
        .weapons.map((w, i) => (locked(g[0], w) ? '' : `${w.name} ${Math.floor(g[0].left[i]).toLocaleString('en')}`))
        .filter(Boolean)
        .join(', ');
// the first battle: what to do now, and what to click for it. mark: the place on the ground that hud.js points at
let mark = null;
function guide() {
  const on = match.challenge?.id === 'first' && !match.over && !shown,
    now = on
      ? lead(match, side, {
          chosen,
          laying: laying?.type || '',
          fits: laying && !laying.why ? [laying.x, laying.z] : null,
          group,
          mode: mouse.mode,
          touch,
        })
      : {},
    hit = !on
      ? null
      : now.card
        ? $('cards').querySelector(`[data-make="${now.card}"]`)
        : now.tab
          ? all('#cards [role=tab]')[GROUPS.findIndex(g => g.id === now.tab)]
          : now.order
            ? document.querySelector(`#orders [data-o="${now.order}"]`)
            : now.press
              ? $(now.press)
              : null;
  mark = now.at || null;
  for (const b of all('.lead')) if (b !== hit) b.classList.remove('lead');
  // an arrow above it. It never takes a click
  const box = hit?.getBoundingClientRect(),
    arrow = $('point');
  arrow.hidden = !box?.width;
  if (box) arrow.style.transform = `translate(${box.x + box.width / 2}px,${box.y}px)`;
  if (hit && !hit.classList.contains('lead')) {
    hit.classList.add('lead');
    // on a phone the card may be outside the row that can be seen
    if (now.card || now.tab) hit.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  return now.say || '';
}
// what to do next, until the base is running
function advise() {
  const making = t => match.units.some(u => u.side === side && alive(u) && u.queue?.includes(t)),
    own = t => match.units.some(u => u.side === side && u.type === t && alive(u)),
    S = match.sides[side],
    s = match.over
      ? ''
      : shown
        ? shown.duel
          ? ''
          : 'Watching a saved battle'
        : match.challenge?.id === 'first'
          ? guide()
          : !own('engineer')
            ? engineersNext(match, side)
            : !own('supply')
              ? 'Next: a supply centre beside your supplies. Its trucks bring them in'
              : !own('barracks')
                ? 'Next: a barracks. It makes soldiers, and they take the oil'
                : !S.has.has('flags') && !making('flags')
                  ? 'Next: buy “Capture oil wells” at the barracks. Tanks and helicopters need oil'
                  : !own('squad') && !making('squad')
                    ? 'Next: a rifle squad, to take the oil well at your base'
                    : S.has.has('flags') &&
                        own('squad') &&
                        !match.sites.some(s => s.side === side || s.taking?.side === side) &&
                        !match.units.some(u => u.side === side && alive(u) && u.order.kind === 'capture')
                      ? 'Next: send your rifle squad to the oil well at your base'
                      : !own('power')
                        ? 'Next: a power plant'
                        : !own('factory')
                          ? 'Next: a war factory, to make vehicles'
                          : S.low
                            ? 'Not enough power. Everything works at half speed'
                            : '';
  if (s !== tip) {
    tip = s;
    $('tip').textContent = s;
    $('tip').hidden = !s;
  }
}

// ---------- putting up a building: a picture of it follows the mouse, or stands where you tapped
let laying = null;
const place = $('place');
// by: the mobile command post that unpacks there
function lay(type, by = 0) {
  const p = mouse.on ? [mouse.x, mouse.y] : [innerWidth / 2, innerHeight * 0.45];
  $('pyes').textContent = by ? 'Unpack here' : 'Build here';
  laying = { type, by, x: 0, z: 0, turn: (side ? Math.PI : 0) + Math.PI / 4 + (TYPES[type].looks || 0), why: '' };
  if (mouse.mode) arm(mouse.mode);
  if (TYPES[type].piece) return layLine(p);
  put(...p);
  // without a mouse it starts at the nearest place that fits
  if (!mouse.on && laying.why) {
    const { x, z } = laying;
    find: for (let r = 8; r < 110; r += 6)
      for (let a = 0; a < 16; a++) {
        const X = Math.round(x + Math.cos((a * Math.PI) / 8) * r),
          Z = Math.round(z + Math.sin((a * Math.PI) / 8) * r);
        if (!fits(match, side, type, X, Z, laying.turn)) {
          laying.x = X;
          laying.z = Z;
          break find;
        }
      }
  }
  check();
  place.hidden = false;
  $('hud').classList.add('laying');
}
// walls and the like are a line: from a, where it was pressed, to b, where the pointer is. Until then a is nowhere
function layLine(p) {
  Object.assign(laying, { line: true, a: null, b: under(...p) || [stage.t.x, stage.t.z], pieces: [] });
  // the way a single piece or a gate lies: across the way to the enemy
  laying.turn = Math.PI / 2;
  $('pno').textContent = 'Done';
  check();
  place.hidden = false;
  $('hud').classList.add('laying');
}
function put(x, y) {
  const p = under(x, y);
  if (!p || !laying) return;
  if (laying.line) laying.b = p;
  else [laying.x, laying.z] = p.map(v => Math.round(v));
  check();
}
function check() {
  if (!laying) return;
  if (laying.line) return checkLine();
  laying.why =
    fits(match, side, laying.type, laying.x, laying.z, laying.turn) ||
    (laying.by
      ? alive(match.byId.get(laying.by))
        ? ''
        : 'The mobile command post is lost'
      : lacks(match, side, laying.type));
  const T = SPECS[side][laying.type];
  $('pwhy').textContent =
    laying.why || (laying.by ? `Unpack here. It can't be packed up again` : `${T.name[side]}, ${price(T)}`);
  $('pwhy').className = laying.why ? 'bad' : '';
  $('pyes').disabled = !!laying.why;
}
function checkLine() {
  const P = plan(match, side, laying.type, laying.a || laying.b, laying.b, laying.turn),
    T = SPECS[side][laying.type],
    short = P.pieces.filter(p => p.why === 'Not enough supplies').length,
    off = P.pieces.length - P.n - short;
  Object.assign(laying, { pieces: P.pieces, why: P.why });
  $('pwhy').textContent =
    P.why ||
    `${T.name[side]}: ${P.n > 1 ? P.n + ' pieces, ' : ''}$${(P.n ? P.price : T.cost).toLocaleString('en')}` +
      (short && P.n ? `. Not enough supplies for ${short} more` : '') +
      (off && P.n ? `. ${off} can't go there` : '') +
      (laying.a ? '' : T.door ? '. Tap your wall to put it in' : '. Drag to draw a line');
  $('pwhy').className = P.why ? 'bad' : '';
  $('pyes').disabled = !!P.why;
}
const stopLaying = () => {
    laying = null;
    place.hidden = true;
    $('pno').textContent = 'Cancel';
    $('hud').classList.remove('laying');
  },
  turnIt = () => {
    if (laying) {
      laying.turn += Math.PI / 4;
      check();
    }
  };
// more: Shift is held, so another of the same can be placed at once
function raise(more = false) {
  if (!laying) return;
  check();
  if (laying.why) return tell(laying.why, true);
  if (laying.line) {
    const { type, turn, b, a } = laying;
    order(match, side, { kind: 'wall', type, a: a || b, b, turn, ids: mine() });
    hud.call(...b);
    // the next line can be drawn at once
    laying.a = null;
    return check();
  }
  if (laying.by) {
    order(match, side, { kind: 'unpack', ids: [laying.by], x: laying.x, z: laying.z, turn: laying.turn });
    hud.call(laying.x, laying.z);
    return stopLaying();
  }
  order(match, side, { kind: 'build', type: laying.type, x: laying.x, z: laying.z, turn: laying.turn, ids: mine() });
  if (more !== true) return stopLaying();
  laying.several = true;
}
$('pturn').onclick = e => {
  turnIt();
  e.currentTarget.blur();
};
$('pyes').onclick = () => raise();
$('pno').onclick = stopLaying;
// the enemy's losses and hits on your own units, as they happen
let warned = -99,
  dry = -99,
  held = -99,
  lockTold = -99;
const A = new THREE.Vector3(),
  B = new THREE.Vector3();
function hear() {
  for (const e of match.events.splice(0)) {
    if (fighting) sound.event(e);
    if (shown?.duel) watching.hear(e);
    if (e.kind === 'warn' && e.side === side) {
      hud.ping(e.x, e.z);
      tell('Watch tower: enemy in sight', true);
    } else if (e.kind === 'shot') {
      const u = match.byId.get(e.from),
        t = match.byId.get(e.to);
      if (visible(match, u, side) || visible(match, t, side))
        fx.shot(
          e,
          army.muzzle(u, A, e.shot === 'rocket' ? e.man : -1, e.weapon),
          match.flying.find(f => f.id === e.id),
          u.side,
        );
    } else if (e.kind === 'shell') fx.explode(A.set(e.x, e.y + 0.5, e.z).clone(), 1.2);
    else if (e.kind === 'incoming' && e.side === side) {
      hud.ping(e.x, e.z);
      tell('Artillery is coming down on you. Get out of the red circle', true);
    } else if (e.kind === 'land') {
      fx.landed(e);
      const u = match.byId.get(e.by),
        t = e.hit && match.byId.get(e.hit);
      if (!t) continue;
      if (e.times >= 1.3 && u.side === side && chosen.has(u.id)) hud.pay(t.x, t.z, `${e.zone} × ${e.times}`);
      if (t.side === side && match.t - warned > 14) {
        const v = stage.v,
          far = Math.hypot(t.x - v.x, t.z - v.z) > reach(v.zoom) * 0.9;
        if (far || spec(t).house) {
          warned = match.t;
          hud.ping(t.x, t.z);
          tell(
            spec(t).house ? `Your ${spec(t).name[side].toLowerCase()} is under attack` : `${spec(t).role} under attack`,
            true,
          );
        }
      }
    } else if (e.kind === 'death') {
      const u = match.byId.get(e.id),
        T = spec(u);
      if (T.men) continue;
      if (!visible(match, u, side) && u.side !== side) continue;
      if (u.piece) {
        fx.explode(army.middle(u, A).clone(), 0.8);
        continue;
      }
      const l = army.look(u);
      fx.explode(army.middle(u, A).clone(), T.house ? 3 : T.move === 'air' ? 1 : 1.15);
      // a hangar that has been rebuilt stops burning
      fx.burn(
        to => (Number.isFinite(l.X) && !alive(u) ? to.set(l.X, l.y + 1.2, l.Z) : null),
        T.house ? 34 : 60,
        T.house ? 2.4 : 1,
      );
      if (u.side === side) {
        hud.ping(u.x, u.z);
        tell(`${T.house ? T.name[side] : T.role} lost`, true);
      }
    } else news(e);
  }
}
const name = s => s.name[0].toLowerCase() + s.name.slice(1);
// one promotion at a time, and never over a warning
let praised = -99;
function promoted(u) {
  if (match.t - praised < 8 || (hush > 0 && $('say').classList.contains('bad'))) return;
  praised = match.t;
  const T = spec(u);
  tell(`${T.house ? T.name[u.side] : T.role} promoted to ${rankName(u)}`);
}
// clears the grass where a building stands
function mow(u) {
  const c = Math.cos(u.turn),
    q = Math.sin(u.turn),
    [l, w] = spec(u).house;
  stage.map.parts.plants?.userData.mow?.(
    (x, z) =>
      Math.abs((x - u.x) * c - (z - u.z) * q) < l / 2 + 3 && Math.abs((x - u.x) * q + (z - u.z) * c) < w / 2 + 3,
  );
}
// a tree is pushed over. Nobody learns from a falling tree where the enemy drives: one that fell out of sight lies there
// when the player next comes by
const unfelled = new Map(); // tree: which way it fell
function timber(tree, turn, now) {
  const [x, z] = match.woods.list[tree];
  if (stage.map.parts.plants?.userData.fell?.(x, z, turn, now) && !now)
    fx.dust(x + Math.cos(turn) * 3, z - Math.sin(turn) * 3, LOW ? 4 : 10, 1.2);
}
const beside = tree => {
  const [x, z] = match.woods.list[tree];
  return match.units.some(
    u => u.side === side && alive(u) && Math.hypot(u.x - x, u.z - z) < Math.min(spec(u).sight, 200),
  );
};
const unmown = new Set(); // the enemy's buildings that have not been seen yet
function news(e) {
  const u = match.byId.get(e.id),
    s = match.sites[e.site],
    own = u?.side === side;
  if (e.kind === 'no') {
    if (e.side === side) tell(e.why, true);
  } else if (e.kind === 'placed') {
    const T = spec(u),
      [l, w] = T.house;
    // grass cut under a building that was never seen would give it away to the other player
    if (line && !own && !visible(match, u, side)) unmown.add(u);
    else mow(u);
    if (own || shows(match, u, side)) fx.dust(u.x, u.z, 22, l * 0.16);
  } else if (e.kind === 'built' && own && !u.piece) {
    tell(`${spec(u).name[side]} ready`);
    cardKey = '';
  } else if (e.kind === 'equipped' && own) {
    tell(`${spec(u).role}: rockets ready`);
    cardKey = '';
  } else if (e.kind === 'learnt' && e.side === side)
    tell(
      e.what === 'flags'
        ? 'Rifle squads can now take oil wells'
        : e.what === 'rockets'
          ? `Rockets unlocked. Pick a rifle squad and buy them for $${UPGRADES.rockets.each}`
          : `${UPGRADES[e.what].name}: ${role(e.what)[0].toLowerCase() + role(e.what).slice(1)}`,
    );
  else if (e.kind === 'paid' && e.side === side) hud.pay(e.x, e.z, e.oil ? `+${e.sum} oil` : '+$' + e.sum);
  else if (e.kind === 'raid' && e.side === side) tell('An attack group has set off towards you', true);
  else if (e.kind === 'taking' && e.side === side) {
    hud.ping(s.x, s.z);
    tell(`The enemy is taking your ${name(s)}`, true);
  } else if (e.kind === 'taken') {
    if (e.side === side) tell(`You hold the ${name(s)}`);
    else if (s.lastSide === side) {
      hud.ping(s.x, s.z);
      tell(`You lost the ${name(s)}`, true);
    }
    s.lastSide = e.side;
  } else if (e.kind === 'storm' || e.kind === 'house') {
    const h = match.houses[e.house];
    cardKey = '';
    if (e.kind === 'storm') {
      tell(
        e.side === side ? 'Your soldiers are inside and fighting for the house' : 'The enemy is storming your house',
        e.side !== side,
      );
      hud.ping(h.x, h.z);
    } else if (e.side === side) tell(e.won ? 'You took the house' : 'Your soldiers hold the house');
    else if (e.won) {
      hud.ping(h.x, h.z);
      tell(e.lost ? 'You lost the house' : 'The enemy still holds the house', true);
    }
  } else if (e.kind === 'room') {
    const h = match.houses[e.house];
    if (match.units.some(u => u.side === side && alive(u) && Math.hypot(u.x - h.x, u.z - h.z) < 250))
      fx.dust(h.x, h.z, LOW ? 3 : 8, 1.2);
  } else if (e.kind === 'aboard' && own) {
    cardKey = '';
  } else if (e.kind === 'grown' && own) {
    tell(`Airfield: ${GROWN[u.size].toLowerCase()}`);
    cardKey = '';
  } else if (e.kind === 'armed' && own) {
    tell(`${spec(u).upgrades[u.tier - 1].name} ready`);
    cardKey = '';
  } else if (e.kind === 'escaped' && own) {
    hud.ping(u.x, u.z);
    tell(`${rankName(u)} got out alive. Put him in another ${spec(u).takes === 'air' ? 'aircraft' : 'vehicle'}`);
  } else if (e.kind === 'crewed' && own) {
    tell(`${rankName(u)} in command: ${spec(u).name[side]}`);
    if (chosen.delete(e.from)) chosen.add(u.id);
    cardKey = '';
  } else if (e.kind === 'took-off' || e.kind === 'landed') {
    if (own || shows(match, u, side)) {
      fx.dust(u.x, u.z, LOW ? 6 : 14, 1.5);
    }
  } else if (e.kind === 'tree') {
    if (own || shows(match, u, side)) timber(e.tree, e.turn);
    else unfelled.set(e.tree, e.turn);
  } else if (e.kind === 'crash') {
    // between people a crash that can't be seen is not shown
    if (!line || own || visible(match, u, side)) fx.explode(army.middle(u, A).clone(), 1.5);
  } else if (e.kind === 'out' && own && !spec(u).plane) {
    const T = spec(u);
    const w = T.weapons[e.weapon];
    if (!T.move) {
      tell(`${T.name[side]} is out of missiles. Its crew is loading new ones`, true);
      hud.ping(u.x, u.z);
    } else if (T.move === 'air' ? e.all : e.weapon === 0 || w.needs) {
      if (match.t - dry > 8) {
        dry = match.t;
        tell(
          T.move === 'air'
            ? match.units.some(h => h.side === side && h.type === 'heliport' && alive(h))
              ? `${T.role} out of ammunition. It lands at the heliport`
              : `${T.role} out of ammunition, and there is no heliport`
            : `${T.role} out of ${{ missile: 'missiles', shell: 'shells', rocket: 'rockets' }[w.kind] || 'ammunition'}. ${u.in ? 'Unload them to rearm' : 'Press Rearm'}`,
          true,
        );
      }
      hud.ping(u.x, u.z);
    }
  } else if (e.kind === 'pinned' && own) {
    hud.ping(u.x, u.z);
    if (match.t - held > 10) {
      held = match.t;
      tell(`${spec(u).role} pinned down. Press Retreat to get it out`, true);
    }
  } else if (e.kind === 'lock' && own) {
    // a moment to turn away
    if (match.t - lockTold > 6) {
      lockTold = match.t;
      tell(`Air defence is locking on to your ${spec(u).name[side]}`, true);
      hud.ping(u.x, u.z);
    }
  } else if (e.kind === 'full' && own && spec(u).move === 'air')
    tell(`${spec(u).plane ? spec(u).name[side] : spec(u).role} rearmed`);
  else if (e.kind === 'made' && own && spec(u).plane) tell(`${spec(u).name[side]} ready in its hangar`);
  else if (e.kind === 'mended' && own) tell(`${spec(u).role} repaired`);
  else if (e.kind === 'lamed' && own) {
    hud.ping(u.x, u.z);
    tell(`${spec(u).role} stuck: its track is broken. Engineers can repair it`, true);
  } else if (e.kind === 'going' && own) tell(`${spec(u).role} can move again`);
  else if (e.kind === 'treated' && own) tell(`${spec(u).name[side]} treated`);
  else if (e.kind === 'rank' && own) promoted(u);
  else if (e.kind === 'spent' && own) {
    hud.ping(u.x, u.z);
    tell('A supply truck is empty and has nothing left to give. Order it to follow again and it fetches more', true);
  } else if (e.kind === 'strike' && e.side === side) tell(`The shells come down in ${STRIKE.delay} seconds`);
  else if (e.kind === 'sent' && own) tell('The drone is on its way');
  else if (e.kind === 'over' && own) tell(`The drone is there. It stays ${SPY.over} seconds`);
  else if (e.kind === 'home' && own) tell('The drone is flying home');
  else if (e.kind === 'unpacked' && own) {
    tell('Unpacking the command centre');
    if (laying?.by === e.from) stopLaying();
    if (chosen.has(e.from)) chosen = new Set([e.id]);
  }
}

// ---------- the player's hands
const PICKS = ['spy', 'strike']; // one click on the ground or the small map says where
const mouse = { x: 0, y: 0, on: false, mode: '', box: null, over: 0 },
  keys = new Set(),
  groups = [],
  ray = new THREE.Vector3(),
  eye = new THREE.Vector3();
// the place on the ground under a point of the screen
function under(x, y, floor_ = floor) {
  const C = stage.camera;
  C.updateMatrixWorld();
  eye.setFromMatrixPosition(C.matrixWorld);
  ray
    .set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.5)
    .unproject(C)
    .sub(eye)
    .normalize();
  let a = 0,
    b = 0;
  const over = t => eye.y + ray.y * t - floor_(eye.x + ray.x * t, eye.z + ray.z * t);
  for (let t = 1; t < 6000; t += Math.max(1.2, over(t) * 0.45)) {
    if (over(t) <= 0) {
      b = t;
      break;
    }
    a = t;
  }
  if (!b) return null;
  for (let i = 0; i < 14; i++) {
    const m = (a + b) / 2;
    if (over(m) > 0) a = m;
    else b = m;
  }
  return [eye.x + ray.x * b, eye.z + ray.z * b];
}
// the house on the map under a point of the screen, if one of these units can go into it
const goesIn = u => enters(u) || (spec(u).move === 'air' && !spec(u).plane && u.riders?.length > 0);
function houseUnder(x, y, us) {
  if (!us.some(goesIn)) return null;
  const p = under(x, y, match.tall);
  return (p && houseAt(match, ...p, 1)) || null;
}
// while a saved battle is watched there is nothing to give orders to
const mine = () => (shown ? [] : match.units.filter(u => chosen.has(u.id) && alive(u) && spec(u).move).map(u => u.id));
// Shift, or the button More orders on a touch screen: an order waits until the one before it is finished
let shifted = false,
  adding = false,
  shape = 'free', // the formation of the next move
  spread = false; // with twice the room
const later = () => shifted || adding;
const ask = o => order(match, side, later() && QUEUES.includes(o.kind) ? { ...o, queued: true } : o);
function give(o) {
  const ids = mine();
  if (!ids.length) return false;
  ask({
    ...o,
    ids,
    ...(shape !== 'free' && ['move', 'advance'].includes(o.kind) ? { shape, ...(spread ? { spread } : {}) } : {}),
  });
  return true;
}
// a hangar of your own stands for its airfield, except to engineers when the hangar itself needs work
const whole = u => (u?.field ? match.byId.get(u.field) : u),
  needy = h => !!h && !!spec(h).house && (!done(h) || h.health < spec(h).health),
  mending = u => (needy(u) ? u : whole(u));
function send(x, y, kind) {
  if (shown) return;
  const one = [...chosen].map(i => match.byId.get(i)).find(u => spec(u).house),
    site = hud.site(x, y, match);
  // air defence sites were picked: an enemy aircraft that is clicked is the one they take first
  const sams = [...chosen].filter(i => match.byId.get(i)?.type === 'sam'),
    flier = sams.length && !mine().length && hud.at(x, y, 1 - side);
  if (flier) {
    order(match, side, { kind: 'attack', ids: sams, target: flier.id });
    hud.call(flier.x, flier.z, true);
    return;
  }
  // a building was picked: this is where its new units meet
  if (one && !mine().length) {
    const p = site && one.type === 'supply' ? [site.x, site.z] : under(x, y);
    if (p && meets(one)) {
      order(match, side, { kind: 'rally', from: one.id, x: p[0], z: p[1], ...(site ? { site: site.i } : {}) });
      hud.call(...p);
    }
    return;
  }
  const us = mine().map(i => match.byId.get(i)),
    ids = t => us.filter(u => u.type === t).map(u => u.id);
  if (site && kind === 'move') {
    const go = site.kind === 'cache' ? ids('truck') : site.side === side ? [] : ids('squad');
    if (go.length) {
      ask({ kind: site.kind === 'cache' ? 'gather' : 'capture', ids: go, site: site.i });
      hud.call(site.x, site.z);
      return;
    }
  }
  // soldiers into a carrier, planes back to their airfield. Engineers repair or finish what needs it before anything
  const mate = kind === 'move' && whole(hud.at(x, y, side));
  const own = ids('engineer').length && mending(hud.at(x, y, side));
  const work = needy(own) || (kind === 'move' && !!own && (worn(own) || own.lamed));
  if (work) ask({ kind: 'work', ids: ids('engineer'), target: own.id });
  // a crewman or a pilot who lost his own takes this one over
  const crew = us.filter(u => mate && choice(match, u, mate));
  if (crew.length) {
    ask({ kind: 'crew', ids: crew.map(u => u.id), target: mate.id });
    hud.call(mate.x, mate.z);
    return;
  }
  const going = boarders(us, mate);
  if (going.length) {
    ask({ kind: 'load', ids: going.map(u => u.id), target: mate.id });
    hud.call(mate.x, mate.z);
    return;
  }
  // a truck goes with the army
  if (mate && us.length && us.every(u => u.type === 'truck') && follows(mate)) {
    ask({ kind: 'guard', ids: us.map(u => u.id), target: mate.id });
    hud.call(mate.x, mate.z);
    goes(us, mate);
    return;
  }
  if (mate?.type === 'airfield' && us.some(u => spec(u).plane)) {
    ask({ kind: 'home', ids: us.filter(u => spec(u).plane).map(u => u.id) });
    hud.call(mate.x, mate.z);
    return;
  }
  if (work) {
    hud.call(own.x, own.z);
    return;
  }
  const bay = us.some(u => spec(u).move === 'vehicle') && hud.at(x, y, side);
  if (bay && bay.type === 'repair' && done(bay) && kind === 'move') {
    ask({ kind: 'mend', ids: us.map(u => u.id), target: bay.id });
    hud.call(bay.x, bay.z);
    return;
  }
  const ward = us.some(u => spec(u).men) && hud.at(x, y, side);
  if (ward && ward.type === 'hospital' && done(ward) && kind === 'move') {
    ask({ kind: 'treat', ids: us.filter(u => spec(u).men).map(u => u.id), target: ward.id });
    hud.call(ward.x, ward.z);
    return;
  }
  const foe = hud.at(x, y, 1 - side);
  // into a house. A click on an enemy inside one sends the soldiers in after him, and the others fire at it
  const home = kind === 'move' && (foe ? foe.house && match.houses[foe.house - 1] : houseUnder(x, y, us));
  if (home && us.some(goesIn)) {
    const on = f => us.filter(f).map(u => u.id),
      feet = on(enters),
      heli = on(u => goesIn(u) && !enters(u)),
      rest = on(u => !goesIn(u));
    if (feet.length) ask({ kind: 'enter', ids: feet, house: home.i });
    if (heli.length) ask({ kind: 'unload', ids: heli, house: home.i });
    if (rest.length)
      ask(foe ? { kind: 'attack', ids: rest, target: foe.id } : { kind: 'move', ids: rest, x: home.x, z: home.z });
    hud.call(home.x, home.z, !!foe);
    return;
  }
  if (foe) {
    // Attack and a click on an enemy: go there and fight. Only a click: fire from here
    if (give(kind === 'advance' ? { kind, x: foe.x, z: foe.z } : { kind: 'attack', target: foe.id }))
      hud.call(foe.x, foe.z, true);
    return;
  }
  const p = under(x, y);
  if (p && Math.max(Math.abs(p[0]), Math.abs(p[1])) < SIZE / 2 + 20 && give({ kind, x: p[0], z: p[1] }))
    hud.call(p[0], p[1], kind === 'advance');
}
const goes = (us, to) =>
  tell(
    us.every(u => u.load)
      ? `The truck follows: ${spec(to).name[side]}`
      : `Empty, so it fetches a load first. Then it follows: ${spec(to).name[side]}`,
  );
const follows = u => ['vehicle', 'soldier'].includes(spec(u).move) && u.type !== 'truck';
// patrol wants two points, circle a middle and how far out, guard one place or unit
let first = null,
  route = []; // the stops of a patrol so far
const DUTY = ['patrol', 'circle', 'guard'];
function watchAt(x, y) {
  const p = under(x, y),
    kind = mouse.mode;
  if (kind === 'guard') {
    const u = whole(hud.at(x, y, side)),
      s = !u && hud.site(x, y, match);
    if (u || s || p) {
      const us = mine().map(i => match.byId.get(i));
      if (u && us.length && us.every(u => u.type === 'truck') && follows(u)) goes(us, u);
      if (give(u ? { kind, target: u.id } : s ? { kind, x: s.x, z: s.z } : { kind, x: p[0], z: p[1] }))
        hud.call(...(u ? [u.x, u.z] : s ? [s.x, s.z] : p));
    }
    arm(kind);
    return;
  }
  if (!p) return;
  if (kind === 'patrol') {
    // the first click says whether it waits for the orders before it. Shift, or More orders, adds another stop
    if (!first) behind = later();
    first ||= p;
    route.push(p);
    hud.call(...p);
    if (route.length < 2 || (later() && route.length < STOPS))
      tell(
        route.length < 2
          ? `Now the second point${touch ? '' : '. Hold Shift to add more'}`
          : `${route.length} stops. ${touch ? 'Press Patrol again to start' : 'Let go of Shift to start'}`,
      );
    else setOff();
    return;
  }
  if (!first) {
    first = p;
    tell('Now how far out');
    return;
  }
  give({ kind, x: first[0], z: first[1], r: reachOf(p) });
  hud.call(...p);
  arm(kind);
}
let behind = false;
function setOff() {
  const ids = mine();
  if (ids.length) order(match, side, { kind: 'patrol', route, ids, ...(behind ? { queued: true } : {}) });
  tell(route.length > 2 ? 'Patrol round the stops' : 'Patrol to and fro');
  arm('patrol');
}
const reachOf = p => Math.max(SMALL, Math.min(LARGE, Math.hypot(p[0] - first[0], p[1] - first[1])));
const planned = () => {
  if (!DUTY.includes(mouse.mode)) return null;
  const to = mouse.on ? under(mouse.x, mouse.y) : null;
  return { kind: mouse.mode, a: first, route, to, r: first && to ? reachOf(to) : 0 };
};
// picks the place for the drone or the shells
const scout = (x, z) => {
  order(match, side, { kind: mouse.mode, x, z });
  hud.call(x, z);
};
const arm = m => {
  mouse.mode = mouse.mode === m ? '' : m;
  first = null;
  route = [];
  for (const b of all('#acts [aria-pressed]:not([data-a=more])'))
    b.setAttribute('aria-pressed', String(b.dataset.a === mouse.mode));
  for (const b of all('#orders [aria-pressed]')) b.setAttribute('aria-pressed', String(b.dataset.o === mouse.mode));
};
let lastTap = 0,
  lastId = 0;
function pick(x, y, add) {
  const u = whole(hud.at(x, y, side)),
    now = performance.now();
  if (!u) {
    return false;
  }
  if (now - lastTap < 380 && lastId === u.id && spec(u).move) {
    chosen = new Set(
      hud
        .inside({ x0: 0, y0: 0, x1: innerWidth, y1: innerHeight }, side)
        .filter(o => o.type === u.type)
        .map(o => o.id),
    );
    lastTap = 0;
    return true;
  }
  lastTap = now;
  lastId = u.id;
  if (add) {
    if (chosen.has(u.id)) chosen.delete(u.id);
    else chosen.add(u.id);
  } else chosen = new Set([u.id]);
  return true;
}
const STANCE = {
  chase: 'they go after every enemy they see',
  guard: 'they go after enemies that come near, then back to their place',
  hold: 'they fire at what comes in range, and stay where they are',
  quiet: "they don't fire until you tell them to attack",
};
// the stance asked for last. An order takes a moment to come back, so a second press counts on from here
let mood = null;
// ---------- watching two computer players: watching.js
const watching = makeWatching(
  { bar: $('wbar'), board: $('board'), feed: $('feed') },
  {
    match: () => match,
    see(k) {
      match.unveiled = k === 'all';
      side = k === 'all' ? 0 : k;
      chosen.clear();
      eyed = null;
      cardKey = '';
      sound.bind(match, side, chosen);
    },
    go(x, z) {
      stage.t.x = x;
      stage.t.z = z;
    },
    one: () => match && (chosen.size === 1 ? match.byId.get([...chosen][0]) : eyed?.unit && match.byId.get(eyed.unit)),
    face: u => ({
      src: `assets/ui/${spec(u).ids[u.side]}${spec(u).part ? '-' + spec(u).part : ''}.webp`,
      name: spec(u).name[u.side],
    }),
  },
);
// ---------- groups: teams.js
function store(n, ids = mine()) {
  if (ids.length) groups[n] = ids;
  tell(ids.length ? `Group ${n} saved` : 'Select the units for the group first', !ids.length);
}
function enlist(n) {
  const ids = mine();
  if (!ids.length) return tell('Select the units for the group first', true);
  const more = join(groups, n, ids);
  tell(more ? `${more} more in group ${n}` : `They are in group ${n} already`);
}
function recall(n) {
  if (!groups[n]) return;
  const all = groups[n].map(i => match.byId.get(i)).filter(alive),
    us = all.filter(u => !u.in || spec(u).plane); // the others ride in something, or stand in a bunker
  if (!us.length) return tell(all.length ? `Group ${n} is inside something` : `Nobody is left of group ${n}`, true);
  if (us.length === chosen.size && us.every(u => chosen.has(u.id))) {
    stage.t.x = us[0].x;
    stage.t.z = us[0].z;
  }
  chosen = new Set(us.map(u => u.id));
}
const living = i => {
  const u = match.byId.get(i);
  return alive(u) && u.side === side ? u : null;
};
const showTeams = makeTeams($('teams'), groups, {
  living,
  face: u => ({ src: `assets/ui/${pic(spec(u))}.webp`, name: spec(u).name[side] }),
  health: u => u.health / spec(u).health,
  pick: recall,
  store,
  drop(n) {
    groups[n] = undefined;
    tell(`Group ${n} is gone`);
  },
  chosen: () => mine(),
});
function form(to) {
  shape = to;
  cardKey = '';
  tell(
    shape === 'free'
      ? 'No formation: each goes at its own speed'
      : `${SHAPES[shape]}: from the next move they keep together, at the speed of the slowest`,
  );
}
// ---------- the formations to choose from: shapes.js
const shapes = makeShapes($('shapes'), {
  now: () => ({ shape, spread }),
  pick: form,
  widen(on) {
    spread = on;
    cardKey = '';
    tell(on ? 'Spread out: twice the room between them' : 'Close together');
  },
});
const command = {
  group() {
    const n = free(groups, living);
    if (n) store(n);
  },
  build() {
    const all = match.units.filter(u => u.side === side && alive(u) && u.type === 'engineer' && !u.in),
      u = all.find(u => u.order.kind === 'idle') || all[0];
    if (laying) stopLaying();
    if (u) chosen = new Set([u.id]);
    else tell('Make engineers at the command centre or a barracks first', true);
  },
  all() {
    chosen = new Set(
      match.units
        .filter(
          u =>
            u.side === side &&
            alive(u) &&
            !u.in &&
            spec(u).move &&
            !spec(u).plane &&
            !spec(u).takes &&
            spec(u).weapons.length,
        )
        .map(u => u.id),
    );
  },
  box() {
    arm('box');
  },
  advance() {
    if (mine().length) arm('advance');
  },
  hold() {
    give({ kind: 'hold' });
  },
  stop() {
    give({ kind: 'stop' });
  },
  rearm() {
    give({ kind: 'rearm' });
  },
  mend() {
    give({ kind: 'mend' });
  },
  treat() {
    give({ kind: 'treat' });
  },
  load() {
    give({ kind: 'load' });
  },
  unload() {
    // buildings have riders too, so this goes to everything that is selected
    if (chosen.size) order(match, side, { kind: 'unload', ids: [...chosen] });
  },
  home() {
    give({ kind: 'home' });
  },
  retreat() {
    give({ kind: 'retreat' });
  },
  shape() {
    if (mine().length < 2) return;
    const all = shapesFor(mine().map(i => match.byId.get(i)));
    form(all[(all.indexOf(shape) + 1) % all.length]);
  },
  shapes() {
    shapes.toggle();
    cardKey = '';
  },
  lights() {
    const us = mine()
      .map(i => match.byId.get(i))
      .filter(hasLights);
    if (!us.length || !stage.night.on) return;
    const on = us.every(u => u.dark);
    order(match, side, { kind: 'lights', ids: us.map(u => u.id), on });
    tell(on ? 'Lights on' : 'Lights off');
  },
  engine() {
    const us = mine()
      .map(i => match.byId.get(i))
      .filter(hasEngine);
    if (!us.length || !stage.night.on) return;
    const on = us.every(engineOff);
    order(match, side, { kind: 'engine', ids: us.map(u => u.id), on });
    tell(on ? 'Starting the engine' : 'Engine off');
  },
  stance() {
    const us = mine()
      .map(i => match.byId.get(i))
      .filter(stands);
    if (!us.length) return;
    const all = Object.keys(STANCES),
      now = performance.now(),
      was = mood?.id === us[0].id && now - mood.at < 2000 ? mood.to : stanceOf(us[0]),
      to = all[(all.indexOf(was) + 1) % all.length];
    mood = { id: us[0].id, to, at: now };
    order(match, side, { kind: 'stance', ids: us.map(u => u.id), stance: to });
    tell(`${STANCES[to]}: ${STANCE[to]}`);
  },
  more() {
    adding = !adding;
    cardKey = '';
    if (adding) tell('Tap one place after another. Press More orders again when you are done');
  },
};
for (const k of DUTY)
  command[k] = () => {
    if (k === 'patrol' && mouse.mode === k && route.length > 1) return setOff();
    if (mine().length) {
      arm(k);
      if (mouse.mode)
        tell(
          k === 'patrol'
            ? 'Pick the first point'
            : k === 'circle'
              ? 'Pick the middle'
              : mine().every(i => match.byId.get(i).type === 'truck')
                ? 'Pick the unit to follow'
                : 'Pick what to guard',
        );
    }
  };
for (const b of all('#orders button'))
  b.onclick = () => {
    if (running()) command[b.dataset.o]();
    b.blur();
  };

// the way a group will look, while the right button is held: from a, along face, to where the mouse is
let toward = null;
// a press on open ground with units that can go there
const marches = (x, y) => mine().length > 0 && !hud.at(x, y) && !hud.site(x, y, match) && !!under(x, y);
function facingTo(from, x, y) {
  const a = under(from[0], from[1]),
    b = under(x, y);
  toward = a && b && Math.hypot(b[0] - a[0], b[1] - a[1]) > 1 ? { a, b, face: facing(b[0] - a[0], b[1] - a[1]) } : null;
}
// turns the building that is being placed towards the mouse, in steps of 15 degrees so that a row lines up
function aimAt(x, y) {
  const p = under(x, y);
  if (!p || !laying || Math.hypot(p[0] - laying.x, p[1] - laying.z) < 3) return;
  laying.turn =
    Math.round(facing(p[0] - laying.x, p[1] - laying.z) / (Math.PI / 12)) * (Math.PI / 12) +
    (TYPES[laying.type].looks || 0);
  check();
}
// the key that was pressed, as the list of keys names it
function keyOf(e) {
  return e.key.length === 1 ? e.key.toLowerCase() : e.key;
}
function hands(cv) {
  const P = new Map();
  let how = '',
    start = null,
    pd = 0,
    pa = 0;
  const T = () => stage.t,
    drag = (dx, dy) => {
      const m = reach(T().zoom) * 0.0011 * 1.05;
      stage.pan(dx * m, dy * m * 1.35);
    };
  cv.oncontextmenu = e => e.preventDefault();
  cv.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      if (!running()) return;
      const d = -Math.sign(e.deltaY) * Math.min(0.05, Math.abs(e.deltaY) * 0.0006),
        b = d > 0 && under(e.clientX, e.clientY),
        t = T(),
        z = t.zoom;
      t.zoom = Math.max(0.12, Math.min(0.8, z + d));
      if (b) {
        const k = Math.min(0.35, (t.zoom - z) * 7);
        t.x += (b[0] - t.x) * k;
        t.z += (b[1] - t.z) * k;
      }
    },
    { passive: false },
  );
  cv.addEventListener('pointerdown', e => {
    if (!running()) return;
    cv.setPointerCapture(e.pointerId);
    P.set(e.pointerId, [e.clientX, e.clientY]);
    pd = pa = 0;
    if (P.size > 1) {
      how = 'pinch';
      mouse.box = null;
      if (laying?.line) laying.a = null;
      return;
    }
    start = [e.clientX, e.clientY, e.button, false];
    const finger = e.pointerType === 'touch';
    how =
      e.button === 2
        ? 'turn'
        : e.button === 1
          ? 'pan'
          : laying?.line
            ? 'line'
            : finger && mouse.mode !== 'box'
              ? 'pan'
              : laying
                ? 'aim'
                : 'box';
    if (how === 'line') {
      laying.a = under(e.clientX, e.clientY);
      put(e.clientX, e.clientY);
    }
    // a building stays where the button went down. Dragging turns it
    if (how === 'aim') put(e.clientX, e.clientY);
    // with units selected, the right button is for them: a drag from open ground says which way they look there
    if (how === 'turn' && !laying && !mouse.mode && !e.altKey && marches(e.clientX, e.clientY)) how = 'face';
  });
  cv.addEventListener('pointermove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.on = e.pointerType === 'mouse';
    if (laying && mouse.on && how !== 'turn' && how !== 'aim') put(e.clientX, e.clientY);
    const p = P.get(e.pointerId);
    if (!p || !running()) return;
    const dx = e.clientX - p[0],
      dy = e.clientY - p[1];
    p[0] = e.clientX;
    p[1] = e.clientY;
    if (how === 'pinch') {
      if (P.size < 2) return;
      const [a, b] = [...P.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]),
        r = Math.atan2(b[1] - a[1], b[0] - a[0]);
      if (pd) {
        T().zoom = Math.max(0.12, Math.min(0.8, T().zoom + (d - pd) * 0.0022));
        let q = r - pa;
        if (q > Math.PI) q -= 2 * Math.PI;
        if (q < -Math.PI) q += 2 * Math.PI;
        T().yaw += q;
        drag(dx / 2, dy / 2);
      }
      pd = d;
      pa = r;
      return;
    }
    if (!start) return;
    if (how === 'line') return void (mouse.on || put(e.clientX, e.clientY));
    if (!start[3] && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < (e.pointerType === 'touch' ? 10 : 5))
      return;
    start[3] = true;
    if (how === 'pan') drag(dx, dy);
    else if (how === 'turn') stage.turn(dx, dy);
    else if (how === 'aim') aimAt(e.clientX, e.clientY);
    else if (how === 'face') facingTo(start, e.clientX, e.clientY);
    else mouse.box = { on: true, x0: start[0], y0: start[1], x1: e.clientX, y1: e.clientY };
  });
  const up = (e, lost) => {
    if (!P.delete(e.pointerId)) return;
    const s = start,
      b = mouse.box;
    if (how === 'pinch') {
      if (!P.size) how = '';
      start = null;
      return;
    }
    const was = how,
      way = toward;
    start = null;
    mouse.box = null;
    how = '';
    toward = null;
    if (lost || !s || !running()) return;
    shifted = e.shiftKey;
    const x = e.clientX,
      y = e.clientY,
      finger = e.pointerType === 'touch';
    // the end of a line. With a mouse it is built at once. A finger hides where it is, so it gets to look first
    if (laying?.line && s[2] === 0) {
      put(x, y);
      if (!finger) raise();
      return;
    }
    if (laying && was === 'aim') return raise(e.shiftKey);
    if (was === 'face' && way) {
      if (give({ kind: 'move', x: way.a[0], z: way.a[1], face: way.face })) hud.call(...way.a);
      return;
    }
    if (was === 'face') s[3] = false; // the hand slipped a little: still a plain click
    if (laying && !s[3]) {
      if (s[2] === 2) stopLaying();
      else if (s[2] === 0) {
        put(x, y);
        if (!finger) raise();
      }
      return;
    }
    if (s[3]) {
      if (b) {
        const got = hud.inside(b, side).map(u => u.id);
        if (got.length) eyed = null;
        if (got.length || !e.shiftKey) chosen = new Set([...(e.shiftKey ? chosen : []), ...got]);
        if (mouse.mode === 'box') arm('box');
      }
      return;
    }
    if (s[2] === 2) {
      if (mouse.mode) arm(mouse.mode);
      else send(x, y, 'move');
      return;
    }
    if (s[2] === 1) return;
    if (DUTY.includes(mouse.mode)) {
      watchAt(x, y);
      return;
    }
    if (PICKS.includes(mouse.mode)) {
      const p = under(x, y);
      if (p) scout(...p);
      arm(mouse.mode);
      return;
    }
    if (mouse.mode === 'meet') {
      send(x, y, 'move');
      arm('meet');
      return;
    }
    if (mouse.mode === 'advance') {
      send(x, y, 'advance');
      if (!later()) arm('advance');
      return;
    }
    if (mouse.mode === 'box') {
      arm('box');
    }
    // a finger has no right button: a tap on a cache, a well or a building that needs work gives the order
    if (finger && mine().length) {
      const near = whole(hud.at(x, y, side)),
        b =
          ((needy(mending(hud.at(x, y, side))) || (near && (worn(near) || near.lamed))) &&
            mine().some(i => match.byId.get(i).type === 'engineer')) ||
          (near?.type === 'repair' && done(near) && mine().some(i => spec(match.byId.get(i)).move === 'vehicle')) ||
          (near?.type === 'hospital' && done(near) && mine().some(i => spec(match.byId.get(i)).men)) ||
          (near && spec(near).garrison && done(near) && mine().some(i => spec(match.byId.get(i)).move === 'soldier')) ||
          mine().every(i => near && choice(match, match.byId.get(i), near));
      const o = !near && hud.site(x, y, match);
      if (b || o) {
        eyed = o ? { site: o.i } : null;
        send(x, y, 'move');
        return;
      }
    }
    // one of your own, or open ground, closes the panel. A look at something else leaves your selection alone
    const own = !shown?.duel && pick(x, y, e.shiftKey);
    const foe = !own && (hud.at(x, y, 1 - side) || (shown?.duel && hud.at(x, y, side))),
      o = !own && !foe && hud.site(x, y, match);
    eyed = foe ? { unit: foe.id } : o ? { site: o.i } : null;
    if (own) return;
    if (finger && mine().length) send(x, y, 'move');
    else if (!eyed && !e.shiftKey) chosen.clear();
  };
  cv.addEventListener('pointerup', e => up(e));
  cv.addEventListener('pointercancel', e => up(e, true));
  document.addEventListener('pointerleave', () => (mouse.on = false));
  const mini = $('mini');
  let held = false;
  const go = e => {
    const [x, z] = hud.place(e, side);
    T().x = x;
    T().z = z;
  };
  mini.oncontextmenu = e => e.preventDefault();
  mini.addEventListener('pointerdown', e => {
    if (!running()) return;
    mini.setPointerCapture(e.pointerId);
    if (PICKS.includes(mouse.mode)) {
      if (e.button !== 2) scout(...hud.place(e, side));
      arm(mouse.mode);
      return;
    }
    if (e.button === 2 || mouse.mode === 'advance') {
      const [x, z] = hud.place(e, side),
        k = mouse.mode === 'advance' ? 'advance' : 'move';
      shifted = e.shiftKey;
      if (give({ kind: k, x, z })) hud.call(x, z, k === 'advance');
      if (mouse.mode && !later()) arm(mouse.mode);
      return;
    }
    held = true;
    go(e);
  });
  mini.addEventListener('pointermove', e => {
    mouse.on = false;
    if (held) go(e);
  });
  for (const n of ['pointerup', 'pointercancel']) mini.addEventListener(n, () => (held = false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (e.repeat) return;
      if (!$('sheet').hidden) {
        sheet();
        return;
      }
      if (mode === 'panel' || (mode === 'menu' && panel !== 'home')) show('back');
      else if (mode === 'play') {
        if (laying) stopLaying();
        else if (mouse.mode) arm(mouse.mode);
        else pause($('paused').hidden);
      }
      return;
    }
    if (!$('sheet').hidden) return;
    if (!running() || e.altKey || e.metaKey) return;
    const k = keyOf(e);
    // Shift and a number: these come to the group as well
    if (e.shiftKey && /^Digit[1-9]$/.test(e.code)) {
      e.preventDefault();
      if (!e.repeat) enlist(+e.code[5]);
      return;
    }
    if (/^[1-9]$/.test(k)) {
      e.preventDefault();
      if (e.repeat) return;
      if (e.ctrlKey) store(k);
      else recall(k);
      return;
    }
    if (e.ctrlKey) return;
    // a key that is held down repeats. Only the camera goes on with it
    const at = a => k === KEY(a) && k,
      is = a => !e.repeat && at(a);
    if ([' ', 'Tab'].includes(k) || (/^F\d/.test(k) && (at('wiki') || at('tuning')))) e.preventDefault();
    if (is('army')) command.all();
    else if (is('build')) command.build();
    else if (is('turn') && laying) turnIt();
    else if (is('attack')) command.advance();
    else if (is('hold')) command.hold();
    else if (is('stop')) command.stop();
    else if (is('rearm')) command.rearm();
    else if (DUTY.some(is)) command[DUTY.find(is)]();
    else if (is('load')) command.load();
    else if (is('unload')) command.unload();
    else if (is('home')) command.home();
    else if (is('retreat')) command.retreat();
    else if (is('shape')) command.shape();
    else if (is('stance')) command.stance();
    else if (is('lights')) command.lights();
    else if (is('engine')) command.engine();
    else if (is('wiki')) sheet('wiki', about());
    else if (is('tuning')) sheet('tune', about());
    else if (is('nightVision')) sights('night');
    else if (is('thermal')) sights('thermal');
    else if (at('zoomIn') || (KEY('zoomIn') === '+' && k === '=')) T().zoom = Math.min(0.8, T().zoom + 0.05);
    else if (at('zoomOut')) T().zoom = Math.max(0.12, T().zoom - 0.05);
    else keys.add(k);
  });
  addEventListener('keyup', e => {
    keys.delete(keyOf(e));
    if (e.key !== 'Shift') return;
    // Attack stays on while Shift is held. After that a plain click would throw the waiting orders away
    if (mouse.mode === 'advance' && shifted) arm('advance');
    shifted = false;
    if (laying?.several) stopLaying();
    if (mouse.mode === 'patrol' && route.length > 1) setOff();
  });
  addEventListener('blur', () => {
    keys.clear();
    mouse.on = false;
  });
}
function travel(dt) {
  const on = (...k) => (k.some(k => keys.has(k)) ? 1 : 0),
    E = 3,
    edge = set.edge === 'on' && mouse.on && !mouse.box;
  let f = on(KEY('up'), 'ArrowUp') - on(KEY('down'), 'ArrowDown'),
    g = on(KEY('right'), 'ArrowRight') - on(KEY('left'), 'ArrowLeft');
  if (edge) {
    if (mouse.y <= E) f = 1;
    if (mouse.y >= innerHeight - 1 - E) f = -1;
    if (mouse.x <= E) g = -1;
    if (mouse.x >= innerWidth - 1 - E) g = 1;
  }
  const s = Math.max(8, reach(stage.t.zoom) * 0.75) * dt * set.speed;
  if (f || g) stage.pan(-g * s, f * s);
  const r = on(KEY('turnRight')) - on(KEY('turnLeft'));
  if (r) stage.t.yaw += r * dt * 1.5;
}

// ---------- every picture
// one step of a battle between people: the orders of this turn are already waiting in the match
function runTurn() {
  army.remember();
  tape.step();
  step(match);
  hear();
}
let lag = 0,
  count = 0,
  lift = 0,
  stale = false, // something moved since the shadows were last drawn
  corners = [];
function frame(dt) {
  const { v, t } = stage;
  if (mode === 'menu' || mode === 'load' || (mode === 'panel' && !fighting)) {
    drift += dt;
    const p = pose();
    fast = Math.max(0, fast - dt);
    p.yaw = near(p.yaw, v.yaw);
    Object.assign(t, p);
  } else if (running()) travel(dt);
  if (shown?.duel && mode === 'play') watching.frame(t);
  if (line) {
    // it goes on behind the menus
    lag = line.advance(dt, runTurn) * DT;
    if (match.over && mode !== 'over' && (ended ||= 2.6) && (ended -= dt) <= 0) finish();
  } else if (running() || mode === 'over' || (match.over && mode === 'play')) {
    lag = Math.min(0.35 * haste, lag + dt * haste);
    while (lag >= DT) {
      lag -= DT;
      army.remember();
      const stop = tape?.step();
      if (stop) {
        lag = 0;
        if (!match.over && mode === 'play') finish(stop);
        break;
      }
      if (!asleep) think?.();
      step(real);
      hear();
    }
    if (match.over && mode === 'play' && !ended) ended = 2.6;
    if (ended && mode === 'play' && (ended -= dt) <= 0) finish();
  }
  const live = mode === 'play' || mode === 'over';
  if (count % 8 === 0) for (const u of unmown) if (sighted(match, u, side)) (unmown.delete(u), mow(u));
  if (count % 30 === 0 && unfelled.size)
    for (const [t, turn] of unfelled) if (beside(t)) (unfelled.delete(t), timber(t, turn, true));
  if (count % 8 === 0)
    stage.map.parts.sites?.userData.show(
      match.sites.map(s => ({ left: 1, flag: mode === 'menu' || match.unveiled ? s.side : s.flag[side] })),
    );
  army.ghost = laying && !laying.line && live ? { ...laying, side } : null;
  if (laying && count % 6 === 0) check();
  {
    const night = stage.night.on,
      v = stage.vision;
    fx.night(night);
    if (night) fetchHeat();
    document.body.toggleAttribute('data-night', night);
    // the thermal sight belongs to a unit: without one selected it is gone
    const hot = night && mine().some(i => thermal(match.byId.get(i)));
    if (v.mode === 'thermal' && !hot) v.set('');
    $('thermal').hidden = !hot;
    for (const id of ['night', 'thermal'])
      $(id === 'night' ? 'nvg' : id).setAttribute('aria-pressed', String(v.mode === id));
    const spots = marks?.(match, army) || [];
    if (v.mode) army.warm();
    v.spots(v.mode === 'thermal' ? spots : []);
    if (v.mode === 'night' && glints) v.marks(glints(match, army, side));
  }
  stage.frame(dt, () => {
    {
      // on a phone held upright the menu covers the lower part, so the picture moves up
      const want = !live && tall() ? (panel === 'setup' ? 0.25 : 0.1) : 0;
      lift += (want - lift) * Math.min(1, dt * (live ? 20 : 5));
      const C = stage.camera;
      if (lift > 0.004) C.setViewOffset(innerWidth, innerHeight, 0, innerHeight * lift, innerWidth, innerHeight);
      else if (C.view) C.clearViewOffset();
    }
    stage.camera.updateMatrixWorld();
    const moved = army.update(
      stage.camera,
      line || running() || mode !== 'play' ? dt : 0,
      fighting ? lag / DT : 1,
      fighting ? side : set.side,
    );
    const walls = wallView(match, fighting ? side : set.side, laying && live ? laying.pieces : null, dt, stage.camera);
    // a phone redraws shadows on every third frame only, so a move is remembered until then
    const falling = stage.map.parts.plants?.userData.sway?.(dt);
    stale ||= moved || walls || falling;
    // the gun battery moves only while a strike is on, but its people breathe all the time
    stale = battery(match) || stale;
    if (stale && (!LOW || count % 3 === 0)) {
      stage.redraw();
      stale = false;
    }
    if (line || $('paused').hidden) fx.update(dt, stage.camera, stage.r.domElement.height, match, army);
    count++;
    if (live) {
      if (mouse.on && !mouse.box && count % 4 === 0) {
        const u = hud.at(mouse.x, mouse.y);
        mouse.house =
          !u && !mouse.mode && !laying && !shown
            ? houseUnder(
                mouse.x,
                mouse.y,
                [...chosen].map(i => match.byId.get(i)),
              )
            : null;
        mouse.over = u && u.side !== side && chosen.size ? u.id : 0;
        stage.r.domElement.style.cursor =
          ['advance', ...PICKS].includes(mouse.mode) || mouse.over
            ? 'crosshair'
            : u || mouse.house
              ? 'pointer'
              : 'default';
      }
      hud.draw(stage.camera, dt, {
        match,
        side,
        chosen,
        eyed,
        laying,
        spying: mouse.mode === 'spy' && mouse.on && under(mouse.x, mouse.y),
        aiming: mouse.mode === 'strike' && mouse.on && under(mouse.x, mouse.y),
        mark,
        plan: planned(),
        toward,
        box: { ...(mouse.box || {}), over: mouse.over, house: mouse.on && mouse.house },
        far: reach(v.zoom),
      });
      if (count % 8 === 0) {
        corners = [
          [0, 0],
          [innerWidth, 0],
          [innerWidth, innerHeight],
          [0, innerHeight],
        ].map(p => under(...p) || null);
        if (corners.some(c => !c || Math.hypot(...c) > 2600)) {
          const y = innerHeight * 0.28;
          corners[0] = under(0, y);
          corners[1] = under(innerWidth, y);
        }
        corners = corners.filter(Boolean);
      }
      hud.small(stage.camera, dt, { match, side, chosen, corners, laying, mark });
      if (count % 6 === 0) {
        cards();
        showFacts();
        if (shown?.duel) watching.tell();
        $('clock').textContent = clock(match.t);
        if (match.challenge) $('goal').textContent = progress(match);
        const n = match.units.filter(u => u.side === side && alive(u) && spec(u).move && !spec(u).spy).length;
        const S = match.sides[side];
        $('money').textContent = '$' + Math.floor(S.money).toLocaleString('en');
        $('oil').textContent = Math.floor(S.oil).toLocaleString('en') + ' oil';
        $('power').textContent = innerWidth < 700 ? `Power ${S.used}/${S.made}` : `Power ${S.used} of ${S.made}`;
        $('power').className = S.low ? 'bad' : '';
        $('count').textContent = `${n} of ${MOST} units`;
        if (count % 30 === 0 || match.challenge?.id === 'first') advise();
      }
    } else hud.draw(stage.camera, dt, {});
  });
  const open = live && $('paused').hidden && (line || $('sheet').hidden);
  sound.frame(dt, open, stage.camera.matrixWorld.elements, chosen);
  if (hush && (hush -= dt) <= 0) {
    hush = 0;
    $('say').className = '';
  }
}

let loaded;
const ready = new Promise(r => (loaded = r));
const lobby = makeLobby({
  ready,
  show,
  choice: () => ({ seat: set.side, quick: set.length === 'quick', night: set.light === 'night' }),
  begin: net => {
    begin(net.seed, null, net);
    return match;
  },
  match: () => match,
  finish,
  leave,
});
const saves = makeSaves({
  ready,
  show,
  setMode,
  playing: () => {
    if (!fighting || line || shown || !tape) return null;
    const { x, z, yaw, pit, zoom } = stage.t;
    return { match, tape, view: { eye: { x, z, yaw, pit, zoom }, groups } };
  },
  begin: back => begin(undefined, null, null, back),
});

// night vision and thermal sights: only what this player sees, never the battle itself. Press again to look normally
// what is warm, and who has a thermal sight (heat-marks.js). Fetched with the first night battle
let marks = null,
  thermal = () => false,
  glints = null, // lasers, strobes and chem lites (ir-marks.js)
  fetching = null;
const fetchHeat = () =>
  (fetching ||= import('./heat-marks.js').then(m => {
    thermal = m.thermal;
    marks = m.makeHeatMarks();
    return import('./ir-marks.js').then(m => (glints = m.makeIrMarks()));
  }));
function sights(mode) {
  const v = stage?.vision;
  if (!v || !running()) return;
  if (!stage.night.on) return tell('Night vision is for night battles', true);
  if (mode === 'thermal' && !mine().some(i => thermal(match.byId.get(i))))
    return tell('Select a tank or an attack helicopter for its thermal sight', true);
  v.set(v.mode === mode ? '' : mode);
}
$('nvg').onclick = () => sights('night');
$('thermal').onclick = () => sights('thermal');

async function boot() {
  const far = loading(LOW);
  stage = null;
  const s = await makeStage({
    cv: $('c'),
    LOW,
    only: (Q.get('only') || 'ground,plants,buildings,props,bridge,dressing,smoke,sites').split(','),
    say: t => ($('note').textContent = t),
  });
  const net = s.scene.getObjectByName('ground')?.geometry,
    drawn = net ? skin(net, SIZE, height) : height;
  floor = (x, z) => stand(x, z, drawn);
  const ground = floor;
  // a tenth of all the code, and the menu doesn't need it
  const { makeArmy } = await import('./army.js');
  army = makeArmy({ scene: s.scene, low: LOW, ground, say: t => ($('note').textContent = t) });
  fx = makeEffects({ scene: s.scene, low: LOW, ground, overlay: s.overlay });
  army.weld = fx.weld;
  army.turned = fx.turned;
  army.plants = s.map.parts.plants?.userData;
  // where soldiers stand in each house, on the map
  const rooms = new Map();
  army.house = i => {
    if (rooms.has(i)) return rooms.get(i);
    const b = s.map.parts.buildings?.getObjectByName('building:' + match.houses[i].name);
    if (!b) return null;
    const c = Math.cos(b.rotation.y),
      n = Math.sin(b.rotation.y),
      base = b.position.y;
    const l = (b.userData.posts || []).map(([x, y, z, u, v]) => ({
      x: b.position.x + x * c + z * n,
      z: b.position.z - x * n + z * c,
      y,
      base,
      dx: u * c + v * n,
      dz: v * c - u * n,
      turn: facing(u * c + v * n, v * c - u * n),
    }));
    rooms.set(i, l);
    return l;
  };
  hud = makeHud({ sheet: $('over'), mini: $('mini'), army, ground, point: new THREE.Vector3() });
  wallView = makeWallView({ scene: s.scene, low: LOW, ground });
  battery = makeBattery(s.scene, c => visible(match, c, fighting ? side : set.side));
  stage = s;
  s.night.from(() => shining({ match, army, fx, low: LOW, eye: s.camera.position, side: fighting ? side : set.side }));
  hands($('c'));
  parade();
  Object.assign(s.v, pose());
  Object.assign(s.t, s.v);
  if (s.map.failed.length) $('note').textContent = 'Some of the map did not load: ' + s.map.failed.join(', ');
  if (!still) s.prepare().then(() => s.run(frame));
  const every = setInterval(() => far.units([...army.kinds.values()].filter(k => k.ready).length / 4), 200);
  // the picture gives way to the live map once the first tanks stand there
  const first = setInterval(() => {
    if (army.kinds.get('tank1')?.ready) {
      clearInterval(first);
      document.body.classList.add('live');
    }
  }, 100);
  army.ready.then(() => {
    clearInterval(every);
    far.done();
    if (waiting) begin(undefined, waiting === true ? null : waiting);
    loaded();
    window.ready = 1;
    window.game.came = far.came();
  });
  // for tests, and for the tuning panel while it lies over a battle. who: 0 is the player's side, 1 the enemy
  // between people the testing tools do nothing, and the page hands out neither the match nor orders: the fog is only
  // drawing. The play test on this computer may, with ?line=
  const closed = () => !!line && !(['localhost', '127.0.0.1'].includes(location.hostname) && Q.has('line'));
  const test = {
    on: () => mode === 'play' && !match.over && !shown && !line,
    speed(n) {
      if (line) return 'Not in a battle with friends';
      haste = n;
      return `Speed × ${n}`;
    },
    money(who, n, oil = 0) {
      if (line) return 'Not in a battle with friends';
      tape.spoil('Test tools were used in this battle');
      const S = match.sides[who ? 1 - side : side];
      S.money += n;
      S.oil += oil;
    },
    sleep() {
      if (line) return 'Not in a battle with friends';
      tape.spoil('Test tools were used in this battle');
      asleep = !asleep;
      return asleep ? 'The enemy player does nothing now' : 'The enemy player is awake';
    },
    add(type, who, n) {
      if (line) return 'Not in a battle with friends';
      const s = who ? 1 - side : side,
        t = stage.t,
        T = SPECS[s][type],
        a = s ? -Math.PI / 2 : Math.PI / 2;
      if (match.units.filter(u => u.side === s && alive(u) && spec(u).move).length + n > MOST)
        return `${MOST} units is the most`;
      tape.spoil('Test tools were used in this battle');
      for (let i = 0; i < n; i++) {
        let x = t.x + (i - (n - 1) / 2) * (T.radius * 2 + 4),
          z = t.z + (who ? -1 : 1) * (side ? -1 : 1) * 70;
        if (T.move !== 'air') [x, z] = match.nav.near(T.move, x, z);
        spawn(match, { side: s, type, x, z, turn: a });
      }
      return `${T.name[s]}: ${n} more, in the middle of your view`;
    },
  };
  window.game = {
    test,
    sheet,
    reach,
    lay,
    put,
    raise,
    get laying() {
      return laying;
    },
    stage: s,
    came: far.came(),
    army,
    fx,
    hud,
    sound,
    frame,
    begin,
    get match() {
      return closed() ? null : match;
    },
    get tape() {
      return closed() ? null : tape;
    },
    get mode() {
      return mode;
    },
    select: ids => {
      chosen = new Set(ids);
    },
    order: o => closed() || order(match, side, o),
    chosen: () => [...chosen],
    project: u => {
      const l = army.look(u);
      return hud.screen(s.camera, l.X, l.y + 1, l.Z);
    },
  };
}
function fetchMap() {
  if (asked) return;
  asked = true;
  boot().catch(cannot);
}
function cannot(e) {
  console.error(e);
  $('note').textContent = 'This browser could not start the 3D view. Try a current version of Chrome, Edge or Safari.';
  setMode('menu');
  $('start').disabled = true;
  $('soon').textContent = '';
}
// tests look at a still picture. Whoever has played before has most of the map in the browser already
if (still || set.played) fetchMap();
