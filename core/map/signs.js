// Unit markers, after the public military map signs: a blue box is ours, a red diamond is theirs, so colour is never the only clue
export function sign(g,kind,x,y,k,side,line){const w=side?11*k:13*k,h=side?11*k:9*k;g.beginPath();if(side){g.moveTo(x,y-h*1.35);g.lineTo(x+w*1.35,y);g.lineTo(x,y+h*1.35);g.lineTo(x-w*1.35,y);g.closePath()}else g.rect(x-w,y-h,w*2,h*2);
  g.fillStyle=side?'#c8483c':'#3f83b8';g.fill();g.lineWidth=line;g.strokeStyle='#14110d';g.stroke();g.save();g.clip();g.strokeStyle=g.fillStyle='#fff';g.lineWidth=1.7*k;g.beginPath();const a=side?7.4*k:7.6*k,b=side?4.6*k:4.8*k;
  if(kind==='armour'||kind==='mech')g.ellipse(x,y,a,b,0,0,7);if(kind==='foot'||kind==='mech'){const u=side?8*k:w,v=side?8*k:h;g.moveTo(x-u,y-v);g.lineTo(x+u,y+v);g.moveTo(x-u,y+v);g.lineTo(x+u,y-v)}
  if(kind==='air'){g.moveTo(x-a,y+b+1*k);g.quadraticCurveTo(x,y-b*2,x+a,y+b+1*k)}if(kind==='hq'){g.moveTo(x-a*.6,y+b);g.lineTo(x-a*.6,y-b);g.lineTo(x+a*.8,y-b*.35);g.lineTo(x-a*.6,y+b*.2)}g.stroke();
  if(kind==='rocket'){g.beginPath();g.moveTo(x-a,y+b+1*k);g.lineTo(x,y-b-1*k);g.lineTo(x+a,y+b+1*k);g.stroke()}
  if(kind==='heli'){g.beginPath();g.moveTo(x-a,y-b);g.lineTo(x,y);g.lineTo(x-a,y+b);g.closePath();g.moveTo(x+a,y-b);g.lineTo(x,y);g.lineTo(x+a,y+b);g.closePath();g.fill()}g.restore()}
