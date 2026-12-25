// Russian Research Centre: where better armour and better fences are developed. x forward, y up, z right, metres.
// Our own design. It is put together from real things found at explosives test sites: a big steel sphere that blasts are set off in,
// standing on a ring of legs, and a concrete test hall with a press and cut-open armour.
import * as THREE from 'three';
import {PAINT,MAT,decal} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced,on,CONCRETE as CAST_SHEET,CANVAS,FELT} from '../../../core/surface.js';
import * as K from '../../../core/base.js';
import * as D from '../../../core/base-radar.js';
import * as L from '../../../core/base-research.js';

export const meta={
  id:'russia-research-centre',name:'Research Centre',faction:'russia',kind:'building',
  size:{hull:22,width:18},      // our own design size: the concrete slab
  contact:[11,9],               // half length and half width of the cleared ground
  shelter:[0,-5],               // no running gear to keep dark
  view:{close:28,look:4.2,soft:2.2},
  sources:['https://military-review.com/12484093-jawa-and-sphere-spherical-blasting-chambers-13ya','https://jiht.ru/science/Unique_devices/usu/sphere/Перечень%20оборудования%20УНУ%20Сфера.pdf'],
  known:['The surface detail (chips, rust, pits, weave) comes from six AI-made sheets in assets/surfaces, shared by both sides. Timber, glass, cables and lamps have none',
    'An original design, not a real site. The sphere follows the idea of the blast chamber in Moscow, a welded steel ball 12 m across on the inside, with walls 100 mm thick',
    'This sphere is 8.1 m across, so it fits the base. Its legs, seams, hatch and platform are judged by eye',
    'The hall and everything else are our own estimate, drawn round doors, steps and seats of human size',
    'The inside of the sphere is not modelled. Behind the open hatch it is dark',
    'The press and the hoist do not move',
    'Only the front part of the hall has an inside',
    'Lamps are pale surfaces. They do not give off light',
    'No damaged or half-built version yet']
};
const GRN=K.still(PAINT.russia.main,.36),GRN2=K.still(PAINT.russia.dark,.42),PAN=PAINT.russia.panel,{fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,olive:OLV,canvasDark:CAN2,tailLight:RED,headLight:WHT}=MAT;
// thicker bars and pipes get closed ends
const Builder=K.capped(Surfaced);
const {shade,onWall}=K,CONCRETE=on(K.CONCRETE,CAST_SHEET),CONCRETE_DARK=on(K.CONCRETE_DARK,CAST_SHEET),CAST=shade(CONCRETE,.86),ROOF=on(K.mix(GRN,shade(WHT,.35),.35,{r:.96,p:.5}),FELT),{PI,sin,cos,sqrt}=Math,{S,HALL}=L,{x0,x1,z0,z1,top,dw,dh}=HALL,CZ=HALL.z,W=z1-z0,LEN=x1-x0;
const [BX,BY,BZ]=[-4.4,5.3,-4.2],R=4.05,DY=4.0;               // middle and radius of the sphere, height of the platform
const [PX0,PX1,PZ0,PZ1]=[-.15,4.4,-7.1,-2.2],SZ=-2.8;          // platform: back, front, left, right; middle of its stairs

