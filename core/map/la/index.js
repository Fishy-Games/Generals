// The LA map: every part loads by itself, so one that fails leaves the rest standing. Same loader as core/map/index.js
import {loadLand} from './land.js';
const PARTS={ground:()=>import('./ground.js'),buildings:()=>import('./buildings.js'),structures:()=>import('./structures.js'),landmarks:()=>import('./landmarks.js'),dressing:()=>import('./dressing.js'),units:()=>import('./units.js')};
export const COUNT=Object.keys(PARTS).length;
export async function addMap(scene,ctx,step=()=>{}){
  await loadLand();ctx={base:new URL('../../../assets/map/',import.meta.url).href,...ctx};const got={},failed=[],why={};
  const say=e=>String(e?.message||(e?.target?.src?'could not load '+e.target.src.split('/').pop():e?.type||e)).slice(0,140);
  await Promise.all(Object.entries(PARTS).filter(([n])=>!ctx.only||ctx.only.includes(n)).map(async([name,load])=>{try{let g;try{g=await(await load()).add(ctx)}catch(e){ // try once more: past any old copy the browser kept, and with the lighter version, in case memory ran out
      console.warn(`map part ${name}, second try:`,say(e));why[name]=say(e);g=await(await import(`./${name}.js?again=${Date.now()}`)).add({...ctx,low:true})}
    g.name='map:'+name;scene.add(g);got[name]=g;step(name)}catch(e){failed.push(name);why[name]=[why[name],say(e)].filter((x,i,a)=>x&&a.indexOf(x)===i).join('; then ');console.error(`map part ${name} left out:`,e)}}));
  return{parts:got,failed,why,update:camera=>{let redraw=false;for(const n in got)if(got[n].userData.update?.(camera)===true)redraw=true;return redraw}}} // true: something changed that casts a shadow
