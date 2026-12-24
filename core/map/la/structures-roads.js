// The freeway, its broken branch, the ramps between them, the bridges, and the two ends of the river channel. Places come from structures-plan.js
import {height,riverX,RIVER,BRIDGES,BRANCH,FREEWAY,seeded} from './land.js';
import {TOP,freeway,branch,RAMPS_UP,JOINS,GAPS,COLUMNS,SPLIT,REACH,PIER_AT,streetY} from './structures-plan.js';
import {stone,steel,plain,rusty,SLAB,TAR,line,ROUGH,DEBRIS} from './structures-geo.js';
const CON=stone('#a59b89',.22),PALE=stone('#b3a894',.3),UNDER=stone('#8f8676',.1,.62),PIERS=stone('#a0967f',.35),BROKEN=plain(ROUGH,'#8d8374',.3),RUBBLE=plain(DEBRIS,'#7a6c5b',.5),BAR=rusty('#5e3a26'),DARK=plain(ROUGH,'#1b1815',0,{ao:.35}),JOINT=line(SLAB,'#2c2823',.12),WHITE='#d8d0bf',YELLOW='#b98a34';
const pt=(q,a,h)=>[q.x+q.rx*a,q.y+h,q.z+q.rz*a];
// a shape drawn along a road. prof(q) gives [across, up] points, clockwise looking ahead
function run(P,S,prof,L,u0=0){const R=S.map(prof),n=R[0].length;for(let k=0;k<n-1;k++)P.strip(S.map((q,i)=>pt(q,...R[i][k])),S.map((q,i)=>pt(q,...R[i][k+1])),L,0,null,u0)}
const cap=(P,q,pts,L,front)=>{const Q=pts.map(p=>pt(q,...p));P.poly(front?Q.reverse():Q,L)};
// concrete barrier along one side, e: -1 left, 1 right. Its outer face is at the deck's edge
const wallShape=(q,e,fine,o=0)=>{const w=q.w/2-o,p=fine?[[w-.46,0],[w-.42,.1],[w-.25,.34],[w-.18,.92],[w,.92],[w,0]]:[[w-.44,0],[w-.2,.92],[w,.92],[w,0]];return e>0?p:p.map(([a,h])=>[-a,h]).reverse()};
function barrier(P,L,a,b,e,fine,open=[]){let s=a;const cuts=open.filter(([x,y])=>y>a&&x<b).sort((p,q)=>p[0]-q[0]);for(const[x,y]of[...cuts,[b,b]]){if(x-s>.6){const S=L.cut(s,x,fine);run(P,S,q=>wallShape(q,e,fine),PALE,s);if(fine){cap(P,S[0],wallShape(S[0],e,1),BROKEN,false);cap(P,S.at(-1),wallShape(S.at(-1),e,1),BROKEN,true)}}s=Math.max(s,y)}}
// deck: slab with thin edges over a narrower hollow girder. deep may change along it
function deck(P,S,fine,deep=()=>1.15,top=SLAB){run(P,S,q=>[[-q.w/2,0],[q.w/2,0]],top,S[0].s);run(P,S,q=>[[q.w/2,0],[q.w/2,-.42],[Math.max(.1,q.w/2-1.1),-.5]],CON);run(P,S,q=>[[-Math.max(.1,q.w/2-1.1),-.5],[-q.w/2,-.42],[-q.w/2,0]],CON);
  const g=q=>Math.max(.1,q.w/2-(q.w>20?3.4:1.9));run(P,S,q=>[[Math.max(.1,q.w/2-1.1),-.5],[g(q),-.55],[g(q)*.93,-.5-deep(q)],[-g(q)*.93,-.5-deep(q)],[-g(q),-.55],[-Math.max(.1,q.w/2-1.1),-.5]],UNDER)}
const stripe=(P,L,a,b,o,w,c,h=.014,wear=.5)=>run(P,L.cut(a,b),q=>[[(typeof o==='function'?o(q):o)-w/2,h],[(typeof o==='function'?o(q):o)+w/2,h]],line(SLAB,c,wear),a);
function rebar(P,at,dir,R,n,spread,side){for(let i=0;i<n;i++){const o=(i/(n-1||1)-.5)*spread+(R()-.5)*.2,l=.5+R()*1.7,p=[at[0]+side[0]*o,at[1]-.1-R()*.25,at[2]+side[2]*o],m=[p[0]+dir[0]*l*.55,p[1]-l*.08,p[2]+dir[2]*l*.55],e=[p[0]+dir[0]*l*(.75+R()*.2)+(R()-.5)*.3,p[1]-l*(.35+R()*.4),p[2]+dir[2]*l*.8];P.tube([p,m,e],.022,3,BAR,false)}}

