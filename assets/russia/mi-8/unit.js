// Mi-8 squad helicopter (Mi-8AMTSh / Mi-17 type). x forward, y up, z right, metres. The rotor mast stands at x = 1.6
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,CLOTH_RUSSIA,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage,plate,wing} from '../../../core/airframe.js';

export const meta={
  id:'mi-8',name:'Mi-8',faction:'russia',kind:'aircraft',
  twin:'uh-60-black-hawk',
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published metres: hull and width are the fuselage, height is over the turning tail rotor, head is the top of the main rotor head, overall is with rotors turning
  size:{hull:18.4,width:2.5,height:5.7,head:4.76,overall:25.4},
  contact:[5.2,1.2],shelter:[0,0],dust:.08,gunLimits:[-35,25],
  view:{close:19.5,look:2.2,soft:1.8,clear:{plants:22,props:[14,12]},doors:[['Rear doors open',{doors:1},[.76,3.95,.08,0,.03,0]],['Rear doors open, close up',{doors:1},[.78,3.45,.04,0,.03,0],0,3],['Sliding door and door gun',{},[.80,2.05,.02,0,.03,0],0,1.7],['From above',{},[.68,2.6,.70,0,.03,0]]]},
  sources:['https://man.fas.org/dod-101/sys/ac/row/mi-17.htm','https://www.globalsecurity.org/military/world/russia/mi-8mtv-5-specs.htm','https://armyrecognition.com/military-products/air/helicopters/transport-helicopters/mi-171-mi-8amt'],
  known:[
    'Fuselage length is published as 18.4 m and as 18.65 m; 18.4 m is used. Height is published as 4.76 m to the rotor head and 5.7 m over the tail rotor; the model matches both',
    'One source puts the tail rotor on the right in one place and on the left for the Mi-17 in another. It is built on the left, as on the Mi-17 type',
    'No rocket pods or outriggers, to stay even with the Black Hawk','Wheel sizes, wheel positions and shapes between the published sizes are judged by eye',
    'The sliding door is built open and does not slide yet; the round windows do not open or show through','Windows are dark from outside and clear from the pilot\'s seat',
    'The door guns do not turn separately yet','No loading ramps for the rear doors','Rotor blades hang as if parked; they do not lift, flex or change pitch yet','The nose wheels do not steer yet','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:GRN,dark:GRN2,panel:PANEL}=PAINT.russia,{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT,{black:BLK,hard:HARD}=CLOTH_RUSSIA;
const {PI,sin,cos,abs,sign,min,max}=Math,H=PI/2,TAU=PI*2,V=(...a)=>new THREE.Vector3(...a),lerp=(a,b,t)=>a+(b-a)*t;
const both=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}},across=(b,x,y,z,f)=>{b.at(x,y,z,0,-H,0);f();b.pop()};
// round part between two points: profile [[0..1 along it, radius],...]
const rod=(b,p,q,pr,seg,mat,mats)=>{const P=V(...p),d=V(...q).sub(P),L=d.length(),X=d.normalize(),Z=X.clone().cross(abs(X.y)>.9?V(1,0,0):V(0,1,0)).normalize();b.push(new THREE.Matrix4().makeBasis(X,Z.clone().cross(X),Z).setPosition(P)).lathe(pr.map(([t,r])=>[t*L,r]),seg,mat,mats).pop()};

// ---------- the skin: nose, cabin and tail boom in one
const S=skin([
  {x:-9.25,y:2.60,up:.17,down:.17,w:.12,n:2.1},{x:-8.9,y:2.59,up:.27,down:.27,w:.24,n:2.1},{x:-7,y:2.55,up:.35,down:.35,w:.33,n:2.1},{x:-5,y:2.50,up:.43,down:.43,w:.42,n:2.1},{x:-3.0,y:2.43,up:.54,down:.54,w:.55,n:2.2},
  {x:-2.4,y:2.28,up:.70,down:.67,w:.77,n:2.2},{x:-1.6,y:2.04,up:.96,down:.97,w:1.05,n:2.25,nb:2.6},{x:-.65,y:1.80,up:1.22,down:1.18,w:1.25,n:2.35,nb:3.1},
  {x:4.6,y:1.80,up:1.22,down:1.18,w:1.25,n:2.35,nb:3.1},{x:5.05,y:1.79,up:1.20,down:1.15,w:1.24,n:2.35,nb:2.9},{x:5.6,y:1.76,up:1.09,down:1.05,w:1.18,n:2.4,nb:2.6},{x:6.1,y:1.68,up:.86,down:.88,w:1.04,n:2.4,nb:2.4},{x:6.45,y:1.60,up:.62,down:.68,w:.83,n:2.3},{x:6.70,y:1.55,up:.38,down:.45,w:.55,n:2.2},{x:6.82,y:1.53,up:.18,down:.21,w:.27,n:2.1},{x:6.86,y:1.53,up:.04,down:.04,w:.05,n:2}]);
const FLOOR=.94,XH=-.65,XE=-3.0,XF=4.62; // cabin floor, front and back edge of the rear doors, wall behind the crew
const ang=(s,x,y)=>{const o=s.at(x),t=(y-o.y)/(y>=o.y?o.up:o.down),c=min(1,abs(t))**((y>=o.y?o.n:o.nb)/2);return y>=o.y?Math.acos(c):PI-Math.acos(c)};
const A0=H+.05,span=(x0,x1,y0,y1,s)=>({x0,x1,a0:ang(S,(x0+x1)/2,y1),a1:ang(S,(x0+x1)/2,y0),s});
const DOOR=span(3.48,4.34,1.00,2.42,-1),GUNWIN=span(3.55,4.27,1.46,2.18,1);
const PANES={wind:{x0:5.66,x1:6.60,a0:.05,a1:.80},front:{x0:6.24,x1:6.77,a0:.98,a1:1.72},low:{x0:6.00,x1:6.76,a0:1.86,a1:2.66},side:{x0:5.86,x1:6.16,a0:.95,a1:1.66},blister:{x0:4.98,x1:5.72,a0:.92,a1:1.54},brow:{x0:5.08,x1:5.46,a0:.14,a1:.56}};
const HOLES=[DOOR,GUNWIN,...Object.values(PANES)],inHole=(x,a)=>HOLES.some(h=>(!h.s||h.s===sign(a))&&x>h.x0&&x<h.x1&&abs(a)>h.a0&&abs(a)<h.a1),inRear=(x,a)=>x>XE&&x<XH&&abs(a)>A0,open=(x,a)=>inHole(x,a)||inRear(x,a);
const grid=(a,b,n,...cut)=>[...new Set([...Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),...cut.flat().filter(v=>v>a&&v<b)])].sort((p,q)=>p-q);
const CX=[XE,XH,...HOLES.flatMap(h=>[h.x0,h.x1])],CA=[A0,...HOLES.flatMap(h=>[h.a0,h.a1])].flatMap(a=>[a,-a]);
// a piece of the skin with a thickness: outer face, inner face and the edge between them wherever has(x,a) stops
function shell(b,s,xs,as,has,t,out,inn,rim,ends=true){
  const P=xs.map(x=>as.map(a=>s(x,a))),N=xs.map(x=>as.map(a=>s.normal(x,a))),Q=P.map((r,i)=>r.map((p,j)=>p.clone().addScaledVector(N[i][j],-t))),nx=xs.length-1,na=as.length-1,mid=(k,i)=>(k[i]+k[i+1])/2;
  const wrap=abs(as[0]+PI)<1e-6&&abs(as[na]-PI)<1e-6,ok=(i,j)=>i>=0&&i<nx?has(mid(xs,i),mid(as,wrap?(j+na)%na:j))&&(wrap||j>=0&&j<na):!ends;
  for(let i=0;i<nx;i++)for(let j=0;j<na;j++){if(!ok(i,j))continue;const c=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]];
    if(out)b.fan(c.map(([k,l])=>P[k][l]),c.map(([k,l])=>N[k][l]),out,0);if(inn)b.fan([...c].reverse().map(([k,l])=>Q[k][l]),[...c].reverse().map(([k,l])=>N[k][l].clone().negate()),inn,0);
    const m=P[i][j].clone().add(P[i+1][j+1]).multiplyScalar(.5);
    for(const[g,k,l]of[[ok(i-1,j),c[0],c[1]],[ok(i+1,j),c[3],c[2]],[ok(i,j-1),c[0],c[3]],[ok(i,j+1),c[1],c[2]]]){if(g)continue;const q=[P[k[0]][k[1]],P[l[0]][l[1]],Q[l[0]][l[1]],Q[k[0]][k[1]]],n=q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize();if(n.dot(m.clone().sub(q[0]))>0){n.negate();q.reverse()}b.fan(q,[n,n,n,n],rim,1)}}
  return b}
