// The buggy after a battle. Damaged: it still drives and shoots. Destroyed: burnt out where it stood. The crew has got away.
// It is a cage of thin tube with nothing round it: it bends easily, and all that can burn is kit, seats, fuel and tyres
import {PAINT} from '../../../core/parts.js';
import {on,ARMOUR} from '../../../core/surface.js';
import {build,meta} from './unit.js';
import {bend,burn,carve,finer,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
import {shape,ball,mesh,sheet,unmarked,strewn,hot,round,pocks,onRims,tyreAsh,wheelFlat,buckle} from '../../../core/wreck-wheeled.js';
const {max,min,hypot,abs,sin,PI}=Math,TAN=on(PAINT.usa.main,ARMOUR);
const part=(u,n)=>u.root.getObjectByName(n);
// how far a point is moved when the right front corner was driven into something
const dent=(x,y,z)=>{const k=step(1.35,2.05,x)*step(-.35,.6,z);return[x-k*.20,y+k*.07*sin(z*5),z-k*.10]};

export const VERSIONS={
  'Damaged'(){const u=build(),F=part(u,'frame_mesh'),H=part(u,'hull_mesh'),K=part(u,'stowage_mesh'),E=part(u,'engine_mesh');
    // something burst beside the right-hand basket: the bags are torn and burnt, the tube behind them is bent in
    const near=(x,y,z)=>hypot(x+.45,(y-.62)*1.05,(z-.95)*.8),soot=(a,b,k)=>(x,y,z)=>step(b,a,near(x,y,z)+(rough(x,y,z,.3)-.5)*.5)*k,
      knock=(x,y,z)=>{const[p,q,r]=dent(x,y,z),k=z>.3?step(.75,.1,near(x,y,z)):0;return[p,q+k*.04,r-k*.13]};
    F.geometry=burn(bend(finer(F.geometry,round([-.45,.7,.75,.7,.14],[1.9,.65,.5,.55,.14]),.002),knock),soot(.2,.95,.85));
    let g=carve(K.geometry,(x,y,z)=>z<.62||y>1.05?9:hypot((x+.50)*.75,(y-.70)*1.0)-.17+torn(x,y,z,.22)*.6,.05);
    g=bend(g,(x,y,z)=>{const k=z>.6&&y<1.1?step(.6,.1,near(x,y,z)):0;return[x,y-k*.08*noise(x,y,z,.2),z-k*.08*noise(x,y,z,.15)]});
    K.geometry=joined([burn(g,soot(.30,.95,1)),shape(b=>{const R=dice(3);for(let i=0;i<6;i++)lump(b,-.75+R()*.5,.52+R()*.05,.78+R()*.12,.12,SOOTY,R)})]);
    H.geometry=burn(bend(H.geometry,dent),(x,y,z)=>max(soot(.2,.9,.8)(x,y,z),step(.55,.1,hypot(x-1.75,y-.75,z-.4)+(rough(x,y,z,.25)-.5)*.4)*.6));
    E.geometry=burn(E.geometry,(x,y,z)=>step(.75,.15,hypot(x+1.4,y-.85,z-.1)+(rough(x,y,z,.3)-.5)*.5)*.8);
    return u},

  'Destroyed'(){const u=build(),mat=sheet(meta,.35),tyre=u.running.wheels[0].node.children[0].geometry;unmarked(u.root);
    for(const n of['driver_mesh','front_gunner_mesh','gunner_mesh','gunner_head'])part(u,n).removeFromParent();
    part(u,'spare_wheel').removeFromParent(); // its straps burnt: it is the one that lies beside the wreck
    // the cage: buckled in the heat, the roof hoop has sunk to the right
    const sag=(x,y,z)=>{const[p,q,r]=buckle(.20,.7,.9,1.8)(...dent(x,y,z)),k=step(.95,1.8,y);return[p+k*.06,q-k*(.13+.14*step(-.5,.5,z)),r+k*.12]};
    for(const n of['frame_mesh','gun_mounts_mesh']){const m=part(u,n);m.geometry=burn(bend(finer(m.geometry,(x,y,z)=>y>.85||x>1.2?.20:9,.002),sag),hot(.74,.65,.8))}
    let m=part(u,'hull_mesh'),g=finer(m.geometry,.30,.004);
    g=carve(g,(x,y,z)=>y>1.0?-1:y>.62&&x>.95?.24-(rough(x,y,z,.7)-.35)*1.4:9,.07);
    g=joined([bend(g,sag),shape(b=>{const R=dice(6);for(let i=0;i<16;i++)lump(b,-.7+R()*1.6,.46+R()*.05,-.45+R()*.9,.15,SOOTY,R);
      for(const z of[-.36,.36])for(let i=0;i<4;i++)b.tube([[.42,.52,z-.15+i*.10],[.12,.56,z-.15+i*.10],[.02,.85,z-.14+i*.095],[-.04,1.10,z-.12+i*.08]],.010,BURNT,5,12)})]);
    m.geometry=burn(g,(x,y,z)=>min(1,.78+.6*(rough(x,y,z,.7)-.3)));
    m=part(u,'engine_mesh');m.geometry=burn(m.geometry,hot(.86,.5,.5));
    // what was strapped on has burnt, only the metal box and the baskets are left
    m=part(u,'stowage_mesh');m.geometry=burn(bend(carve(m.geometry,(x,y,z)=>y>1.05?-1:x>.18&&abs(z)>.6?9:.02-(rough(x,y,z,.3)-.30)*.9,.05),sag),hot(.80,.6,.6));
    for(const n of['turret_mesh','gun_mesh','front_gun_mesh']){m=part(u,n);m.geometry=burn(m.geometry,hot(.80,.6,.6))}
    u.turret.position.set(-.47,-.26,.10);u.turret.rotation.set(.16,-.75,-.05,'YXZ');u.gun.rotation.z=-.26;u.frontGun.rotation.set(0,.35,-.32,'YXZ');u.frontGun.position.y-=.04;
    onRims(u,{lost:['wheel_1_right'],lean:.09,nose:-.04});
    strewn(u,mat,{side:'right',links:0,seed:61,size:[2.0,1.0],bits:30,more(b,R){tyreAsh(u,b,R);for(const[x,z,w,d,ry]of[[-.6,1.7,.6,.4,.3],[.9,-1.6,.5,.35,1.1]])scrap(b,x,.10,z,w,d,TAN,R,.08,ry,.06,.28)}});
    wheelFlat(u,mat,2.0,1.55,tyre);
    u.root.traverse(o=>{if(o.isMesh)o.material=mat});
    return{...u,turret:null,gun:null,head:null,frontGun:null,still:true}}
};
