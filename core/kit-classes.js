// Specialist kit shared by both armies: sniper camouflage strips, medical badges and stretcher, engineer tools.
// Each piece takes the army's own cloth colours, so the two sides still look different.
import * as THREE from 'three';
import {MAT,CLOTH,camo,decal} from './parts.js';
import {T,HD,shR,shL,elR,elL,E,go,add,lerp,limbFrame} from './body.js';
import {strap} from './sculpt.js';
const {steel:STEEL,gunmetal:GUN,olive:OLV,canvas:CANV,canvasDark:CAN2,rubber:RUB,hole:HOLE,optic:OPT,brass:BRASS}=MAT,{black:BLK}=CLOTH;

// the same "random" numbers every time, so both players see the same soldier
const dice=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// one strip of torn cloth hanging from p, facing out
function strip(b,p,out,len,w,mat,r){const o=new THREE.Vector3(...out).normalize(),P=new THREE.Vector3(...p),side=new THREE.Vector3(0,1,0).cross(o);if(side.lengthSq()<.01)side.set(0,0,1);side.normalize().applyAxisAngle(o,(r()-.5)*.9);const down=o.clone().cross(side).multiplyScalar(-1);if(down.y>0)down.negate();
  const at=(t,s)=>P.clone().addScaledVector(down,len*t).addScaledVector(o,.012+.030*Math.sin(t*2.6)).addScaledVector(side,w*s*(1-.5*t)),n=o.clone().addScaledVector(down,-.3).normalize();
  for(const[t0,t1]of[[0,.5],[.5,1]]){const q=[at(t0,-.5),at(t1,-.5),at(t1,.5),at(t0,.5)];if(q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).dot(o)<0)q.reverse();b.fan(q,q.map(()=>n),mat,0)}}
// camouflage strips over the shoulders and back
export const ghillie=(cloth,{n=700,seed=5}={})=>b=>{b.push(T);const r=dice(seed),M=[camo(1),camo(4),cloth.webbingDark,cloth.gaiter,cloth.webbing,CAN2,camo(7)];
  for(let i=0;i<n;i++){const a=.95+r()*(6.283-1.9),top=r()<.36;let p,o;
    if(top){const z=(r()*2-1)*.225,x=-.16+r()*.19;p=[x,.262-.9*z*z-.6*Math.max(0,-x-.10),z];o=[x*1.2-.05,1,z*2.2]}
    else{const y=.235-r()*.46,k=1+.10*(.2-y);p=[-.02+Math.cos(a)*.150*k-(Math.cos(a)<0?.022:0),y,Math.sin(a)*.232*k];o=[Math.cos(a),.12,Math.sin(a)*.8]}
    strip(b,p,o,.06+r()*.09,.010+r()*.012,M[r()*M.length|0],r)}
  b.pop()};
export const ghillieArms=(cloth,{n=90,seed=9}={})=>b=>{const r=dice(seed),M=[camo(2),cloth.webbingDark,cloth.gaiter,CAN2,camo(5)];
  for(const[s,e]of[[shR,elR],[shL,elL]])for(let i=0;i<n;i++){const t=.05+r()*.85,c=lerp(s,e,t),a=r()*6.283,d=[Math.cos(a)*.8,.35+.6*r(),Math.sin(a)],l=Math.hypot(...d);strip(b,c.map((v,k)=>v+d[k]/l*.064),d,.05+r()*.06,.010+r()*.008,M[r()*M.length|0],r)}};
// strips on a hat or hood; rx, ry, rz is its size, y0 the lowest point they start from
export const ghillieHead=(cloth,{n=170,c=[-.010,.05,0],size=[.135,.115,.125],y0=.02,front=.075,seed=3}={})=>b=>{b.push(HD);const r=dice(seed),M=[camo(2),cloth.webbingDark,cloth.gaiter,CAN2,camo(6)];
  for(let i=0,k=0;i<n&&k<n*6;k++){const a=r()*6.283,u=r()*1.45,d=[Math.cos(a)*Math.cos(u),Math.sin(u),Math.sin(a)*Math.cos(u)],p=d.map((v,q)=>c[q]+v*size[q]);if(p[1]<y0||p[0]>front&&p[1]<.10)continue;strip(b,p,d,.04+r()*.055,.009+r()*.008,M[r()*M.length|0],r);i++}
  b.pop()};

