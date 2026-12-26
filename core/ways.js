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
//   late, lateOut: seconds before he sets off.  hide: figures the vehicle already draws.  open: the levers that open it
const L=Math.PI/2,R=-L;
// who gets in, when nothing else is said
export const SQUAD={usa:'army-ranger',russia:'motor-rifleman'};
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
        {d:.7,L:[1,.42,-.49,0,.3],R:[.99,.42,-.28,0,.3],at:[.26,.6,-.36],sit:1,bend:-.04,look:[0,0],l:[.7,.98,-.53],r:[.7,.98,-.19]},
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
        {d:.7,L:[.99,.42,.23,0,.3],R:[.98,.42,.5,0,.3],at:[.26,.6,.36],sit:1,bend:.51,look:[0,0],l:[.86,1.11,.46],r:[.64,1.03,.46]},
        {d:.4}]}]}};

// the door a man takes for a seat, and the order in which a squad fills the seats
export const sideOf=(way,n)=>way.side||(way.seats[n][1]<-.1?-1:1);
export const seatsFor=(way,men)=>way.order?.[men]||way.seats.map((_,i)=>i).slice(0,men);
