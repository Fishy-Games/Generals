// Shared pieces for the research buildings: armour plates that have been shot at, a cut-open block of layered armour,
// body armour on a stand, an aircraft panel on a stand, a press, gas bottles and the hall both buildings are drawn round.
import {MAT} from './parts.js';
import * as K from './base.js';
import {on,CANVAS} from './surface.js';
const {fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,strap:STRAP,canvas:CANV,tailLight:RED,headLight:WHT}=MAT,{PI,sin,cos,max}=Math,{shade,mix}=K;
export const RAW=shade(STEEL,.62,{r:.62,m:.75}),BURNT=shade(DARK,.7,{r:.95,m:.1}),TILE=shade(WHT,.66,{r:.6,m:0,p:0}),LINER=shade(MAT.brass,.75,{r:.9,m:0,p:0});

// both halls have the same plan, so neither side has an advantage: back, front, left, right, top of the walls, door
export const S=.16,HALL={x0:-9.6,x1:5.6,z0:1.3,z1:8.3,top:5.0,z:4.8,dw:2.2,dh:4.1};

// a hit in a plate that faces +z: scorched ring, raised lip, hole
export function hit(b,x,y,z,r,through=true){b.at(x,y,z,0,-PI/2,0).lathe([[.003,r*2.6],[.004,r*1.3]],14,BURNT).lathe([[0,r*1.7],[r*.45,r*1.22],[r*.30,r*.95],[.006,r*.8]],12,RAW).lathe([[.006,r*.8],[.005,0]],12,through?HOLE:DARK).pop()}
// thick plate standing on y=0, facing +z
export function plate(b,w,h,t,mat,{hits=4,seed=1}={}){const R=K.dice(seed*887);b.box(0,h/2,0,w,h,t,.012,mat);for(const s of[-1,1])b.box(s*w*.32,h-.10,0,.12,.05,t+.012,.004,RAW);
  for(let i=0;i<hits;i++){const a=(i+.5)/hits*w*.76-w*.38,r=.022+R()*.034;hit(b,a+(R()-.5)*.1,h*(.28+R()*.48),t/2,r,i%3<2)}return b}
// the same on a leaning steel frame, with sandbags on its feet
export function plateStand(b,w,h,mat,frame,o={}){for(const s of[-1,1]){const x=s*(w/2-.18);b.box(x,.06,-.35,.12,.12,1.7,.012,frame);b.bar([x,.10,-1.05],[x,h*.86,-.16],.042,frame,8);b.box(x,.20,.36,.14,.18,.10,.012,frame)}b.bar([-w/2+.18,h*.45,-.60],[w/2-.18,h*.45,-.60],.030,frame,7);
  b.at(0,.13,.12,-.13,0,0);plate(b,w,h,.11,mat,o);b.pop();for(const s of[-1,1])b.at(s*(w/2-.18),.20,-.95,0,s*.2,0).bag(0,0,0,.36,.20,.56,on(K.SANDBAG,CANVAS),(o.seed||1)+s,10).pop();return b}
// layered armour cut open to show the inside: steel, tiles, lining and steel again, on a heavy table
export function armourBlock(b,mat,frame){b.box(0,.74,0,2.3,.10,1.15,.014,frame);for(const s of[-1,1])for(const q of[-1,1])b.box(s*1.02,.35,q*.46,.13,.70,.13,.012,frame);b.box(0,.18,0,2.0,.06,.9,.008,shade(frame,.8));
  const L=[[.10,mat],[.13,TILE],[.05,LINER],[.13,TILE],[.05,RUB],[.16,RAW]];let x=-.62;L.forEach(([t,m],i)=>{const h=.98-i*.09,k=.42,q=[[x,.79],[x+t-.010,.79],[x+t-.010+h*k,.79+h],[x+h*k,.79+h]],w=.40-i*.02;b.prism(q,-w,w,.008,m);
    if(m===TILE)for(let j=1;j<4;j++)for(const s of[-1,1])b.box(x+t/2+h*k*j/4,.79+h*j/4,s*(w+.001),t*.9,.012,.004,.001,DARK);x+=t});
  b.at(.62,.79,.30);b.post(0,0,0,.045,.44,RAW,14,.01);b.at(0,.44,0,0,0,PI/2).lathe([[0,.045],[.16,.004]],14,shade(MAT.brass,.9)).pop();b.pop();return b}
