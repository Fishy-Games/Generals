# M1A2 Abrams: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Abrams.

**Status:** the model is approved. In the viewer the turret and gun can be aimed. It doesn't drive or fire yet.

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

## What the model needs first

- Wheels and tracks split from the hull so they can turn
- The SD-21 number on the hull sides, which is made in the code but never attached
- A larger gap after the first pair of road wheels, as on the real tank
