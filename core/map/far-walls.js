// The walls as they are seen from far away: every wall texture in one small picture (assets/map/buildings/far.webp, made by tools/far-walls.py).
// The town and the bridge start with these. Their full pictures are 12 MB and come when the camera gets near
import * as THREE from 'three';
export const S=128; // pixels a side
// the order in the picture, the same as WALLS in buildings.js
export const ORDER=['stained','damaged','concrete','plaster','brick','block','tiles','section','debris','rooftiles','corrugated','rust','shutter','planks','paintwood','roof','stone'];
// the full pictures show more than these from this near, in metres
export const FULL=70;
// one stack of colours and one of bumps and roughness, in the order of names
export async function farWalls(base,names){const i=new Image();i.src=base+'buildings/far.webp';await i.decode();const n=ORDER.length,W=S*n,c=document.createElement('canvas');c.width=W;c.height=S*4;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,W,S*4).data,size=S*S*4,col=new Uint8Array(size*names.length).fill(255),srf=new Uint8Array(size*names.length).fill(255),mean=[];
  // rows are turned over because pictures start at the top and textures at the bottom
  names.forEach((name,k)=>{const at=ORDER.indexOf(name)*S,sum=new THREE.Vector3(),one=new THREE.Color();if(at<0)throw new Error('no '+name+' in far.webp');for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=k*size+((S-1-y)*S+x)*4,p=(y*W+at+x)*4;for(let e=0;e<3;e++){col[o+e]=d[p+e];srf[o+e]=d[p+(e+1)*S*W*4]}one.setRGB(d[p]/255,d[p+1]/255,d[p+2]/255,THREE.SRGBColorSpace);sum.x+=one.r;sum.y+=one.g;sum.z+=one.b}mean.push(sum.divideScalar(S*S))});
  const stack=(d,n,colour)=>{const t=new THREE.DataArrayTexture(d,S,S,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(colour)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
  return{col,srf,mean,size,stack}}
// asks for something once, and again a little later when the line fails
export function whenNear(what,get){let asked=false,again=0;return near=>{if(asked||!near()||performance.now()<again)return;asked=true;get().catch(e=>{console.warn(what+' not yet:',e.message||e);asked=false;again=performance.now()+5000})}}
