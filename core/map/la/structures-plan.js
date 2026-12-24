// Where the big one-off structures of the LA map stand: the freeway, its branch and ramps, the bridges, and what fills the one-off places.
// No drawing here, so orders and pathfinding can read OBSTACLES later. Everything is in metres; turn is in degrees about +y, as in land.js.
import {height,riverX,inRiver,FREEWAY,BRANCH,BRIDGES,RIVER,BASES,WALK,place} from './land.js';
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// a road drawn as a line of stations: place, heading f and the direction to its right r. w is the full width there
export class Line{
  constructor(id,S){this.id=id;this.S=S;let s=0;S.forEach((q,i)=>{if(i)s+=Math.hypot(q.x-S[i-1].x,q.z-S[i-1].z);q.s=s});this.len=s}
  at(s){const S=this.S;s=Math.max(0,Math.min(this.len,s));let i=1;while(i<S.length-1&&S[i].s<s)i++;const a=S[i-1],b=S[i],t=(s-a.s)/((b.s-a.s)||1),m=k=>a[k]+(b[k]-a[k])*t,fx=m('fx'),fz=m('fz'),l=Math.hypot(fx,fz)||1;return{s,x:m('x'),y:m('y'),z:m('z'),w:m('w'),fx:fx/l,fz:fz/l,rx:-fz/l,rz:fx/l}}
  // stations from a to b: close together on bends, far apart where it is straight
  cut(a,b,fine=1){const o=[this.at(a)];for(const q of this.S)if(q.s>a+.4&&q.s<b-.4&&(q.keep||(q.i%(fine?1:3)===0&&q.bend)))o.push(this.at(q.s));o.push(this.at(b));return o}
}
// follow one edge of a road: left is -1, right is 1. segs: [length, radius (left bend +, right bend -, 0 straight), width at the end]
function walk(id,x,z,fx,fz,edge,w,segs,y){const S=[];let s=0,i=0;const put=(bend,keep)=>S.push({x:x-(-fz)*edge*w/2,z:z-fx*edge*w/2,y:y(s,x,z),w,fx,fz,bend,keep,i:i++,s});put(0,1);
  for(const[len,R,w1]of segs){const n=Math.ceil(len/(R&&R<40?2.4:4)),w0=w,d=len/n;for(let k=1;k<=n;k++){if(R){const a=d/R/2,t=()=>{const c=Math.cos(a),q=Math.sin(a);[fx,fz]=[fx*c+fz*q,-fx*q+fz*c]};t();x+=fx*d;z+=fz*d;t()}else{x+=fx*d;z+=fz*d}s+=d;w=w0+(w1-w0)*k/n;put(1,k===n||R>0&&R<40&&k%2===0)}}return new Line(id,S)}
const mirror=(id,L,about)=>{const S=L.S.map(q=>({...q,x:2*about-q.x,fx:-q.fx}));return new Line(id,S)};

// ---------- freeway, branch and ramps
export const GROUND=height(200,FREEWAY.z),TOP=GROUND+FREEWAY.up; // the ground beside the freeway, and its road surface
const F=FREEWAY,B=BRANCH,half=F.w/2,south=F.z+half,north=F.z-half,EPS=.05;
export const SPLIT=-330;                               // the branch divides here into two ramps over the freeway
export const freeway=new Line('freeway',[{x:F.from,z:F.z,y:TOP,w:F.w,fx:1,fz:0},{x:F.to,z:F.z,y:TOP,w:F.w,fx:1,fz:0}]);
const by=z=>height(B.x,z)+B.up;
export const branch=new Line('branch',Array.from({length:36},(_,i)=>{const z=B.to+(SPLIT-B.to)*i/35;return{x:B.x,z,y:by(z),w:B.w,fx:0,fz:-1,keep:i%5===0}}));
const quarter=R=>R*Math.PI/2;
const Rs=-295-south-EPS,Rn=SPLIT-north+EPS;            // bends that end exactly along the freeway's south and north edges
// from the branch down to the freeway's near side
const nearW=walk('near-west',B.x-B.w/2-EPS,-255,0,-1,1,0,[[40,0,7],[quarter(Rs),Rs,7],[50,0,7],[50,0,.4]],(s,x,z)=>TOP+(by(Math.max(z,SPLIT))-TOP)*(1-ss(95,40+quarter(Rs)+48,s)));
// over the freeway and down on its far side
const farW=walk('far-west',B.x-B.w/2,SPLIT,0,-1,-1,B.w/2,[[quarter(Rn),Rn,8],[140,0,8],[60,0,.4]],s=>TOP+(by(SPLIT)-TOP)*(1-ss(86,quarter(Rn)+138,s)));
// down to Hillside Boulevard, opposite the avenue at x 540
const foot=-340,ramp=(id,m)=>{const g=height(m*540,foot)+.05,L=walk(id,770,south+EPS,-1,0,1,0,[[40,0,9],[170,0,9],[quarter(24.5),24.5,9],[6.5+EPS,0,9]],s=>g+(TOP-g)*(1-ss(38,246,s)));return m>0?L:mirror(id,L,0)};
export const RAMPS_UP=[nearW,mirror('near-east',nearW,B.x),farW,mirror('far-east',farW,B.x),ramp('ramp-east',1),ramp('ramp-west',-1)];
// places where a ramp joins and there is no barrier between the two: [side, from, to] in x for the freeway, z for the branch
export const JOINS=[[1,146+EPS,196],[1,464,514],[-1,53,113],[-1,547,607],[1,730,770],[1,-770,-730]];
for(const L of RAMPS_UP){const e=L.S.at(-1),q=L.S.find((q,i)=>i&&q.w<L.S[i-1].w-.01);L.join=q?[Math.min(e.x,q.x),Math.max(e.x,q.x)]:null}
{const J=RAMPS_UP.slice(0,4).map((L,i)=>[i<2?1:-1,L.join[0]-2,L.join[1]-2]);JOINS.splice(0,4,...J)}
// holes shot through the freeway's barriers: side (-1 north, 1 south), from, to
export const GAPS=[[1,-905,-893],[-1,-612,-604],[1,-318,-306],[-1,-155,-147],[1,88,99],[-1,408,414],[1,655,667],[-1,842,851],[-1,-1010,-1001]];

