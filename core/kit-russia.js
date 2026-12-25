// Kit shared by every Russian soldier: AK-12, armoured vest, helmet, pouches. A unit picks the pieces it wears and adds its own.
import * as THREE from 'three';
import {MAT,CLOTH,CLOTH_RUSSIA,camo,flagRussia} from './parts.js';
import {T,HD,R,shR,elR,shL,elL,hip,knee,E,go,add,lerp,limbFrame,ring,radial,uniform,boots,gloves} from './body.js';
import {smin,smax,limb,ellipsoid,sculpt,strap} from './sculpt.js';
import {beltOf} from './kit-classes.js';

const {webbing:WEB,webbingDark:WEBD,glove:GLV,gaiter:GAI,boot:BOOT,sole:SOLE,hard:HARD,black:BLK,lens:LENS,polymer:POLY,earth:FURN}=CLOTH_RUSSIA,{gunmetal:GUN,steel:STEEL,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,canvasDark:CAN2}=MAT;

export function legKit(b){for(const i of[0,1]){ // large round-edged knee pads
    const d=i?[.88,-.12,.46]:[.99,-.12,-.08],k=add(knee[i],d.map(v=>v*.058));b.at(...k,0,Math.atan2(-d[2],d[0]),-.18).push(new THREE.Matrix4().makeScale(1,1.42,1.02));
    b.lathe([[-.034,.066],[.000,.066],[.016,.058],[.026,.040],[.031,.018],[.031,0]],18,HARD).pop();for(const y of[-.030,.004,.038])b.box(.027-Math.abs(y-.004)*.12,y,0,.010,.010,.070,.003,HARD);b.pop();
    for(const o of[.058,-.066]){const c=add(knee[i],[0,o,0]);b.at(...c);strap(b,ring(.081,.081,0,10),.026,.004,WEBD,radial,true,14);b.pop()}}}

export function belt(b){
  b.at(.004,.985,0,0,-.08,-.06);strap(b,ring(.138,.178,0,16),.050,.010,WEB,radial,true,26);b.box(.148,0,0,.014,.044,.060,.004,BLK);
  // grenade pouches, water bottle, entrenching tool in its cover
  for(const z of[-.128,.128]){b.at(.118,-.045,z,0,z>0?-.65:.65,0).box(0,0,0,.056,.088,.074,.014,camo(z>0?3:6)).box(.006,.030,0,.054,.034,.080,.007,camo(z>0?4:7)).box(.036,.020,0,.004,.034,.018,.001,WEB).pop()}
  b.bag(-.065,-.080,.212,.105,.190,.085,camo(8),4,14);b.at(-.065,.018,.212).post(0,0,0,.021,.026,BLK,12,.003).pop();
  b.at(-.090,-.090,-.196,.10,0,.06).box(0,0,0,.155,.190,.030,.012,camo(2)).box(0,.075,-.004,.160,.050,.034,.008,camo(5)).pop();b.at(-.090,-.185,-.196,.10,0,.06).post(0,-.13,0,.016,.15,CAN2,10,.004).pop();
  b.box(-.178,-.012,.0,.060,.110,.200,.016,camo(1));b.box(-.206,.022,.0,.012,.048,.190,.005,camo(6));for(const z of[-.055,.055])b.box(-.213,.010,z,.004,.06,.016,.001,WEB);
  b.pop()}

export function vest(b){b.push(T);
  // armour: deep front and back panels, side panels, collar, shoulder pads
  const P=(x,k,q)=>q.map(([y,z])=>[x,y*k+.004,z*k]),F=[[.172,-.090],[.172,.090],[.085,.140],[-.165,.140],[-.165,-.140],[.085,-.140]];
  b.loft(P(.075,1,F),P(.145,.96,F),.018,camo(1));b.loft(P(-.075,1,F),P(-.138,.96,F),.018,camo(2));
  for(const s of[-1,1]){
    strap(b,[[.135,.140,s*.088],[.100,.218,s*.094],[.045,.248,s*.098],[-.040,.248,s*.098],[-.100,.218,s*.094],[-.135,.140,s*.088]],.074,.018,camo(3),p=>[p.x,p.y-.08,0],false,12);
    const side=(o,y)=>[[.120,y,s*.130],[.075,y,s*(.172+o)],[0,y,s*(.190+o)],[-.075,y,s*(.172+o)],[-.120,y,s*.130]];
    strap(b,side(.004,-.070),.170,.018,camo(4),radial,false,12);for(const y of[-.015,-.062,-.110])strap(b,side(.015,y),.026,.004,WEB,radial,false,12)}
  // high collar, open at the throat
  const col=(r,y)=>Array.from({length:13},(_,i)=>{const a=.62+i/12*(6.283-1.24);return[.004+Math.cos(a)*(.092+r),y+.012*Math.cos(a),Math.sin(a)*(.098+r)]});
  strap(b,col(0,.262),.066,.018,camo(5),p=>[p.x,.18*.1,p.z],false,22);strap(b,col(.010,.290),.008,.004,WEBD,p=>[p.x,0,p.z],false,20);
  // front of the load vest: four magazine pouches with flaps, chest pouch, map pocket, groin flap
  for(const y of[.060,.020])b.box(.147,y,0,.005,.026,.255,.0015,WEB);
  for(const i of[0,1,2,3]){const z=(i-1.5)*.069;b.box(.172,-.075,z,.044,.165,.064,.010,camo(5+i));b.box(.179,-.010,z,.040,.052,.067,.009,camo(6+i));b.box(.200,-.030,z,.003,.050,.018,.001,WEB);b.box(.202,-.052,z,.005,.014,.022,.002,BLK)}
  b.box(.162,.098,-.045,.034,.078,.090,.010,camo(8));b.box(.180,.122,-.045,.006,.030,.086,.003,camo(9));b.at(.158,.098,.055).post(0,-.045,0,.019,.095,OLV,12,.006).post(0,.05,0,.012,.012,BLK,10,.002).pop();
  b.loft([[.120,-.185,-.095],[.120,-.185,.095],[.160,-.185,.095],[.160,-.185,-.095]],[[.128,-.325,-.060],[.128,-.325,.060],[.150,-.325,.060],[.150,-.325,-.060]],.010,camo(2));b.box(.158,-.215,0,.004,.022,.170,.001,WEB);
  // radio on the left with its cable, first aid pouch and tourniquet on the right
  b.box(-.010,-.030,-.224,.066,.150,.044,.010,camo(7));b.box(-.010,.055,-.222,.050,.034,.032,.005,BLK);b.tube([[-.026,.070,-.224],[-.05,.20,-.232],[-.090,.34,-.238]],.0032,BLK,5,8);b.tube([[-.01,.072,-.220],[.05,.13,-.18],[.120,.165,-.115],[.148,.150,-.095]],.0034,BLK,5,12);b.box(.158,.160,-.108,.020,.044,.032,.006,BLK);
  b.box(-.015,-.055,.224,.092,.125,.050,.014,camo(3));b.box(-.015,-.010,.230,.096,.044,.052,.008,camo(4));b.at(.060,.045,.200,0,.35,0).post(0,-.05,0,.013,.10,BLK,10,.003).pop();
  b.pop()}

