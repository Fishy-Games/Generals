// UH-60M Black Hawk transport helicopter. x forward, y up, z right, metres.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,CLOTH,bolts as rawBolts,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage,plate,wing} from '../../../core/airframe.js';

export const meta={
  id:'uh-60-black-hawk',name:'UH-60M Black Hawk',faction:'usa',kind:'aircraft',
  what:'Transport helicopter',place:70,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres: fuselage length and width, height to the top of the tail rotor, length with rotors turning
  size:{hull:15.26,width:2.36,height:5.13,overall:19.76},
  contact:[4.6,1.1],shelter:[0,0],dust:.08,gunLimits:[-35,25],
  view:{close:11.5,look:2.0,soft:1.8},
  sources:['https://www.globalsecurity.org/military/systems/aircraft/uh-60a-specs.htm','https://man.fas.org/dod-101/sys/ac/uh-60.htm','https://www.armyrecognition.com/military-products/air/helicopters/transport-helicopters/uh-60m-black-hawk'],
  known:['Painted black so it stands out on the desert map; the real aircraft is dark olive','Windows are dark from outside and clear from the pilot\'s seat','Rotor blades hang as if parked; they do not flex or change pitch yet','Door guns do not turn separately yet','Shapes between the published sizes are judged by eye','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:TAN,dark:TAN2,panel:PANEL}=PAINT.usaAir,{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT,{black:BLK}=CLOTH;
const {PI,sin,cos,abs,sign}=Math,mirror=(b,s)=>b.push(new THREE.Matrix4().makeScale(1,1,s)),bolts=(b,l,m=TAN2)=>rawBolts(b,l,m);
const V=(...a)=>new THREE.Vector3(...a);

// ---------- the skin: tail boom, cabin and nose in one, then the engine deck and one engine
const S=skin([
  {x:-6.10,y:1.70,up:.30,down:.24,w:.13},{x:-5.3,y:1.70,up:.36,down:.31,w:.22},{x:-4.4,y:1.67,up:.42,down:.40,w:.31,n:2.8},{x:-3,y:1.61,up:.50,down:.52,w:.43,n:3},{x:-1.6,y:1.52,up:.60,down:.72,w:.60,n:3.2},
  {x:-.6,y:1.38,up:.76,down:.98,w:.90,n:3.8},{x:.2,y:1.24,up:.89,down:.93,w:1.10,n:4.4},{x:1,y:1.20,up:.93,down:.90,w:1.18,n:4.8},{x:4.4,y:1.20,up:.93,down:.90,w:1.18,n:4.8},{x:5.2,y:1.18,up:.95,down:.88,w:1.13,n:4.8},
  {x:5.85,y:1.12,up:.98,down:.80,w:1.03,n:5},{x:6.72,y:.98,up:.45,down:.60,w:.84,n:4.6},{x:7.15,y:.92,up:.36,down:.46,w:.68,n:3.8},{x:7.45,y:.88,up:.25,down:.33,w:.50,n:3.2},{x:7.63,y:.85,up:.09,down:.14,w:.24,n:2.6}]);
const DECK=skin([{x:-2.1,y:1.95,up:.16,down:.1,w:.20},{x:-.9,y:1.98,up:.48,down:.2,w:.36,n:3},{x:.6,y:2.0,up:.83,down:.2,w:.50,n:3.2},{x:2.2,y:2.0,up:1.0,down:.2,w:.56,n:3.4},{x:3.7,y:2.0,up:.98,down:.2,w:.60,n:3.2},{x:4.5,y:2.0,up:.70,down:.2,w:.64,n:3.2},{x:5.15,y:2.0,up:.32,down:.2,w:.60,n:3},{x:5.55,y:2.0,up:.10,down:.2,w:.42,n:2.6}]);
const ENG=skin([{x:.25,y:0,up:.30,down:.30,w:.29,n:2.4},{x:.9,y:0,up:.35,down:.36,w:.34,n:2.7},{x:2.2,y:0,up:.36,down:.37,w:.35,n:2.8},{x:2.75,y:0,up:.31,down:.32,w:.31,n:2.3},{x:2.95,y:0,up:.27,down:.27,w:.27,n:2}]);
const EY=2.47,EZ=.80;
// angle on a skin at which the right side reaches a height
const ang=(s,x,y)=>{const o=s.at(x),t=(y-o.y)/(y>=o.y?o.up:o.down),c=Math.min(1,abs(t))**((y>=o.y?o.n:o.nb)/2);return y>=o.y?Math.acos(c):PI-Math.acos(c)};
const box=(x0,x1,y0,y1)=>({x0,x1,a0:ang(S,(x0+x1)/2,y1),a1:ang(S,(x0+x1)/2,y0)});
const DOOR=box(1.92,3.70,.50,1.90),GUNWIN=box(3.98,4.72,1.22,1.86);
// windows with glass in them
const PANES={windshield:{x0:5.98,x1:6.66,a0:.0012,a1:.70},side:{x0:5.32,x1:6.22,a0:.90,a1:1.50},quarter:{x0:6.30,x1:6.60,a0:.90,a1:1.40},chin:{x0:6.70,x1:7.10,a0:1.70,a1:2.42},brow:{x0:5.40,x1:5.80,a0:.20,a1:.62}};
const HOLES=[DOOR,GUNWIN,...Object.values(PANES)],inHole=(x,a)=>HOLES.some(h=>x>h.x0&&x<h.x1&&abs(a)>h.a0&&abs(a)<h.a1);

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
const rivets=(b,s,list,r=.0085)=>{for(const[x,a]of list){const m=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1,0,0),s.normal(x,a))).setPosition(s(x,a));b.push(m).lathe([[0,r],[.003,r*.75],[.0045,0]],5,TAN2).pop()}};
const seamX=(b,s,x,a0,a1,na=14)=>plate(b,s,[x-.010,x+.010],[a0,a1],.004,TAN2,{nx:1,na,bevel:.004}),seamA=(b,s,a,x0,x1,nx=14,w=.012)=>plate(b,s,[x0,x1],[a-w,a+w],.004,TAN2,{nx,na:1,bevel:.004});
// put something on the skin: y points out, x forward
const onSkin=(b,s,x,a,f,out=0)=>{const n=s.normal(x,a),t=V(1,0,0).addScaledVector(n,-n.x).normalize();b.push(new THREE.Matrix4().makeBasis(t,n,t.clone().cross(n)).setPosition(s(x,a,out)));f(b);b.pop()};
const handle=(b,s,x,a,l=.16,up=false)=>onSkin(b,s,x,a,b=>b.tube(up?[[0,0,-l/2],[0,.045,-l/2],[0,.045,l/2],[0,0,l/2]]:[[-l/2,0,0],[-l/2,.045,0],[l/2,.045,0],[l/2,0,0]],.009,TAN2,6));

