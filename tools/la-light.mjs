// makes the far-off version of a prop: node tools/la-light.mjs <prop-id> [triangles] [file name]          3000 and light if left out
// reads assets/props/<prop-id>/prop.glb and writes light.glb (or another name) beside it: the same shape in far fewer triangles, using the same pictures, so it holds none itself.
// The corner that matters least is moved onto its neighbour, again and again (quadric error). Each corner keeps its own place in the picture, so colours stay where they were
import fs from 'fs';import {readGlb} from './propfile.mjs';
const [id,want=3000,name='light']=process.argv.slice(2);if(!id)throw Error('usage: node tools/la-light.mjs <prop-id> [triangles] [file name]');
const dir=`assets/props/${id}`,{j,views}=readGlb(fs.readFileSync(dir+'/prop.glb')),prim=j.meshes[0].primitives[0];
const read=(n,k)=>{const a=j.accessors[n],v=j.bufferViews[a.bufferView],b=views[a.bufferView],size={5126:4,5125:4,5123:2,5121:1}[a.componentType],st=v.byteStride||size*k,o=new Float64Array(a.count*k);for(let i=0;i<a.count;i++)for(let c=0;c<k;c++){const p=(a.byteOffset||0)+i*st+c*size;o[i*k+c]=a.componentType===5126?b.readFloatLE(p):a.componentType===5125?b.readUInt32LE(p):a.componentType===5123?b.readUInt16LE(p):b[p]}return o};
const P0=read(prim.attributes.POSITION,3),U0=read(prim.attributes.TEXCOORD_0,2),I0=read(prim.indices,1);
// join corners that share a spot, however the picture is cut there
const lo=[0,1,2].map(c=>P0.reduce((m,v,i)=>i%3===c?Math.min(m,v):m,1e9)),hi=[0,1,2].map(c=>P0.reduce((m,v,i)=>i%3===c?Math.max(m,v):m,-1e9)),span=Math.max(...hi.map((v,c)=>v-lo[c])),key=new Map(),pos=[],weld=[];
for(let i=0;i<P0.length/3;i++){const k=[0,1,2].map(c=>Math.round((P0[i*3+c]-lo[c])/span*2e4)).join();if(!key.has(k)){key.set(k,pos.length);pos.push([P0[i*3],P0[i*3+1],P0[i*3+2]])}weld.push(key.get(k))}
let tris=[];for(let t=0;t<I0.length;t+=3){const v=[0,1,2].map(c=>weld[I0[t+c]]);if(v[0]!==v[1]&&v[1]!==v[2]&&v[0]!==v[2])tris.push({v,uv:[0,1,2].map(c=>[U0[I0[t+c]*2],U0[I0[t+c]*2+1]]),live:true})}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],normal=(a,b,c)=>cross(sub(b,a),sub(c,a));
const Q=pos.map(()=>new Float64Array(10)),at=pos.map(()=>new Set()),plane=(q,n,p,w)=>{const d=-dot(n,p),[a,b,c]=n;[a*a,a*b,a*c,a*d,b*b,b*c,b*d,c*c,c*d,d*d].forEach((x,i)=>q[i]+=x*w)};
const err=(q,[x,y,z])=>q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9];
const edges=new Map();for(const t of tris){const p=t.v.map(i=>pos[i]),n=normal(...p),l=Math.hypot(...n);t.v.forEach(i=>at[i].add(t));if(l<1e-14)continue;const u=n.map(x=>x/l);t.v.forEach(i=>plane(Q[i],u,p[0],l/2));for(let c=0;c<3;c++){const a=t.v[c],b=t.v[(c+1)%3],k=a<b?a+','+b:b+','+a,e=edges.get(k);if(e)e.n++;else edges.set(k,{a,b,u,l,n:1})}}
for(const e of edges.values())if(e.n===1){const d=sub(pos[e.b],pos[e.a]),n=cross(d,e.u),l=Math.hypot(...n)||1;for(const i of[e.a,e.b])plane(Q[i],n.map(x=>x/l),pos[e.a],dot(d,d)*4)} // hold open edges where they are
// what it costs to move corner a onto corner b, and where each of its pictures' corners would go. null when a triangle would turn over
const same=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<1e-5;
function plan(a,b){const gone=[],stay=[];for(const t of at[a])(t.v.includes(b)?gone:stay).push(t);if(!gone.length)return null;let tear=0;const uv=[];
  for(const t of stay){const c=t.v.indexOf(a),p=t.v.map(i=>pos[i]),q=p.slice();q[c]=pos[b];const n=normal(...p),m=normal(...q),ln=Math.hypot(...n),lm=Math.hypot(...m);if(ln>1e-14&&(lm<1e-14||dot(n,m)<.25*ln*lm))return null;
    const g=gone.find(g=>same(g.uv[g.v.indexOf(a)],t.uv[c]));if(g){uv.push([t,c,g.uv[g.v.indexOf(b)]]);continue}
    // the picture is cut here: carry on in the triangle's own piece of it
    const e=sub(p[(c+1)%3],p[c]),f=sub(p[(c+2)%3],p[c]),d=sub(pos[b],p[c]),ee=dot(e,e),ef=dot(e,f),ff=dot(f,f),k=ee*ff-ef*ef;if(k<1e-20)return null;const s=(ff*dot(d,e)-ef*dot(d,f))/k,r=(ee*dot(d,f)-ef*dot(d,e))/k,[A,B,C]=[t.uv[c],t.uv[(c+1)%3],t.uv[(c+2)%3]],w=[0,1].map(i=>A[i]+s*(B[i]-A[i])+r*(C[i]-A[i]));uv.push([t,c,w]);tear+=Math.min(1,Math.hypot(w[0]-A[0],w[1]-A[1])*20)}
  const d=sub(pos[a],pos[b]),l=dot(d,d),q=Q[a].map((x,i)=>x+Q[b][i]);return{gone,uv,cost:Math.max(0,err(q,pos[b]))+l*l*1e-3+tear*l*span*span*2e-5}}
