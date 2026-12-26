// Shapes and the shared material for the one-off structures of the LA map. Builds on the triangle pile that the town's buildings use.
import * as THREE from 'three';
import {Pile as Base,add,cross,dot,sub,unit,noise} from '../buildings-geo.js';
export {add,cross,dot,sub,unit,noise};
// ---------- surfaces: file and the metres one picture covers. A look's colour is the average colour you get, so parts can be matched to each other
export const FILES=[['concrete',3.4],['section',2.4],['debris',2.2],['rust',2.2],['planks',2],['corrugated',1.8],['paintwood',1.7],['plaster',2.4]];
export const CONCRETE=0,ROUGH=1,DEBRIS=2,RUST=3,PLANKS=4,SHEET=5,BOARDS=6,PAINTED=7;
const STONE=0,METAL=.5,PAINT=1;                          // what the wear shows: dust, rust, or the road under old paint
const look=(l,c,wear=.25,mode=STONE,ao=1,more)=>({l,c,wear,gloss:mode,ao,dust:1,...more});
export const stone=(c='#a89d8a',wear=.25,ao=1,more)=>look(CONCRETE,c,wear,STONE,ao,more),steel=(c,wear=.5,more)=>look(PAINTED,c,wear,METAL,1,more),sheet=(c,wear=.45,more)=>look(SHEET,c,wear,METAL,1,more),wood=(c='#7b6850',wear=.15,more)=>look(PLANKS,c,wear,STONE,1,more),plain=(l,c,wear=.2,more)=>look(l,c,wear,STONE,1,more),rusty=(c='#6b412b')=>look(RUST,c,.2,STONE);
// roads: SLAB is the freeway's concrete, TAR is the streets'. line() lies on one of them and wears through to it
export const SLAB=plain(CONCRETE,'#958d80',.12),TAR=plain(ROUGH,'#57534d',.2);
export const line=(on,c='#ddd6c6',wear=.5)=>look(on===TAR?ROUGH:CONCRETE,c,wear,PAINT);
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,tints=new Map(),tintOf=h=>{let t=tints.get(h);if(!t){const n=parseInt(h.slice(1),16);t=[n>>16,n>>8&255,n&255].map(v=>Math.round(lin(v/255)*255));tints.set(h,t)}return t};

