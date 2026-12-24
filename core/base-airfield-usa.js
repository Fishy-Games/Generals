// USA airfield pieces: the hall for the giants with its folding doors, the edges of the raised ground, painted taxi lines and light stores.
// Sizes and places come from core/base-airfield.js. Everything of the hall is drawn round its own middle line, z = 0
import * as THREE from 'three';
import {PAINT,MAT} from './parts.js';
import * as K from './base.js';
import {TOP as S,DEEP,HALL} from './base-airfield.js';
const {shade,mix,onWall,plain,flat,CONCRETE,CONCRETE_DARK,EARTH,LAMP}=K,{PI,cos,sin,abs,max,min,round}=Math;
const TAN=K.still(PAINT.usa.main),TAN2=K.still(PAINT.usa.dark,.6),{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
export const YELLOW=shade(BRASS,2.1,{r:.9,m:0,p:.6}),STRIPE=shade(RED,1.25,{r:.95});
const seq=n=>[...Array(n).keys()];

// ---------- ground
// raised ground with sides that reach far down, cast in bays. nx by nz bays
export function ground(b,x0,x1,z0,z1,nx,nz,k=1){b.box((x0+x1)/2,(S+DEEP)/2,(z0+z1)/2,x1-x0,S-DEEP,z1-z0,.03,CONCRETE);const w=(x1-x0-.1)/nx,d=(z1-z0-.1)/nz;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)K.block(b,x0+.05+(i+.5)*w,S+.003,z0+.05+(j+.5)*d,w-.035,.02,d-.035,shade(CONCRETE,k*(.88+((i*3+j*7)%6)*.035)))}
// what shows of the side of the ground: coping, casting joints, drain holes, and soil splashed up from below. In a wall frame, L long
export function edge(b,L){b.box(0,S-.13,.03,L-.02,.24,.10,.02,shade(CONCRETE,.92));plain(b,0,-1.85,.003,L,2.3,.008,mix(CONCRETE_DARK,EARTH,.75,{r:.98}));plain(b,0,-.60,.002,L,.30,.006,mix(CONCRETE_DARK,EARTH,.4,{r:.98}));
  const n=round(L/4.4);for(let i=0;i<n;i++){const u=-L/2+(i+.5)*L/n;plain(b,u-L/n/2+.02,-1.4,.006,.03,2.7,.008,DARK);b.box(u,-.42,.02,.16,.12,.05,.01,HOLE);plain(b,u,-.95,.0085,.10,.95,.006,shade(EARTH,.7))}}
// painted line along points [x,z]
export function ribbon(b,pts,w,y,mat){const N=pts.map((p,i)=>{const a=pts[max(0,i-1)],c=pts[min(pts.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]);return[-(c[1]-a[1])/l*w/2,(c[0]-a[0])/l*w/2]});
  for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],n=N[i-1],m=N[i];flat(b,[[p[0]+n[0],p[1]+n[1]],[q[0]+m[0],q[1]+m[1]],[q[0]-m[0],q[1]-m[1]],[p[0]-n[0],p[1]-n[1]]],y,shade(mat,.92+(i*7%5)*.03))}}
// quarter turn as points. from heading a0 to a1 round the middle [x,z]
export const arc=(x,z,r,a0,a1,n=9)=>seq(n+1).map(i=>{const a=a0+(a1-a0)*i/n;return[x+cos(a)*r,z+sin(a)*r]});

// ---------- light stores: made to be looked at from a few metres, for places that are built four times
export function box3(b,w,h,d,mat){b.box(0,h/2,0,w,h,d,.012,mat);for(const s of[-1,1])plain(b,s*w*.33,h/2,0,.05,h+.012,d+.014,shade(mat,.72));plain(b,0,h*.8,0,w+.004,.014,d+.008,shade(mat,.55))}
export function rack(b,w,h,levels,mats,{d=.42,seed=1}={}){const R=K.dice(seed*331);for(const s of[-1,1])for(const z of[.03,d-.03])plain(b,s*(w/2-.02),h/2,z,.045,h,.045,DARK);
  for(let i=0;i<levels;i++){const y=.1+i*(h-.15)/levels;plain(b,0,y,d/2,w,.03,d,STEEL);let u=-w/2+.08;while(u<w/2-.25){const q=.22+R()*.34,e=.14+R()*.22,m=shade(mats[(R()*mats.length)|0],.8+R()*.4);if(u+q<w/2-.05)K.block(b,u+q/2,y+.015+e/2,d*.52,q,e,d*.7,m,.2);u+=q+.05}}}
