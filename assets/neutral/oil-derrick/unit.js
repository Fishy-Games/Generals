// Oil derrick: a working well out on the map, held by whoever captures it. x forward, y up, z right, metres.
// Our own site layout, round a conventional crank-balanced pumping unit of the API 228-213-86 class.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {MAT,decal} from '../../../core/parts.js';
import {vehicleMat} from '../../../core/world.js';
import * as K from '../../../core/base.js';
import * as N from '../../../core/base-neutral.js';
import {runPump} from '../../../core/pump.js';

export const meta={
  id:'oil-derrick',name:'Oil Derrick',faction:'neutral',kind:'building',
  what:'Oil derrick. Pumps oil for whoever holds it',place:20,
  size:{hull:13.6,width:16.6},  // our own layout: the gravel yard
  contact:[5.4,6.8],
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:21,look:2.9,soft:2},
  sources:['https://www.rimera.com/production/leaflets/CONVENTIONAL_PUMPING_UNITS.pdf','https://sfo3.digitaloceanspaces.com/next.fuelled.com/50342/640D_lufkin_pumping_units_br.pdf','https://petrowiki.spe.org/Sucker-rod_pumping_units','https://en.wikipedia.org/wiki/Pumpjack'],
  known:[
    'The pumping unit follows the published size of a 228-213-86: 8.23 m long, 3.02 m wide and 6.40 m high with the beam level, and 2.18 m of stroke. The lengths of its beam, crank and pitman arms are worked out from that, and the shapes are our own',
    'It is a pumping unit, the kind that nods over a finished well, and not the tall lattice tower that drills one',
    'The tank, separator, pipes and yard are our own layout. No oil shows anywhere',
    'The belt from the motor is hidden inside its guard, and the motor does not turn',
    'The cable stretches a little instead of wrapping round the horsehead',
    'The flag does not wave or slide up the pole. It is either there or not',
    'No damaged or burning version yet']
};
const {fitting:DARK,steel:STEEL,rubber:RUB,glass:GLASS,canvas:CANV,tailLight:RED,headLight:WHT,brass:BRASS}=MAT,{RUST,RUST_DARK,YELLOW,PALE,BLUE,GRAVEL}=N,{shade,mix,line,onWall,CONCRETE,CONCRETE_DARK}=K,{PI,sin,cos}=Math;
const G=.12,H=G+.30;                                   // top of the gravel, top of the concrete the pump stands on
const A=2.82,C=2.44,ARM=.94,REACH=2.90,SY=H+5.08,OY=SY-2.744,HANG=3.36; // beam front and back, crank, pitman; pivot and crankshaft heights; carrier bar
const PUMP=[-.5,1.0];                                  // where the beam's pivot stands. The pump points to +z
const BEAM=YELLOW,FRAME=shade(YELLOW,.86),WEIGHT=RUST;
const shape=f=>{const b=new Builder();f(b);return b.geometry()};

