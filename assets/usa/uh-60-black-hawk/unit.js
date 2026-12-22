// UH-60 Black Hawk utility helicopter. x forward, y up, z right, metres.
// Fuselage is 15.27 m nose to tail pylon; the main rotor mast sits 5.39 m
// behind the nose, so with both rotors turning the aircraft spans 19.76 m.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {vehicleMat} from '../../../core/world.js';

export const meta={
  id:'uh-60-black-hawk',name:'UH-60 Black Hawk',faction:'usa',kind:'aircraft',
  // published metres: fuselage length, fuselage width, height to the top of the
  // turning tail rotor, length with both rotors turning, rotor diameters
  size:{hull:15.27,width:2.36,roof:0,overall:19.76,height:5.13,rotor:16.36,tailRotor:3.35},
  contact:[7.2,2.1],            // half length and half width of the shaded ground patch underneath
  shelter:[1.25,.75],           // gear and belly inside this half width and below this height is kept dark
  view:{close:18,look:1.9,soft:2.4},
  sources:['https://en.wikipedia.org/wiki/Sikorsky_UH-60_Black_Hawk','https://www.lockheedmartin.com/content/dam/lockheed-martin/rms/documents/black-hawk/26-09010_UH-60M_Brochure_10.6.26.pdf'],
  known:['Cabin is a dark opening with seat backs, not a full interior',
    'Cockpit has glazing and frames but no instrument panel or seats',
    'Rotor blades are rigid: no coning, flap or pitch change',
    'Painted in the USA desert tan of core/parts.js; real Black Hawks are dark olive drab',
    'No ESSS stub wings, external tanks or rescue hoist cable']
};
const {main:TAN,dark:TAN2,panel:PANEL}=PAINT.usa,
  {fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,canvas:CANV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const bolts=(b,list,mat=TAN2)=>rawBolts(b,list,mat);

// rounded-rectangle fuselage section at station x: centre height cy, half width hw, half height hh
function ring(x,cy,hw,hh,n=28){
  const pts=[];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),sn=Math.sin(a),q=v=>Math.sign(v)*Math.abs(v)**.62;
    pts.push([x,cy+hh*q(sn),hw*q(c)*(1-.16*Math.max(sn,0)**2)])}
  return pts}
const V3=a=>new THREE.Vector3(...a);
function sections(b,st,mat){
  const rings=st.map(r=>ring(...r)),n=rings[0].length;
  const nor=(ring,i)=>{const p=ring[i],q=ring[(i+1)%n],r=ring[(i+n-1)%n];
    return new THREE.Vector3(0,-(q[2]-r[2]),q[1]-r[1]).normalize()};
  for(let i=0;i<rings.length-1;i++)for(let k=0;k<n;k++){const j=(k+1)%n;
    const P=[rings[i][k],rings[i][j],rings[i+1][j],rings[i+1][k]].map(V3);
    const N=[nor(rings[i],k),nor(rings[i],j),nor(rings[i+1],j),nor(rings[i+1],k)];
    b.fan(P,N,mat,0)}
  for(const[ring,flip]of[[rings[0],1],[rings[rings.length-1],-1]]){
    const c=ring.reduce((a,p)=>a.add(V3(p)),new THREE.Vector3()).multiplyScalar(1/n);
    for(let k=0;k<n;k++){const j=(k+1)%n,P=flip>0?[c,V3(ring[j]),V3(ring[k])]:[c,V3(ring[k]),V3(ring[j])];
      b.tri(P,P.map(()=>new THREE.Vector3(flip,0,0)),mat,0)}}}

