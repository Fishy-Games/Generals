// The crew ladder hooked over a cockpit sill, built from the plain numbers of a way (core/ways.js, way.ladder):
//   side whose paint it has, x where it stands, top [y, z] on the sill, foot: z of its feet, half its width, step: rungs
import * as THREE from 'three';
import {Builder} from './builder.js';
import {PAINT,MAT} from './parts.js';

export function boardingLadder({side,x,top:[y,z],foot,half,step},material){
  const b=new Builder(),paint=PAINT[side].dark,at=h=>foot+(z-foot)*h/y;
  for(const s of[-1,1]){const X=x+s*half;
    b.bar([X,0,foot],[X,y,z],.022,paint,8);
    // the hook that goes over the sill, and a rubber shoe on the ground
    b.tube([[X,y-.01,z-.01],[X,y+.05,z+.05],[X,y+.03,z+.11],[X,y-.04,z+.13]],.018,MAT.steel,7,12);
    b.box(X,.02,foot,.07,.04,.11,.01,MAT.rubber)}
  for(let h=step;h<y-.1;h+=step)b.bar([x-half,h,at(h)],[x+half,h,at(h)],.017,MAT.steel,8);
  const m=new THREE.Mesh(b.geometry(),material);m.name='boarding_ladder';m.castShadow=m.receiveShadow=true;return m}
