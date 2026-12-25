// The end screen's two charts, drawn as plain SVG from what history.js noted. Both sides have the colour they have on
// the small map. They are told apart by more than colour: yours is a solid line with a round end, the enemy's is a
// broken line with a square end, and each is named where it ends
import { turning, clock } from './history.js';

const W = 320, // near the width of a phone screen, so the words stay the size they are written
  H = 172,
  L = 54, // room for the numbers up the side,
  R = 48, // for the names at the ends of the lines,
  T = 18, // for the time of the deciding moment,
  B = 38; // and for the times underneath
const LINES = [
  { name: 'You', colour: '#6fb7ee', dash: '' },
  { name: 'Enemy', colour: '#f0604e', dash: ' stroke-dasharray="7 5"' },
];
const dollars = v => '$' + Math.round(v).toLocaleString('en');
// the top of the scale: the next round number, never 0
const round = v => {
  const step = 10 ** Math.floor(Math.log10(Math.max(v, 100)));
  return [1, 2, 4, 6, 8, 10].map(k => k * step).find(n => n >= v && n >= 100);
};

function chart(history, side, key, title, at) {
  const sides = [side, 1 - side],
    end = Math.max(10, history.at(-1)?.t || 0),
    top = round(Math.max(0, ...history.flatMap(n => n[key]))),
    x = t => +(L + (t / end) * (W - L - R)).toFixed(1),
    y = v => +(H - B - (v / top) * (H - T - B)).toFixed(1),
    last = sides.map(s => history.at(-1)?.[key][s] || 0),
    names = last.map(v => y(v) + 4);
  // two lines that end close together get their names one above the other
  const gap = 15 - Math.abs(names[0] - names[1]);
  if (gap > 0) {
    const low = names[0] >= names[1] ? 0 : 1;
    names[low] = Math.min(names[low] + gap / 2, H - B + 4);
    names[1 - low] = names[low] - 15;
  }
  const scale = [0, top / 2, top]
      .map(
        v =>
          `<path d="M${L} ${y(v)}H${W - R}" stroke="#ffffff2e"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${dollars(v)}</text>`,
      )
      .join(''),
    times = [
      [0, 'start'],
      [end / 2, 'middle'],
      [end, 'end'],
    ]
      .map(([t, a]) => `<text x="${x(t)}" y="${H - B + 17}" text-anchor="${a}">${clock(t)}</text>`)
      .join(''),
    mark =
      at === null
        ? ''
        : `<path d="M${x(at)} ${T - 3}V${H - B}" stroke="#fff" stroke-dasharray="2 3"/><text x="${Math.min(Math.max(x(at), L + 14), W - R - 14)}" y="${T - 6}" text-anchor="middle">${clock(at)}</text>`,
    lines = sides
      .map((s, i) => {
        const { name, colour, dash } = LINES[i],
          px = x(history.at(-1)?.t || 0),
          py = y(last[i]),
          points = history.map(n => `${x(n.t)},${y(n[key][s])}`).join(' '),
          // the square is open, so it still shows round your dot when both end in one place
          head = i
            ? `<rect x="${px - 5}" y="${py - 5}" width="10" height="10" fill="none" stroke="${colour}" stroke-width="2"/>`
            : `<circle cx="${px}" cy="${py}" r="3.5" fill="${colour}"/>`;
        return `<polyline points="${points}" fill="none" stroke="${colour}" stroke-width="2.5" stroke-linejoin="round"${dash}/>${head}<text x="${W - R + 9}" y="${names[i]}" style="fill:${colour};font-weight:600">${name}</text>`;
      })
      .join('');
  const label = `${title}. At the end you ${dollars(last[0])}, the enemy ${dollars(last[1])}`;
  return `<figure><figcaption>${title}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${scale}${times}<text x="${(L + W - R) / 2}" y="${H - 4}" text-anchor="middle" opacity=".7">minutes:seconds</text>${mark}${lines}</svg></figure>`;
}

// what the end screen puts on the page: the sentence about the deciding moment, then the charts, with it marked
export function story(match, side) {
  const history = match.history || [],
    { t, words } = turning(history, match.over?.winner, side, match.units);
  return (
    `<p>${words}</p>` +
    chart(history, side, 'money', 'Supplies brought in', t) +
    chart(history, side, 'army', 'Army size (price, oil included)', t)
  );
}
