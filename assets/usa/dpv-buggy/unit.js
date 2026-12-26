// Desert Patrol Vehicle: the later Chenowth Advanced Light Strike Vehicle. Open tube frame, crew of three. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,CLOTH,bolts as rawBolts,decal} from '../../../core/parts.js';
import {infantryMat} from '../../../core/world.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,CANVAS} from '../../../core/surface.js';
import {RunningGear} from '../../../core/running.js';
import {E as F} from '../../../core/body.js';
import {strap} from '../../../core/sculpt.js';
import {m249} from '../../../core/kit-usa.js';
import {R as RIFLE} from '../../../core/body.js';
import {beltOf} from '../../../core/kit-classes.js';
import {jerryCan,shade,torus} from '../../../core/base.js';
import {ammoCan} from '../../../core/base-machine-gun-nest.js';
import {m2,B} from '../../../core/gun-dpv-buggy.js';
import {pose,body,head,follow,mount} from '../../../core/crew-dpv-buggy.js';

export const meta={
  id:'dpv-buggy',name:'Desert Patrol Vehicle',faction:'usa',kind:'vehicle',
  what:'Fast scout',place:40,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size of the Advanced Light Strike Vehicle: 161 x 83 inches. No gun reaches past the nose, so overall equals the hull
  size:{hull:4.09,width:2.11,overall:4.09},
  contact:[1.75,.86],           // half length and half width of the shaded ground patch underneath
  shelter:[.60,.40],            // running gear inside this half width and below this height is kept dark
  gunLimits:[-10,30],           // depression and elevation, degrees
  view:{close:4.6,look:1.25,soft:1.0},
  sources:['https://en.wikipedia.org/wiki/Chenowth_Advanced_Light_Strike_Vehicle','https://en.wikipedia.org/wiki/Light_Strike_Vehicle','https://www.globalmilitary.net/vehicles/light-strike-vehicle/','https://inetres.com/gp/military/infantry/mg/M2.html'],
  known:[
    'The version is the Advanced Light Strike Vehicle: 161 x 83 x 79 inches (4.09 x 2.11 x 2.01 m). The sister Light Strike Vehicle is published at 4.08 x 2.11 x 2.01 m, so the two agree. Another source gives 4.25 x 2.11 x 1.9 m, which matches the later Spider made in Singapore',
    'The published height is taken as the cage without its gunner. Here the cage and ring are 1.90 m high and the gunner\'s helmet reaches 2.4 m',
    'No drawing with a wheelbase was found. The 2.68 m wheelbase, the 0.84 m tyres and the layout of the tubes are worked out by eye',
    'The published ride height is 0.41 m. The floor here is at 0.42 m, but the suspension arms hang lower',
    'The engine is a general flat four with a turbocharger, not an exact copy of the real diesel',
    'The arms of both gunners stretch a little as their guns move, because they bend smoothly instead of at the elbow',
    'The front gunner\'s gun is a separate part on its pivot, but nothing in the viewer moves it',
    'The driver\'s hands and the steering wheel don\'t turn when the front wheels steer',
    'Wheels, springs and arms don\'t move over bumps yet',
    'The ammunition belts don\'t move. The two rocket tubes on the cage are for show',
    'The whip aerials are tied down, so the big gun can swing over them'
  ]
};
const {main:TAN,dark:TAN2,panel:PANEL}=PAINT.usa,CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),BAG=on(MAT.olive,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const ALLOY=shade(STEEL,1.55,{r:.55,m:.6}),RUST=shade(STEEL,.85,{r:.75,m:.5}),HOSE=shade(DARK,.7,{r:.8,m:0}),AMBER=shade(BRASS,1.5);
const {PI,cos,sin,hypot}=Math,V=p=>new THREE.Vector3(...p),mirror=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};
const bolts=(b,l,m=STEEL,r=.010,h=.008)=>rawBolts(b,l,m,r,h),nut=(b,x,y,z,r,h,mat,n=6)=>b.at(x,y,z).lathe([[0,r],[h,r],[h,0]],n,mat).pop();
const across=(b,x,y,z0,z1,r,mat,n=14,e=.005)=>b.at(x,y,z0,0,-PI/2,0).cyl(0,z1-z0,r,mat,n,e).pop();
const T1=.0225,T2=.0165; // main and light frame tubes, radius

// ---------- pieces
// frame tube along points, with proper bends of radius R instead of kinks
function pipe(b,pts,r=T1,mat=TAN,R=.09,seg=9){const P=pts.map(V),L=[P[0]];
  for(let i=1;i<P.length-1;i++){const a=P[i-1].clone().sub(P[i]),c=P[i+1].clone().sub(P[i]),k=Math.min(R,a.length()*.45,c.length()*.45);a.setLength(k).add(P[i]);c.setLength(k).add(P[i]);for(let j=0;j<=5;j++){const t=j/5;L.push(a.clone().multiplyScalar((1-t)**2).addScaledVector(P[i],2*t*(1-t)).addScaledVector(c,t*t))}}
  L.push(P.at(-1));let n=null;const S=L.map((p,i)=>{const t=L[Math.min(L.length-1,i+1)].clone().sub(L[Math.max(0,i-1)]).normalize();if(!n)n=Math.abs(t.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0);n=n.clone().addScaledVector(t,-n.dot(t)).normalize();const m=t.clone().cross(n);
    return[...Array(seg).keys()].map(k=>{const a=k/seg*2*PI,d=n.clone().multiplyScalar(cos(a)).addScaledVector(m,sin(a));return[p.clone().addScaledVector(d,r),d]})});
  for(let i=1;i<S.length;i++)for(let k=0;k<seg;k++){const j=(k+1)%seg,q=[S[i-1][k],S[i-1][j],S[i][j],S[i][k]];b.fan(q.map(v=>v[0]),q.map(v=>v[1]),mat,0)}return b}