// the airframe whose length and width are the published fuselage figures
function body(){
  const b=new Builder();
  sections(b,[
    [7.635,1.42,.14,.30],[7.45,1.44,.52,.48],[7.05,1.52,.86,.68],[6.45,1.60,1.04,.88],
    [5.75,1.68,1.18,1.05],[4.90,1.68,1.18,1.08],[3.60,1.68,1.18,1.08],[2.20,1.68,1.18,1.08],
    [0.80,1.69,1.17,1.07],[-0.40,1.73,1.10,1.00],[-1.40,1.84,.94,.88],[-2.40,1.98,.72,.72],
    [-3.60,2.12,.55,.60],[-4.90,2.27,.42,.52],[-6.00,2.42,.33,.48],[-6.90,2.58,.25,.55],
    [-7.45,2.72,.18,.62],[-7.635,2.78,.13,.58]],TAN);
  // doghouse: the raised deck over the cabin carrying gearbox and engines
  sections(b,[[4.85,2.80,.58,.17],[4.45,2.90,.80,.25],[3.60,2.94,.85,.28],[2.20,2.94,.85,.28],
    [0.90,2.90,.81,.25],[-0.10,2.84,.68,.20],[-0.75,2.76,.44,.13]],TAN);
  // engine nacelles either side of the gearbox
  for(const s of[-1,1]){
    b.at(0,0,s*.60);
    sections(b,[[4.58,2.90,.28,.24],[4.25,2.94,.32,.28],[3.20,2.96,.33,.29],[2.00,2.95,.32,.28],
      [1.05,2.90,.28,.24],[0.55,2.85,.20,.17]],TAN2);
    b.pop()}
  // canted tail pylon
  b.prism([[-6.05,2.42],[-7.52,2.58],[-7.635,4.10],[-7.18,4.30],[-6.72,3.55],[-6.30,2.90]],-.095,.095,.02,TAN);
  b.prism([[-7.52,2.58],[-7.635,4.10],[-7.42,4.16],[-7.30,2.70]],-.11,.11,.012,TAN2); // pylon trailing cap
  return b.geometry()}