const byRoad=(x,z,m=0)=>z>-340-WALK-m&&z<-320+WALK+m||x>-273-m&&x<-255+m&&z<-330; // Hillside Boulevard, and the canyon road going under
export const COLUMNS=[]; // x, z, top of the column's cap, radius, across: direction of the cap
{const y=TOP-1.75,put=x=>{for(const o of[-9.2,0,9.2])COLUMNS.push({of:'freeway',x,z:F.z+o,y,r:.85,bent:o===0})};
  const xs=[-62,11.5];for(let x=36;x<1400;x+=25)xs.push(x);for(let x=-87;x>-1400;x-=25)xs.push(x<=-255&&x>=-262?-250:x<-262&&x>-273?-278:x);for(const x of xs)put(x);
  for(const z of[-346,-314,-284,-254,-224,-187,-157,-127,-97,-58,-28,4]){const j=z<=-254&&z>=-295;COLUMNS.push({of:'branch',x:B.x,z,y:by(z)-1.5,r:1.25,bent:true,arm:z===-346?10.5:z===-314?15:j?7.6+(-255-z)/40*7+.4:7.2})}
  for(const L of RAMPS_UP){const own=L.id.startsWith('near')?64:L.id.startsWith('far')?20:0;let last=-99;for(let s=own;s<L.len-8;s+=1){const q=L.at(s);if(s-last<24||q.w<3||q.y-height(q.x,q.z)<4.6||byRoad(q.x,q.z,1.2)||z0(q)||inRiver(q.x,q.z,2))continue;last=s;COLUMNS.push({of:L.id,x:q.x,z:q.z,y:q.y-1.35,r:.8,bent:true,arm:q.w/2-.5,rx:q.rx,rz:q.rz})}}}
function z0(q){const m=1.6;return q.z<south+m&&q.z>north-m} // under a ramp but on the freeway
// true where a ramp or its walls come down among the trees: for whoever places palms and clutter
export const underRamp=(x,z,r=0)=>RAMPS_UP.some(L=>L.S.some(q=>Math.hypot(q.x-x,q.z-z)<q.w/2+r+1.5))||COLUMNS.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+r+.6);

// ---------- bridges. The road across is level from side to side and follows the town's slope to the sea
export const REACH=34,streetY=z=>height(riverX(z)+44,z)+.05; // half length of a deck, and the road's height
export const PIER_AT=19.6;                          // the piers stand on the banks, clear of the river's floor
// ---------- the pier
export const PIER={...place('pier'),y:7.55,approach:[597,10],wheel:{x:-330,z:858,y:7.55+14.5,r:13.2},hole:[742,751]};
// ---------- the bases: gates in the walls, [side: -1 toward the town's west, 1 east; z; width]
export const GATES=[[-1,-70,24],[-1,60,38],[1,-70,24],[1,60,38]];
export const SHEDS=[[-894.5,-135.3],[-894.5,135.3]].map(([x,z])=>({x,z,wide:48,deep:27,tall:12.5}));
export const DOCKS=[[888,-137],[888,137]].map(([x,z])=>({x,z,wide:38,deep:16,tall:6}));
export const TRACKS=[912,916.4],WAGONS=[[0,-134,'box'],[0,-118,'box'],[0,-101,'flat'],[1,-128,'tank'],[1,-26,'tank'],[1,-10,'box'],[1,8,'box'],[0,-6,'flat'],[0,102,'box'],[0,118,'tank'],[1,131,'flat']];
// ---------- container yard: stacks from its middle, long side east to west. [x, z, how many high, long?]
export const STACKS=(()=>{const o=[],n=[3,2,3,1,2,3,3,2,1,3,2,3,3,1,2];let i=0;for(const x of[-35,-21.5,-8])for(let r=0;r<5;r++)o.push([x,-31+r*3,n[i++%n.length],1]);
  const m=[2,3,1,4,3,2,4,4,2,1,3,4,2,3,3,1,4,2,2,3];for(const z of[13,37])for(let r=0;r<3;r++)for(const x of[-37,-23.5,13,26.5,39.5])if((i*7)%11)o.push([x,z-3+r*3,m[i++%m.length],1]);else i++;return o})();
