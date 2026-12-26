// The approved generated props on the Dry River map. and the wrecks from dress.js. Copies share one model: mid.glb close to, light.glb further off (both made from prop.glb by tools/la-light.mjs), with prop.glb's own pictures (core/map/pictures.js)
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {PROPS as PLACED,height} from './land.js';
import {WRECKS} from './dress.js';
import {paintOf} from '../pictures.js';
const PROPS=[...PLACED,...WRECKS];
const NEAR=55,SLACK=8; // metres from the camera at which the full one takes over, and how far back before it goes again. A phone never draws the full one
// The first visit has little to wait for, so the closer shape and the pictures come when they can be seen (Proposed): the shape at FETCH metres,
// the pictures when the prop covers about 30 points of the screen, which is 40 times its size away. Until then it has the average colour of its pictures
const FETCH=140,SEEN=40;
// average colour, roughness and metal of the pictures, by how much of the light shape each spot covers
const PLAIN={'petrol-station':['#9d938b',.93,.01],'burnt-bus':['#6f6159',.88,.01],'burnt-car':['#5b4e47',.97,.01],'water-tower':['#8d7464',.91,.01],'shelled-house':['#a49485',.92,.01],'collapsed-house':['#9f9285',.91,.01],'truck-wreck':['#74594a',.93,.01],'army-lorry':['#5e5345',.94,.01],'burnt-tanker':['#483c35',.90,.02],'old-saloon':['#8a7865',.81,.01],'estate-car':['#7c6e62',.87,.01],'off-roader':['#605345',.89,.01],'farm-tractor':['#7f5a4a',.79,.01]};
export async function add({low,renderer}){const G=new THREE.Group(),loader=new GLTFLoader(),up=new THREE.Vector3(0,1,0),all=[],kinds=[];
  const at=(id,n)=>new URL(`../../../assets/props/${id}/${n}.glb`,import.meta.url).href,model=async(id,n)=>{const o=(await loader.loadAsync(at(id,n))).scene;let m;o.updateMatrixWorld(true);o.traverse(x=>x.isMesh&&(m=x));return{o,m}};
  // stands a copy at each place of this kind
  const put=(K,{m},key)=>{for(const a of K.all){const o=new THREE.Mesh(m.geometry,K.mat);o.name='prop:'+a.p.name;o.matrixAutoUpdate=false;o.matrix.multiplyMatrices(a.at,m.matrixWorld);o.castShadow=o.receiveShadow=true;o.visible=key==='l';G.add(o);a[key]=o}};
  // asked once. If the line fails, the prop stays as it was and is asked for again later
  const once=(K,what,get)=>{if(K[what]||performance.now()<K.later)return;K[what]=get().catch(e=>{console.warn(`prop ${K.id}, ${what} not yet:`,e.message||e);K[what]=null;K.later=performance.now()+5000})};
  const paint=K=>once(K,'paint',async()=>{const mat=await paintOf(at(K.id,'prop'),loader);for(const k of['map','normalMap','roughnessMap'])if(mat[k])mat[k].anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());K.mat=mat;for(const a of K.all)for(const o of[a.f,a.l])if(o)o.material=mat});
  const shape=K=>once(K,'shape',async()=>put(K,await model(K.id,'mid'),'f'));
  await Promise.all([...new Set(PROPS.map(p=>p.id))].map(async id=>{try{const light=await model(id,'light'),[color,roughness,metalness]=PLAIN[id]||['#7a6a5c',.9,0],box=new THREE.Box3().setFromObject(light.o).getSize(new THREE.Vector3()),q=Math.max(1,Math.min(box.x,box.z)*.4),K={id,all:[],mat:new THREE.MeshStandardMaterial({color,roughness,metalness}),far:Math.max(box.x,box.y,box.z)*SEEN,later:0};
    for(const p of PROPS.filter(p=>p.id===id)){const lean=new THREE.Vector3(height(p.x-q,p.z)-height(p.x+q,p.z),2*q,height(p.x,p.z-q)-height(p.x,p.z+q)).normalize(),turn=new THREE.Quaternion().setFromUnitVectors(up,lean).multiply(new THREE.Quaternion().setFromAxisAngle(up,p.turn)),at=new THREE.Matrix4().compose(new THREE.Vector3(p.x,height(p.x,p.z)-.06,p.z),turn,new THREE.Vector3(1,1,1));
      const a={p,at,f:null,l:null,y:height(p.x,p.z)+box.y/2};K.all.push(a);all.push(a)}put(K,light,'l');kinds.push(K)}catch(e){console.warn(`prop ${id} left out:`,e)}}));
  const size=o=>o.geometry.index.count/3,stats=G.userData.stats={triangles:0,drawCalls:all.length},count=()=>stats.triangles=all.reduce((n,a)=>n+size(a.f?.visible?a.f:a.l),0);count();
  const from=(c,a)=>Math.hypot(c.position.x-a.p.x,c.position.y-a.y,c.position.z-a.p.z);
  G.userData.update=c=>{let changed=false;for(const K of kinds){if(K.paint&&(low||K.shape))continue;const d=Math.min(...K.all.map(a=>from(c,a)));if(d<K.far)paint(K);if(!low&&d<FETCH)shape(K)}
    for(const a of all){if(!a.f)continue;const near=from(c,a)<NEAR+(a.f.visible?SLACK:0);if(near!==a.f.visible){a.f.visible=near;a.l.visible=!near;changed=true}}if(changed)count();return changed};
  return G}
