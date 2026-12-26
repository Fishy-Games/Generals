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
    seats:[[2.04,.98,.83,R],[2.04,-.98,.83,L],[1.27,.98,.83,R],[1.27,-.98,.83,L],[.50,.98,.83,R],[.50,-.98,.83,L]]}};

// the door a man takes for a seat, and the order in which a squad fills the seats
export const sideOf=(way,n)=>way.side||(way.seats[n][1]<-.1?-1:1);
export const seatsFor=(way,men)=>way.order?.[men]||way.seats.map((_,i)=>i).slice(0,men);
