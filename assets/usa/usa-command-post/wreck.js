// The mobile command post after a battle. Damaged: it still drives and can unpack. Destroyed: burnt out where it stood.
// The body is thin sheet on a light frame, full of radios and cables: the fire eats through the walls and the roof falls in
import {PAINT} from '../../../core/parts.js';
import {on,ARMOUR} from '../../../core/surface.js';
import {build,meta} from './unit.js';
import {burntFront} from '../hemtt/wreck.js';
import {bend,burn,carve,finer,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
import {shape,ball,mesh,sheet,unmarked,strewn,hot,round,pocks,unglazed,onRims,tyreAsh,wheelFlat} from '../../../core/wreck-wheeled.js';
const {max,min,hypot,abs,sin,cos,PI}=Math,PLATE=on(PAINT.usa.main,ARMOUR);
const part=(u,n)=>u.root.getObjectByName(n),X0=-3.86,X1=.84,FL=1.58,HI=3.40,W=1.13,MID=(X0+X1)/2; // the body: back, front, floor, roof, half width

export const VERSIONS={
  'Damaged'(){const u=build(),B=part(u,'cabin'),K=part(u,'kit');
    // a rocket went into the right side: a hole with the sheet curled outwards, dark behind it, and the dish has holes
    const HX=-1.75,HY=2.45;let g=finer(B.geometry,round([HX,HY,W,.95,.17]));
    g=carve(g,(x,y,z)=>z<W-.12?9:hypot((x-HX)*.85,y-HY)-.36+torn(x,y,z,.34)*.6,.07);
    g=bend(g,(x,y,z)=>{const k=z>W-.12?step(.85,.30,hypot((x-HX)*.85,y-HY)):0,n=noise(x,y,z,.25);return[x,y+k*.05*(n-.5),z+k*.17*(.25+n)]});
    B.geometry=joined([burn(g,(x,y,z)=>z>.4?step(1.5,.35,hypot((x-HX)*.8,y-HY-.12)+(rough(x,y,z,.6)-.5)*.9)*.92:0),
      shape(b=>{const R=dice(3);b.box(HX,HY,W-.42,1.3,1.15,.5,.02,CHAR);for(let i=0;i<4;i++)b.box(HX-.36+i*.25,HY-.05+R()*.1,W-.15,.18,.30+R()*.3,.05,.01,BURNT);for(let i=0;i<5;i++)b.tube([[HX-.3+R()*.6,HY+.32,W-.12],[HX-.3+R()*.6,HY+R()*.2,W-.02+R()*.1],[HX-.3+R()*.6,HY-.2-R()*.2,W-.10]],.010,SOOTY,5,10);
        pocks(b,-3.0,HY+.05,W+.052,-PI/2,8,1.3,.9,5)})]);
    g=finer(K.geometry,round([-.24,4.05,0,.55,.12]),.02);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.22)*.5;return min(ball(x,y,z,-.1,4.35,.45,.24)+n,ball(x,y,z,-.3,4.0,-.25,.08)+n*.5)},.05);
    K.geometry=burn(g,(x,y,z)=>step(.9,.2,hypot(x-(-.24),y-(4.05),z-(0))+(rough(x,y,z,.3)-.5)*.6)*.6);
    return u},

  'Destroyed'(){const u=build(),B=part(u,'cabin'),K=part(u,'kit'),mat=sheet(meta,.35),tyre=u.running.wheels[0].node.children[0].geometry;unmarked(u.root);unglazed(u);burntFront(u);
    {const D=part(u,'deck');D.geometry=burn(D.geometry,hot(.76,.6))}
    const sag=(x,z)=>.62*step(2.5,.2,abs(x-MID))*step(W,.25,abs(z)),wall=(x,y,z)=>abs(z)>W-.10&&y>FL+.12,roof=(x,y,z)=>y>HI-.12&&abs(z)<W-.14;
    let g=finer(B.geometry,(x,y,z)=>y>FL+.25?.34:9);
    // the frame at both ends stands. In between the sheet is eaten away, most of all on the right
    g=carve(g,(x,y,z)=>{const R=roof(x,y,z);if(!R&&!wall(x,y,z))return 9;const end=min(x-X0,X1-x)-.35,near=R?hypot((x-MID)*.5,z)*.40:hypot((x-MID)*.42,(y-(FL+HI)/2-.1)*.8)*.42;return near+(rough(x,y,z*.3,1.2)-.40)*1.7-(R?.10:z>0?.22:.02)+(end<.1?.6:0)},.13);
    g=bend(g,(x,y,z)=>{const n=noise(x,y,z,.8),k=step(FL+.3,HI,y)*step(2.9,1.0,abs(x-MID));return[x+k*.10*(n-.5),y-(y>HI-.35?sag(x,z):0)-k*.06*n,z+(abs(z)>W-.2?Math.sign(z)*k*(.30*(noise(x,y,Math.sign(z)*3,1.1)-.45)):0)]});
    g=joined([g,shape(b=>{const R=dice(9),rib=[];for(let i=0;i<7;i++)rib.push(X0+.35+i*(X1-X0-.7)/6);
      // the frame that carried the sheet, bent with the roof
      for(const x of rib){for(const s of[-1,1])b.bar([x,FL,s*(W-.05)],[x+.03,HI-.24,s*(W-.05-.05*noise(x,1,s,1))],.030,BURNT,6);const q=[];for(let i=0;i<=8;i++){const z=(W-.06)*(1-i/4);q.push([x+.03,HI-.08-(abs(i-4)>3?.14:0)-sag(x,z)*.95,z])}b.tube(q,.028,BURNT,6,20)}
      for(const s of[-1,1])for(const y of[FL+.62,FL+1.25])b.bar([X0+.1,y,s*(W-.04)],[X1-.1,y+.02,s*(W-.04)],.020,BURNT,6);
      // floor, racks of burnt radios along the left wall, a table and chairs, cables
      b.box(MID,FL+.01,0,X1-X0-.1,.03,W*2-.12,.004,CHAR);
      for(let i=0;i<4;i++){const x=X0+.85+i*1.02;for(const[a,c]of[[-.30,-.92],[.30,-.92],[-.30,-.45],[.30,-.45]])b.bar([x+a,FL,c],[x+a+R()*.06,FL+1.15+R()*.15,c+R()*.05],.016,BURNT,5);for(let k=0;k<4;k++)if(R()<.8)b.at(x,FL+.22+k*.29,-.69,(R()-.5)*.14,(R()-.5)*.2,(R()-.5)*.16).box(0,0,0,.54,.20,.42,.012,R()<.4?SOOTY:BURNT).pop()}
      b.at(MID+.3,FL+.55,.45,.10,.1,-.12).box(0,0,0,1.7,.03,.60,.006,BURNT).pop();for(const x of[-.45,.95])b.bar([MID+x,FL,.45],[MID+x+.05,FL+.55,.45],.025,BURNT,6);
      for(let i=0;i<20;i++)lump(b,X0+.4+R()*(X1-X0-.8),FL+.07,-.3+R()*1.2,.16+R()*.22,SOOTY,R);
      for(let i=0;i<9;i++){const x=X0+.6+R()*(X1-X0-1.2),z=-.6+R()*1.3;b.tube([[x,HI-.10-sag(x,z),z],[x+R()*.3-.15,FL+1.1,z+R()*.2],[x+R()*.4-.2,FL+.5+R()*.4,z+R()*.3-.1]],.011,SOOTY,5,12)}})]);
    B.geometry=burn(g,(x,y,z)=>min(1,.66+.34*step(3.2,.8,abs(x-MID))+.75*(rough(x,y,z,1.2)-.3)));
    // what stood on the roof has sunk with it. The aerials are gone
    g=carve(finer(K.geometry,(x,y,z)=>y>HI?.8:9,.002),(x,y,z)=>y>HI+.62&&(x<-3||x>.3)?-1:y>4.75?-1:9,.09);
    K.geometry=burn(bend(g,(x,y,z)=>{const k=y>HI-.1?1:0,d=sag(x,z*.6);return[x,y-k*d-k*.05*noise(x,1,z,.5),z+k*.10*step(HI,HI+.9,y)]}),hot(.76,.65,.9));
    onRims(u,{lost:['wheel_3_right'],lean:.035,nose:.010});
    strewn(u,mat,{side:'right',links:0,seed:71,size:[5.1,1.35],bits:46,more(b,R){tyreAsh(u,b,R);
      for(const[x,z,w,d,ry]of[[MID,2.5,1.5,.9,.2],[MID-2,2.2,1.0,.6,1.3],[MID-.6,-2.4,1.2,.7,.6],[2.4,-2.2,.7,.4,2]])scrap(b,x,.14,z,w,d,PLATE,R,.08,ry,.06,.26)}});
    wheelFlat(u,mat,-1.2,2.55,tyre);
    u.root.traverse(o=>{if(o.isMesh)o.material=mat});
    return{...u,glazing:undefined,still:true}}
};