const along=(b,p,q,f)=>{const a=V(p),d=V(q).sub(a),l=d.length();b.push(new THREE.Matrix4().compose(a,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),d.normalize()),new THREE.Vector3(1,1,1)));f(l);b.pop()};
// straight tube with a weld bead at both ends
const weld=(b,p,q,r=T2,mat=TAN,seg=8,at=T1)=>{b.bar(p,q,r,mat,seg);along(b,p,q,l=>{for(const[x,s]of[[at,1],[l-at,-1]])b.lathe((s>0?[[x-.003,r+.006],[x+.005,r+.0065],[x+.010,r]]:[[x-.010,r],[x-.005,r+.0065],[x+.003,r+.006]]),seg,TAN2)})};
// flat plate from its corners, w thick towards its own front
function sheet(b,pts,w,mat,e=.004){const P=pts.map(V),n=P[1].clone().sub(P[0]).cross(P[2].clone().sub(P[0])).normalize().multiplyScalar(w/2);return b.loft(P.map(p=>p.clone().sub(n).toArray()),P.map(p=>p.clone().add(n).toArray()),e,mat)}
// triangular gusset in a corner c between two tubes
const gusset=(b,c,p,q,k=.09)=>{const C=V(c),g=t=>V(t).sub(C).setLength(k).add(C).toArray();sheet(b,[c,g(p),g(q)],.006,TAN2,.0015)};
// coil spring round a shock absorber
function coilover(b,lo,hi,{r=.052,turns=8,can=true}={}){along(b,lo,hi,l=>{
  b.cyl(.03,l*.55,.024,DARK,12,.004).cyl(l*.5,l-.03,.012,ALLOY,10,.002).cyl(l*.13,l*.17,r+.010,TAN2,16,.004).cyl(l*.86,l*.90,r+.010,TAN2,16,.004);
  const pts=[];for(let i=0;i<=turns*9;i++){const a=i/9*2*PI;pts.push([l*.17+l*.69*i/(turns*9),cos(a)*r,sin(a)*r])}
  const P=pts.map(V),sg=5,S=P.map((p,i)=>{const a=i/9*2*PI,o=new THREE.Vector3(0,cos(a),sin(a)),x=new THREE.Vector3(1,0,0);return[...Array(sg).keys()].map(k=>{const u=k/sg*2*PI,d=o.clone().multiplyScalar(cos(u)).addScaledVector(x,sin(u));return[p.clone().addScaledVector(d,.0075),d]})});
  for(let i=1;i<S.length;i++)for(let k=0;k<sg;k++){const j=(k+1)%sg,q=[S[i-1][j],S[i-1][k],S[i][k],S[i][j]];b.fan(q.map(v=>v[0]),q.map(v=>v[1]),shade(TAN,.62,{p:.3,m:.2}),0)}
  if(can){b.at(l*.62,0,r+.045).cyl(0,l*.30,.022,ALLOY,10,.004).pop();for(const u of[.66,.86])b.box(l*u,0,r*.5+.010,.018,.030,r+.035,.004,DARK)}});
  for(const p of[lo,hi])across(b,p[0],p[1],p[2]-.030,p[2]+.030,.020,STEEL,10,.004)}

// ---------- wheel, on the right side. The spare is the same shape
const WX=[1.42,-1.26],WR=.42,ZC=.900;
function wheel(){
  const b=new Builder();b.at(0,WR,ZC,0,-PI/2,0); // +x points outward
  b.lathe([[-.10,.205],[-.128,.225],[-.147,.290],[-.143,.345],[-.120,.388],[.120,.388],[.143,.345],[.147,.290],[.128,.225],[.10,.205]],36,RUB);
  const N=20,st=2*PI/N,at=(x,r,a)=>[x,r*cos(a),r*sin(a)];
  for(let i=0;i<N;i++)for(const s of[1,-1]){const a=(i+(s>0?0:.5))*st,w=st*.27;
    const c=R=>[at(s*.008,R,a-w-.03*s),at(s*.066,R,a-w+.03*s),at(s*.066,R,a+w*.9+.03*s),at(s*.008,R,a+w*.9-.03*s)];b.loft(c(.380),c(WR),.007,RUB);
    const o=(R,k)=>[at(s*(.082+k),R,a+st*.22-w),at(s*(.153-k*2),R-.016,a+st*.22-w*.9),at(s*(.153-k*2),R-.016,a+st*.22+w*.9),at(s*(.082+k),R,a+st*.22+w)];b.loft(o(.372,0),o(WR-.002,.003),.007,RUB);
    if(i%2)b.at(s*.148,0,0,a,0,0).box(0,.318,0,.010,.050,.040,.003,RUB).pop()}
  // steel rim with its bolted locking ring, dished centre, hub
  b.lathe([[.096,.214],[.133,.226],[.143,.214],[.138,.190],[.105,.184],[.075,.170],[.050,.120],[.058,.085],[.110,.075],[.116,.060],[.116,0]],30,TAN2,[TAN,TAN,TAN,TAN2,TAN2,TAN,TAN,DARK,DARK,DARK]);
  for(let i=0;i<16;i++){const a=i/16*2*PI;nut(b,.138,cos(a)*.203,sin(a)*.203,.008,.009,STEEL)}for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;b.at(.064,cos(a)*.145,sin(a)*.145,0,0,-.0).lathe([[0,.017],[.003,.013],[.003,0]],10,HOLE,[TAN2,HOLE]).pop()}
  for(let i=0;i<5;i++){const a=i/5*2*PI;nut(b,.054,cos(a)*.100,sin(a)*.100,.012,.022,STEEL)}nut(b,.116,0,0,.018,.012,STEEL,8);
  // back: barrel, brake disc and calliper
  b.lathe([[-.112,0],[-.112,.05],[-.06,.055],[-.06,.150],[-.045,.150],[-.040,.180],[-.098,.208]],24,RUST,[DARK,DARK,RUST,RUST,DARK,TAN2]);b.at(-.052,0,0,.6).box(0,.125,0,.055,.055,.09,.010,DARK).pop();
  b.pop();return b.geometry()}

