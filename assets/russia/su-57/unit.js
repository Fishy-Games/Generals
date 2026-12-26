// Su-57 fighter. x forward, y up, z right, metres. Shapes are given by d, the distance back from the tip of the nose probe, as on a drawing; X turns it into x
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {curve,steps,sheet,slab,panel,seam,setMoving} from '../../../core/jet.js';

export const meta={
  id:'su-57',name:'Su-57',faction:'russia',kind:'aircraft',
  twin:'f-22-raptor',
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres. A jet has no rotors, so hull and overall are the same length
  size:{hull:20.1,height:4.6,overall:20.1,span:14.1},
  contact:[7.6,1.8],shelter:[0,0],dust:.08,view:{close:16.4,look:2.0,soft:3},
  gunLimits:[-25,40],
  sources:['https://en.wikipedia.org/wiki/Su_57','https://migflug.com/afterburner/aircraft/su-57-felon/'],
  known:['Sources disagree on the length (19.7, 19.8 and 20.1 m) and the span (13.95 and 14.1 m); 20.1 and 14.1 are used','Only the overall sizes, the wing area and the length and width of the main weapon bays are published. Sections, sweep angles, tail span, gear and cockpit layout are judged by eye',
    'Olive green to match the Russian army. The real jet is grey and blue','The canopy tips up on a hinge at its back edge. The real one slides','Each weapon bay door is one piece, and the side bay has one door','The missiles in the side bays have shortened fins, to stand for folded ones',
    'The infrared ball does not turn and the gun port is always open','Tyres and shock struts do not squash','The intake ducts end in darkness instead of reaching the engines','The nozzles tip as one piece: their petals do not open and close','The head-up display has no symbols, and the screens are blank','No engine flame, vapour or heat haze yet','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main,dark,panel:pan}=PAINT.russia,GRY={...main,p:.32,r:.66},GRY2={...dark,p:.32,r:.70},PAN={...pan,p:.4},{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{PI,sin,cos,abs,sqrt,min,max,sign}=Math,H=PI/2,X=d=>10.05-d,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)},EDGE={...GRY,r:.58},LINE={...PAN,p:.6},HOT={...GUNM,r:.62,m:.45},MISS={...STEEL,r:.62,m:.15},PALE={...WHT,r:.62};
const sides=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};
function beam(b,p,q,w,h,mat,up=[0,1,0],bev=.006){const P=V(...p),Q=V(...q),d=Q.clone().sub(P).normalize(),s=d.clone().cross(V(...up)).normalize().multiplyScalar(w/2),u=s.clone().cross(d).normalize().multiplyScalar(h/2),r=c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,e])=>c.clone().addScaledVector(s,a).addScaledVector(u,e).toArray());return b.loft(r(P),r(Q),bev,mat)}
const across=(b,x,y,z,f)=>{b.at(x,y,z,0,-H,0);f(b);b.pop()};  // turn a lathe so its axis runs to the right
const tubeOn=(b,f,a,z,n,r,m)=>b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(steps(a,z,n).map(f)),n*2,r,5),m,1);

// ---------- wing first, because the body takes its edge thickness from it
const WY=2.08,th=c=>c<=0?0:c>=1?0:max(0,(1.4845*sqrt(c)-.63*c-1.758*c*c+1.4215*c**3-.518*c**4)*2);
const thick=(S,h,d)=>max(.0035,S.half(h)*th((d-S.le(h))/(S.te(h)-S.le(h))));
// a surface is le(h), te(h), half thickness at(h) and place(h,d,q), where q is the distance off its middle plane
const WING={le:z=>8.75+(z-2.25)*1.11,te:z=>16.05-(z-2.25)*.25,half:z=>mix(.19,.032,(z-2.25)/4.8),place:(z,d,q)=>V(X(d),WY-max(0,z-2.25)*.028+q,z)};
// ---------- body: a narrow oval forebody that melts into a wide flat centre section
const NOSE0=.42;
const FB=curve([ // d, top, belly, half width, squareness of the upper and lower half
  [NOSE0,2.035,2.005,.015,1.8,1.8],[.8,2.145,1.90,.135,1.75,1.8],[1.5,2.32,1.74,.31,1.75,1.85],[2.4,2.49,1.59,.49,1.8,2],[3.4,2.64,1.48,.64,1.9,2.3],[4.4,2.75,1.42,.73,2,2.7],[5.4,2.83,1.405,.78,2.1,3.2],[6.6,2.87,1.41,.80,2.1,4.4],[8,2.82,1.45,.79,2.1,6],[10,2.70,1.49,.78,2.1,7],[12,2.56,1.52,.78,2.1,7],[14,2.42,1.58,.82,2.1,7],[17.2,2.25,1.72,.90,2.1,7]]);
const WL=curve([[NOSE0,2.02],[2.4,2.05],[5,WY],[17.2,WY]]),EDG=curve([[6.75,.80],[8.8,2.2],[9.2,2.25],[16,2.25],[17.2,2.16]],true),wide=d=>d<6.75?FB(d)[2]:max(FB(d)[2],EDG(d)[0]);
const TH=curve([[6.6,0],[7.6,.16],[9,.33],[11,.40],[13,.38],[17.2,.24]]),HUMP=curve([[9.4,0],[11,.07],[13,.15],[15,.25],[17.2,.33]]);
const edgeT=d=>d<6.75?0:max(mix(0,.055,min(1,(d-6.75)/.3)),thick(WING,2.25,d));
const topY=(d,z)=>{const[t,,w,n]=FB(d),y=WL(d)[0],r=abs(z)/w,F=r<1?y+(t-y)*(1-r**n)**(1/n):y-(r-1)*1.5;if(d<6.6)return F;const E=wide(d),P=WY+edgeT(d)+TH(d)[0]*(1-min(1,abs(z)/E)**2.2)+HUMP(d)[0]*Math.exp(-(((abs(z)-1.47)/.62)**4)),k=.34*ss(6.6,8.6,d)+1e-4,h=max(0,k-abs(F-P))/k;return max(F,P)+h*h*k*.25*ss(E,E-.4,abs(z))};
const topZ=(d,v)=>{const w=FB(d)[2],A=mix(H,1.0,ss(6.4,8.2,d));return v<1?w*sin(v*A)/sin(A):mix(w,wide(d),v-1)},top=(d,v)=>{const z=topZ(d,v);return V(X(d),topY(d,z),z)},topAt=(d,z)=>V(X(d),topY(d,z),z),vAt=(d,z)=>{let a=0,b=2;for(let i=0;i<30;i++){const m=(a+b)/2;topZ(d,m)<z?a=m:b=m}return a};
const belY=(d,z)=>{const[,k,w,,n]=FB(d),y=WL(d)[0],r=min(1,abs(z)/w);return y-(y-k)*(1-r**n)**(1/n)};
// v 0 to .5 is the flat strip that holds the doors, .5 to 1 the rounded side
const strip=d=>min(FB(d)[2]*.6,mix(.29,.47,ss(7.5,7.85,d))),bel=(d,v)=>{const w=FB(d)[2],i=strip(d),z=v<.5?v*2*i:i+(w-i)*sin((v-.5)*2*H);return V(X(d),belY(d,z),z)};
const under=(d,t)=>V(X(d),WY-edgeT(d),mix(FB(d)[2],wide(d),t));
// engine pods: rounded boxes at the intakes that turn into cylinders at the nozzles
const PO=curve([ // d, middle z, middle y, half width, half height, squareness
  [7,1.42,1.50,.64,.505,5],[9.5,1.42,1.50,.64,.505,5],[11.5,1.42,1.53,.65,.51,4.4],[13.5,1.43,1.62,.66,.54,3.4],[15.3,1.45,1.77,.66,.60,2.6],[17.2,1.47,1.93,.64,.64,2]]),pw=(x,e)=>sign(x)*abs(x)**e;
const pod=(d,a)=>{const[zc,yc,w,h,n]=PO(d);return V(X(d),yc+h*pw(cos(a),2/n),zc+w*pw(sin(a),2/n))},LIPD=(z,y)=>7.4+(z-.8)*.98+(1.95-y)*.72;
const podS=(u,a)=>{const p=pod(8,a),d=mix(LIPD(p.z,p.y),17.2,u);return pod(d,a)},ductP=(a,k=1)=>[1.445+.572*k*pw(sin(a),.4),1.505+.442*k*pw(cos(a),.4)];
// the fairing under each wing root that holds the side weapon bay and, behind it, the main wheel
const GL=curve([[8.6,2.02,2.16,2.24,2.03],[8.95,1.78,2.36,2.46,2.03],[9.25,1.63,2.50,2.75,2.03],[9.7,1.585,2.55,2.98,2.01],[10.6,1.555,2.58,3.10,1.93],[11.9,1.48,2.74,3.24,1.915],[12.3,1.375,3.0,3.38,1.915],[14.25,1.375,3.0,3.36,1.97],[14.9,1.60,2.7,3.02,2.0],[15.6,1.92,2.3,2.45,2.03]]);
const glove=(d,t)=>{const[y,zk,zo,yo]=GL(d);return t<1?V(X(d),y-.015*sin(t*PI),mix(2.0,zk,t)):V(X(d),mix(y,yo,t-1)-.02*sin((t-1)*PI),mix(zk,zo,t-1))};
const HOLEX=[3.55,5.55],VC=.42,NWELL=[5.25,7.45],BAYS=[[7.9,12.3],[12.5,16.9]],SBAY=[9.3,12.3,.45,1.55],GWELL=[12.36,14.2,.07,1.9],NOZ=[1.47,1.93];

