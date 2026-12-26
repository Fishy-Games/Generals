// Pieces for walls, gates and tank traps. Everything here is cheap, because a base uses dozens of each.
// A piece that joins others is centred on its own origin and runs along z. Its outside faces +x, and its foot goes into the ground.
// Its end faces lie exactly on z = +length/2 and -length/2, so two pieces side by side touch and never overlap.
import * as THREE from 'three';
import {MAT} from './parts.js';
import * as K from './base.js';
import {on,SOIL} from './surface.js';
const {PI,sin,cos,abs,sign,sqrt}=Math,{shade,dice}=K,{fitting:DARK,steel:STEEL,headLight:WHT}=MAT;
export const WIRE=shade(WHT,.36,{r:.6,m:.4}),DEEP=-.45;

// ---------- sandbags: 48 triangles each. Every other row sticks out half a bag at +z and is half a bag short at -z, so pieces lock together
const ball=new THREE.SphereGeometry(1,8,4);
export function bag(b,x,y,z,a,mat,R,[l,h,w]=[.53,.175,.36]){const g=ball.clone(),p=g.attributes.position,q=(v,e)=>sign(v)*abs(v)**e,s=R()*9;
  for(let i=0;i<p.count;i++){const X=q(p.getX(i),.5),Y=q(p.getY(i),.6),Z=q(p.getZ(i),.5),k=1+.05*sin(X*5+s+Z*3)*(1-abs(Y));p.setXYZ(i,X*l/2*k,Y*h/2-.012*X*X,Z*w/2*k)}
  g.computeVertexNormals();b.at(x,y,z,(R()-.5)*.09,a+(R()-.5)*.13,(R()-.5)*.05).geo(g,mat).pop()}
export function sandbagLine(b,{L=4,rows=8,mat=K.SANDBAG,seed=1,soil=K.EARTH}={}){const R=dice(seed*577),n=L/.5;
  for(let r=0;r<rows;r++)for(const s of r<3?[-1,1]:[0])for(let i=0;i<n;i++)bag(b,s*.165+(r<3?0:(R()-.5)*.03),.07+r*.135,-L/2+.25+i*.5+(r%2?.25:0),PI/2,shade(mat,.80+R()*.36),R);
  b.box(0,DEEP/2+.015,0,.74,-DEEP+.03,L,.01,soil);return b}

// ---------- a trench: a bank in front and a lower one behind, held up by planks, with duckboards between them. The ground can't be dug
// into, so it stands on it. front, back: the banks. logs: round timber instead of planks
// [metres from the middle, height], from the inside out. core/game/trench-view.js lets people and vehicles climb over them
export const FRONT=[[.74,.05],[.8,1.02],[1.15,1.02],[2,0]],BACK=[[.74,.05],[.8,.72],[1.05,.72],[1.8,0]];
export function trench(b,{L=4,front=FRONT,back=BACK,soil,wood,cloth,logs=false,seed=1}){const R=dice(seed*733),n=8,m=5;
  for(const[s,B]of[[1,front],[-1,back]]){const[[x0],[x1,h],[x2],[x3]]=B,rough=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>i%n&&j%m?(R()-.5)*.16:0));
    // the outer slope and the top, uneven but straight at both ends, so that pieces join up
    K.surface(b,(u,v)=>{const i=Math.round(u*n),j=Math.round(v*m),x=v<.2?x1+(x2-x1)*v/.2:x2+(x3+.06-x2)*(v-.2)/.8,y=v<.2?h:h*(1-(v-.2)/.8)**1.15-(v===1?.12:0);return[s*(x+rough[i][j]*.5),y+rough[i][j],(s>0?u-.5:.5-u)*L]},n,m,soil,false,1);
    // what holds it up, and the two ends of the bank
    if(logs)for(let k=0;k<6;k++)b.bar([s*(x0+.03),.09+k*(h-.05)/6,-L/2],[s*(x0+.03),.09+k*(h-.05)/6,L/2],.085,shade(wood,.8+R()*.35),7);
    else for(let k=0;k<5;k++)b.box(s*(x0+.03),.1+k*(h-.02)/5,0,.05,(h-.02)/5-.015,L,.006,shade(wood,.8+R()*.35));
    for(const z of[-1.5,-.5,.5,1.5])b.box(s*(x0-.03),(h+.1)/2-.1,z,.08,h+.3,.09,.008,shade(wood,.75));
    for(const e of[-1,1]){const P=[[x0,-.1],[x1,h],[x2,h],[x3,-.1]].map(([x,y])=>[s*x,y]);b.loft(P.map(([x,y])=>[x,y,e*L/2]),P.map(([x,y])=>[x,y,e*(L/2-.02)]),.001,shade(soil,.85))}}
  // sandbags along the front edge, two rows deep and staggered
  const[,[x1,h]]=front;for(let i=0;i<8;i++){const z=-L/2+.25+i*.5;bag(b,x1+.13,h+.06,z,PI/2,shade(cloth,.8+R()*.36),R);if(i%4!==2)bag(b,x1+.13,h+.2,z+(i<7?.25:0),PI/2,shade(cloth,.8+R()*.36),R)}
  // mud, and boards to walk on
  b.box(0,DEEP/2+.01,0,1.5,.02-DEEP,L,.001,shade(soil,.5));for(const s of[-1,1])b.box(s*.3,.035,0,.07,.04,L,.004,shade(wood,.6));
  for(let i=0;i<16;i++)b.box((R()-.5)*.05,.07,-L/2+.125+i*.25,.8+R()*.08,.03,.17,.005,shade(wood,.75+R()*.4));return b}

