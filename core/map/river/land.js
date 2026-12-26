// The lie of the land for the Dry River map: 2 km square, x to the east, z to the south, y up. Every part of the map reads its places from here.
// Fair by construction: the map turned half way round is the same map, so whatever stands at (x, z) for one side stands at (-x, -z) for the other.
// No drawing here, so orders and pathfinding can use it later.
import {sin,cos,atan2,hypot,pow16} from '../../exact.js';
export const SIZE=2000;
const Q=Math.SQRT1_2,TAU=Math.PI*2,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,sq=v=>v*v;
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
export const riverAt=s=>70*sin(s/230);                // where the middle of the bed is, as metres ahead
export const FORDS=[{id:'north-ford',s:-560},{id:'south-ford',s:560}].map(f=>({...f,t:riverAt(f.s),wide:46}));
export const BRIDGE={half:38,wide:13,up:.35};              // half length, width, and how far its road stands above the banks
const bank=(s,t)=>{const a=Math.abs(t-riverAt(s));let top=RIVER.top;for(const f of FORDS)top=mix(125,top,ss(f.wide*.5,f.wide*1.6,Math.abs(s-f.s)));return a>=top?0:1-ss(RIVER.floor,top,a)};

// ---------- bases: level ground kept empty for the players' own buildings
export const BASES=[{id:'usa',name:'American base',s:0,t:-830,side:0},{id:'russia',name:'Russian base',s:0,t:830,side:1}].map(b=>{const[x,z]=spot(b.s,b.t);return{...b,x,z,r:150}});

// ---------- hills between the middle road and the side roads. One gentle way up, on the side of the nearer base; cliffs on the others, so holding one means something
const HILLS=[{id:'long-hill',s:285,t:-335,a:150,b:78,h:27,seed:3},{id:'round-hill',s:-290,t:-300,a:105,b:84,h:20,seed:8}];
function hills(s,t){let h=0;for(const k of HILLS)for(const g of[1,-1]){const u=(g*t-k.t)/k.a,v=(g*s-k.s)/k.b,d=hypot(u,v);if(d>3)continue;const an=atan2(v,u),R=1+.10*sin(an*3+k.seed)+.06*sin(an*7+k.seed*2),e=(d-R)*Math.min(k.a,k.b),back=ss(.80,.95,-u/(d+1e-6));
    h=Math.max(h,k.h*(1-ss(0,mix(24,150,back),e+mix(24,60,back))))}return h}
export const HIGH=HILLS.flatMap(k=>[1,-1].map(g=>{const[x,z]=spot(k.s*g,k.t*g);return{id:k.id+(g>0?'-usa':'-russia'),x,z,side:g>0?0:1}}));

// ---------- kinds of country, each 0 to 1. The land climbs in steps from the river to the bases; forest lies on one side of each base, farms on the other,
// and red rock badlands fill the two corners where the river enters and leaves
const blob=(s,t,w,a,b,ra,rb,soft)=>Math.max(...[1,-1].map(g=>1-ss(1-soft,1+soft,hypot((g*s+w-a)/ra,(g*t+w-b)/rb))));
export function country(x,z){const s=along(x,z),t=ahead(x,z),w=(noise(x*.012+40,z*.012)+noise(-x*.012+40,-z*.012)-1)*70,q=Math.abs(s)+w;
  return{rock:ss(650,760,q)*(1-ss(330,420,Math.abs(t)+w)),forest:blob(s,t,w*.5,-500,-520,270,235,.16),farm:blob(s,t,w*.2,345,-590,225,125,.08)}}
// fields: which one a place is in, how far it is from the hedge round it, and what grows there: 0 stubble, 1 ploughed, 2 green
export function field(x,z){let s=along(x,z),t=ahead(x,z);if(t>0){s=-s;t=-t}const c=cos(.24),n=sin(.24),u=s*c-t*n,v=s*n+t*c,j=Math.floor(v/52),o=(j&1)*31,i=Math.floor((u+o)/74),a=u+o-i*74,b=v-j*52;return{edge:Math.min(a,74-a,b,52-b),crop:Math.floor(h2(i+500,j+900)*3),row:b}}

