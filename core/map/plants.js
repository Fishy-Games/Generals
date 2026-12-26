// All the greenery on the map: trees, bushes, weeds, grass, and fallen wood.
// Shapes and pictures are in assets/map/plants, made from CC0 plants (see sources.json there).
// Near plants are full models, further ones simpler models, and the furthest are pictures taken of the model when the map loads.
// A plant changes version in a quarter-second blend that always runs to its end, so nothing pops and nothing rests half faded. Call group.userData.update(camera) before each frame.
import * as THREE from 'three';
import {leaning} from './lean.js';
import {SUN,SEA,U} from '../world.js';
import {height,cover,town,spot,PLOTS,CRATERS,LANDMARKS,SIZE} from './land.js';

const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},HALF=SIZE/2-3,TAU=Math.PI*2;
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+977|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,w=y-j;u=u*u*(3-2*u);w=w*w*(3-2*w);const A=h2(i,j),B=h2(i+1,j),C=h2(i,j+1),D=h2(i+1,j+1);return A+(B-A)*u+(C-A)*w+(A-B-C+D)*u*w};
const patch=(x,z,f,o)=>vn(x*f+o,z*f-o)*.62+vn(x*f*2.7+o,z*f*2.7+o)*.38;

// ================= where things grow
// distance outside the nearest plot, 0 inside
const plotGap=(a,b)=>{let m=99;for(const p of PLOTS)m=Math.min(m,Math.hypot(Math.max(Math.abs(a-p.along)-p.long/2,0),Math.max(Math.abs(b-p.across)-p.wide/2,0)));return m};
const landGap=(x,z)=>{let m=99;for(const p of LANDMARKS)m=Math.min(m,Math.hypot(x-p.x,z-p.z)-p.r);return m};
const holeGap=(x,z)=>{let m=99;for(const c of CRATERS)m=Math.min(m,Math.hypot(x-c.x,z-c.z)/c.r);return m};
// is there room for something with this radius? reach: how far it leans over
function room(x,z,r,wall=1){if(Math.abs(x)>HALF||Math.abs(z)>HALF)return false;const[a,b]=town(x,z);if(Math.abs(b)<4.3+r||plotGap(a,b)<r*wall+.3||landGap(x,z)<r+1||holeGap(x,z)<1.15)return false;
  const y=height(x,z);return y>SEA+9&&Math.abs(height(x+1.6,z)-y)<1.1&&Math.abs(height(x,z+1.6)-y)<1.1}
