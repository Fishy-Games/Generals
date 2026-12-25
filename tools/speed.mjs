// The speed limit for big battles: 100 units against 100 on Dry River, on a computer screen. Frames a second differ from computer to
// computer, triangles and draw calls don't, so those are counted. Nothing is really drawn: three.js counts each draw and the graphics call
// does nothing, so no graphics card is needed. It fails when a number is more than MORE above TODAY. When a number gets much lower, it says
// so: then lower TODAY, so that the gain is kept. tools/play.mjs runs it (npm run play -- speed), and GitHub in a job of its own
const TARGET=1500000; // triangles in view, from AGENTS.md
const ARMY={tank:30,carrier:15,air:10,squad:25,rocket:12,heli:8}; // the 100 units of each side, front rank first
// along, ahead: the point looked at, in metres sideways and towards the enemy from the middle of the map. units: the fewest that must be in view
const VIEWS={
  // the command view, both armies on the screen
  command:{name:'command view',zoom:.37,pit:0,yaw:0,along:0,ahead:-20,units:195},
  // the most triangles in view of about 2,700 views tried: a little closer, tilted right down and turned a quarter turn, to look along the front
  worst:{name:'worst view',zoom:.55,pit:-.5,yaw:-Math.PI/2,along:-40,ahead:-50,units:180}};
// measured on 25 December 2026
const TODAY={
  command:{main:1647054,shadow:1133816,shade:1332916,calls:355},
  worst:{main:3858632,shadow:3220013,shade:3290313,calls:643}};
// Proposed. The same code gives the same numbers, but for about 10 triangles where the pumps happen to stand, so none of this is for chance.
// It is room for a small honest addition. A tenth more detail on the tanks' lighter versions costs 1.2 to 2.2% and fails
const MORE=.01;
// shade: computers draw everything once more, for the soft shade where things meet
const PICTURES={main:'main picture',shadow:'shadow picture',shade:'contact shading'};

// runs in the page
async function count([army,views]){
  const g=window.game,s=g.stage,[{spawn},{spot,EAST},{SPECS}]=await Promise.all(['match.js','../map/river/land.js','rules.js'].map(f=>import(new URL('core/game/'+f,location.href))));
  g.begin('speed');g.test.sleep();const m=g.match;
  // two blocks of 20 units across, facing each other over the river. All are seen by both sides, so the enemy's are drawn too
  for(const side of[0,1])Object.entries(army).flatMap(([type,n])=>Array(n).fill(type)).forEach((type,i)=>{const move=SPECS[side][type].move;let[x,z]=spot((i%20-9.5)*7,(side?1:-1)*(30+Math.floor(i/20)*11));
    if(move!=='air')[x,z]=m.nav.near(move,x,z);spawn(m,{side,type,x,z,turn:EAST+side*Math.PI}).seen=[Infinity,Infinity]});
  for(const end=performance.now()+90000;!m.units.every(u=>g.army.kinds.get(u.type+u.side)?.ready);){if(performance.now()>end)return{wrong:'some units did not load'};await new Promise(r=>setTimeout(r,100))}
  // a part of the map that failed, or came back in its lighter version, would make the count too low
  const lost=Object.keys(s.map.why);if(lost.length)return{wrong:'part of the map did not load: '+lost.join(', ')};
  const r=s.r,info=r.info.render,shadows=r.shadowMap.render.bind(r.shadowMap),one=r.renderBufferDirect;let sun=false,n;
  r.shadowMap.render=(...a)=>{sun=true;shadows(...a);sun=false};
  r.renderBufferDirect=(...a)=>{const t=info.triangles,c=info.calls;one(...a);n[sun?'shadow':s.scene.overrideMaterial?'shade':'main']+=info.triangles-t;n.calls+=info.calls-c};
  return{got:Object.fromEntries(Object.entries(views).map(([k,v])=>{const[x,z]=spot(v.along,v.ahead),view={x,z,yaw:v.yaw,pit:v.pit,zoom:v.zoom};Object.assign(s.v,view);Object.assign(s.t,view);
    s.map.parts.plants.userData.mow();s.redraw();n={main:0,shadow:0,shade:0,calls:0};g.frame(0);return[k,{...n,units:m.units.filter(u=>SPECS[u.side][u.type].move&&g.army.look(u).shown).length}]}))}}

// runs before the page does: a tiny picture, and the graphics calls that do the work do nothing. It halves the loading without a graphics card
export const noDrawing=()=>{Object.defineProperty(window,'devicePixelRatio',{value:.1});for(const f of['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements','clear','clearBufferfv','blitFramebuffer','generateMipmap'])WebGL2RenderingContext.prototype[f]=()=>{}};

// p: play.html?high&still, opened with noDrawing. Prints every number, and leaves the same words on the page for its picture
export async function speed(p){await p.waitForFunction(()=>window.ready);const{got,wrong}=await p.evaluate(count,[ARMY,VIEWS]);if(wrong)return wrong;
  const faults=[],words=[],say=x=>Math.round(x).toLocaleString('en');
  for(const[k,v]of Object.entries(VIEWS)){const now=got[k],today=TODAY[k],all=now.main+now.shadow+now.shade;
    words.push(`${v.name}, ${now.units} of 200 units in view: ${say(now.main)} triangles in view, target ${say(TARGET)} (${(now.main/TARGET).toFixed(2)} times). All pictures together ${say(all)}`);
    if(now.units<v.units)faults.push(`${v.name}: only ${now.units} units in view, so the count means nothing`);
    for(const[key,name]of Object.entries({...PICTURES,calls:'draw calls'})){const most=today[key]*(1+MORE);
      words.push(`  ${name.padEnd(16)}${say(now[key]).padStart(10)}   today ${say(today[key]).padStart(10)}   limit ${say(most).padStart(10)}`);
      if(now[key]>most)faults.push(`${v.name}, ${name}: ${say(now[key])} is over the limit of ${say(most)}`);else if(now[key]<today[key]*(1-MORE))words.push(`  ${name} is lighter than TODAY in tools/speed.mjs: lower it there`)}}
  console.log(words.map(w=>'     '+w).join('\n'));await p.setContent(`<pre style="font:16px/1.6 monospace;white-space:pre-wrap">${words.join('\n')}</pre>`);
  return faults.join('. ')}
