// Jet shapes: hulls made of several smooth sheets that meet at sharp edges, thin wings and doors with two faces, seams,
// and the parts that move. Everything goes into a Builder, so jets use the same shared paint as vehicles.
import {crane} from './crane.js';
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{max,min,PI}=Math;

// Smooth curve through rows of numbers [[position, value, value...], ...], without overshooting. straight: no smoothing, for hard corners.
// The result takes a position and gives the list of values there
export function curve(rows,straight=false){const n=rows[0].length-1,d=k=>rows.slice(1).map((r,i)=>(r[k]-rows[i][k])/(r[0]-rows[i][0]));
  const M=Array.from({length:n},(_,k)=>{const s=d(k+1);return rows.map((_,i)=>i===0?s[0]:i===rows.length-1?s.at(-1):s[i-1]*s[i]<=0?0:2*s[i-1]*s[i]/(s[i-1]+s[i]))});
  return x=>{let i=0;while(i<rows.length-2&&x>rows[i+1][0])i++;const A=rows[i],B=rows[i+1],h=B[0]-A[0],t=max(0,min(1,(x-A[0])/h)),a=t*t*t,b=t*t;
    return M.map((m,k)=>straight?A[k+1]+(B[k+1]-A[k+1])*t:(2*a-3*b+1)*A[k+1]+(a-2*b+t)*h*m[i]+(3*b-2*a)*B[k+1]+(a-b)*h*m[i+1])}}
// even steps from a to b, going exactly through any extra positions given
export const steps=(a,b,n,...through)=>[...new Set([...Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),...through.filter(t=>t>min(a,b)&&t<max(a,b))])].sort((p,q)=>(p-q)*(b>a?1:-1));

// The direction a sheet faces at u,v. A sheet is any f(u,v) that gives a point; r is its range [u0,u1,v0,v1], so slopes never reach over a sharp edge
const slope=(f,u,v,r)=>{const hu=(r[1]-r[0])*1e-3,hv=(r[3]-r[2])*1e-3,c=(x,a,b)=>max(min(a,b),min(max(a,b),x)),
  g=(U,W)=>f(c(U+hu,r[0],r[1]),W).sub(f(c(U-hu,r[0],r[1]),W)).cross(f(U,c(W+hv,r[2],r[3])).sub(f(U,c(W-hv,r[2],r[3])))),n=g(u,v);
  return n.lengthSq()>1e-18?n.normalize():g(u+(r[1]+r[0]>2*u?20:-20)*hu,v+(r[3]+r[2]>2*v?20:-20)*hv).normalize()};
// Draws a sheet on the grid us x vs. mat: a palette entry or (u,v)=>entry, null for an opening. face: a point the sheet looks away from,
// or with toward set, the point it looks at (the inside of a duct or a bay). back: the other face of a thin solid, which it looks away from
export function sheet(b,f,us,vs,mat,{face,toward,back,edge=0}={}){
  const r=[us[0],us.at(-1),vs[0],vs.at(-1)],m=typeof mat==='function'?mat:()=>mat,P=us.map(u=>vs.map(v=>f(u,v))),N=us.map(u=>vs.map(v=>slope(f,u,v,r))),o=V(...(face||toward||[0,0,0]));
  let s=0;P.forEach((q,i)=>q.forEach((p,j)=>s+=N[i][j].dot(p.clone().sub(back?back(us[i],vs[j]):o))));const flip=(s<0)!==!!toward;if(flip)N.forEach(q=>q.forEach(n=>n.negate()));
  for(let i=0;i<us.length-1;i++)for(let j=0;j<vs.length-1;j++){const k=m((us[i]+us[i+1])/2,(vs[j]+vs[j+1])/2);if(!k)continue;
    const q=[P[i][j],P[i+1][j],P[i+1][j+1],P[i][j+1]],n=[N[i][j],N[i+1][j],N[i+1][j+1],N[i][j+1]];if(q[0].distanceToSquared(q[2])<1e-10||q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).length()+q[2].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).length()<1e-8)continue;if(flip){q.reverse();n.reverse()}b.fan(q,n,k,edge)}
  return b}
