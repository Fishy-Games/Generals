// The computer player. It sees only what its own units see, and gives the same kinds of orders as a person.
import {TYPES,LEVELS} from './rules.js';
import {order,alive,visible} from './match.js';
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function makeEnemy(m,side,level='normal'){const L=LEVELS[level],home=m.units.find(u=>u.side===side&&TYPES[u.type].house),goal=m.units.find(u=>u.side!==side&&TYPES[u.type].house),sent=new Set(),groups=[];let next=L.wait,guard=0,wave=0;
  // where an attack gathers: on its own side, short of the river. Each attack may take another way across
  const ways=[0,.42,-.42],rally=k=>{const a=ways[k%3],x=home.x*.3,z=home.z*.3;return{x:x+-z*a*2.2,z:z+x*a*2.2}};
  const send=(us,to)=>us.length&&order(m,side,{kind:'advance',ids:us.map(u=>u.id),x:to.x,z:to.z});
  return function think(){if(m.tick%20||m.over)return;const mine=m.units.filter(u=>u.side===side&&alive(u)&&TYPES[u.type].move),seen=m.units.filter(u=>u.side!==side&&alive(u)&&TYPES[u.type].move&&visible(m,u,side));
    // someone is at the gates: everyone at home turns out
    const near=seen.filter(t=>far(t,home)<330);if(near.length&&m.t>guard){guard=m.t+12;send(mine.filter(u=>!sent.has(u.id)&&!u.target),near[0])}
    for(const g of groups){const us=mine.filter(u=>g.ids.has(u.id));if(!us.length){g.done=true;continue}
      // wait until most have gathered. Soldiers set off first and helicopters last, so they arrive together
      if(!g.go){const fast=us.filter(u=>TYPES[u.type].move!=='soldier'),here=fast.filter(u=>far(u,g.at)<85);if(m.t-g.t<25||here.length<fast.length*.8&&m.t-g.t<110)continue;g.go=m.t}
      for(const u of us)if(u.order.kind==='idle'&&!u.target&&(u.type!=='heli'||m.t-g.go>14))(g.move||=[]).push(u);if(g.move){const c=g.move[0],to=seen.filter(t=>far(t,c)<420).sort((a,b)=>far(a,c)-far(b,c)||a.id-b.id)[0]||goal;send(g.move,to);g.move=null}}
    for(let i=groups.length;i--;)if(groups[i].done)groups.splice(i,1);
    if(m.t<next)return;next=m.t+L.gap;const rest=mine.filter(u=>!sent.has(u.id)),last=mine.length<9||wave>4,go=[];
    for(const type of['tank','carrier','rocket','squad','heli','air']){const g=rest.filter(u=>u.type===type).sort((a,b)=>far(a,goal)-far(b,goal)||a.id-b.id);go.push(...g.slice(0,last?99:Math.ceil(g.length*L.share)))}
    if(!go.length)return;for(const u of go)sent.add(u.id);const at=rally(wave++);groups.push({ids:new Set(go.map(u=>u.id)),at,t:m.t});
    send(go.filter(u=>TYPES[u.type].move!=='soldier'),at);send(go.filter(u=>TYPES[u.type].move==='soldier'),goal)}}
