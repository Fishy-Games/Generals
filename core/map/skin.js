// The height of the ground as it is drawn. The mesh is a net of triangles, up to 22 m wide and more on phones, so it lies a little above or below the true shape.
// Whatever stands on it has to ask here, or it sinks in and floats. Only for drawing: the battle itself uses the true shape, which is the same on every device.
const CELL=12;
// size: metres along one side of the map. Outside it, and in a gap, it answers with other(x, z)
export function skin(geometry,size,other){const P=geometry.attributes.position.array,I=geometry.index.array,H=size/2,N=Math.ceil(size/CELL),col=v=>Math.max(0,Math.min(N-1,Math.floor((v+H)/CELL))),start=new Int32Array(N*N+1);
  // which triangles touch each square, counted first and then written down
  const each=f=>{for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,x0=Math.min(P[a],P[b],P[c]),x1=Math.max(P[a],P[b],P[c]),z0=Math.min(P[a+2],P[b+2],P[c+2]),z1=Math.max(P[a+2],P[b+2],P[c+2]);if(x1<-H||x0>H||z1<-H||z0>H)continue;for(let j=col(z0);j<=col(z1);j++)for(let i=col(x0);i<=col(x1);i++)f(j*N+i,t)}};
  each(k=>start[k+1]++);for(let k=0;k<N*N;k++)start[k+1]+=start[k];const next=start.slice(),list=new Uint32Array(start[N*N]);each((k,t)=>{list[next[k]++]=t});
  return(x,z)=>{if(Math.abs(x)>H||Math.abs(z)>H)return other(x,z);const k=col(z)*N+col(x);
    for(let n=start[k];n<start[k+1];n++){const t=list[n],a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vz=P[c+2]-P[a+2],d=ux*vz-uz*vx,dx=x-P[a],dz=z-P[a+2],v=(dx*vz-dz*vx)/d,w=(ux*dz-uz*dx)/d;if(v>=-1e-5&&w>=-1e-5&&v+w<=1.00001)return P[a+1]+v*(P[b+1]-P[a+1])+w*(P[c+1]-P[a+1])}
    return other(x,z)}}
