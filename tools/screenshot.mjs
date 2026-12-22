import {chromium} from 'playwright';import http from 'http';import fs from 'fs';import path from 'path';
const srv=http.createServer((q,s)=>{const f='.'+q.url.split('?')[0].replace(/\/$/,'/index.html');if(!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':f.endsWith('js')?'text/javascript':'text/html'});s.end(fs.readFileSync(f))}).listen(8123);
const [W,H]=(process.env.SZ||'1280x720').split('x').map(Number);
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:W,height:H}});p.on('console',m=>{if(m.type()!='log')console.log(m.type(),m.text().slice(0,900))});p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.slice(0,400)));
await p.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('node_modules/three/'+new URL(r.request().url()).pathname.split('three@0.187.0/')[1])}));
await p.route('https://fonts.*/**',r=>r.abort());
let t=Date.now();await p.goto('http://localhost:8123/?still='+(process.env.S||1));await p.waitForFunction('window.ready',null,{timeout:200000});console.log('load',Date.now()-t);
for(const a of process.argv.slice(2)){const[n,...v]=a.split(',');t=Date.now();const d=await p.evaluate(v=>{shot(...v);return document.getElementById('c').toDataURL('image/jpeg',.93)},v.map(Number));fs.writeFileSync(n+'.jpg',Buffer.from(d.split(',')[1],'base64'));console.log(n,Date.now()-t)}
await b.close();srv.close();
