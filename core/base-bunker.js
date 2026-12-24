// Pieces made for the bunkers that other small field works can use: firing slits you can shoot through, cast walls with slits in them,
// floor boards, benches, ammunition tins, a field radio, vent caps. Metres. Wall pieces use the frame of onWall() in base.js.
import {MAT} from './parts.js';
import * as K from './base.js';
const {fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,strap:STRAP,headLight:WHT,brass:BRASS,olive:OLV,canvas:CANV}=MAT,{PI,cos,sin}=Math,{shade,LAMP}=K;

// cast block with a firing slit right through it. Outer face on z=0, inner face on z=-t. The slit is wide outside (wo) and narrow inside (wi)
// out and inn: [lowest, highest] point of the slit on the outer and the inner face
export function slitBlock(b,{W=1.9,y0,y1,wo=1.5,wi=.8,out,inn,t=1,mat}){const h=W/2-.004;
  const row=x=>[[x,y0,0],[x,out[0],0],[x,inn[0],-t],[x,y0,-t]],top=x=>[[x,out[1],0],[x,y1,0],[x,y1,-t],[x,inn[1],-t]];
  b.loft(row(-h),row(h),.016,mat);b.loft(top(-h),top(h),.016,mat);
  for(const s of[-1,1]){const q=k=>[[s*wo/2,out[k],0],[s*h,out[k],0],[s*h,inn[k],-t],[s*wi/2,inn[k],-t]];b.loft(q(0),q(1),.016,mat)}
  return b}
// steel lining round the narrow end of a slit, w by v[0] to v[1], and an armoured flap hung above the wide end, propped open
export function slitFrame(b,w,v,t,mat){const m=(v[0]+v[1])/2,h=v[1]-v[0];for(const s of[-1,1])b.box(s*(w/2-.012),m,-t+.06,.03,h,.16,.004,mat);for(const y of v)b.box(0,y+(y<m?.012:-.012),-t+.06,w,.03,.16,.004,mat);return b}
export function slitFlap(b,w,y,mat,dark,{out=.44,tilt=-.10}={}){b.at(0,y,.03,tilt,0,0);b.box(0,0,out/2+.02,w,.035,out,.008,mat);for(const s of[-1,0,1])b.box(s*w*.36,.026,out/2+.02,.05,.022,out-.06,.005,dark);b.box(0,-.03,out+.02,w,.07,.02,.005,mat);b.pop();
  b.at(-w/2,y,.03).cyl(0,w,.022,STEEL,8,.003).pop();for(const s of[-1,1])b.bar([s*(w/2-.05),y-.34,.02],[s*(w/2-.05),y+.0,out*.80],.011,DARK,5);return b}

// hollow cast building: outer outline lo at y0 and hi at y1, upright inner outline inn, all with the same corners in the same order.
// open: {edge number: [{at, wo, wi, out, inn}]}. Edge n runs from corner n to n+1 and "at" is metres from the middle of its inner side.
// A slit is {out, inn} as in slitBlock. A doorway uses out and inn from y0 up. joints: heights of the marks left by the formwork
export function castRing(b,lo,hi,inn,y0,y1,open,joints,mat,bevel=.014){const n=lo.length,mixp=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];
  for(let i=0;i<n;i++){const j=(i+1)%n,a=inn[i],c=inn[j],L=Math.hypot(c[0]-a[0],c[1]-a[1]),d=[(c[0]-a[0])/L,(c[1]-a[1])/L],m=mixp(a,c,.5),al=p=>(p[0]-m[0])*d[0]+(p[1]-m[1])*d[1];
    const inner=(s,y)=>{const u=s==='a'?a:s==='c'?c:[m[0]+d[0]*s,m[1]+d[1]*s];return[u[0],y,u[1]]};
    const outer=(s,y)=>{const k=(y-y0)/(y1-y0),A=mixp(lo[i],hi[i],k),C=mixp(lo[j],hi[j],k),p=s==='a'?A:s==='c'?C:mixp(A,C,(s-al(A))/(al(C)-al(A)));return[p[0],y,p[1]]};
    const quad=(so,to,si,ti,yo,yi)=>[outer(so,yo),outer(to,yo),inner(ti,yi),inner(si,yi)],H=(open[i]||[]).slice().sort((p,q)=>p.at-q.at);
    let so='a',si='a';const solid=(to,ti)=>{const Y=[y0,...joints,y1];for(let k=0;k<Y.length-1;k++)b.loft(quad(so,to,si,ti,Y[k],Y[k]),quad(so,to,si,ti,Y[k+1],Y[k+1]),bevel,mat)};
    for(const h of H){const o0=h.at-h.wo/2,o1=h.at+h.wo/2,i0=h.at-h.wi/2,i1=h.at+h.wi/2;solid(o0,i0);
      if(h.out[0]>y0)b.loft(quad(o0,o1,i0,i1,y0,y0),quad(o0,o1,i0,i1,h.out[0],h.inn[0]),bevel,mat);
      if(h.out[1]<y1)b.loft(quad(o0,o1,i0,i1,h.out[1],h.inn[1]),quad(o0,o1,i0,i1,y1,y1),bevel,mat);so=o1;si=i1}
    solid('c','c');
    // unbroken blocks inside the wall, across the joints, so no light gets through them
    const core=(so,to,si,ti,ya,yb)=>{const q=y=>{const[A,C,c,a]=quad(so,to,si,ti,y,y),m=(p,r,k)=>p.map((v,x)=>v+(r[x]-v)*k);return[m(A,a,.25),m(C,c,.25),m(C,c,.75),m(A,a,.75)]};b.loft(q(ya),q(yb),.001,mat)};
    if(!H.some(h=>h.out[0]<=y0+.1)){core('a','c','a','c',y0+.02,Math.min(9,...H.map(h=>h.out[0]-.04),y1-.02));if(H.length)core('a','c','a','c',Math.max(...H.map(h=>h.out[1]+.04)),y1-.02)}
    let ko='a',ki='a';for(const h of[...H,null]){core(ko,h?h.at-h.wo/2-.03:'c',ki,h?h.at-h.wi/2-.03:'c',y0+.03,y1-.03);if(h){ko=h.at+h.wo/2+.03;ki=h.at+h.wi/2+.03}}}
  return b}

