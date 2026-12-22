// Exports units to export/<faction>/<unit-id>.glb for Godot, Unity, Unreal or Blender. Run: npm run export  or  npm run export -- m1a2-abrams
import {chromium} from 'playwright';import http from 'http';import fs from 'fs';import {UNITS} from '../assets/index.js';
const ids=process.argv[2]?[process.argv[2]]:Object.keys(UNITS);let bad=0;
const srv=http.createServer((q,s)=>{const f='.'+q.url.split('?')[0];if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':f.endsWith('js')?'text/javascript':'text/html'});s.end(fs.readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),p=await b.newPage();p.on('pageerror',e=>{bad++;console.error(e.message)});
await p.route('https://cdn.jsdelivr.net/npm/three@*/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('node_modules/three/'+new URL(r.request().url()).pathname.replace(/^.*three@[^/]+\//,''))}));
await p.goto(`http://127.0.0.1:${srv.address().port}/tools/export.html`);await p.waitForFunction(()=>window.ready,null,{timeout:60000});
for(const id of ids){const r=await p.evaluate(i=>exportUnit(i),id),data=Buffer.from(r.file,'base64'),out=`export/${r.faction}`;
  const ok=r.before===r.after&&!r.missing.length&&r.size.every((v,i)=>Math.abs(v-r.sizeBack[i])<.002);if(!ok)bad++;
  fs.mkdirSync(out,{recursive:true});fs.writeFileSync(`${out}/${id}.glb`,data);
  console.log(`${ok?'ok  ':'FAIL'} ${out}/${id}.glb  ${(data.length/1e6).toFixed(1)} MB, ${r.after} of ${r.before} triangles, ${r.vertices} vertices, ${r.sizeBack.join(' x ')} m${r.missing.length?', missing '+r.missing:''}`)}
await b.close();srv.close();process.exit(bad?1:0);
