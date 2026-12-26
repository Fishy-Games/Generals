// The people who work in a building: three mechanics for each repair bay. They wait inside, walk out when a vehicle stops, work on it and
// walk back before it drives off. Only for show: the match knows nothing about them. The viewer and the battle both use this file.
// They are not units: nobody can order, select or shoot them. They use the skeleton and the movements of every soldier (core/soldier.js).
// What a building tells them is its `crew`, in its own plan (x forward, z right, metres). See Crew below.
import * as THREE from 'three';
import {Builder} from './builder.js';
import {MAT,CLOTH,CLOTH_RUSSIA,flagPatch,flagRussia} from './parts.js';
import {uniform,boots,gloves,dress,T,HD,R,JOINTS,ring,radial} from './body.js';
import {strap} from './sculpt.js';
import {BONE,CLIPS} from './soldier.js';
import {infantryMat} from './world.js';
import {YELLOW,TOOLRED} from './base-repair.js';
import {flatten,lighter,again,steady} from './map/la/lighter.js';
import * as USA from './kit-usa.js';
import * as RUS from './kit-russia.js';
const {steel:STEEL,gunmetal:GUN,rubber:RUB,fitting:DARK,brass:BRASS,glass:GLASS,canvas:CANV}=MAT,{sin,cos,PI,abs,max,min,hypot,sqrt,exp,atan2}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),HARDY={...YELLOW,p:0},RED={...TOOLRED,p:0};

// ---------- what they wear: plain work overalls with oil stains, a cap, ear defenders, safety glasses and a tool belt
const SIDES={usa:{cloth:CLOTH,suit:MAT.canvas,cap:CLOTH.webbing,face:USA.face,glasses:USA.eyewear,pads:null,boots:[],gloves:[],patch:()=>flagPatch(.074,.044,true)},
  russia:{cloth:CLOTH_RUSSIA,suit:{...CLOTH_RUSSIA.webbing,c:CLOTH_RUSSIA.webbing.c.map(v=>v*1.3)},cap:CLOTH_RUSSIA.gaiter,face:RUS.face,glasses:RUS.eyewear,pads:RUS.legKit,boots:[CLOTH_RUSSIA.boot,CLOTH_RUSSIA.sole],gloves:[CLOTH_RUSSIA.glove,CLOTH_RUSSIA.hard],patch:()=>flagRussia(.074,.048)}};
// a shirt, and bib trousers of a darker cloth over it
const overalls=suit=>b=>{const o=new Builder(),q=V(),inv=T.clone().invert();uniform(o,true);for(let i=0;i<o.p.length/3;i++){const x=o.p[i*3],y=o.p[i*3+1],z=o.p[i*3+2];
    // oil on the thighs, the belly and the forearms, always in the same places
    const n=sin(x*23+2*sin(z*17))+sin(y*19+3*sin(x*11+z*9))+sin(z*31+y*7),oil=max(0,min(1,(n-1.15)*.8))*(y<1.2||x>.16?.38:.10);q.set(x,y,z).applyMatrix4(inv);const bib=y<.98||q.x<.17&&abs(q.z)<.165&&q.y<(abs(q.z)<.108?.135:-.05)?.62:1;for(let k=0;k<3;k++)o.c[i*3+k]=suit.c[k]*(1-oil)*bib;o.a[i*4+1]=.95-.25*oil;o.a[i*4+3]=0}
  for(const q of['p','n','c','a'])for(const v of o[q])b[q].push(v)};
// zip, collar, breast pockets, and braces that cross on the back: without them plain cloth looks like bare skin from a few metres
const trim=C=>b=>{b.push(T);const D=C.webbingDark,Z=(y,z=0)=>.118*sqrt(max(0,1-((y-.05)/.20)**2-(z/.172)**2))+.006;strap(b,[-.12,-.06,0,.06,.12,.17].map(y=>[Z(y)+.004,y,0]),.022,.005,D,()=>[1,0,0],false,12);
  for(const s of[-1,1]){const f=[[-.10,.082],[-.02,.084],[.06,.086],[.13,.088]].map(([y,z])=>[Z(y,z)+.010,y,s*z]),k=[[.13,.080],[.06,.052],[-.02,.018],[-.10,-.020]].map(([y,z])=>[-Z(y,z)-.012,y,s*z]);
    strap(b,[...f,[.075,.215,s*.092],[.005,.250,s*.094],[-.070,.218,s*.090],...k],.034,.005,C.earth,p=>[p.x,max(0,p.y-.12)*1.5,0],false,30);b.at(f[1][0]+.004,f[1][1]-.03,f[1][2],0,s*-.45,0).box(0,0,0,.007,.034,.042,.002,STEEL).pop();
    b.at(Z(.075,.105)+.004,.075,s*.118,0,s*-.75,-.04).box(0,0,0,.014,.080,.066,.005,C.webbing).box(.007,.028,0,.007,.026,.070,.002,D).pop()}
  // collar, turned down
  b.at(.012,.222,0,0,0,-.12);strap(b,ring(.082,.092,0,14),.050,.010,D,p=>[p.x,.045,p.z],true,22);b.pop();b.pop()};
