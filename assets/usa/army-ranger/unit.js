// US Army Ranger rifleman in fighting stance. x forward, y up, z right, metres.
import * as THREE from 'three';
import {Builder} from '../../../core/builder.js';
import {MAT,CLOTH,camo,flagPatch} from '../../../core/parts.js';
import {infantryMat} from '../../../core/world.js';
import {skin,skeleton,Poser,soldierClips} from '../../../core/soldier.js';
import {smin,smax,limb,ellipsoid,roundBox,placed,folds,sculpt,strap,joint} from '../../../core/sculpt.js';

export const meta={
  id:'army-ranger',name:'Army Ranger',faction:'usa',kind:'infantry',
  size:{weapon:.838},            // M4A1 with the stock extended, without the suppressor
  squad:5,contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://en.wikipedia.org/wiki/M4_carbine','https://en.wikipedia.org/wiki/75th_Ranger_Regiment','https://soldiersystems.net/2019/06/25/patrolling-is-better-when-youre/'],
  known:['Fingers do not move on their own; each hand moves as one piece','The resting pose is the aiming stance, not the arms-out pose some engines expect when sharing animations between characters','Face is covered by eyewear and a neck gaiter','Kit is generic rather than exact brands']
};
const {webbing:WEB,webbingDark:WEBD,glove:GLV,gaiter:GAI,boot:BOOT,sole:SOLE,skin:SKIN,hard:HARD,black:BLK,lens:LENS,polymer:POLY,earth:EARTH}=CLOTH,{gunmetal:GUN,steel:STEEL,hole:HOLE,glass:GLASS,optic:OPT}=MAT;
const E=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(1,1,1));
const go=(m,p)=>new THREE.Vector3(...p).applyMatrix4(m).toArray(),add=(a,b)=>a.map((v,i)=>v+b[i]),lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// ---------- pose
const T=E(.03,1.195,0,0,-.20,-.13);                                   // chest: leaning in, right shoulder back
const HD=E(...go(T,[.050,.378,.020]),.07,.02,-.06);                   // head, tilted to the rifle
const shR=go(T,[-.005,.175,.180]),shL=go(T,[.005,.175,-.180]);
const RD=[0,.035,-.055],butt=add(shR,[.095,.030,-.066]),rot=E(0,0,0,...RD),R=E(...add(butt,go(rot,[.24,0,0])),...RD); // rifle
const wrR=go(R,[-.060,-.118,.036]),wrL=go(R,[.212,-.090,-.048]);
const elR=joint(shR,wrR,.285,.255,[-.25,-1,.75]),elL=joint(shL,wrL,.285,.255,[.1,-1,-.42]);
const hip=[[0,.885,-.092],[0,.885,.092]],ank=[[.22,.10,-.145],[-.27,.10,.155]],yaw=[.07,-.62],knee=[joint(hip[0],ank[0],.43,.41,[1,0,-.12]),joint(hip[1],ank[1],.43,.41,[1,0,.55])];

function uniform(b){
  const bump=(c,w)=>t=>Math.exp(-(((t-c)/w)**2)),parts=[],F=[];
  const L=(a,c,ra,rb,amp,wave,env,seed)=>{const l=limb(a,c,ra,rb),f=folds(l,amp,wave,env,seed);return(x,y,z)=>{const d=l(x,y,z);return d>.03?d:d+f(x,y,z)}};
  for(const i of[0,1]){const h=hip[i],k=knee[i],a=ank[i],bl=lerp(k,a,.70),s=i*2.1+.4;
    const th=L(h,k,.098,.073,.0085,.085,t=>.25+.75*bump(.05,.22)(t)+.9*bump(.95,.2)(t),s),sh=L(k,bl,.071,.069,.0095,.07,t=>.3+.8*bump(.0,.2)(t)+1.1*bump(.95,.35)(t),s+1),cuff=ellipsoid(add(bl,[0,-.012,0]),[.078,.052,.078]);
    parts.push((x,y,z)=>smin(smin(th(x,y,z),sh(x,y,z),.03),cuff(x,y,z),.03))}
  const leg=(x,y,z)=>smin(parts[0](x,y,z),parts[1](x,y,z),.02);
  const pel=ellipsoid([-.005,.915,0],[.122,.13,.165]),chest=placed(ellipsoid([0,.05,0],[.118,.20,.172]),T),abd=placed(ellipsoid([0,-.13,0],[.112,.19,.152]),T),yoke=placed(limb([0,.175,-.13],[0,.175,.13],.066,.066),T);
  const arm=(s,e,w,q)=>{const u=L(s,e,.069,.056,.0075,.06,t=>.3+.5*bump(.1,.2)(t)+1.0*bump(.95,.22)(t),q),f=L(e,lerp(e,w,.90),.055,.040,.0065,.05,t=>.35+.9*bump(.02,.25)(t)+.6*bump(.95,.2)(t),q+1);return(x,y,z)=>smin(u(x,y,z),f(x,y,z),.022)};
  const aR=arm(shR,elR,wrR,1.2),aL=arm(shL,elL,wrL,3.1);
  const trunk=(x,y,z)=>smin(smin(smin(chest(x,y,z),abd(x,y,z),.06),pel(x,y,z),.05),yoke(x,y,z),.05)-.003*Math.sin(y*62+3*Math.sin(z*14+x*9))*Math.exp(-(((y-1.06)/.09)**2));
  const f=(x,y,z)=>{let d=y<1.02?smin(trunk(x,y,z),leg(x,y,z),.045):trunk(x,y,z);if(y>.95)d=smin(d,smin(aR(x,y,z),aL(x,y,z),.01),.028);return d};
  const inv=T.clone().invert(),v=new THREE.Vector3(),C=camo(0);
  sculpt(b,f,[-.46,.17,-.42],[.78,1.50,.48],.0209,C,(x,y,z)=>{v.set(x,y,z).applyMatrix4(inv);return v.y>-.13&&v.y<.12&&Math.abs(v.z)<.115&&Math.abs(v.x)<.125&&Math.abs(v.x)>.04});
}

