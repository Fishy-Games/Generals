// Keeps the battle that is being played in this browser, so that it goes on after the page was closed. main.js uses it, and
// tools/save.mjs tests it. The first half draws nothing.
// What is kept is the file of replay.js: the starting number and the player's orders. Going on plays them again without
// drawing, which gives the same battle to the last figure, the computer player's plans included. A copy of the whole match
// would open sooner, but every file of the rules would have to hand over all it remembers, and one thing forgotten would
// make another battle of it without a word
import { DT, LEVELS, retune } from './rules.js';
import { riverMatch } from './river.js';
import { makeEnemy } from './enemy.js';
import { step } from './match.js';
import { record, watch, load, mark, numbers } from './replay.js';
import { clock } from './history.js';
import { CHALLENGES } from './challenges.js';

export const PLACE = 'generals-battle';
const EVERY = 30, // seconds between two saves. Proposed
  YOUNG = 60, // seconds: a battle this young doesn't push out the save of another one. Proposed
  SLICE = 80; // milliseconds of catching up before the page gets a turn
const LOST = "The battle didn't come out the same, so it can't go on. That is a fault in the game: please report it.";
const $ = i => document.getElementById(i);

// what is kept, or null: {at: when, view: the camera and the groups, battle: the file as words, file: the same, opened}.
// The file is only looked at here. load() in replay.js checks all of it before it is played
export function peek(storage) {
  try {
    const s = JSON.parse(storage.getItem(PLACE)),
      file = JSON.parse(s.battle);
    if (!Number.isFinite(s.at) || !Object.hasOwn(LEVELS, file.level) || !Number.isFinite(file.ticks)) return null;
    return { at: s.at, view: s.view, battle: s.battle, file };
  } catch {
    return null; // nothing kept, not ours, or a browser that keeps nothing
  }
}
// only the battle's own save is forgotten: another one may be waiting
export function forget(storage, seed) {
  if (peek(storage)?.file.seed === seed) storage.removeItem(PLACE);
}
// Keeps the battle as it is at this moment. '' or why it could not. stale() is asked before anything is written.
// The words are made at once, and written before a page that is being closed is gone: nothing here waits for a timer
export async function store(storage, { match, tape, view }, stale = () => false) {
  const old = peek(storage);
  if (old && old.file.seed !== match.seed && match.t < YOUNG)
    return 'Your saved battle is still kept. This one takes its place after a minute.';
  let battle;
  try {
    battle = await tape.save();
  } catch (e) {
    return e.message;
  }
  if (stale() || match.over) return '';
  try {
    storage.setItem(PLACE, JSON.stringify({ at: Date.now(), view, battle }));
    return '';
  } catch {
    return "This browser has no room to keep it, or doesn't allow it.";
  }
}
// Plays a kept battle up to where it was left. {match, think, tape, file, placed: the buildings and walls that were put
// up}. Throws with words for the player. told(0 to 1) may say no, and then it stops with null
export async function resume(words, told = () => true) {
  const file = await load(new Blob([words])),
    { seed, side, level } = file;
  retune(undefined, file.quick);
  const match = riverMatch({ seed }),
    think = makeEnemy(match, 1 - side, level),
    old = watch(match, file),
    placed = [],
    bell = new MessageChannel(), // not a timer: those nearly stand still in a hidden tab
    turn = () =>
      new Promise(done => {
        bell.port1.onmessage = done;
        bell.port2.postMessage(0);
      });
  match.seed = seed;
  try {
    let until = 0;
    while (match.tick < file.ticks) {
      if (old.step()) throw new Error(LOST);
      think();
      step(match);
      for (const e of match.events.splice(0)) {
        if (e.kind === 'placed') placed.push(match.byId.get(e.id));
        if (e.kind === 'taken') match.sites[e.site].lastSide = e.side; // main.js says "You lost the well" by it
      }
      if (performance.now() < until) continue; // the first step asks at once
      if (told(match.tick / file.ticks) === false) return null;
      await turn();
      // the tuning panel in another tab
      if (numbers() !== file.numbers) throw new Error('The numbers changed, so the battle could not go on. Try again.');
      until = performance.now() + SLICE;
    }
  } finally {
    bell.port1.close();
  }
  if (mark(match) !== file.end) throw new Error(LOST);
  // the orders of the very last moment were given, but not carried out yet
  for (const [tick, o] of file.orders) if (tick === file.ticks) match.inbox.push({ ...structuredClone(o), side });
  return { match, think, file, placed, tape: record(match, { seed, side, level, from: file }) };
}

