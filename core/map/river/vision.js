// Night vision and thermal sights: two other ways to look at a night battle. Only the picture changes, never the battle.
// Night vision brightens what little light there is and shows it green, with grain. Thermal shows warmth: the ground dim,
// and whatever is warm bright. The warm things are drawn once more on their own, in white, and laid over the dim picture.
// Which layer a thing is on says how warm it is (army.js puts it there, see WARM). stage.js fetches and switches this
import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
export const WARM={body:1,building:2},MOST=160,DOTS=1500,BEAMS=1000;
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
// deep: a function that gives the depth of the picture, so that a warm thing behind a wall stays hidden
export function makeVision(scene,camera,deep){
  const mask=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}),U={tDeep:{value:null},uPx:{value:new THREE.Vector2(1,1)}};
  const cold='\n#ifdef USE_COLOR\nif(vColor.r>.995&&vColor.r<.997&&vColor.b>.999)discard;\n#endif\n';
  const hidden='if(gl_FragCoord.z>texture2D(tDeep,gl_FragCoord.xy*uPx).r+1e-4)discard;';
  const white=heat=>{const m=new THREE.MeshBasicMaterial({fog:false,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.fragmentShader='uniform sampler2D tDeep;uniform vec2 uPx;'+s.fragmentShader.replace('#include <dithering_fragment>',cold+hidden+`gl_FragColor=vec4(${heat.toFixed(2)},0.,0.,1.);`)};m.customProgramCacheKey=()=>'warm'+heat;return m};
  const mats={[WARM.body]:white(.72),[WARM.building]:white(.28)};
  // hot spots: engines and gun barrels, as soft round blobs
  const g=new THREE.BufferGeometry(),at=new Float32Array(MOST*3),how=new Float32Array(MOST*2);
  g.setAttribute('position',new THREE.BufferAttribute(at,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('how',new THREE.BufferAttribute(how,2).setUsage(THREE.DynamicDrawUsage));
  const spots=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{...U,uH:{value:800}},transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
    vertexShader:'attribute vec2 how;uniform float uH;varying float k;varying float z;void main(){k=how.y;vec4 p=viewMatrix*vec4(position,1.);vec4 c=projectionMatrix*p;gl_PointSize=clamp(how.x*uH*projectionMatrix[1][1]/max(.1,-p.z),2.,96.);vec4 n=projectionMatrix*(p+vec4(0.,0.,2.5,0.));z=n.z/n.w*.5+.5;gl_Position=c;}',
    fragmentShader:'uniform sampler2D tDeep;uniform vec2 uPx;varying float k;varying float z;void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.||z>texture2D(tDeep,gl_FragCoord.xy*uPx).r+1e-4)discard;gl_FragColor=vec4(k*(1.-r*r),0.,0.,1.);}'}));
  spots.frustumCulled=false;const alone=new THREE.Scene();alone.add(spots);let count=0;
  // what only night vision shows (core/game/ir-marks.js): lasers, strobes and chem lites. They go into the green of the same
  // mask, where the warmth is in the red, and are hidden behind whatever stands in front of them
  const ir=new THREE.Scene(),over={uniforms:{...U,uH:{value:800}},transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor},
    seen='uniform sampler2D tDeep;uniform vec2 uPx;varying float k;varying float z;void main(){if(z>texture2D(tDeep,gl_FragCoord.xy*uPx).r+1e-5)discard;',
    // how deep it counts as being: a little nearer than it is, so that the man who carries it doesn't hide it
    near='vec4 n=projectionMatrix*(p+vec4(0.,0.,how.w,0.));z=n.z/n.w*.5+.5;gl_Position=projectionMatrix*p;';
  const shape=most=>{const g=new THREE.BufferGeometry();for(const[name,size]of[['position',3],['how',4]])g.setAttribute(name,new THREE.BufferAttribute(new Float32Array(most*size),size).setUsage(THREE.DynamicDrawUsage));g.setDrawRange(0,0);return g};
  const dots=shape(DOTS),beams=shape(BEAMS*2);
  ir.add(new THREE.Points(dots,new THREE.ShaderMaterial({...over,vertexShader:'attribute vec4 how;uniform float uH;varying float k;varying float z;void main(){k=how.y;vec4 p=viewMatrix*vec4(position,1.);gl_PointSize=clamp(how.x*.5*uH*projectionMatrix[1][1]/max(.1,-p.z),how.z,64.);'+near+'}',
    fragmentShader:seen+'float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;gl_FragColor=vec4(0.,k*(1.-.6*r*r),0.,1.);}'})),
    new THREE.LineSegments(beams,new THREE.ShaderMaterial({...over,vertexShader:'attribute vec4 how;varying float k;varying float z;void main(){k=how.y;vec4 p=viewMatrix*vec4(position,1.);'+near+'}',fragmentShader:seen+'gl_FragColor=vec4(0.,k,0.,1.);}'})));
  ir.children.forEach(o=>o.frustumCulled=false);
  const fill=(g,n,at,how)=>{g.attributes.position.array.set(at,n*3);g.attributes.how.array.set(how,n*4)},sent=(g,n)=>{g.setDrawRange(0,n);g.attributes.position.needsUpdate=g.attributes.how.needsUpdate=true};
  const show=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{a:{value:null},w:{value:mask.texture},mode:{value:0},t:{value:0},px:U.uPx},vertexShader:V,
    fragmentShader:`uniform sampler2D a,w;uniform float mode,t;uniform vec2 px;varying vec2 u;
    float grain(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t*37.)*43758.5453);}
    void main(){vec3 c=texture2D(a,u).rgb;float l=dot(c,vec3(.2126,.7152,.0722)),n=grain(floor(gl_FragCoord.xy/1.5))-.5,edge=1.-.55*smoothstep(.45,.85,length(u-.5));
      if(mode<1.5){// the tube also brings out edges, so that a dark vehicle stands out from the ground
        float around=0.;for(int i=0;i<8;i++){float q=float(i)*.785398;around+=dot(texture2D(a,u+vec2(cos(q),sin(q))*px*5.).rgb,vec3(.2126,.7152,.0722));}
        float v=max(0.,l*2.2/(1.+l*3.2)+clamp(l-around/8.,-.2,.2)*2.2)+.008;
        // people and vehicles come up brighter, or they would be lost against dark ground
        if(texture2D(w,u).r>.02)v=.62+l*2.5;v*=1.+n*.45;float mark=texture2D(w,u).g;gl_FragColor=vec4(vec3(.22,1.,.30)*max(0.,v)*edge+vec3(.75,1.,.8)*mark*1.3,1.);}
      else{float ground=.018+.13*sqrt(min(l,.5)),fire=smoothstep(1.2,3.5,l),h=texture2D(w,u).r;float v=max(mix(ground,h*(.72+1.1*sqrt(min(l,.3))),step(.02,h)),fire*1.5);gl_FragColor=vec4(vec3(max(0.,v+n*.012))*edge,1.);}}`}));
  const pass=new Pass();pass.enabled=false;pass.setSize=(w,h)=>{mask.setSize(w,h);U.uPx.value.set(1/w,1/h)};
  let mode=0,T=0;const old=new THREE.Color();
  pass.render=(r,write,read,dt=0)=>{const L=show.material.uniforms;T=(T+dt)%10;L.t.value=T;L.a.value=read.texture;L.mode.value=mode;
    {U.tDeep.value=deep();const k=r.getClearAlpha(),auto=r.shadowMap.needsUpdate,sm=r.autoClear,layers=camera.layers.mask,back=scene.background;r.getClearColor(old);r.shadowMap.needsUpdate=false;scene.background=null;
      r.setRenderTarget(mask);r.setClearColor(0,1);r.clear();r.autoClear=false;
      for(const n of Object.values(WARM)){camera.layers.set(n);scene.overrideMaterial=mats[n];r.render(scene,camera)}
      spots.material.uniforms.uH.value=mask.height;if(count)r.render(alone,camera);
      // back on the usual layers, or the camera would pass over the points and lines
      if(mode===1){camera.layers.mask=layers;over.uniforms.uH.value=mask.height;r.render(ir,camera)}
      scene.overrideMaterial=null;scene.background=back;camera.layers.mask=layers;r.autoClear=sm;r.setClearColor(old,k);r.shadowMap.needsUpdate=auto}
    r.setRenderTarget(write);show.render(r)};
  return{pass,
    get mode(){return['','night','thermal'][mode]},
    set(name){mode=name==='night'?1:name==='thermal'?2:0;pass.enabled=mode>0},
    // lasers, strobes and chem lites: see core/game/ir-marks.js
    marks(list){const d=Math.min(DOTS,list.dots.length),b=Math.min(BEAMS,list.beams.length);
      for(let i=0;i<d;i++){const s=list.dots[i];fill(dots,i,[s.x,s.y,s.z],[s.size,s.glow,s.least,s.near])}
      for(let i=0;i<b;i++){const s=list.beams[i];fill(beams,i*2,s.from,[0,.2,0,.3]);fill(beams,i*2+1,s.to,[0,.07,0,.3])}
      sent(dots,d);sent(beams,b*2)},
    // hot spots: [{x,y,z,r: metres across, heat: 0 to 1}]
    spots(list){count=Math.min(MOST,list.length);for(let i=0;i<count;i++){const s=list[i];at.set([s.x,s.y,s.z],i*3);how.set([s.r,s.heat],i*2)}g.setDrawRange(0,count);g.attributes.position.needsUpdate=true;g.attributes.how.needsUpdate=true}}}
