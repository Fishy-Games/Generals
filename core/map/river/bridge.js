// The bridge in the town
import * as THREE from 'three';
import {farWalls,whenNear,FULL} from '../far-walls.js';
import {FILES,Pile,softNoise,textures,material,geometry,stone,line,TAR} from '../la/structures-geo.js';
import {BRIDGE,EAST,deck,height} from './land.js';
const CON=stone('#a59b89',.3),PALE=stone('#b3a894',.35),UNDER=stone('#8d8373',.4,.7);
// built along +x, which is the way from one base to the other
function bridge(P){const w=BRIDGE.wide/2,n=12,X=i=>-BRIDGE.half+2*BRIDGE.half*i/n,row=(z,h)=>[...Array(n+1)].map((_,i)=>[X(i),deck(X(i))+h,z]);P.ground=height(0,0);
  P.strip(row(-w+.5,0),row(w-.5,0),TAR);P.strip(row(w,-.9),row(-w,-.9),UNDER);
  for(const e of[-1,1]){const z=e*w,a=z-e*.5,side=(p,q,L)=>e>0?P.strip(p,q,L):P.strip(q,p,L);side(row(a,.95),row(a,0),PALE);side(row(z,.95),row(z,-.9),PALE);side(row(a,.95),row(z,.95),CON);for(const q of[-1,1]){const x=q*BRIDGE.half;P.bx(x,deck(x)-2.4,z-e*.25,1.1,3.7,.8,CON)}}
  for(const o of[-.16,.16])P.strip(row(o-.06,.012),row(o+.06,.012),line(TAR,'#d8d0bd',.6));
  for(const z of[-w+1,-w/3,w/3,w-1])P.bar([-BRIDGE.half,deck(-BRIDGE.half)-1.5,z],[BRIDGE.half,deck(BRIDGE.half)-1.5,z],.5,1.3,UNDER);
  for(const x of[-13,13]){const g=height(...[(x)*Math.SQRT1_2,-(x)*Math.SQRT1_2])-1.2,top=deck(x)-2.1;P.bx(x,g,0,1.5,top-g,BRIDGE.wide-3,CON);P.bx(x,top-.5,0,2.2,.6,BRIDGE.wide-1,CON);P.bx(x,g,0,3,1.7,BRIDGE.wide-1,PALE)}
  for(const e of[-1,1])P.bx(e*(BRIDGE.half-1),deck(e*BRIDGE.half)-8.6,0,3.4,7.6,BRIDGE.wide,CON)}
export async function add({low=false,base}){const P=new Pile();bridge(P);const far=await farWalls(base,FILES.map(f=>f[0])),n=FILES.length,grain=softNoise(),G=new THREE.Group(),b=new THREE.Mesh(geometry(P),material({colour:far.stack(far.col,n,1),surf:far.stack(far.srf,n),grain,mean:far.mean}));b.name='bridge';b.rotation.y=EAST;b.castShadow=b.receiveShadow=true;G.add(b);G.userData.stats={triangles:b.geometry.index.count/3,drawCalls:1};
  // the full pictures come when the camera gets near
  b.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(b),eye=new THREE.Vector3(),full=whenNear('bridge',async()=>{const was=b.material;b.material=material(await textures(base,low));was.dispose()});
  G.userData.update=c=>{eye.setFromMatrixPosition(c.matrixWorld);full(()=>box.distanceToPoint(eye)<FULL)};return G}
