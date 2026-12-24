// The game: the main menu over the live map, then a battle on it. It joins the match (numbers), the army and effects (drawing) and the player's hands.
import * as THREE from 'three';
import {makeStage,reach,mix} from '../map/river/stage.js';
import {COUNT} from '../map/river/index.js';
import {stand,spot,SIZE} from '../map/river/land.js';
import {TYPES,LEVELS,DT} from './rules.js';
import {riverMatch,forces} from './river.js';
import {step,order,alive,visible,men} from './match.js';
import {makeEnemy} from './enemy.js';
import {makeArmy} from './army.js';
import {makeEffects} from './effects.js';
import {makeHud} from './hud.js';
const $=i=>document.getElementById(i),all=(q,o=document)=>[...o.querySelectorAll(q)],Q=new URLSearchParams(location.search),still=Q.has('still'),touch=matchMedia('(pointer:coarse)').matches;
const kept=(()=>{try{return JSON.parse(localStorage.getItem('generals')||'{}')}catch{return{}}})(),set={graphics:'auto',speed:'1',edge:'on',side:0,level:'normal',...kept},keep=()=>{try{localStorage.setItem('generals',JSON.stringify(set))}catch{}};
if(!LEVELS[set.level])set.level='normal';set.side=set.side?1:0;
const LOW=Q.has('low')||!Q.has('high')&&(set.graphics==='low'||set.graphics==='auto'&&touch);
let mode='menu',stage=null,army,fx,hud,match=null,think=null,side=0,chosen=new Set(),waiting=false,ended=0;
const setMode=m=>document.body.dataset.mode=mode=m;

// ---------- the menu
const HOW=[['Look round','Drag with the right button, or Q and E','Turn two fingers'],['Move the camera','W A S D, the arrow keys, or the screen edge','Drag one finger'],['Zoom','Mouse wheel','Pinch'],['Select a unit','Click it. Hold Shift to add more','Tap it'],['Select a group','Drag a box round it','Tap Box, then drag'],['All of one kind','Double click one','Double tap one'],['Your whole army','Space','Army'],['Move','Right click the ground','Tap the ground'],['Attack an enemy','Right click it','Tap it'],['Move, but stop to fight','F, then click','Attack, then tap'],['Stay and hold','H','Hold'],['Stop','X','Stop'],['Save a group','Ctrl and 1 to 9. Press the number to get it back',''],['Pause','Escape','The two bars, top left']];
$('howto').innerHTML='<ul>'+HOW.map(([a,m,t])=>`<li class="mouse"><b>${a}</b><span>${m}</span></li>`+(t?`<li class="touch"><b>${a}</b><span>${t}</span></li>`:'')).join('')+'</ul>';
let panel='home',from='menu';
function show(p){if(p==='back'){if(from==='pause'){from='menu';panel='home';setMode('play');$('menu').style.cssText='';$('paused').hidden=false;$('resume').focus();return}p='home'}panel=p;document.body.dataset.panel=p;for(const s of all('#menu section'))s.hidden=s.id!==p;const first=$(p).querySelector('button,a');if(p!=='home'||document.activeElement!==document.body)first?.focus({preventScroll:true})}
for(const b of all('[data-go]'))b.onclick=()=>show(b.dataset.go);
const radio=(box,on)=>{for(const b of all('[role=radio]',box)){const v=on(b);b.setAttribute('aria-checked',v);b.tabIndex=v?0:-1}};
// arrow keys move inside a set of choices, as screen readers expect
for(const b of all('[role=radiogroup]'))b.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!k)return;const r=all('[role=radio]',b),n=r[(r.indexOf(document.activeElement)+k+r.length)%r.length];n.click();n.focus();e.preventDefault()});
$('levels').innerHTML=Object.entries(LEVELS).map(([k,l])=>`<button role="radio" data-level="${k}">${l.name}</button>`).join('');
const paint=()=>{radio(all('.sides')[0],b=>+b.dataset.side===set.side);radio($('levels'),b=>b.dataset.level===set.level);$('lnote').textContent=LEVELS[set.level].note+'.';for(const p of all('[data-set]'))radio(p,b=>b.dataset.v===set[p.dataset.set])};paint();
for(const b of all('[data-side]'))b.onclick=()=>{set.side=+b.dataset.side;keep();paint();fly()};
for(const b of all('[data-level]'))b.onclick=()=>{set.level=b.dataset.level;keep();paint()};
for(const p of all('[data-set]'))for(const b of all('button',p))b.onclick=()=>{const k=p.dataset.set,was=set[k];set[k]=b.dataset.v;keep();paint();if(k==='graphics'&&was!==set[k]){if(from==='pause')$('gnote').textContent='The new setting starts next time you open the game.';else location.reload()}};
show('home');
// the camera circles the parked tanks of the side you picked
const tall=()=>innerWidth<innerHeight;let drift=0;
function pose(){const g=set.side?-1:1,yaw=(set.side?-Math.PI/4:Math.PI*.75)+.98+Math.sin(drift*.06)*.24,zoom=tall()?.655:.69,off=tall()?0:reach(zoom)*.33,[x,z]=spot(9*g,-690*g);return{x:x-Math.cos(yaw)*off,z:z+Math.sin(yaw)*off,yaw,zoom,pit:tall()?.05:-.12}}
const near=(a,b)=>{while(a-b>Math.PI)a-=2*Math.PI;while(b-a>Math.PI)a+=2*Math.PI;return a};
function fly(){if(stage&&mode==='menu')fast=2.6}let fast=0;

