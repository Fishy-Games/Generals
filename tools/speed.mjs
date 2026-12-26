// The speed limit for big battles, on a computer screen. Frames a second differ from computer to computer, triangles and draw calls don't,
// so those are counted. Nothing is really drawn: three.js counts each draw and the graphics call does nothing, so no graphics card is needed.
// It looks at 100 units against 100 on Dry River from two places, and at a fight in a base with one of every kind of unit and building.
// A kind of which nothing is drawn there fails. A kind that is built as a line (it has a piece length, as walls do) is not put there as a
// unit: put real pieces in the scene, and give their meshes userData.kind.
// tools/play.mjs runs it (npm run play -- speed), and GitHub in a job of its own.
//
// THE RULE. The numbers in TODAY go up only in a pull request that says why and by how much, and only when the reviewer agrees.
// They go down whenever the game gets lighter. If the test fails, first make the distant copy lighter: MOST in core/game/army.js
//
// A new kind of unit needs no line here. Its copies may have as many triangles as those of the heaviest of its own sort today (vehicle,
// soldier, aircraft or building, with the airfield on its own). Give it a line when you next change TODAY
const TARGET=1500000; // triangles in view, from AGENTS.md
const ARMY={tank:30,carrier:15,air:10,squad:25,rocket:12,heli:8}; // the 100 units of each side, front rank first
// along, ahead: the point looked at, in metres sideways and towards the enemy from the middle of the map. units: the fewest that must be in view
const VIEWS={
  // the command view, both armies on the screen
  command:{name:'command view',zoom:.37,pit:0,yaw:0,along:0,ahead:-20,units:195},
  // the most triangles in view of about 2,700 views tried: a little closer, tilted right down and turned a quarter turn, to look along the front
  worst:{name:'worst view',zoom:.55,pit:-.5,yaw:-Math.PI/2,along:-40,ahead:-50,units:180}},
  // at the American command centre, both sides' units and buildings among each other. A new kind comes in by itself, so no total here is limited
  BASE={zoom:.37,pit:0,yaw:0,along:0,ahead:-870};
// measured on 25 December 2026. kinds: one unit of each side together, [its copy for the middle distance, its copy for far off, its draw calls]
const TODAY={
  command:{main:1647054,shadow:1133816,shade:1332916,calls:355},
  worst:{main:3858632,shadow:3220013,shade:3290313,calls:644},
  kinds:{
    tank:[42289,9434,4],carrier:[44656,10121,10],air:[28208,7113,4],heli:[26847,6885,6],squad:[41945,6990,2],
    rocket:[25182,4198,4],jet:[31488,9335,32],giant:[50230,13489,42],engineer:[25176,4011,2],truck:[29555,7396,4],
    post:[23426,5826,2],drone:[15831,4514,4],centre:[93953,16418,8],supply:[91716,13958,10],power:[93187,17223,10],
    barracks:[95070,17066,10],factory:[99726,16197,10],heliport:[94874,17129,10],repair:[92927,16421,12],radar:[107116,19829,12],
    airfield:[198016,42335,72]}};
// Proposed, for triangles. The same code gives the same numbers, but for about 10 triangles where the pumps happen to stand, so none of this
// is for chance. It is room for a small honest addition. A tenth more detail on the tanks' lighter versions costs 1.2 to 2.2% and fails.
// Draw calls are exact, so they get no room
const MORE=.01;
// shade: computers draw everything once more, for the soft shade where things meet
const PICTURES={main:'main picture',shadow:'shadow picture',shade:'contact shading'};

