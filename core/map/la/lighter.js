// Makes lighter copies of a unit for large scenes, with the simplifier that comes with three.js: it takes away the corners that change the shape least.
// Where that can't run, every corner is snapped to a grid and triangles that collapse are dropped. The unit's own code stays the original
import * as THREE from 'three';
import {MeshoptSimplifier as Best} from 'three/addons/libs/meshopt_simplifier.module.js';
let careful=false;if(Best.supported)await Best.ready.then(()=>careful=true,()=>{});
const KEEP=[['position',3],['normal',3],['color',3],['aP',4]];
// On a part thinner than a pixel, edge smoothing reads the paint's values from just outside the part, where they can run to thousands, and one pixel flashes.
// Hold them in range. The last value goes above 1 on purpose: it says where each pouch's camouflage starts. This belongs in core/world.js, like core/calm.js: move it there the next time every unit's renders are renewed
const steadied=new WeakSet();
// core/world.js writes a unit's road dust and the shaded band of its running gear into the shader's text, where three.js can't see them, so units
// shared one shader and got each other's. Here they become values of each paint, and one shader still serves them all. This belongs in core/world.js too
const BAND=/smoothstep\(([\d.]+),\1-\.51,abs\(vO\.z\)\)\*smoothstep\(([\d.]+),\2-\.6,vO\.y\)/,DUST=/(\*\.16\*|,0\.,\.92\)\*)([\d.]+)(?=\)?;)/g;
function ownValues(s){const f=s.fragmentShader,band=f.match(BAND);if(!band)return;const dust=[...f.matchAll(DUST)];
  if(dust.length!==2){console.warn('core/map/la/lighter.js no longer matches the dust in core/world.js');return}
  s.uniforms.uUnit={value:new THREE.Vector3(+band[1],+band[2],+dust[0][2])};
  s.fragmentShader=f.replace('uniform sampler2D uN;','uniform sampler2D uN;uniform vec3 uUnit;').replace(BAND,'smoothstep(uUnit.x,uUnit.x-.51,abs(vO.z))*smoothstep(uUnit.y,uUnit.y-.6,vO.y)').replace(DUST,'$1uUnit.z')}
// whatever else is written into the text, such as a side's camouflage, has to be part of the key
function mark(m){const T=THREE.ShaderLib.standard,s={uniforms:{},vertexShader:T.vertexShader,fragmentShader:T.fragmentShader};m.onBeforeCompile(s);
  const text=s.vertexShader+s.fragmentShader;let h=0;for(let i=0;i<text.length;i++)h=Math.imul(h,31)+text.charCodeAt(i)|0;return h}
export function steady(m){if(steadied.has(m)||!m.onBeforeCompile||!m.vertexColors)return m;steadied.add(m);if(m.userData.edge)m.userData.edge.value=0;const first=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=(s,r)=>{first.call(m,s,r);if(!s.vertexShader.includes('varying vec4 vA;'))return;ownValues(s);s.vertexShader=s.vertexShader.replace('varying vec4 vA;','varying vec4 vAraw;').replace('vA=aP;','vAraw=aP;');
    s.fragmentShader=s.fragmentShader.replace('varying vec4 vA;','varying vec4 vAraw;\n#define vA clamp(vAraw,vec4(0.),vec4(1.,1.,1.,64.))\n').replaceAll('diffuseColor.rgb=k;','diffuseColor.rgb=clamp(k,0.,1.);')};
  const tag=mark(m);m.customProgramCacheKey=()=>'steady'+key+tag;return m}