// A thin solid between two sheets with the same grid: a wing, a control surface, a door. The rim round it is worn paint
export function slab(b,top,bot,us,vs,mat,{under=mat,rim=mat}={}){
  const uc=us[us.length>>1],vc=vs[vs.length>>1],a=top(uc,vc),z=bot(uc,vc);sheet(b,top,us,vs,mat,{back:bot});sheet(b,bot,us,vs,under,{back:top});
  const ring=[...us.map(u=>[u,vs[0]]),...vs.slice(1).map(v=>[us.at(-1),v]),...us.slice(0,-1).reverse().map(u=>[u,vs.at(-1)]),...vs.slice(1,-1).reverse().map(v=>[us[0],v])],T=ring.map(p=>top(...p)),B=ring.map(p=>bot(...p)),c=a.clone().add(z).multiplyScalar(.5);
  const Q=T.map((t,i)=>{const j=(i+1)%T.length,q=[t,T[j],B[j],B[i]],n=q[1].clone().add(q[2]).sub(q[0]).sub(q[3]).cross(q[3].clone().add(q[2]).sub(q[0]).sub(q[1]));return[q,n]});
  let s=0;for(const[q,n]of Q)s+=n.dot(q[0].clone().sub(c));for(const[q,n]of Q){if(n.lengthSq()<1e-14)continue;n.normalize();if(s<0){n.negate();q.reverse()}b.fan(q,[n,n,n,n],rim,.3)}return b}

// how far a sawtooth edge reaches at v (0 to 1 along the edge)
export const teeth=(v,n)=>1-Math.abs((v*n)%1*2-1);
// A panel that follows a sheet: a door, hatch or access panel. u and v are its ranges, h how far it stands proud, back how far it goes in.
// jag: [teeth, reach] makes the two u edges sawtoothed. inside: a point under the skin. liner: also draw the inner face, for doors that open
export function panel(b,f,[u0,u1],[v0,v1],inside,mat,{h=.006,back=.004,nu=8,nv=6,jag,liner,bevel=.010}={}){
  const r=[min(u0,u1),max(u0,u1),min(v0,v1),max(v0,v1)],I=V(...inside),R=jag?jag[1]:0,o=slope(f,(u0+u1)/2,(v0+v1)/2,r).dot(f((u0+u1)/2,(v0+v1)/2).sub(I))<0?-1:1,if_=jag?[...Array(jag[0]*2+1).keys()].map(i=>i/jag[0]/2):[...Array(nv+1).keys()].map(i=>i/nv),is=[...Array(nu+1).keys()].map(i=>i/nu);
  const lu=f(u0,(v0+v1)/2).distanceTo(f(u1,(v0+v1)/2)),lv=f((u0+u1)/2,v0).distanceTo(f((u0+u1)/2,v1)),at=(i,j,q,g)=>{const e=jag?teeth(j,jag[0])*R:0,I0=g/lu+i*(1-2*g/lu),J=g/lv+j*(1-2*g/lv),u=u0-e+(u1+e-u0+e)*I0,v=v0+(v1-v0)*J;return f(u,v).addScaledVector(slope(f,max(r[0],min(r[1],u)),v,r),o*q)};
  const T=(i,j)=>at(i,j,h,bevel),B=(i,j)=>at(i,j,-back,0),mid=f((u0+u1)/2,(v0+v1)/2);sheet(b,T,is,if_,mat,{face:mid.clone().lerp(I,.2).toArray()});if(liner)sheet(b,B,is,if_,liner,{toward:mid.clone().lerp(I,.2).toArray()});
  const ring=[...is.map(i=>[i,0]),...if_.slice(1).map(j=>[1,j]),...is.slice(0,-1).reverse().map(i=>[i,1]),...if_.slice(1,-1).reverse().map(j=>[0,j])],t=ring.map(p=>T(...p)),q=ring.map(p=>B(...p));let s=0;const Q=t.map((p,i)=>{const j=(i+1)%t.length,k=[p,t[j],q[j],q[i]],n=t[j].clone().sub(q[i]).cross(q[j].clone().sub(p));s+=n.dot(p.clone().sub(mid));return[k,n]});
  for(const[k,n]of Q){n.normalize();if(s<0){n.negate();k.reverse()}b.fan(k,[n,n,n,n],mat,1)}return b}
// A panel line: a narrow worn strip that follows a sheet through a list of [u,v] points. w: width
export function seam(b,f,pts,inside,mat,{w=.012,h=.0035,step=.14,range=[-1e3,1e3,-1e3,1e3]}={}){const I=V(...inside);
  for(let k=0;k<pts.length-1;k++){const[a,c]=[pts[k],pts[k+1]],n=max(1,Math.ceil(f(...a).distanceTo(f(...c))/step)),row=[];
    for(let i=0;i<=n;i++){const t=i/n,u=a[0]+(c[0]-a[0])*t,v=a[1]+(c[1]-a[1])*t,e=1e-3,F=(x,y)=>f(max(range[0],min(range[1],x)),max(range[2],min(range[3],y))),p=f(u,v),N=F(u+e,v).sub(F(u-e,v)).cross(F(u,v+e).sub(F(u,v-e))).normalize();if(N.dot(p.clone().sub(I))<0)N.negate();
      const d=F(u+(c[0]-a[0])*e,v+(c[1]-a[1])*e).sub(F(u-(c[0]-a[0])*e,v-(c[1]-a[1])*e)).normalize(),s=N.clone().cross(d).multiplyScalar(w/2);row.push([p.clone().addScaledVector(N,h).add(s),p.clone().addScaledVector(N,h).sub(s),N])}
    for(let i=0;i<n;i++){const[A,B,N]=row[i],[C,D,M]=row[i+1];b.fan([A,B,D,C],[N,N,M,M],mat,.4)}}return b}

