// The way into each vehicle that carries soldiers: where they stand, step, hold on and sit. Only numbers, so the battle can
// read it without drawing anything. core/climb.js turns it into movements.
// All places are in the vehicle's own frame, in metres: [x forward, z right], or [x, y, z] with y up.
//
// door: a side door.  side 1 right, -1 left, 0 a door on each side: everyone takes the one nearest his seat.  x: where they go through.  wait: how far out the first man stands.
//   edge: z of the sill, counted outwards.  steps: [[z outwards, y], ...] rungs below the sill, lowest first.
//   floor: height inside.  room: from the floor to the ceiling.  hold: the door frame a hand takes, [x, y, z]
//   seats: [x, z, height of the seat, way he looks in radians: 0 forward, PI/2 left], filled in this order
//   pace, paceOut: how much faster than a walk.  apart: seconds between two men in one door.  order: which seats a squad of so many takes, first man first
//   via: a point inside they all pass, when the door doesn't lead straight to the seats
// bench: a plank outside.  foot: the bar under it, [z outwards, y].  The seats say which side
// routes: a way written out move by move, for a crew with both hands free (core/climb.js says what a move can name).
//   One route and one seat for each man.  from: where he waits.  start: where he begins to climb, [x, z] and the way he faces
//   under: [y, from x, to x, half width] of an open roof he stays below.  late, lateOut: seconds before he sets off.  hide: figures the vehicle already draws.  open: the levers that open it
const L=Math.PI/2,R=-L;
// who gets in, when nothing else is said
export const SQUAD={usa:'army-ranger',russia:'motor-rifleman'};
const PILOT={name:'pilot',late:4,lateOut:6,from:[5,-3.6],start:{at:[5.45,-2.45],yaw:-1.571},route:[
  {d:.45,at:[5.47,.8,-2.28],bend:.67,over:.15,knee:[-.64,.63],elbow:[-.41,.19],tilt:.1,turn:.09,L:[5.62,.46,-1.95,-1.571],r:[5.23,1.06,-1.507],l:[5.67,.7,-1.708],look:[0,.3]},
  {d:.45,at:[5.53,1.08,-1.99],bend:.19,over:.42,knee:[.62,-.18],elbow:[-.14,.59],tilt:-.01,turn:-.18,R:[5.33,.67,-1.8,-1.571],l:[5.67,1.58,-1.216]},
  {d:.45,at:[5.45,1.49,-1.76],bend:.21,over:1.01,knee:[-.02,-.55],elbow:[.5,-.07],tilt:.08,turn:0,L:[5.61,.95,-1.57,-1.571],r:[5.23,1.83,-1.076]},
  {d:.45,at:[5.43,1.8,-1.73],bend:.64,over:1.16,knee:[-.26,.22],elbow:[-.63,.02],tilt:-.01,turn:.02,R:[5.28,1.23,-1.41,-1.571],l:[5.67,1.85,-1.065]},
  {d:.45,at:[5.54,2.14,-1.37],bend:.87,over:1.5,knee:[.42,-.8],elbow:[.25,.8],tilt:.37,turn:-.15,L:[5.7,1.46,-1.38,-1.571],r:[5.23,2.32,-.801]},
  {d:.45,at:[5.5,2.25,-1.43],bend:.77,over:1.51,knee:[.29,0],elbow:[-.18,.17],tilt:-.09,turn:-.31,R:[5.17,1.9,-1.17,-1.571],l:[5.67,2.61,-.639]},
  {d:.45,at:[5.57,2.59,-1.18],bend:-.2,over:1.88,knee:[.18,-.59],elbow:[.17,.59],tilt:-.14,turn:-.4,L:[5.47,2.15,-1,-1.571],r:0},
  {d:.45,at:[5.29,3.05,-1],bend:.12,over:2.18,knee:[-.45,.75],elbow:[.45,.23],tilt:-.21,turn:-.01,R:[5.16,2.3,-.82,-1.571],l:0},
  {d:.45,at:[5.16,3.18,-1.18],bend:.18,over:2.26,L:[5.3,2.4,-.69,-1.571],l:0,r:0,knee:[-.01,.1],elbow:[-.8,.12],tilt:.37,turn:.21},
  {d:.7,at:[5.36,3.17,-.73],yaw:-.5,bend:.32,over:2.68,R:[5.37,2.39,-.25,-.8],l:0,r:0,look:[0,-.3],knee:[.34,-.8],elbow:[.8,-.66],tilt:.33,turn:-.09},
  {d:.7,at:[5.27,3.27,-.15],yaw:-.93,bend:.69,over:2.64,L:[5.56,2.47,0,0],l:0,knee:[-.06,.71],elbow:[-.74,.26],tilt:.19,turn:-.25},
  {d:.6,at:[5.48,2.86,.03],yaw:.2,bend:-.02,L:[5.63,2.37,.1,0],R:[5.55,2.23,.27,0],look:[0,0],knee:[.8,-.15],elbow:[-.08,.39],tilt:-.08,turn:-.33},
  {d:.8,sit:1,at:[5.24,2.34,0],bend:-.28,over:2.3,L:[5.82,1.97,-.14,0,.15],R:[5.82,1.97,.14,0,.15],knee:[0,0],elbow:[0,0]},
  {d:.4}]};