// ---------- columns, each with its head
function column(P,c,fine,cap=true){const g=height(c.x,c.z);P.ground=g;const top=c.y-(c.of==='freeway'?1.3:.9);P.cyl(c.x,g-1.2,c.z,c.r,top-g+1.25,fine?16:8,PIERS,false);if(fine)P.cyl(c.x,g-.3,c.z,c.r*1.45,.55,16,PIERS);if(!c.bent||!cap)return;
  if(c.of==='freeway'){P.bx(c.x,top,c.z,1.9,1.32,23.5,CON,'V');return}
  const r=[c.rx??1,0,c.rz??0],f=[r[2],0,-r[0]],a=c.arm,h=[[-a,.92],[-a,.35],[-c.r*1.05,-.55],[c.r*1.05,-.55],[a,.35],[a,.92]];P.slab([c.x-f[0]*.8,top,c.z-f[2]*.8].map((v,i)=>v+(i===1?0:0)),r,[0,1,0],h.map(p=>[p[0],p[1]]),1.6*(1),CON,CON,CON)}
const near=(q,x0,x1)=>q.x>=x0&&q.x<x1;

export const CELLS=12,cellX=i=>-1400+i*2800/CELLS;
export function freewayCell(P,i,fine){const x0=cellX(i),x1=cellX(i+1),a=x0+1400,b=x1+1400,R=seeded('la-freeway-'+i),S=[];P.ground=TOP-FREEWAY.up;
  // deeper over the river, where the columns stand far apart
  const deep=q=>{const d=q.x>-62&&q.x<11.5?Math.abs(q.x+25.25)/36.75:Math.max(0,1-Math.min(Math.abs(q.x+62),Math.abs(q.x-11.5))/22);return 1.25+(q.x>-90&&q.x<40?2.1*d*d:0)};
  const lo=Math.max(x0,-88),hi=Math.min(x1,36);S.push(freeway.at(a));if(hi>lo)for(let x=lo;x<=hi;x+=fine?4:8)if(x>x0+1&&x<x1-1)S.push(freeway.at(x+1400));S.push(freeway.at(b));deck(P,S,fine,deep);
  for(const e of[-1,1])barrier(P,freeway,a,b,e,fine,[...JOINS,...GAPS].filter(j=>j[0]===e).map(j=>[j[1]+1400,j[2]+1400]));
  // middle wall
  run(P,[S[0],S.at(-1)],()=>fine?[[-.32,0],[-.12,.32],[-.08,.95],[.08,.95],[.12,.32],[.32,0]]:[[-.3,0],[-.08,.95],[.08,.95],[.3,0]],PALE);
  for(const e of[-1,1]){stripe(P,freeway,a,b,e*.78,.2,YELLOW,.014,.35);stripe(P,freeway,a,b,e*13.15,.2,WHITE,.014,.35)}
  for(let x=Math.ceil(x0/12)*12;x<x1;x+=12)for(const o of[-10.05,-6.95,-3.85,3.85,6.95,10.05])if(R()>.07)stripe(P,freeway,x+1400,Math.min(b,x+1403.6),o,.2,WHITE,.014,.25+R()*.3);
  for(const c of COLUMNS)if(c.of==='freeway'&&near(c,x0,x1)){column(P,c,fine);if(c.bent)P.poly([[c.x-.11,TOP+.018,-371.5],[c.x+.11,TOP+.018,-371.5],[c.x+.11,TOP+.018,-398.5],[c.x-.11,TOP+.018,-398.5]],JOINT)}
  // tyre dirt down each lane, and burnt patches
  for(const o of[-11.6,-8.5,-5.4,-2.3,2.3,5.4,8.5,11.6])for(const w of fine?[-.8,.8]:[0])run(P,[S[0],S.at(-1)],()=>[[o+w-(fine?.3:.95),.008],[o+w+(fine?.3:.95),.008]],{...line(SLAB,'#6d665b',.55),ao:fine?.5:.3});
  for(let k=0;k<5;k++)P.blot(x0+R()*(x1-x0),TOP+.022,FREEWAY.z+(R()-.5)*22,1.5+R()*3.2,'#26211c',.5+R()*.4,R);
  // where the barrier was broken: lumps on the deck and bars sticking out
  for(const[e,g0,g1]of GAPS)if((g0+g1)/2>=x0&&(g0+g1)/2<x1){const z=FREEWAY.z+e*13.4;P.heap((g0+g1)/2,TOP,z-e*1.4,(g1-g0)*.55,1.6,fine?26:9,.55,BROKEN,R,()=>TOP);P.blot((g0+g1)/2,TOP+.03,z-e*3.4,4.6,'#1d1915',.85,R);const G=height((g0+g1)/2,z+e*3);P.ground=G;P.heap((g0+g1)/2,0,z+e*3,3.5,2.2,fine?18:7,.8,BROKEN,R,(x,z)=>height(x,z));
      if(fine){rebar(P,[g0,TOP+.7,z],[1,0,0],R,4,.3,[0,0,1]);rebar(P,[g1,TOP+.7,z],[-1,0,0],R,4,.3,[0,0,1]);P.put((g0+g1)/2,TOP+.28,z-e*1.2,.35,P=>P.bx(0,0,0,2.6,.42,.85,BROKEN),.06)}P.ground=TOP-FREEWAY.up}
  // drains, and lamp standards down the middle
  for(let x=Math.ceil((x0+18)/50)*50-18;x<x1;x+=50){if(Math.abs(x-330)<34)continue;const down=R()<.16,y=TOP+.9;if(down){P.bar([x+1,TOP+.2,FREEWAY.z+1.6],[x+10,TOP+.2,FREEWAY.z+3+R()*3],.18,.18,LAMP);continue}lamp(P,x,y,FREEWAY.z,8.6,fine,[[0,1],[0,-1]])}}
