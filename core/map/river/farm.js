// Farm pieces for the Dry River map, built in code: a stretch of dry-stone wall 2 m long, a lower broken one, and a round bale of hay
import * as THREE from 'three';
import {Shape,hash} from '../clutter-shapes.js';
import {settle} from '../la/dressing-shapes.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
const make=(f,paint)=>{const s=new Shape();f(s);const g=settle(s.geo());g.setAttribute('aPaint',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1),1));return g};
const wall=(h,near,seed)=>make(s=>{if(!near){s.box(2.02,h+.5,.42,0,(h-.5)/2,0,'brick',{skip:'b',col:[1,.92,.8]});return}
  // a solid core, so no daylight shows between the stones
  s.box(1.98,h+.36,.3,0,(h-.5)/2+.02,0,'brick',{skip:'b',col:[.5,.44,.36]});
  // courses of field stone: no two the same size, set a little crooked, with an uneven top
  const rows=Math.round(h/.17);for(let j=-1;j<rows;j++){let x=-1.02;for(let i=0;x<1;i++){const w=Math.min(1.03-x,.13+.3*hash(seed,j,i)**1.4),top=j===rows-1;if(top&&hash(seed+3,j,i)<.35){x+=w;continue}const t=.9+.3*hash(seed+1,i,j),tall=.15+.07*hash(seed+7,i,j);s.box(w+.004,tall,.38+.13*hash(seed+2,i,j),x+w/2,j*.165+.08+(top?.02*hash(i,j):0),.05*(hash(seed+4,i,j)-.5),'brick',{col:[t,t*.93,t*.8],off:hash(i,j,seed),rot:[.16*(hash(i,j,2)-.5),.22*(hash(i,j,3)-.5),.2*(hash(i,j,4)-.5)]});x+=w}}});
const bale=near=>make(s=>{const n=near?18:8,r=.62,P=(x,i)=>V(x,.56+Math.sin(i/n*TAU)*r,Math.cos(i/n*TAU)*r),c=[1.02,.94,.74];for(let i=0;i<n;i++)s.quad(P(-.6,i),P(.6,i),P(.6,i+1),P(-.6,i+1),'hessian',c,i*.13);for(const e of[-1,1])for(let i=0;i<n;i++){const a=P(e*.6,i),b=P(e*.6,i+1),m=V(e*.6,.56,0);e>0?s.tri(m,b,a,'hessian',[.94,.85,.64]):s.tri(m,a,b,'hessian',[.94,.85,.64])}});
// [near, far, metres at which the near one takes over]
export const shapes=()=>({drywall:[wall(1,1,1),wall(1,0,1),34],drywallLow:[wall(.5,1,9),wall(.5,0,9),30],bale:[bale(1),bale(0),40]});
export const WIDE=['drywall','drywallLow','bale'];
