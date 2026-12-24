// Airfields: the ground plan both sides share, so neither can end up with a bigger or better one.
// An airfield starts with one hangar and grows by one with every upgrade, up to four. The last upgrade swaps the fourth for a hall that takes the giants.
// Hangars stand side by side with their doors to the front (+x). Each new one goes on the left (-z).
export const STATES=['1 hangar','2 hangars','3 hangars','4 hangars','Big hangar'];
export const TOP=.16;                     // top of the ground slab. Its sides go down to DEEP, because the ground is never quite level
export const DEEP=-3;
export const GROUND=[-22.6,36];           // back and front of the concrete the hangars stand on. In front of the doors is room to taxi, and to roll the giants out
export const RUNWAY={x:[36,62],mid:49,half:11.2,z:[-115,35]};  // across the front of every hangar, 150 m long: edges of its ground, middle line, half width of the asphalt, ends. All of it is there from the first hangar on
export const RUNDEEP=-6;                  // its sides reach further down, because it covers more ground
export const HELI=[12,8.6];               // a helicopter can land here to rearm
export const SIDE=[14.2,20];              // the ground on the far right, for the tower, fuel and carts. Nothing here may be needed by an aircraft
export const BAY=17.5;                    // width of ground for each fighter hangar
export const FIGHTER={x:[-22.6,-1.4],mid:-12.2,half:8.3};      // back and front of a hangar, middle of the aircraft in it, most it may take up to each side
export const hangarZ=n=>-5.9-(n-1)*BAY;   // middle line of hangar n, 1 to 4
export const leftEdge=n=>hangarZ(n)-BAY/2;// left edge of the ground when there are n hangars
// The hall for the giants. Biggest aircraft: Tu-95, 51.1 m wide, 49.5 m long and 12.1 m high. AC-130: 40.4 m wide, 29.8 m long and 11.7 m high
export const HALL={z:leftEdge(3)-30.4,half:30.4,x:[-36,36],back:-35,front:16.5,mid:-9.2,door:{half:26.6,h:13}}; // front and back: the building. In front of it is ground to roll out on
// how the viewer shows each size. The airfield stays where it is while it grows. mid: the point the camera turns round
const run=[RUNWAY.x[0],RUNWAY.x[1]+.3,RUNWAY.z[0]-.3,RUNWAY.z[1]+.3],four=n=>[-22.9,36,leftEdge(n)-.3,SIDE[1]+.4],spot=[15,57];
export const FRAMING={'1 hangar':{close:92,look:2,spot,mid:[24,-17],plots:[four(1),run]},'2 hangars':{close:100,look:2,spot,mid:[24,-24],plots:[four(2),run]},'3 hangars':{close:110,look:2,spot,mid:[24,-31],plots:[four(3),run]},
  '4 hangars':{close:118,look:2,spot,mid:[24,-37],plots:[four(4),run]},'Big hangar':{close:140,look:4,spot,mid:[18,-46],plots:[four(3),[-36.3,36,HALL.z-HALL.half-.3,leftEdge(3)],run]}};
