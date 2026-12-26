// Tu-95MS bomber. x forward, y up, z right, metres. Shapes are given by d, the distance back from the middle, so X turns it into x.
// Engines and main legs are drawn on the centre line (z = 0) and set in place afterwards, so all four engines share their shapes
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage,plate,wing} from '../../../core/airframe.js';
import {curve,steps,sheet,slab,panel,seam,setMoving} from '../../../core/jet.js';

export const meta={
  id:'tu-95',name:'Tu-95',faction:'russia',kind:'aircraft',
  twin:'ac-130',
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres. The refuelling probe sits inside the length, so hull and overall are the same
  size:{hull:49.13,height:12.12,overall:49.13,span:50.04},
  contact:[9,7.4],shelter:[0,0],dust:.06,gunLimits:[-25,40],
  view:{close:56,look:4.6,soft:3.4,clear:{plants:46,props:[30,30]},doors:[
    ['Bomb bay open',{bays:1},[.84,3.5,-.03,0,.03,0],0,2.8],['Control check',{pitch:.9,roll:.7,yaw:.8},[.70,3.55,.22,0,.03,0]],
    ['Gear folding',{gear:.5},[.84,-.35,-.03,0,.03,0],0,2.2],['In flight, gear up',{gear:1},[.70,.62,.12,0,.03,0]]]},
  sources:['https://www.airforce-technology.com/projects/tu95bear/','https://en.wikipedia.org/wiki/Tupolev_Tu-95','https://dayvectors.airvectors.net/avbear.html','https://commons.wikimedia.org/wiki/File:Tupolev_Tu-95MS_3-view.svg','https://commons.wikimedia.org/wiki/File:Tupolev_Tu-95MS_RF-94126_12_red_at_ARMY-2022.jpg'],
  known:['This is the Tu-95MS outside. The real MS carries cruise missiles on a drum in its bay. Free-fall bombs were the job of earlier versions such as the Tu-95M, so the twelve bombs are this game\'s choice',
    'Height is published as 12.12 m, 13.3 m and 13.4 m. 12.12 is used, because that fits the hall, so the tail fin and legs are a little shorter than on drawings that give 13.3 m',
    'Length is published as 46.2 to 49.5 m, depending on the version and the probe. 49.13 with the probe is used','The real one is silver or pale grey. Here it is olive green, because Russia is olive green',
    'No source gives which way each propeller turns: the front one turns clockwise seen from behind, and the rear one the other way','The propellers turn at a watchable speed, and the blades do not change pitch',
    'The flaps droop with the climb lever, because the viewer has no lever for them','Doors, struts and folding are worked out from photographs. The folding side struts turn with the leg','Tyres and shock struts do not squash, and the nose wheels do not steer yet',
    'The tail gunner\'s cabin and the navigators\' cabin have dark windows and nothing inside','The wing pylons for extra missiles are left off','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:GRN,dark:GRN2,panel:PAN}=PAINT.russia,{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,olive:OLV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{PI,sin,cos,abs,sqrt,min,max}=Math,H=PI/2,TAU=PI*2,X=d=>-d,mix=(a,b,t)=>a+(b-a)*t,LINE={...PAN,p:.6},STUD={...DARK,r:.5},BLADE={...DARK,r:.6,m:.1},AMBER={...BRASS,r:.7,m:0},pale={...CAN2,r:.7},YC=4.15;
const sides=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}},across=(b,x,y,z,f)=>{b.at(x,y,z,0,-H,0);f(b);b.pop()};
function beam(b,p,q,w,h,mat,up=[0,1,0],bev=.012){const P=V(...p),Q=V(...q),d=Q.clone().sub(P).normalize(),s=d.clone().cross(V(...up)).normalize().multiplyScalar(w/2),u=s.clone().cross(d).normalize().multiplyScalar(h/2),r=c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,e])=>c.clone().addScaledVector(s,a).addScaledVector(u,e).toArray());return b.loft(r(P),r(Q),bev,mat)}

// ---------- body, nose bulge, engine pods: [x, height of the widest line, up, down, half width, squareness above, below]
const rows=r=>skin(r.map(([x,y,up,down,w,n=2.1,nb=2.1])=>({x,y,up,down,w,n,nb}))),R=1.45;
const HULL=rows([[-22.75,4.42,.52,.52,.36],[-22.5,4.42,.70,.68,.47],[-21.6,4.42,.86,.77,.57],[-19.4,4.38,1.08,.94,.76],[-15.7,4.30,1.27,1.19,1.03],[-11.7,4.19,1.40,1.36,1.28],[-7.5,YC,R,R,1.43],[-5,YC,R,R,R],[15,YC,R,R,R],[17.6,YC,R,R,1.44],[18.22,YC,1.43,R,1.42],[18.55,YC,1.20,1.44,1.41],[18.92,YC,.955,1.43,1.39],[19.4,YC,.90,1.40,1.35],[20.5,4.12,.80,1.2,1.20],[21.4,4.08,.68,.9,.96],[21.95,4.06,.48,.6,.66],[22.18,4.05,.24,.3,.34],[22.25,4.05,.02,.02,.02]]);
const DOME=rows([[17.9,3.45,.3,.76,.9],[18.6,3.45,.55,.83,1.20],[19.6,3.46,.72,.90,1.33],[20.8,3.48,.76,.90,1.28],[21.7,3.50,.68,.78,1.05],[22.25,3.51,.48,.54,.72],[22.5,3.52,.24,.28,.36],[22.58,3.52,.02,.02,.03]]);
const hull=(d,a,o=0)=>HULL(X(d),a,o),EY=3.65,EZ=[6.4,12.25],EX=[0,-3.3]; // engines: height, distance out, how far the outer one stands behind the inner
const POD=rows([[-3.28,3.62,.03,.03,.03],[-3.15,3.62,.18,.20,.18],[-2.75,3.62,.42,.48,.46],[-1.9,3.61,.70,.78,.76],[-.6,3.60,.84,.92,.93,2.2,2.7],[3.4,3.60,.86,.94,.94,2.2,2.8],[5,3.62,.86,.94,.89,2.1,2.4],[7.5,EY,.85,.93,.84],[10,EY,.84,.90,.82],[11.3,EY,.79,.83,.77],[11.85,EY,.71,.74,.70],[12,EY,.66,.68,.66]]);
const OUT=rows([[4.0,4.02,.03,.03,.03],[4.3,3.98,.18,.16,.22],[5.4,3.86,.52,.50,.52],[7,3.72,.76,.82,.76],[8.6,EY,.84,.92,.83],[10,EY,.84,.90,.82],[11.3,EY,.79,.83,.77],[11.85,EY,.71,.74,.70],[12,EY,.66,.68,.66]]);
const pod=(d,a,o=0)=>POD(X(d),a,o);
// openings: from and to (distance back), where a leg's own slot starts, the angle round the body where they stop, the roof inside
const BAY={f:hull,d:[-3.7,3.8],a:2.44,top:5.0,in:1},NW={f:hull,d:[-18.30,-14.28],slot:-17.45,a:2.74,top:3.92,in:1},MW={f:pod,d:[-3.35,1.75],slot:-2.35,a:2.08,top:4.22,in:.93};
const inWell=(W,d,a)=>d>W.d[0]&&d<W.d[1]&&abs(a)>W.a;
// cockpit windows on each side: [x from, x to, angle from, angle to]
const PANES=[[18.27,18.86,.045,.46],[18.27,18.86,.53,.93],[17.42,18.14,.72,1.16],[16.72,17.33,.78,1.16]],inPane=(x,a,P=PANES)=>P.some(p=>x>p[0]&&x<p[1]&&abs(a)>p[2]&&abs(a)<p[3]);

