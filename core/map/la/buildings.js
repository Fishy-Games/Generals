// Every building in the LA town. Each has a far, a middle and a near version; each version is one big batch, so the whole town is a handful of draw calls and only buildings in view are drawn.
// Far ones are all made at load. Middle and near ones are made when the player comes close, a little each frame, and the old version stays until the new one is ready, so there are no gaps.
import * as THREE from 'three';
import {OWN_LOTS as LOTS,SKYLINE,height} from './land.js';
import {make} from './buildings-kinds.js';
import {Kit,P,T} from './buildings-kit.js';
import {textures,material} from './buildings-paint.js';
import {wallTop} from './buildings-plan.js';
export {FOOTPRINTS} from './buildings-plan.js';
// small: how far off the little roof things are left out, in metres for a lens one metre wide at one metre. Then the metres from the eye at which each version comes in, how many are kept, and room for each (corners, corners of triangles)
const PC=[{small:270},{near:310,keep:150,v:12500,i:21600},{near:42,keep:14,v:34000,i:58000}],PHONE=[{small:170},{near:85,keep:26,v:12500,i:21600},{near:24,keep:4,v:34000,i:58000}];
const BUDGET=5; // milliseconds of building in one frame

function geometry(p){const g=new THREE.BufferGeometry(),a=(n,A,s,z)=>g.setAttribute(n,new THREE.BufferAttribute(A,s,z));a('position',new Float32Array(p.p),3);a('normal',new Int8Array(p.n),4,true);a('uv',new Float32Array(p.uv),2);a('tint',new Uint8ClampedArray(p.c),4,true);a('info',new Uint8ClampedArray(p.q),4,true);a('win',new Float32Array(p.f),4);g.setIndex(new THREE.BufferAttribute(new Uint32Array(p.i),1));return g}

// the same building without its small pieces, for the far distance. Broken ones keep everything, because their walls are made of small pieces
function bare(p){const o={p:[],n:[],uv:[],c:[],q:[],f:[],i:[],count:0},to=new Map(),P=p.p,put=a=>{let b=to.get(a);if(b===undefined){to.set(a,b=o.count++);for(const[n,s]of[['p',3],['n',4],['uv',2],['c',4],['q',4],['f',4]])for(let k=0;k<s;k++)o[n].push(p[n][a*s+k])}return b};
  for(let i=0;i<p.i.length;i+=3){const a=p.i[i]*3,b=p.i[i+1]*3,c=p.i[i+2]*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2];if(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>11)o.i.push(put(a/3),put(b/3),put(c/3))}return o}

// the towers beyond the edge of the map: plain stepped shapes with painted windows, one mesh
function skyline(mat){const all={p:[],n:[],uv:[],c:[],q:[],f:[],i:[],count:0};SKYLINE.forEach((s,k)=>{const K=new Kit({id:'sky'+k,state:'normal',look:s.look,wide:s.wide,deep:s.deep},0),hw=s.wide/2,hd=s.deep/2,glass=s.look<.5,L=glass?{l:T.plaster,c:['#6d7a80','#7d7a70','#5f6b70'][s.tint*3|0],gloss:.55,dust:0}:{l:T.concrete,c:['#d6c8b2','#c5b5a2','#cfc7b8'][s.tint*3|0],dust:0},n=s.tall>110?3:s.tall>70?2:1;let y=0;
    for(let i=0;i<n;i++){const k0=1-i*.17,h=s.tall*[[1],[.7,.3],[.55,.3,.15]][n-1][i],fl=Math.max(1,Math.min(30,Math.round(h/3.9))),b=[{fh:h/fl,n:fl,pat:glass?P.curtain:s.look<.75?P.ribbon:P.deco,cw:glass?3.2:3.8,look:L}],w=hw*k0,d=hd*k0;K.walls(-w,w,-d,d,{f:b,b,l:b,r:b},{y,top:1.5,down:i?0:12,s:i});y+=h;K.deck(-w,w,-d,d,y,0,{l:T.section,c:'#8f877c'},L);K.b(-w,w,y,y+1.5,-d,d,L,{skip:'v'})}
    K.b(-hw*.3,hw*.3,y,y+5,-hd*.3,hd*.3,L);if(s.tall>120){K.pile.tube([[0,y+5,0],[0,y+5+s.tall*.14,0]],.5,5,K.iron)}K.finish();const q=K.pile,g=height(s.x,s.z);for(let i=0;i<q.p.length;i+=3)all.p.push(q.p[i]+s.x,q.p[i+1]+g,q.p[i+2]+s.z);for(const n of['n','uv','c','q','f'])for(const v of q[n])all[n].push(v);for(const v of q.i)all.i.push(v+all.count);all.count+=q.count});
  const g=geometry(all);g.computeBoundingSphere();g.computeBoundingBox();const m=new THREE.Mesh(g,mat);m.name='skyline';m.userData.triangles=all.i.length/3;return m}