export const PUMPS=[[-29,-25,20],[25,-27,-25],[-27,21,200],[27,20,160]],TANKS=[[-5.5,-5,3.4,6.2],[4,-5,3.4,6.2],[-5.5,5,3.4,6.2],[5,5.5,2.4,8]];
export const SCREEN={wide:34,low:4.6,tall:13.4,z:-43},HUT=[0,4];
// ---------- blank boards on the hill: x from the middle, width, height, state: 1 up, 0 fallen flat, or a lean in degrees
export const BOARDS=[[-49,8,10,1],[-36.5,12,9,1],[-24.5,6,11,14],[-13,13,9.5,0],[1,9,10.5,1],[12,5,8,1],[23,11,10,-9],[36.5,9,9,0],[48.5,10,11,1]];

// ---------- the simple shapes. box: solid from y to y+tall. deck: can be driven on, along path [x,y,z,width], thick downward. y may be worked out when asked, once the hills have loaded
export const OBSTACLES=(()=>{const o=[],box=(id,x,z,wide,deep,tall,turn=0,y=null,more)=>o.push({kind:'box',id,x,z,wide,deep,tall,turn,get y(){return y??height(x,z)},...more}),deck=(id,path,thick,more)=>o.push({kind:'deck',id,path,thick,...more});
  const line=L=>L.S.filter((q,i,a)=>q.keep||i%3===0||i===a.length-1).map(q=>[q.x,q.y,q.z,q.w]);
  deck('freeway',line(freeway),1.7);deck('branch',line(branch),1.5,{brokenEnd:true});for(const L of RAMPS_UP)deck(L.id,line(L),1.3);
  for(const c of COLUMNS){const g=height(c.x,c.z);box('column:'+c.of,c.x,c.z,c.r*2,c.r*2,c.y-g,0,g)}
  for(const L of RAMPS_UP.slice(4))for(const q of L.S)if(q.y-height(q.x,q.z)<4.6&&q.w>1&&q.i%2===0)box('ramp-wall:'+L.id,q.x,q.z,8.6,9,q.y-height(q.x,q.z),Math.atan2(-q.fz,q.fx)*180/Math.PI,null,{under:L.id});
  box('fallen-slab',B.x,31.5,15,13,4);
  for(const b of BRIDGES){const y=streetY(b.z);deck('bridge:'+b.kind+b.z,[[b.x-REACH,y,b.z,b.w],[b.x+REACH,y,b.z,b.w]],1.75);for(const u of[-PIER_AT,PIER_AT])box('bridge-pier',b.x+u,b.z,1.2,b.w,y-1.7-height(b.x+u,b.z))}
  box('river-portal',riverX(-423),-423,74,8,8.5);
  deck('pier',[[PIER.x,PIER.y,PIER.approach[0],PIER.approach[1]],[PIER.x,PIER.y,640,PIER.approach[1]],[PIER.x,PIER.y,640.1,PIER.wide],[PIER.x,PIER.y,880,PIER.wide]],.6);box('big-wheel',PIER.wheel.x,PIER.wheel.z,27,9,29,0,PIER.y);
  BOARDS.forEach(b=>box('hill-board',place('hill-sign').x+b[0],place('hill-sign').z,b[1],4,b[3]?b[2]+2:1));
  const y=place('container-yard'),f=place('oil-field'),s=place('stadium-lot');for(const[x,z,n]of STACKS)box('containers',y.x+x,y.z+z,12.2,2.5,n*2.6+.2);for(const x of[7,17])for(const z of[-37.5,-8.5])box('crane-leg',y.x+x,y.z+z,1.4,1.4,11);
  for(const[x,z,t]of PUMPS)box('oil-pump',f.x+x,f.z+z,11,3.4,8,t);for(const[x,z,r,h]of TANKS)box('oil-tank',f.x+x,f.z+z,r*2,r*2,h);
  box('cinema-screen',s.x,s.z+SCREEN.z,SCREEN.wide,5,18);box('cinema-hut',s.x+HUT[0],s.z+HUT[1],8,6,4);
  for(const b of BASES){for(const e of[-1,1]){box('base-wall',b.x,b.z+e*(b.deep/2-.4),b.wide,.6,3.8);let a=-b.deep/2;for(const[,z,w]of GATES.filter(g=>g[0]===e)){box('base-wall',b.x+e*(b.wide/2-.4),b.z+(a+z-w/2)/2,.6,z-w/2-a,3.8);a=z+w/2}box('base-wall',b.x+e*(b.wide/2-.4),b.z+(a+b.deep/2)/2,.6,b.deep/2-a,3.8)}}
  for(const q of SHEDS)box('film-stage',q.x,q.z,q.wide,q.deep,q.tall);for(const q of DOCKS)box('loading-dock',q.x,q.z,q.wide,q.deep,q.tall);for(const[t,z]of WAGONS)box('wagon',TRACKS[t],z,3,14.5,4.2);
  return o})();
