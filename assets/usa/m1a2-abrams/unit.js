// M1A2-class main battle tank. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,ARMOUR,CANVAS,STEEL as STEEL_SHEET} from '../../../core/surface.js';
import {RunningGear,trackLoop,trackGeometry} from '../../../core/running.js';

export const meta={
  id:'m1a2-abrams',name:'M1A2 Abrams',faction:'usa',kind:'tank',
  what:'Main battle tank',place:10,
  // published size in metres: hull length, width over skirts, height to turret roof, length with gun forward
  size:{hull:7.93,width:3.66,roof:2.44,overall:9.77},
  contact:[3.5,1.5],            // half length and half width of the shaded ground patch underneath
  shelter:[1.76,1.5],           // running gear inside this half width and below this height is kept dark
  gunLimits:[-10,20],           // depression and elevation, degrees
  sources:['https://en.wikipedia.org/wiki/M1_Abrams','https://www.globalsecurity.org/military/systems/ground/m1-intro.htm'],
  versions:['Damaged','Destroyed'], // made in wreck.js
  known:['Wheels and suspension do not rise and fall over bumps yet','Front hull is plainer than the real vehicle']
};
// the big plates get the rough armour coat, the canvas its weave and the track bare steel. The other paint finds its sheet by itself
const TAN=on(PAINT.usa.main,ARMOUR),{dark:TAN2,panel:PANEL}=PAINT.usa,TRK=on(MAT.track,STEEL_SHEET),CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),BAG=on(MAT.olive,CANVAS);
const {fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const bolts=(b,list,mat=TAN2)=>rawBolts(b,list,mat);


export function wheel(b,x,y,z,r,s){ // s = outward side
  b.at(x,y,z,0,s>0?-Math.PI/2:Math.PI/2,0); // +x now points outward
  for(const o of[-.24,.05]){
    b.lathe([[o,r*.80],[o,r-.012],[o+.012,r],[o+.158,r],[o+.17,r-.012],[o+.17,r*.80]],40,RUB);
    b.lathe([[o+.0,0],[o+.0,r*.8],[o+.172,r*.8],[o+.176,r*.74],[o+.12,r*.68],[o+.085,r*.42],[o+.10,r*.36],[o+.10,0]],40,TAN2);
  }
  b.lathe([[.14,r*.34],[.235,r*.31],[.25,r*.28],[.25,r*.1],[.262,r*.08],[.262,0]],24,TAN2);
  for(let i=0;i<10;i++){const a=i/10*6.283;b.at(.148,Math.cos(a)*r*.52,Math.sin(a)*r*.52).cyl(0,.03,.017,STEEL,6,.004).pop()}
  for(let i=0;i<6;i++){const a=i/6*6.283;b.at(.25,Math.cos(a)*r*.2,Math.sin(a)*r*.2).cyl(0,.014,.012,STEEL,6,.003).pop()}
  b.pop()}

function sprocket(b,x,y,z,r,s){
  b.at(x,y,z,0,s>0?-Math.PI/2:Math.PI/2,0);
  for(const o of[-.27,.2]){b.lathe([[o,0],[o,r*.9],[o+.05,r*.9],[o+.05,0]],36,STEEL);
    for(let i=0;i<11;i++)b.at(o+.025,0,0,i/11*6.283,0,0).box(0,r*.96,0,.05,.12,.085,.012,STEEL).pop()}
  b.lathe([[-.27,r*.66],[.27,r*.66],[.28,r*.6],[.22,r*.5],[.22,r*.3],[.32,r*.26],[.32,0]],28,TAN2);
  for(let i=0;i<10;i++){const a=i/10*6.283;b.at(.225,Math.cos(a)*r*.42,Math.sin(a)*r*.42).cyl(0,.026,.015,STEEL,6,.004).pop()}
  b.pop()}

// the real tank leaves a wider gap behind the first road wheel
export const WX=[2.40,1.50,.76,.02,-.72,-1.46,-2.2],WR=.315,WY=.40,ZC=1.43;
export const IDLER=[3.16,.84,.29],SPROCKET=[-3.18,.82,.32];
export const link=b=>{ // one link, ground side down
  for(const o of[-.155,.155]){b.box(0,0,o,.135,.052,.262,.01,TRK);b.box(0,-.038,o,.118,.04,.235,.012,RUB);
    for(const e of[-.068,.068])b.at(e,0,o-.13).push(new THREE.Matrix4().makeRotationY(-Math.PI/2)).cyl(0,.26,.021,STEEL,8,.004).pop().pop()}
  b.loft([[-.045,.02,-.028],[.045,.02,-.028],[.045,.02,.028],[-.045,.02,.028]],[[-.018,.125,-.012],[.018,.125,-.012],[.018,.125,.012],[-.018,.125,.012]],.006,TRK);
  for(const s of[-1,1])b.box(.09,0,s*.302,.14,.058,.034,.01,TRK)};

function hull(){
  const b=new Builder();
  // lower tub and nose
  b.prism([[2.75,.47],[3.88,.98],[3.92,1.06],[2.3,1.36],[-3.72,1.36],[-3.72,.82],[-3.45,.47]],-1.06,1.06,.02,TAN2);
  // upper hull with the long shallow glacis
  b.prism([[3.9,1.02],[3.95,1.09],[2.02,1.475],[-1.35,1.475],[-1.42,1.06],[3.5,1.0]],-1.72,1.72,.018,TAN);
  // engine deck, raised
  b.loft([[-1.40,1.06,-1.72],[-1.40,1.06,1.72],[-3.86,1.06,1.72],[-3.86,1.06,-1.72]],[[-1.40,1.53,-1.62],[-1.40,1.53,1.62],[-3.93,1.60,1.62],[-3.93,1.60,-1.62]],.02,TAN);
  // turret ring: a bolted flange on the hull with the fixed half of the bearing inside it. The half that turns is part of the turret
  b.at(.05,1.47,0,0,0,Math.PI/2).cyl(0,.035,1.25,TAN2,64,.008).cyl(0,.09,1.14,DARK,64).pop();
  bolts(b,Array.from({length:36},(_,i)=>{const a=(i+.5)/36*Math.PI*2;return[.05+Math.cos(a)*1.195,1.505,Math.sin(a)*1.195]}));
  // front fenders
  for(const s of[-1,1]){b.push(new THREE.Matrix4().makeScale(1,1,s));
    b.prism([[3.45,1.10],[3.98,1.03],[4.02,.80],[4.0,.78],[3.955,1.0],[3.45,1.06]],1.08,1.80,.006,TAN);
    b.prism([[4.01,.81],[4.03,.58],[4.01,.58],[3.99,.80]],1.10,1.78,.004,RUB);
    // side skirts: heavy panels at the front, lighter behind
    const G=x=>1.475-(x-2.02)*.1995,tp=x=>Math.min(1.44,G(x)+.02);const xs=[3.62,2.50,1.62,.74,-.14,-1.02,-1.9,-2.72];
    for(let i=0;i<7;i++){const x1=xs[i]-.008,x0=xs[i+1]+.008,t=i<2?.085:.05,lo=i==6?.80:.64;
      b.prism(i==0?[[x0,lo],[x1-.32,lo],[x1,.88],[x1,tp(x1)],[x0,tp(x0)]]:[[x0,lo],[x1,lo],[x1,tp(x1)],[x0,tp(x0)]],1.755,1.755+t,.012,TAN);
      const zz=1.755+t;
      for(const u of[.14,.5,.86])bolts(b,[[x0+(x1-x0)*u,tp(x0+(x1-x0)*u)-.065,zz,Math.PI/2],[x0+(x1-x0)*u,.72+(i==6?.14:0),zz,Math.PI/2]]);
      if(i!==2)b.box((x0+x1)/2,1.10,zz+.012,.22,.03,.024,.006,TAN2); // the third panel carries the chevron
      b.box(x0+.03,tp(x0),zz-.02,.09,.10,.05,.01,TAN2);
      if(i>1)b.box((x0+x1)/2,.665+(i==6?.15:0),zz+.004,(x1-x0)*.9,.035,.012,.004,TAN2)}
    // rear mudguard + sponson lip
    b.box(-.45,1.465,1.715,4.9,.03,.19,.008,TAN);
    b.prism([[-3.0,1.42],[-3.86,1.44],[-3.98,1.18],[-3.95,1.17],[-3.84,1.40],[-3.0,1.38]],1.10,1.80,.006,TAN);
    // headlights in guarded cluster
    b.box(3.15,1.33,1.28,.20,.20,.34,.02,TAN2);
    for(const q of[1.20,1.36]){b.at(3.235,1.335,q).lathe([[0,.074],[.05,.074],[.058,.066],[.035,.06]],22,DARK).lathe([[.036,.06],[.046,.03],[.05,0]],22,WHT).pop()}
    b.tube([[3.02,1.25,1.06],[3.33,1.20,1.06],[3.36,1.45,1.06],[3.05,1.50,1.06]],.013,TAN2,6);b.tube([[3.02,1.25,1.50],[3.33,1.20,1.50],[3.36,1.45,1.50],[3.05,1.50,1.50]],.013,TAN2,6);
    b.bar([3.355,1.45,1.06],[3.355,1.45,1.50],.013,TAN2);
    // tow lugs and shackles
    b.box(3.80,.86,.72,.20,.13,.055,.015,TAN2);b.at(3.93,.84,.72,Math.PI/2,0,0).geo(new THREE.TorusGeometry(.062,.018,8,18),STEEL).pop();
    b.box(-3.80,.80,.72,.2,.13,.055,.015,TAN2);b.at(-3.92,.79,.72,Math.PI/2,0,0).geo(new THREE.TorusGeometry(.062,.018,8,18),STEEL).pop();
    // tail lights
    b.box(-3.955,1.43,1.42,.05,.12,.26,.01,TAN2);b.box(-3.985,1.43,1.36,.02,.05,.07,.006,RED);b.box(-3.985,1.43,1.47,.02,.05,.07,.006,RED);
    // suspension arms and return rollers
    for(const x of WX){b.at(x+.17,.60,1.05,0,0,.75).box(0,0,0,.52,.15,.12,.03,TAN2).pop()}
    for(const x of[1.9,-.2])b.at(x,1.06,1.2,0,-Math.PI/2,0).cyl(0,.3,.09,RUB,18).pop();
    // stowed tow cable on the deck edge
    b.tube([[1.9,1.50,1.50],[1.0,1.505,1.58],[-.3,1.50,1.56],[-1.2,1.52,1.58],[-2.2,1.60,1.53],[-3.2,1.62,1.55],[-3.5,1.62,1.40],[-3.2,1.63,1.28],[-2.4,1.60,1.30]],.017,STEEL,8,90);
    for(const x of[1.2,-.6,-2.0,-3.0])b.box(x,x<-1.4?1.58:1.50,1.56,.05,.07,.09,.008,TAN2);
    b.pop()}
  // splash strip, glacis seams, spare track, bolts
  const G=x=>1.475-(x-2.02)*.1995;
  for(const s of[-1,1])b.at(2.85,G(2.85)+.012,s*.55,0,s*.35,-.197).box(0,0,0,.03,.045,1.05,.008,TAN2).pop();
  for(const z of[-1.02,1.02])b.at(2.9,G(2.9)+.003,z,0,0,-.197).box(0,0,0,1.7,.008,.035,.003,TAN2).pop();
  for(const z of[-.45,.45])b.at(3.55,G(3.55)+.03,z,0,0,-.197).box(0,0,0,.09,.06,.07,.014,TAN2).geo(new THREE.TorusGeometry(.045,.012,6,14).translate(0,.05,0),STEEL).pop();
  // driver's hatch and periscopes
  b.loft([[2.12,1.465,-.36],[2.12,1.465,.36],[1.42,1.465,.44],[1.42,1.465,-.44]],[[2.05,1.535,-.31],[2.05,1.535,.31],[1.47,1.535,.38],[1.47,1.535,-.38]],.02,TAN);
  for(const[z,a]of[[-.27,.42],[0,0],[.27,-.42]])b.at(2.10-Math.abs(z)*.2,1.545,z,0,a,0).box(0,0,0,.13,.085,.2,.012,TAN2).box(.062,.008,0,.02,.05,.155,.004,GLASS).pop();
  bolts(b,[[1.55,1.535,.25],[1.55,1.535,-.25],[1.85,1.535,.2],[1.85,1.535,-.2]]);
  // engine deck grilles, panels, fuel caps
  const D=x=>1.53+(-1.40-x)*.0277;
  for(const s of[-1,1]){for(let i=0;i<20;i++){const x=-2.72-i*.052;b.at(x,D(x)+.012,s*.72,0,0,.5).box(0,0,0,.05,.010,1.05,.003,i%5==4?TAN:TAN2).pop()}
    b.box(-3.215,D(-3.2)+.005,s*.17,1.08,.04,.05,.008,TAN);b.box(-3.215,D(-3.2)+.005,s*1.27,1.08,.04,.05,.008,TAN);b.box(-3.215,D(-3.2)-.012,s*.72,1.04,.02,1.05,.002,HOLE);
    b.box(-2.12,D(-2.12)+.008,s*.78,.95,.026,1.25,.01,TAN);bolts(b,[-2.52,-2.12,-1.72].flatMap(x=>[.25,1.32].map(z=>[x,D(x)+.02,s*z])));
    b.post(-1.85,D(-1.85)+.02,s*1.12,.11,.028,TAN2,24);b.box(-1.85,D(-1.85)+.058,s*1.12,.15,.02,.028,.006,TAN2)}
  // rear plate: exhaust grille
  b.box(-3.90,1.20,0,.12,.46,2.05,.02,TAN);b.box(-3.965,1.21,0,.02,.34,1.80,.002,HOLE);
  for(let i=0;i<9;i++)b.at(-3.975,1.065+i*.037,0,0,0,-.6).box(0,0,0,.05,.009,1.80,.002,TAN2).pop();
  for(const z of[-.6,0,.6])b.box(-3.985,1.21,z,.03,.36,.04,.006,TAN2);
  b.box(-3.80,.72,0,.18,.10,.32,.02,TAN2);b.at(-3.92,.70,0).box(0,0,0,.14,.16,.09,.03,STEEL).pop();
  return b.geometry()}

const RP=[[1.52,-.52],[1.52,.52],[.78,1.48],[-.55,1.55],[-2.35,1.38],[-2.35,-1.38],[-.55,-1.55],[.78,-1.48]];
const roofY=x=>x>.2?2.40-(x-.2)*.10:2.40;
function turret(){
  const b=new Builder();
  const bot=RP.map(([x,z])=>[x>1?1.34:x,x>1?1.66:x<-2?1.86:1.60,z*.985]);
  const top=RP.map(([x,z])=>[x>1?1.42:x>.5?.66:x,roofY(x),z*(x>1?.98:.90)]);
  b.loft(bot,top,.022,TAN);
  // the turning half of the ring: a steel bearing down in the hull's half, under a collar that closes the gap to the turret floor
  b.at(.05,1.54,0,0,0,Math.PI/2).cyl(0,.17,1.09,STEEL,64).cyl(.034,.17,1.165,TAN2,64,.008).pop();
  // cheek armour face plates (the seams read at every distance)
  for(const s of[-1,1]){
    b.push(new THREE.Matrix4().makeScale(1,1,s));
    b.loft([[1.40,1.70,.56],[1.36,1.70,.52],[.76,1.66,1.42],[.82,1.66,1.47]],[[1.455,2.24,.55],[1.41,2.24,.51],[.66,2.31,1.32],[.72,2.31,1.365]],.012,TAN);
    // side armour modules
    for(const[a,c]of[[.70,.03],[0,-.56]]){const za=1.49+(.70-a)*.035,zc=1.49+(.70-c)*.035;b.loft([[a,1.68,za-.03],[c,1.68,zc-.03],[c,1.68,zc+.025],[a,1.68,za+.025]],[[a,2.30,za-.135],[c,2.30,zc-.135],[c,2.30,zc-.08],[a,2.30,za-.08]],.01,TAN)}
    // identification panel, slatted
    b.at(.33,1.99,1.475,-.155,.03,0);b.box(0,0,0,.56,.46,.02,.006,PANEL);for(let i=0;i<9;i++)b.at(0,-.19+i*.0475,.022,.7,0,0).box(0,0,0,.52,.045,.007,.002,PANEL).pop();b.pop();
    // smoke launchers
    b.at(.30,2.10,1.53,0,-.30,0);b.box(-.1,-.02,.02,.30,.26,.09,.015,TAN2);
    for(let r=0;r<2;r++)for(let i=0;i<3;i++)b.at(-.05-.09*r,.07-.115*r,.10+i*.105,0,-.12*i,.42).lathe([[0,0],[0,.04],[.20,.04],[.205,.034],[.205,.030],[.06,.030],[.06,0]],16,TAN2,[TAN2,TAN2,TAN2,TAN2,HOLE,HOLE]).pop();
    b.pop();
    // stowage boxes along the bustle
    b.loft([[-.68,1.76,1.50],[-1.42,1.80,1.43],[-1.42,1.80,1.66],[-.68,1.76,1.73]],[[-.68,2.22,1.42],[-1.42,2.22,1.36],[-1.42,2.22,1.62],[-.68,2.22,1.69]],.014,TAN);
    b.box(-1.05,2.235,1.525,.76,.02,.33,.006,TAN2);for(const x of[-.86,-1.24])b.box(x,2.14,1.68,.05,.10,.03,.006,TAN2);
    // grab rail
    b.tube([[-.05,2.42,1.32],[-.05,2.48,1.32],[-1.3,2.48,1.24],[-1.3,2.42,1.24]],.012,TAN2,6);
    // bustle side rails with kit
    const zz=1.60;for(const y of[1.92,2.08,2.26])b.bar([-1.5,y,zz],[-2.35,y,zz-.07],.012,TAN2);
    for(const x of[-1.5,-1.92,-2.35])b.bar([x,1.90,zz-(x+1.5)*-.08],[x,2.28,zz-(x+1.5)*-.08],.012,TAN2);
    for(const y of[1.92,2.26])b.bar([-1.5,y,zz],[-1.5,y,1.38],.012,TAN2);
    b.pop()}
  b.bag(-1.72,2.08,1.49,.38,.34,.20,BAG,2);b.bag(-2.12,2.06,1.45,.36,.30,.19,CAN2,5);
  for(const x of[-1.68,-1.94,-2.2]){b.box(x,2.09,-1.47,.19,.36,.15,.03,OLV);b.box(x,2.09,-1.55,.03,.30,.012,.004,OLV);b.box(x,2.30,-1.47,.11,.05,.03,.01,OLV)}
  // bustle rack
  for(const y of[1.90,2.10,2.34]){b.tube([[-2.36,y,1.36],[-3.0,y,1.34],[-3.05,y,1.28],[-3.05,y,-1.28],[-3.0,y,-1.34],[-2.36,y,-1.36]],.016,TAN2,7)}
  for(let i=0;i<=10;i++){const z=-1.3+i*.26;b.bar([-3.05,1.90,z],[-3.05,2.34,z],.010,TAN2);b.bar([-2.36,1.90,z],[-3.05,1.90,z],.010,TAN2)}
  for(const z of[-1.35,1.35])for(const x of[-2.6,-2.82])b.bar([x,1.90,z],[x,2.34,z],.010,TAN2);
  b.bag(-2.70,2.10,.92,.52,.36,.66,BAG,1);b.bag(-2.72,2.08,.28,.50,.32,.58,CANV,3);b.bag(-2.70,2.11,-.38,.50,.38,.62,CAN2,7);b.bag(-2.68,2.36,.05,.42,.22,.80,CANV,9);
  b.box(-2.72,2.07,-.98,.44,.30,.46,.02,OLV);b.box(-2.72,2.225,-.98,.46,.03,.48,.008,OLV);
  // rolled tarpaulin across the rack
  b.at(-2.86,2.45,-1.1,0,-Math.PI/2,0).lathe([[0,0],[0,.10],[.03,.115],[.32,.112],[.36,.104],[.40,.114],[1.0,.118],[1.04,.105],[1.08,.117],[1.75,.112],[1.79,.103],[1.83,.113],[2.17,.115],[2.2,.10],[2.2,0]],20,CANV).pop();
  for(const z of[-.72,-.04,.71])b.at(-2.86,2.45,z,0,-Math.PI/2,0).lathe([[0,.111],[.0,.118],[.035,.118],[.035,.111]],20,STRAP).pop();
  // blow-out panels
  for(const z of[-.72,.72]){b.box(-1.72,2.405,z,.98,.028,1.12,.012,TAN);bolts(b,[-2.14,-1.72,-1.30].flatMap(x=>[-.48,.48].map(q=>[x,2.418,z+q])));bolts(b,[[-2.14,2.418,z],[-1.30,2.418,z]])}
  // gunner's sight housing
  b.loft([[.98,2.30,.34],[.98,2.30,.84],[.28,2.38,.84],[.28,2.38,.34]],[[.86,2.66,.37],[.86,2.66,.81],[.32,2.66,.81],[.32,2.66,.37]],.016,TAN);
  b.at(.935,2.485,.59,0,0,.32).box(0,0,0,.03,.24,.36,.008,DARK).box(.012,.01,.075,.02,.17,.15,.004,OPT).box(.012,.01,-.09,.02,.13,.11,.004,GLASS).pop();
  b.at(.90,2.655,.38,0,0,.0).box(.05,0,.21,.24,.016,.48,.005,TAN2).pop();
  // commander's independent viewer, left front
  b.post(.62,2.34,-.72,.20,.10,TAN2,28);b.post(.62,2.44,-.72,.165,.36,TAN,28,.02);b.at(.62,2.63,-.72,0,.35,0).box(.13,0,0,.12,.19,.21,.02,TAN2).box(.19,0,0,.012,.13,.15,.004,OPT).pop();
  // commander's cupola
  b.post(-.28,2.40,.62,.47,.075,TAN,40,.014);b.post(-.28,2.47,.62,.33,.055,TAN,36,.02);b.box(-.62,2.52,.62,.16,.05,.30,.014,TAN2);
  for(let i=0;i<8;i++){const a=i/8*6.283;b.at(-.28+Math.cos(a)*.41,2.50,.62-Math.sin(a)*.41,0,a,0).box(0,0,0,.085,.085,.20,.012,TAN2).box(.041,.005,0,.012,.05,.155,.003,GLASS).pop()}
  // loader's hatch
  b.post(-.25,2.40,-.58,.42,.05,TAN,36,.012);b.post(-.25,2.45,-.58,.33,.04,TAN2,36,.014);b.box(-.25,2.505,-.58,.20,.035,.05,.01,TAN2);b.at(-.02,2.52,-.58).box(0,0,0,.09,.08,.19,.012,TAN2).box(.043,.005,0,.012,.045,.15,.003,GLASS).pop();
  // heavy machine gun on the commander's mount
  b.at(-.02,2.56,.62,0,.10,0);
  b.post(.12,-.06,0,.075,.20,TAN2,18);b.box(.14,.17,0,.34,.05,.16,.012,TAN2);for(const s of[-1,1])b.box(.18,.25,s*.085,.24,.16,.016,.006,TAN2);
  b.box(.10,.30,0,.60,.13,.095,.012,GUNM);b.box(-.05,.375,0,.30,.03,.08,.008,GUNM);b.at(.40,.31,0).lathe([[0,0],[0,.036],[.30,.036],[.305,.02],[.98,.019],[.985,.027],[1.07,.027],[1.07,.013],[1.0,.013],[1.0,0]],16,GUNM,[,,,,,,,HOLE,HOLE]).pop();
  for(let i=0;i<5;i++)for(let k=0;k<6;k++){const a=k/6*6.283;b.box(.45+i*.05,.31+Math.cos(a)*.036,Math.sin(a)*.036,.022,.007,.007,.001,HOLE)}
  b.box(-.24,.30,0,.05,.05,.12,.01,GUNM);for(const s of[-1,1])b.bar([-.26,.26,s*.055],[-.26,.37,s*.055],.013,GUNM);
  b.box(.14,.20,-.24,.30,.20,.16,.012,OLV);for(let i=0;i<6;i++)b.at(.14,.30+.012*Math.sin(i),-.16+i*.018,0,0,0).cyl(-.06,.06,.009,BRASS,8,.003).pop();
  b.pop();
  // loader's machine gun with shield
  b.at(.10,2.50,-.92,0,-.22,0);b.post(0,-.10,0,.035,.24,TAN2,14);b.box(.02,.18,0,.44,.09,.065,.01,GUNM);b.at(.22,.19,0).lathe([[0,0],[0,.017],[.46,.015],[.47,.021],[.55,.021],[.55,0]],12,GUNM).pop();b.box(-.26,.16,0,.16,.07,.035,.012,GUNM);b.box(.05,.10,-.11,.16,.13,.12,.01,OLV);
  b.at(.24,.20,0,0,0,-.18);for(const s of[-1,1])b.box(0,.03,s*.17,.014,.36,.24,.005,TAN);b.box(0,-.11,0,.014,.09,.12,.004,TAN);b.pop();b.pop();
  // antennas, wind sensor, lifting eyes
  for(const z of[-1.05,1.05]){b.post(-2.12,2.40,z,.055,.10,DARK,16);b.post(-2.12,2.50,z,.030,.16,RUB,12);b.tube([[-2.12,2.64,z],[-2.16,3.5,z*1.01],[-2.30,4.6,z*1.03],[-2.46,5.15,z*1.04]],.0075,DARK,5,18)}
  b.post(-2.18,2.40,0,.022,.44,TAN2,10);b.post(-2.18,2.84,0,.045,.09,DARK,14);
  for(const[x,z]of[[1.02,.98],[1.02,-.98],[-2.2,1.1],[-2.2,-1.1]])b.at(x,roofY(x)+.02,z,0,.6*Math.sign(z),0).geo(new THREE.TorusGeometry(.055,.016,7,16),TAN2).pop();
  // roof seams
  b.box(-.55,2.402,0,.02,.012,2.6,.003,TAN2);b.box(-1.15,2.402,0,.02,.012,2.5,.003,TAN2);
  bolts(b,[-.9,-.45,0,.45,.9].map(z=>[-1.02,2.40,z]));
  return b.geometry()}

const barrel=x=>x>.9?.9+(x-.9)*.9305:x;
function gun(){ // pivot at trunnion; barrel along x
  const b=new Builder();
  b.loft([[-.10,-.27,-.47],[-.10,-.27,.47],[-.10,.27,.47],[-.10,.27,-.47]],[[.34,-.19,-.36],[.34,-.19,.36],[.34,.22,.36],[.34,.22,-.36]],.025,TAN);
  b.at(.32,0,0).lathe([[0,.215],[.04,.215],[.10,.175],[.26,.150],[.27,.142],[.27,.1]],36,TAN).pop();
  b.at(.34,-.01,.265).lathe([[0,.05],[.05,.05],[.055,.045],[.055,.03],[-.05,.03]],16,DARK,[,,,HOLE]).pop();b.at(.33,.05,-.26).lathe([[0,.035],[.03,.035],[.03,.02],[-.05,.02]],14,DARK,[,,HOLE]).pop();
  b.at(.55,0,0).lathe([[0,.118],[.012,.122],[.74,.120],[.75,.127],[.80,.127],[.81,.118],[1.46,.113],[1.47,.120],[1.51,.120],[1.52,.112],
    [1.80,.110],[1.88,.142],[1.94,.150],[2.44,.146],[2.52,.136],[2.60,.106],[2.61,.112],[2.65,.112],[2.66,.104],[3.40,.097],[3.41,.104],[3.45,.104],[3.46,.096],
    [4.08,.090],[4.09,.099],[4.17,.099],[4.18,.092],[4.225,.092],[4.235,.083],[4.235,.061]],40,TAN2)
    .lathe([[4.235,.061],[3.5,.060],[3.5,0]],32,HOLE).pop();
  b.box(4.70,.112,0,.085,.055,.06,.012,DARK);
  for(const x of[1.32,2.05,3.18,3.98])for(const a of[.5,-.5])b.at(x,0,0,a,0,0).box(0,.125-(x-1)*.009,0,.05,.02,.03,.004,STEEL).pop();
  // published length with the gun forward is 9.77 m; bring the barrel to it
  const g=b.geometry(),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,barrel(p.getX(i)));return g}


