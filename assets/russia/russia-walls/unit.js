// Russian walls and gate: a set of pieces that join up, shown as a short stretch with its return. x forward, y up, z right, metres.
// Our own design, put together from real things found round bases: concrete fence panels cast with rows of raised diamonds and set in
// concrete cups, strands of barbed wire on forked brackets, square pillars, and a double gate of ribbed steel sheet with crossed braces.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,on,CONCRETE as CAST_SHEET,CANVAS} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as W from '../../../core/base-walls.js';

export const meta={
  id:'russia-walls',name:'Walls and Gate',faction:'russia',kind:'building',
  size:{hull:9.95,width:17.5},  // our own layout: how much ground the stretch shown here covers
  contact:[5.0,8.9],
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:21,look:1.7,soft:1.6},
  sources:['https://www.rbth.com/arts/330312-concrete-wall-soviet-fence-lakhman','https://weekend.rambler.ru/read/52432479-kto-pridumal-zabor-s-rombikami-i-v-chem-ego-sekret'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, earth, glass, cables and lamps have none',
    'An original layout, not a real base. The sources describe this kind of fence but give no sizes, so the panels are our own: 4 m long and 2.8 m high, with wire up to 3.2 m, to match the USA wall',
    'Every piece of one kind is the same shape, with the same stains. Turning a wall piece half way round hides the repeat',
    'The wire on the walls has no barbs. The wire on the ground has them',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or broken versions yet']
};
const GRN=K.still(PAINT.russia.main,.6),GRN2=K.still(PAINT.russia.dark,.7),{fitting:DARK,steel:STEEL,rubber:RUB,tailLight:RED,headLight:WHT}=MAT,{shade,mix}=K,{PI,abs}=Math;
const CAST=on(mix(GRN,K.CONCRETE,.42,{r:.95,p:.42}),CAST_SHEET),CAST2=shade(CAST,.84),WOOD=shade(K.EARTH,.8),D=W.DEEP,H=2.8;
const ROWS=[[-.27,.40],[-.14,.20],[0,.03],[.14,.20],[.27,.40]]; // wire strands: sideways, height above the wall
const wires=(b,z0,z1)=>{for(const[x,y]of ROWS)W.strand(b,[x,H+y,z0],[x,H+y,z1])};
const fork=(b,z)=>{for(const s of[-1,1])K.beam(b,[0,H-.03,z],[s*.29,H+.43,z],.04,.03,GRN2,[0,0,1],.004)};
const pillar=(b,z,w,h)=>{b.box(0,(h+D)/2,z,.6,h-D,w,.03,CAST2);b.loft([[-.35,h-.001,z-w/2-(w<.6?0:.05)],[.35,h-.001,z-w/2-(w<.6?0:.05)],[.35,h-.001,z+w/2+(w<.6?0:.05)],[-.35,h-.001,z+w/2+(w<.6?0:.05)]],[[-.08,h+.16,z-w*.14],[.08,h+.16,z-w*.14],[.08,h+.16,z+w*.14],[-.08,h+.16,z+w*.14]],.012,CAST)};
// diamonds standing out from both faces of a panel, four triangles each
function diamonds(b,z0,z1,y0,y1,nz,ny,x,out,mat){const hi=shade(mat,1.16),lo=shade(mat,.74),w=(z1-z0)/nz,h=(y1-y0)/ny,V=(a,c,e)=>new THREE.Vector3(a,c,e);
  for(const s of[-1,1])for(let j=0;j<ny*2-1;j++)for(let i=0;i<nz-(j%2);i++){const z=z0+(i+.5+(j%2)/2)*w,y=y0+(j+1)*h/2,P=[[z-w*.47,y],[z,y-h*.47],[z+w*.47,y],[z,y+h*.47]].map(([a,c])=>V(s*x,c,a)),t=V(s*(x+out),y,z);
    for(let k=0;k<4;k++){const a=P[k],c=P[(k+1)%4],n=c.clone().sub(a).cross(t.clone().sub(a)).normalize(),f=n.x*s<0;if(f)n.negate();b.tri(f?[c,a,t]:[a,c,t],[n,n,n],n.y>0?hi:lo,0)}}}