const toolBelt=C=>b=>{b.at(.004,.975,0,0,-.08,-.06);strap(b,ring(.140,.180,0,16),.046,.009,C.earth,radial,true,26);b.box(.150,0,0,.012,.040,.055,.004,STEEL);
  // pouches with spanners and screwdrivers, a hammer in its loop
  for(const[a,w,h]of[[1.15,.095,.12],[2.05,.12,.14],[-1.95,.13,.12],[-1.2,.08,.10]]){const x=cos(a)*.162,z=sin(a)*.205;b.at(x,-.060,z,0,-a,0);b.box(0,0,0,.050,h,w,.012,C.earth);b.box(.014,h*.32,0,.034,h*.30,w*1.03,.006,C.webbingDark);for(let i=0;i<3;i++){const q=(i-1)*w*.28;b.bar([-.004,h*.2,q],[-.006,h*.5+.045+i%2*.02,q*1.1],i%2?.005:.0065,i%2?STEEL:RED,7)}b.pop()}
  b.at(-.050,-.07,.208,.12,0,.05);b.bar([0,-.20,0],[0,.06,0],.011,CLOTH.earth,8);b.box(0,.075,0,.10,.030,.030,.005,STEEL);b.pop();b.pop()};
const shade=(m,k)=>({...m,c:m.c.map(v=>min(1,v*k))});
const cap=(M,C)=>b=>{const m={...M,p:0};b.push(HD);b.at(-.010,.026,0,0,0,PI/2+.03);b.push(new THREE.Matrix4().makeScale(1,1,.87));b.lathe([[-.012,.1155],[-.012,.1185],[.018,.1195],[.052,.119],[.078,.112],[.096,.088],[.104,.045],[.106,0]],28,m);b.lathe([[-.004,.1200],[.014,.1208]],28,C.webbingDark);b.pop().pop();
  for(const s of[-1,1])b.loft([[.070,.030,0],[.090,.030,s*.074],[.142,.014,s*.050],[.163,.012,0]],[[.070,.037,0],[.090,.037,s*.074],[.142,.020,s*.050],[.163,.018,0]],.002,m);b.pop()};
// round the neck when nothing is loud, over the ears always: it saves a moving part
const defenders=b=>{b.push(HD);for(const s of[-1,1]){b.at(-.004,.004,s*.080,0,s>0?-PI/2:PI/2,0);b.lathe([[0,.040],[.012,.042],[.014,.034]],18,CLOTH.black);b.lathe([[.012,.036],[.030,.031],[.036,.018],[.037,0]],18,RED);b.pop();b.bar([-.006,.018,s*.106],[-.006,.075,s*.110],.004,STEEL,6)}
  b.tube([[-.006,.07,-.110],[-.008,.118,-.085],[-.009,.142,-.035],[-.009,.142,.035],[-.008,.118,.085],[-.006,.07,.110]],.006,CLOTH.black,7,22);b.pop()};

