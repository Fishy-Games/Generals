// Russian Machine Gun Nest. x forward, y up, z right, metres.
// Our own design round a real gun: the 12.7 mm Kord on its 6T7 tripod with shoulder stock, on a table of sandbags and planks, behind a
// curved sandbag wall with earth heaped against it. A roof of logs and earth covers the way in.
import * as THREE from 'three';
import {PAINT,MAT} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import {bagRing,firingTable,duckboard,belt,cases,ammoCan,spade,TIMBER} from '../../../core/base-machine-gun-nest.js';

export const meta={
  id:'russia-machine-gun-nest',name:'Machine Gun Nest',faction:'russia',kind:'building',
  size:{hull:5.7,width:5.8},   // our own design size: the packed earth with everything on it
  contact:[2.75,2.75],         // half length and half width of the cleared ground
  shelter:[0,-5],              // no running gear to keep dark
  view:{close:6.2,look:1.1,soft:1.1},
  gun:{length:1.980,lengthWithoutStock:1.625,barrel:1.070,turn:60,tip:[-5,12]}, // Kord on the 6T7 mount, published metres. turn and tip in degrees
  sources:['https://weaponsystems.net/system/748-Kord','https://modernfirearms.net/en/machineguns/russia-machineguns/kord-12-7-eng/'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'The gun follows its published length (1.980 m with the stock, 1.625 m without) and barrel (1.070 m). Its smaller parts are drawn by eye',
    'No source gives sizes for the 6T7 tripod, so they are our own estimate',
    'The ammunition box hangs on the gun and turns with it. The belt does not move',
    'The nest itself is an original design with sizes of our own',
    'No gunner is shown. The net does not move in the wind',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),PAN=PAINT.russia.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,gunmetal:GUN,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,EARTH}=K,{PI,cos,sin}=Math,GUN2=shade(GUN,1.40,{r:.52,m:.55}),GUN3=shade(GUN,.75,{r:.6}),MOUNT=shade(PAN,.95,{r:.7,p:.3}),BAGS=on(shade(CAN2,1.15),CANVAS),SOIL=shade(EARTH,1.05),LOG=shade(CANV,.55),PLASTIC=shade(DARK,.85,{r:.6,m:0});

// ---------- the main sizes
const S=.10,TT=S+1.01,PX=.72,HEAD=TT+.250,PY=TT+.315,B=.075; // floor, table top, tripod post, top of its head, gun hinge, barrel above the hinge
const ring=(r,y,n=28)=>[...Array(n).keys()].map(i=>{const a=i/n*2*PI;return[cos(a)*r,y,sin(a)*r]});
const bank=(u,v)=>{const a=-2.10+4.20*u,k=v*v*(3-2*v),n=(.05*sin(u*37+v*5)+.035*sin(u*83+v*11))*sin(PI*v),r=2.02+.76*v;return[cos(a)*r,S+.80*(1-k*.6-v*.4)+n-.10*v,sin(a)*r]};

function ground(b){b.loft(ring(2.78,-.6),ring(2.78,-.01),.02,SOIL);b.loft(ring(2.78,-.011),ring(2.60,S),.02,SOIL);
  b.at(-1.35,S-.01,0);duckboard(b,2.3,1.05,LOG);b.pop();for(const s of[-1,1]){b.at(-.42,S-.01,s*.80,0,PI/2,0);duckboard(b,.52,.55,LOG);b.pop()}}
function walls(b){
  bagRing(b,{R:1.94,a0:-2.16,a1:2.16,rows:8,y:S-.02,seed:5,mat:BAGS});bagRing(b,{R:2.20,a0:-1.9,a1:1.9,rows:2,y:S+.74,seed:15,mat:BAGS,step:.06});
  bagRing(b,{R:1.98,a0:.95,a1:1.9,rows:1,y:S+8*.128-.05,seed:23,across:true,mat:BAGS});bagRing(b,{R:1.98,a0:-1.9,a1:-.95,rows:1,y:S+8*.128-.05,seed:29,across:true,mat:BAGS})}
