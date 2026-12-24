// Draws the greenery of the LA map: palms made in code (dressing-palms.js) and the free plants in assets/map/plants.
// The paint, the blend between versions and the far pictures are adapted from core/map/plants.js, which explains them; that file belongs to the old town and stays as it is.
// Here plants are also sorted into squares, and only the squares in view are drawn
import * as THREE from 'three';
import {SUN,U} from '../../world.js';
import {height,seeded} from './land.js';
import {drawLeaves,palmShapes} from './dressing-palms.js';
const TAU=Math.PI*2;
// ================= pictures and materials
const load=(u,w)=>new THREE.ImageBitmapLoader().setOptions({imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'}).loadAsync(u).then(async b=>w<b.width?createImageBitmap(b,{resizeWidth:w,resizeHeight:b.height*w/b.width,resizeQuality:'high'}):b);
let bytes=0;
function picture(b,srgb){const t=new THREE.Texture(b);t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;t.needsUpdate=true;bytes+=b.width*b.height*4*1.333;return t}
// leaf outlines, one number a pixel. Averaged small copies keep the covered share exactly, as long as the shader treats them as a share (see LEAF)
function outline(b){const w=b.width,h=b.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0);const d=g.getImageData(0,0,w,h).data,a=new Uint8Array(w*h);for(let i=0;i<a.length;i++)a[i]=d[i*4];
  const t=new THREE.DataTexture(a,w,h,THREE.RedFormat);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.anisotropy=8;t.needsUpdate=true;bytes+=a.length*1.333;return t}

const EYE={value:new THREE.Vector4(0,0,0,1)},OLD={value:new THREE.Vector4(0,0,0,1)},MIXED={value:1},kSun=`vec3(${SUN.x.toFixed(5)},${SUN.y.toFixed(5)},${SUN.z.toFixed(5)})`;
// each version of a plant shows between two distances (uSpan), a little different for every plant so a whole group never changes at once.
// uOld and uEye are where the camera was and is, with the zoom of the lens in w. vFade says whether this version shows for each; uMix moves from the one to the other
const FADE=`uniform vec4 uEye,uOld;uniform vec2 uSpan;varying vec2 vFade;
vec2 fadeAt(vec3 p,vec2 sp){vec2 d=vec2(distance(p,uOld.xyz)*uOld.w,distance(p,uEye.xyz)*uEye.w)*(.92+.16*fract(p.x*7.31+p.z*3.17));return step(vec2(sp.x),d)*(1.-step(vec2(sp.y),d));}`;
const DN=`float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));`,CUT='if((dn<uMix?vFade.y:vFade.x)<.5)discard;',CUTSH='if(vFade.y<.5)discard;';
// leaves: a crisp edge close up. Further off, where a pixel holds many leaves, the outline is the share they cover, and the edge smoothing (or a fine grain, when that is off) draws just that share
const LEAF=`float al=texture2D(uA,vMapUv).r;{vec2 tx=vMapUv*vec2(textureSize(uA,0)),dx=dFdx(tx),dy=dFdy(tx);float lod=.5*log2(max(max(dot(dx,dx),dot(dy,dy)),1e-8)),aw=max(fwidth(al),.04),hard=clamp((al-.42)/aw+.5,0.,1.),soft=clamp(al*1.3,0.,1.);
  al=mix(hard,soft,smoothstep(.2,1.6,lod));al=uMS>.5?clamp(al+(dn-.5)*.24*step(.03,al)*step(al,.97),0.,1.):step(dn*.9+.05,al);if(al<=.06)discard;}`;
const MS={value:1};
// leaves keep the picture itself opaque: only the edge smoothing reads their transparency
const solidOut=m=>{m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.ZeroFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneFactor;m.alphaToCoverage=true};
const MOVE=(sway)=>`vec3 ip=instanceMatrix[3].xyz;vFade=fadeAt(ip,uSpan);vA=aC;
  {float w=sin(uT*1.35+ip.x*.21+ip.z*.17)*.6+sin(uT*2.9+ip.x*.9)*.22,f=sin(uT*5.3+aC.b*37.+position.x*3.+position.z*2.);transformed.xz+=(vec2(.8,.35)*w+vec2(f,-f)*.16)*aC.g*${sway.toFixed(3)};}
  if(vFade.x+vFade.y<.5)transformed=vec3(0.);`;
const HEAD=`uniform float uT;attribute vec3 aC;varying vec3 vA;`;
// inA: on a blade thinner than a pixel, edge smoothing reads the shade from just outside the blade, where it can run to thousands. That made pale flashes in the grass
// invalid pixels: bloom spreads a single one over the whole picture. Two things make them on thin limbs. Edge smoothing can read the depth just past a sliver's edge as less than nothing,
// which the haze in world.js raises to a power, and two opposite normals can cancel out to nothing
const haze=f=>f.replace('#include <fog_fragment>',THREE.ShaderChunk.fog_fragment.replace('vFogDepth*fogDensity','max(vFogDepth,0.)*fogDensity'));
const SAFE='vec3 safeN(vec3 v){float l=dot(v,v);return l>1e-6?v*inversesqrt(l):vec3(0.,0.,1.);}\n',sound=n=>THREE.ShaderChunk[n].replace(/normalize\( (vNormal|tbn \* mapN|normalMatrix \* normal) \)/g,'safeN( $1 )');
// kind: 'leaf' cards with an outline, or 'solid' wood
function plantMat(kind,tex,span,sway,uT,low,glow=.4){const leaf=kind==='leaf',m=new THREE.MeshStandardMaterial({map:tex.map,normalMap:tex.normal||null,side:leaf?THREE.DoubleSide:THREE.FrontSide,roughness:leaf?.78:.93,envMapIntensity:leaf?.8:.75});if(tex.normal)m.normalScale.set(1.2,1.2);
  const uni={uT,uEye:EYE,uOld:OLD,uMix:MIXED,uMS:MS,uSpan:{value:span}};if(leaf)uni.uA={value:tex.alpha};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD+FADE).replace('#include <begin_vertex>','#include <begin_vertex>\n'+MOVE(sway));
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\n${SAFE}uniform float uMix;varying vec2 vFade;varying vec3 vA;vec3 inA(){return clamp(vA,0.,1.);}${leaf?'uniform sampler2D uA;uniform float uMS;':''}`).replace('#include <map_fragment>',`${DN}${CUT}${leaf?LEAF:''}
      #include <map_fragment>
      ${leaf?'diffuseColor.a=al;diffuseColor.rgb*=.86+.28*inA().b;':''}`)
    .replace('#include <aomap_fragment>',`{float ao=inA().r;reflectedLight.indirectDiffuse*=mix(.25,1.,ao);reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=mix(.45,1.,ao);
      ${leaf?`vec3 L=normalize((viewMatrix*vec4(${kSun},0.)).xyz);float t=pow(max(dot(-normalize(vViewPosition+vec3(0.,0.,1e-5)),L),0.),3.),sh=1.;
      #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
        ${low?'':'sh=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);'}
      #endif
      reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(3.6,2.5,1.4)*(t*1.3+.09)*${glow.toFixed(2)}*ao*sh;`:''}}`);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',sound('normal_fragment_begin')+(leaf?'\nnormal=safeN(vNormal);':'')).replace('#include <normal_fragment_maps>',sound('normal_fragment_maps'));s.fragmentShader=haze(s.fragmentShader)};
  if(leaf)solidOut(m);m.customProgramCacheKey=()=>`plant-${kind}-${sway}-${low}-${glow}`;
  const d=new THREE.MeshDepthMaterial();d.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD+FADE).replace('#include <begin_vertex>','#include <begin_vertex>\n'+MOVE(sway));
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec2 vFade;${leaf?'uniform sampler2D uA;':''}`).replace('#include <map_fragment>',CUTSH+(leaf?DN+'if(texture2D(uA,vMapUv).r*1.25<.22+.56*dn)discard;':'')).replace('#include <alphatest_fragment>','')};d.customProgramCacheKey=()=>`plantshadow-${kind}-${sway}`;
  return[m,d]}
