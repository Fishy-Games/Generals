// Signs drawn flat over the picture: supply caches and oil wells, the two bases and the three routes between them
import {ROUTES,BASES,SITES,stand} from './land.js';
import {place} from '../signs.js';
const LINE=['#ffd98a','#9fd4e8','#e3b1e0'];
export function marks(cv){const sheet=document.createElement('canvas'),g=sheet.getContext('2d');sheet.id='marks';sheet.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none';cv.after(sheet);let last='';
  // points along each route, close enough together to follow the ground
  const paths=ROUTES.map(r=>r.points.flatMap((b,i)=>{if(!i)return[b];const a=r.points[i-1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/14);return Array.from({length:n},(_,k)=>[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n])}).map(([x,z])=>[x,stand(x,z)+1,z]));
  return(C,v,p,{routes,plan})=>{const w=innerWidth,h=innerHeight,r=Math.min(2,devicePixelRatio||1),key=[...C.matrixWorld.elements.map(e=>e.toFixed(4)),C.fov.toFixed(2),w,h,r,routes].join();if(key===last)return;last=key;
    if(sheet.width!==Math.round(w*r)||sheet.height!==Math.round(h*r)){sheet.width=Math.round(w*r);sheet.height=Math.round(h*r)}g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);const on=(x,y,z)=>{p.set(x,y,z).project(C);return p.z<1&&p.z>-1?[(p.x*.5+.5)*w,(.5-p.y*.5)*h]:null};
    const say=(s,x,y,size=16)=>{g.font=`600 ${size}px "Barlow Condensed","Arial Narrow",sans-serif`;g.textAlign='center';g.lineWidth=3.5;g.strokeStyle='#14110de0';g.strokeText(s,x,y);g.fillStyle='#fff';g.fillText(s,x,y)};
    if(routes&&v.zoom<.28)paths.forEach((P,i)=>{for(const[c,l]of[['#14110dcc',6],[LINE[i],3]]){g.beginPath();let pen=0;for(const q of P){const o=on(...q);if(!o||Math.abs(o[0]-w/2)>w*2||Math.abs(o[1]-h/2)>h*2){pen=0;continue}g[pen?'lineTo':'moveTo'](o[0],o[1]);pen=1}g.lineWidth=l;g.strokeStyle=c;g.setLineDash(i?[12,7]:[]);g.stroke()}g.setLineDash([]);const m=P[P.length*.5|0],o=on(...m);if(o)say(ROUTES[i].name,o[0],o[1]-12,17)});
    if(v.zoom<.6)for(const s of SITES){const o=on(s.x,stand(s.x,s.z)+9,s.z);if(o)place(g,s.kind,o[0],o[1],plan?.9:1.1,-1)}
    if(plan)for(const b of BASES){const o=on(b.x,stand(b.x,b.z)+30,b.z);if(o)say(b.name,o[0],o[1]-22,19)}}}
