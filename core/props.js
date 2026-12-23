// Puts the props in assets/props on the map. They load after the scene is up, and one that fails to load is left out
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {H,HEAD} from './world.js';
import {PROPS} from '../assets/props/index.js';
const c=Math.cos(HEAD),s=Math.sin(HEAD);
// the track bends, so follow it: the same curve as roadD in core/world.js
export const spot=(along,across)=>{const d=across+9*(1-Math.cos(along/46));return[along*c-d*s,along*s+d*c]};
// clear: [half length, half width] round the centre that must stay empty, such as a building's cleared ground
export async function addProps(scene,clear,done){
  const loader=new GLTFLoader(),files={},none=new THREE.Matrix4().makeScale(0,0,0),m=new THREE.Matrix4(),v=new THREE.Vector3();
  await Promise.all(PROPS.map(async p=>{try{
    const src=await(files[p.id]??=loader.loadAsync(new URL(`../assets/props/${p.id}/prop.glb`,import.meta.url).href)),o=new THREE.Group();o.name='prop:'+p.id;o.add(src.scene.clone());o.updateMatrixWorld(true);
    const size=new THREE.Box3().setFromObject(o,true).getSize(new THREE.Vector3()),r=Math.hypot(size.x,size.z)/2;if(Math.abs(p.along)<clear[0]+r&&Math.abs(p.across)<clear[1]+r)return;
    const[x,z]=spot(p.along,p.across),q=r*.6,up=new THREE.Vector3(H(x-q,z)-H(x+q,z),2*q,H(x,z-q)-H(x,z+q)).normalize();
    // lie on the slope, and settle a little into the dirt
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),up).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),p.turn*Math.PI/180-HEAD));o.position.set(x,H(x,z)-.05,z);
    o.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});scene.add(o);o.updateMatrixWorld(true);
    // take away the plants and stones inside it
    const inv=o.matrixWorld.clone().invert();scene.traverse(i=>{if(!i.isInstancedMesh)return;let hit=0;for(let k=0;k<i.count;k++){i.getMatrixAt(k,m);v.setFromMatrixPosition(m).applyMatrix4(i.matrixWorld).applyMatrix4(inv);if(Math.abs(v.x)<size.x/2+.05&&Math.abs(v.z)<size.z/2+.05&&v.y<size.y){i.setMatrixAt(k,none);hit=1}}if(hit)i.instanceMatrix.needsUpdate=true});
    done()}catch(e){console.warn(`prop ${p.id} left out:`,e)}}))}
