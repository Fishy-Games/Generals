// Night on Dry River: moonlight, stars, and lamps that light whatever stands near them. The stage switches it on and off while the map runs.
// All lamps are drawn from above into one small picture, and every surface looks up in it how much light falls there. So a hundred lamps
// cost one drawing, however many units they shine on. Import this before any material is drawn
import * as THREE from 'three';
import '../light.js';
import {NIGHT} from './dark.js';
const CHUNK=THREE.ShaderChunk,MOST=480,put=(name,a,b)=>{if(!CHUNK[name].includes(a))throw new Error('three.js or the haze has changed, look at '+name);CHUNK[name]=CHUNK[name].replaceAll(a,b)};
// the picture and where it lies: middle x and z, half its width, 1 at night. Every material shares these two, so they must not be copied
const pic=new THREE.WebGLRenderTarget(768,768,{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:false}),LAMP=pic.texture,WHERE=new THREE.Vector4(0,0,1,0);
LAMP.isRenderTargetTexture=false;LAMP.clone=()=>LAMP;WHERE.clone=()=>WHERE;
for(const n of['standard','physical'])Object.assign(THREE.ShaderLib[n].uniforms,{tLamp:{value:LAMP},uLamp:{value:WHERE}});
const AIR_='vec3(.020,.030,.052)';
put('fog_fragment','airCol(','nightAir(');put('fog_fragment','vec3(.66,.54,.40)','mix(vec3(.66,.54,.40),vec3(.030,.040,.060),kNight())');
put('fog_pars_fragment','float kHash(',`vec3 nightAir(vec3 d){return mix(airCol(d),${AIR_},kNight());}
#ifdef STANDARD
uniform sampler2D tLamp;uniform vec4 uLamp;
// light from the lamps at w, for a surface that faces n. The fourth number is how high the lamps hang
vec3 lampLight(vec3 w,vec3 n){float len=dot(n,n);if(!(len>.5&&len<2.))n=vec3(0.,1.,0.); // the thin power lines have no proper slope at their edges
  vec2 p=(w.xz-uLamp.xy)/uLamp.z;float far=1.-smoothstep(.75,.96,max(abs(p.x),abs(p.y)));if(far<=0.)return vec3(0.);p=p*.5+.5;vec4 c=textureLod(tLamp,p,0.);float s=c.r+c.g+c.b;if(s<.002)return vec3(0.);
  float e=1.2/uLamp.z,k=dot(textureLod(tLamp,p+vec2(e,0.),0.).rgb-textureLod(tLamp,p-vec2(e,0.),0.).rgb,vec3(1.)),q=dot(textureLod(tLamp,p+vec2(0.,e),0.).rgb-textureLod(tLamp,p-vec2(0.,e),0.).rgb,vec3(1.));vec2 g=vec2(k,q)/s;g/=max(1.,length(g));
  return far*c.rgb*max(.12,.34+.46*n.y+.60*dot(n.xz,g))*exp(-max(w.y-c.a/s-1.,0.)*.24);}
#endif
float kHash(`);
CHUNK.lights_fragment_end+=`
#if defined(USE_FOG)&&defined(STANDARD)
if(uLamp.w>.5)reflectedLight.directDiffuse+=BRDF_Lambert(material.diffuseColor)*lampLight(cameraPosition+geometryPosition*mat3(viewMatrix),normalize(geometryNormal*mat3(viewMatrix)));
#endif
`;
const SKY=`float sH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
vec3 nightSky(vec3 d,float s){float u=max(d.y,0.);vec3 c=mix(${AIR_},vec3(.0045,.009,.022),1.-exp(-u*4.));vec3 q=d*210.,i=floor(q);float h=sH(i);if(h>.9925){float r=length(fract(q)-.5);c+=vec3(.75,.85,1.)*smoothstep(.34,.0,r)*(h-.9925)*110.*smoothstep(.02,.16,d.y);}
  return c+vec3(.10,.14,.22)*pow(s,60.)*.8+vec3(.05,.07,.11)*pow(s,8.)*.35;}
`;
// day: what daylight() in ../light.js returned
export function makeNight(scene,r,day,low){
  const m=day.sky.material,on={value:0},A='gl_FragColor=vec4(c,1.);';if(!m.fragmentShader.includes(A))throw new Error('../light.js has changed, look at the sky');m.uniforms.uNight=on;
  m.fragmentShader=m.fragmentShader.replace('void main(){',SKY+'uniform float uNight;void main(){').replace(A,'if(uNight>.5){c=nightSky(d,s);c+=vec3(2.2,2.5,3.)*smoothstep(.99986,.99992,s);}'+A);
  // what lights the shade: a dark blue sky over darker ground
  let dark=null,light=null;const shade=()=>{const P=new THREE.PMREMGenerator(r),E=new THREE.Scene(),b=new THREE.Mesh(new THREE.SphereGeometry(50,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){float y=normalize(d).y;gl_FragColor=vec4(y>0.?mix(vec3(.075,.105,.17),vec3(.050,.080,.155),y):mix(vec3(.05,.06,.085),vec3(.022,.024,.028),min(1.,-y*3.)),1.);}'}));E.add(b);const t=P.fromScene(E).texture;P.dispose();b.geometry.dispose();b.material.dispose();return t};
  const sun={c:day.sun.color.clone(),i:day.sun.intensity,e:scene.environmentIntensity};
  // the lamps, seen from above. Each is a soft round pool, or a beam that opens to the front
  const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),at=new Float32Array(MOST*4),col=new Float32Array(MOST*4),way=new Float32Array(MOST*3);g.index=q.index;g.setAttribute('position',q.attributes.position);
  for(const[n,a,k]of[['aAt',at,4],['aCol',col,4],['aWay',way,3]])g.setAttribute(n,new THREE.InstancedBufferAttribute(a,k).setUsage(THREE.DynamicDrawUsage));
  const pools=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{uW:{value:WHERE}},
    vertexShader:'attribute vec4 aAt,aCol;attribute vec3 aWay;uniform vec4 uW;varying vec2 q;varying vec4 c;varying vec3 w;varying float h;void main(){q=position.xy;c=aCol;w=aWay;h=aAt.y;vec2 p=(aAt.xz+position.xy*aAt.w-uW.xy)/uW.z;gl_Position=vec4(p,0.,1.);}',
    fragmentShader:'varying vec2 q;varying vec4 c;varying vec3 w;varying float h;void main(){float r=length(q);if(r>1.)discard;float a=1.-r*r;a*=a;if(w.z>0.){float k=dot(q,w.xy)/max(r,.001);a*=smoothstep(w.z,mix(w.z,1.,.6),k)*smoothstep(.0,.10,r)*1.5;}else a*=mix(1.,.35,smoothstep(0.,.5,r))+.35/(1.+r*r*40.);vec3 l=c.rgb*c.a*a;gl_FragColor=vec4(l,(l.r+l.g+l.b)*h);}'}));pools.frustumCulled=false;
  const top=new THREE.Scene();top.add(pools);const cam=new THREE.Camera();
  // the lamps themselves: small bright points
  const dots=new THREE.BufferGeometry(),dp=new Float32Array(MOST*3),dc=new Float32Array(MOST*3);dots.setAttribute('position',new THREE.BufferAttribute(dp,3).setUsage(THREE.DynamicDrawUsage));dots.setAttribute('color',new THREE.BufferAttribute(dc,3).setUsage(THREE.DynamicDrawUsage));
  const glow=new THREE.Points(dots,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uH:{value:800}},vertexShader:'attribute vec3 color;uniform float uH;varying vec3 c;void main(){c=color;vec4 p=viewMatrix*vec4(position,1.);p.z+=.4;gl_Position=projectionMatrix*p;gl_PointSize=clamp(1.5*uH*projectionMatrix[1][1]*.5/max(.1,-p.z),3.,90.);}',fragmentShader:'varying vec3 c;void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;gl_FragColor=vec4(c*(pow(1.-r,3.)*.9+smoothstep(.22,.08,r)*2.),1.);}'}));
  glow.frustumCulled=false;glow.visible=false;glow.renderOrder=7;glow.name='lamps';glow.onBeforeRender=(r,s)=>{glow.geometry.setDrawRange(0,s.overrideMaterial?0:count)};scene.add(glow);
  let count=0;const old=new THREE.Color();
  return{
    get on(){return on.value>0},
    set(yes){if(yes===on.value>0)return;on.value=NIGHT.value=WHERE.w=yes?1:0;day.night=yes?.5:0;glow.visible=yes;light??=scene.environment;scene.environment=yes?dark??=shade():light;scene.environmentIntensity=yes?2.3:sun.e;if(yes)day.sun.color.set('#a9c2ff');else day.sun.color.copy(sun.c);day.sun.intensity=yes?2.2:sun.i;r.shadowMap.needsUpdate=true},
    // list: every lamp as {x, y, z, r: how far it reaches, c: [red, green, blue], p: strength, way: where a beam points (a turn like a unit's), open: how wide, dot: false hides the lamp itself}
    // the picture follows the view: half: half the width it has to cover
    draw(list,x,z,half,tall){if(!on.value)return;const e=half*2/768*8;WHERE.x=Math.round(x/e)*e;WHERE.y=Math.round(z/e)*e;WHERE.z=half;let n=0;count=0;
      for(const l of list){if(n>=MOST)break;if(Math.abs(l.x-WHERE.x)>half+l.r||Math.abs(l.z-WHERE.y)>half+l.r)continue;at.set([l.x,l.y,l.z,l.r],n*4);col.set([...l.c,l.p],n*4);way.set(l.open?[Math.cos(l.way),-Math.sin(l.way),l.open]:[0,0,0],n*3);n++;if(l.dot!==false){dp.set([l.x,l.y,l.z],count*3);dc.set(l.c,count*3);count++}}
      g.instanceCount=n;for(const a of['aAt','aCol','aWay'])g.attributes[a].needsUpdate=true;for(const a of['position','color'])dots.attributes[a].needsUpdate=true;glow.material.uniforms.uH.value=tall;
      const was=r.getRenderTarget(),k=r.getClearAlpha(),auto=r.shadowMap.needsUpdate;r.getClearColor(old);r.shadowMap.needsUpdate=false;r.setRenderTarget(pic);r.setClearColor(0,0);r.clear();if(n)r.render(top,cam);r.setRenderTarget(was);r.setClearColor(old,k);r.shadowMap.needsUpdate=auto}}}
