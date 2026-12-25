// What aircraft leave in the air: flame behind a jet, hot air that bends the view, white vapour in tight turns, and flares.
// Only for show: nothing here changes the match, and flares don't draw missiles away.
// Flame, glow and hot air are worked out new for each picture from where the aircraft is, so they cost the same however
// long a battle lasts. Only the vapour lines and the flares remember anything
import * as THREE from 'three';
import { spec } from './rules.js';
import { alive } from './match.js';
const V = THREE.Vector3;

// where the heat comes out, on the model: x forward, y up, z right. Each line is used for both sides.
// warm: how much the hot air bends the view.
// flame: half height and half width of the nozzle. way: which way the hot air blows. tip: where the vapour starts
const HOT = {
  'f-22-raptor': { out: [[-7.05, 2.12, 0.65]], flame: [0.27, 0.4], big: 1.1, reach: 13, tip: [-3.9, 1.83, 6.75] },
  'su-57': { out: [[-9.0, 1.93, 1.47]], flame: [0.42, 0.42], big: 1.1, reach: 13, tip: [-4.5, 1.95, 7.0] },
  'ac-130': {
    out: [
      [-0.95, 4.04, 5.1],
      [-0.95, 4.27, 10.25],
    ],
    big: 0.8,
    warm: 0.36,
    reach: 8,
  },
  'tu-95': {
    out: [
      [7.4, 3.5, 6.4],
      [4.1, 3.5, 12.25],
    ],
    big: 0.95,
    reach: 11,
    soot: true,
    warm: 0.36,
  },
  'ah-64-apache': { out: [[-2.8, 2.65, 1.4]], big: 0.6, reach: 5, way: [-0.8, 0.35, 0.5], warm: 0.26 },
  'ka-52': { out: [[-2.1, 1.85, 1.45]], big: 0.6, reach: 5, way: [-0.7, -0.3, 0.6], warm: 0.26 },
};
const HOLDS = ['ready', 'rearm', 'shut', 'open'], // engines off, or nearly
  WARN = 1.3, // seconds before a missile arrives in which flares go out
  SALVO = { heli: 6, jet: 6, giant: 14 };

// how hard a jet's afterburner works, from 0 to 1: at take-off, and while it fights another aircraft
export function burner(m, u) {
  if (!alive(u) || u.type === 'giant') return 0;
  if (u.phase === 'roll' || u.phase === 'climb') return 1;
  if (u.phase !== 'air') return 0;
  const t = u.target && m.byId.get(u.target);
  return t && alive(t) && spec(t).move === 'air' ? 0.8 : 0;
}
// the missile that will soon hit this aircraft, or undefined
export const threat = (m, u) =>
  m.flying.find(
    f =>
      f.to === u.id &&
      f.w.kind === 'missile' &&
      Math.hypot(f.x - u.x, f.z - u.z) < Math.max(60, (f.w.velocity || 300) * WARN),
  );

const FADE = 'uniform sampler2D tDeep;uniform vec2 uPx,uNear;',
  // 1 in the open, 0 behind something solid
  CLEAR =
    'float open(float far){float z=texture2D(tDeep,gl_FragCoord.xy*uPx).r,w=uNear.x*uNear.y/(uNear.y-z*(uNear.y-uNear.x));return smoothstep(-.4,.4,w-far);}';
const seen = () => ({
  tDeep: { value: null },
  uPx: { value: new THREE.Vector2() },
  uNear: { value: new THREE.Vector2() },
});

