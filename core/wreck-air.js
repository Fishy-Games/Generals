// What the wrecks of all aircraft share. An airframe is thin sheet over ribs: it breaks where it is thinnest, the blades droop when
// they burn, and the skin melts away from the ribs. The tools underneath (carve, bend, burn) are in wreck.js
import * as THREE from 'three';
import {burn,carve,bend,finer,joined,noise,rough,torn,step,dice,lump,BURNT,SOOTY,CHAR} from './wreck.js';
import {shape,mesh,burnt,unmarked,strewn,hot} from './wreck-tracked.js';
import {unglazed} from './wreck-wheeled.js';
const {hypot,sin,cos,PI,abs,min,max}=Math;
const VOID={c:[.006,.0055,.005],r:.95,m:0,p:0};
export const part=(u,n)=>u.root.getObjectByName(n);
// the outline of a body where a plane at x cuts it: how far the skin is from the point cy, cz, at n angles. Angle 0 is up, PI/2 is the
// right. reach: skin further out than this belongs to a wing. 0 where there is nothing
export function outline(g,x,{cy,cz=0,reach=2,n=24}){const P=g.attributes.position.array,I=g.index?.array,T=(I||P).length/(I?1:3),S=[],at=i=>(I?I[i]:i)*3;
  for(let t=0;t<T;t+=3){const q=[at(t),at(t+1),at(t+2)],s=q.map(i=>P[i]-x);if(min(...s)>0||max(...s)<0)continue;const c=[];for(let k=0;k<3;k++){const a=s[k],b=s[(k+1)%3];if(a>0!==b>0){const f=a/(a-b),i=q[k],j=q[(k+1)%3];c.push(P[i+1]+(P[j+1]-P[i+1])*f-cy,P[i+2]+(P[j+2]-P[i+2])*f-cz)}}if(c.length===4)S.push(c)}
  return Array.from({length:n},(_,k)=>{const a=k/n*2*PI,dy=cos(a),dz=sin(a);let far=0;for(const[y0,z0,y1,z1]of S){const ey=y1-y0,ez=z1-z0,d=dy*ez-dz*ey;if(abs(d)<1e-9)continue;const r=(y0*ez-z0*ey)/d,f=(y0*dz-z0*dy)/d;if(r>.03&&r<reach&&f>=-.001&&f<=1.001&&r>far)far=r}return far})}
// the ribs of the airframe at each x, just inside the skin, and the long stringers between them. top: ribs end above this height.
// cy may differ along the body: a function of x
export function ribs(b,g,xs,{cy:mid,cz=0,reach=2,inset=.035,r=.020,n=24,stringers=[3,7,12,17,21],mat=BURNT,top=99,sag=()=>0}){let old=null;
  for(const x of xs){const cy=typeof mid==='function'?mid(x):mid,o=outline(g,x,{cy,cz,reach,n});if(o.filter(v=>v).length<n*.6){old=null;continue}const p=o.map((d,k)=>{let v=d;if(!v){let i=1;while(i<n&&!(v=o[(k+i)%n]||o[(k-i+n)%n]))i++}const a=k/n*2*PI,q=max(.02,v-inset),y=cy+cos(a)*q;return[x,y-sag(x,y),cz+sin(a)*q]});
    let run=[];const end=()=>{if(run.length>2)b.tube(run,r,mat,5,run.length*2);run=[]};for(let k=0;k<=n;k++){const q=p[k%n];q[1]>top?end():run.push(q)}end();
    if(old)for(const k of stringers)if(p[k][1]<top&&old[k][1]<top)b.bar(old[k],p[k],r*.7,mat,5);old=p}}
