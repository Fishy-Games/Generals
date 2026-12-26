// Mi-26 heavy transport helicopter. x forward, y up, z right, metres. The rotor mast stands at x = 2.5
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,CLOTH_RUSSIA,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage,plate,wing} from '../../../core/airframe.js';

export const meta={
  id:'mi-26',name:'Mi-26',faction:'russia',kind:'aircraft',
  twin:'ch-47-chinook',
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published metres: hull is the fuselage, height is over the turning tail rotor, head is the top of the main rotor head,
  // overall is with rotors turning, span is over the main wheels
  size:{hull:33.73,height:11.6,head:8.145,overall:40.025,span:8.2},
  contact:[9.5,2.3],shelter:[0,0],dust:.08,gunLimits:[-35,25],
  view:{close:41,look:4.2,soft:3.2,clear:{plants:38,props:[22,17]}},
  sources:['https://en.wikipedia.org/wiki/Mil_Mi-26','https://man.fas.org/dod-101/sys/ac/row/mi-26.htm','https://www.redstar.gr/en/russian-aerial-means/helicopters/russian-helicopters-mil/mi-26-multipurpose-transport-helicopter.html','https://airvectors.net/avhvmil.html','https://vertipedia.vtol.org/aircraft/getAircraft/aircraftID/332'],
  known:['The published height, 8.145 m, is to the top of the main rotor head, and the model matches it. The checker measures over the turning tail rotor, so 11.6 m is used there: that figure is not in the listed sources',
    'Fuselage length is published as 33.5 to 35.9 m; 33.73 is used','It lands on the heliport pad. The rotors are too wide for the supply centre square','Shapes between the published sizes are judged by eye',
    'The round windows, the crew doors and the cargo hook hatch do not open or show through','Windows are dark from outside and clear from the pilot\'s seat','No hydraulic rams on the ramp and rear doors','Rotor blades hang as if parked; they do not lift, flex or change pitch yet',
    'The legs do not squat for loading, and the nose wheels do not steer yet','The hold seats are built folded up only','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:GRN,dark:GRN2,panel:PANEL}=PAINT.russia,{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT,{black:BLK,hard:HARD}=CLOTH_RUSSIA;
const {PI,sin,cos,abs,sign,min,max}=Math,H=PI/2,TAU=PI*2,V=(...a)=>new THREE.Vector3(...a),lerp=(a,b,t)=>a+(b-a)*t;
const both=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}},across=(b,x,y,z,f)=>{b.at(x,y,z,0,-H,0);f();b.pop()};
// round part between two points: profile [[0..1 along it, radius],...]
const rod=(b,p,q,pr,seg,mat,mats)=>{const P=V(...p),d=V(...q).sub(P),L=d.length(),X=d.normalize(),Z=X.clone().cross(abs(X.y)>.9?V(1,0,0):V(0,1,0)).normalize();b.push(new THREE.Matrix4().makeBasis(X,Z.clone().cross(X),Z).setPosition(P)).lathe(pr.map(([t,r])=>[t*L,r]),seg,mat,mats).pop()};

// ---------- the skin: nose, hold and tail boom in one
const S=skin([
  {x:-16.9,y:4.52,up:.30,down:.30,w:.20,n:2.2},{x:-16,y:4.46,up:.40,down:.42,w:.31,n:2.4},{x:-14.2,y:4.38,up:.49,down:.50,w:.46,n:2.4},{x:-11,y:4.28,up:.60,down:.58,w:.64,n:2.5},{x:-8.6,y:4.20,up:.72,down:.62,w:.84,n:2.6},{x:-7.5,y:4.08,up:.86,down:.66,w:1.02,n:2.7,nb:2.9},
  {x:-6.3,y:3.86,up:1.09,down:.82,w:1.23,n:2.8,nb:3.3},{x:-5,y:3.62,up:1.34,down:1.08,w:1.46,n:2.8,nb:3.8},{x:-3.2,y:3.29,up:1.69,down:1.55,w:1.76,n:2.9,nb:4.2},{x:-2.2,y:3.11,up:1.88,down:1.88,w:1.91,n:2.9,nb:4.2},{x:-1.5,y:3.05,up:1.95,down:1.95,w:1.95,n:2.9,nb:4.2},
  {x:10.4,y:3.05,up:1.95,down:1.95,w:1.95,n:2.9,nb:4.2},{x:11.6,y:3.0,up:2.0,down:1.88,w:1.92,n:2.8,nb:3.6},{x:12.7,y:2.86,up:2.04,down:1.66,w:1.83,n:2.7,nb:3},{x:13.3,y:2.73,up:1.97,down:1.46,w:1.72,n:2.6,nb:2.7},{x:13.75,y:2.64,up:1.60,down:1.30,w:1.58,n:2.5},{x:14.2,y:2.56,up:1.09,down:1.09,w:1.35,n:2.4},{x:14.62,y:2.5,up:.80,down:.80,w:1.02,n:2.3},{x:14.95,y:2.46,up:.44,down:.44,w:.58,n:2.2},{x:15.1,y:2.45,up:.05,down:.05,w:.07,n:2}]);
const FLOOR=1.42,XH=-1.9,XR=-4.9,XE=-7.2,HF=10.2; // hold floor, ramp hinge, ramp end, end of the rear doors, front wall of the hold
const ang=(s,x,y)=>{const o=s.at(x),t=(y-o.y)/(y>=o.y?o.up:o.down),c=min(1,abs(t))**((y>=o.y?o.n:o.nb)/2);return y>=o.y?Math.acos(c):PI-Math.acos(c)};
const A0=H+.06,A1=ang(S,XH,1.56);                 // rear doors: hinge line, and where they meet the ramp
const PANES={wind:{x0:13.42,x1:14.08,a0:.035,a1:.60},side:{x0:13.40,x1:14.02,a0:.68,a1:1.10},low:{x0:13.55,x1:14.10,a0:1.22,a1:1.56},blister:{x0:12.30,x1:13.22,a0:.90,a1:1.36},rear:{x0:11.25,x1:11.95,a0:.98,a1:1.30}};
const HOLES=Object.values(PANES),inPane=(x,a)=>HOLES.some(h=>x>h.x0&&x<h.x1&&abs(a)>h.a0&&abs(a)<h.a1),inRear=(x,a)=>x>XE&&x<XH&&abs(a)>A0,open=(x,a)=>inPane(x,a)||inRear(x,a);
const grid=(a,b,n,...cut)=>[...new Set([...Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),...cut.flat().filter(v=>v>a&&v<b)])].sort((p,q)=>p-q);
const CX=[XE,XR,XH,...HOLES.flatMap(h=>[h.x0,h.x1])],CA=[A0,A1,...HOLES.flatMap(h=>[h.a0,h.a1])].flatMap(a=>[a,-a]);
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
const rivets=(b,s,list,r=.013)=>{for(const[x,a]of list){if(s===S&&HOLES.some(h=>x>h.x0-.07&&x<h.x1+.07&&abs(a)>h.a0-.05&&abs(a)<h.a1+.05))continue;on(b,s,x,a,b=>b.at(0,0,0,0,0,H).lathe([[0,r],[.006,r*.6],[.007,0]],4,GRN2).pop())}};
const seamX=(b,s,x,a0,a1,na=16)=>plate(b,s,[x-.013,x+.013],[a0,a1],.006,GRN2,{nx:1,na,bevel:.005}),seamA=(b,s,a,x0,x1,nx=14,w=.010)=>plate(b,s,[x0,x1],[a-w,a+w],.006,GRN2,{nx,na:1,bevel:.005});
const handle=(b,s,x,a,l=.24,up=false)=>on(b,s,x,a,b=>b.tube(up?[[0,0,-l/2],[0,.07,-l/2],[0,.07,l/2],[0,0,l/2]]:[[-l/2,0,0],[-l/2,.07,0],[l/2,.07,0],[l/2,0,0]],.013,GRN2,6));
const hatch=(b,s,x0,x1,a0,a1,sg,mat=GRN)=>{plate(b,s,[x0-.018,x1+.018],[sg*(a0-.012),sg*(a1+.012)],.003,DARK,{bevel:.003,nx:4,na:4,base:0});plate(b,s,[x0,x1],[sg*a0,sg*a1],.012,mat,{bevel:.012,nx:4,na:4})};
const louvre=(b,s,x0,x1,a0,a1,n,sg)=>{plate(b,s,[x0,x1],[sg*a0,sg*a1],.008,HOLE,{nx:4,na:4});const d=(x1-x0)/n;for(let i=0;i<n;i++)plate(b,s,[x0+d*i,x0+d*(i+.55)],[sg*(a0+.01),sg*(a1-.01)],.032,GRN2,{nx:1,na:4,bevel:.007})};