function outer(b){
  fuselage(b,S,(x,a)=>inHole(x,a)?null:x>5.9&&x<7.1&&abs(a)<.72&&x>6.68?DARK:TAN,{nx:74,na:52,cuts:HOLES.flatMap(h=>[h.x0,h.x1]).concat(6.68),angles:HOLES.flatMap(h=>[h.a0,h.a1,-h.a0,-h.a1])});
  // seams and rivet rows
  for(const x of[-5.2,-4.3,-3.5,-2.6,-1.7,-.9,.15,.95,4.85,5.25]){for(const s of[1,-1]){seamX(b,S,x,s*.05,s*3.1,16);for(const d of[-.03,.03])rivets(b,S,Array.from({length:22},(_,i)=>[x+d,s*(.1+i*.138)]).filter(([X,a])=>!HOLES.some(h=>X>h.x0-.06&&X<h.x1+.06&&abs(a)>h.a0-.09&&abs(a)<h.a1+.09)))}}
  for(const s of[1,-1]){
    for(const a of[.80,1.57,2.36]){seamA(b,S,s*a,-5.2,.9,22);rivets(b,S,Array.from({length:50},(_,i)=>[-5.1+i*.12,s*(a+.045)]))}
    seamA(b,S,s*2.36,.95,5.2,16);rivets(b,S,Array.from({length:44},(_,i)=>[.98+i*.095,s*2.33]));rivets(b,S,Array.from({length:40},(_,i)=>[.98+i*.095,s*.78]));
    // door rails, the lower one under the door and the upper running aft over the fuel cell
    const top=DOOR.a0-.10,bot=DOOR.a1+.07;plate(b,S,[.10,3.78],[s*(top-.035),s*top],.040,TAN2,{nx:16,na:1,bevel:.008});plate(b,S,[.30,3.78],[s*bot,s*(bot+.045)],.034,TAN2,{nx:16,na:1,bevel:.008});
    frame(b,S,DOOR,.035,.012,TAN2,s);frame(b,S,GUNWIN,.035,.018,TAN2,s);for(const k in PANES)frame(b,S,PANES[k],k==='windshield'?.030:.024,.014,k==='chin'||k==='brow'?TAN2:DARK,s);
    // cockpit door outline, handle, hinges and step
    for(const x of[5.20,6.26])seamX(b,S,x,s*.86,s*2.30,8);seamA(b,S,s*2.30,5.2,6.26,5);seamA(b,S,s*.86,5.2,6.26,5);onSkin(b,S,5.34,s*1.66,b=>b.box(0,.012,0,.13,.024,.045,.006,DARK));for(const a of[1.60,2.10])onSkin(b,S,6.28,s*a,b=>b.box(0,.012,0,.09,.03,.07,.006,TAN2));
    // access panels, vents, fuel filler, formation lights
    for(const[x0,x1,a0,a1]of[[-.75,.0,1.05,1.40],[-.70,-.1,1.75,2.15],[-2.45,-1.85,1.1,1.45],[-3.35,-2.8,1.75,2.2],[-4.15,-3.7,1.1,1.5],[.30,.80,1.75,2.2],[4.95,5.15,1.75,2.15],[7.14,7.36,.95,1.6]]){plate(b,S,[x0,x1],[s*a0,s*a1],.007,TAN,{bevel:.009,nx:5,na:4});rivets(b,S,[0,.25,.5,.75,1].flatMap(t=>[a0+.03,a1-.03].map(a=>[x0+.03+(x1-x0-.06)*t,s*a])))}
    plate(b,S,[-1.50,-1.05],[s*1.15,s*1.42],.008,HOLE,{nx:4,na:2});for(let i=0;i<7;i++)plate(b,S,[-1.48+i*.064,-1.45+i*.064],[s*1.16,s*1.41],.020,TAN2,{nx:1,na:3,bevel:.005});
    onSkin(b,S,.55,s*1.42,b=>b.post(0,0,0,.075,.018,TAN2,20,.005).box(0,.022,0,.09,.012,.020,.003,TAN2));for(const[x,a]of[[-3.9,1.95],[1.3,1.50]])plate(b,S,[x,x+.34],[s*a,s*(a+.06)],.010,WHT,{nx:3,na:1,bevel:.005});
    // footholds up to the engine deck, hand rails
    for(const[x,a]of[[1.25,1.05],[1.25,1.50],[1.25,1.90]]){plate(b,S,[x,x+.17],[s*a,s*(a+.075)],.004,HOLE,{nx:2,na:1});plate(b,S,[x-.015,x+.185],[s*(a-.014),s*a],.020,TAN2,{nx:2,na:1,bevel:.004})}
    for(const[x,a,u]of[[4.88,1.35,1],[1.60,.95,0],[.9,.62,0],[2.4,.62,0],[3.6,.62,0]])handle(b,S,x,s*a,.22,u);
    // wire cutters, pitot tubes, nose fittings
    b.tube([[6.90,1.42,s*.42],[6.92,1.55,s*.42],[7.0,1.60,s*.42],[7.42,1.60,s*.42]],.014,DARK,7);b.at(7.42,1.60,s*.42).lathe([[0,.014],[.05,.010],[.05,0]],10,STEEL).pop();
    b.at(7.05,.62,s*.40,0,0,-.35).box(0,-.14,0,.05,.22,.03,.006,DARK).pop();
    onSkin(b,S,7.36,s*1.0,b=>b.post(0,0,0,.055,.02,DARK,18,.005).post(0,.02,0,.042,.012,WHT,18,.004));
    // side marker lights, radar warning bulges
    onSkin(b,S,4.86,s*2.05,b=>b.box(0,.02,0,.12,.04,.06,.012,s>0?GLASS:RED));for(const[x,a]of[[7.30,1.75],[-5.15,1.72]])onSkin(b,S,x,s*a,b=>b.at(0,0,0,0,0,PI/2).lathe([[0,.060],[.03,.058],[.065,.04],[.075,0]],16,DARK).pop());
    // seat rail bulge and hydraulic bay at the belly
    plate(b,S,[1.2,4.6],[s*2.62,s*2.80],.030,TAN2,{nx:12,na:2,bevel:.02})}
  // belly: cargo hook, aerials, landing light, drains
  b.box(3.08,.245,0,.42,.10,.34,.02,TAN2);b.at(3.08,.18,0,PI/2,0,0).geo(new THREE.TorusGeometry(.055,.016,8,18),STEEL).pop();
  onSkin(b,S,5.55,PI,b=>b.post(0,0,0,.13,.05,TAN2,24,.01).post(0,.05,0,.10,.018,WHT,24,.006));for(const x of[.2,-1.2])wing(b,[{le:[x,S(x,PI).y+.01,0],chord:.26,thick:.03},{le:[x-.12,S(x,PI).y-.26,0],chord:.12,thick:.016}],TAN2,{up:[0,0,1],n:5});
  b.tube([[-1.9,.86,.2],[-1.9,.76,.2],[-4.0,1.12,.12],[-4.0,1.24,.12]],.008,DARK,5,14);
  // nose: avionics door split, wipers, air probe, roof wire cutter
  seamX(b,S,6.80,-.8,.8,10);for(const s of[1,-1]){rivets(b,S,Array.from({length:7},(_,i)=>[6.88+i*.085,s*.47]));const p=S(6.70,s*.25,.02),q=S(6.12,s*.52,.028);b.bar(p.toArray(),q.toArray(),.008,BLK,6);b.at(...S(6.72,s*.25,.012).toArray()).post(0,-.01,0,.030,.035,DARK,12,.006).pop()}
  b.loft([[5.88,2.05,-.018],[5.88,2.05,.018],[5.62,2.05,.018],[5.62,2.05,-.018]],[[5.98,2.42,-.010],[5.98,2.42,.010],[5.90,2.44,.010],[5.90,2.44,-.010]],.006,DARK);
  // engine deck
  fuselage(b,DECK,TAN,{nx:44,na:40});for(const x of[4.6,3.75,2.0,.9,-.3])seamX(b,DECK,x,-1.5,1.5,18);
  for(const s of[1,-1]){seamA(b,DECK,s*.52,-.9,4.6,20);rivets(b,DECK,Array.from({length:40},(_,i)=>[-.8+i*.135,s*.58]));plate(b,DECK,[3.9,4.45],[s*.75,s*1.25],.012,HOLE,{nx:4,na:3});for(let i=0;i<8;i++)plate(b,DECK,[3.92+i*.067,3.955+i*.067],[s*.76,s*1.24],.028,TAN2,{nx:1,na:4,bevel:.006});
    plate(b,DECK,[-.75,-.35],[s*.7,s*1.2],.010,HOLE,{nx:4,na:3});for(let i=0;i<6;i++)plate(b,DECK,[-.74+i*.066,-.705+i*.066],[s*.71,s*1.19],.022,TAN2,{nx:1,na:3,bevel:.005});
    for(const x of[4.1,2.9,1.4])handle(b,DECK,x,s*.40,.20);for(const x of[4.2,1.5])onSkin(b,DECK,x,s*.62,b=>b.box(0,.008,0,.07,.016,.035,.004,DARK));
    // engine, intake, cowling and suppressor
    b.at(0,EY,s*EZ);fuselage(b,ENG,TAN,{nx:18,na:36,open:true});for(const x of[2.62,1.75,.95])seamX(b,ENG,x,-3.1,3.1,28);for(const a of[.55,-.55,2.5,-2.5])seamA(b,ENG,a,.35,2.62,8,.02);for(const a of[.62,-.62,1.57*s])rivets(b,ENG,Array.from({length:18},(_,i)=>[.4+i*.125,a]));
    b.at(2.95,0,0).lathe([[0,.27],[.05,.262],[.075,.245],[.06,.225],[-.10,.20],[-.30,.185]],36,TAN,[TAN2,TAN2,TAN2,DARK,DARK]).lathe([[-.28,.19],[-.28,0]],28,HOLE).lathe([[-.29,.10],[-.10,.085],[.02,.035],[.04,0]],24,DARK).pop();for(let i=0;i<6;i++)b.at(2.80,0,0,i/6*6.283,0,0).box(0,.145,0,.10,.11,.010,.003,DARK).pop();
    for(const[x,a]of[[2.2,1.0],[1.3,1.0],[2.2,2.1],[1.3,2.1]])onSkin(b,ENG,x,s*a,b=>b.box(0,.008,0,.10,.018,.04,.005,DARK));
    plate(b,ENG,[1.25,1.70],[s*1.25,s*1.75],.010,HOLE,{nx:4,na:3});for(let i=0;i<6;i++)plate(b,ENG,[1.27+i*.073,1.305+i*.073],[s*1.26,s*1.74],.022,TAN2,{nx:1,na:3,bevel:.005});
    // suppressor box: cooling scoop above, slotted outlet turned outwards
    const X=s>0?1:-1,Q=(x,y0,y1,z0,z1)=>[[x,y0,X*z0],[x,y1,X*z0],[x,y1,X*z1],[x,y0,X*z1]];
    b.loft(Q(.42,-.31,.31,-.26,.30),Q(-.10,-.36,.37,-.27,.34),.03,TAN);b.loft(Q(-.10,-.36,.37,-.27,.34),Q(-1.02,-.24,.33,-.22,.37),.03,TAN2);b.loft(Q(.30,.28,.44,-.15,.17),Q(-.62,.28,.40,-.13,.15),.02,TAN);b.box(.308,.36,X*.01,.012,.12,.26,.004,HOLE);
    b.box(-1.03,.045,X*.075,.02,.44,.46,.006,HOLE);for(let i=0;i<8;i++)b.at(-1.045,-.15+i*.056,X*.075,0,0,-.5).box(0,0,0,.055,.008,.46,.002,DARK).pop();b.box(-.56,.02,X*.372,.66,.36,.012,.004,HOLE);for(let i=0;i<10;i++)b.at(-.85+i*.065,.02,X*.380,0,X*.6,0).box(0,0,0,.06,.36,.008,.002,DARK).pop();
    for(const x of[.35,-.04,-.95])for(const y of[-.26,.27])b.box(x,y,X*.345,.05,.05,.02,.005,TAN2);b.pop();
    // sloped fillet between engine and deck
    b.loft([[2.55,2.06,s*.50],[2.55,2.06,s*1.02],[-.2,2.05,s*.92],[-.2,2.05,s*.40]],[[2.40,2.24,s*.52],[2.40,2.24,s*.95],[-.1,2.24,s*.86],[-.1,2.24,s*.42]],.015,TAN2)}
  // auxiliary exhaust, beacon, aerials, satellite dome
  b.at(-.55,2.36,.30,0,-.9,.1).lathe([[0,.060],[.20,.066],[.21,.060],[.20,.052],[.02,.05],[.02,0]],18,DARK,[,,,HOLE,HOLE]).pop();
  onSkin(b,DECK,-1.25,0,b=>b.post(0,-.01,0,.06,.03,DARK,18,.005).at(0,.02,0,0,0,PI/2).lathe([[0,.045],[.05,.04],[.075,.02],[.08,0]],16,RED).pop());onSkin(b,DECK,.35,0,b=>b.at(0,-.01,0,0,0,PI/2).lathe([[0,.17],[.05,.17],[.10,.14],[.13,.08],[.14,0]],24,TAN2).pop());
  onSkin(b,S,-2.4,0,b=>{b.post(0,0,0,.09,.03,DARK,18,.006)});wing(b,[{le:[-2.25,2.10,0],chord:.34,thick:.035},{le:[-2.42,2.50,0],chord:.17,thick:.02}],TAN2,{up:[0,0,1],n:5});b.tube([[-3.4,2.10,0],[-3.42,2.6,0],[-3.50,3.1,0]],.008,DARK,5,8);
  // drive shaft cover along the boom
  b.loft([[-1.7,2.09,-.10],[-1.7,2.09,.10],[-5.2,2.03,.07],[-5.2,2.03,-.07]],[[-1.75,2.20,-.06],[-1.75,2.20,.06],[-5.15,2.12,.045],[-5.15,2.12,-.045]],.015,TAN);for(let i=0;i<6;i++){const x=-2.1-i*.55;b.box(x,2.155-(i*.55+.4)*.022,0,.025,.115,.20,.005,TAN2)}
  tail(b)}

