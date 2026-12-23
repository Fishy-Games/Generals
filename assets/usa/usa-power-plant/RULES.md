# USA Power Plant: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the doors open and close and the cooling fans turn. It doesn't make power or take damage yet.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Powers the base | Decided |
| Built by | Combat Engineers | Decided |
| Each side | Has its own power plant, a different design with the same job | Decided |
| Colour | Desert tan | Decided |
| Weapons | None, and no gun turrets | Decided |
| Size on the map | About 20 by 17 metres. Units drive round it, not through it | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |
| Vision | Sees 60 m all round | Proposed |

Both power plants have the same health, prices, times and power, so neither side starts ahead.

## Cost and building time

| Rule | Value | State |
|---|---|---|
| Cost | 800 | Proposed |
| Time | 30 seconds with one engineer team. A second team makes it 20 seconds | Proposed |
| Needs first | The command centre | Proposed |
| How many | As many as the player wants to pay for | Proposed |
| Selling | Gives back half the cost | Proposed |

## Power

| Rule | Value | State |
|---|---|---|
| Power made | 10 | Proposed |
| What the others use | Most buildings use 2 or 3. Walls, tank traps, bunkers and nests use none | Proposed |
| Command centre | Makes its own, and enough for the first two structures | Proposed |
| Reach | The whole base. No lines to lay and no range to watch | Proposed |
| Damaged | Makes full power until half health, then half power | Proposed |
| Not enough power | Buildings work at half speed. Base radar and air defence switch off | Proposed |
| Coming back | Everything starts again 3 seconds after there is enough power | Proposed |

## The doors and the ground in front

| Rule | Value | State |
|---|---|---|
| Units made here | None | Proposed |
| The doors | Open in 3 seconds while engineers repair it, and close afterwards | Proposed |
| Something in the way | Keep 8 m in front of the doors clear. Nothing can be built there | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 2,500, half of the command centre. It is meant to be a target worth raiding | Proposed |
| Rifles and machine guns | Almost no damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage. Four tanks need about 30 seconds | Proposed |
| Demolition charge | Takes half its health | Proposed |
| Repair | Engineers repair it. A team brings it from half to full health in about 30 seconds | Proposed |
| Soldiers inside | It can't be garrisoned, so it can't shoot back. It needs units to guard it | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |

## When it is destroyed

| Rule | Value | State |
|---|---|---|
| Power | Lost at once | Proposed |
| The fuel | Burns and explodes. Anything within 12 m is hurt: soldiers badly, vehicles lightly | Proposed |
| What is left | A burnt-out shell that blocks the way for 30 seconds, then sinks to rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show power made and power used | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Hall doors:** two steel leaves, hinged on the outer edges of the opening. Each swings 100 degrees outwards.
- **Cooling fans:** seven, all turning all the time. Four on the hall roof and one on each container set. They turn once in about a second; real ones are faster, but would flicker on a screen.

When the power is off the fans should stop (Proposed). The exported `.json` lists every hinge, every fan, and the point in front of the doors.

## Still to do

- Damaged, destroyed and half-built versions
- Heat haze over the stacks
- Lamps that light up at night
- Sounds: the hum of the generators