export function toolBoard(b,w,h,mat){plain(b,0,0,.012,w,h,.024,mat);for(let i=0;i<9;i++)plain(b,-w/2+.14+i*(w-.28)/8,.06-(i%3)*.05,.034,.035+(i%2)*.03,.26+(i*5%4)*.07,.02,i%3?STEEL:DARK)}
export function chest(b,mat){b.box(0,.52,0,1.1,.80,.52,.03,mat);for(let i=0;i<4;i++){plain(b,0,.24+i*.18,.262,1.0,.145,.012,shade(mat,.85));plain(b,0,.29+i*.18,.275,.7,.018,.018,STEEL)}plain(b,0,.935,0,1.12,.03,.54,RUB);for(const u of[-.42,.42])b.at(u,.08,0,0,PI/2,0).cyl(-.24,.24,.08,RUB,10,.01).pop()}

// oil drum standing up, with two rolled hoops
export function drum(b,x,y,z,mat){b.at(x,y,z,0,0,PI/2).lathe([[0,0],[0,.29],[.29,.29],[.31,.305],[.33,.29],[.57,.29],[.59,.305],[.61,.29],[.88,.29],[.86,.27],[.86,0]],12,mat).pop()}
// plain steel door in a frame, for places seen from far off
export function door2(b,w=1){b.box(0,1.1,.02,w+.24,2.24,.08,.012,TAN2);b.box(0,1.08,.05,w,2.1,.06,.012,TAN);plain(b,.0,1.6,.085,.14,.36,.01,GLASS);plain(b,w*.38,1.05,.10,.04,.18,.05,STEEL);b.box(0,2.32,.18,w+.4,.06,.42,.01,TAN2)}
// lamp on an arm, over the big doors
export function armLamp(b){b.tube([[0,0,0],[0,.3,.2],[0,.35,.5],[0,.2,.75]],.03,DARK,5,6);b.at(0,.05,.75,0,0,PI/2).lathe([[.16,0],[.14,.08],[.06,.24],[0,.30]],12,TAN2).pop();b.post(0,.05,.75,.26,.02,LAMP,12,.004)}

// ---------- the hall
const E=13.95,CR=19.3,HW=30.2,DX=[16.55,16.73],JW=27.9,N=7,LW=JW/N,DH=13.0; // eave, crown, half width, door planes (back, front), jamb, leaves a side, leaf width, leaf height
const roofY=z=>E+(CR-E)*(1-(z/HW)**2),GAL=mix(TAN,WHT,.22,{r:.72,m:.12,p:.4}),LIN=mix(WHT,TAN,.45,{r:.8,p:.3});
const strut=(b,a,c,r,m)=>b.bar(a,c,r,m,4);