function boots(b){for(const i of[0,1]){const m=E(ank[i][0],0,ank[i][2],0,yaw[i],0);b.push(m);
    const up=go(m.clone().invert(),lerp(ank[i],knee[i],.36)),sh=limb([-.002,.095,0],up,.047,.050),heel=ellipsoid([-.045,.048,0],[.044,.046,.036]),mid=limb([-.01,.066,0],[.095,.046,0],.046,.039),toe=ellipsoid([.135,.040,0],[.054,.036,.046]),so=roundBox([.044,.015,0],[.142,.015,.041],.012);
    const f=(x,y,z)=>Math.min(smin(smin(smin(sh(x,y,z),mid(x,y,z),.04),heel(x,y,z),.03),toe(x,y,z),.03)-.0035*(x<-.045&&y>.03&&y<.085?1:0)-.003*(x>.128&&y<.06?1:0)-.003*Math.exp(-(((y-.125)/.012)**2)),so(x,y,z)+.002*(Math.sin(x*190)>0&&y<.012?1:0));
    sculpt(b,f,[-.135,-.012,-.095],[.215,.262,.095],.0128,(x,y)=>y<.031?SOLE:BOOT);
    const LC=[[.092,.092,-1.0],[.074,.101,-.9],[.058,.114,-.7],[.047,.132,-.35],[.045,.152,-.1]];for(const[x,y,a]of LC){const k=Math.max(0,(y-.105)/(up[1]-.105));b.at(x+up[0]*k*.8,y,up[2]*k,0,0,a).box(0,0,0,.005,.007,.046,.0015,WEBD);b.pop()}
    b.pop()}}

function limbFrame(a,c,out){const y=new THREE.Vector3(...a).sub(new THREE.Vector3(...c)).normalize(),z=new THREE.Vector3(...out);z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);return new THREE.Matrix4().makeBasis(x,y,z).setPosition(...a)}
const ring=(rx,rz,y,n=14)=>Array.from({length:n},(_,i)=>{const a=i/n*6.283;return[Math.cos(a)*rx,y,Math.sin(a)*rz]}),radial=p=>[p.x,0,p.z];

function legKit(b){
  for(const i of[0,1]){const s=i?1:-1,m=limbFrame(hip[i],knee[i],[0,0,s]);b.push(m); // y runs up the thigh from the knee, z points outward
    b.at(.005,-.250,.068,.075,0,0).box(0,0,0,.106,.150,.036,.016,camo(2+i)).box(0,.056,.013,.112,.046,.014,.006,camo(4+i)).box(.032,.043,.021,.018,.018,.004,.002,WEB).box(-.032,.043,.021,.018,.018,.004,.002,WEB).pop();
    b.pop();
    const d=i?[.88,-.12,.46]:[.99,-.12,-.08],k=add(knee[i],d.map(v=>v*.063));b.at(...k,0,Math.atan2(-d[2],d[0]),-.18).push(new THREE.Matrix4().makeScale(1,1.16,.92));
    b.lathe([[-.030,.064],[.000,.062],[.020,.050],[.028,.030],[.030,0]],18,HARD).pop();b.box(.028,0,0,.008,.052,.034,.004,HARD);b.box(.022,.044,0,.012,.014,.052,.004,HARD);b.box(.022,-.044,0,.012,.014,.052,.004,HARD);b.pop();
    for(const o of[.042,-.050]){const c=add(knee[i],[0,o,0]);b.at(...c);strap(b,ring(.080,.080,0,10),.020,.004,WEBD,radial,true,14);b.pop()}}
}