// ---------- kit for a small fighting room
// slatted floor boards, l along x and w along z, standing on y=0
export function duckboard(b,l,w,mat,h=.06){for(const s of[-1,0,1])b.box(0,h*.32,s*(w/2-.05),l,h*.62,.05,.003,shade(mat,.7));const n=Math.round(l/.135);for(let i=0;i<n;i++)b.box(-l/2+(i+.5)*l/n,h*.81,0,l/n-.028,h*.38,w,.004,shade(mat,.85+((i*5)%4)*.08));return b}
export function bench(b,l,mat,h=.45,d=.34){for(const z of[-1,0,1])b.box(0,h-.02,z*d/3,l,.04,d/3-.012,.006,shade(mat,.92+z*.08));for(const s of[-1,1]){for(const z of[-1,1])b.box(s*(l/2-.14),(h-.04)/2,z*(d/2-.05),.06,h-.04,.06,.005,shade(mat,.75));b.box(s*(l/2-.14),h-.09,0,.05,.09,d-.04,.004,shade(mat,.7))}b.box(0,.14,0,l-.3,.05,.05,.004,shade(mat,.7));return b}
// steel tin of belted ammunition, 28 x 18 x 15 cm
export function ammoTin(b,mat,open=false){b.box(0,.085,0,.28,.17,.15,.010,mat);for(const y of[.05,.12])for(const s of[-1,1])b.box(0,y,s*.076,.22,.010,.006,.002,shade(mat,.8));
  if(open){b.box(0,.171,0,.25,.004,.12,.001,HOLE);for(let i=0;i<9;i++)b.at(-.10+i*.025,.176,0,0,PI/2,0).cyl(-.045,.035,.007,BRASS,6,.002).pop();b.at(0,.17,-.08,-1.9,0,0).box(0,.006,.075,.285,.016,.155,.004,mat).pop()}
  else{b.box(0,.180,0,.29,.022,.16,.007,mat);K.line(b,[[-.06,.19,0],[-.05,.215,0],[.05,.215,0],[.06,.19,0]],.006,DARK,4)}return b}
// field radio with a handset on a coiled lead. Front on +z
export function radio(b,mat){b.box(0,.16,0,.46,.32,.30,.016,mat);b.box(0,.16,.152,.42,.28,.012,.006,shade(DARK,.9));for(const[x,y,r]of[[-.14,.23,.028],[-.06,.23,.020],[-.14,.10,.020],[.13,.11,.024]])b.at(x,y,.155,0,-PI/2,0).cyl(0,.035,r,STEEL,12,.004).pop();
  b.box(.10,.225,.160,.17,.07,.008,.003,shade(LAMP,.55));for(let i=0;i<4;i++)b.box(0,.07+i*.022,.160,.12,.008,.006,.002,HOLE);for(const s of[-1,1])K.line(b,[[s*.21,.04,.15],[s*.21,.04,.21],[s*.21,.28,.21],[s*.21,.28,.15]],.008,STEEL,5);
  b.box(.05,.36,.0,.22,.035,.05,.012,DARK);for(const s of[-1,1])b.box(.05+s*.09,.345,0,.055,.05,.06,.014,DARK);b.tube([[.15,.34,.02],[.27,.24,.12],[.25,.10,.20],[.17,.10,.16]],.009,RUB,5,10);b.post(-.18,.32,-.09,.016,.05,DARK,8);b.post(-.18,.36,-.09,.005,.55,DARK,5);return b}
