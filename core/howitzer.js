// The towed howitzers of the gun battery (#224): an M777 for the USA, a 2A65 Msta-B for Russia. Only for show, like
// the mechanics of a repair bay: the match knows nothing about them. +x is the way the gun points, metres.
// Sizes follow the published ones roughly: M777 about 10.7 m long to.fire, Msta-B about 12.7 m.
import * as THREE from 'three';
import {Builder} from './builder.js';
import {PAINT,MAT} from './parts.js';
import {vehicleMat} from './world.js';

const {steel:STEEL,gunmetal:GUN,rubber:RUB,fitting:DARK,brass:BRASS}=MAT,{PI}=Math;
export const TRUNNION=1.25;
const SHAPE={
  usa:{tube:5.6,bore:.11,wheel:.55,track:1.30,trail:4.4,spread:.42,legs:true,shield:false},
  russia:{tube:7.0,bore:.11,wheel:.62,track:1.25,trail:5.0,spread:.45,legs:false,shield:true}
};
const made=new Map();
const mirror=f=>{for(const s of[1,-1])f(s)};

function carriage(S,P){
  const b=new Builder();
  b.box(0,.66,0,1.5,.34,1.05,.04,P.main); // saddle
  b.post(0,.82,0,.45,.14,P.dark,24);
  mirror(s=>{
    b.box(-.05,1.05,s*.46,.62,.55,.10,.02,P.main); // trunnion cheek
    b.at(.0,TRUNNION,s*.53,0,PI/2,0).cyl(-.05,.05,.11,DARK,16).pop();
    // wheel, its axle arm and hub
    b.bar([0,.68,s*.5],[.1,S.wheel,s*S.track],.07,P.dark,8);
    b.at(.1,S.wheel,s*S.track,0,PI/2,0).lathe([[-.17,0],[-.17,S.wheel-.09],[-.12,S.wheel],[.12,S.wheel],[.17,S.wheel-.09],[.17,0]],32,RUB).cyl(-.19,.19,S.wheel*.48,P.main,24).cyl(-.22,.22,.09,STEEL,12).pop();
    // rear trail with its spade
    const end=[-S.trail,.16,s*S.trail*S.spread];
    b.bar([-.55,.62,s*.40],end,.11,P.main,8);
    b.at(end[0],.22,end[2],0,s*.4,0).box(0,0,0,.14,.55,.75,.02,P.panel).pop();
    b.at(end[0]+.5,.34,end[2]-s*.20,0,s*.4,0).box(0,0,0,.5,.12,.12,.02,DARK).pop(); // handle
    if(S.legs){b.bar([.55,.58,s*.42],[2.1,.12,s*1.45],.09,P.main,8);b.post(2.1,0,s*1.45,.30,.09,P.dark,16)}
    if(S.shield){b.at(.55,1.35,s*.82,0,s*-.12,.16).box(0,0,0,.035,1.15,.85,.008,P.main).pop()}
  });
  if(!S.legs){b.post(.75,0,0,.55,.10,P.dark,20);b.bar([.45,.6,0],[.75,.1,0],.14,P.panel,10)} // firing platform
  return b.geometry()}

// the cradle and recoil cylinders, measured from the trunnion
function cradle(S,P){
  const b=new Builder();
  b.box(.45,-.14,0,2.3,.14,.56,.025,P.main);
  mirror(s=>{b.at(0,-.05,s*.24).cyl(-.5,1.9,.085,P.dark,16).cyl(1.9,2.5,.045,STEEL,12).pop();b.box(.1,.02,s*.30,.55,.30,.05,.012,P.panel)});
  b.box(-.15,.22,.36,.24,.20,.16,.02,DARK);b.at(-.02,.24,.36).cyl(0,.16,.05,GUN,12).pop(); // sight
  b.at(-.45,-.05,.42,0,PI/2,0).lathe([[0,.20],[.03,.20],[.03,.17],[0,.17]],20,DARK).pop(); // handwheel
  return b.geometry()}

// the barrel, breech and muzzle brake: this is what runs back when it fires
function barrel(S,P){
  const b=new Builder(),L=S.tube,x0=-1.0,end=x0+L,r=S.bore;
  b.box(x0+.12,0,0,.55,.36,.40,.035,GUN);b.box(x0-.19,0,0,.10,.28,.30,.02,STEEL); // breech
  b.bar([x0-.16,.02,.18],[x0-.34,.02,.34],.022,DARK,6);
  b.lathe([[x0+.4,r*1.75],[x0+1.7,r*1.65],[x0+1.75,r*1.3],[x0+L*.6,r*1.12],[end-.55,r*.92],[end-.52,r*.92]],28,P.dark);
  // muzzle brake: a collar, two open baffles and the lip
  for(const[a,c,k]of[[-.55,-.45,1.55],[-.30,-.20,1.75],[-.06,.04,1.75]])b.cyl(end+a,end+c,r*k,P.main,24);
  mirror(s=>b.box(end-.25,0,s*r*1.25,.55,r*1.5,.035,.006,P.main));
  b.cyl(end-.55,end+.04,r*.72,DARK,16);
  return b.geometry()}

const flashGeo=()=>{const g=new THREE.ConeGeometry(.55,2.2,12,1,true);g.rotateZ(PI/2);g.translate(1.1,0,0);return g};

// one gun. Returns {group, lay(pitch radians), recoil(metres), flash(0..1), muzzle}
export function howitzer(side){
  const S=SHAPE[side],P=PAINT[side];
  let o=made.get(side);
  if(!o){o={mat:vehicleMat({shelter:[1.4,.9],dust:.4}),carriage:carriage(S,P),
    // measured from the ground, not from the trunnion: the paint shader reads height from the corners
    cradle:cradle(S,P).translate(0,TRUNNION,0),barrel:barrel(S,P).translate(0,TRUNNION,0),flash:flashGeo(),
    fire:new THREE.MeshStandardMaterial({color:0x000000,emissive:0xffc56a,emissiveIntensity:4,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide})};made.set(side,o)}
  const mesh=(g,name)=>{const m=new THREE.Mesh(g,o.mat);m.name=name;m.castShadow=m.receiveShadow=true;return m};
  const group=new THREE.Group(),gun=new THREE.Group(),slide=new THREE.Group(),flash=new THREE.Mesh(o.flash,o.fire),muzzle=new THREE.Object3D();
  group.name='howitzer';gun.position.set(0,TRUNNION,0);
  muzzle.position.set(S.tube-1.0+.05,0,0);flash.position.copy(muzzle.position);flash.visible=false;
  const down=(g,name)=>{const m=mesh(g,name);m.position.y=-TRUNNION;return m};
  slide.add(down(o.barrel,'barrel'),muzzle,flash);gun.add(down(o.cradle,'cradle'),slide);group.add(mesh(o.carriage,'carriage'),gun);
  return{group,muzzle,lay:a=>{gun.rotation.z=a},recoil:d=>{slide.position.x=-d},flash:k=>{flash.visible=k>0;flash.scale.setScalar(.4+k)}}}

// a shell, 155 mm or 152 mm, standing on its base at the origin and pointing along +x
let round;
export function shellGeo(){if(!round){const b=new Builder();b.lathe([[0,0],[0,.075],[.04,.078],[.50,.078],[.66,.055],[.80,.012],[.82,0]],16,PAINT.russia.main,[DARK,BRASS]);round=b.geometry()}return round}
