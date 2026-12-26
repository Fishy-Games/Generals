// The town: a building on every plot in land.js, normal, damaged or ruined. One shared material reads every wall texture from one stack.
// Each building is a part of its own, 'building:<plot id>', with a close version and a light one. userData.update(camera) swaps them and says if anything changed.
import * as THREE from 'three';
import {PLOTS} from './land.js';
import {make} from './buildings-types.js';
import {noise} from './buildings-geo.js';
import {farWalls,whenNear,FULL} from './far-walls.js';
// file, metres one tile covers. The first six are 2048 pixels
const WALLS=[['stained',3],['damaged',1.85],['concrete',3],['plaster',2],['brick',3],['block',2],['tiles',1.5],['section',2.12],['debris',2],['rooftiles',2.5],['corrugated',1.8],['rust',2],['shutter',1.9],['planks',2],['paintwood',1.6],['roof',5],['stone',2]],BIG=6;
const NEAR=44,FAR=50; // metres from a building's walls: closer than NEAR shows the detailed one, past FAR the light one
const picture=url=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Missing building texture '+url));i.src=url});
const pixels=(img,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h);const d=g.getImageData(0,0,w,h).data;c.width=0;return d};
function stack(size,count,colour){const t=new THREE.DataArrayTexture(new Uint8Array(size*size*4*count),size,size,count);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(colour)t.colorSpace=THREE.SRGBColorSpace;return t}
async function farOff(base){const{col,srf,size,stack}=await farWalls(base,WALLS.map(w=>w[0]));return{big:stack(col.slice(0,size*BIG),BIG,1),small:stack(col.slice(size*BIG),WALLS.length-BIG,1),surf:stack(srf,WALLS.length),grain:grains(),mb:0}}
async function textures(base,low){const S=low?512:1024,B=low?1024:2048,big=stack(B,BIG,1),small=stack(S,WALLS.length-BIG,1),surf=stack(S,WALLS.length);
  // rows are turned over because pictures start at the top and textures at the bottom
  await Promise.all(WALLS.map(async([n],k)=>{const[c,m]=await Promise.all([picture(base+'buildings/'+n+'_c.webp'),picture(base+'buildings/'+n+'_n.webp')]),z=k<BIG?B:S,t=k<BIG?big:small,at=(k<BIG?k:k-BIG)*z*z*4,d=pixels(c,z,z);for(let y=0;y<z;y++)t.image.data.set(d.subarray(y*z*4,(y+1)*z*4),at+(z-1-y)*z*4);
    const s=pixels(m,S,S*3),o=surf.image.data,a=k*S*S*4;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=a+((S-1-y)*S+x)*4,j=(y*S+x)*4;o[i]=s[j];o[i+1]=s[j+S*S*4];o[i+2]=s[j+S*S*8];o[i+3]=255}}));
  const grain=grains();for(const t of[big,small,surf])t.needsUpdate=true;
  return{big,small,surf,grain,mb:(B*B*BIG+S*S*(WALLS.length-BIG)+S*S*WALLS.length+256*256)*4*4/3/1048576}}
function grains(){const N=256,d=new Uint8Array(N*N*4),tile=(x,y,p,s)=>{const f=(a,b)=>noise(a*p,b*p,s),u=x/N,v=y/N;return f(u,v)*(1-u)*(1-v)+f(u-1+8,v)*0+f(u-1,v)*u*(1-v)+f(u,v-1)*(1-u)*v+f(u-1,v-1)*u*v}; // repeats without a seam
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,st=v=>Math.max(0,Math.min(255,((v-.5)*1.9+.5)*255));d[i]=st(tile(x,y,5,1)*.55+tile(x,y,11,2)*.3+tile(x,y,25,3)*.15);d[i+1]=st(tile(x,y,14,4)*.6+tile(x,y,37,5)*.4);d[i+2]=st(tile(x,y,60,6)*.5+tile(x,y,120,7)*.5);d[i+3]=255}
  const grain=new THREE.DataTexture(d,N,N);grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.magFilter=THREE.LinearFilter;grain.minFilter=THREE.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.anisotropy=8;
  grain.needsUpdate=true;return grain}

