// Aircraft shapes: smooth fuselages, panels that follow the skin, wings and rotor blades, and how fast rotors turn.
// Everything goes into a Builder, so aircraft use the same shared paint as vehicles.
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{sin,cos,abs,sign,PI,max,min}=Math;

// A fuselage is a row of cross-sections from tail to nose. Each station is
//   {x, y, up, down, w, n, nb}
// x: position. y: height of the widest line. up, down: distance from there to the roof and to the belly. w: half width.
// n: how square the upper half is (2 is an ellipse, 4 is a box with rounded corners). nb: the same for the lower half.
// The result is s(x,a): a point on the skin. a is the angle round it: 0 is the roof, PI/2 the right side, PI the belly, -PI/2 the left
export function skin(stations){
  const S=[...stations].sort((a,b)=>a.x-b.x).map(s=>({n:2.6,...s})).map(s=>({nb:s.n,...s})),K=['y','up','down','w','n','nb'];
  // smooth between stations without overshooting (monotone cubic)
  const slope=K.map(k=>{const d=S.slice(1).map((s,i)=>(s[k]-S[i][k])/(s.x-S[i].x));return S.map((_,i)=>i===0?d[0]:i===S.length-1?d.at(-1):d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]))});
  const at=x=>{let i=0;while(i<S.length-2&&x>S[i+1].x)i++;const A=S[i],B=S[i+1],h=B.x-A.x,t=max(0,min(1,(x-A.x)/h)),o={};
    K.forEach((k,q)=>{const a=t*t*t,b=t*t;o[k]=(2*a-3*b+1)*A[k]+(a-2*b+t)*h*slope[q][i]+(-2*a+3*b)*B[k]+(a-b)*h*slope[q][i+1]});return o};
  const s=(x,a,out=0)=>{const o=at(x),c=cos(a),d=sin(a),e=2/(c>=0?o.n:o.nb),p=V(x,o.y+sign(c)*abs(c)**e*(c>=0?o.up:o.down),sign(d)*abs(d)**e*o.w);return out?p.addScaledVector(s.normal(x,a),out):p};
  s.normal=(x,a)=>{const h=.004,X0=S[0].x,X1=S.at(-1).x,u=s(min(X1,x+h),a).sub(s(max(X0,x-h),a)),v=s(x,a+h).sub(s(x,a-h)),n=v.cross(u);return n.lengthSq()<1e-14?V(x>(X0+X1)/2?1:-1,0,0):n.normalize()};
  s.x0=S[0].x;s.x1=S.at(-1).x;s.at=at;return s}

// Draws the skin. mat: a palette entry or (x,a)=>entry, or null for an opening. cuts: extra x positions to place an edge exactly.
// Ends are closed flat unless open is set
export function fuselage(b,s,mat,{nx=48,na=40,x0=s.x0,x1=s.x1,cuts=[],angles=[],open=false}={}){
  const xs=[...new Set([...Array.from({length:nx+1},(_,i)=>x0+(x1-x0)*i/nx),...cuts.filter(x=>x>x0&&x<x1)])].sort((p,q)=>p-q),as=[...new Set([...Array.from({length:na+1},(_,i)=>-PI+2*PI*i/na),...angles.filter(a=>abs(a)<PI)])].sort((p,q)=>p-q);
  const P=xs.map(x=>as.map(a=>s(x,a))),N=xs.map(x=>as.map(a=>s.normal(x,a))),m=typeof mat==='function'?mat:()=>mat;
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<as.length-1;j++){const k=m((xs[i]+xs[i+1])/2,(as[j]+as[j+1])/2);if(!k)continue;b.fan([P[i][j],P[i][j+1],P[i+1][j+1],P[i+1][j]],[N[i][j],N[i][j+1],N[i+1][j+1],N[i+1][j]],k,0)}
  if(!open)for(const[i,d]of[[0,-1],[xs.length-1,1]]){const c=P[i].reduce((q,p)=>q.addScaledVector(p,1/P[i].length),V(0,0,0)),n=V(d,0,0),k=m(xs[i],0);if(!k)continue;for(let j=0;j<as.length-1;j++){const t=[c,P[i][j],P[i][j+1]];b.tri(d>0?t:[t[0],t[2],t[1]],[n,n,n],k,0)}}
  return b}

