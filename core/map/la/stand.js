// The height something stands at: on top of the bridges, the pier and the freeway, and on the ground everywhere else. No drawing here.
// The higher branch and the ramps are left out, because streets carry on underneath them
import {height,SEA} from './land.js';
import {OBSTACLES} from './structures-plan.js';
const decks=OBSTACLES.filter(o=>o.kind==='deck'&&/^(freeway|pier|bridge)/.test(o.id)).map(o=>({p:o.path,x0:Math.min(...o.path.map(p=>p[0]-p[3])),x1:Math.max(...o.path.map(p=>p[0]+p[3])),z0:Math.min(...o.path.map(p=>p[2]-p[3])),z1:Math.max(...o.path.map(p=>p[2]+p[3]))}));
export function stand(x,z){let h=Math.max(SEA,height(x,z));for(const d of decks){if(x<d.x0||x>d.x1||z<d.z0||z>d.z1)continue;for(let i=1;i<d.p.length;i++){const a=d.p[i-1],b=d.p[i],u=b[0]-a[0],v=b[2]-a[2],l=u*u+v*v||1,t=((x-a[0])*u+(z-a[2])*v)/l;if(t<0||t>1)continue;const w=a[3]+(b[3]-a[3])*t;if(Math.hypot(x-a[0]-u*t,z-a[2]-v*t)<=w/2)h=Math.max(h,a[1]+(b[1]-a[1])*t)}}return h}
