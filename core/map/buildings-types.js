// The town's buildings: a plan for each plot, and the parts they are put together from.
// Building space: metres, +z is the front, +x to the right of someone looking out of the front door's wall from inside, y=0 is the plot's level ground.
import {LAYER as T,random,noise,Pile,panel,mark,pane,MARK as M,add,sub,cross,unit,turned,len} from './buildings-geo.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],neg=v=>[-v[0],-v[1],-v[2]],WALL=.25,SLAB=.22,LIFT=.15;
// openings: width, height, height of the sill
const HOLE={w:[1.2,1.3,.95],W:[2,1.55,.85],t:[.6,.6,1.65],d:[1,2.1,0],D:[1.6,2.3,0],r:[2.7,2.5,0],g:[3.5,3.3,0],b:[1.5,2.15,0],o:[1.1,2.1,0],v:[1.6,.7,3.6],u:[1.6,.6,2.8],B:[3.2,3.2,0]};
const C={con:'#b9b3a8',dark:'#24221f',frame:'#cfc8ba',iron:'#6b645c',dust:'#c9b89c',bar:'#8a5a3c'};

const FLOOR={bare:{l:T.concrete,c:'#c9c2b6'},screed:{l:T.plaster,c:'#b3aca0'},tile:{l:T.tiles,c:'#e6e0d4'},cream:{l:T.tiles,c:'#fff3dc'}},
  ROOF={pale:{l:T.concrete,c:'#dcd5c6'},screed:{l:T.plaster,c:'#aaa59b'},bitumen:{l:T.section,c:'#6a6763'},patched:{l:T.roof,c:'#c6c6c2'},sand:{l:T.section,c:'#cbbda6'}};

class Site{
  constructor(plot,fine,plan){Object.assign(this,{plot,fine,plan,war:{normal:0,damaged:1,ruined:2}[plot.state],id:plot.id});const r=random(plot.id);this.shift=[r.in(0,40),r.in(0,40)];
    this.pile=new Pile(this.shift);this.marks=new Pile(this.shift);this.g=fine?(plan.g||.225):.68;this.o=[r.in(0,90),r.in(0,90),r.in(0,90)];this.bites=plan.bites||[];this.chips=[];this.barsLeft=70;this.teethLeft=150;this.faces=[];this.wear=plan.wear??[.1,.5,.58][this.war];this.top=0;
    const c=plan.paint;this.look={out:{l:T.facade,c,wear:this.wear},core:{l:plan.core==='block'?T.block:T.brick,c:plan.core==='block'?'#e2ddd2':'#b4b2a8',ao:.85},rough:{l:T.section,c:'#c4b6a4',ao:.75},inn:{l:T.plaster,c:plan.inside||'#d9cdb8',ao:.42,dust:.4},reveal:{l:T.facade,c,ao:.72,wear:.2},con:{l:T.concrete,c:C.con},floor:{...FLOOR[plan.floor||'bare'],wear:[0,.45,.62][this.war],ao:.5},ceil:{l:T.plaster,c:'#cfc6b6',ao:.36,dust:0},roof:{...ROOF[plan.roof||'pale'],dust:.55}};
    if(this.war===2){this.look.inn={...this.look.inn,ao:.62};this.look.floor.ao=.75}
    this.field=this.bites.length?(p=>this.solid(p)):null;this.skin=(p,f)=>this.coat(p,f)}
  r(label){return random(this.id+':'+label)}
  solid(p,more=0){let m=9;for(const b of this.bites){const s=b.s||[1,1,1],d=b.n?p[0]*b.n[0]+p[1]*b.n[1]+p[2]*b.n[2]-b.d:Math.hypot((p[0]-b.c[0])/s[0],(p[1]-b.c[1])/s[1],(p[2]-b.c[2])/s[2])-b.r;if(d<m)m=d}
    m+=more;if(m>2.2)return m;const[a,b,c]=this.o,x=p[0]+a,y=p[1]+b,z=p[2]+c;return m+(noise(x*.9,y*.9,z*.9)-.5)*1.5+(noise(x*3.3,y*3.3,z*3.3)-.5)*.5+(noise(x*9,y*14,z*9)-.5)*.16}
  coat(p,f){let m=f<2.5?f-.06-.62*noise(p[0]*1.6+7,p[1]*1.6,p[2]*1.6):9;for(const c of this.chips){const d=Math.hypot(p[0]-c[0],(p[1]-c[1])*c[4],p[2]-c[2]);if(d<c[3]*1.6)m=Math.min(m,d-c[3]*(.35+1.05*noise(p[0]*4.3+9,p[1]*4.3,p[2]*4.3)))}return m}
  at(p,more=.35){return !this.bites.length||this.solid(p,0)>more}
  box(o,U,V,N,a,b,d,L,bev=0,skip=''){this.pile.box(o,U,V,N,a,b,d,L,this.fine?skip:skip,this.fine?bev:0)}
  // block laid on a wall: along s0..s1, up y0..y1, out from d0 to d1 (minus is into the wall)
  on(f,s0,s1,y0,y1,d0,d1,L,bev=0){const o=add(add(add(f.o,f.U,s0),f.V,y0),f.N,d0);this.box(o,f.U,f.V,f.N,s1-s0,y1-y0,d1-d0,L,bev)}
  place(f,s,y,d){return add(add(add(f.o,f.U,s),f.V,y),f.N,d)}
  bars(breaks,look,long=1,every=.2){if(!this.fine)return;const r=this.r('bars'+this.barsLeft);let run=0;for(const b of breaks){run+=b.l;if(run<every||this.barsLeft<=0)continue;run=0;if(r()<.25)continue;this.barsLeft--;this.bar(r,b.p,b.dir,(.2+r()**2*.95)*long)}}
  bar(r,p,dir,l){const P=[add(p,dir,-.12)],side=unit([r()-.5,(r()-.7)*1.1,r()-.5]);let q=add(p,dir,.02),v=dir;for(let k=0;k<4;k++){P.push(q);v=unit(add(add(v,side,.25+r()*.45),[0,-1,0],.16));q=add(q,v,l/3)}this.pile.tube(P,.008+r()*.005,3,{l:T.rust,c:'#9a7560'},false)}
  teeth(f){if(!this.fine||this.plan.noTeeth)return;const r=this.r('teeth'+this.faces.length),L={...this.look.core,ao:.9};for(const b of f.breaks){if(this.teethLeft<=0||r()>.3)continue;this.teethLeft--;const big=L.l===T.block,w=big?.3:.2,h=big?.17:.068,d=big?.17:.1;
      const a=(r()-.5)*.35,U=turned(f.U,f.N,a),V=turned(f.V,f.N,a),o=add(add(add(add(b.p,b.dir,.02+r()*.05),U,-w*r()),V,-h/2),f.N,(r()-.5)*.09-d/2);this.box(o,U,V,f.N,w*r.in(.55,1),h,d,L)}}
}

// ---------- walls with their openings
// spec: letters spread evenly along the wall, one text for each storey. '.' leaves a gap
function openings(spec,w){const L=[...spec.replace(/ /g,'')],size=L.map(k=>k==='g'||k==='B'?2:1),all=size.reduce((a,b)=>a+b,0);let from=0;return L.flatMap((k,i)=>{const s=w*(from+size[i]/2)/all,room=w*size[i]/all;from+=size[i];return HOLE[k]?[{k,s,i,room}]:[]})}
function wall(K,name,o,U,w,h,rows,q={}){
  // rows: [{y:floor height above the wall's foot, spec}]
  const holes=[];for(const{y,spec}of rows)for(const a of openings(spec,w)){const[hw,hh,sill]=HOLE[a.k],W=Math.min(hw,a.room-.35);holes.push({k:a.k,s0:a.s-W/2,s1:a.s+W/2,y0:y+sill,y1:y+sill+hh,floor:y,i:a.i})}
  const lineS=[...(q.lineS||[])],lineY=[...(q.lineY||[])];if(K.fine&&!K.war)for(const c of K.chips){const d=sub(c,o),n=cross(U,Y),s=d[0]*U[0]+d[2]*U[2];if(Math.abs(d[0]*n[0]+d[2]*n[2])>.05||s<-.1||s>w+.1)continue;for(let i=-5;i<=5;i++){lineS.push(s+c[3]*i*.27);lineY.push(d[1]+c[3]*i*.27)}}
  const L=K.look,f=panel(K.pile,{o,U,V:Y,w,h,t:WALL,m0:1,m1:1,holes,field:K.field,skin:K.skin,look:L.out,core:L.core,rough:L.core,inner:L.inn,edge:L.reveal,g:K.g,noInner:!K.fine&&!K.war,...q,lineS,lineY});
  f.name=name;f.holes=holes;K.faces.push(f);K.teeth(f);const r=K.r(name);for(const k of holes)fit(K,f,k,random(K.id+name+k.i+'/'+k.y0.toFixed(1)));void r;return f}
function chipsOn(K,f,n,r,top){ // knocks: corners, foot of the wall, and splinter strikes in a fought-over building
  for(let i=0;i<n;i++){const corner=r()<.4,low=r()<.45,s=corner?(r()<.5?0:f.w):r()*f.w,y=low?r()*.7:r()*top,p=K.place(f,s,y,0);K.chips.push([...p,K.war?r.in(.22,.55):r.in(.12,.32),r.in(.7,1.4)])}}