// ---------- roads: the middle road runs straight from base to base through the town. A side road leaves each base for each ford,
// and lanes join them through the villages, the farms and the forest
const smooth=P=>{for(let k=0;k<3;k++){const o=[P[0]];for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(P[P.length-1]);P=o}return P};
const HALVES=[{id:'middle',w:7,p:[[0,-830],[0,0]]},{id:'south',w:6,p:[[0,-775],[170,-735],[430,-600],[560,-380],[590,-150],[560,FORDS[1].t]]},{id:'north',w:6,p:[[0,-775],[-190,-745],[-450,-600],[-540,-350],[-520,-190],[-560,FORDS[0].t]]},
  {id:'south-track',w:4,p:[[560,-380],[700,-385],[815,-205],[920,-190]]},{id:'north-track',w:4,p:[[-540,-350],[-690,-380],[-815,-235],[-965,-118]]},
  {id:'river-lane',w:5,p:[[0,-240],[105,-215],[230,-140],[420,-125],[588,-165]]},{id:'forest-lane',w:5,p:[[0,-462],[-140,-440],[-300,-478],[-478,-545]]},{id:'farm-lane',w:4,p:[[0,-535],[98,-535],[215,-592],[330,-608],[428,-592]]}];
export const ROADS=HALVES.flatMap(r=>[1,-1].map(g=>({id:r.id+(g>0?'-usa':'-russia'),w:r.w,points:(r.p.length>2?smooth(r.p):r.p).map(([s,t])=>spot(s*g,t*g))})));
// the three routes from the American base to the Russian one, for the map's route lines and for measuring
export const ROUTES=[['Town bridge','middle','middle'],['South ford','south','north'],['North ford','north','south']].map(([name,a,b])=>({name,points:[...ROADS.find(r=>r.id===a+'-usa').points,...ROADS.find(r=>r.id===b+'-russia').points.slice().reverse()]}));
const SEG=ROADS.flatMap(r=>r.points.slice(1).map((b,i)=>{const a=r.points[i],u=b[0]-a[0],v=b[1]-a[1];return{x:a[0],z:a[1],u,v,l:u*u+v*v,w:r.w/2}}));
const cells=new Map();for(const g of SEG){const n=Math.ceil(Math.sqrt(g.l)/20);const had=new Set();for(let k=0;k<=n;k++)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const id=(Math.floor((g.x+g.u*k/n)/32)+i+99)*1000+Math.floor((g.z+g.v*k/n)/32)+j+99;if(!had.has(id)){had.add(id);(cells.get(id)||cells.set(id,[]).get(id)).push(g)}}}
// metres outside the edge of the nearest road, less than 0 on one, 30 when none is near
export function roadGap(x,z){let d=30;const c=cells.get((Math.floor(x/32)+99)*1000+Math.floor(z/32)+99);if(c)for(const g of c){const k=Math.max(0,Math.min(1,((x-g.x)*g.u+(z-g.z)*g.v)/g.l));d=Math.min(d,hypot(x-g.x-g.u*k,z-g.z-g.v*k)-g.w)}return d}

// ---------- the town, on both banks at the bridge. id says which building of the town map it is; face is the way its front door looks: 1 down the river, -1 up it
const T=(id,s,t,long,wide,kind,state)=>({id,s,t,long,wide,kind,state});
const TOWN=[T('b1',17,-62,16,13,'garage','normal'),T('a2',16,-82,14,12,'shop','damaged'),T('b2',17,-103,16,14,'flats','damaged'),T('a5',16,-123,14,12,'house','damaged'),T('b4',16,-146,14,12,'house','normal'),
  T('a1',-16,-66,14,12,'house','normal'),T('a3',-17,-87,16,14,'flats','ruined'),T('d2',-17,-109,16,14,'school','ruined'),T('b3',-16,-131,14,12,'shop','ruined'),T('c2',-16,-153,14,12,'house','normal'),
  T('c1',44,-72,14,12,'house','ruined'),T('b5',46,-116,16,13,'warehouse','damaged'),T('d1',-44,-80,14,12,'house','damaged'),T('a4',-45,-122,14,12,'house','ruined'),
  T('e1',70,-560,12,12,'farmhouse','damaged'),T('e2',52,-582,12,10,'barn','normal')];