// ---------- frame. Side points of the right half
const FL=.42,DK=[.92,.93,.60],AP=[.50,1.60,.53],MH=[0,1.865,.53],RH=[-.98,1.865,.50],RB=[-1.78,.93,.38],LB=[-1.78,.52,.34],ML=[-.03,FL,.60],MM=[-.02,.86,.62];
function frame(){
  const b=new Builder();
  mirror(b,()=>{
    pipe(b,[[1.80,.54,.23],[1.20,.44,.47],[.94,FL,.60],[-.68,FL,.60],[-.92,.44,.42],LB],T1,TAN,.10);      // lower rail
    pipe(b,[[1.80,.73,.23],[1.20,.88,.46],DK,[.55,.84,.62],MM,[-.68,.86,.62],[-.95,.92,.42],RB],T1,TAN,.08); // sill rail
    pipe(b,[DK,AP,MH,RH,RB],T1,TAN,.13,10);                                                                      // roll cage in one bent tube
    // uprights and braces, each welded at both ends
    weld(b,[1.80,.54,.23],[1.80,.73,.23],T1);weld(b,[1.20,.44,.47],[1.20,.88,.46]);weld(b,[.94,FL,.60],DK);weld(b,[-.68,FL,.60],[-.68,.86,.62]);weld(b,LB,RB,T1);weld(b,[-.95,.44,.42],[-.95,.92,.42]);
    weld(b,[1.20,.44,.47],[1.78,.72,.235]);weld(b,[1.20,.86,.46],[.94,FL+.02,.60]);weld(b,[.94,FL,.60],[.42,.83,.62]);weld(b,[-.95,.45,.42],RB);
    weld(b,[-.02,1.42,.585],[-.68,.87,.62]);weld(b,[0,1.80,.54],[-1.05,.93,.415]);weld(b,[-.01,1.42,.585],AP);weld(b,[-1.30,1.53,.455],[-1.05,.93,.415]);
    // gussets at the joints that carry load
    gusset(b,DK,[.55,.84,.62],AP);gusset(b,AP,DK,MH,.11);gusset(b,[-.005,1.84,.535],AP,[-.02,.86,.62],.12);gusset(b,[-.005,1.84,.535],RH,[-.02,.86,.62],.12);gusset(b,RH,MH,RB,.12);gusset(b,MM,[-.6,.86,.62],[0,1.8,.55]);gusset(b,MM,[.5,.84,.62],[0,1.8,.55]);gusset(b,RB,RH,LB);gusset(b,[1.20,.44,.47],[1.2,.88,.46],[1.8,.54,.23])});
  // main hoop, one bent tube from floor to floor
  pipe(b,[[-.03,FL,-.60],[-.02,.86,-.62],[-.02,1.30,-.60],[0,1.862,-.52],[0,1.862,.52],[-.02,1.30,.60],[-.02,.86,.62],[-.03,FL,.60]],T1,TAN,.10,10);
  // cross tubes
  const cr=(x,y,z,r=T2)=>weld(b,[x,y,-z],[x,y,z],r);cr(AP[0],AP[1],AP[2],T1);cr(...DK,T1);cr(...RH,T1);cr(...RB,T1);cr(...LB);cr(.94,FL,.60);cr(-.68,FL,.60);cr(-.95,.92,.42);cr(1.20,.88,.46);cr(1.20,.44,.47);cr(1.80,.54,.23,T1);cr(1.80,.73,.23);cr(-.02,1.20,.60);cr(.30,FL,.60);cr(-1.42,1.351,.435);
  weld(b,[-.05,.88,-.60],[-.03,1.19,0]);weld(b,[-.05,.88,.60],[-.03,1.19,0]);
  // front bumper loop, rear bumper loop with uprights
  pipe(b,[[1.62,.60,-.30],[1.96,.60,-.32],[2.020,.60,-.20],[2.020,.60,.20],[1.96,.60,.32],[1.62,.60,.30]],T1,TAN2,.09,10);pipe(b,[[1.80,.73,-.23],[1.985,.80,-.19],[1.985,.80,.19],[1.80,.73,.23]],T2,TAN2,.07);for(const z of[-.15,.15])weld(b,[2.018,.60,z],[1.985,.80,z],T2,TAN2);
  pipe(b,[[-1.70,.56,-.36],[-1.98,.56,-.40],[-2.022,.56,-.28],[-2.022,.56,.28],[-1.98,.56,.40],[-1.70,.56,.36]],T1,TAN2,.09,10);
  mirror(b,()=>{pipe(b,[[-1.98,.565,.36],[-2.00,.86,.36],[-1.80,.93,.36]],T2,TAN2,.07);
    // suspension mounts on the frame
    for(const[x,y,z]of[[1.60,.485,.31],[1.20,.445,.47],[1.58,.66,.32],[1.24,.70,.46]])b.box(x,y,z+.015,.075,.07,.06,.008,TAN2),bolts(b,[[x,y,z+.044,PI/2]],STEEL,.013,.012);
    // shock tower and its brace
    weld(b,[1.42,.835,.375],[1.38,1.02,.40],T1);weld(b,[1.20,.88,.46],[1.38,1.02,.40]);weld(b,[1.66,.77,.29],[1.38,1.02,.40]);b.box(1.38,1.035,.40,.085,.05,.09,.008,TAN2)});
  weld(b,[1.38,1.02,-.40],[1.38,1.02,.40]);
  return b.geometry()}

// ---------- floor, skins, suspension, seats, engine, stowage
function hull(){
  const b=new Builder();skins(b);suspension(b);cockpit(b);return b.geometry()}
function skins(b){
  // floor pan and skid plate
  b.box(.13,FL-.005,0,1.62,.008,1.17,.002,TAN2);b.loft([[.94,FL-.012,-.57],[.94,FL-.012,.57],[.94,FL-.003,.57],[.94,FL-.003,-.57]],[[1.20,.432,-.44],[1.20,.432,.44],[1.20,.442,.44],[1.20,.442,-.44]],.002,TAN2);b.loft([[1.20,.432,-.44],[1.20,.432,.44],[1.20,.442,.44],[1.20,.442,-.44]],[[1.90,.560,-.21],[1.90,.560,.21],[1.90,.570,.21],[1.90,.570,-.21]],.002,ALLOY);
  for(const z of[-.36,0,.36])for(let i=0;i<4;i++)b.box(-.45+i*.36,FL+.003,z,.22,.006,.012,.002,TAN2);b.box(-1.30,.485,0,.78,.008,.66,.002,ALLOY);
  // sloping bonnet in three skins, with bolts, a joint and a louvre
  const y=x=>x>1.20?.90-(x-1.20)*.250:.955-(x-.92)*.1964,w=x=>x>1.20?.435-(x-1.20)*.375:.57-(x-.92)*.482;const pan=(a,c)=>b.loft([[a,y(a),-w(a)],[a,y(a),w(a)],[a,y(a)+.010,w(a)],[a,y(a)+.010,-w(a)]],[[c,y(c),-w(c)],[c,y(c),w(c)],[c,y(c)+.010,w(c)],[c,y(c)+.010,-w(c)]],.003,TAN);pan(.935,1.195);pan(1.205,1.795);
  for(const x of[.97,1.16,1.24,1.50,1.76])mirror(b,()=>bolts(b,[[x,y(x)+.010,w(x)-.035]],TAN2,.012,.007));for(let i=0;i<5;i++)b.at(1.01+i*.032,y(1.01+i*.032)+.012,-.26,0,0,.35).box(0,0,0,.022,.004,.22,.0015,TAN2).pop();
  // side skins: nose and lower cockpit side
  mirror(b,()=>{sheet(b,[[1.22,.46,.468],[1.78,.555,.245],[1.78,.715,.245],[1.22,.865,.462]],.006,TAN2);sheet(b,[[.90,.445,.612],[.02,.445,.612],[.02,.835,.632],[.52,.815,.632],[.90,.895,.614]],.006,TAN);bolts(b,[[.84,.50],[.45,.48],[.08,.50],[.08,.79],[.48,.77],[.84,.84]].map(([x,q])=>[x,q,.617+(q-.445)*.045,PI/2]),TAN2);
    // headlights on brackets inside the bumper, indicators
    b.at(1.885,.775,.135).lathe([[-.055,0],[-.055,.03],[-.02,.066],[.030,.072],[.036,.066],[.030,.058]],20,DARK).lathe([[.026,.060],[.036,.035],[.040,0]],20,WHT).pop();b.box(1.84,.71,.135,.03,.09,.05,.006,TAN2);b.box(1.83,.66,.235,.05,.05,.06,.008,DARK);b.box(1.858,.66,.235,.010,.038,.045,.003,AMBER);
    // tail lights
    b.box(-2.005,.74,.36,.05,.07,.10,.008,DARK);b.box(-2.031,.74,.36,.008,.050,.080,.003,RED);
    // tow eyes
    b.prism([[2.0,.57],[2.042,.55],[2.042,.50],[1.98,.49],[1.90,.54]],.215,.232,.004,TAN2);torus(b,2.022,.50,.2235,.022,.007,STEEL,0,0,0,10)});
  // winch between the bumper tubes with its rope and hook
  b.box(1.89,.655,0,.13,.020,.42,.005,TAN2);across(b,1.89,.705,-.10,.10,.040,shade(ALLOY,.8),18);for(let i=0;i<9;i++)torus(b,1.89,.705,-.088+i*.022,.041,.0085,STEEL,0,0,0,12);for(const z of[-.155,.155])across(b,1.89,.705,z-.05,z+.05,.052,DARK,16);b.box(2.030,.640,0,.018,.060,.20,.005,ALLOY);b.box(2.040,.640,0,.004,.022,.15,.001,HOLE);b.tube([[2.034,.640,.03],[2.038,.605,.045],[2.036,.560,.02]],.007,STEEL,6,8);torus(b,2.032,.535,.015,.020,.007,STEEL);
  // light bar and its brackets on the front of the cage
  b.box(.545,1.672,0,.055,.055,.72,.010,DARK);for(let i=0;i<7;i++){const z=(i-3)*.098;b.at(.572,1.672,z).lathe([[.0,.023],[.006,.023],[.003,.017]],12,DARK).lathe([[.003,.017],[.004,0]],12,WHT).pop();b.box(.516,1.672,z,.012,.044,.05,.002,TAN2)}for(const z of[-.30,.30])b.box(.52,1.632,z,.035,.05,.022,.004,TAN2)}
