// Draws the LA map's vehicles, street furniture and rubble. Far pieces are joined into three meshes for each 180 m square, by how far off they still matter, so squares out of view cost nothing.
// Pieces near the camera step out of those meshes and are drawn as fuller copies. The method is the one in core/map/clutter.js
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KINDS,FAR,NEAR_AT} from '../clutter-shapes.js';
import {sheet,settle,vehicles,furniture} from './dressing-shapes.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),UP=V(0,1,0),CELL=180,FEW=/^(sedan|hatch|suv|pickup|van|bus|heap|board|bagwall)/; // what still shows from 340 m up
const ones=(g,n,k)=>{if(!g.attributes[n])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*k).fill(1),k));return g};
// ctx.shapes: a map's own kinds, as [near, far, metres at which the near one takes over]. ctx.wide: the ones that still show from high up
export async function street(ctx,P){
  const{low=false,base}=ctx,group=new THREE.Group();group.name='street';
  const img=f=>new THREE.ImageLoader().loadAsync(base+'clutter/'+f),[color,normal,arm,pieces]=await Promise.all([img('atlas-color.webp'),img('atlas-normal.webp'),img('atlas-arm.webp'),new GLTFLoader().loadAsync(base+'clutter/pieces.glb')]);
  const S=sheet(color,normal,arm,low),near={},far={},reach={};
  const kinds=KINDS();for(const k in kinds)[near[k],far[k],reach[k]]=[...kinds[k].slice(0,2).map(g=>settle(g)),kinds[k][2]];
  pieces.scene.traverse(o=>{if(!o.isMesh)return;const[k,l]=o.name.split('_'),g=o.geometry,T=g.attributes.uv;for(let i=0;i<T.count;i++)T.setY(i,1-T.getY(i));(l==='near'?near:far)[k]=settle(g)});
  for(const k in FAR)far[k]=settle(FAR[k]);Object.assign(reach,NEAR_AT);
  for(const set of[vehicles(),furniture(low),ctx.shapes||{}])for(const k in set)[near[k],far[k],reach[k]]=set[k];
  far.hedgehog=far.hedgehogFar;for(const s of[near,far])delete s.hedgehogFar;
  for(const s of[near,far])for(const k in s){ones(s[k],'color',3);ones(s[k],'aPaint',1)}
  const skin=()=>new THREE.MeshStandardMaterial({map:S.map,normalMap:S.nor,roughnessMap:S.arm,metalnessMap:S.arm,aoMap:S.arm,roughness:1,metalness:1,vertexColors:true});

  // ---- the record of what stands where. y is given for things on the freeway, otherwise the ground decides
  const things=[],Q=new THREE.Quaternion(),Q2=new THREE.Quaternion();
  const put=(k,x,z,{turn=0,size=1,shape,tip,lift=0,y,tint=[1,1,1],big=false,flat=true,r=.4}={})=>{const g=P.lie(x,z,r),up=y===undefined&&flat?V(g.nx,g.ny,g.nz).normalize():UP,p=V(x,y??g.y,z).addScaledVector(up,lift);Q.setFromUnitVectors(UP,up).multiply(Q2.setFromAxisAngle(UP,turn));if(tip)Q.multiply(Q2.setFromEuler(new THREE.Euler(...tip)));
    const t={k,p,tint,big,m:new THREE.Matrix4().compose(p,Q,shape?V(...shape).multiplyScalar(size):V(size,size,size))};things.push(t);return t};
  const wires=[]; // [from, to, drop]

  function finish(){
    const mat=skin();mat.onBeforeCompile=s=>{s.vertexShader='attribute float aPaint;\n'+s.vertexShader.replace('#include <color_vertex>','vColor=vec4(color*mix(vec3(1.),instanceColor.rgb,aPaint),1.);')};mat.customProgramCacheKey=()=>'la-street-near';
    const farMat=skin();farMat.color.setScalar(255/150); // colours in the joined meshes are stored at 150 for full strength, so tints may brighten too
    const mesh=(g,m,name)=>{const o=new THREE.Mesh(g,m);o.name=name;o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;group.add(o);return o};
    const squares=new Map(),nm=new THREE.Matrix3(),v=V();for(const t of things){const i=Math.floor(t.p.x/CELL),j=Math.floor(t.p.z/CELL),size=t.big?FEW.test(t.k)||ctx.wide?.includes(t.k)?2:1:0,key=`${i},${j},${size}`;if(!squares.has(key))squares.set(key,{list:[],size,box:new THREE.Box3()});squares.get(key).list.push(t)}
    for(const[key,q]of squares){let nv=0,ni=0;for(const t of q.list){const g=far[t.k];nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
      const p=new Float32Array(nv*3),n=new Int8Array(nv*4),uv=new Uint16Array(nv*2),col=new Uint8Array(nv*4),idx=new Uint32Array(ni);let a=0,b=0;
      for(const t of q.list){const g=far[t.k],A=g.attributes,I=g.index,c=I?I.count:A.position.count,N=A.position.count;nm.getNormalMatrix(t.m);
        for(let i=0;i<N;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(t.m).toArray(p,(a+i)*3);v.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize();n[(a+i)*4]=v.x*127;n[(a+i)*4+1]=v.y*127;n[(a+i)*4+2]=v.z*127;uv[(a+i)*2]=Math.max(0,Math.min(1,A.uv.getX(i)))*65535;uv[(a+i)*2+1]=Math.max(0,Math.min(1,A.uv.getY(i)))*65535;const m=A.aPaint.getX(i);for(let e=0;e<3;e++)col[(a+i)*4+e]=Math.min(255,A.color.getComponent(i,e)*(1+(t.tint[e]-1)*m)*150)}
        t.idx=new Uint32Array(c);for(let i=0;i<c;i++)t.idx[i]=a+(I?I.getX(i):i);t.from=b;t.home=q;idx.set(t.idx,b);a+=N;b+=c}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,4,true));g.setAttribute('uv',new THREE.BufferAttribute(uv,2,true));g.setAttribute('color',new THREE.BufferAttribute(col,4,true));g.setIndex(new THREE.BufferAttribute(idx,1));g.index.setUsage(THREE.DynamicDrawUsage);g.computeBoundingSphere();g.computeBoundingBox();q.box.copy(g.boundingBox);q.mesh=mesh(g,farMat,['small ','posts ','large '][q.size]+key)}
    // power lines, joined for each square. Too thin to see from high up, so they are only drawn within reach
    const lines=new Map();for(const w of wires){const key=Math.floor(w[0].x/CELL)+','+Math.floor(w[0].z/CELL);(lines.get(key)||lines.set(key,[]).get(key)).push(w)}
    const black=new THREE.MeshStandardMaterial({color:'#1d1b19',roughness:.8}),spans=[];
    // far wires are drawn a little thicker, so they stay lines and don't break into dots
    black.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normal*clamp(distance(position,cameraPosition)*.0004-.02,0.,.06);')};for(const l of lines.values()){const p=[],n=[],ix=[],seg=low?6:10;for(const[a,b,drop]of l){const along=V().subVectors(b,a).normalize(),side=V().crossVectors(along,UP).normalize(),up=V().crossVectors(side,along);for(let j=0;j<=seg;j++){const t=j/seg,c=a.clone().lerp(b,t);c.y-=drop*4*t*(1-t);for(let i=0;i<3;i++){const e=i/3*6.2832,d=side.clone().multiplyScalar(Math.cos(e)).addScaledVector(up,Math.sin(e));p.push(c.x+d.x*.02,c.y+d.y*.02,c.z+d.z*.02);n.push(d.x,d.y,d.z);if(j){const o=p.length/3-1,k=o-i+(i+1)%3;ix.push(o-3,k-3,k,o-3,k,o)}}}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);g.computeBoundingSphere();g.computeBoundingBox();const o=mesh(g,black,'power lines');o.castShadow=!low;spans.push({box:g.boundingBox,mesh:o})}
    const by={};for(const t of things)(by[t.k]??=[]).push(t);for(const k in by){const o=by[k].mesh=new THREE.InstancedMesh(near[k],mat,Math.min(by[k].length,low?60:260));o.name='near '+k;o.castShadow=o.receiveShadow=true;o.count=0;o.visible=false;o.setColorAt(0,new THREE.Color(1,1,1));group.add(o)}

    const last=V(1e9,0,0),eye=V(),c3=new THREE.Color(),kf=low?.35:1,SMALL=low?60:150,POSTS=low?250:345,WIRE=low?90:175;let first=true;
    // from the street, buildings hide what is far off. The higher the camera, the further squares are drawn
    group.userData.update=camera=>{camera.getWorldPosition(eye);if(!first&&eye.distanceToSquared(last)<2.2)return false;const leap=first||eye.distanceTo(last)>8;first=false;last.copy(eye);let changed=false;const dirty=new Set(),redo=new Set();
      const sight=(low?190:400)+Math.max(0,eye.y-20)*2.4;for(const q of squares.values()){const d=q.box.distanceToPoint(eye),on=d<[SMALL,Math.min(sight,POSTS),sight][q.size];if(q.mesh.visible!==on){q.mesh.visible=on;changed=true}
        const cast=d<(low?240:385);if(q.mesh.castShadow!==cast){q.mesh.castShadow=cast;changed=true} // far blocks throw no shadow. On a phone zoomed right out only the palms do
        if(d>82&&!q.lit)continue;let lit=false;for(const t of q.list){const want=on&&t.p.distanceTo(eye)<reach[t.k]*kf+(t.on?1.5:0);if(want)lit=true;if(want!==!!t.on){t.on=want;dirty.add(q);redo.add(t.k)}}q.lit=lit}
      for(const s of spans){const on=s.box.distanceToPoint(eye)<WIRE;if(s.mesh.visible!==on){s.mesh.visible=on;changed=true}}
      for(const k of redo){const o=by[k].mesh,cap=o.instanceMatrix.count;let n=0;for(const t of by[k]){if(!t.on)continue;if(n>=cap){t.on=false;continue}o.setMatrixAt(n,t.m);o.setColorAt(n,c3.setRGB(...t.tint));n++}o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;if(n)o.computeBoundingSphere()}
      for(const q of dirty){const ix=q.mesh.geometry.index;for(const t of q.list)if(!!t.on!==!!t.out){t.out=t.on;if(t.on)ix.array.fill(0,t.from,t.from+t.idx.length);else ix.array.set(t.idx,t.from)}ix.needsUpdate=true}
      return changed||leap&&dirty.size>0};
    const tri=g=>(g.index?g.index.count:g.attributes.position.count)/3;
    const F=new THREE.Frustum(),PV=new THREE.Matrix4();
    group.userData.count=cam=>{F.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));let triangles=0,drawCalls=0;group.traverse(o=>{if(!o.isMesh||!o.visible||!F.intersectsObject(o))return;drawCalls++;triangles+=tri(o.geometry)*(o.isInstancedMesh?o.count:1)});return{triangles:Math.round(triangles),drawCalls}};
    group.userData.kinds=Object.fromEntries(Object.entries(by).map(([k,l])=>[k,[l.length,tri(near[k]),tri(far[k])]]));group.userData.mb=S.mb;return group}
  return{put,things,wires,finish}}
