// The whole map: ground, plants, buildings and clutter. Each part loads by itself, so one that fails leaves the rest standing
const PARTS={ground:()=>import('./ground.js'),plants:()=>import('./plants.js'),buildings:()=>import('./buildings.js'),clutter:()=>import('./clutter.js'),landmarks:()=>import('./landmarks.js')};
export async function addMap(scene,ctx,step=()=>{}){
  ctx={base:new URL('../../assets/map/',import.meta.url).href,...ctx};const got={},failed=[];
  await Promise.all(Object.entries(PARTS).map(async([name,load])=>{try{const g=await(await load()).add(ctx);g.name='map:'+name;scene.add(g);got[name]=g;step(name)}catch(e){failed.push(name);console.error(`map part ${name} left out:`,e)}}));
  return{parts:got,failed,update:camera=>{let redraw=false;for(const n in got)if(got[n].userData.update?.(camera)===true)redraw=true;return redraw}}} // true: something changed that casts a shadow
