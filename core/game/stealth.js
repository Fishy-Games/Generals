// Running dark at night: a vehicle switches its lights off to hide from eyes, and its engine off to hide from thermal
// sights. Rules and numbers only, no drawing. match.js runs it.
import { alive } from './match.js';
import { spec } from './rules.js';

// Proposed. crank: seconds from starting the engine until it can drive. turret: how fast the turret turns on the
// battery, against its speed with the engine running. cool: seconds until a stopped engine no longer shows to thermal
export const DARK = { crank: 3, turret: 0.35, cool: 8 };

export const hasLights = u => !spec(u).men && !spec(u).house && !spec(u).plane && !spec(u).spy;
export const hasEngine = u => hasLights(u) && spec(u).move === 'vehicle';
export const engineOff = u => u.off !== undefined;
export const coldTo = (m, u) => engineOff(u) && m.t - u.off > DARK.cool;
// it may not drive yet: the engine is off, or still starting
export const stalled = (m, u) => engineOff(u) || u.ready > m.t;

export function start(m, u) {
  if (!engineOff(u)) return;
  u.off = undefined;
  u.ready = m.t + DARK.crank;
}

// the orders: {kind: 'lights' or 'engine', ids, on}
export function hearDark(m, o) {
  if (o.kind !== 'lights' && o.kind !== 'engine') return false;
  for (const id of o.ids || []) {
    const u = m.byId.get(id);
    if (!u || u.side !== o.side || !alive(u)) continue;
    if (o.kind === 'lights' && hasLights(u)) u.dark = !o.on;
    else if (o.kind === 'engine' && hasEngine(u)) {
      if (o.on) start(m, u);
      else if (!engineOff(u)) {
        u.off = m.t;
        u.speed = 0;
        u.path = null;
        u.order = { kind: 'idle' };
        u.todo = [];
      }
    }
  }
  return true;
}