// ---------- thin surfaces: le(h), te(h), half thickness half(h) and place(h,d,q), where q is the distance off the middle plane
const th=c=>c<=0||c>=1?0:max(0,(1.4845*sqrt(c)-.63*c-1.758*c*c+1.4215*c**3-.518*c**4)*2),one=r=>{const c=curve(r);return h=>c(h)[0]},line=r=>{const c=curve(r,true);return h=>c(h)[0]};
const SPAN=25.02,TS=7.39,TOP=11.78,FF=6.25;
const WING={le:line([[0,-12.4],[12.25,-3.58],[25.02,4.6]]),te:line([[0,-3.75],[7.2,-.77],[14.5,2.35],[25.02,7.45]]),half:line([[0,.56],[6.4,.42],[12.25,.32],[25.02,.13]]),place:(h,d,q)=>V(X(d),YC+.28-h*.031+q,h)};
const TAIL={le:h=>15.3+h*.892,te:h=>21.0+h*.46,half:h=>mix(.27,.09,h/TS),place:(h,d,q)=>V(X(d),5.66+h*.022+q,h)};
const FIN={le:one([[5.2,11.2],[5.6,11.9],[5.95,13.5],[6.35,15.15],[7.1,16.2],[TOP,21.25]]),te:line([[5.2,21.9],[TOP,24.12]]),half:line([[5.2,.40],[7,.34],[TOP,.13]]),place:(h,d,q)=>V(X(d),h,q)};
const hW=z=>mix(WING.le(z),WING.te(z),.77),hT=z=>mix(TAIL.le(z),TAIL.te(z),.66),hF=h=>FIN.te(h)-mix(2.35,1.15,(h-FF)/(TOP-FF));
const FI=[1.75,5.25],FO=[7.6,14.0],AIL=[14.5,24.0],EL=[.95,7.0],RUD=[FF,11.45];
const thick=(S,h,d)=>max(.006,S.half(h)*th((d-S.le(h))/(S.te(h)-S.le(h)))),VS=[0,.004,.014,.035,.075,.14,.24,.38,.54,.70,.85,.95,1];
function foil(b,S,hs,a,z,mat,{round,tip,vs=VS}={}){const f=s=>(h,v)=>{const A=a(h),d=mix(A,z(h),v),r=thick(S,h,A+.001),k=round&&d-A<r?sqrt(max(0,1-(1-(d-A)/r)**2)):1,e=tip!==undefined&&h>tip-.3?.25+.75*sqrt(max(0,(tip-h)/.3)):1;return S.place(h,d,s*max(.004,thick(S,h,d)*k*e))};return slab(b,f(1),f(-1),hs,vs,mat)}
const onFoil=(S,s)=>(h,d)=>S.place(h,d,s*thick(S,h,d));
// a row of n flush fasteners on a sheet, facing away from a point inside
function studs(b,f,p,q,n,I,r=.016){for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5,u=mix(p[0],q[0],t),v=mix(p[1],q[1],t),c=f(u,v),e=.004,N=f(u+e,v).sub(f(u-e,v)).cross(f(u,v+e).sub(f(u,v-e))).normalize();if(N.dot(c.clone().sub(V(...I)))<0)N.negate();const a=V(1,0,0).addScaledVector(N,-N.x).normalize(),k=N.clone().cross(a);c.addScaledVector(N,.008);
  b.fan([...Array(5).keys()].map(j=>c.clone().addScaledVector(a,cos(j*TAU/5)*r).addScaledVector(k,sin(j*TAU/5)*r)),Array(5).fill(N),STUD,.5)}}
const joint=(b,f,S,h,end,I)=>seam(b,f,[.0005,.004,.012,.03,.07,.14,.26,.42,.6,.8,1].map(t=>[h,mix(S.le(h),end,t)]),I,LINE,{w:.03,h:.006,step:.6});
const edge=(b,S,h0,h1,n,v)=>{for(const q of[1,-1]){const f=onFoil(S,q);sheet(b,(h,t)=>{const p=f(h,S.le(h)+t);return p.add(S===FIN?V(.005,0,q*.005):V(.005,q*.005,0))},steps(h0,h1,n),[0,.006,.02,.05,.10,v],PAN,{face:S.place((h0+h1)/2,S.te((h0+h1)/2),0).toArray()})}};

// the inside of a bay: a roof, two walls, and ends cut to the shape of the belly
function well(b,W,ribs=5){const{f,d:[d0,d1]}=W,as=steps(W.a,TAU-W.a,14),low=d=>f(d,W.a),c=[X((d0+d1)/2),(W.top+low(d0).y)/2,0],k=t=>mix(1,W.in,t),n=9;
  sheet(b,(d,t)=>V(X(d),W.top,mix(-1,1,t)*low(d).z*W.in),steps(d0,d1,n),[0,1],pale,{toward:c});
  sides(b,()=>sheet(b,(d,t)=>{const p=low(d);return V(p.x,mix(p.y,W.top,t),p.z*k(t))},steps(d0,d1,n),[0,1],pale,{toward:c}));
  for(const d of[d0,d1])sheet(b,(a,t)=>{const p=f(d,a);return V(p.x,mix(p.y,W.top,t),p.z*k(t))},as,[0,1],pale,{toward:c});
  for(const d of steps(d0+.35,d1-.35,ribs)){b.box(X(d),W.top-.03,0,.07,.07,low(d).z*1.9*W.in,.01,GRN2);sides(b,()=>{const p=low(d);beam(b,[p.x,p.y+.05,p.z-.03],[p.x,W.top-.02,p.z*W.in-.03],.07,.06,GRN2,[0,0,1],.01)})}
  sides(b,()=>{b.tube([[X(d0+.1),W.top-.10,low(d0).z*.72],[X((d0+d1)/2),W.top-.09,low((d0+d1)/2).z*.66],[X(d1-.1),W.top-.10,low(d1).z*.72]],.022,STEEL,6,10);b.bar([X(d0+.1),W.top-.42,low(d0).z*.92],[X(d1-.1),W.top-.42,low(d1).z*.92],.016,DARK,6)})}

