// F-22A Raptor fighter. x forward, y up, z right, metres. Shapes are given by d, the distance back from the nose tip, as on a drawing; X turns it into x
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {skinMat} from '../../../core/skin.js';
import {curve,steps,sheet,slab,panel,seam,teeth,setMoving} from '../../../core/jet.js';

export const meta={
  id:'f-22-raptor',name:'F-22A Raptor',faction:'usa',kind:'aircraft',
  what:'Fighter jet',place:90,
  versions:['Damaged','Destroyed'], // made in wreck.js
  // published size in metres. A jet has no rotors, so hull and overall are the same length
  size:{hull:18.92,height:5.08,overall:18.92,span:13.56},
  contact:[7.2,1.6],shelter:[0,0],dust:.08,view:{close:15.6,look:2.05,soft:3},
  gunLimits:[-25,40],
  sources:['https://www.jble.af.mil/Portals/46/F-22%20Fact%20Sheet.pdf','https://aerospaceweb.org/aircraft/fighter/f22','https://archive.aoe.vt.edu/mason/Mason_f/F22S05.pdf','https://www.dvidshub.net/image/9081649/f-22-raptor-top-orthographic-view','https://en.wikipedia.org/wiki/F-22'],
  known:['Sources disagree on the height (5.00 to 5.08 m); 5.08 is used','Only the overall sizes, sweep angles and tail span are published. Fuselage sections, panels, bays, gear and cockpit layout are judged from drawings',
    'The grey patches follow the style of the real pattern, not its exact outline','The canopy is dark glass from outside, so the cockpit shows in first person or with the canopy open','Each side weapon bay has one door; the real one has two','The gun port is always open and the refuelling door is fixed shut',
    'Tyres and shock struts do not squash, and the main wheels fold straight out','The intake ducts end in darkness instead of reaching the engines','The head-up display has a frame but no glass or symbols, and the screens are blank','No engine flame, vapour or heat haze yet','The panel lines and rivets of the skin are made up, not the real aircraft\'s panels, and they can jump where the surface turns sharply']
};
const {main:GRY,dark:GRY2,panel:PAN,light:PALER}=PAINT.usaJet,{fitting:DARK,steel:STEEL,rubber:RUB,gunmetal:GUNM,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{PI,sin,cos,abs,sqrt,min,max}=Math,H=PI/2,X=d=>9.46-d,mix=(a,b,t)=>a+(b-a)*t,EDGE=PALER,HOT={...GUNM,r:.62,m:.45},LINE={...PAN,p:.6},MISS={...STEEL,r:.62,m:.15};
const sides=(b,f)=>{for(const s of[1,-1]){b.push(new THREE.Matrix4().makeScale(1,1,s));f(s);b.pop()}};
function beam(b,p,q,w,h,mat,up=[0,1,0],bev=.006){const P=V(...p),Q=V(...q),d=Q.clone().sub(P).normalize(),s=d.clone().cross(V(...up)).normalize().multiplyScalar(w/2),u=s.clone().cross(d).normalize().multiplyScalar(h/2),r=c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,e])=>c.clone().addScaledVector(s,a).addScaledVector(u,e).toArray());return b.loft(r(P),r(Q),bev,mat)}
const across=(b,x,y,z,f)=>{b.at(x,y,z,0,-H,0);f(b);b.pop()};  // turn a lathe so its axis runs to the right

// ---------- fuselage: three points of the upper half section, then the shoulder edge, the lower corner and the keel
const UP=curve([ //  d    top y  | z     y   | chine z, y
  [0,1.925,.004,1.924,.008,1.92],[.4,2.05,.10,2.03,.20,1.95],[1,2.235,.19,2.19,.42,1.985],[1.64,2.42,.25,2.36,.60,2.02],[2.6,2.70,.22,2.655,.735,2.075],[3.5,2.83,.42,2.73,.81,2.115],[4.71,2.95,.45,2.825,.865,2.16],[5.2,3.06,.33,2.97,.92,2.29],
  [5.67,3.13,.36,3.05,.99,2.42],[6.4,3.02,.48,2.93,1.08,2.47],[7.3,2.88,.55,2.80,1.17,2.48],[8.47,2.78,.60,2.73,1.26,2.50],[11,2.70,.65,2.67,1.36,2.50],[13.2,2.66,.65,2.64,1.40,2.50],[15.35,2.60,.60,2.58,1.20,2.47]]);
const SHO=curve([[0,.008,1.92],[4.71,.865,2.16],[5.67,1.90,2.05],[8.47,2.18,2.09],[11,2.25,2.11],[13.2,2.2,2.13],[15.35,2.0,2.14]],true);
const LOW=curve([[5.4,1.27,1.08,1.125],[6.45,1.30,1.06,1.055],[8.47,1.42,1.05,1.045],[11,1.50,1.06,1.05],[12.3,1.50,1.13,1.11],[13.8,1.50,1.40,1.37],[15.35,1.50,1.76,1.73]]);
const FORE=curve([[0,.004,1.918,1.916],[.4,.09,1.84,1.82],[1,.22,1.76,1.70],[1.64,.31,1.66,1.585],[2.6,.38,1.50,1.42],[3.5,.41,1.37,1.305],[4.71,.42,1.245,1.20],[5.67,.42,1.15,1.118],[6.6,.42,1.11,1.09],[7.3,.40,1.14,1.12]]);
const FC2=curve([[4.71,.865,2.16],[5.67,.93,2.19],[7.3,.93,2.20]]),FCH=d=>d<4.71?UP(d).slice(3):FC2(d); // the forebody's own chine carries on inside the shoulders
const top=(d,v)=>{const[y0,z1,y1,zc,yc]=UP(d),[zs,ys]=SHO(d),out=d>4.71,P=[[0,y0],[z1,y1],[zc,yc],out?[zs,ys]:[zc,yc]],i=max(0,min(2,Math.floor(v))),t=v-i,far=min(1,Math.hypot(P[3][0]-zc,P[3][1]-yc)/.5),
  T=[[z1*1.1,0],[(zc)/2,(yc-y0)/2],[mix(zc-z1,(P[3][0]-z1)/2,far),mix(yc-y1,(P[3][1]-y1)/2,far)],[P[3][0]-zc,(P[3][1]-yc)*.8]],a=t*t*t,q=t*t,g=i===2?min(1,Math.hypot(P[3][0]-zc,P[3][1]-yc)/(Math.hypot(...T[2])||1)):1,h=k=>(2*a-3*q+1)*P[i][k]+(a-2*q+t)*g*T[i][k]+(3*q-2*a)*P[i+1][k]+(a-q)*T[i+1][k];return V(X(d),h(1),h(0))};
const foreSide=(d,v)=>{const[a,b]=FCH(d),[z,y]=FORE(d);return V(X(d),mix(b,y,v)-.04*sin(v*PI)*min(1,d),mix(a,z,v)+.035*sin(v*PI)*min(1,d))},foreBelly=(d,w)=>{const[z,y,k]=FORE(d);return V(X(d),mix(k,y,w*w),w*z)};
const side=(d,v)=>{const[a,b]=SHO(d),[z,y]=LOW(d);return V(X(d),mix(b,y,v)-.03*sin(v*PI),mix(a,z,v)+.05*sin(v*PI))},BZ=1.08;
const belly=(d,w)=>{const[z,y,k]=LOW(d),Z=w<1?w*BZ:BZ+(w-1)*(z-BZ);return V(X(d),mix(k,y,(Z/z)**2),Z)};
const topAt=(d,z)=>{let a=0,b=3;for(let i=0;i<30;i++){const m=(a+b)/2;top(d,m).z<z?a=m:b=m}return top(d,a)},vAt=(d,z)=>{let a=0,b=3;for(let i=0;i<30;i++){const m=(a+b)/2;top(d,m).z<z?a=m:b=m}return a};
const HOLEX=[2.80,5.20],LIP={ti:[4.80,2.085,.985],to:[5.69,2.03,1.86],bo:[6.42,1.085,1.285],bi:[5.60,1.12,.50]},MAIN=[6.65,10.90],SIDE=[7.32,10.42,.40,.86],WELL=[10.98,12.12],NOSE=[4.22,5.88],NZ=.22;

// ---------- wings, fins and tails: thin sections given by hinge and edge lines
const th=c=>c<=0?0:c>=1?0:max(0,(1.4845*sqrt(c)-.63*c-1.758*c*c+1.4215*c**3-.518*c**4)*2);
// a surface is le(h), te(h), half thickness at(h) and place(h,d,q), where q is the distance off its middle plane
const WING={le:z=>8.47+(z-2.18)*.8985,te:z=>z<2.97?15.37-(2.97-z)*.87:z<5.88?15.37-(z-2.97)*.299:14.50-(z-5.88)*.867,half:z=>mix(.20,.036,(z-2.18)/4.6),place:(z,d,q)=>V(X(d),2.085-max(0,z-2.18)*.0568+q,z)};
const CANT=28*PI/180,FIN={le:h=>13.0+h*.535,te:h=>17.0-h*.436,half:h=>mix(.095,.028,h/2.98),place:(h,d,q)=>V(X(d),2.452+h*cos(CANT)-q*sin(CANT),1.525+h*sin(CANT)+q*cos(CANT))};
const STAB={le:z=>17.02-(4.42-z)*.9,te:z=>z<2.78?18.10+(z-1.95)*1.0:18.93-(z-2.78)*.335,half:z=>mix(.095,.028,(z-1.95)/2.47),place:(z,d,q)=>V(X(d),2.035+q,z)};
const FL={le:[2.50,6.45],flap:[2.32,4.50],ail:[4.53,5.86]},hLE=z=>WING.le(z)+.60,hTE=z=>z<4.515?14.35+(z-2.3)*(13.92-14.35)/2.215:13.92,hRUD=h=>16.02-(h-.30)*.40,RUD=[.30,2.74];
const thick=(S,h,d)=>max(.0035,S.half(h)*th((d-S.le(h))/(S.te(h)-S.le(h))));
const VS=[0,.004,.014,.035,.075,.14,.24,.38,.54,.70,.85,.95,1];
// part of a surface between two lines a(h) and b(h) that run along it. round: a rounded front that turns inside its slot
function foil(b,S,hs,a,z,mat,{round,vs=VS,tip,o}={}){const f=s=>(h,v)=>{const A=a(h),d=mix(A,z(h),v),r=thick(S,h,A+.001),k=round&&d-A<r?sqrt(max(0,1-(1-(d-A)/r)**2)):1,e=tip!==undefined&&h>tip-.05?.4+.6*sqrt(max(0,(tip-h)/.05)):1;return S.place(h,d,s*max(.002,thick(S,h,d)*k*e))};return slab(b,f(1),f(-1),hs,vs,mat,o)}
const onFoil=(S,s,out=.0)=>(h,d)=>S.place(h,d,s*(thick(S,h,d)+out));

