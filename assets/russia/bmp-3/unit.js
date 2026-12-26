// BMP-3 infantry fighting vehicle. x forward, y up, z right, metres.
import * as THREE from 'three';
import {PAINT,MAT,bolts as rawBolts,decal} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {surfacesReady,Surfaced as Builder,on,ARMOUR,CANVAS,STEEL as STEEL_SHEET} from '../../../core/surface.js';
import {RunningGear,trackLoop,trackGeometry} from '../../../core/running.js';

export const meta={
  id:'bmp-3',name:'BMP-3',faction:'russia',kind:'vehicle',carries:6,
  twin:'m2-bradley',
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres: hull length, width, height to the turret roof, length with the gun forward
  size:{hull:6.72,width:3.15,roof:2.30,overall:7.14},
  contact:[2.9,1.35],           // half length and half width of the shaded ground patch underneath
  shelter:[1.56,1.16],          // running gear inside this half width and below this height is kept dark
  gunLimits:[-5,60],            // depression and elevation, degrees
  sources:['https://issuu.com/dellvzla/docs/janes_tanks_and_combat_vehicles/s/13416692','https://www.historyofwar.org/articles/weapons_bmp3.html','https://man.fas.org/dod-101/sys/land/row/bmp-3.htm','https://www.armyrecognition.com/military-products/army/infantry-fighting-vehicles/tracked-vehicles/bmp-3-russia-uk'],
  known:['Sources disagree on size: width is given as 3.15, 3.2 and 3.23 m, height as 2.30 (turret roof), 2.4, 2.45 and 2.65 m, hull length as 6.72 and 6.73 m. This one uses 3.15, 2.30 and 6.72',
    'Six seats are shown behind the turret. The real one has five there and two beside the driver','The driver\'s hatch, the two hatches beside it and the turret hatches do not open',
    'The bow machine guns do not aim separately yet','The seats end at a flat bulkhead; the turret basket and ammunition carousel behind it are not modelled',
    'With the roof hatches open the gun cannot swing over the back without touching them, and with them shut it cannot dip below level there. Nothing stops it yet',
    'Wheels and suspension do not rise and fall over bumps yet, and the hull does not raise or lower itself','The trim vane and snorkel are fixed in their stowed places',
    'Positions of sights, louvres, exhaust and stowage, the shape of the hull and turret between the published sizes, and the wheel and track sizes are judged by eye; only the overall sizes are published']
};
const {dark:GRN2,panel:PANEL}=PAINT.russia,GRN=on(PAINT.russia.main,ARMOUR),TRK=on(MAT.track,STEEL_SHEET),CANV=on(MAT.canvas,CANVAS),CAN2=on(MAT.canvasDark,CANVAS),BAG=on(MAT.olive,CANVAS),{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const bolts=(b,list,mat=GRN2)=>rawBolts(b,list,mat),mirror=(b,s)=>b.push(new THREE.Matrix4().makeScale(1,1,s)),PI=Math.PI;
const span=(a,c,n)=>[...Array(n).keys()].map(i=>a+(c-a)*(n>1?i/(n-1):0));
// solid with one cross-section [y,z] at x0 and another at x1
const bar=(b,x0,A,x1,B,e,m)=>b.loft(A.map(([y,z])=>[x0,y,z]),B.map(([y,z])=>[x1,y,z]),e,m);
const rail=(b,x0,x1,S,e,m)=>bar(b,x0,S,x1,S,e,m);
const handle=(b,x,y,z,w,m=GRN2)=>b.tube([[x-w/2,y,z],[x-w/2,y,z+.045],[x+w/2,y,z+.045],[x+w/2,y,z]],.009,m,6);

// ---------- running gear
const WX=[2.14,1.29,.44,-.41,-1.26,-2.11],WR=.315,WY=.400,ZC=1.345,IDLER=[2.80,.765,.25],SPROCKET=[-2.80,.765,.255],TEETH=11,ROLL=[1.50,.02,-1.46],RR=.075,RY=.905;
function wheel(b){ // pairs of dished wheels with ribs and a bolted hub
  const r=WR;b.at(0,WY,ZC,0,-PI/2,0);
  for(const o of[-.170,.040]){
    b.lathe([[o,r*.83],[o,r-.010],[o+.010,r],[o+.120,r],[o+.130,r-.010],[o+.130,r*.83]],o<0?24:30,RUB);
    if(o<0)b.lathe([[o,0],[o,r*.83],[o+.130,r*.83],[o+.060,r*.44],[o+.060,0]],16,GRN2);else b.lathe([[o,0],[o,r*.83],[o+.131,r*.83],[o+.135,r*.78],[o+.108,r*.73],[o+.060,r*.44],[o+.075,r*.36],[o+.075,0]],28,GRN2)}
  for(let i=0;i<10;i++){b.at(0,0,0,i/10*6.283,0,0);b.loft([[.085,r*.34,-.015],[.085,r*.34,.015],[.125,r*.74,.010],[.125,r*.74,-.010]],[[.150,r*.34,-.010],[.150,r*.34,.010],[.158,r*.74,.007],[.158,r*.74,-.007]],.003,GRN2);b.pop()}
  b.lathe([[.10,r*.37],[.165,r*.35],[.180,r*.31],[.180,r*.18],[.200,r*.16],[.203,0]],22,GRN2);
  for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;b.at(.178,Math.cos(a)*r*.25,Math.sin(a)*r*.25).cyl(0,.015,.010,STEEL,6,.003).pop()}b.pop()}
function idler(b){const r=IDLER[2];b.at(0,IDLER[1],ZC,0,-PI/2,0);
  for(const o of[-.155,.045])b.lathe([[o,0],[o,r-.01],[o+.01,r],[o+.10,r],[o+.11,r-.01],[o+.095,r*.8],[o+.05,r*.72],[o+.05,0]],32,GRN2);
  for(let i=0;i<8;i++)b.at(0,0,0,i/8*6.283,0,0).box(.115,r*.52,0,.05,r*.5,.024,.005,GRN2).pop();b.lathe([[.08,.075],[.155,.07],[.17,.055],[.17,0]],18,GRN2).pop()}
function sprocket(b){const r=SPROCKET[2];b.at(0,SPROCKET[1],ZC,0,-PI/2,0);
  for(const o of[-.175,.130]){b.lathe([[o,0],[o,r*.9],[o+.045,r*.9],[o+.045,0]],33,STEEL);for(let i=0;i<TEETH;i++)b.at(o+.022,0,0,i/TEETH*6.283,0,0).box(0,r*.97,0,.045,.10,.065,.012,STEEL).pop()}
  b.lathe([[-.17,r*.66],[.17,r*.66],[.18,r*.6],[.12,r*.5],[.12,r*.34],[.185,r*.30],[.195,0]],26,GRN2);for(let i=0;i<10;i++){const a=i/10*6.283;b.at(.125,Math.cos(a)*r*.42,Math.sin(a)*r*.42).cyl(0,.018,.011,STEEL,6,.004).pop()}b.pop()}