function detail(){
  const b=new Builder(),gl=new Builder();
  for(const s of[-1,1]){
    b.push(new THREE.Matrix4().makeScale(1,1,s));
    // ---- cockpit glazing: two windscreens, side windows, chin bubbles, all framed
    gl.at(6.50,2.32,.49,0,-.14,-.55).box(0,0,0,.045,1.02,.90,.01,GLASS).pop();b.at(6.50,2.32,.49,0,-.14,-.55)
      .box(0,.52,0,.07,.07,.96,.01,TAN2).box(0,-.52,0,.07,.07,.96,.01,TAN2)
      .box(0,0,.46,.07,1.08,.07,.01,TAN2).box(0,0,-.46,.07,1.08,.07,.01,TAN2).pop();
    gl.box(5.66,2.32,1.175,1.02,.68,.035,.012,GLASS);
    b.box(5.66,2.68,1.185,1.10,.07,.05,.01,TAN2);b.box(5.66,1.96,1.185,1.10,.07,.05,.01,TAN2);
    b.box(6.20,2.32,1.185,.07,.76,.05,.01,TAN2);b.box(5.12,2.32,1.185,.07,.76,.05,.01,TAN2);
    gl.at(6.42,1.32,.98,0,-.35,-.25).box(0,0,0,.04,.52,.55,.01,GLASS).pop();b.at(6.42,1.32,.98,0,-.35,-.25).box(0,.28,0,.06,.05,.60,.008,TAN2).pop();
    b.bar([6.78,1.95,.18],[6.62,2.55,.42],.012,DARK); // windscreen wiper
  b.box(7.02,1.62,1.02,.55,.04,.03,.006,TAN2);b.box(6.85,1.05,1.08,.45,.04,.03,.006,TAN2);
  // crew door outline and handle
    b.box(5.62,1.28,1.188,1.22,.05,.03,.006,TAN2);b.box(6.24,1.62,1.188,.05,.72,.03,.006,TAN2);
    b.box(5.02,1.62,1.188,.05,.72,.03,.006,TAN2);b.box(5.12,1.78,1.21,.20,.035,.04,.008,DARK);
    // ---- open cabin doorway (the sliding door itself is a separate part, slid aft)
    b.box(1.72,1.62,1.165,2.18,1.40,.03,.008,HOLE);
    for(let i=0;i<7;i++)b.box(.78+i*.31,1.62,1.185,.035,1.34,.02,.004,DARK);
    b.box(1.72,2.35,1.19,2.30,.09,.06,.01,TAN2);b.box(1.72,.90,1.19,2.30,.09,.06,.01,TAN2);
    b.box(2.84,1.62,1.19,.09,1.52,.06,.01,TAN2);b.box(.60,1.62,1.19,.09,1.52,.06,.01,TAN2);
    // seat backs and floor seen in the opening, troop seats facing aft
    b.box(1.72,.97,1.10,2.05,.07,.22,.01,DARK);
    for(const x of[1.02,1.72,2.42]){b.box(x,1.36,1.13,.58,.72,.14,.03,OLV);
      b.box(x,1.84,1.13,.40,.15,.13,.03,CANV);b.box(x,1.02,1.16,.48,.09,.20,.02,OLV);b.box(x-.05,1.42,1.21,.05,.68,.03,.006,STRAP)}
    // rappel anchor bar over the doorway
    b.bar([.85,2.48,1.16],[2.60,2.48,1.16],.022,STEEL);
    for(const x of[.95,2.50])b.bar([x,2.48,1.16],[x,2.38,1.10],.018,STEEL);
    // door gun on a pintle at the front of the doorway
    b.post(3.08,.95,1.24,.035,.62,DARK,12);
    b.at(3.08,1.72,1.30,0,-.42,0);
    b.box(.05,0,0,.62,.14,.11,.012,GUNM);b.box(-.22,.09,0,.30,.05,.08,.008,GUNM);
    b.at(.34,.01,0).lathe([[0,.026],[.42,.020],[.46,.028],[.58,.028],[.58,.012],[.50,.012]],14,GUNM).pop();
    b.box(-.02,-.17,.13,.34,.24,.16,.012,OLV);
    for(let i=0;i<5;i++)b.at(.02,-.03+.012*i,.07+i*.016).cyl(-.05,.05,.008,BRASS,7,.002).pop();
    b.bar([-.34,-.02,-.07],[-.34,.10,-.07],.012,GUNM);b.bar([-.34,-.02,.07],[-.34,.10,.07],.012,GUNM);
    b.pop();
    // ---- engine intake screen and exhaust
    b.at(4.48,2.88,.72).lathe([[0,.22],[.05,.22],[.07,.185],[.02,.185]],24,DARK).lathe([[.03,.185],[.05,.08],[.05,0]],20,HOLE).pop();
    for(let i=-2;i<=2;i++){b.box(4.54,2.88+i*.07,.72,.02,.016,.34,.003,STEEL);b.box(4.54,2.88,.72+i*.07,.02,.34,.016,.003,STEEL)}
    b.at(.72,2.90,.88,0,.5,.12).box(0,0,0,.72,.34,.30,.03,TAN2).box(-.30,0,.10,.16,.24,.22,.02,HOLE).pop();
    for(let i=0;i<4;i++)b.box(.48,2.80+i*.07,1.04,.34,.028,.02,.004,DARK);
    // doghouse access panels, latches, lifting eyes
    b.box(2.85,2.98,.875,1.55,.38,.03,.008,PANEL);b.box(1.05,2.94,.855,.95,.32,.03,.008,PANEL);
    bolts(b,[2.15,2.85,3.55].flatMap(x=>[[x,3.14,.895,Math.PI/2],[x,2.82,.895,Math.PI/2]]));
    // ---- main landing gear: sponson, oleo strut, wheel
    b.box(4.05,.82,1.24,1.30,.44,.46,.05,TAN);
    b.bar([4.05,1.02,1.18],[4.05,.40,1.38],.055,STEEL);b.bar([3.62,.72,1.16],[4.05,.42,1.38],.035,TAN2);
    b.at(4.05,.36,1.38,0,-Math.PI/2,0);
    b.lathe([[-.13,.20],[-.13,.335],[-.09,.36],[.09,.36],[.13,.335],[.13,.20]],30,RUB);
    b.lathe([[-.145,0],[-.145,.20],[-.10,.215],[.10,.215],[.145,.20],[.145,0]],26,TAN2);
    for(let i=0;i<8;i++){const a=i/8*6.283;b.at(.15,Math.cos(a)*.115,Math.sin(a)*.115).cyl(0,.025,.016,STEEL,6,.003).pop()}
    b.pop();
    // steps and grab handles below the cabin
    b.bar([2.55,.72,1.16],[2.55,.72,1.34],.018,STEEL);b.bar([.95,.72,1.16],[.95,.72,1.34],.018,STEEL);
    b.tube([[3.35,2.05,1.19],[3.35,2.05,1.30],[3.35,1.62,1.30],[3.35,1.62,1.19]],.016,TAN2,6);
    // panel seams and rivet rows along the cabin and boom
    for(const y of[.86,2.58])for(let x=4.6;x>-1.2;x-=.42)bolts(b,[[x,y,1.185,Math.PI/2]],TAN2,.011,.008);
    for(let x=-1.6;x>-6.2;x-=.55){const z=.94+(x+1.4)*-.115;bolts(b,[[x,2.02+(x+1.4)*-.085,z,Math.PI/2]],TAN2,.010,.007)}
    b.box(-.55,1.78,1.10,.035,1.30,.035,.006,TAN2);b.box(4.72,1.68,1.185,.035,1.75,.035,.006,TAN2);
    // fuel filler, formation light strip, tie-downs
    b.at(-.95,2.05,1.045,Math.PI/2,0,0).cyl(0,.03,.09,TAN2,20,.006).pop();
    b.box(3.95,2.52,1.19,.72,.055,.02,.005,PANEL);
    for(const x of[3.4,.2,-2.8])b.at(x,.66,1.02).geo(new THREE.TorusGeometry(.045,.013,6,14),STEEL).pop();
    b.pop()}
  // stabilator: the big all-moving tailplane, slight dihedral
  for(const s of[-1,1]){b.push(new THREE.Matrix4().makeScale(1,1,s));
    b.loft([[-5.30,2.24,.22],[-6.42,2.24,.22],[-6.48,2.34,.22],[-5.38,2.34,.22]],
           [[-5.58,2.42,2.19],[-6.42,2.42,2.19],[-6.46,2.50,2.19],[-5.64,2.50,2.19]],.018,TAN);
    b.box(-6.02,2.46,2.20,.80,.10,.035,.01,TAN2);
    bolts(b,[[-5.75,2.40,1.15],[-6.20,2.40,1.15],[-5.85,2.45,1.85],[-6.25,2.45,1.85]]);
    b.pop()}
  // tail wheel and its strut
  b.bar([-5.55,1.95,0],[-5.55,.30,0],.06,STEEL);b.bar([-5.15,1.98,0],[-5.55,.42,0],.035,TAN2);b.box(-5.55,1.72,0,.34,.55,.16,.04,TAN);
  b.at(-5.55,.25,0,0,-Math.PI/2,0);
  b.lathe([[-.09,.13],[-.09,.225],[-.06,.25],[.06,.25],[.09,.225],[.09,.13]],26,RUB);
  b.lathe([[-.10,0],[-.10,.13],[-.07,.145],[.07,.145],[.10,.13],[.10,0]],22,TAN2);b.pop();
  // wire cutters above the cockpit and below the nose
  b.prism([[5.95,2.72],[5.55,2.78],[5.78,3.22]],-.035,.035,.008,TAN2);
  b.prism([[6.85,.78],[6.35,.70],[6.62,.30]],-.035,.035,.008,TAN2);
  // nose details: pitot, antennas, landing light, sensor windows
  b.bar([7.30,1.72,.72],[7.95,1.78,.86],.016,STEEL);
  b.box(7.05,1.18,.55,.16,.16,.30,.02,TAN2);b.box(7.14,1.18,.55,.03,.11,.22,.006,WHT);
  b.box(7.18,1.95,-.42,.10,.14,.24,.015,DARK);b.box(7.24,1.95,-.42,.02,.09,.16,.004,OPT);
  b.prism([[3.30,.60],[2.85,.60],[3.05,.28]],-.03,.03,.006,DARK);       // blade antenna under cabin
  b.prism([[-3.10,1.62],[-3.55,1.66],[-3.32,1.34]],-.03,.03,.006,DARK); // blade antenna under boom
  b.post(1.55,3.34,-.35,.035,.10,DARK,12);b.tube([[1.55,3.42,-.35],[1.48,4.15,-.36],[1.38,4.75,-.37]],.006,DARK,5,12);
  b.at(-.35,3.02,.30).geo(new THREE.SphereGeometry(.11,18,12,0,6.29,0,1.65),PANEL).pop(); // GPS dome
  // cargo hook and belly details
  b.box(1.85,.56,0,.30,.12,.22,.02,TAN2);b.at(1.85,.42,0,Math.PI/2,0,0).geo(new THREE.TorusGeometry(.07,.02,7,16),STEEL).pop();
  for(const x of[4.2,3.2,.4,-.6])b.box(x,.60,0,.55,.05,.70,.01,PANEL);
  // cockpit interior: panel, screens, sticks and seats, seen in first person and through the glazing
  b.box(6.30,1.88,0,.28,.62,1.72,.03,DARK);b.box(6.24,2.22,0,.42,.06,1.80,.015,DARK);
  for(const z of[-.58,-.20,.20,.58])b.box(6.13,2.00,z,.03,.30,.32,.006,OPT);
  for(const z of[-.39,.39])b.box(6.13,1.68,z,.03,.20,.30,.006,GLASS);
  b.box(6.13,1.88,0,.03,.14,.14,.006,STEEL);
  for(const s of[-1,1]){
    b.box(5.30,1.55,s*.45,.55,.95,.52,.05,OLV);b.box(5.52,1.12,s*.45,.62,.16,.54,.04,OLV);
    b.bar([5.78,1.05,s*.45],[5.88,1.55,s*.45],.025,DARK);b.box(5.90,1.58,s*.45,.16,.07,.09,.015,DARK);
    b.bar([5.55,1.10,s*.82],[5.35,1.42,s*.82],.022,DARK);
    for(const y of[1.25,1.55,1.85])b.box(5.05,y,s*.45,.06,.16,.44,.01,STRAP)}
  b.box(5.85,1.25,0,.85,.42,.34,.03,DARK);
  // gearbox fairing, doghouse grilles and the tail drive shaft cover along the boom
  b.box(2.25,3.24,0,1.15,.34,.95,.06,TAN);
  for(let i=0;i<9;i++)b.box(3.55,3.24,-.40+i*.10,.85,.025,.045,.004,DARK);
  for(let i=0;i<7;i++)b.box(.65,3.16,-.30+i*.10,.70,.025,.045,.004,DARK);
  b.tube([[.4,2.86,0],[-1.6,2.72,0],[-3.6,2.74,0],[-5.6,2.92,0],[-6.9,3.18,0]],.075,TAN2,8,40);
  // rescue hoist arm over the right cabin door, door rails both sides
  b.bar([2.85,2.62,1.05],[2.85,2.72,1.52],.04,TAN2);b.box(2.85,2.58,1.50,.20,.22,.16,.02,DARK);
  b.bar([2.85,2.47,1.50],[2.85,2.05,1.50],.012,STEEL);
  for(const s of[-1,1]){b.bar([2.95,2.42,s*1.20],[-1.15,2.42,s*1.20],.018,STEEL);
    b.bar([2.95,.84,s*1.20],[-1.15,.84,s*1.20],.018,STEEL)}
  // tail position light and boom handles
  b.box(-7.60,2.78,0,.05,.10,.10,.01,RED);
  for(const s of[-1,1])b.tube([[-6.55,2.95,s*.20],[-6.55,2.95,s*.32],[-6.95,2.95,s*.32],[-6.95,2.95,s*.20]],.014,TAN2,6);
  return[b.geometry(),gl.geometry()]}