function belt(b){
  b.at(.004,.985,0,0,-.08,-.06);strap(b,ring(.136,.176,0,16),.046,.010,camo(6),radial,true,26);strap(b,ring(.142,.182,0,16),.020,.004,WEB,radial,true,26);
  b.box(.146,0,0,.014,.040,.056,.004,BLK);
  for(const z of[-.075,-.118])b.at(Math.sqrt(1-(z/.18)**2)*.15,-.005,z,0,.55*(-z/.1),0).box(.012,0,0,.026,.095,.034,.006,camo(1-z*20)).box(.012,.045,0,.018,.030,.022,.003,POLY).pop();
  b.bag(-.075,-.085,-.205,.17,.17,.075,WEBD,4,16);                                   // dump pouch
  b.box(-.170,-.01,.01,.062,.115,.165,.014,camo(3));b.box(-.204,.02,.01,.010,.045,.150,.004,camo(5));b.box(-.210,.02,.01,.004,.020,.020,.001,WEBD); // medical pouch
  b.at(.118,-.030,.118).post(0,-.038,0,.026,.052,MAT.olive,14,.010).post(0,.014,0,.011,.022,STEEL,10,.002).box(.012,.012,0,.006,.052,.010,.002,STEEL).pop();
  b.box(.118,-.045,.118,.060,.050,.060,.010,camo(7));
  b.pop();
  b.tag('belt');
  // drop holster and pistol
  const m=limbFrame(hip[1],knee[1],[0,0,1]);b.push(m).at(-.005,-.085,.112);
  b.box(0,.02,-.010,.085,.17,.012,.005,POLY);b.loft([[-.032,-.085,0],[.030,-.085,0],[.034,.060,0],[-.036,.060,0]],[[-.028,-.082,.034],[.026,-.082,.034],[.030,.056,.036],[-.032,.056,.036]],.007,POLY);
  b.box(-.004,.082,.018,.050,.050,.026,.005,GUN);b.at(-.040,.100,.018,0,0,.35).box(0,0,0,.080,.036,.028,.007,EARTH).pop();b.box(.022,.095,.018,.012,.030,.022,.004,EARTH);
  b.pop();for(const y of[-.075,-.150])strap(b,ring(.100,.100,y,12),.024,.004,WEBD,radial,true,16);b.box(-.005,.02,.104,.040,.12,.006,.003,WEBD);b.pop()}

