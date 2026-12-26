// The first battle (#90): a lesson that shows one step at a time. All of it is Proposed.
// Which step it is comes from the battle itself, never from a counter: whoever loses the engineers is told to buy new
// ones, and a lesson that is continued later stands where it was. No drawing here. main.js and hud.js point at what
// lead() names: a card, a place on the ground or a button
import { hypot } from '../exact.js';
import { spec, MONEY } from './rules.js';
import { alive } from './match.js';
import { done } from './base.js';
import { GROUPS, groupOf } from './shop.js';

export const TANKS = 2; // what the attack on the camp needs
const CLOSE = 60; // metres: this near counts as beside the supplies
const mine = (m, side, type) => m.units.filter(u => u.side === side && u.type === type && alive(u)),
  making = (m, side, type) => m.units.some(u => u.side === side && alive(u) && u.queue?.includes(type)),
  site = (m, side, kind) => m.sites.find(s => s.home === side && s.kind === kind),
  camp = m => m.byId.get(m.challenge.camp),
  named = (type, side) => spec({ type, side }).name[side].toLowerCase();

// one thing to click. at: a place on the ground, card: a thing in the panel,
// tab: a group of buildings, order: a button at the bottom, press: any other button by its id
const pick = (ui, list, words) => ({ say: `${ui.touch ? 'Tap' : 'Click'} ${words}`, at: [list[0].x, list[0].z] });
// something is made in a building: select the building, then its card
function make(m, side, ui, from, type, words, wait) {
  if (making(m, side, type)) return { say: wait };
  const h = mine(m, side, from).filter(done);
  if (!h.some(u => ui.chosen.has(u.id))) return pick(ui, h, `your ${named(from, side)}`);
  return { say: words, card: type };
}
// a building goes up: select engineers, take the card, choose the place
function raise(m, side, ui, type, why, near, where) {
  const h = mine(m, side, type)[0],
    team = mine(m, side, 'engineer');
  if (h) {
    if (team.some(u => u.order.kind === 'work' && u.order.target === h.id))
      return { say: `The ${named(type, side)} is going up. ${why}` };
    return team.some(u => ui.chosen.has(u.id))
      ? { say: `${ui.touch ? 'Tap' : 'Right click'} the ${named(type, side)}, so they finish it`, at: [h.x, h.z] }
      : pick(ui, team, 'your engineers. The building is not finished');
  }
  if (ui.laying === type) {
    // a finger puts it down first and then says yes. The arrow goes to the button once the place is good
    if (ui.touch && ui.fits && (!near || hypot(ui.fits[0] - near.x, ui.fits[1] - near.z) < CLOSE))
      return { say: 'This place is fine. Tap Build here', press: 'pyes' };
    return { say: `${ui.touch ? 'Tap' : 'Click'} a place ${where}`, ...(near && { at: [near.x, near.z] }) };
  }
  if (!team.some(u => ui.chosen.has(u.id))) return pick(ui, team, 'your engineers');
  const has = spec({ type, side }).name[side];
  return ui.group === groupOf(type)
    ? { say: `Choose ${has}. ${why}`, card: type }
    : { say: `Open the group ${GROUPS.find(g => g.id === groupOf(type)).name}`, tab: groupOf(type) };
}
const own = type => (m, side) => mine(m, side, type).some(done);

