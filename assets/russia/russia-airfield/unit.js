// Russian Airfield: keeps, rearms and repairs jets. It starts with one shelter and grows. x forward, y up, z right, metres.
// Our own design. It is put together from real things found on Soviet-built air bases: ribbed concrete arch shelters with earth and grass over
// them, heavy portals with two swinging steel gates, a strip of precast road plates, a cast concrete jet blast wall, a squat control block with
// a slanted glass cabin, and a wide repair hall for bombers with a stepped roof and concertina doors.
// The ground plan is in core/base-airfield.js and is shared with the other side.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {vehicleMat} from '../../../core/world.js';
import * as K from '../../../core/base.js';
import {STATES,TOP,DEEP,STRIP,SIDE,BAY,FIGHTER,hangarZ,leftEdge,HALL,FRAMING} from '../../../core/base-airfield.js';
import {showState} from '../../../core/states.js';
export {FRAMING as framing};

export const meta={
  id:'russia-airfield',name:'Airfield',faction:'russia',kind:'building',
  size:{hull:72.5,width:131},   // our own design size: the whole site with every piece in place
  contact:[22.5,17.4],          // half length and half width of the smallest size
  shelter:[0,-5],               // no running gear to keep dark
  dust:.55,                     // jets need swept ground, so it lies cleaner than other bases
  view:{close:50,look:2.8,soft:2.6,doors:[
    ['2 hangars, doors open',{doors:1},[.66,.75,.10,0,0,0],0,0,'2 hangars'],['4 hangars',{},[.62,.62,.34,0,0,0],0,0,'4 hangars'],
    ['Big hangar, doors open',{doors:1},[.70,1.02,.02,0,0,0],0,0,'Big hangar'],['Biggest size, from above',{doors:1},[.50,.75,.62,0,0,0],0,0,'Big hangar']]},
  sources:['https://militarnyi.com/en/articles/air-base-protection-of-an-aircraft-what-is-needed-to-ensure-safe-aviation/','https://en.wikipedia.org/wiki/Sukhoi_Su-57','https://en.wikipedia.org/wiki/Tupolev_Tu-95','https://www.jble.af.mil/Portals/46/F-22%20Fact%20Sheet.pdf','https://en.wikipedia.org/wiki/Hardened_aircraft_shelter'],
  known:[
    'An original design, not a real airfield. A real runway is kilometres long; this one is 44 m, so take-off and landing have to be shortened for the game',
    'Real Soviet arch shelters have a hall of about 12.9 x 28 m. Ours is wider and shorter, 15 x 21 m, so a modern jet the size of an F-22 or Su-57 fits',
    'Real shelter gates slide sideways. Ours swing, because the shelters stand too close together',
    'There is no room for a jet to turn round at the start of the strip, so a tug has to push it back to the blast wall, and back into its shelter',
    'The big hangar has no strip long enough for a bomber. The giant rolls straight out to the front edge, and the game has to shorten its take-off',
    'The strip lies 0.6 m further from the shelters than on the plan shared by both sides, so a passing Su-57 clears the first shelter by 0.3 m',
    'The shelters share one shape. They differ in number, stores, stains and what stands on the roof',
    'The control block, tanks and carts follow human size and photographs, not published drawings',
    'The control block is closed, with dark glass',
    'The arresting wire, blast wall and windsock do not move',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const {shade,mix,onWall,plain,CONCRETE,CONCRETE_DARK,EARTH,LAMP}=K,{PI,cos,sin,abs,max,min}=Math;
const CAST=mix(GRN,CONCRETE,.16,{r:.92,p:.26}),CAP=mix(GRN2,CONCRETE_DARK,.12,{r:.92,p:.4}),ROOF=mix(GRN,EARTH,.12,{r:.92,p:.4}),SOIL=mix(shade(EARTH,1.05),OLV,.62,{r:.98}),PLATE=mix(CONCRETE,DARK,.60,{r:.925,m:0,p:.4}),
  CONC=mix(CONCRETE,GRN,.22,{r:.94,p:.4}),CONC2=mix(CONCRETE_DARK,GRN2,.22,{r:.94,p:.4}),PAINTW=shade(WHT,.66,{r:.925,p:.8}),REDP=shade(RED,1.7,{r:.9,p:.4}),CLOTH=shade(WHT,.8,{r:.95}),MISSILE=shade(WHT,.50,{r:.55,p:.1}),NOSE=shade(CANV,.8,{r:.5}),LIME=mix(WHT,CONCRETE,.55,{r:.94,p:.5}),OIL=shade(DARK,.8,{r:.8,m:0});

// ---------- the main sizes
const S=TOP,X0=STRIP.x[0],X1=22;                  // top, back and front of the ground
const HB=X0,HI=-22.45,HM=-2.7,HF=FIGHTER.x[1];    // shelter: back wall outside and inside, portal behind and in front
const HOLE_={a:7.36,h:6.62,yv:2.6},ARCH={a:7.45,h:6.72,yv:2.6},SOD={a:7.78,h:7.62,yv:2.4};
const LEAF={a:7.72,h:7.04,yv:2.7},DW=7.72,DT=.30; // gate: half width and thickness
// The strip lies 0.6 m further out than the plan says: a jet 14.1 m wide on the plan's own middle line would hit the first shelter
const RZ=STRIP.z+.6,R0=RZ-STRIP.half,R1=RZ+STRIP.half;
const LX=14.9,LR=5;                              // the lane past the shelters: its middle line, and the bends into it
const TX=-13.6,TZ=18.7;                           // control block
const HC=HALL.z;                                  // middle of the big hall
// a straight member with square edges: 12 triangles. w across, d towards out
const stick=(b,a,c,w,d,mat,out=[0,1,0])=>{const A=new THREE.Vector3(...a),x=new THREE.Vector3(...c).sub(A),L=x.length();x.normalize();const z=x.clone().cross(new THREE.Vector3(...out)).normalize(),y=z.clone().cross(x);b.push(new THREE.Matrix4().makeBasis(x,y,z).setPosition(A.addScaledVector(x,L/2))).geo(new THREE.BoxGeometry(L,d,w),mat,.2).pop()};
// plain railing, stairs, storage rack and window frame, for places nobody sees close up
const rails=(b,pts,m,gap=2)=>{for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i],L=Math.hypot(...a.map((v,k)=>c[k]-v)),n=max(1,Math.round(L/gap)),up=(p,y)=>[p[0],p[1]+y,p[2]];for(const y of[.55,1.08])stick(b,up(a,y),up(c,y),.045,.045,m);for(let k=i>1?1:0;k<=n;k++)plain(b,...up(a.map((v,q)=>v+(c[q]-v)*k/n),.54),.05,1.08,.05,m)}};
const steps=(b,x0,z,top,m)=>{const n=20,run=.25,L=n*run,h=(top-S)/n;for(let i=0;i<n;i++)plain(b,x0+(i+.5)*run,top-h*(i+1)+.02,z,run+.03,.04,.95,DARK);for(const q of[-.5,.5]){stick(b,[x0,top-.05,z+q],[x0+L,S+.05,z+q],.05,.24,m);for(const y of[.55,1.05])stick(b,[x0,top+y,z+q],[x0+L,S+y,z+q],.045,.045,m);for(let i=0;i<4;i++)plain(b,x0+L*(i+.5)/4,top-(top-S)*(i+.5)/4+.5,z+q,.05,1.05,.05,m)}};
const rack=(b,w,h,n,mats,seed)=>{const R=K.dice(seed*331);for(const q of[-1,1])for(const z of[.05,.55])plain(b,q*(w/2-.03),h/2,z,.06,h,.06,DARK);for(let i=0;i<n;i++){const y=.12+i*(h-.2)/n;plain(b,0,y,.30,w,.04,.56,shade(STEEL,.6));for(let x=-w/2+.12;x<w/2-.35;){const l=.28+R()*.5;if(R()<.82&&x+l<w/2-.06)plain(b,x+l/2,y+.02+(.18+R()*.0),.28+R()*.06,l-.04,.24+R()*.12,.42,shade(mats[(R()*mats.length)|0],.8+R()*.4));x+=l}}};
const drum=(b,x,z,m)=>{b.at(x,S,z,0,0,PI/2).lathe([[0,.29],[.29,.29],[.30,.30],[.32,.29],[.58,.29],[.59,.30],[.61,.29],[.87,.29],[.88,.27],[.86,.26],[.86,0]],12,m).pop()};
const frame=(b,u0,u1,v0,v1,m,w=.12,d=.13)=>{for(const v of[v0-w/2,v1+w/2])plain(b,(u0+u1)/2,v,d/2,u1-u0+w*2,w,d,m);for(const u of[u0-w/2,u1+w/2])plain(b,u,(v0+v1)/2,d/2,w,v1-v0,d,m)};
// outline of the portal: upright, sloped shoulder, flat top
const P0=7.95,P1=5.9,P2=5.4,PT=8.15,PY=HOLE_.yv;
function portal(t){if(t>.5){const[z,h]=portal(1-t);return[-z,h]}if(t<=.14)return[P0,PY*t/.14];const[z,h]=K.archPoint(HOLE_,t),d=h-PY,hit=[P0/max(z,1e-6),(PT-PY)/max(d,1e-6)];
  const A=PT-P1,B=P0-P2,C=A*P0+B*P1;hit.push((C-B*PY)/(A*z+B*d));const k=min(...hit);return[z*k,PY+d*k]}