// ---------- on the roof: gearbox hump and two engines
const HUB=[2.5,7.42],LEAN=4*PI/180;
const DECK=skin([{x:-6.9,y:4.8,up:.16,down:.2,w:.22,n:2.4},{x:-5.4,y:4.8,up:.48,down:.2,w:.40,n:2.6},{x:-3.4,y:4.8,up:.98,down:.2,w:.72,n:2.8},{x:-1.4,y:4.8,up:1.55,down:.2,w:1.05,n:2.9},{x:.6,y:4.8,up:1.92,down:.2,w:1.30,n:3},{x:2.5,y:4.8,up:2.02,down:.2,w:1.40,n:3},{x:4.4,y:4.8,up:2.02,down:.2,w:1.30,n:3},{x:6.6,y:4.8,up:1.98,down:.2,w:.98,n:2.8},{x:8.1,y:4.8,up:1.92,down:.2,w:.74,n:2.5}]);
const EY=5.66,EZ=.99,ENG=skin([{x:3.7,y:0,up:.42,down:.42,w:.42,n:2.2},{x:4.6,y:0,up:.63,down:.62,w:.62,n:2.4},{x:5.8,y:0,up:.74,down:.74,w:.73,n:2.5},{x:8.4,y:0,up:.75,down:.75,w:.74,n:2.5},{x:9.3,y:0,up:.76,down:.76,w:.76,n:2}]);
const FIN=[[3.98,-14.6,1.7,.34],[4.6,-14.1,2.8,.56],[5.3,-14.65,2.68,.54],[6.5,-15.65,2.25,.46],[7.7,-16.6,1.92,.42],[8.25,-17.02,1.55,.34],[8.42,-17.35,1.0,.18]];
const finAt=y=>{let i=0;while(i<FIN.length-2&&y>FIN[i+1][0])i++;const A=FIN[i],B=FIN[i+1],t=(y-A[0])/(B[0]-A[0]);return[1,2,3].map(k=>lerp(A[k],B[k],t))};
const TR=[-17.72,7.795,.92];

function outer(b){
  fuselage(b,S,(x,a)=>open(x,a)?null:x>14.1&&x<14.75&&abs(a)<.8?DARK:GRN,{nx:56,na:40,cuts:CX.concat(14.1),angles:CA});
  const F=[-15.4,-14,-12.4,-10.8,-9.2,-7.9,-.6,1.0,2.6,4.2,5.8,7.4,9.0,10.5,11.1,12.15];
  for(const x of F)for(const s of[1,-1]){seamX(b,S,x,s*.02,s*3.12,12);const n=x<-7?11:19;rivets(b,S,Array.from({length:n},(_,i)=>[x+.05,s*(.06+i*3/n)]))}
  for(const s of[1,-1]){
    for(const a of[.62,1.12,H,2.02,2.42]){seamA(b,S,s*a,-1.75,11.1,14);rivets(b,S,Array.from({length:26},(_,i)=>[-1.6+i*.49,s*(a+.035)]))}for(const a of[.8,1.6,2.5])seamA(b,S,s*a,-16,-7.4,20);
    // edge of the rear opening, hinge covers along the top of the doors
    plate(b,S,[XE-.02,XH+.10],[s*(A0-.07),s*(A0-.012)],.030,GRN2,{nx:18,na:1,bevel:.012});plate(b,S,[XH+.01,XH+.12],[s*A0,s*3.13],.016,GRN2,{nx:1,na:18,bevel:.010});plate(b,S,[XE-.12,XE-.01],[s*(A0-.07),s*3.13],.022,GRN2,{nx:1,na:14,bevel:.010});
    for(const x of[-2.4,-3.7,-5.0,-6.4])on(b,S,x,s*(A0-.05),b=>b.at(-.17,.055,0).cyl(0,.34,.045,STEEL,12,.008).pop().box(0,.02,-s*.06,.26,.05,.14,.012,GRN2));
    // windows: round ones along the hold, frames round the cockpit panes, the bulged pane of the side windows
    for(const x of[8.2,6.6,5.0,3.4,-.05])on(b,S,x,s*ang(S,x,3.42),b=>b.at(0,0,0,0,0,H).lathe([[.0,.27],[.022,.262],[.030,.235],[.012,.205]],28,GRN2).lathe([[.012,.21],[.020,.12],[.024,0]],28,GLASS).pop());
    for(const k in PANES)frame(b,S,PANES[k],k==='wind'?.05:.045,.022,k==='rear'||k==='low'?GRN2:DARK,s);
    // crew and side doors: outline, sill, handle, hinges at the bottom because they fold down as steps
    for(const[x0,x1,y0,y1]of s<0?[[9.12,9.96,1.62,3.30],[-1.35,-.55,1.62,3.25]]:[[9.12,9.96,1.62,3.30]]){const xm=(x0+x1)/2,h={x0,x1,a0:ang(S,xm,y1),a1:ang(S,xm,y0)};plate(b,S,[x0,x1],[s*h.a0,s*h.a1],.018,GRN,{nx:6,na:10,bevel:.018});frame(b,S,h,.05,.030,GRN2,s);on(b,S,x1-.14,s*(h.a0+h.a1)/2,b=>b.box(0,.035,0,.18,.03,.05,.008,DARK));for(const q of[.18,.66])on(b,S,x0+q,s*(h.a1+.02),b=>b.box(0,.03,0,.12,.06,.08,.012,STEEL));on(b,S,xm,s*(h.a0+.20),b=>b.at(0,.012,0,0,0,H).lathe([[0,.15],[.02,.145],[.012,.115]],20,GRN2).lathe([[.010,.12],[.014,0]],20,GLASS).pop())}
    // panels, filler caps, vents and small lights
    for(const[x0,x1,a0,a1]of[[10.7,11.0,1.75,2.10],[11.4,12.0,1.66,2.02],[12.45,13.1,1.62,2.0],[7.6,8.5,2.06,2.36],[5.95,7.0,2.06,2.36],[-.4,.5,2.06,2.38],[4.4,5.4,.68,.98],[7.7,8.6,.68,.98],[-.4,.4,.68,.98],[-8.9,-8.2,1.0,1.4],[-10.4,-9.7,1.85,2.3],[-13.4,-12.8,1.0,1.45],[14.3,14.6,1.0,1.7]]){hatch(b,S,x0,x1,a0,a1,s);rivets(b,S,[.04,.34,.66,.96].flatMap(t=>[a0+.03,a1-.03].map(a=>[lerp(x0,x1,t),s*a])),.017)}
    louvre(b,S,11.45,12.1,2.18,2.50,8,s);louvre(b,S,-9.0,-8.5,1.75,2.05,6,s);
    for(const[x,a]of[[6.4,1.80],[7.2,1.80],[3.3,1.72]])on(b,S,x,s*a,b=>b.post(0,0,0,.12,.022,GRN2,22,.006).box(0,.03,0,.14,.016,.03,.004,DARK));
    for(const[x,a,u]of[[8.95,1.5,1],[10.12,1.5,1],[11.05,.55,0],[12.2,.50,0],[-.3,.55,0]])handle(b,S,x,s*a,.30,u);
    for(let i=0;i<7;i++)on(b,S,10.85,s*(.72+i*.135),b=>b.tube([[-.15,0,0],[-.15,.09,0],[.15,.09,0],[.15,0,0]],.014,GRN2,6));
    // flare boxes on the boom sides, warning receivers, wing-tip style lights on the hold
    on(b,S,-9.75,s*1.42,b=>{b.box(0,.06,0,.62,.14,.36,.02,GRN2);for(let i=0;i<6;i++)for(let j=0;j<3;j++)b.post(-.24+i*.096,.125,-.11+j*.11,.034,.012,DARK,8,.003)});
    on(b,S,14.35,s*1.62,b=>b.at(0,0,0,0,0,H).lathe([[0,.11],[.05,.105],[.12,.07],[.14,0]],18,DARK).pop());on(b,S,4.6,s*1.50,b=>b.box(0,.03,0,.24,.06,.10,.02,s>0?GLASS:RED));
    // hydraulic and heating pipes low on the side
    b.tube([[9.0,1.55,s*1.77],[8.9,1.50,s*1.80],[4.3,1.50,s*1.80],[4.1,1.40,s*1.72]],.026,GRN2,7,18);
    // pitot tubes and ice detector on the nose, landing lights in the chin
    b.tube([[14.35,3.42,s*.50],[14.45,3.66,s*.50],[14.62,3.72,s*.50],[15.15,3.72,s*.50]],.020,DARK,8);b.at(15.15,3.72,s*.5).lathe([[0,.02],[.09,.014],[.09,0]],10,STEEL).pop();
    on(b,S,13.55,s*2.55,b=>b.post(0,-.01,0,.20,.05,GRN2,26,.012).post(0,.04,0,.16,.02,WHT,26,.008));
    // wipers
    const p=S(14.11,s*.12,.03),q=S(14.04,s*.56,.035);b.bar(p.toArray(),q.toArray(),.012,BLK,6);b.at(...S(14.12,s*.12).toArray()).post(0,-.01,0,.04,.05,DARK,12,.008).pop()}
  // nose radar cap line, centre post, belly aerials, camera window, cargo hook in its well
  for(const x of[14.75,14.1])seamX(b,S,x,-3.1,3.1,40);plate(b,S,[13.38,14.12],[-.032,.032],.024,DARK,{nx:8,na:2,bevel:.008});
  for(const x of[8.4,6.1,-.9])wing(b,[{le:[x,1.12,0],chord:.42,thick:.04},{le:[x-.20,.72,0],chord:.2,thick:.024}],GRN2,{up:[0,0,1],n:5});
  b.box(HUB[0],1.09,0,1.10,.10,.90,.03,GRN2).box(HUB[0],1.035,0,.86,.02,.66,.006,HOLE);b.box(HUB[0],1.00,0,.10,.10,.74,.015,STEEL);b.at(HUB[0],.90,0).cyl(-.05,.05,.10,STEEL,18,.012).geo(new THREE.TorusGeometry(.10,.028,8,20,4.6).rotateZ(-.7).translate(0,-.15,0),STEEL).pop();
  on(b,S,4.2,PI,b=>b.post(0,0,0,.16,.05,GRN2,22,.01).post(0,.05,0,.10,.012,GLASS,18,.004));on(b,S,7.2,PI,b=>b.at(0,0,0,0,0,H).lathe([[0,.10],[.07,.09],[.11,0]],16,RED).pop());
  roof(b);tail(b)}