// ---------- their tools, in the frame of a soldier's rifle: the right hand closes round a handle under it, the left one round the front.
// tip: what touches the vehicle. tail: where the hose or cable goes in
const P0=[-.023,-.10],P1=[.308,.951],grip=(b,m,lo=-.045,hi=.085)=>{const on=t=>[P0[0]+P1[0]*t,P0[1]+P1[1]*t,0];b.bar(on(lo),on(hi),.0155,m,10)};
const along=(b,list,m,seg=18)=>b.lathe(list,seg,m);
export const TOOLS={
  // battery impact wrench with a long nose, for wheel nuts and track bolts
  wrench:{tip:[.560,.004,0],draw(b){b.push(R);grip(b,CLOTH.black);b.box(-.052,-.186,0,.115,.055,.072,.010,CLOTH.black);b.box(-.052,-.166,0,.105,.020,.066,.006,HARDY);b.at(0,.004,0);along(b,[[-.135,0],[-.135,.030],[-.120,.042],[-.020,.045],[.080,.045],[.100,.040],[.135,.031],[.180,.031],[.180,0]],HARDY);along(b,[[-.128,.0425],[-.095,.0445]],CLOTH.black);along(b,[[.060,.0465],[.085,.0465]],CLOTH.black);
      along(b,[[.175,.0290],[.375,.0290],[.382,.022],[.382,0]],RUB);along(b,[[.380,.0125],[.500,.0125]],STEEL);along(b,[[.490,0],[.490,.026],[.496,.029],[.552,.029],[.560,.026],[.560,.017],[.535,.016],[.535,0]],STEEL);b.pop();b.box(.012,-.050,0,.012,.030,.014,.003,RED);b.box(-.03,.052,0,.09,.014,.03,.004,CLOTH.black);b.pop()}},
  // welding torch with a bent neck
  weld:{tip:[.545,-.075,0],tail:[-.120,-.012,0],draw(b){b.push(R);grip(b,CLOTH.black);along(b,[[-.115,0],[-.115,.020],[-.100,.026],[.120,.026],[.160,.022],[.185,.022]],CLOTH.black);along(b,[[.180,.0300],[.365,.0300],[.375,.020],[.375,0]],RUB);b.box(.012,-.050,0,.012,.030,.014,.003,RED);
      b.tube([[.360,0,0],[.430,.002,0],[.485,-.018,0],[.522,-.052,0]],.0105,BRASS,9,14);b.bar([.505,-.036,0],[.540,-.070,0],.0165,shade(BRASS,.7),12);b.bar([.538,-.068,0],[.550,-.080,0],.004,STEEL,6);b.pop()}},
  // fuel nozzle with a round coupling that locks on the filler
  refuel:{tip:[.462,0,0],tail:[-.110,-.018,0],draw(b){b.push(R);grip(b,CLOTH.black);along(b,[[-.105,0],[-.105,.026],[-.085,.030],[-.060,.034],[.130,.036],[.170,.031],[.180,.031]],shade(STEEL,1.5));along(b,[[.175,.0305],[.360,.0305],[.366,.038],[.380,.038]],RUB);
      along(b,[[.378,0],[.378,.050],[.388,.056],[.440,.056],[.446,.068],[.462,.068],[.462,0]],shade(STEEL,1.2),24);for(const s of[-1,1]){b.bar([.405,s*.050,0],[.405,s*.088,0],.008,RED,8);b.at(.405,s*.090,0).box(0,0,0,.022,.014,.022,.004,RED).pop()}
      b.tube([[.030,-.040,0],[.060,-.075,0],[.040,-.135,0],[-.040,-.175,0]],.006,STEEL,7,14);b.box(.012,-.052,0,.012,.034,.016,.003,RED);b.at(.05,.040,0).post(0,0,0,.022,.018,DARK,14,.003).pop();b.pop()}}};
// welding shield on two pivots at the ears. It swings down over the face
const shield=b=>{b.push(HD);const arc=(r,n=13,k=1.30)=>Array.from({length:n},(_,i)=>{const a=(i/(n-1)*2-1)*k;return[.030+cos(a)*(.115+r),-.030,sin(a)*(.112+r)]});strap(b,arc(0),.215,.004,CLOTH.black,p=>[p.x-.03,0,p.z],false,22);strap(b,arc(-.004),.213,.004,DARK,p=>[.03-p.x,0,-p.z],false,22);
  b.box(.148,.004,0,.010,.060,.104,.004,DARK);b.box(.1535,.004,0,.004,.042,.086,.001,GLASS);for(const s of[-1,1]){b.bar([.055,.0,s*.118],[-.004,.045,s*.112],.007,CLOTH.black,7);b.at(-.004,.045,s*.112,0,PI/2,0).cyl(-.010,.010,.016,CLOTH.black,12,.002).pop()}b.pop()};
const PIVOT=V(-.004,.045,0).applyMatrix4(HD);

// ---------- making them. Everything is built once for each side and shared
const mesh=(g,m,name)=>{const o=new THREE.Mesh(g,m);o.name=name;o.castShadow=o.receiveShadow=true;return o},shape=f=>{const b=new Builder();f(b);return b.geometry()};
const made=new Map(),NEED=['stroll','walk_free','run_free','idle','rest','wrench','weld','refuel'];
export function outfit(side){let o=made.get(side);if(o)return o;const S=SIDES[side],C=S.cloth,none=()=>{};
  const meta={id:side+'-mechanic',faction:side},man=dress({meta,only:NEED,rifle:none,magazine:none,patch:S.patch,head:[[S.face,'head'],[S.glasses,'headKit'],[cap(S.cap,C),'headKit'],[defenders,'headKit']],
    parts:[[overalls(S.suit),'uniform'],[trim(C),'kit'],[boots(...S.boots),'boots'],...S.pads?[[S.pads,'legKit']]:[],[toolBelt(C),'belt'],[gloves(...S.gloves),'hands']]});
  const mat=infantryMat(meta),tools=Object.fromEntries(Object.entries(TOOLS).map(([k,t])=>[k,shape(t.draw)]));
  o={side,man,mat,tools,shield:shape(shield),hose:shape(b=>b.lathe([[-.5,.86],[-.42,1],[.42,1],[.5,.86]],8,shade(RUB,1.25))),light:[]};made.set(side,o);
  // where the tip of each tool is in the movement that uses it, seen from between the man's feet
  const u=man();for(const c of u.clips)c.tracks=c.tracks.filter(t=>!/^magazine/.test(t.name)); // they carry none
  const mx=new THREE.AnimationMixer(u.root);o.tips={};for(const k in TOOLS){const c=u.clips.find(c=>c.name===k),at=V(),p=V(),n=12;mx.stopAllAction();mx.clipAction(c).play();const all=[];for(let i=0;i<n;i++){mx.setTime(c.duration*i/n);u.root.updateMatrixWorld(true);all.push(place(u,TOOLS[k].tip,V()))}
    // the furthest it reaches, so it touches and never goes in
    const far=max(...all.map(p=>p.x));for(const q of all)at.addScaledVector(q,1/n);o.tips[k]=[far,k==='wrench'?all[Math.round(n*.2)].y:at.y,at.z]}
  return o}