// passes that redraw everything with one flat material (ambient shade) would see the cards as solid sheets, so plants sit those out
function hush(o){let n=0;o.onBeforeRender=(r,s)=>{if(s.overrideMaterial){n=o.count;o.count=0}else n=-1;const t=r.getRenderTarget();MS.value=(t?t.samples:r.getContextAttributes().antialias)?1:0};o.onAfterRender=()=>{if(n>=0)o.count=n;n=-1};return o}

// ================= far pictures of the trees and bushes, taken from 8 sides at 4 heights
const SIDES=8,TILT=[.09,.52,.93,1.34];
function photograph(renderer,list,low){const k=low?.25:.5,W=2048*k,H=1536*k,mk=()=>new THREE.WebGLRenderTarget(W,H,{samples:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter}),A=mk(),B=mk();bytes+=W*H*4*1.333*2;
  for(const t of[A,B])t.texture.anisotropy=4;const shot=(tx,which)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{m:{value:tx.map},a:{value:tx.alpha||null}},
    vertexShader:'attribute vec3 aC;varying vec2 u;varying vec3 n,c;void main(){u=uv;n=normal;c=aC;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D m,a;varying vec2 u;varying vec3 n,c;void main(){${tx.alpha?'if(texture2D(a,u).r<.45)discard;':''}${which?`vec3 q=length(n)>1e-4?normalize(n):vec3(0.,1.,0.);${tx.alpha?'':'if(!gl_FrontFacing)q=-q;'}gl_FragColor=vec4(q*.5+.5,c.r);`:`vec3 q=texture2D(m,u).rgb${tx.alpha?'*(.86+.28*c.b)':''};gl_FragColor=vec4(sqrt(clamp(q,0.,1.)),1.);`}}`});
  const old=renderer.getRenderTarget(),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha(),au=renderer.autoClear,xr=renderer.shadowMap.autoUpdate;renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;renderer.setClearColor(0,0);
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,.01,80),used=[],info=[];
  for(const T of[A,B]){renderer.setRenderTarget(T);renderer.clear()}
  list.forEach((e,i)=>{const b=e.box,cy=(b.min.y+b.max.y)/2,R=Math.max(...[b.min.x,b.max.x].flatMap(x=>[b.min.z,b.max.z].map(z=>Math.hypot(x*.86,z*.86,(b.max.y-b.min.y)/2))))*.97,big=i<4,S=(big?128:64)*k,X=big?(i%2)*1024*k:(i-4)%4*512*k,Y=big?(i>>1)*512*k:1024*k;info.push({x:X/W,y:Y/H,w:S/W,h:S/H,R,cy});
    cam.left=cam.bottom=-R;cam.right=cam.top=R;cam.updateProjectionMatrix();
    for(const T of[A,B]){const sc=new THREE.Scene();for(const p of e.parts){const m=shot(p.tex,T===B);used.push(m);const o=new THREE.Mesh(p.geo,m);o.frustumCulled=false;sc.add(o)}
      for(let t=0;t<4;t++)for(let s=0;s<SIDES;s++){const a=s/SIDES*TAU,el=TILT[t];cam.position.set(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)).multiplyScalar(40);cam.position.y+=cy;cam.lookAt(0,cy,0);T.viewport.set(X+s*S,Y+t*S,S,S);T.scissor.copy(T.viewport);T.scissorTest=true;renderer.setRenderTarget(T);renderer.render(sc,cam)}}});
  renderer.setRenderTarget(old);renderer.setClearColor(oc,oa);renderer.autoClear=au;renderer.shadowMap.autoUpdate=xr;used.forEach(m=>m.dispose());return{color:A.texture,normal:B.texture,info}}