function roof(b){
  fuselage(b,DECK,(x,a)=>GRN,{nx:34,na:36});for(const x of[7.4,6.2,5.0,3.7,1.3,0,-1.3,-2.8,-4.4]){seamX(b,DECK,x,-1.5,1.5,22);rivets(b,DECK,Array.from({length:16},(_,i)=>[x+.05,-1.42+i*.19]))}
  // oil cooler intake between and above the engines, with its fan
  b.at(8.02,5.98,0).lathe([[0,.74],[.16,.72],[.22,.66],[.18,.60],[-.05,.55],[-.45,.52]],40,GRN,[GRN,GRN2,GRN2,DARK,DARK]).lathe([[-.44,.54],[-.44,0]],32,HOLE).lathe([[-.42,.16],[-.05,.15],[.06,.08],[.08,0]],22,STEEL);for(let i=0;i<14;i++)b.at(-.22,0,0,i/14*TAU,0,0).at(0,.34,0,0,.6,0).box(0,0,0,.14,.38,.012,.003,STEEL).pop().pop();b.pop();
  b.loft([[8.0,4.85,-.62],[8.0,4.85,.62],[7.7,4.85,.7],[7.7,4.85,-.7]],[[8.02,5.6,-.5],[8.02,5.6,.5],[7.7,5.6,.6],[7.7,5.6,-.6]],.03,GRN);
  for(const s of[1,-1]){
    for(const a of[.55,1.05])seamA(b,DECK,s*a,-3.5,7.6,22);louvre(b,DECK,.95,2.0,.72,1.15,10,s);louvre(b,DECK,-1.0,-.2,.65,1.05,8,s);hatch(b,DECK,2.4,3.4,.62,1.05,s);hatch(b,DECK,-2.6,-1.7,.6,1.05,s);for(const x of[3.0,.4,-1.9])handle(b,DECK,x,s*.42,.30);
    // engine cowling
    b.at(0,EY,s*EZ);fuselage(b,ENG,GRN,{nx:16,na:36});for(const x of[4.7,5.7,6.9,8.1,9.2])seamX(b,ENG,x,-3.1,3.1,34);for(const a of[.5,-.5,H*s,2.5,-2.5])seamA(b,ENG,a,4.8,9.2,12,.014);for(const a of[.58,-.58,s*1.66,s*2.42])rivets(b,ENG,Array.from({length:18},(_,i)=>[4.9+i*.24,a]));
    hatch(b,ENG,5.85,6.75,.75,1.35,s);hatch(b,ENG,7.05,7.95,.75,1.35,s);louvre(b,ENG,7.1,7.8,1.75,2.15,8,s);for(const x of[5.95,6.6,7.2,7.85])on(b,ENG,x,s*1.45,b=>b.box(0,.016,0,.15,.03,.06,.008,DARK));
    // dust filter: a round barrel with a domed front, air goes in through the ring behind the dome
    b.lathe([[9.22,.76],[9.30,.83],[10.25,.85],[10.48,.82],[10.60,.75],[10.58,.68],[10.40,.64],[9.90,.60]],48,GRN,[GRN2,GRN,GRN,GRN2,GRN2,DARK,HOLE]).lathe([[9.95,.62],[9.95,0]],36,HOLE).lathe([[9.95,.30],[10.36,.40],[10.52,.565],[10.60,.585],[10.72,.55],[10.86,.42],[10.94,.22],[10.96,0]],44,GRN,[DARK,DARK,GRN2]);
    for(let i=0;i<8;i++)b.at(10.45,0,0,(i+.5)/8*TAU,0,0).box(0,.62,0,.16,.16,.022,.005,GRN2).pop();for(const x of[9.55,9.95])b.at(x,0,0).lathe([[-.03,.84],[-.022,.862],[.022,.862],[.03,.84]],44,GRN2).pop();for(let i=0;i<20;i++)b.at(10.72,0,0,i/20*TAU,0,0).at(0,.545,0,0,0,H-.9).post(0,0,0,.014,.008,GRN2,6,.003).pop().pop();
    // dust outlet pipe on the outside
    b.tube([[9.9,-.30,s*.74],[9.6,-.42,s*.86],[8.9,-.44,s*.86],[8.5,-.42,s*.84]],.085,GRN2,12,14);b.at(8.5,-.42,s*.84).lathe([[-.01,.07],[-.01,0]],12,HOLE,[HOLE]).pop();
    // exhaust, turned outwards
    rod(b,[4.75,.02,s*.30],[4.05,.06,s*1.10],[[0,.52],[.5,.50],[.94,.50],[1,.485],[.98,.45],[.35,.42]],36,DARK,[GRN2,STEEL,STEEL,DARK,HOLE]);rod(b,[4.75,.02,s*.30],[4.05,.06,s*1.10],[[.36,.44],[.36,0]],28,HOLE);{const X=V(-.70,.04,s*.80).normalize();b.push(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1,0,0),X)).setPosition(4.75,.02,s*.30));for(let i=0;i<4;i++)b.at(.8,0,0,i*PI/4,0,0).box(0,0,0,.20,.86,.02,.005,DARK).pop();b.lathe([[.4,.16],[.9,.12],[1.02,0]],18,DARK).pop()}
    b.pop();
    // fillets that bed the engine on the roof
    b.loft([[9.2,4.72,s*.35],[9.2,4.55,s*1.62],[4.4,4.55,s*1.62],[4.4,4.72,s*.35]],[[9.15,5.22,s*.45],[9.15,5.25,s*1.58],[4.6,5.25,s*1.50],[4.6,5.22,s*.45]],.05,GRN2);b.loft([[10.35,4.78,s*.72],[10.35,4.74,s*1.26],[9.1,4.70,s*1.3],[9.1,4.78,s*.7]],[[10.2,4.95,s*.82],[10.2,4.95,s*1.16],[9.1,4.98,s*1.2],[9.1,4.98,s*.8]],.03,GRN2);
    // walkway rail
    b.tube([[1.8,6.40,s*1.02],[1.8,6.62,s*1.04],[-.8,6.05,s*.80],[-.8,5.82,s*.78]],.016,GRN2,6)}
  // drive shaft cover down the boom, beacon and aerials
  b.loft([[-6.0,4.85,-.24],[-6.0,4.85,.24],[-15.0,4.80,.17],[-15.0,4.80,-.17]],[[-6.0,5.16,-.14],[-6.0,5.16,.14],[-15.0,5.03,.10],[-15.0,5.03,-.10]],.03,GRN);for(let i=0;i<8;i++){const x=-6.9-i*1.0;b.box(x,4.99-i*.012,0,.05,.28,.44-i*.014,.012,GRN2)}
  on(b,DECK,-3.0,0,b=>b.post(0,-.02,0,.09,.05,DARK,18,.008).at(0,.03,0,0,0,H).lathe([[0,.07],[.08,.06],[.12,0]],16,RED).pop());b.tube([[-7.6,4.95,.3],[-7.6,5.35,.3],[-13.9,5.5,.2],[-14.2,5.2,.12]],.010,DARK,5,16);for(const x of[-8.4,-11.2])wing(b,[{le:[x,5.0,.0],chord:.4,thick:.04},{le:[x-.26,5.66,0],chord:.18,thick:.02}],GRN2,{up:[0,0,1],n:5});
  // mast fairing
  b.push(new THREE.Matrix4().makeTranslation(HUB[0],6.70,0)).at(0,0,0,0,0,H-LEAN).lathe([[-.15,.86],[.06,.80],[.14,.62],[.30,.46],[.34,.40],[.34,0]],40,GRN,[GRN,GRN2,GRN2,DARK,DARK]).pop().pop()}