function slab(b){
  b.prism([[-11,-.7],[11,-.7],[11,.02],[10.4,S],[-10.4,S],[-11,.02]],-9,9,.03,CONCRETE);
  for(let i=0;i<6;i++)b.box(-7.35+i*2.94,S+.001,0,.035,.006,17.9,.001,CONCRETE_DARK);for(const z of[-6,-3,0,3,6])b.box(0,S+.001,z,20.7,.006,.035,.001,CONCRETE_DARK);
  for(const s of[-1,1])b.box(8.1,S+.003,CZ+s*2.3,4.2,.006,.12,.001,K.SAFETY);
}
function hall(b){
  const O={mat:CAST,core:CONCRETE_DARK,pitch:1.55,rows:[2.0,3.6],bolt:false},hole=[W/2-dw,W/2+dw,S-.02,dh],T=top+.1;
  onWall(b,'front',x1,0,z1,b=>K.wall(b,W,S-.02,T,{...O,holes:[hole]}));onWall(b,'back',x0,0,z0,b=>K.wall(b,W,S-.02,T,O));
  const win=[1.6,4.6,7.6,10.6];onWall(b,'right',x0,0,z1,b=>K.wall(b,LEN,S-.02,T,{...O,holes:win.map(u=>[u,u+1.5,1.7,3.2])}));onWall(b,'left',x1,0,z0,b=>K.wall(b,LEN,S-.02,T,{...O,holes:[[12.6,13.55,S-.02,S+2.1],[2.4,4.0,3.4,4.3],[7.4,9.0,3.4,4.3]]}));
  for(const u of win)onWall(b,'right',x0+u+.75,2.45,z1,b=>K.paneWindow(b,GRN2,CONCRETE_DARK,{w:1.5,h:1.5}));for(const u of[3.2,8.2])onWall(b,'left',x1-u,3.85,z0,b=>K.louvre(b,1.6,.9,DARK,GRN2));onWall(b,'left',x1-13.075,S,z0,b=>K.door(b,GRN,GRN2));
  // piers, plinth, parapet, flat roof
  for(const z of[z0,z1]){const s=Math.sign(z-CZ);for(const x of[x0,-6.4,-3.4,-.4,2.6,x1])b.box(x+(x===x0?.1:x===x1?-.1:0),(S+T)/2,z+s*.06,.34,T-S,.24,.025,CONCRETE);b.box((x0+x1)/2,S+.16,z+s*.05,LEN,.32,.14,.02,CONCRETE_DARK);b.box((x0+x1)/2,T+.22,z,LEN+.5,.46,.34,.03,CONCRETE);b.box((x0+x1)/2,T+.47,z,LEN+.6,.05,.44,.012,GRN2)}
  for(const x of[x0,x1]){b.box(x,T+.22,CZ,.34,.46,W-.3,.03,CONCRETE);b.box(x,T+.47,CZ,.44,.05,W+.44,.012,GRN2)}b.box((x0+x1)/2,T+.10,CZ,LEN-.3,.16,W-.3,.01,ROOF);for(const x of[-7,-4.4,-1.8,.8,3.4])b.box(x,T+.185,CZ,.05,.012,W-.4,.002,DARK);
  // long roof light with sloping glass
  const y=T+.18,a=-8.6,c=1.2;b.box((a+c)/2,y+.20,CZ,c-a,.40,2.5,.02,GRN2);
  b.at(0,0,CZ,0,PI/2,0);b.prism([[-1.12,y+.38],[1.12,y+.38],[.10,y+1.22],[-.10,y+1.22]],a+.06,c-.06,.01,MAT.glass);for(const s of[-1,1])for(let i=0;i<=11;i++){const X=a+.05+i*(c-a-.1)/11;K.beam(b,[s*1.16,y+.38,X],[s*.06,y+1.26,X],.07,.06,GRN,[s*.6,.8,0],.006)}for(const s of[-1,1])K.beam(b,[s*.62,y+.82,a+.05],[s*.62,y+.82,c-.05],.05,.05,GRN,[s*.6,.8,0],.006);b.pop();b.box((a+c)/2,y+1.27,CZ,c-a+.1,.09,.40,.014,GRN2);for(const x of[a,c])b.at(x,0,CZ,0,PI/2,0).prism([[-1.2,y+.36],[1.2,y+.36],[.12,y+1.25],[-.12,y+1.25]],-.04,.04,.008,GRN).pop();
  // door frame, visor, lamps, wheel guards
  for(const s of[-1,1]){b.box(x1+.07,(S+dh)/2,CZ+s*(dw+.09),.16,dh-S,.18,.014,GRN2);b.box(x1+.55,S+.40,CZ+s*(dw+.55),.9,.8,.30,.05,CONCRETE);onWall(b,'front',x1+.05,3.0,CZ+s*(dw+.62),b=>K.bulkhead(b))}b.box(x1+.07,dh+.09,CZ,.16,.18,dw*2+.36,.014,GRN2);
  b.box(x1+.62,dh+.42,CZ,1.2,.16,dw*2+1.0,.03,CONCRETE);b.box(x1+.62,dh+.515,CZ,1.24,.03,dw*2+1.04,.008,GRN2);
}
function room(b){
  K.room(b,-4.0,x1-.24,z0+.24,z1-.24,S,top-.2,{floor:CONCRETE,low:GRN2,high:shade(WHT,.52,{r:.95}),line:shade(WHT,.5)});
  L.inside(b,{mat:GRN,dark:GRN2,cloth:on(shade(OLV,1.1),CANVAS),shell:GRN,skin:PAN,paint:shade(GRN,1.25)});
  onWall(b,'front',-3.95,S+.03,CZ,b=>{D.consoleDesk(b,2.6,3,shade(GRN2,.9),{ring:true,seed:14});b.at(0,2.35,.05);D.screen(b,2.2,1.1,{ring:true,seed:9,trace:D.GREENTRACE});b.pop();for(const s of[-1,1]){b.at(s*1.9,0,0);D.rack(b,shade(GRN2,.8),{seed:s+7});b.pop()}});
  b.at(-2.6,S+.03,CZ,0,PI/2,0);D.seat(b,shade(OLV,.8));b.pop();
}