export function elbows(b){
  for(const[s,e]of[[shR,elR],[shL,elL]]){const m=limbFrame(s,e,[-1,-.4,0]);m.setPosition(...e);b.push(m);for(const y of[.045])strap(b,ring(.064,.064,y,10),.022,.004,WEBD,radial,true,12);b.at(0,0,.052,0,-Math.PI/2,0).push(new THREE.Matrix4().makeScale(1,1.25,1)).lathe([[-.022,.046],[.004,.044],[.016,.030],[.019,0]],14,HARD).pop().pop();b.pop()}}

export function pack(b){b.push(T);
  b.bag(-.232,.010,0,.185,.400,.310,camo(4),1,17);b.box(-.300,-.075,0,.085,.185,.225,.030,camo(6));b.box(-.335,-.005,0,.030,.050,.220,.012,camo(8));b.box(-.235,.205,0,.165,.040,.270,.018,camo(9));
  for(const z of[-.095,.095])strap(b,[[-.150,.225,z],[-.235,.236,z],[-.325,.180,z],[-.362,.050,z],[-.362,-.110,z],[-.330,-.185,z],[-.240,-.200,z]],.024,.004,WEB,p=>[p.x+.2,p.y*.8,0],false,14);
  b.pop()}

// RPG-7: steel tube with a wooden heat guard over the shoulder, a wide rear cone, two grips and a sight on the left. 0.95 m
export function rpg(b){
  b.at(-.450,0,0).lathe([[.012,.040],[0,.050],[0,.056],[.010,.058],[.030,.054],[.105,.031],[.130,.026],[.200,.0245],[.500,.0245],[.520,.029],[.600,.029],[.622,.0235],[.930,.0235],[.934,.027],[.950,.027],[.950,.0205],[.900,.0205]],22,GUN,[HOLE,,,,,,,,,,,,,,,HOLE]).pop();
  b.at(-.438,0,0).lathe([[.050,.012],[0,.040]],18,HOLE).lathe([[.05,0],[.05,.012]],12,HOLE).pop();
  // wooden guard in two halves, held by steel bands
  b.at(-.245,0,0).lathe([[0,.0245],[0,.033],[.010,.0365],[.150,.0375],[.270,.0365],[.280,.033],[.280,.0245]],18,CLOTH.earth).pop();for(const x of[-.215,-.105,.005])b.at(x,0,0).lathe([[0,.0365],[0,.0392],[.012,.0392],[.012,.0365]],18,GUN).pop();for(const s of[-1,1])b.box(-.105,0,s*.0368,.26,.004,.003,.001,HOLE);
  // trigger grip with hammer and guard, second grip behind it
  b.box(.196,-.032,0,.088,.022,.026,.004,GUN);b.loft([[.170,-.040,-.0125],[.206,-.040,-.0125],[.206,-.040,.0125],[.170,-.040,.0125]],[[.146,-.140,-.012],[.180,-.144,-.012],[.180,-.144,.012],[.146,-.140,.012]],.005,CLOTH.earth);
  b.tube([[.208,-.042,0],[.216,-.074,0],[.244,-.072,0],[.250,-.042,0]],.003,GUN,5,8);b.at(.222,-.054,0,0,0,.25).box(0,0,0,.005,.022,.006,.001,GUN).pop();b.at(.148,-.034,0,0,0,.7).box(0,0,0,.026,.010,.010,.002,GUN).pop();
  b.box(.066,-.034,0,.050,.016,.026,.003,GUN);b.loft([[.048,-.040,-.0125],[.084,-.040,-.0125],[.084,-.040,.0125],[.048,-.040,.0125]],[[.044,-.130,-.012],[.078,-.130,-.012],[.078,-.130,.012],[.044,-.130,.012]],.005,CLOTH.earth);
  // folded iron sights
  b.box(.300,.028,0,.050,.010,.016,.002,GUN);b.box(.446,.028,0,.044,.010,.014,.002,GUN);b.box(.128,.030,0,.030,.012,.022,.002,GUN);
  // optical sight on its side bracket
  b.box(.128,.020,-.034,.050,.030,.026,.003,GUN);b.box(.128,.052,-.052,.090,.044,.036,.005,GUN);b.at(.066,.060,-.052).lathe([[-.030,.012],[-.030,.018],[.000,.019],[.004,.014],[.020,.014]],14,BLK).lathe([[-.024,0],[-.024,.013]],12,GLASS).pop();
  b.at(.170,.060,-.052).lathe([[0,.014],[.014,.014],[.022,.018],[.052,.018],[.052,.015]],14,GUN).lathe([[.046,.016],[.046,0]],12,OPT).pop();b.at(.128,.074,-.052).post(0,0,0,.009,.012,GUN,10,.002).pop();b.box(.128,.052,-.073,.016,.018,.008,.002,GUN);
  // carrying sling along the underside
  strap(b,[[-.250,-.040,.012],[-.120,-.075,.020],[.000,-.068,.018],[.050,-.040,.012]],.024,.004,WEBD,[0,-1,.2],false,8)}
