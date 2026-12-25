// What a soldier's hands and weapon do while the player looks through his eyes: shooting, reloading and aiming down sights.
// The movements themselves are in core/soldier.js. This picks the right one, moves the camera to the sights, and adds the
// flash, the empty cases and the kick. The unit viewer uses it, and the battle can do the same: it knows no keys and no screen.
//
//   const hands=new FirstPerson(man,scene,{ground:(x,z)=>height,hear:name=>play(name)});
//   hands.trigger=true;  hands.aiming=true;  hands.reload();
//   each frame: hands.before(); hands.update(dt); play hands.clip (from the start when hands.again is true); mixer.update(dt); hands.after(pitch);
//   then hands.camera(eye,direction) moves the camera, and returns how much to narrow the view.
import * as THREE from 'three';
const {min,max,exp,PI,sin,cos}=Math,V=(x,y,z)=>new THREE.Vector3(x,y,z),ss=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)},ROUNDS=30,CASES=24;
// the same row of uneven numbers every time, so nothing here is left to chance
const uneven=n=>{const s=sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
let shared;
const things=()=>{if(shared)return shared;
  // the flash: a bright middle with uneven tongues of flame, drawn once
  const n=64,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x+.5)/n*2-1,v=(y+.5)/n*2-1,r=Math.hypot(u,v),a=Math.atan2(v,u),reach=.42+.30*Math.pow(.5+.5*cos(a*5+.6),3)+.16*sin(a*3+1.3),k=max(0,1-r/max(.12,reach)),i=(y*n+x)*4;
    d[i]=255;d[i+1]=190+65*min(1,k*1.6);d[i+2]=90+150*k*k;d[i+3]=255*min(1,k*k*1.7)*(1-ss(.85,1,r))}
  const t=new THREE.DataTexture(d,n,n);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;
  const fire=new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(5,3.4,2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  const dot=new THREE.MeshBasicMaterial({color:new THREE.Color(5,.25,.12),transparent:true,depthWrite:false,fog:false,toneMapped:true});
  const P=[[0,.0225],[.0046,.0225],[.0046,.0215],[.0040,.0208],[.0047,.0195],[.0047,-.012],[.0030,-.0165],[.0030,-.0225],[.0024,-.0225],[.0024,-.010],[0,-.010]].reverse().map(([x,y])=>new THREE.Vector2(x,y));
  const metal=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:.85});
  return shared={plane:new THREE.PlaneGeometry(1,1),fire,dot,spot:new THREE.CircleGeometry(.0007,14),ring:new THREE.RingGeometry(.0020,.00235,28),shell:new THREE.LatheGeometry(P,12),case:{brass:metal('#b98a3e',.32),steel:metal('#5b4f3c',.5)}}};