// ---------- medics. A white cross on green is the international first-aid sign. The red cross is protected by law, so games shouldn't use it
const cross=(g,W,H)=>{g.fillStyle='#24513a';g.fillRect(0,0,W,H);g.fillStyle='#d2d0c0';const k=Math.min(W,H);g.fillRect(W/2-k*.12,H/2-k*.36,k*.24,k*.72);g.fillRect(W/2-k*.36,H/2-k*.12,k*.72,k*.24)};
export const medBadge=(w,h,seed)=>decal(cross,w,h,128,seed);
// a badge bent round the left upper arm, and flat badges on the bag
export const medMarks=(bag=[])=>[{bone:'LeftUpperArm',make:()=>{const o=medBadge(.074,.074,3),r=.0735,g=new THREE.PlaneGeometry(.074,.074,8,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/r;p.setXYZ(i,Math.sin(a)*r,p.getY(i),Math.cos(a)*r-r)}g.computeVertexNormals();o.geometry=g;return o},
    at:(()=>{const c=lerp(shL,elL,.36),m=limbFrame(shL,elL,[-.15,.2,-1]),z=new THREE.Vector3().setFromMatrixColumn(m,2);return m.setPosition(c[0]+z.x*.0735,c[1]+z.y*.0735,c[2]+z.z*.0735)})()},
  ...bag.map(([w,m],i)=>({bone:'Chest',make:()=>medBadge(w,w,5+i),at:T.clone().multiply(m)}))];
// large aid bag with side pockets and a folded stretcher
export const aidBag=(cloth,c0=4)=>b=>{b.push(T);
  b.bag(-.245,.000,0,.200,.450,.330,camo(c0),1,17);b.box(-.352,.060,0,.030,.230,.235,.014,cloth.webbing);b.box(-.352,-.120,0,.050,.110,.250,.018,camo(c0+2));b.box(-.255,.232,0,.170,.040,.290,.018,camo(c0+3));
  for(const s of[-1,1]){b.box(-.235,-.055,s*.178,.130,.230,.050,.018,camo(c0+4));b.box(-.235,.045,s*.182,.136,.050,.054,.010,camo(c0+1));strap(b,[[-.150,.225,s*.105],[-.245,.262,s*.105],[-.345,.200,s*.110],[-.372,.060,s*.128],[-.372,-.120,s*.128],[-.330,-.205,s*.110],[-.240,-.225,s*.105]],.022,.004,cloth.webbingDark,p=>[p.x+.2,p.y*.8,0],false,12)}
  // the stretcher: two poles with the canvas rolled between them
  b.at(-.300,.02,-.245,.10,0,.05);for(const x of[-.028,.028])b.at(x,-.50,0,0,0,Math.PI/2).cyl(0,1.0,.0125,STEEL,8,.003).pop();for(const x of[-.028,.028])for(const y of[-.50,.43])b.post(x,y,0,.0165,.07,BLK,8,.003);b.bag(0,-.02,0,.105,.74,.085,cloth.gaiter,3,14);for(const y of[-.26,.02,.28])b.post(0,y,0,.0535,.020,cloth.webbingDark,12,.004);b.pop();
  b.pop()};