const HEAD=`uniform highp sampler2DArray tBig,tSmall,tSurf;uniform sampler2D tGrain;uniform float uSize[${WALLS.length}];
varying vec2 vM;varying vec3 vL;varying float vAO;varying vec4 vQ;
vec2 gX,gY;
vec4 bTex(float l,vec2 m){float s=1./uSize[int(l+.5)];vec2 u=m*s;return l<${BIG-.5}?textureGrad(tBig,vec3(u,l),gX*s,gY*s):textureGrad(tSmall,vec3(u,l-${BIG}.),gX*s,gY*s);}
vec4 bSurf(float l,vec2 m){float s=1./uSize[int(l+.5)];return textureGrad(tSurf,vec3(m*s,l),gX*s,gY*s);}
vec3 bNormal(vec3 N,vec2 t,vec3 view){vec3 q0=dFdx(-view),q1=dFdy(-view),a=cross(q1,N),b=cross(N,q0),T=a*gX.x+b*gY.x,B=a*gX.y+b*gY.y;float d=max(dot(T,T),dot(B,B));if(d<=0.)return N;float k=inversesqrt(d);vec3 r=T*(t.x*k)+B*(t.y*k)+N*max(.2,sqrt(max(0.,1.-dot(t,t))));float l=dot(r,r);return l>1e-8?r*inversesqrt(l):N;}
`;
function materials(tex){
  const uniforms={tBig:{value:tex.big},tSmall:{value:tex.small},tSurf:{value:tex.surf},tGrain:{value:tex.grain},uSize:{value:WALLS.map(w=>w[1])}};
  const base=(m,key,body,normal,rough)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);
    s.vertexShader='attribute vec4 tint;attribute vec4 info;varying vec2 vM;varying vec3 vL;varying float vAO;varying vec4 vQ;varying vec3 vTint;varying float vUp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=uv;vL=position;vAO=tint.a;vTint=tint.rgb;vQ=info;vUp=normal.y;');
    s.fragmentShader=HEAD+'varying vec3 vTint;varying float vUp;\n'+s.fragmentShader.replace('#include <map_fragment>',body).replace('#include <roughnessmap_fragment>',rough).replace('#include <normal_fragment_maps>',normal).replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=bAO;reflectedLight.indirectSpecular*=bAO*bAO;')};m.customProgramCacheKey=()=>'building-'+key;return m};
  const solid=base(new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9,metalness:0,shadowSide:THREE.DoubleSide}),'solid',`
    gX=dFdx(vM);gY=dFdy(vM);float bAO=vAO,lay=floor(vQ.x*255.+.5),wear=vQ.y,shine=vQ.z;
    vec4 n0=texture2D(tGrain,vM*.071),n1=texture2D(tGrain,vM*.31+.37),fine=texture2D(tGrain,vM*1.55);vec3 col,srf;
    if(lay<.5){ // rendered wall: calm paint, then stains, then render coming away
      float a=n0.r*.65+n1.g*.35,b=n0.g*.6+n1.r*.4,st=smoothstep(.78-wear*.5,1.02-wear*.5,a+.06)*.85,br=smoothstep(1.02-wear*.62,1.1-wear*.62,b+.02)*step(.5,wear);
      col=bTex(3.,vM).rgb*vec3(1.24,1.27,1.27);srf=bSurf(3.,vM).rgb;if(st>.01){vec3 old=bTex(0.,vM).rgb;old=mix(old,vec3(dot(old,vec3(.35,.5,.15))),.62)*1.13;col=mix(col,old,st);srf=mix(srf,bSurf(0.,vM).rgb,st);}
      col*=vTint;if(br>.01){vec3 d=bTex(1.,vM).rgb;col=mix(col,d*mix(vec3(1.08,1.,.92),vTint*1.25,.45),br);srf=mix(srf,bSurf(1.,vM).rgb,br);}}
    else{col=bTex(lay,vM).rgb*vTint;srf=bSurf(lay,vM).rgb;if(lay>14.5&&lay<15.5)col=mix(col,vec3(dot(col,vec3(.33))),.7);
      if(wear>.01){float cov=smoothstep(.86-wear*.6,1.-wear*.6,n0.r*.55+n1.r*.45+(fine.g-.5)*.16);if(cov>.01){col=mix(col,bTex(8.,vM).rgb*vec3(.86,.80,.71),cov*.92);srf=mix(srf,bSurf(8.,vM).rgb,cov);}}}
    col*=.88+.24*n0.r;col*=.90+.20*n1.g;col*=.86+.28*fine.b;
    float foot=smoothstep(.95,.0,vL.y+(n1.r-.5)*.9)*vQ.w,flatTop=smoothstep(.55,.95,vUp)*smoothstep(.35,.75,n1.r+n0.g*.35)*vQ.w;
    col=mix(col,mix(vec3(.40,.295,.195),vec3(.37,.315,.25),flatTop)*(.75+.5*fine.g),clamp(foot*.62+flatTop*.5,0.,.8));diffuseColor.rgb*=col;`,
    `normal=bNormal(normal,((srf.xy*2.-1.)*(lay>4.5&&lay<5.5||lay>7.5&&lay<8.5?.6:1.05)+vec2(fine.b-texture2D(tGrain,vM*1.55+vec2(.006,0.)).b,fine.b-texture2D(tGrain,vM*1.55+vec2(0.,.006)).b)*.42)*faceDirection,vViewPosition);`,
    `float roughnessFactor=mix(clamp(srf.b*.9+.12+foot*.2,.35,1.),.12+.25*n1.r,shine);`);
  const marks=base(new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9,metalness:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,side:THREE.DoubleSide}),'marks',`
    gX=dFdx(vM);gY=dFdy(vM);float bAO=1.,k=floor(vQ.z+.5),force=vAO,al=0.,ruf=.95;vec2 q=vQ.xy,tilt=vec2(0.),sd=vec2(vQ.w*.37,vQ.w*.73);vec3 col=vec3(.02);
    vec4 n=texture2D(tGrain,vM*.33+sd),m=texture2D(tGrain,vM*vec2(1.35,.09)+sd),e=texture2D(tGrain,vM*1.7+sd);
    if(k<.5||k>5.5){float fr=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));fr=fr*fr*fr;float dirt=smoothstep(.45,.95,n.r+.25*max(0.,-q.y));col=mix(vec3(.016,.021,.021),vec3(.115,.09,.062),dirt*.7);al=mix(.42,.86,force)*(k>5.?.55:1.);al=clamp(al+fr*.5+dirt*.25,0.,.96);ruf=mix(.05,.7,dirt);}
    else if(k<1.5){float h=(q.y+1.)*.5,w=mix(.55,.95,h);float side=1.-smoothstep(w*.08,w,abs(q.x)+(n.r-.5)*.6+(m.r-.5)*.35);al=side*pow(max(0.,1.-h),.75)*smoothstep(0.,.06,h+.04)*(1.05+.7*(m.r-.4));al*=force;col=vec3(.013,.012,.011);}
    else if(k<2.5){float h=(1.-q.y)*.5,reach=.25+.85*m.r;al=smoothstep(.42,.8,m.r*.62+m.g*.5)*(1.-smoothstep(reach*.45,reach,h))*.62*force;al+=(1.-smoothstep(0.,.2+.2*n.r,h))*.3*force;al*=1.-smoothstep(.8,1.,abs(q.x))*.0;col=vec3(.062,.048,.034);}
    else if(k<3.5){float h=(q.y+1.)*.5;al=(1.-smoothstep(.15,.95,h+(n.r-.5)*1.1))*.5*force;col=mix(vec3(.13,.09,.055),vec3(.055,.045,.034),n.g);}
    else if(k<4.5){float a=atan(q.y,q.x+1e-4),r0=length(q),lob=.09*sin(a*2.+vQ.w)+.06*sin(a*5.+vQ.w*2.)+.05*sin(a*9.+vQ.w*5.),r=r0*(1.+.6*(e.r-.5))+lob*min(1.,r0*2.);al=1.-smoothstep(.72,.80,r);float hole=1.-smoothstep(.12,.36,r0+lob*.35+(e.g-.5)*.16);col=mix(mix(vec3(.38,.31,.235),vec3(.25,.2,.15),e.g),vec3(.035,.027,.02),hole);col*=1.-.35*smoothstep(.5,.74,r);tilt=-q*(smoothstep(.1,.4,r)*(1.-smoothstep(.6,.8,r)))*.9;}
    else{vec2 c=q+(n.rg-.5)*.38+(texture2D(tGrain,vM*.9+sd).rg-.5)*.07;float f=vQ.w-floor(vQ.w),line=abs(c.x*cos(f*6.28)+c.y*sin(f*6.28)+.035*(e.r-.5)),w=.016*(1.-length(q))+.001;float line2=abs(c.x*cos(f*6.28+1.2)+c.y*sin(f*6.28+1.2)-.1+.035*(e.g-.5))+step(c.x*.8,0.)*9.;al=(1.-smoothstep(w*.5,w*1.6,min(line,line2)))*.85*force*step(length(q),1.);col=vec3(.045,.036,.028);}
    diffuseColor=vec4(col*vTint,clamp(al,0.,1.));if(diffuseColor.a<.012)discard;`,
    `normal=bNormal(normal,tilt,vViewPosition);`,`float roughnessFactor=ruf;`);
  return{solid,marks,uniforms}}

