// The supply caches and oil wells, standing in the fixed places from land.js. The models are the ones in assets/neutral/.
// Far away lighter copies stand in for them. userData.show(list) says what each place looks like now: {left: 0 to 1, flag: -1, 0 or 1}
import * as THREE from 'three';
import {SITES,height} from './land.js';
import {flatten,lighter,again,steady} from '../la/lighter.js';
import {runPump} from '../../pump.js';
const MID=130,GONE=1700,POSES=12,FULL=[26000,5200];
export async function add({low}){const G=new THREE.Group(),eye=new THREE.Vector3(),view=new THREE.Frustum(),M=new THREE.Matrix4(),ball=new THREE.Sphere(),k=low?.42:1,kinds=[];
  for(const kind of['cache','well']){const all=SITES.map((s,i)=>({s,i})).filter(o=>o.s.kind===kind),u=(await import(kind==='cache'?'../../../assets/neutral/supply-point/unit.js':'../../../assets/neutral/oil-derrick/unit.js')).build(),find=n=>u.root.getObjectByName(n);
    u.root.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(steady)});for(const{s}of all)s.m=new THREE.Matrix4().makeRotationY(s.turn).setPosition(s.x,height(s.x,s.z)-.03,s.z);
    // one piece for what always stands there, and one for each thing that comes and goes
    const parts=[],moving=kind==='cache'?u.loads:['flag_usa','flag_russia','pump_jack'],only=n=>u.root.children.forEach(c=>c.visible=c.name===n),take=(share,when)=>{let p=flatten(u.root);parts.push({when,levels:FULL.map(n=>{const made=lighter(p,Math.max(140,n*k*share));p=again(made);return made.map(q=>{const m=new THREE.InstancedMesh(q.geometry,q.material,all.length);m.count=0;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;G.add(m);return m})})})};
    u.root.children.forEach(c=>c.visible=!moving.includes(c.name));take(kind==='cache'?.5:.55,()=>true);
    if(kind==='cache')u.loads.forEach((n,i)=>{only(n);take(.1,o=>o.left>.2*(4-i)+.001)});
    else{['flag_usa','flag_russia'].forEach((n,i)=>{only(n);take(.04,o=>o.flag===i)});only('pump_jack');for(let i=0;i<POSES;i++){runPump(u.pump,i/POSES*Math.PI*2);take(.3,(o,beat)=>beat===i)}}
    kinds.push({all,parts})}
  let state=SITES.map(()=>({left:1,flag:-1})),fresh=true,beat=0,began=performance.now(),old='';
  G.userData.show=list=>{const key=list.map(s=>Math.ceil(s.left*5-.005)+','+s.flag).join();if(key===old)return;old=key;state=list;fresh=true};
  G.userData.update=camera=>{eye.setFromMatrixPosition(camera.matrixWorld);view.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));const redraw=fresh;fresh=false;beat=Math.floor((performance.now()-began)/1000*.95/(2*Math.PI)*POSES);
    for(const{all,parts}of kinds){for(const p of parts)for(const l of p.levels)for(const m of l)m.count=0;
      for(const{s,i}of all){const y=s.m.elements[13],d=Math.hypot(s.x-eye.x,y-eye.y,s.z-eye.z);ball.center.set(s.x,y+3,s.z);ball.radius=30;if(d>GONE||!view.intersectsSphere(ball))continue;for(const p of parts)if(p.when(state[i],(beat+i*5)%POSES))for(const m of p.levels[d<MID?0:1])m.setMatrixAt(m.count++,s.m)}
      for(const p of parts)for(const l of p.levels)for(const m of l){m.visible=m.count>0;if(m.count)m.instanceMatrix.needsUpdate=true}}
    return redraw};
  G.userData.stats={triangles:0,drawCalls:0};return G}