function suspension(b){
  mirror(b,()=>{
    // front: two wishbones a side with ball joints, upright, steering rod, half shaft, spring
    const a=[1.42,.345,.725],u=[1.42,.545,.700];for(const[p,q,r]of[[[1.60,.485,.335],a,.021],[[1.20,.445,.495],a,.021],[[1.58,.66,.345],u,.016],[[1.24,.70,.485],u,.016]])weld(b,p,q,r,TAN2,8,.03);weld(b,[1.53,.43,.50],[1.29,.410,.585],.012,TAN2,7,.02);
    b.loft([[1.38,.33,.70],[1.46,.33,.70],[1.46,.33,.765],[1.38,.33,.765]],[[1.39,.56,.68],[1.45,.56,.68],[1.45,.56,.745],[1.39,.56,.745]],.010,DARK);for(const p of[a,u])b.post(p[0],p[1]-.035,p[2]-.01,.022,.07,STEEL,10,.006);
    b.bar([1.58,.47,.16],[1.55,.44,.69],.012,STEEL,8);b.at(1.58,.47,.18,0,-PI/2,0).lathe([[0,.016],[.02,.032],[.05,.026],[.07,.032],[.10,.026],[.13,.018]],12,RUB).pop();
    across(b,1.42,.42,.10,.78,.015,STEEL,10);for(const z of[.17,.62])b.at(1.42,.42,z,0,-PI/2,0).lathe([[-.05,.018],[-.045,.045],[-.02,.034],[0,.046],[.02,.034],[.045,.040],[.05,.018]],12,RUB).pop();
    b.box(1.42,.435,.545,.10,.05,.07,.008,TAN2);coilover(b,[1.42,.465,.545],[1.38,1.00,.44]);
    b.tube([[1.30,.90,.44],[1.34,.70,.52],[1.40,.50,.67]],.007,HOSE,5,10);
    // rear: boxed trailing arm, lateral links, two springs, half shaft
    b.loft([[-.70,.415,.585],[-.70,.415,.645],[-.70,.495,.645],[-.70,.495,.585]],[[-1.22,.36,.645],[-1.22,.36,.715],[-1.22,.47,.715],[-1.22,.47,.645]],.010,TAN2);b.box(-.69,.455,.615,.07,.11,.10,.010,TAN2);across(b,-.69,.455,.545,.685,.019,STEEL,10);
    b.box(-1.27,.42,.700,.13,.17,.075,.014,DARK);weld(b,[-1.02,.45,.42],[-1.24,.375,.68],.017,TAN2,8,.03);weld(b,[-1.52,.49,.38],[-1.30,.375,.68],.017,TAN2,8,.03);
    across(b,-1.26,.42,.16,.78,.019,STEEL,10);for(const z of[.22,.61])b.at(-1.26,.42,z,0,-PI/2,0).lathe([[-.05,.022],[-.045,.052],[-.02,.038],[0,.052],[.02,.038],[.045,.046],[.05,.022]],12,RUB).pop();
    coilover(b,[-1.12,.485,.665],[-1.07,1.12,.475],{r:.055,turns:9});coilover(b,[-1.31,.485,.655],[-1.36,1.12,.475],{r:.055,turns:9,can:false});for(const x of[-1.07,-1.36])b.box(x,1.135,.452,.07,.07,.085,.008,TAN2)});
  weld(b,[-1.36,1.13,.44],[-1.36,1.13,-.44],T2);weld(b,[-1.07,1.13,.44],[-1.07,1.13,-.44],T2);
  // front differential, steering rack, drive shaft down the middle
  b.at(1.42,.42,0).lathe([[-.13,0],[-.13,.04],[-.09,.10],[.05,.11],[.09,.07],[.10,0]],16,DARK).pop();across(b,1.58,.47,-.17,.17,.026,ALLOY,12);b.bar([-.90,.44,0],[1.30,.42,0],.024,STEEL,10)}

function seat(b,x,z){ // bucket seat: moulded shell with side bolsters, on runners. x is the hip, at 0.60 m
  const c=shade(CAN2,.80),m=shade(DARK,1.1);b.at(x,0,z);
  b.box(.10,.480,0,.46,.055,.44,.022,c);for(const s of[-1,1]){b.loft([[-.12,.47,s*.20],[.30,.47,s*.20],[.30,.47,s*.245],[-.12,.47,s*.245]],[[-.14,.62,s*.20],[.24,.55,s*.20],[.24,.55,s*.235],[-.14,.62,s*.235]],.014,m)}
  b.at(-.155,.50,0,0,0,.21);b.box(-.030,.34,0,.055,.72,.42,.024,c);b.box(-.052,.36,0,.030,.76,.46,.014,m);for(const s of[-1,1])b.box(.020,.30,s*.215,.12,.46,.040,.016,m);b.box(-.025,.74,0,.060,.12,.24,.022,c);for(const y of[.14,.28,.42])b.box(.0,y,0,.010,.012,.34,.004,shade(c,.6));b.pop();
  for(const s of[-1,1]){b.box(.08,.437,s*.16,.44,.025,.03,.004,STEEL);b.box(.08,.455,s*.16,.05,.03,.04,.004,DARK)}b.pop()}