// ---------- the pump, drawn with the beam level. x towards the well
function frame(b){
  b.box(-2.15,H-.19,0,7.0,.42,2.3,.03,CONCRETE);for(let x=-5.1;x<1.4;x+=1.15)b.box(x,H+.004,0,.02,.012,2.26,.002,shade(CONCRETE,.55));
  for(const s of[-1,1]){N.joist(b,[1.12,H+.13,s*.52],[-5.36,H+.13,s*.52],.26,.20,RUST);for(let x=.7;x>-5.3;x-=1.18){b.box(x,H+.03,s*.70,.26,.05,.16,.008,DARK);b.post(x,H+.05,s*.72,.022,.09,STEEL,6,.003)}}
  for(const x of[1.05,-.95,-1.72,-3.2,-4.2,-5.28])N.joist(b,[x,H+.13,-.44],[x,H+.13,.44],.24,.14,RUST);
  // samson post: four legs, cross ties and diagonal ties, with the centre bearing on top
  const top=SY-.30,leg=(x0,z0,x1,z1,w)=>K.beam(b,[x0,H+.24,z0],[x1,top,z1],w,w*.82,FRAME,[0,0,1],.012);
  for(const s of[-1,1]){leg(1.0,s*.88,.20,s*.23,.21);leg(-.92,s*.34,-.20,s*.20,.18);b.box(1.0,H+.26,s*.86,.40,.05,.34,.01,FRAME);b.box(-.92,H+.26,s*.34,.36,.05,.28,.01,FRAME)}
  const at=(t,s,f)=>f?[1.0-.80*t,H+.24+(top-H-.24)*t,s*(.88-.65*t)]:[-.92+.72*t,H+.24+(top-H-.24)*t,s*(.34-.14*t)];
  for(const t of[.22,.47,.72]){K.beam(b,at(t,-1,1),at(t,1,1),.10,.10,FRAME,[1,0,0],.008);for(const s of[-1,1])K.beam(b,at(t,s,1),at(t,s,0),.09,.09,FRAME,[0,0,1],.008);K.beam(b,at(t,-1,0),at(t,1,0),.09,.09,FRAME,[1,0,0],.008)}
  for(const s of[-1,1]){b.bar(at(0.02,s,1),at(.22,-s,1),.022,STEEL,6);b.bar(at(.22,s,1),at(.47,-s,1),.022,STEEL,6)}
  b.box(0,top+.02,0,.66,.07,.66,.012,FRAME);b.prism([[-.30,top+.05],[.30,top+.05],[.17,SY+.02],[-.17,SY+.02]],-.24,.24,.03,RUST);b.at(0,SY,0,0,PI/2,0).cyl(-.34,.34,.095,STEEL,18).pop();
  // ladder with a safety cage, up the front
  const lean=Math.atan2(.80,top-H-.24);b.at(1.02,H+.30,0,0,PI/2,0).push(new THREE.Matrix4().makeRotationX(-lean));K.ladder(b,0,4.15,shade(YELLOW,1.05),{w:.40,cage:2.0});for(const y of[.75,1.95,3.15])for(const s of[-1,1])b.box(s*.20,y,.06,.05,.05,.24,.006,FRAME);b.pop().pop();
  // gear reducer on its stand, brake drum behind
  b.box(-2.44,H+.72,0,1.42,.95,.86,.02,FRAME);for(const s of[-1,1])for(const x of[-2.95,-2.44,-1.93])b.box(x,H+.72,s*.44,.07,.93,.05,.008,shade(FRAME,.85));b.box(-2.44,H+1.22,0,1.62,.07,.92,.012,FRAME);
  const y0=H+1.25;b.prism([[-3.42,y0],[-1.74,y0],[-1.68,y0+.18],[-1.68,OY+.08],[-1.98,OY+.50],[-2.80,OY+.50],[-3.42,OY+.02]],-.33,.33,.05,RUST);b.box(-2.55,OY-.02,0,1.86,.07,.80,.015,shade(RUST,.85));
  for(let i=0;i<8;i++)for(const s of[-1,1])b.post(-3.38+i*.235,OY+.01,s*.365,.02,.05,STEEL,6,.003);b.at(-2.44,OY,0,0,PI/2,0).cyl(-.46,.46,.20,RUST,22,.02).pop();b.at(-3.12,OY-.12,0,0,PI/2,0).cyl(-.42,.42,.10,RUST,18).pop();
  b.box(-2.4,OY+.53,0,.40,.06,.30,.015,DARK);b.post(-2.05,OY+.49,.1,.03,.16,STEEL,8);
  // motor on its rails, belt guard between the motor and the reducer
  b.box(-4.72,H+.42,0,.95,.10,1.0,.012,FRAME);for(const s of[-1,1])b.box(-4.72,H+.33,s*.36,.95,.12,.09,.01,DARK);b.at(-4.72,H+.80,-.12,0,PI/2,0);b.lathe([[-.42,0],[-.42,.22],[-.36,.29],[-.30,.30],[.30,.30],[.33,.27],[.33,0]],24,BLUE);for(let i=0;i<14;i++){const a=i/14*2*PI;b.at(0,cos(a)*.305,sin(a)*.305,-a).box(0,0,0,.56,.045,.014,.003,BLUE).pop()}b.pop();b.box(-4.72,H+.54,-.12,.40,.16,.5,.02,BLUE);b.box(-4.45,H+.93,-.12,.16,.20,.26,.015,DARK);
  {const p=[-3.12,OY-.12,.50],q=[-4.72,H+.80,.25],a=Math.atan2(q[1]-p[1],q[0]-p[0]),o=[];for(let i=0;i<=10;i++){const t=a-PI/2-i/10*PI;o.push([p[0]+cos(t)*p[2],p[1]+sin(t)*p[2]])}for(let i=0;i<=10;i++){const t=a+PI/2-i/10*PI;o.push([q[0]+cos(t)*q[2],q[1]+sin(t)*q[2]])}b.prism(o,.345,.455,.012,YELLOW);
    for(let i=1;i<6;i++){const t=i/6,k=.34-.18*t,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;b.at(x,y,.458,0,0,a).box(0,0,0,.05,k*2,.012,.002,DARK).pop()}}
  b.bar([-5.05,H+.26,-.52],[-5.22,H+1.35,-.52],.022,DARK,8);b.at(-5.23,H+1.40,-.52,0,0,.15).post(0,-.10,0,.032,.22,RED,10).pop();line(b,[[-5.10,H+.55,-.52],[-3.9,H+.42,-.50],[-3.2,OY-.45,-.36]],.008,STEEL,5);
  // guard rails beside the cranks, never in reach of them
  for(const s of[-1,1])K.railing(b,[[-4.45,G,s*1.42],[-.45,G,s*1.42]],YELLOW,{h:1.25,kick:false,gap:1.0});for(const s of[-1,1])for(let i=0;i<4;i++)b.box(-3.95+i,G+.03,s*1.42,.20,.05,.16,.006,CONCRETE)}