// sliding cabin door, built slid aft (open); geometry in ground coordinates,
// the group origin is the slide axis so the door can travel along x
function doorGeo(){
  const b=new Builder();
  b.box(-.18,1.62,0,1.72,1.44,.055,.02,TAN);
  b.box(-.18,2.02,.035,1.05,.52,.03,.01,GLASS);
  b.box(-.18,2.30,.04,1.14,.06,.035,.008,TAN2);b.box(-.18,1.74,.04,1.14,.06,.035,.008,TAN2);
  b.box(.38,2.02,.04,.06,.60,.035,.008,TAN2);b.box(-.74,2.02,.04,.06,.60,.035,.008,TAN2);
  b.box(-.18,1.08,.04,1.50,.05,.03,.006,TAN2);b.box(.52,1.62,.045,.05,.30,.03,.006,DARK);
  bolts(b,[[-.95,2.28,.04],[-.95,.96,.04],[.59,2.28,.04],[.59,.96,.04]].map(p=>[p[0],p[1],p[2],Math.PI/2]));
  return b.geometry()}

// one main-rotor blade along +x from the mast; y is height above ground
function mainBladeGeo(){
  const b=new Builder(),st=[[.42,.66,.105,3.66,0],[1.60,.58,.085,3.63,0],[3.60,.54,.072,3.57,0],
    [5.80,.52,.062,3.48,0],[7.45,.49,.052,3.38,.02],[8.02,.42,.044,3.33,.16],[8.18,.30,.038,3.31,.30]];
  for(let i=0;i<st.length-1;i++){
    const sec=([r,ch,th,y,sw])=>[[r,y-th/2,sw-ch/2],[r,y-th/2,sw+ch/2],[r,y+th/2,sw+ch/2],[r,y+th/2,sw-ch/2]];
    b.loft(sec(st[i]),sec(st[i+1]),.012,i>=4?PANEL:DARK)}
  b.box(.52,3.66,0,.55,.16,.34,.03,DARK);            // root cuff and grip
  b.bar([.30,3.52,.16],[.62,3.64,.10],.018,STEEL);   // pitch link
  return b.geometry()}