export class Pile extends Base{
  constructor(){super();this.ground=-999;this.M=null}      // ground: height of the earth here, for the dust at the foot of things
  v(p,n,u,w,L){const m=this.M;if(m){p=[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];n=[m[0]*n[0]+m[1]*n[1]+m[2]*n[2],m[4]*n[0]+m[5]*n[1]+m[6]*n[2],m[8]*n[0]+m[9]*n[1]+m[10]*n[2]]}
    this.p.push(p[0],p[1],p[2]);this.n.push(n[0]*127,n[1]*127,n[2]*127,0);this.uv.push(u+this.shift[0],w+this.shift[1],Math.min(60,p[1]-this.ground));const t=tintOf(L.c);this.c.push(t[0],t[1],t[2],(L.ao??1)*255);this.q.push(L.l,L.wear*255,L.gloss*255,0);return this.count++}
  // build something in its own space: x,y,z, turned yaw about up, then tipped by roll about its x and pitch about its z
  put(x,y,z,yaw,fn,pitch=0,roll=0){const old=this.M,s=this.shift,m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(roll,yaw,pitch,'YXZ')),new THREE.Vector3(1,1,1));if(old)m.premultiply(new THREE.Matrix4().set(...old,0,0,0,1));
    const e=m.elements;this.M=[e[0],e[4],e[8],e[12],e[1],e[5],e[9],e[13],e[2],e[6],e[10],e[14]];this.shift=[(x*7.13+z*3.7)%5,(x*2.9-z*5.3)%5];fn(this);this.M=old;this.shift=s}
  // upright box, middle of its foot at x,y,z
  bx(x,y,z,w,h,d,L,skip='',bev=0){this.box([x-w/2,y,z-d/2],[1,0,0],[0,1,0],[0,0,1],w,h,d,L,skip,bev)}
  // square bar from a to b, w across and h high
  bar(a,b,w,h,L,skip=''){const U=unit(sub(b,a)),N=unit(cross(U,Math.abs(U[1])>.95?[0,0,1]:[0,1,0])),V=cross(N,U);this.box(add(add(a,V,-h/2),N,-w/2),U,V,N,len(a,b),h,w,L,skip)}
  rod(a,b,r,n,L,caps=false){this.tube([a,b],r,n,L,caps)}
  cyl(x,y,z,r,h,n,L,caps=true){this.tube([[x,y,z],[x,y+h,z]],r,n,L,caps)}
  // quads between two lines of points, smooth along their length. Seen from outside, A is on the left of B going forward
  strip(A,B,L,v0=0,v1=null,u0=0){let u=u0;const n=A.length,ids=[];v1??=v0+Math.max(...A.map((a,i)=>len(a,B[i])));
    for(let i=0;i<n;i++){const j=Math.max(0,i-1),k=Math.min(n-1,i+1);if(i)u+=(len(A[i],A[i-1])+len(B[i],B[i-1]))/2;const T=sub(add(A[k],B[k]),add(A[j],B[j]));let D=sub(B[i],A[i]);if(dot(D,D)<1e-8)D=sub(B[k],A[k]);if(dot(D,D)<1e-8)D=sub(B[j],A[j]);const N=unit(cross(D,T));ids.push(this.v(A[i],N,u,v0,L),this.v(B[i],N,u,v1,L))}
    for(let i=0;i<n-1;i++){const a=ids[i*2],b=ids[i*2+1],c=ids[i*2+3],d=ids[i*2+2];this.i.push(a,b,c,a,c,d)}}
  // slab with any outline. pts [u,v] anticlockwise seen from N = U x V; front face at o, t thick behind it
  slab(o,U,V,pts,t,L,edge=L,back=L){const N=cross(U,V),at=(p,d)=>add(add(add(o,U,p[0]),V,p[1]),N,-d),n=pts.length,T=THREE.ShapeUtils.triangulateShape(pts.map(p=>new THREE.Vector2(p[0],p[1])),[]);
    for(const[d,s,K]of[[0,1,L],[t,-1,back]]){if(!K)continue;const b=this.count,M=s>0?N:N.map(x=>-x);for(const p of pts){const q=at(p,d);this.v(q,M,dot(q,U),dot(q,V),K)}for(const[i,j,k]of T)s>0?this.i.push(b+i,b+j,b+k):this.i.push(b+i,b+k,b+j)}
    if(edge)for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];this.poly([at(p,0),at(p,t),at(q,t),at(q,0)],edge)}}
  // soft-edged stain on flat ground
  blot(x,y,z,r,c,k=.7,R=()=>.5,on=CONCRETE){const L={...look(on,c,.35,PAINT),ao:k},E={...L,ao:0},n=9,b=this.count;this.v([x,y,z],[0,1,0],x,-z,L);for(let i=0;i<n;i++){const a=i/n*6.2832,q=r*(.7+R()*.6),X=x+Math.cos(a)*q,Z=z-Math.sin(a)*q;this.v([X,y,Z],[0,1,0],X,-Z,E)}for(let i=0;i<n;i++)this.i.push(b,b+1+i,b+1+(i+1)%n)}
  // one broken lump: a box with its corners knocked about
  lump(w,h,d,L,R){const c=[];for(let i=0;i<8;i++)c.push([((i&1)-.5)*w*(.62+R()*.5),(i>>1&1)*h*(.7+R()*.45),((i>>2)-.5)*d*(.62+R()*.5)]);for(const f of[[4,5,7,6],[1,0,2,3],[5,1,3,7],[0,4,6,2],[6,7,3,2]])this.poly(f.map(i=>c[i]),L)}
  // round body lying along x, with shaded ends. pts [x, radius]
  lathe(y,z,pts,n,L){const N=pts.length,b=this.count;let u=0;pts.forEach(([x,r],i)=>{const[p,q]=[pts[Math.max(0,i-1)],pts[Math.min(N-1,i+1)]],dx=q[0]-p[0],dr=q[1]-p[1],l=Math.hypot(dx,dr)||1;if(i)u+=Math.hypot(x-pts[i-1][0],r-pts[i-1][1]);for(let s=0;s<=n;s++){const a=s/n*6.2832,c=Math.cos(a),k=Math.sin(a);this.v([x,y+c*r,z+k*r],[-dr/l,c*dx/l,k*dx/l],u,s/n*7.8,L)}});
    for(let i=0;i<N-1;i++)for(let s=0;s<n;s++){const a=b+i*(n+1)+s,c=a+n+1;this.i.push(a,a+1,c+1,a,c+1,c)}}
  // shallow round roof
  cone(x,y,z,r,h,n,L){const l=Math.hypot(r,h);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,m=(a+b)/2,k=this.count,N=[Math.cos(m)*h/l,r/l,-Math.sin(m)*h/l];for(const p of[[x+Math.cos(a)*r,y,z-Math.sin(a)*r],[x+Math.cos(b)*r,y,z-Math.sin(b)*r],[x,y+h,z]])this.v(p,N,p[0],-p[2],L);this.i.push(k,k+1,k+2)}}
  // heap of broken lumps
  heap(x,y,z,rx,rz,count,size,L,R,ground){for(let i=0;i<count;i++){const a=R()*6.28,q=Math.sqrt(R()),s=size*(.35+R()*R()*1.6),X=x+Math.cos(a)*q*rx,Z=z+Math.sin(a)*q*rz,Y=(ground?ground(X,Z):y)-s*.18+(1-q)*size*.5;this.put(X,Y,Z,R()*6.28,P=>P.lump(s*(.8+R()*.9),s*(.35+R()*.45),s*(.6+R()*.6),L,R),(R()-.5)*.9,(R()-.5)*.9)}}
}
export const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

