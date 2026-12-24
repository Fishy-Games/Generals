// A short code for exactly how a unit looks. Renders store it, so the checker can tell when they are out of date.
import crypto from 'crypto';import fs from 'fs';import {FILES} from '../core/surface.js';
// the shared code that changes how every unit looks
const LOOK=['core/world.js','core/parts.js'];
// and what else changes the look of a building with surface sheets
const SHEETS=()=>['core/surface.js',...FILES.filter(f=>!f.includes('-low')).map(f=>'assets/surfaces/'+f)];
// the clips the still pictures are taken in. A new or changed movement elsewhere only makes the movements sheet out of date
const STILL=['aim','idle','crouch'];
// us: the unit, or one of each kind of soldier in a mixed team. still: leave out movements the still pictures don't show
export function fingerprint(us,still=false){const h=crypto.createHash('sha256');for(const f of LOOK)h.update(fs.readFileSync(f));
  for(const u of[us].flat()){u.root.updateMatrixWorld(true);u.root.traverse(o=>{h.update(o.name+o.matrix.elements.map(v=>v.toFixed(5)).join());if(!o.isMesh)return;for(const k of['position','normal','color','aP','uv','skinIndex','skinWeight']){const a=o.geometry.attributes[k]?.array;if(a)h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength))}});
  for(const c of u.clips||[])if(!still||STILL.includes(c.name))for(const t of c.tracks)h.update(t.name).update(Buffer.from(t.values.buffer))}
  if([us].flat().some(u=>u.sheets))for(const f of SHEETS())h.update(fs.readFileSync(f));
  return h.digest('hex').slice(0,16)}
// one of each kind of soldier in the unit, leader first. Most units have only one kind
export const members=({meta,build})=>(meta.roles||['']).map((r,i)=>[r,i+1]).filter(([r],i,a)=>a.findIndex(x=>x[0]===r)===i).map(([,n])=>n===1?build():build(n));
// enough of a browser canvas to build a unit in Node. made: every canvas asked for, with what was drawn on it
export function fakeCanvas(made=[]){globalThis.document={createElement:()=>{const c={width:0,height:0,drawn:[]};const g=new Proxy({},{get:(t,k)=>k in t?t[k]:(...a)=>{c.drawn.push([k,...a])},set:(t,k,v)=>(t[k]=v,c.drawn.push([k,v]),true)});c.getContext=()=>g;made.push(c);return c}};return made}
