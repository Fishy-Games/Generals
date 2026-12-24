// The lie of the land for the LA map: 2 km square, x to the east, z to the south, y up, the sea at y 0. Every part of the map reads its places from here.
// The hills are real (assets/map/la/hills.bin, made by tools/la-land.mjs). The city is squashed: famous places stand far closer together than they do.
// No drawing here, so orders and pathfinding can use it later. Call loadLand() once before asking for heights.
export const SIZE=2000,SEA=0,SHORE=690; // the played area, the sea's height, and roughly where the sand meets the water
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const seeded=text=>{let s=2166136261;for(const c of String(text))s=Math.imul(s^c.charCodeAt(0),16777619);return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

// ---------- hills: 701 x 351 samples, 4 m apart, from x -1400 z -1600
let hills=null;export let hillRoads=[];
export async function loadLand(base=new URL('../../../assets/map/la/',import.meta.url).href){if(hills)return;
  let a,b;if(base.startsWith('file:')){const fs=await import('node:fs');const f=n=>fs.readFileSync(new URL(n,base));const d=f('hills.bin');a=d.buffer.slice(d.byteOffset,d.byteOffset+d.length);b=JSON.parse(f('roads.json'))}
  else{const get=async n=>{let r=await fetch(base+n);if(!r.ok)r=await fetch(base+n,{cache:'reload'});if(!r.ok)throw Error(n+': '+r.status);return r};[a,b]=await Promise.all([get('hills.bin').then(r=>r.arrayBuffer()),get('roads.json').then(r=>r.json())])}
  hills=new Uint16Array(a);hillRoads=[...b.filter(r=>r.points.length>10),{name:'Canyon link',points:[[-266.7,-638.3],[-272,-600],[-268,-540],[-260,-470],[-260,-330]]}];
  for(const r of hillRoads)for(let i=1;i<r.points.length;i++){const[a,c]=r.points[i-1],[e,f]=r.points[i],n=Math.ceil(Math.hypot(e-a,f-c)/3);for(let k=0;k<=n;k++){const x=a+(e-a)*k/n,z=c+(f-c)*k/n,id=(Math.floor(x/24)+500)*1000+Math.floor(z/24)+500;(cells.get(id)||cells.set(id,[]).get(id)).push(x,z)}}}
const cells=new Map();export const HILL_ROAD=7; // width in metres
// metres to the middle of the nearest hill road, or 24 when there is none that close
export function hillRoadAt(x,z){let d=24;const i=Math.floor(x/24)+500,j=Math.floor(z/24)+500;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=cells.get((i+a)*1000+j+b);if(c)for(let k=0;k<c.length;k+=2)d=Math.min(d,Math.hypot(x-c[k],z-c[k+1]))}return d}
function hill(x,z){if(!hills)return 0;const u=Math.max(0,Math.min(699.999,(x+1400)/4)),v=Math.max(0,Math.min(349.999,(z+1600)/4)),i=u|0,j=v|0,p=u-i,q=v-j,k=j*701+i;
  return Math.max(0,((hills[k]*(1-p)+hills[k+1]*p)*(1-q)+(hills[k+701]*(1-p)+hills[k+702]*p)*q)/50-145)*.4}

