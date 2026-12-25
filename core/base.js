// Pieces every building can share: walls with openings, doors, windows, stairs, railings, barriers, antennas, lights, generators.
// Each one draws into a Builder at the local origin, in metres, true to human scale: doors 2.1 m, steps 0.18 m, railings 1.1 m.
// Pieces that hang on a wall use one frame: x along the wall, y up, z out of the wall. onWall() turns that frame to face any side.
import * as THREE from 'three';
import {MAT,PAINT} from './parts.js';
const {fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,olive:OLV,canvas:CANV,canvasDark:CAN2,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT;
const {PI,sin,cos,min,max,abs,hypot,ceil,round}=Math,V=(x,y,z)=>new THREE.Vector3(x,y,z);

// ---------- colours made from the shared palette, and small helpers
export const shade=(m,k,o={})=>({...m,...o,c:m.c.map(v=>v*k)});
export const mix=(a,b,t,o={})=>({...a,...o,c:a.c.map((v,i)=>v+(b.c[i]-v)*t)});
// the blue of the Russian flag. A darker or greener one turns green in the low sun
export const FLAGBLUE={...WHT,c:[.017,.043,.165],r:.95,m:0};
export const CONCRETE=shade(WHT,.40,{r:.95,p:.45}),CONCRETE_DARK=shade(WHT,.27,{r:.96,p:.45}),EARTH=mix(CANV,STEEL,.35,{r:.98,m:0}),SANDBAG=shade(CANV,1.12),
  LAMP=shade(WHT,2.2,{r:.95}),RADOME=shade(WHT,.80,{r:.62,p:.25});
// paint on a building: walls stand still, so they carry fewer chips and streaks than a vehicle
export const still=(m,p=.45)=>({...m,p});
export const FACE={right:0,front:PI/2,left:PI,back:-PI/2};
export const onWall=(b,face,x,y,z,f)=>{b.at(x,y,z,0,typeof face==='string'?FACE[face]:face,0);f(b);b.pop();return b};
// a builder whose thicker bars and pipes have closed ends: const Builder=capped(Surfaced)
export const capped=B=>class extends B{bar(a,c,r,mat,seg=7){if(r<.02)return super.bar(a,c,r,mat,seg);const g=new THREE.TubeGeometry(new THREE.LineCurve3(V(...a),V(...c)),1,r,seg),p=g.attributes.position,d=V(...c).sub(V(...a)).normalize(),at=k=>Array.from({length:seg},(_,i)=>V(p.getX(k+i),p.getY(k+i),p.getZ(k+i)));this.geo(g,mat);
  for(const[k,n]of[[0,d.clone().negate()],[seg+1,d]]){const P=at(k);if(P[1].clone().sub(P[0]).cross(P[2].clone().sub(P[0])).dot(n)<0)P.reverse();this.fan(P,P.map(()=>n),mat,0)}return this}};
// repeatable pseudo-random numbers, so both players see the same scatter
export const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const torus=(b,x,y,z,r,t,mat,rx=0,ry=0,rz=0,n=16)=>b.at(x,y,z,rx,ry,rz).geo(new THREE.TorusGeometry(r,t,5,n),mat).pop();
export const line=(b,pts,r,mat,seg=6)=>{for(let i=1;i<pts.length;i++)b.bar(pts[i-1],pts[i],r,mat,seg);return b};
const heads=(b,list,mat=STEEL,r=.016,h=.012)=>{for(const[x,y,z]of list)b.at(x,y,z,0,-PI/2,0).lathe([[0,r],[h,r*.9],[h,0]],6,mat).pop()}; // bolt heads on a wall
export {heads};
// a curved surface given by f(u,v), u and v from 0 to 1. both: seen from either side
export function surface(b,f,nu,nv,mat,both=false,edge=0){const P=[];for(let i=0;i<=nu;i++){P.push([]);for(let j=0;j<=nv;j++)P[i].push(V(...f(i/nu,j/nv)))}
  const N=P.map((q,i)=>q.map((p,j)=>P[min(nu,i+1)][j].clone().sub(P[max(0,i-1)][j]).cross(q[min(nv,j+1)].clone().sub(q[max(0,j-1)])).normalize()));
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],p=q.map(([a,c])=>P[a][c]),n=q.map(([a,c])=>N[a][c]);b.fan(p,n,mat,edge);if(both)b.fan([...p].reverse(),n.map(v=>v.clone().negate()).reverse(),mat,edge)}
  return b}

// ---------- walls
// cuts a rectangle into pieces along us and vs and leaves out the holes [u0,u1,v0,v1]
function pieces(us,vs,holes){const S=a=>[...new Set(a.map(v=>+v.toFixed(4)))].sort((p,q)=>p-q),U=S(us),W=S(vs),out=[];
  for(let i=0;i<U.length-1;i++)for(let j=0;j<W.length-1;j++){const u=(U[i]+U[i+1])/2,v=(W[j]+W[j+1])/2;if(U[i+1]-U[i]>.03&&W[j+1]-W[j]>.03&&!holes.some(h=>u>h[0]&&u<h[1]&&v>h[2]&&v<h[3]))out.push([U[i],U[i+1],W[j],W[j+1]])}return out}
// a wall L long with bolted panels on the outside. holes: openings. pitch: panel width. rows: heights of the level joints
export function wall(b,L,y0,y1,{holes=[],t=.22,mat,core,pitch=1.22,rows=[],skin=.045,gap=.010,bolt=true,bevel=.010}={}){
  for(const[u0,u1,v0,v1]of pieces([0,L,...holes.flatMap(h=>[h[0],h[1]])],[y0,y1,...holes.flatMap(h=>[h[2],h[3]])],holes))b.box((u0+u1)/2,(v0+v1)/2,-t/2,u1-u0,v1-v0,t,.001,core);
  const n=max(1,round(L/pitch)),us=Array.from({length:n+1},(_,i)=>i/n*L),keep=us.filter(u=>!holes.some(h=>abs(u-h[0])<.3||abs(u-h[1])<.3)||u===0||u===L);
  for(const[u0,u1,v0,v1]of pieces([...keep,...holes.flatMap(h=>[h[0],h[1]])],[y0,y1,...rows,...holes.flatMap(h=>[h[2],h[3]])],holes)){
    b.box((u0+u1)/2,(v0+v1)/2,skin/2,u1-u0-gap,v1-v0-gap,skin,bevel,mat);
    if(bolt&&u1-u0>.35&&v1-v0>.35)heads(b,[[u0+.07,v0+.07,skin],[u1-.07,v0+.07,skin],[u0+.07,v1-.07,skin],[u1-.07,v1-.07,skin]],core)}
  return b}
// frame round an opening
export function frame(b,u0,u1,v0,v1,mat,{w=.09,d=.09,sill=true}={}){b.box((u0+u1)/2,v1+w/2,d/2,u1-u0+w*2,w,d,.012,mat);if(sill)b.box((u0+u1)/2,v0-w/2,d/2+.02,u1-u0+w*2+.06,w,d+.04,.012,mat);
  for(const[u,s]of[[u0,-1],[u1,1]])b.box(u+s*w/2,(v0+v1)/2,d/2,w,v1-v0,d,.012,mat);return b}
// one-piece steel door for people, shut, in its frame. Stands on y=0
export function door(b,mat,dark,{w=.95,h=2.1,slit=true,lamp=true,side=1}={}){
  frame(b,-w/2,w/2,0,h,dark,{sill:false,d:.12});b.box(0,h/2+.01,.03,w-.02,h-.03,.05,.010,mat);b.box(0,.02,.06,w,.04,.14,.008,DARK);
  b.box(0,h*.26,.062,w-.26,h*.34,.014,.010,mat);b.box(0,h*.72,.062,w-.26,h*.38,.014,.010,mat);
  if(slit){b.box(side*.10,h*.77,.075,.24,.36,.022,.008,dark);b.box(side*.10,h*.77,.088,.17,.29,.006,.002,GLASS)}
  for(const y of[.3,h/2,h-.3])b.post(-side*(w/2-.005),y-.07,.075,.017,.14,STEEL,8,.003);
  b.box(side*(w/2-.11),1.02,.065,.06,.22,.02,.006,DARK);b.bar([side*(w/2-.11),1.05,.10],[side*(w/2-.25),1.05,.10],.012,STEEL,6);b.bar([side*(w/2-.11),1.05,.06],[side*(w/2-.11),1.05,.105],.012,STEEL,6);
  b.box(0,h+.30,.18,w+.5,.045,.36,.010,dark);
  if(lamp)bulkhead(b.at(side*(w/2+.32),h-.12,0)),b.pop();return b}
// round-cornered wall lamp behind a wire guard
export function bulkhead(b){b.box(0,0,.03,.15,.24,.06,.014,DARK);b.box(0,0,.075,.10,.19,.05,.022,LAMP);for(const y of[-.05,.05])line(b,[[-.065,y,.06],[-.06,y,.112],[.06,y,.112],[.065,y,.06]],.005,DARK,4);line(b,[[0,-.11,.06],[0,-.10,.112],[0,.10,.112],[0,.11,.06]],.005,DARK,4);return b}
// window with thick dark glass. bars: upright bars across it. shutter: armoured plate propped open above
export function windowUnit(b,mat,dark,{w=1.2,h=.7,n=2,shutter=true,out=.5}={}){
  frame(b,-w/2,w/2,-h/2,h/2,dark,{w:.075,d:.10});b.box(0,0,-.02,w,h,.05,.002,GLASS);for(let i=1;i<n;i++)b.box(-w/2+i*w/n,0,.03,.05,h,.08,.008,dark);
  if(shutter){b.at(0,h/2+.10,.09,-.42,0,0).box(0,0,out/2,w+.16,.035,out,.008,mat).pop();for(const s of[-1,1]){b.bar([s*(w/2+.02),h/2-.06,.09],[s*(w/2+.02),h/2+.10+out*.36,.08+out*.75],.010,DARK,5)}
    b.at(-w/2,h/2+.10,.09).cyl(0,w,.02,STEEL,8,.003).pop()}
  return b}
// slatted air vent
export function louvre(b,w,h,dark,mat,n=round(h/.085)){b.box(0,0,.006,w,h,.012,.002,HOLE);frame(b,-w/2,w/2,-h/2,h/2,mat,{w:.05,d:.07});for(let i=0;i<n;i++)b.at(0,-h/2+(i+.5)*h/n,.035,.65,0,0).box(0,0,0,w,.010,h/n*.98,.002,dark).pop();return b}

// ---------- stairs, railings, ladders
// steel stairs that climb along +x from the origin. Returns the height gained
export function stairs(b,n,mat,dark,{rise=.18,run=.27,w=1.0,rails=[1,-1]}={}){const H=n*rise,L=n*run;
  for(let i=0;i<n;i++){const x=i*run,y=(i+1)*rise;b.box(x+run/2,y-.018,0,run+.03,.036,w-.07,.006,dark);b.box(x+.005,y-.018,0,.03,.042,w-.07,.006,STEEL);for(const z of[-.25,0,.25])b.box(x+run/2+.02,y+.002,z*w,run-.07,.008,w*.16,.002,DARK)}
  for(const s of[-1,1])b.prism([[-.06,-.02],[.24,-.02],[L+.02,H-.24],[L+.02,H+.02],[L-.16,H+.02],[-.06,.16]],s*w/2-.02,s*w/2+.02,.006,mat);
  for(const s of rails){const z=s*(w/2),P=[];for(let i=0;i<=n;i+=max(1,round(n/ceil(L/1.25))))P.push(i);for(const i of P){const x=min(i*run+.1,L-.02),y=min(i,n-1)*rise+rise*.4;b.bar([x,y,z],[x,y+1.1+rise*.4,z],.021,mat,7)}
    const a=.1,e=P.at(-1)*run+.1;for(const q of[1.1,.58])b.bar([a,rise*.8+q,z],[min(e,L),rise*.8+q+(min(e,L)-a)*rise/run,z],q>1?.021:.015,mat,7)}
  return H}
// railing 1.1 m high along a list of floor points, with a middle rail and a kick plate
export function railing(b,pts,mat,{h=1.1,kick=true,gap=1.35}={}){for(let i=1;i<pts.length;i++){const a=V(...pts[i-1]),c=V(...pts[i]),d=c.clone().sub(a),L=d.length(),n=max(1,ceil(L/gap));
    for(let k=i===1?0:1;k<=n;k++){const p=a.clone().addScaledVector(d,k/n);b.bar(p.toArray(),[p.x,p.y+h,p.z],.021,mat,7);b.box(p.x,p.y+.008,p.z,.11,.016,.11,.004,mat)}
    for(const[y,r]of[[h,.022],[h*.54,.015]])b.bar([a.x,a.y+y,a.z],[c.x,c.y+y,c.z],r,mat,7);
    if(kick)b.at(...a.clone().add(c).multiplyScalar(.5).toArray(),0,-Math.atan2(d.z,d.x),0).box(0,.075,0,L,.12,.010,.003,mat).pop()}
  return b}
// ladder standing out from a wall, with a safety cage from cage metres up
export function ladder(b,y0,y1,mat,{w=.42,cage=0}={}){for(const s of[-1,1]){b.bar([s*w/2,y0,.17],[s*w/2,y1,.17],.020,mat,7);for(let y=y0+.4;y<y1;y+=1.4)b.bar([s*w/2,y,0],[s*w/2,y,.17],.014,mat,5)}
  for(let y=y0+.25;y<y1-.05;y+=.28)b.bar([-w/2,y,.17],[w/2,y,.17],.012,mat,6);
  if(cage){const R=.36,ring=a=>[cos(a)*R,sin(a)*R+.40];for(let y=cage;y<=y1+.01;y+=.8)line(b,[[-w/2,y,.17],...[...Array(7).keys()].map(i=>{const q=ring(PI-i*PI/6);return[q[0],y,q[1]]}),[w/2,y,.17]],.011,mat,5);for(const a of[.15,.5,.85]){const q=ring(PI*(1-a));b.bar([q[0],cage,q[1]],[q[0],y1,q[1]],.010,mat,5)}}
  return b}

// ---------- barriers
// earth-filled wire baskets lined with cloth. n cells along x, centred. 1.37 m high and 1.06 m deep by default, as sold. lip also draws the inside of the cloth above the earth
export function basketWall(b,n,{h=1.37,d=1.06,cell=1.11,cloth=CANV,fill=EARTH,seed=1,lip=false}={}){const L=n*cell,R=dice(seed*977),wire=shade(WHT,.42,{r:.7,m:.3});
  for(let i=0;i<n;i++){const x=-L/2+(i+.5)*cell,k=.07+R()*.05,tone=shade({...cloth,sheet:4},.86+R()*.24),lean=(R()-.5)*.03;
    for(const s of[-1,1]){const z=v=>s*(d/2-.05+lean*s*v);
      const cover=(u,v)=>{const p=s>0?u:1-u;return[x+(p-.5)*cell,v*h,z(v)+s*k*sin(PI*u)**.6*(.35+.65*sin(PI*min(1,v*1.15+.05)))*(1+.18*sin(v*17+i*2+u*5))]};surface(b,cover,7,6,tone);if(lip)surface(b,(u,v)=>cover(1-u,.8+v*.2),7,2,tone);
      // wire mesh over the cloth
      const q=s*(d/2+.045);for(let j=0;j<=9;j++)b.bar([x-cell/2+j*cell/9,0,q],[x-cell/2+j*cell/9,h+.02,q],.0055,wire,3);for(let j=0;j<=11;j++)b.bar([x-cell/2,j*h/11,q],[x+cell/2,j*h/11,q],.0055,wire,3);
      b.bar([x-cell/2,0,q],[x-cell/2,h+.05,q],.016,wire,5)}
    // heaped fill
    surface(b,(u,v)=>[x+(u-.5)*cell,h-.09+.12*sin(PI*u)*sin(PI*v)+.05*sin(u*7+i*3)*cos(v*6+i),(.5-v)*(d-.02)],6,6,shade(fill,.9+R()*.25))}
  for(const s of[-1,1]){const x=s*(L/2);const end=(u,v)=>[x+s*.05*sin(PI*u)*sin(PI*v),v*h,(s>0?.5-u:u-.5)*(d-.03)];surface(b,end,4,4,cloth);if(lip)surface(b,(u,v)=>end(1-u,.75+v*.25),4,1,cloth);for(let j=0;j<=9;j++)b.bar([x+s*.055,0,(j/9-.5)*d],[x+s*.055,h+.02,(j/9-.5)*d],.0055,wire,3);for(let j=0;j<=11;j++)b.bar([x+s*.055,j*h/11,-d/2],[x+s*.055,j*h/11,d/2],.0055,wire,3);for(const q of[-1,1])b.bar([x,0,q*(d/2+.045)],[x,h+.05,q*(d/2+.045)],.016,wire,5)}
  return b}
// sandbags laid like bricks along a path of [x,z] points, rows high
export function sandbags(b,path,rows,{y=0,mat=SANDBAG,seed=1,seg=9}={}){const R=dice(seed*131),D=path.slice(1).map((p,i)=>hypot(p[0]-path[i][0],p[1]-path[i][1])),T=D.reduce((a,v)=>a+v,0),P=t=>{let i=0;while(i<D.length-1&&t>D[i]){t-=D[i];i++}const a=path[i],c=path[i+1],k=t/D[i];return[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k,-Math.atan2(c[1]-a[1],c[0]-a[0])]};
  for(let r=0;r<rows;r++)for(let t=(r%2?.46:.23);t<T-.12;t+=.46){const[x,z,a]=P(t);b.at(x,y+.075+r*.128,z,(R()-.5)*.08,a+(R()-.5)*.14,(R()-.5)*.08).bag(0,0,0,.50,.17,.31,shade(mat,.82+R()*.34),r*7+t*3+seed,seg).pop()}
  return b}
// tall cast concrete wall unit with a wide foot, w along x
export function blastWall(b,{w=1.5,h=3.0,mat=CONCRETE}={}){b.at(0,0,0,0,PI/2,0).prism([[-.55,0],[.55,0],[.55,.18],[.17,.52],[.10,h],[-.10,h],[-.17,.52],[-.55,.18]],-w/2+.008,w/2-.008,.022,mat).pop();
  for(const s of[-1,1]){torus(b,s*w*.27,h+.02,0,.055,.014,STEEL,0,0,0,10);for(const y of[.9,h-.6])for(const z of[-1,1])b.at(s*w*.27,y,z*(.17-(y-.52)/(h-.52)*.07-.004),z<0?PI:0,0,0).at(0,0,0,0,-PI/2,0).cyl(-.01,.006,.035,shade(mat,.6),8,.002).pop().pop()}return b}
export function bollard(b,mat,{h=.95}={}){b.post(0,0,0,.085,h,mat,14,.03);b.post(0,h*.62,0,.088,.10,WHT,14,.002);b.post(0,h*.80,0,.088,.07,WHT,14,.002);b.post(0,0,0,.14,.02,DARK,12,.004);return b}

// ---------- antennas and masts
// three-sided lattice mast. s0,s1: width at the bottom and the top
export function lattice(b,h,mat,{s0=.55,s1=.34,bays=round(h/.75),y0=0}={}){const at=(k,y)=>{const s=(s0+(s1-s0)*(y/h))/1.732,a=k/3*2*PI;return[cos(a)*s,y0+y,sin(a)*s]};
  for(let k=0;k<3;k++){b.bar(at(k,0),at(k,h),.026,mat,7);for(let i=0;i<bays;i++){const y=i*h/bays,z=(i+1)*h/bays;b.bar(at(k,z),at(k+1,z),.012,mat,4);b.bar(at(k+(i%2),y),at(k+1-(i%2),z),.012,mat,4)}b.box(...at(k,.01),.17,.03,.17,.005,mat)}
  for(let i=1;i<4;i++){const y=h*i/4+.05;for(let k=0;k<3;k++)b.box(...at(k,y),.075,.05,.075,.006,STEEL)}return b}
export function whip(b,h,lean=.05){b.post(0,0,0,.055,.10,DARK,12);b.post(0,.09,0,.028,.18,RUB,10);b.tube([[0,.25,0],[lean*.2,h*.45,0],[lean*.7,h*.8,lean*.2],[lean*1.5,h,lean*.4]],.009,DARK,5,10);return b}
// dish that faces +x, centred on the origin, with its feed on three struts
export function dish(b,r,mat,back=mat){const D=r*.30,q=n=>[...Array(n+1).keys()].map(i=>i/n),Z=t=>-D+D*t*t;b.lathe([...q(7).map(t=>[Z(t)-.035,r*t]),[.0,r+.012],[.02,r+.012],...q(7).reverse().map(t=>[Z(t),max(0,(r-.01)*t)])],40,mat);
  for(let i=0;i<10;i++){const a=i/10*2*PI;line(b,[.25,.55,.95].map(t=>[Z(t)-.055,cos(a)*r*t,sin(a)*r*t]),.018,back,4)}
  b.cyl(-D-.22,-D-.03,r*.24,back,20,.015);const f=r*.80;for(let i=0;i<3;i++){const a=(i+.5)/3*2*PI;b.bar([Z(.86),cos(a)*r*.86,sin(a)*r*.86],[f-.05,cos(a)*.05,sin(a)*.05],.013,DARK,5)}b.at(f-.12,0,0).lathe([[0,0],[0,.06],[.06,.045],[.22,.045],[.24,.03],[.24,0]],14,DARK).pop();return b}
// weather cover for a dish: a ball made of flat triangular panels with dark seams, cut flat at the bottom
export function radome(b,r,mat,{cut=-.62}={}){const seam=shade(mat,.55);b.geo(new THREE.SphereGeometry(r*.965,36,24),seam);
  const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position;for(let i=0;i<p.count;i+=3){const t=[0,1,2].map(k=>V().fromBufferAttribute(p,i+k)),c=t[0].clone().add(t[1]).add(t[2]).divideScalar(3);if(c.y<cut*r)continue;const n=c.clone().normalize(),q=t.map(v=>v.lerp(c,.016)),e=q.map(v=>v.clone().lerp(c,.03).addScaledVector(n,.006));
    b.tri(e,e.map(v=>v.clone().normalize().lerp(n,.55).normalize()),mat,0);for(let k=0;k<3;k++){const m=(k+1)%3;b.fan([q[k],q[m],e[m],e[k]],[n,n,n,n],mat,.6)}}
  return b}

// ---------- plant and services
// air-conditioning unit, 1.1 x 0.95 x 0.8 m, standing on y=0. Grille on +z, fan on top
export function acUnit(b,mat,dark){b.box(0,.08,0,1.08,.10,.76,.01,DARK);b.box(0,.52,0,1.1,.80,.78,.022,mat);b.at(0,.54,.39);b.box(0,0,.002,.92,.58,.01,.002,HOLE);for(let i=0;i<13;i++)b.box(0,-.27+i*.045,.012,.92,.014,.02,.003,dark);frame(b,-.46,.46,-.29,.29,mat,{w:.03,d:.03});b.pop();
  b.post(0,.915,0,.33,.05,dark,26,.008);b.post(0,.945,0,.29,.022,HOLE,24,.002);b.post(0,.95,0,.07,.03,DARK,12,.004);for(let i=0;i<5;i++){const a=i/5*2*PI;b.at(0,.962,0,0,a,0).box(.17,0,0,.22,.006,.09,.002,DARK).pop()}for(const r of[.16,.29])torus(b,0,.985,0,r,.006,STEEL,PI/2,0,0,20);for(let i=0;i<6;i++){const a=i/6*PI;b.bar([cos(a)*.31,.978,sin(a)*.31],[-cos(a)*.31,.978,-sin(a)*.31],.005,STEEL,4)}
  heads(b,[[-.50,.18,.39],[.50,.18,.39],[-.50,.87,.39],[.50,.87,.39]]);for(const y of[.34,.42])b.tube([[.55,y,-.2],[.66,y,-.2],[.68,y-.1,-.24],[.68,.05,-.26]],.022,RUB,6,8);b.box(.555,.70,.1,.02,.22,.30,.006,dark);return b}
