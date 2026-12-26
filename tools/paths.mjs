// Writes core/map/river/grid.js: which 5 m squares of the Dry River map each kind of unit can stand on, so the game doesn't work it out while loading. Run: npm run paths
import fs from 'fs';
import {grid,STEP,N} from '../core/map/river/paths.js';import {layout} from '../core/map/river/plants.js';import {roadGap,SIZE} from '../core/map/river/land.js';
// the squares a tree stands in, at either quality of drawing. A helicopter can't set down among them
const wood=()=>new Set([false,true].flatMap(low=>{const L=layout(low);return['olive','acacia','pine','cypress','bare','snag'].flatMap(n=>L[n])}).map(t=>((t.z+SIZE/2)/STEP|0)*N+((t.x+SIZE/2)/STEP|0)));
export function text(){const T=wood(),half=N*N/2,pack=f=>{const b=Buffer.alloc(half/8);for(let k=0;k<half;k++)if(f(k))b[k>>3]|=1<<(k&7);return b.toString('base64')},at=k=>[(k%N+.5)*STEP-SIZE/2,((k/N|0)+.5)*STEP-SIZE/2],v=grid('vehicle'),s=grid('soldier');
  return`// Written by npm run paths from paths.js. Don't edit it. One bit for each ${STEP} m square, for the first half of the map: the other half is the same turned half way round\nexport const STEP=${STEP},N=${N},vehicle='${pack(k=>v[k])}',\nsoldier='${pack(k=>s[k])}',\nroad='${pack(k=>roadGap(...at(k))<0)}',\ntrees='${pack(k=>T.has(k))}';\n`}
if(process.argv[1]?.endsWith('paths.mjs')){fs.writeFileSync('core/map/river/grid.js',text());console.log('core/map/river/grid.js written')}