// the body in two at x: [front, back], torn along the same line. tear: how ragged, in metres
export function broken(g,x,tear=.7,edge=.10){const line=(X,y,z)=>X-x+torn(X*.4,y,z,.55)*tear;return[carve(g,line,edge),carve(g,(X,y,z)=>-line(X,y,z),edge)]}
// a hit: a ragged hole of radius r with its edges pushed in, soot round it that the wind drags back along -x, and black inside.
// far: how long the soot trail is
export function hits(g,list,{fine=.14,seed=1}={}){
  // t: 1 for a hit from above, looked up over the point y, z. s: 1 for the right side, -1 for the left. The place on the skin is looked up, at most reach metres from the middle
  list=list.map(h=>{if(h.t){const y=h.y+outline(g,h.x,{cy:h.y,cz:h.z,reach:h.reach??2.2,n:4})[0],o=outline(g,h.x,{cy:y-(h.deep??.30)*.5-.03,cz:h.z,reach:9,n:4});return{...h,y,ny:1,nz:0,rise:0,across:min(o[1]||9,o[3]||9),down:o[2]||0}}if(!h.s)return h;const z=h.s*outline(g,h.x,{cy:h.y,reach:h.reach??2.2,n:4})[h.s>0?1:3];
    // the dark inside must stay under the skin: how much room there is above and below
    const o=outline(g,h.x,{cy:h.y,cz:z-h.s*((h.deep??.30)*.5+.03),reach:9,n:4});return{...h,z,up:o[0]||0,down:o[2]||0}});
  const near=(x,y,z,m)=>{let s=9;for(const h of list){const d=hypot(x-h.x,y-h.y,z-h.z);if(d<h.r*2.1+m*.4)s=min(s,h.r*.42);else if((h.ny?abs(z-h.z)<h.r*3.4+m*.4:z*h.z>-.05)&&x<h.x+h.r*3&&x>h.x-(h.far??1.5)-.3&&abs(y-h.y)<h.r*3.4+m*.4)s=min(s,fine*2.2)}return s};
  g=finer(g,near,.006);
  g=carve(g,(x,y,z)=>{let k=9;for(const h of list)k=min(k,hypot((x-h.x)*(h.long??.8),y-h.y,z-h.z)-h.r+torn(x,y,z,h.r*.9)*h.r*1.3);return k},.05,.03,.2);
  g=bend(g,(x,y,z)=>{let a=0,i=0;for(const h of list){const d=hypot((x-h.x)*(h.long??.8),y-h.y,z-h.z),k=step(h.r*1.7,h.r*.7,d)*h.r*.35;if(k>a){a=k;i=h}}if(!a)return[x,y,z];const n=noise(x,y,z,.16)+.2,l=hypot(i.nx||0,i.ny||0,i.nz??Math.sign(i.z))||1;return[x-(i.nx||0)/l*a*n,y-(i.ny||0)/l*a*n,z-(i.nz??Math.sign(i.z))/l*a*n]});
  const heat=(x,y,z)=>{let k=0;for(const h of list){const back=max(0,h.x-x),w=h.r*(1.1+back*.30),q=hypot(max(0,x-h.x)*.9,(y-h.y-back*(h.rise??.10))*(h.ny?.55:.9),(z-h.z)*(h.ny?.9:.55))/w,f=step(1.55,.35,q+(rough(x*.5,y,z,.5)-.5)*.9)*step(h.far??1.5,(h.far??1.5)*.25,back);k=max(k,f*1.05)}return k};
  return joined([burn(g,heat),shape(b=>{const R=dice(seed);for(const h of list){const l=hypot(h.nx||0,h.ny||0,h.nz??Math.sign(h.z))||1,n=[(h.nx||0)/l,(h.ny||0)/l,(h.nz??Math.sign(h.z))/l],q=h.r*1.5,d=h.deep??.30;
    const hi=min(q*.85,(h.up??9)*.75),lo=min(q*.85,(h.down??9)*.75),wide=min(q*.85,(h.across??9)*.75);
    // the dark inside: under a hit from above it is a flat box, behind a hit from the side an upright one
    if(n[1])b.box(h.x,h.y-d-.02-max(.01,min(q,(h.down||.05)*.6))/2,h.z,q*2,max(.01,min(q,(h.down||.05)*.6)),wide*2,.004,VOID);
    else{const deep=h.s?min(q,abs(h.z)*.8):q;b.box(h.x-n[0]*(d+q/2),h.y+(hi-lo)/2,h.z-n[2]*(d+deep/2),n[0]?q:q*2,max(.04,hi+lo),n[2]?deep:q*1.7,.02,VOID)}
    const at=(a,c,e)=>[h.x+a,h.y+(n[1]?-n[1]*e:c),h.z+(n[1]?c:-n[2]*e)];   // a along the body, c across the hole, e inwards
    for(let i=0;i<4;i++){const s=(i/3-.5)*h.r*1.7,e=d*.45;b.tube([at(s,h.r*1.05,e),at(s+(R()-.5)*.1,(R()-.5)*.1,e*(.4+R()*.8)),at(s,-h.r*1.05,e)],.009+R()*.006,BURNT,5,8)}
    for(let i=0;i<3;i++)b.tube([at(-h.r,(R()-.5)*h.r,d*.7),at((R()-.5)*.1,(R()-.5)*h.r,d*.2),at(h.r,(R()-.5)*h.r,d*.7)],.007,SOOTY,5,10)}})])}