// field generator 2.9 m long, 1.1 m wide, 1.6 m high on a skid. Control panel on +z
export function generator(b,mat,dark){for(const s of[-1,1])b.prism([[-1.45,.06],[-1.36,0],[1.36,0],[1.45,.06],[1.45,.18],[-1.45,.18]],s*.44-.05,s*.44+.05,.012,DARK);
  b.box(0,.30,0,2.8,.24,1.06,.02,dark);b.prism([[-1.40,.42],[1.40,.42],[1.40,1.38],[1.30,1.50],[-1.30,1.50],[-1.40,1.38]],-.53,.53,.025,mat);
  for(const s of[-1,1]){b.push(new THREE.Matrix4().makeRotationY(s>0?0:PI));b.at(0,0,.53);
    for(const x of[-.92,-.10]){b.box(x,.93,.008,.78,.86,.022,.010,mat);for(const y of[.62,1.22])b.post(x-.385,y-.05,.024,.014,.10,STEEL,7,.003);b.box(x+.30,.93,.024,.05,.14,.02,.006,DARK)}
    b.at(-.10,1.12,.02);louvre(b,.50,.26,dark,mat,4);b.pop();b.at(.86,1.02,.004);if(s>0){b.box(0,0,.012,.66,.62,.03,.010,dark);b.box(-.12,.13,.03,.26,.18,.01,.004,GLASS);for(let i=0;i<5;i++)b.at(-.24+i*.12,-.08,.024,0,-PI/2,0).cyl(0,.03,.018,i===0?RED:i===3?BRASS:DARK,10,.003).pop();for(const x of[-.17,.05,.22])b.at(x,-.20,.024,0,-PI/2,0).cyl(0,.05,.045,DARK,14,.006).pop();for(const x of[.12,.24])b.at(x,.15,.024,0,-PI/2,0).cyl(0,.016,.045,WHT,16,.004).pop()}else louvre(b,.60,.56,dark,mat,7);b.pop();
    b.pop();b.pop()}
  for(const s of[-1,1]){b.at(s*1.40,.95,0,0,s*PI/2,0);louvre(b,.80,.66,dark,mat,8);b.pop();torus(b,s*.75,1.52,0,.06,.015,STEEL,0,0,0,12)}
  b.post(-.98,1.48,-.24,.06,.42,DARK,14,.006);b.at(-.98,1.90,-.24,0,PI,.5).cyl(-.02,.20,.06,DARK,14,.004).pop();b.post(.95,1.49,.30,.07,.05,dark,16);b.box(.2,1.51,0,.9,.03,.7,.010,dark);return b}
// two floodlights on a pole, facing +x
export function floodlight(b,h,mat){b.box(0,.02,0,.36,.04,.36,.008,mat);b.post(0,.03,0,.055,h,mat,12,.006);for(const s of[-1,1])b.bar([s*.15,.04,0],[0,.35,0],.012,mat,5);b.box(0,h,0,.07,.07,1.1,.01,mat);
  for(const s of[-1,1]){b.at(.10,h+.05,s*.36,0,0,-.42);b.box(0,0,0,.14,.30,.40,.022,DARK);b.box(.075,0,0,.012,.25,.35,.003,shade(WHT,1.15));for(let i=0;i<5;i++)b.box(-.09,-.11+i*.055,0,.06,.012,.34,.003,DARK);b.box(.12,.155,0,.14,.012,.40,.003,DARK);b.pop()}
  b.box(.075,1.25,0,.10,.30,.22,.012,DARK);b.tube([[.06,1.1,.03],[.075,.5,.05],[.07,.05,.08]],.012,RUB,5,6);return b}
// camouflage net: strips of cloth tied over cord, following f(u,v). mats: the cloth colours
export function camoNet(b,f,mats,{n=2200,seed=3,nu=10,nv=8,size=1}={}){const R=dice(seed*7001),P=(u,v)=>V(...f(u,v));
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const e=i===0||i===nu,g=j===0||j===nv;if(i<nu)b.bar(f(i/nu,j/nv),f((i+1)/nu,j/nv),g?.014:.005,STRAP,g?5:3);if(j<nv)b.bar(f(i/nu,j/nv),f(i/nu,(j+1)/nv),e?.014:.005,STRAP,e?5:3)}
  for(let i=0;i<n;i++){const u=R(),v=R(),p=P(u,v),a=P(min(1,u+.02),v).sub(P(max(0,u-.02),v)).normalize(),c=P(u,min(1,v+.02)).sub(P(u,max(0,v-.02))).normalize(),N=a.clone().cross(c).normalize(),w=R()*2*PI,d=a.clone().multiplyScalar(cos(w)).addScaledVector(c,sin(w)),e=N.clone().cross(d),l=(.08+R()*.09)*size,k=(.034+R()*.036)*size,up=(R()-.5)*.045*size,q=(x,y,h)=>p.clone().addScaledVector(d,x).addScaledVector(e,y).addScaledVector(N,h),m=shade(mats[(R()*mats.length)|0],.8+R()*.4);
    const A=[q(-l,-k,up),q(l,-k,-up),q(l*.8,k,-up*.4+.02),q(-l*.9,k,up*.6-.02)],n1=N.clone().addScaledVector(d,(R()-.5)*.7).addScaledVector(e,(R()-.5)*.7).normalize(),n2=n1.clone().negate();b.fan(A,[n1,n1,n1,n1],m,0);b.fan([...A].reverse(),[n2,n2,n2,n2],m,0)}
  return b}
// flag streaming from a pole towards -x. bands(u,v) gives the colour at u along and v up
export function flag(b,w,h,bands,nu=20,nv=13,dots=[]){const f=(u,v)=>[-u*w,v*h-.10*u*u*h+.02*sin(u*8),(.10*sin(u*7.5+v*.8)+.04*sin(u*15+v*2))*u**.5*w*.55];
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const g=(u,v)=>f((i+u)/nu,(j+v)/nv);surface(b,g,1,1,bands((i+.5)/nu,(j+.5)/nv),true)}
  for(const[u,v,s]of dots)for(const o of[-1,1]){const g=(a,c)=>{const p=f(u+(a-.5)*s/w,v+(c-.5)*s/h);p[2]+=o*.006;return p};surface(b,o>0?(a,c)=>g(1-a,c):g,1,1,shade(WHT,.9,{r:.95}),false)}return b}

// ---------- stores and workshop kit
// sheet: which surface sheet it gets on a building that uses core/surface.js. 1 is paint, 4 is canvas
export function crate(b,w,h,d,mat=OLV){mat={sheet:1,...mat};b.box(0,h/2,0,w,h,d,.012,mat);for(const s of[-1,1]){b.box(s*w*.34,h/2,0,.05,h+.012,d+.02,.006,shade(mat,.75));b.box(0,h*.80,s*(d/2+.004),w*.98,.014,.012,.003,shade(mat,.6));b.box(s*w*.17,h*.72,d/2+.012,.05,.08,.018,.004,STEEL);line(b,[[s*(w/2),h*.55,-.07],[s*(w/2+.035),h*.5,-.05],[s*(w/2+.035),h*.5,.05],[s*(w/2),h*.55,.07]],.009,STRAP,4)}return b}
export function jerryCan(b,mat=OLV){mat={sheet:1,...mat};b.box(0,.225,0,.34,.43,.155,.03,mat);b.box(0,.225,.078,.22,.26,.012,.006,shade(mat,.85));for(const z of[-.045,0,.045])b.box(0,.475,z,.18,.018,.018,.005,mat);b.post(.12,.43,0,.028,.06,DARK,10,.005);return b}
export function drum(b,mat){mat={sheet:1,...mat};b.lathe([[0,0],[0,.28],[.02,.29],[.28,.29],[.29,.30],[.31,.30],[.32,.29],[.56,.29],[.57,.30],[.59,.30],[.60,.29],[.86,.29],[.88,.28],[.87,.27],[.87,0]],24,mat);return b}
export const barrel=(b,x,y,z,mat)=>{b.at(x,y,z,0,0,PI/2);drum(b,mat);b.pop();b.at(x+.15,y+.87,z);b.post(0,0,0,.03,.025,STEEL,8,.004);b.pop()};
// open steel shelves along x with stores on them, backs at z=0
export function shelves(b,w,h,levels,mats,{d=.55,seed=1}={}){const R=dice(seed*331);for(const s of[-1,1])for(const z of[.03,d-.03])b.box(s*(w/2-.02),h/2,z,.045,h,.045,.005,DARK);
  for(let i=0;i<levels;i++){const y=.12+i*(h-.2)/levels;b.box(0,y,d/2,w-.04,.03,d-.03,.005,STEEL);let x=-w/2+.10;const room=(h-.2)/levels-.10;while(x<w/2-.35){const k=.28+R()*.30,q=min(room,.18+R()*.28),c=mats[(R()*mats.length)|0];if(x+k>w/2-.08)break;
      if(R()<.75){b.at(x+k/2,y+.015,d/2);crate(b,k,q,d*.75,c);b.pop()}else for(let j=0;j<2;j++)b.post(x+.09+j*.17,y+.015,d/2,.075,q*.85,c,12,.01);x+=k+.05}}
  return b}
export function workbench(b,w){b.box(0,.88,.36,w,.06,.72,.010,shade(CANV,.8));for(const s of[-1,1])for(const z of[.06,.66])b.box(s*(w/2-.05),.43,z,.06,.86,.06,.006,DARK);b.box(0,.22,.36,w-.1,.03,.62,.005,STEEL);b.box(w*.28,.70,.40,.5,.28,.58,.01,RED);for(const y of[.62,.74])b.box(w*.28,y,.70,.24,.018,.018,.004,STEEL);
  // vice, toolbox, lamp
  b.box(-w*.36,.96,.60,.12,.10,.14,.012,DARK);b.box(-w*.36,1.03,.64,.16,.08,.05,.008,STEEL);b.box(-w*.36,1.03,.72,.16,.08,.04,.008,STEEL);b.bar([-w*.36,.99,.6],[-w*.36,.99,.86],.013,STEEL,6);b.box(.05,1.0,.34,.42,.18,.20,.012,RED);b.bar([-.10,1.12,.34],[.20,1.12,.34],.010,DARK,5);return b}
export function tools(b,w,h){b.box(0,0,.012,w,h,.024,.004,shade(CANV,.55));const R=dice(91);for(let i=0;i<9;i++){const x=-w/2+.14+i*(w-.28)/8,l=.24+R()*.28,m=i%3?STEEL:DARK;if(i%4===3)torus(b,x,.05,.045,.10,.014,DARK);else{b.box(x,h/2-.12-l/2,.045,.026,l,.014,.004,m);if(i%2)b.box(x,h/2-.12,.045,.12,.05,.03,.008,m);else torus(b,x,h/2-.12,.045,.032,.011,m)}}return b}
export function tyre(b,r=.5,w=.32){b.lathe([[-w/2,r*.55],[-w/2,r-.04],[-w/2+.04,r],[w/2-.04,r],[w/2,r-.04],[w/2,r*.55],[w/2-.05,r*.5],[-w/2+.05,r*.5],[-w/2,r*.55]],26,RUB);for(let i=0;i<20;i++){const a=i/20*2*PI;b.at(0,0,0,a,0,0).box(0,r+.004,0,w*.86,.02,r*.17,.004,RUB).pop()}b.lathe([[-.05,0],[-.05,r*.5],[.05,r*.5],[.03,r*.36],[.05,r*.2],[.05,0]],22,DARK);return b}
// strip lamp under a ceiling, along x
export function striplight(b,w){b.box(0,-.03,0,w,.06,.16,.008,DARK);b.box(0,-.068,0,w-.06,.02,.11,.006,LAMP);return b}

// ---------- 20-foot container shelter: 6.058 m long on x, 2.438 m wide, 2.591 m high, on y=0. Door on the +x end
export function shelter(b,mat,dark,{L=6.058,W=2.438,H=2.591}={}){const x=L/2,z=W/2;
  b.box(0,H/2,0,L-.10,H-.12,W-.10,.012,mat);
  for(const s of[-1,1])for(const q of[-1,1]){b.box(s*(x-.075),H/2,q*(z-.075),.15,H-.24,.15,.012,dark);for(const y of[.06,H-.06]){b.box(s*(x-.089),y,q*(z-.081),.178,.118,.162,.014,DARK);b.box(s*(x-.089),y,q*(z-.004),.085,.055,.010,.004,HOLE);b.box(s*(x-.004),y,q*(z-.081),.010,.055,.08,.004,HOLE)}}
  for(const q of[-1,1])for(const y of[.07,H-.06])b.box(0,y,q*(z-.055),L-.36,.12,.09,.010,dark);for(const s of[-1,1])for(const y of[.07,H-.06])b.box(s*(x-.055),y,0,.09,.12,W-.33,.010,dark);
  // ribbed sides and roof
  for(const q of[-1,1])for(let i=0;i<14;i++)b.box(-x+.36+i*(L-.72)/13,H/2,q*(z-.040),.13,H-.32,.035,.010,mat);for(let i=0;i<10;i++)b.box(-x+.45+i*(L-.9)/9,H-.045,0,.16,.03,W-.42,.008,mat);
  onWall(b,'front',x-.05,.14,-.35,b=>door(b,mat,dark,{w:.90,h:2.0}));
  onWall(b,'front',x-.05,1.55,.66,b=>{louvre(b,.46,.50,dark,mat);b.box(0,-.62,.05,.40,.42,.10,.010,DARK);for(const i of[-1,0,1])b.at(i*.11,-.68,.10,0,-PI/2,0).cyl(0,.05,.036,STEEL,10,.006).pop()});
  return b}
// flat bar from a to c, w wide and d deep, its depth turned towards out
export function beam(b,a,c,w,d,mat,out=[0,0,1],bevel=.008){const A=V(...a),C=V(...c),x=C.clone().sub(A),L=x.length();x.normalize();const y=V(...out).cross(x).normalize(),z=x.clone().cross(y);
  b.push(new THREE.Matrix4().makeBasis(x,y,z).setPosition(A.add(C).multiplyScalar(.5)));b.box(0,0,0,L,w,d,bevel,mat);b.pop();return b}
// a part that turns: its mesh is moved back by the hinge position, so its points are still measured from the ground.
// pivot and from are the hinge positions of this part and of the part it hangs on
export function hinged(parent,mesh,name,pivot,from=[0,0,0]){const n=new THREE.Group();n.name=name;n.position.set(...pivot.map((v,i)=>v-from[i]));mesh.name=name+'_mesh';mesh.position.set(...pivot.map(v=>-v));n.add(mesh);parent.add(n);return n}
// ---------- heavy cast concrete and field works
// sloped cast wall block between two level outlines (same number of points), poured in lifts that leave level joints
export function cast(b,lo,hi,y0,y1,lifts,mat,bevel=.022){const at=t=>lo.map((p,i)=>[p[0]+(hi[i][0]-p[0])*t,y0+(y1-y0)*t,p[1]+(hi[i][1]-p[1])*t]);for(let i=0;i<lifts;i++)b.loft(at(i/lifts),at((i+1)/lifts),bevel,mat);return b}
// observation slit in a thick stepped surround, on a wall
export function embrasure(b,w,h,mat,dark){for(const[k,d]of[[.16,.10],[.07,.16]]){b.box(0,h/2+k/2+.03,d/2,w+k*2,k,d,.012,mat);b.box(0,-h/2-k/2-.03,d/2,w+k*2,k,d,.012,mat);for(const s of[-1,1])b.box(s*(w/2+k/2),0,d/2,k,h+.06,d,.012,mat)}
  b.box(0,0,.01,w,h+.05,.02,.002,GLASS);b.box(0,0,.05,.05,h+.05,.08,.006,dark);b.box(0,h/2+.17,.24,w+.34,.05,.42,.012,dark);return b}
// cast fence panel with rows of raised diamonds, w along x
export function fencePanel(b,{w=3,h=2.5,mat=CONCRETE,cols=6,rows=5}={}){b.box(0,h/2,0,w-.02,h,.11,.02,mat);for(const s of[-1,1]){b.box(0,h-.06,s*.05,w-.02,.12,.07,.012,mat);b.box(0,.12,s*.05,w-.02,.24,.07,.012,mat);for(const q of[-1,1])b.box(q*(w/2-.06),h/2,s*.05,.10,h,.07,.012,mat);
    const W=(w-.30)/cols,H=(h-.42)/rows;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=-w/2+.15+(i+.5)*W,y=.27+(j+.5)*H,z=s*.054,P=[[x-W*.46,y],[x,y-H*.46],[x+W*.46,y],[x,y+H*.46]].map(([X,Y])=>V(X,Y,z)),T=V(x,y,z+s*.075);for(let k=0;k<4;k++){const a=P[k],c=P[(k+1)%4],n=c.clone().sub(a).cross(T.clone().sub(a)).normalize(),f=n.z*s<0;if(f)n.negate();b.tri(f?[c,a,T]:[a,c,T],[n,n,n],mat,.25)}}}
  for(const s of[-1,1])b.box(s*w*.3,.03,0,.45,.14,.62,.02,shade(mat,.85));return b}
// concrete pyramid that stops tanks
export function tooth(b,{h=.95,w=1.05,mat=CONCRETE}={}){const q=(k,y)=>[[-k,y,-k],[k,y,-k],[k,y,k],[-k,y,k]];b.loft(q(w/2,0),q(w/2,.14),.02,mat);b.loft(q(w/2-.05,.13),q(.13,h),.03,mat);torus(b,0,h+.02,0,.06,.014,STEEL,0,0,0,10);return b}
// blades of dry grass on a bank of earth, following f(u,v)
export function turf(b,f,n,mats,seed=1){const R=dice(seed*4513);for(let i=0;i<n;i++){const p=V(...f(R(),R())),a=R()*2*PI,h=.18+R()*.34,w=.012+R()*.014,m=shade(mats[(R()*mats.length)|0],.7+R()*.5),d=V(cos(a)*w,0,sin(a)*w),t=p.clone().add(V((R()-.5)*h*.9,h,(R()-.5)*h*.9)),A=p.clone().sub(d),B=p.clone().add(d);A.y-=.03;B.y-=.03;const n1=V(-sin(a)*.4,.9,cos(a)*.4).normalize(),n2=V(sin(a)*.4,.9,-cos(a)*.4).normalize();b.tri([A,B,t],[n1,n1,n1],m,0);b.tri([B,A,t],[n2,n2,n2],m,0)}return b}
// curved hospitalSheet steel shelter, r high, L long on x, open at both ends
export function archShed(b,L,r,mat,dark,ribs=44){for(let i=0;i<ribs;i++){const x0=-L/2+i*L/ribs,x1=x0+L/ribs,xm=(x0+x1)/2,o=.028,ring=(x,R)=>u=>[x,sin(u*PI)*R,cos(u*PI)*R];for(const[a,c,p,q]of[[x0,xm,r-o,r+o],[xm,x1,r+o,r-o]]){const A=ring(a,p),C=ring(c,q);surface(b,(u,v)=>{const P=A(v),Q=C(v);return P.map((t,k)=>t+(Q[k]-t)*(1-u))},1,14,mat,true)}}
  for(const x of[-L/2,0,L/2])b.tube([...Array(15).keys()].map(i=>[x,sin(i/14*PI)*(r+.01),cos(i/14*PI)*(r+.01)]),.045,dark,6,28);for(const s of[-1,1])b.box(0,.05,s*r,L,.12,.16,.012,dark);return b}
// ---------- power plant: fans, stacks, insulators, transformers, engine sets, tanks, pipes, mesh fence and brickwork
export const PORCELAIN=mix(RED,DARK,.66,{r:.24,m:0,p:0}),SOOT=shade(DARK,.55,{r:.97,m:0,p:0}),GALV=shade(WHT,.50,{r:.55,m:.30,p:.25}),COPPER=shade(BRASS,.8,{r:.5,m:.6}),BRICK=mix(RED,CANV,.52,{r:.96,m:0,p:.30}),HAZARD=mix(BRASS,WHT,.18,{r:.7,m:0});
// light pieces for things there are many of: a plain box (12 triangles), a thin ring, a slatted grille
export const block=(b,x,y,z,sx,sy,sz,mat,edge=0)=>b.at(x,y,z).geo(new THREE.BoxGeometry(sx,sy,sz),mat,edge).pop();
export const ring=(b,x,y,z,r,t,mat,rx=0,ry=0,rz=0,n=16)=>b.at(x,y,z,rx,ry,rz).geo(new THREE.TorusGeometry(r,t,3,n),mat).pop();
export function grille(b,w,h,dark,mat,n=round(h/.10)){const N=V(0,0,1);b.fan([V(-w/2,-h/2,.012),V(w/2,-h/2,.012),V(w/2,h/2,.012),V(-w/2,h/2,.012)],[N,N,N,N],HOLE,0);frame(b,-w/2,w/2,-h/2,h/2,mat,{w:.05,d:.07});
  for(let i=0;i<n;i++){const y=-h/2+i*h/n,k=h/n,f=V(0,.62,.78),d=V(0,-1,.1).normalize();b.fan([V(-w/2,y+k*.12,.066),V(w/2,y+k*.12,.066),V(w/2,y+k*.80,.018),V(-w/2,y+k*.80,.018)],[f,f,f,f],dark,.2);b.fan([V(-w/2,y+k*.80,.017),V(w/2,y+k*.80,.017),V(w/2,y+k*.12,.065),V(-w/2,y+k*.12,.065)],[d,d,d,d],dark,0)}return b}
// cooling fan that turns about y, drawn round the origin
export function fanBlades(b,r,mat=GALV,{n=6,hub=.17}={}){b.at(0,-.07,0,0,0,PI/2).lathe([[-.02,0],[-.02,r*hub],[.12,r*hub],[.17,r*hub*.6],[.18,0]],16,DARK).pop();
  for(let i=0;i<n;i++){b.at(0,0,0,0,i/n*2*PI,0);surface(b,(u,v)=>{const R=r*(hub*.8+(1-hub*.8)*u),w=r*(.26+.20*u),t=.55-.33*u,q=v-.5;return[R,.02-q*w*sin(t)+.03*(1-4*q*q)*(u*.6+.4),q*w*cos(t)+.10*r*u*u]},4,3,mat,true);b.pop()}return b}
// round housing the fan turns in: open at the top under a wire guard, dark inside. Stands on y=0
export function fanHousing(b,r,h,mat,{guard=true,flare=0}={}){b.at(0,0,0,0,0,PI/2).lathe([[0,r+.10+flare],[h*.5,r+.05],[h-.06,r+.05],[h-.06,r+.10],[h,r+.10],[h,r+.035],[h*.5,r+.025],[.03,r+.03]],30,mat).lathe([[.03,r+.03],[.031,0]],30,HOLE).pop();
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;b.bar([0,.10,0],[cos(a)*(r+.03),.10,sin(a)*(r+.03)],.028,DARK,5)}b.post(0,.03,0,r*.16,max(.05,h*.5-.12),DARK,12,.01);
  if(guard){for(const q of[.25,.46,.67,.88,1])ring(b,0,h+.02,0,(r+.05)*q,.0075,STEEL,PI/2,0,0,22);for(let i=0;i<8;i++){const a=i/8*PI;b.bar([cos(a)*(r+.07),h+.012,sin(a)*(r+.07)],[-cos(a)*(r+.07),h+.012,-sin(a)*(r+.07)],.0075,STEEL,4)}}return b}
