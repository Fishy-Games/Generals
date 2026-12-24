// The bridge, and the supply points and oil derricks of one match. userData.deal(n) sets out another match without building anything again.
// The supply point and the derrick are stand-ins until the real ones in TODO.md are made
import * as THREE from 'three';
import {Pile,textures,material,geometry,stone,steel,sheet,wood,rusty,plain,line,TAR,ROUGH} from '../la/structures-geo.js';
import {container,beam,PIVOT} from '../la/structures-places.js';
import {BRIDGE,EAST,deck,height,riverAt} from './land.js';
import {deal} from './economy.js';
const CON=stone('#a59b89',.3),PALE=stone('#b3a894',.35),UNDER=stone('#8d8373',.4,.7),IRON=rusty('#694531'),GREY=steel('#7b766d',.55),BODY=steel('#5f6a5c',.6),WEAK=steel('#8d6b3c',.7),TIMBER=wood('#7d6a4e'),CANVAS=plain(ROUGH,'#8a7d5e',.2);
// built along +x, which is the way from one base to the other
function bridge(P){const w=BRIDGE.wide/2,n=12,X=i=>-BRIDGE.half+2*BRIDGE.half*i/n,row=(z,h)=>[...Array(n+1)].map((_,i)=>[X(i),deck(X(i))+h,z]);P.ground=height(0,0);
  P.strip(row(-w+.5,0),row(w-.5,0),TAR);P.strip(row(w,-.9),row(-w,-.9),UNDER);
  for(const e of[-1,1]){const z=e*w,a=z-e*.5,side=(p,q,L)=>e>0?P.strip(p,q,L):P.strip(q,p,L);side(row(a,.95),row(a,0),PALE);side(row(z,.95),row(z,-.9),PALE);side(row(a,.95),row(z,.95),CON);for(const q of[-1,1]){const x=q*BRIDGE.half;P.bx(x,deck(x)-2.4,z-e*.25,1.1,3.7,.8,CON)}}
  for(const o of[-.16,.16])P.strip(row(o-.06,.012),row(o+.06,.012),line(TAR,'#d8d0bd',.6));
  for(const z of[-w+1,-w/3,w/3,w-1])P.bar([-BRIDGE.half,deck(-BRIDGE.half)-1.5,z],[BRIDGE.half,deck(BRIDGE.half)-1.5,z],.5,1.3,UNDER);
  for(const x of[-13,13]){const g=height(...[(x)*Math.SQRT1_2,-(x)*Math.SQRT1_2])-1.2,top=deck(x)-2.1;P.bx(x,g,0,1.5,top-g,BRIDGE.wide-3,CON);P.bx(x,top-.5,0,2.2,.6,BRIDGE.wide-1,CON);P.bx(x,g,0,3,1.7,BRIDGE.wide-1,PALE)}
  for(const e of[-1,1])P.bx(e*(BRIDGE.half-1),deck(e*BRIDGE.half)-8.6,0,3.4,7.6,BRIDGE.wide,CON)}
const crate=(P,x,z,yaw,w,h,d,L,y=0)=>P.put(x,y,z,yaw,P=>{P.bx(0,0,0,w+.1,.14,d+.1,TIMBER);P.bx(0,.14,0,w,h,d,L,'',.03);for(const e of[-1,1])P.bx(e*w*.32,.14,0,.07,h+.02,d+.03,TIMBER)});
// supply point: containers round a yard with one side open for a truck
function supply(P){P.ground=0;P.bx(0,-.5,0,21,.56,17,plain(ROUGH,'#80735f',.5));const c=(x,z,y,yaw,colour,wear)=>P.put(x,y+.07,z,yaw,P=>container(P,6.06,sheet(colour,wear),true));
  c(-6.4,-5.6,0,.03,'#6f4a3e',.6);c(-6.3,-5.6,2.6,-.02,'#8a7f66',.4);c(.4,-5.8,0,-.04,'#84725a',.5);c(.3,-3.1,0,.02,'#646a58',.5);c(-7.8,1,0,1.58,'#5a656a',.5);c(-7.8,1,2.6,1.55,'#6f4a3e',.5);
  crate(P,-3.8,2.6,.1,1.6,1.3,1.2,CANVAS);crate(P,-3.7,2.7,.25,1.2,.9,1,wood('#8a7452'),1.46);crate(P,-3.6,4.6,-.2,1.5,1.1,1.2,wood('#8a7452'));crate(P,-1.6,3.2,.4,1.2,.9,1.2,wood('#77674b'));crate(P,6.2,-5.2,.2,1.7,1.4,1.4,CANVAS);crate(P,6.4,-3,-.1,1.3,1.1,1.2,wood('#8a7452'));crate(P,-1.9,5.6,.05,1.8,1,1.3,CANVAS);
  for(let i=0;i<7;i++)P.cyl(8.2+(i%2)*.7,.06,-1.4+i*.58,.29,.88,12,i%3?steel('#5b6a6b'):IRON);
  // netting on poles over the crates
  const top=(u,v)=>[-6+u*7.4,3.3+.5*Math.sin(u*3.1)-.45*Math.sin(v*3.1)*(.6+.4*Math.sin(u*9)),1+v*6.6];for(let i=0;i<5;i++){const a=[],b=[];for(let j=0;j<=6;j++){a.push(top(i/5,j/6));b.push(top((i+1)/5,j/6))}P.strip(b,a,CANVAS);P.strip(a.map(p=>[p[0],p[1]-.02,p[2]]),b.map(p=>[p[0],p[1]-.02,p[2]]),CANVAS)}
  for(const[u,v]of[[0,0],[1,0],[0,1],[1,1],[.5,1]]){const p=top(u,v);P.rod([p[0],0,p[2]],p,.05,6,GREY)}}
