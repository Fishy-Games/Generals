// The lie of the land for the Dry River map: 2 km square, x to the east, z to the south, y up. Every part of the map reads its places from here.
// Fair by construction: the map turned half way round is the same map, so whatever stands at (x, z) for one side stands at (-x, -z) for the other.
// No drawing here, so orders and pathfinding can use it later.
export const SIZE=2000;
const Q=Math.SQRT1_2,TAU=Math.PI*2,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const seeded=text=>{let s=2166136261;for(const c of String(text))s=Math.imul(s^c.charCodeAt(0),16777619);return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// map coordinates: along is metres down the river from its middle (north-west to south-east), ahead is metres from the middle toward the Russian base.
// The American base is at ahead -830, the Russian one at +830
export const spot=(along,ahead)=>[(along+ahead)*Q,(along-ahead)*Q];
export const along=(x,z)=>(x+z)*Q,ahead=(x,z)=>(x-z)*Q;
export const EAST=Math.PI/4; // the turn about +y that points a unit's +x from the American base at the Russian one

// ---------- noise that is the same at (x, z) and (-x, -z)
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+4021|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,w=y-j;u=u*u*(3-2*u);w=w*w*(3-2*w);const A=h2(i,j),B=h2(i+1,j),C=h2(i,j+1),D=h2(i+1,j+1);return A+(B-A)*u+(C-A)*w+(A-B-C+D)*u*w};
const even=(x,z,f,o=0)=>(noise(x*f+o,z*f-o)+noise(-x*f+o,-z*f-o))/2;

// ---------- the dry river. Vehicles can't climb its banks, soldiers can. There are three ways over for vehicles: the bridge in the town and a ford on each side
export const RIVER={floor:21,top:30,depth:7.5};           // half widths of the bed and of the top edge
export const riverAt=s=>70*Math.sin(s/230);                // where the middle of the bed is, as metres ahead
export const FORDS=[{id:'north-ford',s:-560},{id:'south-ford',s:560}].map(f=>({...f,t:riverAt(f.s),wide:46}));
export const BRIDGE={half:38,wide:13,up:.35};              // half length, width, and how far its road stands above the banks
const bank=(s,t)=>{const a=Math.abs(t-riverAt(s));let top=RIVER.top;for(const f of FORDS)top=mix(125,top,ss(f.wide*.5,f.wide*1.6,Math.abs(s-f.s)));return a>=top?0:1-ss(RIVER.floor,top,a)};

// ---------- bases: level ground kept empty for the players' own buildings
export const BASES=[{id:'usa',name:'American base',s:0,t:-830,side:0},{id:'russia',name:'Russian base',s:0,t:830,side:1}].map(b=>{const[x,z]=spot(b.s,b.t);return{...b,x,z,r:150}});

// ---------- hills between the middle road and the side roads. One gentle way up, on the side of the nearer base; cliffs on the others, so holding one means something
const HILLS=[{id:'long-hill',s:285,t:-335,a:150,b:78,h:27,seed:3},{id:'round-hill',s:-290,t:-300,a:105,b:84,h:20,seed:8}];
function hills(s,t){let h=0;for(const k of HILLS)for(const g of[1,-1]){const u=(g*t-k.t)/k.a,v=(g*s-k.s)/k.b,d=Math.hypot(u,v);if(d>3)continue;const an=Math.atan2(v,u),R=1+.10*Math.sin(an*3+k.seed)+.06*Math.sin(an*7+k.seed*2),e=(d-R)*Math.min(k.a,k.b),back=ss(.80,.95,-u/(d+1e-6));
    h=Math.max(h,k.h*(1-ss(0,mix(24,150,back),e+mix(24,60,back))))}return h}
export const HIGH=HILLS.flatMap(k=>[1,-1].map(g=>{const[x,z]=spot(k.s*g,k.t*g);return{id:k.id+(g>0?'-usa':'-russia'),x,z,side:g>0?0:1}}));

// ---------- kinds of country, each 0 to 1. The land climbs in steps from the river to the bases; forest lies on one side of each base, farms on the other,
// and red rock badlands fill the two corners where the river enters and leaves
const blob=(s,t,w,a,b,ra,rb,soft)=>Math.max(...[1,-1].map(g=>1-ss(1-soft,1+soft,Math.hypot((g*s+w-a)/ra,(g*t+w-b)/rb))));
export function country(x,z){const s=along(x,z),t=ahead(x,z),w=(noise(x*.012+40,z*.012)+noise(-x*.012+40,-z*.012)-1)*70,q=Math.abs(s)+w;
  return{rock:ss(650,760,q)*(1-ss(330,420,Math.abs(t)+w)),forest:blob(s,t,w*.5,-500,-520,270,235,.16),farm:blob(s,t,w*.2,345,-590,225,125,.08)}}
