// The Russian war factory broken, burnt out and half built.
// Damaged: shell holes in the brick and the roof, and the top of the chimney shot off. Destroyed: the saw-tooth roof has come down into
// the hall, the brick has fallen out of its concrete frame, and the chimney stands broken over it. Half-built: slab, concrete frame,
// brick walls part of the way up, and the chimney still growing inside its scaffold.
import * as THREE from 'three';
import * as K from '../../../core/base.js';
import {MAT} from '../../../core/parts.js';
import {surfaceMat,surfacesReady,Surfaced as Builder,STEEL as STEEL_SHEET} from '../../../core/surface.js';
import {bend,burn,carve,finer,heap,joined,lump,scrap,rough,torn,noise,step,dice,BURNT} from '../../../core/wreck.js';
import {build,leaf,meta,GRN,GRN2,S,X0,X1,Z0,Z1,ZC,VA,PK,N,P,XB,PL,DZ,DW,DH,WX,WW,WY,roofAt,BRICK,MORTAR,CAST,ROOF,CONCRETE,CONCRETE_DARK} from './unit.js';
const {max,min,hypot,abs,sin,cos,floor,PI}=Math,{shade,mix}=K,shape=f=>{const b=new Builder();f(b);return b.geometry()},{fitting:DARK,steel:STEEL,canvas:CANV,olive:OLV,headLight:WHT}=MAT;
const GREY=mix(CONCRETE_DARK,DARK,.35),DUST=mix(MORTAR,BRICK[1],.35),CX=-8.3,CZ=-7.75;   // CX, CZ: the chimney
// takes the finished building apart: every mesh by name, copies included
const start=(dust=1)=>{const u=build(),mat=surfaceMat({...meta,dust}),by={};mat.userData.dust=dust;mat.side=THREE.DoubleSide;u.root.traverse(o=>{if(o.isMesh&&o.name){by[o.name]=o;o.material=mat}});const drop=(...n)=>{for(const k of n)(typeof k==='string'?by[k]:k).removeFromParent()},add=(g,name)=>{const m=new THREE.Mesh(g,mat);m.name=name;m.castShadow=m.receiveShadow=true;u.root.add(m);return m},marks=()=>{const l=[];u.root.traverse(o=>{if(o.isMesh&&o.material.map)l.push(o)});return l};return{u,by,drop,add,marks}};
const done=u=>({root:u.root,spawn:u.spawn,sheets:surfacesReady(),still:true});
const atChimney=(x,y,z,r=1.25)=>hypot(x-CX,z-CZ)<r&&y>3.65;
// bricks that fell out one by one or still hang together in a lump
const bricks=(b,x,y,z,n,spread,R,up=()=>0)=>{for(let i=0;i<n;i++){const a=R()*2*PI,d=Math.sqrt(R())*spread,X=x+cos(a)*d,Z=z+sin(a)*d,m=shade(BRICK[(R()*4)|0],.8+R()*.4),k=R()<.22?2:1;b.at(X,y+up(X,Z)+.05,Z,(R()-.5)*.8,R()*PI,(R()-.5)*.8).box(0,0,0,.26*k,.088*k,.13*k,.006,m).pop()}};
const rods=(b,x,y,z,n,R,len=.6)=>{for(let i=0;i<n;i++){const X=x+(R()-.5)*.3,Z=z+(R()-.5)*.3,a=R()*6;b.tube([[X,y-.3,Z],[X+cos(a)*.05,y+len*.4,Z+sin(a)*.05],[X+cos(a)*len*.5,y+len*(.5+R()*.4),Z+sin(a)*len*.4]],.014,BURNT,5,5)}};

// what the chimney stands on. The boiler house hides it as long as it has a roof
const pier=b=>[0,1,2,3].forEach(i=>K.onWall(b,['front','back','left','right'][i],i<2?CX+(i?-.92:.92):CX+(i===2?.92:-.92),0,i<2?CZ+(i?-.92:.92):CZ+(i===2?-.92:.92),b=>K.factoryBrick(b,1.84,S,3.54,{t:.3,mats:BRICK,mortar:MORTAR,seed:51+i})));

