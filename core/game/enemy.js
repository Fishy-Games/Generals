// The computer player. It sees only what its own units see, pays for everything, and gives the same kinds of orders as a person.
import {SPECS,spec,LEVELS,UPGRADES,MOST} from './rules.js';
import {order,alive,visible} from './match.js';
import {fits,at,done,count,lacks} from './base.js';
import {has,full} from './ammo.js';
import {room} from './cabin.js';
import {based,slots} from './planes.js';
import {worn} from './repair.js';
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function makeEnemy(m,side,level='normal'){const L=LEVELS[level],S=m.sides[side],home=m.units.find(u=>u.side===side&&u.type==='centre'),goal=m.units.find(u=>u.side!==side&&u.type==='centre'),sent=new Set(),groups=[],spot={x:home.x,z:home.z,turn:home.turn},there={x:goal.x,z:goal.z};let next=L.first,guard=0,wave=0,made=0,tried={};
  const give=o=>order(m,side,o),send=(us,to)=>us.length&&give({kind:'advance',ids:us.map(u=>u.id),x:to.x,z:to.z});
  // where an attack gathers: on its own side, short of the river. Each attack may take another way across
  const ways=[0,.42,-.42],rally=k=>{const a=ways[k%3],x=spot.x*.3,z=spot.z*.3;return{x:x+-z*a*2.2,z:z+x*a*2.2}};
  // looks for open ground, starting next to what the building should be near
  const place=(type,to,least)=>{let best=null,b=1e9;for(let r=least;r<least+(type==='airfield'?150:95);r+=9)for(let i=0;i<20;i++){const a=i/20*Math.PI*2,x=to.x+Math.cos(a)*r,z=to.z+Math.sin(a)*r,turn=type==='airfield'?spot.turn+(i%4)*Math.PI/2:spot.turn+(type==='supply'?Math.round(((Math.atan2(-(to.z-z),to.x-x)-spot.turn)/(Math.PI/4)))*Math.PI/4:0);
      const[fx,fz]=at({x,z,turn},22,0),score=r+Math.hypot(fx-to.x,fz-to.z)*.3+(type==='supply'?far({x,z},spot)*.25:Math.abs(far({x,z},spot)-70)*.3);if(score<b&&!fits(m,side,type,x,z,turn)){b=score;best={x,z,turn}}}return best};
  return function think(){if(m.over||m.tick%5)return;const mine=m.units.filter(u=>u.side===side&&alive(u)),army=mine.filter(u=>spec(u).weapons.length&&!spec(u).plane&&!u.in),seen=m.units.filter(u=>u.side!==side&&alive(u)&&visible(m,u,side)),foes=seen.filter(u=>spec(u).weapons.length);
    if(m.tick%20===0){ride(mine,foes,seen);sky(mine,seen)}if(m.tick%20===0)fight(mine,army,seen,foes);if(m.tick%Math.round(L.think*10)===0)grow(mine,army,foes)};

  // squads ride to the front in the carriers that go there, and get out when the enemy is near
  function ride(mine,foes,seen){for(const v of mine){if(v.goTo&&v.order.kind==='idle'&&v.door===0&&(v.riders.length||m.t-v.taxi>45)){give({kind:'advance',ids:[v.id],x:v.goTo.x,z:v.goTo.z});v.goTo=null}if(v.riders?.length&&!v.letOut&&(m.t-v.hurt<3||seen.some(f=>far(f,v)<230)))give({kind:'unload',ids:[v.id]})}}
  function board(us,to){const cars=us.filter(u=>spec(u).seats&&room(m,u)>4),feet=us.filter(u=>u.type==='squad');for(let i=0;i<Math.min(cars.length,feet.length);i++)if(far(cars[i],feet[i])<250){give({kind:'load',ids:[feet[i].id,cars[i].id]});cars[i].taxi=m.t;cars[i].goTo=to}}
  // planes: jets watch over the base, or go for an aircraft that was seen. The giant goes for the nearest building it knows
  function sky(mine,seen){for(const u of mine){if(!spec(u).plane||u.back)continue;const calm=['idle','hold'].includes(u.order.kind);if(u.type==='jet'){const t=seen.filter(t=>spec(t).move==='air'&&!t.in).sort((a,b)=>far(a,spot)-far(b,spot))[0];if(t&&u.order.kind!=='attack')give({kind:'attack',ids:[u.id],target:t.id});else if(!t&&calm&&u.phase!=='rearm')give({kind:'circle',ids:[u.id],x:spot.x*.8,z:spot.z*.8,r:260})}
      else if(calm&&u.phase!=='rearm'){const t=seen.filter(t=>spec(t).house||spec(t).move==='vehicle').sort((a,b)=>far(a,spot)-far(b,spot))[0];if(t)give({kind:'attack',ids:[u.id],target:t.id})}}}

  function fight(mine,army,seen,foes){const here=u=>mine.some(h=>spec(h).house&&far(u,h)<190),near=foes.filter(here);
    // a unit whose main weapon is empty goes to get more, unless it is in a fight
    const dry=army.filter(u=>spec(u).move!=='air'&&!has(u,0)&&!u.target&&!full(u)&&['idle','advance','hold'].includes(u.order.kind));if(dry.length)give({kind:'rearm',ids:dry.map(u=>u.id)});// what is badly damaged and not too far away goes to the repair bay
    const shop=mine.some(h=>h.type==='repair'&&done(h))&&S.money>60,line=mine.filter(u=>u.order.kind==='mend').length,weak=shop&&line<4?army.filter(u=>worn(u)&&!u.target&&!dry.includes(u)&&['idle','advance','hold'].includes(u.order.kind)&&(u.health<spec(u).health*.5?far(u,spot)<500:u.health<spec(u).health*.85&&far(u,spot)<250)).slice(0,4-line):[];if(weak.length)give({kind:'mend',ids:weak.map(u=>u.id)});const away=u=>['rearm','mend'].includes(u.order.kind)||dry.includes(u)||weak.includes(u);
    // someone is at the gates: everyone at home turns out
    if(near.length&&m.t>guard){guard=m.t+12;send(army.filter(u=>!sent.has(u.id)&&!u.target&&u.order.kind!=='capture'&&!away(u)),near[0])}
    const houses=seen.filter(u=>spec(u).house),aim=houses.length?houses:[there];
    for(const g of groups){const us=army.filter(u=>g.ids.has(u.id));if(!us.length){g.done=true;continue}
      // wait until most have gathered. Soldiers set off first and helicopters last, so they arrive together
      if(!g.go){const near=us.filter(u=>far(u,g.at)<110);if(m.t-g.t<25||near.length<us.length*.85&&m.t-g.t<260)continue;g.go=m.t}
      const late={soldier:0,vehicle:g.foot?60:0,air:g.foot?85:14},free=us.filter(u=>u.order.kind==='idle'&&!u.target&&!away(u)&&!(u.taxi&&m.t-u.taxi<45&&!u.riders?.length)&&m.t-g.go>=late[spec(u).move]);if(free.length){const c=free[0],by=(l,d)=>l.filter(t=>far(t,c)<d).sort((a,b)=>far(a,c)-far(b,c)||a.id-b.id)[0];send(free,by(foes,420)||aim.slice().sort((a,b)=>far(a,c)-far(b,c))[0])}}
    for(let i=groups.length;i--;)if(groups[i].done)groups.splice(i,1);
    if(m.t<next)return;const rest=army.filter(u=>!sent.has(u.id)&&u.order.kind!=='capture'&&!away(u)),size=Math.min(40,L.send[0]+wave*L.send[1]),late=level==='hard'&&m.t>1320;if(rest.length<(late?8:size)&&m.t<next+L.gap*(level==='hard'?4:1.5))return;
    // a few stay at home. Late in a battle Hard sends everyone it has, in smaller groups, instead of waiting for a big one
    const stay=wave&&level!=='easy'&&!late?2:0,go=rest.sort((a,b)=>far(a,there)-far(b,there)||a.id-b.id).slice(0,Math.max(1,rest.length-stay));if(!go.length||rest.length<4)return;next=m.t+L.gap;for(const u of go)sent.add(u.id);const to=rally(wave++);groups.push({ids:new Set(go.map(u=>u.id)),at:to,t:m.t,foot:go.some(u=>spec(u).move==='soldier')});send(go,to);board(go,to)}

  function grow(mine,army,foes){const of=t=>mine.filter(u=>u.type===t),up=t=>of(t).filter(done),n=t=>of(t).length,coming=t=>mine.reduce((k,h)=>k+(h.queue||[]).filter(q=>q===t).length,0),train=(h,type)=>h&&h.queue.length<2&&give({kind:'train',from:h.id,type}),idle=u=>u.order.kind==='idle';
    const left=s=>s.kind==='cache'&&s.left>900,caches=m.sites.filter(left).sort((a,b)=>far(a,spot)-far(b,spot)),served=s=>of('supply').some(h=>far(h,s)<130),fresh=caches.find(s=>!served(s)&&!foes.some(f=>far(f,s)<200)),working=caches.filter(served),trucks=of('truck');
    // what to put up next, most needed first
    let want=null;const use=SPECS[side].centre.power;if(!n('centre'))want=['centre',spot,0];else if(!n('supply'))want=['supply',caches[0],26];else if(!n('barracks'))want=['barracks',spot,30];else if(!n('power'))want=['power',spot,30];else if(!n('factory'))want=['factory',spot,34];
    else if(S.made-S.used<3&&up('power').length===n('power'))want=['power',spot,30];else if(!n('repair')&&m.t>600&&level!=='easy'&&army.filter(u=>spec(u).move==='vehicle').length>2)want=['repair',spot,34];else if(fresh&&(!working.length||working.every(s=>s.left<9000)||n('supply')<L.centres&&m.t>200))want=['supply',fresh,26];else if(!n('heliport')&&m.t>300&&level!=='easy')want=['heliport',spot,46];else if(n('factory')<L.factories&&trucks.length>3)want=['factory',spot,34];else if(level!=='easy'&&!n('airfield')&&m.t>660&&n('heliport')&&S.oil>SPECS[side].jet.oil*1.4&&S.money>3000)want=['airfield',spot,90];else if(S.money>4000&&n('barracks')<2)want=['barracks',spot,30];
    const building=mine.some(h=>spec(h).house&&!done(h)),team=of('engineer');if(building&&S.money<2500)want=null;
    if(want&&want[1]&&team.length&&!(tried[want[0]]>m.t)){const[type,to,least]=want;if(!lacks(m,side,type)){const p=place(type,to,least);tried[type]=m.t+(p?2:30);if(p)give({kind:'build',type,...p})}}
    const keep=(want&&!building?SPECS[side][want[0]].cost:0)+(up('barracks').length&&!S.has.has('flags')&&!coming('flags')?UPGRADES.flags.cost:0),spare=S.money-keep-L.spare,centre=up('centre')[0];
    if(team.length+coming('engineer')<(level==='easy'||m.t<60?1:2)&&(S.money>=500))train(centre,'engineer');
    // mend what is damaged once it is quiet
    const hurt=mine.find(h=>spec(h).house&&h.health<spec(h).health*(done(h)?.7:0));for(const u of team)if(idle(u)){if(hurt&&!foes.some(f=>far(f,hurt)<200))give({kind:'work',target:hurt.id,ids:[u.id]});else if(far(u,spot)>160&&!building)give({kind:'move',ids:[u.id],x:spot.x+30,z:spot.z+10})}
    // without trucks there is no more money. Then a truck comes before any soldier, even if a building has to be sold for it
    const close=foes.some(f=>far(f,spot)<220),poor=caches.length>0&&up('supply').length>0&&trucks.length+coming('truck')<2&&!close,fare=SPECS[side].truck.cost;
    if(poor&&!trucks.length&&!coming('truck')&&S.money<fare){const extra=up('heliport')[0]||up('factory')[1]||up('barracks')[1]||(up('supply').length>1&&up('supply').sort((a,b)=>far(b,spot)-far(a,spot))[0])||up('factory')[0];if(extra)give({kind:'sell',from:extra.id});return}
    // trucks, spread over the supply centres
    if(working.length&&trucks.length+coming('truck')<L.trucks*Math.min(up('supply').length,working.length)&&S.money>=500)train(up('supply').sort((a,b)=>a.queue.length-b.queue.length)[0],'truck');
    for(const u of trucks)if(idle(u)&&working.length){const s=working.slice().sort((a,b)=>trucks.filter(t=>m.sites[t.order.site]===a).length-trucks.filter(t=>m.sites[t.order.site]===b).length||far(a,spot)-far(b,spot))[0];give({kind:'gather',ids:[u.id],site:s.i})}
    // oil. Tanks and helicopters can't be made without it, so the upgrade and one rifle squad come before the war factory
    const camp=up('barracks').sort((a,b)=>a.queue.length-b.queue.length)[0];if(camp&&!S.has.has('flags')&&!coming('flags')){if(!lacks(m,side,'flags'))give({kind:'train',from:camp.id,type:'flags'});return}
    if(camp&&!m.sites.some(s=>s.side===side)&&!n('squad')&&!coming('squad')&&!lacks(m,side,'squad')){train(camp,'squad');return}
    if(S.has.has('flags')){const wells=m.sites.filter(s=>s.kind==='well').sort((a,b)=>far(a,spot)-far(b,spot)).slice(0,L.wells+1);for(const s of wells){if(s.flag[side]===side||army.some(u=>u.order.kind==='capture'&&u.order.site===s.i)||tried['well'+s.i]>m.t)continue;const u=army.filter(u=>u.type==='squad'&&idle(u)&&!sent.has(u.id)).sort((a,b)=>far(a,s)-far(b,s))[0];if(u){tried['well'+s.i]=m.t+150;give({kind:'capture',ids:[u.id],site:s.i})}break}}
    if(poor&&S.money<fare*3)return;
    // the army: mostly tanks, with a share of everything else
    if(count(m,side)>=MOST-4||army.length>=L.army||spare<300&&!foes.some(f=>far(f,spot)<220))return;let oil=S.oil,money=Math.max(spare,foes.some(f=>far(f,spot)<220)?S.money:0);const buy=(h,type)=>{const T=SPECS[side][type],drops=T.oil||0;if(h&&h.queue.length<2&&money>=T.cost&&oil>=drops){money-=T.cost;oil-=drops;give({kind:'train',from:h.id,type});made++}};
    const air=foes.some(f=>f.type==='heli'),share=t=>n(t)+coming(t),fly=up('heliport').length>0&&share('heli')<Math.min(4,army.length/7);
    // planes come out of oil it can spare: tanks win the battle
    for(const h of up('airfield')){if(oil<SPECS[side].jet.oil*1.4)break;if(based(m,h).filter(u=>u.type==='jet').length+h.queue.filter(q=>q==='jet').length<Math.min(2,slots(h,'jet').length))buy(h,'jet');else if(level==='hard'&&h.size<4&&!h.queue.length&&money>9000){give({kind:'train',from:h.id,type:'grow'});money-=2500}else if(slots(h,'giant').length&&!based(m,h).some(u=>u.type==='giant')&&!h.queue.includes('giant'))buy(h,'giant')}
    // helicopters take a lot of oil: when one is due, the war factories leave it alone. Short of oil, it trains more soldiers
    if(!fly)for(const h of up('factory'))buy(h,(air?share('air')<3:share('air')<Math.floor(army.length/12))?'air':share('carrier')*2<share('tank')?'carrier':'tank');for(const h of up('heliport'))if(fly&&share('heli')<4)buy(h,'heli');for(const h of up('barracks'))if(share('squad')+share('rocket')<(up('factory').length?L.army*(S.oil<400?.5:.4):5))buy(h,share('rocket')*2<share('squad')?'rocket':'squad')}}
