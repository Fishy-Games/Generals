// Pieces made for the watch towers that other buildings can use too: a searchlight, horns, and walls for a lookout cab.
// Same rules as core/base.js: each one draws into a Builder at the local origin, in metres, at human scale.
import * as THREE from 'three';
import {MAT} from './parts.js';
import * as K from './base.js';
const {fitting:DARK,steel:STEEL,rubber:RUB,headLight:WHT}=MAT,{PI,cos,sin,atan2,hypot,max,round}=Math,{shade}=K;

// drum searchlight on a fork, standing on y=0 and facing +x. r: radius of the drum. tip: how far it looks down, in radians
export function searchlight(b,mat,dark,{r=.36,tip=.16}={}){const y=r+.36,L=r*1.25;
  b.post(0,0,0,r*.62,.07,dark,28,.012);b.post(0,.06,0,r*.46,.09,DARK,24,.012);b.box(0,.175,0,.20,.06,r*2+.22,.012,mat);
  for(const s of[-1,1]){b.box(0,.17+(y-.17)/2+.03,s*(r+.075),.12,y-.10,.035,.010,mat);b.at(0,y,s*(r+.03),0,-PI/2*s,0).cyl(0,.09,.055,STEEL,14,.008).pop();b.at(0,y,s*(r+.10),0,-PI/2*s,0).cyl(0,.05,.085,DARK,10,.012).pop()}
  b.at(0,y,0,0,0,-tip);
  b.lathe([[-L*.72,0],[-L*.72,r*.50],[-L*.52,r*.80],[-L*.30,r*.94],[L*.42,r*.94],[L*.42,r*1.04],[L*.56,r*1.04],[L*.56,r*.95],[L*.46,r*.93]],36,mat);
  for(const q of[-.24,-.14,-.04,.06,.16,.26])b.lathe([[L*q,r*.93],[L*q,r*.985],[L*q+.012,r*.985],[L*q+.012,r*.93]],36,dark);
  b.lathe([[L*.40,r*.93],[L*.44,r*.66],[L*.46,r*.30],[L*.47,0]],36,K.LAMP); // the lit front glass
  b.cyl(L*.47,L*.50,r*.16,shade(WHT,.7),18,.004);
  for(let i=-2;i<=2;i++){const z=i*r*.34,h=Math.sqrt(max(0,(r*.95)**2-z*z));b.bar([L*.545,-h,z],[L*.545,h,z],.0065,DARK,4)}b.bar([L*.545,0,-r*.94],[L*.545,0,r*.94],.0065,DARK,4);
  for(let i=0;i<4;i++){const a=(i+.5)*PI/2;b.at(L*.49,cos(a)*r*1.05,sin(a)*r*1.05).box(0,0,0,.09,.05,.05,.010,STEEL).pop()}
  b.box(-L*.10,r+.03,0,.34,.09,.16,.016,dark);b.tube([[-L*.6,r*.55,.10],[-L*.86,r*.62,.10],[-L*.86,r*.62,-.10],[-L*.6,r*.55,-.10]],.012,STEEL,6,12);b.pop();
  b.tube([[-r*.7,y-.05,.05],[-r*1.12,y-.30,.07],[-r*.72,.24,.04],[-r*.2,.12,0]],.016,RUB,6,12);return b}