// a row of n flush fasteners from [u,v] to [u,v] on a sheet, facing away from a point inside
function studs(b,f,p,q,n,I,r=.0085){for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5,u=mix(p[0],q[0],t),v=mix(p[1],q[1],t),c=f(u,v),e=.004,N=f(u+e,v).sub(f(u-e,v)).cross(f(u,v+e).sub(f(u,v-e))).normalize();if(N.dot(c.clone().sub(I))<0)N.negate();const a=V(1,0,0).addScaledVector(N,-N.x).normalize(),k=N.clone().cross(a);c.addScaledVector(N,.0065);
  const h=[...Array(6).keys()].map(j=>c.clone().addScaledVector(a,cos(j*PI/3)*r).addScaledVector(k,sin(j*PI/3)*r));if(h[1].clone().sub(h[0]).cross(h[2].clone().sub(h[0])).dot(N)<0)h.reverse();b.fan(h,h.map(()=>N),STUD,.5)}}
const STUD={...DARK,r:.5};
function body(){
  const b=new Builder(),I=[0,2.0,0],ds=steps(0,15.35,96,4.71,5.67,8.47,...HOLEX,14.6),vs=steps(0,3,24,1,2);
  sides(b,s=>{
    // upper skin, forebody underside, then the sides and belly behind the intakes, with openings for the cockpit, bays and wheel wells
    sheet(b,top,ds,vs,(d,v)=>v<1&&d>HOLEX[0]&&d<HOLEX[1]?null:d>14.6?PAN:GRY,{face:I});
    sheet(b,foreSide,steps(0,6.62,44),steps(0,1,8),GRY,{face:[X(4),1.8,0]});sheet(b,foreBelly,steps(0,6.62,44,...NOSE),[0,.26,NZ/.42,.78,1],(d,w)=>w<NZ/.42&&d>NOSE[0]&&d<NOSE[1]?null:GRY,{face:I});
    const f1=(u,v)=>side(mix(5.67+v*.78,6.62,u),v),dz=z=>z<.5?5.58+(.5-z):5.58+(z-.5)*1.087;sheet(b,f1,steps(0,1,8),steps(0,1,10),GRY,{face:[X(6),1.6,0]});sheet(b,(u,w)=>belly(mix(min(6.6,dz(belly(6.4,w).z)),6.62,u),w),steps(0,1,6),steps(0,2,16),GRY,{face:I});
    const dd=steps(6.62,15.35,56,...MAIN,SIDE[0],SIDE[1],...WELL);
    sheet(b,side,dd,steps(0,1,12,SIDE[2],SIDE[3]),(d,v)=>d>WELL[0]&&d<WELL[1]||d>SIDE[0]&&d<SIDE[1]&&v>SIDE[2]&&v<SIDE[3]?null:GRY,{face:[X(10),1.6,0]});
    sheet(b,belly,dd,[0,.04/BZ,.28,.5,.76,1,1.5,2],(d,w)=>d>WELL[0]&&d<WELL[1]&&w>1||d>MAIN[0]&&d<MAIN[1]&&w>.04&&w<1?null:GRY,{face:I});
    // worn edges where the sheets meet
    const rim=(f,a,z,n,r=.008)=>b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(steps(a,z,n).map(f)),n*2,r,5),EDGE,1);
    rim(d=>side(d,0),5.70,8.5,10);rim(d=>top(d,2),.03,4.7,16,.006);rim(d=>side(d,1),6.5,10.96,12);rim(d=>side(d,1),12.14,15.33,8);
  });
  cap(b);return b}
// the back of the fuselage, closed round the two nozzle openings
const NOZ={z:[.185,1.115],y:[1.80,2.45],d:15.35};
function cap(b){const d=NOZ.d,pts=[...steps(0,3,18).map(v=>top(d,v)),...steps(0,1,6).slice(1).map(v=>side(d,v)),...steps(2,0,8).slice(1).map(w=>belly(d,w))].map(p=>new THREE.Vector2(p.z,p.y)),h=[[0,0],[0,1],[1,1],[1,0]].map(([i,j])=>new THREE.Vector2(NOZ.z[i],NOZ.y[j])),all=[...pts,...h],n=V(-1,0,0);
  sides(b,()=>{for(const t of THREE.ShapeUtils.triangulateShape(pts,[h])){const q=t.map(i=>V(X(d),all[i].y,all[i].x));if(q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).x>0)q.reverse();b.tri(q,[n,n,n],PAN,0)}})}

function intakes(b){const L=LIP,q=(p,t,o)=>p.map((v,i)=>mix(v,o[i],t));
  sides(b,()=>{
    // lip loop, inset loop, throat and end of the duct, which climbs over the weapon bay as it goes back
    const O=[L.ti,L.to,L.bo,L.bi],A=O.map(([d,y,z])=>V(X(d),y,z)),c=A.reduce((s,p)=>s.addScaledVector(p,.25),V(0,0,0)),lip=A.map(p=>p.clone().lerp(c,.055).add(V(-.05,0,0))),mid=[[6.7,2.10,.92],[6.7,2.04,1.78],[6.75,1.30,1.35],[6.7,1.32,.72]].map(([d,y,z])=>V(X(d),y,z)),end=[[7.75,2.22,.86],[7.75,2.14,1.60],[7.75,1.84,1.52],[7.75,1.84,.86]].map(([d,y,z])=>V(X(d),y,z));
    const ring=(P,Q,m,e)=>{for(let i=0;i<4;i++){const j=(i+1)%4,f=[P[i],P[j],Q[j],Q[i]],n=f[1].clone().sub(f[0]).cross(f[3].clone().sub(f[0])).normalize(),k=P[0].clone().add(P[2]).add(Q[0]).add(Q[2]).multiplyScalar(.25);if(n.dot(k.sub(f[0]))<0){n.negate();f.reverse()}b.fan(f,[n,n,n,n],m,e)}};
    // the outer skin runs to the lip: close the thin front edge, then line the duct
    for(let i=0;i<4;i++){const j=(i+1)%4;beam(b,A[i].toArray(),A[j].toArray(),.030,.030,EDGE,[.3,1,.2],.008)}
    const f=(A,B,C,D)=>(u,v)=>A.clone().lerp(B,u).lerp(D.clone().lerp(C,u),v);
    ring(A,lip,EDGE,1);for(let i=0;i<4;i++){const j=(i+1)%4;sheet(b,(u,v)=>{const g=(P,Q,R,S)=>{const a=P.clone().lerp(Q,min(1,u*2)),z=R.clone().lerp(S,max(0,u*2-1));return u<.5?a:z};return g(lip[i],mid[i],mid[i],end[i]).lerp(g(lip[j],mid[j],mid[j],end[j]),v)},[0,.12,.25,.38,.5,.75,1],[0,.5,1],u=>u>.62?HOLE:u>.35?DARK:GRY2,{toward:mid[0].clone().add(mid[2]).multiplyScalar(.5).toArray()})}
    const n=V(1,0,0);b.fan([end[0],end[1],end[2],end[3]].reverse(),[n,n,n,n],HOLE,0);b.fan(end,[n,n,n,n],HOLE,0);
    // the inner wall stands off the forebody on a dark gap that bleeds away slow air
    const W=[L.ti,[6.9,2.12,.95],[6.9,1.12,.50],L.bi].map(([d,y,z])=>V(X(d),y,z-.015)),wn=W[1].clone().sub(W[0]).cross(W[3].clone().sub(W[0])).normalize();if(wn.z>0)wn.negate();const wq=[W[0],W[1],W[2],W[3]];if(W[1].clone().sub(W[0]).cross(W[3].clone().sub(W[0])).dot(wn)<0)wq.reverse();b.fan(wq,[wn,wn,wn,wn],DARK,0);
    for(let i=0;i<4;i++){const t=.2+i*.2,p=A[0].clone().lerp(A[3],t);b.at(p.x-.35,p.y,p.z-.05).box(0,0,0,.5,.014,.07,.003,DARK).pop()}
    // underside of the shoulder between the forebody and the lip
    const u0=[[4.72,2.155,.86],[5.68,2.045,1.89],[5.80,2.06,1.86],[4.95,2.10,.86]].map(([d,y,z])=>V(X(d),y,z)),dn=V(0,-1,0);b.fan(u0,[dn,dn,dn,dn],GRY2,0);b.fan([...u0].reverse(),[dn,dn,dn,dn],GRY2,0);
    // bleed doors and screens on the shoulders above the ducts
    panel(b,top,[6.02,6.42],[2.22,2.62],[X(6),1.8,.6],DARK,{h:.004,jag:[3,.03],nv:6});panel(b,top,[7.0,7.62],[1.28,1.92],[X(7),1.8,.4],DARK,{h:.005,jag:[4,.04]});for(let i=0;i<9;i++)seam(b,top,[[7.04+i*.066,1.32],[7.04+i*.066,1.88]],[X(7),1.8,.4],PAN,{h:.009,w:.018});
  })}

