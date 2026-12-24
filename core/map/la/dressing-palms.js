// Palms, agave and prickly pear for the LA map, built in code with a leaf picture drawn in code.
// Every shape has position, normal, uv and aC: open sky (0 to 1), how far the wind moves it, and a shade of its own
import * as THREE from 'three';
import {seeded} from './land.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,UP=V(0,1,0);
const BOX={fan:[0,0,512,512],dead:[512,0,512,512],feather:[0,512,256,512],skirt:[256,512,256,512],bark:[512,512,128,512],date:[640,512,128,512],agave:[768,512,64,512],pad:[832,512,192,256],char:[832,768,192,256]};
const uv=(c,u,v)=>{const[x,y,w,h]=BOX[c];return[(x+3+u*(w-6))/1024,(y+h-3-v*(h-6))/1024]}; // v runs up from the foot of each picture

// ---------- the picture: colour on one canvas, outline on the other
export function drawLeaves(){
  const R=seeded('la-palm-leaves'),mk=()=>{const c=document.createElement('canvas');c.width=c.height=1024;return c.getContext('2d',{willReadFrequently:true})},C=mk(),A=mk(),rgb=(r,g,b,k=1)=>`rgb(${r*k|0},${g*k|0},${b*k|0})`;
  A.fillStyle='#000';A.fillRect(0,0,1024,1024);
  const back=(c,col)=>{const[x,y,w,h]=BOX[c];C.fillStyle=col;C.fillRect(x,y,w,h)},solid=c=>{const[x,y,w,h]=BOX[c];A.fillStyle='#fff';A.fillRect(x,y,w,h)};
  const clip=(c,f)=>{const[x,y,w,h]=BOX[c];for(const g of[C,A]){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)}f(w,h);C.restore();A.restore()};
  // a leaflet: a thin blade from one point to another, w wide at its thickest, k along its length
  const blade=(x0,y0,x1,y1,w,col,k=.4)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l*w/2,ny=dx/l*w/2,mx=x0+dx*k,my=y0+dy*k;for(const g of[A,C]){g.beginPath();g.moveTo(x0-nx*.35,y0-ny*.35);g.lineTo(mx-nx,my-ny);g.lineTo(x1,y1);g.lineTo(mx+nx,my+ny);g.lineTo(x0+nx*.35,y0+ny*.35);g.closePath();g.fillStyle=g===A?'#fff':col;g.fill();if(g===C){g.strokeStyle=col;g.lineWidth=3;g.stroke()}}C.strokeStyle='rgba(25,25,8,.28)';C.lineWidth=1;C.beginPath();C.moveTo(x0,y0);C.lineTo(x1,y1);C.stroke()};
  for(const dead of[0,1]){const c=dead?'dead':'fan';back(c,dead?'#8a6d43':'#58642e');clip(c,()=>{const cx=256,cy=262;blade(cx,512,cx,cy-20,18,dead?'#8f7146':'#7d7f3e',.1);
    for(let pass=0;pass<2;pass++)for(let i=0;i<34;i++){if(dead&&R()<.22)continue;const t=(i+.5+(R()-.5)*.5)/34*2-1,a=t*2.3+(dead?(R()-.5)*.25:0),l=(dead?mix(130,235,R()):mix(205,246,R()))*(1-.12*Math.abs(t)),k=.72+R()*.5,x=cx+Math.sin(a)*l,y=cy-Math.cos(a)*l+(dead?R()*24:l*.06*Math.abs(t));
      blade(cx,cy,x,y,dead?12:19,dead?rgb(158,126,80,k):rgb(98+R()*26,112,50,k),.62);if(!dead&&R()<.5)blade(cx+Math.sin(a)*l*.8,cy-Math.cos(a)*l*.8,x,y,6,rgb(168,140,78,k),.5)}})}
  back('feather','#4f5c30');clip('feather',()=>{for(let i=0;i<62;i++)for(const s of[-1,1]){const t=i/61,y=505-t*470,l=(26+88*Math.sin(Math.PI*Math.min(1,t*.8+.16)))*(.85+R()*.3),k=.7+R()*.5;blade(128,y,128+s*l,y-l*(.42+.5*t),9,rgb(92+R()*20,108,58,k),.35)}blade(128,511,128,24,9,'#8f8a4c',.05)});
  back('skirt','#6b5233');clip('skirt',()=>{for(let i=0;i<150;i++){const x=R()*256,y=R()*250-20,l=150+R()*260,k=.45+R()*.75;blade(x,y,x+(R()-.5)*46,Math.min(508,y+l),7+R()*10,rgb(142,120,88,k),.3)}});
  back('bark','#716a62');solid('bark');clip('bark',(w,h)=>{for(let y=0;y<h;y+=7+R()*7){C.fillStyle=`rgba(${R()<.5?'48,40,33':'168,156,140'},${.1+R()*.22})`;C.fillRect(0,y,w,1.5+R()*3)}for(let i=0;i<260;i++){C.fillStyle=`rgba(${R()<.6?'45,36,28':'190,172,150'},${.1+R()*.22})`;C.fillRect(R()*w,R()*h,1+R()*2,8+R()*38)}});
  back('date','#6d5943');solid('date');clip('date',(w,h)=>{for(let j=0;j<22;j++)for(let i=-1;i<5;i++){const x=(i+(j%2)*.5)*32,y=j*24,k=.65+R()*.6;C.fillStyle=rgb(134,108,78,k);C.beginPath();C.moveTo(x+16,y-3);C.lineTo(x+31,y+13);C.lineTo(x+16,y+29);C.lineTo(x+1,y+13);C.fill();C.strokeStyle='rgba(25,17,10,.75)';C.lineWidth=3;C.beginPath();C.moveTo(x+1,y+13);C.lineTo(x+16,y+29);C.lineTo(x+31,y+13);C.stroke()}});
  back('agave','#7d8d78');solid('agave');clip('agave',(w,h)=>{const g=C.createLinearGradient(0,0,w,0);g.addColorStop(0,'#c2b56e');g.addColorStop(.16,'#75866f');g.addColorStop(.5,'#97a68d');g.addColorStop(.84,'#71826b');g.addColorStop(1,'#bdb06a');C.fillStyle=g;C.fillRect(0,0,w,h);C.fillStyle='#4a3322';C.fillRect(0,0,w,16)});
  back('pad','#74834c');solid('pad');clip('pad',(w,h)=>{for(let j=0;j<14;j++)for(let i=0;i<10;i++){const x=(i+(j%2)*.5)*20+4,y=j*19+4;C.fillStyle='rgba(222,208,150,.9)';C.fillRect(x,y,3,3);C.fillStyle='rgba(50,58,28,.5)';C.fillRect(x-1,y+3,5,2)}for(let i=0;i<16;i++){C.fillStyle=`rgba(150,122,70,${.1+R()*.25})`;C.beginPath();C.arc(R()*w,R()*h,4+R()*16,0,7);C.fill()}});
  back('char','#2d2723');solid('char');clip('char',(w,h)=>{for(let i=0;i<340;i++){C.fillStyle=`rgba(${R()<.65?'12,10,9':'104,92,82'},${.15+R()*.4})`;C.fillRect(R()*w,R()*h,2+R()*5,6+R()*26)}});
  return{color:C.canvas,mask:A.canvas}}

