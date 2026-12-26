// The HEMTT after a battle. Damaged: it still drives and carries. Destroyed: burnt out where it stood.
// In a fire like this the load goes first. The steel bed bends in the heat and the thin cab sinks in on itself
import {MAT,PAINT} from '../../../core/parts.js';
import {on,ARMOUR} from '../../../core/surface.js';
import {build,meta} from './unit.js';
import {bend,burn,carve,finer,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
import {shape,ball,mesh,sheet,unmarked,strewn,hot,round,pocks,unglazed,onRims,tyreAsh,wheelFlat,buckle} from '../../../core/wreck-wheeled.js';
const {max,min,hypot,abs,sin,cos,PI}=Math,TAN=on(PAINT.usa.main,ARMOUR),TAN2=PAINT.usa.dark;
const part=(u,n)=>u.root.getObjectByName(n),FLOOR=1.58;

// cab, engine and frame of this truck when they have burnt. The mobile command post is the same truck
export function burntFront(u){
  // the cab: no glass, the roof has sunk, the driver's door hangs open where it can
  let g=finer(part(u,'cab').geometry,(x,y,z)=>y>1.9?.30:9);
  g=carve(g,(x,y,z)=>y>3.0?-1:9);
  g=bend(g,(x,y,z)=>{const[p,q,r]=buckle(.18,.6,1.7,2.8)(x,y,z);return[p,q-.24*step(2.55,2.85,y)*step(1.05,.2,abs(z))*step(.75,.15,abs(x-4.0)),r]});
  part(u,'cab').geometry=burn(g,(x,y,z)=>min(1,.70+.75*(rough(x,y,z,1.0)-.3)));
  let m=part(u,'cab_inside');m.geometry=burn(bend(m.geometry,buckle(.10,.4,1.3,2.0)),hot(.9,.4,.6));
  if(part(u,'door_cab')){m=part(u,'door_cab_mesh');m.geometry=burn(m.geometry,hot(.74,.6));part(u,'door_cab').rotation.y=-.95}
  m=part(u,'engine');g=finer(m.geometry,round([2.1,2.05,0,.8,.24]));
  g=carve(g,(x,y,z)=>y>1.9&&abs(z)<.58&&x<2.75?hypot((x-1.95)*.7,z)-.34+torn(x,y,z,.35)*.6:9,.08);
  m.geometry=joined([burn(g,(x,y,z)=>min(1,.72+.28*step(1.4,.4,hypot(x-2.2,z))+.7*(rough(x,y,z,.9)-.3))),shape(b=>{b.box(2.0,1.72,-.04,1.3,.30,.62,.05,BURNT);for(let i=0;i<4;i++)b.box(1.55+i*.28,1.90,-.04,.18,.07,.34,.02,BURNT)})]);
  m=part(u,'chassis');m.geometry=burn(m.geometry,hot(.76,.6));}

export const VERSIONS={
  'Damaged'(){const u=build(),K=part(u,'cab'),E=part(u,'engine'),C=part(u,'chassis');
    // a rocket burst in the bed: the middle drop side is torn open and pushed out, the pallet behind it is burnt
    const scorch=X=>(x,y,z)=>step(1.35,.25,hypot(x+X+1.25,(y-2.0)*1.1)+(rough(x+X,y,z,.6)-.5)*.8)*.92;
    let m=part(u,'side_right_2_mesh'),g=finer(m.geometry,round([.55,2.05,1.16,.62,.22]));
    g=carve(g,(x,y,z)=>hypot((x-.55)*.72,y-2.16)-.34+torn(x,y,z,.30)*.55,.07);
    g=bend(g,(x,y,z)=>{const k=step(.95,.30,hypot((x-.55)*.8,y-2.16)),n=noise(x,y,z,.28);return[x,y-k*.05*n,z+k*(.05+.22*n)]});
    m.geometry=burn(g,scorch(-1.84));
    for(const[n,X]of[['side_right_1_mesh',-.05]]){m=part(u,n);m.geometry=joined([burn(m.geometry,scorch(X)),shape(b=>pocks(b,.25,1.95,1.205,-PI/2,6,.9,.5,3))])}
    m=part(u,'covered_1');g=finer(m.geometry,.36,.02);
    g=carve(g,(x,y,z)=>y<.2?9:ball(x,y,z,.05,.95,.48,.42)+torn(x,y,z,.3)*.6,.07);
    g=bend(g,(x,y,z)=>{const k=y>.2?step(.9,.35,hypot(x-.05,y-.95,z-.48)):0;return[x,y-k*.16*noise(x,y,z,.25),z-k*.10]});
    m.geometry=joined([burn(g,(x,y,z)=>step(1.0,.3,hypot(x-.05,(y-.85)*.8,z-.5)+(rough(x,y,z,.35)-.5)*.5)),shape(b=>{const R=dice(4);for(let i=0;i<9;i++)lump(b,-.35+R()*.75,.32+R()*.2,.05+R()*.35,.26,SOOTY,R)})]);
    part(u,'load_straps').removeFromParent(); // they burnt through
    C.geometry=burn(C.geometry,(x,y,z)=>z>.5?step(1.1,.3,hypot(x+1.0,(y-1.5)*.9)+(rough(x,y,z,.5)-.5)*.6)*.8:0);
    // bullets across the cab, and the engine smokes through its hatch
    K.geometry=joined([burn(K.geometry,(x,y,z)=>step(.75,.1,hypot(x-3.4,y-2.4,z-1.1)+(rough(x,y,z,.3)-.5)*.5)*.6),shape(b=>{pocks(b,3.72,2.35,1.165,-PI/2,5,.6,.5,7);pocks(b,3.65,1.65,1.182,-PI/2,5,.5,.5,8)})]);
    E.geometry=burn(E.geometry,(x,y,z)=>step(.95,.2,hypot(x-2.7,(y-2.1)*.8,z-.4)+(rough(x,y,z,.4)-.5)*.6)*.75);
    return u},

  'Destroyed'(){const u=build(),mat=sheet(meta,.35),tyre=u.running.wheels[0].node.children[0].geometry;unmarked(u.root);unglazed(u);
    const L=part(u,'load'),drum=part(u,'drums_1').geometry;
    burntFront(u);
    // the bed: the floor has sagged between the beams, and only ash, wire and steel is left of the load
    const dip=(x,z)=>.16*step(1.9,.2,abs(x+1.6))*step(1.1,.1,abs(z));
    let m=part(u,'crane'),g;m.geometry=burn(m.geometry,hot(.74,.65));
    g=finer(part(u,'bed').geometry,(x,y,z)=>y>1.52&&y<1.60&&x<.7?.46:y>1.7?.7:9);
    g=carve(g,(x,y,z)=>y>1.46&&y<1.62&&abs(z)<1.08?hypot((x+1.5)*.55,z-.15)-.42+torn(x,y,z,.4)*.8:y>2.62&&x>.8?-1:9,.10);
    g=bend(g,(x,y,z)=>{const k=y>1.40&&y<1.64?1:0,h=y>1.7?step(1.7,2.6,y):0;return[x-h*.22*noise(z,2,1,.8),y-k*dip(x,z)-k*.05*noise(x,1,z,.4),z]});
    g=joined([g,shape(b=>{const R=dice(9);for(let i=0;i<34;i++){const x=-4.2+R()*4.7,z=-.95+R()*1.9;if(hypot((x+1.5)*.55,z-.15)<.5)continue;lump(b,x,1.60-dip(x,z)+R()*.04,z,.22+R()*.28,SOOTY,R)}
      for(let i=0;i<10;i++){const x=-3+R()*3.4,z=-.8+R()*1.6;b.bar([x,1.60-dip(x,z),z],[x+R()*.9-.4,1.68+R()*.22,z+R()*.7-.35],.030,CHAR,5)}
      for(let i=0;i<5;i++){const x=-3.6+R()*3.4,q=[];for(let k=0;k<9;k++)q.push([x+R()*.5,1.63+R()*.28*sin(k/8*PI),-.95+k*.235]);b.tube(q,.010,BURNT,4,24)}})]);
    part(u,'bed').geometry=burn(g,(x,y,z)=>min(1,.68+.32*step(3.0,.8,abs(x+1.6))+.75*(rough(x,y,z,1.2)-.3)));
    // the drums are steel and still there, tipped over. The rest of the load is gone
    const keep=part(u,'drums_1'),two=part(u,'drums_2');for(const c of[...L.children])if(c!==keep&&c!==two)c.removeFromParent();
    keep.geometry=two.geometry=burn(bend(drum,(x,y,z)=>[x,y-.10*noise(x,1,z,.4)*step(.2,.9,y),z]),hot(.80,.6,.7));two.rotation.z=.10;
    // the drop sides: all warped the same way, but they hang differently. One lies beside the truck
    const S=burn(bend(finer(part(u,'side_right_1_mesh').geometry,.34,.03),(x,y,z)=>{const k=step(1.6,2.4,y);return[x,y-k*.14*noise(x,2,1,.6),z+k*(.16*sin(x*2.2+.6)+.12*(noise(x,y,5,.5)-.5))]}),(x,y,z)=>min(1,.70+.8*(rough(x,y,z,.8)-.3)));
    for(const s of['right','left'])for(let i=1;i<4;i++)part(u,`side_${s}_${i}_mesh`).geometry=S;
    part(u,'side_right_2').removeFromParent();part(u,'side_right_1').rotation.x=.34;part(u,'side_right_3').rotation.x=2.75;part(u,'side_left_2').rotation.x=-.5;part(u,'side_left_1').rotation.x=-2.9;
    onRims(u,{lost:['wheel_2_right'],lean:.035,nose:-.010});
    strewn(u,mat,{side:'right',links:0,seed:47,size:[5.2,1.3],bits:46,more(b,R){tyreAsh(u,b,R);
      for(const[x,z,w,d,ry]of[[.5,2.6,.9,.5,.2],[3.9,2.2,.8,.5,1.3],[-1.6,-2.4,1.1,.6,.6],[2.2,-2.2,.7,.4,2]])scrap(b,x,.13,z,w,d,TAN,R,.08,ry,.06,.24)}});
    const f=mesh(S.clone().translate(0,-1.97,-1.16).rotateX(PI/2-.05),mat,'fallen_side');f.position.set(-1.5,.14,2.35);f.rotation.y=.35;u.root.add(f);
    wheelFlat(u,mat,2.0,2.5,tyre);
    u.root.traverse(o=>{if(o.isMesh)o.material=mat});
    return{...u,moving:[],glazing:undefined,states:undefined,hold:undefined,still:true}}
};
