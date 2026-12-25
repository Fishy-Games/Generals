// Russian S-400 Site: a fixed launcher that only hits aircraft. x forward, y up, z right, metres.
// Our own layout of real equipment: a launcher of the 5P85 type whose four round tubes stand upright to fire, an engagement radar with a
// flat leaning face on a turntable cabin, a search radar that turns on a steel tower, a control cabin, concrete fencing and an earth bank.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'russia-air-defence-site',name:'S-400 Site',faction:'russia',kind:'building',
  size:{hull:16.2,width:13.9},  // our own design size: the concrete slab with the earth bank on it
  contact:[8.1,6.95],           // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:22,look:3.2,soft:2},
  sources:['https://ausairpower.net/APA-S-300PMU-TEL-TL.html','https://ausairpower.net/APA-S-400-Triumf.html','https://ausairpower.net/APA-Engagement-Fire-Control.html','https://www.radartutorial.eu/19.kartei/06.missile/karte005.en.html','https://armyrecognition.com/military-products/army/radars/air-defense-radars/96n6-92n6e-grave-stone-radar','https://www.globalsecurity.org/military/world/russia//s-300pmu2.htm','https://en.missilery.info/node/13476'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'Published: the missile is 7.5 m long and 0.52 m thick, four tubes on a boom that pivots at one end, U-shaped cable plugs at the top, upright launch. The engagement radar on its truck is 12.7 m long, 3.0 m wide and 3.29 m high; here its cabin stands on a concrete base without the truck. We found no published size for the tubes, the trailer or the radar faces. The tubes are 7.9 m long and 0.96 m thick, drawn round the missile, and the rest is judged by eye',
    'The launcher trailer is shortened: the real one is longer in front, where the truck couples up',
    'The menu says "Doors open". A missile site has no doors: that choice stands the tubes upright',
    'The covers on the tubes do not open. On the real one the cover goes as the missile leaves',
    'The real engagement radar turns its cabin towards the attack and then steers its beam electronically. Here only the turning is shown, together with the launcher. The search radar on the tower turns all the time',
    'The real engagement radar and control cabin ride on large trucks, far from the launchers. Here they share one small site',
    'The real launcher does not turn either: missiles leave straight up and tip over towards the target. So there is no turntable part',
    'The gates, the cabin doors and the wheels do not move',
    'The missiles inside the tubes are not modelled','The flag and the netting do not move in the wind','No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.45),GRN2=K.still(PAINT.russia.dark,.5),PAN=PAINT.russia.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK,EARTH}=K,{PI,cos,sin,min,max}=Math,TUBE=shade(GRN,1.12),FACEPLATE=mix(GRN,WHT,.10,{r:.8,p:.2}),SOIL=shade(EARTH,1.15),CAST=on(mix(GRN,CONCRETE,.62,{r:.94,p:.4}),CAST_SHEET);

// ---------- the main sizes
const S=.16;                            // top of the slab
const LZ=1.95,H=[-4.75,S+1.35];         // middle of the launcher, and its hinge
const TL=7.9,TR=.48,TB=H[0]-1.10;       // tube length and radius, back end of the tubes when lowered
const TUBES=[[S+2.06,.80],[S+2.06,-.80],[S+3.07,.58],[S+3.07,-.58]]; // height and side of each tube
const NOSE=4.35,DECK=S+1.18;            // front end of the trailer, its deck
const LIFT=[[0,0],[1,90]],P=[H[0]+.90,S+.86],Q=[H[0]+3.6,S+1.56],RAM=K.ram(P,Q,H,LIFT,12);
const GZ=-.95;                          // middle of the gate
const EX=2.5,EZ=-3.55,EY=S+2.0;         // engagement radar: where it stands, height of its turntable
const TWX=-1.35,TWZ=-4.3,TWY=S+5.6;     // tower of the search radar

function slab(b){
  b.prism([[-8.1,-.7],[8.1,-.7],[8.1,.02],[7.6,S],[-8.1,S]],-6.95,6.95,.03,CONCRETE);
  // precast road plates down the lane and in front, each with lifting loops
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){const x=6.1-i*2.9,z=GZ-.76+j*1.52;b.box(x,S+.012,z,2.87,.03,1.50,.012,shade(CONCRETE,.90+((i*3+j*5)%7)*.03));for(const s of[-1,1])b.box(x+s*1.1,S+.028,z+s*.5,.16,.006,.09,.002,DARK)}
  // scorched steel plate the tubes stand on
  b.box(H[0]-1.20,S+.04,LZ,2.6,.08,3.0,.014,shade(STEEL,.55));for(const s of[-1,1])for(const x of[-2.3,-.1])b.post(H[0]+x,S+.08,LZ+s*1.35,.05,.03,STEEL,8,.006);b.box(H[0]-1.2,S+.084,LZ,1.9,.006,2.3,.001,shade(DARK,.7));
}

