// The war factory broken, burnt out and half built.
// Damaged: shell holes in the roof and a wall, the frames show through. Destroyed: the roof has come down into the hall and one corner
// still stands. Half-built: slab, block plinth and the whole steel frame, with the first cladding on.
import * as THREE from 'three';
import * as K from '../../../core/base.js';
import {PAINT,MAT} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,STEEL as STEEL_SHEET} from '../../../core/surface.js';
import {bend,burn,carve,finer,heap,placed,joined,lump,scrap,rough,torn,noise,step,dice,BURNT,SOOTY} from '../../../core/wreck.js';
import {build,leaf,meta,S,X0,X1,Z0,Z1,EAVE,RIDGE,ZC,PL,DZ,DW,DH,FR,slope,SHEET,FRAME,CONCRETE,CONCRETE_DARK,TAN,TAN2} from './unit.js';
const {max,min,hypot,abs,sin,cos,PI,sign}=Math,{shade,mix}=K,shape=f=>{const b=new Builder();f(b);return b.geometry()},{fitting:DARK,steel:STEEL,canvas:CANV,olive:OLV,headLight:WHT}=MAT;
const DUSTY=shade(CONCRETE,.9),GREY=mix(CONCRETE_DARK,DARK,.35);
// takes the finished building apart: every mesh by name, copies included
const start=(dust=1)=>{const u=build(),mat=surfaceMat({...meta,dust}),by={};mat.userData.dust=dust;mat.side=THREE.DoubleSide;u.root.traverse(o=>{if(o.isMesh&&o.name){by[o.name]=o;o.material=mat}});const drop=(...n)=>{for(const k of n)(typeof k==='string'?by[k]:k).removeFromParent()},add=(g,name,shadow=true)=>{const m=new THREE.Mesh(g,mat);m.name=name;m.castShadow=shadow;m.receiveShadow=true;u.root.add(m);return m},marks=()=>{const l=[];u.root.traverse(o=>{if(o.isMesh&&o.material.map)l.push(o)});return l};return{u,by,drop,add,marks}};
const done=u=>({root:u.root,spawn:u.spawn,sheets:surfacesReady(),still:true});
// one steel frame of the hall: two columns and two rafters. k: how much of it there is, for each side
const frame=(b,x,m)=>{for(const s of[-1,1]){const z=ZC+s*((Z1-Z0)/2-.40),e=(Z1-Z0)/2-.4;K.iBeam(b,[x,S,z],[x,EAVE-.12,z],.30,.20,m,[0,0,1]);K.iBeam(b,[x,RIDGE-.36-slope*e,z],[x,RIDGE-.36,ZC],.32,.18,m,[0,1,s*slope]);b.at(x,0,0,0,-PI/2,0).prism([[z,EAVE-1.1],[z-s*.95,EAVE-.10+slope*.4-.2],[z,EAVE-.1]],-.012,.012,.003,m).pop();b.box(x,S+.03,z,.46,.05,.50,.008,DARK)}};
const rods=(b,x,y,z,n,R,len=.6)=>{for(let i=0;i<n;i++){const X=x+(R()-.5)*.9,Z=z+(R()-.5)*.3,a=R()*6;b.tube([[X,y-.3,Z],[X+cos(a)*.05,y+len*.4,Z+sin(a)*.05],[X+cos(a)*len*.5,y+len*(.5+R()*.4),Z+sin(a)*len*.4]],.012,BURNT,5,5)}};

