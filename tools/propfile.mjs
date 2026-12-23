// The limits for generated props (AGENTS.md) and a reader for their .glb files. Used by check.mjs and prop.mjs
import {Matrix4,Quaternion,Vector3,Box3} from 'three';
export const MAX={tris:20000,tex:1024,bytes:2e6,different:10,total:100000,map:250000};
// a piece over 4 m long gets a 2048 colour picture, or it looks blurred from the street. Its other pictures stay at 1024 to save graphics memory
export const big=longest=>longest>4,texFor=(longest,colour)=>colour&&big(longest)?2048:MAX.tex,bytesFor=longest=>big(longest)?4e6:MAX.bytes;
export const colourImage=j=>{const t=j.materials?.[0]?.pbrMetallicRoughness?.baseColorTexture?.index;return t==null?-1:j.textures[t].source};
export const readGlb=b=>{if(b.length<20||b.readUInt32LE(0)!==0x46546c67||b.readUInt32LE(8)!==b.length)throw Error('not a complete .glb file');const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString()),bin=b.subarray(28+n);return{j,views:(j.bufferViews||[]).map(v=>bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength))}};
export const picture=b=>{ // width and height of a JPEG or PNG
  if(b.readUInt32BE(0)===0x89504e47)return[b.readUInt32BE(16),b.readUInt32BE(20)];if(b.readUInt16BE(0)!==0xffd8)throw Error('textures must be JPEG or PNG');
  for(let i=2;i<b.length-9;){const m=b[i+1];if(m>=0xc0&&m<=0xcf&&![0xc4,0xc8,0xcc].includes(m))return[b.readUInt16BE(i+7),b.readUInt16BE(i+5)];i+=2+b.readUInt16BE(i+2)}throw Error('broken JPEG texture')};
// what is in the file, measured point by point as it will stand on the map
export function inspect(b){const{j,views}=readGlb(b),prims=(j.meshes||[]).flatMap(m=>m.primitives),n=j.nodes?.[0]||{},box=new Box3(),v=new Vector3();let tris=0,broken=0;
  const M=n.matrix?new Matrix4().fromArray(n.matrix):new Matrix4().compose(new Vector3(...n.translation||[0,0,0]),new Quaternion(...n.rotation||[0,0,0,1]),new Vector3(...n.scale||[1,1,1]));
  for(const p of prims){const a=j.accessors[p.attributes.POSITION],d=views[a.bufferView],st=j.bufferViews[a.bufferView].byteStride||12;tris+=(p.indices!=null?j.accessors[p.indices].count:a.count)/3;for(let i=0;i<a.count;i++){const o=(a.byteOffset||0)+i*st;v.set(d.readFloatLE(o),d.readFloatLE(o+4),d.readFloatLE(o+8));if(!Number.isFinite(v.x+v.y+v.z)){broken++;continue}box.expandByPoint(v.applyMatrix4(M))}}
  return{tris,broken,box,size:box.getSize(new Vector3()),meshes:prims.length,nodes:j.nodes?.length||0,materials:j.materials?.length||0,moving:(j.animations?.length||0)+(j.skins?.length||0),needs:j.extensionsRequired||[],colour:colourImage(j),textures:(j.images||[]).map(i=>i.bufferView==null?null:picture(views[i.bufferView]))}}