// runs in the page
async function count([army,views,base]){
  const g=window.game,s=g.stage,[{spawn},{spot,EAST},{SPECS}]=await Promise.all(['match.js','../map/river/land.js','rules.js'].map(f=>import(new URL('core/game/'+f,location.href))));
  // a new battle with these on the map: [side, type, along, ahead]. All are seen by both sides, so the enemy's are drawn too
  let mine;
  const field=async(list,high=Infinity)=>{g.begin('speed');g.test.sleep();const m=g.match;mine=[];
    for(const[side,type,along,ahead]of list){const move=SPECS[side][type].move;let[x,z]=spot(along,ahead);if(move&&move!=='air')[x,z]=m.nav.near(move,x,z);const u=spawn(m,{side,type,x,z,turn:EAST+side*Math.PI});u.seen=[Infinity,Infinity];u.alt=Math.min(u.alt,high);mine.push(u)}
    const late=()=>m.units.filter(u=>!g.army.kinds.get(u.type+u.side)?.ready);
    for(const end=performance.now()+300000;late().length;){if(performance.now()>end)throw new Error('these units did not load: '+[...new Set(late().map(u=>`${SPECS[u.side][u.type].ids[u.side]} (${u.type})`))].join(', '));await new Promise(r=>setTimeout(r,100))}};
  const r=s.r,info=r.info.render,shadows=r.shadowMap.render.bind(r.shadowMap),one=r.renderBufferDirect,kindOf=new Map();let sun=false,n,drawn;
  r.shadowMap.render=(...a)=>{sun=true;shadows(...a);sun=false};
  r.renderBufferDirect=(...a)=>{const t=info.triangles,c=info.calls;one(...a);if(n){n[sun?'shadow':s.scene.overrideMaterial?'shade':'main']+=info.triangles-t;n.calls+=info.calls-c}const kind=kindOf.get(a[4])||a[4].userData.kind;if(kind)drawn?.add(kind)};
  const look=v=>{const[x,z]=spot(v.along,v.ahead),view={x,z,yaw:v.yaw,pit:v.pit,zoom:v.zoom};Object.assign(s.v,view);Object.assign(s.t,view);s.map.parts.plants.userData.mow();s.redraw();n={main:0,shadow:0,shade:0,calls:0};g.frame(0);
    const got={...n,units:mine.filter(u=>g.army.look(u).shown).length};n=null;return got};
  // two blocks of 20 units across, facing each other over the river
  await field([0,1].flatMap(side=>Object.entries(army).flatMap(([type,n])=>Array(n).fill(type)).map((type,i)=>[side,type,(i%20-9.5)*7,(side?1:-1)*(30+Math.floor(i/20)*11)])));
  // a part of the map that failed, or came back in its lighter version, would make the count too low
  const lost=Object.keys(s.map.why);if(lost.length)throw new Error('part of the map did not load: '+lost.join(', '));
  const got=Object.fromEntries(Object.entries(views).map(([k,v])=>[k,look(v)]));
  // one of every kind for each side, nine across and close together, so that all stay in view however many kinds come. Flyers come down low: a
  // spy drone at its own height of 90 m is over the top of the picture
  await field([0,1].flatMap(side=>Object.keys(SPECS[side]).filter(type=>!SPECS[side][type].piece).map((type,i)=>[side,type,base.along+(i%9-4)*22,base.ahead+(side?1:-1)*(12+Math.floor(i/9)*22)])),30);
  // walls and the like are lines of pieces, drawn by core/game/wallview.js: one of each for each side, behind the rest
  {const{stand}=await import(new URL('core/game/walls.js',location.href)),lines=Object.keys(SPECS[0]).filter(type=>SPECS[0][type].piece),walls=()=>s.scene.getObjectByName('walls').children;
    for(const side of[0,1])lines.forEach((type,i)=>{const[x,z]=spot(base.along+(i-2.5)*17,base.ahead+(side?1:-1)*2);stand(g.match,side,type,x,z,EAST).seen=[Infinity,Infinity]});
    for(const end=performance.now()+300000;!lines.every(type=>walls().some(m=>m.userData.kind===type));){if(performance.now()>end)throw new Error('the walls did not load');g.frame(0);await new Promise(r=>setTimeout(r,100))}}
  // whose each drawn shape is, to see that every kind really is in the picture
  for(const side of[0,1])for(const type of Object.keys(SPECS[side])){const K=g.army.kinds.get(type+side),shapes=[...(K?.pieces||[]).flatMap(p=>p.levels.flat()),...(K?.men||[]).flatMap(r=>r.poses.flat(2))];
    K?.full?.root.traverse(o=>shapes.push(o));for(const m of shapes)kindOf.set(m,type)}
  drawn=new Set();got.base={...look(base),of:mine.length};got.unseen=Object.keys(SPECS[0]).filter(type=>!drawn.has(type));drawn=null;
  // what one unit of a kind costs: the triangles of its two lighter copies, and how often the computer is asked to draw it
  const tris=list=>list.reduce((n,m)=>n+(m.geometry.index||m.geometry.attributes.position).count/3,0),kinds={};
  for(const side of[0,1])for(const[type,T]of Object.entries(SPECS[side])){if(T.piece)continue;const K=g.army.kinds.get(type+side),k=kinds[type]||={near:0,far:0,calls:0,sort:T.house?T.mid?'airfield':'building':T.move};
    for(const p of K.pieces||[]){k.near+=tris(p.levels[0]);k.far+=tris(p.levels[1]);k.calls+=p.levels[0].length}
    // a squad: each man is a copy of the pose of his role
    for(const r of K.men)k.calls+=r.poses[0][0].length;
    for(let i=0;i<(T.men||0);i++){const[near,far]=K.men[Math.min(i,K.men.length-1)].poses[0];k.near+=tris(near);k.far+=tris(far)}}
  return{...got,kinds}}