// ---------- ground
// the side of the raised ground: cast wall panels between buttresses, going down to DEEP. In the wall's own frame, L long and centred, facing +z
function retain(b,L){const n=Math.round(L/4.4),p=L/n;for(let i=0;i<n;i++){const x=-L/2+(i+.5)*p;plain(b,x,(DEEP+S-.13)/2,.05,p-.02,S-.13-DEEP,.10,shade(CONCRETE,.80+(i*5%4)*.05));if(i%2===0){const q=min(2,n-i);b.box(x+(q-1)*p/2,S-.07,.08,p*q-.012,.14,.16,.02,shade(CONCRETE,.95+(i*3%4)*.04))}plain(b,x-p/2+.2,(DEEP+S-.14)/2,.08,.26,S-.14-DEEP,.15,shade(CONCRETE,.74));plain(b,x+.6,-.32,.10,.11,.11,.02,HOLE);plain(b,x+.6,-.72,.102,.07,.7,.004,shade(CONCRETE,.45))}}
const slab=(b,x0,x1,z0,z1,m=shade(CONCRETE,.62))=>plain(b,(x0+x1)/2,(S+DEEP)/2,(z0+z1)/2,x1-x0,S-DEEP,z1-z0,m);
// precast road plates laid like bricks, L long and about 2.2 m wide
function plates(b,x0,x1,z0,z1,L,seed,k=1){const n=max(1,Math.round((z1-z0)/2.2)),w=(z1-z0)/n;for(let j=0;j<n;j++)for(let a=x0-(j%2?L/2:0),i=0;a<x1-.3;a+=L,i++){const p=max(a,x0),q=min(a+L,x1);if(q-p>.35)plain(b,(p+q)/2,S+.005,z0+(j+.5)*w,q-p-.035,.03,w-.035,shade(CONCRETE,k*(.84+((i*5+j*3+seed)%7)*.04)))}}
const ln=(b,a,c,w=.18,m=PAINTW)=>K.lineMark(b,a,c,w,S+.026,m,{dash:[1.4,0],seed:3});
const bend=(b,x,z,r,a0,a1)=>K.ringMark(b,x,z,r-.09,r+.09,S+.026,PAINTW,{n:14,a0,a1,seed:4});
// ground of one shelter, the same for all four. z runs from -BAY/2 to BAY/2
function bay(b){const h=BAY/2;slab(b,X0,X1,-h,h);onWall(b,'front',X1,0,0,b=>retain(b,BAY));onWall(b,'back',X0,0,0,b=>retain(b,BAY));
  plates(b,HF+.1,X1-.05,-h,h,5.6,20);ln(b,[HF,0],[LX-LR,0]);bend(b,LX-LR,LR,LR,-PI/2,0);ln(b,[LX,LR],[LX,h]);
  // stop line, and the edge no one may cross while a jet rolls
  for(let i=0;i<7;i++)ln(b,[7.35,-6.6+i*2],[7.35,-5.4+i*2],.14,REDP);
  // gullies beside the shelter, with weeds
  for(const s of[-1,1]){for(let i=0;i<7;i++)plain(b,-21+i*2.9,S+.008,s*(h-.24),2.7,.02,.36,shade(DARK,.9+(i%3)*.15));K.turf(b,(u,v)=>[X0+.5+u*19.5,S,s*(8.2+v*.2)],26,[shade(CANV,1.6),shade(OLV,1.5)],s+4)}
}
function ground(b){const z0=BAY/2+hangarZ(1);slab(b,X0,X1,z0,SIDE[1]);onWall(b,'front',X1,0,(z0+SIDE[1])/2,b=>retain(b,SIDE[1]-z0));onWall(b,'back',X0,0,(z0+SIDE[1])/2,b=>retain(b,SIDE[1]-z0));onWall(b,'right',(X0+X1)/2,0,SIDE[1],b=>retain(b,X1-X0));
  plates(b,X0,X1-.05,z0,R0,5.2,3,.96);plates(b,X0,X1-.05,R1,SIDE[1],4.6,8,.94);
  const w=(R1-R0)/4;for(let j=0;j<4;j++)for(let i=-1;i<8;i++){const o=j%2?3:0,a=max(X0,X0+i*6+o),c=min(X1-.05,X0+(i+1)*6+o);if(c-a>.4)b.box((a+c)/2,S+.007,R0+(j+.5)*w,c-a-.035,.034,w-.035,.010,shade(PLATE,.86+((i*3+j*5+14)%7)*.045))}
  const m=(x,z,l,w,c,h=.006)=>plain(b,x,S+.026+h/2,z,l,h,w,c);
  for(const[x,z,l]of[[8,RZ-1.55,11],[10,RZ+1.6,12],[3,RZ-1.35,7],[-13,RZ-1.5,8],[-12,RZ+1.6,9],[11,RZ+.1,5]])for(const q of[-.09,.09])m(x+q*3,z+q,l,.12,shade(PLATE,.38),.004);
  for(let i=0;i<9;i++)m(-19+i*4.7,R0+w*(1+i%3),3.4,.07,shade(DARK,.7),.004);
  const h=.010;for(const z of[R0+.32,R1-.32])for(let i=0;i<8;i++)m(-19.6+i*5.55,z,4.3,.16,PAINTW,h);
  for(const s of[-1,1]){for(let i=0;i<6;i++)m(s>0?19.8:-18.4,R0+1.3+i*1.24,2.8,.62,PAINTW,h);for(const q of[-1,1])m(s>0?7.2:-6.4,RZ+q*2.1,3.6,.5,PAINTW,h)}
  for(const x of[-10.6,-1.2,2.8,11.5])m(x,RZ,2.3,.22,PAINTW,h);
  // the lane comes in here
  ln(b,[LX,z0],[LX,RZ-LR]);K.ringMark(b,LX-LR,RZ-LR,LR-.09,LR+.09,S+.038,PAINTW,{n:14,a0:0,a1:PI/2,seed:5});
  for(let i=0;i<26;i++)if(abs(-20+i*1.6-LX)>1)m(-20+i*1.6,R0-.5,.9,.14,REDP,.004);
  // red line: tall things stay behind it, jets sweep over the rest
  for(let i=0;i<27;i++)m(-20.8+i*1.6,16.7,1.0,.12,REDP,.004);
  for(const[x,z,r,q]of[[-11,RZ+.3,1.1,1],[LX-.5,RZ-.4,.8,2],[-5.5,15.2,.7,3],[5,16.2,.6,4]])K.stain(b,x,S+.0275,z,r,shade(PLATE,.55),q);
  // arresting wire between two housings, with its brake winch
  const wx=-4.2;b.bar([wx,S+.095,R0+.1],[wx,S+.095,R1-.1],.018,STEEL,6);for(let i=0;i<8;i++)b.at(wx,S+.095,R0+.7+i*1.05,0,PI/2,0).cyl(-.05,.05,.062,RUB,10,.01).pop();
  for(const z of[R0-.28,R1+.28]){b.box(wx,S+.13,z,.9,.26,.46,.05,CONCRETE_DARK);b.post(wx,S+.25,z,.16,.05,STEEL,14,.01)}
  const q=14.85;b.box(wx-1.7,S+.08,q,2.0,.16,1.2,.02,CONCRETE_DARK);for(const s of[-1,1])b.box(wx-1.7+s*.75,S+.46,q,.16,.66,1.0,.03,GRN2);b.at(wx-1.7,S+.52,q);b.cyl(-.64,-.58,.38,GRN,22,.01);b.cyl(.58,.64,.38,GRN,22,.01);b.cyl(-.58,.58,.27,shade(STEEL,.8),18,.01);b.pop();b.bar([wx-1.2,S+.30,q-.15],[wx,S+.22,R1+.36],.018,STEEL,5);
  deflector(b)}

// cast wall behind the start of the strip, curved to throw jet exhaust up
function deflector(b){
  const x=-21.15,w=(R1-R0)/4,pr=[[-1.25,S-.02],[.75,S-.02],[.75,S+.12],[.20,S+.28],[-.22,S+.66],[-.52,S+1.25],[-.70,S+1.9],[-.78,S+2.55],[-1.02,S+2.55],[-1.10,S+1.0],[-1.25,S+.4]];
  for(let i=0;i<4;i++){const z=R0+i*w;b.at(x,0,0);b.prism(pr,z+.03,z+w-.03,.03,shade(CAST,.94+(i%2)*.08));b.pop();for(const q of[.55,1.65]){b.at(x,0,z+q);b.prism([[-1.42,S],[-1.0,S],[-.98,S+2.2],[-1.08,S+2.2]],-.09,.09,.02,CAP);K.torus(b,-.90,S+2.57,0,.06,.014,STEEL,0,0,0,8);b.pop()}
    for(const y of[.9,1.7])for(const q of[.4,1.1,1.8])b.post(x-.36-(y-.7)*.28,S+y-.02,z+q,.03,.02,DARK,6,.002)}
  for(let i=0;i<8;i++)b.box(x-.90,S+2.44,R0+.55+i*1.1,.255,.16,.55,.008,i%2?PAINTW:REDP);
}

