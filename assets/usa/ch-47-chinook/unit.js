// CH-47F Chinook heavy transport helicopter. x forward, y up, z right, metres.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,CLOTH,bolts as rawBolts,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage,plate,wing} from '../../../core/airframe.js';
import {panel,seam,sheet,steps} from '../../../core/jet.js';

export const meta={
  id:'ch-47-chinook',name:'CH-47 Chinook',faction:'usa',kind:'aircraft',
  what:'Heavy transport helicopter',place:80,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres: fuselage length and width over the fuel tanks, height, length with rotors turning
  size:{hull:15.60,width:3.78,height:5.685,overall:30.14},
  contact:[6.6,1.5],shelter:[0,0],dust:.08,gunLimits:[-35,25],
  // hold: clear space inside between the seats, length, width and height. view.doors: the pictures on the movements sheet
  hold:[7.6,1.3,1.85],
  view:{close:13.5,look:2.5,soft:1.9,doors:[['Ramp open',{doors:1},[.84,4.14,-.12,0,0,0]],['Ramp open, from the side',{doors:1},[.78,3.75,.0,0,0,0]],['Ramp half way',{doors:.5},[.80,4.45,-.06,0,0,0]],['From above',{},[.62,.95,.72,0,0,0]]]},
  sources:['https://www.boeing.com/defense/ch-47-chinook/index.page','https://en.wikipedia.org/wiki/Boeing_CH-47_Chinook','https://man.fas.org/dod-101/sys/ac/h-47.htm'],
  known:['Painted black so it stands out on the desert map; the real aircraft is dark olive','Sources give the fuselage as 15.47 m or 15.60 m long and the height as 5.69 m or 5.77 m. The newer Boeing figures are used','Windows are dark from outside and clear from the pilot\'s seat. The round cabin windows are not see-through','Rotor blades hang as if parked; they do not flex or change pitch yet','The two window guns do not turn separately yet','Landing gear legs do not bend, and the hooks do not swing','Shapes between the published sizes are judged by eye','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:TAN,dark:TAN2,panel:PANEL}=PAINT.usaAir,{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT,{black:BLK}=CLOTH;
const {PI,sin,cos,abs,sign}=Math,mirror=(b,s)=>b.push(new THREE.Matrix4().makeScale(1,1,s)),bolts=(b,l,m=TAN2)=>rawBolts(b,l,m);
const V=(...a)=>new THREE.Vector3(...a);
const LOUVRE=(b,s,x0,x1,a0,a1,n,sg)=>{plate(b,s,[x0,x1],[sg*a0,sg*a1],.010,HOLE,{nx:4,na:3});for(let i=0;i<n;i++){const x=x0+.02+(x1-x0-.04)*i/n;plate(b,s,[x,x+(x1-x0)/n*.5],[sg*(a0+.01),sg*(a1-.01)],.026,TAN2,{nx:1,na:3,bevel:.005})}};

// ---------- the skin. Each station: position, height of the widest line, roof, belly, half width, squareness above and below
const st=(x,y,roof,belly,w,n=4.4,nb=5)=>({x,y,up:roof-y,down:y-belly,w,n,nb});
const HINGE=[-3.90,.66],LIP=-7.25,slope=x=>.60+(HINGE[0]-x)*.4478;
const S=skin([st(-7.79,2.64,2.90,2.40,.90,3.4,3.4),st(-7.66,2.61,2.97,2.28,1.07,4,5),st(LIP,2.55,2.99,slope(LIP),1.17,4.4,7),st(-7.19,2.538,2.995,slope(-7.19),1.175,4.4,7),st(-6.4,2.385,3.02,slope(-6.4),1.215,4.4,7),st(-5.5,2.21,3.03,slope(-5.5),1.235,4.4,7),st(-4.6,2.036,3.03,slope(-4.6),1.25,4.4,7),st(-3.96,1.911,3.03,slope(-3.96),1.25,4.4,7),st(-3.9,1.90,3.03,.60,1.25,4.4,7),st(-3.2,1.88,3.03,.60,1.25,4.4,6),
  st(0,1.88,3.03,.60,1.25,4.4,5.4),st(4.6,1.86,3.03,.60,1.25,4.4,5),st(5.7,1.82,3.02,.62,1.23,4.2,4.6),st(6.3,1.76,3.0,.66,1.18,4,4.2),st(6.72,1.70,2.90,.71,1.11,3.8,3.8),st(7.05,1.62,2.62,.77,1.02,3.5,3.4),st(7.35,1.54,2.22,.87,.88,3.1,3),st(7.58,1.48,1.90,1.00,.68,2.8,2.8),st(7.72,1.44,1.67,1.15,.44,2.5,2.5),st(7.80,1.42,1.49,1.34,.13,2.2,2.2)]);
const FP=skin([st(3.2,2.9,3.08,2.7,.26,3,3),st(3.8,2.9,3.24,2.7,.36,3,3),st(4.5,2.9,3.48,2.7,.45,3.2,3),st(5.2,2.9,3.76,2.7,.51,3.3,3),st(5.7,2.85,3.91,2.65,.54,3.3,3),st(6.1,2.82,3.95,2.62,.54,3.2,3),st(6.38,2.80,3.88,2.6,.52,3,3),st(6.58,2.80,3.64,2.62,.47,2.8,3),st(6.71,2.80,3.32,2.66,.38,2.6,3),st(6.78,2.80,3.0,2.72,.24,2.4,3)]);
// fuel tank sponson, drawn round z = 0 and pushed out to the side
const SPZ=1.20,SPW=.69,SP=skin([st(-5.75,1.38,1.56,1.20,.20,2.6),st(-5.5,1.34,1.62,1.06,.48,3),st(-4.9,1.28,1.65,.90,.63,3.6),st(-3.9,1.22,1.66,.80,SPW,4),st(2.2,1.22,1.66,.80,SPW,4),st(2.8,1.22,1.64,.82,.66,3.8),st(3.15,1.22,1.57,.90,.55,3.2),st(3.35,1.22,1.42,1.04,.34,2.6),st(3.42,1.22,1.27,1.17,.12,2.2)]);
// the side against the fuselage is flat, so nothing of the tank reaches into the hold
const TANK=g=>{const f=(x,a,out=0)=>{const p=SP(x,a,out);p.z=g*Math.max(g*p.z,.02);return p};f.normal=(x,a)=>g*SP(x,a).z>.02?SP.normal(x,a):V(0,0,-g);return Object.assign(f,{x0:SP.x0,x1:SP.x1,at:SP.at})};
const ENG=skin([{x:-2.35,y:0,up:.29,down:.29,w:.29,n:2},{x:-1.9,y:0,up:.36,down:.36,w:.36,n:2.2},{x:-1.1,y:0,up:.41,down:.41,w:.40,n:2.4},{x:-.45,y:0,up:.41,down:.41,w:.40,n:2.4},{x:-.12,y:0,up:.385,down:.385,w:.385,n:2.1},{x:0,y:0,up:.37,down:.37,w:.37,n:2}]);
const EX=-3.72,EY=3.36,EZ=1.40;
// angle on a skin at which the right side reaches a height
const ang=(s,x,y)=>{const o=s.at(x),t=(y-o.y)/(y>=o.y?o.up:o.down),c=Math.min(1,abs(t))**((y>=o.y?o.n:o.nb)/2);return y>=o.y?Math.acos(c):PI-Math.acos(c)};
const box=(x0,x1,y0,y1)=>({x0,x1,a0:ang(S,(x0+x1)/2,y1),a1:ang(S,(x0+x1)/2,y0)});
const GUNWIN=box(4.32,5.06,1.78,2.52),RAMP={x0:-7.22,x1:-3.92,a0:PI-.70};
const PANES={windshield:{x0:6.74,x1:7.40,a0:.05,a1:.80},corner:{x0:6.70,x1:7.24,a0:.90,a1:1.40},side:{x0:5.86,x1:6.56,a0:.86,a1:1.62},brow:{x0:6.24,x1:6.58,a0:.50,a1:.72},chin:{x0:6.98,x1:7.46,a0:1.98,a1:2.66},lower:{x0:6.30,x1:6.84,a0:1.78,a1:2.12}};
const HOLES=[GUNWIN,...Object.values(PANES)],inHole=(x,a)=>HOLES.some(h=>x>h.x0&&x<h.x1&&abs(a)>h.a0&&abs(a)<h.a1)||x>RAMP.x0&&x<RAMP.x1&&abs(a)>RAMP.a0;

// inside of the skin, seen from the cabin and the pilots' seats, with the thickness of the wall round each opening
function liner(b,x0,x1,mat,t=.05){
  const xs=[...new Set([...Array.from({length:23},(_,i)=>x0+(x1-x0)*i/22),...HOLES.flatMap(h=>[h.x0,h.x1])])].filter(x=>x>=x0&&x<=x1).sort((a,c)=>a-c),as=[...new Set([...Array.from({length:33},(_,i)=>-PI+PI*i/16),...HOLES.flatMap(h=>[h.a0,h.a1,-h.a0,-h.a1])])].sort((a,c)=>a-c);
  const P=xs.map(x=>as.map(a=>S(x,a,-t))),N=xs.map(x=>as.map(a=>S.normal(x,a).negate()));
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<as.length-1;j++){if(inHole((xs[i]+xs[i+1])/2,(as[j]+as[j+1])/2))continue;b.fan([P[i][j],P[i+1][j],P[i+1][j+1],P[i][j+1]],[N[i][j],N[i+1][j],N[i+1][j+1],N[i][j+1]],mat(xs[i]),0)}
  for(const h of HOLES)for(const s of[1,-1]){const n=5,rim=[];for(let i=0;i<n;i++)rim.push([h.x0+(h.x1-h.x0)*i/n,h.a0]);for(let i=0;i<n;i++)rim.push([h.x1,h.a0+(h.a1-h.a0)*i/n]);for(let i=0;i<n;i++)rim.push([h.x1-(h.x1-h.x0)*i/n,h.a1]);for(let i=0;i<n;i++)rim.push([h.x0,h.a1-(h.a1-h.a0)*i/n]);
    const c=S((h.x0+h.x1)/2,s*(h.a0+h.a1)/2);rim.forEach(([x,a],i)=>{const[X,Y]=rim[(i+1)%rim.length],q=[S(x,s*a),S(X,s*Y),S(X,s*Y,-t),S(x,s*a,-t)],u=q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize(),f=u.dot(c.clone().sub(q[0]))<0;if(f){q.reverse();u.negate()}b.fan(q,[u,u,u,u],TAN2,1)})}}
// raised frame round an opening
// the angle a given distance round the skin from another. Corners squeeze a lot of angle into little distance, so it is searched for
const along=(s,x,a,d)=>{const p=s(x,a),q=sign(d);let lo=0,hi=.6;for(let i=0;i<34;i++){const m=(lo+hi)/2;if(s(x,Math.max(1e-5,a+q*m)).distanceTo(p)<abs(d))lo=m;else hi=m}return Math.max(1e-5,a+q*lo)};
const frame=(b,s,h,w,t,mat,sg)=>{const xm=(h.x0+h.x1)/2,A0=along(s,xm,h.a0,-w),A1=along(s,xm,h.a1,w),o={bevel:.006};
  plate(b,s,[h.x0-w,h.x1+w],[sg*A0,sg*h.a0],t,mat,{...o,nx:8,na:1});plate(b,s,[h.x0-w,h.x1+w],[sg*h.a1,sg*A1],t,mat,{...o,nx:8,na:1});plate(b,s,[h.x0-w,h.x0],[sg*h.a0,sg*h.a1],t,mat,{...o,nx:1,na:6});plate(b,s,[h.x1,h.x1+w],[sg*h.a0,sg*h.a1],t,mat,{...o,nx:1,na:6})};
// flush rivets, very small, along a list of skin positions
const rivets=(b,s,list,r=.0085)=>{for(const[x,a]of list){const m=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1,0,0),s.normal(x,a))).setPosition(s(x,a));b.push(m).lathe([[0,r],[.0045,r*.55],[.0045,0]],4,TAN2).pop()}};
const seamX=(b,s,x,a0,a1,na=14)=>plate(b,s,[x-.010,x+.010],[a0,a1],.004,TAN2,{nx:1,na,bevel:.004}),seamA=(b,s,a,x0,x1,nx=14,w=.012)=>plate(b,s,[x0,x1],[a-w,a+w],.004,TAN2,{nx,na:1,bevel:.004});
// put something on the skin: y points out, x forward
const onSkin=(b,s,x,a,f,out=0)=>{const n=s.normal(x,a),t=V(1,0,0).addScaledVector(n,-n.x).normalize();b.push(new THREE.Matrix4().makeBasis(t,n,t.clone().cross(n)).setPosition(s(x,a,out)));f(b);b.pop()};
const handle=(b,s,x,a,l=.16,up=false)=>onSkin(b,s,x,a,b=>b.tube(up?[[0,0,-l/2],[0,.045,-l/2],[0,.045,l/2],[0,0,l/2]]:[[-l/2,0,0],[-l/2,.045,0],[l/2,.045,0],[l/2,0,0]],.009,TAN2,6));
const clear=l=>l.filter(([x,a])=>!HOLES.some(h=>x>h.x0-.07&&x<h.x1+.07&&abs(a)>h.a0-.08&&abs(a)<h.a1+.08)&&!(x>RAMP.x0-.05&&x<RAMP.x1+.06&&abs(a)>RAMP.a0-.05));
const span=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/(n-1)));
const WINDOWS=[3.45,2.05,.65,-.75,-2.15,-3.45],WY=2.12,sideA=(x,y)=>ang(S,x,y);

