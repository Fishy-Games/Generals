// The ground a building with soldiers or a gun in it can shoot at: how far, and how wide. The player sees it while placing
// one and while one is selected. Only numbers, no drawing. hud.js draws it, works.js does the shooting
import { SPECS, spec } from './rules.js';
import { alive } from './match.js';
import { riders } from './cabin.js';
const { max } = Math;
const USUAL = 'squad'; // whose range an empty bunker or tower shows: a rifle squad's

// from the middle of the building. A range counts from its wall, so its own size comes on top
function far(T, side, type) {
  const guns = T.gun
    ? []
    : SPECS[side][type].weapons.filter(w => !w.arc && !(T.noMissile && ['missile', 'rocket'].includes(w.kind)));
  // its own guns, and those of the soldiers inside, who reach further from up there
  const reach = max(0, ...(T.arming ? [] : T.weapons.map(w => w.range)), ...guns.map(w => w.range * (T.further || 1)));
  return reach && reach + T.radius;
}
// half: how far it turns to each side of the way it faces. A half circle to each side is all round
const area = (T, side, at, type) => ({ x: at.x, z: at.z, turn: at.turn, half: T.arc[1], r: far(T, side, type) });

// chosen: ids of selected units. A squad that is inside counts as its building. laying: the building being placed
export function arcs(m, side, chosen, laying) {
  const list = new Set();
  for (const id of chosen) {
    const u = m.byId.get(id),
      v = u?.in ? m.byId.get(u.in) : u;
    if (v && alive(v) && v.side === side && spec(v).arc) list.add(v);
  }
  const out = [...list].map(v => area(spec(v), side, v, riders(m, v)[0]?.type || spec(v).crew || USUAL));
  const T = laying && !laying.line && SPECS[side][laying.type];
  if (T?.arc) out.push(area(T, side, laying, T.crew || USUAL));
  return out.filter(a => a.r > 0);
}