const LAMP=steel('#75706a',.55),GLASS=plain(ROUGH,'#c3b89d',0);
function lamp(P,x,y,z,h,fine,arms){P.tube([[x,y-.1,z],[x,y+h,z]],t=>.13-.05*t,fine?8:4,LAMP,false);for(const[ax,az]of arms){const e=[x+ax*2.3,y+h+.45,z+az*2.3];P.tube([[x,y+h-.7,z],[x+ax*.8,y+h+.1,z+az*.8],e],.05,fine?5:3,LAMP,false);P.put(e[0],e[1]-.08,e[2],Math.atan2(-az,ax),P=>{P.bx(.25,0,0,.95,.14,.34,LAMP);if(fine)P.bx(.28,-.05,0,.6,.06,.24,GLASS)})}}

// ---------- ramps
export function ramps(P,ids,fine){for(const L of RAMPS_UP.filter(L=>ids.includes(L.id))){const S=L.cut(0,L.len,fine),R=seeded(L.id),foot=L.id.startsWith('ramp'),low=q=>q.y-height(q.x,q.z)<4.6;
    P.ground=height(L.at(L.len*.7).x,-350);const inner=L.id==='near-west'||L.id==='far-east'||L.id==='ramp-east'?1:-1,taper=foot?40:50; // the side that touches the road it joins
    const last=foot?L.S.findLast(q=>!low(q)).s+4:L.len;deck(P,foot?L.cut(0,last,fine):S,fine,()=>.8);
    if(foot){const T=L.cut(last,L.len,fine),sk=(q,h)=>Math.min(h,height(q.x,q.z)-q.y-.6);run(P,T,q=>[[-q.w/2,0],[q.w/2,0]],SLAB,last);for(const e of[-1,1]){const A=T.map(q=>[...pt(q,e*q.w/2,0)]),B=T.map(q=>{const p=pt(q,e*q.w/2,0);return[p[0],height(p[0],p[2])-1,p[2]]});e>0?P.strip(A,B,CON):P.strip(B,A,CON)}cap(P,T[0],[[-4.5,0],[-4.5,sk(T[0],-9)],[4.5,sk(T[0],-9)],[4.5,0]],CON,true)}
    // barriers: none on the side of the road it joins while they run together
    const end=foot?L.len-7:L.len;
    if(foot){barrier(P,L,0,end,-inner,fine);barrier(P,L,taper,end,inner,fine)}
    else{const start=L.id.startsWith('near')?46:4,stop=L.len-(L.id.startsWith('near')?50:60);barrier(P,L,0,L.len,-inner,fine);barrier(P,L,start,stop,inner,fine)}
    const wide=q=>q.w/2-.62;if(foot){stripe(P,L,taper,L.len-1,-.13,.13,YELLOW);stripe(P,L,taper,L.len-1,.13,.13,YELLOW)}for(const e of[-1,1])stripe(P,L,foot?22:12,L.len-(foot?2:20),q=>e*wide(q),.15,WHITE);
    for(let s=20;s<L.len-20;s+=26){const q=L.at(s);if(q.w>3&&(!foot||!low(q)))P.strip([pt(q,-q.w/2+.5,.02)].flatMap(p=>[[p[0]-q.fx*.1,p[1],p[2]-q.fz*.1],[p[0]+q.fx*.1,p[1],p[2]+q.fz*.1]]),[pt(q,q.w/2-.5,.02)].flatMap(p=>[[p[0]-q.fx*.1,p[1],p[2]-q.fz*.1],[p[0]+q.fx*.1,p[1],p[2]+q.fz*.1]]),JOINT)}
    for(let k=0;k<3;k++){const q=L.at(40+R()*(L.len-70));P.blot(q.x,q.y+.03,q.z,1+R()*1.6,'#2a2520',.5,R)}
    for(const c of COLUMNS)if(c.of===L.id)column(P,c,fine)}}