function outer(b){
  fuselage(b,S,(x,a)=>inHole(x,a)?null:abs(a)<.72&&x>7.40?DARK:TAN,{nx:64,na:44,cuts:HOLES.flatMap(h=>[h.x0,h.x1]).concat(RAMP.x0,RAMP.x1,7.40),angles:HOLES.flatMap(h=>[h.a0,h.a1,-h.a0,-h.a1]).concat(RAMP.a0,-RAMP.a0)});
  // frames of the ramp opening
  for(const s of[1,-1])plate(b,S,[RAMP.x0-.05,RAMP.x1+.04],[s*(RAMP.a0-.05),s*RAMP.a0],.016,TAN2,{nx:16,na:1,bevel:.006});plate(b,S,[RAMP.x0-.06,RAMP.x0],[RAMP.a0-.05,2*PI-RAMP.a0+.05],.016,TAN2,{nx:1,na:12,bevel:.006});plate(b,S,[RAMP.x1,RAMP.x1+.06],[RAMP.a0-.05,2*PI-RAMP.a0+.05],.016,TAN2,{nx:1,na:12,bevel:.006});
  // skin joints and rivet rows
  for(const x of[-6.6,-5.4,-4.2,-2.8,-1.45,-.05,1.35,2.75,4.12,5.45])for(const s of[1,-1]){const end=x<RAMP.x1?RAMP.a0-.06:3.1;seamX(b,S,x,s*.24,s*end,16);for(const d of[-.03,.03])rivets(b,S,clear(span(16,(i,t)=>[x+d,s*(.26+t*(end-.3))])),.0075)}
  for(const s of[1,-1]){
    for(const y of[2.78,2.42,1.80]){const a=x=>sideA(x,y);for(const[u,v]of[[-6.9,4.2]])for(let i=0;i<14;i++){const x=u+(v-u)*i/14,X=u+(v-u)*(i+1)/14;seamA(b,S,s*a((x+X)/2),x,X,1,.006)}rivets(b,S,clear(span(50,(i,t)=>[-6.85+t*11,s*a(-6.85+t*11)+s*.028])),.0075)}
    // round cabin windows: rubber seal, frame, glass, ring of screws
    for(const x of WINDOWS){if(s>0&&x>4)continue;onSkin(b,S,x,s*sideA(x,WY),b=>{b.at(0,0,0,0,0,PI/2).lathe([[-.02,.265],[.014,.262],[.022,.245],[.022,.215],[.004,.205]],32,TAN2,[TAN2,TAN2,TAN2,BLK]).lathe([[.004,.206],[.004,.19],[.016,.10],[.020,0]],32,GLASS).pop();for(let i=0;i<10;i++){const q=i/10*6.283;b.at(cos(q)*.231,.020,sin(q)*.231).post(0,0,0,.008,.005,STEEL,5,.002).pop()}},0)}
    frame(b,S,GUNWIN,.04,.020,TAN2,s);for(const k in PANES)frame(b,S,PANES[k],k==='windshield'?.034:.026,.016,k==='windshield'||k==='corner'?DARK:TAN2,s);
    // crew door outline under the gun window, hinges, handle, fold-down step
    for(const x of[4.24,5.14])seamX(b,S,x,s*GUNWIN.a1,s*(sideA(4.7,.78)),7);seamA(b,S,s*sideA(4.7,.80),4.24,5.14,6);seamA(b,S,s*(GUNWIN.a1+.07),4.24,5.14,6);onSkin(b,S,4.44,s*sideA(4.44,1.45),b=>b.box(0,.014,0,.16,.028,.05,.007,DARK));for(const x of[4.45,4.93])onSkin(b,S,x,s*sideA(x,.83),b=>b.box(0,.014,0,.14,.03,.06,.007,TAN2));
    plate(b,S,[4.20,5.18],[s*(GUNWIN.a0-.13),s*(GUNWIN.a0-.10)],.045,TAN2,{nx:6,na:1,bevel:.008});
    // cockpit door: outline, handle, hinges
    for(const x of[5.76,6.66])seamX(b,S,x,s*.80,s*1.70,7);seamA(b,S,s*1.70,5.76,6.66,6);onSkin(b,S,5.94,s*1.66,b=>b.box(0,.014,0,.12,.024,.036,.006,DARK));
    // access panels and vents
    for(const[x0,x1,y0,y1]of[[2.98,3.18,2.02,2.36],[1.10,1.62,2.50,2.72],[-1.75,-1.25,2.50,2.72],[5.22,5.42,1.1,1.6],[-5.2,-4.75,2.40,2.70],[5.55,5.72,1.0,1.5]]){const x=(x0+x1)/2,a0=sideA(x,y1),a1=sideA(x,y0);plate(b,S,[x0,x1],[s*a0,s*a1],.008,TAN,{bevel:.009,nx:4,na:4});rivets(b,S,[0,.33,.67,1].flatMap(t=>[a0+.02,a1-.02].map(a=>[x0+.03+(x1-x0-.06)*t,s*a])))}
    LOUVRE(b,S,-4.45,-4.05,sideA(-4.2,2.72),sideA(-4.2,2.50),7,s);
    // formation light strips
    for(const[x,y]of[[-5.65,2.72],[2.35,2.66],[5.25,2.30]])plate(b,S,[x,x+.30],[s*sideA(x,y),s*(sideA(x,y)+.03)],.010,WHT,{nx:3,na:1,bevel:.004});
    // hand holds and kick-in steps up to the roof
    if(s>0)for(const y of[1.78,2.12,2.46]){const x=5.28,a=sideA(x,y);plate(b,S,[x,x+.16],[s*a,s*(a+.05)],.004,HOLE,{nx:2,na:1})}
    for(const x of[4.8,3.4,1.2,-1.4])handle(b,S,x,s*.26,.24);
    // missile warning bulges, radar warning studs, flare boxes
    onSkin(b,S,7.10,s*1.62,b=>b.at(0,0,0,0,0,PI/2).lathe([[0,.085],[.05,.08],[.10,.055],[.112,0]],18,DARK).pop());onSkin(b,S,-7.05,s*1.35,b=>b.at(0,0,0,0,0,PI/2).lathe([[0,.080],[.05,.074],[.09,.045],[.10,0]],18,DARK).pop());
    onSkin(b,S,-6.45,s*sideA(-6.45,2.62),b=>{b.box(0,.05,0,.34,.10,.26,.014,TAN2);for(let i=0;i<5;i++)for(let j=0;j<4;j++)b.box(-.12+i*.06,.101,-.085+j*.056,.044,.006,.040,.003,HOLE)});
    // pitot tubes, wipers, tail lights
    b.tube([[7.30,1.98,s*.62],[7.36,2.10,s*.66],[7.46,2.12,s*.66],[7.72,2.12,s*.66]],.013,DARK,7);b.at(7.72,2.12,s*.66).lathe([[0,.013],[.05,.009],[.05,0]],10,STEEL).pop();
    b.tube(span(6,(i,t)=>S(7.37-t*.42,s*(.20+t*.34),.026).toArray()),.009,BLK,6,8);b.at(...S(7.40,s*.20,.012).toArray()).post(0,-.01,0,.032,.035,DARK,12,.006).pop();
    b.box(-7.745,2.66,s*.52,.09,.09,.12,.016,s>0?RED:WHT)}
  // belly: beams, aerials, landing and search lights, drain masts
  for(const z of[-.62,.62])b.box(.1,.588,z,6.6,.05,.07,.012,TAN2);for(const x of[5.35,3.6])onSkin(b,S,x,PI,b=>b.post(0,0,0,.14,.05,TAN2,24,.01).post(0,.05,0,.105,.018,WHT,24,.006));
  for(const x of[4.5,-3.3])wing(b,[{le:[x,.62,.35],chord:.28,thick:.03},{le:[x-.12,.32,.35],chord:.13,thick:.016}],TAN2,{up:[0,0,1],n:5});rivets(b,S,span(30,(i,t)=>[-3.4+t*8,PI-.16]).concat(span(30,(i,t)=>[-3.4+t*8,PI+.16])));
  seamX(b,S,7.46,-.7,.7,8);seamA(b,S,PI,-3.4,6.4,20);for(const s of[1,-1])rivets(b,S,span(9,i=>[7.49,s*(.08+i*.09)]));
  // nose: avionics hatch and tow ring
  plate(b,S,[7.50,7.68],[1.75,-1.75+2*PI],.006,TAN2,{nx:3,na:12,bevel:.008});b.at(7.62,1.02,0,0,0,0).geo(new THREE.TorusGeometry(.045,.012,7,16),STEEL).pop();
  // forward pylon
  fuselage(b,FP,TAN,{nx:46,na:36});for(const x of[6.45,5.75,4.95,4.15])seamX(b,FP,x,-1.5,1.5,16);for(const s of[1,-1]){seamA(b,FP,s*.75,3.7,6.5,18,.012);rivets(b,FP,span(36,(i,t)=>[3.7+t*2.8,s*.83]));rivets(b,FP,span(14,(i,t)=>[5.80,s*(.1+t*1.35)]));LOUVRE(b,FP,5.05,5.60,1.0,1.38,8,s);plate(b,FP,[5.9,6.34],[s*.95,s*1.36],.010,TAN2,{nx:4,na:4});for(const x of[5.4,4.5])handle(b,FP,x,s*.55,.20);for(const x of[6.2,5.4,4.6])onSkin(b,FP,x,s*.68,b=>b.box(0,.008,0,.08,.016,.04,.004,DARK))}
  onSkin(b,FP,6.62,0,b=>b.box(0,.02,0,.20,.05,.24,.012,DARK).box(.0,.046,0,.15,.01,.19,.004,HOLE));
  // drive shaft tunnel along the spine
  const T=(x,h)=>[[x,2.98,-.34],[x,2.98+h*.7,-.27],[x,2.98+h,-.15],[x,2.98+h,.15],[x,2.98+h*.7,.27],[x,2.98,.34]];b.loft(T(3.7,.23),T(-3.3,.23),.02,TAN);for(let i=0;i<8;i++){const x=3.2-i*.84;b.loft(T(x,.245),T(x-.035,.245),.004,TAN2);for(const s of[1,-1]){b.box(x-.42,3.115,s*.305,.10,.05,.03,.006,DARK)}}
  // roof aerials, beacon, satellite dome
  for(const[x,z]of[[2.6,.55],[.4,-.55]])wing(b,[{le:[x,3.0,z],chord:.30,thick:.034},{le:[x-.14,3.36,z],chord:.15,thick:.018}],TAN2,{up:[0,0,1],n:5});b.at(-1.6,3.0,.58,0,0,PI/2).lathe([[0,.19],[.06,.19],[.12,.15],[.155,.08],[.165,0]],24,TAN2).pop();
  // long rail aerial on the left side
  b.tube([[-2.5,2.92,-1.02],[-2.5,2.98,-1.18],[1.6,2.98,-1.18],[1.6,2.92,-1.02]],.013,DARK,6,30);for(let i=1;i<5;i++)b.bar([-2.5+i*.82,2.90,-1.0],[-2.5+i*.82,2.98,-1.18],.010,DARK,5);
  // fuel tanks
  for(const s of[1,-1]){b.at(0,0,s*SPZ);fuselage(b,TANK(s),TAN,{nx:40,na:30});for(const x of[2.65,1.25,-.15,-1.55,-2.95,-4.35]){seamX(b,SP,x,s*.15,s*2.95,14);rivets(b,SP,span(14,(i,t)=>[x+.03,s*(.35+t*2.4)]),.0075)}seamA(b,SP,s*1.0,-5,2.7,20,.012);seamA(b,SP,s*2.15,-5,2.7,20,.012);rivets(b,SP,span(44,(i,t)=>[-4.9+t*7.5,s*.93]));rivets(b,SP,span(44,(i,t)=>[-4.9+t*7.5,s*2.22]));
    for(const x of[1.9,-.85,-3.6]){onSkin(b,SP,x,s*.62,b=>{b.post(0,0,0,.095,.016,TAN2,20,.005);b.box(0,.020,0,.11,.012,.022,.003,DARK)})}for(const[x0,x1]of[[.2,.75],[-2.4,-1.9]]){plate(b,SP,[x0,x1],[s*1.25,s*1.85],.008,TAN,{bevel:.009,nx:4,na:3});rivets(b,SP,[0,.33,.67,1].flatMap(t=>[1.29,1.81].map(a=>[x0+.03+(x1-x0-.06)*t,s*a])))}
    // grit strip to walk on, tie-down rings, side marker light
    plate(b,SP,[-3.8,2.3],[s*.18,s*.46],.004,DARK,{nx:16,na:2,bevel:.004});for(const x of[2.35,-4.1])onSkin(b,SP,x,s*2.35,b=>b.at(0,.02,0).geo(new THREE.TorusGeometry(.036,.009,6,14),STEEL).pop());onSkin(b,SP,2.95,s*1.45,b=>b.box(0,.02,0,.14,.04,.07,.012,s>0?GLASS:RED));b.pop()}
  hooks(b);aft(b)}