// ---------- things laid on the skin
const along=(s,x,a,d)=>{const p=s(x,a),q=sign(d);let lo=0,hi=.6;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(s(x,max(1e-5,a+q*m)).distanceTo(p)<abs(d))lo=m;else hi=m}return max(1e-5,a+q*lo)};
const frame=(b,s,h,w,t,mat,sg,o={bevel:.008})=>{const xm=(h.x0+h.x1)/2,B0=along(s,xm,h.a0,-w),B1=along(s,xm,h.a1,w);
  plate(b,s,[h.x0-w,h.x1+w],[sg*B0,sg*h.a0],t,mat,{...o,nx:8,na:1});plate(b,s,[h.x0-w,h.x1+w],[sg*h.a1,sg*B1],t,mat,{...o,nx:8,na:1});plate(b,s,[h.x0-w,h.x0],[sg*h.a0,sg*h.a1],t,mat,{...o,nx:1,na:6});plate(b,s,[h.x1,h.x1+w],[sg*h.a0,sg*h.a1],t,mat,{...o,nx:1,na:6})};
const on=(b,s,x,a,f,out=0)=>{const n=s.normal(x,a),t=V(1,0,0).addScaledVector(n,-n.x).normalize();b.push(new THREE.Matrix4().makeBasis(t,n,t.clone().cross(n)).setPosition(s(x,a,out)));f(b);b.pop()};
const rivets=(b,s,list,r=.010)=>{for(const[x,a]of list){if(s===S&&HOLES.some(h=>(!h.s||h.s===sign(a))&&x>h.x0-.07&&x<h.x1+.07&&abs(a)>h.a0-.05&&abs(a)<h.a1+.05))continue;on(b,s,x,a,b=>b.at(0,0,0,0,0,H).lathe([[0,r],[.004,r*.6],[.005,0]],4,GRN2).pop())}};
const seamX=(b,s,x,a0,a1,na=16)=>plate(b,s,[x-.013,x+.013],[a0,a1],.006,GRN2,{nx:1,na,bevel:.005}),seamA=(b,s,a,x0,x1,nx=14,w=.010)=>plate(b,s,[x0,x1],[a-w,a+w],.006,GRN2,{nx,na:1,bevel:.005});
const handle=(b,s,x,a,l=.24,up=false)=>on(b,s,x,a,b=>b.tube(up?[[0,0,-l/2],[0,.07,-l/2],[0,.07,l/2],[0,0,l/2]]:[[-l/2,0,0],[-l/2,.07,0],[l/2,.07,0],[l/2,0,0]],.013,GRN2,6));
const hatch=(b,s,x0,x1,a0,a1,sg,mat=GRN)=>{plate(b,s,[x0-.018,x1+.018],[sg*(a0-.012),sg*(a1+.012)],.003,DARK,{bevel:.003,nx:4,na:4,base:0});plate(b,s,[x0,x1],[sg*a0,sg*a1],.012,mat,{bevel:.012,nx:4,na:4})};
const louvre=(b,s,x0,x1,a0,a1,n,sg)=>{plate(b,s,[x0,x1],[sg*a0,sg*a1],.008,HOLE,{nx:4,na:4});const d=(x1-x0)/n;for(let i=0;i<n;i++)plate(b,s,[x0+d*i,x0+d*(i+.55)],[sg*(a0+.01),sg*(a1-.01)],.032,GRN2,{nx:1,na:4,bevel:.007})};
const WY=2.02,WINR=[3.0,2.42,1.84,1.26,.2,-.36],WINL=[2.2,1.3,.2,-.36]; // round windows: height, and where they are on each side

// ---------- on the roof: gearbox cowling, two engines, dust filters
const HUB=[1.6,4.38],LEAN=4.5*PI/180;
const DECK=skin([{x:-1.95,y:2.80,up:.18,down:.1,w:.14,n:2.3},{x:-1.1,y:2.80,up:.52,down:.1,w:.34,n:2.6},{x:-.1,y:2.80,up:.86,down:.1,w:.54,n:2.8},{x:.9,y:2.80,up:1.04,down:.1,w:.66,n:2.9},{x:1.6,y:2.80,up:1.08,down:.1,w:.68,n:2.9},{x:2.4,y:2.80,up:1.06,down:.1,w:.60,n:2.8},{x:3.1,y:2.80,up:1.02,down:.1,w:.42,n:2.6}]);
const EY=3.30,EZ=.435,ENG=skin([{x:1.75,y:0,up:.30,down:.30,w:.30,n:2.3},{x:2.2,y:0,up:.38,down:.38,w:.37,n:2.5},{x:3.0,y:0,up:.39,down:.39,w:.385,n:2.5},{x:3.8,y:0,up:.36,down:.36,w:.36,n:2.2},{x:4.0,y:0,up:.33,down:.33,w:.33,n:2}]);
const FIN=[[2.28,-8.55,.75,.22],[2.60,-8.35,1.30,.40],[3.05,-9.10,1.38,.36],[3.55,-9.98,1.28,.32],[3.90,-10.55,.98,.26],[4.02,-10.82,.62,.12]];
const finAt=y=>{let i=0;while(i<FIN.length-2&&y>FIN[i+1][0])i++;const A=FIN[i],B=FIN[i+1],t=(y-A[0])/(B[0]-A[0]);return[1,2,3].map(k=>lerp(A[k],B[k],t))};
const TR=[-11.10,3.746,-.52];

function outer(b){
  fuselage(b,S,(x,a)=>open(x,a)?null:GRN,{nx:64,na:44,cuts:CX,angles:CA});
  const clear=(x,a)=>!(x>XE-.05&&x<XH+.12&&abs(a)>A0-.1);
  for(const x of[-8.3,-7.2,-6.1,-5.0,-3.9,-.4,.35,1.1,1.85,2.6,3.35,4.52,5.85])for(const s of[1,-1]){const cut=HOLES.filter(h=>(!h.s||h.s===s)&&x>h.x0-.04&&x<h.x1+.04).sort((p,q)=>p.a0-q.a0);let a=.02;for(const h of[...cut,{a0:3.12,a1:3.12}]){if(h.a0-.06>a+.05)seamX(b,S,x,s*a,s*(h.a0-.06),max(2,Math.round((h.a0-a)*5)));a=h.a1+.06}
    const n=x<-3?14:26;for(const d of[-.035,.035])rivets(b,S,Array.from({length:n},(_,i)=>[x+d,s*(.06+i*3.04/n)]))}
  for(const s of[1,-1]){
    for(const a of[.62,2.42]){seamA(b,S,s*a,-.6,4.5,12);rivets(b,S,Array.from({length:52},(_,i)=>[-.55+i*.098,s*(a+.035)]))}for(const a of[.8,1.6,2.5]){seamA(b,S,s*a,-8.7,-3.05,14);rivets(b,S,Array.from({length:44},(_,i)=>[-8.6+i*.126,s*(a+.09)]))}
    for(const a of[H+.13]){seamA(b,S,s*a,-.6,s>0?3.4:3.4,10);rivets(b,S,Array.from({length:40},(_,i)=>[-.55+i*.099,s*(a+.035)]))}
    // round windows with their thick rims
    for(const x of s>0?WINR:WINL)on(b,S,x,s*ang(S,x,WY),b=>{b.at(0,0,0,0,0,H).lathe([[-.005,.265],[.012,.262],[.020,.238],[.026,.232],[.022,.206],[.008,.200]],30,GRN2,[GRN2,GRN2,RUB,RUB,DARK]).lathe([[.008,.204],[.016,.12],[.019,0]],30,GLASS).pop();for(let i=0;i<12;i++){const a=i/12*TAU;b.at(cos(a)*.248,.014,sin(a)*.248,0,0,H).lathe([[0,.009],[.006,.005],[.007,0]],5,STEEL).pop()}},-.006);
    for(const k in PANES)frame(b,S,PANES[k],k==='wind'?.030:.026,.016,k==='brow'?GRN2:GRN2,s,{bevel:.006});
    // bars across the big panes
    plate(b,S,[6.02,6.74],[s*2.245,s*2.285],.016,GRN2,{nx:8,na:1,bevel:.005});
    // edge of the rear opening
    plate(b,S,[XE,XH+.06],[s*(A0-.05),s*(A0-.008)],.022,GRN2,{nx:12,na:1,bevel:.008});plate(b,S,[XH+.01,XH+.09],[s*A0,s*3.13],.014,GRN2,{nx:1,na:18,bevel:.008});plate(b,S,[XE-.09,XE-.01],[s*(A0-.05),s*3.13],.016,GRN2,{nx:1,na:14,bevel:.008});
    // access panels, vents, handles, steps
    for(const[x0,x1,a0,a1]of[[-.35,.25,2.0,2.34],[.5,1.0,1.86,2.32],[2.75,3.2,1.90,2.32],[-4.7,-4.1,1.0,1.5],[-6.8,-6.3,1.75,2.3],[-3.75,-3.35,1.75,2.3],[4.62,4.88,1.75,2.2],[5.15,5.6,1.76,2.15],[.0,.6,.72,1.0],[2.5,3.0,.72,1.0]]){hatch(b,S,x0,x1,a0,a1,s);rivets(b,S,[.05,.35,.65,.95].flatMap(t=>[a0+.04,a1-.04].map(a=>[lerp(x0,x1,t),s*a])),.012)}
    louvre(b,S,-3.7,-3.35,1.05,1.40,6,s);louvre(b,S,4.66,4.90,2.30,2.55,4,s);
    for(const[x,a]of[[1.7,1.86],[-5.6,1.6]])on(b,S,x,s*a,b=>b.post(0,0,0,.075,.016,GRN2,20,.004).box(0,.021,0,.09,.010,.020,.003,DARK));
    // wipers and their motors, washer pipe
    b.tube(Array.from({length:8},(_,i)=>S(lerp(6.60,5.96,i/7),s*lerp(.14,.42,i/7),.024).toArray()),.008,BLK,6,14);b.at(...S(6.60,s*.14).toArray()).post(0,-.01,0,.028,.035,DARK,12,.005).pop();
    // landing lights under the nose
    on(b,S,5.72,s*2.72,b=>b.post(0,-.01,0,.125,.035,GRN2,24,.010).post(0,.026,0,.10,.014,WHT,24,.005))}
  // frames of the two openings
  frame(b,S,DOOR,.045,.016,GRN2,-1);frame(b,S,GUNWIN,.040,.018,GRN2,1);
  // rails the sliding door runs on, above and below
  const T=DOOR.a0-.10,B=DOOR.a1+.07;plate(b,S,[2.45,4.42],[-(T-.035),-T],.032,GRN2,{nx:10,na:1,bevel:.007});plate(b,S,[2.45,4.42],[-B,-(B+.035)],.032,GRN2,{nx:10,na:1,bevel:.007});
  // posts of the nose glazing, belly fittings
  plate(b,S,[5.62,6.60],[-.046,.046],.018,GRN2,{nx:10,na:2,bevel:.007});for(const s of[1,-1])seamX(b,S,6.815,s*.02,s*3.12,16);
  b.box(HUB[0],.60,0,.60,.07,.46,.02,GRN2).box(HUB[0],.562,0,.44,.012,.30,.004,HOLE);b.at(HUB[0],.545,0,0,0,0).geo(new THREE.TorusGeometry(.05,.015,8,18,4.6).rotateZ(-.7),STEEL).pop();
  on(b,S,3.0,PI,b=>b.at(0,0,0,0,0,H).lathe([[0,.06],[.045,.055],[.07,0]],16,RED).pop());
  roof(b);tail(b)}

