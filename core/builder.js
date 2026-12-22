// Hard-surface mesh builder: bevelled polyhedra, lathes and tubes merged into one mesh.
// Every vertex carries colour plus aP = (edge, roughness, metalness, paint).
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export class Builder{
  constructor(){this.p=[];this.n=[];this.c=[];this.a=[];this.m=new THREE.Matrix4();this.stack=[]}
  push(m){this.stack.push(this.m.clone());this.m.multiply(m);return this}
  pop(){this.m=this.stack.pop();return this}
  at(x,y,z,rx=0,ry=0,rz=0,s=1){const sc=Array.isArray(s)?V(...s):V(s,s,s);
    return this.push(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),sc))}
  tri(P,N,mat,edge){
    const nm=new THREE.Matrix3().getNormalMatrix(this.m),o=this.m.determinant()<0?[0,2,1]:[0,1,2];
    for(const i of o){const q=P[i].clone().applyMatrix4(this.m),k=N[i].clone().applyMatrix3(nm).normalize();
      this.p.push(q.x,q.y,q.z);this.n.push(k.x,k.y,k.z);this.c.push(...mat.c);this.a.push(edge,mat.r,mat.m,mat.p)}}
  fan(P,N,mat,e){for(let i=1;i<P.length-1;i++)this.tri([P[0],P[i],P[i+1]],[N[0],N[i],N[i+1]],mat,e)}
  poly(vs,faces,b,mat){
    let vol=0;for(const f of faces)for(let i=1;i<f.length-1;i++)vol+=vs[f[0]].dot(vs[f[i]].clone().cross(vs[f[i+1]]));
    if(vol<0)faces=faces.map(f=>[...f].reverse());
    const ns=[],ins=[],edge=new Map();
    faces.forEach((f,fi)=>{
      const n=V(0,0,0);f.forEach((a,i)=>{const p=vs[a],q=vs[f[(i+1)%f.length]];n.x+=(p.y-q.y)*(p.z+q.z);n.y+=(p.z-q.z)*(p.x+q.x);n.z+=(p.x-q.x)*(p.y+q.y)});
      n.normalize();ns.push(n);const m={};
      f.forEach((a,i)=>{const v=vs[a],pr=vs[f[(i+f.length-1)%f.length]].clone().sub(v),nx=vs[f[(i+1)%f.length]].clone().sub(v);
        const l=Math.min(pr.length(),nx.length());pr.normalize();nx.normalize();const s=Math.max(.35,pr.clone().cross(nx).length()),bb=Math.min(b,l*.42);
        m[a]=v.clone().addScaledVector(pr,bb/s).addScaledVector(nx,bb/s);edge.set(a+'_'+f[(i+1)%f.length],fi)});
      ins.push(m)});
    faces.forEach((f,fi)=>{
      const P=f.map(a=>ins[fi][a]),n=ns[fi];
      if(f.length<=4)this.fan(P,P.map(()=>n),mat,0);
      else{const u=P[1].clone().sub(P[0]).normalize(),w=n.clone().cross(u);
        for(const t of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p.dot(u),p.dot(w))),[]))this.tri(t.map(i=>P[i]),[n,n,n],mat,0)}
      f.forEach((a,i)=>{const c=f[(i+1)%f.length],g=edge.get(c+'_'+a);if(g===undefined||g<fi)return;
        this.fan([ins[fi][c],ins[fi][a],ins[g][a],ins[g][c]],[n,n,ns[g],ns[g]],mat,1)})});
    const done=new Set();
    faces.forEach((f0,fi0)=>f0.forEach(v=>{if(done.has(v))return;done.add(v);const ring=[];let fi=fi0;
      for(let k=0;k<12;k++){ring.push(fi);const f=faces[fi],w=f[(f.indexOf(v)+1)%f.length];fi=edge.get(w+'_'+v);if(fi===undefined||fi===fi0)break}
      if(fi===undefined||ring.length<3)return;ring.reverse();this.fan(ring.map(i=>ins[i][v]),ring.map(i=>ns[i]),mat,1)}));
    return this}
  loft(A,B,b,mat){const n=A.length,vs=[...A,...B].map(p=>V(...p)),f=[[...Array(n).keys()].reverse(),[...Array(n).keys()].map(i=>i+n)];
    for(let i=0;i<n;i++){const j=(i+1)%n;f.push([i,j,j+n,i+n])}return this.poly(vs,f,b,mat)}
  // side profile [x,y] extruded across z
  prism(pr,z0,z1,b,mat){return this.loft(pr.map(p=>[p[0],p[1],z0]),pr.map(p=>[p[0],p[1],z1]),b,mat)}
  box(x,y,z,sx,sy,sz,b,mat){sx/=2;sy/=2;sz/=2;const q=(Y)=>[[x-sx,Y,z-sz],[x+sx,Y,z-sz],[x+sx,Y,z+sz],[x-sx,Y,z+sz]];return this.loft(q(y-sy),q(y+sy),b,mat)}
  // profile [[along x, radius],...] spun round x
  lathe(pr,seg,mat,mats){
    for(let i=0;i<pr.length-1;i++){const[a,r]=pr[i],[c,s]=pr[i+1],dx=c-a,dr=s-r,L=Math.hypot(dx,dr);if(L<1e-6)continue;
      const nx=-dr/L,nr=dx/L,mt=mats?.[i]||mat,e=L<.022?1:0;
      for(let k=0;k<seg;k++){const t=k/seg*6.28318,u=(k+1)/seg*6.28318,pt=(x,R,h)=>V(x,R*Math.cos(h),R*Math.sin(h)),no=h=>V(nx,nr*Math.cos(h),nr*Math.sin(h));
        const P=[pt(a,r,t),pt(a,r,u),pt(c,s,u),pt(c,s,t)],N=[no(t),no(u),no(u),no(t)];
        if(r<1e-5)this.tri([P[0],P[2],P[3]],[N[0],N[2],N[3]],mt,e);else if(s<1e-5)this.tri([P[0],P[1],P[2]],[N[0],N[1],N[2]],mt,e);else this.fan(P,N,mt,e)}}
    return this}
  cyl(x0,x1,r,mat,seg=20,b=.008){return this.lathe([[x0,0],[x0,r-b],[x0+b,r],[x1-b,r],[x1,r-b],[x1,0]],seg,mat)}
  // cylinder standing on y
  post(x,y0,z,r,h,mat,seg=20,b=.008){return this.at(x,y0,z,0,0,Math.PI/2).cyl(0,h,r,mat,seg,b).pop()}
  geo(g,mat,edge=0){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,v=(a,i)=>V(a.getX(i),a.getY(i),a.getZ(i));
    for(let i=0;i<p.count;i+=3)this.tri([v(p,i),v(p,i+1),v(p,i+2)],[v(n,i),v(n,i+1),v(n,i+2)],mat,edge);return this}
  tube(pts,r,mat,seg=6,div=0,closed=false){const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'catmullrom',div?.5:0.01);return this.geo(new THREE.TubeGeometry(c,div||pts.length*3,r,seg,closed),mat)}
  bar(a,b,r,mat,seg=7){return this.geo(new THREE.TubeGeometry(new THREE.LineCurve3(V(...a),V(...b)),1,r,seg),mat)}
  // soft stuffed bag
  bag(x,y,z,sx,sy,sz,mat,seed=1,seg=30){const g=new THREE.SphereGeometry(1,seg,Math.round(seg*2/3)),p=g.attributes.position,q=e=>Math.sign(e)*Math.abs(e)**.55;
    for(let i=0;i<p.count;i++){let X=q(p.getX(i)),Y=q(p.getY(i)),Z=q(p.getZ(i));const w=1+.035*Math.sin(X*9+seed+Z*3)+.03*Math.sin(Z*13+Y*5+seed*2)+.02*Math.sin(X*23+Y*17);p.setXYZ(i,X*sx/2*w,Y*sy/2*w,Z*sz/2*w)}
    g.computeVertexNormals();return this.at(x,y,z).geo(g,mat).pop()}
  geometry(){const g=new THREE.BufferGeometry(),f=(k,a,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('aP',this.a,4);return g}
}
