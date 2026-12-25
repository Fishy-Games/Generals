# M1A2 Abrams: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Abrams.

**Status:** the model is approved. In the viewer the turret and gun can be aimed, and the wheels and tracks run on the spot. It doesn't drive or fire yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Members | 1 tank, no squad | Decided |
| First-person view | From the turret roof (works in the viewer) | Proposed |
| Mouse | Turns the turret and raises the gun, separately from the hull (works in the viewer) | Proposed |
| Gun angle | 10 degrees down to 20 degrees up, as on the real tank | Proposed |
| W and S | Drive forward and back | Proposed |
| A and D | Turn the hull, including on the spot | Proposed |
| Left click | Fire the main gun | Proposed |
| Right click | Zoomed gunner's sight | Proposed |

Speed, reload, machine guns, armour and damage still need the project owner's decision.

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit.

## When a track is hit

In the battle. A hit on the tracks stopping the tank is Decided (the issue). That a shell or missile does it 1 time in 3 was decided on 25 December 2026. The other numbers and details are Proposed.

| Rule | Value | State |
|---|---|---|
| Chance | 1 hit in 10 from the front, side or back lands on the tracks. None from above | Proposed |
| What throws the track | A tank shell or a missile, 1 time in 3 that it lands on the tracks. Machine guns and cannon bursts only scratch it | Decided (25 December 2026) |
| Stuck | It can't drive or turn its hull, and nothing pushes it. The turret still turns and the guns fire | Proposed |
| Orders | It keeps a move or attack order, and carries it out when the track is on again | Proposed |
| What the player sees | "Stuck" over it and on its card, and one message | Proposed |
| Getting it going | Engineers: 15 seconds for one team, free, at full health or not. Two teams: 10 seconds. Then they go on repairing damage | Proposed |
| Repair bay | A tank hit while it is in the bay gets a new track at once. A stuck tank outside can't drive in: it needs engineers first | Proposed |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still drives and shoots. A rocket took two skirt panels on the right, the front mudguard is folded up, the kit rack is burnt | Proposed |
| Destroyed | Burnt out where it stood. The turret stays on, jolted out of its ring, with its roof open where the ammunition burnt | Proposed |
| The right track, when destroyed | Off its wheels and lying on the ground | Proposed |

## Wheels and tracks

Built, and playable from the movement menu in the viewer. For each side, with `d` as the metres it has moved forward:

- Turn each wheel by `d` divided by its radius
- Set the track's `roll` shape to the fraction left over from `d` divided by the link pitch, 0.1825 m
- To turn on the spot, run the two sides in opposite directions

The exported `.json` lists every wheel, radius and track.

## Still to do

- Wheels that rise and fall over bumps
- More detail on the front of the hull
