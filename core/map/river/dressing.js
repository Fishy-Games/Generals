// Draws what dress.js sets out, with the LA map's method (core/map/la/dressing-street.js)
import * as THREE from 'three';
import {POLE} from '../la/dressing-shapes.js';
import {street} from '../la/dressing-street.js';
import {THINGS,WIRES} from './dress.js';
import {shapes,WIDE} from './farm.js';
import {height} from './land.js';
export async function add(ctx){const lie=(x,z,r)=>({y:height(x,z),nx:(height(x-r,z)-height(x+r,z))/(2*r),ny:1,nz:(height(x,z-r)-height(x,z+r))/(2*r)});
  const S=await street({...ctx,shapes:shapes(),wide:WIDE},{lie}),put=THINGS.map(({k,x,z,...o})=>S.put(k,x,z,o)),tops=t=>POLE.arms.flatMap(([y,zs])=>zs.map(q=>new THREE.Vector3(.12,y+.15,q).applyMatrix4(t.m)));
  for(const[a,b]of WIRES){const p=tops(put[a]),q=tops(put[b]);p.forEach((v,i)=>S.wires.push([v,q[i],v.distanceTo(q[i])*.026]))}
  const G=S.finish(),near=G.userData.count,stats=G.userData.stats={triangles:0,drawCalls:0},update=G.userData.update;G.userData.update=c=>{const changed=update(c);Object.assign(stats,near(c));return changed};return G}
