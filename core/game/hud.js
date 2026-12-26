// What is drawn flat over the battle: unit markers, health, selection rings, the drag box and the small map
import { sign, cross, place as spotSign } from '../map/signs.js';
import { SIZE, ROADS, PLOTS, RIVER, along, ahead, riverAt, pool } from '../map/river/land.js';
import { TYPES, SPECS, REACH, spec } from './rules.js';
import { alive, visible, mapped, shows, men } from './match.js';
import { where } from './queue.js';
import { hidden, unnoticed } from './sniper.js';
import { at as onMap, done, hubs } from './base.js';
import { busy } from './drone.js';
import { danger } from './barrage.js';
import { least, has } from './ammo.js';
import { locked } from './kit.js';
import { riders } from './cabin.js';
import { patients } from './heal.js';
import { loaded } from './aid.js';
import { crew } from './works.js';
import { reach as range, away } from './ballistics.js';
import { arcs } from './arcs.js';
import { reaches } from './airsite.js';
import { CLEAR, MONEY } from './rules.js';
const ss = (a, b, x) => {
  x = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
export const project = (p, C, w, h) => {
  p.project(C);
  return p.z < 1 && p.z > -1 ? [(p.x * 0.5 + 0.5) * w, (0.5 - p.y * 0.5) * h] : null;
};
export function makeHud({ sheet, mini, army, ground, point }) {
  const g = sheet.getContext('2d'),
    mg = mini.getContext('2d');
  let back = null;
  const pings = [],
    calls = [],
    pays = [];
  let places = [];
  const screen = (C, x, y, z) => project(point.set(x, y, z), C, innerWidth, innerHeight);
  const ring = (C, u, l, r, colour, width) => {
    g.beginPath();
    let pen = 0;
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * Math.PI * 2,
        x = l.X + Math.cos(a) * r,
        z = l.Z + Math.sin(a) * r,
        q = screen(C, x, (spec(u).height && alive(u) ? l.y : ground(x, z)) + 0.25, z);
      if (q) {
        g[pen ? 'lineTo' : 'moveTo'](...q);
        pen = 1;
      } else pen = 0;
    }
    g.lineWidth = width + 1.6;
    g.strokeStyle = '#14110d90';
    g.stroke();
    g.lineWidth = width;
    g.strokeStyle = colour;
    g.stroke();
  };
  // where every unit is on the screen now, for drawing and for picking: [{u, x, y, r}]
  let spots = [];
  function draw(C, dt, { match, side, chosen, eyed, box, far, laying, spying, aiming, plan, toward, mark }) {
    const w = innerWidth,
      h = innerHeight,
      r = Math.min(2, devicePixelRatio || 1);
    if (sheet.width !== Math.round(w * r) || sheet.height !== Math.round(h * r)) {
      sheet.width = Math.round(w * r);
      sheet.height = Math.round(h * r);
    }
    g.setTransform(r, 0, 0, r, 0, 0);
    g.clearRect(0, 0, w, h);
    spots = [];
    places = [];
    if (!match) return;
    grounds(C, match, side, chosen, laying, spying, aiming);
    if (mark) lead(C, ...mark, w, h);
    // the cache or well whose panel is open
    const o = match.sites[eyed?.site];
    if (o) wide(C, o.x, o.z, 13, '#ffe3b0', 2);
    if (plan) planned(C, plan);
    if (toward) arrow(C, toward);
    for (const id of chosen) {
      const u = match.byId.get(id);
      if (u && alive(u) && u.side === side) duties(C, match, u);
    }
    // of a big group only some are drawn, or the lines hide the ground
    [...chosen]
      .map(id => match.byId.get(id))
      .filter(u => u?.todo?.length && alive(u) && u.side === side)
      .slice(0, 8)
      .forEach(u => waiting(C, match, u));
    // where the last orders sent them
    for (let i = calls.length; i--;) {
      const c = calls[i];
      c.t += dt;
      if (c.t > 0.9) {
        calls.splice(i, 1);
        continue;
      }
      const q = screen(C, c.x, ground(c.x, c.z) + 0.3, c.z);
      if (!q) continue;
      const k = c.t / 0.9;
      g.globalAlpha = 1 - k;
      g.strokeStyle = c.hot ? '#ff9a86' : '#ffe3b0';
      g.lineWidth = 2.5;
      for (let a = 0; a < 4; a++) {
        const b = (a * Math.PI) / 2 + Math.PI / 4,
          d = 26 - 16 * k;
        g.beginPath();
        g.moveTo(q[0] + Math.cos(b) * d, q[1] + Math.sin(b) * d * 0.6);
        g.lineTo(q[0] + Math.cos(b) * (d + 9), q[1] + Math.sin(b) * (d + 9) * 0.6);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    const list = [];
    for (const u of [...match.units, ...match.walls]) {
      if (!alive(u) || u.in || !shows(match, u, side)) continue;
      const T = spec(u),
        l = army.look(u);
      if (l.X === undefined) continue;
      // one who lies hidden is low on the ground
      const top = u.piece
          ? T.tall
          : T.house
            ? 13
            : T.men
              ? u.house
                ? 7.5
                : hidden(match, u)
                  ? 1.2
                  : 2.6
              : T.height
                ? 4.5
                : 3.6,
        q = screen(C, l.X, l.y + top, l.Z);
      if (!q || q[0] < -40 || q[0] > w + 40 || q[1] < -40 || q[1] > h + 40) continue;
      const m = screen(C, l.X, l.y + 1, l.Z),
        e = C.matrixWorld.elements,
        d = Math.hypot(l.X - e[12], l.y - e[13], l.Z - e[14]),
        px = h / (2 * Math.tan((C.fov * Math.PI) / 360) * d);
      const s = {
        u,
        T,
        l,
        x: q[0],
        y: q[1],
        mx: m ? m[0] : q[0],
        my: m ? m[1] : q[1],
        r: u.piece
          ? Math.max(14, u.len * px * 0.5)
          : Math.max(20, T.radius * px * (u.type === 'airfield' ? 0.5 : 1.15)),
        px,
        a: u.piece ? 0 : ss(T.men ? 110 : 170, T.men ? 190 : 270, d),
        sel: chosen.has(u.id),
      };
      spots.push(s);
      list.push(s);
    }
    // the house under the mouse that the chosen soldiers can go into
    if (box?.house) {
      const h = box.house,
        c = Math.cos(h.turn),
        n = Math.sin(h.turn);
      g.strokeStyle = '#ffe3b0';
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i < 24; i++) {
        const k = Math.floor(i / 6),
          t = (i % 6) / 6,
          [a, b] = [
            [-1 + 2 * t, 1],
            [1, 1 - 2 * t],
            [1 - 2 * t, -1],
            [-1, -1 + 2 * t],
          ][k],
          u = a * (h.long / 2 + 0.8),
          v = b * (h.wide / 2 + 0.8),
          x = h.x + u * c + v * n,
          z = h.z - u * n + v * c,
          q = screen(C, x, ground(x, z) + 0.3, z);
        if (q) g[i ? 'lineTo' : 'moveTo'](q[0], q[1]);
      }
      g.closePath();
      g.stroke();
    }
    for (const s of list) if (s.sel) ring(C, s.u, s.l, s.T.radius * 0.82, '#ffe3b0', 1.6);
    // your own, while they are hidden: a broken ring
    g.setLineDash([4, 4]);
    for (const s of list)
      if (s.u.side === side && unnoticed(match, s.u)) ring(C, s.u, s.l, s.T.radius * 1.5, '#e8f0d8', 1.6);
    g.setLineDash([]);
    // the enemy under the mouse, and the one whose panel is open
    const t = match.byId.get(box?.over);
    for (const s of list)
      if (s.u.side !== side && (s.u === t || s.u.id === eyed?.unit)) ring(C, s.u, s.l, s.T.radius + 1, '#ff8d78', 2);
    const shown = aim(C, match, side, chosen, t);
    list.sort((a, b) => a.y - b.y);
    const k = Math.min(1.15, Math.max(0.95, w / 1200)),
      made = [];
    for (const s of list) {
      const { u, T } = s,
        foe = u.side !== side;
      let y = s.y - 6;
      if (s.a > 0.03) {
        // the airfield's own marker stands for its hangars
        if (u.field) continue;
        // far off, a marker stands for the unit. Units of a kind that crowd together share one
        const near =
          !s.sel &&
          !T.house &&
          made.find(
            o =>
              !o.sel &&
              o.u.type === u.type &&
              o.u.side === u.side &&
              held(o.u) === held(u) &&
              (foe || armed(o.u) === armed(u)) &&
              Math.hypot(o.x - s.x, o.y - s.y) < 24 * k,
          );
        if (near) {
          near.n++;
          near.rank = Math.max(near.rank, u.vet?.rank || 0);
          continue;
        }
        s.n = 1;
        s.rank = u.vet?.rank || 0;
        made.push(s);
        continue;
      }
      // a long line of wall has a bar only on a piece that is picked or damaged
      if (u.piece && !s.sel && (!done(u) || u.health > T.health * 0.995)) continue;
      if (T.house && !done(u)) {
        const b = Math.max(40, Math.min(90, T.radius * s.px * 1.5));
        bar(s.x - b / 2, y, b, u.built, 0, 0, foe);
        continue;
      }
      const own = !foe && T.weapons.length > 0,
        empty = own && low(u),
        fed = own && filling(u);
      // somebody is being healed here: a squad by a medic, or the squads in our hospital
      const healed = match.t - u.healed < 0.6 || (!foe && u.type === 'hospital' && patients(match, u).length),
        // left of the bar, from the bar outwards: the bought rocket, the healing cross, the stripes of a rank
        left = s.x - Math.max(26, Math.min(70, T.radius * s.px * 1.5)) / 2 - (own && armed(u) ? 16 : 0);
      if (healed) cross(g, left - 12, y + 1, 7);
      if (empty || fed) round(s.x + Math.max(26, Math.min(70, T.radius * s.px * 1.5)) / 2 + 11, y, 1, fed);
      if (own && armed(u)) rocket(s.x - Math.max(26, Math.min(70, T.radius * s.px * 1.5)) / 2 - 12, y, 1);
      if (own && (s.sel || fed)) {
        const b = Math.max(26, Math.min(70, T.radius * s.px * 1.5));
        stores(s.x - b / 2, y, b, u);
      }
      if (u.vet?.rank) stripes(left - (healed ? 26 : 9), y + 4, u.vet.rank, 1.25);
      const hp = u.health / T.health,
        aid = !foe && helping(match, u);
      if (held(u)) say(held(u), s.x, y - 5, 15, '#ffe3b0');
      if (aid) spanner(s.x + Math.max(26, Math.min(70, T.radius * s.px * 1.5)) / 2 + (empty || fed ? 27 : 13), y, 1);
      if (!foe && u.type === 'truck' && (s.sel || aid)) {
        const b = Math.max(26, Math.min(70, T.radius * s.px * 1.5));
        stores(s.x - b / 2, y, b, u);
      }
      if (!s.sel && !fed && !aid && !held(u) && hp > 0.995 && (!foe || T.house)) continue;
      const b = Math.max(26, Math.min(70, T.radius * s.px * 1.5));
      bar(s.x - b / 2, y, b, hp, T.men > 1 ? T.men : 0, men(u), foe);
    }
    for (const s of made) {
      const foe = s.u.side !== side,
        T = s.T;
      g.globalAlpha = s.a;
      if (s.sel) {
        g.beginPath();
        g.arc(s.x, s.y - 10, 20 * k, 0, 7);
        g.fillStyle = '#ffe3b03a';
        g.fill();
        g.lineWidth = 2.4;
        g.strokeStyle = '#ffe3b0';
        g.stroke();
      }
      sign(g, s.T.sign, s.x, s.y - 10, k, foe ? 1 : 0, 1.6);
      if (match.t - s.u.healed < 0.6) cross(g, s.x + 15 * k, s.y - 20 * k, 6 * k);
      if (held(s.u)) say(held(s.u), s.x, s.y - 10 - 17 * k, 14, '#ffe3b0');
      if (!foe && unnoticed(match, s.u)) {
        g.setLineDash([3, 4]);
        g.beginPath();
        g.arc(s.x, s.y - 10, 19 * k, 0, 7);
        g.lineWidth = 2;
        g.strokeStyle = '#e8f0d8';
        g.stroke();
        g.setLineDash([]);
      }
      const up = s.T.house && !done(s.u),
        hp = up ? s.u.built : s.u.health / s.T.health;
      if (hp < 0.995 || s.sel) bar(s.x - 13 * k, s.y + (foe ? 7 : 3) * k, 26 * k, hp, 0, 0, foe);
      if (!foe && T.weapons.length) {
        const u = s.u,
          fed = filling(u);
        if (s.sel || fed) stores(s.x - 13 * k, s.y + 3 * k, 26 * k, u);
        if (fed || low(u)) round(s.x - 19 * k, s.y - 9 * k, k, fed);
        if (armed(u)) rocket(s.x + 20 * k, s.y + (s.n > 1 ? 12 : -9) * k, k);
      }
      if (!foe && !T.house) {
        const aid = helping(match, s.u);
        if (s.u.type === 'truck' && (s.sel || aid)) stores(s.x - 13 * k, s.y + 3 * k, 26 * k, s.u);
        if (aid) spanner(s.x + 21 * k, s.y - 10 * k, k);
      }
      if (s.rank) stripes(s.x, s.y - 10 - 15 * k, s.rank, k);
      if (s.n > 1) {
        g.font = '600 16px "Barlow Condensed","Arial Narrow",sans-serif';
        g.textAlign = 'left';
        g.lineWidth = 3;
        g.strokeStyle = '#14110dcc';
        g.strokeText('×' + s.n, s.x + 17 * k, s.y - 5);
        g.fillStyle = '#fff';
        g.fillText('×' + s.n, s.x + 17 * k, s.y - 5);
      }
      g.globalAlpha = 1;
    }
    // how many soldiers ride in a carrier
    for (const s of list)
      if (s.u.side === side && s.u.riders?.length) {
        const n = riders(match, s.u).reduce((a, u) => a + men(u), 0);
        if (!n) continue;
        const x = s.x + (s.a > 0.4 ? 19 * k : Math.max(26, Math.min(70, s.T.radius * s.px * 1.5)) / 2 + 22),
          y = s.a > 0.4 ? s.y + 5 : s.y;
        g.fillStyle = '#ffe3b0';
        g.strokeStyle = '#14110de0';
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(x, y - 7, 2.6, 0, 7);
        g.moveTo(x - 4, y + 2);
        g.quadraticCurveTo(x, y - 7, x + 4, y + 2);
        g.closePath();
        g.stroke();
        g.fill();
        say(String(n), x + 11, y + 2, 15, '#ffe3b0');
      }
    if (shown) say(...shown);
    // money coming in
    for (let i = pays.length; i--;) {
      const p = pays[i];
      if ((p.t += dt) < 0) continue;
      if (p.t > 2) {
        pays.splice(i, 1);
        continue;
      }
      const q = screen(C, p.x, ground(p.x, p.z) + 9 + p.t * 2, p.z);
      if (!q) continue;
      g.globalAlpha = Math.min(1, 2 - p.t);
      say(p.text, q[0], q[1], 18, '#ffe3b0');
      g.globalAlpha = 1;
    }
    if (box?.on) {
      const x = Math.min(box.x0, box.x1),
        y = Math.min(box.y0, box.y1),
        a = Math.abs(box.x1 - box.x0),
        b = Math.abs(box.y1 - box.y0);
      g.fillStyle = '#ffe3b01f';
      g.fillRect(x, y, a, b);
      g.lineWidth = 1.5;
      g.strokeStyle = '#ffe3b0';
      g.strokeRect(x, y, a, b);
    }
  }
  // a veteran's stripes: one to three, and from rank 4 the same again in gold over a bar. y: their lower end
  function stripes(x, y, rank, k = 1) {
    const high = rank > 3;
    g.beginPath();
    if (high) {
      g.moveTo(x - 4.5 * k, y);
      g.lineTo(x + 4.5 * k, y);
    }
    for (let i = 0; i < ((rank - 1) % 3) + 1; i++) {
      const b = y - ((high ? 3 : 0) + i * 3.4) * k;
      g.moveTo(x - 4.5 * k, b);
      g.lineTo(x, b - 3.2 * k);
      g.lineTo(x + 4.5 * k, b);
    }
    g.lineWidth = 3.8 * k;
    g.strokeStyle = '#14110de0';
    g.stroke();
    g.lineWidth = 1.7 * k;
    g.strokeStyle = high ? '#ffc43d' : '#f4efe4';
    g.stroke();
  }
  // why it can't move, in a word
  const held = u => (u.pinned ? 'Pinned' : u.lamed ? 'Stuck' : '');
  // ammunition: a line under the health, and a round beside a unit that has an empty weapon
  const low = u => spec(u).weapons.some((w, i) => !has(u, i) && !locked(u, w)),
    filling = u => u.fed || (u.order.kind === 'rearm' && u.order.phase === 'fill');
  const stores = (x, y, w, u) => {
    g.fillStyle = '#14110dd0';
    g.fillRect(x - 1, y + 5, w + 2, 4);
    g.fillStyle = '#e9c48c';
    g.fillRect(x, y + 5, w * (u.type === 'truck' ? loaded(u) : least(u)), 3);
  };
  // a spanner: a truck that is helping, and the vehicle it repairs
  const helping = (m, u) => m.t - Math.max(u.helped ?? -99, u.mended ?? -99) < 1;
  function spanner(x, y, k) {
    g.save();
    g.translate(x, y);
    g.rotate(Math.PI / 4);
    g.scale(k, k);
    g.beginPath();
    g.moveTo(-1.8, 9);
    g.lineTo(-1.8, -1.5);
    g.arc(0, -5, 4.6, 2.2, 4.1);
    g.lineTo(-1.7, -4.5);
    g.lineTo(1.7, -4.5);
    g.arc(0, -5, 4.6, 5.3, 7.2);
    g.lineTo(1.8, 9);
    g.closePath();
    g.lineJoin = 'round';
    g.lineWidth = 3;
    g.strokeStyle = '#14110de0';
    g.stroke();
    g.fillStyle = '#c8e08a';
    g.fill();
    g.restore();
  }
  function round(x, y, k, full) {
    g.beginPath();
    g.moveTo(x - 3 * k, y + 7 * k);
    g.lineTo(x - 3 * k, y - 2 * k);
    g.quadraticCurveTo(x - 2.6 * k, y - 6 * k, x, y - 9 * k);
    g.quadraticCurveTo(x + 2.6 * k, y - 6 * k, x + 3 * k, y - 2 * k);
    g.lineTo(x + 3 * k, y + 7 * k);
    g.closePath();
    g.lineWidth = 3;
    g.strokeStyle = '#14110de0';
    g.stroke();
    g.fillStyle = full ? '#e9c48c' : '#ff8d78';
    g.fill();
  }
  // a squad with launchers of its own: a small rocket on the other side of its health, so it can be told from the rest
  const armed = u => spec(u).weapons.some(w => w.needs && !locked(u, w));
  function rocket(x, y, k) {
    g.save();
    g.translate(x, y);
    g.rotate(0.6);
    g.beginPath();
    for (const [a, b] of [
      [0, -12],
      [3, -7],
      [3, -4],
      [1.5, -2],
      [1.5, 6],
      [3.6, 10],
      [-3.6, 10],
      [-1.5, 6],
      [-1.5, -2],
      [-3, -4],
      [-3, -7],
    ])
      g.lineTo(a * k, b * k);
    g.closePath();
    g.lineWidth = 3;
    g.strokeStyle = '#14110de0';
    g.stroke();
    g.fillStyle = '#ffe3b0';
    g.fill();
    g.restore();
  }
  const say = (s, x, y, size, colour = '#fff') => {
    g.font = `600 ${size}px "Barlow Condensed","Arial Narrow",sans-serif`;
    g.textAlign = 'center';
    g.lineWidth = 3.5;
    g.strokeStyle = '#14110de0';
    g.strokeText(s, x, y);
    g.fillStyle = colour;
    g.fillText(s, x, y);
  };
  const path = (C, pts, shut) => {
    g.beginPath();
    let pen = 0;
    for (const [x, z] of pts) {
      const q = screen(C, x, ground(x, z) + 0.3, z);
      if (!q) {
        pen = 0;
        continue;
      }
      g[pen ? 'lineTo' : 'moveTo'](...q);
      pen = 1;
    }
    if (shut) g.closePath();
  };
  // a wide circle on the ground. not: other circles [x, z, radius] that swallow part of it, so ranges that meet make one outline
  function wide(C, x0, z0, r, colour, width, dash = [], not = []) {
    const n = 120,
      pts = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      pts.push([x0 + Math.cos(a) * r, z0 + Math.sin(a) * r]);
    }
    g.beginPath();
    let pen = 0;
    for (const [x, z] of pts) {
      const q = not.some(c => Math.hypot(x - c[0], z - c[1]) < c[2] - 0.5) ? null : screen(C, x, ground(x, z) + 0.4, z);
      if (!q) {
        pen = 0;
        continue;
      }
      g[pen ? 'lineTo' : 'moveTo'](...q);
      pen = 1;
    }
    g.setLineDash(dash);
    g.lineWidth = width + 2;
    g.strokeStyle = '#14110d80';
    g.stroke();
    g.lineWidth = width;
    g.strokeStyle = colour;
    g.stroke();
    g.setLineDash([]);
  }
  // the ground a building can shoot at. Drawn in small pieces that follow the hills, so none is torn when the camera is in the middle of it
  function sector(C, { x, z, turn, half, r }) {
    const round = half >= Math.PI,
      n = Math.max(6, Math.ceil(half * 16)),
      at = (i, k) => {
        const a = turn - half + (2 * half * i) / n,
          X = x + Math.cos(a) * r * k,
          Z = z - Math.sin(a) * r * k;
        return screen(C, X, ground(X, Z) + 0.4, Z);
      },
      steps = [0, 0.02, 0.04, 0.07, 0.11, 0.16, 0.25, 0.4, 0.6, 0.8, 1],
      rows = steps.map(k => Array.from({ length: n + 1 }, (_, i) => at(i, k)));
    // strongest close to the building
    for (let j = 1; j < rows.length; j++) {
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const q = [rows[j - 1][i], rows[j - 1][i + 1], rows[j][i + 1], rows[j][i]];
        if (q.some(p => !p)) continue;
        q.forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](...p));
        g.closePath();
      }
      g.fillStyle = `rgba(255, 92, 28, ${0.3 - steps[j] * 0.16})`;
      g.fill();
    }
    const edge = Array.from({ length: n + 1 }, (_, i) => {
      const a = turn - half + (2 * half * i) / n;
      return [x + Math.cos(a) * r, z - Math.sin(a) * r];
    });
    // the sides in short steps, so that the near part stays when the far end is out of view
    const side = e => Array.from({ length: 21 }, (_, i) => [x + ((e[0] - x) * i) / 20, z + ((e[1] - z) * i) / 20]);
    path(C, round ? edge : [...side(edge[0]), ...edge, ...side(edge[n]).reverse()], false);
    g.lineWidth = 4.6;
    g.strokeStyle = '#14110d90';
    g.stroke();
    g.lineWidth = 2.6;
    g.strokeStyle = '#ff8a3c';
    g.stroke();
  }
  // where a side can build: round every command centre it has. A command centre itself is not tied to it, and shows the range it will bring
  const ranges = (match, side, laying) =>
    laying && !laying.line
      ? [...hubs(match, side), ...(laying.type === 'centre' ? [laying] : [])].map(h => [h.x, h.z, REACH])
      : [];
  // an order that is being given, and the one a selected unit is carrying out
  const dash = (C, pts, shut, colour, w = 2) => {
      path(C, pts, shut);
      g.setLineDash([9, 7]);
      g.lineWidth = w + 1.6;
      g.strokeStyle = '#14110d80';
      g.stroke();
      g.lineWidth = w;
      g.strokeStyle = colour;
      g.stroke();
      g.setLineDash([]);
    },
    dot = (C, [x, z], colour) => {
      const q = screen(C, x, ground(x, z) + 0.3, z);
      if (!q) return;
      g.beginPath();
      g.ellipse(q[0], q[1], 8, 4.6, 0, 0, 7);
      g.lineWidth = 2.4;
      g.strokeStyle = colour;
      g.stroke();
    };
  const span = (a, b) => {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 25));
      return Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
    },
    around = (x, z, r) =>
      Array.from({ length: 48 }, (_, i) => [
        x + Math.cos((i / 24) * Math.PI) * r,
        z + Math.sin((i / 24) * Math.PI) * r,
      ]);
  const through = pts => pts.slice(1).flatMap((p, i) => span(pts[i], p));
  // the orders that wait, one stop after the other, with their numbers
  function waiting(C, match, u) {
    const c = '#ffe3b0c0',
      now = u.order.kind !== 'idle' && where(match, u.order),
      stops = u.todo.map(o => [where(match, o), o.route]).filter(([p]) => p);
    dash(C, through([[u.x, u.z], ...(now ? [now] : []), ...stops.map(([p]) => p)]), false, c, 1.5);
    stops.forEach(([p, route], i) => {
      dot(C, p, c);
      const q = screen(C, p[0], ground(...p) + 0.3, p[1]);
      if (!q) return;
      g.font = '600 18px "Barlow Condensed","Arial Narrow",sans-serif';
      g.textAlign = 'center';
      g.lineWidth = 3;
      g.strokeStyle = '#1c150ccc';
      g.strokeText(String(i + (now ? 2 : 1)), q[0], q[1] - 9);
      g.fillStyle = '#ffe3b0';
      g.fillText(String(i + (now ? 2 : 1)), q[0], q[1] - 9);
      if (route) dash(C, through([...route, route[0]]), false, c, 1.5);
    });
  }
  function planned(C, p) {
    const c = '#ffe3b0';
    if (p.a) dot(C, p.a, c);
    if (!p.to) return;
    if (p.kind === 'patrol' && p.a) {
      for (const q of p.route) dot(C, q, c);
      dash(C, through([...p.route, p.to]), false, c);
    }
    if (p.kind === 'circle' && p.a) dash(C, around(...p.a, p.r), true, c);
    else dot(C, p.to, c);
  }
  // from where a group goes to the way it will look there. At least 12 m long, so it can be read from far up
  function arrow(C, { a, b, face }) {
    const long = Math.max(12, Math.hypot(b[0] - a[0], b[1] - a[1])),
      at = (d, w) => [a[0] + Math.cos(face) * d - Math.sin(face) * w, a[1] - Math.sin(face) * d - Math.cos(face) * w],
      c = '#ffe3b0';
    dot(C, a, c);
    dash(C, span(a, at(long, 0)), false, c, 3);
    for (const s of [-1, 1]) dash(C, span(at(long, 0), at(long * 0.8, s * long * 0.14)), false, c, 3);
  }
  function duties(C, match, u) {
    const o = u.order,
      c = '#ffe3b090';
    if (o.kind === 'patrol') {
      dash(C, through(o.route.length > 2 ? [...o.route, o.route[0]] : o.route), false, c, 1.5);
      for (const p of o.route) dot(C, p, c);
    } else if (o.kind === 'circle') dash(C, around(o.cx, o.cz, o.r), true, c, 1.5);
    else if (o.kind === 'guard') {
      dash(C, around(o.cx, o.cz, 14), true, c, 1.5);
    } else if (o.kind === 'board' || o.kind === 'follow') {
      const v = match.byId.get(o.target ?? o.of);
      if (v)
        dash(
          C,
          [
            [u.x, u.z],
            [v.x, v.z],
          ],
          false,
          c,
          1.5,
        );
    }
  }
  // how far away the enemy under the mouse is, or the one the selected units fire at, and the range of who is too far
  function aim(C, match, side, chosen, over) {
    const us = [...chosen]
      .map(id => match.byId.get(id))
      .filter(u => u && alive(u) && u.side === side && !u.in && spec(u).move && !spec(u).plane);
    const t =
      over || match.byId.get(us.find(u => u.order.kind === 'attack' && away(u, on(u)) > range(u, on(u)))?.order.target);
    function on(u) {
      return match.byId.get(u.order.target);
    }
    if (!t || !shows(match, t, side) || !alive(t) || t.side === side) return;
    const can = us.filter(u => range(u, t)),
      far = can.filter(u => away(u, t) > range(u, t));
    if (!can.length) return;
    // units that stand together share one line
    const lines = [];
    for (const u of far) if (!lines.some(o => Math.hypot(o.x - u.x, o.z - u.z) < 40)) lines.push(u);
    for (const u of lines.slice(0, 4)) dash(C, around(u.x, u.z, range(u, t)), true, '#ff8d78b0', 1.5);
    const l = army.look(t),
      q = screen(C, l.X, l.y, l.Z),
      d = Math.round(Math.min(...can.map(u => away(u, t))));
    if (!q) return;
    const text = `${d} m${!far.length ? '' : far.length === can.length ? ', too far' : `, too far for ${far.length} of ${can.length}`}`;
    return [text, q[0], q[1] + 34, 16, far.length ? '#ffb3a3' : '#ffe3b0'];
  }
  // what lies on the ground: caches, wells, meeting points, and the plan of a building about to go up
  // the lesson points at a place: a ring on the ground and an arrow above it. Out of view, an arrow at the edge shows the way
  function lead(C, x, z, w, h) {
    const y = ground(x, z),
      q = screen(C, x, y + 9, z),
      beat = Math.sin(performance.now() / 260) * 5,
      arrow = (X, Y, a) => {
        g.save();
        g.translate(X, Y);
        g.rotate(a);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-15, -20);
        g.lineTo(-5.5, -20);
        g.lineTo(-5.5, -38);
        g.lineTo(5.5, -38);
        g.lineTo(5.5, -20);
        g.lineTo(15, -20);
        g.closePath();
        g.fillStyle = '#ffe3b0';
        g.strokeStyle = '#17130e';
        g.lineWidth = 3;
        g.stroke();
        g.fill();
        g.restore();
      };
    // the words at the top would cover it
    if (q && q[0] > 20 && q[0] < w - 20 && q[1] > Math.min(190, h * 0.25) && q[1] < h - 20) {
      wide(C, x, z, 13, '#ffe3b0', 3);
      return arrow(q[0], q[1] - 6 + beat, 0);
    }
    // the way there over the ground, as the camera looks: also right when the place is behind it
    const e = C.matrixWorld.elements,
      f = Math.hypot(e[8], e[10]) || 1,
      dx = x - e[12],
      dz = z - e[14],
      along = (dx * -e[8] + dz * -e[10]) / f,
      across = (dx * -e[10] + dz * e[8]) / -f,
      a = Math.atan2(across, along),
      R = Math.min(w, h) * 0.24 + beat;
    arrow(w / 2 + Math.sin(a) * R, h * 0.42 - Math.cos(a) * R, a + Math.PI);
  }
  function grounds(C, match, side, chosen, laying, spying, aiming) {
    const R = ranges(match, side, laying);
    R.forEach((c, i) =>
      wide(
        C,
        ...c,
        '#ffe3b0',
        2.2,
        [],
        R.filter((_, j) => j !== i),
      ),
    );
    for (const c of reaches(match, side, chosen, laying)) wide(C, ...c, '#9fd0f2', 2.2, [10, 7]);
    for (const a of arcs(match, side, chosen, laying)) sector(C, a);
    // what the drone sees from its circle
    const see = SPECS[side].drone.sight,
      up = busy(match, side);
    if (up) wide(C, up.order.x, up.order.z, see, '#9fd0f2', 2, [10, 7]);
    // where shells come down: your own, and the enemy's once you were warned
    if (aiming) wide(C, ...aiming, danger(), '#ff5c1c', 2.2, [10, 7]);
    for (const s of match.strikes)
      if (s.side === side || s.told) wide(C, s.x, s.z, danger(), s.side === side ? '#ff8a3c' : '#ff3b2f', 3);
    if (spying) wide(C, ...spying, see, '#ffe3b0', 2.2, [10, 7]);
    const e = C.matrixWorld.elements,
      k = Math.min(1.15, Math.max(0.95, innerWidth / 1200));
    for (const s of match.sites) {
      const y = ground(s.x, s.z),
        q = screen(C, s.x, y + 8.5, s.z),
        m = screen(C, s.x, y + 1, s.z);
      // low down, only the near ones: the rest would crowd the skyline
      if (!q || q[0] < -30 || q[0] > innerWidth + 30 || q[1] < -30 || q[1] > innerHeight + 30) continue;
      if (Math.hypot(s.x - e[12], s.z - e[14]) > 200 + (e[13] - y) * 7) continue;
      const px =
        innerHeight / (2 * Math.tan((C.fov * Math.PI) / 360) * Math.hypot(s.x - e[12], y - e[13], s.z - e[14]));
      places.push({ s, x: q[0], y: q[1], mx: m ? m[0] : q[0], my: m ? m[1] : q[1], r: Math.max(16, 8.5 * px) });
      spotSign(g, s.kind, q[0], q[1], k, match.unveiled ? s.side : s.flag[side], 1);
      const t = s.taking;
      if (t && (t.side === side || s.side === side)) {
        g.beginPath();
        g.arc(q[0], q[1], 15 * k, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * t.t) / MONEY.capture);
        g.lineWidth = 3.5;
        g.strokeStyle = t.side === side ? '#ffe3b0' : '#ff8d78';
        g.stroke();
      }
    }
    for (const id of chosen) {
      const h = match.byId.get(id);
      if (h?.rally && alive(h)) {
        path(C, [[h.x, h.z], h.rally]);
        g.lineWidth = 2;
        g.setLineDash([8, 6]);
        g.strokeStyle = '#ffe3b0c0';
        g.stroke();
        g.setLineDash([]);
        const q = screen(C, h.rally[0], ground(...h.rally) + 0.3, h.rally[1]);
        if (q) {
          g.beginPath();
          g.ellipse(q[0], q[1], 9, 5, 0, 0, 7);
          g.stroke();
        }
      }
    }
    // a line being drawn: the ground under each piece of it
    for (const p of laying?.line ? laying.pieces : []) {
      const w = TYPES[laying.type].house[0] / 2,
        l = p.len / 2;
      path(
        C,
        [
          [-w, -l],
          [w, -l],
          [w, l],
          [-w, l],
        ].map(q => onMap(p, ...q)),
        true,
      );
      g.fillStyle = p.why ? '#ff8d7855' : '#ffe3b040';
      g.fill();
      g.lineWidth = 1.5;
      g.strokeStyle = p.why ? '#ff8d78' : '#ffe3b0';
      g.stroke();
    }
    if (laying && !laying.line) {
      const [l, w] = TYPES[laying.type].house,
        bad = laying.why,
        c = bad ? '#ff8d78' : '#ffe3b0',
        box = (a, b, v) =>
          [
            [a, -v],
            [b, -v],
            [b, v],
            [a, v],
          ].map(p => onMap(laying, ...p));
      path(C, box(l / 2, l / 2 + (TYPES[laying.type].front || CLEAR), w / 2), true);
      g.fillStyle = bad ? '#ff8d7822' : '#ffe3b01c';
      g.fill();
      g.setLineDash([6, 5]);
      g.lineWidth = 1.5;
      g.strokeStyle = c;
      g.stroke();
      g.setLineDash([]);
      const back = TYPES[laying.type].back;
      if (back) {
        g.setLineDash([6, 5]);
        path(C, box(-l / 2 - back, -l / 2, w / 2), true);
        g.stroke();
        g.setLineDash([]);
      }
      path(C, box(-l / 2, l / 2, w / 2), true);
      g.fillStyle = bad ? '#ff8d7844' : '#ffe3b030';
      g.fill();
      g.lineWidth = 2.5;
      g.stroke();
      path(
        C,
        [
          [l / 2 + 2, -3],
          [l / 2 + 6, 0],
          [l / 2 + 2, 3],
        ].map(p => onMap(laying, ...p)),
      );
      g.stroke();
    }
  }
  function bar(x, y, w, hp, parts, left, foe) {
    g.fillStyle = '#14110dd0';
    g.fillRect(x - 1, y - 1, w + 2, 6);
    g.fillStyle = foe ? '#e0705f' : hp > 0.5 ? '#a9c96a' : '#e0a04c';
    if (parts) {
      const p = w / parts;
      for (let i = 0; i < left; i++) g.fillRect(x + i * p, y, p - 1.5, 4);
    } else g.fillRect(x, y, w * hp, 4);
  }
  const at = (x, y, mine) => {
    let best = null,
      d = 1e9;
    for (const s of spots) {
      if (mine !== undefined && mine !== s.u.side) continue;
      const e = Math.min(Math.hypot(s.mx - x, s.my - y) / s.r, s.a > 0.4 ? Math.hypot(s.x - x, s.y - 10 - y) / 22 : 9);
      if (e < 1 && e < d) {
        d = e;
        best = s.u;
      }
    }
    return best;
  };
  const site = (x, y) => {
    let best = null,
      d = 1;
    for (const p of places) {
      const e = Math.min(Math.hypot(p.mx - x, p.my - y) / p.r, Math.hypot(p.x - x, p.y - y) / 20);
      if (e < d) {
        d = e;
        best = p.s;
      }
    }
    return best;
  };
  const inside = (b, side) => {
    const only = l => {
        const land = l.filter(u => !spec(u).spy);
        return land.length ? land : l;
      },
      x0 = Math.min(b.x0, b.x1),
      x1 = Math.max(b.x0, b.x1),
      y0 = Math.min(b.y0, b.y1),
      y1 = Math.max(b.y0, b.y1);
    return only(
      spots
        .filter(
          s =>
            s.u.side === side &&
            spec(s.u).move &&
            ((s.mx >= x0 && s.mx <= x1 && s.my >= y0 && s.my <= y1) ||
              (s.a > 0.4 && s.x >= x0 && s.x <= x1 && s.y - 10 >= y0 && s.y - 10 <= y1)),
        )
        .map(s => s.u),
    );
  };

  // the small map. Drawn once from the map's own shape
  const M = 256,
    on = v => (v / SIZE + 0.5) * M;
  function paint() {
    back = document.createElement('canvas');
    back.width = back.height = M;
    const b = back.getContext('2d'),
      im = b.createImageData(M, M),
      H = new Float32Array(M * M);
    for (let j = 0; j < M; j++)
      for (let i = 0; i < M; i++)
        H[j * M + i] = ground(((i + 0.5) / M) * SIZE - SIZE / 2, ((j + 0.5) / M) * SIZE - SIZE / 2);
    for (let j = 0; j < M; j++)
      for (let i = 0; i < M; i++) {
        const k = j * M + i,
          x = ((i + 0.5) / M) * SIZE - SIZE / 2,
          z = ((j + 0.5) / M) * SIZE - SIZE / 2,
          t = Math.abs(ahead(x, z) - riverAt(along(x, z))),
          lit = 1.25 + Math.max(-0.45, Math.min(0.45, (H[k] - H[Math.max(0, j - 1) * M + Math.max(0, i - 1)]) * 0.05)),
          c = t < RIVER.floor ? (pool(x, z) > 0.3 ? [72, 98, 104] : [156, 132, 96]) : [112, 97, 68],
          high = Math.min(1, Math.max(0, H[k] - 9) / 22);
        for (let q = 0; q < 3; q++) im.data[k * 4 + q] = (c[q] + ([150, 104, 76][q] - c[q]) * high * 0.7) * lit;
        im.data[k * 4 + 3] = 255;
      }
    b.putImageData(im, 0, 0);
    b.lineCap = 'round';
    b.lineJoin = 'round';
    for (const r of ROADS) {
      b.beginPath();
      r.points.forEach(([x, z], i) => b[i ? 'lineTo' : 'moveTo'](on(x), on(z)));
      b.lineWidth = r.w > 5 ? 2.4 : 1.5;
      b.strokeStyle = '#cdb68a';
      b.stroke();
    }
    b.fillStyle = '#e6d9bf';
    for (const p of PLOTS) b.fillRect(on(p.x) - 1.2, on(p.z) - 1.2, 2.4, 2.4);
  }
  // turned so the player's own base is always bottom left
  const turned = (m, side) => {
      if (side) {
        m.translate(M, M);
        m.rotate(Math.PI);
      }
    },
    fog = document.createElement('canvas');
  fog.width = fog.height = M;
  const fg = fog.getContext('2d');
  let next = 0;
  function small(C, dt, { match, side, chosen, corners, laying, mark }) {
    for (const p of pings) p.t += dt;
    while (pings.length && pings[0].t > 3) pings.shift();
    if ((next -= dt) > 0) return;
    next = 0.1;
    if (!back) paint();
    const r = 2;
    if (mini.width !== M * r) {
      mini.width = mini.height = M * r;
    }
    mg.setTransform(r, 0, 0, r, 0, 0);
    mg.fillStyle = '#17130e';
    mg.fillRect(0, 0, M, M);
    mg.save();
    turned(mg, side);
    mg.drawImage(back, 0, 0);
    // ground nobody on your side can see is darker
    fg.globalCompositeOperation = 'source-over';
    fg.clearRect(0, 0, M, M);
    fg.fillStyle = match.unveiled ? '#0000' : '#120e0a8c';
    fg.fillRect(0, 0, M, M);
    fg.globalCompositeOperation = 'destination-out';
    for (const u of match.units)
      if (u.side === side && alive(u) && !u.in) {
        const eyes = (spec(u).garrison && crew(match, u)) || u; // a manned building sees as its soldiers do
        fg.beginPath();
        fg.arc(on(u.x), on(u.z), ((spec(eyes).sight * (eyes.reach || 1)) / SIZE) * M, 0, 7);
        fg.fill();
      }
    mg.drawImage(fog, 0, 0);
    {
      const circle = (x, z, r, c, dash) => {
          mg.beginPath();
          mg.arc(on(x), on(z), (r / SIZE) * M, 0, 7);
          mg.lineWidth = 1.6;
          mg.strokeStyle = c;
          mg.setLineDash(dash);
          mg.stroke();
          mg.setLineDash([]);
        },
        up = busy(match, side);
      for (const c of ranges(match, side, laying)) circle(...c, '#ffe3b0', []);
      for (const c of reaches(match, side, chosen, laying)) circle(...c, '#9fd0f2', [4, 3]);
      for (const s of match.strikes)
        if (s.side === side || s.told) circle(s.x, s.z, danger(), s.side === side ? '#ff8a3c' : '#ff3b2f', []);
      if (up) circle(up.order.x, up.order.z, SPECS[side].drone.sight, '#9fd0f2', [4, 3]);
      for (const a of arcs(match, side, chosen, laying)) {
        mg.beginPath();
        if (a.half < Math.PI) mg.moveTo(on(a.x), on(a.z));
        mg.arc(on(a.x), on(a.z), (a.r / SIZE) * M, -a.turn - a.half, -a.turn + a.half);
        mg.closePath();
        mg.fillStyle = '#ff5c1c50';
        mg.fill();
        mg.lineWidth = 1.6;
        mg.strokeStyle = '#ff8a3c';
        mg.stroke();
      }
    }
    if (corners.length === 4) {
      mg.beginPath();
      corners.forEach((c, i) => mg[i ? 'lineTo' : 'moveTo'](on(c[0]), on(c[1])));
      mg.closePath();
      mg.lineWidth = 2;
      mg.strokeStyle = '#fff';
      mg.stroke();
    }
    for (const s of match.sites) {
      mg.save();
      mg.translate(on(s.x), on(s.z));
      if (side) mg.rotate(Math.PI);
      spotSign(mg, s.kind, 0, 0, 0.52, match.unveiled ? s.side : s.flag[side], 1);
      mg.restore();
    }
    for (const p of match.walls) {
      if (p.gone || !visible(match, p, side)) continue;
      const [x, z, X, Z] = p.ends;
      mg.strokeStyle = p.side !== side ? '#f0604e' : '#6fb7ee';
      mg.lineWidth = 2.5;
      mg.beginPath();
      mg.moveTo(on(x), on(z));
      mg.lineTo(on(X), on(Z));
      mg.stroke();
    }
    for (const u of match.units) {
      if (!alive(u) || u.in || u.field || !mapped(match, u, side)) continue;
      const x = on(u.x),
        z = on(u.z),
        s = u.type === 'centre' ? 6 : spec(u).house ? 3.8 : 3.2;
      mg.fillStyle = u.side !== side ? '#f0604e' : chosen.has(u.id) ? '#ffe9bd' : '#6fb7ee';
      mg.strokeStyle = '#14110d';
      mg.lineWidth = 1.3;
      mg.beginPath();
      if (spec(u).house) {
        mg.save();
        mg.translate(x, z);
        mg.rotate(Math.PI / 4);
        mg.rect(-s, -s, s * 2, s * 2);
        mg.restore();
      } else mg.arc(x, z, s, 0, 7);
      mg.fill();
      mg.stroke();
    }
    if (mark) {
      mg.beginPath();
      mg.arc(on(mark[0]), on(mark[1]), 6 + Math.sin(performance.now() / 260) * 2, 0, 7);
      mg.lineWidth = 2.5;
      mg.strokeStyle = '#ffe3b0';
      mg.stroke();
    }
    for (const p of pings) {
      mg.beginPath();
      mg.arc(on(p.x), on(p.z), 4 + (p.t % 1) * 20, 0, 7);
      mg.lineWidth = 2.5;
      mg.globalAlpha = 1 - (p.t % 1);
      mg.strokeStyle = '#ff7d6a';
      mg.stroke();
      mg.globalAlpha = 1;
    }
    mg.restore();
  }
  // a tap on the small map, as a place in the world
  const place = (e, side) => {
    const b = mini.getBoundingClientRect(),
      k = side ? -1 : 1,
      f = (v, a, l) => Math.max(-960, Math.min(960, ((v - a) / l - 0.5) * SIZE * k));
    return [f(e.clientX, b.left, b.width), f(e.clientY, b.top, b.height)];
  };
  return {
    draw,
    small,
    at,
    site,
    inside,
    place,
    screen,
    pay: (x, z, text, wait = 0) => pays.push({ x, z, text, t: -wait }),
    call: (x, z, hot) => calls.push({ x, z, hot, t: 0 }),
    ping: (x, z) => pings.push({ x, z, t: 0 }),
    clear: () => {
      pings.length = calls.length = pays.length = 0;
    },
  };
}