// ---------- what sits in an opening
function fit(K,f,k,r){
  const{s0,s1,y0,y1}=k,w=s1-s0,h=y1-y0,mid=K.place(f,(s0+s1)/2,(y0+y1)/2,-.12),life=K.bites.length?K.solid(mid):9,P=K.plan,fine=K.fine,wood={l:T.paintwood,c:P.trim||'#8fa39a'},metal={l:T.shutter,c:P.shutter||P.trim||'#b9b7ae'};
  if(life<.15||K.bites.length&&[[s0-.14,.5],[s1+.14,.5],[s0-.1,.95],[s1+.1,.95]].some(a=>K.solid(K.place(f,a[0],y0+h*a[1],-.12))<.02))return;const hurt=K.war&&(life<1.1||r()<.62),burnt=K.war&&life<2.2&&r()<.75,con={...K.look.con};k.hurt=hurt;k.burnt=burnt;
  const bar=(a,b,c,d,z0=-.15,z1=-.09,L=null)=>K.on(f,a,b,c,d,z0,z1,L||{l:T.paintwood,c:P.frame||C.frame,ao:.8});
  const glass=(a,b,c,d,z=-.12)=>{if(!fine){if(!hurt)K.on(f,a,b,c,d,z-.02,z,{l:T.plaster,c:C.dark,gloss:.9,dust:0});return}
    const q=(x,y)=>K.place(f,x,y,z),seed=r()*50;if(!hurt){pane(K.marks,[q(a,c),q(b,c),q(b,d),q(a,d)],M.glass,r.in(.45,.9),seed);return}
    for(const[x,y,i,j]of[[a,c,1,1],[b,c,-1,1],[b,d,-1,-1],[a,d,1,-1]]){if(r()<.25)continue;const u=r.in(.08,.5)*(b-a)*i,v=r.in(.08,.45)*(d-c)*j,A=q(x,y),B=q(x+u,y),D=q(x,y+v),E=q(x+u*r.in(.2,.6),y+v*r.in(.2,.6));const t=[A,B,E,D];if(i*j<0)t.reverse();pane(K.marks,t,M.shard,.8,seed)}};
  if('wWtbvu'.includes(k.k)){const e=.055,door=k.k==='b',n=k.k==='W'?3:k.k==='t'?1:'uv'.includes(k.k)?3:2;
    if(fine&&!(hurt&&r()<.3)){bar(s0,s0+e,y0,y1);bar(s1-e,s1,y0,y1);bar(s0+e,s1-e,y0,y0+e);bar(s0+e,s1-e,y1-e,y1);for(let i=1;i<n;i++)bar(s0+w*i/n-e/2,s0+w*i/n+e/2,y0+e,y1-e);if(h>1.2)bar(s0+e,s1-e,y0+h*.72,y0+h*.72+.04)}
    for(let i=0;i<n;i++)glass(s0+w*i/n+.03,s0+w*(i+1)/n-.03,y0+.03,y1-.03);
    if(!door&&!'uv'.includes(k.k))K.on(f,s0-.07,s1+.07,y0-.07,y0,-.1,.06,{...con,c:'#c6bfb2'},.012);
    if(P.brow&&k.k!=='t'&&r()<.9)K.on(f,s0-.2,s1+.2,y1+.12,y1+.2,-.05,.42,con,.015);
    if(P.arch!==false&&P.shutters&&'wb'.includes(k.k)&&r()<.85){ // hinged louvres, open flat on the wall or hanging by one hinge
      for(const g of[-1,1]){if(hurt&&r()<.35)continue;const half=w/2,a=g<0?s0-half-.02:s1+.02,sw=hurt&&r()<.45?r.in(-.5,.5):r.in(-.02,.02),out=r.in(.03,.07),top=K.place(f,g<0?s0:s1,y1,out),U0=neg(f.U),ax=g<0?U0:f.U,open=r.in(.02,.3)*(hurt?1.8:1);
        const Un=unit(add(ax.map(v=>v*Math.cos(open)),f.N,Math.sin(open))),Vn=turned(f.V,f.N,sw),UU=turned(Un,f.N,sw);let A=UU,B=neg(Vn),o=top;const N=cross(A,B),inward=N[0]*f.N[0]+N[1]*f.N[1]+N[2]*f.N[2]<0;void a;if(inward){o=add(o,A,half);A=neg(A)}
        const nn=cross(A,B);K.box(o,A,B,nn,half,h,.035,{...metal,c:P.trim});
        if(fine){const rim=(x,y,ww,hh)=>K.box(add(add(add(o,A,x),B,y),nn,-.008),A,B,nn,ww,hh,.051,wood);rim(0,0,.05,h);rim(half-.05,0,.05,h);rim(.05,0,half-.1,.06);rim(.05,h-.06,half-.1,.06);rim(.05,h*.5,half-.1,.05)}}}
    else if(!hurt&&r()<.5&&!'uv'.includes(k.k)){const d=h*r.in(.2,.75);K.on(f,s0+.01,s1-.01,y1-d,y1,-.085,-.07,{...metal,c:'#d5cfc0'})}
    if(P.grille&&k.floor<1&&!'uv'.includes(k.k)&&!hurt&&fine){const L={l:T.rust,c:'#8b8378'},n=Math.round(w/.14);for(let i=0;i<=n;i++){const s=s0+w*i/n;K.pile.tube([K.place(f,s,y0+.02,.03),K.place(f,s,y1-.02,.03)],.008,4,L,false)}for(const y of[.12,.5,.88])K.on(f,s0-.03,s1+.03,y0+h*y,y0+h*y+.025,.02,.04,L)}
    if(!door&&!hurt&&!'tuv'.includes(k.k)&&r()<(P.aircon??.22))aircon(K,f,r()<.5?s0+.45:s1-.45,y0-.75,r);
    k.streak=!door}
  else if(k.k==='d'||k.k==='D'){const n=k.k==='D'?2:1,L={l:P.door==='metal'?T.paintwood:T.planks,c:P.doorTint||'#a98f72'};
    if(fine){bar(s0,s0+.06,y0,y1,-.17,-.05,L);bar(s1-.06,s1,y0,y1,-.17,-.05,L);bar(s0+.06,s1-.06,y1-.06,y1,-.17,-.05,L)}
    for(let i=0;i<n;i++){if(hurt&&r()<.4)continue;const a=s0+.06+(w-.12)*i/n,b=a+(w-.12)/n-.01,left=i===0,turn=hurt?r.in(.3,1.6):i===1||r()<.75?0:r.in(.3,1.1),o=K.place(f,left?a:b,y0+.02,-.13),U=turned(left?f.U:neg(f.U),f.V,left?turn:-turn);
      const A=left?U:neg(U),oo=left?o:add(o,U,b-a),N=cross(A,Y);K.box(oo,A,Y,N,b-a,h-.09,.045,L);if(fine){const s=left?b-a-.12:.08;for(const z of[.045,-.05])K.box(add(add(add(oo,A,s),Y,1),N,z),A,Y,N,.03,.14,.03,{l:T.rust,c:'#cfc7b8',gloss:.4});for(const y of[.15,1.15])K.box(add(add(add(oo,A,.14),Y,y),N,.045),A,Y,N,b-a-.28,.8,.012,L)}}
    K.on(f,s0-.25,s1+.25,y0-.6,y0-.005,-.05,.45,con,.02);if(P.brow)K.on(f,s0-.3,s1+.3,y1+.15,y1+.25,-.05,.8,con,.02)}
  else if(k.k==='o'){if(!fine&&!K.war)K.on(f,s0,s1,y0,y1,-.24,-.2,{l:T.plaster,c:C.dark,dust:0})}
  else if('rgB'.includes(k.k)){if(!fine&&!K.war)K.on(f,s0,s1,y0,y1,-.26,-.22,{l:T.plaster,c:C.dark,dust:0});const L=k.k==='B'?{l:T.planks,c:P.doorTint||'#b59c80'}:{l:T.shutter,c:r.pick(P.rollers||['#9fb0a6','#b7a88c','#8f9aa3'])};
    if(k.k==='B'){for(const g of[0,1]){const turn=g?r.in(.02,.1):r.in(.5,1.2)*(P.barnOpen??1),o=K.place(f,g?s1:s0,y0+.03,-.05),U=turned(g?neg(f.U):f.U,f.V,g?turn:-turn),A=g?neg(U):U,oo=g?add(o,U,w/2):o,N=cross(A,Y);if(hurt&&g&&r()<.5)continue;K.box(oo,A,Y,N,w/2-.01,h-.05,.05,L);if(fine)for(const y of[.2,h*.48,h-.5])K.box(add(add(oo,Y,y),N,.05),A,Y,N,w/2-.01,.16,.03,L)}return}
    const up=hurt?r.in(0,.35):r()<(P.openShop??.3)?r.in(.55,.88):0,y=y0+h*up,b=hurt?r.in(.1,.35):0,bx=r.in(.25,.75),by=r.in(.2,.7),o=(u,v)=>{const e=Math.exp(-((u-bx)**2*14+(v-by)**2*12)),fold=hurt?(1-v)**3*Math.sin(u*7+bx*9)*.12:0;return K.place(f,s0+.01+(w-.02)*u,y+(y1-y)*v+(hurt?(1-v)**4*.13*(1+Math.sin(u*4+by*8)):0),-.14-(b*e)+fold)};
    if(!(hurt&&life<.7))K.pile.sheet(o,hurt&&fine?12:1,hurt&&fine?10:1,w,y1-y,L,{...L,ao:.4});
    K.on(f,s0,s1,y1-.02,y1+.0,-.24,.0,L);K.on(f,s0-.04,s1+.04,y1,y1+.34,-.02,.2,{...L,c:'#aaa396'},.02);for(const s of[s0,s1-.05])K.on(f,s,s+.05,y0,y1,-.18,-.08,{l:T.rust,c:C.iron});
    K.on(f,s0-.1,s1+.1,y0-.5,y0-.004,-.05,.28,con,.02)}
}
function aircon(K,f,s,y,r){const L={l:T.plaster,c:'#d8d2c4',gloss:.35},p=K.place(f,s,y+.25,.2);if(!K.at(p,.6))return;K.on(f,s-.4,s+.4,y,y+.55,.09,.39,L,.02);if(!K.fine)return;const c=K.place(f,s-.1,y+.275,.395),ring=(R,t,q)=>{const P=[];for(let i=0;i<=14;i++){const a=i/14*6.2832;P.push(add(add(c,f.U,Math.cos(a)*R),f.V,Math.sin(a)*R))}K.pile.tube(P,t,4,q,false)};for(const R of[.07,.14,.21])ring(R,.006,{l:T.plaster,c:'#77736a'});
  K.on(f,s-.32,s+.12,y+.06,y+.49,.385,.392,{l:T.plaster,c:'#3a3833'});for(const a of[-.3,.3])K.on(f,s+a-.02,s+a+.02,y-.04,y,0,.4,{l:T.rust,c:C.iron});const e=s+.37;K.pile.tube([K.place(f,e,y+.2,.12),K.place(f,e+.12,y+.1,.05),K.place(f,e+.12,y-.9-r()*.6,.04)],.018,5,{l:T.plaster,c:'#c9c2b2'},false)}