function carrier(b){b.push(T);
  const plate=[[.172,-.082],[.172,.082],[.095,.128],[-.148,.128],[-.148,-.128],[.095,-.128]],P=(x,k)=>plate.map(([y,z])=>[x,y*k+.004,z*k]);
  b.loft(P(.075,1),P(.148,.97),.016,camo(1));b.loft(P(-.075,1),P(-.142,.97),.016,camo(2));
  for(const s of[-1,1]){
    strap(b,[[.135,.140,s*.085],[.100,.215,s*.090],[.045,.244,s*.092],[-.040,.244,s*.092],[-.100,.215,s*.090],[-.135,.140,s*.085]],.062,.016,camo(3),p=>[p.x,p.y-.08,0],false,12);
    strap(b,[[.150,.120,s*.085],[.112,.222,s*.090],[.045,.257,s*.092]],.026,.004,WEB,p=>[p.x,p.y-.08,0],false,8);
    const side=(o,y)=>[[.120,y,s*.122],[.075,y,s*(.166+o)],[0,y,s*(.184+o)],[-.075,y,s*(.166+o)],[-.120,y,s*.122]];
    strap(b,side(.004,-.070),.140,.016,camo(4),radial,false,12);for(const y of[-.028,-.066,-.104])strap(b,side(.014,y),.024,.004,WEB,radial,false,12)}
  // webbing rows on the front, rifle magazines, admin pouch, lower pouch
  for(const y of[.045,.005,-.035,-.075,-.115])b.box(.150,y,0,.005,.024,.236,.0015,WEB);
  for(const i of[0,1,2]){const z=(i-1)*.080;b.box(.170,-.068,z,.036,.130,.073,.008,camo(5+i));b.at(.170,.012,z,0,0,-.04).box(0,0,0,.022,.062,.060,.005,POLY).box(0,.034,0,.026,.010,.064,.003,POLY).pop();
    b.box(.190,-.060,z,.004,.100,.022,.0015,WEB);strap(b,[[.150,.018,z-.036],[.186,.024,z-.030],[.188,.026,z],[.186,.024,z+.030],[.150,.018,z+.036]],.008,.004,BLK,[1,0,0],false,8)}
  b.box(.166,.108,.010,.028,.074,.165,.009,camo(8));b.box(.182,.128,.010,.006,.026,.150,.003,camo(9));b.box(.183,.098,-.030,.003,.030,.060,.001,WEB);
  b.at(.170,.112,-.092).post(0,-.040,0,.0065,.080,HARD,8,.002).pop();b.at(.166,.112,-.108).post(0,-.040,0,.0065,.080,MAT.olive,8,.002).pop();
  b.box(.146,-.205,0,.046,.088,.190,.012,camo(2));b.box(.172,-.185,0,.006,.030,.180,.003,camo(3));
  // radio on the left side with its antenna, push-to-talk and cable
  b.box(-.020,-.045,-.218,.074,.165,.046,.009,camo(6));b.box(-.020,.050,-.216,.056,.040,.034,.005,BLK);b.at(.000,.070,-.222).post(0,0,0,.008,.022,BLK,10,.002).post(0,.02,0,.004,.05,BLK,8,.001).pop();
  b.tube([[-.035,.12,-.222],[-.05,.24,-.225],[-.072,.36,-.222]],.0028,BLK,5,8);b.tube([[-.03,.068,-.215],[.05,.13,-.18],[.135,.16,-.125],[.158,.150,-.105]],.0032,BLK,5,12);b.box(.160,.150,-.104,.022,.044,.034,.006,BLK);
  // pouches on the right side
  b.box(-.015,-.060,.216,.080,.120,.046,.010,camo(7));b.box(-.015,-.012,.222,.084,.042,.048,.007,camo(8));
  b.box(.158,.170,.070,.010,.016,.050,.003,WEB);
  // assault pack
  b.bag(-.232,.015,0,.180,.430,.285,camo(4),1,22);b.bag(-.330,-.060,0,.090,.215,.215,camo(6),6,16);b.bag(-.300,.130,0,.090,.110,.200,camo(9),3,14);
  for(const z of[-.088,.088]){strap(b,[[-.150,.232,z],[-.235,.236,z],[-.312,.190,z],[-.362,.060,z],[-.378,-.060,z],[-.345,-.170,z],[-.250,-.205,z]],.022,.004,WEB,p=>[p.x+.2,p.y*.8,0],false,14);}
  for(const s of[-1,1]){b.at(-.235,-.115,s*.158).post(0,-.075,0,.034,.150,s>0?HARD:camo(5),14,.010).pop();strap(b,[[-.150,.040,s*.130],[-.235,.040,s*.150],[-.320,.040,s*.112]],.020,.004,WEB,p=>[p.x+.2,0,p.z],false,8)}
  b.pop()}

function gloves(b){b.push(R); // both hands are shaped round the rifle, in the rifle's own frame
  const chain=(ps,rs)=>{const l=ps.slice(1).map((p,i)=>limb(ps[i],p,rs[i],rs[i+1]));return(x,y,z)=>{let d=9;for(const f of l)d=Math.min(d,f(x,y,z));return d}};
  const mk=(fingers,palm,k)=>(x,y,z)=>{let d=9;for(const f of fingers)d=smin(d,f(x,y,z),.0045);return smin(d,palm(x,y,z),k)};
  const wl=go(R.clone().invert(),lerp(wrL,elL,.18)),wr=go(R.clone().invert(),lerp(wrR,elR,.18)),k3=[.0125,.0118,.0108,.0098];
  const fr=[-.088,-.110,-.131].map((y,i)=>{const o=-.006*i;return chain([[-.018+o,y,.034],[.030+o,y,.036],[.050+o,y,.006],[.026+o,y,-.026]],k3)});
  fr.push(chain([[-.012,-.066,.036],[.036,-.052,.034],[.070,-.045,.029],[.098,-.043,.027]],k3),chain([[-.040,-.080,.018],[-.040,-.058,-.012],[-.008,-.056,-.031],[.020,-.060,-.031]],[.016,.0145,.0125,.0105]));
  const pr=limb([-.026,-.078,.026],[-.036,-.122,.026],.024,.021),wrl=limb([-.040,-.105,.028],wr,.026,.030);
  sculpt(b,mk(fr,(x,y,z)=>smin(pr(x,y,z),wrl(x,y,z),.02),.012),[-.15,-.20,-.055],[.125,-.025,.125],.0094,GLV);
  const X=[.262,.284,.306,.327],fl=X.map((x,i)=>chain([[x-.006,-.054,-.020],[x,-.048,.014],[x+.002,-.022,.0375],[x+.002,.008,.0365]],k3));
  fl.push(chain([[.246,-.050,-.034],[.262,-.022,-.043],[.292,.004,-.040],[.322,.013,-.036]],[.017,.015,.013,.011]));
  const pl=limb([.256,-.058,-.022],[.318,-.054,-.016],.021,.017),wll=limb([.240,-.066,-.030],wl,.026,.030);
  sculpt(b,mk(fl,(x,y,z)=>smin(pl(x,y,z),wll(x,y,z),.02),.012),[.09,-.19,-.16],[.352,.034,.062],.0094,GLV);
  // knuckle guards and cuffs
  b.box(-.004,-.108,.052,.030,.062,.010,.004,EARTH);b.pop();
  for(const[w,e]of[[wrR,elR],[wrL,elL]]){const m=limbFrame(lerp(w,e,.10),w,[0,0,1]);b.push(m);strap(b,ring(.040,.040,0,10),.034,.007,WEBD,radial,true,12);b.pop()}}

