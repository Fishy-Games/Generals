// Wrecks and fallen soldiers fade away grain by grain. All copies of one shape are drawn at once, so how far each has faded
// travels with its colour: every step adds 2 to it. The shape only gets the shader that understands this while one of its
// copies is fading, because it is slower on phones.
import * as THREE from 'three';
const STEPS = 32,
  made = new WeakMap();
let shade = null;
function grains(m, first, name) {
  m.onBeforeCompile = (s, r) => {
    first?.(s, r);
    s.vertexShader =
      'varying float vGone;\n' +
      s.vertexShader
        .replace(
          '#include <color_vertex>',
          '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb*=(instanceColor-2.*floor(instanceColor.r*.5))/instanceColor;\n#endif',
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>\nvGone=0.;\n#ifdef USE_INSTANCING_COLOR\nvGone=floor(instanceColor.r*.5)/${STEPS}.;\n#endif`,
        );
    s.fragmentShader =
      'varying float vGone;\n' +
      s.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\nif(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vGone)discard;',
      );
  };
  m.customProgramCacheKey = () => 'fade ' + name;
  return m;
}
const fading = m => {
  let f = made.get(m);
  if (!f) made.set(m, (f = grains(m.clone(), (s, r) => m.onBeforeCompile(s, r), m.customProgramCacheKey())));
  return f;
};
// the colour of a copy that is this far gone, from 0 to 1
export const gone = (colour, part, to) => {
  const n = 2 * Math.min(STEPS, Math.ceil(part * STEPS));
  return to.setRGB(colour.r + n, colour.g + n, colour.b + n);
};
// before drawing: is any copy in this mesh fading?
export function dress(mesh, on) {
  const plain = (mesh.userData.plain ||= mesh.material);
  mesh.material = on ? fading(plain) : plain;
  if (on) mesh.customDepthMaterial = shade ||= grains(new THREE.MeshDepthMaterial(), null, 'shadow');
  else if (mesh.customDepthMaterial) mesh.customDepthMaterial = undefined;
}
