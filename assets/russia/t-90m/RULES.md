# T-90M: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the T-90M.

**Status:** the model is waiting for the owner's approval. In the viewer the turret and gun can be aimed, and the wheels and tracks run on the spot. It doesn't drive or fire yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Members | 1 tank, no squad | Decided |
| First-person view | From the turret roof (works in the viewer) | Proposed |
| Mouse | Turns the turret and raises the gun, separately from the hull (works in the viewer) | Proposed |
| Gun angle | 6 degrees down to 14 degrees up, as on the real tank | Proposed |
| W and S | Drive forward and back | Proposed |
| A and D | Turn the hull, including on the spot | Proposed |
| Left click | Fire the main gun | Proposed |
| Right click | Zoomed gunner's sight | Proposed |

The gun dips 4 degrees less than the Abrams', so the T-90M has to show more of itself to fire over a hill.

Speed, reload, the roof machine gun, armour and damage still need the project owner's decision.

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit.

## Wheels and tracks

Built, and playable from the movement menu in the viewer. For each side, with `d` as the metres it has moved forward:

- Turn each wheel by `d` divided by its radius
- Set the track's `roll` shape to the fraction left over from `d` divided by the link pitch, 0.1645 m
- To turn on the spot, run the two sides in opposite directions

The exported `.json` lists every wheel, radius and track.

## Still to do

- Wheels that rise and fall over bumps
- A roof machine gun that turns separately from the turret
