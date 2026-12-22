// Shared palette and small parts. Units take every colour from here, so the armies stay consistent.
import * as THREE from 'three';
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
// mat(colour, roughness, metalness, paint): paint 1 = weathered vehicle paint, 0 = everything else
const mat=(h,r,m=0,p=0)=>({c:lin(h),r,m,p});

export const PAINT={
  usa:{main:mat('#998668',.72,0,1),dark:mat('#8c795a',.78,0,1),panel:mat('#8d7852',.85,0,1)},   // desert tan
  russia:{main:mat('#565b3c',.74,0,1),dark:mat('#494e34',.80,0,1),panel:mat('#40452f',.85,0,1)} // olive green
};
export const MAT={
  fitting:mat('#2b2a27',.6,.35),steel:mat('#56504a',.45,.8),track:mat('#4a4038',.62,.55),rubber:mat('#211f1d',.92),
  gunmetal:mat('#232425',.42,.7),hole:mat('#050505',1),glass:mat('#0c1a22',.06,.1),optic:mat('#3a1c12',.05,.4),
  olive:mat('#4c4d34',.95),canvas:mat('#7d6c4b',.97),canvasDark:mat('#5b5642',.96),strap:mat('#2e2c22',.9),
  tailLight:mat('#5d0f0a',.25),headLight:mat('#cfcabb',.35),brass:mat('#8a6a2c',.35,.9)};

export function bolts(b,list,mat=MAT.steel,r=.018,h=.014){for(const[x,y,z,rx=0,rz=0]of list)b.at(x,y,z,rx,0,rz).post(0,0,0,r,h,mat,6,.003).pop()}

// Worn stencil marking on a flat plane
export function decal(draw,w,h,pw=256){const c=document.createElement('canvas');c.width=pw;c.height=pw*h/w;const g=c.getContext('2d');draw(g,c.width,c.height);
  g.globalCompositeOperation='destination-out';for(let i=0;i<260;i++){g.globalAlpha=Math.random()*.5;g.beginPath();g.arc(Math.random()*c.width,Math.random()*c.height,Math.random()**3*5,0,7);g.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.85,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false}));m.receiveShadow=true;return m}
