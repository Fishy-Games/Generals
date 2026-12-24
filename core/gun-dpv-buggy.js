// The .50 calibre M2HB as drawn for the USA machine gun nest, here on its own so a vehicle can carry it. The nest keeps its own copy.
// Origin at the hinge, barrel along +x, B above the hinge. Ammunition can (lid off) and belt on the left.
import {MAT} from './parts.js';
import * as K from './base.js';
import {belt} from './base-machine-gun-nest.js';
const {steel:STEEL,hole:HOLE,olive:OLV,gunmetal:GUN}=MAT,{shade}=K,{PI}=Math,GUN2=shade(GUN,1.45,{r:.52,m:.55}),GUN3=shade(GUN,.75,{r:.6}),CAN=shade(OLV,.95,{r:.7}),PX=0,PY=0;
export const B=.07;
// ammunition can with its lid taken off, so nothing stands up in the gunner's view
function openCan(b){const w=.28,h=.185,d=.152,k=shade(CAN,.8);b.box(0,h*.46,0,w,h*.92,d,.008,CAN);for(const q of[.12,.80])b.box(0,h*q,0,w+.006,.010,d+.006,.003,k);for(const s of[-1,1])b.box(0,h*.46,s*(d/2+.001),w*.80,h*.46,.005,.003,k);b.box(0,h*.922,0,w-.02,.004,d-.02,.001,HOLE);for(const s of[-1,1]){b.box(0,h*.95,s*(d/2-.003),w,.016,.006,.002,k);b.box(s*(w/2-.003),h*.95,0,.006,.016,d,.002,k)}b.box(w/2+.006,h*.72,0,.010,h*.3,.05,.003,STEEL)}
export function m2(b){
  b.at(PX,PY,0);const w=.043;
  // receiver: side plates on a body, rivets, bottom plate
  b.box(-.200,B-.012,0,.520,.128,w*2-.012,.004,GUN);for(const s of[-1,1]){b.box(-.200,B-.014,s*(w-.003),.518,.120,.008,.003,GUN2);for(const[x,y]of[[-.44,.03],[-.44,-.05],[-.36,-.055],[-.24,-.055],[-.12,-.058],[.03,.03],[.03,-.05],[-.02,-.058],[-.30,.035]])b.at(x,B+y,s*(w+.001),0,-PI/2*s,0).cyl(-.002,.003,.0065,GUN3,8,.001).pop()}
  b.box(-.20,B-.080,0,.50,.010,.070,.003,GUN3);b.box(.012,B-.090,0,.055,.030,.076,.005,GUN2);b.box(-.345,B-.092,0,.045,.022,.040,.004,GUN2);
  // feed cover with its rounded front, ribs and latch, then the top plate and rear sight
  b.prism([[-.235,B+.050],[.056,B+.050],[.056,B+.066],[.044,B+.080],[.010,B+.087],[-.215,B+.087],[-.235,B+.074]],-.050,.050,.005,GUN2);for(const x of[-.17,-.11,-.05])b.box(x,B+.089,0,.030,.008,.078,.003,GUN);b.at(.047,B+.060,-.056,0,-PI/2,0).cyl(0,.112,.009,STEEL,12,.002).pop();b.box(-.226,B+.090,.018,.026,.014,.052,.004,STEEL);
  b.box(-.345,B+.056,0,.215,.012,.080,.003,GUN2);b.box(-.300,B+.070,0,.085,.018,.046,.004,GUN);for(const s of[-1,1])b.box(-.310,B+.108,s*.017,.006,.070,.006,.0015,STEEL);b.box(-.310,B+.141,0,.006,.006,.040,.0015,STEEL);b.box(-.310,B+.105,0,.009,.012,.036,.002,STEEL);b.at(-.300,B+.076,.024,0,-PI/2,0).cyl(0,.018,.011,STEEL,12,.002).pop();
  // feedway on the left, open towards the belt, and the case chute below
  b.box(-.060,B+.020,-.056,.150,.010,.030,.002,GUN3);b.box(-.060,B+.056,-.056,.150,.008,.030,.002,GUN2);for(const x of[-.133,.013])b.box(x,B+.038,-.056,.006,.040,.030,.001,GUN2);b.box(-.060,B+.038,-.0455,.138,.026,.004,.001,HOLE);b.box(-.060,B+.038,.0455,.138,.026,.004,.001,HOLE);
  // right side: slot and pull handle for the bolt
  b.box(-.235,B+.004,.0475,.255,.014,.003,.001,HOLE);b.box(-.255,B-.012,.052,.260,.020,.010,.003,GUN2);b.box(-.135,B-.004,.060,.030,.034,.018,.004,GUN3);b.at(-.135,B+.002,.064,0,-PI/2,0).lathe([[0,.008],[.018,.0075],[.026,.013],[.080,.0145],[.090,.010],[.092,0]],14,GUN).pop();
  // back plate, buffer tube, two grips in their frame, thumb trigger
  b.box(-.468,B-.012,0,.018,.140,.092,.005,GUN2);b.cyl(-.515,-.470,.022,GUN,18,.004);b.cyl(-.522,-.512,.015,STEEL,14,.002);for(const y of[-.070,.056])b.prism([[-.550,B+y-.007],[-.474,B+y-.007],[-.474,B+y+.007],[-.550,B+y+.007]],-.064,.064,.004,GUN3);
  for(const s of[-1,1])b.at(-.532,B-.064,s*.052,0,0,PI/2).lathe([[0,.012],[.012,.0165],[.045,.0175],[.075,.0165],[.105,.0155],[.114,.012]],16,shade(MAT.brass,.42,{r:.8,m:0})).pop();
  b.box(-.488,B-.028,0,.008,.022,.066,.003,STEEL);for(const s of[-1,1])b.box(-.490,B-.018,s*.026,.007,.034,.020,.003,STEEL);b.box(-.480,B+.066,0,.022,.018,.040,.004,GUN3);
  // slotted barrel jacket
  const J=(x0,x1)=>b.at(0,B,0).cyl(x0,x1,.0335,GUN2,24,.003).pop();J(.056,.325);b.at(0,B,0).cyl(.056,.082,.040,GUN,24,.004).cyl(.308,.330,.0365,GUN,24,.003).pop();
  for(let i=0;i<5;i++)for(let k=0;k<8;k++){const a=(k+(i%2)*.5)*PI/4;b.at(.112+i*.041,B,0,a,0,0).at(0,.0325,0,0,0,PI/2).cyl(0,.0018,.0088,HOLE,10,.0003).pop().pop()}
  b.box(.070,B+.046,0,.022,.018,.030,.003,GUN);b.box(.070,B+.068,0,.004,.034,.004,.001,STEEL);b.tube([[.070,B+.052,-.014],[.070,B+.082,-.013],[.070,B+.092,0],[.070,B+.082,.013],[.070,B+.052,.014]],.0025,GUN2,5,12); // front sight in its hood
  // heavy barrel, muzzle at 1.104 m ahead of the hinge, and its carrying handle
  b.at(0,B,0).lathe([[.325,.0245],[.46,.0245],[.50,.0225],[.90,.0190],[1.050,.0185],[1.056,.0205],[1.098,.0205],[1.104,.0185],[1.104,.0072],[1.03,.0066],[1.03,0]],26,GUN,[GUN,GUN,GUN,GUN,GUN,GUN,GUN,STEEL,HOLE,HOLE]).pop();
  b.at(0,B,0).cyl(.395,.425,.031,GUN2,20,.004).pop();b.tube([[.410,B+.026,0],[.410,B+.058,.004],[.412,B+.082,.022],[.414,B+.088,.040]],.0055,GUN2,7,12);b.at(.352,B+.089,.042).lathe([[0,.010],[.006,.0135],[.060,.0150],[.114,.0135],[.120,.010]],14,shade(MAT.brass,.42,{r:.8,m:0})).pop();
  // ammunition can on its tray to the left, with the belt climbing out of it into the feedway
  const cz=-.225,cy=B-.215;b.box(-.055,cy-.006,cz,.30,.010,.17,.003,GUN3);for(const x of[-.15,.04])K.line(b,[[x,cy-.004,cz+.07],[x,B-.075,-.045]],.0065,GUN2,6);b.box(-.055,cy+.025,cz-.082,.30,.055,.006,.002,GUN3);b.at(-.055,cy,cz);openCan(b);b.pop();
  belt(b,[[cy+.150,cz-.045],[cy+.195,cz-.035],[cy+.224,cz-.005],[cy+.232,cz+.035],[B+.036,-.120],[B+.038,-.085],[B+.038,-.050]],-.118);
  b.pop()}