const FIN=[[1.42,-4.85,1.95,.24],[2.0,-5.22,1.75,.30],[2.8,-5.80,1.40,.28],[3.45,-6.28,1.20,.28],[3.95,-6.62,1.01,.20]];
const TR=[-6.825,3.556,.56],CANT=20*PI/180;
function tail(b){
  wing(b,FIN.map(([y,x,c,t])=>({le:[x,y,0],chord:c,thick:t})),TAN,{up:[0,0,1],n:12});
  const at=y=>{let i=0;while(i<FIN.length-2&&y>FIN[i+1][0])i++;const A=FIN[i],B=FIN[i+1],t=(y-A[0])/(B[0]-A[0]);return[1,2,3].map(k=>A[k]+(B[k]-A[k])*t)};
  // gearbox housings: lower bend, top box and its shaft
  b.at(-5.32,2.05,0,0,0,2.18).lathe([[-.35,0],[-.33,.10],[-.15,.17],[.2,.18],[.6,.14],[1.2,.11],[1.6,.13],[1.9,.16],[2.1,.12],[2.14,0]],24,TAN).pop();
  b.push(new THREE.Matrix4().makeTranslation(TR[0],TR[1],0)).push(new THREE.Matrix4().makeRotationX(-CANT)).at(0,0,0,0,-PI/2,0);b.lathe([[-.22,0],[-.20,.16],[-.05,.22],[.12,.21],[.24,.15],[.40,.10],[.42,.085],[.52,.08],[.52,0]],28,TAN2);for(let i=0;i<10;i++){const a=i/10*6.283;b.at(.12,cos(a)*.185,sin(a)*.185).cyl(0,.03,.014,STEEL,6,.004).pop()}b.pop().pop().pop();
  for(const s of[1,-1]){for(const y of[2.2,2.75,3.3]){const[x,c,t]=at(y);b.box(x-c*.45,y,s*t*.485,c*.72,.012,.012,.003,TAN2)}
    for(const y of[2.45,3.0]){const[x,c,t]=at(y);b.box(x-c*.42,y,s*(t*.49),c*.30,.30,.014,.005,TAN);for(const u of[-.12,.12])for(const v of[-.12,.12])b.at(x-c*.42+u*c,y+v,s*(t*.49+.006),s*PI/2,0,0).post(0,0,0,.010,.008,TAN2,6,.002).pop()}
    // climbing steps on the left
    if(s<0)for(const y of[2.10,2.42,2.74,3.06,3.38]){const[x,c,t]=at(y);b.tube([[x-c*.18,y,s*t*.4],[x-c*.18,y,s*(t*.5+.09)],[x-c*.18-.15,y,s*(t*.5+.09)],[x-c*.18-.15,y,s*t*.42]],.010,TAN2,6)}
    b.box(-7.45,3.72,s*.05,.10,.05,.03,.008,s>0?WHT:RED)}
  b.at(-7.16,3.985,0).post(0,-.03,0,.05,.05,DARK,16,.006).at(0,.02,0,0,0,PI/2).lathe([[0,.04],[.05,.035],[.07,0]],14,RED).pop().pop();b.tube([[-6.75,3.95,0],[-6.8,4.05,0],[-7.0,4.45,0]],.007,DARK,5,6);
  // hinge blocks for the stabilator
  for(const s of[-1,1])b.box(-6.12,1.72,s*.17,.34,.16,.07,.02,TAN2);b.box(-5.95,1.72,0,.6,.30,.24,.04,TAN2)}

