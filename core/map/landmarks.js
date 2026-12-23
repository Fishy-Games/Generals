// The one-off generated pieces on the map, from assets/props. See "Generated props" in AGENTS.md
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {LANDMARKS,READY,height,trackTurn} from './land.js';
const small=async(tex,max)=>{const i=tex.image;if(!i||Math.max(i.width,i.height)<=max)return;const k=max/Math.max(i.width,i.height),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);i.close?.();tex.image=c;tex.needsUpdate=true};
export async function add({low,renderer}){const g=new THREE.Group(),loader=new GLTFLoader();let triangles=0;
  await Promise.all(LANDMARKS.filter(l=>READY.includes(l.id)).map(async l=>{try{const o=(await loader.loadAsync(new URL(`../../assets/props/${l.id}/prop.glb`,import.meta.url).href)).scene,hold=new THREE.Group();hold.name='landmark:'+l.id;hold.add(o);
    const s=new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()),yaw=trackTurn(l.along)-l.turn*Math.PI/180,q=Math.max(1,Math.min(s.x,s.z)*.4),up=new THREE.Vector3(height(l.x-q,l.z)-height(l.x+q,l.z),2*q,height(l.x,l.z-q)-height(l.x,l.z+q)).normalize();
    hold.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),up).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw));hold.position.set(l.x,height(l.x,l.z)-.06,l.z);
    const jobs=[];o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;for(const k of['map','normalMap','roughnessMap']){const t=m.material[k];if(!t)continue;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(low)jobs.push(small(t,512))}});await Promise.all(jobs);g.add(hold)}catch(e){console.warn(`landmark ${l.id} left out:`,e)}}));
  g.userData.stats={triangles,drawCalls:g.children.length};return g}
