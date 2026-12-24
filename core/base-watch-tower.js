// Pieces made for the watch towers that other buildings can use too: a searchlight, horns, and walls for a lookout cab.
// Same rules as core/base.js: each one draws into a Builder at the local origin, in metres, at human scale.
import {MAT} from './parts.js';
import * as K from './base.js';
const {fitting:DARK,steel:STEEL,rubber:RUB,headLight:WHT}=MAT,{PI,cos,sin,atan2,hypot,max,round}=Math,{shade}=K;

// drum searchlight on a fork, standing on y=0 and facing +x. r: radius of the drum. tip: how far it looks down, in radians
export function searchlight(b,mat,dark,{r=.36,tip=.16}={}){const y=r+.36,L=r*1.25;
  b.post(0,0,0,r*.62,.07,dark,28,.012);b.post(0,.06,0,r*.46,.09,DARK,24,.012);b.box(0,.175,0,.20,.06,r*2+.22,.012,mat);
  for(const s of[-1,1]){b.box(0,.17+(y-.17)/2+.03,s*(r+.075),.12,y-.10,.035,.010,mat);b.at(0,y,s*(r+.03),0,-PI/2*s,0).cyl(0,.09,.055,STEEL,14,.008).pop();b.at(0,y,s*(r+.10),0,-PI/2*s,0).cyl(0,.05,.085,DARK,10,.012).pop()}
  b.at(0,y,0,0,0,-tip);
  b.lathe([[-L*.72,0],[-L*.72,r*.50],[-L*.52,r*.80],[-L*.30,r*.94],[L*.42,r*.94],[L*.42,r*1.04],[L*.56,r*1.04],[L*.56,r*.95],[L*.46,r*.93]],36,mat);
  for(const q of[-.24,-.14,-.04,.06,.16,.26])b.lathe([[L*q,r*.93],[L*q,r*.985],[L*q+.012,r*.985],[L*q+.012,r*.93]],36,dark);
  b.lathe([[L*.40,r*.93],[L*.44,r*.66],[L*.46,r*.30],[L*.47,0]],36,K.LAMP); // the lit front glass
  b.cyl(L*.47,L*.50,r*.16,shade(WHT,.7),18,.004);
  for(let i=-2;i<=2;i++){const z=i*r*.34,h=Math.sqrt(max(0,(r*.95)**2-z*z));b.bar([L*.545,-h,z],[L*.545,h,z],.0065,DARK,4)}b.bar([L*.545,0,-r*.94],[L*.545,0,r*.94],.0065,DARK,4);
  for(let i=0;i<4;i++){const a=(i+.5)*PI/2;b.at(L*.49,cos(a)*r*1.05,sin(a)*r*1.05).box(0,0,0,.09,.05,.05,.010,STEEL).pop()}
  b.box(-L*.10,r+.03,0,.34,.09,.16,.016,dark);b.tube([[-L*.6,r*.55,.10],[-L*.86,r*.62,.10],[-L*.86,r*.62,-.10],[-L*.6,r*.55,-.10]],.012,STEEL,6,12);b.pop();
  b.tube([[-r*.7,y-.05,.05],[-r*1.12,y-.30,.07],[-r*.72,.24,.04],[-r*.2,.12,0]],.016,RUB,6,12);return b}
// folded horn loudspeaker facing +x, its bracket at the origin
export function horn(b,mat,dark,{r=.21}={}){const L=r*1.9;b.box(-.02,0,0,.05,.16,.10,.008,DARK);b.at(L*.16,0,0);
  b.lathe([[0,0],[0,r*.38],[L*.16,r*.42],[L*.42,r*.52],[L*.74,r*.78],[L*.94,r],[L,r*1.03],[L*.985,r*.97],[L*.74,r*.70],[L*.44,r*.44],[L*.40,r*.12]],28,mat);
  b.lathe([[L*.40,r*.44],[L*.58,r*.25],[L*.72,r*.22],[L*.74,0]],18,dark);b.pop();return b}
// upright pole with horns pointing the given ways (radians), h high
export function hornPole(b,h,ways,mat,dark){b.box(0,.02,0,.24,.04,.24,.006,dark);b.post(0,.03,0,.032,h,dark,10);b.post(0,h,0,.045,.05,DARK,10,.01);ways.forEach(a=>{b.at(0,h-.16,0,0,a,0).at(.05,0,0);horn(b,mat,dark);b.pop().pop()});return b}
// One side of a lookout cab, from a to c on the floor plan ([x,z] points, going round so that the outside is on the left of the way a to c).
// y0 floor, sill and head: bottom and top of the open slot, y1 top. style 'plate': bolted armour, 'sheet': ribbed steel sheet
export function cabWall(b,a,c,{y0,sill,head,y1,t=.08,mat,dark,core=dark,style='plate',gap,flap=.5,lift=.42,skirt=.12}){
  const dx=c[0]-a[0],dz=c[1]-a[1],L=hypot(dx,dz),th=atan2(-dz,dx);
  b.at((a[0]+c[0])/2,0,(a[1]+c[1])/2,0,th,0);
  const spans=gap?[[-L/2,gap[0]],[gap[1],L/2]]:[[-L/2,L/2]];
  const skin=(u0,u1,v0,v1)=>{const w=u1-u0,h=v1-v0,u=(u0+u1)/2,v=(v0+v1)/2;b.box(u,v,-t/2,w,h,t,.004,core);
    if(style==='plate'){const n=max(1,round(w/.95));for(let i=0;i<n;i++){const p=u0+(i+.5)*w/n;b.box(p,v,.022,w/n-.012,h-.012,.044,.010,mat);if(h>.3)K.heads(b,[[-1,-1],[1,-1],[-1,1],[1,1]].map(([s,q])=>[p+s*(w/n/2-.07),v+q*(h/2-.07),.044]),STEEL)}}
    else{b.box(u,v,.008,w-.006,h-.006,.016,.003,mat);const n=max(2,round(w/.15));for(let i=0;i<n;i++)b.box(u0+(i+.5)*w/n,v,.022,.055,h-.05,.030,.010,mat);for(const q of[v0+.03,v1-.03])b.box(u,q,.035,w,.055,.028,.006,dark)}};
  for(const[u0,u1]of spans){if(u1-u0<.05)continue;const w=u1-u0,u=(u0+u1)/2;skin(u0,u1,y0-skirt,sill);skin(u0,u1,head,y1);
    b.box(u,sill+.02,-.01,w,.05,t+.12,.010,dark);b.box(u,head-.015,-.01,w,.05,t+.10,.010,dark);
    for(const e of[u0,u1])b.box(e+(e===u0?.03:-.03),(sill+head)/2,-t/2,.07,head-sill,t,.008,dark);
    // armoured flap over the slot, propped open on two struts
    if(flap&&w>.45){const f=w-.10,y=head+.05;b.at(u,y,.065,-lift,0,0).box(0,0,flap/2,f,.026,flap,.007,mat).box(0,-.018,flap*.55,f-.10,.014,.05,.004,dark).pop();b.at(u-f/2,y,.06).cyl(0,f,.017,STEEL,8,.003).pop();
      for(const s of[-1,1])b.bar([u+s*(f/2-.05),sill+.10,.02],[u+s*(f/2-.05),y+sin(lift)*flap*.8-.02,.065+cos(lift)*flap*.8],.009,DARK,5)}}
  if(gap){const[g0,g1]=gap;b.box((g0+g1)/2,y1-.09,-t/2,g1-g0,.18,t,.006,dark)}
  b.pop();return th}
