// T-90M main battle tank. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,ARMOUR,CANVAS,STEEL as STEEL_SHEET} from '../../../core/surface.js';
import {RunningGear,trackLoop,trackGeometry} from '../../../core/running.js';

export const meta={
  id:'t-90m',name:'T-90M',faction:'russia',kind:'tank',
  twin:'m1a2-abrams',
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres: hull length, width over the side armour, height to turret roof, length with gun forward
  size:{hull:6.86,width:3.78,roof:2.23,overall:9.53},
  contact:[3.1,1.5],            // half length and half width of the shaded ground patch underneath
  shelter:[1.70,1.35],          // running gear inside this half width and below this height is kept dark
  gunLimits:[-6,14],            // depression and elevation, degrees
  sources:['https://www.globalsecurity.org/military/world/russia/t-90-specs.htm','https://www.globalsecurity.org/military/world/russia/t-90m-proryv-3-specs.htm','https://defense-update.com/?p=155195'],
  known:['Wheels and suspension do not rise and fall over bumps yet','The remote machine gun does not turn separately from the turret','Shapes and positions of roof sights, armour blocks and stowage are approximate; only the overall sizes are published','Rear fuel drums are left off']
};
const {dark:GRN2,panel:PANEL}=PAINT.russia,GRN=on(PAINT.russia.main,ARMOUR),TRK=on(MAT.track,STEEL_SHEET),CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),BAG=on(MAT.olive,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const bolts=(b,list,mat=GRN2)=>rawBolts(b,list,mat),mirror=(b,s)=>b.push(new THREE.Matrix4().makeScale(1,1,s));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// Armour blocks laid over a four-cornered face, nu along a-b and nv from a-b to d-c. out points away from the tank
function blocks(b,[a,c,d,e],nu,nv,t,mat,out,{gap=.012,bevel=.010,bolt=true,skip}={}){
  const at=(u,v)=>mix(mix(a,c,u),mix(e,d,u),v),A=new THREE.Vector3(...a),n=new THREE.Vector3(...c).sub(A).cross(new THREE.Vector3(...e).sub(A)).normalize();if(n.dot(new THREE.Vector3(...out))<0)n.negate();
  const N=n.toArray(),L=Math.hypot(...mix(a,c,1).map((v,i)=>v-a[i])),W=Math.hypot(...e.map((v,i)=>v-a[i])),gu=gap/L,gv=gap/W,up=(p,h)=>p.map((v,i)=>v+N[i]*h);
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){if(skip?.(i,j))continue;const u0=i/nu+gu,u1=(i+1)/nu-gu,v0=j/nv+gv,v1=(j+1)/nv-gv,q=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(p=>at(...p));
    b.loft(q.map(p=>up(p,-.01)),q.map(p=>up(p,t)),bevel,mat);
    if(bolt){const m=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),n));
      for(const[s,r]of[[.14,.16],[.86,.84]])b.push(m.clone().setPosition(...up(at(u0+(u1-u0)*s,v0+(v1-v0)*r),t-.002))).post(0,0,0,.015,.012,GRN2,6,.003).pop()}}}

const WX=[2.12,1.27,.42,-.44,-1.30,-2.15],WR=.375,WY=.462,ZC=1.395,IDLER=[2.86,.80,.27],SPROCKET=[-2.90,.78,.30],TEETH=12;

function wheel(b){ // large pressed wheels in pairs, with ribs and a small hub
  const r=WR;b.at(0,WY,ZC,0,-Math.PI/2,0);
  for(const o of[-.225,.045]){
    b.lathe([[o,r*.84],[o,r-.012],[o+.012,r],[o+.163,r],[o+.175,r-.012],[o+.175,r*.84]],40,RUB);
    b.lathe([[o,0],[o,r*.84],[o+.176,r*.84],[o+.180,r*.79],[o+.135,r*.74],[o+.085,r*.44],[o+.11,r*.36],[o+.11,0]],40,GRN2)}
  for(let i=0;i<8;i++){b.at(0,0,0,i/8*6.283,0,0);b.loft([[.115,r*.36,-.020],[.115,r*.36,.020],[.165,r*.75,.013],[.165,r*.75,-.013]],[[.200,r*.36,-.014],[.200,r*.36,.014],[.198,r*.75,.009],[.198,r*.75,-.009]],.004,GRN2);b.pop()}
  b.lathe([[.13,r*.38],[.215,r*.36],[.235,r*.32],[.235,r*.17],[.265,r*.15],[.268,0]],24,GRN2);
  for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;b.at(.233,Math.cos(a)*r*.26,Math.sin(a)*r*.26).cyl(0,.018,.012,STEEL,6,.003).pop()}
  b.pop()}