function roof(b){
  fuselage(b,DECK,GRN,{nx:30,na:36});for(const x of[2.6,1.95,1.15,.45,-.3,-1.1]){seamX(b,DECK,x,-1.5,1.5,20);rivets(b,DECK,Array.from({length:20},(_,i)=>[x+.035,-1.42+i*.15]),.009)}
  // cooling air intake above and between the engines
  b.at(3.06,3.56,0).lathe([[-.02,.33],[.14,.325],[.19,.295],[.165,.265],[-.02,.25],[-.24,.24]],36,GRN,[GRN,GRN2,GRN2,DARK,DARK]).lathe([[-.23,.25],[-.23,0]],28,HOLE).lathe([[-.22,.085],[-.04,.08],[.03,.04],[.04,0]],18,STEEL);for(let i=0;i<12;i++)b.at(-.12,0,0,i/12*TAU,0,0).at(0,.16,0,0,.6,0).box(0,0,0,.08,.17,.008,.002,STEEL).pop().pop();b.pop();
  for(const s of[1,-1]){
    seamA(b,DECK,s*.62,-1.2,2.7,16);louvre(b,DECK,-.15,.35,.80,1.22,6,s);louvre(b,DECK,-.95,-.55,.72,1.15,5,s);hatch(b,DECK,.60,1.05,.76,1.25,s);hatch(b,DECK,1.25,1.80,.76,1.25,s);for(const x of[2.2,.8,-.4])handle(b,DECK,x,s*.45,.20);for(const x of[.7,.95,1.35,1.7])on(b,DECK,x,s*.70,b=>b.box(0,.010,0,.09,.018,.035,.005,DARK));
    // engine cowling with its fold-down panels and catches
    b.at(0,EY,s*EZ);fuselage(b,ENG,GRN,{nx:16,na:34});for(const x of[2.12,2.75,3.35,3.88])seamX(b,ENG,x,-3.1,3.1,30);for(const a of[.55*s,H*s,2.3*s])seamA(b,ENG,a,2.0,3.9,10,.014);for(const a of[s*.66,s*1.68,s*2.2])rivets(b,ENG,Array.from({length:20},(_,i)=>[2.15+i*.09,a]),.009);
    louvre(b,ENG,2.84,3.26,.80,1.35,7,s);hatch(b,ENG,2.24,2.66,.80,1.35,s);hatch(b,ENG,3.44,3.80,.85,1.4,s);for(const x of[2.3,2.6,2.95,3.25,3.5,3.75])on(b,ENG,x,s*1.63,b=>b.box(0,.010,0,.08,.018,.035,.005,DARK));
    // dust filter: a round barrel with a mushroom-shaped cap; air goes in through the ring behind the cap
    b.lathe([[3.96,.335],[4.02,.375],[4.40,.40],[4.62,.405],[4.70,.385],[4.72,.355],[4.66,.325],[4.36,.28]],44,GRN,[GRN2,GRN,GRN,GRN2,GRN2,DARK,HOLE]).lathe([[4.38,.30],[4.38,0]],30,HOLE).lathe([[4.36,.14],[4.58,.19],[4.68,.275],[4.735,.288],[4.80,.268],[4.89,.20],[4.94,.11],[4.955,0]],40,GRN,[DARK,DARK,GRN2]);
    for(let i=0;i<6;i++)b.at(4.62,0,0,(i+.5)/6*TAU,0,0).box(0,.29,0,.09,.11,.014,.003,GRN2).pop();for(const x of[4.12,4.36])b.at(x,0,0).lathe([[-.018,.384],[-.012,.408],[.012,.410],[.018,.39]],40,GRN2).pop();for(let i=0;i<16;i++){const a=i/16*TAU;b.at(4.30,cos(a)*.392,sin(a)*.392,a,0,0).post(0,0,0,.010,.010,STEEL,6,.002).pop()}
    // pipe that blows the dust overboard
    b.tube([[4.30,-.14,s*.36],[4.12,-.20,s*.44],[3.80,-.22,s*.47],[3.55,-.20,s*.47]],.040,GRN2,10,12);b.at(3.55,-.20,s*.47).lathe([[-.006,.032],[-.006,0]],10,HOLE).pop();
    // exhaust, turned outwards
    rod(b,[2.20,-.01,s*.12],[1.90,.02,s*.71],[[0,.27],[.5,.265],[.92,.27],[1,.26],[.98,.235],[.4,.22]],32,DARK,[GRN2,STEEL,STEEL,DARK,HOLE]);rod(b,[2.20,-.01,s*.12],[1.90,.02,s*.71],[[.42,.23],[.42,0]],26,HOLE);rod(b,[2.20,-.01,s*.12],[1.90,.02,s*.71],[[.40,.10],[.78,.08],[.90,0]],18,DARK);
    {const X=V(-.30,.03,s*.59).normalize();b.push(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1,0,0),X)).setPosition(2.20,-.01,s*.12));for(let i=0;i<3;i++)b.at(.52,0,0,i*PI/3,0,0).box(0,0,0,.12,.45,.012,.003,DARK).pop();b.pop()}
    b.pop();
    // fillets that bed the engines on the roof
    b.loft([[4.35,2.70,s*.16],[4.35,2.64,s*.84],[1.8,2.64,s*.88],[1.8,2.70,s*.16]],[[4.12,3.02,s*.24],[4.12,3.06,s*.70],[2.0,3.06,s*.76],[2.0,3.02,s*.24]],.03,GRN2)}
  // small starter engine behind the gearbox, beacon
  b.at(-.98,3.36,.12,0,PI-.5,-.12).lathe([[0,.10],[.20,.11],[.24,.10],[.22,.085],[.04,.08],[.04,0]],20,DARK,[GRN2,STEEL,DARK,HOLE,HOLE]).pop();
  on(b,DECK,-.72,0,b=>b.post(0,-.02,0,.06,.05,DARK,18,.006).at(0,.02,0,0,0,H).lathe([[0,.05],[.06,.045],[.09,0]],16,RED).pop());
  // fairing round the mast
  b.push(new THREE.Matrix4().makeTranslation(HUB[0],3.80,0)).at(0,0,0,0,0,H-LEAN).lathe([[-.10,.50],[.06,.47],[.11,.36],[.20,.25],[.24,.21],[.24,0]],36,GRN,[GRN,GRN2,GRN2,DARK,DARK]).pop().pop()}