// ---------- shapes
class Leafy{
  constructor(){this.p=[];this.n=[];this.t=[];this.c=[];this.i=[]}
  v(p,n,t,c){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.t.push(...t);this.c.push(...c);return this.p.length/3-1}
  // a trunk through points, each stretch wrapped in the whole picture, every other one upside down so they join
  trunk(pts,r,sides,cell,sway,ao=1){let prev;pts.forEach((p,j)=>{const row=[],vv=j%2;for(let i=0;i<=sides;i++){const a=i/sides*TAU,n=V(Math.cos(a),0,Math.sin(a)),u=i/sides*2;row.push(this.v(V(p.x+n.x*r[j],p.y,p.z+n.z*r[j]),n,uv(cell,u>1?2-u:u,vv),[ao,sway(p.y),.5]))}
    if(prev)for(let i=0;i<sides;i++)this.i.push(prev[i],row[i],row[i+1],prev[i],row[i+1],prev[i+1]);prev=row})}
  // a leaf that sets off from at in a direction and bends down as it goes. fold lifts its two edges
  leaf(cell,at,az,el,len,wide,bend,segs,{fold=0,ao=.9,sway=.8,tone=.5,twist=0,taper=0,hub=null,lit=.6}={}){const p=at.clone(),out=V(Math.cos(az),0,Math.sin(az)),side=V(-Math.sin(az),0,Math.cos(az)),half=fold?[-1,0,1]:[-1,1];let prev;const L=[];
    for(let j=0;j<=segs;j++){const t=j/segs,e=el-bend*t,d=out.clone().multiplyScalar(Math.cos(e)).addScaledVector(UP,Math.sin(e)),nn=out.clone().multiplyScalar(-Math.sin(e)).addScaledVector(UP,Math.cos(e)),s=side.clone().multiplyScalar(Math.cos(twist)).addScaledVector(nn,Math.sin(twist)),m=V().crossVectors(d,s).multiplyScalar(-1);if(m.y<0&&el>-.6)m.negate();
      const w=wide*(1-taper*t),row=half.map(h=>{const q=p.clone().addScaledVector(s,h*w/2).addScaledVector(m,Math.abs(h)*fold*w/2),ball=q.clone().sub(hub||at.clone().addScaledVector(UP,-1)).normalize(),n=m.clone().multiplyScalar(1-lit).addScaledVector(ball,lit).addScaledVector(s,-h*fold*.5).normalize();return this.v(q,n,uv(cell,h/2+.5,t),[ao*mix(.62,1,t),sway*(.75+.25*t),tone])});
      if(prev)for(let i=0;i<half.length-1;i++)this.i.push(prev[i],prev[i+1],row[i+1],prev[i],row[i+1],row[i]);prev=row;p.addScaledVector(d,len/segs)}}
  geo(){const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['uv',this.t,2],['aC',this.c,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));g.setIndex(this.i);g.computeBoundingBox();return g}
}
const GA=2.39996;
// tall fan palm, 22 m to the crown before scaling. lod 0 near, 1 middle, 2 far, 3 furthest
const H=22;
function fan(seed,lean,lod){const R=seeded('fan'+seed),s=new Leafy(),n=[12,6,2,1][lod],side=[9,5,3,3][lod],pos=y=>{const t=Math.max(0,y)/H;return V(lean*(t*t*.8+Math.sin(t*3)*.12),y,lean*.35*Math.sin(t*2.4))},sw=y=>Math.max(0,y/H)**2,pts=[],r=[];
  for(let i=0;i<=n;i++){const t=i/n;pts.push(pos(-1+t*(H+1)));r.push((mix(.24,.155,t)+.17*Math.max(0,1-t*9))*(lod>1?1.15:1))}s.trunk(pts,r,side,'bark',sw,.95);
  const top=pos(H),hub=top.clone().add(V(0,.15,0));
  // the skirt of dead leaves that hangs under the crown
  const long=[4.6,3.1][seed%2],k=[9,7,5,3][lod];for(let q=0;q<(lod>1?1:2);q++){let prev;for(let j=0;j<=(lod?1:3);j++){const t=j/(lod?1:3),p=pos(H-.1-t*(long-q*.9)),rad=mix(.34,.82-q*.2,Math.sin(t*2.3)*.95+t*.05),row=[];for(let i=0;i<=k;i++){const a=i/k*TAU+q,m=V(Math.cos(a),.12,Math.sin(a)).normalize(),u=i/k*2,rr=rad*(1+(lod>1?0:.16*Math.sin(i*2.7+q*2+j)));row.push(s.v(V(p.x+m.x*rr,p.y,p.z+m.z*rr),m,uv('skirt',u>1?2-u:u,1-t),[mix(.42,.95,t),sw(p.y),.45]))}if(prev)for(let i=0;i<k;i++)s.i.push(prev[i+1],row[i+1],row[i],prev[i+1],row[i],prev[i]);prev=row}}
  // old leaf stalks packed round the top close the gap between skirt and crown
  if(lod<3){const n=[9,7,5][lod],a=[];for(const[y,q]of[[H-.75,.8],[H-.1,.62],[H+.55,.12]]){const p=pos(y),row=[];for(let i=0;i<=n;i++){const e=i/n*TAU,m=V(Math.cos(e),.5,Math.sin(e)).normalize(),u=i/n*2;row.push(s.v(V(p.x+m.x*q,y,p.z+m.z*q),m,uv('skirt',u>1?2-u:u,.35+.6*(y-H+.75)/1.3),[.5,sw(y),.5]))}a.push(row)}for(let j=1;j<3;j++)for(let i=0;i<n;i++)s.i.push(a[j-1][i],a[j][i],a[j][i+1],a[j-1][i],a[j][i+1],a[j-1][i+1])}
  if(!lod)for(let i=0;i<26;i++){const y=H-.2-R()*(long-1),p=pos(y),a=i*GA;p.add(V(Math.cos(a)*.3,0,Math.sin(a)*.3));s.leaf('dead',p,a,-.95-R()*.45,1.5+R()*.5,1.3,.4,1,{fold:.3,ao:.75,sway:sw(y),tone:.3+R()*.5,twist:(R()-.5)*1.2,hub:pos(y),lit:.8})}
  // the crown: young leaves stand up in the middle, old ones droop
  const N=[64,36,20,10][lod],big=[1.08,1.18,1.36,1.75][lod];for(let i=0;i<N;i++){const t=(i+.5)/N,a=i*GA+(R()-.5)*.3,el=mix(1.4,-1.02,t**.9)+(R()-.5)*.22,dying=t>.9;s.leaf(dying?'dead':'fan',hub.clone().add(V(Math.cos(a)*.1,.25*(1-t),Math.sin(a)*.1)),a,el,(1.9+R()*.45)*big,(1.75+R()*.3)*big,.55+R()*.5,lod?1:3,{fold:lod?0:.34,ao:mix(1,.62,t),sway:1,tone:.2+R()*.7,twist:(R()-.5)*.7,hub,lit:.62})}
  return s.geo()}
