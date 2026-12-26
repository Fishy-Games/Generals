// What the wrecks of all wheeled vehicles share: tyres that burnt off, bullet holes, windows that are gone, and what lies about.
// The tools underneath (carve, bend, burn) are in wreck.js, and the craters and the ash in wreck-tracked.js
import * as THREE from 'three';
import {MAT} from './parts.js';
import {burn,carve,scrap,lump,rough,noise,step,dice,BURNT,SOOTY} from './wreck.js';
import {burnt,shape,mesh} from './wreck-tracked.js';
export {shape,ball,crater,mesh,sheet,unmarked,burnt,strewn,hot} from './wreck-tracked.js';
const {hypot,sin,cos,PI,abs,min,max}=Math,{steel:STEEL,hole:HOLE}=MAT;
// a size for finer(): fine inside a ball, and for every long triangle that reaches into it
export const round=(...balls)=>(x,y,z,m)=>{let s=9;for(const[cx,cy,cz,r,size]of balls)if(hypot(x-cx,y-cy,z-cz)<r+m*.45)s=min(s,size);return s};
// a burst of bullets across a wall that looks along +x until it is turned: n holes over w by h metres
export const pocks=(b,x,y,z,ry,n,w,h,seed,rx=0)=>{const R=dice(seed);b.at(x,y,z,rx,ry,0);for(let i=0;i<n;i++){const u=((i+R()*.8)/n-.5)*w,v=(R()-.5)*h,r=.010+R()*.009;b.at(0,v,u).lathe([[.001,0],[.002,r],[.006,r*1.7],[.0005,r*2.6]],7,STEEL,[HOLE,STEEL,STEEL]).pop()}b.pop()};
// windows that broke and fell out
export const unglazed=u=>{const gone=[];u.root.traverse(m=>{if(/glazing/.test(m.name))gone.push(m)});gone.forEach(m=>m.removeFromParent())};
// tyres are rubber: they burn away and the vehicle comes down on its rims. rim: how much of the wheel's radius is steel.
// lost: wheels that are gone, by name. keep: what stays where it is. Returns the body that has sunk
export function onRims(u,{rim=.62,lost=[],lean=0,nose=0,keep=[]}={}){
  const W=u.running.wheels[0],R=W.radius,down=R*(1-rim),body=new THREE.Group(),old=W.node.children[0].geometry,
    // a few black strands of the tyre's steel wire still hang on the rim
    g=burn(carve(old,(x,y)=>R*rim-hypot(x,y-R),.09,.0),(x,y,z)=>.80+.4*(rough(x,y,z,.4)-.4));
  body.name='hull';for(const c of[...u.root.children])if(!keep.includes(c))body.add(c);u.root.add(body);
  u.root.traverse(m=>{if(m.isMesh&&m.geometry===old)m.geometry=g});
  for(const w of u.running.wheels){if(lost.includes(w.node.name))w.node.removeFromParent();if(w.steerNode)w.steerNode.rotation.y=.20}
  body.position.y=-down-abs(sin(lean))*u.running.z*.5;body.rotation.x=lean;body.rotation.z=nose;return body}
// what is left of the tyres: grey ash and rings of wire round each rim
export function tyreAsh(u,b,R){for(const w of u.running.wheels){const p=(w.steerNode||w.node).position,s=w.side==='right'?1:-1;for(let i=0;i<5;i++)lump(b,p.x+(R()-.5)*.8,.02,s*u.running.z+(R()-.5)*.45,.16,SOOTY,R);
    for(let k=0;k<2;k++){const r=w.radius*(.45+R()*.3),q=[];for(let i=0;i<=16;i++){const a=i/16*5.2+R()*.1;q.push([p.x+cos(a)*r,.03+R()*.05,s*u.running.z+s*.10+sin(a)*r*.55])}b.tube(q,.007,BURNT,4,24)}}}
// a wheel with its tyre still on, lying on its side
export function wheelFlat(u,mat,x,z,geometry,tip=.10){geometry.computeBoundingBox();const b=geometry.boundingBox,m=mesh(burnt(geometry).clone().translate(0,-(b.min.y+b.max.y)/2,-(b.min.z+b.max.z)/2),mat,'lost_wheel');m.position.set(x,(b.max.z-b.min.z)/2-.03,z);m.rotation.set(-PI/2+tip,0,.3);u.root.add(m)}
// thin sheet buckles in the heat: a slow wave through everything, strongest up high and away from the frame
export const buckle=(amp,size,from,to)=>(x,y,z)=>{const k=amp*step(from,to,y);return[x+k*(noise(x,y,z,size)-.5),y-k*.6*noise(z+3,x,y,size),z+k*1.6*(noise(y+7,z,x,size)-.5)]};