function tail(b){
  wing(b,FIN.map(([y,x,c,t])=>({le:[x,y,0],chord:c,thick:t})),GRN,{up:[0,0,1],n:14});
  // gearboxes at the bend and at the top, and the shaft housing between
  rod(b,[-14.2,4.95,0],[-16.0,6.75,0],[[0,0],[.03,.14],[.25,.24],[.8,.22],[1,.10],[1.02,0]],22,GRN);
  b.at(TR[0]+.0,TR[1],0,0,-H,0).lathe([[-.34,0],[-.32,.22],[-.10,.36],[.16,.36],[.36,.28],[.44,.20],[.80,.17],[.80,0]],32,GRN2);for(let i=0;i<12;i++){const a=i/12*TAU;b.at(.18,cos(a)*.31,sin(a)*.31).cyl(0,.05,.020,STEEL,6,.005).pop()}b.pop();
  for(const s of[1,-1]){for(const y of[5.5,6.3,7.1]){const[x,c,t]=finAt(y);b.box(x-c*.47,y,s*t*.488,c*.72,.018,.016,.004,GRN2)}for(const y of[5.9,6.7]){const[x,c,t]=finAt(y);b.at(x-c*.42,y,s*t*.485).box(0,0,0,c*.30,.46,.022,.008,GRN);for(const u of[-1,1])for(const v of[-1,1])b.at(u*c*.12,v*.19,s*.012,s*H,0,0).post(0,0,0,.016,.010,GRN2,6,.003).pop();b.pop()}
    if(s<0)for(let y=5.0;y<7.7;y+=.36){const[x,c,t]=finAt(y),X=x-c*.26,z=t*.46;b.tube([[X,y,-z],[X,y,-z-.13],[X-.28,y,-z-.13],[X-.28,y,-z]],.015,GRN2,6)}
    b.box(-18.36,7.95,s*.09,.16,.08,.05,.012,s>0?WHT:RED);
    // tail plane: fixed, on the front of the fin below the tail rotor
    wing(b,[[.12,.0,1.62,.26],[.6,-.03,1.54,.24],[2.0,-.20,1.22,.17],[2.92,-.32,1.0,.12],[3.02,-.42,.78,.05]].map(([z,l,c,t])=>({le:[-13.72+l,4.78,s*z],chord:c,thick:t})),GRN,{n:10});b.box(-14.2,4.78,s*.42,1.7,.34,.16,.05,GRN2);for(const z of[1.1,1.9,2.6]){const c=1.42-(z-1.1)*.24;for(const q of[1,-1])b.box(-14.42-.10*z,4.78+q*(.108-(z-1.1)*.030),s*z,c*.7,.012,.022,.003,GRN2)}for(const q of[0,.4])b.tube([[-14.7-q*.6,4.78,s*2.95],[-15.0-q*.6,4.78,s*3.05]],.007,DARK,4,2)}
  b.at(-17.9,8.42,0).post(0,-.06,0,.07,.08,DARK,16,.008).at(0,.02,0,0,0,H).lathe([[0,.06],[.08,.05],[.11,0]],14,RED).pop().pop();
  // rounded end of the boom, tail bumper
  b.at(-16.9,4.52,0,0,0,0,[1,1,.67]).lathe([[-.34,0],[-.31,.12],[-.20,.23],[0,.30]],24,GRN).pop();
  b.bar([-15.2,4.05,0],[-16.0,3.28,0],.055,GRN2,12).bar([-16.3,4.25,0],[-16.02,3.32,0],.040,STEEL,10);b.at(-16.02,3.25,0).loft([[-.28,-.05,-.11],[.22,-.09,-.11],[.22,-.09,.11],[-.28,-.05,.11]],[[-.24,.04,-.08],[.26,.04,-.08],[.26,.04,.08],[-.24,.04,.08]],.02,GRN2).pop()}

// glass. The side windows bulge outwards so the crew can look straight down
function glazing(b){for(const s of[1,-1])for(const k in PANES){const h=PANES[k];if(k==='blister'){const f=Object.assign((x,a,o=0)=>{const u=(x-h.x0)/(h.x1-h.x0)*2-1,v=(abs(a)-h.a0)/(h.a1-h.a0)*2-1;return S(x,a,o+.17*max(0,(1-u*u)*(1-v*v))**.55)},{at:S.at});f.normal=(x,a)=>{const e=.004,A=f(min(h.x1,x+e),a),B=f(max(h.x0,x-e),a),l=max(-h.a1,min(h.a1,a+e)),m=max(-h.a1,min(h.a1,a-e));return f(x,l).sub(f(x,m)).cross(A.sub(B)).normalize()};plate(b,f,[h.x0,h.x1],[s*h.a0,s*h.a1],.006,GLASS,{nx:16,na:16,bevel:.006,base:-.02})}else plate(b,S,[h.x0,h.x1],[s*h.a0,s*h.a1],.006,GLASS,{nx:8,na:8,bevel:.008,base:-.02})}}

// ---------- inside
const wall=(b,x,d,mat,t=.05)=>{const n=48,P=Array.from({length:n},(_,i)=>S(x,-PI+i/n*TAU,-t)),c=V(x,S.at(x).y,0),k=V(d,0,0);for(let i=0;i<n;i++){const q=[c,P[i],P[(i+1)%n]];b.tri(d>0?q:[q[0],q[2],q[1]],[k,k,k],mat,0)}};
function seat(b,x,s){ // canvas seat folded up against the side of the hold
  const z=s*1.72;b.box(x,2.30,z,.44,.74,.035,.012,OLV);b.at(x,1.98,s*1.655,s*.10,0,0).box(0,.02,0,.42,.40,.05,.014,CAN2).pop();for(const k of[-.20,.20])b.bar([x+k,1.72,s*1.70],[x+k,2.72,s*1.75],.015,STEEL,4);b.box(x,2.16,s*1.625,.05,.30,.012,.003,STRAP)}