const plates=(b,s,list,mat=GRN)=>{for(const[x0,x1,a0,a1,h=.012]of list){plate(b,s,[x0-.025,x1+.025],[a0-.018,a1+.018],.004,DARK,{bevel:.004,nx:4,na:4,base:0});plate(b,s,[x0,x1],[a0,a1],h,mat,{bevel:.018,nx:4,na:4})}};
function body(b){
  const xs=[...PANES.flatMap(p=>[p[0],p[1]]),...BAY.d.map(X),...NW.d.map(X),18.92,19.35,21.9],ang=[...PANES.flatMap(p=>[p[2],p[3]]),BAY.a,NW.a,.62].flatMap(a=>[a,-a]);
  fuselage(b,HULL,(x,a)=>inPane(x,a)||inWell(BAY,-x,a)||inWell(NW,-x,a)?null:x>18.92&&abs(a)<.62?PAN:GRN,{nx:76,na:48,cuts:xs,angles:ang});
  well(b,BAY,8);well(b,NW,4);fuselage(b,DOME,(x,a)=>GRN2,{nx:26,na:40});
  const f=hull,I=[0,YC,0],ring=(d,a0,a1)=>seam(b,f,steps(a0,a1,18).map(a=>[d,a]),[X(d),YC,0],LINE,{w:.03,h:.006,step:.6}),long=(a,d0,d1)=>seam(b,f,steps(d0,d1,8).map(d=>[d,a]),I,LINE,{w:.022,h:.006,step:1.6});
  sides(b,()=>{for(const d of[-16.3,-14.2,-12,5.6,8.2,10.8,13.6,16.6,19.2,21.4])ring(d,.01,d>-18.4&&d<-14.5?NW.a:PI);for(const d of[-1.2,1.4])ring(d,.01,1.2);for(const d of[-16.25,-14.15,5.65,8.25,10.85,13.65])studs(b,f,[d,.1],[d,d>-18.4&&d<-14.5?2.6:3],26,I);
    long(.62,-16.3,15);long(1.62,-18,-11.9);long(1.75,4.2,21.4);long(2.3,4.2,16);long(1.15,4.2,13);studs(b,f,[4.4,1.72],[13.4,1.72],46,I);studs(b,f,[4.4,.66],[13.4,.66],46,I)});
  for(const s of[1,-1]){const m=l=>l.map(([x0,x1,a0,a1,...r])=>s>0?[x0,x1,a0,a1,...r]:[x0,x1,-a1,-a0,...r]);
    plates(b,HULL,m([[13.9,14.5,.95,1.25],[12.5,13.4,1.75,2.05],[-7.6,-6.7,1.3,1.62],[-10.4,-9.7,1.9,2.2],[-12.9,-12.2,1.25,1.7],[-17.6,-16.9,1.7,2.2],[-20.3,-19.6,1.25,1.95,.02]]));
    // small round windows for the crew behind the pilots, the gunner's side windows
    plates(b,HULL,m([[15.55,15.95,1.02,1.28,.008],[14.75,15.1,1.02,1.28,.008]]),GLASS);plates(b,HULL,m([[-22.35,-21.75,.50,1.02,.02],[-22.35,-21.75,1.12,1.60,.02]]),GLASS);
    // blister on each side of the tail body, and a scoop ahead of the wing
    b.at(-6.9,4.30,s*1.42,0,0,0,[1,.62,.5]).lathe([[-.75,0],[-.70,.10],[-.4,.28],[.1,.36],[.4,.28],[.58,.12],[.62,0]],20,GRN2).pop();b.at(12.7,3.7,s*1.42,0,0,0,[1,.8,.55]).lathe([[-.6,0],[-.5,.14],[-.1,.28],[.35,.30],[.42,.26],[.30,.22],[.30,0]],20,GRN2,[,,,,,HOLE]).pop()}
  // window frames
  for(const s of[1,-1])for(const[x0,x1,a0,a1]of PANES){const o={bevel:.008,nx:5,na:4},w=.045,k=.035;plate(b,HULL,[x0-w,x1+w],[s*(a0-k),s*a0],.018,PAN,{...o,na:1});plate(b,HULL,[x0-w,x1+w],[s*a1,s*(a1+k)],.018,PAN,{...o,na:1});plate(b,HULL,[x0-w,x0],[s*a0,s*a1],.018,PAN,{...o,nx:1});plate(b,HULL,[x1,x1+w],[s*a0,s*a1],.018,PAN,{...o,nx:1})}
  // the refuelling pipe runs from the nose along the right side to the wing
  b.tube([[20.6,4.62,.86],[19.6,4.42,1.33],[18.4,4.16,1.45],[16,4.05,1.48],[12.6,4.05,1.48],[11.6,4.1,1.40]],.085,GRN2,10,30);
  // roof: two long flat aerials, three domes, blade aerials, beacon
  for(const[x0,x1,z]of[[8.55,12.2,.02],[-4.2,-.95,-.35]]){const y=HULL(x0,0).y;b.prism([[x0,y-.12],[x0+.12,y+.13],[x1-.35,y+.13],[x1,y-.12]],z-.17,z+.17,.03,GRN2)}
  for(const[x,r]of[[-6.75,.36],[-5.5,.28],[-4.85,.26]]){const y=HULL(x,0).y;b.at(x,y-.05,0,0,0,H).lathe([[0,r+.06],[.09,r+.05],[.10,r]],26,GRN2).lathe([[.10,r],[.10+r*.35,r*.86],[.10+r*.58,r*.5],[.10+r*.66,0]],26,GLASS).pop()}
  for(const[x,h]of[[16.6,.55],[7.2,.34],[-2.2,.4]]){const y=HULL(x,0).y-.03;b.prism([[x+.18,y],[x-.02,y+h],[x-.16,y+h],[x-.18,y]],.3-.016,.3+.016,.006,DARK)}
  b.at(13.1,HULL(13.1,0).y-.03,0,0,0,H).lathe([[0,.13],[.05,.13],[.06,.10],[.14,.09],[.19,.05],[.20,0]],20,RED,[GUNM,GUNM]).pop();
  // belly: a flat radar bulge behind the nose, aerials, tail bumper
  b.at(13.4,2.74,0,0,0,0,[1,.42,.85]).lathe(steps(0,1,14).map(t=>[1.2*-cos(t*PI),.56*sin(t*PI)**.8]),24,GRN2).pop();
  for(const[x,h]of[[19.3,.36],[19.8,.30],[-7.2,.26],[-10.4,.28]]){const y=(x>18?DOME:HULL)(x,PI).y+.03;b.prism([[x+.17,y],[x-.06,y-h],[x-.18,y-h],[x-.16,y]],-.016,.016,.006,DARK)}
  {const x=-17.2,y=HULL(x,PI).y;b.loft([[x+.45,y+.05,-.12],[x+.45,y+.05,.12],[x-.35,y+.05,.10],[x-.35,y+.05,-.10]],[[x+.10,y-.36,-.09],[x+.10,y-.36,.09],[x-.25,y-.34,.08],[x-.25,y-.34,-.08]],.03,DARK)}
  // nose: joint of the radar cover, lamp bulge under the probe, the probe itself with its hoses
  for(const x of[18.7])sides(b,()=>seam(b,(X_,a)=>DOME(X_,a),steps(1.3,PI,12).map(a=>[x,a]),[x,3.4,0],LINE,{w:.03,h:.006}));
  sides(b,()=>{studs(b,(x,a)=>DOME(x,a),[18.85,1.4],[18.85,3.05],16,[18.8,3.4,0]);b.at(21.35,4.18,.62,0,.35,0,[1,.7,.8]).lathe([[-.5,0],[-.4,.18],[0,.26],[.32,.20],[.36,.16]],20,GRN2).lathe([[.35,.165],[.42,.10],[.44,0]],20,GLASS).pop()});
  b.at(0,PY,0);b.lathe([[19.5,0],[19.7,.13],[20.4,.24],[21.6,.24],[22.1,.19],[22.2,.115]],24,PAN).lathe([[22.1,.115],[23.7,.105],[23.72,.135],[23.86,.135],[23.88,.10],[24.28,.085],[24.30,.115],[24.38,.115],[24.44,.08],[24.565,.05],[24.565,0]],22,GRN2,[,GUNM,GUNM,GUNM,,GUNM,GUNM,GUNM,GUNM,STEEL]);b.box(20.9,-.17,0,1.9,.24,.30,.05,PAN);for(let i=0;i<8;i++){const a=i*PI/4;b.at(22.13,cos(a)*.16,sin(a)*.16).cyl(-.01,.05,.016,STEEL,6,.003).pop()}b.pop();
  // pitot tubes
  sides(b,()=>{const p=HULL(19.7,1.5);b.bar([p.x-.1,p.y,p.z-.03],[p.x+.05,p.y+.02,p.z+.16],.018,STEEL,8);b.bar([p.x+.03,p.y+.02,p.z+.16],[p.x+.42,p.y+.02,p.z+.16],.014,STEEL,8)});
  // tail end: the ring the gun turret turns in
  b.at(TT[0],TT[1],0).lathe([[.55,0],[.55,.50],[.30,.53],[.16,.50],[.16,.45],[.30,.42],[.30,0]].reverse(),32,GRN2).pop()}
const PY=4.86,TT=[-22.72,4.14];