// ---------- pictures: colour in one stack, bumps and roughness in another, plus soft noise
const picture=url=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Missing structure texture '+url));i.src=url});
const pixels=(img,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h);const d=g.getImageData(0,0,w,h).data;c.width=0;return d};
const ready=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
export async function textures(base,low){const C=low?512:1024,S=low?256:512,K=FILES.length,col=new Uint8Array(C*C*4*K),srf=new Uint8Array(S*S*4*K),mean=[];
  await Promise.all(FILES.map(async([n],k)=>{const[c,m]=await Promise.all([picture(base+'buildings/'+n+'_c.webp'),picture(base+'buildings/'+n+'_n.webp')]),d=pixels(c,C,C),s=pixels(m,S,S*3),a=[0,0,0];let q=0;
    for(let i=0;i<d.length;i+=404){for(let j=0;j<3;j++)a[j]+=lin(d[i+j]/255);q++}mean[k]=new THREE.Vector3(...a.map(v=>v/q));
    for(let y=0;y<C;y++)col.set(d.subarray(y*C*4,(y+1)*C*4),k*C*C*4+(C-1-y)*C*4); // turned over: pictures start at the top
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=(k*S*S+(S-1-y)*S+x)*4,j=(y*S+x)*4;srf[i]=s[j];srf[i+1]=s[j+S*S*4];srf[i+2]=s[j+S*S*8];srf[i+3]=255}}));
  const colour=new THREE.DataArrayTexture(col,C,C,K);colour.colorSpace=THREE.SRGBColorSpace;return{colour:ready(colour),surf:ready(new THREE.DataArrayTexture(srf,S,S,K)),grain:softNoise(),mean,mb:((C*C+S*S)*K+256*256)*4*4/3/1048576}}