// done: is it behind you? now: what to do. The first step that is not done is the one that is shown
export const STEPS = [
  {
    id: 'engineers',
    done: (m, side) => mine(m, side, 'engineer').length > 0,
    now: (m, side, ui) =>
      make(
        m,
        side,
        ui,
        'centre',
        'engineer',
        'Buy engineers. They put up all your buildings',
        ui.touch
          ? 'Engineers are coming. Look round meanwhile: drag with one finger, pinch to zoom'
          : 'Engineers are coming. Look round meanwhile: arrow keys to move, mouse wheel to zoom',
      ),
  },
  {
    id: 'supply',
    done: own('supply'),
    now: (m, side, ui) =>
      raise(
        m,
        side,
        ui,
        'supply',
        'Its truck fetches supplies, and they pay for everything',
        site(m, side, 'cache'),
        'beside your supplies',
      ),
  },
  {
    id: 'barracks',
    done: own('barracks'),
    now: (m, side, ui) => raise(m, side, ui, 'barracks', 'It makes soldiers', null, 'near your command centre'),
  },
  {
    id: 'flags',
    done: (m, side) => m.sides[side].has.has('flags'),
    now: (m, side, ui) =>
      make(
        m,
        side,
        ui,
        'barracks',
        'flags',
        'Buy this, so your soldiers can take oil wells',
        'Your soldiers are learning to take oil wells. Tanks and helicopters need oil',
      ),
  },
  {
    id: 'squad',
    done: (m, side) => site(m, side, 'well').side === side || mine(m, side, 'squad').length > 0,
    now: (m, side, ui) => make(m, side, ui, 'barracks', 'squad', 'Now a rifle squad', 'Your rifle squad is on its way'),
  },
  {
    id: 'well',
    done: (m, side) => site(m, side, 'well').side === side,
    now: (m, side, ui) => {
      const s = site(m, side, 'well'),
        us = mine(m, side, 'squad');
      if (s.taking?.side === side) return { say: `They are taking the oil well. It takes ${MONEY.capture} seconds` };
      if (us.some(u => u.order.kind === 'capture')) return { say: 'Your squad is walking to the oil well' };
      if (!us.some(u => ui.chosen.has(u.id))) return pick(ui, us, 'your rifle squad');
      return { say: `${ui.touch ? 'Tap' : 'Right click'} the oil well, and they take it`, at: [s.x, s.z] };
    },
  },
  {
    id: 'power',
    done: own('power'),
    now: (m, side, ui) =>
      raise(m, side, ui, 'power', 'Without power everything works at half speed', null, 'near your command centre'),
  },
  {
    id: 'factory',
    done: own('factory'),
    now: (m, side, ui) => raise(m, side, ui, 'factory', 'It makes tanks', null, 'near your command centre'),
  },
  {
    id: 'tanks',
    done: (m, side) => mine(m, side, 'tank').length >= TANKS,
    now: (m, side, ui) => {
      const T = spec({ type: 'tank', side }),
        n = TANKS - mine(m, side, 'tank').length;
      if (!making(m, side, 'tank') && m.sides[side].oil < T.oil)
        return { say: `A tank needs ${T.oil} oil. Your well is pumping it, so wait a moment` };
      return make(
        m,
        side,
        ui,
        'factory',
        'tank',
        n > 1 ? 'Buy two tanks' : 'Buy one more tank',
        n > 1 ? 'Your first tank is being made. You can order the second one now' : 'Your tank is being made',
      );
    },
  },
  {
    id: 'attack',
    done: m => !alive(camp(m)),
    now: (m, side, ui) => {
      const c = camp(m),
        us = mine(m, side, 'tank');
      if (us.every(u => ['attack', 'advance'].includes(u.order.kind)))
        return { say: 'They drive to the enemy camp and open fire by themselves', at: [c.x, c.z] };
      if (!us.every(u => ui.chosen.has(u.id)))
        return { say: `${ui.touch ? 'Tap' : 'Click'} Army, to select everyone who can fight`, order: 'all' };
      if (ui.mode === 'advance')
        return {
          say: `Now ${ui.touch ? 'tap' : 'click'} the enemy camp, on the ground or on the small map`,
          at: [c.x, c.z],
        };
      return {
        say: `${ui.touch ? 'Tap' : 'Click'} Attack. They drive there and fight whatever they meet`,
        order: 'advance',
      };
    },
  },
];
export const stepOf = (m, side) => {
  const i = STEPS.findIndex(s => !s.done(m, side));
  return i < 0 ? STEPS.length - 1 : i;
};
// ui: what the player has open. {chosen: a Set of ids, laying: a type or '', fits: where it lies if it can be built there,
// group, mode, touch}
export const lead = (m, side, ui) => STEPS[stepOf(m, side)].now(m, side, ui);
