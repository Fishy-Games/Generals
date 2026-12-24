// Draws both armies while they move and fight. It reads the match and never changes it.
// Each kind of unit is drawn as many copies of a few shapes: hull, turret and rotors for vehicles, and a set of frozen running poses for soldiers.
// Close to the camera, the real unit stands in for the nearest vehicle of each kind.
import * as THREE from 'three';
import {UNITS} from '../../assets/index.js';
import {flatten,lighter,again,steady} from '../map/la/lighter.js';
import {roll} from '../running.js';
import {TYPES} from './rules.js';
import {alive,men,visible,wrap,facing} from './match.js';
const NEAR=46,MID=140,GONE=420,V=THREE.Vector3,M4=THREE.Matrix4,UP=new V(0,1,0);
const MOST={tank:[14000,3600],carrier:[12000,3200],air:[12000,3200],heli:[14000,3600],squad:[4200,700],rocket:[4200,700],centre:[26000,9000]};
const MEN=[[0,0],[-1.9,-2.2],[-2.3,2],[-4.4,-3.9],[-4.9,.5]],RUN=8,ROOM={vehicle:40,men:130}; // a loose wedge, the pictures in one running stride, and the most copies of one kind
const MARK=new THREE.Color('#ffffff'),BURNT=new THREE.Color('#1d1916');

// a vehicle in pieces that turn on their own: [{parts, pivot, axis, speed}]. Everything is kept in the unit's own space
function pieces(u,type){const nodes=[];if(u.turret&&type!=='heli')nodes.push({node:u.turret,turret:true,axis:UP});for(const r of u.rotors||[])nodes.push({node:r.node,axis:new V(+(r.axis==='x'),+(r.axis==='y'),+(r.axis==='z')),speed:r.speed,wide:r.diameter});
  u.root.updateMatrixWorld(true);const inv=u.root.matrixWorld.clone().invert(),out=[];for(const n of nodes)n.node.visible=false;out.push({parts:flatten(u.root)});for(const n of nodes)n.node.visible=true;
  for(const n of nodes){const m=inv.clone().multiply(n.node.matrixWorld),q=new THREE.Matrix3().getNormalMatrix(m),v=new V(),parts=flatten(n.node);for(const p of parts){const P=p.list.position,N=p.list.normal;for(let i=0;i<P.length;i+=3){v.set(P[i],P[i+1],P[i+2]).applyMatrix4(m);P[i]=v.x;P[i+1]=v.y;P[i+2]=v.z;v.set(N[i],N[i+1],N[i+2]).applyMatrix3(q).normalize();N[i]=v.x;N[i+1]=v.y;N[i+2]=v.z}}
    out.push({...n,parts,pivot:new V().setFromMatrixPosition(m)})}
  return out}
const tris=parts=>parts.reduce((n,p)=>n+p.list.position.length/9,0);