// ---------- cockpit: seen only through the windows and from the pilot's seat
const EYE=[17.28,5.19,-.52],FL=3.95;
function cockpit(b){const Q=PANES.map(([a,c,d,e])=>[a+.035,c-.035,d+.028,e-.028]),x0=16.35,x1=18.93,c=[17.4,4.6,0],as=steps(-2.1,2.1,30,...Q.flatMap(p=>[p[2],p[3],-p[2],-p[3]])),xs=steps(x0,x1,12,...Q.flatMap(p=>[p[0],p[1]]));
  sheet(b,(x,a)=>HULL(x,a,-.05),xs,as,(x,a)=>inPane(x,a,Q)?null:x>18.2?DARK:OLV,{toward:c});sheet(b,(a,t)=>HULL(x0,a,-.05).lerp(V(x0,4.2,0),t),steps(-2.1,2.1,24),[0,1],OLV,{toward:c});
  b.box(17.6,FL-.04,0,2.6,.08,2.6,.01,DARK);
  for(const s of[1,-1]){for(const a of[.02,.495,1.0])b.tube(steps(18.2,18.92,4).map(x=>HULL(x,s*a,-.05).toArray()),.024,DARK,6,8);for(const x of[18.21,17.37,16.62])b.tube(steps(.02,1.5,8).map(a=>HULL(x,s*a,-.055).toArray()),.026,DARK,6,12)}
  // shelf over the instruments, the panel with its dials, middle stand with throttles
  b.loft([[18.20,4.90,-1.16],[18.20,4.90,1.16],[18.95,4.97,1.12],[18.95,4.97,-1.12]],[[18.20,4.94,-1.16],[18.20,4.94,1.16],[18.95,5.02,1.12],[18.95,5.02,-1.12]],.012,STRAP);
  b.loft([[18.36,FL,-1.2],[18.36,FL,1.2],[18.7,FL,1.2],[18.7,FL,-1.2]],[[18.30,4.90,-1.2],[18.30,4.90,1.2],[18.7,4.90,1.2],[18.7,4.90,-1.2]],.01,PAN);
  const dial=(y,z,r)=>{b.at(mix(18.36,18.30,(y-FL)/.95)-.002,y,z,0,PI,0).lathe([[0,r+.012],[.022,r+.012],[.026,r]],18,GUNM).lathe([[.016,r],[.016,0]],18,HOLE).pop();b.at(18.29-.0,y,z,.8*z*9,0,0);b.box(.0,r*.3,0,.004,r*.75,.007,.001,WHT);b.pop()};
  for(const m of[-.52,.52]){dial(4.77,m,.082);dial(4.77,m-.2,.066);dial(4.77,m+.2,.066);dial(4.57,m,.07);dial(4.57,m-.18,.055);dial(4.57,m+.18,.055);dial(4.78,m+(m>0?.38:-.38),.05)}for(let i=0;i<3;i++)for(let j=0;j<4;j++)dial(4.78-i*.115,-.165+j*.11,.036);for(let i=0;i<10;i++)b.box(18.29,4.872,-.45+i*.1,.012,.022,.05,.003,i%3?DARK:AMBER);
  b.box(17.78,4.22,0,.95,.54,.34,.03,PAN);for(let i=0;i<4;i++){const z=-.105+i*.07;b.bar([17.95,4.48,z],[18.02,4.66,z],.008,STEEL,7);b.box(18.025,4.675,z,.04,.045,.045,.01,i%2?DARK:AMBER)}for(let i=0;i<4;i++)for(let j=0;j<4;j++)b.box(17.45+i*.09,4.495,-.10+j*.066,.03,.02,.018,.003,(i+j)%3?STEEL:RED);
  // overhead switches
  b.box(17.7,5.45,0,.62,.05,.44,.012,PAN);for(let i=0;i<6;i++)for(let j=0;j<5;j++)b.box(17.46+i*.095,5.415,-.16+j*.08,.022,.03,.014,.002,(i*j)%4?STEEL:AMBER);
  sides(b,()=>{const z=.52; // seat, control wheel on its column
    b.box(17.02,4.32,z,.52,.14,.50,.04,CAN2);b.loft([[16.80,4.38,z-.25],[16.92,4.38,z-.25],[16.92,4.38,z+.25],[16.80,4.38,z+.25]],[[16.62,5.0,z-.22],[16.74,5.0,z-.22],[16.74,5.0,z+.22],[16.62,5.0,z+.22]],.03,CAN2);b.box(16.65,5.14,z,.11,.2,.28,.03,CAN2);b.box(17.0,4.1,z,.40,.32,.40,.02,DARK);
    b.bar([18.02,FL,z],[17.93,4.74,z],.032,DARK,10);b.box(17.92,4.77,z,.07,.10,.11,.015,DARK);b.tube([[17.86,4.97,z-.185],[17.87,4.86,z-.20],[17.88,4.76,z-.15],[17.89,4.75,z],[17.88,4.76,z+.15],[17.87,4.86,z+.20],[17.86,4.97,z+.185]],.018,DARK,8,22);
    b.box(17.75,4.36,1.16,1.0,.34,.18,.02,PAN);for(let i=0;i<7;i++)b.box(17.4+i*.12,4.54,1.14,.03,.03,.02,.003,i%3?STEEL:AMBER)})}
function glazing(b){for(const s of[1,-1])for(const[x0,x1,a0,a1]of PANES)plate(b,HULL,[x0-.01,x1+.01],[s*(a0-.008),s*(a1+.008)],.004,GLASS,{nx:5,na:5,bevel:.004,base:-.02})}

// ---------- wings and tail
function wings(b){sides(b,s=>{const W=WING,g=.02,cut=z=>hW(z)+.02,part=(z0,z1,z,o)=>foil(b,W,steps(z0,z1,max(1,Math.round((z1-z0)/1.3)),7.2,12.25,14.5),W.le,z,GRN,o);
  part(.9,FI[0]-g,W.te);part(FI[0]-g,FI[1]+g,cut);part(FI[1]+g,FO[0]-g,W.te);part(FO[0]-g,FO[1]+g,cut);part(FO[1]+g,AIL[0]-g,W.te);part(AIL[0]-g,AIL[1]+g,cut);foil(b,W,[AIL[1]+g,24.4,24.72,24.88,24.96,SPAN],W.le,W.te,GRN,{tip:SPAN});
  for(const[z0,z1,n]of[[1.6,5.4,3],[7.4,11.3,3],[13.2,24.4,8]])edge(b,W,z0,z1,n,.22);
  for(const q of[1,-1]){const f=onFoil(W,q),I=[X(-.5),4.1,9];for(const z of[FI[0]-g,FI[1]+g,FO[0]-g,FO[1]+g,AIL[0]-g,AIL[1]+g])joint(b,f,W,z,hW(z)-g,I);for(const z of[3.4,9.4,11.4,16.4,18.6,20.8,22.6])joint(b,f,W,z,hW(z)-g,I);
    for(const t of[.22,.5])seam(b,f,steps(1.7,24.4,16).map(z=>[z,mix(W.le(z),W.te(z),t)]),I,LINE,{w:.024,h:.006,step:1.6});
    for(const[z0,z1,n]of[[1.8,5.2,20],[7.7,11.2,20],[13.3,24.3,60]]){const at=(z,t)=>[z,mix(W.le(z),W.te(z),t)];studs(b,f,at(z0,.24),at(z1,.24),n,I);studs(b,f,at(z0,.735),at(z1,.735),n,I)}
    for(const z of[2.6,4.4,8.6,10.4,15.4,17.5,19.7,21.7]){const m=mix(W.le(z),W.te(z),.36);panel(b,(d,h)=>f(h,d),[m-.22,m+.22],[z-.28,z+.28],[X(m),4.1,z],GRN2,{h:.009,back:.002,nu:3,nv:3,bevel:.02})}}
  // three fences stand on top of each wing and steer the air
  for(const z of[8.95,14.25,21.2]){const f=onFoil(W,1),l=W.le(z)+.12,e=W.te(z)-.25,top=steps(0,1,10).map(t=>{const p=f(z,mix(l,e,t));return[p.x,p.y+.30*min(1,t*7+.12)*min(1,(1-t)*9+.2)]}),bot=steps(0,1,5).map(t=>{const p=W.place(z,mix(l,e,t),0);return[p.x,p.y]});b.prism([...top,...bot.reverse()],z-.016,z+.016,.008,GRN2)}
  // fairings over the flap tracks
  for(const z of[2.6,4.4,8.7,10.8,13.0]){const d=hW(z),y=W.place(z,d,-thick(W,z,d)).y;b.at(X(d+.05),y-.02,z,0,0,.05,[1,.9,.55]).lathe([[-1.1,0],[-1.0,.06],[-.5,.17],[.1,.20],[.6,.14],[.95,.04],[1,0]],14,GRN2).pop()}
  // tip: position light, wicks
  {const p=W.place(24.93,W.le(24.93)+.25,0);b.at(p.x,p.y,p.z,0,.6,0,[1,.6,.6]).lathe([[-.22,0],[-.16,.09],[.05,.12],[.18,.08],[.24,0]],16,s>0?GLASS:RED).pop();for(const z of[24.3,24.6,24.85]){const e=W.place(z,W.te(z)-.02,0);b.bar([e.x,e.y,e.z],[e.x-.28,e.y-.01,e.z],.009,DARK,5)}}
  // landing light in the front edge
  {const z=3.3,p=W.place(z,W.le(z),0);b.at(p.x-.10,p.y,p.z,0,.62,0).lathe([[0,.13],[.10,.13],[.12,.11],[.10,.10]],18,GUNM).lathe([[.10,.10],[.13,0]],18,WHT).pop()}})}
