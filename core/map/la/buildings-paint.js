// The one material every LA building shares. Wall textures come from assets/map/buildings, one stack for colour and one for bumps. Windows far away are painted here, from the grid each wall carries.
// Adapted from core/map/buildings.js, with windows, shingles, gravel and awning stripes added.
import * as THREE from 'three';
import {noise} from '../buildings-geo.js';
import {PAT} from './buildings-kit.js';
// file, metres one tile covers. In the order of LAYER in buildings-geo.js, then gravel from the ground's set
const WALLS=[['stained',3],['damaged',1.85],['concrete',3],['plaster',2],['brick',3],['block',2],['tiles',1.5],['section',2.12],['debris',2],['rooftiles',2.5],['corrugated',1.8],['rust',2],['shutter',1.9],['planks',2],['paintwood',1.6],['roof',5],['stone',2],['gravel',2.4]];
const picture=url=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Missing building texture '+url));i.src=url});
const canvas=document.createElement('canvas'),pen=canvas.getContext('2d',{willReadFrequently:true});
const pixels=(img,w,h)=>{canvas.width=w;canvas.height=h;pen.imageSmoothingQuality='high';pen.drawImage(img,0,0,w,h);return pen.getImageData(0,0,w,h).data};
function stack(size,count,colour){const t=new THREE.DataArrayTexture(new Uint8Array(size*size*4*count),size,size,count);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(colour)t.colorSpace=THREE.SRGBColorSpace;return t}
export async function textures(base,low){const S=low?512:1024,N0=low?256:512,n=WALLS.length,col=stack(S,n,1),surf=stack(low?N0:S,n-1),Q=low?N0:S; // phones get smaller bumps
  // rows are turned over because pictures start at the top and textures at the bottom
  await Promise.all(WALLS.map(async([f],k)=>{const g=f==='gravel',[c,m]=await Promise.all([picture(base+(g?'ground/gravel-color.webp':'buildings/'+f+'_c.webp')),g?null:picture(base+'buildings/'+f+'_n.webp')]),d=pixels(c,S,S);for(let y=0;y<S;y++)col.image.data.set(d.subarray(y*S*4,(y+1)*S*4),k*S*S*4+(S-1-y)*S*4);
    if(m){const s=pixels(m,Q,Q*3),o=surf.image.data,a=k*Q*Q*4;for(let y=0;y<Q;y++)for(let x=0;x<Q;x++){const i=a+((Q-1-y)*Q+x)*4,j=(y*Q+x)*4;o[i]=s[j];o[i+1]=s[j+Q*Q*4];o[i+2]=s[j+Q*Q*8];o[i+3]=255}}await new Promise(r=>setTimeout(r))}));canvas.width=0;
  const N=256,d=new Uint8Array(N*N*4),tile=(x,y,p,s)=>{const f=(a,b)=>noise(a*p,b*p,s),u=x/N,v=y/N;return f(u,v)*(1-u)*(1-v)+f(u-1,v)*u*(1-v)+f(u,v-1)*(1-u)*v+f(u-1,v-1)*u*v},st=v=>Math.max(0,Math.min(255,((v-.5)*1.9+.5)*255));
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;d[i]=st(tile(x,y,5,1)*.55+tile(x,y,11,2)*.3+tile(x,y,25,3)*.15);d[i+1]=st(tile(x,y,14,4)*.6+tile(x,y,37,5)*.4);d[i+2]=st(tile(x,y,60,6)*.5+tile(x,y,120,7)*.5);d[i+3]=255}
  const grain=new THREE.DataTexture(d,N,N);grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.magFilter=THREE.LinearFilter;grain.minFilter=THREE.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.anisotropy=8;
  for(const t of[col,surf,grain])t.needsUpdate=true;return{col,surf,grain,mb:(S*S*n+Q*Q*(n-1)+N*N)*4*4/3/1048576}}