// blast sphere: welded plates, legs round the middle, hatch neck to the front, vent on top
const on3=(r,el,az)=>[BX+r*cos(el)*cos(az),BY+r*sin(el),BZ+r*cos(el)*sin(az)];
function sphere(b){
  b.at(BX,BY,BZ).geo(new THREE.SphereGeometry(R,80,52),GRN).pop();
  // weld seams: level rings, and upright ones that jump from ring to ring as on real plates
  const lv=[-68,-42,-15,15,42,68].map(d=>d*PI/180);for(const e of lv)K.torus(b,BX,BY+R*sin(e),BZ,R*cos(e)+.004,.028,shade(GRN,.8),PI/2,0,0,72);
  lv.slice(1).forEach((e1,i)=>{const e0=lv[i],n=[8,12,12,12,8][i];for(let k=0;k<n;k++){const a=(k+(i%2)*.5+.25)/n*2*PI;b.tube([0,.25,.5,.75,1].map(t=>on3(R+.004,e0+(e1-e0)*t,a)),.024,shade(GRN,.8),5,10)}});
  // legs with cross rods, on concrete feet
  const N=10,A=i=>(i+.5)/N*2*PI,leg=(i,y,r=R-.02)=>[BX+cos(A(i))*r,y,BZ+sin(A(i))*r];for(let i=0;i<N;i++){const p=leg(i,0),q=leg(i+1,0);b.post(p[0],S,p[2],.42,.34,CONCRETE,20,.03);b.post(p[0],S+.33,p[2],.30,.05,STEEL,18,.008);b.post(p[0],S+.37,p[2],.17,BY-S-.35,GRN2,18,.01);b.at(p[0],BY+.02,p[2]).geo(new THREE.SphereGeometry(.17,16,8),GRN2).pop();
    b.at(BX+cos(A(i))*(R-.02),BY-.35,BZ+sin(A(i))*(R-.02),0,-A(i),0).box(-.06,0,0,.10,1.3,.62,.02,GRN2).pop();for(let k=0;k<6;k++){const a=k*PI/3;b.post(p[0]+cos(a)*.24,S+.37,p[2]+sin(a)*.24,.022,.05,DARK,6,.004)}
    if(i!==9&&i!==0){b.bar([p[0],1.0,p[2]],[q[0],4.2,q[2]],.026,STEEL,6);b.bar([p[0],4.2,p[2]],[q[0],1.0,q[2]],.026,STEEL,6)}}
  // drain under the sphere
  b.at(BX,BY-R-.02,BZ);b.post(0,-.35,0,.24,.42,GRN2,18,.01);b.pop();K.pipe(b,[[BX,BY-R-.3,BZ],[BX,S+.45,BZ],[-9.3,S+.45,BZ],[-9.3,S+1.0,BZ]],.10,GRN2);
  // hatch neck: hollow, dark inside, bolted flange
  b.at(0,BY,BZ);const h=BX+R;b.lathe([[h-.35,1.62],[h-.02,1.42],[h+.24,1.34],[h+.24,1.52],[h+.40,1.52],[h+.40,1.22],[h+.02,1.22],[h+.015,0]],44,GRN,[GRN2,GRN2,GRN2,GRN,shade(STEEL,1.1),shade(DARK,.7),HOLE]);for(let i=0;i<20;i++){const a=(i+.5)*PI/10;b.at(h+.32,cos(a)*1.45,sin(a)*1.45).cyl(-.12,.10,.034,STEEL,6,.004).pop()}b.pop();
  // vent on top, pipe to the silencer behind
  b.post(BX,BY+R-.10,BZ,.62,.18,GRN2,28,.02);b.post(BX,BY+R+.05,BZ,.40,.42,GRN,24,.02);b.post(BX,BY+R+.30,BZ,.52,.08,STEEL,24,.01);K.pipe(b,[[BX,BY+R+.4,BZ],[BX,BY+R+.95,BZ],[-9.3,BY+R+.95,BZ],[-9.3,4.1,BZ]],.17,GRN2);
  b.post(-9.3,S,BZ,.95,.30,CONCRETE,28,.03);b.at(-9.3,S+.3,BZ,0,0,PI/2).lathe([[0,0],[0,.70],[.05,.74],[.55,.74],[.57,.78],[.63,.78],[.65,.74],[2.55,.74],[2.57,.78],[2.63,.78],[2.65,.74],[3.0,.74],[3.35,.50],[3.65,.20],[3.65,0]],30,GRN).pop();for(const s of[-1,1])b.bar([-9.3+s*.3,3.6,BZ+s*.55],[BX-2.6,BY+1.0,BZ+s*1.6],.03,GRN2,6);
  // ladder up to the middle, then a curved one over the top with a rail
  const az=.78,q=on3(R+.10,0,az);b.at(q[0],0,q[2],0,PI/2-az,0);K.ladder(b,S,BY+.4,GRN2,{cage:2.6});b.pop();
  const arc=(r,o)=>[...Array(13).keys()].map(i=>{const e=.06+i/12*(PI/2-.24),p=on3(r,e,az);return[p[0]-sin(az)*o,p[1],p[2]+cos(az)*o]});for(const o of[-.24,.24]){b.tube(arc(R+.22,o),.026,GRN2,6,26);b.tube(arc(R+.95,o*1.5),.020,GRN2,6,26);const l=arc(R,o),u=arc(R+.95,o*1.5);for(let i=0;i<13;i+=3)b.bar(l[i],u[i],.018,GRN2,5)}
  for(let i=0;i<20;i++){const e=.08+i/20*(PI/2-.28),p=on3(R+.22,e,az);b.bar([p[0]+sin(az)*.24,p[1],p[2]-cos(az)*.24],[p[0]-sin(az)*.24,p[1],p[2]+cos(az)*.24],.016,GRN2,5)}
}
const lidHinge=[BX+R+.52,BY,BZ-1.70];
function lid(b){const h=BX+R+.42;b.at(0,BY,BZ).lathe([[h,0],[h,1.50],[h+.02,1.53],[h+.16,1.53],[h+.18,1.50],[h+.18,1.28],[h+.40,1.0],[h+.56,.55],[h+.60,0]],44,GRN);b.lathe([[h+.56,.26],[h+.66,.26],[h+.66,0]],20,GRN2);K.torus(b,h+.80,0,0,.40,.028,RED,0,PI/2,0,24);for(let i=0;i<3;i++){const a=i*PI/3;b.bar([h+.80,cos(a)*.40,sin(a)*.40],[h+.80,-cos(a)*.40,-sin(a)*.40],.018,STEEL,5)}b.bar([h+.6,0,0],[h+.82,0,0],.05,STEEL,10);
  for(let i=0;i<10;i++){const a=(i+.5)*PI/5;b.at(h+.19,cos(a)*1.40,sin(a)*1.40,a,0,0).box(.03,0,0,.12,.28,.18,.012,STEEL).pop()}for(const y of[-.6,.6]){b.box(h+.15,y,-1.30,.13,.20,.9,.014,GRN2);b.post(h+.10,y-.14,-1.70,.065,.28,STEEL,12,.006)}b.pop()}