// ---------- weather and war on the outside of a wall
function weather(K,f,top,above=0){const r=K.r('dirt'+f.name),D=K.marks,fine=K.fine;
  mark(D,f,f.w/2,top+above-1,f.w,2,M.streak,K.war?.8:.5,f.streaks=r()*50);mark(D,f,f.w/2,.4+.6,f.w,1.3,M.damp,.75,r()*50);
  for(const k of f.holes){const w=k.s1-k.s0,c=(k.s0+k.s1)/2;if(k.streak&&fine)for(const s of[k.s0-.03,k.s1+.03])mark(D,f,s,k.y0-.75,.34,1.4,M.streak,r.in(.5,1),r()*50);
    if(k.burnt)mark(D,f,c,k.y1+.72,w*1.75,2.1,M.soot,r.in(.75,1),r()*50)}
  if(!K.war||!fine)return;const n=Math.round(f.w*top*(K.war===2?1.0:.8));let cx=0,cy=0;for(let i=0;i<n;i++){if(i%9===0){cx=r()*f.w;cy=.4+r()*(top-.6)}const a=r()*6.28,q=r()**.6*1.7,s=cx+Math.cos(a)*q,y=cy+Math.sin(a)*q*.7,z=r.in(.07,.17)*(r()<.12?2.1:1);if(s<.1||s>f.w-.1||y<.3||y>top-.1)continue;mark(D,f,s,y,z,z,M.pit,1,r()*50)}
  for(let i=0;i<f.w/3.5;i++)mark(D,f,r()*f.w,r.in(1,top-1),r.in(1.6,3),r.in(1.6,3),M.crack,r.in(.6,1),r()*50)}

// ---------- floors, roof edge, frame
function slab(K,x0,x1,z0,z1,y,top,holes=[],q={}){const h=z1-z0,f=panel(K.pile,{o:[x0,y,z1],U:X,V:neg(Z),w:x1-x0,h,t:SLAB,holes:holes.map(a=>({s0:a[0]-x0,s1:a[1]-x0,y0:z1-a[3],y1:z1-a[2]})),field:K.field&&(p=>K.solid(p,q.stay??.35)),look:top,inner:K.look.ceil,rough:{...K.look.rough,l:T.section},edge:K.look.con,g:K.g,cap:q.cap||(K.bites.length?'lrbt':''),sharp:true,noInner:!K.fine&&!K.war,...q});K.bars(f.breaks,null,1);return f}
// concrete post or beam: broken where the damage reaches it, with its steel showing
function member(K,p,axis,long,U,V,a,b,L,stay=.75){const n=Math.max(1,Math.ceil(long/.15));let from=null;const r=K.r('m'+p.map(v=>v.toFixed(1)));const end=(t,s)=>{if(!K.fine||K.barsLeft<4)return;for(const[i,j]of[[.2,.2],[.8,.2],[.8,.8],[.2,.8]]){K.barsLeft--;K.bar(r,add(add(add(p,axis,t),U,a*i),V,b*j),axis.map(v=>v*s),r.in(.2,.7))}};
  for(let i=0;i<=n;i++){const t=long*i/n,ok=i<n&&(!K.bites.length||K.solid(add(add(add(p,axis,t+long/n/2),U,a/2),V,b/2),stay)>0);if(ok&&from===null){from=t;if(i)end(t,-1)}if(!ok&&from!==null&&from>0&&i<n){from=null;continue}if(!ok&&from!==null){K.box(add(p,axis,from),U,V,axis,a,b,t-from,{...L,grain:axis,dust:.35});if(i<n)end(t,1);from=null}}}
function coping(K,f,y,L,out=.05){const n=Math.max(1,Math.round(f.w/(K.fine?1.1:3))),r=K.r('cope'+f.name+y.toFixed(1));for(let i=0;i<n;i++){const s=f.w*(i+.5)/n;if(!K.at(K.place(f,s,y,-.08),.4)||(K.war&&r()<.12))continue;const a=i?.006:-out,b=i<n-1?.006:-out;K.on(f,f.w*i/n+a,f.w*(i+1)/n-b,y-.01,y+.07+r()*.006,-.2,out,L,.015)}}

// ---------- one block of rooms. sides f b l r: a text for each storey, or null where another block joins on
function block(K,v){
  const{x0,x1,z0,z1,y0=0,n=1,H=3,parapet=.8,sides}=v,W=x1-x0,D=z1-z0,foot=y0?0:.4,L=K.look,roofY=y0+LIFT+H*n,con=L.con,top=roofY-y0+foot,base=y0-foot;v.roofY=roofY;K.top=Math.max(K.top,roofY+parapet);
  const S={f:[[x0,base,z1],X,W],r:[[x1,base,z1],neg(Z),D],b:[[x1,base,z0],neg(X),W],l:[[x0,base,z0],Z,D]},F={};
  const near={f:['l','r'],r:['f','b'],b:['r','l'],l:['b','f']},r=K.r('v'+x0+z0+y0),full=k=>sides[k]!==null&&sides[k]!==undefined;
  for(const k in S)if(full(k)){const[o,U,w]=S[k];chipsOn(K,{o,U,V:Y,N:cross(U,Y),w},Math.round(w*(K.war?.42:.2)),r,top)}
  for(const k in S)if(full(k)){const[o,U,w]=S[k],m0=full(near[k][0])?1:0,m1=full(near[k][1])?1:0,q={m0,m1,cap:(m0&&!K.war?'':'l')+(m1&&!K.war?'':'r')+(parapet?'':'t')};
    const rows=[].concat(sides[k]).map((spec,i)=>({y:foot+LIFT+H*i,spec}));F[k]=wall(K,k+x0+z0+y0,o,U,w,top,rows,q);weather(K,F[k],top,parapet);
    if(parapet){const e=panel(K.pile,{o:add(o,Y,top),U,V:Y,w,h:parapet,t:.16,m0,m1,cap:q.cap+'t',field:K.field,skin:K.skin,look:L.out,core:L.core,rough:L.core,inner:{...L.out,ao:.8,wear:Math.min(1,K.wear+.15)},edge:L.reveal,g:K.g,footing:K.bites.length?s=>[.2,.6,1,1.5].every(d=>K.solid(add(add(add(o,Y,top-d),U,s),F[k].N,-.1))>0):null});e.name='p'+k;e.w=w;mark(K.marks,e,w/2,parapet-1,w,2,M.streak,K.war?.8:.5,F[k].streaks);coping(K,e,parapet,{...con,c:'#c2b9a8'});K.teeth(e)}}
  // floors: the ground slab, each storey, then the roof
  const inset=(k,s)=>full(k)?s*.06:0,a0=x0+inset('l',1),a1=x1-inset('r',1),b0=z0+inset('b',1),b1=z1-inset('f',1),st=v.stairs,hole=st?[[st.x,st.x+4.1,st.z,st.z+1.1]]:[];
  if(!y0&&(K.fine||K.war))K.pile.poly([[a0,LIFT,b1],[a1,LIFT,b1],[a1,LIFT,b0],[a0,LIFT,b0]],L.floor,X,neg(Z),Y);
  if(K.fine||K.war)for(let i=1;i<n;i++)slab(K,a0,a1,b0,b1,y0+LIFT+H*i,L.floor,hole);
  if(v.roof!==false)slab(K,a0,a1,b0,b1,roofY,{...L.roof,ao:.95},v.stairUp?hole:[],{stay:.08});
  // the concrete frame hidden in the walls, bare where they have gone
  if(K.war&&v.frame!==false){const post=[[x0+.03,z0+.03],[x1-.22,z0+.03],[x1-.22,z1-.22],[x0+.03,z1-.22]],m=Math.max(1,Math.round(W/4.6));for(let i=1;i<m;i++){const x=x0+W*i/m-.1;post.push([x,z0+.03],[x,z1-.22])}for(const[x,z]of post)member(K,[x,y0-.2,z],Y,roofY-y0+.15,Z,X,.19,.19,con,1);
    for(let i=1;i<=n;i++){const y=y0+LIFT+H*i-.42;for(const z of[z0+.035,z1-.215])member(K,[x0+.04,y,z],X,W-.08,Y,Z,.4,.18,con,.65);for(const x of[x0+.035,x1-.215])member(K,[x,y,z0+.04],Z,D-.08,X,Y,.18,.4,con,.65);for(let i=1;i<m;i++)member(K,[x0+W*i/m-.1,y,z0+.1],Z,D-.2,X,Y,.2,.4,con,.6)}}
  // rooms
  if(K.fine||K.war)for(let i=0;i<n;i++)for(const w of v.rooms||[]){const along=w.x!==undefined,a=along?b1-b0-.36:a1-a0-.36,hs=(w.doors||[.3,.75]).map(t=>({s0:a*t-.45,s1:a*t+.45,y0:0,y1:2.1})),o=along?[w.x,y0+LIFT+H*i,b0+.18]:[a0+.18,y0+LIFT+H*i,w.z],inn={...L.inn},e=panel(K.pile,{o,U:along?Z:X,V:Y,w:a,h:H-SLAB,t:.12,holes:hs,field:K.field&&(p=>K.solid(p,.1)),skin:K.war?K.skin:undefined,look:inn,core:{...L.core,ao:.6},rough:{...L.core,ao:.6},inner:inn,edge:inn,g:K.g*1.3,cap:'lrt'});if(K.war===2)K.teeth(e)}
  if(st&&(K.fine||K.war))for(let i=0;i<(v.stairUp?n:n-1);i++)stairs(K,[st.x,y0+LIFT+H*i,st.z],X,4.1,1.05,H,17);
  return F}