function rifle(b){b.push(R);const by=(a,c,r,m,s=16)=>b.cyl(a,c,r,m,s,.0015);
  // receivers
  b.prism([[0,-.022],[.200,-.022],[.200,.020],[.186,.026],[.006,.026],[-.004,.012]],-.0165,.0165,.003,GUN);
  b.prism([[-.012,-.010],[-.012,-.034],[.004,-.060],[.072,-.060],[.082,-.074],[.152,-.074],[.156,-.022],[0,-.022]],-.0145,.0145,.003,GUN);
  b.box(.095,.002,.0172,.066,.022,.003,.001,HOLE);b.at(.048,.004,.020,0,-.45,0).box(0,0,0,.012,.012,.026,.004,GUN).pop();b.at(.108,-.040,.0155).push(new THREE.Matrix4().makeRotationY(-Math.PI/2)).cyl(0,.004,.006,GUN,10,.001).pop().pop();
  b.at(.030,-.040,-.0155).push(new THREE.Matrix4().makeRotationY(Math.PI/2)).cyl(0,.006,.005,GUN,10,.001).pop().pop();b.box(.038,-.036,-.019,.022,.006,.004,.001,GUN);
  b.box(-.012,.022,0,.026,.008,.044,.002,GUN);b.tube([[.022,-.060,0],[.026,-.082,0],[.052,-.086,0],[.074,-.076,0]],.003,GUN,5,10);b.at(.046,-.068,0,0,0,.25).box(0,0,0,.005,.020,.006,.001,GUN).pop();
  b.loft([[-.006,-.056,-.013],[.028,-.056,-.013],[.028,-.056,.013],[-.006,-.056,.013]],[[-.040,-.158,-.013],[-.004,-.163,-.013],[-.004,-.163,.013],[-.040,-.158,.013]],.006,POLY);
  // stock
  by(-.170,.004,.0148,GUN);b.prism([[-.240,.024],[-.236,.028],[-.110,.022],[-.100,.006],[-.108,-.018],[-.170,-.030],[-.214,-.102],[-.240,-.106]],-.0175,.0175,.005,EARTH);b.box(-.243,-.038,0,.010,.130,.034,.004,MAT.rubber);b.box(-.165,.012,0,.110,.022,.046,.007,EARTH);
  // free-float handguard with slots, full-length top rail
  b.at(.200,0,0).lathe([[0,.017],[.004,.0232],[.318,.0232],[.322,.018],[.322,.012]],8,EARTH).pop();
  for(let i=0;i<8;i++)for(const a of[1.571,-1.571,2.36,-2.36])b.at(.232+i*.038,0,0,a,0,0).box(0,.0212,0,.026,.0045,.0075,.001,HOLE).pop();
  b.box(.262,.0265,0,.512,.006,.0150,.001,GUN);for(let i=0;i<23;i++)b.box(.014+i*.0222,.0315,0,.0120,.0055,.0205,.0008,GUN);
  // barrel, gas block, suppressor
  by(.500,.585,.0092,GUN,14);b.at(.572,0,0).lathe([[0,.012],[.003,.0185],[.018,.0195],[.168,.0195],[.172,.0175],[.172,.0045],[.120,.0045],[.120,0]],20,EARTH,[,,,,,HOLE,HOLE]).pop();for(let i=0;i<3;i++)b.at(.592+i*.006,0,0).lathe([[0,.0195],[.001,.0205],[.003,.0205],[.004,.0195]],20,GUN).pop();
  // holographic sight and flip magnifier
  b.box(.098,.040,0,.092,.014,.030,.003,GUN);b.box(.066,.054,0,.034,.020,.034,.004,GUN);
  for(const s of[-1,1])b.box(.118,.066,s*.0185,.042,.046,.004,.0015,GUN);b.box(.118,.090,0,.042,.004,.041,.0015,GUN);
  // the magnifier is flipped to the right so the sight picture is clear
  b.at(.004,.052,.040).lathe([[0,.012],[0,.0170],[.012,.0175],[.016,.0155],[.046,.0155],[.050,.0175],[.062,.0175],[.062,.013]],16,GUN).lathe([[.004,0],[.004,.0128]].reverse(),16,GLASS).lathe([[.058,.0135],[.058,0]],16,OPT).pop();b.box(.034,.040,.018,.030,.012,.030,.002,GUN);
  // laser module, light, switch, folded front sight, foregrip stop
  b.box(.434,.046,.002,.070,.022,.040,.003,EARTH);b.box(.434,.060,-.004,.040,.008,.022,.002,BLK);for(const z of[-.010,.012])b.at(.468,.046,z).lathe([[0,.0072],[.004,.0072],[.004,.004],[.001,.004],[.001,0]],10,BLK,[,,,LENS]).pop();
  b.at(.420,.008,-.036).lathe([[0,0],[0,.0105],[.060,.0105],[.066,.0145],[.092,.0145],[.092,.0120],[.086,.0115],[.086,0]],14,GUN,[,,,,,,LENS]).pop();b.box(.452,.006,-.0255,.030,.014,.010,.002,GUN);
  b.box(.500,.038,0,.026,.008,.016,.002,GUN);b.box(.372,.0375,0,.034,.007,.020,.002,BLK);b.tube([[.390,.040,-.004],[.402,.044,-.012],[.420,.046,-.014]],.0022,BLK,5,6);
  b.box(.350,-.030,0,.018,.022,.018,.004,POLY);
  b.pop();}

