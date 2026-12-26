// The BMM-80 after a battle. Damaged: it still drives and heals. Destroyed: burnt out where it stood.
// The real one is a troop carrier of thin steel with its engine and fuel at the back, so that is where the fire was worst
import {MAT,PAINT} from '../../../core/parts.js';
import {on,ARMOUR} from '../../../core/surface.js';
import {build,meta} from './unit.js';
import {bend,burn,carve,finer,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
import {shape,ball,crater,mesh,sheet,unmarked,strewn,hot,round,pocks,unglazed,onRims,tyreAsh,wheelFlat} from '../../../core/wreck-wheeled.js';
const {max,min,hypot,abs,sin,cos,PI}=Math,GRN=on(PAINT.russia.main,ARMOUR),GRN2=PAINT.russia.dark;
const part=(u,n)=>u.root.getObjectByName(n),TILT=Math.atan(.31/.60);

export const VERSIONS={
  'Damaged'(){const u=build(),H=part(u,'hull'),A=part(u,'aerials');
    // a rocket went into the engine at the back, on the right: the sloped side is holed and its sheet peeled out, the exhaust is burnt
    let g=finer(H.geometry,round([-2.75,1.66,1.25,.62,.14]));
    g=carve(g,(x,y,z)=>z<1.0||x>-1.7?9:ball(x,y,z,-2.75,1.68,1.27,.20)+torn(x,y,z,.24)*.6,.07);
    g=bend(g,(x,y,z)=>{const k=z>.95&&x<-1.7?step(.62,.18,hypot(x+2.75,y-1.68)):0,n=noise(x,y,z,.2);return[x,y+k*.05*n,z+k*.11*(.4+n)]});
    H.geometry=joined([burn(g,(x,y,z)=>max(step(1.35,.3,hypot((x+2.75)*.8,y-1.7,(z-1.2)*.8)+(rough(x,y,z,.6)-.5)*.9)*.9,step(.9,.2,hypot(x-1.05,y-1.7,z-1.3)+(rough(x,y,z,.35)-.5)*.5)*.65)),
      shape(b=>{crater(b,1.05,1.70,1.278,-PI/2,.055,8,-TILT);pocks(b,.75,2.2,1.118,-PI/2,6,1.0,.25,3,-.12);pocks(b,-.9,1.66,1.30,-PI/2,5,.8,.25,12,-TILT);b.box(-2.75,1.60,.75,.7,.5,.5,.03,CHAR)})]);
    // one aerial is a stump
    A.geometry=carve(A.geometry,(x,y,z)=>y>2.75&&x<0?-1:9);
    return u},

  'Destroyed'(){const u=build(),H=part(u,'hull'),mat=sheet(meta,.35),tyre=u.running.wheels[0].node.children[0].geometry;unmarked(u.root);unglazed(u);part(u,'aerials').removeFromParent();
    // the deck over the engine is gone and the raised body behind the cab has split along its roof
    const hump=(x,y,z)=>y>1.92&&x<1.7&&x>-1.62;
    let g=finer(H.geometry,(x,y,z)=>y>1.40&&x<-1.4?.24:y>1.9&&x<1.75?.26:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.5)*.75;let k=9;
      if(x<-1.72&&y>1.62)k=hypot((x+2.75)*.62,z*.80)-.62+n;
      if(y>2.36&&hump(x,y,z))k=min(k,hypot((x+.15)*.38,z-.12)-.34+n*.8);
      if(y>2.47)k=min(k,-1);                                                       // stretchers, lamps and rails on the roof burnt away
      if(z>1.0&&y>1.38&&x<-1.7)k=min(k,ball(x,y,z,-2.6,1.66,1.25,.30)+n*.7);return k},.10);
    g=bend(g,(x,y,z)=>{const n=noise(x,y,z,.5),e=x<-1.6&&y>1.4?step(1.4,1.9,y)*step(1.3,.3,abs(x+2.75)):0,h=hump(x,y,z)||y>1.9?step(1.95,2.45,y)*step(1.9,.6,abs(x+.1)):0;
      return[x,y+e*.14*(n-.2)-h*.17*step(1.0,.1,abs(z))+h*.10*step(.65,.25,abs(z-.1))*n,z+Math.sign(z)*(e*.09*n+h*.07*n)]});
    g=joined([g,shape(b=>{const R=dice(5);b.box(-2.72,1.42,0,1.35,.50,.90,.05,CHAR);for(const s of[-1,1])for(let i=0;i<4;i++)b.at(-3.15+i*.28,1.66,s*.24,s*.5).post(0,0,0,.075,.10,BURNT,10,.01).pop();
      for(let i=0;i<7;i++)b.tube([[-3.3+R()*1.1,1.66,-.6+R()*1.2],[-3.2+R()*1.0,1.80,-.6+R()*1.2],[-3.1+R()*.9,1.62,-.6+R()*1.2]],.018,BURNT,6,8);b.at(-2.0,1.70,.1,0,0,.3).cyl(0,.05,.26,BURNT,18).pop();
      for(const x of[-1.1,-.45,.25,.95])b.tube([[x,2.40,-1.02],[x+R()*.05,2.30-R()*.08,-.35],[x,2.28,.3],[x,2.40,1.02]],.020,BURNT,6,12)})]);
    H.geometry=burn(g,(x,y,z)=>min(1,.62+.38*step(2.0,.6,hypot(x+2.6,z*.6))+.75*(rough(x,y,z,1.3)-.3)));
    for(const m of u.moving){const q=m.node.children.find(c=>c.isMesh);q.geometry=burn(q.geometry,hot(.7,.7));const v=m.limits[0]||m.limits[1];m.node.quaternion.setFromAxisAngle({x:m.axis[0],y:m.axis[1],z:m.axis[2]},v*PI/180*(m.name.includes('left')?.55:1.05))}
    onRims(u,{lost:['wheel_3_right'],lean:.035,nose:.012});
    strewn(u,mat,{side:'right',links:0,seed:37,size:[3.7,1.45],bits:40,more(b,R){tyreAsh(u,b,R);
      for(const[x,z,w,d,ry]of[[-3.0,2.5,1.0,.7,.3],[-3.6,-2.2,.9,.6,1.1],[.2,2.5,.7,.4,.5],[-1.4,-2.4,.8,.5,2]])scrap(b,x,.12,z,w,d,GRN2,R,.08,ry,.06,.25);
      b.at(-4.6,.06,.9,.05,.5,.03).box(0,0,0,.85,.045,.62,.01,GRN).pop()}});
    wheelFlat(u,mat,-.7,2.35,tyre);
    u.root.traverse(o=>{if(o.isMesh)o.material=mat});
    return{...u,moving:[],glazing:undefined,still:true}}
};