// ---------- other thin surfaces
const CANT=26*PI/180,FIN={le:h=>14.98+h*.95,te:h=>17.62+h*.14,half:h=>mix(.10,.028,h/2.31),place:(h,d,q)=>V(X(d),2.52+h*cos(CANT)-q*sin(CANT),1.98+h*sin(CANT)+q*cos(CANT))},FT=2.302;
const STAB={le:z=>15.60+(z-2.36)*1.11,te:z=>z<3.0?18.45+(z-2.36)*1.05:19.12+(z-3.0)*.13,half:z=>mix(.085,.024,(z-2.36)/3.04),place:(z,d,q)=>V(X(d),2.03+q,z)};
const LEV={le:z=>5.12+(z-.78)*2.28,hinge:z=>6.74+(z-.78)*1.46,te:z=>2*LEV.hinge(z)-LEV.le(z),half:()=>.056,place:(z,d,q)=>V(X(d),WY+q,z)};
const FL={le:[2.55,6.55],flap:[2.36,4.55],ail:[4.58,6.45]},hLE=z=>WING.le(z)+mix(.85,.52,(z-2.55)/4),hTE=z=>WING.te(z)-mix(1.35,.52,(z-2.36)/4.1);
const VS=[0,.004,.014,.035,.075,.14,.24,.38,.54,.70,.85,.95,1];
// part of a surface between two lines a(h) and z(h) that run along it. round: a rounded front that turns inside its slot
function foil(b,S,hs,a,z,mat,{round,vs=VS,tip,o}={}){const f=s=>(h,v)=>{const A=a(h),d=mix(A,z(h),v),r=thick(S,h,A+.001),k=round&&d-A<r?sqrt(max(0,1-(1-(d-A)/r)**2)):1,e=tip!==undefined&&h>tip-.05?.4+.6*sqrt(max(0,(tip-h)/.05)):1;return S.place(h,d,s*max(.002,thick(S,h,d)*k*e))};return slab(b,f(1),f(-1),hs,vs,mat,o)}
const onFoil=(S,s,out=0)=>(h,d)=>S.place(h,d,s*(thick(S,h,d)+out));
const STUD={...DARK,r:.5};
// a row of n flush fasteners from [u,v] to [u,v] on a sheet, facing away from a point inside
function studs(b,f,p,q,n,I,r=.0085){I=V(...I);for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5,u=mix(p[0],q[0],t),v=mix(p[1],q[1],t),c=f(u,v),e=.004,N=f(u+e,v).sub(f(u-e,v)).cross(f(u,v+e).sub(f(u,v-e))).normalize();if(N.dot(c.clone().sub(I))<0)N.negate();const a=V(1,0,0).addScaledVector(N,-N.x).normalize(),k=N.clone().cross(a);c.addScaledVector(N,.0065);
  const h=[...Array(6).keys()].map(j=>c.clone().addScaledVector(a,cos(j*PI/3)*r).addScaledVector(k,sin(j*PI/3)*r));if(h[1].clone().sub(h[0]).cross(h[2].clone().sub(h[0])).dot(N)<0)h.reverse();b.fan(h,h.map(()=>N),STUD,.5)}}

function body(b){
  const I=[0,2.0,0],ds=steps(NOSE0,17.2,104,.55,.7,6.75,8.8,...HOLEX),inn=(d,r)=>d>r[0]&&d<r[1];
  sides(b,()=>{
    sheet(b,top,ds,[...steps(0,1,16,VC),...steps(1,2,14).slice(1)],(d,v)=>v<VC&&inn(d,HOLEX)?null:d<2.05?GRY2:GRY,{face:I});
    sheet(b,bel,steps(NOSE0,17.2,84,.55,.7,...NWELL,...BAYS[0],...BAYS[1]),[0,.25,.5,...steps(.5,1,9).slice(1)],(d,v)=>v<.5&&(inn(d,NWELL)||BAYS.some(r=>inn(d,r)))?null:d<2.05?GRY2:GRY,{face:I});
    sheet(b,under,steps(6.75,17.2,50,8.8),steps(0,1,4),GRY,{face:[X(12),4,1]});
    sheet(b,(d,t)=>V(X(d),WY+edgeT(d)*mix(1,-1,t),wide(d)),steps(6.75,17.2,40,8.8),[0,1],EDGE,{face:[X(12),2,0]});
    // pods, open at the front for the intakes
    const as=steps(0,2*PI,56);sheet(b,podS,steps(0,1,34),as,(u,a)=>podS(u,a).y>2.07?null:GRY,{back:(u,a)=>{const p=podS(u,a),c=PO(10.05-p.x);return V(p.x,c[1],c[0])}});
    const gx=steps(8.6,15.6,36,SBAY[0],SBAY[1],GWELL[0],GWELL[1]);
    sheet(b,glove,gx,steps(0,1,8,SBAY[2],GWELL[2]),(d,t)=>inn(d,SBAY)&&t>SBAY[2]||inn(d,GWELL)&&t>GWELL[2]?null:GRY,{face:[X(12),3,2.3]});sheet(b,(d,t)=>glove(d,1+t*.999999),gx,steps(0,1,8,SBAY[3]-1,GWELL[3]-1),(d,t)=>inn(d,SBAY)&&t<SBAY[3]-1||inn(d,GWELL)&&t<GWELL[3]-1?null:GRY,{face:[X(12),2.4,1.6]});
    for(const[a,z]of[[8.65,9.28],[12.31,12.35],[14.22,15.5]])tubeOn(b,d=>glove(d,1),a,z,6,.009,EDGE);
    tubeOn(b,d=>bel(d,1),1.2,6.6,16,.007,EDGE);
  });
  // the back, closed round the two nozzle openings
  const d=17.2,out=[...steps(0,1,8).map(v=>top(d,v*.999)),...steps(1,2,14).slice(1).map(v=>top(d,v)),under(d,1)].map(p=>[p.z,p.y]);for(const a of steps(.2,2*PI-.2,64)){const p=pod(d,a);if(a<PI?p.z>1.47&&p.y<2.02:p.y<1.74)out.push([p.z,p.y])}out.push([.88,1.76],[0,1.72]);
  const pts=out.map(p=>new THREE.Vector2(...p)),h=[...Array(40).keys()].map(i=>new THREE.Vector2(NOZ[0]+.575*cos(-i/40*2*PI),NOZ[1]+.575*sin(-i/40*2*PI))),all=[...pts,...h],n=V(-1,0,0);
  sides(b,()=>{for(const t of THREE.ShapeUtils.triangulateShape(pts,[h])){const q=t.map(i=>V(X(d),all[i].y,all[i].x));if(q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).x>0)q.reverse();b.tri(q,[n,n,n],PAN,0)}});
}
function intakes(b){sides(b,()=>{
  const as=steps(0,2*PI,56),I=(a,k=1,d=0)=>{const[z,y]=ductP(a,k);return V(X(LIPD(z,y)+.035+d),y,z)},O=a=>{const p=pod(8,a);return V(X(LIPD(p.z,p.y)),p.y,p.z)};
  sheet(b,(t,a)=>{const p=O(a).lerp(I(a),t);p.x+=.02*sin(t*PI);return p},[0,.5,1],as,EDGE,{face:[X(11),1.5,1.44]});
  sheet(b,(u,a)=>{const p=I(a),k=1-.16*u;p.x=mix(p.x,X(10.9),u);p.y=1.505+(p.y-1.505)*k+.17*ss(0,1,u);p.z=1.445+(p.z-1.445)*k;return p},[0,.03,.1,.2,.34,.5,.7,1],as,u=>u>.6?HOLE:u>.3?DARK:u>.12?GRY2:GRY,{toward:[X(9.4),1.55,1.44]});
  const q=as.slice(0,-1).map(a=>{const[z,y]=ductP(a,.84);return V(X(10.88),y+.17,z)}),n=V(1,0,0);if(q[1].clone().sub(q[0]).cross(q[9].clone().sub(q[0])).x<0)q.reverse();b.fan(q,q.map(()=>n),HOLE,0);
  // the slot that bleeds slow air away between the forebody and the intake, and the ramp's perforated strip
  b.loft([[X(7.80),1.52,.765],[X(7.42),2.02,.765],[X(9.2),2.02,.80],[X(9.2),1.54,.80]],[[X(7.88),1.52,.85],[X(7.50),2.02,.85],[X(9.2),2.02,.85],[X(9.2),1.54,.85]],.004,DARK);
  for(let i=0;i<4;i++)b.box(X(7.75+i*.13),1.9-i*.02,.872,.05,.12,.008,.002,HOLE);
  // bypass louvres under the pod
  const f=(d,a)=>pod(d,a),J=[X(10),1.5,1.42];for(const d of[10.3,10.75])panel(b,f,[d,d+.34],[PI-.75,PI+.75],J,PAN,{h:.005,nu:2,nv:6});for(let i=0;i<8;i++)seam(b,f,[[10.33+i*.094,PI-.66],[10.33+i*.094,PI+.66]],J,HOLE,{h:.0075,w:.03});
})}