export function softNoise(){const N=256,d=new Uint8Array(N*N*4),tile=(x,y,p,s)=>{const f=(a,b)=>noise(a*p,b*p,s),u=x/N,v=y/N;return f(u,v)*(1-u)*(1-v)+f(u-1,v)*u*(1-v)+f(u,v-1)*(1-u)*v+f(u-1,v-1)*u*v},st=v=>Math.max(0,Math.min(255,((v-.5)*1.9+.5)*255));
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;d[i]=st(tile(x,y,5,1)*.55+tile(x,y,11,2)*.3+tile(x,y,25,3)*.15);d[i+1]=st(tile(x,y,14,4)*.6+tile(x,y,37,5)*.4);d[i+2]=st(tile(x,y,60,6)*.5+tile(x,y,120,7)*.5);d[i+3]=255}
  return ready(new THREE.DataTexture(d,N,N))}

export function material(tex){
  const uniforms={tCol:{value:tex.colour},tSurf:{value:tex.surf},tGrain:{value:tex.grain},uSize:{value:FILES.map(f=>1/f[1])},uMean:{value:tex.mean}},K=FILES.length;
  const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9,metalness:0,shadowSide:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);
    s.vertexShader='attribute vec3 place;attribute vec4 tint;attribute vec4 info;varying vec3 vM;varying vec4 vTint;varying vec4 vQ;varying vec3 vAt;varying float vUp;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vM=place;vTint=tint;vQ=info;mat4 mW=modelMatrix;
      #ifdef USE_INSTANCING
      mW=mW*instanceMatrix;
      #endif
      vAt=(mW*vec4(position,1.)).xyz;vUp=(mW*vec4(normal,0.)).y;`);
    s.fragmentShader=`uniform highp sampler2DArray tCol,tSurf;uniform sampler2D tGrain;uniform float uSize[${K}];uniform vec3 uMean[${K}];varying vec3 vM;varying vec4 vTint;varying vec4 vQ;varying vec3 vAt;varying float vUp;vec2 gX,gY;
      vec3 sCol(int l,vec2 m){float s=uSize[l];return textureGrad(tCol,vec3(m*s,float(l)),gX*s,gY*s).rgb;}vec3 sSrf(int l,vec2 m){float s=uSize[l];return textureGrad(tSurf,vec3(m*s,float(l)),gX*s,gY*s).rgb;}
      vec3 sNormal(vec3 N,vec2 t,vec3 view){vec3 q0=dFdx(-view),q1=dFdy(-view),a=cross(q1,N),b=cross(N,q0),T=a*gX.x+b*gY.x,B=a*gX.y+b*gY.y;float d=max(dot(T,T),dot(B,B));if(d<=0.)return N;float k=inversesqrt(d);vec3 r=T*(t.x*k)+B*(t.y*k)+N*max(.2,sqrt(max(0.,1.-dot(t,t))));float l=dot(r,r);return l>1e-8?r*inversesqrt(l):N;}\n`+s.fragmentShader
      .replace('#include <map_fragment>',`gX=dFdx(vM.xy);gY=dFdy(vM.xy);int lay=int(clamp(vQ.x*255.+.5,0.,${K-1}.));float wear=clamp(vQ.y,0.,1.),bAO=clamp(vTint.a,0.,1.),mode=vQ.z,metal=0.;vec3 tone=clamp(vTint.rgb,0.,1.);
        vec4 n0=texture2D(tGrain,vAt.xz*.011),n1=texture2D(tGrain,vM.xy*.13+.37),fine=texture2D(tGrain,vM.xy*.83);float flatTop=smoothstep(.5,.9,vUp),wall=1.-smoothstep(.2,.6,abs(vUp));
        vec3 pic=sCol(lay,vM.xy)/uMean[lay],srf=sSrf(lay,vM.xy),col;
        if(lay==0){vec2 m2=vM.yx*.37+vec2(1.7,.6);vec2 kx=gX,ky=gY;gX=kx.yx*.37;gY=ky.yx*.37;vec3 p2=sCol(0,m2)/uMean[0];gX=kx;gY=ky;pic=mix(vec3(1.),mix(pic,p2,smoothstep(.3,.7,n1.g)),.55);} // the same stains must not show in rows
        if(lay==4)pic=mix(vec3(1.),min(pic,vec3(1.35)),.8);
        if(mode>.75){ // old road paint, or a stain: the road shows where it has gone
          vec3 road=pic*(lay==1?vec3(.095,.087,.076):vec3(.300,.266,.216));float gone=smoothstep(1.02-wear,1.22-wear,n1.r*.45+n1.g*.3+fine.g*.35);col=mix(road,tone*(.8+.2*pic),(1.-gone)*bAO);bAO=1.;}
        else if(mode>.25){ // painted metal: paint, then rust in patches and running down
          col=tone*mix(1.,dot(pic,vec3(.333)),lay==5?.8:.55);float run=texture2D(tGrain,vec2((vAt.x+vAt.z)*.21,vAt.y*.02)).g;float r=smoothstep(1.05-wear*.75,1.2-wear*.75,n1.r*.5+fine.g*.28+run*.34);vec3 old=sCol(3,vM.xy*1.3)*vec3(.95,.86,.8);col=mix(col,old,r*.92);metal=.25*(1.-r);col=mix(col,vec3(.33,.27,.2)*(.8+.4*fine.g),flatTop*smoothstep(.3,.75,n1.r*.6+n0.g*.4)*.5);}
        else{col=tone*pic;float dirt=smoothstep(1.-wear*.8,1.25-wear*.8,n1.r*.6+n0.r*.5);col=mix(col,sCol(2,vM.xy)*vec3(.92,.82,.68),dirt*(.35+.5*flatTop));
          float run=texture2D(tGrain,vec2((vAt.x*.9+vAt.z)*.17,vAt.y*.013)).r;if(lay<2)col*=1.-wall*.42*smoothstep(.48,.85,run);}
        col*=.86+.28*n0.g;col*=.90+.20*n1.b;col*=.88+.24*fine.b;
        float foot=(1.-smoothstep(.1,1.5,vM.z+(n1.r-.5)*1.1))*wall;if(mode<.75)col=mix(col,vec3(.36,.275,.185)*(.75+.5*fine.g),clamp(foot*.6+flatTop*.32*smoothstep(.35,.8,n0.r*.6+n1.g*.45),0.,.75));diffuseColor.rgb*=col;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(srf.b*.85+.15,.45,1.),.62,metal*2.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=metal;')
      .replace('#include <normal_fragment_maps>','normal=sNormal(normal,(srf.xy*2.-1.)*.95*faceDirection,vViewPosition);').replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=bAO;reflectedLight.indirectSpecular*=bAO*bAO;')};
  m.customProgramCacheKey=()=>'la-structure';return m}