// stout date palm, 9 m to the crown
function date(lod){const R=seeded('date'),s=new Leafy(),T=9,n=[7,5,1][lod],pts=[],r=[],sw=y=>.5*Math.max(0,y/T)**2;for(let i=0;i<=n;i++){const t=i/n;pts.push(V(.12*Math.sin(t*2.5),-1+t*(T+1),0));r.push(.44+.1*Math.max(0,1-t*5)+.16*Math.max(0,t*5-4))}s.trunk(pts,r,[11,7,5][lod],'date',sw,.95);const hub=V(.07,T,0);
  if(lod<2){s.trunk([V(.07,T-.1,0),V(.07,T+.5,0),V(.07,T+1.1,0)],[.6,.5,.1],[9,6][lod],'date',()=>.5,.6)}
  const N=[62,34,18][lod];for(let i=0;i<N;i++){const t=(i+.5)/N,a=i*GA+(R()-.5)*.3,el=mix(1.4,-.2,t**.8)+(R()-.5)*.2;s.leaf('feather',hub.clone().add(V(Math.cos(a)*.25,.5*(1-t),Math.sin(a)*.25)),a,el,4.1+R()*.9,(lod?1.55:1.35)*(lod===2?1.25:1),1.15+R()*.45,[6,3,2][lod],{fold:lod?0:.55,ao:mix(1,.6,t),sway:.75,tone:.15+R()*.7,twist:(R()-.5)*.8,hub:hub.clone().add(V(0,-1.5,0)),lit:.6})}
  if(!lod)for(let i=0;i<12;i++){const a=i*GA;s.leaf('dead',hub.clone().add(V(0,-.2,0)),a,-1.1-R()*.3,2.2,.9,.2,1,{ao:.6,sway:.5,tone:.3,hub,lit:.7})}
  return s.geo()}