function wings(b){sides(b,s=>{
  const W=WING,one=(z0,z1,a,z,o)=>foil(b,W,steps(z0,z1,max(1,Math.round((z1-z0)/.35))),a,z,GRY,o),a=z=>hLE(z)+.014,c=z=>hTE(z)-.014;
  one(1.9,2.36,z=>W.le(max(z,2.25)),z=>W.te(max(z,2.25)));one(2.36,2.54,W.le,c);one(2.54,4.55,a,c);one(4.55,4.58,a,W.te);one(4.58,6.46,a,c);one(6.46,6.56,a,W.te);one(6.56,7.05,W.le,W.te,{tip:7.05});
  const I=[X(12.5),2.05,3.4];
  for(const q of[1,-1]){const f=onFoil(W,q);seam(b,f,[[2.75,10.35],[2.75,14.55]],I,LINE);seam(b,f,[[2.75,10.6],[6.3,13.95]],I,LINE);seam(b,f,[[2.75,13.2],[6.3,14.25]],I,LINE);seam(b,f,[[4.4,12.1],[4.4,13.95]],I,LINE);seam(b,f,[[3.55,11.3],[3.55,14.25]],I,LINE,{w:.008});
    studs(b,f,[2.79,10.5],[2.79,14.5],38,I);studs(b,f,[2.8,13.25],[6.2,14.25],30,I);studs(b,f,[4.44,12.25],[4.44,13.9],16,I);studs(b,f,[2.7,10.02],[6.4,13.94],48,I)}
  const up=onFoil(W,1);for(const[z,d]of[[3.15,11.8],[3.15,13.7],[4.0,12.9],[5.2,13.75]])panel(b,(u,v)=>up(v,u),[d-.15,d+.15],[z-.13,z+.13],I,GRY2,{h:.004,back:.002,nu:2,nv:2,jag:[2,.05]});
  // actuator fairings under the wing, position light on the tip
  for(const[z,l,r]of[[4.565,1.3,.085],[3.25,1.35,.095],[6.3,.8,.055]]){const d=hTE(z);b.at(X(d-.2),W.place(z,d,-thick(W,z,d-.1)).y-.012,z,0,0,.02,[1,.8,1]).lathe([[-l*.6,0],[-l*.58,r*.25],[-l*.3,r*.8],[0,r],[l*.25,r*.85],[l*.5,r*.35],[l*.6,0]],18,GRY).pop()}
  b.at(X(14.35),W.place(7.03,14.4,0).y,7.0,0,0,0,[1,.5,.36]).lathe([[-.15,0],[-.11,.045],[0,.06],[.11,.045],[.15,0]],14,s>0?{...OLV,r:.2}:RED).pop();
  // fixed inner strip beside the movable extension
  tubeOn(b,d=>V(X(d),WY,wide(d)),8.8,9.2,3,.05,GRY)})}

function tail(b){
  sides(b,()=>{
    // fin pylon with the cooling scoop in its nose
    const g=(d,yi,yo,y1,w0,w1,z)=>[[X(d),yi,z-w0],[X(d),yo,z+w0],[X(d),y1,z+w1+.05],[X(d),y1,z-w1+.05]],A=g(14.05,2.30,2.30,2.66,.19,.105,1.93),B=g(15.1,2.36,2.26,2.72,.24,.13,1.93),C=g(16.9,2.47,2.20,2.72,.21,.115,1.95),D=g(17.9,2.50,2.36,2.63,.08,.045,1.97);b.loft(A,B,.02,GRY);b.loft(B,C,.02,GRY);b.loft(C,D,.02,GRY);
    b.loft(g(14.045,2.40,2.40,2.63,.12,.08,1.935),g(14.06,2.40,2.40,2.63,.12,.08,1.935),.002,HOLE);b.box(X(14.035),2.50,1.955,.012,.012,.22,.002,GUNM);
    for(let i=0;i<4;i++)b.box(X(17.05+i*.13),2.50-i*.012,2.075-i*.022,.05,.13,.10,.004,DARK);
    // booms that carry the tailplanes
    const sec=[[14.8,2.09,2.26,2.0,2.15],[16.2,2.09,2.335,1.89,2.20],[17.4,2.125,2.335,1.91,2.17],[18.3,2.20,2.325,1.99,2.09]],q=([d,z0,z1,y0,y1])=>[[X(d),y0,z0],[X(d),y0+.02,z1],[X(d),y1-.02,z1],[X(d),y1,z0]];for(let i=0;i<3;i++)b.loft(q(sec[i]),q(sec[i+1]),.012,GRY);
    across(b,X(17.2),2.03,2.30,b=>b.lathe([[0,.12],[.045,.115],[.05,0]],24,GRY2))});
  // the long flat sting between the engines, with the jammer at its tip and the brake parachute box on top
  const c=(d,z,y0,y1)=>[[X(d),y0+.05,-z],[X(d),y0,-z*.7],[X(d),y0,z*.7],[X(d),y0+.05,z],[X(d),y1-.05,z],[X(d),y1,z*.7],[X(d),y1,-z*.7],[X(d),y1-.05,-z]],R=[[16.4,.70,1.74,2.40],[17.4,.58,1.79,2.375],[18.6,.40,1.88,2.31],[19.55,.24,1.96,2.23]];for(let i=0;i<3;i++)b.loft(c(...R[i]),c(...R[i+1]),.018,GRY);b.loft(c(19.55,.235,1.965,2.225),c(20.0,.13,2.02,2.17),.014,GRY2);b.loft(c(20.0,.12,2.03,2.16),c(20.1,.07,2.06,2.13),.01,DARK);
  b.loft([[X(17.5),2.375,-.22],[X(17.5),2.375,.22],[X(18.9),2.29,.15],[X(18.9),2.29,-.15]],[[X(17.56),2.395,-.20],[X(17.56),2.395,.20],[X(18.84),2.313,.135],[X(18.84),2.313,-.135]],.006,GRY2);
  sides(b,()=>{for(const d of[17.7,18.3,18.9]){const z=mix(.58,.24,(d-17.4)/2.15);b.box(X(d),2.09,z+.008,.30,.14,.03,.006,PAN)}b.at(X(19.6),2.10,.245).lathe([[-.05,.03],[.03,.03],[.05,.018],[.052,0]],12,GLASS).pop()});
  b.at(X(19.2),1.90,0).cyl(-.7,.5,.035,DARK,12).pop()}

function ducts(b){sides(b,()=>{b.at(X(17.2),NOZ[1],NOZ[0]);b.lathe([[-.05,.60],[.0,.60]],40,HOT);b.lathe([[-.02,.575],[-.03,.56],[.5,.52],[1.0,.50]].reverse(),40,HOT);b.lathe([[1.0,0],[1.0,.52]],40,HOLE);b.lathe([[.45,0],[.55,.10],[.9,.17],[1.0,.17]],24,STEEL);for(let i=0;i<20;i++)b.at(0,0,0,i/20*2*PI,0,0).box(.93,.33,0,.05,.30,.018,.004,STEEL).pop();for(const r of[.26,.40])b.geo(new THREE.TorusGeometry(r,.014,6,36).rotateY(H).translate(.82,0,0),STEEL);b.pop()})}