// room for so many corners, in compact arrays: ordinary lists took hundreds of megabytes while loading, too much for a phone
const room=n=>Object.fromEntries(KEEP.map(([name,s])=>[name,new Float32Array(n*s)]));
const seen=(o,root)=>{for(let p=o;p&&p!==root.parent;p=p.parent)if(!p.visible)return false;return true};
// a mirrored part has its triangles the wrong way round, and would show black from outside. from, to: corners in the list
export const turnOver=(L,from=0,to=L.position.length/3)=>{for(let i=from;i<to;i+=3)for(const[name,s]of KEEP)for(let e=0;e<s;e++){const a=(i+1)*s+e,b=a+s,t=L[name][a];L[name][a]=L[name][b];L[name][b]=t}};
// one flat list of corners for each paint, in the unit's own space. Soldiers are frozen in the pose they stand in
export function flatten(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map(),v=new THREE.Vector3(),n=new THREE.Vector3();
  const list=[],many=o=>(o.geometry.index||o.geometry.attributes.position).count*(o.isInstancedMesh?o.count:1);root.traverse(o=>{if(o.isMesh&&seen(o,root)&&o.geometry.attributes.aP){list.push(o);by.set(o.material,(by.get(o.material)||0)+many(o))}});for(const[m,n]of by)by.set(m,{...room(n),at:0});
  list.forEach(o=>{const g=o.geometry,A=g.attributes,ix=g.index,count=ix?ix.count:A.position.count,L=by.get(o.material);if(o.isSkinnedMesh)o.skeleton.update();
    for(let c=0;c<(o.isInstancedMesh?o.count:1);c++){const M=inv.clone().multiply(o.matrixWorld);if(o.isInstancedMesh){const q=new THREE.Matrix4();o.getMatrixAt(c,q);M.multiply(q)}const N=new THREE.Matrix3().getNormalMatrix(M),from=L.at;
      for(let k=0;k<count;k++){const i=ix?ix.getX(k):k;v.fromBufferAttribute(A.position,i);n.fromBufferAttribute(A.normal,i);
        if(o.isSkinnedMesh){const t=v.clone().addScaledVector(n,.01);o.applyBoneTransform(i,v);o.applyBoneTransform(i,t);n.copy(t.sub(v))}
        v.applyMatrix4(M);n.applyMatrix3(N).normalize();const e=L.at++;L.position.set([v.x,v.y,v.z],e*3);L.normal.set([n.x,n.y,n.z],e*3);L.color.set([A.color.getX(i),A.color.getY(i),A.color.getZ(i)],e*3);L.aP.set([A.aP.getX(i),A.aP.getY(i),A.aP.getZ(i),A.aP.getW(i)],e*4)}if(M.determinant()<0)turnOver(L,from,L.at)}});
  return[...by].map(([material,list])=>({material,list}))}
function snap(L,cell){const P=L.position,N=L.normal,count=P.length/3,cells=new Map(),sum=[],num=[],of=new Int32Array(count);
  for(let i=0;i<count;i++){const k=(Math.round(P[i*3]/cell)+2048)*16777216+(Math.round(P[i*3+1]/cell)+2048)*4096+Math.round(P[i*3+2]/cell)+2048;let c=cells.get(k);if(c===undefined){cells.set(k,c=num.length);num.push(0);sum.push(0,0,0)}of[i]=c;num[c]++;for(let q=0;q<3;q++)sum[c*3+q]+=P[i*3+q]}
  // corners are shared only within one kind of paint, or camouflage next to plain kit shows its white base colour
  const verts=new Map(),out={position:[],normal:[],color:[],aP:[]},index=[],had=new Set();let made=0;
  for(let i=0;i<count;i+=3){const a=of[i],b=of[i+1],c=of[i+2];if(a===b||b===c||a===c)continue;const id=[];
    for(let q=0;q<3;q++){const j=i+q,x=N[j*3],y=N[j*3+1],z=N[j*3+2],ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z),side=ax>=ay&&ax>=az?(x>0?0:1):ay>=az?(y>0?2:3):z>0?4:5,key=(of[j]*6+side)*1024+Math.min(1023,Math.round(L.aP[j*4+3]*16));let w=verts.get(key);
      if(w===undefined){verts.set(key,w=made++);const o=of[j];out.position.push(sum[o*3]/num[o],sum[o*3+1]/num[o],sum[o*3+2]/num[o]);for(const[name,s]of KEEP.slice(1))for(let e=0;e<s;e++)out[name].push(L[name][j*s+e])}id.push(w)}
    const low=Math.min(a,b,c),key=low===a?`${a},${b},${c}`:low===b?`${b},${c},${a}`:`${c},${a},${b}`;if(had.has(key))continue;had.add(key);index.push(...id)}
  return{out,index}}