// The page's side of it: saves by itself, and "Continue" at the top of the menu.
// playing(): {match, tape, view} of a battle against the computer, or null. begin(back): it is on the screen again
export function makeSaves({ ready, playing, begin, setMode, show }) {
  let turn = 0, // which save is the newest
    storage = null,
    busy = false;
  try {
    storage = localStorage;
  } catch {} // a browser that keeps nothing
  const button = document.createElement('button');
  button.id = 'continue';

  function paint() {
    const s = storage && peek(storage),
      nav = document.querySelector('#home nav');
    $('replaces').hidden = !s;
    if (!s) return button.remove();
    const { side, level, ticks, quick, night, challenge } = s.file,
      when = new Date(s.at).toLocaleString('en', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
    button.innerHTML = `Continue<small></small>`;
    button.lastChild.textContent =
      `${side ? 'Russia' : 'USA'} against ${LEVELS[level].name}${quick ? ', quick' : ''}${night ? ', at night' : ''}, ${Object.hasOwn(CHALLENGES, challenge) ? `“${CHALLENGES[challenge].name}”, ` : ''}` +
      `${clock(ticks * DT)} played. Saved ${when}`;
    if (!button.isConnected) nav.prepend(button);
  }
  const say = words => ($('kept').textContent = words);

  // saves now, or forgets the battle when it is over
  async function save() {
    const now = playing();
    if (!now) return say('');
    const mine = ++turn;
    if (!storage) return say("This battle isn't kept: this browser doesn't allow it.");
    if (now.match.over) {
      forget(storage, now.match.seed);
      return paint();
    }
    const at = clock(now.match.t),
      why = await store(storage, now, () => mine !== turn);
    if (mine !== turn) return;
    say(why ? `Not kept for later. ${why}` : `Kept at ${at}. You can close the page and continue later.`);
    paint();
  }

  button.onclick = async () => {
    const s = peek(storage);
    if (!s || busy) return paint();
    const words = $('load').querySelector('p'),
      bar = $('load').querySelector('b'),
      was = words.textContent,
      back = document.createElement('button');
    let off = false;
    busy = true;
    back.textContent = 'Back to the menu';
    back.onclick = () => {
      off = true;
      setMode('menu');
    };
    $('load').append(back);
    setMode('load');
    try {
      await ready;
      const got =
        !off &&
        (await resume(s.battle, part => {
          words.textContent = `Bringing your battle back: ${Math.floor(part * 100)}%`;
          bar.style.width = part * 100 + '%';
          return !off;
        }));
      if (got && !off) begin({ ...got, view: s.view });
    } catch (e) {
      setMode('menu');
      show('home');
      // an Error with words for the player. Anything else is a fault of the game
      if (e.name !== 'Error') console.error(e);
      $('refused').textContent = e.name === 'Error' ? e.message : "That battle can't be continued.";
    } finally {
      busy = false;
      back.remove();
      words.textContent = was;
      bar.style.width = '100%';
    }
  };

  setInterval(save, EVERY * 1000);
  // a phone may close a page that is out of sight without another word
  addEventListener('visibilitychange', () => document.hidden && save());
  addEventListener('pagehide', save);
  addEventListener('storage', e => e.key === PLACE && paint());
  paint();
  return { save };
}