function roller(b){b.at(0,RY,ZC,0,-PI/2,0);for(const o of[-.15,.045])b.lathe([[o,0],[o,RR-.006],[o+.006,RR],[o+.095,RR],[o+.10,RR-.006],[o+.10,0]],16,RUB);b.cyl(-.08,.17,.035,GRN2,10).pop()}
export const link=b=>{ // cast link with two ground bars, sprocket windows at the ends and one guide horn
  b.box(0,0,0,.112,.036,.372,.008,TRK);b.box(.028,-.031,0,.026,.030,.360,.007,TRK);b.box(-.034,-.028,0,.020,.024,.300,.006,TRK);
  for(const s of[-1,1])b.box(.070,0,s*.150,.070,.034,.040,.008,TRK);b.at(.070,0,-.20,0,-PI/2,0).lathe([[0,0],[0,.013],[.40,.013],[.40,0]],5,STEEL).pop();
  b.loft([[-.045,.014,-.026],[.045,.014,-.026],[.045,.014,.026],[-.045,.014,.026]],[[-.014,.092,-.010],[.014,.092,-.010],[.014,.092,.010],[-.014,.092,.010]],.005,TRK)};

// ---------- hull
const BACK=-3.30,CUT=-.95,WELL=-2.00,DECK=1.72,FLOOR=1.10,GAP=.66,IN=1.02;   // back plate, front of the troop space, front of the engine cover, deck, raised floor, half width of the way out and of the troop space
const SIDE=[[1.14,1.50],[1.40,1.50],[DECK,1.34]],both=S=>[...S,...S.map(([y,z])=>[y,-z]).reverse()];
const slope=.3285,gl=x=>1.23+(3.33-x)*.3478;                                   // the glacis: angle, and height at x
function hull(){
  const b=new Builder();
  // front half, solid: tub, sponsons and deck, then the long nose
  b.prism([[2.30,.45],[3.24,1.08],[3.24,1.15],[CUT,1.15],[CUT,.45]],-1.08,1.08,.018,GRN);
  rail(b,CUT,1.92,both(SIDE),.018,GRN);
  bar(b,1.92,both(SIDE),3.33,both([[1.115,1.30],[1.165,1.30],[1.23,1.25]]),.018,GRN);
  // back half: floor, walls, sponsons and deck round the troop space
  b.box((CUT+BACK)/2,.50,0,CUT-BACK,.10,2.16,.012,GRN2);
  for(const s of[-1,1]){mirror(b,s);
    rail(b,BACK,CUT,[[.50,IN],[1.16,IN],[1.16,1.08],[.50,1.08]],.008,GRN);
    rail(b,BACK,CUT,[[1.14,IN],...SIDE,[DECK,IN]],.018,GRN);
    rail(b,BACK,CUT,[[1.655,GAP],[1.655,IN+.02],[DECK,IN+.02],[DECK,GAP]],.008,GRN);
    b.box(BACK+.03,1.412,(GAP+IN)/2,.06,.656,IN-GAP+.02,.008,GRN);              // back plate beside the doors
    b.box(-2.28,1.745,GAP+.03,2.06,.07,.055,.008,GRN2);                        // hatch coaming
    b.pop()}
  b.box(-1.10,1.6875,0,.32,.065,GAP*2+.02,.008,GRN);b.box(-1.235,1.745,0,.05,.07,GAP*2+.12,.008,GRN2);
  b.prism([[BACK,.45],[BACK-.02,.60],[BACK-.02,1.09],[BACK+.05,1.09],[BACK+.05,.45]],-1.08,1.08,.010,GRN);
  // weld beads where the plates meet
  for(const s of[-1,1])for(const x of[1.92,CUT])b.tube([[x,1.16,s*1.500],[x,1.395,s*1.499],[x,DECK-.012,s*1.336]],.010,GRN,6);for(const x of[1.92,CUT])b.bar([x,DECK-.004,-1.33],[x,DECK-.004,1.33],.010,GRN);
  // turret ring
  b.post(.15,DECK-.01,0,1.09,.035,GRN2,56,.012);bolts(b,span(0,2*PI,33).slice(1).map(a=>[.15+1.066*Math.cos(a),DECK+.02,1.066*Math.sin(a)]));

  // ---- nose: trim vane folded on the glacis, wave board hinges, digging blade, tow hooks
  b.at(2.66,gl(2.66)+.030,0,0,0,-slope);
  b.box(.02,0,0,1.04,.030,1.94,.010,GRN);b.box(-.47,.022,0,.045,.022,1.90,.006,GRN2);b.box(.50,.022,0,.045,.022,1.90,.006,GRN2);
  for(const z of[-.72,-.24,.24,.72])b.box(.02,.022,z,.96,.018,.040,.006,GRN2);for(const z of[-.86,-.48,0,.48,.86]){b.at(.545,.005,z-.05,0,-PI/2,0).cyl(0,.10,.020,GRN2,10,.004).pop();b.box(-.525,.005,z,.05,.035,.07,.008,GRN2)}
  bolts(b,[-.36,.04,.40].flatMap(x=>[-.90,-.48,0,.48,.90].map(z=>[x,.012,z])));b.pop();
  b.loft([[2.44,.50,-1.0],[2.44,.50,1.0],[3.23,1.03,1.0],[3.23,1.03,-1.0]],[[2.47,.455,-1.0],[2.47,.455,1.0],[3.27,.99,1.0],[3.27,.99,-1.0]],.010,GRN2);
  for(const z of[-.80,-.30,.30,.80])b.at(2.86,.720,z,0,0,.590).box(0,0,0,.72,.045,.050,.008,GRN).pop();
  for(const s of[-1,1]){mirror(b,s);
    b.box(3.27,1.06,.62,.12,.14,.07,.012,GRN2);b.at(3.325,1.05,.62,PI/2,0,0).geo(new THREE.TorusGeometry(.048,.015,7,16),STEEL).pop();
    // bow machine gun: armoured blister at the front corner, ball and barrel
    b.loft([[2.74,gl(2.74)-.05,1.03],[3.23,gl(3.23)-.05,1.03],[3.23,gl(3.23)-.05,1.27],[2.74,gl(2.74)-.05,1.33]],[[2.80,gl(2.74)+.045,1.05],[3.10,gl(2.95)+.045,1.05],[3.10,gl(2.95)+.045,1.24],[2.80,gl(2.74)+.045,1.28]],.012,GRN);
    b.at(3.13,1.335,1.145).lathe([[-.05,.078],[.035,.078],[.045,.070],[.045,.055]],22,GRN2).geo(new THREE.SphereGeometry(.058,18,12).translate(.02,0,0),DARK)
      .lathe([[.06,.024],[.13,.022],[.135,.013],[.205,.013],[.207,.018],[.250,.018],[.250,.008]],12,GUNM).lathe([[.249,.008],[.20,.008],[.20,0]],10,HOLE).pop();
    bolts(b,[[2.84,1.445,1.09],[2.84,1.445,1.23],[3.03,1.428,1.09],[3.03,1.428,1.20]]);
    // headlights behind guards
    b.at(2.46,gl(2.46),1.17);b.box(.0,.05,0,.10,.12,.26,.012,GRN2);for(const z of[-.065,.065])b.at(.045,.065,z).lathe([[0,.056],[.05,.056],[.058,.050],[.040,.044]],18,DARK).lathe([[.041,.044],[.052,.022],[.055,0]],18,z<0?WHT:GLASS).pop();
    for(const z of[-.15,0,.15])b.tube([[-.10,.02,z],[-.08,.155,z],[.13,.150,z],[.18,-.04,z]],.009,GRN2,6);b.bar([.125,.150,-.15],[.125,.150,.15],.009,GRN2);b.bar([.165,.03,-.15],[.165,.03,.15],.009,GRN2);b.pop();
    // soldier's hatch beside the driver, its periscope
    b.post(1.50,DECK-.005,.80,.275,.035,GRN2,32,.010);b.post(1.50,DECK+.025,.80,.250,.030,GRN,32,.012);b.box(1.24,DECK+.045,.80,.10,.045,.16,.010,GRN2);b.tube([[1.42,DECK+.05,.73],[1.42,DECK+.09,.73],[1.42,DECK+.09,.87],[1.42,DECK+.05,.87]],.009,STEEL,6);
    b.at(1.80,DECK+.035,.80).box(0,0,0,.10,.09,.20,.010,GRN2).box(.049,.010,0,.012,.048,.155,.003,GLASS).pop();b.at(1.70,DECK+.025,1.09,0,-.8,0).box(0,0,0,.08,.07,.14,.010,GRN2).box(.039,.008,0,.010,.036,.105,.003,GLASS).pop();
    // mudguard front and flap
    b.loft([[1.90,1.148,1.44],[1.90,1.148,1.552],[3.31,1.148,1.552],[3.31,1.148,1.165]],[[1.90,1.170,1.44],[1.90,1.170,1.552],[3.31,1.170,1.552],[3.31,1.170,1.165]],.005,GRN2);b.box(3.30,1.03,1.36,.018,.25,.37,.004,RUB);b.box(-3.10,1.105,1.35,.38,.022,.38,.005,GRN2);b.box(BACK+.03,.90,1.35,.018,.40,.36,.004,RUB);
    b.loft([[2.93,1.10,1.165],[3.31,1.10,1.165],[3.31,1.10,1.19],[2.93,1.10,1.19]],[[2.93,1.17,1.165],[3.27,1.17,1.165],[3.27,1.17,1.19],[2.93,1.17,1.19]],.004,GRN2);
    // rubber side skirt, clamped along the sponson
    b.box(.135,1.110,1.545,6.33,.155,.012,.004,RUB);b.box(.135,1.175,1.5505,6.33,.030,.012,.004,GRN2);bolts(b,span(-2.92,3.22,20).map(x=>[x,1.175,1.556,PI/2,0]));
    // weld seams and edge strips on the upper side
    for(const x of[1.55,-.10,-1.75])b.box(x,1.275,1.501,.014,.22,.008,.002,GRN2);
    // firing ports with vision blocks above them
    for(const x of[-.62,-1.42]){b.at(x,1.29,1.50,0,-PI/2,0).lathe([[-.01,.085],[.020,.080],[.026,.072],[.026,.050],[.050,.045],[.055,.036],[.055,0]],22,GRN2).pop();bolts(b,[0,1,2,3,4,5].map(i=>[x+.066*Math.cos(i*1.047),1.29+.066*Math.sin(i*1.047),1.524,PI/2,0]),STEEL);
      b.at(x,1.52,1.437,-.4636,0,0).box(0,0,0,.20,.10,.07,.010,GRN2).box(0,.005,.034,.145,.050,.012,.003,GLASS).pop()}
    // suspension arms, dampers, bump stops, roller brackets
    for(const x of WX)b.at(x+.15,.505,1.115,0,0,.62).box(0,0,0,.40,.11,.07,.025,GRN2).pop();
    for(const x of[WX[0],WX[1],WX[5]]){b.bar([x+.02,.50,1.135],[x-.28,.98,1.115],.030,GRN2,10);b.post(x-.28,.93,1.12,.045,.08,GRN2,12)}
    for(const x of ROLL)b.at(x,RY,1.06,0,-PI/2,0).cyl(0,.17,.042,GRN2,12).pop();
    b.at(IDLER[0],IDLER[1],1.05,0,-PI/2,0).cyl(0,.16,.095,GRN2,20).pop();b.at(SPROCKET[0],SPROCKET[1],1.05,0,-PI/2,0).cyl(0,.14,.150,GRN2,24).pop();
    // lifting eyes
    for(const[x,y,z]of[[1.86,1.72,1.22],[-3.18,1.74,1.22]])b.at(x,y,z).geo(new THREE.TorusGeometry(.042,.013,7,14),GRN2).pop();
    // back: tail lights, water-jet outlets with their hinged covers, tow hooks
    b.box(BACK-.03,1.46,1.18,.07,.10,.16,.010,GRN2);b.box(BACK-.067,1.475,1.18,.014,.05,.12,.004,RED);b.box(BACK-.045,1.30,1.18,.05,.04,.05,.006,DARK);
    b.at(BACK-.02,.80,.76).lathe([[.05,.170],[-.05,.170],[-.065,.158],[-.065,.140],[.02,.130]].reverse(),30,GRN2).lathe([[-.015,0],[-.015,.134]],30,HOLE).pop();
    for(const a of span(0,PI*5/3,6))b.at(BACK-.030,.80,.76,a,0,0).box(0,.085,0,.012,.10,.012,.003,GRN2).pop();b.at(BACK-.035,.80,.76).cyl(-.02,.0,.035,GRN2,14,.004).pop();
    b.at(BACK-.055,.985,.76,0,0,-.95).box(0,.075,0,.022,.17,.34,.008,GRN).box(-.014,.075,0,.014,.13,.03,.004,GRN2).pop();b.at(BACK-.055,.985,.58,0,-PI/2,0).cyl(0,.36,.014,GRN2,10,.003).pop();
    b.box(BACK-.055,.60,.52,.10,.12,.06,.012,GRN2);b.at(BACK-.10,.585,.52,PI/2,0,0).geo(new THREE.TorusGeometry(.045,.014,7,16),STEEL).pop();
    bolts(b,[.52,.68,.84,1.00].flatMap(y=>[[BACK-.02,y,1.03,0,PI/2]]));
    b.pop()}
  // driver's hatch in the middle, three periscopes in front of it
  b.post(1.50,DECK-.005,0,.300,.040,GRN2,36,.010);b.post(1.50,DECK+.030,0,.270,.035,GRN,36,.014);b.post(1.50,DECK+.060,0,.10,.016,GRN2,20,.005);
  b.at(1.86,DECK+.04,0).box(0,0,0,.11,.10,.26,.010,GRN2).box(.054,.012,0,.012,.055,.21,.003,GLASS).pop();for(const s of[-1,1])b.at(1.80,DECK+.035,s*.28,0,-s*.5,0).box(0,0,0,.09,.085,.17,.010,GRN2).box(.044,.010,0,.012,.045,.13,.003,GLASS).pop();
  b.tube([[1.72,DECK+.02,.46],[1.90,DECK+.02,.50],[2.03,gl(2.0)+.02,.70],[2.30,gl(2.3)+.015,1.03],[2.41,gl(2.41)+.04,1.12]],.010,DARK,6,20);

  // ---- deck: louvres on the right, then on the left a shorter set, the snorkel and a tool box
  const louvre=(x0,x1,z0,z1,n)=>{const c=(x0+x1)/2,z=(z0+z1)/2;b.box(c,DECK+.004,z,x1-x0,.012,z1-z0,.002,HOLE);for(const x of span(x0+.03,x1-.03,n))b.at(x,DECK+.022,z,0,0,.6).box(0,0,0,.045,.007,z1-z0,.002,GRN2).pop();
    for(const q of[z0,z1])b.box(c,DECK+.018,q,x1-x0+.05,.045,.028,.006,GRN);for(const x of[x0,x1])b.box(x,DECK+.018,z,.028,.045,z1-z0,.006,GRN);bolts(b,[x0,(x0+x1)/2,x1].flatMap(x=>[z0,z1].map(q=>[x,DECK+.040,q])))};
  louvre(-2.28,-1.52,.80,1.26,13);louvre(-3.16,-2.40,.80,1.26,13);louvre(-3.16,-2.52,-1.02,-.79,11);
  b.at(-3.14,DECK+.085,-1.19,0,0,0).lathe([[0,0],[0,.066],[.015,.074],[.92,.074],[.93,.066],[1.62,.066],[1.63,.074],[1.76,.074],[1.78,.060],[1.78,0]],22,GRN2).pop();for(const x of[-2.95,-2.15,-1.60])b.at(x,DECK+.085,-1.19).lathe([[0,.074],[0,.083],[.04,.083],[.04,.074]],22,DARK).pop().box(x+.02,DECK+.012,-1.19,.05,.04,.12,.006,GRN2);
  b.box(-1.92,DECK+.075,-.92,.92,.13,.24,.014,GRN);b.box(-1.92,DECK+.146,-.92,.94,.016,.26,.005,GRN2);for(const x of[-2.2,-1.64])b.box(x,DECK+.10,-.785,.05,.07,.018,.005,STEEL);
  // exhaust through the left side
  b.box(-2.45,1.275,-1.505,.64,.19,.05,.012,GRN2);b.box(-2.45,1.275,-1.528,.56,.13,.012,.002,HOLE);for(const x of span(-2.70,-2.20,9))b.at(x,1.275,-1.538,0,.6,0).box(0,0,0,.055,.13,.008,.002,DARK).pop();
  // tools on the right side, tow cable down the left, spare links
  b.at(.72,1.555,1.445,-.4636,0,0);b.bar([-.62,0,0],[.40,0,0],.016,CANV,8);b.loft([[.40,-.07,-.006],[.40,.07,-.006],[.62,.060,-.004],[.66,0,-.004],[.62,-.060,-.004]],[[.40,-.07,.012],[.40,.07,.012],[.62,.060,.004],[.66,0,.004],[.62,-.060,.004]],.003,DARK);for(const x of[-.45,.25])b.box(x,0,0,.04,.06,.045,.006,DARK);b.pop();
  b.at(.62,1.275,1.522);b.bar([-.50,0,0],[.42,0,0],.017,CANV,8);b.box(.44,0,0,.05,.30,.035,.010,STEEL);for(const x of[-.38,.20])b.box(x,0,-.006,.04,.06,.045,.006,DARK);b.pop();
  b.tube([[1.75,1.27,-1.522],[1.0,1.255,-1.522],[.2,1.262,-1.522],[-.35,1.25,-1.522]],.014,STEEL,8,30);b.tube([[1.75,1.33,-1.522],[1.0,1.335,-1.522],[.2,1.325,-1.522],[-.35,1.33,-1.522]],.014,STEEL,8,30);b.tube([[1.75,1.27,-1.522],[1.83,1.30,-1.522],[1.75,1.33,-1.522]],.014,STEEL,8,10);
  for(const y of[1.25,1.33])b.at(-.40,y,-1.522).geo(new THREE.TorusGeometry(.042,.013,7,14),STEEL).pop();for(const x of[1.5,.75,0])b.box(x,1.295,-1.510,.045,.13,.050,.006,DARK);
  for(let i=0;i<3;i++)b.at(1.02-i*.155,1.545,-1.448,PI/2-.4636,0,0,.95).push(new THREE.Matrix4().makeRotationY(PI/2)).box(0,0,0,.36,.036,.135,.008,TRK).box(0,.030,.03,.35,.028,.026,.006,TRK).box(0,.030,-.035,.30,.022,.020,.006,TRK).pop().pop();b.box(.865,1.61,-1.425,.52,.018,.05,.005,DARK);b.box(.865,1.475,-1.492,.52,.018,.05,.005,DARK);
  // step plate over the rear hook, fixed treads
  b.box(BACK-.06,1.085,0,.10,.030,1.10,.006,GRN2);for(const z of span(-.5,.5,11))b.box(BACK-.06,1.103,z,.09,.010,.022,.002,STEEL);
  for(const z of[-.43,.43])b.box(BACK-.045,.655,z,.06,.07,.05,.008,GRN2);
  b.at(BACK-.04,1.63,.86).box(0,0,0,.035,.05,.20,.006,GRN2).pop();handle(b.at(BACK,1.52,.84,0,-PI/2,0),0,0,0,.22);b.pop();handle(b.at(BACK,1.52,-.84,0,-PI/2,0),0,0,0,.22);b.pop();
  return b.geometry()}

