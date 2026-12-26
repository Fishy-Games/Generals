// Plants that give way: a tree falls over, a bush is pressed flat. plants.js hands over its lists and calls this. Only the picture:
// which tree falls is decided in core/game/woods.js
import * as THREE from 'three';
const TAKES=1.5,FLAT=.35,DOWN={cypress:1.47,pine:1.42,bare:1.45}; // seconds to fall, seconds to be pressed flat, and how far over the slim ones lie. Proposed
const GIRTH={mastic:.95,greywillow:1,broom:.75},TRUNK=.55; // metres a soldier keeps from the middle of a bush of size 1, and of a trunk
// kinds: {name: {data: its matrices, meshes: the versions that are drawn, plants: what stands where}}. far: the matrices of all far pictures.
// first: where each kind begins in them
export function leaning(kinds,far,first,farMesh){
  const CELL=6,cells=new Map(),key=(i,j)=>i*4096+j,going=new Set(),gone=new Set(),q=new THREE.Quaternion(),axis=new THREE.Vector3(),R=new THREE.Matrix4(),M=new THREE.Matrix4();
  for(const n in kinds)kinds[n].plants.forEach((t,i)=>{const k=key(Math.floor(t.x/CELL),Math.floor(t.z/CELL)),r=GIRTH[n]?GIRTH[n]*t.s:0;(cells.get(k)||cells.set(k,[]).get(k)).push({n,i,x:t.x,z:t.z,bush:r,at:0,turn:0,old:null})});
  const around=function*(x,z,r){for(let i=Math.floor((x-r)/CELL);i<=Math.floor((x+r)/CELL);i++)for(let j=Math.floor((z-r)/CELL);j<=Math.floor((z+r)/CELL);j++)yield*cells.get(key(i,j))||[]};
  const mown=t=>kinds[t.n].data.M[t.i*16+13]<-999;
  // the new shape goes into the full list, and into the copies that are drawn at this moment
  const write=(t,m)=>{const{data,meshes}=kinds[t.n];m.toArray(data.M,t.i*16);const x=data.M[t.i*16+12],z=data.M[t.i*16+14];
    for(const o of meshes){const a=o.instanceMatrix.array;for(let c=0;c<o.count;c++)if(a[c*16+12]===x&&a[c*16+14]===z){m.toArray(a,c*16);o.instanceMatrix.needsUpdate=true}}};
  const pose=t=>{M.fromArray(t.old);const e=M.elements;
    if(t.bush){const k=1-.80*Math.min(1,t.at/FLAT);for(let i=0;i<3;i++)e[i*4+1]*=k;return M}
    // it starts slowly, comes down hard and bounces once
    const s=Math.min(1,t.at/TAKES),a=(DOWN[t.n]||1.28)*(s<.8?(s/.8)**2.4:1-.05*Math.sin((s-.8)/.2*Math.PI)),x=e[12],y=e[13],z=e[14];
    axis.set(-Math.sin(t.turn),0,-Math.cos(t.turn));M.setPosition(0,0,0).premultiply(R.makeRotationFromQuaternion(q.setFromAxisAngle(axis,a))).setPosition(x,y,z);return M};
  const start=(t,turn,at)=>{t.old=kinds[t.n].data.M.slice(t.i*16,t.i*16+16);t.turn=turn;t.at=at;gone.add(t);going.add(t);
    const f=(first[t.n]+t.i)*16;if(t.bush)far[f+5]*=.25;else far[f+13]-=5000;farMesh.instanceMatrix.needsUpdate=true};
  return{
    // the tree at a place falls towards `turn`. at once: it lies there already
    fell(x,z,turn,now=false){let best=null,bd=.3;for(const t of around(x,z,1)){const d=Math.hypot(t.x-x,t.z-z);if(!t.bush&&!t.old&&d<bd){bd=d;best=t}}if(!best||mown(best))return false;start(best,turn,now?TAKES:0);return true},
    // a vehicle l by w metres (halves) drives over the bushes under it
    press(x,z,turn,l,w){const c=Math.cos(turn),s=Math.sin(turn);for(const t of around(x,z,l+1)){if(!t.bush||t.old)continue;const a=t.x-x,b=t.z-z;if(Math.abs(a*c-b*s)<l&&Math.abs(a*s+b*c)<w+t.bush*.4&&!mown(t))start(t,0,0)}},
    // where a soldier walks who would go through a trunk or a bush: an arc round it. way: where he is heading
    skirt(x,z,way){const c=Math.cos(way),s=-Math.sin(way);for(const t of around(x,z,1.7)){if(t.old)continue;const r=t.bush||TRUNK,a=x-t.x,b=z-t.z,on=a*c+b*s;if(Math.abs(on)>=r)continue;const off=b*c-a*s,need=Math.sqrt(r*r-on*on);if(Math.abs(off)<need&&!mown(t)){const k=(off<0?-need:need)-off;x-=s*k;z+=c*k}}return[x,z]},
    // moves what is on its way down. True while something is
    sway(dt){if(!going.size)return false;for(const t of going){t.at+=dt;if(!mown(t))write(t,pose(t));if(t.at>=(t.bush?FLAT:TAKES))going.delete(t)}return true},
    // everything stands again, for a new battle
    rise(){for(const t of gone){M.fromArray(t.old);write(t,M);const f=(first[t.n]+t.i)*16;if(t.bush)far[f+5]*=4;else far[f+13]+=5000;t.old=null}gone.clear();going.clear();farMesh.instanceMatrix.needsUpdate=true}}}
