# UH-60M Black Hawk: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Black Hawk.

**Status:** the model is approved. In the viewer the rotors turn and you can look round from the pilot's seat. It doesn't fly, carry soldiers or fire yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | USA fast insertion helicopter: puts soldiers down quickly where they are needed | Decided |
| Colour | Black, so it stands out on the desert map | Decided |
| Rappel | Soldiers can rappel from it into buildings | Decided |
| Members | 1 helicopter, no squad of its own | Proposed |
| Carries | 6 soldiers: 1 squad of Rangers, or 2 engineer squads | Decided |
| Loading | On the ground through either cabin door. Faster than rappelling | Proposed |
| While rappelling | It hovers and can't move or fire until everyone is down | Proposed |
| First-person view | From the right-hand pilot's seat (works in the viewer) | Proposed |
| Mouse | Looks round; the helicopter keeps its heading (works in the viewer) | Proposed |
| W and S | Fly forward and back | Proposed |
| A and D | Turn left and right | Proposed |
| Space | Climb | Proposed |
| C | Descend and land | Proposed |
| Left click | The crew fire the door guns at what the player is looking at, if they can bear | Proposed |
| Right click | Look straight down at the landing or rappel point | Proposed |

Speed, height, guns, armour and damage still need the project owner's decision.

## Rearming and refuelling

| Rule | Value | State |
|---|---|---|
| New helicopter | Appears on the heliport, takes off and hovers above it | Decided |
| When it has to land | On the heliport, once all its ammunition is used up | Decided |
| Time on the ground | 1 minute | Decided |
| If the heliport is destroyed | It can land beside an airfield, or on its tarmac, and rearm there. No plane can take off or land meanwhile | Decided |

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. Proposed: soldiers aboard are lost if it is destroyed in the air.

## Moving parts

| Part | How it moves |
|---|---|
| `main_rotor` | Turns about its shaft, which leans 3 degrees forward. About 27 radians a second in flight |
| `tail_rotor` | Turns about a shaft tilted up 20 degrees. About 124 radians a second in flight |
| `door_right`, `door_left` | Built open. Slide 1.80 m forward to shut |
| `stabilator` | Tips about its hinge |
| `main_wheel_right`, `main_wheel_left`, `tail_wheel` | Turn on their axles |
| `door_gun_right`, `door_gun_left` | Swing about their window mounts |

Show the rotors slower than their real speed, or they flicker on a screen. The viewer does.

## Still to do

- Rappel ropes, and a movement for soldiers on them
- Soldiers sitting in the cabin
- Blades that lift and flex as the rotor speeds up
