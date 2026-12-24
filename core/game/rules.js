// The numbers a match is played with. Every value here is Proposed: a starting point for the owner to try and change.
// No drawing and no three.js in core/game/, except view.js, effects.js and the page itself, so the match can run in any engine.
//
// Damage is what one shot takes off each kind of target. A tank has 1,000 health, so four tank shells kill a tank.
// heavy: tanks. light: other vehicles. foot: soldiers. air: helicopters. house: buildings
const gun=(name,kind,range,reload,damage,more={})=>({name,kind,range,reload,damage,speed:900,...more});
export const TYPES={
  tank:{name:['M1A2 Abrams','T-90M'],ids:['m1a2-abrams','t-90m'],role:'Tank',sign:'armour',move:'vehicle',armour:'heavy',health:1000,speed:10,accel:4,turn:.8,radius:3.6,sight:350,turret:.9,good:'Tanks, vehicles and buildings',weak:'Helicopters and anti-tank teams',
    weapons:[gun('Main gun','shell',350,6,{heavy:250,light:350,foot:90,house:100}),gun('Machine gun','bullet',200,1,{foot:22})]},
  carrier:{name:['M2 Bradley','BMP-3'],ids:['m2-bradley','bmp-3'],role:'Infantry carrier',sign:'mech',move:'vehicle',armour:'light',health:700,speed:11,accel:4,turn:.9,radius:3.3,sight:380,turret:1.2,good:'Soldiers and light vehicles',weak:'Tanks',
    weapons:[gun('Cannon','burst',250,1.5,{heavy:12,light:60,foot:55,air:35,house:25}),gun('Missile','missile',320,15,{heavy:330,light:400,house:110},{speed:170})]},
  air:{name:['Stryker SHORAD','Pantsir-S1'],ids:['stryker-shorad','pantsir-s1'],role:'Air defence',sign:'air',move:'vehicle',armour:'light',health:600,speed:11,accel:4,turn:.8,radius:3.6,sight:380,radar:600,turret:1.6,good:'Helicopters',weak:'Tanks and anti-tank teams',
    weapons:[gun('Missile','missile',600,4,{air:300},{speed:320}),gun('Cannon','burst',250,1.5,{heavy:5,light:40,foot:40,air:40,house:15})]},
  heli:{name:['AH-64 Apache','Ka-52'],ids:['ah-64-apache','ka-52'],role:'Attack helicopter',sign:'heli',move:'air',armour:'air',health:600,speed:36,accel:12,turn:1.1,radius:9,sight:480,height:34,good:'Tanks and vehicles',weak:'Air defence',
    weapons:[gun('Missile','missile',400,7,{heavy:300,light:400,house:120},{speed:220}),gun('Cannon','burst',250,1,{heavy:5,light:30,foot:35,air:40,house:10})]},
  squad:{name:['Army Rangers','Motor Riflemen'],ids:['army-ranger','motor-rifleman'],role:'Rifle squad',sign:'foot',move:'soldier',armour:'foot',health:500,men:5,speed:3.2,accel:8,turn:5,radius:3.4,sight:320,good:'Other soldiers',weak:'Carriers and tanks',
    weapons:[gun('Rifles','bullet',120,1.2,{foot:42,air:3,house:5})]},
  rocket:{name:['Javelin Team','Kornet Team'],ids:['javelin-team','kornet-team'],role:'Anti-tank team',sign:'rocket',move:'soldier',armour:'foot',health:300,men:3,speed:3.2,accel:8,turn:5,radius:2.6,sight:360,good:'Tanks and vehicles',weak:'Rifle squads and carriers',
    weapons:[gun('Missile','missile',360,8,{heavy:400,light:500,house:130},{speed:150}),gun('Rifles','bullet',120,1.2,{foot:16})]},
  centre:{name:['Command Centre','Command Centre'],ids:['usa-command-centre','russia-command-centre'],role:'Lose it and you lose the battle',sign:'hq',move:null,house:[20.1,17.2],armour:'house',health:5000,speed:0,accel:0,turn:0,radius:12,sight:330,good:'',weak:'Tanks and helicopters',weapons:[]}};
export const DT=.1;                    // the match moves on in steps this long, in seconds, however fast the screen draws
export const ROAD=1.45;                // vehicles are this much faster on a road
export const HIT={still:.96,moving:.8}; // chance that a shot hits
export const REVEAL=3;                 // seconds a unit stays visible after it is last seen or fires at you
// metres along the river and ahead, seen from the American side. The other army is the same turned half way round
export const START={centre:[[0,-870]],tank:[[9,-690],[-9,-690],[9,-672],[-9,-672],[27,-681],[-27,-681]],carrier:[[14,-712],[-14,-712],[33,-712]],air:[[45,-800],[-45,-730]],heli:[[70,-850],[98,-850]],
  squad:[[45,-660],[-45,-660],[24,-222],[-24,-226],[285,-350],[-290,-312]],rocket:[[60,-680],[-60,-680],[0,-240]]};
// how the computer plays. wait: seconds before its first attack. gap: seconds between attacks. share: how much of its army goes each time.
// fewer and more: how its army differs from the player's. It never cheats: it sees, moves and shoots by the same rules
export const LEVELS={
  easy:{name:'Easy',wait:200,gap:170,share:.34,fewer:{tank:2,carrier:1,heli:1,rocket:1},note:'A smaller army that attacks late'},
  normal:{name:'Normal',wait:100,gap:130,share:.6,note:'The same army as yours'},
  hard:{name:'Hard',wait:110,gap:110,share:1,more:{tank:[[45,-690],[-45,-690],[36,-664]],carrier:[[-33,-712]],heli:[[84,-815]],rocket:[[74,-690]]},note:'A bigger army that attacks early, all together'}};