// ---------- the branch over the town, and where it has come down
export function branchPart(P,s0,s1,fine){const S=branch.cut(s0,s1,fine),R=seeded('la-branch-'+s0);P.ground=height(330,branch.at((s0+s1)/2).z);deck(P,S,fine,()=>.98);
  const z0=branch.at(s0).z,z1=branch.at(s1).z,open=[[BRANCH.to+255,BRANCH.to+296]];barrier(P,branch,s0,s1,-1,fine,[...open,[118,126]]);barrier(P,branch,s0,s1,1,fine,[...open,[64,70],[2,7]]);
  for(const o of[-.13,.13])stripe(P,branch,s0,s1,o,.13,YELLOW);for(const e of[-1,1])stripe(P,branch,s0,s1,e*7.3,.15,WHITE);for(let s=Math.ceil(s0/12)*12;s<s1;s+=12)for(const o of[-3.7,3.7])stripe(P,branch,s,Math.min(s1,s+3.6),o,.16,WHITE,.014,.45+R()*.3);
  for(const o of[-5.5,-1.9,1.9,5.5])run(P,S,()=>[[o-.8,.008],[o+.8,.008]],{...line(SLAB,'#6d665b',.55),ao:.34});
  for(const c of COLUMNS)if(c.of==='branch'&&c.z<=z0+.01&&c.z>z1-(s1>=branch.len-1?20:0)){column(P,c,fine);const q=branch.at(BRANCH.to-c.z);if(c.z>SPLIT)P.poly([[322.5,q.y+.02,c.z+.1],[337.5,q.y+.02,c.z+.1],[337.5,q.y+.02,c.z-.1],[322.5,q.y+.02,c.z-.1]],JOINT)}
  for(let s=s0+20;s<s1;s+=46){const q=branch.at(s);if(R()<.75)lamp(P,q.x+7.8,q.y+.85,q.z,7.5,fine,[[-1,0]])}
  for(let k=0;k<5;k++){const q=branch.at(s0+R()*(s1-s0));P.blot(q.x+(R()-.5)*12,q.y+.024,q.z,1.4+R()*2.6,'#26211c',.5+R()*.4,R)}}
export function collapse(P,fine){const R=seeded('la-collapse'),e=branch.at(0),y=e.y,G=(x,z)=>height(x,z);P.ground=G(330,30);
  // the torn end: strips of the deck reach out by different amounts
  const N=fine?16:8,w=16/N,out=k=>.4+2.6*Math.abs(Math.sin(k*(16/N)*1.7+.6))+R()*1.3;for(let k=0;k<N;k++){const x=322+k*w,o=out(k),t=.42+R()*.5,z=BRANCH.to-.05;P.poly([[x,y,z],[x,y-o*.03,z+o],[x+w,y-o*.03,z+o],[x+w,y,z]],SLAB,[1,0,0],[0,0,-1]);P.poly([[x,y-o*.03,z+o],[x+.1,y-t,z+o*.72],[x+w-.1,y-t,z+o*.72],[x+w,y-o*.03,z+o]],BROKEN);P.poly([[x+.1,y-t,z+o*.72],[x,y-t-.3,z],[x+w,y-t-.3,z],[x+w-.1,y-t,z+o*.72]],BROKEN);
    P.poly([[x,y,z],[x,y-t,z],[x+.1,y-t,z+o*.72],[x,y-o*.03,z+o]],BROKEN);P.poly([[x+w,y,z],[x+w,y-o*.03,z+o],[x+w-.1,y-t,z+o*.72],[x+w,y-t,z]],BROKEN);if(fine)rebar(P,[x+w/2,y-.15,z+o*.85],[0,0,1],R,3,w*.8,[1,0,0]);else if(k%2)P.rod([x+w/2,y-.2,z+o],[x+w/2,y-1.6,z+o+.9],.03,3,BAR)}
  cap(P,e,[[-7,-.5],[-6.1,-.55],[-5.7,-1.48],[5.7,-1.48],[6.1,-.55],[7,-.5]],BROKEN,true);
  // the big piece: one end on the ground, the other up on its own broken girder
  const deckBit=(x,z,yaw,pitch,roll,L,W,lift,lines)=>P.put(x,G(x,z)+lift,z,yaw,P=>{const n=9,pts=[];for(let i=0;i<=n;i++)pts.push([L/2+(R()-.5)*1.3,-W/2+W*i/n]);for(let i=0;i<=n;i++)pts.push([-L/2+(R()-.5)*1.6,W/2-W*i/n]);P.slab([0,.42,0],[1,0,0],[0,0,-1],pts,.44,SLAB,BROKEN,UNDER);
      if(lines){for(const o of[-W/4,W/4])P.poly([[-L/2+1,.436,o+.08],[L/2-1,.436,o+.08],[L/2-1,.436,o-.08],[-L/2+1,.436,o-.08]],line(SLAB,WHITE,.6));for(const e of[-1,1]){const a=-L/2+1+R()*2,b=L/2-1-R()*3;P.box([a,.42,e*(W/2-.25)-.2],[1,0,0],[0,1,0],[0,0,1],b-a,.86,.4,PALE,'v')}for(const o of[-W/3,W/3])P.bx(0,-.72,o,L-2.5,.74,.55,UNDER,'V')}
      if(fine)for(const e of[-1,1])rebar(P,[e*(L/2-.2),.25,0],[e,0,0],R,9,W*.9,[0,0,1])},pitch,roll);
  deckBit(330.4,31.2,-Math.PI/2+.07,.33,.05,12.6,13.6,2.7,1);deckBit(319.6,27,.5,-.22,.3,5,4.4,1.1,0);deckBit(341.6,33.5,1.2,.26,-.2,5.6,4,1,0);deckBit(326,40,-.9,.1,.16,3.6,3,.35,0);
  // rubble, thinning out before the boulevard's pavement at z 44
  P.heap(330,0,25.5,8,3.4,fine?90:34,1.7,BROKEN,R,(x,z)=>G(x,z)+Math.max(0,1.9-Math.hypot((x-330)/8,(z-25.5)/3.6)*1.9));P.heap(330,0,31,12.5,8.5,fine?130:26,.75,BROKEN,R,G);if(fine)P.heap(330,0,31,14,10,190,.3,RUBBLE,R,G);
  for(const[x,z,r]of[[330,26,8],[322,31,5],[338,30,5.5]]){const n=12,b=P.count;P.v([x,G(x,z)+r*.16,z],[0,1,0],x,-z,RUBBLE);for(let i=0;i<n;i++){const a=i/n*6.2832,q=r*(.8+R()*.4),X=x+Math.cos(a)*q,Z=Math.min(43,z-Math.sin(a)*q*.8);P.v([X,G(X,Z)-.12,Z],[Math.cos(a)*.3,.95,-Math.sin(a)*.3],X,-Z,RUBBLE)}for(let i=0;i<n;i++)P.i.push(b,b+1+i,b+1+(i+1)%n)}
  if(fine)for(let i=0;i<14;i++){const x=320+R()*20,z=23+R()*15,y=G(x,z)+.4+R()*1.2;P.tube([[x,y-1,z],[x+R()-.5,y+.4,z+R()-.5],[x+(R()-.5)*2.4,y+.9+R(),z+(R()-.5)*2.4]],.025,3,BAR,false)}}

