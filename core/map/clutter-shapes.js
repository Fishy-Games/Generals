// Shapes for core/map/clutter.js that are built in code. Every one takes its surface from the same picture sheet, so they can be joined into one mesh
import * as THREE from 'three';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// where each surface sits on the sheet: left, top, width, height in pixels of 4096 x 3072
export const CELL={};['barrier','slab','plaster','rubble'].forEach((n,i)=>CELL[n]=[i*1024,0,1024,1024]);
['barrel1','barrel2','barrel3','tyre','crate','oldmil','woodmil','ammo','jerry','cement','trash','bag','chair','ladder','carton','propane','pcrate','table','sofa','stove','pot','hessian','timber','planks','rustcorr','corr','brick','concrete','metal','linen','cracked','debris'].forEach((n,i)=>CELL[n]=[(i%8)*512,1024+(i>>3)*512,512,512]);
// how many metres one tile covers
const SPAN={plaster:2.6,rubble:2.2,hessian:.62,timber:1,planks:1.5,rustcorr:2,corr:2,brick:1.5,concrete:2.6,metal:1.4,linen:1.1,cracked:2,debris:1.4};
const fold=t=>{t=Math.abs(t)%2;return t>1?2-t:t}; // run back and forth so a long surface never leaves its tile
export const at=(cell,u,v)=>{const[x,y,w,h]=CELL[cell],n=4;return[(x+n+fold(u)*(w-2*n))/4096,1-(y+n+(1-fold(v))*(h-2*n))/3072]};
export const hash=(a,b=0,c=0)=>{let n=Math.imul(a*8191|0,374761393)+Math.imul(b*8191|0,668265263)+Math.imul(c*8191|0,1440662683)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};

// collects triangles
export class Shape{
  constructor(){this.p=[];this.n=[];this.t=[];this.c=[];this.i=[];this.s=[]}
  vert(p,n,uv,c=[1,1,1],s=0){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.t.push(uv[0],uv[1]);this.c.push(c[0],c[1],c[2]);this.s.push(s);return this.p.length/3-1}
  // corners anticlockwise from outside; the surface is laid on by real size
  quad(a,b,c,d,cell,col,off=0){const n=V().subVectors(b,a).cross(V().subVectors(d,a)).normalize(),k=SPAN[cell]||1,w=a.distanceTo(b)/k,h=a.distanceTo(d)/k,o=fold(off*7.3)*Math.max(0,1-w),q=fold(off*3.1)*Math.max(0,1-h);
    const i=[[a,0,0],[b,w,0],[c,w,h],[d,0,h]].map(([p,u,v])=>this.vert(p,n,at(cell,o+u,q+v),col));this.i.push(i[0],i[1],i[2],i[0],i[2],i[3])}
  tri(a,b,c,cell,col){const n=V().subVectors(b,a).cross(V().subVectors(c,a)).normalize(),k=SPAN[cell]||1,ax=Math.abs(n.y)>.6?['x','z']:Math.abs(n.x)>.6?['z','y']:['x','y'];this.i.push(...[a,b,c].map(p=>this.vert(p,n,at(cell,p[ax[0]]/k+.37,p[ax[1]]/k+.41),col)))}
  // box: size, middle, turn (Euler). long grain follows the longest side when grain is set
  box(sx,sy,sz,x,y,z,cell,{col,rot=[0,0,0],off=0,skip=''}={}){const e=new THREE.Euler(...rot),P=(a,b,c)=>V(a*sx/2,b*sy/2,c*sz/2).applyEuler(e).add(V(x,y,z)),F={t:[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],b:[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],f:[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],k:[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],r:[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],l:[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]};
    let j=0;for(const f in F){if(skip.includes(f))continue;let c=F[f].map(q=>P(...q));if((cell==='planks'||cell==='timber')&&c[0].distanceTo(c[1])>c[0].distanceTo(c[3]))c=[c[1],c[2],c[3],c[0]];this.quad(...c,cell,col,off+j++*.31)}return this}
  // round bar through points, r a number or one for each point
  tube(pts,r,sides,cell,col,cap=true,sway){pts=pts.map(p=>p.isVector3?p:V(...p));const R=i=>Array.isArray(r)?r[i]:r,k=SPAN[cell]||1;let len=0,prev,side=V(1,0,0);
    pts.forEach((p,i)=>{const d=V().subVectors(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]).normalize();if(!i&&Math.abs(d.x)>.8)side.set(0,0,1);side.addScaledVector(d,-side.dot(d)).normalize();const up=V().crossVectors(d,side);if(i)len+=p.distanceTo(pts[i-1]);const row=[];
      for(let j=0;j<=sides;j++){const a=j/sides*Math.PI*2,n=side.clone().multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a));row.push(this.vert(p.clone().addScaledVector(n,R(i)),n,at(cell,j/sides*Math.min(1,R(i)*6.28/k*2),len/k),col,sway?sway(i/(pts.length-1)):0))}
      if(prev)for(let j=0;j<sides;j++)this.i.push(prev[j],prev[j+1],row[j+1],prev[j],row[j+1],row[j]);prev=row;
      if(cap&&(i===0||i===pts.length-1)&&R(i)>.02){const m=d.clone().multiplyScalar(i?1:-1),c=this.vert(p,m,at(cell,.5,.5),col),e=row.map((v,j)=>this.vert(V(this.p[v*3],this.p[v*3+1],this.p[v*3+2]),m,at(cell,.5+.1*Math.cos(j),.5+.1*Math.sin(j)),col));for(let j=0;j<sides;j++)i?this.i.push(c,e[j],e[j+1]):this.i.push(c,e[j+1],e[j])}});return this}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.t,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));if(this.s.some(v=>v))g.setAttribute('sway',new THREE.Float32BufferAttribute(this.s,1));g.setIndex(this.i);return g}
}
const make=f=>{const s=new Shape();f(s);return s.geo()};

