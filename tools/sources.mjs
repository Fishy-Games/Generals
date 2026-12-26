// Builds ASSETS.md, the list of everything in the game that was not made here, from the records kept beside the files.
// Run: npm run sources   (npm run check fails if a file has no record or the list is out of date)
import {slotsOf,WHY} from '../wiki/sounds.js';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {cell,lists} from './lists.mjs';
const LICENCES={ // what each licence means if the way the game is given out ever changes
  'CC0':{url:'https://creativecommons.org/publicdomain/zero/1.0/',sell:'Yes',open:'Yes',credit:'No, but polite',note:'Public domain in effect. Can be sold, changed and passed on, also as loose files'},
  'US public domain':{url:'https://www.usa.gov/government-copyright',sell:'Yes',open:'Yes',credit:'No, but polite',note:'Made by the US government, so nobody owns the copyright in the US. Name the agency, and do not suggest it backs the game'},
  'CC BY 4.0':{url:'https://creativecommons.org/licenses/by/4.0/',sell:'Yes',open:'Yes',credit:'Yes: name the author, link the licence, say what we changed',note:'Owner approved credit-required audio on 2026-12-25: keep the credit in the sources.json record and show it in game. Do not suggest the author backs the game. Non-commercial, share-alike and no-derivatives licences are not approved'},
  'CC BY 3.0':{url:'https://creativecommons.org/licenses/by/3.0/',sell:'Yes',open:'Yes',credit:'Yes: name the author, link the licence, say what we changed',note:'Credit-required audio approved by the owner on 2026-12-25, same as CC BY 4.0: keep the credit in the sources.json record and show it in game. Do not suggest the author backs the game'},
  'MIT':{url:'https://opensource.org/license/mit',sell:'Yes',open:'Yes',credit:'Yes: ship its licence text',note:'Keep the copyright and licence text with every copy of the game'},
  'OFL-1.1':{url:'https://openfontlicense.org/',sell:'Yes, as part of the game',open:'Yes',credit:'Yes: ship its licence text',note:'The font may not be sold on its own. Today it loads from Google Fonts, an installed game has to include it'},
  'AI output':{url:'',sell:'Yes, by our reading of the terms',open:'No ban found',credit:'Say it was made by AI',note:'Higgsfield and the model maker set the terms, which can change. We may not be the only ones with a similar result. Read the terms again before any change in how the game is given out'}};
const CODE=[{name:'three.js 0.187.0, with its addons',files:['loaded from cdn.jsdelivr.net'],source:'https://github.com/mrdoob/three.js',author:'three.js authors',licence:'MIT',changed:'Nothing'},
  {name:'Barlow Condensed font',files:['loaded from Google Fonts'],source:'https://fonts.google.com/specimen/Barlow+Condensed',author:'The Barlow Project Authors',licence:'OFL-1.1',changed:'Nothing'}];