function stairs(K,o,dir,run,w,H,n,L=K.look.con){const side=neg(cross(dir,Y)),t=run/n,h=H/n;L={...L,ao:.6};const N=cross(dir,Y);void side;const c=add(o,N,-w*.5);void c;
  const q=(x,y,z)=>add(add(add(o,dir,x),Y,y),N[2]>0||N[0]>0?N:neg(N),z),f=N[2]>0||N[0]>0; // z runs from 0 to w
  const poly=P=>K.pile.poly(f?P:P.reverse(),L);
  for(let i=0;i<n;i++){const a=i*t,b=a+t,y=(i+1)*h;if(K.bites.length&&K.solid(q(a,y,w/2),.4)<0)continue;poly([q(a,y,w),q(b,y,w),q(b,y,0),q(a,y,0)]);poly([q(a,y-h,0),q(a,y-h,w),q(a,y,w),q(a,y,0)]);const lo=Math.max(0,y-h-.16),hi=Math.max(0,y-.16);poly([q(a,lo,w),q(b,hi,w),q(b,y,w),q(a,y,w)]);poly([q(b,hi,0),q(a,lo,0),q(a,y,0),q(b,y,0)]);poly([q(a,lo,0),q(b,hi,0),q(b,hi,w),q(a,lo,w)])}}

// ---------- things on roofs and walls
function tank(K,x,y,z,kind,r){if(![-.7,0,.7].every(d=>K.at([x+d,y-.1,z],.35)&&K.at([x,y-.1,z+d*.6],.35)))return;const s=K.fine?16:8,leg={l:T.rust,c:C.iron,dust:.3};if(kind){ // steel drum on a stand
    for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.box([x+i*.42-.025,y,z+j*.3-.025],X,Y,Z,.05,.6,.05,leg);K.box([x-.5,y+.6,z-.35],X,Y,Z,1,.05,.7,leg);K.pile.tube([[x-.72,y+1.05,z],[x+.72,y+1.05,z]],.42,s,{l:T.rust,c:'#e0d8c8'})}
  else{const c=r.pick(['#d9d4c6','#5d6a66','#c9b48c']);K.box([x-.6,y,z-.6],X,Y,Z,1.2,.18,1.2,K.look.con);const L={l:T.plaster,c,gloss:.3};K.pile.tube([[x,y+.18,z],[x,y+.5,z],[x,y+.52,z],[x,y+.9,z],[x,y+.92,z],[x,y+1.3,z]],.55,s,L);K.pile.tube([[x,y+1.29,z],[x,y+1.34,z],[x,y+1.48,z],[x,y+1.5,z]],t=>[.55,.5,.24,.02][Math.round(t*3)],s,L);if(K.fine)K.pile.tube([[x+.5,y+.35,z],[x+.8,y+.3,z],[x+.8,y+.05,z],[x+1.8,y+.05,z+.4]],.022,5,{l:T.plaster,c:'#d8d2c4'},false)}}
function dish(K,x,y,z,r){if(!K.at([x,y+.5,z],.6))return;const a=r.in(-.5,.5)+2.2,d=unit([Math.cos(a),.75,Math.sin(a)]),U=unit(cross(Y,d)),V=cross(d,U),c=[x,y+.95,z],R=.42,L={l:T.plaster,c:'#cbc5b8',gloss:.3};K.pile.tube([[x,y,z],add(c,d,-.04)],.022,5,{l:T.rust,c:C.iron},false);const P=(u,v)=>{const q=u*6.2832,s=(.04+.96*v)*R;return add(add(add(c,U,Math.cos(q)*s),V,Math.sin(q)*s),d,s*s*.45)};K.pile.sheet(P,K.fine?16:8,2,1,.5,L);if(K.fine)K.pile.tube([P(.25,1),add(c,d,.42),P(.75,1)],.008,4,{l:T.rust,c:C.iron},false)}
function starters(K,x,y,z){if(!K.fine)return;const r=K.r('st'+x+z);if(!K.at([x,y,z],.5))return;K.box([x-.11,y-.05,z-.11],X,Y,Z,.22,.35,.22,K.look.con);for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.pile.tube([[x+i*.07,y+.2,z+j*.07],[x+i*.07+r.in(-.03,.03),y+.6,z+j*.07],[x+i*.08+r.in(-.12,.12),y+r.in(.85,1.1),z+j*.08+r.in(-.12,.12)]],.009,4,{l:T.rust,c:'#a8765a'},false)}
function pipe(K,f,s,top){const L={l:T.plaster,c:K.plan.pipe||'#b7aa94',gloss:.2};const from=.45,P=[];if(!K.at(K.place(f,s,top*.6,0),.5)||!K.at(K.place(f,s,top,0),.7))return;P.push(K.place(f,s,top,.02),K.place(f,s,top-.12,.09),K.place(f,s,from+.12,.09),K.place(f,s,from,.17));K.pile.tube(P,.048,K.fine?8:4,L,false);if(K.fine)for(let y=1.2;y<top-.3;y+=1.6)K.on(f,s-.065,s+.065,y,y+.05,0,.145,{l:T.rust,c:C.iron})}
function cable(K,a,b,sag=.12,n=6){if(!K.fine)return;const P=[];if(K.bites.length)n*=3;for(let i=0;i<=n;i++){const t=i/n,p=add(a.map((v,k)=>v+(b[k]-v)*t),Y,-sag*4*t*(1-t));if(!K.at(p,.3)){if(P.length){const e=P[P.length-1];P.push(add(e,Y,-.25),add(e,Y,-.8),add(e,Y,-1.1))}break}P.push(p)}if(P.length>1)K.pile.tube(P,.009,3,{l:T.plaster,c:'#2b2927'},false)}
function balcony(K,f,s,w,floor,style,r){const p=K.place(f,s,floor,.6),life=K.bites.length?K.solid(p):9,L=K.look,out=1.15;if(life<.3||K.bites.length&&[-.5,0,.5].some(t=>K.solid(K.place(f,s+w*t,floor-.1,-.1),.1)<0))return;const loose=life<1.1&&K.war,ang=loose?r.in(.18,.4):0,U=f.U,O=turned(f.N,U,ang),V=cross(O,U),o=K.place(f,s-w/2,floor-.02,-.02);void V;const up=turned(Y,U,ang);
  if(loose&&K.fine)for(let i=0;i<w/.2;i++){const a=s-w/2+(i+.5)*.2,n=o=>add(add(K.place(f,a,floor-.02,-.02),up,-.05),O,o);K.pile.tube([K.place(f,a,floor-.06,-.2),K.place(f,a,floor-.04,.01),add(n(.1),up,.09+r()*.05),add(n(.32),up,.05),n(.55)],.011,3,{l:T.rust,c:C.bar},false)}
  const put=(a,b,c,d,e,g,q,bev=0)=>K.box(add(add(add(o,U,a),up,c),O,e),U,up,O,b-a,d-c,g-e,q,bev);put(0,w,-.16,0,0,out,L.con,.015);
  if(style){const q={...L.out,ao:.9};put(0,w,0,.85,out-.1,out,q,.012);put(0,.1,0,.85,.04,out-.1,q);put(w-.1,w,0,.85,.04,out-.1,q);put(-.02,w+.02,.85,.91,out-.13,out+.03,L.con,.012)}
  else{const q={l:T.rust,c:K.plan.trim||C.iron};put(0,w,.92,.96,out-.06,out-.02,q);put(0,w,.1,.13,out-.055,out-.025,q);for(const x of[0,w-.03]){put(x,x+.03,.92,.96,.02,out-.06,q);put(x,x+.03,.1,.13,.02,out-.06,q);put(x,x+.04,0,.92,out-.06,out-.02,q)}
    if(K.fine){const bars=(n,at)=>{for(let i=1;i<n;i++){const[a,c]=at(i/n),A=add(add(add(o,U,a),up,.12),O,c);const bend=loose?r.in(-.12,.12):0;K.pile.tube([A,add(add(A,up,.4),O,bend),add(A,up,.8)],.007,3,q,false)}};bars(Math.round(w/.13),t=>[w*t,out-.04]);bars(8,t=>[.015,out*t]);bars(8,t=>[w-.015,out*t])}}}

// ---------- what fell down
function chunk(K,p,r,size,L){const n=5+(r()*3|0),up=unit([r()-.5,1.1,r()-.5]),U=unit(cross(up,[r()-.5,r()-.5,r()+.2])),V=cross(up,U),t=size*r.in(.18,.45),A=[],B=[];for(let i=0;i<n;i++){const a=(i+r()*.6)/n*6.2832,q=size*r.in(.32,.58),d=add(add(p,U,Math.cos(a)*q),V,Math.sin(a)*q);A.push(add(d,up,t/2));B.push(add(add(p,U,Math.cos(a)*q*r.in(.8,1.1)),add(V.map(v=>v*Math.sin(a)*q*r.in(.8,1.1)),up,-t/2)))}
  const e={l:T.section,c:'#c2b49f'};K.pile.poly(A,L,U,V,up);K.pile.poly([...B].reverse(),e,U,neg(V),neg(up));for(let i=0;i<n;i++){const j=(i+1)%n;K.pile.poly([B[i],B[j],A[j],A[i]],e)}}
