// Tools the LA buildings are put together with. The same call draws a wall at three levels: 0 far (windows are painted by the shader), 1 middle, 2 near (windows are real openings).
// Building space: metres, +z is the street side, y 0 the ground. Damage is one shared field that eats the same hole through every wall, floor and roof.
import {LAYER as T,random,noise,Pile,panel,add,sub,cross,unit,dot} from '../buildings-geo.js';
export {T,random,noise,add,sub,cross,unit};
export const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],neg=v=>[-v[0],-v[1],-v[2]];
export const GRAVEL=17,SHINGLE=18,STRIPE=19; // layers that only this map's paint knows
// window patterns: left, right, bottom, top as shares of one cell, panes across, panes up, sort: 0 glass, 1 wooden door, 2 roller door, 3 glass with dark panels between the floors, 4 glass and a door beside it
export const PAT=[null,[.27,.73,.27,.78,2,2,0],[.02,.98,.3,.78,3,1,0],[.24,.76,.1,.8,2,3,3],[.06,.94,.1,.74,3,1,0],[.08,.92,0,.78,1,1,2],[.44,.9,.27,.7,2,1,4],[.03,.97,.05,.95,2,1,0],[.16,.84,.34,.76,2,1,0],[.3,.7,0,.68,1,1,1],[.1,.9,.3,.82,5,3,0],[.34,.66,.5,.74,2,1,0]];
export const P={sash:1,ribbon:2,deco:3,shop:4,roller:5,motel:6,curtain:7,slider:8,door:9,steel:10,small:11};
const OPEN=13; // metres up: above this even the near level paints its windows
const G=[2,.72,.42];

// a pile that also notes where each corner is in its wall's grid of windows
class Heap extends Pile{constructor(s){super(s);this.f=[]}
  v(p,n,u,w,L,q){const F=L.f;if(F)this.f.push(((p[0]-F.o[0])*F.U[0]+(p[2]-F.o[2])*F.U[2])/F.cw,(p[1]-F.y)/F.fh,F.z,F.w);else this.f.push(0,0,0,0);return super.v(p,n,u,w,L,q)}}

