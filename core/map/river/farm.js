// Farm pieces for the Dry River map, built in code: dry-stone wall, hay, and fences of five kinds. Every stretch runs along x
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
// ---------- fences. Old grey timber, no two posts quite upright
const grey=(a,b=0)=>{const t=1.05+.4*hash(a,b,5);return[t,t*.95,t*.84]};
const pole=(s,a,b,r,near,c)=>s.tube([a,a.clone().lerp(b,.5),b],[r,r*.94,r*.86],near?7:3,'timber',c);
// posts and three slack wires, 4 m. The far one keeps only its posts, as wire can't be seen from there
const wire=(near,seed,broken)=>make(s=>{for(const x of[-1,1]){const l=.07*(hash(seed,x+2)-.5),h=1.22+.12*hash(seed,x+4);pole(s,V(x,-.4,0),V(x+l,h,.1*(hash(seed,x+6)-.5)),.055,near,grey(seed,x+2))}
  if(near)for(const[i,y]of[.4,.75,1.1].entries()){if(broken&&i!==1)continue;const n=6,P=k=>V(-2+4*k/n,y-.05*Math.sin(k/n*Math.PI),.055);for(let k=0;k<n;k++){const a=P(k),b=P(k+1);s.box(a.distanceTo(b),.009,.009,(a.x+b.x)/2,(a.y+b.y)/2,.055,'metal',{col:[.75,.68,.6],rot:[0,0,Math.atan2(b.y-a.y,b.x-a.x)]});if(k%2)s.box(.012,.05,.012,a.x,a.y,.055,'metal',{col:[.7,.6,.5],rot:[.5,0,.7]})}}
  if(broken&&near)s.box(1.7,.009,.009,-1.1,.22,.12,'metal',{col:[.75,.68,.6],rot:[0,.2,-.24]})});
// split rails between posts, 2.6 m. In the broken one the top rail has dropped at one end
const rails=(near,seed,broken)=>make(s=>{for(const x of[-1.3,1.3])pole(s,V(x,-.45,0),V(x+.05*(hash(seed,x+3)-.5),1.28,.04),.085,near,grey(seed,1));for(const[i,y]of[.38,.72,1.06].entries()){const j=k=>.06*(hash(seed+i,k)-.5),drop=broken&&i===2?.95:broken&&i===1?.3:0;if(broken&&i===0)continue;pole(s,V(-1.42,y+j(1),.075+j(2)),V(1.42,y+j(3)-drop,.075+j(4)+drop*.3),.05+.012*hash(seed,i),near,grey(seed+3,i))}});
// upright boards of every height, 2 m, some gone
const boards=(near,seed)=>make(s=>{for(const x of[-.97,.97])s.box(.1,1.9,.1,x,.55,-.07,'timber',{col:grey(seed,1)});for(const y of[.38,1.12])s.box(2.05,.08,.04,0,y,-.035,'timber',{col:grey(seed,2),rot:[0,0,.01]});const n=near?14:5;for(let i=0;i<n;i++){const u=hash(seed,i,1);if(near&&u<.1)continue;const h=u<.2?.7:1.45+.22*(hash(seed,i,2)-.5),c=grey(seed,i+9);s.box(2/n-(near?.012:0),h,.022,-1+(i+.5)*2/n,h/2+.02,0,'planks',{col:c,off:hash(i,seed),rot:[0,0,near?.045*(hash(seed,i,3)-.5):0]})}});
// scrap roofing sheets nailed to posts, 2.4 m
const scrap=(near,seed)=>make(s=>{for(const x of[-1.15,0,1.15])s.box(.09,2.2,.09,x,.65,-.08,'timber',{col:grey(seed,x+3)});for(let i=0;i<3;i++){const h=1.55+.4*hash(seed,i),t=.85+.3*hash(seed,i,4);s.box(.86,h,.025,-.8+i*.8,h/2,.012*i,hash(seed,i,2)<.55?'rustcorr':'corr',{col:[t,t*.97,t*.92],off:hash(i,seed),rot:[.05*(hash(seed,i,6)-.5),0,.05*(hash(seed,i,7)-.5)]})}});
// a steel field gate, 3.4 m, left standing open
const gate=near=>make(s=>{const c=[.85,.78,.7],b=(x0,y0,x1,y1,r)=>s.box(Math.hypot(x1-x0,y1-y0),r,r,(x0+x1)/2,(y0+y1)/2,0,'metal',{col:c,rot:[0,0,Math.atan2(y1-y0,x1-x0)]});pole(s,V(-1.8,-.5,0),V(-1.8,1.45,0),.1,near,grey(4));for(const y of near?[.25,.45,.67,.92,1.2]:[.3,.75,1.2])b(-1.68,y,1.68,y-.05,near?.035:.06);for(const x of near?[-1.68,0,1.68]:[-1.68,1.68])b(x,.2,x,1.2,.045);if(near)b(-1.68,.25,1.6,1.15,.03)});
// [near, far, metres at which the near one takes over]
export const shapes=()=>({drywall:[wall(1,1,1),wall(1,0,1),34],drywallLow:[wall(.5,1,9),wall(.5,0,9),30],bale:[bale(1),bale(0),40],
  wire1:[wire(1,1),wire(0,1),46],wire2:[wire(1,2),wire(0,2),46],wireX:[wire(1,3,1),wire(0,3,1),46],rail1:[rails(1,1),rails(0,1),40],rail2:[rails(1,7),rails(0,7),40],railX:[rails(1,5,1),rails(0,5,1),40],
  boards1:[boards(1,1),boards(0,1),36],boards2:[boards(1,8),boards(0,8),36],scrap1:[scrap(1,1),scrap(0,1),34],scrap2:[scrap(1,6),scrap(0,6),34],gate:[gate(1),gate(0),44]});
export const WIDE=['drywall','drywallLow','bale','rail1','rail2','railX','boards1','boards2','scrap1','scrap2','gate'];
