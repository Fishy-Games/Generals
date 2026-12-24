// The numbers a match is played with. Unless a line says Decided, a value is Proposed: a starting point for the owner to try and change.
// Costs, times and power are the ones in each unit's and building's own RULES.md. Change them in both places.
// Only army.js, effects.js, hud.js and main.js draw. Nothing else in core/game/ uses three.js, so the match can run in any engine.
//
// Damage is what one shot takes off each kind of target. A tank has 1,000 health, so four tank shells kill a tank.
// heavy: tanks. light: other vehicles. foot: soldiers. air: helicopters. house: buildings
const house=(name,id,sign,size,health,sight)=>({name:[name,name],ids:['usa-'+id,'russia-'+id],sign,move:null,house:size,armour:'house',health,speed:0,accel:0,turn:0,radius:Math.hypot(...size)*.42,sight,good:'',weak:'Tanks and helicopters',weapons:[]});
const gun=(name,kind,range,reload,damage,more={})=>({name,kind,range,reload,damage,speed:900,...more});
// cost in dollars and time in seconds: what it takes to make one
export const TYPES={
  tank:{name:['M1A2 Abrams','T-90M'],ids:['m1a2-abrams','t-90m'],role:'Tank',cost:1200,time:30,sign:'armour',move:'vehicle',armour:'heavy',health:1000,speed:10,accel:4,turn:.8,radius:3.6,sight:350,turret:.9,good:'Tanks, vehicles and buildings',weak:'Helicopters and anti-tank teams',
    weapons:[gun('Main gun','shell',350,6,{heavy:250,light:350,foot:90,house:100}),gun('Machine gun','bullet',200,1,{foot:22})]},
  carrier:{name:['M2 Bradley','BMP-3'],ids:['m2-bradley','bmp-3'],role:'Infantry carrier',cost:900,time:25,sign:'mech',move:'vehicle',armour:'light',health:700,speed:11,accel:4,turn:.9,radius:3.3,sight:380,turret:1.2,good:'Soldiers and light vehicles',weak:'Tanks',
    weapons:[gun('Cannon','burst',250,1.5,{heavy:12,light:60,foot:55,air:35,house:25}),gun('Missile','missile',320,15,{heavy:330,light:400,house:110},{speed:170})]},
  air:{name:['Stryker SHORAD','Pantsir-S1'],ids:['stryker-shorad','pantsir-s1'],role:'Air defence',cost:900,time:25,sign:'air',move:'vehicle',armour:'light',health:600,speed:11,accel:4,turn:.8,radius:3.6,sight:380,radar:600,turret:1.6,good:'Helicopters',weak:'Tanks and anti-tank teams',
    weapons:[gun('Missile','missile',600,4,{air:300},{speed:320}),gun('Cannon','burst',250,1.5,{heavy:5,light:40,foot:40,air:40,house:15})]},
  heli:{name:['AH-64 Apache','Ka-52'],ids:['ah-64-apache','ka-52'],role:'Attack helicopter',cost:1500,time:40,sign:'heli',move:'air',armour:'air',health:600,speed:36,accel:12,turn:1.1,radius:9,sight:480,height:34,good:'Tanks and vehicles',weak:'Air defence',
    weapons:[gun('Missile','missile',400,7,{heavy:300,light:400,house:120},{speed:220}),gun('Cannon','burst',250,1,{heavy:5,light:30,foot:35,air:40,house:10})]},
  squad:{name:['Army Rangers','Motor Riflemen'],ids:['army-ranger','motor-rifleman'],role:'Rifle squad',cost:300,time:10,sign:'foot',move:'soldier',armour:'foot',health:500,men:5,speed:3.2,accel:8,turn:5,radius:3.4,sight:320,good:'Other soldiers',weak:'Carriers and tanks',
    weapons:[gun('Rifles','bullet',120,1.2,{foot:42,air:3,house:5})]},
  rocket:{name:['Javelin Team','Kornet Team'],ids:['javelin-team','kornet-team'],role:'Anti-tank team',cost:500,time:15,sign:'rocket',move:'soldier',armour:'foot',health:300,men:3,speed:3.2,accel:8,turn:5,radius:2.6,sight:360,good:'Tanks and vehicles',weak:'Rifle squads and carriers',
    weapons:[gun('Missile','missile',360,8,{heavy:400,light:500,house:130},{speed:150}),gun('Rifles','bullet',120,1.2,{foot:16})]},
  // these two work and don't fight. An order to the whole army leaves them alone
  engineer:{name:['Combat Engineers','Sappers'],ids:['combat-engineer','sapper'],role:'Engineers',cost:500,time:15,sign:'engineer',works:true,move:'soldier',armour:'foot',health:300,men:3,speed:3.6,accel:8,turn:5,radius:2.6,sight:200,good:'Putting up and repairing buildings',weak:'Everything. They can\'t fight',weapons:[]},
  truck:{name:['HEMTT Supply Truck','KamAZ Supply Truck'],ids:['hemtt','kamaz-6350'],role:'Supply truck',cost:500,time:15,sign:'truck',works:true,move:'vehicle',armour:'light',health:340,speed:12,accel:4,turn:.9,radius:4,sight:150,good:'Bringing supplies home',weak:'Everything. It can\'t fight',weapons:[]},
  // buildings. house: length and width. power: made, or used when it is less than 0. makes: what comes out. door: how far along and across the way out is, for each side.
  // needs: what has to stand first
  centre:{...house('Command Centre','command-centre','hq',[20.1,17.2],5000,150),role:'Makes engineers',cost:2500,time:60,power:4,makes:['engineer'],door:[[8,-1.2],[8,-1.4]]},
  supply:{...house('Supply Centre','supply-centre','supply',[23,19.2],2500,80),role:'Turns supplies into money',cost:1500,time:30,power:-1,makes:['truck'],door:[[5.9,-1.9],[5.9,.95]]},
  power:{...house('Power Plant','power-plant','power',[20.1,17.2],2500,60),role:'Powers the base',cost:800,time:30,power:10,makes:[]},
  barracks:{...house('Barracks','barracks','barracks',[18,19.6],2500,60),role:'Makes soldiers',cost:800,time:25,power:-2,makes:['squad','rocket','flags'],door:[[7,0],[7,0]]},
  factory:{...house('War Factory','war-factory','factory',[22.6,19],4000,60),role:'Makes vehicles',cost:2000,time:45,power:-3,needs:'power',makes:['tank','carrier','air'],door:[[-1.5,-.7],[-1.5,-.7]]},
  heliport:{...house('Heliport','heliport','heliport',[30,24],3000,100),role:'Makes helicopters',cost:2000,time:45,power:-3,needs:'power',makes:['heli'],door:[[5.4,-2.3],[5.4,-2.3]]}};