function wings(b){
  sides(b,s=>{
    const cl=z=>[1.0/14,.2,.4,.6,.8].map(x=>x),W=WING,one=(z0,z1,a,z,o)=>foil(b,W,steps(z0,z1,max(1,Math.round((z1-z0)/.35))),a,z,GRY,o);
    // the wheel well is an opening in the lower face, so the inner panels put grid lines on its edges
    const hole=(z0,z1,a,z)=>{const hs=steps(z0,z1,max(1,Math.round((z1-z0)/.3)),2.0),g=(h,v)=>{const A=a(h),Z=z(h);return v<1?mix(A,WELL[0],v**1.7):v<2?mix(WELL[0],WELL[1],v-1):mix(WELL[1],Z,v-2)},vv=[0,.03,.08,.16,.28,.42,.58,.76,.999999,1,1.33,1.66,1.999999,2,2.3,2.6,2.85,3],f=q=>(h,v)=>W.place(h,g(h,v),q*max(.002,thick(W,h,g(h,v))));slab(b,f(1),f(-1),hs,vv,GRY,{under:(h,v)=>h>2.0&&v>1&&v<2?null:GRY})};
    hole(1.62,2.31,W.le,W.te);hole(2.31,2.49,W.le,z=>hTE(z)-.012);hole(2.49,2.95,z=>hLE(z)+.014,z=>hTE(z)-.012);
    one(2.95,4.50,z=>hLE(z)+.014,z=>hTE(z)-.012);one(4.50,4.53,z=>hLE(z)+.014,W.te);one(4.53,5.87,z=>hLE(z)+.014,z=>hTE(z)-.012);one(5.87,6.46,z=>hLE(z)+.014,W.te);one(6.46,6.78,W.le,W.te,{tip:6.78});
    // panel lines, fuel tank covers and access doors, light strips and position lights
    const up=onFoil(W,1),dn=onFoil(W,-1),I=[X(12),2.08,3],mid=z=>(hLE(z)+hTE(z))/2;
    for(const f of[up,dn]){seam(b,f,[[2.75,10.2],[2.75,14.1]],I,LINE);seam(b,f,[[2.75,10.35],[5.6,12.75],[5.6,13.8]],I,LINE);seam(b,f,[[2.75,13.0],[5.6,13.25]],I,LINE);seam(b,f,[[4.3,11.66],[4.3,13.88]],I,LINE);seam(b,f,[[2.55,9.55],[6.4,13.0]],I,LINE,{w:.008})}
    for(const[z,d]of[[3.3,11.4],[3.3,12.4],[4.9,12.85]])panel(b,(u,v)=>up(v,u),[d-.16,d+.16],[z-.14,z+.14],I,GRY2,{h:.004,back:.002,nu:2,nv:2,jag:[2,.05]});
    panel(b,(u,v)=>up(v,u),[13.42,13.50],[5.05,5.65],I,WHT,{h:.006,nu:1,nv:5,bevel:.004});
    // actuator fairings under the wing
    for(const[z,l,r]of[[4.52,1.15,.085],[2.62,1.0,.10]]){const d=hTE(z);b.at(X(d-.25),W.place(z,d,-thick(W,z,d-.1)).y-.01,z,0,0,.02,[1,.75,1]).lathe([[-l*.62,0],[-l*.6,r*.25],[-l*.3,r*.8],[0,r],[l*.25,r*.85],[l*.5,r*.35],[l*.6,0]],18,GRY).pop()}
    panel(b,(u,v)=>W.place(6.782,u,v),[12.78,13.02],[-.016,.016],[X(12.9),2,6],s>0?GLASS:RED,{h:.010,nu:3,nv:2,bevel:.003});
  })}

function tail(b){
  sides(b,s=>{
    const F=FIN,hs=[-.25,.05,.29],a=[RUD[0]-.012,.9,1.5,2.1,RUD[1]+.012];
    foil(b,F,hs,F.le,F.te,GRY);foil(b,F,a,F.le,h=>hRUD(h)-.012,GRY);foil(b,F,[RUD[1]+.012,2.90,2.94,2.965,2.98],F.le,F.te,GRY,{tip:2.98});
    for(const q of[1,-1]){const f=onFoil(F,q),I=F.place(1.4,15,0).toArray();seam(b,f,[[.05,13.62],[2.72,14.86]],I,LINE);seam(b,f,[[.30,15.3],[2.72,15.05]],I,LINE,{w:.008});seam(b,f,[[2.74,14.52],[2.74,15.0]],I,LINE)
      if(q>0){panel(b,(u,v)=>f(v,F.le(v)+u),[.42,.49],[1.55,2.35],I,WHT,{h:.005,nu:1,nv:4,bevel:.004})}}
    // fin root fairing
    b.loft([[X(13.1),2.40,1.44],[X(13.1),2.40,1.62],[X(16.9),2.26,1.66],[X(16.9),2.26,1.42]],[[X(13.6),2.56,1.55],[X(13.6),2.56,1.61],[X(16.6),2.50,1.61],[X(16.6),2.50,1.55]],.02,GRY);
    // tail booms that carry the tailplanes past the nozzles
    const sec=[[13.7,1.17,2.0,1.90,2.34,1.45],[15.35,1.15,1.95,1.77,2.41,1.55],[16.3,1.145,1.93,1.84,2.36,1.68],[17.3,1.14,1.93,1.90,2.27,1.81]];
    for(let i=0;i<3;i++){const g=([d,z0,z1,y0,y1,zl])=>[[X(d),y0+.05,z0],[X(d),y0,z0+.10],[X(d),y0,zl],[X(d),(y0+y1)/2,z1],[X(d),y1,z1-.12],[X(d),y1,z0+.05]];b.loft(g(sec[i]),g(sec[i+1]),.012,GRY)}
    b.loft([[X(17.3),1.95,1.14],[X(17.3),1.90,1.24],[X(17.3),1.90,1.81],[X(17.3),2.085,1.93],[X(17.3),2.27,1.81],[X(17.3),2.27,1.19]],[[X(17.44),2.05,1.15],[X(17.52),2.02,1.24],[X(17.98),2.02,1.81],[X(18.08),2.07,1.92],[X(17.98),2.12,1.81],[X(17.48),2.12,1.19]],.012,GRY);
    b.box(X(17.05),2.02,1.128,.9,.16,.02,.004,DARK);for(let i=0;i<5;i++)b.box(X(16.75+i*.15),2.02,1.116,.10,.11,.012,.003,PAN);
    // tailplane bearing cover
    across(b,X(16.35),2.035,1.88,b=>b.lathe([[0,.18],[.05,.17],[.055,.0]],28,GRY2));
  });
  // centre beam between the nozzles, with the hook fairing under it
  const c=(d,z,y0,y1)=>[[X(d),y0,-z],[X(d),y0,z],[X(d),y1,z],[X(d),y1,-z]];b.loft(c(14.9,.168,1.78,2.56),c(16.4,.160,1.88,2.40),.02,GRY);b.loft(c(16.4,.160,1.88,2.40),c(17.15,.135,2.00,2.28),.02,GRY);b.loft(c(17.15,.135,2.00,2.28),c(17.43,.02,2.10,2.18),.008,GRY2);
  b.box(X(16.6),1.90,0,1.1,.05,.12,.02,DARK);b.box(X(17.2),2.27,0,.10,.02,.06,.006,WHT)}

function nozzles(b){ // fixed part: jagged heat panels round the exit, duct and turbine face
  const[z0,z1]=NOZ.z,[y0,y1]=NOZ.y,zc=(z0+z1)/2;
  sides(b,()=>{
    // jagged edges line up on both sides of the opening
    const g=(u,z)=>topAt(u,z),bb=(u,z)=>{const p=belly(u,0),q=LOW(u)[0];return belly(u,z<BZ?z/BZ:1+(z-BZ)/(q-BZ))};
    for(const f of[g,bb])panel(b,f,[14.80,15.34],[z0-.01,z1+.01],[X(15),2.1,zc],HOT,{h:.012,jag:[2,.22],nv:8,nu:4,back:.01});
    const R=(d,a,c,e,f)=>[[a,e],[c,e],[c,f],[a,f]].map(([z,y])=>V(X(d),y,z)),wall=(P,Q,m)=>{for(let i=0;i<4;i++){const j=(i+1)%4,q=[P[i],P[j],Q[j],Q[i]],n=q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize();if(n.dot(V(q[0].x,(y0+y1)/2,zc).sub(q[0]))<0){n.negate();q.reverse()}b.fan(q,[n,n,n,n],m,0)}};
    wall(R(15.36,z0,z1,y0,y1),R(14.9,z0+.03,z1-.03,y0+.08,y1-.08),HOT);wall(R(14.9,z0+.03,z1-.03,y0+.08,y1-.08),R(13.6,z0+.05,z1-.05,1.72,2.50),{...HOLE,r:.8});
    b.at(X(13.62),2.11,zc).lathe([[0,0],[0,.45]],36,HOLE).lathe([[-.55,0],[-.42,.10],[-.1,.17],[.0,.18]],24,STEEL);for(let i=0;i<18;i++)b.at(0,0,0,i/18*6.283,0,0).box(-.03,.29,0,.05,.24,.018,.004,STEEL).pop();for(const r of[.24,.36])b.geo(new THREE.TorusGeometry(r,.014,6,36).rotateY(H).translate(-.10,0,0),STEEL);b.pop();
    // side plates of the nozzle
    for(const z of[z0-.004,z1+.004])b.prism([[X(15.3),y0+.02],[X(15.3),y1-.02],[X(16.05),2.30],[X(16.05),1.94]],z-.012,z+.012,.004,HOT);
  })}

