// The KamAZ after a battle. Damaged: it still drives and carries. Destroyed: burnt out where it stood.
// The canvas and the plank floor burn away completely, so what stands is the steel: bows, frame, sides and drums
import {PAINT} from '../../../core/parts.js';
import {on,ARMOUR} from '../../../core/surface.js';
import {build,meta} from './unit.js';
import {bend,burn,carve,finer,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
import {shape,ball,mesh,sheet,unmarked,strewn,hot,round,pocks,unglazed,onRims,tyreAsh,wheelFlat,buckle} from '../../../core/wreck-wheeled.js';
const {max,min,hypot,abs,sin,cos,PI}=Math,GRN=on(PAINT.russia.main,ARMOUR);
const part=(u,n)=>u.root.getObjectByName(n);

// cab and frame of this truck when they have burnt. The mobile command post is the same truck
export function burntFront(u){
  let g=finer(part(u,'cab').geometry,(x,y,z)=>y>2.3&&x>2?.32:9);
  g=carve(g,(x,y,z)=>y>3.35&&x>2.2?-1:9);
  g=bend(g,(x,y,z)=>{const[p,q,r]=buckle(.18,.6,1.9,2.9)(x,y,z);return[p,q-(x>2.4?.22*step(2.7,3.0,y)*step(1.1,.2,abs(z))*step(1.0,.2,abs(x-3.5)):0),r]});
  part(u,'cab').geometry=joined([burn(g,(x,y,z)=>min(1,.70+.75*(rough(x,y,z,1.0)-.3))),shape(b=>{for(const z of[-.63,.63]){b.box(3.45,1.75,z,.48,.10,.46,.03,CHAR);for(let i=0;i<4;i++)b.bar([3.22,1.78,z-.18+i*.12],[3.12,2.45,z-.18+i*.12],.012,BURNT,5)}b.tube(Array.from({length:17},(_,i)=>[4.12+.10*cos(i/8*PI),2.10+.17*cos(i/8*PI),-.63+.21*sin(i/8*PI)]),.014,BURNT,6,32)})]);
  let m=part(u,'door_cab_mesh');if(m){m.geometry=burn(m.geometry,hot(.74,.6));part(u,'door_cab').rotation.y=-1.0}
  m=part(u,'chassis');m.geometry=burn(m.geometry,hot(.76,.6));}

export const VERSIONS={
  'Damaged'(){const u=build(),K=part(u,'cab'),V=part(u,'cover'),G=part(u,'load_mesh'),C=part(u,'chassis');
    // the canvas caught fire on the right: it has burnt back to the bows, with glowing-black edges, and hangs in rags
    const eaten=(x,y,z)=>{const n=torn(x,y,z,.55)*1.1;return z>.1||y>3?hypot((x+.10)*.85,(y-2.75)*.9,z>.5?0:(.5-z)*.75)-.50+n:9};
    let g=carve(V.geometry,(x,y,z)=>min(eaten(x,y,z),ball(x,y,z,.85,2.55,1.2,.13)+torn(x,y,z,.25)*.4,ball(x,y,z,-.2,3.2,-.55,.16)+torn(x,y,z,.25)*.5),.09);
    g=bend(g,(x,y,z)=>{const k=step(1.0,.35,hypot(x+.10,y-2.7))*(z>.4?1:0);return[x,y-k*.05*noise(x,y,z,.2),z-k*.09*noise(x,y,z,.3)]});
    V.geometry=burn(g,(x,y,z)=>max(step(.42,.02,eaten(x,y,z)+(rough(x,y,z,.3)-.5)*.25),step(.5,.2,ball(x,y,z,.85,2.55,1.2,.13)+.2)*.7));
    const scorch=X=>(x,y,z)=>step(1.2,.3,hypot(x+X+.10,(y-2.15)*1.1)+(rough(x+X,y,z,.5)-.5)*.8)*.9;
    G.geometry=burn(G.geometry,(x,y,z)=>x>-1.5&&z>.1?step(1.4,.5,hypot(x+.1,y-2.4)+(rough(x,y,z,.4)-.5)*.6)*.9:0);
    // the drop side under it is holed and pushed in
    let m=part(u,'side_right_1_mesh');g=finer(m.geometry,round([-.35,1.85,1.24,.55,.18]));
    g=carve(g,(x,y,z)=>hypot((x+.35)*.8,y-1.92)-.20+torn(x,y,z,.24)*.5,.06);g=bend(g,(x,y,z)=>[x,y,z-.12*step(.6,.18,hypot((x+.35)*.8,y-1.92))*(.3+noise(x,y,z,.2))]);
    m.geometry=burn(g,scorch(.45));m=part(u,'side_right_2_mesh');m.geometry=joined([burn(m.geometry,scorch(-1.06)),shape(b=>pocks(b,-.1,1.78,1.258,-PI/2,6,.9,.4,3))]);
    K.geometry=joined([K.geometry,shape(b=>{pocks(b,2.95,1.95,1.292,-PI/2,5,.6,.5,7);pocks(b,3.9,1.75,1.285,-PI/2,4,.5,.4,9)})]);
    return u},

  'Destroyed'(){const u=build(),mat=sheet(meta,.35),tyre=u.running.wheels[0].node.children[0].geometry;unmarked(u.root);unglazed(u);
    burntFront(u);let m,g;
    // the canvas: nothing but rags on the front bow
    m=part(u,'cover');m.geometry=burn(carve(m.geometry,(x,y,z)=>x>.95&&y<2.95?.10+torn(x,y,z,.6)*1.2-(1.0-abs(z))*.25-(y-2.2)*.3:-1,.09),()=>1);
    // the bed: planks burnt out between the cross beams, bows sagging
    g=finer(part(u,'bed').geometry,(x,y,z)=>y>2.25?.8:y>1.47&&y<1.515?.42:9);
    g=carve(g,(x,y,z)=>{if(y>1.47&&y<1.515&&abs(z)<1.19)return .20-1.3*(rough(x*.6,2,z*1.4,.9)-.38)-step(2.6,.6,abs(x+1.6))*.25;return y>2.25&&(x-Math.floor(x/1.505)*1.505>.12)&&torn(x,1,z,.7)>.10&&abs(z)>.3?-1:9},.10);
    g=bend(g,(x,y,z)=>{const k=step(1.9,3.2,y);return[x+k*.34*(noise(x*.7,1,2,1)-.35)+k*.10*sin(z*2),y-k*.30*noise(x*.8,3,z,1.1)*step(1.35,.2,abs(z)),z+k*.22*(noise(x*.8,5,1,1.2)-.5)]});
    g=joined([g,shape(b=>{const R=dice(9);for(let i=0;i<30;i++)lump(b,-4.5+R()*5.5,1.50+R()*.05,-1+R()*2,.20+R()*.26,SOOTY,R);
      for(let i=0;i<14;i++){const x=-4.3+R()*4.8,z=-.9+R()*1.8;b.bar([x,1.50,z],[x+R()*1.1-.5,1.56+R()*.26,z+R()*.7-.35],.034,CHAR,5)}})]);
    part(u,'bed').geometry=burn(g,(x,y,z)=>min(1,.70+.75*(rough(x,y,z,1.2)-.25)));
    // the drums are steel: they are what is left of the load
    m=part(u,'load_mesh');m.geometry=burn(bend(carve(m.geometry,(x,y,z)=>x>-3.75&&x<-2.42&&y<2.12?9:-1),(x,y,z)=>[x+.10*step(1.5,2.1,y),y-.05*noise(x,1,z,.4),z]),hot(.80,.6,.7));
    const S=burn(bend(finer(part(u,'side_right_1_mesh').geometry,.34,.03),(x,y,z)=>{const k=step(1.5,2.05,y);return[x,y-k*.10*noise(x,2,1,.6),z+k*(.12*sin(x*2.6+.6)+.10*(noise(x,y,5,.5)-.5))]}),(x,y,z)=>min(1,.70+.8*(rough(x,y,z,.8)-.3)));
    for(const s of['right','left'])for(let i=1;i<5;i++)part(u,`side_${s}_${i}_mesh`).geometry=S;
    part(u,'side_right_2').removeFromParent();part(u,'side_right_1').rotation.x=.30;part(u,'side_right_3').rotation.x=2.8;part(u,'side_left_2').rotation.x=-2.9;part(u,'side_left_3').rotation.x=-.4;
    m=part(u,'tailgate_mesh');m.geometry=burn(m.geometry,hot(.74,.6));part(u,'tailgate').rotation.z=2.7;
    onRims(u,{lost:['wheel_3_right'],lean:.035,nose:.010});
    strewn(u,mat,{side:'right',links:0,seed:53,size:[4.9,1.35],bits:46,more(b,R){tyreAsh(u,b,R);
      for(const[x,z,w,d,ry]of[[.9,2.6,.9,.5,.2],[3.6,2.3,.8,.5,1.3],[-1.6,-2.4,1.1,.6,.6],[2.2,-2.2,.7,.4,2]])scrap(b,x,.13,z,w,d,GRN,R,.08,ry,.06,.24)}});
    const f=mesh(S.clone().translate(0,-1.75,-1.24).rotateX(PI/2-.05),mat,'fallen_side');f.position.set(-.4,.13,2.3);f.rotation.y=.4;u.root.add(f);
    wheelFlat(u,mat,-2.6,2.4,tyre);
    u.root.traverse(o=>{if(o.isMesh)o.material=mat});
    return{...u,moving:[],glazing:undefined,states:undefined,hold:undefined,still:true}}
};
