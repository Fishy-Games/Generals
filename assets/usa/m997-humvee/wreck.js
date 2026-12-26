// The ambulance after a battle. Damaged: it still drives and heals. Destroyed: burnt out where it stood.
// The real body is thin aluminium sheet on a frame: in a fire the sheet melts away in patches and the frame inside shows
import {MAT,PAINT} from '../../../core/parts.js';
import {on,ARMOUR} from '../../../core/surface.js';
import {build,meta} from './unit.js';
import {bend,burn,carve,finer,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
import {shape,ball,crater,mesh,sheet,unmarked,strewn,hot,round,pocks,unglazed,onRims,tyreAsh,wheelFlat,buckle} from '../../../core/wreck-wheeled.js';
const {max,min,hypot,abs,sin,cos,PI}=Math,TAN=on(PAINT.usa.main,ARMOUR),{steel:STEEL,hole:HOLE}=MAT;
const part=(u,n)=>u.root.getObjectByName(n);

export const VERSIONS={
  'Damaged'(){const u=build(),C=part(u,'chassis'),B=part(u,'body'),D=part(u,'door_cab_right_mesh');
    // something went off beside the right front wheel: the wing is torn and folded back, the bonnet has sprung up on that side
    let g=finer(C.geometry,round([1.95,1.20,.9,.75,.16]));
    g=carve(g,(x,y,z)=>{if(y<.80||z<.15)return 9;const n=torn(x,y,z,.30)*.55;return ball(x,y,z,2.38,1.10,1.05,.38)+n},.08);
    g=bend(g,(x,y,z)=>{const k=y>.86?step(1.15,2.35,x)*step(-.1,.95,z)*step(.88,1.10,y):0,n=noise(x,y,z,.35);return[x-k*.12*n,y+k*(.10+.20*n),z-k*.10*(.4+n)]});
    C.geometry=burn(g,(x,y,z)=>y<.8&&z<.6?0:max(step(1.05,.25,hypot(x-2.2,y-1.05,(z-.95)*.8)+(rough(x,y,z,.5)-.5)*.8)*.88,0));
    // the box behind: a burst of bullets along the side, a hole low at the back with the sheet peeled outwards
    g=finer(B.geometry,round([-2.0,1.15,1.05,.55,.12]));
    g=carve(g,(x,y,z)=>z<.96||y>1.9?9:ball(x,y,z,-1.98,1.16,1.06,.17)+torn(x,y,z,.22)*.5,.06);
    g=bend(g,(x,y,z)=>{const k=z>.96?step(.52,.16,hypot(x+1.98,y-1.16)):0;return[x,y,z+k*.10*(.5+noise(x,y,z,.18))]});
    B.geometry=joined([burn(g,(x,y,z)=>z>.9?step(.75,.18,hypot(x+1.98,(y-1.22)*.9)+(rough(x,y,z,.4)-.5)*.6)*.85:0),shape(b=>{pocks(b,-.30,2.05,1.078,-PI/2,7,.9,.35,3);pocks(b,-2.05,2.02,1.078,-PI/2,5,.7,.3,9);pocks(b,1.145,2.18,.55,0,4,.6,.2,5)})]);
    const I=part(u,'box_inside');I.geometry=burn(finer(I.geometry,round([-1.98,1.16,.95,.5,.15])),(x,y,z)=>step(.75,.3,hypot(x+1.98,y-1.16,(z-1)*.7)+(rough(x,y,z,.4)-.5)*.3));
    D.geometry=joined([burn(D.geometry,(x,y,z)=>step(.1,.62,x+(rough(x,y,z,.4)-.5)*.5)*step(1.5,.9,y)*.7),shape(b=>pocks(b,.25,1.18,1.075,-PI/2,5,.55,.4,7))]);
    return u},

  'Destroyed'(){const u=build(),mat=sheet(meta,.35);unmarked(u.root);unglazed(u);
    const C=part(u,'chassis'),K=part(u,'cab'),B=part(u,'body'),I=part(u,'box_inside'),tyre=u.running.wheels[0].node.children[0].geometry;
    // front: the bonnet has burnt through over the engine
    let g=finer(C.geometry,round([1.7,1.3,0,.95,.20]));
    g=carve(g,(x,y,z)=>y<1.08||x<1?9:hypot((x-1.72)*.9,z*.8)-.42+torn(x,y,z,.4)*.7,.08);
    g=bend(g,(x,y,z)=>{const k=y>.9&&x>.95?step(.95,1.25,y):0;return[x,y-k*.16*noise(x,1,z,.5),z+k*.12*(noise(x,y,z,.5)-.5)]});
    C.geometry=burn(joined([g,shape(b=>{const R=dice(5);b.box(1.70,1.0,0,.62,.34,.42,.03,CHAR);b.box(1.70,1.18,.16,.52,.10,.14,.02,BURNT);b.box(1.70,1.18,-.16,.52,.10,.14,.02,BURNT);b.at(2.12,1.02,0).cyl(-.02,.03,.18,BURNT,14).pop();for(let i=0;i<5;i++)b.tube([[1.4+R()*.5,1.16,-.3+R()*.6],[1.5+R()*.4,1.27,-.3+R()*.6],[1.6+R()*.4,1.10,-.4+R()*.8]],.014,BURNT,5,8)})]),hot(.72,.7));
    K.geometry=burn(bend(finer(K.geometry,.45,.03),buckle(.10,.6,1.2,1.8)),hot(.78,.6));
    // the box: the sheet has melted away in patches on both sides and in the roof, which has fallen in
    const gap=(x,y,z)=>{const roof=y>2.26&&abs(z)<.96,wall=abs(z)>.92&&y>1.36&&y<2.32;if(!roof&&!wall)return 9;
        const edge=min(x+2.44,wall?1.05-x-(y<1.9?1.25:0):.05-x);                        // the frame at both ends stands
        const open=(roof?.13:z>0?.10:.02)+(edge<.12?-.5:0),near=roof?hypot((x+1.35)*.6,z)*.35:hypot((x+1.35)*.55,(y-1.8)*.9)*.42;return near+(rough(x,y,z*.3,.85)-.42)*1.1-open},
      sag=(x,z)=>.34*step(1.15,.1,abs(x+1.35))*step(1.0,.2,abs(z));
    g=finer(B.geometry,(x,y,z)=>x<1.1&&y>1.25?.24:9);
    g=carve(g,gap,.10);
    g=bend(g,(x,y,z)=>{const[p,q,r]=buckle(.16,.55,1.3,2.0)(x,y,z);return[p,q-(y>2.1?sag(x,z):0),r]});
    g=carve(g,(x,y,z)=>y>2.62?-1:9);
    g=joined([g,shape(b=>{ // the frame that carried the sheet
      for(const s of[-1,1]){for(const x of[-2.44,-1.99,-1.42,-.86,-.30])b.bar([x,.98,s*1.02],[x+.02,2.20,s*(1.00-.03*noise(x,1,s,1))],.022,BURNT,6);for(const y of[1.36,2.20])b.bar([-2.48,y,s*1.01],[-.25,y+(y>2?.03:0),s*1.01],.020,BURNT,6)}
      for(const x of[-1.99,-1.42,-.86])b.tube([[x,2.22,-1.0],[x+.03,2.33-sag(x,.5),-.5],[x,2.36-sag(x,0),0],[x-.02,2.34-sag(x,.5),.5],[x,2.22,1.0]],.022,BURNT,6,16)})]);
    B.geometry=burn(g,(x,y,z)=>min(1,.70+.30*step(1.6,.5,hypot(x+1.35,y-2))+.75*(rough(x,y,z,1.0)-.3)));
    // inside: racks of bare tube, one stretcher has dropped
    I.geometry=burn(bend(carve(finer(I.geometry,(x,y,z)=>y>1.3&&abs(z)>.85||y>2.2?.28:.5,.03),gap,.10),buckle(.12,.5,1.1,2.1)),hot(.86,.5,.7));
    const lit=['litter_1','litter_2','litter_3'].map(n=>part(u,n)),lg=burn(lit[0].geometry,hot(.85,.5,.5));lit.forEach(m=>m.geometry=lg);lit[2].position.y=1.42;lit[2].rotation.z=.22;lit[1].rotation.x=.25;
    // doors blown open, one of the back pair is off
    for(const[n,a]of[['door_cab_right',.95],['door_cab_left',-.35],['door_left',-1.9]]){const p=part(u,n),m=p.children.find(c=>c.isMesh);m.geometry=burn(m.geometry,hot(.74,.6));p.rotation.y=a}
    const off=part(u,'door_right'),om=off.children.find(c=>c.isMesh),og=burn(om.geometry,hot(.72,.6));off.removeFromParent();
    const st=part(u,'step');st.children[0].geometry=burn(st.children[0].geometry,hot(.7,.6));
    onRims(u,{lost:['wheel_1_right'],lean:.045,nose:-.012});
    strewn(u,mat,{side:'right',links:0,seed:31,size:[2.6,1.1],bits:34,more(b,R){tyreAsh(u,b,R);
      for(const[x,z,w,d,ry]of[[-1.2,1.9,.9,.6,.3],[-.2,-1.8,.8,.5,1.1],[-2.9,-1.2,.7,.5,.5],[.6,2.2,.5,.4,2]])scrap(b,x,.12,z,w,d,TAN,R,.08,ry,.06,.28)}});
    const d=mesh(og.clone().translate(2.56,-1.63,-.5).rotateZ(-PI/2+.05).rotateY(.7),mat,'lost_door');d.position.set(-3.5,.10,1.2);u.root.add(d);
    wheelFlat(u,mat,2.7,1.75,tyre);
    u.root.traverse(o=>{if(o.isMesh)o.material=mat});
    return{...u,moving:[],glazing:undefined,still:true}}
};