function details(b){
  const I=[X(8),1.8,0];
  sides(b,s=>{
    // radome joint, then panel lines that zigzag across the airframe parallel to the wing edges
    seam(b,top,[[1.95,0],[2.12,.6],[1.95,1.25],[2.10,2]],I,LINE,{w:.016,range:[0,15.3,0,3]});seam(b,foreSide,[[2.10,0],[1.95,1]],I,LINE,{w:.016,range:[0,7,0,1]});
    seam(b,top,[[5.95,0],[6.12,1.1],[5.95,2.1],[6.3,3]],I,LINE);seam(b,top,[[7.85,0],[8.0,.9],[7.85,1.7],[8.2,2.9]],I,LINE);seam(b,top,[[9.0,.95],[12.9,.95]],I,LINE);seam(b,top,[[8.0,1.75],[13.4,1.75]],I,LINE);seam(b,top,[[10.4,0],[10.55,.95],[10.4,1.75],[10.6,2.6]],I,LINE);seam(b,top,[[12.7,0],[12.9,.95],[12.7,1.75],[12.95,2.3]],I,LINE);seam(b,top,[[2.3,1.5],[4.7,1.5]],I,LINE,{w:.008});
    // access panels: jagged where radar would see them, calm in between
    for(const[d0,d1,v0,v1,n]of[[9.3,10.2,1.08,1.62,3],[11.0,12.3,.25,.82,3],[13.1,14.2,.35,.95,3],[2.25,2.55,1.35,1.75,2]])panel(b,top,[d0,d1],[v0,v1],I,GRY,{h:.005,jag:[n,.06],nv:6,nu:6});
    for(let k=0;k<4;k++)seam(b,top,Array.from({length:9},(_,i)=>[9.35+k*.24+(i%2)*.06,.12+i*.095]),I,DARK,{w:.014,h:.005});
    panel(b,foreSide,[2.7,3.3],[.30,.72],[X(3),1.8,0],GRY,{jag:[2,.05]});panel(b,foreSide,[3.6,4.3],[.35,.78],[X(4),1.8,0],GRY,{jag:[2,.05]});panel(b,foreSide,[1.2,1.55],[.35,.65],[X(1.4),1.85,0],GRY2,{jag:[1,.04],nv:2});
    seam(b,foreSide,[[2.2,.18],[4.7,.18]],[X(4),1.8,0],LINE,{w:.008});
    // chaff and flare doors, gear bay vents, belly panels
    for(const d of[10.52])panel(b,side,[d,d+.36],[.34,.60],[X(d),1.6,0],PAN,{jag:[2,.04]});panel(b,side,[12.4,13.2],[.35,.85],[X(13),1.7,0],GRY2,{jag:[3,.05]});seam(b,side,[[6.7,.22],[10.9,.22]],[X(9),1.6,0],LINE);seam(b,side,[[12.2,.25],[15.2,.25]],[X(13),1.7,0],LINE);
    panel(b,belly,[12.35,13.2],[.1,.95],[X(13),2,0],GRY2,{jag:[3,.08]});panel(b,belly,[13.45,14.4],[.1,.95],[X(14),2,0],GRY2,{jag:[3,.08]});seam(b,belly,[[12.2,1.3],[14.6,1.3]],[X(13),2,0],LINE);for(const w of[.3,.7])for(const d of[11.35,11.8])panel(b,belly,[d-.11,d+.11],[w-.10,w+.10],[X(12),2,0],HOLE,{h:.003,jag:[1,.10],nv:2,nu:2});
    // air data ports, ice detector, formation strips, warning receivers and landing-light window
    const p=foreSide(1.72,.42);b.at(p.x,p.y,p.z+.005,0,-H+.12,0).lathe([[-.02,.045],[.006,.045],[.012,.030],[.012,0]],18,STEEL).pop();const q=foreSide(2.15,.30);b.at(q.x,q.y,q.z,0,-.25,0);b.lathe([[-.10,.022],[.02,.020],[.14,.009],[.15,.004],[.15,0]],10,STEEL);b.box(-.06,-.005,-.03,.09,.02,.06,.006,GRY2);b.pop();
    panel(b,foreSide,[2.75,3.25],[.09,.16],[X(3),1.8,0],WHT,{h:.005,nu:6,nv:1,bevel:.004});panel(b,side,[9.0,9.5],[.05,.09],[X(9),1.6,0],WHT,{h:.005,nu:3,nv:1,bevel:.004});panel(b,foreSide,[.95,1.15],[.10,.45],[X(1),1.85,0],PAN,{h:.004,nv:3});
    // warning sensors each side of the canopy and on the nose
    const w=top(5.55,1.6);b.at(w.x,w.y,w.z,.6*s*0+.7,0,.1).lathe([[-.07,.05],[.02,.05],[.05,.036],[.052,0]],16,GRY2).lathe([[.053,.030],[.056,0]],14,GLASS).pop();
  });
  // fasteners round the panels a player gets close to
  sides(b,()=>{const N=V(X(4),1.8,0),T=V(X(8),1.6,0);
    for(const[d0,d1,v0,v1]of[[2.7,3.3,.30,.72],[3.6,4.3,.35,.78]])for(const v of[v0+.035,v1-.035])studs(b,foreSide,[d0+.02,v],[d1-.02,v],9,N);
    studs(b,foreSide,[2.06,.05],[1.99,.95],9,N);for(const[d0,d1,v0,v1]of[[9.3,10.2,1.08,1.62],[11,12.3,.25,.82],[13.1,14.2,.35,.95]])for(const v of[v0+.03,v1-.03])studs(b,top,[d0+.03,v],[d1-.03,v],12,T);
    studs(b,top,[2.05,.25],[2.0,1.8],12,N);studs(b,top,[6.06,.15],[6.17,1.05],8,T);studs(b,top,[8.06,1.85],[8.24,2.85],10,T);studs(b,top,[9.0,.99],[12.85,.99],34,T);studs(b,top,[2.4,1.53],[4.68,1.53],24,N);
    studs(b,side,[6.8,.25],[10.85,.25],38,T);studs(b,side,[12.3,.28],[15.1,.28],26,T);for(const v of[.39,.81])studs(b,side,[12.44,v],[13.16,v],8,V(X(12.8),1.7,0));for(const w of[.14,.91])for(const[a,c]of[[12.4,13.15],[13.5,14.35]])studs(b,belly,[a,w],[c,w],9,V(X(13),2.2,0));
    for(const q of[1,-1]){const f=onFoil(WING,q),I=V(X(12),2.05,3.5);studs(b,f,[2.79,10.4],[2.79,14.0],34,I);studs(b,f,[2.8,13.04],[5.55,13.28],26,I);studs(b,f,[4.34,11.8],[4.34,13.8],20,I);studs(b,f,[2.7,9.76],[6.38,13.03],46,I)}
    for(const q of[1,-1]){const f=onFoil(FIN,q),I=FIN.place(1.4,15,0);studs(b,f,[.1,13.72],[2.7,14.93],28,I);}});
  // nose tip, blade antennas under the belly, upper beacon, refuelling door
  b.at(X(0)-.02,1.921,0).lathe([[-.06,.03],[.0,.013],[.018,.004],[.02,0]],14,STEEL).pop();
  for(const[d,h]of[[12.75,.12],[6.35,.10]]){const y=belly(d,0).y;b.prism([[X(d)+.14,y+.02],[X(d)+.02,y-h],[X(d)-.10,y-h],[X(d)-.12,y+.02]],-.010,.010,.004,GRY2)}
  {const y=top(9.9,0).y;b.prism([[X(9.72),y-.03],[X(9.80),y+.045],[X(9.96),y+.045],[X(10.05),y-.03]],-.045,.045,.018,RED)}
  sides(b,()=>panel(b,top,[8.32,8.98],[0,.16],I,PAN,{jag:[1,.08],nv:2,h:.008}));
  // gun port in the right shoulder: raised fairing, dark slot, six barrels just inside
  const G=GUN;b.loft([[X(8.15),G[1]-.10,G[2]-.07],[X(8.15),G[1]-.10,G[2]+.07],[X(10.0),G[1]-.02,G[2]+.16],[X(10.0),G[1]-.02,G[2]-.16]],[[X(8.62),G[1]+.045,G[2]-.06],[X(8.62),G[1]+.045,G[2]+.06],[X(9.6),G[1]+.04,G[2]+.08],[X(9.6),G[1]+.04,G[2]-.08]],.012,GRY);
  b.at(X(8.59),G[1]-.012,G[2],0,0,.0).lathe([[.05,.058],[.075,.058],[.08,.050],[.02,.046]],22,STEEL).lathe([[.03,.047],[.031,0]],20,HOLE);for(let i=0;i<6;i++){const a=i/6*6.283;b.at(.030,cos(a)*.027,sin(a)*.027).lathe([[0,.012],[.035,.012],[.035,.007],[.01,.007]],8,GUNM).pop()}b.pop()}
const GUN=[X(8.45),2.40,1.70];

