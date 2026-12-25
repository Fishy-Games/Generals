// Heliports: the ground plan both sides share, and pieces for a pad big enough for the heavy helicopters.
// Both heliports take their sizes from here, so neither side can end up with a bigger or smaller pad.
import {MAT} from './parts.js';
import * as K from './base.js';
const {PI,sin,cos,abs,hypot,asin,max}=Math,{fitting:DARK,steel:STEEL,rubber:RUB,strap:STRAP,headLight:WHT}=MAT,{shade}=K;

export const HALF=[22,20];                // half length and half width of the slab
export const PAD=[2,-2.5];                // where a helicopter's own middle point stands, facing +x
// Kept clear: nothing taller than 1 m stands here. Measured from PAD, with 1.5 m to spare round the helicopters that need the most room.
// discs: [forward of PAD, radius]. The first is the Mi-26's main rotor, the second the Chinook's rear rotor. tail: [furthest back, half width] for the Mi-26's tail
export const CLEAR={discs:[[2.5,17.5],[-5.72,10.65]],tail:[-23.05,5.6]};
export const inClear=(x,z,o=0)=>{const X=x-PAD[0],Z=z-PAD[1];return CLEAR.discs.some(([d,r])=>hypot(X-d,Z)<r+o)||X<CLEAR.discs[0][0]&&X>CLEAR.tail[0]-o&&abs(Z)<CLEAR.tail[1]+o};

// ground laid in separate slabs over a dark bed, so the gaps between them are real joints. nx, nz: how many each way. bond: shift every other row by half a slab
export function paving(b,x0,x1,z0,z1,y,nx,nz,mat,{seed=1,gap=.022,t=.05,vary=.26,bond=false,old=[]}={}){const R=K.dice(seed*1601),w=(x1-x0)/nx,d=(z1-z0)/nz;
  for(let j=0;j<nz;j++){const s=bond&&j%2?w/2:0;for(let i=0;i<=nx;i++){const a=max(x0,x0+i*w-s),c=Math.min(x1,x0+(i+1)*w-s),k=1-vary/2+R()*vary,m=old.length&&R()<.10?old[(R()*old.length)|0]:mat;if(c-a>.05)b.box((a+c)/2,y-t/2,z0+(j+.5)*d,c-a-gap,t,d-gap,.010,shade(m,k))}}return b}
// a crack that wanders across a slab and stops at the edge of the ground
export function crack(b,x,z,a,L,y,seed=1){const R=K.dice(seed*271);let p=[x,z];for(let i=0,n=Math.ceil(L/.45);i<n;i++){a+=(R()-.5)*1.1;const q=[p[0]+cos(a)*.45,p[1]+sin(a)*.45];if(abs(q[0])>HALF[0]-.5||abs(q[1])>HALF[1]-.3)break;const w=.012*(1-i/n)+.005,u=-sin(a)*w,v=cos(a)*w;K.flat(b,[[p[0]+u,p[1]+v],[q[0]+u,q[1]+v],[q[0]-u,q[1]-v],[p[0]-u,p[1]-v]],y,shade(DARK,.9,{m:0,r:.97}));p=q}return b}
// two faint tyre marks along a path of [x,z] points
export function tyreMarks(b,pts,y,mat,{gauge=1.1,w=.16}={}){for(let i=1;i<pts.length;i++){const[a,c]=[pts[i-1],pts[i]],L=hypot(c[0]-a[0],c[1]-a[1]),u=-(c[1]-a[1])/L,v=(c[0]-a[0])/L;for(const s of[-1,1]){const p=(q,k)=>[q[0]+u*(s*gauge/2+k),q[1]+v*(s*gauge/2+k)];K.flat(b,[p(a,w/2),p(c,w/2),p(c,-w/2),p(a,-w/2)],y,mat)}}return b}
// edge of the space to keep clear: round the biggest rotor, then back along both sides of the tail
export function clearLine(b,y,mat,{w=.22,seed=1,inset=.55,dash=.62}={}){const[d,r0]=CLEAR.discs[0],r=r0-inset,q=CLEAR.tail[1]-inset,x=PAD[0]+d,z=PAD[1],a=PI-asin(q/r);K.ringMark(b,x,z,r-w/2,r+w/2,y,mat,{n:64,a0:-a,a1:a,gap:1-dash,seed});
  for(const s of[-1,1])K.lineMark(b,[x+cos(a)*r,z+s*q],[PAD[0]+CLEAR.tail[0]+1.2,z+s*q],w,y,mat,{dash:[1,.6],seed:seed+s});return b}