function cockpit(b){
  for(const z of[-.36,.36])seat(b,.26,z);
  // dashboard: panel with dials, switches, radio
  sheet(b,[[.905,.90,-.57],[.905,.90,.57],[.850,.74,.57],[.850,.74,-.57]],.012,shade(TAN2,.7));b.at(.874,.825,0,0,PI,.33);
  for(const[z,r]of[[.50,.034],[.42,.034],[.30,.026],[.24,.026]]){b.at(.006,.02,z).lathe([[0,r],[.012,r],[.012,r*.82]],16,DARK).lathe([[.010,r*.84],[.010,0]],16,GLASS).pop();b.at(.017,.02,z,r*30).box(0,r*.3,0,.002,r*.7,.003,.0005,WHT).pop()}for(let i=0;i<7;i++){b.box(.012,-.045,.22+i*.045,.014,.016,.012,.002,i%3?STEEL:RED)}
  b.box(.02,.0,-.02,.05,.10,.22,.008,DARK);b.box(.046,.018,-.02,.004,.04,.15,.001,GLASS);for(const z of[-.09,.05])b.at(.045,-.028,z).cyl(0,.016,.012,STEEL,10,.002).pop();b.box(.018,.005,-.36,.04,.09,.20,.008,OLV);b.pop();
  // steering column and wheel
  b.bar([.88,.80,-.36],[.72,.965,-.36],.018,DARK,10);b.at(.70,.98,-.36,0,0,2.584);{const g=new THREE.TorusGeometry(.170,.0125,8,30);g.rotateY(PI/2);b.geo(g,RUB);b.cyl(-.02,.012,.042,DARK,16,.005);for(const a of[0,2.1,-2.1])b.bar([0,sin(a-PI/2)*.03,cos(a-PI/2)*.03],[0,sin(a-PI/2)*.165,cos(a-PI/2)*.165],.008,STEEL,6)}b.pop();
  // pedals, gear levers, hand brake
  for(const z of[-.50,-.40,-.28]){b.at(1.10,.58,z,0,0,-.5).box(0,0,0,.012,.085,.06,.003,STEEL).pop();b.bar([1.11,.60,z],[1.14,.76,z],.007,STEEL,6)}
  for(const[z,h]of[[-.05,.36],[.04,.30]]){b.bar([.48,.43,z],[.44,.43+h,z],.009,STEEL,7);b.bag(.44,.44+h,z,.045,.05,.045,DARK,1,8);b.at(.48,.43,z,0,0,PI/2).lathe([[0,.05],[.03,.04],[.05,.045],[.08,.02]],12,RUB).pop()}
  // behind the seats: fuel cell, its filler, battery box, ammunition cans held by straps
  b.box(-.40,.62,.0,.48,.33,.78,.030,shade(DARK,1.05));for(const z of[-.24,.24]){b.box(-.40,.62,z,.492,.342,.035,.004,TAN2)}b.at(-.30,.785,-.32).post(0,0,0,.04,.03,ALLOY,14,.004).pop();b.tube([[-.45,.79,-.34],[-.50,.87,-.40],[-.80,.80,-.38],[-1.05,.70,-.22]],.012,HOSE,6,16);
  b.box(-.41,.60,.50,.30,.22,.17,.012,DARK);b.box(-.41,.72,.50,.31,.02,.18,.004,HOSE);
  for(const[x,z]of[[-.30,.02],[-.30,.20],[-.50,.10],[-.50,-.08],[-.30,-.15]]){b.at(x,.786,z,0,z*.2,0);ammoCan(b,shade(OLV,.95,{r:.7}),{w:.19,h:.17,d:.15});b.pop()}}

function engine(){
  const b=new Builder(),x=-1.52,y=.70;
  // gearbox ahead of the engine, block, finned cylinders each side, rocker covers
  b.at(-1.20,.45,0).lathe([[-.16,0],[-.16,.13],[-.10,.15],[.02,.12],[.10,.075],[.24,.06],[.25,0]],18,ALLOY).pop();b.box(-1.20,.44,0,.20,.16,.24,.02,ALLOY);
  b.box(x,.66,0,.42,.32,.24,.020,shade(ALLOY,.85));b.box(x,.52,0,.38,.09,.20,.02,DARK);bolts(b,[-.17,0,.17].flatMap(u=>[-.09,.09].map(z=>[x+u,.82,z])),STEEL,.010,.010);
  mirror(b,()=>{for(const u of[-.11,.11]){for(let i=0;i<8;i++)b.box(x+u,.655,.128+i*.0165,.175,.165,.008,.002,ALLOY);b.box(x+u,.655,.19,.13,.12,.15,.008,shade(DARK,1.3))}
    b.box(x,.655,.272,.41,.15,.040,.012,DARK);bolts(b,[-.16,.16].flatMap(u=>[-.05,.05].map(q=>[x+u,.655+q,.292,PI/2])),STEEL,.009,.008);
    // exhaust pipes run back under each side into one collector, then up into the silencer
    for(const u of[-.11,.11])b.tube([[x+u,.585,.20],[x+u,.535,.235],[x+u-.10,.515,.26],[-1.78,.535,.25],[-1.86,.60,.20],[-1.895,.70,.16]],.0165,RUST,8,18);
    for(const u of[-.11,.11])b.tube([[x+u,.735,.19],[x+u,.83,.17],[x,.885,.07]],.017,ALLOY,8,12)});
  // silencer across the back with two tips
  across(b,-1.905,.76,-.27,.27,.068,shade(RUST,1.1),20,.014);for(const z of[-.19,0,.19])across(b,-1.905,.76,z-.010,z+.010,.071,STEEL,20,.003);mirror(b,()=>{b.tube([[-1.905,.80,.16],[-1.915,.88,.16],[-1.955,.94,.16],[-2.015,.955,.16]],.024,RUST,10,14);b.at(-2.015,.955,.16,0,PI,.2).lathe([[-.005,.024],[.012,.026],[.012,.020],[-.03,.019],[-.03,0]],12,RUST,[RUST,RUST,HOLE,HOLE]).pop()});
  // fan housing and belt on the back, alternator, oil filter
  b.at(-1.735,.70,0,0,PI,0).lathe([[0,.155],[.03,.160],[.045,.150],[.030,.135],[.015,.05],[.04,.045],[.04,0]],24,DARK,[DARK,DARK,DARK,HOLE,STEEL,STEEL]).pop();for(let i=0;i<9;i++){const a=i/9*2*PI;b.at(-1.768,.70,0,a).push(new THREE.Matrix4().makeRotationY(.5)).box(0,.09,0,.006,.085,.036,.002,ALLOY).pop().pop()}
  across(b,-1.66,.885,.12,.12+.0,.01,STEEL,6,.001);b.at(-1.56,.90,.17).cyl(-.08,.08,.055,ALLOY,16,.008).pop();b.at(-1.52,.60,-.35).post(0,-.06,0,.036,.10,WHT,14,.006).pop();
  // turbocharger, pipes to the cooler, twin air cleaners
  b.at(-1.70,.885,-.17,0,-PI/2,0);torus(b,0,0,0,.055,.030,RUST,0,PI/2,0,16);b.cyl(-.055,.075,.036,ALLOY,14,.006);b.pop();torus(b,-1.70,.885,-.08,.050,.026,ALLOY,0,0,0,16);
  b.tube([[-1.66,.93,-.08],[-1.56,1.00,-.05],[-1.40,.99,0],[-1.26,1.02,.06]],.026,HOSE,10,16);for(const[p,q]of[[[-1.60,.985,-.07],[-1.55,1.00,-.05]],[[-1.33,1.0,.03],[-1.28,1.02,.055]]])b.bar(p,q,.029,STEEL,12);
  b.at(-1.35,.89,-.23).cyl(-.14,.13,.072,OLV,20,.014).cyl(-.16,-.13,.050,DARK,16,.006).pop();for(const u of[-.07,.06])torus(b,-1.35+u,.89,-.23,.073,.005,STEEL,0,PI/2,0,16);b.tube([[-1.49,.89,-.23],[-1.58,.90,-.24],[-1.68,.89,-.24]],.032,HOSE,10,10);
  b.box(-1.18,1.01,.10,.10,.18,.40,.012,DARK);for(let i=0;i<13;i++)b.box(-1.18,.935+i*.0125,.10,.108,.004,.36,.001,ALLOY);
  b.tube([[-1.18,.93,.24],[-1.30,.88,.30],[-1.48,.80,.29]],.011,HOSE,6,12);b.tube([[-1.18,1.08,-.08],[-1.10,.96,-.24],[-.98,.72,-.26],[-1.10,.52,-.14]],.011,HOSE,6,14);b.tube([[-1.45,.84,.10],[-1.30,.80,.16],[-1.10,.66,.24],[-.72,.56,.28]],.009,RED,5,14);
  b.box(-1.62,.50,0,.05,.10,.60,.010,TAN2);return b.geometry()}