// ---------- inside
const FLOOR=.545;
function troopSeat(b,x,z,f){ // faces +x when f is 1. Canvas on a tube frame
  b.at(x,FLOOR,z,0,f>0?0:PI,0);for(const s of[-.22,.22])b.tube([[.20,0,s],[.20,.40,s],[-.18,.42,s],[-.24,1.20,s]],.012,STEEL,5,8).bar([-.18,0,s],[-.18,.42,s],.011,STEEL,5);
  b.box(.01,.43,0,.42,.035,.43,.012,OLV);b.at(-.215,.83,0,0,0,.075).box(0,0,0,.03,.66,.43,.010,OLV).pop();for(const s of[-.10,.10]){b.tube([[-.20,1.10,s],[-.165,.95,s],[-.15,.60,s],[-.02,.47,s*.7]],.010,STRAP,4,8)}b.box(-.06,.462,0,.09,.018,.07,.004,DARK);b.pop()}
function pilotSeat(b,z){
  b.at(5.18,FLOOR+.08,z);for(const s of[-.19,.19])b.box(.02,.10,s,.55,.05,.035,.008,STEEL);b.box(.03,.27,0,.50,.11,.46,.03,OLV);b.at(-.23,.63,0,0,0,.16).box(0,0,0,.09,.80,.46,.03,OLV).box(-.055,.02,0,.03,.86,.54,.012,DARK).box(.01,.50,0,.09,.22,.28,.03,OLV).pop();
  for(const s of[-1,1]){b.loft([[.10,.30,s*.265],[-.30,.30,s*.265],[-.30,.30,s*.285],[.10,.30,s*.285]],[[-.12,.98,s*.265],[-.40,.98,s*.265],[-.40,.98,s*.285],[-.12,.98,s*.285]],.006,DARK);b.tube([[-.24,1.02,s*.09],[-.155,.80,s*.10],[-.13,.50,s*.09],[.02,.35,s*.04]],.014,STRAP,5,10)}b.pop()}
