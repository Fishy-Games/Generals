// What the wrecks of all tracked vehicles share, so that a wreck.js holds only what is particular to its vehicle: shell craters, the burnt
// running gear with one track thrown off, and what lies about. The tools underneath (carve, bend, burn) are in wreck.js
import * as THREE from 'three';
import {MAT} from './parts.js';
import {coatMat} from './coat.js';
import {Surfaced as Builder} from './surface.js';
import {burn,heap,lump,scrap,noise,rough,step,dice,BURNT,SOOTY} from './wreck.js';
const {max,min,hypot,sin,cos,PI}=Math,{steel:STEEL,fitting:DARK,hole:HOLE}=MAT;
export const shape=f=>{const b=new Builder();f(b);return b.geometry()};
export const ball=(x,y,z,cx,cy,cz,r)=>hypot(x-cx,y-cy,z-cz)-r;
// a struck spot: a ragged crater of bare, melted steel. It opens along +x until it is turned
export const crater=(b,x,y,z,ry,r,seed,rx=0)=>{const R=dice(seed);b.at(x,y,z,rx,ry,0);b.lathe([[-.05,0],[-.045,r*.35],[.0,r*.62],[.030,r*.80],[.012,r*1.15],[.0,r*1.35]],15,STEEL,[HOLE,DARK,STEEL,STEEL,DARK]);
  for(let i=0;i<9;i++){const a=i*.7+R(),d=r*(1.3+R()*1.6);b.at(.004,cos(a)*d,sin(a)*d,a).box(0,0,0,.008,.012+R()*.03,.01+R()*.02,.002,STEEL).pop()}b.pop()};
export const mesh=(g,m,name)=>{const o=new THREE.Mesh(g,m);o.name=name;o.castShadow=o.receiveShadow=true;return o};
// torn sheet is thin, so its back is drawn too. dust: a burnt-out hull is too dark for its old coat of road dust
export const sheet=(meta,dust)=>{const m=coatMat(dust===undefined?meta:{...meta,dust});if(dust!==undefined)m.userData.dust=dust;m.side=THREE.DoubleSide;return m};
// numbers and signs burn off
export const unmarked=root=>{const gone=[];root.traverse(m=>{if(m.isMesh&&m.material.map)gone.push(m)});gone.forEach(m=>m.removeFromParent())};
// one burnt copy of each shape, so equal parts still share it
const done=new WeakMap();
export const burnt=g=>{let o=done.get(g);if(!o){o=burn(g,(x,y,z)=>.86+.3*(rough(x,y,z,.6)-.5));done.set(g,o)}return o};

// everything but a turret that lies elsewhere goes into one body, which sinks where the track is gone.
// side: 'left' or 'right', lost: the numbers of the road wheels that are gone on that side, lean: how far it tips over
export function sunk(u,{side,lost,lean=.045,nose=-.006,keep=[]}){
  const s=side==='left'?-1:1,ZC=u.running.z,body=new THREE.Group();body.name='hull';for(const c of[...u.root.children])if(!keep.includes(c))body.add(c);u.root.add(body);
  for(const w of u.running.wheels){const m=w.node.children[0];m.geometry=burnt(m.geometry);if(w.side===side&&w.node.name.startsWith('road')){w.node.position.y+=.045+.05*noise(w.node.position.x*3,1,1,1);w.node.rotation.x=.05*(noise(w.node.position.x*5,4,2,1)-.5)}}
  const gone=[...lost.map(n=>`road_wheel_${n}_${side}`),'track_'+side];[...body.children].filter(o=>gone.includes(o.name)).forEach(o=>body.remove(o));
  for(const t of u.running.tracks)t.node.geometry=burnt(t.node.geometry);
  body.rotation.x=s*lean;body.position.y=-ZC*sin(lean);body.rotation.z=nose;return body}

// what lies about: the thrown track, scraps and lumps, a wheel, and a stain of ash. link: draws one track link
export function strewn(u,mat,{side,link,seed,size:[L,W],pitch=.16,links=20,start=[3.4,1.65],bits=46,more=()=>{}}){
  const s=side==='left'?-1:1,ZC=u.running.z;
  u.root.add(mesh(burn(shape(b=>{const R=dice(seed);let x=start[0],z=s*start[1],a=s<0?-PI*.97:PI*.97;
    for(let i=0;i<links;i++){const lift=.055+.10*max(0,sin(i*.42))**6;b.at(x,lift,z,0,a,0);b.at(0,0,0,(R()-.5)*.10,0,(R()-.5)*.12);link(b);b.pop();b.pop();x+=cos(a)*pitch;z-=sin(a)*pitch;a+=s*.055*sin(i*.19)}
    for(let i=0;i<bits;i++){const t=R()*2*PI,d=1.0+R()*1.5,k=.05+R()*.12,X=cos(t)*(L+d*.6),Z=sin(t)*(W+d);R()<.5?lump(b,X,k*.25,Z,k*1.5,SOOTY,R):scrap(b,X,.04+k*.2,Z,k*2.6,k*1.8,BURNT,R,R()*.4,R()*6,R()*.4,.3)}
    more(b,R)}),(x,y,z)=>.55+.6*(rough(x,y,z,.8)-.4)),mat,'debris'));
  const ash=mesh(shape(b=>heap(b,-L-1.6,L+1.1,-W-1.9,W+1.5,.0,(x,z)=>{const d=hypot(x/(L+.9),z/(W+1.1))+(rough(x,3,z,1.4)-.5)*.75;return .055*step(1.0,.55,d)},{...SOOTY,c:[.040,.033,.027]},.28)),mat,'ash');ash.castShadow=false;u.root.add(ash);
  u.root.traverse(o=>{if(o.isMesh)o.material=mat})}
// a road wheel lying on its side at x, z. y: how high the axle of the drawn wheel is
export function wheelOff(u,mat,x,z,tip=.14){const w=u.running.wheels.find(w=>w.node.name.startsWith('road')),g=w.node.children[0].geometry;g.computeBoundingBox();const b=g.boundingBox,m=mesh(burnt(g).clone().translate(0,-(b.min.y+b.max.y)/2,-(b.min.z+b.max.z)/2),mat,'lost_wheel');m.position.set(x,.17,z);m.rotation.set(-PI/2+tip,0,.3);u.root.add(m)}
export const hot=(a,b=1,size=1.3)=>(x,y,z)=>min(1,a+b*(rough(x,y,z,size)-.25));
