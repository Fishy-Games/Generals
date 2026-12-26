// The smooth skin of aircraft (#160): panel lines, rows of fasteners, and panels that differ a little in shade and shine.
// It is drawn here in code, so there are no picture files. It only multiplies the game's own colours, so a two-tone
// scheme stays two-tone. It goes on the paints an aircraft names, and on nothing else: not rubber, steel, glass or cockpit.
// Like the sheets of core/surface.js it is laid on in metres, from above, from the side or from the front.
import * as THREE from 'three';
import {vehicleMat} from './world.js';

// all Proposed. metres: one repeat. line, rivet: how dark. tone: how far one panel's shade differs from the next
export const SKIN={metres:2.4,px:1024,line:.55,rivet:.34,tone:.13,shine:.14,relief:.7};

// the same numbers everywhere: no Math.random
const hash=(a,b=0)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};

// The sheet: red the panel's own shade (half is no change), green the lines and fasteners (1 is bare skin),
// blue and alpha the slope across and along
export function skinSheet(S=SKIN.px,metres=SKIN.metres){
  const mm=metres*1000/S,tone=new Float32Array(S*S),ink=new Float32Array(S*S).fill(1),deep=new Float32Array(S*S);
  const at=(x,y)=>((y%S+S)%S)*S+((x%S+S)%S),px=v=>Math.round(v/mm);
  const mark=(x,y,dark,d)=>{const i=at(x,y);ink[i]=Math.min(ink[i],1-dark);deep[i]=Math.min(deep[i],-d)};
  // a groove about 7 mm wide, with soft sides
  const wide=Math.max(1,px(7)),sides=[[-1,.4],...Array.from({length:wide},(_,i)=>[i,1]),[wide,.4]];
  const groove=(x0,y0,w,h)=>{for(const[d,k]of sides){for(let x=0;x<=w;x++)for(const y of[y0,y0+h])mark(x0+x,y+d,SKIN.line*k,k);
    for(let y=0;y<=h;y++)for(const x of[x0,x0+w])mark(x+d,y0+y,SKIN.line*k,k)}};
  const rivet=(cx,cy,r)=>{for(let y=-r-1;y<=r+1;y++)for(let x=-r-1;x<=r+1;x++){const k=Math.max(0,Math.min(1,r+.5-Math.hypot(x,y)));if(k>0)mark(cx+x,cy+y,SKIN.rivet*k,.45*k)}};
  const row=(x0,y0,dx,dy,len,gap,r)=>{const n=Math.max(1,Math.round(len/gap));for(let i=0;i<=n;i++)rivet(Math.round(x0+dx*len*i/n),Math.round(y0+dy*len*i/n),r)};
  // strips of panels, of uneven width and length, so the repeat is hard to see
  const share=(n,seed,lo)=>{const w=Array.from({length:n},(_,i)=>lo+hash(seed,i)),t=w.reduce((a,b)=>a+b),out=[0];for(const v of w)out.push(out.at(-1)+v/t*S);return out.map(Math.round)};
  const strips=share(5,11,.6);
  for(let s=0;s<strips.length-1;s++){
    const y0=strips[s],h=strips[s+1]-y0,cuts=share(2+Math.floor(hash(21,s)*3),31+s,.5),shift=Math.floor(hash(41,s)*S);
    for(let k=0;k<cuts.length-1;k++){
      const x0=cuts[k]+shift,w=cuts[k+1]-cuts[k],id=s*16+k,t=hash(51,id)-.5;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++)tone[at(x0+x,y0+y)]=t;
      groove(x0,y0,w,h);
      const in_=px(28),gap=px(55),r=Math.max(1,px(7));
      row(x0+in_,y0+in_,1,0,w-2*in_,gap,r);row(x0+in_,y0+h-in_,1,0,w-2*in_,gap,r);
      if(hash(61,id)<.6){row(x0+in_,y0+in_,0,1,h-2*in_,gap,r);row(x0+w-in_,y0+in_,0,1,h-2*in_,gap,r)}
      // an access hatch in some panels
      if(hash(71,id)<.45&&w>px(330)&&h>px(260)){const hw=Math.round(w*(.22+.2*hash(72,id))),hh=Math.round(h*(.24+.2*hash(73,id))),hx=x0+px(70)+Math.floor(hash(74,id)*(w-hw-px(140))),hy=y0+px(60)+Math.floor(hash(75,id)*Math.max(1,h-hh-px(120)));
        groove(hx,hy,hw,hh);const e=px(16),g=px(70);row(hx+e,hy+e,1,0,hw-2*e,g,r);row(hx+e,hy+hh-e,1,0,hw-2*e,g,r);
        const lid=(hash(76,id)-.5)*.8;for(let y=2;y<hh;y++)for(let x=2;x<hw;x++)tone[at(hx+x,hy+y)]=lid}
    }
  }
  const data=new Uint8Array(S*S*4),byte=v=>Math.max(0,Math.min(255,Math.round(v*255)));
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=at(x,y),o=i*4;
    data[o]=byte(.5+tone[i]);data[o+1]=byte(ink[i]);
    data[o+2]=byte(.5+(deep[at(x+1,y)]-deep[at(x-1,y)])*.5);data[o+3]=byte(.5+(deep[at(x,y+1)]-deep[at(x,y-1)])*.5)}
  return data}

