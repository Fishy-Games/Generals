// Everything that dresses the LA map: palms, trees and scrub, wrecked and parked vehicles, street furniture, power lines, rubble and defences.
// This file says what stands where. dressing-plants.js and dressing-street.js draw it; dressing-palms.js and dressing-shapes.js hold the shapes
import * as THREE from 'three';
import {AVENUES,STREETS,LOTS,PLACES,BASES,BRIDGES,RAMPS,RIVER,FREEWAY,HILL_ROAD,WALK,height,hillRoadAt,hillRoads,inRiver,onRoad,riverX,seeded} from './land.js';
import {places,LANE,patch,vn,ss} from './dressing-places.js';
import {plants} from './dressing-plants.js';
import {street} from './dressing-street.js';
import {LENGTH,WIDTH,POLE} from './dressing-shapes.js';
const TAU=Math.PI*2;
export async function add(ctx){
  const{low=false}=ctx,P=places(),group=new THREE.Group();
  // the freeway's ramps and columns, and where units stand, if those parts of the map are there
  const plan=await import('./structures-plan.js').catch(()=>({})),forces=(await import('./forces.js').catch(()=>({}))).FORCES||[],{CRATERS=[]}=await import('./ground-paint.js').catch(()=>({}));
  const under=(x,z,m=0)=>P.underDeck(x,z,m)||!!plan.underRamp?.(x,z,m),troops=(x,z,r)=>forces.some(f=>Math.hypot(f.x-x,f.z-z)<r);
  let rnd=seeded('la-dressing');const R=(a=0,b=1)=>a+(b-a)*rnd(),pick=a=>a[rnd()*a.length|0],start=n=>{rnd=seeded('la-'+n)};
  const S=await street(ctx,P),put=S.put,shade=(a=.8,b=1.12)=>{const k=R(a,b);return[k,k*R(.96,1.01),k*R(.9,1)]};
  // the front (+z) of a shape turned toward the road, and an arm (+x) stretched over it
  const facing=(r,side)=>r.ns?(side<0?Math.PI/2:-Math.PI/2):side<0?0:Math.PI,over=(r,side)=>r.ns?(side<0?0:Math.PI):side<0?-Math.PI/2:Math.PI/2;
  const middle=x=>1-ss(120,560,Math.abs(x)); // how close to the middle of town, where the fighting was worst

  for(const c of CRATERS)P.hold(c.x,c.z,Math.min(7,c.r*1.15)); // nothing stands in a shell hole

  // ================= plants
  const L={};for(const n of['fanA','fanB','date','burnt','snap','agave','pear','olive','acacia','pine','cypress','bare','mastic','greywillow','broom','weed0','weed1','weed2','weed3'])L[n]=[];
  const tone=(k,v,warm=0)=>{const g=1+(rnd()-.5)*v;return[k[0]*g*(1+warm*rnd()),k[1]*g,k[2]*g*(1-warm*rnd())]};
  const grow=(n,x,z,s,c,o={})=>L[n].push({x,y:height(x,z)-(o.sink||0),z,r:o.r??R(0,TAU),s,h:o.h??s*R(.9,1.12),rx:o.rx||0,rz:o.rz||0,c});

  // ---- palms in rows. Every street has its own planting: [metres apart, share that still stand]
  start('palms');
  const rowOf=r=>r.name==='Grand Boulevard'?[16,.93]:r.name==='Ocean Drive'?[13,.94]:r.name?[25,.8]:r.ns&&r.w>=20?[18,.9]:r.ns?[27,.72]:[31,.5];
  const fanPalm=(x,z,h=R(.82,1.27),c=tone([1,1,1],.26,.12))=>{const s=.9+R()*.24;grow(R()<.55?'fanA':'fanB',x,z,s,c,{h:h*(.94+R()*.12),rx:R(-.025,.025),rz:R(-.025,.025)});P.hold(x,z,.8)};
  for(const r of P.roads){const[gapBy,share]=rowOf(r),tall=R(.9,1.18);for(const side of[-1,1])for(let t=r.from+R(0,gapBy);t<r.to;t+=gapBy*R(.88,1.12)){const[x,z]=P.at(r,t,side*(r.w/2+1.15)),g=P.gap(r,t),war=middle(x);
      if(g<5||!P.walk(x,z,.5)||under(x,z,5)||P.hit(x,z,2)||R()>share)continue;const q=R();
      if(q<.03+.05*war){L.burnt.push({x,y:height(x,z),z,r:R(0,TAU),s:R(.95,1.1),h:R(.75,1.2),rx:R(-.05,.05),rz:R(-.05,.05),c:tone([.6,.52,.47],.2)});P.hold(x,z,.8)}
      else if(q<.055+.08*war&&g>21){const back=R()<.5,turn=P.turnOf(r)+(back?Math.PI:0),dir=back?-1:1;let ok=true;for(let i=2;i<16;i+=2){const[a,b]=P.at(r,t+i*dir,side*(r.w/2+1.15));if(P.hit(a,b,1)||!P.walk(a,b,.2))ok=false}if(!ok){fanPalm(x,z);continue}grow('snap',x,z,1,tone([.95,.9,.85],.2),{r:turn,h:1});for(let i=0;i<16;i+=2){const[a,b]=P.at(r,t+i*dir,side*(r.w/2+1.15));P.hold(a,b,i>10?1.5:.6)}}
      else fanPalm(x,z,tall*R(.88,1.1))}}
  // groups on the sand and in open lots
  for(let i=0,k=0;i<400&&k<34;i++){const x=R(-960,960),z=R(582,618);if(inRiver(x,z,12)||Math.abs(x+330)<24||P.hit(x,z,5))continue;k++;fanPalm(x,z,R(.7,1.05));if(R()<.5&&!P.hit(x+3,z+2,2))fanPalm(x+R(2.5,4),z+R(-2,2),R(.6,1))}
  for(let i=0,k=0;i<900&&k<70;i++){const x=R(-980,980),z=R(-315,540);if(!P.open(x,z,1.6)||under(x,z,5))continue;k++;fanPalm(x,z,R(.55,1.05))}
  // stout date palms round the landmarks
  const datePalm=(x,z)=>{const s=R(.88,1.12);grow('date',x,z,s,tone([1,1,1],.22,.1),{h:s*R(.8,1.2),rx:R(-.02,.02),rz:R(-.02,.02)});P.hold(x,z,1.1)};
  for(const p of PLACES){const big={'city-hall':8,'union-station':9,observatory:11,'movie-palace':11,'stadium-lot':16}[p.id];if(!big)continue;const w=p.wide/2+3.4,d=p.deep/2+3.4;for(const[a,b,n]of[[1,0,d],[-1,0,d],[0,1,w],[0,-1,w]])for(let t=-n;t<=n;t+=big){if(p.id==='movie-palace'&&b>0)break;const x=p.x+(a?a*w:t+R(-.4,.4)),z=p.z+(b?b*d:t+R(-.4,.4));if(P.hit(x,z,3)||P.inLot(x,z,1.5)||onRoad(x,z,1)||inRiver(x,z,4)||under(x,z,4)||p.id==='observatory'&&(b>0&&Math.abs(t)<14||hillRoadAt(x,z)<7))continue;datePalm(x,z)}}
  for(const b of BASES)for(const e of[-1,1])for(let t=-105;t<=105;t+=15){const x=b.x+t,z=b.z+e*(b.deep/2+3);if(!onRoad(x,z,1)&&!P.inLot(x,z,1.5)&&!P.hit(x,z,3))R()<.8&&datePalm(x,z)}

  // ================= street furniture
  start('furniture');
  // traffic lights on arms over the junctions, two to a junction at opposite corners
  for(const a of AVENUES)for(const s of STREETS){if(!(s.w>=18||a.w>=20)&&R()<.4)continue;const flip=R()<.5;for(const q of[1,-1]){const x=a.x+q*(a.w/2+.75),z=s.z+q*(flip?-1:1)*(s.w/2+.75);if(onRoad(x,z,.3)||inRiver(x,z,3)||P.nearBase(x,z,2)||under(x,z,6)||P.hit(x,z,.6)||P.inLot(x,z,.5))continue;const along=R()<.5,turn=along?(q>0?Math.PI:0):(q*(flip?-1:1)>0?Math.PI/2:-Math.PI/2);
      put('signal',x,z,{turn:turn+R(-.06,.06),big:true,flat:false,tint:shade(.85,1.05),tip:R()<.12?[R(-.1,.1),0,R(-.12,.03)]:[0,0,0]});P.hold(x,z,.7)}}
  const nearby=(r,t,side,off,rad,tries=[0,2.4,-2.4,4.5])=>{for(const d of tries){const[x,z]=P.at(r,t+d,side*(r.w/2+off));if(P.gap(r,t+d)>1.5&&P.walk(x,z,.25)&&!P.hit(x,z,rad))return[x,z]}};
  for(const r of P.roads){const fancy=r.name==='Grand Boulevard'||r.name==='Ocean Drive'||r.ns&&Math.abs(r.c)===260,step=fancy?32:r.w>=18?38:47;
    for(const side of[-1,1])for(let t=r.from+(side>0?step/2:4);t<r.to;t+=step){const s=nearby(r,t,side,.62,1.1);if(!s||under(...s,3))continue;const q=R(),w=middle(s[0]);if(q<.05)continue;const hurt=q<.09+.12*w;put(fancy?'twin':'cobra',...s,{turn:over(r,side),big:true,flat:false,tint:shade(.85,1.1),tip:hurt?[R(-.22,.22),R(-.3,.3),R(-.3,.12)]:[R(-.012,.012),0,R(-.012,.012)]});P.hold(...s,.45)}
    const fix=(k,every,off,rad,o,chance=1)=>{for(const side of[-1,1])for(let t=r.from+R(5,every);t<r.to;t+=every*R(.7,1.3)){if(R()>chance)continue;const s=nearby(r,t,side,off,rad);if(!s||under(...s,-1)&&k==='shelter')continue;const f=typeof o==='function'?o(side,s):o;put(k,...s,{...f});P.hold(...s,rad)}};
    if(r.w>=18){fix('shelter',150,1.85,2.4,side=>({turn:facing(r,side),big:true,tint:shade(.85,1.1),flat:false}));fix('bench',62,1.9,1.2,side=>({turn:facing(r,side)+R(-.05,.05),tint:shade()}),.8)}
    fix('hydrant',95,.7,.5,()=>({turn:R(0,6),tint:pick([[.8,.62,.2],[.62,.2,.14],[.75,.72,.66]])}),.6);fix('trash',r.w>=18?70:150,.9,.6,()=>({tint:shade(.9,1.4),turn:R(0,6)}),.7);
    if(Math.abs(r.c)<400||r.w>=18)for(const side of[-1,1])for(let t=r.from+8;t<r.to;t+=6.4){const[x,z]=P.at(r,t,side*(r.w/2+.4));if(Math.abs(x)>410||Math.abs(z-60)>150||P.gap(r,t)<6||!P.walk(x,z,.2)||P.hit(x,z,.5)||R()<.25)continue;put('meter',x,z,{turn:facing(r,side),flat:false,tint:shade(.8,1),tip:R()<.12?[R(-.5,.5),0,R(-.3,.3)]:undefined})}}

  // ================= vehicles
  start('vehicles');
  const COLOURS=[[1,1,1],[.98,.97,.94],[.62,.63,.64],[.42,.43,.44],[.13,.13,.14],[.2,.2,.21],[.85,.78,.64],[.42,.12,.1],[.16,.22,.33],[.3,.42,.44],[.68,.52,.24],[.24,.3,.22],[.5,.4,.3]];
  const holds=(x,z,turn,l)=>{const n=Math.max(1,Math.round(l/2)),o=[];for(let i=0;i<=n;i++){const u=(i/n-.5)*(l-1.6);o.push([x+Math.cos(turn)*u,z-Math.sin(turn)*u])}return o};
  let count=0;const vehicle=(k,x,z,turn,burnt,o={})=>{const l=LENGTH[k],w=WIDTH[k],H=holds(x,z,turn,l);if(!o.anywhere&&(H.some(p=>P.hit(...p,1.05))||!P.lane(x,z,turn,l,w)||troops(x,z,9+l/2)))return false;for(const p of H)P.hold(...p,1.05);
    const tint=burnt?shade(.75,1.15):k==='bus'?pick([[1,.98,.94],[.85,.5,.2],[.8,.82,.84]]):k==='van'?pick([[1,1,.98],[.9,.86,.78],[.45,.3,.18]]):pick(COLOURS);put(k+(burnt?'X':''),x,z,{turn,tint:tint.map(v=>v*(burnt?1:R(.88,1.05))),big:true,r:1.5,...o});count++;return true};
  const kindNow=()=>pick(['sedan','sedan','sedan','hatch','hatch','suv','suv','pickup','pickup','van']);
  const drive=(r,side)=>r.ns?(side>0?Math.PI/2:-Math.PI/2):side>0?0:Math.PI; // which way traffic runs on each side
  // the jam on Grand Boulevard: two lanes a side, thickest in the middle of town
  {const r=P.roads.find(r=>r.name==='Grand Boulevard');for(const side of[-1,1])for(const lane of[6.05,9.05])for(let x=-640;x<640;){const k=R()<.055?'bus':kindNow(),l=LENGTH[k];x+=l/2+R(1.2,3.4);const thick=.16+.62*middle(x),skew=R()<.22?R(-.5,.5):R(-.07,.07);if(R()<thick&&!P.approach(x,60)&&P.gap(r,x)>-1&&!P.nearBase(x,60,30)){const off=lane+R(-.15,.35);vehicle(k,x,60+side*off,drive(r,side)+skew+(R()<.06?Math.PI:0),R()<.34)}x+=l/2}}
  // parked along the kerbs, some burnt out
  for(const r of P.roads){const ew=!r.ns;for(const side of[-1,1])for(let t=r.from+R(4,20);t<r.to;){const k=r.w>=18&&R()<.03?'bus':r.w<18?pick(['sedan','sedan','hatch','hatch','suv','pickup']):kindNow(),l=LENGTH[k],off=side*(r.w/2-WIDTH[k]/2+.02),[x,z]=P.at(r,t,off),busyness=.26+.3*middle(x);t+=l+(R()<busyness?R(1,3.5):R(10,42));
      if(P.gap(r,t-l)<l/2+3||P.approach(x,z)||!onRoad(x,z,0)||P.nearBase(x,z,ew?6:3)||plan.underRamp?.(x,z,2))continue;vehicle(k,x,z,drive(r,side)+R(-.035,.035),R()<.1+.24*middle(x))}}
  // drives, yards and car parks: square to the houses
  for(let i=0,k=0;i<2600&&k<190;i++){const x=R(-975,975),z=R(-312,540),turn=pick([0,1,2,3])*Math.PI/2+R(-.06,.06),v=kindNow();if(!P.open(x,z,2.4)||under(x,z,-1)||holds(x,z,turn,LENGTH[v]).some(p=>P.inLot(...p,1.2)))continue;if(vehicle(v,x,z,turn,R()<.25))k++}
  // stranded on the freeway, and a few on the branch above it
  {const y=plan.TOP??height(200,FREEWAY.z)+FREEWAY.up;for(const side of[-1,1])for(const lane of[3.4,7,10.6])for(let x=-985;x<985;){const k=R()<.04?'bus':kindNow(),l=LENGTH[k];x+=l/2+R(2,9);if(R()<.2+.24*middle(x))vehicle(k,x,FREEWAY.z+side*lane,(side>0?0:Math.PI)+(R()<.2?R(-.6,.6):R(-.05,.05)),R()<.35,{y,anywhere:!0});x+=l/2+R(0,14)}
    if(plan.branch)for(let s=14;s<plan.branch.len-60;s+=R(16,40)){const q=plan.branch.at(s),o=pick([-3.6,3.6])+R(-.4,.4);vehicle(pick(['sedan','suv','pickup','hatch']),q.x+q.rx*o,q.z+q.rz*o,Math.atan2(-q.fz,q.fx)+R(-.25,.25),R()<.5,{y:q.y,anywhere:!0})}}
  // on their wheels or their roofs in the storm drain, well off its middle
  for(let i=0,k=0;i<400&&k<17;i++){const z=R(-330,545),side=pick([-1,1]),x=riverX(z)+side*R(9.5,15.4);if(BRIDGES.some(b=>Math.abs(z-b.z)<b.w/2+10)||RAMPS.some(r=>r.side===side&&Math.abs(z-r.z)<64)||P.hit(x,z,5))continue;const over=R()<.3,v=pick(['sedan','hatch','suv','pickup']);k++;vehicle(v,x,z,Math.PI/2+R(-.5,.5),R()<.45,{anywhere:!0,...over?{tip:[Math.PI,0,0],lift:v==='sedan'||v==='hatch'?1.46:1.8}:{}})}
  for(const h of hillRoads)for(let i=12;i<h.points.length-3;i+=22+R(0,20)|0){const[a,b]=h.points[i],[c,d]=h.points[i+1],l=Math.hypot(c-a,d-b)||1,o=2.6;if(b>-380||b<-985||Math.abs(a)>985)continue;vehicle(pick(['sedan','suv','hatch']),a-(d-b)/l*o,b+(c-a)/l*o,Math.atan2(-(d-b),c-a)+R(-.15,.15),R()<.4,{anywhere:!0,r:2.2})}

  // ================= defences: sandbags, concrete, tank traps
  start('defences');
  const keep=(x,z,r)=>!P.hit(x,z,r*.8)&&P.lane(x,z,0,r*2,r*2)&&!P.inLot(x,z,r)&&!P.nearPlace(x,z,0)&&!P.nearBase(x,z,1)&&!troops(x,z,6),small=(k,x,z,o)=>{if(!keep(x,z,.5))return false;put(k,x,z,o);return true};
  // a curved sandbag wall facing dir, with what its crew left inside
  const nest=(x,z,dir)=>{if(!keep(x,z,2.4)||inRiver(x,z,3))return false;for(let i=-2;i<=2;i++){const a=dir+i*.72,X=x+Math.cos(a)*2.35,Z=z-Math.sin(a)*2.35;if(!P.lane(X,Z,0,1,1))continue;put('bagwall',X,Z,{turn:a+Math.PI/2,big:true,tint:shade(.88,1.1),r:.7})}const u=(k,a,d,o)=>put(k,x+Math.cos(dir+a)*d,z-Math.sin(dir+a)*d,{turn:R(0,6),...o});u('oldmil',2.6,1.2,{});u('ammo',2.2,.9,{});u('ammo',1.2,1.1,{});u('woodmil',3.7,1.5,{tint:shade()});if(R()<.6)u('jerry',4.3,1.2,{});P.hold(x,z,3);return true};
  const traps=(x,z,ax,az,n,gap=2.3)=>{for(let i=0;i<n;i++){const X=x+ax*i*gap+R(-.35,.35),Z=z+az*i*gap+R(-.35,.35);if(inRiver(X,Z,.6)||!keep(X,Z,.8))continue;put('hedgehog',X,Z,{turn:R(0,6),size:R(1.05,1.25),big:true,tint:shade(.8,1.1)});P.hold(X,Z,.8)}},wall=(x,z,ax,az,n)=>{for(let i=0;i<n;i++){const X=x+ax*i*1.72+R(-.08,.08),Z=z+az*i*1.72+R(-.08,.08);if(inRiver(X,Z,.6)||!keep(X,Z,.75))continue;put(R()<.6?'barrier':'slab',X,Z,{turn:Math.atan2(-az,ax)+R(-.07,.07),big:true,tint:shade(.9,1.12)});P.hold(X,Z,.6)}};
  for(const b of BRIDGES)for(const s of[-1,1])for(const e of[-1,1]){const at=b.x+s*(RIVER.top+8),zz=b.z+e*(b.w/2+3.4);nest(at+s*3,zz+e*1.5,s<0?0:Math.PI);traps(b.x+s*(RIVER.top+4.5),b.z+e*(b.w/2+8.5),0,e,5);wall(at+s*8,b.z+e*(LANE+1.4),0,e,b.w>20?4:2)}
  for(const s of STREETS){if(BRIDGES.some(b=>b.z===s.z))continue;for(const e of[-1,1]){const x=riverX(s.z)+e*(RIVER.top+13);for(const q of[-1,1]){wall(x,s.z+q*(LANE+1),0,q,3);traps(riverX(s.z)+e*(RIVER.top+6),s.z+q*(LANE+1.3),0,q,5)}if(R()<.7)nest(x+e*4,s.z+pick([-1,1])*(s.w/2+4.5),e<0?0:Math.PI)}}
  for(const x of[-260,260,-120,120,-400,400,-540,540])for(const e of[-1,1]){const a=AVENUES.find(a=>a.x===x),X=x+e*(a.w/2+6),q=R()<.5?1:-1;nest(X,60+q*(13-2.2),x<0?0:Math.PI);if(R()<.7)wall(X+e*5,60+q*(LANE+1.6),0,q,4);if(R()<.6)traps(X-e*2,60-q*(LANE+1.8),0,-q,3)}
  for(const b of BASES)for(const z of[60,-70])for(const e of[-1,1]){const side=Math.sign(-b.x),x=b.x+side*(b.wide/2+16),w=z===60?13:6.5;nest(x,z+e*(w-.5),side>0?0:Math.PI);traps(x+side*9,z+e*(w-1),side,0,3)}
  for(let i=0,k=0;i<300&&k<16;i++){const x=R(-900,900),z=pick([560,-330])+pick([-1,1])*11.5;if(P.approach(x,z)||onRoad(x,z,-1)&&P.gap(P.roads.find(r=>r.ns),z)<0)continue;if(nest(x,z,pick([0,Math.PI])))k++}

  // ================= billboards
  start('boards');
  {const done=[];for(let i=0;i<7000&&done.length<27;i++){const r=pick(P.roads.filter(r=>r.w>=18)),t=R(r.from+20,r.to-20),side=pick([-1,1]),[x,z]=P.at(r,t,side*(r.w/2+WALK+7.6));if(done.some(d=>Math.hypot(d[0]-x,d[1]-z)<105)||P.gap(r,t)<9||!P.open(x,z,.9)||under(x,z,9)||plan.underRamp?.(x,z,8))continue;
      let ok=true;for(let u=-7;u<=7;u+=1.75){const[a,b]=P.at(r,t,side*(r.w/2+WALK+7.6+u)),l=P.inLot(a,b,.8);if(l&&(l.floors>1||l.kind==='gas')||P.nearPlace(a,b,2)||P.nearBase(a,b,2))ok=false}if(!ok)continue;done.push([x,z]);put('board',x,z,{turn:P.turnOf(r)+Math.PI/2+R(-.18,.18),big:true,flat:false,tint:shade(.85,1.08),tip:R()<.15?[R(-.08,.08),0,R(-.05,.05)]:undefined});P.hold(x,z,1)}
    for(let i=0,k=0;i<9000&&k<22;i++){const r=pick(P.roads),t=R(r.from+8,r.to-8),side=pick([-1,1]),o=side*(r.w/2+WALK+1.4);if(P.gap(r,t)<8)continue;const pts=[-3.6,-1.8,0,1.8,3.6].map(u=>P.at(r,t+u,o));if(pts.some(p=>!P.open(...p,1.2)||under(...p,1)))continue;const[x,z]=pts[2];if(P.inLot(x,z,4))continue;put('poster',x,z,{turn:facing(r,side),big:true,flat:false,tint:shade(.85,1.1)});for(const p of pts)P.hold(...p,1.1);k++}}

  // ================= power lines behind the houses
  start('poles');
  const tops=[],xs=[-992,...AVENUES.map(a=>a.x),992];for(let j=0;j<STREETS.length-1;j++){let prev=null;const a=STREETS[j],b=STREETS[j+1],z=(a.z+a.w/2+b.z-b.w/2)/2+.6;for(let i=0;i<xs.length-1;i++){const mid=(xs[i]+xs[i+1])/2,n=Math.max(1,Math.round((xs[i+1]-xs[i]-26)/39));if(Math.abs(mid)<400&&j>=1&&j<=3){prev=null;continue}
      for(let k=0;k<=n;k++){const x0=xs[i]+13+(xs[i+1]-xs[i]-26)*k/n;let x=null;for(const d of[0,2,-2,4,-4])if(P.open(x0+d,z,.7)&&!under(x0+d,z,7)&&!P.nearPlace(x0+d,z,2)){x=x0+d;break}if(x===null)continue;
        const lean=[R(-.035,.035),0,R(-.03,.03)],t=put('wood',x,z,{big:true,flat:false,tint:shade(.85,1.08),tip:lean});P.hold(x,z,.6);const pts=POLE.arms.flatMap(([y,zs])=>zs.map(q=>new THREE.Vector3(.12,y+.15,q).applyMatrix4(t.m)));
        if(prev&&x-prev.x<64&&![1,2,3].some(u=>under(prev.x+(x-prev.x)*u/4,z,3)))pts.forEach((p,w)=>{if(w>3&&R()<.12)return;S.wires.push([prev.pts[w],p,(x-prev.x)*(.022+.012*R())])});prev={x,pts};tops.push([x,z])}}}

  // ================= rubble spilling from broken buildings, and what people threw out
  start('rubble');
  for(const l of LOTS){if(l.state==='normal')continue;const bad=l.state==='ruined',n=bad?6:2,a=l.wide/2,b=l.deep/2,ok=(x,z,r)=>P.lane(x,z,0,r*1.7,r*1.7)&&!inRiver(x,z,1)&&!P.nearPlace(x,z,0)&&(P.inLot(x,z,-.4)||l)===l&&!troops(x,z,5);
    for(let i=0;i<n;i++){const side=[0,0,1,2,3,0][i],face=l.front==='n'?-1:1,r=R(1.5,bad?3.5:2.1)*(l.floors>3?1.25:1),u=R(-.85,.85),x=l.x+(side<2?u*a:(side===2?1:-1)*(a+r*.2)),z=l.z+(side<2?(side?-face:face)*(b+r*.25):u*b);if(!ok(x,z,r)||P.hit(x,z,r*.35))continue;put('heap',x,z,{turn:R(0,6),shape:[r,r*R(.2,.36),r*R(.75,1)],big:true,tint:shade(.82,1.12),r,lift:-.04})}
    const m=Math.round((bad?34:9)*(low?.35:1));for(let i=0;i<m;i++){const side=R()<.5?(l.front==='n'?-1:1):pick([-1,1]),end=R()<.3,d=R()**1.7*6,x=l.x+(end?pick([-1,1])*(a+d):R(-1.1,1.1)*a),z=l.z+(end?R(-1,1)*b:side*(b+d)),s=.16+1.05*R()**2.6;if(P.inLot(x,z,.1)||!ok(x,z,s*.6)||P.hit(x,z,.15))continue;const k=pick(['lumpA','lumpA','lumpB','lumpC','lumpC','block','floor']);
      put(k,x,z,{turn:R(0,6),size:k==='block'?1:k==='floor'?R(.7,1.3):s,shape:k==='block'||k==='floor'?undefined:[1,R(.7,1),R(.65,1.2)],tip:[R(-.4,.4),0,R(-.4,.4)],lift:-.03,tint:shade(.78,1.1)})}
    if(bad)for(let i=0;i<4;i++){const x=l.x+R(-1,1)*(a+3),z=l.z+pick([-1,1])*(b+R(.6,4));if(!P.inLot(x,z,.3)&&ok(x,z,.8))put(pick(['bars','bars','rustsheet','plank']),x,z,{turn:R(0,6),lift:.02,tint:shade()})}}
  // back yards and alleys
  const junk=['skip','tyre','bag','bag','pallet','sofa','carton','barrel3','barrel1','stove','chair','crate','sheet','cart','table'];const drop=(k,x,z)=>small(k,x,z,{turn:R(0,6),tint:k==='skip'?pick([[.32,.42,.32],[.35,.4,.48],[.5,.36,.24]]):k==='cart'?pick([[.3,.36,.32],[.28,.33,.42],[.45,.45,.43]]):shade(.8,1.1),...k==='tyre'?{tip:[Math.PI/2,0,0],lift:.09}:{},big:k==='skip'});
  for(const[x,z]of tops)for(let i=0;i<3;i++){const X=x+R(-9,9),Z=z+R(-1.6,1.6);if(P.open(X,Z,.5)){drop(pick(junk),X,Z);P.hold(X,Z,.7)}}
  for(const r of P.roads)for(let t=r.from+R(0,20);t<r.to;t+=R(18,55)){const side=pick([-1,1]),[x,z]=P.at(r,t,side*(r.w/2+R(1.6,2.7)));if(P.gap(r,t)<2||!P.walk(x,z,.3)||P.hit(x,z,.5))continue;const k=pick(['bag','carton','cart','tyre','pcrate','crate','cone','bag']);for(let i=0,n=k==='bag'?1+R()*3|0:1;i<n;i++)drop(k,x+i*.55,z+R(-.2,.2));P.hold(x,z,.5)}
  for(let i=0;i<(low?60:190);i++){const z=R(-405,560),side=pick([-1,1]),a=1.6+R()**1.6*9,x=riverX(z)+side*a;if(BRIDGES.some(b=>Math.abs(z-b.z)<b.w/2))continue;const k=pick(['trolley','trolley','tyre','bag','lumpA','lumpC','plank','pcrate','carton','barrel3','floor']);put(k,x,z,{turn:R(0,6),size:/lump/.test(k)?R(.2,.7):1,tip:k==='tyre'?[1.57,0,0]:k==='trolley'&&R()<.6?[1.5,0,.1]:k==='barrel3'?[1.57,0,0]:undefined,lift:k==='tyre'?.09:k==='trolley'?.02:k==='barrel3'?.29:0,tint:shade(.7,1.05)})}

  // ================= trees, hedges and scrub
  start('trees');
  const crown={olive:2.5,acacia:3.6,pine:3.3,cypress:1.1,bare:1.6};
  const tree=(n,x,z,s,room=.5)=>{if(P.hit(x,z,crown[n]*s*room))return false;grow(n,x,z,s,n==='bare'?tone([.72,.66,.6],.3):n==='cypress'?tone([.8,.86,.8],.24,.08):tone([.9,.96,.74],.3,.2),{sink:.06,rx:R(-.04,.04),rz:R(-.04,.04)});P.hold(x,z,crown[n]*s*room*.7);return true};
  const shrub=(x,z,k=R(),size=1,o={})=>{const n=k<.42?'mastic':k<.68?'greywillow':'broom',s=(n==='mastic'?R(.5,1.05):R(.6,1.2))*size;grow(n,x,z,s,tone(o.tone||[1.08,.98,.8],.4,.28),{sink:.06,h:s*R(.72,1.1),rx:R(-.07,.07),rz:R(-.07,.07)})};
  // street trees between the palms, away from the middle of town
  for(const r of P.roads)for(const side of[-1,1])for(let t=r.from+R(4,16);t<r.to;t+=R(11,24)){const[x,z]=P.at(r,t,side*(r.w/2+1.7));if(P.gap(r,t)<7||!P.walk(x,z,.6)||under(x,z,3)||R()>(r.w>=18?.3:.62)-.25*middle(x))continue;tree(R()<.13+.2*middle(x)?'bare':pick(['acacia','acacia','olive','olive']),x,z,R(.75,1.2),.45)}
  for(const l of LOTS){const homes=l.zone==='homes'||l.kind==='bungalow'||l.kind==='spanish',face=l.front==='n'?-1:1,a=l.wide/2,b=l.deep/2;
    // a tree or two behind
    for(let i=0,k=0;i<6&&k<(homes?2:1);i++){const x=l.x+R(-1.1,1.1)*a,z=l.z-face*(b+R(2.2,6.5));if(!P.open(x,z,1.2)||under(x,z,3))continue;if(tree(l.state==='ruined'&&R()<.7?'bare':pick(['olive','acacia','olive','pine','cypress']),x,z,R(.6,1.02),.5))k++}
    if(!homes&&R()<.6)continue;
    // a hedge along the front with a way through, and bushes against the house
    const edge=l.z+face*(b+(homes?3.4:.7)),way=R(-.6,.6)*a,kind=pick([.2,.2,.5]),hue=tone([1,1,.82],.3,.2);if(R()<(homes?.62:.4))for(let u=-a-1;u<=a+1;u+=low?1.7:1.15){const x=l.x+u,z=edge+R(-.12,.12);if(Math.abs(u-way)<1.6||onRoad(x,z,.2)||P.hit(x,z,.25)||R()<.12)continue;grow(kind<.4?'mastic':'greywillow',x,z,kind<.4?R(.5,.62):R(.72,.86),hue.map(v=>v*R(.88,1.1)),{sink:.12,h:kind<.4?R(.42,.55):R(.55,.7)})}
    if(homes)for(let i=0;i<3;i++){const x=l.x+R(-1,1)*a,z=l.z+face*(b+R(.7,1.3));if(!P.hit(x,z,.4)&&!onRoad(x,z,1))R()<.72?shrub(x,z,R(),.8):grow('agave',x,z,R(.8,1.3),tone([1,1,1],.2))}
    if(homes&&R()<.45){const x=l.x+R(-.9,.9)*a,z=l.z+face*(b+R(1.8,2.8));if(!P.hit(x,z,.8)&&!onRoad(x,z,1))grow(R()<.55?'agave':'pear',x,z,R(.9,1.5),tone([1,1,1],.2))}}
  // dry scrub on empty ground in town and along the foot of the freeway
  for(let i=0,k=0,n=low?260:620;i<9000&&k<n;i++){const x=R(-985,985),z=R(-430,582);if(R()>ss(.4,.7,patch(x,z,.03,31))+.05||!P.open(x,z,.7)||under(x,z,0)&&R()<.5)continue;k++;shrub(x,z);if(R()<.4&&P.open(x+1.3,z+.8,.6))shrub(x+R(1,1.6),z+R(-.8,.8))}
  // weeds at walls, kerbs and in the cracks
  const weed=(x,z)=>{const k=R(),n=k<.3?'weed0':k<.5?'weed1':k<.72?'weed2':'weed3';grow(n,x,z,R(.7,1.4),tone(n==='weed0'?[1,.92,.7]:[1.15,1.02,.8],.42,.3),{sink:.015})};
  const nw=low?.35:1;for(const l of LOTS){const n=(l.state==='normal'?7:14)*nw;for(let i=0;i<n;i++){const end=R()<.35,o=R(.08,1),x=l.x+(end?pick([-1,1])*(l.wide/2+o):R(-1,1)*l.wide/2),z=l.z+(end?R(-1,1)*l.deep/2:pick([-1,1])*(l.deep/2+o));if(!P.inLot(x,z,0)&&!onRoad(x,z,.1))weed(x,z)}}
  for(const r of P.roads)for(const side of[-1,1])for(let t=r.from;t<r.to;t+=R(2,14)/nw){const[x,z]=P.at(r,t,side*(r.w/2+(R()<.6?R(-.12,.1):R(2.6,3.2))));if(P.gap(r,t)>0&&!inRiver(x,z,1)&&!P.nearBase(x,z,1)&&vn(t*.05,r.c)>.36)weed(x,z)}
  // reeds along the river's low channel
  for(let i=0,n=low?170:420;i<n;i++){const z=R(-415,600),x=riverX(z)+pick([-1,1])*R(1.7,3.9);if(vn(z*.045,3)<.42)continue;R()<.5?grow('greywillow',x,z,R(.45,.95),tone([.86,1,.62],.3,.1),{sink:.05}):weed(x,z)}
  // the hills: scrub thicker in the folds and on the north faces, dark cypress and pine near the observatory, dead trees on the ridges
  start('hills');
  {const n=low?3600:9500,ok=(x,z,r)=>Math.abs(x)<995&&z>-995&&z<-432&&hillRoadAt(x,z)>HILL_ROAD/2+r+.8&&!P.nearPlace(x,z,r+3)&&!plan.underRamp?.(x,z,r)&&!inRiver(x,z,3)&&!(z>-722&&z<-690&&Math.abs(x+470)<64);
    for(let i=0,k=0;i<90000&&k<n;i++){const x=R(-995,995),z=R(-995,-432);if(!ok(x,z,1))continue;const h=height(x,z),north=height(x,z-5)-height(x,z+5),bowl=(height(x-14,z)+height(x+14,z)+height(x,z-14)+height(x,z+14))/4-h;if(R()>.1+ss(.42,.66,patch(x,z,.022,31))*.75+ss(.3,2,bowl)*.6-ss(0,5,north)*.12)continue;k++;const dry=vn(x*.02,z*.02+40);shrub(x,z,dry*.95+R(-.15,.15),R(1,1.9),{tone:dry>.62?[.92,.88,.62]:[.66,.78,.52]})}
    for(let i=0,k=0;i<3000&&k<(low?70:150);i++){const x=R(-980,980),z=R(-985,-440),by=Math.hypot(x,z+850);if(!ok(x,z,2)||R()>.12+1.1*Math.exp(-by/110)+.5*ss(.6,.75,patch(x,z,.012,8)))continue;const t=R()<.5?'cypress':R()<.7?'pine':'olive';if(tree(t,x,z,R(.9,1.45),.6))k++}
    for(let i=0,k=0;i<800&&k<55;i++){const x=R(-980,980),z=R(-985,-440);if(ok(x,z,2)&&tree('bare',x,z,R(.7,1.2)))k++}
    for(let i=0,k=0;i<3000&&k<260;i++){const x=R(-990,990),z=R(-700,-436);if(!ok(x,z,.6)||P.hit(x,z,.8)||vn(x*.04,z*.04+9)<.55)continue;k++;grow(R()<.5?'agave':'pear',x,z,R(.9,1.7),tone([1,1,1],.25))}}
  // dry grass: [how thick, how green], both 0 to 1
  const grassAt=(x,z)=>{if(z>586||P.nearBase(x,z,0)||Math.abs(x)>998)return[0,0];if(z<-430)return hillRoadAt(x,z)<HILL_ROAD/2+.3||P.nearPlace(x,z,1)?[0,0]:[.22+.75*ss(.3,.58,patch(x,z,.06,5)),0];
    if(inRiver(x,z,1)){const a=Math.abs(x-riverX(z));return a>1.6&&a<5&&vn(z*.045,3)>.42?[.8,.55]:[a>5&&vn(x*.5,z*.5)>.72?.12:0,.1]}
    if(onRoad(x,z,WALK)){return onRoad(x,z,.1)?[0,0]:[vn(x*.6,z*.6)>.7?.14:0,0]}if(P.nearPlace(x,z,.5)||P.inLot(x,z,.1))return[0,0];
    const l=P.inLot(x,z,3.9),home=l?.zone==='homes';return[home?.5*ss(.3,.5,vn(x*.12,z*.12)):.62*ss(.44,.66,patch(x,z,.07,5)),home?.25*ss(.5,.7,vn(x*.05+20,z*.05)):.05]};

  const green=await plants(ctx,L,grassAt),hard=S.finish();group.add(green,hard);
  const stats=group.userData.stats={triangles:0,drawCalls:0,textureMB:+(green.userData.stats.textureMB+hard.userData.mb).toFixed(1)};
  group.userData.update=camera=>{const a=green.userData.update(camera),b=hard.userData.update(camera),c=hard.userData.count(camera),g=green.userData.stats;stats.triangles=c.triangles+g.triangles;stats.drawCalls=c.drawCalls+g.drawCalls;return a||b};
  group.userData.where=(k,n=6)=>S.things.filter(t=>t.k===k).slice(0,n).map(t=>[t.p.x,t.p.z].map(Math.round)).concat((L[k]||[]).slice(0,n).map(t=>[t.x,t.z].map(Math.round))); // where to find some of a kind, for pictures
  group.userData.counts={vehicles:count,wires:S.wires.length,plants:green.userData.counts,kinds:hard.userData.kinds};
  return group}