// everything goes into one body that sits down on its belly. what is under the ground is cut off, so nothing is drawn twice
export function hullOf(u){let h=part(u,'airframe');if(!h||h.isMesh){h=new THREE.Group();h.name='hull';for(const c of[...u.root.children])h.add(c);u.root.add(h)}return h}
export const gone=(u,...names)=>{const L=[];u.root.traverse(o=>{if(names.some(n=>n instanceof RegExp?n.test(o.name):n===o.name))L.push(o)});L.forEach(o=>o.removeFromParent())};
// a piece that broke off: the nodes, which are measured like the hull, turn about the point at (their own x, y) and lie on the ground at x, z.
// sink: how deep the lowest corner has dug in. rests: only the first node holds it up, not the soft blades
export function lies(u,name,nodes,{at,x,z,yaw=0,roll=0,pitch=0,sink=.06,rests}){const G=new THREE.Group(),I=new THREE.Group();G.name=name;I.position.set(-at[0],-at[1],-(at[2]||0));
  // a part that hangs in another part, such as a rotor on its mast, keeps its place
  const H=hullOf(u);u.root.updateMatrixWorld(true);for(const n of nodes){if(n.parent&&n.parent!==H)H.attach(n);I.add(n)}G.add(I);
  G.rotation.set(roll,yaw,pitch,'YXZ');G.position.set(x,0,z);u.root.add(G);G.updateMatrixWorld(true);G.position.y=-new THREE.Box3().setFromObject(rests?nodes[0]:G,true).min.y-sink;return G}
// blades: measured from the hub along +z, from z0 to z1. They are plastic over a spar: burnt, they hang down
export const droop=(g,z0,z1,drop,side=0)=>bend(finer(g,(x,y,z)=>.5,.002),(x,y,z)=>{const t=max(0,(z-z0)/(z1-z0)),d=drop*t**1.9;return[x+side*t*t,y-d,z0+(z-z0)*(1-.55*(drop/(z1-z0))**2*t)]});
export const snap=(g,z)=>carve(finer(g,(X,Y,Z)=>abs(Z-z)<.8?.12:9,.002),(X,Y,Z)=>z-Z+torn(X*2,Y*2,Z,.3)*.7,.05);
// gives every blade its shape in turn. kinds: for each blade a shape, or nothing for one that is gone
export function blades(rotor,test,kinds){const L=[];rotor.traverse(o=>{if(o.isMesh&&test.test(o.name))L.push(o)});L.forEach((m,i)=>{const k=kinds[i%kinds.length];k?m.geometry=k:m.removeFromParent()});return L}
export {mesh,shape};
// the paint of an aircraft, drawn from both sides, because its torn skin is thin
export const bothSides=u=>{const m=u.body.material;m.side=THREE.DoubleSide;return m};

// what is deeper than a hand in the ground is not there: a blade or a missile that hit it broke off
export function dug(u,deep=.13){u.root.updateMatrixWorld(true);const b=new THREE.Box3();u.root.traverse(o=>{if(!o.isMesh||b.setFromObject(o,true).min.y>-deep)return;const e=o.matrixWorld.elements;o.geometry=carve(o.geometry,(x,y,z)=>e[1]*x+e[5]*y+e[9]*z+e[13]+deep,.3)});return u}

// what the blast or the fire took out of the inside between two places along the body
export function bare(u,from,to){const I=part(u,'interior'),g=I.geometry.index?I.geometry.toNonIndexed():I.geometry,p=g.attributes.position,keep=[];for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3;if(x<from||x>to)keep.push(i,i+1,i+2)}
  const h=new THREE.BufferGeometry();for(const[k,a]of Object.entries(g.attributes)){const n=a.itemSize,A=new Float32Array(keep.length*n);keep.forEach((v,i)=>{for(let j=0;j<n;j++)A[i*n+j]=a.getComponent(v,j)});h.setAttribute(k,new THREE.BufferAttribute(A,n))}I.geometry=h;return u}

