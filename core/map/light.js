// Daylight for the maps: a photographed sky, a warm sun against cool shade, cloud shadows that drift over the ground, and haze that lies in the low land.
// The unit viewer keeps its own light in core/world.js: nothing here changes it
import * as THREE from 'three';
import {SUN,AIR as HAZE} from '../world.js';
const n=(v,d=5)=>v.toFixed(d),PI=Math.PI;
// The maps have a higher sun than the unit viewer. At 16 degrees level ground hardly catches it, and everything looks equally dull
const OLD=`vec3(${SUN.x.toFixed(5)},${SUN.y.toFixed(5)},${SUN.z.toFixed(5)})`,UP=24*PI/180,h=Math.hypot(SUN.x,SUN.z);SUN.set(SUN.x/h*Math.cos(UP),Math.sin(UP),SUN.z/h*Math.cos(UP));
const higher=s=>{if(!s.includes(OLD))throw new Error('core/world.js has changed: the sun is not where it was');return s.replaceAll(OLD,`vec3(${SUN.x.toFixed(5)},${SUN.y.toFixed(5)},${SUN.z.toFixed(5)})`)},AIR=higher(HAZE);THREE.ShaderChunk.fog_pars_fragment=higher(THREE.ShaderChunk.fog_pars_fragment);
// Every surface already gets the colour of the haze, and none of them uses it: core/world.js works the haze out from the direction.
// So it carries three numbers instead: how far the clouds have drifted, how high the low land lies, and 1 where all this is switched off
const CHUNK=THREE.ShaderChunk,put=(name,a,b)=>{if(!CHUNK[name].includes(a))throw new Error('three.js has changed, look at '+name);CHUNK[name]=CHUNK[name].replace(a,b)};
put('fog_pars_fragment','#endif',`
// 0 by day, 1 at night: core/map/river/night.js. By day the third number is 0
float kNight(){return fogColor.b<.99?min(1.,fogColor.b*2.):0.;}
float kHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float kVal(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kHash(i),kHash(i+vec2(1,0)),f.x),mix(kHash(i+vec2(0,1)),kHash(i+vec2(1,1)),f.x),f.y);}
// 0 in the sun, 1 under a cloud. Clouds are longer the way the sun shines, because it is low
float underCloud(vec3 w){const vec2 k=vec2(${n(SUN.x/Math.hypot(SUN.x,SUN.z))},${n(SUN.z/Math.hypot(SUN.x,SUN.z))});vec2 p=w.xz-kSun.xz/kSun.y*w.y;p=vec2(dot(p,k)/360.,(p.y*k.x-p.x*k.y)/235.)+vec2(fogColor.r,fogColor.r*.35);
  return smoothstep(.50,.72,kVal(p+7.3)*.60+kVal(p*2.3+1.7)*.27+kVal(p*5.1)*.13);}
#endif`);
put('fog_fragment','float f=1.-exp(','float low_=0.;if(fogColor.b<.99){float y_=cameraPosition.y+wd.y*length(vViewPosition);low_=(1.-exp(-vFogDepth*fogDensity*2.4))*exp(-max(y_-fogColor.g,0.)/11.)*.20;}\ngl_FragColor.rgb=mix(gl_FragColor.rgb,mix(airCol(normalize(vec3(wd.x,.05,wd.z))),vec3(.66,.54,.40),.45),low_);float f=1.-exp(');
put('lights_fragment_begin','getDirectionalLightInfo( directionalLight, directLight );',`getDirectionalLightInfo( directionalLight, directLight );
		#ifdef USE_FOG
		if(fogColor.b<.99)directLight.color*=1.-.50*underCloud(cameraPosition+geometryPosition*mat3(viewMatrix));
		#endif`);
