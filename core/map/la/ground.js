// The ground of the LA map: hills, city, storm drain, beach and sea bed as one mesh cut into pieces, and the sea. The paint is in ground-paint.js.
import * as THREE from 'three';
import {U,SUN,initNoise} from '../../world.js';
import {RIVER,RAMPS,riverX,SHORE} from './land.js';
import {EDGE,land,pictures,worldMask,cityMask,hillMask,axes,paint} from './ground-paint.js';
export {CRATERS} from './ground-paint.js';
const wait=()=>new Promise(r=>setTimeout(r,0)),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

// ---------- a bent grid. The mesh is cut on straight lines at whole metres; bending the grid lays those lines along the drain's edges, so its corners are sharp
const bend=K=>x=>{for(let i=1;i<K.length;i++)if(x<=K[i][0]){const[a,b]=K[i-1],[c,d]=K[i];return b+(d-b)*(x-a)/(c-a)}return x};
const across=bend([[0,0],[2,2.35],[4,2.45],[14,RIVER.floor-1.05],[16,RIVER.floor-.95],[18,18],[26,RIVER.floor+9.95],[28,RIVER.floor+10.05],[30,30],[32,32],[64,64]]);
const along=bend([[-EDGE,-EDGE],[-428,-428],[-426,-425.05],[-424,-424.95],[-420,-420],...RAMPS.filter(r=>r.side>0).flatMap(({z})=>[[z-52,z-52],[z-48,z-48.05],[z-46,z-47.95],[z-42,z-42],[z+42,z+42],[z+46,z+47.95],[z+48,z+48.05],[z+52,z+52]]),[EDGE,EDGE]]);
const place=(u,v)=>{const z=along(v),k=Math.abs(u);const x=k<64?Math.sign(u)*across(k):u;return[x+riverX(Math.max(-560,Math.min(760,z)))*(1-ss(60,118,k))*ss(-900,-425,z)*(1-ss(640,900,z)),z]};

