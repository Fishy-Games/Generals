// Airfields: the ground plan both sides share, so neither can end up with a bigger or better one.
// An airfield starts with one hangar and grows by one with every upgrade, up to four. The last upgrade swaps the fourth for a hall that takes the giants.
// Hangars stand side by side with their doors to the front (+x). Each new one goes on the left (-z).
export const STATES=['1 hangar','2 hangars','3 hangars','4 hangars','Big hangar'];
export const TOP=.16;                     // top of the ground slab. Its sides go down to DEEP, because the ground is never quite level
export const DEEP=-3;
export const STRIP={z:8.8,half:4.4,x:[-22.6,22]};   // the runway: middle line, half width, ends
export const SIDE=[14.2,20];              // the ground on the far side of the strip, for the tower, fuel and carts. Nothing here may be needed by an aircraft
export const BAY=17.5;                    // width of ground for each fighter hangar
export const FIGHTER={x:[-22.6,-1.4],mid:-12.2,half:8.3};      // back and front of a hangar, middle of the aircraft in it, most it may take up to each side
export const hangarZ=n=>-5.9-(n-1)*BAY;   // middle line of hangar n, 1 to 4
export const leftEdge=n=>hangarZ(n)-BAY/2;// left edge of the ground when there are n hangars
// The hall for the giants. Biggest aircraft: Tu-95, 51.1 m wide, 49.5 m long and 12.1 m high. AC-130: 40.4 m wide, 29.8 m long and 11.7 m high
export const HALL={z:leftEdge(3)-30.4,half:30.4,x:[-36,36],back:-35,front:16.5,mid:-9.2,door:{half:26.6,h:13}}; // front and back: the building. In front of it is ground to roll out on
// how the viewer shows each size
const four=n=>[-22.9,22.2,leftEdge(n)-.3,SIDE[1]+.4];
export const FRAMING={'1 hangar':{close:50,look:2.8,spot:[0,-2.9],plots:[four(1)]},'2 hangars':{close:60,look:2.8,spot:[0,5.9],plots:[four(2)]},'3 hangars':{close:72,look:3,spot:[0,14.6],plots:[four(3)]},
  '4 hangars':{close:84,look:3,spot:[28,48],plots:[four(4)]},'Big hangar':{close:118,look:5,spot:[28,72],plots:[four(3),[-36.3,36.3,HALL.z-HALL.half-.3,leftEdge(3)]]}};
