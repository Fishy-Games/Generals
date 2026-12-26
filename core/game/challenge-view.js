// The challenges on the screen: the list in the menu, which ones this browser has done, and the words of the end
// screen. DOM only. The rules are in challenges.js
import { CHALLENGES } from './challenges.js';
import { LEVELS } from './rules.js';
import { draft } from './numbers.js';

const KEPT = 'generals-challenges';
export function finished() {
  try {
    const l = JSON.parse(localStorage.getItem(KEPT));
    return Array.isArray(l) ? l : [];
  } catch {
    return [];
  }
}
function remember(id) {
  try {
    localStorage.setItem(KEPT, JSON.stringify([...new Set([...finished(), id])]));
  } catch {} // a browser that keeps nothing
}

// the list in the menu. start(id): begins one. Gives back a function that draws it again
export function makeChallenges(box, start) {
  const draw = () => {
    const had = finished();
    box.innerHTML = Object.entries(CHALLENGES)
      .filter(([, c]) => !c.lesson)
      .map(
        ([id, c]) =>
          `<button data-challenge="${id}"><b>${c.name}</b>${had.includes(id) ? '<em>Done</em>' : ''}<span>${c.note}. Enemy: ${LEVELS[c.level].name}</span></button>`,
      )
      .join('');
    for (const b of box.children) b.onclick = () => start(b.dataset.challenge);
  };
  draw();
  return draw;
}

// the end screen: was it met? spoilt: test tools were used. watched: a saved battle, which was counted when it was played
export function ending(m, spoilt, watched) {
  const { id, side } = m.challenge,
    met = m.over.winner === side,
    d = draft(),
    tests = d.on && Object.keys(d.changes).some(path => !path.startsWith('keys/')),
    counts = !spoilt && !tests;
  if (met && counts && !watched) remember(id);
  if (CHALLENGES[id].lesson)
    return `${m.over.why || ''} ${met ? 'That is how every battle goes: build, collect, take oil, attack. Next, try a battle against Easy.' : 'Play again to try once more.'}`;
  return `${m.over.why || ''} Challenge ${met ? 'done' : 'not done'}.${met && !counts && !watched ? ' It is not marked in the menu, because test numbers or test tools were used.' : ''}`;
}
