// Pieces for radar sites and control rooms: consoles with screens, equipment racks, seats, levelling jacks, drone control aerials, cable drums, box vans.
// Same frames as core/base.js: pieces that stand against a wall have their back at z=0 and face +z; loose pieces stand on y=0.
import * as THREE from 'three';
import {MAT} from './parts.js';
import * as K from './base.js';
const {fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,canvas:CANV,strap:STRAP,tailLight:RED,headLight:WHT,brass:BRASS}=MAT,{shade,mix,torus,line,onWall}=K,{PI,sin,cos,abs,min,max,round}=Math;
export const SCREEN=mix(shade(GLASS,2.6,{r:.95,m:0}),WHT,.16,{r:.95,m:0,p:0}),TRACE=mix(shade(GLASS,5),WHT,.55,{r:.95,m:0,p:0}),GREENTRACE=mix(shade(MAT.olive,2.2),WHT,.35,{r:.95,m:0,p:0});

// one screen in its housing, centred, facing +z. round: an old round tube with range rings, otherwise a flat map or picture
export function screen(b,w,h,{ring=false,seed=1,body=DARK,trace=TRACE}={}){const R=K.dice(seed*619);b.box(0,0,-.03,w+.06,h+.06,.06,.012,body);
  if(ring){const r=min(w,h)/2;b.at(0,0,0,0,-PI/2,0).cyl(-.01,.012,r,SCREEN,28,.003).pop();for(const k of[.33,.66,.97])torus(b,0,0,.013,r*k,.0035,trace,0,0,0,26);for(let i=0;i<6;i++){const a=i*PI/6;b.bar([cos(a)*r*.95,sin(a)*r*.95,.013],[-cos(a)*r*.95,-sin(a)*r*.95,.013],.0015,trace,3)}const a=R()*6;b.bar([0,0,.016],[cos(a)*r*.93,sin(a)*r*.93,.016],.005,shade(trace,1.4),3);for(let i=0;i<5;i++){const q=R()*6,k=(.2+R()*.7)*r;b.box(cos(q)*k,sin(q)*k,.016,.016,.016,.004,.001,shade(trace,1.5))}}
  else{b.box(0,0,.003,w,h,.008,.002,SCREEN);const n=4+round(R()*3);for(let i=0;i<n;i++)b.box((R()-.5)*w*.7,(R()-.5)*h*.7,.009,w*(.06+R()*.22),h*(.02+R()*.05),.003,.0008,shade(trace,.6+R()*.8));let p=[-w*.42,(R()-.5)*h*.4,.009];for(let i=1;i<6;i++){const q=[-w*.42+i*w*.168,(R()-.5)*h*.6,.009];b.bar(p,q,.0022,trace,3);p=q}b.box(0,h*.44,.009,w*.94,h*.05,.003,.0008,shade(trace,.45))}return b}
// operator desk w along x with n places: sloped key panel, a big screen and a small one above each place
export function consoleDesk(b,w,n,body,{ring=false,seed=1}={}){b.box(0,.36,.36,w,.70,.62,.02,shade(body,.8));b.box(0,.735,.44,w,.05,.84,.012,body);b.box(0,1.10,.16,w,.70,.30,.02,shade(body,.9));for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n,q=w/n;
    b.at(x-q*.12,1.12,.335,-.10,0,0);screen(b,min(.52,q*.56),.40,{ring,seed:seed+i*3,trace:ring?GREENTRACE:TRACE});b.pop();b.at(x+q*.30,1.20,.325,-.10,0,0);screen(b,min(.20,q*.24),.20,{seed:seed+i*3+1});b.pop();
    b.box(x+q*.30,.98,.325,q*.24,.12,.03,.004,DARK);for(let k=0;k<4;k++)b.box(x+q*.30-.06+k*.04,.98,.345,.018,.022,.012,.002,[RED,BRASS,WHT,STEEL][k]);
    b.at(x-q*.05,.775,.62,.12,0,0).box(0,0,0,.46,.025,.18,.005,DARK);for(let r=0;r<3;r++)b.box(0,.015,-.055+r*.05,.42,.010,.034,.003,shade(DARK,1.7));b.pop();b.at(x+q*.32,.765,.60).post(0,0,0,.035,.03,DARK,12,.004).post(0,.02,0,.012,.13,STEEL,7,.003).pop();
    b.box(x,.36,.675,q-.06,.56,.012,.004,body)}return b}