// the loaded rocket: a separate part, so it can leave the tube
export function rpgRocket(b){
  b.at(.480,0,0).lathe([[0,.0190],[.030,.0190],[.034,.0205],[.075,.0205],[.090,.0245],[.150,.0420],[.158,.0425],[.196,.0425],[.206,.0405],[.330,.0135],[.334,.0110],[.362,.0095],[.380,.0060],[.384,0]],22,OLV,[STEEL,STEEL,STEEL,,,,,,,GUN,GUN,GUN,GUN]).pop();
  b.at(.640,0,0).lathe([[0,.0425],[0,.0432],[.010,.0432],[.010,.0425]],22,BLK).pop();for(let i=0;i<6;i++)b.at(.515,0,0,i/6*6.283,0,0).box(0,.0200,0,.010,.004,.005,.001,HOLE).pop()}
export const rpgBack=E(-.380,.060,0,0,0,.06).multiply(E(0,0,0,.66,0,0)).multiply(E(0,-.130,0,0,0,Math.PI/2)).multiply(E(0,0,0,2.4,0,0));

export function sling(b){
  const i=T.clone().invert(),a=go(i,go(R,[.215,-.020,-.026])),z=go(i,go(R,[-.190,-.020,.022]));b.push(T);
  strap(b,[a,[.235,.080,-.085],[.160,.195,-.122],[.050,.276,-.128],[-.050,.270,-.118],[-.135,.195,-.096]],.028,.004,WEBD,p=>[p.x+.03,p.y-.05,p.z*.3],false,20);
  strap(b,[[-.110,-.010,.158],[-.040,.030,.216],[.060,.070,.212],lerp([.060,.070,.212],z,.6),z],.028,.004,WEBD,p=>[p.x*.3,0,1],false,14);b.pop()}

export function rifle(b){b.push(R);const by=(a,c,r,m,s=16)=>b.cyl(a,c,r,m,s,.0015),side=(x,y,z,r,h)=>b.at(x,y,z,0,z>0?-Math.PI/2:Math.PI/2,0).cyl(0,h,r,GUN,10,.001).pop();
  // stamped receiver with a stiff top cover and full-length rail
  b.prism([[-.020,-.042],[.214,-.042],[.214,.004],[-.020,.004]],-.0165,.0165,.003,GUN);
  b.prism([[-.022,.002],[.206,.002],[.206,.021],[.196,.027],[-.012,.027],[-.022,.016]],-.0155,.0155,.005,GUN);
  b.box(.092,.0295,0,.226,.007,.0155,.001,GUN);for(let i=0;i<10;i++)b.box(-.010+i*.0222,.0345,0,.0120,.0055,.0205,.0008,GUN);
  b.box(.138,.006,.0158,.066,.013,.003,.001,HOLE); // ejection slot. The charging handle in it moves: see rifle.works
  b.at(.052,-.012,.0185,0,0,-.10).box(0,0,0,.112,.013,.003,.001,GUN).box(-.052,-.006,.004,.012,.020,.007,.002,GUN).pop();for(const[x,y]of[[.020,-.031],[.074,-.031],[.196,-.030],[.196,-.012],[.004,-.030]]){side(x,y,.0160,.0036,.0022);side(x,y,-.0160,.0036,.0022)}
  b.box(.146,-.030,.0168,.052,.014,.002,.001,GUN);b.box(.146,-.030,-.0168,.052,.014,.002,.001,GUN);
  b.box(-.004,.040,0,.022,.014,.022,.002,GUN);b.at(-.008,.050,0).lathe([[-.003,.0035],[-.003,.0075],[.003,.0075],[.003,.0035]],12,GUN).pop(); // rear sight
  b.tube([[.020,-.044,0],[.024,-.074,0],[.048,-.082,0],[.082,-.076,0],[.092,-.044,0]],.0032,GUN,5,12);b.at(.046,-.060,0,0,0,.25).box(0,0,0,.005,.026,.006,.001,GUN).pop();b.at(.096,-.058,0,0,0,-.2).box(0,0,0,.006,.026,.016,.002,GUN).pop();
  b.loft([[-.010,-.044,-.0135],[.026,-.044,-.0135],[.026,-.044,.0135],[-.010,-.044,.0135]],[[-.042,-.160,-.013],[-.006,-.165,-.013],[-.006,-.165,.013],[-.042,-.160,.013]],.006,POLY);
  // folding, length-adjustable stock
  b.box(-.034,-.012,0,.030,.048,.030,.004,GUN);by(-.185,-.030,.0145,GUN);b.prism([[-.236,.026],[-.112,.022],[-.102,.006],[-.108,-.020],[-.160,-.030],[-.205,-.112],[-.236,-.118]],-.0165,.0165,.006,FURN);b.box(-.243,-.045,0,.012,.146,.032,.004,MAT.rubber);b.prism([[-.225,.026],[-.128,.022],[-.134,.040],[-.219,.044]],-.0135,.0135,.005,FURN);b.box(-.182,-.020,0,.052,.016,.0345,.003,HOLE);
  // handguard round the barrel and gas tube, with rails and vents
  b.loft([[.212,-.026,-.0150],[.212,-.026,.0150],[.212,.010,.0235],[.212,.027,.0150],[.212,.027,-.0150],[.212,.010,-.0235]],[[.442,-.022,-.0140],[.442,-.022,.0140],[.442,.010,.0220],[.442,.027,.0140],[.442,.027,-.0140],[.442,.010,-.0220]],.004,FURN);
  b.box(.327,.0295,0,.222,.007,.0155,.001,FURN);for(let i=0;i<10;i++)b.box(.227+i*.0222,.0345,0,.0120,.0055,.0205,.0008,FURN);
  for(let i=0;i<4;i++)for(const s of[-1,1])b.at(.252+i*.048,.018,s*.0192,s*.45,0,0).box(0,0,0,.030,.006,.004,.001,HOLE).pop();b.box(.388,-.0260,0,.090,.006,.018,.001,FURN);for(let i=0;i<4;i++)b.box(.356+i*.0222,-.0305,0,.012,.005,.020,.0008,FURN);
  // barrel, gas block with front sight, long slotted muzzle brake
  by(.440,.606,.0082,GUN,14);b.box(.466,.008,0,.040,.036,.020,.004,GUN);b.at(.452,.021,0).cyl(0,.036,.0085,GUN,12,.002).pop();b.box(.470,.038,0,.010,.030,.006,.001,GUN);for(const s of[-1,1])b.at(.470,.043,s*.008,s*.25,0,0).box(0,0,0,.012,.030,.003,.001,GUN).pop();b.box(.512,-.012,0,.012,.018,.010,.002,GUN);
  b.at(.592,0,0).lathe([[0,.010],[.002,.0135],[.012,.0140],[.014,.0125],[.052,.0125],[.056,.0118],[.056,.0042],[.030,.0042],[.030,0]],16,GUN,[,,,,,,HOLE,HOLE]).pop();for(const x of[.614,.624,.634])for(const s of[-1,1])b.box(x,.002,s*.0120,.0045,.013,.002,.0004,HOLE);
  // open sight on a riser, weapon light
  b.box(.098,.040,0,.070,.010,.030,.003,GUN);b.box(.090,.050,0,.054,.014,.036,.004,GUN);for(const s of[-1,1])b.prism([[.080,.054],[.122,.054],[.122,.090],[.100,.092]],s*.0190-.002,s*.0190+.002,.001,GUN);b.box(.111,.091,0,.024,.004,.042,.0015,GUN);b.at(.088,.050,.020).cyl(-.008,.008,.007,GUN,10,.001).pop();
  b.at(.392,.008,-.0370).lathe([[0,0],[0,.0105],[.050,.0105],[.056,.0140],[.078,.0140],[.078,.0115],[.074,.011],[.074,0]],14,GUN,[,,,,,,LENS]).pop();b.box(.418,.008,-.0255,.030,.014,.012,.002,GUN);
  b.pop()}