// vest with plates and a helmet on a stand
export function vestStand(b,cloth,shell,open=true){const c=on(cloth,CANVAS);b.post(0,0,0,.24,.04,DARK,18,.01);b.post(0,.03,0,.028,1.42,STEEL,9,.004);
  const q=(w,d,y)=>[[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]];b.loft(q(.21,.13,.92),q(.235,.15,1.16),.05,c);b.loft(q(.235,.15,1.15),q(.20,.12,1.42),.05,c);for(const s of[-1,1])b.box(s*.13,1.43,0,.09,.05,.26,.018,c);
  b.box(0,1.18,.158,.27,.33,.030,.014,open?TILE:c);b.box(0,1.18,-.158,.27,.33,.030,.014,c);for(const x of[-.12,0,.12])b.box(x,.97,.165,.10,.17,.07,.02,shade(c,.85));for(const y of[1.02,1.10])b.box(0,y,0,.485,.03,.31,.008,STRAP);
  b.at(0,1.60,0,0,0,PI/2).lathe([[-.03,.145],[0,.150],[.05,.142],[.10,.115],[.135,.070],[.150,0]],20,shell).lathe([[-.03,.145],[-.025,.12],[.09,.08],[.10,0]],16,DARK).pop();b.box(0,1.58,0,.31,.05,.30,.02,shell);return b}
// curved panel of an aircraft with its ribs showing, on a wheeled stand
export function skinPanel(b,mat,frame){for(const s of[-1,1]){b.box(s*.75,.10,0,.08,.08,1.1,.01,frame);b.box(s*.75,1.05,-.16,.07,1.9,.07,.01,frame);b.bar([s*.75,.14,.48],[s*.75,1.2,-.14],.024,frame,6);for(const q of[-1,1])b.at(s*.75,.06,q*.48,0,PI/2,0).cyl(-.025,.025,.06,RUB,12,.006).pop()}b.box(0,.30,-.16,1.5,.06,.06,.008,frame);
  const f=(u,v)=>[(u-.5)*1.9,.42+v*1.55,.02+.20*sin(v*PI)];K.surface(b,f,2,12,mat,true);for(let i=0;i<=4;i++)b.tube([0,.25,.5,.75,1].map(v=>{const p=f(i/4,v);return[p[0],p[1],p[2]-.035]}),.022,shade(frame,.8),5,10);for(let j=1;j<4;j++){const p=f(.5,j/4);b.box(0,p[1],p[2]-.035,1.86,.035,.045,.006,shade(frame,.8))}
  for(let i=0;i<9;i++)for(let j=0;j<=4;j++){const p=f(.06+i*.11,.05+j*.225);b.at(p[0],p[1],p[2]+.002,0,-PI/2,0).cyl(0,.006,.012,STEEL,6,.002).pop()}for(const[u,v,r]of[[.3,.62,.05],[.66,.4,.035]]){const p=f(u,v);hit(b,p[0],p[1],p[2]+.01,r)}return b}
// four-column press with a plate under it
export function press(b,paint,frame){b.box(0,.30,0,1.7,.60,1.3,.03,paint);b.box(0,2.62,0,1.7,.56,1.3,.03,paint);for(const s of[-1,1])for(const q of[-1,1]){b.post(s*.68,.58,q*.48,.075,1.80,shade(STEEL,1.3),16,.006);for(const y of[.60,2.28])b.post(s*.68,y,q*.48,.125,.07,DARK,6,.006)}
  b.box(0,1.66,0,1.6,.24,1.1,.02,shade(paint,.85));b.post(0,1.76,0,.20,.60,shade(STEEL,1.4),22,.01);b.post(0,2.88,0,.32,.50,frame,22,.02);b.box(0,.66,0,.95,.12,.8,.01,RAW);b.box(0,.77,0,.70,.09,.6,.008,TILE);b.post(0,.81,0,.10,.74,RAW,16,.01);
  b.box(1.12,1.1,.35,.40,1.0,.36,.02,frame);for(let i=0;i<4;i++)b.box(1.05+(i%2)*.14,1.42-(i>1)*.12,.535,.05,.05,.02,.006,i===0?RED:WHT);b.at(1.12,1.18,.535,0,-PI/2,0).cyl(0,.03,.09,WHT,18,.006).pop();b.tube([[1.1,1.6,.2],[1.05,2.5,.1],[.6,3.1,.1],[.25,3.15,0]],.030,RUB,6,16);return b}
// tall gas bottles chained in a frame
export function gasRack(b,n,mats,frame){const w=n*.27+.12;for(const s of[-1,1]){b.box(s*w/2,.62,0,.05,1.24,.05,.006,frame);b.box(s*w/2,.03,0,.06,.06,.62,.008,frame)}for(const y of[.10,.62,1.18])b.box(0,y,-.17,w,.05,.03,.005,frame);b.box(0,.03,0,w,.03,.40,.005,frame);for(const y of[.55,1.05])b.bar([-w/2,y,.16],[w/2,y,.16],.012,STEEL,5);
  for(let i=0;i<n;i++){const x=-w/2+.06+.135+i*.27;b.at(x,.045,0,0,0,PI/2).lathe([[0,0],[0,.112],[1.26,.112],[1.38,.085],[1.43,.040],[1.47,.034],[1.50,.045],[1.62,.045],[1.63,0]],16,mats[i%mats.length]).pop()}
  b.bar([-w/2+.1,1.74,-.06],[w/2-.1,1.74,-.06],.018,STEEL,6);for(let i=0;i<n;i++){const x=-w/2+.195+i*.27;b.bar([x,1.62,0],[x,1.74,-.06],.010,STEEL,5)}return b}