export class Kit{
  constructor(lot,level){this.lot=lot;this.D=level;this.war={normal:0,damaged:1,ruined:2}[lot.state];const r=random(lot.id);this.pile=new Heap([r.in(0,40),r.in(0,40)]);this.o=[r.in(0,90),r.in(0,90),r.in(0,90)];this.seed=r()*200|0;this.jobs=[];this.taken=[];this.field=null;this.wear=[.12,.42,.55][this.war]+lot.look*.1;
    this.concrete={l:T.concrete,c:'#c4bdb0'};this.metal={l:T.plaster,c:'#aeb0ac',dust:.5};this.iron={l:T.rust,c:'#7d766c',dust:.3};this.dark={l:T.plaster,c:'#24221f',dust:.2}}
  r(t){return random(this.lot.id+':'+t)}
  // big work is put off so the near level can be built a little each frame
  later(f){this.jobs.push(f)}
  finish(){while(this.jobs.length)this.jobs.shift()();return this}
  // say how big the main body is, so the damage lands on it
  body(hw,hd,H){if(!this.war)return;const r=this.r('war');
    if(this.war===2){const sx=r()<.5?-1:1,sz=r()<.5?-1:1,[a,b,c]=this.o,hold=r.in(.85,1.1);
      this.top=(x,z)=>{const u=(hw-x*sx)/(2*hw),v=(hd-z*sz)/(2*hd);return H*Math.max(0,hold-1.3*Math.hypot(u,v)+(noise(x*.3+a,b,z*.3+c)-.5)*.75)+.2+Math.max(0,noise(x*.45+a,c,z*.45+b)-.25)*(2+H*.22)};this.far=p=>(this.top(p[0],p[2])-p[1])*.72}
    else{const B=[],n=H>9&&r()<.5?2:1;for(let i=0;i<n;i++){const R=Math.min(5.2,Math.max(2.1,Math.min(hw,H)*r.in(.3,.42))),sx=r()<.5?-1:1,sz=i?-1:r()<.8?1:-1;B.push([sx*(hw-R*r.in(-.1,.5)),i?H*r.in(.5,.8):H-R*r.in(-.05,.3),sz*(hd-R*.25),R])}this.bites=B;
      this.far=p=>{let m=9;for(const b of B)m=Math.min(m,Math.hypot(p[0]-b[0],p[1]-b[1],p[2]-b[2])-b[3]);return m}}
    if(this.war===2){const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[a*hw*.8,b*hd*.8]);this.corner=c.sort((a,b)=>this.top(...b)-this.top(...a))[0]}
    const k=this.war===2&&H>12?1.9:1;this.big=H>30?2:H>12?1.4:1; // tall buildings break in bigger bites
    this.field=p=>{const m=this.far(p);if(m>1.6*k||m<-1.6*k)return m;const[a,b,c]=this.o,x=p[0]+a,y=p[1]+b,z=p[2]+c;return m+(noise(x*.9,y*.9,z*.9)-.5)*1.5*k+(k>1?(noise(x*.42,y*.31,z*.42)-.5)*2.2:0)+(noise(x*2.7,y*2.7,z*2.7)-.5)*.85};
    this.skin=(p,f)=>f<2?f-.05-.5*noise(p[0]*1.6+7,p[1]*1.6,p[2]*1.6):9}
  ok(p,more=.5){return !this.field||this.far(p)>more+.6}
  get g(){const q=this.D?1:Math.max(.8,Math.min(1.6,this.lot.wide/16));return G[this.D]*q*(this.D?this.big||1:1)}
  // a flat piece: pts are [along U, along V] inside a w x h frame at o. t is its thickness, under the look of its back
  face(o,U,V,pts,L,q={}){const N=cross(U,V),at=(s,y,d=0)=>[o[0]+U[0]*s+V[0]*y-N[0]*d,o[1]+U[1]*s+V[1]*y-N[1]*d,o[2]+U[2]*s+V[2]*y-N[2]*d],{t=.22,holes,under}=q;
    if(!this.field){
      if(holes?.length){let w=0,h=0;for(const p of pts){w=Math.max(w,p[0]);h=Math.max(h,p[1])}this.later(()=>panel(this.pile,{o,U,V,w,h,t:.2,holes,look:L,edge:{...L,ao:.7,f:null},noInner:true,cap:'',sharp:true}));return}
      this.pile.poly(pts.map(p=>at(p[0],p[1])),L,U,V,N);
      if(under&&this.D){this.pile.poly(pts.map(p=>at(p[0],p[1],t)).reverse(),under,U,V,neg(N));for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];this.pile.poly([at(a[0],a[1],t),at(b[0],b[1],t),at(b[0],b[1]),at(a[0],a[1])],q.edge||{...L,l:L.l>16?T.paintwood:L.l,f:null})}}
      return}
    let w=0,h=0;for(const p of pts){w=Math.max(w,p[0]);h=Math.max(h,p[1])}
    let field=this.field;if(this.war===2&&!V[1]){ // a broken floor stays only where it still reaches a wall: spread out from the corner that still stands, metre by metre
      const a=Math.ceil(w)+1,b=Math.ceil(h)+1,ok=new Uint8Array(a*b),Q=[],go=(i,j)=>{if(i<0||j<0||i>=a||j>=b||ok[j*a+i])return;const v=this.field(at(w*i/(a-1),h*j/(b-1),t/2))>.12;ok[j*a+i]=v?1:2;if(v)Q.push([i,j])};const c=sub([this.corner[0],o[1],this.corner[1]],o),near=(v,l,n)=>Math.round(Math.max(0,Math.min(1,v/l))*(n-1)),i0=near(dot(c,U),w,a),j0=near(dot(c,V),h,b);if(this.far(at(w*i0/(a-1),h*j0/(b-1),t/2))<(this.big>1?2.2:1.3))return;go(i0,j0);while(Q.length){const[i,j]=Q.pop();go(i+1,j);go(i-1,j);go(i,j+1);go(i,j-1)}
      if(!ok.includes(1))return;field=p=>{const f=this.field(p);if(f<=0)return f;const d=sub(p,o),x=dot(d,U)/w*(a-1),y=dot(d,V)/h*(b-1);for(const i of[Math.floor(x),Math.ceil(x)])for(const j of[Math.floor(y),Math.ceil(y)])if(i>=0&&j>=0&&i<a&&j<b&&ok[j*a+i]===1)return f;return-f-.05}}
    const square=pts.length===4&&pts.every(p=>(p[0]<.001||p[0]>w-.001)&&(p[1]<.001||p[1]>h-.001)),E=pts.map((a,i)=>{const b=pts[(i+1)%pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[a[0],a[1],-(b[1]-a[1])/l,(b[0]-a[0])/l]});
    const clip=square?null:(s,y)=>{let m=9;for(const e of E)m=Math.min(m,(s-e[0])*e[2]+(y-e[1])*e[3]);return m+.002};
    this.later(()=>{const core=q.core||{l:T.brick,c:'#b4a89c',ao:.8},rough={l:T.section,c:'#bcae9c',ao:.75};panel(this.pile,{o,U,V,w,h,t,holes:holes||[],field,skin:this.D===2&&!q.thin?this.skin:null,clip,look:L,core,rough:q.thin?{...L,f:null}:rough,inner:under||{l:T.plaster,c:'#c9bda9',ao:this.war===2?.62:.4,dust:.4},edge:{...L,ao:.7,f:null},g:this.g,cap:q.cap??'t',m0:q.m?1:0,m1:q.m?1:0,lineS:square?null:pts.map(p=>p[0]),lineY:square?null:pts.map(p=>p[1]),noInner:!this.D&&this.war<2&&!q.back})})}
  // a wall from the ground up, in bands of like storeys: {fh, n, pat, cw: cell width, m: plain margin, look}. down goes into the ground, top is a plain strip above
  wall(o,U,w,bands,q={}){const f={o,U,V:Y,N:cross(U,Y),w};let y=o[1];
    bands.forEach((b,i)=>{const n=b.n||1,down=i?0:q.down??1.2,up=i===bands.length-1?q.top||0:0,m=Math.min(b.m??.4,w*.2),pat=b.pat||0,cells=pat?Math.max(1,Math.min(60,b.cells||Math.round((w-2*m)/b.cw))):0,cw=(w-2*m)/(cells||1),look=b.look,F=pat?{o:add(o,U,m),U,cw,y,fh:b.fh,z:pat+32*cells+2048*n,w:((this.seed+i*37+(q.s||0)*11)%200)*4+(this.war?1:0)}:null;
      const real=this.D===2&&pat?Math.max(0,Math.min(n,Math.floor((OPEN-y)/b.fh)+1)):0,part=(y0,y1,holes,f0)=>{if(y1-y0<.01)return;this.face([o[0],y0,o[2]],U,Y,[[0,0],[w,0],[w,y1-y0],[0,y1-y0]],f0?{...look,f:f0}:look,{holes,m:1,cap:i===bands.length-1?'t':'',core:q.core})};
      if(real){const holes=[],y0=y-down,A=PAT[pat];for(let k=0;k<real;k++)for(let c=0;c<cells;c++){const cut=(a,sort)=>{const h={s0:m+(c+a[0])*cw,s1:m+(c+a[1])*cw,y0:down+(k+a[2])*b.fh,y1:down+(k+a[3])*b.fh};if(a[2]===0)h.y0+=.1;holes.push(h);this.later(()=>this.fit(f,h,y0,A,sort,look))};cut(A,A[6]===4?0:A[6]);if(A[6]===4)cut([.07,.33,0,.66],1)}
        const mid=y+real*b.fh;part(y0,mid+(real===n?up:0),holes);if(real<n)part(mid,y+n*b.fh+up,null,F)}
      else part(y-down,y+n*b.fh+up,null,F);
      y+=n*b.fh});return f}
  // something laid on a wall: along s0..s1, up y0..y1, out from d0 to d1
  on(f,s0,s1,y0,y1,d0,d1,L,skip='n',bev=0){const o=add(add([f.o[0],y0,f.o[2]],f.U,s0),f.N,d0);if(!this.ok(add(add(o,f.U,(s1-s0)/2),Y,(y1-y0)/2),0))return;this.pile.box(o,f.U,Y,f.N,s1-s0,y1-y0,d1-d0,L,skip,this.D===2?bev:0)}
  // the real thing in an opening
  fit(f,h,y0,A,sort,look){const w=h.s1-h.s0,a=h.y0+y0,b=h.y1+y0,mid=add(add([f.o[0],(a+b)/2,f.o[2]],f.U,(h.s0+h.s1)/2),f.N,-.1);if(!this.ok(mid,.3))return;const r=random(this.lot.id+mid.map(v=>v.toFixed(1)).join()),broken=this.war&&r()<.5,back={l:T.plaster,c:'#1d1b18',dust:0},frame={l:T.paintwood,c:this.frame||'#cfc8ba',ao:.85,dust:.3};
    const bar=(s0,s1,c,d,skip)=>this.on(f,s0,s1,c,d,-.16,-.08,frame,skip+'n');
    if(sort===1){this.on(f,h.s0,h.s1,a,b,-.2,-.12,{l:T.paintwood,c:this.trim||'#8d6b52',ao:.8},'nuUvV');this.on(f,h.s0+.12,h.s1-.12,a+.2,a+(b-a)*.45,-.12,-.1,{l:T.paintwood,c:this.trim||'#8d6b52'},'nv');this.on(f,h.s0+.12,h.s1-.12,a+(b-a)*.55,b-.18,-.12,-.1,{l:T.paintwood,c:this.trim||'#8d6b52'},'nv');this.on(f,h.s1-.16,h.s1-.09,a+(b-a)*.48,a+(b-a)*.52,-.1,-.04,this.iron,'n');this.on(f,h.s0-.1,h.s1+.1,a-.12,a,-.2,.12,this.concrete,'n');return}
    if(sort===2){const up=r()<.2?r.in(.3,.8):0;if(up)this.on(f,h.s0,h.s1,a,b,-.2,-.19,back,'nuUvV');this.on(f,h.s0,h.s1,a+(b-a)*up,b,-.18,-.12,{l:T.shutter,c:look.shutter||'#b9b4a6',wear:.2},'nuUV');for(const s of[h.s0,h.s1-.08])this.on(f,s,s+.08,a,b,-.19,-.06,this.iron,'nV');this.on(f,h.s0-.05,h.s1+.05,b,b+.3,0,.24,this.iron,'n');return}
    if(broken){this.on(f,h.s0,h.s1,a,b,-.2,-.19,back,'nuUvV');for(let k=0;k<2;k++){const s=h.s0+w*r()*.7,l=r.in(.1,.3)*w;this.on(f,s,s+l,a,a+r.in(.1,.5)*(b-a),-.13,-.12,{l:T.plaster,c:'#39413f',gloss:.9,dust:0},'nuUvV')}}
    else{const blind=r()<.4?r.in(.25,.9):0,c=b-(b-a)*blind;if(blind)this.on(f,h.s0,h.s1,c,b,-.13,-.12,{l:T.shutter,c:r.pick(['#a39a88','#8f8a7e','#a58f78']),gloss:.45,dust:0},'nuUvV');if(blind<.98)this.on(f,h.s0,h.s1,a,c,-.13,-.12,{l:T.plaster,c:'#262c2d',gloss:.93,dust:0},'nuUvV')}
    const e=.055,nx=Math.max(1,Math.round(A[4]*(w>2.6?1:w>1.6?.99:.7))),ny=A[5];bar(h.s0,h.s0+e,a,b,'uvV');bar(h.s1-e,h.s1,a,b,'UvV');bar(h.s0+e,h.s1-e,a,a+e,'uUv');bar(h.s0+e,h.s1-e,b-e,b,'uUV');for(let i=1;i<nx;i++)bar(h.s0+w*i/nx-.025,h.s0+w*i/nx+.025,a+e,b-e,'vV');for(let i=1;i<ny;i++)bar(h.s0+e,h.s1-e,a+(b-a)*i/ny-.02,a+(b-a)*i/ny+.02,'uU');
    if(a>.6)this.on(f,h.s0-.08,h.s1+.08,a-.08,a,-.1,.07,{...this.concrete,c:'#cbc3b5'},'n')}
  // a plain box between two corners. Bottoms are left out unless asked for
  b(x0,x1,y0,y1,z0,z1,L,q={}){if(this.field&&!this.ok([(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],q.stay??0))return false;this.pile.box([x0,y0,z0],X,Y,Z,x1-x0,y1-y0,z1-z0,L,q.skip??'v',this.D===2?q.bev||0:0);return true}
  // a box turned by a about the upright, standing at x,z
  turned(x,z,a,w,d,y0,y1,L,skip='v'){if(!this.ok([x,y0+.3,z],0))return false;const U=[Math.cos(a),0,-Math.sin(a)],N=[Math.sin(a),0,Math.cos(a)];this.pile.box(add(add([x,y0,z],U,-w/2),N,-d/2),U,Y,N,w,y1-y0,d,L,skip);return true}
  // level slab. y is its top
  slab(x0,x1,z0,z1,y,t,L,under,q={}){const w=x1-x0,d=z1-z0;if(!this.field&&!this.D&&!q.under){this.pile.box([x0,y-t,z0],X,Y,Z,w,t,d,L,'v');return}this.face([x0,y,z1],X,neg(Z),[[0,0],[w,0],[w,d],[0,d]],L,{t,under:under||{...L,ao:.5},cap:'lrbt',thin:q.thin,back:1,core:q.core,edge:q.edge})}
  // four walls round a rectangle. sides: bands for f(ront) b(ack) l(eft) r(ight)
  walls(x0,x1,z0,z1,s,q={}){const y=q.y||0,w=x1-x0,d=z1-z0,o={down:y?0:1.2,...q};return{f:s.f&&this.wall([x0,y,z1],X,w,s.f,{...o,s:1}),b:s.b&&this.wall([x1,y,z0],neg(X),w,s.b,{...o,s:2}),r:s.r&&this.wall([x1,y,z1],neg(Z),d,s.r,{...o,s:3}),l:s.l&&this.wall([x0,y,z0],Z,d,s.l,{...o,s:4})}}
  // flat roof behind a parapet p high
  deck(x0,x1,z0,z1,y,p,L,wall,t=.24){this.face([x0,y,z1],X,neg(Z),[[0,0],[x1-x0,0],[x1-x0,z1-z0],[0,z1-z0]],L,{t:.25,under:this.field?{l:T.plaster,c:'#b9ae9d',ao:.4,dust:0}:null,back:1});
    if(p>.05&&!this.field){const a=y+p,i={...wall,ao:.8,f:null},c={...this.concrete,c:'#d2cabb'},A=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]],B=[[x0+t,z1-t],[x1-t,z1-t],[x1-t,z0+t],[x0+t,z0+t]];for(let k=0;k<4;k++){const n=(k+1)%4,q=(P,h)=>[P[0],h,P[1]];this.pile.poly([q(A[k],a),q(A[n],a),q(B[n],a),q(B[k],a)],c);this.pile.poly([q(B[k],a),q(B[n],a),q(B[n],y),q(B[k],y)],i)}}}
  // floors that show once the walls are open
  floors(x0,x1,z0,z1,ys){if(!this.field)return;const D=this.D,e=.1;this.pile.poly([[x0,.06,z1],[x1,.06,z1],[x1,.06,z0],[x0,.06,z0]],{l:T.debris,c:'#b7a895',ao:.7});ys.forEach((y,i)=>{if(!D&&ys.length>4&&i%2)return;if(this.corner&&this.far([this.corner[0],y,this.corner[1]])<(this.big>1?2.6:1.2))return; // too little left to hold a floor up
      if(this.war===1&&!this.bites.some(b=>Math.abs(b[1]-y)<b[3]+1.2))return;this.face([x0+e,y,z1-e],X,neg(Z),[[0,0],[x1-x0-2*e,0],[x1-x0-2*e,z1-z0-2*e],[0,z1-z0-2*e]],{l:T.concrete,c:'#c2b7a6',wear:.4,ao:.7},{t:.28,under:{l:T.plaster,c:'#b9ae9d',ao:.4,dust:0},cap:'lrbt',back:1})});
    if(D&&this.war===2)for(const x of[x0+(x1-x0)*.36,x0+(x1-x0)*.68])this.face([x,0,z1-e],neg(Z),Y,[[0,0],[z1-z0-2*e,0],[z1-z0-2*e,(ys.at(-1)||0)+2.9],[0,(ys.at(-1)||0)+2.9]],{l:T.plaster,c:'#cfc3ae',ao:.65,wear:.3},{t:.14,cap:'lrt'})}
  // sloping roof about c: half length la along A, half depth lb across it. hip is how far the ends lean in, 0 for a gable
  pitched(c,A,la,lb,eave,ridge,L,q={}){const{over=.5,end=.3,hip=0,gable,t=.14}=q,B=cross(A,Y),run=lb+over,k=(ridge-eave)/lb,rise=ridge-eave+over*k,y0=eave-over*k,La=la+(hip?over:end),S=Math.hypot(run,rise),hi=hip?Math.min(La-.05,hip+over):0,under={l:T.planks,c:'#8f7a66',ao:.45,dust:0};
    const at=(a,b,y)=>add(add([c[0],y,c[1]],A,a),B,b);
    for(const s of[1,-1]){const U=A.map(v=>v*s),V=unit(add([0,rise,0],B,-s*run));this.face(add(add([c[0],y0,c[1]],B,s*run),A,-s*La),U,V,[[0,0],[2*La,0],[2*La-hi,S],[hi,S]].filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.01),L,{t,under,thin:1,cap:'lrbt',back:1});
      if(hip){const S2=Math.hypot(hi,rise),U2=B.map(v=>-v*s),V2=unit(add([0,rise,0],A,-s*hi));this.face(add(add([c[0],y0,c[1]],A,s*La),B,s*run),U2,V2,[[0,0],[2*run,0],[run,S2]],L,{t,under,thin:1,cap:'lrbt',back:1})}
      else if(gable){const U2=B.map(v=>-v*s);this.face(at(s*la,s*lb,eave-.02),U2,Y,[[0,0],[2*lb,0],[lb,ridge-eave]],gable,{t:.2,cap:''});if(this.D===2&&!this.field){const f={o:at(s*la,s*lb,0),U:U2,N:A.map(v=>v*s)};this.on(f,lb-.35,lb+.35,eave+(ridge-eave)*.3,eave+(ridge-eave)*.3+.5,0,.05,this.dark,'n')}}}
    if(this.D){const top=this.D===2?6:4,Q=L.l===T.rooftiles?{...L}:{l:L.l>16?T.section:L.l,c:L.c},e=La-hi,line=(p,q)=>{const n=this.field?6:1;for(let i=0;i<n;i++){const a=add(p,sub(q,p),i/n),b=add(p,sub(q,p),(i+1)/n);if(this.ok(add(a,sub(b,a),.5),0))this.pile.tube([a,b],.1,top,Q,false)}};line(at(-e,0,ridge),at(e,0,ridge));if(hip)for(const s of[1,-1])for(const u of[1,-1])line(at(s*La,u*run,y0+.03),at(s*e,0,ridge))}}
  post(x,z,y0,y1,r,L,sides){if(!this.ok([x,Math.min(y1,y0+1.5),z],0))return;if(this.D)this.pile.tube([[x,y0,z],[x,y1,z]],r,sides||(this.D===2?8:5),L,false);else this.pile.box([x-r,y0,z-r],X,Y,Z,2*r,y1-y0,2*r,L,'vV')}
  // railing between two points on level ground
  rail(a,b,L,h=1.05,gap=.14){if(this.D<1)return;const d=sub(b,a),l=Math.hypot(...d),U=unit(d),N=cross(U,Y),n=this.D===2?Math.min(90,Math.round(l/gap)):Math.round(l/1.6),bar=(s,y,w,hh,t)=>{const o=add(add(add(a,U,s),Y,y),N,-t/2);if(this.ok(add(o,U,w/2),0))this.pile.box(o,U,Y,N,w,hh,t,L,'v')},parts=this.field?Math.max(1,Math.round(l/1.5)):1;
    for(let i=0;i<parts;i++){bar(l*i/parts,h-.05,l/parts,.05,.06);bar(l*i/parts,.08,l/parts,.04,.04)}for(let i=0;i<=n;i++)bar(Math.min(l-.02,l*i/n),0,.025,h-.05,.025)}
  // straight stair from low to high, w wide
  stair(a,b,w,L){const d=[b[0]-a[0],0,b[2]-a[2]],l=Math.hypot(d[0],d[2]),h=b[1]-a[1],U=unit(d),N=cross(U,Y),n=this.D===2?Math.round(h/.18):this.D?Math.round(h/.5):0;if(!this.ok(add(a,sub(b,a),.5),0))return;
    if(!n){const o=add(a,N,-w/2),p=add(o,N,w),t=[0,h,0];const q=[o,p,add(add(p,U,l),t),add(add(o,U,l),t)];this.pile.poly(q,L);this.pile.poly([...q].reverse(),L);return}
    for(let i=0;i<n;i++)this.pile.box(add(add(add(a,U,l*i/n),N,-w/2),Y,h*(i+1)/n-.08),U,Y,N,l/n+.03,.08,w,L,this.D===2?'':'v');for(const s of[-1,1]){const o=add(a,N,s*w/2),V=unit([-U[0]*h,l,-U[2]*h]),S=unit(sub(b,a));this.pile.box(add(add(o,V,-.14),N,-.03),S,V,N,Math.hypot(l,h),.2,.06,L);this.pile.box(add(add(o,Y,.95),N,-.02),S,V,N,Math.hypot(l,h),.05,.04,L)}}
  // ---------- what stands on a roof. spot() finds a clear place, so nothing overlaps
  spot(R,w,d,r){for(let i=0;i<14;i++){const x=r.in(R[0]+w/2+.5,R[1]-w/2-.5),z=r.in(R[2]+d/2+.5,R[3]-d/2-.5);if(R[1]-R[0]<w+1||R[3]-R[2]<d+1)return null;if(this.taken.some(t=>Math.abs(t[0]-x)<(t[2]+w)/2+.35&&Math.abs(t[1]-z)<(t[3]+d)/2+.35))continue;this.taken.push([x,z,w,d]);return[x,z]}return null}
  keep(x0,x1,z0,z1){this.taken.push([(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0])}
  fan(x,y,z,R){const n=this.D===2?14:8,p=[];for(let i=0;i<n;i++){const a=-i/n*6.2832;p.push([x+Math.cos(a)*R,y,z+Math.sin(a)*R])}this.pile.poly(p,{...this.dark,c:'#2b2a27'},X,neg(Z),Y);if(this.D===2){for(let i=0;i<4;i++){const a=i*Math.PI/4;this.pile.box([x-Math.cos(a)*R,y+.03,z+Math.sin(a)*R],[Math.cos(a),0,-Math.sin(a)],Y,[Math.sin(a),0,Math.cos(a)],2*R,.02,.03,this.metal,'v')}}}
  aircon(x,y,z,w,d,h,r){const c=r.pick(['#b9b6ab','#a9aba5','#c4bba8','#9c9a90']),L={l:T.plaster,c,dust:.6,wear:.25};if(!this.ok([x,y,z],.4))return;this.b(x-w/2,x+w/2,y+.18,y+.18+h,z-d/2,z+d/2,L,{bev:.03});if(this.D)this.b(x-w/2+.1,x+w/2-.1,y,y+.18,z-d/2+.1,z+d/2-.1,this.dark,{skip:'vV'});
    const n=Math.max(1,Math.round(w/1.5));for(let i=0;i<n;i++){const cx=x-w/2+w*(i+.5)/n,R=Math.min(w/n,d)*.36;if(this.D)this.fan(cx,y+.2+h,z,R);else this.pile.poly([[cx-R,y+.21+h,z+R],[cx+R,y+.21+h,z+R],[cx+R,y+.21+h,z-R],[cx-R,y+.21+h,z-R]],this.dark)}
    if(this.D===2)for(let i=0;i<6;i++)this.b(x-w/2+.12,x+w/2-.12,y+.35+i*h*.11,y+.35+i*h*.11+.03,z+d/2,z+d/2+.03,this.metal,{skip:'n'});if(this.D&&w>2.4&&r()<.7){this.b(x+w/2,x+w/2+.9,y+.35,y+.95,z-.35,z+.35,L);this.b(x+w/2+.3,x+w/2+.9,y,y+.35,z-.35,z+.35,L)}}
  vent(x,y,z,r){if(!this.ok([x,y,z],.4))return;const h=r.in(.4,.9);if(!this.D){this.b(x-.17,x+.17,y,y+h,z-.17,z+.17,this.metal);return}this.pile.tube([[x,y,z],[x,y+h,z]],.12,this.D===2?8:5,this.metal,false);this.pile.tube([[x,y+h-.03,z],[x,y+h+.12,z]],.22,this.D===2?10:6,this.metal)}
  hut(x,y,z,w,d,h,L,roof){if(!this.ok([x,y+1,z],.6))return;const F=this.walls(x-w/2,x+w/2,z-d/2,z+d/2,{f:[{fh:h,pat:P.door,cells:1,m:Math.max(0,(w-2.2)/2),look:L}],b:[{fh:h,look:L}],l:[{fh:h,look:L}],r:[{fh:h,look:L}]},{y,down:0});this.slab(x-w/2-.15,x+w/2+.15,z-d/2-.15,z+d/2+.15,y+h+.16,.16,roof);return F}
  tank(x,y,z,R,h,legs,r){if(!this.ok([x,y+1,z],.6))return;const n=[8,10,16][this.D],L=r()<.5?{l:T.planks,c:'#a58c74',grain:Y}:{l:T.rust,c:'#b0a79a'};for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])this.post(x+a*R*.62,z+b*R*.62,y,y+legs,.08,this.iron,4);if(this.D){this.b(x-R,x+R,y+legs-.12,y+legs,z-R,z+R,this.iron,{skip:''});if(this.D===2)for(const s of[-1,1]){this.pile.tube([[x-R*.62,y+.1,z+s*R*.62],[x+R*.62,y+legs-.1,z+s*R*.62]],.03,4,this.iron,false);this.pile.tube([[x+s*R*.62,y+.1,z-R*.62],[x+s*R*.62,y+legs-.1,z+R*.62]],.03,4,this.iron,false)}}
    this.pile.tube([[x,y+legs,z],[x,y+legs+h,z]],R*.94,n,L,false);this.pile.tube([[x,y+legs+h-.02,z],[x,y+legs+h+R*.5,z]],t=>R*(1.02-t),n,{l:T.section,c:'#8f8577'},false);if(this.D===2)for(let i=0;i<5;i++)this.pile.tube([[x,y+legs+h*(i+.5)/5-.03,z],[x,y+legs+h*(i+.5)/5+.03,z]],R*.955,n,this.iron,false)}
  skylight(x,y,z,w,d){if(!this.ok([x,y,z],.4))return;const h=.35,g={l:T.plaster,c:'#3a4344',gloss:.85,dust:.25};this.b(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,this.metal,{skip:'vV'});const t=y+h+d*.22;this.pile.poly([[x-w/2,y+h,z+d/2],[x+w/2,y+h,z+d/2],[x+w/2,t,z],[x-w/2,t,z]],g);this.pile.poly([[x+w/2,y+h,z-d/2],[x-w/2,y+h,z-d/2],[x-w/2,t,z],[x+w/2,t,z]],g);for(const s of[-1,1]){const T3=[[x+s*w/2,y+h,z+d/2],[x+s*w/2,y+h,z-d/2],[x+s*w/2,t,z]];this.pile.poly(s>0?T3:T3.reverse(),this.metal)}if(this.D){const n=Math.round(w/.9);for(let i=0;i<=n;i++){const px=x-w/2+w*i/n;for(const s of[-1,1])this.pile.tube([[px,y+h,z+s*d/2],[px,t,z]],.03,3,this.metal,false)}}}
  solar(x,y,z,w,d){if(!this.ok([x,y,z],.4))return;const h=d*.3,g={l:T.plaster,c:'#1f2830',gloss:.8,dust:.4};this.pile.poly([[x-w/2,y+.2,z+d/2],[x+w/2,y+.2,z+d/2],[x+w/2,y+.2+h,z-d/2],[x-w/2,y+.2+h,z-d/2]],g);this.pile.poly([[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],[x-w/2,y+.2+h,z-d/2],[x+w/2,y+.2+h,z-d/2]],this.metal);if(this.D){const n=Math.round(w/1.05);for(let i=0;i<=n;i++)this.pile.tube([[x-w/2+w*i/n,y+.21,z+d/2],[x-w/2+w*i/n,y+.21+h,z-d/2]],.022,3,this.metal,false)}}
  patch(x0,x1,z0,z1,y,L,k=1){if(!this.ok([(x0+x1)/2,y,(z0+z1)/2],.9)||!this.ok([x0,y,z0],.2)||!this.ok([x1,y,z1],.2))return;const h=y+.02+.012*k;this.pile.poly([[x0,h,z1],[x1,h,z1],[x1,h,z0],[x0,h,z0]],L,X,neg(Z),Y)}
  mast(x,y,z,r){if(this.D<1||!this.ok([x,y,z],.4))return;const h=r.in(2,3.6);this.pile.tube([[x,y,z],[x,y+h,z]],.025,4,this.iron,false);for(let i=0;i<4;i++){const l=.9-i*.17,yy=y+h-.1-i*.28;this.pile.tube([[x-l/2,yy,z],[x+l/2,yy,z]],.012,3,this.metal,false)}}
  dish(x,y,z,r){if(this.D<1||!this.ok([x,y,z],.4))return;const a=r.in(-.6,.6)+2.4;this.pile.tube([[x,y,z],[x,y+.7,z]],.03,4,this.iron,false);const n=unit([Math.cos(a),.75,Math.sin(a)]),u=unit(cross(Y,n)),v=cross(n,u),s=this.D===2?14:8,R=.42;for(const k of[1,-1]){const q=[];for(let i=0;i<s;i++){const t=k*i/s*6.2832;q.push(add(add(add([x,y+.85,z],u,Math.cos(t)*R),v,Math.sin(t)*R),n,k*.02))}this.pile.poly(q,{l:T.plaster,c:'#c9c5ba',dust:.4})}this.pile.tube([[x,y+.85,z],add([x,y+.85,z],n,.45)],.012,3,this.iron,false)}
  // the usual mix on a flat roof: R is [x0,x1,z0,z1] inside the parapet
  clutter(R,y,q={}){const r=this.r('roof'+y.toFixed(1)+R[0].toFixed(1)),area=(R[1]-R[0])*(R[3]-R[2]),n=k=>Math.floor(area*k+r()),tar={l:T.section,c:'#7f7a71',dust:.8},pale={l:T.section,c:'#c9c0ae',dust:.4};
    for(let i=0;i<Math.min(6,2+n(.006));i++){const w=r.in(1.4,(R[1]-R[0])*.35),d=r.in(1.2,(R[3]-R[2])*.35),x=r.in(R[0]+w/2+.1,R[1]-w/2-.1),z=r.in(R[2]+d/2+.1,R[3]-d/2-.1);this.patch(x-w/2,x+w/2,z-d/2,z+d/2,y,r()<.55?tar:pale,i)}
    const put=(k,w,d,f)=>{for(let i=0;i<k;i++){const s=this.spot(R,w,d,r);if(s)f(s[0],s[1])}};
    put(q.big??n(.0022),3.8,2.1,(x,z)=>this.aircon(x,y,z,3.4,1.9,1.5,r));put(q.small??Math.min(7,1+n(.008)),1.5,1.3,(x,z)=>this.aircon(x,y,z,1.2,1.05,.9,r));if(q.solar??r()<.16)put(3,4.4,1.8,(x,z)=>this.solar(x,y,z,4.2,1.5));if(q.sky)put(q.sky,3,1.8,(x,z)=>this.skylight(x,y,z,2.6,1.5));
    put(Math.min(9,2+n(.015)),.6,.6,(x,z)=>this.vent(x,y,z,r));if(this.D){put(r()*3|0,1,1,(x,z)=>this.dish(x,y,z,r));put(r()*2|0,.8,.8,(x,z)=>this.mast(x,y,z,r));
      // a pipe run along the roof on little blocks
      if(area>90){const z=r.in(R[2]+.6,R[3]-.6),x0=R[0]+.3,x1=R[0]+(R[1]-R[0])*r.in(.4,.9);if(!this.taken.some(t=>Math.abs(t[1]-z)<t[3]/2+.2&&t[0]-t[2]/2<x1&&t[0]+t[2]/2>x0)&&this.ok([x0,y,z],.6)&&this.ok([x1,y,z],.6)){this.pile.tube([[x0,y+.16,z],[x1,y+.16,z]],.06,this.D===2?7:4,this.iron,false);this.keep(x0,x1,z-.1,z+.1);if(this.D===2)for(let x=x0+.5;x<x1;x+=2)this.b(x-.1,x+.1,y,y+.11,z-.14,z+.14,this.concrete)}}}}
  // broken building lying on its own ground, higher where more has come down
  rubble(hw,hd,H,k=1){if(this.war<2)return;const n=[7,12,20][this.D],m=Math.max(4,Math.round(n*hd/hw)),A=Math.min(4.2,.7+H*.13)*k,[a,b,c]=this.o,hill=(x,z)=>{const e=Math.min(1,Math.min(hw-Math.abs(x),hd-Math.abs(z))/(Math.min(hw,hd)*.45)),open=Math.max(.12,1-Math.max(0,this.top(x,z)-2)/(H*.8+.1));return e<=0?-.35:-.3+(A*open*(.45+.9*noise(x*.33+a,b,z*.33+c))+.35)*Math.sqrt(e)+(noise(x*1.3+a,b,z*1.3+c)-.5)*.55*e};this.hill=hill;
    const L={l:T.debris,c:'#e2d6c4',ao:.95,dust:.3},id=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=-hw+2*hw*i/n,z=-hd+2*hd*j/m,e=.5,N=unit([hill(x-e,z)-hill(x+e,z),2*e,hill(x,z-e)-hill(x,z+e)]);id.push(this.pile.v([x,hill(x,z),z],N,x,-z,L))}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const p=j*(n+1)+i;this.pile.i.push(id[p],id[p+n+1],id[p+n+2],id[p],id[p+n+2],id[p+1])}
    const r=this.r('lumps'),looks=[this.concrete,{l:T.section,c:'#b8ab98'},{l:T.brick,c:'#b9a898'},this.paint||this.concrete,{l:T.planks,c:'#9c8468'},{l:T.rust,c:'#9b8c7d'}],count=[9,26,80][this.D];
    for(let i=0;i<count;i++){const big=Math.max(.25,1-i/22),w=r.in(.5,2.6)*big,d=r.in(.4,1.8)*big,t=i<26&&r()<.7?.2:r.in(.12,.35),x=r.in(-1,1)*(hw-w*.6-d*.4-.2),z=r.in(-1,1)*(hd-w*.6-d*.4-.2),U=unit([r()-.5,(r()-.5)*.7,r()-.5]),V=unit(cross(unit([(r()-.5)*.8,1,(r()-.5)*.8]),U)),N=cross(U,V),L=looks[r()*looks.length|0];this.pile.box(add(add([x,hill(x,z)+.05,z],U,-w/2),V,-d/2),U,V,N,w,d,t,L,'')}
    // whole pieces of roof and floor, lying as they fell
    const R=this.r('plates');for(let i=0;i<Math.min(9,3+hw*hd/22);i++){const w=R.in(2.2,5.2),d=R.in(1.8,3.8),x=R.in(-1,1)*(hw-w*.6-d*.3),z=R.in(-1,1)*(hd-w*.6-d*.3);if(this.top(x,z)>H*.6||hw<w||hd<w)continue;const a=R()*6.28,U=unit([Math.cos(a),R.in(-.45,.45),Math.sin(a)]),N=unit(cross(unit(cross(U,[R.in(-.35,.35),1,R.in(-.35,.35)])),U)),V=cross(N,U),o=add(add([x,hill(x,z)+R.in(.2,.8),z],U,-w/2),V,-d/2);this.pile.box(o,U,V,N,w,d,.24,R()<.6?{l:T.section,c:R.pick(['#a89f92','#8f887d','#c4b9a6']),dust:.6}:{l:T.concrete,c:'#c9beae',dust:.6},'')}
    if(this.D===2){for(let i=0;i<26;i++){const x=r.in(-.85,.85)*hw,z=r.in(-.85,.85)*hd,y=hill(x,z);let p=[x,y-.1,z],v=unit([r()-.5,1,r()-.5]);const q=[p];for(let k=0;k<3;k++){p=add(p,v,r.in(.2,.5));q.push(p);v=unit(add(v,[r()-.5,-.4,r()-.5],.8))}this.pile.tube(q,.012,3,{l:T.rust,c:'#9a7560'},false)}}}
}
