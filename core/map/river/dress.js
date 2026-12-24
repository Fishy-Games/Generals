// What stands about on the Dry River map: wrecked vehicles, poles, walls, hay and rubble. Only where and what: dressing.js draws it, and props.js draws the wrecks. No drawing here.
// Anything big enough to hide behind has its twin on the other side. Every road keeps a lane clear
import {ROADS,VILLAGES,PLOTS,PROPS,BASES,BRIDGE,RIVER,down,length,spot,along,ahead,riverAt,seeded,height,steep,pool,country,field,free,roadGap,plotGap,propGap,baseGap} from './land.js';
const TAU=Math.PI*2;
// the wrecks are generated props, assets/props/<id>: length and width in metres
export const SIZES={'burnt-car':[4.5,2],'truck-wreck':[5.2,2.1],'burnt-bus':[9.5,2.7],'old-saloon':[4.4,2],'estate-car':[4.6,2],'off-roader':[4,2],'army-lorry':[6.6,2.5],'burnt-tanker':[7.6,3],'farm-tractor':[3.6,2.2]},WRECKS=[]; // {id, name, x, z, turn}
export const THINGS=[],WIRES=[],SMOKE=[]; // {k, x, z, turn, ...}, pairs of poles, and where smoke rises
const held=new Map(),cell=(x,z)=>Math.floor(x/16)*4096+Math.floor(z/16);
const hold=(x,z,r)=>{const id=cell(x,z);(held.get(id)||held.set(id,[]).get(id)).push([x,z,r])};
// metres to the nearest thing standing here, 12 when none is near
export function thingGap(x,z){let m=12;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const h of held.get(cell(x+i*16,z+j*16))||[])m=Math.min(m,Math.hypot(x-h[0],z-h[1])-h[2]);return m}
const R0=seeded('dry-river-dress'),R=(a=0,b=1)=>a+(b-a)*R0(),pick=a=>a[R0()*a.length|0],shade=(a=.8,b=1.12)=>{const k=R(a,b);return[k,k*R(.96,1.01),k*R(.9,1)]};
const both=(k,x,z,turn,o={},r=0)=>{for(const g of[1,-1]){THINGS.push({k,x:x*g,z:z*g,turn:turn+(g<0?Math.PI:0),...o});if(r)hold(x*g,z*g,r)}};
function wreck(id,x,z,turn,o={}){const[l,w]=SIZES[id],c=Math.cos(turn),s=-Math.sin(turn),n=Math.ceil(l/2),pts=[];for(let i=0;i<=n;i++){const u=(i/n-.5)*(l-w*.7);pts.push([x+c*u,z+s*u])}
  for(const[a,b]of pts)if(thingGap(a,b)<w/2+.5||plotGap(a,b)<w/2+.5||propGap(a,b)<w/2+.3||baseGap(a,b)<w||pool(a,b)>.05||steep(a,b,2)>(o.steep||.32)||Math.abs(along(a,b))<BRIDGE.wide&&Math.abs(ahead(a,b))<BRIDGE.half+8||!o.road&&roadGap(a,b)<w/2+.3)return false;
  for(const g of[1,-1]){for(const[a,b]of pts)hold(a*g,b*g,w*.6);WRECKS.push({id,name:id+(g>0?'-usa-':'-russia-')+(WRECKS.length>>1),x:x*g,z:z*g,turn:turn+(g<0?Math.PI:0)})}return true}
const on=(road,d,off)=>{const q=down(road+'-usa',d);return{...q,x:q.x-q.v*off,z:q.z+q.u*off,turn:Math.atan2(-q.v,q.u)}};
// a vehicle by a road only goes there if a lane at least LANE metres wide stays open past everything parked so far
const LANE=4.6,parked=[],shape=(k,x,z,turn)=>{const[l,w]=SIZES[k],c=Math.cos(turn),s=Math.sin(turn),o=[];for(let a=-1;a<=1;a+=.25)for(const b of[-1,-.5,0,.5,1])o.push([x+a*l/2*c+b*w/2*s,z-a*l/2*s+b*w/2*c]);return o};
const open=(road,d,l,pts)=>{const half=ROADS.find(r=>r.id===road+'-usa').w/2+3;for(let u=-l/2-5;u<=l/2+5;u+=1.5){const q=on(road,Math.max(0,d+u),0),edge=[-half,half];for(const[x,z]of pts){const a=x-q.x,b=z-q.z,o=b*q.u-a*q.v;if(Math.abs(a*q.u+b*q.v)<4&&Math.abs(o)<half)edge.push(o)}edge.sort((a,b)=>a-b);let best=0;for(let i=1;i<edge.length;i++)best=Math.max(best,edge[i]-edge[i-1]);if(best<LANE)return false}return true};
const roadside=(k,road,d,off,skew)=>{const q=on(road,d,off),mine=shape(k,q.x,q.z,q.turn+skew),near=parked.filter(p=>Math.hypot(p[0]-q.x,p[1]-q.z)<26);if(!open(road,d,SIZES[k][0],near.concat(mine))||!wreck(k,q.x,q.z,q.turn+skew,{road:true}))return false;parked.push(...mine);return true};

