// Renders the standard views of a unit into its folder. Run: npm run shot -- m1a2-abrams
import {chromium} from 'playwright';import http from 'http';import fs from 'fs';import {UNITS} from '../assets/index.js';import {fingerprint,fakeCanvas,members} from './fingerprint.mjs';import {clipNames} from '../core/soldier.js';
const id=process.argv[2]||Object.keys(UNITS)[0];if(!UNITS[id]){console.error('Unknown unit '+id);process.exit(1)}
fakeCanvas();const unit=await UNITS[id](),{meta}=unit,all=members(unit),first=all[0],print=fingerprint(all,true),moving=fingerprint(all),has=meta.kind==='infantry'?clipNames(first):[],out=process.env.OUT||`assets/${meta.faction}/${id}`;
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
// soldiers: one sheet with a frame from each movement
if(meta.kind==='infantry'&&(!only||only==='movements')){await p.setViewportSize({width:480,height:480});await p.waitForFunction(()=>window.C.aspect===1);
  const S=[['aim',0],['idle',.1],['walk_forward',.1],['run_forward',.35],['crouch',0],['crouch_forward',.2],['prone',0],['prone_forward',.35],['jump',.37],['reload',.27],['death',.33],['death',1],['rocket_ready',.42],['rocket_ready',.62],['rocket_aim',0],['rocket_fire',.08],['work',.1],['suppress',.03],['pinned',.13]].filter(([n])=>has.includes(n));
  const d=await p.evaluate(S=>{const o=document.createElement('canvas');o.width=1920;o.height=Math.ceil(S.length/4)*480;const g=o.getContext('2d'),c=document.getElementById('c');S.forEach(([n,t],i)=>{arm(/^rocket/.test(n));anim(n,t,1);const low=/prone|death|pinned|suppress/.test(n)&&t!==.33;shot(low?.70:.77,-.62,low?.25:.05,0,.03,0);const x=i%4*480,y=(i>>2)*480;g.drawImage(c,x,y,480,480);g.fillStyle='#fff';g.font='600 24px Arial';g.shadowColor='#000';g.shadowBlur=8;g.fillText(n.replace('_',' '),x+16,y+34)});return o.toDataURL('image/jpeg',.88)},S);
  fs.writeFileSync(`${out}/movements.jpg`,Buffer.from(d.split(',')[1],'base64'));console.log(`${out}/movements.jpg`)}
// jets: one sheet with the hinged parts in use. Each frame: name, lever settings, camera
if(first.moving&&(!only||only==='movements')){await p.setViewportSize({width:960,height:540});await p.waitForFunction(()=>Math.abs(window.C.aspect-16/9)<.01);
  const S=[['Control check',{pitch:.8,roll:.5,yaw:.8},[.66,3.5,.30,0,.03,0]],['Weapon bays open',{bays:1},[.80,-.10,-.03,0,.03,0]],['Canopy open',{canopy:1},[.76,.72,.30,0,.03,0]],['Gear up',{gear:1},[.70,.30,.0,0,.03,0]]];
  const d=await p.evaluate(S=>{const o=document.createElement('canvas');o.width=1920;o.height=1080;const g=o.getContext('2d'),c=document.getElementById('c');S.forEach(([n,l,v],i)=>{levers(l);shot(...v);const x=i%2*960,y=(i>>1)*540;g.drawImage(c,x,y,960,540);g.fillStyle='#fff';g.font='600 26px Arial';g.shadowColor='#000';g.shadowBlur=8;g.fillText(n,x+18,y+38);g.shadowBlur=0});levers({});return o.toDataURL('image/jpeg',.88)},S);
  fs.writeFileSync(`${out}/movements.jpg`,Buffer.from(d.split(',')[1],'base64'));console.log(`${out}/movements.jpg`)}
// note which version of the unit each picture shows, so npm run check can spot old ones
if(!failed&&!process.env.OUT){const f=out+'/renders.json',r=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{};for(const v of[...Object.keys(VIEWS),...(meta.kind==='infantry'||first.moving?['movements']:[])])if(!only||only===v)r[v]=v==='movements'?moving:print;fs.writeFileSync(f,JSON.stringify(r,null,2)+'\n')}
await b.close();srv.close();process.exit(failed);