function heap(K,c){ // {x,z,rx,rz,h,y=0,n}
  const r=K.r('heap'+c.x+','+c.z),y0=c.y??0,rings=K.fine?9:4,seg=K.fine?26:12,L=K.look,top=(x,z)=>{const u=(x-c.x)/c.rx,v=(z-c.z)/c.rz,d=Math.hypot(u,v)*(1+.9*(noise(x*.8+K.o[0],3,z*.8)-.5));const m=Math.max(0,Math.min(1-d,(1.08-Math.hypot(u,v))*2));return y0+c.h*.5*(1-(1-m)**2.6)*(.3+1.25*noise(x*.8,7,z*.8+K.o[2]))+(m>0?(noise(x*2.6,1,z*2.6)-.5)*.5*Math.min(1,m*4)*Math.min(1,c.h):0)-(.05+.12*Math.max(0,d-.85))};
  const G=[],q={l:T.debris,c:K.plan.dust||'#c2ae92'};for(let j=0;j<=rings;j++)for(let i=0;i<=seg;i++){const a=i%seg/seg*6.2832,d=(j/rings)*1.12,x=c.x+Math.cos(a)*c.rx*d,z=c.z+Math.sin(a)*c.rz*d,e=.12,n=unit([top(x-e,z)-top(x+e,z),2*e,top(x,z-e)-top(x,z+e)]);G.push(K.pile.v([x,top(x,z),z],n,x,z,q))}
  for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;if(j)K.pile.i.push(G[a],G[a+1],G[b]);K.pile.i.push(G[a+1],G[b+1],G[b])}
  const n=Math.round((c.n??c.rx*c.rz*21)*(K.fine?1:.14)),big=K.fine?1:1.7,blk0=L.core.l===T.block,look=[{...L.out,wear:.6},{...L.con},{l:T.section,c:'#cdc1ae'},{...L.out,wear:.3}],loose=(blk0?['#d2c8b8','#c4b7a2','#b3a791']:['#c4785a','#b0664a','#c9937a']).map(c=>({l:T.section,c}));
  for(let i=0;i<n;i++){const a=r()*6.2832,d=r()**.55*1.2,x=c.x+Math.cos(a)*c.rx*d,z=c.z+Math.sin(a)*c.rz*d,t=r();const y=top(x,z);if(!inPlot(K,x,z))continue;if(t<.5){const blk=L.core.l===T.block,w=(blk?.39:.21)*r.in(blk?.4:.45,.95)*big,h=(blk?.15:.068)*big,dd=(blk?.19:.105)*big,U=unit([r()-.5,(r()-.5)*.7,r()-.5]),V=unit(cross(U,[r()-.5,r()-.3,r()-.5])),N=cross(U,V);K.box(add(add(add([x,y+h*.2,z],U,-w/2),V,-h/2),N,-dd/2),U,V,N,w,h,dd,loose[r()*3|0])}
    else chunk(K,[x,y+.02,z],r,r.in(.1,t>.95?1:.42)*big,look[r()*4|0])}
  if(K.fine)for(let i=0;i<c.rx*c.rz*.8&&K.barsLeft>0;i++){K.barsLeft--;const a=r()*6.2832,d=r()*.8,x=c.x+Math.cos(a)*c.rx*d,z=c.z+Math.sin(a)*c.rz*d;K.bar(r,[x,top(x,z),z],unit([r()-.5,.5+r(),r()-.5]),r.in(.5,1.6))}
  return top}
const inPlot=(K,x,z)=>Math.abs(x)<K.plot.long/2+1&&Math.abs(z)<K.plot.wide/2+1;
// a piece of floor torn loose: hinge at p, falling away along dir, ang below level
function hung(K,p,dir,w,l,ang,top=K.look.floor,L2=K.look.ceil){dir=unit(dir);
  let edge=null;for(let t=-2.6;t<3;t+=.08){const q=add(add(p,dir,t),Y,-.1);if(K.solid(q,p[1]>K.top-1.6?.08:.35)>0)edge=t;else if(edge!==null)break}if(edge===null)return;p=add(p,dir,edge+.16); // start from where the floor really ends
const c=Math.cos(ang),s=Math.sin(ang),V=add(dir.map(v=>v*c),Y,-s),N=add(dir.map(v=>v*s),Y,c),U=cross(V,N),o=add(p,U,-w/2),seed=p[0]*3.1+p[2];
  const f=panel(K.pile,{o,U,V,w,h:l,t:SLAB*.9,look:{...top,ao:.8},inner:{...L2,ao:.6},rough:K.look.rough,edge:K.look.rough,g:K.fine?.16:.45,cap:'lrbt',sharp:true,field:q=>{const d=sub(q,o),a=d[0]*U[0]+d[1]*U[1]+d[2]*U[2],b=d[0]*V[0]+d[1]*V[1]+d[2]*V[2];return Math.min(a,w-a,l-b,b+.6)-.05-.75*noise(a*1.7+seed,b*1.7,seed)+.15*noise(a*7,b*7,2)}});K.bars(f.breaks,null,.8,.24);
  if(K.fine){const r=K.r('hinge'+seed);for(let i=0;i<w/.2;i++){const a=add(o,U,(i+.5)*.2);K.pile.tube([add(add(a,dir,-.6),Y,-.09),add(add(a,dir,-.16),Y,-.08),add(add(a,dir,.02),Y,-.03+r()*.09),add(add(a,V,.3),N,-.05),add(add(a,V,.6),N,-.09)],.011,3,{l:T.rust,c:C.bar},false)}}}
function fallenSheet(K,p,U,V,w,h,bend,L,r){const N=cross(U,V),a=r.in(0,6),n=K.fine?10:3;K.pile.sheet((u,v)=>add(add(add(p,U,(u-.5)*w),V,(v-.5)*h),N,bend*(Math.sin(u*3+a)*.5+Math.cos(v*4+a)*.4+(u*u-.3)*v)),n,n,w,h,L)}

// ---------- pitched roofs: ridge runs along x
function pitched(K,v){const{x0,x1,z0,z1,eave,ridge,look,under,over=.45,end=.3,t=.05,stay=.2,rafters=1.1}=v,mid=(z0+z1)/2,half=(z1-z0)/2,rise=ridge-eave,L=Math.hypot(half,rise),c=half/L,s=rise/L,full=L+over;
  for(const g of[1,-1]){const V=[0,s,-g*c],U=g>0?X:neg(X),o=[g>0?x0-end:x1+end,ridge-s*full,mid+g*c*full];const f=panel(K.pile,{o:add(o,cross(U,V),t),U,V,w:x1-x0+2*end,h:full,t,look,inner:under,rough:{...look,ao:.8},edge:{...look,ao:.8},g:K.g,cap:'lrbt',sharp:true,neat:true,field:K.field&&(p=>K.solid(p,stay))});f.name='roof'+g;f.holes=[];
    const beam=v.beam||{l:T.planks,c:'#b89c7c',ao:.6},n=Math.round((x1-x0)/rafters);if(K.fine||K.war)for(let i=0;i<=n;i++){const x=x0+.1+(x1-x0-.2)*i/n;member(K,[x-g*.04,ridge-s*L*1.02-.03,mid+g*c*L*1.02],V,L,g>0?X:neg(X),g>0?cross(V,X):cross(X,V),.08,.14,beam,v.beamStay??1.1)}
    if(v.tiles&&K.fine){for(let i=0;i<(x1-x0+2*end)/.21;i++){const p=add(add(o,U,.1+i*.21),V,.02);if(!K.at(p,.1))continue;K.pile.tube([add(p,V,-.05),add(p,V,.35)],.085,8,look,true)}}}
  const cap=v.tiles?.13:.1;for(let i=0;i<(x1-x0+2*end)/.42;i++){const x=x0-end+i*.42;if(!K.at([x+.2,ridge,mid],.35-stay))continue;if(v.tiles)K.pile.tube([[x,ridge+.02,mid],[x+.46,ridge+.04,mid]],cap,K.fine?10:6,look);else if(i%5===0)for(const g of[1,-1]){const U=g>0?X:neg(X),V=[0,s,-g*c];K.box(add([g>0?x:Math.min(x1+end,x+2.12),ridge+.06,mid],V,-.3),U,V,cross(U,V),Math.min(2.12,x1+end-x),.31,.012,look)}}}
const gable=(w,eave,rise)=>(s,y)=>{const d=Math.abs(s-w/2)/(w/2);return eave+rise*(1-d)-y};
const flip=(plan,on)=>v=>on?{...v,x0:-v.x1,x1:-v.x0,sides:{f:rev(v.sides.f),b:rev(v.sides.b),l:rev(v.sides.r),r:rev(v.sides.l)},rooms:v.rooms?.map(w=>w.x!==undefined?{...w,x:-w.x-.0}:{...w,doors:w.doors?.map(d=>1-d)}),stairs:v.stairs&&{...v.stairs,x:-v.stairs.x-4.1}}:v;
const rev=a=>a==null?a:[].concat(a).map(s=>[...s].reverse().join(''));