function sandbag(n,m){return make(s=>{const rows=[],P=(e,v)=>Math.sign(v)*Math.pow(Math.abs(v)+1e-6,e);
  for(let i=0;i<=m;i++){const b=(i/m-.5)*Math.PI,row=[];for(let j=0;j<=n;j++){const a=j/n*Math.PI*2,cx=P(.45,Math.cos(a)),cz=P(.55,Math.sin(a)),r=P(.55,Math.cos(b)),y=P(.75,Math.sin(b)),mid=1-.18*Math.abs(cx)**6;
      const p=V(.31*cx*r,.082+.082*y*mid-.012*Math.cos(cx*r*2.2)*(y>0),.185*cz*r),nn=V(cx*r*.5,y*1.5,cz*r*.9).normalize();row.push(s.vert(p,nn,at('hessian',.5+p.x*1.5,.5+p.z*1.5+p.y),[1,.97,.9]))}
    if(i)for(let j=0;j<n;j++){const q=rows[i-1];if(i>1)s.i.push(q[j],row[j+1],q[j+1]);if(i<m)s.i.push(q[j],row[j],row[j+1])}rows.push(row)}})}
// broken masonry: a slab or block with its corners knocked off. Smooth on the old faces, rough where it broke
function shard(seed,sx,sy,sz,near,face,col){const p=[],h=(a,b)=>hash(seed,a,b);let n=0;for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){n++;const c=V(x*sx/2*(1-.45*h(n,1)),y*sy/2*(1-.18*h(n,2)),z*sz/2*(1-.45*h(n,3))),k=near?.1+.42*h(n,4):0;if(!k)p.push(c);else for(let i=0;i<3;i++){const q=c.clone(),e=i?i===1?'y':'z':'x';q[e]*=1-k*(e==='y'?.7:1);p.push(q)}}
  const g=new ConvexGeometry(p),a=g.attributes.position,low=Math.min(...p.map(q=>q.y));return make(s=>{for(let i=0;i<a.count;i+=3){const t=[0,1,2].map(j=>V(a.getX(i+j),a.getY(i+j)-low,a.getZ(i+j))),m=V().subVectors(t[1],t[0]).cross(V().subVectors(t[2],t[0])).normalize(),old=Math.abs(m.y)>.93;s.tri(...t,old?face:'debris',old?col:[col[0]*.95,col[1]*.92,col[2]*.86])}})}
