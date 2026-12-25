// Unit markers, after the public military map signs: a blue box is ours, a red diamond is theirs, so colour is never the only clue
// a white cross on green: medicine. Never a red cross, which is protected by law
export function cross(g,x,y,r){g.fillStyle='#2f7a4b';g.fillRect(x-r,y-r,r*2,r*2);g.fillStyle='#fff';g.fillRect(x-r*.27,y-r*.77,r*.54,r*1.54);g.fillRect(x-r*.77,y-r*.27,r*1.54,r*.54)}
export function sign(g,kind,x,y,k,side,line){const w=side?11*k:13*k,h=side?11*k:9*k;g.beginPath();if(side){g.moveTo(x,y-h*1.35);g.lineTo(x+w*1.35,y);g.lineTo(x,y+h*1.35);g.lineTo(x-w*1.35,y);g.closePath()}else g.rect(x-w,y-h,w*2,h*2);
  g.fillStyle=side?'#c8483c':'#3f83b8';g.fill();g.lineWidth=line;g.strokeStyle='#14110d';g.stroke();g.save();g.clip();g.strokeStyle=g.fillStyle='#fff';g.lineWidth=1.7*k;g.beginPath();const a=side?7.4*k:7.6*k,b=side?4.6*k:4.8*k;
  if(kind==='medic')cross(g,x,y,6*k);if(kind==='hospital'){cross(g,x,y+1.5*k,5*k);g.strokeStyle='#fff';g.lineWidth=1.7*k;g.moveTo(x-7*k,y-2*k);g.lineTo(x,y-7*k);g.lineTo(x+7*k,y-2*k);g.stroke();g.beginPath()}
  if(kind==='armour'||kind==='mech')g.ellipse(x,y,a,b,0,0,7);if(kind==='foot'||kind==='mech'){const u=side?8*k:w,v=side?8*k:h;g.moveTo(x-u,y-v);g.lineTo(x+u,y+v);g.moveTo(x-u,y+v);g.lineTo(x+u,y-v)}
  if(kind==='scout'){const u=side?8*k:w,v=side?8*k:h;g.moveTo(x-u,y+v);g.lineTo(x+u,y-v)}
  if(kind==='air'){g.moveTo(x-a,y+b+1*k);g.quadraticCurveTo(x,y-b*2,x+a,y+b+1*k)}if(kind==='hq'){g.moveTo(x-a*.6,y+b);g.lineTo(x-a*.6,y-b);g.lineTo(x+a*.8,y-b*.35);g.lineTo(x-a*.6,y+b*.2)}g.stroke();
  if(kind==='mg'){g.beginPath();g.moveTo(x,y+b+1*k);g.lineTo(x,y-b-1*k);g.moveTo(x-3*k,y-b+2*k);g.lineTo(x,y-b-1*k);g.lineTo(x+3*k,y-b+2*k);g.moveTo(x-3.5*k,y+1*k);g.lineTo(x+3.5*k,y+1*k);g.moveTo(x-5*k,y+b);g.lineTo(x+5*k,y+b);g.stroke()}
  if(kind==='rocket'){g.beginPath();g.moveTo(x-a,y+b+1*k);g.lineTo(x,y-b-1*k);g.lineTo(x+a,y+b+1*k);g.stroke()}
  if(kind==='sniper'){g.beginPath();g.arc(x,y,4.2*k,0,7);g.moveTo(x-a,y);g.lineTo(x+a,y);g.moveTo(x,y-6*k);g.lineTo(x,y+6*k);g.stroke()}
  if(kind==='heli'){g.beginPath();g.moveTo(x-a,y-b);g.lineTo(x,y);g.lineTo(x-a,y+b);g.closePath();g.moveTo(x+a,y-b);g.lineTo(x,y);g.lineTo(x+a,y+b);g.closePath();g.fill()}
  const box=(l,t,w,h)=>g.rect(x+l*k,y+t*k,w*k,h*k);g.beginPath();
  if(kind==='engineer'){g.lineWidth=2*k;g.moveTo(x-a,y+b);g.lineTo(x-a,y-b*.7);g.lineTo(x+a,y-b*.7);g.lineTo(x+a,y+b);g.moveTo(x,y-b*.7);g.lineTo(x,y+b*.7);g.stroke()}
  if(kind==='truck'){box(-7,-4,8.5,6);box(2.5,-2,4,4);g.fill();g.beginPath();for(const w of[-4.5,4])g.arc(x+w*k,y+3.6*k,1.7*k,0,7);g.fill()}
  if(kind==='supply'){box(-5.5,.4,5,4.2);box(.5,.4,5,4.2);box(-2.5,-4.6,5,4.2);g.fill()}
  if(kind==='power'){for(const[u,v]of[[1.5,-6],[-4,1],[-.6,1],[-1.5,6],[4,-1.2],[.6,-1.2]])g.lineTo(x+u*k,y+v*k);g.closePath();g.fill()}
  if(kind==='barracks'){g.moveTo(x-6.5*k,y+4.5*k);g.lineTo(x,y-5*k);g.lineTo(x+6.5*k,y+4.5*k);g.closePath();g.fill()}
  if(kind==='factory'){for(const[u,v]of[[-6.5,4.5],[-6.5,-4],[-2,-.8],[-2,-4],[2.5,-.8],[2.5,-4],[6.5,-1],[6.5,4.5]])g.lineTo(x+u*k,y+v*k);g.closePath();g.fill()}
  if(kind==='jet'){for(const[u,v]of[[0,-7],[1.3,-2],[7,2.6],[7,4],[1.4,2.8],[1.2,4.6],[3.2,6.2],[-3.2,6.2],[-1.2,4.6],[-1.4,2.8],[-7,4],[-7,2.6],[-1.3,-2]])g.lineTo(x+u*k,y+v*k);g.closePath();g.fill()}
  if(kind==='giant'){for(const[u,v]of[[0,-6.6],[1.2,-5],[1.2,-2],[8.4,-.8],[8.4,1],[1.2,.8],[.9,4],[3.8,5],[3.8,6.2],[-3.8,6.2],[-3.8,5],[-.9,4],[-1.2,.8],[-8.4,1],[-8.4,-.8],[-1.2,-2],[-1.2,-5]])g.lineTo(x+u*k,y+v*k);g.closePath();g.fill()}
  if(kind==='airfield'){g.lineWidth=2*k;g.moveTo(x-3.6*k,y+5*k);g.lineTo(x-1.4*k,y-5*k);g.moveTo(x+3.6*k,y+5*k);g.lineTo(x+1.4*k,y-5*k);g.moveTo(x,y+4.6*k);g.lineTo(x,y+1.8*k);g.moveTo(x,y-.4*k);g.lineTo(x,y-2.8*k);g.stroke()}
  if(kind==='heliport'){g.lineWidth=2.2*k;g.moveTo(x-3.5*k,y-5*k);g.lineTo(x-3.5*k,y+5*k);g.moveTo(x+3.5*k,y-5*k);g.lineTo(x+3.5*k,y+5*k);g.moveTo(x-3.5*k,y);g.lineTo(x+3.5*k,y);g.stroke()}
  if(kind==='radar'){g.lineWidth=2*k;g.arc(x-1*k,y-1.5*k,5*k,.15*Math.PI,1.15*Math.PI);g.closePath();g.fill();g.beginPath();g.moveTo(x-1*k,y+2*k);g.lineTo(x-1*k,y+5.4*k);g.moveTo(x-4.4*k,y+5.2*k);g.lineTo(x+2.4*k,y+5.2*k);g.moveTo(x-.5*k,y-2*k);g.lineTo(x+4*k,y-5.6*k);g.stroke()}
  if(kind==='lab'){box(-2.9,-6.2,5.8,1.7);for(const[u,v]of[[-1.7,-5],[-1.7,-1.6],[-5.6,4.2],[-4.7,5.8],[4.7,5.8],[5.6,4.2],[1.7,-1.6],[1.7,-5]])g[u===-1.7&&v===-5?'moveTo':'lineTo'](x+u*k,y+v*k);g.closePath();g.fill()}
  if(kind==='sam'){g.lineWidth=2*k;g.moveTo(x-a,y+b+1*k);g.quadraticCurveTo(x,y-b*2,x+a,y+b+1*k);g.moveTo(x,y+b+1*k);g.lineTo(x,y-b-1*k);g.moveTo(x-2.8*k,y-b+2*k);g.lineTo(x,y-b-1.2*k);g.lineTo(x+2.8*k,y-b+2*k);g.stroke()}
  if(kind==='drone'){for(const[u,v]of[[0,-5.6],[1.1,-1.8],[8,-.4],[8,.9],[1,1],[.8,3.6],[3,5.2],[-3,5.2],[-.8,3.6],[-1,1],[-8,.9],[-8,-.4],[-1.1,-1.8]])g.lineTo(x+u*k,y+v*k);g.closePath();g.fill()}
  if(kind==='post'){box(-7,-1.2,9,3.6);box(3,-.4,3.8,2.8);g.fill();g.beginPath();for(const w of[-4.5,4])g.arc(x+w*k,y+3.8*k,1.6*k,0,7);g.fill();g.beginPath();g.lineWidth=1.5*k;g.moveTo(x-4*k,y-1*k);g.lineTo(x-4*k,y-6.4*k);g.stroke();g.beginPath();g.moveTo(x-4*k,y-6.4*k);g.lineTo(x+1.4*k,y-4.8*k);g.lineTo(x-4*k,y-3.2*k);g.closePath();g.fill()}
  if(kind==='bunker'){g.moveTo(x-6.5*k,y+4.5*k);g.lineTo(x-6.5*k,y-1*k);g.quadraticCurveTo(x,y-7*k,x+6.5*k,y-1*k);g.lineTo(x+6.5*k,y+4.5*k);g.closePath();g.fill()}
  if(kind==='nest'){g.lineWidth=2.4*k;g.arc(x,y+1*k,5.5*k,-.75*Math.PI,.75*Math.PI);g.moveTo(x-3*k,y+1*k);g.lineTo(x+8*k,y+1*k);g.stroke()}
  if(kind==='tower'){g.lineWidth=1.8*k;g.moveTo(x-5*k,y+5.5*k);g.lineTo(x-2*k,y-2*k);g.moveTo(x+5*k,y+5.5*k);g.lineTo(x+2*k,y-2*k);g.moveTo(x-3.5*k,y+2*k);g.lineTo(x+3.5*k,y+2*k);g.stroke();g.beginPath();g.rect(x-4*k,y-6*k,8*k,4*k);g.fill()}
  if(kind==='repair'){g.lineWidth=2.6*k;g.moveTo(x-3.2*k,y+3.2*k);g.lineTo(x+2.4*k,y-2.4*k);g.stroke();for(const[u,v,t]of[[3.6,-3.6,-Math.PI/4],[-4,4,Math.PI*.75]]){g.beginPath();g.arc(x+u*k,y+v*k,2.6*k,t+.75,t-.75+Math.PI*2);g.lineWidth=2*k;g.stroke()}}
  g.restore()}