function magazine(b){b.push(R); // a separate mesh, so the reload can take it out
  const mg=[[.088,-.070],[.090,-.110],[.096,-.150],[.106,-.190],[.121,-.232]];b.prism([...mg,...mg.map(([x,y],i)=>[x+.060,y+.002+i*.0035]).reverse()],-.0112,.0112,.0035,EARTH);for(const o of[.014,.030,.046])b.tube(mg.slice(1).map(([x,y],i)=>[x+o,y+.006,.0112]),.0016,EARTH,4,6);b.at(.153,-.232,0,0,0,.28).box(0,0,0,.068,.010,.027,.003,POLY).pop();b.pop()}

function sling(b){
  // sling: handguard, chest, left shoulder, behind the back, right side, stock
  const i=T.clone().invert(),a=go(i,go(R,[.225,-.014,-.026])),z=go(i,go(R,[-.150,-.020,.022]));b.push(T);
  strap(b,[a,[.225,.075,-.085],[.150,.190,-.118],[.050,.268,-.118],[-.050,.262,-.110],[-.130,.190,-.090]],.026,.004,WEBD,p=>[p.x+.03,p.y-.05,p.z*.3],false,20);
  strap(b,[[-.110,-.010,.150],[-.040,.030,.208],[.060,.070,.205],lerp([.060,.070,.205],z,.6),z],.026,.004,WEBD,p=>[p.x*.3,0,1],false,14);b.pop()}

