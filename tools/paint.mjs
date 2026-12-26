// Units in a battle that share a shader must be painted by the same text. npm run check runs it. Alone: node tools/paint.mjs
import * as THREE from 'three';
import {fakeCanvas} from './fingerprint.mjs';import {UNITS} from '../assets/index.js';import {steady} from '../core/map/la/lighter.js';
import {pathToFileURL} from 'node:url';
export async function test(){fakeCanvas();const er=[],by=new Map(),values=new Map(),T=THREE.ShaderLib.standard;
  for(const id in UNITS){const u=await UNITS[id](),built=u.meta.kind==='infantry'?u.build(1):u.build(),paints=new Set();built.root.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))if(m.vertexColors&&m.onBeforeCompile)paints.add(m)});
    for(const m of paints){steady(m);const s={uniforms:{},vertexShader:T.vertexShader,fragmentShader:T.fragmentShader};m.onBeforeCompile(s);const key=m.customProgramCacheKey(),text=s.vertexShader+s.fragmentShader,first=by.get(key);
      if(!first)by.set(key,{text,id});else if(first.text!==text)er.push(`${id} and ${first.id} share a shader, but their paint differs`);
      const v=s.uniforms.uUnit?.value;if(v)values.set(id,v)}}
  // the running gear's shade and the dust are each unit's own
  for(const[id,v]of values){const{meta}=await UNITS[id](),want=[...meta.shelter,meta.dust??1];if(v.toArray().some((x,i)=>Math.abs(x-want[i])>.001))er.push(`${id}: painted with ${v.toArray().join(', ')} and not ${want.join(', ')}`)}
  if(!values.size)er.push('no unit has its own dust and shade: core/map/la/lighter.js no longer matches core/world.js');
  return er}
if(import.meta.url===pathToFileURL(process.argv[1]).href){const er=await test();console.log(er.length?er.join('\n'):'ok');process.exit(er.length?1:0)}