// ---------- what you see through the open doors and hatches: a low well with six seats, then the raised floor over the engine
function seat(b){ // canvas on a tube frame, facing +x from the origin at floor level. .44 wide
  for(const z of[-.20,.20])b.tube([[.36,.02,z],[.38,.36,z],[.02,.36,z],[-.02,.92,z]],.014,GRN2,6);b.bar([.38,.36,-.20],[.38,.36,.20],.014,GRN2);b.bar([-.02,.92,-.20],[-.02,.92,.20],.014,GRN2);b.bar([.36,.02,-.20],[.36,.02,.20],.011,GRN2);
  b.box(.20,.385,0,.36,.065,.41,.026,CAN2);b.at(.02,.69,0,0,0,.07).box(0,0,0,.055,.42,.40,.022,CAN2).pop();
  b.tube([[.05,.91,-.13],[.075,.70,-.12],[.09,.47,-.10],[.22,.424,-.05]],.012,STRAP,5,14);b.tube([[.05,.91,.13],[.075,.70,.12],[.09,.47,.10],[.22,.424,.05]],.012,STRAP,5,14);b.box(.23,.428,0,.06,.018,.09,.005,STEEL)}
function inside(){
  const b=new Builder(),Y=.55;
  b.box((WELL+CUT)/2,Y+.006,0,CUT-WELL,.020,IN*2,.003,PANEL);for(const x of span(-1.92,-1.44,7))b.box(x,Y+.022,0,.018,.012,1.0,.003,STEEL);
  // bulkhead to the turret, lining on walls and roof with ribs
  b.box(CUT-.012,1.10,0,.024,1.10,IN*2,.004,PANEL);for(const z of[-.98,-.49,0,.49,.98])b.box(CUT-.030,1.10,z,.022,1.08,.035,.005,GRN2);
  b.box(CUT-.035,1.56,0,.03,.09,1.80,.008,GRN2);
  for(const s of[-1,1]){mirror(b,s);
    b.box((BACK+CUT)/2+.03,1.38,IN-.008,CUT-BACK-.06,.54,.016,.004,PANEL);b.box((WELL+CUT)/2,.84,IN-.008,CUT-WELL,.58,.016,.004,PANEL);
    for(const x of[-1.35,-1.98,-2.64,-3.20])b.box(x,1.38,IN-.028,.040,.54,.030,.006,GRN2);b.box((BACK+CUT)/2+.03,1.646,(GAP+IN)/2,CUT-BACK-.06,.014,IN-GAP,.003,PANEL);
    // wiring, dome lights, extinguisher and boxes on the shelf beside the way out
    b.tube([[-1.02,1.60,.985],[-1.6,1.615,.985],[-2.3,1.60,.985],[-3.18,1.61,.985]],.011,DARK,6,16);b.tube([[-1.02,1.57,.985],[-1.8,1.58,.985],[-3.18,1.575,.985]],.008,STRAP,6,12);
    b.at(-1.46,1.632,.84,PI,0,0).post(0,0,0,.055,.030,DARK,16,.005).post(0,.026,0,.042,.012,WHT,16,.005).pop();
    b.box(-2.31,FLOOR+.125,.865,.54,.23,.27,.012,OLV);b.box(-2.31,FLOOR+.246,.865,.56,.020,.29,.006,GRN2);for(const x of[-2.46,-2.16])b.box(x,FLOOR+.19,.725,.04,.07,.014,.004,STEEL);
    b.box(-2.88,FLOOR+.095,.865,.42,.17,.27,.012,GRN2);b.bag(-2.88,FLOOR+.27,.86,.44,.19,.27,s>0?CAN2:BAG,3+s,18);for(const x of[-2.98,-2.78])b.tube([[x,FLOOR+.10,.722],[x,FLOOR+.27,.715],[x,FLOOR+.375,.86],[x,FLOOR+.27,.995]],.007,STRAP,5,12);
    // side seat facing in, firing port and rifle clip above it
    b.at(-1.77,Y,.94,0,PI/2,0);seat(b);b.pop();
    b.at(-1.62,1.33,IN-.02,0,PI/2,0).lathe([[0,.075],[.03,.070],[.045,.045],[.045,0]],18,GRN2).pop();b.box(-1.24,1.50,IN-.03,.16,.10,.05,.008,DARK);
    b.pop()}
  for(const z of[-.72,-.24,.24,.72])seat(b.at(CUT-.10,Y,z,0,PI,0)),b.pop();
  // engine cover: a step up, then the raised floor with treads and lift-out panels
  b.box((BACK+WELL)/2+.03,(Y+FLOOR)/2,0,WELL-BACK-.06,FLOOR-Y,IN*2,.014,PANEL);
  b.box(WELL+.055,.82,0,.11,.030,.92,.006,GRN2);for(const z of[-.40,.40])b.box(WELL+.045,.77,z,.09,.09,.022,.005,GRN2);for(const z of span(-.42,.42,10))b.box(WELL+.055,.838,z,.09,.010,.020,.002,STEEL);
  for(const x of[-2.33,-2.95])b.box(x,FLOOR+.006,0,.58,.016,1.22,.006,GRN2);for(const x of span(-3.16,-2.10,14))for(const z of[-.30,.30])b.box(x,FLOOR+.018,z,.018,.010,.48,.002,STEEL);bolts(b,[-2.58,-2.08,-3.20,-2.70].flatMap(x=>[-.585,.585].map(z=>[x,FLOOR+.012,z])),STEEL);
  for(const x of[-2.33,-2.95])b.box(x,FLOOR+.020,0,.10,.010,.05,.003,HOLE);
  bolts(b,span(-.95,.95,9).map(z=>[WELL,1.03,z,0,-PI/2]),STEEL);b.box(WELL+.012,.66,.70,.02,.14,.32,.004,DARK);b.box(WELL+.012,.66,-.70,.02,.14,.32,.004,DARK);
  // kit: ammunition boxes under the seats, water can, extinguisher, rolled blankets on the bulkhead rail
  for(const z of[-.72,.72]){b.box(-1.21,Y+.115,z,.26,.20,.36,.010,OLV);b.box(-1.21,Y+.222,z,.27,.014,.37,.004,GRN2)}b.box(-1.21,Y+.10,0,.26,.17,.32,.010,GRN2);b.box(-1.345,Y+.12,0,.012,.05,.10,.003,STEEL);
  b.at(-2.05,1.18,-.92,0,0,0).post(0,0,0,.055,.34,RED,16,.02).post(0,.34,0,.022,.06,DARK,10).pop();b.box(-2.05,1.33,-.985,.03,.05,.05,.004,DARK);
  b.at(-2.05,1.12,.90).box(0,.17,0,.10,.34,.20,.020,OLV).box(0,.355,0,.03,.03,.14,.008,OLV).pop();
  return b.geometry()}