const walk=d=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]):[];
export function collect(){const list=[...CODE],bad=[],covered=new Set();
  for(const area of fs.existsSync('assets/map')?fs.readdirSync('assets/map').sort():[]){const dir='assets/map/'+area;if(!fs.statSync(dir).isDirectory())continue;const f=dir+'/sources.json';if(!fs.existsSync(f)){bad.push(f+' is missing');continue}
    for(const e of JSON.parse(fs.readFileSync(f,'utf8'))){for(const k of['name','source','author','licence','changed'])if(!e[k])bad.push(`${f}: ${e.name||'an entry'} has no ${k}`);if(!Array.isArray(e.files)||!e.files.length)bad.push(`${f}: ${e.name} names no files`);if(e.licence&&!LICENCES[e.licence])bad.push(`${f}: ${e.name}: licence ${e.licence} is not one we have approved`);if(!/^https:\/\/\S+\.\S+\/\S+/.test(e.source||''))bad.push(`${f}: ${e.name} needs the full address of its page`);
      for(const x of e.files||[]){const p=dir+'/'+x;if(!fs.existsSync(p))bad.push(`${f}: ${x} does not exist`);covered.add(p)}list.push({...e,files:(e.files||[]).map(x=>dir+'/'+x)})}}
  for(const f of walk('assets/map'))if(!f.endsWith('/sources.json')&&!covered.has(f))bad.push(`${f} has no record in sources.json`);
  for(const f of walk('assets/props').filter(f=>f.endsWith('/prop.json')).sort()){const p=JSON.parse(fs.readFileSync(f,'utf8'));list.push({name:p.name,files:[path.posix.dirname(f)+'/'],source:(p.licence?.terms||[]).join(' '),author:`Made by AI: ${p.picture?.generator}, then ${p.model?.generator}`,licence:'AI output',changed:'Resized, set to real size'})}
  // the menu and battle screen pictures
  {const f='assets/ui/ui.json',u=JSON.parse(fs.readFileSync(f,'utf8')),have=walk('assets/ui').filter(x=>x!==f).map(x=>path.posix.basename(x));for(const p of u.pictures){if(!have.includes(p.file))bad.push(`${f}: ${p.file} does not exist`);for(const k of['generator','job','prompt','from'])if(!p[k])bad.push(`${f}: ${p.file} has no ${k}`)}const own=u.ownRenders?.files||[];for(const f2 of own)if(!have.includes(f2))bad.push(`${f}: ${f2} does not exist`);for(const h of have)if(!own.includes(h)&&!u.pictures.some(p=>p.file===h))bad.push(`assets/ui/${h} has no record in ui.json`);
    list.push({name:u.name,files:['assets/ui/'],source:u.licence.terms.join(' '),author:'Made by AI: '+[...new Set(u.pictures.map(p=>p.generator))].join(' and '),licence:'AI output',changed:u.changed})}
  // the surface sheets for buildings
  {const f='assets/surfaces/surfaces.json',u=JSON.parse(fs.readFileSync(f,'utf8')),named=new Set([f]);for(const s of u.sheets){for(const x of[...s.files,...s.pictures.map(p=>p.file)]){const p='assets/surfaces/'+x;named.add(p);if(!fs.existsSync(p))bad.push(`${f}: ${x} does not exist`);else if(!fs.readFileSync(p).includes('trainedAlgorithmicMedia'))bad.push(`${p} does not say inside that it was made by AI`)}for(const p of s.pictures)for(const k of['job','prompt'])if(!p[k])bad.push(`${f}: ${p.file} has no ${k}`)}
    for(const x of walk('assets/surfaces'))if(!named.has(x))bad.push(`${x} has no record in ${f}`);list.push({name:u.name,files:['assets/surfaces/'],source:u.licence.terms.join(' '),author:'Made by AI: '+u.generator,licence:'AI output',changed:u.changed})}
  // the sound record: every entry classified for commercial use (owner, 2026-12-25)
  {const f='assets/sound/sources.json';if(fs.existsSync(f)){const snd=JSON.parse(fs.readFileSync(f,'utf8')),perUnit={};let total=0;
    for(const e of snd){total+=e.bytes||0;if((e.rank||1)===1)perUnit[e.unit]=(perUnit[e.unit]||0)+(e.bytes||0);
      if(!e.bytes)bad.push(`${f}: ${e.name} has no bytes`);if(e.bytes>150000)bad.push(`${f}: ${e.name} is ${e.bytes} bytes, over the 150KB per-file sound cap - shorten, loop or lower the bitrate (see assets/sound/README.md)`);
      if(!e.files?.length)bad.push(`${f}: ${e.name} names no file`);for(const x of e.files||[]){const p='assets/sound/'+x;if(!fs.existsSync(p))bad.push(`${f}: ${x} does not exist`);else if(fs.statSync(p).size!==e.bytes)bad.push(`${f}: ${x} is ${fs.statSync(p).size} bytes but its record says ${e.bytes}`)}}
    // several recordings of one sound: ranked 1, 2, 3 with none twice. Only the first is loaded by the game, so only that one counts for the unit's cap
    for(const s of slotsOf(snd)){const R=s.options.map(o=>o.rank||1);if(R.some((r,i)=>r!==i+1))bad.push(`${f}: ${s.key} has ranks ${R.join(', ')}, they must run from 1 to ${R.length}`);for(const o of s.options)if(o.flag&&!(Array.isArray(o.flag.why)&&o.flag.why.every(w=>Object.hasOwn(WHY,w))&&/^\d{4}-\d\d-\d\d$/.test(o.flag.date)))bad.push(`${f}: ${o.name}: its flag needs why and a date`)}
    {const named=new Set(snd.flatMap(e=>e.files||[]));for(const x of fs.readdirSync('assets/sound'))if(!['sources.json','README.md'].includes(x)&&!named.has(x))bad.push(`assets/sound/${x} has no record in ${f}`)}
    for(const u in perUnit)if(perUnit[u]>400000)bad.push(`${f}: ${u} sounds total ${perUnit[u]} bytes, over the 400KB per-unit cap`);
    if(total>25000000)bad.push(`${f}: sounds total ${total} bytes, over the 25MB cap for assets/sound`);
    for(const e of snd){for(const k of['name','source','sourceSite','sourceId','accessed','author','licence','licenceUrl','changed','commercial','saleNote'])if(!e[k])bad.push(`${f}: ${e.name||'an entry'} has no ${k}`);if(e.commercial&&!['clear','credit-required','reverify-before-sale'].includes(e.commercial))bad.push(`${f}: ${e.name}: commercial ${e.commercial} is not clear, credit-required or reverify-before-sale`);if(e.licence&&!LICENCES[e.licence])bad.push(`${f}: ${e.name}: licence ${e.licence} is not one we have approved`);if(e.licence?.startsWith('CC BY')&&!e.credit)bad.push(`${f}: ${e.name}: CC BY needs a credit`);if(e.source&&!/^https:\/\/\S+\.\S+\/\S+/.test(e.source))bad.push(`${f}: ${e.name} needs the full address of its source page`);list.push({name:e.name,files:(e.files||[]).map(x=>'assets/sound/'+x),source:e.source,author:e.author,licence:e.licence,changed:e.changed})}}}
  return{list,bad}}
