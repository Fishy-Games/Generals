// Pieces made for the anti-tank posts that other buildings can use too: a TOW missile in its container, racks of spare missiles,
// a gunner's sight, a column to turn a launcher on. Same rules as core/base.js: each one draws into a Builder in metres.
import {MAT} from './parts.js';
import * as K from './base.js';
const {fitting:DARK,steel:STEEL,rubber:RUB,hole:HOLE,glass:GLASS,optic:OPT,strap:STRAP,olive:OLV,gunmetal:GUN}=MAT,{PI,cos,sin}=Math,{shade}=K;
export const TOW={length:1.28,radius:.109}; // the container a TOW missile is stored and fired in

// TOW container along x, its middle at the origin. end: what closes the front
export function towContainer(b,mat=shade(OLV,.9),end=shade(STRAP,.8)){const h=TOW.length/2,r=TOW.radius,q=r-.012;
  b.lathe([[-h,0],[-h,q-.02],[-h+.012,q-.02],[-h+.012,r],[-h+.050,r],[-h+.056,q],[-.32,q],[-.314,r-.003],[-.27,r-.003],[-.264,q],[.264,q],[.27,r-.003],[.314,r-.003],[.32,q],[h-.056,q],[h-.050,r],[h-.012,r],[h-.012,q-.02],[h,q-.02],[h,0]],22,mat,[DARK,DARK,DARK,,,,,,,,,,,,,,,end,end]);
  b.box(-.10,q+.012,0,.22,.026,.05,.006,shade(mat,.75));b.tube([[-.18,q+.02,0],[-.15,q+.055,0],[-.05,q+.055,0],[-.02,q+.02,0]],.006,DARK,5,10);b.box(h-.16,0,q+.001,.12,.05,.004,.001,shade(STRAP,1.4));return b}
// steel rack for tubes lying along x, standing on y=0. draw: draws one tube. n: across, m: high, r: how thick a tube is, L: length of the frame
export function tubeRack(b,draw,n,m,r,L,mat){const p=r*2+.045,w=n*p+.06,H=m*(p+.03)+.10;
  for(const x of[-L/2,L/2]){for(const s of[-1,1]){b.box(x,H/2,s*w/2,.05,H,.05,.006,mat);b.box(x,.01,s*w/2,.12,.02,.12,.003,mat)}for(let j=0;j<=m;j++)b.box(x,.075+j*(p+.03)-.02,0,.045,.035,w,.005,mat)}
  for(const s of[-1,1]){b.box(0,.055,s*w/2,L,.035,.035,.004,mat);K.beam(b,[-L/2,.09,s*w/2],[L/2,H-.04,s*w/2],.030,.012,mat,[0,0,s],.003)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){b.at(((i*7+j*3)%3-1)*.02,.075+j*(p+.03)+r,(i-(n-1)/2)*p,(i*1.7+j)*.4,0,0);draw(b);b.pop()}return b}
// gunner's sight: a box with two windows in front and an eyepiece behind, looking along x. Its middle is at the origin
export function sightBox(b,mat,dark,{l=.34,h=.26,w=.22}={}){b.box(0,0,0,l,h,w,.018,mat);b.box(0,h/2+.008,0,l*.8,.018,w*.8,.005,dark);b.box(l/2+.03,h/2-.004,0,.09,.014,w,.004,dark);
  for(const[y,z,r]of[[.045,-.045,.052],[-.06,.045,.036]])b.at(l/2,y,z).lathe([[-.004,r+.012],[.030,r+.012],[.034,r+.004],[.012,r]],20,dark).lathe([[.012,r],[.012,0]],18,y>0?OPT:GLASS).pop();
  b.at(-l/2,.03,0).lathe([[-.14,.022],[-.14,.040],[-.105,.043],[-.09,.030],[.004,.030]],18,RUB).lathe([[-.128,0],[-.128,.026]],14,GLASS).pop();
  for(const s of[-1,1]){b.bar([-l/2+.03,-h/2+.02,s*.06],[-l/2-.06,-h/2-.03,s*.11],.012,GUN,8);b.post(-l/2-.06,-h/2-.12,s*.11,.017,.125,RUB,12,.004)}
  for(const s of[-1,1])for(const x of[-.35,.35])b.at(x*l,-h*.3,s*w/2,0,-PI/2*s,0).cyl(-.002,.006,.010,STEEL,8,.002).pop();return b}
// upright steel column bolted to the floor at y0, its top at y1, with ribs round its foot
export function column(b,x,y0,y1,r,mat,dark,{n=8}={}){b.post(x,y0,0,r*2.6,.035,mat,32,.006);b.post(x,y0+.03,0,r,y1-y0-.03,mat,28,.008);b.post(x,y1-.10,0,r*1.35,.075,dark,28,.008);
  for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI;b.at(x,y0+.034,0,0,a,0);b.prism([[r*.95,0],[r*2.2,0],[r*2.2,.03],[r*.95,.26]],-.009,.009,.003,mat);b.pop();const c=i/n*2*PI;b.post(x+cos(c)*r*2.25,y0+.032,sin(c)*r*2.25,.017,.026,STEEL,6,.003)}return b}
// plate given as points [height, across], tilted back by lean, its lower edge at x,y. Thickness t
export function armourPlate(b,x,y,pts,t,mat,lean=0,turn=0,z=0){b.at(x,y,z,0,turn,lean);b.at(0,0,0,0,PI/2,0).prism(pts.map(([h,s])=>[-s,h]),-t/2,t/2,.006,mat).pop();b.pop();return b}