function details(b){
  const I=[X(8),1.9,0],J=[X(10),1.9,1.2],N=[X(4),2.0,0];
  sides(b,()=>{
    // radome joint, then panel lines, some of them zigzag to match the wing edges
    seam(b,top,[[2.05,0],[2.18,.5],[2.05,.98]],N,LINE,{w:.016,range:[.5,17,0,1]});seam(b,bel,[[2.05,1],[2.18,.6],[2.05,0]],N,LINE,{w:.016,range:[.5,17,0,1]});studs(b,top,[2.10,.08],[2.10,.9],10,N);
    const Z=pts=>pts.map(([d,z])=>[d,vAt(d,z)]);const L=(pts,o)=>seam(b,top,Z(pts),J,LINE,{range:[.5,17.2,0,2],...o});
    L([[7.6,.02],[7.75,.5],[7.6,1.1]]);L([[9.2,.02],[9.4,.8],[9.2,1.5],[9.4,2.2]]);L([[11.2,.02],[11.4,.75],[11.2,1.45],[11.4,2.2]]);L([[13.2,.02],[13.4,.7],[13.2,1.45],[13.4,2.2]]);L([[15.2,.02],[15.4,.7],[15.2,1.45],[15.4,1.78]]);L([[9.3,.75],[17.0,.80]]);L([[9.5,2.1],[14.0,2.1]]);L([[6.6,.35],[9.2,.35]],{w:.008});
    for(const[a,c]of[[[9.32,.79],[16.9,.84]],[[9.55,2.06],[13.95,2.06]]])studs(b,topAt,a,c,60,J);for(const d of[9.23,11.23,13.23,15.23])studs(b,topAt,[d+.02,.1],[d+.14,.62],7,J);
    for(const[d0,d1,z0,z1,n]of[[9.8,10.8,1.1,1.8,3],[11.8,12.8,1.05,1.85,3],[13.8,14.9,1.1,1.65,3],[15.6,16.7,1.15,1.65,3],[10.0,10.7,.15,.55,2],[13.7,14.5,.12,.5,2]]){panel(b,topAt,[d0,d1],[z0,z1],J,GRY,{h:.005,jag:[n,.06],nv:6,nu:6});for(const z of[z0+.04,z1-.04])studs(b,topAt,[d0+.04,z],[d1-.04,z],10,J)}
    // cooling grilles over the engines and behind the canopy
    for(const[d0,z0,z1,k]of[[12.95,1.15,1.7,7],[7.95,.12,.42,6]]){panel(b,topAt,[d0-.03,d0+k*.045+.01],[z0-.03,z1+.03],J,PAN,{h:.005,nv:5});for(let i=0;i<k;i++)seam(b,topAt,[[d0+i*.045,z0],[d0+i*.045,z1]],J,HOLE,{h:.008,w:.022})}
    // side radar panel on the cheek, service hatches, formation strips
    panel(b,bel,[2.5,3.35],[.74,.96],N,GRY2,{h:.005,jag:[2,.05],nv:4});panel(b,bel,[4.5,5.1],[.70,.92],N,GRY,{jag:[2,.05],nv:4});for(const v of[.73,.89])studs(b,bel,[4.54,v],[5.06,v],8,N);for(const v of[.77,.93])studs(b,bel,[2.55,v],[3.3,v],10,N);
    panel(b,top,[3.0,3.45],[.88,.95],N,WHT,{h:.005,nu:6,nv:1,bevel:.004});panel(b,top,[5.9,6.35],[.80,.86],N,WHT,{h:.005,nu:5,nv:1,bevel:.004});
    // air data probe and ice detector under the windscreen
    const q=bel(2.75,.68);b.at(q.x,q.y,q.z,0,-.35,0);b.lathe([[-.10,.024],[.03,.020],[.17,.009],[.18,.004],[.18,0]],10,STEEL);b.box(-.05,0,-.03,.09,.022,.07,.006,GRY2);b.pop();
    // missile warning windows, and flare doors on the pylon side
    const w=top(6.55,.62);b.at(w.x,w.y,w.z,.8,0,-.05).lathe([[-.10,.075],[.0,.075],[.03,.05]],18,GRY2).lathe([[.028,.052],[.045,.035],[.05,0]],16,GLASS).pop();
    // pod underside: long access doors with bolts, seams
    const P=[X(13),1.7,1.43];panel(b,pod,[11.8,13.3],[PI-.8,PI+.8],P,GRY,{h:.006,jag:[3,.07],nv:8});panel(b,pod,[13.7,15.4],[PI-.9,PI+.9],P,GRY,{h:.006,jag:[3,.07],nv:8});panel(b,pod,[15.7,16.8],[PI-1.0,PI+1.0],P,GRY2,{h:.006,jag:[3,.07],nv:8});
    for(const[a,c,k]of[[11.85,13.25,.74],[13.75,15.35,.84],[15.75,16.75,.94]])for(const o of[-k,k])studs(b,pod,[a,PI+o],[c,PI+o],14,P);for(const d of[9.7,11.6,13.5,15.55])seam(b,pod,[[d,1.75],[d+.08,PI],[d,2*PI-1.75]],P,LINE);
    for(const d of[14.3,14.9])for(const o of[-.3,.3])panel(b,pod,[d-.09,d+.09],[PI+o-.14,PI+o+.14],P,HOLE,{h:.010,nu:2,nv:2});
    panel(b,pod,[17.0,17.19],[1.7,2*PI-1.7],P,HOT,{h:.006,nu:2,nv:20});
    // under the shoulder in front of the intake
    seam(b,glove,[[14.2,.5],[15.2,.5]],[X(14),2.2,2.3],LINE);
    // side gun: only the right one is real, but both sides carry the same blister outline
    seam(b,top,[[6.7,.75],[7.5,.75]],N,LINE,{w:.008})});
  // nose probe
  b.at(X(NOSE0),2.02,0).lathe([[-.05,.022],[.0,.017],[.10,.012],[.30,.011],[.33,.008],[.42,.006],[.42,0]],14,STEEL).pop();
  // infrared ball on a low collar ahead of the windscreen, to the right
  const e=topAt(2.98,.20);b.at(e.x,e.y-.02,e.z,.18,0,-.17);b.at(0,0,0,0,0,H).lathe([[-.10,.17],[.0,.165],[.045,.145],[.05,.13]],28,GRY2).pop();b.at(0,.085,0).geo(new THREE.SphereGeometry(.132,28,18),DARK).pop();b.at(.055,.105,0,0,0,.20).lathe([[.03,.088],[.078,.080],[.082,.066]],24,STEEL).lathe([[.080,.068],[.093,.04],[.096,0]],24,OPT).pop();for(let i=0;i<8;i++){const a=i/8*2*PI;b.at(cos(a)*.152,.035,sin(a)*.152).post(0,0,0,.009,.010,STEEL,6,.002).pop()}b.pop();
  // jammer dome behind the canopy, aerials, beacons
  {const p=topAt(7.35,0);b.at(p.x,p.y-.03,0,0,0,H).lathe([[-.02,.17],[.03,.165],[.06,.13]],26,GRY2).lathe([[.055,.125],[.12,.10],[.16,.05],[.17,0]],24,GLASS).pop();const y=topY(9.6,0);b.prism([[X(9.35),y-.03],[X(9.55),y+.17],[X(9.72),y+.17],[X(9.80),y-.03]],-.012,.012,.004,GRY2);const k=topY(11.0,0);b.at(X(11.0),k-.02,0,0,0,H).lathe([[0,.07],[.03,.065],[.06,.045],[.075,0]],16,RED).pop()}
  for(const[d,h]of[[7.68,.13],[12.40,.11]]){const y=belY(d,0);b.prism([[X(d)+.08,y+.02],[X(d)+.0,y-h],[X(d)-.07,y-h],[X(d)-.08,y+.02]],-.010,.010,.004,GRY2)}
  // 30 mm gun beside the right wing-root extension: blister, blast plate, barrel
  const G=GUN;b.loft([[X(6.42),G[1]-.13,G[2]-.16],[X(6.42),G[1]-.10,G[2]+.04],[X(8.3),G[1]-.08,G[2]+.10],[X(8.3),G[1]-.08,G[2]-.24]],[[X(6.50),G[1]+.055,G[2]-.10],[X(6.50),G[1]+.045,G[2]+.035],[X(7.7),G[1]+.10,G[2]+.03],[X(7.7),G[1]+.13,G[2]-.14]],.016,GRY);
  b.loft([[X(6.415),G[1]-.075,G[2]-.075],[X(6.415),G[1]-.075,G[2]+.034],[X(6.45),G[1]+.045,G[2]+.034],[X(6.45),G[1]+.045,G[2]-.075]],[[X(6.55),G[1]-.075,G[2]-.075],[X(6.55),G[1]-.075,G[2]+.034],[X(6.58),G[1]+.045,G[2]+.034],[X(6.58),G[1]+.045,G[2]-.075]],.008,GUNM);b.at(X(6.5),G[1]-.01,G[2]-.015).lathe([[.0,.034],[.16,.034],[.165,.030],[.165,.018],[.0,.017]],18,GUNM).lathe([[.02,.018],[.021,0]].reverse(),16,HOLE).pop()}
const GUN=[X(6.33),2.40,.80];

function wells(b){ // insides of the weapon bays and wheel wells, in pale paint, with frames, pipes and launchers
  const box=(d0,d1,prof,n=6,m=PALE)=>{const P=d=>prof(d),k=P(d0).length,c=P((d0+d1)/2).reduce((s,p)=>[s[0]+p[0]/k,s[1]+p[1]/k],[0,0]);for(let i=0;i<k-2+(prof.open?1:0);i++)sheet(b,(d,t)=>{const p=P(d),a=p[i],e=p[i+1];return V(X(d),mix(a[1],e[1],t),mix(a[0],e[0],t))},steps(d0,d1,n),[0,1],m,{toward:[X((d0+d1)/2),c[1]-.02,c[0]]});
    for(const[d,s]of[[d0,-1],[d1,1]]){const q=P(d).map(p=>V(X(d),p[1],p[0])),nn=V(s,0,0);for(const t of THREE.ShapeUtils.triangulateShape(q.map(p=>new THREE.Vector2(p.z,p.y)),[])){const f=t.map(i=>q[i]);if(f[1].clone().sub(f[0]).cross(f[2].clone().sub(f[0])).x*s<0)f.reverse();b.tri(f,[nn,nn,nn],m,0)}}};
  sides(b,()=>{
    for(const[a,c]of BAYS){box(a,c,d=>[[.47,belY(d,.47)+.002],[.47,2.16],[0,2.16],[0,belY(d,0)+.002]],4);for(let i=0;i<6;i++)b.box(X(a+.35+i*.74),2.12,.24,.035,.08,.46,.006,PALE);for(const z of[.09,.42])b.tube([[X(a+.1),2.09,z],[X((a+c)/2),2.07,z],[X(c-.1),2.09,z]],.014,STEEL,6,8);
      const m=(a+c)/2;b.box(X(m),2.0,.235,2.3,.09,.09,.012,DARK);for(const o of[-.7,.55]){b.box(X(m+o),1.94,.235,.16,.10,.06,.008,STEEL);b.box(X(m+o),2.06,.235,.30,.08,.16,.01,GUNM)}}
    box(...NWELL,d=>[[.29,belY(d,.29)+.002],[.29,d<5.7?1.93:2.2],[0,d<5.7?1.93:2.2],[0,belY(d,0)+.002]],8);b.tube([[X(5.4),1.7,.27],[X(6.2),1.9,.27],[X(7.3),1.7,.27]],.010,STEEL,6,8);
    const g=(r,t0,t1)=>{const f=d=>{const a=glove(d,t0),z=glove(d,t1);return[[a.z,a.y+.002],[a.z,1.88],[z.z,1.88],[z.z,min(1.878,z.y+.002)],...(t1>1?[[glove(d,1).z,glove(d,1).y+.002]]:[])]};f.cut=1;return f};
    for(const[r,t0,t1,n]of[[SBAY,SBAY[2],SBAY[3],8],[GWELL,GWELL[2],GWELL[3],6]]){const f=g(r,t0,t1);sheet(b,(d,t)=>{const p=f(d);return V(X(d),mix(p[0][1],1.88,t),p[0][0])},steps(r[0],r[1],n),[0,1],PALE,{toward:[X((r[0]+r[1])/2),1.7,2.6]});sheet(b,(d,t)=>{const p=f(d);return V(X(d),1.88,mix(p[1][0],p[2][0],t))},steps(r[0],r[1],n),[0,1],PALE,{toward:[X((r[0]+r[1])/2),1.6,2.6]});sheet(b,(d,t)=>{const p=f(d);return V(X(d),mix(p[3][1],1.88,t),p[2][0])},steps(r[0],r[1],n),[0,1],PALE,{toward:[X((r[0]+r[1])/2),1.7,2.6]});
      for(const[d,s]of[[r[0],-1],[r[1],1]]){const q=f(d).map(p=>V(X(d),p[1],p[0])),nn=V(s,0,0);for(const t of THREE.ShapeUtils.triangulateShape(q.map(p=>new THREE.Vector2(p.z,p.y)),[])){const k=t.map(i=>q[i]);if(k[1].clone().sub(k[0]).cross(k[2].clone().sub(k[0])).x*s<0)k.reverse();b.tri(k,[nn,nn,nn],PALE,0)}}}
    b.box(X(10.8),1.865,2.56,2.2,.03,.07,.008,DARK);b.tube([[X(12.5),1.86,2.3],[X(13.3),1.85,2.2],[X(14.0),1.84,2.35]],.014,STEEL,6,8);
    b.at(X(13.92),1.53,2.54).cyl(-.29,.24,.05,STEEL,16).pop()});
  b.at(X(5.5),1.80,-.28,0,-H,0).cyl(0,.56,.042,STEEL,16).pop()}