// exhaust stack standing on y=0: flanged joints, sooty mouth and a cone-shaped rain cap on struts
export function stack(b,h,r,mat,{joints=2,cap=true,seg=26}={}){const P=[[0,r+.07],[.03,r+.07],[.03,r]];for(let i=1;i<=joints;i++){const y=i*h/(joints+1);P.push([y-.03,r],[y-.03,r+.05],[y+.03,r+.05],[y+.03,r])}P.push([h-.35,r]);
  b.at(0,0,0,0,0,PI/2).lathe(P,seg,mat).lathe([[h-.35,r],[h-.05,r],[h-.05,r+.03],[h,r+.03],[h,r-.03],[h-.6,r-.03]],seg,mix(mat,SOOT,.62)).lathe([[h-.6,r-.03],[h-.599,0]],seg,HOLE).pop();
  for(let i=1;i<=joints;i++)for(let k=0;k<10;k++){const a=k/10*2*PI;b.at(cos(a)*(r+.035),i*h/(joints+1)+.028,sin(a)*(r+.035),0,0,PI/2).lathe([[0,.012],[.018,.010],[.018,0]],5,STEEL).pop()}
  if(cap){const y=h+r*.62;for(let i=0;i<4;i++){const a=i*PI/2+.4;b.bar([cos(a)*(r+.01),h-.18,sin(a)*(r+.01)],[cos(a)*(r+.05),y+.02,sin(a)*(r+.05)],.012,STEEL,5)}b.at(0,y,0,0,0,PI/2).lathe([[-.0,0],[0,r*1.42]],seg,SOOT).lathe([[0,r*1.42],[.03,r*1.44],[r*.62,r*.10],[r*.66,0]],seg,mat).pop()}return b}
// porcelain post insulator on y=0 with a metal foot and head. Its head is at y=h
export function insulator(b,h,r=.09,{n=round(h/.085),mat=PORCELAIN,seg=9}={}){const P=[[.05,r*.5]],p=(h-.10)/n;for(let i=0;i<n;i++){const y=.05+i*p;P.push([y+p*.22,r],[y+p*.96,r*.56])}b.at(0,0,0,0,0,PI/2).lathe([[0,0],[0,r*.8],[.05,r*.8],[.05,0]],seg,STEEL).lathe(P,seg,mat).lathe([[h-.06,0],[h-.06,r*.62],[h,r*.62],[h,0]],seg,STEEL).pop();return b}
// row of glass or porcelain discs pulled between two points
export function string(b,a,c,{n=6,r=.105,mat=PORCELAIN}={}){const A=V(...a),d=V(...c).sub(A),L=d.length(),m=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1,0,0),d.clone().normalize())).setPosition(A),P=[[L*.12,.015]],s=L*.76/n;for(let i=0;i<n;i++){const x=L*.12+i*s;P.push([x+s*.15,.03],[x+s*.42,r],[x+s*.62,.03])}P.push([L*.88,.015]);b.push(m).lathe(P,9,mat).pop();b.bar(a,A.clone().addScaledVector(d,.13).toArray(),.014,STEEL,5);b.bar(A.clone().addScaledVector(d,.87).toArray(),c,.014,STEEL,5);return b}
// hanging wire between two points, sag metres low in the middle
export const wire=(b,a,c,sag=.25,r=.014,mat=DARK)=>b.tube([0,.2,.4,.6,.8,1].map(t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-sag*4*t*(1-t),a[2]+(c[2]-a[2])*t]),r,mat,5,8);
// pipe through a list of points with round elbows, a flange pair at each end and one halfway along long runs
export function pipe(b,pts,r,mat,{flange=true,seg=10}={}){line(b,pts,r,mat,seg);for(const p of pts.slice(1,-1))b.at(...p).geo(new THREE.SphereGeometry(r*1.06,seg,6),mat).pop();
  if(flange)for(let i=1;i<pts.length;i++){const a=V(...pts[i-1]),d=V(...pts[i]).sub(a),L=d.length(),q=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),d.clone().normalize());for(const t of[...(i===1?[.03/L]:[]),...(L>2.4?[.5]:[]),...(i===pts.length-1?[1-.03/L]:[])])b.push(new THREE.Matrix4().makeRotationFromQuaternion(q).setPosition(a.clone().addScaledVector(d,t))).cyl(-.03,.03,r*1.55,mat,seg,.004).pop()}return b}
export function valveWheel(b,x,y,z,r,mat=RED){b.post(x,y-.16,z,.018,.17,STEEL,6,.002);torus(b,x,y,z,r,.012,mat,PI/2,0,0,16);for(let i=0;i<2;i++){const a=i*PI/2+.5;b.bar([x+cos(a)*r,y,z+sin(a)*r],[x-cos(a)*r,y,z-sin(a)*r],.009,mat,4)}return b}
// oil-cooled transformer on y=0, long on x. Banks of cooling fins on both z sides, three tall and four short bushings on the lid.
// conservator: the oil drum above the lid. Returns the tops of the tall and the short bushings, for the wires
export function transformer(b,mat,dark,{L=2.3,W=1.15,H=1.75,fins=9,depth=.52,high=.72,low=.34,conservator=true,rails=true}={}){const y0=.30,top=y0+H,out={high:[],low:[]};
  for(const s of[-1,1])b.box(0,.20,s*W*.32,L+.35,.12,.14,.01,dark);if(rails)for(const x of[-.36,.36])for(const s of[-1,1])b.at(x*L,.12,s*W*.32,0,PI/2,0).cyl(-.05,.05,.12,DARK,14,.01).pop();else for(const x of[-.36,.36])b.box(x*L,.08,0,.24,.16,W*.95,.01,dark);
  b.box(0,y0+H/2,0,L,H,W,.035,mat);b.box(0,top+.02,0,L+.14,.05,W+.14,.010,dark);b.box(0,top+.065,0,L+.12,.03,W+.12,.008,mat);for(let i=0;i<9;i++)for(const s of[-1,1])b.at(-L/2-.02+i*(L+.04)/8,top+.078,s*(W/2+.035),0,0,PI/2).lathe([[0,.016],[.022,.014],[.022,0]],6,STEEL).pop();
  for(const s of[-1,1])for(const y of[.34,.70])b.box(s*(L/2+.02),y0+H*y,0,.05,.08,W*.92,.010,dark);
  // cooling banks: two on each side
  for(const s of[-1,1])for(const k of[-1,1]){const w=L*.42,x=k*L*.245,z=s*(W/2+.10+depth/2);for(const y of[y0+.22,top-.20]){b.at(0,y,0);b.bar([x,0,s*W/2],[x,0,s*(W/2+.14)],.055,mat,9);b.at(x-w/2,0,s*(W/2+.13)).cyl(0,w,.055,mat,10,.01).pop();b.pop()}
    for(let i=0;i<fins;i++){const X=x-w/2+.03+i*(w-.06)/(fins-1);block(b,X,(y0+.12+top-.10)/2,z,.026,H-.22,depth,mat,.35)}
    for(const y of[y0+.5,top-.5])b.box(x,y,s*(W/2+.10+depth+.005),w+.02,.035,.018,.004,dark)}
  // bushings, tap changer, gauges
  for(let i=0;i<3;i++){const x=-L*.30+i*L*.27;b.post(x,top+.07,-W*.20,.12,.07,dark,14,.01);b.at(x,top+.13,-W*.20);insulator(b,high,.10);b.pop();b.post(x,top+.12+high,-W*.20,.022,.12,COPPER,8,.004);out.high.push([x,top+.22+high,-W*.20])}
  for(let i=0;i<4;i++){const x=-L*.32+i*L*.20;b.at(x,top+.08,W*.27);insulator(b,low,.065,{n:3,seg:8});b.pop();b.box(x,top+.10+low,W*.27,.05,.08,.09,.006,COPPER);out.low.push([x,top+.13+low,W*.27])}
  if(conservator){const x=L/2+.02,y=top+.62;b.at(x,y,0,0,PI/2,0).lathe([[-W*.62,0],[-W*.62,.20],[-W*.58,.25],[W*.58,.25],[W*.62,.20],[W*.62,0]],22,mat).pop();for(const s of[-1,1]){b.box(x-.03,top+.24,s*W*.34,.07,.40,.07,.008,dark);torus(b,x,y,s*W*.45,.252,.012,dark,0,0,0,20)}pipe(b,[[x-.12,y-.20,.08],[x-.36,top+.30,.08],[x-.36,top+.08,.08]],.035,mat,{flange:false,seg:8});b.at(x,y,W*.62,0,-PI/2,0).cyl(0,.025,.10,WHT,14,.004).pop();b.post(x+.20,y-.75,-W*.40,.06,.26,GLASS,10,.01);b.bar([x+.10,y-.18,-W*.40],[x+.20,y-.48,-W*.40],.016,dark,6)}
  b.box(-L/2-.09,y0+H*.52,0,.16,.62,.44,.015,dark);b.box(-L/2-.175,y0+H*.52,0,.012,.50,.34,.006,mat);b.box(-L/2-.185,y0+H*.52+.10,0,.006,.12,.18,.002,GLASS);liftLugs(b,L,W,top,dark);b.post(L*.30,top+.07,W*.05,.09,.14,DARK,14,.01);valveWheel(b,L/2+.14,y0+.34,W*.30,.075);b.bar([L/2,y0+.18,W*.30],[L/2+.14,y0+.18,W*.30],.03,dark,8);return out}
const liftLugs=(b,L,W,y,mat)=>{for(const s of[-1,1])for(const q of[-1,1]){b.box(s*L*.44,y-.12,q*(W/2+.05),.10,.16,.12,.012,mat);b.at(s*L*.44,y+.09,q*W*.40).box(0,.03,0,.05,.10,.10,.012,mat).pop()}};
// V-shaped engine driving a generator on one frame, 5.3 m long on x and 1.9 m wide, standing on y=0. Generator at the +x end, radiator at the -x end.
// k darkens it when it stands in a room. Returns the two points where the exhausts leave the turbochargers
export function engineSet(b,mat,dark,{k=1}={}){const D=(m,q=1)=>shade(m,k*q),M=D(mat),N=D(dark),S1=D(STEEL,1.5),L=D(DARK,1.2),Y=1.02;
  for(const s of[-1,1]){b.box(0,.27,s*.60,5.3,.03,.24,.004,N);b.box(0,.15,s*.60,5.3,.22,.05,.004,N);b.box(0,.02,s*.60,5.3,.04,.24,.004,N)}for(const x of[-2.5,-1.3,0,1.2,2.5])b.box(x,.16,0,.14,.16,1.2,.006,N);
  // generator: ribbed drum, end bell with air slots, terminal box
  b.at(0,Y,0).lathe([[1.06,0],[1.06,.60],[1.12,.66],[1.24,.66],[1.24,.60],[2.30,.60],[2.34,.55],[2.44,.54],[2.52,.40],[2.52,.20],[2.60,.20],[2.60,0]],28,M);for(let i=0;i<9;i++)b.lathe([[1.34+i*.105,.60],[1.34+i*.105,.635],[1.375+i*.105,.635],[1.375+i*.105,.60]],28,M);
  for(let i=0;i<14;i++){const a=i/14*2*PI;b.at(2.47,cos(a)*.47,sin(a)*.47,-a,0,-.55).box(0,0,0,.02,.17,.12,.004,HOLE).pop();b.at(1.245,cos(a)*.63,sin(a)*.63).lathe([[0,.018],[.03,.018],[.03,0]],5,S1).pop()}b.pop();for(const s of[-1,1])b.box(1.8,.40,s*.52,.95,.24,.20,.02,M);
  b.box(1.80,1.82,0,.95,.46,.92,.025,M);b.box(1.80,1.83,.468,.80,.34,.02,.006,N);b.box(2.285,1.83,0,.02,.34,.74,.006,N);b.box(2.30,1.84,0,.012,.14,.22,.003,HAZARD);heads(b.at(2.297,0,0,0,PI/2,0),[[-.33,1.70,0],[.33,1.70,0],[-.33,1.96,0],[.33,1.96,0]],S1);b.pop();
  // engine: bell housing, crankcase, oil pan, two banks of eight heads
  b.at(0,Y,0).lathe([[.80,0],[.80,.62],[1.06,.62],[1.06,0]],30,N).pop();const sec=(x,k=1)=>[[.34,.44],[.44,.86],[.60,1.16],[.34,1.52],[-.34,1.52],[-.60,1.16],[-.44,.86],[-.34,.44]].map(([z,y])=>[x,y,z*k]);b.loft(sec(-1.62),sec(.82),.03,M);b.loft([[-1.5,.32,.28],[-1.5,.32,-.28],[-1.5,.46,-.36],[-1.5,.46,.36]],[[.6,.32,.28],[.6,.32,-.28],[.6,.46,-.36],[.6,.46,.36]],.02,N);
  for(const s of[-1,1]){for(let i=0;i<8;i++){const x=-1.44+i*.295;b.at(x,1.50,s*.46,s*.70,0,0);b.box(0,-.08,0,.262,.30,.40,.012,N);b.box(0,.14,0,.245,.17,.33,.035,M);for(const q of[-.08,.08])b.at(q,.22,0,0,0,PI/2).lathe([[0,.016],[.03,.014],[.03,0]],5,S1).pop();b.pop();b.box(x,1.02,s*.535,.20,.17,.04,.012,N);b.bar([x,1.36,s*.66],[x,1.42,s*.80],.045,L,7)}
    // exhaust manifold in its lagging, fuel rail, oil filters
    b.at(-1.62,1.45,s*.82).cyl(0,2.42,.085,D(CANV,1.15),12,.02).pop();for(let i=0;i<8;i++)ring(b,-1.44+i*.295,1.45,s*.82,.088,.009,S1,0,PI/2,0,12);b.bar([-1.6,1.20,s*.64],[.75,1.20,s*.64],.018,D(BRASS),6);b.bar([-1.6,.80,s*.50],[.75,.80,s*.50],.030,S1,8);
    for(let i=0;i<4;i++)b.post(-.55+i*.21,.50,s*.62,.075,.30,i%2?D(WHT,.8):D(RED,1.2),12,.02);b.box(-.23,.83,s*.60,.92,.08,.16,.012,N);
    // turbocharger with its air filter
    b.at(-1.74,1.72,s*.55,0,PI/2,0);b.lathe([[-.19,0],[-.19,.09],[-.10,.19],[.0,.19],[.06,.09],[.12,.09],[.14,.17],[.24,.17],[.28,.08],[.28,0]],18,S1);b.pop();b.bar([-1.62,1.45,s*.82],[-1.76,1.62,s*.72],.07,S1,9);b.at(-1.95,2.06,s*.40).cyl(-.30,.34,.19,N,16,.03).pop();for(let i=0;i<5;i++)ring(b,-2.12+i*.11,2.06,s*.40,.192,.008,L,0,PI/2,0,18);b.bar([-1.80,1.94,s*.44],[-1.78,1.76,s*.48],.075,L,9)}
  b.at(-1.5,1.74,0).cyl(0,2.2,.13,N,16,.03).pop();for(const x of[-1.1,-.5,.1,.6])b.box(x,1.62,0,.10,.20,.34,.01,N);b.box(-.2,1.90,0,1.1,.10,.10,.01,L);
  // belt drive, radiator with its core and filler, guard
  b.at(-1.62,1.0,0).cyl(-.18,0,.24,L,20,.02).cyl(-.26,-.18,.12,S1,14,.01).pop();b.at(-1.74,1.42,0).cyl(-.14,.10,.13,L,16,.02).pop();
  b.box(-2.42,1.30,0,.34,2.0,1.72,.025,N);b.box(-2.245,1.32,0,.02,1.62,1.48,.004,HOLE);b.at(-2.20,1.32,0,0,0,PI/2);torus(b,0,0,0,.72,.03,N,PI/2,0,0,28);for(const q of[.22,.40,.56])ring(b,.0,0,0,q,.007,S1,PI/2,0,0,22);for(let i=0;i<6;i++){const a=i/6*PI;b.bar([cos(a)*.70,0,sin(a)*.70],[-cos(a)*.70,0,-sin(a)*.70],.007,S1,4)}b.pop();b.box(-2.42,2.34,0,.30,.12,1.60,.03,M);b.post(-2.42,2.39,.45,.05,.07,D(BRASS),10,.01);for(const s of[-1,1])b.tube([[-2.28,2.28,s*.6],[-2.0,2.32,s*.25],[-1.72,1.9,s*.12],[-1.45,1.76,s*.05]],.055,D(RUB,1.2),9,12);
  // panel on the side of the frame, batteries, cables
  b.box(.98,1.55,.80,.44,.60,.20,.015,L);b.at(.98,1.58,.905);b.box(0,.10,0,.32,.18,.01,.003,GLASS);for(let i=0;i<4;i++)b.at(-.12+i*.08,-.10,0,0,-PI/2,0).cyl(0,.02,.018,i?D(BRASS):D(RED,2),8,.003).pop();b.pop();b.bar([.98,.30,.78],[.98,1.26,.78],.03,N,7);for(const x of[-1.0,-.62])b.box(x,.42,.68,.34,.22,.20,.012,L);
  for(let i=0;i<3;i++)b.tube([[1.55+i*.14,1.62,-.46],[1.55+i*.14,1.45,-.74],[1.50+i*.14,.75,-.82],[1.50+i*.14,.03,-.86]],.032,D(RUB,1.3),7,12);
  return[[-1.76,1.90,.55],[-1.76,1.90,-.55]]}
// round tank lying on two saddles, along x, its bottom .45 m up. Manhole, vent, level gauge and drain
export function tankLying(b,L,r,mat,dark){const y=r+.45;b.at(0,y,0).lathe([[-L/2,0],[-L/2+.02,r*.45],[-L/2+.10,r*.80],[-L/2+.24,r],[L/2-.24,r],[L/2-.10,r*.80],[L/2-.02,r*.45],[L/2,0]],36,mat);for(const x of[-L*.36,0,L*.36])b.lathe([[x-.035,r],[x-.035,r+.018],[x+.035,r+.018],[x+.035,r]],36,dark);b.pop();
  for(const s of[-1,1]){b.box(s*L*.28,.30,0,.22,.60,r*1.5,.02,dark);b.box(s*L*.28,.05,0,.40,.10,r*1.7,.012,dark);for(const q of[-1,1])b.at(s*L*.28,y-r*.62,q*r*.62,q*-.72,0,0).box(0,-.12,0,.20,.42,.12,.012,dark).pop()}
  b.post(L*.14,y+r-.04,0,.30,.16,mat,22,.01);b.post(L*.14,y+r+.12,0,.34,.05,dark,22,.01);for(let i=0;i<10;i++){const a=i/10*2*PI;b.post(L*.14+cos(a)*.30,y+r+.165,sin(a)*.30,.012,.02,STEEL,6,.003)}b.post(-L*.18,y+r-.03,0,.035,.55,dark,10,.004);b.post(-L*.18,y+r+.50,0,.085,.06,dark,12,.015);b.bar([L/2-.10,y-r*.7,0],[L/2+.18,y-r*.7,0],.04,dark,8);valveWheel(b,L/2+.14,y-r*.7+.22,0,.085);return b}
// folding fuel tank, filled, lying on its ground sheet. 4.27 m square and 1.17 m high by default, as issued
export function fuelBladder(b,mat,liner,{w=4.27,h=1.17}={}){const n=22,e=t=>1-abs(t)**3.4;surface(b,(u,v)=>{const X=2*u-1,Z=1-2*v,q=max(0,e(X)*e(Z)),k=.020*sin(X*7+Z*2)*sin(Z*9)+.05*sin((X+Z)*11)*(1-q)*q;return[X*w/2,.05+h*(.93*q**.42+k*q**.3),Z*w/2]},n,n,mat);
  const Y=(X,Z)=>.05+h*.93*max(0,e(X)*e(Z))**.42;for(const x of[-.5,0,.5])b.tube([...Array(17).keys()].map(i=>{const z=-.97+i*1.94/16;return[x*w/2,Y(x,z)+.006,z*w/2]}),.014,shade(mat,.7),4,24);
  b.box(0,.03,0,w+.35,.04,w+.35,.01,liner);for(const x of[-.55,.55])for(const z of[-.45,.45])b.tube([[x*w/2-.14,Y(x,z)-.01,z*w/2],[x*w/2-.10,Y(x,z)+.08,z*w/2],[x*w/2+.10,Y(x,z)+.08,z*w/2],[x*w/2+.14,Y(x,z)-.01,z*w/2]],.013,STRAP,4,8);
  b.post(.35,h*.96,.2,.16,.05,STEEL,18,.008);b.post(.35,h*.96+.05,.2,.05,.16,BRASS,12,.01);b.post(.35,h*.96+.20,.2,.09,.05,DARK,12,.015);
  return b}
// low bank of padded liner round a rectangle, half sizes a by c
export function bund(b,a,c,mat,{h=.36,w=.52}={}){const P=[[-w/2,0],[w/2,0],[w*.16,h],[-w*.16,h]];for(const s of[-1,1]){b.at(s*a,0,0).prism(P,-c-w*.3,c+w*.3,.05,mat).pop();b.at(0,0,s*c,0,PI/2,0).prism(P,-a+w*.3,a-w*.3,.05,mat).pop();for(const z of[-.6,0,.6])b.box(s*a,h*.55,z*c,w*.80,h*1.0,.035,.008,shade(mat,.7));for(const x of[-.5,.5])b.box(x*a,h*.55,s*c,.035,h*1.0,w*.80,.008,shade(mat,.7))}return b}
// see-through wire mesh fence, w long on x, centred, with a barbed top that leans to +z
export function meshFence(b,w,{h=2.2,mat=GALV,gap=.20,posts=true}={}){const o=.05,H=h-o,L=(x0,y0,x1,y1)=>b.bar([x0,y0,0],[x1,y1,0],.0042,mat,3);for(let c=-w/2-H;c<w/2;c+=gap){const a=max(0,-w/2-c),e=min(H,w/2-c);if(e>a+.02){L(c+a,o+a,c+e,o+e);L(-c-a,o+a,-c-e,o+e)}}
  for(const y of[o,h])b.bar([-w/2,y,0],[w/2,y,0],.020,mat,6);if(posts)for(const s of[-1,1]){b.post(s*w/2,-.02,0,.036,h+.08,mat,10,.008);b.bar([s*w/2,h+.04,0],[s*w/2,h+.36,.26],.018,mat,5)}
  for(let i=1;i<=3;i++){const y=h+.04+i*.105,z=i*.085;b.bar([-w/2,y,z],[w/2,y,z],.0055,mat,4);for(let x=-w/2+.15;x<w/2;x+=.30){b.bar([x-.02,y-.028,z],[x+.02,y+.028,z],.004,mat,3);b.bar([x+.02,y-.028,z],[x-.02,y+.028,z+.01],.004,mat,3)}}return b}