// ================= the buildings
const KIND={
  house(K,P){const r=K.r('house'),m=flip(0,P.mirror),sx=P.mirror?-1:1;
    if(P.plan===1){ // square two-storey house, roof stair room, tank
      const F=block(K,m({x0:-5,x1:5,z0:-4.2,z1:4.2,n:2,sides:{f:['w d w','w b w'],b:['w.t','w w t'],l:['.w.','w w'],r:['w .','w .']},rooms:[{z:-.6,doors:[.3,.82]},{x:.6,doors:[.24]}],stairs:{x:.75,z:-3.9},stairUp:true}));const ry=6.15;
      const R=block(K,m({x0:.55,x1:4.95,z0:-4.15,z1:-1.35,y0:ry,n:1,H:2.35,parapet:.25,sides:{f:['o.t'],b:['.'],l:['.'],r:['.']}}));void R;
      balcony(K,F.f,5,3.4,3.55,P.solidBalcony,r);tank(K,-3.2*sx,ry,-2.6,0,r);tank(K,-1*sx,ry,-3.2,1,r);dish(K,-4*sx,ry,1.6,r);pipe(K,F.f,P.mirror?9.7:.3,6.5);pipe(K,F.b,.35,6.5);pipe(K,F.l||F.r,8.1,6.5);cable(K,K.place(F.f,.1,3.2,.03),K.place(F.f,9.9,3.35,.03),.06);cable(K,K.place(F.f,3,6.2,.03),K.place(F.f,3.2,3.2,.03),0);
      for(const x of[-4.8,4.8])for(const z of[4])starters(K,x,ry+.8,z)}
    else if(P.plan===2){ // low house with rooms and a terrace above, outside stair
      const F=block(K,m({x0:-5.5,x1:5.5,z0:-4.3,z1:4.3,n:1,sides:{f:['w w d w'],b:['w t w w'],l:['w .'],r:['. w']},rooms:[{z:.2,doors:[.2,.7]},{x:-.4,doors:[.7]}]})),ry=3.15;
      const G=block(K,m({x0:-5.45,x1:-.3,z0:-4.25,z1:4.25,y0:ry,n:1,parapet:.6,sides:{f:['b w'],b:['w t'],l:['w w'],r:['. d']},rooms:[{z:-.4,doors:[.5]}]}));
      const e=P.mirror?-1:1;// stair up the open end
      for(let i=0;i<18;i++){const y=(i+1)*.175,z=-3.6+i*.27,x=e>0?5.5:-6.5;if(!K.at([x+.5*1,y,z],.1))continue;K.box([x,Math.max(-.3,y-.45),z],X,Y,Z,1,y-Math.max(-.3,y-.45),.275,K.look.con,.01)}for(let i=0;i<5;i++){const z=-3.4+i*1.05,y=i*.68;if(y>.4)K.box([e>0?6.35:-6.5,-.3,z],X,Y,Z,.15,y,.2,K.look.con)}
      K.box([e>0?5.5:-6.5,2.98,1.26],X,Y,Z,1,.17,1.2,K.look.con,.01);tank(K,-3*sx,ry+3,-2.8,1,r);dish(K,-1.4*sx,ry+3,2.8,r);dish(K,4.6*sx,ry,-3.6,r);tank(K,3.8*sx,ry,-2.2,0,r);
      const q={l:T.planks,c:'#c0a888'};for(const x of[.5,2.8,5.1])for(const z of[1.2,4])member(K,[x*sx-.05,ry,z],Y,2.3,Z,X,.1,.1,q,.2);for(const z of[1.2,4])member(K,[Math.min(.3*sx,5.4*sx),ry+2.3,z],X,5.1,Y,Z,.12,.1,q,.2);if(K.fine||1)for(let i=0;i<12;i++)member(K,[(.4+i*.43)*sx-.03,ry+2.42,.8],Z,3.7,X,Y,.05,.07,q,.2);
      pipe(K,F.f,P.mirror?.3:10.7,3.4);pipe(K,G.f,P.mirror?4.9:.25,3);cable(K,K.place(F.f,.1,3.1,.03),K.place(F.f,10.9,3.3,.03),.05)}
    else{ // L-shaped house round a porch
      const F=block(K,m({x0:-5.8,x1:-.4,z0:-4.6,z1:4.6,n:2,sides:{f:['w w','b w'],b:['w t','w t'],l:['w . w','w w w'],r:['. d .','. w w']},rooms:[{z:.6,doors:[.6]}],stairs:{x:-5.1,z:-4.3},stairUp:true})),G=block(K,m({x0:-.45,x1:5.8,z0:-4.6,z1:.6,n:1,sides:{f:['w d w'],b:['w t w'],l:null,r:['w .']},rooms:[{x:2.6,doors:[.5]}]}));
      const q=K.look.con,z1=3.6;for(const x of[1.4,3.5,5.6]){member(K,[x*sx-.12,-.3,z1-.24],Y,2.95,Z,X,.24,.24,K.look.out,.2);K.box([x*sx-.17,-.3,z1-.29],X,Y,Z,.34,.6,.34,q,.02)}if(K.at([3*sx,2.8,2.5],.1))slab(K,sx>0?-.38:-5.9,sx>0?5.9:.38,.62,3.75,2.87,{...K.look.roof},[],{cap:'lrbt',stay:.1});K.pile.box([Math.min(-.3*sx,5.8*sx),-.3,.6],X,Y,Z,6.1,.42,3.1,{...K.look.floor,ao:.9});
      tank(K,-2.2*sx,6.15,2.6,0,r);dish(K,-1.2*sx,6.15,-1,r);tank(K,4*sx,3.15,-3.3,1,r);balcony(K,F.f,P.mirror?4.05:1.35,2.3,3.55,P.solidBalcony,r);pipe(K,F.f,P.mirror?.25:5.15,6.5);pipe(K,G.f,P.mirror?.4:5.9,3.4);pipe(K,F.b,4.9,6.5);starters(K,5.5*sx,3.95,-4.4);starters(K,5.5*sx,3.95,.4);cable(K,K.place(F.f,.1,3.3,.03),K.place(F.f,5.3,3.2,.03),.04)}},
  shop(K,P){const r=K.r('shop'),F=block(K,{x0:-5.8,x1:5.8,z0:-4.4,z1:4.2,n:P.n||2,H:3.2,sides:{f:['r r r','b w w b','w w w w'].slice(0,P.n||2),b:['w d t .','w t w w','w t w w'].slice(0,P.n||2),l:['. .','w w','w w'].slice(0,P.n||2),r:['. w','w .','w .'].slice(0,P.n||2)},rooms:[{z:-1.4,doors:[.17,.8]}],stairs:{x:.4,z:-4.1}}),ry=.15+3.2*(P.n||2);
    // awning over the pavement: frame and sheet, torn in the fighting
    const L={l:T.corrugated,c:P.awning||'#c7b59a'},iron={l:T.rust,c:C.iron};for(let i=0;i<3;i++){const s=F.f.w*(i+.5)/3,a=random(K.id+'aw'+i),k=K.place(F.f,s,3.2,.7);if(!K.at(k,.5))continue;const w=3.3,d=1.45,sag=K.war?a.in(.05,.5):.02,drop=K.war&&a()<.5?a.in(.2,.8):0,side=a()<.5?1:0;
      const at=(u,v)=>K.place(F.f,s+(u-.5)*w,3.32-v*.42-drop*v*(side?u:1-u)-(K.war?sag*Math.sin(u*3.14)*Math.sin(v*2.6)*.5:0),.05+v*d*(1-.12*drop));K.pile.sheet(at,K.war&&K.fine?10:2,K.war&&K.fine?6:1,w,d,L);const bar=(...q)=>K.pile.tube(q,.018,K.fine?5:3,iron,false);bar(at(0,.02),at(0,1));bar(at(1,.02),at(1,1));bar(at(0,1),at(.5,1),at(1,1));for(const u of[0,1])bar(add(at(u,.85),Y,-.03),K.place(F.f,s+(u-.5)*w,2.62,.03))}
    const f=F.f;K.on(f,.3,f.w-.3,3.62,3.7,0,.1,{l:T.rust,c:C.iron});for(const[a,b]of[[.6,4.1],[4.4,7.2],[7.6,11]]){const p=K.place(f,(a+b)/2,3.95,.1);if(K.at(p,.6)&&!(K.war&&r()<.35))K.on(f,a,b,3.7,4.12,.02,.1,{l:T.paintwood,c:r.pick(['#b8a78a','#8ea2a6','#b48f7c'])},.01)}
    for(const i of[0,3])balcony(K,f,f.w*(i+.5)/4,2.3,3.75,i?1:0,r);tank(K,-3.6,ry,-2.4,0,r);tank(K,3.4,ry,-2.8,1,r);dish(K,-1,ry,2.8,r);dish(K,4.8,ry,1,r);pipe(K,f,.25,ry);pipe(K,F.b,5.4,ry);cable(K,K.place(f,.1,3.5,.13),K.place(f,f.w-.1,3.55,.13),.08,9);cable(K,K.place(f,5.8,ry,.03),K.place(f,5.9,3.6,.03),0);for(const x of[-5.6,0,5.6])starters(K,x,ry+.8,-4.2)},
  flats(K,P){const n=P.n,r=K.r('flats'),rows=(a,b)=>[a,...Array(n-1).fill(b)],F=block(K,{x0:-6.9,x1:6.9,z0:-5,z1:4.9,n,sides:{f:rows('w w D w w','b w w w b'),b:rows('w t t w','w t t w'),l:rows('w w','w w'),r:rows('. w','w w')},rooms:[{z:.3,doors:[.12,.5,.88]},{x:-2.4,doors:[.2,.8]},{x:2.5,doors:[.2,.8]}],stairs:{x:-2.05,z:-4.7},stairUp:true}),ry=.15+3*n;
    for(let k=1;k<n;k++)for(const i of[0,4])balcony(K,F.f,F.f.w*(i+.5)/5,2.6,.4+.15+3*k,(k+i+(P.odd||0))%3===0,r);
    block(K,{x0:-2.2,x1:2.4,z0:-4.9,z1:-2,y0:ry,n:1,H:2.4,parapet:.25,sides:{f:['o . t'],b:['.'],l:['.'],r:['.']}});
    for(const[x,z,k]of[[-5.4,-3.4,0],[-3.7,-3.6,0],[4.3,-3.4,1],[5.4,-1.5,0]])tank(K,x,ry,z,k,r);for(const[x,z]of[[-6,2.5],[-4.8,3.4],[3.4,3.3],[6,2],[1,3.8]])dish(K,x,ry,z,r);
    for(const s of[.25,F.f.w/2-1.5,F.f.w-.25])pipe(K,F.f,s,ry+.3);pipe(K,F.b,6.9,ry+.3);for(let k=1;k<n;k++)cable(K,K.place(F.f,.2,.3+3*k,.03),K.place(F.f,F.f.w-.2,.35+3*k,.03),.05,9);
    const e=F.f;K.on(e,e.w/2-1.5,e.w/2+1.5,2.95,3.1,-.05,1.3,K.look.con,.02);for(const x of[-6.7,-2.3,2.3,6.7])starters(K,x,ry+.8,4.7)},
  garage(K,P){const r=K.r('garage'),F=block(K,{x0:-6.8,x1:3.2,z0:-4.8,z1:3.4,n:1,H:4,parapet:.6,sides:{f:['g g'],b:['u u u'],l:['. u'],r:['. .']}}),G=block(K,{x0:3.15,x1:6.9,z0:-4.8,z1:1.6,n:1,H:3,parapet:.5,sides:{f:['w d'],b:['w'],l:null,r:['w .']}});
    const f=F.f,L={l:T.corrugated,c:'#c3b8a4'},iron={l:T.rust,c:C.iron,dust:.25}; // lean-to canopy on posts
    const at=(u,v)=>[-6.9+10.2*u,3.95-v*.5,3.42+v*2.1];K.pile.sheet(at,2,1,10.2,2.2,L);for(let i=0;i<4;i++){const x=-6.7+i*3.27;K.pile.tube([[x,-.3,5.3],[x,3.45,5.3]],.045,K.fine?8:4,iron,false);K.box([x-.03,3.8,3.42],X,Y,unit([0,-.24,1]),.06,.08,2.1,iron)}K.box([-6.8,3.42,5.27],X,Y,Z,10,.06,.06,iron);
    for(const x of[4,6]){K.box([x-.3,3.15,-3],X,Y,Z,.6,.5,.6,{l:T.plaster,c:'#cfc8ba'},.02)}tank(K,-5,4.15,-3,1,r);tank(K,5,3.15,-1,0,r);dish(K,2,4.15,-3.4,r);pipe(K,F.b,.4,4.4);pipe(K,G.f,3.5,3.4);aircon(K,F.r||F.b,2,2.4,r);cable(K,K.place(f,.2,4.2,.03),K.place(f,9.8,4.25,.03),.06);
    if(K.fine){// work bench and shelves inside, seen through the open door
      const w={l:T.planks,c:'#a08a70',ao:.5};K.box([-6.4,1,-4.4],X,Y,Z,4.5,.08,.7,w);for(const x of[-6.3,-4.2,-2.1])K.box([x,.15,-4.3],X,Y,Z,.08,.85,.5,w);for(const y of[1.7,2.3])K.box([-6.4,y,-4.5],X,Y,Z,4.5,.05,.35,w);K.box([-1,.15,-4.4],X,Y,Z,1.2,1.5,.55,{l:T.rust,c:'#b9b0a4',ao:.5},.02)}},
  warehouse(K,P){const r=K.r('ware'),x0=-7.2,x1=7.2,z0=-5.4,z1=5.2,E=4.9,R=6.9,w=x1-x0,d=z1-z0,L=K.look,q={frame:false};void q;const top=E+.4;
    const side=(name,o,U,ww,rows,extra={})=>{const f0={o,U,V:Y,N:cross(U,Y),w:ww};chipsOn(K,f0,3,r,3);const f=wall(K,name,o,U,ww,top+(extra.up||0),rows,{cap:'t',...extra.q,clip:extra.clip,lineS:extra.lineS,lineY:extra.lineY});weather(K,f,top);return f};
    const F=side('f',[x0,-.4,z1],X,w,[{y:.55,spec:'v g v g v'}]);side('b',[x1,-.4,z0],neg(X),w,[{y:.55,spec:'v v v v'}]);const ga={up:R-E,clip:gable(d,top,R-E),lineS:[d/2],lineY:[top],q:{cap:'tlr'}};side('r',[x1,-.4,z1],neg(Z),d,[{y:.55,spec:'. d .'}],ga);side('l',[x0,-.4,z0],Z,d,[{y:.55,spec:'v . v'}],ga);K.top=R;
    K.pile.poly([[x0,LIFT,z1],[x1,LIFT,z1],[x1,LIFT,z0],[x0,LIFT,z0]],{l:T.roof,c:'#c2b8a6',ao:.6},X,neg(Z),Y);
    const tin={l:T.corrugated,c:P.tin||'#d6c8b4',dust:.35};pitched(K,{x0,x1,z0,z1,eave:E+.02,ridge:R+.04,look:tin,under:{...tin,ao:.45},over:.5,end:.25,t:.03,stay:0,rafters:2.4,beam:{l:T.rust,c:'#94877b',ao:.6},beamStay:1.6});
    const iron={l:T.rust,c:'#94877b',ao:.6};if(K.fine||K.war)for(const i of[1,3,4,6]){const x=x0+w*i/7;member(K,[x-.05,E-.12,z0+.2],Z,d-.4,X,Y,.1,.12,iron,1.4);member(K,[x-.04,E,-.14],Y,R-E-.1,Z,X,.08,.08,iron,1.4);for(const z of[z0+.25,z1-.45])member(K,[x-.1,-.2,z],Y,E+.1,Z,X,.2,.2,iron,2)}
    for(const g of[1,-1])for(let i=1;i<4;i++){const t=i/4;member(K,[x0,E+(R-E)*t-.11,g*(d/2)*(1-t)+(z0+z1)/2],X,w,Y,Z,.07,.05,iron,1.2)}
    pipe(K,F,.3,5);pipe(K,F,w-.3,5);K.on(F,0,w,5.02,5.12,0,.02,L.con);for(const y of[1.2])K.on(F,0,w,y,y+.06,0,.012,L.con);
    if(K.war){for(const[x,z,a]of[[2.4,1.6,.5],[4.4,-1.2,-.4],[1,-2,.2]])fallenSheet(K,[x,.9,z],unit([Math.cos(a),.35,Math.sin(a)]),unit([-Math.sin(a)*.8,.5,Math.cos(a)]).map(v=>v),1.1,2.6,.35,tin,r);fallenSheet(K,[4.9,4.6,2.6],unit([.2,-1,.25]),unit([1,.15,.1]),2.4,1,.3,tin,r)}},
  school(K,P){const r=K.r('school'),F=block(K,{x0:-7,x1:7,z0:-5.2,z1:3.4,n:2,H:3.2,parapet:.7,sides:{f:['W W D W W','W W W W W'],b:['w w t w w','w w w w w'],l:['. w','w w'],r:['w .','w w']},rooms:[{z:.9,doors:[.1,.4,.65,.9]},{x:-2.2,doors:[.8]},{x:2.6,doors:[.8]}],stairs:{x:-1.9,z:-4.9}}),L=K.look.con;
    // covered walk along the front on concrete posts
    for(let i=0;i<6;i++)member(K,[-6.9+i*2.72,-.3,5.1],Y,3.3,Z,X,.26,.26,L,.4);slab(K,-7.1,7.1,3.42,5.6,3.2,{...K.look.roof},[],{cap:'lrbt',stay:.25});K.pile.box([-7.1,-.3,3.4],X,Y,Z,14.2,.44,2.1,{...L});for(let i=1;i<5;i++)K.on(F.f,F.f.w*i/5-.12,F.f.w*i/5+.12,3.4,7.1,-.02,.1,L,.02);
    tank(K,5.2,6.55,-3.6,0,r);tank(K,3.6,6.55,-3.8,0,r);pipe(K,F.f,13.7,6.8);pipe(K,F.b,.3,6.8);pipe(K,F.b,13.6,6.8);K.pile.tube([[6.7,-.3,5.9],[6.7,3.2,5.9],[6.86,6.3,5.95]],.04,K.fine?8:4,{l:T.rust,c:'#c9c2b4'})},
  farmhouse(K,P){const r=K.r('farm'),x0=-4.6,x1=4.6,z0=-3.6,z1=3.4,E=3.35,R=5.4,w=x1-x0,d=z1-z0,top=E+.4;
    const sides=(name,o,U,ww,rows,g)=>{const f0={o,U,V:Y,N:cross(U,Y),w:ww};chipsOn(K,f0,5,r,3);const f=wall(K,name,o,U,ww,top+(g?R-E:0),rows,g?{clip:gable(d,top,R-E),lineS:[d/2],lineY:[top],cap:'tlr'}:{cap:'tlr'});weather(K,f,top);return f};
    const F=sides('f',[x0,-.4,z1],X,w,[{y:.55,spec:'w d w'}]);sides('b',[x1,-.4,z0],neg(X),w,[{y:.55,spec:'w . t'}]);sides('r',[x1,-.4,z1],neg(Z),d,[{y:.55,spec:'. w'}],1);sides('l',[x0,-.4,z0],Z,d,[{y:.55,spec:'w .'}],1);K.top=R;
    K.pile.poly([[x0,LIFT,z1],[x1,LIFT,z1],[x1,LIFT,z0],[x0,LIFT,z0]],K.look.floor,X,neg(Z),Y);const e=panel(K.pile,{o:[.4,LIFT,z0+.2],U:Z,V:Y,w:d-.4,h:3,t:.14,holes:[{s0:3.6,s1:4.5,y0:0,y1:2.1}],field:K.field,skin:K.skin,look:K.look.inn,core:K.look.core,inner:K.look.inn,g:K.g});K.teeth(e);
    const tile={l:T.rooftiles,c:'#cbd6cd',dust:.5};pitched(K,{x0,x1,z0,z1,eave:E+.02,ridge:R+.05,look:tile,under:{l:T.planks,c:'#b89c7c',ao:.45},over:.4,end:.22,t:.08,stay:-.1,rafters:.75,tiles:true,beamStay:.9});
    K.box([-3.2,4,-1.3],X,Y,Z,.6,2.1,.6,{...K.look.out,wear:.7},.02);K.box([-3.27,6.1,-1.37],X,Y,Z,.74,.1,.74,K.look.con,.02); // chimney
    const q={l:T.planks,c:'#b89c7c'};for(const x of[-4.2,-1.4,1.4,4.2])member(K,[x-.07,-.3,5.2],Y,2.75,Z,X,.14,.14,q,.3);member(K,[-4.5,2.45,5.2],X,9,Y,Z,.14,.12,q,.3);const tin={l:T.corrugated,c:'#c8a48a'};for(let i=0;i<9;i++){const x=-4.6+i*1.02;if(!K.at([x+.5,2.8,4.4],.5))continue;K.pile.sheet((u,v)=>[x+u*1.06,3.02-.42*v+r.in(0,0)+(i%2)*.012,z1+.02+v*2.05],1,1,1.06,2.1,tin)}for(let i=0;i<10;i++)member(K,[-4.5+i,2.92,z1],unit([0,-.2,1]),2,X,unit(cross(unit([0,-.2,1]),X)),.07,.09,q,.3);
    pipe(K,F,.25,3.4)},
  barn(K,P){const r=K.r('barn'),x0=-4.7,x1=4.7,z0=-3.7,z1=3.5,E=3.4,R=5.6,w=x1-x0,d=z1-z0,top=E+.4;const st={l:T.stone,c:'#d8c8ae'};K.look.out=st;K.look.reveal={...st,ao:.7};K.look.inn={...st,ao:.45};const plank={l:T.planks,c:'#b89f82'};
    const sides=(name,o,U,ww,rows)=>{const f=wall(K,name,o,U,ww,top,rows,{skin:undefined,cap:'t'});mark(K.marks,f,ww/2,.9,ww,1.2,M.damp,.8,r()*50);return f};const F=sides('f',[x0,-.4,z1],X,w,[{y:.45,spec:'w B w'}]);sides('b',[x1,-.4,z0],neg(X),w,[{y:.55,spec:'t . t'}]);sides('r',[x1,-.4,z1],neg(Z),d,[{y:.55,spec:'. w'}]);sides('l',[x0,-.4,z0],Z,d,[{y:.55,spec:'. d'}]);void F;K.top=R;
    K.pile.poly([[x0,LIFT-.1,z1],[x1,LIFT-.1,z1],[x1,LIFT-.1,z0],[x0,LIFT-.1,z0]],{l:T.debris,c:'#c4ad8c',ao:.6},X,neg(Z),Y);
    for(const[o,U]of[[[x1-.06,E,z1],neg(Z)],[[x0+.06,E,z0],Z]])panel(K.pile,{o,U,V:Y,w:d,h:R-E,t:.05,look:plank,inner:{...plank,ao:.5},edge:plank,rough:plank,clip:gable(d,0,R-E),lineS:[d/2],neat:true,holes:[{s0:d/2-.5,s1:d/2+.5,y0:.35,y1:1.25}],cap:'b',sharp:true});
    const tin={l:T.corrugated,c:'#d2a684',dust:.35};pitched(K,{x0,x1,z0,z1,eave:E+.02,ridge:R+.04,look:tin,under:{...tin,ao:.45},over:.5,end:.35,t:.03,rafters:1.2,beamStay:0});
    for(let i=1;i<4;i++)K.box([x0+w*i/4-.08,E-.2,z0+.05],X,Y,Z,.16,.2,d-.1,{...plank,ao:.5});
    if(K.fine)for(let i=0;i<9;i++){const x=-4.2+(i%3)*1,z=-3.3+(i/3|0)*.55;K.box([x,.05+(i%2)*.0,z],X,Y,Z,.95,.45,.5,{l:T.debris,c:'#e0b974',ao:.6},.05)}}
};
// paint, plan and damage for each plot. bites: c middle, r radius, s stretch
const PLAN={
  a1:{plan:1,floor:'tile',roof:'screed',paint:'#e9e4d8',core:'block',trim:'#7f9a94',shutters:1,grille:1,brow:0,aircon:.35},
  c2:{plan:2,mirror:1,floor:'cream',roof:'pale',paint:'#dcb9a4',core:'block',trim:'#8c7256',shutters:0,grille:1,brow:1,door:'metal',doorTint:'#7f938c',aircon:.3},
  b4:{plan:3,floor:'tile',roof:'bitumen',paint:'#b9c9c2',core:'block',trim:'#6f8ea0',shutters:1,solidBalcony:1,doorTint:'#8fa6b0',door:'metal',aircon:.3},
  a5:{plan:2,floor:'cream',roof:'pale',paint:'#d8c198',core:'brick',trim:'#7c8f7c',shutters:1,bites:[{c:[-5.6,5.6,4.2],r:2},{c:[2.6,1.9,4.3],r:1.05},{c:[3.6,3.3,-.6],r:1.15}],heaps:[[-5.6,4.9,2.1,1.7,.95],[2.8,5,1.4,.9,.45],[3.4,-.8,1.4,1.2,.5,.15]],hung:[[-3.9,6.1,2.6,[-1,0,.8],1.8,1.7,1]]},
  d1:{plan:3,mirror:1,floor:'screed',roof:'sand',paint:'#e2ddd2',core:'block',trim:'#93806a',shutters:1,bites:[{c:[5.8,6.4,3.6],r:2.4},{c:[-3,1.6,.7],r:1},{c:[1.9,4.4,-4.7],r:.95}],heaps:[[6,4.6,1.6,1.9,.9],[-3,1.6,1.3,1,.4],[2,-5.3,1.3,.8,.4]],hung:[[4.6,6.1,2.4,[1,0,.6],1.8,1.6,1.1]]},
  a4:{plan:1,mirror:1,floor:'tile',roof:'screed',paint:'#dcd2ba',core:'block',trim:'#8d9c8c',shutters:1,bites:[{c:[4.6,6.6,3.6],r:4.2,s:[1.05,1,1]},{c:[-1,8.4,-1],r:2.6,s:[1.2,1,1.2]},{c:[-5,1.7,-1],r:1.1}],heaps:[[4.2,3.6,3.2,2.9,1.7],[1.6,.4,2.4,2,1,.15],[-5.6,-1,1.1,1.5,.6],[-2.6,-1,1.6,1.4,.5,3.15]],hung:[[1.3,3.15,2.2,[1,0,.5],2.8,2.6,.75],[-1.4,6.15,1.4,[1,0,.4],2.4,2.2,1.05]]},
  c1:{plan:2,floor:'bare',roof:'patched',paint:'#c4c2ba',core:'brick',trim:'#86705a',bites:[{c:[-3.2,6.9,-.5],r:3.6,s:[1.25,1,1.6]},{c:[5.7,2.6,3.6],r:2.9},{c:[-5.6,2.6,4],r:1.5}],heaps:[[4.8,4,2.6,2.2,1.3],[-2.8,-.4,2.2,2.6,.9,3.15],[-5.9,4.4,1.5,1.5,.8],[3.6,.8,1.9,1.7,.8,.15]],hung:[[2.6,3.1,2.4,[1,0,.4],3,2.5,.85]]},
  a2:{n:2,floor:'screed',roof:'bitumen',paint:'#e0cfa6',core:'brick',trim:'#7e8b90',brow:0,shutters:0,awning:'#c49a80',rollers:['#8ea69f','#b59b79','#8897a5'],bites:[{c:[5.2,6.7,4],r:2.1},{c:[-2.2,5.1,4.2],r:1},{c:[-5.9,3.9,-1],r:.95}],heaps:[[5.6,4.9,1.9,1.4,.9],[-2.2,4.9,1.4,.8,.35],[-6.4,-1,.8,1.3,.45]],hung:[[4.1,6.5,2.6,[1,0,.7],2,1.6,1.15]]},
  b3:{n:2,floor:'bare',roof:'pale',paint:'#cfae9c',core:'block',trim:'#8b7c66',bites:[{c:[-3.8,7.4,1.6],r:4.4,s:[1.25,1,1.1]},{c:[5.8,3.6,-3],r:2.2},{c:[2,6.9,-3],r:1.9}],heaps:[[-4,3.4,3.1,2.6,1.6],[-2,0,2.6,2.1,1,.15],[6.2,-3.2,1.2,1.9,.9],[2.6,.6,1.6,1.4,.45,3.35]],hung:[[-.6,3.35,1.8,[-1,0,.35],3,2.8,.7],[1.2,6.55,.6,[-1,0,.3],2.8,2,1.1]]},
  b2:{n:3,floor:'tile',roof:'patched',paint:'#d3d0c8',core:'block',trim:'#7d8f99',brow:0,aircon:.4,bites:[{c:[6.8,8.6,4.6],r:2.7},{c:[-3.4,5.3,4.9],r:1.25},{c:[-6.9,2.2,-1.5],r:1.1},{c:[1,9.3,.6],r:1.3}],heaps:[[6.4,5.6,2,1.5,1],[-3.4,5.9,1.6,1,.45],[-7.4,-1.4,.9,1.4,.5]],hung:[[5.3,6.15,3.4,[1,0,.7],2.3,2,.95],[4.6,9.15,3,[1,0,.8],2.2,1.6,1.2]]},
  a3:{n:4,g:.28,odd:1,floor:'bare',roof:'screed',paint:'#dccfae',core:'block',trim:'#80766a',brow:0,aircon:.2,bites:[{c:[7.2,11.4,3.4],r:5.6,s:[1.05,1.25,1.15]},{c:[-1.6,13,0],r:3,s:[1.5,1,1.5]},{c:[-5.4,4.7,4.9],r:1.5},{c:[6.8,2.2,-3.4],r:1.7},{c:[-6.9,8.3,-2],r:1.3}],heaps:[[5.6,5,2.8,2.4,1.9],[4.6,2.2,2.5,2.2,1.3,.15],[7.3,-3.4,1,1.9,.8],[-5.2,5.9,1.7,1,.5],[-1.4,.2,2.2,2,.7,9.15]],hung:[[2.4,9.15,2.6,[1,0,.25],3.4,2.8,.8],[3.4,6.15,2.8,[1,0,.3],3.2,2.9,1],[2.2,12.1,-1.6,[1,0,.3],2.6,1.9,1.25]]},
  b1:{roof:'sand',paint:'#d6d3ca',core:'block',trim:'#7b8d86',grille:1,door:'metal',doorTint:'#7b8d86',openShop:.5,rollers:['#8fa0a0','#a8967a'],wear:.28},
  b5:{paint:'#d3cbb9',core:'block',trim:'#7f8a8a',door:'metal',doorTint:'#80908c',bites:[{c:[3.2,6.6,.8],r:2.3,s:[1.3,1,1.2]},{c:[7.2,4.2,3.2],r:1.7},{c:[-4,3.2,5.2],r:.95},{c:[-5,6.4,-2],r:1}],heaps:[[7.1,3.6,1.2,1.7,.8],[3.2,.8,2.2,1.9,.5,.15],[-4,5.9,1.3,.8,.35]]},
  d2:{floor:'screed',roof:'pale',paint:'#b4c4bc',core:'block',trim:'#7f9aa0',brow:0,frame:'#a9bcc0',bites:[{c:[1.6,8.2,1.4],r:4.1,s:[1.15,1,1.3]},{c:[-7,6.6,-4],r:2.7},{c:[6.6,1.8,3],r:1.4}],heaps:[[1.4,4.4,2.9,1.7,1.4],[1.6,.4,2.6,2.2,1.1,.15],[-7.2,-4.6,1.3,1.6,1],[6.9,3.6,1,1.4,.5],[-3,-1,1.4,1.4,.4,3.35]],hung:[[-1.6,6.5,1,[1,0,.2],3.2,2.7,.8],[4.6,3.3,1.2,[-1,0,.15],3.2,2.5,.65],[-4.9,6.5,-3,[-1,0,-.6],2.4,1.7,1.1]]},
  e1:{floor:'cream',paint:'#e8e3d6',core:'brick',trim:'#6f8a86',shutters:1,wear:.55,bites:[{c:[3.2,5.4,1.6],r:2,s:[1.2,1,1]},{c:[4.6,2.2,-2],r:1.15},{c:[-2.2,4.6,-2.2],r:1}],heaps:[[3.2,1,1.7,1.5,.6,.15],[5.1,-2,.9,1.3,.55],[3.6,4.3,1.5,.8,.35]],tileRubble:1},
  e2:{paint:'#d8c8ae',core:'block',trim:'#9b8264',doorTint:'#b59c80',arch:false,aircon:0,noTeeth:1}};

export function make(plot,fine){const P=PLAN[plot.id]||{paint:'#dccdb0',plan:1},K=new Site(plot,fine,P);KIND[plot.kind](K,P);
  for(const h of P.hung||[])hung(K,[h[0],h[1],h[2]],h[3],h[4],h[5],h[6]);
  for(const h of P.heaps||[])heap(K,{x:h[0],z:h[1],rx:h[2],rz:h[3],h:h[4],y:h[5]});
  return K}