function geometry(P,isMark){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P.p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(P.n),4,true));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.uv),2));g.setAttribute('tint',new THREE.BufferAttribute(new Uint8ClampedArray(P.c),4,true));
  g.setAttribute('info',isMark?new THREE.BufferAttribute(new Float32Array(P.q),4):new THREE.BufferAttribute(new Uint8ClampedArray(P.q),4,true));g.setIndex(P.count>65535?new THREE.BufferAttribute(new Uint32Array(P.i),1):new THREE.BufferAttribute(new Uint16Array(P.i),1));g.computeBoundingSphere();g.computeBoundingBox();return g}

// where a soldier can stand inside to fire out of a window or a door: in the building's own space, [x, y, z, the way he looks x, z]
const stands=k=>{const at=l=>k.faces.flatMap(f=>(f.holes||[]).filter(h=>l.includes(h.k)&&h.y1-h.floor>1.8).map(h=>[...k.place(f,(h.s0+h.s1)/2,h.floor,-.4),f.N[0],f.N[2]])).filter(p=>!k.bites.length||k.solid([p[0],p[1]+.2,p[2]])>.2),w=at('wWbo');return w.length<5?[...w,...at('dDrgB')]:w}; // a closed door only where there are too few windows

export async function add(ctx){
  const{low=false,base='assets/map/',plots=PLOTS,later=false}=ctx,tex=await(later?farOff(base):textures(base,low)),{solid,marks,uniforms}=materials(tex),group=new THREE.Group(),all=[];group.name='buildings';
  const stats={triangles:0,trianglesFar:0,drawCalls:0,textureMB:Math.round(tex.mb),each:{}};
  const shapes=new Map(); // plots with the same id, kind and size are the same building: build it once
  for(const p of plots){const b=new THREE.Group();b.name='building:'+(p.name||p.id);b.position.set(p.x,p.y,p.z);b.rotation.y=p.turn+(p.face<0?Math.PI:0);
    const version=(fine)=>{const key=[p.id,p.kind,p.state,p.long,p.wide,fine].join();let K=shapes.get(key);if(!K){const k=make(p,fine);shapes.set(key,K={a:geometry(k.pile),m:geometry(k.marks,1),pile:{triangles:k.pile.triangles},marks:{triangles:k.marks.triangles},posts:stands(k)})}b.userData.posts=K.posts;const v=new THREE.Group(),a=new THREE.Mesh(K.a,solid),m=new THREE.Mesh(K.m,marks);a.castShadow=a.receiveShadow=true;m.receiveShadow=true;m.renderOrder=2;v.add(a,m);v.userData.triangles=K.pile.triangles+K.marks.triangles;b.add(v);return v};
    const light=version(false),close=low?null:version(true);light.name='light';if(close){close.name='close';close.visible=false}
    b.updateMatrixWorld(true);const box=new THREE.Box3().copy((close||light).children[0].geometry.boundingBox).applyMatrix4(b.matrixWorld);b.userData={...b.userData,kind:p.kind,state:p.state,box};
    stats.trianglesFar+=light.userData.triangles;stats.triangles+=(close||light).userData.triangles;stats.each[p.id]=[(close||light).userData.triangles,light.userData.triangles];stats.drawCalls+=2;group.add(b);all.push({box,light,close});await new Promise(r=>setTimeout(r))}
  const eye=new THREE.Vector3();
  // later: the full pictures are asked for when the camera comes near a building
  const full=later?whenNear('walls',async()=>{const t=await textures(base,low);t.grain.dispose();for(const[u,k]of[['tBig','big'],['tSmall','small'],['tSurf','surf']]){uniforms[u].value.dispose();uniforms[u].value=t[k]}stats.textureMB=Math.round(t.mb)}):()=>{};
  group.userData.stats=stats;group.userData.update=camera=>{eye.setFromMatrixPosition(camera.matrixWorld);let changed=false;full(()=>all.some(b=>b.box.distanceToPoint(eye)<FULL));for(const b of all){if(!b.close)continue;const d=b.box.distanceToPoint(eye),near=b.close.visible?d<FAR:d<NEAR;if(near!==b.close.visible){b.close.visible=near;b.light.visible=!near;changed=true}}return changed};
  return group}