// ---------- bridges at street level
export function bridge(P,b,fine){const grand=b.kind==='grand',half=b.w/2,road=half-3,R=seeded('la-bridge-'+b.z),nz=fine?4:2,Z=[...Array(nz+1)].map((_,i)=>b.z-half+b.w*i/nz);P.ground=streetY(b.z)-7;
  // o across the river from its middle, n across the street from its middle
  const at=(o,n,h=0)=>{const z=b.z+n;return[riverX(z)+o,streetY(z)+h,z]},span=(n0,n1,h0,h1,L,o0=-REACH,o1=REACH,k=1)=>{const A=[],B=[];for(let i=0;i<=k;i++){const o=o0+(o1-o0)*i/k;A.push(at(o,n0,h0));B.push(at(o,n1,h1))}P.strip(A,B,L,n0,n0+Math.hypot(n1-n0,h1-h0),o0+60)};
  span(-road,road,0,0,TAR);for(const e of[-1,1]){const K=.15,i=e*road,o=e*half;e>0?span(i,i,0,K,PALE):span(i,i,K,0,PALE);e>0?span(i,o,K,K,CON):span(o,i,K,K,CON);e>0?span(o,o,K,-.75,PALE):span(o,o,-.75,K,PALE);for(const s of[-1,1]){const x=s*REACH,q=[at(x,i,0),at(x,o,0),at(x,o,K),at(x,i,K)];P.poly(s*e>0?q:q.reverse(),CON)}}
  // lines like those of the street
  const dash=(n,w,c,wear,a=-REACH,z=REACH)=>span(n-w/2,n+w/2,.013,.013,line(TAR,c,wear),a,z);for(const o of[-.16,.16])dash(o,.13,YELLOW,.5);if(grand||road>8.5)for(const o of grand?[-6.4,6.4]:[-4.5,4.5])for(let a=-33;a<31;a+=9)dash(o,.14,WHITE,.45+R()*.25,a,a+3);
  for(const o of[-road*.7,-road*.27,road*.27,road*.7])span(o-.9,o+.9,.007,.007,{...line(TAR,'#37332e',.5),ao:.4});for(const o of[-PIER_AT,PIER_AT,-33.6,33.6])span(-road,road,.012,.012,line(TAR,'#1d1a17',.1),o-.12,o+.12);
  for(let k=0;k<4;k++){const p=at((R()-.5)*56,(R()-.5)*road*1.7,.02);P.blot(p[0],p[1],p[2],1.2+R()*2.2,'#1a1714',.7,R,ROUGH)}
  // underside and girders. Lowest point 1.75 m under the road
  span(half,-half,-.75,-.75,UNDER,-REACH,REACH);const G=grand?7:5;for(let i=0;i<G;i++){const n=-half+1+(b.w-2)*i/(G-1),t=.34,edge=i===0||i===G-1,L=edge?CON:UNDER,k=fine?10:4,sag=o=>{const a=Math.abs(o),d=a<PIER_AT?a/PIER_AT:1-(a-PIER_AT)/14;return-1.32-.42*Math.max(0,d)**2.2};const line3=(m,h)=>[...Array(k*2+1)].map((_,j)=>{const o=-REACH+68*j/(k*2);return at(o,m,h==null?sag(o):h)});P.strip(line3(n+t,-.7),line3(n+t),L);P.strip(line3(n+t),line3(n-t),L);P.strip(line3(n-t),line3(n-t,-.7),L)}
  // wall piers on the banks, pointed toward the flow, and the ends set into the ground
  for(const e of[-1,1]){const o=e*PIER_AT,x=at(o,0)[0],f=Math.min(height(x,b.z-half),height(x,b.z+half),height(x+1.5,b.z),height(x-1.5,b.z))-1.1,A=at(o,-half+.4),B=at(o,half-.4),dx=(B[0]-A[0])/(b.w-.8),t=.62,ring=[[A[0]-dx*1.1,A[2]-1.1],[A[0]+t,A[2]],[B[0]+t,B[2]],[B[0]+dx*1.1,B[2]+1.1],[B[0]-t,B[2]],[A[0]-t,A[2]]],top=streetY(b.z)-1.6;
    for(let i=0;i<6;i++){const p=ring[i],q=ring[(i+1)%6];P.poly([[p[0],top,p[1]],[q[0],top,q[1]],[q[0],f,q[1]],[p[0],f,p[1]]],PIERS)}P.poly(ring.map(p=>[p[0],top,p[1]]).reverse(),CON);
    P.bar([A[0],top+.05,A[2]-.3],[B[0],top+.05,B[2]+.3],1.7,.5,CON);const c=at(e*32.6,-half),d=at(e*32.6,half);P.bar([c[0],c[1]-2.2,c[2]],[d[0],d[1]-2.2,d[2]],1.6,3,CON,'V')}
  // sides: plain rails on the small bridges, turned-looking posts under a heavy rail on the grand one
  for(const e of[-1,1]){const n=e*(half-.18),gap=!grand&&e===(b.z<0?1:-1)?[4,11]:grand&&e<0?[-15,-10]:[99,99];for(const[a,z]of[[-REACH,gap[0]],[gap[1],REACH]]){if(z>REACH||a>=REACH){if(a>=REACH)continue}const Z=Math.min(z,REACH);
      const rail=(h0,h1,t)=>{span(n+t/2,n+t/2,h1,h0,PALE,a,Z);span(n-t/2,n-t/2,h0,h1,PALE,a,Z);span(n-t/2,n+t/2,h1,h1,PALE,a,Z);span(n+t/2,n-t/2,h0,h0,UNDER,a,Z);for(const s of[a,Z]){const q=[at(s,n-t/2,h0),at(s,n+t/2,h0),at(s,n+t/2,h1),at(s,n-t/2,h1)];P.poly(s===Z?q.reverse():q,BROKEN)}};
      if(!fine){rail(.15,1.05,.24)}else{rail(.12,.34,.34);rail(.92,1.14,.36);const d=grand?.62:1.7;for(let o=a+.3;o<Z-.1;o+=d){const p=at(o,n,.3);grand?P.tube([[p[0],p[1],p[2]],[p[0],p[1]+.2,p[2]],[p[0],p[1]+.65,p[2]]],t=>t<.2?.13:t<.6?.15:.085,6,PALE,false):P.bx(p[0],p[1],p[2],.3,.65,.24,PALE,'vV')}}}
    if(gap[0]<40){const p=at((gap[0]+gap[1])/2,n-e*1.2,.15);P.heap(p[0],p[1],p[2],3,1,fine?22:8,.45,BROKEN,R,()=>p[1]);if(fine)for(const g of gap)rebar(P,at(g,n,1),[g===gap[0]?1:-1,0,0],R,4,.3,[0,0,1])}
    for(const o of grand?[-33,33]:[-33.4,33.4]){const p=at(o,n);P.bx(p[0],p[1]-.6,p[2],grand?1.3:.7,grand?3:2,grand?1:.6,PALE);if(grand)P.bx(p[0],p[1]+2.4,p[2],1.6,.24,1.3,CON)}
    if(!grand){for(const o of[-24,0,24])if(R()>.2){const p=at(o,n,1);lamp(P,p[0],p[1],p[2],6.4,fine,[[0,-e]])}}
    else{ // two low arches and a tall one each side, standing between road and pavement
      const m=e*(road+.72),arch=(o0,o1,rise,w,d,lost)=>{const k=fine?22:10,c=(o0+o1)/2,h=(o1-o0)/2,y=o=>rise*(1-((o-c)/h)**2),pts=[...Array(k+1)].map((_,i)=>o0+(o1-o0)*i/k),row=(q,u)=>pts.map(o=>{const s=-2*rise*(o-c)/h/h,l=Math.hypot(1,s),t=d*(.5+.22*(Math.abs(o-c)/h)**2);return at(o-s/l*u*t,m+q*w/2,.1+y(o)+u/l*t)});
          P.strip(row(-1,1),row(1,1),PALE);P.strip(row(1,1),row(1,-1),CON);P.strip(row(1,-1),row(-1,-1),UNDER);P.strip(row(-1,-1),row(-1,1),CON);
          for(let o=o0+3.1,i=0;o<o1-2.4;o+=3.1,i++){const top=y(o);if(top<1.3)continue;const p=at(o,m,.1);if(lost===i){if(fine)rebar(P,at(o,m,top-.1),[.2,-1,0],R,4,.3,[1,0,0]);P.bx(p[0],p[1],p[2],.42,.8,.42,BROKEN);continue}P.bx(p[0],p[1],p[2],.4,top,.42,PALE,'vV');if(fine){P.bx(p[0],p[1],p[2],.62,.5,.6,CON,'v')}}};
      arch(-PIER_AT,PIER_AT,8.6,1.05,1.15,e<0?3:8);arch(-REACH-8.5,-PIER_AT,4.2,.95,.9,-1);arch(PIER_AT,REACH+8.5,4.2,.95,.9,-1);
      span(m-.6,m-.6,.1,.55,PALE,-REACH,REACH);span(m+.6,m+.6,.55,.1,PALE,-REACH,REACH);span(m-.6,m+.6,.55,.55,CON,-REACH,REACH);
      for(const o of[-REACH-8.5,-PIER_AT,PIER_AT,REACH+8.5]){const p=at(o,m),big=Math.abs(o)<30,h=big?5.4:2.6;P.bx(p[0],p[1]-1.6,p[2],2.1,h+1.6,1.36,PALE,'v');P.bx(p[0],p[1]+h,p[2],2.4,.3,1.6,CON);P.bx(p[0],p[1]+h+.3,p[2],1.7,.45,1.05,PALE,'v');P.bx(p[0],p[1]-.5,p[2],2.4,1.15,1.6,CON,'v');
        if(fine)for(const s of[-1,1])for(const u of[-.55,0,.55])P.bx(p[0]+u,p[1]+1,p[2]+s*.7,.22,h-1.7,.1,CON,'v');
        if(big||o>0){const t=p[1]+h+.7;P.tube([[p[0],t,p[2]],[p[0],t+.5,p[2]],[p[0],t+3.1,p[2]]],t=>t<.2?.2:.09,fine?8:4,LAMP,false);for(const s of[-1,1]){P.tube([[p[0],t+2.5,p[2]],[p[0]+s*.45,t+2.75,p[2]],[p[0]+s*.85,t+3,p[2]]],.045,4,LAMP,false);P.tube([[p[0]+s*.85,t+2.95,p[2]],[p[0]+s*.85,t+3.15,p[2]],[p[0]+s*.85,t+3.5,p[2]],[p[0]+s*.85,t+3.62,p[2]]],t=>[.08,.2,.17,.02][Math.round(t*3)],fine?8:5,GLASS,false)}}}}}}

