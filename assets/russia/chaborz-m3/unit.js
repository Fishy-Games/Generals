// Chaborz M-3 desert buggy: a tube frame, three men, a grenade launcher at the back. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {infantryMat} from '../../../core/world.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,CANVAS} from '../../../core/surface.js';
import {RunningGear} from '../../../core/running.js';
import {R} from '../../../core/body.js';
import {pkp,pkpBelt,rifle,magazine} from '../../../core/kit-russia.js';
import {beltOf} from '../../../core/kit-classes.js';
import {crewman} from '../../../core/crew-chaborz.js';

export const meta={
  id:'chaborz-m3',name:'Chaborz M-3',faction:'russia',kind:'vehicle',
  twin:'dpv-buggy',
  versions:['Damaged','Destroyed'], // made in wreck.js
  size:{hull:3.1,width:1.9,overall:3.1},   // published metres. The frame is 1.5 m high; the rear gunner and his weapon stand above it
  contact:[1.25,.72],           // half length and half width of the shaded ground patch underneath
  shelter:[.50,.62],            // running gear inside this half width and below this height is kept dark
  view:{close:3.5,look:.98,soft:.9},
  gunLimits:[-5,45],            // lowest and highest launcher angle, degrees
  sources:['https://military-review.com/12483420-project-chaborz-buggy-for-special-forces-from-chechnya','https://www.army-guide.com/eng/product5876.html','https://www.zr.ru/content/articles/964369-baggi-chaborz/'],
  known:['Published: length 3.1, width 1.9 and height 1.5 m, about 0.35 m of ground clearance, three crew, engine at the back, rear wheel drive, winch, and both weapon mounts. Wheelbase, tyre size and the exact run of the tubes are not published and are judged by eye',
    'Height is measured to the top of the frame. The rear gunner\'s helmet is about 2.0 m up',
    'The real rear seat faces backwards. Here it turns all the way round with the launcher, so it can also fire forwards over the crew',
    'The launcher is an AGS-17 and AGS-30 type rather than an exact copy of either',
    'The control handles turn with the mount but do not tip with the launcher, so the gunner\'s hands stay on them at every angle. On the real weapon they tip',
    'The spare wheel stops the front machine gun turning more than about 10 degrees to the left',
    'The front machine gun is its own part on its pintle, but the front gunner\'s arms do not follow it when it turns',
    'The driver\'s hands and the steering wheel stay still when the front wheels steer',
    'The spare wheel on the nose, the racks and the stowed kit are generic',
    'Wheels do not rise and fall over bumps, so the arms and springs are fixed']
};
const {main:GRN,dark:GRN2,panel:PANEL}=PAINT.russia,CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),BAG=on(MAT.olive,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const PI=Math.PI,V=a=>new THREE.Vector3(...a),bolts=(b,l,m=STEEL,r=.009,h=.007)=>rawBolts(b,l,m,r,h),mirror=(b,s)=>b.push(new THREE.Matrix4().makeScale(1,1,s));
const span=(a,c,n)=>[...Array(n).keys()].map(i=>a+(c-a)*(n>1?i/(n-1):0)),mid=(a,c,t=.5)=>a.map((v,i)=>v+(c[i]-v)*t);

// ---------- bent steel tube: straight runs with a proper radius at each corner
class Path extends THREE.Curve{constructor(p){super();this.p=p}
  getPoint(t,o=new THREE.Vector3()){const n=this.p.length-1,i=Math.min(n-1,Math.floor(t*n+1e-9));return o.lerpVectors(this.p[i],this.p[i+1],t*n-i)}
  getPointAt(t,o){return this.getPoint(t,o)}
  getTangentAt(t,o=new THREE.Vector3()){const n=this.p.length-1,i=Math.round(t*n);return o.subVectors(this.p[Math.min(n,i+1)],this.p[Math.max(0,i-1)]).normalize()}}
function pipe(b,pts,r=.019,m=GRN,bend=.07,seg=8){const P=pts.map(V),out=[P[0]];
  for(let i=1;i<P.length-1;i++){const a=P[i-1],p=P[i],c=P[i+1],k=Math.min(bend,a.distanceTo(p)*.45,c.distanceTo(p)*.45),u=p.clone().lerp(a,k/a.distanceTo(p)),w=p.clone().lerp(c,k/c.distanceTo(p));for(const t of[0,.33,.67,1])out.push(u.clone().multiplyScalar((1-t)**2).addScaledVector(p,2*t*(1-t)).addScaledVector(w,t*t))}
  out.push(P.at(-1));b.geo(new THREE.TubeGeometry(new Path(out),out.length-1,r,seg),m);return b}
const along=(b,a,c,f)=>{const x=V(c).sub(V(a)),L=x.length();x.normalize();const up=Math.abs(x.y)>.9?V([1,0,0]):V([0,1,0]),z=x.clone().cross(up).normalize(),y=z.clone().cross(x);b.push(new THREE.Matrix4().makeBasis(x,y,z).setPosition(...a));f(L);return b.pop()};
// straight tube with closed ends and a weld bead at each end
const rod=(b,a,c,r=.016,m=GRN,seg=8)=>along(b,a,c,L=>{b.lathe([[0,0],[0,r+.004],[.007,r+.005],[.012,r],[L-.012,r],[L-.007,r+.005],[L,r+.004],[L,0]],seg,m)});
// three-cornered plate welded into a joint
const gusset=(b,p,a,c,k=.075,m=GRN2)=>{const q=V(p),u=V(a).sub(q).normalize().multiplyScalar(k),w=V(c).sub(q).normalize().multiplyScalar(k),n=u.clone().cross(w).normalize().multiplyScalar(.004),t=[q,q.clone().add(u),q.clone().add(w)];b.loft(t.map(v=>v.clone().sub(n).toArray()),t.map(v=>v.clone().add(n).toArray()),.002,m)};
// coil spring round a shock absorber
const coilover=(b,a,c,r=.040,n=8)=>along(b,a,c,L=>{b.lathe([[0,0],[0,.020],[.05,.020],[.055,.026],[L*.55,.026],[L*.55+.004,.011],[L-.04,.011],[L-.035,.022],[L,.022],[L,0]],12,DARK);b.lathe([[L*.55,.0115],[L-.04,.0115]],10,STEEL);const s=.10,e=L-.055,P=[];for(let i=0;i<=n*9;i++){const t=i/(n*9),q=t*n*2*PI;P.push(V([s+(e-s)*t,Math.cos(q)*r,Math.sin(q)*r]))}
  b.geo(new THREE.TubeGeometry(new Path(P),P.length-1,.0068,5),BRASS);for(const x of[s-.010,e+.002])b.lathe([[x,.020],[x,r+.010],[x+.010,r+.010],[x+.010,.020]],16,STEEL)});

// ---------- wheels: knobbly off-road tyres, 0.68 m across
const FX=1.10,BX=-1.07,WR=.340,ZC=.813;
function wheel(b){b.at(0,WR,ZC,0,-PI/2,0);
  b.lathe([[-.090,.178],[-.112,.205],[-.122,.250],[-.116,.292],[-.094,.314],[-.050,.321],[.050,.321],[.094,.314],[.116,.292],[.122,.250],[.112,.205],[.090,.178]],30,RUB);
  for(let i=0;i<16;i++){for(const s of[-1,1]){b.at(0,0,0,(i+(s>0?.5:0))/16*2*PI,0,0);
      b.loft([[s*.008,.314,-.026],[s*.052,.314,-.018],[s*.052,.314,.026],[s*.008,.314,.018]],[[s*.010,WR,-.022],[s*.049,WR,-.015],[s*.049,WR,.022],[s*.010,WR,.015]],.003,RUB);
      b.loft([[s*.062,.312,.018],[s*.114,.292,.018],[s*.114,.292,.066],[s*.062,.312,.066]],[[s*.064,WR-.002,.022],[s*.114,.322,.022],[s*.114,.322,.062],[s*.064,WR-.002,.062]],.003,RUB);b.pop()}
    b.at(0,0,0,(i+.5)/16*2*PI,0,0).box(.117,.268,0,.016,.040,.030,.003,RUB).pop()}
  // rim: bead lock ring with bolts, dished centre with holes, hub and nuts
  b.lathe([[.088,.186],[.108,.186],[.113,.180],[.113,.160],[.086,.156],[.030,.150],[.036,.092],[.056,.084],[.056,0]],30,GRN2);b.lathe([[-.094,.150],[-.094,.186]],24,DARK).lathe([[.020,.150],[-.090,.156]],24,DARK).lathe([[.020,0],[.020,.150]],20,DARK);
  for(let i=0;i<14;i++){const a=i/14*2*PI;b.at(.110,Math.cos(a)*.171,Math.sin(a)*.171).lathe([[0,.0065],[.009,.0058],[.010,0]],6,STEEL).pop()}
  for(let i=0;i<8;i++){const a=i/8*2*PI;b.at(.0335,Math.cos(a)*.121,Math.sin(a)*.121).lathe([[0,.017],[.004,0]],10,HOLE).pop()}
  b.lathe([[.050,.036],[.084,.034],[.090,.026],[.090,0]],16,DARK);for(let i=0;i<5;i++){const a=i/5*2*PI;b.at(.054,Math.cos(a)*.060,Math.sin(a)*.060).lathe([[0,.010],[.018,.009],[.019,0]],6,STEEL).pop()}
  b.pop()}

// ---------- space frame. Points on the right side; the left mirrors them
const HOOP=-.25,P={ // lower rail, waist rail, roof
  l0:[1.30,.49,.20],l1:[.98,.385,.32],l2:[.66,.375,.47],l3:[HOOP,.375,.50],l4:[-.62,.40,.36],l5:[-1.44,.47,.30],
  w0:[1.32,.655,.21],w1:[.84,.790,.38],w2:[.56,.835,.52],w3:[HOOP,.795,.565],w4:[-.60,.795,.43],w5:[-1.46,.795,.40],
  r0:[.24,1.455,.44],r1:[HOOP,1.481,.44]};
function frame(){const b=new Builder(),{l0,l1,l2,l3,l4,l5,w0,w1,w2,w3,w4,w5,r0,r1}=P,z=(p,s=-1)=>[p[0],p[1],p[2]*s];
  for(const s of[-1,1]){mirror(b,s);
    pipe(b,[l0,l1,l2,l3,l4,l5],.019);pipe(b,[w0,w1,w2,w3,w4,w5],.019);
    pipe(b,[w2,r0,r1],.019,GRN,.09);                                    // windscreen post into the roof rail
    pipe(b,[l3,w3,r1],.021,GRN,.05);                                    // main hoop, leaning in at the top
    rod(b,l0,w0);rod(b,l1,w1);rod(b,l2,w2);rod(b,l4,w4);rod(b,l5,w5,.018);rod(b,l0,w1,.013);rod(b,l1,w2,.013);rod(b,l4,mid(w4,w5,.45),.014);rod(b,mid(w4,w5,.45),l5,.014);rod(b,l3,w4,.013);
    pipe(b,[mid(l2,w2,.55),[.20,.60,.60],[-.12,.60,.60],mid(l3,w3,.55)],.016,GRN,.08);   // side bar beside the hips
    rod(b,mid(w3,r1,.72),[-.56,.80,.445],.014);                         // brace from the hoop down to the engine bay, outside the gunner's circle
    rod(b,mid(w2,r0,.55),[.10,.812,.545],.012);
    for(const[p,a,c]of[[w2,r0,w3],[w3,r1,w2],[w3,l3,w4],[r0,w2,r1],[r1,w3,r0],[l3,w3,l2],[l2,w2,l3],[w1,l1,w0],[l1,w1,l2],[w5,l5,w4],[l5,w5,l4],[w4,l4,w5]])gusset(b,p,a,c);
    // mounts for the front arms and the rear springs
    for(const y of[.425,.575])for(const x of[1.00,1.20])b.box(x,y,.235,.045,.050,.045,.006,GRN2);b.box(FX,.770,.275,.080,.060,.050,.008,GRN2);rod(b,[1.10,.720,.285],[1.10,.470,.250],.013);b.box(-.86,.775,.455,.09,.050,.070,.008,GRN2);
    b.pop()}
  for(const[p,r]of[[l0,.016],[w0,.016],[l1,.014],[w1,.016],[l2,.014],[l3,.016],[l5,.018],[w5,.018],[w4,.016],[r0,.017]])rod(b,p,z(p),r);
  pipe(b,[z(r1),r1],.021);rod(b,[HOOP,.80,-.555],[HOOP,.80,.555],.016);rod(b,[HOOP,.82,-.545],[HOOP,1.44,-.02],.013);rod(b,[HOOP,.82,.545],[HOOP,1.44,.02],.013);
  pipe(b,[w2,[.565,.895,.38],[.565,.895,-.38],z(w2)],.018,GRN,.08);     // bar under the dashboard and the front gun
  // front bumper, winch bed, hooks
  for(const s of[-1,1]){mirror(b,s);pipe(b,[l0,[1.47,.445,.235],[1.523,.560,.235],[1.480,.735,.215],w0],.017,GRN,.05);gusset(b,l0,[1.47,.445,.235],w0,.06);
    b.box(1.515,.470,.310,.040,.055,.070,.008,GRN2);b.at(1.510,.455,.315,PI/2,0,0).geo(new THREE.TorusGeometry(.026,.009,6,12),STEEL).pop();rod(b,[1.500,.470,.235],[1.500,.470,.330],.012);b.pop()}
  rod(b,[1.523,.560,-.235],[1.523,.560,.235],.017);rod(b,[1.480,.735,-.215],[1.480,.735,.215],.016);
  // rear bumper and tail lamps
  for(const s of[-1,1]){mirror(b,s);pipe(b,[l5,[-1.525,.50,.33],[-1.525,.50,0]],.018,GRN,.05);b.box(-1.500,.690,.440,.030,.055,.120,.008,DARK);b.box(-1.517,.690,.410,.010,.042,.048,.003,RED);b.box(-1.517,.690,.468,.010,.042,.040,.003,OPT);rod(b,[-1.46,.69,.38],[-1.495,.69,.44],.009);b.pop()}
  // guard rail round the gunner's stand, outside the circle he turns in
  for(const s of[-1,1]){mirror(b,s);pipe(b,[[-.56,.80,.43],[-.60,.97,.655],[-1.15,1.00,.655],[-1.505,1.00,.42],[-1.505,1.00,0]],.015,GRN,.10);rod(b,[-1.05,.80,.415],[-1.05,.998,.650],.013);rod(b,[-1.46,.80,.39],[-1.500,.995,.40],.013);
    // rack over the rear wheel
    pipe(b,[[-.74,.800,.43],[-.74,.800,.890],[-1.40,.800,.890],[-1.40,.800,.40]],.012,GRN,.06);for(const x of span(-.90,-1.26,4))rod(b,[x,.800,.42],[x,.800,.885],.008,GRN2,6);rod(b,[-1.12,.803,.650],[-1.12,.995,.655],.010);
    // carrier for the fuel can
    for(const y of[.445,.700])pipe(b,[[-.300,y,.52],[-.300,y,.800],[-.655,y,.800],[-.655,y,.42]],.010,GRN,.04);b.box(-.478,.432,.690,.36,.010,.21,.003,GRN2);b.pop()}
  return b.geometry()}

// ---------- plates, seats, dashboard, engine, stowage
const SEAT=[.075,.550],LEAN=14*PI/180,DZ=.275,HUB=[.455,.925,-DZ],TILT=.50;
function can(b,x,y,z){b.at(x,y,z);b.box(0,.215,0,.330,.430,.155,.030,OLV);for(const s of[-1,1]){b.at(0,.21,s*.079);for(const r of[.87,-.87])b.at(0,0,0,0,0,r).box(0,0,0,.36,.026,.008,.003,OLV).pop();b.pop()}
  for(const z2 of[-.045,0,.045])pipe(b,[[-.085,.430,z2],[-.075,.472,z2],[.060,.472,z2],[.070,.430,z2]],.007,OLV,.02,6);b.at(.125,.435,0,0,0,-.35).post(0,-.01,0,.026,.040,DARK,12,.004).pop();for(const y2 of[.12,.32])b.box(0,y2,0,.338,.026,.163,.003,STRAP);b.pop()}
function body(){const b=new Builder(),{l1,l2,l3,w0,w1,w2,w3}=P;
  // floor, skid plate under the engine, nose plates
  b.box(.215,.372,0,.95,.010,.94,.003,GRN2);b.loft([[.69,.370,-.45],[1.29,.482,-.19],[1.29,.482,.19],[.69,.370,.45]],[[.69,.380,-.45],[1.29,.492,-.19],[1.29,.492,.19],[.69,.380,.45]],.003,GRN2);b.box(-.82,.392,0,1.14,.010,.58,.003,DARK);for(const z of span(-.36,.36,9))b.box(.32,.380,z,.70,.006,.014,.002,STEEL);
  b.loft([[1.31,.668,-.20],[1.31,.668,.20],[.85,.806,.36],[.85,.806,-.36]],[[1.31,.676,-.20],[1.31,.676,.20],[.85,.814,.36],[.85,.814,-.36]],.003,GRN);b.loft([[.85,.806,-.36],[.85,.806,.36],[.575,.905,.36],[.575,.905,-.36]],[[.85,.814,-.36],[.85,.814,.36],[.575,.913,.36],[.575,.913,-.36]],.003,GRN);
  b.box(1.318,.572,0,.012,.150,.38,.004,GRN2);for(const y of span(.52,.625,5))b.box(1.327,y,0,.008,.012,.30,.002,HOLE);bolts(b,[-.17,.17].flatMap(z=>[1.27,1.08,.90].map(x=>[x,.676+(1.31-x)*.30,z*(1+(1.31-x)*1.6)])));
  // side plates with a pressed line, held by quarter-turn screws, and a net above them
  for(const s of[-1,1]){mirror(b,s);
    b.loft([[.645,.395,.482],[-.235,.395,.512],[-.235,.575,.535],[.615,.600,.500]],[[.645,.395,.490],[-.235,.395,.520],[-.235,.575,.543],[.615,.600,.508]],.003,GRN);b.loft([[.52,.450,.490],[-.13,.450,.512],[-.13,.530,.522],[.50,.540,.500]],[[.51,.455,.500],[-.12,.455,.522],[-.12,.525,.532],[.49,.535,.510]],.004,PANEL);
    bolts(b,[[.60,.42,.49],[.20,.41,.507],[-.20,.42,.524],[.57,.575,.507],[.20,.565,.525],[-.20,.555,.541]].map(([x,y,z])=>[x,y,z,PI/2,0]));
    b.loft([[.955,.41,.325],[.70,.40,.462],[.62,.80,.500],[.84,.765,.385]],[[.957,.41,.333],[.704,.40,.470],[.624,.80,.508],[.842,.765,.393]],.003,GRN);
    for(const x of span(-.16,.40,5))b.bar([x,.60,.590],[x+.03,.815,.552+(x>.3?-.008:0)],.0045,STRAP,5);for(const y of[.67,.74])b.bar([-.23,y,.575],[.52,y,.560],.0045,STRAP,5);
    // small mirror on the windscreen post
    rod(b,[.44,1.07,.492],[.47,1.10,.585],.007,DARK,6);b.box(.470,1.125,.625,.022,.085,.120,.008,DARK);b.box(.457,1.125,.625,.004,.070,.104,.002,GLASS);
    can(b,-.478,.437,.690);b.pop()}
  // bucket seats
  for(const z of[-DZ,DZ]){b.at(SEAT[0],SEAT[1],z);b.at(0,0,0,0,0,LEAN);b.loft([[-.172,-.09,-.205],[-.172,-.09,.205],[-.172,.46,.205],[-.172,.60,.125],[-.172,.60,-.125],[-.172,.46,-.205]],[[-.145,-.09,-.200],[-.145,-.09,.200],[-.145,.46,.195],[-.145,.59,.115],[-.145,.59,-.115],[-.145,.46,-.195]],.010,DARK);
    for(const s of[-1,1]){b.loft([[-.165,-.08,s*.190],[-.020,-.08,s*.200],[-.050,.40,s*.196],[-.165,.45,s*.186]],[[-.165,-.08,s*.212],[-.020,-.08,s*.222],[-.050,.40,s*.214],[-.165,.45,s*.206]],.007,DARK);b.box(-.178,.52,s*.085,.012,.060,.060,.003,STRAP)}b.box(-.180,.20,0,.016,.34,.30,.006,CAN2);b.pop();
    b.at(.13,-.115,0,0,0,.10).box(0,0,0,.50,.055,.400,.016,CAN2);for(const s of[-1,1])b.box(.02,.040,s*.212,.40,.120,.024,.008,DARK);b.pop();for(const s of[-1,1])for(const x of[-.12,.24])rod(b,[x,-.045,s*.15],[x,-.175,s*.15],.012,GRN2,6);b.pop()}
  // dashboard: dials, switches, radio, screen
  b.loft([[.585,.735,-.45],[.585,.735,.10],[.640,.900,.10],[.640,.900,-.45]],[[.560,.735,-.45],[.560,.735,.10],[.560,.915,.10],[.560,.915,-.45]],.008,GRN2);
  for(const[y,z,r]of[[.86,-.365,.036],[.86,-.185,.036],[.80,-.425,.022],[.80,-.125,.022]])b.at(.560,y,z,0,PI,0).lathe([[0,r+.005],[.008,r+.005],[.009,r],[.004,r-.002],[.004,0]],16,DARK,[,,,,GLASS]).pop();for(const z of span(-.33,-.21,5))b.at(.560,.775,z).box(-.006,0,0,.014,.016,.010,.002,STEEL).pop();
  b.box(.520,.850,-.015,.100,.085,.180,.008,DARK);b.box(.468,.862,-.040,.006,.040,.100,.002,GLASS);for(const z of[.030,.055])b.at(.470,.845,z,0,PI,0).cyl(0,.014,.009,STEEL,10,.002).pop();b.box(.500,.945,-.02,.026,.090,.135,.008,DARK);b.box(.486,.947,-.02,.004,.070,.112,.002,GLASS);b.tube([[.52,.82,.07],[.50,.74,.10],[.42,.66,.06],[.30,.62,.0]],.006,DARK,5,12);
  // steering wheel and column, pedals, gear lever, hand brake
  b.at(...HUB,0,0,-TILT);b.at(0,0,0,0,PI/2,0).geo(new THREE.TorusGeometry(.165,.0135,7,28),RUB).pop();b.at(.012,0,0).lathe([[-.012,0],[-.010,.034],[.020,.038],[.034,.022],[.38,.020],[.38,0]],14,DARK).pop();for(const a of[PI/2,PI*7/6,PI*11/6])b.bar([.015,Math.sin(a)*.02,Math.cos(a)*.02],[0,Math.sin(a)*.160,Math.cos(a)*.160],.009,DARK,6);b.pop();
  for(const z of[-.36,-.27,-.18])b.at(.905,.500,z,0,0,-.45).box(0,0,0,.014,.075,.052,.004,STEEL).bar([.01,.03,0],[.06,.16,0],.007,DARK,6).pop();
  rod(b,[.20,.39,0],[.24,.66,0],.009,DARK,6);b.at(.243,.675,0).geo(new THREE.SphereGeometry(.024,10,7),RUB).pop();b.box(.20,.405,0,.12,.050,.09,.010,DARK);rod(b,[.02,.44,.02],[.19,.55,.03],.010,STEEL,6);
  // assault rifle clipped upright between the seats, muzzle up
  b.push(new THREE.Matrix4().makeTranslation(-.115,.66,0)).at(0,0,0,0,0,PI/2+.20).push(R.clone().invert());rifle(b);magazine(b);b.pop().pop().pop();b.box(-.17,.92,0,.04,.05,.05,.006,DARK);
  // headlamps, winch with rope, fairlead
  for(const s of[-1,1]){b.at(1.425,.655,s*.300).lathe([[-.055,0],[-.052,.040],[-.020,.068],[.018,.072],[.024,.066],[.018,.060]],22,DARK).lathe([[.016,.061],[.026,.036],[.030,0]],22,WHT).pop();rod(b,[1.475,.720,s*.215],[1.415,.655,s*.262],.010,DARK,6);b.box(1.462,.560,s*.300,.030,.040,.070,.006,OPT);rod(b,[1.505,.560,s*.235],[1.462,.560,s*.275],.008,DARK,6)}
  b.box(1.405,.498,0,.17,.014,.42,.004,GRN2);b.at(1.40,.558,-.10,0,-PI/2,0).lathe([[0,0],[0,.052],[.012,.052],[.012,.030],[.188,.030],[.188,.052],[.20,.052],[.20,0]],18,DARK).pop();for(const z of span(-.078,.078,10))b.at(1.40,.558,z).geo(new THREE.TorusGeometry(.036,.0085,5,14),STEEL).pop();b.at(1.40,.558,.10,0,-PI/2,0).cyl(0,.105,.046,DARK,16).pop();b.at(1.40,.558,-.10,0,PI/2,0).cyl(0,.060,.048,GRN2,16).pop();
  b.box(1.520,.500,0,.016,.085,.22,.004,STEEL);for(const y of[.482,.522])b.at(1.532,y,-.08,0,-PI/2,0).cyl(0,.16,.010,STEEL,10,.002).pop();
  // light bar under the front edge of the roof
  b.box(.278,1.452,0,.050,.062,.74,.010,DARK);for(const z of span(-.325,.325,10)){b.box(.306,1.452,z,.008,.046,.060,.003,WHT)}for(const s of[-1,1])b.box(.262,1.452,s*.385,.06,.03,.04,.005,GRN2);
  // bracket and stay for the spare on the nose
  rod(b,[.975,.76,-.13],[.995,.90,-.13],.022,DARK,10);for(const s of[-1,1])b.at(.98,.783,-.05+s*.16,0,0,-.29).box(0,0,0,.40,.026,.030,.005,GRN2).pop();
  engine(b);stowage(b);return b.geometry()}
function engine(b){
  // four cylinders across the car ahead of the axle, gearbox behind
  b.box(-.62,.560,-.02,.24,.230,.48,.018,DARK);b.box(-.62,.445,-.02,.22,.050,.42,.014,GUNM);b.box(-.62,.705,-.02,.17,.070,.46,.016,STEEL);for(const z of span(-.19,.15,4)){b.at(-.62,.738,z).cyl(-.03,.03,.016,DARK,10,.003).pop();
    pipe(b,[[-.53,.690,z],[-.455,.705,z],[-.430,.640,z],[-.430,.560,z*.6]],.017,STEEL,.05,8);                       // intake
    pipe(b,[[-.735,.640,z],[-.800,.620,z],[-.820,.540,z*.5+.02],[-.90,.490,.05]],.016,BRASS,.05,8)}                  // exhaust
  b.box(-.43,.555,-.01,.07,.09,.34,.018,DARK);b.at(-.60,.575,-.275,0,PI/2,0);for(const[x,y,r]of[[0,0,.055],[-.075,.085,.036],[.07,.10,.030]])b.at(0,y,x).lathe([[0,0],[0,r],[.008,r-.006],[.016,r-.006],[.024,r],[.024,0]],16,STEEL).pop();b.pop();
  b.at(-1.07,.47,-.16,0,-PI/2,0).lathe([[0,0],[0,.075],[.03,.105],[.27,.105],[.31,.065],[.31,0]],18,GUNM).pop();b.box(-.85,.475,.02,.30,.15,.26,.030,GUNM);b.tube([[-1.02,.58,.05],[-1.0,.66,.10],[-.86,.70,.14],[-.72,.74,.16]],.012,RUB,6,12);
  // radiator with its fan at the very back, hoses, silencer below it
  b.box(-1.430,.640,0,.050,.250,.58,.010,DARK);b.box(-1.456,.640,0,.004,.215,.53,.001,HOLE);for(const y of span(.545,.735,9))b.box(-1.462,y,0,.014,.010,.54,.002,GRN2);for(const z of[-.27,0,.27])b.box(-1.470,.640,z,.008,.23,.016,.002,GRN2);b.at(-1.40,.640,0).lathe([[0,.112],[.040,.112],[.040,.104],[0,.104]],24,DARK).pop();for(let i=0;i<6;i++)b.at(-1.385,.640,0,i/6*2*PI,0,0).at(0,.055,0,0,.5,0).box(0,0,0,.006,.085,.036,.002,DARK).pop().pop();
  b.box(-1.430,.775,-.18,.05,.03,.10,.006,GRN2);b.tube([[-1.41,.735,.24],[-1.25,.76,.27],[-.95,.745,.25],[-.74,.72,.16]],.019,RUB,8,16);b.tube([[-1.41,.555,-.24],[-1.22,.50,-.26],[-.90,.47,-.25],[-.74,.52,-.19]],.019,RUB,8,16);
  b.tube([[-.88,.490,.05],[-1.00,.440,.16],[-1.20,.425,.20],[-1.345,.450,.16]],.024,BRASS,8,14);b.at(-1.355,.470,-.22,0,-PI/2,0).lathe([[0,0],[0,.045],[.012,.058],[.408,.058],[.42,.045],[.42,0]],18,STEEL).pop();
  pipe(b,[[-1.355,.470,-.19],[-1.44,.462,-.25],[-1.500,.470,-.25]],.022,STEEL,.04,10);b.at(-1.499,.470,-.25,0,PI,0).lathe([[0,.0215],[.002,0]],10,HOLE).pop();
  // air filter drum and battery on the left and right of the engine bay
  b.at(-.98,.690,-.30).lathe([[-.10,0],[-.10,.062],[-.09,.070],[.09,.070],[.10,.060],[.10,0]],18,DARK).lathe([[-.05,.071],[-.05,.074],[-.03,.074],[-.03,.071]],18,STEEL).pop();b.tube([[-.88,.69,-.30],[-.72,.705,-.30],[-.52,.715,-.29],[-.44,.66,-.16]],.028,RUB,8,14);
  b.box(-1.10,.645,.315,.22,.17,.13,.010,DARK);for(const x of[-.06,.06])b.at(-1.10+x,.728,.315).post(0,0,0,.010,.018,STEEL,8,.002).pop();
  // stand for the gunner: chequered plate over the engine bay
  b.box(-.95,.818,0,.92,.012,.80,.004,GRN2);for(const x of span(-1.36,-.54,12))b.box(x,.826,0,.012,.005,.76,.001,STEEL);bolts(b,[-1.38,-.95,-.52].flatMap(x=>[-.375,.375].map(z=>[x,.825,z])));
  // suspension: twin arms, uprights, springs, steering rods in front; trailing arms and drive shafts behind
  for(const s of[-1,1]){mirror(b,s);
    for(const[y,o,q]of[[.425,[1.10,.275,.690],.016],[.575,[1.10,.425,.680],.013]])for(const x of[1.00,1.20])rod(b,[x,y,.245],o,q,GRN2);b.loft([[1.065,.385,.40],[1.135,.385,.40],[1.12,.320,.56],[1.08,.320,.56]],[[1.065,.395,.40],[1.135,.395,.40],[1.12,.330,.56],[1.08,.330,.56]],.003,GRN2);
    b.box(1.10,.350,.700,.060,.200,.045,.010,DARK);b.at(1.10,WR,.700,0,-PI/2,0).cyl(0,.115,.034,STEEL,14).lathe([[.030,.0],[.030,.105],[.042,.105],[.042,0]],22,STEEL).pop();coilover(b,[1.10,.345,.520],[1.10,.768,.300]);
    rod(b,[.985,.470,.14],[.985,.345,.690],.010,STEEL);b.at(.985,.470,.115,0,-PI/2,0).lathe([[0,.018],[.03,.024],[.08,.018]],10,RUB).pop();b.tube([[1.09,.66,.23],[1.02,.58,.36],[1.05,.45,.58],[1.09,.40,.69]],.006,RUB,5,14);
    // rear
    b.at(-.50,.425,.44,0,-PI/2,0).cyl(-.06,.06,.034,DARK,14).pop();rod(b,[-.50,.425,.46],[-1.07,.335,.640],.026,GRN2,10);rod(b,[-.52,.425,.40],[-1.02,.385,.600],.016,GRN2);b.loft([[-.70,.375,.495],[-1.05,.330,.600],[-1.05,.350,.650],[-.70,.400,.535]],[[-.70,.425,.495],[-1.05,.400,.600],[-1.05,.400,.650],[-.70,.440,.535]],.005,GRN2);
    b.box(-1.07,.345,.675,.12,.15,.055,.012,DARK);b.at(-1.07,WR,.690,0,-PI/2,0).cyl(0,.120,.036,STEEL,14).lathe([[.030,0],[.030,.105],[.042,.105],[.042,0]],22,STEEL).pop();coilover(b,[-.955,.385,.600],[-.860,.770,.475],.042,7);
    b.at(-1.07,.445,.14,Math.atan2(.105,.50),-PI/2,0).lathe([[0,.040],[.03,.046],[.09,.030],[.10,.017],[.43,.017],[.44,.030],[.50,.044],[.53,.040]],14,RUB,[,,,STEEL,STEEL]).pop();b.pop()}
  rod(b,[.985,.470,-.13],[.985,.470,.13],.022,DARK,12);b.bar([.985,.475,-.08],[.82,.69,-.275],.012,STEEL,8);b.box(-.50,.425,0,.05,.045,.84,.010,GRN2)}
function stowage(b){
  // rolls, packs and boxes on the racks over the rear wheels
  const lash=(x,y0,y1,z0,z1)=>{pipe(b,[[x,y0,z0],[x,y1,z0+.03],[x,y1,z1-.03],[x,y0,z1]],.0065,STRAP,.05,5)};
  b.at(-1.07,.895,.775).bag(0,0,0,.60,.170,.200,BAG,3,20).pop();b.at(-.88,.985,.775).bag(0,0,0,.24,.120,.17,CAN2,6,16).pop();for(const x of[-1.25,-1.07])lash(x,.80,.990,.665,.885);lash(-.88,.80,1.050,.672,.878);
  b.box(-.915,.895,-.775,.300,.170,.185,.010,OLV);b.box(-.915,.983,-.775,.310,.018,.195,.005,GRN2);for(const x of[-1.0,-.83])b.box(x,.965,-.871,.026,.050,.008,.002,STEEL);b.at(-1.235,.880,-.775).bag(0,0,0,.29,.150,.190,CANV,8,18).pop();lash(-1.235,.80,.965,-.880,-.670);
  // shovel and tow rope along the left side, fire bottle inside
  b.bar([.44,.640,-.585],[-.20,.640,-.622],.012,CANV,8);b.loft([[.44,.590,-.584],[.44,.690,-.584],[.60,.685,-.570],[.63,.640,-.566],[.60,.595,-.570]],[[.44,.590,-.590],[.44,.690,-.590],[.60,.685,-.576],[.63,.640,-.572],[.60,.595,-.576]],.002,DARK);b.box(-.21,.640,-.623,.022,.020,.085,.005,CANV);
  b.at(.50,.39,.44).post(0,0,0,.040,.23,RED,16,.012).post(0,.23,0,.015,.04,DARK,10,.004).pop();for(let i=0;i<4;i++)b.at(.18,.640,.618+i*.004,0,0,0).geo(new THREE.TorusGeometry(.085-i*.012,.009,6,20),CAN2).pop();
  // whip aerials on the shoulders of the frame
  for(const s of[-1,1]){b.box(-.225,.835,s*.575,.060,.050,.050,.008,GRN2);b.post(-.225,.855,s*.575,.018,.070,DARK,12,.004);b.tube([[-.225,.92,s*.575],[-.24,1.35,s*.585],[-.30,1.80,s*.595],[-.40,2.20,s*.605]],.0045,DARK,5,12)}
}

// ---------- rear mount. Turns on a ring over the engine
const TX=-.91,TRUN=[.20,1.700],GR=[-.035,1.500,.150];
function mount(){const b=new Builder();
  b.at(0,0,0,0,0,PI/2).lathe([[.826,.30],[.826,.385],[.848,.385],[.850,.372],[.862,.372],[.868,.366],[.868,0]],40,GRN).pop();bolts(b,span(0,2*PI,17).slice(1).map(a=>[.350*Math.cos(a),.867,.350*Math.sin(a)]));for(const z of span(-.24,.24,7))b.box(.02,.870,z,2*Math.sqrt(.33**2-z*z),.006,.012,.001,STEEL);
  // post, braces, seat arm
  b.at(0,0,0,0,0,PI/2).lathe([[.866,.085],[.880,.085],[.890,.052],[1.20,.050],[1.205,.060],[1.235,.060],[1.24,.040],[1.36,.040]],24,GRN).pop();b.box(.03,1.36,0,.16,.050,.12,.012,GRN2);
  for(const a of[.6,2.2,-.6,-2.2])b.at(0,0,0,0,a,0).loft([[.045,.870,-.005],[.14,.870,-.005],[.045,1.02,-.005]],[[.045,.870,.005],[.14,.870,.005],[.045,1.02,.005]],.002,GRN2).pop();
  // the arm rises from the post to the yoke that carries the launcher
  b.loft([[-.04,1.38,-.045],[.08,1.38,-.045],[.08,1.38,.045],[-.04,1.38,.045]],[[.14,1.475,-.045],[.26,1.475,-.045],[.26,1.475,.045],[.14,1.475,.045]],.008,GRN);b.box(TRUN[0],1.480,0,.13,.030,.19,.008,GRN2);
  for(const s of[-1,1]){b.loft([[.140,1.48,s*.072],[.260,1.48,s*.072],[.260,1.48,s*.092],[.140,1.48,s*.092]],[[.165,1.735,s*.072],[.235,1.735,s*.072],[.235,1.735,s*.092],[.165,1.735,s*.092]],.006,GRN);b.at(TRUN[0],TRUN[1],s*.066,0,-s*PI/2,0).lathe([[0,.024],[.034,.024],[.038,.019],[.038,0]],14,STEEL).pop();
    // control handles, one each side, with the trigger lever on the right
    pipe(b,[[.150,1.468,s*.085],[.02,1.435,s*GR[2]],[GR[0],1.435,s*GR[2]],[GR[0],1.560,s*GR[2]]],.011,DARK,.025);b.at(GR[0],1.500,s*GR[2]).post(0,-.052,0,.0165,.108,RUB,12,.005).pop();b.post(GR[0],1.556,s*GR[2],.020,.010,DARK,12,.003)}
  b.box(GR[0]+.030,1.515,GR[2],.006,.065,.012,.002,STEEL);
  // elevation arc and its hand wheel, left of the launcher
  b.at(TRUN[0]-.01,1.530,-.105,0,PI/2,0).cyl(0,.035,.012,STEEL,10,.002).pop();b.at(TRUN[0]-.01,1.530,-.145).geo(new THREE.TorusGeometry(.040,.006,6,18),DARK).bar([-.04,0,0],[.04,0,0],.004,DARK,5).bar([0,-.04,0],[0,.04,0],.004,DARK,5).pop();
  // seat with a low back, on an arm from the post
  b.loft([[-.05,.925,-.035],[-.05,.925,.035],[-.05,.985,.035],[-.05,.985,-.035]],[[-.40,.955,-.035],[-.40,.955,.035],[-.40,1.000,.035],[-.40,1.000,-.035]],.007,GRN);b.box(-.40,1.022,0,.30,.050,.34,.018,CAN2);b.box(-.40,.998,0,.28,.014,.32,.004,DARK);b.box(-.558,1.170,0,.026,.17,.32,.012,CAN2);for(const s of[-1,1])pipe(b,[[-.45,.995,s*.12],[-.570,.995,s*.12],[-.578,1.23,s*.12]],.010,GRN,.04);
  return b.geometry()}
// 30 mm automatic grenade launcher, measured from its trunnion
const MZ=.545;
function launcher(){const b=new Builder();
  b.prism([[-.250,-.052],[.215,-.052],[.225,-.040],[.225,.040],[.205,.052],[-.235,.052],[-.250,.040]],-.052,.052,.007,GUNM);b.prism([[-.225,.050],[.160,.050],[.150,.074],[-.200,.074]],-.040,.040,.007,GUNM);for(const x of span(-.17,.11,6))b.box(x,.076,0,.022,.005,.060,.002,DARK);
  for(const s of[-1,1]){b.box(-.02,-.020,s*.053,.36,.020,.008,.003,DARK);bolts(b,[[-.21,.025],[-.10,.028],[.18,.028],[.19,-.035],[-.21,-.035]].map(([x,y])=>[x,y,s*.052,s*PI/2,0]),STEEL,.007,.005);b.at(0,0,s*.050,0,-s*PI/2,0).cyl(0,.020,.036,DARK,18,.003).pop()}
  // back plate with buffer and charging handle
  b.box(-.258,0,0,.020,.092,.092,.007,DARK);b.at(-.268,0,0,0,PI,0).lathe([[0,.030],[.022,.028],[.030,.020],[.030,0]],18,GUNM).pop();b.box(-.170,.020,-.064,.030,.020,.026,.004,DARK);b.at(-.170,.020,-.078,0,PI/2,0).cyl(0,.055,.010,STEEL,10,.003).pop();
  // barrel with its cooling fins
  b.at(.222,0,0).lathe([[0,.043],[.030,.043],[.034,.030],[.300,.026],[.302,.030],[.322,.030],[.3225,.016]],20,GUNM).lathe([[.322,.016],[.24,.0155],[.24,0]],16,HOLE);for(const x of span(.048,.245,12))b.lathe([[x,.026],[x,.041],[x+.005,.041],[x+.005,.026]],20,GUNM);b.pop();
  // feed tray and round drum on the right, the belt showing in its mouth
  b.box(.135,-.004,.072,.150,.062,.050,.008,DARK);b.at(.060,-.020,.225).lathe([[0,0],[0,.128],[.006,.134],[.144,.134],[.150,.128],[.150,0]],36,GRN);for(const x of[.030,.112])b.lathe([[x,.134],[x,.138],[x+.010,.138],[x+.010,.134]],36,GRN2);for(const r of[.045,.090])b.lathe([[-.004,r-.004],[-.004,r+.004],[.0,r+.004]],24,GRN2);b.lathe([[-.012,0],[-.012,.022],[0,.022]],14,DARK);for(let i=0;i<4;i++)b.at(0,0,0,i*PI/2+.4,0,0).box(-.002,.066,0,.006,.090,.014,.002,GRN2).pop();b.pop();
  beltOf(b,[[.135,.030,.185],[.135,.055,.140],[.135,.040,.092]],.0155,.115,3,()=>[0,1,.2]);b.tube([[.135,.112,.200],[.135,.140,.225],[.135,.112,.250]],.007,DARK,6,8);
  // telescopic sight on the left, open sight on top
  b.box(-.075,.050,-.070,.075,.070,.024,.005,DARK);b.at(-.075,.108,-.078).lathe([[-.115,.016],[-.115,.025],[-.070,.026],[-.065,.018],[.040,.018],[.060,.027],[.120,.027],[.120,.023]],30,GUNM,[RUB,RUB,RUB]).lathe([[-.108,0],[-.108,.018]],30,GLASS).lathe([[.112,.024],[.112,0]],16,OPT).pop();b.post(-.075,.124,-.078,.012,.018,DARK,12,.003);
  b.box(-.130,.080,0,.050,.012,.046,.003,DARK);for(const s of[-1,1])b.box(-.130,.100,s*.017,.008,.036,.005,.0015,DARK);b.box(-.130,.087,0,.008,.010,.034,.001,DARK);b.box(.250,.052,0,.018,.040,.012,.003,DARK);b.box(.250,.083,0,.006,.030,.005,.001,DARK);for(const s of[-1,1])b.box(.250,.086,s*.013,.010,.036,.004,.001,DARK);
  return b.geometry()}

// ---------- crew: driver on the left, front gunner on the right, launcher gunner on the mount
const wheelHand=s=>{const u=[Math.sin(TILT),Math.cos(TILT),0],a=s*1.30,c=Math.cos(a),n=Math.sin(a);return{at:[HUB[0]+.165*c*u[0],HUB[1]+.165*c*u[1],HUB[2]+.165*n],bar:[-n*u[0]*s*s,-n*u[1],c].map(v=>v*-s),from:[-1,-.10,s*.25]}};
const FG=[.300,1.090,.350];   // front machine gun: where the origin of its own frame sits
const seated=(z,o)=>({hip:[SEAT[0],SEAT[1],z],lean:14,ankles:z<0?[[.78,.505,-.250],[.78,.505,-.125]]:[[.78,.505,.125],[.78,.505,.250]],toes:24,head:[.050,-.005],...o});
const driver=()=>crewman(seated(-DZ,{hands:[wheelHand(-1),wheelHand(1)],elbows:[[-.1,-1,-.35],[-.1,-1,.35]],shift:0}));
const second=()=>crewman(seated(DZ,{hands:[{at:[FG[0]-.115,FG[1]-.020,FG[2]-.002],bar:[1,0,0],from:[-.35,-.55,-.75]},{at:[FG[0]-.008,FG[1]-.098,FG[2]],bar:[.27,1,0],from:[-1,-.25,.25]}],elbows:[[-.2,-1,-.4],[-.6,-1,.12]],look:4,shift:3}));
const third=()=>crewman({hip:[-.405,1.150,0],lean:4,ankles:[[.150,.972,-.175],[.150,.972,.175]],splay:.45,hands:[{at:[GR[0],GR[1],-GR[2]],bar:[0,1,0],from:[-1,-.35,-.25]},{at:[...GR],bar:[0,1,0],from:[-1,-.35,.25]}],elbows:[[-.35,-1,-.7],[-.35,-1,.7]],head:[.055,-.002],look:5,shift:6,belts:false});

export function build(){
  const mat=coatMat(meta),cloth=infantryMat(meta),root=new THREE.Group(),mk=(g,n,m=mat)=>{const o=new THREE.Mesh(g,m);o.name=n;o.castShadow=o.receiveShadow=true;return o},shape=(...fs)=>{const b=new Builder();for(const f of fs)f(b);return b.geometry()};
  root.add(mk(frame(),'frame'),mk(body(),'body'));
  const d=driver(),s=second(),g=third();root.add(mk(shape(d.body,d.head),'driver',cloth),mk(shape(s.body,s.head),'front_gunner',cloth));
  // front machine gun, turning on its pintle over the dashboard
  const F=new THREE.Group(),pin=[.565,FG[1]-.060,FG[2]],fm=mk(shape(b=>{b.at(...FG).push(R.clone().invert());pkp(b);pkpBelt(b);b.pop().pop();b.box(pin[0],pin[1]+.018,pin[2],.075,.024,.052,.005,DARK);for(const q of[-1,1])b.box(pin[0],pin[1]+.045,pin[2]+q*.028,.050,.060,.006,.002,DARK);b.post(pin[0],.985,pin[2],.013,.030,STEEL,12,.003);b.box(pin[0],pin[1]+.002,pin[2],.040,.034,.030,.005,DARK)}),'front_gun_mesh');
  F.name='front_gun';F.position.set(...pin);fm.position.set(...pin.map(v=>-v));F.add(fm);root.add(F);root.add(mk(shape(b=>{b.post(pin[0],.890,pin[2],.020,.102,DARK,16,.004);b.box(pin[0],.900,pin[2],.070,.050,.070,.008,GRN2)}),'front_gun_post'));
  const Tn=new THREE.Group(),G=new THREE.Group(),lg=launcher();Tn.name='turret';G.name='gun';Tn.position.set(TX,0,0);G.position.set(...TRUN,0);lg.translate(0,TRUN[1],0);const lm=mk(lg,'gun_mesh');lm.position.y=-TRUN[1];G.add(lm);
  const head=mk(shape(g.head),'rear_gunner_head',cloth);Tn.add(mk(mount(),'turret_mesh'),mk(shape(g.body),'rear_gunner',cloth),head,G);root.add(Tn);
  const running=new RunningGear(root,mat,ZC),tyre=shape(wheel);running.wheel(tyre,'wheel_front',FX,WR,WR,{steer:28});running.wheel(tyre,'wheel_rear',BX,WR,WR);
  // the spare is the same wheel, lying on the nose
  const spare=new THREE.Group(),sm=mk(tyre,'spare_wheel');sm.position.set(0,-WR,-ZC);spare.add(sm);spare.rotation.set(-PI/2,0,0);const tip=new THREE.Group();tip.position.set(.985,.915,-.13);tip.rotation.z=-.30;tip.add(spare);root.add(tip);
  // worn white number on both side plates
  const num=(c,w,h)=>{c.fillStyle='#c4c1ae';c.font=`700 ${h*.92}px "Arial Narrow",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('07',w/2,h/2)};
  for(const q of[-1,1]){const n=decal(num,.15,.095,128,4+q);n.position.set(-.03,.492,q*.5256);n.rotation.set(.142,q<0?PI-.035:.035,0,'YXZ');root.add(n)}
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(...g.eye);Tn.add(eye);muzzle.position.set(MZ+.02,0,0);G.add(muzzle);
  return{root,sheets:surfacesReady(),turret:Tn,gun:G,eye,muzzle,running,head,frontGun:F}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
