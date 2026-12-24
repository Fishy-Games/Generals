// Seated crew for open vehicles: a light body, head and hands (under 14,000 triangles a man) in the USA uniform, posed by hand.
// The chest frame is the one core/body.js uses: origin in the chest, shoulders .175 up and .18 out, hips about .30 below.
import * as THREE from 'three';
import {MAT,CLOTH,camo} from './parts.js';
import {T,E,go,add,lerp,ring,radial} from './body.js';
import {smin,smax,limb,ellipsoid,roundBox,placed,folds,sculpt,strap,joint} from './sculpt.js';
import {carrier} from './kit-usa.js';
const {webbing:WEB,webbingDark:WEBD,glove:GLV,gaiter:GAI,boot:BOOT,sole:SOLE,skin:SKIN,hard:HARD,black:BLK,lens:LENS}=CLOTH;
const V=p=>new THREE.Vector3(...p),bump=(t,c,w)=>Math.exp(-(((t-c)/w)**2));

// hips, knees and ankles: [left, right]. hands: [{at,axis,from,r,flip}] left then right: what each hand closes round.
// from is the way the arm comes in. bend is where the elbows point. H is the head's frame
export function pose({C,H,hip,knee,ank,yaw=[0,0],hands,bend=[[-.2,-1,-.5],[-.2,-1,.5]]}){
  const sh=[go(C,[.005,.175,-.180]),go(C,[.005,.175,.180])],wr=hands.map(h=>{const d=V(h.from).normalize();return add(h.at,d.multiplyScalar(h.r+.082).toArray())});
  return{C,H,hip,knee,ank,yaw,hands,sh,wr,el:[0,1].map(i=>joint(sh[i],wr[i],.285,.255,bend[i]))}}

export function body(b,p,{cell=.0325,seed=0}={}){
  const L=(a,c,ra,rb,amp,wave,env,s)=>{const l=limb(a,c,ra,rb),f=folds(l,amp,wave,env,s);return(x,y,z)=>{const d=l(x,y,z);return d>.03?d:d+f(x,y,z)}},part=[];
  for(const i of[0,1]){const s=i*2.1+seed,k=p.knee[i],bl=lerp(k,p.ank[i],.74);part.push(L(p.hip[i],k,.100,.076,.009,.09,t=>.3+.9*bump(t,.05,.25)+.9*bump(t,.95,.2),s),L(k,bl,.073,.068,.010,.07,t=>.3+.9*bump(t,0,.2)+bump(t,.95,.3),s+1))}
  const mid=lerp(p.hip[0],p.hip[1],.5),leg=(x,y,z)=>smin(smin(part[0](x,y,z),part[1](x,y,z),.02),smin(part[2](x,y,z),part[3](x,y,z),.02),.015);
  const low=go(p.C,[0,-.13,0]),pel=ellipsoid(mid,[.128,.118,.172]),chest=placed(ellipsoid([0,.05,0],[.118,.20,.172]),p.C),abd=placed(ellipsoid([0,-.13,0],[.115,.19,.155]),p.C),yoke=placed(limb([0,.175,-.13],[0,.175,.13],.066,.066),p.C),neck=limb(go(p.C,[0,.19,0]),go(p.H,[-.016,-.075,0]),.070,.062);
  const arm=i=>{const u=L(p.sh[i],p.el[i],.070,.057,.008,.06,t=>.3+.5*bump(t,.1,.2)+bump(t,.95,.22),seed+i*2),f=L(p.el[i],lerp(p.el[i],p.wr[i],.96),.056,.038,.007,.05,t=>.35+.9*bump(t,0,.25)+.6*bump(t,.95,.2),seed+i+4);return(x,y,z)=>smin(u(x,y,z),f(x,y,z),.022)},a0=arm(0),a1=arm(1);
  const f=(x,y,z)=>smin(smin(smin(smin(smin(chest(x,y,z),abd(x,y,z),.06),pel(x,y,z),.06),yoke(x,y,z),.05),leg(x,y,z),.03),Math.min(a0(x,y,z),a1(x,y,z)),.024);
  const all=[...p.sh,...p.el,...p.wr,...p.hip,...p.knee,...p.ank,low],lo=[0,1,2].map(k=>Math.min(...all.map(q=>q[k]))-.16),hi=[0,1,2].map(k=>Math.max(...all.map(q=>q[k]))+.16);
  const inv=p.C.clone().invert(),v=new THREE.Vector3();sculpt(b,f,lo,hi,cell,camo(seed),(x,y,z)=>{v.set(x,y,z).applyMatrix4(inv);return v.y>-.12&&v.y<.12&&Math.abs(v.z)<.11&&Math.abs(v.x)<.125&&Math.abs(v.x)>.03});
  sculpt(b,(x,y,z)=>neck(x,y,z)-.002*Math.sin(y*150),go(p.C,[0,.22,0]).map(v=>v-.13),go(p.C,[0,.22,0]).map(v=>v+.15),.021,GAI);
  // plate carrier from the infantry, in this man's chest frame
  b.push(p.C.clone().multiply(T.clone().invert()));const tag=b.tag;b.tag=()=>{};carrier(b);b.tag=tag;b.pop();
  for(const i of[0,1])boot(b,p,i);p.hands.forEach((h,i)=>fist(b,h,p.wr[i],p.el[i]))}