function cockpit(b){
  const y0=1.95,sill=(d,t)=>{const p=top(d,VC);return V(X(d),mix(p.y,y0,t),mix(p.z,.42,min(1,t*2.5)))};
  sides(b,()=>{sheet(b,sill,steps(...HOLEX,14),[0,.12,.3,.5,1],(d,t)=>t<.12?GUNM:DARK,{toward:[X(4.6),2.35,0]});
    b.box(X(4.62),2.36,.345,1.15,.24,.16,.012,DARK);for(let i=0;i<11;i++)for(const z of[.30,.34,.38])b.box(X(4.14+i*.092),2.486,z,.020,.018,.016,.003,(i*3+z*100|0)%5===1?WHT:STEEL);for(const d of[4.36,4.75,5.05])b.box(X(d),2.484,.342,.012,.010,.14,.002,GUNM)});
  const wall=(d,s)=>{const p=top(d,VC),q=[V(X(d),y0,-.42),V(X(d),y0,.42),V(X(d),p.y,p.z),V(X(d),topY(d,p.z*.5),p.z*.5),V(X(d),topY(d,0),0),V(X(d),topY(d,p.z*.5),-p.z*.5),V(X(d),p.y,-p.z)],n=V(s,0,0);if(q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).x*s<0)q.reverse();b.fan(q,q.map(()=>n),DARK,0)};wall(HOLEX[0],-1);wall(HOLEX[1],1);b.box(X(4.6),y0-.005,0,2.0,.03,.84,.004,DARK);
  // glareshield, then the panel: two very large screens side by side, a strip of keys under them and a small standby screen between
  const gs=(d,t)=>V(X(d),2.745-.11*t*t+.03*min(1,(d-3.55)/.4),t*topZ(d,VC)*.93);slab(b,gs,(d,t)=>gs(d,t).add(V(0,-.030,0)),steps(3.55,4.06,6),steps(-1,1,12),STRAP,{under:DARK});
  b.loft([[X(3.93),2.70,-.38],[X(3.93),2.70,.38],[X(4.10),2.02,.36],[X(4.10),2.02,-.36]],[[X(3.98),2.70,-.38],[X(3.98),2.70,.38],[X(4.16),2.02,.36],[X(4.16),2.02,-.36]],.006,DARK);
  const scr=(y,z,h,w,n)=>{const x=X(3.99+(2.70-y)*.26);b.at(x-.010,y,z,0,0,-.25);b.box(0,0,0,.030,h+.045,w+.04,.006,GUNM);b.box(-.0165,0,0,.004,h,w,.002,GLASS);for(let i=0;i<n;i++)for(const q of[-1,1])b.box(-.017,q*(h/2+.012),(i-(n-1)/2)*w/n,.008,.011,.018,.002,STEEL);b.pop()};
  scr(2.50,-.178,.235,.295,7);scr(2.50,.178,.235,.295,7);scr(2.22,0,.13,.17,4);{b.at(X(4.095),2.315,0,0,0,-.25);for(let i=0;i<14;i++)b.box(-.012,0,-.30+i*.046,.012,.026,.032,.004,i%5===2?STEEL:GUNM);b.pop()}
  for(const z of[-.24,.24])for(const y of[2.14,2.21]){const x=X(4.03+(2.70-y)*.26);b.at(x-.006,y,z,0,0,-.25);for(let i=0;i<4;i++)b.box(-.004,0,-.05+i*.034,.014,.022,.018,.003,STEEL);b.pop()}
  // wide head-up display: projector, slim posts, thin top edge
  b.loft([[X(3.62),2.775,-.13],[X(3.62),2.775,.13],[X(3.98),2.76,.14],[X(3.98),2.76,-.14]],[[X(3.67),2.825,-.11],[X(3.67),2.825,.11],[X(3.94),2.838,.122],[X(3.94),2.838,-.122]],.012,GUNM);b.box(X(3.80),2.836,0,.17,.008,.19,.002,GLASS);
  sides(b,()=>{beam(b,[X(3.92),2.79,.135],[X(3.85),2.87,.165],.020,.028,GUNM,[1,0,0],.004);beam(b,[X(3.85),2.87,.165],[X(3.83),2.965,.150],.010,.018,GUNM,[1,0,0],.003)});b.tube([[X(3.83),2.965,-.150],[X(3.826),2.979,-.08],[X(3.824),2.984,0],[X(3.826),2.979,.08],[X(3.83),2.965,.150]],.0055,GUNM,6,14);
  // centre stick, throttles on the left, pedals
  b.at(X(4.38),1.97,0,0,0,.10);b.post(0,0,0,.055,.05,RUB,18).post(0,.05,0,.018,.30,STEEL,12).box(0,.40,0,.045,.15,.046,.016,DARK).box(.018,.47,0,.040,.04,.05,.008,GUNM).box(-.012,.486,.012,.014,.016,.014,.002,RED);b.pop();
  b.at(X(4.46),2.49,-.345);b.box(0,.012,0,.36,.02,.10,.006,GUNM);for(const z of[-.022,.022])b.at(.02,0,z,0,0,-.25).box(0,.07,0,.022,.13,.018,.005,STEEL).box(0,.145,0,.09,.045,.040,.014,DARK).pop();b.pop();
  sides(b,()=>{b.box(X(4.02),2.10,.17,.05,.12,.12,.01,STEEL);beam(b,[X(4.0),2.05,.17],[X(4.25),1.97,.17],.03,.03,GUNM)});
  // K-36 type seat: pan, back, wide headrest with its two telescopic rails, straps, red handle
  const S=4.86;b.box(X(S-.06),2.18,0,.46,.12,.44,.04,OLV);b.box(X(S-.04),2.07,0,.54,.14,.50,.02,DARK);sides(b,()=>{b.box(X(S-.04),2.22,.235,.50,.18,.035,.012,GUNM);beam(b,[X(S+.24),1.98,.17],[X(S+.50),3.02,.17],.05,.07,STEEL,[0,0,1]);b.at(X(S+.46),2.92,.21,0,0,.24).lathe([[-.0,0],[0,.05],[.26,.05],[.27,0]].map(([a,r])=>[a,r]),14,GUNM).pop();b.box(X(S+.15),2.52,.075,.02,.50,.045,.004,STRAP);b.tube([[X(S-.27),2.25,.07],[X(S-.30),2.33,.05],[X(S-.30),2.34,0]],.011,RED,6,8)});
  b.at(X(S+.24),2.50,0,0,0,.24).box(0,0,0,.10,.64,.40,.035,OLV).box(-.09,.04,0,.10,.84,.46,.02,DARK).pop();b.at(X(S+.37),2.94,0,0,0,.24).box(0,0,0,.10,.19,.30,.035,OLV).box(-.10,0,0,.14,.24,.44,.03,GUNM).pop();
  b.box(X(5.48),2.62,0,.14,.05,.74,.01,DARK);b.box(X(5.46),2.70,-.2,.12,.12,.22,.015,GUNM);b.tube([[X(5.4),2.68,.05],[X(5.46),2.78,.1],[X(5.52),2.70,.2]],.012,STRAP,6,10)}

// ---------- canopy: a fixed windscreen, a heavy frame bow, then the part that opens
const SILLZ=curve([[3.02,.012],[3.25,.27],[3.55,.42],[4.2,.51],[5.0,.52],[5.6,.44],[6.15,.27],[6.5,.012]]),CROWN=curve([[3.02,2.585],[3.25,2.735],[3.6,2.945],[4.1,3.125],[4.6,3.235],[5.0,3.255],[5.6,3.155],[6.15,2.99],[6.5,2.88]]);
const bubble=(d,a,o=0)=>{const z=SILLZ(d)[0],s=topY(d,z),y=CROWN(d)[0],c=cos(a),q=sin(a),e=z*(abs(q)**.94)*sign(q)*(1+.05*sin(2*abs(a))),r=1-o;return V(X(d),(s-.012)+(y-s+.012)*max(0,c)**.92*r,e*r)};
const FRAME=1.33,BOW=[4.08,4.13,4.18],WS=[3.02,3.06,3.12,3.2,...steps(3.3,4.08,8)],CD=[4.18,...steps(4.3,5.9,16)],CB=[5.9,6.0,6.1,6.2,6.3,6.4,6.46,6.5],CI=[X(4.7),2.6,0],FAT=-.022;
const rails=(b,ds)=>sides(b,()=>{slab(b,(d,a)=>bubble(d,a,FAT),(d,a)=>bubble(d,a,.06),ds,steps(FRAME,H,3),GRY,{under:DARK});studs(b,(d,a)=>bubble(d,a,FAT),[ds[2]+.1,1.44],[ds.at(-1)-.06,1.44],Math.round((ds.at(-1)-ds[2])*11),CI)}),hoop=(b,a,z,o=FAT,m=GRY)=>slab(b,(d,q)=>bubble(d,q,o),(d,q)=>bubble(d,q,.034),[a,z],steps(-H,H,40),m,{under:DARK});
function screen(b){rails(b,WS);hoop(b,BOW[0]-.035,BOW[1]-.006);studs(b,(d,a)=>bubble(d,a,FAT),[4.085,-1.2],[4.085,1.2],20,CI,.007)}
function canopy(b){rails(b,[...CD,...CB.slice(1)]);hoop(b,BOW[1]+.006,BOW[2]+.035);studs(b,(d,a)=>bubble(d,a,FAT),[4.175,-1.2],[4.175,1.2],20,CI,.007);slab(b,(d,a)=>bubble(d,a,FAT),(d,a)=>bubble(d,a,.07),CB,steps(-H,H,30),GRY,{under:DARK});
  // mirrors on the bow, locking hooks along the rail
  sides(b,()=>{b.at(X(4.25),3.005,.245,0,.25,.1).box(0,0,0,.02,.06,.13,.006,GUNM).box(-.012,0,0,.004,.048,.115,.002,GLASS).pop();for(const d of[4.5,5.0,5.5]){const p=bubble(d,H,.09);b.box(p.x,p.y-.005,p.z,.06,.05,.02,.004,STEEL)}})}