// a hoist rail through the hall with a plate hanging from it
export function hangingPlate(b,x0,x1,x,y,mat,frame){b.box((x0+x1)/2,y,0,x1-x0,.05,.20,.006,frame);b.box((x0+x1)/2,y-.12,0,x1-x0,.20,.03,.004,frame);b.box((x0+x1)/2,y-.24,0,x1-x0,.05,.20,.006,frame);
  b.box(x,y-.40,0,.62,.26,.34,.03,K.HAZARD);for(const s of[-1,1])b.at(x+s*.2,y-.24,0,PI/2,0,0).cyl(-.12,.12,.05,DARK,10,.006).pop();b.bar([x,y-.5,0],[x,y-1.05,0],.014,STEEL,6);K.torus(b,x,y-1.12,0,.07,.022,STEEL,0,0,0,12);for(const s of[-1,1])b.bar([x,y-1.16,0],[x+s*.42,y-1.56,0],.010,STEEL,5);
  b.at(x,y-2.75,0);plate(b,1.25,1.2,.10,mat,{hits:3,seed:12});b.pop();return b}

// everything that stands inside the hall, the same for both sides
export function inside(b,{mat,dark,cloth,shell,skin,paint}){const F=S+.03,z=HALL.z,A=(x,Z,r,f)=>{b.at(x,F,Z,0,r,0);f();b.pop()};
  A(2.6,z-1.95,.25,()=>armourBlock(b,mat,dark));A(-1.0,z+2.0,PI+.0,()=>press(b,paint,dark));A(3.6,z+2.3,PI/2-.5,()=>vestStand(b,cloth,shell));A(2.7,z+2.45,PI/2-.3,()=>vestStand(b,shade(cloth,.8),shell,false));A(-1.2,z-1.9,PI/2-.55,()=>skinPanel(b,skin,dark));
  A(1.0,z+2.95,PI,()=>K.workbench(b,2.0));K.onWall(b,'left',1.0,2.1,HALL.z1-.30,b=>K.tools(b,2.0,.8));b.at(0,0,z);hangingPlate(b,-3.6,HALL.x1-.4,.6,HALL.top-.42,mat,shade(dark,.9));b.pop();
  for(const x of[-2.4,.6,3.4])for(const s of[-1,1]){b.at(x,HALL.top-.34,z+s*1.7);K.striplight(b,1.8);b.pop()}return b}
// one door leaf of the hall, drawn shut. s: 1 for the right leaf, -1 for the left
export const hinge=s=>[HALL.x1+.13,0,HALL.z+s*(HALL.dw-.01)];
export function leaf(b,s,mat,dark,band){const w=HALL.dw-.03,z=HALL.z+s*(w/2+.014),h=HALL.dh-S-.05,y=S+.03+h/2,x=HALL.x1+.07;b.box(x,y,z,.06,h,w,.010,mat);for(const q of[-1,1]){b.box(x+.04,y+q*(h/2-.08),z,.05,.14,w-.02,.008,dark);b.box(x+.04,y,z+q*(w/2-.07),.05,h-.02,.13,.008,dark)}b.box(x+.04,y,z,.05,.12,w-.26,.008,dark);
  for(const q of[-1,1])K.beam(b,[x+.036,y+q*.10,z-s*(w/2-.15)],[x+.036,y+q*(h/2-.18),z+s*(w/2-.15)],.09,.03,dark,[1,0,0],.006);b.box(x+.034,1.15,z,.006,.16,w-.27,.002,band);
  for(const q of[-1.5,0,1.5])b.post(HALL.x1+.13,y+q-.10,HALL.z+s*(HALL.dw-.01),.036,.20,STEEL,10,.004);b.bar([x+.12,1.0,HALL.z+s*.16],[x+.12,1.5,HALL.z+s*.16],.018,STEEL,7);for(const q of[1.0,1.5])b.bar([x+.02,q,HALL.z+s*.16],[x+.12,q,HALL.z+s*.16],.015,STEEL,6);if(s>0)b.box(x+.035,y,HALL.z,.02,h-.04,.08,.004,dark);b.box(x-.036,y,z,.012,h-.12,w-.12,.004,shade(dark,1.1));return b}
// roof fan in its housing, and the blades that turn in it. Drawn about its own middle, on y=0
export const FAN=.62;
export function fanBase(b,mat,dark){b.box(0,.14,0,1.7,.30,1.7,.03,dark);b.at(0,.28,0);K.fanHousing(b,FAN,.55,mat,{guard:false});b.pop()}
export const blades=b=>{b.at(0,.60,0);K.fanBlades(b,FAN);b.pop()};