// AK-12: the charging handle is part of the bolt and flies back and forth with every shot. It doesn't stay open after the last round
rifle.works={reload:'handle',mag:[.152,-.128,.003],handle:[.160,.007,.030],bolt:{at:[.158,.007,.017],slide:.044,draw:b=>{b.push(R);b.at(.158,.007,.017).cyl(-.004,.006,.006,GUN,8,.001).box(.002,0,.012,.010,.010,.024,.003,GUN).pop();b.pop()}},
  eject:[.130,.012,.024],case:'steel',flash:1,rate:700,sounds:'ak12',window:.205};
export function magazine(b){b.push(R); // curved 30-round magazine
  const mg=[[.108,-.038],[.110,-.080],[.118,-.122],[.132,-.164],[.153,-.204],[.166,-.224]],w=[.062,.062,.061,.059,.056,.054],back=mg.map(([x,y],i)=>[x+w[i]*Math.cos(i*.13),y+w[i]*Math.sin(i*.13)*.75]);
  b.prism([...mg,...[...back].reverse()],-.0122,.0122,.0035,POLY);for(const u of[.25,.5,.75])for(const s of[-1,1])b.tube(mg.slice(1).map((p,i)=>[...mix2(p,back[i+1],u),s*.0122]),.0017,POLY,4,7);
  b.at((mg[5][0]+back[5][0])/2,(mg[5][1]+back[5][1])/2,0,0,0,.52).box(0,0,0,.064,.010,.028,.003,POLY).pop();b.pop()}
const mix2=(a,c,t)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];

export function face(b){b.push(HD);
  const sk=ellipsoid([0,.022,0],[.098,.105,.078]),jaw=ellipsoid([.024,-.052,0],[.072,.062,.058]),nose=limb([.090,.004,0],[.101,-.026,0],.009,.013),
    ne=go(HD.clone().invert(),go(T,[-.004,.215,.002])),neck=limb([-.016,-.050,0],ne,.060,.068);
  const f=(x,y,z)=>smin(smin(smin(sk(x,y,z),jaw(x,y,z),.03),nose(x,y,z),.022),neck(x,y,z),.03)-.0022*Math.sin(y*165+2.6*Math.sin(Math.atan2(z,x)*2.5)+x*24)*Math.max(0,Math.min(1,(-.01-y)*16));
  sculpt(b,f,[-.125,-.205,-.105],[.135,.075,.105],.0112,GAI,(x,y,z)=>y>.04&&x<.06);
  b.pop()}

// goggles worn over the eyes: soft frame, single wide lens
function goggles(b){
  const arc=(r,y,n=11,k=1.12)=>Array.from({length:n},(_,i)=>{const a=(i/(n-1)*2-1)*k,q=Math.cos(a);return[.010+q*(.100+r),y,Math.sin(a)*(.084+r)]});
  strap(b,arc(.002,.006),.060,.018,BLK,p=>[p.x-.01,0,p.z],false,18);strap(b,arc(.0125,.007,11,.98),.041,.0025,LENS,p=>[p.x-.01,0,p.z],false,18);
  for(const s of[-1,1])for(const y of[.036,-.023])b.at(.090,y,s*.056,0,-s*.55,0).box(0,0,0,.020,.004,.050,.0015,BLK).pop();}
