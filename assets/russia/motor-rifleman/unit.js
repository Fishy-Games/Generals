// Russian motor rifleman in fighting stance. x forward, y up, z right, metres.
import * as THREE from 'three';
import {MAT,CLOTH,CLOTH_RUSSIA,camo,flagRussia} from '../../../core/parts.js';
import {T,HD,R,shR,elR,shL,elL,hip,knee,E,go,add,lerp,limbFrame,ring,radial,uniform,boots,gloves,dress} from '../../../core/body.js';
import {smin,smax,limb,ellipsoid,sculpt,strap} from '../../../core/sculpt.js';

export const meta={
  id:'motor-rifleman',name:'Motor Rifleman',faction:'russia',kind:'infantry',
  size:{weapon:.90},             // AK-12, 0.875 to 0.935 m depending on the stock
  squad:5,contact:[.16,.12],view:{close:2.25,look:.96,soft:.42},
  gunLimits:[-10,20],
  sources:['https://rostec.ru/en/directions/weapons/products-projects/ak-12-ak-15-ak-19-assault-rifles/','https://en.wikipedia.org/wiki/Ratnik_(program)','https://en.wikipedia.org/wiki/6B47_helmet','https://en.wikipedia.org/wiki/RPG-7'],
  known:['Fingers do not move on their own; each hand moves as one piece','Face is covered by goggles and a balaclava','Kit follows the Ratnik set in general shape, not piece by piece','The RPG-7 is carried loaded; no spare rockets are shown yet']
};
const {webbing:WEB,webbingDark:WEBD,glove:GLV,gaiter:GAI,boot:BOOT,sole:SOLE,hard:HARD,black:BLK,lens:LENS,polymer:POLY,earth:FURN}=CLOTH_RUSSIA,{gunmetal:GUN,steel:STEEL,hole:HOLE,glass:GLASS,optic:OPT,olive:OLV,canvasDark:CAN2}=MAT;

function legKit(b){for(const i of[0,1]){ // large round-edged knee pads
    const d=i?[.88,-.12,.46]:[.99,-.12,-.08],k=add(knee[i],d.map(v=>v*.058));b.at(...k,0,Math.atan2(-d[2],d[0]),-.18).push(new THREE.Matrix4().makeScale(1,1.42,1.02));
    b.lathe([[-.034,.066],[.000,.066],[.016,.058],[.026,.040],[.031,.018],[.031,0]],18,HARD).pop();for(const y of[-.030,.004,.038])b.box(.027-Math.abs(y-.004)*.12,y,0,.010,.010,.070,.003,HARD);b.pop();
    for(const o of[.058,-.066]){const c=add(knee[i],[0,o,0]);b.at(...c);strap(b,ring(.081,.081,0,10),.026,.004,WEBD,radial,true,14);b.pop()}}}

function belt(b){
  b.at(.004,.985,0,0,-.08,-.06);strap(b,ring(.138,.178,0,16),.050,.010,WEB,radial,true,26);b.box(.148,0,0,.014,.044,.060,.004,BLK);
  // grenade pouches, water bottle, entrenching tool in its cover
  for(const z of[-.128,.128]){b.at(.118,-.045,z,0,z>0?-.65:.65,0).box(0,0,0,.056,.088,.074,.014,camo(z>0?3:6)).box(.006,.030,0,.054,.034,.080,.007,camo(z>0?4:7)).box(.036,.020,0,.004,.034,.018,.001,WEB).pop()}
  b.bag(-.065,-.080,.212,.105,.190,.085,camo(8),4,14);b.at(-.065,.018,.212).post(0,0,0,.021,.026,BLK,12,.003).pop();
  b.at(-.090,-.090,-.196,.10,0,.06).box(0,0,0,.155,.190,.030,.012,camo(2)).box(0,.075,-.004,.160,.050,.034,.008,camo(5)).pop();b.at(-.090,-.185,-.196,.10,0,.06).post(0,-.13,0,.016,.15,CAN2,10,.004).pop();
  b.box(-.178,-.012,.0,.060,.110,.200,.016,camo(1));b.box(-.206,.022,.0,.012,.048,.190,.005,camo(6));for(const z of[-.055,.055])b.box(-.213,.010,z,.004,.06,.016,.001,WEB);
  b.pop()}