// brickwork on a wall frame: real bricks 250 x 88 mm in running bond, each its own shade, over a flat bed of mortar. holes as in wall()
export function brickwork(b,u0,u1,v0,v1,{holes=[],mat=BRICK,mortar=shade(CONCRETE_DARK,.85),seed=1,t=.20}={}){const R=dice(seed*613),P=.262,Q=.100,n=V(0,0,1);for(const[a,c,d,e]of pieces([u0,u1,...holes.flatMap(h=>[h[0],h[1]])],[v0,v1,...holes.flatMap(h=>[h[2],h[3]])],holes))b.box((a+c)/2,(d+e)/2,-t/2,c-a,e-d,t,.001,mortar);
  const rows=round((v1-v0)/Q),q=(v1-v0)/rows;for(let r=0;r<rows;r++){const y0=v0+r*q+.006,y1=y0+q-.012,ym=(y0+y1)/2,cut=[[u0,u1]];for(const h of holes)if(ym>h[2]-.02&&ym<h[3]+.02){for(let i=cut.length-1;i>=0;i--){const[a,c]=cut[i];if(h[1]<=a||h[0]>=c)continue;cut.splice(i,1,...[[a,h[0]],[h[1],c]].filter(([x,y])=>y-x>.03))}}
    for(const[a,c]of cut)for(let x=u0+(r%2?0:-P/2);x<c;x+=P){const X0=max(a,x)+.005,X1=min(c,x+P)-.005,s=.74+R()*.46;if(X1-X0<.03)continue;const z=.006+R()*.003;b.fan([V(X0,y0,z),V(X1,y0,z),V(X1,y1,z),V(X0,y1,z)],[n,n,n,n],shade(mat,R()<.06?s*.6:s),0)}}return b}
// sheet of ribbed roofing between four corners: from a to b along the ridge, down to d and c at the eaves. Ribs run down the slope
export function ribbedSheet(b,A,B,C,D,mat,{n=24,h=.035,both=true}={}){const a=V(...A),e=V(...B),c=V(...C),d=V(...D),N=e.clone().sub(a).cross(d.clone().sub(a)).normalize();if(N.y<0)N.negate();const w=[0,.30,.42,.58,.70,1],y=[0,0,1,1,0,0],pts=[];for(let i=0;i<n;i++)for(let k=0;k<5;k++)pts.push([(i+w[k])/n,y[k]*h]);pts.push([1,0]);
  const at=(t,o,v)=>a.clone().lerp(e,t).lerp(d.clone().lerp(c,t),v).addScaledVector(N,o);for(let i=0;i<pts.length-1;i++){const[p,o]=pts[i],[q,u]=pts[i+1],Q=[at(p,o,0),at(q,u,0),at(q,u,1),at(p,o,1)],m=Q[1].clone().sub(Q[0]).cross(Q[3].clone().sub(Q[0])).normalize(),f=m.dot(N)<0;if(f){m.negate();Q.reverse()}b.fan(Q,[m,m,m,m],mat,u!==o?.5:0);if(both){const k=m.clone().negate();b.fan([...Q].reverse(),[k,k,k,k],shade(mat,.7),0)}}return b}
// ---------- Barracks: pieces for places where soldiers live and train
// ribbed steel cladding on a wall, w along x from -w/2, h high from y=0. Joints every sheet metres
export function ribbedWall(b,w,h,mat,{pitch=.28,d=.045}={}){const n=max(1,round(w/pitch)),p=w/n,k=d/hypot(d,p*.12),c=p*.12/hypot(d,p*.12);
  const quad=(x0,z0,x1,z1,nx,nz,e)=>{const N=V(nx,0,nz);b.fan([V(x0,0,z0),V(x1,0,z1),V(x1,h,z1),V(x0,h,z0)],[N,N,N,N],mat,e)};
  for(let i=0;i<n;i++){const x=-w/2+i*p;quad(x,0,x+p*.30,0,0,1,0);quad(x+p*.30,0,x+p*.42,d,-k,c,.35);quad(x+p*.42,d,x+p*.88,d,0,1,0);quad(x+p*.88,d,x+p,0,k,c,.35)}return b}
// one slope of a metal roof running along z, from the eave [x,y] to the ridge [x,y], with raised seams and screwed laps
export function seamRoof(b,eave,ridge,z0,z1,mat,seam=mat,{t=.06,pitch=.42}={}){const[a,c]=eave,[d,e]=ridge,s=d>a?1:-1,L=hypot(d-a,e-c),nx=-(e-c)*s/L*s,ny=abs(d-a)/L,n=round((z1-z0)/pitch),P=(q,o,z)=>[a+(d-a)*q+nx*o*1,c+(e-c)*q+ny*o,z];
  b.loft([P(0,0,z0),P(1,0,z0),P(1,0,z1),P(0,0,z1)],[P(0,t,z0),P(1,t,z0),P(1,t,z1),P(0,t,z1)],.008,mat);
  for(let i=0;i<=n;i++){const z=z0+.03+i*(z1-z0-.06)/n;beam(b,P(.002,t+.014,z),P(.998,t+.014,z),.035,.034,seam,[nx,ny,0],.006)}
  for(const q of[.34,.68])beam(b,P(q,t+.003,z0+.04),P(q,t+.003,z1-.04),.05,.008,shade(seam,.8),[nx,ny,0],.002);return b}
// one slope of wavy sheet roofing, laid in overlapping rows from the eave [x,y] up to the ridge [x,y], along z
export function waveRoof(b,eave,ridge,z0,z1,mat,{rows=4,pitch=.17,d=.026,seed=5,sheet=1.13}={}){const[a,c]=eave,[e,f]=ridge,L=hypot(e-a,f-c),nx=-(f-c)/L*(e>a?1:-1),ny=abs(e-a)/L,R=dice(seed*733),n=max(1,round((z1-z0)/sheet)),W=(z1-z0)/n,m=round(W/pitch)*4;
  for(let r=0;r<rows;r++)for(let i=0;i<n;i++){const tone=shade(mat,.86+R()*.26),za=z0+i*W,slip=(R()-.5)*.03,q0=r/rows-(r?.035:0)+slip/L,q1=(r+1)/rows,g=(u,v)=>{const q=q0+(q1-q0)*v,o=.055-.035*v+d*cos(u*round(W/pitch)*2*PI); return[a+(e-a)*q+nx*o,c+(f-c)*q+ny*o,za+u*W]};
    surface(b,e>a?g:(u,v)=>g(1-u,v),m,1,tone);
    // the thick lower edge, and nails along it
    for(let j=0;j<m;j++){const p=[g(j/m,0),g((j+1)/m,0)].map(q=>V(...q)),dn=p.map(q=>V(q.x-nx*.022,q.y-ny*.022,q.z)),N=V(e>a?-ny:ny,-.3,0).normalize(),Q=[p[0],p[1],dn[1],dn[0]];b.fan(e>a?Q.reverse():Q,[N,N,N,N],shade(tone,.75),.4)}
    for(let j=1;j<round(W/pitch);j+=2){const p=g(j/round(W/pitch),.10);for(let k=0;k<4;k++){const w=k*PI/2,o=w+PI/2,A=V(p[0]+cos(w)*.022,p[1]-.006,p[2]+sin(w)*.022),B=V(p[0]+cos(o)*.022,p[1]-.006,p[2]+sin(o)*.022),N=V(cos(w+PI/4),.8,sin(w+PI/4)).normalize();b.tri([B,A,V(p[0],p[1]+.016,p[2])],[N,N,N],STEEL,0)}}}
  return b}
// brickwork in running bond on a wall, w along x from -w/2, h high from y=0. Bricks stand d proud of the mortar behind them. ends: also draw the sides of each brick. holes as in wall()
export function bricks(b,w,h,mat,{d=.018,seed=1,holes=[],bw=.26,bh=.077,mortar=CONCRETE_DARK,back=true,ends=false}={}){const R=dice(seed*617),rows=max(1,round(h/bh)),H=h/rows,g=.006;if(back)for(const[u0,u1,v0,v1]of pieces([-w/2,w/2,...holes.flatMap(q=>[q[0],q[1]])],[0,h,...holes.flatMap(q=>[q[2],q[3]])],holes)){const N=V(0,0,1);b.fan([V(u0,v0,0),V(u1,v0,0),V(u1,v1,0),V(u0,v1,0)],[N,N,N,N],mortar,0)}
  for(let j=0;j<rows;j++)for(let x=-w/2-(j%2?bw/2:0);x<w/2-.02;x+=bw){let spans=[[max(x,-w/2),min(x+bw,w/2)]];const y0=j*H+g,y1=(j+1)*H-g;
    for(const q of holes)if(y1>q[2]&&y0<q[3])spans=spans.flatMap(([s,t])=>t<=q[0]||s>=q[1]?[[s,t]]:[[s,q[0]],[q[1],t]]);
    const tone=shade(mat,.80+R()*.36),o=d*(.7+R()*.5);for(const[s,t]of spans){if(t-s<.04)continue;const a=s+g,c=t-g,F=[V(a,y0,o),V(c,y0,o),V(c,y1,o),V(a,y1,o)],K=[V(a,y0,0),V(c,y0,0),V(c,y1,0),V(a,y1,0)],n=V(0,0,1);b.fan(F,[n,n,n,n],tone,.12);
      for(const[i,k,nn]of[[1,0,V(0,-1,0)],[3,2,V(0,1,0)],[0,3,V(-1,0,0)],[2,1,V(1,0,0)]].slice(0,ends?4:2))b.fan([F[i],F[k],K[k],K[i]],[nn,nn,nn,nn],tone,.3)}}
  return b}
// inside of a room from x0 (back) to x1 (front), lined in two colours, darker further in where little daylight reaches
export function room(b,x0,x1,z0,z1,y0,h,{floor=CONCRETE,low,high,ceil=high,line=null,dado=1.3,n=5,dim=.46,lit=.95}={}){const p=(x1-x0)/n,k=i=>dim+(lit-dim)*(i+.5)/n;
  for(let i=0;i<n;i++){const x=x0+(i+.5)*p,q=k(i);b.box(x,y0+.004,(z0+z1)/2,p-.004,.014,z1-z0,.002,shade(floor,q*.85));b.box(x,h,(z0+z1)/2,p,.05,z1-z0,.003,shade(ceil,q*.8));
    for(const z of[z0,z1]){b.box(x,(y0+dado)/2,z,p-.004,dado-y0,.05,.002,shade(low,q));b.box(x,(dado+h)/2,z,p-.004,h-dado,.05,.002,shade(high,q));if(line)b.box(x,dado,z,p,.05,.065,.003,shade(line,q))}}
  b.box(x0,(y0+dado)/2,(z0+z1)/2,.05,dado-y0,z1-z0,.002,shade(low,dim));b.box(x0,(dado+h)/2,(z0+z1)/2,.05,h-dado,z1-z0,.002,shade(high,dim));if(line)b.box(x0,dado,(z0+z1)/2,.065,.05,z1-z0,.003,shade(line,dim));return b}
// two-tier steel bunk, 1.98 m long on x, 0.84 m wide, 1.72 m high, standing on y=0. Pillow at the -x end
export function bunk(b,{frame:F=DARK,blanket=OLV,sheet=shade(WHT,.62,{r:.95}),seed=1,kit=true}={}){const R=dice(seed*271),x=.97,z=.40;for(const s of[-1,1])for(const q of[-1,1]){b.bar([s*x,0,q*z],[s*x,1.72,q*z],.021,F,7);b.post(s*x,0,q*z,.03,.03,RUB,8,.004)}
  for(const y of[.42,1.24]){for(const q of[-1,1])b.box(0,y,q*z,1.94,.045,.035,.005,F);for(const s of[-1,1]){b.box(s*x,y,0,.035,.045,.80,.005,F);b.bar([s*x,y+.40,-z],[s*x,y+.40,z],.016,F,6);for(const q of[-.13,.13])b.bar([s*x,y,q],[s*x,y+.40,q],.010,F,5)}
    b.box(0,y+.085,0,1.88,.13,.76,.035,sheet);b.box(.24,y+.095,0,1.38,.135,.80,.030,shade(blanket,.9+R()*.2));b.box(-.47,y+.168,0,.16,.022,.80,.008,sheet);b.bag(-.76,y+.19,(R()-.5)*.08,.30,.12,.50,shade(sheet,1.08),R()*9,10)}
  for(let i=0;i<3;i++)b.bar([x+.02,.66+i*.26,.14],[x+.02,.66+i*.26,.38],.012,F,5);b.bar([-.3,1.50,z],[.5,1.50,z],.012,F,5);for(const u of[-.3,.5])b.bar([u,1.24,z],[u,1.50,z],.012,F,5);
  if(kit){b.at(.42,.17,.02,0,.12,0).bag(0,0,0,.80,.32,.38,shade(CAN2,.8+R()*.3),seed,12).pop();b.box(-.42,.15,0,.62,.30,.42,.014,shade(OLV,.8));for(const q of[-.07,.07]){b.box(.93+q*.1,.05,.16+q,.27,.09,.085,.02,shade(CANV,.55));b.box(.84+q*.1,.14,.16+q,.10,.16,.085,.02,shade(CANV,.55))}}return b}
// row of n steel lockers on a wall frame, 0.45 m wide each and 1.85 m high, standing on y=0, centred
export function lockers(b,n,mat,dark,{seed=1}={}){const R=dice(seed*197),W=.45;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*W;b.box(x,.98,.24,W-.006,1.75,.48,.008,dark);b.box(x,.98,.488,W-.035,1.70,.018,.006,mat);for(const y of[1.55,1.60,1.65,.38,.43])b.box(x,y,.499,.22,.014,.006,.002,HOLE);b.box(x+.14,1.02,.505,.03,.12,.02,.004,STEEL);b.box(x,1.42,.499,.11,.05,.004,.001,shade(WHT,.7));
    b.box(x,.05,.24,W-.04,.10,.42,.006,DARK);const q=R();if(q<.45)b.at(x,2.0,.24,0,R()*.4,0).bag(0,0,0,.40,.26,.36,shade(CAN2,.7+R()*.4),i,11).pop();else if(q<.8)b.at(x,1.86,.25).lathe([[0,0],[0,0]],6,mat).geo(new THREE.SphereGeometry(.14,14,8,0,PI*2,0,PI*.56).scale(1.12,1.15,1),shade(OLV,1.0)).pop()}return b}
// rack of n rifles standing upright on a wall frame, 0.15 m apart, 1.15 m high, on y=0. wood: brown furniture and a curved magazine
export function rifleRack(b,n,mat,{wood=false}={}){const w=n*.15+.12,G=MAT.gunmetal,F=wood?mix(MAT.brass,RED,.45,{m:0,r:.6}):RUB;b.box(0,.10,.17,w,.05,.34,.008,mat);b.box(0,.80,.05,w,.07,.05,.008,mat);b.box(0,.80,.13,w,.05,.03,.006,mat);for(const s of[-1,1]){b.box(s*w/2,.55,.04,.05,1.10,.06,.008,mat);b.box(s*w/2,.07,.17,.05,.14,.36,.008,mat);b.box(s*w/2,.80,.09,.05,.07,.12,.006,mat)}b.box(0,1.10,.04,w,.05,.05,.006,mat);
  for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.15;b.at(x,.13,.20,.10,0,0);b.box(0,.12,.01,.035,.24,.11,.012,F);b.box(0,.30,0,.022,.14,.035,.004,G);b.box(0,.42,0,.042,.20,.065,.008,G);b.box(0,.36,.09,.026,.05,.10,.008,F);
    if(wood){b.box(0,.45,.085,.024,.055,.11,.006,G);b.at(0,.475,.165,.35,0,0).box(0,0,0,.024,.055,.09,.006,G).pop()}else b.box(0,.46,.095,.024,.06,.14,.006,G);
    b.box(0,.60,.005,.046,.20,.052,.012,F);b.bar([0,.68,0],[0,.90,0],.009,G,6);b.box(0,.80,.03,.010,.045,.03,.002,G);b.post(0,.89,0,.012,.045,G,8,.002);b.tube([[.02,.10,.06],[.045,.28,.10],[.03,.60,.045]],.007,STRAP,4,6);b.pop()}return b}
// air conditioner that sits in a wall under a window, on a wall frame, centred. 1.05 m wide, 0.42 m high
export function wallUnit(b,mat,dark){b.box(0,0,.10,1.05,.42,.20,.016,mat);b.box(0,0,.202,.95,.32,.010,.003,HOLE);for(let i=0;i<6;i++)b.box(0,-.135+i*.054,.212,.95,.018,.018,.003,dark);for(const s of[-1,0,1])b.box(s*.475,0,.214,.02,.34,.024,.004,mat);b.box(0,-.225,.12,1.08,.03,.26,.006,dark);b.tube([[.42,-.2,.15],[.44,-.36,.14],[.44,-.45,.06]],.012,RUB,5,6);return b}
// pull-up frame along x: bays 1.5 m wide with bars at different heights, on y=0. The last bay has dip bars
export function pullUpFrame(b,mat,{bays=3,p=1.5,h=[2.45,2.25,2.6]}={}){for(let i=0;i<=bays;i++){const x=(i-bays/2)*p,t=max(h[min(i,bays-1)%h.length],h[max(0,i-1)%h.length])+.08;b.post(x,-.05,0,.045,t+.05,mat,12,.008);b.post(x,0,0,.13,.05,CONCRETE_DARK,14,.01);b.post(x,t-.01,0,.052,.03,DARK,12,.006)}
  for(let i=0;i<bays;i++){const x=(i-bays/2+.5)*p,y=h[i%h.length];b.bar([x-p/2,y,0],[x+p/2,y,0],.019,STEEL,8);b.post(x-p/2,y-.05,0,.056,.10,mat,12,.006);b.post(x+p/2,y-.05,0,.056,.10,mat,12,.006)}
  const x=bays/2*p;for(const z of[-.28,.28]){b.bar([x,1.2,0],[x,1.2,z],.02,mat,7);b.tube([[x,1.2,z],[x+.35,1.2,z],[x+.62,1.2,z],[x+.68,1.12,z],[x+.68,0,z]],.022,STEEL,7,16)}return b}
// man-shaped steel target on a post, facing +x, on y=0
export function target(b,mat,{h=1.55}={}){b.box(0,.02,0,.5,.04,.4,.01,DARK);b.box(0,h*.35,0,.05,h*.7,.06,.008,shade(CANV,.6));const o=[[-.22,h-1.0],[.22,h-1.0],[.24,h-.42],[.19,h-.30],[.08,h-.25],[.10,h-.10],[.07,h-.01],[-.07,h-.01],[-.10,h-.10],[-.08,h-.25],[-.19,h-.30],[-.24,h-.42]];b.loft(o.map(([z,y])=>[.04,y,z]),o.map(([z,y])=>[.065,y,z]),.004,mat);b.box(.068,h-.60,0,.006,.16,.13,.001,shade(WHT,.8));for(const[y,z]of[[.52,.05],[.63,-.04],[.58,.11],[.70,.02],[.22,.03]])b.at(.066,h-y,z).cyl(0,.006,.013,HOLE,7,.001).pop();return b}
// slatted wooden walkway along x, centred, w wide, on y=0
export function duckboard(b,L,w=.9,{mat=shade(CANV,.72),seed=1}={}){const R=dice(seed*89),n=round(L/.155);for(const s of[-1,0,1])b.box(0,.035,s*w*.36,L,.07,.08,.008,shade(mat,.7));for(let i=0;i<n;i++)b.at(-L/2+(i+.5)*L/n,.085,(R()-.5)*.03,0,(R()-.5)*.03,0).box(0,0,0,.115,.03,w,.006,shade(mat,.75+R()*.45)).pop();return b}
// cloth hung over a rail at y=0 along x: w wide, reaching a metres down in front and c behind
export function drape(b,w,a,c,mat,seed=1){const L=a+c;surface(b,(u,v)=>{const t=v*L-c,x=(u-.5)*w,k=.018*sin(u*13+seed)*min(1,abs(t)*4);return t<-.03?[x,t,-.032-k]:t>.03?[x,-t,.032+k]:[x,.030*cos(t/.03*PI/2)-.0,t]},8,14,mat,true);return b}
// folding table with a rifle in parts, cleaning rods and rags, along x, 1.8 m long, on y=0, with a bench on each side
export function cleaningBench(b,mat,dark,{L=1.9}={}){b.box(0,.76,0,L,.045,.74,.010,mat);for(const s of[-1,1]){b.bar([s*(L/2-.2),.74,-.30],[s*(L/2-.12),0,.30],.018,dark,6);b.bar([s*(L/2-.2),.74,.30],[s*(L/2-.12),0,-.30],.018,dark,6)}
  for(const q of[-1,1]){b.box(0,.44,q*.72,L,.045,.28,.010,mat);for(const s of[-1,1]){b.box(s*(L/2-.25),.21,q*.72,.05,.42,.24,.006,dark)}}
  const G=MAT.gunmetal;b.box(0,.787,0,L*.86,.008,.60,.002,OLV);b.at(-.38,.815,.10,PI/2,.15,0);b.box(-.26,0,0,.24,.11,.035,.012,RUB);b.box(0,0,0,.22,.065,.042,.008,G);b.box(.05,.09,0,.06,.14,.024,.006,G);b.box(.21,0,0,.20,.05,.045,.012,RUB);b.bar([.3,0,0],[.52,0,0],.009,G,6);b.pop();
  b.box(.42,.81,.14,.20,.035,.05,.008,G);b.box(.50,.81,-.06,.17,.03,.03,.008,STEEL);b.bar([.20,.80,-.20],[.75,.80,-.17],.005,STEEL,4);b.bar([.22,.80,-.24],[.70,.80,-.25],.005,MAT.brass,4);b.post(.74,.79,.18,.035,.13,OLV,12,.006);b.box(-.05,.81,-.18,.24,.04,.16,.012,shade(WHT,.7));b.box(-.62,.85,-.20,.30,.14,.18,.012,dark);return b}
// timber window with small panes and a little hinged vent, on a wall frame, centred. Sits in a reveal d deep under a cast lintel
export function paneWindow(b,frameMat,stone,{w=1.2,h=1.4,d=.13}={}){b.box(0,0,.010,w,h,.03,.002,GLASS);for(const s of[-1,1]){b.box(s*(w/2-.035),0,.045,.07,h,.05,.006,frameMat);b.box(0,s*(h/2-.035),.045,w,.07,.05,.006,frameMat);b.box(s*(w/2+.015),0,d/2,.03,h+.06,d,.004,shade(stone,.8))}
  b.box(0,-.0,.050,.09,h-.08,.055,.006,frameMat);b.box(0,h*.16,.046,w-.1,.05,.045,.005,frameMat);b.box(-w*.25,-h*.19,.040,w*.5-.08,.028,.03,.003,frameMat);b.box(w*.25,-h*.19,.040,w*.5-.08,.028,.03,.003,frameMat);b.box(w*.25,h*.31,.044,.028,h*.28,.03,.003,frameMat);
  b.box(.07,-.05,.085,.02,.10,.02,.003,STEEL);b.box(0,h/2+.10,d/2+.02,w+.42,.20,d+.05,.012,stone);b.prism([[-w/2-.12,-h/2-.09],[w/2+.12,-h/2-.09],[w/2+.12,-h/2-.02],[-w/2-.12,-h/2-.02]],0,d+.09,.010,stone);return b}