function inside(b){
  liner(b,.95,7.16,x=>x>4.7?DARK:PANEL);
  // floor, with tie-down rings; ceiling; aft and mid bulkheads
  b.box(3.0,FLOOR-.02,0,4.2,.04,2.18,.006,DARK);b.box(5.65,FLOOR,0,1.6,.04,1.56,.006,DARK);for(let x=1.4;x<4.8;x+=.55)for(const z of[-.75,-.25,.25,.75])b.at(x,FLOOR+.004,z).post(0,0,0,.034,.006,STEEL,10,.002).pop();
  b.box(2.85,1.965,0,3.7,.03,1.9,.006,CAN2);for(const x of[1.5,2.4,3.3,4.2])b.box(x,1.94,0,.06,.06,1.9,.012,PANEL);for(const z of[-.35,.35]){b.bar([1.2,1.90,z],[4.6,1.90,z],.018,DARK);b.tube([[1.1,1.86,z*1.5],[2.8,1.88,z*1.5],[4.6,1.86,z*1.5]],.011,BLK,5,8)}
  b.box(1.12,1.22,0,.04,1.45,2.20,.008,CAN2);for(let i=-3;i<=3;i++)b.box(1.15,1.24,i*.29,.02,1.40,.02,.004,PANEL);for(let j=0;j<5;j++)b.box(1.15,.68+j*.28,0,.02,.02,2.1,.004,PANEL);
  for(const s of[-1,1])b.box(4.80,1.25,s*.72,.05,1.36,.66,.012,PANEL);b.box(4.80,1.86,0,.05,.16,.9,.012,PANEL);
  // two rows back to back and one against the aft wall
  for(const z of[-.72,-.24,.24,.72]){troopSeat(b,1.50,z,1);troopSeat(b,2.95,z,-1);troopSeat(b,3.40,z,1)}
  for(const s of[-1,1]){b.box(4.62,FLOOR+.2,s*.95,.30,.38,.24,.02,OLV);b.at(4.55,1.0,s*1.02).post(0,0,0,.07,.36,RED,14,.02).pop()}
  // rappel bars across the doors
  for(const s of[-1,1]){b.bar([1.98,1.86,s*1.02],[3.66,1.86,s*1.02],.020,STEEL,8);for(const x of[2.3,2.8,3.3])b.at(x,1.83,s*1.02,0,0,0).geo(new THREE.TorusGeometry(.034,.009,6,14),STEEL).pop()}
  // cockpit: glareshield, panel with four screens, consoles, controls
  b.at(.11,.055,0);b.loft([[6.10,1.30,-.78],[6.10,1.30,.78],[6.50,1.31,.70],[6.50,1.31,-.70]],[[6.08,1.355,-.76],[6.08,1.355,.76],[6.52,1.35,.68],[6.52,1.35,-.68]],.014,BLK);
  b.loft([[6.12,1.31,-.75],[6.12,1.31,.75],[6.22,.86,.72],[6.22,.86,-.72]],[[6.20,1.31,-.75],[6.20,1.31,.75],[6.32,.86,.72],[6.32,.86,-.72]],.01,DARK);
  for(const z of[-.60,-.34,.34,.60]){b.at(6.135,1.15,z,0,0,.21).box(-.006,0,0,.02,.22,.225,.008,BLK).box(-.018,.004,0,.006,.165,.17,.002,GLASS);for(const k of[-.075,-.025,.025,.075])b.box(-.018,-.095,k,.008,.012,.025,.002,DARK);b.pop()}
  b.at(6.13,1.17,0,0,0,.21);b.box(-.006,0,0,.02,.20,.30,.006,BLK);for(const[y,z]of[[.05,-.08],[.05,.08],[-.05,-.08],[-.05,.08]])b.at(-.018,y,z,0,PI,0).cyl(0,.012,.036,STEEL,16,.003).cyl(.010,.014,.030,GLASS,16,.001).pop();b.pop();
  for(const z of[-.45,.45])b.box(6.22,1.375,z,.16,.02,.34,.006,DARK);b.box(6.20,1.39,0,.12,.06,.16,.012,BLK).box(6.138,1.39,0,.006,.04,.12,.002,GLASS);b.pop();
  b.loft([[6.15,.60,-.17],[6.15,.60,.17],[5.05,.60,.17],[5.05,.60,-.17]],[[6.10,1.02,-.17],[6.10,1.02,.17],[5.05,.84,.17],[5.05,.84,-.17]],.012,DARK);for(let i=0;i<7;i++)for(const z of[-.08,.08]){const x=5.18+i*.13;b.at(x,.862+(x-5.05)*.171,z,0,0,.17).box(0,0,0,.11,.014,.13,.004,BLK).box(.02,.012,.03,.02,.012,.02,.003,STEEL).box(-.02,.012,-.03,.02,.012,.02,.003,WHT).pop()}
  b.box(5.62,2.005,0,.62,.07,.40,.012,DARK);for(let i=0;i<5;i++)for(const z of[-.12,-.04,.04,.12])b.box(5.40+i*.11,1.962,z,.05,.02,.03,.004,i%2?STEEL:BLK);
  for(const z of[-.50,.50]){b.tube([[5.68,FLOOR,z],[5.74,.82,z],[5.62,1.05,z],[5.64,1.16,z]],.016,BLK,7,12);b.at(5.64,1.20,z,0,0,-.1).box(0,0,0,.045,.13,.045,.014,BLK).box(-.03,.045,0,.02,.02,.02,.004,RED).pop();b.tube([[5.05,.66,z-.32],[5.40,.86,z-.32],[5.50,.92,z-.32]],.015,BLK,6,8);b.at(5.53,.94,z-.32,0,0,.5).cyl(-.05,.07,.024,BLK,12,.006).pop();for(const k of[-.11,.11])b.at(6.10,.70,z+k,0,0,-.4).box(0,0,0,.03,.15,.09,.008,STEEL).pop();pilotSeat(b,z)}
  // standby compass on the centre post, mirrors of the overhead grab handles
  b.at(6.18,1.80,0).box(0,0,0,.07,.07,.08,.014,BLK).box(-.036,0,0,.004,.045,.055,.002,GLASS).pop()}