// a fighter's cockpit: the canopy lifts, then the pilot climbs the ladder. He waits at the bottom (late) while it opens
function cockpit(side){return{kind:'cockpit',names:['Pilot gets in','Pilot gets out'],open:{canopy:1},view:{at:[5.3,-1.6],yaw:2.9,close:7.6,look:2.2},
  seats:[[5.24,0,2.24,0]],ladder:{side,x:5.45,top:[2.68,-.6],foot:-2.1,half:.22,step:.3},routes:[PILOT]}}
export const WAYS={
  'uh-60-black-hawk':{kind:'door',side:1,x:2.24,wait:2.6,edge:1.10,steps:[],floor:.55,room:1.36,hold:[1.95,1.42,1.12],
    seats:[[1.50,-.72,.99,0],[2.95,-.72,.99,Math.PI],[1.50,-.24,.99,0],[2.95,-.24,.99,Math.PI],[1.50,.24,.99,0],[2.95,.24,.99,Math.PI]]},
  'mi-8':{kind:'door',side:-1,x:3.82,wait:2.9,edge:1.10,steps:[[1.42,.475],[1.36,.875]],floor:.95,room:1.62,hold:[4.30,1.95,1.20],via:[3.55,-.20],
    seats:[[1.18,.86,1.37,L],[1.68,-.86,1.37,R],[1.68,.86,1.37,L],[2.18,-.86,1.37,R],[2.68,.86,1.37,L],[2.68,-.86,1.37,R]]},
  'ka-226t':{kind:'door',side:0,x:-.06,wait:1.9,edge:.78,steps:[],floor:.62,room:1.21,hold:[-.50,1.42,.82],holdLeft:[.35,1.42,.82],pace:1.15,paceOut:1.35,apart:.6,
    order:{5:[0,2,4,3,5],6:[0,2,1,4,3,5]},
    seats:[[-1.39,-.44,.95,0],[-1.39,0,.95,0],[-1.39,.44,.95,0],[-.69,-.44,.95,0],[-.69,0,.95,0],[-.69,.44,.95,0]]},
  'mh-6-little-bird':{kind:'bench',wait:2.3,foot:[1.06,.46],
    seats:[[2.04,.98,.83,R],[2.04,-.98,.83,L],[1.27,.98,.83,R],[1.27,-.98,.83,L],[.50,.98,.83,R],[.50,-.98,.83,L]]},
  // over the side and into a front seat: he backs up to the side, sits on it, swings one leg in, then the other, and drops in.
  // The numbers were fitted by tools/fit-climb.mjs and are checked by tools/climb.mjs
  'dpv-buggy':{kind:'over',hide:['driver_mesh','front_gunner_mesh'],
    seats:[[.26,-.36,.51,0],[.26,.36,.51,0]],
    routes:[
      {name:'driver',from:[.5,-2.32],start:{at:[.5,-1.32],yaw:L},route:[
        {d:.55,bend:-.84,at:[.32,.8,-1.3],l:[.3,.82,-.9],r:[.7,.8,-.92],tilt:-.4,turn:-.31,knee:[.5,.8],elbow:[-.11,.8]},
        {d:.65,at:[.56,.68,-1.37],bend:-.11,look:[.5,-.1],tilt:-.37,turn:-.27,knee:[.8,-.38],elbow:[.55,.48]},
        {d:.55,yaw:1.32,L:[.5,.43,-1.06,null,null],R:[1.21,.31,-1.26,.2,null],at:[.57,.9,-1.01],bend:.1,look:[.3,-.2],r:0,tilt:-.19,turn:-.24,knee:[.28,-.44],elbow:[-.56,-.61]},
        {d:.6,yaw:-.69,at:[.34,1,-.76],bend:-1.19,R:[1.05,.84,-.82,0,null],tilt:.03,turn:.19,knee:[-.36,-.04],elbow:[.64,.8]},
        {d:.55,yaw:.01,at:[.38,.83,-.8],bend:-1.01,R:[.77,.45,-.45,0,null],r:[.66,.86,-.58],tilt:.23,turn:.16,knee:[-.74,.08],elbow:[.79,-.8]},
        {d:.55,yaw:.14,at:[.47,.9,-.82],bend:.16,L:[.86,.4,-1.44,0,null],r:0,tilt:.03,turn:.27,knee:[-.69,.17],elbow:[.56,.8]},
        {d:.6,at:[.37,.98,-.64],bend:-.16,L:[1.13,.66,-.6,0,null],l:[.4,.88,-.56],tilt:-.14,turn:-.24,knee:[.35,.33],elbow:[-.75,.61]},
        {d:.55,at:[.3,1.07,-.63],bend:.64,L:[.33,.46,-.3,0,null],tilt:-.35,turn:-.16,knee:[-.18,-.06],elbow:[-.79,.52]},
        {d:.6,at:[.23,.95,-.48],bend:-.31,tilt:.37,turn:.24,knee:[-.02,-.22],elbow:[-.63,.17]},
        {d:.7,L:[1,.425,-.49,0,.3],R:[.99,.425,-.275,0,.3],at:[.26,.6,-.36],sit:1,bend:-.04,look:[0,0],l:[.7,.98,-.53],r:[.7,.98,-.19]},
        {d:.4}]},
      {name:'front gunner',from:[.5,2.32],start:{at:[.5,1.32],yaw:R},route:[
        {d:.55,bend:.31,at:[.65,.81,1.09],l:[.7,.8,.92],r:[.3,.82,.9],tilt:.37,turn:-.3,knee:[-.56,.02],elbow:[.56,-.23]},
        {d:.65,at:[.46,.75,1.22],bend:.24,look:[-.5,-.1],tilt:.17,turn:.3,knee:[.74,.8],elbow:[-.39,-.65]},
        {d:.55,yaw:-1.21,L:[.88,.41,.94,-.2],R:[.92,.46,1.02],at:[.54,.92,.93],bend:-.21,look:[-.3,-.2],l:0,tilt:-.2,turn:.23,knee:[-.43,-.38],elbow:[.53,.21]},
        {d:.6,yaw:.38,L:[.79,.76,.7,0],at:[.48,1.01,.73],bend:-.96,tilt:.18,turn:0,knee:[-.65,-.29],elbow:[.25,-.41]},
        {d:.55,yaw:-.07,L:[.52,.42,.12,0],at:[.29,.98,.84],bend:-.01,l:[.66,.86,.58],tilt:-.21,turn:-.16,knee:[-.63,-.42],elbow:[-.61,-.22]},
        {d:.55,yaw:-.34,R:[1.07,.53,.76,0],at:[.4,1.02,.79],bend:-.08,l:0,tilt:.15,turn:.2,knee:[.11,.57],elbow:[.48,-.79]},
        {d:.6,R:[.62,.76,.37,0],at:[.25,.97,.63],bend:-.36,r:[.4,.88,.56],tilt:.4,turn:.34,knee:[.62,.22],elbow:[-.5,-.79]},
        {d:.55,R:[.38,.44,.31,0],at:[.1,.98,.31],bend:.78,tilt:.25,turn:.02,knee:[.13,-.03],elbow:[-.71,-.8]},
        {d:.6,at:[.08,1.04,.34],bend:.65,tilt:.06,turn:.34,knee:[-.49,-.14],elbow:[-.23,-.8]},
        {d:.7,L:[.99,.425,.235,0,.3],R:[.98,.425,.5,0,.3],at:[.26,.6,.36],sit:1,bend:.51,look:[0,0],l:[.86,1.11,.46],r:[.643,1.035,.46]},
        {d:.4}]}]},
  // the sides are netted up to the waist rail: he holds the roof and the hoop, swings the inner leg over, ducks in and sits
  'chaborz-m3':{kind:'over',hide:['driver','front_gunner'],under:[1.50,-.27,.26,.44],
    seats:[[.075,-.275,.46,0],[.075,.275,.46,0]],
    routes:[
      {name:'driver',from:[.04,-2.1],start:{at:[.04,-.98],yaw:0},route:[
        {d:.55,bend:.17,at:[.09,.93,-.65],look:[-.5,-.3],knee:[-.28,-.08],elbow:[-.8,.41],tilt:-.14,turn:.29,l:[-.25,1.15,-.5],r:[.24,.99,-.51]},
        {d:.6,at:[-.09,.96,-.79],bend:.01,knee:[.52,-.46],elbow:[-.67,.8],tilt:.16,turn:-.26,L:[.05,0,-.82,0],R:[.15,.6,-.68,0]},
        {d:.6,at:[-.02,.96,-.63],bend:.91,tilt:-.23,over:.27,knee:[-.8,.26],elbow:[-.09,-.15],turn:.14,R:[.17,.42,-.15,0],r:0},
        {d:.6,at:[.1,.95,-.52],bend:.48,tilt:.4,knee:[-.49,.72],elbow:[.21,-.74],turn:-.09},
        {d:.6,at:[.1,1.08,-.45],bend:.73,knee:[-.69,.6],elbow:[.17,.41],tilt:-.09,turn:-.4,over:.65,L:[.16,.65,-.5,0],l:0},
        {d:.6,at:[.12,.9,-.24],bend:.76,tilt:.04,look:[0,0],knee:[.6,.37],elbow:[-.77,-.47],turn:-.4,over:.25,L:[.67,.26,-.44,0],R:[.23,.33,-.25,0],r:0},
        {d:.7,sit:1,at:[.075,.55,-.275],bend:-.19,knee:[0,0],elbow:[0,0],tilt:0,turn:0,L:[.8,.425,-.36,0,.3],R:[.8,.425,-.15,0,.3],l:[.476,.964,-.434],r:[.476,.964,-.116]},
        {d:.4,tilt:0,turn:0}]},
      {name:'front gunner',from:[.04,2.1],start:{at:[.04,.98],yaw:0},route:[
        {d:.55,bend:.3,at:[-.22,.83,.87],look:[.5,-.3],knee:[-.62,.06],elbow:[-.56,.73],tilt:-.02,turn:-.3,l:[.24,.99,.51],r:[-.25,1.15,.5]},
        {d:.6,at:[-.08,.97,.81],bend:-.86,knee:[-.37,.8],elbow:[-.28,-.2],tilt:-.19,turn:.01,L:[-.01,.65,.66,0],R:[-.06,0,.88,0]},
        {d:.6,at:[-.1,.97,.63],bend:1.1,tilt:.28,over:.5,knee:[.23,.8],elbow:[-.13,-.1],turn:-.27,L:[.18,.32,.17,0],l:0},
        {d:.6,at:[.13,.89,.47],bend:.47,tilt:-.4,knee:[.3,.28],elbow:[-.74,.46],turn:.01},
        {d:.6,at:[.07,1.06,.44],bend:.56,knee:[.17,-.67],elbow:[.09,.05],tilt:.13,turn:.36,over:.57,R:[.04,.55,.57,0],r:0},
        {d:.6,at:[.15,.88,.22],bend:.88,tilt:-.18,look:[0,0],knee:[.62,.31],elbow:[-.65,-.74],turn:.4,over:.1,L:[.12,.39,.35,0],R:[.21,.38,.22,0],l:0},
        {d:.7,sit:1,at:[.075,.55,.275],bend:-.54,knee:[0,0],elbow:[0,0],tilt:0,turn:0,L:[.8,.425,.15,0,.3],R:[.8,.425,.36,0,.3],l:[.185,1.07,.348],r:[.292,.992,.35]},
        {d:.4,tilt:0,turn:0}]}]},
  // up by the step into the cab: the driver stands beside his open door, one foot on the step, ducks in and sits
  'm997-humvee':{kind:'cab',names:['Driver gets in','Driver gets out'],open:{doors:1},view:{at:[0,-1.2],yaw:3.05,close:5.8,look:1.3},
    seats:[[.22,-.62,1.04,0]],
    routes:[
      {name:'driver',from:[0,-2.7],start:{at:[0,-1.55],yaw:0},route:[
        {d:.6,at:[.18,.9,-1.15],bend:.23,look:[-.4,0],knee:[.71,.6],elbow:[-.59,.54],tilt:.2,turn:0,l:[-.19,1.45,-1.03],r:[.6,1.49,-.45]},
        {d:.6,at:[.13,.91,-1.18],bend:.47,over:.41,knee:[.18,-.05],elbow:[-.27,.53],tilt:.04,turn:.31,R:[.5,.52,-1.02,0]},
        {d:.65,at:[.09,.9,-1.12],bend:.58,knee:[-.38,.07],elbow:[-.36,-.36],tilt:-.07,turn:.35,L:[.01,0,-1.22,0]},
        {d:.6,at:[.21,.93,-1.1],bend:.22,look:[0,0],over:.65,knee:[-.61,-.59],elbow:[.64,.8],tilt:-.28,turn:-.15,R:[.8,.81,-.7,0],l:0},
        {d:.6,at:[.15,.95,-1.15],bend:.66,knee:[.76,-.8],elbow:[.48,.3],tilt:-.31,turn:-.36},
        {d:.6,at:[.16,1.16,-.83],bend:.38,over:.66,knee:[-.69,.14],elbow:[.61,.42],tilt:.25,turn:-.4,L:[.12,.52,-1.33,0]},
        {d:.7,sit:1,at:[.22,1.14,-.62],bend:.4,knee:[0,0],elbow:[0,0],tilt:0,turn:0,L:[.68,.66,-.75,0,.15],R:[.68,.66,-.49,0,.15],l:[.6,1.49,-.79],r:[.6,1.49,-.45]},
        {d:.4,tilt:0,turn:0}]}]},
  // up two steps under the door, like a ladder, then round into the seat
  'hemtt':{kind:'cab',names:['Driver gets in','Driver gets out'],open:{cab:1},view:{at:[4.2,-1.3],yaw:3.0,close:6.4,look:2.0},
    seats:[[3.92,-.56,1.72,0]],
    routes:[
      {name:'driver',from:[4.25,-2.95],start:{at:[4.25,-1.75],yaw:-1.571},route:[
        {d:.55,at:[4.16,.97,-1.56],bend:.14,look:[0,.4],knee:[.35,-.74],elbow:[0,-.08],tilt:-.4,turn:.07},
        {d:.8,at:[4.21,1.02,-1.59],bend:.09,over:.45,knee:[-.8,.38],elbow:[-.63,.74],tilt:-.15,turn:.4,R:[4.22,.6,-1.26,-1.571],r:[3.99,2.1,-1.21]},
        {d:.65,at:[4.26,1.57,-1.48],bend:.37,over:.59,knee:[.31,-.19],elbow:[-.29,-.54],tilt:-.28,turn:.01,L:[4.31,.84,-1.25,-1.571],r:0},
        {d:.65,at:[4.19,1.8,-1.1],bend:.41,over:1.06,knee:[.03,-.8],elbow:[-.2,.77],tilt:.03,turn:.39,R:[4.2,1.09,-1.07,-1.571]},
        {d:.6,yaw:-.41,at:[4.05,1.81,-.75],bend:-.29,over:1.29,knee:[.63,-.23],elbow:[.26,.28],tilt:.4,turn:.4,L:[4.02,1.17,-.95,0],l:[4.27,2.14,-.75],r:0},
        {d:.6,yaw:-.01,at:[4.03,1.85,-.89],bend:-.19,look:[0,0],knee:[-.44,.66],elbow:[.42,-.15],tilt:.34,turn:-.03,R:[4.3,1.1,-.53,0]},
        {d:.7,sit:1,at:[3.98,1.87,-.56],bend:-.61,knee:[0,0],elbow:[0,0],tilt:0,turn:0,L:[4.52,1.11,-.72,0,.1],R:[4.52,1.11,-.43,0,.1],l:[4.27,2.14,-.75],r:[4.27,2.14,-.37]},
        {d:.4,tilt:0,turn:0}]}]},
  // up the footholds cut into the side, over the front wheel, and round into the seat
  'kamaz-6350':{kind:'cab',names:['Driver gets in','Driver gets out'],open:{cab:1},view:{at:[4.4,-1.4],yaw:2.9,close:6.6,look:2.1},
    seats:[[3.76,-.63,1.845,0]],
    routes:[
      {name:'driver',from:[4.15,-3.05],start:{at:[4.28,-1.85],yaw:-1.571},route:[
        {d:.6,at:[4.05,.74,-1.81],bend:.55,look:[0,.4],knee:[-.04,-.28],elbow:[.42,-.5],tilt:.19,turn:.05,l:[4.25,1.44,-1.21]},
        {d:.8,at:[4.28,.98,-1.81],bend:.25,over:.42,knee:[.46,-.8],elbow:[-.07,.33],tilt:-.37,turn:-.11,R:[4.59,.79,-1.26,-1.571]},
        {d:.65,at:[4.33,1.44,-1.66],bend:.16,over:.67,knee:[-.8,-.66],elbow:[-.12,-.33],tilt:.21,turn:.16,L:[4.36,.97,-1.31,-1.571]},
        {d:.65,at:[4.36,1.95,-1.42],bend:.28,over:1.23,knee:[-.8,-.62],elbow:[-.8,-.8],tilt:.34,turn:-.35,R:[4.05,1.24,-1.33,-1.571],l:[4.56,2.22,-1.06]},
        {d:.65,at:[4.28,2.08,-1.18],bend:.78,over:1.38,knee:[-.56,.39],elbow:[.56,-.11],tilt:.4,turn:-.02,L:[4.35,1.37,-1.21,-1.571],l:[4.17,2.07,-.83],r:0},
        {d:.6,yaw:-1.03,at:[4.07,1.93,-1.09],bend:.73,over:1.45,knee:[.8,.53],elbow:[.8,.75],tilt:.4,turn:-.22,R:[4.44,1.4,-1.18,-.3],l:[4.17,2.07,-.83],r:0},
        {d:.6,yaw:.58,at:[3.82,2.06,-1.2],bend:.65,look:[0,0],knee:[.26,-.39],elbow:[.36,-.38],tilt:.32,turn:-.4,L:[3.83,1.37,-.97,0]},
        {d:.7,sit:1,at:[3.78,1.96,-.63],bend:.02,knee:[0,0],elbow:[0,0],tilt:0,turn:0,L:[4.36,1.45,-.76,0,.15],R:[4.36,1.45,-.5,0,.15],l:[4.17,2.07,-.83],r:[4.17,2.07,-.43]},
        {d:.4,tilt:0,turn:0}]}]},
  // up a ladder hooked over the sill, one leg over, onto the seat and down. Both jets have their cockpit in the same place
  'f-22-raptor':cockpit('usa'),'su-57':cockpit('russia')};

// the door a man takes for a seat, and the order in which a squad fills the seats
export const sideOf=(way,n)=>way.side||(way.seats[n][1]<-.1?-1:1);
export const seatsFor=(way,men)=>way.order?.[men]||way.seats.map((_,i)=>i).slice(0,men);