// three cargo hooks, on swinging beams under the belly
const HOOKX=[2.0,0,-2.0];
function hooks(b){HOOKX.forEach((x,i)=>{const k=i===1?1.25:1;b.box(x,.57,0,.62*k,.05,.62,.012,TAN2);b.box(x,.555,0,.50*k,.03,.46,.006,HOLE);for(const s of[1,-1]){b.box(x,.53,s*.24,.10*k,.09,.05,.012,STEEL);b.bar([x,.52,s*.22],[x,.475,s*.05],.022,STEEL,8)}
    b.at(x,0,0,0,0,0,[k,1,k]);b.box(0,.455,0,.13,.10,.12,.022,DARK);b.geo(new THREE.TorusGeometry(.075,.024,9,20,4.6).rotateZ(-1.0).translate(0,.335,0),STEEL);b.bar([-.055,.405,0],[-.082,.32,0],.013,RED,6);b.at(0,.42,0).cyl(-.10,.10,.017,STEEL,8,.003).pop();b.pop();b.tube([[x+.07*k,.46,.05],[x+.16,.50,.14],[x+.25,.56,.18]],.009,BLK,5,8)});b}

// ---------- rear pylon: upright sections, each a height with its front edge, length and thickness
const PY=[[2.90,-2.55,5.17,1.62],[3.20,-3.00,4.68,1.46],[3.70,-3.62,4.00,1.30],[4.12,-4.05,3.48,1.20],[4.44,-4.32,3.13,1.12],[4.59,-4.48,2.86,.98],[4.66,-4.72,2.40,.72]];
const PZ=(x,y)=>{let i=0;while(i<PY.length-2&&y>PY[i+1][0])i++;const A=PY[i],B=PY[i+1],k=(y-A[0])/(B[0]-A[0]),[l,c,t]=[1,2,3].map(q=>A[q]+(B[q]-A[q])*k),u=Math.max(0,Math.min(1,(l-x)/c));return(1.4845*Math.sqrt(u)-.63*u-1.758*u*u+1.4215*u**3-.518*u**4)*t};
function aft(b){
  wing(b,PY.map(([y,x,c,t])=>({le:[x,y,0],chord:c,thick:t})),TAN,{up:[0,0,1],n:18});
  for(const s of[1,-1]){const f=(x,y)=>V(x,y,s*PZ(x,y)),I=[-5.4,3.8,0];
    // big maintenance panels, joints, rivets, louvres
    for(const y of[3.72,4.24])seam(b,f,[[-4.5,y],[-7.2,y]],I,TAN2);for(const x of[-5.0,-5.9,-6.7])seam(b,f,[[x,3.1],[x,4.42]],I,TAN2);panel(b,f,[-5.10,-5.80],[3.84,4.20],I,TAN,{h:.010});panel(b,f,[-6.02,-6.58],[3.20,3.62],I,TAN,{h:.010});panel(b,f,[-6.05,-6.55],[3.86,4.18],I,HOLE,{h:.006});for(let i=0;i<7;i++)panel(b,f,[-6.05,-6.55],[3.875+i*.045,3.898+i*.045],I,TAN2,{h:.026,nu:4,nv:1});
    for(const[x0,x1,y0,y1]of[[-5.10,-5.80,3.84,4.20],[-6.02,-6.58,3.20,3.62]])for(let i=0;i<6;i++)for(const y of[y0+.035,y1-.035]){const p=f(x0-.05+(x1-x0+.1)*i/5,y);b.at(p.x,y,p.z+s*.010,s*PI/2,0,0).post(0,0,0,.009,.006,TAN2,5,.002).pop()}
    for(const y of[4.02,4.32]){const p=f(-4.75,y),q=f(-4.98,y);b.tube([p.toArray(),[p.x,y,p.z+s*.06],[q.x,y,q.z+s*.06],q.toArray()],.010,TAN2,6)}
    // engine: intake screen, cowling, exhaust
    b.at(EX,EY,s*EZ);fuselage(b,ENG,TAN,{nx:20,na:34,open:true});for(const x of[-.42,-1.15,-1.85])seamX(b,ENG,x,-3.1,3.1,26);for(const a of[.02,1.57,-1.57,3.12])seamA(b,ENG,a,-2.2,-.15,8,.018);for(const a of[.10,1.65,-1.65])rivets(b,ENG,span(20,(i,t)=>[-2.1+t*1.9,a]));for(const[x,a]of[[-.6,1.0],[-1.5,1.0],[-.6,2.1],[-1.5,2.1]])onSkin(b,ENG,x,s*a,b=>b.box(0,.008,0,.10,.018,.04,.005,DARK));
    LOUVRE(b,ENG,-1.05,-.62,1.2,1.75,6,s);
    b.lathe([[-.02,.30],[-.02,.37],[.03,.395],[.10,.395],[.12,.37],[.12,.34]],36,TAN2);b.lathe([[.10,.345],[.26,.325],[.42,.25],[.51,.13],[.54,0]],30,HOLE);for(let i=0;i<18;i++){const a=i/18*6.283,g=[[.10,.352],[.27,.332],[.43,.256],[.52,.135],[.548,.03]].map(([x,r])=>[x,cos(a)*r,sin(a)*r]);b.tube(g,.0055,STEEL,4,9)}for(const[x,r]of[[.17,.345],[.25,.334],[.33,.306],[.41,.265],[.47,.20],[.525,.12]])b.at(x,0,0,0,PI/2,0).geo(new THREE.TorusGeometry(r,.0055,4,30),STEEL).pop();b.at(.54,0,0).lathe([[0,.05],[.015,.045],[.02,0]],14,TAN2).pop();
    b.at(-2.35,0,0,0,0,0).lathe([[.1,.22],[-.20,.255],[-.44,.275],[-.46,.295],[-.42,.30],[-.10,.285],[0,.29]],34,DARK,[HOLE,HOLE,STEEL,STEEL,DARK,STEEL]).lathe([[.02,0],[.02,.245]],24,HOLE).lathe([[-.40,0],[-.36,.03],[-.20,.09],[.02,.11]],20,STEEL).pop();b.pop();
    // gearbox housing and shaft fairing from the engine front to the pylon, and two mounts further back
    b.loft([[-3.62,EY-.17,s*1.12],[-3.62,EY+.19,s*1.12],[-4.14,EY+.19,s*1.12],[-4.14,EY-.17,s*1.12]],[[-3.72,EY-.13,s*.40],[-3.72,EY+.15,s*.40],[-4.20,EY+.15,s*.40],[-4.20,EY-.13,s*.40]],.04,TAN);
    b.loft([[-5.05,EY-.09,s*1.06],[-5.05,EY+.05,s*1.06],[-5.45,EY+.05,s*1.06],[-5.45,EY-.09,s*1.06]],[[-5.05,EY-.12,s*.5],[-5.05,EY+.04,s*.5],[-5.5,EY+.04,s*.5],[-5.5,EY-.12,s*.5]],.025,TAN2);for(const x of[-4.0,-5.35])b.bar([x,3.0,s*1.02],[x-.03,3.04,s*1.28],.03,STEEL,8);
    b.tube([[-4.3,3.0,s*1.05],[-4.4,3.02,s*1.30],[-4.6,2.985,s*1.36]],.016,BLK,6,8)}
  // cooling intake in the front edge, beacon and white light at the back
  for(let i=0;i<7;i++){const y=3.55+i*.10,x=-3.62-(y-3.70)*.86+.02;b.at(x,y,0,0,0,-.70).box(0,0,0,.13,.016,.62-i*.018,.004,DARK).pop()}
  b.at(-4.95,4.635,.0,0,0,PI/2).lathe([[-.02,.06],[.02,.06],[.05,.045],[.10,.035],[.115,0]],16,RED).pop();b.box(-7.20,4.4,0,.12,.06,.05,.012,WHT)}