// ---------- a column that was hit on the middle road, short of the town. One side of the road is open
for(const[k,d,off,skew]of[['truck-wreck',503,3.6,.12],['army-lorry',515,3.5,-.1],['burnt-tanker',529,3.7,-.08],['burnt-car',543,-5.6,.9]])roadside(k,'middle',d,off,skew);
// left behind on the way to the bridge, and at the fords
for(const[k,road,d,off,skew]of[['old-saloon','middle',668,3.4,-.2],['estate-car','middle',772,-3.5,3.05],['off-roader','north',length('north-usa')-34,7,.5],['burnt-bus','south',length('south-usa')-88,6.9,-.12]])roadside(k,road,d,off,skew);
// one parked in each village
for(const[i,k]of['off-roader','old-saloon','estate-car','army-lorry','old-saloon'].entries()){const v=VILLAGES[i];for(const d of[18,-18,34,-34,48,-48,60])if(roadside(k,v.road,v.at+d,(i%2?1:-1)*4.1,(i%2?Math.PI:0)+.08))break}
// a tractor by a barn and one out in the fields
barns:for(const v of VILLAGES.slice(1))for(const h of v.houses)if(h.kind==='barn')for(let i=0;i<20;i++){const q=on(v.road,v.at+h.u+pick([-1,1])*R(9,12),h.side*(8+R(0,9)));if(wreck('farm-tractor',q.x,q.z,q.turn+R(-.6,.6)))break barns}
for(let i=0;i<900;i++){const[x,z]=spot(R(150,500),R(-660,-500));if(country(x,z).farm>.6&&field(x,z).edge>9&&roadGap(x,z)<45&&wreck('farm-tractor',x,z,R(0,TAU)))break}

// ---------- power lines down the middle road, the south road and the river lane. Some poles lean, and here and there the wires are down
export const POLES=[['middle',-1,170],['south',1,110],['river-lane',1,40]]; // road, side, metres from its start
for(const[road,side,from]of POLES){const w=ROADS.find(r=>r.id===road+'-usa').w/2,L=length(road+'-usa')-(road==='middle'?75:48);let last=null;for(let d=from;d<L;d+=43){let q=null;for(const e of[0,3,-3,6,-6]){const o=on(road,d+e,side*(w+3.4));if(plotGap(o.x,o.z)>1.2&&thingGap(o.x,o.z)>.8&&propGap(o.x,o.z)>.5&&roadGap(o.x,o.z)>1&&steep(o.x,o.z)<.6){q=o;break}}
    if(!q){last=null;continue}const fallen=R()<.05,i=THINGS.length;both('wood',q.x,q.z,q.turn,{big:true,flat:false,tint:shade(.85,1.08),tip:fallen?[R(-.5,.5),0,R(-.9,-.5)]:[R(-.04,.04),0,R(-.035,.035)]},.5);if(last!==null&&!fallen&&R()>.08)WIRES.push([last,i],[last+1,i+1]);last=fallen?null:i}}

// ---------- walls and fences round the villages' yards, along the fields and beside the lanes, all broken in places
const VERGE=2.3; // metres between a road and any wall or fence, so a tank always has room to pass
const wall=(x0,z0,x1,z1,gone=.18)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/2),turn=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){if(R()<gone)continue;const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(plotGap(x,z)<.7||roadGap(x,z)<VERGE||thingGap(x,z)<.9||propGap(x,z)<1||steep(x,z)>.7)continue;both(R()<.8?'drywall':'drywallLow',x,z,turn+R(-.05,.05),{big:true,r:.8,lift:-.06,tint:shade(.85,1.12)})}for(let i=0;i<n;i++){const t=(i+.5)/n;for(const g of[1,-1])hold(g*(x0+(x1-x0)*t),g*(z0+(z1-z0)*t),.6)}};
// a run of fence. kinds are picked piece by piece, gone is how much of it has fallen away
const fence=(x0,z0,x1,z1,long,kinds,{gone=.1,road=VERGE,tint=()=>shade(.85,1.1)}={})=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/long),turn=Math.atan2(-(z1-z0),x1-x0),c=(x1-x0)/L,e=(z1-z0)/L;for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,pts=[-.5,0,.5].map(k=>[x+c*long*k,z+e*long*k]);
  if(R()<gone||pts.some(([a,b])=>plotGap(a,b)<.5||roadGap(a,b)<road||thingGap(a,b)<.35||propGap(a,b)<.8||baseGap(a,b)<12||pool(a,b)>.05||steep(a,b)>.6))continue;const lean=Math.atan2(height(...pts[2])-height(...pts[0]),long);both(pick(kinds),x,z,turn,{big:true,flat:false,tint:tint(),tip:[0,0,lean]})}for(let i=0;i<=n*2;i++)for(const g of[1,-1])hold(g*(x0+(x1-x0)*i/n/2),g*(z0+(z1-z0)*i/n/2),.3)};