const glassA=b=>slab(b,(d,a)=>bubble(d,a),(d,a)=>bubble(d,a,.022),WS,steps(-FRAME-.02,FRAME+.02,26),GLASS),glassB=b=>slab(b,(d,a)=>bubble(d,a),(d,a)=>bubble(d,a,.022),CD,steps(-FRAME-.02,FRAME+.02,26),GLASS);

// ---------- control surfaces, each drawn in place
const ln=(b,S,list)=>{for(const q of[1,-1])for(const[p,I,o]of list)seam(b,onFoil(S,q),p,I,LINE,o)};
const stab=b=>{foil(b,STAB,[2.365,2.6,3.0,3.4,3.8,4.2,4.6,5.0,5.3,5.36,5.39,5.4],STAB.le,STAB.te,GRY,{tip:5.4});const I=STAB.place(3.6,18,0).toArray();ln(b,STAB,[[[[2.5,16.3],[5.15,18.95]],I],[[[2.7,16.5],[2.7,18.65]],I,{w:.008}],[[[2.5,18.35],[3.05,18.9],[5.1,19.15]],I],[[[3.8,17.65],[3.8,18.98]],I,{w:.008}]]);for(const q of[1,-1])studs(b,onFoil(STAB,q),[2.6,16.45],[5.05,18.92],34,I);across(b,X(17.2),2.03,2.28,b=>b.cyl(0,.14,.075,STEEL,20))};
const fin=b=>{foil(b,FIN,[.24,.5,.9,1.3,1.7,2.1,2.24,2.27,2.29,FT],FIN.le,FIN.te,GRY,{tip:FT});const I=FIN.place(1.2,16.6,0).toArray();ln(b,FIN,[[[[.35,15.6],[2.05,17.15]],I],[[[.35,17.35],[2.05,17.62]],I],[[[2.05,17.0],[2.05,17.9]],I],[[[1.15,16.35],[1.15,17.5]],I,{w:.008}]]);for(const q of[1,-1])studs(b,onFoil(FIN,q),[.4,15.72],[2.0,17.18],22,I);
  for(const q of[1,-1])panel(b,(u,v)=>onFoil(FIN,q)(v,FIN.le(v)+u),[.30,.36],[1.25,1.85],I,WHT,{h:.005,nu:1,nv:4,bevel:.004});const p=FIN.place(.02,16.5,0);b.at(p.x,p.y,p.z,CANT,0,0).post(0,-.05,0,.085,.28,STEEL,20).pop()};
const surf=(r,list)=>b=>{foil(b,WING,steps(r[0],r[1],5),hTE,WING.te,GRY,{round:1});ln(b,WING,list.map(p=>[p,[X(15),2.0,(r[0]+r[1])/2],{w:.008}]))},flaperon=surf(FL.flap,[[[2.6,15.1],[4.45,15.0]],[[3.4,14.75],[3.4,15.6]]]),aileron=surf(FL.ail,[[[4.7,14.95],[6.3,14.72]],[[5.5,14.6],[5.5,15.1]]]);
const slat=b=>{foil(b,WING,steps(...FL.le,10),WING.le,hLE,GRY2);for(let i=1;i<5;i++)for(const q of[1,-1]){const z=mix(...FL.le,i/5);seam(b,onFoil(WING,q),[[z,WING.le(z)+.03],[z-.12,hLE(z-.12)-.02]],[X(11),2.03,4],LINE,{w:.008})}};
const levcon=b=>{foil(b,LEV,steps(.80,2.2,8),LEV.le,z=>LEV.hinge(z)-.012,GRY);const I=LEV.place(1.4,7.4,0).toArray();ln(b,LEV,[[[[.95,6.0],[2.1,8.3]],I],[[[1.35,6.62],[1.35,7.5]],I,{w:.008}],[[[.98,6.85],[2.05,8.42]],I]]);for(const q of[1,-1]){studs(b,onFoil(LEV,q),[1.0,6.15],[2.05,8.26],24,I);studs(b,onFoil(LEV,q),[1.0,6.94],[2.02,8.43],20,I)}};
// round nozzle: overlapping petals with a saw-tooth back edge
const nozzle=b=>{b.push(new THREE.Matrix4().makeTranslation(X(17.2),NOZ[1],NOZ[0]));const n=16,R=curve([[0,.595],[.35,.612],[.75,.60],[1.3,.535],[1.95,.445]]),r=curve([[0,.565],[.4,.57],[.9,.50],[1.4,.44],[1.95,.425]]);
  for(let i=0;i<n;i++){const a0=i/n*2*PI,w=2*PI/n,P=(k,o)=>(t,u)=>{const L=1.72+.23*(1-abs(t*2-1)),s=.08+u*(L-.08),q=k(s)[0]+o*(1-(t*2-1)**2)*.6,f=q*cos(w/2)/cos((t-.5)*w)*.35+q*.65,a=a0+t*w;return V(-s,cos(a)*f,sin(a)*f)},m=i%2?HOT:{...STEEL,r:.66,m:.5};
    slab(b,P(R,.018),P(r,0),[0,.25,.5,.75,1],[0,.12,.25,.4,.55,.7,.85,1],m,{under:DARK,rim:STEEL});
    // seal strip over each joint, link rod and bolts
    const e=(s,h)=>{const q=R(s)[0]+h;return[-s,cos(a0)*q,sin(a0)*q]};beam(b,e(.12,.008),e(.75,.010),.05,.022,GUNM,[0,cos(a0),sin(a0)],.004);beam(b,e(.75,.010),e(1.68,.004),.036,.018,GUNM,[0,cos(a0),sin(a0)],.004);
    for(const u of[.32,.62])seam(b,P(R,.018),[[.12,u],[.5,u+.05],[.88,u]],[-1,0,0],DARK,{w:.014,h:.004,range:[0,1,0,1]})}
  b.lathe([[-.10,.575],[-.10,.622],[.0,.632],[.05,.625],[.055,.57]],48,HOT);b.lathe([[-.34,.619],[-.33,.634],[-.29,.634],[-.28,.619]],48,STEEL);b.pop()};

// ---------- doors. Drawn shut, lying on the skin they cover
const ribs=(b,f,u0,u1,v0,v1,n,up)=>{for(let i=0;i<n;i++){const u=mix(u0,u1,(i+.5)/n),a=f(u,v0),z=f(u,v1),d=z.clone().sub(a).normalize(),y=d.clone().cross(V(1,0,0)).normalize();if(y.y<0)y.negate();a.addScaledVector(y,.036);z.addScaledVector(y,.036);beam(b,a.lerp(z,.06).toArray(),z.clone().lerp(a,.06).toArray(),.045,.024,PALE,y.toArray(),.004)}};
const doorBay=k=>b=>{panel(b,bel,BAYS[k],[.004,.503],[X(10),2.6,0],GRY,{h:.007,back:.022,jag:[2,.08],nu:14,nv:4,liner:PALE});ribs(b,bel,BAYS[k][0]+.15,BAYS[k][1]-.15,.03,.47,9);seam(b,(d,v)=>bel(d,v).add(V(0,-.007,0)),[[BAYS[k][0]+.12,.25],[BAYS[k][1]-.12,.25]],[X(10),2.6,0],LINE,{w:.008});studs(b,(d,v)=>bel(d,v).add(V(0,-.006,0)),[BAYS[k][0]+.1,.44],[BAYS[k][1]-.1,.44],36,[X(10),2.6,0])};
const doorSide=b=>{const f=(d,t)=>glove(d,t);panel(b,f,SBAY.slice(0,2),[SBAY[2]-.01,1.0],[X(10.8),2.2,2.6],GRY,{h:.007,back:.016,nu:12,nv:3,liner:PALE});panel(b,f,SBAY.slice(0,2),[1.000001,SBAY[3]+.01],[X(10.8),2.0,2.3],GRY,{h:.007,back:.016,nu:12,nv:3,liner:PALE});tubeOn(b,d=>glove(d,1),SBAY[0]+.02,SBAY[1]-.02,10,.012,EDGE);studs(b,(d,t)=>glove(d,t).add(V(0,-.006,.002)),[9.4,1.45],[12.2,1.45],24,[X(10.8),2.0,2.3])};
const doorNose=b=>{panel(b,bel,NWELL,[.006,.503],[X(6),2.4,0],GRY,{h:.007,back:.020,jag:[1,.06],nu:10,nv:2,liner:PALE});ribs(b,bel,5.4,7.3,.05,.46,6)};
const doorOut=b=>{panel(b,glove,GWELL.slice(0,2),[1.000001,GWELL[3]+.01],[X(13),2.0,2.3],GRY,{h:.007,back:.020,nu:8,nv:3,liner:PALE});ribs(b,(d,t)=>glove(d,t),12.45,14.0,1.1,1.8,4)},doorIn=b=>{panel(b,glove,GWELL.slice(0,2),[GWELL[2]-.01,1.0],[X(13),2.2,2.5],GRY,{h:.007,back:.020,nu:8,nv:3,liner:PALE});ribs(b,glove,12.45,14.0,.14,.93,5);tubeOn(b,d=>glove(d,1),GWELL[0]+.02,GWELL[1]-.02,5,.010,EDGE)};