// ---------- starting and ending a battle
function parade(){match=riverMatch({});think=null;side=set.side;army.bind(match);fx.clear();hud.clear();chosen.clear()}
$('start').onclick=()=>{if(!stage){waiting=true;setMode('load');return}begin()};
let seeds=0;function begin(seed=Q.get('seed')||`${Date.now()}-${seeds++}`){waiting=false;side=set.side;const levels=[];levels[1-side]=set.level;match=riverMatch({army:forces(levels),seed});think=makeEnemy(match,1-side,set.level);army.bind(match);fx.clear();hud.clear();chosen=new Set();cardKey='';groups.length=0;ended=0;lag=0;mouse.mode='';
  const g=side?-1:1,[x,z]=spot(0,-655*g),t=stage.t,v=stage.v;Object.assign(t,{x,z,yaw:side?Math.PI:0,pit:0,zoom:.45});v.yaw=near(v.yaw,t.yaw);$('end').hidden=$('paused').hidden=true;setMode('play');document.activeElement?.blur();tell('Destroy the enemy command centre')}
function finish(){const won=match.over.winner===side,lost=match.over.winner===1-side,e=$('end');e.style.backgroundImage=`linear-gradient(90deg,#0e0b08c0,#0e0b0820 70%),url(assets/ui/${won?'victory':'defeat'}.webp)`;$('eh').textContent=won?'Victory':lost?'Defeat':'Draw';
  const house=s=>match.units.some(u=>u.side===s&&TYPES[u.type].house&&alive(u));$('why').textContent=won?house(1-side)?'The enemy has no army left.':'The enemy command centre is destroyed.':lost?house(side)?'You have no army left.':'Your command centre is destroyed.':'Both sides fell at the same moment.';
  $('stats').innerHTML=[['Time',clock(match.over.t)],['Enemies destroyed',match.lost[1-side]],['Units lost',match.lost[side]]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');e.hidden=false;setMode('over');$('again').focus()}
const leave=()=>{$('end').hidden=$('paused').hidden=true;from='menu';parade();setMode('menu');show('home');fast=2.6};
$('again').onclick=()=>begin();$('tomenu').onclick=$('quit').onclick=leave;
const pause=on=>{if(mode!=='play'||match.over)return;$('paused').hidden=!on;if(on)$('resume').focus()};$('pause').onclick=()=>pause(true);$('resume').onclick=()=>pause(false);
for(const b of all('[data-pause]'))b.onclick=()=>{$('paused').hidden=true;from='pause';show(b.dataset.pause);$('menu').style.cssText='opacity:1;visibility:visible;background:#17130ed0';setMode('panel')};
const running=()=>mode==='play'&&$('paused').hidden;
addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause(true)});