// a point of the tool in the world. p is in the rifle's frame
const RI=new THREE.Vector3();export const place=(u,p,out)=>out.set(...p).applyMatrix4(R).sub(RI.set(...JOINTS.RightHand)).applyMatrix4(u.root.getObjectByName('Weapon').matrixWorld);

// lighter bodies for the battle: the same skeleton and movements on far fewer triangles. Every corner that is left keeps the bones it had
export function lighten(o,most){if(o.light.length)return o;const u=o.man();u.weapon.visible=false;u.root.updateMatrixWorld(true);const flat=flatten(u.root),cell=.02,key=(x,y,z)=>`${Math.round(x/cell)},${Math.round(y/cell)},${Math.round(z/cell)}`,grid=new Map();
  u.root.traverse(q=>{if(!q.isSkinnedMesh)return;const A=q.geometry.attributes;for(let i=0;i<A.position.count;i++){const p=[A.position.getX(i),A.position.getY(i),A.position.getZ(i)],k=key(...p);let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push([...p,A,i])}});
  let parts=flat;const cut=(g,n)=>{const[p]=lighter([{material:o.mat,list:Object.fromEntries(['position','normal','color','aP'].map(k=>[k,g.attributes[k].array]))}],n);return p.geometry};
  o.light=most.map(n=>{const[p]=lighter(parts,n);parts=again([p]);const g=p.geometry,P=g.attributes.position,I=new Uint16Array(P.count*4),W=new Float32Array(P.count*4);
    for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),X=Math.round(x/cell),Y=Math.round(y/cell),Z=Math.round(z/cell);let best=null,d=1e9;for(let r=0;r<4&&!best;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)for(let c=-r;c<=r;c++)for(const s of grid.get(`${X+a},${Y+b},${Z+c}`)||[]){const q=(s[0]-x)**2+(s[1]-y)**2+(s[2]-z)**2;if(q<d){d=q;best=s}}
      if(!best){I[i*4]=BONE.Chest;W[i*4]=1;continue}const[,,,A,k]=best;for(let e=0;e<4;e++){I[i*4+e]=A.skinIndex.getComponent(k,e);W[i*4+e]=A.skinWeight.getComponent(k,e)}}
    g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));const small=n<2000;
    return{body:g,tools:Object.fromEntries(Object.entries(o.tools).map(([k,t])=>[k,cut(t,small?60:320)])),shield:cut(o.shield,small?40:160)}});return o}

// ---------- a hose or cable: many short copies of one piece along a line
const LINKS=44,Mx=new THREE.Matrix4(),Qx=new THREE.Quaternion(),Sx=V(),Ax=V(),Bx=V(),Xx=V(1,0,0);
export class Hose{constructor(o,r,floor,links=LINKS){this.r=r;this.floor=floor;this.n=links;this.m=new THREE.InstancedMesh(o.hose,o.mat,links);this.m.castShadow=this.m.receiveShadow=true;this.m.frustumCulled=false;this.m.visible=false}
  lay(pts){const c=new THREE.CatmullRomCurve3(pts,false,'centripetal'),p=(this.n>LINKS&&(c.arcLengthDivisions=this.n*3),c.getSpacedPoints(this.n));for(const q of p)q.y=max(q.y,this.floor(q.x,q.z)+this.r);for(let i=0;i<this.n;i++){Ax.copy(p[i+1]).sub(p[i]);const l=Ax.length();Bx.copy(p[i]).addScaledVector(Ax,.5);Qx.setFromUnitVectors(Xx,Ax.divideScalar(l||1));this.m.setMatrixAt(i,Mx.compose(Bx,Qx,Sx.set(l*1.16,this.r,this.r)))}this.m.instanceMatrix.needsUpdate=true}}

// ---------- the walk. Corners are cut twice, so nobody turns on the spot
export const round=P=>{for(let k=0;k<2;k++)P=[P[0],...P.slice(1).flatMap((p,i)=>{const a=P[i],q=t=>[a[0]+(p[0]-a[0])*t,a[1]+(p[1]-a[1])*t];return[i?q(.25):null,i<P.length-2?q(.75):null].filter(Boolean)}),P.at(-1)];return P};
export const measure=P=>{const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return S};
export const wrap=a=>a-2*PI*Math.round(a/(2*PI));const PACE=1.7;
/* A building's crew:
   floor   height of the floor
   sill    {x,z,up}: the workshop floor is this much higher behind x and beyond z
   wait    three places inside, [x,z], nearest to the door first
   out     the way from the door to the lane, [[x,z],...]. clear: how many of these points are still out of the lane
   lane    [x of the middle of the vehicle, z of the lane, z of the line they walk along beside it]
   pump    {stand:[x,z], face: angle, hose:[x,y,z] where it leaves the pump}
   weld    {from:[x,y,z] the welding set, by:[[x,z],...] how its cable gets to the way out} */