// ---------- landing gear
const MG={p:[X(13.92),1.53,2.54],w:[X(13.92),.48,2.74],r:.48,t:.26},NG={p:[X(5.5),1.80,0],w:[X(5.52),.31,.16],r:.31};
function mainLeg(b){const[x,y,z]=MG.p,wy=MG.w[1],k=t=>[x,mix(y,wy+.06,t),mix(z,z+.035,t)];
  b.at(x,y,z).cyl(-.17,.17,.078,PALE,20,.012).pop();b.bar(k(.02),k(.62),.080,PALE,20);b.bar(k(.5),k(1),.056,STEEL,18);b.at(...k(.62),0,0,H).cyl(-.03,.03,.092,GUNM,20,.006).pop();b.box(x,wy+.02,z+.045,.16,.19,.11,.03,PALE);
  across(b,x,wy,z,b=>{b.cyl(.02,.33,.042,STEEL,18);b.lathe([[.085,0],[.085,.18],[.10,.20],[.135,.20],[.15,.18],[.15,0]],28,GUNM)});for(let i=0;i<8;i++){const a=i/8*2*PI;across(b,x+cos(a)*.16,wy+sin(a)*.16,z+.062,b=>b.cyl(0,.03,.020,STEEL,8,.003))}
  // braces fore and aft, torque links, brake lines
  for(const s of[-1,1])beam(b,[x+s*.17,y-.02,z],[x+s*.05,y-.50,z+.015],.05,.06,PALE);beam(b,[x-.08,y-.55,z+.02],[x-.21,y-.70,z+.02],.06,.028,STEEL,[1,0,0]);beam(b,[x-.21,y-.70,z+.02],[x-.07,y-.86,z+.03],.06,.028,STEEL,[1,0,0]);
  b.tube([[x+.09,y-.08,z+.04],[x+.11,y-.4,z+.05],[x+.12,y-.7,z+.05],[x+.10,y-.92,z+.08]],.009,RUB,6,14);b.tube([[x+.085,y-.1,z-.01],[x+.09,y-.5,z],[x+.08,y-.85,z+.03]],.007,STEEL,5,10);b.box(x+.02,y-.35,z-.075,.10,.12,.012,.003,STEEL)}
function noseLeg(b){const[x,y]=NG.p,[wx,wy]=NG.w,k=t=>[mix(x,wx,t),mix(y,wy,t),0];
  b.at(x,y,-.20,0,-H,0).cyl(0,.40,.058,PALE,18).pop();b.bar(k(0),k(.60),.064,PALE,20);b.bar(k(.5),k(1.0),.046,STEEL,16);b.at(...k(.58),0,0,H).cyl(-.05,.05,.082,GUNM,18,.006).pop();b.at(...k(1)).post(0,-.07,0,.070,.15,PALE,18,.01).pop();across(b,wx,wy,-.25,b=>b.cyl(0,.50,.028,STEEL,14));
  // steering box, torque links, side braces, two lamps, wide mudguard behind the twin wheels
  b.box(x-.075,1.0,0,.10,.12,.19,.02,GUNM);beam(b,[wx-.05,.88,0],[wx-.20,.72,0],.06,.024,STEEL,[1,0,0]);beam(b,[wx-.20,.72,0],[wx-.05,.46,0],.06,.024,STEEL,[1,0,0]);sides(b,()=>{beam(b,[x,y,.16],[wx+.0,1.12,.05],.036,.046,PALE,[1,0,0]);b.at(wx+.11,1.12,.10).lathe([[-.07,.02],[-.05,.05],[.02,.062],[.035,.062],[.035,.052]],20,GUNM).lathe([[.028,.054],[.034,0]],20,WHT).pop()});b.box(wx+.07,1.12,0,.05,.05,.17,.008,GUNM);
  slab(b,(a,z)=>V(wx-cos(a)*.345,wy+sin(a)*.345,z),(a,z)=>V(wx-cos(a)*.333,wy+sin(a)*.333,z),steps(-.15,1.15,10),[-.24,-.08,.08,.24],GUNM);sides(b,()=>beam(b,[wx-.02,wy+.12,.035],[wx-.23,wy+.24,.05],.02,.025,STEEL));
  b.tube([[x-.07,y-.05,.05],[wx-.08,1.2,.065],[wx-.09,.8,.06],[wx-.05,.42,.04]],.007,RUB,5,12)}
function wheel(b){const[x,y,z]=MG.w,r=MG.r,h=MG.t/2;b.at(x,y,z,0,-H,0);b.lathe([[-h*.60,r*.54],[-h*.94,r*.64],[-h,r*.78],[-h*.86,r*.91],[-h*.62,r*.975],[-h*.56,r*.955],[-h*.50,r*.985],[-h*.22,r],[-h*.18,r*.975],[-h*.12,r],[h*.12,r],[h*.18,r*.975],[h*.22,r],[h*.50,r*.985],[h*.56,r*.955],[h*.62,r*.975],[h*.86,r*.91],[h,r*.78],[h*.94,r*.64],[h*.60,r*.54]],52,RUB);const G={...PAINT.russia.main,p:0};
  b.lathe([[-h*.55,0],[-h*.55,r*.36],[-h*.70,r*.50],[-h*.74,r*.56],[h*.74,r*.56],[h*.70,r*.50],[h*.42,r*.44],[h*.30,r*.36],[h*.34,r*.18],[h*.78,r*.15],[h*.82,r*.12],[h*.82,0]],44,G);for(let i=0;i<10;i++){const a=i/10*2*PI;b.at(h*.30,cos(a)*r*.27,sin(a)*r*.27).lathe([[0,r*.05],[.012,r*.05],[.014,r*.04],[.004,r*.035]],12,GUNM).lathe([[.005,r*.037],[.006,0]],10,HOLE).pop();b.at(h*.46,cos(a+.3)*r*.42,sin(a+.3)*r*.42).cyl(0,.020,r*.030,STEEL,6,.003).pop()}b.pop()}

// ---------- missiles, hung on their launchers
const M1=[X(10.1),1.80,.235];
function longShot(b){b.at(...M1);const r=.10;b.lathe([[-1.85,0],[-1.85,.072],[-1.83,.092],[-1.76,r],[1.08,r],[1.09,r+.002],[1.12,r+.002],[1.13,r],[1.36,r*.96],[1.56,r*.78],[1.72,r*.50],[1.82,r*.20],[1.85,0]],26,MISS,[HOLE,DARK,DARK,,STEEL,STEEL,STEEL]);for(const x of[-1.1,-.3,.45])b.at(x,0,0).lathe([[-.014,r],[-.012,r+.0025],[.012,r+.0025],[.014,r]],26,x<-1?BRASS:STEEL).pop();
  for(let i=0;i<4;i++){b.at(0,0,0,PI/4+i*H,0,0);b.prism([[.30,.09],[.12,.175],[-.62,.175],[-.66,.09]],-.004,.004,.0015,GUNM);b.prism([[-1.42,.09],[-1.55,.205],[-1.74,.205],[-1.76,.09]],-.006,.006,.0015,GUNM);b.pop()}for(const x of[.7,-.55])b.box(x,.115,0,.08,.05,.04,.006,STEEL);b.pop()}
function shortShot(b){b.at(X(10.81),1.735,2.55);const r=.085;b.lathe([[-1.46,0],[-1.46,.062],[-1.43,r],[1.12,r],[1.26,r*.92],[1.36,r*.70],[1.42,r*.44],[1.46,0]],22,MISS,[HOLE,DARK,,DARK,DARK,GLASS,GLASS]);for(const x of[.95,.55,-.4])b.at(x,0,0).lathe([[-.012,r],[-.010,r+.002],[.010,r+.002],[.012,r]],22,x>.9?BRASS:STEEL).pop();
  for(let i=0;i<4;i++){b.at(0,0,0,PI/4+i*H,0,0);b.prism([[1.20,.07],[1.16,.125],[1.11,.125],[1.09,.07]],-.003,.003,.001,GUNM);b.prism([[1.02,.075],[.92,.145],[.82,.145],[.80,.075]],-.003,.003,.001,GUNM);b.prism([[-1.02,.075],[-1.14,.15],[-1.42,.15],[-1.42,.075]],-.004,.004,.001,GUNM);b.pop()}for(const x of[-.3,.5])b.box(x,.10,0,.10,.05,.035,.005,STEEL);b.pop()}

// ---------- two-tone green: darker patches with soft edges over the main green, the same on both sides. Undersides stay plain
const PATCH=[[4.6,.7,1.5,.45],[8.6,.4,1.25,.95],[11.3,2.6,1.7,1.0],[13.1,.3,1.5,.95],[14.2,5.4,1.0,1.1],[16.3,1.5,1.3,.8],[18.4,4.0,.95,.9]],FINS=[[16.9,3.9,1.0,.75]];
const coat=b=>{const g=GRY.c,k=GRY2.c;for(let i=0;i<b.p.length/3;i++){if(b.a[i*4+3]!==GRY.p||[0,1,2].some(j=>abs(b.c[i*3+j]-g[j])>1e-4)||b.n[i*3+1]<-.45)continue;
  const d=10.05-b.p[i*3],y=b.p[i*3+1],z=abs(b.p[i*3+2]),f=d>14.6&&y>2.74&&z>1.9,w=f?y:z,q=.20*sin(d*2.1+w*1.9)+.17*sin(w*3.7-d*1.6+1.3)+.08*sin(d*5.3+w*2.2);let t=0;
  for(const[pd,pw,rd,rw]of f?FINS:PATCH){const r=sqrt(((d-pd)/rd)**2+((w-pw)/rw)**2)+q,e=max(0,min(1,(1.12-r)/.24));t=max(t,e*e*(3-2*e))}
  for(let j=0;j<3;j++)b.c[i*3+j]=mix(g[j],k[j],t)}return b};
