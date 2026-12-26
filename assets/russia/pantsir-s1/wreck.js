// The Pantsir after a battle. Damaged: it still drives and shoots. Destroyed: burnt out where it stood.
// The real one carries twelve missiles on its turret and 1,400 rounds in the bed under it. When those burn, the box body is blown open from inside
import {MAT,PAINT} from '../../../core/parts.js';
import {on,ARMOUR} from '../../../core/surface.js';
import {build,meta} from './unit.js';
import {bend,burn,carve,finer,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
import {shape,ball,crater,mesh,sheet,unmarked,strewn,hot,round,pocks,onRims,tyreAsh,wheelFlat,buckle} from '../../../core/wreck-wheeled.js';
const {max,min,hypot,abs,sin,cos,PI}=Math,GRN=on(PAINT.russia.main,ARMOUR),GRN2=PAINT.russia.dark;
const part=(u,n)=>u.root.getObjectByName(n),MID=-.85;

export const VERSIONS={
  'Damaged'(){const u=build(),B=part(u,'body'),K=part(u,'cab'),R0=part(u,'search_radar_mesh');
    // a rocket went into the rack behind the big side door on the right: the kit is gone, the sheet is torn open and peeled out
    let g=finer(B.geometry,round([-1.75,2.1,1.22,.75,.14]));
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.30)*.5;if(z<1.05)return 9;const d=hypot((x+1.75)*.85,y-2.12);return z>1.222?d-.52+n:d-.25+n*.8},.07);
    g=bend(g,(x,y,z)=>{const k=z>1.05?step(.95,.30,hypot((x+1.75)*.85,y-2.12)):0,n=noise(x,y,z,.22);return[x,y+k*.05*(n-.5),z+k*.13*(.3+n)]});
    B.geometry=joined([burn(g,(x,y,z)=>max(step(1.45,.35,hypot((x+1.75)*.8,y-2.1,(z-1.2)*.7)+(rough(x,y,z,.6)-.5)*.9)*.9,0)),
      shape(b=>{b.box(-1.75,2.1,.75,.9,.7,.4,.04,CHAR);pocks(b,-3.4,2.15,1.252,-PI/2,6,1.0,.5,3);pocks(b,1.55,2.05,1.252,-PI/2,5,.6,.5,7)})]);
    K.geometry=joined([burn(K.geometry,(x,y,z)=>step(.8,.1,hypot(x-3.3,y-1.8,z-1.2)+(rough(x,y,z,.35)-.5)*.5)*.65),shape(b=>pocks(b,3.35,1.85,1.262,-PI/2,5,.5,.4,11))]);
    // the search radar has lost a corner and has holes, but still turns
    g=finer(R0.geometry,.22,.02);g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.22)*.5;return min(ball(x,y,z,-1.3,5.25,.80,.34)+n,ball(x,y,z,-1.3,4.62,-.38,.09)+n*.5)},.05);
    R0.geometry=burn(g,(x,y,z)=>step(.95,.2,hypot(y-5.2,z-.8)+(rough(x,y,z,.3)-.5)*.5)*.8);
    return u},

  'Destroyed'(){const u=build(),C=part(u,'chassis'),K=part(u,'cab'),B=part(u,'body'),T=part(u,'turret_mesh'),G=part(u,'gun_mesh'),mat=sheet(meta,.35),tyre=u.running.wheels[0].node.children[0].geometry;unmarked(u.root);
    C.geometry=burn(C.geometry,hot(.78,.6));
    // the cab: no glass, and the roof has softened
    let g=finer(K.geometry,(x,y,z)=>y>2.6?.3:9);
    g=carve(g,(x,y,z)=>y>3.05?-1:9);
    g=bend(g,(x,y,z)=>{const[p,q,r]=buckle(.14,.6,1.9,2.7)(x,y,z);return[p,q-.10*step(2.4,2.9,y)*step(1.1,.1,abs(z)),r]});
    K.geometry=burn(g,(x,y,z)=>min(1,.72+.7*(rough(x,y,z,1.0)-.3)));
    // the bed under the turret: roof gone, both sides pushed out, the right one torn right open
    const near=x=>step(1.7,.35,abs(x-MID));
    g=finer(B.geometry,(x,y,z)=>x<.6&&x>-3.2&&y>1.55?.32:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.5)*.8;let k=9;
      if(y>2.45&&x<.5)k=hypot((x-MID)*.70,z*.85)-.80+n*.6;
      if(z>1.02&&x<.5&&x>-2.6)k=min(k,hypot((x-MID)*.62,(y-2.35)*.95)-.52+n);
      if(z<-1.05&&x<.5&&x>-2.6)k=min(k,hypot((x+1.4)*.8,(y-2.45))-.22+n);
      if(abs(z)>1.232&&x<-1.05&&x>-2.65)k=min(k,-1);return k},.10);
    g=bend(g,(x,y,z)=>{const n=noise(x,y,z,.5),k=x<.45&&x>-2.65?near(x)*step(1.6,2.5,y):0;return[x,y+(y>2.5?k*.12*(n-.2):0),z+Math.sign(z)*(abs(z)>.9?k*(.12+.26*n):0)]});
    g=joined([g,shape(b=>{const R=dice(5);b.box(-1.08,1.68,0,2.9,.05,2.2,.01,CHAR);
      for(let i=0;i<18;i++)lump(b,-2.3+R()*2.4,1.76,-.9+R()*1.8,.24,SOOTY,R);
      for(let i=0;i<26;i++)b.at(-2.2+R()*2.3,1.80+R()*.12,-.8+R()*1.6,0,R()*6,R()*.5-.25).cyl(-.12,.12,.022,R()<.5?BURNT:SOOTY,8,.004).pop();
      for(const x of[-2.45,-1.7,-.05,.35])for(const s of[-1,1])b.bar([x,1.62,s*1.10],[x+R()*.06,2.5+R()*.1,s*(1.14+R()*.14)],.026,BURNT);
      for(const x of[-2.45,.35])b.tube([[x,2.58,-1.1],[x,2.50,-.4],[x,2.48,.4],[x,2.56,1.1]],.024,BURNT,6,12)})]);
    B.geometry=burn(g,(x,y,z)=>min(1,.62+.38*step(2.6,.7,abs(x-MID))+.75*(rough(x,y,z,1.3)-.3)));
    // the turret lies tipped in the hole. Its tubes are bent, some are gone, and the radar has fallen beside the truck
    T.geometry=burn(finer(T.geometry,.40,.03),(x,y,z)=>min(1,.72+.6*(rough(x,y,z,1.0)-.3)));
    g=finer(G.geometry,(x,y,z)=>abs(z)>.75?.34:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.35)*.5;if(abs(z)<.78)return 9;const long=(z>0?1.55:2.25)+.75*(noise(y*2.2,z*2.6,z>0?1:5,.8)-.5);return long+n-x},.10);
    g=bend(g,(x,y,z)=>{const k=abs(z)>.78?step(.3,2.8,x):0;return[x,y-k*(.18+.5*noise(y*1.7,z*1.9,3,.7)),z+Math.sign(z)*k*.35*noise(z*2,y*2,9,.7)]});
    G.geometry=burn(g,(x,y,z)=>.86+.45*(rough(x,y,z,.7)-.5));
    u.gun.rotation.z=-.16;u.turret.position.set(-.90,-.52,-.12);u.turret.rotation.set(-.24,.42,.13,'YXZ');
    const mast=part(u,'radar_mast'),mg=burn(part(u,'search_radar_mesh').geometry,hot(.72,.7));mast.removeFromParent();
    for(const m of u.moving)if(m.name.startsWith('jack')){const q=m.node.children[0];q.geometry=u.jack||=burn(q.geometry,hot(.78,.5))}
    onRims(u,{lost:['wheel_3_right'],lean:.03,nose:.008});
    strewn(u,mat,{side:'right',links:0,seed:43,size:[5.0,1.3],bits:46,more(b,R){tyreAsh(u,b,R);
      for(const[x,z,w,d,ry]of[[-.8,2.5,1.3,.8,.2],[-2.6,2.1,.9,.6,1.3],[-1.6,-2.3,1.1,.7,.6],[1.2,-2.0,.7,.4,2]])scrap(b,x,.13,z,w,d,GRN2,R,.08,ry,.06,.28);
      for(const[x,z,ry]of[[1.4,2.6,.4],[-3.6,-2.4,1.9],[3.0,-2.2,2.7]])b.at(x,.10,z,0,ry,0).cyl(-1.1,.9,.085,BURNT,14,.02).pop()}});
    const dish=mesh(mg.clone().translate(1.3,-4.72,0).rotateZ(PI/2-.12),mat,'fallen_radar');dish.position.set(-3.9,.20,2.3);dish.rotation.y=.6;u.root.add(dish);
    wheelFlat(u,mat,.3,-2.2,tyre);
    u.root.traverse(o=>{if(o.isMesh)o.material=mat});
    return{...u,turret:null,gun:null,moving:[],radars:[],still:true}}
};