function bays(b){ // insides of the weapon bays and wheel wells, in the pale paint used there, with frames, pipes and launch rails
  const pale={...WHT,r:.62},box=(d0,d1,prof,m=pale,n=5)=>{const fit=prof.fit||((d,z,y)=>[z,y]),c=prof.reduce((s,p)=>[s[0]+p[0]/prof.length,s[1]+p[1]/prof.length],[0,0]);
    for(let i=0;i<prof.length-1;i++)sheet(b,(d,t)=>{const p=prof[i],q=prof[i+1],[z,y]=fit(d,mix(p[0],q[0],t),mix(p[1],q[1],t));return V(X(d),y,z)},steps(d0,d1,n,...(prof.fit?[7.0,7.55]:[])),[0,1],m,{toward:[X((d0+d1)/2),c[1],c[0]]});
    for(const[d,s]of[[d0,-1],[d1,1]]){const q=[...prof,...(prof.skirt||[])].map(p=>{const[z,y]=fit(d,...p);return V(X(d),y,z)}),n=V(s,0,0);for(const t of THREE.ShapeUtils.triangulateShape(q.map(p=>new THREE.Vector2(p.z,p.y)),[])){const f=t.map(i=>q[i]);if(f[1].clone().sub(f[0]).cross(f[2].clone().sub(f[0])).x*s<0)f.reverse();b.tri(f,[n,n,n],m,0)}}};
  sides(b,()=>{
    const mp=[[.045,1.05],[.045,1.74],[1.0,1.74],[BZ,1.66],[BZ,1.055]];mp.fit=(d,z,y)=>[z,d<7.55?min(y,mix(1.16,1.74,max(0,(d-6.65)/.9))):y];box(...MAIN,mp);
    for(const d of[7.7,8.3,8.9,9.5,10.1,10.6])b.box(X(d),1.70,.56,.035,.07,.98,.006,pale);for(const z of[.12,.98])b.tube([[X(7.6),1.68,z],[X(9),1.66,z],[X(10.8),1.68,z]],.014,STEEL,6,8);
    for(const[z,o]of MSL){b.box(X(9.0+o),1.63,z,1.7,.07,.06,.010,DARK);for(const d of[8.4,9.5])b.box(X(d+o),1.565,z,.10,.08,.05,.006,STEEL)}
    const sp=[[2,1.19],[1.30,1.19],[1.26,1.66],[2.2,1.67]];sp.fit=(d,z,y)=>{let a=0,c=1;for(let i=0;i<24;i++){const m=(a+c)/2;side(d,m).y>y?a=m:c=m}return[min(z,side(d,a).z-.004),y]};box(SIDE[0],SIDE[1],sp,pale,8);b.box(X(8.9),1.62,1.52,2.2,.06,.07,.01,DARK);for(const d of[8.1,8.9,9.7])b.box(X(d),1.64,1.5,.03,.05,.42,.005,pale);
    const wp=[[BZ,1.068],[BZ,2.30],[1.7,2.28],[2.2,2.165],[2.95,2.135],[2.95,1.885]];wp.skirt=[[2.12,1.91],[1.82,1.50],[1.49,1.09]];wp.fit=(d,z,y)=>[z,y<1.3?max(y,belly(d,1+max(0,z-BZ)/(LOW(d)[0]-BZ)).y+.005):y];box(...WELL,wp);for(const d of[11.18,11.9])b.box(X(d),2.0,1.6,.03,.40,.9,.006,pale);b.tube([[X(11.05),1.9,1.15],[X(11.4),2.1,1.14],[X(12.05),2.0,1.16]],.016,STEEL,6,8);
    b.at(X(11.54),1.66,1.18).cyl(-.40,.40,.060,STEEL,16).pop();
    const np=[[0,1.92],[NZ,1.92],[NZ,1]];np.fit=(d,z,y)=>[z,max(y,foreBelly(d,NZ/.42).y+.004)];np.skirt=[[0,1]];box(...NOSE,np,pale,6);b.tube([[X(4.4),1.7,.20],[X(5),1.8,.20],[X(5.8),1.6,.20]],.010,STEEL,6,8)});
  b.at(X(5.62),1.45,-.21,0,-H,0).cyl(0,.42,.045,STEEL,16).pop()}
const MSL=[[.27,-.02],[.565,.16],[.86,-.02]];

function cockpit(b){
  const sill=(d,t)=>{const p=top(d,1),z=mix(p.z,.44,min(1,t*2));return V(X(d),mix(p.y,1.95,t),z)},CB=GUNM;
  sides(b,()=>{sheet(b,sill,steps(...HOLEX,14),[0,.12,.3,.5,1],(d,t)=>t<.12?CB:DARK,{toward:[X(4),2.4,0]});
    // tub, consoles with rows of switches, canopy rail
    const cy=2.50;b.box(X(3.98),cy-.12,.36,1.10,.24,.17,.012,DARK);for(let i=0;i<11;i++)for(const z of[.315,.355,.395])b.box(X(3.52+i*.092),cy+.006,z,.020,.018,.016,.003,(i*3+z*100|0)%5===1?WHT:STEEL);for(const d of[3.75,4.1,4.4])b.box(X(d),cy+.004,.355,.012,.010,.15,.002,GUNM)});
  const wall=(d,s,m)=>{const p=top(d,1),q=[V(X(d),1.95,-.44),V(X(d),1.95,.44),V(X(d),p.y,p.z),V(X(d),top(d,0).y,0),V(X(d),p.y,-p.z)],n=V(s,0,0);if(q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).x*s<0)q.reverse();b.fan(q,q.map(()=>n),m,0)};wall(HOLEX[0],-1,DARK);wall(HOLEX[1],1,DARK);b.box(X(4.05),1.945,0,2.8,.03,.86,.004,DARK);
  // glareshield: a hooded shelf that follows the canopy
  const gs=(d,t)=>{const w=UP(d)[1]+.004;return V(X(d),2.745-.05*t*t+.035*min(1,(d-2.8)/.4),t*w)};slab(b,gs,(d,t)=>gs(d,t).add(V(0,-.030,0)),steps(2.80,3.38,6),steps(-1,1,12),STRAP,{under:DARK});
  // main panel: large centre screen, three around it, two small ones and the keypad under the head-up display
  const face=(y,z)=>V(X(3.33+(2.74-y)*.22),y,z);b.loft([[X(3.25),2.695,-.39],[X(3.25),2.695,.39],[X(3.44),2.02,.38],[X(3.44),2.02,-.38]],[[X(3.32),2.695,-.39],[X(3.32),2.695,.39],[X(3.50),2.02,.38],[X(3.50),2.02,-.38]].map(p=>[p[0]-.0,p[1],p[2]]),.006,DARK);
  b.box(X(3.29),2.715,0,.06,.07,.50,.004,DARK);
  const scr=(y,z,h,w,n=5)=>{const p=face(y,z);b.at(p.x-.012,p.y,p.z,0,0,-.215);b.box(0,0,0,.024,h+.045,w+.045,.006,CB);b.box(-.0125,0,0,.004,h,w,.002,GLASS);for(let i=0;i<n;i++)for(const q of[-1,1])b.box(-.013,q*(h/2+.012),(i-(n-1)/2)*w/n,.008,.011,.016,.002,STEEL);b.pop()};
  scr(2.42,0,.20,.20);scr(2.46,-.27,.16,.16);scr(2.46,.27,.16,.16);scr(2.17,0,.16,.16);scr(2.655,-.155,.075,.10,3);scr(2.655,.155,.075,.10,3);{const p=face(2.655,0);b.at(p.x-.02,p.y,0,0,0,-.215);b.box(0,0,0,.04,.10,.16,.006,CB);for(let i=0;i<5;i++)for(let k=0;k<3;k++)b.box(-.022,-.030+k*.030,-.056+i*.028,.010,.018,.018,.003,i===4?STEEL:DARK);b.pop()}
  // head-up display: projector box, two slim posts and a curved top edge
  b.loft([[X(2.95),2.775,-.115],[X(2.95),2.775,.115],[X(3.30),2.775,.125],[X(3.30),2.775,-.125]],[[X(3.00),2.835,-.10],[X(3.00),2.835,.10],[X(3.27),2.845,.112],[X(3.27),2.845,-.112]],.012,GUNM);b.box(X(3.13),2.846,0,.16,.008,.16,.002,GLASS);
  sides(b,()=>{beam(b,[X(3.22),2.80,.125],[X(3.14),2.92,.160],.020,.030,GUNM,[1,0,0],.004);beam(b,[X(3.14),2.92,.160],[X(3.09),3.045,.146],.010,.018,GUNM,[1,0,0],.003);b.box(X(3.24),2.80,.128,.05,.05,.02,.005,STEEL)});b.tube([[X(3.09),3.045,-.146],[X(3.084),3.062,-.08],[X(3.082),3.067,0],[X(3.084),3.062,.08],[X(3.09),3.045,.146]],.0055,GUNM,6,14);
  // canopy bow handles, compass, mirrors, side stick on the right and throttles on the left
  b.at(X(3.86),2.52,.36,0,0,-.12).post(0,0,0,.030,.05,DARK,16).box(0,.115,0,.040,.13,.042,.014,DARK).box(.012,.175,0,.034,.03,.036,.006,GUNM).box(-.012,.180,.006,.012,.014,.012,.002,RED).pop();
  b.at(X(3.80),2.52,-.36);b.box(0,.012,0,.34,.02,.10,.006,GUNM);for(const z of[-.022,.022]){b.at(.02,0,z,0,0,-.25).box(0,.07,0,.022,.13,.018,.005,STEEL).box(0,.145,0,.09,.045,.040,.014,DARK).pop()}b.pop();
  // ejection seat: bucket, back, headrest with drogue housing, rails, straps, pull handles
  const S=4.22;b.box(X(S-.06),2.18,0,.46,.12,.46,.04,OLV);b.box(X(S-.04),2.08,0,.54,.14,.52,.02,DARK);sides(b,()=>{b.box(X(S-.04),2.22,.255,.50,.20,.035,.012,GUNM);b.tube([[X(S-.24),2.26,.255],[X(S-.30),2.34,.255],[X(S-.24),2.40,.255],[X(S-.18),2.32,.255]],.010,RED,6,10,true);beam(b,[X(S+.24),1.98,.18],[X(S+.52),3.08,.18],.05,.07,STEEL,[0,0,1]);b.box(X(S+.16),2.55,.075,.02,.52,.045,.004,STRAP)});
  b.at(X(S+.24),2.52,0,0,0,.24).box(0,0,0,.10,.66,.42,.035,OLV).box(-.09,.04,0,.10,.86,.48,.02,DARK).pop();b.at(X(S+.36),2.98,0,0,0,.24).box(0,0,0,.10,.17,.24,.03,DARK).box(-.10,-.0,0,.14,.26,.40,.025,GUNM).pop();b.box(X(S-.30),2.10,0,.05,.05,.06,.012,RED);
  // shelf behind the seat with boxes, cables and the canopy lift
  b.box(X(4.98),2.70,0,.46,.05,.84,.01,DARK);b.box(X(4.98),2.80,-.17,.34,.16,.24,.015,GUNM);b.box(X(5.0),2.79,.17,.30,.14,.22,.015,DARK);b.tube([[X(4.8),2.75,.05],[X(4.95),2.9,.02],[X(5.15),2.80,.06]],.012,STRAP,6,10)}

