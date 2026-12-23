// Shared palette and small parts. Units take every colour from here, so the armies stay consistent.
import * as THREE from 'three';
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
// mat(colour, roughness, metalness, paint): paint 1 = weathered vehicle paint, 0 = everything else
const mat=(h,r,m=0,p=0)=>({c:lin(h),r,m,p});

export const PAINT={
  usa:{main:mat('#998668',.72,0,1),dark:mat('#8c795a',.78,0,1),panel:mat('#8d7852',.85,0,1)},   // desert tan
  usaAir:{main:mat('#171d21',.70,0,1),dark:mat('#11161a',.76,0,1),panel:mat('#0d1114',.82,0,1)}, // matte black, for USA helicopters
  usaJet:{main:mat('#636c72',.56,.12,.22),dark:mat('#434b51',.60,.12,.22),panel:mat('#525b61',.62,.10,.22),light:mat('#818a8e',.58,.08,.22)}, // two-tone grey with pale edges, for USA jets. Low paint number: a smooth skin with few chips
  russia:{main:mat('#47533a',.76,0,1),dark:mat('#3b4631',.82,0,1),panel:mat('#343e2c',.87,0,1)} // olive green
};
export const MAT={
  fitting:mat('#2b2a27',.6,.35),steel:mat('#56504a',.45,.8),track:mat('#4a4038',.62,.55),rubber:mat('#211f1d',.92),
  gunmetal:mat('#232425',.42,.7),hole:mat('#050505',1),glass:mat('#0c1a22',.06,.1),optic:mat('#3a1c12',.05,.4),
  olive:mat('#4c4d34',.95),canvas:mat('#7d6c4b',.97),canvasDark:mat('#5b5642',.96),strap:mat('#2e2c22',.9),
  tailLight:mat('#5d0f0a',.25),headLight:mat('#cfcabb',.35),brass:mat('#8a6a2c',.35,.9)};

export function bolts(b,list,mat=MAT.steel,r=.018,h=.014){for(const[x,y,z,rx=0,rz=0]of list)b.at(x,y,z,rx,0,rz).post(0,0,0,r,h,mat,6,.003).pop()}

// People: uniform, kit and skin. The last number picks the surface: 1 to 1.9 camouflage (the fraction shifts the pattern
// so pouches don't line up with the shirt), .5 plain cloth or webbing, .25 skin, 0 hard kit.
export const camo=(shift=0)=>mat('#ffffff',.93,0,1+shift%10*.09);
export const CLOTH={
  webbing:mat('#665a3f',.95,0,.5),webbingDark:mat('#4a4431',.95,0,.5),glove:mat('#5e4f38',.88,0,.5),gaiter:mat('#5a553c',.97,0,.5),
  boot:mat('#5f4930',.86,0,.5),sole:mat('#2a231c',.99,0,.5),skin:mat('#8f6a54',.52,0,.25),
  hard:mat('#6d6146',.66,0,0),black:mat('#1d1d1c',.62,0,0),lens:mat('#0a0c0e',.07,.2,0),polymer:mat('#25241f',.55,0,0),earth:mat('#6a573c',.6,0,0)};
// Russian kit: greener webbing, near-black boots, black weapon furniture
export const CLOTH_RUSSIA={...CLOTH,webbing:mat('#4b4f37',.95,0,.5),webbingDark:mat('#33362a',.95,0,.5),glove:mat('#33352b',.88,0,.5),gaiter:mat('#3c4231',.97,0,.5),
  boot:mat('#2b2520',.985,0,.5),sole:mat('#191715',.99,0,.5),hard:mat('#454b35',.68,0,0),earth:mat('#1f2020',.58,0,0)};
// camouflage colours: ground, second, green, brown, twig, light fleck
export const CAMO={usa:['#8d8163','#787255','#646549','#66563f','#443a2c','#a0957a'],russia:['#6c7152','#5a6343','#47543a','#50472f','#2b2f23','#7f805f']};
// armies whose camouflage is made of small squares: the size of one square in metres
export const CAMO_PIXEL={russia:.0068};
// subdued flag patch for the sleeve; back = mirrored, as worn on the right arm
export const flagPatch=(w,h,back)=>decal((g,W,H)=>{const a='#3a3527',b='#94866a';g.fillStyle=b;g.fillRect(0,0,W,H);g.fillStyle=a;for(let i=0;i<13;i+=2)g.fillRect(0,i*H/13,W,H/13);const u=W*.4;g.fillRect(back?W-u:0,0,u,H*7/13);
  g.fillStyle=b;for(let r=0;r<9;r++)for(let c=0;c<(r%2?5:6);c++){g.beginPath();g.arc((back?W-u:0)+u*(c+(r%2?1:.5))/6,H*7/13*(r+.5)/9,W*.011,0,7);g.fill()}},w,h);

// worn three-stripe patch for the Russian sleeve
export const flagRussia=(w,h)=>decal((g,W,H)=>{['#aaa797','#2c3f5e','#6e2a25'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*H/3,W,H/3)});g.fillStyle='#2c3024';for(const y of[0,H*.95])g.fillRect(0,y,W,H*.05);for(const x of[0,W*.97])g.fillRect(x,0,W*.03,H)},w,h);

// Worn stencil marking on a flat plane
// wear is worked out from the size and seed, never at random, so every player and every export gets the same marking
export function decal(draw,w,h,pw=256,seed=1){let q=(seed*7919+Math.round(w*1e4)*31+Math.round(h*1e4))|0;const rnd=()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const c=document.createElement('canvas');c.width=pw;c.height=pw*h/w;const g=c.getContext('2d');draw(g,c.width,c.height);
  g.globalCompositeOperation='destination-out';for(let i=0;i<260;i++){g.globalAlpha=rnd()*.5;g.beginPath();g.arc(rnd()*c.width,rnd()*c.height,rnd()**3*5,0,7);g.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.85,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false}));m.receiveShadow=true;return m}
