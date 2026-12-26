// Makes the lighter copies of a damaged, destroyed or half-built unit that the battle draws, and keeps them beside the unit.
//   npm run looks                  every unit that has versions
//   npm run looks -- m1a2-abrams   one unit
import fs from 'fs';import zlib from 'zlib';import {pathToFileURL} from 'url';
import {fakeCanvas,fingerprint} from './fingerprint.mjs';
import {UNITS} from '../assets/index.js';
import {pieces,MOST} from '../core/game/army.js';
import {gearParts} from '../core/game/gear.js';
import {lighter,again,join} from '../core/map/la/lighter.js';
import {pack,fileOf,DETAIL} from '../core/game/looks.js';
import {TYPES} from '../core/game/rules.js';
import {prepare} from '../core/game/buggy-view.js';
// all versions of a unit, new each time
export const all=V=>Object.values(V).map(f=>f());
// a vehicle that isn't in the battle yet, such as an ambulance, is made ready like the troop carrier
export const typeOf=id=>Object.keys(TYPES).find(t=>TYPES[t].ids?.includes(id));
export async function make(id){const unit=await UNITS[id](),{meta}=unit,type=typeOf(id)||'carrier',V=await unit.versions(),look=fingerprint(all(V)),most=MOST[type]||MOST.house;
  for(const name in V){const u=V[name]();if(TYPES[type].buggy&&u.turret)prepare(u);const ps=pieces({...u,moving:meta.kind==='building'?u.doors:u.moving},type),size=p=>p.parts.reduce((n,q)=>n+q.list.position.length/9,0),sum=ps.reduce((n,p)=>n+size(p),0),shapes=[];
    ps.forEach((p,piece)=>DETAIL.forEach((k,level)=>{const far=level===2,n=most[far?1:0]*k*(p.share||size(p)/sum);
      // the far copy is made from the near one
      if(level===0)p.near=lighter(p.parts,Math.max(120,n));
      const made=level===0?p.near:lighter(far?again(p.near):p.parts,Math.max(120,n));p.copies??=[];p.copies[level]=[made,p.gear?gearParts(u,far?1:0,level===1):[]]}));
    ps.forEach((p,piece)=>p.copies.forEach(([made,gear],level)=>{for(const q of join(made,gear))shapes.push({piece,level,geometry:q.geometry,material:q.material})}));
    const list=ps.map(p=>({turret:p.turret,door:p.door,pivot:p.turret?p.pivot.toArray().map(v=>+v.toFixed(4)):undefined,
      // what still opens and shuts: a ramp, wheels that fold away, a truck's load that comes and goes
      // what goes round, and doors that slide
      ...(p.axis&&!p.turret?{axis:p.axis.toArray(),speed:p.speed,pace:p.pace,wide:p.wide&&+p.wide.toFixed(2),pivot:p.pivot.toArray().map(v=>+v.toFixed(4))}:{}),shut:p.shut,
      load:p.load,slot:p.slot,chain:p.chain?.map(({h:{axis,limits,moves,slide},pivot,axis:a})=>({h:{axis,limits,moves,slide},pivot,axis:a}))}));
    const data=zlib.gzipSync(pack({look,pieces:list,rise:u.rise},shapes),{level:9}),f=`assets/${meta.faction}/${id}/${fileOf(name)}`;fs.writeFileSync(f,data);
    console.log(`${f}: ${DETAIL.map((_,l)=>shapes.filter(s=>s.level===l).reduce((n,s)=>n+s.geometry.index.count/3,0)).join(', ')} triangles, ${Math.round(data.length/1024)} kB`)}}
if(import.meta.url===pathToFileURL(process.argv[1]).href){fakeCanvas();const only=process.argv[2];if(only&&!UNITS[only])throw Error(`no unit called ${only}`);for(const id of only?[only]:Object.keys(UNITS))if((await UNITS[id]()).versions)await make(id)}