export class Crew{
  constructor(plan,side,{light=false}={}){this.plan=plan;this.o=outfit(side);this.light=light;this.group=new THREE.Group();this.group.name='mechanics';this.level=-1;this.sparks=null;this.t=0;const f=plan.floor;
    this.men=[['wrench',.31],['refuel',.62],['weld',0]].map(([role,off],i)=>{const u=this.o.man(),bone=n=>u.root.getObjectByName(n),hang=(m,n)=>{m.position.set(...JOINTS[n==='Weapon'?'RightHand':n]).negate();bone(n).add(m);return m};
      u.weapon.children.slice().forEach(c=>u.weapon.remove(c));const full=[];u.root.traverse(o=>{if(o.isMesh)full.push(o)});
      const tool=hang(mesh(this.o.tools[role],this.o.mat,'tool'),'Weapon'),lid=role==='weld'?new THREE.Group():null;if(lid){lid.position.copy(PIVOT).sub(V(...JOINTS.Head));bone('Head').add(lid);const m=mesh(this.o.shield,this.o.mat,'shield');m.position.copy(PIVOT).negate();lid.add(m);lid.rotation.z=1.25}
      let thin=null;if(light){for(const m of full)m.removeFromParent();const s=full.find(m=>m.isSkinnedMesh);thin=new THREE.SkinnedMesh(this.o.light[0].body,this.o.mat);thin.castShadow=thin.receiveShadow=true;thin.frustumCulled=false;thin.bind(s.skeleton,new THREE.Matrix4());u.root.add(thin)}
      this.group.add(u.root);u.root.visible=false;return{role,off,u,tool,lid,thin,mx:new THREE.AnimationMixer(u.root),s:0,v:0,turn:0,got:role!=='refuel',done:false,wait:0,at:plan.wait[i],go:false,name:'',up:1}});
    const floor=(x,z)=>this.floor(x,z);this.fuel=new Hose(this.o,.019,floor);this.cable=new Hose(this.o,.0125,floor);this.group.add(this.fuel.m,this.cable.m);if(light)steady(this.o.mat);this.f=f}
  // a vehicle has stopped. skin(x,y): z of the vehicle's side there, or null. L: its length. engine: 1 when that is at the end nearest the door
  // The one who has furthest to go leaves first and nobody has to pass another
  // left: seconds until the vehicle is ready.
  // quick: a short job. All three come out while the vehicle is still driving in, wait beside the lane, and step up when it stops.
  // They may stay until the end, because nobody who walks along the side of the lane is ever in the vehicle's way
  // wide: half the vehicle's width. A light buggy is an open frame: he works from beside it and never stands in it
  begin(skin,L,engine=1,left=99,quick=false,wide=0){const{plan,o}=this,[cx,lz,wz]=plan.lane,far=this.men[0],mid=this.men[1],near=this.men[2];
    [far.role,near.role]=engine>0?['wrench','weld']:['weld','wrench'];this.gear();
    const send=(m,k)=>{const[tx,ty,tz]=o.tips[m.role];let best=null;
      // facing the vehicle he looks along -z, so his own right is +x
      // Where the side is hollow, as under the end of a track guard, he moves along until it is not
      const side=max(...[-.6,0,.6].flatMap(d=>[.9,1.25].map(y=>skin(cx+k*L+d,this.f+y)??-9)));for(const d of[0,.15,-.15,.3,-.3,-.5,-.7,-.9]){const x=cx+k*L+d,z=skin(x,this.f+ty);if(z!==null&&(!best||z>best[1]+.06))best=[x,z];if(best&&best[1]>side-.22)break}
      best??=[cx+k*L,lz+1.4];best[1]=max(best[1],lz+wide+.32-tx);m.goal=[best[0]-tz,best[1]+tx];m.contact=[best[0],this.f+ty,best[1]];
      const walk=[...plan.out,...m===mid?[]:[[m.goal[0]+.9,wz]]];m.stops=[];
      if(m===mid){const a=round([m.at,...plan.out,[plan.pump.stand[0]+.9,wz],plan.pump.stand]);m.P=[...a,...round([plan.pump.stand,[(plan.pump.stand[0]+m.goal[0])/2,wz],m.goal]).slice(1)];m.S=measure(m.P);m.stops=[m.S[a.length-1]]}
      else{m.P=round([m.at,...walk,m.goal]);m.S=measure(m.P)}
      m.all=m.S.at(-1);const c=plan.out[plan.clear];let q=0,d=1e9;m.P.forEach((p,i)=>{const e=hypot(p[0]-c[0],p[1]-c[1]);if(e<d-1e-6){d=e;q=i}});m.home=(m.all-m.S[q])/PACE+(m===mid?1.6:m===far?1.8:.2);m.need=m.all/PACE+m.home+3+(m===mid?1.6:0);
      let e=1e9;m.hold=0;m.P.forEach((p,i)=>{const g=hypot(p[0]-m.goal[0]-.9,p[1]-wz);if(g<e){e=g;m.hold=m.S[i]}})};
    send(far,-.28);send(mid,.06);send(near,.35);this.quick=quick||left<max(far.need,mid.need,near.need)+3;if(this.quick)far.need=mid.need=near.need=0;this.set=true}
  gear(){for(const m of this.men){const lid=m.role==='weld';m.tool.geometry=(this.light?this.o.light[max(0,this.level)].tools:this.o.tools)[m.role]}
    const w=this.men.find(m=>m.role==='weld'),g=this.men.find(m=>m.lid);if(w!==g){w.u.root.getObjectByName('Head').add(g.lid);w.lid=g.lid;w.up=1;g.lid=null}}
  // everybody inside, or at work already
  home(){for(const m of this.men){m.s=m.v=m.wait=m.turn=m.works=0;m.go=m.done=false;m.got=m.role!=='refuel'}this.busy=false}
  jump(left){this.busy=true;for(const m of this.men)if(left>(this.quick?.5:m.home+3)&&m.need<99){m.go=m.done=m.got=true;m.s=m.all;m.turn=PI/2;m.late=0}}
  get out(){return this.men.some(m=>m.s>0||m.go)}
  // on: a vehicle stands in the bay, or for a short job is on its way in. here: it stands. left: seconds until it is ready. doors: 0 shut to 1 open
  // Returns true while anything has to be drawn again
  update(dt,{on,left=99,doors=1,here=true}){this.t+=dt;const{men,plan}=this;this.sparks=null;
    if(on&&this.set&&!this.busy){this.busy=true;let n=0;for(const m of men)if(left>m.need){m.go=true;m.late=n++*.9}}
    if(!on)this.busy=false;
    // all go home together when the one who needs longest has to leave, the nearest to the door in front
    const abroad=men.filter(m=>m.go);if(abroad.length&&(!on||(this.quick?here&&left<.3:left<max(...abroad.map(m=>m.home))+1.6))){let n=0;for(const m of[...men].reverse())if(m.go){m.go=false;m.late=n++*.45}}
    let show=false;for(const m of men){const{u}=m;u.root.visible=doors>.06||m.s>0;if(!u.root.visible||!m.P){if(!m.P){u.root.position.set(m.at[0],this.floor(...m.at),m.at[1]);u.root.rotation.y=0;this.play(m,m.got?'idle':'rest',dt)}if(!u.root.visible)continue;show=true;continue}show=true;
      // how far to walk: to the end, back to the start, or to the pump first
      m.late=max(0,(m.late||0)-dt);const k=m.stops[0],calls=k!==undefined&&(m.done!==m.go||m.got!==m.go),to=calls?k:m.go?here?m.all:m.hold:0,held=this.behind(m),gap=m.late||held?0:to-m.s;let face=null,busy=false;
      if(held&&!m.late){m.v=max(0,m.v-5*dt);m.s=max(0,min(m.all,m.s+(m.go?1:-1)*m.v*dt))}
      else if(abs(gap)<.012&&!m.late){m.s=to;m.v=0;
        // at the pump: he turns to it, takes the nozzle or hangs it up, and goes on
        if(calls){face=plan.pump.face;m.wait+=dt;if(m.wait>.65)m.got=m.go;if(m.wait>1.15){m.done=m.go;m.wait=0}}
        else if(m.go){face=PI/2;busy=here}else face=0}
      else if(!m.late){const way=Math.sign(gap),off=abs(wrap(this.heading(m,way)-m.turn)),want=min(PACE,sqrt(3.2*abs(gap))+.12)*(off>1.1?.12:1);m.v+=max(-4*dt,min(2.6*dt,want-m.v));m.s+=way*min(abs(gap),m.v*dt);face=this.heading(m,way)}
      if(face!==null){const d=wrap(face-m.turn);m.turn=abs(d)<.004?face:m.turn+d*(1-exp(-dt*(m.v>.3?7:5)))}
      const p=this.point(m,m.s),ready=busy&&abs(wrap(PI/2-m.turn))<.12;u.root.position.set(p[0],this.floor(...p),p[1]);u.root.rotation.y=m.turn;m.tool.visible=m.got;
      this.play(m,m.v>.08?m.got?'stroll':'walk_free':ready&&m.go?m.role:m.got?'idle':'rest',dt,m.v>.08?max(.35,m.v/CLIPS.stroll.speed):1);m.works=ready&&m.go?(m.works||0)+dt:0;
      if(m.lid){m.up+=max(-dt*2.2,min(dt*2.2,(m.works>.1?0:1)-m.up));m.lid.rotation.z=1.25*m.up;
        const c=m.cur?.time??0;if(m.works>.45&&c<6.3)this.sparks=m}}
    this.hoses(show&&doors>.12);this.shown=show;return show}
  floor(x,z){const q=this.plan.sill;if(!q||z<q.z)return this.f;const t=max(0,min(1,(q.x+.28-x)/.42));return this.f+q.up*t*t*(3-2*t)}
  // nobody walks into the man in front of him: the first one out is the last one home
  behind(m){const i=this.men.indexOf(m);return this.men.some((q,j)=>q.P&&(m.go?j<i&&q.go&&q.s<q.all&&q.v+q.wait>.02:j>i&&!q.go&&q.s>.3)&&hypot(q.u.root.position.x-m.u.root.position.x,q.u.root.position.z-m.u.root.position.z)<1.15&&m.s>.3&&m.s<m.all-.1)}
  heading(m,way){const a=this.point(m,max(0,min(m.all,m.s))),b=this.point(m,max(0,min(m.all,m.s+way*.22)));return abs(a[0]-b[0])+abs(a[1]-b[1])<1e-4?m.turn:atan2(-(b[1]-a[1]),b[0]-a[0])}
  point(m,s){const{S,P}=m;let i=1;while(i<S.length-1&&S[i]<s)i++;const t=(s-S[i-1])/(S[i]-S[i-1]||1);return[P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t]}
  play(m,name,dt,rate=1){if(m.name!==name){const c=m.u.clips.find(c=>c.name===name),n=m.mx.clipAction(c).reset();n.time=name==='weld'?0:/^(stroll|walk_free)$/.test(name)&&/^(stroll|walk_free)$/.test(m.name)?m.cur.time:m.off*c.duration;n.play();if(m.cur)m.cur.crossFadeTo(n,.3);m.cur=n;m.name=name}m.cur.timeScale=rate;m.mx.update(dt)}
  // the hose hangs from the pump to the floor, runs along it, and comes up to the hand. The cable follows the way the man has walked
  hoses(on){const{plan,f}=this,g=this.men[1],w=this.men.find(m=>m.role==='weld'),tail=m=>{m.u.root.updateMatrixWorld(true);return this.group.worldToLocal(place(m.u,TOOLS[m.role].tail,V()))},side=(m,p,r,y,k=0)=>{const a=m.turn;return V(p.x+sin(a)*r-cos(a)*k,y,p.z+cos(a)*r+sin(a)*k)};
    this.fuel.m.visible=on&&g.got&&g.u.root.visible;if(this.fuel.m.visible){const a=V(...plan.pump.hose),b=tail(g),k=sin(plan.pump.face),c=cos(plan.pump.face),y=f+.02,n=V(a.x-c*.16,y,a.z+k*.30),d=side(g,b,.34,y,.14),l=n.distanceTo(d);
      // what is left over lies in a bend beside him
      const m=n.clone().lerp(d,.5),s=max(.25,.75-l*.25);m.x+=s*sin(1.1);m.z+=s*.25;this.fuel.lay([a,V(a.x-c*.10,a.y-.12,a.z+k*.12),V(n.x,y+.25,n.z-k*.06),n,m,d,side(g,b,.25,(y+b.y)/2,.10),side(g,b,.07,b.y-.10,.05),b])}
    this.cable.m.visible=on&&!!w.P&&w.u.root.visible;if(this.cable.m.visible){const b=tail(w),y=f+.014,a=V(...plan.weld.from),pts=[a,V(a.x-.10,a.y-.12,a.z-.14)];for(const[x,z]of plan.weld.by)pts.push(V(x,y,z));
      const[jx,jz]=plan.weld.by.at(-1);let j=0,d=1e9;for(let i=0;i<w.S.length;i++){const q=hypot(w.P[i][0]-jx,w.P[i][1]-jz);if(q<d){d=q;j=i}}
      const from=w.S[j];if(w.s>from+.7)for(let s=from+.5;s<w.s-.45;s+=.7){const[x,z]=this.point(w,s);pts.push(V(x+.07*sin(s*2.1),y,z+.16+.07*sin(s*3.3+1)))}
      pts.push(side(w,b,.34,y,.10),side(w,b,.25,(y+b.y)/2,.08),side(w,b,.07,b.y-.10,.05),b);this.cable.lay(pts)}}
  free(){for(const h of[this.fuel,this.cable])h.m.dispose();for(const m of this.men){m.mx.stopAllAction();m.u.root.traverse(o=>o.skeleton?.dispose())}}
  // battle: which of the lighter bodies to draw
  detail(level){if(!this.light||level===this.level)return;this.level=level;const L=this.o.light[level];for(const m of this.men){m.thin.geometry=L.body;m.tool.geometry=L.tools[m.role];if(m.lid)m.lid.children[0].geometry=L.shield}}
  // where the torch touches the metal, in the world
  spark(out){return this.sparks?place(this.sparks.u,TOOLS.weld.tip,out):null}}