function pilot(b,x,z,F){ // crew seat with harness
  b.at(x,F,z);for(const s of[-.19,.19])b.box(.02,.05,s,.62,.05,.04,.008,STEEL);b.box(0,.20,0,.36,.24,.34,.02,DARK).box(.04,.40,0,.50,.13,.48,.035,CAN2);b.at(-.25,.80,0,0,0,.14).box(0,0,0,.11,.80,.48,.035,CAN2).box(-.065,.02,0,.03,.86,.52,.012,DARK).box(0,.52,0,.09,.22,.28,.03,CAN2).pop();
  for(const s of[-1,1]){b.box(-.02,.62,s*.28,.40,.05,.06,.015,BLK);b.tube([[-.27,1.16,s*.09],[-.16,.95,s*.10],[-.14,.62,s*.09],[.03,.48,s*.04]],.016,STRAP,5,10)}b.pop()}
function dial(b,y,z,r){b.at(0,y,z,0,PI,0).lathe([[0,r],[.016,r],[.020,r*.88],[.012,r*.84]],14,BLK).lathe([[.012,r*.85],[.013,0]],14,GLASS).at(.014,0,0,z*7+y*5,0,0).box(0,r*.3,0,.003,r*.8,r*.10,.001,WHT).pop().pop()}
const CF=2.72; // cockpit floor
function inside(b){
  const IN=(x,a)=>!open(x,a);
  shell(b,S,grid(XE-.02,HF,26,CX),grid(-PI,PI,32,CA),IN,.07,null,PANEL,GRN2,false);shell(b,S,grid(10.9,14.9,18,CX),grid(-PI,PI,34,CA),IN,.06,null,HARD,GRN2,false);
  wall(b,XE,1,PANEL,.05);wall(b,HF,-1,PANEL,.05);wall(b,10.95,1,HARD);
  // hold floor with rollers, tie-down rings and guide rails
  b.box((XH+HF)/2,FLOOR-.05,0,HF-XH,.10,3.30,.012,DARK);for(const z of[-.62,.62]){b.box(4.15,FLOOR+.012,z,11.7,.026,.20,.006,STEEL);for(let x=-1.5;x<10;x+=.6)b.at(x,FLOOR+.022,z,0,-H,0).cyl(-.08,.08,.022,GUNM,6,.004).pop()}for(let x=-1.4;x<10;x+=.95)for(const z of[-1.35,-.25,.25,1.35]){b.at(x,FLOOR+.002,z).post(0,0,0,.055,.008,STEEL,8,.003).geo(new THREE.TorusGeometry(.036,.008,3,8).rotateX(H).translate(0,.014,0),GUNM).pop()}
  // frames and stringers
  for(let x=-1.6;x<HF;x+=.80)for(const s of[1,-1])b.tube(Array.from({length:13},(_,i)=>S(x,s*(.02+i*.178),-.085).toArray()),.030,GRN2,4,12);for(const a of[.35,.75,1.12,1.45])for(const s of[1,-1])b.bar(S(XH,s*a,-.08).toArray(),S(HF,s*a,-.08).toArray(),.018,GRN2,5);
  for(const x of[-3,-4.3,-5.7])for(const s of[1,-1])b.tube(Array.from({length:8},(_,i)=>S(x,s*(.02+i*.225),-.085).toArray()),.030,GRN2,5,12);
  // round windows from the inside
  for(const x of[8.2,6.6,5.0,3.4,-.05])for(const s of[1,-1]){const a=s*ang(S,x,3.42),p=S(x,a,-.075),n=S.normal(x,a).negate();b.push(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1,0,0),n)).setPosition(p)).lathe([[0,.25],[.03,.24],[.03,.20],[.012,.19]],20,GRN2).lathe([[.012,.195],[.013,0]],20,WHT).pop()}
  // two winches on rails under the roof, lights
  for(const z of[-.95,.95]){b.box(2.2,4.60,z,15.2,.05,.13,.010,STEEL).box(2.2,4.68,z,15.2,.12,.03,.006,GRN2);const x=z>0?1.4:-3.6;b.box(x,4.46,z,.72,.22,.34,.03,OLV);b.at(x,4.36,z,0,-H,0).cyl(-.15,.15,.13,DARK,20,.01).pop();b.bar([x,4.30,z],[x,4.20,z],.011,STEEL,6);b.at(x,4.14,z).box(0,0,0,.08,.16,.10,.02,DARK).geo(new THREE.TorusGeometry(.055,.016,7,16,4.6).rotateZ(-.7).translate(0,-.13,0),STEEL).pop()}
  for(let x=-.8;x<10;x+=1.6)b.box(x,4.86,0,.50,.06,.16,.02,WHT);for(const s of[1,-1]){b.tube([[-1.7,4.42,s*1.42],[4,4.42,s*1.42],[10,4.42,s*1.42]],.028,BLK,6,8);b.tube([[-6.8,4.55,s*.5],[-3,4.50,s*1.1],[-1.7,4.42,s*1.3]],.020,DARK,6,8)}
  for(let i=0;i<19;i++)for(const s of[1,-1]){const x=-1.25+i*.56;if(s<0&&x<-.4||x>8.95)continue;seat(b,x,s)}
  // front wall: door to the crew, fire bottles, net
  b.box(HF-.05,2.40,-.75,.05,1.85,.80,.02,GRN2).box(HF-.09,2.35,-1.06,.05,.05,.12,.01,STEEL);for(const z of[.55,.82])b.at(HF-.18,1.55,z).post(0,0,0,.10,.55,RED,16,.03).post(0,.55,0,.03,.09,DARK,10,.008).pop();b.box(HF-.06,2.9,.65,.08,.70,1.0,.02,OLV);for(let i=0;i<4;i++)b.box(HF-.11,2.68+i*.15,.65,.03,.05,.86,.006,DARK);for(let i=0;i<9;i++)b.bar([HF-.05,1.5,-.2+i*.0],[HF-.05,4.5,-.2],.012,STRAP,4);
  // ---- cockpit
  b.box(12.45,CF-.03,0,3.1,.06,3.2,.01,DARK);b.box(12.0,CF+.01,0,1.9,.02,.7,.004,RUB);
  // glareshield and instrument panel across the front
  b.loft([[13.30,3.72,-1.16],[13.30,3.72,1.16],[13.98,3.50,.92],[13.98,3.50,-.92]],[[13.28,3.78,-1.12],[13.28,3.78,1.12],[13.99,3.54,.88],[13.99,3.54,-.88]],.018,BLK);
  b.loft([[13.36,3.73,-1.14],[13.36,3.73,1.14],[13.68,2.74,1.08],[13.68,2.74,-1.08]],[[13.48,3.73,-1.10],[13.48,3.73,1.10],[13.80,2.74,1.04],[13.80,2.74,-1.04]],.012,HARD);
  b.at(13.352,3.72,0,0,0,.313);for(const z of[-.72,.72]){for(const[y,q,r]of[[-.15,-.27,.075],[-.15,0,.095],[-.15,.27,.075],[-.37,-.27,.075],[-.37,0,.085],[-.37,.27,.075],[-.56,-.18,.055],[-.56,.02,.055],[-.56,.2,.055]])dial(b,y,z+q,r)}for(let j=0;j<4;j++)for(let i=0;i<4;i++)dial(b,-.09-j*.135,-.195+i*.13,.050);for(let i=0;i<12;i++)b.box(-.008,-.035,-.42+i*.076,.016,.026,.052,.003,i%5===2?RED:i%3?WHT:DARK);b.pop();
  // small fans with rubber blades, compass, centre post
  for(const z of[-1.0,-.16,1.0]){b.bar([13.50,3.64,z],[13.50,3.86,z],.011,STEEL,6);b.at(13.48,3.93,z,0,PI-z*.25,0).cyl(-.06,.02,.042,BLK,14,.008);for(let i=0;i<3;i++)b.at(.035,0,0,i*TAU/3,0,0).box(0,.055,0,.008,.08,.055,.003,RUB).pop();b.geo(new THREE.TorusGeometry(.105,.0035,5,22).rotateY(H).translate(.035,0,0),STEEL).pop()}
  b.box(13.66,4.12,0,.07,.09,.09,.015,BLK).box(13.622,4.12,0,.006,.06,.06,.002,GLASS);
  // centre console, engine levers, overhead panel
  b.loft([[13.62,CF,-.22],[13.62,CF,.22],[12.62,CF,.22],[12.62,CF,-.22]],[[13.56,3.12,-.22],[13.56,3.12,.22],[12.62,3.0,.22],[12.62,3.0,-.22]],.014,HARD);for(let i=0;i<7;i++)for(const z of[-.14,0,.14]){const x=12.72+i*.125,y=3.02+(x-12.62)*.127;b.box(x,y,z,.10,.02,.11,.004,BLK).box(x,y+.018,z+.02,.022,.02,.022,.003,i%2?STEEL:WHT)}for(const z of[-.06,.06]){b.bar([13.0,3.06,z],[12.95,3.26,z],.010,STEEL,6);b.at(12.95,3.28,z).box(0,0,0,.05,.05,.05,.014,z>0?RED:BLK).pop()}
  b.box(12.85,4.70,0,.82,.10,.90,.02,HARD);for(let i=0;i<6;i++)for(let j=0;j<6;j++)b.box(12.52+i*.13,4.64,-.36+j*.144,.035,.03,.022,.004,(i+j)%4?STEEL:j%3?BLK:RED);
  for(const z of[-.72,.72]){b.tube([[13.10,CF,z],[13.18,3.05,z],[13.05,3.24,z]],.020,BLK,7,10);b.at(13.05,3.30,z,0,0,.12).box(0,0,0,.05,.15,.05,.016,BLK).box(-.03,.05,0,.02,.02,.02,.004,RED).pop();b.tube([[12.35,2.90,z-.36],[12.75,3.04,z-.36],[12.92,3.10,z-.36]],.018,BLK,6,8);b.at(12.95,3.12,z-.36,0,0,.35).cyl(-.06,.09,.028,BLK,12,.008).pop();for(const k of[-.13,.13])b.at(13.50,2.86,z+k,0,0,-.4).box(0,0,0,.03,.18,.10,.008,STEEL).pop();pilot(b,12.26,z,CF)}
  // seats of the engineer and the navigator behind, side consoles, radios on the rear wall
  pilot(b,11.40,.72,CF);pilot(b,11.40,-.72,CF);for(const s of[1,-1]){b.loft([[13.2,CF,s*1.22],[13.2,CF,s*1.55],[11.3,CF,s*1.62],[11.3,CF,s*1.22]],[[13.2,3.16,s*1.22],[13.2,3.16,s*1.55],[11.3,3.16,s*1.7],[11.3,3.16,s*1.22]],.012,HARD);for(let i=0;i<11;i++){b.box(11.45+i*.155,3.172,s*1.38,.12,.02,.20,.004,BLK);b.box(11.45+i*.155,3.19,s*(1.33+i%3*.04),.03,.02,.03,.004,i%4?WHT:RED)}}
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)b.box(11.04,3.0+j*.34,.5+i*.34-.0,.14,.30,.31,.014,(i+j)%2?HARD:DARK).box(11.12,3.05+j*.34,.5+i*.34,.012,.10,.20,.003,GLASS)}