// ---------- mesh: start with two triangles and keep halving the worst one, always together with its neighbour so there are no cracks. From core/map/ground.js
async function shape(most,fine){
  const N=most*2+16,VA=new Int32Array(N),VL=new Int32Array(N),VR=new Int32Array(N),NL=new Int32Array(N).fill(-1),NR=new Int32Array(N).fill(-1),NB=new Int32Array(N).fill(-1),CH=new Int32Array(N).fill(-1),MH=new Float32Array(N),key=new Float32Array(N);
  const X=new Float64Array(most),Y=new Float64Array(most),Z=new Float64Array(most),A=new Float64Array(most),B=new Float64Array(most);let nv=0,nt=0,live=0;
  const vert=(u,v,h)=>{const[x,z]=place(u,v);A[nv]=u;B[nv]=v;X[nv]=x;Z[nv]=z;Y[nv]=h??land(x,z);return nv++};
  const heap=[],push=t=>{let i=heap.length;heap.push(t);while(i){const p=i-1>>1;if(key[heap[p]]>=key[t])break;heap[i]=heap[p];i=p}heap[i]=t};
  const pop=()=>{const top=heap[0],t=heap.pop(),n=heap.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&key[heap[c+1]]>key[heap[c]])c++;if(key[heap[c]]<=key[t])break;heap[i]=heap[c];i=c}heap[i]=t}return top};
  const tri=(a,l,r)=>{VA[nt]=a;VL[nt]=l;VR[nt]=r;live++;return nt++};
  const S=[[.5,.25,.25],[.7,.15,.15],[.15,.7,.15],[.15,.15,.7],[.5,.5,0],[.5,0,.5]];
  const rate=t=>{const a=VA[t],l=VL[t],r=VR[t],u=(A[l]+A[r])/2,v=(B[l]+B[r])/2,b=NB[t],[x,z]=place(u,v),h=MH[t]=b>=0&&NB[b]===t&&key[b]>0?MH[b]:land(x,z),len=Math.hypot(A[l]-A[r],B[l]-B[r]);
    let e=Math.abs(h-(Y[l]+Y[r])/2),big=1e9;const near=Math.min(Math.abs(A[a]),Math.abs(A[l]),Math.abs(A[r])),lo=Math.min(B[a],B[l],B[r]),hi=Math.max(B[a],B[l],B[r]),out=Math.max(0,Math.abs(x)-1000,-1000-z,z-900);
    if(near<33&&hi>-430&&lo<645||A[l]*A[r]<0&&hi>-430&&lo<645){big=5.7*fine; // the drain: look at more places, because its edges are thinner than a triangle
      if(len<24&&len>1.5)for(const[i,j,k]of S){const[p,q]=place(A[a]*i+A[l]*j+A[r]*k,B[a]*i+B[l]*j+B[r]*k);e=Math.max(e,Math.abs(land(p,q)-Y[a]*i-Y[l]*j-Y[r]*k))}if(e>.02)e=60+e}
    else if(z<-420)big=(16+out*.12)*fine;else big=64+out*.4;
    if(z>820)e=big=0;key[t]=1e-6+(big&&len>big?1e3*len/big:len<1.3?0:e/(1+out*.03));push(t)};
  const swap=(t,a,b)=>{if(t<0)return;if(NB[t]===a)NB[t]=b;else if(NL[t]===a)NL[t]=b;else if(NR[t]===a)NR[t]=b};
  const cut=(t,m)=>{const c=tri(m,VA[t],VL[t]),d=tri(m,VR[t],VA[t]);CH[t]=c;live--;NB[c]=NL[t];NL[c]=d;NB[d]=NR[t];NR[d]=c;swap(NL[t],t,c);swap(NR[t],t,d);return c};
  const split=t=>{if(CH[t]>=0)return;if(NB[t]>=0&&NB[NB[t]]!==t)split(NB[t]);const b=NB[t],l=VL[t],r=VR[t],m=vert((A[l]+A[r])/2,(B[l]+B[r])/2,MH[t]),c=cut(t,m);
    if(b>=0){const e=cut(b,m);NR[c]=e+1;NL[c+1]=e;NR[e]=c+1;NL[e+1]=c;rate(e);rate(e+1)}rate(c);rate(c+1)};
  const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>vert(x*EDGE,z*EDGE)),a=tri(q[0],q[3],q[1]),b=tri(q[2],q[1],q[3]);NB[a]=b;NB[b]=a;rate(a);rate(b);
  let clock=performance.now();while(live<most-64&&heap.length){const t=pop();if(key[t]<.035*fine)break;if(CH[t]<0)split(t);if((nt&1023)<2&&performance.now()-clock>24){await wait();clock=performance.now()}}
  // sort into pieces about 500 m across that share one list of points, so what is off screen is skipped. What lies deep under the sea is left out
  const cells=new Map(),todo=[b,a];while(todo.length){const t=todo.pop();if(CH[t]>=0){todo.push(CH[t]+1,CH[t]);continue}const i=VA[t],j=VL[t],k=VR[t];if(Math.min(Z[i],Z[j],Z[k])>775)continue;
    const g=c=>Math.abs(c)<1536?Math.floor(c/512):Math.sign(c)*4,id=g((X[i]+X[j]+X[k])/3)*100+g((Z[i]+Z[j]+Z[k])/3);(cells.get(id)||cells.set(id,[]).get(id)).push(i,j,k)}
  await wait();const id=new Int32Array(nv).fill(-1),P=[],I=[],parts=[];let p=0;for(const c of cells.values()){const from=I.length;for(const v of c){if(id[v]<0){id[v]=p++;P.push(X[v],Y[v],Z[v])}I.push(id[v])}parts.push([from,c.length])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));g.computeVertexNormals();const idx=g.index.array;
  return{triangles:I.length/3,parts:parts.map(([s,n])=>{const o=new THREE.BufferGeometry(),box=new THREE.Box3(),v=new THREE.Vector3();o.setAttribute('position',g.attributes.position);o.setAttribute('normal',g.attributes.normal);const part=idx.slice(s,s+n);o.setIndex(new THREE.BufferAttribute(part,1));
    for(const k of part)box.expandByPoint(v.fromBufferAttribute(g.attributes.position,k));o.boundingBox=box;o.boundingSphere=box.getBoundingSphere(new THREE.Sphere());return o})}}