export function hall(b){const x0=HALL.back,x1=HALL.front,L=x1-x0,xm=(x0+x1)/2;
  // roof: long steel sheets over the arch, a raised seam between them, edge trim and gutters
  const R=(x,d)=>v=>{const z=HW-v*2*HW;return[x,roofY(z)+d,z*(1+.2/HW)]},n=26,w=L/n;
  for(let i=0;i<n;i++){const a=x0+i*w,m=shade(GAL,.92+((i*7)%5)*.035);K.surface(b,(u,v)=>R(a+u*(w-.07),.30)(v),1,18,m);K.surface(b,(u,v)=>R(a+w-.09+u*.10,u<.5?.30:.36)(v),1,18,shade(GAL,1.08))}
  for(const[x,s]of[[x0,-1],[x1,1]])for(let i=0;i<18;i++){const p=R(x+s*.06,.12)(i/18),q=R(x+s*.06,.12)((i+1)/18);K.beam(b,p,q,.46,.16,TAN2,[1,0,0],.012)}
  for(const s of[-1,1]){b.box(xm,E+.16,s*(HW+.06),L+.1,.30,.24,.03,TAN2);for(const u of[-.45,-.15,.15,.45])b.bar([xm+u*L,E+.1,s*(HW+.06)],[xm+u*L,S,s*(HW+.06)],.07,TAN2,7)}
  // side walls: concrete foot, ribbed steel above, buttress columns, a band of windows
  for(const f of['right','left']){const s=f==='right'?1:-1;onWall(b,f,xm,0,s*(HW-.10),b=>{b.box(0,S+.8,-.06,L,1.6,.22,.02,CONCRETE);K.profiled(b,-L/2,L/2,S+1.6,E+.1,TAN,{pitch:.62,depth:.05});plain(b,0,E/2+.9,-.05,L,E-1.8,.08,shade(TAN2,.7));
    for(let i=0;i<=6;i++)b.box(-L/2+.25+i*(L-.5)/6,(S+E)/2,.07,.42,E-S,.24,.02,TAN2);for(let i=0;i<6;i++){const u=-L/2+.25+(i+.5)*(L-.5)/6;b.at(u,10.6,.075);plain(b,0,0,0,6.4,1.3,.03,GLASS);for(const v of[-1,1])plain(b,0,v*.68,.02,6.6,.10,.08,TAN2);for(let k=0;k<=5;k++)plain(b,-3.2+k*1.28,0,.02,.07,1.4,.07,TAN2);b.pop()}
    plain(b,0,5.6,.05,L,.16,.10,TAN2)})}
  // back wall
  onWall(b,'back',x0+.10,0,0,b=>{b.box(0,S+.8,-.06,2*HW,1.6,.22,.02,CONCRETE);K.profiled(b,-HW,HW,S+1.6,u=>roofY(u)+.1,TAN,{pitch:.62,depth:.05});for(const u of[-24,-12,0,12,24])b.box(u,(S+roofY(u))/2,.05,.42,roofY(u)-S,.20,.02,TAN2);for(const y of[5.6,10.4])plain(b,0,y,.05,2*HW-.3,.16,.10,TAN2);
    for(const u of[-18,-6,6,18]){b.at(u,8,.09);plain(b,0,0,0,3.4,2.6,.03,HOLE);K.frame(b,-1.7,1.7,-1.3,1.3,TAN2,{w:.14,d:.14});for(let i=0;i<9;i++)b.at(0,-1.15+i*.29,.06,-.7,0,0).geo(BOX(3.35,.03,.26),DARK).pop();b.pop()}
    for(const u of[-9,21]){b.at(u,S,.06);door2(b);b.pop()}});
  plain(b,x0+.27,(S+E)/2,0,.06,E-S,2*HW-.5,shade(LIN,.50));
  // front: wide jambs that hide the folded doors behind their edge, and the gable over the opening
  for(const s of[-1,1]){const a=HALL.door.half+.04,c=HW;b.box(x1-.30,(S+E)/2,s*(a+c)/2,.60,E-S,c-a,.04,TAN);onWall(b,'front',x1,0,s*(JW+c)/2,b=>{plain(b,0,S+.8,.02,c-JW,1.6,.06,CONCRETE);for(const y of[4.6,8.2,11.6])plain(b,0,y,.02,c-JW,.10,.06,TAN2);for(const u of[-1,1])plain(b,u*(c-JW)/2-u*.12,E/2,.03,.2,E-S,.08,TAN2);b.at(0,S,.05);door2(b);b.pop();b.at(0,3.4,.05);K.bulkhead(b);b.pop()})}
  const g=u=>[...seq(17)].map(i=>{const z=HW-i*HW/8;return[u,roofY(z)+.02,z]});b.loft([[x1-.45,13.1,-HW],[x1-.45,13.1,HW],...g(x1-.45)],[[x1-.03,13.1,-HW],[x1-.03,13.1,HW],...g(x1-.03)],.02,shade(TAN2,.8));
  onWall(b,'front',x1-.03,0,0,b=>{K.profiled(b,-HW,HW,14.15,u=>roofY(u)-.05,TAN,{pitch:.62,depth:.04});b.box(0,16.9,.07,15.4,2.3,.08,.02,TAN2);for(const u of[-20,20]){plain(b,u,15.2,.05,4.2,1.0,.05,HOLE);for(let k=0;k<6;k++)plain(b,u,14.8+k*.16,.08,4.2,.05,.05,TAN2)}
    // guide beam for the doors, lamps on brackets
    b.box(0,13.72,.36,2*JW+1.2,.62,.74,.03,TAN2);plain(b,0,13.38,.26,2*JW+.6,.10,.30,DARK);for(let i=0;i<=14;i++)plain(b,-JW+i*LW,13.72,.745,.08,.62,.03,shade(TAN,.95));for(const u of[-22.4,-11.2,0,11.2,22.4]){b.at(u,14.15,.66);armLamp(b);b.pop()}});
  // on the roof: vents along the crown, red warning lamps, a rail to clip on to
  for(let i=0;i<6;i++){const x=x0+4.5+i*8.5,y=roofY(0)+.28;b.box(x,y+.35,0,2.6,.7,1.5,.05,TAN2);b.box(x,y+.80,0,3.0,.16,2.1,.05,GAL);plain(b,x,y+.42,0,2.3,.3,1.56,HOLE)}
  for(const s of[-1,1]){for(const x of[x0+.5,x1-.5]){b.post(x,E+.4,s*(HW-.3),.05,.5,STEEL,7);b.post(x,E+.9,s*(HW-.3),.10,.2,shade(RED,2.2),10,.04)}for(let i=0;i<7;i++)strut(b,[x0+1+i*8.2,roofY(4)+.28,s*4],[x0+1+i*8.2,roofY(4)+1.2,s*4],.025,STEEL);strut(b,[x0+1,roofY(4)+1.2,s*4],[x0+50.2,roofY(4)+1.2,s*4],.02,STEEL)}
}
const BOX=(x,y,z)=>new THREE.BoxGeometry(x,y,z);