// ---------- what the player is told
const clock=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;let hush=0;
function tell(s,bad){const e=$('say');e.textContent=s;e.className=bad?'on bad':'on';hush=bad?3:4.5}
let cardKey='';function cards(){const us=match.units.filter(u=>chosen.has(u.id));for(const u of us)if(!alive(u))chosen.delete(u.id);const by={};for(const u of us)if(alive(u))(by[u.type]||=[]).push(u);const types=Object.keys(TYPES).filter(t=>by[t]),key=types.map(t=>t+by[t].length+':'+Math.round(by[t].reduce((n,u)=>n+u.health,0)/by[t].length)).join();
  for(const b of all('#orders [data-o]'))if(['advance','hold','stop'].includes(b.dataset.o))b.disabled=!types.some(t=>TYPES[t].move);if(key===cardKey)return;cardKey=key;const box=$('cards');box.textContent='';
  for(const t of types){const T=TYPES[t],g=by[t],hp=g.reduce((n,u)=>n+u.health,0)/g.length/T.health,b=document.createElement('button');b.className='card';b.setAttribute('aria-label',`${T.name[side]}, ${g.length} selected, health ${Math.round(hp*100)} percent. Select only these`);b.innerHTML=`<img src="assets/ui/${T.ids[side]}.webp" alt="">${g.length>1?`<em>${g.length}</em>`:''}<u><b class="${hp>.5?'':'low'}" style="width:${hp*100}%"></b></u><span>${T.name[side]}</span>`;b.onclick=()=>{chosen=new Set(g.map(u=>u.id));cardKey=''};box.append(b)}
  if(types.length===1){const T=TYPES[types[0]],i=document.createElement('div');i.className='info';i.innerHTML=`<strong>${T.role}</strong>${T.good?`<p>Good against: ${T.good.toLowerCase()}</p>`:''}<p>Weak against: ${T.weak.toLowerCase()}</p>`;box.append(i)}}
// the enemy's losses and hits on your own units, as they happen
let warned=-99;const A=new THREE.Vector3(),B=new THREE.Vector3();
function hear(){for(const e of match.events.splice(0)){if(e.kind==='shot'){const u=match.byId.get(e.from),t=match.byId.get(e.to);if(!u||!t)continue;if(visible(match,u,side)||visible(match,t,side))fx.shot(e,army.muzzle(u,A),army.middle(t,B));
      if(t.side===side&&match.t-warned>14){const v=stage.v,far=Math.hypot(t.x-v.x,t.z-v.z)>reach(v.zoom)*.9;if(far||TYPES[t.type].house){warned=match.t;hud.ping(t.x,t.z);tell(TYPES[t.type].house?'Your command centre is under attack':`${TYPES[t.type].role} under attack`,true)}}}
    else if(e.kind==='death'){const u=match.byId.get(e.id),T=TYPES[u.type];if(T.men)continue;if(!visible(match,u,side)&&u.side!==side)continue;const l=army.look(u);fx.explode(army.middle(u,A).clone(),T.house?3:T.move==='air'?1:1.15);fx.burn(to=>Number.isFinite(l.X)?to.set(l.X,l.y+1.2,l.Z):null,T.house?400:60,T.house?2.4:1);if(u.side===side){hud.ping(u.x,u.z);if(!T.house)tell(`${T.role} lost`,true)}}}}