// ---------- canopy: one clear bubble with a jagged frame that follows the sill
const SILLZ=curve([[2.40,.012],[2.75,.27],[3.2,.42],[3.8,.505],[4.4,.52],[4.95,.47],[5.45,.27],[5.80,.012]]),CROWN=curve([[2.40,2.655],[2.75,2.925],[3.2,3.195],[3.8,3.345],[4.3,3.372],[4.9,3.33],[5.45,3.215],[5.80,3.13]]);
const bubble=(d,a,o=0)=>{const z=SILLZ(d)[0],s=topAt(d,z),y=CROWN(d)[0],c=cos(a),q=sin(a),e=z*(abs(q)**.94)*Math.sign(q)*(1+.05*sin(2*abs(a))),r=1-o;return V(X(d),(s.y-.012)+(y-s.y+.012)*max(0,c)**.92*r,e*r)};
const FRAME=1.36;
const DS=[2.40,2.44,2.50,2.58,2.68,...steps(2.8,5.4,18),5.5,5.6,5.68,5.75,5.80];
function canopy(b){sides(b,()=>{slab(b,(d,a)=>bubble(d,a,-.012),(d,a)=>bubble(d,a,.07),DS,steps(FRAME,H,3),GRY2,{under:DARK});
    studs(b,(d,a)=>bubble(d,a,-.012),[2.85,1.465],[5.4,1.465],24,V(X(4),2.7,0))});
  sides(b,()=>beam(b,[X(5.72),3.03,.10],[X(5.35),2.98,.24],.04,.05,DARK));}
function glazing(b){slab(b,(d,a)=>bubble(d,a),(d,a)=>bubble(d,a,.022),DS,steps(-FRAME,FRAME,26),GLASS)}

// ---------- control surfaces, each drawn in place
const stab=b=>{foil(b,STAB,[1.955,2.2,2.5,2.78,3.2,3.6,4.0,4.34,4.38,4.41,4.42],STAB.le,STAB.te,GRY,{tip:4.42});for(const q of[1,-1]){const f=onFoil(STAB,q),I=STAB.place(3,17,0).toArray();seam(b,f,[[2.15,15.5],[4.2,17.15]],I,LINE);seam(b,f,[[2.35,15.6],[2.35,18.3]],I,LINE,{w:.008});seam(b,f,[[2.2,18.05],[2.80,18.62],[4.2,18.15]],I,LINE)}across(b,X(16.35),2.035,1.70,b=>b.cyl(0,.30,.085,STEEL,20))};
const rudder=b=>{foil(b,FIN,[RUD[0],.9,1.5,2.1,RUD[1]],hRUD,FIN.te,GRY,{round:1});for(const q of[1,-1])seam(b,onFoil(FIN,q),[[.4,16.5],[2.65,15.55]],FIN.place(1.4,16,0).toArray(),LINE,{w:.008})};
const flaperon=b=>{foil(b,WING,[FL.flap[0],2.6,2.97,3.5,4.0,FL.flap[1]],hTE,WING.te,GRY,{round:1});for(const q of[1,-1])seam(b,onFoil(WING,q),[[2.95,14.55],[4.45,14.25]],[X(14.5),2.03,3.4],LINE,{w:.008})};
const aileron=b=>{foil(b,WING,[FL.ail[0],4.9,5.4,FL.ail[1]],hTE,WING.te,GRY,{round:1});for(const q of[1,-1])seam(b,onFoil(WING,q),[[4.6,14.2],[5.8,14.15]],[X(14.2),1.95,5.2],LINE,{w:.008})};
const slat=b=>{foil(b,WING,steps(...FL.le,9),WING.le,hLE,PALER);for(let i=1;i<4;i++)for(const q of[1,-1]){const z=mix(...FL.le,i/4);seam(b,onFoil(WING,q),[[z,WING.le(z)+.03],[z-.14,hLE(z-.14)-.02]],[X(11),2.03,4],LINE,{w:.008})}};
// nozzle flap: a flat wedge with a pointed back edge. s: 1 upper, -1 lower
const flap=s=>b=>{const[z0,z1]=[NOZ.z[0]+.022,NOZ.z[1]-.022],zc=(z0+z1)/2,te=z=>16.27+.44*(1-abs(z-zc)/((z1-z0)/2)),y=s>0?u=>[mix(2.505,2.30,u)+.025*sin(u*PI),mix(2.37,2.285,u)-.03*sin(u*PI)]:u=>[mix(1.745,1.915,u)-.02*sin(u*PI),mix(1.88,1.93,u)+.03*sin(u*PI)],f=k=>(z,u)=>V(X(mix(15.38,te(z),u)),y(u)[k],z),zs=[z0,mix(z0,zc,.5),zc,mix(zc,z1,.5),z1];
  slab(b,f(0),f(1),zs,steps(0,1,8),HOT,{under:{...STEEL,r:.7},rim:STEEL});const I=[X(16),2.1,zc];
  for(const u of[.30,.62]){const g=(z,k)=>f(0)(z,k);seam(b,g,[[z0,u],[mix(z0,zc,.5),u+.09],[zc,u],[mix(zc,z1,.5),u+.09],[z1,u]],I,DARK,{w:.022,h:.005,range:[z0,z1,0,1]})}for(let i=1;i<6;i++){const z=mix(z0,z1,i/6);seam(b,f(1),[[z,.08],[z,.92]],[X(16),s>0?3:1,zc],DARK,{w:.02,h:.004,range:[z0,z1,0,1]})}
  across(b,X(15.40),s>0?2.43:1.82,z0,b=>b.cyl(0,z1-z0,.045,STEEL,14))};

// ---------- doors. Drawn shut, lying on the skin they cover
const PALE={...WHT,r:.62},ribs=(b,f,u0,u1,v0,v1,n)=>{for(let i=0;i<n;i++){const u=mix(u0,u1,(i+.5)/n),a=f(u,v0),z=f(u,v1),m=f(u,(v0+v1)/2),d=z.clone().sub(a).normalize(),x=V(1,0,0),y=d.clone().cross(x).normalize();if(y.dot(V(0,2.1,m.z*.4).sub(m))<0)y.negate();a.addScaledVector(y,.045);z.addScaledVector(y,.045);beam(b,a.lerp(z,.06).toArray(),z.clone().lerp(a,.06).toArray(),.045,.030,PALE,y.toArray(),.004)}};
const FOLD=.55;
const doorOuter=b=>{panel(b,belly,MAIN,[(FOLD+.0015)/BZ,1.004],[X(9),2,0],GRY,{h:.007,back:.028,jag:[2,.09],nu:14,nv:4,liner:PALE});ribs(b,belly,7,10.7,FOLD/BZ+.03,.97,8)};
const doorInner=b=>{panel(b,belly,MAIN,[.008,(FOLD-.0015)/BZ],[X(9),2,0],GRY,{h:.007,back:.028,jag:[2,.09],nu:14,nv:4,liner:PALE});ribs(b,belly,7,10.7,.05,FOLD/BZ-.03,8)};
const doorSide=b=>{panel(b,side,SIDE.slice(0,2),[SIDE[2]-.012,SIDE[3]+.012],[X(9),1.6,0],GRY,{h:.008,back:.024,jag:[2,.08],nu:10,nv:4,liner:PALE});ribs(b,side,7.5,10.2,SIDE[2]+.04,SIDE[3]-.04,6)};
const doorNose=b=>{panel(b,foreBelly,NOSE,[.006,NZ/.42+.02],[X(5),1.7,0],GRY,{h:.007,back:.020,jag:[1,.06],nu:10,nv:2,liner:PALE});ribs(b,foreBelly,4.4,5.7,.06,NZ/.42-.05,5)};
const under=(d,z)=>WING.place(z,d,-thick(WING,z,d)),cross=d=>{let v=0;while(v<.6){const p=side(d,v);if(p.y<under(d,p.z).y)break;v+=.01}return v};
const VJ=cross(11.5),ZJ=side(11.5,VJ).z,VB=.75,DW=[WELL[0]-.014,WELL[1]+.014];
const doorWing=b=>{panel(b,under,DW,[ZJ-.02,2.968],[X(11.5),2.2,2.5],GRY,{h:.007,back:.022,nu:8,nv:4,liner:PALE});panel(b,side,DW,[VJ-.01,VB],[X(11.5),1.6,0],GRY,{h:.007,back:.022,nu:8,nv:4,liner:PALE});ribs(b,under,11.05,12.05,2.2,2.9,4);// a blister covers the hub when the wheel is folded; only the part outside the skin is kept
  const g=new THREE.SphereGeometry(1,64,20,0,6.28319,H,H).toNonIndexed(),P=g.attributes.position,N=g.attributes.normal,c=V(0,0,0),W=[];for(let i=0;i<P.count;i++){P.setXYZ(i,X(11.55)+P.getX(i)*.54,1.875+P.getY(i)*.26,2.29+P.getZ(i)*.52);const n=V(N.getX(i)/.54,N.getY(i)/.26,N.getZ(i)/.52).normalize();N.setXYZ(i,n.x,n.y,n.z)}
  for(let i=0;i<P.count;i+=3){const t=[0,1,2].map(k=>V(P.getX(i+k),P.getY(i+k),P.getZ(i+k))),k=[0,1,2].map(k=>V(N.getX(i+k),N.getY(i+k),N.getZ(i+k)));c.copy(t[0]).add(t[1]).add(t[2]).divideScalar(3);let a=0,z=1;for(let q=0;q<20;q++){const m=(a+z)/2;side(9.46-c.x,m).y>c.y?a=m:z=m}if(c.z>side(9.46-c.x,a).z-.010)b.tri(t,k,GRY,0)}ribs(b,side,11.05,12.05,VJ+.05,VB-.04,4)};
const doorBelly=b=>{panel(b,side,DW,[VB,1.0],[X(11.5),1.6,0],GRY,{h:.007,back:.022,nu:8,nv:3,liner:PALE});panel(b,belly,DW,[.985,2.0],[X(11.5),2,0],GRY,{h:.007,back:.022,nu:8,nv:3,liner:PALE})};