// villages: houses strung along a road. at is how many metres down the road the middle is; each house has its distance from there, its side of the road and its yard's depth
const H=(id,u,side,yard,kind,state,long=14,wide=12)=>({id,u,side,yard,kind,state,long,wide});
export const VILLAGES=[
  {id:'pine-village',name:'Pine village',road:'north',at:385,houses:[H('v1',-46,1,5,'house','normal'),H('v2',-30,-1,6,'farmhouse','damaged',12,12),H('v3',-8,1,4,'shop','damaged'),H('v4',8,-1,5,'house','ruined'),H('v5',30,1,9,'barn','normal',12,10),H('v6',40,-1,4,'house','damaged')]},
  {id:'farm-village',name:'Farm village',road:'south',at:615,houses:[H('v6',-52,-1,5,'house','damaged'),H('v7',-34,1,7,'farmhouse','normal',12,12),H('v5',-14,-1,12,'barn','normal',12,10),H('v8',0,1,4,'garage','damaged',16,13),H('v1',24,-1,4,'house','normal'),H('v9',45,1,6,'house','ruined')]},
  {id:'ford-village',name:'Ford village',road:'north',at:795,houses:[H('v9',-34,1,4,'house','ruined'),H('v2',-20,-1,6,'farmhouse','damaged',12,12),H('v10',4,1,4,'shop','ruined'),H('v1',24,-1,5,'house','normal')]},
  {id:'lane-end',name:'Red rock camp',road:'south-track',at:330,houses:[H('v11',-22,1,6,'warehouse','damaged',16,13),H('v2',2,-1,5,'farmhouse','damaged',12,12),H('v5',18,1,7,'barn','normal',12,10)]},
  {id:'river-hamlet',name:'River hamlet',road:'river-lane',at:270,houses:[H('v7',-24,-1,6,'farmhouse','normal',12,12),H('v4',-4,-1,5,'house','ruined'),H('v6',18,-1,5,'house','damaged')]}];
// a point some metres down a road, and the way the road runs there
export function down(road,d){const P=ROADS.find(r=>r.id===road).points;for(let i=1;i<P.length;i++){const u=P[i][0]-P[i-1][0],v=P[i][1]-P[i-1][1],l=hypot(u,v);if(d<=l||i===P.length-1)return{x:P[i-1][0]+u*d/l,z:P[i-1][1]+v*d/l,u:u/l,v:v/l};d-=l}}
export const length=road=>{const P=ROADS.find(r=>r.id===road).points;return P.slice(1).reduce((n,b,i)=>n+hypot(b[0]-P[i][0],b[1]-P[i][1]),0)};
const HOUSES=VILLAGES.flatMap(v=>{const w=ROADS.find(r=>r.id===v.road+'-usa').w/2,c=down(v.road+'-usa',v.at);v.x=c.x;v.z=c.z;return v.houses.map((h,i)=>{const q=down(v.road+'-usa',v.at+h.u),o=h.side*(w+h.yard+h.wide/2),x=q.x-q.v*o,z=q.z+q.u*o;return{...h,name:v.id+'-'+i,x,z,turn:atan2(q.v*h.side,-q.u*h.side)}})});
export const PLOTS=TOWN.flatMap(p=>[1,-1].map(g=>{const[x,z]=spot(p.s*g,p.t*g);return{...p,name:p.id+(g>0?'-usa':'-russia'),x,z,face:1,turn:(p.s>0?-Math.PI*.75:Math.PI/4)+(g>0?0:Math.PI)}})).concat(HOUSES.flatMap(p=>[1,-1].map(g=>({...p,name:p.name+(g>0?'-usa':'-russia'),x:p.x*g,z:p.z*g,face:1,turn:p.turn+(g>0?0:Math.PI)}))));
// approved props that dress the map: id, along, ahead, clear radius, turn in degrees
export const PROPS=[['petrol-station',22,-196,7.3,-135],['burnt-bus',3.2,-118,0,52],['burnt-car',-2.6,-74,0,20],['water-tower',36,-168,5,0],['shelled-house',330,-560,8,30],['collapsed-house',-330,-575,8,-60]]
  .flatMap(([id,s,t,r,turn])=>[1,-1].map(g=>{const[x,z]=spot(s*g,t*g);return{id,name:id+(g>0?'-usa':'-russia'),x,z,r,turn:turn*Math.PI/180+(g>0?0:Math.PI)}}));