// ---------- the ramp, drawn shut. It hangs from its front edge
const RA=Math.atan(.4478),RL=3.58;
function ramp(b){
  plate(b,S,[RAMP.x0+.012,RAMP.x1-.012],[RAMP.a0+.02,2*PI-RAMP.a0-.02],.004,TAN,{nx:14,na:16,bevel:.012,base:-.05});for(const x of[-4.8,-5.7,-6.6])seamX(b,S,x,RAMP.a0+.05,2*PI-RAMP.a0-.05,14);for(const d of[-.42,.42])rivets(b,S,span(34,(i,t)=>[-7.1+t*3.1,PI+d]));
  // deck: runs from the hinge up the slope, with side beams, grit strips, rails and rings
  b.at(HINGE[0],HINGE[1]+.03,0,0,0,-RA);b.box(-RL/2-.02,.04,0,RL,.06,2.04,.012,DARK);for(const s of[1,-1]){b.box(-RL/2,.085,s*1.015,RL-.1,.09,.05,.012,TAN2);b.box(-RL/2,.078,s*.62,RL-.12,.022,.16,.005,PANEL);b.box(-RL/2,.078,s*.30,RL-.12,.022,.10,.005,PANEL);for(let i=0;i<8;i++)b.at(-.3-i*.42,.072,s*.86).post(0,0,0,.036,.008,STEEL,10,.002).pop()}
  for(let i=0;i<20;i++)b.box(-.16-i*.17,.078,0,.022,.018,.42,.004,TAN2);for(const s of[1,-1])for(let i=0;i<20;i++)b.box(-.16-i*.17,.093,s*.62,.03,.012,.14,.003,STEEL);
  // three hinged toe plates at the end, hinge barrels at the front
  for(const z of[-.68,0,.68])b.at(-RL-.02,.055,z,0,0,.10).box(-.04,0,0,.16,.03,.62,.008,STEEL).pop();b.pop();for(const z of[-.8,-.27,.27,.8])b.at(HINGE[0]-.01,HINGE[1]+.03,z-.12,0,-PI/2,0).cyl(0,.24,.035,STEEL,12,.005).pop()}