function tail(b){sides(b,()=>{const F=TAIL,cut=h=>hT(h)+.015;foil(b,F,steps(.15,EL[0]-.02,2),F.le,F.te,GRN);foil(b,F,steps(EL[0]-.02,EL[1]+.02,6),F.le,cut,GRN);foil(b,F,[EL[1]+.02,7.12,7.24,7.32,TS],F.le,F.te,GRN,{tip:TS});edge(b,F,1.2,6.95,5,.16);
    for(const q of[1,-1]){const f=onFoil(F,q),I=F.place(3,20,0).toArray();for(const h of[EL[0]-.02,2.4,4,5.6,EL[1]+.02])joint(b,f,F,h,hT(h)-.02,I);studs(b,f,[1.1,hT(1.1)-.1],[6.8,hT(6.8)-.1],34,I);studs(b,f,[1.1,mix(F.le(1.1),F.te(1.1),.26)],[6.8,mix(F.le(6.8),F.te(6.8),.26)],34,I)}});
  const F=FIN,cut=h=>hF(h)+.015;foil(b,F,steps(5.2,FF-.02,7),F.le,F.te,GRN);foil(b,F,steps(FF-.02,RUD[1]+.02,8,6.6,7.1),F.le,cut,GRN);foil(b,F,[RUD[1]+.02,TOP-.1,TOP],F.le,F.te,GRN);edge(b,F,6.9,11.6,6,.18);
  for(const q of[1,-1]){const f=onFoil(F,q),I=F.place(8,19.8,0).toArray();for(const h of[FF+.6,8,9.2,10.4,RUD[1]+.02])joint(b,f,F,h,hF(h)-.02,I);studs(b,f,[6.6,hF(6.6)-.1],[11.3,hF(11.3)-.1],30,I);studs(b,f,[7.2,mix(F.le(7.2),F.te(7.2),.28)],[11.3,mix(F.le(11.3),F.te(11.3),.28)],28,I);
    for(const h of[7.4,8.7,10.0]){const m=mix(F.le(h),F.te(h),.42);panel(b,(d,y)=>f(y,d),[m-.2,m+.2],[h-.22,h+.22],F.place(h,m,0).toArray(),GRN2,{h:.009,back:.002,nu:3,nv:3,bevel:.02})}
    // round flush aerial low on the fin
    {const p=f(7.55,18.2);b.at(p.x,p.y,p.z-q*.02,0,-q*H,0,[1.4,.8,1]).lathe([[0,.24],[.05,.22],[.10,.12],[.11,0]],20,GRN2).pop()}}
  // long pod on top of the fin, with a lamp at the back
  b.at(-22.9,TOP+.045,0,0,0,0,[1,1,1]).lathe([[-1.66,0],[-1.64,.07],[-1.5,.16],[-1.1,.235],[.4,.235],[1.2,.16],[1.7,.04],[1.72,0]],26,GRN2,[WHT,GUNM]).pop();
  b.bar([-13.6,5.6,.0],[-13.6,5.95,0],.02,DARK,6)}
const surf=(S,[h0,h1],hinge,n,tab)=>b=>{foil(b,S,steps(h0,h1,n),hinge,S.te,GRN,{round:1});for(const q of[1,-1]){const f=onFoil(S,q),m=(h0+h1)/2,I=S.place(m,mix(hinge(m),S.te(m),.5),0).toArray(),k=max(2,Math.round((h1-h0)/1.5));for(let i=1;i<k;i++){const h=mix(h0,h1,i/k);seam(b,f,[[h,hinge(h)+.10],[h,S.te(h)-.04]],I,LINE,{w:.022,h:.006})}studs(b,f,[h0+.1,hinge(h0+.1)+.16],[h1-.1,hinge(h1-.1)+.14],Math.round((h1-h0)*5),I);
  if(tab){const[a,z]=tab,t=h=>S.te(h)-(S.te(m)-hinge(m))*.3;seam(b,f,[[a,S.te(a)-.02],[a,t(a)],[z,t(z)],[z,S.te(z)-.02]],I,DARK,{w:.03,h:.007})}}};

// ---------- engine: the pod, the ring-shaped intake behind the propellers, oil cooler, exhausts, hatches
function engine(b,S,inner){const fr=12,k=(x,a)=>S(x,a);
  fuselage(b,S,(x,a)=>inner&&inWell(MW,-x,a)?null:GRN,{nx:inner?34:24,na:36,cuts:inner?MW.d.map(X):[],angles:inner?[MW.a,-MW.a]:[],open:true});if(inner)well(b,MW,5);
  // front lip rolls in to a dark ring
  sheet(b,(t,a)=>{const p=k(fr,a),q=V(fr,EY,0).add(p.clone().sub(V(fr,EY,0)).multiplyScalar(1-.10*(1-cos(t*H))));return q.add(V(.05*sin(t*H),0,0))},steps(0,1,4),steps(-PI,PI,36),GUNM,{face:[10,EY,0]});
  sheet(b,(t,a)=>{const p=k(fr,a);return V(fr,EY,0).add(p.sub(V(fr,EY,0)).multiplyScalar(.90)).add(V(.05-.45*t,0,0))},[0,.4,1],steps(-PI,PI,36),t=>t<.4?DARK:HOLE,{toward:[fr,EY,0]});
  b.at(0,EY,0).lathe([[fr-.38,.62],[fr-.38,.40]].reverse(),32,HOLE).lathe([[fr-.38,.43],[fr+.06,.45]],32,GUNM).pop();for(let i=0;i<10;i++)b.at(0,EY,0,i*TAU/10+.1,0,0).box(fr-.12,.53,0,.22,.17,.028,.006,GUNM).pop();
  // oil cooler scoop underneath
  b.loft([[11.55,EY-.98,-.40],[11.55,EY-.98,.40],[11.55,EY-.62,.52],[11.55,EY-.62,-.52]],[[9.2,EY-.94,-.22],[9.2,EY-.94,.22],[9.2,EY-.80,.30],[9.2,EY-.80,-.30]],.05,GRN);b.loft([[11.565,EY-.93,-.33],[11.565,EY-.93,.33],[11.565,EY-.78,.42],[11.565,EY-.78,-.42]],[[11.4,EY-.93,-.33],[11.4,EY-.93,.33],[11.4,EY-.78,.42],[11.4,EY-.78,-.42]],.01,HOLE);for(let i=0;i<5;i++)b.box(11.57,EY-.86,-.24+i*.12,.03,.15,.018,.004,GUNM);
  for(const s of[1,-1]){const m=l=>l.map(([x0,x1,a0,a1,...r])=>s>0?[x0,x1,a0,a1,...r]:[x0,x1,-a1,-a0,...r]);
    // cowling doors, latches, cooling slots
    plates(b,S,m([[9.75,11.1,.35,1.25],[9.75,11.1,1.4,2.2]]));for(const x of[10,10.42,10.85])plate(b,S,[x-.05,x+.05],[s*1.27,s*1.38],.022,STEEL,{nx:2,na:2,bevel:.006});for(let i=0;i<5;i++)plate(b,S,[9.02+i*.11,9.08+i*.11],[s*1.0,s*1.45],.012,HOLE,{nx:1,na:4,bevel:.004});
    // exhaust pipe on each side, with soot behind it
    const p=S(8.35,s*1.72);b.at(p.x-.05,p.y,p.z-s*.10,0,s*.34,0,[1,1.25,.8]).lathe([[.5,0],[.5,.18],[.2,.23],[-.42,.21],[-.42,.17],[-.2,.17],[-.2,0]].reverse(),22,GUNM,[HOLE,HOLE,STEEL]).pop();plate(b,S,[6.7,7.95],[s*1.52,s*1.92],.004,PAN,{nx:5,na:4,bevel:.004});
    const f=(x,a)=>S(x,a);for(const x of[11.25,9.62,8.9])seam(b,f,steps(s*.05,s*PI,14).map(a=>[x,a]),[x,EY,0],LINE,{w:.026,h:.006,step:.5});studs(b,f,[11.18,s*.1],[11.18,s*3],14,[11,EY,0],.013);studs(b,f,[9.55,s*.1],[9.55,s*3],14,[9.5,EY,0],.013)}
  if(inner){for(const s of[1,-1]){const f=(x,a)=>S(x,a);seam(b,f,steps(.05,2.05,8).map(a=>[1.2,s*a]),[1,EY,0],LINE,{w:.026,h:.006,step:.5});seam(b,f,steps(.05,PI,10).map(a=>[-2.0,s*a]),[-2,EY,0],LINE,{w:.026,h:.006,step:.5})}}}

