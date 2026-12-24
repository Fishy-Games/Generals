// Russian Airfield: makes, rearms and repairs jets. x forward, y up, z right, metres.
// Our own design. It is put together from real things found on Soviet-built fighter bases: a ribbed concrete arch shelter with earth and
// grass over it, a heavy portal with two swinging steel gates, a strip of precast road plates, a cast concrete jet blast wall,
// a squat control block with a slanted glass cabin, two fuel tanks behind sandbags, and diamond-pattern fencing.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {vehicleMat} from '../../../core/world.js';
import * as K from '../../../core/base.js';

export const meta={
  id:'russia-airfield',name:'Airfield',faction:'russia',kind:'building',
  size:{hull:46,width:28},      // our own design size: the slab with the gravel bank round it
  contact:[23,14],              // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  dust:.55,                     // jets need swept ground, so it lies cleaner than other bases
  view:{close:48,look:2.6,soft:2.6},
  sources:['https://militarnyi.com/en/articles/air-base-protection-of-an-aircraft-what-is-needed-to-ensure-safe-aviation/','https://en.wikipedia.org/wiki/Sukhoi_Su-57','https://www.jble.af.mil/Portals/46/F-22%20Fact%20Sheet.pdf','https://en.wikipedia.org/wiki/Hardened_aircraft_shelter'],
  known:[
    'An original design, not a real airfield. A real runway is kilometres long; this one is 44 m, so take-off and landing have to be shortened for the game',
    'Real Soviet arch shelters have a hall of about 12.9 x 28 m. Ours is wider and shorter, 14.6 x 20.9 m, so a modern jet the size of an F-22 or Su-57 fits. The ribs, the earth cover and the gas channel in the back wall follow the real ones',
    'Real gates slide sideways. Ours swing, because the site has no room beside the shelter',
    'The control block, tanks and carts follow human size and photographs, not published drawings',
    'Only the shelter has an inside. The control block is closed, with dark glass',
    'The arresting wire, blast wall and stripWindsock do not move',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const {shade,mix,onWall,CONCRETE,CONCRETE_DARK,EARTH,LAMP}=K,{PI,cos,sin,abs,max,min,tan}=Math;
const CAST=mix(GRN,CONCRETE,.16,{r:.92,p:.26}),CAP=mix(GRN2,CONCRETE_DARK,.12,{r:.92,p:.4}),ROOF=mix(GRN,EARTH,.12,{r:.92,p:.4}),SOIL=mix(shade(EARTH,1.05),OLV,.62,{r:.98}),PLATE=mix(CONCRETE,DARK,.60,{r:.925,m:0,p:.4}),
  PAINTW=shade(WHT,.66,{r:.925,p:.8}),YELLOW=shade(BRASS,2.0,{r:.9,m:0,p:.6}),REDP=shade(RED,1.7,{r:.9,p:.4}),CLOTH=shade(WHT,.8,{r:.95}),MISSILE=shade(WHT,.50,{r:.55,p:.1}),NOSE=shade(CANV,.8,{r:.5});

// ---------- the main sizes
const S=.16;                                      // top of the slab
const SLAB=[-22.88,22,-13.78,13.2];               // slab: back, front, left, right
const HZ=-5.9,HB=-22.86,HI=-22.34,HM=-2.7,HF=-1.4;// shelter: middle, back wall outside and inside, portal behind and in front
const HOLE_={a:7.22,h:6.62,yv:2.1},HALL={a:7.30,h:6.72,yv:2.1},SOD={a:7.80,h:7.62,yv:2.0};
const LEAF={a:7.62,h:7.04,yv:2.2},DW=7.62,DT=.30; // gate: half width and thickness
const RZ=9.25,R0=5.2,R1=13.2;                     // strip: middle, left and right edge
const TX=18.3,TZ=-11.2;                           // control block
// outline of the portal: upright, sloped shoulder, flat top
const P0=7.86,P1=5.7,P2=5.3,PT=8.15;
function portal(t){if(t>.5){const[z,h]=portal(1-t);return[-z,h]}if(t<=.14)return[P0,2.1*t/.14];const[z,h]=K.archPoint(HOLE_,t),d=h-2.1,hit=[];hit.push(P0/max(z,1e-6));hit.push((PT-2.1)/max(d,1e-6));
  // sloped shoulder from (P0,P1) to (P2,PT)
  const A=PT-P1,B=P0-P2,C=A*P0+B*P1;hit.push((C-B*2.1)/(A*z+B*d));const k=min(...hit);return[z*k,2.1+d*k]}

function slab(b){
  const[x0,x1,z0,z1]=SLAB;b.prism([[x0,-1.3],[x1,-1.3],[x1,-.02],[x1-.35,S],[x0,S]],z0,z1,.03,CONCRETE);
  // precast road plates, 6 by 2 metres, laid like bricks. Each has two lifting loops
  for(let j=0;j<9;j++)for(let i=-1;i<4;i++){const z=-12.7+j*2.0,a=max(HF+.1,HF+.1+i*6+(j%2?3:0)),c=min(21.6,HF+.1+(i+1)*6+(j%2?3:0));if(c-a<.4||z>4.4)continue;b.box((a+c)/2,S+.006,z,c-a-.04,.03,1.96,.010,shade(CONCRETE,.84+((i*5+j*3+20)%7)*.04));for(const s of[-1,1])if(c-a>1.5)b.box((a+c)/2+s*((c-a)/2-.5),S+.022,z+s*.72,.16,.006,.08,.002,DARK)}
  for(let i=0;i<4;i++)b.box(-22.6+2.6+i*5.2,S+.006,3.55,5.16,.03,2.96,.010,shade(CONCRETE,.86+(i*5%4)*.04));
}

function strip(b){
  for(let j=0;j<4;j++)for(let i=-1;i<8;i++){const o=j%2?3:0,a=max(-22.6,-22.6+i*6+o),c=min(21.6,-22.6+(i+1)*6+o);if(c-a<.4)continue;b.box((a+c)/2,S+.012,R0+1+j*2,c-a-.035,.034,1.965,.010,shade(PLATE,.86+((i*3+j*5+14)%7)*.045))}
  const y=S+.034,m=(x,z,l,w,c,h=.006)=>b.box(x,y,z,l,h,w,.002,c);
  for(const[x,z,l]of[[8,RZ-1.55,11],[10,RZ+1.6,12],[3,RZ-1.35,7],[-13,RZ-1.5,8],[-12,RZ+1.6,9],[11,RZ+.1,5]])for(const q of[-.09,.09])m(x+q*3,z+q,l,.12,shade(PLATE,.38),.005);
  // tar in the joints that opened up
  for(let i=0;i<9;i++)m(-19+i*4.7,R0+2+(i%3)*2,3.4,.07,shade(DARK,.7),.005);
  const h=.012;for(const z of[R0+.32,R1-.36])for(let i=0;i<8;i++)m(-19.9+i*5.55,z,4.3,.16,PAINTW,h);
  for(const s of[-1,1]){for(let i=0;i<6;i++)m(s>0?19.6:-18.4,R0+1.12+i*1.16,2.8,.58,PAINTW,h);for(const q of[-1,1])m(s>0?9.6:-9.2,RZ+q*1.9,3.6,.5,PAINTW,h)}
  for(let i=0;i<4;i++)m(-6+i*4.1,RZ,2.3,.22,PAINTW,h);
  // lead-in line from the shelter to the strip
  const T=[];for(let i=0;i<=22;i++){const t=i/22;T.push([9+5.8*Math.sin(t*PI),HZ+(R0+.6-HZ)*(t*t*(3-2*t))])}b.box((HF+9)/2,S+.024,HZ,9-HF,.012,.18,.002,PAINTW);for(let i=0;i<T.length-1;i++){const[a,c]=T[i],[d,e]=T[i+1],L=Math.hypot(d-a,e-c);b.at((a+d)/2,S+.024,(c+e)/2,0,-Math.atan2(e-c,d-a),0).box(0,0,0,L+.05,.012,.18,.002,PAINTW).pop()}
  for(let i=0;i<14;i++)b.box(3+i*1.35,S+.024,4.3,.8,.012,.16,.002,REDP);
  // flush end lamps
  for(let i=0;i<9;i++)for(const[x,c]of[[21.5,mix(OLV,GLASS,.3,{r:.2})],[-20.2,shade(RED,1.9)]]){b.post(x,S+.02,R0+.8+i*.8,.11,.03,DARK,12,.006);b.post(x,S+.045,R0+.8+i*.8,.06,.02,c,10,.004)}
  // arresting wire between two concrete housings, with its brake winch on the left
  const wx=-4.2;b.bar([wx,S+.095,R0],[wx,S+.095,R1-.05],.018,STEEL,6);for(let i=0;i<8;i++)b.at(wx,S+.095,R0+.6+i*.97,0,PI/2,0).cyl(-.05,.05,.062,RUB,12,.01).pop();
  for(const z of[4.75,R1-.26]){b.box(wx,S+.13,z,.9,.26,.46,.05,CONCRETE_DARK);b.post(wx,S+.25,z,.16,.05,STEEL,18,.01)}
  b.box(wx-1.7,S+.08,3.3,2.0,.16,1.2,.02,CONCRETE_DARK);for(const s of[-1,1])b.box(wx-1.7+s*.75,S+.46,3.3,.16,.66,1.0,.03,GRN2);b.at(wx-1.7,S+.52,3.3);b.cyl(-.64,-.58,.38,GRN,26,.01);b.cyl(.58,.64,.38,GRN,26,.01);b.cyl(-.58,.58,.24,shade(STEEL,.8),22,.01);for(let i=0;i<12;i++)K.torus(b,-.52+i*.095,0,0,.25,.022,STEEL,0,PI/2,0,18);b.pop();b.bar([wx-1.2,S+.30,3.45],[wx,S+.22,4.55],.018,STEEL,5);
}

// cast wall behind the start of the strip, curved to throw jet exhaust up
function deflector(b){
  const x=-21.35,pr=[[-1.25,S-.02],[.75,S-.02],[.75,S+.12],[.20,S+.28],[-.22,S+.66],[-.52,S+1.25],[-.70,S+1.9],[-.78,S+2.55],[-1.02,S+2.55],[-1.10,S+1.0],[-1.25,S+.4]];
  for(let i=0;i<4;i++){b.at(x,0,0);b.prism(pr,R0+.03+i*2.0,R0+1.97+i*2.0,.03,shade(CAST,.94+(i%2)*.08));b.pop();for(const q of[.55,1.45]){b.at(x,0,R0+i*2+q);b.prism([[-1.42,S],[-1.0,S],[-.98,S+2.2],[-1.08,S+2.2]],-.09,.09,.02,CAP);K.torus(b,-.90,S+2.57,0,.06,.014,STEEL,0,0,0,10);b.pop()}
    for(const y of[.9,1.7])for(const q of[.4,1.0,1.6])b.post(x-.36-(y-.7)*.28,S+y-.02,R0+i*2+q,.03,.02,DARK,6,.002)}
  for(let i=0;i<8;i++)b.box(x-.90,S+2.44,R0+.5+i*1.0,.255,.16,.5,.008,i%2?PAINTW:REDP);
}

// earth over the arch: v runs over it from right to left
const sod=(u,v)=>{const x=HB+.5+(HM-HB-.4)*u,t=.135+.73*v,[z,h]=K.archPoint(SOD,t),n=.07*sin(u*23+v*9)+.05*sin(u*51+v*27)+.05*sin(v*41+u*13);return[x,h+S-.05+n*.8,z*(1+n*.006)]};
// grass grows in tufts: blades gather round 1,300 spots
const tuft=(u,v)=>{const i=Math.floor(u*46),j=Math.floor(v*28),h=(p,q)=>{const s=sin(i*p+j*q)*43.7;return s-Math.floor(s)};return sod(min(.995,(i+.15+.7*h(12.9,78.2)+(u*46-i-.5)*.45)/46),.03+.94*min(1,(j+.15+.7*h(39.3,11.1)+(v*28-j-.5)*.45)/28))};
function shelter(b){
  b.at(0,0,HZ);
  // foot walls with ribs, holding the earth
  for(const s of[-1,1]){b.box((HB+HM)/2+.2,1.10,s*7.60,HM-HB-.4,2.1,.50,.04,CAST);b.box((HB+HM)/2+.2,2.20,s*7.60,HM-HB-.4,.20,.52,.03,CAP);for(let i=0;i<9;i++)b.box(HB+1.5+i*2.3,1.02,s*7.80,.34,2.0,.10,.02,CAP);for(let i=0;i<8;i++)b.box(HB+2.65+i*2.3,.62,s*7.855,.16,.10,.02,.004,HOLE)}
  K.surface(b,(u,v)=>sod(u,v),46,26,SOIL);K.turf(b,tuft,5200,[shade(CANV,1.9),shade(CANV,1.4),shade(OLV,2.0),shade(OLV,1.6),shade(OLV,1.2)],8);
  // portal: thick wall that stands above the earth
  K.archWall(b,HM,HF,HOLE_,portal,CAST,{n:22,bevel:.018,y:S-.02});K.archWall(b,HF-.02,HF+.06,HOLE_,{a:7.42,h:6.86,yv:2.15},GRN2,{n:18,bevel:.008,y:S-.02});
  b.box((HM+HF)/2,PT+S+.02,0,HF-HM+.24,.22,P2*2+.2,.03,CAP);for(const s of[-1,1]){const a=[(HM+HF)/2,PT+S+.02,s*(P2+.05)],c=[(HM+HF)/2,P1+S,s*(P0+.02)];K.beam(b,a,c,.20,HF-HM+.24,CAP,[1,0,0],.03)}
  // back wall with the gas channel: a deep hood over the grille
  const N=24,q=x=>[...Array(N+1).keys()].map(i=>{const[z,h]=K.archPoint({a:7.84,h:7.95,yv:2.1},i/N);return[x,h+S-.05,z]});b.loft(q(HB),q(HB+.62),.03,CAST);b.loft(q(HI-.12),q(HI),.01,CAST);
  b.at(HB,0,0,0,-PI/2,0);b.at(0,S+2.1,-.02);b.box(0,0,.02,5.0,2.2,.03,.004,HOLE);for(let i=0;i<6;i++)b.box(-2.1+i*.84,0,.05,.12,2.2,.06,.01,CAP);for(let i=0;i<7;i++)b.at(0,-.95+i*.32,.045,.6,0,0).box(0,0,0,4.9,.03,.24,.004,DARK).pop();K.frame(b,-2.5,2.5,-1.1,1.1,CAP,{w:.26,d:.05});b.pop();
  b.at(-5.2,S,-.03);b.box(0,1.08,.03,1.1,2.16,.04,.01,CAP);b.box(0,1.04,.055,.88,1.98,.03,.02,GRN);K.torus(b,.18,1.1,.085,.11,.013,STEEL,0,0,0,16);b.pop();b.pop();
  // floor rail the gates' wheels run on, hinge blocks, guide boards, lamps
  for(const s of[-1,1]){const z0=s*DW,r=6.7,A=[...Array(17).keys()].map(i=>{const a=i/16*PI/2;return[HF+.40+sin(a)*r,S+.022,z0-s*cos(a)*r]});for(let i=0;i<16;i++)K.beam(b,A[i],A[i+1],.02,.12,STEEL,[(A[i+1][2]-A[i][2]),0,-(A[i+1][0]-A[i][0])].map((v,k,q)=>v/Math.hypot(q[0],q[2])),.004);
    for(const y of[.9,2.3,3.7])b.box(HF+.10,S+y,s*(DW+.05),.24,.36,.34,.03,GRN2);for(let i=0;i<5;i++)b.box(HF+.005,S+.35+i*.42,s*7.80,.03,.21,.10,.004,i%2?PAINTW:REDP);
    for(const z of[2.2,4.6]){b.at(HF,7.62,s*z,0,PI/2,0);K.bulkhead(b);b.pop()}}
  b.prism([[HF-.02,PT-.02],[HF+.55,PT-.12],[HF+.55,PT-.02],[HF-.02,PT+.16]],-5.0,5.0,.02,CAP);
  // vents out of the earth, camouflage pegs, lightning rods
  for(const[x,h]of[[-18.6,.95],[-12.9,.95],[-7.2,.95]]){const y=SOD.h;b.post(x,y-.2,0,.20,h,GRN2,18,.01);for(let i=0;i<4;i++){const a=i*PI/2;b.bar([x+cos(a)*.18,y+h-.3,sin(a)*.18],[x+cos(a)*.34,y+h-.08,sin(a)*.34],.012,STEEL,4)}b.post(x,y+h-.10,0,.42,.09,GRN2,22,.03);b.post(x,y+h-.02,0,.32,.08,GRN,22,.04)}
  for(const s of[-1,1])b.post((HM+HF)/2,PT+S+.10,s*4.6,.018,1.6,STEEL,6,.003);
  b.pop();
}

// inside: ribbed concrete, whitewashed above and green below, darker towards the back
function inside(b){
  b.at(0,0,HZ);const n=7,L=(HM+.1-HI)/n,k=i=>.56+.07*i,D=(m,q=.72)=>shade(m,q),W=HALL.a,LIME=mix(WHT,CONCRETE,.55,{r:.94,p:.5});
  for(let i=0;i<n;i++){const x0=HI+i*L;K.vault(b,x0,x0+L,HALL,shade(LIME,k(i)*.75),{rings:1,groove:0,inside:true,nv:30,y:S-.05});b.box(x0+L/2,S+.006,0,L-.03,.02,W*2,.004,shade(CONCRETE,k(i)*.76));
    // stiffening ribs
    for(const q of[.0,.5]){const A={a:W-.07,h:HALL.h-.09,yv:2.1},P=[...Array(17).keys()].map(j=>{const[z,h]=K.archPoint(A,j/16);return[x0+q*L+.12,h+S-.05,z]});for(let j=0;j<16;j++){const m=[0,(P[j][1]+P[j+1][1])/2-1.6,(P[j][2]+P[j+1][2])/2],g=Math.hypot(m[1],m[2]);if(q||i)K.beam(b,P[j],P[j+1],.24,.16,shade(LIME,k(i)*.66),[0,m[1]/g,m[2]/g],.012)}}
    for(const s of[-1,1]){b.box(x0+L/2,S+.75,s*(W-.01),L-.02,1.5,.03,.004,shade(GRN,k(i)*1.35));b.box(x0+L/2,S+1.53,s*(W-.014),L-.02,.06,.03,.004,shade(RED,k(i)*1.6))}
    const y=K.archTop(HALL,0)+S-.30;b.at(x0+L*.75,y,0);b.at(0,0,0,0,PI/2,0);b.box(0,.04,0,1.7,.08,.34,.015,DARK);b.box(0,-.01,0,1.6,.03,.26,.006,LAMP);b.pop();b.pop();for(const s of[-1,1]){const z=s*4.2,yy=K.archTop(HALL,z)+S-.24;b.at(x0+L*.75,yy,z,s*.55,0,0);b.post(0,-.10,0,.17,.10,DARK,16,.03);b.post(0,-.14,0,.13,.05,LAMP,16,.02);b.pop()}}
  for(const z of[-.32,.32])b.bar([HI+.1,K.archTop(HALL,z)+S-.17,z],[HM,K.archTop(HALL,z)+S-.17,z],.022,DARK,5);
  b.box((HI+HF)/2,S+.02,0,HF-HI-1.2,.012,.18,.002,shade(PAINTW,.75));for(const s of[-1,1])for(let i=0;i<12;i++)b.box(HI+1.2+i*1.62,S+.02,s*5.7,1.0,.012,.12,.002,D(REDP));b.box(-7.0,S+.022,0,.18,.012,1.8,.002,shade(PAINTW,.75));
  // back wall: gas channel grille, second door, racks, fire board
  const xb=HI+.02;for(let i=0;i<7;i++){const z=-6+i*2,h=K.archTop(HALL,min(7.1,abs(z)+1))-.1;b.box(xb,S+h/2,z,.05,h,1.97,.008,D(LIME,.44));b.box(xb+.02,S+.75,z,.05,1.5,1.98,.006,D(GRN,.7))}
  b.box(xb+.05,S+2.9,0,.05,1.8,4.8,.008,HOLE);for(let i=0;i<7;i++)b.box(xb+.09,S+2.9,-2.1+i*.7,.06,1.8,.10,.008,D(GRN2));for(let i=0;i<5;i++)b.box(xb+.08,S+2.2+i*.35,0,.04,.05,4.8,.006,D(STEEL));
  onWall(b,'front',xb+.04,S,5.0,b=>K.door(b,D(GRN2,.8),D(GRN2,.6),{lamp:false,slit:false}));onWall(b,'front',xb+.04,S,1.6,b=>K.shelves(b,2.4,1.8,3,[D(OLV),D(GRN),D(CAN2)],{seed:61,d:.42}));onWall(b,'front',xb+.04,S,-1.5,b=>K.shelves(b,1.6,1.8,3,[D(OLV),D(CANV,.6),D(GRN2)],{seed:62,d:.42}));
  onWall(b,'front',xb+.04,1.55,-4.5,b=>{b.box(0,0,.02,1.5,1.2,.035,.006,D(REDP));for(const x of[-.5,-.15])b.bar([x,-.45,.06],[x,.35,.06],.015,CANV,6);b.box(-.5,-.38,.06,.20,.26,.012,.004,STEEL);b.box(-.10,.32,.06,.20,.09,.02,.004,STEEL);b.at(.35,.05,.12,0,0,-PI/2).lathe([[-.02,.145],[0,.15],[.28,.05],[.30,0]],16,D(RED,1.4)).pop()});
  // low stores along both walls. Wings pass over them
  for(const[x,s,w,h,d,m]of[[-20.1,1,1.2,.55,.6,OLV],[-13.4,1,1.3,.5,.6,GRN2],[-5.0,1,1.2,.7,.6,OLV],[-20.4,-1,1.1,.6,.6,CAN2],[-4.6,-1,1.0,.6,.6,GRN2]]){b.at(x,S+(h===.4?.56:0),s*(W-.55),0,s>0?PI:0,0);K.crate(b,w,h,d,D(m,.85));b.pop()}
  for(const x of[-18.1,-17.5,-7.6])K.barrel(b,x,S,-(W-.46),D(GRN,1));for(let i=0;i<2;i++){b.at(-6.6-i*.2,S,W-.38,0,PI/2,0);K.jerryCan(b,D(OLV,.8));b.pop()}
  // compressed air bottles on a trolley, ground power cart with its cable
  for(const s of[1]){b.at(-16.2,S,s*(W-.75));b.box(0,.26,0,2.3,.08,.8,.012,D(GRN2));for(const u of[-.8,.8])for(const v of[-.38,.38])b.at(u,.17,v,0,PI/2,0).cyl(-.05,.05,.17,RUB,16,.02).pop();for(const[v,y]of[[-.25,.43],[0,.43],[.25,.43],[-.125,.65],[.125,.65]])b.at(-.9,y,v).lathe([[0,0],[.02,.09],[.08,.115],[1.45,.115],[1.60,.05],[1.68,.05],[1.70,0]],14,D(GLASS,1.8)).pop();b.pop()}
  b.at(-10.6,S,W-.78);b.box(0,.58,0,2.0,.66,.84,.05,D(GRN,1));b.box(0,.22,0,2.1,.10,.8,.012,DARK);for(const u of[-.7,.7])for(const v of[-.36,.36])b.at(u,.18,v,0,PI/2,0).cyl(-.06,.06,.18,RUB,16,.02).pop();b.at(0,.62,-.43,0,PI,0);K.louvre(b,.9,.36,DARK,D(GRN2),4);b.pop();b.tube([[-.9,.6,-.4],[-1.3,.35,-.7],[-1.7,.05,-.9],[-2.4,.04,-1.5],[-2.6,.04,-2.4]],.03,RUB,6,18);b.pop();
  for(const s of[-1,1]){for(const x of[-14.6,-5.9]){b.box(x,1.95,s*(W-.09),.55,.75,.14,.012,D(GRN2,.9));for(let i=0;i<4;i++)b.box(x-.14+(i%2)*.28,2.08-(i>>1)*.24,s*(W-.165),.10,.12,.02,.004,i?DARK:RED)}for(const y of[1.72,1.80])b.bar([HI+.2,y,s*(W-.17)],[HM-.1,y,s*(W-.17)],.02,D(STEEL),6);b.post(-3.6,S+.7,s*(W-.13),.07,.45,D(REDP,1),12,.02);for(const x of[-11.2,-11.6])b.prism([[x,S],[x+.30,S],[x+.15,S+.17]],s*4.6-.3,s*4.6+.3,.01,D(REDP))}
  b.pop();
}

function block(b){
  // cast lower part with sloping walls, storey band, slanted glass cabin
  const w=2.25,H=5.0;b.at(TX,0,TZ);const o=(g,y)=>[[-w-g,-w-g],[w+g,-w-g],[w+g,w+g],[-w-g,w+g]];K.cast(b,o(.12,0),o(0,0),S-.02,H,4,CAST);
  const lid=(g,y)=>o(g).map(([x,z])=>[x,y,z]);b.loft(lid(.10,H-.02),lid(.38,H+.14),.02,CAP);b.loft(lid(.38,H+.139),lid(.38,H+.32),.03,CAP);b.loft(lid(.30,H+.319),lid(.30,H+.335),.004,ROOF);
  K.controlCab(b,{n:4,rot:.5,panes:3,r0:2.55,r1:3.12,y0:H+.33,y1:H+1.18,y2:H+2.72,wall:CAST,dark:GRN2,roof:ROOF,post:.13});
  const y=H+.335,r=w+.30;K.railing(b,[[r,y,r],[r,y,-r],[-r,y,-r],[-r,y,r],[r,y,r]],GRN2,{kick:false});
  onWall(b,'front',w+.02,S,.9,b=>K.door(b,GRN,GRN2,{slit:false}));b.box(w+.6,S+.05,.9,.9,.10,1.4,.012,DARK);
  onWall(b,'front',w+.02,3.9,-.2,b=>K.embrasure(b,2.6,.42,CAP,GRN2));onWall(b,'back',-w-.02,3.9,0,b=>K.embrasure(b,2.6,.42,CAP,GRN2));onWall(b,'front',w+.05,1.7,-1.1,b=>K.louvre(b,.9,.7,DARK,GRN2));onWall(b,'back',-w-.05,1.5,.6,b=>K.louvre(b,1.0,.8,DARK,GRN2));
  // steel stairs up the right side to the upper door
  const n=15,run=.26,rise=(3.0-S)/n;b.at(w+.75,S,w+.72,0,PI,0);K.stairs(b,n,GRN2,DARK,{rise,run,w:.95});b.pop();const lx=w+.75-n*run;b.box(lx-.62,2.97,w+.68,1.26,.06,1.10,.008,DARK);b.box(lx-.62,2.89,w+.68,1.22,.10,1.06,.01,GRN2);for(const x of[lx-1.16,lx-.10])b.box(x,(S+2.85)/2,w+1.14,.10,2.85-S,.10,.012,GRN2);K.railing(b,[[lx,3.0,w+1.18],[lx-1.2,3.0,w+1.18],[lx-1.2,3.0,w+.1]],GRN2);b.box(lx-.62,3.0+1.05,w+.03,1.0,2.1,.10,.012,GRN2);b.box(lx-.62,3.0+1.03,w+.09,.82,1.96,.03,.02,GRN);b.bar([lx-.90,4.0,w+.15],[lx-.78,4.0,w+.15],.012,STEEL,5);b.box(lx-.62,5.0-.02-.0,w+.30,1.3,.05,.45,.01,GRN2);
  // roof kit: pedestal for the radar, whips, a wind gauge, lamps, periscope sight
  const t=H+3.05;b.post(-.1,t,.1,.34,.06,CAP,22,.01);b.post(-.1,t+.05,.1,.17,.72,GRN2,18,.01);b.post(-.1,t+.75,.1,.24,.14,DARK,20,.012);for(const[x,z,h]of[[-1.9,-1.9,3.4],[1.9,-1.9,2.6]]){b.at(x,t-.02,z);K.whip(b,h,-.04);b.pop()}
  b.post(1.7,t,1.7,.03,1.3,STEEL,8);for(let i=0;i<3;i++){const a=i/3*2*PI;b.bar([1.7,t+1.25,1.7],[1.7+cos(a)*.2,t+1.25,1.7+sin(a)*.2],.008,STEEL,4);b.at(1.7+cos(a)*.2,t+1.25,1.7+sin(a)*.2).bag(0,0,0,.08,.06,.08,DARK,1,8).pop()}b.box(-1.5,t+.12,1.4,.8,.24,.8,.03,GRN2);b.post(1.8,t,-.2,.05,.10,DARK,10);b.post(1.8,t+.09,-.2,.06,.12,RED,12,.02);
  onWall(b,'left',0,0,-w-.10,b=>{K.ladder(b,S+.3,H+1.2,GRN2,{cage:2.6});b.box(1.2,1.2,.10,.6,.9,.2,.015,GRN2);K.line(b,[[1.2,1.6,.1],[1.2,H-.1,.0]],.03,DARK,6)});
  b.pop();
  // flag
  const fx=21.2,fz=-7.0;b.post(fx,S-.05,fz,.20,.28,CONCRETE,18,.03);b.post(fx,S+.2,fz,.05,7.6,shade(WHT,.65,{r:.5}),14,.01);b.post(fx,S+7.8,fz,.08,.11,BRASS,12,.045);b.at(fx-.05,S+6.1,fz,0,-.95,0);const F=[shade(RED,1.25,{r:.95}),shade(GLASS,2.6,{r:.95,m:0}),shade(WHT,.85,{r:.95})];K.flag(b,2.3,1.45,(u,v)=>F[Math.floor(v*3)],18,12);b.pop();
}

function stores(b){
  // fuel point: two tanks on saddles behind sandbags, joined by a pipe with valves
  const x=12.9,z=-12.0;b.box(x,S+.05,z,4.2,.10,3.0,.02,CONCRETE_DARK);
  for(const q of[-.72,.72]){b.at(x-.15,S+1.02,z+q);b.lathe([[-1.55,0],[-1.52,.25],[-1.42,.50],[-1.28,.62],[1.28,.62],[1.42,.50],[1.52,.25],[1.55,0]],30,GRN);for(const u of[-.8,.8])b.cyl(u-.04,u+.04,.64,GRN2,30,.008);b.post(-.3,.60,0,.18,.12,GRN2,18,.02);b.post(.6,.60,0,.04,.30,DARK,10);b.pop();for(const u of[-.95,.65])b.box(x+u,S+.30,z+q,.30,.50,1.0,.03,CONCRETE);b.bar([x+1.38,S+1.02,z+q],[x+1.72,S+1.02,z+q],.05,GRN2,8);K.torus(b,x+1.62,S+1.24,z+q,.10,.014,shade(RED,1.5),PI/2,0,0,14);b.bar([x+1.62,S+1.02,z+q],[x+1.62,S+1.24,z+q],.015,STEEL,5)}
  K.line(b,[[x+1.72,S+1.02,z-.72],[x+1.72,S+1.02,z+.72]],.05,GRN2,8);K.line(b,[[x+1.72,S+1.02,z+.72],[x+1.72,S+.35,z+.72],[x+1.72,S+.35,z+1.5]],.05,GRN2,8);b.box(x+1.72,S+.45,z+1.62,.55,.75,.5,.04,GRN2);b.at(x+1.72,S+.62,z+1.88,0,-PI/2,0).cyl(0,.05,.11,WHT,18,.01).pop();b.tube([[x+1.4,S+.35,z+1.7],[x+.8,S+.05,z+1.9],[x,S+.04,z+2.3],[x-.8,S+.04,z+2.0],[x-1.3,S+.05,z+2.2]],.036,RUB,7,22);
  K.sandbags(b,[[x-2.2,z+1.45],[x+1.2,z+1.45]],5,{y:S,seed:71,mat:shade(CAN2,1.15),seg:7});
  // stores by the control block and the right edge
  for(const[X,Z,w,h,d,m,y,r]of[[21.0,-12.6,1.1,.6,.7,OLV,0,-.08],[21.0,-12.6,.9,.45,.6,GRN2,.6,.06],[16.6,-6.6,1.2,.5,.7,GRN2,0,.1],[17.0,1.9,1.1,.45,.6,OLV,0,.05]]){b.at(X,S+y,Z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const[X,Z]of[[21.2,-11.6],[21.4,-11.0]])K.barrel(b,X,S,Z,GRN);
  // tow bar and marker posts along the strip
  b.at(19.0,S,2.9);K.line(b,[[-2.1,.14,0],[1.7,.14,0]],.05,REDP,8);b.box(1.8,.16,0,.3,.10,.36,.02,DARK);K.torus(b,-2.18,.14,0,.09,.022,STEEL,PI/2,0,0,14);for(const s of[-1,1])b.at(.4,.14,s*.22,0,PI/2,0).cyl(-.05,.05,.14,RUB,16,.02).pop();b.bar([.4,.14,-.25],[.4,.14,.25],.02,STEEL,6);b.pop();
  for(let i=0;i<22;i++)b.box(-21.6+i*2.0,S+.05,R1-.08,1.96,.14,.16,.025,i%2?CONCRETE_DARK:shade(CONCRETE,.9));
  b.at(21.2,S,1.4);K.stripWindsock(b,5.2,GRN2,[shade(RED,2.2,{r:.95}),CLOTH]);b.pop();
}

// one gate, drawn shut, relative to the middle of the shelter. s: 1 right, -1 left
function gate(s){const b=new Builder(),x0=HF+.08,x1=x0+DT,top=z=>K.archTop(LEAF,z)+S-.03,y0=S+.07,a=s>0?.012:-DW,c=s>0?DW:-.012,n=12,P=x=>[[x,y0,a],[x,y0,c],...[...Array(n+1).keys()].map(i=>{const z=c-(c-a)*(1-cos(i/n*PI))/2;return[x,top(z)-.01,z]})].filter((p,i,A)=>!i||Math.hypot(p[1]-A[i-1][1],p[2]-A[i-1][2])>.02);
  b.at(0,0,HZ);b.loft(P(x0+.03),P(x1-.04),.03,GRN2);const L=c-a;
  // welded plates between channel ribs
  const at=u=>s*(.012+u*(DW-.012)),col=[0,.25,.5,.75,1],row=[y0+.12,1.75,3.40,5.05];
  for(let i=0;i<4;i++){const u=min(at(col[i]),at(col[i+1]))+.10,v=max(at(col[i]),at(col[i+1]))-.10;for(let j=0;j<4;j++){const lo=row[j]+.10,hi=(row[j+1]??7.6)-.10,t=[0,.25,.5,.75,1].map(k=>v-(v-u)*k),q=x=>[[x,lo,u],[x,lo,v],...t.map(z=>[x,min(hi,top(z)-.18),z])];if(q(0).slice(2).every(p=>p[1]>lo+.12))b.loft(q(x1-.05),q(x1-.012),.012,GRN)}}
  for(const y of row.slice(1)){const e=DW*Math.sqrt(max(0,1-max(0,(y+.25-S-LEAF.yv)/(LEAF.h-LEAF.yv))**2)),w=min(DW,e)-.05;b.box(x1+.03,y,s*(w/2+.03),.12,.18,w,.02,GRN2);b.box(x1+.092,y,s*(w/2+.03),.02,.08,w-.1,.004,shade(GRN2,.8))}
  for(const u of col.slice(1,4)){const z=at(u),h=top(z)-.16-y0;b.box(x1+.01,y0+h/2,z,.08,h,.15,.016,GRN2)}
  for(const y of[y0+.2])for(let i=0;i<11;i++)b.at(x1-.01,y-.10,s*(.35+i*.67)).lathe([[0,.024],[.024,.021],[.024,0]],6,STEEL).pop();
  // hinge arms on the jamb, wheel at the free end, winch wheel and locking bars, ladder rungs
  for(const y of[.9,2.3]){b.box(x1+.05,S+y,s*(DW-.75),.12,.24,1.5,.02,GRN2);b.post(HF+.08+DT,S+y-.18,s*DW,.09,.36,STEEL,16,.01)}
  b.box(x1+.12,S+.33,s*.92,.34,.34,.44,.03,GRN2);b.at(x1+.12,S+.19,s*.92,0,0,0).cyl(-.06,.06,.16,STEEL,20,.02).pop();
  const zc=s*.62,yc=S+1.45;b.at(x1,yc,zc).cyl(0,.20,.05,STEEL,12,.006).pop();K.torus(b,x1+.22,yc,zc,.28,.024,STEEL,0,PI/2,0,24);for(let i=0;i<3;i++){const q=i*PI/3;b.bar([x1+.22,yc+sin(q)*.28,zc+cos(q)*.28],[x1+.22,yc-sin(q)*.28,zc-cos(q)*.28],.014,STEEL,5)}for(const q of[-1,1])b.bar([x1+.05,yc+q*.1,zc],[x1+.05,yc+q*(q>0?4.6:1.15),zc],.026,STEEL,7);
  if(s<0){b.at(x1-.01,S+.08,-2.86,0,PI/2,0);b.box(0,1.0,.03,1.1,2.02,.05,.012,GRN2);b.box(0,.98,.06,.86,1.84,.03,.02,GRN);b.bar([.28,.95,.11],[.28,1.15,.11],.014,STEEL,5);for(const y of[.4,1.6])b.box(-.42,y,.08,.16,.10,.04,.008,STEEL);b.pop();}
  // inner face
  for(const y of[1.4,3.1,4.8]){const e=min(DW,DW*Math.sqrt(max(0,1-max(0,(y+.2-S-LEAF.yv)/(LEAF.h-LEAF.yv))**2)))-.5;b.box(x0+.008,y,s*(e/2+.05),.05,.16,e,.012,GRN)}
  if(s>0)b.box(x1+.0,(y0+top(0))/2,.0,.05,top(0)-y0-.2,.18,.012,GRN2);
  return b.geometry()}

export function build(){
  const mat=vehicleMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['shelter',shelter],['control_block',block],['strip',strip],['shelter_inside',inside],['blast_wall',deflector],['stores',stores],['bank',b=>K.gravelBank(b,SLAB,[.12,1,.2,.8],S-.03,-1.2,[mix(CANV,WHT,.10,{r:.98}),CONCRETE,shade(EARTH,1.4),CONCRETE_DARK,shade(CANV,1.3)],{blades:[shade(CANV,2.0),shade(CANV,1.6),shade(OLV,1.4)],seed:9})]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('edge_light',shape(b=>K.stripLight(b,LAMP,REDP)),[4.98,R1-.20].flatMap(z=>[-19.2,-13.7,-8.2,-2.7,2.8,8.3,13.8,19.3].map(x=>[x,z<6?S:S+.10,z])));
  copies('missile_cart',shape(b=>K.missileCart(b,GRN,GRN2,MISSILE,NOSE)),[[16.6,S,-2.2,-.08],[17.0,S,.1,.06]]);
  copies('fence_panel',shape(b=>K.fencePanel(b)),[[7.9,S,-13.62]]);
  copies('tank_tooth',shape(b=>K.tooth(b)),[[21.2,S-.02,-5.4,.1],[21.25,S-.02,-3.6,-.1],[21.2,S-.02,-1.8,.2]]);
  copies('generator',shape(b=>K.generator(b,GRN,GRN2)),[[14.2,S,1.2]]);
  copies('floodlight',shape(b=>K.floodlight(b,5.2,GRN2)),[[-.6,S,3.6,-.25],[10.1,S,-13.2,.3]]);
  // gates
  const moving=[1,-1].map(s=>{const name=s>0?'gate_right':'gate_left';return{node:K.hinged(root,mk(gate(s),''),name,[HF+.08+DT,0,HZ+s*DW]),name,axis:[0,1,0],limits:s>0?[-90,0]:[0,90],moves:{doors:[[0,0],[1,-90*s]]}}});
  // turning radar: two reflectors back to back
  const spin=new THREE.Group();spin.name='radar';spin.position.set(TX-.1,0,TZ+.1);spin.rotation.y=.5;spin.add(mk(shape(b=>{const y=8.94;b.post(0,y-.02,0,.15,.16,GRN2,18,.01);b.box(0,y+.36,0,.42,.44,.70,.04,GRN);
    for(const s of[1,-1]){b.push(new THREE.Matrix4().makeRotationY(s>0?0:PI));const w=s>0?2.9:1.9,h=s>0?.80:1.25,X=(u,v)=>.52-.5*(v-.45)**2*h-.42*(u-.5)**2,Y=v=>y+.10+v*h,Z=u=>(.5-u)*w*1;K.surface(b,(u,v)=>[X(u,v),Y(v),Z(u)],10,6,shade(GRN,1.3));K.surface(b,(u,v)=>[X(1-u,v)-.04,Y(v),Z(1-u)],10,6,GRN2);for(const v of[0,1])b.tube([...Array(9).keys()].map(i=>[X(i/8,v)-.02,Y(v),Z(i/8)]),.022,GRN2,5,14);for(const u of[0,1])b.tube([0,.25,.5,.75,1].map(v=>[X(u,v)-.02,Y(v),Z(u)]),.022,GRN2,5,8);for(const u of[.25,.75])b.bar([.1,y+.4,Z(u)*.3],[X(u,.5)-.04,Y(.5),Z(u)],.022,GRN2,5);b.bar([.2,y+.18,0],[1.1,y+.42,0],.024,GRN2,6);b.box(1.12,y+.46,0,.12,.12,.34,.015,DARK);b.pop()}}),'radar_mesh'));root.add(spin);
  // markings
  const text=(t,ink,k=.98)=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*k}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54)};
  for(const[t,x,d,seed]of[['09',-14.6,1,3],['27',15.2,-1,5]]){const m=decal(text(t,'#b9b4a6'),3.2,2.7,256,seed);m.position.set(x,S+.0355,RZ);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,d),new THREE.Vector3(d,0,0),new THREE.Vector3(0,1,0)));root.add(m)}
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(3.2,0,HZ);root.add(spawn);
  return{root,spawn,moving,radars:[{node:spin,name:'radar',axis:'y',speed:.8}]}}
