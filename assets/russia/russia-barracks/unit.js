// Russian Barracks: makes soldiers. x forward, y up, z right, metres.
// Our own design. It is put together from real things found in old garrison towns: a long single-storey hall of painted brick with a steep
// wavy sheet roof and stove chimneys, a deep porch over heavy double doors, small-paned windows, duckboards, a washing trough,
// a concrete assault wall and balance beam, a sentry box, a loudspeaker pole and a painted square for drill.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,on,CONCRETE as CAST_SHEET,CLAY} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'russia-barracks',name:'Barracks',faction:'russia',kind:'building',
  size:{hull:18.0,width:19.6},  // our own design size: the concrete slab
  contact:[9.0,9.8],            // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:25,look:3.2,soft:2.2},
  sources:['https://meganorm.ru/mega_doc/norm/gost_gosudarstvennyj-standart/10/gost_379-95_kirpich_i_kamni_silikatnye_tekhnicheskie.html','https://meganorm.ru/mega_doc/norm/gost_gosudarstvennyj-standart/23/gost_2056-77_gosudarstvennyy_standart_soyuza_ssr_krovat.html','https://pravo.ppt.ru/prikaz/minoborony/n-102-216085'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real building. The bricks and the bunks are drawn to the size of ordinary Russian ones. Everything else is our own estimate',
    'Only the sleeping hall behind the double doors has an inside. The other windows are dark glass',
    'The door in the end wall does not move',
    'Lamps are pale surfaces. They do not give off light, and the chimneys do not smoke',
    'The flag does not move in the wind',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
const {shade,mix,onWall}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),{PI,cos,sin,min,max,abs}=Math;
const BRICK=on(mix(GRN,CONCRETE,.10,{r:.93,p:.3}),CLAY),PIER=on(mix(GRN,CONCRETE,.30,{r:.93,p:.3}),CLAY),JOINT=on(mix(GRN2,CONCRETE_DARK,.35,{r:.96,p:.3}),CAST_SHEET),STONE=mix(CONCRETE,GRN,.22,{r:.95,p:.4}),SHEET=on(mix(GRN,CONCRETE,.34,{r:.93,p:.45}),CAST_SHEET),
  TIMBER=on(shade(GRN2,.92,{r:.92}),0),WOOD=shade(CANV,.62,{r:.96}),PAINTED=on(shade(WHT,.56,{r:.9,p:.35}),0),MARK=shade(WHT,.60,{r:.95,p:.5});

// ---------- the main sizes
const S=.16;                             // top of the slab
const XF=-.6,XB=-8.0,Z=8.7;              // face of the brickwork: front, back, half length
const WT=3.42,G=.13;                     // top of the walls, how far the bricks stand in front of the wall behind them
const DW=2.0,DH=2.45;                    // double door: width, top of the opening above the slab
const OV=.55,EY=WT+.06,RX=(XF+XB)/2,RY=6.02; // eaves overhang and height, ridge of the roof
const PX=1.75,PZ=1.72,PE=3.10,PR=4.42;   // porch: front face, half width, eaves, ridge
const HX=XF+.09;                         // door hinges
const WIN=[2.95,5.15,7.35],WW=1.15,WH=1.45,WY=S+1.86; // windows each side of the middle: positions, size, height of the middle

function slab(b){
  b.prism([[-9.9,-.7],[8.1,-.7],[8.1,.02],[7.6,S],[-9.9,S]],-9.8,9.8,.03,CONCRETE);
  // precast paving in front, each plate with its lifting loops
  for(let i=0;i<3;i++)for(let j=0;j<7;j++){const x=2.95+i*1.86,z=-8.31+j*2.77;b.box(x,S+.010,z,1.84,.03,2.75,.012,shade(CONCRETE,.88+((i*3+j*5)%7)*.035));for(const s of[-1,1])b.box(x+s*.65,S+.026,z+s*1.1,.16,.006,.09,.002,DARK)}
  // drill square: worn white lines on the plates, boxes for the front rank
  const y=S+.0275,q=(x,z,l,w)=>b.fan([[l/2,-w/2],[-l/2,-w/2],[-l/2,w/2],[l/2,w/2]].map(([a,c])=>new THREE.Vector3(x+a,y,z+c)),Array(4).fill(new THREE.Vector3(0,1,0)),MARK,0);
  for(const x of[2.5,4.2,5.9])q(x,5.2,.08,6.0);for(const z of[2.25,8.15])q(4.2,z,3.4,.08);for(let i=0;i<7;i++)for(const x of[3.35,5.05])q(x,2.9+i*.77,.42,.05);
}

