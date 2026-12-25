// Damage for any unit made in code: holes with torn edges, dents, fire and rubble. A wreck.js beside a unit takes the finished
// unit and uses these on it, so the original is never changed. Everything comes from fixed numbers: both players see the same wreck.
import * as THREE from 'three';
import {MAT,PAINT} from './parts.js';
import {shade,mix,dice} from './base.js';
const {floor,max,min,hypot,cos,sin,PI,abs}=Math,V=(x,y,z)=>new THREE.Vector3(x,y,z);

// ---------- smooth noise from 0 to 1. size: how wide one lump is, in metres
const spot=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647-1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function noise(x,y,z,size=1){x/=size;y/=size;z/=size;const i=floor(x),j=floor(y),k=floor(z),s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),w=s(z-k),L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(spot(i,j,k),spot(i+1,j,k),u),L(spot(i,j+1,k),spot(i+1,j+1,k),u),v),L(L(spot(i,j,k+1),spot(i+1,j,k+1),u),L(spot(i,j+1,k+1),spot(i+1,j+1,k+1),u),v),w)}
export const rough=(x,y,z,size)=>noise(x,y,z,size)*.6+noise(x+7.3,y+1.7,z+4.1,size*.43)*.28+noise(x+2.9,y+8.2,z+6.6,size*.19)*.12;
// the same with straight slopes and sharp turns, for a torn edge. Runs from -.5 to .5
const facet=(x,y,z,size)=>{x/=size;y/=size;z/=size;const i=floor(x),j=floor(y),k=floor(z),u=x-i,v=y-j,w=z-k,L=(a,b,t)=>a+(b-a)*t;return L(L(L(spot(i,j,k),spot(i+1,j,k),u),L(spot(i,j+1,k),spot(i+1,j+1,k),u),v),L(L(spot(i,j,k+1),spot(i+1,j,k+1),u),L(spot(i,j+1,k+1),spot(i+1,j+1,k+1),u),v),w)};
export const torn=(x,y,z,size)=>facet(x,y,z,size)*.55+facet(x+5.1,y+2.3,z+9.7,size*.4)*.30+facet(x+1.7,y+6.1,z+3.3,size*.17)*.15-.5;
export const step=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

