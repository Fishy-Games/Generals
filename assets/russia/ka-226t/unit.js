// Ka-226T fast insertion helicopter. x forward, y up, z right, metres.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,CLOTH_RUSSIA,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {skin,fuselage,plate,wing} from '../../../core/airframe.js';

export const meta={
  id:'ka-226t',name:'Ka-226T',faction:'russia',kind:'aircraft',twin:'mh-6-little-bird',
  // published size in metres: fuselage length, width over the tail fins, height. The fuselage stays inside the rotor circle, so the length with rotors turning is their diameter
  versions:['Damaged','Destroyed'], // made in wreck.js
  size:{hull:8.61,width:3.225,height:4.185,overall:13.24},
  contact:[2.3,1.15],shelter:[0,0],dust:.10,gunLimits:[0,0],
  view:{close:8.8,look:1.9,soft:1.6},
  sources:['https://rhc.ru/en/catalog/ka226t','https://www.airforce-technology.com/?p=4753','https://all-aero.com/2025/01/27/kamov-ka-226','https://dspace-erf.nlr.nl/server/api/core/bitstreams/0a598c0b-3885-435a-a116-62689bb519c9/content'],
  known:['Published lengths go from 8.1 to 8.61 m; this is the maker\'s own figure for the T','Windows are dark from outside and clear from the pilot\'s seat','The pilots\' seats are empty','The cockpit doors do not open','Rotor blades hang as if parked; they do not flex or change pitch yet','Shapes between the published sizes are judged by eye','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:TAN,dark:TAN2,panel:PANEL}=PAINT.russia,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,strap:STRAP,tailLight:RED,headLight:WHT}=MAT,{black:BLK}=CLOTH_RUSSIA;
const {PI,sin,cos,abs,sign}=Math,TAU=PI*2,H=PI/2,V=(...a)=>new THREE.Vector3(...a);

// ---------- the skins: cockpit, the long housing on top for gearbox and engines, and the box-shaped cabin that can be taken off
const S=skin([{x:.62,y:1.28,up:.92,down:.74,w:.80,n:4.2},{x:1.3,y:1.28,up:.94,down:.76,w:.84,n:4},{x:2.0,y:1.27,up:.93,down:.76,w:.85,n:3.6},{x:2.5,y:1.22,up:.86,down:.71,w:.81,n:3.1},{x:2.9,y:1.13,up:.70,down:.60,w:.71,n:2.7},{x:3.2,y:1.04,up:.48,down:.47,w:.56,n:2.4},{x:3.42,y:.97,up:.26,down:.30,w:.36,n:2.2},{x:3.53,y:.93,up:.10,down:.12,w:.16,n:2}]);
const TOP=skin([{x:-2.75,y:2.12,up:.14,down:.14,w:.30,n:2.6},{x:-2.3,y:2.16,up:.30,down:.24,w:.50,n:3},{x:-1.5,y:2.20,up:.44,down:.30,w:.66,n:3.4},{x:-.5,y:2.22,up:.50,down:.32,w:.71,n:3.6},{x:.6,y:2.20,up:.50,down:.32,w:.70,n:3.4},{x:1.2,y:2.18,up:.40,down:.30,w:.63,n:3.2},{x:1.75,y:2.14,up:.22,down:.22,w:.50,n:2.8},{x:2.05,y:2.12,up:.06,down:.15,w:.32,n:2.4}]);
const POD=skin([{x:-1.80,y:1.20,up:.60,down:.58,w:.68,n:6},{x:-1.68,y:1.20,up:.68,down:.68,w:.75,n:6.5},{x:.45,y:1.20,up:.70,down:.70,w:.77,n:7},{x:.56,y:1.20,up:.68,down:.68,w:.75,n:6.5}]);
// angle on a skin at which the right side reaches a height
const ang=(s,x,y)=>{const o=s.at(x),t=(y-o.y)/(y>=o.y?o.up:o.down),c=Math.min(1,abs(t))**((y>=o.y?o.n:o.nb)/2);return y>=o.y?Math.acos(c):PI-Math.acos(c)};
const box=(s,x0,x1,y0,y1)=>({x0,x1,a0:ang(s,(x0+x1)/2,y1),a1:ang(s,(x0+x1)/2,y0)});
const SDOOR=box(POD,-.52,.36,.62,1.76),PWIN={rear:box(POD,-1.40,-.76,1.24,1.68)};
// windows with glass in them
const PANES={windshield:{x0:2.36,x1:3.24,a0:.045,a1:.90},door:box(S,1.34,2.20,1.22,1.92),quarter:{x0:2.42,x1:3.06,a0:1.04,a1:1.52},chin:{x0:2.78,x1:3.32,a0:1.86,a1:2.56},brow:{x0:1.86,x1:2.24,a0:.18,a1:.52}};
const HS=Object.values(PANES),HP=[SDOOR,...Object.values(PWIN)],inHole=(L,x,a)=>L.some(h=>x>h.x0&&x<h.x1&&abs(a)>h.a0&&abs(a)<h.a1);
const sides=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};

// inside of the skin, seen from the cabin and the pilots' seats, with the thickness of the wall round each opening
function liner(b,S,HOLES,x0,x1,mat,t=.05){
  const xs=[...new Set([...Array.from({length:23},(_,i)=>x0+(x1-x0)*i/22),...HOLES.flatMap(h=>[h.x0,h.x1])])].filter(x=>x>=x0&&x<=x1).sort((a,c)=>a-c),as=[...new Set([...Array.from({length:33},(_,i)=>-PI+PI*i/16),...HOLES.flatMap(h=>[h.a0,h.a1,-h.a0,-h.a1])])].sort((a,c)=>a-c);
  const P=xs.map(x=>as.map(a=>S(x,a,-t))),N=xs.map(x=>as.map(a=>S.normal(x,a).negate()));
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<as.length-1;j++){if(inHole(HOLES,(xs[i]+xs[i+1])/2,(as[j]+as[j+1])/2))continue;b.fan([P[i][j],P[i+1][j],P[i+1][j+1],P[i][j+1]],[N[i][j],N[i+1][j],N[i+1][j+1],N[i][j+1]],mat(xs[i]),0)}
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



const FLOOR=.62,GX=2.35,MX=-1.09,FT=1.50; // floor height, front and main wheels (3.44 m apart), where the fins stand
function outer(b){
  // cockpit
  fuselage(b,S,(x,a)=>inHole(HS,x,a)?null:TAN,{nx:44,na:52,cuts:HS.flatMap(h=>[h.x0,h.x1]),angles:HS.flatMap(h=>[h.a0,h.a1,-h.a0,-h.a1])});
  for(const s of[1,-1]){for(const k in PANES)frame(b,S,PANES[k],.028,.012,k==='windshield'||k==='quarter'?DARK:TAN2,s);
    // door: outline, handle, hinges, step below
    for(const x of[1.24,2.31])seamX(b,S,x,s*.80,s*2.42,10);seamA(b,S,s*2.42,1.24,2.31,8);seamA(b,S,s*.80,1.24,2.31,8);onSkin(b,S,1.38,s*1.80,b=>b.box(0,.012,0,.13,.024,.04,.006,DARK));for(const a of[1.15,2.1])onSkin(b,S,2.345,s*a,b=>b.box(0,.010,0,.07,.025,.07,.005,STEEL));
    seamX(b,S,.95,s*.5,s*3.1,16);for(const x of[.92,.98])rivets(b,S,Array.from({length:18},(_,i)=>[x,s*(.55+i*.145)]),.007);rivets(b,S,Array.from({length:22},(_,i)=>[.7+i*.08,s*2.62]),.007);
    plate(b,S,[.68,.88],[s*1.35,s*1.75],.006,TAN,{nx:3,na:3,bevel:.008});b.tube([[1.40,.60,s*.80],[1.40,.44,s*.90],[1.86,.44,s*.90],[1.86,.60,s*.80]],.016,DARK,7);
    // air probes, side light, windscreen wiper
    onSkin(b,S,3.40,s*1.25,b=>b.bar([0,0,0],[.02,.06,0],.010,STEEL,6).bar([.0,.06,0],[.15,.06,0],.008,STEEL,7));onSkin(b,S,1.12,s*1.55,b=>b.box(0,.014,0,.09,.028,.035,.008,s>0?GLASS:RED));
    const p=S(3.30,s*.35,.02),q=S(2.72,s*.62,.026);b.bar(p.toArray(),q.toArray(),.008,BLK,6)}
  // nose: landing light, aerial blades, tow eye
  onSkin(b,S,3.25,PI,b=>b.post(0,-.01,0,.085,.035,TAN2,22,.008).post(0,.022,0,.068,.010,WHT,22,.004));for(const x of[1.2,1.9]){const y=S(x,PI).y+.01;wing(b,[{le:[x,y,.2],chord:.20,thick:.025},{le:[x-.08,y-.18,.2],chord:.10,thick:.014}],TAN2,{up:[0,0,1],n:5})}

  // housing on top
  fuselage(b,TOP,TAN,{nx:50,na:44});for(const x of[1.45,.95,.15,-.55,-1.35,-2.1]){for(const s of[1,-1]){seamX(b,TOP,x,s*.04,s*2.0,14);rivets(b,TOP,Array.from({length:13},(_,i)=>[x+.035,s*(.12+i*.145)]),.007)}}
  for(const s of[1,-1]){seamA(b,TOP,s*.62,-2.2,1.5,20,.010);rivets(b,TOP,Array.from({length:40},(_,i)=>[-2.15+i*.092,s*1.75]),.007);
    // two round engine intakes with a mesh, slots for cooling air, latches
    onSkin(b,TOP,1.36,s*.66,b=>{b.post(0,-.06,0,.155,.10,TAN2,30,.012);b.post(0,.036,0,.132,.010,HOLE,28,.002);for(let i=-3;i<=3;i++){const l=2*Math.sqrt(.130**2-(i*.036)**2);b.box(i*.036,.050,0,.006,.006,l,.001,STEEL);b.box(0,.054,i*.036,l,.006,.006,.001,STEEL)}});
    plate(b,TOP,[-.42,.02],[s*.98,s*1.42],.008,HOLE,{nx:4,na:3});for(let i=0;i<8;i++)plate(b,TOP,[-.41+i*.054,-.383+i*.054],[s*.99,s*1.41],.020,TAN2,{nx:1,na:3,bevel:.004});
    for(const x of[.6,-.8,-1.2,-1.8])onSkin(b,TOP,x,s*.90,b=>b.box(0,.008,0,.09,.016,.035,.005,DARK));plate(b,TOP,[.28,.80],[s*.92,s*1.45],.007,TAN,{nx:4,na:4,bevel:.009});
    // exhaust: a wide pipe turned out to the side
    b.at(-1.62,2.38,s*.46,0,s*1.05,0);b.push(new THREE.Matrix4().makeRotationY(PI));b.lathe([[-.10,.185],[.12,.180],[.20,.172],[.42,.165],[.46,.172],[.465,.160],[.28,.150],[.05,.13]],30,DARK,[TAN2,TAN2,DARK,STEEL,STEEL,HOLE,HOLE]).lathe([[.08,.15],[.08,0]],26,HOLE);b.pop().pop();
    // hand rail and footholds for the crew that looks after the rotor
    b.tube([[.10,2.58,s*.52],[.10,2.66,s*.52],[-.60,2.66,s*.52],[-.60,2.58,s*.52]],.011,TAN2,6)}
  // beacon, aerials, lifting eyes
  b.post(-2.05,TOP(-2.05,0).y-.01,0,.055,.03,DARK,16,.005);b.at(-2.05,TOP(-2.05,0).y+.02,0,0,0,H).lathe([[0,.042],[.05,.038],[.075,.018],[.08,0]],16,RED).pop();
  {const y=TOP(-1.2,0).y;wing(b,[{le:[-1.0,y-.01,0],chord:.26,thick:.03},{le:[-1.12,y+.27,0],chord:.13,thick:.016}],TAN2,{up:[0,0,1],n:5})}
  // foot of the mast
  b.at(0.55,0,0,0,0,H).lathe([[2.60,.40],[2.72,.37],[2.76,.30],[2.80,.20],[2.82,0]],36,TAN2,[TAN]).pop();for(let i=0;i<14;i++){const a=i/14*TAU;b.post(.55+cos(a)*.335,2.735,sin(a)*.335,.012,.022,STEEL,6,.003)}
  // stub wings that carry the main legs
  for(const s of[1,-1]){wing(b,[[.55,.62,.80,.26],[.95,.55,.70,.21],[1.24,.48,.60,.17],[1.31,.42,.46,.09]].map(([z,l,c,t])=>({le:[MX-.16+l,2.05,s*z],chord:c,thick:t})),TAN,{n:10});b.box(MX,1.93,s*1.10,.30,.10,.26,.03,TAN2);
    for(const x of[-.2,.2])b.box(MX+x+.02,2.143-abs(x)*.05,s*.95,.10,.010,.14,.003,TAN2)}
  booms(b)}

// ---------- two thin booms, a tailplane between them and two large fins, turned in a little at the front
function booms(b){
  for(const s of[1,-1]){const B=skin([{x:-4.72,y:2.08,up:.075,down:.075,w:.065,n:2.2},{x:-3.4,y:2.08,up:.105,down:.105,w:.095,n:2.3},{x:-2.2,y:2.09,up:.135,down:.135,w:.125,n:2.4},{x:-1.5,y:2.10,up:.15,down:.15,w:.14,n:2.4}]);
    b.at(0,0,s*.56);fuselage(b,B,TAN,{nx:18,na:24});for(const x of[-4.1,-3.4,-2.7])seamX(b,B,x,-3.1,3.1,18);for(const x of[-3.37,-2.67])rivets(b,B,Array.from({length:12},(_,i)=>[x,-2.9+i*.52]),.006);b.pop();
    // tailplane, reaching out to the fins
    wing(b,[[0,-4.18,.52,.075],[.56,-4.18,.52,.085],[1.05,-4.20,.50,.070],[FT-.03,-4.22,.48,.060]].map(([z,x,c,t])=>({le:[x,2.08,s*z],chord:c,thick:t})),(u,t)=>t>.72?TAN2:TAN,{n:9});for(const z of[.28,.82,1.2])b.box(-4.42,2.118-(z>.6?.006:0),s*z,.40,.008,.012,.002,TAN2);
    // fin
    b.at(0,0,s*FT,0,s*.12,0);const T=new THREE.Matrix4().makeTranslation(-4.35*(1-cos(.12)),0,-s*4.35*sin(.12));b.push(T);
    wing(b,[[1.36,-4.42,.44,.040],[1.44,-4.32,.60,.060],[2.0,-4.10,.86,.085],[2.5,-4.16,.80,.080],[3.02,-4.34,.62,.060],[3.10,-4.42,.48,.035]].map(([y,x,c,t])=>({le:[x,y,0],chord:c,thick:t})),(u,t)=>t>.70?TAN2:TAN,{up:[0,0,1],n:11});
    for(const q of[1,-1])for(const y of[1.62,2.42,2.86])b.box(-4.86,y,q*.022,.12,.03,.020,.004,DARK);for(const q of[1,-1])rivets2(b,q);
    b.box(-4.50,3.095,0,.10,.04,.035,.008,s>0?WHT:RED);b.pop().pop()}
  b.box(-4.45,2.08,0,.16,.14,.16,.03,TAN2);b.at(-4.72,2.08,0,0,0,PI).lathe([[-.05,.03],[0,.028],[.015,.016],[.017,0]],12,WHT).pop()}
const rivets2=(b,q)=>{for(let i=0;i<10;i++)b.at(-4.56,1.55+i*.145,q*.040,q*H,0,0).post(0,-.004,0,.007,.008,TAN2,5,.002).pop()};

// ---------- the cabin: a box with a sliding door on each side and two doors at the back
function cabin(b){
  fuselage(b,POD,(x,a)=>inHole(HP,x,a)?null:TAN,{nx:30,na:52,cuts:HP.flatMap(h=>[h.x0,h.x1]),angles:HP.flatMap(h=>[h.a0,h.a1,-h.a0,-h.a1])});liner(b,POD,HP,-1.70,.46,()=>PANEL,.035);
  for(const s of[1,-1]){frame(b,POD,SDOOR,.032,.010,TAN2,s);frame(b,POD,PWIN.rear,.024,.010,DARK,s);
    // door rails, seams, rivets
    b.box(-.66,1.835,s*.785,2.10,.035,.030,.007,TAN2);b.box(-.66,.555,s*.780,2.10,.035,.028,.007,TAN2);seamX(b,POD,-1.55,s*.4,s*2.8,14);seamX(b,POD,-.62,s*.4,s*2.8,14);for(const y of[.70,1.76])for(let i=0;i<9;i++)b.at(-1.50+i*.10,y,s*.766,s*H,0,0).post(0,-.004,0,.008,.010,TAN2,5,.002).pop();
    // brackets that hold the cabin to the aircraft
    for(const x of[.40,-1.60])b.box(x,1.90,s*.58,.12,.10,.10,.014,STEEL)}
  // back: split line, hinges, windows, handles
  b.box(-1.808,1.20,0,.014,1.06,.018,.003,DARK);for(const s of[1,-1]){b.box(-1.808,1.42,s*.30,.014,.38,.36,.010,GLASS);for(const[y,h]of[[1.625,.03],[1.215,.03]])b.box(-1.812,y,s*.30,.018,h,.42,.005,TAN2);for(const z of[.105,.495])b.box(-1.812,1.42,s*z,.018,.42,.03,.005,TAN2);for(const y of[.86,1.10,1.70])b.box(-1.80,y,s*.60,.05,.09,.05,.010,STEEL)}b.box(-1.83,1.10,.07,.03,.16,.03,.008,DARK);
  // floor, ceiling and two rows of three seats, facing forward
  b.box(-.60,FLOOR-.02,0,2.14,.04,1.40,.006,DARK);b.box(-.60,1.83,0,2.0,.02,1.2,.005,CANV);b.box(.44,1.20,0,.03,1.16,1.38,.008,PANEL);
  for(const x of[-1.42,-.72]){for(const z of[-.44,0,.44]){b.box(x+.03,FLOOR+.34,z,.40,.06,.40,.018,OLV);b.at(x-.185,FLOOR+.68,z,0,0,.10).box(0,0,0,.05,.62,.40,.018,OLV).pop();for(const k of[-.09,.09])b.tube([[x-.16,FLOOR+.92,z+k],[x-.125,FLOOR+.70,z+k],[x-.09,FLOOR+.42,z+k],[x+.05,FLOOR+.385,z+k*.4]],.010,STRAP,4,8);b.box(x+.05,FLOOR+.385,z,.05,.018,.05,.004,STEEL)}
    for(const z of[-.6,-.2,.2,.6])b.bar([x+.05,FLOOR,z],[x,FLOOR+.32,z],.014,STEEL,6);b.bar([x+.18,FLOOR+.30,-.64],[x+.18,FLOOR+.30,.64],.014,STEEL,6)}
  for(const s of[1,-1])b.bar([-.45,1.70,s*.60],[.30,1.70,s*.60],.014,STEEL,7)}
function door(b){ // drawn shut on the right side; the unit slides it back
  const h=SDOOR,W=[h.a0-.03,h.a1+.03];plate(b,POD,[h.x0-.03,h.x1+.03],W,.050,TAN,{nx:8,na:14,bevel:.012,base:.016});const w=box(POD,h.x0+.12,h.x1-.12,1.24,1.68);plate(b,POD,[w.x0,w.x1],[w.a0,w.a1],.055,GLASS,{nx:4,na:5,bevel:.006,base:.04});frame(b,POD,w,.026,.062,DARK,1);
  for(const y of[.80,1.04]){const a=ang(POD,0,y);plate(b,POD,[h.x0+.08,h.x1-.08],[a,a+.03],.058,TAN2,{nx:6,na:1,bevel:.006,base:.04})}b.box(h.x1-.08,1.12,.835,.13,.035,.035,.008,DARK);for(const x of[h.x0+.10,h.x1-.10])for(const y of[.585,1.80])b.box(x,y,.80,.10,.05,.05,.008,STEEL);
  const g=(x,y)=>[x,y,.782];b.loft([[h.x0,.64,.784],[h.x1,.64,.784],[h.x1,.64,.794],[h.x0,.64,.794]],[[h.x0,1.20,.784],[h.x1,1.20,.784],[h.x1,1.20,.794],[h.x0,1.20,.794]],.002,PANEL)}

// ---------- pilots' seats and instruments
function pilotSeat(b,z){b.at(1.72,FLOOR+.02,z);for(const s of[-.16,.16])b.box(.02,.10,s,.46,.18,.03,.006,STEEL);b.box(.03,.25,0,.46,.09,.44,.025,OLV);b.at(-.21,.60,0,0,0,.14).box(0,0,0,.08,.72,.44,.025,OLV).box(-.05,.02,0,.02,.78,.48,.010,DARK).box(.01,.45,0,.08,.18,.26,.025,OLV).pop();for(const s of[-1,1])b.tube([[-.22,.96,s*.09],[-.13,.74,s*.10],[-.11,.45,s*.09],[.04,.31,s*.03]],.013,STRAP,5,9);b.box(.05,.305,0,.07,.02,.07,.004,STEEL);b.pop()}
function inside(b){
  liner(b,S,HS,.66,3.45,()=>DARK,.035);b.at(3.430,.958,0,0,0,0,[1,.76,1]).cyl(0,.01,.298,DARK,28,.002).pop();b.box(1.85,FLOOR-.005,0,2.2,.03,1.40,.006,DARK);b.box(.72,1.28,0,.03,1.3,1.4,.008,PANEL);
  b.at(2.62,1.16,0,0,0,.24);b.box(.05,0,0,.12,.36,1.06,.020,BLK);b.box(.04,.195,0,.24,.022,1.12,.008,BLK);for(const z of[-.36,-.12,.12,.36]){b.box(-.014,.03,z,.008,.22,.19,.004,DARK).box(-.020,.036,z,.005,.17,.155,.002,GLASS);for(const k of[-.06,-.02,.02,.06])b.box(-.020,-.072,z+k,.006,.012,.020,.002,STEEL)}for(let i=0;i<8;i++)b.at(-.012,-.13,-.42+i*.12,0,PI,0).cyl(0,.012,.018,i%3?STEEL:RED,10,.003).pop();b.pop();
  b.loft([[2.70,FLOOR,-.14],[2.70,FLOOR,.14],[1.95,FLOOR,.14],[1.95,FLOOR,-.14]],[[2.60,1.02,-.14],[2.60,1.02,.14],[1.95,.90,.14],[1.95,.90,-.14]],.012,DARK);for(let i=0;i<5;i++)for(const z of[-.065,.065])b.at(2.05+i*.12,.927+i*.022,z,0,0,.18).box(0,0,0,.10,.012,.11,.004,BLK).box(.02,.010,.025,.018,.012,.018,.003,STEEL).pop();
  for(const z of[-.40,.40]){b.tube([[2.20,FLOOR,z],[2.28,.88,z],[2.16,1.08,z],[2.17,1.18,z]],.015,BLK,7,12);b.at(2.17,1.22,z,0,0,-.1).box(0,0,0,.045,.13,.045,.013,BLK).box(-.03,.045,0,.018,.018,.018,.003,RED).pop();b.tube([[1.56,.76,z-.27],[1.90,.92,z-.27],[1.99,.97,z-.27]],.014,BLK,6,8);for(const k of[-.10,.10])b.at(2.72,.80,z+k,0,0,-.4).box(0,0,0,.025,.14,.085,.006,STEEL).pop();pilotSeat(b,z)}
  b.box(2.02,2.10,0,.40,.06,.34,.012,DARK);for(let i=0;i<5;i++)for(const z of[-.10,-.03,.03,.10])b.box(1.88+i*.07,2.064,z,.035,.018,.022,.003,i%2?STEEL:BLK);b.at(2.62,1.86,0).box(0,0,0,.06,.06,.07,.012,BLK).box(-.031,0,0,.004,.038,.048,.002,GLASS).pop()}
function glazing(b){for(const s of[1,-1]){for(const k in PANES){const h=PANES[k];plate(b,S,[h.x0,h.x1],[s*h.a0,s*h.a1],.003,GLASS,{nx:8,na:8,bevel:.005,base:-.015})}const h=PWIN.rear;plate(b,POD,[h.x0,h.x1],[s*h.a0,s*h.a1],.003,GLASS,{nx:3,na:3,bevel:.005,base:-.015})}}

// ---------- legs and wheels
const MW=[MX,.31,1.24],NW=[GX,.20,.50];
const across=(b,x,y,z,f)=>{b.at(x,y,z,0,-H,0);f();b.pop()};
function legs(b){sides(b,()=>{
    // main leg: straight down from the stub wing beside the cabin, with a brace and a scissor link
    b.post(MX,1.10,1.07,.062,.90,TAN,20,.010);b.post(MX,1.06,1.07,.072,.07,DARK,20,.008);b.post(MX,.50,1.07,.042,.60,STEEL,18,.005);b.post(MX,.24,1.07,.060,.30,TAN2,20,.010);across(b,MX,.31,1.06,()=>b.cyl(0,.34,.036,STEEL,16,.005));
    b.bar([MX+.05,1.22,1.05],[MX+.42,1.94,.92],.030,TAN2,12);b.bar([MX,1.30,1.02],[MX,1.72,.80],.024,TAN2,10);
    b.loft([[MX-.13,.84,1.04],[MX-.10,.84,1.04],[MX-.10,.84,1.10],[MX-.13,.84,1.10]],[[MX-.07,1.10,1.03],[MX-.04,1.10,1.03],[MX-.04,1.10,1.11],[MX-.07,1.10,1.11]],.005,STEEL);b.loft([[MX-.07,.50,1.03],[MX-.04,.50,1.03],[MX-.04,.50,1.11],[MX-.07,.50,1.11]],[[MX-.13,.82,1.04],[MX-.10,.82,1.04],[MX-.10,.82,1.10],[MX-.13,.82,1.10]],.005,STEEL);
    b.tube([[MX+.07,1.40,1.07],[MX+.09,.9,1.08],[MX+.08,.5,1.09],[MX+.05,.36,1.12]],.009,BLK,5,12);
    // front leg: short strut from the side of the cockpit, fork that swings freely
    b.box(GX-.02,.66,.52,.26,.16,.16,.03,TAN2);b.post(GX+.02,.46,.52,.045,.22,TAN2,18,.008);b.post(GX+.02,.38,.52,.030,.12,STEEL,16,.004);for(const q of[-1,1])b.loft([[GX-.05,.18,.50+q*.075],[GX+.02,.18,.50+q*.075],[GX+.02,.18,.50+q*.093],[GX-.05,.18,.50+q*.093]],[[GX-.02,.42,.51+q*.055],[GX+.08,.42,.51+q*.055],[GX+.08,.42,.51+q*.085],[GX-.02,.42,.51+q*.085]],.006,TAN2);b.box(GX+.03,.415,.515,.13,.05,.19,.012,TAN2);b.bar([GX+.05,.52,.52],[GX-.30,.68,.50],.020,TAN2,10);across(b,GX,.20,.39,()=>b.cyl(0,.22,.018,STEEL,12,.004))})}
function tyre(b,p,r,w){across(b,p[0],p[1],p[2],()=>{const h=w/2;b.lathe([[-h*.95,r*.62],[-h,r*.80],[-h*.82,r*.94],[-h*.45,r*.995],[-h*.38,r*.97],[-h*.28,r],[h*.28,r],[h*.38,r*.97],[h*.45,r*.995],[h*.82,r*.94],[h,r*.80],[h*.95,r*.62]],36,RUB);
  b.lathe([[-h*.62,0],[-h*.62,r*.40],[-h*.80,r*.63],[h*.80,r*.63],[h*.60,r*.44],[h*.35,r*.36],[h*.35,r*.18],[h*.70,r*.16],[h*.74,0]],28,TAN2);for(let i=0;i<6;i++){const a=i/6*TAU;b.at(h*.36,cos(a)*r*.27,sin(a)*r*.27).cyl(0,.010,r*.04,STEEL,6,.002).pop()}})}

// ---------- two rotors on one mast, one above the other
const LOW=[.55,2.98,0],UP=[.55,3.92,0],R0=6.62;
function hub(b,y,top){b.push(new THREE.Matrix4().makeTranslation(0,0,0));const ring=y-.30;
  b.post(0,top?3.05:2.78,0,top?.070:.125,top?.90:.24,STEEL,24,.004);b.post(0,y-.10,0,.15,.20,TAN2,28,.014);for(const k of[-.075,.040])b.post(0,y+k,0,.20,.038,STEEL,30,.008);for(let i=0;i<9;i++){const a=(i+.5)/9*TAU;b.post(cos(a)*.172,y+.077,sin(a)*.172,.012,.018,STEEL,6,.003)}
  if(top){b.post(0,ring-.03,0,.17,.035,DARK,28,.007);b.post(0,ring+.005,0,.19,.04,STEEL,28,.008);b.post(0,ring-.20,0,.105,.17,TAN2,24,.010);b.post(0,y+.09,0,.10,.09,TAN2,22,.010);b.at(0,y+.18,0,0,0,H).lathe([[0,.075],[.05,.068],[.078,.036],[.085,0]],20,DARK).pop()}else{b.post(0,y+.09,0,.12,.12,TAN2,24,.012);b.post(0,y+.21,0,.14,.028,STEEL,24,.006)}
  for(let i=0;i<3;i++){b.at(0,0,0,0,i*TAU/3,0);b.box(0,y,.24,.13,.115,.15,.016,STEEL);b.loft([[-.062,y-.058,.30],[.062,y-.058,.30],[.062,y+.058,.30],[-.062,y+.058,.30]],[[-.048,y-.042,.82],[.048,y-.042,.82],[.048,y+.042,.82],[-.048,y+.042,.82]],.014,TAN2);for(let k=0;k<4;k++)for(const q of[-1,1])b.at(q*(.060-.003*k),y,.38+k*.11,0,0,-q*H).post(0,-.004,0,.012,.012,STEEL,6,.003).pop();
    b.box(0,y,.90,.11,.085,.14,.013,TAN2);for(const q of[-.03,.03])b.post(q,y-.055,.91,.014,.11,STEEL,8,.003);b.loft([[.045,y-.025,.40],[.045,y-.025,.50],[.045,y+.018,.50],[.045,y+.018,.40]],[[.20,y-.038,.26],[.20,y-.038,.31],[.20,y-.004,.31],[.20,y-.004,.26]],.006,TAN2);const f=top?ring+.02:y-.16;b.bar([.19,y-.018,.28],[.165,f,.09],.012,STEEL,8);b.pop()}b.pop()}
function blade(b,y,flip){b.push(new THREE.Matrix4().makeScale(flip,1,1));const at=r=>y-.0058*r*r;
  wing(b,[[.92,.13,.055],[1.30,.13,.048],[1.62,.16,.042],[1.70,.29,.042],[2.5,.31,.042],[3.6,.31,.040],[4.8,.31,.038],[5.9,.31,.034],[6.30,.31,.028],[6.50,.24,.020],[R0-.003,.16,.010]].map(([r,c,t])=>({le:[.075+(r>1.65?.012:0)-(r>6.3?.30*(r-6.3):0),at(r),r],chord:c,thick:t,twist:.09-.021*r})),(u,t)=>t<.08?STEEL:u>.90&&u<.94?CANV:DARK,{n:8});for(const r of[1.76,1.88])for(const x of[.03,-.05])b.post(x,at(r)+.010,r,.012,.018,STEEL,6,.003);b.pop()}

// text and star that follow the skin
const text=(t,c)=>(g,w,h)=>{g.fillStyle=c;g.font=`700 ${h*.92}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54)},star=(g,w,h)=>{const p=(R,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-H,r=i%2?R*.382:R;g[i?'lineTo':'moveTo'](w/2+cos(a)*r,h*.53+sin(a)*r)}g.fill()};p(w*.48,'#8f918a');p(w*.39,'#5c1f1a')};
function drape(d,s,xc,yc,w,h,sd){const N=10,M=5,g=new THREE.PlaneGeometry(w,h,N,M),p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){const X=xc+sd*p.getX(i),a=sd*ang(s,X,yc+p.getY(i)),c=s(X,a,.008),k=s.normal(X,a);p.setXYZ(i,c.x,c.y,c.z);q.setXYZ(i,k.x,k.y,k.z)}d.geometry=g;d.name='marking';return d}

export function build(){
  const mat=skinMat(meta,Object.values(PAINT.russia)),root=new THREE.Group(),shape=f=>{const b=new Builder();f(b);return b.geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},group=(n,...p)=>{const g=new THREE.Group();g.name=n;g.position.set(...p);return g};
  const body=mesh(shape(outer),'body'),glass=mesh(shape(glazing),'glazing');root.add(body,glass,mesh(shape(cabin),'cabin'),mesh(shape(inside),'interior'),mesh(shape(legs),'landing_gear'));
  // cabin doors stand open, slid back along their rails. Moving them forward by the same amount shuts them
  const dg=shape(door),doors=[1,-1].map(s=>{const g=group(s>0?'door_right':'door_left',-.92,0,s*.012),m=mesh(dg,g.name+'_mesh');if(s<0)m.scale.z=-1;g.add(m);root.add(g);return g});
  const hang=(p,g,n,y)=>{const m=mesh(g,n);m.position.y=-y;p.add(m);return m};
  // wheels: left and right share a shape
  const wheels=[];for(const[p,w,n]of[[MW,.20,'main_wheel'],[NW,.11,'nose_wheel']]){const g=shape(b=>tyre(b,[0,p[1],0],p[1],w));for(const s of[1,-1]){const q=group(n+(s>0?'_right':'_left'),p[0],p[1],s*p[2]),m=hang(q,g,q.name+'_mesh',p[1]);if(s<0)m.rotation.y=PI;root.add(q);wheels.push({node:q,radius:p[1]})}}
  // the rotors turn opposite ways, so their blades are mirror images. The three blades of a rotor share one shape
  const rotor=(name,p,top,rest)=>{const R=group(name,...p),g=shape(b=>blade(b,p[1],top?-1:1));hang(R,shape(b=>hub(b,p[1],top)),name+'_hub',p[1]);for(let i=0;i<3;i++){const h=group(`${name}_${i+1}`,0,0,0);h.rotation.y=i*TAU/3;hang(h,g,`${name}_blade_${i+1}`,p[1]);R.add(h)}R.rotation.y=rest;root.add(R);return R};
  const lower=rotor('lower_rotor',LOW,false,.35),upper=rotor('upper_rotor',UP,true,.96);
  for(const s of[1,-1]){root.add(drape(decal(text('17','#b9a24a'),.36,.30,256,3+s),TOP,-.95,2.22,.36,.30,s));const d=decal(star,.34,.34,256,8+s);d.geometry=new THREE.PlaneGeometry(.34,.34);d.name='marking';d.position.set(-4.46,2.62,s*(FT+.055));d.rotation.y=(s>0?0:PI)+s*.12;root.add(d)}
  const eye=new THREE.Object3D();eye.position.set(1.80,1.70,-.40);root.add(eye);const muzzle=new THREE.Object3D();muzzle.position.set(3.70,.93,0);root.add(muzzle);
  // where the six sit, and which way they face
  const seats=[-.72,-1.42].flatMap((x,r)=>[-.44,0,.44].map((z,i)=>{const o=group(`seat_${r*3+i+1}`,x+.03,FLOOR+.38,z);root.add(o);return o}));
  return{root,skin:true,body,glazing:glass,doors,seats,wheels,rotors:[{node:lower,name:'lower_rotor',axis:'y',diameter:R0*2,speed:30,rest:.35},{node:upper,name:'upper_rotor',axis:'y',diameter:R0*2,speed:-30,rest:.96}],eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