// ---------- propellers: two sets of four blades that turn against each other. Blades are drawn for the rear one; the front one is its mirror image
const PF=13.22,PB=12.42,PR=2.8;
function blades(b){b.at(0,EY,0);for(let i=0;i<4;i++){b.at(0,0,0,i*H,0,0);b.at(0,.40,0,0,0,H).lathe([[0,.125],[.10,.125],[.13,.105],[.20,.10],[.22,.085],[.22,0]],16,STEEL).pop();
  b.at(0,0,0,0,H,0);wing(b,[[.56,.17,.15,1.0],[.72,.24,.12,.98],[.95,.34,.085,.92],[1.3,.42,.062,.84],[1.7,.45,.046,.76],[2.1,.43,.035,.69],[2.4,.37,.028,.65],[2.55,.32,.024,.63],[2.70,.24,.018,.61],[2.77,.15,.012,.60],[PR,.06,.008,.60]].map(([h,chord,t,twist])=>({le:[chord*.42*cos(twist),h,chord*.42*sin(twist)],chord,thick:t,twist})),t=>t*10>7?AMBER:BLADE,{up:[0,0,1],n:7});b.pop();b.pop()}b.pop()}
function spinner(b){b.at(PF,EY,0);b.lathe([[-.36,0],[-.36,.50],[-.33,.52],[.15,.50],[.42,.42],[.66,.29],[.82,.16],[.91,.06],[.93,0]],36,GRN2,[GUNM,GUNM,STEEL,STEEL,STEEL]);b.lathe([[.40,.432],[.43,.424]],36,DARK);for(let i=0;i<8;i++){const a=i*PI/4+.39;b.at(.0,cos(a)*.507,sin(a)*.507,a,0,0).post(0,0,0,.015,.012,GUNM,6,.002).pop()}b.pop()}
function rearHub(b){b.at(PB,EY,0);b.lathe([[-.36,0],[-.36,.46],[-.33,.50],[-.15,.535],[.36,.525],[.39,.50],[.39,0]],36,STEEL,[GUNM,GUNM,,,GUNM,GUNM]);for(let i=0;i<12;i++){const a=i*TAU/12+.2;b.at(.26,cos(a)*.53,sin(a)*.53,a,0,0).post(0,-.004,0,.015,.012,GUNM,6,.002).pop()}b.pop()}

// ---------- landing gear, main legs drawn at z = 0
const WR=.72,WW=.42,MZ=.45,MG={p:[2.9,3.50],w:[2.72,WR]},BB=.80,NG={p:[17.85,3.34],w:[17.78,.55],r:.55};
function wheel(b){const r=WR,h=WW/2;b.at(0,r,0,0,-H,0);b.lathe([[-h*.60,r*.54],[-h*.94,r*.64],[-h,r*.80],[-h*.82,r*.94],[-h*.5,r*.99],[-h*.42,r*.965],[-h*.32,r],[h*.32,r],[h*.42,r*.965],[h*.5,r*.99],[h*.82,r*.94],[h,r*.80],[h*.94,r*.64],[h*.60,r*.54]],32,RUB);
  for(const s of[1,-1])b.lathe([[h*.16*s,0],[h*.20*s,r*.34],[h*.52*s,r*.47],[h*.76*s,r*.52],[h*.74*s,r*.57],[0,r*.57]][s>0?'reverse':'slice'](),24,GRN2);
  for(const s of[1,-1]){b.lathe(s>0?[[h*.15,r*.17],[h*.72,r*.16],[h*.76,r*.12],[h*.76,0]]:[[-h*.76,0],[-h*.76,r*.12],[-h*.72,r*.16],[-h*.15,r*.17]],16,GUNM);for(let i=0;i<8;i++){const a=i/8*TAU;b.at(s>0?h*.48:-h*.48-.02,cos(a)*r*.42,sin(a)*r*.42).cyl(0,.02,r*.032,STEEL,6,.003).pop();b.at(h*.215*s,cos(a+.39)*r*.26,sin(a+.39)*r*.26).lathe(s>0?[[0,r*.055],[.005,0]].map(q=>q):[[-.005,0],[0,r*.055]],8,HOLE).pop()}}b.pop()}
function mainLeg(b){const[x,y]=MG.p,[wx,wy]=MG.w,k=t=>[mix(x,wx,t),mix(y,wy,t),0];across(b,x,y,0,b=>b.cyl(-.62,.62,.10,GUNM,22,.012));
  b.bar(k(0),k(.60),.135,GRN,24);b.bar(k(.58),k(1),.090,STEEL,22);for(const t of[.10,.57])b.at(...k(t),0,0,-H).cyl(-.06,.06,.17,GUNM,24,.012).pop();
  sides(b,()=>{beam(b,[x,y,.52],k(.50),.09,.09,GRN,[1,0,0],.015);b.tube([[x+.10,y-.1,.10],[x+.17,2.6,.15],[x+.13,1.7,.13],[x+.02,1.1,.12],[wx+.1,wy+.1,.12]],.016,RUB,6,14)});
  // scissor link in front, drag strut behind
  const m=[k(.76)[0]+.36,k(.76)[1],0];sides(b,()=>{beam(b,[k(.60)[0]+.13,k(.60)[1],.06],[m[0],m[1],.045],.03,.07,GUNM,[1,0,0],.006);beam(b,[m[0],m[1],.045],[k(.95)[0]+.10,k(.95)[1],.06],.03,.07,GUNM,[1,0,0],.006)});across(b,m[0],m[1],0,b=>b.cyl(-.08,.08,.03,STEEL,12,.004));
  sides(b,()=>b.bar([x-.62,y-.02,.30],[k(.52)[0]-.08,k(.52)[1],.08],.050,GRN,14));across(b,x-.62,y-.02,0,b=>b.cyl(-.36,.36,.06,GUNM,16,.008));for(const t of[.2,.4])b.at(...k(t),0,0,-H).cyl(-.02,.02,.15,STEEL,24,.006).pop();b.box(k(.44)[0],k(.44)[1],0,.30,.12,.12,.02,GUNM)}
