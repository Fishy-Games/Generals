// Organic shapes for people, clothing and soft kit: blend simple solids, then turn the result into a smooth mesh.
// A shape is a function (x,y,z) => distance to the surface in metres, negative inside.
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{min,max,abs,sqrt}=Math;
export const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
export const smax=(a,b,k)=>-smin(-a,-b,k);
// tapered limb from a to b; also reports how far along (0..1) the nearest point is
export function limb(a,b,ra,rb){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=dx*dx+dy*dy+dz*dz;
  const f=(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2],t=max(0,min(1,(px*dx+py*dy+pz*dz)/L)),qx=px-dx*t,qy=py-dy*t,qz=pz-dz*t;return sqrt(qx*qx+qy*qy+qz*qz)-(ra+(rb-ra)*t)};
  f.t=(x,y,z)=>((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/L;f.len=sqrt(L);f.a=a;f.b=b;return f}
export const ellipsoid=(c,r)=>(x,y,z)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k=sqrt(a*a+b*b+d*d),e=sqrt((a/r[0])**2+(b/r[1])**2+(d/r[2])**2);return k*(k-1)/(e||1e-6)};
export const roundBox=(c,h,r)=>(x,y,z)=>{const a=abs(x-c[0])-h[0]+r,b=abs(y-c[1])-h[1]+r,d=abs(z-c[2])-h[2]+r,A=max(a,0),B=max(b,0),D=max(d,0);return sqrt(A*A+B*B+D*D)+min(max(a,b,d),0)-r};
// evaluate a shape in a rotated frame: m places the shape in the unit
export const placed=(f,m)=>{const e=m.clone().invert().elements;return(x,y,z)=>f(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])};
// cloth creases round a limb: soft diagonal folds, strongest where env(t) is high
export const folds=(l,amp,wave,env,seed=0)=>(x,y,z)=>{const t=l.t(x,y,z),e=env(t);if(e<=0)return 0;const s=t*l.len/wave*6.283,a=Math.atan2(z-(l.a[2]+(l.b[2]-l.a[2])*t),x-(l.a[0]+(l.b[0]-l.a[0])*t));
  return-amp*e*(Math.sin(s+1.7*Math.sin(a+seed)+seed)*.62+Math.sin(s*1.73+2.3*Math.cos(a*2+seed*2)+seed*3)*.38)};
// Surface nets. material: a palette entry, or (x,y,z)=>entry. skip(x,y,z) drops faces hidden under other kit.
export function sculpt(b,f,lo,hi,cell,material,skip){
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/cell)+1),[X,Y,Z]=n,g=new Float32Array(X*Y*Z),at=(i,j,k)=>i+X*(j+Y*k),id=new Int32Array(X*Y*Z).fill(-1),P=[],N=[];
  for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)g[at(i,j,k)]=f(lo[0]+i*cell,lo[1]+j*cell,lo[2]+k*cell);
  const e=cell*.3,grad=(x,y,z)=>V(f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)).divideScalar(2*e);
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){let c=0,x=0,y=0,z=0;
    const v=q=>g[at(i+(q&1),j+(q>>1&1),k+(q>>2))];
    for(let q=0;q<8;q++)for(const d of[1,2,4]){if(q&d)continue;const A=v(q),B=v(q|d);if((A<0)===(B<0))continue;const t=A/(A-B);c++;x+=(q&1)+(d==1?t:0);y+=(q>>1&1)+(d==2?t:0);z+=(q>>2)+(d==4?t:0)}
    if(!c)continue;const p=V(lo[0]+(i+x/c)*cell,lo[1]+(j+y/c)*cell,lo[2]+(k+z/c)*cell);let G;
    for(let s=0;s<2;s++){G=grad(p.x,p.y,p.z);const m=G.lengthSq();if(m>.05){const h=f(p.x,p.y,p.z)/m;p.addScaledVector(G,max(-cell*.5/sqrt(m),min(cell*.5/sqrt(m),-h)))}}
    id[at(i,j,k)]=P.length;P.push(p);N.push(grad(p.x,p.y,p.z).normalize())}
  const quad=(a,c,d,h,flip)=>{const q=[a,c,d,h].map(i=>id[i]);if(q.some(i=>i<0))return;if(flip)q.reverse();const m=V(0,0,0);q.forEach(i=>m.addScaledVector(P[i],.25));if(skip&&skip(m.x,m.y,m.z))return;
    const mt=typeof material==='function'?material(m.x,m.y,m.z):material;b.fan(q.map(i=>P[i]),q.map(i=>N[i]),mt,0)};
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const o=g[at(i,j,k)]<0;
    if(o!==(g[at(i+1,j,k)]<0))quad(at(i,j-1,k-1),at(i,j,k-1),at(i,j,k),at(i,j-1,k),!o);
    if(o!==(g[at(i,j+1,k)]<0))quad(at(i-1,j,k-1),at(i-1,j,k),at(i,j,k),at(i,j,k-1),!o);
    if(o!==(g[at(i,j,k+1)]<0))quad(at(i-1,j-1,k),at(i,j-1,k),at(i,j,k),at(i-1,j,k),!o)}
  return b}
// flat webbing strap along points (its hidden underside is left out, and thin straps have no edges); out(p) or a list gives the direction the strap faces
export function strap(b,pts,w,t,mat,out,closed=false,div=0){
  const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'centripetal'),n=div||pts.length*3,S=[];
  for(let i=0;i<=n;i++){const u=i/n,p=c.getPoint(u),T=c.getTangent(u),o=V(...(typeof out==='function'?out(p,u):out));o.addScaledVector(T,-o.dot(T)).normalize();const s=T.clone().cross(o);
    S.push({q:[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,h])=>p.clone().addScaledVector(s,a*w/2).addScaledVector(o,h*t/2)),o,s})}
  for(let i=0;i<n;i++){const A=S[i],B=S[i+1];(t>.0045?[[0,1,'o',1],[1,2,'s',1],[3,0,'s',-1]]:[[0,1,'o',1]]).forEach(([a,h,k,g])=>{const na=A[k].clone().multiplyScalar(g),nb=B[k].clone().multiplyScalar(g);
    b.fan([A.q[a],A.q[h],B.q[h],B.q[a]],[na,na,nb,nb],mat,k=='s'?1:0)})}
  return b}
// two-bone limb: where the elbow or knee sits, bending towards dir
export function joint(a,c,l1,l2,dir){const A=V(...a),C=V(...c),D=C.clone().sub(A),d=min(D.length(),(l1+l2)*.999);D.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=sqrt(max(0,l1*l1-x*x)),o=V(...dir);o.addScaledVector(D,-o.dot(D)).normalize();return A.addScaledVector(D,x).addScaledVector(o,h).toArray()}
