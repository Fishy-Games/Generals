// Tools for building walls that can be broken. Every wall, floor and roof is a `panel`: a slab with openings cut in it,
// and a shared 3D damage field that eats the same hole through everything it touches. No drawing here, only triangles.
export const LAYER={facade:0,damaged:1,concrete:2,plaster:3,brick:4,block:5,tiles:6,section:7,debris:8,rooftiles:9,corrugated:10,rust:11,shutter:12,planks:13,paintwood:14,roof:15,stone:16};
// ---------- repeatable random numbers and noise
export const hashText=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return h>>>0};
export function random(text){let s=hashText(text);const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  f.in=(a,b)=>a+(b-a)*f();f.pick=l=>l[f()*l.length|0];return f}
const cell=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;n=Math.imul(n^n>>>13,1103515245);return((n^n>>>16)>>>0)/4294967296};
export function noise(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
  const L=(a,b,t)=>a+(b-a)*t;return L(L(L(cell(i,j,k),cell(i+1,j,k),u),L(cell(i,j+1,k),cell(i+1,j+1,k),u),v),L(L(cell(i,j,k+1),cell(i+1,j,k+1),u),L(cell(i,j+1,k+1),cell(i+1,j+1,k+1),u),v),w)}
// ---------- small vector helpers on plain arrays
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const turned=(v,axis,a)=>{const c=Math.cos(a),s=Math.sin(a),k=dot(v,axis)*(1-c),x=cross(axis,v);return[v[0]*c+x[0]*s+axis[0]*k,v[1]*c+x[1]*s+axis[1]*k,v[2]*c+x[2]*s+axis[2]*k]};
const tintCache=new Map();const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const tintOf=h=>{let t=tintCache.get(h);if(!t){const n=parseInt(h.slice(1),16);t=[n>>16,n>>8&255,n&255].map(v=>Math.round(lin(v/255)*255));tintCache.set(h,t)}return t};