// ---------- the player's hands
const mouse={x:0,y:0,on:false,mode:'',box:null,over:0},keys=new Set(),groups=[],ray=new THREE.Vector3(),eye=new THREE.Vector3();
// the place on the ground under a point of the screen
function under(x,y){const C=stage.camera;C.updateMatrixWorld();eye.setFromMatrixPosition(C.matrixWorld);ray.set(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(C).sub(eye).normalize();let a=0,b=0;const over=t=>eye.y+ray.y*t-stand(eye.x+ray.x*t,eye.z+ray.z*t);for(let t=1;t<6000;t+=Math.max(1.2,over(t)*.45)){if(over(t)<=0){b=t;break}a=t}if(!b)return null;for(let i=0;i<14;i++){const m=(a+b)/2;if(over(m)>0)a=m;else b=m}return[eye.x+ray.x*b,eye.z+ray.z*b]}
const mine=()=>match.units.filter(u=>chosen.has(u.id)&&alive(u)&&TYPES[u.type].move).map(u=>u.id);
function give(o){const ids=mine();if(!ids.length)return false;order(match,side,{...o,ids});return true}
function send(x,y,kind){const foe=hud.at(x,y,1-side);if(foe){if(give({kind:'attack',target:foe.id}))hud.call(foe.x,foe.z,true);return}const p=under(x,y);if(p&&Math.max(Math.abs(p[0]),Math.abs(p[1]))<SIZE/2+20&&give({kind,x:p[0],z:p[1]}))hud.call(p[0],p[1],kind==='advance')}
const arm=m=>{mouse.mode=mouse.mode===m?'':m;for(const b of all('#orders [aria-pressed]'))b.setAttribute('aria-pressed',String(b.dataset.o===mouse.mode))};
let lastTap=0,lastType='';function pick(x,y,add){const u=hud.at(x,y,side),now=performance.now();if(!u){return false}if(now-lastTap<380&&lastType===u.type&&TYPES[u.type].move){chosen=new Set(hud.inside({x0:0,y0:0,x1:innerWidth,y1:innerHeight},side).filter(o=>o.type===u.type).map(o=>o.id));lastTap=0;return true}lastTap=now;lastType=u.type;
  if(add){if(chosen.has(u.id))chosen.delete(u.id);else chosen.add(u.id)}else chosen=new Set([u.id]);return true}
const command={all(){chosen=new Set(match.units.filter(u=>u.side===side&&alive(u)&&TYPES[u.type].move).map(u=>u.id))},box(){arm('box')},advance(){if(mine().length)arm('advance')},hold(){give({kind:'hold'})},stop(){give({kind:'stop'})}};
for(const b of all('#orders button'))b.onclick=()=>{if(running())command[b.dataset.o]();b.blur()};

function hands(cv){const P=new Map();let how='',start=null,pd=0,pa=0;const T=()=>stage.t,drag=(dx,dy)=>{const m=reach(T().zoom)*.0011*1.05;stage.pan(dx*m,dy*m*1.35)};cv.oncontextmenu=e=>e.preventDefault();
  cv.addEventListener('wheel',e=>{e.preventDefault();if(!running())return;const d=-Math.sign(e.deltaY)*Math.min(.05,Math.abs(e.deltaY)*.0006),b=d>0&&under(e.clientX,e.clientY),t=T(),z=t.zoom;t.zoom=Math.max(.12,Math.min(.8,z+d));if(b){const k=Math.min(.35,(t.zoom-z)*7);t.x+=(b[0]-t.x)*k;t.z+=(b[1]-t.z)*k}},{passive:false});
  cv.addEventListener('pointerdown',e=>{if(!running())return;cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);pd=pa=0;if(P.size>1){how='pinch';mouse.box=null;return}start=[e.clientX,e.clientY,e.button,false];const finger=e.pointerType==='touch';how=e.button===2?'turn':e.button===1?'pan':finger&&mouse.mode!=='box'?'pan':'box'});
  cv.addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=e.pointerType==='mouse';const p=P.get(e.pointerId);if(!p||!running())return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
    if(how==='pinch'){if(P.size<2)return;const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=Math.atan2(b[1]-a[1],b[0]-a[0]);if(pd){T().zoom=Math.max(.12,Math.min(.8,T().zoom+(d-pd)*.0022));let q=r-pa;if(q>Math.PI)q-=2*Math.PI;if(q<-Math.PI)q+=2*Math.PI;T().yaw+=q;drag(dx/2,dy/2)}pd=d;pa=r;return}
    if(!start)return;if(!start[3]&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<(e.pointerType==='touch'?10:5))return;start[3]=true;if(how==='pan')drag(dx,dy);else if(how==='turn')stage.turn(dx,dy);else mouse.box={on:true,x0:start[0],y0:start[1],x1:e.clientX,y1:e.clientY}});
  const up=(e,lost)=>{if(!P.delete(e.pointerId))return;const s=start,b=mouse.box;if(how==='pinch'){if(!P.size)how='';start=null;return}start=null;mouse.box=null;how='';if(lost||!s||!running())return;const x=e.clientX,y=e.clientY,finger=e.pointerType==='touch';
    if(s[3]){if(b){const got=hud.inside(b,side).map(u=>u.id);if(got.length||!e.shiftKey)chosen=new Set([...(e.shiftKey?chosen:[]),...got]);if(mouse.mode==='box')arm('box')}return}
    if(s[2]===2){if(mouse.mode)arm(mouse.mode);else send(x,y,'move');return}if(s[2]===1)return;
    if(mouse.mode==='advance'){send(x,y,'advance');arm('advance');return}if(mouse.mode==='box'){arm('box')}
    if(pick(x,y,e.shiftKey))return;if(finger&&mine().length)send(x,y,'move');else if(!e.shiftKey)chosen.clear()};
  cv.addEventListener('pointerup',e=>up(e));cv.addEventListener('pointercancel',e=>up(e,true));document.addEventListener('pointerleave',()=>mouse.on=false);
  const mini=$('mini');let held=false;const go=e=>{const[x,z]=hud.place(e,side);T().x=x;T().z=z};mini.oncontextmenu=e=>e.preventDefault();mini.addEventListener('pointerdown',e=>{if(!running())return;mini.setPointerCapture(e.pointerId);if(e.button===2||mouse.mode==='advance'){const[x,z]=hud.place(e,side),k=mouse.mode==='advance'?'advance':'move';if(give({kind:k,x,z}))hud.call(x,z,k==='advance');if(mouse.mode)arm(mouse.mode);return}held=true;go(e)});mini.addEventListener('pointermove',e=>{mouse.on=false;if(held)go(e)});for(const n of['pointerup','pointercancel'])mini.addEventListener(n,()=>held=false);
  addEventListener('keydown',e=>{if(e.key==='Escape'){if(mode==='panel'||mode==='menu'&&panel!=='home')show('back');else if(mode==='play'){if(mouse.mode)arm(mouse.mode);else pause($('paused').hidden)}return}if(!running()||e.altKey||e.metaKey)return;const k=e.key.length===1?e.key.toLowerCase():e.key;
    if(/^[1-9]$/.test(k)){e.preventDefault();if(e.ctrlKey){groups[k]=mine();tell(`Group ${k} saved`)}else if(groups[k]){const us=groups[k].filter(i=>alive(match.byId.get(i)));if(us.length&&us.length===chosen.size&&us.every(i=>chosen.has(i))){const u=match.byId.get(us[0]);T().x=u.x;T().z=u.z}chosen=new Set(us)}return}if(e.ctrlKey)return;
    if(k===' '){e.preventDefault();command.all()}else if(k==='f')command.advance();else if(k==='h')command.hold();else if(k==='x')command.stop();else if(k==='+'||k==='=')T().zoom=Math.min(.8,T().zoom+.05);else if(k==='-')T().zoom=Math.max(.12,T().zoom-.05);else keys.add(k)});
  addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));addEventListener('blur',()=>{keys.clear();mouse.on=false})}