function idler(b){const r=IDLER[2];b.at(0,IDLER[1],ZC,0,-Math.PI/2,0);
  for(const o of[-.20,.06])b.lathe([[o,0],[o,r-.01],[o+.01,r],[o+.13,r],[o+.14,r-.01],[o+.12,r*.8],[o+.06,r*.72],[o+.06,0]],36,GRN2);
  for(let i=0;i<8;i++)b.at(0,0,0,i/8*6.283,0,0).box(.15,r*.52,0,.07,r*.52,.028,.005,GRN2).pop();b.lathe([[.1,.085],[.20,.08],[.22,.06],[.22,0]],20,GRN2).pop()}
function sprocket(b){const r=SPROCKET[2];b.at(0,SPROCKET[1],ZC,0,-Math.PI/2,0);
  for(const o of[-.245,.195]){b.lathe([[o,0],[o,r*.9],[o+.05,r*.9],[o+.05,0]],36,STEEL);for(let i=0;i<TEETH;i++)b.at(o+.025,0,0,i/TEETH*6.283,0,0).box(0,r*.97,0,.05,.11,.07,.012,STEEL).pop()}
  b.lathe([[-.24,r*.66],[.24,r*.66],[.25,r*.6],[.18,r*.5],[.18,r*.34],[.27,r*.30],[.28,0]],28,GRN2);for(let i=0;i<10;i++){const a=i/10*6.283;b.at(.185,Math.cos(a)*r*.42,Math.sin(a)*r*.42).cyl(0,.022,.013,STEEL,6,.004).pop()}b.pop()}
export const link=b=>{ // steel double-pin link, ground side down
  for(const o of[-.150,.150]){b.box(0,0,o,.128,.044,.245,.009,TRK);for(const e of[-.036,.036])b.box(e,-.030,o,.022,.032,.235,.006,TRK);b.box(0,-.028,o+Math.sign(o)*.06,.07,.026,.030,.006,TRK)}
  for(const e of[-.066,.066])b.at(e,0,-.285,0,-Math.PI/2,0).cyl(0,.57,.017,STEEL,7,.004).pop();
  b.loft([[-.050,.02,-.030],[.050,.02,-.030],[.050,.02,.030],[-.050,.02,.030]],[[-.016,.115,-.012],[.016,.115,-.012],[.016,.115,.012],[-.016,.115,.012]],.006,TRK);
  for(const s of[-1,1])b.box(.082,0,s*.280,.118,.050,.030,.008,TRK)};