function block(near){return make(s=>{const c='concrete',t=[.86,.84,.8],d=[.3,.29,.27];s.box(.4,.2,.2,0,.1,0,c,{col:t,skip:near?'t':''});
  if(near){for(const x of[-.0925,.0925])for(const[a,b,cc,dd]of[[1]].map(()=>[x-.0675,x+.0675,-.0675,.0675])){s.quad(V(a,.06,dd),V(b,.06,dd),V(b,.06,cc),V(a,.06,cc),c,d);s.quad(V(a,.2,cc),V(b,.2,cc).setY(.2),V(b,.06,cc),V(a,.06,cc),c,d);
      s.quad(V(a,.06,cc),V(b,.06,cc),V(b,.2,cc),V(a,.2,cc),c,d);s.quad(V(b,.06,dd),V(a,.06,dd),V(a,.2,dd),V(b,.2,dd),c,d);s.quad(V(a,.06,dd),V(a,.06,cc),V(a,.2,cc),V(a,.2,dd),c,d);s.quad(V(b,.06,cc),V(b,.06,dd),V(b,.2,dd),V(b,.2,cc),c,d)}
    const top=(a,b,e,f)=>s.quad(V(a,.2,f),V(b,.2,f),V(b,.2,e),V(a,.2,e),c,t);top(-.2,.2,.0675,.1);top(-.2,.2,-.1,-.0675);top(-.2,-.16,-.0675,.0675);top(-.025,.025,-.0675,.0675);top(.16,.2,-.0675,.0675)}})}
// piece of floor slab with its steel showing
function floorPiece(near){return make(s=>{const n=near?11:6,a=[],h=.15;for(let i=0;i<n;i++){const t=i/n*6.283,k=Math.min(.72/Math.abs(Math.cos(t)),.5/Math.abs(Math.sin(t)+1e-9))*(.82+.24*hash(i,3));a.push([Math.cos(t)*k,Math.sin(t)*k])}
  const mid=[0,0],c='concrete',edge='debris',T=[.9,.87,.82],E=[1,.94,.86];for(let i=0;i<n;i++){const p=a[i],q=a[(i+1)%n],j=near?.05*(hash(i,7)-.5):0,J=near?.05*(hash((i+1)%n,7)-.5):0;s.tri(V(0,h,0),V(q[0],h,q[1]),V(p[0],h,p[1]),c,T);s.tri(V(0,0,0),V(p[0]*(1-j),0,p[1]*(1-j)),V(q[0]*(1-J),0,q[1]*(1-J)),c,T);
    s.quad(V(q[0]*(1-J),0,q[1]*(1-J)),V(p[0]*(1-j),0,p[1]*(1-j)),V(p[0],h,p[1]),V(q[0],h,q[1]),edge,E,i*.2)}
  if(near)for(let i=0;i<5;i++){const z=-.36+i*.18,b=.2*hash(i,9),l=.25+.3*hash(i,5);s.tube([[.5,.08,z],[.75,.09,z],[.75+l*.6,.12+b,z+.04],[.75+l,.1+b*2.2,z+.1*(hash(i,2)-.5)]],.008,3,'metal',[.6,.45,.36],false)}})}
