// What war and daily life leave lying about: the checkpoint, the street barricade, rubble, yards, garden walls, poles and wires.
// One picture sheet serves every piece. Far pieces are joined into a few large meshes; pieces near the camera are swapped for fuller copies
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptSimplifier} from 'three/addons/libs/meshopt_simplifier.module.js';
import {PLOTS,CRATERS,LANDMARKS,height,cover,spot,town,trackTurn} from './land.js';
import {Shape,KINDS,FAR,NEAR_AT,POLE,at as cellAt,hash} from './clutter-shapes.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),UP=V(0,1,0),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export const LANE=2.75; // half width of the road that always stays open for a tank

export async function add(ctx){
  const{low=false,renderer,base,uT={value:0}}=ctx,group=new THREE.Group();group.name='clutter';
  let seed=90210;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},reseed=n=>{seed=Math.round(n*1013)|0},R=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];

  // ---- pictures and shapes
  const picture=async(file,color)=>{const i=await new THREE.ImageLoader().loadAsync(base+'clutter/'+file);let src=i;if(low){src=document.createElement('canvas');src.width=i.width/2;src.height=i.height/2;src.getContext('2d').drawImage(i,0,0,src.width,src.height)}
    const t=new THREE.Texture(src);t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;if(color)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;t.userData.mb=src.width*src.height*4*1.333/1048576;return t};
  const prop=id=>new GLTFLoader().loadAsync(base+`../props/${id}/prop.glb`).catch(e=>{console.warn(`prop ${id} left out:`,e);return null});
  const[map,nor,arm,pieces,truck,ruin]=await Promise.all([picture('atlas-color.webp',true),picture('atlas-normal.webp'),picture('atlas-arm.webp'),new GLTFLoader().loadAsync(base+'clutter/pieces.glb'),prop('truck-wreck'),prop('ruined-wall')]);
  const skin=()=>new THREE.MeshStandardMaterial({map,normalMap:nor,aoMap:arm,roughnessMap:arm,metalnessMap:arm,roughness:1,metalness:1,vertexColors:true}),mat=skin();
  const kinds=KINDS(),near={},far={},reach={};for(const k in kinds)[near[k],far[k],reach[k]]=kinds[k];
  pieces.scene.traverse(o=>{if(!o.isMesh)return;const[k,l]=o.name.split('_'),g=o.geometry,T=g.attributes.uv;for(let i=0;i<T.count;i++)T.setY(i,1-T.getY(i));if(!g.attributes.color)g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));(l==='near'?near:far)[k]=g});
  Object.assign(far,FAR);Object.assign(reach,NEAR_AT);
  const foot={};for(const k in near){near[k].computeBoundingBox();const b=near[k].boundingBox;foot[k]=[b.max.x-b.min.x,b.max.z-b.min.z,b.max.y]}

  // ---- where things may stand
  const outside=(a,b)=>{let o=99;for(const p of PLOTS)o=Math.min(o,Math.hypot(Math.max(Math.abs(a-p.along)-p.long/2,0),Math.max(Math.abs(b-p.across)-p.wide/2,0)));return o};
  const clear=(x,z,r,small)=>{const[a,b]=town(x,z);if(Math.abs(b)<LANE+r||Math.hypot(x,z)<22+r||outside(a,b)<Math.min(r,.95)+.05)return false;for(const l of LANDMARKS)if(Math.hypot(x-l.x,z-l.z)<l.r+(small?0:r))return false;return true};
  const things=[],busy=[],taken=(x,z,r)=>busy.some(b=>Math.hypot(x-b[0],z-b[1])<r+b[2]);const refused=[];
  const lie=(x,z,r)=>{const a=height(x-r,z),b=height(x+r,z),c=height(x,z-r),d=height(x,z+r);return{y:Math.min(height(x,z),(a+b+c+d)/4),up:V(a-b,2*r,c-d).normalize()}};
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion();
  // one piece on the ground at map x, z. turn: about up. tip: a further lean as Euler angles. lift: height above the ground
  function put(k,x,z,{turn=0,size=1,tip,lift=0,sink=.02,tint,r=Math.max(foot[k][0],foot[k][1])*size*.45,force=false,shape}={}){
    if(!force&&!clear(x,z,Math.min(r,.9),/^lump|block/.test(k))){refused.push([k,...town(x,z).map(Math.round)]);return false}
    const g=lie(x,z,Math.max(.12,r));Q.setFromUnitVectors(UP,g.up).multiply(Q2.setFromAxisAngle(UP,turn));if(tip)Q.multiply(Q2.setFromEuler(new THREE.Euler(...tip)));
    if(/^lump/.test(k))sink=.03+size*.1;const p=V(x,g.y-sink,z).addScaledVector(g.up,lift);things.push({k,m:new THREE.Matrix4().compose(p,Q,shape?V(...shape).multiplyScalar(size):V(size,size,size)),p,tint:tint||[1,1,1]});return true}
  // a small scene has its own frame: u along the track, v to the right, both in metres from (along, across)
  const scene=(along,across,turn=0)=>{const t=trackTurn(along),c=Math.cos(turn),s=Math.sin(turn);const f=(k,u,v,o={})=>{const[x,z]=spot(along+u*c-v*s,across+u*s+v*c);return put(k,x,z,{...o,turn:t-turn+(o.turn||0)})};f.hold=(u,v,r)=>{const[x,z]=spot(along+u*c-v*s,across+u*s+v*c);busy.push([x,z,r])};return f};
  const shade=(a=.8,b=1.1)=>{const k=R(a,b);return[k,k*R(.96,1.02),k*R(.9,1.02)]},CHAR=()=>{const k=R(.22,.4);return[k,k*.92,k*.86]};
  const stackTyres=(s,u,v,n,tint)=>{for(let i=0;i<n;i++)s('tyre',u+R(-.05,.05),v+R(-.05,.05),{tip:[Math.PI/2,0,0],lift:.085+i*.168,turn:R(0,6),tint:tint?tint():shade(.8,1.2),r:.3})};
  const crates=(s,u,v,k,n,turn=0)=>{const h={oldmil:.27,woodmil:.43,crate:.34,carton:.33,pcrate:.25}[k];for(let i=0;i<n;i++)s(k,u+R(-.04,.04),v+R(-.04,.04),{turn:turn+R(-.12,.12),lift:i*h,tint:shade(.85,1.15),r:.4})};
  const drum=()=>pick(['barrel1','barrel3','barrel3','barrel2']),faded=()=>pick([[1,1,1],[.85,.8,.7],[1.15,1,.8],[.7,.72,.62],[1.05,.8,.62]]);
  // wall of sandbags along a curve given in the scene's frame, each course laid across the joints of the one below
  const bags=(s,pts,courses)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],0,p[1]))),L=c.getLength(),n=Math.max(2,Math.round(L/.58));for(let j=0;j<courses;j++)for(let i=0;i<n-(j%2);i++){const t=(i+.5+(j%2)*.5)/n;if(j===courses-1&&rnd()<.22)continue;const p=c.getPointAt(t),d=c.getTangentAt(t),k=R(.86,1.12);s('sandbag',p.x+R(-.02,.02),p.z+R(-.025,.025),{turn:Math.atan2(-d.z,d.x)+R(-.08,.08),lift:j*.142,tint:[k,k*.97,k*.9],r:.24})}};

  const solid=new Shape(),sway=new Shape(); // one-off walls and heaps, and everything the wind moves

  // ---- checkpoint at the town entrance
  {const s=scene(30,0);
    for(const[u,v,t]of[[-3.6,3.55,.04],[-1.9,3.6,-.05],[-2.7,-3.6,.06],[-1,-3.55,-.03],[1.6,3.7,.1]])s('barrier',u,v,{turn:t,tint:shade(.95,1.1)});
    for(const[u,v,t]of[[.4,4.9,1.5],[.5,6.5,1.62],[-.3,-4.8,1.5],[-5.2,5.4,1.35],[-4.9,-5.6,1.8]])s('slab',u,v,{turn:t,tint:shade(.95,1.1)});
    for(const[u,v,t]of[[-6.3,3.9,.3],[-6.1,-4.1,1.2],[-6.4,-7.2,2],[-6,7.4,.8],[-4.4,8.8,2.5]])s('hedgehog',u,v,{turn:t,tint:shade(.8,1.05)});
    bags(s,[[-.2,4.6],[-1.5,4.8],[-2.2,5.9],[-1.6,7.1],[-.3,7.4]],6);bags(s,[[-1.2,-4.6],[-2.6,-4.8],[-3.3,-5.9],[-2.7,-7],[-1.6,-7.2]],5);
    crates(s,.1,6,'oldmil',2,1.4);s('ammo',-.7,5.3,{turn:.4});s('ammo',-.9,5.55,{turn:1.1});s('ammo',-.72,5.31,{turn:.9,lift:.17});s('jerry',-.2,6.9,{turn:.3});s('jerry',.05,6.95,{turn:.2});s('chair',-1.1,6.4,{turn:2,tint:[.8,.77,.7]});
    crates(s,-1.7,-6.1,'woodmil',1,.2);s('ammo',-1.9,-5.3,{turn:.4});s('barrel3',-.9,-6.1,{tint:[.8,.75,.65]});s('barrel1',1.5,5,{tint:[.7,.7,.7]});s('barrel3',2.1,5.2,{turn:2});stackTyres(s,-4,4.6,3);stackTyres(s,-3.9,-4.5,2);
    // guard post: timber legs, a tin roof and a table underneath
    const[x,z]=spot(32.6,6.9),t=trackTurn(32),c=Math.cos(t),d=Math.sin(t),W=(u,v)=>[x+u*c+v*d,z-u*d+v*c],top=height(x,z)+2.25;for(const[u,v]of[[-1.1,-.9],[1.1,-.9],[1.1,.9],[-1.1,.9]]){const[a,b]=W(u,v);solid.tube([[a,height(a,b)-.3,b],[a,top+.02-v*.12,b]],.055,6,'timber',[1,.93,.84])}
    for(const v of[-.9,.9]){const[a,b]=W(-1.35,v),[a2,b2]=W(1.35,v);solid.tube([[a,top-v*.12,b],[a2,top-v*.12,b2]],.045,5,'timber',[1,.93,.84])}
    for(const u of[-.95,-.1,.8]){const[a,b]=W(u,.02),n=V(d*.12,1,c*.12).normalize();Q.setFromUnitVectors(UP,n).multiply(Q2.setFromAxisAngle(UP,t));things.push({k:u<0?'sheet':'rustsheet',m:new THREE.Matrix4().compose(V(a,top+.05,b),Q,V(1,1,1.12)),p:V(a,top,b),tint:shade(.9,1)})}
    s('table',2.6,7.3,{turn:0,size:.62,tint:[.8,.75,.65]});s('chair',3.4,6.6,{turn:-1.3,tint:[.85,.8,.72]});s('pcrate',1.8,7.4,{tint:[.55,.6,.45]});s.hold(2.6,6.9,1.7);s.hold(-1.4,6,2);s.hold(-2.4,-6,2);
    // road gate, standing open
    const[gx,gz]=spot(31.2,3.6),gy=height(gx,gz),e=1.44,dir=V(Math.sin(t)*-Math.cos(e),Math.sin(e),-Math.cos(t)*Math.cos(e));for(const q of[-.09,.09])solid.box(.06,1.25,.06,gx+q*c,gy+.5,gz-q*d,'metal',{col:[.75,.78,.7],rot:[0,t,0]});
    const P=k=>V(gx,gy+1,gz).addScaledVector(dir,k);for(let i=0;i<10;i++)solid.tube([P(-.5+i*.55),P(.05+i*.55)],.045,7,'linen',i%2?[.62,.13,.1]:[.86,.83,.76],i===0||i===9);solid.box(.34,.3,.24,...P(-.6).toArray(),'concrete',{rot:[0,t,0]});}

  // ---- barricade across the street, open in the middle
  {const s=scene(76.5,0),wreck=[];
    for(const[u,v,t]of[[2.2,3.75,1.2],[1.5,5.1,1.7],[2.4,8.1,1.4]])s('slab',u,v,{turn:t,tint:shade()});s('barrier',.5,3.7,{turn:.5});s('barrier',-2.6,-3.7,{turn:.3});
    bags(s,[[2.9,3.3],[2.6,4.6],[3,6.1],[2.8,7.6]],4);for(const[u,v]of[[1.4,6.3],[.6,4.8],[1.2,7.5]])stackTyres(s,u,v,1+Math.floor(rnd()*3));s('sofa',.4,6.5,{turn:1.9,tint:[.75,.68,.58]});s('stove',1.9,7.05,{turn:.5,tip:[-1.45,0,0],lift:.3,tint:[.8,.74,.65]});
    s('hedgehog',-.8,3.95,{turn:1});s('hedgehog',4.2,4.1,{turn:2.3});s('hedgehog',-3.6,-4.6,{turn:.2});for(const[u,v,n]of[[-2.4,-5.2,3],[-3,-6.6,2],[2.1,-3.5,2],[2.2,-6.6,3]])stackTyres(s,u,v,n,rnd()<.4?CHAR:0);
    for(const[u,v]of[[-2.2,-7.3],[1.9,-4.6],[2.1,-5.4],[.2,8.1]])s(drum(),u,v,{tint:faded(),turn:R(0,6)});s('barrel3',3,-4.1,{tip:[Math.PI/2,0,0],lift:.3,turn:.6,tint:[.9,.7,.5],r:.35});s('barrel1',-1.6,5.4,{tip:[Math.PI/2,0,0],lift:.27,turn:2.1,tint:[.6,.55,.5],r:.35});
    for(let i=0;i<9;i++)s(pick(['plank','plank','sheet','rustsheet','pallet']),R(-3,4),(i%2?1:-1)*R(4.2,8),{turn:R(0,6),tip:[R(-.12,.12),0,R(-.1,.1)],lift:.04,tint:shade()});s('pallet',-.2,5.4,{tip:[1.15,0,0],lift:.5,turn:1.57});s('table',2.8,6.9,{tip:[1.6,0,0],lift:.45,turn:1.5,size:.8,tint:[.8,.75,.7]});
    s.hold(1.4,6,3);s.hold(0,-6,3.2)}

  // ---- the two approved props, reused
  const placed=[];const place=(src,id,along,across,turn,longest)=>{if(!src)return;const[x,z]=spot(along,across),m=new THREE.Box3().setFromObject(src.scene,true).getSize(V()),g=lie(x,z,Math.max(m.x,m.z)*.32);Q.setFromUnitVectors(UP,g.up).multiply(Q2.setFromAxisAngle(UP,trackTurn(along)+turn));placed.push({id,src,p:V(x,g.y-.05,z),m:new THREE.Matrix4().compose(V(x,g.y-.05,z),Q,V(1,1,1))});busy.push([x,z,Math.max(m.x,m.z)*.5+.2])};
  place(truck,'truck',76.6,-6,1.75);place(truck,'truck',40,26.1,.12);place(ruin,'ruin',89.6,-19.5,.5);place(ruin,'ruin',45.4,-31,-1.1);

  // ---- garage yard: fenced, with tyres, drums and scrap
  const wire=[],chain=(pts)=>{for(let i=0;i<pts.length-1;i++){const a=spot(...pts[i]),b=spot(...pts[i+1]),L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/2.5));for(let j=0;j<=n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;if(j||!i)put('post',x,z,{force:true,sink:0,r:.12});if(j){const w=a[0]+(b[0]-a[0])*(j-1)/n,q=a[1]+(b[1]-a[1])*(j-1)/n;wire.push([w,q,x,z])}}}};
  chain([[36,23.2],[36,28.6],[42.6,28.6]]);chain([[45.8,28.6],[50.8,28.6],[50.8,23.2]]);
  {const s=scene(43,25.5);for(const[u,v,n]of[[-6.3,2.4,4],[-5.5,2.45,5],[-4.7,2.3,3],[6.9,2.2,4],[6.95,1.4,2]])stackTyres(s,u,v,n);for(const[u,v]of[[3.4,2.3],[4.1,2.35],[4.75,2.1],[4,1.6],[7,-1.6],[6.3,-1.9]])s(drum(),u,v,{tint:faded(),turn:R(0,6)});
    s('propane',7.1,.4,{tint:[.9,.9,.9]});s('propane',6.75,.1,{tint:[.6,.75,.8]});s('propane',7,-.2,{});crates(s,2.2,2.2,'crate',2,.1);crates(s,1,2.3,'pcrate',4);s('rim',.3,1.4,{turn:1});s('rim',.6,1.1,{lift:.1,tip:[.2,0,.1]});s('rim',1,1.6,{});s('jerry',5.6,2.4,{turn:.4});s('jerry',5.8,2.2,{turn:1.4});
    for(let i=0;i<4;i++)s(i%2?'sheet':'rustsheet',1.6+R(-.1,.1),-1.6+R(-.1,.1),{lift:.02+i*.035,turn:1.5+R(-.15,.15),tint:shade()});s('pallet',4.9,-1.4,{});s('pallet',4.95,-1.42,{lift:.145,turn:.07});s('ladder',-1.4,2.2,{turn:.4});s('tyre',2.6,.2,{tip:[1.5,0,0],lift:.09});
    const f=scene(42,8.2);stackTyres(f,-6.4,0,4);stackTyres(f,-5.6,.1,3);f('barrel3',6.4,.1,{tint:[.9,.85,.7]});f('barrel1',5.8,0,{});f('jerry',5.2,.2,{turn:.3});f('pcrate',-4.7,.2,{});f('chair',4,.2,{turn:.3,tint:[.9,.87,.8]});f('rim',-4.8,-.5,{})}

  // ---- warehouse stores
  {const s=scene(116,7.6);const load=(u,v,k,cols,rows,n,t=0)=>{s('pallet',u,v,{turn:t});for(let l=0;l<n;l++)for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){if(l===n-1&&rnd()<.35)continue;const w=k==='cement'?[.47,.7,.165]:k==='carton'?[.41,.54,.34]:[.85,.45,.35];s(k,u+(i-(cols-1)/2)*w[0],v+(j-(rows-1)/2)*w[1],{turn:t+R(-.05,.05),lift:.145+l*w[2],tint:k==='cement'?shade(.8,1):shade(.9,1.1),r:.4})}};
    for(const u of[-6,-3.8,3.6,5.6,7.4])s.hold(u,.2,1);load(-5.6,.1,'cement',2,2,5);load(-4,.2,'crate',1,3,3);load(4.6,.2,'carton',2,2,3);load(6.2,.1,'crate',1,2,2);s('woodmil',7.6,.1,{turn:.2});crates(s,3.2,.4,'oldmil',3,.1);s('cement',-6.6,-.6,{turn:.8});s('cement',-6.9,.3,{turn:2,tint:[.8,.76,.7]});for(let i=0;i<5;i++)s('pallet',-7.2,.4,{lift:i*.145,turn:R(-.08,.08)});s('carton',5.4,-.9,{turn:.6});
    const b=scene(125.4,14);for(const v of[-3,-1.6,2.4])for(let i=0;i<3;i++)b('pallet',0,v,{lift:i*.145,turn:R(-.1,.1)});b('barrel2',.2,.2,{});b('barrel2',.1,.9,{tint:[.8,.8,.8]});b('bag',.1,4,{})}

  // ---- outside the shops
  {const s=scene(65.6,-7.7);s.hold(0,.2,1.6);s.hold(2.8,.1,1.2);s.hold(-2.6,-.1,1);s('table',0,0,{size:.52,tint:[.9,.86,.78]});for(const[u,v,t]of[[-.95,.1,1.7],[.95,-.05,-1.5],[.1,.75,.2],[-1.9,.3,.9]])s('chair',u,v,{turn:t,tint:[.92,.89,.82]});s('chair',1.8,.9,{tip:[1.5,0,0],lift:.3,turn:.7,tint:[.85,.8,.72]});s('chair',-3.1,-.35,{turn:.2,tint:[.92,.89,.82]});s('chair',-3.1,-.35,{turn:.22,lift:.06,tint:[.92,.89,.82]});
    s('pcrate',2.7,-.5,{tint:[1,.72,.3]});s('pcrate',2.7,-.5,{lift:.25,tint:[.5,.65,.45],turn:.1});s('trash',3.3,-.4,{});s('bag',2.9,.3,{});s('carton',-2.4,-.5,{turn:.3});const b=scene(80,7.6);b('chair',-1,0,{tip:[1.5,0,.2],lift:.3,turn:2,tint:[.6,.55,.5]});b('table',-4.6,.2,{tip:[1.55,0,0],lift:.42,size:.7,tint:[.55,.5,.46]});b('trash',-2.4,.2,{tip:[1.5,0,0],lift:.28,turn:1});b('pcrate',.6,-.2,{tint:[.7,.5,.3]})}

  // ---- walls round some gardens. pts in town metres, h height, broken: [start, end] in metres along the wall where it has come down
  const wall=(pts,h,broken,tone)=>{let done=0;const T=.11,per=low?3:6,SEG=2.6/per;for(let i=0;i<pts.length-1;i++){const[a0,b0]=pts[i],[a1,b1]=pts[i+1],L=Math.hypot(a1-a0,b1-b0),n=Math.max(2,Math.round(L/SEG)),seed=Math.round(a0*7+b0*3);
      const node=j=>{const f=q=>spot(a0+(a1-a0)*q,b0+(b1-b0)*q),t=j/n,[x,z]=f(t),[xa,za]=f(t-.02),[xb,zb]=f(t+.02),d=V(xb-xa,0,zb-za).normalize();return{p:V(x,0,z),n:V(-d.z,0,d.x),g:height(x,z)}},at2=(o,l,y)=>o.p.clone().addScaledVector(o.n,l).setY(o.g+y);
      // broken lengths come down in courses, like the blocks they are made of
      const tall=j=>{const s=done+L*(j+.5)/n;let k=1;for(const[p,q]of broken){const e=s<p?p-s:s>q?s-q:0;k=Math.min(k,ss(-.2,1.7,e)+.28*(hash(j,seed,p)-.45)*(e<1.6))}return k>.92?h:Math.max(.2,Math.round(Math.max(0,k)*h/.2)*.2)};
      let A=node(0),was=0;for(let j=0;j<n;j++){const B=node(j+1),e=tall(j),whole=e===h,u0=(j%per)/per,u1=u0+1/per,v0=hash(Math.floor((j+per/3)/per),seed)<.5?.05:.3;
        for(const l of[T,-T]){const nm=A.n.clone().multiplyScalar(Math.sign(l)),q=[[A,-.35,u0],[B,-.35,u1],[B,e,u1],[A,e,u0]];if(l<0)q.reverse();const id=q.map(([o,y,u])=>solid.vert(at2(o,l,y),nm,cellAt('plaster',Math.min(.9999,u),Math.min(.995,(y+.36)/2.6+v0)),y>0?(whole?tone:[tone[0]*.93,tone[1]*.9,tone[2]*.84]):[tone[0]*.62,tone[1]*.58,tone[2]*.52]));solid.i.push(id[0],id[1],id[2],id[0],id[2],id[3])}
        solid.quad(at2(A,T,e),at2(B,T,e),at2(B,-T,e),at2(A,-T,e),whole?'concrete':'brick',whole?[1,.96,.88]:[1,.9,.76],j*.17);
        if(j&&e!==was){const lo=Math.min(e,was),hi=Math.max(e,was),q=[at2(A,-T,lo),at2(A,T,lo),at2(A,T,hi),at2(A,-T,hi)];if(e<was)q.reverse();solid.quad(...(e<was?[q[2],q[3],q[0],q[1]]:q),'brick',[1,.9,.76],j*.3)}
        if(whole){const m=at2(A,0,e).add(at2(B,0,e)).multiplyScalar(.5),D=at2(B,0,e).sub(at2(A,0,e)),l=D.length();solid.box(l+.01,.06,.3,m.x,m.y+.03,m.z,'concrete',{col:[1.02,.97,.87],rot:[0,Math.atan2(-D.z,D.x),Math.asin(D.y/l),'YZX'],off:j*.4,skip:'lr'})}
        if(j===0||j===n-1){const o=j?B:A,H2=Math.max(e,.5)+.12;solid.box(.32,H2+.35,.32,o.p.x,o.g+(H2-.35)/2,o.p.z,'plaster',{rot:[0,trackTurn(a0),0],col:tone,off:j+seed*.13});solid.box(.4,.07,.4,o.p.x,o.g+H2+.03,o.p.z,'concrete',{rot:[0,trackTurn(a0),0],col:[1.02,.97,.87]})}
        if(e<h*.8){const c=Math.floor((low?3:3.2)*rnd()+.5),x=A.p.x,z=A.p.z;for(let q=0;q<c;q++){const l=(rnd()<.5?-1:1)*(.2+1.3*rnd()**1.6);put(pick(['block','lumpC','lumpC','lumpA']),x+A.n.x*l+R(-.3,.3),z+A.n.z*l+R(-.3,.3),{turn:R(0,6),size:R(.22,.5),tip:[R(-.5,.5),0,R(-.5,.5)],tint:shade(.85,1.05)})}}
        A=B;was=e}
      done+=L}reseed(7+pts[0][0]*31)};
  const sand=[1.12,1.02,.86],lime=[1.2,1.14,1.02],clay=[1.1,.94,.76];
  wall([[37.6,-21.6],[37.6,-27.4],[43.2,-27.4]],1.7,[[9.5,12]],lime);wall([[45.6,-27.4],[50.4,-27.4],[50.4,-21.6]],1.7,[],lime);
  wall([[91.6,21.6],[91.6,26.8],[104.6,26.8],[104.6,21.6]],1.6,[[3,7.5]],sand);
  wall([[70.8,-28.6],[64,-28.6],[64,-47.4],[84,-47.4]],1.75,[[13,16.5],[34,37]],sand);wall([[84,-47.4],[84,-28.6],[73.8,-28.6]],1.75,[[8,11]],sand);
  wall([[43.4,32.2],[43.4,48],[60.8,48],[60.8,33]],1.6,[[10,14],[38,45]],clay);wall([[109.6,-21.6],[109.6,-26.6],[123,-26.6],[123,-21.6]],1.65,[[8,13]],lime);
  wall([[-71,24.6],[-71,9],[-64,9]],1,[[9,12]],clay);wall([[-61.2,9],[-54.4,9],[-54.4,24.6]],1,[[10,14]],clay);
  // farm paddock and a yard screen in wood
  const planks=(pts,gone=[])=>{let c=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2);for(let j=0;j<n;j++){const t=(j+.5)/n,[x,z]=spot(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);if(!gone.includes(c++))put('fence',x,z,{turn:trackTurn(a[0])-Math.atan2(b[1]-a[1],b[0]-a[0]),tint:shade(.8,1.1),r:.9,tip:[R(-.05,.05),0,0]});else put('fence',x,z,{turn:R(0,6),tip:[1.5,0,0],lift:.06,tint:shade(.7,.9),r:.8})}}};
  planks([[-78,24],[-78,34],[-92,34],[-92,24]],[7,13]);planks([[56,-22.6],[70,-22.6]]);planks([[60.6,23.6],[70,23.6]].map(p=>[p[0]+8,p[1]]),[2]);

  for(const[a,b]of[[44.4,-27.4],[72.3,-28.6],[-62.6,8.4]]){const[x,z]=spot(a,b);busy.push([x,z,1.5])} // gateways stay open
  // ---- burnt tyres and scrap thrown out of the craters
  for(const c of CRATERS){reseed(c.x);const n=2+Math.floor(R(0,3));for(let i=0;i<n;i++){const t=R(0,6.283),d=c.r*R(1.15,1.75);const x=c.x+Math.cos(t)*d,z=c.z+Math.sin(t)*d;if(!taken(x,z,.4))put('tyre',x,z,{tip:[1.57+R(-.2,.2),0,R(-.2,.2)],lift:.09,turn:R(0,6),tint:CHAR(),r:.35})}for(let i=0;i<(low?6:12);i++){const t=R(0,6.283),d=c.r*R(.75,2),x=c.x+Math.cos(t)*d,z=c.z+Math.sin(t)*d;put(pick(['lumpA','lumpB','lumpC','lumpA','bars']),x,z,{turn:R(0,6),size:R(.12,.36),tip:[R(-.4,.4),0,R(-.4,.4)],tint:shade(.5,.8)})}}

  // ---- back yards: whatever a house keeps behind it
  reseed(404);const JUNK=[(s)=>{s(drum(),0,0,{tint:faded()});s('bag',.6,.2,{turn:R(0,6)})},s=>stackTyres(s,0,0,3),s=>{s('sofa',0,0,{turn:R(-.3,.3),tint:[.8,.72,.6]});s('pcrate',1.1,.2,{tint:[.6,.65,.5]})},s=>{s('ladder',0,0,{turn:R(0,3)});s('pot',.8,.2,{})},s=>{crates(s,0,0,'crate',2);crates(s,.9,.1,'carton',1)},s=>{for(let i=0;i<4;i++)s('plank',R(-.1,.1),i*.17-.3,{lift:(i%2)*.03,turn:R(-.1,.1),tint:shade()});s('block',1.2,.1,{});s('block',1.25,.1,{lift:.2,turn:.1})},s=>{s('stove',0,0,{turn:R(-.3,.3),tint:[.85,.78,.68]});s('propane',.6,.1,{})},s=>{s('trash',0,0,{turn:R(0,6)});s('bag',.6,0,{turn:R(0,6)});s('bag',.4,.55,{turn:R(0,6)})},s=>{s('sheet',0,0,{turn:R(-.2,.2),tint:shade()});s('rustsheet',.2,.1,{lift:.04,turn:R(-.3,.3)});s('rim',1,.4,{})},s=>{s('pallet',0,0,{});for(let i=0;i<5;i++)s('block',-.2+(i%2)*.42,-.3+(i>>1)*.25,{lift:.145,tint:shade()})},s=>{s('table',0,0,{size:.8,turn:R(-.2,.2),tint:[.85,.8,.7]});s('chair',.2,1,{turn:R(0,6),tint:[.9,.86,.78]})}];let jn=Math.floor(R(0,9));
  for(const p of PLOTS){const n=p.state==='ruined'?2:p.kind==='barn'?3:4;for(let i=0,got=0;i<14&&got<n;i++){const u=p.along+R(-.9,.9)*p.long/2,v=p.across-p.face*(p.wide/2+R(1.1,4.2)),[x,z]=spot(u,v);if(taken(x,z,1)||!clear(x,z,1.2))continue;JUNK[jn++%JUNK.length](scene(u,v,R(-.3,.3)));busy.push([x,z,1.2]);got++}
    if(p.state==='normal'&&p.kind==='house')for(const d of[-3.4,-2.7,2.8]){const s=scene(p.along+d,p.across+p.face*(p.wide/2+.45));s('pot',0,0,{size:R(1,1.7),r:.15})}}
  {const s=scene(-84,28);for(let i=0;i<3;i++)s('pallet',2,0,{lift:i*.145});s('barrel2',-1,.4,{});s('barrel3',-1.6,.2,{tint:[.9,.75,.55]});crates(s,.4,2.2,'crate',2);s('tyre',-3,1,{tip:[1.57,0,0],lift:.09})}

  // ---- rubble: heaps shaped to the ground against the broken walls, then loose pieces scattered over and round them
  const heaps=[],heap=(along,across,r,h)=>{const[x,z]=spot(along,across);const st=.34,n=Math.ceil(r/st)+1,id={},b0=Math.round(x/st),b1=Math.round(z/st),top=(px,pz)=>{const d=Math.hypot(px-x,pz-z)/r/(.78+.3*hash(Math.round(Math.atan2(pz-z,px-x)*2.2),b0)),[a,b]=town(px,pz),o=outside(a,b);return h*(1-ss(.15,1,d))*(.45+.95*hash(Math.round(px/st),Math.round(pz/st),3))*ss(0,.12,o)*ss(LANE,LANE+1.2,Math.abs(b))-.07*ss(.6,1,d)-.02},P=(i,j)=>{const px=(b0+i)*st,pz=(b1+j)*st;return V(px,height(px,pz)+top(px,pz),pz)};
      heaps.push([x,z,r,h,(px,pz)=>{const i=Math.floor(px/st),j=Math.floor(pz/st),u=px/st-i,w=pz/st-j,t=(a,b)=>top((i+a)*st,(j+b)*st);return(t(0,0)*(1-u)+t(1,0)*u)*(1-w)+(t(0,1)*(1-u)+t(1,1)*u)*w}]);
      for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const p=P(i,j);if(Math.hypot(p.x-x,p.z-z)>r+st)continue;const nn=V(P(i-1,j).y-P(i+1,j).y,2*st,P(i,j-1).y-P(i,j+1).y).normalize(),k=.86+.3*hash(i+b0,j+b1,9);id[i+','+j]=solid.vert(p,nn,cellAt('rubble',p.x/1.36,p.z/1.36),[k*.86,k*.76,k*.62])}
      for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){const a=id[i+','+j],b=id[i+','+(j+1)],c=id[(i+1)+','+(j+1)],d=id[(i+1)+','+j];if([a,b,c,d].some(v=>v===undefined))continue;solid.i.push(a,b,c,a,c,d)}};
  const onHeap=(x,z)=>{let h=0;for(const[a,b,r,k,f]of heaps)if(Math.hypot(x-a,z-b)<r*1.2)h=Math.max(h,f(x,z));return h};
  for(const p of PLOTS){if(p.state==='normal')continue;reseed(p.x);const bad=p.state==='ruined',n=bad?9:3,L=p.long/2,Wd=p.wide/2;for(let i=0;i<n;i++){const side=Math.floor(R(0,4)),r=R(1.3,bad?2.7:1.9),o=r*.45,t=R(-.75,.75),a=p.along+(side<2?t*L:(side===2?1:-1)*(L+o)),b=p.across+(side<2?(side?1:-1)*(Wd+o):t*Wd),[x,z]=spot(a,b);if(!clear(x,z,.3)||LANDMARKS.some(l=>Math.hypot(x-l.x,z-l.z)<l.r+r)||taken(x,z,r*.6))continue;const tall=R(.17,.29);if(!low||i<(bad?6:2))heap(a,b,r,r*tall)}
    // loose pieces thin out away from the walls
    const m=Math.round((bad?420:170)*(low?.3:1));for(let i=0;i<m;i++){let a,b;if(rnd()<.62&&heaps.length){const h=heaps[heaps.length-1-Math.floor(rnd()*Math.min(n,heaps.length))],t=R(0,6.283),d=h[2]*Math.sqrt(rnd())*1.15;[a,b]=town(h[0]+Math.cos(t)*d,h[1]+Math.sin(t)*d)}else{a=p.along+R(-1,1)*(L+6);b=p.across+R(-1,1)*(Wd+6)}
      const[x,z]=spot(a,b),c=cover(x,z);if(rnd()>c.rubble*1.15||taken(x,z,.1))continue;const q=rnd(),lift=onHeap(x,z),k=q<.36?'lumpA':q<.58?'lumpB':q<.78?'lumpC':q<.89?'block':q<.93?'floor':q<.96?'bars':q<.985?'plank':'rustsheet',big=/^lump/.test(k);
      put(k,x,z,{turn:R(0,6.28),size:big?.12+.6*rnd()**2.8:k==='floor'?R(.6,1.15):1,lift:Math.max(0,lift-.05),tip:k==='floor'?[R(-.4,.4),0,R(-.4,.4)]:k==='block'?[pick([0,0,1.57])+R(-.25,.25),0,R(-.25,.25)]:big?[R(-.45,.45),0,R(-.45,.45)]:[R(-.15,.15),0,R(-.15,.15)],shape:big?[1,R(.7,1),R(.65,1.2)]:undefined,tint:shade(.78,1.1)})}}

  // ---- poles down one side, wires between them, and a few street lamps
  const line=[[125.4,-7.2],[107.6,-7.3],[94,-7.7],[71,-7.6],[53,-7.5],[40.5,-7.4],[26,-12.5],[8,-27.5],[-19,-26],[-48,-21],[-74,-9.5]],tops=[];line.forEach(([a,b],i)=>{const[x,z]=spot(a,b),A=spot(...line[Math.max(0,i-1)]),B=spot(...line[Math.min(line.length-1,i+1)]),t=Math.atan2(-(B[1]-A[1]),B[0]-A[0]),lean=i===2?-.16:R(-.03,.03);put('pole',x,z,{force:true,turn:t,tip:[lean,0,R(-.02,.02)],sink:0,r:.2,tint:shade(.9,1.05)});const m=things[things.length-1].m;tops.push(POLE.at.map(q=>V(.12,POLE.arm+.16,q).applyMatrix4(m)));busy.push([x,z,.5])});
  for(let i=0;i<tops.length-1;i++)for(let w=0;w<4;w++){const a=tops[i][w],b=tops[i+1][w],L=a.distanceTo(b),drop=L*(.026+.006*hash(i,w)),n=low?9:15;if(i===2&&w===3){ // one wire is down: it hangs from its pole and lies on the ground
        const g=(x,z)=>height(x,z)+.03;for(const[p,q]of[[a,b],[b,a]]){const pts=[];for(let j=0;j<=12;j++){const t=j/12,x=p.x+(q.x-p.x)*t*.38+Math.sin(t*5)*.25*t,z=p.z+(q.z-p.z)*t*.38+Math.sin(t*7)*.3*t,y=g(x,z);pts.push(V(x,Math.max(y,p.y-(p.y-y)*Math.min(1,Math.pow(t/.5,.7))),z))}sway.tube(pts,.016,4,'tyre',[.4,.4,.4],false,t=>.05*ss(0,.25,t)*(1-ss(.3,.5,t)))}continue}
      const pts=[];for(let j=0;j<=n;j++){const t=j/n,p=a.clone().lerp(b,t);p.y-=drop*4*t*(1-t);pts.push(p)}sway.tube(pts,.016,4,'tyre',[.4,.4,.4],false,t=>.26*4*t*(1-t))}
  [[46.6,5.9],[62,6],[100.6,6.1],[119,5.7]].forEach(([a,b],i)=>{const[x,z]=spot(a,b);put('lamp',x,z,{turn:trackTurn(a)+Math.PI/2,sink:0,r:.2,force:true,tip:i===2?[.05,.1,-.2]:[R(-.02,.02),0,R(-.02,.02)]});busy.push([x,z,.4])});

  // ---- washing on the line
  const washing=(along,across,turn,L)=>{const t=trackTurn(along)+turn,[x,z]=spot(along,across),d=V(Math.cos(t),0,-Math.sin(t)),e=[-1,1].map(k=>V(x,0,z).addScaledVector(d,k*L/2)).map(p=>p.setY(height(p.x,p.z)+1.95));for(const p of e){solid.tube([[p.x,p.y-2.3,p.z],[p.x,p.y+.05,p.z]],.045,6,'timber',[1,.93,.84]);solid.box(.06,.06,.6,p.x,p.y-.02,p.z,'timber',{rot:[0,t,0]})}
    const on=u=>{const p=e[0].clone().lerp(e[1],u);p.y-=.16*4*u*(1-u);return p};sway.tube(Array.from({length:9},(_,i)=>on(i/8)),.008,3,'linen',[.6,.57,.5],false,u=>.03*4*u*(1-u));
    let u=.08;while(u<.86){const w=R(.45,1.15),h=w>.8?R(.9,1.25):R(.5,.8),col=pick([[1,.97,.9],[.95,.92,.84],[.62,.7,.78],[.72,.42,.34],[.85,.7,.42],[.5,.56,.48]]),ph=R(0,6),nx=6,ny=5,g=[],side=V(-d.z,0,d.x);for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const p=on(Math.min(.97,u+w/L*i/nx)),k=j/ny;p.y-=k*h;p.addScaledVector(side,(.05*Math.sin(i*1.5+ph)+.03*Math.sin(i*2.9))*(.35+k));const nn=side.clone().addScaledVector(d,-.35*Math.cos(i*1.5+ph)).normalize();g.push(sway.vert(p,nn,cellAt('linen',.1+i/nx*.8,.1+k*.8),col,.02+.17*k*k))}
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=g[j*(nx+1)+i],b=g[j*(nx+1)+i+1],c=g[(j+1)*(nx+1)+i],q=g[(j+1)*(nx+1)+i+1];sway.i.push(a,c,q,a,q,b)}u+=w/L+R(.03,.09)}};
  washing(65.6,-37,1.5,6);washing(98,24,0,7);washing(44,-24.4,0,5);washing(52,46,.05,6);

  // ---- everything goes to the graphics card
  const mesh=(g,m,name)=>{const o=new THREE.Mesh(g,m);o.name=name;o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;group.add(o);return o};
  mesh(solid.geo(),mat,'walls and heaps');
  const wind=skin();wind.side=THREE.DoubleSide;const blow=s=>{s.uniforms.uT=uT;s.vertexShader='attribute float sway;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float gust=sin(uT*.7+position.x*.05)*.5+.5;transformed+=vec3(.55,.12,.83)*sway*(sin(uT*1.7+position.x*.31+position.z*.27)*.6+sin(uT*3.9+position.x*1.3+position.y*2.1)*.22)*(.45+.55*gust);`)};wind.onBeforeCompile=blow;
  const airy=mesh(sway.geo(),wind,'wires and washing');airy.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});airy.customDepthMaterial.onBeforeCompile=blow;
  { // chain link: the mesh pattern is drawn here, and fades with distance instead of flickering
    const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.lineWidth=9;g.strokeStyle='#fff';for(const o of[-n,0,n]){g.beginPath();g.moveTo(o,0);g.lineTo(o+n,n);g.moveTo(o+n,0);g.lineTo(o,n);g.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
    const s={p:[],u:[],i:[],n:[]};for(const[x0,z0,x1,z1]of wire){const L=Math.hypot(x1-x0,z1-z0),b=s.p.length/3,nx=-(z1-z0)/L,nz=(x1-x0)/L;for(const[x,z,u]of[[x0,z0,0],[x1,z1,L]])for(const y of[.04,1.95]){s.p.push(x,height(x,z)+y,z);s.u.push(u/.11,y/.11);s.n.push(nx,0,nz)}s.i.push(b,b+2,b+3,b,b+3,b+1)}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(s.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(s.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(s.u,2));q.setIndex(s.i);const o=mesh(q,new THREE.MeshStandardMaterial({color:'#8b8a84',alphaMap:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.6,metalness:.3}),'chain link');o.castShadow=false}

  // far copies: joined by district. Each remembers which triangles belong to which piece, so a piece can step out when its near copy steps in
  const districts=new Map(),nm=new THREE.Matrix3(),v=V();for(const t of things){const[a]=town(t.p.x,t.p.z),key=a<0?0:1+Math.min(4,Math.max(0,Math.floor((a-22)/22)));if(!districts.has(key))districts.set(key,[]);districts.get(key).push(t)}
  for(const[key,list]of districts){let nv=0,ni=0;for(const t of list){const g=far[t.k];nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
    const p=new Float32Array(nv*3),n=new Int8Array(nv*4),uv=new Float32Array(nv*2),col=new Uint8Array(nv*4),idx=new Uint32Array(ni);let a=0,b=0;
    for(const t of list){const g=far[t.k],P=g.attributes.position,N=g.attributes.normal,T=g.attributes.uv,C=g.attributes.color,I=g.index,c=I?I.count:P.count;nm.getNormalMatrix(t.m);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(t.m).toArray(p,(a+i)*3);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();n[(a+i)*4]=v.x*127;n[(a+i)*4+1]=v.y*127;n[(a+i)*4+2]=v.z*127;uv[(a+i)*2]=T.getX(i);uv[(a+i)*2+1]=T.getY(i);for(let q=0;q<3;q++)col[(a+i)*4+q]=Math.min(255,(C?C.getComponent(i,q):1)*t.tint[q]*160)}
      t.idx=new Uint32Array(c);for(let i=0;i<c;i++)t.idx[i]=a+(I?I.getX(i):i);t.from=b;idx.set(t.idx,b);a+=P.count;b+=c}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,4,true));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,4,true));g.setIndex(new THREE.BufferAttribute(idx,1));g.index.setUsage(THREE.DynamicDrawUsage);g.computeBoundingSphere();list.mesh=mesh(g,null,'pieces '+key)}
  // colours above are stored at 160 for full strength, so tints may brighten as well as darken
  const farMat=skin();farMat.color.setScalar(255/160);for(const l of districts.values())l.mesh.material=farMat;
  const by={};for(const t of things)(by[t.k]??=[]).push(t);
  for(const k in by){const o=by[k].mesh=new THREE.InstancedMesh(near[k],mat,by[k].length);o.name='near '+k;o.castShadow=o.receiveShadow=true;o.count=0;o.visible=false;o.setColorAt(0,new THREE.Color(1,1,1));group.add(o)}
  // the reused props: the full one near by, a coarse one made here beyond that
  const coarse=async(g,most)=>{await MeshoptSimplifier.ready;const A=g.attributes,n=A.position.count,p=new Float32Array(n*3),e=new Float32Array(n*5);for(let i=0;i<n;i++){for(let q=0;q<3;q++){p[i*3+q]=A.position.getComponent(i,q);e[i*5+q]=A.normal.getComponent(i,q)}e[i*5+3]=A.uv.getX(i);e[i*5+4]=A.uv.getY(i)}
    const all=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:n},(_,i)=>i),[ix]=MeshoptSimplifier.simplifyWithAttributes(all,p,3,e,5,[.25,.25,.25,1.2,1.2],null,most*3,1,['Permissive']),o=new THREE.BufferGeometry();for(const k of['position','normal','uv'])o.setAttribute(k,A[k]);o.setIndex(new THREE.BufferAttribute(ix,1));return o};
  for(const id of['truck','ruin']){const l=placed.filter(p=>p.id===id);if(!l.length)continue;let src;l[0].src.scene.updateMatrixWorld(true);l[0].src.scene.traverse(o=>{if(o.isMesh)src=o});const dull=src.material.clone();const lite=await coarse(src.geometry,(id==='truck'?1500:900)*(low?.6:1));
    l.forEach((p,i)=>{for(const[key,g]of[['full',src.geometry],['lite',lite]]){const o=mesh(g,dull,id+' '+key);o.matrix.copy(p.m).multiply(src.matrixWorld);o.visible=key==='lite';p[key]=o}})}

  // ---- called every frame by the viewer; does nothing until the camera has moved
  const last=V(1e9,0,0),eye=V(),kf=low?.16:1,c3=new THREE.Color();let force=true;const nearSet=new Set();
  function update(camera){camera.getWorldPosition(eye);if(!force&&eye.distanceToSquared(last)<2.2)return false;force=false;last.copy(eye);const dirty=new Set();
    for(const k in by){const list=by[k],o=list.mesh,rr=reach[k]*kf;let n=0,moved=false;for(const t of list){const d=t.p.distanceTo(eye),on=d<rr+(t.on?1.5:0);if(on!==!!t.on){t.on=on;moved=true;const L=[...districts.values()].find(l=>l===t.home);if(L)dirty.add(L);const ix=L.mesh.geometry.index;if(on)ix.array.fill(0,t.from,t.from+t.idx.length);else ix.array.set(t.idx,t.from)}if(on){o.setMatrixAt(n,t.m);o.setColorAt(n,c3.setRGB(...t.tint));n++}}
      if(moved){o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;if(n)o.computeBoundingSphere()}}
    for(const l of dirty)l.mesh.geometry.index.needsUpdate=true;
    for(const p of placed){if(!p.full)continue;const on=!low&&p.p.distanceTo(eye)<(p.full.visible?32:30);p.full.visible=on;p.lite.visible=!on}return true}
  for(const l of districts.values())for(const t of l)t.home=l;
  const tri=g=>(g.index?g.index.count:g.attributes.position.count)/3,count=()=>{let triangles=0,drawCalls=0;group.traverse(o=>{if(!o.isMesh||!o.visible)return;drawCalls++;triangles+=tri(o.geometry)*(o.isInstancedMesh?o.count:1)});for(const t of things)if(t.on)triangles-=t.idx.length/3;return{triangles:Math.round(triangles),drawCalls}};
  let mb=0;for(const t of[map,nor,arm])mb+=t.userData.mb;const kindsUsed={};for(const k in by)kindsUsed[k]=by[k].length;
  group.userData={update,refused,onHeap,count,stats:{...count(),textureMB:Math.round(mb+(low?0:0)),pieces:things.length,kinds:kindsUsed},things,refresh:()=>{force=true}};
  return group}