function hull(){
  const b=new Builder();
  b.prism([[2.42,.47],[3.18,.88],[3.21,.95],[2.14,1.385],[-3.16,1.385],[-3.24,1.31],[-3.18,.66],[-2.98,.47]],-1.04,1.04,.02,GRN);
  b.at(.2,1.375,0,0,0,Math.PI/2).cyl(0,.11,1.16,DARK,48).pop();
  // reactive armour on the glacis, two rows, with a gap for the driver's view
  blocks(b,[[3.17,.975,-1.0],[3.17,.975,1.0],[2.24,1.352,1.0],[2.24,1.352,-1.0]],6,2,.105,GRN,[.4,1,0],{skip:(i,j)=>j===1&&(i===2||i===3)});
  b.loft([[2.70,1.165,-.31],[2.70,1.165,.31],[2.20,1.37,.31],[2.20,1.37,-.31]],[[2.67,1.215,-.29],[2.67,1.215,.29],[2.22,1.40,.29],[2.22,1.40,-.29]],.012,GRN2);
  // digging blade folded against the lower nose, tow hooks
  b.loft([[2.50,.49,-.98],[2.50,.49,.98],[3.17,.855,.98],[3.17,.855,-.98]],[[2.53,.44,-.96],[2.53,.44,.96],[3.20,.805,.96],[3.20,.805,-.96]],.012,GRN2);
  for(const z of[-.66,-.22,.22,.66])b.at(2.86,.635,z,0,0,.50).box(0,-.012,0,.62,.035,.05,.008,GRN).pop();
  // driver's hatch, periscope
  b.post(1.70,1.38,0,.33,.045,GRN,36,.012);b.post(1.70,1.42,0,.20,.025,GRN2,28,.01);b.box(1.50,1.455,0,.12,.03,.09,.008,GRN2);
  b.at(2.13,1.42,0).box(0,0,0,.13,.10,.30,.012,GRN2).box(.062,.012,0,.02,.055,.235,.004,GLASS).pop();for(const s of[-1,1])b.at(1.98,1.41,s*.36,0,-s*.5,0).box(0,0,0,.10,.07,.16,.01,GRN2).box(.048,.006,0,.012,.038,.12,.003,GLASS).pop();
  for(const s of[-1,1]){mirror(b,s);
    // fender, front mudguard and rubber flap
    b.box(-.12,1.165,1.37,6.10,.028,.70,.006,GRN2);
    b.prism([[2.84,1.18],[3.24,1.13],[3.415,.92],[3.425,.80],[3.40,.80],[3.385,.91],[3.22,1.10],[2.84,1.15]],1.05,1.74,.006,GRN);b.prism([[3.41,.82],[3.42,.58],[3.40,.58],[3.39,.82]],1.08,1.71,.004,RUB);
    for(const z of[1.16,1.40,1.63])b.at(3.315,1.032,z,0,0,-.88).box(0,0,0,.25,.018,.022,.005,GRN2).pop();
    b.prism([[-2.95,1.18],[-3.20,1.15],[-3.33,.98],[-3.30,.97],[-3.18,1.12],[-2.95,1.15]],1.05,1.74,.006,GRN);b.prism([[-3.30,.98],[-3.32,.66],[-3.30,.66],[-3.28,.98]],1.08,1.71,.004,RUB);
    // stowage bins and fuel tanks along the fender
    const B=[[2.40,1.72],[1.68,.96],[.92,.10],[.06,-.80],[-.84,-1.62]];if(s>0)B.push([-1.66,-2.42],[-2.46,-3.0]);else B.push([-2.62,-3.0]);
    for(const[x1,x0]of B){const f=x1===2.40;b.prism(f?[[x0,1.17],[x1,1.17],[x1-.02,1.26],[x1-.24,1.385],[x0,1.385]]:[[x0,1.17],[x1,1.17],[x1,1.385],[x0,1.385]],1.055,1.665,.016,GRN);
      for(const u of[.22,.78]){const x=x0+(x1-x0)*u-(f&&u>.5?.10:0);b.box(x,1.392,1.36,.035,.012,.60,.003,GRN2);b.box(x,1.285,1.671,.035,.20,.012,.003,GRN2);b.box(x,1.335,1.682,.05,.055,.018,.005,STEEL)}
      b.box((x0+x1)/2-(f?.08:0),1.394,1.36,.10,.014,.12,.004,GRN2)}
    // rubber skirt with reactive armour hung over the crew and carousel, slat armour beside the engine
    b.box(-.15,.96,1.722,5.7,.46,.014,.004,RUB);
    blocks(b,[[2.62,.62,1.755],[-1.12,.62,1.755],[-1.12,1.345,1.755],[2.62,1.345,1.755]],6,2,.128,GRN,[0,0,1],{gap:.010,bevel:.014});
    for(let i=0;i<7;i++){const x=2.60-i*.62;b.box(x,1.365,1.735,.05,.05,.11,.008,GRN2)}
    for(let i=0;i<8;i++)b.box(-2.12,.66+i*.074,1.845,1.86,.010,.055,.003,GRN2);
    for(const x of[-1.20,-1.66,-2.12,-2.58,-3.04]){b.box(x,.92,1.822,.022,.56,.020,.004,GRN2);b.box(x,1.19,1.765,.022,.022,.13,.004,GRN2)}
    // headlights behind guards
    b.box(2.80,1.235,1.30,.12,.14,.36,.015,GRN2);for(const z of[1.21,1.39])b.at(2.855,1.255,z).lathe([[0,.072],[.05,.072],[.058,.064],[.035,.058]],22,DARK).lathe([[.036,.058],[.046,.03],[.05,0]],22,z<1.3?WHT:GLASS).pop();
    for(const z of[1.10,1.30,1.50])b.tube([[2.70,1.17,z],[2.98,1.18,z],[3.0,1.36,z],[2.72,1.40,z]],.011,GRN2,6);b.bar([2.985,1.355,1.10],[2.985,1.355,1.50],.011,GRN2);
    for(const[x,y]of[[3.17,.83],[-3.22,.80]]){const q=Math.sign(x);b.box(x+q*.03,y,.80,.15,.12,.055,.015,GRN2);b.at(x+q*.10,y-.03,.80,Math.PI/2,0,0).geo(new THREE.TorusGeometry(.055,.017,8,18),STEEL).pop()}
    b.box(-3.27,1.27,.88,.05,.10,.20,.01,GRN2);b.box(-3.30,1.27,.88,.02,.05,.12,.006,RED);
    // suspension arms, return rollers
    for(const x of WX)b.at(x+.17,.60,1.06,0,0,.62).box(0,0,0,.46,.13,.10,.03,GRN2).pop();
    for(const x of[1.7,-.02,-1.72])b.at(x,.96,1.16,0,-Math.PI/2,0).cyl(0,.2,.10,RUB,18).pop();
    // tow cable along the bins
    b.tube([[2.05,1.40,1.18],[1.2,1.41,1.14],[.1,1.405,1.17],[-1.0,1.41,1.14],[-2.1,1.405,1.17],[-2.9,1.41,1.13]],.015,STEEL,8,60);
    b.pop()}
  // exhaust on the left, behind the bins
  b.box(-2.12,1.275,-1.40,.96,.20,.56,.02,GRN2);b.box(-2.12,1.275,-1.685,.80,.13,.02,.002,HOLE);for(let i=0;i<9;i++)b.at(-2.48+i*.09,1.275,-1.695,0,.6,0).box(0,0,0,.06,.13,.008,.002,DARK).pop();
  // engine deck: radiator louvres, access plate, fan grille at the back
  b.box(-1.72,1.395,0,.86,.03,1.98,.012,GRN);bolts(b,[-2.08,-1.72,-1.36].flatMap(x=>[-.9,-.3,.3,.9].map(z=>[x,1.408,z])));b.post(-1.72,1.40,.45,.15,.03,GRN2,28);b.post(-1.72,1.40,-.52,.10,.03,GRN2,24);
  b.box(-2.42,1.388,0,.42,.02,1.94,.002,HOLE);for(let i=0;i<9;i++)b.at(-2.25-i*.043,1.402,0,0,0,.55).box(0,0,0,.042,.008,1.94,.002,GRN2).pop();for(const z of[-.97,-.32,.32,.97])b.box(-2.42,1.40,z,.44,.034,.03,.006,GRN);
  b.box(-2.90,1.388,0,.40,.02,1.90,.002,HOLE);for(let i=0;i<10;i++)b.at(-2.73-i*.038,1.402,0,0,0,-.55).box(0,0,0,.037,.008,1.90,.002,GRN2).pop();for(const z of[-.95,0,.95])b.box(-2.90,1.40,z,.42,.034,.03,.006,GRN);
  // rear plate: ribs, spare links, unditching log on brackets
  for(const z of[-.55,0,.55])b.at(-3.225,1.0,z,0,0,-.09).box(0,0,0,.03,.52,.05,.008,GRN2).pop();
  for(let i=0;i<4;i++){b.push(new THREE.Matrix4().makeTranslation(-3.245,.77,-.42+i*.0));b.pop();b.box(-3.235,.80,-.36+i*.24,.05,.15,.21,.012,TRK);b.box(-3.268,.80,-.36+i*.24,.03,.03,.19,.006,TRK)}
  b.at(-3.325,1.06,-1.28,0,-Math.PI/2,0).lathe([[0,0],[0,.088],[.02,.098],[.5,.101],[.9,.096],[1.4,.102],[2.0,.097],[2.54,.099],[2.56,.088],[2.56,0]],14,CANV).pop();
  for(const z of[-.92,0,.92]){b.at(-3.325,1.06,z-.02,0,-Math.PI/2,0).lathe([[0,.100],[0,.106],[.04,.106],[.04,.100]],16,STRAP).pop();b.box(-3.25,.95,z,.10,.04,.05,.008,GRN2)}
  return b.geometry()}