// ---------- the river: a concrete storm drain down the middle, flat enough to drive along
export const RIVER={north:-425,floor:18,top:32,depth:7}; // half widths of the floor and of the top edge
export const riverX=z=>26*Math.sin(z/210);
// ---------- streets. Avenues run north to south, streets run east to west. w is the full width between kerbs; pavements are 3 m each side
export const WALK=3;
export const AVENUES=[-940,-660,-540,-400,-260,-120,120,260,400,540,660,940].map(x=>({x,w:Math.abs(x)===260||Math.abs(x)===660?20:13,from:-330,to:560}));
export const STREETS=[[-330,20,'Hillside Boulevard'],[-200,13],[-70,13],[60,26,'Grand Boulevard'],[190,13],[320,13],[440,13],[560,18,'Ocean Drive']].map(([z,w,name])=>({z,w,name,from:-1000,to:1000}));
// which streets cross the river, and on what. The others stop at its edge
export const BRIDGES=[{z:-200,w:19,kind:'plain'},{z:60,w:32,kind:'grand'},{z:320,w:19,kind:'plain'},{z:560,w:24,kind:'plain'}].map(b=>({...b,x:riverX(b.z)}));
// slopes down into the river bed, one each side at each place: z of the middle, side -1 west or 1 east. 9 m wide, running along the bank
export const RAMPS=[{z:-70,side:-1},{z:-70,side:1},{z:190,side:-1},{z:190,side:1},{z:440,side:-1},{z:440,side:1}];
// the freeway: a raised deck from edge to edge, and a second one that joins it at a stacked interchange and breaks off in the middle of town
export const FREEWAY={z:-385,w:28,up:9,from:-1400,to:1400};
export const BRANCH={x:330,w:16,up:15,from:-385,to:20}; // ends in a collapse at z 20
// the two starting bases: level paved ground kept empty for the players' own buildings
export const BASES=[{id:'west',x:-800,z:0,wide:240,deep:300,name:'Film studio lot'},{id:'east',x:800,z:0,wide:240,deep:300,name:'Rail yard'}].map(b=>({...b,y:0}));
// ---------- one-off places. wide is east to west, deep is north to south, before turning. turn is in degrees about +y. height is the most it may reach
export const PLACES=[
  {id:'city-hall',name:'City Hall',x:-190,z:125,wide:54,deep:44,turn:0,height:60,kind:'model'},
  {id:'union-station',name:'Railway station',x:-330,z:-135,wide:92,deep:40,turn:0,height:36,kind:'model'},
  {id:'observatory',name:'Observatory',x:0,z:-850,wide:62,deep:36,turn:0,height:24,kind:'model'},
  {id:'movie-palace',name:'Movie palace',x:190,z:-5,wide:34,deep:48,turn:0,height:28,kind:'model'},
  {id:'diner',name:'Roadside diner',x:470,z:255,wide:26,deep:18,turn:0,height:11,kind:'model'},
  {id:'pier',name:'Pier and big wheel',x:-330,z:760,wide:34,deep:240,turn:0,height:36,kind:'code'},
  {id:'hill-sign',name:'Hillside sign',x:-470,z:-730,wide:110,deep:8,turn:0,height:14,kind:'code'},
  {id:'oil-field',name:'Oil pumps',x:600,z:380,wide:96,deep:90,turn:0,height:12,kind:'code'},
  {id:'container-yard',name:'Container yard',x:600,z:-135,wide:96,deep:100,turn:0,height:14,kind:'code'},
  {id:'stadium-lot',name:'Drive-in cinema',x:-600,z:255,wide:96,deep:100,turn:0,height:20,kind:'code'}];
// The ground each finished landmark really covers, along x and z. Its plot above is bigger
export const FOOT={'city-hall':[44.8,44],'union-station':[68,22],'movie-palace':[18.8,48],diner:[14,12.8]};
// Landmarks whose model isn't made yet. Their ground is kept free, and the map leaves them out until the name is taken off this list
export const WAITING=[];
export const place=id=>PLACES.find(p=>p.id===id);

// ---------- heights
const plain=z=>z>-385?mix(15.5,8,ss(-385,560,z)):15.5; // the city slopes gently to the sea
export function height(x,z,water=false){
  let h=plain(z);const w=ss(-430,-600,z);if(w>0||z<-430){h+=hill(x,z)*w}
  // level ground for the observatory
  const o=place('observatory'),d=Math.max(Math.abs(x-o.x)-46,Math.abs(z-o.z)-34,0);if(d<45){const g=15.5+hill(o.x,o.z);h=mix(g,h,ss(0,45,d))}
  for(const b of BASES){const e=Math.max(Math.abs(x-b.x)-b.wide/2,Math.abs(z-b.z)-b.deep/2,0);if(e<30)h=mix(plain(0),h,ss(0,30,e))}
  // beach, then the sea bed
  if(z>585)h=z<SHORE?mix(h,0,ss(585,SHORE,z)):-10*ss(SHORE,960,z);
  if(z>RIVER.north&&z<640){const a=Math.abs(x-riverX(z));if(a<RIVER.top+1){let bed=mix(h,h-RIVER.depth,1-ss(RIVER.floor,RIVER.top,a)*1);const s=(a-RIVER.floor)/(RIVER.top-RIVER.floor);bed=h-RIVER.depth*(1-Math.max(0,Math.min(1,s)));if(a<2.4)bed-=.45;
      const side=x<riverX(z)?-1:1;for(const r of RAMPS)if(r.side===side&&Math.abs(z-r.z)<48&&a>RIVER.floor-1&&a<RIVER.floor+10){const t=Math.max(0,Math.min(1,(z-(r.z-42))/84));bed=Math.max(h-RIVER.depth*t,h-RIVER.depth)}
      h=mix(bed,h,ss(585,640,z))}}
  return h}