// runs before the page does: a tiny picture, and the graphics calls that do the work do nothing. It halves the loading without a graphics card.
// The game pauses a moment after each unit it loads, so that a player's battle stays smooth. Here nobody plays, so short pauses are left out
export const noDrawing=()=>{const wait=window.setTimeout;window.setTimeout=(f,ms,...a)=>wait(f,ms>250?ms:0,...a);Object.defineProperty(window,'devicePixelRatio',{value:.1});for(const f of['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements','clear','clearBufferfv','blitFramebuffer','generateMipmap'])WebGL2RenderingContext.prototype[f]=()=>{}};

const say=x=>Math.round(x).toLocaleString('en'),COPY=['copy for the middle distance','copy for far off','draw calls'];
// what tools/play.mjs says last, after every page
export const last=[];
// p: play.html?high&still, opened with noDrawing. Prints every number, and leaves the same words on the page for its picture
export async function speed(p){await p.waitForFunction(()=>window.ready);const got=await p.evaluate(count,[ARMY,VIEWS,BASE]);
  const faults=[],words=[],lighter=[],heavy=[],parts=[];let over=false;
  const total=(name,now,of)=>words.push(`${name}, ${now.units} of ${of} units in view: ${say(now.main)} triangles in view, target ${say(TARGET)} (${(now.main/TARGET).toFixed(2)} times). All pictures together ${say(now.main+now.shadow+now.shade)}`);
  const row=(name,now,today,most)=>words.push(`  ${name.padEnd(30)}${say(now).padStart(10)}   today ${(today===undefined?'new':say(today)).padStart(10)}   limit ${say(most).padStart(10)}`);
  for(const[k,v]of Object.entries(VIEWS)){const now=got[k];total(v.name,now,200);
    if(now.units<v.units)faults.push(`${v.name}: only ${now.units} units in view, so the count means nothing`);
    for(const[key,name]of Object.entries({...PICTURES,calls:'draw calls'})){const today=TODAY[k][key],room=key==='calls'?0:MORE,most=today*(1+room);row(name,now[key],today,most);
      if(now[key]>most){over=true;faults.push(`${v.name}, ${name}: ${say(now[key])} is over the limit of ${say(most)}`)}else if(now[key]<today*(1-room))lighter.push(`${v.name} ${name} ${say(now[key])}`)}}
  total('base view',got.base,got.base.of);
  for(const type of got.unseen)faults.push(`${type}: nothing of it is drawn in the base view. The top of tools/speed.mjs says what to do`);
  words.push('one of each side together, now of the limit: triangles of the copy for the middle distance, of the copy for far off, and draw calls');
  for(const[type,k]of Object.entries(got.kinds)){const now=[k.near,k.far,k.calls],today=TODAY.kinds[type];
    // a new kind: the most triangles of any kind of its sort today. Its draw calls are not limited: npm run check limits its meshes
    const heaviest=i=>Math.max(0,...Object.entries(TODAY.kinds).filter(([o])=>got.kinds[o]?.sort===k.sort).map(([,t])=>t[i]));
    const most=now.map((_,i)=>i<2?(today?today[i]:heaviest(i))*(1+MORE):today?today[i]:Infinity);
    words.push(`  ${type.padEnd(10)}${now.map((x,i)=>`${say(x).padStart(9)} of ${(most[i]<Infinity?say(most[i]):'any').padEnd(9)}`).join('')}${today?'':`new: the limit is the heaviest ${k.sort} today`}`);now.forEach((x,i)=>{
      if(x>most[i])faults.push(`${type}, ${COPY[i]}: ${say(x)} is over the limit of ${say(most[i])}${today?'':`, the most of any ${k.sort} today`}`);
      else if(today&&x<today[i]*(1-(i<2?MORE:0)))lighter.push(`${type} ${COPY[i]} ${say(x)}`)});
    if(now[0]>most[0]||now[1]>most[1])heavy.push(type);
    if(now[2]>most[2])parts.push(type)}
  console.log(words.map(w=>'     '+w).join('\n'));await p.setContent(`<pre style="font:16px/1.6 monospace;white-space:pre-wrap">${words.join('\n')}</pre>`);
  if(lighter.length)last.push(`${process.env.GITHUB_ACTIONS?'::warning::':''}LIGHTER THAN TODAY: lower these numbers in TODAY in tools/speed.mjs, so that the gain is kept: ${lighter.join('; ')}`);
  if(!faults.length)return'';
  // only a kind over its own limit is named
  const advice=[];
  if(heavy.length)advice.push(`Make the distant copy lighter: ${heavy.join(', ')}. That is MOST in core/game/army.js`);
  if(parts.length)advice.push(`A new moving part: ${parts.join(', ')}. Join the part to the body (MOST does not lower draw calls)`);
  if(over&&!heavy.length&&!parts.length)advice.push('No kind of unit is over its limit: look at the map (or at the close-up models, which have no limit of their own)');
  return[...faults,...advice,'The numbers in tools/speed.mjs go up only in a pull request that says why and by how much, and only when the reviewer agrees'].join('\n       ')}
