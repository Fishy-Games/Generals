// Changes in how a unit looks, without a jump. Wrecks fade away grain by grain, one look dissolves into the next, and the
// sheets of a building go up one by one.
// All copies of one shape are drawn at once, so what each one is doing travels with its colour: every step adds 2 to it.
// The shape only gets the shader that understands this while one of its copies is changing, because it is slower on phones.
import * as THREE from 'three';
const STEPS = 64,
  BAYS = 4,
  made = new WeakMap(),
  shades = new Map();
// fading away, coming through, sheets going up, and the bare frame going away behind the sheets. A look that fades and the
// one that comes through leave out opposite grains, and so do sheets and frame, so together they are always whole
export const GO = 0,
  COME = 1,
  CLAD = 2,
  BARE = 3;
// span: where the sheets start and end along the building, and the height of its eaves
function grains(m, first, name, span) {
  const [from, to, eaves] = (span || [0, 1, 1]).map(v => `(${v.toFixed(3)})`);
  m.onBeforeCompile = (s, r) => {
    first?.(s, r);
    s.vertexShader =
      'flat varying float vStep;varying vec3 vSpot;\n' +
      s.vertexShader
        .replace(
          '#include <color_vertex>',
          '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb*=(instanceColor-2.*floor(instanceColor.r*.5))/instanceColor;\n#endif',
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvStep=0.;vSpot=position;\n#ifdef USE_INSTANCING_COLOR\nvStep=floor(instanceColor.r*.5);\n#endif',
        );
    // turn: when this spot changes, from 0 to 1. One bay after the other, the walls before the roof, sheet by sheet
    s.fragmentShader =
      'flat varying float vStep;varying vec3 vSpot;\n' +
      s.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        if(vStep>.5){float way=floor(vStep/${STEPS}.),part=(vStep-way*${STEPS}.)/${STEPS - 1}.,turn;
          if(way<1.5)turn=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
          else{vec3 q=floor(vec3(vSpot.x,vSpot.y*.4,vSpot.z)/.9+.013);
            float bay=clamp(floor((vSpot.x-${from})/(${to}-${from})*${BAYS}.),0.,${BAYS - 1}.);
            turn=(bay+.5*step(${eaves},vSpot.y)+.5*fract(sin(dot(q,vec3(12.99,78.23,37.72)))*43758.5))/${BAYS}.;}
          if((way<.5||way>2.5)==(turn<part))discard;}`,
      );
  };
  m.customProgramCacheKey = () => `fade ${name} ${span}`;
  return m;
}
const changing = (m, span) => {
  let f = made.get(m);
  if (!f) made.set(m, (f = grains(m.clone(), (s, r) => m.onBeforeCompile(s, r), m.customProgramCacheKey(), span)));
  return f;
};
const shade = span => {
  const key = `${span}`;
  if (!shades.has(key)) shades.set(key, grains(new THREE.MeshDepthMaterial(), null, 'shadow', span));
  return shades.get(key);
};
// the colour of a copy that is so far on its way, from 0 to 1
export const tinted = (colour, way, part, to) => {
  const n = 2 * (way * STEPS + Math.round(Math.max(0, Math.min(1, part)) * (STEPS - 1)));
  return to.setRGB(colour.r + n, colour.g + n, colour.b + n);
};
// before drawing. whole: how many copies stand first in the mesh that are not changing, or -1 when none is changing. The
// soft shade where things meet is drawn with a plain shader, so it leaves the others out
export function dress(mesh, whole, span) {
  const plain = (mesh.userData.plain ||= mesh.material),
    on = whole >= 0;
  mesh.userData.whole = whole;
  if (!on && mesh.material === plain) return;
  mesh.material = on ? changing(plain, span) : plain;
  mesh.customDepthMaterial = on ? shade(span) : undefined;
  if (mesh.userData.hushed) return;
  mesh.userData.hushed = true;
  let all = -1;
  mesh.onBeforeRender = (r, s) => {
    all = -1;
    if (!s.overrideMaterial || mesh.userData.whole < 0) return;
    all = mesh.count;
    mesh.count = mesh.userData.whole;
  };
  mesh.onAfterRender = () => {
    if (all >= 0) mesh.count = all;
    all = -1;
  };
}