function boot(b,p,i){const a=p.ank[i],m=E(a[0],a[1]-.10,a[2],0,p.yaw[i],0),up=go(m.clone().invert(),lerp(a,p.knee[i],.34));b.push(m);
  const sh=limb([-.002,.095,0],up,.047,.052),heel=ellipsoid([-.045,.048,0],[.044,.046,.036]),mid=limb([-.01,.066,0],[.095,.046,0],.046,.039),toe=ellipsoid([.135,.040,0],[.054,.036,.046]),so=roundBox([.044,.015,0],[.142,.015,.041],.012);
  const lo=[0,1,2].map(k=>Math.min([-.135,-.014,-.10][k],up[k]-.07)),hi=[0,1,2].map(k=>Math.max([.215,.12,.10][k],up[k]+.07));
  sculpt(b,(x,y,z)=>Math.min(smin(smin(smin(sh(x,y,z),mid(x,y,z),.04),heel(x,y,z),.03),toe(x,y,z),.03),so(x,y,z)),lo,hi,.0225,(x,y)=>y<.031?SOLE:BOOT);
  for(const[x,y]of[[.086,.093],[.062,.112],[.047,.136]])b.at(x,y,0,0,0,-.75).box(0,0,0,.005,.008,.046,.0015,WEBD).pop();b.pop()}

// a gloved hand closed round a bar at h.at that runs along h.axis
function fist(b,h,wr,el){const z=V(h.axis).normalize(),x=V(h.at).sub(V(wr));x.addScaledVector(z,-x.dot(z)).normalize();const y=z.clone().cross(x).multiplyScalar(h.flip?-1:1);
  const zz=x.clone().cross(y),m=new THREE.Matrix4().makeBasis(x,y,zz).setPosition(...h.at),inv=m.clone().invert(),r=h.r,k=[.0128,.0120,.0110,.0100];b.push(m);
  const chain=(ps,rs)=>{const l=ps.slice(1).map((q,i)=>limb(ps[i],q,rs[i],rs[i+1]));return(X,Y,Z)=>{let d=9;for(const f of l)d=Math.min(d,f(X,Y,Z));return d}};
  const F=[-.033,-.011,.011,.033].map(o=>chain([[-r-.022,.024,o],[-r*.2,r+.013,o*.98],[r+.010,.006,o*.95],[r*.2,-r-.008,o*.92]],k));
  F.push(chain([[-r-.028,-.012,.026],[-r*.7,-r-.013,.038],[r*.6,-r-.013,.030]],[.016,.0135,.011]));
  const w=go(inv,wr),e=go(inv,lerp(wr,el,.22)),palm=limb([-r-.022,.006,-.026],[-r-.022,.006,.026],.021,.021),back=limb([-r-.026,.004,0],w,.029,.026),cuff=limb(w,e,.027,.034);
  const pts=[w,e,[-r-.05,-r-.03,-.055],[r+.03,r+.03,.055]],lo=[0,1,2].map(i=>Math.min(...pts.map(q=>q[i]))-.045),hi=[0,1,2].map(i=>Math.max(...pts.map(q=>q[i]))+.045);
  sculpt(b,(X,Y,Z)=>{let d=9;for(const f of F)d=smin(d,f(X,Y,Z),.004);return smin(smin(d,palm(X,Y,Z),.010),smin(back(X,Y,Z),cuff(X,Y,Z),.02),.014)},lo,hi,.0135,GLV);
  b.pop()}