function travel(dt){const on=(...k)=>k.some(k=>keys.has(k))?1:0,E=3,edge=set.edge==='on'&&mouse.on&&!mouse.box;let f=on('w','ArrowUp')-on('s','ArrowDown'),g=on('d','ArrowRight')-on('a','ArrowLeft');if(edge){if(mouse.y<=E)f=1;if(mouse.y>=innerHeight-1-E)f=-1;if(mouse.x<=E)g=-1;if(mouse.x>=innerWidth-1-E)g=1}
  const s=Math.max(8,reach(stage.t.zoom)*.75)*dt*set.speed;if(f||g)stage.pan(-g*s,f*s);const r=on('e')-on('q');if(r)stage.t.yaw+=r*dt*1.5}

// ---------- every picture
let lag=0,count=0,lift=0,corners=[];
function frame(dt){const {v,t}=stage;
  if(mode==='menu'||mode==='load'||mode==='panel'&&!think){drift+=dt;const p=pose();fast=Math.max(0,fast-dt);p.yaw=near(p.yaw,v.yaw);Object.assign(t,p)}
  else if(running())travel(dt);
  if(running()||mode==='over'||match.over&&mode==='play'){lag=Math.min(.35,lag+dt);while(lag>=DT){lag-=DT;army.remember();think?.();step(match);hear()}if(match.over&&mode==='play'&&!ended)ended=2.6;if(ended&&mode==='play'&&(ended-=dt)<=0)finish()}
  const live=mode==='play'||mode==='over';
  stage.frame(dt,()=>{{// on a phone held upright the menu covers the lower part, so the picture moves up
    const want=!live&&tall()?panel==='setup'?.25:.1:0;lift+=(want-lift)*Math.min(1,dt*(live?20:5));const C=stage.camera;if(lift>.004)C.setViewOffset(innerWidth,innerHeight,0,innerHeight*lift,innerWidth,innerHeight);else if(C.view)C.clearViewOffset()}
    stage.camera.updateMatrixWorld();const moved=army.update(stage.camera,running()||mode!=='play'?dt:0,think?lag/DT:1,think?side:set.side);if(moved&&(!LOW||count%3===0))stage.redraw();if($('paused').hidden)fx.update(dt,stage.camera,stage.r.domElement.height);count++;
    if(live){if(mouse.on&&!mouse.box&&count%4===0){const u=hud.at(mouse.x,mouse.y);mouse.over=u&&u.side!==side&&chosen.size?u.id:0;stage.r.domElement.style.cursor=mouse.mode==='advance'||mouse.over?'crosshair':u?'pointer':'default'}hud.draw(stage.camera,dt,{match,side,chosen,box:{...(mouse.box||{}),over:mouse.over},far:reach(v.zoom)});
      if(count%8===0){corners=[[0,0],[innerWidth,0],[innerWidth,innerHeight],[0,innerHeight]].map(p=>under(...p)||null);if(corners.some(c=>!c||Math.hypot(...c)>2600)){const y=innerHeight*.28;corners[0]=under(0,y);corners[1]=under(innerWidth,y)}corners=corners.filter(Boolean)}
      hud.small(stage.camera,dt,{match,side,chosen,corners});if(count%6===0){cards();$('clock').textContent=clock(match.t);const n=match.units.filter(u=>u.side===side&&alive(u)&&TYPES[u.type].move).length;$('count').textContent=`${n} units, ${match.lost[1-side]} destroyed`}}else hud.draw(stage.camera,dt,{})});
  if(hush&&(hush-=dt)<=0){hush=0;$('say').className=''}}

