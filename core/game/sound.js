// Plays the battle: noises.js says what there is to hear, this file plays it. It only listens. The battle never waits
// for a sound, and without sound it runs the same.
// A recording is fetched when it is first needed. Browsers allow no sound before the first click, tap or key.
import { makeEar, orderNoise, PICK, CLICK, credits } from './noises.js';

// All of these are Proposed
export const VOLUME = { off: 0, low: 0.35, normal: 0.7, high: 1 };
export const SHOTS = [24, 12]; // sounds at one time, on a computer and on a phone. A louder one replaces the quietest
export const HUMS = [8, 5]; // engines and other hums at one time. All units of one kind share one
const SAME = 4, // copies of one recording at one time
  CLOSE = 0.05, // seconds between two starts of one recording: nearer together they are one
  LEAST = 0.015, // quieter than this isn't played
  CROWD = 0.35, // the loudest that many engines of one kind get together
  LATE = 0.35, // seconds a sound may come late because it was still being fetched, and one in the player's ear
  LATER = 0.8,
  LOOK = 0.2; // seconds between two looks at which engines are near

// how loud something is so many metres from the camera
export const volume = (n, d) => (n.loud * n.far) / (n.far + d);
// the air takes the high notes first: up to this many hertz are left
const clear = d => Math.max(500, 18000 / (1 + d / 60));
// Many engines of one kind sound like one that is louder. all: what hums, with its distance d and pan. The loudest kinds
export function mixed(all, most) {
  const by = new Map();
  for (const n of all) {
    const v = volume(n, n.d);
    if (!by.has(n.file)) by.set(n.file, { file: n.file, sum: 0, way: 0, d: n.d });
    const k = by.get(n.file);
    k.sum += v * v;
    k.way += v * v * n.pan;
    k.d = Math.min(k.d, n.d);
  }
  return [...by.values()]
    .map(k => ({ file: k.file, v: Math.min(CROWD, Math.sqrt(k.sum)), pan: k.way / k.sum, d: k.d }))
    .filter(k => k.v >= LEAST)
    .sort((a, b) => b.v - a.v)
    .slice(0, most);
}
// Some recordings start late. The first moment that is a tenth as loud as the loudest, with a little before it
export function onset(data, rate) {
  let top = 0;
  for (const v of data) top = Math.max(top, Math.abs(v));
  return Math.max(0, data.findIndex(v => Math.abs(v) >= top / 10) / rate - 0.01);
}
// the recording the team ranked first, for each one the battle can ask for: wiki/sounds.js explains the ranks
export function ranked(list) {
  const slot = e => `${e.unit} | ${e.event}`,
    first = new Map(list.filter(e => (e.rank || 1) === 1).map(e => [slot(e), e.files[0]]));
  return new Map(list.map(e => [e.files[0], first.get(slot(e)) || e.files[0]]));
}

const get = async (name, kind) => {
  const r = await fetch('assets/sound/' + name);
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  return r[kind]();
};

