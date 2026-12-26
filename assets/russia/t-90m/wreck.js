// The T-90M after a battle. Damaged: it still drives and shoots. Destroyed: burnt out where it stood.
// On the real tank the ammunition lies in a ring on the floor under the turret, with nothing between it and the crew. When it
// burns, the pressure throws the whole turret off. So here it lies on its roof beside the hull, and the ring is an open hole.
import * as THREE from 'three';
import {MAT,PAINT} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {Surfaced as Builder,on,ARMOUR} from '../../../core/surface.js';
import {build,link,meta} from './unit.js';
import {bend,burn,carve,finer,heap,placed,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
const {max,min,hypot,abs,sin,cos,PI}=Math,GRN=on(PAINT.russia.main,ARMOUR),GRN2=PAINT.russia.dark,{steel:STEEL,fitting:DARK,hole:HOLE,rubber:RUB}=MAT;
const shape=f=>{const b=new Builder();f(b);return b.geometry()};
const ball=(x,y,z,cx,cy,cz,r)=>hypot(x-cx,y-cy,z-cz)-r;
// a struck spot: a ragged crater of bare, melted steel
const crater=(b,x,y,z,ry,r,seed,rx=0)=>{const R=dice(seed);b.at(x,y,z,rx,ry,0);b.lathe([[-.05,0],[-.045,r*.35],[.0,r*.62],[.030,r*.80],[.012,r*1.15],[.0,r*1.35]],15,STEEL,[HOLE,DARK,STEEL,STEEL,DARK]);
  for(let i=0;i<9;i++){const a=i*.7+R(),d=r*(1.3+R()*1.6);b.at(.004,cos(a)*d,sin(a)*d,a).box(0,0,0,.008,.012+R()*.03,.01+R()*.02,.002,STEEL).pop()}b.pop()};
const RING=.2; // where the middle of the turret ring is

export const VERSIONS={
  'Damaged'(){const u=build(),[H]=u.root.children,T=u.turret.children[0];
    // the right side took a rocket: the armour blocks at the front went off, as they should, and the rubber skirt behind them is torn.
    // The front mudguard is folded up and the slats beside the engine are bent
    let g=finer(H.geometry,(x,y,z,m)=>z>1.70&&y<1.5&&x>.05&&x<2.9?.6:z>1.70&&x<-1.05?.36:x>2.75&&z>1.0&&y>.5?.34:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.35)*.5;if(z>1.757)return x>.80&&x<2.70&&y<1.35?max(.80-x,x-2.045-(y>.98?.62:0),y<.6?1:-1):9;if(z>1.712&&y<1.2)return max(abs(x-1.45)-.42,abs(y-.86)-.20)+n;return 9},.12);
    g=bend(g,(x,y,z)=>{const f=step(2.80,3.40,x)*step(.95,1.25,z),k=f*(.26+.22*noise(x,y,z,.35)),s=z>1.70&&x<-1.10?step(-1.1,-1.7,x)*step(-3.2,-2.5,x)*step(.55,.9,y)*.22*noise(x,y,z,.6):0;
      return[x-k*.5,y+k*.80-s*.4,z+f*.10*(noise(x,y,z,.3)-.5)+s]});
    H.geometry=burn(joined([g,shape(b=>crater(b,1.46,.99,1.665,-PI/2,.06,4))]),(x,y,z)=>max(step(1.6,.3,hypot((x-1.45)*.8,(y-1.0)*1.1)+(rough(x,y,z,.7)-.5)*1.0)*step(.9,1.5,z)*.75,step(1.5,.3,hypot(x+2.3,z-.3)+(rough(x,y,z,.6)-.5))*step(1.3,1.38,y)*.75));
    // the turret: blocks are gone from the right cheek, the bags on the back are burnt, both aerials are short stumps
    g=finer(T.geometry,(x,y,z)=>x>.35&&z>.4&&y<2.4?.45:x<-1.3&&y>2.1?.6:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.35)*.4;if(y>2.60&&x<-1.10)return(z>0?2.95:3.45)-y;const d=(x-.6)*.735+(z-1.5)*.778; // how far in front of the plate below
      return x>.45&&z>.62&&z<1.34&&y>1.80&&y<2.24?hypot((x-.98)*1.1,z-1.0,(y-1.98)*.9)-.34+n:9},.11);
    T.geometry=joined([burn(g,(x,y,z)=>max(step(1.25,.2,hypot(x-.85,y-1.98,z-.95)+(rough(x,y,z,.35)-.5)*.6)*.85,step(-1.0,-1.6,x+(rough(x,y,z,.5)-.5)*.9)*step(1.8,2.15,y+(rough(z,y,x,.6)-.5)*.5)*.9)),shape(b=>{crater(b,.90,1.98,.93,-.80,.075,3);crater(b,-.45,1.92,-1.265,PI/2,.05,8)})]);
    // a rubber skirt panel hanging down, and an armour block on its last bolt
    const loose=new THREE.Mesh(burn(shape(b=>{b.at(2.15,1.16,1.80,.16,.04,-.38);b.at(0,-.32,0);scrap(b,0,0,0,.60,.62,RUB,dice(12),PI/2,0,0,.18);b.pop();b.pop();b.at(.98,1.02,1.88,.32,.05,-.30).box(0,0,0,.58,.33,.12,.014,GRN).box(.18,.0,.066,.03,.03,.012,.003,GRN2).pop();for(const[p,q]of[[[1.12,1.365,1.75],[1.20,1.10,1.86]],[[1.98,1.365,1.75],[1.93,1.12,1.79]],[[2.45,1.365,1.75],[2.40,1.02,1.80]]])b.bar(p,q,.010,STEEL)}),(x,y,z)=>.12+.4*rough(x,y,z,.4)),coatMat(meta));loose.name='loose_skirt';loose.castShadow=loose.receiveShadow=true;loose.material.side=THREE.DoubleSide;u.root.add(loose);
    return u},

  'Destroyed'(){const u=build(),[H]=u.root.children,T=u.turret.children[0],G=u.gun.children[0],mat=scorched(),hot=(a,b=1)=>(x,y,z)=>min(1,a+b*(rough(x,y,z,1.3)-.25));
    const gone=[];u.root.traverse(m=>{if(m.isMesh&&m.material.map)gone.push(m)});gone.forEach(m=>m.removeFromParent());
    // hull: the ring is a torn hole, the driver's hatch is off, the armour blocks are half gone, the engine deck has sunk in
    let g=finer(H.geometry,(x,y,z)=>y>1.2&&hypot(x-RING,z)<1.9?.25:abs(z)>1.70&&y<1.5?.45:x<-1.3&&y>1.35&&abs(z)<1.1?.35:x>2.7&&abs(z)>1?.25:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.45)*.6;let k=9;
      if(y>1.02)k=max(hypot(x-RING,z)-1.02+n*.35,1.05-y);
      if(y>1.375&&hypot(x-1.70,z)<.36)k=min(k,hypot(x-1.70,z)-.27);
      if(abs(z)>1.757)k=min(k,z>0?min(max(x-.80,-1.13-x)+n,9):max(x-1.43,.17-x));
      else if(abs(z)>1.712)k=min(k,(z>0?abs(x-.2)-1.0:abs(x-1.6)-.7)+n);
      return k},.10);
    g=bend(g,(x,y,z)=>{const r=hypot(x-RING,z),up=y>1.25&&abs(z)<1.75?step(1.75,1.0,r):0,d=x<-1.35&&y>1.34&&abs(z)<1.05?step(1.0,.3,hypot((x+2.3)*.8,z)):0,f=step(2.7,3.4,x)*step(1.0,1.3,abs(z)),n=noise(x,y,z,.45),w=abs(z)>1.70&&y<1.45?step(1.35,.62,y)*(.03+.22*noise(x*.8,0,z>0?3:8,1.0)):0;
      return[x-f*.12*n,y+up*(.05+.20*torn(x,2,z,.5)+.07)-d*.22*(.5+n)-f*(z>0?.26:-.12)*n,z+Math.sign(z)*w]});
    g=joined([g,shape(b=>{const R=dice(5);
      // inside: the floor with what is left of the ammunition ring, and a torn piece of the ring itself
      b.box(RING,.62,0,2.6,.05,2.04,.01,CHAR);for(let i=0;i<22;i++){const a=i/22*2*PI+R()*.1,r=.72+R()*.08;if(R()<.3)continue;b.at(RING+cos(a)*r,.76+R()*.06,sin(a)*r,R()*.5,-a+(R()-.5)*.6,PI/2+(R()-.5)*.5).cyl(-.26,.26,.062,R()<.4?SOOTY:BURNT,10,.01).pop()}
      for(let i=0;i<7;i++)b.bar([RING-.8+R()*1.6,.70,-.7+R()*1.4],[RING-.8+R()*1.6,1.05+R()*.2,-.7+R()*1.4],.022,BURNT);
      for(let i=0;i<10;i++)lump(b,RING-.7+R()*1.4,.72,-.7+R()*1.4,.16,SOOTY,R);
      for(let i=0;i<46;i++){const a=i/46*2*PI;if(a>.7&&a<2.1)continue;b.at(RING+cos(a)*1.10,1.47+.02*sin(a*3),sin(a)*1.10,0,-a,0).box(0,0,0,.05,.05,.13,.006,BURNT).pop()}
      crater(b,1.35,1.0,1.725,-PI/2,.10,21)})]);
    H.geometry=burn(g,(x,y,z)=>min(1,.66+.35*step(2.2,.9,hypot(x-RING,z))+.75*(rough(x,y,z,1.3)-.3)));
    // the turret lies on its roof: what stood up there is crushed or gone. Its underside is a ring with torn hoists hanging out
    g=finer(T.geometry,(x,y,z)=>x>0&&y<2.3?.4:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.4)*.6;let k=2.47+n*.3-y;if(x<-1.30&&y>2.16)k=min(k,2.24+n*.3-y);if(y>2.24&&x>-1.0&&x<.4&&z>.1)k=min(k,2.36-y);
      if(z>.7&&x<-1.3)k=min(k,ball(x,y,z,-2.3,1.9,1.0,.55)+n);if(x>.3&&z<-.4)k=min(k,ball(x,y,z,1.0,2.0,-1.0,.40)+n);return k},.09);
    g=bend(g,(x,y,z)=>{const c=step(2.18,2.5,y);return[x,y-c*.12*noise(x,1,z,.5),z]});
    g=joined([g,shape(b=>{const R=dice(9);b.at(0,0,0,0,0,PI/2).lathe([[1.44,0],[1.44,.80],[1.36,.83],[1.36,1.02],[1.49,1.04]],48,CHAR).pop();
      for(let i=0;i<40;i++){const a=i/40*2*PI;b.at(cos(a)*.95,1.35,sin(a)*.95,0,-a,0).box(0,0,0,.10,.05,.10,.008,BURNT).pop()}
      for(let i=0;i<5;i++){const a=R()*6,r=.4*R();b.bar([cos(a)*r,1.46,sin(a)*r],[cos(a)*r+(R()-.5)*.5,1.02-R()*.25,sin(a)*r+(R()-.5)*.5],.026,BURNT)}
      for(const s of[-1,1])b.box(.05,1.22,s*.42,.34,.34,.05,.01,BURNT);b.box(.02,1.06,0,.30,.05,.80,.01,SOOTY);
      crater(b,.80,2.02,-1.04,.80,.10,31)})]);
    T.geometry=burn(g,(x,y,z)=>min(1,.66+.25*step(1.75,1.4,y)+.7*(rough(x,y,z,1.1)-.3)));
    G.geometry=burn(G.geometry,(x,y,z)=>.86-.22*step(1.5,4.4,x)+.5*(rough(x,y,z,.8)-.45));
    // running gear: the left track has come off, and that side has sunk onto the ground
    const lean=-.045,ZC=u.running.z,body=new THREE.Group();body.name='hull';for(const c of[...u.root.children])if(c!==u.turret)body.add(c);u.root.add(body);
    const wheel=burn(u.running.wheels[0].node.children[0].geometry,(x,y,z)=>.9);
    for(const w of u.running.wheels){const m=w.node.children[0];if(m.name.startsWith('road'))m.geometry=wheel;else m.geometry=burnt(m.geometry);if(w.side==='left'&&w.node.name.startsWith('road')){w.node.position.y+=.045+.05*noise(w.node.position.x*3,1,1,1);w.node.rotation.x=.05*(noise(w.node.position.x*5,4,2,1)-.5)}}
    [...body.children].filter(o=>['road_wheel_1_left','road_wheel_5_left','track_left'].includes(o.name)).forEach(o=>body.remove(o));
    for(const t of u.running.tracks)t.node.geometry=burnt(t.node.geometry);
    body.rotation.x=lean;body.position.y=ZC*sin(lean);body.rotation.z=-.006;
    // where the turret came down: on its roof, leaning against the left side, with the gun in the dirt
    u.turret.position.set(-1.0,2.52,-2.37);u.turret.rotation.set(PI+.36,.10,.02,'YXZ');u.gun.rotation.z=.06;
    const mess=new THREE.Mesh(burn(shape(b=>{const R=dice(17);let x=3.6,z=-1.70,a=-PI*.97;for(let i=0;i<20;i++){const lift=.055+.10*max(0,sin(i*.42))**6;b.at(x,lift,z,0,a,0);b.at(0,0,0,(R()-.5)*.10,0,(R()-.5)*.12);link(b);b.pop();b.pop();x+=cos(a)*.166;z-=sin(a)*.166;a-=.055*sin(i*.19)}
      // armour blocks, skirts and scraps thrown about
      for(let i=0;i<9;i++){const t=R()*2*PI;b.at(cos(t)*(3.0+R()*1.8),.07,2.4+R()*1.6-(i>5?.4:0),R()*.2,R()*3,R()*.15).box(0,0,0,.58,.12,.33,.014,i%3?GRN:BURNT).pop()}
      scrap(b,1.4,.14,3.0,.95,.60,RUB,R,.10,.5,.05,.18);scrap(b,-3.9,.12,1.75,.80,.66,GRN2,R,-.08,1.1,.08,.18);scrap(b,3.9,.10,.9,.75,.85,GRN2,R,.05,.2,.10,.12);
      for(let i=0;i<46;i++){const t=R()*2*PI,d=1.0+R()*1.5,s=.05+R()*.12,X=cos(t)*(3.3+d*.6),Z=sin(t)*(1.5+d);R()<.5?lump(b,X,s*.25,Z,s*1.5,SOOTY,R):scrap(b,X,.04+s*.2,Z,s*2.6,s*1.8,BURNT,R,R()*.4,R()*6,R()*.4,.3)}
      b.post(2.55,.03,2.75,.33,.05,GRN2,28,.012)}),(x,y,z)=>.55+.6*(rough(x,y,z,.8)-.4)),mat);
    mess.name='debris';mess.castShadow=mess.receiveShadow=true;u.root.add(mess);
    const off=new THREE.Mesh(placed(wheel,0,0,0).translate(0,-.462,-ZC),mat);off.name='lost_wheel';off.position.set(4.3,.17,2.0);off.rotation.set(-PI/2+.14,0,.3);off.castShadow=off.receiveShadow=true;u.root.add(off);
    const ash=new THREE.Mesh(shape(b=>heap(b,-4.9,4.4,-3.4,3.0,.0,(x,z)=>{const d=hypot(x/4.2,z/2.6)+(rough(x,3,z,1.4)-.5)*.75;return .055*step(1.0,.55,d)},{...SOOTY,c:[.040,.033,.027]},.28)),mat);ash.name='ash';ash.receiveShadow=true;u.root.add(ash);
    u.root.traverse(o=>{if(o.isMesh)o.material=mat});
    // it no longer turns with its tank, so the battle may draw it as one piece with the hull
    return{...u,turret:null,gun:null,still:true}}
};
// one burnt copy of each shape, so equal parts still share it
const done=new WeakMap();const burnt=g=>{let o=done.get(g);if(!o){o=burn(g,(x,y,z)=>.86+.3*(rough(x,y,z,.6)-.5));done.set(g,o)}return o};
// torn sheet is thin, so its back is drawn too. A burnt-out hull is too dark for its old coat of road dust
const scorched=()=>{const dust=.35,m=coatMat({...meta,dust});m.userData.dust=dust;m.side=THREE.DoubleSide;return m};