// ---------- parts that move
// moving: [{node, name, axis:[x,y,z], limits:[lowest,highest], moves:{control:[[setting,degrees],...]}}]. slide: the node slides along axis in metres instead. The node sits on the hinge and turns about
// axis by the right-hand rule. A control is one lever in the aircraft: gear, bays, canopy, doors, missiles, travel and jacks run from 0 (parked) to 1; pitch, roll and yaw from -1 to 1.
// Between two settings the angle changes evenly, and where two controls move one part their angles add up, held within the limits
const between=(k,x)=>{if(x<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(x<=k[i][0])return k[i-1][1]+(k[i][1]-k[i-1][1])*(x-k[i-1][0])/(k[i][0]-k[i-1][0]);return k.at(-1)[1]};
export const angleOf=(m,set)=>max(m.limits[0],min(m.limits[1],Object.entries(m.moves).reduce((a,[c,k])=>a+between(k,set[c]||0),0)));
export function setMoving(moving,set){for(const m of moving)if(m.slide)m.node.position.copy(m.rest??=m.node.position.clone()).addScaledVector(V(...m.axis),angleOf(m,set));else m.node.quaternion.setFromAxisAngle(V(...m.axis),angleOf(m,set)*PI/180)}
// what the viewer's menu shows. to: where each lever ends up. sweep: levers that swing to and fro
export const JET_MOVES={'Parked':{},'Control check':{sweep:true},'Weapon bays open':{to:{bays:1}},'Canopy open':{to:{canopy:1}},'Gear up':{to:{gear:1}}};
// cab: the one door a driver climbs in by (core/ways.js). ground vehicles and buildings. travel: folds a radar or mast down for the road. jacks: legs that steady the vehicle. doors: every ramp, door and hatch the troops use. missiles: a launcher that swings out to fire
export const CARRIER_MOVES={'Standing by':{to:{}},'Doors open':{to:{doors:1}},'Missiles ready':{to:{missiles:1}},'Packed for travel':{to:{travel:1}},'Jacks down':{to:{jacks:1}},'Repairing':{job:true,to:{doors:1,along:1,across:1,hook:1}}};
const MOVES={...JET_MOVES,...CARRIER_MOVES};
// the movements this unit's own hinges can make
// a plane with propellers has a jet's levers and a carrier's doors
export const propPlane=u=>!!u.rotors?.length&&u.rotors.every(r=>r.axis==='x');
export const movesOf=u=>propPlane(u)?Object.fromEntries(Object.entries({'Control check':JET_MOVES['Control check'],'Weapon bays open':JET_MOVES['Weapon bays open'],'Doors open':CARRIER_MOVES['Doors open'],'Gear up':JET_MOVES['Gear up']}).filter(([,m])=>!m.to||Object.keys(m.to).some(c=>u.moving?.some(p=>c in p.moves)))):u.running||u.spawn||u.rotors?.length?Object.fromEntries(Object.entries(CARRIER_MOVES).filter(([,m])=>(!m.job||u.job)&&(u.spawn&&!Object.keys(m.to).length||Object.keys(m.to).some(c=>u.moving.some(p=>c in p.moves))))):Object.fromEntries(Object.entries(JET_MOVES).filter(([,m])=>!m.to||Object.keys(m.to).some(c=>u.moving?.some(p=>c in p.moves))));
const TIME={travel:4,jacks:3,doors:3,cab:1,missiles:2,gear:6,bays:2.5,canopy:6,pitch:.5,roll:.5,yaw:.5}; // seconds from one end to the other
// moves the levers towards the chosen movement for dt seconds. True while anything is still turning
// name: a movement of the menu, or {to:{lever:setting}}. job: the round of a crane, for a building that has one (core/crane.js)
export function runMoves(moving,state,name,dt,job){const m=typeof name==='object'?name:MOVES[name]||{},to={...m.to},s=state.t=m.sweep?(state.t||0)+dt:0;
  if(m.sweep){const k=Math.floor(s/3)%3,w=Math.sin(s%3/3*2*PI);to[['pitch','roll','yaw'][k]]=w}
  let busy=!!m.sweep;for(const c in TIME){const a=state[c]||0,b=to[c]||0,q=dt/TIME[c]*(c in{pitch:1,roll:1,yaw:1}?2:1);state[c]=a+max(-q,min(q,b-a));if(Math.abs(b-a)>1e-4)busy=true}
  if(job&&crane(state,dt,job,!!m.job))busy=true;
  if(busy)setMoving(moving,state);return busy}