export class FirstPerson{
  constructor(man,scene,{ground=()=>0,hear=()=>{},steady=false}={}){
    this.man=man;this.W=man.works;this.ground=ground;this.hear=hear;this.trigger=this.aiming=this.again=false;this.clip='aim';this.left=ROUNDS;this.ads=0;this.wait=0;this.climb=0;this.t=0;this.busy=null;this.shots=0;this.dip=0;
    const g=things(),W=this.W;this.spine=man.root.getObjectByName('Spine');this.was=null;
    const reload=man.clips.find(c=>c.name==='reload');this.reloading=reload.duration;this.marks=reload.userData.marks||{};this.firing=man.clips.find(c=>c.name==='fire').duration;
    // the flash sits on the muzzle: one plane facing back at the soldier and two along the barrel
    this.flash=new THREE.Group();for(const[x,y,z,s]of[[0,PI/2,0,.75],[0,0,0,1],[PI/2,0,0,1]]){const m=new THREE.Mesh(g.plane,g.fire);m.rotation.set(x,y,z);m.scale.setScalar(s);if(!y)m.position.x=.25;this.flash.add(m)}
    this.flash.visible=false;man.muzzle.add(this.flash);this.lit=0;
    this.mark=new THREE.Group();this.mark.add(new THREE.Mesh(g.spot,g.dot));if(W.ring)this.mark.add(new THREE.Mesh(g.ring,g.dot));this.mark.visible=false;man.root.add(this.mark);
    this.cases=new THREE.InstancedMesh(g.shell,g.case[W.case],CASES);this.cases.frustumCulled=false;this.cases.castShadow=true;this.cases.name='cases';this.fly=[];const none=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<CASES;i++)this.cases.setMatrixAt(i,none);scene.add(this.cases);
    this.exit=man.bolt.position.clone().add(V(...W.eject).sub(V(...W.bolt.at)).applyQuaternion(man.bolt.quaternion));
    this.eye=null;this.fwd=null}
  get active(){return!!this.busy||this.trigger||this.aiming||this.ads>.01||this.fly.some(c=>c.live)||this.lit>0||this.climb>1e-4}
  reload(){if(this.busy==='reload'||this.left===ROUNDS)return;this.spare=this.left>0;this.busy='reload';this.t=0;this.heard=new Set();this.clip='reload';this.again=true}
  // out of first person: put everything back
  stop(){this.trigger=this.aiming=false;this.busy=null;this.clip='aim';this.ads=0;this.climb=this.dip=0;this.flash.visible=this.mark.visible=false;this.lit=0;this.eye=null}
  update(dt){this.wait-=dt;this.t+=dt;this.again=false;
    if(this.asked){this.asked=false;this.reload()}
    if(this.busy==='reload'){if(this.t===dt)this.again=true;const k=this.t/this.reloading;for(const n in this.marks)if(k>=this.marks[n]&&!this.heard.has(n)){this.heard.add(n);this.hear(n)}
      if(k>=1){this.busy=null;this.left=ROUNDS;this.clip='aim'}}
    else{if(this.trigger&&this.wait<=0&&this.left>0){this.left--;this.shots++;this.wait=max(this.wait+60/this.W.rate,dt*.2);this.busy='fire';this.t=0;this.clip='fire';this.again=true;this.lit=.034;this.climb=min(.05,this.climb+.0075);this.eject();this.hear('shot');const s=this.W.flash*(.8+.4*uneven(this.shots));this.flash.scale.setScalar(.34*s);this.flash.rotation.x=uneven(this.shots+9)*6.28}
      else if(this.busy==='fire'&&this.t>=this.firing){this.busy=null;this.clip='aim'}
      if(!this.left&&!this.busy)this.reload(),this.again=true}
    this.flash.visible=this.lit>0;this.lit-=dt;
    if(!this.trigger)this.climb*=exp(-dt*7);else this.climb*=exp(-dt*1.5);
    const re=this.busy==='reload',k=re?this.t/this.reloading:0;this.dip=re?ss(.01,.12,k)*(1-ss(.88,1,k)):this.dip*exp(-dt*9);
    const to=this.aiming&&!re?1:0;this.ads+=(to-this.ads)*(1-exp(-dt*(to?13:16)));if(Math.abs(to-this.ads)<.002)this.ads=to;
    this.move(dt)}
  // the body leans with the player's view, so the weapon points where he looks. Undone before the next movement is worked out
  before(){if(this.was){this.spine.quaternion.copy(this.was);this.was=null}}
  after(pitch){// with a round still in the chamber the bolt never stayed open, so it has nothing to close
    if(this.busy==='reload'&&this.spare&&this.W.bolt.hide)this.man.bolt.scale.x=1;
    this.was=this.spine.quaternion.clone();const p=pitch+this.climb;this.spine.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),p));this.man.root.updateMatrixWorld(true)}
  // eye and direction are changed. dt: 0 for a still picture. Returns 0 at the hip to 1 at the sights
  camera(eye,dir,dt){const R=this.man.root,S=this.man.sight,q=new THREE.Quaternion(),at=R.worldToLocal(S.getWorldPosition(V())),f=V(1,0,0).applyQuaternion(S.getWorldQuaternion(q)).applyQuaternion(R.getWorldQuaternion(new THREE.Quaternion()).invert());
    // the camera follows the sights a little late, so the kick of each shot shows
    const k=!dt||!this.eye?1:1-exp(-dt*16);if(k===1){this.eye=at;this.fwd=f}else{this.eye.lerp(at,k);this.fwd.lerp(f,k).normalize()}
    const a=ss(0,1,this.ads),e=R.localToWorld(this.eye.clone()),F=this.fwd.clone().transformDirection(R.matrixWorld);
    eye.lerp(e,a);dir.lerp(F,a).normalize();dir.y+=this.climb*(1-a);dir.normalize();
    if(this.dip>0){const side=V(0,1,0).cross(dir).normalize();dir.applyAxisAngle(side,.36*this.dip)}
    // the red dot floats in the sight's window, always in line with the eye
    this.mark.visible=a>.55;if(this.mark.visible){const far=S.getWorldPosition(V()).addScaledVector(V(1,0,0).applyQuaternion(q),200),p=eye.clone().addScaledVector(far.sub(eye).normalize(),this.W.window);this.mark.position.copy(R.worldToLocal(p));this.mark.quaternion.setFromUnitVectors(V(0,0,1),R.worldToLocal(eye.clone()).sub(this.mark.position).normalize())}
    return a}
  eject(){const i=this.shots%CASES,n=this.shots,g=this.man.bolt.parent,q=g.getWorldQuaternion(new THREE.Quaternion()).multiply(this.man.bolt.quaternion),v=V(-.35+.5*uneven(n),1.15+.5*uneven(n+3),2.3+.8*uneven(n+5)).applyQuaternion(q);
    this.fly[i]={live:true,rest:0,p:g.localToWorld(this.exit.clone()),v,q:q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),PI/2)),w:V(9*uneven(n+1)-4,26+14*uneven(n+2),18*uneven(n+4)-6)}}
  move(dt){let any=false;const m=new THREE.Matrix4(),one=V(1,1,1);this.fly.forEach((c,i)=>{if(!c?.live)return;any=true;c.v.y-=9.81*dt;c.p.addScaledVector(c.v,dt);const h=this.ground(c.p.x,c.p.z)+.006;
      if(c.p.y<h){c.p.y=h;if(c.v.y<-.6){c.v.set(c.v.x*.4,-c.v.y*.28,c.v.z*.4);c.w.multiplyScalar(.5)}else{c.live=false;c.q.setFromEuler(new THREE.Euler(PI/2,0,uneven(i)*6))}}
      const s=c.w.length();if(c.live&&s)c.q.multiply(new THREE.Quaternion().setFromAxisAngle(c.w.clone().divideScalar(s),s*dt));this.cases.setMatrixAt(i,m.compose(c.p,c.q,one))});if(any)this.cases.instanceMatrix.needsUpdate=true}}
