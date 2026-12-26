// A short code for exactly how a unit looks. Renders store it, so the checker can tell when they are out of date.
import crypto from 'crypto';import fs from 'fs';import {FILES} from '../core/surface.js';
// the shared code that changes how every unit looks
const LOOK=['core/world.js','core/parts.js'];
// and what else changes the look of a building with surface sheets
const SHEETS=()=>['core/surface.js',...FILES.filter(f=>!f.includes('-low')).map(f=>'assets/surfaces/'+f)];
// the clips the still pictures are taken in. A new or changed movement elsewhere only makes the movements sheet out of date
const STILL=['aim','idle','crouch'];
// us: the unit, or one of each kind of soldier in a mixed team. still: leave out movements the still pictures don't show.
// The code has two parts. The first is exact: names, counts and the shared code. The second is a row of weighed sums of every measurement.
// Computers and versions of Node differ in the last digit of a sine, so the sums are compared with a little room. Moving a single corner by 5 mm still shows
const SUMS=16;
export function fingerprint(us,still=false){const h=crypto.createHash('sha256'),sum=new Float64Array(SUMS);let n=0;for(const f of LOOK)h.update(fs.readFileSync(f,'utf8').replace(/\r/g,''));
  // the part behind the point is taken with floor: %1 gives the same number, but took most of the time of the check of a unit
  const add=a=>{for(let i=0;i<a.length;i++){const w=n*.6180339887498949;sum[n%SUMS]+=a[i]*(.5+(w-Math.floor(w)));n++}};
  for(const u of[us].flat()){u.root.updateMatrixWorld(true);u.root.traverse(o=>{h.update(o.name);add(o.matrix.elements);if(!o.isMesh)return;for(const k of['position','normal','color','aP','uv','skinIndex','skinWeight']){const a=o.geometry.attributes[k]?.array;if(a){h.update(k+a.length);add(a)}}});
  for(const c of u.clips||[])if(!still||STILL.includes(c.name))for(const t of c.tracks){h.update(t.name+t.values.length);add(t.values)}}
  if([us].flat().some(u=>u.sheets))for(const f of SHEETS())h.update(f.endsWith('.js')?fs.readFileSync(f,'utf8').replace(/\r/g,''):fs.readFileSync(f));
  // an aircraft with the smooth skin
  if([us].flat().some(u=>u.skin))h.update(fs.readFileSync('core/skin.js','utf8').replace(/\r/g,''));
  return h.digest('hex').slice(0,12)+' '+[...sum].map(v=>+v.toFixed(3)).join(' ')}
export const ROOM=.004;
// do two codes show the same unit?
export function same(a,b){if(typeof a!=='string'||typeof b!=='string')return false;const[x,...p]=a.split(' '),[y,...q]=b.split(' ');return x===y&&p.length===SUMS&&q.length===SUMS&&p.every((v,i)=>Math.abs(v-q[i])<=ROOM)}
// one of each kind of soldier in the unit, leader first. Most units have only one kind
export const members=({meta,build})=>(meta.roles||['']).map((r,i)=>[r,i+1]).filter(([r],i,a)=>a.findIndex(x=>x[0]===r)===i).map(([,n])=>n===1?build():build(n));
// enough of a browser canvas to build a unit in Node. made: every canvas asked for, with what was drawn on it
export function fakeCanvas(made=[]){globalThis.document={createElement:()=>{const c={width:0,height:0,drawn:[]};const g=new Proxy({},{get:(t,k)=>k in t?t[k]:(...a)=>{c.drawn.push([k,...a])},set:(t,k,v)=>(t[k]=v,c.drawn.push([k,v]),true)});c.getContext=()=>g;made.push(c);return c}};return made}