function bars(near){return make(s=>{for(let i=0;i<(near?6:4);i++){const a=hash(i,1)*6.28,l=.5+.5*hash(i,2),r=.12*hash(i,3),k=.55*hash(i,4),c=Math.cos(a),d=Math.sin(a);s.tube([[-c*l,.03,-d*l],[-c*l*.3+r,.05+k*.35,-d*l*.3],[c*l*.4,.06+k,d*l*.4+r],[c*l,.02+k*.4*(i%2),d*l]],near?.009:.013,3,'metal',[.62,.45,.35],false)}})}
function pallet(near){return make(s=>{const c='planks',t=i=>{const k=.9+.35*hash(i,8);return[k*1.1,k,k*.86]};for(let i=0;i<(near?7:1);i++)s.box(near?.115:1,.022,1.2,near?-.44+i*.1467:0,.133,0,c,{off:hash(i),col:t(i)});for(let i=0;i<3;i++){if(near)for(let j=0;j<3;j++)s.box(.1,.08,.14,-.45+i*.45,.062,-.53+j*.53,c,{col:t(i+j),off:i+j*.3});if(near)s.box(1,.022,.12,0,.111,-.53+i*.53,c,{col:t(i+9)});if(near)s.box(.1,.022,1.2,-.45+i*.45,.011,0,c,{col:t(i+4),off:i*.4});else s.box(.1,.122,1.2,-.45+i*.45,.061,0,c,{col:t(i),skip:'tb'})}})}
function sheet(near,cell){return make(s=>{const n=near?36:4,m=near?3:1,w=.9,l=2,f=(u,v)=>V((u-.5)*w,.02+(near?.013*Math.sin(u*n/4*6.283):0)+.12*Math.max(0,v-.55)**2*(1+u)+.05*(u-.5)**2,(v-.5)*l);
  for(const side of[1,-1]){const g=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/m,p=f(u,v),nn=near?V(-.013*Math.cos(u*n/4*6.283)*n/4*6.283/w,1,0).normalize():V(0,1,0);nn.multiplyScalar(side);p.y+=side*.002;g.push(s.vert(p,nn,at(cell,u*.8,v),[1,1,1]))}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,q=[g[a],g[a+n+1],g[a+n+2],g[a+1]];side>0?s.i.push(q[0],q[1],q[2],q[0],q[2],q[3]):s.i.push(q[0],q[2],q[1],q[0],q[3],q[2])}}})}
// steel anti-tank obstacle: three angle beams crossed at their middles
function hedgehog(near){return make(s=>{const col=[.82,.62,.5],dirs=[[1,1.02,0],[-.6,1,.88],[-.6,1,-.88]],q=new THREE.Quaternion();for(const d of dirs){q.setFromUnitVectors(V(0,1,0),V(...d).normalize());const e=new THREE.Euler().setFromQuaternion(q),r=[e.x,e.y,e.z],L=1.75,o=V(.045,0,0).applyQuaternion(q),o2=V(0,0,.045).applyQuaternion(q);
      s.box(.012,L,.1,o.x*0+0,.62,0,'metal',{rot:r,col,off:.2});s.box(.1,L,.012,o.x+o2.x,.62+o.y+o2.y,o.z+o2.z,'metal',{rot:r,col,off:.6})}
    if(near)for(let i=0;i<3;i++)s.box(.24,.24,.014,0,.62,0,'metal',{rot:[i*1.05,i*.9,.5],col})})}
export const POLE={h:7.1,arm:6.55,at:[-.72,-.3,.3,.72]}; // where the wires sit
function pole(near){return make(s=>{const n=near?9:5,t=[1,.94,.86];s.tube([[0,-.7,0],[0,1.2,0],[0,4,0],[0,POLE.h,0]],[.13,.125,.112,.092],n,'timber',t);
  s.box(.09,.1,1.7,.12,POLE.arm-.05,0,'timber',{col:t});if(near){s.box(.02,.05,.85,.16,POLE.arm-.32,.27,'metal',{rot:[.72,0,0],col:[.8,.7,.65]});s.box(.02,.05,.85,.16,POLE.arm-.32,-.27,'metal',{rot:[-.72,0,0],col:[.8,.7,.65]});for(const y of[2.2,2.6,3,3.4])s.box(.03,.02,.3,0,y,y%.8>.3?.14:-.14,'metal')}
  for(const z of POLE.at){s.tube([[.12,POLE.arm,z],[.12,POLE.arm+.05,z],[.12,POLE.arm+.07,z],[.12,POLE.arm+.12,z],[.12,POLE.arm+.16,z]],near?[.012,.012,.045,.03,.035]:[.03,.03,.04,.04,.04],near?7:4,'linen',[.5,.4,.32])}})}