// doors: panel, rim, latch and hinges. Modelled shut, right side; s mirrors
const DX=BACK-.035,DH=[BACK-.045,GAP+.005];
function door(s){const b=new Builder();mirror(b,s);
  b.box(DX,1.435,GAP/2+.002,.055,.655,GAP-.010,.012,GRN);b.box(DX-.032,1.435,GAP/2,.014,.52,GAP-.13,.006,GRN2);
  b.box(DX+.033,1.435,GAP/2,.016,.56,GAP-.10,.006,PANEL);b.box(DX+.042,1.30,GAP/2,.016,.030,GAP-.16,.005,GRN2);b.box(DX+.042,1.60,GAP/2,.016,.030,GAP-.16,.005,GRN2);
  for(const y of[1.24,1.63]){b.post(DH[0]-.012,y-.05,DH[1],.022,.10,GRN2,14,.004);b.box(DX-.034,y,GAP-.11,.018,.045,.20,.005,GRN2);bolts(b,[.50,.58].map(z=>[DX-.043,y,z,0,PI/2]))}
  b.at(DX-.036,1.43,.10).box(0,0,0,.018,.09,.05,.005,GRN2).box(-.020,-.02,.05,.018,.022,.15,.006,STEEL).pop();b.tube([[DX+.04,1.40,.12],[DX+.085,1.40,.12],[DX+.085,1.40,.28],[DX+.04,1.40,.28]],.010,STEEL,6);
  if(s<0){b.at(DX-.036,1.46,.33,0,PI,0).lathe([[0,.078],[.014,.072],[.018,.050],[.040,.042],[.044,0]],20,GRN2).pop();b.box(DX-.045,1.62,.33,.045,.055,.15,.008,GRN2);b.box(DX-.068,1.62,.33,.008,.034,.11,.002,GLASS)}
  else{b.box(DX-.050,1.47,.36,.040,.22,.24,.010,OLV);b.box(DX-.072,1.53,.36,.010,.03,.22,.003,STRAP)}
  bolts(b,[1.15,1.72].flatMap(y=>span(.05,.60,5).map(z=>[DX-.027,y,z,0,PI/2])));b.pop();return b.geometry()}