function layout(low){
  const L={olive:[],acacia:[],pine:[],cypress:[],bare:[],snag:[],mastic:[],greywillow:[],broom:[],weed0:[],weed1:[],weed2:[],weed3:[],log1:[],log2:[],stickA:[],stickB:[],stump:[]},trees=[],r=seeded(4401);
  const tone=(k,v,warm=0)=>{const g=1+(r()-.5)*v;return[k[0]*g*(1+warm*r()),k[1]*g,k[2]*g*(1-warm*r())]};
  const put=(n,x,z,s,c,o={})=>{L[n].push({x,y:height(x,z)-(o.sink||0),z,r:o.r??r()*TAU,s,h:s*(o.h??.9+r()*.22),rx:o.rx||0,rz:o.rz||0,c})};
  const crown={olive:2.5,acacia:3.4,pine:3.3,cypress:1.1,bare:1.6,snag:1.2};
  const tree=(n,x,z,s=.82+r()*.42,near=.72)=>{const R=crown[n]*s;if(!room(x,z,Math.min(R,2.3),1))return false;for(const t of trees)if(Math.hypot(t.x-x,t.z-z)<(R+t.R)*near)return false;trees.push({x,z,R,n});
    put(n,x,z,s,n==='bare'||n==='snag'?tone(holeGap(x,z)<4?[.30,.27,.25]:[.72,.66,.60],.3):n==='olive'?tone([1,1,1],.34,.14):tone([1,1,1],.36,.20),{sink:.06,rx:(r()-.5)*.09,rz:(r()-.5)*.09});return true};
  const at=(a,b)=>spot(a,b);
  // gardens: one or two trees behind the houses, a row of cypress by the farm
  for(const p of PLOTS){if(p.kind==='warehouse'||p.kind==='garage')continue;const back=-p.face,n=p.state==='ruined'?1:2;for(let i=0,k=0;i<9&&k<n;i++){const[x,z]=at(p.along+(r()-.5)*p.long*1.1,p.across+back*(p.wide/2+2.7+r()*3.2));if(tree(p.state==='ruined'&&r()<.75?'bare':['olive','cypress','olive','acacia','cypress'][r()*5|0],x,z,.62+r()*.34,.62))k++}}
  for(let i=0;i<9;i++){const[x,z]=at(-93+i*4.1,29+Math.sin(i)*.4);tree('cypress',x,z,.78+r()*.3,.5)}
  for(const[a,b]of[[33,24],[36,22.5],[125,-26],[128,-25],[44,-26]]){const[x,z]=at(a,b);tree('cypress',x,z,.75+r()*.35,.5)}
  // old olive terraces: loose rows
  for(const[a0,b0,n,m,turn]of[[-38,38,6,4,.12],[70,66,6,3,-.1],[14,-36,4,3,.3]])for(let i=0;i<n;i++)for(let j=0;j<m;j++){if(r()<.17)continue;const u=(i-n/2)*7+(r()-.5)*2,v=(j-m/2)*7.2+(r()-.5)*2,[x,z]=at(a0+u*Math.cos(turn)-v*Math.sin(turn),b0+u*Math.sin(turn)+v*Math.cos(turn));tree('olive',x,z,.8+r()*.4)}
  // groups on the open land
  let g=0;for(let i=0;i<240&&g<(low?13:23);i++){const x=(r()*2-1)*HALF,z=(r()*2-1)*HALF,[,b]=town(x,z);if(Math.abs(b)<17||!room(x,z,3)||trees.some(t=>Math.hypot(t.x-x,t.z-z)<17))continue;g++;const kind=['pine','acacia','olive','pine','acacia'][r()*5|0],n=2+(r()*6|0);
    for(let k=0,q=0;q<n&&k<34;k++){const a=r()*TAU,d=k?2+r()**.7*(5+n*1.4):0;if(tree(r()<.8?kind:r()<.6?'olive':'bare',x+Math.cos(a)*d,z+Math.sin(a)*d,.72+r()*.52))q++}}
  for(let i=0,k=0;i<200&&k<(low?10:24);i++)if(tree(['acacia','olive','pine','bare'][r()*3.4|0],(r()*2-1)*HALF,(r()*2-1)*HALF))k++;
  // round the craters: dead and broken trees
  for(const c of CRATERS)for(let i=0,k=0;i<8&&k<1+(r()<.4);i++){const a=r()*TAU,d=c.r*(1.7+r()*1.6);if(tree(r()<.62?'snag':'bare',c.x+Math.cos(a)*d,c.z+Math.sin(a)*d,.75+r()*.35,.5))k++}
  // fallen wood: under dead trees, in the groups, by the wrecked houses
  const wood=(n,x,z,s)=>{if(room(x,z,.7)){const dx=height(x+.8,z)-height(x-.8,z);put(n,x,z,s,tone(holeGap(x,z)<3?[.5,.46,.43]:[1.12,1.05,.98],.4),{h:1,sink:.03});return 1}};
  for(const t of trees){const dead=t.n==='bare'||t.n==='snag';for(let i=0;i<3;i++)if(r()<(dead?.8:.22)){const a=r()*TAU,d=.8+r()*2.4;wood(r()<.5?'stickA':'stickB',t.x+Math.cos(a)*d,t.z+Math.sin(a)*d,.7+r()*.9)}
    if(r()<(dead?.34:.07)){const a=r()*TAU;wood(r()<.5?'log1':'log2',t.x+Math.cos(a)*3.2,t.z+Math.sin(a)*3.2,.7+r()*.5)}if(r()<(dead?.3:.09)){const a=r()*TAU;wood('stump',t.x+Math.cos(a)*4,t.z+Math.sin(a)*4,.7+r()*.6)}}
  // bushes: natural drifts, under the trees, along the backs of plots
  const bush=(x,z,k=r())=>{const n=k<.42?'mastic':k<.68?'greywillow':'broom',s=n==='mastic'?.5+r()*.55:n==='broom'?.55+r()*.65:.55+r()*.6;if(!room(x,z,.75*s))return;put(n,x,z,s,tone([1,1,1],.40,.28),{sink:.05,h:.75+r()*.4,rx:(r()-.5)*.14,rz:(r()-.5)*.14})};
  const nb=low?230:560,open=()=>L.mastic.length+L.greywillow.length+L.broom.length;for(let i=0;i<9000&&open()<nb*.8;i++){const x=(r()*2-1)*HALF,z=(r()*2-1)*HALF,p=patch(x,z,.035,31),c=cover(x,z);if(r()>ss(.50,.72,p)*(1-.8*c.town)+.02)continue;const k=patch(x,z,.02,77);bush(x,z,k*1.5-.25+(r()-.5)*.4);if(r()<.5)bush(x+(r()-.5)*3.4,z+(r()-.5)*3.4)}
  for(const t of trees)if(r()<.36&&t.n!=='cypress'){const a=r()*TAU;bush(t.x+Math.cos(a)*(1+r()*2.2),t.z+Math.sin(a)*(1+r()*2.2))}
  // weeds: walls, rubble, verges, crater rims, and here and there in the open
  const weed=(x,z,k=r(),b=1)=>{const n=k<.3?'weed0':k<.5?'weed1':k<.72?'weed2':'weed3';if(Math.abs(x)>HALF||Math.abs(z)>HALF)return;put(n,x,z,(.6+r()*.75)*b,tone(n==='weed0'?[1,.95,.75]:n==='weed1'?[1.15,1.05,.85]:[1.15,1.08,.95],.42,.3),{sink:.015,h:.75+r()*.5})};
  const q=low?.4:1,free=(x,z)=>{for(const p of LANDMARKS)if(Math.hypot(x-p.x,z-p.z)<Math.max(p.r*.8,1))return false;const[a,b]=town(x,z);return Math.abs(b)>3.3&&plotGap(a,b)>.02&&holeGap(x,z)>.8&&height(x,z)>SEA+8};
  for(const p of PLOTS){const N=(p.long+p.wide)*2*q*(p.state==='normal'?.9:1.7);for(let i=0;i<N;i++){const u=r()*2-1,v=r()*2-1,o=.06+r()**2*1.1,side=r()<p.long/(p.long+p.wide);if(side&&Math.sign(v)===p.face&&Math.abs(u)<.3)continue; // leave the front door clear
      const a=p.along+(side?u*p.long/2:Math.sign(u)*(p.long/2+o)),b=p.across+(side?Math.sign(v)*(p.wide/2+o):v*p.wide/2);if(vn(a*.5+9,b*.5)<.42)continue;const[x,z]=at(a,b);if(free(x,z))weed(x,z)}}
  for(let i=0,k=0;i<30000&&k<1500*q;i++){const x=(r()*2-1)*HALF,z=(r()*2-1)*HALF,c=cover(x,z),[,b]=town(x,z),verge=1-ss(4,8,Math.abs(b));const w=Math.max(c.rubble*.75,verge*.5,ss(.55,.75,patch(x,z,.06,12))*.42*(1-c.town),c.town*.16);if(r()>w||!free(x,z))continue;k++;const kk=r();weed(x,z,kk);if(r()<.45){const X=x+(r()-.5)*.9,Z=z+(r()-.5)*.9;if(free(X,Z))weed(X,Z,kk,.8)}}
  return L}