export const VERSIONS={
  'Damaged'(){const{u,by,drop,add,marks}=start(),R=dice(41);
    // three hits: the roof over the door, the right wall, and the corner of the office. h > 0 is outside the holes
    const HITS=[[1.9,8.7,1.7,2.1],[-4.6,5.6,4.95,1.45],[2.2,2.9,-8.9,1.5],[6.0,7.0,3.5,1.0]],off=(x,y,z,grow=0)=>{let k=9;for(const[a,c,d,r]of HITS)k=min(k,hypot(x-a,(y-c)*(c>8?.8:1),z-d)-r-grow+torn(x,y,z,1.1)*1.5);return k};
    const soot=(x,y,z)=>{let h=0;for(const[a,c,d,r]of HITS){const up=y>c?.45:1;h=max(h,step(r+2.1,r-.3,hypot(x-a,(y-c)*up,z-d)+(rough(x,y,z,1.2)-.5)*1.8)*.85)}return h};
    for(const n of['hall','inside','fronts','office','roof_kit']){const g=n==='inside'?by[n].geometry:finer(by[n].geometry,(x,y,z,m)=>m>1.2&&soot(x,y,z)>.02?1.2:99,.12);by[n].geometry=burn(carve(g,(x,y,z)=>off(x,y,z,n==='inside'?.12:0),n==='inside'?.3:.28,n==='inside'?.08:.07),n==='inside'?(x,y,z)=>max(soot(x,y,z),.42*step(1.5,4.5,y)):soot,{rust:.5})}
    by.window_glass.geometry=carve(by.window_glass.geometry,(x,y,z)=>z>0?(x>-1?torn(x,y,z,.5)+.05:-1):x<-6?torn(x,y,z,.6)+.1:9,.2);
    // what the holes show: the frame behind, bent, with torn cladding hanging from it
    const hung=burn(shape(b=>{for(const[x,z0,z1]of[[1.7,ZC,Z1-.4]])K.iBeam(b,[x,RIDGE-.40,z0],[x+.1,RIDGE-.55-slope*(z1-ZC)*.5,(z0+z1)/2],.32,.18,shade(TAN2,.7)),K.iBeam(b,[x+.1,RIDGE-.55-slope*(z1-ZC)*.5,(z0+z1)/2],[x,EAVE-.25,z1],.32,.18,shade(TAN2,.7));
      for(const z of[.2,1.3,2.4])b.tube([[-.8,RIDGE-.25-slope*abs(z-ZC),z],[1,RIDGE-.45-slope*abs(z-ZC)-R()*.4,z+.1],[2.4,RIDGE-.4-slope*abs(z-ZC)-R()*.3,z],[4.6,RIDGE-.25-slope*abs(z-ZC),z]],.05,shade(TAN2,.6),6,14);
      for(const y of[4.9,6.2])b.tube([[-6.4,y,4.72],[-5,y-.1,4.95],[-4,y+.08,4.9],[-2.8,y,4.72]],.045,shade(TAN2,.7),6,12);
      scrap(b,-3.5,4.5,5.16,1.0,1.3,SHEET,R,PI/2-.25,0,.5,.18);scrap(b,-5.7,6.7,5.10,.8,1.0,SHEET,R,PI/2+.1,0,-.3,.2);scrap(b,3.6,8.62,2.6,1.3,1.1,SHEET,R,-.5,.3,.25,.28);scrap(b,.1,8.72,2.4,.9,1.2,SHEET,R,.5,.1,-.3,.28)}),(x,y,z)=>.25+.6*rough(x,y,z,.8));
    // rubble under each hole
    add(joined([hung,burn(shape(b=>{const pile=(x,z,r,h,n)=>{heap(b,x-r*1.4,x+r*1.4,z-r*1.4,z+r*1.4,S,(X,Z)=>h*step(1,.1,hypot(X-x,Z-z)/r+(rough(X,1,Z,.8)-.5)*.7),GREY,.28);for(let i=0;i<n;i++){const a=R()*6.28,d=Math.sqrt(R())*r*1.3,s=.10+R()*R()*.34;const X=x+cos(a)*d,Z=z+sin(a)*d;R()<.72?lump(b,X,S+h*step(1.1,.1,d/r)*.8+s*.2,Z,s,R()<.5?CONCRETE:CONCRETE_DARK,R):scrap(b,X,S+h*step(1.1,.1,d/r)+.08,Z,s*4,s*2.6,SHEET,R,R()*.4,R()*6,R()*.4,.25)}};
      pile(-4.6,5.75,1.0,.30,24);pile(2.6,-9.05,.85,.35,24);pile(2.0,1.4,1.4,.35,34)}),(x,y,z)=>.35*rough(x,1,z,1))]),'rubble');
    // the far door leaf has jumped its hinge, a floodlight leans over
    for(const m of u.moving)if(m.name==='door_left_outer'){m.node.rotation.y=.42;m.node.rotation.x=.045}else if(m.name==='door_left_inner')m.node.rotation.y=-.95;
    by.floodlight_1.rotation.set(.06,by.floodlight_1.rotation.y,.42,'ZYX');by.container_1.position.x-=.05;
    by.slab.geometry=burn(finer(by.slab.geometry,(x,y,z,m)=>m>1.1&&y>.1?1.1:99,.12),(x,y,z)=>y<.1?0:max(step(2.6,.8,hypot(x+4.6,z-6.0)+(rough(x,1,z,1)-.5)*1.6),step(2.4,.6,hypot(x-2.4,z+9.1)+(rough(x,1,z,1)-.5)*1.6))*.6);
    return{...done(u),doors:u.moving}},

  'Destroyed'(){const{u,by,drop,add,marks}=start(.45),R=dice(77);marks().forEach(m=>drop(m));
    // how far each spot is from the corner that still stands (back left), and how high the walls reach there
    // The cladding tears along its sheets, so the walls end in steps of one sheet, 1.2 m wide
    const far=(x,z)=>hypot(x-X0,(z-Z0)*1.15),H=(x,z)=>{const i=Math.floor(x/1.2+.5),k=Math.floor(z/1.2+.5),d=far(i*1.2,k*1.2),one=noise(i*3.7+.5,1.5,k*5.3+.5,1);return S+1.0+7.3*step(8.6,5.0,d+(one-.5)*3.2)+(one>.62?2.0*one:one*.9)+2.9*step(2.4,1.2,hypot(x-X1,z-Z0))+1.5*step(2.2,.8,hypot(x-X1,z-Z1))+torn(x,0,z,1.1)*1.1},
      fire=(x,y,z)=>.50+1.1*(rough(x,y,z,2.0)-.42)-.32*step(5,1,far(x,z))*(y>5?1:.4),down=(x,z)=>step(4.2,8.8,far(x,z)),
      // the roof lies in the hall as three stiff panels, each at its own angle
      sink=(x,y,z)=>{const d=down(x,z),i=x<-4?0:x<1.2?1:2,cx=[-7,-1.4,3.6][i],low=[1.7,1.75,1.25][i]+(x-cx)*[-.22,.13,-.10][i]+(z-ZC)*[.10,-.12,.16][i]+.22*abs(((x*.45+z*.2)%1+1)%1-.5)+torn(x,3,z,1.6)*.35,up=y-EAVE-slope*((Z1-Z0)/2-abs(z-ZC));
        return[x+d*.35,y+(low+up*.8-y)*(d<.02?0:min(1,.72+d*.3)),z+d*.4]};
    const hall=by.hall.geometry,walls=carve(finer(hall,(x,y,z,m)=>m>2.4?2.4:99,.15),(x,y,z)=>min(H(x,z)-y,EAVE-.02-y),.32,.10);
    const lid=(g,size)=>bend(finer(g,size),sink),roof=lid(carve(carve(hall,(x,y,z)=>min(y-EAVE-.03,X1-.1-x,x-X0-.12),.4),(x,y,z)=>min(.24+torn(x,0,z,2.4),far(x,z)<4.2?9:far(x,z)-6.0+torn(x,4,z,1.2),far(x,z)<6?4.7-far(x,z)+torn(x,6,z,.9)*1.4:9,min(abs(x+4),abs(x-1.2))-.12),.4,.12),1.5);
    by.hall.geometry=joined([burn(walls,fire),burn(roof,(x,y,z)=>.55+1.0*(rough(x,y,z,1.8)-.42))]);
    by.inside.geometry=burn(carve(by.inside.geometry,(x,y,z)=>y<S+.05?9:min(H(x,z)-.5-y,min(2.2+2*torn(x,y,z,1.5),y>6.2?-1:9)+3*step(5,3,far(x,z))-.4),.6,.3,.8),(x,y,z)=>.9);
    by.fronts.geometry=burn(carve(by.fronts.geometry,(x,y,z)=>H(x,z)-.15-y,.35,.1),fire);
    by.roof_kit.geometry=burn(bend(finer(carve(by.roof_kit.geometry,(x,y,z)=>x<X0+.02?H(x,z)-y:hypot(x+7.3,z+3.5)<.62?9:x>4.4||hypot(x+3.5,z+3.5)<.62||far(x,z)<6.4&&far(x,z)>4.6?-1:.02+torn(x,y,z,1.8),.5,.15,.8),1.8),(x,y,z)=>x<X0+.02||hypot(x+7.3,z+3.5)<1.1?[x,y,z]:sink(x,y,z)),(x,y,z)=>.8);
    // the office on the left has burnt down to its walls
    by.office.geometry=burn(carve(by.office.geometry,(x,y,z)=>min(S+1.1+2.6*step(-4,-9,x)+torn(x,0,z,1.6)*1.9-y,y>3.0?torn(x,0,z,1.2)+.12:9),.2),(x,y,z)=>.62+.8*(rough(x,y,z,1.6)-.4));
    // right side: the canopy has folded, the fuel tank has burst
    by.yard.geometry=burn(bend(carve(finer(by.yard.geometry,(x,y,z,m)=>m>.9&&(y>2.9||x>5.7&&y>.6)?.9:99),(x,y,z)=>x>5.5&&z>5.6&&y>.7?hypot(x-8.4,(y-2.1)*1.1,z-7.3)-1.15+torn(x,y,z,.8)*1.2:9,.16),(x,y,z)=>{if(x<-3.3||x>3.6||z<4.9)return x>3.6&&x<5.6&&z>4.9?[x+y*y*.035,y-y*y*.02,z+y*.10]:[x,y,z];const k=step(5.1,8.8,z)*step(1.4,3.4,y);return[x+k*.8+y*.05,y-k*(1.7+.7*noise(x,1,z,1.5)),z+k*.45]}),(x,y,z)=>x>5?.95:.60+.7*(rough(x,y,z,1.4)-.4));
    by.slab.geometry=burn(finer(by.slab.geometry,(x,y,z,m)=>m>1.2&&y>.1?1.2:99,.12),(x,y,z)=>y<.1?.25:.42+.9*(rough(x,1,z,2.4)-.45));
    drop('window_glass','air_conditioner_2','ventilator_1_mesh','ventilator_2_mesh','ventilator_3_mesh','door_right_outer_mesh','door_right_inner_mesh','door_left_outer_mesh','door_left_inner_mesh','floodlight_2');
    for(const n of['container_1','air_conditioner_1','generator_1','track_stack_1','floodlight_1'])by[n].geometry=burn(by[n].geometry,(x,y,z)=>.72+.7*(rough(x*1.1,y,z,1.2)-.45));for(const[a,o]of[['air_conditioner_3','air_conditioner_1'],['track_stack_2','track_stack_1'],['track_stack_3','track_stack_1'],['floodlight_3','floodlight_1']])by[a].geometry=by[o].geometry;
    by.air_conditioner_1.position.set(-5.4,S+.12,-9.0);by.air_conditioner_1.rotation.set(.3,.6,1.2);by.air_conditioner_3.position.set(.2,S+.55,-7.6);by.air_conditioner_3.rotation.set(.35,.2,-.3);by.floodlight_1.rotation.set(1.40,by.floodlight_1.rotation.y,.1);by.floodlight_1.position.y=S+.1;by.floodlight_3.rotation.z=.13;by.container_1.rotation.set(0,.07,.02);by.blast_wall_3.rotation.set(-PI/2+.12,0,.1);by.blast_wall_3.position.set(9.0,S+.25,-7.0);
    // steel: the frames near the standing corner are upright, the others have folded
    const m=shade(TAN2,.7),gone=(x,z)=>down(x,z);
    add(burn(shape(b=>{for(const x of FR)for(const s of[-1,1]){const z=ZC+s*((Z1-Z0)/2-.40),d=gone(x,z),q=noise(x*3.1+.5,s*4+.5,2.5,1);if(d<.3){K.iBeam(b,[x,S,z],[x,EAVE-.12,z],.30,.20,m,[0,0,1]);K.iBeam(b,[x,EAVE-.3,z],[x+.15,EAVE-.05,z-s*2.2],.32,.18,m,[0,1,0]);K.iBeam(b,[x+.15,EAVE-.05,z-s*2.2],[x+.7,EAVE-1.3,z-s*3.4],.32,.18,m,[0,1,0]);continue}
        // all of them were pushed the same way, towards the front, and snapped at different heights
        const top=2.0+q*3.6,lean=.12+.35*q;K.iBeam(b,[x,S,z],[x+lean*.25,top*.6,z],.30,.20,m,[0,0,1]);K.iBeam(b,[x+lean*.25,top*.6,z],[x+lean*top*.6,top,z-s*.25*q],.30,.20,m,[0,0,1])}
      for(const[a,c]of[[[-8.8,7.3,-5.6],[-2.6,2.3,-3.7]],[[-9.5,6.7,-1.6],[-3.6,1.9,.6]],[[-6,2.4,3.4],[1.2,1.5,4.1]],[[1.6,1.9,-4.8],[7.4,.4,-3.2]],[[-4.2,1.5,2.4],[-3.1,3.9,4.7]],[[-1.4,1.9,-3.6],[2.8,2.5,.6]],[[2.2,1.0,2.6],[7.4,.34,4.0]]])K.iBeam(b,a,c,.20,.10,m,[0,1,0]);
      // the crane bridge lies across the hall
      b.at(-1.4,1.75,-1.0,.13,.55,.09);for(const o of[-.45,.45])K.iBeam(b,[o,0,-4.2],[o,0,4.0],.50,.20,mix(m,K.SAFETY,.5),[0,1,0]);for(const z of[-4.2,4.0])b.box(0,0,z,1.9,.34,.24,.02,DARK);b.box(0,.38,.8,.9,.5,.7,.03,DARK);b.pop();rods(b,X1,1.6,3.6,6,R);rods(b,-1,2.2,Z1,7,R)}),(x,y,z)=>.70+.7*(rough(x,y,z,1.1)-.4)),'bent_steel');
    // door leaves: one flat on the apron, one against what is left of the frame
    const L=burn(leaf(1,1),(x,y,z)=>.55+.9*(rough(x,y,z,1.2)-.4)),c=L.boundingBox??(L.computeBoundingBox(),L.boundingBox),mid=c.getCenter(new THREE.Vector3());L.translate(-mid.x,-mid.y,-mid.z);
    for(const[x,y,z,rx,ry,rz]of[[8.9,S+.09,-1.7,0,.32,PI/2-.03],[7.5,.95,2.3,0,-.18,1.18],[4.4,1.5,-2.6,.2,.9,1.3]]){const d=add(L,'door_leaf_'+(x|0));d.position.set(x,y,z);d.rotation.set(rx,ry,rz,'YXZ')}
    // rubble: a bed over the whole floor, higher along the fallen walls, then broken blocks and sheets on it
    const bed=(x,z)=>{const inX=min(x-X0,X1-x),inZ=min(z-Z0,Z1-z),e=min(inX,inZ),n=rough(x,2,z,1.5),wall=step(1.9,0,abs(e))*(1-.6*step(5,2,far(x,z))),door=x>X1-1&&abs(z-DZ)<DW/2?.5:1;return max(0,(step(-1.7,.5,e+(n-.5)*1.8)*(.20+.75*n)+wall*.85*n)*door*step(-2.2,-.6,e+(n-.5))-.10)};
    add(burn(shape(b=>heap(b,X0-2.0,X1+2.4,Z0-2.2,Z1+2.2,S-.01,(x,z)=>{const h=bed(x,z);return h&&max(0,h+torn(x,0,z,.7)*.35*min(1,h*4))},GREY,.34)),(x,y,z)=>.25+.6*rough(x,1,z,1.6)),'rubble_bed');
    add(burn(shape(b=>{for(let i=0;i<270;i++){const x=X0-1.3+R()*(X1-X0+3.4),z=Z0-1.6+R()*(Z1-Z0+3.2),y=S+bed(x,z);if(y<S+.03&&R()<.6)continue;const s=.13+R()*R()*.75;R()<.74?lump(b,x,y+s*.12,z,s,[CONCRETE,CONCRETE_DARK,DUSTY,GREY][(R()*4)|0],R):scrap(b,x,y+.14+s*.2,z,.6+s*2.2,.5+s*1.4,R()<.6?SHEET:BURNT,R,(R()-.5)*.9,R()*6,(R()-.5)*.9,.24)}
      for(let i=0;i<34;i++){const a=R()*2*PI,x=cos(a)*(9+R()*2.2),z=sin(a)*(7+R()*2.2);R()<.6?lump(b,x,S+.04,z,.10+R()*.22,CONCRETE,R):scrap(b,x,S+.10,z,.5+R()*.7,.4+R()*.5,SHEET,R,.1,R()*6,.1,.2)}}),(x,y,z)=>.42+.95*(rough(x,y,z,1.3)-.42)),'rubble');
    return done(u)},

  'Half-built'(){const{u,by,drop,add,marks}=start();marks().forEach(m=>drop(m));
    // blocks are up all round. Cladding: the back wall and the first two bays of the left side. Roof: the two bays at the back
    const joint=x=>x<FR[2]-.02,keep=(x,y,z)=>{if(y<=PL+.07)return PL+.07-y+.001;const back=x<X0+.45,left=z<Z0+.62&&x<FR[1];if(y>EAVE-.35)return max(FR[1]+.05-x,-9);return back||left?.5:-.5};
    by.hall.geometry=carve(by.hall.geometry,keep,.5);
    by.office.geometry=carve(by.office.geometry,(x,y,z)=>S+.02+.2*Math.round(1.15/.2+(x<-5?4:x<-1?2:0))-y,.3);
    by.window_glass.geometry=carve(by.window_glass.geometry,(x,y,z)=>x<X0+.4?1:-1,.5);
    drop('inside','fronts','roof_kit','yard','generator_1','air_conditioner_1','air_conditioner_2','air_conditioner_3','track_stack_1','track_stack_2','track_stack_3','floodlight_2','door_right_outer_mesh','door_right_inner_mesh','door_left_outer_mesh','door_left_inner_mesh','ventilator_1_mesh','ventilator_2_mesh','ventilator_3_mesh');
    const PRIME={...mix(DARK,TAN2,.22,{r:.62,m:.3,p:.3}),sheet:STEEL_SHEET},WOOD=shade(CANV,1.05),R=dice(23);
    add(shape(b=>{for(const x of FR)frame(b,x,PRIME);
      for(const s of[-1,1]){for(const d of[.8,1.9,3.0,4.1,5.0])b.box((FR[0]+FR[4])/2,RIDGE-.14-slope*d,ZC+s*d,FR[4]-FR[0],.14,.06,.006,PRIME);for(const y of[3.45,4.9,6.4,7.7])b.box((FR[0]+FR[4])/2,y,ZC+s*((Z1-Z0)/2-.18),FR[4]-FR[0],.13,.06,.006,PRIME);
        const z=ZC+s*((Z1-Z0)/2-.4);b.bar([FR[2],S+.4,z],[FR[3],EAVE-.5,z],.022,STEEL,6);b.bar([FR[3],S+.4,z],[FR[2],EAVE-.5,z],.022,STEEL,6);K.iBeam(b,[FR[0],6.5,z-s*.4],[FR[4],6.5,z-s*.4],.30,.20,shade(K.SAFETY,.8));for(const x of FR)b.box(x,6.3,z-s*.22,.16,.20,.5,.01,PRIME)}
      K.iBeam(b,[X1-.2,DH+.2,DZ-DW/2],[X1-.2,DH+.2,DZ+DW/2],.3,.2,PRIME);for(const s of[-1,1])K.iBeam(b,[X1-.2,S,DZ+s*DW/2],[X1-.2,DH+.2,DZ+s*DW/2],.2,.2,PRIME,[1,0,0])}),'steel_frame');
    // scaffold along the front half of the left wall, and before the front
    add(shape(b=>{const run=(x0,x1,z,out,h,n)=>{for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;for(const o of[0,.95]){b.bar([x,S,z+out*o],[x,h+1.05,z+out*o],.026,STEEL,7);b.box(x,S+.012,z+out*o,.16,.024,.16,.003,DARK)}for(let y=2.1;y<=h+.01;y+=1.95)b.bar([x,y-.05,z],[x,y-.05,z+out*.95],.022,STEEL,6)}
        for(let y=2.1;y<=h+.01;y+=1.95){for(const o of[0,.95])b.bar([x0,y-.05,z+out*o],[x1,y-.05,z+out*o],.022,STEEL,6);for(const q of[.5,1.0])b.bar([x0,y+q,z+out*.95],[x1,y+q,z+out*.95],.020,STEEL,6);for(let i=0;i<n;i++)for(let k=0;k<4;k++)b.at(x0+(x1-x0)*(i+.5)/n,y,z+out*(.13+k*.225),0,(R()-.5)*.012,0).box(0,0,0,(x1-x0)/n+.12,.045,.21,.006,shade(WOOD,.8+R()*.35)).pop()}
        for(let i=0;i<n;i+=2)b.bar([x0+(x1-x0)*i/n,S+.1,z+out],[x0+(x1-x0)*(i+1)/n,h,z+out],.020,STEEL,6)};
      run(-5.9,5.9,Z1+.55,1,6.1,5);b.at(X1+.55,0,ZC,0,PI/2,0);run(-5.4,5.4,0,1,6.1,4);b.pop();
      b.at(6.25,S,5.45,0,0,.0);K.ladder(b,0,3.1,STEEL,{cage:0});b.pop()}),'scaffold');
    // the site: stacks of cladding, blocks, beams, a mixer and timber
    add(shape(b=>{for(let k=0;k<2;k++){b.at(-6.6+k*2.2,S,7.5,0,.04-k*.1,0);for(const x of[-.6,.6])b.box(x,.05,0,.12,.10,2.0,.008,WOOD);for(let i=0;i<9-k*4;i++)for(let q=0;q<7;q++)b.box((q-3)*.27,.13+i*.045,0,i===8-k*4?.15:.268,.036,3.0-.02*(i%3),.006,shade(SHEET,.92+.03*(i%4)));b.pop()}
      for(const[x,z,r,l]of[[8.0,7.4,.05,4],[9.5,7.6,-.08,2],[7.9,-7.6,.12,3]]){b.at(x,S,z,0,r,0);K.pallet(b,WOOD);for(let i=0;i<l;i++)for(let p=0;p<2;p++)for(let q=0;q<4;q++)if(!(i===l-1&&q>1&&p))b.box(-.30+p*.6,.146+.10+i*.205,-.375+q*.25,.58,.195,.235,.010,shade(CONCRETE,.9+((i*3+q+p)%4)*.05));b.pop()}
      for(let i=0;i<4;i++)K.iBeam(b,[3.2,S+.26,6.95+i*.30],[-1.9+i*.12,S+.26,6.95+i*.30],.30,.20,PRIME);for(const x of[-1.2,2.6])b.box(x,S+.05,7.4,.14,.10,1.6,.008,WOOD);
      // mixer
      b.at(9.4,S,-4.4,0,.7,0);for(const z of[-.35,.35]){b.at(-.35,.24,z,0,PI/2,0).cyl(-.05,.05,.24,MAT.rubber,20,.02).pop();b.bar([-.35,.24,z],[.05,.95,z*.8],.028,K.SAFETY,7);b.bar([.05,.95,z*.8],[.55,.03,z],.028,K.SAFETY,7)}b.at(.05,1.02,0,0,0,.75).lathe([[-.42,0],[-.42,.24],[-.18,.36],[.12,.36],[.46,.20],[.46,.17],[.10,.31],[-.36,.2],[-.36,0]],24,mix(K.SAFETY,TAN,.4)).pop();b.box(-.42,.78,0,.34,.32,.40,.03,DARK);b.pop();
      heap(b,8.0,11.0,-3.6,-1.0,S-.02,(x,z)=>.75*step(1.15,0,hypot(x-9.6,(z+2.3)*1.15)+(rough(x,1,z,.6)-.5)*.15),shade(mix(WHT,TAN,.55,{r:.97,p:.2,m:0}),.62),.16);
      for(let i=0;i<7;i++)b.at(8.7+(i%3)*.02,S+.05+(i/3|0)*.06,1.2+(i%3)*.26,0,(R()-.5)*.05,0).box(0,0,0,3.2,.05,.23,.006,shade(WOOD,.8+R()*.3)).pop();
      for(const x of[-9.6,-8.8])K.barrel(b,x,S,5.7,OLV)}),'site');
    // where its sheets start and end, and how high the eaves are
    return{...done(u),rise:[X0,X1,EAVE]}}
};