// ---------- inside
const FLOOR=.86,CF=1.165;
function bench(b,s){ // red-brown canvas seats along the wall, facing in
  const z=s*1.10,X0=-3.55,X1=3.95,n=14,d=(X1-X0)/n;b.bar([X0,FLOOR+.43,s*.66],[X1,FLOOR+.43,s*.66],.016,STEEL,6);b.bar([X0,FLOOR+.45,s*1.08],[X1,FLOOR+.45,s*1.08],.016,STEEL,6);b.bar([X0,FLOOR+1.22,z],[X1,FLOOR+1.22,z],.016,STEEL,6);
  for(let i=0;i<n;i++){const x=X0+(i+.5)*d;b.box(x,FLOOR+.452,s*.87,d-.04,.018,.42,.006,OLV);b.at(x,FLOOR+.83,s*1.085,s*-.05,0,0).box(0,0,0,d-.07,.70,.018,.006,OLV).pop();for(const k of[-.12,.12])b.tube([[x+k,FLOOR+1.18,s*1.06],[x+k*.9,FLOOR+.85,s*1.055],[x+k*.8,FLOOR+.52,s*1.02],[x+k*.3,FLOOR+.475,s*.88]],.011,STRAP,4,7);b.box(x,FLOOR+.472,s*.86,.08,.016,.06,.004,DARK)}
  for(let i=0;i<=n;i+=2){const x=X0+i*d;b.bar([x,FLOOR,s*.68],[x,FLOOR+.43,s*.66],.013,STEEL,5);b.bar([x,FLOOR+.02,s*1.06],[x,FLOOR+.42,s*.68],.009,STEEL,5)}}
function pilotSeat(b,z){
  b.at(5.18,FLOOR+.08,z);for(const s of[-.19,.19])b.box(.02,.10,s,.55,.05,.035,.008,STEEL);b.box(.03,.27,0,.50,.11,.46,.03,OLV);b.at(-.23,.63,0,0,0,.16).box(0,0,0,.09,.80,.46,.03,OLV).box(-.055,.02,0,.03,.86,.54,.012,DARK).box(.01,.50,0,.09,.22,.28,.03,OLV).pop();
  for(const s of[-1,1]){b.loft([[.10,.30,s*.265],[-.30,.30,s*.265],[-.30,.30,s*.285],[.10,.30,s*.285]],[[-.12,.98,s*.265],[-.40,.98,s*.265],[-.40,.98,s*.285],[-.12,.98,s*.285]],.006,DARK);b.tube([[-.24,1.02,s*.09],[-.155,.80,s*.10],[-.13,.50,s*.09],[.02,.35,s*.04]],.014,STRAP,5,10)}b.pop()}