// ---------- earth bank round the right side and the front right corner: across it v, along it u
const INNER=[[-7.9,4.62],[5.35,4.62],[5.95,4.02],[5.95,1.35]],OUTER=[[-7.9,6.9],[6.7,6.9],[7.85,5.75],[7.85,1.35]],AT=[0,.74,.82,1];
function bank(u,v){let i=0;while(i<2&&u>AT[i+1])i++;const t=(u-AT[i])/(AT[i+1]-AT[i]),p=A=>[A[i][0]+(A[i+1][0]-A[i][0])*t,A[i][1]+(A[i+1][1]-A[i][1])*t],a=p(INNER),c=p(OUTER),k=v*v*(3-2*v),n=.07*sin(u*41+v*5)+.05*sin(u*87+v*13)+.04*sin(v*31+u*60);
  return[a[0]+(c[0]-a[0])*v,S-.05+1.62*(1-k*.74-v*.26)+n*sin(PI*min(1,v*1.02)),a[1]+(c[1]-a[1])*v]}
function berm(b){
  K.surface(b,(u,v)=>bank(1-u,v),72,12,SOIL);K.turf(b,(u,v)=>bank(u,.03+v*.94),4300,[shade(CANV,2.0),shade(CANV,1.6),shade(CANV,1.2),shade(OLV,1.3)],5);
  // cast wall that holds the earth back, in pieces with posts between them
  const h=1.66;for(let i=0;i<6;i++){const x=-7.9+(i+.5)*2.21;b.box(x,S+h/2,4.54,2.19,h,.16,.018,shade(CAST,.94+(i%3)*.05));for(const y of[.45,1.15])b.box(x,S+y,4.45,1.9,.05,.04,.008,shade(CAST,.85))}for(let i=0;i<7;i++)b.box(-7.86+i*2.205,S+h/2+.02,4.42,.20,h+.04,.16,.018,CAST);
  b.box(5.87,S+h/2,2.70,.16,h,2.72,.018,CAST);b.at(5.62,S+h/2,4.30,0,PI/4,0).box(0,0,0,.92,h,.16,.018,CAST).pop();for(const z of[1.45,2.75,4.0])b.box(5.76,S+h/2+.02,z,.16,h+.04,.20,.018,CAST);
  const pr=[[0,S-.3],[2.02,S-.3],[2.02,.45],[1.5,.85],[.7,1.62],[.2,1.86],[0,1.86]];b.at(5.86,0,1.35).prism(pr,-.12,.06,.02,CAST).pop();b.at(-7.9,0,4.55,0,-PI/2,0).prism(pr.map(([x,y])=>[x*1.17,y]),-.06,.12,.02,CAST).pop();
  K.sandbags(b,[[-3.2,4.95],[4.9,4.95]],2,{y:S+1.42,seed:40,mat:on(shade(CAN2,1.1),CANVAS)});K.sandbags(b,[[6.25,3.9],[6.25,1.6]],2,{y:S+1.42,seed:41,mat:on(shade(CAN2,1.1),CANVAS)});
}