function tail(b){
  // drive shaft cover along the boom, whose lids are held by straps
  b.loft([[-2.1,2.90,-.12],[-2.1,2.90,.12],[-9.0,2.78,.09],[-9.0,2.78,-.09]],[[-2.1,3.08,-.07],[-2.1,3.08,.07],[-9.0,2.95,.05],[-9.0,2.95,-.05]],.018,GRN);for(let i=0;i<9;i++){const x=-2.55-i*.76;b.box(x,3.065-(x+2.1)*-.019-.055,0,.030,.14,.235-i*.006,.006,GRN2)}
  wing(b,FIN.map(([y,x,c,t])=>({le:[x,y,0],chord:c,thick:t})),GRN,{up:[0,0,1],n:14});
  // gearbox at the bend, shaft housing, gearbox at the top reaching out to the left
  rod(b,[-8.35,2.86,0],[-10.7,4.00,0],[[0,0],[.02,.10],[.12,.15],[.30,.13],[.90,.12],[1,.05],[1.01,0]],20,GRN);
  b.at(TR[0]+.0,TR[1],0,0,H,0).lathe([[-.24,0],[-.22,.14],[-.06,.20],[.12,.20],[.22,.16],[.26,.12],[.42,.10],[.42,0]],28,GRN2);for(let i=0;i<10;i++){const a=i/10*TAU;b.at(.13,cos(a)*.175,sin(a)*.175).cyl(0,.03,.012,STEEL,6,.003).pop()}b.pop();
  for(const s of[1,-1]){for(const y of[2.95,3.35,3.70]){const[x,c,t]=finAt(y);b.box(x-c*.46,y,s*t*.488,c*.70,.012,.012,.003,GRN2)}for(const y of[3.15,3.52]){const[x,c,t]=finAt(y);b.at(x-c*.42,y,s*t*.485).box(0,0,0,c*.26,.24,.016,.006,GRN);for(const u of[-1,1])for(const v of[-1,1])b.at(u*c*.10,v*.09,s*.009,s*H,0,0).post(0,0,0,.010,.007,GRN2,6,.002).pop();b.pop()}
    if(s>0)for(let y=2.85;y<3.8;y+=.24){const[x,c,t]=finAt(y),X=x-c*.20,z=t*.42;b.tube([[X,y,z],[X,y,z+.10],[X-.18,y,z+.10],[X-.18,y,z]],.010,GRN2,6)}
    // flare boxes in rows on the boom
    for(let k=0;k<2;k++)on(b,S,-3.85-k*.42,s*(k?1.18:1.18),b=>{b.box(0,.035,0,.34,.09,.24,.012,GRN2);for(let i=0;i<5;i++)for(let j=0;j<3;j++)b.post(-.12+i*.06,.078,-.07+j*.07,.022,.008,DARK,8,.002)})}
  // rounded end of the boom, tail light, trailing cap of the fin
  b.at(-11.36,3.93,0).box(0,0,0,.16,.06,.07,.012,DARK).pop();b.at(-11.44,3.93,0,0,PI,0).lathe([[0,.032],[.05,.028],[.08,0]],14,WHT).pop();b.at(-11.02,4.00,0,0,0,H).lathe([[0,.045],[.06,.04],[.09,0]],14,RED).pop();
  // jammer lamp on the boom root, radar navigation box and aerials below
  b.at(-2.55,3.03,0).post(0,0,0,.13,.05,GRN2,24,.01).post(0,.05,0,.10,.16,DARK,24,.012).post(0,.21,0,.135,.035,GRN2,24,.01);for(let i=0;i<14;i++){const a=i/14*TAU;b.at(0,0,0,0,a,0).box(.104,.13,0,.012,.15,.010,.003,STEEL).pop()}b.pop();
  b.loft([[-4.95,1.96,-.19],[-4.95,1.96,.19],[-6.05,2.03,.17],[-6.05,2.03,-.17]],[[-4.9,2.20,-.21],[-4.9,2.20,.21],[-6.1,2.24,.18],[-6.1,2.24,-.18]],.025,GRN2);b.box(-5.5,1.985,0,.80,.014,.26,.004,DARK);
  b.tube([[-3.4,2.99,.20],[-3.4,3.24,.20],[-7.8,3.20,.16],[-7.9,2.88,.14]],.008,DARK,5,14)}

// ---------- things that stand out from the body: tanks, tail plane, skid, aerials, ladder
const TZ=1.63,TY=1.04;
function fittings(b){
  for(const s of[1,-1]){
    // fuel tank with its straps, filler, brackets and pipe
    b.at(0,TY,s*TZ).lathe([[1.10,0],[1.11,.12],[1.17,.24],[1.30,.335],[1.44,.36],[3.02,.36],[3.18,.335],[3.32,.24],[3.39,.12],[3.40,0]],40,GRN);for(const x of[1.62,2.24,2.86])b.at(x,0,0).lathe([[-.030,.36],[-.026,.372],[.026,.372],[.030,.36]],40,GRN2).pop();for(const x of[1.42,3.04])b.at(x,0,0).lathe([[-.006,.36],[-.004,.365],[.004,.365],[.006,.36]],40,GRN2).pop();
    b.post(2.45,.352,0,.06,.022,GRN2,18,.005).box(2.45,.38,0,.08,.012,.018,.003,DARK);b.box(1.9,-.362,0,.18,.03,.14,.008,GRN2);b.pop();
    for(const x of[1.62,2.24,2.86]){b.box(x,TY-.20,s*1.27,.07,.10,.32,.012,GRN2).box(x,TY+.24,s*1.31,.06,.06,.20,.010,GRN2);b.box(x,TY,s*(TZ+.378),.05,.09,.014,.004,STEEL)}
    b.tube([[1.40,TY-.22,s*1.48],[1.28,TY-.32,s*1.35],[1.25,.80,s*1.12]],.022,BLK,7,8);
    // tail plane on the boom
    wing(b,[[.24,.0,.86,.13],[.5,-.01,.84,.12],[1.1,-.06,.74,.09],[1.32,-.09,.66,.07],[1.36,-.14,.50,.03]].map(([z,l,c,t])=>({le:[-7.05+l,2.62,s*z],chord:c,thick:t})),GRN,{n:10});b.box(-7.42,2.62,s*.36,.70,.17,.09,.03,GRN2);for(const z of[.62,.95])for(const q of[1,-1])b.box(-7.42,2.62+q*(.060-(z-.62)*.02),s*z,.56,.008,.014,.003,GRN2);
    for(const[x,a,u]of[[4.45,1.25,1],[1.2,.52,0],[2.9,.52,0],[-.2,.52,0]])handle(b,S,x,s*a,.22,u);
    for(let i=0;i<4;i++){const x=4.76,a=s*(.62+i*.36);if(i===1||i===2)on(b,S,x,a,b=>b.tube([[-.10,0,0],[-.10,.06,0],[.10,.06,0],[.10,0,0]],.010,GRN2,6));else plate(b,S,[x-.1,x+.1],[a-.03,a+.03],.004,HOLE,{nx:2,na:1})}
    // position lights and warning receivers
    on(b,S,4.55,s*1.62,b=>b.box(0,.02,0,.14,.05,.06,.012,s>0?GLASS:RED));on(b,S,6.42,s*1.78,b=>b.at(0,0,0,0,0,H).lathe([[0,.062],[.04,.058],[.08,.035],[.09,0]],16,DARK).pop());
    // air speed tubes on the nose
    b.tube([[5.56,2.70,s*.50],[5.58,2.90,s*.50],[5.66,2.95,s*.50],[6.12,2.95,s*.50]],.013,DARK,7);b.at(6.12,2.95,s*.50).lathe([[0,.013],[.07,.009],[.07,0]],10,STEEL).pop();
    // tail skid: two struts and a shoe
    b.bar([-8.05,2.20,s*.16],[-8.98,1.50,0],.024,GRN2,8)}
  b.bar([-8.92,2.34,0],[-8.99,1.52,0],.030,STEEL,10);b.at(-9.0,1.47,0).loft([[-.15,-.02,-.06],[.13,-.04,-.06],[.13,-.04,.06],[-.15,-.02,.06]],[[-.13,.03,-.05],[.14,.03,-.05],[.14,.03,.05],[-.13,.03,.05]],.012,GRN2).pop();
  // cabin heater in its long fairing above the right-hand tank
  b.at(0,1.60,1.27).lathe([[2.02,.10],[2.10,.15],[2.25,.165],[3.10,.165],[3.22,.15],[3.27,.12],[3.24,.10],[3.08,.09]],26,GRN,[GRN2,GRN,GRN,GRN2,GRN2,DARK,HOLE]).lathe([[3.09,.10],[3.09,0]],18,HOLE).lathe([[2.03,.10],[2.03,0]],18,DARK);for(const x of[2.4,2.95])b.at(x,0,0).lathe([[-.02,.16],[-.015,.176],[.015,.176],[.02,.16]],26,GRN2).pop();b.pop();
  // blade aerials, whip aerials
  for(const[x,y]of[[2.2,.66],[-.2,.64]])wing(b,[{le:[x,y,0],chord:.24,thick:.03},{le:[x-.10,y-.26,0],chord:.12,thick:.016}],GRN2,{up:[0,0,1],n:5});wing(b,[{le:[-3.3,2.92,.10],chord:.30,thick:.03},{le:[-3.46,3.34,.10],chord:.14,thick:.016}],GRN2,{up:[0,0,1],n:5});b.tube([[-6.4,2.88,0],[-6.45,3.3,0],[-6.58,3.75,0]],.007,DARK,5,6);
  // hook-on ladder below the sliding door
  for(const x of[3.72,4.10])b.tube([[x,1.02,-1.18],[x,1.05,-1.32],[x,.90,-1.36],[x,.40,-1.44]],.014,STEEL,7,10);for(const y of[.46,.66,.86])b.bar([3.72,y,-1.43+(y-.4)*.155],[4.10,y,-1.43+(y-.4)*.155],.013,STEEL,7);
  // swinging arm that carries the left gun at the front post of the door
  b.box(4.36,1.24,-1.215,.05,.16,.06,.01,STEEL).box(4.36,1.58,-1.225,.05,.10,.06,.01,STEEL);b.tube([[4.36,1.24,-1.24],[4.30,1.26,-1.27],[4.22,1.30,-1.27],[GUNS[0][0],1.38,-GUNS[0][2]]],.018,STEEL,8,10);b.bar([4.36,1.56,-1.25],[GUNS[0][0]+.02,1.36,-GUNS[0][2]],.012,STEEL,7)}

