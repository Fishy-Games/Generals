# USA Barracks: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the double door opens and closes. It doesn't make soldiers or take damage yet.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Makes soldiers | Decided |
| Who builds it | Combat Engineers | Decided |
| Doesn't make | Combat Engineers. They come from the command centre | Decided |
| Each side | Has its own barracks | Decided |
| Colour | Desert tan | Decided |
| Cost | 800 | Proposed |
| Time to build | 25 seconds with one engineer team | Proposed |
| Needs | A command centre, and nothing else. It is the first building most players will want | Proposed |
| Power | Uses a little. Without power it still works, at half speed | Proposed |
| Size on the map | About 18 by 20 metres. Units drive round it, not through it | Proposed |
| How many | As many as the player can pay for. Each has its own queue | Proposed |
| Vision | Sees 60 m all round | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |

Both barracks have the same health, prices and times, so neither side starts ahead.

## Making soldiers

What it makes is Decided. Every price and time is Proposed.

| Unit | Made here | Members | Cost | Time |
|---|---|---|---|---|
| Army Rangers | Decided | 5 | 300 | 10 seconds |
| M249 machine gun team | Decided | 3 | 400 | 15 seconds |
| Javelin team, against tanks | Decided | 3 | 500 | 15 seconds |
| Sniper | Decided | 1 | 500 | 20 seconds |
| Combat Medics | Decided | 2 | 300 | 10 seconds |

| Rule | Value | State |
|---|---|---|
| Queue | Up to 5, made one after another. Cancelling gives the money back | Proposed |
| Where they appear | On the ground straight ahead of the double door, walking away from it | Proposed |
| The door | Both leaves swing open in 1.5 seconds, let the squad out two by two and close again | Proposed |
| Rally point | The player picks a spot and new squads walk there by themselves | Proposed |
| Something in the way | Keep 8 m in front of the slab clear. Nothing can be built there, and units standing there step aside | Proposed |
| Refilling a squad | Not here. Squads that lost men are refilled at the hospital | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 2,500, half of a command centre | Proposed |
| Rifles and machine guns | Almost no damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage. Four tanks need about 30 seconds | Proposed |
| Demolition charge | Takes half of its health | Proposed |
| Repair | Engineers repair it. A team brings it from half to full health in about 30 seconds | Proposed |
| Suppression | Machine guns don't pin buildings, only the soldiers near them | Proposed |
| Soldiers inside | It can't be garrisoned, so it can't shoot back. It needs units to guard it | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |

## When it is destroyed

| Rule | Value | State |
|---|---|---|
| Soldiers being made | Lost, and the money is not returned | Proposed |
| Soldiers already out | Not affected | Proposed |
| What is left | A burnt-out shell that blocks the way for 30 seconds, then sinks to rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show what it can make | Proposed |
| Right click on the ground | Set the rally point | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Double door:** two leaves with wired glass, hinged on the outer edges of the opening. Each swings 100 degrees outwards, under the gallery. Open, the way out is 2.0 metres wide and 2.4 metres high, enough for two men side by side.

The exported `.json` lists both hinges and the point where soldiers appear.

## Still to do

- Damaged, destroyed and half-built versions
- Lamps that light up at night
- Sounds
- A flag, towels and netting that move in the wind