// a supply cache or an oil well: a round sign, sand coloured until a side holds it. share: how much is left, drawn as an arc round the edge
export function place(g,kind,x,y,k,side,share=1){g.save();g.beginPath();g.arc(x,y,11*k,0,7);g.fillStyle=side===0?'#3f83b8':side===1?'#c8483c':share>0?'#7c6a48':'#4a4336';g.fill();g.lineWidth=1.6;g.strokeStyle='#14110d';g.stroke();g.beginPath();
  if(kind==='cache'){g.beginPath();g.arc(x,y,11*k,-Math.PI/2,-Math.PI/2+Math.PI*2*share);g.lineWidth=2.4*k;g.strokeStyle='#ffe3b0';g.stroke()}glyph(g,kind,x,y,k*.92);g.restore()}
const glyph=(g,kind,x,y,k)=>{g.fillStyle='#fff';g.beginPath();if(kind==='cache'){for(const[l,t]of[[-5.5,.4],[.5,.4],[-2.5,-4.6]])g.rect(x+l*k,y+t*k,5*k,4.2*k)}else{g.moveTo(x,y-6*k);g.bezierCurveTo(x+6.5*k,y+1.5*k,x+4*k,y+5.5*k,x,y+5.5*k);g.bezierCurveTo(x-4*k,y+5.5*k,x-6.5*k,y+1.5*k,x,y-6*k)}g.fill()};