// ---------- engineers
// mine detector carried folded beside the pack, search head at the top
export const mineDetector=(paint,z=-.225)=>b=>{b.push(T).at(-.285,0,z,.06,0,.06);b.at(0,-.36,0,0,0,Math.PI/2).cyl(0,.76,.0125,paint,10,.003).pop();b.at(0,-.36,.0,0,0,Math.PI/2).cyl(0,.20,.018,BLK,10,.004).pop();
  b.at(-.012,.455,0,.10,0,-.18);b.at(0,0,0,0,0,0).lathe([[-.014,0],[-.014,.118],[-.008,.128],[.008,.128],[.014,.118],[.014,0]],22,paint,[,BLK,BLK,BLK]).pop();b.at(.014,0,0).lathe([[0,.062],[.006,.062],[.006,.052],[0,.052]],18,BLK).pop();b.box(.020,-.03,0,.016,.045,.030,.004,BLK);b.pop();
  b.box(-.032,-.05,0,.055,.120,.060,.010,paint);b.box(-.062,-.03,0,.006,.045,.040,.002,HOLE);b.tube([[-.03,.01,0],[-.045,.15,.012],[-.020,.28,.010],[-.012,.38,0]],.0035,BLK,5,10);b.pop().pop()};
// entrenching shovel, bolt cutters, cable reel and a satchel charge
export const sapperTools=(cloth,side=1)=>b=>{b.push(T);const s=side;
  b.at(-.300,-.01,s*.185,s*-.05,0,.04);b.at(0,-.22,0,0,0,Math.PI/2).cyl(0,.46,.0135,CLOTH.earth,9,.003).pop();b.loft([[-.004,.24,-.055],[.004,.24,-.055],[.004,.24,.055],[-.004,.24,.055]],[[-.004,.42,-.040],[.004,.42,-.040],[.004,.42,.040],[-.004,.42,.040]],.003,GUN);b.box(0,-.235,0,.022,.028,.095,.007,BLK);b.pop();
  b.at(-.352,-.02,0,0,0,.02);for(const q of[-1,1]){b.bar([0,-.24,q*.050],[0,.06,q*.016],.0095,BLK,7);b.bar([0,-.24,q*.050],[0,-.13,q*.038],.0125,CLOTH.webbing,7);b.loft([[-.008,.06,q*.004],[.008,.06,q*.004],[.008,.06,q*.030],[-.008,.06,q*.030]],[[-.006,.15,q*.003],[.006,.15,q*.003],[.006,.15,q*.016],[-.006,.15,q*.016]],.002,STEEL)}b.pop();
  b.at(-.375,-.155,0).push(new THREE.Matrix4().makeRotationY(Math.PI/2)).lathe([[-.045,0],[-.045,.070],[-.038,.070],[-.036,.040],[.036,.040],[.038,.070],[.045,.070],[.045,0]],16,OLV,[BLK,BLK,BLK,cloth.webbing,BLK,BLK,BLK]).pop().pop();b.pop();
  b.at(-.045,.830,-s*.245,0,.1*s,0);b.box(0,0,0,.200,.170,.085,.022,CAN2);b.box(0,.050,-s*.012,.206,.075,.092,.016,cloth.gaiter);b.box(0,-.005,-s*.052,.030,.055,.006,.002,cloth.webbingDark);for(const x of[-.05,.05])b.box(x,.02,-s*.050,.016,.10,.004,.001,BLK);b.pop()};
export const satchelStrap=(cloth,side=1)=>b=>{b.push(T);strap(b,[[.02,-.30,-side*.215],[.10,-.10,-side*.205],[.165,.08,-side*.100],[.135,.20,side*.040],[.03,.275,side*.110],[-.10,.22,side*.09]],.030,.004,cloth.webbingDark,p=>[p.x+.04,p.y*.3,p.z*.6],false,16);b.pop()};