// square brick chimney h high from y=0 with a stepped cap and a metal rain hood
export function chimney(b,h,mat,{w=.56,seed=1,stone=CONCRETE}={}){b.box(0,h/2,0,w,h,w,.004,CONCRETE_DARK);for(const[i,f]of['front','right','back','left'].entries())onWall(b,f,f==='front'?w/2:f==='back'?-w/2:0,0,f==='right'?w/2:f==='left'?-w/2:0,b=>bricks(b,w,h,mat,{seed:seed+i,bh:.10,back:false,d:.016}));
  b.box(0,h-.16,0,w+.10,.12,w+.10,.012,mat);b.box(0,h+.03,0,w+.18,.10,w+.18,.018,stone);for(const s of[-1,1])for(const q of[-1,1])b.bar([s*w*.36,h+.06,q*w*.36],[s*w*.36,h+.32,q*w*.36],.010,DARK,4);b.loft([[-w*.6,h+.32,-w*.6],[w*.6,h+.32,-w*.6],[w*.6,h+.32,w*.6],[-w*.6,h+.32,w*.6]],[[-.04,h+.46,-.04],[.04,h+.46,-.04],[.04,h+.46,.04],[-.04,h+.46,.04]],.006,DARK);b.box(0,h+.09,0,w*.55,.03,w*.55,.003,HOLE);return b}
// split logs stacked along x with their ends facing z, on y=0
export function logStack(b,w,h,{d=.5,seed=1}={}){const R=dice(seed*443),bark=shade(CANV,.42),cut=shade(CANV,1.45);for(let j=0,y=.075;y<h;j++,y+=.128)for(let x=-w/2+(j%2?.15:.08);x<w/2-.04;x+=.148){const r=.062+R()*.014,k=shade(cut,.7+R()*.5),o=(R()-.5)*.07;b.at(x,y,o,R()*.06,-PI/2,0).lathe([[-d/2,0],[-d/2,r],[d/2,r],[d/2,0]],7,bark,[k,bark,k]).pop()}for(const s of[-1,1])b.box(s*(w/2+.04),h*.52,0,.07,h*1.04,.07,.006,shade(CANV,.55));return b}
// small sentry box, 1.3 m square and 2.5 m high, open towards +x, on y=0
export function guardBooth(b,mat,dark,band=shade(WHT,.7)){const w=.65;b.box(0,.06,0,1.44,.12,1.44,.015,shade(CANV,.6));for(const s of[-1,1])for(const q of[-1,1])b.box(s*(w-.05),1.17,q*(w-.05),.10,2.1,.10,.008,dark);
  const side=(f,x,z)=>onWall(b,f,x,.12,z,b=>{for(let i=0;i<6;i++)b.box(-.5+i*.2,.52,-.03,.192,1.04,.04,.005,shade(mat,.92+(i*7%5)*.04));b.box(0,1.07,0,1.24,.07,.09,.006,dark);b.box(0,1.95,-.03,1.2,.34,.04,.005,mat);b.box(0,1.44,-.03,1.12,.68,.012,.001,GLASS);b.box(0,1.44,-.02,.05,.70,.05,.004,dark);b.box(0,.70,-.004,1.2,.16,.02,.003,band)});side('right',0,w);side('left',0,-w);side('back',-w,0);
  b.box(w-.05,2.1,0,.09,.12,1.2,.008,dark);const q=(k,y)=>[[-k,y,-k],[k,y,-k],[k,y,k],[-k,y,k]];b.loft(q(.86,2.22),q(.86,2.27),.008,dark);b.loft(q(.84,2.268),q(.10,2.66),.012,mat);b.post(0,2.64,0,.05,.09,dark,10,.01);b.box(-.35,.95,0,.4,.04,1.05,.006,shade(CANV,.8));b.box(-.45,1.04,.3,.16,.14,.22,.015,DARK);b.at(-.05,2.12,0);striplight(b,.4);b.pop();return b}
// concrete wall from an assault course: a window to climb through and a low hole to crawl through. 3.6 m on x, 2.3 m high
export function breachWall(b,mat=CONCRETE,band=shade(WHT,.7)){const B=(x0,x1,y0,y1)=>b.box((x0+x1)/2,(y0+y1)/2,0,x1-x0,y1-y0,.32,.022,mat);B(-1.8,-1.3,0,2.3);B(-1.3,-.3,0,.95);B(-1.3,-.3,1.95,2.3);B(-.3,.45,0,2.3);B(.45,1.35,.85,2.3);B(1.35,1.8,0,2.3);b.box(0,-.02,0,3.8,.10,.60,.02,shade(mat,.8));
  for(const z of[-.163,.163]){for(const[x0,x1,y0,y1]of[[-1.38,-1.30,.87,2.03],[-.30,-.22,.87,2.03],[-1.30,-.30,.87,.95],[-1.30,-.30,1.95,2.03],[.37,.45,0,.93],[1.35,1.43,0,.93],[.45,1.35,.85,.93]])b.box((x0+x1)/2,(y0+y1)/2,z,x1-x0,y1-y0,.010,.002,band)}return b}
// washing trough with taps along x, L long, on y=0
export function washTrough(b,mat,dark,{L=3}={}){for(const s of[-1,0,1])b.box(s*(L/2-.25),.36,0,.09,.72,.44,.01,dark);b.box(0,.74,0,L,.05,.56,.010,mat);for(const s of[-1,1]){b.box(0,.85,s*.265,L,.20,.035,.008,mat);b.box(s*(L/2-.017),.85,0,.035,.20,.56,.008,mat)}b.box(0,.773,0,L-.08,.012,.48,.002,shade(GLASS,1.6,{r:.12}));
  b.bar([-L/2+.1,1.32,0],[L/2-.1,1.32,0],.028,STEEL,8);for(const s of[-1,1])b.bar([s*(L/2-.1),.7,0],[s*(L/2-.1),1.32,0],.028,STEEL,8);const n=round(L/.6);for(let i=0;i<n;i++){const x=-L/2+(i+.5)*L/n;for(const s of[-1,1]){b.tube([[x,1.32,0],[x,1.30,s*.10],[x,1.18,s*.13]],.013,MAT.brass,6,6);b.box(x,1.345,s*.09,.07,.014,.02,.003,MAT.brass)}}b.tube([[L/2-.3,.72,0],[L/2-.3,.3,0],[L/2-.3,.02,.1]],.035,dark,7,6);return b}
// cast-iron stove for heating with its pipe up to y=top, on y=0
export function stove(b,top,mat=DARK){for(const s of[-1,1])for(const q of[-1,1])b.box(s*.16,.09,q*.16,.05,.18,.05,.006,mat);b.post(0,.17,0,.25,.62,mat,20,.02);for(const y of[.32,.55,.77])b.post(0,y,0,.262,.03,mat,20,.006);b.post(0,.80,0,.21,.05,mat,18,.01);b.box(.245,.42,0,.03,.20,.22,.008,shade(mat,1.5));b.box(.262,.42,.07,.02,.03,.08,.004,STEEL);b.box(.245,.23,0,.03,.07,.20,.006,HOLE);b.post(0,.84,0,.07,top-.84,shade(mat,1.2),12,.004);for(const y of[1.3,1.95])b.post(0,y,0,.078,.03,STEEL,12,.004);b.box(.2,.012,0,1.0,.02,.9,.003,STEEL);return b}
// enamel lamp on a curved bracket, on a wall frame
export function dishLamp(b,mat){b.box(0,0,.02,.12,.18,.04,.008,DARK);b.tube([[0,0,.03],[0,.18,.12],[0,.24,.32],[0,.16,.46]],.016,mat,7,12);b.at(0,.02,.46,0,0,PI/2).lathe([[-.02,0],[-.02,.05],[.04,.05],[.14,.055],[.14,.04],[.05,.16],[.02,.21],[0,.215],[.03,.15],[.10,.04]].slice(0,4),12,DARK).lathe([[.10,.0],[.10,.05],[.03,.17],[-.01,.215],[-.02,.215],[.02,.16],[.09,.0]],22,mat).pop();b.at(0,.03,.46).geo(new THREE.SphereGeometry(.055,12,8),LAMP).pop();return b}
// timber pole with insulators, wires' stubs and two horn loudspeakers facing +x, h high, on y=0
export function hornPole(b,h,mat=shade(CANV,.5)){b.post(0,-.1,0,.12,h*.5,mat,12,.004);b.post(0,h*.5-.12,0,.105,h*.5+.12,mat,12,.01);b.box(0,h-.35,0,.09,.10,1.3,.008,shade(mat,.85));for(const s of[-1,-.55,.55,1]){b.post(0,h-.30,s*.55,.012,.09,STEEL,6,.002);b.post(0,h-.23,s*.55,.038,.09,shade(WHT,.75),10,.012)}
  for(const s of[-1,1]){b.at(.10,h-1.15,s*.05,0,-s*.75,.06);b.lathe([[0,0],[0,.07],[.16,.075],[.20,.045],[.34,.075],[.46,.15],[.53,.24],[.54,.24],[.47,.14],[.35,.06],[.28,.0]],18,shade(WHT,.45));b.pop()}b.box(.03,h-1.15,0,.16,.10,.18,.01,DARK);b.box(.12,1.5,0,.12,.42,.30,.012,DARK);line(b,[[.115,1.7,.05],[.11,h-1.2,.05]],.013,RUB);return b}

// ---------- added for the war factories: ribbed cladding, factoryBrick, steel windows, steel frames, cranes, spare parts and shop floor kit
export const SAFETY=mix(BRASS,WHT,.20,{r:.85,m:0,p:.35}); // faded yellow for floor lines and guards
// box with plain edges: 12 triangles instead of 44, for small or dark things nobody sees close up
export function plain(b,x,y,z,sx,sy,sz,mat){sx/=2;sy/=2;sz/=2;for(const[n,u,v]of[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]]){const N=V(...n),P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>V(x+(n[0]+u[0]*p+v[0]*q)*sx,y+(n[1]+u[1]*p+v[1]*q)*sy,z+(n[2]+u[2]*p+v[2]*q)*sz));b.fan(P,[N,N,N,N],mat,0)}return b}
// ribbed metal cladding L long on a wall, same frame and holes as wall()
export function ribbed(b,L,y0,y1,{holes=[],t=.22,mat,core,pitch=.30,rib=.15,out=.040,top}={}){
  for(const[u0,u1,v0,v1]of pieces([0,L,...holes.flatMap(h=>[h[0],h[1]])],[y0,y1,...holes.flatMap(h=>[h[2],h[3]])],holes))b.box((u0+u1)/2,(v0+v1)/2,-t/2,u1-u0,v1-v0,t,.001,mat);
  const n=round(L/pitch);for(let i=0;i<n;i++){const u=(i+.5)*L/n,h=holes.filter(q=>u>q[0]-rib/2&&u<q[1]+rib/2).sort((p,q)=>p[2]-q[2]);let y=y0;for(const q of[...h,[0,0,top?top(u):y1,0]]){if(q[2]-y>.08)fold(b,u,y+.002,q[2]-.002,rib,out,mat);y=max(y,q[3])}}
  return b}
// one raised fold in a metal sheet: a face and two sloping sides
export function fold(b,u,y0,y1,w,out,mat){const a=w/2,c=w*.32,q=(x0,z0,x1,z1,e)=>{const n=V(z0-z1,0,x1-x0).normalize();b.fan([V(x0,y0,z0),V(x1,y0,z1),V(x1,y1,z1),V(x0,y1,z0)],[n,n,n,n],mat,e)};q(u-a,0,u-c,out,.5);q(u-c,out,u+c,out,0);q(u+c,out,u+a,0,.5);return b}
// running-bond factoryBrick over a mortar wall, same frame and holes as wall(). Every brick is one flat face, with its own tone.
// top(u) gives a sloping upper edge; the wall behind the bricks is then up to the caller
export function factoryBrick(b,L,y0,y1,{holes=[],t=.38,mats,mortar,w=.26,h=.088,joint=.012,seed=1,top}={}){const R=dice(seed*611),N=V(0,0,1),z=.004;
  for(const[u0,u1,v0,v1]of pieces([0,L,...holes.flatMap(q=>[q[0],q[1]])],[y0,y1,...holes.flatMap(q=>[q[2],q[3]])],holes))if(!top)b.box((u0+u1)/2,(v0+v1)/2,-t/2,u1-u0,v1-v0,t,.001,mortar);
  const face=(a,c,d,e,m)=>{if(c-a>.03&&e-d>.02)b.fan([V(a,d,z),V(c,d,z),V(c,e,z),V(a,e,z)],[N,N,N,N],m,0)};
  for(let r=0,y=y0;y<y1-.02;r++,y+=h)for(let u=r%2?-w/2:0;u<L;u+=w){const m=shade(mats[(R()*mats.length)|0],.80+R()*.36);let a=max(0,u)+joint/2,c=min(L,u+w)-joint/2,d=y+joint/2,e=min(top?min(y1,top((a+c)/2)):y1,y+h)-joint/2,gone=false;
      for(const q of holes){if(c<=q[0]||a>=q[1]||e<=q[2]||d>=q[3])continue;if(a<q[0])c=q[0];else if(c>q[1])a=q[1];else if(d<q[2])e=q[2];else if(e>q[3])d=q[3];else gone=true}if(!gone)face(a,c,d,e,m)}
  return b}
// factory window made of steel bars, centred, with no glass. pane() is the glass: it shows from outside only, so daylight reaches the room
export function steelWindow(b,w,h,cols,rows,mat,{d=.10,sill=true}={}){frame(b,-w/2,w/2,-h/2,h/2,mat,{w:.08,d,sill});for(let i=1;i<cols;i++)b.box(-w/2+i*w/cols,0,-.03,.035,h,.06,.004,mat);for(let i=1;i<rows;i++)b.box(0,-h/2+i*h/rows,-.03,w,.035,.05,.004,mat);return b}
export function pane(b,w,h,mat=GLASS){const n=V(0,0,1);b.fan([V(-w/2,-h/2,0),V(w/2,-h/2,0),V(w/2,h/2,0),V(-w/2,h/2,0)],[n,n,n,n],mat,0);return b}
// rolled steel I-beam from a to c, h deep towards out, w wide
export function iBeam(b,a,c,h,w,mat,out=[0,1,0]){const o=V(...out).normalize(),q=(p,k)=>V(...p).addScaledVector(o,k).toArray();beam(b,a,c,.022,h-.03,mat,out,.003);for(const s of[-1,1])beam(b,q(a,s*(h/2-.014)),q(c,s*(h/2-.014)),w,.028,mat,out,.006);return b}
// overhead travelling crane across z from z0 to z1, its two girders at height y (underside), with trolley, hook and hanging control box. k: how much light reaches it
export function overheadCrane(b,x,y,z0,z1,mat,{hook=.8,at=.5,k=1}={}){const m=shade(mat,k),d=shade(DARK,k),st=shade(STEEL,k),zc=z0+(z1-z0)*at;
  for(const s of[-1,1]){b.box(x+s*.55,y+.30,(z0+z1)/2,.20,.60,z1-z0-.1,.02,m);b.box(x+s*.55,y+.61,(z0+z1)/2,.28,.03,z1-z0-.1,.006,d);b.box(x+s*.55,y+.01,(z0+z1)/2,.28,.03,z1-z0-.1,.006,m)}
  for(const z of[z0+.05,z1-.05]){b.box(x,y+.14,z,2.3,.28,.22,.02,d);for(const s of[-1,1])b.at(x+s*.95,y+.02,z,0,PI/2,0).cyl(-.06,.06,.12,st,16).pop()}
  b.box(x,y+.72,zc,1.35,.16,.80,.015,d);b.at(x,y+.98,zc,0,PI/2,0).cyl(-.36,.30,.20,m,20,.02).pop();b.box(x+.38,y+.95,zc+.1,.30,.34,.40,.02,d);
  for(const s of[-1,1])for(const q of[-1,1])b.bar([x+s*.07,y+.9,zc+q*.1],[x+s*.05,y-hook+.42,zc+q*.05],.009,st,4);
  b.box(x,y-hook+.32,zc,.20,.28,.22,.03,m);b.tube([[x,y-hook+.2,zc],[x,y-hook+.08,zc],[x+.09,y-hook-.02,zc],[x,y-hook-.10,zc],[x-.09,y-hook-.03,zc]],.026,st,7,14);
  return b}
// flat stack of spare track, laid in layers of links along x
export function trackStack(b,links,layers,{w=.60,p=.17,h=.085,seed=1,mat=MAT.track}={}){const R=dice(seed*733);for(let j=0;j<layers;j++){const sh=(R()-.5)*.08,sz=(R()-.5)*.05;for(let i=0;i<links;i++){const x=(i-(links-1)/2)*p+sh,y=h*(j+.5),m=shade(mat,.75+R()*.5);if(j===layers-1)b.box(x,y,sz,p*.88,h*.62,w,.012,m);else plain(b,x,y,sz,p*.88,h*.62,w,m);for(const s of[-1,1]){if(j===layers-1)b.box(x,y+h*.30,sz+s*w*.23,p*.62,h*.34,w*.36,.012,RUB);plain(b,x,y,sz+s*(w/2+.012),p*1.02,h*.5,.05,STEEL)}}}return b}
// road wheels lying in a pile
export function wheelPile(b,n,mat,{r=.33,w=.18}={}){for(let i=0;i<n;i++)b.at((i%2)*.03,i*(w+.012),(i%3)*.02,0,0,PI/2).lathe(i<n-1?[[0,r*.7],[0,r],[w,r],[w,r*.7]]:[[0,r*.7],[0,r],[w-.01,r],[w,r-.01],[w,r*.86],[w-.03,r*.82],[w-.03,r*.34],[w,r*.30],[w,0]],16,mat,i<n-1?[RUB,RUB,RUB]:[RUB,RUB,RUB,RUB,mat,mat,mat,mat]).pop();return b}
// heavy storage racking along x with boxes and drums on it, back at z=0
export function racking(b,w,h,levels,mats,{d=.8,seed=1}={}){const R=dice(seed*331),n=max(1,round(w/1.6));for(let i=0;i<=n;i++)for(const z of[.04,d-.04])b.box(-w/2+.04+i*(w-.08)/n,h/2,z,.08,h,.07,.006,DARK);
  for(let i=0;i<levels;i++){const y=.14+i*(h-.1)/levels,room=(h-.1)/levels-.16;for(const z of[.04,d-.04])b.box(0,y,z,w-.1,.10,.045,.006,SAFETY);plain(b,0,y+.055,d/2,w-.1,.02,d-.06,STEEL);let x=-w/2+.16;while(x<w/2-.45){const k=.38+R()*.42,q=min(room,.24+R()*.36),m=shade(mats[(R()*mats.length)|0],.8+R()*.4);if(x+k>w/2-.12)break;if(R()<.8){b.box(x+k/2,y+.065+q/2,d/2,k,q,d*.72,.012,m);plain(b,x+k/2,y+.065+q*.72,d*.86+.004,k*.98,.02,.008,shade(m,.6));plain(b,x+k/2,y+.065+q*.42,d*.86+.004,k*.3,.09,.008,shade(WHT,.45))}else b.post(x+k/2,y+.065,d/2,k*.42,q,m,14,.012);x+=k+.05}}
  return b}
// tall gas bottles chained to a rack, backs at z=0
export function gasBottles(b,mats){const n=mats.length;b.box(0,.04,.20,n*.28+.1,.05,.40,.008,DARK);for(const y of[.55,1.15])b.box(0,y,.03,n*.28+.1,.05,.03,.005,DARK);mats.forEach((m,i)=>{const x=(i-(n-1)/2)*.28;b.at(x,.065,.18,0,0,PI/2).lathe([[0,0],[0,.10],[.02,.115],[1.25,.115],[1.36,.08],[1.42,.045],[1.42,0]],16,m).pop();b.post(x,1.47,.18,.022,.10,BRASS,8,.004);b.bar([x-.05,1.54,.18],[x+.05,1.54,.18],.012,BRASS,5)});for(const y of[.62,1.2])line(b,[[-n*.14-.03,y,.05],[-n*.14+.02,y,.30],[n*.14-.02,y,.30],[n*.14+.03,y,.05]],.008,STEEL,4);return b}
// hose or cable on a wall reel
export function hoseReel(b,mat,{r=.26,drop=1.2}={}){b.box(0,0,.03,.22,.34,.06,.01,DARK);b.at(0,0,.18,0,-PI/2,0);b.cyl(-.10,.10,r*.62,RUB,20,.02);for(const s of[-1,1])b.cyl(s*.11-.008,s*.11+.008,r,mat,22,.004);b.pop();b.tube([[r*.6,-.02,.18],[r*.66,-drop*.5,.17],[r*.55,-drop,.16],[r*.35,-drop+.04,.16]],.018,RUB,6,10);return b}
// roller cabinet full of tools, back at z=0
export function toolChest(b,mat,{w=1.1,h=1.05}={}){b.box(0,h/2+.10,.26,w,h,.50,.015,mat);for(const s of[-1,1])for(const z of[.08,.44])b.at(s*(w/2-.10),.06,z,0,-PI/2,0).cyl(-.025,.025,.06,RUB,12).pop();for(let i=0;i<5;i++){const y=.10+h*(.10+i*.19);b.box(0,y,.515,w-.06,h*.165,.016,.006,shade(mat,.85));b.box(0,y+h*.05,.53,w-.20,.022,.02,.005,STEEL)}b.box(0,h+.125,.26,w+.02,.03,.52,.006,DARK);b.box(-w*.2,h+.20,.25,.36,.12,.18,.01,DARK);return b}
// oil stain or tyre mark: a flat blot on the floor
export function stain(b,x,y,z,r,mat,seed=1){const R=dice(seed*389),n=14,up=V(0,1,0),c=V(x,y,z),P=[];for(let i=0;i<n;i++){const a=-i/n*2*PI,q=r*(.62+R()*.5);P.push(V(x+cos(a)*q*1.2,y,z+sin(a)*q))}for(let i=0;i<n;i++)b.tri([c,P[i],P[(i+1)%n]],[up,up,up],mat,0);return b}
// steel storage tank lying along x on two cradles, r radius, L long, standing on y=0
export function tankOnCradles(b,L,r,mat,dark){const y=r+.42;b.at(0,y,0).lathe([[-L/2-.16,0],[-L/2-.13,r*.5],[-L/2-.04,r*.88],[-L/2+.04,r],[L/2-.04,r],[L/2+.04,r*.88],[L/2+.13,r*.5],[L/2+.16,0]],32,mat).pop();
  for(const s of[-1,1]){const x=s*L*.30;b.at(x,0,0,0,PI/2,0).prism([[-r*.95,0],[r*.95,0],[r*.95,.10],[r*.80,y-r*.52],[r*.55,y-r*.80],[0,y-r*.97],[-r*.55,y-r*.80],[-r*.80,y-r*.52],[-r*.95,.10]],-.09,.09,.012,dark).pop();b.at(x,y,0).lathe([[-.05,r+.001],[-.05,r+.014],[.05,r+.014],[.05,r+.001]],32,dark).pop()}
  b.post(0,y+r-.02,0,.24,.10,dark,20,.01);b.post(0,y+r+.07,0,.20,.035,mat,20,.01);b.post(L*.3,y+r-.02,.1,.03,.5,STEEL,8);b.box(L*.3,y+r+.5,.1,.14,.08,.10,.02,DARK);return b}
// wind-driven roof ventilator: the ball of blades, centred on the origin. It turns about y
export function ventBall(b,r,mat,n=18){for(let i=0;i<n;i++){const a=i/n*2*PI;surface(b,(u,v)=>{const t=(v-.5)*2.3,q=a+(u-.5)*.42,k=r*cos(t)*(1-.16*u)+.02;return[cos(q)*k,sin(t)*r*.86,-sin(q)*k]},1,6,mat,true)}for(const s of[-1,1])b.post(0,s*r*.79-.012,0,r*.42,.024,mat,18,.004);b.post(0,-r*.8,0,.02,r*1.6,DARK,6);return b}

