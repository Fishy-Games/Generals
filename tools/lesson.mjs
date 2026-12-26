// The first battle (#90), played by a pupil who does only what the lesson points at: it clicks the place, the card or the
// button that lead() names, and never thinks ahead. If it gets to the end, so does somebody who never played
import { riverMatch } from '../core/game/river.js';
import { step, order, alive } from '../core/game/match.js';
import { makeEnemy } from '../core/game/enemy.js';
import { fits, lacks } from '../core/game/base.js';
import { retune, spec } from '../core/game/rules.js';
import { CHALLENGES, take, progress } from '../core/game/challenges.js';
import { STEPS, stepOf, lead } from '../core/game/lesson.js';
import { groupOf } from '../core/game/shop.js';

const near = (m, side, x, z, move) =>
  m.units
    .filter(u => u.side === side && alive(u) && (!move || spec(u).move))
    .map(u => [Math.hypot(u.x - x, u.z - z), u])
    .filter(([d]) => d < 25)
    .sort((a, b) => a[0] - b[0])[0]?.[1];

export function start(side) {
  retune({}, !!CHALLENGES.first.quick);
  const m = riverMatch({ seed: 'c' });
  take(m, 'first', side);
  return m;
}
// one click. ui is what a player has on the screen
export function click(m, side, ui, now, er) {
  if (now.tab) return void (ui.group = now.tab);
  if (now.order === 'all')
    return void (ui.chosen = new Set(
      m.units.filter(u => u.side === side && alive(u) && spec(u).move && spec(u).weapons.length).map(u => u.id),
    ));
  if (now.order) return void (ui.mode = now.order);
  if (now.press) {
    if (now.press !== 'pyes' || !ui.fits) er.push('a button that does nothing');
    order(m, side, { kind: 'build', type: ui.laying, x: ui.fits[0], z: ui.fits[1], turn: 0, ids: [...ui.chosen] });
    ui.laying = '';
    ui.fits = null;
    return;
  }
  if (now.card) {
    const one = m.byId.get([...ui.chosen][0]);
    if (one.type === 'engineer') {
      const no = lacks(m, side, now.card);
      if (no) er.push(`${now.card} can't be built: ${no}`);
      if (groupOf(now.card) !== ui.group) er.push(`${now.card} is not in the open group`);
      ui.laying = now.card;
    } else {
      const no = lacks(m, side, now.card, one);
      if (no) er.push(`${now.card} can't be made: ${no}`);
      if (!spec(one).makes.includes(now.card)) er.push(`${now.card} is not made there`);
      order(m, side, { kind: 'train', from: one.id, type: now.card });
    }
    return;
  }
  if (ui.laying) {
    // the free place nearest to where the arrow points, or to the command centre
    const c = m.units.find(u => u.side === side && u.type === 'centre'),
      [x, z] = now.at || [c.x, c.z];
    for (let r = 10; r < 130; r += 5)
      for (let a = 0; a < 24; a++) {
        const X = Math.round(x + Math.cos((a * Math.PI) / 12) * r),
          Z = Math.round(z + Math.sin((a * Math.PI) / 12) * r);
        if (fits(m, side, ui.laying, X, Z, 0)) continue;
        // a finger puts it down, and then the button builds it
        if (ui.touch) return void (ui.fits = [X, Z]);
        order(m, side, { kind: 'build', type: ui.laying, x: X, z: Z, turn: 0, ids: [...ui.chosen] });
        ui.laying = '';
        return;
      }
    return void er.push(`no room for ${ui.laying}`);
  }
  if (!now.at) return;
  const [x, z] = now.at,
    ids = [...ui.chosen].filter(i => alive(m.byId.get(i)) && spec(m.byId.get(i)).move);
  if (ui.mode === 'advance') {
    order(m, side, { kind: 'advance', ids, x, z });
    ui.mode = '';
    return;
  }
  const s = m.sites.find(s => s.x === x && s.z === z);
  if (s) return void order(m, side, { kind: 'capture', ids, site: s.i });
  const u = near(m, side, x, z);
  if (u) ui.chosen = new Set([u.id]);
}

export async function test() {
  const er = [],
    ok = (c, w) => c || er.push(w);
  for (const [side, touch] of [
    [0, false],
    [1, true],
  ]) {
    const who = `${side ? 'Russia' : 'USA'}, ${touch ? 'phone' : 'mouse'}`,
      m = start(side),
      think = makeEnemy(m, 1 - side, CHALLENGES.first.level),
      ui = { chosen: new Set(), laying: '', group: 'army', mode: '', touch },
      camp = m.byId.get(m.challenge.camp),
      said = new Set(),
      seen = [],
      foes = m.units.filter(u => u.side !== side).length;
    ok(!m.ground(camp.x, camp.z), `${who}: the camp stands on bad ground: ${m.ground(camp.x, camp.z)}`);
    ok(/^Step 1 of /.test(progress(m)), `${who}: it starts with ${progress(m)}`);
    while (!m.over && m.t < 900 && er.length < 9) {
      think();
      step(m);
      if (m.tick % 30 || m.over) continue;
      const n = stepOf(m, side),
        now = lead(m, side, ui);
      if (seen.at(-1) !== n) seen.push(n);
      said.add(now.say);
      if (!now.say || /undefined|NaN/.test(now.say)) er.push(`${who}: step ${STEPS[n].id} says “${now.say}”`);
      if (touch ? /[Cc]lick|mouse/.test(now.say) : /\b[Tt]ap\b|finger/.test(now.say))
        er.push(`${who}: the wrong words for it: “${now.say}”`);
      if (now.say.length > 105) er.push(`${who}: too long to read in a battle: “${now.say}”`);
      click(m, side, ui, now, er);
    }
    ok(m.over?.winner === side, `${who}: not finished after ${Math.round(m.t)} s, at “${lead(m, side, ui).say}”`);
    ok(m.t < 720, `${who}: it takes ${Math.round(m.t)} s, more than 12 minutes`);
    ok(seen.join() === STEPS.map((_, i) => i).join(), `${who}: the steps came as ${seen}`);
    ok(m.units.filter(u => u.side !== side).length === foes, `${who}: the enemy made something`);
    ok(m.lost[side] === 0 || m.units.some(u => u.side === side && u.type === 'tank' && alive(u)), `${who}: every tank was lost`);
    if (process.env.SHOW) console.log(who, Math.round(m.t), 's\n  ' + [...said].join('\n  '));
  }
  // whoever loses something is led back to it
  {
    const m = start(0),
      ui = { chosen: new Set(), laying: '', group: 'base', mode: '', touch: false },
      { spawn } = await import('../core/game/match.js'),
      e = spawn(m, { side: 0, type: 'engineer', x: m.sides[0].home[0] + 40, z: m.sides[0].home[1], turn: 0 });
    ok(stepOf(m, 0) === 1, 'with engineers the second step does not come');
    e.health = 0;
    ok(stepOf(m, 0) === 0 && lead(m, 0, ui).at, 'without engineers it does not go back to the first step');
  }
  retune({}, false);
  return er;
}
if (process.argv[1]?.endsWith('lesson.mjs')) {
  const er = await test();
  console.log(er.length ? er.join('\n') : 'ok   first battle');
  process.exitCode = er.length ? 1 : 0;
}