export function build(){
  const mat=skinMat(meta,[GRY,GRY2,PAN]),root=new THREE.Group(),geo=f=>{const b=new Builder();f(b);return coat(b).geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},moving=[];
  const hull=mesh(geo(b=>{body(b);intakes(b);wings(b);tail(b);ducts(b);details(b);wells(b);screen(b)}),'fuselage'),pit=mesh(geo(cockpit),'cockpit');root.add(hull,pit);
  // hinge(shape, name, pivot, axis, limits, moves): a right-hand part and its mirror image share one shape. Its vertices stay at their true height.
  // On the left the axis is turned over as well, so the same angle does the same job on both sides; moves can differ through a function of the side
  const hinge=(g,name,p,ax,limits,moves,{both=true,parent=root}={})=>(both?[1,-1]:[1]).map(s=>{const G=new THREE.Group(),m=mesh(g,name+(both?s>0?'_right':'_left':'')+'_mesh'),a=V(...ax).normalize();G.name=m.name.slice(0,-5);G.position.set(p[0],p[1],s*p[2]);m.position.set(-p[0],-p[1],-s*p[2]);m.scale.z=s;G.add(m);parent.add(G);
    moving.push({node:G,name:G.name,axis:(s>0?[a.x,a.y,a.z]:[-a.x,-a.y,a.z]).map(v=>+v.toFixed(5)+0),limits,moves:typeof moves==='function'?moves(s):moves});return G});
  const line=(S,h0,h1,d)=>{const a=S.place(h0,d(h0),0),z=S.place(h1,d(h1),0);return[a.toArray(),z.sub(a).toArray()]},two=(lo,hi)=>[[-1,lo],[0,0],[1,hi]];
  // control surfaces: a positive angle takes the back edge down
  hinge(geo(stab),'tailplane',[X(17.2),2.03,2.33],[0,0,1],[-25,25],s=>({pitch:two(20,-20),roll:two(6*s,-6*s)}));
  hinge(geo(fin),'fin',FIN.place(.1,16.5,0).toArray(),[0,cos(CANT),sin(CANT)],[-15,15],s=>({yaw:two(-12*s,12*s)}));
  {const[p,a]=line(WING,...FL.flap,z=>hTE(z)+.06);hinge(geo(flaperon),'flaperon',p,a,[-20,35],s=>({roll:two(14*s,-14*s),pitch:two(6,-4)}))}
  {const[p,a]=line(WING,...FL.ail,z=>hTE(z)+.05);hinge(geo(aileron),'aileron',p,a,[-25,25],s=>({roll:two(22*s,-22*s)}))}
  {const[p,a]=line(WING,...FL.le,z=>hLE(z)-.01);hinge(geo(slat),'leading_edge_flap',p,a,[-30,3],{pitch:[[-1,-4],[0,0],[1,-22]]})}
  {const[p,a]=line(LEV,.8,2.2,LEV.hinge);hinge(geo(levcon),'root_extension',p,a,[-30,10],{pitch:[[-1,8],[0,0],[1,-22]]})}
  hinge(geo(nozzle),'nozzle',[X(17.2),...NOZ],[0,sin(.35),cos(.35)],[-15,15],s=>({pitch:two(13,-13),yaw:two(-7*s,7*s)}));
  // weapon bay doors, hanging straight down when open
  BAYS.forEach((r,k)=>{const d=(r[0]+r[1])/2,a=bel(r[0],.5),z=bel(r[1],.5);hinge(geo(doorBay(k)),['bay_door_front','bay_door_rear'][k],[X(d),(a.y+z.y)/2,.475],a.sub(z).toArray(),[-94,0],{bays:[[0,0],[1,-94]]})});
  {const a=glove(SBAY[0],SBAY[3]),z=glove(SBAY[1],SBAY[3]);hinge(geo(doorSide),'side_bay_door',a.toArray(),a.clone().sub(z).toArray(),[-105,0],{bays:[[0,0],[1,-105]]})}
  // landing gear: the main leg swings forward about one slanted hinge, which also lays its wheel flat. Doors shut after the legs are in
  const ML=hinge(geo(mainLeg),'main_gear',MG.p,[1,-1,-1],[-120,0],{gear:[[0,0],[.75,-120]]}),NL=hinge(geo(noseLeg),'nose_gear',NG.p,[0,0,1],[-90,0],{gear:[[0,0],[.75,-90]]},{both:false})[0],wg=geo(wheel);
  const roll=(name,par,p,w,s,k)=>{const G=new THREE.Group(),m=mesh(wg,name+'_mesh');G.name=name;G.position.set(w[0]-p[0],w[1]-p[1],s*(w[2]-p[2]));m.scale.set(k,k,k*s);m.position.set(-MG.w[0]*k,-MG.w[1]*k,-MG.w[2]*k*s);G.add(m);par.add(G)};
  [1,-1].forEach((s,i)=>{const n=s>0?'_right':'_left';roll('main_wheel'+n,ML[i],MG.p,MG.w,s,1);roll('nose_wheel'+n,NL,NG.p,NG.w,s,NG.r/MG.r)});
  const shut=a=>({gear:[[0,a],[.76,a],[1,0]]});
  {const a=glove(GWELL[0],GWELL[3]),z=glove(GWELL[1],GWELL[3]);hinge(geo(doorOut),'gear_door_outer',a.toArray(),a.clone().sub(z).toArray(),[-62,0],shut(-62));const c=glove(GWELL[0],GWELL[2]),e=glove(GWELL[1],GWELL[2]);hinge(geo(doorIn),'gear_door_inner',c.toArray(),c.clone().sub(e).toArray(),[0,95],shut(95))}
  {const a=bel(NWELL[0],.5),z=bel(NWELL[1],.5);hinge(geo(doorNose),'nose_gear_door',a.toArray(),a.clone().sub(z).toArray(),[-95,0],shut(-95))}
  // the canopy and its glass share a hinge. All the glass hangs in one group, so it can be hidden in first person
  const glazing=new THREE.Group(),cp=[X(6.42),topY(6.42,.1),0],lift={canopy:[[0,0],[1,38]]};glazing.name='glazing';root.add(glazing);hinge(geo(canopy),'canopy',cp,[0,0,1],[0,38],lift,{both:false});hinge(geo(glassB),'canopy_glass',cp,[0,0,1],[0,38],lift,{both:false,parent:glazing});glazing.add(mesh(geo(glassA),'windscreen'));
  // six missiles, each its own part so the game can take them away
  const lg=geo(longShot),sg=geo(shortShot);let n=0;for(const s of[1,-1])for(const[a,z]of BAYS){const m=mesh(lg,'missile_'+(++n));m.position.set(X((a+z)/2)-M1[0],0,s>0?0:-2*M1[2]);root.add(m)}for(const s of[1,-1]){const m=mesh(sg,'side_missile_'+(s>0?'right':'left'));m.scale.z=s;root.add(m)}
  // worn, dull markings, all on one flat shape
  const ink='#b8b08e',plane=new THREE.PlaneGeometry(1,1),text=(t,c=ink)=>(g,w,h)=>{g.fillStyle=c;g.font=`700 ${h*.9}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54)},star=(g,w,h)=>{const p=(R,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-H,r=i%2?R*.382:R;g[i?'lineTo':'moveTo'](w/2+cos(a)*r,h*.53+sin(a)*r)}g.fill()};p(w*.48,'#8f918a');p(w*.39,'#5c1f1a')};
  const mark=(draw,w,h,p,n,t,seed,px=256)=>{const m=decal(draw,w,h,px,seed);m.geometry=plane;m.scale.set(w,h,1);const z=n.clone().normalize(),x=t.clone().addScaledVector(z,-t.dot(z)).normalize();m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z));m.position.copy(p).addScaledVector(z,.009);m.name='marking';root.add(m);return m};
  const flipz=(v,s)=>v.setZ(v.z*s),on=(f,u,v,s,I)=>{const e=.06,c=f(u,v),k=f(u+e,v).sub(f(u-e,v)).cross(f(u,v+e).sub(f(u,v-e))).normalize();if(k.dot(c.clone().sub(I))<0)k.negate();return[flipz(c,s),flipz(k,s)]};
  for(const s of[1,-1]){let[p,k]=on(onFoil(WING,1),4.9,13.35,s,V(X(13),0,4.9));mark(star,.95,.95,p,k,V(0,0,-1),31+s);[p,k]=on(bel,3.95,.80,s,V(X(4),2,0));mark(text('52'),.46,.34,p,k,V(s,0,0),11+s);[p,k]=on(onFoil(WING,1),3.1,14.35,s,V(X(14),0,3));mark(text('НЕ СТАНОВИТЬСЯ'),.62,.062,p,k,V(0,0,1),61+s,512)}
  // the stars on the fins are fixed to the fins, so they turn with them
  for(const m of moving.filter(m=>m.name.startsWith('fin_'))){const s=m.name.endsWith('right')?1:-1,[p,k]=on(onFoil(FIN,1),1.12,16.95,s,FIN.place(1.12,16.95,0));const d=mark(star,.62,.62,p,k,V(s,0,0),41+s);d.position.sub(m.node.position);m.node.add(d)}
  // anchors: the pilot's eye, and where shells leave the gun
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(X(4.62),2.955,0);muzzle.position.set(X(6.31),GUN[1]-.01,GUN[2]-.015);root.add(eye,muzzle);
  setMoving(moving,{});return{root,skin:true,body:hull,glazing,rotors:[],moving,eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