// ---------- wheels and legs
const MW=[1.72,.56,3.585],NW=[10.67,.45,.22],DW=.29;
function tyre(b,p,r,w,B){across(b,p[0],p[1],p[2],()=>{const h=w/2;b.lathe([[-h*.55,r*.52],[-h*.95,r*.64],[-h,r*.80],[-h*.84,r*.94],[-h*.5,r*.995],[-h*.44,r*.97],[-h*.34,r],[-h*.06,r],[0,r*.97],[h*.06,r],[h*.34,r],[h*.44,r*.97],[h*.5,r*.995],[h*.84,r*.94],[h,r*.80],[h*.95,r*.64],[h*.55,r*.52]],28,RUB);
  b.lathe([[-h*.60,0],[-h*.60,r*.40],[-h*.74,r*.55],[h*.74,r*.55],[h*.60,r*.42],[h*.34,r*.36],[h*.34,r*.18],[h*.72,r*.16],[h*.76,0]],22,GRN2);for(let i=0;i<B;i++){const a=i/B*TAU;b.at(h*.34,cos(a)*r*.27,sin(a)*r*.27).lathe([[0,r*.055],[.004,0]],10,HOLE).pop();b.at(h*.66,cos(a)*r*.48,sin(a)*r*.48).cyl(0,.016,r*.028,STEEL,6,.003).pop()}})}
function gear(b){both(b,s=>{const[x,y,z]=MW,top=[x+.05,3.02,1.90];
    // axle between the two wheels, knuckle, shock strut up to the hull, two braces to the floor frames
    across(b,x,y,z,()=>b.cyl(-.30,.30,.085,STEEL,18,.01));b.box(x,y+.14,z,.26,.42,.20,.04,GRN2);
    rod(b,[x,y+.20,z-.02],top,[[0,.075],[.48,.075]],20,STEEL);rod(b,[x,y+.20,z-.02],top,[[.40,0],[.40,.13],[.44,.145],[.96,.145],[1,.11],[1,0]],24,GRN);b.box(top[0],3.02,1.92,.52,.44,.22,.05,GRN2);b.at(top[0],3.02,1.98).cyl(-.24,.24,.10,STEEL,18,.012).pop();
    for(const[X,r]of[[x+1.45,.095],[x-1.35,.085]]){rod(b,[x+(X>x?.10:-.10),y+.06,z-.12],[X,1.60,1.74],[[0,0],[0,r*.7],[.06,r],[.94,r],[1,r*.7],[1,0]],18,GRN);b.box(X,1.62,1.74,.40,.30,.18,.035,GRN2);b.at(X,1.60,1.80).cyl(-.15,.15,.075,STEEL,14,.01).pop()}
    rod(b,[x+1.30,1.46,1.94],[x-1.20,1.46,1.94],[[0,.045],[1,.045]],12,GRN2);b.tube([[x+.12,y+.30,z-.1],[x+.24,1.35,3.0],[x+.24,2.2,2.45],[x+.20,2.85,2.02]],.016,BLK,6,16);b.tube([[x-.16,y+.25,z-.16],[x-.30,1.0,3.05],[x-.95,1.42,2.2]],.014,BLK,6,12);b.at(x+.13,y+.36,z-.03).geo(new THREE.TorusGeometry(.05,.013,6,14),STEEL).pop()});
  // nose leg
  const[x,y]=NW;across(b,x,y,0,()=>b.cyl(-.17,.17,.06,STEEL,16,.008));rod(b,[x,y,0],[x+.10,1.25,0],[[0,.08],[.5,.075],[.5,.115],[1,.125]],22,GRN2,[STEEL,GRN2,GRN2]);b.bar([x-.03,y+.18,0],[x-.95,1.20,0],.055,GRN,14);b.box(x+.08,1.13,0,.62,.14,.52,.03,GRN2).box(x-.95,1.16,0,.26,.14,.26,.03,GRN2);b.tube([[x+.10,y+.10,.09],[x+.20,.85,.11],[x+.14,1.12,.12]],.012,BLK,6,10);b.at(x+.18,y+.36,0).box(0,0,0,.10,.10,.26,.02,STEEL).pop();b.at(x+.16,y+.08,0).geo(new THREE.TorusGeometry(.045,.012,6,14),STEEL).pop()}

