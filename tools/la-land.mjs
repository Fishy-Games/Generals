// Fetches the real shape of the hills round Griffith Observatory for the LA map, and the roads up to it. Run: node tools/la-land.mjs
// Both come from the US government and are in the public domain: heights from the US Geological Survey (3DEP), roads from the Census Bureau (TIGER).
// The map holds the hills at 0.4 of their real size: 10 m between samples there is 4 m here. The observatory stands at x 0, z -850.
import fs from 'fs';
const OX=380075,OY=3776051,W=701,H=351,K=.4,DIR='assets/map/la/',box=[OX-3500,OY-1625,OX+3500,OY+1875].join(','); // metres, UTM zone 11 north
const get=async(url,ok)=>{for(let i=0;i<6;i++){try{const b=Buffer.from(await(await fetch(url)).arrayBuffer());if(ok(b))return b}catch{}await new Promise(r=>setTimeout(r,3000))}throw Error('no answer from '+url.split('?')[0])};
const t=await get(`https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=${box}&bboxSR=26911&imageSR=26911&size=${W},${H}&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image`,b=>b.readUInt32LE(0)===0x2a4949);
// a plain uncompressed picture file, in tiles or strips
const T={},at=t.readUInt32LE(4),SZ={1:1,3:2,4:4};for(let i=0;i<t.readUInt16LE(at);i++){const p=at+2+i*12,ty=t.readUInt16LE(p+2),n=t.readUInt32LE(p+4),s=SZ[ty];if(!s)continue;const q=n*s>4?t.readUInt32LE(p+8):p+8;T[t.readUInt16LE(p)]=Array.from({length:n},(_,k)=>s===4?t.readUInt32LE(q+k*4):s===2?t.readUInt16LE(q+k*2):t[q+k])}
if((T[259]?.[0]||1)!==1)throw Error('the heights came compressed');
const tw=T[322]?.[0]||W,th=T[323]?.[0]||T[278]?.[0]||H,off=T[324]||T[273],h=new Float32Array(W*H);off.forEach((o,k)=>{const c=Math.ceil(W/tw),X=k%c*tw,Y=(k/c|0)*th;for(let y=0;y<th&&Y+y<H;y++)for(let x=0;x<tw&&X+x<W;x++)h[(Y+y)*W+X+x]=t.readFloatLE(o+(y*tw+x)*4)});
if(!h.every(v=>v>0&&v<900))throw Error('some heights are missing');
const out=new Uint16Array(W*H);h.forEach((v,i)=>out[i]=Math.round(v*50));fs.mkdirSync(DIR,{recursive:true});fs.writeFileSync(DIR+'hills.bin',Buffer.from(out.buffer)); // real metres x 50, rows from north to south
const j=JSON.parse(await get(`https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer/8/query?geometry=${box}&geometryType=esriGeometryEnvelope&inSR=26911&outSR=26911&outFields=NAME&where=1%3D1&f=geojson`,b=>b.length>1000&&b[0]===123));
const roads=[];for(const f of j.features){const n=f.properties.NAME||'';if(!/Observatory|Vermont Canyon|Western Canyon/.test(n))continue;for(const l of f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates)roads.push({name:n,points:l.map(([x,y])=>[+((x-OX)*K).toFixed(1),+(-850-(y-OY)*K).toFixed(1)])})}
fs.writeFileSync(DIR+'roads.json',JSON.stringify(roads));console.log('hills',h.reduce((a,b)=>Math.min(a,b)).toFixed(0),'to',h.reduce((a,b)=>Math.max(a,b)).toFixed(0),'m; at the observatory',h[187*W+350].toFixed(0),'; roads',roads.map(r=>r.name+' '+r.points.length+' '+r.points[0]+' > '+r.points.at(-1)).join(' | '));