export const eyewear=b=>{b.push(HD);goggles(b);b.pop()};

export function helmet(b){b.push(HD);
  // smooth and deep, coming down over the ears, under a loose camouflage cover
  const o=ellipsoid([-.008,.034,0],[.138,.128,.119]),st=(a,c,x)=>{x=Math.max(0,Math.min(1,(x-a)/(c-a)));return x*x*(3-2*x)},cut=(x,z)=>.044-.080*st(.062,-.010,x)+.010*st(-.05,-.11,x);
  const wr=(x,y,z)=>.0016*Math.sin(x*70+z*55+2*Math.sin(y*60))+.0012*Math.sin(z*110-y*70+x*30);
  sculpt(b,(x,y,z)=>smax(o(x,y,z)+wr(x,y,z),cut(x,z)-y,.012),[-.160,-.062,-.135],[.145,.176,.135],.0128,(x,y,z)=>y<cut(x,z)+.003&&x*x/.0118+z*z/.0088<1?BLK:camo(2),(x,y,z)=>y<cut(x,z)+.004&&(x*x/.0098+z*z/.0072)<1);
  // elastic band with a tuck of scrim, goggle strap, cover ties
  const band=(y,r,n=20)=>Array.from({length:n},(_,i)=>{const a=i/n*6.283,k=Math.sqrt(Math.max(.05,1-((y-.034)/.128)**2));return[-.008+Math.cos(a)*(.138*k+r),y-.012*Math.cos(a)*-1,Math.sin(a)*(.119*k+r)]});
  strap(b,band(.066,.003),.020,.003,WEBD,p=>[p.x+.008,(p.y-.034)*.6,p.z],true,28);
  for(const s of[-1,1]){
    // active hearing cups showing below the shell, chin straps
    b.at(-.008,-.040,s*.076,0,s>0?-Math.PI/2:Math.PI/2,0).push(new THREE.Matrix4().makeScale(1,1.12,1)).lathe([[0,.030],[.004,.035],[.014,.036],[.020,.032],[.030,.028],[.034,0]],16,HARD,[MAT.rubber,MAT.rubber,MAT.rubber]).pop().pop();
    strap(b,[[.044,-.006,s*.100],[.044,-.045,s*.078],[.044,-.092,s*.046],[.052,-.116,0]],.016,.003,WEBD,p=>[.1*p.x,p.y<-.08?-1:0,s*.6],false,10);strap(b,[[-.050,-.030,s*.094],[-.010,-.076,s*.070],[.034,-.092,s*.050]],.015,.003,WEBD,p=>[0,0,s],false,7)}
  b.box(.056,-.122,0,.024,.008,.030,.003,BLK);
  goggles(b);
  // bracket for night vision on the brow, rear pouch
  b.at(.134,.086,0,0,0,.36).box(0,0,0,.010,.040,.036,.003,BLK).box(.006,-.004,0,.008,.022,.022,.002,GUN).pop();
  b.at(-.142,.045,0,0,0,-.12).box(0,0,0,.022,.050,.080,.008,camo(7)).pop();
  b.pop()}
export const rpgFit={left:[.080,.002,0],right:[.196,.012,0],muzzle:[.88,0,0],sight:[-.010,.060,-.052]};

