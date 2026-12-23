// brings a generated prop within the limits in AGENTS.md: node tools/prop.mjs <raw.glb> <prop-id>
// reads "longest" (metres) and "turn" (degrees) from assets/props/<prop-id>/prop.json, shrinks the textures, sets the real size, stands it on y = 0, and writes prop.glb
import fs from 'fs';import {chromium} from 'playwright';
const [raw,id]=process.argv.slice(2),dir=`assets/props/${id}`,MAX={tris:20000,tex:1024,bytes:2e6};
if(!raw||!id)throw Error('usage: node tools/prop.mjs <raw.glb> <prop-id>');
const meta=JSON.parse(fs.readFileSync(dir+'/prop.json','utf8')),b=fs.readFileSync(raw);if(b.readUInt32LE(0)!==0x46546c67)throw Error('not a .glb file');
const jl=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+jl).toString()),bin=b.subarray(28+jl),prim=j.meshes[0].primitives[0];
if(j.meshes.length!==1||j.meshes[0].primitives.length!==1||j.materials.length!==1||j.nodes.length!==1)throw Error('a prop is one mesh with one material');
const views=j.bufferViews.map(v=>Buffer.from(bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)));
// textures, redrawn at no more than 1024 across
const br=await chromium.launch(),p=await br.newPage();
for(const im of j.images){const s=await p.evaluate(async([d,m])=>{const i=new Image();i.src=d;await i.decode();const k=Math.min(1,m/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.9)},[`data:${im.mimeType};base64,${views[im.bufferView].toString('base64')}`,MAX.tex]);views[im.bufferView]=Buffer.from(s.split(',')[1],'base64');im.mimeType='image/jpeg'}
await br.close();
// size, turn and standing height go on the node, so the mesh itself is untouched
const a=j.accessors[prim.attributes.POSITION],d=a.max.map((v,i)=>v-a.min[i]),k=meta.longest/Math.max(...d),t=meta.turn*Math.PI/180,c=a.max.map((v,i)=>(v+a.min[i])/2*k),C=Math.cos(t),S=Math.sin(t);
j.nodes[0]={name:id,mesh:0,scale:[k,k,k],rotation:[0,Math.sin(t/2),0,Math.cos(t/2)],translation:[-(c[0]*C+c[2]*S),-a.min[1]*k,-(-c[0]*S+c[2]*C)]};
let at=0;const out=[];views.forEach((v,i)=>{const pad=Buffer.alloc((4-v.length%4)%4);j.bufferViews[i].byteOffset=at;j.bufferViews[i].byteLength=v.length;out.push(v,pad);at+=v.length+pad.length});j.buffers=[{byteLength:at}];
let js=Buffer.from(JSON.stringify(j));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]);const h=Buffer.alloc(20),h2=Buffer.alloc(8);h.writeUInt32LE(0x46546c67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+js.length+at,8);h.writeUInt32LE(js.length,12);h.writeUInt32LE(0x4e4f534a,16);h2.writeUInt32LE(at,0);h2.writeUInt32LE(0x4e4942,4);
const glb=Buffer.concat([h,js,h2,...out]),tris=j.accessors[prim.indices].count/3;if(tris>MAX.tris)throw Error(`${tris} triangles, the limit is ${MAX.tris}`);if(glb.length>MAX.bytes)throw Error(`${glb.length} bytes, the limit is ${MAX.bytes}`);
fs.writeFileSync(dir+'/prop.glb',glb);const w=Math.abs(d[0]*C)+Math.abs(d[2]*S),z=Math.abs(d[0]*S)+Math.abs(d[2]*C);console.log(`${dir}/prop.glb: ${tris} triangles, ${(glb.length/1e6).toFixed(2)} MB, ${(w*k).toFixed(2)} m long, ${(z*k).toFixed(2)} m wide, ${(d[1]*k).toFixed(2)} m high`);
