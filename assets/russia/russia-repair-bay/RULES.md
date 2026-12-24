# Russian Repair Bay: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the doors open and close. It doesn't repair anything or take damage yet.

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
| Power | Needs power. Without it, repairs take twice as long | Proposed |
| First-person view | None. A player who controls a vehicle can drive it in and out | Proposed |

Both repair bays have the same health, prices and times, so neither side has an advantage.

## Repairing

| Rule | Value | State |
|---|---|---|
| What it repairs | Tanks, fighting vehicles, trucks and anti-air vehicles. Not helicopters or jets: they have their own buildings | Proposed |
| How | Drive in from the front and stop. Repairs start by themselves once it stands still | Proposed |
| How many at once | One in the bay. Others wait in line outside, 8 m clear of the front | Proposed |
| Speed | From almost destroyed to full health in 40 seconds | Proposed |
| Price | Full repair costs a fifth of the price of the vehicle, taken bit by bit. It stops when the money runs out | Proposed |
| While being repaired | The vehicle can still shoot, but takes damage as normal. If it drives off, it keeps what was repaired | Proposed |
| Way out | Straight ahead and out at the back, or in reverse | Proposed |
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

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Workshop doors:** two steel doors in the front of the brick workshop swing out 105 degrees, each on its outer edge.
- The gantry crane and its hook do not move yet.

The exported `.json` lists every hinge, everything that turns, and the spawn point.

## Still to do

- Damaged, destroyed and half-built versions
- Cranes that move, and welding sparks, while a vehicle is being repaired
- Lamps that light up at night
- Sounds
