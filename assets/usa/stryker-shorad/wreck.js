// The Stryker SHORAD after a battle. Damaged: it still drives and shoots. Destroyed: burnt out where it stood.
// The real one carries its missiles on the turret, outside the armour. When they burn, the pods are torn open and the turret drops into the roof
import {MAT,PAINT} from '../../../core/parts.js';
import {on,ARMOUR} from '../../../core/surface.js';
import {build,meta} from './unit.js';
import {bend,burn,carve,finer,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
import {shape,ball,crater,mesh,sheet,unmarked,strewn,hot,round,pocks,onRims,tyreAsh,wheelFlat} from '../../../core/wreck-wheeled.js';
const {max,min,hypot,abs,sin,cos,PI}=Math,TAN=on(PAINT.usa.main,ARMOUR),TAN2=PAINT.usa.dark,{hole:HOLE}=MAT;
const part=(u,n)=>u.root.getObjectByName(n),TILT=Math.atan(.2088),off=(y,z)=>abs(z)-1.36+(y-1.27)*.2088; // off: how far something sits outside the leaning side wall

export const VERSIONS={
  'Damaged'(){const u=build(),H=part(u,'hull_mesh'),T=part(u,'turret_mesh');
    // a rocket went into the long rack on the right: its back half is torn off with the kit in it, and the armour behind is scorched
    let g=finer(H.geometry,round([-2.3,1.92,1.4,.75,.14]));
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.30)*.5;let k=9;if(z>0&&off(y,z)>.012&&y>1.735&&x<-.31)k=hypot((x+2.35)*.62,y-1.95)-.44+n;if(z>0&&off(y,z)>.012&&y>2.13&&x<-1.4)k=min(k,-1);
      if(y>3.05)k=min(k,x<-1?(z>0?2.9:3.4)-y:9);return k},.07);
    g=bend(g,(x,y,z)=>{const k=z>0&&off(y,z)>.012&&y>1.735?step(1.25,.65,abs(x+2.35)*.85):0,n=noise(x,y,z,.3);return[x,y-k*.06*n,z+k*.14*n]});
    H.geometry=joined([burn(g,(x,y,z)=>max(step(1.45,.35,hypot((x+2.35)*.75,(y-1.85)*1.1,(z-1.3)*.8)+(rough(x,y,z,.6)-.5)*.9)*.9,step(.7,.1,hypot(x-1.95,y-1.5,z-1.3)+(rough(x,y,z,.35)-.5)*.4)*.7)),
      shape(b=>{crater(b,-2.3,1.93,1.232,-PI/2,.10,4,-TILT);crater(b,1.95,1.50,1.335,-PI/2,.05,8,-TILT);pocks(b,.10,1.95,1.245,-PI/2,5,.5,.3,3,-TILT)})]);
    T.geometry=joined([burn(T.geometry,(x,y,z)=>step(-.15,-.75,x+(rough(x,y,z,.4)-.5)*.6)*step(.1,.6,z)*.6),shape(b=>pocks(b,.10,2.45,.80,-PI/2,4,.6,.25,6))]);
    // a torn piece of the rack hangs on by its rail
    u.root.add(mesh(burn(shape(b=>{b.at(-1.62,1.62,1.47,.16,.05,.55);scrap(b,-.1,-.12,0,.62,.32,TAN,dice(12),PI/2,0,0,.16);b.pop()}),(x,y,z)=>.35+.5*rough(x,y,z,.3)),sheet(meta),'loose_rack'));
    return u},

  'Destroyed'(){const u=build(),H=part(u,'hull_mesh'),T=part(u,'turret_mesh'),G=part(u,'gun_mesh'),mat=sheet(meta,.35),tyre=u.running.wheels[0].node.children[0].geometry;unmarked(u.root);
    let g=finer(H.geometry,(x,y,z)=>y>1.95&&x<1.5?.26:abs(z)>1.15&&y>1.3&&x<.6?.30:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.45)*.7;let k=9;
      if(y>2.10)k=hypot((x+.55)*.72,z*.9)-.78+n*.5;                                           // the roof under the turret has given way
      if(y>2.12&&x<-1.6)k=min(k,hypot((x+2.6)*.7,(z+.1)*.8)-.40+n);                             // and burnt through at the back
      if(y>2.55)k=min(k,-1);                                                                  // aerials, radar panels and lamps on the roof
      if(off(y,z)>.012&&y>1.735&&x<-.31)k=min(k,z>0?-1:hypot((x+1.2)*.6,y-1.9)-.45+n);             // the racks
      return k},.10);
    g=bend(g,(x,y,z)=>{const n=noise(x,y,z,.5),e=y>1.9?step(1.9,2.18,y)*step(2.0,.7,hypot((x+.55)*.72,z)):0;return[x,y-e*(.16+.10*n),z+Math.sign(z)*step(1.4,2.1,y)*step(2.4,.4,abs(x+1))*.10*n]});
    g=joined([g,shape(b=>{const R=dice(5);b.box(-1.1,.92,0,3.6,.05,1.5,.01,CHAR);for(let i=0;i<14;i++)lump(b,-2.7+R()*3.2,1.0,-.6+R()*1.2,.24,SOOTY,R);
      for(let i=0;i<9;i++)b.bar([-2.7+R()*3,1.0,-.6+R()*1.2],[-2.7+R()*3,1.7+R()*.3,-.6+R()*1.2],.018,BURNT);for(const x of[-2.9,-2.35])b.tube([[x,2.10,-1.0],[x+.04,2.0-R()*.08,-.3],[x,1.98,.35],[x,2.10,1.0]],.022,BURNT,6,12)
      crater(b,1.0,1.50,1.345,-PI/2,.10,21,-TILT)})]);
    H.geometry=burn(g,(x,y,z)=>min(1,.64+.36*step(2.2,.7,hypot(x+.8,z*.6))+.75*(rough(x,y,z,1.3)-.3)));
    const hatch=part(u,'driver_hatch');hatch.children[0].geometry=burn(hatch.children[0].geometry,hot(.7,.7));hatch.rotation.z=1.75;
    T.geometry=burn(finer(T.geometry,.35,.03),(x,y,z)=>min(1,.70+.7*(rough(x,y,z,1.0)-.3)));
    // the pods: the outer ends are gone, the sheet of the boxes is peeled open
    g=finer(G.geometry,(x,y,z)=>abs(z)>.42?.16:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.3)*.6;return abs(z)>.42?ball(x,y,z,z>0?.55:.75,3.28,z>0?.95:-.9,z>0?.42:.50)+n:9},.08);
    g=bend(g,(x,y,z)=>{const k=abs(z)>.42?step(.40,.9,abs(z)):0,n=noise(x,y,z,.3);return[x+k*.10*(n-.5),y+k*.22*(n-.4),z+Math.sign(z)*k*.14*n]});
    G.geometry=burn(g,(x,y,z)=>.86+.45*(rough(x,y,z,.7)-.5));
    u.gun.rotation.z=-.24;u.turret.position.set(-.62,-.34,.06);u.turret.rotation.set(-.10,-.52,-.11,'YXZ');
    onRims(u,{lost:['wheel_2_right'],lean:.035,nose:-.012});
    strewn(u,mat,{side:'right',links:0,seed:41,size:[3.5,1.45],bits:40,more(b,R){tyreAsh(u,b,R);
      for(const[x,z,w,d,ry]of[[-2.2,2.2,1.3,.35,.2],[-.6,2.7,.8,.35,1.3],[-3.0,-2.3,.9,.4,.6],[1.2,-2.4,.6,.4,2]])scrap(b,x,.12,z,w,d,TAN,R,.08,ry,.06,.2);
      for(const[x,z,ry]of[[2.6,2.3,.6],[-1.6,-2.8,2.1]])b.at(x,.10,z,0,ry,0).cyl(-.7,.6,.075,BURNT,14,.02).pop()}});
    wheelFlat(u,mat,1.0,2.45,tyre);
    u.root.traverse(o=>{if(o.isMesh)o.material=mat});
    return{...u,turret:null,gun:null,moving:[],still:true}}
};
