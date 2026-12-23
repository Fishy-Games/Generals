// The whole map: ground, plants, buildings and clutter. Each part loads by itself, so one that fails leaves the rest standing
const PARTS={ground:()=>import('./ground.js'),plants:()=>import('./plants.js'),buildings:()=>import('./buildings.js'),clutter:()=>import('./clutter.js'),landmarks:()=>import('./landmarks.js')};
export async function addMap(scene,ctx,step=()=>{}){
  ctx={base:new URL('../../assets/map/',import.meta.url).href,...ctx};const got={},failed=[],why={};
  const say=e=>String(e?.message||(e?.target?.src?'could not load '+e.target.src.split('/').pop():e?.type||e)).slice(0,140);
  await Promise.all(Object.entries(PARTS).map(async([name,load])=>{try{let g;try{g=await(await load()).add(ctx)}catch(e){ // try once more: past any old copy the browser kept, and with the lighter version, in case memory ran out
      console.warn(`map part ${name}, second try:`,say(e));why[name]=say(e);g=await(await import(`./${name}.js?again=${Date.now()}`)).add({...ctx,low:true})}
    g.name='map:'+name;scene.add(g);got[name]=g;step(name)}catch(e){failed.push(name);why[name]=[why[name],say(e)].filter((x,i,a)=>x&&a.indexOf(x)===i).join('; then ');console.error(`map part ${name} left out:`,e)}}));
  return{parts:got,failed,why,update:camera=>{let redraw=false;for(const n in got)if(got[n].userData.update?.(camera)===true)redraw=true;return redraw}}} // true: something changed that casts a shadow
