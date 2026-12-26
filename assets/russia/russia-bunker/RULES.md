# Russian Bunker: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the battle a squad can go in, shoot out of the slits and come out, and the bunker can be destroyed. Not in the game yet: grenades through a slit, fragments reaching the men (shells and missiles do nothing to them), anything to do with being pinned down, and the view through the slits (scrolling in and walking between them).

## Building

| Rule | Value | State |
|---|---|---|
| Role | One squad goes inside and shoots out | Decided |
| Built by | Sappers | Decided |
| Guns of its own | None. It is not a gun turret, and it is harmless when empty | Decided |
| Colour | Olive green | Decided |
| Size on the map | About 8.5 by 7.5 metres, with its earth bank, and 3 metres high. Units drive round it, not through it | Proposed |
| Cost | 600 | Proposed |
| Time to build | 20 seconds for one engineer team | Proposed |
| How many | Up to 4 for each player | Proposed |
| Which way it faces | The player turns it while placing it. The slits point the way he drags, and the door is behind | Proposed |
| Power | Needs none | Proposed |
| First-person view of the building | None. The zoom stops outside | Proposed |

Both sides' bunkers have the same health, price, times and number of slits, so neither side is ahead.

## The squad inside

| Rule | Value | State |
|---|---|---|
| Who fits | One squad of soldiers of any kind, up to 5 men. No vehicles | Decided for one squad, Proposed for the rest |
| Going in | Through the door, one after another. About 4 seconds for a squad of 5 | Proposed |
| Coming out | Through the door, walking away from it. About 4 seconds | Proposed |
| The door | Opens in 1 second and closes behind the last man | Proposed |
| Pinned down | A squad inside can't be pinned down | Proposed |
| Slits | Six: two at the back, two on each side. None beside the door | Proposed |
| How far each slit covers | About 45 degrees to either side | Proposed |
| Door side | It has no slits, so there the men shoot out of the door. The owner asked for soldiers to be able to shoot out (2026-12-26) | Proposed |
| Height | The middle of a slit is about 1.4 m above the boards the men stand on, level with a raised rifle | Proposed |
| Moving between slits | The men go to the slits nearest the target by themselves | Proposed |
| Weapons | Rifles, machine guns and sniper rifles work as they do outside. Missiles and rockets can't be fired from inside | Proposed |
| Range and vision | The same as the squad has outside, measured from the wall, so whoever can shoot the men can be shot back at | Proposed |
| Ammunition | A barracks or a waiting supply truck beside the bunker fills them up | Proposed |
| Protection | Bullets and fragments do a tenth of the usual damage to the men inside | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 1,500, against 5,000 for a command centre and about 1,000 for a tank | Proposed |
| Rifles and machine guns | Almost no damage to the building | Proposed |
| Tank guns and anti-tank missiles | Normal damage. Two tanks need about 35 seconds | Proposed |
| Demolition charge | Destroys it | Proposed |
| Grenade through a slit | Hurts everyone inside. Only from closer than 10 m | Proposed |
| Repair | Engineers repair it, from half to full health in about 20 seconds | Proposed |

## When it is destroyed

| Rule | Value | State |
|---|---|---|
| The squad inside | Each man has an even chance of getting out alive, with half his health | Proposed |
| What is left | A low heap that blocks the way for 30 seconds, then sinks to rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Right click on it with a squad selected | The squad goes in | Proposed |
| Left click on it | Selects it and the squad inside, with a button to leave | Proposed |
| Scroll in with the squad inside selected | The view goes to the squad leader at his slit. He aims and shoots through it as usual | Proposed |
| W A S D in first person | Moves the leader between the slits | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Door:** steel, hinged on its left side as you face it from inside. It swings outwards through 108 degrees.

The exported `.json` lists the hinge and the point where the squad comes out.

## Still to do

- Damaged, destroyed and half-built versions
- Lamps that light up at night
- Sounds