// derrick: a pump, its tank and a bare flagpole. The beam is separate, because it rocks
function derrick(P){P.ground=0;P.bx(-.6,-.6,0,10.6,.95,3,CON);for(const s of[-1,1]){P.bx(-.6,.35,s*.85,10,.3,.22,IRON);P.bar([1.5,.5,s*1.05],[.05,PIVOT-.35,s*.3],.2,.24,BODY);P.bar([-1.4,.5,s*1.05],[-.05,PIVOT-.35,s*.3],.2,.24,BODY);P.bar([.85,2.4,s*.8],[-.8,2.4,s*.8],.12,.14,BODY);P.tube([[-3.3,1.7,s*.62],[-3.3,1.7,s*.95]],1.25,14,WEAK)}
  P.bx(0,PIVOT-.45,0,.5,.4,1,IRON);P.bx(-3.3,.6,0,1.5,1.5,.9,BODY);P.bx(-5.2,.6,0,1.1,.9,.8,GREY);P.tube([[4.55,-.6,0],[4.55,1.3,0]],.22,8,IRON);P.bx(4.55,.9,0,.6,.25,.6,IRON);P.tube([[4.55,1.3,0],[4.55,2,0]],.08,6,GREY);
  P.tube([[4.55,.7,.2],[4.55,.7,4.6],[.6,.7,6]],.08,6,IRON,false);P.cyl(-1.4,-.4,6,2.35,.7,18,CON);P.cyl(-1.4,.3,6,2,3.4,20,steel('#8d8778',.6),false);P.cone(-1.4,3.7,6,2.05,.45,20,steel('#8d8778',.6));P.rod([6.5,-.5,-3.4],[6.5,8,-3.4],.06,8,GREY);P.bx(6.5,-.4,-3.4,.8,.6,.8,CON)}
export async function add(ctx){const{low=false,base,match=1}=ctx,solid=material(await textures(base,low)),G=new THREE.Group(),made=f=>{const P=new Pile();f(P);return geometry(P)};
  const b=new THREE.Mesh(made(bridge),solid);b.name='bridge';b.rotation.y=EAST;b.castShadow=b.receiveShadow=true;G.add(b);
  const many=(name,f,n)=>{const m=new THREE.InstancedMesh(made(f),solid,n);m.name=name;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;G.add(m);return m},S=many('supply points',supply,20),D=many('derricks',derrick,12),B=many('derrick beams',P=>beam(P,true),12);
  let oil=[];const rock=t=>oil.forEach((p,i)=>B.setMatrixAt(i,new THREE.Matrix4().compose(new THREE.Vector3(p.x,p.y+PIVOT,p.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,p.turn,.2*Math.sin(t*1.1+(i>>1)*1.7),'YXZ')),new THREE.Vector3(1,1,1))));
  G.userData.deal=n=>{const all=deal(n).map(p=>({...p,y:height(p.x,p.z)})),at=p=>new THREE.Matrix4().makeRotationY(p.turn).setPosition(p.x,p.y,p.z);oil=all.filter(p=>p.kind==='oil');const sup=all.filter(p=>p.kind!=='oil');sup.forEach((p,i)=>S.setMatrixAt(i,at(p)));oil.forEach((p,i)=>D.setMatrixAt(i,at(p)));S.count=sup.length;D.count=B.count=oil.length;rock(0);for(const m of[S,D,B])m.instanceMatrix.needsUpdate=true;return G.userData.sites=all};
  G.userData.deal(match);G.userData.update=()=>{rock(ctx.uT?.value||0);B.instanceMatrix.needsUpdate=true};
  const t=m=>m.geometry.index.count/3*(m.count??1);G.userData.stats={triangles:G.children.reduce((n,m)=>n+t(m),0),drawCalls:4};return G}