// a heap of the cheapest moves, with stale ones thrown away as they surface
const heap=[],up=x=>{let i=heap.push(x)-1;while(i){const p=i-1>>1;if(heap[p][0]<=x[0])break;heap[i]=heap[p];i=p}heap[i]=x},pop=()=>{const top=heap[0],x=heap.pop();if(heap.length){let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=x[0])break;heap[i]=heap[c];i=c}heap[i]=x}return top};
const age=pos.map(()=>0),push=a=>{const near=new Set();for(const t of at[a])for(const b of t.v)if(b!==a)near.add(b);let best=null;for(const b of near){const p=plan(a,b);if(p&&(!best||p.cost<best[0]))best=[p.cost,a,b,age[a]]}if(best)up(best)};
pos.forEach((_,i)=>push(i));let live=tris.length;
while(live>want&&heap.length){const[,a,b,n]=pop();if(n!==age[a]||!at[a].size)continue;const p=plan(a,b);if(!p)continue;for(const t of p.gone){t.live=false;live--;t.v.forEach(i=>at[i].delete(t))}for(const[t,c,w]of p.uv){t.v[c]=b;t.uv[c]=w;at[b].add(t)}at[a].clear();age[a]++;for(let i=0;i<10;i++)Q[b][i]+=Q[a][i];const ring=new Set([b]);for(const t of at[b])t.v.forEach(i=>ring.add(i));for(const i of ring){age[i]++;push(i)}}
tris=tris.filter(t=>t.live);
// shading: smooth across gentle bends, sharp across hard ones, like the full model
const faces=tris.map(t=>normal(...t.v.map(i=>pos[i]))),V=[],index=[],seen=new Map();
tris.forEach((t,f)=>t.v.forEach((v,c)=>{const n=[0,0,0],L=Math.hypot(...faces[f])||1;for(const o of at[v]){const g=faces[tris.indexOf(o)];if(dot(g,faces[f])>.8*L*Math.hypot(...g))for(let i=0;i<3;i++)n[i]+=g[i]}const l=Math.hypot(...n)||1,r=[...pos[v],...(l>1e-14?n.map(x=>x/l):[0,1,0]),...t.uv[c]].map(Math.fround),k=r.map(x=>x.toFixed(5)).join();if(!seen.has(k)){seen.set(k,V.length);V.push(r)}index.push(seen.get(k))}));
if(V.length>65535)throw Error('too many corners');
const f32=Buffer.alloc(V.length*32),ix=Buffer.alloc(Math.ceil(index.length/2)*4);V.forEach((r,i)=>r.forEach((x,c)=>f32.writeFloatLE(x,i*32+c*4)));index.forEach((x,i)=>ix.writeUInt16LE(x,i*2));
const col=c=>V.map(r=>r[c]),acc=(o,type,k,more={})=>({bufferView:0,byteOffset:o,componentType:5126,count:V.length,type,...more}),out={asset:{version:'2.0',generator:'tools/la-light.mjs'},scene:0,scenes:[{nodes:[0]}],nodes:[{...j.nodes[0],name:id+'-'+name}],meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},indices:3}]}],
  accessors:[acc(0,'VEC3',3,{min:[0,1,2].map(c=>Math.min(...col(c))),max:[0,1,2].map(c=>Math.max(...col(c)))}),acc(12,'VEC3',3),acc(24,'VEC2',2),{bufferView:1,componentType:5123,count:index.length,type:'SCALAR'}],bufferViews:[{buffer:0,byteOffset:0,byteLength:f32.length,byteStride:32,target:34962},{buffer:0,byteOffset:f32.length,byteLength:index.length*2,target:34963}],buffers:[{byteLength:f32.length+ix.length}]};
let js=Buffer.from(JSON.stringify(out));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]);const h=Buffer.alloc(20),h2=Buffer.alloc(8),bin=f32.length+ix.length;[0x46546c67,2,28+js.length+bin,js.length,0x4e4f534a].forEach((x,i)=>h.writeUInt32LE(x,i*4));h2.writeUInt32LE(bin,0);h2.writeUInt32LE(0x4e4942,4);
fs.writeFileSync(dir+`/${name}.glb`,Buffer.concat([h,js,h2,f32,ix]));console.log(`${dir}/${name}.glb: ${tris.length} triangles from ${I0.length/3}, ${((28+js.length+bin)/1e3).toFixed(0)} kB`);
