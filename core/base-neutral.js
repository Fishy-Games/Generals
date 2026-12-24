// Pieces for places on the map that belong to neither side: a gravel yard, oilfield fittings, a net on poles.
import * as THREE from 'three';
import {MAT} from './parts.js';
import * as K from './base.js';
const {fitting:DARK,steel:STEEL,hole:HOLE,canvas:CANV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT,{shade,mix,dice,line}=K,{PI,sin,cos,abs,hypot,max,min}=Math,V=(x,y,z)=>new THREE.Vector3(x,y,z);
// neither desert tan nor olive green: working colours, faded by the sun
export const RUST=mix(RED,CANV,.30,{r:.92,m:0,p:.7}),RUST_DARK=shade(mix(RED,DARK,.45),1,{r:.95,m:0,p:.6}),YELLOW=mix(shade(BRASS,1.75),RED,.10,{r:.82,m:0,p:.85}),PALE=shade(WHT,.62,{r:.84,m:0,p:.8}),
  BLUE=mix(shade(MAT.glass,7.5),WHT,.05,{r:.82,m:0,p:.8}),GRAVEL=mix(K.EARTH,K.CONCRETE,.42,{r:.98,m:0,p:.25});
// a low yard of rolled gravel with a ragged edge and loose stones. half sizes hx, hz; top at y
export function yard(b,hx,hz,y,{seed=1,stones=420}={}){const R=dice(seed*733),n=88,Q=9,rag=[...Array(n).keys()].map(()=>1-.05*R()),k0=(a)=>1/max(abs(cos(a))**5+abs(sin(a))**5,1e-9)**.2;
  const at=(i,k)=>{const a=-(i%n)/n*2*PI,w=k*k0(a)*(k>.8?rag[i%n]*.5+rag[(i+1)%n]*.5:1);return[cos(a)*w*hx,sin(a)*w*hz]},up=V(0,1,0);
  // patches: damp, dusty and worn places, so the yard doesn't look like one sheet
  const tone=(x,z)=>.92+.10*sin(x*.9+seed)*sin(z*.7+seed*2)+.07*sin(x*2.3+z*1.7+seed)+.05*(R()-.5);
  for(let i=0;i<n;i++){for(let q=0;q<Q;q++){const u=q/Q,w=(q+1)/Q,P=[at(i,u),at(i,w),at(i+1,w),at(i+1,u)].map(([x,z])=>V(x,y,z)),m=shade(GRAVEL,tone((P[1].x+P[2].x)/2,(P[1].z+P[2].z)/2));b.fan(q?P:[P[0],P[1],P[2]],q?[up,up,up,up]:[up,up,up],m,0)}
    // the edge runs out into the ground over most of a metre
    const[a,c]=at(i,1),[d,e]=at(i+1,1),o=(1+.9/hx),p=(1+.9/hz),t=V(a/hx,3.2,c/hz).normalize();b.fan([V(a,y,c),V(a*o,-.05,c*p),V(d*o,-.05,e*p),V(d,y,e)],[up,t,t,up],shade(GRAVEL,.80+.12*R()),0)}
  for(let i=0;i<stones;i++){const[x,z]=at((R()*n)|0,1),t=i%2?1+R()*.09:R()**.6,s=.02+R()**2*.06,q=t>1?y*(1-(t-1)*12):y;b.at(x*t,q+s*.15,z*t,R()*3,R()*3,R()*3,[s,s*.7,s*.9]).geo(new THREE.DodecahedronGeometry(1,0),shade(GRAVEL,.65+R()*.7)).pop()}return b}
// I-beam laid flat side down between two points, web upright
export const joist=(b,a,c,h,w,mat)=>K.iBeam(b,a,c,h,w,mat);
// flanged joint in a pipe that runs along x, y or z
export function flange(b,x,y,z,r,axis='x',mat=STEEL){b.at(x,y,z,0,axis==='z'?PI/2:0,axis==='y'?PI/2:0);b.cyl(-.045,-.004,r,mat,18,.008);b.cyl(.004,.045,r,mat,18,.008);for(let i=0;i<8;i++){const a=i/8*2*PI;b.at(0,cos(a)*r*.78,sin(a)*r*.78).cyl(-.065,.065,.013,DARK,6,.002).pop()}return b.pop()}
// wellhead: casing and tubing heads, valves, a flow outlet towards +x and the stuffing box the rod runs through. top: height of the stuffing box
export function wellhead(b,top=1.78){const P=(y,r,h,m=RUST,s=20)=>b.post(0,y,0,r,h,m,s,.012);P(-.1,.19,.35,RUST_DARK);flange(b,0,.32,0,.27,'y');P(.36,.17,.24);flange(b,0,.64,0,.25,'y');P(.68,.14,.26);flange(b,0,.97,0,.21,'y');P(1.0,.10,.42);
  for(const s of[-1,1]){b.at(0,.48,0,0,s>0?-PI/2:PI/2,0);b.cyl(.14,.50,.05,RUST,12);flange(b,.52,0,0,.10);b.box(.40,0,0,.12,.20,.16,.02,RUST);K.valveWheel(b,.40,.27,0,.10,RED);b.pop()}
  b.at(0,1.22,0);b.cyl(0,.46,.055,RUST,12);flange(b,.32,0,0,.11);b.box(.20,0,0,.13,.21,.17,.02,RUST);K.valveWheel(b,.20,.29,0,.11,RED);b.pop();
  P(1.42,.13,.05,STEEL);P(1.46,.075,top-1.46-.07,PALE);P(top-.09,.105,.09,BRASS,12);for(const s of[-1,1])b.bar([s*.09,1.5,0],[s*.09,top-.03,0],.012,STEEL,6);return b}
// bolted steel oil tank standing on its base, with a hatch on top. d: diameter, h: height
export function oilTank(b,d,h,mat,band=mat){const r=d/2,n=30;b.post(0,-.04,0,r+.16,.12,GRAVEL,n,.05);b.at(0,.07,0,0,0,PI/2).lathe([[0,0],[0,r],[h,r],[h+.02,r+.03],[h+.05,r+.03],[h+.06,r-.02],[h+d*.075,.18],[h+d*.08,0]],n*2,mat).pop();
  for(let i=1;i<4;i++){const y=.07+h*i/4;b.at(0,y,0,0,0,PI/2).lathe([[-.05,r+.001],[-.045,r+.012],[.045,r+.012],[.05,r+.001]],n*2,shade(band,.86)).pop();for(let k=0;k<n*2;k++){const a=(k+.5)/n*PI;b.at(cos(a)*(r+.012),y,-sin(a)*(r+.012),0,a,0).cyl(0,.012,.013,STEEL,5,.002).pop()}}
  for(let k=0;k<10;k++){const a=k/10*2*PI+.1;b.at(cos(a)*r,.07+h/2,-sin(a)*r,0,a,0).box(.004,0,0,.016,h-.02,.07,.003,shade(mat,.93)).pop()}
  b.post(.32,h+.07+d*.05,0,.24,.14,mat,18,.01);b.post(.32,h+.19+d*.05,0,.27,.04,DARK,18,.01);b.post(-.35,h+.05+d*.05,.2,.05,.45,mat,10);b.box(-.35,h+.52+d*.05,.2,.18,.10,.18,.02,DARK);return b}
// net held up on poles over a rectangle. half sizes hx, hz; high in the middle, lower at the edges, guyed down at the corners
export function netRoof(b,hx,hz,h,mats,{seed=1,n=1500,ground=0}={}){const top=(x,z)=>h+.55*(1-(x/hx)**2)*(1-(z/hz)**2)-.22*abs(sin(x*1.55))*abs(cos(z*1.3)),f=(u,v)=>{const x=(2*u-1)*hx,z=(1-2*v)*hz;return[x,top(x,z),z]};K.camoNet(b,f,mats,{n,seed,nu:12,nv:9,size:1.15});
  for(const x of[-1,0,1])for(const z of[-1,1]){const X=x*hx*.97,Z=z*hz*.97,H=top(X,Z);b.post(X,ground-.05,Z,.045,H-ground+.07,shade(CANV,.62),10,.006);b.post(X,H,Z,.16,.03,shade(CANV,.5),12,.01);const g=[X+x*.95,ground,Z+z*(x?.75:1.15)];b.bar([X,H-.05,Z],g,.009,STRAP,4);b.bar([g[0],ground+.10,g[2]],[g[0],ground-.12,g[2]],.018,STEEL,5)}
  b.post(0,ground-.05,0,.05,top(0,0)-ground+.06,shade(CANV,.62),10,.006);b.post(0,top(0,0),0,.22,.035,shade(CANV,.5),14,.01);return b}