// level: gives the setting, a key of VOLUME. low: a phone. mute: called once if this browser can't play the recordings.
// open and load are there for the test
export function makeSound({
  level,
  low = false,
  mute = () => {},
  open = () => new (window.AudioContext || window.webkitAudioContext)(),
  load = get,
}) {
  let ctx = null,
    out, // the volume of everything
    field, // the battle, which goes quiet when it is paused
    best = null, // from sources.json: ranked()
    ear = null,
    match = null,
    side = 0,
    on = false, // the battle can be heard
    cam = null, // the camera's matrix
    look = 0,
    bad = 0,
    good = 0,
    turn = 0;
  const kept = new Map(), // recording: {buffer, from}, or a promise of it, or null when it can't be played
    shots = [], // [{file, who, v, end, gain, src}]
    hums = new Map(), // recording: {gain, way, air, src}
    last = new Map(), // recording: when it last started
    chosen = new Set();
  const running = () => ctx?.state === 'running' && VOLUME[level()] > 0;

  // the first click, tap or key. Later ones wake it again, for example after a phone call
  function wake() {
    if (!VOLUME[level()]) return;
    if (!ctx) {
      try {
        ctx = open();
      } catch {
        return;
      }
      const soft = ctx.createDynamicsCompressor(); // so that a hundred guns at once don't crackle
      out = ctx.createGain();
      field = ctx.createGain();
      out.gain.value = VOLUME[level()];
      field.gain.value = 0;
      field.connect(out);
      out.connect(soft);
      soft.connect(ctx.destination);
      best = load('sources.json', 'json')
        .then(ranked)
        .catch(() => new Map());
    }
    if (ctx.state !== 'running') ctx.resume()?.catch?.(() => {});
  }

  // fetches a recording once. Gives it back when it is there, or else a promise
  function fetched(file) {
    if (!kept.has(file))
      kept.set(
        file,
        best
          .then(b => load(b.get(file + '.ogg') || file + '.ogg', 'arrayBuffer'))
          .then(b => ctx.decodeAudioData(b))
          .then(buffer => {
            const made = { buffer, from: onset(buffer.getChannelData(0), buffer.sampleRate) };
            good++;
            kept.set(file, made);
            return made;
          })
          .catch(() => {
            kept.set(file, null);
            if (++bad === 3 && !good) mute();
            return null;
          }),
      );
    return kept.get(file);
  }

  // metres from the camera, and how far to the left or right, from -1 to 1
  function place(n) {
    const x = n.x - cam[12],
      y = n.y - cam[13],
      z = n.z - cam[14],
      d = Math.hypot(x, y, z) || 1;
    return { d, pan: Math.max(-1, Math.min(1, ((x * cam[0] + y * cam[1] + z * cam[2]) / d) * 0.8)) };
  }
  function chain(v, pan, d, to) {
    const gain = ctx.createGain(),
      way = ctx.createStereoPanner(),
      air = ctx.createBiquadFilter();
    gain.gain.value = v;
    way.pan.value = pan;
    air.type = 'lowpass';
    air.frequency.value = clear(d);
    air.connect(gain);
    gain.connect(way);
    way.connect(to);
    return { gain, way, air };
  }
  function drop(s) {
    s.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    s.src.stop(ctx.currentTime + 0.15);
    shots.splice(shots.indexOf(s), 1);
  }

  // One sound. Without a place it is in the player's ear, and gap is the least time between two. again: it was asked for
  // before, and has been fetched since
  function play(n, again = false) {
    if (!running()) return;
    const now = ctx.currentTime,
      world = n.x !== undefined;
    if (world && (!on || !cam)) return;
    const { d, pan } = world ? place(n) : { d: 0, pan: 0 },
      v = world ? volume(n, d) : n.loud;
    if (v < LEAST || now - (last.get(n.file) ?? -99) < (n.gap ?? CLOSE)) return;
    const got = fetched(n.file);
    if (!got) return;
    if (got.then) {
      const from = match;
      if (!again)
        got.then(b => {
          if (b && from === match && ctx.currentTime - now < (world ? LATE : LATER)) play(n, true);
        });
      return;
    }
    for (let i = shots.length; i--;) if (shots[i].end <= now) shots.splice(i, 1);
    const old = n.who && shots.find(s => s.who === n.who),
      same = shots.filter(s => s.file === n.file),
      crowd = same.length >= SAME ? same : shots.length >= SHOTS[+low] ? shots : null;
    if (old) drop(old);
    else if (crowd) {
      const least = crowd.reduce((a, b) => (b.v < a.v ? b : a));
      if (least.v >= v) return;
      drop(least);
    }
    last.set(n.file, now);
    const { gain, air } = chain(v, pan, d, world ? field : out),
      src = ctx.createBufferSource();
    src.buffer = got.buffer;
    // no two shots are quite alike. This is only for the ear and needs no luck: it goes round
    turn = (turn + 0.618) % 1;
    const rate = world ? 0.96 + turn * 0.08 : 1;
    src.playbackRate.value = rate;
    src.connect(air);
    src.start(now, got.from);
    shots.push({ file: n.file, who: n.who, v, end: now + (got.buffer.duration - got.from) / rate, gain, src });
  }

  // engines, rotors and other hums: the ones near the camera swell and fade
  function humming() {
    const now = ctx.currentTime,
      all = on ? ear.hum().map(n => ({ ...n, ...place(n) })) : [],
      want = mixed(all, HUMS[+low]);
    for (const w of want) {
      let h = hums.get(w.file);
      if (!h) {
        const got = fetched(w.file);
        if (!got || got.then) continue; // the next look finds it
        h = chain(0, w.pan, w.d, field);
        h.src = ctx.createBufferSource();
        h.src.buffer = got.buffer;
        h.src.loop = true;
        h.src.connect(h.air);
        h.src.start(now);
        hums.set(w.file, h);
      }
      h.gain.gain.setTargetAtTime(w.v, now, 0.25);
      h.way.pan.setTargetAtTime(w.pan, now, 0.25);
      h.air.frequency.setTargetAtTime(clear(w.d), now, 0.25);
    }
    for (const [file, h] of hums) {
      if (want.some(w => w.file === file)) continue;
      h.gain.gain.setTargetAtTime(0, now, 0.25);
      h.src.stop(now + 1.5);
      hums.delete(file);
    }
  }

  const page = globalThis.window;
  if (page) {
    for (const k of ['pointerup', 'touchend', 'keydown', 'click'])
      page.addEventListener(k, wake, { capture: true, passive: true });
    // after the button has done its work, so an order's own sound comes first
    page.addEventListener('click', e => {
      wake(); // the click may just have turned the sound on
      const busy = ctx && shots.some(s => s.file.startsWith('ui-') && ctx.currentTime - last.get(s.file) < 0.05);
      if (!busy && e.target.closest?.('button,a')) play(CLICK);
    });
    page.document.addEventListener('visibilitychange', () => {
      if (page.document.hidden) ctx?.suspend();
      else if (ctx) wake();
    });
  }

  return {
    wake,
    // one event of the match
    event(e) {
      if (ear) for (const n of ear.hear(e)) play(n);
    },
    order: o => play(orderNoise(o)),
    // a battle begins: whose ears, and what is selected at the start
    bind(m, who, picked = []) {
      match = m;
      side = who;
      ear = makeEar(m, side);
      last.clear();
      chosen.clear();
      for (const id of picked) chosen.add(id);
      for (const s of [...shots]) drop(s);
    },
    // every picture. playing: false while it is paused or in the menu. matrix: where the camera is
    frame(dt, playing, matrix, picked) {
      cam = matrix;
      on = playing && !!ear;
      if (!ctx) return;
      const now = ctx.currentTime;
      out.gain.setTargetAtTime(VOLUME[level()] ?? VOLUME.normal, now, 0.05);
      field.gain.setTargetAtTime(on ? 1 : 0, now, 0.08);
      if (!running()) return;
      let more = false;
      for (const id of picked) more ||= !chosen.has(id);
      if (more || picked.size !== chosen.size) {
        chosen.clear();
        for (const id of picked) chosen.add(id);
        if (more && on) play(PICK);
      }
      if ((look -= dt) > 0) return;
      look = LOOK;
      if (on) for (const n of ear.look()) play(n);
      humming();
    },
    // what plays now, for the tests
    state: () => ({ ctx: ctx?.state, shots: shots.map(s => s.file), hums: [...hums.keys()], kept: [...kept.keys()] }),
  };
}

// the credits page: every recording whose licence asks for a credit
export async function showCredits(to) {
  if (to.childElementCount) return;
  const link = (href, textContent) =>
    Object.assign(document.createElement('a'), { href, target: '_blank', rel: 'noopener', textContent });
  try {
    const ul = document.createElement('ul');
    for (const c of credits(await get('sources.json', 'json'))) {
      const li = document.createElement('li'),
        b = document.createElement('b'),
        text = document.createElement('span');
      b.append(link(c.page, c.name));
      text.append(`${c.author}. `, link(c.link, c.licence), `. Changed: ${c.changed}`);
      li.append(b, text);
      ul.append(li);
    }
    to.replaceChildren(ul);
  } catch {
    to.textContent = 'The list could not be loaded. Try again later.';
  }
}