// a painted H, read from the front. h along x, w across, s stroke
export function bigH(b,x,z,h,w,s,y,mat,seed=1){for(const q of[-1,1])K.lineMark(b,[x-h/2,z+q*(w-s)/2],[x+h/2,z+q*(w-s)/2],s,y,mat,{dash:[h/5,0],seed:seed+q});return K.lineMark(b,[x,z-w/2+s],[x,z+w/2-s],s,y,mat,{dash:[(w-2*s)/3,0],seed:seed+4})}
// painted parking box with slanted bars at one end
export function parkBox(b,x,z,L,W,y,mat,seed=1){for(const s of[-1,1]){K.lineMark(b,[x-L/2,z+s*W/2],[x+L/2,z+s*W/2],.10,y,mat,{dash:[.8,0],seed:seed+s});K.lineMark(b,[x+s*L/2,z-W/2+.05],[x+s*L/2,z+W/2-.05],.10,y,mat,{dash:[.7,0],seed:seed+3+s})}return b}
// tie-down ring in a small steel dish, flush with the ground
export function tieDown(b,x,y,z,k=1){b.post(x,y,z,.11*k,.008,DARK,14,.002);return K.torus(b,x,y+.014,z,.06*k,.011*k,STEEL,PI/2,0,0,10)}
// hose point: a low valve box with two couplings and a hand wheel. 0.6 m high
export function hosePoint(b,mat,dark){b.box(0,.05,0,1.1,.10,.8,.015,K.CONCRETE);b.bar([0,.08,0],[0,.36,0],.075,STEEL,12);b.at(0,.36,0,0,PI/2,0).cyl(-.34,.34,.07,mat,14,.012).pop();for(const s of[-1,1]){b.at(0,.36,s*.34,0,-s*PI/2,0);b.cyl(0,.05,.10,dark,14,.006);b.cyl(.05,.14,.06,STEEL,12,.006);b.pop()}K.valveWheel(b,0,.60,0,.13);return b}
// low tractor that pulls helicopters: 2.9 m long, 1.5 m wide, 1.25 m high to the wheel. Faces +x
export function tug(b,mat,dark,{lamp=K.AMBER}={}){
  b.prism([[-1.42,.34],[1.36,.34],[1.45,.44],[1.45,.68],[1.30,.76],[.62,.80],[.50,.62],[-.42,.62],[-.52,.86],[-1.38,.86],[-1.45,.76],[-1.45,.42]],-.52,.52,.035,mat);
  for(const s of[-1,1]){b.box(0,.50,s*.60,1.05,.20,.20,.03,mat);for(const u of[-.92,.92]){b.at(u,.33,s*.62,0,PI/2,0);K.wheel(b,.33,.26);b.pop();b.box(u,.71,s*.62,.80,.045,.30,.012,dark);for(const e of[-1,1])b.box(u+e*.40,.62,s*.62,.045,.20,.30,.010,dark)}
    b.box(1.455,.60,s*.36,.03,.12,.16,.012,DARK);b.at(1.47,.60,s*.36).cyl(0,.012,.048,shade(WHT,1.1),14,.002).pop();b.box(-1.455,.66,s*.40,.03,.10,.14,.008,MAT.tailLight)}
  for(const u of[-1.50,1.50])b.box(u,.46,0,.10,.18,1.40,.025,dark);b.box(1.42,.60,0,.05,.15,.40,.006,DARK);for(let i=0;i<4;i++)b.box(1.45,.55+i*.034,0,.02,.012,.38,.002,STEEL);
  for(let i=0;i<5;i++)b.box(-1.25+i*.15,.865,0,.07,.012,.74,.003,DARK);b.box(.95,.80,0,.52,.035,.66,.012,mat);
  // seat, wheel, dash, levers, lamp on a post, coupling at both ends
  const S=shade(RUB,1.5);b.box(-.18,.72,-.16,.46,.12,.46,.04,S);b.box(-.42,.98,-.16,.12,.42,.44,.04,S);b.box(.50,.80,-.05,.16,.22,.80,.02,dark);b.bar([.44,.82,-.16],[.26,1.12,-.16],.018,DARK,7);b.at(.25,1.14,-.16,0,0,.95);K.torus(b,0,0,0,.18,.016,RUB,0,PI/2,0,20);for(const a of[0,2.1,4.2])b.bar([0,0,0],[0,cos(a)*.18,sin(a)*.18],.009,DARK,5);b.pop();
  for(const z of[.12,.22])b.bar([.44,.86,z],[.34,1.02,z],.010,STEEL,5);b.post(-1.30,.84,.42,.018,.62,DARK,8);b.post(-1.30,1.44,.42,.055,.10,shade(lamp,1.2,{p:0,r:.35}),12,.02);
  for(const s of[-1,1]){b.box(s*1.58,.40,0,.10,.05,.16,.008,STEEL);b.box(s*1.58,.50,0,.10,.05,.16,.008,STEEL);b.bar([s*1.59,.36,0],[s*1.59,.57,0],.018,STEEL,8)}
  b.box(.1,.63,.30,.5,.012,.36,.003,shade(STEEL,.7));return b}
