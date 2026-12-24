// The five famous places, made as generated buildings: assets/props/<id>. See "Buildings from model files" in AGENTS.md
// Each comes in three weights with the same pictures: prop.glb close to, middle.glb and light.glb further off (tools/la-light.mjs)
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {PLACES,WAITING,height} from './land.js';
// the generator paints for a grey studio. This brings each one down to the dusty stone and plaster of the streets around it
const TONE={'city-hall':'#d6cbb7','union-station':'#d6cbb7',observatory:'#d6cbb7',diner:'#ddd3c2'};
// metres from the camera to the building's edge at which each weight takes over. A phone never draws the full one
const NEAR={high:[45,220],low:[0,150]},SLACK=12; // slack: how far back past the line before it changes again, so it doesn't flicker
const twice=async(load,...a)=>{try{return await load(...a,'')}catch{return await load(...a,'?again='+Date.now())}};
const small=(t,max)=>{const i=t.image;if(!i||Math.max(i.width,i.height)<=max)return;const k=max/Math.max(i.width,i.height),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);i.close?.();t.image=c;t.needsUpdate=true};
// the ground slopes and a building doesn't: concrete under it down into the ground, with steps all round where the gap is tall enough to need them
function plinth(p,s,mat){const c=Math.abs(Math.cos(p.turn*Math.PI/180)),d=Math.abs(Math.sin(p.turn*Math.PI/180)),hx=(s.x*c+s.z*d)/2,hz=(s.x*d+s.z*c)/2;let lo=1e9,hi=-1e9;for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){const h=height(p.x+(i/4-1)*(hx+1),p.z+(j/4-1)*(hz+1));lo=Math.min(lo,h);hi=Math.max(hi,h)}
  const g=new THREE.Group(),top=hi+.04,steps=Math.max(1,Math.ceil((top-lo)/.17));for(let i=0;i<Math.min(steps,8);i++){const w=(hx+.12+i*.32)*2,l=(hz+.12+i*.32)*2,y=top-.015-i*.17,t=y-lo+1.2,b=new THREE.BoxGeometry(w,t,l),u=b.attributes.uv,n=b.attributes.normal,q=b.attributes.position;for(let k=0;k<u.count;k++){const a=Math.abs(n.getX(k))>.5?q.getZ(k):q.getX(k),v=Math.abs(n.getY(k))>.5?q.getZ(k):q.getY(k);u.setXY(k,a/4,v/4)}
    const m=new THREE.Mesh(b,mat);m.position.set(p.x,y-t/2,p.z);m.receiveShadow=true;g.add(m)}
  return{g,top}}
export async function add({low,renderer,base}){const ready=PLACES.filter(p=>p.kind==='model'&&!WAITING.includes(p.id));if(!ready.length){const g=new THREE.Group();g.userData.stats={triangles:0,drawCalls:0,textureMB:0};return g}
  const g=new THREE.Group(),loader=new GLTFLoader(),spots=[],near=NEAR[low?'low':'high'],smooth=Math.min(8,renderer.capabilities.getMaxAnisotropy());let bytes=0;
  const model=(id,n)=>twice(async again=>(await loader.loadAsync(new URL(`../../../assets/props/${id}/${n}.glb${again}`,import.meta.url).href)).scene);
  const tex=await twice(again=>new THREE.TextureLoader().loadAsync(base+'buildings/concrete_c.webp'+again)).catch(()=>null);if(tex){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=smooth}
  const concrete=new THREE.MeshStandardMaterial({color:tex?'#cbbda6':'#8f8371',map:tex,roughness:.95});
  await Promise.all(ready.map(async p=>{try{
    const got=await Promise.all(['prop','middle','light'].map(n=>model(p.id,n))),mesh=got.map(o=>{let m;o.traverse(x=>x.isMesh&&(m=x));return m}),mat=mesh[0].material,hold=new THREE.Group();hold.name='landmark:'+p.id;if(TONE[p.id])mat.color.set(TONE[p.id]);
    for(const k of['map','normalMap','roughnessMap','metalnessMap','aoMap']){const t=mat[k];if(!t)continue;t.anisotropy=smooth;if(low)small(t,k==='map'?1024:512)}
    for(const t of new Set(['map','normalMap','roughnessMap','metalnessMap'].map(k=>mat[k]).filter(Boolean)))bytes+=t.image.width*t.image.height*4*4/3;
    const size=new THREE.Box3().setFromObject(got[0]).getSize(new THREE.Vector3()),{g:foot,top}=plinth(p,size,concrete);hold.position.set(p.x,top,p.z);hold.rotation.y=p.turn*Math.PI/180;
    mesh.forEach((m,i)=>{m.material=mat;m.castShadow=m.receiveShadow=true;m.visible=i===2;if(low&&!i)m.geometry.dispose();else hold.add(got[i])});
    g.add(hold,foot);spots.push({p,mesh,now:2,r:[size.x/2,size.y/2,size.z/2],y:top+size.y/2,t:p.turn*Math.PI/180})}catch(e){console.warn(`landmark ${p.id} left out:`,e)}}));
  if(!spots.length)throw Error('none of the landmarks loaded');
  const tri=m=>m.geometry.index.count/3;
  g.userData.update=camera=>{let changed=false;for(const s of spots){const dx=camera.position.x-s.p.x,dz=camera.position.z-s.p.z,c=Math.cos(s.t),n=Math.sin(s.t),d=Math.hypot(Math.max(0,Math.abs(dx*c-dz*n)-s.r[0]),Math.max(0,Math.abs(camera.position.y-s.y)-s.r[1]),Math.max(0,Math.abs(dx*n+dz*c)-s.r[2]));
      const pick=near.reduce((k,e,i)=>k<2?k:d<e+(s.now<=i?SLACK:0)?i:2,2);if(pick!==s.now){s.mesh[s.now].visible=false;s.mesh[pick].visible=true;s.now=pick;changed=true}}
    g.userData.stats.triangles=spots.reduce((n,s)=>n+tri(s.mesh[s.now]),0);return changed};
  g.userData.stats={triangles:spots.reduce((n,s)=>n+tri(s.mesh[2]),0),drawCalls:g.children.length,textureMB:Math.round(bytes/1e6)};return g}