// ---------- the arch shelter. Its middle line is z = 0
const sod=(u,v)=>{const x=HB+.4+(HM-HB-.3)*u,t=.135+.73*v,[z,h]=K.archPoint(SOD,t),n=.08*sin(u*17+v*7)+.06*sin(u*8-v*15)+.04*sin(v*24+u*21);return[x,h+S-.05+n*.8,z*(1+n*.006)]};
// grass grows in tufts: blades gather round many spots
const tuft=(u,v)=>{const i=Math.floor(u*46),j=Math.floor(v*28),h=(p,q)=>{const s=sin(i*p+j*q)*43.7;return s-Math.floor(s)};return sod(min(.995,(i+.15+.7*h(12.9,78.2)+(u*46-i-.5)*.45)/46),.03+.94*min(1,(j+.15+.7*h(39.3,11.1)+(v*28-j-.5)*.45)/28))};
// broad blades, few enough for four shelters, each seen from both sides
function clumps(b,n,mats){const R=K.dice(4711),V=(x,y,z)=>new THREE.Vector3(x,y,z);for(let i=0;i<n;i++){const[x,y,z]=tuft(R(),R()),a=R()*2*PI,w=.035+R()*.05,h=.16+R()*.30,m=shade(mats[(R()*mats.length)|0],.7+R()*.5),P=[V(x-cos(a)*w,y-.04,z-sin(a)*w),V(x+cos(a)*w,y-.04,z+sin(a)*w),V(x+(R()-.5)*.35,y+h,z+(R()-.5)*.35)],N=V(-sin(a)*.4,.9,cos(a)*.4),M=V(sin(a)*.4,.9,-cos(a)*.4);b.tri(P,[N,N,N],m,0);b.tri([P[1],P[0],P[2]],[M,M,M],m,0)}}
function shelter(b){
  // foot walls with ribs, holding the earth
  const L=HM-HB-.2,xm=(HB+HM)/2+.1;for(const s of[-1,1]){b.box(xm,1.10,s*7.62,L,2.1,.44,.04,CAST);b.box(xm,2.20,s*7.62,L,.20,.48,.03,CAP);for(let i=0;i<9;i++)plain(b,HB+1.2+i*2.3,1.02,s*7.85,.34,2.0,.10,CAP);for(let i=0;i<8;i++)plain(b,HB+2.35+i*2.3,.62,s*7.842,.16,.10,.012,HOLE)}
  K.surface(b,sod,26,16,SOIL);clumps(b,760,[shade(CANV,1.7),shade(CANV,1.2),shade(OLV,1.9),shade(OLV,1.5),shade(OLV,1.1)]);
  // portal: thick wall that stands above the earth
  K.archWall(b,HM,HF,HOLE_,portal,CAST,{n:21,bevel:.018,y:S-.02});K.archWall(b,HF-.02,HF+.06,HOLE_,{a:7.55,h:6.86,yv:2.65},GRN2,{n:20,bevel:.008,y:S-.02});
  b.box((HM+HF)/2,PT+S+.02,0,HF-HM+.24,.22,P2*2+.2,.03,CAP);for(const s of[-1,1])K.beam(b,[(HM+HF)/2,PT+S+.02,s*(P2+.05)],[(HM+HF)/2,P1+S,s*(P0+.02)],.20,HF-HM+.24,CAP,[1,0,0],.03);
  // back wall with the gas channel: a deep hood over the grille
  const N=20,q=x=>[...Array(N+1).keys()].map(i=>{const[z,h]=K.archPoint({a:7.86,h:7.95,yv:2.5},i/N);return[x,h+S-.05,z]});b.loft(q(HB),q(HI),.03,CAST);K.archWall(b,HI-.02,HB+.55,{a:ARCH.a+.02,h:ARCH.h+.02,yv:ARCH.yv},{a:7.86,h:7.95,yv:2.5},CAST,{n:12,bevel:.01,y:S-.05});
  onWall(b,'back',HB,0,0,b=>{b.at(0,S+2.1,-.02);plain(b,0,0,.02,5.0,2.2,.03,HOLE);for(let i=0;i<6;i++)plain(b,-2.1+i*.84,0,.05,.12,2.2,.06,CAP);for(let i=0;i<7;i++)b.at(0,-.95+i*.32,.045,.6,0,0).geo(new THREE.BoxGeometry(4.9,.03,.24),DARK).pop();K.frame(b,-2.5,2.5,-1.1,1.1,CAP,{w:.26,d:.05});b.pop();
    b.at(-5.2,S,-.03);b.box(0,1.08,.03,1.1,2.16,.04,.01,CAP);b.box(0,1.04,.055,.88,1.98,.03,.02,GRN);K.torus(b,.18,1.1,.085,.11,.013,STEEL,0,0,0,12);b.pop()});
  // floor rail the gates' wheels run on, hinge blocks, guide boards, lamps
  for(const s of[-1,1]){const z0=s*DW,r=6.93,n=12,A=[...Array(n+1).keys()].map(i=>{const a=i/n*PI/2;return[HF+.40+sin(a)*r,S+.024,z0-s*cos(a)*r]});for(let i=0;i<n;i++)stick(b,A[i],A[i+1],.10,.016,STEEL);
    for(const y of[.9,2.3,3.7])b.box(HF+.10,S+y,s*(DW+.05),.24,.36,.34,.03,GRN2);for(let i=0;i<5;i++)plain(b,HF+.005,S+.35+i*.42,s*7.84,.03,.21,.10,i%2?PAINTW:REDP);
    for(const z of[2.2,4.6])b.at(HF,7.70,s*z,0,PI/2,0),K.bulkhead(b),b.pop()}
  b.prism([[HF-.02,PT-.02],[HF+.55,PT-.12],[HF+.55,PT-.02],[HF-.02,PT+.16]],-5.0,5.0,.02,CAP);
  for(const x of[-18.6,-12.9,-7.2]){const y=SOD.h,h=.95;b.post(x,y-.2,0,.20,h,GRN2,10,.01);for(let i=0;i<4;i++){const a=i*PI/2;b.bar([x+cos(a)*.18,y+h-.3,sin(a)*.18],[x+cos(a)*.34,y+h-.08,sin(a)*.34],.012,STEEL,3)}b.post(x,y+h-.10,0,.42,.09,GRN2,12,.03);b.post(x,y+h-.02,0,.32,.08,GRN,12,.04)}
  for(const s of[-1,1])b.post((HM+HF)/2,PT+S+.10,s*4.6,.018,1.6,STEEL,5,.003);
}

// inside, the same for all: ribbed concrete, whitewashed above and green below, darker towards the back
const dim=(m,q=.72)=>shade(m,q);
function inside(b){
  const n=7,L=(HM+.1-HI)/n,k=i=>.56+.07*i,W=ARCH.a,m=12;
  for(let i=0;i<n;i++){const x0=HI+i*L;K.surface(b,(u,v)=>{const[z,h]=K.archPoint(ARCH,v);return[x0+(1-u)*L,S-.05+h,z]},1,24,shade(LIME,k(i)*.75));for(const s of[-1,0,1])plain(b,x0+L/2,S+.004,s*5,L-.03,.02,4.97,shade(CONCRETE,k(i)*(.74+.03*((i+s+2)%2))));
    for(const q of[0,.5]){if(!q&&!i)continue;const A={a:W-.025,h:ARCH.h-.05,yv:ARCH.yv},P=[...Array(m+1).keys()].map(j=>{const[z,h]=K.archPoint(A,j/m);return[x0+q*L+.12,h+S-.05,z]});for(let j=0;j<m;j++)stick(b,P[j],P[j+1],.24,.10,shade(LIME,k(i)*.66),[0,(P[j][1]+P[j+1][1])/2-1.6,(P[j][2]+P[j+1][2])/2])}
    for(const s of[-1,1]){plain(b,x0+L/2,S+.75,s*(W-.01),L-.02,1.5,.03,shade(GRN,k(i)*1.35));plain(b,x0+L/2,S+1.53,s*(W-.014),L-.02,.06,.03,shade(RED,k(i)*1.6))}
    const y=ARCH.h+S-.30;plain(b,x0+L*.75,y+.04,0,.34,.08,1.7,DARK);plain(b,x0+L*.75,y-.01,0,.26,.03,1.6,LAMP);for(const s of[-1,1]){const z=s*4.2;b.at(x0+L*.75,K.archTop(ARCH,z)+S-.24,z,s*.55,0,0);plain(b,0,-.05,0,.32,.10,.32,DARK);plain(b,0,-.11,0,.26,.04,.26,LAMP);b.pop()}}
  plain(b,(HI+HF)/2,S+.016,0,HF-HI-1.2,.01,.18,shade(PAINTW,.75));for(const s of[-1,1])for(let i=0;i<12;i++)plain(b,HI+1.2+i*1.62,S+.016,s*5.9,1.0,.01,.12,dim(REDP));plain(b,-9.4,S+.018,0,.18,.01,1.8,shade(PAINTW,.75));
  // back wall: gas channel grille
  const xb=HI+.01,back=x=>[...Array(15).keys()].map(i=>{const[z,h]=K.archPoint(ARCH,i/14);return[x,h+S-.06,z]});b.loft(back(HI-.02),back(HI+.02),.004,dim(LIME,.44));for(let i=0;i<7;i++){const z=-6.2+i*2.06;plain(b,xb+.01,S+.75,z,.03,1.5,2.04,dim(GRN,.7))}
  plain(b,xb+.02,S+2.9,0,.03,1.8,4.8,HOLE);for(let i=0;i<7;i++)plain(b,xb+.04,S+2.9,-2.1+i*.7,.04,1.8,.10,dim(GRN2));for(let i=0;i<5;i++)plain(b,xb+.035,S+2.2+i*.35,0,.03,.05,4.8,dim(STEEL));
  onWall(b,'front',xb+.015,S,5.0,b=>{plain(b,0,1.05,.01,1.1,2.1,.05,dim(GRN2,.6));b.box(0,1.02,.03,.9,1.98,.05,.02,dim(GRN2,.9))});
  // power boxes, pipes along the walls
  for(const s of[-1,1]){for(const x of[-14.6,-5.9]){b.box(x,1.28,s*(W-.09),.55,.75,.14,.012,dim(GRN2,.9));for(let i=0;i<4;i++)plain(b,x-.14+(i%2)*.28,1.41-(i>>1)*.24,s*(W-.165),.10,.12,.02,i?DARK:RED)}for(const y of[1.72,1.80])b.bar([HI+.2,y,s*(W-.17)],[HM-.1,y,s*(W-.17)],.02,dim(STEEL),5);b.post(-3.6,S+.7,s*(W-.13),.07,.45,dim(REDP,1),10,.02)}
}

