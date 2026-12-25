// Tests flame, hot air, vapour and flares without drawing: when each one shows, that nothing changes the match, and that
// the copies of an aircraft seen from far away are the right way round. npm run check runs it. Alone: node tools/heat.mjs
import * as THREE from 'three';
import { makeHeat, burner } from '../core/game/heat.js';
import { makeEffects } from '../core/game/effects.js';
import { pieces } from '../core/game/army.js';
import { SPECS } from '../core/game/rules.js';
import { UNITS } from '../assets/index.js';
import { pathToFileURL } from 'node:url';

export async function test() {
  const er = [],
    ok = (c, m) => c || er.push(m),
    camera = new THREE.PerspectiveCamera(40, 1.6, 1, 4000);
  camera.position.set(0, 60, 120);
  camera.lookAt(0, 30, 0);
  camera.updateMatrixWorld();
  const eye = camera.position.clone();
  // one aircraft, and what it leaves behind in `seconds`. at(t): what changes on the way
  const fly = (type, side, set, { seconds = 1, flying = [], bank = 0, low = false } = {}) => {
    const puffs = [],
      group = new THREE.Group(),
      bend = low ? null : new THREE.Scene(),
      heat = makeHeat({ group, soft: low ? null : new THREE.Scene(), bend, low, ground: () => 0, puff: (...p) => puffs.push(p), R: (a = 1, b) => (b === undefined ? a / 2 : (a + b) / 2) }),
      u = { id: 7, type, side, health: 100, x: 0, z: 0, alt: 34, speed: SPECS[side][type].speed, turn: 0, target: 0, ...set },
      m = { units: [u], flying, byId: new Map([[7, u]]) },
      l = { shown: true, d: 120, bank, m: new THREE.Matrix4() },
      top = { flames: 0, lines: 0, flares: 0, air: 0 };
    const before = JSON.stringify(u);
    for (let t = 0; t < seconds; t += 1 / 30) {
      l.m.makeRotationX(-bank).setPosition((t - seconds) * 120, 34, 0);
      heat.update(m, { look: () => l }, 1 / 30, camera, 800, eye);
      const c = heat.count();
      for (const k in c) top[k] = Math.max(top[k], c[k]);
      if (bend?.visible) top.air++;
    }
    ok(JSON.stringify(u) === before, `the heat of ${SPECS[side][type].ids[side]} changes the unit`);
    for (const g of [group, ...(bend ? [bend] : [])])
      g.traverse(o => {
        for (const a of Object.values(o.geometry?.attributes || {}))
          for (const v of a.array) if (!Number.isFinite(v)) return ok(false, `${type}: a point is not a number`);
      });
    ok(puffs.flat().every(p => typeof p === 'object' || Number.isFinite(p)), `${type}: smoke in no place`);
    return { ...top, puffs: puffs.length, heat };
  };
  for (const side of [0, 1]) {
    const name = SPECS[side].jet.ids[side];
    for (const low of [false, true]) {
      const roll = fly('jet', side, { phase: 'roll' }, { low });
      ok(roll.flames === 2, `${name} takes off with ${roll.flames} flames, not 2`);
      ok(low ? !roll.air : roll.air > 0, `hot air behind ${name}: ${roll.air}`);
    }
    const parked = fly('jet', side, { phase: 'rearm', speed: 0 });
    ok(!parked.flames && !parked.air, `${name} is hot while it stands in its hangar`);
    const easy = fly('jet', side, { phase: 'air' });
    ok(!easy.flames && !easy.lines, `${name} burns or leaves lines in quiet flight`);
    ok(fly('jet', side, { phase: 'air' }, { bank: 1 }).lines === 2, `${name} leaves no vapour in a tight turn`);
    const giant = fly('giant', side, { phase: 'climb' });
    ok(!giant.flames && giant.air > 0, `${SPECS[side].giant.ids[side]} has a flame or no hot air`);
    ok(giant.puffs > 20 === (side === 1), `smoke of ${SPECS[side].giant.ids[side]} at take-off: ${giant.puffs}`);
    ok(fly('heli', side, { alt: 34 }).air > 0, `no hot air at ${SPECS[side].heli.ids[side]}`);
    ok(!fly('heli', side, { alt: 0, in: 3 }).air, `hot air at ${SPECS[side].heli.ids[side]} inside`);
    // flares: once for each missile, and only when it is close
    const f = { id: 3, to: 7, x: 90, z: 0, w: { kind: 'missile', velocity: 320 } };
    const near = fly('heli', side, { alt: 34 }, { flying: [f], seconds: 1.2 });
    ok(near.flares > 3 && near.flares <= 6, `${near.flares} flares for one missile`);
    ok(!fly('heli', side, { alt: 34 }, { flying: [{ ...f, x: 900 }] }).flares, 'flares for a missile far away');
    ok(!fly('heli', side, { alt: 34 }, { flying: [{ ...f, w: { kind: 'shell' } }] }).flares, 'flares against a shell');
    near.heat.clear();
    ok(!near.heat.count().flares, 'flares stay when a new battle starts');
  }
  {
    const foe = { id: 9, type: 'jet', side: 1, health: 100 },
      u = { id: 7, type: 'jet', side: 0, health: 100, phase: 'air', target: 9 },
      m = { byId: new Map([[9, foe]]) };
    ok(burner(m, u) > 0.5, 'no afterburner in a dogfight');
    ok(!burner(m, { ...u, health: 0 }), 'a lost jet still burns');
  }
  // the whole of the effects, on both kinds of picture
  for (const low of [false, true]) {
    const scene = new THREE.Scene(),
      fx = makeEffects({ scene, low, ground: () => 0, overlay: () => (low ? null : Object.assign(new THREE.Scene(), { userData: { bend: new THREE.Scene() } })) });
    fx.update(0.03, camera, 800, null, null);
    ok(fx.heat.count().flames === 0, 'something burns before a battle starts');
  }
  // every triangle of the copies looks the way its paint does. Mirrored parts used to be inside out, and looked black
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (const [id, type] of [['f-22-raptor', 'jet'], ['su-57', 'jet'], ['ac-130', 'giant'], ['tu-95', 'giant'], ['mq-9-reaper', 'drone'], ['orion', 'drone']]) {
    const u = (await UNITS[id]()).build();
    pieces(u, type).forEach((p, i) => {
      let good = 0, all = 0;
      for (const { list } of p.parts)
        for (let k = 0; k < list.position.length; k += 9) {
          a.fromArray(list.position, k); b.fromArray(list.position, k + 3).sub(a); c.fromArray(list.position, k + 6).sub(a);
          b.cross(c);
          const s = b.length();
          all += s;
          if (b.dot(n.fromArray(list.normal, k)) > 0) good += s;
        }
      ok(good / all > 0.9, `${id}, part ${i} is inside out from far away`);
    });
  }
  return er;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { fakeCanvas } = await import('./fingerprint.mjs');
  fakeCanvas();
  const er = await test();
  er.forEach(e => console.log('- ' + e));
  console.log(er.length ? 'FAIL' : 'ok');
  process.exit(er.length ? 1 : 0);
}