// the side of a vehicle as a building's crew sees it. meshes stand in the world, base is the building's place in the world
const ray=new THREE.Raycaster(),From=V(),To=V(),Dir=V();
export const feel=(meshes,base,from)=>(x,y)=>{From.set(x,y,from).applyMatrix4(base);To.set(x,y,from-6).applyMatrix4(base);ray.set(From,Dir.copy(To).sub(From).normalize());ray.far=6;const h=ray.intersectObjects(meshes,true)[0];return h?from-h.distance:null};

export {mesh,shade}; // for the crews of other buildings
// the unit viewer has no smoke or fire of its own, so its welding sparks are plain bright points that fly off and fall. The battle uses core/game/effects.js
class Sparks{constructor(n=150){this.n=n;this.i=0;this.k=0;this.p=new Float32Array(n*3).fill(-99);this.c=new Float32Array(n*3);this.v=Array.from({length:n},()=>[0,0,0,0,1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('color',new THREE.BufferAttribute(this.c,3));
    const glow=(size,map)=>new THREE.PointsMaterial({size,map,vertexColors:true,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}),d=new Uint8Array(32*32*4);for(let i=0;i<1024;i++){const r=hypot(i%32-15.5,(i>>5)-15.5)/15.5,a=max(0,1-r)**2*255;d.set([a,a,a,255],i*4)}const t=new THREE.DataTexture(d,32,32);t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
    this.m=new THREE.Points(g,glow(.13,t));const f=new THREE.BufferGeometry();f.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3),3));f.setAttribute('color',new THREE.BufferAttribute(new Float32Array(3).fill(1),3));this.arc=new THREE.Points(f,glow(1.3,t));this.arc.visible=false;this.m.add(this.arc);this.m.frustumCulled=this.arc.frustumCulled=false;this.live=false}
  r(a,b){const s=sin(++this.k*127.1)*43758.5453;return a+(b-a)*(s-Math.floor(s))}
  // at: where the torch burns, or null. floor: the sparks end there
  update(dt,at,floor){const{p,c,v,n}=this;this.arc.visible=!!at;if(at&&dt){this.arc.geometry.attributes.position.setXYZ(0,at.x+.05,at.y+.05,at.z+.12).needsUpdate=true;const k=this.r(.5,1.6);this.arc.geometry.attributes.color.setXYZ(0,1.6*k,2.1*k,3.2*k).needsUpdate=true;
      for(let j=max(1,Math.round(dt*170));j--;){const i=this.i=(this.i+1)%n;p.set([at.x,at.y,at.z],i*3);v[i]=[this.r(-2,2),this.r(.4,3.8),this.r(.2,2.2),0,this.r(.3,.85)]}}
    this.live=!!at;for(let i=0;i<n;i++){const q=v[i];q[3]+=dt;const l=1-q[3]/q[4];if(l<=0||p[i*3+1]<floor){c.fill(0,i*3,i*3+3);continue}this.live=true;q[1]-=9.8*dt;for(let a=0;a<3;a++)p[i*3+a]+=q[a]*dt;c.set([5*l,2.6*l*l,.8*l*l*l],i*3)}
    this.m.geometry.attributes.position.needsUpdate=this.m.geometry.attributes.color.needsUpdate=true;return this.live}}

