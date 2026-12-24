// The runway both airfields share: asphalt with concrete shoulders across the front of every hangar. Size and place come from core/base-airfield.js.
// M: {concrete, dark, asphalt, paint, line, rubber, steel, wire housing} materials of the side. edge: how that side draws the walls of raised ground
import {TOP as S,RUNWAY as R,RUNDEEP,HELI} from './base-airfield.js';
import {plain,shade,onWall,flat,ringMark,stain} from './base.js';
export function runway(b,M,edge){const[x0,x1]=R.x,[z0,z1]=R.z,L=z1-z0,W=x1-x0,zm=(z0+z1)/2,a0=R.mid-R.half,a1=R.mid+R.half;
  plain(b,(x0+x1)/2,(S-.012+RUNDEEP)/2,zm,W,S-.012-RUNDEEP,L,M.under);
  onWall(b,'front',x1,0,zm,b=>edge(b,L));onWall(b,'back',x0,0,zm,b=>edge(b,L));onWall(b,'right',(x0+x1)/2,0,z1,b=>edge(b,W));onWall(b,'left',(x0+x1)/2,0,z0,b=>edge(b,W));
  // shoulders in cast bays, then asphalt laid in four lanes with sealed joints
  const n=25,p=L/n;for(let i=0;i<n;i++)for(const[a,c,k]of[[x0,a0,0],[a1,x1,1]])plain(b,(a+c)/2,S-.004,z0+(i+.5)*p,c-a-.03,.02,p-.035,shade(M.concrete,.86+((i*3+k*5)%6)*.035));
  const m=12,q=L/m,w=(a1-a0)/4;for(let i=0;i<m;i++)for(let j=0;j<4;j++)plain(b,a0+(j+.5)*w,S,z0+(i+.5)*q,w-.025,.03,q-.03,shade(M.asphalt,.92+((i*3+j*2)%5)*.035));
  const y=S+.0165,mark=(x,z,wx,wz,c=M.paint,h=0)=>flat(b,[[x-wx/2,z-wz/2],[x+wx/2,z-wz/2],[x+wx/2,z+wz/2],[x-wx/2,z+wz/2]],y+h,c),dim=(c,k)=>shade(c,k);
  // patches, and rubber where wheels touch down and stop
  for(const[x,z,u,v]of[[43,-62,3.4,2.6],[55,-18,2.4,4.2],[46,6,2.8,2.2],[53,-91,3,2.4]])mark(x,z,u,v,dim(M.asphalt,.74));
  for(const[x,z,l]of[[-2.4,10,26],[2.4,8,30],[-2.0,-2,20],[2.1,-6,16],[-2.5,-86,28],[2.4,-84,24],[-2.1,-72,18],[2.2,-70,20],[-6.2,2,22],[6.2,4,18],[-6.3,-80,20],[6.1,-82,16],[.1,-40,30]])for(const s of[-.13,.13])mark(R.mid+x+s,z,.17,l,dim(M.asphalt,.46),.002);
  // paint: edges, middle line, threshold bars, touchdown blocks
  const h=.005;for(const x of[a0+.45,a1-.45])for(let i=0;i<10;i++)mark(x,z0+(i+.5)*L/10,.30,L/10-.02,dim(M.paint,.9+(i%3)*.06),h);
  for(let i=0;i<9;i++)mark(R.mid,-80+i*10,.42,6,dim(M.paint,.88+(i%4)*.05),h);
  for(const e of[1,-1]){const z=e>0?z1-6.5:z0+6.5;for(let i=0;i<8;i++)mark(a0+2.15+i*(2*R.half-4.3)/7,z,1.35,8,dim(M.paint,.88+(i%3)*.06),h);for(const s of[-1,1])mark(R.mid+s*4.6,z-e*27,2.0,9,M.paint,h)}
  // oil and fuel
  for(const[x,z,r,k]of[[47,20,1.1,1],[51,-30,.9,2],[44,-52,1.2,3],[52.5,-100,1,4]])stain(b,x,y+.003,z,r,dim(M.asphalt,.6),k+90);
  // wire that catches a jet with failed brakes, held up on rubber rings between two housings
  const wz=-64;b.bar([a0-.6,S+.085,wz],[a1+.6,S+.085,wz],.018,M.steel,5);for(let i=0;i<11;i++)b.at(a0+1.2+i*2,S+.085,wz).cyl(-.05,.05,.062,M.rubber,9,.01).pop();
  for(const x of[a0-.75,a1+.75])b.box(x,S+.13,wz,.70,.26,1.1,.04,M.housing)}
// landing spot for a helicopter that comes to rearm here when its heliport is gone
export function heliSpot(b,M,y=S+.02){const[x,z]=HELI;ringMark(b,x,z,4.7,5.0,y,M.paint,{n:48,seed:8});for(const s of[-1,1])flat(b,[[x-1.7,z+s*1.15-.24],[x+1.7,z+s*1.15-.24],[x+1.7,z+s*1.15+.24],[x-1.7,z+s*1.15+.24]],y,M.paint);flat(b,[[x-.24,z-.91],[x+.24,z-.91],[x+.24,z+.91],[x-.24,z+.91]],y,M.paint)}
// the way of a nose wheel, from the middle of a hangar out on to the runway and round towards its start, as points [x,z]
export function wayOut(from,z,r=9){const out=[[from,z],[R.mid-r,z]];for(let i=1;i<=9;i++){const a=i/9*Math.PI/2;out.push([R.mid-r+Math.sin(a)*r,z+r-Math.cos(a)*r])}return out}
// where the lamps along the edges stand. On the inner side they keep clear of the places where planes cross
export const lamps=()=>[...[31,17,3,-14.65,-32.15,-49.65,-67.5,-95,-109].map(z=>[R.mid-R.half-.55,S,z]),...[...Array(11).keys()].map(i=>[R.mid+R.half+.55,S,R.z[0]+5+i*14])];
// the two numbers, [text, x, z, way their top points along z]. Their y is LABEL
export const NUMBERS=[['04',R.mid,R.z[1]-15.5,-1],['22',R.mid,R.z[0]+15.5,1]],LABEL=S+.024;
// one edge lamp, simple because there are many: a plate, a short stem that snaps off when hit, and a glass
export function lamp(b,light,cap,dark){plain(b,0,.02,0,.34,.04,.34,dark);plain(b,0,.17,0,.07,.28,.07,cap);b.post(0,.30,0,.13,.05,cap,8);b.post(0,.345,0,.105,.13,light,8,.03)}