function crank(b){ // drawn pointing along +x from the shaft
  b.at(-C,OY,0,0,PI/2,0).cyl(-.62,.62,.085,STEEL,18).pop();
  for(const s of[-1,1]){b.prism([[-C-.30,OY-.20],[-C+.2,OY-.24],[-C+1.72,OY-.15],[-C+1.72,OY+.15],[-C+.2,OY+.24],[-C-.30,OY+.20]],s*.59-.07,s*.59+.07,.02,FRAME);b.at(-C,OY,s*.59,0,PI/2,0).cyl(-.10,.10,.17,RUST,18).pop();
    // two counterweights, one on each edge of the arm
    for(const q of[-1,1]){const o=[[.72,.17],[1.66,.17],[1.74,.30],[1.64,.55],[1.38,.76],[1.06,.80],[.80,.62],[.68,.36]].map(([x,y])=>[-C+x,OY+q*y]);b.prism(o,s*.60-.105,s*.60+.105,.035,WEIGHT);for(const x of[.98,1.42])b.at(-C+x,OY+q*.42,s*.60,0,PI/2,0).cyl(-.135,.135,.045,STEEL,6).pop()}
    b.at(-C+ARM,OY,s*.76,0,PI/2,0).cyl(-.17,.22,.062,STEEL,16).pop();for(const x of[.55,.30])b.at(-C+x,OY,s*.59,0,PI/2,0).cyl(-.078,.078,.05,MAT.hole,14).pop()}}
function pitman(b){ // hangs straight down from the back of the beam
  b.at(-C,SY,0,0,PI/2,0).cyl(-1.02,1.02,.085,FRAME,18).pop();b.box(-C,SY,0,.34,.30,.40,.04,RUST);
  for(const s of[-1,1]){b.box(-C,SY-.02,s*.90,.24,.26,.15,.025,RUST);K.beam(b,[-C,SY-.10,s*.90],[-C,SY-REACH+.12,s*.90],.15,.09,FRAME,[1,0,0],.012);b.at(-C,SY-REACH,s*.90,0,PI/2,0).cyl(-.095,.095,.185,RUST,20,.02).pop();b.at(-C,SY-REACH,s*.90,0,PI/2,0).cyl(-.115,.115,.09,STEEL,12,.01).pop()}}