// ---------- added for the Supply Centre
// flat board or plate with plain edges: 12 triangles, for the many small boards in pallets and crates
export const board=(b,x,y,z,sx,sy,sz,mat)=>b.at(x,y,z).geo(new THREE.BoxGeometry(sx,sy,sz),mat,.25).pop();
// profiled sheet steel in the wall frame, from u0 to u1 and v0 up to v1 (a number, or a function of u for a gable). inside: also seen from behind
export function profiled(b,u0,u1,v0,v1,mat,{pitch=.28,depth=.036,inside=false}={}){const n=max(1,round((u1-u0)/pitch)),p=(u1-u0)/n,top=typeof v1==='function'?v1:()=>v1,q=[[0,.006],[.22,.006],[.36,depth],[.78,depth],[.92,.006],[1,.006]];
  for(let i=0;i<n;i++)for(let k=0;k<5;k++){const a=u0+(i+q[k][0])*p,c=u0+(i+q[k+1][0])*p,za=q[k][1],zc=q[k+1][1],N=V(za-zc,0,c-a).normalize(),P=[V(a,v0,za),V(c,v0,zc),V(c,top(c),zc),V(a,top(a),za)];b.fan(P,[N,N,N,N],mat,k%2?.5:0);if(inside){const M=N.clone().negate();b.fan([...P].reverse(),[M,M,M,M],mat,0)}}
  return b}
// wall of profiled sheet over a solid core, with openings [u0,u1,v0,v1]
export function cladWall(b,L,y0,y1,{holes=[],t=.16,mat,core,pitch=.30,depth=.04}={}){const cut=pieces([0,L,...holes.flatMap(h=>[h[0],h[1]])],[y0,y1,...holes.flatMap(h=>[h[2],h[3]])],holes);
  for(const[u0,u1,v0,v1]of cut){b.box((u0+u1)/2,(v0+v1)/2,-t/2,u1-u0,v1-v0,t,.001,core);profiled(b,u0,u1,v0,v1,mat,{pitch,depth})}return b}
// Freight container on y=0, door on the +x end. Standard 20-foot size by default; L 2.991 gives the 10-foot one. open: how far the doors stand open, in radians
export function freightContainer(b,mat,dark,{L=6.058,W=2.438,H=2.591,open=0,rods=2}={}){const x=L/2,z=W/2,e=.10;
  if(!open)b.box(-.03,H/2,0,L-.16,H-.16,W-.14,.004,dark);
  else{b.box(-.03,.13,0,L-.16,.05,W-.14,.004,shade(CANV,.45));for(const[Y,k]of[[H-.10,.35]])b.box(-.03,Y,0,L-.16,.04,W-.14,.004,shade(mat,k));for(const s of[-1,1])b.box(-.03,H/2,s*(z-.085),L-.16,H-.2,.03,.004,shade(mat,.5));b.box(-x+.09,H/2,0,.04,H-.2,W-.16,.004,shade(mat,.4))}
  for(const s of[-1,1])for(const q of[-1,1]){b.box(s*(x-.06),H/2,q*(z-.06),.12,H-.22,.12,.014,mat);for(const y of[.059,H-.059]){b.box(s*(x-.089),y,q*(z-.081),.178,.118,.162,.012,dark);board(b,s*(x-.089),y,q*(z-.0005),.08,.05,.006,HOLE);board(b,s*(x-.0005),y,q*(z-.081),.006,.05,.075,HOLE)}}
  for(const q of[-1,1])for(const y of[.075,H-.05])b.box(0,y,q*(z-.05),L-.34,y<1?.15:.09,.09,.010,mat);for(const s of[-1,1])for(const y of[.075,H-.055])b.box(s*(x-.05),y,0,.09,y<1?.15:.11,W-.32,.010,mat);
  // ribbed sides, end and roof
  for(const[f,l,X,Z]of[['right',L-.24,-(L-.24)/2,z-.055],['left',L-.24,(L-.24)/2,-z+.055],['back',W-.24,-x+.055,-(W-.24)/2]])onWall(b,f,X,0,Z,b=>profiled(b,0,l,.14,H-.09,mat));
  b.at(-(L-.2)/2,H-.045,z-.10,-PI/2,0,0);profiled(b,0,L-.2,0,W-.2,mat,{pitch:.36,depth:.022});b.pop();
  // doors with their locking rods
  for(const s of[-1,1]){const w=W/2-.09;b.at(x-.045,0,s*(z-.10),0,s*open*-1,0);b.at(0,0,-s*w/2);b.box(0,H/2,0,.05,H-.28,w-.012,.010,mat);b.box(.028,H/2,0,.012,H-.46,w-.16,.004,shade(mat,.93));
    for(const y of[.45,H/2,H-.45])b.box(.02,y,s*(w/2-.015),.075,.13,.10,.010,dark);
    for(let i=0;i<rods;i++){const r=rods>1?(i?.29:-.21):0;b.bar([.058,.16,s*r],[.058,H-.16,s*r],.017,STEEL,6);for(const y of[.20,.75,H-.75,H-.20])board(b,.048,y,s*r,.05,.06,.09,dark);b.box(.082,1.05,s*(r-.12),.016,.035,.30,.004,STEEL)}
    if(s>0)b.box(.036,H*.72,.02,.004,.26,.36,.001,shade(WHT,.6));b.pop();b.pop()}
  return b}
// wooden pallet, 1.2 x 1.0 m and 0.144 m high, on y=0
export function pallet(b,mat=shade(CANV,1.05)){for(let i=0;i<7;i++)board(b,0,.133,-.455+i*.1517,1.2,.022,.10,shade(mat,.86+(i*5%7)*.04));for(const x of[-.5475,0,.5475]){board(b,x,.111,0,.10,.022,1.0,shade(mat,.8));for(const z of[-.43,0,.43])board(b,x,.061,z,.10,.078,.14,shade(mat,.75))}for(const z of[-.43,0,.43])board(b,0,.011,z,1.2,.022,.10,shade(mat,.8));return b}
// timber packing case with battens and corner straps, on y=0
export function packingCase(b,w,h,d,mat=shade(CANV,1.1),seed=1){const R=dice(seed*617),n=max(3,round(h/.16)),t=.022;b.box(0,h/2,0,w-.05,h-.02,d-.05,.004,shade(mat,.45));
  for(const s of[-1,1]){for(let i=0;i<n;i++){const y=(i+.5)*h/n;board(b,0,y,s*(d/2-t),w-.03,h/n-.012,t,shade(mat,.82+R()*.34));board(b,s*(w/2-t),y,0,t,h/n-.012,d-.03,shade(mat,.82+R()*.34))}
    for(const u of[-1,1]){b.box(u*(w/2-.05),h/2,s*(d/2-.003),.09,h,.024,.004,mat);b.box(s*(w/2-.003),h/2,u*(d/2-.05),.024,h,.09,.004,mat)}for(const y of[.045,h-.045]){b.box(0,y,s*(d/2-.003),w-.19,.09,.024,.004,mat);b.box(s*(w/2-.003),y,0,.024,.09,d-.19,.004,mat)}
    const a=w/2-.10,c=h-.10;beam(b,[-a*s,.09,s*(d/2-.002)],[a*s,c,s*(d/2-.002)],.08,.02,shade(mat,.92),[0,0,s],.004)}
  const m=max(4,round(d/.16));for(let i=0;i<m;i++)board(b,0,h-.004,-d/2+(i+.5)*d/m,w-.01,t,d/m-.012,shade(mat,.84+R()*.32));for(const u of[-1,1])b.box(u*w*.3,h+.014,0,.09,.022,d,.004,mat);return b}
// a loaded pallet. kind: cartons, ammo, drums, sacks, tarp, empty (a pile of pallets)
export function palletLoad(b,kind,{mats=[OLV,CAN2],seed=1}={}){const R=dice(seed*449),pick=()=>shade(mats[(R()*mats.length)|0],.85+R()*.3);pallet(b);const y=.146;
  if(kind==='cartons'){for(let j=0;j<4;j++)for(let i=0;i<3;i++)for(const s of[-1,1])if(j<3||i<2)b.box(-.39+i*.39+(R()-.5)*.012,y+.15+j*.302,s*.245+(R()-.5)*.012,.38,.295,.475,.012,pick());for(const x of[-.39,0])for(const s of[-1,1])b.box(x,y+.60-(x?0:0),s*.492,.03,1.21,.006,.001,STRAP);for(const x of[-.39,0])b.box(x,y+1.212,0,.03,.006,.98,.001,STRAP)}
  if(kind==='ammo'){for(let j=0;j<3;j++)for(const s of[-1,1]){b.at((R()-.5)*.02,y+j*.33,s*.245);crate(b,1.08,.32,.44,pick());b.pop()}}
  if(kind==='drums')for(const x of[-.29,.29])for(const z of[-.24,.24]){const m=pick();b.at(x,y,z,0,0,PI/2).lathe([[0,.27],[.30,.282],[.31,.294],[.33,.294],[.34,.282],[.58,.282],[.59,.294],[.61,.294],[.62,.282],[.87,.282],[.88,.272],[.86,.26],[.86,0]],16,m).pop();b.post(x+.14,y+.86,z,.03,.022,STEEL,6,.004)}
  if(kind==='drums')for(const h of[.36,.70])for(const q of[-1,1]){b.box(0,y+h,q*.537,.826,.03,.008,.001,STRAP);b.box(q*.587,y+h,0,.008,.03,.726,.001,STRAP);for(const u of[-1,1])b.at(u*.29,y+h,q*.24,0,u*q*PI/4,0).box(0,0,q*.297,.25,.03,.008,.001,STRAP).pop()}
  if(kind==='sacks')for(let j=0;j<5;j++)for(let i=0;i<2;i++)for(let k=0;k<2;k++){const t=j%2;b.at((i-.5)*(t?.56:.60),y+.075+j*.135,(k-.5)*.49,0,(R()-.5)*.08,0).bag(0,0,0,.62,.17,.52,pick(),seed+j*5+i*2+k,8).pop()}
  if(kind==='tarp'){const m=pick(),q=(w,d,h)=>[[-w,h,-d],[w,h,-d],[w,h,d],[-w,h,d]];b.loft(q(.60,.50,y-.03),q(.57,.47,y+.70),.03,m);b.loft(q(.57,.47,y+.69),q(.48,.38,y+.94),.07,shade(m,1.08));for(const x of[-.28,.28]){for(const s of[-1,1]){beam(b,[x,y-.02,s*.505],[x,y+.72,s*.478],.035,.010,STRAP,[0,0,s],.002);beam(b,[x,y+.72,s*.478],[x,y+.95,s*.375],.035,.010,STRAP,[0,.5,s],.002)}b.box(x,y+.947,0,.035,.010,.76,.002,STRAP)}for(let i=0;i<5;i++)for(const s of[-1,1])beam(b,[-.5+i*.25,y-.01,s*.512],[-.5+i*.25+.03,y+.55,s*.488],.02,.014,shade(m,.72),[0,0,s],.003)}
  if(kind==='empty')for(let i=1;i<7;i++){b.at((R()-.5)*.05,i*.146,(R()-.5)*.05,0,(R()-.5)*.08,0);pallet(b,shade(CANV,.85+R()*.4));b.pop()}
  return b}
// tall storage rack along x, backs at z=0, 1.1 m deep. bays 2.7 m wide, a full pallet on every shelf. k darkens everything
export function palletRack(b,bays,levels,{gap=1.5,k=1,mats=[OLV,CAN2,CANV],seed=1,cases=false}={}){const L=bays*2.7,R=dice(seed*733),D=m=>shade(m,k),H=(levels-1)*gap+1.1;
  for(let i=0;i<=bays;i++){const x=-L/2+i*2.7;for(const z of[.06,1.04]){b.box(x,H/2,z,.09,H,.08,.006,D(shade(DARK,1.4)));board(b,x,.01,z,.16,.02,.14,D(DARK))}for(let y=.3;y<H-.5;y+=.75)b.bar([x,y,.06],[x,y+.7,1.04],.014,D(STEEL),4)}
  for(let j=0;j<levels;j++){const y=j*gap;for(let i=0;i<bays;i++){const x=-L/2+(i+.5)*2.7;if(j)for(const z of[.06,1.04])b.box(x,y-.06,z,2.61,.12,.05,.006,D(mix(RED,BRASS,.35,{m:0,r:.7})));
      for(const s of[-1,1]){if(R()<.10)continue;b.at(x+s*.64,y,.55,0,(R()-.5)*.05,0);board(b,0,.07,0,1.2,.14,.98,D(shade(CANV,.62)));const m=D(shade(mats[(R()*mats.length)|0],.8+R()*.45)),t=R(),h=.55+R()*(gap>1.3?.45:.2);
        if(t<.35){for(const q of[-1,1])for(const u of[-1,1])for(const v of[0,1])b.box(q*.29,.15+h*(.25+v*.5),u*.24,.56,h*.49,.46,.012,shade(m,.88+R()*.24))}
        else if(t<.72){if(cases){b.at(0,.14,0);packingCase(b,1.12,h,.92,D(shade(CANV,.8+R()*.4)),seed+i+j*7);b.pop()}else for(let v=0;v<2;v++){b.at(0,.14+v*h*.5,0);crate(b,1.08,h*.49,.88,m);b.pop()}}
        else for(const q of[-1,1])for(const u of[-1,1])b.post(q*.28,.14,u*.24,.255,.84,shade(m,.9+R()*.2),12,.02);b.pop()}}}
  return b}
// Forklift for 2.5 t, facing +x, on y=0, centred between its axles: 2.65 m to the face of the forks, 1.16 m wide, 2.13 m to the top of the guard. lift: height of the forks
export function forkliftTruck(b,mat,dark,{lift=.10}={}){const seat=shade(RUB,1.3);
  for(const[x,r,w,s]of[[.84,.34,.24,.46],[-.84,.27,.18,.47]])for(const q of[-1,1])b.at(x,r,q*s,0,PI/2,0),tyre(b,r,w),b.pop();
  // chassis, counterweight, engine cover, floor and dash
  b.box(.05,.40,0,1.75,.30,.72,.03,dark);b.prism([[-1.33,.42],[-1.27,.26],[-1.08,.26],[-1.08,.60],[-.62,.60],[-.62,1.02],[-1.20,1.02],[-1.33,.86]],-.56,.56,.05,dark);b.box(-.26,.78,0,.78,.44,.86,.05,mat);b.box(.38,.46,0,.62,.05,.98,.012,DARK);
  for(const s of[-1,1]){b.prism([[.44,.42],[.56,.74],[1.10,.74],[1.20,.55],[1.20,.42],[1.12,.71],[.60,.71]].slice(0,4),s*.46-.11,s*.46+.11,.02,mat);b.box(-.05,.52,s*.50,.9,.18,.10,.02,mat);b.box(.30,.27,s*.52,.34,.04,.14,.008,DARK)}
  b.prism([[.70,.48],[.98,.48],[.90,1.06],[.72,1.10]],-.40,.40,.03,mat);b.at(.60,1.16,0,0,0,.45);b.post(0,-.22,0,.022,.24,DARK,8);torus(b,0,.03,0,.17,.016,RUB,PI/2,0,0,18);b.pop();for(const z of[.20,.27,.34])b.bar([.80,1.05,z],[.77,1.24,z],.010,DARK,5);
  b.box(-.24,1.05,0,.46,.12,.48,.045,seat);b.at(-.46,1.30,0,0,0,.14).box(0,0,0,.12,.50,.46,.045,seat).pop();
  // overhead guard, gas bottle, lamps
  for(const s of[-1,1]){line(b,[[.86,.95,s*.42],[.52,2.08,s*.44],[-.72,2.08,s*.44],[-.98,1.00,s*.44]],.030,dark,8)}for(let i=0;i<8;i++)b.box(.48-i*.165,2.105,0,.045,.045,.90,.008,dark);
  b.at(-1.0,1.19,0,0,PI/2,0).lathe([[-.38,0],[-.38,.08],[-.33,.14],[.33,.14],[.38,.08],[.38,0]],16,shade(WHT,.55)).pop();for(const z of[-.2,.2])torus(b,-1.0,1.19,z,.145,.012,DARK,0,0,0,14);
  for(const s of[-1,1]){b.box(.58,1.98,s*.40,.10,.12,.14,.02,DARK);board(b,.635,1.98,s*.40,.008,.09,.11,WHT);b.box(-1.325,.90,s*.44,.02,.09,.13,.006,RED)}b.post(-.60,2.10,.25,.05,.10,mix(RED,BRASS,.6,{r:.3,m:0}),10,.02);
  // mast, chains, carriage, backrest and forks
  for(const s of[-1,1]){b.box(1.13,1.10,s*.33,.13,2.04,.07,.008,DARK);b.box(1.15,1.08,s*.255,.09,1.98,.05,.006,STEEL);b.post(1.05,.16,s*.20,.038,1.75,STEEL,10,.004);b.bar([.55,.55,s*.30],[1.08,1.05,s*.33],.030,STEEL,7);b.bar([1.19,lift+.45,s*.08],[1.19,2.05,s*.08],.010,STRAP,4)}for(const y of[.28,1.15,2.08])b.box(1.10,y,0,.08,.10,.72,.010,DARK);
  for(const y of[.16,.56])b.box(1.25,lift+y,0,.06,.10,1.02,.008,DARK);for(const z of[-.48,-.24,0,.24,.48])b.box(1.25,lift+.90,z,.03,.66,.03,.005,DARK);b.box(1.25,lift+1.22,0,.035,.04,1.0,.005,DARK);
  for(const s of[-1,1]){b.box(1.30,lift+.30,s*.27,.045,.62,.12,.006,STEEL);b.prism([[1.28,lift-.045],[2.20,lift-.040],[2.39,lift-.020],[2.39,lift-.008],[1.28,lift+.005]],s*.27-.06,s*.27+.06,.004,STEEL)}
  return b}
// A door or crane part that slides in a straight line, made only from hinges so every tool that knows hinges can move it. Two equal links fold like an elbow:
// the first turns by a, the second back by 2a, the part itself by a again, so it never tilts. dir: way it slides, axis: across it, at: a point on the part.
// Returns the entries for moving
export function slidingPart(root,mesh,name,at,dir,axis,travel,control='doors'){const L=travel*.65,p0=80*PI/180,p1=Math.acos(cos(p0)+travel/(2*L)),turn=(p1-p0)*180/PI,n=V(...axis),d=V(...dir),u=a=>d.clone().applyAxisAngle(n,a).multiplyScalar(L),C=V(...at),E=C.clone().sub(u(-p0)),P=E.clone().sub(u(p0));
  const g=(nm,pos,parent,from)=>{const o=new THREE.Group();o.name=nm;o.position.copy(pos).sub(from);parent.add(o);return o},A=g(name+'_link_1',P,root,V(0,0,0)),B=g(name+'_link_2',E,A,P),D=g(name,C,B,E);mesh.name=name+'_mesh';mesh.position.copy(C).negate();D.add(mesh);
  const e=(node,t)=>({node,name:node.name,axis,limits:[min(0,t),max(0,t)],moves:{[control]:[[0,0],[1,t]]}});return[e(A,turn),e(B,-2*turn),e(D,turn)]}
// brick facing in the wall frame, laid in running bond, each brick its own shade, over a solid core t thick. holes: openings [u0,u1,v0,v1]
export function brickWall(b,L,y0,y1,{holes=[],t=.38,mat,mortar,seed=1,bw=.26,bh=.077,top}={}){const R=dice(seed*577),n=V(0,0,1),J=.011;
  for(const[u0,u1,v0,v1]of pieces([0,L,...holes.flatMap(h=>[h[0],h[1]])],[y0,y1,...holes.flatMap(h=>[h[2],h[3]])],holes))b.box((u0+u1)/2,(v0+v1)/2,-t/2,u1-u0,v1-v0,t,.001,mortar);
  const put=(a,c,v,w)=>{if(c-a<.04)return;const P=[V(a+J/2,v+J/2,.009),V(c-J/2,v+J/2,.009),V(c-J/2,w-J/2,.009),V(a+J/2,w-J/2,.009)],k=R();b.fan(P,[n,n,n,n],shade(mat,k<.06?.62:.80+k*.34),.12)};
  const rows=round((y1-y0)/bh),h=(y1-y0)/rows;for(let j=0;j<rows;j++){const v=y0+j*h,m=v+h/2,H=holes.filter(q=>m>q[2]&&m<q[3]).sort((p,q)=>p[0]-q[0]);let u=j%2?-bw/2:0;for(;u<L;u+=bw){let a=max(0,u),c=min(L,u+bw);for(const q of H){if(a>=q[0]&&c<=q[1]){c=a;break}if(a<q[0]&&c>q[0])c=q[0];else if(a<q[1]&&c>q[1]&&a>=q[0])a=q[1]}put(a,c,v,v+h)}}
  return b}

// ---------- airfield: arched shelters, runway fittings, control cabs, missile carts
// a point on an arch: straight sides up to yv, then a half ellipse to the top. t runs 0 to 1 from the +z foot over the top to the -z foot. a: half width, h: height
export const archPoint=({a,h,yv},t,S=.14)=>{if(t<=S)return[a,yv*t/S];if(t>=1-S)return[-a,yv*(1-t)/S];const q=(t-S)/(1-2*S)*PI;return[a*cos(q),yv+(h-yv)*sin(q)]};
// height of the arch at a distance z from its middle
export const archTop=({a,h,yv},z)=>abs(z)>=a?yv:yv+(h-yv)*Math.sqrt(1-z*z/a/a);
// arched roof along x from x0 to x1, middle on z=0. rings: cast sections with a groove between them. inside: seen from below. wave: corrugated steel instead
export function vault(b,x0,x1,arch,mat,{rings=1,groove=.05,wave=0,inside=false,nv=34,y=0}={}){const L=x1-x0;
  const us=wave?[...Array(rings*2+1).keys()].map(i=>[i/rings/2,(i%2?1:-1)*wave]):[...Array(rings).keys()].flatMap(i=>[[i,-groove],[i+.05,0],[i+.5,.012],[i+.95,0]].map(([u,d])=>[u/rings,d])).concat([[1,-groove]]);
  const n=us.length-1;return surface(b,(u,v)=>{const[k,d]=us[round((inside?1-u:u)*n)],[z,h]=archPoint({a:arch.a+d,h:arch.h+d,yv:arch.yv},v);return[x0+k*L,y+h,z]},n,nv,mat)}
// flat end wall with an arched opening: blocks laid round it from x0 to x1. hole and out are arches; out may also be a function of t that gives [z, height]
export function archWall(b,x0,x1,hole,out,mat,{n=18,bevel=.014,y=0}={}){const T=[...Array(n+1).keys()].map(i=>i/n),p=(A,t,x)=>{const[z,h]=typeof A==='function'?A(t):archPoint(A,t);return[x,y+h,z]};
  for(let i=0;i<n;i++){const q=x=>[p(hole,T[i],x),p(out,T[i],x),p(out,T[i+1],x),p(hole,T[i+1],x)];b.loft(q(x0),q(x1),bevel,mat)}return b}