// ---------- a growing pile of triangles. look = {l:layer, c:'#tint', ao, wear, gloss}
export class Pile{
  constructor(shift=[0,0]){this.p=[];this.n=[];this.uv=[];this.c=[];this.i=[];this.q=[];this.shift=shift;this.count=0}
  v(p,n,u,w,L,q){this.p.push(p[0],p[1],p[2]);this.n.push(n[0]*127,n[1]*127,n[2]*127,0);this.uv.push(u+this.shift[0],w+this.shift[1]);const t=tintOf(L.c||'#ffffff');this.c.push(t[0],t[1],t[2],(L.ao??1)*255);
    q?this.q.push(...q):this.q.push(L.l,(L.wear||0)*255,(L.gloss||0)*255,(L.dust??1)*255);return this.count++}
  // flat polygon, corners anticlockwise from outside; texture laid in metres along U and V
  poly(P,L,U,V,N){if(!N)N=unit(cross(sub(P[1],P[0]),sub(P[2],P[0])));if(L.grain&&Math.abs(dot(N,L.grain))<.9){V=L.grain;U=cross(V,N)}else if(!U){[U,V]=lay(N)}
    const b=this.count;for(const p of P)this.v(p,N,dot(p,U),dot(p,V),L);for(let k=1;k<P.length-1;k++)this.i.push(b,b+k,b+k+1)}
  // solid with a corner at o and edges along U, V, N (right handed). skip lists faces left out: letters of 'uUvVnN'
  box(o,U,V,N,a,b,d,L,skip='',bev=0){
    if(bev>0){this.bevelled(o,U,V,N,a,b,d,L,bev);return}
    const P=(x,y,z)=>add(add(add(o,U,x),V,y),N,z),neg=v=>[-v[0],-v[1],-v[2]];
    if(!skip.includes('N'))this.poly([P(0,0,d),P(a,0,d),P(a,b,d),P(0,b,d)],L,U,V,N);
    if(!skip.includes('n'))this.poly([P(a,0,0),P(0,0,0),P(0,b,0),P(a,b,0)],L,neg(U),V,neg(N));
    if(!skip.includes('U'))this.poly([P(a,0,d),P(a,0,0),P(a,b,0),P(a,b,d)],L,neg(N),V,U);
    if(!skip.includes('u'))this.poly([P(0,0,0),P(0,0,d),P(0,b,d),P(0,b,0)],L,N,V,neg(U));
    if(!skip.includes('V'))this.poly([P(0,b,d),P(a,b,d),P(a,b,0),P(0,b,0)],L,U,neg(N),V);
    if(!skip.includes('v'))this.poly([P(0,0,0),P(a,0,0),P(a,0,d),P(0,0,d)],L,U,N,neg(V))}
  bevelled(o,U,V,N,a,b,d,L,e){e=Math.min(e,a*.3,b*.3,d*.3);const m=add(add(add(o,U,a/2),V,b/2),N,d/2),h=[a/2,b/2,d/2],A=[U,V,N];
    const at=(s,k)=>{let p=m;for(let i=0;i<3;i++)p=add(p,A[i],s[i]*(h[i]-(i===k?0:e)));return p};
    const face=(P,want,X,Y)=>{const n=unit(cross(sub(P[1],P[0]),sub(P[2],P[0])));if(dot(n,want)<0)P.reverse();this.poly(P,L,X,Y,want)};
    for(let k=0;k<3;k++){const i=(k+1)%3,j=(k+2)%3;for(const s of[1,-1]){const c=(x,y)=>{const t=[0,0,0];t[k]=s;t[i]=x;t[j]=y;return at(t,k)},n=A[k].map(v=>v*s);const X=k===0?N:U,Y=k===1?N:V;face([c(1,1),c(-1,1),c(-1,-1),c(1,-1)],n,X,Y);
      for(const q of[1,-1]){const t=(z,w)=>{const r=[0,0,0];r[k]=s;r[i]=q;r[j]=z;return at(r,w)};face([t(1,k),t(-1,k),t(-1,i),t(1,i)],unit(add(n,A[i],q)),A[j],unit(add(n,A[i],-q)))}}}}
  // round bar along a line of points
  tube(P,r,sides,L,caps=true){const n=P.length;let U=null;const rings=[],along=[0];
    for(let k=0;k<n;k++){const T=unit(sub(P[Math.min(n-1,k+1)],P[Math.max(0,k-1)]));if(!U){U=unit(cross(T,Math.abs(T[1])>.9?[1,0,0]:[0,1,0]))}else U=unit(add(U,T,-dot(U,T)));const V=cross(T,U),R=typeof r==='function'?r(k/(n-1)):r;if(k)along[k]=along[k-1]+len(sub(P[k],P[k-1]));
      const ring=[];for(let s=0;s<=sides;s++){const a=s/sides*6.2832,N=add(U.map(x=>x*Math.cos(a)),V,Math.sin(a));ring.push(this.v(add(P[k],N,R),N,s/sides*6.2832*R,along[k],L))}rings.push(ring)}
    for(let k=0;k<n-1;k++)for(let s=0;s<sides;s++){const a=rings[k][s],b=rings[k][s+1],c=rings[k+1][s+1],d=rings[k+1][s];this.i.push(a,b,c,a,c,d)}
    if(caps&&typeof r==='number'&&r>.02)for(const e of[0,1]){const k=e?n-1:0,Q=[];for(let s=0;s<sides;s++){const o=rings[k][e?s:sides-s]*3;Q.push([this.p[o],this.p[o+1],this.p[o+2]])}this.poly(Q,L)}}
  // bent sheet: at(u,v) gives a point for u,v in 0..1. Two faces, smooth shading
  sheet(at,nu,nv,w,h,L,back=L){const e=1e-3,g=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=at(u,v),a=sub(at(Math.min(1,u+e),v),at(Math.max(0,u-e),v)),b=sub(at(u,Math.min(1,v+e)),at(u,Math.max(0,v-e)));g.push([p,unit(cross(a,b)),u*w,v*h])}
    for(const s of[1,-1]){const b=this.count,Q=s>0?L:back;for(const[p,n,u,v]of g)this.v(add(p,n,s*.004),n.map(x=>x*s),u,v,Q);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,c=a+1,d=a+nu+2,f=a+nu+1;s>0?this.i.push(a,c,d,a,d,f):this.i.push(a,d,c,a,f,d)}}}
  get triangles(){return this.i.length/3}
}
const lay=N=>{const a=[Math.abs(N[0]),Math.abs(N[1]),Math.abs(N[2])];if(a[1]>.75)return[[1,0,0],[0,0,-1]];return a[0]>a[2]?[[0,0,-1],[0,1,0]]:[[1,0,0],[0,1,0]]};

