// Which ground can be crossed, and how far it is from place to place. Used to check the map is fair, and a start for pathfinding later. No drawing here.
import {barred} from './dress.js';
import {SIZE,steep,plotGap,roadGap,along,ahead,BRIDGE} from './land.js';
import {hypot} from '../../exact.js';
export const CLIMB={vehicle:.55,soldier:1.6};               // steepest ground, as rise for each metre forward. Proposed
export const ROOM={vehicle:1.9,soldier:.4};                  // metres each side of its middle a unit needs to pass a wall or fence. The widest tank is 3.8 m. Proposed
// a bank can be narrower than a square, so look at nine places in each
const easy=(x,z,most)=>{for(const a of[0,-2,2])for(const b of[0,-2,2])if(steep(x+a,z+b,2)>=most)return false;return true};
// a road is always gentle enough (npm run check tests it), whatever the banks beside it
export const STEP=5,N=SIZE/STEP;const grids={};
export function grid(who){if(grids[who])return grids[who];const g=new Uint8Array(N*N);for(let j=0;j<N/2;j++)for(let i=0;i<N;i++){const x=(i+.5)*STEP-SIZE/2,z=(j+.5)*STEP-SIZE/2,onBridge=Math.abs(along(x,z))<BRIDGE.wide*.75&&Math.abs(ahead(x,z))<BRIDGE.half+8;
    g[j*N+i]=g[N*N-1-j*N-i]=onBridge||plotGap(x,z)>(who==='vehicle'?2:.6)&&!barred(x,z,x,z,ROOM[who])&&(roadGap(x,z)<1.6||easy(x,z,CLIMB[who]))?1:0}
  if(who==='vehicle')for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)*STEP-SIZE/2,z=(j+.5)*STEP-SIZE/2;if(Math.abs(ahead(x,z))<BRIDGE.half-4&&Math.abs(along(x,z))>=BRIDGE.wide*.75&&Math.abs(along(x,z))<BRIDGE.wide*1.6)g[j*N+i]=0}
  return grids[who]=g}
const cell=(x,z)=>Math.max(0,Math.min(N-1,Math.floor((z+SIZE/2)/STEP)))*N+Math.max(0,Math.min(N-1,Math.floor((x+SIZE/2)/STEP)));
// metres of travel from one place to everywhere. shut(x, z) closes ground, to measure one route at a time
export function reach(from,who='vehicle',shut){const g=grid(who),D=new Float32Array(N*N).fill(Infinity),done=new Uint8Array(N*N),H=[[0,cell(...from)]];D[H[0][1]]=0;
  const pop=()=>{const top=H[0],e=H.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=e[0])break;H[i]=H[c];i=c}H[i]=e}return top},push=e=>{let i=H.length;H.push(e);while(i){const p=i-1>>1;if(H[p][0]<=e[0])break;H[i]=H[p];i=p}H[i]=e};
  while(H.length){const[d,k]=pop();if(done[k])continue;done[k]=1;const i=k%N,j=k/N|0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){if(!a&&!b||Math.max(Math.abs(a),Math.abs(b))===2&&Math.abs(a*b)!==2)continue;const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N)continue;const q=y*N+x;if(!g[q]||done[q])continue;
      if(Math.abs(a*b)===2){const p=(j+(b>>1))*N+i+(a>>1),r=(j+Math.ceil(b/2))*N+i+Math.ceil(a/2);if(!g[p]||!g[r])continue}else if(a&&b&&(!g[j*N+x]||!g[y*N+i]))continue;
      if(shut?.((x+.5)*STEP-SIZE/2,(y+.5)*STEP-SIZE/2))continue;const e=d+hypot(a,b)*STEP;if(e<D[q]){if(barred((i+.5)*STEP-SIZE/2,(j+.5)*STEP-SIZE/2,(x+.5)*STEP-SIZE/2,(y+.5)*STEP-SIZE/2,ROOM[who]))continue;D[q]=e;push([e,q])}}}
  return(x,z)=>D[cell(x,z)]}
