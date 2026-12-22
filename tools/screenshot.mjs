// Renders the standard views of a unit into its folder. Run: npm run shot -- m1a2-abrams
import {chromium} from 'playwright';import http from 'http';import fs from 'fs';import {UNITS} from '../assets/index.js';
const id=process.argv[2]||Object.keys(UNITS)[0];if(!UNITS[id]){console.error('Unknown unit '+id);process.exit(1)}
const {meta}=await UNITS[id](),out=process.env.OUT||`assets/${meta.faction}/${id}`;
// zoom, camera yaw, pitch offset, turret yaw, gun elevation, show the squad. Fixed for every unit so they can be compared.
const VIEWS={hero:[.62,.50,.02,-.13,.03,0],side:[.70,-.62,.06,0,.03,0],rear:[.70,3.3,.25,-.13,.03,0],command:[0,.52,0,-.13,.03],'first-person':[1,.52,0,-.13,.03]};
if(meta.squad>1)VIEWS.squad=[.46,.95,-.12,0,.03];
const only=process.argv[3],[w,h]=(process.env.SIZE||'1920x1080').split('x').map(Number);
const srv=http.createServer((q,s)=>{const f='.'+q.url.split('?')[0].replace(/\/$/,'/index.html');if(!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':f.endsWith('js')?'text/javascript':'text/html'});s.end(fs.readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:w,height:h}});let failed=0;p.on('pageerror',e=>{failed=1;console.error(e.message)});p.on('console',m=>{if(m.type()=='error'&&!/ERR_FAILED/.test(m.text())){failed=1;console.error(m.text().slice(0,800))}});
await p.route('https://cdn.jsdelivr.net/npm/three@*/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('node_modules/three/'+new URL(r.request().url()).pathname.replace(/^.*three@[^/]+\//,''))}));await p.route('https://fonts.*/**',r=>r.abort());
await p.goto(`http://127.0.0.1:${srv.address().port}/?still=1&unit=${id}`);await p.waitForFunction(()=>window.ready,null,{timeout:200000});
for(const[n,v]of Object.entries(VIEWS)){if(only&&n!==only)continue;const d=await p.evaluate(v=>{shot(...v);return document.getElementById('c').toDataURL('image/jpeg',.88)},v);fs.writeFileSync(`${out}/${n}.jpg`,Buffer.from(d.split(',')[1],'base64'));console.log(`${out}/${n}.jpg`)}
await b.close();srv.close();process.exit(failed);