// The weapon mount that takes the searchlight's place, on the same ring, facing +x and measured from y=0. GUN: height of the barrel.
// A heavy machine gun in a cradle behind a shield, its belt box on the left, a sight and a small lamp on the right
export const GUN=.74;
export function gunMount(b,mat,dark){const y=GUN;
  b.post(0,0,0,.27,.07,dark,28,.012);b.post(0,.06,0,.21,.10,DARK,24,.012);b.post(0,.15,0,.13,.28,mat,20,.02);b.box(0,.45,0,.34,.06,.36,.014,dark);
  for(const s of[-1,1]){b.box(0,y-.10,s*.155,.24,.40,.035,.012,mat);b.at(0,y,s*.17,0,-PI/2*s,0).cyl(0,.045,.055,STEEL,14,.008).pop()}
  // the gun: body, cover, cooling jacket, barrel, brake, grips
  b.box(-.16,y,0,.62,.15,.105,.014,DARK);b.box(-.12,y+.088,0,.42,.03,.095,.010,DARK);b.box(-.50,y-.01,0,.07,.17,.12,.012,STEEL);for(const s of[-1,1])b.tube([[-.53,y+.05,s*.045],[-.62,y+.05,s*.06],[-.62,y-.07,s*.06],[-.53,y-.07,s*.045]],.013,DARK,6,10);
  b.at(0,y,0).cyl(.15,.50,.042,DARK,16,.006);for(let i=0;i<5;i++)b.cyl(.19+i*.062,.205+i*.062,.047,STEEL,14,.003);b.cyl(.50,1.18,.024,DARK,12,.003);b.cyl(1.16,1.34,.036,DARK,12,.006).pop();for(const q of[1.21,1.28])b.box(q,y,0,.025,.03,.078,.003,MAT.hole);
  b.bar([.10,y-.10,0],[.62,y-.055,0],.014,STEEL,6);
  // belt box and the belt up into the gun
  b.box(-.10,y-.10,-.34,.40,.30,.24,.018,mat);b.box(-.10,y+.058,-.34,.42,.025,.26,.008,dark);b.box(-.10,y-.27,-.25,.30,.03,.22,.006,dark);for(let i=0;i<5;i++){const t=i/4;b.box(-.06,y+.07+.05*sin(PI*t),-.27+t*.21,.10,.022,.032,.004,MAT.brass)}
  // the shield: two bent plates with a slot for the barrel
  for(const s of[-1,1]){b.at(.20,y+.04,s*.30,0,s*-.22,0).box(0,0,0,.022,.74,.46,.008,mat);K.heads(b.at(.011,0,0,0,PI/2,0),[[-.18,.31,.0],[.18,.31,0],[-.18,-.31,0],[.18,-.31,0]],STEEL);b.pop().pop();b.bar([.18,y-.18,s*.30],[0,y-.22,s*.17],.013,STEEL,6)}
  b.box(.235,y+.30,0,.022,.22,.20,.006,mat);b.box(.235,y-.22,0,.022,.20,.20,.006,mat);
  // sight and lamp on the right
  b.box(.02,y+.27,.24,.34,.17,.17,.018,dark);b.box(.196,y+.27,.24,.012,.12,.12,.004,MAT.glass);b.box(.10,y+.365,.24,.24,.018,.20,.005,mat);b.box(0,y+.12,.22,.10,.16,.05,.008,DARK);
  b.at(.10,y+.02,.42).lathe([[-.10,0],[-.10,.05],[-.05,.09],[.06,.095],[.06,.085],[.03,.06],[.03,0]],20,dark).cyl(.035,.04,.08,K.LAMP,18,.002).pop();b.bar([.05,y+.02,.33],[.02,y-.06,.18],.014,STEEL,6);
  return b}
// Four rocket tubes for the same mount, two on each side of the gun. TUBES: where the front of one is
export const TUBES=[.78,GUN+.02,.70];
export function rocketTubes(b,mat,dark){const y=TUBES[1];
  for(const s of[-1,1]){b.box(-.05,y-.32,s*.42,.20,.06,.62,.012,dark);b.box(-.05,y-.18,s*.70,.34,.26,.06,.012,mat);b.bar([-.05,y-.30,s*.18],[-.05,y-.08,s*.62],.018,STEEL,6);
    for(const q of[-1,1]){const h=y+q*.135;b.at(0,h,s*.70);b.lathe([[-.70,.075],[-.74,.10],[-.70,.112],[-.60,.112],[-.58,.10],[.62,.10],[.64,.114],[.76,.114],[.78,.104],[.76,.088],[.70,.086],[.70,0]],24,mat);b.cyl(.70,.71,.084,DARK,20,.002);b.cyl(-.72,-.71,.074,DARK,18,.002);for(const p of[-.36,.0,.36])b.cyl(p-.02,p+.02,.109,dark,22,.004);b.box(.15,.108,0,.46,.02,.03,.005,STEEL);b.pop()}
    for(const p of[-.30,.30])b.box(p,y,s*.70,.05,.10,.12,.008,DARK)}
  b.tube([[-.62,y+.05,.60],[-.60,y-.22,.42],[-.30,y-.34,.20],[-.05,.30,.12]],.014,RUB,6,14);return b}
// The part of build() that both towers share: the mount at at=[x,y,z], the weapons on it, and what is hidden until it is bought
export function weaponMount(root,mk,shape,[x,y,z],mat,dark){
  const g=new THREE.Group(),mark=(n,p)=>{const o=new THREE.Object3D();o.name=n;o.position.set(...p);g.add(o)};g.name='mount';g.position.set(x,0,z);root.add(g);
  const mount=[['mount_gun',gunMount],['mount_rockets',rocketTubes]].map(([n,f])=>{const m=mk(shape(b=>{b.at(0,y,0);f(b,mat,dark);b.pop()}),n);g.add(m);return m});
  mark('gun_muzzle',[1.36,y+GUN,0]);mark('rocket_muzzle',[TUBES[0]+.05,y+TUBES[1],TUBES[2]]);
  const states={Searchlight:['mount_gun','mount_rockets'],'Machine gun':['searchlight','mount_rockets'],'Machine gun and rockets':['searchlight']};
  return{mount,states}}