async function boot(){let n=0;const bar=$('load').querySelector('b'),up=x=>bar.style.width=x*100+'%';
  stage=null;const s=await makeStage({cv:$('c'),LOW,only:(Q.get('only')||'ground,plants,buildings,props,bridge,dressing,smoke').split(','),say:t=>$('note').textContent=t,step:()=>up(++n/(COUNT-1)*.6)});
  const ground=stand;army=makeArmy({scene:s.scene,low:LOW,ground,say:t=>$('note').textContent=t});fx=makeEffects({scene:s.scene,low:LOW,ground,overlay:s.overlay});hud=makeHud({sheet:$('over'),mini:$('mini'),army,ground,point:new THREE.Vector3()});stage=s;hands($('c'));parade();Object.assign(s.v,pose());Object.assign(s.t,s.v);
  if(s.map.failed.length)$('note').textContent='Some of the map did not load: '+s.map.failed.join(', ');
  if(!still)s.run(frame);const every=setInterval(()=>up(.6+.4*[...army.kinds.values()].filter(k=>k.ready).length/14),200);
  // the picture gives way to the live map once the first tanks stand there
  const first=setInterval(()=>{if(army.kinds.get('tank1')?.ready){clearInterval(first);document.body.classList.add('live')}},100);
  army.ready.then(()=>{clearInterval(every);up(1);if(waiting)begin();window.ready=1});
  // for tests
  window.game={reach,stage:s,army,fx,hud,frame,begin,get match(){return match},get mode(){return mode},select:ids=>{chosen=new Set(ids)},order:o=>order(match,side,o),chosen:()=>[...chosen],project:(u)=>{const l=army.look(u);return hud.screen(s.camera,l.X,l.y+1,l.Z)}}}
boot().catch(e=>{console.error(e);$('note').textContent='This browser could not start the 3D view. Try a current version of Chrome, Edge or Safari.';setMode('menu');$('start').disabled=true});