// ---------- weapons for the specialist classes
// SVDM sniper rifle, 1.15 m: long gas system, folding stock, telescopic sight
export function svdm(b){b.push(R);const by=(a,c,r,m,s=16)=>b.cyl(a,c,r,m,s,.0015);
  b.prism([[-.030,-.040],[.212,-.040],[.212,.006],[-.030,.006]],-.0170,.0170,.003,GUN);b.prism([[-.030,.004],[.206,.004],[.206,.022],[.194,.029],[-.018,.029],[-.030,.018]],-.0160,.0160,.005,GUN);
  b.box(.085,.0315,0,.236,.007,.0155,.001,GUN);for(let i=0;i<10;i++)b.box(-.020+i*.0222,.0365,0,.0120,.0055,.0205,.0008,GUN);b.box(.120,.008,.0163,.092,.014,.003,.001,HOLE);b.at(.158,.009,.018).cyl(-.004,.006,.006,GUN,8,.001).box(.002,0,.012,.010,.010,.024,.003,GUN).pop();
  b.at(.040,-.012,.0190,0,0,-.08).box(0,0,0,.100,.014,.003,.001,GUN).box(-.046,-.006,.004,.012,.020,.007,.002,GUN).pop();
  b.tube([[.018,-.042,0],[.022,-.074,0],[.048,-.082,0],[.080,-.076,0],[.088,-.042,0]],.0032,GUN,5,10);b.at(.046,-.060,0,0,0,.25).box(0,0,0,.005,.026,.006,.001,GUN).pop();
  b.loft([[-.010,-.042,-.0135],[.026,-.042,-.0135],[.026,-.042,.0135],[-.010,-.042,.0135]],[[-.042,-.160,-.013],[-.006,-.165,-.013],[-.006,-.165,.013],[-.042,-.160,.013]],.006,POLY);
  // folding skeleton stock with a raised cheek rest
  b.box(-.044,-.014,0,.030,.050,.032,.004,GUN);b.bar([-.050,.006,0],[-.232,.016,0],.0095,FURN,10);b.bar([-.054,-.030,0],[-.232,-.104,0],.0085,FURN,10);b.box(-.236,-.044,0,.020,.140,.030,.006,FURN);b.box(-.249,-.044,0,.010,.150,.034,.004,MAT.rubber);b.box(-.140,.030,0,.120,.024,.032,.008,FURN);for(const x of[-.105,-.175])b.box(x,.018,0,.010,.020,.014,.002,GUN);b.bar([-.150,.010,0],[-.150,-.068,0],.0060,FURN,8);
  // ventilated handguard, gas tube, long barrel and slotted flash hider
  b.loft([[.212,-.026,-.0155],[.212,-.026,.0155],[.212,.012,.0235],[.212,.028,.0140],[.212,.028,-.0140],[.212,.012,-.0235]],[[.470,-.020,-.0130],[.470,-.020,.0130],[.470,.010,.0195],[.470,.026,.0120],[.470,.026,-.0120],[.470,.010,-.0195]],.004,FURN);
  for(let i=0;i<6;i++)for(const s of[-1,1])b.at(.245+i*.038,.010,s*(.0236-i*.0006)).box(0,0,0,.022,.010,.003,.001,HOLE).pop();
  by(.465,.852,.0098,GUN,14);by(.470,.560,.0085,GUN,12);b.at(.470,.020,0).cyl(0,.090,.0080,GUN,12,.002).pop();b.box(.566,.012,0,.034,.040,.022,.004,GUN);b.box(.800,.016,0,.026,.024,.020,.003,GUN);b.box(.802,.040,0,.008,.030,.005,.001,GUN);for(const s of[-1,1])b.at(.802,.044,s*.009,s*.25,0,0).box(0,0,0,.010,.028,.003,.001,GUN).pop();
  b.at(.838,0,0).lathe([[0,.010],[.003,.0130],[.058,.0130],[.062,.0118],[.062,.0050],[.030,.0050],[.030,0]],16,GUN,[,,,,HOLE,HOLE]).pop();for(const a of[0,1.257,2.513,-1.257,-2.513])b.at(.870,0,0,a,0,0).box(0,.0122,0,.036,.003,.0040,.0005,HOLE).pop();
  // telescopic sight, long and slim with a rubber eyecup
  b.at(-.030,.074,0).lathe([[-.022,.014],[-.030,.0205],[-.004,.0215],[.000,.0190],[.040,.0190],[.050,.0145],[.110,.0140],[.118,.0185],[.165,.0185],[.172,.0140],[.205,.0140],[.255,.0235],[.330,.0240],[.332,.0225],[.320,.0210]],20,GUN,[BLK,BLK,BLK]).lathe([[-.016,0],[-.016,.0150]],14,GLASS).lathe([[.318,.0215],[.318,0]],16,OPT).pop();
  b.post(.111,.088,0,.0130,.020,GUN,14,.003);b.at(.111,.074,.014,0,-Math.PI/2,0).cyl(0,.018,.0130,GUN,14,.003).pop();b.box(.080,.046,0,.120,.012,.030,.003,GUN);for(const x of[.050,.155]){b.box(x,.056,0,.022,.018,.028,.003,GUN);b.at(x,.074,0).lathe([[-.010,.0140],[-.010,.0190],[.010,.0190],[.010,.0140]],16,GUN).pop()}
  b.box(.440,-.030,0,.044,.014,.034,.004,GUN);for(const s of[-1,1]){b.bar([.445,-.034,s*.020],[.640,-.036,s*.024],.0060,GUN,8);b.box(.648,-.036,s*.024,.018,.014,.014,.004,MAT.rubber)}
  b.pop()}
export function svdmMag(b){b.push(R);b.prism([[.108,-.036],[.176,-.036],[.186,-.116],[.180,-.128],[.120,-.122]],-.0132,.0132,.004,GUN);for(const x of[.128,.146,.164])b.bar([x,-.048,.0132],[x+.008,-.112,.0132],.0017,GUN,5);b.pop()}

// Kornet: the missile's 1.2 m tube, and the stand it fires from
export function kornetTube(b){
  b.at(-.605,0,0).lathe([[.02,.060],[0,.060],[0,.088],[.010,.094],[.070,.094],[.080,.088],[.082,.080],[1.128,.080],[1.130,.088],[1.140,.094],[1.200,.094],[1.210,.088],[1.210,.060],[1.190,.060]],20,OLV,[BLK,BLK,BLK,,,BLK,,BLK,,,BLK,BLK,BLK]).pop();
  b.at(-.585,0,0).lathe([[0,0],[0,.061]],16,GUN).pop();b.at(.585,0,0).lathe([[0,.061],[0,0]],16,GUN).pop();
  for(const x of[-.40,-.12,.16,.42])b.at(x,0,0).lathe([[0,.080],[0,.0845],[.022,.0845],[.022,.080]],16,GUN).pop();b.box(-.05,.083,0,.36,.012,.034,.004,GUN);for(const x of[-.20,.10])b.box(x,.094,0,.018,.024,.030,.004,GUN);b.tube([[-.20,.104,0],[-.12,.118,0],[.02,.118,0],[.10,.104,0]],.010,BLK,7,12);
  b.box(.30,.0,.0812,.20,.055,.0015,.0005,CLOTH.webbing);b.box(-.50,-.070,.045,.060,.040,.050,.008,GUN)}