// the unit viewer: when the bay is told to repair, the side's own tank drives in, the mechanics come out, and it leaves at the back when they are inside
export async function visit(tk,meta){const{UNITS}=await import('../assets/index.js'),{roll}=await import('./running.js'),U=await UNITS[meta.faction==='usa'?'m1a2-abrams':'t-90m'](),v=U.build(),c=new Crew(tk.crew,meta.faction),[cx,lz]=tk.crew.lane,far=15,fly=new Sparks(),tip=V();let x=far,sp=0,ran=0,stood=false;
  tk.root.add(v.root,c.group,fly.m);v.root.rotation.y=PI;v.root.position.set(cx+x,tk.crew.floor,lz);v.root.visible=false;
  const set=()=>{v.root.position.x=cx+x;v.root.visible=x<far&&x>-far;v.root.updateMatrixWorld(true)};
  // on: 'Repairing' is chosen. doors: how far they are open. Returns true while something moves
  return{crew:c,get out(){return c.out||abs(x)<far},step(dt,on,doors){const to=on||c.out?0:-far;if(x<=-far&&on)x=far;const gap=to-x,go=x<far||on;
      if(go&&abs(gap)>.01&&!(x>=far&&!on)){sp=min(sp+2*dt,4,sqrt(2.4*abs(gap))+.05);const d=min(abs(gap),sp*dt);x-=d;ran+=d;roll(v.running,ran,ran);stood=false}else sp=0;set();
      const here=on&&abs(x)<.01;if(here&&!stood){stood=true;c.begin(feel([v.root],tk.root.matrixWorld,lz+3.2),U.meta.size.hull,1,99,false,U.meta.size.width/2)}
      const busy=c.update(dt,{on:here,doors});if(c.sparks)c.sparks.u.root.updateMatrixWorld(true);const torch=c.spark(tip);return fly.update(dt,torch&&tk.root.worldToLocal(torch),tk.crew.floor)||busy||sp>0}}}
