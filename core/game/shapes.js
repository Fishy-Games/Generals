// The panel to choose a formation from: a small picture of each one, drawn from the same numbers the units use
// (formation.js), so a picture never shows something else than they do
import { FORMS, choices } from './formation.js';
const COUNT = { free: 9, finger: 4, line: 5, column: 5, left: 5, right: 5, stagger: 6, vic: 3, bone: 6, diamond: 9 };
const W = 56,
  H = 38;
export function drawing(key) {
  const n = COUNT[key] || 7,
    // two soft ones, to show where they go
    dots = FORMS[key].at(n, key === 'coil' ? 1 : 0),
    b = dots.map(d => d[1]),
    a = dots.map(d => d[0]),
    mid = v => (Math.max(...v) + Math.min(...v)) / 2,
    size = v => Math.max(...v) - Math.min(...v),
    k = Math.min(9, (W - 12) / (size(b) || 1), (H - 12) / (size(a) || 1));
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${dots
    .map(([back, right, turn]) => {
      const x = (W / 2 + (right - mid(b)) * k).toFixed(1),
        y = (H / 2 + (back - mid(a)) * k).toFixed(1);
      return `<path d="M0-4 2.7 3H-2.7Z" transform="translate(${x} ${y}) rotate(${((-turn * 180) / Math.PI).toFixed()})"/>`;
    })
    .join('')}</svg>`;
}

// now(): {shape, spread}. pick(shape), widen(on)
export function makeShapes(box, { now, pick, widen }) {
  let on = false,
    key = '';
  const button = (html, name, press, click) => {
    const b = document.createElement('button');
    b.innerHTML = html;
    b.title = name;
    b.setAttribute('aria-label', name);
    b.setAttribute('aria-pressed', String(press));
    b.onclick = () => {
      click();
      b.blur();
    };
    box.append(b);
    return b;
  };
  return {
    open: () => on,
    close: () => {
      on = false;
    },
    toggle: () => {
      on = !on;
    },
    // us: the units that are selected, or nobody
    show(us) {
      if (!us.length) on = false;
      const { shape, spread } = now(),
        list = on ? choices(us) : [],
        k = [list, shape, spread].join();
      box.hidden = !on;
      if (k === key) return;
      key = k;
      box.textContent = '';
      for (const s of list) {
        const { name, say } = FORMS[s];
        button(`${drawing(s)}<span>${name}</span>`, `${name}: ${say}`, s === shape, () => {
          on = false;
          pick(s);
        }).dataset.shape = s;
      }
      if (on)
        button(
          '<svg viewBox="0 0 56 38" aria-hidden="true"><path d="M22 13v12L12 19ZM34 13v12L44 19Z"/></svg><span>Spread out</span>',
          'Twice the room between units, so one shell hits fewer',
          spread,
          () => widen(!spread),
        ).dataset.shape = 'spread';
    },
  };
}