const WIRE=['wire1','wire2','wire1','wire2','wireX'],RAIL=['rail1','rail2','rail1','railX'],BOARDS=['boards1','boards2'],SCRAP=['scrap1','scrap2'];
// each yard has its own kind: stone, split rail, boards or roofing sheet
let yard=0;for(const v of VILLAGES)for(const h of v.houses){if(h.state==='ruined'&&R()<.5)continue;const a=on(v.road,v.at+h.u-h.long/2-3.2,0),b=on(v.road,v.at+h.u+h.long/2+3.2,0),w=ROADS.find(r=>r.id===v.road+'-usa').w/2,P=(q,o)=>[q.x-q.v*h.side*o,q.z+q.u*h.side*o],near=w+VERGE+.3,back=w+h.yard+h.wide+4,kind=yard++%5,mid=k=>P({...a,x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k},near);
  const run=kind===1?(p,q)=>fence(...p,...q,2.6,RAIL,{gone:.08}):kind===2?(p,q)=>fence(...p,...q,2,BOARDS,{gone:.1}):kind===4?(p,q)=>fence(...p,...q,2.4,SCRAP,{gone:.1}):(p,q)=>wall(...p,...q);
  run(P(a,near),P(a,back));run(P(b,near),P(b,back));run(P(a,back),P(b,back));run(P(a,near),mid(.36));run(mid(.64),P(b,near));
  if(kind===1||kind===3){const[x,z]=mid(.36);if(thingGap(x,z)>-.5&&roadGap(x,z)>VERGE)both('gate',x+a.v*-h.side*1.6,z+a.u*h.side*1.6,a.turn+h.side*-1.25,{big:true,r:.5,tint:shade(.8,1.05)},.6)}}
// wire along the field edges, with a wide way through every so often so nothing is penned in
{const C=Math.cos(.24),N=Math.sin(.24),at=(u,v)=>spot(u*C+v*N,-u*N+v*C);for(let j=-18;j<-3;j++)for(let i=-12;i<16;i++){const o=(j&1)*31,v=j*52,u=i*74-o,ok=(x,z)=>country(x,z).farm>.55&&ahead(x,z)<-20;
    if(R()<.5){const[a,b]=[at(u+7,v),at(u+(R()<.5?64:40),v)];if(ok(...a)&&ok(...b))fence(...a,...b,4,WIRE,{gone:.12})}
    if(R()<.3){const[a,b]=[at(u,v+7),at(u,v+44)];if(ok(...a)&&ok(...b))fence(...a,...b,4,WIRE,{gone:.12})}}}
// and beside some of the lanes
for(const[road,side,from,to]of[['farm-lane',1,60,170],['farm-lane',-1,230,330],['river-lane',-1,150,250],['river-lane',-1,380,480],['forest-lane',1,60,150],['south',-1,560,680],['north',1,240,330]]){const w=ROADS.find(r=>r.id===road+'-usa').w/2;for(let d=from;d<Math.min(to,length(road+'-usa')-20);d+=20){const p=on(road,d,side*(w+3)),q=on(road,d+20,side*(w+3));fence(p.x,p.z,q.x,q.z,road==='forest-lane'||road==='north'?2.5:4,road==='forest-lane'||road==='north'?RAIL:WIRE,{gone:.14})}}

// ---------- hay in the stubble fields
for(let i=0,k=0;i<3000&&k<46;i++){const[x,z]=spot(R(110,590),R(-720,-450)),f=field(x,z);if(country(x,z).farm<.6||f.crop!==0||f.edge<6||!free(x,z,2)||thingGap(x,z)<4||steep(x,z)>.25)continue;k++;both('bale',x,z,R(0,TAU),{big:true,r:.6,tint:shade(.85,1.1)},1)}