// ---------- what the working hand holds, drawn round the rifle grip because the hand is shaped to it
const C=[-.023,-.10],D=[.308,.951],on=(t,o=0)=>[C[0]+D[0]*t+D[1]*o,C[1]+D[1]*t-D[0]*o];
export function wrench(b){b.bar([...on(-.075),0],[...on(.185),0],.0105,STEEL,8);b.bar([...on(-.078),0],[...on(.055),0],.0140,BLK,9);const a=Math.atan2(D[1],D[0]);b.at(...on(.205),0,0,0,a);b.box(0,0,0,.050,.050,.020,.005,STEEL);for(const s of[-1,1])b.box(.040,s*.020,0,.045,.016,.018,.004,STEEL);b.pop()}
export function shears(b){const a=Math.atan2(D[1],D[0]);b.bar([...on(-.055),0],[...on(.050),0],.0130,OLV,9);b.at(...on(.055),0,0,0,a);for(const s of[-1,1]){b.loft([[0,s*.002,-.002+s*.003],[0,s*.014,-.002+s*.003],[0,s*.014,.002+s*.003],[0,s*.002,.002+s*.003]],[[.105,s*.004,-.001+s*.002],[.105,s*.010,-.001+s*.002],[.105,s*.010,.001+s*.002],[.105,s*.004,.001+s*.002]],.001,STEEL)}b.at(.012,0,0,0,Math.PI/2,0).cyl(-.008,.008,.008,GUN,10,.002).pop();b.pop()}

// ---------- machine gun teams
// a belt of linked cartridges laid along a line. r: size of a case, len: length of a round, out(p): which way faces out
export function beltOf(b,pts,r,len,n,out=p=>[0,0,p.z],fine=true){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
  for(let i=0;i<n;i++){const t=(i+.5)/n,p=c.getPointAt(t),d=c.getTangentAt(t),o=new THREE.Vector3(...out(p));o.addScaledVector(d,-o.dot(d)).normalize();const x=d.clone().cross(o).normalize();if(x.x<-.2)x.negate();const z=x.clone().cross(o);
    b.push(new THREE.Matrix4().makeBasis(x,o,z).setPosition(p));if(!fine)b.lathe([[-len*.5,0],[-len*.5,r],[len*.20,r],[len*.5,r*.2]],5,BRASS);else b.lathe([[-len*.5,0],[-len*.5,r],[len*.22,r],[len*.29,r*.60],[len*.40,r*.50],[len*.5,0]],7,BRASS).box(-len*.10,0,0,len*.26,r*2.15,r*2.4,.0006,STEEL);b.pop()}}
// spare barrel in a long bag strapped to the pack
export const barrelBag=(cloth,side=1,c0=3)=>b=>{b.push(T);b.at(-.262,-.33,side*.205,side*-.06,0,.05).bag(0,.33,0,.088,.680,.084,camo(c0),4,13);for(const y of[.10,.33,.56])b.post(0,y,0,.0455,.022,cloth.webbingDark,9,.004);b.box(-.010,.665,0,.050,.024,.050,.008,cloth.webbing);b.pop().pop()};
// two boxy ammunition pouches at the back of the belt
export const ammoPouches=(cloth,c0=5)=>b=>{for(const s of[-1,1]){b.at(-.176,.905,s*.098,0,s*.28,0);b.box(0,0,0,.090,.150,.125,.016,camo(c0+(s>0)));b.box(-.004,.055,0,.096,.050,.131,.010,camo(c0+3));b.box(-.050,.012,0,.004,.090,.026,.001,cloth.webbing);b.box(-.053,.030,0,.005,.014,.030,.002,BLK);b.pop()}};
// a loose belt of ammunition worn across the chest
export const bandolier=(r=.0066,len=.054,n=59)=>b=>{b.push(T);const P=[[-.115,.215,.095],[-.045,.268,.108],[.040,.272,.104],[.118,.215,.074],[.186,.130,.010],[.208,.060,-.075],[.150,-.020,-.180],[.060,-.110,-.232],[-.030,-.170,-.238]],out=p=>[p.x*1.1+.02,p.y>.18?.9:.05,p.z];strap(b,P,len*.34,.004,STEEL,out,false,22);beltOf(b,P,r,len,n,out,false);b.pop()};