// folded horn loudspeaker facing +x, its bracket at the origin
export function horn(b,mat,dark,{r=.21}={}){const L=r*1.9;b.box(-.02,0,0,.05,.16,.10,.008,DARK);b.at(L*.16,0,0);
  b.lathe([[0,0],[0,r*.38],[L*.16,r*.42],[L*.42,r*.52],[L*.74,r*.78],[L*.94,r],[L,r*1.03],[L*.985,r*.97],[L*.74,r*.70],[L*.44,r*.44],[L*.40,r*.12]],28,mat);
  b.lathe([[L*.40,r*.44],[L*.58,r*.25],[L*.72,r*.22],[L*.74,0]],18,dark);b.pop();return b}
// upright pole with horns pointing the given ways (radians), h high
export function hornPole(b,h,ways,mat,dark){b.box(0,.02,0,.24,.04,.24,.006,dark);b.post(0,.03,0,.032,h,dark,10);b.post(0,h,0,.045,.05,DARK,10,.01);ways.forEach(a=>{b.at(0,h-.16,0,0,a,0).at(.05,0,0);horn(b,mat,dark);b.pop().pop()});return b}
// One side of a lookout cab, from a to c on the floor plan ([x,z] points, going round so that the outside is on the left of the way a to c).
// y0 floor, sill and head: bottom and top of the open slot, y1 top. style 'plate': bolted armour, 'sheet': ribbed steel sheet
export function cabWall(b,a,c,{y0,sill,head,y1,t=.08,mat,dark,core=dark,style='plate',gap,flap=.5,lift=.42,skirt=.12}){
  const dx=c[0]-a[0],dz=c[1]-a[1],L=hypot(dx,dz),th=atan2(-dz,dx);
  b.at((a[0]+c[0])/2,0,(a[1]+c[1])/2,0,th,0);
  const spans=gap?[[-L/2,gap[0]],[gap[1],L/2]]:[[-L/2,L/2]];
  const skin=(u0,u1,v0,v1)=>{const w=u1-u0,h=v1-v0,u=(u0+u1)/2,v=(v0+v1)/2;b.box(u,v,-t/2,w,h,t,.004,core);
    if(style==='plate'){const n=max(1,round(w/.95));for(let i=0;i<n;i++){const p=u0+(i+.5)*w/n;b.box(p,v,.022,w/n-.012,h-.012,.044,.010,mat);if(h>.3)K.heads(b,[[-1,-1],[1,-1],[-1,1],[1,1]].map(([s,q])=>[p+s*(w/n/2-.07),v+q*(h/2-.07),.044]),STEEL)}}
    else{b.box(u,v,.008,w-.006,h-.006,.016,.003,mat);const n=max(2,round(w/.15));for(let i=0;i<n;i++)b.box(u0+(i+.5)*w/n,v,.022,.055,h-.05,.030,.010,mat);for(const q of[v0+.03,v1-.03])b.box(u,q,.035,w,.055,.028,.006,dark)}};
  for(const[u0,u1]of spans){if(u1-u0<.05)continue;const w=u1-u0,u=(u0+u1)/2;skin(u0,u1,y0-skirt,sill);skin(u0,u1,head,y1);
    b.box(u,sill+.02,-.01,w,.05,t+.12,.010,dark);b.box(u,head-.015,-.01,w,.05,t+.10,.010,dark);
    for(const e of[u0,u1])b.box(e+(e===u0?.03:-.03),(sill+head)/2,-t/2,.07,head-sill,t,.008,dark);
    // armoured flap over the slot, propped open on two struts
    if(flap&&w>.45){const f=w-.10,y=head+.05;b.at(u,y,.065,-lift,0,0).box(0,0,flap/2,f,.026,flap,.007,mat).box(0,-.018,flap*.55,f-.10,.014,.05,.004,dark).pop();b.at(u-f/2,y,.06).cyl(0,f,.017,STEEL,8,.003).pop();
      for(const s of[-1,1])b.bar([u+s*(f/2-.05),sill+.10,.02],[u+s*(f/2-.05),y+sin(lift)*flap*.8-.02,.065+cos(lift)*flap*.8],.009,DARK,5)}}
  if(gap){const[g0,g1]=gap;b.box((g0+g1)/2,y1-.09,-t/2,g1-g0,.18,t,.006,dark)}
  b.pop();return th}
