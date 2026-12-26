// The Chaborz after a battle. Damaged: it still drives and shoots. Destroyed: burnt out where it stood. The crew has got away.
// It is a frame of thin tube with a few flat plates: it bends easily, and all that can burn is kit, seats, fuel and tyres
import {PAINT} from '../../../core/parts.js';
import {on,ARMOUR} from '../../../core/surface.js';
import {build,meta} from './unit.js';
import {bend,burn,carve,finer,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
import {shape,ball,mesh,sheet,unmarked,strewn,hot,round,pocks,onRims,tyreAsh,wheelFlat,buckle} from '../../../core/wreck-wheeled.js';
const {max,min,hypot,abs,sin,PI}=Math,GRN=on(PAINT.russia.main,ARMOUR);
const part=(u,n)=>u.root.getObjectByName(n);

export const VERSIONS={
  'Damaged'(){const u=build(),F=part(u,'frame'),B=part(u,'body');
    // a burst beside the right rear: the pack on the rack is torn and burnt, the can is holed and the rack is bent down
    const near=(x,y,z)=>hypot(x+1.0,(y-.88)*1.05,(z-.62)*.8),soot=(a,b,k)=>(x,y,z)=>step(b,a,near(x,y,z)+(rough(x,y,z,.3)-.5)*.5)*k,
      knock=(x,y,z)=>{const k=z>.15&&x<-.2?step(.85,.1,near(x,y,z)):0;return[x+k*.03,y-k*.09,z-k*.10]};
    F.geometry=burn(bend(finer(F.geometry,round([-1.0,.88,.6,.8,.14]),.002),knock),soot(.2,.9,.85));
    let g=finer(B.geometry,round([-1.05,.95,.6,.35,.08],[-.40,.60,.62,.25,.09]),.015);
    g=carve(g,(x,y,z)=>{if(z<.36)return 9;let k=9;if(y>.78&&y<1.25&&x<-.45)k=hypot((x+1.02)*.7,(y-1.02)*1.1)-.13+torn(x,y,z,.2)*.6;if(z>.5&&x<-.15)k=min(k,ball(x,y,z,-.40,.62,.72,.10)+torn(x,y,z,.15)*.4);return k},.045);
    B.geometry=joined([burn(bend(g,knock),(x,y,z)=>max(soot(.22,.8,1)(x,y,z),step(.42,.1,hypot(x+.40,y-.62,z-.7)+(rough(x,y,z,.2)-.5)*.3)*.7)),shape(b=>pocks(b,.22,.50,.532,-PI/2,5,.6,.16,7,-.14))]);
    return u},

  'Destroyed'(){const u=build(),mat=sheet(meta,.35),tyre=u.running.wheels[0].node.children[0].geometry;unmarked(u.root);
    for(const n of['driver','front_gunner','rear_gunner','rear_gunner_head'])part(u,n).removeFromParent();
    const sag=(x,y,z)=>{const[p,q,r]=buckle(.18,.6,.75,1.5)(x,y,z),k=step(.8,1.5,y),e=step(-.4,-1.5,x);return[p+k*.08,q-k*(.08+.12*step(-.4,.5,z))-e*.07*step(-.3,.5,z),r+k*.10]};
    let m=part(u,'frame');m.geometry=burn(bend(finer(m.geometry,(x,y,z)=>y>.75||x<-.4?.20:9,.002),sag),hot(.74,.65,.8));
    // the plates stay, burnt bare. Seats, packs, nets and aerials are gone
    m=part(u,'body');let g=finer(m.geometry,.28,.004);
    g=carve(g,(x,y,z)=>{if(y>1.12)return -1;const n=rough(x,y,z,.35);if(x<-.2&&y>.72)return .02-(n-.32)*.9;if(x>-.35&&x<.45&&y>.55&&abs(z)<.48)return .02-(n-.34)*.9;return 9},.05);
    g=joined([bend(g,sag),shape(b=>{const R=dice(6);for(let i=0;i<16;i++)lump(b,-.7+R()*1.2,.42+R()*.05,-.4+R()*.8,.13,SOOTY,R);
      for(const z of[-.27,.27])for(let i=0;i<4;i++)b.tube([[.28,.48,z-.13+i*.085],[0,.50,z-.13+i*.085],[-.14,.72,z-.12+i*.08],[-.20,.98,z-.10+i*.07]],.009,BURNT,5,12)})]);
    m.geometry=burn(g,(x,y,z)=>min(1,.78+.6*(rough(x,y,z,.7)-.3)));
    for(const n of['turret_mesh','gun_mesh','front_gun_mesh','front_gun_post']){m=part(u,n);m.geometry=burn(m.geometry,hot(.80,.6,.6))}
    u.turret.position.set(-.90,-.06,.04);u.turret.rotation.set(.14,.55,.08,'YXZ');u.gun.rotation.z=-.34;u.frontGun.rotation.set(0,-.30,-.24,'YXZ');
    onRims(u,{lost:['wheel_rear_right'],lean:.08,nose:.05});
    strewn(u,mat,{side:'right',links:0,seed:67,size:[1.6,.9],bits:30,more(b,R){tyreAsh(u,b,R);for(const[x,z,w,d,ry]of[[-.2,1.6,.55,.35,.3],[.7,-1.5,.5,.3,1.1]])scrap(b,x,.10,z,w,d,GRN,R,.08,ry,.06,.28)}});
    wheelFlat(u,mat,-1.7,1.35,tyre);
    u.root.traverse(o=>{if(o.isMesh)o.material=mat});
    return{...u,turret:null,gun:null,head:null,frontGun:null,still:true}}
};