// ---------- money: six supply caches and six oil wells a side, always in the same places, each with a twin on the other side. One of each is at home.
// The others are at the places worth fighting for: villages, the bridge, the hilltops and the red rock. face: a spot along and ahead that the front looks at
const SITE=(id,name,kind,s,t,face)=>({id,name,kind,s,t,face});
export const SITES=[SITE('home-cache','Home supplies','cache',-112,-790,[0,-800]),SITE('pine-cache','Pine village supplies','cache',-422,-620,[-440,-600]),SITE('farm-cache','Farm village supplies','cache',440,-520,[475,-540]),
  SITE('bridge-cache','Bridge supplies','cache',85,-105,[0,-120]),SITE('ford-cache','Ford village supplies','cache',-500,-235,[-525,-235]),SITE('rock-cache','Red rock supplies','cache',795,-280,[795,-230]),
  SITE('home-well','Home oil well','well',112,-780,[0,-800]),SITE('long-well','Long hill oil well','well',285,-335,[285,-420]),SITE('round-well','Round hill oil well','well',-290,-300,[-290,-380]),
  SITE('hamlet-well','River hamlet oil well','well',330,-115,[330,-140]),SITE('north-well','North track oil well','well',-660,-335,[-640,-370]),SITE('farm-well','Farm road oil well','well',590,-300,[570,-300])]
  .flatMap(p=>[1,-1].map(g=>{const[x,z]=spot(p.s*g,p.t*g),[a,b]=spot(p.face[0]*g,p.face[1]*g);return{...p,key:p.id+(g>0?'-usa':'-russia'),side:g>0?0:1,x,z,turn:atan2(-(b-z),a-x),r:p.kind==='cache'?12.5:10.5}}));
export const siteGap=(x,z)=>{let m=99;for(const p of SITES)m=Math.min(m,hypot(x-p.x,z-p.z)-p.r);return m};

const plots=new Map(),plotsBy=(x,z)=>{const i=Math.floor(x/64),j=Math.floor(z/64),id=(i+99)*1000+j+99;let l=plots.get(id);if(!l)plots.set(id,l=PLOTS.filter(p=>Math.abs(p.x-(i+.5)*64)<82&&Math.abs(p.z-(j+.5)*64)<82));return l};
// metres to the nearest building's walls, 40 when none is near
export function plotGap(x,z){let m=40;for(const p of plotsBy(x,z)){const c=cos(p.turn),s=sin(p.turn),u=(x-p.x)*c-(z-p.z)*s,v=(x-p.x)*s+(z-p.z)*c;m=Math.min(m,hypot(Math.max(Math.abs(u)-p.long/2,0),Math.max(Math.abs(v)-p.wide/2,0)))}return m}

// ---------- heights
const LEVEL=[...BASES.map(b=>({x:b.x,z:b.z,r:b.r,soft:45})),...PLOTS.map(p=>({x:p.x,z:p.z,r:hypot(p.long,p.wide)/2,soft:6})),...PROPS.filter(p=>p.r).map(p=>({x:p.x,z:p.z,r:p.r,soft:6})),...SITES.map(p=>({x:p.x,z:p.z,r:p.r+2,soft:9}))];
const levels=new Map();
function raw(x,z){const s=along(x,z),t=ahead(x,z),m=Math.max(Math.abs(x),Math.abs(z))-SIZE/2,town=1-ss(150,260,hypot(s*1.3,t));
  const a=Math.abs(t),k=country(x,z),calm=(1-town*.95)*(1-k.farm*.75);
  // up from the river in two long steps, the second one onto the high ground the bases stand on
  let h=12+9*ss(70,330,a+(even(x,z,.006,3)-.5)*120)+15*ss(430,690,a+(even(x,z,.005,17)-.5)*150)+(even(x,z,.0036,7)-.5)*24*calm+(even(x,z,.011,31)-.5)*5*calm;
  h+=k.forest*(Math.abs(even(x,z,.0085,61)-.5)*62+(even(x,z,.02,13)-.5)*7-6);
  // mesas: two flat steps with cliffs between, cut through wherever a road runs
  if(k.rock>0){const n=even(x,z,.0062,23)+(even(x,z,.031,71)-.5)*.055,cut=ss(9,29,roadGap(x,z))*ss(4,26,plotGap(x,z));h+=k.rock*cut*(17*ss(.535,.585,n)+15*ss(.625,.665,n))}
  h+=hills(s,t);
  if(m>-40){const k=ss(-40,420,m);h+=k*(18+125*pow16(even(x,z,.0021,50)))+k*(1-Math.abs(even(x,z,.006,90)*2-1))*34} // the hills that close the map in
  return h}