// the beam that carries four wheels: it turns over as the leg goes in
function bogie(b){const[x,y]=MG.w;b.box(x,y+.02,0,BB*2+.10,.17,.17,.035,GUNM);across(b,x,y,0,b=>b.cyl(-.13,.13,.13,STEEL,20,.012));for(const e of[-BB,BB]){across(b,x+e,y,0,b=>{b.cyl(-MZ-.10,MZ+.10,.055,STEEL,16,.008)});sides(b,()=>across(b,x+e,y,.10,b=>b.lathe([[0,0],[0,.13],[.03,.24],[.14,.26],[.16,.24],[.16,0]],22,GUNM)));beam(b,[x+e,y+.12,0],[x+e*.2,y+.22,0],.05,.05,STEEL)}for(const s of[1,-1])b.bar([x-BB,y-.16,s*.115],[x+BB,y-.16,s*.115],.018,STEEL,8)}
function noseLeg(b){const[x,y]=NG.p,[wx,wy]=NG.w,k=t=>[mix(x,wx,t),mix(y,wy,t),0];across(b,x,y,0,b=>b.cyl(-.46,.46,.075,GUNM,20,.01));b.bar(k(0),k(.58),.10,GRN,22);b.bar(k(.56),k(1),.066,STEEL,20);for(const t of[.12,.56])b.at(...k(t),0,0,-H).cyl(-.05,.05,.13,GUNM,22,.01).pop();
  sides(b,()=>{b.bar([x,y-.02,.40],k(.48),.040,GRN,12);b.bar([x-.40,y-.02,.24],[k(.50)[0]-.06,k(.50)[1],.05],.036,GRN,12);b.tube([[x+.07,y-.1,.07],[x+.13,2.5,.10],[x+.10,1.6,.10],[wx+.05,wy+.25,.08]],.012,RUB,6,12)});across(b,x-.40,y-.02,0,b=>b.cyl(-.28,.28,.045,GUNM,14,.006));
  const m=[k(.76)[0]-.26,k(.76)[1],0];sides(b,()=>{beam(b,[k(.60)[0]-.09,k(.60)[1],.045],[m[0],m[1],.035],.024,.055,GUNM,[1,0,0],.005);beam(b,[m[0],m[1],.035],[k(.93)[0]-.06,k(.93)[1],.045],.024,.055,GUNM,[1,0,0],.005)});across(b,m[0],m[1],0,b=>b.cyl(-.06,.06,.022,STEEL,12,.003));
  across(b,wx,wy,0,b=>b.cyl(-.42,.42,.05,STEEL,16,.007));b.box(wx,wy+.05,0,.15,.22,.18,.025,GUNM);sides(b,()=>{b.at(k(.36)[0]+.16,k(.36)[1],.17).lathe([[-.10,.03],[-.05,.09],[.04,.105],[.06,.105],[.055,.09]],20,GUNM).lathe([[.04,.09],[.055,0]],20,WHT).pop()});b.box(k(.36)[0]+.06,k(.36)[1],0,.10,.05,.44,.01,GUNM)}

// ---------- doors, drawn shut on the skin they cover, with ribs inside
const door=(f,d0,d1,a0,a1,mid)=>b=>{const g=.008,n=max(1,Math.round((d1-d0)*1.1)),q=Math.sign(a1-a0),I=[X((d0+d1)/2),mid,0],S=f===hull?HULL:POD;panel(b,f,[d0+g,d1-g],[a0,a1],I,GRN,{h:.008,back:.03,nu:max(3,Math.round((d1-d0)*2.5)),nv:6,liner:pale});
  for(const a of[a0+.06*q,a1-.06*q])studs(b,f,[d0+.08,a],[d1-.08,a],max(3,Math.round((d1-d0)*6)),I);
  for(let i=0;i<n;i++){const d=mix(d0,d1,(i+.5)/n),N=t=>S.normal(X(d),mix(a0,a1,t)),p=t=>f(d,mix(a0,a1,t)).addScaledVector(N(t),-.05).toArray();for(const[u,v]of[[.08,.36],[.36,.64],[.64,.92]])beam(b,p(u),p(v),.07,.05,GRN2,N((u+v)/2).toArray(),.008)}
  for(const t of[.25,.8])seam(b,f,[[d0+.05,mix(a0,a1,t)],[d1-.05,mix(a0,a1,t)]],I,LINE,{w:.02,h:.0105,step:1})};
// a 500 kg bomb, drawn round its own middle
function bomb(b){b.lathe([[-1.18,0],[-1.18,.05],[-.55,.17],[-.35,.20],[.55,.20],[.80,.175],[1.0,.10],[1.08,.05],[1.14,.045],[1.16,0]],20,OLV,[GUNM,,,,,,,GUNM,GUNM]);b.lathe([[.30,.203],[.36,.203]],20,AMBER);for(let i=0;i<4;i++)b.at(0,0,0,i*H+PI/4,0,0).prism([[-.62,.13],[-.86,.23],[-1.16,.23],[-1.16,.05]],-.007,.007,.003,OLV).pop();b.lathe([[-1.17,.215],[-1.17,.235],[-.98,.235],[-.98,.215],[-1.17,.215]],20,OLV);for(const x of[-.18,.18])b.box(x,.215,0,.05,.05,.03,.008,STEEL)}
// ---------- tail guns: a dome that turns, with two twin guns that tip inside it
function turret(b){b.at(TT[0],TT[1],0);b.lathe([...steps(0,1.25,8).map(t=>[-.50*sin(t+.32)/1,.46*cos(t+.32)]).reverse(),[-.15,.44],[.18,.44],[.18,0]],30,GRN2);sides(b,()=>b.box(-.28,0,.235,.42,.60,.07,.03,GRN));for(let i=0;i<8;i++){const a=i*PI/4;b.at(-.10,cos(a)*.435,sin(a)*.435,a,0,0).post(0,0,0,.014,.02,STEEL,6,.003).pop()}b.pop()}
function guns(b){b.at(TT[0],TT[1],0);across(b,-.18,0,0,b=>b.cyl(-.19,.19,.13,GUNM,20,.012));for(const z of[-.11,.11]){b.box(-.42,0,z,.34,.17,.13,.02,GUNM);for(const y of[-.036,.036])b.at(-.55,y,z).lathe([[-.60,.012],[-.60,.024],[-.48,.024],[-.47,.018],[0,.021],[0,0]],12,GUNM).lathe([[-.595,0],[-.595,.013]],10,HOLE).pop();b.box(-.86,0,z,.05,.12,.05,.008,STEEL)}b.pop()}