// the photograph has its sun at 12.9 degrees and ours stands a little higher, so the sky is stretched to meet it
const EL=Math.asin(SUN.y)*180/PI,AT=12.88,DOME=`uniform sampler2D tSky;varying vec3 vD;${AIR}
vec3 photo(vec3 d){float a=atan(d.x,-d.z)-(${n(Math.atan2(SUN.x,-SUN.z))}),e=asin(clamp(d.y,0.,1.))*${n(180/PI)};
  e=e<${n(EL)}?e*${n(AT/EL)}:${n(AT)}+(e-${n(EL)})*${n((90-AT)/(90-EL))};return texture2D(tSky,vec2(fract(a/${n(2*PI)}+.5),clamp(e/90.,.002,.998))).rgb*2.5;}`;
function dome(tex,disc){const m=new THREE.Mesh(new THREE.SphereGeometry(4200,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{tSky:{value:tex}},vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:DOME+`void main(){vec3 d=normalize(vD);float s=max(dot(d,kSun),0.);vec3 c=photo(d);
    // the haze of the land runs on into the foot of the sky, so there is no line between them
    c=mix(airCol(normalize(vec3(d.x,abs(d.y)*.4+.0001,d.z)))*.92,c,smoothstep(.0,.13,d.y));
    c+=vec3(1.5,.86,.42)*pow(s,14.)*.30+vec3(1.5,1.0,.55)*pow(s,90.)*1.3;
    ${disc?'c+=vec3(60.,44.,26.)*smoothstep(.99965,.99985,s);':'c=mix(c,vec3(.24,.19,.125),smoothstep(.02,-.10,d.y));'}
    gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=-10;return m}
// base: where assets/map/ is. floor: how high the low land lies, where haze gathers
export async function daylight(scene,renderer,{low=false,base,floor=-1e4}={}){
  if(low)CHUNK.fog_pars_fragment=CHUNK.fog_pars_fragment.replace('kVal(p+7.3)*.60+kVal(p*2.3+1.7)*.27+kVal(p*5.1)*.13','kVal(p+7.3)*.66+kVal(p*2.3+1.7)*.34'); // phones: rounder clouds, a third less work
  const tex=await new THREE.TextureLoader().loadAsync(`${base}sky/${low?'sky-low':'sky'}.webp`);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=THREE.RepeatWrapping;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;
  const P=new THREE.PMREMGenerator(renderer),E=new THREE.Scene(),d=dome(tex,0);E.add(d);scene.environment=P.fromScene(E,0,1,9000).texture;P.dispose();d.geometry.dispose();d.material.dispose();scene.environmentIntensity=1.2;
  const sky=dome(tex,1),sun=new THREE.DirectionalLight('#ffcd96',7.4),size=low?2048:4096;scene.add(sky,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.setScalar(size);sun.shadow.bias=-.00025;
  const day={night:0},tick=T=>scene.fog.color.setRGB(1.35+T*.005,floor,day.night,THREE.LinearSRGBColorSpace);tick(0);
  // hs: half the width the shadow picture covers. Edges are about as soft as real ones: a hand's width close to, half a metre from the command view
  const blur=hs=>sun.shadow.radius=Math.max(1.4,Math.min(low?3:7,(.09+hs*.0018)*size/(2*hs)));blur(200);
  // the sun creeps round by 12 degrees in half an hour and then stays. Too slow to see, but the shadows are not where they were
  const at=new THREE.Vector3(),turned=T=>-.105+.21*Math.min(1,T/1800),toSun=T=>at.copy(SUN).applyAxisAngle(THREE.Object3D.DEFAULT_UP,turned(T));
  return Object.assign(day,{sky,sun,tick,blur,turned,toSun})}
// more samples for the soft edges, where the device can take it
export function fineShadows(){const s=CHUNK.shadowmap_pars_fragment,i=s.indexOf('shadow = ('),j=s.indexOf(') * 0.2;',i);if(i<0||j<0)return;CHUNK.shadowmap_pars_fragment=s.slice(0,i)+'shadow=0.;for(int k_=0;k_<12;k_++)shadow+=texture(shadowMap,vec3(shadowCoord.xy+vogelDiskSample(k_,12,phi)*radius,shadowCoord.z));shadow/=12.;'+s.slice(j+8)}