// what makes each shelter its own: stores along its walls, stains, and what stands in the gully and on the roof
function extras(b,n){const W=ARCH.a,D=dim,crates=l=>{for(const[x,s,w,h,d,m]of l){b.at(x,S,s*(W-.55),0,s>0?PI:0,0);K.crate(b,w,h,d,D(m,.85));b.pop()}},drums=l=>{for(const x of l)drum(b,x,-(W-.46),D(GRN,1))};
  const chocks=(x,z)=>{for(const q of[-.3,.3])b.at(x,S,z,0,0,0).prism([[q-.15,.01],[q+.15,.01],[q,.18]],-.3,.3,.01,D(REDP)).pop()};
  const ladder=(x,z,l,lean)=>{for(const q of[-.2,.2])b.bar([x+q,S,z+lean],[x+q,S+l,z],.022,shade(BRASS,1.6),5);for(let i=1;i<l/.3;i++){const t=i*.3/l;b.bar([x-.2,S+l*t,z+lean*(1-t)],[x+.2,S+l*t,z+lean*(1-t)],.014,shade(BRASS,1.6),4)}};
  const bottles=(x,s)=>{b.at(x,S,s*(W-.75));b.box(0,.26,0,2.3,.08,.8,.012,D(GRN2));for(const u of[-.8,.8])for(const v of[-.38,.38])b.at(u,.17,v,0,PI/2,0).cyl(-.05,.05,.17,RUB,12,.02).pop();for(const[v,y]of[[-.25,.43],[0,.43],[.25,.43],[-.125,.65],[.125,.65]])b.at(-.9,y,v).lathe([[0,0],[.02,.09],[.08,.115],[1.45,.115],[1.60,.05],[1.70,.05],[1.70,0]],10,D(GLASS,1.8)).pop();b.pop()};
  const power=(x,s)=>{b.at(x,S,s*(W-.78),0,s>0?0:PI,0);b.box(0,.58,0,2.0,.66,.84,.05,D(GRN,1));b.box(0,.22,0,2.1,.10,.8,.012,DARK);for(const u of[-.7,.7])for(const v of[-.36,.36])b.at(u,.18,v,0,PI/2,0).cyl(-.06,.06,.18,RUB,12,.02).pop();b.at(0,.62,-.43,0,PI,0);K.louvre(b,.9,.36,DARK,D(GRN2),4);b.pop();b.tube([[-.9,.6,-.4],[-1.3,.35,-.7],[-1.7,.05,-.9],[-2.4,.04,-1.5],[-2.6,.04,-2.4]],.03,RUB,5,12);b.pop()};
  const bench=(x,s)=>{b.at(x,S,s*(W-.12),0,s>0?PI:0,0);K.workbench(b,2.2);b.pop()};
  const stains=l=>{for(const[x,z,r,q]of l)K.stain(b,x,S+.0215,z,r,x<HF?shade(CONCRETE_DARK,.35):shade(CONCRETE,.42),q)};
  if(n===1){bottles(-16.2,1);power(-10.6,-1);crates([[-20.1,1,1.2,.55,.6,OLV],[-13.2,1,1.3,.5,.6,GRN2],[-4.8,-1,1.0,.6,.6,GRN2]]);drums([-18.1,-17.5]);chocks(-11.3,4.4);stains([[-15,.6,.9,1],[-9.8,-2.6,.5,2],[3.0,-2.6,.8,3],[10.8,1.6,.5,4]]);
    // low stores beside the strip, under the wings of passing jets
    K.sandbags(b,[[-19.5,8.42],[-16.5,8.42]],3,{y:S,seed:71,mat:shade(CAN2,1.15),seg:6});}
  else{ // the lane carries on over the ground of the shelter before
    ln(b,[LX,BAY/2],[LX,BAY+LR]);const z=8.75;
    if(n===2){power(-15.4,1);bench(-9.0,-1);crates([[-20.2,-1,1.1,.6,.6,CAN2],[-18.6,-1,1.2,.45,.6,OLV],[-6.4,1,1.3,.5,.6,OLV]]);chocks(-11.3,-4.4);stains([[-12,-.7,1.1,5],[-6,2.4,.5,6],[2.6,-1.4,.6,7],[9.5,-3,.9,8]]);
      ladder(-10.4,8.42,2.5,.5);b.at(-5.6,S,z);K.crate(b,1.1,.6,.7,OLV);b.pop();b.at(-5.5,S+.6,z,0,.1,0);K.crate(b,.9,.45,.6,GRN2);b.pop();for(const x of[-13.2,-13.9])drum(b,x,z,GRN);
      b.at(-15.4,8.25,-1.6);K.acUnit(b,GRN,GRN2);b.pop()}
    if(n===3){bottles(-6.4,-1);crates([[-20.0,1,1.3,.6,.6,GRN2],[-14.2,1,1.2,.5,.6,OLV],[-12.7,1,1.0,.6,.6,CAN2]]);bench(-17.4,1);drums([-19.6,-19.0,-18.4,-12.2]);chocks(-11.3,4.4);stains([[-17,-1,.7,9],[-10,1.7,.9,10],[5.5,1.8,1.1,11],[12.6,-1.5,.6,12]]);
      b.at(-17.6,S,z);K.palletLoad(b,'tarp',{seed:5});b.pop();for(const x of[-7.6,-8.2,-8.8])drum(b,x,z,GRN);ladder(-4.6,8.42,2.3,.45);
      // camouflage net thrown over the crown of the roof
      K.camoNet(b,(u,v)=>{const t=.33+.34*v,[y,h]=K.archPoint(SOD,t);return[-15.2+u*6.4,h+S+.20+.10*sin(u*11+v*8),y*1.02]},[shade(OLV,1.3),shade(OLV,.9),shade(CANV,.9)],{n:200,seed:6,nu:8,nv:6,size:2.6})}
    if(n===4){power(-18.6,-1);bench(-13.6,1);crates([[-6.2,-1,1.3,.6,.6,OLV],[-4.8,-1,1.1,.5,.6,CAN2],[-20.6,1,1.0,.6,.6,OLV],[-7.6,1,1.2,.5,.6,GRN2]]);chocks(-11.3,-4.4);stains([[-13.4,1.2,.8,13],[-8,-1.2,.6,14],[3.4,2.6,.7,15],[8,.6,1.2,16]]);
      K.sandbags(b,[[-13.5,z],[-9.5,z]],4,{y:S,seed:73,mat:shade(CAN2,1.15),seg:6});b.at(-18,S,z);K.crate(b,1.3,.7,.7,GRN2);b.pop();b.at(-6.0,S,z,0,.05,0);K.crate(b,1.1,.6,.6,OLV);b.pop();
      b.post(-10,7.4,.0,.05,3.6,GRN2,8);for(const y of[9.4,10.1,10.8])b.bar([-10,y,-.8+(y-9.4)*.2],[-10,y,.8-(y-9.4)*.2],.018,STEEL,5)}
  }
}

function block(b){
  // cast lower part with sloping walls, storey band, slanted glass cabin
  const w=2.25,H=5.0;b.at(TX,0,TZ,0,PI/2,0,[.80,1,1]);const o=(g,y)=>[[-w-g,-w-g],[w+g,-w-g],[w+g,w+g],[-w-g,w+g]];K.cast(b,o(.12,0),o(0,0),S-.02,H,4,CAST);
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
  onWall(b,'left',0,0,-w-.10,b=>{K.ladder(b,S+.3,H+1.2,GRN2);b.box(1.2,1.2,.10,.6,.9,.2,.015,GRN2);K.line(b,[[1.2,1.6,.1],[1.2,H-.1,.0]],.03,DARK,6)});
  b.pop();
}

