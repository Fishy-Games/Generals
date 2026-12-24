// The lie of the land for the map: the headland from core/world.js, with level plots for a small town along the track.
// No drawing here, so orders and pathfinding can use it later.
import {H,HEAD,roadS,roadD} from '../world.js';
const c=Math.cos(HEAD),s=Math.sin(HEAD),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export const SIZE=420; // the played area is 420 m square, centred on the origin
// town coordinates: along the track, and across it (plus is right). Both ways round
export const spot=(along,across)=>{const d=across+9*(1-Math.cos(along/46));return[along*c-d*s,along*s+d*c]};
export const town=(x,z)=>[roadS(x,z),roadD(x,z)];
// direction of the track at a point along it, as a turn about +y that points +x down the track
export const trackTurn=along=>{const a=spot(along-.5,0),b=spot(along+.5,0);return Math.atan2(-(b[1]-a[1]),b[0]-a[0])};
// every building plot: long and wide are the level ground in metres, face is the side the front door is on (1 looks to plus across)
const P=(id,along,across,long,wide,kind,state)=>({id,along,across,long,wide,kind,state,face:across>0?-1:1});
export const PLOTS=[
  P('a1',44,-15,14,12,'house','normal'),P('a2',62,-15,14,12,'shop','damaged'),P('a3',80,-16,16,14,'flats','ruined'),P('a4',99,-15,14,12,'house','ruined'),P('a5',116,-15,14,12,'house','damaged'),
  P('b1',42,16,16,13,'garage','normal'),P('b2',62,16,16,14,'flats','damaged'),P('b3',81,15,14,12,'shop','ruined'),P('b4',98,15,14,12,'house','normal'),P('b5',116,16,16,13,'warehouse','damaged'),
  P('c1',54,-36,14,12,'house','ruined'),P('c2',74,-38,14,12,'house','normal'),P('d1',52,38,14,12,'house','damaged'),P('d2',72,39,16,14,'school','ruined'),P('e1',-62,17,12,12,'farmhouse','damaged'),P('e2',-84,18,12,10,'barn','normal')];
for(const p of PLOTS){[p.x,p.z]=spot(p.along,p.across);p.y=H(p.x,p.z);p.turn=trackTurn(p.along)}
// one-off generated props. r is the radius of ground kept clear for each, and level ones stand on flattened ground
// READY names the ones whose model is in assets/props; the others only keep their ground clear until it is
export const READY=['burnt-car','burnt-bus','shelled-house','collapsed-house','rubble-heap','stone-well','water-tower','market-stall','petrol-station'];
export const LANDMARKS=[['shelled-house',134,-17,7,-90,1],['collapsed-house',134,17,7,20,1],['burnt-bus',90,6.7,0,8,0],['burnt-car',57,-6.3,2.8,160,0],['rubble-heap',62,28,3.5,40,0],['stone-well',63,-26,2.2,0,1],['water-tower',29,31,6,50,0],['market-stall',52,6.6,2.2,-80,0],['petrol-station',22,-16,7.3,0,1]]
  .map(([id,along,across,rad,turn,level])=>{const[x,z]=spot(along,across);return{id,along,across,r:rad||6,turn,level:!!level,x,z,y:H(x,z)}});
// shell craters: middle, radius, depth
export const CRATERS=[[88,-5.5,3.4,.9],[70,7,2.6,.7],[106,4.6,3,.8],[34,-9,4,1.1],[-38,10,4.6,1.3],[24,12,2.4,.6],[92,27,3.6,1],[-52,-13,3.2,.9]].map(([a,b,r,d])=>{const[x,z]=spot(a,b);return{x,z,r,d}});
export function height(x,z){
  let h=H(x,z),sum=0,all=0,edge=9;const[a,b]=town(x,z);
  for(const p of PLOTS){const u=Math.abs(a-p.along)-p.long/2,v=Math.abs(b-p.across)-p.wide/2,o=Math.hypot(Math.max(u,0),Math.max(v,0));edge=Math.min(edge,o);if(o<7){const w=1-ss(.5,7,o),k=w/(1.00001-w);sum+=k*p.y;all+=k}}
  for(const p of LANDMARKS)if(p.level){const o=Math.hypot(a-p.along,b-p.across)-p.r;edge=Math.min(edge,Math.max(o,0));if(o<7){const w=1-ss(.5,7,Math.max(o,0)),k=w/(1.00001-w);sum+=k*p.y;all+=k}}
  h=(h+sum)/(1+all); // the nearest plot wins, so each one stays level
  for(const k of CRATERS){const r=Math.hypot(x-k.x,z-k.z)/k.r;if(r<1.7)h+=(r<1?-k.d*(1-r*r)+.18*k.d*r*r:.18*k.d*(1-ss(1,1.7,r)))*ss(0,1.5,edge)}
  return h}
// what is underfoot: 0 to 1 for each. rubble is thick round ruins, town is trodden dirt between the houses
export function cover(x,z){const[a,b]=town(x,z);let rubble=0,near=0,inside=0;
  for(const p of PLOTS){const o=Math.hypot(Math.max(Math.abs(a-p.along)-p.long/2,0),Math.max(Math.abs(b-p.across)-p.wide/2,0));near=Math.max(near,1-ss(1,9,o));if(o<.01)inside=1;if(p.state!=='normal')rubble=Math.max(rubble,(p.state==='ruined'?1:.55)*(1-ss(.5,7,o)))}
  for(const p of LANDMARKS)if(p.level&&p.r>5)rubble=Math.max(rubble,1-ss(-1,5,Math.hypot(a-p.along,b-p.across)-p.r));
  let burnt=0;for(const k of CRATERS)burnt=Math.max(burnt,1-ss(.7,2,Math.hypot(x-k.x,z-k.z)/k.r));
  return{track:1-ss(2.6,4.2,Math.abs(b)),town:near,rubble,burnt,inside}}
