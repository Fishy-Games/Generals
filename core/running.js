// Running gear shared by every vehicle on tracks or wheels: the track loop, wheels that turn, and how far each one rolls.
//
// Wheels of one type share one shape, so 14 road wheels cost one mesh to store and one instanced draw in a large battle.
// A track is one mesh with one stored shape change (a morph target called "roll") in which every link sits where the next
// link was. Running it from 0 to 1 and starting again rolls the track for ever. Every engine supports that.
import * as THREE from 'three';

// circles: [x, y, radius] of the sprocket, idler and road wheels. Returns evenly spaced links [x, y, angle] and their exact pitch
export function trackLoop(circles,{gap=.05,pitch=.182,sag=.045,sagAbove=1,sagWithin=3}={}){
  const pts=[];for(const[x,y,r]of circles)for(let i=0;i<72;i++){const a=i/72*6.283;pts.push([x+Math.cos(a)*(r+gap),y+Math.sin(a)*(r+gap)])}
  pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const half=ps=>{const o=[];for(const p of ps){while(o.length>1&&cr(o.at(-2),o.at(-1),p)<=0)o.pop();o.push(p)}o.pop();return o};
  const hull=[...half(pts),...half([...pts].reverse())],n=hull.length,links=[];let L=0;const seg=hull.map((p,i)=>{const q=hull[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]);L+=l;return l});
  const N=Math.round(L/pitch);let i=0,acc=0;
  for(let k=0;k<N;k++){const d=k/N*L;while(acc+seg[i]<d){acc+=seg[i];i++}const p=hull[i],q=hull[(i+1)%n],t=(d-acc)/seg[i];let x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;
    if(y>sagAbove&&Math.abs(x)<sagWithin)y-=sag*Math.abs(Math.sin((x+sagWithin)*2.05));links.push([x,y,Math.atan2(q[1]-p[1],q[0]-p[0])])}
  return{links,pitch:L/N}}

// draw(b) builds one link at the origin, ground side down. z is the centre of the track
export function trackGeometry(b,loop,z,draw){
  for(const[x,y,a]of loop.links){b.at(x,y,z,0,0,a);draw(b);b.pop()}
  const g=b.geometry(),N=loop.links.length,shift=a=>{const s=a.array,n=s.length,k=n/N,o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=s[(i-k+n)%n]-s[i];return new THREE.BufferAttribute(o,3)};
  g.morphAttributes.position=[shift(g.attributes.position)];g.morphAttributes.position[0].name='roll';g.morphAttributes.normal=[shift(g.attributes.normal)];g.morphTargetsRelative=true;return g}

// Mounts shared shapes on both sides. Shapes are modelled on the right, in place, so the paint shader still sees true heights.
export class RunningGear{
  constructor(root,mat,z){Object.assign(this,{root,mat,z,wheels:[],tracks:[]})}
  mesh(g,name){const m=new THREE.Mesh(g,this.mat);m.name=name;m.castShadow=m.receiveShadow=true;return m}
  // geo is modelled at x = 0 and height y. radius is the rolling radius. steer: most degrees this axle turns to steer, for vehicles without tracks
  wheel(geo,name,x,y,radius,{steer=0}={}){for(const s of[1,-1]){const axle=new THREE.Group(),m=this.mesh(geo,`${name}_${s>0?'right':'left'}_mesh`);axle.name=`${name}_${s>0?'right':'left'}`;axle.position.set(x,y,s*this.z);
      if(s<0)m.rotation.y=Math.PI;m.position.set(0,-y,-s*this.z);axle.add(m);let hub;if(steer){hub=new THREE.Group();hub.name=axle.name+'_steer';hub.position.copy(axle.position);axle.position.set(0,0,0);hub.add(axle);this.root.add(hub)}else this.root.add(axle);
      this.wheels.push({node:axle,side:s>0?'right':'left',radius,...(hub?{steerNode:hub,steer}:{})})}}
  track(geo,pitch){for(const s of[1,-1]){const m=this.mesh(geo,`track_${s>0?'right':'left'}`);if(s<0)m.position.z=-2*this.z;this.root.add(m);this.tracks.push({node:m,side:s>0?'right':'left',pitch})}}
}
// metres each side has travelled forward since the start. turn: steering from -1 (right) to 1 (left)
export function roll(gear,left,right,turn=0){
  for(const w of gear.wheels){w.node.rotation.z=-(w.side==='left'?left:right)/w.radius;if(w.steerNode)w.steerNode.rotation.y=turn*w.steer*Math.PI/180}
  for(const t of gear.tracks){const p=(t.side==='left'?left:right)/t.pitch;t.node.morphTargetInfluences[0]=p-Math.floor(p)}}