// ---------- working on finished shapes. Each returns a new shape
const KEYS=[['position',3],['normal',3],['color',3],['aP',4]],SIZE=13;
const open=g=>{if(g.index)g=g.toNonIndexed();const n=g.attributes.position.count,out=new Array(n);const A=KEYS.map(([k])=>g.attributes[k].array);for(let i=0;i<n;i++){const v=new Float32Array(SIZE);let o=0;KEYS.forEach(([,s],k)=>{for(let q=0;q<s;q++)v[o++]=A[k][i*s+q]});out[i]=v}return out};
const close=list=>{const g=new THREE.BufferGeometry(),n=list.length;let o=0;for(const[k,s]of KEYS){const a=new Float32Array(n*s);for(let i=0;i<n;i++)for(let q=0;q<s;q++)a[i*s+q]=list[i][o+q];g.setAttribute(k,new THREE.BufferAttribute(a,s));o+=s}return g};
const between=(a,b,t)=>{const v=new Float32Array(SIZE);for(let i=0;i<SIZE;i++)v[i]=a[i]+(b[i]-a[i])*t;v[12]=t<.5?a[12]:b[12];const l=hypot(v[3],v[4],v[5])||1;v[3]/=l;v[4]/=l;v[5]/=l;return v};
const span=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// cuts long triangles until no side is longer than size (a number, or a function of the triangle's middle), so they can bend
function halve(a,b,c,size,out,thin=0,deep=0){const l=[span(a,b),span(b,c),span(c,a)],m=max(...l),s=typeof size==='number'?size:size((a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3,m);
  if(m<=s||deep>13||thin&&V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(V(c[0]-a[0],c[1]-a[1],c[2]-a[2])).length()<thin*m)return out.push(a,b,c);const T=l[0]===m?[a,b,c]:l[1]===m?[b,c,a]:[c,a,b],h=between(T[0],T[1],.5);halve(T[0],h,T[2],size,out,thin,deep+1);halve(h,T[1],T[2],size,out,thin,deep+1)}
// thin: leave strips narrower than this alone. Right for soot, wrong before a bend, where neighbours would come apart
export const finer=(g,size,thin=0)=>{const v=open(g),o=[];for(let i=0;i<v.length;i+=3)halve(v[i],v[i+1],v[i+2],size,o,thin);return close(o)};
// keeps what is inside: keep(x,y,z) says how many metres a point lies inside (above 0) or outside. edge: how fine the torn line is
export function carve(g,keep,edge=.12,loose=.03,crumbs=.35){const v=open(g),out=[],cuts=new Set(),cut=(p,q,t)=>{const h=between(p,q,t);cuts.add(h);return h};
  // it halves a side only where the torn line is not straight there, so long thin trims don't turn into thousands of pieces
  const at=p=>keep(p[0],p[1],p[2]),go=(a,b,c,fa,fb,fc,deep)=>{const l=[span(a,b),span(b,c),span(c,a)],m=max(...l),f=[fa,fb,fc];
    if(min(fa,fb,fc)>m)return out.push(a,b,c);if(max(fa,fb,fc)<-m)return;
    if(m>edge&&deep<16){const k=l[0]===m?0:l[1]===m?1:2,P=[a,b,c],p=P[k],q=P[(k+1)%3],r=P[(k+2)%3],fp=f[k],fq=f[(k+1)%3],fr=f[(k+2)%3],h=between(p,q,.5),fh=at(h);
      if(m>1.6||abs(fh-(fp+fq)/2)>loose&&(fp<=0||fq<=0||fr<=0||fh<=0)){go(p,h,r,fp,fh,fr,deep+1);return go(h,q,r,fh,fq,fr,deep+1)}}
    const n=f.filter(k=>k>0).length;if(n===3)return out.push(a,b,c);if(!n)return;
    const P=[a,b,c],i=f.findIndex(k=>n===1?k>0:k<=0),p=P[i],q=P[(i+1)%3],r=P[(i+2)%3],fp=f[i],fq=f[(i+1)%3],fr=f[(i+2)%3],x=cut(p,q,fp/(fp-fq)),y=cut(p,r,fp/(fp-fr));
    n===1?out.push(p,x,y):out.push(x,q,r,x,r,y)};
  for(let i=0;i<v.length;i+=3)go(v[i],v[i+1],v[i+2],at(v[i]),at(v[i+1]),at(v[i+2]),0);
  // scraps smaller than crumbs that the cut left hanging in the air go too
  const ids=new Map(),up=[],root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},id=out.map(p=>{const k=Math.round(p[0]*500)+','+Math.round(p[1]*500)+','+Math.round(p[2]*500);let i=ids.get(k);if(i===undefined){i=up.length;up.push(i);ids.set(k,i)}return i});
  for(let i=0;i<id.length;i+=3)for(const k of[1,2])up[root(id[i+k])]=root(id[i]);
  const box=new Map(),torn=new Set();out.forEach((p,i)=>{const r=root(id[i]);let b=box.get(r);if(!b)box.set(r,b=[9e9,9e9,9e9,-9e9,-9e9,-9e9]);for(let k=0;k<3;k++){b[k]=min(b[k],p[k]);b[k+3]=max(b[k+3],p[k])}if(cuts.has(p))torn.add(r)});
  return close(out.filter((p,i)=>{const r=root(id[i]),b=box.get(r);return!torn.has(r)||hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2])>crumbs}))}
// moves every point: move(x,y,z) returns the new place. The light still falls right, because the slopes are worked out again
export function bend(g,move){const v=open(g),e=.004,o=[];for(const p of v){const[x,y,z]=p,a=move(x,y,z),q=p.slice(),dx=move(x+e,y,z),dy=move(x,y+e,z),dz=move(x,y,z+e),X=V(...dx.map((k,i)=>(k-a[i])/e)),Y=V(...dy.map((k,i)=>(k-a[i])/e)),Z=V(...dz.map((k,i)=>(k-a[i])/e));
    const n=Y.clone().cross(Z).multiplyScalar(p[3]).add(Z.clone().cross(X).multiplyScalar(p[4])).add(X.clone().cross(Y).multiplyScalar(p[5]));if(X.dot(Y.clone().cross(Z))<0)n.negate();n.normalize();
    q[0]=a[0];q[1]=a[1];q[2]=a[2];if(n.lengthSq()>.5){q[3]=n.x;q[4]=n.y;q[5]=n.z}o.push(q)}return close(o)}
export const placed=(g,x,y,z,rx=0,ry=0,rz=0)=>g.clone().applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(1,1,1)));
export const joined=list=>close(list.flatMap(open));