// wire mesh: thin lines close up, an even haze far away
export function wireMaterial(){const m=new THREE.MeshStandardMaterial({color:'#6f685e',roughness:.7,metalness:.3,transparent:true,depthWrite:false,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 place;varying vec2 vM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=place.xy;');
    s.fragmentShader='varying vec2 vM;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 q=vec2(vM.x+vM.y,vM.x-vM.y)*7.;vec2 w=fwidth(q)+1e-4,d=abs(fract(q)-.5);vec2 a=1.-smoothstep(vec2(.045),vec2(.045)+w,.5-d);float far=clamp(max(w.x,w.y)*1.4-.3,0.,1.);diffuseColor.a=mix(clamp(max(a.x,a.y),0.,1.),.12,far);if(diffuseColor.a<.02)discard;`)};m.customProgramCacheKey=()=>'la-wire';return m}

export function geometry(P){const g=new THREE.BufferGeometry(),B=THREE.BufferAttribute;g.setAttribute('position',new B(new Float32Array(P.p),3));g.setAttribute('normal',new B(new Int8Array(P.n),4,true));g.setAttribute('place',new B(new Float32Array(P.uv),3));g.setAttribute('tint',new B(new Uint8ClampedArray(P.c),4,true));g.setAttribute('info',new B(new Uint8ClampedArray(P.q),4,true));
  g.setIndex(new B(P.count>65535?new Uint32Array(P.i):new Uint16Array(P.i),1));g.computeBoundingBox();g.computeBoundingSphere();return g}