// ---------- broken slab
// {o,U,V,w,h,t}: corner on the outer face, width along U, height along V, thickness going in. U x V points out.
// holes [{s0,s1,y0,y1}]; field(p) positive where solid; skin(p,f) the same for the render coat (thinner, comes off first); clip(s,y) a clean cut
// m0,m1: mitred ends that meet another wall. cap: which plain edges are closed ('lrbt')
export function panel(pile,q){
  const{o,U,V,w,h,t,holes=[],field,skin,clip,look,core=look,inner=look,edge=look,rough=core,g=.13,m0=0,m1=0,cap='t',depth=.025,noInner=false}=q,N=cross(U,V);
  const at=(s,y,d)=>{const S=Math.min(m1?w-d:w,Math.max(m0?d:0,s));return[o[0]+U[0]*S+V[0]*y-N[0]*d,o[1]+U[1]*S+V[1]*y-N[1]*d,o[2]+U[2]*S+V[2]*y-N[2]*d]};
  // where is it broken? sample coarsely first, and only cut finely there
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;const step=g<.2?.3:.45,out=[],breaks=[];
  if(field||skin){const ns=Math.max(2,Math.ceil(w/step)),ny=Math.max(2,Math.ceil(h/step));for(let j=0;j<=ny;j++)for(let i=0;i<=ns;i++){const s=w*i/ns,y=h*j/ny,p=at(s,y,t/2),f=field?field(p):9,k=skin?skin(p,f):f;if(Math.min(Math.abs(f),Math.abs(k))<step*1.6||(f<0)!==(k<0)){a0=Math.min(a0,s);a1=Math.max(a1,s);b0=Math.min(b0,y);b1=Math.max(b1,y)}}}
  const lines=(L,must,lo,hi)=>{let r=[0,L,...must.filter(v=>v>0.001&&v<L-.001)];if(hi>=lo){lo=Math.max(0,lo-step);hi=Math.min(L,hi+step);const n=Math.max(1,Math.round((hi-lo)/g));for(let i=0;i<=n;i++){const v=lo+(hi-lo)*i/n;if(r.every(x=>Math.abs(x-v)>g*.35))r.push(v)}}r.sort((a,b)=>a-b);return r.filter((v,i)=>!i||v-r[i-1]>1e-4)};
  const sl=lines(w,[...holes.flatMap(k=>[k.s0,k.s1]),...(m0?[.035]:[]),...(m1?[w-.035]:[]),...(q.lineS||[])],a0,a1),yl=lines(h,[...holes.flatMap(k=>[k.y0,k.y1]),...(q.lineY||[])],b0,b1),ns=sl.length,ny=yl.length;
  const F=new Float32Array(ns*ny),S=new Float32Array(ns*ny),E=1e-3;
  for(let j=0;j<ny;j++)for(let i=0;i<ns;i++){const p=at(sl[i],yl[j],t/2),k=j*ns+i,hot=sl[i]>=a0-step&&sl[i]<=a1+step&&yl[j]>=b0-step&&yl[j]<=b1+step;let f=9,c=9;if(hot||ns*ny<9){f=field?field(p):9;c=skin?Math.min(skin(p,f),f):f}else if(field){f=field(p)>0?9:-9;c=f}
    if(clip){const l=clip(sl[i],yl[j]);f=Math.min(f,l);c=Math.min(c,l)}F[k]=Math.abs(f)<E?-E:f;S[k]=Math.abs(c)<E?-E:c}
  if(field){ // drop loose islands: only pieces that reach the foot of a wall, or are a fair share of the slab, stay up
    const id=new Int32Array(ns*ny),size=[0],foot=[0];let n=0,all=0;for(let k=0;k<ns*ny;k++){if(F[k]<=0||id[k])continue;n++;size[n]=foot[n]=0;const Q=[k];id[k]=n;while(Q.length){const v=Q.pop(),i=v%ns,j=v/ns|0;const a=((i<ns-1?sl[i+1]:w)-(i?sl[i-1]:0))*((j<ny-1?yl[j+1]:h)-(j?yl[j-1]:0));size[n]+=a;all+=a;if(j===0&&(!q.footing||q.footing(sl[i])))foot[n]+=q.footing?((i<ns-1?sl[i+1]:w)-(i?sl[i-1]:0))/2:9;for(const[c,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(c>=0&&b>=0&&c<ns&&b<ny){const e=b*ns+c;if(F[e]>0&&!id[e]){id[e]=n;Q.push(e)}}}}
    const wall=V[1]>.9;for(let k=0;k<ns*ny;k++)if(id[k]&&!(wall&&foot[id[k]]>=.6&&(!q.footing||size[id[k]]>.8))&&(q.footing||size[id[k]]<all*(wall?.3:.22))){F[k]=-E;S[k]=-E}}
  const nc=ns-1,mc=ny-1,gone=new Uint8Array(nc*mc);
  for(const k of holes)for(let j=0;j<mc;j++)for(let i=0;i<nc;i++){const s=(sl[i]+sl[i+1])/2,y=(yl[j]+yl[j+1])/2;if(s>k.s0&&s<k.s1&&y>k.y0&&y<k.y1)gone[j*nc+i]=1}
  // three skins: render coat, the masonry behind it where the coat is off, and the inside face
  const active=new Uint8Array(ns*ny),same=!skin,state=(A,want)=>{const m=new Uint8Array(nc*mc);for(let j=0;j<mc;j++)for(let i=0;i<nc;i++){const k=j*ns+i;if(gone[j*nc+i])continue;const n=(A[k]>0)+(A[k+1]>0)+(A[k+ns]>0)+(A[k+ns+1]>0);if(!n||want&&!want(k))continue;m[j*nc+i]=n===4?1:2;if(n<4)active[k]=active[k+1]=active[k+ns]=active[k+ns+1]=1}return m};
  const greedy=m=>{const used=new Uint8Array(nc*mc),R=[];for(let j=0;j<mc;j++)for(let i=0;i<nc;i++){if(m[j*nc+i]!==1||used[j*nc+i])continue;let x=i+1,y=j+1;const lone=c=>(m0&&c===0)||(m1&&c===nc-1);if(!lone(i))while(x<nc&&m[j*nc+x]===1&&!used[j*nc+x]&&!lone(x))x++;
      grow:while(y<mc){for(let c=i;c<x;c++)if(m[y*nc+c]!==1||used[y*nc+c])break grow;y++}for(let b=j;b<y;b++)for(let c=i;c<x;c++)used[b*nc+c]=1;for(const[c,b]of[[i,j],[x,j],[i,y],[x,y]])active[b*ns+c]=1;R.push([i,j,x,y])}return R};
  const passes=[];{const a=state(S);passes.push({A:S,m:a,d:0,L:look,s:1})}
  if(!same){const bare=k=>S[k]<=0||S[k+1]<=0||S[k+ns]<=0||S[k+ns+1]<=0;passes.push({A:F,m:state(F,bare),d:depth,L:core,s:1,core:1})}
  if(!noInner)passes.push({A:F,m:state(F),d:t,L:inner,s:-1});
  for(const p of passes)p.R=greedy(p.m);
  const tilt=(s)=>{if(q.sharp)return N;if(m0&&s<.001)return unit(add(N,U,-1));if(m1&&s>w-.001)return unit(add(N,U,1));return N},back=N.map(x=>-x);
  const uo=dot(o,U),vo=dot(o,V),turn=q.turnUV,flat=(P,d,L,s)=>{ // P: [s,y] anticlockwise
    const b=pile.count;for(const[x,y]of P){let u=uo+Math.min(w,x),v=vo+y;if(turn)[u,v]=[v,u];pile.v(at(x,y,d),s>0?tilt(x):back,u,v,L)}for(let k=1;k<P.length-1;k++)s>0?pile.i.push(b,b+k,b+k+1):pile.i.push(b,b+k+1,b+k);if(d===0&&s>0)out.push(P)};
  const cross2=(A,i,j,x,y)=>{const a=A[j*ns+i],b=A[y*ns+x],k=a/(a-b);return[sl[i]+(sl[x]-sl[i])*k,yl[j]+(yl[y]-yl[j])*k]};
  const wallStrip=(p,r,d0,d1,L,ring)=>{const ends=[p,r],dx=r[0]-p[0],dy=r[1]-p[1],l=Math.hypot(dx,dy);if(l<1e-4)return;const quad=(a,b,A,B)=>{const Q=[at(...p,a),at(p[0]+B[0],p[1]+B[1],b),at(r[0]+B[2],r[1]+B[3],b),at(r[0],r[1],a)];void A;pile.poly(Q,L)};
    if(!ring){quad(d0,d1,0,[0,0,0,0]);return}
    const dm=d0+(d1-d0)*.45,j=e=>{const n=cell(e[0]*97|0,e[1]*97|0,7)-.35;return n*.11},o0=j(ends[0]),o1=j(ends[1]),nx=dy/l,nyy=-dx/l,m=[nx*o0,nyy*o0,nx*o1,nyy*o1];quad(d0,dm,0,m);
    pile.poly([at(p[0]+m[0],p[1]+m[1],dm),at(p[0],p[1],d1),at(r[0],r[1],d1),at(r[0]+m[2],r[1]+m[3],dm)],L)};
  for(const p of passes){
    for(const[i,j,x,y]of p.R){const Q=[];for(let c=i;c<x;c++)if(active[j*ns+c])Q.push([sl[c],yl[j]]);for(let b=j;b<y;b++)if(active[b*ns+x])Q.push([sl[x],yl[b]]);for(let c=x;c>i;c--)if(active[y*ns+c])Q.push([sl[c],yl[y]]);for(let b=y;b>j;b--)if(active[b*ns+i])Q.push([sl[i],yl[b]]);
      if(Q.length===4)flat(Q,p.d,p.L,p.s);else{const m=[(sl[i]+sl[x])/2,(yl[j]+yl[y])/2],b=pile.count,all=[m,...Q];for(const[a,c]of all){let u=uo+a,v=vo+c;if(turn)[u,v]=[v,u];pile.v(at(a,c,p.d),p.s>0?tilt(a):back,u,v,p.L)}for(let k=1;k<=Q.length;k++){const n=k%Q.length+1;p.s>0?pile.i.push(b,b+k,b+n):pile.i.push(b,b+n,b+k)}if(p.d===0&&p.s>0)out.push([[sl[i],yl[j]],[sl[x],yl[j]],[sl[x],yl[y]],[sl[i],yl[y]]])}}
    for(let j=0;j<mc;j++)for(let i=0;i<nc;i++)if(p.m[j*nc+i]===2){const C=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],Q=[],cut=[];for(let k=0;k<4;k++){const a=C[k],b=C[(k+1)%4],fa=p.A[a[1]*ns+a[0]]>0,fb=p.A[b[1]*ns+b[0]]>0;if(fa)Q.push([sl[a[0]],yl[a[1]]]);if(fa!==fb){const c=cross2(p.A,...a,...b);Q.push(c);cut.push([c,fa])}}
      if(Q.length>2)flat(Q,p.d,p.L,p.s);if(p.s<0)continue;const first=cut.findIndex(c=>c[1]);for(let k=0;k<cut.length;k+=2){const a=cut[(first+k)%cut.length][0],b=cut[(first+k+1)%cut.length][0];
        if(p.core||same){const D=p.core?depth:0;const clean=clip&&clip((a[0]+b[0])/2,(a[1]+b[1])/2)<.05;wallStrip(a,b,D,t,rough,!q.neat&&g<.3&&!clean);if(clean)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>.02){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];breaks.push({p:at(m[0],m[1],t/2),dir:unit(add(U.map(x=>x*(b[1]-a[1])),V,-(b[0]-a[0]))),l})}}else wallStrip(a,b,0,depth,look,false)}}}
  // clean edges round openings and at the ends
  const side=(i,j,x,y,c)=>{if(!c)return null;const a=F[j*ns+i],b=F[y*ns+x];if(a<=0&&b<=0)return null;const A=[sl[i],yl[j]],B=[sl[x],yl[y]];return a>0&&b>0?[A,B]:a>0?[A,cross2(F,i,j,x,y)]:[cross2(F,i,j,x,y),B]};
  const has=(i,j)=>i>=0&&j>=0&&i<nc&&j<mc&&!gone[j*nc+i],lip=(p,L)=>p&&wallStrip(p[0],p[1],0,t,L,false),hole=(i,j)=>i<0||i>=nc||j<0||j>=mc?0:gone[j*nc+i];
  const run=(n,get,point,L)=>{let hold=null;for(let k=0;k<n;k++){const e=get(k),full=e&&e.full;if(hold&&full&&!active[point(k)]){hold[1]=e.p[1]}else{lip(hold,L);hold=e&&e.p}if(e&&!full){lip(hold,L);hold=null}}lip(hold,L)};
  const pack=(p,a,b)=>p&&{p,full:a>0&&b>0};
  for(let j=0;j<ny;j++){ // along U: bottom faces of cells above, then top faces of cells below
    run(nc,i=>has(i,j)&&(j===0?cap.includes('b'):hole(i,j-1))?pack(side(i,j,i+1,j,1),F[j*ns+i],F[j*ns+i+1]):null,i=>j*ns+i,edge);
    run(nc,k=>{const i=nc-1-k;return has(i,j-1)&&(j===ny-1?cap.includes('t'):hole(i,j))?pack(side(i+1,j,i,j,1),F[j*ns+i],F[j*ns+i+1]):null},k=>j*ns+nc-k,edge)}
  for(let i=0;i<ns;i++){
    run(mc,j=>has(i-1,j)&&(i===ns-1?cap.includes('r'):hole(i,j))?pack(side(i,j,i,j+1,1),F[j*ns+i],F[(j+1)*ns+i]):null,j=>j*ns+i,edge);
    run(mc,k=>{const j=mc-1-k;return has(i,j)&&(i===0?cap.includes('l'):hole(i-1,j))?pack(side(i,j+1,i,j,1),F[j*ns+i],F[(j+1)*ns+i]):null},k=>(mc-k)*ns+i,edge)}
  return{o,U,V,N,w,h,t,out,breaks,at}}

