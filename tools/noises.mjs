// Tests the sound of the battle: every weapon and engine has a recording that we have and may use, nothing gives away an
// enemy who isn't seen, far away is quieter, only so many play at once, nothing is fetched before it is needed, and the
// rules of the battle know nothing of it. No battle is played: the events are made here.
// npm run check runs it. Alone: node tools/noises.mjs
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { riverMatch } from '../core/game/river.js';
import { spawn } from '../core/game/match.js';
import { spec } from '../core/game/rules.js';
import { DATA } from '../core/game/data.js';
import { GUNS, ENGINES, CARRY, files, makeEar, credits } from '../core/game/noises.js';
import { makeSound, mixed, volume, onset, ranked, SHOTS, HUMS, VOLUME } from '../core/game/sound.js';
import { parts } from '../core/game/replay.js';

// a pretend browser that plays nothing and counts
function pretend() {
  const param = () => ({ value: 0, setTargetAtTime(v) { this.value = v; } }),
    node = o => ({ connect() {}, ...o }),
    ctx = {
      state: 'suspended',
      currentTime: 0,
      started: [],
      destination: {},
      resume() {
        ctx.state = 'running';
        return Promise.resolve();
      },
      createGain: () => node({ gain: param() }),
      createStereoPanner: () => node({ pan: param() }),
      createBiquadFilter: () => node({ frequency: param() }),
      createDynamicsCompressor: () => node({}),
      createBufferSource: () =>
        node({
          playbackRate: param(),
          start() {
            ctx.started.push(this);
          },
          stop() {
            this.stopped = true;
          },
        }),
      decodeAudioData: name =>
        Promise.resolve({ name, duration: 2, sampleRate: 10, getChannelData: () => new Float32Array([0, 1]) }),
    };
  return ctx;
}
const settle = () => new Promise(r => setTimeout(r, 0));