export function material(tex){
  const uniforms={tCol:{value:tex.col},tSurf:{value:tex.surf},tGrain:{value:tex.grain},uSize:{value:WALLS.map(w=>w[1])},uWinA:{value:PAT.map(p=>new THREE.Vector4(...(p?p.slice(0,4):[0,0,0,0])))},uWinB:{value:PAT.map(p=>new THREE.Vector4(...(p?p.slice(4,7):[1,1,0]),0))}},n=WALLS.length,w=PAT.length;
  const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9,metalness:0,shadowSide:THREE.DoubleSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);
    s.vertexShader='attribute vec4 tint;attribute vec4 info;attribute vec4 win;varying vec2 vM;varying float vHigh;varying float vAO;varying vec4 vQ;varying vec3 vTint;varying float vUp;varying vec4 vWin;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=uv;vHigh=position.y;vAO=tint.a;vTint=tint.rgb;vQ=info;vUp=normal.y;vWin=win;');
    s.fragmentShader=`uniform highp sampler2DArray tCol,tSurf;uniform sampler2D tGrain;uniform float uSize[${n}];uniform vec4 uWinA[${w}],uWinB[${w}];
varying vec2 vM;varying float vHigh;varying float vAO;varying vec4 vQ;varying vec3 vTint;varying float vUp;varying vec4 vWin;
vec2 gX,gY;
vec4 bTex(float l,vec2 m){float s=1./uSize[int(l+.5)];return textureGrad(tCol,vec3(m*s,l),gX*s,gY*s);}
vec4 bSurf(float l,vec2 m){if(l>16.5)l=7.;float s=1./uSize[int(l+.5)];return textureGrad(tSurf,vec3(m*s,l),gX*s,gY*s);}
vec3 bNormal(vec3 N,vec2 t,vec3 view){vec3 q0=dFdx(-view),q1=dFdy(-view),a=cross(q1,N),b=cross(N,q0),T=a*gX.x+b*gY.x,B=a*gX.y+b*gY.y;float d=max(dot(T,T),dot(B,B));if(d<=0.)return N;float k=inversesqrt(d);vec3 r=T*(t.x*k)+B*(t.y*k)+N*max(.2,sqrt(max(0.,1.-dot(t,t))));float l=dot(r,r);return l>1e-8?r*inversesqrt(l):N;}
float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
float span(float x,float a,float b,float e){return clamp((x-a)/e+.5,0.,1.)*clamp((b-x)/e+.5,0.,1.);}
`+s.fragmentShader.replace('#include <map_fragment>',`
    gX=dFdx(vM);gY=dFdy(vM);vec2 wE=max(fwidth(vWin.xy),vec2(1e-4));float bAO=clamp(vAO,0.,1.),lay=floor(vQ.x*255.+.5),wear=clamp(vQ.y,0.,1.),shine=clamp(vQ.z,0.,1.),smoothed=0.,dusty=clamp(vQ.w,0.,1.);vec3 tone=clamp(vTint,0.,1.);
    vec4 n0=texture2D(tGrain,vM*.071),n1=texture2D(tGrain,vM*.31+.37),fine=texture2D(tGrain,vM*1.55);vec3 col,srf;float bed=lay;
    if(lay<.5){ // rendered wall: calm paint, then stains, then render coming away
      float a=n0.r*.65+n1.g*.35,b=n0.g*.6+n1.r*.4,st=smoothstep(.78-wear*.5,1.02-wear*.5,a+.06)*.85,br=smoothstep(1.02-wear*.62,1.1-wear*.62,b+.02)*step(.4,wear);
      col=bTex(3.,vM).rgb*vec3(1.24,1.27,1.27);srf=bSurf(3.,vM).rgb;if(st>.01){vec3 old=bTex(0.,vM).rgb;old=mix(old,vec3(dot(old,vec3(.35,.5,.15))),.62)*1.13;col=mix(col,old,st);srf=mix(srf,bSurf(0.,vM).rgb,st);}
      col*=tone;if(br>.01){vec3 d=bTex(1.,vM).rgb;col=mix(col,d*mix(vec3(1.08,1.,.92),tone*1.25,.45),br);srf=mix(srf,bSurf(1.,vM).rgb,br);}}
    else if(lay>17.5&&lay<18.5){ // shingles: short rows, each piece its own shade, fading out far away
      float row=floor(vM.y/.17),u=vM.x/.32+h2(vec2(row,3.))*7.,v=fract(vM.y/.17),far=clamp(fwidth(vM.y)/.11,0.,1.);col=bTex(7.,vM).rgb*1.55*tone;col*=mix(.74+.5*h2(vec2(floor(u),row)),1.,far*.75);col*=mix(1.-.5*smoothstep(.2,.0,v)-.35*step(abs(fract(u)-.5),.03),.86,far);srf=bSurf(7.,vM).rgb;}
    else if(lay>18.5){float f=fract(vM.x/.7),e=clamp(fwidth(vM.x)/.7,.01,1.);col=bTex(3.,vM).rgb*1.2*mix(tone,vec3(.80,.74,.62),span(f,.25,.75,e));srf=vec3(.5,.5,.9);}
    else{col=bTex(lay,vM).rgb;if(lay>8.5&&lay<9.5)col=mix(col,vec3(dot(col,vec3(.33))),.3)*1.12;col*=tone;srf=bSurf(lay,vM).rgb;if(lay>14.5&&lay<15.5)col=mix(col,vec3(dot(col,vec3(.33))),.6);if(lay>1.5&&lay<2.5)col=mix(col*1.5,bTex(3.,vM*.77).rgb*tone,.55);if(lay>16.5)col*=1.15;if(lay>13.5&&lay<14.5)col=mix(col,vec3(dot(bTex(lay,vM).rgb,vec3(.3,.55,.15)))*tone,.8)*1.45;
      if(lay>3.5&&lay<4.5)col=mix(col,vec3(dot(col,vec3(.4,.45,.15))*1.08),.38);
      if(wear>.01){vec4 br=texture2D(tGrain,vM*vec2(.019,.023)+.31),run=texture2D(tGrain,vM*vec2(.47,.031)+.7);float cov=smoothstep(.25,1.05,br.r*.5+run.r*.35+n1.g*.25)*min(1.,wear*2.6);col=mix(col,dot(col,vec3(.33))*vec3(.80,.66,.52),cov*.6);}}
    col*=.88+.24*n0.r;col*=.90+.20*n1.g;col*=.86+.28*fine.b;
    float level=smoothstep(.93,.99,vUp)*dusty*(lay>7.5&&lay<8.5?0.:1.);if(level>.01&&vHigh>2.){ // roofs: where rain has stood, and streaks of soot and dust from the hills
      vec4 br=texture2D(tGrain,vM*.027+.13);float pv=br.r*.62+br.g*.25+n1.r*.13,pool=smoothstep(.56,.66,pv);col*=1.-(pool*.16+smoothstep(.03,.0,abs(pv-.575))*.12)*level;col*=1.-.22*level*smoothstep(.2,1.2,texture2D(tGrain,vM*.017+.6).r+n1.g*.25);}
    // painted windows
    float pat=mod(floor(vWin.z+.5),32.);if(pat>.5){float z=floor(vWin.z+.5),rows=floor(z/2048.+.0001),cells=floor(mod(z,2048.)/32.+.0001);vec2 c=floor(vWin.xy),q=vWin.xy-c;
      if(c.x>=0.&&c.x<cells&&c.y>=0.&&c.y<rows){vec4 R=uWinA[int(pat+.5)],S=uWinB[int(pat+.5)];float sd=floor(vWin.w+.5),hurt=mod(sd,4.),r1=h2(c+sd*.37+1.),r2=h2(c.yx*3.1+sd*.53+9.),r3=h2(c*5.7+sd*.71+4.);
        float inx=span(q.x,R.x,R.y,wE.x),iny=span(q.y,R.z,R.w,wE.y),in0=inx*iny;vec2 p=clamp((q-R.xz)/(R.yw-R.xz),0.,1.),pe=wE/(R.yw-R.xz);
        // stains under the sill, soot over a burnt-out window, dark panels between the floors on the old towers
        col*=1.-.16*inx*(1.-smoothstep(R.z-.3,R.z,q.y))*0.-.2*inx*step(q.y,R.z)*n1.r;if(S.z>2.5&&S.z<3.5)col=mix(col,col*vec3(.50,.50,.46),inx*(1.-iny));
        bool gone=hurt>.5&&r3<.55;if(gone&&r1<.6){float up=clamp((q.y-R.z)/(1.02-R.z),0.,1.);col*=1.-.82*inx*smoothstep(1.,.35,up*(.7+.6*n1.r));}
        if(S.z<.5||S.z>2.5){vec3 glass=mix(vec3(.018,.021,.023),vec3(.05,.045,.036),r2);float blind=step(r1,.45)*step(1.-r2*.95,p.y),dim=1.-.55*smoothstep(.80,.93,p.y)-.3*smoothstep(.10,.02,p.x);
            glass=mix(glass,vec3(.30,.26,.20)*(.6+.5*r3),blind*.8)*dim;glass=mix(glass,vec3(.17,.14,.10),smoothstep(.55,.95,n1.r)*.35);float mx=abs(fract(p.x*S.x+.5)-.5)/S.x,my=abs(fract(p.y*S.y+.5)-.5)/S.y,fr=max(1.-smoothstep(.022,.03+pe.x,mx),1.-smoothstep(.022,.03+pe.y,my));fr*=clamp(1.3-pe.x*S.x*2.,0.2,1.);
            if(gone){glass=vec3(.012,.011,.010);fr*=step(.5,r2)*.6;}glass=mix(glass,(mod(sd,8.)<4.?vec3(.42,.38,.31):vec3(.16,.13,.10)),fr);col=mix(col,glass,in0);smoothed=in0;shine=mix(shine,gone?0.:mix(.92,.35,max(fr,blind*.5)),in0);
            if(S.z>3.5){float d=span(q.x,.07,.33,wE.x)*span(q.y,0.,.66,wE.y);col=mix(col,bTex(3.,vM).rgb*mix(vec3(.42,.20,.13),vec3(.13,.24,.24),step(.5,h2(vec2(sd,2.))))*(.8+.4*r1),d);}}
        else{vec3 leaf=S.z<1.5?bTex(14.,vM).rgb*mix(vec3(.55,.38,.28),vec3(.5,.6,.62),r1):bTex(12.,vM).rgb*mix(vec3(1.05,1.,.9),vec3(.7,.86,.86),r1);leaf*=1.-.5*smoothstep(.9,1.,p.y);col=mix(col,gone?vec3(.014):leaf,in0);if(S.z>1.5)srf=mix(srf,bSurf(12.,vM).rgb,in0);}}}
    float foot=smoothstep(.95,.0,vHigh+(n1.r-.5)*.9)*dusty,flatTop=smoothstep(.55,.95,vUp)*smoothstep(.2,1.3,n1.r*.6+n0.g*.45+fine.g*.25)*dusty;
    col=mix(col,mix(vec3(.40,.295,.195),vec3(.37,.315,.25),flatTop)*(.75+.5*fine.g),clamp(foot*.62*(1.-smoothed*.6)+flatTop*.42,0.,.8));diffuseColor.rgb*=col;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(srf.b*.9+.12+foot*.2,.35,1.),.10+.25*n1.r,shine);')
    .replace('#include <normal_fragment_maps>','normal=bNormal(normal,((srf.xy*2.-1.)*(lay>4.5&&lay<5.5||lay>7.5&&lay<8.5?.6:1.05)+vec2(fine.b-texture2D(tGrain,vM*1.55+vec2(.006,0.)).b,fine.b-texture2D(tGrain,vM*1.55+vec2(0.,.006)).b)*.42)*(1.-max(smoothed,step(.4,shine))*.92)*faceDirection,vViewPosition);')
    .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=bAO;reflectedLight.indirectSpecular*=bAO*bAO;')};
  m.customProgramCacheKey=()=>'la-building';return m}