export const KORNET=[.985,.92,0]; // where the middle of the tube sits once it is on the stand, from the soldier's feet
export function kornetStand(b){ // modelled standing on the ground, centred under the tube
  // three spread legs, then the turning head and the cradle under the tube
  for(const[x,z]of[[.50,0],[-.38,.44],[-.38,-.44]]){const h=[-.06+(x+.06)*.10,.405,z*.10];b.bar(h,[x*.94,.030,z*.94],.018,OLV,10);b.bar(lerp(h,[x,.02,z],.40),lerp(h,[x,.02,z],.60),.0225,GUN,10);b.at(x*.95,0,z*.95).post(0,0,0,.050,.016,GUN,12,.004).post(0,.012,0,.018,.040,GUN,10,.004).pop()}
  b.at(0,-.18,0);
  b.box(-.05,1.000,0,.62,.026,.110,.007,OLV);for(const x of[-.30,.20])for(const s of[-1,1])b.box(x,1.032,s*.074,.050,.070,.022,.006,GUN);b.post(-.06,.60,0,.040,.40,GUN,12,.006);b.post(-.06,.555,0,.070,.070,OLV,14,.010);b.at(-.06,.88,0,Math.PI/2,0,0).post(0,-.075,0,.034,.150,GUN,16,.006).pop();b.box(-.06,.75,.052,.060,.080,.050,.010,GUN);
  // sight and tracker under the rear of the tube, eyepiece towards the gunner
  b.box(-.295,.905,0,.250,.150,.180,.016,OLV);b.box(-.295,.905,.098,.150,.090,.020,.006,GUN);b.at(-.170,.925,-.035).lathe([[0,.046],[.036,.046],[.040,.041],[.022,.038]],20,GUN).lathe([[.022,.039],[.022,0]],16,OPT).pop();b.at(-.170,.880,.045).lathe([[0,.026],[.024,.026],[.026,.021],[.012,.019]],16,GUN).lathe([[.012,.020],[.012,0]],14,GLASS).pop();
  b.at(-.420,.935,.0).lathe([[-.095,.019],[-.095,.032],[-.070,.034],[-.050,.024],[.004,.024]],18,BLK).lathe([[-.086,0],[-.086,.021]],14,GLASS).pop();
  // upright control handles, and the wheels that turn and tip it
  for(const s of[-1,1]){b.bar([-.42,.850,s*.075],[-.500,.850,s*.125],.012,GUN,8);b.post(-.500,.735,s*.125,.0155,.130,BLK,12,.004)}
  b.at(-.06,.70,-.085,Math.PI/2,0,0).geo(new THREE.TorusGeometry(.045,.007,6,14).rotateX(Math.PI/2),GUN).post(0,-.03,0,.010,.050,GUN,10,.002).pop();
  b.tube([[-.33,.835,.06],[-.28,.74,.09],[-.16,.68,.07],[-.10,.72,.03]],.008,BLK,6,12);b.pop()}
export const kornetFit={tripod:KORNET,under:-.036,controls:[[-.500,-.300,-.125],[-.500,-.300,.125]],muzzle:[.62,0,0],sight:[-.530,-.165,0]};
export const kornetBack=E(-.272,.050,0,0,0,.04).multiply(E(0,0,0,.70,0,0)).multiply(E(0,.02,0,0,0,Math.PI/2)).multiply(E(0,0,0,2.4,0,0));

// loose hood for the sniper
export function hood(b){b.push(HD);b.at(-.012,-.018,0,0,0,0,[.084,.150,.098]).geo(new THREE.SphereGeometry(1,14,9),BLK).pop(); // dark lining, so no daylight shows past the goggles
  const o=ellipsoid([-.014,.018,0],[.142,.140,.118]),low=ellipsoid([-.020,-.095,0],[.125,.085,.135]);
  sculpt(b,(x,y,z)=>smin(o(x,y,z),low(x,y,z),.05)+.0022*Math.sin(x*60+y*85+2*Math.sin(z*50))+.0016*Math.sin(z*95-y*60),[-.175,-.195,-.155],[.145,.175,.155],.0138,GAI,(x,y,z)=>x>.050+.35*Math.max(0,y-.045)&&Math.abs(z)<.076&&y<.040);b.pop()}
// heavy extra armour for the sapper: shoulder, thigh and groin plates
export function heavyArmour(b){
  for(const[s,e,q]of[[shR,elR,1],[shL,elL,-1]]){b.push(limbFrame(s,e,[-.1,.3,q]));for(let i=0;i<(q>0?1:3);i++)b.box(0,.028-i*.052,.076-i*.003,.128-i*.008,.060,.022,.008,camo(3+i)); // the right side stops above the flag
    strap(b,ring(.076,.076,q>0?-.150:-.125,10),.024,.004,WEBD,radial,true,12);b.pop()}}
export function thighPlates(b){for(const i of[0,1]){const m=limbFrame(hip[i],knee[i],[.9,0,i?.45:-.45]);b.push(m);b.loft([[-.075,-.300,.070],[.075,-.300,.070],[.085,-.075,.092],[-.085,-.075,.092]],[[-.062,-.292,.096],[.062,-.292,.096],[.070,-.085,.120],[-.070,-.085,.120]],.012,camo(5+i));for(const y of[-.12,-.24])strap(b,ring(.103-.05*Math.abs(y+.10),.103-.05*Math.abs(y+.10),y,12),.024,.004,WEBD,radial,true,14);b.pop()}}