function berm(b){K.surface(b,bank,60,9,SOIL);b.at(0,0,0,0,0,0,[1,.6,1]);K.turf(b,(u,v)=>{const p=bank(u,.22+v*.76);return[p[0],p[1]/.6,p[2]]},1700,[shade(CANV,1.9),shade(CANV,1.5),shade(CANV,1.2),shade(OLV,1.3)],7);b.pop();
  // boards and stakes that hold the ends of the bank
  for(const s of[-1,1]){const a=s*2.115,d=[cos(a),sin(a)];for(let i=0;i<5;i++){const r1=2.72-.115*i;K.beam(b,[d[0]*1.98,S+.03+i*.165,d[1]*1.98],[d[0]*r1,S+.03+i*.165,d[1]*r1],.155,.045,shade(TIMBER,.80+(i*3%5)*.07),[-d[1]*s,0,d[0]*s],.006)}
    const t=a+s*.022;for(const[r,h]of[[2.08,.98],[2.42,.66]])b.post(cos(t)*r,-.1,sin(t)*r,.045,h+.1,LOG,9,.012)}}
function table(b){firingTable(b,PX-.86,PX+.76,.72,S-.01,TT-S+.01,{mat:BAGS,wood:LOG,seed:6});
  for(const[x,z,r]of[[PX+.55,-.14,.3]])b.at(x,TT+.055,z,0,r,0).bag(0,0,0,.40,.13,.24,shade(BAGS,.95),x*9,20).pop()}
function shelterRoof(b){
  const P=[[-.50,1.50],[-.50,-1.50],[-2.42,1.50],[-2.42,-1.50]],Y=2.22;for(const[x,z]of P){b.post(x,S-.15,z,.075,Y-S+.15,LOG,11,.02)}
  for(const z of[-1.5,1.5]){b.at(0,Y+.055,z).cyl(-2.62,-.28,.075,shade(LOG,.9),11,.02).pop();K.beam(b,[-1.05,Y,z],[-.52,1.65,z],.08,.06,LOG,[0,0,1]);K.beam(b,[-1.9,Y,z],[-2.40,1.65,z],.08,.06,LOG,[0,0,1])}
  for(let i=0;i<15;i++)b.at(-2.55+i*.158,Y+.195+(i%2)*.006,((i*7)%5-2)*.03,0,-PI/2,0).cyl(-1.86,1.86,.076,shade(LOG,.84+((i*5)%7)*.06),11,.015).pop();
  // felt, earth and grass on top, held by bags round the edge
  b.box(-1.44,Y+.275,0,2.26,.012,3.52,.004,DARK);const f=(u,v)=>[-2.48+2.08*u,Y+.29+.24*sin(PI*u)**.6*sin(PI*v)**.5+.025*sin(u*17+v*9),(.5-v)*3.30];K.surface(b,f,14,18,SOIL);b.at(0,0,0,0,0,0,[1,.36,1]);K.turf(b,(u,v)=>{const p=f(.06+u*.88,.05+v*.9);return[p[0],p[1]/.36,p[2]]},900,[shade(CANV,1.9),shade(CANV,1.5),shade(OLV,1.3)],11);b.pop();
  K.sandbags(b,[[-.44,-1.66],[-.44,1.66]],2,{y:Y+.275,mat:BAGS,seed:31});K.sandbags(b,[[-2.45,-1.66],[-2.45,1.66]],1,{y:Y+.275,mat:BAGS,seed:33});for(const s of[-1,1])K.sandbags(b,[[-2.3,s*1.62],[-.6,s*1.62]],1,{y:Y+.275,mat:BAGS,seed:35+s});
}
function tripod(b){
  // head, front leg and two back legs, each with a toothed joint, a clamp and a spiked foot
  b.post(PX,TT+.115,0,.046,.13,MOUNT,22,.008);b.post(PX,TT+.10,0,.060,.035,GUN2,22,.006);b.post(PX,TT+.205,0,.055,.020,GUN2,22,.004);
  const L=(a,k)=>{const d=[cos(a),sin(a)],p=(r,y)=>[PX+d[0]*r,TT+y,d[1]*r],e=p(k,.035);b.at(PX+d[0]*.072,TT+.150,d[1]*.072,0,-a,0);b.at(0,0,-.030,0,-PI/2,0).cyl(0,.060,.036,GUN2,18,.004).pop();for(let i=0;i<12;i++)b.at(0,0,0,0,0,i*PI/6).box(.036,0,0,.008,.009,.050,.001,GUN3).pop();b.pop();
    b.bar(p(.09,.150),p(k*.62,.150-.115*(k*.62-.09)/(k-.09)),.0225,MOUNT,12);b.bar(p(k*.58,.150-.115*(k*.58-.09)/(k-.09)),e,.0170,GUN2,12);const m=p(k*.60,.150-.115*(k*.60-.09)/(k-.09));b.at(...m,0,-a,0).cyl(-.03,.03,.029,GUN3,14,.004).box(0,0,.032,.022,.034,.030,.004,STEEL).pop();
    b.at(...p(k,.012),0,-a,0);b.box(0,0,0,.09,.014,.10,.004,GUN2);b.box(-.01,.020,0,.045,.030,.040,.006,MOUNT);b.bar([.03,.05,0],[.045,-.02,0],.008,STEEL,6);b.pop()};
  L(0,.52);L(PI-.60,.80);L(PI+.60,.80);
}
// the fork on the post that the gun hangs in. It turns about the post
function fork(b){b.post(PX,HEAD-.024,0,.042,.030,GUN2,20,.005);b.box(PX,HEAD+.010,0,.10,.018,.190,.005,MOUNT);for(const s of[-1,1]){b.prism([[PX-.045,HEAD+.004],[PX+.045,HEAD+.004],[PX+.026,PY+.018],[PX,PY+.030],[PX-.026,PY+.018]],s*.092-.006,s*.092+.006,.003,MOUNT);b.at(PX,PY,s*.098,0,-PI/2*s,0).cyl(0,.016,.020,GUN2,14,.003).pop()}
  b.at(PX,PY,-.120,0,-PI/2,0).cyl(0,.24,.010,STEEL,12,.003).pop();b.bar([PX,PY,-.118],[PX-.055,PY+.035,-.126],.005,STEEL,6);b.bar([PX,HEAD-.01,.04],[PX-.02,HEAD-.012,.105],.006,STEEL,6)}