// ---------- launcher trailer, everything that stays still
function launcherBase(b){const x0=H[0]-.25,d=DECK-S;b.at(0,S,LZ);
  for(const s of[-1,1]){
    b.prism([[x0,d-.44],[2.0,d-.44],[2.6,d-.10],[NOSE,d-.06],[NOSE,d+.24],[2.35,d+.24],[1.95,d],[x0,d]],s*.62-.07,s*.62+.07,.014,GRN2);b.box((x0+2)/2,d-.10,s*1.38,2-x0,.16,.09,.012,GRN2);
    for(let x=x0+.5;x<2;x+=1.0)b.box(x,d-.14,s*1.0,.08,.14,.72,.008,GRN2);
    b.box((x0+2)/2+.2,d+.012,s*1.06,2-x0-.5,.035,.66,.008,GRN);b.box(-2.95,d+.07,s*1.06,2.9,.04,.72,.010,GRN);
    // hinge block at the tail
    b.prism([[H[0]-.32,d-.42],[H[0]+.55,d-.42],[H[0]+.42,d+.02],[H[0]+.17,H[1]-S+.17],[H[0]-.17,H[1]-S+.17],[H[0]-.30,d-.05]],s*.36-.05,s*.36+.05,.014,GRN);b.at(H[0],H[1]-S,s*.36,0,-PI/2,0).cyl(-.10,.10,.085,STEEL,18,.008).pop();
    // four heavy jacks on swung-out arms
    for(const x of[H[0]+.42,1.75]){b.box(x,d-.24,s*1.30,.28,.26,1.30,.018,GRN2);b.box(x,.05,s*1.86,.70,.10,.70,.016,shade(CANV,.55));b.post(x,.10,s*1.86,.26,.06,STEEL,22,.010);b.post(x,.15,s*1.86,.085,.6,shade(WHT,.5,{r:.25,m:.8}),14,.004);b.post(x,.50,s*1.86,.15,d-.28,GRN,18,.014);b.post(x,d+.20,s*1.86,.11,.08,GRN2,16,.012);b.tube([[x+.12,d+.1,s*1.8],[x+.3,d+.12,s*1.6],[x+.25,d-.05,s*1.2]],.016,RUB,5,8)}
    // toolboxes and air tanks under the side
    b.box(.45,d-.46,s*1.12,1.5,.48,.50,.020,GRN);for(const x of[.1,.8]){b.box(x,d-.46,s*1.375,.60,.38,.016,.008,GRN2);b.box(x,d-.36,s*1.39,.06,.10,.02,.004,STEEL)}b.at(-1.05,d-.40,s*1.05).cyl(-.36,.36,.15,GRN2,18,.03).pop();
    // folded landing legs
    b.box(3.2,.62,s*.72,.15,1.0,.15,.012,GRN);b.box(3.2,.30,s*.72,.11,.5,.11,.008,STEEL);b.box(3.2,.03,s*.72,.36,.06,.36,.010,GRN2);b.bar([3.2,.7,s*.72],[2.6,d-.2,s*.62],.024,GRN2,6);
    for(const x of[-1.3,.4,1.7])b.box(x,d-.10,s*1.43,.10,.05,.012,.003,RED);
  }
  for(const x of[x0+.05,-2.9,-.6,1.9,NOSE-.05])b.box(x,(x>3?d+.09:d-.22),0,.12,.28,1.3,.012,GRN2);b.box(3.35,d+.25,0,1.98,.04,2.3,.010,GRN);
  for(const x of[-3.62,-2.28]){b.at(x,.58,0,0,-PI/2,0).cyl(-1.15,1.15,.085,DARK,12).pop();for(const s of[-1,1])b.box(x,.72,s*.62,.8,.07,.10,.010,DARK)}
  for(const q of[-.09,.09])b.prism([[P[0]-.24,d-.60],[P[0]+.24,d-.60],[P[0]+.10,P[1]-S+.10],[P[0]-.10,P[1]-S+.10]],q*2-.02,q*2+.02,.006,GRN2);b.box(P[0],d-.58,0,.5,.10,1.2,.012,GRN2);b.at(P[0],P[1]-S,0,0,-PI/2,0).cyl(-.22,.22,.045,STEEL,12,.004).pop();
  // rest for the lowered tubes
  b.box(1.35,d+.18,0,.14,.36,.16,.014,GRN2);for(const s of[-1,1])b.box(1.35,d+.12,s*.8,.16,.24,.5,.016,GRN2);
  // launch electronics cabin on the neck: doors, vents, cable drum
  const cx=3.38,y=d+.27;b.box(cx,y+.06,0,1.7,.12,2.2,.012,DARK);b.box(cx,y+.94,0,1.66,1.66,2.3,.040,GRN);b.box(cx,y+1.785,0,1.72,.04,2.36,.012,GRN2);
  for(const f of['right','left'])onWall(b,f,cx,y+.9,(f==='right'?1:-1)*1.15,b=>{b.box(-.36,0,.012,.70,1.36,.026,.012,GRN2);b.box(-.36,0,.03,.56,1.20,.014,.010,GRN);b.bar([-.10,-.05,.06],[-.10,.2,.06],.012,STEEL,5);for(const q of[-.45,.45])b.post(-.72,q-.06,.03,.016,.12,STEEL,7,.003);b.at(.40,.22,0);K.louvre(b,.52,.50,DARK,GRN2);b.pop();b.box(.40,-.40,.05,.52,.40,.09,.012,GRN2);for(let i=0;i<3;i++)b.at(.24+i*.16,-.42,.09,0,-PI/2,0).cyl(0,.05,.045,DARK,12,.006).pop()});
  onWall(b,'front',cx+.83,y+.9,0,b=>{b.box(-.5,0,.012,.9,1.3,.026,.012,GRN2);b.box(-.5,0,.03,.76,1.14,.014,.010,GRN);b.at(.55,.15,0);K.louvre(b,.70,.8,DARK,GRN2);b.pop()});
  for(const s of[-1,1])K.torus(b,cx+s*.6,y+1.86,0,.06,.014,STEEL,0,0,0,10);b.post(cx-.4,y+1.80,.6,.12,.20,GRN2,16,.02);
  for(let i=0;i<5;i++)b.tube([[cx-.84,y+.5,-.3+i*.14],[cx-1.15,y+.2,-.3+i*.14],[1.6,d+.04,-.22+i*.11],[0,d-.12,-.12+i*.06],[H[0]+.6,d-.1,-.1+i*.05]],.026,i%2?RUB:STRAP,6,18);
  b.pop()}
const wheel=b=>{b.at(0,0,0,0,PI/2,0);for(const s of[-1,1])b.at(s*.17,0,0).lathe([[-.145,.30],[-.15,.45],[-.12,.55],[-.09,.58],[-.035,.58],[-.03,.56],[.03,.56],[.035,.58],[.09,.58],[.12,.55],[.15,.45],[.145,.30]],26,RUB).lathe([[.12,.31],[.10,.26],[s>0?.02:.09,.18],[s>0?.02:.09,0]],20,GRN2).pop();b.cyl(-.16,.36,.12,GRN2,16,.02);for(let i=0;i<10;i++){const a=i*PI/5;b.at(.20,cos(a)*.21,sin(a)*.21).cyl(0,.03,.018,STEEL,6,.004).pop()}b.pop()};