// ---------- the river's two ends
export function portal(P,fine){const z=-418.6,c=riverX(z),bed=height(c+8,z+1),top=height(c+60,z)+.06,R=seeded('la-portal'),W=36.5;P.ground=bed;const zb=z-9.5;
  // front wall with four openings, their insides going back into the dark
  const op=[-13.65,-4.55,4.55,13.65],ow=3.4,oh=5.1,face=(x0,x1,y0,y1)=>P.poly([[c+x0,y0,z],[c+x1,y0,z],[c+x1,y1,z],[c+x0,y1,z]],PIERS);let x=-W;for(const o of op){face(x,o-ow,bed-1,top);face(o-ow,o+ow,bed+oh,top);x=o+ow}face(x,W,bed-1,top);
  for(const o of op){const a=c+o-ow,b=c+o+ow,y0=bed+.03,y1=bed+oh,k=z-3.3,D=UNDER;P.poly([[a,y0,z],[a,y0,k],[a,y1,k],[a,y1,z]].reverse(),D);P.poly([[b,y0,k],[b,y0,z],[b,y1,z],[b,y1,k]].reverse(),D);P.poly([[a,y1,z],[a,y1,k],[b,y1,k],[b,y1,z]].reverse(),D);P.poly([[a,y0,z],[b,y0,z],[b,y0,k],[a,y0,k]],stone('#6b6251',.5));P.poly([[a,y0,k],[b,y0,k],[b,y1,k],[a,y1,k]],DARK);
    if(fine){for(let i=1;i<7;i++)if(R()>.3)P.rod([a+i*ow*2/7,y0+(R()<.3?1.5:0),z-1.6],[a+i*ow*2/7+(R()-.5)*.2,y1,z-1.6],.05,5,BAR)}else P.bar([a,y1-.8,z-1.6],[b,y1-.8,z-1.6],.1,.1,BAR);P.bx(c+o,bed+oh,z+.2,ow*2+1.2,.6,.55,CON,'n')}
  for(const o of[-18.2,-9.1,0,9.1,18.2]){P.poly([[c+o-.55,bed-1,z+2.2],[c+o+.55,bed-1,z+2.2],[c+o+.55,top-1.1,z+.02],[c+o-.55,top-1.1,z+.02]],CON);for(const s of[-1,1]){const q=[[c+o+s*.55,bed-1,z+2.2],[c+o+s*.55,bed-1,z],[c+o+s*.55,top-1.1,z]];P.poly(s>0?q:q.reverse(),CON)}}
  // lid over the culverts, with a kerb and rail, wide enough to drive along
  P.box([c-W,top-1.2,zb],[1,0,0],[0,1,0],[0,0,1],W*2,1.2,9.9,CON,'v');for(const[x0,x1]of[[-W,-9],[-2,W]])P.box([c+x0,top,z-.2],[1,0,0],[0,1,0],[0,0,1],x1-x0,1,.45,PALE,'v');P.heap(c-5.5,top,z-1,3,1.3,fine?16:6,.6,BROKEN,R,()=>top);P.heap(c-5.5,bed,z+3,4,2.2,fine?22:8,.9,BROKEN,R,()=>bed);
  if(fine)for(let x=-34;x<W;x+=3.4)if(x<-10||x>-1)P.rod([c+x,top+1,z],[c+x,top+1.75,z],.035,4,LAMP);for(const[x0,x1]of[[-34,-10.2],[-.2,35]])P.rod([c+x0,top+1.72,z],[c+x1,top+1.72,z],.04,4,LAMP);
  P.blot(c,top+.02,z-5,4,'#4b443b',.5,R)}
