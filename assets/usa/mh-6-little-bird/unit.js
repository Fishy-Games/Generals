// MH-6M Little Bird fast insertion helicopter. x forward, y up, z right, metres.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,CLOTH,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage,plate,wing} from '../../../core/airframe.js';

export const meta={
  id:'mh-6-little-bird',name:'MH-6M Little Bird',faction:'usa',kind:'aircraft',
  what:'Fast insertion helicopter',place:69,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres: fuselage length and width, height to the rotor, length with rotors turning
  size:{hull:7.5,width:1.4,height:3.0,overall:9.8},
  contact:[1.9,.95],shelter:[0,0],dust:.08,gunLimits:[0,0],
  view:{close:6.6,look:1.45,soft:1.2},
  sources:['https://warriorlodge.com/pages/md-helicopters-mh-6-little-bird','https://aerocorner.com/aircraft/md-mh-6m-little-bird/','https://americanspecialops.com/night-stalkers/helicopters/little-birds.php'],
  known:['Painted black like the other American helicopters in the game','All four doors are left off, as crews often fly it, so there are none to open','Windows are dark from outside and clear from the pilot\'s seat','The pilots\' seats are empty','Rotor blades hang as if parked; they do not flex or change pitch yet','Shapes between the published sizes are judged by eye','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:TAN,dark:TAN2,panel:PANEL}=PAINT.usaAir,{fitting:DARK,steel:STEEL,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,canvas:CANV,strap:STRAP,tailLight:RED,headLight:WHT}=MAT,{black:BLK}=CLOTH;
const {PI,sin,cos,abs,sign}=Math,TAU=PI*2,V=(...a)=>new THREE.Vector3(...a);

// ---------- the skin: a round cabin that runs into a thin tail boom, then the fairing under the rotor
const S=skin([
  {x:-3.52,y:1.80,up:.085,down:.085,w:.085,n:2},{x:-2.6,y:1.765,up:.115,down:.115,w:.115,n:2},{x:-1.75,y:1.72,up:.155,down:.16,w:.155,n:2},{x:-1.25,y:1.67,up:.20,down:.25,w:.21,n:2.1},{x:-.8,y:1.57,up:.32,down:.46,w:.33,n:2.2},
  {x:-.3,y:1.42,up:.52,down:.66,w:.49,n:2.3},{x:.3,y:1.26,up:.74,down:.68,w:.62,n:2.4},{x:1.0,y:1.18,up:.90,down:.67,w:.69,n:2.5},{x:1.7,y:1.16,up:.95,down:.65,w:.70,n:2.5},{x:2.3,y:1.15,up:.92,down:.62,w:.685,n:2.4},
  {x:2.8,y:1.13,up:.81,down:.57,w:.64,n:2.3},{x:3.15,y:1.11,up:.67,down:.50,w:.565,n:2.2},{x:3.42,y:1.09,up:.50,down:.40,w:.45,n:2.1},{x:3.60,y:1.07,up:.34,down:.29,w:.32,n:2},{x:3.70,y:1.06,up:.20,down:.17,w:.19,n:2},{x:3.745,y:1.055,up:.06,down:.05,w:.06,n:2}]);
const DECK=skin([{x:-.95,y:1.72,up:.06,down:.1,w:.08,n:2},{x:-.4,y:1.80,up:.20,down:.1,w:.17,n:2.2},{x:.3,y:1.88,up:.34,down:.1,w:.24,n:2.4},{x:1.0,y:1.95,up:.41,down:.1,w:.28,n:2.6},{x:1.6,y:1.98,up:.40,down:.1,w:.29,n:2.6},{x:2.0,y:1.98,up:.30,down:.1,w:.27,n:2.5},{x:2.28,y:1.97,up:.13,down:.1,w:.20,n:2.2}]);
// angle on a skin at which the right side reaches a height
const ang=(s,x,y)=>{const o=s.at(x),t=(y-o.y)/(y>=o.y?o.up:o.down),c=Math.min(1,abs(t))**((y>=o.y?o.n:o.nb)/2);return y>=o.y?Math.acos(c):PI-Math.acos(c)};
const box=(x0,x1,y0,y1)=>({x0,x1,a0:ang(S,(x0+x1)/2,y1),a1:ang(S,(x0+x1)/2,y0)});
const COCKPIT=box(1.55,2.50,.76,1.84),CABIN=box(.36,1.32,.76,1.80);
// windows with glass in them
const PANES={windshield:{x0:2.575,x1:3.62,a0:.055,a1:1.36},brow:{x0:1.86,x1:2.46,a0:.27,a1:.62},chin:{x0:2.72,x1:3.52,a0:1.78,a1:2.52}};
const HOLES=[COCKPIT,CABIN,...Object.values(PANES)],inHole=(x,a)=>HOLES.some(h=>x>h.x0&&x<h.x1&&abs(a)>h.a0&&abs(a)<h.a1);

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


const FLOOR=.72;
function outer(b){
  fuselage(b,S,(x,a)=>inHole(x,a)?null:TAN,{nx:66,na:52,cuts:HOLES.flatMap(h=>[h.x0,h.x1]),angles:HOLES.flatMap(h=>[h.a0,h.a1,-h.a0,-h.a1])});
  for(const s of[1,-1]){
    frame(b,S,COCKPIT,.032,.011,TAN2,s);frame(b,S,CABIN,.032,.011,TAN2,s);for(const k in PANES)frame(b,S,PANES[k],.022,.011,k==='windshield'?DARK:TAN2,s);
    // hinges and latches left on the door posts
    for(const h of[COCKPIT,CABIN])for(const t of[.22,.78]){const a=h.a0+(h.a1-h.a0)*t;onSkin(b,S,h.x1+.022,s*a,b=>b.box(0,.008,0,.035,.016,.07,.004,STEEL))}
    // seams and rivets
    for(const x of[-3.1,-2.35,-1.6])seamX(b,S,x,s*.05,s*3.1,12);for(const x of[-1.1,-.55,.05])seamX(b,S,x,s*.6,s*3.1,14);
    for(const x of[-3.07,-2.32,-1.57,-1.07,-.52,.08])rivets(b,S,Array.from({length:14},(_,i)=>[x,s*(.62+i*.18)]),.006);
    seamA(b,S,s*1.62,-1.1,.30,12,.014);seamA(b,S,s*2.62,.1,2.7,14,.014);rivets(b,S,Array.from({length:34},(_,i)=>[.12+i*.077,s*2.57]),.006);rivets(b,S,Array.from({length:28},(_,i)=>[-3.4+i*.083,s*1.57]),.006);
    // engine doors under the boom, their latches and cooling slots
    seamA(b,S,s*2.94,-1.0,-.05,8,.02);for(const x of[-.85,-.45,-.1])onSkin(b,S,x,s*2.80,b=>b.box(0,.006,0,.06,.014,.035,.004,STEEL));
    plate(b,S,[-.48,-.12],[s*1.78,s*2.18],.004,HOLE,{nx:4,na:3});for(let i=0;i<7;i++)plate(b,S,[-.47+i*.05,-.445+i*.05],[s*1.79,s*2.17],.012,TAN2,{nx:1,na:3,bevel:.004});
    plate(b,S,[-.02,.24],[s*1.25,s*1.62],.005,TAN,{nx:4,na:4,bevel:.008});rivets(b,S,[0,.33,.66,1].flatMap(t=>[1.29,1.58].map(a=>[.01+.2*t,s*a])),.006);
    // steps, door sill, position light
    onSkin(b,S,1.43,s*2.02,b=>b.box(0,.006,0,.12,.014,.05,.004,DARK));onSkin(b,S,.12,s*1.10,b=>b.box(0,.012,0,.07,.024,.03,.008,s>0?GLASS:RED))}
  seamA(b,S,PI-.001,-1,2.7,16,.010);
  // fuel filler on the right, static port, drain pipes at the belly
  onSkin(b,S,.12,1.95,b=>b.post(0,0,0,.045,.010,TAN2,18,.004).box(0,.013,0,.055,.008,.014,.003,STEEL));for(const z of[-.10,.12])b.tube([[-.1,.86,z],[-.12,.70,z],[-.2,.66,z]],.009,STEEL,6);
  // engine exhaust, turned down and back out of the tail of the cabin
  b.at(-.62,1.09,0,0,0,PI+.42);b.lathe([[-.12,.15],[.10,.145],[.30,.135],[.42,.140],[.425,.128],[.25,.120],[.02,.10]],28,DARK,[TAN2,DARK,STEEL,STEEL,HOLE,HOLE]).lathe([[.06,.12],[.06,0]],24,HOLE);b.pop();
  // fairing under the rotor, with the air intake in its front
  fuselage(b,DECK,TAN,{nx:34,na:34});for(const x of[1.72,1.05,.25,-.35])seamX(b,DECK,x,-1.45,1.45,14);
  for(const s of[1,-1]){plate(b,DECK,[1.80,2.16],[s*.10,s*.95],.010,HOLE,{nx:5,na:4});for(let i=0;i<6;i++)plate(b,DECK,[1.81+i*.058,1.832+i*.058],[s*.11,s*.94],.020,TAN2,{nx:1,na:4,bevel:.004});for(let i=0;i<4;i++)plate(b,DECK,[1.81,2.15],[s*(.18+i*.22),s*(.20+i*.22)],.019,TAN2,{nx:4,na:1,bevel:.003});
    plate(b,DECK,[.40,.85],[s*.85,s*1.25],.008,HOLE,{nx:4,na:3});for(let i=0;i<7;i++)plate(b,DECK,[.41+i*.063,.44+i*.063],[s*.86,s*1.24],.018,TAN2,{nx:1,na:3,bevel:.004});
    rivets(b,DECK,Array.from({length:26},(_,i)=>[-.2+i*.074,s*.60]),.006);for(const x of[1.35,.6])onSkin(b,DECK,x,s*.5,b=>b.box(0,.007,0,.06,.014,.03,.004,DARK))}
  // cover over the tail drive shaft, beacon, aerials
  b.tube([[-.75,1.88,0],[-1.6,1.895,0],[-3.3,1.915,0]],.030,TAN2,8,14);for(const x of[-1.3,-1.9,-2.5,-3.05])b.box(x,1.895,0,.035,.055,.10,.008,TAN2);
  onSkin(b,DECK,-.15,0,b=>b.post(0,-.01,0,.045,.022,DARK,16,.004).at(0,.012,0,0,0,PI/2).lathe([[0,.034],[.04,.030],[.062,.014],[.066,0]],14,RED).pop());
  wing(b,[{le:[-1.32,1.86,0],chord:.20,thick:.022},{le:[-1.42,2.12,0],chord:.10,thick:.012}],TAN2,{up:[0,0,1],n:5});b.tube([[-2.2,1.65,.02],[-2.22,1.45,.02],[-2.3,1.22,.02]],.006,DARK,5,6);
  // wire cutters above and below the nose, windshield post, air probes, landing light
  b.loft([[2.54,2.01,-.012],[2.54,2.01,.012],[2.36,2.05,.012],[2.36,2.05,-.012]],[[2.68,2.36,-.007],[2.68,2.36,.007],[2.61,2.38,.007],[2.61,2.38,-.007]],.004,DARK);
  b.loft([[3.36,.70,-.012],[3.36,.70,.012],[3.20,.65,.012],[3.20,.65,-.012]],[[3.44,.40,-.007],[3.44,.40,.007],[3.38,.39,.007],[3.38,.39,-.007]],.004,DARK);
  for(const s of[1,-1]){const p=S(3.66,s*2.0);b.bar([p.x-.03,p.y,p.z],[p.x+.085,p.y-.01,p.z],.007,STEEL,7)}
  onSkin(b,S,2.55,PI,b=>b.post(0,-.01,0,.085,.035,TAN2,22,.008).post(0,.022,0,.068,.010,WHT,22,.004));
  tail(b)}

// ---------- tail: fin above and below the boom, a level tailplane across the top with end plates
const TR=[-3.42,1.80,-.235];
function tail(b){
  const fin=(l,m=TAN)=>wing(b,l.map(([y,x,c,t])=>({le:[x,y,0],chord:c,thick:t})),m,{up:[0,0,1],n:10});
  fin([[1.76,-2.98,.60,.085],[2.10,-3.10,.52,.070],[2.62,-3.29,.45,.055]]);fin([[1.84,-3.00,.60,.085],[1.50,-3.12,.50,.065],[1.13,-3.29,.38,.045],[1.09,-3.33,.30,.025]]);
  for(const s of[1,-1])for(const y of[2.05,2.35])b.box(-3.36,y,s*.032,.34,.010,.010,.002,TAN2);
  // spring that keeps the tail off the ground
  b.tube([[-3.38,1.18,0],[-3.50,1.03,0],[-3.70,.98,0]],.016,STEEL,8,8);
  // gearbox on the left, with bolts and an oil window
  b.at(TR[0],TR[1],0,0,PI/2,0).lathe([[-.10,0],[-.10,.075],[-.06,.095],[.08,.095],[.12,.070],[.17,.052],[.19,.050],[.19,0]],24,TAN2).pop();for(let i=0;i<8;i++){const a=i/8*TAU;b.at(TR[0]+cos(a)*.078,TR[1]+sin(a)*.078,-.095,-PI/2,0,0).post(0,0,0,.008,.012,STEEL,6,.002).pop()}}

function tailplane(b){
  for(const s of[1,-1]){wing(b,[[0,.02,.46,.055],[.45,.01,.44,.050],[.82,0,.42,.042]].map(([z,l,c,t])=>({le:[-3.27+l,2.63,s*z],chord:c,thick:t})),TAN,{n:9});
    wing(b,[[2.42,-3.33,.36,.022],[2.63,-3.24,.44,.030],[2.86,-3.36,.33,.018]].map(([y,x,c,t])=>({le:[x,y,s*.83],chord:c,thick:t})),TAN,{up:[0,0,1],n:8});
    b.box(-3.52,2.658,s*.42,.012,.006,.76,.002,TAN2);b.box(-3.50,2.63,s*.855,.09,.03,.022,.006,s>0?GLASS:RED)}
  b.box(-3.44,2.63,0,.50,.075,.11,.03,TAN2);b.at(-3.735,2.63,0,0,0,PI).lathe([[-.05,.028],[.0,.026],[.012,.015],[.014,0]],12,WHT).pop();}

// ---------- inside: two pilots in front, a bare cabin behind
function pilotSeat(b,z){b.at(1.93,FLOOR,z);
  for(const s of[-.15,.15])b.box(.04,.09,s,.40,.16,.025,.006,STEEL);b.box(.05,.22,0,.42,.07,.40,.025,OLV);b.at(-.18,.55,0,0,0,.14).box(0,0,0,.06,.66,.40,.025,OLV).box(-.04,.02,0,.02,.72,.44,.010,DARK).box(.0,.42,0,.06,.17,.24,.025,OLV).pop();
  for(const s of[-1,1]){b.loft([[.12,.22,s*.215],[-.24,.22,s*.215],[-.24,.22,s*.230],[.12,.22,s*.230]],[[-.10,.74,s*.215],[-.30,.74,s*.215],[-.30,.74,s*.230],[-.10,.74,s*.230]],.005,DARK);b.tube([[-.24,.88,s*.08],[-.12,.70,s*.09],[-.10,.42,s*.08],[.04,.27,s*.03]],.012,STRAP,5,9)}b.box(.05,.268,0,.06,.02,.06,.004,STEEL);b.pop()}
function inside(b){
  b.at(3.65,1.086,0).cyl(0,.01,.236,DARK,28,.002).pop();liner(b,.12,3.66,x=>x>1.45?DARK:PANEL,.03);
  b.box(1.45,FLOOR-.015,0,2.66,.03,1.18,.006,DARK);b.box(2.95,FLOOR+.01,0,.55,.03,.80,.006,DARK);for(const x of[.45,.8,1.15])for(const z of[-.38,0,.38])b.at(x,FLOOR+.002,z).post(0,0,0,.028,.006,STEEL,10,.002).pop();
  // back wall, with a net and radio boxes; the post between the seats; roof beam
  b.box(.20,1.30,0,.03,1.16,1.06,.008,PANEL);for(let i=-2;i<=2;i++)b.box(.225,1.30,i*.2,.02,1.10,.018,.004,DARK);for(let j=0;j<4;j++)b.box(.225,.88+j*.26,0,.02,.018,1.0,.004,DARK);
  for(const[z,h]of[[-.28,.22],[.05,.30],[.34,.18]]){b.box(.36,FLOOR+h/2,z,.24,h,.27,.012,OLV);b.box(.485,FLOOR+h*.6,z,.008,h*.5,.18,.003,BLK);for(const k of[-.06,0,.06])b.at(.485,FLOOR+h*.3,z+k).cyl(0,.018,.010,STEEL,10,.002).pop()}
  for(const s of[-1,1])b.bar([1.44,FLOOR,s*.56],[1.42,1.96,s*.36],.022,TAN2,10);b.bar([1.42,1.96,-.38],[1.42,1.96,.38],.022,TAN2,10);b.box(1.46,1.16,0,.03,.86,.12,.008,PANEL);
  // instrument post and panel: low and narrow, so the view down past the nose stays open
  b.loft([[3.12,FLOOR,-.09],[3.12,FLOOR,.09],[2.60,FLOOR,.09],[2.60,FLOOR,-.09]],[[3.05,1.14,-.10],[3.05,1.14,.10],[2.82,1.10,.10],[2.82,1.10,-.10]],.012,DARK);
  b.at(2.86,1.21,0,0,0,.20);b.box(.03,0,0,.09,.25,.62,.016,BLK);b.box(.03,.140,0,.16,.018,.64,.006,BLK);
  for(const z of[-.19,.19]){b.box(-.019,.012,z,.008,.175,.20,.004,DARK).box(-.025,.016,z,.005,.145,.165,.002,GLASS);for(const k of[-.07,-.023,.023,.07])b.box(-.025,-.088,z+k,.006,.010,.022,.002,STEEL)}
  for(const y of[-.06,.05])b.at(-.018,y,0,0,PI,0).cyl(0,.010,.034,STEEL,16,.003).cyl(.008,.012,.028,GLASS,16,.001).pop();b.pop();
  for(let i=0;i<4;i++)for(const z of[-.045,.045])b.at(2.66+i*.052,.80+i*.076,z,0,0,.97).box(0,.022,0,.07,.012,.07,.003,BLK).box(.01,.032,.012,.014,.010,.014,.002,STEEL).pop();
  for(const z of[-.33,.33]){b.tube([[2.42,FLOOR,z],[2.50,.90,z],[2.38,1.10,z],[2.39,1.19,z]],.013,BLK,7,12);b.at(2.39,1.23,z,0,0,-.1).box(0,0,0,.04,.12,.04,.012,BLK).box(-.026,.04,0,.016,.016,.016,.003,RED).pop();b.tube([[1.80,.80,z-.255],[2.12,.92,z-.255],[2.20,.97,z-.255]],.012,BLK,6,8);b.at(2.22,.985,z-.255,0,0,.5).cyl(-.05,.06,.020,BLK,12,.005).pop();for(const k of[-.09,.09]){b.at(2.96,.86,z*.95+k,0,0,-.45).box(0,0,0,.02,.12,.075,.006,STEEL).pop();b.bar([2.96,.80,z*.95+k],[3.04,FLOOR,z*.95+k],.008,STEEL,6)}pilotSeat(b,z)}
  // compass on the windshield post, switches overhead
  b.at(2.92,1.70,0).box(0,0,0,.055,.055,.065,.012,BLK).box(-.028,0,0,.004,.035,.045,.002,GLASS).pop();b.box(2.02,2.045,0,.36,.05,.22,.010,DARK);for(let i=0;i<5;i++)for(const z of[-.06,0,.06])b.box(1.90+i*.062,2.014,z,.03,.016,.018,.003,i%2?STEEL:BLK)}
function glazing(b){for(const s of[1,-1])for(const k in PANES){const h=PANES[k];plate(b,S,[h.x0,h.x1],[s*h.a0,s*h.a1],.003,GLASS,{nx:10,na:9,bevel:.005,base:-.015})}}

// ---------- outside fittings: skids, the sensor ball under the nose, mirrors, rope bars
const SK=.97;
function gear(b){
  for(const s of[-1,1]){b.push(new THREE.Matrix4().makeScale(1,1,s));
    b.tube([[-.42,.040,SK],[-.2,.040,SK],[1.2,.040,SK],[2.55,.040,SK],[2.82,.075,SK],[3.00,.20,SK]],.038,TAN2,12,40);b.at(-.42,.04,SK).geo(new THREE.SphereGeometry(.038,12,8),TAN2).pop();b.at(3.0,.20,SK).geo(new THREE.SphereGeometry(.038,12,8),TAN2).pop();
    for(const x of[.1,.9,1.7,2.4])b.box(x,.012,SK,.46,.022,.055,.006,STEEL);
    for(const[x,d]of[[2.28,-.10],[.62,.10]]){wing(b,[[.075,SK,.20,.06],[.34,.80,.23,.065],[.62,.50,.27,.075],[.70,.36,.28,.08]].map(([y,z,c,t],i)=>({le:[x+c/2+d*(.62-y),y,z],chord:c,thick:t})),TAN,{up:[0,.72,.69],n:8});b.at(x+d*.55,.045,SK,0,0,0).cyl(-.12,.12,.052,TAN2,16,.01).pop();
      for(const k of[-.08,.08])b.post(x+d*.55+k,.085,SK,.012,.014,STEEL,6,.003);b.box(x+d*.05,.63,.46,.20,.06,.14,.016,TAN2)}
    // step on the front leg, wheel lug on the skid
    b.box(2.16,.40,.90,.24,.018,.12,.005,DARK);b.box(1.45,.10,SK,.10,.06,.03,.008,STEEL);
    // bar over the cabin door for the ropes
    b.bar([.86,2.00,.24],[.86,2.03,1.02],.026,STEEL,10);b.bar([.86,1.70,.60],[.86,2.02,.86],.015,STEEL,8);b.at(.86,1.965,.97,0,PI/2,0).geo(new THREE.TorusGeometry(.045,.010,6,16),STEEL).pop();b.pop()}
  // sensor ball: yoke, ball and its two windows
  b.post(3.02,.50,0,.085,.12,TAN2,24,.01);for(const s of[-1,1])b.box(3.02,.42,s*.142,.10,.20,.022,.008,TAN2);b.at(3.02,.40,0).geo(new THREE.SphereGeometry(.132,26,18),DARK);b.at(.105,.028,.045).cyl(0,.030,.050,BLK,20,.006).cyl(.028,.032,.040,OPT,20,.001).pop();b.at(.105,-.040,-.045).cyl(0,.028,.040,BLK,18,.005).cyl(.026,.030,.031,GLASS,18,.001).pop().pop()}
// one bench: a plank for three, on two arms that go through the cabin
const BENCH=.80;
function bench(b){const x0=.02,x1=2.52,xm=(x0+x1)/2,L=x1-x0;
  b.box(xm,BENCH,.90,L,.035,.30,.010,TAN2);b.box(xm,BENCH+.021,.90,L-.10,.010,.25,.004,DARK);for(const z of[.755,1.045])b.bar([x0+.02,BENCH-.012,z],[x1-.02,BENCH-.012,z],.021,TAN2,10);
  for(let i=0;i<9;i++)b.box(x0+.16+i*.274,BENCH+.0275,.90,.020,.005,.24,.002,STEEL);
  for(const x of[.40,1.44,2.36]){b.bar([x,BENCH-.045,.55],[x,BENCH-.045,1.03],.024,STEEL,10);b.bar([x,.60,.52],[x,BENCH-.05,.90],.016,STEEL,8);b.box(x,BENCH-.045,.735,.09,.055,.04,.008,DARK)}
  // three places: back rest strap, lap strap with a snap hook, footrest
  for(const x of[.50,1.27,2.04]){b.tube([[x-.22,BENCH+.02,.78],[x-.24,BENCH+.055,.88],[x-.17,BENCH+.05,.99],[x-.08,BENCH+.035,1.02]],.012,STRAP,5,9);b.tube([[x+.22,BENCH+.02,.78],[x+.21,BENCH+.055,.90],[x+.12,BENCH+.045,1.0]],.012,STRAP,5,9);b.at(x-.05,BENCH+.036,1.01,PI/2,0,0).geo(new THREE.TorusGeometry(.024,.006,6,14),STEEL).pop();b.box(x+.10,BENCH+.040,1.0,.05,.014,.04,.004,STEEL)}
  b.bar([.10,.44,1.02],[2.44,.44,1.02],.017,STEEL,8);for(const x of[.12,1.27,2.42])b.bar([x,.44,1.02],[x,BENCH-.02,1.045],.012,STEEL,7)}

// ---------- rotors. Shapes are drawn at their true height, then hung from the shaft
const HUB=[1.50,2.78],LEAN=3*PI/180,R0=4.15,NB=6;
function blade(b){const y=HUB[1],d=r=>-.115*((r-.7)/3.45)**2*(r>.7);
  wing(b,[[.52,.03,.09,.045],[.66,.055,.171,.030],[1.2,.055,.171,.022],[2,.055,.171,.021],[2.8,.055,.171,.020],[3.5,.055,.171,.019],[4.02,.055,.171,.017],[4.12,.035,.13,.010],[4.15,.02,.09,.006]].map(([r,l,c,t])=>({le:[l,y+d(r),r],chord:c,thick:t,twist:.10-.035*r})),(u,t)=>t<.03?STEEL:u>.86?CANV:DARK,{n:7});
  // grip, bolts, damper and pitch arm
  b.box(-.02,y,.36,.13,.055,.30,.014,STEEL);b.box(-.015,y,.56,.15,.045,.16,.010,DARK);for(const x of[-.055,.03])b.post(x,y-.045,.57,.016,.09,STEEL,8,.003);b.bar([.075,y+.01,.20],[.075,y+.005,.50],.018,STEEL,10);b.bar([-.10,y-.015,.36],[-.105,y-.21,.20],.010,STEEL,7);b.box(-.085,y-.012,.36,.06,.03,.05,.008,STEEL)}
function hub(b){const y=HUB[1];
  b.post(0,y-.46,0,.050,.44,STEEL,22,.005);b.post(0,y-.30,0,.175,.030,DARK,30,.008);b.post(0,y-.262,0,.20,.034,STEEL,30,.008);for(let i=0;i<NB;i++){const a=i*TAU/NB+.3;b.at(0,y-.24,0,0,a,0).box(.19,0,0,.07,.04,.045,.008,STEEL).pop()}
  b.post(0,y-.055,0,.17,.035,DARK,30,.008);b.post(0,y+.020,0,.17,.035,DARK,30,.008);b.post(0,y-.03,0,.10,.10,STEEL,24,.008);b.post(0,y+.055,0,.085,.055,STEEL,22,.008);b.at(0,y+.108,0,0,0,PI/2).lathe([[0,.062],[.022,.058],[.042,.036],[.048,0]],20,TAN2).pop();for(let i=0;i<12;i++){const a=i/12*TAU;b.post(cos(a)*.135,y+.053,sin(a)*.135,.010,.012,STEEL,6,.002)}}
const RT=.71;
function tailBlade(b){const y=TR[1];wing(b,[[.09,.035,.026],[.20,.045,.022],[.30,.053,.018],[.62,.053,.013],[.69,.045,.008],[RT,.035,.005]].map(([r,l,t])=>({le:[l,y+r,0],chord:l*2,thick:t})),(u,t)=>t<.03?STEEL:u>.8?CANV:DARK,{up:[0,0,1],n:6});b.bar([-.055,y+.13,-.02],[-.045,y+.05,-.06],.006,STEEL,6)}
function tailHub(b){const y=TR[1];b.at(0,y,0,0,PI/2,0).lathe([[-.07,0],[-.07,.032],[-.02,.034],[-.02,.075],[.02,.075],[.03,.045],[.07,.040],[.085,.018],[.085,0]],20,STEEL).pop();b.box(0,y,0,.075,.22,.028,.006,DARK);b.box(0,y,0,.22,.075,.028,.006,DARK)}

// a stencil on the flat side of the fin or boom. side: 1 right, -1 left
const stencil=(text,x,y,z,w,h,side,seed)=>{const d=decal((g,W,H)=>{g.fillStyle='#8f918a';g.font=`700 ${H*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2)},w,h,256,seed);d.position.set(x,y,z*side);if(side<0)d.rotation.y=PI;return d};
export function build(){
  const mat=skinMat(meta,Object.values(PAINT.usaAir)),root=new THREE.Group(),shape=f=>{const b=new Builder();f(b);return b.geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},group=(n,...p)=>{const g=new THREE.Group();g.name=n;g.position.set(...p);return g};
  const body=mesh(shape(outer),'body'),glass=mesh(shape(glazing),'glazing');root.add(body,mesh(shape(inside),'interior'),glass,mesh(shape(gear),'landing_gear'),mesh(shape(tailplane),'tailplane'));
  const bg=shape(bench),benches=[1,-1].map(s=>{const g=group(s>0?'bench_right':'bench_left',0,0,0),m=mesh(bg,g.name+'_mesh');if(s<0)m.scale.z=-1;g.add(m);root.add(g);return g});
  // hang a shape drawn at its true height from a pivot
  const hang=(p,g,n,y)=>{const m=mesh(g,n);m.position.y=-y;p.add(m);return m};
  // the shaft leans 3 degrees forward, the rotor turns about it
  const mast=group('mast',HUB[0],HUB[1],0),main=group('main_rotor',0,0,0),blg=shape(blade);mast.rotation.z=-LEAN;main.rotation.y=.30;mast.add(main);root.add(mast);hang(main,shape(hub),'main_hub',HUB[1]);
  for(let i=0;i<NB;i++){const h=group('blade_'+(i+1),0,0,0);h.rotation.y=i*TAU/NB;hang(h,blg,`blade_${i+1}_mesh`,HUB[1]);main.add(h)}
  // tail rotor on the left of the boom
  const tr=group('tail_rotor',...TR),tb=shape(tailBlade);tr.rotation.z=.5;root.add(tr);hang(tr,shape(tailHub),'tail_hub',TR[1]);for(let i=0;i<4;i++){const h=group('tail_blade_'+(i+1),0,0,0);h.rotation.z=i*PI/2;hang(h,tb,`tail_blade_${i+1}_mesh`,TR[1]);tr.add(h)}
  for(const s of[1,-1])root.add(stencil('25364',-3.40,2.22,.039,.26,.075,s,s+4));
  const eye=new THREE.Object3D();eye.position.set(2.02,1.60,.33);root.add(eye);const muzzle=new THREE.Object3D();muzzle.position.set(3.85,1.0,0);root.add(muzzle);
  // where the six sit, looking out sideways: place on the bench and which way they face
  const seats=[1,-1].flatMap(s=>[2.04,1.27,.50].map((x,i)=>{const o=group(`seat_${s>0?'right':'left'}_${i+1}`,x,BENCH+.03,s*.93);o.rotation.y=-s*PI/2;root.add(o);return o}));
  return{root,skin:true,body,glazing:glass,benches,seats,rotors:[{node:main,name:'main_rotor',axis:'y',diameter:R0*2,speed:50,rest:.30},{node:tr,name:'tail_rotor',axis:'z',diameter:RT*2,speed:-290,rest:.5}],eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