function glazing(b){for(const s of[1,-1])for(const k in PANES){const h=PANES[k];plate(b,S,[h.x0,h.x1],[s*h.a0,s*h.a1],.004,GLASS,{nx:8,na:8,bevel:.006,base:-.02})}}

// ---------- separate parts
function door(b){ // drawn shut on the right side; the unit slides it aft
  const h=DOOR;plate(b,S,[h.x0-.02,h.x1+.02],[h.a0-.05,h.a1+.05],.060,TAN,{nx:10,na:14,bevel:.016,base:.012});
  for(const x of[h.x0+.10,h.x0+.92]){const w={x0:x,x1:x+.74,a0:h.a0+.10,a1:1.52};plate(b,S,[w.x0,w.x1],[w.a0,w.a1],.066,GLASS,{nx:5,na:6,bevel:.008,base:.05});frame(b,S,w,.032,.076,TAN2,1)}
  for(const a of[1.72,2.02])plate(b,S,[h.x0+.1,h.x1-.1],[a,a+.05],.074,TAN2,{nx:8,na:1,bevel:.010,base:.05});onSkin(b,S,h.x1-.12,1.62,b=>b.box(0,.074,0,.16,.03,.05,.008,DARK));for(const x of[h.x0+.15,h.x1-.15])for(const a of[h.a0-.07,h.a1+.07])onSkin(b,S,x,a,b=>b.box(0,.045,0,.14,.05,.05,.010,STEEL));
  // inner face, so the back of the door is not see-through
  plate(b,S,[h.x0-.02,h.x1+.02],[h.a0-.05,h.a1+.05],.061,TAN,{nx:2,na:2,bevel:.016,base:.05});const g=(x,a)=>S(x,a,.014),n=8;for(let i=0;i<n;i++){const a=h.a0-.05+(h.a1-h.a0+.1)*i/n,A=h.a0-.05+(h.a1-h.a0+.1)*(i+1)/n,q=[g(h.x0,a),g(h.x1,a),g(h.x1,A),g(h.x0,A)],k=[a,a,A,A].map(v=>S.normal(h.x0,v).negate());b.fan(q,k,PANEL,0)}}
function mainWheel(b,r,w){b.at(0,r,0,0,-PI/2,0);b.lathe([[-w/2,r*.56],[-w/2,r*.80],[-w*.42,r*.93],[-w*.22,r],[w*.22,r],[w*.42,r*.93],[w/2,r*.80],[w/2,r*.56]],36,RUB);for(const x of[-.05,0,.05])b.lathe([[x*w*4-.006,r+.001],[x*w*4-.004,r+.004],[x*w*4+.004,r+.004],[x*w*4+.006,r+.001]],36,RUB);
  for(const s of[-1,1])b.lathe([[s*w*.44,r*.58],[s*w*.40,r*.52],[s*w*.22,r*.44],[s*w*.26,r*.22],[s*w*.46,r*.20],[s*w*.48,0]],28,TAN2);for(let i=0;i<8;i++){const a=i/8*6.283;b.at(w*.24,cos(a)*r*.36,sin(a)*r*.36).cyl(0,.02,.010,STEEL,6,.003).pop()}b.pop()}
const MW=[4.78,.33,1.33],TW=[-4.05,.20];
function gear(b){ // struts, beams and brackets for all three wheels
  for(const s of[-1,1]){mirror(b,s);const[x,y,z]=MW;
    // streamlined stub on the cabin side, drag beam forward to the axle, shock strut down
    b.loft([[4.44,.58,1.10],[3.62,.56,1.10],[3.58,.98,1.12],[4.42,1.06,1.12]],[[4.34,.64,1.29],[4.02,.64,1.27],[4.02,.86,1.27],[4.32,.92,1.29]],.022,TAN);bolts(b,[[4.10,.70,1.268,PI/2],[4.10,.82,1.268,PI/2],[4.26,.70,1.275,PI/2],[4.26,.84,1.275,PI/2]]);
    b.loft([[4.15,.60,1.16],[4.15,.60,1.30],[4.15,.76,1.30],[4.15,.76,1.16]],[[4.72,.27,1.12],[4.72,.27,1.20],[4.72,.40,1.20],[4.72,.40,1.12]],.022,TAN2);
    b.at(x,y,1.05,0,-PI/2,0).cyl(0,.32,.045,STEEL,18,.006).pop();b.bar([x-.03,y+.02,1.14],[4.52,1.02,1.17],.052,TAN2,14);b.bar([4.66,.64,1.155],[4.50,1.12,1.175],.068,TAN,16);b.bar([x-.03,y+.05,1.14],[4.64,.72,1.157],.036,STEEL,14);
    b.at(4.49,1.14,1.17,PI/2,0,0).cyl(-.07,.07,.075,TAN2,16,.01).pop();b.tube([[x-.08,.42,1.15],[4.60,.55,1.24],[4.45,.80,1.25],[4.35,.92,1.24]],.009,BLK,5,10);
    // tread plate on the beam, tie-down ring
    b.at(4.42,.605,1.24,0,0,-.55).box(0,.02,0,.34,.02,.14,.005,DARK).pop();b.at(x+.05,.20,1.14).geo(new THREE.TorusGeometry(.035,.009,6,14),STEEL).pop();b.pop()}
  // tail wheel: fork, trailing arm and shock strut
  const[x,y]=TW,top=S(x+.35,PI).y;for(const s of[-1,1]){b.loft([[x-.03,y-.04,s*.085],[x+.05,y-.04,s*.085],[x+.05,y-.04,s*.110],[x-.03,y-.04,s*.110]],[[x+.02,y+.30,s*.07],[x+.13,y+.30,s*.07],[x+.13,y+.30,s*.105],[x+.02,y+.30,s*.105]],.008,TAN2)}
  b.box(x+.08,y+.32,0,.15,.07,.23,.02,TAN2);b.post(x+.08,y+.34,0,.045,.12,STEEL,16,.006);b.loft([[x+.02,y+.44,-.07],[x+.14,y+.44,-.07],[x+.14,y+.44,.07],[x+.02,y+.44,.07]],[[x+.62,top+.02,-.09],[x+.80,top+.02,-.09],[x+.80,top+.02,.09],[x+.62,top+.02,.09]],.02,TAN2);
  b.bar([x+.06,y+.46,0],[x+.10,S(x+.1,PI).y+.05,0],.050,TAN,14);b.bar([x+.06,y+.42,0],[x+.085,y+.80,0],.032,STEEL,12);b.at(x,y,-.12,0,-PI/2,0).cyl(0,.24,.022,STEEL,12,.004).pop()}