function inside(b){
  liner(b,-7.22,7.52,x=>x>5.42?DARK:PANEL);
  // the edge of the ramp opening
  for(const s of[1,-1]){const n=12;for(let i=0;i<n;i++){const x=RAMP.x0+(RAMP.x1-RAMP.x0)*i/n,X=RAMP.x0+(RAMP.x1-RAMP.x0)*(i+1)/n,q=[S(x,s*RAMP.a0),S(X,s*RAMP.a0),S(X,s*RAMP.a0,-.05),S(x,s*RAMP.a0,-.05)],u=q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize();if(u.z*s>0){q.reverse();u.negate()}b.fan(q,[u,u,u,u],TAN2,1)}}
  for(const x of[RAMP.x0-.012])b.box(x,2.17,0,.05,.13,2.02,.012,TAN2);
  // floor with grit, two loading rails with rollers, tie-down rings
  b.box(.70,FLOOR-.02,0,9.44,.04,2.36,.006,DARK);b.box(-3.93,FLOOR-.10,0,.07,.19,2.2,.01,TAN2);for(const s of[1,-1]){b.box(.1,FLOOR+.012,s*.62,8.1,.024,.17,.005,PANEL);for(const k of[-.08,.08])b.box(.1,FLOOR+.028,s*.62+k,8.1,.034,.014,.003,STEEL);for(let i=0;i<30;i++)b.at(-3.75+i*.265,FLOOR+.030,s*.62-.065,0,-PI/2,0).cyl(0,.13,.018,STEEL,6,.002).pop()}
  for(let x=-3.6;x<5;x+=.5)for(const z of[-1.02,-.36,0,.36,1.02])b.at(x,FLOOR+.002,z).post(0,0,0,.040,.007,STEEL,8,.002).at(0,.012,0,PI/2,0,0).geo(new THREE.TorusGeometry(.024,.006,3,7),STEEL).pop().pop();
  // ribs, ceiling lining, pipes and lights
  for(let x=-6.6;x<5.2;x+=.70){if(x>4.2&&x<5.1)continue;const a1=x<RAMP.x1+.1?RAMP.a0-.05:2.35;plate(b,IN,[x,x+.05],[-1.05,1.05],.0,PANEL,{nx:1,na:10,base:.045});for(const s of[1,-1])plate(b,IN,[x,x+.05],[s*1.05,s*a1],.0,PANEL,{nx:1,na:8,base:.045})}
  for(const s of[1,-1]){b.tube([[-6.8,2.74,s*.62],[0,2.80,s*.62],[5.2,2.80,s*.62]],.028,DARK,8,8);b.tube([[-6.8,2.70,s*.78],[0,2.76,s*.78],[5.2,2.76,s*.78]],.014,BLK,6,8);bench(b,s);for(const x of[-5.6,-2.6,.4,3.4])b.box(x,2.86,s*.30,.34,.05,.11,.012,WHT);for(const x of WINDOWS){const q=IN(x,s*sideA(x,WY));b.at(q.x,q.y,q.z-s*.03,s*-PI/2,0,0).at(0,0,0,0,0,PI/2).lathe([[0,.25],[.02,.245],[.024,.20],[.014,.195]],24,TAN2).lathe([[.014,.196],[.016,0]],24,GLASS).pop().pop()}}
  b.box(.2,2.90,0,9.6,.025,1.20,.006,CAN2);for(let i=0;i<9;i++)b.box(-4.2+i*1.1,2.885,0,.03,.02,1.2,.004,PANEL);
  // ramp control box, fire bottle, first-aid kit
  b.box(-4.15,1.75,1.13,.26,.34,.10,.014,DARK).box(-4.15,1.80,1.075,.16,.12,.02,.004,STEEL);b.at(-4.3,1.25,-1.10).post(0,0,0,.075,.40,RED,16,.02).pop();b.box(4.12,2.2,-1.08,.20,.26,.12,.012,OLV);
  // wall behind the pilots, with the way through
  for(const s of[-1,1]){b.box(5.45,1.88,s*.74,.05,2.02,.76,.012,PANEL);b.box(5.42,1.75,s*.76,.05,.9,.5,.012,DARK);for(let i=0;i<4;i++)b.box(5.39,1.45+i*.2,s*.76,.02,.12,.4,.004,BLK)}b.box(5.45,2.78,0,.05,.30,.76,.012,PANEL);
  b.box(6.30,CF-.02,0,1.72,.04,1.96,.006,DARK);b.box(5.46,1.01,0,.04,.30,.76,.008,DARK);
  // cockpit, in the seat's own coordinates
  b.at(.78,.62,0);b.at(.11,.055,0);b.loft([[6.10,1.30,-.86],[6.10,1.30,.86],[6.46,1.31,.72],[6.46,1.31,-.72]],[[6.08,1.355,-.84],[6.08,1.355,.84],[6.48,1.35,.70],[6.48,1.35,-.70]],.014,BLK);
  b.loft([[6.12,1.31,-.82],[6.12,1.31,.82],[6.22,.80,.78],[6.22,.80,-.78]],[[6.20,1.31,-.80],[6.20,1.31,.80],[6.30,.80,.74],[6.30,.80,-.74]],.01,DARK);
  for(const z of[-.66,-.35,0,.35,.66]){b.at(6.135,1.14,z,0,0,.20).box(-.006,0,0,.02,.27,.265,.008,BLK).box(-.018,.004,0,.006,.205,.205,.002,GLASS);for(const k of[-.09,-.045,0,.045,.09]){b.box(-.018,-.117,k,.008,.012,.022,.002,DARK);b.box(-.018,.123,k,.008,.010,.022,.002,DARK)}
    // faint lines on the screens
    b.box(-.0215,.03,0,.001,.003,.15,.0003,STEEL).box(-.0215,-.03,.03,.001,.003,.08,.0003,STEEL).box(-.0215,.0,-.06,.001,.10,.003,.0003,STEEL).box(-.0215,-.06,.02,.001,.018,.03,.0003,BRASS);b.pop()}
  for(const z of[-.52,.52])b.box(6.24,1.375,z,.16,.02,.34,.006,DARK);b.box(6.20,1.40,0,.10,.07,.30,.012,BLK);for(const z of[-.09,0,.09])b.at(6.15,1.40,z,0,PI,0).cyl(0,.010,.026,STEEL,14,.003).cyl(.008,.012,.020,GLASS,14,.001).pop();b.pop();
  b.loft([[6.15,.55,-.17],[6.15,.55,.17],[5.05,.55,.17],[5.05,.55,-.17]],[[6.10,.96,-.17],[6.10,.96,.17],[5.05,.84,.17],[5.05,.84,-.17]],.012,DARK);for(let i=0;i<7;i++)for(const z of[-.08,.08]){const x=5.18+i*.13;b.at(x,.862+(x-5.05)*.114,z,0,0,.114).box(0,0,0,.11,.014,.13,.004,BLK).box(.02,.012,.03,.02,.012,.02,.003,STEEL).box(-.02,.012,-.03,.02,.012,.02,.003,WHT).pop()}
  b.box(5.55,2.225,0,.60,.07,.44,.012,DARK);for(let i=0;i<5;i++)for(const z of[-.15,-.05,.05,.15])b.box(5.33+i*.11,2.182,z,.05,.02,.03,.004,i%2?STEEL:BLK);
  for(const z of[-.52,.52]){b.tube([[5.68,.545,z],[5.74,.82,z],[5.62,1.02,z],[5.64,1.12,z]],.016,BLK,7,12);b.at(5.64,1.16,z,0,0,-.1).box(0,0,0,.045,.13,.045,.014,BLK).box(-.03,.045,0,.02,.02,.02,.004,RED).pop();b.tube([[5.05,.66,z-.32],[5.40,.86,z-.32],[5.50,.92,z-.32]],.015,BLK,6,8);b.at(5.53,.94,z-.32,0,0,.5).cyl(-.05,.07,.024,BLK,12,.006).pop();for(const k of[-.11,.11])b.at(6.10,.70,z+k,0,0,-.4).box(0,0,0,.03,.15,.09,.008,STEEL).pop();pilotSeat(b,z)}
  b.pop();b.at(7.02,2.52,0).box(0,0,0,.07,.08,.09,.014,BLK).box(-.036,0,0,.004,.05,.06,.002,GLASS).pop();for(const s of[1,-1])b.tube([[6.60,2.82,s*.80],[6.60,2.76,s*.80],[6.32,2.80,s*.82],[6.32,2.88,s*.82]],.012,BLK,6)}