// ---------- landing gear
const MG={p:[X(11.54),1.66,1.26],w:[X(11.54),.47,1.615],r:.47,t:.27},NG={p:[X(5.62),1.45,0],w:[X(5.50),.30,0],r:.30};
function mainLeg(b){const[x]=MG.p,[,wy,wz]=MG.w,k=t=>[x,mix(1.66,wy+.10,t),mix(1.26,1.385,t)],P=k(0),Q=k(1);
  b.at(x,1.66,1.26).cyl(-.30,.30,.085,STEEL,20,.012).cyl(-.12,.12,.115,PALE,20,.012).pop();b.bar(k(.02),k(.60),.082,PALE,20);b.bar(k(.5),k(1),.058,STEEL,18);b.at(...k(.60),0,0,H).cyl(-.03,.03,.094,GUNM,20,.006).pop();
  // axle block, axle, brake stack, side brace, torque links, brake lines
  b.box(x,wy+.04,1.395,.17,.20,.12,.03,PALE);across(b,x,wy,1.36,b=>{b.cyl(0,.30,.045,STEEL,18);b.lathe([[.115,0],[.115,.20],[.13,.215],[.165,.215],[.18,.20],[.18,0]],28,GUNM)});for(let i=0;i<8;i++){const a=i/8*6.283;across(b,x+cos(a)*.17,wy+sin(a)*.17,1.468,b=>b.cyl(0,.03,.022,STEEL,8,.003))}
  beam(b,[x-.27,1.64,1.24],[x-.05,1.02,1.32],.055,.075,PALE);beam(b,[x+.27,1.64,1.24],[x+.05,1.02,1.32],.055,.075,PALE);
  beam(b,[x-.09,.98,1.335],[x-.23,.80,1.36],.07,.03,STEEL,[1,0,0]);beam(b,[x-.23,.80,1.36],[x-.08,.60,1.385],.07,.03,STEEL,[1,0,0]);b.at(x-.235,.80,1.30).push(new THREE.Matrix4().makeRotationY(-H)).cyl(0,.11,.018,GUNM,10,.003).pop().pop();
  b.tube([[x+.09,1.55,1.30],[x+.11,1.1,1.37],[x+.13,.85,1.40],[x+.11,.62,1.44],[x+.12,.52,1.47]],.009,RUB,6,14);b.tube([[x+.10,1.5,1.24],[x+.10,1.0,1.27],[x+.09,.62,1.34]],.007,STEEL,5,10);b.box(x+.02,1.15,1.225,.10,.13,.012,.003,STEEL)}
function noseLeg(b){const[x,y]=NG.p,[wx,wy]=NG.w,k=t=>[mix(x,wx+.03,t),mix(y,wy+.36,t),0];
  b.at(x,y,-.17,0,-H,0).cyl(0,.34,.062,PALE,18).pop();b.bar(k(0),k(.72),.062,PALE,18);b.bar(k(.6),k(1.0),.044,STEEL,16);b.at(...k(.70),0,0,H-.1).cyl(-.05,.05,.080,GUNM,18,.006).pop();
  // fork, axle, steering motors, torque links, brace, taxi and landing lights
  b.box(wx+.03,wy+.36,0,.13,.08,.23,.02,PALE);sides(b,()=>{b.loft([[wx-.035,wy-.04,.105],[wx+.045,wy-.04,.105],[wx+.045,wy-.04,.130],[wx-.035,wy-.04,.130]],[[wx-.02,wy+.37,.085],[wx+.08,wy+.37,.085],[wx+.08,wy+.37,.115],[wx-.02,wy+.37,.115]],.006,PALE);b.at(wx+.02,.94,.085).cyl(-.08,.08,.03,GUNM,12).pop();beam(b,[x-.02,y,.11],[wx+.03,1.02,.05],.035,.045,PALE);
    b.at(wx+.12,1.03,.105).lathe([[-.07,.02],[-.05,.05],[.02,.062],[.035,.062],[.035,.052]],20,GUNM).lathe([[.028,.054],[.034,0]],20,WHT).pop()});b.box(wx+.09,1.03,0,.04,.05,.18,.008,GUNM);b.at(wx+.13,.86,0).lathe([[-.05,.02],[-.03,.045],[.02,.050],[.02,.042]],18,GUNM).lathe([[.015,.044],[.02,0]],18,WHT).pop();
  across(b,wx,wy,-.15,b=>b.cyl(0,.30,.026,STEEL,14));beam(b,[wx-.03,.93,0],[wx-.17,.82,0],.05,.022,STEEL,[1,0,0]);beam(b,[wx-.17,.82,0],[wx-.02,.69,0],.05,.022,STEEL,[1,0,0]);b.tube([[x-.06,y-.05,.05],[wx-.06,1.0,.065],[wx-.07,.75,.09],[wx-.03,.40,.135]],.007,RUB,5,12);b.box(wx+.09,.72,0,.05,.04,.10,.008,STEEL)}
function wheel(b){const[x,y,z]=MG.w,r=MG.r,h=MG.t/2;b.at(x,y,z,0,-H,0);b.lathe([[-h*.60,r*.54],[-h*.94,r*.64],[-h,r*.78],[-h*.86,r*.91],[-h*.62,r*.975],[-h*.56,r*.955],[-h*.50,r*.985],[-h*.22,r],[-h*.18,r*.975],[-h*.12,r],[h*.12,r],[h*.18,r*.975],[h*.22,r],[h*.50,r*.985],[h*.56,r*.955],[h*.62,r*.975],[h*.86,r*.91],[h,r*.78],[h*.94,r*.64],[h*.60,r*.54]],52,RUB);
  b.lathe([[-h*.55,0],[-h*.55,r*.36],[-h*.70,r*.50],[-h*.74,r*.56],[h*.74,r*.56],[h*.70,r*.50],[h*.42,r*.44],[h*.30,r*.36],[h*.34,r*.18],[h*.78,r*.15],[h*.82,r*.12],[h*.82,0]],44,PALE);for(let i=0;i<9;i++){const a=i/9*6.283;b.at(h*.30,cos(a)*r*.27,sin(a)*r*.27).lathe([[.0,r*.055],[.012,r*.055],[.014,r*.045],[.004,r*.04]],12,GUNM).lathe([[.005,r*.042],[.006,0]],10,HOLE).pop();b.at(h*.46,cos(a+.35)*r*.42,sin(a+.35)*r*.42).cyl(0,.022,r*.030,STEEL,6,.003).pop()}b.pop()}

// ---------- missiles, hung on their rails
function amraam(b){const[z]=MSL[0];b.at(X(9.0),1.43,z);const r=.089;b.lathe([[-1.83,0],[-1.83,.062],[-1.81,.082],[-1.74,r],[1.05,r],[1.06,r+.002],[1.09,r+.002],[1.10,r],[1.33,r*.97],[1.52,r*.80],[1.68,r*.52],[1.79,r*.22],[1.83,0]],26,MISS,[HOLE,DARK,DARK,,STEEL,STEEL,STEEL]);for(const x of[-1.1,-.35,.4])b.at(x,0,0).lathe([[-.014,r],[-.012,r+.0025],[.012,r+.0025],[.014,r]],26,x<-1?BRASS:STEEL).pop();
  for(let i=0;i<4;i++){b.at(0,0,0,PI/4+i*H,0,0);b.prism([[.10,.08],[-.05,.21],[-.20,.21],[-.21,.08]],-.004,.004,.0015,GUNM);b.prism([[-1.48,.08],[-1.60,.215],[-1.76,.215],[-1.74,.08]],-.005,.005,.0015,GUNM);b.pop()}for(const x of[.6,-.5])b.box(x,.10,0,.08,.035,.04,.006,STEEL);b.pop()}
function sidewinder(b){b.at(X(8.87),1.46,1.50);const r=.0635;b.lathe([[-1.50,0],[-1.50,.050],[-1.47,r],[1.20,r],[1.34,r*.9],[1.42,r*.68],[1.47,r*.42],[1.50,0]],22,MISS,[HOLE,DARK,,DARK,DARK,GLASS,GLASS]);for(const x of[.98,.62,-.4])b.at(x,0,0).lathe([[-.012,r],[-.010,r+.002],[.010,r+.002],[.012,r]],22,x>.9?BRASS:STEEL).pop();
  for(let i=0;i<4;i++){b.at(0,0,0,PI/4+i*H,0,0);b.prism([[1.02,.055],[.94,.155],[.86,.155],[.84,.055]],-.003,.003,.001,GUNM);b.prism([[-1.10,.055],[-1.24,.185],[-1.46,.185],[-1.46,.055]],-.0035,.0035,.001,GUNM);b.pop()}b.box(-.2,.075,0,.10,.03,.035,.005,STEEL);b.box(.5,.075,0,.10,.03,.035,.005,STEEL);b.pop()}

// ---------- two-tone grey: darker patches with soft edges over the main grey, the same on both sides. Undersides stay plain
// patches seen from above [distance from the nose, side, half length, half width], then on the fins [distance, height, ...]
const PATCH=[[2.6,.1,1.25,.75],[7.9,.2,1.7,1.25],[10.6,1.9,1.5,.75],[12.6,3.9,1.55,1.05],[14.3,.2,1.5,1.05],[17.2,3.1,.95,.80]],FINS=[[14.9,3.55,1.15,.85]];
const coat=b=>{const g=GRY.c,k=GRY2.c;for(let i=0;i<b.p.length/3;i++){if(b.a[i*4+3]!==GRY.p||[0,1,2].some(j=>abs(b.c[i*3+j]-g[j])>1e-4)||b.n[i*3+1]<-.45)continue;
  const d=9.46-b.p[i*3],y=b.p[i*3+1],z=abs(b.p[i*3+2]),fin=d>12.4&&y>2.72&&z>1.3,w=fin?y:z,q=.20*sin(d*2.1+w*1.9)+.17*sin(w*3.7-d*1.6+1.3)+.08*sin(d*5.3+w*2.2);let t=0;
  for(const[pd,pw,rd,rw]of fin?FINS:PATCH){const r=sqrt(((d-pd)/rd)**2+((w-pw)/rw)**2)+q,e=max(0,min(1,(1.12-r)/.24));t=max(t,e*e*(3-2*e))}
  for(let j=0;j<3;j++)b.c[i*3+j]=mix(g[j],k[j],t)}return b};