function stowage(){
  const b=new Builder(),X0=-.70,XM=.34,X1=.86,z0=.66,z1=.965,y0=.485,y1=.76;
  const lash=(pts,w=.026)=>strap(b,pts,w,.005,STRAP,p=>[p.x*0,p.y-.55,p.z-.80],false,14);
  mirror(b,s=>{
    // side racks between the wheels: tube baskets with a closed locker at the front
    pipe(b,[[X0,y1,.63],[X0,y1,z1],[X1,y1,z1],[X1,y1,.63]],.0125,TAN,.05,7);pipe(b,[[X0,y0,.61],[X0,y0,z1],[X1,y0,z1],[X1,y0,.61]],.0125,TAN,.05,7);for(let i=0;i<6;i++){const x=X0+.03+i*.195;b.bar([x,y0,z1],[x,y1,z1],.008,TAN2,6)}for(const x of[X0,X0+.5])b.bar([x,y0,.63],[x,y1,z1],.008,TAN2,6);
    b.bar([X0,(y0+y1)/2,z1],[XM,(y0+y1)/2,z1],.008,TAN2,6);b.box((X0+XM)/2,y0-.002,(z0+z1)/2,XM-X0,.006,z1-z0,.002,TAN2);
    b.box((XM+X1)/2,(y0+y1)/2,.815,X1-XM-.03,y1-y0-.03,.27,.014,TAN);b.box((XM+X1)/2,y1-.008,.815,X1-XM-.015,.022,.285,.007,TAN);for(const x of[XM+.13,X1-.13])b.box(x,y1-.045,.955,.035,.07,.012,.003,STEEL);b.tube([[XM+.2,.70,.95],[XM+.2,.70,.972],[X1-.2,.70,.972],[X1-.2,.70,.95]],.006,STEEL,5);
    // rocket tubes along the cage
    b.at(-.60,1.70,.650);b.lathe([[0,.030],[0,.046],[.10,.046],[.105,.0435],[.86,.0435],[.865,.050],[.985,.050],[.985,.034]],18,OLV,[DARK,DARK,DARK,,DARK,DARK,DARK]).lathe([[.985,.034],[.96,0]],16,DARK).pop();b.at(-.60,1.70,.65,0,PI,0).lathe([[0,.030],[-.02,0]],16,HOLE).pop();
    for(const x of[-.44,.13]){b.at(x,1.70,.650).cyl(-.016,.016,.049,TAN2,18,.003).pop();b.bar([x,1.72,.62],[x+.0,x>0?1.79:1.845,.535],.010,TAN2,7)}b.box(-.12,1.752,.650,.16,.018,.030,.004,DARK);b.box(.06,1.765,.655,.03,.045,.024,.003,DARK);b.box(-.02,1.70,.6945,.15,.035,.002,.0006,shade(WHT,.7));strap(b,[[-.40,1.655,.655],[-.2,1.60,.665],[.10,1.655,.655]],.022,.004,STRAP,[0,0,1],false,8)});
  // right rack: rucksack, rolled mat, kit bag. Left rack: two fuel cans, one water can, a bag
  b.bag(-.49,.69,.81,.34,.38,.27,CAN2,3,18);b.bag(-.50,.80,.80,.30,.15,.25,BAG,8,14);b.bag(-.12,.675,.81,.34,.33,.27,CANV,5,18);b.bag(.17,.66,.81,.26,.30,.26,BAG,2,16);
  b.at(-.32,.895,.80).lathe([[0,0],[0,.055],[.02,.07],[.20,.066],[.23,.06],[.26,.069],[.46,.066],[.48,.05],[.48,0]],14,CLOTH.gaiter).pop();
  for(const x of[-.52,-.12,.16])lash([[x,.50,.985],[x,.70,.985],[x,x<-.4?.90:x<.1?.97:.82,.86],[x,x<-.4?.90:x<.1?.97:.82,.74],[x,.76,.645]]);
  for(const[x,m]of[[-.55,OLV],[-.37,TAN2],[-.19,OLV]]){b.at(x,.485,-.82,0,PI/2,0,[.80,.92,.92]);jerryCan(b,m);b.pop()}b.bag(.12,.66,-.81,.34,.32,.27,CAN2,7,18);b.push(new THREE.Matrix4().makeScale(1,1,-1));for(const x of[-.55,-.37,-.19,.12])lash([[x,.50,.985],[x,.74,.965],[x,x<0?.90:.835,.90],[x,x<0?.90:.835,.70],[x,.76,.645]],.022);b.pop();
  // on the bonnet: rolled net across the back edge, shovel
  b.at(1.075,1.008,-.30,0,-PI/2,0).lathe([[0,0],[0,.055],[.02,.078],[.16,.074],[.18,.064],[.21,.079],[.40,.076],[.42,.064],[.45,.078],[.58,.074],[.60,.05],[.60,0]],14,CAN2).pop();
  b.bar([1.30,.905,.19],[1.68,.810,.12],.013,CANV,7);b.loft([[1.28,.90,.12],[1.28,.90,.26],[1.28,.91,.26],[1.28,.91,.12]],[[1.13,.94,.15],[1.13,.94,.23],[1.13,.95,.23],[1.13,.95,.15]],.003,DARK);
  // carrier for the spare wheel, which is a copy of the road wheel
  along(b,[-1.425,1.33,0],[-1.590,1.438,0],l=>{b.box(.008,0,0,.012,.20,.20,.004,TAN2);b.cyl(0,l+.03,.030,STEEL,12,.004)});mirror(b,()=>b.bar([-1.42,1.345,.10],[-1.60,1.135,.36],.014,TAN2,7));
  // whip aerials, tied down forward along the cage
  for(const s of[-1,1]){b.post(-1.70,.95,s*.44,.028,.09,DARK,12);b.box(-1.72,.94,s*.42,.08,.02,.08,.004,TAN2);b.post(-1.70,1.04,s*.44,.016,.10,RUB,10);b.tube([[-1.70,1.12,s*.44],[-1.74,1.55,s*.50],[-1.52,1.90,s*.55],[-1.10,1.93,s*.55],[-.985,1.885,s*.53]],.0055,DARK,5,22)}
  // fire extinguisher by the main hoop, tail rack floor
  b.at(-.10,1.00,-.50).post(0,-.14,0,.045,.27,RED,14,.014).post(0,.13,0,.016,.05,DARK,8,.003).pop();for(const y of[.92,1.07])b.at(-.10,y,-.50).post(0,-.01,0,.048,.02,STEEL,14,.002).pop();
  // rear view mirror on the left pillar
  b.bar([.74,1.24,-.565],[.78,1.27,-.70],.008,DARK,6);b.box(.785,1.27,-.76,.022,.10,.16,.010,DARK);b.box(.772,1.27,-.76,.003,.082,.14,.001,GLASS);
  return b.geometry()}