function walls(b){
  // brick skin on all four sides with real openings, then the wall behind it
  const h=WT-S-.45,y0=S+.45,win=zs=>zs.map(u=>[u-WW/2,u+WW/2,WY-WH/2-y0,WY+WH/2-y0]);
  const fw=[...WIN.flatMap(z=>[z,-z])],skin=(face,x,z,w,holes,seed)=>onWall(b,face,x,y0,z,b=>K.bricks(b,w,h,BRICK,{seed,holes,bh:.10,mortar:JOINT}));
  skin('front',XF,0,2*Z,[...win(fw),[-DW/2-.06,DW/2+.06,-1,S+DH+.06-y0]],3);skin('back',XB,0,2*Z,win([...fw,0]),7);
  skin('right',RX,Z,XF-XB,[...win([-1.6]),[1.05,2.05,-1,S+2.12-y0]],11);skin('left',RX,-Z,XF-XB,win([-1.6,1.6]),17);
  const c=(x0,x1,z0,z1,lo=S,hi=WT)=>b.box((x0+x1)/2,(lo+hi)/2,(z0+z1)/2,x1-x0,hi-lo,z1-z0,.004,JOINT);
  for(const s of[-1,1])c(XF-.40,XF-G,min(s*(DW/2+.02),s*(Z-G)),max(s*(DW/2+.02),s*(Z-G)));c(XF-.40,XF-G,-DW/2-.03,DW/2+.03,S+DH+.02,WT);c(XB+G,XB+.40,-Z+G,Z-G);for(const s of[-1,1])c(XB+.40,XF-.40,min(s*(Z-G),s*(Z-.40)),max(s*(Z-G),s*(Z-.40)));
  // plinth of rough concrete, broken by the doors
  const P=(x0,x1,z0,z1)=>b.box((x0+x1)/2,S+.21,(z0+z1)/2,x1-x0,.52,z1-z0,.025,STONE);for(const s of[-1,1])P(XF-.3,XF+.10,min(s*(DW/2+.05),s*(Z+.10)),max(s*(DW/2+.05),s*(Z+.10)));P(XB-.10,XB+.3,-Z-.10,Z+.10);P(XB,XF,-Z-.10,-Z+.3);P(XB,-3.27,Z-.3,Z+.10);P(-2.23,XF,Z-.3,Z+.10);
  // brick piers between the windows and at the corners, with a stepped course under the eaves
  const pier=(face,x,z,w=.42)=>onWall(b,face,x,S,z,b=>{b.box(0,(WT-S)/2,-.02,w,WT-S,.16,.008,JOINT);b.at(0,.47,.06);K.bricks(b,w,WT-S-.47,PIER,{seed:Math.round(z*7+x*3),bh:.10,back:false,ends:true});b.pop()});
  for(const s of[-1,1]){for(const z of[4.05,6.25])for(const f of['front','back'])pier(f,f==='front'?XF:XB,s*z);for(const f of['front','back'])pier(f,f==='front'?XF:XB,s*(Z-.21));for(const x of[XF-.21,RX,XB+.21])pier(s>0?'right':'left',x,s*Z)}for(const s of[-1,1])pier('back',XB,s*1.45);
  for(const[y,o]of[[WT-.26,.10],[WT-.13,.15],[WT-.02,.19]]){for(const x of[XF,XB])b.box(x+(x===XF?o/2-.05:-o/2+.05),y,0,o+.10,.115,2*Z+o*2,.008,PIER);for(const s of[-1,1])b.box(RX,y,s*(Z+o/2-.05),XF-XB,.115,o+.10,.008,PIER)}
  // windows in deep reveals
  for(const z of fw){onWall(b,'front',XF-G,WY,z,b=>K.paneWindow(b,PAINTED,STONE,{w:WW,h:WH,d:G}));onWall(b,'back',XB+G,WY,z,b=>K.paneWindow(b,PAINTED,STONE,{w:WW,h:WH,d:G}))}onWall(b,'back',XB+G,WY,0,b=>K.paneWindow(b,PAINTED,STONE,{w:WW,h:WH,d:G}));
  onWall(b,'right',RX-1.6,WY,Z-G,b=>K.paneWindow(b,PAINTED,STONE,{w:WW,h:WH,d:G}));for(const x of[-1.6,1.6])onWall(b,'left',RX+x,WY,-Z+G,b=>K.paneWindow(b,PAINTED,STONE,{w:WW,h:WH,d:G}));
  onWall(b,'right',RX+1.55,S,Z-.06,b=>K.door(b,GRN,GRN2,{w:.92,h:2.08,slit:false}));b.box(RX+1.55,S+.06,Z+.40,1.2,.12,.7,.015,STONE);
}