// turret, measured from its ring. s = right (+) or left (-)
const LEAD=[[1.62,1.80,.40],[.60,1.80,1.50],[-1.02,1.80,1.42]],TOP=[[.98,2.20,.36],[.26,2.22,1.12],[-1.02,2.22,1.08]],LOW=[[1.18,1.50,.40],[.36,1.50,1.24],[-1.02,1.50,1.16]];
function turret(){
  const b=new Builder(),P=[[1.15,-.40],[1.15,.40],[.30,1.14],[-1.04,1.08],[-1.34,.86],[-1.34,-.86],[-1.04,-1.08],[.30,-1.14]];
  b.loft(P.map(([x,z])=>[x,1.48,z*1.03]),P.map(([x,z])=>[x>1?.86:x,2.23,z*.985]),.022,GRN);
  for(const s of[-1,1]){mirror(b,s);
    // angled armour wedge: two solid arms with separate blocks on the upper and lower faces
    b.loft([LEAD[0],TOP[0],LOW[0]],[LEAD[1],TOP[1],LOW[1]],.012,GRN2);b.loft([LEAD[1],TOP[1],LOW[1]],[LEAD[2],TOP[2],LOW[2]],.012,GRN2);
    blocks(b,[LEAD[0],LEAD[1],TOP[1],TOP[0]],4,2,.045,GRN,[1,1,1]);blocks(b,[LOW[0],LOW[1],LEAD[1],LEAD[0]],4,1,.035,GRN,[1,-1,1]);
    blocks(b,[LEAD[1],LEAD[2],TOP[2],TOP[1]],4,1,.045,GRN,[0,1,1]);blocks(b,[LOW[1],LOW[2],LEAD[2],LEAD[1]],4,1,.035,GRN,[0,-1,1]);
    // net of weighted chains under the wedge
    const net=(p,q,n)=>{for(let i=0;i<n;i++){const[x,,z]=mix(p,q,(i+.5)/n);b.bar([x,1.69,z],[x,1.455,z],.0035,STEEL,3);for(const y of[1.61,1.53,1.455])b.geo(new THREE.OctahedronGeometry(.014).translate(x,y,z),STEEL)}for(const y of[1.61,1.53])b.bar([p[0],y,p[2]],[q[0],y,q[2]],.003,STEEL,3)};
    net([1.50,0,.42],[.54,0,1.44],24);net([.54,0,1.44],[-1.02,0,1.37],26);
    // smoke launchers behind the side armour
    b.at(-1.20,1.94,1.20,0,-.55,0);b.box(-.04,0,0,.10,.30,.40,.015,GRN2);for(let r=0;r<2;r++)for(let i=0;i<3;i++)b.at(.0,.075-.15*r,-.125+i*.125,0,-.10*(i-1),.38).lathe([[0,0],[0,.045],[.20,.045],[.205,.038],[.205,.034],[.05,.034],[.05,0]],16,GRN2,[GRN2,GRN2,GRN2,GRN2,HOLE,HOLE]).pop();b.pop();
    // bustle sides: armour blocks and a rail
    blocks(b,[[-1.44,1.66,1.075],[-2.34,1.66,1.045],[-2.34,2.10,1.045],[-1.44,2.10,1.075]],3,1,.06,GRN,[0,0,1]);
    b.tube([[-1.46,2.14,1.00],[-1.46,2.20,1.00],[-2.32,2.20,.97],[-2.32,2.14,.97]],.011,GRN2,6);
    for(const[x,z]of[[.80,.62],[-1.12,.94]])b.at(x,2.235,z,0,.6,0).geo(new THREE.TorusGeometry(.05,.015,7,16),GRN2).pop();
    b.pop()}
  // removable bustle with lids, slats and a snorkel tube across the back
  b.loft([[-1.32,1.63,-1.06],[-1.32,1.63,1.06],[-2.40,1.66,1.03],[-2.40,1.66,-1.03]],[[-1.32,2.14,-1.05],[-1.32,2.14,1.05],[-2.40,2.12,1.02],[-2.40,2.12,-1.02]],.018,GRN);
  for(const z of[-.68,0,.68]){b.box(-1.88,2.145,z,.86,.028,.62,.012,GRN);bolts(b,[-2.24,-1.52].flatMap(x=>[-.24,.24].map(q=>[x,2.156,z+q])));b.box(-2.28,2.15,z,.06,.04,.12,.008,GRN2)}
  for(let i=0;i<7;i++)b.box(-2.49,1.68+i*.070,0,.045,.010,2.06,.003,GRN2);for(const z of[-1.02,-.51,0,.51,1.02]){b.box(-2.465,1.89,z,.02,.46,.022,.004,GRN2);b.box(-2.43,1.89,z,.09,.02,.022,.004,GRN2)}
  b.at(-2.18,2.29,-.98,0,-Math.PI/2,0).lathe([[0,0],[0,.105],[.02,.112],[1.92,.112],[1.94,.105],[1.94,0]],24,GRN2).pop();for(const z of[-.72,-.02,.70])b.at(-2.18,2.29,z,0,-Math.PI/2,0).lathe([[0,.111],[0,.119],[.045,.119],[.045,.111]],24,DARK).pop();
  b.bag(-1.66,2.27,-.62,.46,.22,.66,BAG,2);b.bag(-1.62,2.25,.16,.42,.19,.56,CAN2,5);b.box(-1.64,2.25,.78,.40,.19,.34,.02,OLV);b.box(-1.64,2.35,.78,.42,.025,.36,.008,OLV);
  for(const z of[-.78,-.46,.02,.30])b.tube([[-1.90,2.16,z],[-1.87,2.33,z],[-1.66,2.385-(z>0?.035:0),z],[-1.45,2.33,z],[-1.42,2.16,z]],.009,STRAP,5,14);
  // gunner's sight on the left with its armoured doors
  b.loft([[.86,2.18,-.86],[.86,2.18,-.40],[.24,2.22,-.40],[.24,2.22,-.86]],[[.78,2.53,-.83],[.78,2.53,-.43],[.28,2.53,-.43],[.28,2.53,-.83]],.016,GRN);b.at(.825,2.375,-.63,0,0,.22).box(0,0,0,.02,.24,.34,.008,DARK).box(.010,.01,.075,.02,.17,.14,.004,OPT).box(.010,.01,-.085,.02,.13,.11,.004,GLASS).pop();b.box(.60,2.545,-.63,.52,.016,.46,.005,GRN2);
  b.box(.245,2.36,-.63,.02,.20,.28,.008,GRN2);bolts(b,[-.11,.11].flatMap(z=>[-.075,.075].map(y=>[.232,2.36+y,-.63+z,0,Math.PI/2])));bolts(b,[.40,.72].flatMap(x=>[-.79,-.47].map(z=>[x,2.552,z])));b.tube([[.24,2.29,-.52],[.17,2.28,-.50],[.10,2.245,-.46],[-.02,2.24,-.40]],.013,DARK,6,12);
  for(const z of[-.865,-.395])b.at(.90,2.37,z,0,z<-.6?.35:-.35,0).box(0,0,0,.18,.26,.016,.005,GRN).pop();
  // gunner's hatch
  b.post(-.36,2.23,-.52,.36,.045,GRN,36,.012);b.post(-.36,2.27,-.52,.27,.035,GRN2,32,.014);b.box(-.36,2.318,-.52,.17,.03,.045,.008,GRN2);b.at(-.02,2.29,-.52).box(0,0,0,.09,.09,.20,.012,GRN2).box(.043,.008,0,.012,.048,.15,.003,GLASS).pop();
  // commander's panoramic sight
  b.at(.20,0,-.26);b.post(0,2.22,.06,.17,.09,GRN2,28);b.post(0,2.31,.06,.125,.32,GRN,28,.02);b.post(0,2.40,.06,.130,.012,GRN2,28,.003);b.post(0,2.555,.06,.130,.012,GRN2,28,.003);
  b.box(-.125,2.485,.06,.02,.12,.12,.006,GRN2);bolts(b,[-.045,.045].flatMap(z=>[2.44,2.53].map(y=>[-.134,y,.06+z,0,Math.PI/2])));bolts(b,[0,1,2,3,4,5].map(i=>[.085*Math.cos(i*1.047),2.628,.06+.085*Math.sin(i*1.047)]));b.tube([[-.12,2.45,.02],[-.17,2.40,-.01],[-.20,2.27,-.03],[-.30,2.235,-.05]],.012,DARK,6,12);b.at(0,2.49,.06,0,.12,0).box(.11,0,0,.10,.20,.20,.02,GRN2).box(.162,.03,0,.012,.09,.14,.004,OPT).box(.162,-.055,0,.012,.05,.12,.004,GLASS).pop();b.pop();
  // commander's cupola with vision blocks, right
  b.post(-.16,2.23,.58,.40,.06,GRN,40,.014);b.post(-.16,2.285,.58,.27,.05,GRN,36,.02);b.box(-.16,2.345,.58,.18,.03,.05,.008,GRN2);
  for(let i=0;i<8;i++){const a=i/8*6.283;b.at(-.16+Math.cos(a)*.34,2.315,.58-Math.sin(a)*.34,0,a,0).box(0,0,0,.075,.08,.17,.011,GRN2).box(.037,.006,0,.012,.045,.13,.003,GLASS).pop()}
  // remote 12.7 mm machine gun behind the cupola
  b.post(-.78,2.22,.52,.21,.07,GRN2,32,.012);b.post(-.78,2.29,.52,.13,.10,GRN,24,.012);b.box(-.78,2.41,.52,.40,.06,.34,.014,GRN);
  for(const s of[-1,1])b.prism([[-.96,2.43],[-.60,2.43],[-.66,2.66],[-.90,2.66]],.52+s*.115-.012,.52+s*.115+.012,.006,GRN);
  b.box(-.80,2.60,.52,.66,.12,.095,.012,GUNM);b.box(-.74,2.67,.52,.44,.028,.08,.008,GUNM);b.box(-1.16,2.60,.52,.08,.09,.08,.012,GUNM);
  b.at(-.47,2.61,.52).lathe([[0,0],[0,.034],[.10,.034],[.11,.022],[.92,.018],[.925,.030],[1.06,.030],[1.065,.024],[1.065,.012],[1.0,.012],[1.0,0]],16,GUNM,[,,,,,,,,HOLE,HOLE]).pop();b.at(-.40,2.645,.52).cyl(0,.42,.013,GUNM,10,.003).pop();
  for(const x of[.485,.525,.565])for(const s of[-1,1])b.box(x,2.61,.52+s*.030,.018,.022,.006,.001,HOLE);
  b.box(-.80,2.53,.77,.42,.27,.17,.014,GRN);b.box(-.80,2.675,.77,.44,.022,.19,.006,GRN2);b.tube([[-.74,2.62,.70],[-.72,2.66,.64],[-.72,2.62,.565]],.035,DARK,6,10);
  b.box(-.66,2.57,.31,.26,.17,.15,.014,GRN2);b.box(-.525,2.585,.31,.012,.10,.10,.004,OPT);
  // wind sensor, aerials, roof seams
  b.post(-1.24,2.22,-.02,.022,.42,GRN2,10);b.post(-1.24,2.63,-.02,.042,.09,DARK,14);
  for(const z of[-.90,.90]){b.post(-1.16,2.22,z,.045,.09,DARK,16);b.post(-1.16,2.31,z,.026,.14,RUB,12);b.tube([[-1.16,2.44,z],[-1.20,3.2,z*1.01],[-1.31,4.1,z*1.03],[-1.44,4.6,z*1.05]],.007,DARK,5,18)}
  b.box(-.92,2.232,-.4,.02,.012,1.0,.003,GRN2);b.box(.24,2.232,-.02,.02,.012,.50,.003,GRN2);bolts(b,[-.7,-.42,-.12].map(z=>[-1.06,2.23,z]));
  return b.geometry()}

