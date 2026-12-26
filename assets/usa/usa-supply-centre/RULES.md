# USA Supply Centre: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the doors slide open and shut and the roof ventilators turn. It doesn't take in supplies, pay out money or take damage yet.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Supplies are brought here and can then be spent. They are one of the two kinds of money. The other is oil | Decided |
| Brought by | Supply trucks and Chinook helicopters | Decided |
| Built by | Combat engineers | Decided |
| Each side | Has its own supply centre, as a different design | Decided |
| Colour | Desert tan | Decided |
| Containers | Tan, rust red, grey and olive, so they say "supplies" from above | Proposed |
| Size on the map | About 23 by 19 metres. Units drive round it, not through it | Proposed |
| Cost | 1,500 | Proposed |
| Time to build | 30 seconds with one engineer team | Proposed |
| Comes with | One supply truck, free, once it is finished. With 100 units already, it comes as soon as there is room | Proposed |
| How many | No limit. A second one near a far supply point makes the drive shorter | Proposed |
| Power | Needs a little. Without power, unloading takes twice as long | Proposed |
| Vision | Sees 80 m all round | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |

Both supply centres have the same health, prices and times, so neither side starts ahead.

## Bringing supplies

| Rule | Value | State |
|---|---|---|
| Where supplies come from | Supply points on the map. One is at each player's base from the start | Decided |
| A truck load | Worth 450 | Proposed |
| A helicopter load | Worth 900, but the helicopter costs more and can be shot down | Proposed |
| Trucks | Reverse over the weighbridge until the truck bed meets the dock, then drive straight out | Proposed |
| Unloading a truck | 5 seconds. The doors open, then close when it leaves | Proposed |
| Helicopters | Hover above and lower the load onto the marked square on a long line. They don't land: their rotors are wider than the square | Proposed |
| Unloading a helicopter | 5 seconds | Proposed |
| At the same time | One truck and one helicopter. Others wait their turn outside | Proposed |
| More than one supply centre | A truck picks the one it can use soonest, not just the nearest | Proposed |
| When the supplies count | All at once, when unloading is done | Proposed |
| Working by themselves | Once sent to a supply point, trucks and helicopters go back and forth until told to stop or the point is empty | Proposed |
| Something in the way | Keep 8 m in front of the truck bay clear. Nothing can be built there, and units standing there step aside | Proposed |

## Making supply trucks

| Rule | Value | State |
|---|---|---|
| Cost | 500 | Proposed |
| Time | 15 seconds | Proposed |
| Where they appear | On the ground in front of the truck bay, driving away from it | Proposed |
| Queue | Up to 5, made one after another. Cancelling gives the money back | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 2,500, against 5,000 for a command centre and about 1,000 for a tank | Proposed |
| Rifles and machine guns | Almost no damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage. Four tanks need about 30 seconds | Proposed |
| Demolition charge | Takes half of its health | Proposed |
| Repair | Engineers repair it. A team brings it from half to full health in about 40 seconds | Proposed |
| Suppression | Machine guns don't pin buildings, only the soldiers near them | Proposed |
| Soldiers inside | It can't be garrisoned, so it can't shoot back. It needs units to guard it | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |

## When it is destroyed

| Rule | Value | State |
|---|---|---|
| Supplies already brought in | Kept | Proposed |
| A load being taken off | Lost | Proposed |
| Trucks being made | Lost, and the money is not returned | Proposed |
| Trucks and helicopters on their way | Go to the nearest other supply centre, or stop and wait | Proposed |
| What is left | A burnt-out shell that blocks the way for 30 seconds, then sinks to rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show what it can make | Proposed |
| Right click on the ground | Set the rally point for new trucks | Proposed |
| Right click on it with a truck or helicopter selected | Unload here | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Two sliding doors:** they hang from a rail and slide apart, about 3 metres each. The exported file makes each slide out of three hinges, two of them empty, so any engine that can turn a part can move them.
- **Three roof ventilators:** turn all the time, once in about 3 seconds.

The exported `.json` lists every hinge, the ventilators and the point where trucks appear.

## Still to do

- Damaged, destroyed and half-built versions
- Forklifts that carry pallets while a truck unloads
- Lamps that light up at night
- Sounds