export function build(){
  const mat=skinMat(meta,Object.values(PAINT.usaJet)),root=new THREE.Group(),geo=f=>{const b=new Builder();return coat(f(b)||b).geometry()},mesh=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},moving=[];
  const hull=mesh((()=>{const b=body();intakes(b);wings(b);tail(b);nozzles(b);details(b);bays(b);return coat(b).geometry()})(),'fuselage'),pit=mesh(geo(cockpit),'cockpit');root.add(hull,pit);
  // hinge(shape, name, pivot, axis, limits, moves): a right-hand part and its mirror image share one shape. Its vertices stay at their true height.
  // On the left the axis is turned over as well, so the same angle does the same job on both sides; moves can differ through a function of the side
  const hinge=(g,name,p,ax,limits,moves,{both=true,parent,scale=1,from}={})=>(both?[1,-1]:[1]).map(s=>{const G=new THREE.Group(),m=mesh(g,name+(both?s>0?'_right':'_left':'')+'_mesh'),a=V(...ax).normalize(),par=parent?parent[s>0?0:1]:root,o=parent?from:[0,0,0];G.name=m.name.slice(0,-5);
    G.position.set(p[0]-o[0],p[1]-o[1],s*(p[2]-o[2]));m.position.set(-p[0],-p[1],-s*p[2]);m.scale.z=s;G.add(m);par.add(G);if(moves)moving.push({node:G,name:G.name,axis:(s>0?[a.x,a.y,a.z]:[-a.x,-a.y,a.z]).map(v=>+v.toFixed(5)+0),limits,moves:typeof moves==='function'?moves(s):moves});return G});
  const line=(S,h0,h1,d)=>{const a=S.place(h0,d(h0),0),z=S.place(h1,d(h1),0);return[a.toArray(),z.sub(a).toArray()]},two=(lo,hi)=>[[-1,lo],[0,0],[1,hi]],both=(d0,r=.045)=>z=>d0(z)+r;
  // control surfaces: a positive angle takes the back edge down, or for a rudder towards its own side's axis
  hinge(geo(stab),'tailplane',[X(16.35),2.035,1.9],[0,0,1],[-25,25],s=>({pitch:two(20,-20),roll:two(6*s,-6*s)}));
  {const[p,a]=line(FIN,...RUD,h=>hRUD(h)+.05);hinge(geo(rudder),'rudder',p,a,[-30,30],s=>({yaw:two(-25*s,25*s)}))}
  {const[p,a]=line(WING,...FL.flap,z=>hTE(z)+.06);hinge(geo(flaperon),'flaperon',p,a,[-20,35],s=>({roll:two(14*s,-14*s),pitch:two(6,-4)}))}
  {const[p,a]=line(WING,...FL.ail,z=>hTE(z)+.05);hinge(geo(aileron),'aileron',p,a,[-25,25],s=>({roll:two(22*s,-22*s)}))}
  {const[p,a]=line(WING,...FL.le,z=>hLE(z)-.01);hinge(geo(slat),'leading_edge_flap',p,a,[-35,3],{pitch:[[-1,-4],[0,0],[1,-24]]})}
  hinge(geo(flap(1)),'nozzle_upper',[X(15.40),2.43,.65],[0,0,1],[-20,20],{pitch:two(18,-18)});hinge(geo(flap(-1)),'nozzle_lower',[X(15.40),1.82,.65],[0,0,1],[-20,20],{pitch:two(18,-18)});
  // weapon bay doors, folding outwards
  const oy=belly(9,1).y,D=hinge(geo(doorOuter),'bay_door_outer',[X(9),oy,BZ],[1,0,0],[-96,0],{bays:[[0,0],[1,-96]]}),fy=belly(9,FOLD/BZ).y;hinge(geo(doorInner),'bay_door_inner',[X(9),fy,FOLD],[1,0,0],[0,168],{bays:[[0,0],[1,168]]},{parent:D,from:[X(9),oy,BZ]});
  {const a=side(SIDE[0],SIDE[2]),z=side(SIDE[1],SIDE[2]);hinge(geo(doorSide),'side_bay_door',a.toArray(),a.clone().sub(z).toArray(),[0,110],{bays:[[0,0],[1,110]]})}
  // landing gear: doors open, legs swing, doors shut
  const ML=hinge(geo(mainLeg),'main_gear',MG.p,[1,0,0],[-90,0],{gear:[[.0,0],[.75,-90]]}),NL=hinge(geo(noseLeg),'nose_gear',NG.p,[0,0,1],[0,92],{gear:[[0,0],[.75,92]]},{both:false}),wg=geo(wheel);
  hinge(wg,'main_wheel',MG.w,[0,0,1],null,null,{parent:ML,from:MG.p});{const G=new THREE.Group(),m=mesh(wg,'nose_wheel_mesh'),k=NG.r/MG.r;G.name='nose_wheel';G.position.set(NG.w[0]-NG.p[0],NG.w[1]-NG.p[1],0);m.scale.setScalar(k);m.position.set(...MG.w.map(v=>-v*k));G.add(m);NL[0].add(G)}
  const shut=a=>({gear:[[0,a],[.72,a],[1,0]]});
  hinge(geo(doorWing),'gear_door_outer',under(11.55,2.955).toArray(),[1,0,0],[-46,0],shut(-46));hinge(geo(doorBelly),'gear_door_inner',belly(11.55,1).toArray(),[1,0,0],[0,120],shut(120));
  {const p=foreBelly(5,NZ/.42);hinge(geo(doorNose),'nose_gear_door',[p.x,p.y,NZ],[1,0,0],[-92,0],shut(-92))}
  const can=hinge(geo(canopy),'canopy',[X(5.76),3.0,0],[0,0,1],[0,38],{canopy:[[0,0],[1,38]]},{both:false})[0],glass=mesh(geo(glazing),'glazing');glass.position.set(-X(5.76),-3.0,0);can.add(glass);
  // eight missiles, each its own part so the game can take them away
  const ag=geo(amraam),sg=geo(sidewinder);let n=0;for(const s of[1,-1]){MSL.forEach(([z,o],i)=>{const m=mesh(ag,'missile_'+(++n));m.position.set(-o,i===1?-.055:0,s>0?z-MSL[0][0]:-z-MSL[0][0]);root.add(m)})}for(const s of[1,-1]){const m=mesh(sg,'side_missile_'+(s>0?'right':'left'));m.scale.z=s;root.add(m)}
  // worn dark grey markings, all on one flat shape
  const ink='#262c31',plane=new THREE.PlaneGeometry(1,1),text=t=>(g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},
    star=(g,w,h)=>{g.fillStyle=ink;const c=w/2,k=h/2,r=h*.46;for(const s of[-1,1])for(const y of[-.30,.06])g.fillRect(s>0?c+r*1.02:c-r*1.02-w*.21,k+y*r,w*.21,r*.24);g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-H,q=i%2?r*.382:r;i?g.lineTo(c+cos(a)*q,k+sin(a)*q):g.moveTo(c+cos(a)*q,k+sin(a)*q)}g.fill()};
  // stick a marking on a point, facing n, with its text running along t
  const mark=(draw,w,h,p,n,t,seed,px=256)=>{const m=decal(draw,w,h,px,seed);m.geometry=plane;m.scale.set(w,h,1);const z=n.clone().normalize(),x=t.clone().addScaledVector(z,-t.dot(z)).normalize();m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z));m.position.copy(p).addScaledVector(z,.008);m.name='marking';root.add(m)};
  const flipz=(v,s)=>v.setZ(v.z*s),face=(S,h,d,s)=>{const e=.12,f=onFoil(S,1),n=f(h+e,d).sub(f(h-e,d)).cross(f(h,d+e).sub(f(h,d-e))).normalize();if(n.dot(S.place(h,d,1).sub(S.place(h,d,0)))<0)n.negate();return[flipz(f(h,d),s),flipz(n,s)]};
  for(const s of[1,-1]){let[p,n]=face(FIN,1.42,14.75,s);mark(text('GN'),.82,.46,p,n,V(s,0,0),11+s);[p,n]=face(FIN,1.02,14.80,s);mark(text('09-185'),.62,.15,p,n,V(s,0,0),21+s);
    const on=(f,u,v)=>{const e=.03,c=f(u,v),k=f(u+e,v).sub(f(u-e,v)).cross(f(u,v+e).sub(f(u,v-e))).normalize();if(k.z<0)k.negate();return[flipz(c,s),flipz(k,s)]};[p,n]=on(foreSide,4.45,.20);mark(text('RESCUE'),.26,.055,p,n,V(s,0,0),41+s);[p,n]=on(side,7.0,.13);mark(text('DANGER JET INTAKE'),.46,.050,p,n,V(s,0,0),51+s,512);
    [p,n]=face(WING,3.6,13.75,s);mark(text('NO STEP'),.34,.065,p,n,V(0,0,1),61+s)
}
  {const[p,n]=face(WING,5.05,12.95,-1);mark(star,1.05,.50,p,n,V(-.67,0,-.74),31,512)}
  // anchors: the pilot's eye, and where shells leave the gun
  const eye=new THREE.Object3D(),muzzle=new THREE.Object3D();eye.name='eye';muzzle.name='muzzle';eye.position.set(X(3.98),2.99,0);muzzle.position.set(X(8.42),GUN[1]-.012,GUN[2]);root.add(eye,muzzle);
  setMoving(moving,{});return{root,skin:true,body:hull,glazing:glass,rotors:[],moving,eye,muzzle}}
// what it looks like after a battle. Loaded only when it is needed
export const versions=()=>import('./wreck.js').then(m=>m.VERSIONS);