// ---------- what is at a place, each 0 or 1 unless it says so
const inside=(x,z,p,m=0)=>Math.abs(x-p.x)<p.wide/2+m&&Math.abs(z-p.z)<p.deep/2+m;
export const inRiver=(x,z,m=0)=>z>RIVER.north&&z<640&&Math.abs(x-riverX(z))<RIVER.top+m;
export const onRoad=(x,z,m=0)=>{for(const b of BASES)if(inside(x,z,b))return false;const bridge=BRIDGES.some(b=>Math.abs(z-b.z)<b.w/2+m);if(inRiver(x,z)&&!bridge)return false;
  return AVENUES.some(a=>Math.abs(x-a.x)<a.w/2+m&&z>a.from-a.w&&z<a.to+9+m)||STREETS.some(s=>Math.abs(z-s.z)<s.w/2+m)};
export function cover(x,z){const road=onRoad(x,z),city=z>-345&&z<575,river=inRiver(x,z);return{road,walk:!road&&!river&&city&&onRoad(x,z,WALK),river,base:BASES.some(b=>inside(x,z,b)),beach:z>=600&&z<SHORE+20,hill:z<-430,city}}
// is a circle of ground free of streets, river, bases, freeway pillars and one-off places? For palms, cars and clutter
export function free(x,z,r=0){if(Math.abs(x)>990||Math.abs(z)>990)return false;if(onRoad(x,z,r)||inRiver(x,z,r+2)||BASES.some(b=>inside(x,z,b,r))||PLACES.some(p=>inside(x,z,p,r))||z<-320&&hillRoadAt(x,z)<HILL_ROAD/2+r+1)return false;if(Math.abs(z-FREEWAY.z)<FREEWAY.w/2+r||Math.abs(x-BRANCH.x)<BRANCH.w/2+r+2&&z<BRANCH.to+20&&z>BRANCH.from)return false;return true}

// ---------- building lots. Each block between the streets is cut into plots facing the nearest street.
// front is the side the street is on: 'n' 's' 'e' 'w'. x and z are the middle of the building, wide is along the street, deep is away from it, turn is radians about +y so that the building's own +z faces the street
const KINDS={ // floors from, floors to, metres along the street, metres deep
  bungalow:[1,1,13,12],spanish:[1,2,15,13],dingbat:[2,3,18,20],apartments:[3,4,24,18],shops:[1,2,22,15],strip:[1,1,34,15],motel:[2,2,36,14],offices:[4,7,26,22],tower:[8,12,28,26],warehouse:[1,2,34,26],garage:[4,5,36,30],gas:[1,1,22,16]};