function farMat(ph,spans,uT){const n=ph.info.length,uni={uMS:MS,uEye:EYE,uOld:OLD,uMix:MIXED,uSpan:{value:new THREE.Vector2()},uC:{value:ph.color},uN2:{value:ph.normal},uBox:{value:ph.info.map(i=>new THREE.Vector4(i.x,i.y,i.w,i.h))},uDim:{value:ph.info.map((i,k)=>new THREE.Vector4(i.R,i.cy,spans[k],0))}};
  const vert=sh=>`{int k=int(aK+.5);vec4 dm=uDim[k],bx=uBox[k];vec3 ip=instanceMatrix[3].xyz,X=instanceMatrix[0].xyz,Z=instanceMatrix[2].xyz;float sw=length(X),sy=length(instanceMatrix[1].xyz);
    vFade=fadeAt(ip,vec2(dm.z,1e7));vec3 c=ip+vec3(0.,dm.y*sy,0.);
    vec3 D=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-c);D.y=clamp(D.y,.03,.985);D=normalize(D);vec3 rt=normalize(cross(vec3(0.,1.,0.),D)),up=cross(D,rt);
    vec3 xn=X/sw,zn=Z/length(Z);vec2 q=vec2(dot(D,xn),dot(D,zn));float az=fract(atan(q.y,q.x)/6.2831853+1.)*8.,el=asin(clamp(D.y,-1.,1.)),e=el<.52?(el-.09)/.43:el<.93?1.+(el-.52)/.41:2.+(el-.93)/.41;e=clamp(e,0.,3.);
    float a0=floor(az),e0=min(floor(e),2.);vMix=vec2(smoothstep(.2,.8,az-a0),smoothstep(.2,.8,e-e0));a0=mod(a0,8.);float a1=mod(a0+1.,8.);vec2 uv0=uv*.97+.015;
    vF0=vec4(bx.xy+(vec2(a0,e0)+uv0)*bx.zw,bx.xy+(vec2(a1,e0)+uv0)*bx.zw);vF1=vec4(bx.xy+(vec2(a0,e0+1.)+uv0)*bx.zw,bx.xy+(vec2(a1,e0+1.)+uv0)*bx.zw);
    vXa=xn;vZa=zn;vec3 w=vFade.x+vFade.y<.5?ip:c+(rt*position.x*sw+up*position.y*sy)*dm.x;wPos=w;}`,
  H1=`${FADE}attribute float aK;uniform vec4 uDim[${n}],uBox[${n}];varying vec2 vMix;varying vec4 vF0,vF1;varying vec3 vXa,vZa;`,
  proj=`vec4 mvPosition=viewMatrix*vec4(wPos,1.);gl_Position=projectionMatrix*mvPosition;`,F1=`uniform sampler2D uC,uN2;uniform float uMS,uMix;varying vec2 vFade,vMix;varying vec4 vF0,vF1;varying vec3 vXa,vZa;
    vec4 pick(sampler2D t){return mix(mix(texture2D(t,vF0.xy),texture2D(t,vF0.zw),vMix.x),mix(texture2D(t,vF1.xy),texture2D(t,vF1.zw),vMix.x),vMix.y);}`;
  const m=new THREE.MeshStandardMaterial({roughness:.82,envMapIntensity:.8,side:THREE.DoubleSide});solidOut(m);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+H1).replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 wPos;'+vert()).replace('#include <project_vertex>',proj).replace('#include <worldpos_vertex>','vec4 worldPosition=vec4(wPos,1.);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+F1).replace('#include <map_fragment>',`${DN}${CUT}vec4 fc=pick(uC);float fa=clamp((fc.a-.38)*3.2+.5,0.,1.);fa=uMS>.5?clamp(fa+(dn-.5)*.16*step(.03,fa)*step(fa,.97),0.,1.):step(dn*.9+.05,fa);if(fa<=.06||fc.a<.03)discard;vec4 fn=pick(uN2);vec3 q0=fc.rgb/fc.a;diffuseColor.rgb*=q0*q0;diffuseColor.a=fa;float fao=clamp(fn.a/fc.a,0.,1.);`)
     .replace('#include <normal_fragment_begin>',`vec3 nl=fn.rgb/fc.a*2.-1.;vec3 nw=vXa*nl.x+vec3(0.,nl.y,0.)+vZa*nl.z;nw=length(nw)>1e-3?normalize(nw):vec3(0.,1.,0.);float faceDirection=1.;vec3 normal=normalize((viewMatrix*vec4(nw,0.)).xyz);vec3 nonPerturbedNormal=normal;`)
     .replace('#include <aomap_fragment>',`{reflectedLight.indirectDiffuse*=mix(.25,1.,fao);reflectedLight.indirectSpecular*=fao*fao;reflectedLight.directDiffuse*=mix(.22,.86,fao*fao);vec3 L=normalize((viewMatrix*vec4(${kSun},0.)).xyz);float t=pow(max(dot(-normalize(vViewPosition+vec3(0.,0.,1e-5)),L),0.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(3.6,2.5,1.4)*(t*1.3+.09)*.24*fao;}`);s.fragmentShader=haze(s.fragmentShader)};m.customProgramCacheKey=()=>'plantfar';
  const d=new THREE.MeshDepthMaterial();d.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 uv;'.replace('attribute vec2 uv;','')+H1).replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 wPos;'+vert()).replace('#include <project_vertex>',proj);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+F1).replace('#include <map_fragment>','if(vFade.y<.5||pick(uC).a<.4)discard;').replace('#include <alphatest_fragment>','')};d.customProgramCacheKey=()=>'plantfarshadow';return[m,d]}