// A plate that follows the skin: a door, window, access hatch or seam. xr: [x from, x to], ar: [angle from, angle to].
// h: how far it stands proud, bevel: width of its worn edge. Use the same call with negative angles for the left side
export function plate(b,s,xr,ar,h,mat,{nx=6,na=6,bevel=.012,base=-.01}={}){
  const[x0,x1]=xr,[a0,a1]=ar[0]<ar[1]?ar:[ar[1],ar[0]],mid=s((x0+x1)/2,a0).distanceTo(s((x0+x1)/2,a1))||1,da=bevel/mid*(a1-a0),g=(X0,X1,A0,A1,o)=>Array.from({length:nx+1},(_,i)=>Array.from({length:na+1},(_,j)=>{const x=X0+(X1-X0)*i/nx,a=A0+(A1-A0)*j/na;return{p:s(x,a,o),n:s.normal(x,a)}}));
  const T=g(x0+bevel,x1-bevel,a0+da,a1-da,h),B=g(x0,x1,a0,a1,base);
  for(let i=0;i<nx;i++)for(let j=0;j<na;j++){const q=[T[i][j],T[i][j+1],T[i+1][j+1],T[i+1][j]];b.fan(q.map(k=>k.p),q.map(k=>k.n),mat,0)}
  const rim=G=>[...G.map(r=>r[0]),...G[nx].slice(1),...G.slice(0,nx).reverse().map(r=>r[na]),...G[0].slice(1,na).reverse()],t=rim(T),o=rim(B);
  for(let i=0;i<t.length;i++){const j=(i+1)%t.length,q=[t[j].p,o[j].p,o[i].p,t[i].p],n=q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize();b.fan(q,[t[j].n.clone().lerp(n,.5).normalize(),n,n,t[i].n.clone().lerp(n,.5).normalize()],mat,1)}
  return b}

// A wing, fin, stabiliser or rotor blade through a list of sections: {le:[x,y,z] leading edge, chord, thick (metres), twist (radians, nose up)}.
// The chord runs backwards (-x). up: which way the thickness points, [0,1,0] for a wing, [0,0,1] for a fin
export function wing(b,sections,mat,{up=[0,1,0],n=8,caps=true}={}){
  const U=V(...up).normalize(),half=Array.from({length:n+1},(_,i)=>(1-cos(i/n*PI))/2),th=t=>(1.4845*Math.sqrt(t)-.63*t-1.758*t*t+1.4215*t**3-.518*t**4)*2;
  const loop=[...half.map(t=>[t,1]),...half.slice(1,-1).reverse().map(t=>[t,-1])],R=sections.map(({le,chord,thick,twist=0})=>loop.map(([t,q])=>{const d=-t*chord,h=q*th(t)*thick/2;return V(...le).add(V(d*cos(twist),0,0)).addScaledVector(U,h+d*sin(twist))}));
  const m=typeof mat==='function'?mat:()=>mat,L=loop.length,nrm=(r,j)=>{const f=R[min(R.length-1,r+1)][j].clone().sub(R[max(0,r-1)][j]),g=R[r][(j+1)%L].clone().sub(R[r][(j+L-1)%L]);return g.cross(f).normalize()};
  const c0=R[0].reduce((q,p)=>q.addScaledVector(p,1/L),V(0,0,0)),flip=nrm(0,2).dot(R[0][2].clone().sub(c0))<0?-1:1;
  for(let r=0;r<R.length-1;r++)for(let j=0;j<L;j++){const k=(j+1)%L,q=[R[r][j],R[r][k],R[r+1][k],R[r+1][j]],N=[nrm(r,j),nrm(r,k),nrm(r+1,k),nrm(r+1,j)].map(v=>v.multiplyScalar(flip)),t=loop[j][0];if(flip<0){q.reverse();N.reverse()}b.fan(flip<0?q:q,N,m(r/(R.length-1),t),t<.03?1:0)}
  if(caps)for(const[r,d]of[[0,-1],[R.length-1,1]]){const a=R[r],c=a.reduce((q,p)=>q.addScaledVector(p,1/L),V(0,0,0)),o=R[r].at(0).clone().sub(R[r?r-1:1][0]).normalize();for(let j=0;j<L;j++){const k=(j+1)%L,f=a[j].clone().sub(c).cross(a[k].clone().sub(c)).dot(o)>0;b.tri(f?[c,a[j],a[k]]:[c,a[k],a[j]],[o,o,o],m(r?1:0,.5),0)}}
  return b}

// Rotors. A unit returns rotors: [{node, name, axis:'y' or 'z', diameter, speed}]. The node sits on the shaft and turns about its own axis,
// so a tilted shaft is a tilted parent. speed is radians a second in flight
export function spin(rotors,angle){for(const r of rotors)r.node.rotation[r.axis]=(r.rest||0)+angle*r.speed/Math.abs(rotors[0].speed)} // speed is negative when it turns the other way, so the thick edge of the blade always goes first