// platform in front of the hatch, with stairs, rails and a trolley that brings the plates in
function platform(b){
  const X=(PX0+PX1)/2,Z=(PZ0+PZ1)/2,w=PX1-PX0,d=PZ1-PZ0,y=DY;for(const s of[-1,1]){b.box(X,y-.14,Z+s*(d/2-.06),w,.24,.12,.012,GRN2);b.box(X+s*(w/2-.06),y-.14,Z,.12,.24,d-.2,.012,GRN2)}for(let i=1;i<5;i++)b.box(X,y-.12,PZ0+i*d/5,w-.1,.16,.08,.006,GRN2);
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)b.box(PX0+(i+.5)*w/3,y,PZ0+(j+.5)*d/4,w/3-.02,.035,d/4-.02,.006,shade(DARK,1.15));
  for(const x of[PX0+1.0,PX1-.1])for(const z of[PZ0+.1,PZ1-.1]){b.box(x,(S+y)/2-.1,z,.18,y-S-.2,.18,.014,GRN2);b.box(x,S+.10,z,.50,.20,.50,.025,CONCRETE)}for(const z of[PZ0+.1,PZ1-.1]){b.bar([PX0+1.0,.8,z],[PX1-.1,3.5,z],.028,GRN2,6);b.bar([PX0+1.0,3.5,z],[PX1-.1,.8,z],.028,GRN2,6)}
  const f=y+.02,e=.06;K.railing(b,[[PX0+.25,f,PZ0+e],[PX1-e,f,PZ0+e],[PX1-e,f,SZ-.56]],GRN2);K.railing(b,[[PX1-e,f,PZ1-e],[PX0+.6,f,PZ1-e]],GRN2);
  const n=21,run=.27;b.at(PX1+n*run,S,SZ,0,PI,0);K.stairs(b,n,GRN2,DARK,{rise:(DY-S)/n,run,w:1.0});b.pop();for(const s of[-1,1]){const x=PX1+n*run*.5;b.box(x,S+(DY-S)*.24-.08,SZ+s*.42,.10,(DY-S)*.48,.10,.01,GRN2)}
  // trolley on rails with a plate on it
  for(const s of[-1,1])b.box(2.1,f+.03,BZ+s*.42,4.2,.06,.05,.006,STEEL);b.box(3.65,f+.22,BZ,1.3,.10,1.1,.012,K.HAZARD);for(const x of[3.2,4.1])for(const s of[-1,1])b.at(x,f+.13,BZ+s*.42,0,PI/2,0).cyl(-.03,.03,.09,STEEL,16,.006).pop();b.at(3.65,f+.27,BZ,0,PI/2,0);L.plate(b,1.0,1.05,.10,GRN,{hits:3,seed:4});for(const s of[-1,1])b.bar([s*.4,.02,-.5],[s*.4,.8,-.06],.026,DARK,6);b.pop();
  D.cables(b,[[1.0,-1.8],[.4,-.9],[-.3,.1],[-1.2,.9]],3,S+.03);b.box(1.0,S+.75,PZ1-.05,.6,1.1,.32,.02,GRN);for(let i=0;i<6;i++)b.box(.85+(i%3)*.15,S+1.12-(i>2)*.16,PZ1+.115,.07,.07,.02,.008,i===0?RED:WHT);
}
function yard(b){
  for(const[x,z,r,w,h,s]of[[9.5,.55,PI/2+.15,1.7,1.7,5],[9.4,-1.25,PI/2-.10,1.4,1.4,6]]){b.at(x,S,z,0,r,0);L.plateStand(b,w,h,s===5?GRN:shade(L.RAW,1.1),GRN2,{hits:6,seed:s});b.pop()}
  for(const[x,y,z,w,h,d,m,r]of[[8.8,0,8.0,1.2,.6,.7,OLV,.1],[8.8,.6,8.0,.8,.4,.5,GRN2,-.1],[10.0,0,7.9,.8,.5,.6,CAN2,.2],[9.9,0,-4.6,1.0,.55,.7,GRN2,.05],[9.9,.55,-4.6,.8,.4,.5,OLV,-.1]]){b.at(x,S+y,z,0,r,0);K.crate(b,w,h,d,m);b.pop()}
  for(let i=0;i<4;i++)b.at(.6,S+.02+i*.13,-7.6,0,(i%2-.5)*.06,0).box(0,.05,0,1.7,.10,1.2,.012,i%2?L.RAW:GRN).pop();for(const s of[-1,1])b.box(.6+s*.6,S-.01,-7.6,.12,.08,1.3,.01,shade(MAT.canvas,.6));
  K.sandbags(b,[[10.2,-8.2],[10.2,-5.6]],5,{y:S,seed:8,mat:on(shade(CAN2,1.15),CANVAS)});b.at(-10.2,S,-1.0,0,PI/2,0);D.cableDrum(b);b.pop();for(const[x,z]of[[-10.3,2.2],[-10.25,2.95],[-10.35,3.7]])K.barrel(b,x,S,z,GRN);
  b.at(x0+.8,top+.3,CZ+2.6);K.whip(b,3.8,.06);b.pop();b.at(2.6,top+.3,CZ-2.5);b.post(0,0,0,.05,1.1,GRN2,12);b.at(.1,1.25,0,0,.5,.7);K.dish(b,.55,shade(GRN,1.05),GRN2);b.pop();b.pop();
}