// low runway edge light on a break-away stem. lens: its colour
export function stripLight(b,lens,body=DARK){b.post(0,0,0,.13,.03,body,12,.005);b.post(0,.03,0,.025,.17,STEEL,7,.003);b.post(0,.19,0,.075,.06,body,12,.008);b.at(0,.25,0,0,0,PI/2).lathe([[0,.062],[.05,.058],[.09,.036],[.10,0]],12,lens).pop();return b}
// windsock h high, streaming towards -x. two: its two colours
export function stripWindsock(b,h,mat,two){b.box(0,.04,0,.55,.08,.55,.015,CONCRETE);b.post(0,.07,0,.055,h,mat,12,.006);b.post(0,h+.05,0,.075,.08,DARK,12,.01);const f=(u,v)=>{const x=.18+u*2.3,r=.30-.15*u,s=-.10*u-.42*u*u;return[-x,h-.18+s+cos(v*2*PI)*r*(1+.05*sin(u*20+v*9)),sin(v*2*PI)*r]};
  for(let i=0;i<5;i++)surface(b,(u,v)=>f((i+u)/5,v),4,16,two[i%2],true);torus(b,-.18,h-.18,0,.30,.018,STEEL,0,PI/2,0,18);for(const s of[-1,1]){b.bar([0,h-.02,0],[-.18,h-.18,s*.29],.012,STEEL,5)}b.bar([0,h-.02,0],[-.18,h+.12,0],.012,STEEL,5);b.bar([0,h-.46,0],[-.18,h-.48,0],.012,STEEL,5);return b}
// air-to-air missile along +x, its tail at x=0
export function jetMissile(b,L,r,body,nose){b.lathe([[0,0],[0,r*.8],[.05,r],[L-r*7,r],[L-r*4,r*.82],[L-r*1.6,r*.42],[L,0]],14,body,[DARK,DARK,body,nose,nose,nose]);for(const u of[.36,.62])b.cyl(L*u,L*u+.05,r*1.02,BRASS,14,.002);
  for(let i=0;i<4;i++){b.at(0,0,0,(i+.5)*PI/2,0,0);b.prism([[.04,r*.9],[.34,r*.9],[.16,r*2.6],[.04,r*2.6]],-.006,.006,.002,body);b.prism([[L*.44,r*.9],[L*.60,r*.9],[L*.46,r*2.4],[L*.44,r*2.4]],-.006,.006,.002,body);b.pop()}return b}
// towed cart, 3.7 m long with its bar towards +x, carrying four missiles. 1.0 m high
export function missileCart(b,mat,dark,body,nose){for(const x of[-1.15,1.0])for(const s of[-1,1]){b.at(x,.24,s*.66,0,PI/2,0).lathe([[-.08,0],[-.08,.13],[-.09,.15],[-.09,.22],[-.06,.24],[.06,.24],[.09,.22],[.09,.15],[.08,.13],[.08,0]],18,RUB,[DARK,DARK,RUB,RUB,RUB,RUB,RUB,DARK,DARK]).pop();b.box(x,.52,s*.66,.56,.03,.22,.008,dark)}
  for(const x of[-1.15,1.0])b.box(x,.26,0,.10,.10,1.2,.012,DARK);for(const s of[-1,1])b.box(-.05,.40,s*.42,3.0,.12,.10,.014,mat);for(const x of[-1.4,-.7,0,.7,1.3])b.box(x,.40,0,.09,.09,.9,.010,mat);b.box(-.05,.475,0,2.7,.02,.8,.004,dark);
  for(const x of[-.95,.65]){for(const y of[.55,.80])b.box(x,y-.06,0,.14,.06,1.16,.010,mat);for(const s of[-1,0,1])b.box(x,.64,s*.55,.08,.42,.06,.008,mat)}
  for(const y of[.63,.89])for(const s of[-1,1]){b.at(-1.78,y,s*.28);jetMissile(b,3.55,.088,body,nose);b.pop();for(const x of[-.95,.65])torus(b,x,y,s*.28,.095,.010,STRAP,0,PI/2,0,12)}
  b.bar([1.4,.40,0],[2.15,.30,0],.035,mat,8);torus(b,2.22,.29,0,.06,.018,STEEL,PI/2,0,0,12);b.box(1.45,.40,0,.12,.14,.34,.012,DARK);return b}
// look-out cabin with glass that leans out. n sides, panes on each side, r0 and r1: radius to the corners at the sill and at the head
export function controlCab(b,{n=8,rot=.5,panes=1,r0,r1,y0,y1,y2,wall,dark,roof,post=.11}){const P=(r,y)=>[...Array(n).keys()].map(i=>{const a=(i+rot)/n*2*PI;return[cos(a)*r,y,sin(a)*r]}),at=(A,u)=>{const i=Math.floor(u)%n,t=u%1,p=A[i],q=A[(i+1)%n];return p.map((v,k)=>v+(q[k]-v)*t)};
  b.loft(P(r0+.02,y0),P(r0+.02,y1),.02,wall);const lo=P(r0-.02,y1-.02),hi=P(r1-.02,y2);b.loft(lo,hi,.004,GLASS);
  for(let k=0;k<n*panes;k++){const u=k/panes,p=at(lo,u),q=at(hi,u),e=k%panes===0,l=hypot(q[0],q[2]),m=at(hi,Math.floor(u)+.5),g=hypot(m[0],m[2]),o=e?[q[0]/l,0,q[2]/l]:[m[0]/g,0,m[2]/g];beam(b,p,q,e?post*1.35:post*.7,.11,dark,o,.010)}
  for(let i=0;i<n;i++)for(const[A,w]of[[lo,.12],[hi,.14]]){const m=at(A,i+.5),g=hypot(m[0],m[2]);beam(b,at(A,i),at(A,i+.9999),w,.13,dark,[m[0]/g,0,m[2]/g],.012)}
  b.loft(P(r1+.34,y2+.05),P(r1+.42,y2+.17),.02,dark);b.loft(P(r1+.42,y2+.169),P(r1+.42,y2+.32),.03,wall);b.loft(P(r1+.30,y2+.319),P(r1+.30,y2+.34),.004,roof||dark);return b}
// bank of gravel round a rectangular slab [x0,x1,z0,z1], dropping from y to low across widths [back, front, left, right]
export function gravelBank(b,[x0,x1,z0,z1],[wb,wf,wl,wr],y,low,mats,{stones=900,grass=1700,blades=[CANV],seed=1}={}){const I=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]],O=[[x0-wb,z1+wr],[x1+wf,z1+wr],[x1+wf,z0-wl],[x0-wb,z0-wl]],R=dice(seed*389),tint=mats[0];
  for(let i=0;i<4;i++){const j=(i+1)%4,L=hypot(I[j][0]-I[i][0],I[j][1]-I[i][1]),f=(u,v)=>{const e=(A,k)=>A[i][k]+(A[j][k]-A[i][k])*u,w=v*v*.35+v*.65,s=sin(PI*v),n=(.07*sin(u*L*1.9+v*4+i)+.05*sin(u*L*4.7+v*9)+.02*sin(u*L*9.1+i*3))*s;return[e(I,0)+(e(O,0)-e(I,0))*v,y+(low-y)*w+n,e(I,1)+(e(O,1)-e(I,1))*v]};
    surface(b,(u,v)=>f(1-u,v),round(L*2),5,tint);const n=round(stones*L/140);for(let k=0;k<n;k++){const p=f(R(),.14+R()*.66),s=.03+R()**3*.15;b.at(p[0],p[1]+s*.2,p[2],R()*6,R()*6,R()*6,[s,s*.7,s*.85]).geo(new THREE.OctahedronGeometry(1,0),shade(mats[1+(k%(mats.length-1))],.75+R()*.5)).pop()}
    if(grass)turf(b,(u,v)=>f(u,.12+v**.7*.68),round(grass*L/140),blades,seed+i)}return b}

// ---------- heliport: pads, ground markings, weapon carts, fuel gear
export const ORANGE=mix(shade(RED,5),shade(BRASS,2.4),.42,{r:.92,m:0}),SIGNRED=shade(RED,1.5,{r:.92}),ROADPAINT=shade(WHT,.80,{r:.92,m:0,p:.8}),AMBER=mix(shade(BRASS,2.3),WHT,.10,{r:.92,m:0,p:.8});
// a flat shape seen from above. pts: [x,z] corners of a convex outline
export function flat(b,pts,y,mat){let a=0;pts.forEach(([x,z],i)=>{const[u,w]=pts[(i+1)%pts.length];a+=x*w-u*z});const p=(a>0?[...pts].reverse():pts).map(([x,z])=>V(x,y,z)),n=V(0,1,0);b.fan(p,p.map(()=>n),mat,0);return b}
// painted ring on the ground, in short lengths that have faded differently. gap: share of each length left out, for a broken ring
export function ringMark(b,x,z,r0,r1,y,mat,{n=72,a0=0,a1=2*PI,gap=0,seed=1}={}){const R=dice(seed*611);for(let i=0;i<n;i++){const u=a0+(a1-a0)*i/n,w=a0+(a1-a0)*(i+1-gap)/n;flat(b,[[x+cos(u)*r0,z+sin(u)*r0],[x+cos(u)*r1,z+sin(u)*r1],[x+cos(w)*r1,z+sin(w)*r1],[x+cos(w)*r0,z+sin(w)*r0]],y,shade(mat,.86+R()*.2))}return b}
// painted line on the ground from a to c, w wide. dash: [painted, empty] lengths
export function lineMark(b,a,c,w,y,mat,{dash=[1.2,0],seed=1}={}){const R=dice(seed*733),dx=c[0]-a[0],dz=c[1]-a[1],L=hypot(dx,dz),ux=dx/L,uz=dz/L,px=-uz*w/2,pz=ux*w/2,P=t=>[a[0]+ux*t,a[1]+uz*t];
  for(let t=0;t<L-.01;t+=dash[0]+dash[1]){const p=P(t),q=P(min(L,t+dash[0]));flat(b,[[p[0]+px,p[1]+pz],[q[0]+px,q[1]+pz],[q[0]-px,q[1]-pz],[p[0]-px,p[1]-pz]],y,shade(mat,.86+R()*.2))}return b}
// interlocking metal planks laid like bricks, long side on z. L and W: size of one plank
export function planks(b,x0,x1,z0,z1,y,mat,{L=3.66,W=.61,t=.038,seed=1,gap=.012}={}){const R=dice(seed*419),n=round((x1-x0)/W),w=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+(i+.5)*w;for(let z=z0-(i%2?L/2:0);z<z1-.05;z+=L){const a=max(z,z0),c=min(z+L,z1);if(c-a<.1)continue;b.box(x,y+t/2,(a+c)/2,w-gap,t,c-a-gap,.005,shade(mat,.88+R()*.2))}}return b}
// pierced steel planks with their rows of round holes: n planks side by side along x, 3.05 m long on z, centred
export function piercedMat(b,n,mat,{W=.38,L=3.05,seed=1}={}){const R=dice(seed*557);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*W,m=shade(mat,.85+R()*.3);b.box(x,.012,0,W-.012,.024,L-.015,.005,m);for(const s of[-.07,.07])b.box(x+s,.026,0,.022,.010,L-.05,.003,m);
    for(let j=0;j<29;j++)for(const u of[-.125,0,.125]){const z=(j-14)*(L-.12)/28;flat(b,[0,1,2,3,4].map(k=>[x+u+cos(k*PI*.4)*.036,z+sin(k*PI*.4)*.036]),.0255,HOLE)}}return b}
// low lamp at the edge of a pad, 0.27 m high
export function edgeLight(b,lens=AMBER){b.post(0,0,0,.13,.025,DARK,10,.005);b.post(0,.02,0,.035,.10,STEEL,6,.003);b.post(0,.11,0,.075,.05,shade(ORANGE,.8),10,.008);b.at(0,.155,0,0,0,PI/2).lathe([[0,.058],[.05,.055],[.09,.038],[.105,0]],10,shade(lens,1.5,{p:0,r:.3})).pop();for(let i=0;i<3;i++){const a=i*PI/1.5+.4;b.bar([cos(a)*.066,.15,sin(a)*.066],[cos(a)*.03,.275,sin(a)*.03],.005,DARK,3)}return b}
// wind sock streaming towards -x on a pole h high. two: its two colours
export function windsock(b,h,mat,two=[ORANGE,ROADPAINT],{L=2.6,r=.36,droop=.55}={}){b.box(0,.05,0,.6,.10,.6,.015,CONCRETE);b.post(0,.09,0,.13,.03,mat,14);for(let i=0;i<4;i++){const a=(i+.5)*PI/2;b.bar([cos(a)*.24,.10,sin(a)*.24],[0,.75,0],.014,mat,5)}b.post(0,.1,0,.048,h,mat,12,.006);
  const y=h-.25,x0=-.16,C=u=>[x0-L*u*(1-.10*u),y-droop*u**1.8,.16*sin(u*3.4)*u],q=u=>{const k=r*(1-.55*u);return v=>{const a=v*2*PI,w=1+.05*sin(a*5+u*9)*u;return[C(u)[0]+sin(a)*k*.35*u,C(u)[1]+sin(a)*k*w,C(u)[2]+cos(a)*k*w]}};
  for(let i=0;i<5;i++)surface(b,(s,v)=>q((i+s)/5)(v),3,18,shade(two[i%2],1,{p:0,r:.95}),true);
  torus(b,x0,y,0,r,.014,STEEL,0,PI/2,0,24);for(const s of[-1,1])b.bar([0,y+s*.2,0],[x0,y+s*r,0],.012,STEEL,5);for(const s of[-1,1])b.bar([0,y,0],[x0,y,s*r],.012,STEEL,5);b.post(0,h+.1,0,.06,.09,SIGNRED,12,.02);return b}
// big fire extinguisher on two wheels, 1.25 m high, handle towards -x
export function extinguisherCart(b){b.at(0,.22,0,0,0,.16);b.at(0,0,0,0,0,PI/2).lathe([[0,0],[0,.10],[.04,.145],[.10,.155],[.62,.155],[.70,.13],[.76,.06],[.80,.05],[.80,0]],22,SIGNRED).pop();b.post(0,.36,0,.158,.13,ROADPAINT,22,.002);b.post(0,.79,0,.035,.09,BRASS,10);torus(b,0,.90,0,.05,.010,STEEL,PI/2,0,0,12);
  for(const s of[-1,1])b.tube([[-.16,.02,s*.17],[-.18,.80,s*.17],[-.30,1.02,s*.17]],.014,DARK,6,8);b.bar([-.30,1.02,-.17],[-.30,1.02,.17],.016,RUB,6);for(const y of[.1,.6])b.box(-.15,y,0,.03,.04,.36,.005,DARK);
  for(let i=0;i<4;i++)torus(b,.17,.42,-.045+i*.03,.17,.014,RUB,0,0,0,16);b.tube([[.03,.82,0],[.14,.80,.04],[.19,.62,.03],[.18,.58,.02]],.013,RUB,6,8);b.pop();
  for(const s of[-1,1]){b.at(-.05,.20,s*.25,0,PI/2,0);wheel(b,.20,.08);b.pop()}b.bar([-.05,.20,-.25],[-.05,.20,.25],.016,STEEL,6);return b}
// guided missile lying along +x, centred: L long, r half as thick, s the reach of its fins from the middle line
export function missile(b,L,r,s,mat,{band=AMBER,nose=GLASS,fins=4,mid=0}={}){const x=L/2;b.lathe([[-x,0],[-x,r*.8],[-x+.02,r],[x-r*2.2,r],[x-r*1.5,r*.93]],12,mat);b.lathe([[x-r*1.5,r*.93],[x-r*.7,r*.70],[x-r*.2,r*.36],[x,0]],12,nose);b.cyl(x-L*.30,x-L*.30+.03,r+.0015,shade(band,1,{p:0}),12,.0005);b.cyl(x-L*.44,x-L*.44+.02,r+.0015,shade(band,.6,{p:0}),12,.0005);
  for(let i=0;i<fins;i++){b.at(0,0,0,(i+.5)/fins*2*PI,0,0);for(const q of[1,-1]){const N=V(0,0,q),f=p=>{const P=p.map(([X,Y])=>V(X,Y,q*.003));if(q<0)P.reverse();b.fan(P,P.map(()=>N),mat,.5)};f([[-x+.02,r*.9],[-x+L*.20,r*.9],[-x+L*.10,s],[-x+.03,s]]);if(mid)f([[x-L*.24,r*.9],[x-L*.16,r*.9],[x-L*.19,mid],[x-L*.22,mid]])};b.pop()}return b}
// rocket pod along +x, centred. rings: tubes in each ring, from the middle out
export function rocketPod(b,L,r,rings,mat,tip=OLV){const x=L/2;b.lathe([[-x,0],[-x,r*.72],[-x+.18,r*.97],[-x+.22,r],[x-.05,r],[x-.02,r*.96],[x-.02,0]],26,mat);for(const u of[-.24,.24])b.cyl(u-.02,u+.02,r+.008,shade(mat,.7),26,.003);for(const u of[-.18,.18])torus(b,u,r+.03,0,.035,.010,STEEL,0,0,0,10);
  rings.forEach((n,k)=>{const R=rings.length>1?r*.82*k/(rings.length-1):0;for(let i=0;i<n;i++){const a=(i+k*.5)/n*2*PI;b.at(0,cos(a)*R,sin(a)*R);b.lathe([[x-.012,r*.135],[x-.012,0]],10,HOLE);b.lathe([[x-.02,r*.105],[x+.05,r*.07],[x+.10,0]],8,tip);b.pop()}});return b}
// plain small wheel on x
export function wheel(b,r,w){b.lathe([[-w/2,r*.55],[-w/2,r-.03],[-w/2+.03,r],[w/2-.03,r],[w/2,r-.03],[w/2,r*.55]],20,RUB);for(const s of[-1,1])b.lathe(s>0?[[w/2-.03,r*.6],[w/2-.01,r*.55],[w/2-.03,r*.35],[w/2+.01,r*.25],[w/2+.01,0]]:[[-w/2-.01,0],[-w/2-.01,r*.25],[-w/2+.03,r*.35],[-w/2+.01,r*.55],[-w/2+.03,r*.6]],14,shade(STEEL,.8));return b}
// low four-wheeled trailer for weapons, deck at 0.52 m, L long on x, tow bar towards +x
export function weaponTrailer(b,L,W,mat,dark){for(const s of[-1,1]){b.box(0,.45,s*(W/2-.06),L,.10,.08,.010,dark);for(const u of[-1,1]){b.at(u*L*.34,.27,s*(W/2+.07),0,PI/2,0);wheel(b,.27,.15);b.pop()}b.box(0,.62,s*(W/2-.06),L*.5,.03,.05,.006,mat)}
  b.box(0,.49,0,L,.04,W,.008,mat);for(const u of[-1,1]){b.box(u*(L/2-.04),.45,0,.08,.10,W-.1,.010,dark);b.bar([u*L*.34,.27,-W/2],[u*L*.34,.27,W/2],.03,STEEL,8)}for(const s of[-1,1])b.bar([L/2,.42,s*W*.28],[L/2+.75,.30,0],.022,dark,7);torus(b,L/2+.82,.30,0,.06,.016,STEEL,PI/2,0,0,12);for(const s of[-1,1])b.box(-L/2-.01,.45,s*W*.36,.02,.06,.10,.005,RED);return b}
// fuel hose lying on the ground with a grip nozzle at its last point. pts: [x,z] places, y: ground height
export function fuelHose(b,pts,y,{r=.032,nozzle=true,mat=RUB}={}){const P=pts.map(([x,z])=>[x,y+r,z]);b.tube(P,r,mat,7,pts.length*9);const joint=i=>{const a=P[i],c=P[min(P.length-1,i+1)],o=P[max(0,i-1)];b.at(...a,0,-Math.atan2(c[2]-o[2],c[0]-o[0]),0).cyl(-.09,.09,r+.016,STEEL,10,.006).pop()};joint(0);joint(P.length>>1);
  if(nozzle){const a=P.at(-1),o=P.at(-2),g=-Math.atan2(a[2]-o[2],a[0]-o[0]);b.at(a[0],y+.06,a[2],0,g,0);b.cyl(-.05,.22,.045,shade(STEEL,1.2),12);b.cyl(.20,.32,.070,shade(STEEL,1.4),14);b.cyl(.31,.38,.050,DARK,14);b.tube([[-.02,.03,0],[.02,.16,0],[.18,.17,0],[.22,.04,0]],.012,DARK,6,8);b.bar([.05,.05,0],[.10,.13,0],.012,SIGNRED,5);b.pop()}return b}
// fabric fuel drum lying on its side along x, 2.03 m long and 1.25 m across, with steel end plates
export function fabricDrum(b,mat=RUB){const r=.625,L=1.015;b.at(0,r,0);b.lathe([[-L+.02,.24],[-L,.34],[-L+.05,.47],[-L+.17,.58],[-L+.34,r],[L-.34,r],[L-.17,.58],[L-.05,.47],[L,.34],[L-.02,.24]],30,mat);for(const s of[-1,1]){b.at(s*(L-.03),0,0,0,s>0?0:PI,0);b.cyl(-.02,.05,.26,STEEL,20,.012);b.cyl(.04,.10,.10,DARK,14,.01);for(let i=0;i<6;i++){const a=i/6*2*PI;b.at(.05,cos(a)*.20,sin(a)*.20).cyl(0,.02,.018,STEEL,6,.003).pop()}torus(b,.11,.13,0,.045,.012,STEEL,0,0,0,10);b.pop()}
  for(const s of[-.45,0,.45])b.cyl(s-.02,s+.02,r+.004,shade(mat,.6),30,.002);b.pop();return b}
// fabric fuel tank like a pillow, L by W, inside a low spill wall
export function pillowTank(b,L,W,h,mat,liner=CAN2){const f=(u,v)=>{const x=2*u-1,z=1-2*v,e=(1-x**6)**.5*(1-z**6)**.5;return[x*L/2*(1-.02*abs(z)),.05+h*e*(1+.03*sin(x*5+z*4)),z*W/2]};surface(b,f,26,18,mat);b.box(0,.03,0,L+1.1,.03,W+1.1,.006,liner);
  for(const s of[-1,1]){b.at(0,.13,s*(W/2+.55)).box(0,0,0,L+1.3,.24,.16,.05,liner).pop();b.at(s*(L/2+.55),.13,0).box(0,0,0,.16,.24,W+1.1,.05,liner).pop()}for(const u of[-.5,-.17,.17,.5])b.tube([...Array(13).keys()].map(i=>{const p=f(u*.8+.5,i/12);p[1]+=.006;return p}),.012,shade(mat,.6),4,16);
  b.post(0,h+.03,0,.11,.05,STEEL,16,.008);b.post(0,h+.07,0,.06,.10,DARK,12,.01);b.post(L*.36,h-.03,0,.09,.05,STEEL,14,.008);return b}
// turboshaft engine on a wheeled stand, about 1.5 m long on x
export function engineStand(b,mat){for(const s of[-1,1]){b.box(0,.20,s*.34,1.5,.06,.06,.008,mat);for(const u of[-.62,.62]){b.box(u,.50,s*.34,.05,.60,.05,.006,mat);b.at(u,.075,s*.34,0,PI/2,0).cyl(-.03,.03,.075,RUB,14).pop();b.bar([u,.75,s*.34],[u*.8,.86,s*.20],.018,mat,6)}}for(const u of[-.62,.62])b.box(u,.20,0,.06,.06,.7,.008,mat);
  b.at(0,1.0,0).lathe([[-.66,0],[-.66,.16],[-.40,.19],[-.38,.23],[-.30,.23],[-.28,.20],[.02,.21],[.04,.26],[.10,.26],[.12,.20],[.34,.17],[.36,.22],[.42,.22],[.44,.15],[.60,.13],[.60,0]],18,shade(STEEL,1.25),[null,null,DARK,DARK,null,null,DARK]).pop();
  b.at(-.67,1.0,0).cyl(-.01,.02,.13,HOLE,18,.002).pop();b.box(.18,.74,.05,.40,.12,.18,.015,DARK);for(let i=0;i<4;i++){const a=i*1.3-.8;b.tube([[-.34,1+cos(a)*.24,sin(a)*.24],[-.1,1+cos(a+.3)*.245,sin(a+.3)*.245],[.2,1+cos(a+.2)*.23,sin(a+.2)*.23],[.38,1+cos(a)*.23,sin(a)*.23]],.012,i%2?BRASS:DARK,5,9)}return b}
