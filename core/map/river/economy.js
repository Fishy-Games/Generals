// Where the money is in one match. The same match number gives the same places on both players' machines, and each place has its twin on the other side. No drawing here.
import {PLACES,SITES,seeded} from './land.js';
// supplies are worth this much money in all, and a place is empty when it has been carried away. Everything here is Proposed except where TODO.md says Decided
export const WORTH={home:15000,near:12000,middle:15000,far:18000};
export const DRAW={near:1,middle:1,far:1,oil:2};           // how many of each kind each side gets, besides the one at its base
export const LOAD={truck:300,helicopter:600};              // from the supply centres' RULES.md
export const DERRICK={again:200,captureSeconds:60};        // Decided. How often the 200 comes, and the sum at once, wait until the economy can be played
export function deal(match=1){const R=seeded('dry-river-'+match),used=new Set(['home']);
  for(const kind in DRAW){const all=SITES.filter(s=>s.kind===kind).map(s=>s.id);for(let i=0;i<DRAW[kind];i++)used.add(all.splice(R()*all.length|0,1)[0])}
  return PLACES.filter(p=>used.has(p.id)).map(p=>({...p,worth:WORTH[p.kind]||0}))}