export function build(){
  const mat=surfaceMat(meta),root=new THREE.Group(),mk=(g,n)=>{const m=new THREE.Mesh(g,mat);m.name=n;m.castShadow=m.receiveShadow=true;return m},shape=f=>{const b=new Builder();f(b);return b.geometry()};
  // large shapes first, then fittings, so a lighter version can leave the later meshes out
  for(const[n,f]of[['slab',slab],['hall',hall],['blast_sphere',sphere],['platform',platform],['test_room',room],['yard',yard]])root.add(mk(shape(f),n));
  const copies=(name,g,list)=>list.forEach(([x,y,z,r=0],i)=>{const m=mk(g,`${name}_${i+1}`);m.position.set(x,y,z);m.rotation.y=r;root.add(m)});
  copies('fence_panel',shape(b=>K.fencePanel(b)),[...Array(5).keys()].map(i=>[-8.4+i*3.02,S,-8.75]));
  copies('gas_rack',shape(b=>L.gasRack(b,8,[PAN,GRN2,PAN,shade(WHT,.6)],DARK)),[[1.9,S,-3.1],[1.9,S,-5.3]]);
  copies('generator',shape(b=>K.generator(b,GRN,GRN2)),[[6.6,S,-6.9]]);copies('shed',shape(b=>K.archShed(b,4.0,1.62,GRN,GRN2,36)),[[6.6,S,-6.9]]);
  copies('air_conditioner',shape(b=>K.acUnit(b,GRN,GRN2)),[[3.9,S,.55],[2.5,S,.55]]);
  copies('floodlight',shape(b=>K.floodlight(b,4.8,GRN2)),[[7.9,S,8.5,.5],[4.2,S,-8.0,-.5]]);
  const fans=[2.3,4.3].map((x,i)=>[x,top+.28,CZ+(i?1.9:1.9)]);copies('fan_housing',shape(b=>L.fanBase(b,GRN,GRN2)),fans);
  const fg=shape(L.blades),radars=fans.map((p,i)=>{const n=new THREE.Group();n.name='fan_'+(i+1);n.position.set(...p);n.rotation.y=i*.7;n.add(mk(fg,n.name+'_mesh'));root.add(n);return{node:n,name:n.name,axis:'y',speed:5.5-i}});
  const moving=[1,-1].map(s=>{const name=s>0?'door_right':'door_left';return{node:K.hinged(root,mk(shape(b=>L.leaf(b,s,GRN,GRN2,shade(WHT,.5))),''),name,L.hinge(s)),name,axis:[0,1,0],limits:s>0?[-105,0]:[0,105],moves:{doors:[[0,0],[1,-105*s]]}}});
  moving.push({node:K.hinged(root,mk(shape(lid),''),'sphere_door',lidHinge),name:'sphere_door',axis:[0,1,0],limits:[0,100],moves:{doors:[[0,0],[1,100]]}});
  const ink='#c9c4b2',put=(t,w,h,x,y,z,r,seed)=>{const d=decal((g,w,h)=>{g.fillStyle=ink;g.font=`700 ${h*.86}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2)},w,h,256,seed);d.position.set(x,y,z);d.rotation.y=r;const n=moving[seed-3].node;d.position.sub(n.position);n.add(d)};
  put('НИИ-7',.95,.36,x1+.1325,1.75,CZ+1.1,PI/2,3);put('НИИ-7',.95,.36,x1+.1325,1.75,CZ-1.1,PI/2,4);
  const spawn=new THREE.Object3D();spawn.name='spawn';spawn.position.set(11.4,0,CZ);root.add(spawn);
  return{root,sheets:surfacesReady(),spawn,moving,radars}}
