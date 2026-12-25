// Gathers every unit's own rules and sizes into wiki/units.json, so the wiki can show and search them without loading any models.
// Run by npm run sources. npm run check fails when it is out of date. The battle's numbers are not copied: the wiki reads core/game/data.js itself.
import fs from 'fs';import {metas,twinOf} from './lists.mjs';
const read=f=>fs.readFileSync(f,'utf8').replace(/\r/g,'');
// a RULES.md into sections: {title, text: [paragraphs], lists: [[items]], tables: [{head, rows}]}
export function parse(md){const out=[];let s=null,t=null,l=null,p=null;const stop=()=>{t=l=p=null};
  for(const line of md.split('\n')){if(/^# /.test(line))continue;if(/^#{2,4} /.test(line)){s={title:line.replace(/^#+ /,''),parts:[]};out.push(s);stop();continue}
    s||(s={title:'',parts:[]},out.push(s));if(!line.trim()){stop();continue}
    if(/^\|/.test(line)){const c=line.replace(/^\||\|\s*$/g,'').split('|').map(x=>x.trim());if(!t){t={head:c,rows:[]};s.parts.push(t)}else if(!c.every(x=>/^:?-+:?$/.test(x)))t.rows.push(c);continue}t=null;
    if(/^\s*([-*]|\d+\.) /.test(line)){const x=line.replace(/^\s*([-*]|\d+\.) /,'');if(!l){l={list:[]};s.parts.push(l)}l.list.push(x);p=null;continue}
    if(l&&/^\s+/.test(line)){l.list[l.list.length-1]+=' '+line.trim();continue}l=null;
    if(!p){p={text:line.trim()};s.parts.push(p)}else p.text+=' '+line.trim()}
  return out.filter(s=>s.parts.length)}
export async function units(){const{UNITS}=await import('../assets/index.js'),all=await metas(),out={};
  for(const id in UNITS){const{meta:m}=await UNITS[id](),f=`assets/${m.faction}/${id}/RULES.md`;if(!fs.existsSync(f))continue;out[id]={name:m.name,side:m.faction,kind:m.kind,twin:twinOf(all,id),size:m.size||{},squad:m.squad||1,known:m.known||[],...(m.versions?{versions:m.versions}:{}),sources:m.sources||[],rules:parse(read(f)).filter(s=>!/^Still to do/.test(s.title))};out[id].rules.forEach(s=>s.parts=s.parts.filter(p=>!/^(Read \[AGENTS|\*\*Status)/.test(p.text||'')));out[id].rules=out[id].rules.filter(s=>s.parts.length)}
  return JSON.stringify(out,null,0).replace(/("[a-z0-9-]+":\{"name")/g,'\n$1')+'\n'}