const STAB=[-6.12,1.72];
function stabilator(b){const[x,y]=STAB;for(const s of[1,-1]){wing(b,[[.10,.16,.96,.13],[.35,.18,.98,.14],[1.2,.13,.92,.12],[2.12,.06,.82,.09],[2.19,.0,.72,.05]].map(([z,l,c,t])=>({le:[x+l,y,s*z],chord:c,thick:t})),TAN,{n:10});
    for(const z of[.75,1.45]){b.box(x-.30,y+.064-z*.008,s*z,.80,.008,.014,.003,TAN2);b.box(x-.30,y-.064+z*.008,s*z,.80,.008,.014,.003,TAN2)}b.box(x-.56,y+.052,s*1.1,.012,.008,1.9,.003,TAN2);b.box(x-.25,y,s*2.19,.18,.03,.02,.006,s>0?GLASS:RED);for(const q of[-.2,-.6])b.tube([[x+q,y,s*2.17],[x+q-.18,y,s*2.24]],.005,DARK,4,2)}
  b.at(x,y,-.13,0,-PI/2,0).cyl(0,.26,.08,TAN2,20,.012).pop()}

// ---------- rotors. Shapes are drawn at their true height, then hung from the shaft
const HUB=[3.08,3.50],LEAN=3*PI/180;
function blade(b){ // along +z from the hub
  const y=HUB[1],d=r=>-.30*((r-.9)/7.28)**2*(r>.9),q=r=>({le:[.17,y+d(r),r],chord:.53,thick:.062-.002*r,twist:.10-.018*r});
  wing(b,[.98,1.35].map((r,i)=>({le:[i?.17:.10,y,r],chord:i?.53:.24,thick:i?.062:.09,twist:.08})).concat([2,3,4,5,6,7,7.55].map(q),[{le:[.13,y+d(7.8)-.01,7.82],chord:.50,thick:.042,twist:-.04},{le:[-.01,y+d(8.1)-.04,8.10],chord:.40,thick:.028,twist:-.05},{le:[-.09,y+d(8.18)-.055,8.18],chord:.29,thick:.016,twist:-.05}]),(u,t)=>t<.03&&u>.15?STEEL:u>.90&&u<.935?CANV:DARK,{n:9});
  for(const r of[3.6,5.9])b.box(-.365,y+d(r)-.002,r,.05,.010,.30,.003,DARK);b.box(.0,y,.93,.17,.10,.20,.02,STEEL);for(const x of[-.05,.05])b.post(x,y-.075,.95,.024,.15,STEEL,10,.004);
  // arm, bearing, damper and pitch horn
  b.at(0,y,.26,0,-PI/2,0).lathe([[0,.10],[.05,.13],[.16,.135],[.20,.10],[.40,.085],[.58,.08],[.60,.06]],20,DARK,[STEEL,STEEL]).pop();b.bar([.17,y+.02,.22],[.17,y+.01,.80],.040,STEEL,12);b.bar([.17,y+.015,.44],[.17,y+.01,.82],.056,DARK,12);b.box(.10,y,.80,.18,.06,.07,.012,STEEL);
  b.box(-.13,y-.03,.60,.16,.05,.09,.012,STEEL);b.bar([-.20,y-.03,.60],[-.19,y-.36,.33],.016,STEEL,8);for(const p of[[-.20,y-.04,.60],[-.19,y-.35,.335]])b.geo(new THREE.SphereGeometry(.028,10,8).translate(...p),STEEL)}
function hub(b){const y=HUB[1];b.at(0,0,0);
  b.post(0,y-.62,0,.085,.56,STEEL,24,.006);b.post(0,y-.44,0,.27,.045,DARK,32,.01);b.post(0,y-.385,0,.30,.05,STEEL,32,.01);for(let i=0;i<4;i++){const a=i*PI/2+.5;b.at(0,y-.36,0,0,a,0).box(.29,0,0,.12,.06,.07,.01,STEEL).pop()}
  b.at(0,y,0,0,0,PI/2).lathe([[-.10,0],[-.10,.20],[-.06,.30],[.05,.31],[.10,.24],[.12,.14],[.12,0]],32,DARK).pop();for(let i=0;i<4;i++)b.at(0,y,0,0,i*PI/2,0).box(0,0,.27,.20,.15,.20,.03,STEEL).pop();
  // vibration absorber on top: four arms with swinging weights
  b.post(0,y+.10,0,.10,.10,STEEL,20,.01);for(let i=0;i<4;i++)b.at(0,y+.215,0,0,i*PI/2+PI/4,0).loft([[-.07,-.014,.06],[.07,-.014,.06],[.035,-.014,.40],[-.035,-.014,.40]],[[-.07,.014,.06],[.07,.014,.06],[.035,.014,.40],[-.035,.014,.40]],.005,TAN2).post(0,-.045,.39,.062,.09,STEEL,18,.008).pop();b.post(0,y+.20,0,.115,.05,TAN2,24,.01);for(let i=0;i<8;i++){const a=i/8*6.283;b.post(cos(a)*.085,y+.25,sin(a)*.085,.011,.012,STEEL,6,.003)}b.pop()}
function tailBlade(b){ // along +y, chord across x, drawn round the hub height
  const y=TR[1];wing(b,[[.12,.10,.035],[.34,.12,.034],[.50,.155,.034],[1.0,.155,.028],[1.55,.155,.022],[1.65,.13,.014],[1.675,.08,.008]].map(([r,l,t])=>({le:[l,y+r,0],chord:l*2-.0,thick:t})),(u,t)=>t<.03?STEEL:u>.86?CANV:DARK,{up:[0,0,1],n:7});b.box(-.12,y+.26,.045,.05,.12,.05,.008,STEEL);b.bar([-.12,y+.26,.05],[-.10,y+.10,.10],.010,STEEL,6)}
function tailHub(b){const y=TR[1];b.at(0,y,0,0,-PI/2,0).lathe([[-.10,0],[-.10,.075],[-.04,.075],[-.04,.17],[.03,.17],[.04,.11],[.10,.10],[.13,.05],[.13,0]],24,STEEL).pop();b.box(0,y,-.004,.15,.44,.045,.01,DARK);b.box(0,y,.022,.44,.15,.045,.01,DARK);for(let i=0;i<8;i++){const a=i/8*6.283;b.at(cos(a)*.135,y+sin(a)*.135,.03,PI/2,0,0).post(0,0,0,.012,.014,STEEL,6,.003).pop()}}