// ---------- the sea: the look of makeSea in core/world.js, with sand showing through the shallows and surf along this shore only
function sea(){const g=new THREE.BufferGeometry(),z=[SHORE-22,SHORE+10,SHORE+70,SHORE+160,EDGE*1.6],y=[.16,.16,.03,0,0],X=[-5200,-1200,1200,5200],p=[],ix=[];z.forEach((v,j)=>X.forEach(x=>p.push(x,y[j],v)));for(let j=0;j<4;j++)for(let i=0;i<3;i++){const a=j*4+i;ix.push(a,a+4,a+1,a+1,a+4,a+5)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const v=[SUN.x,SUN.y,SUN.z].map(n=>n.toFixed(5)).join();
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:true,vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`const vec3 kSun=vec3(${v});uniform sampler2D uN;uniform float uT;varying vec3 vW;
    vec3 airCol(vec3 d){float s=max(dot(d,kSun),0.),up=max(d.y,0.);vec3 c=mix(vec3(.40,.47,.56),vec3(.085,.19,.42),1.-exp(-up*3.6));c=mix(c,vec3(1.05,.66,.36),pow(s,3.)*.55*exp(-up*1.6));c+=vec3(1.5,.82,.34)*pow(s,16.)*.40;return c;}
    float H(vec2 p){return texture2D(uN,p*.011+uT*vec2(.002,-.004)).r*1.6+texture2D(uN,p*.041-uT*vec2(.006,.011)).g*.55+texture2D(uN,p.yx*.13+uT*.017).g*.16;}
    void main(){vec3 V=cameraPosition-vW;float D=max(length(V),.01);V/=D;vec2 p=vW.xz;float e=.6+D*.0022,h=H(p),sw=.5+.28*sin(p.x*.027+uT*.05+1.9*sin(p.x*.0071))+.14*sin(p.x*.071-uT*.08);
      float t=clamp((p.y-${SHORE}.)/270.,0.,1.),dep=10.*t*t*(3.-2.*t),out_=p.y-${SHORE}.+(sw-.5)*16.;
      vec3 n=normalize(vec3((h-H(p+vec2(e,0)))/e,.62+D*.00035,(h-H(p+vec2(0,e)))/e));
      // three lines of surf roll in, rising as the water shoals and breaking up as they land
      float q=out_/21.+uT*.075+(sin(p.x*.031+2.2*sin(p.x*.0083))+.5*sin(p.x*.077+1.3+1.7*sin(p.x*.019)))*.17,fr=fract(q),band=smoothstep(66.,30.,out_)*smoothstep(-2.,6.,out_),crest=smoothstep(.80,.97,fr)*smoothstep(1.,.985,fr),wash=smoothstep(.0,.75,fr);
      float brk=smoothstep(.36,.62,texture2D(uN,vec2(p.x*.013,floor(q)*.37)).r+.10);n.z+=(crest-.3*wash)*band*.25*brk;n=normalize(n);
      float F=.02+.98*pow(clamp(1.-max(dot(n,V),0.),0.,1.),5.);vec3 R=reflect(-V,n);R.y=abs(R.y)+.01;R=normalize(R);
      vec3 c=mix(vec3(.010,.040,.062),vec3(.018,.075,.088),smoothstep(.5,1.6,h));c=mix(vec3(.085,.135,.120),c,smoothstep(.0,4.6,dep));
      c=mix(c,airCol(R)*.82,min(F,.75));float s=max(dot(R,kSun),0.);c+=vec3(9.,5.9,3.2)*pow(s,420.)*1.4+vec3(1.6,.95,.5)*pow(s,28.)*.45;
      float lace=texture2D(uN,p*.05+vec2(0,uT*.012)).g*.55+texture2D(uN,p*.19-vec2(0,uT*.02)).a*.45;
      float edge=(7.*sin(uT*.42+sw*9.))*.45,lip=smoothstep(5.,.5,abs(out_-edge+3.));
      float foam=clamp(smoothstep(.42,.60,lace+crest*.35)*crest*brk+smoothstep(.55,.72,lace+.22*wash)*wash*.6*brk,0.,1.)*band+smoothstep(.42,.62,lace+.12)*lip*.75;foam=clamp(foam,0.,1.);
      c=mix(c,vec3(.95,.86,.76)*.85,foam*.85);
      float shore=smoothstep(0.,6.,p.y-684.5-5.*sw); // thins out in curves before it meets the sand
      float f=1.-exp(-pow(D*.00062,1.25));c=mix(c,airCol(normalize(vec3(-V.x,.03,-V.z)))*.92,f);
      float al=smoothstep(-6.,1.,out_-edge)*mix(.30,1.,smoothstep(.02,1.5,dep));gl_FragColor=vec4(c,clamp(max(al,foam*smoothstep(-8.,-3.,out_-edge))*shore,0.,1.));}`}));
  m.name='sea';m.frustumCulled=false;m.renderOrder=1;return m}

export async function add(ctx){const low=!!ctx.low;if(!U.uN.value)initNoise(512);const t0=performance.now();
  const loading=pictures(ctx.base,low);loading.catch(()=>{});await wait();const s=await shape(low?88000:190000,low?1.9:1),t1=performance.now();
  const n=low?1024:2048,c=low?2048:4096,h=512*(low?1:2);const world=await worldMask(n);await wait();const city=await cityMask(c);await wait();const hill=await hillMask(h),t2=performance.now(),pic=await loading;
  const mat=paint({uCol:{value:pic.col},...(low?{}:{uDat:{value:pic.dat}}),uWorld:{value:world},uCity:{value:city},uHill:{value:hill},uAx:{value:axes()}},low),G=new THREE.Group();
  for(const g of s.parts){const o=new THREE.Mesh(g,mat);o.receiveShadow=true;o.name='ground';o.matrixAutoUpdate=false;G.add(o)}G.add(sea());
  // the card has its own copy after the first upload, so let the big arrays go
  if(ctx.renderer)for(const t of[pic.col,pic.dat,world,city,hill])if(t){ctx.renderer.initTexture(t);t.source.data.data=null}
  G.userData.stats={triangles:s.triangles+24,drawCalls:s.parts.length+1,textureMB:Math.round((pic.bytes+(n*n*4+c*c*2+h*h*2)*4/3+131072)/1048576),ms:{mesh:Math.round(t1-t0),masks:Math.round(t2-t1)}};return G}