function flat(x,z){let h=raw(x,z),sum=0,all=0;const id=(Math.floor(x/64)+99)*1000+Math.floor(z/64)+99;let l=levels.get(id);
  if(!l){const cx=(Math.floor(x/64)+.5)*64,cz=(Math.floor(z/64)+.5)*64;l=LEVEL.filter(p=>hypot(p.x-cx,p.z-cz)<p.r+p.soft+46);for(const p of l)p.y??=raw(p.x,p.z);levels.set(id,l)}
  for(const p of l){const o=hypot(x-p.x,z-p.z)-p.r;if(o<p.soft){const w=1-ss(0,p.soft,o),k=w/(1.00001-w);sum+=k*p.y;all+=k}}return(h+sum)/(1+all)}
// water that is left in the bed: shallow enough to drive through. y is the water's face
export const POOLS=[[-255,60],[425,46],[-770,85]].flatMap(([s,r])=>[1,-1].map(g=>{const[x,z]=spot(s*g,riverAt(s*g));return{x,z,r}}));
// more than 1.5 out there is never any, whatever the noise says: a quick way out, because making the map asks this millions of times
export const pool=(x,z)=>{const s=along(x,z),v=(ahead(x,z)-riverAt(s))/17;let d=0;if(Math.abs(v)>1.5)return d;for(const p of POOLS){const u=(s-along(p.x,p.z))/p.r;if(Math.abs(u)>1.5)continue;d=Math.max(d,1-ss(.45,1,hypot(u,v)+(noise(x*.09,z*.09)+noise(-x*.09,-z*.09)-1)*.35))}return d};
export const height=(x,z)=>{const b=bank(along(x,z),ahead(x,z));return flat(x,z)-RIVER.depth*b-1.1*pool(x,z)};
for(const p of POOLS)p.y=flat(p.x,p.z)-RIVER.depth-.38;
// the bridge's road, and the height something stands at: on the bridge when it is on it, on the ground everywhere else
const deckY=[-1,1].map(e=>flat(...spot(0,e*BRIDGE.half)));export const deck=t=>mix(deckY[0],deckY[1],(t/BRIDGE.half+1)/2)+BRIDGE.up*(1-sq(sq(t/BRIDGE.half)));
// lie: the ground's height, or how it is drawn (core/map/skin.js)
export function stand(x,z,lie=height){const s=along(x,z),t=ahead(x,z);return Math.abs(s)<BRIDGE.wide/2&&Math.abs(t)<BRIDGE.half?Math.max(lie(x,z),deck(t)):lie(x,z)}
export const steep=(x,z,d=3)=>hypot(stand(x+d,z)-stand(x-d,z),stand(x,z+d)-stand(x,z-d))/(2*d); // rise for each metre forward

// ---------- what is at a place, each 0 to 1
export const propGap=(x,z)=>{let m=99;for(const p of PROPS)m=Math.min(m,hypot(x-p.x,z-p.z)-(p.r||4));return m};
export const baseGap=(x,z)=>Math.min(...BASES.map(b=>hypot(x-b.x,z-b.z)-b.r));
export function cover(x,z){const s=along(x,z),t=ahead(x,z),near=plotsBy(x,z);let town=0,rubble=0;
  if(near.length){town=1-ss(2,13,plotGap(x,z));for(const p of near)if(p.state!=='normal'){const o=hypot(x-p.x,z-p.z)-7;rubble=Math.max(rubble,(p.state==='ruined'?1:.55)*(1-ss(.5,8,o)))}}
  town=Math.max(town,.72*(1-ss(-34,8,baseGap(x,z))));
  return{road:1-ss(-.6,1.4,roadGap(x,z)),town,rubble,river:ss(.35,.95,bank(s,t))}}
// is a circle of ground free for a plant or clutter?
export function free(x,z,r=0){return Math.max(Math.abs(x),Math.abs(z))<SIZE/2+140&&roadGap(x,z)>r+1&&baseGap(x,z)>r&&propGap(x,z)>r+1&&plotGap(x,z)>r+.4&&!(Math.abs(along(x,z))<BRIDGE.wide&&Math.abs(ahead(x,z))<BRIDGE.half+6)}