function roof(b){
  const xe=XF+OV,xb=XB-OV,k=(RY-EY)/(xe-RX),za=-Z-.45,zb=Z+.45;
  K.waveRoof(b,[xb,EY],[RX,RY],za,zb,SHEET,{rows:4,seed:5,pitch:.19});K.waveRoof(b,[xe,EY],[RX,RY],za,zb,SHEET,{rows:4,seed:9,pitch:.19});
  // boards under the sheets, rafter ends, fascia
  for(const x of[xb,xe])b.loft([[x,EY-.05,za+.04],[RX,RY-.05,za+.04],[RX,RY-.05,zb-.04],[x,EY-.05,zb-.04]],[[x,EY+.01,za+.04],[RX,RY+.01,za+.04],[RX,RY+.01,zb-.04],[x,EY+.01,zb-.04]],.004,WOOD);
  for(let i=0;i<=16;i++){const z=-Z-.2+i*(2*Z+.4)/16;for(const s of[1,-1]){const x=s>0?xe:xb;if(s>0&&abs(z)<PZ+.4)continue;K.beam(b,[x-s*.03,EY-.13,z],[x-s*.62,EY-.13+.59*k,z],.12,.08,TIMBER,[0,0,1],.008)}}
  for(const s of[1,-1])b.box((s>0?xe:xb)+s*.0,EY-.03,0,.04,.16,zb-za-.06,.006,TIMBER);
  // ridge capping, laid in lengths
  for(let i=0;i<16;i++){const z=za+(i+.5)*(zb-za)/16;b.prism([[RX-.24,RY-.02],[RX,RY+.11],[RX+.24,RY-.02],[RX+.25,RY+.02],[RX,RY+.155],[RX-.25,RY+.02]],z-.585,z+.585,.006,shade(SHEET,.80+(i*7%5)*.05))}
  // gable ends of upright boards, with a loft door and a small round-headed vent
  for(const s of[-1,1]){const n=26,w=(XF-XB+.10)/n;for(let i=0;i<n;i++){const x=XB-.05+(i+.5)*w,t=min(x-xb,xe-x)*k+EY-.09;b.loft([[x-w/2+.004,WT+.02,s*Z-.02],[x+w/2-.004,WT+.02,s*Z-.02],[x+w/2-.004,WT+.02,s*Z+.03],[x-w/2+.004,WT+.02,s*Z+.03]],[[x-w/2+.004,t-(x<RX?w/2*k:-w/2*k),s*Z-.02],[x+w/2-.004,t+(x<RX?w/2*k:-w/2*k),s*Z-.02],[x+w/2-.004,t+(x<RX?w/2*k:-w/2*k),s*Z+.03],[x-w/2+.004,t-(x<RX?w/2*k:-w/2*k),s*Z+.03]],.004,shade(TIMBER,.90+(i*11%7)*.05))}
    onWall(b,s>0?'right':'left',RX,WT+.82,s*(Z+.03),b=>{K.frame(b,-.42,.42,-.55,.55,PAINTED,{w:.08,d:.05});if(s>0){for(let i=0;i<5;i++)b.box(-.336+i*.168,0,.015,.16,1.1,.03,.004,GRN2);for(const y of[-.35,.35])b.box(0,y,.04,.8,.09,.03,.005,GRN);b.box(.28,0,.05,.05,.16,.03,.004,STEEL)}else K.louvre(b,.84,1.1,DARK,TIMBER)});
    for(const x of[xb,xe])K.beam(b,[x,EY-.02,s*(Z+.44)],[RX,RY-.02,s*(Z+.44)],.05,.20,TIMBER,[0,1,0],.006)}
  // three brick chimneys, a stove pipe, a ladder on the slope
  for(const[x,z,h,q]of[[RX-.75,-5.6,1.75,1],[RX-.75,.55,1.75,5],[RX-.75,5.9,1.75,8]]){const y=RY-.75*k-.25;b.at(x,y,z);K.chimney(b,h,PIER,{seed:q,stone:STONE});b.pop();b.box(x,y+.28,z,.86,.05,.86,.008,DARK)}
  {const L=[[xe-.25,EY+.25*k+.10],[RX+.12,RY-.12*k+.10]];for(const s of[-1,1])K.beam(b,[...L[0],7.0+s*.2],[...L[1],7.0+s*.2],.05,.05,WOOD,[0,1,0],.005);for(let i=1;i<14;i++){const t=i/14;b.bar([L[0][0]+(L[1][0]-L[0][0])*t,L[0][1]+(L[1][1]-L[0][1])*t+.02,6.8],[L[0][0]+(L[1][0]-L[0][0])*t,L[0][1]+(L[1][1]-L[0][1])*t+.02,7.2],.016,WOOD,5)}}
  // gutters with downpipes at the corners
  for(const[x,s]of[[xe,1],[xb,-1]])for(const q of[-1,1]){const w=s>0?XF+.17:XB-.17,z=q*(Z-.46);b.box(x+s*.07,EY-.08,s>0?q*(PZ+.35+(Z-PZ)/2):q*Z/2,.12,.09,s>0?Z-PZ-.1:Z+.3,.010,STEEL);K.line(b,[[x+s*.07,EY-.10,z],[w,EY-.55,z],[w,S+.28,z],[w+s*.16,S+.14,z]],.05,STEEL,8);for(const y of[1.1,2.3])b.box(w-s*.04,S+y,z,.14,.03,.13,.004,DARK)}
}