const PIVOT=[.92,1.86];
function gun(){ // pivot at the trunnion; barrel along x. The muzzle is 4.95 m ahead of it
  const b=new Builder();
  b.loft([[-.08,-.26,-.36],[-.08,-.26,.36],[-.08,.27,.36],[-.08,.27,-.36]],[[.50,-.17,-.27],[.50,-.17,.27],[.50,.19,.27],[.50,.19,-.27]],.025,GRN);
  blocks(b,[[.02,.262,-.33],[.02,.262,.33],[.48,.197,.26],[.48,.197,-.26]],3,1,.035,GRN,[0,1,0],{bolt:false});
  b.at(.49,0,0).lathe([[0,.175],[.05,.172],[.09,.150],[.30,.132],[.31,.12]],32,CAN2).pop();for(const x of[.55,.72])b.at(x,0,0).lathe([[0,.13],[0,.166-(x-.55)*.15],[.022,.166-(x-.55)*.15],[.022,.13]],28,STRAP).pop();
  b.at(.49,.02,.215).lathe([[0,.034],[.12,.034],[.12,.024],[.02,.024],[.02,0]],14,DARK,[,,HOLE,HOLE]).pop();
  b.at(.78,0,0).lathe([[0,.112],[.62,.109],[.63,.118],[.67,.118],[.68,.108],[1.36,.105],[1.37,.114],[1.41,.114],[1.42,.104],[1.86,.102],
    [1.90,.128],[1.95,.136],[2.55,.133],[2.61,.124],[2.65,.100],[2.66,.107],[2.70,.107],[2.71,.099],[3.30,.095],[3.31,.103],[3.35,.103],[3.36,.093],[3.88,.089],[3.89,.080],[3.98,.080],[3.99,.092],[4.13,.092],[4.17,.086],[4.17,.0625]],40,GRN2)
    .lathe([[4.17,.0625],[3.5,.0615],[3.5,0]],32,HOLE).pop();
  b.box(4.72,.108,0,.10,.05,.07,.012,DARK);
  for(const x of[1.12,1.86,2.46,3.78,4.36])for(const a of[.5,-.5])b.at(x,0,0,a,0,0).box(0,.113-(x-1)*.0055,0,.05,.018,.03,.004,STEEL).pop();
  return b.geometry()}