// ================= putting it together
const SQUARE=125; // metres across one square
export async function plants(ctx,L,grassAt){
  const {low,renderer,uT=U.uT}=ctx,base=ctx.base+'plants/',group=new THREE.Group();group.name='plants';bytes=0;
  const J=u=>fetch(base+u).then(r=>{if(!r.ok)throw new Error('plants: '+u+' '+r.status);return r}),q=low?.5:1;
  const [pack,bin,leaf,leafA,grass,grassA,weed,weedA,wood]=await Promise.all([J('plants.json').then(r=>r.json()),J('plants.bin').then(r=>r.arrayBuffer()),...[['leaf',1024],['leaf_a',1024],['grass',1024],['grass_a',1024],['weed',512],['weed_a',512],['wood',512]].map(([n,w])=>load(base+n+'.webp',w*q))]);
  const drawn=drawLeaves(),small=(c,w)=>{if(!low)return c;const o=document.createElement('canvas');o.width=o.height=w;o.getContext('2d').drawImage(c,0,0,w,w);return o};
  const TX={leaf:{map:picture(leaf,1),alpha:outline(leafA)},grass:{map:picture(grass,1),alpha:outline(grassA)},weed:{map:picture(weed,1),alpha:outline(weedA)},wood:{map:picture(wood,1)},palm:{map:picture(small(drawn.color,512),1),alpha:outline(drawn.mask)}};
  const SW={leaf:.10,grass:.085,weed:.05,wood:.10,palm:.26},models={};
  for(const m of pack.models){if(m.parts.some(p=>p.mat==='debris'))continue;models[m.name]=m.parts.map(p=>{const g=new THREE.BufferGeometry(),q=new Uint16Array(bin,p.p,p.n*4),P=new Float32Array(p.n*3);for(let i=0;i<p.n;i++)for(let e=0;e<3;e++)P[i*3+e]=p.min[e]+q[i*4+e]/65535*p.size[e];
    const N8=new Int8Array(bin,p.nm,p.n*4);for(let i=0;i<N8.length;i+=4)if(!(N8[i]||N8[i+1]||N8[i+2]))N8[i+1]=127;
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N8,4,true));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(bin,p.uv,p.n*2),2,true));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(bin,p.c,p.n*4),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin,p.i,p.tris*3),1));g.computeBoundingBox();return{geo:g,mat:p.mat,tex:TX[p.mat],tris:p.tris}})}
  const palms=palmShapes();for(const n in palms)palms[n].forEach((g,i)=>models[`${n}_${i}`]=[{geo:g,mat:'palm',tex:TX.palm,tris:g.index.count/3}]);
  // squares, numbered from the north-west corner
  const NS=16,squareOf=(x,z)=>Math.max(0,Math.min(NS-1,Math.floor(x/SQUARE+NS/2)))+NS*Math.max(0,Math.min(NS-1,Math.floor(z/SQUARE+NS/2))),seen=new Uint8Array(NS*NS),mids=[];
  for(let j=0;j<NS;j++)for(let i=0;i<NS;i++){const x=(i-NS/2+.5)*SQUARE,z=(j-NS/2+.5)*SQUARE;mids.push(new THREE.Vector3(x,height(x,z)+8,z))}
  const d=new THREE.Object3D(),fill=l=>{const M=new Float32Array(l.length*16),C=new Float32Array(l.length*3),S=new Uint8Array(l.length);l.forEach((t,i)=>{d.position.set(t.x,t.y,t.z);d.rotation.set(t.rx,t.r,t.rz,'YXZ');d.scale.set(t.s,t.h,t.s);d.updateMatrix();d.matrix.toArray(M,i*16);C.set(t.c,i*3);S[i]=squareOf(t.x,t.z)});return{M,C,S,n:l.length}};
  const make=(geo,mats,n,cast)=>{const o=hush(new THREE.InstancedMesh(geo,mats[0],Math.max(1,n)));o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,n)*3),3);o.customDepthMaterial=mats[1];o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;o.matrixAutoUpdate=false;o.count=0;o.visible=false;group.add(o);return o};
  // distances where each version takes over. They stretch with the zoom of the lens
  const k=low?.56:1,near=[],span=(a,b)=>new THREE.Vector2(a,b);
  const steps={fanA:[52,150,310,1e7],fanB:[52,150,310,1e7],date:[50,150,1e7],burnt:[70,1e7],snap:[60,1e7],agave:[22,110],pear:[26,110],olive:[34,62],acacia:[34,62],pine:[32,70],cypress:[28,100],bare:[34,125],mastic:[20,62],greywillow:[18,55],broom:[16,50],weed0:[11,75],weed1:[11,75],weed2:[10,60],weed3:[11,75]};
  const pics=['olive','acacia','pine','cypress','bare','mastic','greywillow','broom'];
  for(const n in steps){if(!L[n]?.length)continue;const D=steps[n].map(x=>x<1e6?x*k:x),data=fill(L[n]);D.forEach((to,lod)=>{const from=lod?D[lod-1]:0;const meshes=models[`${n}_${lod}`].map(p=>{const kind=p.mat==='wood'?'solid':'leaf',o=make(p.geo,plantMat(kind,p.tex,span(from,to),SW[p.mat],uT,low,n==='cypress'?.22:p.mat==='palm'?.3:.24),data.n,!/^(weed|agave)/.test(n));o.name=`${n} ${lod}`;o.userData.tris=p.tris;return o});near.push({data,meshes,from,to})})}
  // far pictures
  const ph=photograph(renderer,pics.map(n=>{const b=new THREE.Box3();for(const p of models[n+'_0'])b.union(p.geo.boundingBox);return{parts:models[n+'_0'],box:b}}),low);
  {const all=[],ks=[];pics.forEach((n,i)=>(L[n]||[]).forEach(t=>{all.push(t);ks.push(i)}));const g=new THREE.PlaneGeometry(2,2),K=new THREE.InstancedBufferAttribute(new Float32Array(all.length),1);g.setAttribute('aK',K);const o=make(g,farMat(ph,pics.map(n=>steps[n][1]*k),uT),all.length,true);o.name='far trees';o.userData.tris=2;const data=fill(all);data.last=ks.map(i=>steps[pics[i]][1]*k*.9);near.push({data,meshes:[o],from:0,to:1e7,K,ks})}
  // grass is laid out square by square, the first time the camera comes near a square
  const CELL=12,cells=new Map(),G=low?[8,30]:[14,54],per=low?90:300,cap=[low?900:3600,low?4500:24000],gm=[];
  const gl=(name,lod,n)=>{const p=models[name][0],o=make(p.geo,plantMat('leaf',p.tex,span(lod?G[0]:0,G[lod]),SW.grass,uT,low,.34),n,false);o.name=name;o.userData.tris=p.tris;return o};
  for(const n of['grassA','grassB'])gm.push([gl(n+'_0',0,cap[0]),gl(n+'_1',1,cap[1])]);
  const none={M:new Float32Array(0),C:new Float32Array(0),n:0};
  const cellAt=(i,j)=>{const key=i+','+j;let c=cells.get(key);if(c)return c;const r=seeded('la-grass-'+key),A=[],B=[];if(Math.abs((i+.5)*CELL)<1000&&Math.abs((j+.5)*CELL)<1000)for(let q=0;q<per;q++){const x=(i+r())*CELL,z=(j+r())*CELL,keep=r(),kind=r(),[thick,green]=grassAt(x,z);if(keep>thick)continue;
      const y=height(x,z),g=.5+r()*.3,s=.55+r()*.75;(kind<.06+green*.7?B:A).push({x,y:y-.02,z,r:r()*TAU,s,h:s*(.6+r()*.6),rx:0,rz:0,c:[g*(.98-.22*green),g*(.94+.02*green),g*(.72-.14*green)]})}
    c=[A.length?fill(A):none,B.length?fill(B):none];cells.set(key,c);return c};

  let began=-1e9,first=true;const stats=group.userData.stats={triangles:0,drawCalls:0,textureMB:+(bytes/1048576).toFixed(1)},now=new THREE.Vector3(),BLEND=240,F=new THREE.Frustum(),PV=new THREE.Matrix4(),ball=new THREE.Sphere(),lee=new THREE.Vector3(-SUN.x,0,-SUN.z).normalize().multiplyScalar(70);
  const mark=(o,K)=>{for(const[a,n]of[[o.instanceMatrix,16],[o.instanceColor,3],...K?[[K,1]]:[]]){a.clearUpdateRanges();a.addUpdateRange(0,o.count*n);a.needsUpdate=true}};
  // which squares are in view, or throw their shadow into it: the sun is low and a palm's shadow is about 90 m long
  function look(cam){cam.updateMatrixWorld();F.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse.copy(cam.matrixWorld).invert()));let changed=false;for(let i=0;i<mids.length;i++){ball.center.copy(mids[i]);ball.radius=104;let on=F.intersectsSphere(ball);if(!on){ball.center.add(lee);on=F.intersectsSphere(ball)}if(+on!==seen[i]){seen[i]=+on;changed=true}}return changed}
  group.userData.update=cam=>{
    now.setFromMatrixPosition(cam.matrixWorld);if(cam.parent===null)now.copy(cam.position);const z=Math.tan((cam.fov||34)*Math.PI/360)/Math.tan(17*Math.PI/180),e=EYE.value,old=OLD.value,time=performance.now(),turned=look(cam);
    MIXED.value=Math.min(1,(time-began)/BLEND);const moved=Math.hypot(now.x-e.x,now.y-e.y,now.z-e.z),still=!first&&moved<.8&&Math.abs(z/e.w-1)<.02;let leap=false;
    if(MIXED.value>=1&&!still){old.copy(e);e.set(now.x,now.y,now.z,z);if(first||moved>30||Math.abs(Math.log(z/old.w))>.3){old.copy(e);began=-1e9;leap=true}else{began=time;MIXED.value=0}first=false} // a leap to another place needs no blend, and one blend ends before the next begins
    else if(!turned)return false;
    // the lists hold everything in view that shows from either position
    for(const g of near){const hi=(g.to*1.09)**2,lo=(g.from*.92)**2,{M,C,S,n,last}=g.data,m0=g.meshes[0],A=m0.instanceMatrix.array,B=m0.instanceColor.array,ze=e.w*e.w,zo=old.w*old.w;let c=0;
      for(let i=0;i<n;i++){if(!seen[S[i]])continue;const o=i*16,x=M[o+12],y=M[o+13],w=M[o+14],d=((x-e.x)**2+(y-e.y)**2+(w-e.z)**2)*ze,f=((x-old.x)**2+(y-old.y)**2+(w-old.z)**2)*zo,l=last?last[i]**2:lo;if((d>hi||d<l)&&(f>hi||f<l))continue;for(let q=0;q<16;q++)A[c*16+q]=M[o+q];B[c*3]=C[i*3];B[c*3+1]=C[i*3+1];B[c*3+2]=C[i*3+2];if(g.K)g.K.array[c]=g.ks[i];c++}
      g.meshes.forEach((o,i)=>{if(i){o.instanceMatrix.array.set(A.subarray(0,c*16));o.instanceColor.array.set(B.subarray(0,c*3))}o.count=c;o.visible=c>0;mark(o,g.K)})}
    const eyes=[e,old].map(p=>({x:p.x,z:p.z,w:p.w,up:Math.max(0,p.y-height(p.x,p.z)-6)})),flat=eyes.map(p=>Math.sqrt(Math.max(0,(G[1]*1.09/p.w)**2-p.up**2))),cnt=[[0,0],[0,0]];
    if(flat[0]+flat[1]>0){const I0=Math.floor(Math.min(...eyes.map((p,i)=>p.x-flat[i]))/CELL),I1=Math.floor(Math.max(...eyes.map((p,i)=>p.x+flat[i]))/CELL),J0=Math.floor(Math.min(...eyes.map((p,i)=>p.z-flat[i]))/CELL),J1=Math.floor(Math.max(...eyes.map((p,i)=>p.z+flat[i]))/CELL);
      for(let j=J0;j<=J1;j++)for(let i=I0;i<=I1;i++){const x0=i*CELL,z0=j*CELL;let lo=1e9,hi=0;for(const p of eyes){lo=Math.min(lo,p.w*Math.hypot(Math.max(x0-p.x,0,p.x-x0-CELL),Math.max(z0-p.z,0,p.z-z0-CELL),p.up));hi=Math.max(hi,p.w*Math.hypot(Math.max(Math.abs(x0-p.x),Math.abs(x0+CELL-p.x)),Math.max(Math.abs(z0-p.z),Math.abs(z0+CELL-p.z)),p.up+12))}
        if(lo>G[1]*1.09)continue;const c=cellAt(i,j);if(!c[0].n&&!c[1].n)continue;
        for(let a=0;a<2;a++)for(let l=0;l<2;l++){if(l?hi<G[0]*.91:lo>G[0]*1.09)continue;const o=gm[a][l],n=Math.min(c[a].n,o.instanceMatrix.count-cnt[a][l]);if(n<=0)continue;o.instanceMatrix.array.set(c[a].M.subarray(0,n*16),cnt[a][l]*16);o.instanceColor.array.set(c[a].C.subarray(0,n*3),cnt[a][l]*3);cnt[a][l]+=n}}}
    for(let a=0;a<2;a++)for(let l=0;l<2;l++){const o=gm[a][l];o.count=cnt[a][l];o.visible=o.count>0;mark(o)}
    stats.triangles=stats.drawCalls=0;for(const o of group.children)if(o.visible&&o.count){stats.triangles+=o.count*o.userData.tris;stats.drawCalls++}
    return leap||turned};
  group.userData.counts=Object.fromEntries(Object.entries(L).map(([n,l])=>[n,l.length]));return group}