export function page(list){const used=[...new Set(list.map(e=>e.licence))];const files=f=>f.length>4?`${f.slice(0,3).map(x=>'`'+x+'`').join('<br>')}<br>and ${f.length-3} more`:f.map(x=>/^assets/.test(x)?'`'+x+'`':x).join('<br>');
  return`# Where our assets come from

Everything in the game that we did not make in our own code. **Don't edit this file:** it is written by \`npm run sources\` from \`assets/map/*/sources.json\` , \`assets/props/*/prop.json\`, \`assets/ui/ui.json\` and \`assets/surfaces/surfaces.json\`.

Units and everything else built in code are our own work and are not listed. For everything we have to use again, see [CATALOGUE.md](CATALOGUE.md).

## What each licence allows

| Licence | Can we sell the game? | Can the files be public? | Credit needed? | Remember |
|---|---|---|---|---|
${used.map(u=>{const l=LICENCES[u]||{};return`| ${l.url?`[${u}](${l.url})`:u} | ${l.sell||'?'} | ${l.open||'?'} | ${l.credit||'?'} | ${l.note||'?'} |`}).join('\n')}

This is our reading of the licences, not legal advice.

## The list

| Asset | Made by | Licence | Source | What we changed | Files |
|---|---|---|---|---|---|
${list.map(e=>`| ${cell(e.name)} | ${cell(e.author)} | ${e.licence} | ${String(e.source).split(' ').map((u,i,a)=>`[${e.licence==='AI output'?'terms':'page'}${a.length>1?' '+(i+1):''}](${u})`).join(', ')} | ${cell(e.changed)} | ${files(e.files)} |`).join('\n')}
`}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const{list,bad}=collect(),own=await lists();for(const f in own.files)fs.writeFileSync(f,own.files[f]); // first, because the rest reads assets/index.js
  fs.writeFileSync('ASSETS.md',page(list));const c=await(await import('./catalogue.mjs')).catalogue();fs.writeFileSync('CATALOGUE.md',c.page);fs.writeFileSync('wiki/units.json',await(await import('./wiki.mjs')).units());bad.push(...own.bad,...c.bad);bad.forEach(b=>console.log('FAIL '+b));console.log(`ASSETS.md: ${list.length} assets. CATALOGUE.md, wiki/units.json, assets/index.js and the README tables written`);process.exit(bad.length?1:0)}