function head(b){b.push(HD);
  const sk=ellipsoid([0,.022,0],[.098,.105,.078]),jaw=ellipsoid([.026,-.052,0],[.071,.060,.056]),nose=limb([.092,.006,0],[.104,-.026,0],.008,.0115),brow=ellipsoid([.074,.030,0],[.026,.014,.052]),
    ne=go(HD.clone().invert(),go(T,[-.004,.215,.002])),neck=limb([-.016,-.050,0],ne,.060,.068),roll=ellipsoid(lerp([-.016,-.05,0],ne,.62),[.078,.034,.076]);
  const f=(x,y,z)=>{const d=smin(smin(smin(smin(sk(x,y,z),jaw(x,y,z),.03),brow(x,y,z),.015),nose(x,y,z),.018),smin(neck(x,y,z),roll(x,y,z),.02),.03);return y<-.006?d-.003-.0028*Math.sin(y*150+2.2*Math.sin(Math.atan2(z,x)*3)+x*20)*Math.min(1,(-.006-y)*22):d};
  sculpt(b,f,[-.125,-.205,-.105],[.135,.075,.105],.0108,(x,y)=>y<-.006?GAI:SKIN,(x,y,z)=>y>.05&&x<.05);
  b.tag('head');
  // helmet
  const o=ellipsoid([-.006,.036,0],[.131,.119,.110]),st=(a,c,x)=>{x=Math.max(0,Math.min(1,(x-a)/(c-a)));return x*x*(3-2*x)},cut=(x,z)=>.050-.066*st(-.028,-.075,x)+.006*st(.03,.11,x);
  sculpt(b,(x,y,z)=>smax(o(x,y,z),cut(x,z)-y,.007),[-.150,-.035,-.125],[.138,.168,.125],.0128,camo(2),(x,y,z)=>y<cut(x,z)+.004&&(x*x/.0085+z*z/.0062)<1);
  for(const s of[-1,1]){
    b.at(-.004,.062,s*.1085,s*-.20,0,0).box(0,0,0,.128,.024,.010,.003,BLK).box(-.040,-.008,s*.006,.030,.010,.008,.002,BLK).box(.040,.004,s*.006,.034,.009,.006,.002,BLK).pop();
    // headset cups on rail arms
    b.at(-.006,-.010,s*.074,0,s>0?-Math.PI/2:Math.PI/2,0).push(new THREE.Matrix4().makeScale(1,1.18,1)).lathe([[0,.030],[.004,.036],[.014,.037],[.018,.033],[.032,.031],[.038,.024],[.039,0]],18,HARD,[MAT.rubber,MAT.rubber,MAT.rubber]).pop().box(.036,0,0,.006,.030,.016,.002,BLK).pop();
    b.bar([-.014,.052,s*.112],[-.010,.012,s*.108],.0032,BLK,6);
    // chin straps
    strap(b,[[.052,.056,s*.096],[.046,-.004,s*.080],[.040,-.060,s*.064],[.046,-.108,s*.030],[.050,-.116,0]],.013,.003,WEBD,p=>[.1*p.x,p.y<-.08?-1:0,s*.6],false,12);strap(b,[[-.062,.030,s*.090],[-.030,-.040,s*.078],[.020,-.074,s*.066],[.040,-.090,s*.052]],.013,.003,WEBD,p=>[0,0,s],false,9);
    // fabric patches
    b.at(-.050,.112,s*.074,s*-.72,0,.18).box(0,0,0,.050,.004,.040,.0015,WEBD).pop()}
  b.bag(.108,-.064,-.028,.020,.014,.014,BLK,1,8);b.tube([[.012,-.024,-.110],[.048,-.050,-.094],[.084,-.064,-.056],[.104,-.064,-.032]],.0025,BLK,5,10);
  // wrap-round ballistic eyewear
  const arc=(r,y,n=9,k=1.18)=>Array.from({length:n},(_,i)=>{const a=(i/(n-1)*2-1)*k;return[.012+Math.cos(a)*(.094+r),y,Math.sin(a)*(.084+r)]});
  strap(b,arc(0,.004),.040,.0025,LENS,p=>[p.x-.012,-.10*.1,p.z],false,18);strap(b,arc(.0015,.026),.007,.005,BLK,p=>[p.x-.012,0,p.z],false,18);b.box(.108,.004,0,.006,.014,.012,.002,BLK);
  for(const s of[-1,1])b.box(.022,.022,s*.084,.056,.007,.004,.001,BLK);
  // night-vision goggles, flipped up
  b.at(.121,.090,0,0,0,.30).box(0,0,0,.010,.050,.044,.003,BLK).box(.010,.010,0,.014,.030,.030,.003,BLK).pop();b.at(.137,.126,0,0,0,.25).box(0,0,0,.018,.056,.022,.004,BLK).pop();b.box(.137,.160,0,.026,.020,.078,.005,BLK);
  for(const s of[-1,1])b.at(.112,.176,s*.033,0,-s*.05,.62).lathe([[-.030,0],[-.030,.0150],[-.024,.0165],[-.012,.0165],[-.008,.0140],[.010,.0140],[.016,.0185],[.040,.0205],[.066,.0205],[.070,.0190],[.070,.0160],[.062,.0150],[.062,0]],16,BLK,[OPT,,,,,,,,,,,LENS]).pop();
  b.tube([[.128,.158,.026],[.070,.166,.040],[-.020,.158,.040],[-.095,.120,.030]],.0024,BLK,5,12);
  // counterweight pouch, strobe
  b.at(-.131,.070,0,0,0,-.22).box(0,0,0,.030,.062,.084,.008,camo(7)).box(-.016,.012,0,.004,.026,.076,.0015,WEBD).pop();b.at(-.018,.158,0,0,0,-.05).box(0,0,0,.052,.012,.030,.004,BLK).box(-.008,.008,0,.020,.008,.018,.003,HARD).pop();
  b.pop()}