// burnt fan palm: a black pole with a few shrivelled leaves
function burnt(lod){const R=seeded('burnt'),s=new Leafy(),T=17,n=[9,2][lod],pts=[],r=[],pos=y=>V(1.1*(Math.max(0,y)/T)**2,y,0);for(let i=0;i<=n;i++){const t=i/n;pts.push(pos(-1+t*(T+1)));r.push(mix(.25,.15,t)*(1+.12*Math.sin(i*2.1)))}s.trunk(pts,r,[8,4][lod],'char',()=>0,.95);const hub=pos(T);
  for(let i=0;i<[22,10][lod];i++){const a=i*GA;s.leaf('dead',hub.clone().add(V(0,-R()*.8,0)),a,mix(.7,-1.3,(i+.5)/[22,10][lod]),1+R()*.8,.8+R()*.4,.9,lod?1:2,{ao:.32,sway:.2,tone:.1,hub,lit:.6})}return s.geo()}
// snapped fan palm: a splintered stump, and the top lying along +x
function snap(lod){const R=seeded('snap'),s=new Leafy(),n=[4,1][lod],T=4.2,pts=[],r=[];for(let i=0;i<=n;i++){pts.push(V(0,-1+i/n*(T+1),0));r.push(mix(.36,.21,i/n))}s.trunk(pts,r,[9,5][lod],'bark',()=>0,.95);
  if(!lod)for(let i=0;i<11;i++){const a=i/11*TAU;s.leaf('date',V(Math.cos(a)*.15,T-.1,Math.sin(a)*.15),a,1.35+R()*.15,.25+R()*.75,.12,.1,1,{taper:.9,ao:.9,sway:0,tone:.8,hub:V(0,T-1,0)})}
  // the fallen part, built upright then laid down
  const f=new Leafy(),L=12.5,m=[8,2][lod],P=[],Q=[];for(let i=0;i<=m;i++){const t=i/m;P.push(V(.25*Math.sin(t*3),t*L,0));Q.push(mix(.2,.155,t))}f.trunk(P,Q,[8,4][lod],'bark',()=>0,.85);const hub=V(0,L+.1,0);
  for(let i=0;i<[44,22][lod];i++){const N=[44,22][lod],t=(i+.5)/N,a=i*GA;f.leaf(t>.45?'dead':'fan',hub,a,mix(1.3,-1.1,t)+(R()-.5)*.3,1.7+R()*.5,1.6,.5,lod?1:2,{fold:lod?0:.3,ao:.72,sway:0,tone:.2+R()*.5,hub,lit:.5})}
  const o=s.p.length/3,a=.13;for(let i=0;i<f.p.length;i+=3){const x=f.p[i],y=f.p[i+1],z=f.p[i+2];let py=.19+x*Math.cos(a)+Math.sin(a)*Math.max(0,1.4-y)*.5;const far=y>L-1.5;if(far&&py<.05)py=.05+.06*Math.abs(Math.sin(i));if(py<.02)py=.02;s.p.push(1.1+y,py,z);const nx=f.n[i],ny=f.n[i+1],nz=f.n[i+2];s.n.push(ny,nx,nz)}
  for(let i=0;i<f.t.length;i++)s.t.push(f.t[i]);for(const c of f.c)s.c.push(c);for(let i=0;i<f.i.length;i+=3)s.i.push(f.i[i]+o,f.i[i+2]+o,f.i[i+1]+o);return s.geo()}
