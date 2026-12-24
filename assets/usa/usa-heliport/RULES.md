# USA Heliport: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the workshop doors open and close and the wind gauge turns. It doesn't make, rearm or repair helicopters or take damage yet.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Makes, rearms and repairs helicopters | Decided |
| Makes | Apache and Black Hawk, and later helicopters of this side | Proposed |
| Built by | Combat Engineers, not by the command centre | Decided |
| Each side | Has its own heliport, as a different design | Decided |
| Colour | Desert tan | Decided |
| Price | 2,000 | Proposed |
| Time to build | 45 seconds with one engineer team | Proposed |
| Needs | A command centre and power | Proposed |
| Size on the map | 30 by 24 metres. Units drive round it, not through it | Proposed |
| How many | As many as the player can pay for. Each has one pad | Proposed |
| Vision | Sees 100 m all round | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |

Both heliports have the same size, pad, health, prices and times, so neither side starts ahead.

## Landing pad

| Rule | Value | State |
|---|---|---|
| Rotors that must fit | 18 metres across | Decided |
| Clear space | Nothing taller than 1 m stands within 9.25 m of the middle of the pad, whether the doors are open or shut | Proposed |
| Biggest helicopter it takes today | Black Hawk, rotor 16.36 m across | Proposed |
| Too big for it | The heavy supply helicopters. They land at the supply centre | Proposed |
| Height of the pad | 0.20 m above the ground. A helicopter standing on it is lifted by that much | Proposed |
| Way in and out | Over the front edge, where nothing stands behind it | Proposed |
| One at a time | Only one helicopter can use the pad. Others wait in the air nearby | Proposed |

## Making, rearming and repairing

| Rule | Value | State |
|---|---|---|
| New helicopters | Appear in the middle of the pad facing outwards, then take off to the rally point | Proposed |
| If the pad is in use | The new helicopter waits until it is free | Proposed |
| Queue | Up to 5, made one after another. Cancelling gives the money back | Proposed |
| Prices of helicopters | Set with the economy | Proposed |
| Rearming | A helicopter that lands gets all its rockets, missiles and rounds back in 15 seconds | Proposed |
| Cost of rearming | Free | Proposed |
| Repair | From half to full health in 20 seconds, at the same time as rearming | Proposed |
| Own side only | Enemy helicopters can't use it | Proposed |
| Without power | Works at half speed | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 3,000, against 5,000 for the command centre and about 1,000 for a tank | Proposed |
| Rifles and machine guns | Almost no damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage | Proposed |
| Demolition charge | Takes a third of its health | Proposed |
| Repair of the building | Engineers bring it from half to full health in about 45 seconds | Proposed |
| Soldiers inside | It can't be garrisoned and has no guns. It needs units to guard it | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |

## When it is destroyed

| Rule | Value | State |
|---|---|---|
| Helicopter being made | Lost, and the money is not returned | Proposed |
| Helicopter on the pad | Takes heavy damage from the burning fuel | Proposed |
| Helicopters in the air | Keep flying, but can't rearm until there is another heliport | Proposed |
| What is left | A burnt-out shell for 30 seconds, then rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show what it can make | Proposed |
| Right click on the ground | Set the rally point | Proposed |
| Right click on it with a helicopter selected | Land, rearm and repair | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Shelter doors:** two panels on each side. The outer one is hinged on the door frame and turns 88 degrees outwards. The inner one is hinged on the outer one and turns 175 degrees back, so the pair folds flat. They stand open while something is being made or repaired (Proposed).
- **Wind gauge:** three cups on the roof of the control cabin, turning all the time.

The exported `.json` lists every hinge, the wind gauge, and the point where helicopters appear.

## Still to do

- Damaged, destroyed and half-built versions
- Pad lights that light up at night
- Sounds
- A wind sock and flag that move in the wind