// roof hatch: hinged along its outer edge, so the two stand up as walls beside the way out
const HY=1.792,HZ=GAP+.045,HX=[-1.215,BACK-.055];
function roofHatch(s){const b=new Builder(),c=(HX[0]+HX[1])/2,L=HX[0]-HX[1];mirror(b,s);
  b.box(c,HY+.012,HZ/2+.002,L,.045,HZ-.008,.012,GRN);b.box(c,HY-.014,HZ/2-.01,L-.12,.016,HZ-.16,.005,PANEL);for(const x of span(HX[1]+.25,HX[0]-.25,4))b.box(x,HY-.026,HZ/2-.01,.035,.014,HZ-.18,.004,GRN2);
  for(const x of span(HX[1]+.22,HX[0]-.22,4)){b.at(x-.07,HY+.012,HZ).cyl(0,.14,.024,GRN2,12,.004).pop();b.box(x,HY+.038,HZ-.10,.09,.014,.17,.005,GRN2);bolts(b,[-.028,.028].map(d=>[x+d,HY+.043,HZ-.15]))}
  // small round firing hatch with its own periscope, stiffening ribs
  b.post(-1.72,HY+.030,.35,.215,.020,GRN2,32,.006);b.post(-1.72,HY+.046,.35,.190,.024,GRN,32,.010);b.tube([[-1.80,HY+.065,.29],[-1.80,HY+.105,.29],[-1.80,HY+.105,.41],[-1.80,HY+.065,.41]],.009,STEEL,6);b.box(-1.95,HY+.055,.35,.08,.035,.12,.008,GRN2);
  b.at(-2.20,HY+.060,.35,0,PI,0).box(0,0,0,.09,.075,.17,.010,GRN2).box(.044,.008,0,.012,.040,.13,.003,GLASS).pop();
  for(const x of[-2.45,-2.98])b.box(x,HY+.038,.33,.045,.016,.50,.005,GRN2);b.box(-2.715,HY+.038,.085,.50,.016,.040,.005,GRN2);b.tube([[-2.62,HY+.03,.12],[-2.62,HY+.075,.12],[-2.80,HY+.075,.12],[-2.80,HY+.03,.12]],.009,STEEL,6);
  b.tube([[-1.60,HY-.02,.15],[-1.60,HY-.075,.15],[-1.80,HY-.075,.15],[-1.80,HY-.02,.15]],.010,STEEL,6);bolts(b,span(HX[1]+.10,HX[0]-.10,8).map(x=>[x,HY+.032,.028]));b.pop();return b.geometry()}