// boom that carries the tubes, drawn lowered: two box beams, cradles, and the lattice with its cable plugs at the far end
function boom(b){const x1=TB+TL,y=S+1.62;b.at(0,0,LZ);
  for(const s of[-1,1]){b.box((H[0]-.3+x1-1.3)/2,y,s*.20,x1-1.3-H[0]+.3,.24,.17,.016,GRN2);b.prism([[H[0]-.22,H[1]-.16],[H[0]+.22,H[1]-.16],[H[0]+.45,y-.05],[H[0]-.45,y-.05]],s*.22-.04,s*.22+.04,.010,GRN2);b.prism([[Q[0]-.22,y-.05],[Q[0]+.22,y-.05],[Q[0]+.08,Q[1]-.09],[Q[0]-.08,Q[1]-.09]],s*.15-.025,s*.15+.025,.006,GRN2)}
  b.at(H[0],H[1],0,0,-PI/2,0).cyl(-.27,.27,.075,STEEL,16,.006).pop();b.at(Q[0],Q[1],0,0,-PI/2,0).cyl(-.19,.19,.042,STEEL,12,.004).pop();
  // cradles: plates cut to the round of the tubes, with straps
  for(const x of[H[0]+.35,-1.9,.95]){b.box(x,S+1.60,0,.16,.14,1.9,.012,GRN2);b.box(x,S+2.30,0,.14,1.5,.16,.012,GRN2);
    for(const s of[-1,1]){b.box(x,S+1.70,s*.98,.14,.22,.34,.012,GRN2);b.box(x,S+2.56,s*.44,.14,.10,.70,.012,GRN2);b.box(x,S+3.02,s*.05,.14,.5,.09,.010,GRN2)}
    for(const[ty,tz]of TUBES)K.torus(b,x,ty,LZ*0+tz,TR+.028,.026,STEEL,0,PI/2,0,28)}
  // feet the tubes stand on when upright
  for(const s of[-1,1])b.box(TB+.75,S+1.62,s*.45,1.3,.10,.12,.010,GRN2);b.box(TB+.10,S+1.95,0,.12,.75,.34,.012,GRN2);b.box(TB+.45,S+2.2,0,.6,.08,.12,.010,GRN2);
  // lattice between the tubes
  for(const s of[-1,1])for(const h of[1.76,2.50,3.52])b.bar([-1.9,S+h,s*.045],[x1+.10,S+h,s*.045],.022,GRN2,5);for(let i=0;i<7;i++){const a=-1.9+i*(x1+2)/7,c=a+(x1+2)/7;b.bar([a,S+(i%2?1.76:3.52),0],[c,S+(i%2?3.52:1.76),0],.018,GRN2,4)}
  // U-shaped plugs over the front of each tube
  b.box(x1+.10,S+2.60,0,.08,1.9,.14,.010,GRN2);for(const[ty,tz]of TUBES){const s=Math.sign(tz);b.tube([[x1+.10,ty+.10,s*.05],[x1+.30,ty+.08,s*.12],[x1+.30,ty+.02,tz-s*.10],[x1+.04,ty,tz]],.035,RUB,7,14);b.at(x1,ty,tz).cyl(-.01,.09,.075,DARK,14,.010).pop()}
  b.pop()}
// one launch tube about its own middle, muzzle to +x
function tube(b){const L=TL/2,R=TR;
  b.lathe([[-L,0],[-L,R-.06],[-L+.03,R-.02],[-L+.10,R-.02],[-L+.11,R],[-L+.24,R],[-L+.25,R-.035],[L-.30,R-.035],[L-.29,R],[L-.12,R],[L-.11,R-.02],[L-.02,R-.02],[L,R-.05],[L-.005,R-.10],[L-.03,R-.12],[L-.03,0]],36,TUBE,[,,,,,,,,,,,GRN2,GRN2,GRN2,shade(FACEPLATE,.9)].map(m=>m||undefined));
  for(let i=1;i<9;i++){const x=-L+.24+i*(TL-.54)/9;b.lathe([[x-.045,R-.036],[x-.035,R-.004],[x+.035,R-.004],[x+.045,R-.036]],32,TUBE)}
  for(let i=0;i<16;i++){const a=i/16*2*PI;b.at(L-.012,cos(a)*(R-.075),sin(a)*(R-.075)).cyl(0,.020,.014,STEEL,6,.004).pop()}for(let i=0;i<8;i++){const a=i/8*2*PI;b.at(-L+.18,cos(a)*R,sin(a)*R,-a,0,0).box(0,0,0,.09,.05,.07,.008,GRN2).pop()}
  // cable duct along the top, lifting lugs, data plate
  b.box(0,R-.01,0,TL-.9,.06,.12,.010,GRN2);for(const x of[-2.2,2.2])for(const s of[-1,1])b.at(x,0,0,s*.7,0,0).box(0,R+.01,0,.16,.07,.05,.008,GRN2).pop();b.at(-1.2,0,0,PI/2,0,0).box(0,R-.028,0,.34,.012,.20,.004,shade(WHT,.6)).pop().at(-1.2,0,0,-PI/2,0,0).box(0,R-.028,0,.34,.012,.20,.004,shade(WHT,.6)).pop();
}