// ---------- gunner's ring on top of the cage
const TX=-.50,RY=1.875,HX=.46,HY=2.067; // ring centre along the hull, ring height, gun hinge ahead of the centre, hinge height
function ringBase(b){torus(b,TX,RY,0,.485,.021,TAN,PI/2,0,0,40);for(let i=0;i<4;i++){const a=PI/4+i*PI/2;b.at(TX+cos(a)*.50,RY-.010,sin(a)*.50,0,-a,0).box(.0,0,0,.10,.040,.07,.008,TAN2).pop();bolts(b,[[TX+cos(a)*.525,RY+.01,sin(a)*.525]],STEEL,.011,.010)}
  mirror(b,()=>{b.bar([TX+.35,RY-.01,.35],[TX+.35,1.862,.53],.018,TAN,8);b.bar([TX-.35,RY-.01,.35],[TX-.35,1.862,.515],.018,TAN,8)})}
function turret(){
  const b=new Builder(),r=.448;torus(b,0,RY+.022,0,r,.017,TAN2,PI/2,0,0,40);for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;b.at(cos(a)*r,RY+.018,sin(a)*r,0,-a,0).box(.0,0,0,.045,.042,.05,.006,STEEL).pop()}
  // gun bracket: a plate on the ring, a post and the fork the gun hangs in
  b.box(HX-.015,RY+.045,0,.12,.022,.22,.006,TAN2);for(const z of[-.085,.085])bolts(b,[[HX-.045,RY+.055,z],[HX+.015,RY+.055,z]],STEEL,.010,.010);mirror(b,()=>sheet(b,[[HX,RY+.055,.10],[HX,RY+.055,.03],[HX,HY-.055,.03]],.010,TAN2,.002));b.post(HX,RY+.05,0,.034,HY-RY-.105,GUNM,16,.005);b.post(HX,HY-.066,0,.042,.022,STEEL,16,.004);
  b.box(HX,HY-.040,0,.07,.016,.124,.004,GUNM);for(const s of[-1,1])b.prism([[HX-.030,HY-.045],[HX+.030,HY-.045],[HX+.024,HY+.020],[HX,HY+.028],[HX-.024,HY+.020]],s*.056-.006,s*.056+.006,.003,GUNM);across(b,HX,HY,-.078,.078,.0095,STEEL,12,.003);
  // seat and foot rest hang from the ring and turn with it
  mirror(b,()=>{pipe(b,[[-.40,RY+.018,.20],[-.47,1.70,.20],[-.45,1.47,.17],[-.22,1.46,.15],[-.06,1.44,.15],[.12,1.12,.15]],.015,TAN,.08,8);b.bar([-.30,RY+.02,.332],[-.30,1.47,.155],.010,TAN2,7)});for(const[x,y,z]of[[-.45,1.47,.17],[-.10,1.45,.15],[.12,1.115,.15]])b.bar([x,y,-z],[x,y,z],.013,TAN,8);
  b.box(-.30,1.49,0,.34,.045,.34,.018,shade(CAN2,.8));b.box(.13,1.135,0,.15,.010,.34,.003,TAN2);for(let i=0;i<4;i++)b.box(.08+i*.03,1.143,0,.006,.008,.32,.002,TAN2);
  strap(b,[[-.425,1.80,-.26],[-.52,1.77,-.12],[-.54,1.76,0],[-.52,1.77,.12],[-.425,1.80,.26]],.06,.008,STRAP,p=>[p.x+.2,0,p.z*.3],false,14);
  return b.geometry()}

// ---------- front passenger's M249 on its swinging arm
const PV=[.86,1.055,.46],GO=[.655,1.135,.46]; // pivot, and the gun's own origin, which sits level on it
const gunAt=()=>new THREE.Matrix4().makeTranslation(...GO).multiply(RIFLE.clone().invert());
function pintleBase(b){b.box(.915,.955,.46,.09,.05,.08,.008,TAN2);b.bar([.915,.965,.46],[PV[0],1.03,.46],.018,TAN,9);b.post(PV[0],1.012,PV[2],.024,.030,TAN2,14,.004)}
function frontGun(){const b=new Builder();b.post(PV[0],1.042,PV[2],.018,.020,STEEL,12,.003);b.box(PV[0],1.068,PV[2],.09,.014,.05,.003,GUNM);for(const s of[-1,1])b.box(PV[0],1.092,PV[2]+s*.024,.06,.055,.006,.002,GUNM);across(b,PV[0],1.108,PV[2]-.032,PV[2]+.032,.006,STEEL,8,.001);b.push(gunAt());m249(b);b.push(RIFLE);b.bag(.131,-.136,.004,.100,.116,.078,CANV,2,15);b.box(.131,-.080,.002,.104,.018,.070,.005,DARK);b.box(.131,-.112,.044,.070,.016,.004,.001,STRAP);beltOf(b,[[.128,-.074,-.026],[.128,-.050,-.040],[.126,-.020,-.044],[.124,.006,-.040],[.122,.019,-.028]],.0057,.052,9);b.pop();b.pop();return b.geometry()}

