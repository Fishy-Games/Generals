// The surface of vehicles: the sheets of core/surface.js, made for something that is seen from much closer than a wall.
// Its paint is harder and thinner than a building's: more relief, a little sheen that dust takes away, and bare steel at
// the edges and in more of the chips. It has a file of its own so that a change here leaves every building as it was.
import {surfaceMat} from './surface.js';

// all Proposed. relief and grain: how strong the sheets are. sheen: how much smoother clean paint is. edge: how much steel
// shows on worn edges. stain: how strong the large patches are
const RELIEF=2.8,GRAIN=1.8,SHEEN=.27,EDGE=.95,STAIN=1.7;
const n=v=>v.toFixed(2),need=(s,a,b)=>{if(!s.includes(a))throw Error('core/surface.js changed, so core/coat.js needs a look: '+a);return s.replace(a,b)};
export function coatMat(meta){const m=surfaceMat(meta),first=m.onBeforeCompile,key=m.customProgramCacheKey,
  // the lighter copies of the battle merge corners, and then a whole plate can count as an edge. They set this to 0: core/map/la/lighter.js
  edge=m.userData.edge={value:EDGE};
  m.onBeforeCompile=(s,r)=>{first.call(m,s,r);s.uniforms.uEdge=edge;
    let f=need(need(s.fragmentShader,'uniform sampler2D uN;','uniform sampler2D uN;uniform float uEdge;'),'sSlope*=has;float painted=',`sSlope*=mix(1.,${n(RELIEF)},pt);wide=clamp(.5+(wide-.5)*${n(STAIN)},.2,.8);sc.rgb=clamp(.5+(sc.rgb-.5)*${n(GRAIN)},.15,.85);sd.b=.5+(sd.b-.5)*${n(GRAIN)};
      sSlope*=has;float painted=`);
    f=need(f,'k=mix(k,vec3(.13,.12,.11),bare);',`float coat=has*pt;bare=max(max(bare,coat*sc.a*smoothstep(.30,.52,a.b*.6+b.a*.4+vA.x*.35)),coat*smoothstep(.45,.75,vA.x)*smoothstep(.40,.56,b.g*.45+c.a*.35+sc.r*.25)*uEdge);tR-=${n(SHEEN)}*coat*(1.-bare);
      k=mix(k,vec3(.13,.12,.11),bare);`);
    s.fragmentShader=f};
  m.customProgramCacheKey=()=>'coat '+key.call(m);return m}
