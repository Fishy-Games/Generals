// Units on the LA map, and the markers that take over from them when the camera pulls back.
// Near the camera the real unit stands there; further off a lighter copy; zoomed right out only its marker is left, which costs almost nothing to draw
import * as THREE from 'three';
import {UNITS} from '../../../assets/index.js';
import * as LAND from './land.js';
import * as LA from './forces.js';
import {flatten,lighter,again,steady} from './lighter.js';
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},MEN=[[0,0,0],[-1.9,-2.2,.1],[-2.3,2,-.14],[-4.4,-3.9,.22],[-4.9,.5,-.05]];
const NEAR=48,MID=135,GONE=345; // metres from the camera: full unit, lighter copy, lightest copy, then only the marker
// another map can lend its own units and heights as `army`
export async function add({low,army={}}){const {FORCES,TYPES,height}={...LA,height:LAND.height,...army};const G=new THREE.Group(),sets=[],eye=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0);let changed=false;
  // where every body stands: a squad is five men in a loose wedge
  for(const type in TYPES)for(const side of[0,1]){const T=TYPES[type],at=[];for(const f of FORCES)if(f.type===type&&f.side===side){f.y=height(f.x,f.z);for(const[x,z,a]of T.men?MEN:[[0,0,0]]){const c=Math.cos(f.turn),s=Math.sin(f.turn),X=f.x+x*c+z*s,Z=f.z-x*s+z*c;at.push({m:new THREE.Matrix4().makeRotationY(f.turn+a).setPosition(X,height(X,Z)-.01,Z),x:X,y:height(X,Z),z:Z,level:-1})}}sets.push({type,side,T,at,levels:[]})}
  const bring=async s=>{const unit=await UNITS[s.T.ids[s.side]](),u=unit.build();if(u.clips){const mx=new THREE.AnimationMixer(u.root),c=u.clips.find(c=>c.name==='aim')||u.clips[0];mx.clipAction(c).play();mx.update(.4)}
    for(const k of['launcher','rocket','tool','tripod'])if(u[k]&&u.clips)u[k].visible=false;
    u.root.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(steady)});let parts=flatten(u.root);s.levels=s.T.most.map((most,i)=>{const made=lighter(parts,low?(i?most*.6:most*.45):most);parts=again(made);return made.map(p=>{const m=new THREE.InstancedMesh(p.geometry,p.material,s.at.length);m.count=0;m.castShadow=!low||i===0;m.receiveShadow=true;m.frustumCulled=false;G.add(m);return m})});
    // the real one, moved to whichever is closest to the camera. Phones keep the lighter copy
    if(!low){s.full=u.root;s.full.visible=false;s.full.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});s.full.matrixAutoUpdate=false;G.add(s.full)}
    for(const a of s.at)a.level=-1;changed=true};
  // models come after the map is up, one kind at a time, so nobody waits for them. A phone fetches a kind only once the camera is near enough to show it
  G.userData.ready=(async()=>{await new Promise(r=>setTimeout(r,60));if(low){const next=async()=>{const s=sets.find(s=>s.wanted&&!s.asked);if(s){s.asked=true;try{await bring(s)}catch(e){console.warn('unit left out:',s.T.ids[s.side],e)}}if(sets.some(s=>!s.asked))setTimeout(next,300)};next();return}
    for(const s of sets){try{await bring(s)}catch(e){console.warn('unit left out:',s.T.ids[s.side],e)}await new Promise(r=>setTimeout(r,30))}})();
  const view=new THREE.Frustum(),M=new THREE.Matrix4(),ball=new THREE.Sphere();let last='';
  G.userData.update=camera=>{eye.setFromMatrixPosition(camera.matrixWorld);view.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));let moved=changed;changed=false;
    for(const s of sets){if(!s.levels.length){s.wanted||=s.at.some(a=>Math.hypot(a.x-eye.x,a.y-eye.y,a.z-eye.z)<GONE);continue}let best=-1,bd=NEAR;const n=s.levels.map(()=>0);
      s.at.forEach((a,i)=>{a.d=Math.hypot(a.x-eye.x,a.y-eye.y,a.z-eye.z);if(a.d<bd){bd=a.d;best=i}});if(!s.full)best=-1;
      s.at.forEach((a,i)=>{ball.center.set(a.x,a.y+1,a.z);ball.radius=s.T.house?40:26;let l=i===best?9:a.d>(s.T.house?900:GONE+60)?-2:a.d<MID?0:1;if(l>=0&&l<9){if(view.intersectsSphere(ball)){for(const m of s.levels[l])m.setMatrixAt(n[l],a.m);n[l]++}}if(a.level!==l){a.level=l;moved=true}});
      s.levels.forEach((ms,l)=>ms.forEach(m=>{if(m.count!==n[l])moved=true;m.count=n[l];m.visible=n[l]>0;m.instanceMatrix.needsUpdate=true}));
      if(s.full){s.full.visible=best>=0;if(best>=0){s.full.matrix.copy(s.at[best].m);s.full.matrixWorldNeedsUpdate=true}}}
    return moved};

  // ---------- markers, on a flat sheet over the picture. Shapes follow the public military map signs: a blue box is ours, a red diamond is theirs, so colour is never the only clue
  let sheet,g,W=0,H=0,ratio=1,picked=null,spots=[];const p=new THREE.Vector3();
  const sign=(kind,x,y,k,side,line)=>{const w=side?11*k:13*k,h=side?11*k:9*k;g.beginPath();if(side){g.moveTo(x,y-h*1.35);g.lineTo(x+w*1.35,y);g.lineTo(x,y+h*1.35);g.lineTo(x-w*1.35,y);g.closePath()}else g.rect(x-w,y-h,w*2,h*2);
    g.fillStyle=side?'#c8483c':'#3f83b8';g.fill();g.lineWidth=line;g.strokeStyle='#14110d';g.stroke();g.save();g.clip();g.strokeStyle=g.fillStyle='#fff';g.lineWidth=1.7*k;g.beginPath();const a=side?7.4*k:7.6*k,b=side?4.6*k:4.8*k;
    if(kind==='armour'||kind==='mech')g.ellipse(x,y,a,b,0,0,7);if(kind==='foot'||kind==='mech'){const u=side?8*k:w,v=side?8*k:h;g.moveTo(x-u,y-v);g.lineTo(x+u,y+v);g.moveTo(x-u,y+v);g.lineTo(x+u,y-v)}
    if(kind==='air'){g.moveTo(x-a,y+b+1*k);g.quadraticCurveTo(x,y-b*2,x+a,y+b+1*k)}if(kind==='hq'){g.moveTo(x-a*.6,y+b);g.lineTo(x-a*.6,y-b);g.lineTo(x+a*.8,y-b*.35);g.lineTo(x-a*.6,y+b*.2)}g.stroke();
    if(kind==='supply'){g.beginPath();g.moveTo(x-w,y+h*.35);g.lineTo(x+w,y+h*.35);g.stroke()}
    if(kind==='heli'){g.beginPath();g.moveTo(x-a,y-b);g.lineTo(x,y);g.lineTo(x-a,y+b);g.closePath();g.moveTo(x+a,y-b);g.lineTo(x,y);g.lineTo(x+a,y+b);g.closePath();g.fill()}g.restore()};
  const text=(s,x,y,size=15)=>{g.font=`600 ${size}px "Barlow Condensed","Arial Narrow",sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#14110dcc';g.strokeText(s,x,y);g.fillStyle='#fff';g.fillText(s,x,y)};
  G.userData.pick=(x,y)=>{let best=null,d=26;for(const s of spots){const e=Math.hypot(s.x-x,s.y-y);if(e<d){d=e;best=s}}picked=best?best.f[0]:null;last='';return picked};
  G.userData.markers=(camera,zoom,cv)=>{if(!sheet){sheet=document.createElement('canvas');sheet.id='markers';sheet.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none';cv.after(sheet);g=sheet.getContext('2d');
      let down=null;cv.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);cv.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6)G.userData.pick(e.clientX,e.clientY);down=null})}
    const w=innerWidth,h=innerHeight,r=Math.min(2,devicePixelRatio||1),key=camera.position.toArray().map(v=>v.toFixed(2))+camera.quaternion.toArray().map(v=>v.toFixed(4))+w+h+(picked?.id||'');if(key===last)return;last=key;if(W!==w||H!==h||ratio!==r){W=w;H=h;ratio=r;sheet.width=w*r;sheet.height=h*r}g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h);
    camera.updateMatrixWorld();const far=415**(1-zoom)*1.2**zoom,on=(x,y,z)=>{p.set(x,y,z).project(camera);return p.z<1&&p.z>-1?[(p.x*.5+.5)*w,(.5-p.y*.5)*h]:null};
    // the circle a selected unit can shoot across
    if(picked&&TYPES[picked.type].range){const R=TYPES[picked.type].range;g.beginPath();let pen=0;for(let i=0;i<=96;i++){const a=i/96*Math.PI*2,x=picked.x+Math.cos(a)*R,z=picked.z+Math.sin(a)*R,q=on(x,Math.max(0,height(x,z))+1,z);if(q&&Math.abs(q[0]-w/2)<w*3&&Math.abs(q[1]-h/2)<h*3){g[pen?'lineTo':'moveTo'](q[0],q[1]);pen=1}else pen=0}g.lineWidth=2;g.setLineDash([9,6]);g.strokeStyle='#f3e3c3cc';g.stroke();g.setLineDash([])}
    // units of the same kind that stand close together share one marker with a number. Soldiers get theirs first, because they are the first to become too small to see
    spots=[];for(const f of FORCES){const foot=f.type==='squad',a=f===picked?1:foot?ss(95,170,far):ss(235,330,far);if(a<.02)continue;const q=on(f.x,f.y+(foot?2.4:TYPES[f.type].house?9:4),f.z);if(!q||q[0]<-30||q[0]>w+30||q[1]<-30||q[1]>h+30)continue;
      const near=f!==picked&&spots.find(s=>s.f[0]!==picked&&s.f[0].side===f.side&&s.f[0].type===f.type&&Math.hypot(s.x-q[0],s.y-q[1])<40);if(near)near.f.push(f);else spots.push({x:q[0],y:q[1]-(foot||a<1?14*(1-ss(330,415,far)):0),a,f:[f]})}
    const k=Math.min(1.25,Math.max(1,w/1100));spots.sort((a,b)=>a.y-b.y);
    for(const s of spots){const f=s.f[0],n=s.f.length,sel=f===picked;g.globalAlpha=s.a;if(sel){g.beginPath();g.arc(s.x,s.y,21*k,0,7);g.lineWidth=2.5;g.strokeStyle='#ffe9bd';g.stroke()}
      const c=Math.cos(f.turn),q=on(f.x+c*30,f.y,f.z-Math.sin(f.turn)*30);if(q&&n===1&&!TYPES[f.type].house){const o=on(f.x,f.y,f.z);if(o){const a=Math.atan2(q[1]-o[1],q[0]-o[0]);g.beginPath();g.moveTo(s.x+Math.cos(a)*13*k,s.y+Math.sin(a)*13*k);g.lineTo(s.x+Math.cos(a)*23*k,s.y+Math.sin(a)*23*k);g.lineWidth=3;g.strokeStyle='#14110d';g.stroke();g.lineWidth=1.6;g.strokeStyle='#fff';g.stroke()}}
      sign(TYPES[f.type].sign,s.x,s.y,k,f.side,1.6);const hp=s.f.reduce((t,f)=>t+f.health,0)/n,y=s.y+(f.side?16.5:11.5)*k;g.fillStyle='#14110dcc';g.fillRect(s.x-13*k,y,26*k,4.6);g.fillStyle=hp>.6?'#a9c96a':'#e0b04c';g.fillRect(s.x-12*k,y+1,24*k*hp,2.6);
      if(n>1)text('×'+n,s.x+24*k,s.y+5,16);if(sel){const T=TYPES[f.type];text(T.name+(T.range?`, range ${T.range} m (proposed)`:''),s.x,s.y-27*k,17)}}
    g.globalAlpha=1};
  G.userData.stats={triangles:0,drawCalls:0};return G}