export function build(){
  const mat=coatMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  const T=new THREE.Group(),G=new THREE.Group(),gg=gun();T.name='turret';G.name='gun';T.position.set(.2,0,0);T.add(mk(turret(),'turret_mesh'));
  G.position.set(...PIVOT,0);gg.translate(0,PIVOT[1],0);const gm=mk(gg,'gun_mesh');gm.position.y=-PIVOT[1];G.add(gm);T.add(G);root.add(mk(hull(),'hull'),T);
  const running=new RunningGear(root,mat,ZC),shape=f=>{const b=new Builder();f(b);return b.geometry()},road=shape(wheel);
  const loop=trackLoop([[IDLER[0],IDLER[1],IDLER[2]],SPROCKET,...WX.map(x=>[x,WY,WR])],{gap:.045,pitch:.164,sag:.03,sagAbove:.98,sagWithin:2.7});
  WX.forEach((x,i)=>running.wheel(road,'road_wheel_'+(i+1),x,WY,WR));running.wheel(shape(idler),'idler',IDLER[0],IDLER[1],IDLER[2]);
  running.wheel(shape(sprocket),'sprocket',SPROCKET[0],SPROCKET[1],TEETH*loop.pitch/(2*Math.PI));running.track(trackGeometry(new Builder(),loop,ZC,link),loop.pitch);
  // white tactical number on the bustle sides and rear bin
  const num=(g,w,h)=>{g.fillStyle='#c4c1ae';g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('217',w/2,h/2)};
  for(const s of[-1,1]){const n=decal(num,.52,.27,256,2+s);n.position.set(-1.89,1.88,s*1.1235);n.rotation.set(0,s>0?-.0333:Math.PI+.0333,0);T.add(n)}
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.position.set(-1.30,2.98,.12);T.add(eye);muzzle.position.set(4.97,0,0);G.add(muzzle);
  return{root,sheets:surfacesReady(),turret:T,gun:G,eye,muzzle,running}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
