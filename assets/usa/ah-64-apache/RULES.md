# AH-64E Apache: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Apache.

**Status:** the model is approved. In the viewer the rotors turn, and the chin gun follows where you look. It doesn't fly or fire yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | USA attack helicopter | Decided |
| Colour | Black, so it stands out on the desert map | Decided |
| Members | 1 helicopter, no squad | Proposed |
| First-person view | From the gunner's seat at the front (works in the viewer) | Proposed |
| Mouse | Looks around. The chin gun follows (works in the viewer) | Proposed |
| Gun angle | 60 degrees down to 11 degrees up, 86 degrees to each side | Proposed |
| W and S | Fly forward and back | Proposed |
| A and D | Turn left and right | Proposed |
| Space and C | Climb and descend | Proposed |
| Left click | Fire the selected weapon | Proposed |
| Right click | Zoomed view through the nose sensor | Proposed |
| 1, 2, 3 and 4 | Gun, rockets, anti-tank missiles, anti-air missiles | Proposed |

On the ground the gun must not go lower than about 15 degrees, or the barrel meets the dirt.

## Weapons

| Weapon | Carried | Good against | State |
|---|---|---|---|
| 30 mm chain gun | 1,200 rounds, about 625 a minute | Soldiers, light vehicles | Proposed |
| Rockets | 2 pods of 19, fired straight ahead | Groups, buildings | Proposed |
| Guided missiles | 8, one target each | Tanks | Proposed |
| Anti-air missiles | 4 Stingers, two on each wing tip, short range | Helicopters | Decided |
| Reloading | On the heliport only. See below | | Decided |

The Ka-52 carries the same number of anti-air missiles, with the same range and damage (Proposed), so neither helicopter has an edge over the other in the air.

## Rearming and refuelling

| Rule | Value | State |
|---|---|---|
| New helicopter | Appears on the heliport, takes off and hovers above it | Decided |
| When it has to land | On the heliport, once all its ammunition is used up | Decided |
| Time on the ground | 1 minute | Decided |
| If the heliport is destroyed | It can land beside an airfield, or on its tarmac, and rearm there. No plane can take off or land meanwhile | Decided |

## Values to test

| Item | Value | State |
|---|---|---|
| Top speed | 75 m/s | Proposed |
| Sideways and backwards | 20 m/s | Proposed |
| Height above ground | 15 to 60 m | Proposed |
| Armour | Shrugs off rifle fire, dies to one anti-air missile or two rockets | Proposed |
| Radar on the mast | Shows enemy vehicles within 600 m, even behind low cover | Proposed |

Price and build time wait for the economy.

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. Proposed: it spins down and crashes rather than vanishing.

## Moving parts

| Part | How it moves |
|---|---|
| `main_rotor` | Turns about its mast, about 30 radians a second in flight |
| `tail_rotor` | Turns about its side shaft, about 147 radians a second |
| `turret`, `gun` | The turret turns level, the gun tips inside it |
| `stabilator` | Tips up and down about its shaft |
| `main_wheel_right`, `main_wheel_left`, `tail_wheel` | Roll on their axles |
| `missile_1` to `missile_8` | Hide each one as it is fired. 1 to 4 are on the right |
| `air_missile_1` to `air_missile_4` | Hide each one as it is fired. 1 and 2 are on the right |
| `rocket_pod_right`, `rocket_pod_left` | Can be removed or swapped |

The radar dome stays still while the rotor turns under it. The exported `.json` lists the rotors.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Hellfire missiles | A real rocket launch. Its page doesn't say which |
| 30 mm chain gun | One shot of a real chain gun, probably the 25 mm M242, repeated as a burst |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still flies and fires. The right engine is on fire, there is a hole in the tail boom, and two missiles are gone | Proposed |
| Destroyed | It falls burning, and where it hits the ground the tail boom breaks off, the wheels fold and the blades hang down. The skin has melted off its ribs | Proposed |

## Still to do

- A nose sensor that turns with the gunner's head
- Rotor blades that flap and change pitch, and a blur at full speed
- Bending landing gear
- Muzzle flash, rocket and missile effects
