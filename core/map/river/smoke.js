// Thin columns of smoke over what still burns. Soft puffs that rise, spread and lean with the wind. They cast no shadow and hide nothing that matters
import * as THREE from 'three';
import {U,initNoise} from '../../world.js';
import {SMOKE} from './dress.js';
import {height} from './land.js';
import {NIGHT} from './dark.js';
export async function add({low,uT=U.uT}){if(!U.uN.value)initNoise(512);const n=low?24:46,q=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
  const A=[],B=[];for(const s of SMOKE)for(let i=0;i<n;i++){A.push(s.x,height(s.x,s.z)+1,s.z,s.h);B.push(i/n,(i*.618)%1)}g.setAttribute('aAt',new THREE.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('aSeed',new THREE.InstancedBufferAttribute(new Float32Array(B),2));g.instanceCount=B.length/2;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT,uN:U.uN,uNight:NIGHT},vertexShader:`attribute vec4 aAt;attribute vec2 aSeed;uniform float uT;varying vec2 q;varying float a;varying vec2 sd;
    void main(){a=fract(aSeed.x+uT*.018);sd=aSeed;q=uv*2.-1.;float rise=pow(a,.8)*aAt.w,big=2.6+24.*pow(a,.9);vec3 c=aAt.xyz+vec3(rise*.42+sin(aSeed.y*40.)*big*.12,rise,rise*.2+cos(aSeed.y*57.)*big*.12);vec4 p=viewMatrix*vec4(c,1.);p.xy+=position.xy*big;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform sampler2D uN;uniform float uT,uNight;varying vec2 q;varying float a;varying vec2 sd;void main(){float r=length(q);if(r>1.)discard;float n=texture2D(uN,q*.13+sd*7.+vec2(0.,-uT*.004)).r*.65+texture2D(uN,q*.34+sd*3.).g*.35;float d=(1.-smoothstep(.25,1.,r+(n-.5)*.9))*smoothstep(0.,.05,a)*pow(1.-a,.8)*.95;vec3 c=mix(vec3(.030,.026,.023),vec3(.30,.25,.20),smoothstep(0.,.8,a))*(.75+.7*n);gl_FragColor=vec4(c*(1.-.88*uNight),d);}`});
  const o=new THREE.Mesh(g,m);o.name='smoke';o.frustumCulled=false;o.renderOrder=5;
  // passes that redraw everything in one flat material would see the puffs as solid sheets, so they sit those out
  const all=g.instanceCount;o.onBeforeRender=(r,s)=>{g.instanceCount=s.overrideMaterial?0:all};o.onAfterRender=()=>{g.instanceCount=all};
  const G=new THREE.Group();G.add(o);G.userData.stats={triangles:all*2,drawCalls:1};return G}