export function build(){
  const mat=coatMat(meta);
  const root=new THREE.Group(),mk=g=>{const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m};
  const H=mk(hull()),T=new THREE.Group(),G=new THREE.Group();T.position.set(.05,0,0);T.add(mk(turret()));G.position.set(1.22,1.99,0);const gg=gun();gg.translate(0,1.99,0);const gm=mk(gg);gm.position.y=-1.99;G.add(gm);T.add(G);root.add(H,T);
  const running=new RunningGear(root,mat,ZC),shape=f=>{const b=new Builder();f(b);return b.geometry()},road=shape(b=>wheel(b,0,WY,ZC,WR,1)),loop=trackLoop([[IDLER[0],IDLER[1],.30],SPROCKET,...WX.map(x=>[x,WY,WR])]);
  WX.forEach((x,i)=>running.wheel(road,'road_wheel_'+(i+1),x,WY,WR));running.wheel(shape(b=>wheel(b,0,IDLER[1],ZC,IDLER[2],1)),'idler',IDLER[0],IDLER[1],IDLER[2]);
  running.wheel(shape(b=>sprocket(b,0,SPROCKET[1],ZC,SPROCKET[2],1)),'sprocket',SPROCKET[0],SPROCKET[1],11*loop.pitch/(2*Math.PI));running.track(trackGeometry(new Builder(),loop,ZC,link),loop.pitch);
  const chev=(g,w,h)=>{g.fillStyle='#1c1b18';g.beginPath();for(const[x,y]of[[.06,.9],[.5,.1],[.94,.9],[.74,.9],[.5,.46],[.26,.9]])g.lineTo(w*x,h*y);g.fill()};
  const num=(g,w,h)=>{g.fillStyle='#1c1b18';g.font=`700 ${h*.8}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('SD-21',w/2,h/2)};
  for(const s of[-1,1]){const d=decal(chev,.34,.34);d.position.set(1.18,1.10,s*1.812);if(s<0)d.rotation.y=Math.PI;root.add(d);
    const n=decal(num,.52,.15,256,2+s);n.position.set(-2.31,1.255,s*1.812);if(s<0)n.rotation.y=Math.PI;root.add(n)}
  const f=decal(num,.40,.11);f.position.set(4.0065,.92,-1.44);f.rotation.set(0,Math.PI/2,.172,'ZYX');root.add(f);
  // name along the thermal sleeve
  const nm=decal((g,w,h)=>{g.fillStyle='#1c1b18';g.font=`700 ${h*.72}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('LAST LIGHT',w/2,h/2)},.62,.11,512);
  for(const s of[-1,1]){const g=new THREE.CylinderGeometry(.1495,.1505,.62,24,1,true,-.40,.8),m=nm.clone();m.geometry=g;m.rotation.set(0,0,0);
    const h=new THREE.Group();h.add(m);m.rotation.z=s>0?Math.PI/2:-Math.PI/2;m.geometry=new THREE.PlaneGeometry(.46,.085,1,8);const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const a=p.getY(i)/.15;p.setXYZ(i,p.getX(i),Math.sin(a)*.1515,Math.cos(a)*.1515)}m.geometry.computeVertexNormals();m.rotation.set(0,s>0?0:Math.PI,0);h.position.set(barrel(2.75),0,0);G.add(h)}
  // anchors: where the first-person camera sits, and where shells leave the barrel (+x is forward)
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.position.set(-.95,3.14,.10);T.add(eye);muzzle.position.set(barrel(4.80),0,0);G.add(muzzle);
  return{root,sheets:surfacesReady(),turret:T,gun:G,eye,muzzle,running}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