export function outfall(P,fine){const R=seeded('la-outfall');P.ground=0;// walls along both banks, stepping down into the sand
  for(const e of[-1,1]){const S=[];for(let z=574;z<=634;z+=fine?5:10)S.push(z);const X=z=>riverX(z)+e*(RIVER.top+1.2),T=z=>Math.min(streetY(566)+.9,Math.max(height(X(z)+e*2,z)+.9,1.6)),row=(o,f)=>S.map(z=>[X(z)+o,f(z),z]),low=z=>Math.min(height(X(z)-e*2.6,z),height(X(z),z))-1.4;
    // each strip is given left then right as seen going south
    P.strip(row(.4,T),row(-.4,T),PALE);P.strip(row(-.4,T),row(-.4,low),CON);P.strip(row(.4,low),row(.4,T),CON);const n=634;P.poly([[X(n)-.4,low(n),n],[X(n)+.4,low(n),n],[X(n)+.4,T(n),n],[X(n)-.4,T(n),n]],CON);
    for(let z=578;z<632;z+=9){const x=X(z);P.bx(x,T(z)-.2,z,1.15,.55,1.15,CON,'v')}}
  // a sill across the floor, flush enough to drive over, and blocks that once slowed the water with a wide lane left clear
  const z=596,c=riverX(z);for(const[x,q]of[[-15,0],[-11.4,3.4],[-15,6.8],[11.4,0],[15,3.4],[11.4,6.8],[-7.8,0],[7.8,6.8]]){const X=riverX(z+q)+x,y=height(X,z+q);P.slab([X-.8,y-.6,z+q+.9],[1,0,0],[0,1,0],[[0,0],[1.6,0],[1.4,1.7],[.2,1.7]],1.7,CON)}
  for(let k=0;k<6;k++){const X=c+(R()-.5)*40,Z=604+R()*24;P.heap(X,0,Z,2.6,1.6,fine?9:4,.8,BROKEN,R,height)}
  for(let i=0;i<4;i++){const x0=-17+i*8.6,q=[[x0,620],[x0+8.2,620],[x0+8.2,612],[x0,612]].map(([o,z])=>{const x=riverX(z)+o;return[x,height(x,z)+.1,z]});if(i!==2)P.poly(q,PIERS)}}