// ---------- engagement radar: concrete plinth, turntable, cabin, leaning face
const LEAN=28*PI/180;
function radarBase(b){b.at(EX,0,EZ);
  K.cast(b,[[-1.35,-1.25],[1.35,-1.25],[1.35,1.25],[-1.35,1.25]],[[-1.1,-1.0],[1.1,-1.0],[1.1,1.0],[-1.1,1.0]],S-.02,EY-.22,2,CAST);b.box(0,EY-.17,0,2.3,.12,2.1,.02,CAST);
  b.post(0,EY-.12,0,.98,.12,GRN2,36,.014);for(let i=0;i<20;i++){const a=i/20*2*PI;b.post(cos(a)*.92,EY-.01,sin(a)*.92,.022,.024,STEEL,6,.004)}
  onWall(b,'back',-1.30,0,.55,b=>{b.at(0,0,0);K.ladder(b,S+.1,EY+.4,GRN2,{w:.4});b.pop()});
  b.pop()}
// the cabin and its face, which turn together on the plinth
function radarCabin(b){b.at(EX,0,EZ);b.post(0,EY-.01,0,.86,.13,DARK,36,.010);
  const y=EY+.12,h=1.95;b.box(-.15,y+.08,0,2.9,.16,2.5,.014,GRN2);b.box(-.25,y+h/2+.14,0,2.6,h,2.55,.045,GRN);b.box(-.25,y+h+.13,0,2.66,.05,2.6,.012,GRN2);for(const q of[.45,1.55])b.box(-.25,y+q,0,2.64,.06,2.59,.012,GRN2);
  for(const f of['right','left'])onWall(b,f,-.25,y+1.1,(f==='right'?1:-1)*1.275,b=>{b.box(-.55,.0,.012,.95,1.5,.028,.012,GRN2);b.box(-.55,0,.03,.80,1.34,.014,.010,GRN);b.at(.55,.25,.0);K.louvre(b,.80,.70,DARK,GRN2);b.pop();b.box(.55,-.50,.06,.7,.42,.12,.014,GRN2)});
  onWall(b,'back',-1.55,y+.10,.45,b=>K.door(b,GRN,GRN2,{w:.8,h:1.75,slit:false}));b.box(-1.85,y-.01,.45,.75,.05,1.2,.008,DARK);K.railing(b,[[-2.2,y,-.15],[-2.2,y,.2]],GRN2,{kick:false});
  // feed horn housing on the roof, shining through the face from behind
  b.prism([[-1.35,y+h+.15],[-.35,y+h+.15],[-.20,y+h+.55],[-.45,y+h+.85],[-1.15,y+h+.70]],-.55,.55,.03,GRN2);b.at(-.30,y+h+.66,0,0,0,.35).box(0,0,0,.10,.36,.70,.02,DARK).pop();
  // face: a flat lens in a deep frame. Local frame: x out of the face, y up it
  b.at(1.38,y+.42,0,0,0,LEAN);const W=2.9,h2=3.05;b.box(-.10,h2/2,0,.22,h2,W,.045,GRN2);b.box(.03,h2/2,0,.06,h2-.24,W-.24,.012,FACEPLATE);
  for(const s of[-1,1]){b.box(.02,h2/2,s*(W/2-.06),.18,h2,.13,.018,GRN);b.box(.02,h2/2+s*(h2/2-.06),0,.18,.13,W,.018,GRN)}
  for(let i=0;i<13;i++)for(let j=0;j<13;j++){if((i===0||i===12)&&(j===0||j===12))continue;b.box(.064,.23+i*.216,-1.27+j*.2117,.018,.186,.182,.006,shade(FACEPLATE,.94+((i*5+j*3)%4)*.03))}
  // strip of small receivers along the foot, and ribs behind
  b.box(.02,-.20,0,.20,.30,2.5,.018,GRN2);for(let i=0;i<5;i++)b.at(.12,-.20,-1+i*.5).cyl(0,.03,.105,FACEPLATE,18,.008).pop();for(const z of[-1.0,0,1.0])b.box(-.25,h2/2,z,.10,h2-.3,.09,.012,GRN);for(const q of[.5,1.5,2.5])b.box(-.24,q,0,.07,.09,W-.3,.010,GRN);
  b.pop();const t=[1.38-sin(LEAN)*2.3-.25,y+.42+cos(LEAN)*2.3];for(const s of[-1,1]){b.bar([-.9,y+h+.1,s*1.12],[t[0],t[1],s*1.1],.045,GRN2,8);b.bar([.6,y+h+.1,s*1.12],[t[0]+.25,t[1]-.6,s*1.1],.040,GRN2,8);b.box(.95,y+.30,s*1.0,.55,.22,.16,.014,GRN2);b.box(1.22,y+.36,s*1.0,.22,.34,.14,.014,GRN2)}
  b.pop()}