// spare rotor blades resting on padded trestles, L long on x
export function bladeRack(b,L,n,mat,frame){for(const u of[-.36,0,.36]){for(const s of[-1,1])b.box(u*L,.62,s*.34,.06,1.24,.06,.006,frame);b.box(u*L,.03,0,.10,.05,.8,.006,frame);for(let i=0;i<n;i++){b.box(u*L,.30+i*.27,0,.07,.05,.72,.006,frame);b.box(u*L,.335+i*.27,0,.10,.025,.60,.006,STRAP)}}
  for(let i=0;i<n;i++){const y=.37+i*.27;b.at(0,y,0,0,0,0).prism([[-L/2,0],[L/2,0],[L/2,.045],[-L/2,.045]],-.25,.22,.018,mat).pop();b.box(L/2-.12,y+.022,-.02,.24,.05,.47,.012,shade(AMBER,.9,{p:.3}));b.box(-L/2-.10,y+.022,-.12,.26,.07,.16,.012,STEEL);b.box(L*.1,y+.022,-.245,L*.7,.030,.018,.005,STEEL)}return b}
// rolling work platform, h high, steps climbing along +x
export function workStand(b,n,mat,dark){const H=n*.22,L=n*.24;b.at(-L-.35,.12,0);stairs(b,n,mat,dark,{rise:.22,run:.24,w:.75,rails:[1,-1]});b.pop();const y=H+.12;b.box(.15,y-.03,0,1.05,.06,.80,.010,dark);railing(b,[[-.30,y,.37],[.64,y,.37],[.64,y,-.37],[-.30,y,-.37]],mat,{h:1.0});for(const u of[-.30,.62])for(const s of[-1,1])b.box(u,y/2+.05,s*.36,.05,y-.12,.05,.006,mat);
  for(const s of[-1,1]){b.bar([-.30,.25,s*.36],[.62,y-.1,s*.36],.016,mat,5);b.box(-L*.5+.1,.16,s*.36,L+1.0,.05,.05,.006,mat);for(const u of[-L-.2,.6])b.at(u,.075,s*.36,0,PI/2,0).cyl(-.025,.025,.075,RUB,14).pop()}return b}
// wall of real bricks in a frame like wall(): x along the wall, z out. holes: openings
export function heliBrick(b,L,y0,y1,{holes=[],brick=mix(shade(RED,1.5),CANV,.55,{r:.92,p:.35}),mortar=CONCRETE,t=.25,seed=1,BL=.25,BH=.095}={}){const R=dice(seed*887);
  for(const[u0,u1,v0,v1]of pieces([0,L,...holes.flatMap(h=>[h[0],h[1]])],[y0,y1,...holes.flatMap(h=>[h[2],h[3]])],holes))b.box((u0+u1)/2,(v0+v1)/2,-t/2,u1-u0,v1-v0,t,.001,mortar);
  const rows=round((y1-y0)/BH),h=(y1-y0)/rows,g=.006;for(let r=0;r<rows;r++){const v0=y0+r*h,v1=v0+h,vm=(v0+v1)/2;let cuts=[[0,L]];for(const q of holes)if(vm>q[2]&&vm<q[3])cuts=cuts.flatMap(([a,c])=>[[a,min(c,q[0])],[max(a,q[1]),c]].filter(([p,s])=>s-p>.02));
    for(const[a,c]of cuts)for(let u=a-(r%2?BL/2:0);u<c-.01;u+=BL){const p=max(u,a)+g,s=min(u+BL,c)-g;if(s-p<.03)continue;const m=shade(brick,.72+R()*.5),z=.012+R()*.006,A=V(p,v0+g,z),B=V(s,v0+g,z),C=V(s,v1-g,z),D=V(p,v1-g,z),n=V(0,0,1);b.fan([A,B,C,D],[n,n,n,n],m,0);
      const lo=v=>v.clone().setZ(0),e=(P,Q,N)=>b.fan([lo(P),lo(Q),Q,P],[N,N,N,N],shade(m,.8),.3);e(C,D,V(0,1,0))}}
  return b}
// steel trolley cradle: missiles in their launch tubes, across by up, each L long and r half as thick
export function tubePack(b,L,r,across,up,mat,dark){const p=r*2.35;for(let j=0;j<up;j++)for(let i=0;i<across;i++){b.at(0,r+j*p,(i-(across-1)/2)*p);b.cyl(-L/2,L/2,r,mat,10,.008);for(const s of[-1,1])b.cyl(s*(L/2-.04)-.05,s*(L/2-.04)+.05,r+.012,dark,10,.005);b.cyl(L*.12,L*.12+.05,r+.003,SIGNRED,10,.001);b.pop()}
  for(const u of[-.32,.32]){for(let j=0;j<=up;j++)b.box(u*L,j*p-.012,0,.06,.024,across*p,.004,dark);for(const s of[-1,1])b.box(u*L,up*p/2,s*(across*p/2+.012),.06,up*p+.03,.024,.004,dark)}return b}
// long wooden ammunition box with rope handles, L long on x
export function longCrate(b,L,h,d,mat){b.box(0,h/2+.03,0,L,h,d,.010,mat);for(const u of[-.36,0,.36]){b.box(u*L,h/2+.03,0,.08,h+.03,d+.03,.006,shade(mat,.78));b.box(u*L,.015,0,.08,.03,d,.004,shade(mat,.7))}for(const s of[-1,1]){line(b,[[s*L/2,h*.62,-.09],[s*(L/2+.04),h*.48,-.06],[s*(L/2+.04),h*.48,.06],[s*L/2,h*.62,.09]],.011,CANV,4);for(const u of[-.2,.2])b.box(u*L,h*.80,s*(d/2+.012),.05,.10,.02,.004,STEEL)}return b}
// steel fuel tank lying on two concrete saddles along x, L long and r half as thick, its middle at height y
export function fuelTank(b,L,r,y,mat,dark){b.at(0,y,0).lathe([[-L/2-.22,0],[-L/2-.20,r*.45],[-L/2-.10,r*.82],[-L/2,r],[L/2,r],[L/2+.10,r*.82],[L/2+.20,r*.45],[L/2+.22,0]],28,mat).pop();for(const u of[-L*.32,0,L*.32])b.at(0,y,0).cyl(u-.03,u+.03,r+.012,dark,34,.004).pop();
  for(const s of[-1,1])b.at(s*L*.32,0,0,0,PI/2,0).prism([[-r*.95,0],[r*.95,0],[r*.95,y-r*.25],[r*.72,y-r*.66],[0,y-r*.97],[-r*.72,y-r*.66],[-r*.95,y-r*.25]],-.16,.16,.02,CONCRETE).pop();
  b.post(L*.12,y+r-.02,0,.30,.14,dark,22,.02);b.post(L*.12,y+r+.12,0,.34,.04,mat,22,.01);for(let i=0;i<8;i++){const a=i*PI/4;b.post(L*.12+cos(a)*.30,y+r+.15,sin(a)*.30,.016,.02,STEEL,6,.003)}b.tube([[-L*.2,y+r-.05,0],[-L*.2,y+r+.45,0],[-L*.2+.10,y+r+.55,0],[-L*.2+.2,y+r+.45,0]],.03,dark,8,10);
  b.at(L/2+.12,0,-.02,0,PI/2,0);ladder(b,.05,y+r+.1,dark,{w:.36});b.pop();b.tube([[-L/2-.15,y-r*.55,0],[-L/2-.42,y-r*.55,0],[-L/2-.46,y-r*.75,0],[-L/2-.46,.12,0]],.045,STEEL,8,10);torus(b,-L/2-.46,y-r*.25,0,.10,.012,SIGNRED,PI/2,0,0,14);b.bar([-L/2-.46,y-r*.55,0],[-L/2-.46,y-r*.25,0],.014,STEEL,6);return b}
// corrugated metal roof slope from the eave line a-c up to the ridge line e-f, ribs running up it
export function heliSheet(b,a,c,e,f,ribs,mat,{d=.028,both=true}={}){const P=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),A=V(...a),n=V(...c).sub(A).cross(V(...e).sub(A)).normalize(),back=n.y<0;if(back)n.negate();for(let i=0;i<ribs;i++)for(let k=0;k<2;k++){const u0=(i+k*.5)/ribs,u1=(i+k*.5+.5)/ribs,h0=k?d:-d,h1=-h0;const m=shade(mat,.94+.08*((i*7)%5)/4);
    surface(b,(w,v)=>{const u=back?1-w:w,p=P(P(a,c,u0+(u1-u0)*u),P(e,f,u0+(u1-u0)*u),v),h=h0+(h1-h0)*u;return p.map((q,j)=>q+n.getComponent(j)*h)},1,1,m,both)}return b}
// small wind gauge: three cups that spin about their own post
export function windGauge(b){b.post(0,-.02,0,.03,.10,DARK,10,.004);for(let i=0;i<3;i++){const a=i/3*2*PI;b.bar([0,.05,0],[cos(a)*.24,.05,sin(a)*.24],.007,STEEL,5);b.at(cos(a)*.26,.05,sin(a)*.26,0,-a+PI/2,0).lathe([[-.05,0],[-.04,.035],[0,.055],[.004,.052],[.004,0]],10,DARK).pop()}return b}

// ---------- air defence site: jacks, cables on the ground, and rams for anything that is raised
// screw jack standing on a timber pad at the origin, its head at height h
export function jack(b,h,mat){b.box(0,.04,0,.56,.08,.56,.014,shade(CANV,.6));b.post(0,.08,0,.19,.04,STEEL,18,.008);b.post(0,.11,0,.045,h-.11,STEEL,12,.004);b.post(0,h*.45,0,.085,h*.55,mat,14,.008);b.post(0,h-.01,0,.10,.06,DARK,14,.010);b.bar([0,h+.02,0],[.20,h+.02,0],.012,STEEL,5);b.bar([.20,h+.02,0],[.20,h+.13,0],.012,STEEL,5);return b}
// bundle of n cables lying along a list of [x,z] points at height y
export function cables(b,pts,y,n=3,r=.026){for(let i=0;i<n;i++)b.tube(pts.map(([x,z],k)=>[x+(i-(n-1)/2)*r*2.3,y+r,z+(i-(n-1)/2)*r*2.3+.05*sin(k*2.1+i*1.7)]),r,i%2?RUB:STRAP,6,max(8,pts.length*6));return b}
// a ram that lifts a part turning about H (on z). P: pin on the fixed side, Q: pin on the lifted part when it is down. All are [x,y].
// lift: [[lever setting, degrees], ...]. Returns the length when down and up, and the [setting, degrees] lists for the barrel and the rod.
// The rod hangs on the lifted part, so its own lift is taken off again and both halves stay in one line
export function ram(P,Q,H,lift,n=8){const at=d=>{const a=d*PI/180,x=Q[0]-H[0],y=Q[1]-H[1];return[H[0]+x*cos(a)-y*sin(a)-P[0],H[1]+x*sin(a)+y*cos(a)-P[1]]},A=d=>{const[x,y]=at(d);return Math.atan2(y,x)*180/PI},barrel=[],rod=[];
  for(let k=1;k<lift.length;k++){const[s0,a0]=lift[k-1],[s1,a1]=lift[k],m=a0===a1?1:n;for(let i=k===1?0:1;i<=m;i++){const t=i/m,d=a0+(a1-a0)*t,q=A(d)-A(0);barrel.push([s0+(s1-s0)*t,q]);rod.push([s0+(s1-s0)*t,q-d])}}
  return{down:hypot(...at(0)),up:hypot(...at(lift.at(-1)[1])),angle:A(0)*PI/180,barrel,rod}}
// ---------- hospital: tents, ducts, ward furniture and the white cross on green. Added for the field hospitals
import {decal} from './parts.js';
export const CLEAN=shade(WHT,.80,{r:.92,p:.05}),SHEET=shade(WHT,.95,{r:.92});
// rounded tent outline, w wide and h high. at(s,out) walks along it evenly, s from 0 (right foot) over the top to 1 (left foot), and gives [y,z].
// top(z) is its height at z from the middle
export function arch(w,h,ez=.75,ey=.72){const n=240,P=[],D=[0];for(let i=0;i<=n;i++){const a=PI*i/n,c=cos(a);P.push([h*max(0,sin(a))**ey,Math.sign(c)*abs(c)**ez*w/2])}for(let i=1;i<=n;i++)D.push(D[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const at=(s,out=0)=>{const t=max(0,min(1,s))*D[n];let i=1;while(i<n&&D[i]<t)i++;const a=P[i-1],c=P[i],k=(t-D[i-1])/(D[i]-D[i-1]),p=P[max(0,i-5)],q=P[min(n,i+4)],dy=q[0]-p[0],dz=q[1]-p[1],l=hypot(dy,dz);return[a[0]+(c[0]-a[0])*k-dz/l*out,a[1]+(c[1]-a[1])*k+dy/l*out]};
  return{w,h,length:D[n],at,top:z=>h*max(0,1-min(1,abs(z)*2/w)**(2/ez))**(ey/2)}}
// flat end of a tent at x, seen from both sides. holes: doorways [z0,z1,y0,y1], drawn about the tent's middle line
export function tentEnd(b,x,top,w,mat,holes=[],step=.16){const z=[-w/2,w/2,...holes.flatMap(h=>[h[0],h[1]])];for(let q=-w/2+step;q<w/2;q+=step)z.push(q);if(step<.3)for(const e of[.004,.013,.03,.06,.105])z.push(e-w/2,w/2-e);const Z=[...new Set(z.map(v=>+v.toFixed(3)))].sort((p,q)=>p-q);
  for(let i=1;i<Z.length;i++){const a=Z[i-1],c=Z[i],m=(a+c)/2,H=holes.filter(h=>m>h[0]&&m<h[1]).sort((p,q)=>p[2]-q[2]);let y=0;const part=(lo,hi)=>{const f=(q,v)=>{const t=hi??top(q);return[x,lo+(max(lo,t)-lo)*v,q]};surface(b,(u,v)=>f(c+(a-c)*u,v),1,1,mat,true)};for(const h of H){if(h[2]>y+.01)part(y,h[2]);y=h[3]}part(y)}
  return b}
// ribbed hose for warm or cold air along a list of points
export function duct(b,pts,r,mat,{ribs,seg=14}={}){const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'catmullrom',.5),L=c.getLength(),n=ribs||ceil(L/.11),k=n*2,F=c.computeFrenetFrames(k,false),P=[...Array(k+1).keys()].map(i=>c.getPointAt(i/k));
  return surface(b,(u,v)=>{const i=round(u*k),a=v*2*PI,R=r*(i%2?1.06:.94);return P[i].clone().addScaledVector(F.normals[i],cos(a)*R).addScaledVector(F.binormals[i],-sin(a)*R).toArray()},k,seg,mat)}
// white cross on green, the international first-aid sign, painted flat or laid over a curved sheet f(u,v). Never a red cross: that is protected by law
export function crossPanel(w,h,{f,nu=1,nv=1,seed=1,px=384}={}){const d=decal((g,W,H)=>{g.fillStyle='#24513a';g.fillRect(0,0,W,H);g.fillStyle='#d2d0c0';const k=min(W,H);g.fillRect(W/2-k*.12,H/2-k*.36,k*.24,k*.72);g.fillRect(W/2-k*.36,H/2-k*.12,k*.72,k*.24)},w,h,px,seed);
  if(f){const g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...f(p.getX(i)+.5,p.getY(i)+.5));g.computeVertexNormals();d.geometry=g}d.name='white_cross';return d}
// bed for a ward, 2.0 x 0.75 m: the head at z=0, the foot towards +z. With its locker and drip stand
export function wardBed(b,blanket,{k=1,drip=true}={}){const F=shade(CLEAN,.8*k),W=shade(SHEET,k),B=shade(blanket,k,{r:.92});
  for(const z of[.04,1.96]){const h=z<1?.92:.78;for(const s of[-1,1]){b.bar([s*.35,.07,z],[s*.35,h,z],.017,F,7);b.at(s*.35,.05,z).cyl(-.014,.014,.05,DARK,10,.004).pop()}b.bar([-.35,h,z],[.35,h,z],.017,F,7);b.box(0,h-.17,z,.64,.24,.018,.006,F)}
  for(const s of[-1,1])b.box(s*.35,.40,1,.035,.05,1.90,.006,F);b.box(0,.43,1,.70,.02,1.88,.004,F);b.box(0,.52,1,.72,.16,1.88,.045,W);b.bag(0,.65,.28,.56,.15,.36,W,3,12);
  // blanket tucked in, the sheet folded back over its top edge
  b.box(0,.545,1.24,.77,.155,1.36,.03,B);b.box(0,.555,.60,.775,.15,.20,.025,W);b.box(0,.632,1.62,.60,.03,.36,.012,shade(B,.85));
  b.box(.60,.36,.24,.40,.66,.40,.014,F);b.box(.60,.50,.445,.34,.18,.012,.005,shade(F,.85));b.box(.60,.26,.445,.34,.24,.012,.005,shade(F,.85));for(const y of[.50,.30])b.box(.60,y,.458,.09,.016,.02,.004,STEEL);b.post(.52,.69,.22,.035,.10,shade(GLASS,6),10,.004);b.box(.68,.705,.26,.14,.03,.10,.004,shade(BRASS,k));
  if(drip){b.at(-.52,0,.30);for(let i=0;i<5;i++){const a=i/5*2*PI;b.bar([0,.10,0],[cos(a)*.24,.05,sin(a)*.24],.011,STEEL,5);b.at(cos(a)*.24,.025,sin(a)*.24).cyl(-.01,.01,.025,DARK,8,.003).pop()}b.post(0,.08,0,.011,1.85,STEEL,8,.002);b.bar([-.15,1.93,0],[.15,1.93,0],.007,STEEL,5);
    b.box(.13,1.77,0,.10,.20,.03,.012,shade(WHT,.9*k));b.box(-.13,1.79,0,.09,.16,.03,.012,shade(WHT,.75*k));b.tube([[.13,1.66,0],[.14,1.3,.02],[.22,.95,.10],[.36,.66,.22]],.004,CLEAN,4,10);b.box(0,1.18,.05,.13,.20,.10,.012,shade(CLEAN,k));b.box(0,1.21,.102,.09,.07,.006,.002,GLASS);b.pop()}
  return b}
// folding stretcher, 2.29 x 0.58 m along x, on two trestles
export function stretcher(b,cloth,{h=.78,legs=true}={}){const o=.24;for(const s of[-1,1]){b.bar([-1.145,h,s*o],[1.145,h,s*o],.017,STEEL,8);for(const e of[-1,1]){b.at(e*1.07,h,s*o).cyl(-.075,.075,.022,RUB,9,.004).pop();b.box(e*.72,h-.05,s*o,.05,.08,.03,.005,STEEL)}}
  surface(b,(u,v)=>[(u-.5)*1.86,h+.012-.045*sin(PI*v),(.5-v)*(2*o+.03)],6,6,cloth,true);for(const e of[-1,1]){b.bar([e*.72,h-.05,-o],[e*.72,h-.05,o],.010,STEEL,5)}for(const x of[-.35,.4]){b.box(x,h+.004,0,.05,.006,2*o+.05,.002,STRAP);b.box(x,h+.014,.12,.06,.014,.05,.004,STEEL)}
  if(legs)for(const e of[-1,1]){const x=e*.62;for(const d of[-1,1]){for(const s of[-1,1])b.bar([x+d*.24,.02,s*.27],[x-d*.20,h-.03,s*.27],.014,DARK,6);b.bar([x+d*.24,.02,-.27],[x+d*.24,.02,.27],.014,DARK,6);b.bar([x-d*.20,h-.03,-.27],[x-d*.20,h-.03,.27],.014,DARK,6)}}
  return b}
// folding cloth screen, n leaves along x, standing in a zigzag
export function wardScreen(b,n,cloth,{w=.6,h=1.75}={}){const P=[...Array(n+1).keys()].map(i=>[(i-n/2)*w*.94,i%2?.11:-.11]);for(let i=0;i<=n;i++){const[x,z]=P[i];b.bar([x,.03,z],[x,h,z],.014,CLEAN,6);b.bar([x-.0,.03,z-.14],[x,.03,z+.14],.012,CLEAN,5);if(!i)continue;const[q,r]=P[i-1];for(const y of[.28,h-.02])b.bar([q,y,r],[x,y,z],.011,CLEAN,5);surface(b,(u,v)=>[q+(x-q)*u,.30+(h-.34)*v,r+(z-r)*u+.012*sin(u*19)*(1-v*.5)],8,1,cloth,true)}return b}
// brick wall L long: raised bricks in running bond over a mortar face. holes: openings [u0,u1,v0,v1]. Each brick is one flat face, so a long wall stays cheap
export function hospitalBrick(b,L,y0,y1,{holes=[],t=.38,mat,mortar=CONCRETE_DARK,seed=1,bw=.25,bh=.065,joint=.012}={}){const R=dice(seed*613),n=V(0,0,1),N=[n,n,n,n];
  for(const[u0,u1,v0,v1]of pieces([0,L,...holes.flatMap(h=>[h[0],h[1]])],[y0,y1,...holes.flatMap(h=>[h[2],h[3]])],holes))b.box((u0+u1)/2,(v0+v1)/2,-t/2,u1-u0,v1-v0,t,.001,mortar);
  const rows=max(1,round((y1-y0)/(bh+joint))),H=(y1-y0)/rows;for(let r=0;r<rows;r++){const v0=y0+r*H+joint/2,v1=v0+H-joint,vm=(v0+v1)/2;let runs=[[0,L]];for(const h of holes)if(vm>h[2]-.02&&vm<h[3]+.02)runs=runs.flatMap(([a,c])=>h[1]<=a||h[0]>=c?[[a,c]]:[[a,h[0]],[h[1],c]].filter(q=>q[1]-q[0]>.03));
    for(const[a,c]of runs){let u=a;const first=(Math.ceil((a+1e-6)/(bw+joint)-(r%2?.5:0))+(r%2?.5:0))*(bw+joint);let next=first;while(u<c-.02){const e=min(c,next),g=u+joint/2,q=e-joint/2;if(q-g>.015){const z=.006+R()*.006;b.fan([V(g,v0,z),V(q,v0,z),V(q,v1,z),V(g,v1,z)],N,shade(mat,.78+R()*.42),0)}u=e;next+=bw+joint}}}
  return b}
// hospitalSheet sheet over a flat four-sided patch, waves running from edge a-b to edge d-c. Seen from both sides
export function hospitalSheet(b,a,B,c,d,mat,{pitch=.15,depth=.018,under=mat}={}){const A=V(...a),P=V(...B),C=V(...c),D=V(...d),L=A.distanceTo(P),n=round(L/pitch)*4,N=P.clone().sub(A).cross(D.clone().sub(A)).normalize(),f=o=>(u,v)=>A.clone().lerp(P,u).lerp(D.clone().lerp(C,u),v).addScaledVector(N,o+depth*sin(u*n/4*2*PI)).toArray();
  surface(b,f(0),n,1,mat);const g=f(-.012);return surface(b,(u,v)=>g(1-u,v),n,1,under)}