// joints of the pose the soldier is modelled in. core/soldier.js turns these into the skeleton and all movements
const S2=(k,a,b)=>({['Left'+k]:a,['Right'+k]:b}),NECK=go(T,[.012,.235,.006]);
const JOINTS={Hips:[0,.90,0],Spine:go(T,[-.02,-.175,0]),Chest:go(T,[-.02,-.01,0]),Neck:NECK,Head:go(HD,[-.022,-.055,0]),
  ...S2('Shoulder',go(T,[0,.19,-.05]),go(T,[0,.19,.05])),...S2('UpperArm',shL,shR),...S2('LowerArm',elL,elR),...S2('Hand',wrL,wrR),...S2('UpperLeg',...hip),...S2('LowerLeg',...knee),...S2('Foot',...ank),
  butt,magazine:go(R,[.128,-.150,0]),pouch:go(T,[.185,.040,-.150]),sling0:go(R,[.225,-.014,-.026]),sling1:go(R,[-.150,-.020,.022]),footYaw:yaw};
let made; // geometry, material and movements are built once and shared by the whole squad

export function build(){
  if(!made){
    const geo=list=>{const b=new Builder(),parts=[];b.tag=n=>parts.push([b.p.length/3,n]);for(const[f,n]of list){f(b);b.tag(n)}const g=b.geometry();return list[0][1]==='rigid'?g:skin(g,parts,JOINTS)};
    // flag on the right sleeve, bent round the arm
    const flag=flagPatch(.074,.044,true),r=.071,g=new THREE.PlaneGeometry(.074,.044,8,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/r;p.setXYZ(i,Math.sin(a)*r,p.getY(i),Math.cos(a)*r-r)}g.computeVertexNormals();flag.geometry=g;
    const c=lerp(shR,elR,.36),m=limbFrame(shR,elR,[-.15,.2,1]),z=new THREE.Vector3().setFromMatrixColumn(m,2);m.setPosition(c[0]+z.x*r-shR[0],c[1]+z.y*r-shR[1],c[2]+z.z*r-shR[2]);flag.applyMatrix4(m);flag.name='flag';
    made={mat:infantryMat(meta),flag,body:geo([[uniform,'uniform'],[boots,'boots'],[legKit,'legKit'],[belt,'holster'],[carrier,'kit'],[sling,'sling'],[gloves,'hands']]),head:geo([[head,'headKit']]),
      rifle:geo([[rifle,'rigid']]),magazine:geo([[magazine,'rigid']]),clips:soldierClips(new Poser(JOINTS))}}
  const root=new THREE.Group(),bones=skeleton(JOINTS),bone=n=>bones.find(b=>b.name===n),shade=o=>{o.castShadow=o.receiveShadow=true;return o};
  root.add(bones[0]);root.updateMatrixWorld(true);const sk=new THREE.Skeleton(bones);
  const wear=(g,n)=>{const o=shade(new THREE.SkinnedMesh(g,made.mat));o.name=n;o.frustumCulled=false;root.add(o);o.bind(sk,new THREE.Matrix4());return o};
  wear(made.body,'body');const H=wear(made.head,'head');
  // hang(o, bone): attach something modelled in place, keeping its ground-level coordinates for the shader
  const hang=(o,n,at=[0,0,0])=>{o.position.set(...at.map((v,i)=>v-JOINTS[n][i]));bone(n).add(o);return o},empty=(n)=>{const o=new THREE.Object3D();o.name=n;return o};
  const weapon=hang(new THREE.Group(),'RightHand'),rf=shade(new THREE.Mesh(made.rifle,made.mat)),mg=shade(new THREE.Mesh(made.magazine,made.mat));weapon.name='weapon';rf.name='rifle';mg.name='magazine';weapon.add(rf,mg);
  bone('RightUpperArm').add(made.flag.clone());
  const eye=hang(empty('eye'),'Head',go(HD,[-.035,.016,.012])),muzzle=empty('muzzle'),sight=empty('sight');
  muzzle.position.set(...go(R,[.746,0,0]));sight.position.set(...go(R,[-.100,.068,0]));for(const o of[muzzle,sight])o.rotation.set(...RD,'YXZ');weapon.add(muzzle,sight);
  return{root,head:H,weapon,eye,muzzle,sight,magazine:mg,clips:made.clips}}