const GUNPOS=[4.36,1.30,1.16];
function doorGun(b){ // 7.62 mm machine gun on its window mount, drawn pointing along +x at its pivot
  const[,y]=GUNPOS;b.bar([-.02,y-.30,0],[-.02,y-.06,0],.024,STEEL,10);b.box(-.02,y-.055,0,.14,.05,.09,.010,DARK);b.box(-.05,y+.02,0,.42,.09,.065,.010,GUNM);b.box(-.06,y+.072,0,.26,.020,.06,.005,GUNM);b.at(.15,y+.025,0).lathe([[0,.018],[.02,.020],[.52,.013],[.525,.021],[.60,.021],[.60,.009],[.54,.009],[.54,0]],14,GUNM,[,,,,,HOLE,HOLE]).pop();b.at(.16,y-.012,0).cyl(0,.30,.010,GUNM,10,.002).pop();b.box(.30,y+.065,0,.012,.05,.006,.002,GUNM);
  for(const s of[-1,1]){b.bar([-.26,y+.02,s*.03],[-.34,y+.05,s*.06],.010,GUNM,6);b.at(-.36,y+.05,s*.065).box(0,0,0,.03,.12,.028,.008,BLK).pop()}b.box(-.04,y-.09,.13,.24,.20,.13,.012,OLV);for(let i=0;i<7;i++)b.at(-.03,y+.02+.012*sin(i*1.1),.045+i*.017).cyl(-.03,.035,.0065,BRASS,7,.002).pop()}

// text that follows the skin. yc: height of its middle; side: 1 right, -1 left
function marking(text,xc,yc,w,h,side,seed){
  const d=decal((g,W,H)=>{g.fillStyle='#8f918a';g.font=`700 ${H*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2)},w,h,text.length>8?1024:256,seed),g=new THREE.PlaneGeometry(w,h,14,4),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const x=xc+side*p.getX(i),a=side*ang(S,x,yc+p.getY(i)),q=S(x,a,.0065),m=S.normal(x,a);p.setXYZ(i,q.x,q.y,q.z);n.setXYZ(i,m.x,m.y,m.z)}d.geometry=g;return d}

export function build(){
  const mat=skinMat(meta,Object.values(PAINT.usaAir)),root=new THREE.Group(),shape=f=>{const b=new Builder();f(b);return b.geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},group=(n,...p)=>{const g=new THREE.Group();g.name=n;g.position.set(...p);return g};
  const body=mesh(shape(b=>{outer(b)}),'body'),cabin=mesh(shape(inside),'interior'),glass=mesh(shape(glazing),'glazing'),legs=mesh(shape(gear),'landing_gear');root.add(body,cabin,glass,legs);
  // doors stand open, slid aft along their rails. Moving them back by the same amount shuts them
  const dg=shape(door),doors=[1,-1].map(s=>{const g=group(s>0?'door_right':'door_left',-1.80,0,s*.045),m=mesh(dg,g.name+'_mesh');if(s<0)m.scale.z=-1;g.add(m);root.add(g);return g});
  // hang a shape drawn at its true height from a pivot
  const hang=(p,g,n,y)=>{const m=mesh(g,n);m.position.y=-y;p.add(m);return m};
  const wheels=[],wg=shape(b=>mainWheel(b,MW[1],.24)),tg=shape(b=>mainWheel(b,TW[1],.13));for(const s of[1,-1]){const g=group(s>0?'main_wheel_right':'main_wheel_left',MW[0],MW[1],s*MW[2]),m=hang(g,wg,g.name+'_mesh',MW[1]);if(s<0){m.rotation.y=PI}root.add(g);wheels.push({node:g,radius:MW[1]})}{const g=group('tail_wheel',TW[0],TW[1],0);hang(g,tg,'tail_wheel_mesh',TW[1]);root.add(g);wheels.push({node:g,radius:TW[1]})}
  const st=group('stabilator',STAB[0],STAB[1],0),sm=mesh(shape(stabilator),'stabilator_mesh');sm.position.set(-STAB[0],-STAB[1],0);st.add(sm);st.rotation.z=.14;root.add(st);
  // main rotor: the shaft leans 3 degrees forward, the rotor turns about it
  const mast=group('mast',HUB[0],HUB[1],0),main=group('main_rotor',0,0,0),bg=shape(blade);mast.rotation.z=-LEAN;main.rotation.y=.42;mast.add(main);root.add(mast);hang(main,shape(hub),'main_hub',HUB[1]);for(let i=0;i<4;i++){const h=group('blade_'+(i+1),0,0,0);h.rotation.y=i*PI/2;hang(h,bg,`blade_${i+1}_mesh`,HUB[1]);main.add(h)}
  // tail rotor on the right of the fin, its shaft tilted up 20 degrees
  const cant=group('tail_shaft',...TR),tr=group('tail_rotor',0,0,0),tb=shape(tailBlade);cant.rotation.x=-CANT;tr.rotation.z=.5;cant.add(tr);root.add(cant);hang(tr,shape(tailHub),'tail_hub',TR[1]);for(let i=0;i<4;i++){const h=group('tail_blade_'+(i+1),0,0,i%2?.022:-.004);h.rotation.z=i*PI/2;hang(h,tb,`tail_blade_${i+1}_mesh`,TR[1]);tr.add(h)}
  // door guns at the crew windows, swung out and forward
  const gg=shape(doorGun),muzzle=new THREE.Object3D();for(const s of[1,-1]){const g=group(s>0?'door_gun_right':'door_gun_left',GUNPOS[0],GUNPOS[1],s*GUNPOS[2]);hang(g,gg,g.name+'_mesh',GUNPOS[1]);g.rotation.y=-s*1.0;root.add(g)}
  muzzle.position.set(GUNPOS[0]+.78*cos(1),GUNPOS[1]+.02,GUNPOS[2]+.78*sin(1));root.add(muzzle);
  // stencils
  for(const s of[1,-1]){root.add(marking('UNITED STATES ARMY',-3.0,1.68,2.5,.20,s,s+2),marking('21043',-4.75,1.72,.50,.13,s,s+5),marking('RESCUE',5.02,1.55,.26,.055,s,s+8))}
  const eye=new THREE.Object3D();eye.position.set(5.24,1.70,.50);root.add(eye);
  return{root,skin:true,body,glazing:glass,doors,stabilator:st,wheels,rotors:[{node:main,name:'main_rotor',axis:'y',diameter:16.36,speed:27,rest:.42},{node:tr,name:'tail_rotor',axis:'z',diameter:3.35,speed:-124,rest:.5}],eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