// table with folding legs, w along x
export function fieldTable(b,w,d,mat,h=.74){b.box(0,h-.015,0,w,.03,d,.006,mat);for(const s of[-1,1])for(const z of[-1,1])b.bar([s*(w/2-.05),h-.03,z*(d/2-.05)],[s*(w/2-.03),0,z*(d/2-.03)],.014,DARK,6);for(const s of[-1,1])b.bar([s*(w/2-.035),.25,-d/2+.04],[s*(w/2-.035),.25,d/2-.04],.010,DARK,5);return b}
// round lamp behind wire, hanging from a ceiling at y=0
export function ceilingLamp(b){b.post(0,-.05,0,.10,.05,DARK,16,.006);b.post(0,-.14,0,.065,.09,LAMP,14,.03);for(let i=0;i<3;i++){const a=i*PI/3;K.line(b,[-1,-.6,.6,1].map((k,j)=>[cos(a)*.085*k,j%3?-.165:-.05,sin(a)*.085*k]),.005,DARK,4)}K.torus(b,0,-.11,0,.088,.005,DARK,PI/2,0,0,14);return b}
// vent pipe with a rain cap, h high
export function ventPipe(b,h,r,mat){b.post(0,0,0,r,h,mat,14,.006);b.post(0,0,0,r*1.7,.03,DARK,14,.005);for(let i=0;i<4;i++){const a=i*PI/2;b.bar([cos(a)*r*.85,h-.03,sin(a)*r*.85],[cos(a)*r*1.6,h+.09,sin(a)*r*1.6],.007,STEEL,4)}b.post(0,h+.07,0,r*2.1,.05,mat,18,.018);return b}
// ledge under a slit for magazines and grenades, everything on it lower than 0.18 m: l along x, on a wall
export function ledge(b,l,mat,seed=1){const R=K.dice(seed*77);b.box(0,0,.11,l,.03,.22,.005,mat);for(const s of[-1,1])b.bar([s*l*.38,-.01,.20],[s*l*.38,-.18,.01],.010,STEEL,5);
  for(let i=0;i<3;i++)b.at(-l*.36+i*.075,.015,.10,0,(R()-.5)*.5,0).box(0,.022,0,.055,.044,.15,.006,DARK).pop();if(R()<.6){b.at(l*.24,.015,.11,0,(R()-.5)*.4,0,.8);ammoTin(b,OLV);b.pop()}return b}
// steel door leaf for a small bunker, seen from outside: hinge at the origin, the leaf reaches w along +x, outer face on +z
export function armourDoor(b,w,y0,y1,mat,dark){const h=y1-y0,m=(y0+y1)/2;b.box(w/2,m,0,w,h,.06,.010,mat);for(const y of[y0+.09,m,y1-.09])b.box(w/2,y,.040,w-.10,.10,.022,.006,dark);for(const x of[.09,w-.09])b.box(x,m,.040,.10,h-.06,.022,.006,dark);
  // the inside: ribs, bolts that slide into the frame, a pull handle
  for(const y of[y0+.30,m,y1-.30]){b.box(w/2,y,-.045,w-.12,.07,.035,.006,dark);b.at(w-.26,y,-.075).cyl(0,.25,.017,STEEL,8,.004).pop()}b.box(w-.20,m,-.075,.05,h-.55,.02,.005,DARK);K.line(b,[[w-.34,m+.25,-.06],[w-.34,m+.25,-.12],[w-.34,m+.50,-.12],[w-.34,m+.50,-.06]],.012,STEEL,6);
  // hinges, lever and a covered peephole
  for(const y of[y0+.28,y1-.28]){b.box(.17,y,.058,.40,.085,.018,.005,STEEL);b.post(-.012,y-.09,.02,.026,.18,STEEL,10,.004)}
  b.box(w-.15,m+.02,.058,.09,.24,.02,.006,DARK);b.bar([w-.15,m+.06,.06],[w-.15,m+.06,.12],.014,STEEL,6);b.bar([w-.15,m+.06,.115],[w-.36,m+.02,.115],.015,STEEL,6);
  b.box(w/2,y1-.42,.036,.26,.13,.02,.006,dark);b.box(w/2,y1-.42,.050,.18,.05,.012,.002,HOLE);b.box(w/2,y1-.335,.062,.24,.05,.022,.005,mat);return b}