function lamp(near){return make(s=>{const n=near?8:5,c='metal',t=[.9,.95,.92];s.tube([[0,-.3,0],[0,.9,0],[0,.95,0],[0,5.6,0],[.18,6.05,0],[.6,6.25,0],[1.15,6.3,0]].slice(0,near?7:7),[.085,.085,.06,.048,.04,.035,.03],n,c,t);if(near)s.box(.34,.02,.34,0,.01,0,c,{col:t});s.box(.52,.1,.22,1.3,6.3,0,c,{col:t});s.box(.4,.03,.16,1.32,6.24,0,'linen',{col:[.75,.72,.6]})})}
function fence(near){return make(s=>{const c='planks';for(const x of[-1,1])s.box(.09,1.75,.09,x,.62,0,c,{off:x*.2,col:[1,.93,.82]});for(const y of[.35,1.05])s.box(2,.07,.035,0,y,-.05,c,{col:[1,.93,.82]});const n=near?13:4;for(let i=0;i<n;i++){const k=.85+.4*hash(i,6),gone=near&&i===8,h=gone?.75:1.32+.08*(hash(i,4)-.5);s.box(near?.125:.42,h,.02,-.92+i*1.84/(n-1),h/2+.03,-.02,c,{off:hash(i,2),col:[k*1.05,k,k*.88],rot:[0,0,near?.05*(hash(i,5)-.5):0]})}})}
const plank=()=>make(s=>s.box(1.9,.03,.15,0,.015,0,'planks',{col:[1.1,1,.88]}));
const post=()=>make(s=>{s.tube([[0,-.35,0],[0,2.05,0]],.028,6,'metal',[.9,.92,.92]);});
function rim(near){return make(s=>s.tube([[0,0,0],[0,.02,0],[0,.03,0],[0,.13,0],[0,.14,0],[0,.16,0]],[.2,.2,.16,.16,.2,.2],near?12:7,'metal',[.75,.55,.45]))}
// far copies of the boxy library pieces: a plain box carrying a clean part of the same picture
const crateFar=(cell,sx,sy,sz,u,v,w,h)=>make(s=>{s.box(sx,sy,sz,0,sy/2,0,'planks',{skip:'b'});for(let i=0;i<s.t.length/2;i++){const q=[[0,0],[1,0],[1,1],[0,1]][i%4],[X,Y]=CELL[cell];s.t[i*2]=(X+(u+q[0]*w)*512)/4096;s.t[i*2+1]=1-(Y+(v+(1-q[1])*h)*512)/3072}});
// name: [near shape, far shape, distance at which the near one takes over]
export const KINDS=()=>({
  sandbag:[sandbag(12,6),sandbag(6,3),20],block:[block(true),block(false),13],lumpA:[shard(1,1,.62,.8,true,'concrete',[.95,.92,.86]),shard(1,1,.62,.8,false,'concrete',[.95,.92,.86]),16],lumpB:[shard(7,1.15,.3,.85,true,'plaster',[1.1,1.02,.9]),shard(7,1.15,.3,.85,false,'plaster',[1.1,1.02,.9]),16],lumpC:[shard(4,.9,.6,.45,true,'brick',[1.05,.86,.68]),shard(4,.9,.6,.45,false,'brick',[1.05,.86,.68]),14],
  floor:[floorPiece(true),floorPiece(false),26],bars:[bars(true),bars(false),16],pallet:[pallet(true),pallet(false),22],sheet:[sheet(true,'corr'),sheet(false,'corr'),22],rustsheet:[sheet(true,'rustcorr'),sheet(false,'rustcorr'),22],
  hedgehog:[hedgehog(true),hedgehog(false),28],pole:[pole(true),pole(false),36],lamp:[lamp(true),lamp(false),34],fence:[fence(true),fence(false),26],plank:[plank(),plank(),12],post:[post(),post(),12],rim:[rim(true),rim(false),14]});
export const FAR={oldmil:crateFar('oldmil',.8,.27,.45,.42,.18,.2,.1),woodmil:crateFar('woodmil',1.24,.43,.52,.02,.62,.4,.3),stove:crateFar('stove',.5,.85,.6,.32,.47,.19,.24),jerry:crateFar('jerry',.35,.45,.16,.05,.62,.2,.2),ammo:crateFar('ammo',.09,.18,.26,.25,.45,.18,.2)};
export const NEAR_AT={barrier:32,slab:32,barrel1:26,barrel2:26,barrel3:26,tyre:22,crate:20,oldmil:24,woodmil:24,ammo:12,jerry:14,cement:15,trash:24,bag:15,chair:24,ladder:26,carton:13,propane:18,pcrate:16,table:28,sofa:28,stove:26,pot:12};
