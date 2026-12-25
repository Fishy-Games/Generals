# USA Repair Bay: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** in the battle. Players and the computer build it, and it repairs vehicles, rearms them and takes damage. The new surface is waiting for approval.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Repairs vehicles | Decided |
| Built by | Engineers | Decided |
| Weapons | None. Buildings have no gun turrets | Decided |
| Colour | Desert tan | Decided |
| Cost and time | 1,000 and 30 seconds | Proposed |
| Size on the map | About 19 by 17 metres. Vehicles can drive through the bay | Proposed |
| Clear space inside | 12.8 m long, 7.3 m wide and 5.7 m high | Proposed |
| How many | As many as the player can pay for | Proposed |
| Needs first | A war factory | Proposed |
| Power | Uses 2. When power runs short, repairs take twice as long | Proposed |
| Open ground | 20 m in front and 14 m behind must be clear, so vehicles can line up and drive out | Proposed |
| First-person view | None. A player who controls a vehicle can drive it in and out | Proposed |

Both repair bays have the same health, prices and times, so neither side has an advantage.

## Repairing

| Rule | Value | State |
|---|---|---|
| What it repairs | Tanks, fighting vehicles, trucks and anti-air vehicles. Not helicopters or jets: they have their own buildings | Proposed |
| How | Select damaged vehicles and click or tap the bay. They drive in from the front one at a time, and repairs start by themselves | Proposed |
| How many at once | One in the bay. Others wait in line outside, 8 m clear of the front | Proposed |
| Speed | From almost destroyed to full health in 40 seconds | Proposed |
| Price | Full repair costs a fifth of the supplies the vehicle cost, taken bit by bit. It never costs oil. When the money runs out the vehicle leaves | Proposed |
| Ammunition | A vehicle in the bay is also rearmed | Proposed |
| While being repaired | The vehicle can still shoot, but takes damage as normal. If it drives off, it keeps what was repaired | Proposed |
| Way out | Straight ahead and out at the back | Proposed |
| Rally point | The player picks a spot and repaired vehicles drive there by themselves | Proposed |
| Crew and squad inside | Soldiers riding in the vehicle are not healed | Proposed |

## Mechanics

The owner's idea (2026-12-25): "if a tank goes to the repair building some mechanics come and do little fixing/refueling animations to aid in immersion."

| Rule | Value | State |
|---|---|---|
| What they do | Mechanics come out, repair and refuel the vehicle | Decided |
| How many | Three for each bay | Proposed |
| Where they wait | Inside the front container. The doors open as a vehicle drives in, and they walk out when it stops | Proposed |
| Work | One loosens wheel nuts or track bolts on his knees, one welds at the side where the engine is, one fetches the fuel hose from the pump and holds it on the vehicle | Proposed |
| Sparks | Welding throws bright sparks, in the viewer and in the battle. They are drawn bigger from further away, so they can be seen from the command view | Proposed |
| Pace | 1.7 metres a second. They take about 8 seconds to get there | Proposed |
| Going home | They stop in time and are back at the workshop before the vehicle drives off | Proposed |
| Short repairs | Somebody always comes out, however short the repair | Decided |
| Who comes | All three, for every repair | Proposed |
| How | For a repair under about 24 seconds all three walk out while the vehicle is still driving in, wait beside it, and step up when it stops | Proposed |
| In the match | Nothing. Repairs take as long and cost as much as without them. They can't be selected, ordered or shot, and are not units | Proposed |
| From far away | Within 60 metres in detail, to 140 metres very simply, beyond that not at all | Proposed |

If the vehicle leaves early, or the money runs out, they walk home. If the bay is destroyed, they are gone.

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 2,000, against about 1,000 for a tank and 5,000 for the command centre | Proposed |
| Rifles and machine guns | Almost no damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage | Proposed |
| Demolition charge | Takes a third of its health | Proposed |
| Repair | Engineers repair it, from half to full health in about 40 seconds | Proposed |
| Capture and garrison | It can't be captured or garrisoned, and it can't shoot | Proposed |
| When it is destroyed | A vehicle inside loses half of the health it has left. The wreck blocks the way for 30 seconds | Proposed |

## Surface

The shape and colours are our own code. The fine detail, such as chips, rust, pits and woven cloth, comes from six grey pictures in `assets/surfaces/`, made with AI and shared by both repair bays.

## Moving parts

Built, and playable from the movement menu in the viewer. Repairing also brings a tank and the mechanics.

- **Workshop doors:** the two doors of the front container swing out 105 degrees, each on its outer edge.
- **Bridge crane:** while a vehicle is repaired, the bridge slides up to 2.2 m along the bay, the trolley up to 3.2 m across it, and the hook comes down 1.1 m over the engine deck. It never comes down on high vehicles: anti-air and the mobile command post.
- The pillar crane in the corner does not move.
- **In the battle:** the doors swing open when a vehicle drives in. The crane works until its health is full, then parks, and the doors close behind the last mechanic. The sparks come from the mechanic with the torch. From more than 140 metres away they show without him. All of this is only for show and changes nothing in the match (Proposed).

The exported `.json` lists every hinge, every part that slides, everything that turns, and the spawn point.

## Still to do

- Damaged, destroyed and half-built versions
- A mechanic who climbs onto the engine deck
- Lamps that light up at night
- Sounds