// the inner face of the wall as a skin of its own, facing in
const IN=(x,a,out=0)=>S(x,a,-.05-out);IN.normal=(x,a)=>S.normal(x,a).negate();

function glazing(b){for(const s of[1,-1])for(const k in PANES){const h=PANES[k];plate(b,S,[h.x0,h.x1],[s*h.a0,s*h.a1],.004,GLASS,{nx:8,na:8,bevel:.006,base:-.02})}}

// ---------- wheels and legs. Twin wheels in front, single ones at the back, all the same
function mainWheel(b,r,w){b.at(0,r,0,0,-PI/2,0);b.lathe([[-w/2,r*.56],[-w/2,r*.80],[-w*.42,r*.93],[-w*.22,r],[w*.22,r],[w*.42,r*.93],[w/2,r*.80],[w/2,r*.56]],36,RUB);for(const x of[-.05,0,.05])b.lathe([[x*w*4-.006,r+.001],[x*w*4-.004,r+.004],[x*w*4+.004,r+.004],[x*w*4+.006,r+.001]],36,RUB);
  for(const s of[-1,1])b.lathe([[s*w*.44,r*.58],[s*w*.40,r*.52],[s*w*.22,r*.44],[s*w*.26,r*.22],[s*w*.46,r*.20],[s*w*.48,0]],28,TAN2);for(let i=0;i<8;i++){const a=i/8*6.283;b.at(w*.24,cos(a)*r*.36,sin(a)*r*.36).cyl(0,.02,.010,STEEL,6,.003).pop()}b.pop()}
const R=.305,FW=[1.80,R,1.60],AW=[-5.05,R,1.60];
function gear(b){for(const s of[-1,1]){mirror(b,s);
    {const[x,y,z]=FW; // front: axle through both wheels, shock strut up into the tank, drag brace behind
      b.at(x,y,z-.24,0,-PI/2,0).cyl(0,.48,.034,STEEL,14,.005).pop();b.box(x,y,z,.13,.15,.10,.025,TAN2);b.bar([x,y+.04,z],[x,.66,z-.02],.050,STEEL,14);b.bar([x,.60,z-.02],[x,.95,z-.04],.078,TAN2,16);b.bar([x-.02,y+.05,z],[x-.72,.86,z-.05],.034,TAN2,10);b.box(x-.72,.82,z-.05,.18,.10,.14,.02,TAN2);b.box(x,.805,z-.03,.34,.05,.34,.02,TAN2);
      b.tube([[x+.06,y+.02,z],[x+.14,.50,z],[x+.09,.68,z],[x+.09,.84,z]],.010,BLK,5,10);b.loft([[x+.07,.40,z-.03],[x+.07,.40,z+.03],[x+.17,.52,z+.02],[x+.17,.52,z-.02]],[[x+.05,.44,z-.03],[x+.05,.44,z+.03],[x+.15,.55,z+.02],[x+.15,.55,z-.02]],.004,STEEL)}
    {const[x,y,z]=AW; // back: a trailing arm from the end of the tank, with an upright strut
      b.at(x,y,z-.24,0,-PI/2,0).cyl(0,.36,.034,STEEL,14,.005).pop();const i=z-.20;b.loft([[x-.07,y-.07,i-.05],[x+.07,y-.07,i-.05],[x+.07,y-.07,i+.03],[x-.07,y-.07,i+.03]],[[x-.02,y+.20,i-.06],[x+.12,y+.20,i-.06],[x+.12,y+.20,i+.04],[x-.02,y+.20,i+.04]],.018,TAN2);b.bar([x+.04,y+.14,i-.01],[x+.10,1.10,i-.02],.052,STEEL,14);b.bar([x+.07,.72,i-.015],[x+.11,1.35,i-.02],.082,TAN2,16);b.bar([x+.05,y+.10,i-.01],[x+.78,.88,i-.02],.038,TAN2,10);b.box(x+.80,.84,i-.02,.18,.12,.16,.02,TAN2);
      b.tube([[x-.04,y+.05,i+.02],[x-.08,.62,i+.05],[x+.0,.95,i+.05]],.010,BLK,5,10);b.box(x-.02,y+.36,i-.11,.09,.13,.07,.012,DARK)}
    b.pop()}}

// ---------- rotors. One hub shape and one blade shape for both, drawn at the front hub's height
const FH=[6.20,4.37],AH=[-5.72,5.19],FL=9*PI/180,AL=4*PI/180,RR=9.145,REST=.62;
const droop=r=>r<1.3?0:-.30*((r-1.3)/7.845)**2;
function blade(b){ // along +z from the hub, front edge towards +x
  const y=FH[1],q=(r,c=.81,t=.085)=>({le:[.23,y+droop(r),r],chord:c,thick:t,twist:.16-.024*r});
  wing(b,[{le:[.11,y,1.30],chord:.22,thick:.13,twist:.1},{le:[.13,y,1.62],chord:.30,thick:.12,twist:.11},{le:[.20,y+droop(1.95),1.95],chord:.66,thick:.10,twist:.112},...[2.3,3.3,4.4,5.5,6.6,7.7,8.5,8.95].map(r=>q(r,.81,.098-.005*r)),q(9.10,.80,.046),{...q(RR,.74,.02),le:[.20,y+droop(RR),RR]}],(u,t)=>t<.03&&u>.2?STEEL:u>.955?CANV:DARK,{n:10});
  for(const r of[4.2,6.8])b.box(-.55,y+droop(r)-.78*(.16-.024*r),r,.05,.010,.40,.003,DARK);
  // pitch housing, droop stop, blade pin, lag damper
  b.at(0,y,.34,0,-PI/2,0).lathe([[0,.115],[.04,.145],[.30,.15],[.34,.125],[.62,.11],[.92,.105],[.98,.085],[1.0,0]],22,DARK,[STEEL,,STEEL]).pop();b.box(0,y,1.33,.24,.17,.26,.03,STEEL);for(const x of[-.065,.065])b.post(x,y-.125,1.36,.030,.25,STEEL,12,.005);
  b.bar([-.20,y-.02,.30],[-.17,y-.01,.80],.055,TAN2,14);b.bar([-.18,y-.01,.76],[-.14,y,1.18],.026,STEEL,10);b.box(-.12,y,1.18,.14,.08,.08,.014,STEEL);
  b.box(.17,y-.03,.62,.18,.07,.10,.014,STEEL);b.bar([.24,y-.04,.62],[.22,y-.36,.36],.019,STEEL,8);for(const p of[[.24,y-.04,.62],[.22,y-.36,.36]])b.geo(new THREE.SphereGeometry(.034,10,8).translate(...p),STEEL)}