// ---------- marks laid on what is left of a wall. kind: see the shader in buildings.js
export const MARK={glass:0,soot:1,streak:2,damp:3,pit:4,crack:5,shard:6};
export function mark(pile,face,s,y,w,h,kind,strength=1,seed=0,c='#ffffff'){const x0=s-w/2,x1=s+w/2,y0=y-h/2,y1=y+h/2,N=face.N,uo=dot(face.o,face.U),vo=dot(face.o,face.V);
  for(const P of face.out){let a=1e9,b=-1e9,d=1e9,e=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);d=Math.min(d,p[1]);e=Math.max(e,p[1])}if(a>=x1||b<=x0||d>=y1||e<=y0)continue;
    let Q=P;for(const[k,v,sg]of[[0,x0,1],[0,x1,-1],[1,y0,1],[1,y1,-1]]){const R=[];for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],f=(p[k]-v)*sg,g=(q[k]-v)*sg;if(f>=0)R.push(p);if((f>=0)!==(g>=0)){const m=f/(f-g);R.push([p[0]+(q[0]-p[0])*m,p[1]+(q[1]-p[1])*m])}}Q=R;if(Q.length<3)break}
    if(Q.length<3)continue;const b0=pile.count;for(const p of Q)pile.v(add(face.at(p[0],p[1],0),N,.004),N,uo+p[0],vo+p[1],{c,ao:strength},[(p[0]-s)/w*2,(p[1]-y)/h*2,kind,seed]);for(let k=1;k<Q.length-1;k++)pile.i.push(b0,b0+k,b0+k+1)}}
export function pane(pile,P,kind=0,strength=1,seed=0,c='#ffffff'){const N=unit(cross(sub(P[1],P[0]),sub(P[2],P[0]))),[U,V]=lay(N),b=pile.count,C=[[-1,-1],[1,-1],[1,1],[-1,1]];P.forEach((p,i)=>pile.v(p,N,dot(p,U),dot(p,V),{c,ao:strength},[...C[i%4],kind,seed]));for(let k=1;k<P.length-1;k++)pile.i.push(b,b+k,b+k+1)}