// fields: which one a place is in, how far it is from the hedge round it, and what grows there: 0 stubble, 1 ploughed, 2 green
export function field(x,z){let s=along(x,z),t=ahead(x,z);if(t>0){s=-s;t=-t}const c=Math.cos(.24),n=Math.sin(.24),u=s*c-t*n,v=s*n+t*c,j=Math.floor(v/52),o=(j&1)*31,i=Math.floor((u+o)/74),a=u+o-i*74,b=v-j*52;return{edge:Math.min(a,74-a,b,52-b),crop:Math.floor(h2(i+500,j+900)*3),row:b}}

// ---------- where money can be. Each place has a twin on the other side. Which ones are used is drawn by lot for each match: see economy.js
// kind: home is at the base, near is the first one to expand to, middle is by the river, far is out on the edge. oil is a derrick
const S=(id,kind,s,t)=>({id,kind,s,t});
export const SITES=[S('home','home',-92,-742),
  S('near-a','near',375,-672),S('near-b','near',-372,-680),S('near-c','near',75,-455),
  S('middle-a','middle',215,-125),S('middle-b','middle',-255,-150),S('middle-c','middle',395,-105),
  S('far-a','far',690,-430),S('far-b','far',-700,-420),S('far-c','far',838,-228),S('far-d','far',-842,-262),
  S('oil-a','oil',-120,-425),S('oil-b','oil',-455,-430),S('oil-c','oil',480,-420),S('oil-d','oil',945,-205),S('oil-e','oil',-985,-130),S('oil-f','oil',-680,-165)];
export const PLACES=SITES.flatMap(p=>[0,1].map(side=>{const g=side?-1:1,[x,z]=spot(p.s*g,p.t*g);return{...p,key:p.id+(side?'-russia':'-usa'),side,x,z,r:p.kind==='oil'?11:15,turn:(p.s*.013%1)*TAU+(side?Math.PI:0)}}));

// ---------- roads: the middle road runs straight from base to base through the town. A side road leaves each base for each ford
const smooth=P=>{for(let k=0;k<3;k++){const o=[P[0]];for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(P[P.length-1]);P=o}return P};
const HALVES=[{id:'middle',w:7,p:[[0,-830],[0,0]]},{id:'south',w:6,p:[[0,-775],[170,-735],[430,-600],[560,-380],[590,-150],[560,FORDS[1].t]]},{id:'north',w:6,p:[[0,-775],[-190,-745],[-450,-600],[-540,-350],[-520,-190],[-560,FORDS[0].t]]},
  {id:'south-track',w:4,p:[[560,-380],[700,-385],[815,-205],[920,-190]]},{id:'north-track',w:4,p:[[-540,-350],[-690,-380],[-815,-235],[-965,-118]]}];
export const ROADS=HALVES.flatMap(r=>[1,-1].map(g=>({id:r.id+(g>0?'-usa':'-russia'),w:r.w,points:(r.p.length>2?smooth(r.p):r.p).map(([s,t])=>spot(s*g,t*g))})));
// the three routes from the American base to the Russian one, for the map's route lines and for measuring
export const ROUTES=[['Town bridge','middle','middle'],['South ford','south','north'],['North ford','north','south']].map(([name,a,b])=>({name,points:[...ROADS.find(r=>r.id===a+'-usa').points,...ROADS.find(r=>r.id===b+'-russia').points.slice().reverse()]}));
const SEG=ROADS.flatMap(r=>r.points.slice(1).map((b,i)=>{const a=r.points[i],u=b[0]-a[0],v=b[1]-a[1];return{x:a[0],z:a[1],u,v,l:u*u+v*v,w:r.w/2}}));
const cells=new Map();for(const g of SEG){const n=Math.ceil(Math.sqrt(g.l)/20);const had=new Set();for(let k=0;k<=n;k++)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const id=(Math.floor((g.x+g.u*k/n)/32)+i+99)*1000+Math.floor((g.z+g.v*k/n)/32)+j+99;if(!had.has(id)){had.add(id);(cells.get(id)||cells.set(id,[]).get(id)).push(g)}}}
// metres outside the edge of the nearest road, less than 0 on one, 30 when none is near
export function roadGap(x,z){let d=30;const c=cells.get((Math.floor(x/32)+99)*1000+Math.floor(z/32)+99);if(c)for(const g of c){const k=Math.max(0,Math.min(1,((x-g.x)*g.u+(z-g.z)*g.v)/g.l));d=Math.min(d,Math.hypot(x-g.x-g.u*k,z-g.z-g.v*k)-g.w)}return d}