// tall equipment cabinet
export function rack(b,body,{w=.6,h=1.95,d=.55,seed=1}={}){const R=K.dice(seed*733);b.box(0,h/2,d/2,w,h,d,.015,body);b.box(0,h/2+.02,d+.002,w-.08,h-.14,.012,.004,DARK);let y=.12;while(y<h-.22){const k=.09+round(R()*2)*.07;b.box(0,y+k/2,d+.012,w-.12,k-.012,.016,.004,shade(body,.65+R()*.4));for(let i=0;i<4;i++)if(R()<.65)b.box(-w*.32+i*w*.13,y+k/2,d+.023,.016,.016,.008,.002,[RED,TRACE,BRASS,GREENTRACE][i]);if(k>.2)for(let i=0;i<4;i++)b.box(0,y+.05+i*.035,d+.022,w*.6,.010,.006,.001,HOLE);y+=k}for(const s of[-1,1])b.box(s*w*.42,h/2,d+.03,.02,.14,.03,.004,STEEL);return b}
export function seat(b,cloth=DARK){for(let i=0;i<5;i++){const a=i/5*2*PI;b.bar([0,.09,0],[cos(a)*.27,.05,sin(a)*.27],.018,DARK,5);b.at(cos(a)*.27,.03,sin(a)*.27).cyl(-.012,.012,.03,RUB,9,.004).pop()}b.post(0,.08,0,.028,.36,STEEL,10,.004);b.box(0,.47,0,.46,.09,.46,.035,cloth);b.at(0,.80,.22,.10,0,0).box(0,0,0,.42,.52,.08,.035,cloth).pop();b.bar([0,.45,.18],[0,.62,.24],.02,DARK,6);for(const s of[-1,1]){b.box(s*.25,.66,.02,.05,.03,.26,.01,DARK);b.bar([s*.25,.47,.05],[s*.25,.65,.05],.012,DARK,5)}return b}

// ---------- outside
// screw jack h high with a wide foot and a crank
export function jack(b,h,mat){b.box(0,.03,0,.46,.06,.46,.012,shade(CANV,.6));b.post(0,.06,0,.15,.04,STEEL,16,.006);b.post(0,.08,0,.040,h*.6,STEEL,12,.004);b.post(0,h*.42,0,.062,h*.58,mat,14,.006);b.at(0,h*.82,0,0,PI/3,0);b.bar([.05,0,0],[.17,0,0],.013,STEEL,6);b.bar([.17,0,0],[.17,-.14,0],.012,STEEL,6);b.bar([.17,-.14,0],[.24,-.14,0],.016,DARK,6);b.pop();return b}
// dish on a two-axis mount that follows a drone. Dish centre at height h, tipped up by tip, facing yaw
export function trackingDish(b,r,h,mat,dark,face,{yaw=0,tip=.45}={}){b.post(0,0,0,.32,.10,dark,24,.01);b.post(0,.09,0,.17,h-.62,mat,20,.01);for(let i=0;i<4;i++){const a=(i+.5)*PI/2;b.at(0,.10,0,0,a,0).prism([[.15,0],[.30,0],[.17,.45],[.15,.45]],-.012,.012,.003,dark).pop()}b.post(0,h-.56,0,.24,.18,dark,22,.012);
  b.at(0,0,0,0,yaw,0);b.box(0,h-.30,0,.42,.20,.70,.03,mat);for(const s of[-1,1]){b.box(0,h-.05,s*.33,.26,.56,.09,.025,mat);b.at(0,h,s*.38,0,PI/2,0).cyl(-.05,.05,.11,dark,18,.008).pop()}
  b.at(0,h,0,0,0,tip);b.box(-.02,0,0,.34,.26,.52,.03,dark);b.at(.40+r*.30,0,0);K.dish(b,r,face,dark);b.pop();for(const s of[-1,1])b.box(-.42,0,s*.18,.56,.10,.07,.01,dark);b.box(-.78,0,0,.20,.34,.56,.03,DARK);b.pop();b.pop();return b}
// wooden drum of cable lying ready, axis along z
export function cableDrum(b,r=.55,w=.60,wood=shade(CANV,.8)){b.at(0,r,0,0,PI/2,0);for(const s of[-1,1])b.cyl(s*w/2-.03,s*w/2+.03,r,wood,26,.008);b.cyl(-w/2,w/2,r*.42,wood,16,.004);for(let i=0;i<8;i++)torus(b,-w/2+.07+i*(w-.14)/7,0,0,r*.70,.038,RUB,0,PI/2,0,22);b.cyl(-w/2-.05,w/2+.05,.05,STEEL,10,.005);b.pop();return b}
// low cable ramp or trough along points on the ground
export function cables(b,pts,n=3,y=.03){for(let i=0;i<n;i++)b.tube(pts.map(([x,z],k)=>[x+(i-(n-1)/2)*.075,y,z+(i-(n-1)/2)*.075+.03*sin(k*2.1+i)]),.024,i%2?STRAP:RUB,5,pts.length*7);return b}