// inside: arched steel trusses, lamps, work platforms along both walls, stores and floor lines. Clear in the middle for a wing 51 m wide
export function hallInside(b){const x0=HALL.back,x1=HALL.front,k=x=>.62+.38*(x-x0)/(x1-x0),T=6,at=i=>x0+2.6+i*9.35;
  K.surface(b,(u,v)=>{const z=-HW+.2+v*2*(HW-.2);return[x0+.2+u*(x1-x0-.7),roofY(z)+.16,z]},6,16,shade(LIN,.55));
  for(const s of[-1,1])for(let i=0;i<T;i++){const x=x0+.2+(i+.5)*8.5;plain(b,x,E/2,s*(HW-.29),8.48,E,.04,shade(LIN,k(x)*.72));plain(b,x,10.6,s*(HW-.32),6.4,1.2,.02,shade(GLASS,3.2,{r:.5}))}
  for(let i=0;i<T;i++){const x=at(i),m=shade(TAN2,k(x)*.95),nz=12,P=seq(nz+1).map(j=>-HW+.35+j*(2*HW-.7)/nz),lo=13.55;
    for(let j=0;j<nz;j++){const a=P[j],c=P[j+1],ya=roofY(a)-.10,yc=roofY(c)-.10;K.beam(b,[x,ya,a],[x,yc,c],.26,.22,m,[1,0,0],.01);if(j)strut(b,[x,lo,a],[x,ya,a],.07,m);if(j&&j<nz-1)strut(b,j<nz/2?[x,lo,c]:[x,lo,a],j<nz/2?[x,ya,a]:[x,yc,c],.06,m)}
    K.block(b,x,lo,0,.24,.24,2*HW-.7,m,.3);for(const s of[-1,1])b.box(x,E/2,s*(HW-.50),.44,E-S,.42,.02,m)}
  for(const z of[-24,-16,-8,0,8,16,24])strut(b,[x0+.3,roofY(z)-.02,z],[x1-.5,roofY(z)-.02,z],.09,shade(TAN2,.7));
  // lamps hang under the trusses
  for(let i=0;i<T;i++)for(const z of[-20,-10,0,10,20]){const x=min(at(i)+1.2,x1-1);plain(b,x,13.72,z,.9,.16,1.5,DARK);plain(b,x,13.63,z,.76,.03,1.34,LAMP);strut(b,[x,13.8,z],[x,roofY(z),z],.015,DARK)}
  // floor lines: where the nose wheel runs, and the edge of the wing
  const y=S+.026;ribbon(b,[[x0+3,0],[HALL.x[1]-.5,0]],.20,y,YELLOW);for(const s of[-1,1])for(let i=0;i<21;i++)ribbon(b,[[x0+1+i*3.3,s*26.1],[x0+2.8+i*3.3,s*26.1]],.14,y,STRIPE);for(const x of[-2,-20])ribbon(b,[[x,-1.4],[x,1.4]],.18,y,YELLOW);
  for(const s of[-1,1])ribbon(b,[[x0+1,s*3],[x1-1,s*3]],.30,y-.004,shade(DARK,1.1));ribbon(b,[[x1+.14,-JW],[x1+.14,JW]],.34,y,STEEL);
  for(const[x,z,r,q]of[[-12,-9,1.3,1],[-9,8.5,1.0,2],[-24,2,1.6,3],[6,-4,.9,4],[24,3,1.5,5],[29,-11,1.1,6]])K.stain(b,x,S+.020,z,r,shade(CONCRETE_DARK,.85),q);
  // work platforms: two decks each side, stairs between them, rails all round
  for(const s of[-1,1]){const zi=s*27.0,zo=s*29.4,zc=s*28.2,xa=-29,xb=-13;for(const h of[4.2,8.4]){b.box((xa+xb)/2,h,zc,xb-xa,.14,2.4,.02,DARK);plain(b,(xa+xb)/2,h+.005,zi,xb-xa+.02,.24,.05,YELLOW);const y=h+.07;for(const q of[.55,1.1])for(const[a,c]of[[[xa,y+q,zi],[xb,y+q,zi]],[[xa,y+q,zi],[xa,y+q,zo]],[[xb,y+q,zi],[xb,y+q,zo]]])strut(b,a,c,.026,YELLOW);for(let i=0;i<=8;i++)strut(b,[xa+i*2,y,zi],[xa+i*2,y+1.1,zi],.024,YELLOW)}
    for(let i=0;i<=4;i++)for(const z of[zi,zo])b.box(xa+.1+i*3.95,S+4.1,z,.16,8.2,.16,.01,TAN2);for(let i=0;i<4;i++)for(const h of[S,4.27]){const u=xa+.1+i*3.95;strut(b,[u,h+.1,zo],[u+3.95,h+3.9,zo],.03,TAN2)}
    // stairs up to the first deck, a ladder on to the second
    const xs=xb+5.2,H=4.27-S,n=17,run=-.29;for(let i=0;i<n;i++)K.block(b,xs+(i+.5)*run,S+(i+1)*H/n-.02,zc,.29,.04,1.0,DARK);for(const q of[-.53,.53]){strut(b,[xs,S+.05,zc+q],[xs+n*run,S+H,zc+q],.07,TAN2);strut(b,[xs,S+1.1,zc+q],[xs+n*run,S+H+1.1,zc+q],.026,YELLOW);for(let i=0;i<=4;i++)strut(b,[xs+i*n*run/4,S+i*H/4,zc+q],[xs+i*n*run/4,S+i*H/4+1.1,zc+q],.022,YELLOW)}
    onWall(b,s>0?'left':'right',xa+3,0,zo,b=>{for(const q of[-.22,.22])strut(b,[q,4.2,.1],[q,9.4,.1],.022,TAN2);for(let i=0;i<14;i++)strut(b,[-.22,4.5+i*.3,.1],[.22,4.5+i*.3,.1],.014,TAN2)});
    for(const[x,h]of[[-27,4.27],[-20,4.27],[-24,8.47],[-16,8.47]]){b.at(x,h,s*28.7,0,s>0?PI:0,0);box3(b,1.1,.55,.6,x%2?OLV:CAN2);b.pop()}}
  // stores under the platforms and along the walls towards the door
  for(const s of[-1,1]){const back=(x,f)=>{b.at(x,S,s*29.55,0,s>0?PI:0,0);f(b);b.pop()};for(const[x,q]of[[-26.8,61],[-22.6,62],[-18.6,63]])back(x,b=>rack(b,3.2,2.6,4,[OLV,CAN2,TAN2,CANV],{d:.7,seed:q+s}));back(-6,b=>toolChestAt(b));back(-4.4,b=>toolChestAt(b));if(s>0)back(1.5,b=>K.gasBottles(b,[OLV,shade(WHT,.6),shade(RED,1.6),OLV]));back(4,b=>{b.at(0,0,.4);box3(b,1.6,.8,.9,OLV);b.pop();b.at(.1,.8,.4);box3(b,1.2,.5,.7,TAN2);b.pop()});back(7,b=>{b.at(0,0,.5);box3(b,2.0,1.1,1.1,CAN2);b.pop()});for(const u of[9.4,10.1,10.8])drum(b,u,S,s*29.0,u>10.5?shade(OLV,.8):TAN2);back(12.6,b=>K.hoseReel(b,shade(RED,1.4)))}
  // back wall: frame, a way out, and a large painted flag, as many real hangars have
  onWall(b,'front',x0+.31,0,0,b=>{const m=shade(TAN2,.62);for(const u of[-25,-15,-5+.0,5,15,25])if(abs(u)>9)plain(b,u,(S+E)/2,.05,.34,E-S,.14,m);for(const y of[3.6,E-.6])plain(b,0,y,.03,2*HW-1,.18,.10,m);plain(b,0,S+.7,.012,2*HW-1,1.4,.02,shade(YELLOW,.22));b.at(26.8,S,.02);door2(b);b.pop();plain(b,26.8,2.85,.04,.9,.26,.04,shade(OLV,2.2));
    const W=14.4,H=7.6,y0=4.6,cu=.4*W,ch=H*7/13,k=.55;for(let i=0;i<13;i++)plain(b,0,y0+(i+.5)*H/13,.05,W,H/13,.012,i%2?shade(WHT,.8*k,{r:.95}):shade(STRIPE,1.5*k));plain(b,-W/2+cu/2,y0+H-ch/2,.062,cu,ch,.012,shade(GLASS,2.6*k,{r:.95,m:0}));for(let r=0;r<9;r++)for(let c=0;c<(r%2?5:6);c++)b.at(-W/2+cu*(c+(r%2?1:.5))/6,y0+H-ch+ch*(r+.5)/9,.069,0,0,PI/4).geo(new THREE.PlaneGeometry(.22,.22),shade(WHT,.8*k)).pop()});
  // racks either side, notice board, a mobile stair for the cabin door
  for(const[z,q]of[[-22,71],[-17,72],[17,73],[22,74]])onWall(b,'front',x0+.31,S,z,b=>rack(b,4,2.8,4,[OLV,CAN2,TAN2],{d:.42,seed:q}));onWall(b,'front',x0+.31,2.2,-11,b=>toolBoard(b,4,1.8,shade(CANV,.6)));onWall(b,'front',x0+.31,2.2,11,b=>toolBoard(b,4,1.8,shade(CANV,.6)));
}
const toolChestAt=b=>{b.at(0,0,.35);chest(b,shade(STRIPE,1.2));b.pop()};