// ---------- wire. A coil of barbed wire along z, a whole number of turns long, so coils carry on from piece to piece
export function coil(b,z0,z1,y,r,turns,{x=0,n=10,t=.0075,mat=WIRE}={}){const N=turns*n,p=i=>[x+sin(i/n*2*PI)*r,y+cos(i/n*2*PI)*r,z0+(z1-z0)*i/N];for(let i=0;i<N;i++)b.bar(p(i),p(i+1),t,mat,3);return b}
// bare earth: the soil sheet, and less dust on it, which would lie there in blotches
export const dug=m=>on({...m,r:.92},SOIL);
// the strip of bare earth that barbed wire is laid on: it shows from far off where the line runs
export const bed=(b,{L=4,w=2.1,mat=dug(shade(K.EARTH,.42))}={})=>b.box(0,DEEP/2+.02,0,w,.04-DEEP,L,.001,mat);
// barbs along a coil: short wires that stick out of it, every so many steps of the coil
export function barbs(b,z0,z1,y,r,turns,{x=0,step=.4,mat=WIRE}={}){const N=Math.round(turns/step);for(let i=0;i<N;i++){const k=i*step,a=k*2*PI,c=[x+sin(a)*r,y+cos(a)*r,z0+(z1-z0)*k/turns],s=i%2?1:-1;
    b.bar([c[0]-cos(a)*.05,c[1]+sin(a)*.05*s,c[2]-.04],[c[0]+cos(a)*.05,c[1]-sin(a)*.05*s,c[2]+.04],.009,mat,3)}return b}
export const strand=(b,a,c,mat=WIRE,t=.007)=>b.bar(a,c,t,mat,3);
// lifting loop cast into concrete, 48 triangles
export const loop=(b,x,y,z,r=.07,ry=0)=>{b.at(x,y,z,0,ry,0);for(let i=0;i<4;i++){const q=k=>[cos(k*PI/4)*r,sin(k*PI/4)*r*1.2-.02,0];b.bar(q(i),q(i+1),.012,STEEL,5)}b.pop();return b};