// ---------- steel tower for the search radar
function tower(b){const y0=S,y1=TWY-.35,s0=.95,s1=.52,at=(t,i)=>{const k=s0+(s1-s0)*t,[x,z]=[[1,1],[1,-1],[-1,-1],[-1,1]][i%4];return[TWX+x*k,y0+(y1-y0)*t,TWZ+z*k]},n=5;
  for(let i=0;i<4;i++){b.bar(at(0,i),at(1,i),.055,GRN2,8);const p=at(0,i);b.box(p[0],S+.12,p[2],.46,.26,.46,.02,CONCRETE);for(let k=0;k<n;k++){b.bar(at((k+1)/n,i),at((k+1)/n,i+1),.028,GRN2,5);b.bar(at(k/n,i),at((k+1)/n,i+1),.022,GRN2,4);b.bar(at(k/n,i+1),at((k+1)/n,i),.022,GRN2,4)}}
  b.box(TWX,y1+.03,TWZ,1.7,.08,1.7,.012,GRN2);K.railing(b,[[-.82,0,-.82],[.82,0,-.82],[.82,0,.82],[-.82,0,.82],[-.82,0,-.82]].map(([x,,z])=>[TWX+x,y1+.07,TWZ+z]),GRN2,{h:.55,gap:.9,kick:false});
  b.post(TWX,y1+.06,TWZ,.42,.10,GRN2,26,.012);b.post(TWX,y1+.15,TWZ,.32,.24,GRN,24,.02);b.at(TWX+.98,0,TWZ,0,PI/2,0);K.ladder(b,S+.2,y1-.1,GRN2,{w:.4});b.pop();
  b.tube([[TWX+.2,y1,TWZ+.3],[TWX+.5,y1-1.2,TWZ+.5],[TWX+.75,S+1.2,TWZ+.7],[TWX+.9,S+.05,TWZ+1.1],[TWX+.9,S+.03,TWZ+1.6]],.032,RUB,6,18);
}
// search radar: a tall flat aerial with its equipment box behind. Drawn about its own axis, facing +x
function search(b){b.at(0,TWY,0);b.post(0,-.02,0,.36,.12,GRN2,26,.012);b.box(-.10,.24,0,1.1,.28,.9,.025,GRN2);b.box(-.62,.80,0,.75,.95,1.25,.035,GRN);b.at(-1.0,.82,0,0,-PI/2,0);K.louvre(b,.9,.60,DARK,GRN2);b.pop();
  for(const s of[-1,1])b.prism([[-.45,.30],[.42,.30],[.36,1.15],[.10,1.15]],s*.40-.035,s*.40+.035,.010,GRN2);
  b.at(.42,1.72,0,0,0,.10);b.box(0,0,0,.24,2.9,1.85,.035,GRN);b.box(.13,0,0,.03,2.74,1.70,.010,FACEPLATE);for(let i=0;i<22;i++)b.box(.15,-1.29+i*.123,0,.022,.085,1.62,.006,shade(FACEPLATE,i%2?.9:1.02));for(const s of[-1,1])b.box(.13,0,s*.88,.07,2.9,.07,.012,GRN2);
  for(const q of[-1.0,-.2,.6,1.2])b.box(-.15,q,0,.08,.08,1.7,.010,GRN2);for(const z of[-.6,0,.6])b.box(-.16,0,z,.07,2.7,.08,.010,GRN2);b.box(.02,1.52,0,.16,.16,1.3,.018,GRN2);for(let i=0;i<6;i++)b.box(.105,1.52,-.5+i*.2,.012,.10,.15,.004,FACEPLATE);b.pop();
  for(const s of[-1,1])b.bar([-.55,1.25,s*.5],[.18,2.35,s*.6],.028,GRN2,6);b.pop()}