// ground of the hall, inside and in front, with lamp posts and barriers along the outer edges
export function hallGround(b){const[x0,x1]=HALL.x,w=HALL.half;ground(b,x0,x1,-w,w,12,10);onWall(b,'front',x1,0,0,b=>edge(b,2*w));onWall(b,'back',x0,0,0,b=>edge(b,2*w));onWall(b,'left',0,0,-w,b=>edge(b,x1-x0));
  for(const[a,c]of[[x0,-22.6],[22,x1]])onWall(b,'right',(a+c)/2,0,w,b=>edge(b,c-a)); // the rest of this side touches hangar 3
  b.box(HALL.front+9.6,S+.06,-w+.10,19,.14,.16,.02,CONCRETE_DARK);for(let i=0;i<5;i++)for(const s of i<2?[-1]:[-1,1]){if(s>0&&i<3)continue;b.at(19.6+i*3.6,S,s*(w-.5));barrier(b,3.3);b.pop()}
  b.box(26,S+.02,0,.4,.02,2*w-3,.004,DARK)}
// cast barrier, 0.85 m high, long side on x
export function barrier(b,L){b.at(0,0,0,0,PI/2,0).prism([[-.28,0],[.28,0],[.13,.34],[.08,.85],[-.08,.85],[-.13,.34]],-L/2,L/2,.02,CONCRETE).pop()}