// glass. The crew's side windows bulge outwards
function glazing(b){for(const s of[1,-1])for(const k in PANES){const h=PANES[k];if(k==='blister'){const f=Object.assign((x,a,o=0)=>{const u=(x-h.x0)/(h.x1-h.x0)*2-1,v=(abs(a)-h.a0)/(h.a1-h.a0)*2-1;return S(x,a,o+.10*max(0,(1-u*u)*(1-v*v))**.55)},{at:S.at});f.normal=(x,a)=>{const e=.004,A=f(min(h.x1,x+e),a),B=f(max(h.x0,x-e),a),l=max(-h.a1,min(h.a1,a+e)),m=max(-h.a1,min(h.a1,a-e));return f(x,l).sub(f(x,m)).cross(A.sub(B)).normalize()};plate(b,f,[h.x0,h.x1],[s*h.a0,s*h.a1],.005,GLASS,{nx:14,na:14,bevel:.006,base:-.02})}else plate(b,S,[h.x0,h.x1],[s*h.a0,s*h.a1],.005,GLASS,{nx:9,na:9,bevel:.006,base:-.02})}}

// ---------- inside
const wall=(b,x,d,mat,t=.05)=>{const n=48,P=Array.from({length:n},(_,i)=>S(x,-PI+i/n*TAU,-t)),c=V(x,S.at(x).y,0),k=V(d,0,0);for(let i=0;i<n;i++){const q=[c,P[i],P[(i+1)%n]];b.tri(d>0?q:[q[0],q[2],q[1]],[k,k,k],mat,0)}};
function seat(b,x,s,down){ // canvas folding seat along the side of the cabin, facing the middle
  const z=k=>s*k,F=FLOOR;for(const k of[-.20,.20]){b.tube([[x+k,F+.42,z(1.12)],[x+k,F+1.02,z(1.13)]],.012,STEEL,5,3)}b.box(x,F+.80,z(1.10),.42,.42,.022,.008,OLV);
  if(down){b.box(x,F+.44,z(.89),.42,.032,.40,.012,OLV);for(const k of[-.20,.20]){b.bar([x+k,F+.42,z(1.10)],[x+k,F+.42,z(.69)],.012,STEEL,5).bar([x+k,F,z(.76)],[x+k,F+.42,z(.70)],.011,STEEL,5)}}else b.box(x,F+.62,z(1.065),.42,.40,.032,.012,CAN2);
  for(const k of[-.10,.10])b.tube([[x+k,F+1.0,z(1.08)],[x+k,F+.62,z(1.06)],[x+k*.7,F+.47,z(down?.92:1.02)]],.010,STRAP,4,6);b.box(x,F+.478,z(down?.92:1.02),.07,.018,.05,.004,DARK)}
function pilot(b,x,z,F){ // crew seat with harness and side armour
  b.at(x,F,z);for(const s of[-.17,.17])b.box(.02,.05,s,.55,.05,.035,.008,STEEL);b.box(0,.20,0,.32,.24,.30,.02,DARK).box(.03,.38,0,.46,.12,.44,.03,CAN2);b.at(-.22,.76,0,0,0,.14).box(0,0,0,.10,.76,.44,.03,CAN2).box(-.06,.02,0,.025,.82,.49,.010,DARK).box(0,.48,0,.08,.20,.26,.03,CAN2).pop();
  for(const s of[-1,1]){b.loft([[.12,.34,s*.255],[-.26,.34,s*.255],[-.26,.34,s*.275],[.12,.34,s*.275]],[[-.10,.92,s*.255],[-.36,.92,s*.255],[-.36,.92,s*.275],[-.10,.92,s*.275]],.006,GRN2);b.tube([[-.25,1.10,s*.08],[-.145,.90,s*.09],[-.12,.60,s*.08],[.03,.46,s*.04]],.014,STRAP,5,10)}b.pop()}