// takes corners away one at a time, the least missed first. Corners stay where they were, so wheels stay round and plates stay flat
// paint: how much a change of colour counts, for stripes and markings that must not smear. 0 leaves colour out
function trim(L,most,paint=0){const P=L.position,N=L.normal,count=P.length/3,verts=new Map(),out={position:[],normal:[],color:[],aP:[]},ix=new Uint32Array(count);let made=0;
  for(let i=0;i<count;i++){const key=`${Math.round(P[i*3]*2000)},${Math.round(P[i*3+1]*2000)},${Math.round(P[i*3+2]*2000)},${Math.round(N[i*3]*6)},${Math.round(N[i*3+1]*6)},${Math.round(N[i*3+2]*6)},${Math.round(L.aP[i*4+3]*16)}`+(paint?[0,1,2].map(e=>','+Math.round(L.color[i*3+e]*24)).join(''):'');let v=verts.get(key);
    if(v===undefined){verts.set(key,v=made++);for(const[name,s]of KEEP)for(let e=0;e<s;e++)out[name].push(L[name][i*s+e])}ix[i]=v}
  const pos=new Float32Array(out.position),nor=new Float32Array(out.normal),n=paint?6:3,look=paint?new Float32Array(made*6):nor;let index=ix;if(paint)for(let i=0;i<made;i++)for(let e=0;e<3;e++){look[i*6+e]=nor[i*3+e];look[i*6+3+e]=Math.sqrt(Math.max(0,out.color[i*3+e]))}
  if(count/3>most){[index]=Best.simplifyWithAttributes(ix,pos,3,look,n,[.35,.35,.35,...(paint?[paint,paint,paint]:[])],null,Math.floor(most)*3,1,['Prune','Permissive']);if(index.length>most*3.6)[index]=Best.simplifySloppy(index,pos,3,null,Math.floor(most)*3,1)}
  // keep only the corners still in use
  const now=new Map(),used={position:[],normal:[],color:[],aP:[]},end=[];for(const v of index){let w=now.get(v);if(w===undefined){now.set(v,w=now.size);for(const[name,s]of KEEP)for(let e=0;e<s;e++)used[name].push(out[name][v*s+e])}end.push(w)}
  return{out:used,index:end}}
// a grid that keeps every paint together within `most` triangles. Triangles left fall with the square of the grid size, so a few steps get there
export function lighter(parts,most,paint=0){let cell=Math.sqrt(700/most)*.3,best=null,size=0;const all=parts.reduce((n,p)=>n+p.list.position.length/9,0);
  if(careful){best=parts.map(p=>({material:p.material,...trim(p.list,most*(p.list.position.length/9)/all,paint)}))}
  else for(let k=0;k<7;k++){const r=parts.map(p=>({material:p.material,...snap(p.list,cell)})),n=r.reduce((s,p)=>s+p.index.length/3,0);if(n<=most&&n>size){best=r;size=n;if(n>most*.78||all<=most&&cell<.004)break}cell*=Math.max(.45,Math.min(2.2,Math.sqrt(n/most)*(n>most?1.07:1.04)))}
  return(best||[]).filter(p=>p.index.length).map(p=>{const g=new THREE.BufferGeometry();for(const[name,s]of KEEP)g.setAttribute(name,new THREE.Float32BufferAttribute(p.out[name],s));g.setIndex(p.index);
    // a merged corner can carry the shine of glass over a whole panel, which sparkles from far away: keep far copies matt
    const q=g.attributes.aP;for(let i=0;i<q.count;i++){q.setY(i,Math.max(.55,q.getY(i)));q.setZ(i,Math.min(.35,q.getZ(i)))};return{material:p.material,geometry:g,list:p.out,index:p.index}})}
// puts ready-made corners in with a lighter copy, so they are drawn together
export const join=(made,extra)=>{for(const e of extra){const p=made.find(p=>p.material===e.material),n=e.list.position.length/3;if(!p){const g=new THREE.BufferGeometry();for(const[name,s]of KEEP)g.setAttribute(name,new THREE.Float32BufferAttribute(e.list[name],s));g.setIndex([...Array(n).keys()]);made.push({material:e.material,geometry:g});continue}
  const g=p.geometry,from=g.attributes.position.count,ix=Array.from(g.index.array);for(const[name,s]of KEEP){const a=g.attributes[name].array,o=new Float32Array(a.length+n*s);o.set(a);o.set(e.list[name],a.length);g.setAttribute(name,new THREE.BufferAttribute(o,s))}for(let i=0;i<n;i++)ix.push(from+i);g.setIndex(ix)}return made};
// the same corners written out one by one again, to make the next lighter copy from this one
export const again=parts=>parts.map(p=>{const list=room(p.index.length);for(const[name,s]of KEEP)p.index.forEach((i,k)=>{for(let e=0;e<s;e++)list[name][k*s+e]=p.list[name][i*s+e]});return{material:p.material,list}});
