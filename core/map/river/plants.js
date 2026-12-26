// What grows on the Dry River map. The plants themselves, and how they are drawn, are the town map's (core/map/plants.js).
// Trees and bushes stand in twin places on both sides, because they can hide a unit. Grass and weeds can't, so they don't
import * as P from '../plants.js';
import {thingGap,POLES} from './dress.js';
import {SIZE,ROADS,VILLAGES,down,length,country,field,pool,height,free as open,cover,roadGap,plotGap,propGap,steep,siteGap,seeded,noise,spot,along,ahead,riverAt,RIVER} from './land.js';
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},TAU=Math.PI*2;
const free=(x,z,r=0)=>open(x,z,r)&&thingGap(x,z)>r*.7+.3;
const thick=(x,z,f,o)=>noise(x*f+o,z*f-o)*.62+noise(x*f*2.7+o,z*f*2.7+o)*.38;
export function layout(low){const L=Object.fromEntries(['olive','acacia','pine','cypress','bare','snag','mastic','greywillow','broom','weed0','weed1','weed2','weed3','log1','log2','stickA','stickB','stump'].map(n=>[n,[]])),r=seeded('dry-river-plants'),trees=[],crown={olive:2.5,acacia:3.4,pine:3.3,cypress:1.1,bare:1.6,snag:1.2};
  const tone=(k,v,warm=0)=>{const g=1+(r()-.5)*v,w=1+warm*r();return[k[0]*g*w,k[1]*g,k[2]*g*(2-w)]};
  const both=(n,x,z,s,c,h,sink)=>{const turn=r()*TAU,rx=(r()-.5)*.09,rz=(r()-.5)*.09;for(const g of[1,-1])L[n].push({x:x*g,y:height(x*g,z*g)-sink,z:z*g,r:turn+(g<0?Math.PI:0),s,h:s*h,rx,rz,c})};
  const tree=(n,x,z,s=.82+r()*.42,near=.72)=>{const R=crown[n]*s;if(ahead(x,z)>0)return 0;if(!free(x,z,Math.min(R,2.6))||steep(x,z,2)>.5||cover(x,z).river>.1)return 0;for(const t of trees)if(Math.hypot(t.x-x,t.z-z)<(R+t.R)*near)return 0;trees.push({x,z,R});both(n,x,z,s,n==='bare'||n==='snag'?tone([.72,.66,.60],.3):tone([1,1,1],.35,.16),.9+r()*.22,.06);return 1};
  const any=()=>{const m=SIZE/2+120;return[(r()*2-1)*m,(r()*2-1)*m]};
  // the pine forest, with clearings
  for(let i=0,k=0;i<26000&&k<1700;i++){const x=(r()*2-1)*SIZE/2,z=(r()*2-1)*SIZE/2;if(country(x,z).forest<.35+r()*.5||thick(x,z,.016,44)<.36)continue;k+=tree(r()<.86?'pine':r()<.6?'bare':'cypress',x,z,.8+r()*.65,.58)}
  // hedges round the fields, with gaps to drive through
  for(let i=0,k=0;i<30000&&k<520;i++){const s=110+r()*480,t=-450-r()*280,[x,z]=spot(s,t);if(country(x,z).farm<.5||field(x,z).edge>1.6||noise(x*.05+7,z*.05)<.40)continue;if(r()<.07)k+=tree(r()<.5?'cypress':'olive',x,z,.8+r()*.3,.5);else if(free(x,z,1)){k++;both(r()<.6?'mastic':'greywillow',x,z,.7+r()*.55,tone([.95,1,.9],.3,.15),.8+r()*.4,.05)}}
  // olive groves in rows, near the farms and the town
  for(const[s0,t0,rows,cols]of[[105,-520,4,7],[-120,-560,4,6],[118,-190,4,5],[-122,-225,4,6]])for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)if(r()>.12)tree('olive',...spot(s0+i*9+(r()-.5)*1.4,t0+j*9+(r()-.5)*1.4),.85+r()*.3);
  for(const[s,t]of[[58,-545],[84,-545],[84,-575],[28,-60],[-29,-62],[31,-150],[-31,-168]])tree('cypress',...spot(s,t),.9+r()*.3,.4);
  // trees beside the roads: rows of cypress near the town and the villages, odd ones elsewhere
  for(const q of ROADS){if(!q.id.endsWith('-usa'))continue;const L=length(q.id);for(const side of[-1,1])for(let d=20+r()*20;d<L-20;){const p=down(q.id,d),wires=POLES.some(l=>l[0]+'-usa'===q.id&&l[1]===side),o=side*(q.w/2+(wires?9.5:4.6)+r()*3.5),x=p.x-p.v*o,z=p.z+p.u*o,row=noise(d*.012+side*9,q.w+L*.01)>.56;tree(row?'cypress':['acacia','olive','pine','bare'][r()*3.4|0],x,z,.85+r()*.45,.45);d+=row?6+r()*3:22+r()*45}}
  // gardens: fruit trees and a cypress or two behind the houses
  for(const v of VILLAGES)for(let i=0,k=0;i<260&&k<26;i++){const e=r()*TAU,d=8+r()*52;k+=tree(['olive','olive','cypress','acacia'][r()*4|0],v.x+Math.cos(e)*d,v.z+Math.sin(e)*d,.62+r()*.45,.6)}
  // two woods of mixed trees, away from the roads
  for(const[s0,t0,R0,n]of[[655,-690,95,120],[170,-420,38,16],[-175,-600,60,60],[-640,-660,90,90]])for(let i=0,k=0;i<n*8&&k<n;i++){const e=r()*TAU,d=Math.sqrt(r())*R0,[x,z]=spot(s0+Math.cos(e)*d,t0+Math.sin(e)*d);if(thick(x,z,.03,12)>.36)k+=tree(['acacia','pine','olive','acacia','bare'][r()*5|0],x,z,.75+r()*.6,.6)}
  // willow scrub and trees in the lee of the river banks
  for(let i=0,k=0;i<3000&&k<120;i++){const s=(r()*2-1)*1000,[x,z]=spot(s,riverAt(s)-RIVER.top-3-r()*22);if(thick(x,z,.02,9)>.48)k+=tree(r()<.7?'acacia':'olive',x,z,.7+r()*.5)}
  // copses on the open land, and single trees
  for(let i=0,k=0;i<1400&&k<95;i++){const[x,z]=any();if(!free(x,z,9)||country(x,z).farm>.2||country(x,z).rock>.3)continue;k++;const kind=['pine','acacia','olive','pine'][r()*4|0],n=5+r()*9|0;for(let a=0,q=0;q<n&&a<40;a++){const e=r()*TAU,d=2+r()**.7*(6+n*1.6);q+=tree(r()<.82?kind:'bare',x+Math.cos(e)*d,z+Math.sin(e)*d,.72+r()*.52)}}
  for(let i=0,k=0;i<4000&&k<280;i++){const[x,z]=any(),c=country(x,z);if(c.farm>.2)continue;k+=tree(c.rock>.4?(r()<.6?'bare':'acacia'):['acacia','olive','pine','bare'][r()*3.5|0],x,z)}
  // bushes: thick along the river's banks, in drifts elsewhere
  const bush=(x,z,k=r())=>{if(ahead(x,z)>0||!free(x,z,1)||steep(x,z,2)>.9||pool(x,z)>.05)return 0;const n=k<.42?'mastic':k<.68?'greywillow':'broom';both(n,x,z,(n==='mastic'?.5:.55)+r()*.6,tone([1,1,1],.4,.28),.75+r()*.4,.05);return 1};
  for(let i=0,k=0;i<9000&&k<620;i++){const s=(r()*2-1)*1250,t=riverAt(s)-(r()<.75?RIVER.top+1+r()*r()*16:r()*RIVER.floor);const[x,z]=spot(s,t);if(thick(x,z,.02,9)>.42)k+=bush(x,z,.35+r()*.5)}
  for(let i=0,k=0;i<40000&&k<1700;i++){const[x,z]=any(),c=country(x,z);if(c.farm>.3||c.rock>.3&&r()<.6)continue;if(r()<ss(.5,.7,thick(x,z,.018,31)))k+=bush(x,z,thick(x,z,.02,77)*1.5-.25+(r()-.5)*.4)}
  // weeds: by walls and roads
  for(let i=0,k=0;i<60000&&k<3400;i++){const a=r()<.45,[x,z]=a?[spot((r()*2-1)*75,(r()*2-1)*190),(v=>[v.x+(r()*2-1)*60,v.z+(r()*2-1)*60])(VILLAGES[r()*VILLAGES.length|0])][r()*2|0]:any(),g=roadGap(x,z);if(g<.4||plotGap(x,z)<.02||propGap(x,z)<0||!a&&g>7&&r()>.05)continue;k++;const q=r(),n=q<.3?'weed0':q<.5?'weed1':q<.72?'weed2':'weed3',s=.6+r()*.75;L[n].push({x,y:height(x,z)-.015,z,r:r()*TAU,s,h:s*(.75+r()*.5),rx:0,rz:0,c:tone([1.12,1.04,.88],.42,.3)})}
  for(const n in L)L[n]=L[n].filter(t=>siteGap(t.x,t.z)>(n in crown?1.5:0)); // taken out at the end, so the rest of the map stays as it was
  // phones get fewer bushes and weeds. Trees stand in the way of vehicles, so everybody has the same ones
  if(low)for(const n in L)if(!(n in crown)){const k=n.startsWith('weed')?3:4;L[n]=L[n].filter((t,i)=>(i>>1)*7%10<k)}
  return L}
// the kinds that are trees, in the order grid.js lists their trunks
export const TREES=['olive','acacia','pine','cypress','bare','snag'];

function grassAt(x,z){if(siteGap(x,z)<-1.5)return 0;const c=cover(x,z),k=country(x,z);if(k.farm>.5&&field(x,z).crop===1&&field(x,z).edge>2||pool(x,z)>.2)return 0;if(plotGap(x,z)<.1||propGap(x,z)<0)return 0;return(ss(.34,.62,thick(x,z,.075,5))*.92+.05)*(1-c.road)*(1-c.town*.85)*(1-c.rubble*.7)*(1-c.river*.85)*(1-k.rock*.75)}
export const add=ctx=>P.add({...ctx,grow:{layout,grassAt,height,SIZE,dry:-99,track:(x,z)=>roadGap(x,z)<0}});