function dial(b,y,z,r){b.at(0,y,z,0,PI,0).lathe([[0,r],[.012,r],[.016,r*.88],[.010,r*.84]],14,BLK).lathe([[.010,r*.85],[.011,0]],14,GLASS).at(.012,0,0,z*7+y*5,0,0).box(0,r*.3,0,.003,r*.8,r*.10,.001,WHT).pop().pop()}
const CF=1.02; // cockpit floor
function inside(b){
  const IN=(x,a)=>!open(x,a);
  shell(b,S,grid(XE-.02,XF,26,CX),grid(-PI,PI,32,CA),IN,.055,null,PANEL,GRN2,false);shell(b,S,grid(XF+.03,6.80,18,CX),grid(-PI,PI,36,CA),IN,.045,null,HARD,GRN2,false);
  wall(b,XE,1,PANEL,.03);wall(b,XF,-1,PANEL,.05);wall(b,XF+.03,1,HARD,.04);
  // floor with tie-down rings, and the closed edge below it at the rear doors
  b.box((XH+XF)/2,FLOOR-.03,0,XF-XH,.06,2.20,.008,DARK);b.box((XH+XF)/2,FLOOR+.004,0,XF-XH-.1,.008,.62,.003,RUB);for(let x=-.35;x<4.5;x+=.62)for(const z of[-.52,.52])b.at(x,FLOOR+.002,z).post(0,0,0,.040,.006,STEEL,8,.002).geo(new THREE.TorusGeometry(.027,.006,4,8).rotateX(H).translate(0,.010,0),GUNM).pop();
  {const n=24,k=V(-1,0,0),P=Array.from({length:n+1},(_,i)=>S(XH+.012,PI+lerp(-1,1,i/n)*(PI-ang(S,XH,FLOOR)),-.01)),c=V(XH+.012,FLOOR,0);for(let i=0;i<n;i++)b.tri([c,P[i],P[i+1]],[k,k,k],GRN2,0),b.tri([c,P[i+1],P[i]],[k,k,k],GRN2,0)}b.box(XH+.03,FLOOR+.005,0,.07,.03,2.18,.008,STEEL);
  // frames and stringers
  for(const x of[-.5,.33,1.08,1.83,2.58,3.33,4.5])for(const s of[1,-1]){if(x===3.33)continue;b.tube(Array.from({length:12},(_,i)=>S(x,s*(.02+i*.17),-.065).toArray()),.022,GRN2,5,14)}for(const a of[.35,.75])for(const s of[1,-1])b.bar(S(XH,s*a,-.065).toArray(),S(XF,s*a,-.065).toArray(),.013,GRN2,5);for(const x of[-1.2,-1.9,-2.5])for(const s of[1,-1])b.tube(Array.from({length:7},(_,i)=>S(x,s*(.02+i*.24),-.065).toArray()),.022,GRN2,5,10);
  for(const s of[1,-1])for(const x of s>0?WINR:WINL){const a=s*ang(S,x,WY),p=S(x,a,-.06),n=S.normal(x,a).negate();b.push(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1,0,0),n)).setPosition(p)).lathe([[0,.235],[.02,.23],[.02,.20],[.008,.19]],20,GRN2).lathe([[.008,.195],[.009,0]],20,WHT).pop()}
  // roof: lights, cable for parachute lines, pipes, rappel beam over the door
  for(const x of[.2,1.7,3.2])b.box(x,2.90,0,.34,.05,.12,.014,WHT);for(const z of[-.42,.42])b.bar([-.6,2.80,z],[4.5,2.80,z],.010,STEEL,5);b.tube([[-2.8,2.80,.2],[-.6,2.78,.62],[4.5,2.78,.62]],.018,BLK,6,12);b.tube([[-.6,2.70,-.74],[4.5,2.70,-.74]],.014,DARK,6,8);
  b.bar([3.40,2.50,-.95],[4.42,2.50,-.95],.022,STEEL,9);for(const x of[3.68,4.12])b.at(x,2.465,-.95).geo(new THREE.TorusGeometry(.034,.009,6,14),STEEL).pop();
  for(let i=0;i<8;i++)for(const s of i<7?[1,-1]:[1])seat(b,-.32+i*.50,s,(i*3+(s>0?0:1))%5!==0);
  // wall behind the crew: door, fire bottle, ammunition boxes, first-aid bag
  b.box(XF-.03,1.87,0,.04,1.72,.68,.018,GRN2).box(XF-.06,1.85,.27,.04,.05,.11,.01,STEEL);b.at(XF-.13,FLOOR,-.56).post(0,.1,0,.065,.40,RED,16,.02).post(0,.50,0,.02,.07,DARK,10,.006).pop();b.box(XF-.15,FLOOR+.13,.70,.24,.26,.32,.014,OLV).box(XF-.15,FLOOR+.39,.72,.22,.24,.28,.014,OLV);b.box(XF-.06,2.15,-.62,.10,.30,.34,.03,CAN2);
  // ---- cockpit
  b.box(5.35,CF-.02,0,1.45,.04,1.9,.008,DARK);
  b.loft([[5.94,1.78,-.86],[5.94,1.78,.86],[6.34,1.76,.62],[6.34,1.76,-.62]],[[5.92,1.825,-.84],[5.92,1.825,.84],[6.35,1.80,.60],[6.35,1.80,-.60]],.014,BLK);
  for(const s of[1,-1])b.loft([[5.98,1.79,s*.10],[5.98,1.79,s*.84],[6.06,1.32,s*.78],[6.06,1.32,s*.18]],[[6.06,1.79,s*.10],[6.06,1.79,s*.84],[6.14,1.32,s*.78],[6.14,1.32,s*.18]],.010,HARD);b.loft([[5.975,1.79,-.17],[5.975,1.79,.17],[6.06,1.30,.17],[6.06,1.30,-.17]],[[6.06,1.79,-.17],[6.06,1.79,.17],[6.14,1.30,.17],[6.14,1.30,-.17]],.01,HARD);
  b.at(5.972,1.79,0,0,0,.168);for(const z of[-.50,.50]){for(const[y,q,r]of[[-.10,-.20,.050],[-.10,-.06,.066],[-.10,.10,.066],[-.10,.23,.046],[-.25,-.20,.050],[-.25,-.06,.062],[-.25,.10,.062],[-.25,.23,.046],[-.38,-.12,.040],[-.38,.0,.040],[-.38,.12,.040]])dial(b,y,z+q,r)}for(let j=0;j<3;j++)for(const z of[-.10,0,.10])dial(b,-.09-j*.11,z,.040);for(let i=0;i<14;i++)b.box(-.006,-.018,-.78+i*.12,.012,.018,.040,.003,i%5===2?RED:i%3?WHT:DARK);
  b.box(-.012,-.42,-.0,.02,.10,.28,.006,BLK).pop();
  // little rubber-bladed fans, compass on the centre post
  for(const z of[-.80,.80]){b.bar([5.98,1.80,z],[5.98,1.93,z],.009,STEEL,6);b.at(5.97,1.98,z,0,PI-z*.3,0).cyl(-.05,.015,.032,BLK,14,.006);for(let i=0;i<3;i++)b.at(.026,0,0,i*TAU/3,0,0).box(0,.040,0,.006,.06,.042,.002,RUB).pop();b.geo(new THREE.TorusGeometry(.078,.003,5,20).rotateY(H).translate(.026,0,0),STEEL).pop()}
  b.box(6.20,2.20,0,.06,.075,.08,.012,BLK).box(6.168,2.20,0,.005,.05,.055,.002,GLASS);
  // console, overhead panel, sticks, pedals, collective levers
  b.loft([[6.04,CF,-.16],[6.04,CF,.16],[5.50,CF,.16],[5.50,CF,-.16]],[[6.02,1.36,-.16],[6.02,1.36,.16],[5.50,1.26,.16],[5.50,1.26,-.16]],.012,HARD);for(let i=0;i<5;i++)for(const z of[-.09,0,.09]){const x=5.56+i*.095,y=1.275+(x-5.5)*.19;b.box(x,y,z,.07,.016,.07,.003,BLK).box(x,y+.014,z,.016,.016,.016,.003,(i+z*100)%2?STEEL:WHT)}
  b.box(5.32,2.80,0,.56,.09,.74,.018,HARD);for(let i=0;i<5;i++)for(let j=0;j<6;j++)b.box(5.12+i*.10,2.745,-.29+j*.116,.028,.026,.018,.003,(i+j)%4?STEEL:j%3?BLK:RED);
  for(const z of[-.50,.50]){b.tube([[5.72,CF,z],[5.78,1.30,z],[5.62,1.52,z],[5.63,1.60,z]],.016,BLK,7,12);b.at(5.63,1.65,z,0,0,.05).box(0,0,0,.042,.13,.042,.013,BLK).box(-.026,.045,0,.018,.018,.018,.004,RED).pop();b.tube([[5.00,1.24,z-.32],[5.36,1.42,z-.32],[5.46,1.47,z-.32]],.015,BLK,6,8);b.at(5.49,1.49,z-.32,0,0,.4).cyl(-.05,.08,.024,BLK,12,.006).pop();for(const k of[-.11,.11])b.at(5.98,1.16,z+k,0,0,-.4).box(0,0,0,.025,.15,.085,.007,STEEL).pop();pilot(b,5.06,z,CF)}
  for(const s of[1,-1]){b.loft([[5.85,CF+.1,s*.84],[5.85,CF+.1,s*.98],[4.75,CF+.1,s*1.06],[4.75,CF+.1,s*.84]],[[5.85,1.46,s*.84],[5.85,1.46,s*1.05],[4.75,1.46,s*1.14],[4.75,1.46,s*.84]],.010,HARD);for(let i=0;i<8;i++)b.box(4.86+i*.125,1.468,s*.95,.095,.014,.14,.003,BLK).box(4.86+i*.125,1.482,s*(.91+i%3*.03),.022,.016,.022,.003,i%4?WHT:RED)}}

// ---------- wheels and legs
const MW=[.72,.4325,2.255],NW=[5.0,.2975,.17];
function tyre(b,p,r,w,B){across(b,p[0],p[1],p[2],()=>{const h=w/2;b.lathe([[-h*.55,r*.52],[-h*.95,r*.64],[-h,r*.80],[-h*.84,r*.94],[-h*.5,r*.995],[-h*.44,r*.97],[-h*.34,r],[-h*.06,r],[0,r*.97],[h*.06,r],[h*.34,r],[h*.44,r*.97],[h*.5,r*.995],[h*.84,r*.94],[h,r*.80],[h*.95,r*.64],[h*.55,r*.52]],32,RUB);
  b.lathe([[-h*.60,0],[-h*.60,r*.40],[-h*.74,r*.55],[h*.74,r*.55],[h*.60,r*.42],[h*.34,r*.36],[h*.34,r*.18],[h*.72,r*.16],[h*.76,0]],24,GRN2);for(let i=0;i<B;i++){const a=i/B*TAU;b.at(h*.34,cos(a)*r*.27,sin(a)*r*.27).lathe([[0,r*.055],[.004,0]],10,HOLE).pop();b.at(h*.66,cos(a)*r*.48,sin(a)*r*.48).cyl(0,.012,r*.028,STEEL,6,.003).pop()}})}
function gear(b){both(b,s=>{const[x,y,z]=MW,k=z-.20;
    // axle, half axle to the belly, brace behind it, shock leg up to the side of the cabin
    across(b,x,y,z,()=>b.cyl(-.26,.06,.045,STEEL,16,.008));b.box(x,y+.03,k,.17,.22,.13,.03,GRN2);
    rod(b,[x,y,k],[x+.10,.85,.95],[[0,0],[0,.050],[.08,.065],[.92,.065],[1,.05],[1,0]],18,GRN);rod(b,[x-.05,y,k],[x-1.05,.86,.92],[[0,0],[0,.035],[.06,.050],[.94,.050],[1,.035],[1,0]],16,GRN);for(const X of[x+.10,x-1.05])b.box(X,.86,.96,.22,.16,.16,.025,GRN2);
    const T=[x+.02,1.94,1.27];rod(b,[x,y+.10,k],T,[[0,.048],[.42,.048]],18,STEEL);rod(b,[x,y+.10,k],T,[[.36,0],[.36,.080],[.39,.090],[.94,.090],[1,.06],[1,0]],22,GRN);b.box(T[0],T[1],1.25,.30,.28,.10,.03,GRN2);b.at(T[0],T[1],1.30).cyl(-.12,.12,.055,STEEL,14,.008).pop();
    b.tube([[x+.07,y+.12,k],[x+.13,1.0,1.75],[x+.12,1.6,1.42],[x+.10,1.86,1.29]],.010,BLK,6,14);b.at(x+.09,y+.02,k).geo(new THREE.TorusGeometry(.034,.009,6,14),STEEL).pop()});
  const[x,y]=NW;across(b,x,y,0,()=>b.cyl(-.13,.13,.036,STEEL,14,.006));b.box(x+.02,y+.10,0,.10,.22,.10,.02,GRN2);rod(b,[x,y+.05,0],[x-.16,.86,0],[[0,.052],[.45,.052],[.45,.075],[1,.080]],20,GRN,[STEEL,GRN2,GRN]);b.bar([x-.03,y+.10,0],[x-.72,.72,0],.034,GRN,12);b.box(x-.14,.70,0,.40,.10,.26,.02,GRN2).box(x-.72,.68,0,.18,.10,.18,.02,GRN2);b.tube([[x+.05,y+.10,.05],[x+.08,.56,.07],[x-.04,.70,.08]],.008,BLK,6,8);b.at(x+.09,y+.04,0).geo(new THREE.TorusGeometry(.032,.009,6,14),STEEL).pop()}

