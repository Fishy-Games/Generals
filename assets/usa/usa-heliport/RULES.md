# USA Heliport: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the workshop doors open and close, the wind gauge turns, and a ground crew loads a helicopter.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Makes, rearms and repairs helicopters | Decided |
| Makes | Apache, Black Hawk and Chinook, and later helicopters of this side | Proposed |
| Built by | Combat Engineers, not by the command centre | Decided |
| Each side | Has its own heliport, as a different design | Decided |
| Colour | Desert tan | Decided |
| Price | 2,000 | Proposed |
| Time to build | 45 seconds with one engineer team | Proposed |
| Needs | A command centre and power | Proposed |
| Big enough for the heavy helicopters | The Mi-26 and the Chinook land here, so both heliports were made bigger | Decided |
| Size on the map | 44 by 40 metres. Units drive round it, not through it | Proposed |
| How many | As many as the player can pay for. Each has one pad | Proposed |
| Vision | Sees 100 m all round | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |

Both heliports have the same size, pad, health, prices and times, so neither side starts ahead.

## Landing pad

| Rule | Value | State |
|---|---|---|
| Must fit | The Mi-26, with a rotor 32 m across and 40 m long overall, and the Chinook, 30 m long and 18.3 m wide with its rotors | Decided |
| Clear space | Nothing taller than 1 m stands within 1.5 m of the turning rotors or the tail of the Mi-26 or the Chinook, whether the doors are open or shut. That is a circle 35 m across, and a strip 11.2 m wide behind it for the tail. A broken line on the ground shows it | Proposed |
| Biggest helicopter it takes | Mi-26 | Proposed |
| Where it stands | Its middle point is on the large H, facing the front edge. The yellow ring round the H is the mark for small helicopters, the white ring for heavy ones | Proposed |
| Height of the pad | 0.20 m above the ground. A helicopter standing on it is lifted by that much | Proposed |
| Way in and out | Over the front edge, where nothing stands behind it | Proposed |
| One at a time | Only one helicopter can use the pad. Others wait in the air nearby | Proposed |

## Making, rearming and repairing

| Rule | Value | State |
|---|---|---|
| New helicopters | Appear in the middle of the pad, take off and hover above the heliport | Decided |
| Rally point | If one is set, they fly there instead | Proposed |
| If the pad is in use | The new helicopter waits until it is free | Proposed |
| Price of the AH-64 Apache | 600 supplies + 900 oil | Proposed |
| Queue | Up to 5, made one after another. Cancelling gives the supplies and oil back | Proposed |
| Prices of helicopters | Set with the economy | Proposed |
| Rearming and refuelling | A helicopter lands once all its ammunition is used up. Everything is back in 1 minute | Decided |
| Cost of rearming | Free | Proposed |
| Repair | From half to full health in the same minute | Proposed |
| Own side only | Enemy helicopters can't use it | Proposed |
| Without power | Works at half speed | Proposed |

## Ground crew

Three people, only for show. They can't be ordered, selected, hit or counted, and they change no time or price. All of it is **Proposed**.

| When | What they do |
|---|---|
| A helicopter is about to land | Two push a trolley with six rockets out of the shelter and wait outside the reach of the blades. One walks to the fuel pump |
| It stands on the pad | They push the trolley beside its right wing and take turns: lift a rocket, carry it upright, push it into the pod. The third brings the hose and fuels it on its right side |
| It is almost ready | The hose goes back first, then the trolley. All of them are out from under the blades before it takes off |
| The heliport is hit | They hurry back inside with the trolley and the hose, and don't come out again for that helicopter |
| The stop is short | They still come out, and wait at the edge if there is no time to load even one rocket |

- Under the blades they walk ducked. They never come near the tail rotor.
- Helicopters that are built later need one line about their rocket pod and fuel cap before the crew comes for them. Today that is the AH-64 Apache.
- In the viewer: choose "Rearming".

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
| Helicopters in the air | Keep flying. They can rearm at an airfield, beside it or on the tarmac. No plane can take off or land there meanwhile | Decided |
| What is left | A burnt-out shell for 30 seconds, then rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show what it can make | Proposed |
| Right click on the ground | Set the rally point | Proposed |
| Right click on it with a helicopter selected | Land, rearm and repair | Proposed |

## Refuelling

Two hose points, one on each side of the pad (Proposed). The ground crew uses the one on the right. The one on the left is only for looks.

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