export function build(){
  const mat=skinMat(meta,Object.values(PAINT.russia)),root=new THREE.Group(),geo=f=>{const b=new Builder();f(b);return b.geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},moving=[],rotors=[],group=(n,p,parent=root)=>{const G=new THREE.Group();G.name=n;G.position.set(...p);parent.add(G);return G};
  const body_=mesh(geo(b=>{body(b);cockpit(b);wings(b);tail(b);for(const s of[1,-1]){b.at(0,0,s*EZ[0]);engine(b,POD,true);b.pop();b.at(EX[1],0,s*EZ[1]);engine(b,OUT,false);b.pop()}rack(b)}),'airframe'),glass=mesh(geo(glazing),'glazing');root.add(body_,glass);
  // hinge: hangs a shape from its pivot. The shape's points keep their true height. mir -1 is its mirror image, with the axis turned over so the same angle does the same job.
  // z0 moves a shape that was drawn on the centre line out to its engine
  const hinge=(g,name,p,ax,limits,moves,{mir=1,z0=0,parent=root,from=[0,0,0]}={})=>{const w=[p[0],p[1],z0+mir*p[2]],G=group(name,w.map((v,i)=>v-from[i]),parent),m=mesh(g,name+'_mesh'),a=V(...ax).normalize();m.position.set(-p[0],-p[1],-mir*p[2]);m.scale.z=mir;G.add(m);if(moves)moving.push({node:G,name,axis:(mir>0?[a.x,a.y,a.z]:[-a.x,-a.y,a.z]).map(v=>+v.toFixed(5)+0),limits,moves});return G};
  const pair=(g,name,p,ax,limits,moves)=>[1,-1].map(s=>hinge(g,name+(s>0?'_right':'_left'),p,ax,limits,moves(s),{mir:s})),axis=(S,[h0,h1],h,r)=>{const a=S.place(h0,h(h0)+r,0);return[a.toArray(),S.place(h1,h(h1)+r,0).sub(a).toArray()]},two=(lo,hi)=>[[-1,lo],[0,0],[1,hi]];
  // control surfaces
  for(const[n,r,k]of[['flap_inner',FI,4],['flap_outer',FO,6]]){const[p,a]=axis(WING,r,hW,.12);pair(geo(surf(WING,r,hW,k)),n,p,a,[0,35],()=>({pitch:[[-1,0],[0,0],[1,28]]}))}
  {const[p,a]=axis(WING,AIL,hW,.10);pair(geo(surf(WING,AIL,hW,9,[15,17.6])),'aileron',p,a,[-25,25],s=>({roll:two(20*s,-20*s)}))}
  {const[p,a]=axis(TAIL,EL,hT,.10);pair(geo(surf(TAIL,EL,hT,6,[1.2,3.4])),'elevator',p,a,[-28,28],()=>({pitch:two(20,-20)}))}
  {const[p,a]=axis(FIN,RUD,hF,.12);hinge(geo(surf(FIN,RUD,hF,7,[6.6,8.8])),'rudder',p,a,[-25,25],{yaw:two(-20,20)})}
  // propellers: the front one of each pair turns clockwise seen from behind, the rear one the other way
  const bg=geo(blades),sg=geo(spinner),rg=geo(rearHub);let e=0;for(const[i,z]of[[1,-EZ[1]],[0,-EZ[0]],[0,EZ[0]],[1,EZ[1]]]){e++;for(const[n,x,s,hub]of[['front',PF,1,sg],['rear',PB,-1,rg]]){const G=group(`propeller_${e}_${n}`,[x+EX[i],EY,z]),m=mesh(bg,G.name+'_blades'),h=mesh(hub,G.name+'_hub'),rest=s>0?.2+e*.31:.2+e*.31+PI/4;m.position.y=h.position.y=-EY;h.position.x=-x;m.scale.z=-s;G.rotation.x=rest;G.add(m,h);root.add(G);rotors.push({node:G,name:G.name,axis:'x',diameter:PR*2,speed:s*78,rest})}}
  // landing gear. Doors open, the legs swing back, doors shut. The short doors at the legs stay open while the wheels are down
  const t=[.15,.78],turn=a=>({gear:[[t[0],0],[t[1],a]]}),cycle=a=>({gear:[[0,0],[t[0],a],[t[1],a],[1,0]]}),shut=a=>({gear:[[0,a],[t[1],a],[1,0]]}),wg=geo(wheel),lg=geo(mainLeg),bo=geo(bogie);
  const roll=(parent,name,x,y,z,from,k=1)=>{const G=group(name,[x-from[0],y-from[1],z],parent),m=mesh(wg,name+'_mesh');m.scale.set(k,k,z<0?-k:k);m.position.y=-WR*k;G.add(m)};
  const edgeOf=(W,d0,d1,a)=>{const p=W.f(d0,a),q=W.f(d1,a);return[p.toArray(),p.clone().sub(q).toArray()]},doors=(W,d0,d1,name,m,z0,tag)=>{const g=geos[name]??=geo(door(W.f,d0,d1,W.a,PI-.012,W===MW?EY:YC)),[p,x]=edgeOf(W,d0,d1,W.a);for(const s of[1,-1])hinge(g,`${name}${tag?.(s)??(s>0?'_right':'_left')}`,p,x,[-95,0],m,{mir:s,z0})},geos={};
  for(const s of[1,-1]){const n=s>0?'right':'left',L=hinge(lg,'main_gear_'+n,[...MG.p,0],[0,0,1],[-90,0],turn(-86),{z0:s*EZ[0]}),B=hinge(bo,'main_bogie_'+n,[...MG.w,0],[0,0,1],[-96,28],{gear:[[t[0],0],[.36,25],[t[1],-94]]},{z0:0,parent:L,from:[...MG.p,0]});
    [[BB,MZ],[BB,-MZ],[-BB,MZ],[-BB,-MZ]].forEach(([x,z],i)=>roll(B,`main_wheel_${n}_${i+1}`,x,0,z,[0,0]));
    const tag=q=>`_${n}_${q===s?'outer':'inner'}`;doors(MW,MW.slot,MW.d[1],'main_wheel_door',cycle(-88),s*EZ[0],tag);doors(MW,MW.d[0],MW.slot,'main_leg_door',shut(-88),s*EZ[0],tag)}
  {const L=hinge(geo(noseLeg),'nose_gear',[...NG.p,0],[0,0,1],[-92,0],turn(-88));for(const z of[.24,-.24])roll(L,'nose_wheel_'+(z>0?'right':'left'),NG.w[0],NG.w[1],z,NG.p,NG.r/WR);
    doors(NW,NW.slot,NW.d[1],'nose_wheel_door',cycle(-86),0);doors(NW,NW.d[0],NW.slot,'nose_leg_door',shut(-86),0)}
  // bomb bay. "doors" is the same lever under the name the viewer's menu uses for aircraft with propellers
  doors(BAY,BAY.d[0],BAY.d[1],'bay_door',{bays:[[0,0],[1,-86]],doors:[[0,0],[1,-86]]},0);
  {const g=geo(bomb);let i=0;for(const x of BX)for(const y of BY)for(const z of[BZ,-BZ]){const G=group('bomb_'+(++i),[x,y,z]);G.add(mesh(g,G.name+'_mesh'))}}
  // tail guns
  {const p=[...TT,0],T=hinge(geo(turret),'tail_turret',p,[0,1,0],[-60,60],{yaw:two(-45,45)}),G=hinge(geo(guns),'tail_guns',p,[0,0,1],[-40,40],{pitch:two(-30,30)},{parent:T,from:p})}
  // worn markings, all on one flat shape
  const plane=new THREE.PlaneGeometry(1,1),text=(t,c)=>(g,w,h)=>{g.fillStyle=c;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54)},
    star=(g,w,h)=>{const p=(R,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-H,r=i%2?R*.382:R;g[i?'lineTo':'moveTo'](w/2+cos(a)*r,h*.53+sin(a)*r)}g.fill()};p(w*.48,'#8f918a');p(w*.39,'#5c1f1a')};
  const mark=(draw,w,h,p,n,t,seed,off=.012,px=256)=>{const m=decal(draw,w,h,px,seed);m.geometry=plane;m.scale.set(w,h,1);const z=n.clone().normalize(),x=t.clone().addScaledVector(z,-t.dot(z)).normalize();m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z));m.position.copy(p).addScaledVector(z,off);m.name='marking';root.add(m)};
  const flip=(v,s)=>v.setZ(v.z*s),face=(S,q,h,d)=>{const e=.2,f=onFoil(S,q),n=f(h+e,d).sub(f(h-e,d)).cross(f(h,d+e).sub(f(h,d-e))).normalize();if(n.dot(S.place(h,d,q).sub(S.place(h,d,0)))<0)n.negate();return[f(h,d),n]};
  for(const s of[1,-1]){let[p,n]=face(FIN,s,9.55,20.15);mark(star,1.3,1.3,p,n,V(s,0,0),11+s,.02);[p,n]=face(FIN,s,10.95,21.75);mark(text('31','#b9a24a'),.62,.46,p,n,V(s,0,0),21+s,.02);
    const a=1.36;mark(text('31','#b9a24a'),.72,.56,flip(hull(-13.05,a),s),flip(HULL.normal(13.05,a),s),V(s,0,0),31+s,.035);
    [p,n]=face(WING,1,19.2,2.35);mark(star,1.5,1.5,flip(p,s),flip(n,s),V(0,0,1),41+s,.025);[p,n]=face(WING,-1,19.2,2.35);mark(star,1.5,1.5,flip(p,s),flip(n,s),V(0,0,1),51+s,.025);
    [p,n]=face(WING,1,4.2,-5.0);mark(text('НЕ НАСТУПАТЬ','#8f918a'),.9,.13,flip(p,s),flip(n,s),V(0,0,1),61+s,.012)}
  // anchors: the left pilot's eyes, a point ahead of the nose, where bombs leave, and the tail gun
  const node=(n,...p)=>{const o=new THREE.Object3D();o.name=n;o.position.set(...p);root.add(o);return o},eye=node('eye',...EYE),muzzle=node('muzzle',22.9,3.45,0);node('bomb_release',0,2.3,0);{const o=new THREE.Object3D();o.name='tail_gun_muzzle';o.position.set(-1.2,0,0);o.rotation.y=PI;root.getObjectByName('tail_guns').add(o)}
  setMoving(moving,{});return{root,skin:true,body:body_,glazing:glass,rotors,moving,eye,muzzle}}
// where the bombs hang: three rows, two deep, two across
const BX=[2.45,-.05,-2.55],BY=[3.42,4.18],BZ=.42;
function rack(b){for(const x of BX)for(const dx of[-.18,.18]){for(const y of BY)b.box(x+dx,y+.28,0,.10,.09,1.36,.015,GUNM);sides(b,()=>b.box(x+dx,4.2,.74,.08,1.7,.05,.01,GUNM))}for(const y of BY)for(const z of[BZ,-BZ])b.box(0,y+.34,z,6.6,.05,.10,.01,STEEL)}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