function hub(b){const y=FH[1];b.post(0,y-.72,0,.115,.70,STEEL,26,.006);b.post(0,y-.50,0,.33,.05,DARK,34,.01);b.post(0,y-.435,0,.37,.06,STEEL,34,.01);for(let i=0;i<3;i++)b.at(0,y-.40,0,0,i*2*PI/3+.55,0).box(0,0,.36,.09,.07,.14,.012,STEEL).pop();
  b.at(0,y,0,0,0,PI/2).lathe([[-.15,0],[-.15,.22],[-.09,.29],[.09,.29],[.15,.22],[.15,0]],34,DARK).pop();for(let i=0;i<3;i++){b.at(0,y,0,0,i*2*PI/3,0).box(0,0,.30,.26,.22,.22,.035,STEEL);b.at(0,0,.36,0,-PI/2,PI/2).pop();b.box(-.20,-.02,.30,.10,.09,.10,.014,STEEL);b.pop()}
  // oil tank on top with its sight glasses and bolts
  b.post(0,y+.14,0,.235,.12,TAN2,30,.02);b.post(0,y+.25,0,.12,.05,DARK,24,.012);for(let i=0;i<9;i++){const a=i/9*6.283;b.post(cos(a)*.185,y+.255,sin(a)*.185,.014,.012,STEEL,6,.003)}for(let i=0;i<3;i++){const a=i/3*6.283+.3;b.at(cos(a)*.232,y+.20,sin(a)*.232,0,-a,0).cyl(0,.010,.022,GLASS,12,.003).pop()}}

const GUNPOS=[4.69,2.02,1.27];
function doorGun(b){ // 7.62 mm machine gun on its window mount, drawn pointing along +x at its pivot
  const[,y]=GUNPOS;b.bar([-.02,y-.30,0],[-.02,y-.06,0],.024,STEEL,10);b.box(-.02,y-.055,0,.14,.05,.09,.010,DARK);b.box(-.05,y+.02,0,.42,.09,.065,.010,GUNM);b.box(-.06,y+.072,0,.26,.020,.06,.005,GUNM);b.at(.15,y+.025,0).lathe([[0,.018],[.02,.020],[.52,.013],[.525,.021],[.60,.021],[.60,.009],[.54,.009],[.54,0]],14,GUNM,[,,,,,HOLE,HOLE]).pop();b.at(.16,y-.012,0).cyl(0,.30,.010,GUNM,10,.002).pop();b.box(.30,y+.065,0,.012,.05,.006,.002,GUNM);
  for(const s of[-1,1]){b.bar([-.26,y+.02,s*.03],[-.34,y+.05,s*.06],.010,GUNM,6);b.at(-.36,y+.05,s*.065).box(0,0,0,.03,.12,.028,.008,BLK).pop()}b.box(-.04,y-.09,.13,.24,.20,.13,.012,OLV);for(let i=0;i<7;i++)b.at(-.03,y+.02+.012*sin(i*1.1),.045+i*.017).cyl(-.03,.035,.0065,BRASS,7,.002).pop()}

// text that follows the skin. yc: height of its middle; side: 1 right, -1 left
function marking(text,xc,yc,w,h,side,seed){
  const d=decal((g,W,H)=>{g.fillStyle='#8f918a';g.font=`700 ${H*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2)},w,h,text.length>8?1024:256,seed),g=new THREE.PlaneGeometry(w,h,14,4),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const x=xc+side*p.getX(i),a=side*ang(S,x,yc+p.getY(i)),q=S(x,a,.0065),m=S.normal(x,a);p.setXYZ(i,q.x,q.y,q.z);n.setXYZ(i,m.x,m.y,m.z)}d.geometry=g;return d}
// the same on the flat side of the rear pylon
function number(text,xc,yc,w,h,side,seed){const d=marking(text,0,2,w,h,side,seed),g=new THREE.PlaneGeometry(w,h,10,2),p=g.attributes.position,n=g.attributes.normal,f=(x,y)=>V(x,y,side*(PZ(x,y)+.007));for(let i=0;i<p.count;i++){const x=xc+side*p.getX(i),y=yc+p.getY(i),q=f(x,y),m=f(x+.01,y).sub(f(x-.01,y)).cross(f(x,y+.01).sub(f(x,y-.01))).normalize();if(m.z*side<0)m.negate();p.setXYZ(i,q.x,q.y,q.z);n.setXYZ(i,m.x,m.y,m.z)}d.geometry=g;return d}

export function build(){
  const mat=skinMat(meta,Object.values(PAINT.usaAir)),root=new THREE.Group(),shape=f=>{const b=new Builder();f(b);return b.geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},group=(n,...p)=>{const g=new THREE.Group();g.name=n;g.position.set(...p);return g};
  const body=mesh(shape(outer),'body'),cabin=mesh(shape(inside),'interior'),glass=mesh(shape(glazing),'glazing'),legs=mesh(shape(gear),'landing_gear');root.add(body,cabin,glass,legs);
  // hang a shape drawn at its true height from a pivot
  const hang=(p,g,n,y)=>{const m=mesh(g,n);m.position.y=-y;p.add(m);return m};
  const rampNode=group('ramp',HINGE[0],HINGE[1],0),rm=mesh(shape(ramp),'ramp_mesh');rm.position.set(-HINGE[0],-HINGE[1],0);rampNode.add(rm);root.add(rampNode);
  const moving=[{node:rampNode,name:'ramp',axis:[0,0,1],limits:[0,33],moves:{doors:[[0,0],[1,33]]}}];
  const wheels=[],wg=shape(b=>mainWheel(b,R,.20));for(const s of[1,-1])for(const[n,p]of[['front_wheel_outer',[FW[0],R,FW[2]+.155]],['front_wheel_inner',[FW[0],R,FW[2]-.155]],['rear_wheel',AW]]){const g=group(`${n}_${s>0?'right':'left'}`,p[0],p[1],s*p[2]),m=hang(g,wg,g.name+'_mesh',R);if((s<0)!==(n==='front_wheel_inner'))m.rotation.y=PI;root.add(g);wheels.push({node:g,radius:R})}
  // two rotors that turn opposite ways at the same speed. The rear one is the front one mirrored, so where the discs overlap a blade of one always falls midway between two of the other
  const hg=shape(hub),bg=shape(blade),rotors=[[FH,FL,1,'front'],[AH,AL,-1,'rear']].map(([h,lean,d,n])=>{const mast=group(n+'_mast',h[0],h[1],0),r=group(n+'_rotor',0,0,0);mast.rotation.z=-lean;mast.add(r);root.add(mast);hang(r,hg,n+'_hub',FH[1]).scale.x=d;
    for(let i=0;i<3;i++){const k=group(`${n}_blade_${i+1}`,0,0,0);k.rotation.y=PI/2+d*i*2*PI/3;hang(k,bg,k.name+'_mesh',FH[1]).scale.x=d;r.add(k)}r.rotation.y=d*REST;return{node:r,name:n+'_rotor',axis:'y',diameter:18.29,speed:d*23.6,rest:d*REST}});
  // machine guns in the crew door and the window opposite, swung out and forward
  const gg=shape(doorGun),muzzle=new THREE.Object3D();for(const s of[1,-1]){const g=group(s>0?'window_gun_right':'window_gun_left',GUNPOS[0],GUNPOS[1],s*GUNPOS[2]);hang(g,gg,g.name+'_mesh',GUNPOS[1]);g.rotation.y=-s*1.05;root.add(g)}
  muzzle.position.set(GUNPOS[0]+.80*cos(1.05),GUNPOS[1]+.02,GUNPOS[2]+.80*sin(1.05));root.add(muzzle);
  for(const s of[1,-1])root.add(marking('UNITED STATES ARMY',-.05,2.61,2.5,.21,s,s+2),number('08776',-6.72,4.33,.46,.13,s,s+5));
  // where a load hangs from the middle hook, and the clear space inside
  const sling=new THREE.Object3D(),hold=new THREE.Object3D(),eye=new THREE.Object3D();sling.name='sling';sling.position.set(HOOKX[1],.27,0);hold.name='hold';hold.position.set(.1,FLOOR+.05,0);eye.position.set(6.02,2.34,.52);root.add(sling,hold,eye);
  return{root,skin:true,body,glazing:glass,moving,wheels,rotors,sling,hold:{node:hold,size:meta.hold},eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