function porch(b){
  // four brick piers, beams, a small roof of its own that runs back into the big one
  const post=(x,z)=>{b.box(x,S+.24,z,.56,.48,.56,.03,STONE);b.box(x,(S+PE)/2+.2,z,.38,PE-S-.45,.38,.004,JOINT);for(const f of['front','right','left','back'])onWall(b,f,x+(f==='front'?.19:f==='back'?-.19:0),S+.48,z+(f==='right'?.19:f==='left'?-.19:0),b=>K.bricks(b,.40,2.10,PIER,{seed:Math.round(z*9+x),bh:.10,back:false,ends:true}));b.box(x,S+2.65,z,.54,.14,.54,.02,STONE)};
  for(const s of[-1,1]){post(PX-.22,s*(PZ-.20));K.beam(b,[XF-.1,PE-.16,s*(PZ-.20)],[PX+.12,PE-.16,s*(PZ-.20)],.22,.18,TIMBER,[0,0,1],.012);K.beam(b,[PX-.85,PE-.24,s*(PZ-.20)],[PX-.40,PE-.72,s*(PZ-.20)],.10,.10,TIMBER,[0,0,1],.010)}
  b.box(PX-.22,PE-.13,0,.20,.26,2*PZ+.1,.014,TIMBER);
  const z1=PZ+.38,k=(PR-PE)/z1,x0=XF-1.35,x1=PX+.42;b.push(new THREE.Matrix4().makeRotationY(-PI/2)); // now x runs along the front, z points back into the building
  for(const s of[-1,1]){K.waveRoof(b,[s*z1,PE],[0,PR],-x1,-x0,SHEET,{rows:2,seed:s+31,pitch:.19});b.loft([[s*z1,PE-.05,-x1+.03],[0,PR-.05,-x1+.03],[0,PR-.05,-x0],[s*z1,PE-.05,-x0]],[[s*z1,PE+.01,-x1+.03],[0,PR+.01,-x1+.03],[0,PR+.01,-x0],[s*z1,PE+.01,-x0]],.004,WOOD);K.beam(b,[s*z1,PE-.01,-x1+.01],[0,PR-.01,-x1+.01],.05,.18,TIMBER,[0,1,0],.006)}
  b.prism([[-.22,PR-.02],[0,PR+.10],[.22,PR-.02],[.23,PR+.02],[0,PR+.145],[-.23,PR+.02]],-x1-.02,-x0,.006,shade(SHEET,.9));b.pop();
  // boarded front of the porch gable
  for(let i=0;i<18;i++){const w=2*PZ/18,z=-PZ+(i+.5)*w,t=q=>PR-abs(q)*k-.06;b.loft([[PX-.28,PE,z-w/2+.004],[PX-.23,PE,z-w/2+.004],[PX-.23,PE,z+w/2-.004],[PX-.28,PE,z+w/2-.004]],[[PX-.28,t(z-w/2),z-w/2+.004],[PX-.23,t(z-w/2),z-w/2+.004],[PX-.23,t(z+w/2),z+w/2-.004],[PX-.28,t(z+w/2),z+w/2-.004]],.004,shade(TIMBER,.92+(i*11%7)*.05))}
  b.box(PX-.185,PE+.56,0,.05,.66,.66,.02,GRN2); // plate for the star
  b.box(PX-.095,PE-.13,0,.05,.24,2.0,.010,GRN2); // name board
  // frame of the double door, seen in the brick opening, and what hangs in the porch
  onWall(b,'front',XF-.02,S,0,b=>{K.frame(b,-DW/2,DW/2,0,DH,GRN2,{sill:false,w:.12,d:.10});b.box(0,.012,.0,DW,.024,.36,.004,STEEL)});for(const s of[-1,1]){b.box(XF-.19,S+DH/2,s*(DW/2+.02),.40,DH,.06,.006,PIER)}b.box(XF-.19,S+DH+.03,0,.40,.06,DW+.1,.006,PIER);
  onWall(b,'front',XF+.02,S+2.18,-1.42,b=>K.dishLamp(b,GRN));onWall(b,'front',XF+.02,S+2.18,1.42,b=>K.dishLamp(b,GRN));
  onWall(b,'front',XF+.02,S+1.45,1.42,b=>{b.box(0,0,.02,.42,.58,.03,.006,PAINTED);b.box(0,.02,.037,.36,.46,.006,.001,shade(WHT,.66,{r:.9}));for(let i=0;i<5;i++)b.box(0,.17-i*.075,.042,.28,.012,.003,.001,DARK)});
  b.box(.45,S+.015,0,.9,.03,1.6,.006,DARK);for(let i=0;i<8;i++)b.box(.06+i*.11,S+.034,0,.025,.014,1.55,.002,STEEL);
}