// folding steps, stowed flat against the back plate
const STEP=[BACK-.055,.655];
function steps(){const b=new Builder(),[x,y]=STEP;for(const z of[-.36,.36])b.box(x,y+.20,z,.030,.42,.026,.006,GRN2);for(const h of[.20,.39]){b.box(x-.002,y+h,0,.050,.040,.74,.006,GRN2);for(const z of span(-.30,.30,7))b.box(x+.002,y+h+.020,z,.040,.010,.020,.002,STEEL)}
  b.at(x,y,-.44,0,-PI/2,0).cyl(0,.88,.014,STEEL,10,.003).pop();return b.geometry()}

// ---------- turret, measured from its ring
const RO=2.30;
function turret(){
  const b=new Builder();
  b.at(0,0,0,0,0,PI/2).lathe([[1.745,.98],[1.76,1.035],[1.86,1.045],[1.90,1.03],[2.02,.972],[2.14,.905],[2.21,.862],[2.255,.825],[2.285,.785],[2.296,.752],[RO,.725],[RO,0]],72,GRN).pop();
  // bolted armour over the front: two curved rows either side of the gun
  const R=y=>1.045-(y-1.86)*.50,arc=(a0,a1,y0,y1,t)=>{const P=(a,y,o)=>[(R(y)+o)*Math.cos(a),y,(R(y)+o)*Math.sin(a)],n=3,m=span(a0,a1,n+1);for(let i=0;i<n;i++){const u=m[i]+(i?0:.004),v=m[i+1]-(i<n-1?0:.004);b.loft([P(u,y0,-.03),P(v,y0,-.03),P(v,y1,-.03),P(u,y1,-.03)],[P(u,y0,t),P(v,y0,t),P(v,y1,t),P(u,y1,t)],.006,GRN)}
    for(const a of[a0+.05,a1-.05]){const q=P(a,(y0+y1)/2,t);b.at(...q,0,-a,0).at(0,0,0,0,0,-PI/2+.46).post(0,-.004,0,.015,.014,GRN2,6,.003).pop().pop()}};
  for(const s of[-1,1]){mirror(b,s);for(const[a,c]of[[.44,.80],[.82,1.18],[1.20,1.56]]){arc(a,c,1.80,1.985,.042);arc(a,c,2.00,2.165,.036)}
    // cheek beside the gun drum
    b.loft([[.72,1.77,.365],[1.10,1.77,.365],[.965,1.77,.52],[.72,1.77,.60]],[[.62,2.27,.365],[.90,2.24,.365],[.80,2.24,.46],[.62,2.27,.50]],.014,GRN);
    // three smoke launchers a side
    b.at(.50,2.045,.93,0,-.62,0);b.box(-.05,-.015,0,.06,.13,.40,.010,GRN2);for(const z of[-.13,0,.13])b.at(-.02,0,z,0,-z*.9,.50).lathe([[0,0],[0,.045],[.19,.045],[.195,.040],[.195,.035],[.05,.035],[.05,0]],18,GRN2,[GRN2,GRN2,GRN2,GRN2,HOLE,HOLE]).lathe([[.03,.045],[.03,.050],[.05,.050],[.05,.045]],18,DARK).pop();b.pop();
    for(const[x,z]of[[.50,.56],[-.62,.52]])b.at(x,RO-.015,z,0,.6,0).geo(new THREE.TorusGeometry(.042,.013,7,14),GRN2).pop();
    b.pop()}
  // gun slot: dark behind the drum
  b.box(.70,2.02,0,.14,.44,.72,.006,DARK);
  // commander, right: hatch, vision blocks, sight with its searchlight
  const hatch=(x,z,r)=>{b.post(x,RO-.01,z,r+.05,.045,GRN2,36,.010);b.post(x,RO+.028,z,r,.040,GRN,36,.016);b.box(x-r-.02,RO+.045,z,.10,.045,.20,.010,GRN2);b.tube([[x+.06,RO+.06,z-.07],[x+.06,RO+.10,z-.07],[x+.06,RO+.10,z+.07],[x+.06,RO+.06,z+.07]],.009,STEEL,6)};
  hatch(-.18,.38,.235);hatch(-.18,-.38,.225);
  for(const a of[-1.15,-.55,.75,1.35])b.at(-.18+Math.cos(a)*.315,RO+.045,.38+Math.sin(a)*.315,0,-a,0).box(0,0,0,.070,.085,.15,.010,GRN2).box(.034,.012,0,.012,.045,.115,.003,GLASS).pop();
  for(const a of[-.9,.1,.9])b.at(-.18+Math.cos(a)*.305,RO+.045,-.38+Math.sin(a)*.305,0,-a,0).box(0,0,0,.070,.085,.15,.010,GRN2).box(.034,.012,0,.012,.045,.115,.003,GLASS).pop();
  b.at(.24,RO,.40);b.post(0,-.02,0,.115,.05,GRN2,26);b.loft([[-.10,.02,-.10],[.12,.02,-.10],[.12,.02,.10],[-.10,.02,.10]],[[-.09,.25,-.09],[.07,.25,-.09],[.07,.25,.09],[-.09,.25,.09]],.014,GRN);b.at(.103,.145,0,0,0,.215).box(0,0,0,.016,.15,.145,.005,DARK).box(.007,0,0,.010,.11,.11,.003,OPT).pop();b.box(.01,.262,0,.24,.014,.21,.004,GRN2);b.box(-.105,.13,0,.022,.12,.11,.005,GRN2);bolts(b,[-.04,.04].flatMap(z=>[.09,.17].map(y=>[-.115,y,z,0,PI/2])));
    b.at(.02,.155,.20).lathe([[-.10,0],[-.10,.045],[-.07,.082],[.07,.092],[.085,.092],[.090,.084],[.075,.078]],26,GRN2).lathe([[.076,.078],[.083,.04],[.086,0]],26,GLASS).box(0,-.08,0,.05,.13,.035,.006,GRN2).pop();b.tube([[-.08,.15,.20],[-.13,.12,.24],[-.10,.04,.27],[-.05,-.02,.275]],.010,DARK,6,12);b.pop();
  // gunner, left: main sight in its armoured box with open doors, small day sight behind, searchlight beside the gun
  b.at(.34,0,-.36);b.loft([[-.19,RO-.02,-.19],[.22,RO-.05,-.19],[.22,RO-.05,.15],[-.19,RO-.02,.15]],[[-.17,RO+.27,-.17],[.15,RO+.27,-.17],[.15,RO+.27,.13],[-.17,RO+.27,.13]],.014,GRN);b.at(.190,RO+.12,-.02,0,0,.21).box(0,0,0,.016,.21,.25,.006,DARK).box(.008,.01,.058,.012,.14,.10,.003,OPT).box(.008,.01,-.066,.012,.14,.10,.003,GLASS).pop();
    b.box(-.005,RO+.282,-.02,.38,.014,.35,.005,GRN2);bolts(b,[-.13,.11].flatMap(x=>[-.14,.10].map(z=>[x,RO+.288,z])));for(const z of[-.20,.16])b.at(.27,RO+.12,z,0,z<0?.35:-.35,0).box(0,0,0,.14,.21,.012,.004,GRN).pop();
    b.box(-.188,RO+.13,-.02,.022,.16,.20,.006,GRN2);bolts(b,[-.08,.08].flatMap(z=>[.075,.185].map(y=>[-.199,RO+y,-.02+z,0,PI/2])));b.tube([[-.18,RO+.10,.07],[-.22,RO+.09,.11],[-.24,RO+.04,.15],[-.25,RO-.01,.17]],.011,DARK,6,12);b.pop();
  b.at(.78,2.235,-.60,0,.0,0).box(-.06,-.05,0,.16,.10,.07,.010,GRN2).lathe([[-.10,0],[-.10,.05],[-.06,.095],[.07,.105],[.085,.105],[.090,.096],[.075,.090]],28,GRN2).lathe([[.076,.090],[.084,.045],[.087,0]],28,GLASS).pop();
  // loading hatch and vent between the crew, roof seams, wind sensor, aerials
  b.box(-.50,RO+.006,0,.26,.024,.34,.008,GRN2);bolts(b,[-.60,-.40].flatMap(x=>[-.13,.13].map(z=>[x,RO+.016,z])));b.post(.20,RO-.01,.02,.075,.055,GRN2,22,.012);b.post(.20,RO+.045,.02,.095,.018,GRN,22,.006);
  b.post(-.60,RO-.01,.30,.018,.32,GRN2,10);b.post(-.60,RO+.30,.30,.034,.075,DARK,14);
  for(const z of[-.36,.36]){b.post(-.80,2.20,z*1.35,.042,.10,DARK,16);b.post(-.80,2.30,z*1.35,.024,.13,RUB,12);b.tube([[-.80,2.42,z*1.35],[-.84,3.1,z*1.37],[-.95,3.9,z*1.40],[-1.06,4.35,z*1.42]],.0065,DARK,5,16)}
  // stowage rail round the back with bed rolls, a tarpaulin and an ammunition box
  const ring=(r,y,m=.010)=>b.tube(span(1.95,4.333,13).map(a=>[Math.cos(a)*r,y,Math.sin(a)*r]),m,GRN2,6,30);ring(1.17,1.86);ring(1.17,2.00);ring(1.17,2.13);
  for(const a of span(1.95,4.333,8)){const c=Math.cos(a),q=Math.sin(a);b.bar([c*1.17,1.85,q*1.17],[c*1.17,2.14,q*1.17],.010,GRN2);b.bar([c*1.02,1.87,q*1.02],[c*1.17,1.86,q*1.17],.010,GRN2);b.bar([c*.90,2.13,q*.90],[c*1.17,2.13,q*1.17],.010,GRN2)}
  for(const[a,l,m,n]of[[2.32,.46,BAG,2],[2.80,.42,CAN2,5],[3.50,.50,CAN2,7],[3.98,.44,BAG,4]]){b.at(Math.cos(a)*1.07,2.03,Math.sin(a)*1.07,0,-a,0).bag(0,0,0,.19,.24,l,m,n,20);for(const z of[-.11,.11])b.tube([[-.10,.05,z],[-.05,.13,z],[.05,.13,z],[.10,.05,z],[.10,-.06,z]],.008,STRAP,5,14);b.pop()}
  b.at(-1.065,2.01,0).box(0,0,0,.16,.22,.30,.010,GRN2).box(0,.115,0,.17,.016,.31,.004,GRN).box(-.085,.05,0,.012,.05,.06,.003,STEEL).pop();
  return b.geometry()}