function beam(b){const y0=SY+.10,h=.616;
  N.joist(b,[-C-.42,y0+h/2,0],[A-.62,y0+h/2,0],h,.33,BEAM);for(const x of[-C-.40,-C-.05,-1.2,-.22,.22,1.1,1.75])for(const s of[-1,1])b.box(x,y0+h/2,s*.085,.02,h-.06,.14,.003,BEAM);
  for(const x of[0,-C])b.box(x,y0-.02,0,.62,.08,.46,.012,RUST);for(const x of[-.26,.26])for(const s of[-1,1])b.post(x,y0-.07,s*.19,.02,.22,STEEL,6,.003);
  // horsehead: its face is part of a circle round the pivot, so the cable always hangs over the well
  const T=.475,arc=[...Array(15).keys()].map(i=>{const t=-T+i/14*2*T;return[A-.035,t]}),pt=([r,t])=>[r*cos(t),SY+r*sin(t)],face=arc.map(pt);
  b.prism([...face,[A*cos(T)-.36,SY+A*sin(T)-.03],[A-.72,SY+.80],[A-.78,SY+.06],[A*cos(T)-.30,SY-A*sin(T)+.05]],-.14,.14,.02,BEAM);
  for(let i=0;i<14;i++){const[p,q]=[face[i],face[i+1]];K.beam(b,[...p,0],[...q,0],.05,.44,shade(BEAM,.9),[-cos(arc[i][1]),-sin(arc[i][1]),0],.004)}
  for(const s of[-1,1]){b.tube(arc.map(([,t])=>[(A+.012)*cos(t),SY+(A+.012)*sin(t),s*.10]),.014,STEEL,6,24);for(const[x,y,w,k]of[[A-.42,SY+.42,.05,1.15],[A-.42,SY-.50,.05,.85]])b.at(x,y,s*.15,0,0,y>SY?.12:-.18).box(0,0,0,w,k,.02,.003,shade(BEAM,.85)).pop();b.at(A-.50,SY+.45,s*.16,0,PI/2,0).cyl(-.02,.02,.06,STEEL,10).pop()}
  b.at(A*cos(T)-.16,SY+A*sin(T)+.02,0,0,PI/2,0).cyl(-.20,.20,.06,RUST,14).pop()}
function rod(b){b.box(A+.012,HANG,0,.15,.11,.44,.015,RUST);b.post(A+.012,HANG+.05,0,.05,.09,STEEL,6,.006);b.post(A+.012,HANG-2.85,0,.019,3.12,WHT,10,.003);for(const s of[-1,1])b.post(A+.012,HANG-.08,s*.10,.03,.17,DARK,8,.004)}
const bridle=b=>{for(const s of[-1,1])b.bar([A+.012,SY,s*.10],[A+.012,HANG+.04,s*.10],.014,STEEL,6)};