// ---------- rear doors, drawn shut. The left one is the mirror image of the right
const HINGE=[XH+.005,0,1.20];
function clam(b){
  const xs=grid(XE+.012,XH-.012,18),as=grid(A0+.010,PI-.002,20);shell(b,S,xs,as,()=>true,.055,GRN,PANEL,GRN2);
  for(const x of[-1.25,-1.9,-2.5]){seamX(b,S,x,A0+.03,3.12,12);rivets(b,S,Array.from({length:16},(_,i)=>[x+.035,A0+.06+i*.096]))}seamA(b,S,2.35,-2.95,-.70,10);rivets(b,S,Array.from({length:22},(_,i)=>[-2.92+i*.10,A0+.05]));rivets(b,S,Array.from({length:22},(_,i)=>[-2.92+i*.10,3.05]));
  hatch(b,S,-1.72,-1.40,1.85,2.20,1);handle(b,S,-2.2,2.75,.22);on(b,S,-1.05,2.85,b=>b.box(0,.015,0,.14,.026,.045,.006,DARK));on(b,S,-1.1,1.95,b=>b.at(0,0,0,0,0,H).lathe([[-.005,.20],[.012,.197],[.020,.178],[.010,.15]],26,GRN2).lathe([[.010,.155],[.014,0]],26,GLASS).pop());
  for(const y of[1.25,1.72])b.at(HINGE[0],y,HINGE[2]+.035).post(0,-.07,0,.026,.14,STEEL,12,.005).pop();
  for(const x of[-.85,-1.55,-2.2,-2.8])b.tube(Array.from({length:8},(_,i)=>S(x,lerp(A0+.08,3.05,i/7),-.07).toArray()),.022,GRN2,5,12);b.tube([-2.85,-2.2,-1.5,-.8].map(x=>S(x,2.2,-.07).toArray()),.018,GRN2,5,10);b.box(-1.2,1.02,.80,.26,.24,.10,.02,OLV)}

// sliding door, drawn shut on the left side; the unit slides it aft
function slide(b){const h=DOOR,X=[h.x0-.03,h.x1+.03],A=[-(h.a1+.04),-(h.a0-.05)],W=(h.x0+h.x1)/2;plate(b,S,X,A,.040,GRN,{nx:8,na:14,bevel:.014,base:.006});
  // inner face
  const n=12;for(let i=0;i<n;i++){const a=lerp(A[0],A[1],i/n),c=lerp(A[0],A[1],(i+1)/n),p=[[X[0],a],[X[1],a],[X[1],c],[X[0],c]];b.fan(p.map(q=>S(...q,.007)),p.map(q=>S.normal(...q).negate()),PANEL,0)}
  on(b,S,W,-ang(S,W,WY),b=>{b.at(0,.034,0,0,0,H).lathe([[-.005,.265],[.012,.262],[.020,.238],[.026,.232],[.022,.206],[.008,.200]],30,GRN2,[GRN2,GRN2,RUB,RUB,DARK]).lathe([[.008,.204],[.016,.12],[.019,0]],30,GLASS).pop()});
  for(const a of[1.86,2.02])plate(b,S,[h.x0+.08,h.x1-.08],[-a,-(a+.035)],.052,GRN2,{nx:6,na:1,bevel:.008,base:.03});on(b,S,h.x1-.10,-1.72,b=>b.box(0,.056,0,.05,.03,.16,.008,DARK));for(const x of[h.x0+.12,h.x1-.12])for(const a of[h.a0-.085,h.a1+.065])on(b,S,x,-a,b=>b.box(0,.040,0,.11,.040,.045,.008,STEEL));rivets(b,Object.assign((x,a,o=0)=>S(x,a,o+.040),{normal:S.normal}),Array.from({length:9},(_,i)=>[h.x0+.04+i*.098,-(h.a1-.02)]))}

// ---------- rotors, drawn at their true height and hung from the shaft. The main rotor turns clockwise seen from above, so the front edge of a blade faces -x when it points right
const RR=10.65,BR=1.35;
function blade(b){const y=HUB[1],d=r=>-1.15*(max(0,r-BR)/(RR-BR))**1.9;b.push(new THREE.Matrix4().makeScale(-1,1,1));
  const sec=(r,l,c,t,w)=>({le:[l,y+d(r),r],chord:c,thick:t,twist:w}),L=[sec(BR,.10,.22,.11,.09),sec(BR+.35,.13,.28,.10,.09),sec(BR+.75,.17,.52,.075,.09)];for(let r=2.7;r<10.1;r+=.92)L.push(sec(r,.17,.52,lerp(.074,.052,(r-2)/8),.09-.014*(r-2)));L.push(sec(10.35,.16,.51,.044,-.03),sec(10.56,.09,.42,.030,-.03),sec(RR-.01,-.02,.28,.014,-.03));
  wing(b,L,(u,t)=>t<.05&&u>.1?STEEL:u>.90&&u<.935?CANV:DARK,{n:8});for(const r of[4.6,6.6,8.6])b.box(-.37,y+d(r)-.010,r,.06,.010,.40,.003,DARK);
  // root: fork and bolts, bearing housing, flapping hinge, damper and control horn
  b.box(.0,y,BR,.24,.14,.28,.03,STEEL);for(const x of[-.06,.06])for(const r of[BR-.07,BR+.08])b.post(x,y-.10,r,.027,.20,GUNM,10,.005);
  b.at(0,y,.40,0,-H,0).lathe([[0,.09],[.03,.12],[.14,.125],[.18,.10],[.32,.09],[.35,.115],[.68,.115],[.72,.09],[.86,.08],[.92,.06]],24,STEEL,[,GUNM,GUNM,,,GUNM,,GUNM]).pop();across(b,0,y,.34,()=>{});b.at(0,y,.34).cyl(-.15,.15,.060,GUNM,16,.01).pop();
  b.box(.17,y-.01,.86,.20,.06,.10,.02,STEEL);b.bar([.25,y-.02,.86],[.21,y-.34,.40],.019,STEEL,10);for(const p of[[.25,y-.02,.86],[.21,y-.34,.40]])b.geo(new THREE.SphereGeometry(.033,12,9).translate(...p),GUNM);
  b.bar([-.18,y+.02,.36],[-.17,y+.01,.86],.030,GUNM,12).bar([-.18,y+.02,.32],[-.18,y+.02,.62],.048,STEEL,14);b.box(-.10,y+.01,.86,.18,.06,.07,.012,STEEL);b.pop()}
function hub(b){const y=HUB[1];
  b.post(0,y-.52,0,.13,.42,STEEL,28,.01);b.post(0,y-.42,0,.36,.055,GUNM,36,.012).post(0,y-.37,0,.41,.055,STEEL,36,.012);for(let i=0;i<5;i++)b.at(0,y-.35,0,0,i*TAU/5,0).box(-.21,0,.40,.08,.055,.10,.012,GUNM).pop();for(const a of[.4,.4+PI])b.at(0,0,0,0,a,0).bar([.36,y-.32,0],[.22,y-.08,0],.02,STEEL,8).pop();
  b.at(0,y,0,0,0,H).lathe([[-.13,0],[-.13,.24],[-.10,.30],[.10,.30],[.13,.25],[.15,.22],[.24,.20],[.28,.17],[.28,0]],40,STEEL,[GUNM,GUNM,STEEL,GUNM,GUNM,STEEL,GUNM,GUNM]).lathe([[.27,.13],[.34,.125],[.37,.09],[.38,0]],28,GUNM).pop();
  for(let i=0;i<5;i++)b.at(0,y,0,0,i*TAU/5,0).loft([[-.12,-.09,.24],[.12,-.09,.24],[.11,-.07,.42],[-.11,-.07,.42]],[[-.12,.09,.24],[.12,.09,.24],[.11,.07,.42],[-.11,.07,.42]],.02,STEEL).pop();for(let i=0;i<12;i++){const a=i/12*TAU;b.post(cos(a)*.195,y+.235,sin(a)*.195,.013,.025,GUNM,6,.003)}}
