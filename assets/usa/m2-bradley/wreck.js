// The Bradley after a battle. Damaged: it still drives and shoots. Destroyed: burnt out where it stood.
// The real hull is aluminium under bolted steel plates. In a long fire the aluminium goes soft: the roof sags and the turret sinks into the hull
import * as THREE from 'three';
import {MAT,PAINT} from '../../../core/parts.js';
import {on,ARMOUR} from '../../../core/surface.js';
import {build,link,meta} from './unit.js';
import {bend,burn,carve,finer,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
import {shape,ball,crater,mesh,sheet,unmarked,sunk,strewn,wheelOff,hot} from '../../../core/wreck-tracked.js';
const {max,min,hypot,abs,sin,cos,PI}=Math,TAN=on(PAINT.usa.main,ARMOUR),TAN2=PAINT.usa.dark,{steel:STEEL}=MAT;

export const VERSIONS={
  'Damaged'(){const u=build(),H=u.root.children[0],T=u.turret.children[0];
    // the right side took a rocket: one bolted plate and the skirts under it are gone, the cable with them. The front mud flap is folded up
    let g=finer(H.geometry,(x,y,z)=>z>1.48&&x>-.95&&x<2.35?.34:x>2.8&&z>.9&&y<1.2?.2:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.35)*.45;if(z<1.506||x>2.30)return 9;
      if(z>1.582&&y>1.27&&y<1.56&&x<1.35&&x>-1.2)return .02-x+n*.4;                       // the cable and its clips, torn off half way
      if(y>1.128)return min(x>1.18?x-1.655:9,x<=1.18?.712-x+(y>1.62?n:n*.5):9);             // the plate
      return max(-(x+.07),x-2.222)},.11);                                                 // three skirts
    g=bend(g,(x,y,z)=>{const f=step(2.90,3.25,x)*step(.92,1.2,z)*step(1.0,.88,y),n=noise(x,y,z,.35),p=z>1.5&&y>1.12?step(-.25,.70,x)*step(.75,.70,x)*.10*step(1.85,1.3,y):0;return[x-f*.16*n,y+f*(.10+.22*n),z+f*.08*(n-.5)+p]});
    H.geometry=burn(joined([g,shape(b=>crater(b,1.10,1.50,1.503,-PI/2,.075,4))]),(x,y,z)=>max(step(1.55,.25,hypot((x-1.1)*.85,(y-1.42)*1.1)+(rough(x,y,z,.7)-.5)*1.0)*step(.9,1.45,z)*.82,step(1.0,.2,hypot(x+1.9,z-.3)+(rough(x,y,z,.6)-.5))*step(1.8,1.9,y)*.55));
    // the turret: the kit in the rack has burnt and one end of the rack is gone, the aerials are short stumps, the side bin is holed
    g=finer(T.geometry,(x,y,z)=>x<-1.1&&y<2.8?.3:x>-.95&&x<.2&&z>1.0?.4:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.35)*.5;let k=9;if(y>2.90&&x<-.9)k=(z>0?3.10:3.65)-y;if(x<-1.16)k=min(k,ball(x,y,z,-1.72,2.36,.62,.40)+n);return k},.10);
    g=bend(g,(x,y,z)=>{const k=x<-1.25?step(-.2,.7,z)*step(-1.2,-1.8,x):0;return[x+k*.14*(1+noise(x,y,z,.3)),y-k*.16*noise(z,x,y,.4),z-k*.10]});
    T.geometry=joined([burn(g,(x,y,z)=>max(step(-1.05,-1.45,x+(rough(x,y,z,.5)-.5)*.6)*.85,step(.85,.15,hypot(x-.45,y-2.25,z-1.0)+(rough(x,y,z,.35)-.5)*.5)*.75)),shape(b=>crater(b,-.40,2.24,1.345,-PI/2,.055,8))]);
    // a skirt hanging from one hinge, and the torn end of the cable
    u.root.add(mesh(burn(shape(b=>{b.at(1.86,1.12,1.61,.10,.03,-.40);b.at(.05,-.24,0);scrap(b,0,0,0,.72,.42,TAN,dice(12),PI/2,0,0,.10);b.pop();b.pop();
      b.tube([[.02,1.355,1.605],[.18,1.30,1.64],[.30,1.05,1.68],[.34,.72,1.70],[.42,.42,1.74]],.015,STEEL,7,24)}),(x,y,z)=>.15+.4*rough(x,y,z,.4)),sheet(meta),'loose_skirt'));
    return u},

  'Destroyed'(){const u=build(),H=u.root.children[0],T=u.turret.children[0],G=u.gun.children[0],mat=sheet(meta,.35);unmarked(u.root);
    const part=n=>u.moving.find(m=>m.name===n).node,ramp=part('ramp'),box=part('missile_launcher');
    // how far the soft roof has gone down: most round the turret and over the troops behind it
    const sag=(x,z)=>.46*step(2.0,.75,hypot((x+.45)*.72,z*1.02))+.10*step(1.5,.6,abs(z))*step(1.7,.6,x)*step(-3.1,-2.4,x)*noise(x,0,z,.6);
    let g=finer(H.geometry,(x,y,z)=>y>1.70&&abs(z)<1.6?.24:abs(z)>1.48?.36:x>2.7&&abs(z)>.9?.25:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.45)*.6;let k=9;
      // a hole burnt through the roof behind the turret, and the plates and skirts that fell off when their bolts let go
      if(y>1.80&&abs(z)<1.45)k=min(k,hypot((x+1.95)*.72,(z-.12)*.9)-.60+n*.7);
      if(abs(z)>1.506&&y>1.128)k=min(k,z>0?max(x+1.17,-2.09-x)+(y>1.7?n*.4:0):max(x-1.655,.70-x));
      if(abs(z)>1.506&&y>1.128&&z>0)k=min(k,max(x-1.66,.70-x));
      if(abs(z)>1.53&&y<=1.128)k=min(k,z<0?max(x-2.23,-1.58-x):max(x-.70,-.82-x));
      if(abs(z)>1.584&&y>1.2&&y<1.6)k=-1;                                                  // tools and cable
      return k},.10);
    g=bend(g,(x,y,z)=>{const d=y>1.45?sag(x,z)*step(1.45,1.88,y):0,f=step(2.75,3.25,x)*step(.9,1.2,abs(z))*step(1.25,1.0,y),n=noise(x,y,z,.45),side=abs(z)>1.3?step(1.2,1.75,y)*step(1.9,.4,abs(x+.5)):0,w=abs(z)>1.52&&y<1.14?step(1.12,.68,y)*(.03+.20*noise(x*.8,0,z>0?3:8,1.0)):0;
      return[x-f*.10*n,y-d-f*(z>0?.20:-.08)*n-side*.05*n,z+Math.sign(z)*(w-side*.13*(.5+n))]});
    g=joined([g,shape(b=>{const R=dice(5);
      // seen through the hole: the floor, burnt seat frames, and ribs of the roof still bridging it
      b.box(-1.95,.62,0,2.0,.04,1.9,.006,CHAR);for(let i=0;i<14;i++)lump(b,-2.75+R()*1.6,.68,-.8+R()*1.6,.20,SOOTY,R);
      for(const s of[-1,1])for(let i=0;i<4;i++){const x=-2.65+i*.42;b.bar([x,.66,s*.80],[x+R()*.08,1.20+R()*.2,s*(.86+R()*.05)],.016,BURNT);b.bar([x,1.0,s*.82],[x+.34,1.0-R()*.12,s*.82],.014,BURNT)}
      for(const x of[-2.28,-1.62])b.tube([[x,1.66,-.86],[x+R()*.1,1.50-R()*.1,-.25],[x,1.52-R()*.1,.30],[x,1.68,.88]],.020,BURNT,6,14);
      crater(b,.95,1.45,1.503,-PI/2,.11,21)})]);
    H.geometry=burn(g,(x,y,z)=>min(1,.66+.34*step(2.0,.8,hypot(x+1.2,z))*step(1.2,1.7,y)+.75*(rough(x,y,z,1.3)-.3)));
    ramp.children[0].geometry=burn(ramp.children[0].geometry,hot(.70,.7));ramp.rotation.z=.62;
    // the turret has sunk with the roof. Its hatches are blown open, the rack behind is bare wire
    g=finer(T.geometry,(x,y,z)=>y>2.66&&x<-.4?.12:y>2.5?.4:x<-1.15?.4:z>1.02&&abs(x)<.6?.2:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.4)*.6;let k=9;if(y>2.86&&x<-.45)k=2.80+(z-.6)*.55+n*.16-y;if(x<-1.20&&y>2.02&&y<2.75&&abs(z)<.80&&x>-1.845)k=min(k,hypot(x+1.55,0)<.24&&y>2.12?-1:9);if(y>2.66&&hypot(x-.02,z-.46)<.42)k=min(k,-1);if(y>2.56&&x>.3)k=min(k,ball(x,y,z,.55,2.72,-.5,.32)+n);
      if(z>1.08)k=min(k,ball(x,y,z,.05,2.4,1.3,.36)+n);return k},.09);
    g=bend(g,(x,y,z)=>{const c=x<-1.18?step(-1.15,-1.8,x):0;return[x,y-c*.24*noise(1,y,z,.5),z]});
    g=joined([g,shape(b=>{b.at(.02,2.575,.46,0,0,PI/2).lathe([[0,.43],[.03,.43],[.03,.33],[-.12,.32],[-.12,0]],30,TAN2,[TAN2,TAN2,CHAR,CHAR]).pop();b.at(-.44,2.72,.52,0,.15,1.20).post(0,-.03,0,.33,.055,TAN2,26,.012).pop();crater(b,.62,2.28,.86,-.95,.09,31)})]);
    T.geometry=burn(g,(x,y,z)=>min(1,.64+.30*step(.3,-1.4,x)+.65*(rough(x,y,z,1.1)-.3)));
    G.geometry=burn(G.geometry,(x,y,z)=>.88+.4*(rough(x,y,z,.8)-.5));u.gun.rotation.z=-.20;
    box.children[0].geometry=burn(box.children[0].geometry,hot(.78,.6,.6));box.rotation.x=.16;
    u.turret.position.set(-.16,-.36,.05);u.turret.rotation.set(.075,.34,.085,'YXZ');
    sunk(u,{side:'left',lost:[2,5]});
    strewn(u,mat,{side:'left',link,seed:17,size:[3.2,1.6],more(b,R){
      // plates and skirts lying where they fell
      for(const[x,z,ry,rx]of[[-1.5,2.05,.10,.05],[1.25,2.15,-.12,-.04],[1.1,-2.35,.2,.03]])b.at(x,.06,z,rx,ry,.02).box(0,0,0,.90,.075,.72,.012,TAN).pop();
      for(const[x,z,ry]of[[.1,2.35,.3],[-.7,-2.2,-.2],[.5,-2.9,.9],[-1.6,-2.5,.4]])scrap(b,x,.10,z,.74,.42,TAN,R,.06,ry,.04,.10);
      scrap(b,-2.2,.12,2.9,.8,.6,BURNT,R,.1,.6,.1,.25);b.at(2.7,.05,2.5,0,.5,.04).post(0,0,0,.33,.055,TAN2,26,.012).pop()}});
    wheelOff(u,mat,3.7,-2.35);
    // it no longer turns with its vehicle, so the battle may draw it as one piece with the hull
    return{...u,turret:null,gun:null,moving:[],still:true}}
};