// ---------- the town, on both banks at the bridge. id says which building of the town map it is; face is the way its front door looks: 1 down the river, -1 up it
const T=(id,s,t,long,wide,kind,state)=>({id,s,t,long,wide,kind,state});
const TOWN=[T('b1',17,-62,16,13,'garage','normal'),T('a2',16,-82,14,12,'shop','damaged'),T('b2',17,-103,16,14,'flats','damaged'),T('a5',16,-123,14,12,'house','damaged'),T('b4',16,-146,14,12,'house','normal'),
  T('a1',-16,-66,14,12,'house','normal'),T('a3',-17,-87,16,14,'flats','ruined'),T('d2',-17,-109,16,14,'school','ruined'),T('b3',-16,-131,14,12,'shop','ruined'),T('c2',-16,-153,14,12,'house','normal'),
  T('c1',44,-72,14,12,'house','ruined'),T('b5',46,-116,16,13,'warehouse','damaged'),T('d1',-44,-80,14,12,'house','damaged'),T('a4',-45,-122,14,12,'house','ruined'),
  T('e1',70,-560,12,12,'farmhouse','damaged'),T('e2',52,-582,12,10,'barn','normal')];
export const PLOTS=TOWN.flatMap(p=>[1,-1].map(g=>{const[x,z]=spot(p.s*g,p.t*g);return{...p,name:p.id+(g>0?'-usa':'-russia'),x,z,face:1,turn:(p.s>0?-Math.PI*.75:Math.PI/4)+(g>0?0:Math.PI)}}));
// approved props that dress the map: id, along, ahead, clear radius, turn in degrees
export const PROPS=[['petrol-station',22,-196,7.3,-135],['burnt-bus',3.2,-118,0,52],['burnt-car',-2.6,-74,0,20],['water-tower',36,-168,5,0],['shelled-house',330,-560,8,30],['collapsed-house',-395,-545,8,-60]]
  .flatMap(([id,s,t,r,turn])=>[1,-1].map(g=>{const[x,z]=spot(s*g,t*g);return{id,name:id+(g>0?'-usa':'-russia'),x,z,r,turn:turn*Math.PI/180+(g>0?0:Math.PI)}}));

// ---------- heights
const LEVEL=[...BASES.map(b=>({x:b.x,z:b.z,r:b.r,soft:45})),...PLACES.filter(p=>p.kind!=='home').map(p=>({x:p.x,z:p.z,r:p.r,soft:16})),...PLOTS.map(p=>({x:p.x,z:p.z,r:Math.hypot(p.long,p.wide)/2,soft:6})),...PROPS.filter(p=>p.r).map(p=>({x:p.x,z:p.z,r:p.r,soft:6}))];
const levels=new Map();
function raw(x,z){const s=along(x,z),t=ahead(x,z),m=Math.max(Math.abs(x),Math.abs(z))-SIZE/2,town=1-ss(150,260,Math.hypot(s*1.3,t));
  const a=Math.abs(t),k=country(x,z),calm=(1-town*.95)*(1-k.farm*.75);
  // up from the river in two long steps, the second one onto the high ground the bases stand on
  let h=12+9*ss(70,330,a+(even(x,z,.006,3)-.5)*120)+15*ss(430,690,a+(even(x,z,.005,17)-.5)*150)+(even(x,z,.0036,7)-.5)*24*calm+(even(x,z,.011,31)-.5)*5*calm;
  h+=k.forest*(Math.abs(even(x,z,.0085,61)-.5)*62+(even(x,z,.02,13)-.5)*7-6);
  // mesas: two flat steps with cliffs between, cut through wherever a road runs
  if(k.rock>0){const n=even(x,z,.0062,23)+(even(x,z,.031,71)-.5)*.055,cut=ss(9,29,roadGap(x,z))*PLACES.reduce((m,p)=>Math.min(m,ss(p.r+8,p.r+34,Math.hypot(x-p.x,z-p.z))),1);h+=k.rock*cut*(17*ss(.535,.585,n)+15*ss(.625,.665,n))}
  h+=hills(s,t);
  if(m>-40){const k=ss(-40,420,m);h+=k*(18+125*even(x,z,.0021,50)**1.6)+k*(1-Math.abs(even(x,z,.006,90)*2-1))*34} // the hills that close the map in
  return h}