// the sleeping hall soldiers walk out of
function hall(b){
  const x0=-7.2,x1=XF-.40,z1=3.6,h=S+2.98,D=shade,LIME=mix(CONCRETE,WHT,.35,{r:.96,p:.2});
  K.room(b,x0,x1,-z1,z1,S,h,{floor:mix(CANV,RED,.22,{r:.9,p:.3}),low:shade(GRN,1.45),high:LIME,ceil:LIME,line:shade(GRN2,.8),dado:S+1.35,dim:.54,lit:.98});
  for(const s of[-1,1])b.box(x1-.02,(S+h)/2,s*(DW/2+(z1-DW/2)/2+.03),.03,h-S,z1-DW/2,.004,D(LIME,.75));b.box(x1-.02,(S+DH+h)/2,0,.03,h-S-DH,DW+.2,.004,D(LIME,.75));
  // floorboards
  for(let i=0;i<18;i++)b.box((x0+x1)/2,S+.013,-z1+(i+.5)*2*z1/18,x1-x0-.02,.006,.012,.001,DARK);
  // back wall: rifles in the middle under the clock, lockers left and right
  onWall(b,'front',x0+.03,S,0,b=>{b.box(0,.62,.02,1.36,1.05,.03,.006,D(LIME,.75));K.rifleRack(b,8,D(WOOD,.8),{wood:true});for(const s of[-1,1]){b.at(s*1.9,0,0);K.lockers(b,4,D(WOOD,1.05),D(WOOD,.65),{seed:12+s});b.pop()}
    b.box(0,1.72,.03,1.7,.62,.03,.006,D(RED,.8));for(let i=0;i<5;i++)b.box(-.62+i*.31,1.72,.05,.24,.40,.006,.001,shade(WHT,.42+.06*(i%3),{r:.95}));b.at(0,2.34,.03,0,-PI/2,0).cyl(0,.05,.17,DARK,22,.01).cyl(.045,.055,.15,shade(WHT,.75),22,.002).pop();b.box(0,2.39,.09,.012,.11,.004,.001,HOLE);b.box(.03,2.34,.09,.07,.012,.004,.001,HOLE)});
  // stove by the door with its pipe, stools down the middle at the foot of the beds, water tank, buckets
  b.at(-1.75,S,2.95,0,PI,0);K.stove(b,h-S);b.pop();b.at(-1.75,S,-2.95);b.box(0,.33,0,.5,.66,.5,.02,D(WOOD,.8));b.post(0,.66,0,.19,.50,shade(STEEL,1.5),20,.02);b.box(.2,.74,0,.06,.03,.03,.005,MAT.brass);b.pop();
  for(const x of[-3.0,-4.6,-6.05])for(const s of[-1,1]){b.at(x-.02,S,s*1.32,0,x*3,0);b.box(0,.44,0,.34,.035,.34,.008,D(WOOD,1.15));for(const p of[-1,1])for(const q of[-1,1])b.box(p*.13,.21,q*.13,.035,.42,.035,.004,D(WOOD,.8));b.pop()}
  for(const x of[-2.6,-4.6,-6.4]){b.at(x,h-.02,0);K.striplight(b,1.1);b.pop()}for(const s of[-1,1])K.line(b,[[x0+.05,h-.2,s*(z1-.07)],[x1-.05,h-.2,s*(z1-.07)]],.03,D(STEEL,1.1),7);
}

