// Where dressing may stand: kerbs, pavements, gaps between buildings, and a record of what is already taken
import {AVENUES,STREETS,LOTS,PLACES,BASES,RAMPS,BRIDGES,RIVER,FREEWAY,BRANCH,WALK,free,onRoad,inRiver,riverX,height,seeded} from './land.js';
export const LANE=4.5; // half width of the way down the middle of every street that stays open for tanks
export function places(){
  const lots=new Map(),busy=new Map(),key=(i,j)=>(i+500)*1000+j+500;
  for(const l of LOTS){const w=l.wide/2,d=l.deep/2;for(let i=Math.floor((l.x-w-4)/40);i<=Math.floor((l.x+w+4)/40);i++)for(let j=Math.floor((l.z-d-4)/40);j<=Math.floor((l.z+d+4)/40);j++){const k=key(i,j);(lots.get(k)||lots.set(k,[]).get(k)).push(l)}}
  // every street faces north or south, so a building always lies square to the map
  const inLot=(x,z,m=0)=>(lots.get(key(Math.floor(x/40),Math.floor(z/40)))||[]).find(l=>Math.abs(x-l.x)<l.wide/2+m&&Math.abs(z-l.z)<l.deep/2+m);
  const hold=(x,z,r)=>{const k=key(Math.floor(x/8),Math.floor(z/8));(busy.get(k)||busy.set(k,[]).get(k)).push([x,z,r])};
  const hit=(x,z,r)=>{const i=Math.floor(x/8),j=Math.floor(z/8);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of busy.get(key(i+a,j+b))||[])if((q[0]-x)**2+(q[1]-z)**2<(q[2]+r)**2)return true;return false};
  const nearBase=(x,z,m)=>BASES.some(b=>Math.abs(x-b.x)<b.wide/2+m&&Math.abs(z-b.z)<b.deep/2+m),nearPlace=(x,z,m)=>PLACES.some(p=>Math.abs(x-p.x)<p.wide/2+m&&Math.abs(z-p.z)<p.deep/2+m);
  const underDeck=(x,z,m=0)=>Math.abs(z-FREEWAY.z)<FREEWAY.w/2+m||Math.abs(x-BRANCH.x)<BRANCH.w/2+m&&z>BRANCH.from-9&&z<BRANCH.to+18;
  // the ways on to bridges, down the river ramps, and into the bases stay clear
  const approach=(x,z)=>{const a=Math.abs(x-riverX(z));if(a<RIVER.top+20&&(BRIDGES.some(b=>Math.abs(z-b.z)<b.w/2+4)||RAMPS.some(r=>Math.abs(z-r.z)<56)))return true;return BASES.some(b=>Math.abs(x-b.x)<b.wide/2+24&&Math.abs(z-b.z)<b.deep/2+14)&&onRoad(x,z,2)};
  const roads=[...AVENUES.map(a=>({c:a.x,w:a.w,from:a.from,to:a.to,ns:true,cross:STREETS.map(s=>[s.z,s.w])})),...STREETS.map(s=>({c:s.z,w:s.w,from:-988,to:988,ns:false,name:s.name,cross:AVENUES.map(a=>[a.x,a.w])}))];
  const at=(r,t,o)=>r.ns?[r.c+o,t]:[t,r.c+o],turnOf=r=>r.ns?-Math.PI/2:0; // +x of a shape runs along the road
  // metres to the edge of the nearest crossing, negative inside it
  const gap=(r,t)=>{let d=99;for(const[c,w]of r.cross)d=Math.min(d,Math.abs(t-c)-w/2);return d};
  const walk=(x,z,r=.4)=>Math.abs(x)<992&&!onRoad(x,z,r)&&onRoad(x,z,WALK+1)&&!inRiver(x,z,2.5)&&!nearBase(x,z,1)&&!nearPlace(x,z,.5)&&!inLot(x,z,.3);
  // does a rectangle on the ground keep every street's middle clear?
  const lane=(x,z,turn,l,w)=>{const c=Math.cos(turn),s=Math.sin(turn);for(const u of[-1,-.5,0,.5,1])for(const v of[-1,1]){const X=x+u*l/2*c+v*w/2*s,Z=z-u*l/2*s+v*w/2*c;for(const r of roads){const d=Math.abs((r.ns?X:Z)-r.c),t=r.ns?Z:X;if(d<LANE-.05&&t>r.from-9&&t<r.to+9)return false}}return true};
  const lie=(x,z,r)=>{const a=height(x-r,z),b=height(x+r,z),c=height(x,z-r),d=height(x,z+r);return{y:Math.min(height(x,z),(a+b+c+d)/4),nx:a-b,ny:2*r,nz:c-d}};
  return{inLot,hold,hit,nearBase,nearPlace,underDeck,approach,roads,at,turnOf,gap,walk,lane,lie,open:(x,z,r=0)=>free(x,z,r)&&!inLot(x,z,r)&&!hit(x,z,r)}}
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+977|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,w=y-j;u=u*u*(3-2*u);w=w*w*(3-2*w);const A=h2(i,j),B=h2(i+1,j),C=h2(i,j+1),D=h2(i+1,j+1);return A+(B-A)*u+(C-A)*w+(A-B-C+D)*u*w};
export const patch=(x,z,f,o)=>vn(x*f+o,z*f-o)*.62+vn(x*f*2.7+o,z*f*2.7+o)*.38;
export const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export {seeded,WALK};
