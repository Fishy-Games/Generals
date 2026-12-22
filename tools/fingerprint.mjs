// A short code for exactly how a unit looks. Renders store it, so the checker can tell when they are out of date.
import crypto from 'crypto';import fs from 'fs';
// the shared code that changes how every unit looks
const LOOK=['core/world.js','core/parts.js'];
export function fingerprint(u){const h=crypto.createHash('sha256');for(const f of LOOK)h.update(fs.readFileSync(f));
  u.root.updateMatrixWorld(true);u.root.traverse(o=>{h.update(o.name+o.matrix.elements.map(v=>v.toFixed(5)).join());if(!o.isMesh)return;for(const k of['position','normal','color','aP','uv','skinIndex','skinWeight']){const a=o.geometry.attributes[k]?.array;if(a)h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength))}});
  for(const c of u.clips||[])for(const t of c.tracks)h.update(t.name).update(Buffer.from(t.values.buffer));
  return h.digest('hex').slice(0,16)}
// enough of a browser canvas to build a unit in Node. made: every canvas asked for, with what was drawn on it
export function fakeCanvas(made=[]){globalThis.document={createElement:()=>{const c={width:0,height:0,drawn:[]};const g=new Proxy({},{get:(t,k)=>k in t?t[k]:(...a)=>{c.drawn.push([k,...a])},set:(t,k,v)=>(t[k]=v,c.drawn.push([k,v]),true)});c.getContext=()=>g;made.push(c);return c}};return made}
