# Russian Repair Bay: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** in the battle. Players and the computer build it, and it repairs vehicles, rearms them and takes damage. The new surface is waiting for approval.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Repairs vehicles | Decided |
| Built by | Engineers | Decided |
| Weapons | None. Buildings have no gun turrets | Decided |
| Colour | Olive green | Decided |
| Cost and time | 1,000 and 30 seconds | Proposed |
| Size on the map | About 19 by 17 metres. Vehicles can drive through the bay | Proposed |
| Clear space inside | 12 m long, 6.6 m wide and 5.7 m high | Proposed |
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

Built, and playable from the movement menu in the viewer.

- **Workshop doors:** two steel doors in the front of the brick workshop swing out 105 degrees, each on its outer edge.
- **Gantry crane:** while a vehicle is repaired, it lifts the spare engine 0.75 m off its stand, carries it 6.25 m across to the vehicle, waits, and brings it back. The crane itself rolls 0.6 m on its rails.
- **In the battle:** the doors swing open when a repair starts, and somebody welds on the vehicle until its health is full. When it is done the crane parks and the doors close. All of this is only for show and changes nothing in the match (Proposed).

The exported `.json` lists every hinge, every part that slides, everything that turns, and the spawn point.

## Still to do

- Damaged, destroyed and half-built versions
- Mechanics who walk round the vehicle
- Lamps that light up at night
- Sounds
