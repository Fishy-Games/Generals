// Pieces made for the machine gun nests that other buildings can use too: curved sandbag walls, a firing table, heavy machine gun
// ammunition, spent cases, duckboards. Same rules as core/base.js: each one draws into a Builder in metres, at human scale.
import {MAT} from './parts.js';
import * as K from './base.js';
const {fitting:DARK,steel:STEEL,brass:BRASS,tailLight:RED,canvas:CANV,strap:STRAP,olive:OLV}=MAT,{PI,cos,sin,floor,max,min}=Math,{shade,mix}=K;
export const COPPER=mix(BRASS,RED,.30,{r:.38,m:.85}),CASE=shade(BRASS,1.25),TIMBER=shade(CANV,.66);

// curved wall of sandbags round the origin, from angle a0 to a1 (0 is forward, +90 degrees is the right side), rows high.
// lean: how much each row steps inwards. step: how much shorter each row is at both ends, so the ends look stacked
export function bagRing(b,{R=2,a0=-2,a1=2,rows=8,y=0,mat=K.SANDBAG,seed=1,seg=9,lean=.012,step=.03,across=false}={}){const D=K.dice(seed*617);
  for(let r=0;r<rows;r++){const q=R-r*lean,A=a0+step*r,B=a1-step*r,w=(across?.33:.46)/q,n=max(1,floor((B-A)/w)),g=(B-A)/n;
    for(let i=0;i<n-(r%2);i++){const a=A+(i+(r%2?1:.5))*g,j=()=>D()-.5;b.at(cos(a)*q+j()*.02,y+.075+r*.128,sin(a)*q+j()*.02,j()*.09,-(a+(across?0:PI/2))+j()*.12,j()*.08);b.bag(0,0,0,.50,.175,.31,shade(mat,.82+D()*.34),r*7+i*3+seed,r===rows-1&&rows!==7?seg+5:seg);b.pop()}}
  return b}
// table a tripod stands on: earth held by sandbags, with planks on top. x0..x1, half width w, top at height h above y
export function firingTable(b,x0,x1,w,y,h,{mat=K.SANDBAG,wood=TIMBER,seed=1}={}){const rows=floor((h-.05)/.128),e=.17;
  K.sandbags(b,[[x0+e,-w+e],[x1-e,-w+e]],rows,{y,mat,seed});K.sandbags(b,[[x0+e,w-e],[x1-e,w-e]],rows,{y,mat,seed:seed+1});K.sandbags(b,[[x0+e,-w+.12],[x0+e,w-.12]],rows,{y,mat,seed:seed+2});K.sandbags(b,[[x1-e,-w+.12],[x1-e,w-.12]],rows,{y,mat,seed:seed+3});
  b.box((x0+x1)/2,y+(h-.05)/2,0,x1-x0-.40,h-.05,w*2-.40,.01,K.EARTH);const n=Math.round((x1-x0)/.19);
  for(let i=0;i<n;i++)b.box(x0+(i+.5)*(x1-x0)/n,y+h-.022,((i*7)%3-1)*.012,(x1-x0)/n-.010,.044,w*2+.02,.007,shade(wood,.84+((i*5)%7)*.055));return b}
// slatted wooden walkway along x
export function duckboard(b,L,w,wood=TIMBER){for(const s of[-1,1])b.box(0,.02,s*w*.36,L,.04,.07,.006,shade(wood,.7));const n=Math.round(L/.13);for(let i=0;i<n;i++)b.box(-L/2+(i+.5)*L/n,.05,0,L/n-.035,.022,w,.005,shade(wood,.82+((i*3)%5)*.07));return b}
// one 12.7 mm round along +x, its base at the origin. L: length of the case. Whole round is about 0.14 m
export function round127(b,{L=.099,seg=7,empty=false}={}){const m=CASE;b.lathe([[0,0],[0,.0102],[.004,.0102],[.006,.0088],[.009,.0100],[L*.74,.0094],[L*.86,.0072],[L,.0072],...(empty?[[L,.0058],[L*.8,.0055],[L*.8,0]]:[])],seg,m);
  if(!empty)b.lathe([[L,.0066],[L+.014,.0065],[L+.030,.0046],[L+.041,.0014],[L+.042,0]],seg,COPPER);return b}
// belt of rounds. path: points [y,z] the belt runs along, x: where the case bases are. The rounds lie along x
export function belt(b,path,x,{L=.099,pitch=.0245}={}){let t=0;for(let i=1;i<path.length;i++){const a=path[i-1],c=path[i],d=Math.hypot(c[0]-a[0],c[1]-a[1]);while(t<=d){const k=t/d;b.at(x,a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k);round127(b,{L});b.at(L*.30,0,0).cyl(0,L*.13,.0122,STEEL,7,.001).cyl(L*.24,L*.36,.0118,STEEL,7,.001).pop();b.pop();t+=pitch}t-=d}return b}
// smooth line of points for a belt that hangs between two ends
export const hang=(a,c,sag,n=14,out=0)=>[...Array(n+1).keys()].map(i=>{const t=i/n,k=4*t*(1-t);return[a[0]+(c[0]-a[0])*t-sag*k,a[1]+(c[1]-a[1])*t+out*k]});
// spent cases lying about on a level patch
export function cases(b,x,y,z,rx,rz,n,{seed=1,L=.099}={}){const D=K.dice(seed*271);for(let i=0;i<n;i++){const u=D()*2*PI,k=D()**.7,a=D()*2*PI;b.at(x+cos(u)*k*rx,y+.0102+(k<.4&&D()<.5?.018:0),z+sin(u)*k*rz,0,a,(D()-.5)*.10);round127(b,{L,empty:true,seg:6});b.pop()}return b}
// steel ammunition can standing on y=0, long side on x, with its lid latch and handle
export function ammoCan(b,mat,{w=.28,h=.185,d=.152,open=false}={}){const k=shade(mat,.80);b.box(0,h*.46,0,w,h*.92,d,.008,mat);for(const q of[.12,.80])b.box(0,h*q,0,w+.006,.010,d+.006,.003,k);for(const s of[-1,1])b.box(0,h*.46,s*(d/2+.001),w*.80,h*.46,.005,.003,k);
  if(open){b.box(0,h*.915,0,w-.02,.004,d-.02,.001,MAT.hole);b.at(-w/2-.004,h*.93,0,0,0,.35).box(-.008,h*.36,0,.018,h*.95,d+.004,.005,mat).pop()}
  else{b.box(0,h*.95,0,w+.008,.024,d+.008,.007,mat);b.tube([[-w*.24,h,0],[-w*.22,h+.022,0],[w*.22,h+.022,0],[w*.24,h,0]],.005,DARK,5,10);b.box(w/2+.008,h*.80,0,.012,h*.40,.05,.004,DARK)}return b}
// folding spade stuck in a bag or the ground: blade down at the origin
export function spade(b){b.box(0,.05,0,.17,.24,.010,.004,STEEL);b.bar([0,.14,.005],[0,.86,.005],.015,TIMBER,8);b.bar([-.06,.87,.005],[.06,.87,.005],.014,DARK,7);return b}