// a helicopter that came down hard: the tail broke off at cut, the wheels folded, the blades burnt, and between fire[0] and fire[1] the
// skin melted off its ribs. Measured like the hull itself.
//   cut, tear, at: where the tail breaks, how ragged, and the height of its middle there. tail: the nodes that go with it. lies: how it lies
//   belly: height of the underside. cy, reach: the middle of the body and how far its skin is at most. top: nothing above this burns away
//   gone: what is missing. sit: how the hull lies. turns: how the blades of each main rotor end up. blade: [from, to] along a blade
//   inside(b, R): what the fire laid bare. clip: nothing of the interior behind this is left. grain: above 1 for a big hull, so its skin is cut into fewer pieces
export function crash(u,{cut,tear=.9,at,tail=[],lies:lie,fire,belly,cy,reach=1.3,top=3.1,thick=.44,lost=[],sit={},turns=[['down','snap',0,'far']],blade,seed=1,size=[4.4,1.5],inside=()=>{},pieces=[],clip,grain=1}){
  const mat=bothSides(u),H=hullOf(u),B=u.body;unmarked(u.root);unglazed(u);gone(u,...lost);
  if(clip)bare(u,-99,clip);
  const tails=tail.map(n=>part(u,n)),mid=(fire[0]+fire[1])/2,main=(u.rotors||[]).filter(r=>r.axis==='y').map(r=>r.node),side=(u.rotors||[]).filter(r=>r.axis!=='y').map(r=>r.node);
  let[g,back]=broken(finer(B.geometry,(x,y,z)=>(x>fire[0]&&x<fire[1]?.4:.6)*grain,.02),cut,tear);const skin=g;
  g=carve(g,(x,y,z)=>{const m=min(x-fire[0],fire[1]-x);if(m<0||hypot(y-cy,z)>reach||y>top)return 9;return(rough(x,y,z*.4,1.1)-thick)*1.7+.55*step(1.3,0,m)+(y<cy-.5?.4:0)+2*step(top-.4,top,y)},.12*grain);
  g=carve(g,(x,y)=>y-belly-.02,.2);
  const xs=[];for(let x=cut+.4;x<fire[1]+.3;x+=.65)xs.push(x);
  g=joined([g,shape(b=>ribs(b,skin,xs,{cy:x=>at+(cy-at)*step(cut,cut+2.6,x),reach,inset:.06,top:top-.1}))]);                                      // the roof sinks, and the ribs with it
  g=bend(g,(x,y,z)=>{const k=step(cy-.1,top,y)*step(fire[1]+1.8,fire[1]-.6,x);return[x,y-(y>top?0:k*(.08+.20*noise(x,1,z,.9))),z+k*.12*(noise(x,y,3,.7)-.5)]});
  g=joined([g,shape(b=>{const R=dice(seed);inside(b,R);for(let i=0;i<14;i++)lump(b,fire[0]+(fire[1]-fire[0])*(.4+R()*.55),belly+.28+R()*.25,(R()-.5)*.9,.20+R()*.2,SOOTY,R)})]);
  B.geometry=burn(g,(x,y,z)=>min(1,.45+.6*step(4.8,1.5,abs(x-mid))+.8*(rough(x,y,z,1.1)-.4)));
  const kinds=new Map(),make=(g,k)=>{const id=g.uuid+k;if(!kinds.has(id)){const[a,z]=blade,L=z-a,h=burn(g,hot(.7,.8,1.6)),d=(sit.drop??2.5);kinds.set(id,k==='down'?droop(h,a,z,d,.07*L):k==='far'?droop(h,a,z,d*.72,-.09*L):k==='bent'?droop(h,a,z,d*.35,.02*L):droop(snap(h,a+L*.27),a,a+L*.5,L*.05))}return kinds.get(id)},done=new Set();
  let whole;main.forEach((n,i)=>{const L=[];n.traverse(o=>{if(o.isMesh&&/blade/.test(o.name))L.push(o)});whole??=L[0].geometry;L.forEach((m,k)=>{const t=turns[i%turns.length][k%turns[i%turns.length].length];t?done.add(m.geometry=make(m.geometry,t)):m.removeFromParent()})});
  for(const n of side){const L=[];n.traverse(o=>{if(o.isMesh&&/blade/.test(o.name))L.push(o)});const g=L[0].geometry,b=g.boundingBox||(g.computeBoundingBox(),g.boundingBox),s=k=>b.min.y+(b.max.y-b.min.y)*k,stub=carve(finer(g,.2,.002),(x,y,z)=>s(.4)-y+torn(x,y,z,.2)*.3,.04);done.add(g);done.add(stub);L.forEach((m,k)=>{if(k%4===1)m.geometry=stub;else if(k%4===2)m.removeFromParent()})}
  const keep=new Set;for(const t of tails)t?.traverse(o=>keep.add(o));u.root.traverse(o=>{if(o.isMesh&&o!==B&&!keep.has(o)&&!done.has(o.geometry))o.geometry=burnt(o.geometry)});
  const T=mesh(burn(back,(x,y,z)=>step(cut-3.2,cut-.3,x)*1.1+.5*(rough(x,y,z,.9)-.5)),mat,'tail');
  lies(u,'tail_boom',[T,...tails.filter(Boolean)],{at:[cut,at],...lie});
  H.position.y-=sit.down||0;H.rotation.x=sit.lean||0;H.rotation.z=sit.nose||0;
  const[a,z]=blade;pieces.push(['lost_blade',()=>droop(burn(whole,hot(.7,.8,1.6)),a,z,-.25),{at:[0,0,(a+z)/2],x:3.2,z:-3.4,yaw:1.2,roll:.03,sink:0}]);
  for(const[n,g,o]of pieces){const f=typeof g==='function'?g():burnt(g);f.computeBoundingBox();const c=f.boundingBox;lies(u,n,[mesh(f,mat,n+'_mesh')],{at:[(c.min.x+c.max.x)/2,(c.min.y+c.max.y)/2,(c.min.z+c.max.z)/2],...o})}
  strewn(u,mat,{side:'right',links:0,seed:seed+30,size,bits:52});
  dug(u);
  return{...u,glazing:undefined,rotors:[],doors:undefined,turret:null,gun:null,radars:[],moving:[],still:true}}
