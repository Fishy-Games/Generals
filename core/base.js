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
export const CONCRETE=shade(WHT,.40,{r:.95,p:.45}),CONCRETE_DARK=shade(WHT,.27,{r:.96,p:.45}),EARTH=mix(CANV,STEEL,.35,{r:.98,m:0}),SANDBAG=shade(CANV,1.12),
  LAMP=shade(WHT,2.2,{r:.95}),RADOME=shade(WHT,.80,{r:.62,p:.25});
// paint on a building: walls stand still, so they carry fewer chips and streaks than a vehicle
export const still=(m,p=.45)=>({...m,p});
export const FACE={right:0,front:PI/2,left:PI,back:-PI/2};
export const onWall=(b,face,x,y,z,f)=>{b.at(x,y,z,0,typeof face==='string'?FACE[face]:face,0);f(b);b.pop();return b};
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
// earth-filled wire baskets lined with cloth. n cells along x, centred. 1.37 m high and 1.06 m deep by default, as sold
export function basketWall(b,n,{h=1.37,d=1.06,cell=1.11,cloth=CANV,fill=EARTH,seed=1}={}){const L=n*cell,R=dice(seed*977),wire=shade(WHT,.42,{r:.7,m:.3});
  for(let i=0;i<n;i++){const x=-L/2+(i+.5)*cell,k=.07+R()*.05,tone=shade(cloth,.86+R()*.24),lean=(R()-.5)*.03;
    for(const s of[-1,1]){const z=v=>s*(d/2-.05+lean*s*v);
      surface(b,(u,v)=>{const p=s>0?u:1-u;return[x+(p-.5)*cell,v*h,z(v)+s*k*sin(PI*u)**.6*(.35+.65*sin(PI*min(1,v*1.15+.05)))*(1+.18*sin(v*17+i*2+u*5))]},7,6,tone);
      // wire mesh over the cloth
      const q=s*(d/2+.045);for(let j=0;j<=9;j++)b.bar([x-cell/2+j*cell/9,0,q],[x-cell/2+j*cell/9,h+.02,q],.0055,wire,3);for(let j=0;j<=11;j++)b.bar([x-cell/2,j*h/11,q],[x+cell/2,j*h/11,q],.0055,wire,3);
      b.bar([x-cell/2,0,q],[x-cell/2,h+.05,q],.016,wire,5)}
    // heaped fill
    surface(b,(u,v)=>[x+(u-.5)*cell,h-.09+.12*sin(PI*u)*sin(PI*v)+.05*sin(u*7+i*3)*cos(v*6+i),(.5-v)*(d-.02)],6,6,shade(fill,.9+R()*.25))}
  for(const s of[-1,1]){const x=s*(L/2);surface(b,(u,v)=>[x+s*.05*sin(PI*u)*sin(PI*v),v*h,(s>0?.5-u:u-.5)*(d-.03)],4,4,cloth);for(let j=0;j<=9;j++)b.bar([x+s*.055,0,(j/9-.5)*d],[x+s*.055,h+.02,(j/9-.5)*d],.0055,wire,3);for(let j=0;j<=11;j++)b.bar([x+s*.055,j*h/11,-d/2],[x+s*.055,j*h/11,d/2],.0055,wire,3);for(const q of[-1,1])b.bar([x,0,q*(d/2+.045)],[x,h+.05,q*(d/2+.045)],.016,wire,5)}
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
export function crate(b,w,h,d,mat=OLV){b.box(0,h/2,0,w,h,d,.012,mat);for(const s of[-1,1]){b.box(s*w*.34,h/2,0,.05,h+.012,d+.02,.006,shade(mat,.75));b.box(0,h*.80,s*(d/2+.004),w*.98,.014,.012,.003,shade(mat,.6));b.box(s*w*.17,h*.72,d/2+.012,.05,.08,.018,.004,STEEL);line(b,[[s*(w/2),h*.55,-.07],[s*(w/2+.035),h*.5,-.05],[s*(w/2+.035),h*.5,.05],[s*(w/2),h*.55,.07]],.009,STRAP,4)}return b}
export function jerryCan(b,mat=OLV){b.box(0,.225,0,.34,.43,.155,.03,mat);b.box(0,.225,.078,.22,.26,.012,.006,shade(mat,.85));for(const z of[-.045,0,.045])b.box(0,.475,z,.18,.018,.018,.005,mat);b.post(.12,.43,0,.028,.06,DARK,10,.005);return b}
export function drum(b,mat){b.lathe([[0,0],[0,.28],[.02,.29],[.28,.29],[.29,.30],[.31,.30],[.32,.29],[.56,.29],[.57,.30],[.59,.30],[.60,.29],[.86,.29],[.88,.28],[.87,.27],[.87,0]],24,mat);return b}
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
// curved corrugated steel shelter, r high, L long on x, open at both ends
export function archShed(b,L,r,mat,dark,ribs=44){for(let i=0;i<ribs;i++){const x0=-L/2+i*L/ribs,x1=x0+L/ribs,xm=(x0+x1)/2,o=.028,ring=(x,R)=>u=>[x,sin(u*PI)*R,cos(u*PI)*R];for(const[a,c,p,q]of[[x0,xm,r-o,r+o],[xm,x1,r+o,r-o]]){const A=ring(a,p),C=ring(c,q);surface(b,(u,v)=>{const P=A(v),Q=C(v);return P.map((t,k)=>t+(Q[k]-t)*(1-u))},1,14,mat,true)}}
  for(const x of[-L/2,0,L/2])b.tube([...Array(15).keys()].map(i=>[x,sin(i/14*PI)*(r+.01),cos(i/14*PI)*(r+.01)]),.045,dark,6,28);for(const s of[-1,1])b.box(0,.05,s*r,L,.12,.16,.012,dark);return b}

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
