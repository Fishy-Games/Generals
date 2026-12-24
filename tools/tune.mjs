// Puts numbers from the tuning panel into core/game/data.js. It takes the text that "Save for everyone" or "Copy as text" made.
//   npm run tune -- <file>      or      npm run tune -- <number of the request on GitHub>
// Anything that isn't a known number within its limits is refused, and then nothing is written.
import fs from 'fs';import {DATA} from '../core/game/data.js';import {apply,write,read} from '../core/game/numbers.js';
const a=process.argv[2];if(!a)throw Error('Give a file, or the number of the request');
const text=/^\d+$/.test(a)?(await(await fetch(`https://api.github.com/repos/Fishy-Games/Generals/issues/${a}`)).json()).body||'':fs.readFileSync(a,'utf8');
const m=text.match(/```json\s*(\{[\s\S]*?\})\s*```/)||text.match(/^\s*(\{[\s\S]*\})\s*$/);if(!m){console.error('There are no numbers in this text');process.exit(1)}
let c;try{c=JSON.parse(m[1])}catch{console.error('The numbers in this text are damaged');process.exit(1)}
const was=Object.fromEntries(Object.keys(c).map(p=>{try{return[p,read(DATA,p)]}catch{return[p]}})),bad=apply(DATA,c);if(bad.length){console.error(bad.join('\n'));process.exit(1)}
fs.writeFileSync('core/game/data.js',write(DATA));for(const p in c)console.log(`${p}: ${was[p]} -> ${c[p]}`);