// ---------- the rest of the site
const TANK=[-3.75,4.95],D=2.41,TH=3.05,POLE=[4.9,-4.6];
function site(b){N.yard(b,6.05,7.55,G,{seed:4,stones:560});
  const wx=PUMP[0],wz=PUMP[1]+A+.012;b.box(wx,G-.1,wz,1.7,.34,1.5,.03,CONCRETE_DARK);b.box(wx,G+.08,wz,1.2,.02,1.0,.004,shade(DARK,.7));b.at(wx,G,wz,0,PI);N.wellhead(b,1.80);b.pop();
  // flow line: well to separator to tank
  const pipe=(p,r=.05,m=RUST)=>K.pipe(b,p,r,m,{flange:false,seg:10});pipe([[wx-.46,G+1.22,wz],[wx-.95,G+1.22,wz],[wx-.95,G+.32,wz],[-3.6,G+.32,wz],[-3.6,G+.32,1.55],[-3.6,G+1.02,1.55]]);for(const x of[-1.9,-2.9])b.box(x,G+.13,wz,.16,.28,.24,.02,CONCRETE);
  // separator: a horizontal pressure vessel on two saddles
  b.at(-4.25,G,-1.0,0,PI/2,0);b.at(0,1.15,0).lathe([[-1.95,0],[-1.93,.22],[-1.84,.38],[-1.68,.46],[1.68,.46],[1.84,.38],[1.93,.22],[1.95,0]],34,PALE).pop();for(const x of[-1.15,1.15]){b.box(x,.42,0,.18,.84,.74,.02,RUST);b.box(x,.03,0,.42,.10,1.0,.02,CONCRETE)}for(const x of[-1.68,-.5,.5,1.68])b.at(x,1.15,0).cyl(-.025,.025,.475,shade(PALE,.8),34,.006).pop();
  b.post(-.8,1.55,0,.10,.32,PALE,14);N.flange(b,-.8,1.88,0,.17,'y');b.post(.2,1.55,0,.05,.42,RUST,10);b.box(.2,2.0,0,.13,.18,.16,.02,RUST);K.valveWheel(b,.2,2.30,0,.11,RED);b.at(.9,1.68,.1,0,0,0);b.post(0,-.12,0,.02,.22,BRASS,8);b.at(0,.16,0,0,-PI/2,0).cyl(-.02,.03,.085,WHT,16).pop();b.pop();b.box(1.55,1.15,.49,.12,.62,.06,.012,DARK);b.box(1.55,1.15,.525,.05,.5,.02,.003,GLASS);b.pop();
  pipe([[-4.25,G+1.15,-2.95],[-4.25,G+1.15,-3.25],[-5.25,G+1.15,-3.25],[-5.25,G+.28,-3.25],[-5.25,G+.28,4.95],[-4.95,G+.28,4.95]]);for(const z of[-2.0,.8,3.0])b.box(-5.25,G+.11,z,.24,.24,.16,.02,CONCRETE);
  // tank in a low steel wall that would hold a leak
  b.at(TANK[0],G,TANK[1]);N.oilTank(b,D,TH,PALE,PALE);const r=1.95;for(let i=0;i<20;i++){const a=(i+.5)/20*2*PI;b.at(cos(a)*r,.24,-sin(a)*r,0,a,0);b.box(0,0,0,.035,.56,2*r*Math.tan(PI/20)+.01,.006,RUST);b.box(.04,0,r*Math.tan(PI/20),.06,.58,.06,.008,RUST_DARK);b.pop()}
  onWall(b,'right',.15,.05,D/2-.10,q=>K.ladder(q,.35,TH+.95,YELLOW,{w:.42,cage:2.1}));b.pop();
  // power: a pole with a transformer, wire down to the switch box, cable to the motor
  const px=-4.9,pz=-5.7;b.post(px,G-.2,pz,.13,7.2,shade(CANV,.42),12,.01);b.box(px,G+6.6,pz,.10,.12,1.9,.01,shade(CANV,.45));for(const z of[-.8,0,.8])K.insulator(b.at(px,G+6.66,pz+z),.20,.06,{n:2}).pop();b.at(px+.34,G+4.9,pz);b.post(0,0,0,.27,.78,shade(PALE,.85),18,.03);for(const z of[-.1,.1]){b.at(0,.78,z);K.insulator(b,.24,.055,{n:3});b.pop()}b.box(-.24,.4,0,.10,.12,.2,.01,DARK);b.pop();
  const bx=-2.0,bz=-5.75;line(b,[[px+.34,G+4.95,pz+.2],[px+.16,G+4.2,pz+.12],[px+.16,G+.2,pz+.12]],.022,DARK,6);K.wire(b,[px+.05,G+4.3,pz],[bx,G+2.05,bz],.35,.016);
  for(const s of[-1,1])b.box(bx,G+.95,bz+s*.48,.09,2.1,.09,.01,RUST);b.box(bx+.12,G+1.35,bz,.26,.95,.78,.02,PALE);b.box(bx+.262,G+1.35,bz,.02,.86,.68,.006,shade(PALE,.9));b.box(bx+.285,G+1.35,bz+.26,.04,.14,.04,.008,DARK);b.box(bx+.14,G+1.90,bz,.44,.04,.94,.008,RUST);b.box(bx+.275,G+1.62,bz-.12,.012,.10,.10,.002,GLASS);b.box(bx+.1,G+.68,bz-.1,.2,.28,.24,.012,DARK);
  line(b,[[bx+.1,G+.55,bz],[bx+.1,G+.05,bz],[bx+.1,G+.05,bz+.9],[PUMP[0]-.12,G+.05,PUMP[1]-5.75],[PUMP[0]-.12,H+.3,PUMP[1]-5.45]],.03,RUB,7);
  // sucker rods on a rack, spare counterweight, drums, tool box, valve on the ground
  b.at(3.55,G,-3.3);for(const z of[-1.9,0,1.9]){for(const s of[-1,1])b.box(s*.42,.32,z,.08,.64,.08,.01,RUST);b.box(0,.60,z,1.06,.08,.08,.01,RUST);for(const s of[-1,1])b.box(s*.49,.72,z,.05,.18,.08,.008,RUST)}for(let i=0;i<9;i++){const x=-.36+i*.09,q=(i*7%5)*.05-.1;b.bar([x,.665,-2.9+q],[x,.665,2.75+q],.017,i%4?STEEL:RUST_DARK,7);for(const e of[-2.9,2.75])b.at(x,.665,e+q,0,PI/2,0).cyl(-.05,.05,.026,STEEL,6,.004).pop()}for(let i=0;i<4;i++){const x=-.27+i*.16;b.bar([x,.735,-2.4],[x,.735,1.9],.045,RUST,9)}b.pop();
  b.at(1.95,G+.115,-6.0,0,.5,0);b.push(new THREE.Matrix4().makeRotationX(PI/2));b.prism([[-.5,-.3],[.45,-.3],[.52,-.17],[.42,.1],[.16,.3],[-.16,.35],[-.42,.17],[-.54,-.1]],-.105,.105,.035,RUST);b.pop().pop();
  for(const[x,z,m]of[[4.55,1.5,BLUE],[4.75,2.25,RUST],[4.1,2.05,BLUE]])K.barrel(b,x,G,z,K.still(m,.9));b.at(4.55,G,-.55,0,.2,0);K.toolChest(b,RUST,{w:.95,h:.62});b.pop();
  // flagpole, ready for whoever takes the place
  const[fx,fz]=POLE;b.post(fx,G-.05,fz,.30,.22,CONCRETE,18,.03);b.post(fx,G+.15,fz,.055,7.6,shade(WHT,.7,{r:.5}),14,.01);b.post(fx,G+7.75,fz,.08,.11,BRASS,12,.045);b.bar([fx+.075,G+1.2,fz],[fx+.06,G+7.6,fz],.006,CANV,4);b.box(fx+.06,G+1.2,fz,.03,.16,.04,.004,STEEL);
  // the well's name board
  for(const s of[-1,1])b.box(5.35,G+.75,-6.3+s*.62,.07,1.7,.07,.008,shade(CANV,.7));b.box(5.40,G+1.25,-6.3,.05,.72,1.5,.008,shade(PALE,1.15))}

