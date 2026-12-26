// The groups a player makes: which units are on which number, and the row of buttons for them. The numbers 1 to 9 do the
// same on a keyboard. Groups belong to this player's screen only: no other player sees or changes them, and the battle
// never hears of them. A unit can be in several groups
// groups[1] to groups[9]: lists of unit ids
export const MOST = 9;
const HOLD = 450; // milliseconds until a press counts as holding

export const same = (a, b) => a.length === b.length && a.every(i => b.includes(i));
// the next free number, or 0
export const free = (groups, living) => {
  for (let n = 1; n <= MOST; n++) if (!groups[n]?.some(living)) return n;
  return 0;
};
// puts more units into a group. Returns how many were new
export function join(groups, n, ids) {
  const old = groups[n] || [],
    more = ids.filter(i => !old.includes(i));
  groups[n] = [...old, ...more];
  return more.length;
}

// box: where the buttons go. living(id): the unit, or nothing once it is lost. face(u): its picture and name.
// health(u): 0 to 1. pick(n), store(n), drop(n), chosen(): the ids that are selected now
export function makeTeams(box, groups, { living, face, health, pick, store, drop, chosen }) {
  let key = '',
    timer = 0;
  const press = b => {
    const n = +b.dataset.n;
    let held = false;
    b.onpointerdown = () => {
      held = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        held = true;
        long(n);
      }, HOLD);
    };
    b.onpointerup = b.onpointercancel = b.onpointerleave = () => clearTimeout(timer);
    b.oncontextmenu = e => e.preventDefault();
    b.onclick = e => {
      if (!held) e.ctrlKey ? long(n) : pick(n);
      held = false;
      b.blur();
    };
  };
  // held: the units that are selected now take the place of the old ones. The same ones again: the group goes
  const long = n => {
    const ids = chosen();
    if (!ids.length || same(ids, groups[n].filter(living))) drop(n);
    else store(n, ids);
  };
  return function show() {
    const now = chosen(),
      list = [];
    for (let n = 1; n <= MOST; n++) {
      const us = (groups[n] || []).map(living).filter(Boolean);
      if (us.length)
        list.push({
          n,
          us,
          on: same(
            now,
            us.map(u => u.id),
          ),
        });
    }
    const k = list.map(g => [g.n, g.on, g.us.map(u => u.id)].join()).join(';');
    if (k !== key) {
      key = k;
      clearTimeout(timer);
      box.textContent = '';
      for (const { n, us, on } of list) {
        // the kind there is most of stands for the group
        const kinds = {};
        for (const u of us) (kinds[u.type] ||= []).push(u);
        const { src, name } = face(Object.values(kinds).sort((a, b) => b.length - a.length)[0][0]),
          b = document.createElement('button');
        b.dataset.n = n;
        b.setAttribute('aria-pressed', on);
        b.setAttribute(
          'aria-label',
          `Group ${n}: ${us.length} ${us.length === 1 ? 'unit' : 'units'}, most of them ${name}`,
        );
        b.title = `Group ${n}. Again: go there. Hold: save what is selected as this group`;
        b.innerHTML = `<img src="${src}" alt=""><b>${n}</b><span>${us.length}</span><u><i></i></u>`;
        press(b);
        box.append(b);
      }
      box.hidden = !list.length;
    }
    list.forEach(({ us }, i) => {
      const s = `${Math.round((us.reduce((a, u) => a + health(u), 0) / us.length) * 100)}%`,
        bar = box.children[i].querySelector('i');
      if (bar.style.width !== s) bar.style.width = s;
    });
  };
}