// one leaf of the folding door, drawn round x = 0 (its middle plane) and z = 0. All fourteen are the same
export function hallLeaf(b){const w=LW-.03,y0=S+.06,h=DH-y0+.02,m=(y0+DH)/2;b.box(0,m,0,.07,h,w,.01,TAN2);
  onWall(b,'front',.035,0,0,b=>{K.profiled(b,-w/2+.12,w/2-.12,y0+1.5,DH-.1,TAN,{pitch:.62,depth:.022});plain(b,0,y0+.75,.008,w-.24,1.4,.016,shade(CONCRETE,.9));for(const s of[-1,1])b.box(s*(w/2-.07),m,.012,.14,h,.034,.008,TAN2);for(const y of[y0+1.5,4.8,8.2,11.4])plain(b,0,y,.015,w-.2,.14,.034,TAN2);plain(b,0,9.8,.017,w-1,1.1,.028,GLASS);for(const u of[-1,0,1])plain(b,u*(w-1)/3-.0,9.8,.02,.06,1.1,.03,TAN2);
    for(const s of[-1,1])plain(b,s*(w/2-.4),y0+.12,.02,.3,.16,.03,DARK)});
  onWall(b,'back',-.035,0,0,b=>{for(const s of[-1,0,1])plain(b,s*(w/2-.10),m,.014,.14,h,.028,shade(TAN2,.8));for(const y of[y0+.1,2.6,5.4,8.2,11,DH-.1])plain(b,0,y,.012,w-.1,.14,.024,shade(TAN2,.8));plain(b,0,9.8,.004,w-1,1.0,.006,shade(GLASS,2.6,{r:.5}));for(const s of[-1,1]){strut(b,[s*(w/2-.2),.4,.012],[s*.1,5.3,.012],.012,TAN2)}});
  plain(b,0,S+.05,0,.10,.07,w,RUB)}
// hangs the leaves on hall: each one is hinged to the one before, first on the back, then on the front, so they fold up like a screen beside the opening
export function hallDoors(hall,geometry,mk,Group){const moving=[],[xb,xf]=DX,mid=(xb+xf)/2;for(const s of[1,-1]){let parent=hall,from=[0,0];
  for(let i=0;i<N;i++){const p=[i%2?xb:xf,s*(JW-i*LW)],n=new Group(),name=`hall_door_${s>0?'right':'left'}_${i+1}`,m=mk(geometry,name+'_mesh');n.name=name;n.position.set(p[0]-from[0],0,p[1]-from[1]);m.position.set(mid-p[0],0,s*(JW-(i+.5)*LW)-p[1]);n.add(m);parent.add(n);const t=(i?(i%2?180:-180):-90)*s;
    moving.push({node:n,name,axis:[0,1,0],limits:[min(0,t),max(0,t)],moves:{doors:[[0,0],[1,t]]}});parent=n;from=p}}return moving}
