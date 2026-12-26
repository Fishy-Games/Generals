// The Abrams after a battle. Damaged: it still drives and shoots. Destroyed: burnt out where it stood.
// On the real tank the ammunition sits behind blow-out panels in the back of the turret. When it burns, the fire goes up through
// the roof, so the turret stays on. It is only jolted out of its ring here.
import * as THREE from 'three';
import {MAT,PAINT} from '../../../core/parts.js';
import {coatMat} from '../../../core/coat.js';
import {Surfaced as Builder,on,ARMOUR} from '../../../core/surface.js';
import {build,link,meta} from './unit.js';
import {bend,burn,carve,finer,heap,placed,joined,lump,scrap,noise,rough,torn,step,dice,shade,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
const {max,min,hypot,abs,sin,cos,PI}=Math,TAN=on(PAINT.usa.main,ARMOUR),TAN2=PAINT.usa.dark,{steel:STEEL,fitting:DARK,hole:HOLE,rubber:RUB}=MAT;
const shape=f=>{const b=new Builder();f(b);return b.geometry()};
const ball=(x,y,z,cx,cy,cz,r)=>hypot(x-cx,y-cy,z-cz)-r;
// a struck spot: a ragged crater of bare, melted steel
const crater=(b,x,y,z,ry,r,seed,rx=0)=>{const R=dice(seed);b.at(x,y,z,rx,ry,0);b.lathe([[-.05,0],[-.045,r*.35],[.0,r*.62],[.030,r*.80],[.012,r*1.15],[.0,r*1.35]],15,STEEL,[HOLE,DARK,STEEL,STEEL,DARK]);
  for(let i=0;i<9;i++){const a=i*.7+R(),d=r*(1.3+R()*1.6);b.at(.004,cos(a)*d,sin(a)*d,a).box(0,0,0,.008,.012+R()*.03,.01+R()*.02,.002,STEEL).pop()}b.pop()};

export const VERSIONS={
  'Damaged'(){const u=build(),[H]=u.root.children,T=u.turret.children[0];
    // the right side took a rocket: two skirt panels are gone, the one behind them is torn, the front mudguard is folded up
    let g=finer(H.geometry,(x,y,z,m)=>m>.3&&z>1.72&&y<1.4&&x>-1.05&&x<-.13?.3:m>.2&&x>2.7&&z>1.0&&y>.6?.2:9);
    g=carve(g,(x,y,z)=>{if(z<1.752)return 9;const n=torn(x,y,z,.35)*.55;return max(x-1.60,-(x+.13),y-1.36)+(x<.1?n:n*.12)},.10);
    g=bend(g,(x,y,z)=>{const f=step(3.25,3.95,x)*step(.95,1.25,z)*step(1.45,1.25,z*0+y);const k=f*(.30+.22*noise(x,y,z,.35)),p=z>1.6?step(1.7,.2,abs(x+.45))*step(1.4,.7,y)*.10*step(-1.1,-.2,x):0;return[x-k*.55,y+k*.85,z+f*.10*(noise(x,y,z,.3)-.5)+p]});
    H.geometry=burn(g,(x,y,z)=>max(step(1.7,.35,hypot((x-.72)*.75,(y-1.05)*1.1)+(rough(x,y,z,.7)-.5)*1.1)*step(.9,1.5,z)*.72,step(1.2,.2,hypot(x+2.9,z+.5)+(rough(x,y,z,.6)-.5))*step(1.3,1.6,y)*.6));
    // the turret: the rack is torn open and its kit burnt, a cheek is gouged, both aerials are short stumps
    g=finer(T.geometry,(x,y,z)=>x<-2.45&&y<2.7&&z>.1?.25:x>.4&&z>.4&&y<2.4?.35:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.4)*.6;return min(y>2.66&&x<-2?-(y-(z>0?2.95:3.6)):9,x<-2.36?ball(x,y,z,-3.0,2.35,.95,.55)+n:9)},.09);
    g=bend(g,(x,y,z)=>{const k=x<-2.4?step(-.2,.9,z)*step(-2.4,-3,x):0;return[x+k*.22*(1+noise(x,y,z,.3)),y-k*.20*noise(z,x,y,.4),z-k*.15]});
    T.geometry=joined([burn(g,(x,y,z)=>max(step(-2.0,-2.55,x+(rough(x,y,z,.5)-.5)*.7-(z<-.5?.6:0))*.8,step(.75,.15,hypot(x-1.0,y-1.98,z-1.12)+(rough(x,y,z,.3)-.5)*.4)*.7)),shape(b=>{crater(b,1.13,1.98,1.045,-.92,.085,3);crater(b,.42,2.02,1.52,-1.55,.055,8)})]);
    // a skirt panel hanging by one bolt, and wheels that lost their dust and paint on that side
    const loose=new THREE.Mesh(burn(shape(b=>{b.at(1.30,1.30,1.80,.20,.05,-.42);b.at(0,-.36,0);scrap(b,0,0,0,.72,.74,TAN,dice(12),PI/2,0,0,.16);b.box(-.30,.33,.0,.10,.09,.05,.008,TAN2);b.pop();b.pop()}),(x,y,z)=>.18+.4*rough(x,y,z,.4)),H.material);loose.name='loose_skirt';loose.castShadow=loose.receiveShadow=true;loose.material=coatMat(meta);loose.material.side=THREE.DoubleSide;u.root.add(loose);
    for(const m of u.root.children.filter(o=>o.material?.map&&o.position.z>0&&o.position.x>0))u.root.remove(m); // the chevron went with its panel
    return u},

  'Destroyed'(){const u=build(),[H]=u.root.children,T=u.turret.children[0],G=u.gun.children[0],mat=scorched(),hot=(a,b=1)=>(x,y,z)=>min(1,a+b*(rough(x,y,z,1.3)-.25));
    for(const o of[u.root,u.turret,u.gun])o.traverse(m=>{if(m.isMesh&&m.material.map)m.visible=false});const gone=[];u.root.traverse(m=>{if(m.isMesh&&!m.visible)gone.push(m)});gone.forEach(m=>m.removeFromParent());
    // hull: the skirts are half gone, the engine deck has burst, the hatch is off
    let g=finer(H.geometry,(x,y,z)=>abs(z)>1.72&&y<1.44?.5:x<-2&&y>1.4&&abs(z)<1.1?.35:x>3.3&&abs(z)>1?.25:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.5)*.7;let k=9;
      if(abs(z)>1.752)k=z>0?max(x<-.9?9:-9,min(x-1.63,9),y-1.37,-.12-y+.9+n*2+(x-1.6)*.0):min(max(x+1.0,-(x+1.93),y-1.38),9);
      if(x<-1.45&&y>1.44&&abs(z)<1.7)k=min(k,ball(x,y*1.6,z*.62,-2.75,2.45,.15,.72)+n);
      return k},.10);
    g=bend(g,(x,y,z)=>{const d=x<-1.4&&y>1.4?step(1.7,.6,hypot(x+2.75,z-.2)):0,f=step(3.3,3.95,x)*step(1.0,1.3,abs(z)),n=noise(x,y,z,.45);
      const w=abs(z)>1.70&&y<1.45?step(1.35,.65,y)*(.04+.22*noise(x*.8,0,z>0?3:8,1.0)):0;return[x-f*.12*n,y+d*.24*n-f*(z>0?.28:-.10)*n,z+Math.sign(z)*w]});
    g=joined([g,shape(b=>{b.box(-2.75,1.18,.2,1.5,.05,1.7,.01,CHAR);const R=dice(5);for(let i=0;i<9;i++)b.at(-3.3+R()*1.1,1.30+R()*.12,-.45+R()*1.3,R(),R()*3,R()).box(0,0,0,.35+R()*.3,.09,.12,.02,SOOTY).pop();for(let i=0;i<5;i++)b.bar([-3.3+R()*1.1,1.25,-.4+R()],[-3.2+R()*1.2,1.62,-.4+R()*1.2],.025,BURNT)
      ;crater(b,2.2,1.05,1.735,-PI/2,.10,21)})]);
    H.geometry=burn(g,hot(.72,.75));H.material=mat;
    // the turret is jolted out of its ring. Its roof is open where the ammunition went up, and the kit has burnt off the rack
    g=finer(T.geometry,(x,y,z)=>x<-1.1&&x>-2.4&&y>2.1&&abs(z)<1.45?.35:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.4)*.6;let k=9;if(y>2.385&&x<-1.2&&x>-2.24&&abs(z)<1.3)k=-1;if(y>2.2&&x<-1.15&&x>-2.36&&abs(z)<1.38)k=min(k,max(abs(x+1.73)-.50,abs(abs(z)-.68)-.52)+n*.4);
      if(x<-2.40&&y>1.93)k=min(k,abs(y-2.10)<.05&&abs(x+3.05)<.06?9:2.02+n*1.2-y+(z<-.4?.35:0));if(y>2.65)k=min(k,x<-1.9?-1:9);if(abs(z)>1.40&&x<-1.42)k=min(k,ball(x,y,z,-1.9,2.15,1.6,.75)+n);return k},.09);
    g=bend(g,(x,y,z)=>{const d=y>2.2&&x<-.9?step(1.35,.55,hypot((x+1.73)*1.3,abs(z)-.68)):0;return[x,y+d*(torn(x,1,z,.35)*.14+.04),z+Math.sign(z)*step(1.0,1.4,abs(z))*step(2.0,2.4,y)*step(.9,.1,abs(x+1.73))*.16]});
    g=joined([g,shape(b=>{const R=dice(9);for(const z of[-.68,.68]){b.box(-1.73,1.92,z,.95,.03,.98,.005,CHAR);for(let i=0;i<6;i++)b.at(-2.05+R()*.65,2.0,z-.35+R()*.7,R()*.4,R()*3,R()*.5).cyl(-.25,.25,.06,BURNT,10,.01).pop()}
      for(let i=0;i<8;i++)lump(b,-2.72+(R()-.5)*.4,1.96,-1.1+i*.31,.17,SOOTY,R);crater(b,1.02,2.02,-1.22,.93,.12,31);
      // the commander's hatch thrown open
      b.at(-.60,2.72,.62,0,.2,1.25).post(0,-.03,0,.33,.06,TAN2,28,.014).pop()})]);
    T.geometry=burn(g,(x,y,z)=>min(1,.62+.40*step(.4,-1.6,x)+.6*(rough(x,y,z,1.1)-.3)));T.material=mat;
    G.geometry=burn(G.geometry,(x,y,z)=>.88-.22*step(1.5,4.4,x)+.5*(rough(x,y,z,.8)-.45));
    u.gun.rotation.z=-.165;u.turret.rotation.set(.055,.50,-.050,'YXZ');u.turret.position.set(-.06,.135,.10);
    // running gear: the right track has come off. Two of its wheels are gone and that side has sunk onto the ground
    const down=.10,lean=.052,ZC=u.running.z,body=new THREE.Group();body.name='hull';for(const c of[...u.root.children])body.add(c);u.root.add(body);
    const wheel=burn(u.running.wheels[0].node.children[0].geometry,(x,y,z)=>.9);
    for(const w of u.running.wheels){const m=w.node.children[0];if(m.name.startsWith('road'))m.geometry=wheel;else m.geometry=burnt(m.geometry);if(w.side==='right'&&w.node.name.startsWith('road')){w.node.position.y+=.045+.05*noise(w.node.position.x*3,1,1,1);w.node.rotation.x=.05*(noise(w.node.position.x*5,4,2,1)-.5)}}
    const lost=[...body.children].filter(o=>['road_wheel_2_right','road_wheel_6_right','track_right'].includes(o.name));lost.forEach(o=>body.remove(o));
    u.root.traverse(o=>{if(o.isMesh)o.material=mat});for(const t of u.running.tracks){const g=burnt(t.node.geometry);t.node.geometry=g}
    body.rotation.x=lean;body.position.set(0,-.035,0);body.position.y=ZC*sin(lean)-.0;body.rotation.z=.008;
    // on the ground: the shed track, a wheel, a skirt panel, scraps and ash
    const mess=new THREE.Mesh(burn(shape(b=>{const R=dice(17);let x=3.7,z=1.75,a=PI*.96;for(let i=0;i<46;i++){const lift=.055+.10*max(0,sin(i*.42))**6;b.at(x,lift,z,0,a,0);b.at(0,0,0,(R()-.5)*.10,0,(R()-.5)*.12);link(b);b.pop();b.pop();x+=cos(a)*.18;z-=sin(a)*.18;a+=.055*sin(i*.19)+(i>30?.055:0)}
      scrap(b,.9,.16,3.05,.95,.74,TAN2,R,.10,.5,.05,.16);scrap(b,-3.4,.12,-2.75,.80,.66,TAN2,R,-.08,1.1,.08,.18);scrap(b,-4.9,.10,.7,.95,1.05,TAN2,R,.05,.2,.10,.12);
      for(let i=0;i<46;i++){const t=R()*2*PI,d=1.0+R()*1.6,s=.05+R()*.12;const X=cos(t)*(3.4+d*.6),Z=sin(t)*(1.5+d);R()<.5?lump(b,X,s*.25,Z,s*1.5,SOOTY,R):scrap(b,X,.04+s*.2,Z,s*2.6,s*1.8,BURNT,R,R()*.4,R()*6,R()*.4,.3)}}),(x,y,z)=>.55+.6*(rough(x,y,z,.8)-.4)),mat);
    mess.name='debris';mess.castShadow=mess.receiveShadow=true;u.root.add(mess);
    const off=new THREE.Mesh(placed(wheel,0,0,0).translate(0,-WYOF,-ZC),mat);off.name='lost_wheel';off.position.set(-1.6,.17,3.25);off.rotation.set(-PI/2+.16,0,.3);off.castShadow=off.receiveShadow=true;u.root.add(off);
    const ash=new THREE.Mesh(shape(b=>heap(b,-5.2,4.6,-3.1,3.3,.0,(x,z)=>{const d=hypot(x/4.4,z/2.6)+(rough(x,3,z,1.4)-.5)*.75;return .055*step(1.0,.55,d)},{...SOOTY,c:[.040,.033,.027]},.28)),mat);ash.name='ash';ash.receiveShadow=true;u.root.add(ash);
    return{...u,still:true}}
};
const WYOF=.40;
// one burnt copy of each shape, so equal parts still share it
const done=new WeakMap();const burnt=g=>{let o=done.get(g);if(!o){o=burn(g,(x,y,z)=>.86+.3*(rough(x,y,z,.6)-.5));done.set(g,o)}return o};
// torn sheet is thin, so its back is drawn too. A burnt-out hull is too dark for its old coat of road dust
const scorched=()=>{const dust=.35,m=coatMat({...meta,dust});m.userData.dust=dust;m.side=THREE.DoubleSide;return m};