function flat(x,z){let h=raw(x,z),sum=0,all=0;const id=(Math.floor(x/64)+99)*1000+Math.floor(z/64)+99;let l=levels.get(id);
  if(!l){const cx=(Math.floor(x/64)+.5)*64,cz=(Math.floor(z/64)+.5)*64;l=LEVEL.filter(p=>Math.hypot(p.x-cx,p.z-cz)<p.r+p.soft+46);for(const p of l)p.y??=raw(p.x,p.z);levels.set(id,l)}
  for(const p of l){const o=Math.hypot(x-p.x,z-p.z)-p.r;if(o<p.soft){const w=1-ss(0,p.soft,o),k=w/(1.00001-w);sum+=k*p.y;all+=k}}return(h+sum)/(1+all)}
// water that is left in the bed: shallow enough to drive through. y is the water's face
export const POOLS=[[-255,60],[425,46],[-770,85]].flatMap(([s,r])=>[1,-1].map(g=>{const[x,z]=spot(s*g,riverAt(s*g));return{x,z,r}}));
export const pool=(x,z)=>{let d=0;for(const p of POOLS){const u=(along(x,z)-along(p.x,p.z))/p.r,v=(ahead(x,z)-riverAt(along(x,z)))/17;d=Math.max(d,1-ss(.45,1,Math.hypot(u,v)+(noise(x*.09,z*.09)+noise(-x*.09,-z*.09)-1)*.35))}return d};
export const height=(x,z)=>{const b=bank(along(x,z),ahead(x,z));return flat(x,z)-RIVER.depth*b-1.1*pool(x,z)};
for(const p of POOLS)p.y=flat(p.x,p.z)-RIVER.depth-.38;
// the bridge's road, and the height something stands at: on the bridge when it is on it, on the ground everywhere else
const deckY=[-1,1].map(e=>flat(...spot(0,e*BRIDGE.half)));export const deck=t=>mix(deckY[0],deckY[1],(t/BRIDGE.half+1)/2)+BRIDGE.up*(1-(t/BRIDGE.half)**4);
export function stand(x,z){const s=along(x,z),t=ahead(x,z);return Math.abs(s)<BRIDGE.wide/2&&Math.abs(t)<BRIDGE.half?Math.max(height(x,z),deck(t)):height(x,z)}
export const steep=(x,z,d=3)=>Math.hypot(stand(x+d,z)-stand(x-d,z),stand(x,z+d)-stand(x,z-d))/(2*d); // rise for each metre forward

// ---------- what is at a place, each 0 to 1
export const plotGap=(x,z)=>{let m=99;for(const p of PLOTS){const c=Math.cos(p.turn),s=Math.sin(p.turn),u=(x-p.x)*c-(z-p.z)*s,v=(x-p.x)*s+(z-p.z)*c;m=Math.min(m,Math.hypot(Math.max(Math.abs(u)-p.long/2,0),Math.max(Math.abs(v)-p.wide/2,0)))}return m};
export const siteGap=(x,z)=>{let m=99;for(const p of PLACES)m=Math.min(m,Math.hypot(x-p.x,z-p.z)-p.r);return m};
export const propGap=(x,z)=>{let m=99;for(const p of PROPS)m=Math.min(m,Math.hypot(x-p.x,z-p.z)-(p.r||4));return m};
export const baseGap=(x,z)=>Math.min(...BASES.map(b=>Math.hypot(x-b.x,z-b.z)-b.r));
export function cover(x,z){const s=along(x,z),t=ahead(x,z),near=Math.abs(s)<90&&Math.abs(t)<200||Math.abs(Math.abs(s)-60)<40&&Math.abs(Math.abs(t)-570)<40;let town=0,rubble=0;
  if(near){town=1-ss(2,13,plotGap(x,z));for(const p of PLOTS)if(p.state!=='normal'){const o=Math.hypot(x-p.x,z-p.z)-7;rubble=Math.max(rubble,(p.state==='ruined'?1:.55)*(1-ss(.5,8,o)))}}
  town=Math.max(town,.72*(1-ss(-34,8,baseGap(x,z))),.85*(1-ss(-3,7,siteGap(x,z))));
  return{road:1-ss(-.6,1.4,roadGap(x,z)),town,rubble,river:ss(.35,.95,bank(s,t))}}
// is a circle of ground free for a plant or clutter?
export function free(x,z,r=0){return Math.max(Math.abs(x),Math.abs(z))<SIZE/2+140&&roadGap(x,z)>r+1&&baseGap(x,z)>r&&siteGap(x,z)>r+2&&propGap(x,z)>r+1&&plotGap(x,z)>r+.4&&!(Math.abs(along(x,z))<BRIDGE.wide&&Math.abs(ahead(x,z))<BRIDGE.half+6)}
