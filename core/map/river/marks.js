// Signs drawn flat over the picture: where the money is, and the three routes. Shape tells the kind as well as colour does
import {ROUTES,BASES,stand} from './land.js';
import {WORTH,DERRICK} from './economy.js';
const NAME={home:'Base supplies',near:'Near supplies',middle:'River supplies',far:'Far supplies',oil:'Oil derrick'},LINE=['#ffd98a','#9fd4e8','#e3b1e0'];
export function marks(cv){const sheet=document.createElement('canvas'),g=sheet.getContext('2d');sheet.id='marks';sheet.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none';cv.after(sheet);let last='';
  // points along each route, close enough together to follow the ground
  const paths=ROUTES.map(r=>r.points.flatMap((b,i)=>{if(!i)return[b];const a=r.points[i-1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/14);return Array.from({length:n},(_,k)=>[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n])}).map(([x,z])=>[x,stand(x,z)+1,z]));
  return(C,v,p,{money,routes,sites,plan})=>{const w=innerWidth,h=innerHeight,r=Math.min(2,devicePixelRatio||1),key=[...C.matrixWorld.elements.map(e=>e.toFixed(4)),C.fov.toFixed(2),w,h,r,money,routes,sites?.map(s=>s.key)].join();if(key===last)return;last=key;
    if(sheet.width!==Math.round(w*r)||sheet.height!==Math.round(h*r)){sheet.width=Math.round(w*r);sheet.height=Math.round(h*r)}g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);const on=(x,y,z)=>{p.set(x,y,z).project(C);return p.z<1&&p.z>-1?[(p.x*.5+.5)*w,(.5-p.y*.5)*h]:null};
    const say=(s,x,y,size=16)=>{g.font=`600 ${size}px "Barlow Condensed","Arial Narrow",sans-serif`;g.textAlign='center';g.lineWidth=3.5;g.strokeStyle='#14110de0';g.strokeText(s,x,y);g.fillStyle='#fff';g.fillText(s,x,y)};
    if(routes&&v.zoom<.58)paths.forEach((P,i)=>{for(const[c,l]of[['#14110dcc',6],[LINE[i],3]]){g.beginPath();let pen=0;for(const q of P){const o=on(...q);if(!o||Math.abs(o[0]-w/2)>w*2||Math.abs(o[1]-h/2)>h*2){pen=0;continue}g[pen?'lineTo':'moveTo'](o[0],o[1]);pen=1}g.lineWidth=l;g.strokeStyle=c;g.setLineDash(i?[12,7]:[]);g.stroke()}g.setLineDash([]);const m=P[P.length*.5|0],o=on(...m);if(o)say(ROUTES[i].name,o[0],o[1]-12,17)});
    if(plan)for(const b of BASES){const o=on(b.x,stand(b.x,b.z)+30,b.z);if(o)say(b.name,o[0],o[1]-22,19)}
    if(money&&sites)for(const s of sites){const o=on(s.x,s.y+(s.kind==='oil'?11:8),s.z);if(!o||o[0]<-40||o[0]>w+40||o[1]<-40||o[1]>h+40)continue;const[x,y]=o,oil=s.kind==='oil',e=C.matrixWorld.elements,off=plan?0:Math.hypot(s.x-e[12],s.z-e[14]);if(off>900)continue;
      g.lineWidth=2;g.strokeStyle='#14110d';g.fillStyle=oil?'#2b2723':'#e2ad3f';g.beginPath();
      if(oil){g.moveTo(x,y-14);g.bezierCurveTo(x+4,y-6,x+10,y-1,x+9,y+4);g.arc(x,y+4,9,0,Math.PI);g.bezierCurveTo(x-10,y-1,x-4,y-6,x,y-14);g.fill();g.stroke();g.lineWidth=1.2;g.strokeStyle='#fff';g.stroke()}
      else{g.rect(x-10,y-9,20,18);g.fill();g.stroke();g.beginPath();g.moveTo(x-10,y-3);g.lineTo(x+10,y-3);g.moveTo(x-3,y-9);g.lineTo(x-3,y-3);g.moveTo(x+3,y-9);g.lineTo(x+3,y-3);g.lineWidth=1.6;g.stroke()}
      if(plan?w>900:off<380)say(plan?(oil?'$'+DERRICK.again+' a time':'$'+s.worth.toLocaleString('en')):NAME[s.kind]+(oil?`, $${DERRICK.again} a time`:`, $${WORTH[s.kind].toLocaleString('en')} (proposed)`),x,y+27,plan?14:16)}}}
