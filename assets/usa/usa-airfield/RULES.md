# USA Airfield: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the shelter doors fold open and closed and the radar turns. It doesn't make jets or take damage yet.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Makes, rearms and repairs jets | Decided |
| Built by | Combat Engineers | Decided |
| Each side | Has its own airfield | Decided |
| Colour | Desert tan | Decided |
| Size on the map | 46 by 28 metres, the largest building in the base | Proposed |
| Cost | 2,000 | Proposed |
| Time to build | 45 seconds with one engineer team | Proposed |
| Needs first | A power plant and a war factory | Proposed |
| How many | Up to 2 for each player | Proposed |
| Power | Needs power. Without it, jets take twice as long to make, rearm and repair | Proposed |
| Vision | Sees 200 m all round from the tower | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |

Both airfields have the same health, prices and times, so neither side starts ahead.

## Making jets

| Rule | Value | State |
|---|---|---|
| Makes | F-22 Raptor | Proposed |
| Later | Other jets, once they exist | Proposed |
| Price and time of a jet | In that jet's own rules | Proposed |
| Queue | Up to 3 jets, made one after another. Cancelling gives the money back | Proposed |
| Where they appear | In the shelter mouth, facing the front | Proposed |
| The doors | Fold open in 3 seconds, let the jet roll out and close again | Proposed |
| Jets it can look after | 4. One stands in the shelter, the others wait in the air or on a second airfield | Proposed |
| Something in the way | Keep the strip and the ground in front of the shelter clear. Nothing can be built there, and units standing there step aside | Proposed |

## Take-off and landing

A real F-22 needs hundreds of metres. This strip is 44 m long, so the game cheats a little.

| Rule | Value | State |
|---|---|---|
| Way to the strip | The jet rolls out of the shelter, turns onto the start of the strip and stops in front of the blast deflector | Proposed |
| Take-off | A very short roll of about 25 m with full afterburner, then a steep climb. 4 seconds in all | Proposed |
| Landing | It comes in over the front end, towards the deflector, and the arresting wire stops it in 2 seconds | Proposed |
| One at a time | One jet uses the strip at a time. Others circle | Proposed |
| Blast | Soldiers standing between a jet and the deflector are knocked down, not hurt | Proposed |

## Rearming and repair

| Rule | Value | State |
|---|---|---|
| Rearm | 8 seconds for a full load, free of charge | Proposed |
| Repair | From half to full health in 20 seconds, for a quarter of the jet's price | Proposed |
| When | By itself, as soon as a damaged or empty jet lands | Proposed |
| Without an airfield | Jets already flying can't rearm. They circle until they are shot down or another airfield is built | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 4,000, against 5,000 for the command centre | Proposed |
| Rifles and machine guns | Almost no damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage. Four tanks need a little under a minute | Proposed |
| Demolition charge | Takes a quarter of its health | Proposed |
| Jet in the shelter | Safe while the doors are shut. Lost if the building is destroyed | Proposed |
| Below a quarter of its health | The strip is cratered: no take-off or landing until engineers repair it | Proposed |
| Repair | Engineers repair it. A team brings it from half to full health in about 60 seconds | Proposed |
| Defence | It has no guns and can't be garrisoned. It needs units to guard it | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |

## When it is destroyed

| Rule | Value | State |
|---|---|---|
| Jets being made | Lost, and the money is not returned | Proposed |
| What is left | A broken shelter that blocks the way for 30 seconds, then sinks to rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show what it can make | Proposed |
| Right click on the ground | Set the point new jets fly to | Proposed |
| Right click on it with a jet selected | The jet lands, rearms and is repaired | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Shelter doors:** two leaves on each side. The outer leaf is hinged on the shelter and swings 90 degrees forward. The inner leaf is hinged to it and folds back 180 degrees against it. The opening is then 14.2 m wide and 6.6 m high.
- **Radar on the tower:** turns all the time, once in about 6 seconds.

The exported `.json` lists every hinge, the radar, and the point where jets appear.

## Still to do

- Damaged, destroyed and half-built versions
- An arresting wire that pulls out, and a windsock that moves in the wind
- Lamps that light up at night
- Sounds