// ---------- the three crew. Left, then right
const harness=(b,C,z=.09)=>{b.push(C);for(const s of[-1,1])strap(b,[[-.17,.21,s*z],[-.02,.262,s*z],[.11,.205,s*z],[.200,.02,s*z*.9],[.215,-.12,s*z*.6],[.17,-.225,s*.02]],.044,.004,STRAP,p=>[p.x+.05,p.y*.4+.05,0],false,14);b.box(.188,-.225,0,.018,.055,.055,.006,STEEL);b.pop()};
const wheelRim=(s)=>[.70,.98,-.36+s*.170];
const DRIVER=pose({C:F(.215,.905,-.36,0,0,.16),H:F(.200,1.275,-.36,0,.10,-.03),hip:[[.26,.60,-.455],[.26,.60,-.265]],knee:[[.655,.755,-.535],[.665,.765,-.205]],ank:[[.985,.525,-.49],[1.005,.525,-.275]],yaw:[.08,-.05],
  hands:[{at:wheelRim(-1),axis:[.53,.85,0],from:[-.8,-.25,-.30],r:.0125,flip:0},{at:wheelRim(1),axis:[-.53,-.85,0],from:[-.8,-.25,.30],r:.0125,flip:0}],bend:[[-.1,-1,-.7],[-.1,-1,.7]]});
const PASSENGER=pose({C:F(.270,.915,.355,0,-.10,-.06),H:F(.335,1.285,.375,0,-.06,-.05),hip:[[.26,.60,.265],[.26,.60,.455]],knee:[[.655,.750,.215],[.655,.750,.520]],ank:[[.99,.525,.235],[.98,.525,.500]],
  hands:[{at:[GO[0]+.335,GO[1]-.012,GO[2]],axis:[1,0,0],from:[-.35,-1,-.45],r:.024,flip:0},{at:[GO[0]-.012,GO[1]-.100,GO[2]],axis:[-.2,-1,0],from:[-1,-.15,.30],r:.0165,flip:0}],bend:[[.1,-1,-.5],[-.2,-1,.8]]});
const GX=TX+HX-.532,GYY=HY+B-.007;
const GUNNER=pose({C:F(TX-.335,1.865,0,0,0,-.10),H:F(TX-.295,2.245,0,0,0,-.02),hip:[[TX-.32,1.575,-.095],[TX-.32,1.575,.095]],knee:[[TX+.075,1.565,-.165],[TX+.075,1.565,.165]],ank:[[TX+.085,1.24,-.115],[TX+.085,1.24,.115]],yaw:[.1,-.1],
  hands:[{at:[GX,GYY,-.052],axis:[0,-1,0],from:[-.75,-.30,-.75],r:.0175,flip:1},{at:[GX,GYY,.052],axis:[0,-1,0],from:[-.75,-.30,.75],r:.0175,flip:0}],bend:[[-.2,-1,-.7],[-.2,-1,.7]]});
const man=(p,seed,o={})=>{const b=new Builder();body(b,p,{seed});if(o.head)head(b,p,{goggles:o.goggles});if(o.belt)harness(b,p.C);return b.geometry()};

export function build(){
  const mat=coatMat(meta),cloth=infantryMat(meta),root=new THREE.Group(),mk=(g,n,m=mat)=>{const o=new THREE.Mesh(g,m);o.name=n;o.castShadow=o.receiveShadow=true;return o};
  const fixed=(()=>{const b=new Builder();ringBase(b);pintleBase(b);return b.geometry()})();
  root.add(mk(frame(),'frame_mesh'),mk(hull(),'hull_mesh'),mk(engine(),'engine_mesh'),mk(stowage(),'stowage_mesh'),mk(fixed,'gun_mounts_mesh'));
  // ring with seat, and the gun on its hinge
  const T=new THREE.Group(),A=new THREE.Group();T.name='turret';A.name='gun';T.position.set(TX,0,0);T.add(mk(turret(),'turret_mesh'));A.position.set(HX,HY,0);
  const gb=new Builder();gb.at(0,HY,0);m2(gb);gb.pop();const gm=mk(gb.geometry(),'gun_mesh');gm.position.y=-HY;A.add(gm);T.add(A);root.add(T);
  // front gun on its pivot
  const P=new THREE.Group(),pm=mk(frontGun(),'front_gun_mesh');P.name='front_gun';P.position.set(...PV);pm.position.set(...PV.map(v=>-v));P.add(pm);const fm=new THREE.Object3D();fm.name='front_gun_muzzle';fm.position.set(GO[0]+.80-PV[0],GO[1]-PV[1],0);P.add(fm);root.add(P);
  // wheels; the front pair steers. The spare lies on the sloping back of the cage
  const running=new RunningGear(root,mat,ZC),wg=wheel();WX.forEach((x,i)=>running.wheel(wg,'wheel_'+(i+1),x,WR,WR,i?{}:{steer:23}));
  const S=new THREE.Group(),sm=mk(wg,'spare_wheel_mesh');S.name='spare_wheel';sm.position.set(0,-WR,-ZC);S.add(sm);S.position.set(-1.590,1.438,0);S.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(-.76,.65,0).normalize());root.add(S);
  // crew: the driver is still, the other two keep their hands on their guns
  root.add(mk(man(DRIVER,1,{head:1,goggles:true,belt:1}),'driver_mesh',cloth));
  mount(root,root,P,follow(man(PASSENGER,3,{head:1,goggles:false,belt:1}),PASSENGER),cloth,'front_gunner');mount(root,T,A,follow(man(GUNNER,5),GUNNER),cloth,'gunner');
  const hb=new Builder();head(hb,GUNNER);const hd=mk(hb.geometry(),'gunner_head',cloth);hd.position.x=-TX;T.add(hd);
  // markings
  const ink='#1c1b18',num=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.8}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},chev=(g,w,h)=>{g.fillStyle=ink;g.beginPath();for(const[x,y]of[[.06,.9],[.5,.1],[.94,.9],[.74,.9],[.5,.46],[.26,.9]])g.lineTo(w*x,h*y);g.fill()};
  for(const s of[-1,1]){const d=decal(chev,.11,.11,256,5+s);d.rotation.y=s<0?PI:0;d.position.set(.60,.595,s*.952);root.add(d)}
  const n=decal(num('P-07'),.26,.10,256,11);n.rotation.set(-PI/2,0,-PI/2,'YXZ');n.rotation.set(0,0,0);n.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,-1),new THREE.Vector3(-1,.25,0).normalize(),new THREE.Vector3(.25,1,0).normalize()));n.position.set(1.56,.822,-.10);root.add(n);
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(-.60,B+.200,0);A.add(eye);muzzle.position.set(1.12,B,0);A.add(muzzle);
  return{root,sheets:surfacesReady(),turret:T,gun:A,head:hd,eye,muzzle,running,frontGun:P}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