// The poses of one soldier. The shape is made lighter once, in the first pose. Every point then remembers which bones carry it, so the other poses cost almost nothing
function poses(u,clips,most){const mx=new THREE.AnimationMixer(u.root),set=(name,t)=>{mx.stopAllAction();const c=u.clips.find(c=>c.name===name);if(!c)return false;const a=mx.clipAction(c);a.reset().play();mx.setTime(Math.min(c.duration-1e-3,t*c.duration));u.root.updateMatrixWorld(true);u.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});return true};
  const first=clips[0];set(first[0],first[1]);const flat=flatten(u.root),near=lighter(flat,most[0]),far=lighter(again(near),most[1]),inv=u.root.matrixWorld.clone().invert(),v=new V(),n=new V(),grid=new Map(),cell=.035,key=(a,b,c)=>(a+512)*1048576+(b+512)*1024+c+512;
  const meshes=[];u.root.traverse(o=>{let p=o,on=true;for(;p;p=p.parent)if(!p.visible)on=false;if(on&&o.isMesh&&o.geometry.attributes.aP)meshes.push(o)});
  const bone=new M4(),sum=new M4(),carry=(o,i)=>{if(!o.isSkinnedMesh)return inv.clone().multiply(o.matrixWorld);const a=o.geometry.attributes,E=sum.elements.fill(0);for(let k=0;k<4;k++){const w=a.skinWeight.getComponent(i,k);if(!w)continue;const b=a.skinIndex.getComponent(i,k);bone.multiplyMatrices(o.skeleton.bones[b].matrixWorld,o.skeleton.boneInverses[b]);for(let e=0;e<16;e++)E[e]+=bone.elements[e]*w}return inv.clone().multiply(o.matrixWorld).multiply(o.bindMatrixInverse).multiply(sum).multiply(o.bindMatrix)};
  for(const o of meshes){const P=o.geometry.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);if(o.isSkinnedMesh)o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);const k=key(Math.round(v.x/cell),Math.round(v.y/cell),Math.round(v.z/cell));(grid.get(k)||grid.set(k,[]).get(k)).push([o,i,v.x,v.y,v.z])}}
  const levels=[near,far].map(made=>made.map(p=>{const P=p.geometry.attributes.position,N=p.geometry.attributes.normal,by=[];for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.round(x/cell),b=Math.round(y/cell),c=Math.round(z/cell);let best=null,d=1e9;for(let r=0;r<5&&(!best||r<2);r++)for(let e=-r;e<=r;e++)for(let f=-r;f<=r;f++)for(let g=-r;g<=r;g++){if(Math.max(Math.abs(e),Math.abs(f),Math.abs(g))!==r)continue;for(const s of grid.get(key(a+e,b+f,c+g))||[]){const q=(s[2]-x)**2+(s[3]-y)**2+(s[4]-z)**2;if(q<d){d=q;best=s}}}
      const back=(best?carry(best[0],best[1]):new M4()).invert();by.push({s:best,p:v.set(x,y,z).applyMatrix4(back).toArray(),n:n.set(N.getX(i),N.getY(i),N.getZ(i)).transformDirection(back).toArray()})}return{p,by}}));
  // one set of shapes for each pose
  return clips.map(([name,t],c)=>{if(c)set(name,t);return levels.map(l=>l.map(({p,by})=>{if(!c)return{material:p.material,geometry:p.geometry};const g=new THREE.BufferGeometry(),P=new Float32Array(by.length*3),N=new Float32Array(by.length*3),seen=new Map();
      by.forEach((b,i)=>{if(!b.s){P.set(b.p,i*3);N.set(b.n,i*3);return}const id=b.s[0].id*1e6+b.s[1];let m=seen.get(id);if(!m)seen.set(id,m=carry(b.s[0],b.s[1]));v.fromArray(b.p).applyMatrix4(m).toArray(P,i*3);n.fromArray(b.n).transformDirection(m).toArray(N,i*3)});
      g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',p.geometry.attributes.color);g.setAttribute('aP',p.geometry.attributes.aP);g.setIndex(p.geometry.index);return{material:p.material,geometry:g}}))})}

export function makeArmy({scene,low,ground,say=()=>{}}){
  const G=new THREE.Group(),kinds=new Map(),eye=new V(),view=new THREE.Frustum(),P=new M4(),ball=new THREE.Sphere();G.name='army';scene.add(G);
  const copies=(made,room,far)=>made.map(p=>{const m=new THREE.InstancedMesh(p.geometry,p.material,room);m.count=0;m.visible=false;m.castShadow=!low||!far;m.receiveShadow=true;m.frustumCulled=false;m.setColorAt(0,MARK);G.add(m);return m});
  // brings one kind of unit for one side
  async function bring(type,side){const id=type+side;if(kinds.has(id))return;const T=TYPES[type],K={type,side,ready:false,men:[],pieces:null,at:0};kinds.set(id,K);
    const unit=await UNITS[T.ids[side]](),scale=low?[.45,.6]:[1,1],most=MOST[type].map((n,i)=>n*scale[i]),calm=u=>u.root.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(steady)});
    if(T.men){const roles=(unit.meta.roles||['']).filter((r,i,a)=>a.indexOf(r)===i);for(const r of roles){const n=(unit.meta.roles||['']).indexOf(r)+1,u=n===1?unit.build():unit.build(n),gun=type==='rocket'&&n===1;for(const k of['launcher','rocket','tool','tripod'])if(u[k])u[k].visible=gun;calm(u);
        const names=u.clips.map(c=>c.name),aim=gun&&names.includes('rocket_aim')?'rocket_aim':'aim',list=[[aim,.3],...Array.from({length:RUN},(_,i)=>['run_forward',i/RUN]),['death',1]];
        const made=poses(u,list,most);K.men.push({poses:made.map(levels=>levels.map((l,i)=>copies(l,ROOM.men,i)))});await new Promise(r=>setTimeout(r))}
      K.muzzle=new V(.75,1.4,.1)}
    else{const u=unit.build();calm(u);const ps=pieces(u,type),all=ps.reduce((n,p)=>n+tris(p.parts),0);u.root.updateMatrixWorld(true);K.muzzle=u.muzzle?new V().setFromMatrixPosition(u.muzzle.matrixWorld):new V(0,6,0);
      K.pieces=ps.map((p,k)=>{let parts=p.parts;const share=p.speed?.08:k?.36:ps.some(q=>q.turret)?.64:.8;return{...p,parts:null,levels:most.map((n,i)=>{const made=lighter(parts,Math.max(p.speed?260:120,n*share));parts=again(made);return copies(made,ROOM.vehicle,i)})}});
      // a turning rotor is mostly a blur
      for(const p of K.pieces)if(p.speed){const g=new THREE.CircleGeometry(p.wide/2,40);if(p.axis.y)g.rotateX(-Math.PI/2);g.translate(p.pivot.x,p.pivot.y,p.pivot.z);p.blur=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:'#2a2620',transparent:true,opacity:.17,fog:false,side:THREE.DoubleSide,depthWrite:false}),ROOM.vehicle);p.blur.count=0;p.blur.frustumCulled=false;p.blur.renderOrder=4;const all=p.blur;all.onBeforeRender=(r,s)=>{if(s.overrideMaterial)all.count=0};G.add(all)}
      // the real one, for whichever is closest to the camera. Phones keep the lighter copy
      if(!low){K.full=u;u.root.visible=false;u.root.matrixAutoUpdate=false;u.root.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});G.add(u.root)}}
    K.ready=true}
  const ready=(async()=>{for(const type of['tank','squad','carrier','centre','air','heli','rocket'])for(const side of[0,1]){try{await bring(type,side)}catch(e){console.warn('unit left out:',type,side,e);say('Some units did not load')}await new Promise(r=>setTimeout(r,20))}})();

  let match=null,looks=new Map(),dead=[],time=0;
  const bind=m=>{match=m;looks=new Map();dead=[];for(const u of m.units){u.px=u.x;u.pz=u.z;u.pturn=u.turn;u.paim=u.aim}};
  // before each step of the match: remember where everything was, to draw smoothly in between
  const remember=()=>{for(const u of match.units){u.px=u.x;u.pz=u.z;u.pturn=u.turn;u.paim=u.aim}};
  const A=new M4(),B=new M4(),C=new M4(),X=new V(),Y=new V(),Z=new V(),pos=new V();
  // stands a vehicle on the slope under it
  function stand(l,x,z,turn,half,wide){const c=Math.cos(turn),s=Math.sin(turn),f=ground(x+c*half,z-s*half),b=ground(x-c*half,z+s*half),r=ground(x+s*wide,z+c*wide),q=ground(x-s*wide,z-c*wide);X.set(c,(f-b)/(2*half),-s).normalize();Z.set(s,(r-q)/(2*wide),c).normalize();Y.crossVectors(Z,X).normalize();Z.crossVectors(X,Y);return l.makeBasis(X,Y,Z).setPosition(x,(f+b+r+q)/4,z)}
  const lookOf=u=>{let l=looks.get(u.id);if(!l){l={m:new M4(),x:NaN,men:null,run:0,spin:0,up:0};looks.set(u.id,l)}return l};

  function update(camera,dt,part,side){if(!match)return false;time+=dt;eye.setFromMatrixPosition(camera.matrixWorld);view.setFromProjectionMatrix(P.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));let moving=false;
    for(const K of kinds.values()){K.close=null;K.cd=NEAR;const zero=ls=>ls.forEach(l=>l.forEach(m=>m.count=0));if(!K.ready)continue;K.pieces?.forEach(p=>{zero(p.levels);if(p.blur)p.blur.count=0});K.men.forEach(k=>k.poses.forEach(zero))}
    const put=(ms,m,tint)=>{for(const i of ms){if(i.count>=i.instanceMatrix.count)continue;i.setMatrixAt(i.count,m);i.setColorAt(i.count,tint);i.count++}};
    for(const u of match.units){const T=TYPES[u.type],K=kinds.get(u.type+u.side),l=lookOf(u),on=alive(u),gone=!on&&match.t-u.died>75&&!T.house;
      const x=l.X=u.px+(u.x-u.px)*part,z=l.Z=u.pz+(u.z-u.pz)*part,turn=l.turn=u.pturn+wrap(u.turn-u.pturn)*part,aim=l.aim=u.paim+wrap(u.aim-u.paim)*part;if(l.gy===undefined||x!==l.gx||z!==l.gz){l.gx=x;l.gz=z;l.gy=ground(x,z)}
      const want=T.height?on?u.alt+Math.sin(time*.9+u.id)*.5:.6:0;l.up=l.up===undefined||l.first===undefined?want:on?l.up+(want-l.up)*Math.min(1,dt*1.5):Math.max(want,l.up-dt*(l.fall=(l.fall||4)+dt*22));l.first=1;l.y=l.gy+l.up;
      l.seen=u.side===side||T.house||(on?visible(match,u,side):match.t-u.died<75);if(!K?.ready||!l.seen||gone){l.shown=false;continue}
      const d=l.d=Math.hypot(x-eye.x,l.y-eye.y,z-eye.z);ball.center.set(x,l.y+2,z);ball.radius=T.house?26:T.men?9:14;l.shown=d<(T.house?1500:GONE)&&view.intersectsSphere(ball);if(!l.shown){if(!T.men)continue}
      const lod=d<MID?0:1;
      if(T.men){// each soldier walks to his own place in the wedge, so a squad bends round corners
        const c=Math.cos(turn),s=Math.sin(turn),n=men(u);l.men||=MEN.slice(0,T.men).map(([a,b],i)=>({x:x+a*c+b*s,z:z-a*s+b*c,turn,go:0,run:i*.27}));
        l.men.forEach((k,i)=>{if(i>=n){if(!k.dead){k.dead=true;dead.push({K,i,x:k.x,z:k.z,turn:k.turn+(i%3-1)*.7,t:match.t});if(dead.length>90)dead.shift()}return}const[a,b]=MEN[i],gx=x+a*c+b*s,gz=z-a*s+b*c,dx=gx-k.x,dz=gz-k.z,far=Math.hypot(dx,dz),most=(T.speed*1.45)*dt;
          if(far>40){k.x=gx;k.z=gz}else if(far>.02){const q=Math.min(1,most/far,dt*4);k.x+=dx*q;k.z+=dz*q;const v=far*q/Math.max(dt,1e-3);k.go+=((v>.5?1:0)-k.go)*Math.min(1,dt*9);if(v>.5)k.turn+=wrap(facing(dx,dz)-k.turn)*Math.min(1,dt*8);k.run+=v*dt/2.35}else k.go*=1-Math.min(1,dt*9);
          if(k.go<.5)k.turn+=wrap((u.target?turn:turn+[0,.5,-.5,.9,-.8][i])-k.turn)*Math.min(1,dt*5);if(!l.shown)return;if(k.go>.1||u.speed)moving=true;
          const pose=k.go>.5?1+(((k.run%1)+1)%1*RUN|0):0;A.makeRotationY(k.turn).setPosition(k.x,ground(k.x,k.z)-.01,k.z);put(K.men[Math.min(i,K.men.length-1)].poses[pose][lod],A,MARK)});continue}
      if(on&&(u.speed||T.move==='air'))moving=true;l.run+=u.speed*dt;l.spin+=dt*(on?1:.25*Math.max(0,l.up)/20);
      if(T.move==='air'){const lean=u.speed/T.speed*.16;l.lean=(l.lean||0)+((on?lean:.3)-(l.lean||0))*Math.min(1,dt*2);if(!on&&l.up>.7){l.twist=(l.twist||0)+dt*3;moving=true}A.makeRotationY(turn+(l.twist||0)).multiply(B.makeRotationZ(-l.lean)).setPosition(x,l.y,z);l.m.copy(A)}
      else if(x!==l.x||z!==l.z||turn!==l.t){stand(l.m,x,z,turn,T.house?1:2.6,T.house?1:1.4);if(T.house)l.m.makeRotationY(turn).setPosition(x,l.gy,z);l.x=x;l.z=z;l.t=turn}
      if(K.full&&on&&d<K.cd){K.close=u;K.cd=d}l.lod=lod}
    for(const u of match.units){const T=TYPES[u.type],l=looks.get(u.id),K=kinds.get(u.type+u.side);if(T.men||!l.shown)continue;const on=alive(u),tint=on?MARK:BURNT;
      if(K.close===u){const f=K.full;f.root.matrix.copy(l.m);f.root.matrixWorldNeedsUpdate=true;if(f.turret&&T.turret)f.turret.rotation.y=wrap(l.aim-l.turn);if(f.running?.wheels)roll(f.running,l.run,l.run);for(const r of f.rotors||[])r.node.rotation[r.axis]=(r.rest||0)+l.spin*r.speed*.35;for(const p of K.pieces)if(p.blur)put([p.blur],l.m,MARK);continue}
      for(const p of K.pieces){let m=l.m;if(p.axis){const a=p.turret?wrap(l.aim-l.turn):l.spin*p.speed*.35;m=C.copy(l.m).multiply(B.makeTranslation(p.pivot.x,p.pivot.y,p.pivot.z)).multiply(A.makeRotationAxis(p.axis,a)).multiply(B.makeTranslation(-p.pivot.x,-p.pivot.y,-p.pivot.z))}
        put(p.levels[l.lod],m,tint);if(p.blur&&(on||l.up>1))put([p.blur],l.m,MARK)}}
    dead=dead.filter(k=>match.t-k.t<60);for(const k of dead){if(!k.K.ready)continue;const d=Math.hypot(k.x-eye.x,k.z-eye.z,eye.y-ground(k.x,k.z));if(d>GONE)continue;A.makeRotationY(k.turn).setPosition(k.x,ground(k.x,k.z)-.01,k.z);put(k.K.men[Math.min(k.i,k.K.men.length-1)].poses[RUN+1][d<MID?0:1],A,MARK)}
    let count=0;const done=m=>{m.visible=m.count>0;if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}count+=m.count};
    for(const K of kinds.values()){if(!K.ready)continue;if(K.full)K.full.root.visible=!!K.close;K.pieces?.forEach(p=>{p.levels.forEach(l=>l.forEach(done));if(p.blur)done(p.blur)});K.men.forEach(k=>k.poses.forEach(ls=>ls.forEach(l=>l.forEach(done))))}
    const changed=moving||count!==G.userData.count;G.userData.count=count;return changed}
  // where a unit's shot leaves from, and where its middle is
  const muzzle=(u,to)=>{const l=lookOf(u),K=kinds.get(u.type+u.side),q=(K?.muzzle||X.set(2,2,0)),T=TYPES[u.type],a=(T.turret?l.aim:l.turn)??u.turn;return to.set((l.X??u.x)+Math.cos(a)*q.x+Math.sin(a)*q.z,(l.y??ground(u.x,u.z))+q.y,(l.Z??u.z)-Math.sin(a)*q.x+Math.cos(a)*q.z)};
  const middle=(u,to)=>{const l=lookOf(u),T=TYPES[u.type];return to.set(l.X??u.x,(l.y??ground(u.x,u.z))+(T.house?5:T.men?1:T.height?2:1.4),l.Z??u.z)};
  return{group:G,ready,bind,remember,update,muzzle,middle,look:lookOf,kinds}}
