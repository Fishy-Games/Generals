// Builds CATALOGUE.md: everything we already have that can be used again, so nobody brings in something new without looking here first.
// Written by npm run sources from the asset records and the code itself. Where each outside asset came from is in ASSETS.md
import fs from 'fs';import path from 'path';import {readGlb,inspect} from './propfile.mjs';import {MADE,stale} from './pictures.mjs';
const read=f=>fs.readFileSync(f,'utf8').replace(/\r/g,''),json=f=>JSON.parse(read(f)),words=s=>s.replace(/([a-z])([A-Z0-9])/g,'$1 $2').replace(/_/g,' ').toLowerCase(),cap=s=>s[0].toUpperCase()+s.slice(1);
const TOWN={house:'Houses',shop:'Shop with shutters',flats:'Block of flats',garage:'Garage',warehouse:'Warehouse',school:'School',farmhouse:'Farmhouse',barn:'Barn'};
const table=(head,rows)=>`| ${head.join(' | ')} |\n|${head.map(()=>'---').join('|')}|\n${rows.map(r=>`| ${r.map(c=>String(c).replace(/\|/g,'/')).join(' | ')} |`).join('\n')}`;
export async function catalogue(){const bad=[],{LANDMARKS,PLOTS}=await import('../core/map/land.js'),{PROPS}=await import('../assets/props/index.js'),LA=await import('../core/map/la/land.js'),RIVER=[...(await import('../core/map/river/land.js')).PROPS,...(await import('../core/map/river/dress.js')).WRECKS],{UNITS}=await import('../assets/index.js');
  const site='https://fishy-games.github.io/Generals/';
  // one-off generated pieces
  const props=fs.readdirSync('assets/props',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort().map(id=>{const m=json(`assets/props/${id}/prop.json`),g=inspect(fs.readFileSync(`assets/props/${id}/prop.glb`)),where=[LANDMARKS.some(l=>l.id===id)&&`[the map](${site}map.html#${id})`,LA.PLACES.some(p=>p.id===id&&p.kind==='model')&&`[the LA map](${site}la.html#${id})`,RIVER.some(p=>p.id===id)&&`[the Dry River map](${site}river.html)`,PROPS.some(p=>p.id===id)&&'the unit viewer'].filter(Boolean);
    return{house:!!m.building,row:[fs.existsSync(`docs/${id}.jpg`)?`<img src="docs/${id}.jpg" width="160"> `:'',`${m.name}<br>\`${id}\``,`${g.size.x.toFixed(1)} × ${g.size.z.toFixed(1)} × ${g.size.y.toFixed(1)} m`,g.tris.toLocaleString('en'),where.join(', ')||'**Not used yet**']}});
  // outside pictures and models, by what they are
  const area=a=>json(`assets/map/${a}/sources.json`),link=e=>`[${cap(words(e.name))}](${e.source})`,onlyPicture=e=>/^(Pictures|Only its)/.test(e.changed),clutter=area('clutter');
  const pieces=[...new Set(readGlb(fs.readFileSync('assets/map/clutter/pieces.glb')).j.nodes.map(n=>n.name.replace(/_(near|far)$/,'')))],code=read('core/map/clutter.js'),idle=pieces.filter(n=>!new RegExp(`\\b${n}\\b`).test(code));
  // modelled in code
  const shapes=read('core/map/clutter-shapes.js'),kinds=[...shapes.slice(shapes.indexOf('KINDS=()=>({'),shapes.indexOf('export const FAR')).matchAll(/(\w+):\[/g)].map(m=>m[1]);for(const k of kinds)if(!MADE[k])bad.push(`tools/catalogue.mjs: give the street piece ${k} a plain name`.replace('catalogue.mjs','pictures.mjs'));
  for(const k of stale())bad.push(`docs/catalogue/${k}.jpg no longer matches the pieces it shows (npm run pictures)`);
  const types=[...new Set(PLOTS.map(p=>p.kind))];for(const k of types)if(!TOWN[k])bad.push(`tools/catalogue.mjs: give the building type ${k} a plain name`);
  const lines=read('core/base.js').split('\n'),HELP=['shade','mix','still','onWall','dice','torus','line','surface','hinged'],shared=lines.flatMap((l,i)=>{const m=l.match(/^export (?:function|const) (\w+)(?:\(|=\()/);if(!m||HELP.includes(m[1]))return[];const c=lines[i-1]?.match(/^\/\/ (?!-)(.+)/);return[[cap(words(m[1])),`\`${m[1]}\``,c?cap(c[1]):'']]});
  const units=await Promise.all(Object.values(UNITS).map(async l=>(await l()).meta)),side=f=>units.filter(m=>m.faction===f&&m.kind!=='building').map(m=>`[${m.name}](assets/${m.faction}/${m.id})`).join(', ');
  const list=l=>l.map(link).join(', ');
  const page=`# What we already have

Look here **before** bringing in or generating anything new. **Don't edit this file:** it is written by \`npm run sources\`, and its picture sheets by \`npm run pictures\`. Where each outside asset came from, and its licence, is in [ASSETS.md](ASSETS.md).

## Buildings and landmarks made from model files

One model each, ready to place again anywhere on the map with a line in \`core/map/land.js\`.

${table(['','Piece','Size','Triangles','Used in'],[...props.filter(p=>p.house),...props.filter(p=>!p.house)].map(p=>p.row))}

## Town buildings built in code

In \`core/map/buildings-types.js\`. Each comes in three states: normal, damaged and ruined.

${table(['Type','On the map now'],types.map(k=>[TOWN[k],PLOTS.filter(p=>p.kind===k).length+': '+[...new Set(PLOTS.filter(p=>p.kind===k).map(p=>p.state))].join(', ')]))}

## Street pieces

![Every street piece, with its name and size](docs/catalogue/street.jpg)

**Modelled in code** (\`core/map/clutter-shapes.js\`): ${kinds.map(k=>MADE[k]||k).join(', ')}.

**Farm pieces in code** (\`core/map/river/farm.js\`): Dry-stone wall (whole and low), post and wire fence, split-rail fence, board fence, roofing-sheet fence, steel field gate, round hay bale.

**From outside, free** (\`assets/map/clutter/pieces.glb\`): ${list(clutter.filter(e=>!onlyPicture(e)))}.

${idle.length?`**Not used on the map yet:** ${idle.join(', ')}.`:'Every one of these is already used on the map.'}

## Plants, trees and dead wood

![Every plant, with its name and size](docs/catalogue/plants.jpg)

In \`assets/map/plants/\`: ${list(area('plants'))}. The olive, cypress and other trees on the map are made from these parts.

## Surfaces

![Every surface, with its name and where it is used](docs/catalogue/surfaces.jpg)

**Ground:** ${list(area('ground'))}.

**Walls, roofs and floors:** ${list(area('buildings'))}.

**On small pieces:** ${list(clutter.filter(onlyPicture))}.

## Military base pieces built in code

In \`core/base.js\`, for buildings that players use. Call one by the name in the middle column.

${table(['Piece','Name in code','What it is'],shared)}

## Units

Listed so their parts can be reused through \`core/\`, never copied from one unit to another.

- **USA:** ${side('usa')}
- **Russia:** ${side('russia')}
`;return{page,bad}}