export const VERSIONS={
  'Damaged'(){const{u,by,drop,add}=start(),R=dice(43);
    // four hits: the roof, the right wall, the top corner at the front, and the wall by the boiler house. The fifth took the chimney's top
    const HITS=[[.1,9.1,1.6,1.9],[-4.0,5.4,Z1,1.45],[X1,8.3,Z0+.3,1.75],[3.9,3.3,Z0,1.15]],off=(x,y,z,grow=0)=>{let k=9;for(const[a,c,d,r]of HITS)k=min(k,hypot(x-a,(y-c)*(a===.1?.7:1),z-d)-r-grow+torn(x,y,z,.9)*1.2);return k};
    const soot=(x,y,z)=>{let h=0;for(const[a,c,d,r]of HITS){const up=y>c?.45:1;h=max(h,step(r+1.9,r-.3,hypot(x-a,(y-c)*up,z-d)+(rough(x,y,z,1.2)-.5)*1.8)*.85)}return h};
    for(const n of['hall','inside','fronts','roof']){const deep=n==='inside'?.16:0;by[n].geometry=burn(carve(by[n].geometry,(x,y,z)=>off(x,y,z,deep),n==='roof'?.3:.22,.06),n==='inside'?(x,y,z)=>max(soot(x,y,z),.42*step(1.5,4.5,y)):soot,{rust:.5})}
    by.window_glass.geometry=carve(by.window_glass.geometry,(x,y,z)=>y>VA?(x>-3&&x<3?torn(x,y,z,.7):9):z>0?(x>-7?torn(x,y,z,.5)+.05:9):x>-1?torn(x,y,z,.6):9,.2);
    by.annex.geometry=burn(carve(by.annex.geometry,(x,y,z)=>atChimney(x,y,z)?12.5+torn(x,y,z,.8)*2.2+(x-CX)*.9-y:9,.16,.05),(x,y,z)=>atChimney(x,y,z)?step(10.6,12.6,y)*.8:0,{rust:0});
    // what the holes show: rafters, bent bars of the concrete frame, sheets that hang down
    const bent=burn(shape(b=>{for(const z of[.1,1.6,3.1])b.tube([[-2.0,roofAt(-1.9)-.10,z],[-.8,roofAt(-.8)-.32,z+.1],[.7,roofAt(.7)-.45-R()*.3,z],[1.7,roofAt(1.7)-.1,z]],.055,GRN2,6,12);
      for(const y of[4.6,6.3])b.tube([[-5.6,y,Z1-.12],[-4.6,y-.10,Z1+.10],[-3.4,y+.05,Z1+.04],[-2.4,y,Z1-.12]],.018,BURNT,5,10);
      scrap(b,.9,roofAt(.9)-.35,1.9,1.2,.9,ROOF,R,.2,.3,.9,.3);scrap(b,-1.0,roofAt(-1)+.10,2.9,1.0,.8,ROOF,R,-.2,.6,.4,.3);rods(b,X1-.1,7.0,Z0+.2,5,R,.7);rods(b,X1-1.7,VA-.2,Z0+.1,4,R,.6)}),(x,y,z)=>.25+.6*rough(x,y,z,.8));
    add(joined([bent,burn(shape(b=>{const pile=(x,z,r,h,n,y=S)=>{const top=(X,Z)=>h*step(1,.1,hypot(X-x,Z-z)/r+(rough(X,1,Z,.8)-.5)*.7);heap(b,x-r*1.4,x+r*1.4,z-r*1.4,z+r*1.4,y,top,DUST,.28);bricks(b,x,y,z,n,r*1.35,R,top);for(let i=0;i<n/8;i++){const a=R()*6.28,d=R()*r;lump(b,x+cos(a)*d,y+top(x+cos(a)*d,z+sin(a)*d)+.05,z+sin(a)*d,.2+R()*.3,R()<.5?MORTAR:BRICK[1],R)}};
      pile(-4.0,5.45,1.0,.34,70);pile(6.75,-5.6,1.0,.38,70);pile(3.9,-6.95,.8,.26,46);pile(.2,1.2,1.1,.26,30);pile(-6.7,-7.6,1.0,.22,60,3.52);pile(-10.5,-8.6,.7,.24,40,S-.02)}),(x,y,z)=>.12+.45*rough(x,y,z,.9),{rust:0})]),'rubble');
    // one door leaf has dropped off its top hinge, a floodlight leans over
    for(const m of u.moving)if(m.name==='door_left'){m.node.rotation.y=.5;m.node.rotation.x=.04}
    by.floodlight_2.rotation.set(.05,by.floodlight_2.rotation.y,.38,'ZYX');
    by.slab.geometry=burn(finer(by.slab.geometry,(x,y,z,m)=>m>1.1&&y>.1?1.1:99,.12),(x,y,z)=>y<.1?0:max(step(2.4,.8,hypot(x+4.0,z-5.9)+(rough(x,1,z,1)-.5)*1.6),step(2.4,.6,hypot(x-7.2,z+5.4)+(rough(x,1,z,1)-.5)*1.6))*.6);
    return{...done(u),doors:u.moving}},

  'Destroyed'(){const{u,by,drop,add,marks}=start(.45),R=dice(79);marks().forEach(m=>drop(m));
    // how far each spot is from the corner that still stands (back left, by the chimney), and how high the brick reaches there.
    // Bricks break off in steps, and hold on beside the concrete columns
    const far=(x,z)=>hypot(x-X0,(z-Z0)*1.15),post=x=>min(...XB.map(q=>abs(x-q))),H=(x,z)=>{const i=floor(x/.52+.5),k=floor(z/.52+.5),d=far(i*.52,k*.52),n=rough(i*.52,2,k*.52,2.6);return S+.7+9.6*step(9.0,4.2,d+(n-.5)*4)+3.4*n*n+1.7*step(1.3,.2,post(x))*step(.2,.6,n)+2.6*step(2.6,.9,hypot(x-X1,z-Z0))+1.9*step(2.2,.8,hypot(x-X1,z-Z1))+torn(x,0,z,.7)*.7},
      fire=(x,y,z)=>.40+1.1*(rough(x,y,z,2.0)-.42)-.25*step(5,1,far(x,z)),down=(x,z)=>step(3.6,7.2,far(x,z)),
      // each tooth of the roof fell as one stiff panel, at its own angle
      sink=(x,y,z)=>{const d=down(x,z),i=max(0,min(N-1,floor((x-X0-.02)/P))),cx=XB[i]+P/2,low=[2.2,1.9,1.3,1.0][i]+(x-cx)*[-.10,.24,-.06,.16][i]+(z-ZC)*[.10,-.13,.12,-.07][i]+torn(x,3,z,1.6)*.4,up=y-VA-(PK-VA)*max(0,min(1,(x-XB[i])/P));return[x+d*(.3+i*.15),max(S+.02,y+(low+up*.8-y)*(d<.02?0:min(1,.8+d*.2))),z+d*[.4,-.2,.3,.1][i]]};
    // the brick goes, the concrete columns stay: they break at heights of their own
    const column=(x,y,z)=>{const q=XB.reduce((a,c)=>abs(c-x)<abs(a-x)?c:a);return abs(x-q)<.38&&(abs(z-Z0)<.40||abs(z-Z1)<.40)?S+3.2+5.2*noise(q*1.7+.5,z>0?4.5:1.5,.5,1)+torn(x,0,z,.4)*.8:0};
    by.hall.geometry=burn(carve(by.hall.geometry,(x,y,z)=>max(H(x,z),column(x,y,z))-y,.24,.07,.5),fire,{rust:.25});
    by.roof.geometry=burn(bend(finer(carve(by.roof.geometry,(x,y,z)=>y<VA-.12?(x<X0+.2?H(x,z)-y:-1):min(far(x,z)<3.6?9:far(x,z)-5.2+torn(x,4,z,1.2)*2,far(x,z)<5?4.2-far(x,z)+torn(x,6,z,.9)*1.6:9,.26+torn(x,0,z,2.4)),.4,.12,1),1.5),(x,y,z)=>y<VA-.12?[x,y,z]:sink(x,y,z)),(x,y,z)=>.55+1.0*(rough(x,y,z,1.8)-.42));
    by.inside.geometry=burn(carve(by.inside.geometry,(x,y,z)=>y<S+.05?9:min(max(H(x,z)-.4,abs(z-ZC)>4.3?column(x,y,z>0?Z1:Z0)-.5:0)-y,(abs(z-ZC)>4.9||x<X0+.6?9:min(2.0+2*torn(x,y,z,1.5),y>5.8?-1:9)+3*step(5,3,far(x,z))-.4)),.5,.2,.8),(x,y,z)=>.85);
    by.fronts.geometry=burn(carve(by.fronts.geometry,(x,y,z)=>H(x,z)-.2-y,.3,.09,.6),(x,y,z)=>fire(x,y,z)+.2);
    // the boiler house has lost its roof, the chimney its upper half
    by.annex.geometry=burn(carve(by.annex.geometry,(x,y,z)=>hypot(x-CX,z-CZ)<1.42&&y>3.53?9.6+torn(x,y,z,.9)*3-(z-CZ)*1.3-y:x<-4?min(S+1.5+2.2*step(-6,-9,x)+torn(x,0,z,1.3)*2.2-y,y>3.2?-1:9):min(S+1.4+torn(x,0,z,1.8)*3-y,y>3?-1:9),.17,.06,.6),(x,y,z)=>hypot(x-CX,z-CZ)<1.42?.2+.7*step(6,9.5,y):fire(x,y,z)+.15,{rust:.3});
    // the gantry crane in the yard has folded towards the front
    by.yard.geometry=burn(bend(finer(by.yard.geometry,(x,y,z,m)=>m>.8&&y>1.2&&x>-6&&x<0?.8:99),(x,y,z)=>{if(x<-6||x>-.5||y<.7)return[x,y,z];const h=y-.7,a=.62*step(0,2.2,h),k=step(5.2,9.4,z);return[x+h*sin(a)+k*.5,.7+h*cos(a)-h*k*.38,z+h*.05*(1+k)]}),(x,y,z)=>.55+.8*(rough(x,y,z,1.4)-.4));
    by.slab.geometry=burn(finer(by.slab.geometry,(x,y,z,m)=>m>1.2&&y>.1?1.2:99,.12),(x,y,z)=>y<.1?.25:.42+.9*(rough(x,1,z,2.4)-.45));
    drop('window_glass','door_right_mesh','door_left_mesh','fan_1_mesh','fan_2_mesh','fence_panel_2','tank_diesel_2','floodlight_2');
    for(const n of['track_stack_1','tank_diesel_1','fence_panel_1','floodlight_1'])by[n].geometry=burn(by[n].geometry,(x,y,z)=>.72+.7*(rough(x*1.1,y,z,1.2)-.45));for(const k of[2,3])by['track_stack_'+k].geometry=by.track_stack_1.geometry;
    by.fence_panel_1.rotation.set(-PI/2+.10,0,.05);by.fence_panel_1.position.set(5.2,S+.10,-7.6);by.floodlight_1.rotation.set(0,by.floodlight_1.rotation.y,.5,'ZYX');
    // steel and concrete that hung under the roof
    add(burn(shape(b=>{pier(b);const m=shade(GRN,.8);for(const[a,c]of[[[-6.1,7.2,-5.4],[-2.4,2.2,-3.2]],[[-9.6,7.0,-1.2],[-5.6,2.2,1.6]],[[-5.6,2.3,3.6],[1.0,1.6,4.0]],[[1.6,1.9,-4.8],[7.2,.5,-3.0]],[[-1.4,1.9,-3.4],[2.8,2.6,.4]],[[2.2,1.2,2.8],[7.6,.40,4.1]]])K.iBeam(b,a,c,.30,.18,m,[0,1,0]);
      // the crane bridge lies across the hall
      b.at(-1.6,1.95,-.8,.12,.5,.08);for(const o of[-.45,.45])K.iBeam(b,[o,0,-4.2],[o,0,4.0],.50,.20,mix(m,K.SAFETY,.55),[0,1,0]);for(const z of[-4.2,4.0])b.box(0,0,z,1.9,.34,.24,.02,DARK);b.box(0,.38,.8,.9,.5,.7,.03,DARK);b.pop();
      // iron sticks out of the broken columns
      for(const x of XB)for(const z of[Z0,Z1]){const y=S+3.2+5.2*noise(x*1.7+.5,z>0?4.5:1.5,.5,1);if(y>H(x,z)-.4)rods(b,x+(x===X0?.14:x===X1?-.14:0),y-.1,z,5,R,.75)}}),(x,y,z)=>.70+.7*(rough(x,y,z,1.1)-.4)),'bent_steel');
    // door leaves: one flat on the apron, one against the rubble
    const L=burn(leaf(1),(x,y,z)=>.55+.9*(rough(x,y,z,1.2)-.4));L.computeBoundingBox();const mid=L.boundingBox.getCenter(new THREE.Vector3());L.translate(-mid.x,-mid.y,-mid.z);
    for(const[i,[x,y,z,rx,ry,rz]]of[[8.7,S+.16,-2.2,0,.28,PI/2-.03],[7.3,1.25,1.9,0,-.16,1.12]].entries()){const d=add(L,'door_leaf_'+(i+1));d.position.set(x,y,z);d.rotation.set(rx,ry,rz,'YXZ')}
    // rubble: a bed over the floor, higher along the fallen walls, then bricks, lumps and roof sheets on it
    const bed=(x,z)=>{const e=min(min(x-X0,X1-x),min(z-Z0,Z1-z)),n=rough(x,2,z,1.5),wall=step(1.9,0,abs(e))*(1-.6*step(5,2,far(x,z))),door=x>X1-1&&abs(z-DZ)<DW/2?.5:1;return max(0,(step(-1.9,.5,e+(n-.5)*1.8)*(.22+.75*n)+wall*1.0*n)*door*step(-2.3,-.6,e+(n-.5))-.10)},lie=(x,z)=>{const h=bed(x,z);return h&&max(0,h+torn(x,0,z,.7)*.35*min(1,h*4))};
    add(burn(shape(b=>{heap(b,X0-1.0,X1+2.6,Z0-2.3,Z1+2.3,S-.01,lie,DUST,.34);heap(b,-6.9,-3.6,-9.2,-6.6,S,(x,z)=>.7*step(1.5,.1,hypot(x+5.4,z+7.7)+(rough(x,1,z,.8)-.5)),DUST,.3)}),(x,y,z)=>.12+.6*rough(x,1,z,1.6),{rust:0}),'rubble_bed');
    add(burn(shape(b=>{for(let i=0;i<420;i++){const x=X0-.8+R()*(X1-X0+3.2),z=Z0-1.8+R()*(Z1-Z0+3.6),y=S+lie(x,z);if(y<S+.03&&R()<.6)continue;const s=.13+R()*R()*.7,q=R();if(q<.62)bricks(b,x,y,z,1,.01,R);else if(q<.86)lump(b,x,y+s*.12,z,s,[MORTAR,BRICK[0],BRICK[2],GREY][(R()*4)|0],R);else scrap(b,x,y+.14+s*.2,z,.6+s*2.2,.5+s*1.4,R()<.6?ROOF:BURNT,R,(R()-.5)*.9,R()*6,(R()-.5)*.9,.24)}
      // pieces of wall that fell in one slab
      for(const[x,y,z,rx,ry,rz,w,h]of[[-2.6,.62,5.5,-1.25,.1,.1,1.7,1.2],[2.9,.60,5.6,-1.35,-.2,-.05,1.4,1.0],[6.9,.62,-5.3,-1.2,1.4,0,1.5,1.1],[1.2,.60,-7.2,1.3,.2,.1,1.6,1.1]]){b.at(x,S+y,z,rx,ry,rz);K.factoryBrick(b.at(-w/2,-h/2,0),w,0,h,{t:.30,mats:BRICK,mortar:MORTAR,seed:(x*7|0)+31});b.pop();b.pop()}
      for(let i=0;i<40;i++){const a=R()*2*PI,x=cos(a)*(9+R()*1.9),z=sin(a)*(7+R()*2);R()<.75?bricks(b,x,S-.02,z,2,.4,R):scrap(b,x,S+.10,z,.5+R()*.7,.4+R()*.5,ROOF,R,.1,R()*6,.1,.2)}}),(x,y,z)=>.25+.9*(rough(x,y,z,1.3)-.42),{rust:.4}),'rubble');
    return done(u)},

  'Half-built'(){const{u,by,drop,add,marks}=start();marks().forEach(m=>drop(m));
    // the concrete frame is up. Brick climbs from the back: whole at the back wall, lower bay by bay towards the front
    const course=.088,top=(x,z)=>{const back=x<X0+.45,i=max(0,min(N-1,floor((x-X0)/P))),left=z<ZC,stair=floor(((x-X0)%P)/.52)*course*2;return back?VA+.1:x>X1-.45?S+1.7+floor(abs(z-ZC)/.52)*course*2:left?[7.6,5.6,3.4,2.2][i]-stair:[6.4,4.2,2.6,1.7][i]-stair};
    const frame=(x,y,z)=>XB.some(q=>abs(x-q-(q===X0?.14:q===X1?-.14:0))<.225)&&(z<Z0+.09&&z>Z0-.2||z>Z1-.09&&z<Z1+.2)&&y<VA+.05;
    by.hall.geometry=carve(by.hall.geometry,(x,y,z)=>frame(x,y,z)&&z!==Z0&&z!==Z1?.5:min(top(x,z)-y,y>VA+.12?-1:9)+.001,.5,.02,.1);
    by.annex.geometry=carve(by.annex.geometry,(x,y,z)=>hypot(x-CX,z-CZ)<1.40&&y>3.53?7.4-y:x<-4&&z<Z0?(y>3.3?-1:S+1.4+course*2*floor(noise(x,0,z,1.4)*7)-y):-1,.4);
    drop('inside','fronts','roof','yard','window_glass','track_stack_1','track_stack_2','track_stack_3','tank_diesel_1','tank_diesel_2','tank_tooth_1','tank_tooth_2','tank_tooth_3','floodlight_2','door_right_mesh','door_left_mesh','fan_1_mesh','fan_2_mesh');
    const PRIME={...mix(DARK,GRN,.4,{r:.62,m:.3,p:.3}),sheet:STEEL_SHEET},WOOD=shade(CANV,1.05),R=dice(29);
    add(shape(b=>{pier(b);// columns inside, beams between them, and the rafters of the saw teeth
      for(const x of XB)for(const s of[-1,1]){const z=(s>0?Z1:Z0)-s*.36,X=x+(x===X0?.3:x===X1?-.3:0);b.box(X,(S+VA)/2,z,.42,VA-S,.42,.03,CAST);b.at(X,0,0,0,-PI/2,0).prism([[z-s*.21,5.3],[z-s*.72,5.75],[z-s*.72,6.12],[z-s*.21,6.12]],-.18,.18,.02,CAST).pop()}
      for(const s of[-1,1]){const z=(s>0?Z1:Z0)-s*.10;b.box((X0+X1)/2,VA-.06,z,X1-X0,.36,.40,.02,CAST);K.iBeam(b,[X0+.3,6.27,z-s*.75],[X1-.3,6.27,z-s*.75],.30,.22,PRIME)}
      for(const x of XB)K.iBeam(b,[x+(x===X0?.2:x===X1?-.2:0),VA+.24,Z0+.1],[x+(x===X0?.2:x===X1?-.2:0),VA+.24,Z1-.1],.40,.24,PRIME);
      for(let i=0;i<N;i++){const a=XB[i],c=XB[i+1];for(let k=0;k<6;k++){const z=Z0+.35+k*(Z1-Z0-.7)/5;K.beam(b,[a+.1,VA+.46,z],[c-.1,PK-.10,z],.10,.18,PRIME,[-(PK-VA),P,0],.008);b.box(c-.14,(VA+PK)/2+.15,z,.12,PK-VA-.45,.12,.008,PRIME)}K.beam(b,[c-.14,PK-.08,Z0+.2],[c-.14,PK-.08,Z1-.2],.14,.14,PRIME,[0,1,0],.008);
        // the first tooth has its boards on already, half of the second too
        if(i<2)K.beam(b,[a+.05,VA+.60,i?ZC-2.6:ZC],[c-.04,PK+.04,i?ZC-2.6:ZC],i?5.2:Z1-Z0-.3,.05,ROOF,[-(PK-VA),P,0],.006);else for(const t of[.25,.5,.75])K.beam(b,[a+P*t-.05,VA+.58+(PK-VA-.56)*t,ZC],[a+P*t+.05,VA+.61+(PK-VA-.56)*t,ZC],Z1-Z0-.4,.06,PRIME,[-(PK-VA),P,0],.004)}
      // frame of the great door
      for(const s of[-1,1])b.box(X1+.02,(S+DH)/2+.25,DZ+s*(DW/2+.27),.36,DH-S+.5,.50,.03,CAST);b.box(X1+.02,DH+.30,DZ,.36,.56,DW+1.0,.03,CAST);for(const s of[-1,1])for(let i=0;i<4;i++)b.bar([X1+(i%2?.16:-.12),VA-.1,s>0?Z1-.16+(i>1?.1:-.1):Z0+.16+(i>1?.1:-.1)],[X1+(i%2?.16:-.12),VA+.55,s>0?Z1-.16+(i>1?.1:-.1):Z0+.16+(i>1?.1:-.1)],.014,BURNT,5)}),'frame');
    add(shape(b=>{const run=(x0,x1,z,out,h,n)=>{for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;for(const o of[0,.95]){b.bar([x,S,z+out*o],[x,h+1.05,z+out*o],.026,STEEL,7);b.box(x,S+.012,z+out*o,.16,.024,.16,.003,DARK)}for(let y=2.1;y<=h+.01;y+=1.95)b.bar([x,y-.05,z],[x,y-.05,z+out*.95],.022,STEEL,6)}
        for(let y=2.1;y<=h+.01;y+=1.95){for(const o of[0,.95])b.bar([x0,y-.05,z+out*o],[x1,y-.05,z+out*o],.022,STEEL,6);for(const q of[.5,1.0])b.bar([x0,y+q,z+out*.95],[x1,y+q,z+out*.95],.020,STEEL,6);for(let i=0;i<n;i++)for(let k=0;k<4;k++)b.at(x0+(x1-x0)*(i+.5)/n,y,z+out*(.13+k*.225),0,(R()-.5)*.012,0).box(0,0,0,(x1-x0)/n+.12,.045,.21,.006,shade(WOOD,.8+R()*.35)).pop()}
        for(let i=0;i<n;i+=2)b.bar([x0+(x1-x0)*i/n,S+.1,z+out],[x0+(x1-x0)*(i+1)/n,h,z+out],.020,STEEL,6)};
      run(-9.9,1.8,Z1+.45,1,6.1,5);b.at(3.0,S,Z1+.95,0,0,.0);K.ladder(b,0,3.1,STEEL,{cage:0});b.pop();
      // round the growing chimney: four poles, two decks
      const q=1.25;for(const a of[-1,1])for(const c of[-1,1])b.bar([CX+a*q,c<0?S-.1:3.6,CZ+c*q],[CX+a*q,8.6,CZ+c*q],.026,STEEL,7);for(const y of[5.0,6.6,8.3])for(const s of[-1,1]){b.bar([CX-q,y,CZ+s*q],[CX+q,y,CZ+s*q],.022,STEEL,6);b.bar([CX+s*q,y,CZ-q],[CX+s*q,y,CZ+q],.022,STEEL,6)}for(const s of[-1,1])for(let k=0;k<2;k++){b.box(CX,6.64,CZ+s*(.95+k*.22),2.7,.045,.21,.006,shade(WOOD,.85+R()*.3));b.box(CX+s*(.95+k*.22),6.69,CZ,.21,.045,2.7,.006,shade(WOOD,.85+R()*.3))}}),'scaffold');
    // the site: pallets of brick, beams, a mixer, sand and timber
    add(shape(b=>{for(const[x,z,r,l]of[[8.0,7.4,.05,7],[9.6,7.5,-.08,5],[6.4,7.6,.1,3],[7.9,-7.6,.12,6],[-.6,8.0,.03,6]]){b.at(x,S,z,0,r,0);K.pallet(b,WOOD);for(let i=0;i<l;i++)for(let p=0;p<4;p++)for(let q=0;q<7;q++)if(!(i===l-1&&(q>4||p>2)))b.box(-.405+p*.27,.146+.046+i*.092,-.40+q*.134,.262,.086,.126,.005,shade(BRICK[(i*3+q+p*2)%4],.9+((i+q*2+p)%5)*.06));b.pop()}
      for(let i=0;i<3;i++)K.iBeam(b,[-4.0,S+.26,7.35+i*.34],[-9.1+i*.12,S+.26,7.35+i*.34],.30,.20,PRIME);for(const x of[-8.2,-4.8])b.box(x,S+.05,7.7,.14,.10,1.4,.008,WOOD);
      b.at(9.4,S,-4.4,0,.7,0);for(const z of[-.35,.35]){b.at(-.35,.24,z,0,PI/2,0).cyl(-.05,.05,.24,MAT.rubber,20,.02).pop();b.bar([-.35,.24,z],[.05,.95,z*.8],.028,K.SAFETY,7);b.bar([.05,.95,z*.8],[.55,.03,z],.028,K.SAFETY,7)}b.at(.05,1.02,0,0,0,.75).lathe([[-.42,0],[-.42,.24],[-.18,.36],[.12,.36],[.46,.20],[.46,.17],[.10,.31],[-.36,.2],[-.36,0]],24,mix(K.SAFETY,GRN,.4)).pop();b.box(-.42,.78,0,.34,.32,.40,.03,DARK);b.pop();
      heap(b,8.0,11.0,-3.6,-1.0,S-.02,(x,z)=>.75*step(1.15,0,hypot(x-9.6,(z+2.3)*1.15)+(rough(x,1,z,.6)-.5)*.15),shade(mix(WHT,CANV,.55,{r:.97,p:.2,m:0}),.62),.16);
      for(let i=0;i<7;i++)b.at(8.7+(i%3)*.02,S+.05+(i/3|0)*.06,1.2+(i%3)*.26,0,(R()-.5)*.05,0).box(0,0,0,3.2,.05,.23,.006,shade(WOOD,.8+R()*.3)).pop();
      bricks(b,7.2,S-.02,6.3,14,.8,R);for(const x of[.9,1.7])K.barrel(b,x,S,8.1,OLV)}),'site');
    // where its roof starts and ends, and how high the eaves are
    return{...done(u),rise:[X0,X1,VA]}}
};
