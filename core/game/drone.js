// The base radar's spy drone: it flies in from the player's own edge of the map, circles the place that was picked,
// shows what is below, and flies home. Only numbers, no drawing. match.js runs it.
import { spec, SPECS, SPY, DT } from './rules.js';
import { alive, spawn, wrap, facing } from './match.js';
import { owns } from './base.js';
import { bought } from './telemetry.js';
import { price } from './numbers.js';
import { sin, cos, hypot } from '../exact.js';
const { PI, min, max, abs, sign } = Math,
  EDGE = 985,
  clamp = v => max(-960, min(960, v));
// the drone a side has in the air, or null
export const flying = (m, side) => {
  const u = m.byId.get(m.sides[side].drone);
  return u && alive(u) ? u : null;
};
export const busy = (m, side) => {
  const u = flying(m, side);
  return u && u.order.kind === 'spy' ? u : null;
}; // still at work, so it can be sent somewhere else
// why no drone can be sent now, or ''. One that is at work can always be sent on
export function unready(m, side) {
  const S = m.sides[side],
    T = SPECS[side].drone;
  if (!owns(m, side, 'radar')) return 'Build a base radar first';
  if (busy(m, side)) return '';
  if (flying(m, side)) return 'The drone is flying home';
  if (S.wait > 0) return "The next drone isn't ready yet";
  if (S.low) return 'Not enough power for the radar';
  if (S.money < T.cost || S.oil < (T.oil || 0)) return `Not enough supplies. Costs ${price(T)}`;
  return '';
}
// how far along: the time it has left over the place, or how nearly the next one is ready. From 0 to 1
export const share = (m, side) => {
  const u = busy(m, side),
    S = m.sides[side];
  return u ? u.order.left / SPY.over : 1 - max(0, S.wait) / SPECS[side].drone.time;
};
const gate = (m, side) => {
  const [x, z] = m.sides[side].home,
    k = EDGE / max(abs(x), abs(z), 1);
  return [x * k, z * k];
};
// the order: {kind:'spy', x, z}. Moving a selected drone does the same. Returns true when nobody else needs to hear it
export function hearDrone(m, o) {
  const go = (u, x, z) => {
      u.order.x = clamp(x);
      u.order.z = clamp(z);
    },
    t = o.kind === 'attack' ? m.byId.get(o.target) : o,
    ok = t && Number.isFinite(t.x) && Number.isFinite(t.z);
  if (o.kind !== 'spy') {
    const u = busy(m, o.side);
    if (u && ok && ['move', 'advance', 'attack'].includes(o.kind) && o.ids?.includes(u.id)) go(u, t.x, t.z);
    return false;
  }
  if (!ok) return true;
  const up = busy(m, o.side);
  if (up) {
    go(up, o.x, o.z);
    return true;
  }
  const why = unready(m, o.side);
  if (why) {
    m.events.push({ kind: 'no', side: o.side, why });
    return true;
  }
  const S = m.sides[o.side],
    T = SPECS[o.side].drone,
    [x, z] = gate(m, o.side);
  S.money -= T.cost;
  S.oil -= T.oil || 0;
  const u = spawn(m, { side: o.side, type: 'drone', x, z, turn: facing(o.x - x, o.z - z) });
  bought(m, u);
  u.speed = T.speed;
  u.order = { kind: 'spy', left: SPY.over, there: false };
  go(u, o.x, o.z);
  S.drone = u.id;
  m.events.push({ kind: 'sent', id: u.id });
  return true;
}
// once a step for each side: the wait for the next one, which starts when the last one turns for home or is shot down
export function drones(m) {
  m.sides.forEach((S, side) => {
    const u = m.byId.get(S.drone);
    if (u && !alive(u)) {
      S.drone = 0;
      if (!u.sold) S.wait = SPECS[side].drone.time;
    }
    if (S.wait > 0 && owns(m, side, 'radar')) S.wait -= DT * (S.low ? 0.5 : 1);
  });
}
export function drone(m, u) {
  const o = u.order,
    T = spec(u),
    S = m.sides[u.side];
  if (o.kind === 'spy') {
    if ((o.there && (o.left -= DT) <= 0) || !owns(m, u.side, 'radar')) {
      u.order = { kind: 'home' };
      S.wait = T.time;
      m.events.push({ kind: 'home', id: u.id });
    } else if (!o.there && hypot(o.x - u.x, o.z - u.z) < SPY.circle * 1.5) {
      o.there = true;
      m.events.push({ kind: 'over', id: u.id });
    }
  }
  let want;
  if (u.order.kind === 'spy') {
    // straight in from far away, bending into the circle
    const d = hypot(u.x - o.x, u.z - o.z);
    want = facing(u.x - o.x, u.z - o.z) + (PI / 2) * (1 + max(-1, min(1, (d - SPY.circle) / SPY.circle)));
  } else {
    const [x, z] = gate(m, u.side);
    if (hypot(x - u.x, z - u.z) < 60) {
      u.health = 0;
      u.sold = true;
      u.died = -1e6;
      u.speed = 0;
      u.order = { kind: 'dead' };
      return;
    }
    want = facing(x - u.x, z - u.z);
  }
  const off = wrap(want - u.turn);
  u.turn = u.aim = wrap(u.turn + (abs(off) < T.turn * DT ? off : sign(off) * T.turn * DT));
  u.speed = T.speed;
  u.x += cos(u.turn) * T.speed * DT;
  u.z -= sin(u.turn) * T.speed * DT;
}
