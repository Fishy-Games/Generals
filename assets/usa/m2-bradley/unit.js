// M2A3-class infantry fighting vehicle that carries a squad. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,ARMOUR,CANVAS,STEEL as STEEL_SHEET} from '../../../core/surface.js';
import {RunningGear,trackLoop,trackGeometry} from '../../../core/running.js';

export const meta={
  id:'m2-bradley',name:'M2A3 Bradley',faction:'usa',kind:'vehicle',carries:6,
  what:'Troop carrier, takes 6',place:20,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres, without the add-on armour tiles. The gun doesn't reach past the nose, so overall equals the hull
  size:{hull:6.55,width:3.28,overall:6.55},
  contact:[2.9,1.35],           // half length and half width of the shaded ground patch underneath
  shelter:[1.62,1.22],          // running gear inside this half width and below this height is kept dark
  gunLimits:[-9,57],            // depression and elevation, degrees
  sources:['https://afvdatabase.com/usa/m2bradley.html','https://inetres.com/gp/military/cv/inf/M2.html','https://en.wikipedia.org/wiki/Bradley_Fighting_Vehicle','https://www.globalsecurity.org/military/systems/ground/m2a3.htm'],
  known:[
    'The real turret sits a little right of centre. Here it is on the centre line',
    'No source gives the height of the turret roof. It is 2.55 m here, worked out from the published 2.97 m over the commander\'s hatch and 3.30 m over the commander\'s viewer',
    'Built 3.28 m wide, the bare A3. With armour tiles fitted, sources give 3.6 m',
    'The small door in the ramp and the roof hatches are modelled shut and do not open by themselves',
    'The M2A3 has seven seats. This one has six, the number the owner chose',
    'Nothing stops the gun dipping into the back of the hull roof when it points backwards. RULES.md gives the limit the game needs',
    'The crew and the inside of the turret are not modelled',
    'The missile launcher does not tip up and down with the target yet',
    'Wheels and suspension do not rise and fall over bumps yet']
};
const {dark:TAN2,panel:PANEL}=PAINT.usa,TAN=on(PAINT.usa.main,ARMOUR),TRK=on(MAT.track,STEEL_SHEET),CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),BAG=on(MAT.olive,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const shade=(m,k,p=m.p)=>({...m,c:m.c.map(v=>v*k),p});
// inside the troop compartment: the same colours, darker because little light gets in
const IN=shade(CAN2,.50,.2),IN2=shade(CAN2,.34,.2),FLOOR={...shade(MAT.canvasDark,.60),r:.8},PAD=shade(OLV,.62),BELT=shade(STRAP,1.1),LAMP=shade(WHT,.8);
const {PI}=Math,bolts=(b,list,mat=TAN2,r=.016,h=.012)=>rawBolts(b,list,mat,r,h);
const mirror=(b,f)=>{for(const s of[-1,1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};
const torus=(b,x,y,z,r,t,mat,rx=0,ry=0,rz=0)=>b.at(x,y,z,rx,ry,rz).geo(new THREE.TorusGeometry(r,t,7,16),mat).pop();
const strap=(b,x,y,z,sx,sy,sz)=>b.box(x,y,z,sx,sy,sz,.004,STRAP);

// ---------- running gear
const WX=[1.98,1.20,.42,-.36,-1.14,-1.92],WR=.305,WY=.385,ZC=1.215,PITCH=.1524;
const SPROCKET=[2.60,.735,.267],IDLER=[-2.60,.655,.235],ROLLERS=[1.55,0,-1.55];
function wheel(b,y,r,holes){ // a pair of rubber-tyred discs with a gap for the guide horns
  b.at(0,y,ZC,0,-PI/2,0); // +x now points outward
  for(const[o,e]of[[-.215,-1],[.055,1]]){
    b.lathe([[o,r*.82],[o,r-.01],[o+.01,r],[o+.15,r],[o+.16,r-.01],[o+.16,r*.82]],36,RUB);
    b.lathe(e>0?[[o,0],[o,r*.82],[o+.162,r*.82],[o+.166,r*.76],[o+.10,r*.68],[o+.075,r*.45],[o+.095,r*.38],[o+.095,0]]:[[o,0],[o,r*.82],[o+.16,r*.82],[o+.16,0]],36,TAN2)}
  b.lathe([[.13,r*.36],[.205,r*.33],[.222,r*.29],[.222,r*.12],[.232,r*.10],[.232,0]],22,TAN2);
  for(let i=0;i<holes;i++){const a=i/holes*2*PI;b.at(.125,Math.cos(a)*r*.56,Math.sin(a)*r*.56).cyl(0,.03,.015,STEEL,6,.004).pop()}
  for(let i=0;i<6;i++){const a=i/6*2*PI;b.at(.222,Math.cos(a)*r*.21,Math.sin(a)*r*.21).cyl(0,.012,.010,STEEL,6,.003).pop()}
  b.pop()}
function sprocket(b,y,r){
  b.at(0,y,ZC,0,-PI/2,0);
  for(const o of[-.225,.18]){b.lathe([[o,0],[o,r*.86],[o+.045,r*.86],[o+.045,0]],33,STEEL);
    for(let i=0;i<11;i++)b.at(o+.0225,0,0,(i+.5)/11*2*PI,0,0).box(0,r*.95,0,.045,.10,.07,.012,STEEL).pop()}
  b.lathe([[-.22,r*.66],[.215,r*.66],[.225,r*.6],[.18,r*.5],[.18,r*.32],[.25,r*.28],[.25,0]],26,TAN2);
  for(let i=0;i<8;i++){const a=i/8*2*PI;b.at(.18,Math.cos(a)*r*.42,Math.sin(a)*r*.42).cyl(0,.022,.013,STEEL,6,.004).pop()}
  b.pop()}
const roller=(b,y)=>{b.at(0,y,ZC,0,-PI/2,0);for(const o of[-.20,.06])b.lathe([[o,0],[o,.062],[o+.008,.07],[o+.13,.07],[o+.138,.062],[o+.138,0]],20,RUB);b.cyl(-.24,.215,.032,TAN2,14);b.pop()};
export const link=b=>{ // one double-pin shoe, ground side down
  b.box(0,.002,0,.130,.046,.525,.010,TRK);
  for(const s of[-1,1])b.box(0,-.036,s*.128,.112,.038,.225,.012,RUB),b.box(.076,.002,s*.225,.034,.036,.05,.006,STEEL);
  b.loft([[-.040,.02,-.020],[.040,.02,-.020],[.040,.02,.020],[-.040,.02,.020]],[[-.016,.105,-.009],[.016,.105,-.009],[.016,.105,.009],[-.016,.105,.009]],.005,TRK)};

// ---------- hull
const BREAK=1.62,ROOF=1.90,NOSE=3.215,SL=(ROOF-1.08)/(NOSE-BREAK),GA=Math.atan(SL),G=x=>ROOF-(x-BREAK)*SL; // the sloped nose plate
const REAR=-2.93,FRONT=-.86;                                     // back plate and front wall of the troop compartment
const RAMP_OPEN=118.5;                                             // degrees, so its end rests on the ground
const HINGE=[-2.965,.605],RAMP_TOP=1.775,RAMP_W=.86;             // the ramp turns on its bottom edge
const onNose=(b,x,z,f,h=0)=>{b.at(x,G(x)+h,z,0,0,-GA);f(b);b.pop()};

function hull(){
  const b=new Builder();
  // lower body between the tracks, with the pointed bow
  b.prism([[2.42,.42],[3.12,.93],[3.16,1.0],[3.0,1.16],[FRONT,1.16],[FRONT,.42]],-.93,.93,.02,TAN2);
  // upper body over the tracks, with the long sloped nose
  b.prism([[NOSE-.03,1.02],[NOSE,1.08],[BREAK,ROOF],[FRONT,ROOF],[FRONT,1.11],[3.08,1.0]],-1.5,1.5,.02,TAN);
  // troop compartment: a real room made of plates
  b.box((REAR+FRONT)/2,.49,0,FRONT-REAR,.14,1.86,.012,TAN2);
  mirror(b,()=>{b.box((REAR+FRONT)/2,.79,.905,FRONT-REAR,.74,.05,.008,TAN2);b.box((REAR+FRONT)/2,1.135,1.19,FRONT-REAR,.05,.62,.008,TAN2);
    b.box((REAR+FRONT)/2,1.505,1.46,FRONT-REAR,.79,.08,.012,TAN)});
  b.box((REAR+FRONT)/2,ROOF-.03,0,FRONT-REAR,.06,3.0,.010,TAN);
  // back plate round the ramp
  mirror(b,()=>{b.box(REAR,1.49,(RAMP_W+1.5)/2,.09,.82,1.5-RAMP_W,.012,TAN);b.box(REAR,.79,(RAMP_W+.93)/2,.09,.74,.93-RAMP_W,.01,TAN)});
  b.box(REAR,1.845,0,.09,.11,RAMP_W*2+.02,.01,TAN);b.box(REAR,.50,0,.09,.16,RAMP_W*2+.02,.01,TAN);
  inside(b);armour(b);nose(b);roof(b);back(b);
  // belly and suspension
  mirror(b,()=>{for(const x of WX)b.at(x+.17,.52,1.0,0,0,.62).box(0,0,0,.44,.12,.09,.03,TAN2).pop();
    for(const x of ROLLERS)b.box(x,.90,.95,.13,.16,.07,.02,TAN2);
    for(const x of[1.98,1.2,-1.92])b.bar([x+.32,.66,.98],[x+.08,1.02,.98],.034,DARK,10);
    b.at(SPROCKET[0],SPROCKET[1],.91,0,-PI/2,0).lathe([[0,.21],[.05,.20],[.07,.15],[.10,.14],[.10,0]],24,TAN2).pop();b.at(IDLER[0],IDLER[1],.91,0,-PI/2,0).cyl(0,.12,.11,TAN2,20).pop()});
  b.box(.9,.415,0,1.6,.02,.9,.006,TAN2);bolts(b,[.2,.9,1.6].flatMap(x=>[-.4,.4].map(z=>[x,.402,z,PI])));
  return b.geometry()}

// spaced plates bolted to the hull sides, then hinged skirts that cover the top of the track
const PX=[2.52,1.62,.70,-.22,-1.14,-2.04,-2.90];
function armour(b){
  mirror(b,s=>{
    const top=x=>x>BREAK-.1?Math.min(1.80,G(x)-.03):1.80;
    for(let i=0;i<6;i++){const x1=PX[i]-.007,x0=PX[i+1]+.007,t=1.578;
      b.prism([[x0,1.135],[x1,1.135],[x1,top(x1)],...(i===0?[[1.76,1.80]]:[]),[x0,1.80]],1.49,t,.012,TAN);
      // sloped cap between plate and roof
      if(i>0)b.loft([[x0,1.795,1.49],[x1,1.795,1.49],[x1,1.795,t-.006],[x0,1.795,t-.006]],[[x0,1.875,1.49],[x1,1.875,1.49],[x1,1.875,1.505],[x0,1.875,1.505]],.004,TAN);
      const row=y=>[.07,.36,.64,.93].map(u=>[x0+(x1-x0)*u,y,t,PI/2]).filter(p=>p[1]<top(p[0])-.03);
      bolts(b,[...row(1.19),...row(1.74),[x0+.063,1.46,t,PI/2],[x1-.063,1.46,t,PI/2]].filter(p=>p[1]<top(p[0])-.03),TAN2,.019,.014)}
    // skirts, the front one cut back so the sprocket throws mud clear
    const SX=[2.95,2.22,1.46,.70,-.06,-.82,-1.58,-2.34,-2.92];
    for(let i=0;i<8;i++){const x1=SX[i]-.006,x0=SX[i+1]+.006,lo=i===7?.80:.70,z0=1.545,z1=1.585;
      b.prism(i===0?[[x0,lo],[x0+.24,lo],[x1,.93],[x1,1.12],[x0,1.12]]:i===7?[[x0+.18,lo+.02],[x1,.70],[x1,1.12],[x0,1.12],[x0,.92]]:[[x0,lo],[x1,lo],[x1,1.12],[x0,1.12]],z0,z1,.010,TAN);
      for(const u of[.2,.8]){const x=x0+(x1-x0)*u;b.box(x,1.105,z1+.010,.10,.085,.026,.006,TAN2);b.at(x-.045,1.135,z1+.022).cyl(0,.09,.012,STEEL,8,.003).pop();bolts(b,[[x-.028,1.085,z1+.022,PI/2],[x+.028,1.085,z1+.022,PI/2]],STEEL,.009,.008)}
      if(i>0&&i<7){b.box((x0+x1)/2,.735,z1+.004,(x1-x0)*.86,.028,.012,.004,TAN2);b.box((x0+x1)/2,.90,z1+.010,.17,.024,.022,.006,TAN2)}
      b.box(x0+.02,.98,z1+.004,.035,.20,.010,.003,TAN2)}
    // front mudguards and rubber flaps
    b.prism([[2.93,1.10],[3.20,1.06],[3.235,.90],[3.225,.89],[3.18,1.04],[2.93,1.075]],.97,1.56,.004,TAN);b.prism([[3.222,.90],[3.24,.90],[3.25,.62],[3.235,.62]],.99,1.54,.004,RUB);
    // grab handles and steps
    for(const x of[1.05,-.68])b.tube([[x-.11,1.60,1.575],[x-.11,1.60,1.615],[x+.11,1.60,1.615],[x+.11,1.60,1.575]],.010,TAN2,6);
    b.box(-2.55,1.60,1.59,.10,.10,.02,.005,TAN2)});
  // tools strapped to the left side, tow cable to the right
  b.at(0,0,-1.60);
  b.bar([1.02,1.43,0],[-.28,1.43,0],.017,CANV,8);b.loft([[-.28,1.35,-.012],[-.28,1.51,-.012],[-.28,1.51,.012],[-.28,1.35,.012]],[[-.55,1.37,-.006],[-.55,1.49,-.006],[-.55,1.49,.006],[-.55,1.37,.006]],.004,DARK);
  b.bar([.95,1.30,0],[.02,1.30,0],.016,CANV,8);b.box(-.02,1.30,0,.07,.16,.045,.01,DARK);
  for(const x of[.80,.22])for(const y of[1.43,1.30])b.box(x,y,.004,.035,.055,.05,.006,TAN2);b.pop();
  const cable=[[1.15,1.36],[.6,1.335],[0,1.345],[-.55,1.335],[-.95,1.36],[-1.07,1.42],[-.95,1.485],[-.55,1.462],[0,1.475],[.6,1.46],[1.15,1.48]].map(([x,y])=>[x,y,1.605]);
  b.tube(cable,.015,DARK,7,64);for(const y of[1.36,1.48]){torus(b,1.23,y,1.605,.042,.014,STEEL);b.at(1.12,y,1.605).cyl(0,.08,.024,STEEL,10,.005).pop()}
  for(const x of[.80,.10,-.62])b.box(x,1.41,1.605,.04,.20,.052,.008,TAN2);
}

function nose(b){
  // bolted armour plate over the bow, a big engine access panel on the right and a calm plate on the left
  onNose(b,2.93,0,b=>{b.box(0,.015,0,.52,.035,2.86,.010,TAN);bolts(b,[-1.33,-.9,-.45,0,.45,.9,1.33].flatMap(z=>[-.21,.21].map(x=>[x,.032,z])))});
  onNose(b,2.14,.70,b=>{b.box(0,.012,0,.92,.030,1.36,.010,TAN);bolts(b,[-.40,0,.40].flatMap(x=>[-.62,.62].map(z=>[x,.027,z])).concat([[-.40,.027,0],[.40,.027,0]]));
    for(const z of[-.32,.32])b.tube([[-.08,.03,z],[-.08,.075,z],[.08,.075,z],[.08,.03,z]],.010,TAN2,6);for(const z of[-.42,.42]){b.box(-.47,.025,z,.09,.035,.16,.008,TAN2);b.at(-.47,.045,z-.08,0,-PI/2,0).cyl(0,.16,.014,STEEL,8,.003).pop()}});
  onNose(b,2.24,-.72,b=>{b.box(0,.008,0,.62,.020,1.18,.008,TAN);bolts(b,[-.26,.26].flatMap(x=>[-.52,0,.52].map(z=>[x,.018,z])))});
  // water strip, weld lines and lifting eyes
  onNose(b,2.60,0,b=>b.box(0,.004,0,.022,.014,2.9,.004,TAN2));b.box(BREAK,ROOF+.001,0,.028,.016,2.96,.005,TAN2);
  mirror(b,s=>{
    onNose(b,2.61,1.30,b=>{b.box(0,.05,0,.09,.09,.045,.014,TAN2);b.geo(new THREE.TorusGeometry(.045,.012,6,14).translate(0,.09,0),STEEL)});
    // headlights in guards
    b.box(2.72,G(2.72)+.09,1.12,.17,.18,.36,.018,TAN2);
    for(const q of[1.03,1.21])b.at(2.80,G(2.72)+.10,q).lathe([[0,.074],[.035,.074],[.042,.066],[.026,.060]],20,DARK).lathe([[.026,.060],[.036,.03],[.040,0]],20,q>1.1?WHT:GLASS).pop();
    for(const z of[.91,1.33])b.tube([[2.55,G(2.55)+.01,z],[2.66,G(2.72)+.235,z],[2.88,G(2.72)+.215,z],[2.97,G(2.97)+.01,z]],.012,TAN2,6);
    for(const u of[.235,.13])b.bar([2.885+(.235-u)*.35,G(2.72)+u-.02,.91],[2.885+(.235-u)*.35,G(2.72)+u-.02,1.33],.010,TAN2);
    // tow eyes and shackles on the bow
    b.box(3.13,.86,.62,.20,.15,.07,.018,TAN2);b.at(3.24,.84,.62,PI/2,0,0).geo(new THREE.TorusGeometry(.058,.017,8,18),STEEL).pop()});
  // spare track shoes across the bow
  for(let i=0;i<4;i++)onNose(b,2.93,-.48+i*.32,b=>{b.box(0,.055,0,.15,.045,.30,.010,TRK);for(const s of[-1,1])b.box(0,.085,s*.07,.115,.03,.12,.010,RUB)});
  onNose(b,2.93,0,b=>{for(const x of[-.085,.085])b.box(x,.052,0,.022,.06,1.36,.006,TAN2);bolts(b,[-.66,.66].flatMap(z=>[-.085,.085].map(x=>[x,.082,z])),STEEL)},0);
}

function roof(b){
  // driver's hatch, front left, with periscopes looking over the nose
  b.loft([[1.60,1.885,-1.17],[1.60,1.885,-.47],[1.00,1.885,-.47],[1.00,1.885,-1.17]],[[1.575,1.925,-1.14],[1.575,1.925,-.50],[1.03,1.925,-.50],[1.03,1.925,-1.14]],.014,TAN);
  b.loft([[1.50,1.92,-1.08],[1.50,1.92,-.56],[1.09,1.92,-.52],[1.09,1.92,-1.12]],[[1.45,1.965,-1.04],[1.45,1.965,-.60],[1.12,1.965,-.57],[1.12,1.965,-1.07]],.014,TAN);
  b.at(1.07,1.945,-1.08,0,-PI/2,0).cyl(0,.5,.020,STEEL,10,.004).pop();b.tube([[1.22,1.96,-.92],[1.22,1.985,-.92],[1.22,1.985,-.74],[1.22,1.96,-.74]],.010,TAN2,6);
  for(const[z,a]of[[-1.03,.5],[-.82,0],[-.61,-.5]])b.at(1.60-Math.abs(z+.82)*.28,1.945,z,0,a,0).box(0,0,0,.10,.085,.17,.010,TAN2).box(.047,.006,0,.012,.05,.13,.003,GLASS).pop();
  // engine air intake grille, front right, and the exhaust louvres outboard of it
  b.box(1.27,1.897,.62,.62,.014,.78,.003,HOLE);for(const x of[.955,1.585])b.box(x,1.905,.62,.035,.045,.84,.008,TAN);for(const z of[.215,.62,1.025])b.box(1.27,1.905,z,.62,.045,.035,.008,TAN);
  for(let i=0;i<13;i++)b.at(1.00+i*.045,1.907,.62,0,0,.65).box(0,0,0,.036,.008,.78,.002,TAN2).pop();
  b.box(1.20,1.91,1.27,.66,.06,.34,.012,TAN);b.box(1.20,1.937,1.27,.56,.012,.25,.002,HOLE);for(let i=0;i<10;i++)b.at(.95+i*.056,1.945,1.27,0,0,-.8).box(0,0,0,.046,.009,.25,.002,DARK).pop();
  bolts(b,[.90,1.50].flatMap(x=>[1.13,1.41].map(z=>[x,1.94,z])));
  // turret ring
  b.at(TX,ROOF-.01,0,0,0,PI/2).cyl(0,.075,.97,DARK,48).pop();
  for(let i=0;i<20;i++){const a=i/20*2*PI;bolts(b,[[TX+Math.cos(a)*1.03,ROOF,Math.sin(a)*1.03]],TAN2,.014,.012)}
  // cargo hatch over the troops, hinged at the front edge
  b.box(-2.20,1.905,0,.98,.035,1.36,.012,TAN2);b.box(-2.20,1.93,0,.90,.035,1.28,.014,TAN);b.box(-2.20,1.948,0,.62,.012,.9,.005,TAN);
  for(const z of[-.42,.42]){b.box(-1.74,1.945,z,.13,.045,.16,.010,TAN2);b.at(-1.70,1.965,z-.1,0,-PI/2,0).cyl(0,.2,.017,STEEL,8,.003).pop()}
  b.tube([[-2.52,1.94,-.16],[-2.52,1.995,-.16],[-2.52,1.995,.16],[-2.52,1.94,.16]],.011,TAN2,6);bolts(b,[-.56,-.28,.28,.56].map(z=>[-2.60,1.945,z]));
  // roof periscopes for the troops, fuel cap, lifting eyes, plate joints
  for(const z of[-1.06,-.86,.86,1.06])b.at(-2.76,1.925,z,0,PI,0).box(0,0,0,.10,.085,.16,.010,TAN2).box(.047,.006,0,.012,.05,.12,.003,GLASS).pop();
  b.post(-1.98,1.895,1.14,.11,.03,TAN2,22);b.box(-1.98,1.93,1.14,.15,.02,.028,.006,TAN2);b.post(-1.98,1.895,-1.14,.085,.045,TAN2,18,.012);
  mirror(b,()=>{for(const x of[-2.72,1.42])b.at(x,1.90,1.44).geo(new THREE.TorusGeometry(.045,.012,6,14),TAN2).pop()});
  b.box(FRONT-.03,ROOF+.001,0,.026,.014,2.94,.004,TAN2);b.box(-2.79,ROOF+.001,0,.02,.012,1.4,.004,TAN2);
}

function back(b){
  mirror(b,s=>{
    // stowage bins either side of the ramp
    b.box(-3.105,1.45,1.265,.33,.62,.60,.022,TAN);b.box(-3.268,1.47,1.265,.02,.50,.50,.008,TAN);
    for(const y of[1.30,1.62])b.box(-3.272,y,1.03,.016,.09,.05,.004,TAN2);b.box(-3.272,1.47,1.47,.018,.10,.045,.005,TAN2);
    b.box(-3.10,1.772,1.265,.32,.022,.59,.007,TAN2);
    // lights with a bar across them
    b.box(-3.245,1.205,1.27,.05,.09,.30,.010,TAN2);for(const z of[1.19,1.33])b.box(-3.271,1.205,z,.010,.052,.09,.003,z<1.25?RED:DARK);
    // mud flap, tow eye, step
    b.box(-3.06,.93,1.225,.018,.42,.54,.004,RUB);b.box(-3.06,1.13,1.225,.03,.04,.56,.006,TAN2);
    b.box(-3.0,.46,.66,.16,.12,.065,.016,TAN2);b.at(-3.085,.45,.66,PI/2,0,0).geo(new THREE.TorusGeometry(.055,.016,8,18),STEEL).pop();
    // ramp hinge blocks
    for(const z of[.30,.74])b.box(-2.965,.565,z,.075,.10,.12,.010,TAN2);
    // ramp catch
    b.box(-2.99,1.70,.905,.06,.12,.055,.010,TAN2)});
  b.at(HINGE[0],HINGE[1],-.84,0,-PI/2,0).cyl(0,1.68,.022,STEEL,12,.004).pop();
  // jerry cans in a rack on the left bin, a bedroll on the right
  for(const y of[1.86,2.02]){b.box(-3.05,y,-1.29,.32,.152,.36,.03,OLV);b.box(-3.215,y,-1.29,.014,.03,.25,.004,OLV);b.box(-3.05,y,-1.095,.13,.03,.035,.01,OLV)}
  for(const y of[1.88,2.06])b.tube([[-2.86,y,-1.07],[-3.235,y,-1.07],[-3.235,y,-1.475],[-2.86,y,-1.475]],.011,TAN2,6);
  for(const[x,z]of[[-2.86,-1.07],[-3.235,-1.07],[-3.235,-1.475],[-2.86,-1.475],[-3.235,-1.27]])b.bar([x,1.775,z],[x,2.06,z],.011,TAN2);
  b.at(-3.07,1.89,.98,0,-PI/2,0).lathe([[0,0],[0,.095],[.02,.11],[.16,.107],[.18,.098],[.20,.109],[.40,.106],[.42,.097],[.44,.108],[.56,.108],[.58,.09],[.58,0]],18,CANV).pop();
  for(const z of[1.14,1.38])b.at(-3.07,1.89,z,0,-PI/2,0).lathe([[0,.106],[0,.114],[.032,.114],[.032,.106]],18,STRAP).pop();
}

// what you see when the ramp is down. Walls face inward; every piece is a closed solid
function inside(b){
  const F=.56,mx=(REAR+.05+FRONT)/2,len=FRONT-REAR-.05,H=1.838;
  // linings: floor, front wall, roof, lower and upper side walls, shelf over each track
  b.box(mx,F+.006,0,len,.016,1.755,.003,FLOOR);b.box(FRONT-.012,1.2,0,.03,1.27,2.83,.006,IN);b.box(mx,H-.008,0,len,.018,2.83,.003,IN2);
  mirror(b,()=>{b.box(mx,.865,.872,len,.60,.014,.003,IN);b.box(mx,1.166,1.145,len,.016,.56,.003,IN);b.box(mx,1.50,1.412,len,.67,.018,.003,IN);b.box(mx,1.166,.868,len,.045,.03,.008,IN2);b.box(REAR+.052,1.50,1.14,.014,.67,.55,.003,IN2)});
  for(let i=0;i<9;i++)for(const z of[-.30,-.10,.10,.30])b.at(FRONT-.18-i*.21,F+.016,z+(i%2)*.05,0,(i%2?1:-1)*.7,0).box(0,0,0,.09,.008,.018,.003,FLOOR).pop();
  // roof ribs and hatch frame
  for(const x of[-1.02,-1.62,-2.74])b.box(x,H-.035,0,.05,.05,2.8,.008,IN);for(const z of[-.66,.66])b.box(-2.18,H-.035,z,1.10,.05,.05,.008,IN);b.box(-2.18,H-.022,0,1.02,.02,1.22,.006,IN);b.box(-2.55,H-.045,0,.03,.03,.36,.008,DARK);
  // six seats: three each side, backs to the wall, with belts and webbing pouches behind
  mirror(b,s=>{for(let i=0;i<3;i++){const x=-1.24-i*.60;
      b.box(x,.93,.655,.50,.07,.40,.026,PAD);b.box(x,.885,.655,.46,.025,.36,.006,DARK);b.box(x,1.20,.845,.48,.46,.06,.026,PAD);b.box(x,1.52,.862,.28,.13,.055,.026,PAD);
      for(const u of[-.19,.19]){b.bar([x+u,.88,.50],[x+u,F+.01,.80],.013,DARK);b.bar([x+u,.88,.50],[x+u,.88,.84],.012,DARK)}
      for(const u of[-.11,.11])b.box(x+u,1.20,.810,.045,.45,.008,.002,BELT);b.box(x+.02,.970,.66,.42,.008,.045,.002,BELT);b.box(x,.978,.66,.075,.014,.06,.005,STEEL)}
    b.bar([-.95,1.62,.885],[-2.80,1.62,.885],.014,DARK);
    // kit on the shelves over the tracks
    b.box(-1.12,1.27,1.16,.30,.19,.16,.012,shade(OLV,.7));b.box(-1.12,1.27,1.33,.30,.19,.14,.012,shade(OLV,.6));b.box(-1.12,1.375,1.24,.31,.02,.33,.006,shade(OLV,.5));
    b.bag(-1.60,1.36,1.17,.42,.36,.36,shade(s>0?BAG:CAN2,.62),3+s,18);b.bag(-2.10,1.33,1.18,.44,.30,.36,shade(s>0?CAN2:CANV,.55),6+s,18)});
  // missile and rocket tubes on the left shelf, water cans and a fire extinguisher on the right
  for(const y of[1.25,1.41])b.at(-2.86,y,-1.10).lathe([[0,0],[0,.072],[.03,.078],[.44,.078],[.47,.072],[.47,0]],18,shade(OLV,.75)).pop();for(const x of[-2.74,-2.50])b.box(x,1.33,-1.02,.03,.33,.015,.004,BELT);
  b.box(-2.62,1.34,1.06,.34,.33,.16,.03,shade(OLV,.7));b.box(-2.62,1.34,1.25,.34,.33,.16,.03,shade(OLV,.6));
  b.post(-2.82,.60,.80,.055,.34,RED,16,.02);b.post(-2.82,.94,.80,.018,.05,DARK,10);
  // front wall: guard round the turret, ammunition boxes, intercom, conduits
  b.at(FRONT-.02,F,0,0,0,PI/2).cyl(0,1.25,.42,IN2,28).pop();for(let i=0;i<6;i++){const a=PI/2+.25+i*(PI-.5)/5;b.bar([FRONT-.02+Math.cos(a)*.43,F+.1,Math.sin(a)*.43],[FRONT-.02+Math.cos(a)*.43,1.78,Math.sin(a)*.43],.010,DARK)}
  for(const y of[.80,1.20,1.60])b.tube(Array.from({length:9},(_,i)=>{const a=PI/2+i*PI/8;return[FRONT-.02+Math.cos(a)*.435,y,Math.sin(a)*.435]}),.012,DARK,6);
  for(const z of[-.64,.64]){for(let i=0;i<3;i++)b.box(FRONT-.12,.67+i*.20,z,.17,.18,.28,.012,shade(OLV,.7-i*.06));b.box(FRONT-.06,1.42,z,.07,.18,.22,.012,DARK);for(let i=0;i<3;i++)b.at(FRONT-.10,1.44,z-.06+i*.06,0,PI,0).cyl(0,.03,.014,i?GUNM:RED,10,.003).pop()}
  mirror(b,()=>{b.tube([[FRONT-.05,1.76,.78],[-1.6,1.775,.78],[-2.78,1.77,.78]],.014,DARK,6,18);
    // dome lights
    for(const x of[-1.32,-2.42]){b.box(x,H-.05,.80,.20,.04,.09,.010,DARK);b.box(x,H-.072,.80,.16,.012,.06,.004,LAMP)}});
  for(const z of[-.36,.36])for(const x of[-1.35,-1.95,-2.5])b.tube([[x-.06,H-.03,z],[x-.05,H-.13,z],[x+.05,H-.13,z],[x+.06,H-.03,z]],.010,BELT,5);
}

// ---------- ramp: drawn shut, hinged along its bottom edge
function ramp(){
  const b=new Builder(),x=HINGE[0],y0=HINGE[1]+.028,yc=(y0+RAMP_TOP)/2,h=RAMP_TOP-y0,W=RAMP_W-.012;
  b.box(x-.012,yc,0,.066,h,W*2,.012,TAN);                         // outer plate
  b.box(x+.026,yc,0,.014,h-.06,W*2-.08,.003,shade(FLOOR,1.3));    // tread the troops walk on
  for(let i=0;i<9;i++)b.box(x+.036,y0+.10+i*.125,0,.012,.022,W*2-.22,.004,FLOOR);
  for(const z of[-W+.035,W-.035])b.box(x+.030,yc,z,.026,h-.05,.045,.006,IN2);
  for(const z of[-.52,0,.52])b.at(x,HINGE[1],z-.09,0,-PI/2,0).cyl(0,.18,.034,TAN2,14,.006).pop();for(const z of[-.52,0,.52])b.box(x-.02,y0+.03,z,.04,.10,.18,.008,TAN2);
  // armour plate on the right half, small door in the left
  const o=x-.045;b.box(o-.012,yc+.01,.42,.030,h-.12,.74,.010,TAN);bolts(b,[.10,.42,.74].flatMap(z=>[y0+.12,yc,RAMP_TOP-.12].map(y=>[o-.026,y,z,0,PI/2])).filter(p=>!(p[2]===.42&&p[1]===yc)));
  b.box(o-.004,yc+.01,-.42,.014,h-.09,.70,.006,DARK);b.box(o-.018,yc+.01,-.42,.034,h-.12,.65,.014,TAN);
  for(const y of[y0+.24,RAMP_TOP-.24]){b.box(o-.030,y,-.735,.045,.12,.09,.010,TAN2);b.post(o-.050,y-.075,-.755,.018,.15,STEEL,10,.004)}
  b.box(o-.040,yc-.02,-.165,.022,.10,.06,.008,TAN2);b.bar([o-.055,yc-.02,-.165],[o-.055,yc-.02,-.34],.012,STEEL,8);
  // plated-over firing ports and vision blocks
  for(const z of[-.42,.42]){b.at(o-.022,yc+.10,z,0,PI,0).lathe([[0,.105],[.018,.10],[.026,.085],[.026,0]],24,TAN2).pop();for(let i=0;i<6;i++){const a=i/6*2*PI;bolts(b,[[o-.040,yc+.10+Math.cos(a)*.085,z+Math.sin(a)*.085,0,PI/2]],STEEL,.009,.012)}
    b.box(o-.034,yc+.34,z,.035,.10,.21,.010,TAN2);b.box(o-.052,yc+.34,z,.008,.055,.155,.003,GLASS)}
  // handles, towing hook plate and a rubber edge
  b.tube([[o-.02,yc-.30,.28],[o-.055,yc-.30,.28],[o-.055,yc-.30,.56],[o-.02,yc-.30,.56]],.010,TAN2,6);b.box(x-.012,RAMP_TOP+.004,0,.05,.016,W*1.9,.004,RUB);
  return b.geometry()}

// ---------- turret, modelled about its own axis
const TX=-.10,TR=2.55,TY=2.235,TG=.82; // turret axis along the hull, roof height, gun height, gun pivot
const HL=[2.475,-1.075];               // launcher hinge: height and side
function turret(){
  const b=new Builder();
  // body, then two cheeks either side of the slot the gun moves in
  b.loft([[.56,1.965,-1.02],[.56,1.965,1.02],[-.80,1.965,1.06],[-1.22,1.985,.72],[-1.22,1.985,-.72],[-.80,1.965,-1.06]],[[.56,TR,-.93],[.56,TR,.93],[-.80,TR,.96],[-1.22,TR,.66],[-1.22,TR,-.66],[-.80,TR,-.96]],.018,TAN);
  mirror(b,s=>{
    b.loft([[.53,1.965,.315],[1.10,1.965,.315],[1.10,1.965,.52],[.53,1.965,1.02]],[[.53,TR,.315],[.98,2.49,.315],[.98,2.49,.50],[.53,TR,.93]],.014,TAN);
    // spaced plates on the cheeks
    b.loft([[1.115,2.02,.34],[1.135,2.02,.35],[1.135,2.02,.53],[1.115,2.02,.53]],[[1.02,2.44,.34],[1.04,2.44,.35],[1.04,2.44,.51],[1.02,2.44,.51]],.006,TAN);
    b.loft([[1.09,2.02,.55],[1.12,2.02,.57],[.60,2.02,1.03],[.57,2.02,1.00]],[[1.0,2.46,.53],[1.03,2.46,.55],[.59,2.50,.955],[.56,2.50,.925]],.008,TAN);
    // side plates
    for(const[a,c]of s>0?[[.50,-.13],[-.16,-.79]]:[[.50,-.13],[-.16,-.79]])b.loft([[a,2.0,1.03],[c,2.0,1.045],[c,2.0,1.085],[a,2.0,1.07]],[[a,2.50,.945],[c,2.50,.965],[c,2.50,1.005],[a,2.50,.985]],.010,TAN);
    bolts(b,[.42,.18,-.05,-.24,-.48,-.71].flatMap(x=>[[x,2.06,1.068,PI/2],[x,2.45,1.002,PI/2]]));
    // smoke launchers: four tubes low on each cheek
    b.at(.97,2.13,.86,0,-.62,0);b.box(-.02,0,0,.07,.22,.27,.012,TAN2);for(let r=0;r<2;r++)for(let i=0;i<2;i++)b.at(.0,.055-.11*r,-.065+i*.13,0,-.10+.1*i,.30).lathe([[0,0],[0,.041],[.19,.041],[.196,.035],[.196,.031],[.05,.031],[.05,0]],14,TAN2,[TAN2,TAN2,TAN2,TAN2,HOLE,HOLE]).pop();b.pop();
    // roof lifting eyes and grab rails
    b.at(.50,TR+.01,.84,0,.5,0).geo(new THREE.TorusGeometry(.048,.013,7,14),TAN2).pop();b.at(-1.08,TR+.01,.66,0,-.5,0).geo(new THREE.TorusGeometry(.048,.013,7,14),TAN2).pop();
    // antennas
    b.post(-1.10,TR-.005,.50,.050,.09,DARK,14);b.post(-1.10,TR+.08,.50,.028,.15,RUB,12);b.tube([[-1.10,TR+.21,.50],[-1.13,3.4,.505],[-1.24,4.35,.515],[-1.38,4.85,.52]],.007,DARK,5,18)});
  // closing plate under the gun slot
  b.box(.82,1.985,0,.56,.04,.66,.008,TAN2);
  roofKit(b);bustle(b);
  // right side: long stowage bin and a machine-gun ammunition can
  b.loft([[-.02,2.06,1.09],[-.78,2.06,1.10],[-.78,2.06,1.34],[-.02,2.06,1.33]],[[-.02,2.44,1.02],[-.78,2.44,1.03],[-.78,2.44,1.31],[-.02,2.44,1.30]],.016,TAN);b.box(-.40,2.452,1.165,.78,.022,.30,.007,TAN2);for(const x of[-.18,-.62])b.box(x,2.37,1.322,.05,.10,.024,.006,TAN2);
  b.tube([[.42,2.40,1.02],[.42,2.42,1.07],[.10,2.42,1.075],[.10,2.40,1.025]],.011,TAN2,6);
  // left side: the launcher's hinge brackets and drive motor
  for(const x of[-.52,.36]){b.box(x,HL[0]-.02,HL[1]+.045,.13,.13,.09,.012,TAN2);b.at(x-.09,HL[0],HL[1]).cyl(0,.18,.026,STEEL,12,.005).pop()}
  b.box(-.08,HL[0]-.02,HL[1]+.05,.34,.12,.08,.014,TAN2);
  return b.geometry()}

function roofKit(b){
  // gunner's sight in its armoured box, doors open
  b.loft([[.50,TR-.02,-.80],[.50,TR-.02,-.18],[-.02,TR-.02,-.18],[-.02,TR-.02,-.80]],[[.42,2.83,-.76],[.42,2.83,-.22],[.02,2.83,-.22],[.02,2.83,-.76]],.016,TAN);
  b.at(.468,2.69,-.49,0,0,.278).box(0,0,0,.028,.22,.46,.006,DARK).box(.012,0,-.09,.016,.17,.22,.004,OPT).box(.012,0,.13,.016,.13,.15,.004,GLASS).pop();
  for(const z of[-.80,-.18])b.at(.555,2.70,z,0,z<-.5?.25:-.25,0).box(0,0,0,.20,.25,.018,.005,TAN).pop();b.box(.47,2.84,-.49,.22,.016,.60,.005,TAN2);bolts(b,[.08,.34].flatMap(x=>[-.70,-.28].map(z=>[x,2.83,z])));
  // gunner's hatch behind it, commander's hatch on the right with a ring of periscopes
  b.post(-.38,TR-.01,-.48,.33,.06,TAN,36,.012);b.post(-.38,TR+.045,-.48,.27,.04,TAN,34,.014);b.box(-.65,TR+.075,-.48,.14,.05,.24,.012,TAN2);b.tube([[-.30,TR+.08,-.57],[-.30,TR+.125,-.57],[-.30,TR+.125,-.39],[-.30,TR+.08,-.39]],.010,TAN2,6);
  const cx=.02,cz=.46;b.post(cx,TR-.01,cz,.43,.09,TAN,40,.014);b.loft([[cx+.24,TR+.10,cz-.23],[cx+.24,TR+.10,cz+.23],[cx-.28,TR+.10,cz+.25],[cx-.28,TR+.10,cz-.25]],[[cx+.20,TR+.17,cz-.18],[cx+.20,TR+.17,cz+.18],[cx-.25,TR+.17,cz+.20],[cx-.25,TR+.17,cz-.20]],.018,TAN);
  b.post(cx,TR+.07,cz,.30,.04,TAN2,36,.01);b.box(cx-.36,TR+.11,cz,.15,.07,.28,.014,TAN2);b.at(cx-.36,TR+.15,cz-.16,0,-PI/2,0).cyl(0,.32,.017,STEEL,8,.004).pop();
  for(let i=0;i<7;i++){const a=(i-3)/7*4.6;b.at(cx+Math.cos(a)*.365,TR+.115,cz-Math.sin(a)*.365,0,a,0).box(0,0,0,.085,.105,.17,.012,TAN2).box(.041,.010,0,.012,.058,.13,.003,GLASS).pop()}
  // commander's own viewer: a tall armoured head on the back right of the roof
  const vx=-.74,vz=.60;b.post(vx,TR-.01,vz,.21,.09,TAN2,28,.012);b.post(vx,TR+.07,vz,.185,.16,TAN,28,.012);b.post(vx,TR+.225,vz,.20,.03,DARK,28,.006);
  b.at(vx,0,vz,0,.18,0);b.loft([[.22,TR+.25,-.23],[.22,TR+.25,.23],[-.22,TR+.25,.21],[-.22,TR+.25,-.21]],[[.20,3.27,-.20],[.20,3.27,.20],[-.18,3.27,.18],[-.18,3.27,-.18]],.035,TAN);b.box(.205,3.05,-.055,.035,.25,.23,.010,DARK);b.box(.222,3.05,-.055,.010,.20,.185,.004,OPT);b.box(.205,3.05,.125,.035,.15,.085,.008,DARK);b.box(.222,3.05,.125,.010,.11,.06,.003,GLASS);
  b.box(.23,3.225,0,.10,.014,.39,.004,TAN2);bolts(b,[[-.12,3.268,-.11],[-.12,3.268,.11],[.12,3.268,-.11],[.12,3.268,.11]],TAN2,.012,.010);b.pop();
  // wind sensor, vent, roof seams, a strapped ammunition can
  b.post(-1.12,TR-.01,0,.022,.36,TAN2,10);b.post(-1.12,TR+.34,0,.042,.08,DARK,14);b.post(-.95,TR-.01,-.20,.10,.05,TAN2,20,.012);
  b.box(-.70,TR+.001,0,.018,.010,1.7,.003,TAN2);b.box(.62,TR-.002,0,.16,.014,.60,.004,TAN2);
  b.box(-.95,TR+.085,-.62,.15,.17,.28,.012,OLV);b.box(-.95,TR+.175,-.62,.16,.018,.29,.005,OLV);strap(b,-.95,TR+.09,-.62,.165,.19,.03);
}
function bustle(b){
  // bins and a kit rack across the back
  b.loft([[-1.19,2.02,-.70],[-1.19,2.02,.70],[-1.52,2.06,.66],[-1.52,2.06,-.66]],[[-1.19,2.42,-.68],[-1.19,2.42,.68],[-1.52,2.42,.64],[-1.52,2.42,-.64]],.016,TAN);
  for(const z of[-.34,.34]){b.box(-1.36,2.43,z,.33,.022,.62,.007,TAN2);b.box(-1.53,2.36,z,.022,.10,.05,.005,TAN2)}
  for(const y of[2.10,2.28,2.48])b.tube([[-1.19,y,.86],[-1.80,y,.84],[-1.86,y,.78],[-1.86,y,-.78],[-1.80,y,-.84],[-1.19,y,-.86]],.013,TAN2,6);
  for(let i=0;i<=8;i++){const z=-.78+i*.195;b.bar([-1.86,2.10,z],[-1.86,2.48,z],.009,TAN2);b.bar([-1.50,2.10,z],[-1.86,2.10,z],.009,TAN2)}
  mirror(b,()=>{for(const x of[-1.42,-1.64])b.bar([x,2.10,.85],[x,2.48,.845],.009,TAN2);b.bar([-1.19,2.10,.86],[-1.05,2.10,.80],.013,TAN2);b.bar([-1.19,2.48,.86],[-1.05,2.48,.76],.013,TAN2)});
  b.bag(-1.69,2.27,.50,.30,.32,.50,BAG,1,24);b.bag(-1.69,2.26,.0,.30,.30,.46,CANV,3,24);b.bag(-1.69,2.27,-.50,.30,.32,.50,CAN2,7,24);b.bag(-1.38,2.52,.33,.28,.19,.52,CAN2,9,22);
  b.at(-1.42,2.545,-.72,0,-PI/2,0).lathe([[0,0],[0,.085],[.02,.10],[.22,.098],[.25,.090],[.28,.10],[.60,.102],[.63,.091],[.66,.10],[.76,.10],[.78,.085],[.78,0]],18,CANV).pop();for(const z of[-.60,-.10])b.at(-1.42,2.545,z,0,-PI/2,0).lathe([[0,.096],[0,.105],[.032,.105],[.032,.096]],18,STRAP).pop();
}

// two-tube missile launcher, drawn folded down against the turret's left side. It swings up to lie level
function launcher(){
  const b=new Builder(),X0=-.86,X1=.70,z1=HL[1]-.035,z0=z1-.265,y1=HL[0]+.055,y0=y1-.52,ym=(y0+y1)/2,zm=(z0+z1)/2;
  b.box((X0+X1)/2,ym,zm,X1-X0-.10,y1-y0,z1-z0,.026,TAN);
  for(const x of[X0+.06,X0+.62,X1-.30,X1-.05])b.box(x,ym,zm,.045,y1-y0+.022,z1-z0+.022,.010,TAN2);
  // muzzle and exhaust ends, each with two tubes
  for(const[x,s]of[[X1-.03,1],[X0+.03,-1]]){b.box(x,ym,zm,.07,y1-y0+.012,z1-z0+.012,.014,TAN);
    for(const q of[-.125,.125])b.at(x+s*.03,ym+q,zm,0,s>0?0:PI,0).lathe([[0,.104],[.030,.104],[.036,.098],[.036,.088],[.014,.086],[.014,0]],24,TAN2,[TAN2,TAN2,TAN2,HOLE,s>0?shade(OLV,.55):DARK]).pop()}
  b.box((X0+X1)/2-.05,ym,z0-.008,.62,.34,.020,.007,TAN);bolts(b,[-.36,-.08,.20].flatMap(x=>[ym-.13,ym+.13].map(y=>[x,y,z0-.016,-PI/2])));
  // hinge arms and a lifting handle
  for(const x of[-.52,.36]){for(const u of[-.085,.085])b.box(x+u,HL[0]-.03,HL[1]-.01,.032,.12,.085,.010,TAN2)}
  b.tube([[.42,ym-.10,z0],[.42,ym-.10,z0-.045],[.42,ym+.10,z0-.045],[.42,ym+.10,z0]],.010,TAN2,6);
  return b.geometry()}

// 25 mm chain gun: pivot at the origin, barrel along x
function gun(){
  const b=new Builder();
  b.at(0,0,-.292,0,-PI/2,0).lathe([[0,0],[0,.235],[.012,.248],[.572,.248],[.584,.235],[.584,0]],40,TAN).pop(); // rotor
  b.loft([[.14,-.19,-.24],[.14,-.19,.24],[.14,.19,.24],[.14,.19,-.24]],[[.37,-.13,-.19],[.37,-.13,.19],[.37,.14,.19],[.37,.14,-.19]],.018,TAN);
  bolts(b,[-.15,.15].flatMap(z=>[-.09,.10].map(y=>[.368,y,z,0,-PI/2])),STEEL,.012,.010);
  // recoil sleeve, long thin barrel, slotted muzzle brake
  b.at(.35,0,0).lathe([[0,.105],[.03,.105],[.045,.090],[.30,.080],[.31,.088],[.35,.088],[.36,.066],[.62,.060],[.63,.052],[.70,.050],[1.10,.040],[1.105,.046],[1.14,.046],[1.145,.038],[1.60,.034]],28,TAN2,[,,,,,,,,,GUNM,GUNM,GUNM,GUNM,GUNM,GUNM,GUNM]).pop();
  b.at(1.93,0,0).lathe([[0,.034],[.004,.046],[.035,.050],[.05,.056],[.255,.056],[.272,.050],[.272,.018]],24,GUNM).lathe([[.272,.018],[.05,.018],[.05,0]],18,HOLE).pop();
  for(let r=0;r<4;r++)for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;b.at(2.005+r*.047,Math.cos(a)*.0545,Math.sin(a)*.0545,a,0,0).box(0,0,0,.026,.006,.020,.002,HOLE).pop()}
  // coaxial machine gun on the right, a sight port on the left
  b.at(.36,-.01,.145).lathe([[0,.036],[.02,.036],[.025,.028],[.13,.026],[.135,.017],[.24,.016],[.245,.021],[.29,.021],[.29,.009],[.24,.009],[.24,0]],14,GUNM,[TAN2,TAN2,TAN2,,,,,,,HOLE,HOLE]).pop();
  b.at(.36,.02,-.145).lathe([[0,.034],[.02,.034],[.02,.022],[.004,.022],[.004,0]],14,DARK,[,,,GLASS]).pop();
  return b.geometry()}

export function build(){
  const mat=coatMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  const T=new THREE.Group(),A=new THREE.Group();T.position.set(TX,0,0);T.add(mk(turret(),'turret_mesh'));
  A.position.set(TG,TY,0);const gg=gun();gg.translate(0,TY,0);const gm=mk(gg,'gun_mesh');gm.position.y=-TY;A.add(gm);T.add(A);root.add(mk(hull(),'hull_mesh'),T);
  // hinged parts: the mesh is moved back by the hinge position, so its points are still measured from the ground
  const hinged=(parent,geo,name,x,y,z)=>{const n=new THREE.Group(),m=mk(geo,name+'_mesh');n.name=name;n.position.set(x,y,z);m.position.set(-x,-y,-z);n.add(m);parent.add(n);return n};
  const moving=[{node:hinged(root,ramp(),'ramp',HINGE[0],HINGE[1],0),name:'ramp',axis:[0,0,1],limits:[0,RAMP_OPEN],moves:{doors:[[0,0],[1,RAMP_OPEN]]}},
    {node:hinged(T,launcher(),'missile_launcher',0,HL[0],HL[1]),name:'missile_launcher',axis:[1,0,0],limits:[0,90],moves:{missiles:[[0,0],[1,90]]}}];
  // wheels and tracks
  const running=new RunningGear(root,mat,ZC),shape=f=>{const b=new Builder();f(b);return b.geometry()},road=shape(b=>wheel(b,WY,WR,10));
  const loop=trackLoop([[...SPROCKET],[...IDLER],...WX.map(x=>[x,WY,WR])],{gap:.030,pitch:PITCH,sag:0});
  // the top run rests on the return rollers and hangs a little between them
  const rest=[2.45,...ROLLERS,-2.45],line=x=>1.032+(x-2.60)*.0211;for(const l of loop.links)if(l[1]>.85&&Math.abs(l[0])<2.45){const i=rest.findIndex((r,k)=>l[0]<=r&&l[0]>rest[k+1]),u=(rest[i]-l[0])/(rest[i]-rest[i+1]);l[1]-=.022*Math.sin(u*PI)}
  WX.forEach((x,i)=>running.wheel(road,'road_wheel_'+(i+1),x,WY,WR));running.wheel(shape(b=>wheel(b,IDLER[1],IDLER[2],8)),'idler',IDLER[0],IDLER[1],IDLER[2]);
  running.wheel(shape(b=>sprocket(b,SPROCKET[1],SPROCKET[2])),'sprocket',SPROCKET[0],SPROCKET[1],11*loop.pitch/(2*PI));
  ROLLERS.forEach((x,i)=>{const y=line(x)-.026-.07;running.wheel(shape(b=>roller(b,y)),'return_roller_'+(i+1),x,y,.07)});
  running.track(trackGeometry(new Builder(),loop,ZC,link),loop.pitch);
  // markings
  const ink=PAINT.usaJet.panel&&'#1c1b18',num=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.8}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const chev=(g,w,h)=>{g.fillStyle=ink;g.beginPath();for(const[x,y]of[[.06,.9],[.5,.1],[.94,.9],[.74,.9],[.5,.46],[.26,.9]])g.lineTo(w*x,h*y);g.fill()};
  for(const s of[-1,1]){const c=decal(chev,.30,.30,256,4+s);c.position.set(-1.60,1.58,s*1.5795);if(s<0)c.rotation.y=PI;root.add(c);
    const n=decal(num('B-36'),.44,.14,256,2+s);n.position.set(2.0,1.34,s*1.5795);if(s<0)n.rotation.y=PI;root.add(n)}
  const r=decal(num('B-36'),.34,.11,256,9);r.position.set(-3.2795,1.60,1.265);r.rotation.y=-PI/2;root.add(r);
  // anchors: first-person camera, where shots leave, and where the troops step out
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D(),exit=new THREE.Object3D();eye.position.set(-.66,3.14,.02);T.add(eye);muzzle.position.set(2.22,0,0);A.add(muzzle);
  exit.name='exit';exit.position.set(-4.75,0,0);exit.rotation.y=PI;root.add(exit);
  return{root,sheets:surfacesReady(),turret:T,gun:A,eye,muzzle,running,moving,exit}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
