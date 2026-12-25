// "Report a bug" in the pause menu: it opens GitHub's bug form with the battle already filled in. The game sends
// nothing: the player reads the form in a new tab and sends it, or not. Also keeps the last errors of the page
import { draft } from './numbers.js';

export const FORM = 'https://github.com/Fishy-Games/Generals/issues/new';
export const LONGEST = 6000; // characters in the address. GitHub takes about 8000, and signing in makes it longer (Proposed)
const KEPT = 3, // errors (Proposed)
  SPEEDS = { 0.6: 'Slow', 1: 'Normal', 1.7: 'Fast' };

// how many characters a text takes in an address, and the start of a text that takes no more than that
const size = s => new URLSearchParams({ s }).toString().length - 2;
const short = (text, most) => {
  let out = '',
    n = 0;
  for (const c of String(text ?? '')) {
    n += size(c);
    if (n > most) break;
    out += c;
  }
  return out;
};

const errors = [];
// home: the address of the game, left out so that the lines are short. A browser add-on's errors are not ours
export function noteError(message, file, line, home) {
  if (/^[a-z-]*extension:/.test(file || '')) return;
  const clean = (s, most) =>
      short(
        String(s ?? '')
          .replaceAll(home, '')
          .replace(/(\.(?:js|json|html|css|webp|jpg|glb))\?[^\s:)]*/g, '$1')
          .replace(/\s+/g, ' '),
        most,
      ),
    e = { message: clean(message, 600), file: clean(file, 150), line, times: 1 },
    i = errors.findIndex(o => o.message === e.message && o.file === e.file && o.line === e.line);
  // one that comes back every frame takes one place
  if (i >= 0) e.times += errors.splice(i, 1)[0].times;
  errors.push(e);
  if (errors.length > KEPT) errors.shift();
}
if (typeof window !== 'undefined') {
  const home = new URL('.', location.href).href;
  addEventListener('error', e => noteError(e.message, e.filename, e.lineno, home));
  addEventListener('unhandledrejection', ({ reason: r }) => {
    const at = /([a-z-]+:\/\/[^\s()]+?):(\d+):\d+/.exec(r?.stack);
    noteError(r?.message ? `${r.name}: ${r.message}` : `${r}`, at?.[1], +at?.[2] || 0, home);
  });
}

// the family of the browser and of the computer, and nothing more of its long name
function browser(agent, touch) {
  const first = list => list.find(([, sign]) => sign.test(agent))?.[0],
    name = first([
      ['Edge', /Edg/],
      ['Samsung Internet', /SamsungBrowser/],
      ['Opera', /OPR\//],
      ['Firefox', /Firefox|FxiOS/],
      ['Chrome', /Chrome|CriOS/],
      ['Safari', /Safari/],
    ]),
    on = first([
      ['iPhone', /iPhone/],
      ['iPad', touch ? /iPad|Macintosh/ : /iPad/], // an iPad says it is a Mac
      ['Android', /Android/],
      ['Windows', /Windows/],
      ['Mac', /Mac OS/],
      ['ChromeOS', /CrOS/],
      ['Linux', /Linux/],
    ]);
  return (name || 'another browser') + (on ? ` on ${on}` : '');
}

export function bugAddress(f) {
  const version = f.version.replace(/^Version /, '') || 'unknown',
    who = browser(f.agent, f.touch),
    where = `The battle, ${who}, version ${version}`,
    tests = Object.entries(f.tests),
    lines = [
      `Version: ${version}`,
      `Side: ${f.side ? 'Russia' : 'USA'}`,
      `Enemy strength: ${f.level}`,
      'Map: Dry River',
      `Battle number: ${short(f.seed, 200)}`,
      `Battle time: ${Math.floor(f.time / 60)}:${String(Math.floor(f.time % 60)).padStart(2, '0')}`,
      `Graphics: ${f.low ? 'low' : 'high'} (setting: ${f.graphics})`,
      `Camera speed: ${SPEEDS[f.speed] || f.speed}. Screen edge moves the camera: ${f.edge}`,
      `Window: ${f.width} x ${f.height}, pixel ratio ${+(+f.ratio).toFixed(2)}${f.touch ? ', touch screen' : ''}`,
      `Browser: ${who}`,
      errors.length ? 'Last errors:' : 'Errors: none',
      ...errors.map(
        e => `- ${e.message}${e.file && ` (${e.file}, line ${e.line})`}${e.times > 1 ? `, ${e.times} times` : ''}`,
      ),
      // the saved battle of the replay (#87) goes here
      `Test numbers: ${tests.length || 'none'}`,
    ];
  const address = () => `${FORM}?${new URLSearchParams({ template: 'problem.yml', where, details: lines.join('\n') })}`;
  // the test numbers come last: they are what is cut when there are very many
  let room = LONGEST - address().length - size('\n(cut)');
  for (const [name, value] of tests) {
    const line = short(`${name} = ${value}`, 200);
    room -= size('\n' + line);
    if (room < 0) {
      lines.push('(cut)');
      break;
    }
    lines.push(line);
  }
  return address();
}

// what the page and the browser know, added to what the game knows: side, level, seed, time and the settings
export function openBugForm(battle) {
  const d = draft(),
    facts = {
      ...battle,
      version: document.querySelector('#version').textContent,
      width: innerWidth,
      height: innerHeight,
      ratio: devicePixelRatio,
      touch: matchMedia('(pointer:coarse)').matches,
      agent: navigator.userAgent,
      tests: d.on ? d.changes : {},
    };
  window.open(bugAddress(facts), '_blank', 'noopener');
}