function mainHubGeo(){
  const b=new Builder();
  b.post(0,3.28,0,.085,.42,STEEL,18);                                   // mast
  b.at(0,3.62,0).lathe([[0,0],[0,.30],[.14,.34],[.30,.30],[.34,.12],[.34,0]],26,DARK).pop(); // hub
  b.post(0,3.78,0,.13,.14,TAN2,20);b.post(0,3.92,0,.07,.08,DARK,16);    // hub cap
  b.at(0,3.40,0).lathe([[0,0],[0,.34],[.07,.36],[.07,0]],30,STEEL).pop(); // swashplate
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.6;
    b.at(Math.cos(a)*.34,3.68,Math.sin(a)*.34,0,-a,0).box(.10,0,0,.42,.13,.20,.025,DARK).pop()}
  return b.geometry()}

// one tail-rotor blade along +y from its hub; y is height above ground
function tailBladeGeo(){
  const b=new Builder(),st=[[.16,.34,.055],[.70,.30,.045],[1.30,.27,.038],[1.675,.20,.030]];
  for(let i=0;i<st.length-1;i++){
    const sec=([r,ch,th])=>[[-ch/2,3.45+r,-th/2],[ch/2,3.45+r,-th/2],[ch/2,3.45+r,th/2],[-ch/2,3.45+r,th/2]];
    b.loft(sec(st[i]),sec(st[i+1]),.008,i>=2?PANEL:DARK)}
  b.box(0,3.58,0,.20,.30,.11,.02,DARK);
  return b.geometry()}
