// The BMP-3 after a battle. Damaged: it still drives and shoots. Destroyed: burnt out where it stood.
// The real one carries its shells in a ring on the floor under the turret, among the crew. When they burn, the turret is thrown off, the thin
// sides bulge outwards and the hatches and doors at the back are blown open
import * as THREE from 'three';
import {MAT,PAINT} from '../../../core/parts.js';
import {on,ARMOUR} from '../../../core/surface.js';
import {build,link,meta} from './unit.js';
import {bend,burn,carve,finer,joined,lump,scrap,noise,rough,torn,step,dice,BURNT,SOOTY,CHAR} from '../../../core/wreck.js';
import {shape,ball,crater,mesh,sheet,unmarked,sunk,strewn,wheelOff,hot} from '../../../core/wreck-tracked.js';
const {max,min,hypot,abs,sin,cos,PI}=Math,GRN=on(PAINT.russia.main,ARMOUR),GRN2=PAINT.russia.dark,{rubber:RUB}=MAT;
const RING=.15; // where the middle of the turret ring is

export const VERSIONS={
  'Damaged'(){const u=build(),H=u.root.children[0],T=u.turret.children[0];
    // a rocket went into the right side under the turret. The shovel and pick are gone, the rubber skirt is torn, the front mudguard is folded up
    let g=finer(H.geometry,(x,y,z,m)=>z>.9&&y>1.12&&hypot(x-.75,(y-1.38)*1.4)<.58+m*.45?.42:z>1.53&&y<1.2&&x<2?.6:x>2.4&&z>1.1&&y>.9&&y<1.45?.24:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.35)*.5;if(z>1.530&&y<1.20&&y>1.02)return max(-.35-x,x-1.60)+n;
      if(z<-1.503&&y>1.19&&y<1.40&&x>-.5&&x<1.9)return -1;                                        // the tow cable was lost
      if(y>1.44&&y<1.68&&x>.04&&x<1.42&&z>1.428+(1.555-y)*.5)return -1;return 9},.10);            // the shovel: it hangs by one strap below
    g=bend(g,(x,y,z)=>{const d=z>1.2&&y>1.18?step(.58,.10,hypot(x-.75,(y-1.38)*1.4)):0,f=step(2.75,3.3,x)*step(1.26,1.36,z)*step(.85,1.0,y)*step(1.24,1.18,y),n=noise(x,y,z,.35),r=z>1.52&&y<1.2?step(-1.3,-.4,x)*step(-.2,-.35,x)*.10:0;
      return[x-f*.20*n,y+f*(.10+.26*n)-r*1.2,z-d*.14*(.7+n)+f*.08*(n-.5)+r]});
    H.geometry=burn(joined([g,shape(b=>crater(b,.75,1.36,1.375,-PI/2,.085,4,-.12))]),(x,y,z)=>max(step(1.55,.3,hypot((x-.75)*.85,(y-1.35)*1.1)+(rough(x,y,z,.7)-.5)*1.0)*step(.9,1.35,z)*.84,step(1.2,.2,hypot(x+2.3,z+.9)+(rough(x,y,z,.6)-.5)*.9)*step(1.5,1.68,y)*.7));
    // the turret: a rocket has blown off the smoke launchers and two rows of armour blocks on the right, the kit behind is burnt, the aerials are short stumps
    g=finer(T.geometry,(x,y,z)=>x>.2&&z>.45&&y<2.2?.6:x<-.9?.5:9,.05);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.35)*.4;let k=9;if(y>2.62&&x<-.4)k=(z>0?2.78:3.3)-y;if(x<-.98)k=min(k,ball(x,y,z,-1.12,2.05,.40,.62)+n);
      const r=hypot(x,z),R=1.045-(y-1.86)*.50,t=Math.atan2(z,x);if(z>.5&&x>.15&&y<2.24&&(r>R+.055||r>R+.014&&t>.81&&t<1.58))k=-1;return k},.09); // the smoke launchers and one row of blocks
    T.geometry=joined([burn(g,(x,y,z)=>max(step(.95,.15,hypot(x-.62,y-1.95,z-.85)+(rough(x,y,z,.35)-.5)*.6)*.88,step(-.62,-.95,x+(rough(x,y,z,.5)-.5)*.6)*.85)),shape(b=>crater(b,.66,1.98,.80,-.88,.070,3,0))]);
    // the torn end of the skirt hangs down, and the shovel swings on its last strap
    u.root.add(mesh(burn(shape(b=>{b.at(1.86,1.10,1.565,.05,.02,.0);b.at(-.18,-.14,0,0,0,.42);scrap(b,0,0,0,.52,.17,RUB,dice(12),PI/2,0,0,.15);b.pop();b.pop();b.bar([.22,1.52,1.46],[.02,.92,1.60],.014,MAT.canvas,8);b.at(-.02,.78,1.635,.08,0,-.32).box(0,0,0,.17,.24,.012,.004,MAT.fitting).pop()}),(x,y,z)=>.12+.4*rough(x,y,z,.4)),sheet(meta),'loose_skirt'));
    return u},

  'Destroyed'(){const u=build(),H=u.root.children[0],IN=u.root.children[1],T=u.turret.children[0],G=u.gun.children[0],mat=sheet(meta,.35);unmarked(u.root);
    const part=n=>u.moving.find(m=>m.name===n).node;
    // hull: the ring is a torn hole, the sides bulge, the deck round it is lifted, the driver's hatch is off
    let g=finer(H.geometry,(x,y,z)=>y>1.1&&hypot(x-RING,z)<1.5&&abs(z)<1.1?.30:y>1.5&&hypot(x-RING,z)<1.9?.30:abs(z)>1.05&&x>-3.0&&x<2.6&&y>1.05?.34:x>2.5&&abs(z)>1?.25:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.45)*.6;let k=9;
      if(y>1.12)k=hypot(x-RING,z)-(y<1.22?.98:1.02-n*.40);  // the deck, and the floor of the deck under it
      if(y>1.685&&hypot(x-1.72,z)<.40)k=min(k,-1);
      if(abs(z)>1.53&&y<1.21&&y>1.0)k=min(k,(z>0?max(-1.9-x,x-.6):max(-.4-x,x-2.4))+n);          // rubber skirts
      if(z>1.32&&y>1.18)k=min(k,ball(x,y,z,-.10,1.40,1.55,.34)+n*.7);                             // the right side is split
      return k},.10);
    g=bend(g,(x,y,z)=>{const r=hypot(x-RING,z),up=y>1.6?step(1.85,1.0,r):0,out=abs(z)>.95&&y>1.05?step(1.9,.3,abs(x-RING))*step(1.05,1.4,y):0,n=noise(x,y,z,.45),f=step(2.6,3.3,x)*step(1.26,1.36,abs(z));
      return[x-f*.12*n,y+up*(.04+.22*torn(x,2,z,.5)+.08)-f*(z>0?.24:-.10)*n,z+Math.sign(z)*out*(.10+.14*n)]});
    g=joined([g,shape(b=>{const R=dice(5);
      b.box(RING,.60,0,2.2,.04,2.04,.008,CHAR);for(let i=0;i<20;i++){const a=i/20*2*PI+R()*.1,r=.70+R()*.1;if(R()<.35)continue;b.at(RING+cos(a)*r,.76+R()*.05,sin(a)*r,R()*.6,-a+(R()-.5)*.7,PI/2+(R()-.5)*.6).cyl(-.24,.24,.050,R()<.4?SOOTY:BURNT,10,.01).pop()}
      for(let i=0;i<11;i++)lump(b,RING-.8+R()*1.6,.70,-.8+R()*1.6,.17,SOOTY,R);
      for(let i=0;i<7;i++)b.bar([RING-.8+R()*1.6,.66,-.7+R()*1.4],[RING-.8+R()*1.6,1.10+R()*.35,-.7+R()*1.4],.020,BURNT);
      crater(b,1.35,1.30,1.51,-PI/2,.10,21)})]);
    H.geometry=burn(g,(x,y,z)=>min(1,.64+.36*step(2.2,.9,hypot(x-RING,z))+.75*(rough(x,y,z,1.3)-.3)));IN.geometry=burn(IN.geometry,hot(.80,.5));
    // hatches and doors: thrown open past their stops, one door gone
    for(const[n,a]of[['roof_hatch_right',1.95],['roof_hatch_left',-1.25],['rear_door_left',-2.05]]){const p=part(n),m=p.children[0];m.geometry=burn(m.geometry,hot(.72,.7));p.rotation[n.startsWith('roof')?'x':'y']=a}
    const st=part('rear_steps');st.children[0].geometry=burn(st.children[0].geometry,hot(.7,.7));st.rotation.z=2.5;part('rear_door_right').removeFromParent();
    // the turret: what stood on the roof is crushed, the drum of guns is bent. It stands on its edge against the left side
    g=finer(T.geometry,(x,y,z)=>y>2.1||x<-.8?.4:9);
    g=carve(g,(x,y,z)=>{const n=torn(x,y,z,.4)*.6;let k=9;if(y>2.33)k=2.42+n*.4-y;if(x<-.97&&y<2.3)k=min(k,ball(x,y,z,-1.15,2.0,-.3,.55)+n);if(x>.3&&z>.35)k=min(k,ball(x,y,z,.85,2.05,.95,.38)+n);return k},.09);
    g=joined([g,shape(b=>{const R=dice(9);b.at(0,0,0,0,0,PI/2).lathe([[1.76,0],[1.76,.78],[1.66,.80],[1.66,.98],[1.76,1.0]],44,CHAR).pop();
      for(let i=0;i<36;i++){const a=i/36*2*PI;b.at(cos(a)*.92,1.65,sin(a)*.92,0,-a,0).box(0,0,0,.09,.05,.09,.008,BURNT).pop()}
      for(let i=0;i<6;i++){const a=R()*6,r=.45*R();b.bar([cos(a)*r,1.80,sin(a)*r],[cos(a)*r+(R()-.5)*.5,1.30-R()*.25,sin(a)*r+(R()-.5)*.5],.024,BURNT)}
      for(const s of[-1,1])b.box(-.05,1.50,s*.40,.32,.36,.04,.01,BURNT);b.box(-.08,1.32,0,.30,.05,.78,.01,SOOTY)})]);
    T.geometry=burn(g,(x,y,z)=>min(1,.66+.25*step(2.0,1.7,y)+.7*(rough(x,y,z,1.1)-.3)));G.geometry=burn(G.geometry,(x,y,z)=>.88-.2*step(1.0,2.7,x)+.5*(rough(x,y,z,.8)-.45));
    u.turret.position.set(-1.55,1.62,-1.02);u.turret.rotation.set(-1.92,.42,0,'YXZ');u.gun.rotation.z=-.05;
    sunk(u,{side:'left',lost:[3,6],keep:[u.turret]});
    strewn(u,mat,{side:'left',link,seed:23,size:[3.3,1.55],pitch:.150,start:[3.6,1.75],more(b,R){
      b.at(-4.3,.07,.7,.06,.9,.03).box(0,0,0,.06,.66,.62,.02,GRN).pop();b.at(2.9,.05,2.35,.05,.4,.06).post(0,0,0,.30,.05,GRN2,26,.012).pop();
      for(const[x,z,w,d,ry]of[[.4,2.45,.9,.5,.3],[-1.2,2.8,.7,.45,1.2],[1.9,-2.6,.8,.5,.5]])scrap(b,x,.12,z,w,d,GRN2,R,.08,ry,.06,.2);
      scrap(b,-.6,.06,2.05,1.3,.16,RUB,R,.02,.15,.02,.12);scrap(b,1.5,.07,-3.2,1.1,.16,RUB,R,.03,.8,.02,.15)}});
    wheelOff(u,mat,3.9,2.0);
    return{...u,turret:null,gun:null,moving:[],still:true}}
};