// ---------- box van on a two-axle trailer, L long on x, floor at y0. Open at the +x end when hollow. Returns its sizes
export const VAN={L:6.0,W:2.5,y0:1.12,H:2.15};
export function vanChassis(b,mat,dark){const{L,W,y0}=VAN;for(const s of[-1,1])b.box(0,y0-.16,s*.50,L-.1,.18,.10,.010,DARK);for(const x of[-2.6,-1.3,0,1.3,2.6])b.box(x,y0-.13,0,.10,.12,W-.3,.008,DARK);
  for(const x of[-1.75,1.75]){b.at(x,.56,0,0,PI/2,0).cyl(-1.0,1.0,.065,DARK,12,.01).pop();for(const s of[-1,1]){b.at(x,.56,s*1.0,0,-s*PI/2,0);K.tyre(b,.56,.34);b.at(.04,0,0).cyl(0,.12,.12,mat,16,.02);for(let i=0;i<6;i++){const a=i*PI/3;b.at(.0,cos(a)*.18,sin(a)*.18).cyl(0,.03,.018,STEEL,6,.003).pop()}b.pop();b.pop();for(let i=0;i<4;i++)b.box(x,.74+i*.028,s*.66,1.1-i*.2,.024,.09,.004,DARK);
      b.tube([[x-.72,.72,s*1.02],[x-.55,1.02,s*1.02],[x+.55,1.02,s*1.02],[x+.72,.72,s*1.02]],.02,dark,5,10)}}
  for(const x of[-2.7,2.7])for(const s of[-1,1]){b.at(x,0,s*1.0);jack(b,y0-.12,dark);b.pop()}
  // tow bar at the back, lockers underneath
  for(const s of[-1,1])b.bar([-L/2+.1,y0-.18,s*.45],[-L/2-1.05,.62,0],.045,dark,8);torus(b,-L/2-1.13,.62,0,.08,.025,STEEL,PI/2,0,0,14);b.box(0,.72,.92,1.3,.40,.42,.02,mat);b.box(0,.72,1.135,1.2,.32,.012,.004,dark);b.box(.1,.70,-.92,1.0,.44,.40,.02,mat);return b}
export function vanBody(b,mat,dark,{hollow=false,windows=3}={}){const{L,W,y0,H}=VAN,c=.24,w=W/2,pr=[[-w,y0],[w,y0],[w,y0+H-c],[w-c,y0+H],[-w+c,y0+H],[-w,y0+H-c]];
  if(!hollow)b.at(L/2,0,0,0,PI/2,0).prism(pr,-L,0,.04,mat).pop();
  else{const t=.07;b.box(0,y0+.05,0,L,.10,W,.012,mat);for(const s of[-1,1]){b.box(0,y0+(H-c)/2,s*(w-t/2),L,H-c,t,.010,mat);K.beam(b,[-L/2,y0+H-c/2-.02,s*(w-c/2-.02)],[L/2,y0+H-c/2-.02,s*(w-c/2-.02)],c*1.46,t,mat,[0,1,s],.010)}b.box(0,y0+H-t/2,0,L,t,W-c*2+.02,.010,mat);b.box(-L/2+t/2,y0+H/2-.05,0,t,H-.14,W-.12,.010,mat);b.box(-L/2+t/2,y0+H-.13,0,t,.20,W-c*2,.010,mat)}
  b.box(0,y0+.02,0,L+.05,.10,W+.05,.015,dark);for(const s of[-1,1]){b.box(0,y0+H-c-.04,s*(w+.005),L+.02,.05,.03,.008,dark);b.box(0,y0+.78,s*(w+.004),L-.1,.04,.02,.005,dark);for(const x of[-L/2+.03,-1,1,L/2-.03])b.box(x,y0+(H-c)/2,s*(w+.004),.06,H-c-.1,.025,.006,dark)
    for(let i=0;i<windows;i++)onWall(b,s>0?'right':'left',-2+i*2,y0+1.28,s*w,b=>{K.frame(b,-.30,.30,-.19,.19,dark,{w:.05,d:.04});b.box(0,0,.012,.60,.38,.02,.002,GLASS);b.at(0,.24,.04,-.5,0,0).box(0,0,.15,.66,.02,.32,.004,mat).pop()})}
  for(const x of[-1.6,.6]){b.box(x,y0+H+.10,0,.62,.20,.70,.03,dark);b.box(x,y0+H+.22,0,.52,.04,.60,.012,mat)}b.post(2.2,y0+H-.01,.4,.10,.26,dark,14,.02);b.post(2.2,y0+H+.25,.4,.17,.05,dark,16,.012);return b}