function yard(b){
  // control cabin: a box body on stands
  const x=-5.35,z=-3.35,L=4.0,W=2.35,y0=.95,h=2.05,w=W/2,c=.26;
  b.at(x+L/2,0,z,0,PI/2,0).prism([[-w,y0],[w,y0],[w,y0+h-c],[w-c,y0+h],[-w+c,y0+h],[-w,y0+h-c]],-L,0,.05,GRN).pop();b.box(x,y0+.02,z,L+.04,.10,W+.04,.015,GRN2);b.box(x,y0+h-.27,z,L+.02,.05,W+.03,.010,GRN2);for(const s of[-1,1])b.box(x,y0-.08,z+s*.55,L,.14,.12,.012,DARK);
  for(const u of[-1.6,1.6])for(const s of[-1,1]){b.box(x+u,S+.02,z+s*1.0,.42,.06,.42,.012,shade(CANV,.6));b.post(x+u,S+.04,z+s*1.0,.055,y0-S,STEEL,10,.004);b.bar([x+u,S+.15,z+s*1.0],[x+u*.6,y0-.05,z+s*.55],.022,GRN2,6)}
  for(const f of['right','left'])for(const u of[-1.2,f==='right'?1.35:0])onWall(b,f,x+u,y0+1.15,z+(f==='right'?1:-1)*w,b=>{K.frame(b,-.30,.30,-.22,.22,GRN2,{w:.05,d:.04});b.box(0,0,.01,.60,.44,.02,.002,GLASS);b.at(0,.27,.04,-.5,0,0).box(0,0,.16,.66,.02,.34,.004,GRN).pop()});
  onWall(b,'right',x+.1,y0+.08,z+w,b=>{b.box(0,.86,.02,.76,1.66,.05,.02,GRN2);b.box(0,.86,.05,.66,1.54,.02,.01,GRN);b.bar([.26,.85,.10],[.26,1.05,.10],.012,STEEL,5)});
  b.at(x+.1,S,z+w+1.10,0,PI/2,0);K.stairs(b,5,GRN2,DARK,{rise:.17,run:.21,w:.8,rails:[1]});b.pop();
  onWall(b,'front',x+L/2,y0+1.0,z,b=>{b.at(-.4,.1,0);K.louvre(b,.8,.6,DARK,GRN2);b.pop();b.box(.55,0,.10,.6,.7,.20,.02,GRN2);for(let i=0;i<4;i++)b.at(.35+(i%2)*.4,-.15+(i>1)*.3,.20,0,-PI/2,0).cyl(0,.05,.06,DARK,12,.006).pop()});
  b.box(x-1.0,y0+h+.12,z,.8,.22,.9,.03,GRN2);b.post(x+1.0,y0+h-.01,z+.3,.12,.24,GRN2,14,.02);b.at(x+1.6,y0+h,z-.8);K.whip(b,3.8,.05);b.pop();b.at(x-1.7,y0+h,z+.8);K.whip(b,3.2,-.05);b.pop();
  // gate: concrete posts and two sheet-steel leaves standing open
  for(const s of[-1,1]){const zz=GZ+s*1.95;b.box(7.15,S+1.15,zz,.36,2.3,.36,.03,CAST);b.box(7.15,S+2.34,zz,.44,.10,.44,.02,CAST);const zl=GZ+s*1.70;b.box(6.05,S+1.18,zl,1.66,1.86,.05,.010,GRN);for(const q of[.29,1.18,2.07])b.box(6.05,S+q,zl,1.70,.08,.10,.010,GRN2);for(const u of[-.83,.83])b.box(6.05+u,S+1.18,zl,.08,1.9,.10,.010,GRN2);for(const q of[.6,1.8])b.post(6.93,S+q,zl,.04,.18,STEEL,10,.004)}
  // stores along the left fence and by the gate
  for(const[X,Z,ww,hh,d,m,y,r]of[[.9,-5.95,1.2,.55,.7,GRN2,0,.04],[.9,-5.95,1.0,.4,.55,OLV,.56,-.05],[2.4,-5.95,1.3,.5,.6,OLV,0,-.04],[4.0,-5.85,.9,.6,.7,GRN2,0,.1],[4.6,.75,.0001,.0001,.0001,OLV,-9,0],[-7.0,-.35,.9,.45,.6,OLV,0,.1],[-7.0,-.35,.8,.38,.5,GRN2,.46,-.08]].filter(a=>a[2]>.01)){b.at(X,S+y,Z,0,r,0);K.crate(b,ww,hh,d,m);b.pop()}
  for(const[X,Z]of[[5.1,-6.0],[5.7,-5.85],[5.35,-5.35]])K.barrel(b,X,S,Z,GRN);
  K.sandbags(b,[[6.4,-3.15],[5.0,-3.15]],6,{y:S,seed:18,mat:on(shade(CAN2,1.15),CANVAS)});K.sandbags(b,[[6.75,-3.2],[6.75,-4.9]],7,{y:S,seed:17,mat:on(shade(CAN2,1.15),CANVAS)});
  // cables
  K.cables(b,[[-3.2,-3.0],[-2.4,-2.7],[-.2,-2.75],[1.0,-3.1]],S,4,.03);K.cables(b,[[-3.3,-2.7],[-2.9,-1.6],[-2.6,-.2],[-2.2,.9]],S+.03,3,.03);K.cables(b,[[-3.4,-5.4],[-3.4,-4.4],[-3.5,-3.8]],S,3,.03);
  // flag pole
  b.post(6.3,S-.05,-4.8,.22,.30,CONCRETE,18,.03);b.post(6.3,S+.2,-4.8,.055,7.8,shade(WHT,.65,{r:.5}),14,.01);b.post(6.3,S+8.0,-4.8,.09,.12,MAT.brass,12,.05);b.bar([6.36,1.2,-4.8],[6.36,8.0,-4.8],.006,STRAP,4);
  b.at(6.25,S+6.25,-4.8,0,-.95,0);const F=[shade(RED,1.25,{r:.95}),K.FLAGBLUE,shade(WHT,.85,{r:.95})];K.flag(b,2.4,1.5,(u,v)=>F[Math.floor(v*3)],20,12);b.pop();
}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  const copies=(name,g,list,to=root,o=[0,0,0])=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x-o[0],y-o[1],z-o[2]);m.rotation.y=r;to.add(m)});
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['earth_bank',berm],['launcher_base',launcherBase],['radar_base',radarBase],['tower',tower]])root.add(mk(shape(f),n));
  copies('fence_panel',shape(b=>K.fencePanel(b)),[[-6.55,S,-6.62],[-3.53,S,-6.62],[-.51,S,-6.62],[2.51,S,-6.62],[5.53,S,-6.62],[-7.77,S,-5.15,PI/2],[-7.77,S,-2.13,PI/2],[-7.77,S,.89,PI/2]]);
  copies('tank_tooth',shape(b=>K.tooth(b)),[[7.35,S-.04,-3.75,.1],[7.35,S-.04,-5.15,-.1]]);
  copies('wheel',shape(wheel),[-3.62,-2.28].flatMap(x=>[1,-1].map(s=>[x,S+.58,LZ+s*1.02,s>0?PI:0])));
  // launcher: the boom with its four tubes, and the ram
  const HP=[H[0],H[1],LZ],lift=K.hinged(root,mk(shape(boom),''),'launcher',HP);copies('missile_tube',shape(tube),TUBES.map(([y,z])=>[TB+TL/2,y,LZ+z]),lift,HP);
  const cabin=K.hinged(root,mk(shape(radarCabin),''),'engagement_radar',[EX,0,EZ]);
  const moving=[{node:cabin,name:'engagement_radar',axis:[0,1,0],limits:[-60,60],moves:{doors:[[0,0],[1,30]]}},{node:lift,name:'launcher',axis:[0,0,1],limits:[0,90],moves:{doors:LIFT}}];
  const along=f=>shape(b=>{b.at(0,0,0,0,0,RAM.angle);f(b);b.pop()}),barrel=along(b=>{b.cyl(-.09,RAM.down-.16,.125,GRN2,20,.012);b.cyl(RAM.down-.26,RAM.down-.14,.145,DARK,20,.012);b.at(0,0,0,0,-PI/2,0).cyl(-.12,.12,.10,GRN2,14).pop()}),rod=along(b=>{b.cyl(-RAM.down+.12,0,.078,shade(WHT,.55,{r:.25,m:.8}),16,.005);b.at(0,0,0,0,-PI/2,0).cyl(-.10,.10,.09,GRN2,14).pop()});
  for(const[name,g,p,from,to,k]of[['ram',barrel,P,[0,0,0],root,RAM.barrel],['ram_rod',rod,Q,HP,lift,RAM.rod]]){const o=new THREE.Group(),v=k.map(a=>a[1]);o.name=name;o.position.set(p[0]-from[0],p[1]-from[1],LZ-from[2]);o.add(mk(g,name+'_mesh'));to.add(o);moving.push({node:o,name,axis:[0,0,1],limits:[min(0,...v),max(0,...v)],moves:{doors:k}})}
  const spin=new THREE.Group();spin.name='radar';spin.position.set(TWX,0,TWZ);spin.rotation.y=.5;spin.add(mk(shape(search),'radar_mesh'));root.add(spin);
  root.add(mk(shape(yard),'yard'));copies('generator',shape(b=>K.generator(b,GRN,GRN2)),[[-3.9,S,-5.75]]);copies('floodlight',shape(b=>K.floodlight(b,4.4,GRN2)),[[5.3,S,-1.9-1.0,.3],[-7.3,S,4.1,PI-.6]]);
  root.add(mk(shape(b=>{const f=(u,v)=>[-6.9+5.0*u,2.55+.75*v+.22*sin(PI*v)*(1-.2*cos(u*4*PI))+.08*cos(u*4*PI),-6.55+v*2.0];K.camoNet(b,f,[CAN2,OLV,GRN,PAN],{n:1500,seed:6});for(const u of[0,1]){const p=f(u,1);b.bar([p[0],S,p[2]],[p[0],p[1]+.05,p[2]],.03,GRN2,7)}}),'net'));
  // markings
  const ink='#c9c4b2',star=(g,w,h)=>{g.fillStyle=ink;g.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?.19:.48;g.lineTo(w/2+cos(a)*r*w,h/2+sin(a)*r*h)}g.fill()},text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)};
  const put=(f,w,h,x,y,z,r,seed)=>{const d=decal(f,w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;root.add(d)};
  put(star,.62,.62,6.05,S+1.62,GZ-1.7+.0265,0,9);put(text('21'),.55,.34,-6.05,2.62-.42,-3.35+1.1765,0,5);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(8.3,0,GZ);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,radars:[{node:spin,name:'radar',axis:'y',speed:.9}]}}
