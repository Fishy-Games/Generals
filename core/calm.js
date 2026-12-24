// Stops single pale flashes in the unit viewer's grass and bushes. On a blade thinner than a pixel, edge smoothing reads the shade (vH in core/world.js) from just
// outside the blade, where it can run to thousands, and bloom spreads that one pixel. Hold it between 0 and 1.
// It belongs in core/world.js: move it there the next time every unit's renders are renewed, because a change there puts them all out of date
export function calm(...parts){for(const p of parts)p.traverse(o=>{const m=o.material;if(!m||m.userData.calm||!String(m.onBeforeCompile).includes('vH'))return;m.userData.calm=true;
  const first=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=(s,r)=>{first.call(m,s,r);const f=s.fragmentShader.replace(/\bvH\b/g,'inH()').replace('varying float inH();','varying float vH;float inH(){return clamp(vH,0.,1.);}');if(!f.includes('float inH(){'))console.warn('core/calm.js no longer matches the grass in core/world.js');s.fragmentShader=f};
  m.customProgramCacheKey=()=>'calm'+key});return parts}