export const hurt=(u,list,o)=>{const B=u.body,mat=bothSides(u);B.geometry=hits(B.geometry,list,o);u.root.traverse(m=>{if(m.isMesh&&!m.material.map)m.material=mat});return u};

// an aeroplane that came down: the nose, the tail and one outer wing broke off, and fire ate the middle.
//   cuts: [front, back] along x. wing: [side, z] where that wing broke. at: the height of the body's middle at both cuts
//   nose, tail, tip: how each piece lies (see lies). belly: height of the underside in the middle. sit: how the middle lies
//   fire, cy, reach, top, thick: as for crash. lost: what is missing. scatter: [name, how it lies] for parts that fell clear
export function planeCrash(u,{cuts:[F,K],wing:[S,Z],at,nose,tail,tip,belly,sit={},fire=[K,F],cy,reach=1.2,top=9,thick=.44,rib=.65,lost=[],scatter=[],seed=1,size=[6,2],tear=.9,inside=()=>{},bits=60,edge=.12}){
  const mat=bothSides(u),H=hullOf(u),B=u.body;unmarked(u.root);unglazed(u);gone(u,/gear|wheel|glass|glazing|canopy|windscreen/,...lost);
  const fell=scatter.map(([n,o])=>[part(u,n),n,o]).filter(a=>a[0]);fell.forEach(a=>a[0].removeFromParent());
  u.root.updateMatrixWorld(true);const inv=H.matrixWorld.clone().invert(),box=new THREE.Box3(),c=new THREE.Vector3(),zone={nose:[],tail:[],tip:[]},clean=new Set();
  for(const o of[...H.children]){if(o===B)continue;box.setFromObject(o);if(box.isEmpty())continue;box.getCenter(c).applyMatrix4(inv);const q=c.z*S>Z?'tip':c.x>F&&abs(c.z)<reach*1.7?'nose':c.x<K?'tail':0;if(q)zone[q].push(o);
    // far from the break, the paint is still on
    if(q&&(q==='tip'?c.z*S-Z:q==='nose'?c.x-F:K-c.x)>reach*1.6)o.traverse(m=>clean.add(m))}
  u.root.traverse(o=>{if(o.isMesh&&o!==B&&!clean.has(o))o.geometry=burnt(o.geometry)});for(const a of fell)a[0].traverse(o=>{if(o.isMesh)o.geometry=burnt(o.geometry)});
  const line=(p,q,r)=>torn(p,q,r,.7*tear+.2)*tear,xF=(x,y,z)=>abs(z)>reach*1.7?-9:x-F+line(x*.4,y,z),xK=(x,y,z)=>x-K+line(x*.4,y+9,z),zW=(x,y,z)=>z*S-Z+line(x,y,z*.4),size0=(x,y,z)=>x>fire[0]&&x<fire[1]&&hypot(y-cy,z)<reach*1.3?.4:.9;
  const whole=finer(B.geometry,size0,.02),cut=k=>carve(whole,k,edge),lit=(a,b)=>(x,y,z)=>a+b*(rough(x,y,z,1.2)-.4);
  const P={tip:cut((x,y,z)=>zW(x,y,z)),nose:cut((x,y,z)=>min(xF(x,y,z),-zW(x,y,z))),tail:cut((x,y,z)=>min(-xK(x,y,z),-zW(x,y,z)))};
  let g=cut((x,y,z)=>min(-xF(x,y,z),xK(x,y,z),-zW(x,y,z)));const skin=g;
  g=carve(g,(x,y,z)=>{const m=min(x-fire[0],fire[1]-x);if(m<0||hypot(y-cy,z)>reach||y>top)return 9;return(rough(x,y,z*.4,1.3)-thick)*1.9+.5*step(1.2,0,m)+(y<cy-reach*.45?.5:0)},.13);
  g=carve(g,(x,y)=>y-belly-.02,.25);
  const xs=[];for(let x=fire[0]+.25;x<fire[1]-.1;x+=rib)xs.push(x);
  g=joined([g,shape(b=>ribs(b,skin,xs,{cy,reach,inset:.07,r:.02+reach*.008}))]);
  g=bend(g,(x,y,z)=>{const k=step(cy-.1,cy+reach*.8,y)*step(reach*1.3,reach*.5,abs(z))*step(fire[0]-1,fire[0]+1,x)*step(fire[1]+1,fire[1]-1,x);return[x,y-k*reach*(.10+.22*noise(x,1,z,1.1)),z+k*.14*(noise(x,y,3,.8)-.5)]});
  g=joined([g,shape(b=>{const R=dice(seed);inside(b,R);for(let i=0;i<20;i++)lump(b,fire[0]+(fire[1]-fire[0])*(.1+R()*.8),belly+.25+R()*reach*.3,(R()-.5)*reach*1.1,.2+R()*.12*reach+.08,SOOTY,R)})]);
  B.geometry=burn(g,(x,y,z)=>min(1,lit(.92-.05*max(0,abs(z)-reach*2),.8)(x,y,z)));
  const heat={nose:(x,y,z)=>step(F+4,F+.3,x)*1.05+.5*(rough(x,y,z,1)-.45),tail:(x,y,z)=>step(K-4,K-.3,x)*1.05+.5*(rough(x,y,z,1)-.45),tip:(x,y,z)=>step(Z+3,Z+.2,z*S)*1.05+.5*(rough(x,y,z,1)-.45)},
    pins={nose:[F,at],tail:[K,at],tip:[(fire[0]+fire[1])/2,cy,S*Z]},how={nose,tail,tip};
  for(const k in P)if(how[k])lies(u,k+'_piece',[mesh(burn(P[k],heat[k]),mat,k),...zone[k]],{at:pins[k],...how[k]});else zone[k].forEach(o=>o.removeFromParent());
  H.position.y-=sit.down||0;H.rotation.x=sit.lean||0;H.rotation.z=sit.nose||0;
  for(const[o,n,w]of fell){const m=o.isMesh?o:o.getObjectByProperty('isMesh',true),b=new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).getCenter(new THREE.Vector3());lies(u,'fallen_'+n,[mesh(m.geometry,mat,'fallen_'+n+'_mesh')],{at:[b.x,b.y,b.z],...w})}
  strewn(u,mat,{side:'right',links:0,seed:seed+30,size,bits});
  dug(u);
  return{...u,glazing:undefined,rotors:[],guns:undefined,doors:undefined,turret:null,gun:null,radars:[],moving:[],still:true}}