// PKP Pecheneg machine gun: barrel inside a ribbed cooling jacket, skeleton stock, belt fed from a steel box on the right. 1.155 m
export function pkp(b){b.push(R);const by=(a,c,r,m,s=16)=>b.cyl(a,c,r,m,s,.0015);
  b.prism([[-.036,-.046],[.236,-.046],[.236,.016],[-.036,.016]],-.0225,.0225,.004,GUN);b.prism([[-.036,.014],[.190,.014],[.190,.030],[.176,.038],[-.020,.036],[-.036,.026]],-.0235,.0235,.006,GUN);for(let i=0;i<3;i++)b.box(.030+i*.045,.0385,0,.030,.004,.030,.0015,GUN);
  // feed side on the right, spent cases leave on the left
  b.box(.118,.006,.034,.086,.026,.026,.004,GUN);b.box(.118,.022,.034,.076,.008,.028,.002,GUN);b.box(.120,-.008,-.0232,.058,.022,.003,.001,HOLE);b.at(.120,.006,-.026,-.3,0,0).box(0,0,0,.062,.012,.003,.001,GUN).pop();b.box(.040,-.020,.0235,.120,.007,.006,.002,GUN);b.at(-.010,-.020,.032).box(0,0,0,.012,.012,.020,.003,GUN).pop();
  for(const[x,y]of[[-.024,-.034],[.040,-.036],[.222,-.036],[.222,.004],[-.024,.006]])for(const s of[-1,1])b.at(x,y,s*.0222,0,s>0?-Math.PI/2:Math.PI/2,0).cyl(0,.0025,.0042,STEEL,9,.0008).pop();b.at(-.004,-.030,-.0225,0,Math.PI/2,0).cyl(0,.006,.008,GUN,10,.001).pop();
  b.tube([[.018,-.046,0],[.022,-.076,0],[.050,-.084,0],[.076,-.078,0],[.084,-.046,0]],.0034,GUN,5,10);b.at(.046,-.062,0,0,0,.25).box(0,0,0,.005,.026,.006,.001,GUN).pop();
  b.loft([[-.010,-.046,-.0140],[.027,-.046,-.0140],[.027,-.046,.0140],[-.010,-.046,.0140]],[[-.042,-.160,-.013],[-.006,-.165,-.013],[-.006,-.165,.013],[-.042,-.160,.013]],.006,FURN);
  // skeleton stock with its open middle
  b.prism([[-.236,.024],[-.036,.014],[-.036,-.014],[-.110,-.012],[-.236,-.006]],-.0165,.0165,.005,FURN);b.prism([[-.036,-.020],[-.036,-.044],[-.140,-.078],[-.206,-.120],[-.236,-.122],[-.236,-.092],[-.200,-.084],[-.130,-.050]],-.0165,.0165,.005,FURN);b.prism([[-.238,.024],[-.206,.018],[-.206,-.118],[-.238,-.122]],-.0170,.0170,.005,FURN);b.box(-.244,-.049,0,.012,.148,.034,.004,GUN);b.box(-.215,.030,0,.050,.008,.026,.003,GUN);
  // gas tube below, cooling jacket above with its air windows and ribs
  b.at(.236,-.0255,0).cyl(0,.300,.0105,GUN,14,.002).pop();b.box(.530,-.014,0,.034,.044,.026,.004,GUN);b.at(.546,-.0255,0).cyl(0,.016,.0130,STEEL,12,.002).pop();b.box(.240,-.012,0,.018,.056,.044,.004,GUN);
  b.at(.236,0,0).lathe([[0,.014],[.002,.0220],[.012,.0232],[.590,.0232],[.600,.0215],[.600,.0125],[.560,.0125]],22,GUN,[,,,,,HOLE]).pop();for(let i=0;i<5;i++)for(const a of[.95,-.95,2.2,-2.2])b.at(.372+i*.030,0,0,a,0,0).box(0,.0224,0,.020,.004,.0085,.002,HOLE).pop();
  for(let i=0;i<10;i++)b.at(.560+i*.0235,0,0).lathe([[0,.0230],[.0015,.0246],[.0065,.0246],[.008,.0230]],20,GUN).pop();
  // carrying handle to the left of the sights
  b.bar([.285,.014,-.016],[.292,.036,-.030],.0050,GUN,8);b.bar([.460,.014,-.016],[.452,.036,-.030],.0050,GUN,8);b.at(.282,.039,-.032).cyl(0,.180,.0088,FURN,12,.003).pop();
  // sights: notch behind, hooded post in front
  b.box(.200,.034,0,.050,.012,.022,.003,GUN);b.at(.196,.043,0,0,0,.10).box(0,0,0,.060,.004,.014,.001,GUN).pop();for(const s of[-1,1])b.box(.170,.051,s*.0055,.004,.012,.007,.001,GUN);
  b.box(.798,.030,0,.026,.018,.018,.003,GUN);b.box(.798,.046,0,.005,.020,.0032,.0008,GUN);for(const s of[-1,1])b.at(.798,.050,s*.009,s*.20,0,0).box(0,0,0,.012,.026,.003,.001,GUN).pop();
  // barrel end and long slotted flash hider
  by(.780,.850,.0112,GUN,14);b.at(.838,0,0).lathe([[0,.0112],[.003,.0138],[.014,.0142],[.018,.0122],[.062,.0136],[.068,.0126],[.068,.0060],[.034,.0060],[.034,0]],16,GUN,[,,,,,,HOLE,HOLE]).pop();for(const a of[.6,1.86,3.14,-1.86,-.6])b.at(.876,0,0,a,0,0).box(0,.0122,0,.034,.004,.0042,.0005,HOLE).pop();
  b.pop()}
export const pkpMuzzle=[.907,0,0],pkpSight=[-.060,.059,0],pkpLegs={hinge:[.795,-.030,0],foot:[.478,-.037,0],way:1};
export function pkpBipod(b){b.push(R);b.box(.795,-.024,0,.030,.018,.030,.004,GUN);b.at(.795,-.030,0,0,Math.PI/2,0).cyl(-.026,.026,.0085,GUN,12,.002).pop();for(const s of[-1,1]){b.loft([[.795,-.036,s*.020-.006],[.795,-.026,s*.020-.006],[.795,-.026,s*.020+.006],[.795,-.036,s*.020+.006]],[[.500,-.042,s*.098-.005],[.500,-.032,s*.098-.005],[.500,-.032,s*.098+.005],[.500,-.042,s*.098+.005]],.002,GUN);b.box(.488,-.037,s*.101,.022,.012,.036,.004,GUN);b.bar([.487,-.037,s*.101],[.472,-.037,s*.104],.0045,STEEL,7)}b.pop()}
// steel ammunition box with the belt running up into the feed
export function pkpBelt(b){b.push(R);b.box(.129,-.114,.016,.098,.126,.074,.007,OLV);b.box(.129,-.051,.016,.104,.012,.080,.004,GUN);for(const x of[.100,.129,.158]){b.box(x,-.118,.0535,.012,.096,.003,.001,OLV);b.box(x,-.118,-.0215,.012,.096,.003,.001,OLV)}b.box(.0785,-.070,.016,.006,.026,.022,.002,GUN);b.box(.129,-.176,.016,.090,.005,.060,.002,GUN);
  beltOf(b,[[.122,-.050,.050],[.122,-.030,.060],[.120,-.008,.060],[.118,.012,.046]],.0068,.068,6);b.pop()}