// the gun, drawn about its hinge and then moved up to it, so its points are measured from the ground
function kord(b){
  b.at(PX,PY,0);const w=.052;
  // receiver: long box with pressed ribs, end cap, feed cover hinged at the front
  b.box(-.1675,B-.012,0,.595,.108,w*2-.008,.007,GUN);for(const s of[-1,1]){b.box(-.27,B-.030,s*(w-.002),.34,.022,.008,.003,GUN2);b.box(-.27,B+.012,s*(w-.002),.30,.016,.008,.003,GUN2);b.box(.085,B-.012,s*(w-.001),.075,.090,.010,.003,GUN2);for(const[x,y]of[[-.44,.022],[-.44,-.048],[-.02,-.052],[.06,.018],[.11,.018],[.06,-.045],[.11,-.045]])b.at(x,B+y,s*(w+.003),0,-PI/2*s,0).cyl(-.004,.003,.0065,GUN3,8,.001).pop()}
  b.box(-.456,B-.010,0,.018,.100,.088,.006,GUN3);b.prism([[-.205,B+.042],[.075,B+.042],[.075,B+.056],[.055,B+.072],[-.180,B+.072],[-.205,B+.060]],-.054,.054,.005,GUN2);for(const x of[-.15,-.09,-.03,.03])b.box(x,B+.074,0,.026,.007,.082,.003,GUN);b.at(.078,B+.048,-.056,0,-PI/2,0).cyl(0,.112,.009,STEEL,12,.002).pop();b.box(-.212,B+.052,0,.018,.022,.050,.004,STEEL);
  b.box(-.325,B+.046,0,.215,.010,.078,.003,GUN2);b.box(-.29,B+.056,0,.09,.014,.030,.004,GUN3);b.at(-.29,B+.068,0,0,0,.10).box(0,0,0,.085,.005,.020,.002,STEEL).pop();b.box(-.248,B+.078,0,.006,.016,.024,.001,STEEL); // tangent sight
  // feedway on the right, slot on the left, tube that throws the cases forward
  b.box(-.055,B+.010,.064,.150,.010,.030,.002,GUN3);b.box(-.055,B+.046,.064,.150,.008,.030,.002,GUN2);for(const x of[-.130,.020])b.box(x,B+.028,.064,.006,.040,.030,.001,GUN2);b.box(-.055,B+.028,.0510,.138,.026,.004,.001,HOLE);b.box(-.055,B+.028,-.0510,.138,.026,.004,.001,HOLE);
  b.at(0,B-.028,.071).lathe([[.055,0],[.055,.019],[.215,.019],[.215,.0155],[.12,.0155],[.12,0]],16,GUN2,[GUN2,GUN2,GUN2,STEEL,HOLE,HOLE]).pop();b.box(.09,B-.028,.058,.06,.030,.020,.003,GUN3);
  // barrel with its lock, flat muzzle brake ending 1.16 m ahead of the hinge, gas tube and block
  b.at(0,B,0).lathe([[.125,.034],[.165,.034],[.172,.030],[.200,.030],[.205,.0250],[.42,.0240],[.60,.0225],[.61,.0205],[1.030,.0178]],26,GUN).pop();b.at(0,B,0);for(let i=0;i<10;i++)b.at(0,0,0,i*PI/5,0,0).box(.146,.034,0,.034,.006,.008,.001,GUN3).pop();
  b.cyl(1.018,1.040,.0235,GUN2,20,.003);b.loft([[1.036,-.019,-.026],[1.036,.019,-.026],[1.036,.019,.026],[1.036,-.019,.026]],[[1.158,-.019,-.041],[1.158,.019,-.041],[1.158,.019,.041],[1.158,-.019,.041]],.005,GUN2);for(const s of[-1,1])for(const x of[1.070,1.100,1.130])b.box(x,0,s*(.028+(x-1.036)*.123),.012,.026,.010,.001,HOLE);b.cyl(1.150,1.1595,.0105,HOLE,16,.0005);b.pop();
  b.at(0,B-.046,0).cyl(.12,.585,.0125,GUN2,14,.002).cyl(.12,.30,.0165,GUN,14,.002).pop();b.box(.615,B-.022,0,.070,.080,.044,.007,GUN);b.at(0,B-.046,0).cyl(.645,.690,.0135,GUN3,12,.003).pop();b.at(.670,B-.046,0,0,-PI/2,0).cyl(-.020,.020,.006,STEEL,8,.001).pop();
  b.box(.625,B+.034,0,.028,.034,.018,.004,GUN2);b.box(.625,B+.066,0,.004,.034,.004,.001,STEEL);b.tube([[.625,B+.050,-.013],[.625,B+.080,-.013],[.625,B+.091,0],[.625,B+.080,.013],[.625,B+.050,.013]],.0025,GUN2,5,12);
  b.at(0,B,0).cyl(.330,.356,.031,GUN2,18,.003).pop();b.tube([[.343,B+.020,.022],[.343,B+.045,.050],[.350,B+.052,.062]],.0055,GUN2,7,8);b.at(.285,B+.052,.064).lathe([[0,.010],[.006,.0135],[.060,.0145],[.114,.0135],[.120,.010]],14,PLASTIC).pop();
  // cradle: two rails under the gun with buffer springs, pistol grip, shoulder stock with its pad
  for(const s of[-1,1]){b.bar([-.43,B-.075,s*.064],[.215,B-.075,s*.064],.0095,MOUNT,10);b.at(0,B-.075,s*.064).cyl(.085,.215,.0155,GUN2,14,.003).pop();for(let i=0;i<9;i++)K.torus(b,.095+i*.013,B-.075,s*.064,.0155,.0022,STEEL,0,PI/2,0,10)}
  for(const x of[-.42,-.20,0,.20])b.box(x,B-.076,0,.030,.022,.150,.004,MOUNT);b.box(0,B-.080,0,.070,.030,.166,.005,MOUNT);
  b.box(-.450,B-.090,0,.115,.030,.060,.006,MOUNT);b.at(-.478,B-.100,0,0,0,-.30).box(0,-.055,0,.040,.115,.032,.010,PLASTIC).pop();b.tube([[-.452,B-.104,0],[-.440,B-.150,0],[-.395,B-.150,0],[-.390,B-.104,0]],.0035,GUN2,6,12);b.bar([-.425,B-.105,0],[-.432,B-.137,0],.004,STEEL,6);
  for(const s of[-1,1])b.bar([-.475,B-.082,s*.022],[-.775,B-.062,s*.022],.0095,MOUNT,10);b.box(-.625,B-.071,0,.030,.022,.062,.004,MOUNT);b.box(-.645,B-.040,0,.170,.034,.042,.012,PLASTIC);b.prism([[-.800,B-.130],[-.780,B-.135],[-.770,B-.010],[-.795,B-.002]],-.028,.028,.006,MOUNT);b.prism([[-.820,B-.136],[-.798,B-.140],[-.792,B+.002],[-.812,B+.004]],-.031,.031,.008,RUB);
  b.bar([-.33,B-.075,.064],[-.33,B-.075,.115],.006,STEEL,7);b.at(-.33,B-.075,.100).at(0,0,0,0,-PI/2,0).cyl(0,.055,.012,PLASTIC,12,.004).pop().pop();K.line(b,[[-.33,B-.066,.10],[-.10,B-.066,.085]],.003,STEEL,4);
  // sight on its rail to the left
  b.box(-.230,B+.020,-.060,.180,.026,.012,.003,GUN3);b.box(-.230,B+.062,-.070,.050,.075,.020,.005,GUN2);b.at(0,B+.118,-.070).lathe([[-.375,0],[-.375,.017],[-.365,.021],[-.325,.021],[-.318,.0165],[-.300,.0165],[-.292,.024],[-.180,.024],[-.168,.018],[-.120,.018],[-.095,.027],[-.035,.027],[-.035,.023],[-.050,.0225],[-.050,0]],22,GUN,Array.from({length:14},(_,i)=>i>11?GLASS:GUN)).pop();for(const x of[-.265,-.205])b.box(x,B+.105,-.070,.018,.034,.054,.004,GUN2);b.post(-.236,B+.140,-.070,.011,.018,GUN3,12,.003);
  // box of 50 rounds on its bracket to the right, with the belt climbing out of it
  const cz=.225,cy=B-.215;b.box(-.055,cy-.006,cz,.27,.010,.17,.003,MOUNT);for(const x of[-.15,.04])K.line(b,[[x,cy-.004,cz-.07],[x,B-.078,.072]],.0065,MOUNT,6);b.box(-.055,cy+.025,cz+.082,.27,.055,.006,.002,MOUNT);b.at(-.055,cy,cz);ammoCan(b,GRN,{w:.25,open:true});b.pop();
  belt(b,[[cy+.150,cz+.045],[cy+.195,cz+.035],[cy+.224,cz+.005],[cy+.232,cz-.035],[B+.026,.125],[B+.028,.090],[B+.028,.056]],-.118,{L:.108});
  b.pop()}