function yard(b){
  // duckboards along the front, to the end door and round to the wash place
  for(const[x,z,l,r]of[[.55,4.2,4.0,PI/2],[.55,-4.2,4.0,PI/2],[.55,7.9,3.0,PI/2],[.55,-7.6,2.6,PI/2]]){b.at(x,S,z,0,r,0);K.duckboard(b,l,.85,{seed:Math.round(z*3)});b.pop()}
  // assault course on the left: wall with openings, balance beam, low wire frame
  b.at(5.0,S+.02,-8.75);K.breachWall(b,STONE,MARK);b.pop();
  for(const x of[3.2,5.0,6.8]){b.post(x,S,-6.55,.085,.62,WOOD,10,.006);b.box(x,S+.60,-6.55,.10,.10,.36,.01,WOOD)}b.at(5.0,S+.74,-6.55).lathe([[-2.1,0],[-2.1,.115],[2.1,.10],[2.1,0]],12,shade(CANV,.75)).pop();b.at(2.75,S+.37,-6.55,0,0,.62).box(-.25,0,0,1.0,.05,.28,.008,WOOD).pop();
  for(const x of[3.0,4.5,6.0])for(const z of[-5.3,-3.95])b.post(x,S,z,.022,.52,STEEL,7,.004);for(const z of[-5.3,-4.62,-3.95])b.bar([3.0,S+.49,z],[6.0,S+.49,z],.007,STEEL,4);for(const x of[3.0,3.75,4.5,5.25,6.0])b.bar([x,S+.49,-5.3],[x,S+.49,-3.95],.007,STEEL,4);
  // washing trough on the right end, wood store, coal box
  b.at(-6.3,S,Z+.80);K.washTrough(b,shade(STEEL,1.5),GRN2,{L:2.6});b.pop();
  onWall(b,'left',-4.6,S,-Z-.40,b=>K.logStack(b,3.4,1.35,{seed:4}));b.at(-4.6,S+1.62,-Z-.42,.22,0,0).box(0,0,0,3.9,.04,.85,.006,SHEET).pop();for(const x of[-6.45,-2.75])b.box(x,S+.85,-Z-.75,.07,1.7,.07,.006,WOOD);
  b.box(-8.75,S+.40,4.2,.9,.80,1.7,.02,WOOD);b.at(-8.75,S+.86,4.2,0,0,.16).box(0,0,0,1.02,.05,1.8,.008,GRN2).pop();for(const s of[-1,1])b.box(-8.29,S+.40,4.2+s*.6,.03,.80,.09,.006,GRN2);
  // smoking corner: two benches and half a barrel of sand, by the drill square
  b.at(1.9,S,8.65);for(const s of[-1,1]){b.box(s*.0,.45,s*.55,1.6,.05,.30,.010,WOOD);for(const q of[-1,1])b.box(q*.6,.22,s*.55,.10,.44,.26,.010,STONE)}b.pop();b.at(1.9,S,8.65,0,0,PI/2).lathe([[0,0],[0,.24],[.02,.25],[.38,.25],[.40,.26],[.40,.23],[.34,.22],[.34,0]],20,GRN2).pop();
  // stores by the porch and along the back
  for(const[x,z,w,h,d,m,y,r]of[[1.35,-2.85,.9,.42,.5,OLV,0,1.5],[1.35,-2.83,.8,.34,.42,GRN2,.43,1.62],[-8.7,-4.9,1.1,.5,.6,OLV,0,1.6]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}for(const z of[6.3,6.95])K.barrel(b,-8.75,S,z,GRN);
  // heating main along the back, wrapped in tin, rising into the wall
  b.at(-8.55,S+.45,0,0,PI/2,0);for(let i=0;i<9;i++)b.cyl(-3.4+i*.72,-3.4+i*.72+.71,.13,shade(STEEL,1.35+(i*5%3)*.12),14,.012);for(const x of[-2.6,0,2.6])b.box(x,-.28,0,.16,.36,.34,.012,STONE);b.pop();for(const z of[-3.08,3.4]){b.tube([[-8.55,S+.45,z],[-8.55,S+.45,z+Math.sign(z)*.18],[-8.42,S+.45,z+Math.sign(z)*.28],[-7.9,S+.45,z+Math.sign(z)*.28]],.12,shade(STEEL,1.4),12,12)}
  // sand box and red fire board by the porch
  onWall(b,'front',.0,0,4.05,b=>{for(const s of[-1,1])b.box(s*.42,S+.95,0,.07,1.9,.07,.008,WOOD);b.box(0,S+1.35,.03,1.0,.95,.035,.006,RED);b.bar([-.30,S+.98,.07],[-.30,S+1.72,.07],.015,CANV,6);b.box(-.30,S+1.02,.07,.20,.24,.012,.004,STEEL);b.bar([0,S+.98,.07],[0,S+1.74,.07],.014,CANV,6);b.box(.06,S+1.68,.07,.20,.09,.02,.004,STEEL);b.at(.30,S+1.22,.13,0,0,PI/2).lathe([[-.02,.145],[0,.15],[.28,.05],[.30,0]],16,shade(RED,1.2)).pop()});
  // flag pole and loudspeaker pole
  const fx=7.1,fz=-3.0;b.post(fx,S-.05,fz,.24,.32,CONCRETE,18,.03);b.post(fx,S+.2,fz,.055,8.3,shade(WHT,.65,{r:.5}),14,.01);b.post(fx,S+8.5,fz,.09,.12,MAT.brass,12,.05);b.bar([fx+.06,1.2,fz],[fx+.06,8.5,fz],.006,STRAP,4);
  b.at(fx-.05,S+6.7,fz,0,-.95,0);const F=[shade(RED,1.25,{r:.95}),shade(GLASS,2.6,{r:.95,m:0}),shade(WHT,.85,{r:.95})];K.flag(b,2.6,1.6,(u,v)=>F[Math.floor(v*3)],20,12);b.pop();
  b.at(1.75,S,-9.2);K.hornPole(b,6.6,WOOD);b.pop();for(const s of[-1,1])b.tube([[1.75+0,S+6.4,-9.2+s*.36],[.4,S+5.0,-8.9+s*.2],[-1.0,4.42,-Z-.05+s*.10]],.010,RUB,4,12);
}

// one leaf of the double door, drawn shut. s: 1 for the right leaf, -1 for the left
function leaf(s){const b=new Builder(),w=DW/2-.012,z=s*(w/2+.006),y=S+DH/2+.012,h=DH-.055,x=XF+.01,n=6;
  for(let i=0;i<n;i++)b.box(x,y,z-w/2+(i+.5)*w/n,.055,h,w/n-.004,.007,shade(GRN,.90+(i*5%4)*.05));
  for(const q of[-1,1]){for(const k of[.22,1.18,2.20])b.box(x+q*.040,S+k,z,.03,.17,w-.03,.007,GRN2);K.beam(b,[x+q*.040,S+.32,z+s*(w/2-.10)],[x+q*.040,S+1.08,z-s*(w/2-.10)],.13,.026,GRN2,[1,0,0],.006);b.box(x+q*.034,S+1.70,z,.026,.56,.46,.008,GRN2);b.box(x+q*.046,S+1.70,z,.012,.44,.34,.002,GLASS);for(const k of[-.07,.07])b.box(x+q*.052,S+1.70,z+k*1.1,.014,.46,.02,.003,STEEL)}
  for(const k of[.22,1.18,2.20]){b.box(x+.060,S+k,z+s*.10,.012,.06,w-.24,.004,STEEL);b.post(HX,S+k-.09,s*(DW/2-.004),.026,.18,STEEL,10,.004);b.box(HX-.02,S+k,s*(DW/2-.05),.03,.07,.10,.004,STEEL);for(let i=0;i<4;i++)b.at(x+.064,S+k,z+s*(-.22+i*.18)).cyl(0,.012,.016,DARK,6,.002).pop()}
  for(const q of[-1,1]){b.box(x+q*.060,S+1.20,z-s*(w/2-.10),.012,.30,.09,.004,STEEL);K.torus(b,x+q*.085,S+1.14,z-s*(w/2-.10),.07,.011,STEEL,0,PI/2,0,16)}if(s<0)b.box(x+.036,y,-.012,.016,h-.05,.09,.004,GRN2);return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['walls',walls],['roof',roof],['porch',porch],['sleeping_hall',hall],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('bunk',shape(b=>K.bunk(b,{frame:shade(GRN2,.7),blanket:shade(GLASS,2.2,{r:.96,m:0}),seed:9})),[-3.0,-4.6,-6.05].flatMap(x=>[[x,S,2.55,PI/2],[x,S,-2.55,-PI/2]]));
  copies('fence_panel',shape(b=>K.fencePanel(b)),[-7.6,-4.55,-1.5,1.55,4.6,7.65].map(z=>[-9.6,S,z,PI/2]));
  copies('guard_booth',shape(b=>K.guardBooth(b,GRN,GRN2)),[[6.85,S+.01,8.75]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.8,GRN2)),[[7.0,S,6.9,.5],[7.3,S,-9.2,-.4]]);
  // double door: both leaves swing outwards into the porch
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left',m=mk(leaf(s),'');return{node:K.hinged(root,m,name,[HX,0,s*(DW/2)]),name,axis:[0,1,0],limits:s>0?[-92,0]:[0,92],moves:{doors:[[0,0],[1,-92*s]]}}});
  // the slab reaches further back than forward: move everything so its middle sits on the origin
  const centre=()=>root.children.forEach(c=>c.position.x+=.9);
  // markings
  const ink='#c9c4b2',star=(g,w,h)=>{g.fillStyle=ink;g.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?.19:.48;g.lineTo(w/2+cos(a)*r*w,h/2+sin(a)*r*h)}g.fill()},text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(f,w,h,x,y,z,r,seed)=>{const d=decal(f,w,h,512,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put(star,.56,.56,PX-.1585,PE+.56,0,PI/2,9);put(text('КАЗАРМА'),1.3,.21,PX-.0685,PE-.13,0,PI/2,3);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(8.7,0,0);root.add(spawn);centre();
  return{root,sheets:surfacesReady(),bed:[JOINT,shade(BRICK,.98)],spawn,moving,radars:[]}}