// how thick the grass is at a place, 0 to 1
function grassAt(x,z){const c=cover(x,z);if(c.inside)return 0;const[,b]=town(x,z),p=patch(x,z,.075,5);let d=ss(.34,.62,p)*.92+.05;d*=(1-c.track)*(1-ss(0,1,c.burnt)*.97)*(1-c.town*.80)*(1-c.rubble*.7);if(holeGap(x,z)<.6)return 0;if(Math.abs(b)<3.4)return Math.abs(b)<.45&&c.town<.5&&landGap(x,z)>.5?.10*ss(.40,.62,p):0;const g=landGap(x,z);return g<1?d*ss(0,1,g)*.6:d}

// ================= pictures and materials
const load=(u,low)=>new THREE.ImageBitmapLoader().setOptions({imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'}).loadAsync(u).then(async b=>low?createImageBitmap(b,{resizeWidth:b.width/2,resizeHeight:b.height/2,resizeQuality:'high'}):b);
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
      reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(3.6,2.5,1.4)*(t*1.3+.09)*${glow.toFixed(2)}*ao*sh*(1.-.96*kNight());`:''}}`);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',sound('normal_fragment_begin')+(leaf?'\nnormal=safeN(vNormal);':'')).replace('#include <normal_fragment_maps>',sound('normal_fragment_maps'));s.fragmentShader=haze(s.fragmentShader)};
  if(leaf)solidOut(m);m.customProgramCacheKey=()=>`plant-${kind}-${sway}-${low}-${glow}`;
  const d=new THREE.MeshDepthMaterial();d.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD+FADE).replace('#include <begin_vertex>','#include <begin_vertex>\n'+MOVE(sway));
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec2 vFade;${leaf?'uniform sampler2D uA;':''}`).replace('#include <map_fragment>',CUTSH+(leaf?DN+'if(texture2D(uA,vMapUv).r*1.25<.22+.56*dn)discard;':'')).replace('#include <alphatest_fragment>','')};d.customProgramCacheKey=()=>`plantshadow-${kind}-${sway}`;
  return[m,d]}
// passes that redraw everything with one flat material (ambient shade) would see the cards as solid sheets, so plants sit those out
function hush(o){let n=0;o.onBeforeRender=(r,s)=>{if(s.overrideMaterial){n=o.count;o.count=0}else n=-1;const t=r.getRenderTarget();MS.value=(t?t.samples:r.getContextAttributes().antialias)?1:0};o.onAfterRender=()=>{if(n>=0)o.count=n;n=-1};return o}

// ================= far pictures of the trees and bushes, taken from 8 sides at 4 heights
const SIDES=8,TILT=[.09,.52,.93,1.34];
function photograph(renderer,list,low){const k=low?.5:1,W=2048*k,H=1536*k,mk=()=>new THREE.WebGLRenderTarget(W,H,{samples:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter}),A=mk(),B=mk();bytes+=W*H*4*1.333*2;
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
     .replace('#include <aomap_fragment>',`{reflectedLight.indirectDiffuse*=mix(.25,1.,fao);reflectedLight.indirectSpecular*=fao*fao;reflectedLight.directDiffuse*=mix(.22,.86,fao*fao);vec3 L=normalize((viewMatrix*vec4(${kSun},0.)).xyz);float t=pow(max(dot(-normalize(vViewPosition+vec3(0.,0.,1e-5)),L),0.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(3.6,2.5,1.4)*(t*1.3+.09)*.24*fao*(1.-.96*kNight());}`);s.fragmentShader=haze(s.fragmentShader)};m.customProgramCacheKey=()=>'plantfar';
  const d=new THREE.MeshDepthMaterial();d.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 uv;'.replace('attribute vec2 uv;','')+H1).replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 wPos;'+vert()).replace('#include <project_vertex>',proj);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+F1).replace('#include <map_fragment>','if(vFade.y<.5||pick(uC).a<.4)discard;').replace('#include <alphatest_fragment>','')};d.customProgramCacheKey=()=>'plantfarshadow';return[m,d]}

// ================= putting it together
// another map can lend its own land here: where things grow, heights, size, the height below which nothing grows, and where grass stays short
const HERE={layout,grassAt,height,SIZE,dry:SEA+7,track:(x,z)=>Math.abs(town(x,z)[1])<3.4};
export async function add(ctx){
  const {layout,grassAt,height,SIZE,dry,track}={...HERE,...ctx.grow},HALF=SIZE/2-3,{low,renderer,uT=U.uT}=ctx,base=ctx.base+'plants/',group=new THREE.Group();group.name='plants';bytes=0;
  const J=u=>fetch(base+u).then(r=>{if(!r.ok)throw new Error('plants: '+u+' '+r.status);return r});
  const [pack,bin,leaf,leafA,grass,grassA,weed,weedA,wood,woodN,deb,debN]=await Promise.all([J('plants.json').then(r=>r.json()),J('plants.bin').then(r=>r.arrayBuffer()),...['leaf','leaf_a','grass','grass_a','weed','weed_a','wood','wood_n','debris','debris_n'].map(n=>load(base+n+'.webp',low))]);
  const TX={leaf:{map:picture(leaf,1),alpha:outline(leafA)},grass:{map:picture(grass,1),alpha:outline(grassA)},weed:{map:picture(weed,1),alpha:outline(weedA)},wood:{map:picture(wood,1),normal:picture(woodN)},debris:{map:picture(deb,1),normal:picture(debN)}};
  const SW={leaf:.10,grass:.085,weed:.05,wood:.10,debris:0},models={};
  for(const m of pack.models)models[m.name]=m.parts.map(p=>{const g=new THREE.BufferGeometry(),q=new Uint16Array(bin,p.p,p.n*4),P=new Float32Array(p.n*3);for(let i=0;i<p.n;i++)for(let e=0;e<3;e++)P[i*3+e]=p.min[e]+q[i*4+e]/65535*p.size[e];
    const N8=new Int8Array(bin,p.nm,p.n*4);for(let i=0;i<N8.length;i+=4)if(!(N8[i]||N8[i+1]||N8[i+2]))N8[i+1]=127;
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N8,4,true));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(bin,p.uv,p.n*2),2,true));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(bin,p.c,p.n*4),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin,p.i,p.tris*3),1));g.computeBoundingBox();return{geo:g,mat:p.mat,tex:TX[p.mat],tris:p.tris}});
  const L=layout(low),d=new THREE.Object3D();
  const fill=l=>{const M=new Float32Array(l.length*16),C=new Float32Array(l.length*3);l.forEach((t,i)=>{d.position.set(t.x,t.y,t.z);d.rotation.set(t.rx,t.r,t.rz,'YXZ');d.scale.set(t.s,t.h,t.s);d.updateMatrix();d.matrix.toArray(M,i*16);C.set(t.c,i*3)});return{M,C,n:l.length}};
  const make=(geo,mats,n,cast,receive=true)=>{const o=hush(new THREE.InstancedMesh(geo,mats[0],Math.max(1,n)));o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,n)*3),3);o.customDepthMaterial=mats[1];o.castShadow=cast;o.receiveShadow=receive;o.frustumCulled=false;o.matrixAutoUpdate=false;o.count=0;group.add(o);return o};
  // distances where each version takes over. They stretch with the zoom of the lens
  const k=low?.78:1,near=[],kinds={},span=(a,b)=>new THREE.Vector2(a,b);
  const steps={olive:[34,125],acacia:[36,125],pine:[36,125],cypress:[30,115],bare:[34,125],snag:[230],mastic:[27,92],greywillow:[25,85],broom:[21,75],weed0:[11,85],weed1:[11,80],weed2:[10,75],weed3:[11,85],log1:[150],log2:[150],stickA:[48],stickB:[45],stump:[120]};
  const pics=['olive','acacia','pine','cypress','bare','mastic','greywillow','broom'];
  for(const n in steps){const D=steps[n].map(x=>x*k),data=fill(L[n]);if(pics.includes(n))kinds[n]={data,meshes:[],plants:L[n]};D.forEach((to,lod)=>{const from=lod?D[lod-1]:0,parts=models[`${n}_${lod}`]||models[`${n}_0`];const meshes=parts.map(p=>{const kind=p.mat==='wood'||p.mat==='debris'?'solid':'leaf',mats=plantMat(kind,p.tex,span(from,to),SW[p.mat],uT,low,n==='cypress'?.22:.4),o=make(p.geo,mats,data.n,!(low&&/^(weed|stick)/.test(n)));o.name=`${n} ${lod}`;o.userData.tris=p.tris;return o});kinds[n]?.meshes.push(...meshes);near.push({data,meshes,from,to})})}
  // far pictures
  const ph=photograph(renderer,pics.map(n=>{const b=new THREE.Box3();for(const p of models[n+'_0'])b.union(p.geo.boundingBox);return{parts:models[n+'_0'],box:b}}),low);
  let lean;{const all=[],ks=[],first={};pics.forEach((n,i)=>{first[n]=all.length;L[n].forEach(t=>{all.push(t);ks.push(i)})});const g=new THREE.PlaneGeometry(2,2);g.setAttribute('aK',new THREE.InstancedBufferAttribute(new Float32Array(ks),1));const f=fill(all),last=pics.map(n=>steps[n][1]*k),o=make(g,farMat(ph,last,uT),all.length,true,false);o.name='far trees';o.instanceMatrix.array.set(f.M);o.instanceColor.array.set(f.C);o.count=all.length;o.userData.tris=2;lean=leaning(kinds,o.instanceMatrix.array,first,o)}
  Object.assign(group.userData,{fell:lean.fell,press:lean.press,skirt:lean.skirt,sway:lean.sway});

  // grass is laid out square by square, the first time the camera comes near a square
  let mown=[];const CELL=12,cells=new Map(),G=low?[9,34]:[15,58],per=low?110:330,cap=[low?1100:4400,low?6400:34000],gm=[];
  const gl=(name,lod,n)=>{const p=models[name][0],o=make(p.geo,plantMat('leaf',p.tex,span(lod?G[0]:0,G[lod]),SW.grass,uT,low,.34),n,lod===0&&!low);o.name=name;o.userData.tris=p.tris;return o};
  for(const n of['grassA','grassB'])gm.push([gl(n+'_0',0,cap[0]),gl(n+'_1',1,cap[1])]);
  const tuft=(x,z,r,wide)=>{const y=height(x,z),mid=track(x,z);if(mid&&wide>1||y<dry||Math.abs(height(x+.7,z)-y)>.75)return null;const green=.6*ss(.54,.72,vn(x*.028+70,z*.028)*.7+vn(x*.11,z*.11+9)*.3),g=.46+r()*.28,s=(.62+r()*.75)*wide*(mid?.36:1);return{green,t:{x,y:y-.02,z,r:r()*TAU,s,h:s*(.72+r()*.62)/wide**.75,rx:0,rz:0,c:[g*(1.02-.26*green),g*(.97+.02*green),g*(.70-.12*green)]}}};
  const cellAt=(i,j)=>{const key=i+','+j;let c=cells.get(key);if(c)return c;const r=seeded(i*7919+j*104729+13),A=[],B=[];if(Math.abs(i*CELL)<SIZE/2+CELL&&Math.abs(j*CELL)<SIZE/2+CELL)for(let q=0;q<per;q++){const x=(i+r())*CELL,z=(j+r())*CELL,keep=r(),kind=r();if(Math.abs(x)>SIZE/2||Math.abs(z)>SIZE/2||keep>grassAt(x,z)||mown.some(f=>f(x,z)))continue;const t=tuft(x,z,r,1);if(t)(kind<.10+t.green*.5?B:A).push(t.t)}
    c=[fill(A),fill(B)];cells.set(key,c);return c};
  {const r=seeded(808),l=[];for(let i=0,n=low?30000:100000;i<n;i++){const x=(r()*2-1)*SIZE/2,z=(r()*2-1)*SIZE/2;if(r()>grassAt(x,z)*1.15)continue;const t=tuft(x,z,r,1.2);if(t)l.push(t.t)}
    const p=models.grass_2[0],m=plantMat('leaf',p.tex,span(G[1],1e7),0,uT,true,.34),f=fill(l),o=make(p.geo,m,l.length,false);o.name='far grass';o.instanceMatrix.array.set(f.M);o.instanceColor.array.set(f.C);o.count=l.length;o.userData.tris=p.tris}

  let began=-1e9,first=true;const stats=group.userData.stats={triangles:0,drawCalls:0,textureMB:+(bytes/1048576).toFixed(0)},now=new THREE.Vector3(),BLEND=240; // the blend, in milliseconds
  const mark=o=>{for(const[a,n]of[[o.instanceMatrix,16],[o.instanceColor,3]]){a.clearUpdateRanges();a.addUpdateRange(0,o.count*n);a.needsUpdate=true}};
  group.userData.update=cam=>{
    now.setFromMatrixPosition(cam.matrixWorld);if(cam.parent===null)now.copy(cam.position);const z=Math.tan((cam.fov||34)*Math.PI/360)/Math.tan(17*Math.PI/180),e=EYE.value,old=OLD.value,time=performance.now();
    MIXED.value=Math.min(1,(time-began)/BLEND);if(MIXED.value<1)return; // finish one blend before the next
    const moved=Math.hypot(now.x-e.x,now.y-e.y,now.z-e.z);if(!first&&moved<.8&&Math.abs(z/e.w-1)<.02)return;
    old.copy(e);e.set(now.x,now.y,now.z,z);if(first||moved>30||Math.abs(Math.log(z/old.w))>.3){old.copy(e);began=-1e9}else{began=time;MIXED.value=0}first=false; // a leap to another place needs no blend
    // the lists hold everything that shows from either position
    for(const g of near){const hi=(g.to*1.09)**2,lo=(g.from*.92)**2,{M,C,n}=g.data,m0=g.meshes[0],A=m0.instanceMatrix.array,B=m0.instanceColor.array,ze=e.w*e.w,zo=old.w*old.w;let c=0;
      for(let i=0;i<n;i++){const o=i*16,x=M[o+12],y=M[o+13],w=M[o+14],d=((x-e.x)**2+(y-e.y)**2+(w-e.z)**2)*ze,f=((x-old.x)**2+(y-old.y)**2+(w-old.z)**2)*zo;if((d>hi||d<lo)&&(f>hi||f<lo))continue;for(let q=0;q<16;q++)A[c*16+q]=M[o+q];B[c*3]=C[i*3];B[c*3+1]=C[i*3+1];B[c*3+2]=C[i*3+2];c++}
      g.meshes.forEach((o,i)=>{if(i){o.instanceMatrix.array.set(A.subarray(0,c*16));o.instanceColor.array.set(B.subarray(0,c*3))}o.count=c;o.visible=c>0;mark(o)})}
    const eyes=[e,old].map(p=>({x:p.x,z:p.z,w:p.w,up:Math.max(0,p.y-height(Math.max(-HALF,Math.min(HALF,p.x)),Math.max(-HALF,Math.min(HALF,p.z)))-6)})),flat=eyes.map(p=>Math.sqrt(Math.max(0,(G[1]*1.09/p.w)**2-p.up**2))),cnt=[[0,0],[0,0]];
    if(flat[0]+flat[1]>0){const I0=Math.floor(Math.min(...eyes.map((p,i)=>p.x-flat[i]))/CELL),I1=Math.floor(Math.max(...eyes.map((p,i)=>p.x+flat[i]))/CELL),J0=Math.floor(Math.min(...eyes.map((p,i)=>p.z-flat[i]))/CELL),J1=Math.floor(Math.max(...eyes.map((p,i)=>p.z+flat[i]))/CELL);
      for(let j=J0;j<=J1;j++)for(let i=I0;i<=I1;i++){const x0=i*CELL,z0=j*CELL;let lo=1e9,hi=0;for(const p of eyes){lo=Math.min(lo,p.w*Math.hypot(Math.max(x0-p.x,0,p.x-x0-CELL),Math.max(z0-p.z,0,p.z-z0-CELL),p.up));hi=Math.max(hi,p.w*Math.hypot(Math.max(Math.abs(x0-p.x),Math.abs(x0+CELL-p.x)),Math.max(Math.abs(z0-p.z),Math.abs(z0+CELL-p.z)),p.up+12))}
        if(lo>G[1]*1.09)continue;const c=cellAt(i,j);
        for(let a=0;a<2;a++)for(let l=0;l<2;l++){if(l?hi<G[0]*.91:lo>G[0]*1.09)continue;const o=gm[a][l],n=Math.min(c[a].n,o.instanceMatrix.count-cnt[a][l]);if(n<=0)continue;o.instanceMatrix.array.set(c[a].M.subarray(0,n*16),cnt[a][l]*16);o.instanceColor.array.set(c[a].C.subarray(0,n*3),cnt[a][l]*3);cnt[a][l]+=n}}}
    for(let a=0;a<2;a++)for(let l=0;l<2;l++){const o=gm[a][l];o.count=cnt[a][l];o.visible=o.count>0;mark(o)}
    stats.triangles=stats.drawCalls=0;for(const o of group.children)if(o.visible&&o.count){stats.triangles+=o.count*o.userData.tris;stats.drawCalls++}};
  // clears the ground where a building goes up. inside(x,z) says which ground; nothing puts it all back
  const cut=[];group.userData.mow=inside=>{const all=[...near.map(g=>g.data.M),...group.children.filter(o=>o.name.startsWith('far ')).map(o=>o.instanceMatrix.array)];if(!inside){for(const[M,i]of cut.splice(0).reverse())M[i]+=5000;lean.rise();mown=[]}else{mown.push(inside);for(const M of all)for(let i=12;i<M.length;i+=16)if(M[i+1]>-999&&inside(M[i],M[i+2])){M[i+1]-=5000;cut.push([M,i+1])}}
    cells.clear();for(const o of group.children)if(o.name.startsWith('far '))o.instanceMatrix.needsUpdate=true;first=true;began=-1e9};
  const c=new THREE.PerspectiveCamera(34);c.position.set(0,90,60);c.updateMatrixWorld();group.userData.update(c);first=true;group.userData.counts=Object.fromEntries(Object.entries(L).map(([n,l])=>[n,l.length]));return group}