// soft: the scene that is drawn over the finished picture, or null when everything goes into group. bend: the scene of
// the hot air, or null. puff: how effects.js adds
// smoke. R: its chance
export function makeHeat({ group, soft, bend, low, ground, puff, R }) {
  const home = soft || group,
    pre = {
      transparent: true,
      depthWrite: false,
      depthTest: !soft,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    };

  // ---------- flame: a round tube that swells and then narrows to a point, with the bright rings of a jet on full power
  const FLAMES = 24,
    tube = new THREE.CylinderGeometry(1, 1, 1, low ? 10 : 16, low ? 8 : 14, true)
      .rotateZ(Math.PI / 2)
      .translate(-0.5, 0, 0),
    power = new THREE.InstancedBufferAttribute(new Float32Array(FLAMES * 2), 2).setUsage(THREE.DynamicDrawUsage);
  tube.setAttribute('aPower', power);
  const flameMat = new THREE.ShaderMaterial({
      ...pre,
      uniforms: { uT: { value: 0 }, ...seen() },
      vertexShader: `attribute vec2 aPower;uniform float uT;varying float l,q,face,far;
        void main(){l=-position.x;q=aPower.x;
          float swell=1.+.16*sin(min(l*5.,3.14))-.10*l,shape=swell*pow(max(0.,1.-l*l),.55);
          vec3 p=position;p.yz*=shape*(1.+.05*sin(uT*61.+aPower.y+l*9.));p.x*=1.+.07*sin(uT*47.+aPower.y);
          vec4 e=modelViewMatrix*instanceMatrix*vec4(p,1.);far=-e.z;
          vec3 n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*vec3(0.,normal.yz));face=abs(dot(n,normalize(-e.xyz)));
          gl_Position=projectionMatrix*e;}`,
      fragmentShader: `${soft ? FADE + CLEAR : ''}varying float l,q,face,far;
        void main(){float core=pow(face,2.2),body=pow(face,.9);
          // rings: brightest near the nozzle, each a little weaker than the one before
          float ring=pow(.5+.5*cos(l*38.),5.)*smoothstep(.72,.06,l)*core;
          // blue-white where it leaves the nozzle, orange further out, dark red where it ends
          vec3 c=mix(vec3(1.5,.95,.9),mix(vec3(1.5,.5,.12),vec3(.6,.12,.03),smoothstep(.45,1.,l)),smoothstep(0.,.28,l))*body*pow(1.-l,.8)+vec3(3.,1.7,.8)*ring+vec3(1.6,1.15,1.05)*core*pow(1.-l,5.);
          float a=q*smoothstep(0.,.03,l+.03)${soft ? '*open(far)' : ''};gl_FragColor=vec4(c*a,a*body*(1.-l)*.5);}`,
    }),
    flames = new THREE.InstancedMesh(tube, flameMat, FLAMES);
  flames.frustumCulled = false;
  flames.renderOrder = 7;
  flames.count = 0;
  flames.visible = false;
  home.add(flames);

  // ---------- round spots that always face the camera. One list glows, one bends the view
  const spots = (n, mat, where, order) => {
    const g = new THREE.BufferGeometry(),
      at = new Float32Array(n * 3),
      own = new Float32Array(n * 3);
    g.setAttribute('position', new THREE.BufferAttribute(at, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('own', new THREE.BufferAttribute(own, 3).setUsage(THREE.DynamicDrawUsage));
    const p = new THREE.Points(g, mat);
    p.frustumCulled = false;
    p.renderOrder = order;
    p.visible = false;
    where.add(p);
    let c = 0;
    return {
      add(x, y, z, size, much, seed) {
        if (c >= n) return;
        at.set([x, y, z], c * 3);
        own.set([size, much, seed], c++ * 3);
      },
      done() {
        g.setDrawRange(0, c);
        p.visible = c > 0;
        if (c) g.attributes.position.needsUpdate = g.attributes.own.needsUpdate = true;
        const was = c;
        c = 0;
        return was;
      },
    };
  };
  const POINT =
      'attribute vec3 own;uniform float uH;varying float much,seed,far;void main(){vec4 e=viewMatrix*vec4(position,1.);far=-e.z;much=own.y;seed=own.z;gl_Position=projectionMatrix*e;gl_PointSize=min(700.,own.x*uH*projectionMatrix[1][1]*.5/max(.1,far));',
    glowMat = new THREE.ShaderMaterial({
      ...pre,
      uniforms: { uH: { value: 800 }, ...seen() },
      vertexShader: POINT + '}',
      fragmentShader: `${soft ? FADE + CLEAR : ''}varying float much,seed,far;void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;
        // seed under 0: the white heart of a flare. Otherwise the inside of a nozzle
        float a=(seed<0.?pow(1.-r,4.)+.9*smoothstep(.22,.1,r):pow(1.-r,2.2))*much${soft ? '*open(far-.6)' : ''};gl_FragColor=vec4((seed<0.?vec3(5.,3.3,1.7):vec3(3.2,1.25,.42))*a,a*.4);}`,
    }),
    glow = spots(low ? 60 : 120, glowMat, home, 8);
  // hot air. It writes how far to shift the picture behind it, sideways and up, and stage.js does the shifting
  const airMat =
      bend &&
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        uniforms: { uH: { value: 800 }, uT: { value: 0 }, uWide: { value: 1 }, ...seen() },
        vertexShader:
          'varying float reach;' + POINT + 'reach=projectionMatrix[1][1]*.5/max(6.,far)*smoothstep(140.,90.,far);}',
        fragmentShader: `${FADE + CLEAR}uniform float uT,uWide;varying float much,seed,far,reach;
          float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
          void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;vec2 p=q*4.5+vec2(seed*7.3,seed*3.1+uT*5.);
            vec2 w=vec2(n(p)+.5*n(p*2.3),n(p+31.)+.5*n(p*2.3+17.))-.75;float a=pow(1.-r*r,1.5)*much*reach*open(far);
            gl_FragColor=vec4(w.x*a/uWide,w.y*a,0.,0.);}`,
      }),
    air = bend && spots(320, airMat, bend, 1);

  // ---------- vapour: white bands from the wing tips, seen from any side
  const LINES = 12,
    LONG = low ? 22 : 40,
    LIFE = 1.7,
    band = new THREE.BufferGeometry(),
    bAt = new Float32Array(LINES * LONG * 6),
    bA = new Float32Array(LINES * LONG * 4),
    index = [];
  for (let l = 0; l < LINES; l++)
    for (let i = 0; i < LONG - 1; i++) {
      const a = (l * LONG + i) * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  band.setAttribute('position', new THREE.BufferAttribute(bAt, 3).setUsage(THREE.DynamicDrawUsage));
  band.setAttribute('own', new THREE.BufferAttribute(bA, 2).setUsage(THREE.DynamicDrawUsage));
  band.setIndex(index);
  const bands = new THREE.Mesh(
    band,
    new THREE.ShaderMaterial({
      ...pre,
      side: THREE.DoubleSide,
      uniforms: seen(),
      vertexShader:
        'attribute vec2 own;varying vec2 o;varying float far;void main(){o=own;vec4 e=viewMatrix*vec4(position,1.);far=-e.z;gl_Position=projectionMatrix*e;}',
      fragmentShader: `${soft ? FADE + CLEAR : ''}varying vec2 o;varying float far;void main(){float a=o.x*(1.-o.y*o.y)${soft ? '*open(far)' : ''};gl_FragColor=vec4(vec3(.93,.95,1.)*a,a);}`,
    }),
  );
  bands.frustumCulled = false;
  bands.renderOrder = 5;
  bands.visible = false;
  home.add(bands);
  let lines = new Map(); // unit id and wing: its points, the newest last
  function vapour(eye) {
    let n = 0;
    for (const [k, L] of lines) {
      while (L.p.length && L.p[0].t > LIFE) L.p.shift();
      if (!L.p.length) {
        lines.delete(k);
        continue;
      }
      if (n >= LINES) continue;
      const P = L.p;
      for (let i = 0; i < LONG; i++) {
        const p = P[Math.min(i, P.length - 1)],
          a = P[Math.max(0, Math.min(i, P.length - 1) - 1)],
          b = P[Math.min(P.length - 1, i + 1)],
          k = 1 - p.t / LIFE;
        A.subVectors(b.v, a.v);
        B.subVectors(eye, p.v);
        const far = B.length();
        A.cross(B).normalize();
        // it spreads as it gets older, and is never thinner than a pixel or so
        const wide = Math.max(0.1 + 0.42 * (1 - k), far * 0.0011),
          j = (n * LONG + i) * 6,
          much = i < P.length ? p.a * k * k * (i === P.length - 1 ? 0.6 : 1) : 0;
        bAt.set(
          [
            p.v.x + A.x * wide,
            p.v.y + A.y * wide,
            p.v.z + A.z * wide,
            p.v.x - A.x * wide,
            p.v.y - A.y * wide,
            p.v.z - A.z * wide,
          ],
          j,
        );
        bA.set([much, 1, much, -1], (n * LONG + i) * 4);
      }
      n++;
    }
    band.setDrawRange(0, n * (LONG - 1) * 6);
    bands.visible = n > 0;
    if (n) band.attributes.position.needsUpdate = band.attributes.own.needsUpdate = true;
  }

  const A = new V(),
    B = new V(),
    D = new V(),
    F = new V(),
    M = new THREE.Matrix4(),
    M2 = new THREE.Matrix4();
  let time = 0,
    flares = [],
    state = new Map(); // unit id: how far the burner is open, what it has thrown out

  // flares: burning lumps thrown out to both sides, which fall and leave white smoke
  function drop(u, l, s, dt) {
    const T = spec(u),
      f = threat(s.m, u);
    if (f && f.id !== s.last && !s.left) {
      s.last = f.id;
      s.left = SALVO[u.type] || 6;
      s.next = 0;
    }
    if (!s.left || (s.next -= dt) > 0) return;
    s.next = T.plane ? 0.09 : 0.14;
    const v = u.speed || 0;
    for (const side of [1, -1]) {
      if (!s.left) break;
      s.left--;
      A.set(-1.5, 1.2, side * 1.2).applyMatrix4(l.m);
      F.set(v * 0.45, -5, side * R(9, 17)).transformDirection(l.m);
      const k = Math.hypot(v * 0.45, 5, 13);
      flares.push({
        x: A.x,
        y: A.y,
        z: A.z,
        vx: F.x * k,
        vy: F.y * k + R(3),
        vz: F.z * k,
        t: 0,
        life: R(1.9, 2.7),
        next: 0,
      });
    }
  }
  function burn(dt) {
    for (const f of flares) {
      f.t += dt;
      const d = Math.exp(-1.3 * dt);
      f.vx *= d;
      f.vz *= d;
      f.vy = f.vy * d - 7.5 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.z += f.vz * dt;
      const k = Math.min(1, (f.life - f.t) * 3);
      glow.add(f.x, f.y, f.z, 3.6 * k * (0.85 + R(0.3)), 1, -1);
      if ((f.next -= dt) > 0) continue;
      f.next = low ? 0.14 : 0.045;
      // spread along the way it came, or fast ones leave a row of dots
      const n = low ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const back = (f.t < 0.05 ? 0 : (i + R(1)) / n) * 0.045;
        puff(f.x - f.vx * back + R(-0.2, 0.2), f.y - f.vy * back, f.z - f.vz * back + R(-0.2, 0.2), {
          vx: f.vx * 0.15,
          vy: 0.5,
          vz: f.vz * 0.15,
          r: 0.8,
          g: 0.79,
          b: 0.77,
          a: 0.3,
          size: R(0.7, 1.3),
          grow: 3.4,
          life: R(0.8, 1.9),
          wind: 1,
        });
      }
    }
    flares = flares.filter(f => f.t < f.life && f.y > ground(f.x, f.z) + 0.2);
  }

  function update(m, army, dt, camera, h, eye) {
    time += dt;
    flameMat.uniforms.uT.value = time;
    glowMat.uniforms.uH.value = soft ? h / 2 : h;
    if (airMat) {
      airMat.uniforms.uT.value = time;
      airMat.uniforms.uH.value = h / 2;
      airMat.uniforms.uWide.value = camera.aspect;
    }
    let n = 0;
    for (const L of lines.values()) for (const p of L.p) p.t += dt;
    for (const u of m ? m.units : []) {
      const T = spec(u);
      if (T.move !== 'air' || T.spy) continue;
      const E = HOT[T.ids[u.side]],
        l = army.look(u);
      if (!E || !alive(u) || !l.shown) {
        state.delete(u.id);
        continue;
      }
      let s = state.get(u.id);
      if (!s) state.set(u.id, (s = { b: E.flame ? burner(m, u) : 0, m, last: 0, left: 0, next: 0, soot: 0 }));
      s.m = m;
      const off = T.plane ? HOLDS.includes(u.phase) : u.in,
        hard = T.plane && (u.phase === 'roll' || u.phase === 'climb');
      if (E.flame) s.b += Math.max(-dt * 1.4, Math.min(dt * 2.6, burner(m, u) - s.b));
      if (!off) drop(u, l, s, dt);

      if (!off && l.d < (low ? 500 : 900))
        for (const side of [1, -1])
          for (const [i, o] of E.out.entries()) {
            A.set(o[0], o[1], side * o[2]).applyMatrix4(l.m);
            D.set(...(E.way || [-1, 0, 0]));
            D.z *= side;
            D.transformDirection(l.m);
            const seed = (u.id % 50) + i * 3 + side;
            if (E.flame) {
              glow.add(A.x, A.y, A.z, E.flame[1] * 3.4, 0.35 + s.b * 0.65, 1);
              if (s.b > 0.02 && n < FLAMES) {
                const flick = 1 + 0.06 * Math.sin(time * 33 + seed);
                M.makeTranslation(o[0], o[1], side * o[2]).multiply(
                  M2.makeScale((2.5 + 5 * s.b) * flick, E.flame[0] * 0.98, E.flame[1] * 0.98),
                );
                power.setXY(n, Math.min(1, s.b * 1.3), seed);
                flames.setMatrixAt(n++, M.premultiply(l.m));
              }
            }
            // from the command view it is too small to see, so it is left out there. Hot air: spots along the way it
            // blows, larger and weaker further out. They drift along, so it never stands still
            if (air && l.d < 140) {
              const many = l.d < 160 ? 6 : 3,
                push = E.flame ? 0.4 + 0.6 * s.b : hard ? 1 : 0.7;
              for (let k = 0; k < many; k++) {
                const t = (k + ((time * 2.4 + seed * 0.37) % 1)) / many,
                  d = t * E.reach;
                const y = A.y + D.y * d + (T.plane ? 0 : t * 0.5);
                air.add(
                  A.x + D.x * d,
                  y,
                  A.z + D.z * d,
                  E.big * (1.3 + 3.2 * t),
                  push * Math.min(1, t * 6) * (1 - t) * (E.warm || 0.36),
                  seed + k,
                );
              }
            }
            // the bomber's engines smoke when they work hard, as the real ones do
            if (E.soot && hard && (s.soot -= dt) <= 0) {
              if (side < 0 && i === E.out.length - 1) s.soot = low ? 0.1 : 0.04;
              const back = R(u.speed * 0.045);
              puff(A.x + D.x * back, A.y + D.y * back, A.z + D.z * back, {
                vx: D.x * 4,
                vz: D.z * 4,
                r: 0.075,
                g: 0.07,
                b: 0.065,
                a: 0.42,
                size: 3,
                grow: 3.6,
                life: R(1.4, 2.6),
                wind: 1.2,
              });
            }
          }

      // vapour, when a fast jet turns hard
      const turn = Math.abs(l.bank || 0),
        pull = E.tip && u.phase === 'air' && u.speed > 90 ? Math.max(0, Math.min(1, (turn - 0.5) / 0.4)) : 0;
      if (E.tip && l.d < 700)
        for (const side of [1, -1]) {
          const key = u.id * 2 + (side > 0 ? 1 : 0);
          let L = lines.get(key);
          if (!pull && !L) continue;
          A.set(E.tip[0], E.tip[1], side * E.tip[2]).applyMatrix4(l.m);
          if (!L) lines.set(key, (L = { p: [] }));
          const last = L.p.at(-2);
          // the newest point stays on the wing, and every few metres it is left behind
          if (L.p.length < 2 || last.v.distanceTo(A) > 270 / LONG) {
            if (pull || L.p.at(-1)?.a) L.p.push({ v: A.clone(), t: 0, a: pull * 0.6 });
            if (L.p.length > LONG) L.p.shift();
          } else if (pull) {
            L.p.at(-1).v.copy(A);
            L.p.at(-1).t = 0;
            L.p.at(-1).a = pull * 0.6;
          }
        }
      // and a cloud that stands on the wings in the hardest turns
      if (pull > 0.7 && l.d < 350 && (s.mist = (s.mist || 0) - dt) <= 0) {
        s.mist = low ? 0.06 : 0.025;
        const v = u.speed;
        D.set(1, 0, 0).transformDirection(l.m);
        for (const side of [1, -1]) {
          A.set(R(-6, -2.5), 2.3, side * R(1.6, 4.2)).applyMatrix4(l.m);
          puff(A.x, A.y, A.z, {
            vx: D.x * v * 0.9,
            vy: D.y * v * 0.9,
            vz: D.z * v * 0.9,
            r: 0.95,
            g: 0.97,
            b: 1,
            a: 0.2 * pull,
            size: R(1.8, 3),
            grow: 1.5,
            life: 0.16,
            drag: 0.5,
          });
        }
      }
    }
    burn(dt);
    flames.count = n;
    flames.visible = n > 0;
    if (n) flames.instanceMatrix.needsUpdate = power.needsUpdate = true;
    glow.done();
    if (air) bend.visible = air.done() > 0;
    vapour(eye);
  }
  return {
    update,
    // for tests: what is in the air now
    count: () => ({ flames: flames.count, lines: lines.size, flares: flares.length }),
    clear() {
      flares = [];
      lines = new Map();
      state = new Map();
    },
  };
}