// face with a neck gaiter pulled up, goggles, and a helmet with headset. Origin and size as the infantry head
export function head(b,p,{goggles=true}={}){b.push(p.H);
  const sk=ellipsoid([0,.022,0],[.098,.105,.078]),jaw=ellipsoid([.026,-.052,0],[.071,.060,.056]),nose=limb([.092,.006,0],[.104,-.026,0],.009,.0125),brow=ellipsoid([.074,.030,0],[.026,.014,.052]),neck=limb([-.016,-.05,0],[-.030,-.125,0],.060,.064);
  sculpt(b,(x,y,z)=>{const d=smin(smin(smin(smin(sk(x,y,z),jaw(x,y,z),.03),brow(x,y,z),.015),nose(x,y,z),.018),neck(x,y,z),.03);return y<-.006?d-.003-.0026*Math.sin(y*150+x*20):d},[-.125,-.185,-.105],[.135,.075,.105],.0165,(x,y)=>y<-.006?GAI:SKIN,(x,y,z)=>y>.05&&x<.05);
  const o=ellipsoid([-.006,.036,0],[.131,.119,.110]),st=(a,c,x)=>{x=Math.max(0,Math.min(1,(x-a)/(c-a)));return x*x*(3-2*x)},cut=x=>.050-.066*st(-.028,-.075,x)+.006*st(.03,.11,x);
  sculpt(b,(x,y,z)=>smax(o(x,y,z),cut(x)-y,.007),[-.150,-.035,-.125],[.138,.168,.125],.0195,camo(2),(x,y,z)=>y<cut(x)+.004&&(x*x/.0085+z*z/.0062)<1);
  for(const s of[-1,1]){b.at(-.004,.062,s*.1085,s*-.20,0,0).box(0,0,0,.128,.024,.010,.003,BLK).pop();
    b.at(-.006,-.010,s*.074,0,s>0?-Math.PI/2:Math.PI/2,0).lathe([[0,.030],[.004,.037],[.014,.038],[.032,.032],[.038,.024],[.039,0]],14,HARD,[MAT.rubber,MAT.rubber]).pop();
    strap(b,[[.052,.056,s*.096],[.046,-.004,s*.080],[.040,-.060,s*.064],[.046,-.108,s*.030],[.050,-.116,0]],.013,.003,WEBD,q=>[.1*q.x,q.y<-.08?-1:0,s*.6],false,9)}
  const arc=(r,y,n=9,k=1.12)=>Array.from({length:n},(_,i)=>{const a=(i/(n-1)*2-1)*k;return[.012+Math.cos(a)*(.094+r),y,Math.sin(a)*(.084+r)]}),out=q=>[q.x-.012,0,q.z];
  if(goggles){strap(b,arc(.006,.006),.058,.016,BLK,out,false,16);strap(b,arc(.0155,.006),.042,.003,LENS,out,false,16);strap(b,Array.from({length:12},(_,i)=>{const a=1.05+i/11*4.18;return[-.004+Math.cos(a)*.134,.055+.012*Math.cos(a),Math.sin(a)*.114]}),.024,.004,WEBD,q=>[q.x,0,q.z],false,18)}
  else{strap(b,arc(0,.004),.040,.0025,LENS,out,false,16);strap(b,arc(.0015,.026),.007,.005,BLK,out,false,16)}
  b.box(.121,.092,0,.012,.048,.044,.003,BLK);b.box(-.131,.070,0,.030,.060,.084,.008,camo(7));b.tube([[.012,-.024,-.110],[.048,-.050,-.094],[.084,-.064,-.056],[.108,-.062,-.028]],.0028,BLK,5,9);b.bag(.110,-.062,-.024,.020,.014,.014,BLK,1,8);
  b.pop()}

// Arms that stay on a weapon while it moves: two bones, one on the seat and one on the weapon. The share of the weapon grows from shoulder to hand
export function follow(geo,p){const q=geo.attributes.position,n=q.count,I=new Uint16Array(n*4),W=new Float32Array(n*4),P=new THREE.Vector3(),d=new THREE.Vector3(),t=new THREE.Vector3(),J=[0,1].map(i=>[p.sh[i],p.el[i],p.wr[i]].map(V));
  const near=(a,c)=>{d.copy(c).sub(a);const u=Math.max(0,Math.min(1,t.copy(P).sub(a).dot(d)/d.lengthSq()));return[t.copy(a).addScaledVector(d,u).distanceTo(P),u]};
  const inv=p.C.clone().invert(),loc=new THREE.Vector3();
  for(let i=0;i<n;i++){P.fromBufferAttribute(q,i);let w=0;loc.copy(P).applyMatrix4(inv);const torso=Math.abs(loc.z)<.125&&loc.x<.16&&loc.x>-.2&&loc.y>-.4;
    for(const[s,e,h]of J){const[a,u]=near(s,e),[c,v]=near(e,h);if(P.distanceTo(h)<.075||c<.062&&v>.97&&!torso||P.distanceTo(h)<.17&&t.copy(P).sub(h).dot(d.copy(h).sub(e))>0){w=1;break}if(Math.min(a,c)<.088&&!torso)w=Math.max(w,c<a?.5+.5*v:.5*u*u)}
    I[i*4+1]=1;W[i*4]=1-w;W[i*4+1]=w}
  geo.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));return geo}
// hang the man on his seat node and his weapon node. Call after both are in the unit, in their rest position
export function mount(root,seat,weapon,geo,mat,name){const m=new THREE.SkinnedMesh(geo,mat),bones=[seat,weapon].map((o,i)=>{const k=new THREE.Bone();k.name=name+(i?'_hands':'_seat');o.add(k);return k});
  m.name=name+'_mesh';m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);root.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));return m}