const flipT=(b,f)=>{b.push(new THREE.Matrix4().makeScale(-1,1,-1));f(b);b.pop()}; // front edge towards -x, hub towards the left
function tailBlade(b){flipT(b,b=>{const y=TR[1];wing(b,[[.24,.07,.14,.08],[.42,.10,.20,.062],[.60,.15,.305,.05],[1.2,.15,.305,.040],[1.80,.15,.305,.030],[1.91,.12,.25,.018],[1.953,.06,.14,.008]].map(([r,l,c,t])=>({le:[l,y+r,0],chord:c,thick:t})),(u,t)=>t<.05?STEEL:u>.86&&u<.93?RED:DARK,{up:[0,0,1],n:8});b.at(0,y,0,0,0,H).lathe([[.12,.055],[.14,.072],[.32,.070],[.36,.05],[.44,.04]],16,STEEL).pop();b.box(.10,y+.27,.03,.09,.045,.035,.008,STEEL);b.bar([.13,y+.27,.04],[.09,y+.12,.14],.010,GUNM,7)})}
function tailHub(b){flipT(b,b=>{const y=TR[1];b.at(0,y,0,0,-H,0).lathe([[-.11,0],[-.11,.095],[-.07,.13],[.05,.13],[.08,.10],[.14,.09],[.15,.13],[.18,.13],[.19,.06],[.23,.035],[.235,0]],28,STEEL,[,GUNM,GUNM,GUNM,,,GUNM]).pop();for(let i=0;i<3;i++)b.at(0,y,0,0,0,i*TAU/3).box(0,.13,0,.11,.10,.10,.018,GUNM).pop()})}

const GUNS=[[4.10,1.68,1.27],[4.02,1.68,1.24]],SWING=1.0; // left gun on the door arm, right gun in the window
function doorGun(b){ // 7.62 mm machine gun on its mount, pointing along +x at its pivot
  const y=GUNS[0][1];b.bar([0,y-.31,0],[0,y-.07,0],.022,STEEL,10);b.box(0,y-.065,0,.16,.04,.08,.010,DARK);b.box(-.07,y+.01,0,.46,.095,.070,.010,GUNM);b.box(-.09,y+.066,0,.30,.022,.066,.006,GUNM);b.at(.16,y+.02,0).lathe([[0,.022],[.03,.022],[.56,.016],[.565,.022],[.68,.022],[.68,.010],[.60,.010],[.60,0]],14,GUNM,[,,,,,HOLE,HOLE]).pop();b.at(.16,y-.022,0).cyl(0,.34,.010,GUNM,10,.002).pop();b.box(.62,y+.052,0,.012,.045,.006,.002,GUNM);
  for(const s of[-1,1]){b.bar([-.30,y+.01,s*.03],[-.38,y+.04,s*.07],.010,GUNM,6);b.at(-.40,y+.04,s*.075).box(0,0,0,.03,.12,.03,.008,BLK).pop()}b.box(-.05,y-.10,-.13,.25,.20,.13,.012,OLV);for(let i=0;i<7;i++)b.at(-.05,y+.01+.012*sin(i*1.1),-.045-i*.017).cyl(-.03,.035,.0065,BRASS,7,.002).pop()}

// markings that follow the skin
function drape(d,s,xc,yc,w,h,sd){const N=12,M=5,g=new THREE.PlaneGeometry(w,h,N,M),p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){const X=xc+sd*p.getX(i),a=sd*ang(s,X,yc+p.getY(i)),c=s(X,a,.008),k=s.normal(X,a);p.setXYZ(i,c.x,c.y,c.z);q.setXYZ(i,k.x,k.y,k.z)}d.geometry=g;d.name='marking';return d}
const text=(t,c)=>(g,w,h)=>{g.fillStyle=c;g.font=`700 ${h*.92}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54)};
const star=(g,w,h)=>{const p=(R,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-H,r=i%2?R*.382:R;g[i?'lineTo':'moveTo'](w/2+cos(a)*r,h*.53+sin(a)*r)}g.fill()};p(w*.48,'#8f918a');p(w*.39,'#5c1f1a')};

export function build(){
  const mat=skinMat(meta,Object.values(PAINT.russia)),root=new THREE.Group(),geo=f=>{const b=new Builder();f(b);return b.geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},group=(n,...p)=>{const g=new THREE.Group();g.name=n;g.position.set(...p);return g};
  const body=mesh(geo(outer),'body'),glass=mesh(geo(glazing),'glazing');root.add(body,glass,mesh(geo(inside),'interior'),mesh(geo(gear),'landing_gear'),mesh(geo(fittings),'fittings'));
  // the sliding door stands open, 0.90 m back along its rails
  const sd=group('door_left',-.90,0,-.036);sd.add(mesh(geo(slide),'door_left_mesh'));root.add(sd);
  const wheels=(g,p,n,zs)=>zs.map(([z,s],i)=>{const G=group(`${n}_${i+1}`,p[0],p[1],z),m=mesh(g,G.name+'_mesh');if(s<0)m.rotation.y=PI;m.position.set(-s*p[0],-p[1],-s*p[2]);G.add(m);root.add(G);return{node:G,radius:p[1]}});
  const rolling=[...wheels(geo(b=>tyre(b,MW,MW[1],.28,8)),MW,'main_wheel',[[MW[2],1],[-MW[2],-1]]),...wheels(geo(b=>tyre(b,NW,NW[1],.185,6)),NW,'nose_wheel',[[NW[2],1],[-NW[2],-1]])];
  // rear doors swing out sideways on upright hinges
  const cg=geo(clam),moving=[1,-1].map(s=>{const n=s>0?'rear_door_right':'rear_door_left',G=group(n,HINGE[0],0,s*HINGE[2]),m=mesh(cg,n+'_mesh');m.position.set(-HINGE[0],0,-s*HINGE[2]);m.scale.z=s;m.position.z=-s*HINGE[2];G.add(m);root.add(G);return{node:G,name:n,axis:[0,1,0],limits:s>0?[0,100]:[-100,0],moves:{doors:[[0,0],[1,s*95]]}}});
  // main rotor on a shaft that leans forward, tail rotor on the left of the fin
  const mast=group('mast',HUB[0],HUB[1],0),main=group('main_rotor',0,0,0),bg=geo(blade);mast.rotation.z=-LEAN;main.rotation.y=.75;mast.add(main);root.add(mast);{const m=mesh(geo(hub),'main_hub');m.position.y=-HUB[1];main.add(m)}for(let i=0;i<5;i++){const h=group('blade_'+(i+1),0,0,0),m=mesh(bg,`blade_${i+1}_mesh`);m.position.y=-HUB[1];h.rotation.y=i*TAU/5;h.add(m);main.add(h)}
  const tr=group('tail_rotor',...TR),tb=geo(tailBlade);tr.rotation.z=.35;root.add(tr);{const m=mesh(geo(tailHub),'tail_hub');m.position.y=-TR[1];tr.add(m)}for(let i=0;i<3;i++){const h=group('tail_blade_'+(i+1),0,0,0),m=mesh(tb,`tail_blade_${i+1}_mesh`);m.position.y=-TR[1];h.rotation.z=i*TAU/3;h.add(m);tr.add(h)}
  // guns, swung out and forward
  const gg=geo(doorGun);GUNS.forEach(([x,y,z],i)=>{const s=i?1:-1,g=group(i?'door_gun_right':'door_gun_left',x,y,s*z),m=mesh(gg,g.name+'_mesh');m.position.y=-y;g.rotation.y=-s*SWING;g.add(m);root.add(g)});
  // markings
  const sg=new THREE.PlaneGeometry(.46,.46);for(const s of[1,-1]){root.add(drape(decal(text('52','#b9a24a'),.46,.40,256,3+s),S,s>0?-.35-.0:-.36,2.52,.46,.40,s));const d=decal(star,.46,.46,256,8+s),[x,c,t]=finAt(3.34);d.geometry=sg;d.name='marking';d.position.set(x-c*.36,3.335,s*(t*.5+.010));if(s<0)d.rotation.y=PI;root.add(d)}
  const node=(n,...p)=>{const o=new THREE.Object3D();o.name=n;o.position.set(...p);root.add(o);return o},eye=node('eye',5.16,2.17,-.50),muzzle=node('muzzle',GUNS[1][0]+.88*cos(SWING),GUNS[1][1]+.02,GUNS[1][2]+.88*sin(SWING)),rappel=node('rappel',3.9,2.46,-.95);
  return{root,skin:true,body,glazing:glass,doors:[sd],moving,wheels:rolling,rappel,rotors:[{node:tr,name:'tail_rotor',axis:'z',diameter:3.908,speed:117.7,rest:.35},{node:main,name:'main_rotor',axis:'y',diameter:21.3,speed:-20.1,rest:.75}],eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