const panel=b=>{b.box(0,(H+D)/2,0,.12,H-D,3.7,.01,CAST);
    b.box(0,H-.08,0,.22,.16,3.7,.018,CAST2);b.box(0,.16,0,.22,.32,3.7,.018,CAST2);
    diamonds(b,-1.83,1.83,.36,H-.20,6,4,.0585,.055,CAST);
    // half a post and half a concrete cup at each end: two pieces side by side make a whole one
    for(const s of[-1,1]){b.box(0,(H+D)/2,s*1.92,.26,H-D+.04,.16,.014,CAST2);b.loft([[-.34,D,s*1.66],[.34,D,s*1.66],[.34,D,s*2],[-.34,D,s*2]],[[-.26,.27,s*1.74],[.26,.27,s*1.74],[.26,.27,s*2],[-.26,.27,s*2]],.016,shade(CAST2,.92))}
    for(const z of[-1,1])W.loop(b,0,H,z,.05,PI/2)};
const PIECES={
  wall_straight:[4,b=>{panel(b);for(const z of[-1.33,0,1.33])fork(b,z);wires(b,-2,2)}],
  // the same wall before it gets its wire
  plain_straight:[4,panel],
  // earth-filled wire baskets, two high
  earth_straight:[4,b=>W.earthWall(b,{h:1.35,cloth:on(shade(MAT.olive,1.25,{r:.95}),CANVAS),fill:shade(K.EARTH,.95),seed:7})],
  // three times as thick, with steel plates on the outside, props on the inside and a coil of wire over the strands
  strong_straight:[4,b=>{b.box(0,(H+D)/2,0,.42,H-D,3.72,.02,CAST2);b.box(0,H-.09,0,.54,.18,3.72,.02,CAST);b.box(0,.2,0,.60,.40,3.72,.03,CAST);
    for(const s of[-1,1])b.box(0,(H+D)/2,s*1.92,.56,H-D+.06,.16,.016,CAST);W.plates(b,{x:.208,y0:.48,y1:2.54,z0:-1.82,z1:1.82,mat:GRN2,edge:shade(GRN2,.88)});
    for(const z of[-1.3,0,1.3])b.loft([[-.84,D,z-.13],[-.20,D,z-.13],[-.20,D,z+.13],[-.84,D,z+.13]],[[-.30,2.1,z-.13],[-.19,2.1,z-.13],[-.19,2.1,z+.13],[-.30,2.1,z+.13]],.016,CAST);
    for(const z of[-1.33,0,1.33])fork(b,z);wires(b,-2,2);W.coil(b,-2,2,H+.34,.24,14)}],
  wall_corner:[.6,b=>{pillar(b,0,.6,3.12);for(const[x,z]of[[0,-.3],[-.3,0]])b.box(x,2.2,z,x?.03:.4,.05,x?.4:.03,.004,DARK)}],
  // the pillar stands against the wall at +z. A sloped buttress runs down from it towards the free end
  wall_end:[1,b=>{pillar(b,.2,.6,3.12);b.loft([[-.17,D,-.5],[.17,D,-.5],[.17,D,-.09],[-.17,D,-.09]],[[-.17,.35,-.5],[.17,.35,-.5],[.17,1.75,-.09],[-.17,1.75,-.09]],.02,CAST)}],
  sandbag_straight:[4,b=>W.sandbagLine(b,{seed:8,mat:on(mix(K.SANDBAG,MAT.olive,.42),CANVAS),soil:shade(K.EARTH,.95)})],
  // barbed wire: strands from stake to stake in two rows, crossed over in between, with one low coil inside
  wire_straight:[4,b=>{W.bed(b);const Y=[.30,.68,1.06],X=.62,at=[-1.5,0,1.5];for(const s of[-1,1])for(const z of at)b.bar([s*X,-.14,z+s*.25],[s*(X-.05),1.18,z+s*.25],.045,WOOD,7);
    for(const s of[-1,1])for(const y of Y){W.strand(b,[s*X,y,-2],[s*X,y,2],undefined,.011);for(let i=0;i<11;i++){const z=-1.85+i*.37;b.bar([s*X-.05,y-.03,z],[s*X+.05,y+.03,z+.03],.009,W.WIRE,3)}}
    for(let i=0;i<4;i++){const z=-2+i;for(const f of[0,1]){W.strand(b,[-X,Y[f?2:0],z],[X,Y[f?0:2],z+1],undefined,.011);W.strand(b,[X,1.1,z],[-X,1.1,z+1],undefined,.011)}}
    W.coil(b,-2,2,.44,.42,9,{n:12,t:.011});W.barbs(b,-2,2,.44,.42,9)}],
  // a trench: banks of earth held up by logs, and boards to walk on
  trench_straight:[4,b=>W.trench(b,{wood:WOOD,cloth:on(mix(K.SANDBAG,MAT.olive,.42),CANVAS),soil:W.dug(shade(K.EARTH,.68)),logs:true,seed:9})],
  gate:[8,b=>{for(const s of[-1,1]){
    b.box(0,(.34+D)/2,s*3.5,1.0,.34-D,1,.03,CAST2);b.box(0,1.70,s*3.5,.62,3.3,.94,.03,CAST);b.box(0,1.70,s*3.985,.30,3.28,.03,.002,CAST2);
    b.box(0,3.38,s*3.5,.78,.12,.996,.02,CAST2);b.loft([[-.36,3.435,s*3.04],[.36,3.435,s*3.04],[.36,3.435,s*3.96],[-.36,3.435,s*3.96]],[[-.06,3.66,s*3.38],[.06,3.66,s*3.38],[.06,3.66,s*3.62],[-.06,3.66,s*3.62]],.014,CAST);
    // steel bands the hinges are welded to, a lamp, and a red and white band at bumper height
    for(const y of[.62,2.50])b.box(0,y,s*3.5,.66,.14,.965,.008,GRN2);for(let i=0;i<4;i++)b.box(.306,.98+i*.17,s*3.5,.022,.17,.90,.003,i%2?shade(WHT,.75,{r:.8,p:.6}):shade(RED,1.5,{r:.8,p:.6}));
    K.onWall(b,'front',.31,2.86,s*3.5,b=>K.bulkhead(b))}}]
};
// the wire as it is drawn from far off: fewer, thicker lines, or it would be lost from the command view
const WIRE_FAR=b=>{W.bed(b,{mat:shade(K.EARTH,.28)});for(const s of[-1,1])for(const z of[-1.5,0,1.5])b.bar([s*.62,-.14,z],[s*.57,1.18,z],.07,WOOD,4);for(const[x,y]of [[0,.44]])W.coil(b,-2,2,y,.44,5,{x,n:5,t:.05,mat:shade(W.WIRE,.9)});for(const s of[-1,1])W.strand(b,[s*.6,1.06,-2],[s*.6,1.06,2],shade(W.WIRE,.9),.04)};
// one leaf of the gate, drawn in the gate's own frame. s: +1 for the right side, -1 for the left
const GX=-.20,HX=-.335,HZ=2.995;
function leaf(s){const b=new Builder(),y0=.14,y1=2.95,z=v=>s*v,B=(x,y,zz,sx,sy,sz,m,e=.010)=>b.box(x,y,z(zz),sx,sy,sz,e,m);
  B(GX,(y0+y1)/2,1.475,.02,y1-y0-.06,2.86,GRN,.002);B(GX-.036,(y0+y1)/2,1.475,.012,y1-y0-.06,2.86,GRN,.001); // the lining keeps the sun out
  for(let i=0;i<15;i++)B(GX+.018,(y0+y1)/2,.17+i*2.61/14,.03,y1-y0-.18,.09,GRN,.012);
  for(const y of[y0+.05,y1-.05])B(GX,y,1.475,.11,.10,2.93,GRN2);for(const v of[.06,2.89])B(GX,(y0+y1)/2,v,.11,y1-y0-.2,.10,GRN2);
  // crossed braces outside, frame and one brace inside
  for(const[a,c]of[[.18,2.77],[2.77,.18]])K.beam(b,[GX+.050+(a<1?0:.013),y0+.12,z(a)],[GX+.050+(a<1?0:.013),y1-.12,z(c)],.10,.03,GRN2,[1,0,0],.005);B(GX+.072,(y0+y1)/2,1.475,.02,.34,.34,GRN2,.006);
  B(GX-.060,1.5,1.475,.05,.08,2.74,GRN2,.006);K.beam(b,[GX-.062,1.42,z(.16)],[GX-.062,.26,z(2.8)],.07,.04,GRN2,[1,0,0],.005);K.beam(b,[GX-.062,y1-.14,z(.16)],[GX-.062,1.58,z(2.8)],.07,.04,GRN2,[1,0,0],.005);
  for(let i=0;i<10;i++){const v=.18+i*2.59/9;b.loft([[GX-.02,y1-.01,z(v-.025)],[GX+.02,y1-.01,z(v-.025)],[GX+.02,y1-.01,z(v+.025)],[GX-.02,y1-.01,z(v+.025)]],[[GX-.003,y1+.16,z(v-.003)],[GX+.003,y1+.16,z(v-.003)],[GX+.003,y1+.16,z(v+.003)],[GX-.003,y1+.16,z(v+.003)]],.001,GRN2)}
  for(const y of[.62,2.50]){b.post(HX,y-.12,z(HZ-.005),.038,.24,STEEL,8,.004);B(HX+.055,y,2.88,.13,.14,.18,DARK,.006)}
  // the free end rolls on a small wheel; the leaves are held by a drop bolt and a latch
  b.at(GX-.09,.12,z(.30),0,PI/2,0).cyl(-.03,.03,.12,RUB,14,.01).pop();B(GX-.075,.27,.30,.05,.16,.06,DARK,.005);
  B(GX+.10,1.30,.22,.05,.10,.40,STEEL,.006);b.bar([GX-.08,.05,z(.12)],[GX-.08,1.1,z(.12)],.017,STEEL,6);
  if(s<0)B(GX+.062,(y0+y1)/2,0,.012,y1-y0-.1,.12,GRN2,.003);
  return b.geometry()}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),F=4.53,mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m};
  const geo={},pieces={},count={};for(const n in PIECES){const b=new Builder();PIECES[n][1](b);geo[n]=b.geometry()}
  // put one piece down: x and z of its middle, and how far it is turned
  const put=(n,x,z,r=0)=>{const g=new THREE.Group(),i=count[n]=(count[n]||0)+1;g.name=i>1?`${n}_${i}`:n;g.position.set(x,0,z);g.rotation.y=r;g.add(mk(geo[n],g.name+'_mesh'));root.add(g);pieces[n]??={node:g,length:PIECES[n][0]};return g};
  put('wall_straight',F,6);put('strong_straight',F,-6);put('wall_corner',F,8.3);put('wall_end',F,-8.5);
  for(const i of[0,1]){put(['plain_straight','earth_straight'][i],F-2.3-i*4,8.3,-PI/2);put('sandbag_straight',F-2.32-i*4,-8.3,PI/2)}put('wall_end',F-8.8,8.3,PI/2);
  put('wire_straight',-2.6,5.0,PI/2);put('trench_straight',-2.6,-4.6,-PI/2);{const b=new Builder();WIRE_FAR(b);pieces.wire_straight.far=mk(b.geometry(),'wire_far')}
  const gate=put('gate',F,0),moving=[1,-1].map(s=>{const name=s>0?'gate_right':'gate_left',node=K.hinged(gate,mk(leaf(s),''),name,[HX,0,s*HZ]);return{node,name,axis:[0,1,0],limits:s>0?[0,90]:[-90,0],moves:{doors:[[0,0],[1,s*90]]}}});
  const ink='#c9c5b4';for(const[t,s,seed]of[['1',1,3],['КПП',-1,5]]){const d=decal((g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.9}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},.74,.36,256,seed);d.position.set(.3115,2.08,s*3.5);d.rotation.y=PI/2;gate.add(d)}
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(F+1.6,0,0);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,pieces}}