function agave(lod){const R=seeded('agave'),s=new Leafy(),N=lod?18:30;for(let i=0;i<N;i++){const t=(i+.5)/N,a=i*GA;s.leaf('agave',V(Math.cos(a)*.05,.03,Math.sin(a)*.05),a,mix(1.45,.22,t),.72+.4*t+R()*.12,lod?.24:.17,-.12+R()*.3,lod?1:3,{fold:lod?0:.45,taper:.88,ao:mix(1,.7,t),sway:0,tone:.3+R()*.5,lit:.35})}return s.geo()}
function pear(lod){const R=seeded('pear'),s=new Leafy(),n=lod?5:9,m=lod?2:4;const pad=(at,az,tilt,h,w)=>{const o=V(Math.cos(az),0,Math.sin(az)),side=V(-Math.sin(az),0,Math.cos(az)),up=o.clone().multiplyScalar(Math.sin(tilt)).addScaledVector(UP,Math.cos(tilt)),f=V().crossVectors(side,up),rows=[];
    for(let j=0;j<=m;j++){const b=(j/m-.5)*Math.PI,row=[];for(let i=0;i<=n;i++){const a=i/n*TAU,c=Math.cos(b),q=at.clone().addScaledVector(up,h/2+Math.cos(a)*c*h/2).addScaledVector(side,Math.sin(a)*c*w/2*(1+.18*Math.cos(a))).addScaledVector(f,Math.sin(b)*.045),nn=f.clone().multiplyScalar(Math.sin(b)*1.3).addScaledVector(up,Math.cos(a)*c).addScaledVector(side,Math.sin(a)*c).normalize();row.push(s.v(q,nn,uv('pad',.5+Math.sin(a)*c*.48,.5+Math.cos(a)*c*.48),[Math.min(1,.55+q.y*.6),0,.3+R()*.05+az%1*.4]))}if(j)for(let i=0;i<n;i++){const q=rows[j-1];s.i.push(q[i],row[i],row[i+1],q[i],row[i+1],q[i+1])}rows.push(row)}return at.clone().addScaledVector(up,h*.93)};
  for(let k=0;k<5;k++){const a=k*GA;let p=V(Math.cos(a)*.34,-.06,Math.sin(a)*.34),z=a;for(let j=0;j<3;j++){const t=.15+R()*.45,h=.36+R()*.14;const q=pad(p,z,t,h,h*.8);if(j===1)pad(q,z+1.6,.7,.28,.23);p=q;z+=.9*(R()-.5)*2}}return s.geo()}
// name: the versions of each, near to far
export const palmShapes=()=>({fanA:[0,1,2,3].map(l=>fan(0,.7,l)),fanB:[0,1,2,3].map(l=>fan(1,2.3,l)),date:[0,1,2].map(date),burnt:[0,1].map(burnt),snap:[0,1].map(snap),agave:[0,1].map(agave),pear:[0,1].map(pear)});
export const FAN=H;
