// Watching a battle between two computer players: whose eyes to see it with, the scoreboard, who destroyed what, and a
// camera that stays with a unit. It only looks. main.js keeps the battle itself apart (see begin there), so nothing here
// can change it
import { spec, UPGRADES, MOST } from './rules.js';
import { alive } from './match.js';
import { item, done } from './base.js';
export const SIDES = ['USA', 'Russia'];
const KEEP = 6, // lines of the feed, and seconds of the battle that each stays. Proposed
  STAY = 25;
const cash = n => '$' + Math.floor(n).toLocaleString('en');

// what the scoreboard says of a side. Only numbers and words, so a test can read it too
export function standing(m, side) {
  const S = m.sides[side],
    us = m.units.filter(u => u.side === side && alive(u)),
    army = us.filter(u => spec(u).move && !spec(u).spy),
    at = us.find(u => u.type === 'lab' && done(u) && u.queue.length),
    now = at && UPGRADES[at.queue[0]] && item(side, at.queue[0], at);
  return {
    Money: cash(S.money),
    Oil: Math.floor(S.oil).toLocaleString('en'),
    'Brought in': cash(S.earned),
    'Oil wells': m.sites.filter(s => s.kind !== 'cache' && s.side === side).length,
    Power: `${S.used} of ${S.made}`,
    Units: `${army.length} of ${MOST}`,
    Buildings: us.filter(u => spec(u).house && !u.field).length,
    Destroyed: m.lost[1 - side],
    Research: `${Object.keys(UPGRADES).filter(k => S.has.has(k)).length} of ${Object.keys(UPGRADES).length}`,
    Researching: now ? `${now.name}, ${Math.floor((at.work / now.time) * 100)}%` : 'Nothing',
  };
}

// box: {bar, board, feed}: three empty places on the page. match(): the battle. see(who): 0, 1 or 'all'. go(x, z).
// one(): the unit that is selected or whose panel is open
export function makeWatching({ bar, board, feed }, { match, see, go, one, face }) {
  let who = 'all',
    open = false,
    tail = 0, // whom the camera stays with
    last = null,
    lines = [],
    shell = null,
    key = '';
  const button = (name, what, click) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.title = what;
    b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      click();
      b.blur();
    };
    bar.append(b);
    return b;
  };
  const eyes = [
      ['all', 'Everything', 'No fog: see both sides'],
      [0, 'USA', 'See only what the USA sees'],
      [1, 'Russia', 'See only what Russia sees'],
    ].map(([k, name, what]) => [k, button(name, what, () => look(k))]),
    stay = button('Follow', 'The camera stays with the unit you clicked', () => {
      const u = one();
      tail = tail ? 0 : u?.id || 0;
      last = null;
      paint();
    }),
    score = button('Score', 'Money, army and research of both sides', () => {
      open = !open;
      key = '';
      paint();
    });
  function look(k) {
    who = k;
    see(k);
    paint();
  }
  function paint() {
    for (const [k, b] of eyes) b.setAttribute('aria-pressed', String(k === who));
    stay.setAttribute('aria-pressed', String(!!tail));
    stay.disabled = !tail && !one();
    score.setAttribute('aria-pressed', String(open));
    board.hidden = !open;
  }
  // who took out whom. A line can be pressed: the camera goes there
  function add({ t, by, by2, x, z }) {
    const b = document.createElement('button'),
      side = u => (u.side ? 'red' : 'blue'),
      show = u => {
        const { src, name } = face(u);
        return `<img src="${src}" alt=""><span class="${side(u)}">${name}</span>`;
      };
    b.innerHTML = `${by ? show(by) : by2 ? `<img src="assets/ui/artillery-strike.webp" alt=""><span>Artillery</span>` : ''}<em aria-label="destroyed">✕</em>${show(t)}`;
    b.title = 'Go there';
    b.onclick = () => {
      tail = 0;
      go(x, z);
      paint();
      b.blur();
    };
    feed.prepend(b);
    lines.unshift({ b, t: match().t });
    while (lines.length > KEEP) lines.pop().b.remove();
  }
  return {
    start() {
      tail = 0;
      last = shell = null;
      open = false;
      lines = [];
      feed.textContent = '';
      bar.hidden = feed.hidden = false;
      look('all');
    },
    stop() {
      bar.hidden = board.hidden = feed.hidden = true;
    },
    tail: id => {
      tail = id;
      last = null;
      paint();
    },
    // every event of the battle, as it happens
    hear(e) {
      const m = match();
      if (e.kind === 'shell') shell = { x: e.x, z: e.z, t: m.t };
      if (e.kind !== 'death') return;
      const u = m.byId.get(e.id);
      if (!u || u.piece || spec(u).men || (who !== 'all' && u.side !== who && !m.byId.get(u.by))) return;
      const by = m.byId.get(u.by);
      add({
        t: u,
        by: by && by.side !== u.side ? by : null,
        by2: !by && shell && m.t - shell.t < 0.2 && Math.hypot(shell.x - u.x, shell.z - u.z) < 60,
        x: u.x,
        z: u.z,
      });
    },
    // every picture. eye: where the camera looks, moved along with the unit
    frame(eye) {
      const m = match(),
        u = tail && m.byId.get(tail);
      if (tail && (!u || !alive(u) || u.in)) {
        tail = 0;
        last = null;
        paint();
      } else if (u) {
        // the first time it goes there. After that the player can still look round
        eye.x += last ? u.x - last[0] : u.x - eye.x;
        eye.z += last ? u.z - last[1] : u.z - eye.z;
        last = [u.x, u.z];
      }
      while (lines.length && m.t - lines.at(-1).t > STAY) lines.pop().b.remove();
    },
    // a few times a second
    tell() {
      stay.disabled = !tail && !one();
      if (!open) return;
      const m = match(),
        [a, b] = [standing(m, 0), standing(m, 1)],
        k = JSON.stringify([a, b]);
      if (k === key) return;
      key = k;
      board.innerHTML = `<table><tr><td></td><th class="blue" scope="col">USA</th><th class="red" scope="col">Russia</th></tr>${Object.keys(
        a,
      )
        .map(n => `<tr><th scope="row">${n}</th><td>${a[n]}</td><td>${b[n]}</td></tr>`)
        .join('')}</table>`;
    },
  };
}