// ---------- small things in the yards and by the wrecks, and rubble round what was hit
const JUNK=['barrel1','barrel3','crate','pallet','tyre','jerry','chair','sheet','rustsheet','plank','pcrate','woodmil','ladder'];
const small=(k,x,z)=>{if(plotGap(x,z)<.7||roadGap(x,z)<.3||thingGap(x,z)<.7||propGap(x,z)<.4)return;both(k,x,z,R(0,TAU),{tint:shade(.8,1.1),...k==='tyre'?{tip:[Math.PI/2,0,0],lift:.09}:{}},.5)};
for(const p of PLOTS){if(!p.name.endsWith('-usa'))continue;const c=Math.cos(p.turn),s=Math.sin(p.turn),P=(u,v)=>[p.x+u*c+v*s,p.z-u*s+v*c];
  for(let i=0;i<5;i++)small(pick(JUNK),...P(R(-1,1)*p.long*.6,pick([-1,1])*(p.wide/2+R(1,2.8))));
  if(p.state!=='normal')for(let i=0;i<(p.state==='ruined'?3:1);i++){const r=R(1.3,2.4),[x,z]=P(R(-.7,.7)*p.long/2,pick([-1,1])*(p.wide/2+r*.35));if(roadGap(x,z)>r*.6&&thingGap(x,z)>r*.4)both('heap',x,z,R(0,TAU),{shape:[r,r*R(.22,.36),r*R(.75,1)],big:true,tint:shade(.82,1.1),r,lift:-.04},r*.7)}}
for(const t of WRECKS.filter(t=>t.name.includes('-usa-')&&/burnt|wreck/.test(t.id)))for(let i=0;i<3;i++)small(pick(['tyre','lumpA','rustsheet','tyre','bars']),t.x+R(-4,4),t.z+R(-4,4));
// a few sandbag posts: at the bridge, the fords and the column
const nest=(x,z,dir)=>{for(let i=-2;i<=2;i++){const a=dir+i*.72,X=x+Math.cos(a)*2.35,Z=z-Math.sin(a)*2.35;if(roadGap(X,Z)>.6&&thingGap(X,Z)>.4&&steep(X,Z)<.5&&plotGap(X,Z)>.6)both('bagwall',X,Z,a+Math.PI/2,{big:true,tint:shade(.88,1.1),r:.7})}for(const g of[1,-1])hold(x*g,z*g,2.6)};
for(const[s,t]of[[9.5,-47],[-10,-52],[572,-58],[-572,-150],[9,-300]])nest(...spot(s,t),Math.PI/4);

// ---------- smoke from what still burns: two places on each side, and the town
for(const[road,d,off]of[['middle',529,3.7],['north',385+8,-14]]){const q=on(road,d,off);for(const g of[1,-1])SMOKE.push({x:q.x*g,z:q.z*g,h:road==='middle'?95:70})}

// ---------- what can't be walked or driven through: every piece of wall, fence, sandbag wall and gate as a line on the ground, [x0, z0, x1, z1]
const LONG={drywall:2,drywallLow:2,wire1:4,wire2:4,wireX:4,rail1:2.6,rail2:2.6,railX:2.6,boards1:2,boards2:2,scrap1:2.4,scrap2:2.4,gate:3.5,bagwall:1.8};
export const BARRIERS=THINGS.filter(t=>LONG[t.k]).map(t=>{const h=LONG[t.k]/2,c=Math.cos(t.turn)*h,s=Math.sin(t.turn)*h;return[t.x-c,t.z+s,t.x+c,t.z-s]});
const SQ=16,bars=new Map(),key=(i,j)=>i*4096+j,toLine=(x,z,[a,b,c,d])=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));return Math.hypot(x-a-u*t,z-b-v*t)},side=(a,b,c,d,x,z)=>(c-a)*(z-b)-(d-b)*(x-a);
for(const l of BARRIERS)for(let i=Math.floor(Math.min(l[0],l[2])/SQ);i<=Math.floor(Math.max(l[0],l[2])/SQ);i++)for(let j=Math.floor(Math.min(l[1],l[3])/SQ);j<=Math.floor(Math.max(l[1],l[3])/SQ);j++)(bars.get(key(i,j))||bars.set(key(i,j),[]).get(key(i,j))).push(l);
// does going straight from a to b, with r metres of room each side, run into a wall or fence?
export function barred(ax,az,bx,bz,r){const path=[ax,az,bx,bz],still=ax===bx&&az===bz;for(let i=Math.floor((Math.min(ax,bx)-r)/SQ);i<=Math.floor((Math.max(ax,bx)+r)/SQ);i++)for(let j=Math.floor((Math.min(az,bz)-r)/SQ);j<=Math.floor((Math.max(az,bz)+r)/SQ);j++)for(const l of bars.get(key(i,j))||[]){const[c,d,e,f]=l;
    if(toLine(ax,az,l)<r||!still&&(toLine(bx,bz,l)<r||toLine(c,d,path)<r||toLine(e,f,path)<r||side(ax,az,bx,bz,c,d)*side(ax,az,bx,bz,e,f)<0&&side(c,d,e,f,ax,az)*side(c,d,e,f,bx,bz)<0))return true}return false}