export async function test() {
  const er = [],
    ok = (c, why) => c || er.push(why),
    list = JSON.parse(fs.readFileSync('assets/sound/sources.json', 'utf8')),
    record = new Map(list.map(e => [e.files[0], e]));

  // ---------- the choice of recordings
  for (const f of files()) {
    const e = record.get(f + '.ogg');
    if (!e) ok(false, `${f} has no record in assets/sound/sources.json`);
    else ok(fs.existsSync('assets/sound/' + e.files[0]), `${f}.ogg does not exist`);
  }
  // these wait for the owner (#151)
  for (const f of ['radar-ping', 'svdm-bolt', 'svdm-reload', 'explosion-medium', 'f22-m61-vulcan-burst'])
    ok(!files().includes(f), `${f} is played, but the owner has not decided on it yet`);
  for (const [id, U] of Object.entries(DATA.units)) {
    for (const w of U.weapons || [])
      ok(CARRY[GUNS[id]?.[w.name]?.[1]], `${id}: "${w.name}" has no sound. Give it a line in GUNS, core/game/noises.js`);
    if (U.battle && U.keys && U.keys !== 'infantry')
      ok(ENGINES[id], `${id} has no engine. Give it a line in ENGINES, core/game/noises.js`);
  }
  // every recording has a hyphen in its name, and so has one event
  const said = fs.readFileSync('core/game/noises.js', 'utf8').split('export function makeEar')[1].split('export const files')[0];
  for (const [, f] of said.matchAll(/'([a-z0-9]+(?:-[a-z0-9]+)+)'/g))
    ok(f === 'took-off' || files().includes(f), `${f} is played but is missing in files()`);

  // ---------- the rules stay free of it
  const rules = await parts();
  ok(rules.size > 40, `only ${rules.size} files of the rules found`);
  for (const url of rules.keys()) ok(!/\/(noises|sound)\.js$/.test(url), `the rules of the battle load ${url}`);

  // ---------- what isn't seen isn't heard
  const m = riverMatch({ seed: 'noise' });
  m.height = () => 0;
  const add = (side, type, x) => spawn(m, { side, type, x, z: 0, turn: 0 }),
    mine = add(0, 'tank', 0),
    foe = add(1, 'tank', 100),
    other = add(1, 'heli', 120),
    ear = makeEar(m, 0),
    names = e => ear.hear(e).map(n => n.file).join(),
    shot = (id, by, to) => names({ kind: 'shot', id, from: by.id, to: to.id, weapon: 0, shot: 'shell' }),
    land = (id, hit) => names({ kind: 'land', id, shot: 'shell', by: foe.id, x: 0, y: 1, z: 0, hit: hit?.id });
  const before = JSON.stringify([m.units, m.sides]);
  foe.alt = 0;
  ok(shot(1, mine, foe) === 'abrams-gun-fire', 'your own Abrams has the wrong gun, or none');
  ok(shot(2, foe, other) === '' && land(2, other) === '', 'an unseen enemy who shoots at nobody of yours is heard');
  ok(shot(3, foe, mine) === '', 'a shot out of the dark gives away who fired it');
  ok(land(3, mine) === 'infantry-grenade-explosion', 'a hit on your own tank is not heard');
  ok(names({ kind: 'death', id: foe.id }) === '', 'an unseen enemy is heard when he is destroyed');
  ok(names({ kind: 'crash', id: other.id }) === '', 'an unseen helicopter is heard when it crashes');
  ok(!ear.hum().some(n => /t90m|ka52/.test(n.file)), 'the engine of an unseen enemy is heard');
  ok(ear.hum().some(n => n.file === 'abrams-engine-idle'), 'your own engine is not heard');
  ok(names({ kind: 'no', side: 1, why: 'x' }) === '', "the other player's mistakes are heard");
  ok(names({ kind: 'no', side: 0, why: 'Not enough supplies' }) === 'insufficient-funds', 'no money is not heard');
  ok(names({ kind: 'paid', side: 1, x: 0, z: 0 }) === '', "the other player's income is heard");
  ok(names({ kind: 'made', id: foe.id }) === '', "the other player's new units are heard");
  ok(JSON.stringify([m.units, m.sides]) === before, 'listening changes the battle');
  foe.seen = [Infinity, Infinity];
  ok(shot(4, foe, mine) === 't90m-gun-fire', 'a T-90M that is seen has the wrong gun, or none');
  ok(ear.hum().some(n => n.file === 't90m-engine-idle'), 'the engine of an enemy who is seen is not heard');
  // the end is told once, and to each side its own
  for (const [side, want] of [[0, 'win-sting'], [1, 'lose-sting']]) {
    const e = makeEar(m, side);
    m.over = { winner: 0 };
    ok(e.look().some(n => n.file === want) && !e.look().length, `the end sounds wrong for side ${side}`);
  }
  m.over = null;

  // ---------- how loud
  ok(volume(CARRY.big, 100) > volume(CARRY.big, 400), 'far away is not quieter');
  ok(volume(CARRY.rifle, 190) < 0.08, 'one rifle is too loud from the command view');
  const hum = (file, d) => ({ file, loud: 0.5, far: 20, d, pan: 0 }),
    many = Array.from({ length: 30 }, (_, i) => hum('e' + (i % 12), 50 + i)),
    mix = mixed(many, HUMS[0]);
  ok(mix.length === HUMS[0], `${mix.length} engines at once`);
  ok(mixed(Array(100).fill(hum('e', 20)), 8)[0].v <= 0.35, 'a hundred engines drown the rest');
  ok(!mixed([hum('e', 3000)], 8).length, 'an engine three kilometres away is played');
  ok(Math.abs(onset([0, 0, 0, 0.02, 0.9, 1], 10) - 0.39) < 1e-9, 'the silence before a late recording is not skipped');
  const rank = (file, rank) => ({ unit: 'a', event: 'b', files: [file], rank });
  ok(ranked([rank('x.ogg', 2), rank('x-2.ogg', 1)]).get('x.ogg') === 'x-2.ogg', "the team's first choice is not used");

  // ---------- the player
  for (const phone of [false, true]) {
    let level = 'normal';
    const ctx = pretend(),
      asked = [],
      s = makeSound({
        level: () => level,
        low: phone,
        open: () => ctx,
        load: name => (asked.push(name), Promise.resolve(name === 'sources.json' ? list : name)),
      }),
      cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 40, 0, 1],
      picked = new Set([mine.id]),
      frame = (on = true) => s.frame(1, on, cam, picked),
      fire = (id, by) => s.event({ kind: 'shot', id, from: by.id, to: foe.id, weapon: 0, shot: 'shell' });
    s.bind(m, 0, picked);
    frame();
    fire(1, mine);
    ok(!asked.length && !ctx.started.length, 'something is fetched or played before the first click');
    level = 'off';
    s.wake();
    ok(!asked.length, 'something is fetched although the sound is off');
    level = 'normal';
    s.wake();
    await settle();
    ok(asked.join() === 'sources.json', `the first click fetches ${asked}`);
    frame(false);
    fire(2, mine);
    ok(asked.length === 1, 'a paused battle plays');
    frame();
    fire(3, mine);
    await settle();
    ok(asked.includes('abrams-gun-fire.ogg') && ctx.started.length, 'the first shot is not played once it is there');
    const once = asked.filter(a => a === 'abrams-gun-fire.ogg').length;
    ctx.currentTime = 1;
    fire(4, mine);
    ok(asked.filter(a => a === 'abrams-gun-fire.ogg').length === once, 'a recording is fetched twice');
    // more guns than may play: first they are fetched, then all fire
    const us = m.units.filter(u => u.side === 0 && spec(u).weapons.length && spec(u).move);
    for (let i = 0; us.length < 60; i++)
      us.push(add(0, ['tank', 'carrier', 'air', 'heli', 'squad', 'sniper', 'mg', 'rocket', 'scout'][i % 9], i));
    for (let round = 0; round < 3; round++) {
      us.forEach((u, i) => {
        ctx.currentTime += 0.02;
        fire(100 + i, u);
      });
      await settle();
    }
    const now = s.state().shots,
      copies = Math.max(...now.map(f => now.filter(g => g === f).length));
    ok(now.length > 8 && now.length <= SHOTS[+phone], `${now.length} shots at once, on a ${phone ? 'phone' : 'computer'}`);
    ok(copies <= 4, `${copies} copies of one recording at once`);
    frame();
    await settle();
    frame();
    const hums = s.state().hums.length;
    ok(hums && hums <= HUMS[+phone], `${hums} engines at once`);
    frame(false);
    ok(!s.state().hums.length, 'the engines go on while the battle is paused');
    // off is silent at once
    level = 'off';
    const count = ctx.started.length;
    ctx.currentTime += 5;
    frame();
    fire(999, mine);
    ok(ctx.started.length === count, 'a sound starts although it is off');
  }
  ok(VOLUME.off === 0 && VOLUME.low < VOLUME.normal && VOLUME.normal < VOLUME.high, 'the settings are in a wrong order');
  // a browser that can't play the recordings says so and goes on
  let told = 0;
  const deaf = makeSound({
    level: () => 'normal',
    mute: () => told++,
    open: () => Object.assign(pretend(), { decodeAudioData: () => Promise.reject(new Error('no')) }),
    load: () => Promise.resolve([]),
  });
  deaf.bind(m, 0);
  deaf.wake();
  await settle();
  deaf.frame(1, true, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 40, 0, 1], new Set());
  for (const kind of ['move', 'attack', 'build', 'attack']) deaf.order({ kind });
  await settle();
  ok(told === 1, `a browser that can't play the recordings says so ${told} times`);

  // ---------- the credits
  const need = list.filter(e => e.commercial === 'credit-required' || /^CC BY/.test(e.licence)),
    shown = credits(list);
  ok(shown.length > 10, 'the credits are missing');
  for (const e of need)
    ok(
      shown.some(c => c.page === e.source && c.author === e.author && c.licence === e.licence && c.changed.includes(e.changed)),
      `${e.files[0]} needs a credit and has none`,
    );
  for (const c of shown) ok(c.name && c.author && c.link && c.page && c.changed, `the credit for ${c.name} has a gap`);
  const page = fs.readFileSync('play.html', 'utf8');
  ok(/data-go="credits"/.test(page) && /id="credited"/.test(page), 'the menu has no way to the credits');
  for (const v of Object.keys(VOLUME)) ok(page.includes(`data-v="${v}"`), `the settings have no "${v}"`);
  return er;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const er = await test();
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exitCode = er.length ? 1 : 0;
}