let sheet;
const texture=()=>{if(sheet)return sheet;
  // phones get the half-size one
  const low=typeof window!=='undefined'&&window.matchMedia&&(new URLSearchParams(location.search).has('low')||matchMedia('(pointer:coarse)').matches),S=low?SKIN.px/2:SKIN.px;
  sheet=new THREE.DataTexture(skinSheet(S),S,S);sheet.wrapS=sheet.wrapT=THREE.RepeatWrapping;sheet.magFilter=THREE.LinearFilter;sheet.minFilter=THREE.LinearMipmapLinearFilter;sheet.generateMipmaps=true;sheet.anisotropy=8;sheet.needsUpdate=true;return sheet};

const need=(s,a,b)=>{if(!s.includes(a))throw Error('core/world.js changed, so core/skin.js needs a look: '+a);return s.replace(a,b)};
// a paint is known in the shader by its own roughness, metalness and paint number
const is=m=>`(abs(vA.y-${m.r.toFixed(3)})<.004&&abs(vA.z-${m.m.toFixed(3)})<.004&&abs(vA.w-${m.p.toFixed(3)})<.004)`;
export function skinMat(meta,paints){const m=vehicleMat(meta),first=m.onBeforeCompile,key=paints.map(is).join('||');
  m.userData.skin={metres:SKIN.metres,paints:paints.map(({r,m,p})=>[r,m,p])};
  m.onBeforeCompile=(s,r)=>{first.call(m,s,r);s.uniforms.sK={value:texture()};
    s.vertexShader=need(need(s.vertexShader,'varying vec4 vA;','varying vec4 vA;varying vec3 vKx,vKy,vKz;'),'vA=aP;',`vA=aP;{mat3 t=normalMatrix;
      #ifdef USE_INSTANCING
      t=t*mat3(instanceMatrix);
      #endif
      vKx=t[0];vKy=t[1];vKz=t[2];}`);
    let f=need(s.fragmentShader,'varying vec4 vA;','uniform sampler2D sK;varying vec3 vKx,vKy,vKz;vec3 kSlope;varying vec4 vA;');
    f=need(f,'// dust settles',`// the skin of an aircraft
      {float on=(${key})?1.:0.;
        // one of the three views, not a mix of them, which would show every line twice
        vec3 w=abs(n);float top=step(w.x,w.y)*step(w.z,w.y),side=(1.-top)*step(w.x,w.z),nose=1.-top-side;
        vec3 q=vO/${SKIN.metres.toFixed(2)},qx=dFdx(q),qy=dFdy(q);
        vec2 uv=top*q.xz+side*q.xy+nose*q.zy,ux=top*qx.xz+side*qx.xy+nose*qx.zy,uy=top*qy.xz+side*qy.xy+nose*qy.zy;
        vec4 t=textureGrad(sK,uv,ux,uy);
        k*=mix(1.,(1.+(t.r-.5)*${(2*SKIN.tone).toFixed(3)})*t.g,on);
        tR=clamp(tR+(t.r-.5)*${(2*SKIN.shine).toFixed(3)}*on,.05,1.);
        vec2 g=(t.ba*2.-1.)*on*${SKIN.relief.toFixed(2)};
        kSlope=top*vec3(g.x,0.,g.y)+side*vec3(g.x,g.y,0.)+nose*vec3(0.,g.y,g.x);}
      // dust settles`);
    f=need(f,'normal=normalize(abs(dt)*normal-sign(dt)*(a*q+b*r)*fd);','normal=normalize(abs(dt)*normal-sign(dt)*(a*q+b*r)*fd);normal=normalize(normal-mat3(vKx,vKy,vKz)*kSlope*fd);');
    s.fragmentShader=f};
  m.customProgramCacheKey=()=>'skin '+meta.shelter+(meta.dust??1)+key;return m}