// tow bar on two small wheels, L long, its ring towards +x
export function towBar(b,L,mat){b.bar([-L/2+.5,.24,0],[L/2,.24,0],.045,mat,10);for(const s of[-1,1]){b.bar([-L/2+.6,.24,0],[-L/2,.24,s*.42],.032,mat,8);b.box(-L/2-.05,.24,s*.42,.16,.10,.06,.01,STEEL);b.at(-L*.12,.13,s*.22,0,PI/2,0);K.wheel(b,.13,.07);b.pop()}b.bar([-L*.12,.13,-.22],[-L*.12,.13,.22],.014,STEEL,6);b.bar([-L*.12,.13,0],[-L*.12,.24,0],.02,STEEL,6);K.torus(b,L/2+.07,.24,0,.07,.018,STEEL,PI/2,0,0,12);for(let i=0;i<3;i++)b.cyl(L*.1+i*.22,L*.1+i*.22+.10,.047,i%2?K.ROADPAINT:K.SIGNRED,10,.001);return b}
// pair of wheel blocks on a rope
export function chocks(b,mat=K.AMBER){for(const s of[-1,1])b.prism([[-.14,0],[.14,0],[.03,.17],[-.03,.17]],s*.32-.15,s*.32+.15,.012,mat);b.tube([[0,.02,-.17],[.06,.015,0],[0,.02,.17]],.010,STRAP,5,8);return b}
// what both plans of the ground crew share: core/crew-heliport.js
export const CREW={play:'Rearming',from:'./crew-heliport.js',view:{close:11,look:1.3,mid:[PAD[0]+3.4,PAD[1]+2.9],yaw:.35,pitch:.16},how:'The ground crew, on the plan of the building in metres: x forward, z right. out: the way of the trolley from inside to the pad. wait: where the one with the hose stands. pump: his way there, and where the hose starts. The people, the trolley and the hose are made in core/crew-heliport.js and are not in this file'};
