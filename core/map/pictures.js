// The paint of a prop without its full shape. prop.glb holds both, and the maps only draw the lighter shapes made from it, so the
// shape (over 1 MB in each) need not come over the line. The pictures are the original bytes, not smaller copies.
// Asks for the front of the file, which says where the pictures are, and then for those. A server that can't send part of a file sends all of it
const FRONT=4096,GLB=0x46546c67;
const ask=async(url,from,to)=>{const r=await fetch(url,{headers:{Range:`bytes=${from}-${to}`}});if(!r.ok)throw Error(`${r.status} ${url}`);return{part:r.status===206&&!r.headers.get('content-encoding'),data:await r.arrayBuffer()}};
const whole=async url=>{const r=await fetch(url,{cache:'reload'});if(!r.ok)throw Error(`${r.status} ${url}`);return r.arrayBuffer()};
// the same file with one triangle of no size in place of the shape. from: where the pictures start in its data
function small(j,pictures,from){const views=j.images.map(i=>({...j.bufferViews[i.bufferView]}));for(const v of views){v.byteOffset-=from;delete v.target}
  const dot={componentType:5126,count:3,type:'VEC3'},out={...j,accessors:[{...dot,min:[0,0,0],max:[0,0,0]},dot,{...dot,type:'VEC2'}],bufferViews:views,images:j.images.map((i,k)=>({...i,bufferView:k})),buffers:[{byteLength:pictures.byteLength}],
    meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},material:j.meshes[0].primitives[0].material}]}]};
  let text=new TextEncoder().encode(JSON.stringify(out));const room=n=>Math.ceil(n/4)*4,n=room(text.length),m=room(pictures.byteLength),file=new Uint8Array(28+n+m).fill(32,20,20+n),d=new DataView(file.buffer);
  [GLB,2,file.length,n,0x4e4f534a].forEach((v,i)=>d.setUint32(i*4,v,true));file.set(text,20);d.setUint32(20+n,m,true);d.setUint32(24+n,0x004e4942,true);file.set(new Uint8Array(pictures),28+n);return file.buffer}
export async function paintOf(url,loader){
  const get=async()=>{const front=await ask(url,0,FRONT-1);if(!front.part)return front.data;
    const d=new DataView(front.data),n=d.getUint32(12,true);if(d.getUint32(0,true)!==GLB||20+n>FRONT)throw Error('no pictures at the front of '+url);
    const j=JSON.parse(new TextDecoder().decode(new Uint8Array(front.data,20,n))),spots=j.images.map(i=>j.bufferViews[i.bufferView]),from=Math.min(...spots.map(v=>v.byteOffset||0)),to=Math.max(...spots.map(v=>(v.byteOffset||0)+v.byteLength)),got=await ask(url,28+n+from,27+n+to);
    if(!got.part||got.data.byteLength!==to-from)throw Error('the wrong part of '+url);return small(j,got.data,from)};
  let file;try{file=await get()}catch(e){console.warn('the whole file instead:',e.message);file=await whole(url)}
  let paint;(await loader.parseAsync(file,'')).scene.traverse(o=>o.isMesh&&(paint=o.material));return paint}