// ---------- earth-filled wire baskets, tiers high, exactly L long
export function earthWall(b,{L=4,cells=4,h=1.37,d=1.06,tiers=2,cloth,fill,seed=1}={}){const R=dice(seed*977),c=L/cells;
  for(let t=0;t<tiers;t++)for(let i=0;i<cells;i++){const z=-L/2+(i+.5)*c,tone=shade(cloth,.86+R()*.26),k=.06+R()*.05,ph=R()*6,y0=t*h;
    for(const s of[-1,1]){K.surface(b,(u,v)=>[s*(d/2-.06+k*sin(PI*u)**.7*sin(PI*Math.min(1,v*1.1+.06))*(1+.2*sin(v*15+ph+u*5))),y0+v*h,z+(s>0?.5-u:u-.5)*c],5,5,tone);
      const q=s*(d/2+.035);for(let j=0;j<7;j++)b.bar([q,y0,z+(j/7-.5)*c],[q,y0+h,z+(j/7-.5)*c],j?.006:.013,WIRE,3);for(let j=0;j<9;j++)b.bar([q,y0+(j+.5)*h/9,z-c/2],[q,y0+(j+.5)*h/9,z+c/2],.006,WIRE,3)}
    if(t===tiers-1)K.surface(b,(u,v)=>[(u-.5)*(d-.06),y0+h-.07+.11*sin(PI*u)*(.7+.3*sin(v*PI*2+ph)*sin(PI*v)),z+(.5-v)*c],5,4,shade(fill,.9+R()*.2))}
  for(const s of[-1,1])K.surface(b,(u,v)=>[(s>0?u-.5:.5-u)*(d-.12),v*h*tiers-(v===1?.07:0),s*L/2],1,2,cloth);
  // wire over the two ends. Next to another piece it is buried in the earth
  for(const s of[-1,1]){const q=s*(L/2+.002),H=h*tiers;for(let j=0;j<7;j++)b.bar([(j/6-.5)*(d-.02),0,q],[(j/6-.5)*(d-.02),H,q],j%6?.006:.013,WIRE,3);for(let j=0;j<9*tiers;j++)b.bar([-d/2+.02,(j+.5)*h/9,q],[d/2-.02,(j+.5)*h/9,q],.006,WIRE,3)}
  b.box(0,DEEP/2+.01,0,d+.04,-DEEP+.02,L,.01,fill);return b}

// ---------- steel plates bolted to the outside of a wall, side by side from z0 to z1. x: the face they lie on
export function plates(b,{x,y0,y1,z0,z1,n=3,mat,edge=mat}){const w=(z1-z0)/n;for(let i=0;i<n;i++){const z=z0+(i+.5)*w;b.box(x+.012,(y0+y1)/2,z,.028,y1-y0,w-.035,.005,i%2?edge:mat);
    K.heads(b,[-1,1].flatMap(s=>[y0+.12,(y0+y1)/2,y1-.12].map(y=>[x+.026,y,z+s*(w/2-.11)])),STEEL,.026,.018)}return b}

// ---------- steel tank stoppers: three beams at right angles, standing on three ends
// kind 'I': rolled I-beams 201 x 165 mm. kind 'L': steel angle 140 x 140 x 13 mm
export function hedgehog(b,{kind='I',L=1.8,mat,end=mat}={}){const f=sqrt(2/3),dir=k=>new THREE.Vector3(f*cos(k*2*PI/3),1/sqrt(3),f*sin(k*2*PI/3)),H=L/2/sqrt(3)+.03;
  for(let k=0;k<3;k++){const m=new THREE.Matrix4().makeBasis(dir(k),dir(k+1),dir(k+2));if(m.determinant()<0)m.makeBasis(dir(k),dir(k+1),dir(k+2).negate());m.setPosition(0,H,0);b.push(m);
    if(kind==='I'){b.box(0,0,0,L,.182,.012,.002,mat);for(const s of[-1,1])b.box(0,s*.0945,0,L,.013,.165,.004,mat);b.box(-L/2+.004,0,0,.022,.27,.27,.004,end);
      b.loft([[.10,.10,-.011],[.34,.10,-.011],[.10,.34,-.011]],[[.10,.10,.011],[.34,.10,.011],[.10,.34,.011]],.003,end)}
    else{const g=m.determinant()<0?1:1;b.box(0,.07,.0225*g,L,.14,.013,.003,mat);b.box(0,.0065,.086*g,L,.013,.14,.003,mat);
      for(const x of[.09,.20])b.at(x,.075,.029,0,-PI/2,0).cyl(0,.022,.021,STEEL,6,.004).pop()}
    b.pop()}
  return b}
export {DARK,STEEL};