// the far side of the strip: fuel, stores, flag, fence. Tall things stay behind the red line at z = 16.7
function side(b){
  block(b);
  const fx=-20.6,fz=18.6;b.post(fx,S-.05,fz,.20,.28,CONCRETE,14,.03);b.post(fx,S+.2,fz,.05,7.6,shade(WHT,.65,{r:.5}),10,.01);b.post(fx,S+7.8,fz,.08,.11,BRASS,10,.045);b.at(fx+.05,S+6.1,fz,0,PI-.35,0);const F=[shade(RED,1.25,{r:.95}),shade(GLASS,2.6,{r:.95,m:0}),shade(WHT,.85,{r:.95})];K.flag(b,2.3,1.45,(u,v)=>F[Math.floor(v*3)],16,12);b.pop();
  // fuel point: two tanks on saddles behind sandbags, joined by a pipe with valves
  b.at(-5.9,0,18.1,0,PI,0);b.box(0,S+.05,0,4.2,.10,3.0,.02,CONCRETE_DARK);
  for(const q of[-.72,.72]){b.at(-.15,S+1.02,q);b.lathe([[-1.55,0],[-1.52,.25],[-1.42,.50],[-1.28,.62],[1.28,.62],[1.42,.50],[1.52,.25],[1.55,0]],24,GRN);for(const u of[-.8,.8])b.cyl(u-.04,u+.04,.64,GRN2,24,.008);b.post(-.3,.60,0,.18,.12,GRN2,14,.02);b.post(.6,.60,0,.04,.30,DARK,8);b.pop();for(const u of[-.95,.65])b.box(u,S+.30,q,.30,.50,1.0,.03,CONCRETE);b.bar([1.38,S+1.02,q],[1.72,S+1.02,q],.05,GRN2,8);K.torus(b,1.62,S+1.24,q,.10,.014,shade(RED,1.5),PI/2,0,0,12);b.bar([1.62,S+1.02,q],[1.62,S+1.24,q],.015,STEEL,5)}
  K.line(b,[[1.72,S+1.02,-.72],[1.72,S+1.02,.72],[1.72,S+.35,.72],[1.72,S+.35,1.5]],.05,GRN2,8);b.box(1.72,S+.45,1.62,.55,.75,.5,.04,GRN2);b.at(1.72,S+.62,1.88,0,-PI/2,0).cyl(0,.05,.11,WHT,14,.01).pop();b.tube([[1.4,S+.35,1.7],[.8,S+.05,1.9],[0,S+.04,2.3],[-.8,S+.04,2.0],[-1.3,S+.05,2.2]],.036,RUB,6,16);
  K.sandbags(b,[[-2.2,1.45],[1.2,1.45]],5,{y:S,seed:71,mat:shade(CAN2,1.15),seg:6});b.pop();
  b.at(-.9,S,18.4);b.box(0,.16,0,2.9,.22,1.15,.03,DARK);b.box(0,1.0,0,2.7,1.45,1.1,.05,GRN);b.box(0,1.76,0,2.8,.09,1.2,.02,GRN2);b.at(-.55,1.05,-.55,0,PI,0);K.louvre(b,1.2,.8,DARK,GRN2,7);b.pop();b.box(.85,1.0,-.56,.8,1.1,.04,.012,GRN2);b.post(-.9,1.78,.2,.05,.55,DARK,10);b.pop();
  for(let i=0;i<4;i++){b.at(2.4+i*3,S,19.78);K.fencePanel(b);b.pop()}
  for(const[X,Z,w,h,d,m,y,r]of[[-9.4,18.6,1.1,.6,.7,OLV,0,-.08],[-9.4,18.6,.9,.45,.6,GRN2,.6,.06],[9.4,19.1,1.2,.5,.7,GRN2,0,.1],[11.0,19.2,1.1,.45,.6,OLV,0,-.05],[-17.9,17.0,1.1,.5,.6,OLV,0,1.5]]){b.at(X,S+y,Z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(const[X,Z]of[[-9.2,17.4],[-18.3,19.0],[-17.7,19.2]])drum(b,X,Z,GRN);
  // tow bar for pushing jets back
  b.at(1.6,S,16.5,0,.06,0);K.line(b,[[-2.1,.14,0],[1.7,.14,0]],.05,REDP,8);b.box(1.8,.16,0,.3,.10,.36,.02,DARK);K.torus(b,-2.18,.14,0,.09,.022,STEEL,PI/2,0,0,12);for(const s of[-1,1])b.at(.4,.14,s*.22,0,PI/2,0).cyl(-.05,.05,.14,RUB,14,.02).pop();b.bar([.4,.14,-.25],[.4,.14,.25],.02,STEEL,6);b.pop();
  b.at(21.0,S,19.2);K.stripWindsock(b,5.2,GRN2,[shade(RED,2.2,{r:.95}),CLOTH]);b.pop();
}

// one gate, drawn shut, relative to the middle of the shelter. s: 1 right, -1 left
function gate(s){const b=new Builder(),x0=HF+.08,x1=x0+DT,top=z=>K.archTop(LEAF,z)+S-.03,y0=S+.07,a=s>0?.012:-DW,c=s>0?DW:-.012,n=9,P=x=>[[x,y0,a],[x,y0,c],...[...Array(n+1).keys()].map(i=>{const z=c-(c-a)*(1-cos(i/n*PI))/2;return[x,top(z)-.01,z]})].filter((p,i,A)=>!i||Math.hypot(p[1]-A[i-1][1],p[2]-A[i-1][2])>.02);
  b.loft(P(x0+.03),P(x1-.04),.03,GRN2);const L=c-a;
  // welded plates between channel ribs
  const at=u=>s*(.012+u*(DW-.012)),col=[0,.25,.5,.75,1],row=[y0+.12,1.75,3.40,5.05];
  for(let i=0;i<4;i++){const u=min(at(col[i]),at(col[i+1]))+.10,v=max(at(col[i]),at(col[i+1]))-.10;for(let j=0;j<4;j++){const lo=row[j]+.10,hi=(row[j+1]??7.6)-.10,t=(j>1?[0,.33,.67,1]:[0,1]).map(k=>v-(v-u)*k),q=x=>[[x,lo,u],[x,lo,v],...t.map(z=>[x,min(hi,top(z)-.18),z])];if(q(0).slice(2).every(p=>p[1]>lo+.12))b.loft(q(x1-.05),q(x1-.012),.012,GRN)}}
  for(const y of row.slice(1)){const e=DW*Math.sqrt(max(0,1-max(0,(y+.25-S-LEAF.yv)/(LEAF.h-LEAF.yv))**2)),w=min(DW,e)-.05;plain(b,x1+.03,y,s*(w/2+.03),.12,.18,w,GRN2);plain(b,x1+.092,y,s*(w/2+.03),.02,.08,w-.1,shade(GRN2,.8))}
  for(const u of col.slice(1,4)){const z=at(u),h=top(z)-.16-y0;plain(b,x1+.01,y0+h/2,z,.08,h,.15,GRN2)}
  for(const y of[y0+.2])plain(b,x1-.006,y-.10,s*DW/2,.02,.12,DW-.3,shade(GRN2,.8));
  // hinge arms on the jamb, wheel at the free end, winch wheel and locking bars, ladder rungs
  for(const y of[.9,2.3]){b.box(x1+.05,S+y,s*(DW-.75),.12,.24,1.5,.02,GRN2);b.post(HF+.08+DT,S+y-.18,s*DW,.09,.36,STEEL,16,.01)}
  b.box(x1+.12,S+.33,s*.92,.34,.34,.44,.03,GRN2);b.at(x1+.12,S+.19,s*.92,0,0,0).cyl(-.06,.06,.16,STEEL,20,.02).pop();
  const zc=s*.62,yc=S+1.45;b.at(x1,yc,zc).cyl(0,.20,.05,STEEL,12,.006).pop();K.torus(b,x1+.22,yc,zc,.28,.024,STEEL,0,PI/2,0,14);for(let i=0;i<3;i++){const q=i*PI/3;b.bar([x1+.22,yc+sin(q)*.28,zc+cos(q)*.28],[x1+.22,yc-sin(q)*.28,zc-cos(q)*.28],.014,STEEL,5)}for(const q of[-1,1])b.bar([x1+.05,yc+q*.1,zc],[x1+.05,yc+q*(q>0?4.6:1.15),zc],.026,STEEL,7);
  if(s<0){b.at(x1-.01,S+.08,-2.86,0,PI/2,0);b.box(0,1.0,.03,1.1,2.02,.05,.012,GRN2);b.box(0,.98,.06,.86,1.84,.03,.02,GRN);b.bar([.28,.95,.11],[.28,1.15,.11],.014,STEEL,5);for(const y of[.4,1.6])b.box(-.42,y,.08,.16,.10,.04,.008,STEEL);b.pop();}
  // inner face
  for(const y of[1.4,3.1,4.8]){const e=min(DW,DW*Math.sqrt(max(0,1-max(0,(y+.2-S-LEAF.yv)/(LEAF.h-LEAF.yv))**2)))-.5;b.box(x0+.008,y,s*(e/2+.05),.05,.16,e,.012,GRN)}
  if(s>0)b.box(x1+.0,(y0+top(0))/2,.0,.05,top(0)-y0-.2,.18,.012,GRN2);
  return b.geometry()}

// ---------- the hall for the giants, middle line z = 0
const {back:GB,front:GF}=HALL,GH=S+HALL.door.h,GI=28.7;   // back, front, underside of the door opening, inside of the side walls
const PW=3.75,PT_=.22,PX=16.30,PZ=30,FOLD=87;            // folding door: width and thickness of a leaf, its outer face, where it hangs on the wall, how far it folds
const EAVE=15.2,STEP=11,RISE=18.1,TOPS=20.3,RIDGE=21.2;  // roof: edge, where the raised middle starts, height below and above the step, and at the middle
const rail=z=>EAVE+(RISE-EAVE)*(30-abs(z))/(30-STEP);
const BAYS=[GB+.5,-27.4,-20.2,-13,-5.8,1.4,8.6,15.3];     // trusses stand at every inner one
function hallGround(b){const g=HALL.half,[x0,x1]=HALL.x;slab(b,x0,x1,-g,g);for(const[f,x]of[['front',x1],['back',x0]])onWall(b,f,x,0,0,b=>retain(b,g*2));onWall(b,'left',0,0,-g,b=>retain(b,x1-x0));for(const[a,c]of[[X1+.16,x1],[x0,X0-.16]])onWall(b,'right',(a+c)/2,0,g,b=>retain(b,c-a));
  plates(b,GF+.1,x1-.05,-g,g,5.0,11);plates(b,x0,GB-.1,-g,g,1.2,4,.9);
  // poured floor, darker further in
  for(let i=0;i<7;i++)for(let j=0;j<8;j++){const w=GI*2/8,k=.50+i*.055;plain(b,(BAYS[i]+BAYS[i+1])/2,S+.004,-GI+(j+.5)*w,BAYS[i+1]-BAYS[i]-.03,.02,w-.03,shade(CONCRETE,k*(.96+.05*((i+j*3)%3))))}
  plain(b,15.9,S+.004,0,1.15,.02,GI*2+2.6,shade(CONCRETE,.8));for(const x of[PX-.11])plain(b,x,S+.018,0,.10,.012,PZ*2,STEEL);
  // line for the nose wheel, tracks for the main wheels, the edge the wings must stay inside
  for(let i=0;i<21;i++){const x=-32+i*3.2,k=x<GF?.62+.012*i:1;plain(b,x+1.2,S+.022,0,2.4,.01,.24,shade(PAINTW,k));for(const s of[-1,1]){if(x<34)plain(b,x+1.2,S+.022,s*6.3,1.2,.01,.14,shade(PAINTW,k*.85));plain(b,x+1.2,S+.022,s*26.4,1.8,.01,.16,shade(REDP,k))}}
  for(const z of[-2.4,2.4])plain(b,34.6,S+.022,z,.5,.01,4,REDP);
  for(const[x,z,r,q]of[[-6,6.6,1.5,21],[-5,-6.4,1.2,22],[-12,13,1,23],[-10,-12.6,1.1,24],[24,6,1.2,25],[27,-5.6,.9,26],[21,.6,.8,27]])K.stain(b,x,S+.0205,z,r,x<GF?shade(CONCRETE_DARK,.4):shade(CONCRETE,.45),q);
  // gravel strips beside the walls outside
  for(const s of[-1,1])K.turf(b,(u,v)=>[GB+u*50,S,s*(30.05+v*.25)],70,[shade(CANV,1.6),shade(OLV,1.5)],s+9);
}
const gable=(x,lift=0,base=EAVE-1)=>[[-30,base],[30,base],[30,EAVE+lift],[STEP,RISE+lift],[STEP,TOPS+lift],[0,RIDGE+lift],[-STEP,TOPS+lift],[-STEP,RISE+lift],[-30,EAVE+lift]].map(([z,y])=>[x,y,z]);
function hallShell(b){
  // front: two piers and a deep beam over the door, stepping up with the roof
  for(const s of[-1,1])K.cast(b,[[14.6,s*26.62],[15.95,s*26.62],[15.95,s*30.2],[14.6,s*30.2]],[[14.6,s*26.62],[15.95,s*26.62],[15.95,s*30.2],[14.6,s*30.2]],S-.02,EAVE,4,CONC,.03);
  b.loft(gable(15.1,.5,GH),gable(15.85,.5,GH),.03,CONC);
  // big cast panels on the beam, ribs, and a row of windows in the raised middle
  for(let i=0;i<14;i++){const z=-24.4+i*3.754,a=abs(z)>STEP+1.9,h=(a?rail(abs(z)+1.9):TOPS-.2)-GH-.9;if(h>.5)b.box(15.87,GH+.75+h/2,z,.10,h,3.5,.03,shade(CONC,.90+(i*5%4)*.06))}
  for(let i=0;i<5;i++){const z=-7.4+i*3.7;plain(b,15.94,18.3,z,.05,1.5,2.9,GLASS);onWall(b,'front',15.93,18.3,z,b=>{frame(b,-1.45,1.45,-.75,.75,CAP,.14);for(const u of[-.72,0,.72])plain(b,u,0,.05,.06,1.5,.06,GRN2)})}
  const edge=[[30.2,EAVE+.55],[STEP+.1,RISE+.55],[STEP+.1,TOPS+.55],[0,RIDGE+.55]];for(const s of[-1,1])for(let i=0;i<3;i++)K.beam(b,[15.45,edge[i][1],s*edge[i][0]],[15.45,edge[i+1][1],s*edge[i+1][0]],.24,1.15,CONC2,[1,0,0],.03);
  // rail the doors hang on, under a hood
  b.box(16.4,GH+.42,0,1.05,.34,60.3,.03,CAP);b.prism([[15.9,GH+1.05],[17.2,GH+.66],[17.2,GH+.58],[15.9,GH+.58]],-30.15,30.15,.02,GRN2);plain(b,PX-.11,GH+.23,0,.16,.05,60,STEEL);
  for(let i=0;i<8;i++){const z=-22.75+i*6.5;b.at(17.0,GH+.52,z);b.box(0,0,0,.34,.10,.5,.02,DARK);plain(b,.02,-.06,0,.26,.03,.4,LAMP);b.pop()}
  // side walls: concrete to 4 metres, pilasters at every truss, green sheet and windows above
  for(const s of[-1,1]){plain(b,(GB+14.7)/2,(S+EAVE)/2,s*(GI+.35),14.7-GB,EAVE-S,.5,shade(CAST,.7));onWall(b,s>0?'right':'left',0,0,s*(GI+.6),b=>{for(let i=0;i<7;i++){const a=BAYS[i]+.45,c=min(14.6,BAYS[i+1]-.45),u0=s>0?a:-c,u1=s>0?c:-a,m=(u0+u1)/2,w=u1-u0;b.box(m,2.1,.22,w,3.9,.44,.03,shade(CONC,.92+(i*3%4)*.05));b.box(m,4.15,.28,w,.24,.62,.03,CONC2);K.profiled(b,u0,u1,4.25,10.3,i%3===1?shade(GRN,.93):GRN,{pitch:.62,depth:.09});K.profiled(b,u0,u1,12.6,EAVE-.1,GRN,{pitch:.62,depth:.09});
      plain(b,m,11.45,.02,w,2.3,.05,GLASS);frame(b,u0+.08,u1-.08,10.42,12.48,GRN2);for(let k=1;k<5;k++)plain(b,u0+k*w/5,11.45,.07,.07,2.1,.07,GRN2);plain(b,m,11.45,.07,w,.06,.06,GRN2)}
      for(const x of BAYS.slice(0,7))b.box(s*(x+(x===BAYS[0]?-.05:0)),(S+EAVE)/2-.02,.42,.86,EAVE-S,.84,.05,CONC2);b.box(s*(GB+14.7)/2,EAVE+.02,.45,14.7-GB+.1,.30,1.1,.03,CONC2);
      for(const x of[-24,-9.4,5])K.line(b,[[s*x,EAVE-.1,.95],[s*x,4.6,.6],[s*x,.5,.72]],.09,GRN2,8);
      onWall(b,0,s*-16.8,S,.45,b=>K.door(b,GRN2,CAP,{slit:false}));for(const x of[-31,-2.4,11.8])b.at(s*x,2.2,.45),K.louvre(b,1.5,1.0,DARK,GRN2,8),b.pop()})}
  // back wall, with buttresses, windows and a ladder to the roof
  b.loft(gable(GB,.1,S-.02),gable(GB+.5,.1,S-.02),.03,CONC);onWall(b,'back',GB,0,0,b=>{for(let i=0;i<9;i++){const u=-28.6+i*7.15,h=abs(u)<STEP?RISE+.8:rail(u)-.4;b.box(u,h/2,.18,.8,h,.40,.04,CONC2)}for(let i=0;i<8;i++){const u=-25.03+i*7.15;b.box(u,2.1,.06,6.1,3.8,.14,.03,shade(CONC,1.04));K.profiled(b,u-3.1,u+3.1,4.3,10.3,GRN,{pitch:.62,depth:.09});plain(b,u,11.5,.02,6.1,2.1,.05,GLASS);frame(b,u-3,u+3,10.5,12.5,GRN2);for(let k=1;k<5;k++)plain(b,u-3+k*1.2,11.5,.07,.07,2,.07,GRN2)}
    b.at(16.6,0,.12);K.ladder(b,S+.3,16.2,GRN2);b.pop();onWall(b,0,-10.7,S,.13,b=>K.door(b,GRN2,CAP,{slit:false}))});
  // roof: seamed sheet on both levels, glass in the step
  const xr=(GB+15.2)/2,lr=15.2-GB;for(const s of[-1,1]){const deck=(z0,y0,z1,y1)=>{stick(b,[xr,y0,s*z0],[xr,y1,s*z1],lr,.16,ROOF);const n=Math.round(lr/1.05),L=Math.hypot(z1-z0,y1-y0);for(let i=0;i<=n;i++){const x=GB+.1+i*(lr-.2)/n;stick(b,[x,y0+.12,s*z0],[x,y1+.12,s*z1],.06,.10,shade(ROOF,.8))}};
    deck(30.5,EAVE+.10,STEP-.1,RISE+.10);deck(STEP+.5,TOPS+.05,0,RIDGE+.10);
    plain(b,xr,(RISE+TOPS)/2+.1,s*(STEP-.1),lr,TOPS-RISE,.16,shade(GLASS,1.5));onWall(b,s>0?'right':'left',s>0?xr:xr,0,s*(STEP-.02),b=>{plain(b,0,RISE+.42,.04,lr,.5,.12,GRN2);plain(b,0,TOPS-.12,.04,lr,.26,.12,GRN2);for(let i=0;i<=28;i++)plain(b,-lr/2+.05+i*(lr-.1)/28,(RISE+TOPS)/2+.15,.05,i%4?.07:.22,1.6,.10,GRN2)});
    rails(b,[[GB+.4,EAVE+.2,s*29.6],[14.6,EAVE+.2,s*29.6]],GRN2,3.2)}
  for(let i=0;i<5;i++){const x=-29+i*10;b.box(x,RIDGE+.35,0,1.5,.7,1.5,.04,GRN2);b.box(x,RIDGE+.85,0,2.0,.16,2.0,.04,GRN);for(const s of[-1,1])plain(b,x+s*.76,RIDGE+.4,0,.02,.36,1.2,HOLE)}
  for(const[x,z]of[[14.9,-9],[14.9,9],[-34.6,0]])b.post(x,RIDGE,z,.025,3.0,STEEL,6,.003);b.post(15.4,RIDGE+.6,0,.09,.5,DARK,10);b.post(15.4,RIDGE+1.08,0,.11,.22,RED,12,.04);
}
function hallInside(b){const k=i=>.50+.06*i;
  for(let i=0;i<7;i++){const a=BAYS[i],c=BAYS[i+1],x=(a+c)/2,l=c-a,q=k(i);for(const s of[-1,1]){plain(b,x,S+1.6,s*(GI+.06),l,3.2,.10,shade(GRN,q*1.3));plain(b,x,S+3.24,s*(GI+.05),l,.08,.12,shade(RED,q*1.6));plain(b,x,(S+3.3+10.4)/2,s*(GI+.06),l,10.4-S-3.3,.09,shade(LIME,q*.72));plain(b,x,13.9,s*(GI+.06),l,2.6,.09,shade(LIME,q*.62));plain(b,x,11.5,s*(GI+.07),l-.5,2.0,.10,shade(LAMP,.55+q*.4,{m:0}));for(let j=1;j<5;j++)plain(b,a+j*l/5,11.5,s*GI,.08,2.1,.08,shade(GRN2,q));plain(b,x,11.5,s*GI,l,.06,.07,shade(GRN2,q));
      // column, with a bracket under the truss
      if(i){plain(b,a,(S+13.4)/2,s*(GI-.30),.62,13.4-S,.62,shade(LIME,q*.66));plain(b,a,S+.8,s*(GI-.30),.66,1.6,.66,shade(GRN,q*1.2));for(let j=0;j<2;j++)plain(b,a,S+1.75+j*.3,s*(GI-.30),.665,.15,.665,j?shade(PAINTW,q):shade(REDP,q))}
      // underside of the roof
      stick(b,[x,EAVE-.10,s*29],[x,RISE-.06,s*STEP],l,.06,shade(LIME,q*.50));stick(b,[x,TOPS-.10,s*STEP],[x,RIDGE-.08,0],l,.06,shade(LIME,q*.56));plain(b,x,(RISE+TOPS)/2+.1,s*(STEP-.25),l-.3,1.5,.06,shade(LAMP,.6+q*.4,{m:0}))}
    // back wall panels
  }
  for(const s of[-1,1]){for(const z of[26,21,16,11.4])stick(b,[BAYS[0],rail(z)-.30,s*z],[15.1,rail(z)-.30,s*z],.14,.24,shade(GRN2,.75));for(const z of[7.5,2.5])stick(b,[BAYS[0],RIDGE-.32-z*.08,s*z],[15.1,RIDGE-.32-z*.08,s*z],.14,.24,shade(GRN2,.75));for(const[z,y]of[[27.9,9.6],[27.9,9.8]])b.bar([BAYS[0],y,s*z],[14.6,y,s*z],.05,shade(z?STEEL:GRN,.7),6)}
  const xb=BAYS[0];for(let i=0;i<8;i++){const z=-25.1+i*7.17,h=min(rail(abs(z)+3.4),rail(28.6))-.2;plain(b,xb+.02,S+1.6,z,.05,3.2,7.1,shade(GRN,.62));plain(b,xb+.01,(S+3.2+h)/2,z,.04,h-S-3.2,7.14,shade(LIME,.38));plain(b,xb+.05,11.5,z,.05,1.9,5.8,shade(LAMP,.8,{m:0}));for(let j=1;j<5;j++)plain(b,xb+.08,11.5,z-2.9+j*1.16,.05,1.9,.07,shade(GRN2,.5))}
  for(const s of[-1,1])plain(b,xb+.015,16.0,s*14,.04,2.0,14,shade(LIME,.36));plain(b,xb+.015,17.6,0,.04,5.2,STEP*2-.5,shade(LIME,.38));
  plain(b,xb+.06,S+3.24,0,.03,.08,57,shade(RED,.8));onWall(b,'front',xb+.06,1.9,-20,b=>{plain(b,0,0,.02,1.9,1.3,.03,shade(REDP,.7));for(const x of[-.6,-.2])b.bar([x,-.5,.06],[x,.4,.06],.016,CANV,5);b.at(.45,.05,.10,0,0,-PI/2).lathe([[-.02,.14],[.28,.05],[.30,0]],12,RED).pop()});
  // inside of the front beam
  plain(b,15.06,GH+1.1,0,.06,2.0,57,shade(LIME,.62));
  // work platforms along both walls, with stairs, rails and lamps under them. They stay outside the red line
  for(const s of[-1,1])for(const[a,c]of[[-26,-9],[-3,9]]){const y=5.0,zi=s*26.95,zo=s*28.35,m=(zi+zo)/2,L=c-a;plain(b,(a+c)/2,y,m,L,.05,1.4,shade(DARK,1.1));for(const z of[zi,zo])plain(b,(a+c)/2,y-.10,z,L,.18,.08,shade(GRN2,.8));for(let x=a+.1;x<=c;x+=(L-.2)/4){plain(b,x,(S+y)/2-.1,zi,.12,y-S-.2,.12,shade(GRN2,.8));stick(b,[x,y-1.1,zo],[x,y-.15,zi],.07,.07,shade(GRN2,.8),[1,0,0])}
    rails(b,[[a,y+.03,zo],[a,y+.03,zi],[c,y+.03,zi]],shade(REDP,.75),2.2);steps(b,c,m,y+.03,shade(GRN2,.9));
    for(let x=a+2;x<c;x+=4.2)plain(b,x,y-.16,m,1.3,.07,.2,LAMP)}
  // stores under and beside the platforms
  for(const s of[-1,1]){const at=(x,f,d=.12)=>{b.at(x,S,s*(GI-d),0,s>0?PI:0,0);f(b);b.pop()};
    for(const x of[-24,-19.5])at(x,b=>rack(b,2.8,2.3,3,[OLV,GRN,CAN2,CANV],80+x+s));at(-15.6,b=>{plain(b,0,.62,.26,1.1,1.05,.5,shade(RED,1.1));plain(b,0,1.17,.26,1.12,.04,.52,DARK);plain(b,0,.06,.26,.9,.1,.4,DARK);for(let i=0;i<5;i++)plain(b,0,.22+i*.2,.515,1.0,.16,.02,shade(RED,.9)),plain(b,0,.27+i*.2,.53,.8,.02,.02,STEEL)});at(-13.4,b=>{plain(b,0,.88,.36,2.4,.07,.72,shade(CANV,.7));for(const q of[-1.1,0,1.1])plain(b,q,.43,.36,.08,.86,.6,DARK);plain(b,.7,1.02,.3,.4,.22,.3,shade(GRN,1));plain(b,-.6,1.0,.4,.5,.16,.35,shade(RED,1.2))});if(s>0)at(-1.0,b=>K.gasBottles(b,[OLV,GRN,GLASS,OLV]));at(2,b=>K.crate(b,1.5,.8,.8,OLV),.6);at(4.2,b=>{plain(b,0,.32,0,1.3,.6,.8,GRN2);for(const q of[-.4,.4])plain(b,q,.32,0,.07,.62,.82,shade(GRN2,.75))},.6);for(const x of[6.4,7.05,7.7])drum(b,x,s*(GI-.45),GRN);b.box(-30.6,1.7,s*(GI-.12),1.0,1.9,.24,.015,shade(GRN2,.7));drum(b,-28.6,s*(GI-.45),shade(RED,1.2))}
}
// one roof truss, x = 0, with its lamps
function truss(b){const T=GI-.05,lo=13.72,n=12,top=z=>rail(min(29,max(abs(z),STEP)))-.52+(STEP-min(abs(z),STEP))*.10,M=shade(GRN2,.95),z=i=>-T+i*2*T/n;
  for(const e of[-.13,.13]){plain(b,e,lo,0,.05,.26,T*2,M);for(let i=0;i<n;i++)stick(b,[e,top(z(i)),z(i)],[e,top(z(i+1)),z(i+1)],.05,.26,M)}plain(b,0,lo-.12,0,.36,.03,T*2,M);
  for(let i=0;i<=n;i++){stick(b,[0,lo,z(i)],[0,top(z(i)),z(i)],.14,.14,M,[1,0,0]);if(i<n){const o=i<n/2;stick(b,[0,o?top(z(i)):lo,z(i)],[0,o?lo:top(z(i+1)),z(i+1)],.10,.12,M,[1,0,0])}plain(b,0,lo,z(i),.32,.5,.42,shade(GRN2,.8))}
  // posts up to the raised middle
  for(const q of[-STEP+.3,-5.5,0,5.5,STEP-.3])stick(b,[0,top(q),q],[0,RIDGE-.45-abs(q)*.08,q],.12,.14,M,[1,0,0]);for(const s of[-1,1])stick(b,[0,TOPS-.40,s*(STEP-.3)],[0,RIDGE-.42,0],.16,.22,M);
  for(const q of[-21,-12.5,-4.3,4.3,12.5,21])b.at(0,lo-.14,q).post(0,-.42,0,.02,.42,DARK,5,.002).post(0,-.66,0,.30,.26,DARK,12,.10).post(0,-.69,0,.26,.05,LAMP,12,.01).pop();
}
// one leaf of the folding door. The same from both sides and both ends, so every leaf is this shape. Nothing stands out past its frame: folded leaves lie flat against each other
function leaf(b){const y0=S+.05,y1=GH+.08,h=y1-y0,w=PW-.03,t=PT_-.012;
  for(const s of[-1,1]){b.box(0,(y0+y1)/2,s*(w/2-.13),t,h,.26,.015,GRN2);plain(b,0,(y0+y1)/2,s*(w/2-1.22),t*.62,h-.1,.10,GRN2)}
  const rows=[y0+.17,2.35,4.9,7.45,10.0,12.0,y1-.13];rows.forEach((y,i)=>b.box(0,y,0,t-.004,i?.24:.34,w-.5,.012,GRN2));
  plain(b,0,(y0+rows[4])/2,0,.07,rows[4]-y0,w-.4,GRN);for(let j=0;j<4;j++)for(let i=0;i<9;i++)plain(b,0,(rows[j]+rows[j+1])/2,(i-4)*.34,.125,rows[j+1]-rows[j]-.3,.13,shade(GRN,.94+((i+j)%3)*.05));
  plain(b,0,11,0,.05,1.9,w-.4,GLASS);plain(b,0,(rows[5]+rows[6])/2,0,.07,.8,w-.4,GRN);for(const z of[-.6,0,.6])plain(b,0,11,z,.11,1.8,.07,GRN2);
  for(let i=0;i<8;i++)plain(b,0,y0+.17,-1.4+i*.4,t+.002,.20,.2,i%2?REDP:PAINTW);
}

export function build(){
  const mat=vehicleMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()},moving=[],stands=[];
  const group=(n,z=0,x=0)=>{const g=new THREE.Group();g.name=n;g.position.set(x,0,z);root.add(g);return g},spot=(par,n,x,z)=>{const o=new THREE.Object3D();o.name=n;o.position.set(x,S,z);par.add(o);return o};
  const text=(t,ink,k=.98)=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*k}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54)};
  // markings all share one flat square, stretched to size
  let square;const mark=(par,t,ink,w,h,x,y,z,flat,seed)=>{const m=decal(text(t,ink),w,h,256,seed);if(square)m.geometry=square;else{square=new THREE.PlaneGeometry(1,1);m.geometry=square}m.name='marking_'+seed;m.scale.set(w,h,1);m.position.set(x,y,z);if(flat)m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,flat),new THREE.Vector3(flat,0,0),new THREE.Vector3(0,1,0)));else m.rotation.y=PI/2;par.add(m)};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  const base=group('base'),bayG=shape(bay),shellG=shape(shelter),inG=shape(inside),gates=[1,-1].map(s=>[s,gate(s)]);
  base.add(mk(shape(ground),'ground'));{const m=mk(bayG,'bay_1');m.position.z=hangarZ(1);base.add(m)}base.add(mk(shape(side),'control_block'));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;base.add(m)});
  copies('edge_light',shape(b=>K.stripLight(b,LAMP,REDP)),[...[-18.5,-12,-5.5,1,7].map(x=>[x,S,R0-.18]),...[-18.5,-12,-5.5,1,7,20.6].map(x=>[x,S,R1+.18])]);
  copies('missile_cart',shape(b=>{K.weaponTrailer(b,3.4,1.3,GRN,GRN2);for(const z of[-.36,.36])b.at(0,.83,z),K.missile(b,3.5,.10,.24,MISSILE,{nose:NOSE,mid:.2}),b.pop()}),[[4.6,S,17.1,.04],[5.0,S,18.7,-.05]]);
  copies('floodlight',shape(b=>K.floodlight(b,5.2,GRN2)),[[-8.4,S,19.5,PI/2],[1.0,S,19.4,PI/2]]);
  // turning radar: two reflectors back to back
  const spin=new THREE.Group();spin.name='radar';spin.position.set(TX,0,TZ);spin.rotation.y=.5;spin.add(mk(shape(b=>{const y=8.94;b.post(0,y-.02,0,.15,.16,GRN2,18,.01);b.box(0,y+.36,0,.42,.44,.70,.04,GRN);
    for(const s of[1,-1]){b.push(new THREE.Matrix4().makeRotationY(s>0?0:PI));const w=s>0?2.9:1.9,h=s>0?.80:1.25,X=(u,v)=>.52-.5*(v-.45)**2*h-.42*(u-.5)**2,Y=v=>y+.10+v*h,Z=u=>(.5-u)*w*1;K.surface(b,(u,v)=>[X(u,v),Y(v),Z(u)],10,6,shade(GRN,1.3));K.surface(b,(u,v)=>[X(1-u,v)-.04,Y(v),Z(1-u)],10,6,GRN2);for(const v of[0,1])b.tube([...Array(9).keys()].map(i=>[X(i/8,v)-.02,Y(v),Z(i/8)]),.022,GRN2,5,14);for(const u of[0,1])b.tube([0,.25,.5,.75,1].map(v=>[X(u,v)-.02,Y(v),Z(u)]),.022,GRN2,5,8);for(const u of[.25,.75])b.bar([.1,y+.4,Z(u)*.3],[X(u,.5)-.04,Y(.5),Z(u)],.022,GRN2,5);b.bar([.2,y+.18,0],[1.1,y+.42,0],.024,GRN2,6);b.box(1.12,y+.46,0,.12,.12,.34,.015,DARK);b.pop()}}),'radar_mesh'));base.add(spin);
  mark(base,'13','#b9b4a6',3.2,2.7,-14.6,S+.0385,RZ,1,3);mark(base,'31','#b9b4a6',3.2,2.7,16.0,S+.0385,RZ,-1,5);
  // shelters
  for(let n=1;n<5;n++){const h=group('hangar_'+n,hangarZ(n));if(n>1)h.add(mk(bayG,'bay_'+n));h.add(mk(shellG,'shelter_'+n),mk(inG,'inside_'+n),mk(shape(b=>extras(b,n)),'stores_'+n));
    for(const[s,g]of gates){const name=(s>0?'gate_right_':'gate_left_')+n;moving.push({node:K.hinged(h,mk(g,''),name,[HF+.08+DT,0,s*DW]),name,axis:[0,1,0],limits:s>0?[-90,0]:[0,90],moves:{doors:[[0,0],[1,-90*s]]}})}
    mark(h,String(n),'#b9b4a6',3.0,3.0,4.4,S+.0285,2.5,-1,10+n);mark(h,String(n),'#c9c4b4',.86,.86,HF+.03,PT-.55,0,0,20+n);
    stands.push({node:spot(h,'stand_'+n,FIGHTER.mid,0),from:STATES[n-1],until:n===4?STATES[4]:null,size:'fighter'})}
  // the left side of the ground at each size
  const endG=shape(b=>onWall(b,'left',(X0+X1)/2,0,0,b=>retain(b,X1-X0+.3)));for(let n=1;n<5;n++)group('end_'+n,leftEdge(n)).add(mk(endG,'end_wall_'+n));
  // the big hall
  const hall=group('big_hall',HC);hall.add(mk(shape(hallGround),'hall_ground'),mk(shape(hallShell),'hall'),mk(shape(hallInside),'hall_inside'));const trussG=shape(truss),leafG=shape(leaf);BAYS.slice(1,7).forEach((x,i)=>{const m=mk(trussG,'truss_'+(i+1));m.position.x=x;hall.add(m)});
  // doors fold like a concertina: eight leaves a side, hinged in turn on their outer and inner faces. Every second hinge runs along the rail
  for(const s of[1,-1]){let par=hall,from=[0,0];for(let i=0;i<8;i++){const pin=k=>[k%2?PX-PT_:PX,s*(PZ-PW*k)],[x,z]=pin(i),[u,v]=pin(i+1),name=`hall_door_${s>0?'right':'left'}_${i+1}`,g=new THREE.Group(),m=mk(leafG,name+'_mesh'),a=-s*(i?2:1)*(i%2?-1:1)*FOLD;g.name=name;g.position.set(x-from[0],0,z-from[1]);m.position.set((u-x)/2,0,(v-z)/2);g.add(m);par.add(g);moving.push({node:g,name,axis:[0,1,0],limits:[min(0,a),max(0,a)],moves:{doors:[[0,0],[1,a]]}});par=g;from=[x,z]}}
  mark(hall,'4','#c9c4b4',2.0,2.0,15.94,GH+2.4,12.95,0,30);
  stands.push({node:spot(hall,'stand_big',HALL.mid,0),from:STATES[4],until:null,size:'giant'});
  const spawn=spot(root,'spawn',-11,RZ);spawn.position.y=0;
  const kids=['hangar_2','hangar_3','hangar_4','big_hall','end_1','end_2','end_3','end_4'],show=[['end_1'],['hangar_2','end_2'],['hangar_2','hangar_3','end_3'],['hangar_2','hangar_3','hangar_4','end_4'],['hangar_2','hangar_3','big_hall']],states=Object.fromEntries(STATES.map((n,i)=>[n,kids.filter(k=>!show[i].includes(k))]));
  const u={root,spawn,moving,stands,states,radars:[{node:spin,name:'radar',axis:'y',speed:.8}]};showState(u,STATES[0]);return u}