// ---------- fire. Metal that burnt hard loses its paint: first soot, then rust and pale ash. heat(x,y,z) is 0 (untouched) to 1
const SOOT=[.012,.011,.010],RUST=[.105,.052,.027],ASH=[.23,.21,.185];
export function burn(g,heat,{rust=1}={}){const v=open(g),o=[];for(const p of v){const[x,y,z]=p,h=max(0,min(1,heat(x,y,z)));if(h<=0){o.push(p);continue}
    const sheet=floor((p[12]+.25)/2),pt=p[12]-sheet*2,stone=sheet===3,q=p.slice(),k=step(.05,.62,h)*(stone?.72:1),r=stone?0:rust*step(.62,.95,h)*step(.40,.62,rough(x,y*.7,z,.9)),a=rust*step(.70,1,h)*step(.56,.72,rough(x+31,y,z+17,.7))*(.45+.55*max(0,p[4]));
    for(let i=0;i<3;i++){let c=p[6+i];c+=(SOOT[i]+c*.10-c)*k;c+=(RUST[i]-c)*r*.62;c+=(ASH[i]-c)*a*.75;q[6+i]=c}
    q[9]=p[9]*(1-k*.8);q[10]=p[10]+(.922-p[10])*k;q[11]=p[11]*(1-k*.9);q[12]=sheet*2+pt*(1-k*.95);o.push(q)}return close(o)}

// ---------- what lies about afterwards
export const CHAR=shade(MAT.rubber,.7,{r:.922}),BURNT={c:[.075,.038,.022],r:.922,m:.1,p:.15},SOOTY={c:[.03,.027,.024],r:.922,m:0,p:.1};
// a broken lump with uneven corners
export function lump(b,x,y,z,s,mat,R){const a=s*(.7+R()*.6),h=s*(.45+R()*.5),d=s*(.6+R()*.6),j=()=>(R()-.5)*s*.42,c=[[-1,-1],[1,-1],[1,1],[-1,1]];b.at(x,y,z,(R()-.5)*.9,R()*PI*2,(R()-.5)*.9);
  b.loft(c.map(([u,w])=>[u*a/2+j(),-h/2+j()*.5,w*d/2+j()]),c.map(([u,w])=>[u*a/2+j(),h/2+j()*.5,w*d/2+j()]),s*.035,mat);b.pop()}
// a torn sheet, crumpled. It has one side, so its material has to draw both. n: how many folds
export function scrap(b,x,y,z,w,d,mat,R,rx=0,ry=0,rz=0,curl=.25){const nx=8,nz=5,p=R()*9,q=R()*9;b.at(x,y,z,rx,ry,rz);const at=(i,k)=>{const u=i/nx-.5,v=k/nz-.5,ex=(noise(k*1.3+p,i,q,1.1)-.5)*.35*(abs(u)*2)**4,ez=(noise(i*1.1+q,k,p,1.1)-.5)*.45*(abs(v)*2)**4;
    return V(u*w*(1+ex),curl*min(w,d)*((noise(u*w+p,v*d+q,0,.55)-.5)*.8+u*u*1.6+(noise(u*w+q,v*d+p,0,.2)-.5)*.12),v*d*(1+ez))};
  const N=(i,k)=>at(i,k+.1).sub(at(i,k-.1)).cross(at(i+.1,k).sub(at(i-.1,k))).normalize();
  for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){const Q=[[i,k],[i,k+1],[i+1,k+1],[i+1,k]],P=Q.map(q=>at(...q)),M=Q.map(q=>N(...q));b.fan(P,M,mat,0)}b.pop()}
// a low heap of dust and small stuff, uneven round the edge: height(x,z) in metres, drawn over a grid. Nothing is drawn where it is 0
export function heap(b,x0,x1,z0,z1,y,height,mat,cell=.35){const nx=max(2,Math.round((x1-x0)/cell)),nz=max(2,Math.round((z1-z0)/cell)),X=i=>x0+(x1-x0)*i/nx,Z=k=>z0+(z1-z0)*k/nz,H=(x,z)=>height(x,z),P=(i,k)=>V(X(i),y+H(X(i),Z(k)),Z(k)),N=(i,k)=>{const e=.12,x=X(i),z=Z(k);return V(H(x-e,z)-H(x+e,z),2*e,H(x,z-e)-H(x,z+e)).normalize()};
  const tone=(i,k)=>shade(mat,.35+1.2*rough(X(i),0,Z(k),.9));for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){const Q=[[i,k],[i,k+1],[i+1,k+1],[i+1,k]];if(Q.every(([a,c])=>H(X(a),Z(c))<=.005))continue;b.fan(Q.map(q=>P(...q)),Q.map(q=>N(...q)),tone(i,k),0)}}
export {dice,mix,shade,PAINT,MAT};
