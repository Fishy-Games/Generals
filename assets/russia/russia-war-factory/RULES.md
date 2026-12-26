# Russian War Factory: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the doors open and close and the wall fans turn. It doesn't make vehicles or take damage yet.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Makes tanks and other vehicles | Decided |
| Mobile command post | Made here too, for 2,500 and 500 oil. See [its rules](../russia-command-post/RULES.md) | Made here: Decided. Price: Proposed |
| Built by | Sappers | Decided |
| Each side | Has its own war factory | Decided |
| Colour | Olive green doors, roof and steelwork on brown brick | Proposed |
| Price and time to build | 2,000, one engineer team needs 45 seconds | Proposed |
| Needs first | A barracks | Decided |
| Needs as well | A power plant | Proposed |
| Size on the map | About 23 by 19 metres | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |
| How many | As many as the player can pay for. A second one makes vehicles beside the first, not faster in the first | Proposed |
| Vision | Sees 60 m all round | Proposed |
| Power | Uses some. Without power it works at half speed | Proposed |
| Guns | None. Units have to guard it | Decided |

Both war factories have the same health, prices and times, so neither side starts ahead.

## Making vehicles

| Vehicle | Cost | Time | State |
|---|---|---|---|
| T-90M | 600 supplies + 600 oil | 30 seconds | Proposed |
| BMP-3 | 500 supplies + 400 oil | 25 seconds | Proposed |
| Pantsir-S1 | 500 supplies + 400 oil | 25 seconds | Proposed |

| Rule | Value | State |
|---|---|---|
| Queue | Up to 5 vehicles, made one after another. Cancelling gives the supplies and oil back | Proposed |
| Where they appear | Inside the hall. They drive out through the main door under their own power | Proposed |
| The door | Both leaves swing open in 3 seconds, let the vehicle out and close again | Proposed |
| Room | The doorway is 5.9 m wide and 5.7 m high with the doors open. The hall is 15.7 m deep behind it. The longest vehicle, the Pantsir, is 10.2 m and stands 5.3 m high | Proposed |
| Rally point | The player picks a spot and new vehicles drive there by themselves | Proposed |
| Something in the way | Keep 12 m in front of the door clear. Nothing can be built there, and units standing there move aside | Proposed |
| Repairs | None here. That is the repair bay's job | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 4,000, against 5,000 for the command centre and about 1,000 for a tank | Proposed |
| Rifles and machine guns | Almost no damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage. Four tanks need about 50 seconds | Proposed |
| Demolition charge | Takes a quarter of its health | Proposed |
| Repair | Engineers repair it. A team brings it from half to full health in about 60 seconds | Proposed |
| Suppression | Machine guns don't pin buildings, only the soldiers near them | Proposed |
| Soldiers inside | It can't be garrisoned | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |

## When it is destroyed

| Rule | Value | State |
|---|---|---|
| Vehicles being made | Lost, and the money is not returned | Proposed |
| Vehicles already outside | Not affected | Proposed |
| Building another | Allowed at any time, for the full price | Proposed |
| What is left | A burnt-out shell that blocks the way for 30 seconds, then sinks to rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show what it can make | Proposed |
| Right click on the ground | Set the rally point | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Main door:** two tall steel leaves, hinged on the outer edges of the doorway. Each swings 96 degrees outwards.
- **Wall fans:** two in the front wall, turning all the time, once in about 2 seconds.

These stand still: the overhead crane, the gantry crane, the small door in the big door, smoke from the chimney.

The exported `.json` lists every hinge, the wall fans, and the point in front of the door that vehicles drive to.

## Damaged, destroyed and half-built

Three more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it is half-built while it goes up, looks damaged below half its health, and falls into the ruin when it is destroyed.

| Version | What you see | State |
|---|---|---|
| Damaged | Shell holes in the brick and the roof, broken windows, one door leaf off its hinge, the top of the chimney shot off | Proposed |
| Destroyed | The saw-tooth roof lies in the hall and most of the brick has fallen out. The concrete columns, one corner and the broken chimney still stand | Proposed |
| Half-built | Slab, concrete frame and roof beams. The brick climbs from the back, the first roof is on, and the chimney grows inside its scaffold | Proposed |

## Still to do

- Cranes that move while a vehicle is being made
- Lamps that light up at night, welding sparks
- Sounds
