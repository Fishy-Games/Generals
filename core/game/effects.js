// Muzzle flashes, tracers, missiles, dust, explosions and smoke. Only for show: nothing here changes the match.
import * as THREE from 'three';
import { seeded } from '../map/river/land.js';
import { makeHeat } from './heat.js';
import { makeDebris } from './debris.js';
import { spec } from './rules.js';
import { NIGHT } from '../map/river/dark.js';
const V = THREE.Vector3,
  WIND = [0.9, 0.42];
export function makeEffects({ scene, low, ground, overlay }) {
  const R0 = seeded('effects'),
    R = (a = 1, b) => (b === undefined ? R0() * a : a + (b - a) * R0()),
    G = new THREE.Group();
  G.name = 'effects';
  scene.add(G);
  // soft round puffs, the furthest drawn first. Fire and smoke share one list, so flames show between the smoke. hot: 0 is smoke, 1 is fire
  const soft = overlay?.(),
    most = low ? 420 : 1200,
    g = new THREE.BufferGeometry(),
    at = new Float32Array(most * 3),
    col = new Float32Array(most * 4),
    big = new Float32Array(most * 3);
  let live = [];
  for (const [n, a, s] of [
    ['position', at, 3],
    ['aCol', col, 4],
    ['aBig', big, 3],
  ])
    g.setAttribute(n, new THREE.BufferAttribute(a, s).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: !soft,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      uH: { value: 800 },
      uNight: NIGHT,
      tDeep: { value: null },
      uPx: { value: new THREE.Vector2() },
      uNear: { value: new THREE.Vector2() },
    },
    vertexShader:
      'attribute vec4 aCol;attribute vec3 aBig;uniform float uH;varying vec4 c;varying vec2 s;varying vec2 d;void main(){c=aCol;s=aBig.yz;vec4 p=viewMatrix*vec4(position,1.);d=vec2(-p.z,aBig.x*.3);gl_Position=projectionMatrix*p;gl_PointSize=min(900.,aBig.x*uH*projectionMatrix[1][1]*.5/max(.1,-p.z));c.a*=smoothstep(0.,4.,-p.z);}',
    fragmentShader: `uniform float uNight;${soft ? 'uniform sampler2D tDeep;uniform vec2 uPx,uNear;' : ''}varying vec4 c;varying vec2 s;varying vec2 d;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
      void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;float k=n(q*2.2+s.x)*.5+n(q*4.9+s.x*1.7)*.32+n(q*10.+s.x*2.3)*.18,a=(1.-smoothstep(.15,.95,r+(k-.5)*1.1))*c.a;
        ${soft ? 'float z=texture2D(tDeep,gl_FragCoord.xy*uPx).r,w=uNear.x*uNear.y/(uNear.y-z*(uNear.y-uNear.x));a*=smoothstep(-.35,.65,(w-d.x)/d.y);' : ''}
        // smoke is lit from above. Fire is white hot in the middle, red at the edge, and hides less than smoke does
        float up=.78+.34*-q.y;float heat=clamp((1.-r)*1.25+(k-.5)*1.7,0.,1.);vec3 fire=mix(vec3(.5,.06,.01),mix(vec3(2.,.52,.07),vec3(3.6,2.3,1.1),smoothstep(.55,1.,heat)),smoothstep(.1,.6,heat));
        gl_FragColor=vec4(mix(c.rgb*up*(.7+k*.6)*(1.-.86*uNight),fire*c.r,s.y)*a,a*mix(1.,.55,s.y));}`,
  });
  const cloud = new THREE.Points(g, mat);
  cloud.frustumCulled = false;
  cloud.renderOrder = 6;
  (soft || G).add(cloud);
  const add = p => {
      if (live.length >= most) live.shift();
      live.push({ t: 0, vx: 0, vy: 0, vz: 0, drag: 1.5, grow: 1, hot: 0, seed: R(90), ...p });
    },
    smoke = { add },
    fire = { add: p => add({ hot: 1, ...p, r: p.life < 0.2 ? 1.5 : 1, g: 0, b: 0 }) };
  function drift(dt, eye) {
    for (const p of live) p.t += dt;
    live = live.filter(p => p.t < p.life);
    for (const p of live) p.far = (p.x - eye.x) ** 2 + (p.y - eye.y) ** 2 + (p.z - eye.z) ** 2;
    live.sort((a, b) => b.far - a.far);
    live.forEach((p, i) => {
      const k = p.t / p.life,
        d = Math.exp(-p.drag * dt);
      p.vx = p.vx * d + (p.wind || 0) * WIND[0] * dt;
      p.vz = p.vz * d + (p.wind || 0) * WIND[1] * dt;
      p.vy = p.vy * d + (p.rise || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      at[i * 3] = p.x;
      at[i * 3 + 1] = p.y;
      at[i * 3 + 2] = p.z;
      const f = p.hot ? (1 - k) ** 1.2 : Math.min(1, k * 8) * (1 - k);
      col[i * 4] = p.r;
      col[i * 4 + 1] = p.g;
      col[i * 4 + 2] = p.b;
      col[i * 4 + 3] = p.a * f;
      big[i * 3] = p.size * (1 + (p.grow - 1) * Math.sqrt(k));
      big[i * 3 + 1] = p.seed;
      big[i * 3 + 2] = p.hot;
    });
    g.setDrawRange(0, live.length);
    for (const n of ['position', 'aCol', 'aBig']) g.attributes[n].needsUpdate = true;
    cloud.visible = live.length > 0;
  }
  // tracers and missiles: thin bright bars
  const N = 160,
    bars = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: '#fff', fog: false }),
      N,
    ),
    M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    X = new V(1, 0, 0),
    D = new V(),
    S = new V(),
    C = new THREE.Color();
  bars.frustumCulled = false;
  bars.count = 0;
  bars.setColorAt(0, C);
  G.add(bars);
  let shots = [],
    burning = [],
    waiting = [];
  const puff = (x, y, z, o) =>
      smoke.add({ x, y, z, r: 0.42, g: 0.37, b: 0.31, a: 0.5, size: 2, grow: 3, life: 2, ...o }),
    flash = (x, y, z, size, o) => fire.add({ x, y, z, r: 4, g: 2.2, b: 0.8, a: 1, size, life: 0.09, ...o });
  const heat = makeHeat({ group: G, soft, bend: soft?.userData.bend, low, ground, puff, R });
  const debris = makeDebris({ group: G, low, ground, R });
  const dust = (x, z, n, big) => {
    const y = ground(x, z);
    for (let i = 0; i < n; i++)
      puff(x + R(-1, 1), y + 0.4, z + R(-1, 1), {
        vx: R(-2.5, 2.5) * big,
        vy: R(1, 4) * big,
        vz: R(-2.5, 2.5) * big,
        r: 0.55,
        g: 0.46,
        b: 0.34,
        a: 0.45,
        size: R(0.9, 1.8) * big,
        grow: 3,
        life: R(1.2, 2.4),
        wind: 1.4,
      });
  };
  const A = new V(),
    B = new V(),
    B0 = new V(),
    C2 = new V(),
    seat = new V(); // where the camera is
  // e: a shot from the match. from: the muzzle. live: the missile itself, which is followed as it steers
  let dark = false; // a night battle: tracers in the colour of their side, and brighter flashes
  function shot(e, from, live, side) {
    const n = e.shot === 'burst' ? 4 : e.shot === 'bullet' ? 3 : 1,
      to = B.set(...e.end),
      wide = n > 1 ? 1 : 0.2;
    D.subVectors(to, from).normalize();
    if (e.shot === 'shell') {
      flash(from.x, from.y, from.z, 5.5, { life: 0.13 });
      flash(from.x + D.x * 2, from.y, from.z + D.z * 2, 3.4, { life: 0.1 });
      for (let i = 0; i < (low ? 5 : 10); i++)
        puff(from.x + D.x * i * 0.35, from.y, from.z + D.z * i * 0.35, {
          vx: D.x * R(3, 10),
          vy: R(0.4),
          vz: D.z * R(3, 10),
          r: 0.62,
          g: 0.58,
          b: 0.52,
          a: 0.4,
          size: R(1, 1.8),
          life: R(1, 2.2),
          wind: 1.5,
        });
      dust(from.x + D.x * 2, from.z + D.z * 2, low ? 2 : 5, 1.1);
    }
    if (e.shot === 'missile' || e.shot === 'rocket') {
      flash(from.x, from.y, from.z, e.shot === 'rocket' ? 1.3 : 3, { life: 0.16 });
      for (let i = 0; i < 6; i++)
        puff(from.x - D.x * i * 0.4, from.y, from.z - D.z * i * 0.4, {
          vx: -D.x * R(2, 6),
          vz: -D.z * R(2, 6),
          r: 0.7,
          g: 0.68,
          b: 0.64,
          a: 0.45,
          size: 1.2,
          life: R(1, 2),
          wind: 1.2,
        });
    }
    // the blast out of the back of a shoulder launcher, and the dust it blows up
    if (e.shot === 'rocket') {
      flash(from.x - D.x * 1.6, from.y, from.z - D.z * 1.6, 1.8, { life: 0.12 });
      dust(from.x - D.x * 2.5, from.z - D.z * 2.5, low ? 3 : 6, 0.8);
    }
    for (let i = 0; i < n; i++)
      shots.push({
        side,
        kind: e.shot,
        t: -i * (e.shot === 'burst' ? 0.11 : 0.14) - (e.shot === 'bullet' ? R(0.1) : 0),
        time: Math.max(0.05, e.time),
        from: from.clone(),
        to: to.clone().add(A.set(R(-wide, wide), R(-0.3, 0.4) * wide, R(-wide, wide))),
        id: e.id,
        g: e.g,
        live: e.shot === 'missile' && live,
        at: from.clone(),
        hit: true,
        lit: false,
      });
  }
  // it came down, maybe earlier than it would have: on a hill, a house or something else in the way
  function landed(e) {
    for (const s of shots) {
      if (s.id !== e.id) continue;
      s.hit = !!e.hit;
      s.to.set(e.x + R(-0.6, 0.6), e.y, e.z + R(-0.6, 0.6));
      if (s.live) s.done = true;
      if (s.live) strike(s);
      else if (s.t >= 0) s.time = Math.min(s.time, Math.max(s.t, 0.02));
    }
  }
  function strike(s) {
    const p = s.to;
    if (s.kind === 'bomb') explode(p, 1.1);
    else if (['shell', 'missile', 'rocket'].includes(s.kind)) {
      flash(p.x, p.y, p.z, s.hit ? 6 : 4, { life: 0.18 });
      for (let i = 0; i < (low ? 4 : 9); i++)
        fire.add({
          x: p.x,
          y: p.y,
          z: p.z,
          vx: R(-7, 7),
          vy: R(1, 8),
          vz: R(-7, 7),
          r: 3,
          g: 1.3,
          b: 0.35,
          a: 1,
          size: R(0.3, 1),
          life: R(0.25, 0.6),
          drag: 2,
        });
      for (let i = 0; i < (low ? 4 : 8); i++)
        puff(p.x + R(-1, 1), p.y, p.z + R(-1, 1), {
          vx: R(-3, 3),
          vy: R(1, 4),
          vz: R(-3, 3),
          r: 0.2,
          g: 0.18,
          b: 0.16,
          a: 0.34,
          size: R(0.8, 1.7),
          life: R(0.8, 1.7),
          wind: 2.2,
        });
      // earth thrown up. Drawn bigger from far away, so a miss can be seen from the command view
      if (!s.hit) {
        const far = Math.max(1, Math.min(3.5, p.distanceTo(seat) / 160));
        dust(p.x, p.z, 5, 1.4);
        for (let i = 0; i < (low ? 6 : 12); i++)
          puff(p.x + R(-0.8, 0.8), p.y + 0.5, p.z + R(-0.8, 0.8), {
            vx: R(-2, 2),
            vy: R(6, 19) * Math.sqrt(far),
            vz: R(-2, 2),
            r: 0.3,
            g: 0.23,
            b: 0.15,
            a: 0.9,
            size: R(1.8, 3.2) * far,
            grow: 3.2,
            life: R(1.8, 3.6),
            wind: 1.4,
          });
      }
    } else if (s.kind === 'grenade') {
      // a small sharp crack: a flash, a few splinters, and earth thrown up to about head height
      flash(p.x, p.y + 0.3, p.z, 3.2, { life: 0.1 });
      for (let i = 0; i < (low ? 3 : 7); i++)
        fire.add({
          x: p.x,
          y: p.y + 0.2,
          z: p.z,
          vx: R(-9, 9),
          vy: R(2, 9),
          vz: R(-9, 9),
          r: 3,
          g: 1.5,
          b: 0.5,
          a: 1,
          size: R(0.15, 0.4),
          life: R(0.15, 0.35),
          drag: 3,
        });
      dust(p.x, p.z, low ? 3 : 6, 0.9);
    } else if (s.kind === 'burst') {
      flash(p.x, p.y, p.z, 1.3, { life: 0.07 });
      dust(p.x, p.z, s.hit ? 1 : 2, s.hit ? 0.7 : 1);
    } else if (!s.hit) dust(p.x, p.z, 1, 0.7);
    else if (R() < 0.5) dust(p.x, p.z, 1, 0.35);
  }
  function explode(p, big = 1) {
    flash(p.x, p.y + 1, p.z, 15 * big, { life: 0.22, r: 5, g: 3, b: 1.3 });
    for (let i = 0; i < (low ? 10 : 24); i++)
      fire.add({
        x: p.x + R(-1.5, 1.5),
        y: p.y + R(2),
        z: p.z + R(-1.5, 1.5),
        vx: R(-9, 9) * big,
        vy: R(2, 13) * big,
        vz: R(-9, 9) * big,
        a: 0.95,
        size: R(1.6, 4) * big,
        life: R(0.45, 1.2),
        drag: 2.6,
        grow: 1.7,
      });
    for (let i = 0; i < (low ? 8 : 18); i++)
      puff(p.x + R(-2, 2), p.y + R(2), p.z + R(-2, 2), {
        vx: R(-5, 5) * big,
        vy: R(2, 8) * big,
        vz: R(-5, 5) * big,
        r: 0.075,
        g: 0.066,
        b: 0.06,
        a: 0.8,
        size: R(2.5, 5) * big,
        life: R(2, 4.5),
        wind: 1.8,
      });
    dust(p.x, p.z, low ? 5 : 12, 1.8 * big);
  }
  // a unit takes on another look: smoke and flying pieces cover the change. l: where the army drew it
  function turned(u, look, l) {
    const T = spec(u),
      some = low ? 0.45 : 1,
      paint = u.side ? '#4c5238' : '#a08a62',
      [long, wide] = T.house || [6, 3],
      // a spot on the unit's own plan
      spot = (a, b) => [
        l.X + a * Math.cos(u.turn) + b * Math.sin(u.turn),
        l.Z - a * Math.sin(u.turn) + b * Math.cos(u.turn),
      ];
    if (look === 'Damaged') {
      // on a building half of it comes out of the roof and half along the walls, or the walls would hide it
      const high = T.house ? 9.5 : 1.6;
      for (let i = 0; i < (T.house ? 60 : 26) * some; i++) {
        const wall = T.house && i % 2,
          [x, z] = wall
            ? spot(R(-0.4, 0.3) * long, (i % 4 > 1 ? 0.42 : -0.42) * wide)
            : spot(R(-0.3, 0.2) * long, R(-0.25, 0.25) * wide);
        puff(x, l.y + (wall ? R(3, 7) : R(0.9, 1.1) * high), z, {
          vx: R(-1.5, 1.5),
          vy: R(0.6, 2.6),
          vz: R(-1.5, 1.5),
          r: 0.08,
          g: 0.075,
          b: 0.07,
          a: 0.85,
          size: T.house ? R(2.6, 4.6) : R(1.3, 2.4),
          grow: 2.6,
          life: R(1.6, 3.4),
          wind: 1.2,
        });
        if (i < 4) flash(x, l.y + high, z, T.house ? 4 : 2, { life: 0.12 });
      }
      debris.toss(
        l.X,
        l.y + high,
        l.Z,
        Math.ceil((T.house ? 12 : 7) * some),
        T.house ? 8 : 6,
        T.house ? 1.1 : 0.7,
        paint,
      );
    } else if (look === 'Destroyed' && !T.house) debris.toss(l.X, l.y + 1.6, l.Z, Math.ceil(9 * some), 11, 0.9, paint);
    else if (look === 'Destroyed') {
      debris.toss(l.X, l.y + 7, l.Z, Math.ceil(24 * some), 11, 1.7, paint);
      // the dust of the fall: from the walls first, then rolling out over the ground
      for (const [wait, n, out] of [
        [0, 16, 2],
        [0.7, 24, 5],
        [1.5, 30, 7],
      ])
        waiting.push({
          t: wait,
          go() {
            for (let i = 0; i < n * some; i++) {
              const side = i % 4,
                a = side < 2 ? R(-0.5, 0.5) * long : (side - 2.5) * long,
                b = side < 2 ? (side - 0.5) * wide : R(-0.5, 0.5) * wide,
                [x, z] = spot(a * 0.9, b * 0.9),
                far = Math.hypot(x - l.X, z - l.Z) || 1;
              puff(x, ground(x, z) + R(0.5, 3), z, {
                vx: ((x - l.X) / far) * R(0.4, 1) * out,
                vy: R(0.5, 2.2),
                vz: ((z - l.Z) / far) * R(0.4, 1) * out,
                r: 0.47,
                g: 0.41,
                b: 0.33,
                a: 0.62,
                size: R(3, 5.5),
                grow: 2.4,
                life: R(2.2, 4.6),
                drag: 0.9,
                wind: 1,
              });
            }
          },
        });
    }
  }
  // welding: a blue-white light that flickers, sparks that fall and a little smoke. nx, nz: away from the metal. Called
  // for every frame it goes on
  let arc = 0;
  function weld(x, y, z, nx, nz, dt) {
    if (B0.set(x, y, z).distanceTo(seat) > 320) return;
    arc += dt;
    // the further away, the bigger, or nobody would see it from the command view
    const far = Math.min(3, Math.max(1, B0.distanceTo(seat) / 38));
    const every = low ? 0.07 : 0.035;
    while (arc >= every) {
      arc -= every;
      const k = R(0.6, 1.3);
      smoke.add({
        x: x + nx * 0.05,
        y,
        z: z + nz * 0.05,
        r: 2.6 * k,
        g: 3.4 * k,
        b: 5 * k,
        a: 0.95,
        size: R(1.1, 2) * far,
        life: 0.07,
        grow: 1,
      });
      for (let i = 0; i < (low ? 5 : 7); i++)
        smoke.add({
          hot: 1,
          r: 3.4,
          g: 0,
          b: 0,
          x,
          y,
          z,
          vx: nx * R(0.3, 2.6) + R(-2.4, 2.4),
          vy: R(0.8, 5.2),
          vz: nz * R(0.3, 2.6) + R(-2.4, 2.4),
          rise: -9,
          drag: 0.4,
          a: 1,
          size: R(0.2, 0.38) * far,
          life: R(0.4, 1),
          grow: 0.5,
        });
      if (R() < 0.12)
        puff(x, y + 0.2, z, { vy: R(0.5, 1), r: 0.5, g: 0.5, b: 0.52, a: 0.22, size: 0.5, life: R(1, 2), wind: 0.6 });
    }
  }
  const burn = (at, time = 45, big = 1) => burning.push({ at, left: time, next: 0, big });
  // match and army: whose engines burn
  function update(dt, camera, h, match, army) {
    const eye = seat.setFromMatrixPosition(camera.matrixWorld);
    mat.uniforms.uH.value = soft ? h / 2 : h;
    let n = 0;
    for (const s of shots) {
      s.t += dt;
      if (s.t < 0) continue;
      if (!s.lit) {
        s.lit = true;
        if (s.kind === 'burst' || s.kind === 'bullet' || s.kind === 'grenade')
          flash(
            s.from.x,
            s.from.y,
            s.from.z,
            (dark ? 2 : 1) * (s.kind === 'burst' ? 1.7 : s.kind === 'bullet' ? 0.6 : 1),
            {
              life: 0.05,
            },
          );
      }
      const k = s.t / s.time;
      if (k >= 1 && !s.live) {
        strike(s);
        s.done = true;
        continue;
      }
      if (n >= N) continue;
      if (s.live) {
        // the match moves it ten times a second. In between it flies on
        const f = s.live;
        D.set(f.vx, f.vy, f.vz);
        s.at.addScaledVector(D, dt).lerp(C2.set(f.x, f.y, f.z), 1 - Math.exp(-dt * 12));
        A.copy(s.at);
        D.normalize();
      } else {
        // a straight line, and how far above it the shot is
        A.lerpVectors(s.from, s.to, k);
        A.y += (s.g * s.t * (s.time - s.t)) / 2;
        D.subVectors(s.to, s.from);
        D.y += s.g * (s.time / 2 - s.t) * s.time;
        D.normalize();
      }
      Q.setFromUnitVectors(X, D);
      const far = Math.max(1, A.distanceTo(eye) / 90);
      if (s.kind === 'missile' || s.kind === 'rocket') {
        if (s.kind === 'rocket') S.set(0.9, 0.1 * far, 0.1 * far);
        else S.set(1.7, 0.17 * far, 0.17 * far);
        C.setRGB(3.2, 2, 1);
        if ((s.puff = (s.puff || 0) - dt) <= 0) {
          s.puff = 0.035;
          puff(A.x, A.y, A.z, { r: 0.74, g: 0.72, b: 0.69, a: 0.42, size: 0.8, life: R(1, 1.9), grow: 3.4, wind: 1 });
          fire.add({ x: A.x - D.x, y: A.y - D.y, z: A.z - D.z, r: 4, g: 2, b: 0.7, a: 1, size: 1.2, life: 0.06 });
        }
      } else if (s.kind === 'grenade') {
        // slow enough to follow with the eye
        S.set(0.7, 0.09 * far, 0.09 * far);
        C.setRGB(1.1, 0.75, 0.35);
      } else if (s.kind === 'shell') {
        S.set(7, 0.13 * far, 0.13 * far);
        C.setRGB(4, 2.6, 1.2);
      } else {
        S.set(s.kind === 'burst' ? 5 : 3.2, 0.05 * far, 0.05 * far);
        C.setRGB(3.4, 2, 0.8);
      }
      // red for one side and green for the other. Missiles and rockets burn the same colour on both
      if (dark && s.kind !== 'missile' && s.kind !== 'rocket') C.setRGB(...TRACER[s.side ?? 0]);
      bars.setMatrixAt(n, M.compose(A, Q, S));
      bars.setColorAt(n++, C);
    }
    shots = shots.filter(s => !s.done);
    bars.count = n;
    bars.visible = n > 0;
    bars.instanceMatrix.needsUpdate = true;
    bars.instanceColor.needsUpdate = true;
    for (const b of burning) {
      b.left -= dt;
      b.next -= dt;
      if (b.next > 0) continue;
      b.next = low ? 0.34 : 0.17;
      const p = b.at(A);
      if (!p || p.distanceTo(eye) > 900) continue;
      const k = Math.min(1, b.left / 12);
      puff(p.x + R(-0.8, 0.8), p.y + 1, p.z + R(-0.8, 0.8), {
        vy: R(2, 3.5),
        rise: 0.5,
        r: 0.07,
        g: 0.065,
        b: 0.06,
        a: 0.6 * k + 0.1,
        size: R(1.6, 2.6) * b.big,
        grow: 4.6,
        life: R(4, 7),
        drag: 0.35,
        wind: 0.8,
      });
      if (b.left > 10 && R() < 0.8)
        fire.add({
          x: p.x + R(-1, 1),
          y: p.y + R(0.6, 1.4),
          z: p.z + R(-1, 1),
          vy: R(1, 2.4),
          r: 2.4,
          g: 0.9,
          b: 0.2,
          a: 0.8,
          size: R(0.8, 1.9) * b.big,
          life: R(0.3, 0.6),
        });
    }
    burning = burning.filter(b => b.left > 0);
    for (const w of waiting) if ((w.t -= dt) <= 0) w.go();
    waiting = waiting.filter(w => w.t > 0);
    debris.update(dt);
    heat.update(match, army, dt, camera, h, eye);
    drift(dt, eye);
    return n > 0;
  }
  return {
    group: G,
    shot,
    night: on => (dark = on),
    landed,
    explode,
    burn,
    weld,
    turned,
    dust,
    update,
    heat,
    // light from fire and explosions, added to the lamps of the night
    glows: list => {
      let n = 0;
      for (const p of live)
        if (p.hot && n++ < 90) {
          const k = p.a * (1 - p.t / p.life);
          list.push({
            x: p.x,
            y: p.y,
            z: p.z,
            r: 5 + p.size * 5,
            c: [1, 0.5, 0.17],
            p: k * (p.life < 0.2 ? 7 : 1.6),
            dot: false,
          });
        }
      return list;
    },
    clear: () => {
      heat.clear();
      shots = [];
      burning = [];
      waiting = [];
      debris.clear();
      live = [];
    },
  };
}
// the light of tracers at night, side by side: the Americans red, the Russians green
const TRACER = [
  [5, 0.45, 0.2],
  [0.35, 4.5, 0.7],
];
