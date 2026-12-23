// The haze in core/world.js raises distance to a power. On thin edges, edge smoothing can make that distance slightly negative, which gives an
// invalid pixel, and bloom spreads it over the whole frame. Hold it at zero. Import this before any material is drawn.
// It belongs in core/world.js: move it there the next time every unit's renders are renewed, because a change there puts them all out of date
import * as THREE from 'three';
import './world.js';
const F=THREE.ShaderChunk;F.fog_fragment=F.fog_fragment.replace('pow(vFogDepth*fogDensity','pow(max(vFogDepth,0.)*fogDensity');
if(!F.fog_fragment.includes('max(vFogDepth,0.)'))console.warn('core/fog.js no longer matches the haze in core/world.js');