function stores(b){
  b.at(.52,S,1.38,0,.4,0);ammoCan(b,GRN2,{w:.25});b.pop();b.at(PX+.05,TT,.60,0,-.1,0);ammoCan(b,GRN2,{w:.25});b.pop();b.at(PX-.05,TT,-.58,0,.2,0);ammoCan(b,GRN,{w:.25});b.pop();
  // this gun throws its cases forward and to the right
  cases(b,PX+.42,TT,.36,.24,.26,46,{seed:4,L:.108});cases(b,1.52,S,.55,.10,.40,24,{seed:18,L:.108});cases(b,-.60,S+.055,.42,.45,.40,36,{seed:8,L:.108});
  for(const[x,z,y,r]of[[-.30,-1.38,0,.3],[-.02,-1.46,0,.15],[-.15,-1.42,.20,.2],[.26,-1.44,0,-.1]]){b.at(x,S+y,z,0,r,0);ammoCan(b,y?GRN:GRN2,{w:.25});b.pop()}
  b.at(-.05,S,1.42,0,-.2,0);K.crate(b,.78,.34,.42,OLV);b.pop();b.at(-.02,S+.35,1.42,0,-.12,0);K.crate(b,.66,.26,.36,GRN2);b.pop();b.at(-1.12,S,1.24,0,.7,0);K.jerryCan(b,shade(OLV,.9));b.pop();
  // field telephone and kettle on a shelf between the posts, spade, lamp under the roof, map
  b.box(-1.45,1.02,-1.46,1.0,.04,.28,.006,TIMBER);for(const x of[-1.9,-1.0])K.beam(b,[x,1.0,-1.58],[x,.12,-1.50],.06,.05,LOG,[1,0,0]);b.box(-1.70,1.10,-1.46,.24,.13,.18,.016,DARK);b.box(-1.70,1.185,-1.46,.24,.04,.05,.012,RUB);b.at(-1.25,1.04,-1.46,0,0,PI/2).lathe([[0,0],[0,.085],[.03,.090],[.10,.075],[.13,.040],[.14,.012],[.155,.012],[.16,0]],18,STEEL).pop();b.bar([-1.18,1.10,-1.46],[-1.11,1.16,-1.46],.010,STEEL,7);b.tube([[-1.32,1.15,-1.46],[-1.30,1.24,-1.46],[-1.20,1.24,-1.46],[-1.18,1.15,-1.46]],.005,DARK,5,10);
  b.at(-1.95,S+.10,1.36,.12,-.6,0);spade(b);b.pop();b.bar([-1.4,2.30,.3],[-1.4,2.08,.3],.004,DARK,4);b.post(-1.4,1.92,.3,.045,.16,DARK,12,.01);b.post(-1.4,1.95,.3,.047,.08,K.LAMP,12,.004);
}
function net(b){
  // a net thrown over the left shoulder of the wall and down the bank
  const lip=t=>S+1.07+.10*Math.min(1,Math.max(0,(t-.93)/.10));const drape=(u,v)=>{const a=-.52-1.10*u,k=v*2.1,r=k<.42?1.80+k*1.10:2.26+(k-.42)*.36,y=k<.42?lip(-a)+.012*sin(k*7):lip(-a)-.02-(k-.42)*.59;return[cos(a)*r,y+(k<.6?.005:.02+.03*sin(u*25+v*4)),sin(a)*r]};K.camoNet(b,drape,[CAN2,OLV,GRN,PAN],{n:1100,seed:9,nu:12,nv:9,size:.85});
  // and one hung from the edge of the roof on each side, tied up at the front
  for(const s of[-1,1]){const f=(u,v)=>[-2.50+1.95*u,2.42-(1.05-.60*u)*v,s*(1.72+.10*sin(u*11)*v+.16*v)];K.camoNet(b,f,[CAN2,OLV,GRN,PAN],{n:480,seed:12+s,nu:8,nv:4,size:.85})}
}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['ground',ground],['sandbag_wall',walls],['earth_bank',berm],['roof',shelterRoof],['table',table],['tripod',tripod],['net',net],['stores',stores]])root.add(mk(shape(f),n));
  const post=[PX,HEAD,0],turn=K.hinged(root,mk(shape(fork),''),'gun_turn',post),gun=K.hinged(turn,mk(shape(kord),''),'gun',[PX,PY,0],post);
  const muzzle=new THREE.Object3D();muzzle.name='gun_muzzle';muzzle.position.set(1.18,B,0);gun.add(muzzle);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(3.1,0,0);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,gunTurn:turn,gun,radars:[]}}