// ---------- rear doors, drawn shut
const DECKUP=Math.atan2(2.72-FLOOR,XH-XR),RL=Math.hypot(2.72-FLOOR,XH-XR),HINGE=[XH,FLOOR-.04,0],TOE=[XR,2.72+.045,0],C0=S(XE,A0),C1=S(XH,A0);
function ramp(b){const as=grid(A1-PI*0,PI,8),xs=grid(XR+.01,XH-.01,12);for(const s of[1,-1])shell(b,S,xs,s>0?as:as.map(a=>-a).reverse(),()=>true,.05,GRN,PANEL,GRN2);
  // deck, treads, side rails, seams outside
  b.push(new THREE.Matrix4().makeTranslation(XH,FLOOR,0)).at(0,0,0,0,0,-DECKUP);b.loft([[-.02,-.09,-1.58],[-.02,-.09,1.58],[-RL,-.09,1.16],[-RL,-.09,-1.16]],[[-.02,0,-1.58],[-.02,0,1.58],[-RL,0,1.16],[-RL,0,-1.16]],.012,DARK);
  for(let i=1;i<17;i++){const x=-i*.185,w=lerp(1.5,1.12,i/17);for(const s of[1,-1])b.box(x,.012,s*(w*.5+.12),.04,.03,w-.30,.006,STEEL)}for(const s of[1,-1])b.loft([[-.05,0,s*1.50],[-.05,0,s*1.56],[-RL,0,s*1.15],[-RL,0,s*1.09]],[[-.05,.07,s*1.50],[-.05,.07,s*1.56],[-RL,.07,s*1.15],[-RL,.07,s*1.09]],.01,GRN2);
  b.box(-RL+.06,-.07,0,.06,.12,2.2,.015,GRN2);b.at(-.01,-.04,0,0,-H,0).cyl(-1.5,1.5,.05,STEEL,14,.006).pop();b.pop().pop();
  for(const x of[-2.7,-3.6,-4.4])for(const s of[1,-1])seamX(b,S,x,s*(A1+.05),s*3.13,8);for(const s of[1,-1])for(const x of[-2.6,-4.2])hatch(b,S,x-.3,x+.3,2.6,2.9,s)}
const toe=b=>{ // two flaps folded flat on the ramp; they flip out to reach the ground
  b.push(new THREE.Matrix4().makeTranslation(TOE[0],TOE[1],0)).at(0,0,0,0,0,-DECKUP);for(const s of[1,-1]){b.loft([[0,0,s*.24],[0,0,s*1.08],[1.12,.0,s*1.08],[1.12,.0,s*.24]],[[0,.05,s*.24],[0,.05,s*1.08],[1.12,.018,s*1.08],[1.12,.018,s*.24]],.008,GRN2);for(let i=1;i<6;i++)b.box(i*.19,-.006,s*.66,.035,.02,.74,.005,STEEL);b.at(0,.02,s*.66,0,-H,0).cyl(-.42,.42,.035,STEEL,12,.005).pop()}b.pop().pop()};
function clam(b){ // right door. The left one is its mirror image
  const xs=grid(XE+.01,XH-.01,22,[XR]),as=grid(A0+.008,PI,18,[A1]);shell(b,S,xs,as,(x,a)=>x<XR||a<A1,.07,GRN,PANEL,GRN2);
  for(const x of[-2.7,-3.7,-4.7])seamX(b,S,x,A0+.03,A1-.02,5);for(const x of[-5.5,-6.3])seamX(b,S,x,A0+.03,3.12,14);seamA(b,S,2.0,-6.9,-2.1,14);rivets(b,S,Array.from({length:30},(_,i)=>[-7.0+i*.17,A0+.05]));rivets(b,S,Array.from({length:18},(_,i)=>[-6.95+i*.11,2.95]));
  hatch(b,S,-6.1,-5.6,1.95,2.35,1);for(const x of[-3.4,-5.9])on(b,S,x,x<-5?2.75:2.06,b=>b.box(0,.02,0,.18,.03,.06,.008,DARK));handle(b,S,-5.2,2.55,.3);
  // ribs inside
  for(const x of[-2.6,-3.5,-4.4])b.tube(Array.from({length:5},(_,i)=>S(x,lerp(A0+.06,A1-.05,i/4),-.09).toArray()),.030,GRN2,5,8);for(const x of[-5.2,-5.9,-6.6])b.tube(Array.from({length:8},(_,i)=>S(x,lerp(A0+.06,3.05,i/7),-.09).toArray()),.030,GRN2,5,12);b.tube([-6.8,-5.8,-4.8,-3.6,-2.3].map(x=>S(x,1.95,-.09).toArray()),.022,GRN2,5,12)}

// ---------- rotors, drawn at their true height and hung from the shaft. The main rotor turns clockwise seen from above, so the front edge of a blade faces -x when it points right
const RR=16,BR=2.35;
function blade(b){const y=HUB[1],d=r=>-1.55*(max(0,r-BR)/(RR-BR))**1.9;b.push(new THREE.Matrix4().makeScale(-1,1,1));
  const sec=(r,l,c,t,w)=>({le:[l,y+d(r),r],chord:c,thick:t,twist:w}),L=[sec(BR,.16,.36,.17,.10),sec(BR+.5,.22,.46,.15,.10),sec(BR+1.1,.28,.80,.125,.10)];for(let r=4.4;r<15.2;r+=1.35)L.push(sec(r,.28,.80,lerp(.115,.075,(r-4)/11),.10-.0105*(r-3)));L.push(sec(15.5,.26,.78,.066,-.03),sec(15.85,.12,.62,.045,-.03),sec(RR-.01,-.06,.42,.02,-.03));
  wing(b,L,(u,t)=>t<.05&&u>.1?STEEL:u>.90&&u<.935?CANV:DARK,{n:8});for(const r of[6.5,9.5,12.5])b.box(-.555,y+d(r)-.012*(r>9?0:1),r,.10,.014,.55,.004,DARK);
  // root: fork, bolts, long bearing housing, damper and control horn
  b.box(.0,y,BR,.36,.21,.42,.05,STEEL);for(const x of[-.09,.09])for(const r of[BR-.10,BR+.12])b.post(x,y-.15,r,.042,.30,GUNM,10,.008);
  b.at(0,y,.62,0,-H,0).lathe([[0,.17],[.06,.23],[.24,.24],[.30,.19],[.55,.17],[.60,.205],[1.20,.205],[1.26,.16],[1.55,.14],[1.62,.10]],26,STEEL,[,GUNM,GUNM,,,GUNM,,GUNM]).pop();
  b.box(.27,y-.02,1.52,.30,.10,.16,.03,STEEL);b.bar([.40,y-.03,1.52],[.33,y-.58,.72],.030,STEEL,10);for(const p of[[.40,y-.03,1.52],[.33,y-.58,.72]])b.geo(new THREE.SphereGeometry(.052,12,9).translate(...p),GUNM);
  b.bar([-.28,y+.03,.62],[-.26,y+.02,1.50],.050,GUNM,12).bar([-.28,y+.03,.55],[-.28,y+.03,1.05],.078,STEEL,14);b.box(-.17,y+.01,1.50,.24,.10,.10,.02,STEEL);b.pop()}
function hub(b){const y=HUB[1];
  b.post(0,y-.80,0,.24,.60,STEEL,28,.01);b.post(0,y-.69,0,.60,.09,GUNM,40,.02).post(0,y-.61,0,.70,.09,STEEL,40,.02);for(let i=0;i<8;i++)b.at(0,y-.575,0,0,i*PI/4,0).box(.33,0,.70,.13,.09,.16,.02,GUNM).pop();for(const a of[.4,.4+PI]){b.at(0,0,0,0,a,0).bar([.62,y-.50,0],[.40,y-.12,0],.03,STEEL,8).pop()}
  b.at(0,y,0,0,0,H).lathe([[-.24,0],[-.24,.46],[-.18,.62],[-.05,.66],[.10,.66],[.18,.58],[.24,.42],[.26,.40],[.44,.36],[.50,.30],[.50,0]],48,STEEL,[GUNM,GUNM,STEEL,STEEL,STEEL,GUNM,GUNM,STEEL,GUNM,GUNM]).lathe([[.49,.24],[.62,.23],[.69,.16],[.725,0]],32,GUNM).pop();
  for(let i=0;i<8;i++){b.at(0,y,0,0,i*PI/4,0).loft([[-.15,-.16,.40],[.15,-.16,.40],[.13,-.12,.80],[-.13,-.12,.80]],[[-.15,.16,.40],[.15,.16,.40],[.13,.12,.80],[-.13,.12,.80]],.03,STEEL).post(0,-.17,.66,.055,.34,GUNM,12,.01);b.at(0,0,0,0,PI/8,0).box(0,.0,.60,.12,.20,.16,.03,GUNM).pop().pop()}for(let i=0;i<16;i++){const a=i/16*TAU;b.post(cos(a)*.35,y+.43,sin(a)*.35,.022,.035,GUNM,6,.005)}}