// ---------- the three guns in one drum. Pivot at the trunnion, barrels along x
const PIVOT=[.78,1.985],MUZZLE=2.79;
function gun(){
  const b=new Builder();
  b.at(0,0,-.355,0,-PI/2,0).lathe([[0,0],[0,.235],[.015,.250],[.695,.250],[.710,.235],[.710,0]],44,GRN).pop();
  for(const z of[-.30,.30])b.at(0,0,z,0,-PI/2,0).lathe([[-.012,.250],[-.012,.257],[.012,.257],[.012,.250]],44,GRN2).pop();
  b.loft([[.14,-.165,-.27],[.14,-.165,.27],[.14,.165,.27],[.14,.165,-.27]],[[.40,-.110,-.215],[.40,-.110,.235],[.40,.115,.235],[.40,.115,-.215]],.020,GRN);bolts(b,[-.22,-.08,.08,.24].flatMap(z=>[-.118,.120].map(y=>[.38,y,z*.88+.01])));
  // 100 mm gun: sleeve, slim barrel, thicker muzzle
  b.at(.38,0,0).lathe([[0,.110],[.05,.108],[.07,.094],[.34,.088],[.35,.080],[.36,.073],[1.10,.070],[1.105,.077],[1.14,.077],[1.145,.069],[2.10,.066],[2.12,.070],[2.40,.070],[MUZZLE-.38,.066],[MUZZLE-.38,.050]],34,GRN2).lathe([[MUZZLE-.38,.050],[1.9,.049],[1.9,0]],28,HOLE).pop();
  for(const x of[.47,.62])b.at(x,0,0).lathe([[0,.088],[0,.100],[.022,.100],[.022,.088]],28,STRAP).pop();
  // 30 mm gun on the right: long thin barrel, held to the big one by a bracket. It ends short of the big gun's muzzle
  b.at(.38,.012,.165).lathe([[0,.052],[.18,.050],[.19,.036],[.52,.034],[.53,.026],[1.55,.022],[2.12,.020],[2.13,.031],[2.29,.031],[2.295,.026],[2.295,.015]],20,GUNM).lathe([[2.295,.015],[2.20,.015],[2.20,0]],16,HOLE).pop();
  for(const x of[2.545,2.60])for(const s of[-1,1])b.box(x,.012,.165+s*.029,.020,.022,.006,.001,HOLE);
  for(const x of[1.28,2.08]){b.at(x,0,0).lathe([[0,.066],[0,.082],[.045,.082],[.045,.066]],28,GRN2).pop();b.at(x,.012,.165).lathe([[0,.020],[0,.038],[.045,.038],[.045,.020]],18,GRN2).pop();b.box(x+.022,.006,.110,.036,.034,.050,.006,GRN2);b.at(x+.022,.082,0).post(0,-.004,0,.012,.020,STEEL,6,.003).pop()}
  // 7.62 mm machine gun on the left
  b.at(.38,.012,-.150).lathe([[0,.040],[.10,.038],[.11,.024],[.28,.022],[.285,.014],[.40,.014],[.402,.021],[.470,.021],[.470,.008]],16,GUNM).lathe([[.470,.008],[.42,.008],[.42,0]],12,HOLE).pop();
  // laser rangefinder on top of the barrel
  b.box(.60,.175,0,.30,.13,.17,.014,GRN);b.box(.60,.244,0,.31,.012,.18,.004,GRN2);b.at(.752,.178,0).box(0,0,0,.014,.095,.135,.005,DARK).box(.006,.0,.030,.010,.060,.050,.003,OPT).box(.006,0,-.035,.010,.045,.040,.003,GLASS).pop();for(const x of[.50,.70])b.box(x,.10,0,.05,.05,.10,.006,GRN2);bolts(b,[.49,.71].flatMap(x=>[-.065,.065].map(z=>[x,.250,z])));b.tube([[.45,.17,.04],[.38,.17,.05],[.33,.15,.06],[.30,.12,.07]],.010,DARK,6,12);
  return b.geometry()}

