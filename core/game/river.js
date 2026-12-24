// Sets up a battle on the Dry River map: the ground, the walls and where both armies start. No drawing here
import {SIZE,EAST,spot,stand,seeded,PLOTS,PROPS,plotGap} from '../map/river/land.js';
import {barred,WRECKS,SIZES} from '../map/river/dress.js';
import {ROOM} from '../map/river/paths.js';
import {STEP,N,vehicle,soldier,road} from '../map/river/grid.js';
import {makeNav,unpack} from './nav.js';
import {makeMatch} from './match.js';
import {START,LEVELS} from './rules.js';
// levels: how strong each side is, if the computer plays it. An easy army is smaller and a hard one bigger
export const forces=(levels=[])=>[0,1].flatMap(side=>Object.entries(START).flatMap(([type,at])=>{const L=LEVELS[levels[side]];return[...at.slice(0,at.length-(L?.fewer?.[type]||0)),...(L?.more?.[type]||[])].map(([s,t])=>{const g=side?-1:1,[x,z]=spot(s*g,t*g);return{side,type,x,z,turn:EAST+(side?Math.PI:0)}})}));
// a parked vehicle is a row of circles
const obstacles=[...WRECKS,...PROPS.filter(p=>SIZES[p.id])].flatMap(w=>{const[l,b]=SIZES[w.id],n=Math.max(1,Math.round((l-b)/1.6)),o=[];for(let i=0;i<=n;i++){const u=(i/n-.5)*(l-b);o.push({x:w.x+Math.cos(w.turn)*u,z:w.z-Math.sin(w.turn)*u,r:b*.55})}return o});
export function riverMatch({seed='dry-river',army=forces()}={}){const nav=makeNav({size:SIZE,step:STEP,open:{vehicle:unpack(vehicle,N),soldier:unpack(soldier,N)},road:unpack(road,N),barred,room:ROOM,solid:(who,x,z)=>plotGap(x,z)<(who==='vehicle'?1.1:.35)});
  // ground heights are worked out once for each 5 m square. Houses stand 6 m above it
  const H=new Float32Array((N+1)*(N+1)).fill(NaN),T=new Float32Array(N*N).fill(NaN),lot=(i,j)=>{const k=j*(N+1)+i;return Number.isNaN(H[k])?H[k]=stand(i*STEP-SIZE/2,j*STEP-SIZE/2):H[k]};
  const height=(x,z)=>{const a=Math.max(0,Math.min(N-1e-6,(x+SIZE/2)/STEP)),b=Math.max(0,Math.min(N-1e-6,(z+SIZE/2)/STEP)),i=a|0,j=b|0,u=a-i,v=b-j;return(lot(i,j)*(1-u)+lot(i+1,j)*u)*(1-v)+(lot(i,j+1)*(1-u)+lot(i+1,j+1)*u)*v};
  const tall=(x,z)=>{const i=Math.max(0,Math.min(N-1,Math.floor((x+SIZE/2)/STEP))),j=Math.max(0,Math.min(N-1,Math.floor((z+SIZE/2)/STEP))),k=j*N+i;if(Number.isNaN(T[k])){const X=(i+.5)*STEP-SIZE/2,Z=(j+.5)*STEP-SIZE/2;T[k]=plotGap(X,Z)===0?6:0}return height(x,z)+T[k]};
  return makeMatch({forces:army,nav,height,tall,obstacles,random:seeded(seed)})}