export const BUILDINGS=Object.keys(TYPES).filter(k=>TYPES[k].house),FIGHTERS=Object.keys(TYPES).filter(k=>TYPES[k].weapons.length);
// bought once, for every squad of that side. Decided: Rangers capture oil wells only after a paid upgrade
export const UPGRADES={flags:{name:'Capture oil wells',role:'Lets rifle squads take oil wells',cost:500,time:20}};
// Money. Decided: caches and wells stand at home and at important places on the map, supplies turn into money at a supply centre,
// capturing takes 1 minute and pays a sum at once, then $200 again and again
export const MONEY={start:5000,home:15000,out:9000,truck:300,loading:5,unloading:5,again:200,every:20,first:500,capture:60,sell:.5};
export const MOST=100;                 // units for each side. Decided. A squad counts as one
export const QUEUE=5;                  // how many one building can have waiting
export const CLEAR=8;                  // metres kept open in front of every door
export const DT=.1;                    // the match moves on in steps this long, in seconds, however fast the screen draws
export const ROAD=1.45;                // vehicles are this much faster on a road
export const HIT={still:.96,moving:.8}; // chance that a shot hits
export const REVEAL=3;                 // seconds a unit stays visible after it is last seen or fires at you
// metres along the river and ahead, seen from the American side. The other side is the same turned half way round
// Decided: nobody starts with any units. Everything is made in a building
export const START={centre:[[0,-870]]};
// how the computer plays. think: seconds between its decisions. trucks: how many it keeps for each supply centre. wells: how many oil wells it goes for.
// first and gap: seconds before its first attack, and between attacks. send: how many units go the first time, and how many more each time after.
// army: the most fighting units it keeps. spare: money it likes to hold back. It never cheats: it pays, builds, sees, moves and shoots by the same rules
export const LEVELS={
  easy:{name:'Easy',think:8,trucks:2,wells:0,centres:1,factories:1,army:12,first:480,gap:200,send:[5,1],spare:800,note:'Builds slowly, stays small and attacks late'},
  normal:{name:'Normal',think:4,trucks:3,wells:2,centres:2,factories:1,army:26,first:360,gap:150,send:[8,3],spare:300,note:'Builds steadily and goes for the oil'},
  hard:{name:'Hard',think:1,trucks:4,wells:5,centres:4,factories:3,army:90,first:270,gap:100,send:[12,6],spare:0,note:'Builds fast, spreads over the map and attacks early'}};