export function build(){
  const mat=coatMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},moving=[];
  // a part on a hinge at p, modelled where it sits when shut
  const hinge=(g,name,p,axis,limits,moves)=>{const n=new THREE.Group(),m=mk(g,name+'_mesh');n.name=name;n.position.set(...p);m.position.set(...p.map(v=>-v));n.add(m);root.add(n);moving.push({node:n,name,axis,limits,moves});return n};
  const T=new THREE.Group(),G=new THREE.Group(),gg=gun();T.name='turret';G.name='gun';T.position.set(.15,0,0);T.add(mk(turret(),'turret_mesh'));
  G.position.set(...PIVOT,0);gg.translate(0,PIVOT[1],0);const gm=mk(gg,'gun_mesh');gm.position.y=-PIVOT[1];G.add(gm);T.add(G);root.add(mk(hull(),'hull'),mk(inside(),'interior'),T);
  for(const s of[1,-1]){const side=s>0?'right':'left',d=100*s,h=96*s;
    // the roof hatches lift first, then the doors swing out from under their lip
    hinge(roofHatch(s),'roof_hatch_'+side,[0,HY,s*HZ],[1,0,0],s>0?[0,h]:[h,0],{doors:[[0,0],[.65,h],[1,h]]});
    hinge(door(s),'rear_door_'+side,[DH[0],0,s*DH[1]],[0,1,0],s>0?[0,d]:[d,0],{doors:[[0,0],[.25,0],[1,d]]})}
  hinge(steps(),'rear_steps',[...STEP,0],[0,0,1],[0,152],{doors:[[0,0],[.35,0],[1,152]]});
  const running=new RunningGear(root,mat,ZC),shape=f=>{const b=new Builder();f(b);return b.geometry()},road=shape(wheel),top=shape(roller);
  const loop=trackLoop([IDLER,SPROCKET,...WX.map(x=>[x,WY,WR])],{gap:.036,pitch:.150,sag:.020,sagAbove:.95,sagWithin:2.6});
  WX.forEach((x,i)=>running.wheel(road,'road_wheel_'+(i+1),x,WY,WR));ROLL.forEach((x,i)=>running.wheel(top,'return_roller_'+(i+1),x,RY,RR));running.wheel(shape(idler),'idler',...IDLER);
  running.wheel(shape(sprocket),'sprocket',SPROCKET[0],SPROCKET[1],TEETH*loop.pitch/(2*PI));running.track(trackGeometry(new Builder(),loop,ZC,link),loop.pitch);
  // white tactical number high on the hull sides
  const num=(g,w,h)=>{g.fillStyle='#c4c1ae';g.font=`700 ${h*.9}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('364',w/2,h/2)};
  for(const s of[-1,1]){const n=decal(num,.46,.23,256,5+s);n.position.set(-1.02,1.56,s*1.4225);n.rotation.order='YXZ';n.rotation.set(-.4636,s>0?0:PI,0);root.add(n)}
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D(),exit=new THREE.Object3D();eye.position.set(-.95,2.86,.10);T.add(eye);muzzle.position.set(MUZZLE+.01,0,0);G.add(muzzle);
  exit.position.set(BACK-1.15,0,0);exit.rotation.y=PI;exit.name='exit';root.add(exit);
  return{root,sheets:surfacesReady(),turret:T,gun:G,eye,muzzle,running,moving,exit}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