function tailBlade(b){const y=TR[1];wing(b,[[.42,.10,.20,.12],[.75,.15,.30,.09],[1.05,.22,.44,.075],[2.0,.22,.44,.060],[3.0,.22,.44,.045],[3.60,.22,.44,.034],[3.74,.17,.36,.022],[3.803,.08,.2,.010]].map(([r,l,c,t])=>({le:[l,y+r,0],chord:c,thick:t})),(u,t)=>t<.05?STEEL:u>.84&&u<.90?CANV:DARK,{up:[0,0,1],n:8});b.at(0,y,0,0,0,H).lathe([[.18,.09],[.22,.115],[.52,.11],[.60,.08],[.72,.06]],16,STEEL).pop();b.box(.16,y+.46,.05,.14,.07,.05,.012,STEEL);b.bar([.21,y+.46,.06],[.15,y+.20,.22],.016,GUNM,7)}
function tailHub(b){const y=TR[1];b.at(0,y,0,0,-H,0).lathe([[-.14,0],[-.14,.16],[-.10,.24],[.08,.24],[.12,.16],[.22,.14],[.24,.20],[.28,.20],[.30,.10],[.36,.06],[.37,0]],30,STEEL,[,GUNM,GUNM,GUNM,,,GUNM]).pop();for(let i=0;i<5;i++)b.at(0,y,0,0,0,i*TAU/5).box(0,.20,0,.18,.16,.15,.025,GUNM).pop()}

// markings that follow the skin
function drape(d,s,xc,yc,w,h,sd){const N=12,M=5,g=new THREE.PlaneGeometry(w,h,N,M),p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){const X=xc+sd*p.getX(i),a=sd*ang(s,X,yc+p.getY(i)),c=s(X,a,.010),k=s.normal(X,a);p.setXYZ(i,c.x,c.y,c.z);q.setXYZ(i,k.x,k.y,k.z)}d.geometry=g;d.name='marking';return d}
const text=(t,c)=>(g,w,h)=>{g.fillStyle=c;g.font=`700 ${h*.92}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54)};
const star=(g,w,h)=>{const p=(R,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-H,r=i%2?R*.382:R;g[i?'lineTo':'moveTo'](w/2+cos(a)*r,h*.53+sin(a)*r)}g.fill()};p(w*.48,'#8f918a');p(w*.39,'#5c1f1a')};

export function build(){
  const mat=skinMat(meta,Object.values(PAINT.russia)),root=new THREE.Group(),geo=f=>{const b=new Builder();f(b);return b.geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},group=(n,...p)=>{const g=new THREE.Group();g.name=n;g.position.set(...p);return g};
  const body=mesh(geo(outer),'body'),glass=mesh(geo(glazing),'glazing');root.add(body,glass,mesh(geo(inside),'interior'),mesh(geo(gear),'landing_gear'));
  // hang a shape drawn in place from a pivot
  const hang=(g,n,p,parent=root,from=[0,0,0])=>{const G=group(n,...p.map((v,i)=>v-from[i])),m=mesh(g,n+'_mesh');m.position.set(...p.map(v=>-v));G.add(m);parent.add(G);return G};
  const wheels=(g,p,n,zs)=>zs.forEach(([z,s],i)=>{const G=group(`${n}_${i+1}`,p[0],p[1],z),m=mesh(g,G.name+'_mesh');if(s<0)m.rotation.y=PI;m.position.set(-s*p[0],-p[1],-s*p[2]);G.add(m);root.add(G)});
  wheels(geo(b=>tyre(b,MW,.56,.44,10)),MW,'main_wheel',[[MW[2]+DW,1],[MW[2]-DW,-1],[-MW[2]+DW,1],[-MW[2]-DW,-1]]);wheels(geo(b=>tyre(b,NW,.45,.28,8)),NW,'nose_wheel',[[.22,1],[-.22,-1]]);
  // rear doors: ramp with its flaps, and the two shells above it. All stay shut in flight
  const rp=hang(geo(ramp),'ramp',HINGE),tp=hang(geo(toe),'ramp_flaps',TOE,rp,HINGE),cg=geo(clam),up=DECKUP*180/PI,down=Math.asin((FLOOR+.02)/(RL+1.12))*180/PI,ax=C1.clone().sub(C0).normalize();
  const moving=[{node:rp,name:'ramp',axis:[0,0,1],limits:[0,60],moves:{doors:[[0,0],[1,up+down]]}},{node:tp,name:'ramp_flaps',axis:[0,0,1],limits:[0,185],moves:{doors:[[0,0],[1,180]]}}];
  for(const s of[1,-1]){const n=s>0?'rear_door_right':'rear_door_left',G=group(n,C1.x,C1.y,s*C1.z),m=mesh(cg,n+'_mesh');m.position.set(-C1.x,-C1.y,-s*C1.z);m.scale.z=s;G.add(m);root.add(G);moving.push({node:G,name:n,axis:[ax.x,ax.y,s*ax.z],limits:s>0?[-95,0]:[0,95],moves:{doors:[[0,0],[1,-s*82]]}})}
  // main rotor on a shaft that leans forward
  const mast=group('mast',HUB[0],HUB[1],0),main=group('main_rotor',0,0,0),bg=geo(blade);mast.rotation.z=-LEAN;main.rotation.y=.20;mast.add(main);root.add(mast);{const m=mesh(geo(hub),'main_hub');m.position.y=-HUB[1];main.add(m)}for(let i=0;i<8;i++){const h=group('blade_'+(i+1),0,0,0),m=mesh(bg,`blade_${i+1}_mesh`);m.position.y=-HUB[1];h.rotation.y=i*PI/4;h.add(m);main.add(h)}
  const tr=group('tail_rotor',...TR),tb=geo(tailBlade);tr.rotation.z=-1.45;root.add(tr);{const m=mesh(geo(tailHub),'tail_hub');m.position.y=-TR[1];tr.add(m)}for(let i=0;i<5;i++){const h=group('tail_blade_'+(i+1),0,0,0),m=mesh(tb,`tail_blade_${i+1}_mesh`);m.position.y=-TR[1];h.rotation.z=i*TAU/5;h.add(m);tr.add(h)}
  // markings
  const sg=new THREE.PlaneGeometry(.80,.80);for(const s of[1,-1]){root.add(drape(decal(text('26','#b9a24a'),.72,.62,256,3+s),S,11.6,3.42-.62,.72,.62,s));const d=decal(star,.80,.80,256,8+s),[x,c,t]=finAt(5.6);d.geometry=sg;d.name='marking';d.position.set(x-c*.40,5.6,s*(t*.5+.012));if(s<0)d.rotation.y=PI;root.add(d)}
  const node=(n,...p)=>{const o=new THREE.Object3D();o.name=n;o.position.set(...p);root.add(o);return o},eye=node('eye',12.36,4.06,-.72),muzzle=node('muzzle',15.4,3.9,-.72),sling=node('sling',HUB[0],.74,0),space=node('hold',(XH+HF)/2,FLOOR,0);
  return{root,skin:true,body,glazing:glass,moving,sling,hold:{node:space,size:[12.0,3.1,2.5]},rotors:[{node:tr,name:'tail_rotor',axis:'z',diameter:7.61,speed:-57.6,rest:-1.45},{node:main,name:'main_rotor',axis:'y',diameter:32,speed:-13.8,rest:.20}],eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