export function build(){
  const mat=vehicleMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  root.add(mk(shape(site),'site'));
  const jack=new THREE.Group();jack.name='pump_jack';jack.position.set(PUMP[0],0,PUMP[1]);jack.rotation.y=-PI/2;root.add(jack);jack.add(mk(shape(frame),'pump_frame'));
  const part=(f,n,x,y)=>K.hinged(jack,mk(shape(f),''),n,[x,y,0]);
  const pump={crank:part(crank,'crank',-C,OY),pitman:part(pitman,'pitman_arms',-C,SY),beam:part(beam,'walking_beam',0,SY),rod:part(rod,'polished_rod',0,0),bridle:part(bridle,'bridle',0,SY),front:A,back:C,arm:ARM,reach:REACH,saddle:[0,SY],shaft:[-C,OY],hang:HANG,start:2.5,speed:.95};
  runPump(pump,pump.start);
  // flags: only one is ever shown, and none until somebody takes the place
  const fly=(n,h,bands,dots)=>{const m=mk(shape(b=>{b.at(POLE[0]-.05,G+7.55-h,POLE[1],0,-.95,0);K.flag(b,h*1.65,h,bands,20,13,dots);b.pop()}),n);m.visible=false;root.add(m)};
  const NAVY=shade(GLASS,3.4,{r:.95,m:0}),STRIPE=shade(RED,1.25,{r:.95}),CLOTH=shade(WHT,.85,{r:.95}),F=[STRIPE,shade(GLASS,6.5,{r:.95,m:0}),CLOTH];
  fly('flag_usa',1.6,(u,v)=>u<.4&&v>6/13?NAVY:Math.floor(v*13)%2?CLOTH:STRIPE,[...Array(9).keys()].flatMap(r=>[...Array(r%2?5:6).keys()].map(c=>[.4*(c+(r%2?1:.5))/6,6/13+7/13*(r+.5)/9,.045])));
  fly('flag_russia',1.6,(u,v)=>F[Math.floor(v*3)]);
  const ink=t=>(g,w,h)=>{g.fillStyle='#1d1a16';g.font=`700 ${h*.80}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},put=(t,w,h,x,y,z,r,seed)=>{const d=decal(ink(t),w,h,512,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put('WELL 7',1.25,.40,5.429,G+1.32,-6.3,PI/2,3);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(6.5,0,1.5);root.add(spawn);
  return{root,spawn,pump,states:{'Nobody holds it':['flag_usa','flag_russia'],'Held by the USA':['flag_russia'],'Held by Russia':['flag_usa']}}}