function vest(b){b.push(T);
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

function elbows(b){
  for(const[s,e]of[[shR,elR],[shL,elL]]){const m=limbFrame(s,e,[-1,-.4,0]);m.setPosition(...e);b.push(m);for(const y of[.045])strap(b,ring(.064,.064,y,10),.022,.004,WEBD,radial,true,12);b.at(0,0,.052,0,-Math.PI/2,0).push(new THREE.Matrix4().makeScale(1,1.25,1)).lathe([[-.022,.046],[.004,.044],[.016,.030],[.019,0]],14,HARD).pop().pop();b.pop()}}

function pack(b){b.push(T);
  b.bag(-.232,.010,0,.185,.400,.310,camo(4),1,17);b.box(-.300,-.075,0,.085,.185,.225,.030,camo(6));b.box(-.335,-.005,0,.030,.050,.220,.012,camo(8));b.box(-.235,.205,0,.165,.040,.270,.018,camo(9));
  for(const z of[-.095,.095])strap(b,[[-.150,.225,z],[-.235,.236,z],[-.325,.180,z],[-.362,.050,z],[-.362,-.110,z],[-.330,-.185,z],[-.240,-.200,z]],.024,.004,WEB,p=>[p.x+.2,p.y*.8,0],false,14);
  b.pop()}

// RPG-7: steel tube with a wooden heat guard over the shoulder, a wide rear cone, two grips and a sight on the left. 0.95 m
function launcher(b){
  b.at(-.450,0,0).lathe([[.012,.040],[0,.050],[0,.056],[.010,.058],[.030,.054],[.105,.031],[.130,.026],[.200,.0245],[.500,.0245],[.520,.029],[.600,.029],[.622,.0235],[.930,.0235],[.934,.027],[.950,.027],[.950,.0205],[.900,.0205]],22,GUN,[HOLE,,,,,,,,,,,,,,,HOLE]).pop();
  b.at(-.438,0,0).lathe([[.050,.012],[0,.040]].reverse(),18,HOLE).lathe([[.05,0],[.05,.012]].reverse(),12,HOLE).pop();
  // wooden guard in two halves, held by steel bands
  b.at(-.245,0,0).lathe([[0,.0245],[0,.033],[.010,.0365],[.150,.0375],[.270,.0365],[.280,.033],[.280,.0245]],18,CLOTH.earth).pop();for(const x of[-.215,-.105,.005])b.at(x,0,0).lathe([[0,.0365],[0,.0392],[.012,.0392],[.012,.0365]],18,GUN).pop();for(const s of[-1,1])b.box(-.105,0,s*.0368,.26,.004,.003,.001,HOLE);
  // trigger grip with hammer and guard, second grip behind it
  b.box(.196,-.032,0,.088,.022,.026,.004,GUN);b.loft([[.170,-.040,-.0125],[.206,-.040,-.0125],[.206,-.040,.0125],[.170,-.040,.0125]],[[.146,-.140,-.012],[.180,-.144,-.012],[.180,-.144,.012],[.146,-.140,.012]],.005,CLOTH.earth);
  b.tube([[.208,-.042,0],[.216,-.074,0],[.244,-.072,0],[.250,-.042,0]],.003,GUN,5,8);b.at(.222,-.054,0,0,0,.25).box(0,0,0,.005,.022,.006,.001,GUN).pop();b.at(.148,-.034,0,0,0,.7).box(0,0,0,.026,.010,.010,.002,GUN).pop();
  b.box(.066,-.034,0,.050,.016,.026,.003,GUN);b.loft([[.048,-.040,-.0125],[.084,-.040,-.0125],[.084,-.040,.0125],[.048,-.040,.0125]],[[.044,-.130,-.012],[.078,-.130,-.012],[.078,-.130,.012],[.044,-.130,.012]],.005,CLOTH.earth);
  // folded iron sights
  b.box(.300,.028,0,.050,.010,.016,.002,GUN);b.box(.446,.028,0,.044,.010,.014,.002,GUN);b.box(.128,.030,0,.030,.012,.022,.002,GUN);
  // optical sight on its side bracket
  b.box(.128,.020,-.034,.050,.030,.026,.003,GUN);b.box(.128,.052,-.052,.090,.044,.036,.005,GUN);b.at(.066,.060,-.052).lathe([[-.030,.012],[-.030,.018],[.000,.019],[.004,.014],[.020,.014]],14,BLK).lathe([[-.024,0],[-.024,.013]].reverse(),12,GLASS).pop();
  b.at(.170,.060,-.052).lathe([[0,.014],[.014,.014],[.022,.018],[.052,.018],[.052,.015]],14,GUN).lathe([[.046,.016],[.046,0]],12,OPT).pop();b.at(.128,.074,-.052).post(0,0,0,.009,.012,GUN,10,.002).pop();b.box(.128,.052,-.073,.016,.018,.008,.002,GUN);
  // carrying sling along the underside
  strap(b,[[-.250,-.040,.012],[-.120,-.075,.020],[.000,-.068,.018],[.050,-.040,.012]],.024,.004,WEBD,[0,-1,.2],false,8)}
// the loaded rocket: a separate part, so it can leave the tube
function rocket(b){
  b.at(.480,0,0).lathe([[0,.0190],[.030,.0190],[.034,.0205],[.075,.0205],[.090,.0245],[.150,.0420],[.158,.0425],[.196,.0425],[.206,.0405],[.330,.0135],[.334,.0110],[.362,.0095],[.380,.0060],[.384,0]],22,OLV,[STEEL,STEEL,STEEL,,,,,,,GUN,GUN,GUN,GUN]).pop();
  b.at(.640,0,0).lathe([[0,.0425],[0,.0432],[.010,.0432],[.010,.0425]],22,BLK).pop();for(let i=0;i<6;i++)b.at(.515,0,0,i/6*6.283,0,0).box(0,.0200,0,.010,.004,.005,.001,HOLE).pop()}
const back=E(-.380,.060,0,0,0,.06).multiply(E(0,0,0,.66,0,0)).multiply(E(0,-.130,0,0,0,Math.PI/2)).multiply(E(0,0,0,2.4,0,0));

function sling(b){
  const i=T.clone().invert(),a=go(i,go(R,[.215,-.020,-.026])),z=go(i,go(R,[-.190,-.020,.022]));b.push(T);
  strap(b,[a,[.235,.080,-.085],[.160,.195,-.122],[.050,.276,-.128],[-.050,.270,-.118],[-.135,.195,-.096]],.028,.004,WEBD,p=>[p.x+.03,p.y-.05,p.z*.3],false,20);
  strap(b,[[-.110,-.010,.158],[-.040,.030,.216],[.060,.070,.212],lerp([.060,.070,.212],z,.6),z],.028,.004,WEBD,p=>[p.x*.3,0,1],false,14);b.pop()}

function rifle(b){b.push(R);const by=(a,c,r,m,s=16)=>b.cyl(a,c,r,m,s,.0015),side=(x,y,z,r,h)=>b.at(x,y,z,0,z>0?-Math.PI/2:Math.PI/2,0).cyl(0,h,r,GUN,10,.001).pop();
  // stamped receiver with a stiff top cover and full-length rail
  b.prism([[-.020,-.042],[.214,-.042],[.214,.004],[-.020,.004]],-.0165,.0165,.003,GUN);
  b.prism([[-.022,.002],[.206,.002],[.206,.021],[.196,.027],[-.012,.027],[-.022,.016]],-.0155,.0155,.005,GUN);
  b.box(.092,.0295,0,.226,.007,.0155,.001,GUN);for(let i=0;i<10;i++)b.box(-.010+i*.0222,.0345,0,.0120,.0055,.0205,.0008,GUN);
  b.box(.138,.006,.0158,.066,.013,.003,.001,HOLE);b.at(.158,.007,.017).cyl(-.004,.006,.006,GUN,8,.001).box(.002,0,.012,.010,.010,.024,.003,GUN).pop(); // ejection slot and charging handle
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
function magazine(b){b.push(R); // curved 30-round magazine
  const mg=[[.108,-.038],[.110,-.080],[.118,-.122],[.132,-.164],[.153,-.204],[.166,-.224]],w=[.062,.062,.061,.059,.056,.054],back=mg.map(([x,y],i)=>[x+w[i]*Math.cos(i*.13),y+w[i]*Math.sin(i*.13)*.75]);
  b.prism([...mg,...[...back].reverse()],-.0122,.0122,.0035,POLY);for(const u of[.25,.5,.75])for(const s of[-1,1])b.tube(mg.slice(1).map((p,i)=>[...mix2(p,back[i+1],u),s*.0122]),.0017,POLY,4,7);
  b.at((mg[5][0]+back[5][0])/2,(mg[5][1]+back[5][1])/2,0,0,0,.52).box(0,0,0,.064,.010,.028,.003,POLY).pop();b.pop()}
const mix2=(a,c,t)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];

function head(b){b.push(HD);
  const sk=ellipsoid([0,.022,0],[.098,.105,.078]),jaw=ellipsoid([.024,-.052,0],[.072,.062,.058]),nose=limb([.090,.004,0],[.101,-.026,0],.009,.013),
    ne=go(HD.clone().invert(),go(T,[-.004,.215,.002])),neck=limb([-.016,-.050,0],ne,.060,.068);
  const f=(x,y,z)=>smin(smin(smin(sk(x,y,z),jaw(x,y,z),.03),nose(x,y,z),.022),neck(x,y,z),.03)-.0022*Math.sin(y*165+2.6*Math.sin(Math.atan2(z,x)*2.5)+x*24)*Math.max(0,Math.min(1,(-.01-y)*16));
  sculpt(b,f,[-.125,-.205,-.105],[.135,.075,.105],.0112,GAI,(x,y,z)=>y>.04&&x<.06);
  b.tag('head');
  // helmet: smooth and deep, coming down over the ears, under a loose camouflage cover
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
  // goggles worn over the eyes: soft frame, single wide lens
  const arc=(r,y,n=11,k=1.12)=>Array.from({length:n},(_,i)=>{const a=(i/(n-1)*2-1)*k,q=Math.cos(a);return[.010+q*(.100+r),y,Math.sin(a)*(.084+r)]});
  strap(b,arc(.002,.006),.060,.018,BLK,p=>[p.x-.01,0,p.z],false,18);strap(b,arc(.0125,.007,11,.98),.041,.0025,LENS,p=>[p.x-.01,0,p.z],false,18);
  for(const s of[-1,1])for(const y of[.036,-.023])b.at(.090,y,s*.056,0,-s*.55,0).box(0,0,0,.020,.004,.050,.0015,BLK).pop();
  // bracket for night vision on the brow, rear pouch
  b.at(.134,.086,0,0,0,.36).box(0,0,0,.010,.040,.036,.003,BLK).box(.006,-.004,0,.008,.022,.022,.002,GUN).pop();
  b.at(-.142,.045,0,0,0,-.12).box(0,0,0,.022,.050,.080,.008,camo(7)).pop();
  b.pop()}

export const build=dress({meta,head,rifle,magazine,launcher,rocket,back,tube:{left:[.080,.002,0],right:[.196,.012,0],muzzle:[.88,0,0],sight:[-.010,.060,-.052]},patch:()=>flagRussia(.074,.048),muzzle:[.650,0,0],
  parts:[[uniform,'uniform'],[boots(BOOT,SOLE),'boots'],[legKit,'legKit'],[belt,'belt'],[vest,'kit'],[elbows,'uniform'],[pack,'kit'],[sling,'sling'],[gloves(GLV,HARD),'hands']]});
