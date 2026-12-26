// How the buildings are sorted in the picker, so that each is quick to find. Only words, no drawing. main.js shows them.
// icon: its place in assets/ui/icons.webp
import { BUILDINGS } from './rules.js';
import { owns } from './base.js';
import { alive } from './match.js';

export const GROUPS = [
  { id: 'base', name: 'Base', icon: 13, has: ['centre', 'supply', 'power', 'radar', 'lab'] },
  { id: 'army', name: 'Army', icon: 11, has: ['barracks', 'factory', 'heliport', 'airfield', 'repair', 'hospital'] },
  { id: 'defence', name: 'Defence', icon: 4, has: ['sam', 'bunker', 'nest', 'antitank', 'tower'] },
  { id: 'walls', name: 'Walls', icon: 14, has: ['wall', 'gate', 'sandbags', 'wire', 'trench', 'traps'] },
];
// a new building that nobody has sorted yet still has to be found
for (const t of BUILDINGS) if (!GROUPS.some(g => g.has.includes(t))) GROUPS[0].has.push(t);

export const groupOf = type => GROUPS.find(g => g.has.includes(type)).id;
// why a thing can't be had, for its card. The price turns red by itself when that is the reason
export const short = why => (/^Not enough/.test(why) ? '' : why);
// what a side without engineers is told to do. A barracks makes them too
export const engineersNext = (m, side) =>
  m.units.some(u => u.side === side && alive(u) && u.queue?.includes('engineer'))
    ? 'Engineers are on their way. They put up your buildings'
    : owns(m, side, 'centre')
      ? 'Next: engineers, made at the command centre'
      : owns(m, side, 'barracks')
        ? 'Next: engineers, made at a barracks'
        : '';
