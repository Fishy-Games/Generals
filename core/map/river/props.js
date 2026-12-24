// The approved generated props on the Dry River map. and the wrecks from dress.js. Copies share one model: mid.glb close to, light.glb further off (both made from prop.glb by tools/la-light.mjs), with prop.glb's own pictures
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {PROPS as PLACED,height} from './land.js';
import {WRECKS} from './dress.js';
const PROPS=[...PLACED,...WRECKS];
const NEAR=55,SLACK=8; // metres from the camera at which the full one takes over, and how far back before it goes again. A phone never draws the full one
export async function add({low,renderer}){const G=new THREE.Group(),loader=new GLTFLoader(),up=new THREE.Vector3(0,1,0),all=[];
  const model=async(id,n)=>{const o=(await loader.loadAsync(new URL(`../../../assets/props/${id}/${n}.glb`,import.meta.url).href)).scene;let m;o.updateMatrixWorld(true);o.traverse(x=>x.isMesh&&(m=x));return{o,m}};
  await Promise.all([...new Set(PROPS.map(p=>p.id))].map(async id=>{try{const[full,mid,light]=await Promise.all([model(id,'prop'),model(id,'mid'),model(id,'light')]),mat=full.m.material,box=new THREE.Box3().setFromObject(full.o).getSize(new THREE.Vector3()),q=Math.max(1,Math.min(box.x,box.z)*.4);
    for(const k of['map','normalMap','roughnessMap'])if(mat[k])mat[k].anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    for(const p of PROPS.filter(p=>p.id===id)){const lean=new THREE.Vector3(height(p.x-q,p.z)-height(p.x+q,p.z),2*q,height(p.x,p.z-q)-height(p.x,p.z+q)).normalize(),turn=new THREE.Quaternion().setFromUnitVectors(up,lean).multiply(new THREE.Quaternion().setFromAxisAngle(up,p.turn)),at=new THREE.Matrix4().compose(new THREE.Vector3(p.x,height(p.x,p.z)-.06,p.z),turn,new THREE.Vector3(1,1,1));
      const put=({m})=>{const o=new THREE.Mesh(m.geometry,mat);o.name='prop:'+p.name;o.matrixAutoUpdate=false;o.matrix.multiplyMatrices(at,m.matrixWorld);o.castShadow=o.receiveShadow=true;G.add(o);return o},f=low?null:put(mid),l=put(light);if(f)f.visible=false;all.push({p,f,l,y:height(p.x,p.z)+box.y/2})}}catch(e){console.warn(`prop ${id} left out:`,e)}}));
  const size=o=>o.geometry.index.count/3,stats=G.userData.stats={triangles:0,drawCalls:all.length},count=()=>stats.triangles=all.reduce((n,a)=>n+size(a.f?.visible?a.f:a.l),0);count();
  G.userData.update=c=>{let changed=false;for(const a of all){if(!a.f)continue;const near=Math.hypot(c.position.x-a.p.x,c.position.y-a.y,c.position.z-a.p.z)<NEAR+(a.f.visible?SLACK:0);if(near!==a.f.visible){a.f.visible=near;a.l.visible=!near;changed=true}}if(changed)count();return changed};
  return G}
