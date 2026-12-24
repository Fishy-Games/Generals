// Units standing on the LA map to judge its size, the camera and the markers. They don't move or fight. No drawing here.
// range is a proposal in metres, for the circle round a selected unit: the owner has not settled weapon ranges yet
export const TYPES={
  tank:{name:'Tank',sign:'armour',range:350,ids:['m1a2-abrams','t-90m'],most:[14000,3600]},
  carrier:{name:'Infantry carrier',sign:'mech',range:250,ids:['m2-bradley','bmp-3'],most:[12000,3200]},
  air:{name:'Air defence',sign:'air',range:1000,ids:['stryker-shorad','pantsir-s1'],most:[12000,3200]},
  heli:{name:'Attack helicopter',sign:'heli',range:500,ids:['ah-64-apache','ka-52'],most:[14000,3600]},
  squad:{name:'Rifle squad',sign:'foot',range:120,ids:['army-ranger','motor-rifleman'],most:[4200,700],men:5},
  centre:{name:'Command centre',house:true,sign:'hq',range:0,ids:['usa-command-centre','russia-command-centre'],most:[26000,9000]}};
// metres from the middle of the map toward the unit's own base, and z. Both sides stand in mirror image, so neither has the better start
const PLAN={tank:[[606,55],[586,65],[566,55],[546,65],[436,-70],[416,-70],[765,45],[765,57]],carrier:[[640,60],[330,190],[350,190],[785,45]],air:[[745,-85],[500,-200]],heli:[[835,-70],[835,-35]],
  squad:[[500,50],[446,-64],[396,-76],[306,184],[286,196],[205,68],[185,52],[715,20],[72,66]],centre:[[845,85]]};
export const FORCES=[];for(const side of[0,1])for(const type in PLAN)PLAN[type].forEach(([d,z],i)=>FORCES.push({id:`${side}-${type}-${i}`,side,type,x:side?d:-d,z,turn:side?Math.PI:0,health:1-((i*37+side*11)%50)/100*(d<520?1:0)}));