function tailHubGeo(){
  const b=new Builder();
  b.at(0,3.45,0,0,-Math.PI/2,0).lathe([[0,0],[0,.17],[.14,.19],[.22,.12],[.24,0]],22,DARK).pop();
  b.at(0,3.45,.20).geo(new THREE.SphereGeometry(.085,16,12),TAN2).pop();
  return b.geometry()}

export function build(){
  const mat=vehicleMat(meta),root=new THREE.Group();
  const mk=(g,name)=>{const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;if(name)m.name=name;return m};
  const bodyMesh=mk(body(),'fuselage');const[fitGeo,glGeo]=detail();const glazing=mk(glGeo,'glazing');root.add(bodyMesh,mk(fitGeo,'fittings'),glazing);

  // sliding doors, open: pivots on the slide axis at each side
  const dg=doorGeo(),doors=[];
  for(const s of[-1,1]){const g=new THREE.Group();g.name=s>0?'door_right':'door_left';
    g.position.set(0,0,s*1.215);const m=mk(dg);if(s<0)m.scale.z=-1;g.add(m);root.add(g);doors.push(g)}

  // main rotor: pivot on the mast, blades share one shape, parked in an X
  const mainRotor=new THREE.Group();mainRotor.name='main_rotor';mainRotor.position.set(2.25,3.66,0);
  const bg=mainBladeGeo();
  for(let i=0;i<4;i++){const m=mk(bg);m.position.y=-3.66;m.rotation.y=.6+i*Math.PI/2;mainRotor.add(m)}
  const hub=mk(mainHubGeo(),'main_rotor_hub');hub.position.y=-3.66;mainRotor.add(hub);root.add(mainRotor);

  // tail rotor: pivot on its canted shaft on the right of the pylon
  const tailRotor=new THREE.Group();tailRotor.name='tail_rotor';
  tailRotor.position.set(-7.38,3.45,.30);tailRotor.rotation.x=-.35;
  const tg=tailBladeGeo();
  for(let i=0;i<4;i++){const h=new THREE.Group();h.rotation.z=.5+i*Math.PI/2;const m=mk(tg);m.position.y=-3.45;h.add(m);tailRotor.add(h)}
  const th=mk(tailHubGeo(),'tail_rotor_hub');th.position.y=-3.45;tailRotor.add(th);root.add(tailRotor);

  // markings: tail-boom titles and fin number, worn stencil text
  const title=(g,w,h)=>{g.fillStyle='#1c1b18';g.font=`700 ${h*.62}px "Arial Narrow",Arial,sans-serif`;
    g.textAlign='center';g.textBaseline='middle';g.fillText('UNITED STATES ARMY',w/2,h/2)};
  const num=(g,w,h)=>{g.fillStyle='#1c1b18';g.font=`700 ${h*.8}px "Arial Narrow",Arial,sans-serif`;
    g.textAlign='center';g.textBaseline='middle';g.fillText('27021',w/2,h/2)};
  for(const s of[-1,1]){
    const t=decal(title,2.05,.24,1024,3+s);t.position.set(-3.85,2.20,s*.548);if(s<0)t.rotation.y=Math.PI;root.add(t);
    const n=decal(num,.58,.19,256,7+s);n.position.set(-7.22,3.82,s*.112);if(s<0)n.rotation.y=Math.PI;root.add(n)}

  // anchors: pilot's eye in the right seat, muzzle of the right door gun
  const eye=new THREE.Object3D();eye.name='eye';eye.position.set(5.52,2.56,.45);root.add(eye);
  const muzzle=new THREE.Object3D();muzzle.name='muzzle';muzzle.position.set(4.08,1.74,1.80);root.add(muzzle);
  return{root,body:bodyMesh,glazing,doors,rotors:[
    {node:mainRotor,name:'main_rotor',axis:'y',diameter:16.36,speed:27},
    {node:tailRotor,name:'tail_rotor',axis:'z',diameter:3.35,speed:135}],eye,muzzle}}