export async function add(ctx){
  const{low=false,base}=ctx,t0=performance.now(),tex=await textures(base,low),mat=material(tex),group=new THREE.Group(),set=low?PHONE:PC,made=[],m4=new THREE.Matrix4(),q=new THREE.Quaternion(),one=new THREE.Vector3(1,1,1),t1=performance.now();group.name='buildings';
  let nv=0,ni=0,last=performance.now();for(const l of LOTS){const p=make(l,0).finish().pile;const s=l.state==='normal'?bare(p):null;nv+=p.count+(s?.count||0);ni+=p.i.length+(s?.i.length||0);made.push([geometry(p),s&&geometry(s)]);if(performance.now()-last>30){await new Promise(r=>setTimeout(r));last=performance.now()}}
  const batch=(name,n,v,i)=>{const b=new THREE.BatchedMesh(n,v,i,mat);b.name=name;b.castShadow=b.receiveShadow=true;b.frustumCulled=false;group.add(b);return b},far=batch('far',LOTS.length*2,nv,ni);
  const all=LOTS.map((l,k)=>{const c=Math.cos(l.turn),s=Math.sin(l.turn);let y=-1e9;for(const[u,v]of[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5],[0,0]])y=Math.max(y,height(l.x+(u*l.wide*c+v*l.deep*s),l.z+(-u*l.wide*s+v*l.deep*c)));y+=.04;
    const place=new THREE.Matrix4().compose(new THREE.Vector3(l.x,y,l.z),q.setFromAxisAngle(new THREE.Vector3(0,1,0),l.turn),one),[id,tiny]=made[k].map(g=>{if(!g)return-1;const i=far.addInstance(far.addGeometry(g));far.setMatrixAt(i,place);g.dispose();return i});if(tiny>=0)far.setVisibleAt(tiny,false);const side=Math.abs(s)>.5;return{l,place,id,tiny,y,no:[],less:false,shown:0,want:0,d:0,hx:(side?l.deep:l.wide)/2,hz:(side?l.wide:l.deep)/2,top:wallTop(l),slot:[null,null,null]}});made.length=0;
  // the two closer batches have fixed places that buildings take turns to use. The shape first put in each place only marks it out
  const blank=geometry({p:[0,0,0,0,0,0,0,0,0],n:Array(12).fill(0),uv:Array(6).fill(0),c:Array(12).fill(0),q:Array(12).fill(0),f:Array(12).fill(0),i:[0,1,2]});blank.computeBoundingSphere();blank.computeBoundingBox();
  const levels=[null,1,2].map((D,k)=>{if(!D)return null;const s=set[k],b=batch(k===1?'middle':'near',s.keep,s.keep*s.v,s.keep*s.i),slots=[];for(let i=0;i<s.keep;i++){const id=b.addInstance(b.addGeometry(blank,s.v,s.i));b.setVisibleAt(id,false);slots.push({id,own:null,used:0})}return{b,slots,...s}});
  const sky=skyline(mat);group.add(sky);
  const show=(e,k,less)=>{less=less&&e.tiny>=0;if(e.shown===k&&(k||e.less===less))return;for(const j of[0,1,2]){const on=j===k;if(j===0){far.setVisibleAt(e.id,on&&!less);if(e.tiny>=0)far.setVisibleAt(e.tiny,on&&less)}else if(e.slot[j])levels[j].b.setVisibleAt(e.slot[j].id,on)}if(e.shown!==k)dirty=true;e.shown=k;e.less=less};
  let dirty=false,clock=0,held=0,job=null;const eye=new THREE.Vector3(),tooBig=new Set();
  // put a finished shape into a place, taking the one unused for longest
  const settle=(e,k,pile)=>{const V=levels[k];if(pile.count>V.v||pile.i.length>V.i){tooBig.add(e.l.id+'/'+k);e.no[k]=true;return}let s=null;for(const c of V.slots)if(!c.own){s=c;break}else if(c.own.shown!==k&&(!s||c.used<s.used))s=c;if(!s)return;if(s.own)s.own.slot[k]=null;const g=geometry(pile);g.computeBoundingSphere();g.computeBoundingBox();fill(V.b,s.id,g);V.b.setMatrixAt(s.id,e.place);s.own=e;s.used=clock;e.slot[k]=s};
  const work=limit=>{const end=performance.now()+limit;for(;;){
      if(!job){let best=null,bk=0;for(const e of all)for(let k=e.want;k>0;k--)if(!e.slot[k]&&!e.no[k]&&(!best||e.d-(k===1&&e.shown===0?20:0)<best.d)){best=e;bk=k;if(k===2&&!e.slot[1]&&!e.no[1])bk=1;break}
        if(!best)return true;job={e:best,k:bk,K:make(best.l,bk)}}
      const J=job.K.jobs;while(J.length){J.shift()();if(performance.now()>end)return false}
      const{e,k,K}=job;job=null;settle(e,k,K.pile);if(!e.slot[k]&&!e.no[k])return true;if(performance.now()>end)return false}};
  group.userData.update=camera=>{eye.setFromMatrixPosition(camera.matrixWorld);clock++;const lens=Math.tan(camera.fov*Math.PI/360);
    const close=[];for(const e of all){const dx=Math.max(0,Math.abs(eye.x-e.l.x)-e.hx),dz=Math.max(0,Math.abs(eye.z-e.l.z)-e.hz),dy=Math.max(0,eye.y-e.y-e.top);e.d=Math.hypot(dx,dy,dz);const s=e.want;e.want=e.d<levels[2].near*(s===2?1.15:1)?2:e.d<levels[1].near*(s>=1?1.06:1)?1:0;if(e.want)close.push(e)}
    // never ask for more than there is room for: nearest first
    close.sort((a,b)=>a.d-b.d);let n1=0,n2=0;for(const e of close){if(e.want===2&&++n2>levels[2].keep-2)e.want=1;if(++n1>levels[1].keep-4)e.want=0}
    const done=work(BUDGET);for(const e of all){let k=e.want;while(k>0&&!e.slot[k])k--;if(!k&&e.want===0)k=0;show(e,k,e.d*lens>set[0].small*(e.less?.95:1));if(k)e.slot[k].used=clock}
    // shadows are redrawn when things settle, not on every small change
    if(dirty&&(done||++held>14)){dirty=false;held=0;return true}return false};
  const count=()=>{let t=sky.userData.triangles;for(const b of[far,levels[1].b,levels[2].b])for(let i=0;i<b.instanceCount;i++)if(b.getVisibleAt(i))t+=b.getGeometryRangeAt(b.getGeometryIdAt(i)).count/3;return t};
  group.userData.stats={get triangles(){return count()},trianglesFar:ni/3,drawCalls:4,textureMB:Math.round(tex.mb),loadMs:{textures:Math.round(t1-t0),shapes:Math.round(performance.now()-t1)},tooBig};return group}

// BatchedMesh.setGeometryAt clears the rest of each place corner by corner, which is slow for big places. The index count already hides what is left over, so copy only what is needed
function fill(b,id,g){const info=b._geometryInfo?.[id];if(!info){b.setGeometryAt(id,g);return}
  const v=info.vertexStart,i0=info.indexStart,n=g.attributes.position.count;for(const k in b.geometry.attributes){const s=g.attributes[k],d=b.geometry.attributes[k];d.array.set(s.array,v*s.itemSize);d.addUpdateRange(v*s.itemSize,n*s.itemSize);d.needsUpdate=true}
  const I=b.geometry.index,S=g.index.array;for(let i=0;i<S.length;i++)I.array[i0+i]=S[i]+v;I.addUpdateRange(i0,S.length);I.needsUpdate=true;
  info.vertexCount=n;info.indexCount=S.length;info.start=i0;info.count=S.length;info.boundingBox=g.boundingBox.clone();info.boundingSphere=g.boundingSphere.clone();b._visibilityChanged=true}