export const KIND_SIZES=KINDS;
const MIX={centre:['tower','offices','offices','shops','garage','tower','offices','shops'],works:['warehouse','warehouse','shops','warehouse','gas'],homes:['bungalow','spanish','bungalow','dingbat','spanish','bungalow'],high:['shops','strip','apartments','shops','gas','motel'],coast:['dingbat','motel','apartments','spanish','dingbat','shops']};
function cutLots(){const out=[],W=[-1000,...AVENUES.map(a=>a.x),1000],turns={s:0,n:Math.PI,e:Math.PI/2,w:-Math.PI/2};
  for(let i=0;i<W.length-1;i++)for(let j=0;j<STREETS.length-1;j++){const a=AVENUES[i-1],b=AVENUES[i],s=STREETS[j],t=STREETS[j+1],x0=a?a.x+a.w/2+WALK:-992,x1=b?b.x-b.w/2-WALK:992,z0=s.z+s.w/2+WALK,z1=t.z-t.w/2-WALK,cx=(x0+x1)/2,cz=(z0+z1)/2;
    const zone=j>=5?'coast':j<1?'homes':Math.abs(cx)<120?'works':Math.abs(cx)<400&&j>=1&&j<=4?'centre':Math.abs(cx)>540&&j>1?(j%2?'homes':'high'):j%2?'high':'homes',R=seeded(`la-block-${i}-${j}`);
    const parts=Math.abs(cx)<120?[[x0,Math.min(...[z0,cz,z1].map(riverX))-RIVER.top-7],[Math.max(...[z0,cz,z1].map(riverX))+RIVER.top+7,x1]]:[[x0,x1]];
    for(const[p0,p1]of parts){if(p1-p0<16)continue;for(const front of['n','s']){let x=p0+2;const edge=front==='n'?z0:z1,room=(z1-z0)/2-3;
        while(x<p1-12){const kind=MIX[zone][R()*MIX[zone].length|0],K=KINDS[kind],k=.9+R()*.2,wide=Math.min(K[2]*k,p1-x-1),deep=Math.min(K[3]*(.92+R()*.16),room);if(wide<K[2]*.72){x+=5;continue}
          const set=zone==='homes'?4:zone==='coast'?3:1.2,q={x:x+wide/2,z:front==='n'?edge+set+deep/2:edge-set-deep/2},gap=zone==='centre'?1.5+R()*2:zone==='homes'?4+R()*4:3+R()*6;
          const r=R(),war=.55-Math.min(.35,Math.abs(q.x)/1800),state=r<war*.42?'ruined':r<war?'damaged':'normal',floors=K[0]+Math.round(R()*(K[1]-K[0])),tint=R(),look=R();x+=wide+gap;
          const half=Math.hypot(wide,deep)/2;if(PLACES.some(p=>Math.abs(q.x-p.x)<(p.wide+wide)/2+4&&Math.abs(q.z-p.z)<(p.deep+deep)/2+4)||BASES.some(b=>Math.abs(q.x-b.x)<(b.wide+wide)/2+6&&Math.abs(q.z-b.z)<(b.deep+deep)/2+6)||Math.abs(q.x-BRANCH.x)<(BRANCH.w+wide)/2+3&&q.z<BRANCH.to+45)continue;
          if([[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5],[0,0]].some(([u,v])=>inRiver(q.x+u*wide,q.z+v*deep,4)))continue;
          out.push({id:`${i}-${j}${front}${out.length}`,x:q.x,z:q.z,wide,deep,front,turn:turns[front],kind,floors,state,tint,look,zone})}}}
    // then the avenues: whatever still fits between the two rows, facing east or west. Here wide and deep stay measured along x and z, and own holds the building's own width and depth
    for(const front of['w','e']){if(!(front==='w'?a:b))continue;const E=seeded(`la-side-${i}-${j}${front}`),set=zone==='homes'?4:zone==='coast'?3:1.2;let z=z0+13;
      while(z<z1-22){const kind=MIX[zone][E()*MIX[zone].length|0],K=KINDS[kind];if(K[2]>30){z+=1;continue}const w=K[2]*(.9+E()*.2),d=Math.min(K[3]*(.92+E()*.16),(x1-x0)/2-3),q={x:front==='w'?x0+set+d/2:x1-set-d/2,z:z+w/2,wide:d,deep:w},r=E(),war=.55-Math.min(.35,Math.abs(q.x)/1800),floors=K[0]+Math.round(E()*(K[1]-K[0])),tint=E(),look=E();
        const near=(p,m)=>Math.abs(q.x-p.x)<(p.wide+q.wide)/2+m&&Math.abs(q.z-p.z)<(p.deep+q.deep)/2+m;
        if(q.z+w/2>z1-12||out.some(l=>near(l,2.4))||PLACES.some(p=>near(p,4))||BASES.some(p=>near(p,6))||Math.abs(q.x-BRANCH.x)<(BRANCH.w+d)/2+3&&q.z<BRANCH.to+45||[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].some(([u,v])=>inRiver(q.x+u*d,q.z+v*w,4))){z+=3;continue}
        out.push({id:`${i}-${j}${front}${out.length}`,...q,own:[w,d],front,turn:turns[front],kind,floors,state:r<war*.42?'ruined':r<war?'damaged':'normal',tint,look,zone});z+=w+3+E()*4}}}
  return out}
export const LOTS=cutLots();
// the same lots with wide and deep as the building itself sees them: along its front, and away from it
export const OWN_LOTS=LOTS.map(l=>l.own?{...l,wide:l.own[0],deep:l.own[1]}:l);
// far towers beyond the edge of the map, only ever seen from a distance: x, z, wide, deep, tall
export const SKYLINE=(()=>{const R=seeded('la-skyline'),o=[];for(let i=0;i<34;i++){const x=1130+R()*330,z=-330+R()*560,k=1-Math.hypot((x-1290)/260,(z+60)/380);if(k<0)continue;o.push({x,z,wide:26+R()*22,deep:26+R()*22,tall:45+k*k*190*(.55+R()*.6),tint:R(),look:R()})}return o})();
